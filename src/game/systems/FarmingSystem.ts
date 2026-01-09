import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { TILE_INDICES, isTillable, isPlantable } from '../data/TileRegistry';
import {
  CropType,
  CropQuality,
  getDaysPerStage,
  getCropDefinition,
  canGrowInSeason,
  calculateQuality,
  QUALITY_MULTIPLIERS,
} from '../data/CropRegistry';
import { ToolType } from '../data/ToolRegistry';
import { Season } from '../data/SeasonRegistry';
import type { Player, GridPosition } from '../entities/Player';
import type { TileManager } from '../world/TileManager';
import type { TimeManager } from './TimeManager';

interface CropState {
  cropType: CropType;
  plantedDay: number;
  plantedSeason: Season;
  currentStage: number; // 1-4
  position: GridPosition;
  watered: boolean;
  fertilizer: number; // 0 = none, 1 = basic, 2 = quality, 3 = deluxe
  daysSinceWatered: number;
  harvestCount: number; // For regrowing crops
}

export class FarmingSystem {
  private scene: Phaser.Scene;
  private player: Player;
  private tileManager: TileManager;
  private timeManager: TimeManager;
  private crops: Map<string, CropState> = new Map();
  private currentTool: ToolType = ToolType.HAND;
  private tillIndicator: Phaser.GameObjects.Graphics | null = null;

  public events: Phaser.Events.EventEmitter;

  constructor(
    scene: Phaser.Scene,
    player: Player,
    tileManager: TileManager,
    timeManager: TimeManager
  ) {
    this.scene = scene;
    this.player = player;
    this.tileManager = tileManager;
    this.timeManager = timeManager;
    this.events = new Phaser.Events.EventEmitter();

    this.createTillIndicator();

    // Listen for new day events to grow crops
    this.timeManager.events.on('new-day', this.onNewDay, this);

    // Listen for season changes to handle crop withering
    this.timeManager.events.on('season-changed', this.onSeasonChanged, this);
  }

  private createTillIndicator(): void {
    this.tillIndicator = this.scene.add.graphics();
    this.tillIndicator.setDepth(4);
  }

  setCurrentTool(tool: ToolType): void {
    this.currentTool = tool;
  }

  private getCropKey(pos: GridPosition): string {
    return `${pos.x},${pos.y}`;
  }

  canTill(tilePos: GridPosition): boolean {
    // Must have hoe equipped
    if (this.currentTool !== ToolType.HOE) return false;

    // Check if ground tile is tillable
    const { ground, object } = this.tileManager.getTileAt(tilePos.x, tilePos.y);

    // Can't till if there's an object on top
    if (object !== -1) return false;

    // Check if the ground is tillable (grass or dirt)
    return isTillable(ground);
  }

  canPlant(tilePos: GridPosition): boolean {
    const { ground, object } = this.tileManager.getTileAt(tilePos.x, tilePos.y);

    // Can't plant if there's already something there
    if (object !== -1) return false;

    // Must be on plantable ground (tilled soil)
    return isPlantable(ground);
  }

  tryTill(): boolean {
    const facingTile = this.player.getFacingTile();

    if (!this.canTill(facingTile)) return false;

    // Change ground to tilled soil
    this.tileManager.setGroundTile(facingTile.x, facingTile.y, TILE_INDICES.TILLED_SOIL);

    // Create particle effect
    this.createTillParticles(facingTile);

    // Emit event for audio/feedback
    this.events.emit('tilled', { position: facingTile });

    return true;
  }

  canPlantCrop(cropType: CropType): boolean {
    const currentSeason = this.timeManager.getSeason();
    return canGrowInSeason(cropType, currentSeason);
  }

  tryPlant(cropType: CropType): boolean {
    const facingTile = this.player.getFacingTile();

    if (!this.canPlant(facingTile)) return false;

    // Check if crop can grow in current season
    const currentSeason = this.timeManager.getSeason();
    if (!canGrowInSeason(cropType, currentSeason)) {
      this.events.emit('plant-failed', {
        position: facingTile,
        cropType,
        reason: 'wrong-season',
      });
      return false;
    }

    const currentDay = this.timeManager.getDay();

    // Create crop state with full tracking
    const cropState: CropState = {
      cropType,
      plantedDay: currentDay,
      plantedSeason: currentSeason,
      currentStage: 1,
      position: { ...facingTile },
      watered: false,
      fertilizer: 0,
      daysSinceWatered: 0,
      harvestCount: 0,
    };

    // Store crop
    this.crops.set(this.getCropKey(facingTile), cropState);

    // Set initial crop tile
    this.setCropTile(facingTile, 1);

    // Create particle effect
    this.createPlantParticles(facingTile);

    // Emit event
    this.events.emit('planted', {
      position: facingTile,
      cropType,
      season: currentSeason,
    });

    return true;
  }

  private setCropTile(pos: GridPosition, stage: number): void {
    let tileIndex: number;
    switch (stage) {
      case 1:
        tileIndex = TILE_INDICES.CROP_STAGE_1;
        break;
      case 2:
        tileIndex = TILE_INDICES.CROP_STAGE_2;
        break;
      case 3:
        tileIndex = TILE_INDICES.CROP_STAGE_3;
        break;
      case 4:
      default:
        tileIndex = TILE_INDICES.CROP_READY;
        break;
    }
    this.tileManager.setObjectTile(pos.x, pos.y, tileIndex);
  }

  private onNewDay(data: { day: number }): void {
    const currentDay = data.day;
    const currentSeason = this.timeManager.getSeason();

    // Grow all crops
    this.crops.forEach((cropState, _key) => {
      // Check if crop can still grow in current season
      if (!canGrowInSeason(cropState.cropType, currentSeason)) {
        // Crop withers if out of season
        this.witherCrop(cropState);
        return;
      }

      // Update watering status
      if (!cropState.watered) {
        cropState.daysSinceWatered++;
        // Crops don't grow without water (but don't die immediately)
        if (cropState.daysSinceWatered > 2) {
          // After 2 days without water, growth pauses
          return;
        }
      }

      // Reset watering for new day
      cropState.watered = false;

      if (cropState.currentStage >= 4) return; // Already fully grown

      const daysPerStage = getDaysPerStage(cropState.cropType);
      const daysSincePlanting = currentDay - cropState.plantedDay;

      // Growth speed bonus from fertilizer
      const fertilizerSpeedBonus = cropState.fertilizer * 0.1;
      const adjustedDaysPerStage = daysPerStage * (1 - fertilizerSpeedBonus);

      const expectedStage = Math.min(
        4,
        Math.floor(daysSincePlanting / adjustedDaysPerStage) + 1
      );

      if (expectedStage > cropState.currentStage) {
        cropState.currentStage = expectedStage;
        this.setCropTile(cropState.position, cropState.currentStage);

        // Emit growth event
        this.events.emit('crop-grew', {
          position: cropState.position,
          cropType: cropState.cropType,
          stage: cropState.currentStage,
        });

        // If fully grown, emit ready event
        if (cropState.currentStage >= 4) {
          this.events.emit('crop-ready', {
            position: cropState.position,
            cropType: cropState.cropType,
          });
        }
      }
    });
  }

  private onSeasonChanged(data: { from: Season; to: Season }): void {
    const newSeason = data.to;
    const cropsToWither: string[] = [];

    // Check all crops for season compatibility
    this.crops.forEach((cropState, key) => {
      if (!canGrowInSeason(cropState.cropType, newSeason)) {
        cropsToWither.push(key);
      }
    });

    // Wither crops that can't survive the new season
    cropsToWither.forEach((key) => {
      const cropState = this.crops.get(key);
      if (cropState) {
        this.witherCrop(cropState);
      }
    });

    if (cropsToWither.length > 0) {
      this.events.emit('crops-withered', {
        count: cropsToWither.length,
        season: newSeason,
      });
    }
  }

  private witherCrop(cropState: CropState): void {
    // Set withered tile appearance
    this.tileManager.setObjectTile(
      cropState.position.x,
      cropState.position.y,
      TILE_INDICES.WITHERED_CROP ?? TILE_INDICES.EMPTY
    );

    // Create wither particles
    this.createWitherParticles(cropState.position);

    // Remove from tracking
    this.crops.delete(this.getCropKey(cropState.position));

    // Emit event
    this.events.emit('crop-withered', {
      position: cropState.position,
      cropType: cropState.cropType,
    });
  }

  private createWitherParticles(pos: GridPosition): void {
    const pixelX = pos.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = pos.y * TILE_SIZE + TILE_SIZE / 2;

    for (let i = 0; i < 5; i++) {
      const particle = this.scene.add.graphics();
      particle.fillStyle(0x8b4513, 1); // Brown for withered
      particle.fillRect(-2, -2, 4, 4);
      particle.setPosition(pixelX + (Math.random() - 0.5) * 10, pixelY);
      particle.setDepth(50);

      this.scene.tweens.add({
        targets: particle,
        y: pixelY + 10,
        alpha: 0,
        duration: 500,
        ease: 'Quad.easeIn',
        onComplete: () => particle.destroy(),
      });
    }
  }

  waterCrop(pos: GridPosition): boolean {
    const key = this.getCropKey(pos);
    const cropState = this.crops.get(key);

    if (!cropState) return false;
    if (cropState.watered) return false; // Already watered

    cropState.watered = true;
    cropState.daysSinceWatered = 0;

    // Visual feedback
    this.createWaterParticles(pos);

    this.events.emit('crop-watered', {
      position: pos,
      cropType: cropState.cropType,
    });

    return true;
  }

  private createWaterParticles(pos: GridPosition): void {
    const pixelX = pos.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = pos.y * TILE_SIZE + TILE_SIZE / 2;

    for (let i = 0; i < 4; i++) {
      const particle = this.scene.add.graphics();
      particle.fillStyle(0x3b82f6, 0.8); // Blue for water
      particle.fillCircle(0, 0, 2);
      particle.setPosition(
        pixelX + (Math.random() - 0.5) * 12,
        pixelY - 8
      );
      particle.setDepth(50);

      this.scene.tweens.add({
        targets: particle,
        y: pixelY + 4,
        alpha: 0,
        duration: 300 + Math.random() * 200,
        ease: 'Quad.easeIn',
        onComplete: () => particle.destroy(),
      });
    }
  }

  applyFertilizer(pos: GridPosition, level: number): boolean {
    const key = this.getCropKey(pos);
    const cropState = this.crops.get(key);

    if (!cropState) return false;
    if (cropState.fertilizer >= level) return false; // Already has better fertilizer

    cropState.fertilizer = level;

    this.events.emit('fertilizer-applied', {
      position: pos,
      level,
    });

    return true;
  }

  harvestCrop(pos: GridPosition): {
    cropType: CropType;
    quality: CropQuality;
    quantity: number;
  } | null {
    const key = this.getCropKey(pos);
    const cropState = this.crops.get(key);

    if (!cropState) return null;
    if (cropState.currentStage < 4) return null; // Not ready

    const cropDef = getCropDefinition(cropState.cropType);

    // Calculate quality based on fertilizer
    const quality = calculateQuality(cropDef, cropState.fertilizer);

    // Calculate quantity
    const { min, max } = cropDef.harvestYield;
    const quantity = Math.floor(Math.random() * (max - min + 1)) + min;

    // Handle regrowing crops
    if (cropDef.regrowDays > 0) {
      // Reset to regrow state
      cropState.currentStage = 2; // Go back to mid-growth
      cropState.plantedDay = this.timeManager.getDay();
      cropState.harvestCount++;
      this.setCropTile(pos, 2);

      this.events.emit('crop-regrow', {
        position: pos,
        cropType: cropState.cropType,
        harvestCount: cropState.harvestCount,
      });
    } else {
      // Remove one-time crops
      this.crops.delete(key);
      this.tileManager.setObjectTile(pos.x, pos.y, TILE_INDICES.EMPTY);
    }

    this.events.emit('crop-harvested', {
      position: pos,
      cropType: cropState.cropType,
      quality,
      quantity,
    });

    return {
      cropType: cropState.cropType,
      quality,
      quantity,
    };
  }

  getCropQualityMultiplier(quality: CropQuality): number {
    return QUALITY_MULTIPLIERS[quality];
  }

  removeCrop(pos: GridPosition): CropState | null {
    const key = this.getCropKey(pos);
    const crop = this.crops.get(key);
    if (crop) {
      this.crops.delete(key);
    }
    return crop || null;
  }

  getCropAt(pos: GridPosition): CropState | null {
    return this.crops.get(this.getCropKey(pos)) || null;
  }

  private createTillParticles(pos: GridPosition): void {
    const pixelX = pos.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = pos.y * TILE_SIZE + TILE_SIZE / 2;

    for (let i = 0; i < 6; i++) {
      const particle = this.scene.add.graphics();
      particle.fillStyle(0x78350f, 1);
      particle.fillRect(-2, -2, 4, 4);
      particle.setPosition(pixelX, pixelY);
      particle.setDepth(50);

      const angle = (i / 6) * Math.PI * 2;
      const distance = 15 + Math.random() * 10;

      this.scene.tweens.add({
        targets: particle,
        x: pixelX + Math.cos(angle) * distance,
        y: pixelY + Math.sin(angle) * distance - 8,
        alpha: 0,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  private createPlantParticles(pos: GridPosition): void {
    const pixelX = pos.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = pos.y * TILE_SIZE + TILE_SIZE / 2;

    for (let i = 0; i < 4; i++) {
      const particle = this.scene.add.graphics();
      particle.fillStyle(0x22c55e, 1);
      particle.fillRect(-1, -1, 2, 2);
      particle.setPosition(pixelX + (Math.random() - 0.5) * 10, pixelY);
      particle.setDepth(50);

      this.scene.tweens.add({
        targets: particle,
        y: pixelY - 15 - Math.random() * 10,
        alpha: 0,
        duration: 400 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  update(): void {
    this.updateTillIndicator();
  }

  private updateTillIndicator(): void {
    if (!this.tillIndicator) return;

    this.tillIndicator.clear();

    // Only show indicator when hoe is equipped
    if (this.currentTool !== ToolType.HOE) return;

    const facingTile = this.player.getFacingTile();

    if (this.canTill(facingTile)) {
      const pixelX = facingTile.x * TILE_SIZE;
      const pixelY = facingTile.y * TILE_SIZE;

      // Draw green highlight for tillable tile
      this.tillIndicator.lineStyle(2, 0x22c55e, 0.8);
      this.tillIndicator.strokeRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
    } else if (this.canPlant(facingTile)) {
      const pixelX = facingTile.x * TILE_SIZE;
      const pixelY = facingTile.y * TILE_SIZE;

      // Draw blue highlight for plantable tile
      this.tillIndicator.lineStyle(2, 0x3b82f6, 0.8);
      this.tillIndicator.strokeRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
    }
  }

  /**
   * Apply a remote till from multiplayer
   */
  applyRemoteTill(position: GridPosition): void {
    // Change ground to tilled soil
    this.tileManager.setGroundTile(position.x, position.y, TILE_INDICES.TILLED_SOIL);

    // Create particle effect
    this.createTillParticles(position);
  }

  /**
   * Apply a remote plant from multiplayer
   */
  applyRemotePlant(position: GridPosition, cropType: CropType): void {
    const currentDay = this.timeManager.getDay();
    const currentSeason = this.timeManager.getSeason();

    // Create crop state
    const cropState: CropState = {
      cropType,
      plantedDay: currentDay,
      plantedSeason: currentSeason,
      currentStage: 1,
      position: { ...position },
      watered: false,
      fertilizer: 0,
      daysSinceWatered: 0,
      harvestCount: 0,
    };

    // Store crop
    this.crops.set(this.getCropKey(position), cropState);

    // Set initial crop tile
    this.setCropTile(position, 1);

    // Create particle effect
    this.createPlantParticles(position);
  }

  // Serialization for save system
  toJSON(): Array<{
    key: string;
    cropType: CropType;
    plantedDay: number;
    plantedSeason: Season;
    currentStage: number;
    position: GridPosition;
    watered: boolean;
    fertilizer: number;
    daysSinceWatered: number;
    harvestCount: number;
  }> {
    return Array.from(this.crops.entries()).map(([key, crop]) => ({
      key,
      cropType: crop.cropType,
      plantedDay: crop.plantedDay,
      plantedSeason: crop.plantedSeason,
      currentStage: crop.currentStage,
      position: crop.position,
      watered: crop.watered,
      fertilizer: crop.fertilizer,
      daysSinceWatered: crop.daysSinceWatered,
      harvestCount: crop.harvestCount,
    }));
  }

  fromJSON(
    data: Array<{
      key: string;
      cropType: CropType;
      plantedDay: number;
      plantedSeason?: Season;
      currentStage: number;
      position: GridPosition;
      watered?: boolean;
      fertilizer?: number;
      daysSinceWatered?: number;
      harvestCount?: number;
    }>
  ): void {
    this.crops.clear();
    data.forEach((cropData) => {
      const cropState: CropState = {
        cropType: cropData.cropType,
        plantedDay: cropData.plantedDay,
        plantedSeason: cropData.plantedSeason ?? Season.SPRING,
        currentStage: cropData.currentStage,
        position: cropData.position,
        watered: cropData.watered ?? false,
        fertilizer: cropData.fertilizer ?? 0,
        daysSinceWatered: cropData.daysSinceWatered ?? 0,
        harvestCount: cropData.harvestCount ?? 0,
      };
      this.crops.set(cropData.key, cropState);
      // Update the tile to show the crop
      this.setCropTile(cropData.position, cropData.currentStage);
    });
  }
}
