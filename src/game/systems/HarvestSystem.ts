import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { getTileDefinition } from '../data/TileRegistry';
import { ToolType, getToolDefinition, canToolHarvest, getToolForResource } from '../data/ToolRegistry';
import type { Player, GridPosition } from '../entities/Player';
import type { TileManager } from '../world/TileManager';

// Survival system interface for optional stamina integration
interface SurvivalSystemLike {
  useStamina(amount: number): boolean;
}

interface HarvestAction {
  tilePos: GridPosition;
  totalTime: number;
  elapsed: number;
  tileIndex: number;
  toolUsed: ToolType;
}

export class HarvestSystem {
  private scene: Phaser.Scene;
  private player: Player;
  private tileManager: TileManager;
  private survivalSystem: SurvivalSystemLike | null = null;
  private activeHarvest: HarvestAction | null = null;
  private progressBar: Phaser.GameObjects.Graphics | null = null;
  private harvestIndicator: Phaser.GameObjects.Graphics | null = null;
  private wrongToolText: Phaser.GameObjects.Text | null = null;
  private currentTool: ToolType = ToolType.HAND;

  // Event emitter for harvest completion
  public events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene, player: Player, tileManager: TileManager) {
    this.scene = scene;
    this.player = player;
    this.tileManager = tileManager;
    this.events = new Phaser.Events.EventEmitter();

    this.createProgressBar();
    this.createHarvestIndicator();
  }

  private createProgressBar(): void {
    this.progressBar = this.scene.add.graphics();
    this.progressBar.setDepth(100);
    this.progressBar.setVisible(false);
  }

  private createHarvestIndicator(): void {
    this.harvestIndicator = this.scene.add.graphics();
    this.harvestIndicator.setDepth(5);
  }

  setCurrentTool(tool: ToolType): void {
    this.currentTool = tool;
  }

  getCurrentTool(): ToolType {
    return this.currentTool;
  }

  setSurvivalSystem(survivalSystem: SurvivalSystemLike): void {
    this.survivalSystem = survivalSystem;
  }

  canHarvest(tilePos: GridPosition): boolean {
    const { object } = this.tileManager.getTileAt(tilePos.x, tilePos.y);
    if (object === -1) return false;

    const def = getTileDefinition(object);
    return def?.harvestable ?? false;
  }

  canHarvestWithCurrentTool(tilePos: GridPosition): { canHarvest: boolean; reason?: string } {
    const { object } = this.tileManager.getTileAt(tilePos.x, tilePos.y);
    if (object === -1) return { canHarvest: false };

    const def = getTileDefinition(object);
    if (!def?.harvestable || !def.resourceType) {
      return { canHarvest: false };
    }

    // Check if current tool can harvest this resource
    if (!canToolHarvest(this.currentTool, def.resourceType)) {
      const requiredTool = getToolForResource(def.resourceType);
      const toolName = requiredTool ? getToolDefinition(requiredTool).name : 'correct tool';
      return { canHarvest: false, reason: `Need ${toolName}!` };
    }

    return { canHarvest: true };
  }

  startHarvest(): boolean {
    if (this.activeHarvest) return false;

    const facingTile = this.player.getFacingTile();

    // Check basic harvestability
    if (!this.canHarvest(facingTile)) return false;

    // Check tool validity
    const toolCheck = this.canHarvestWithCurrentTool(facingTile);
    if (!toolCheck.canHarvest) {
      if (toolCheck.reason) {
        this.showWrongToolMessage(toolCheck.reason, facingTile);
      }
      return false;
    }

    const { object } = this.tileManager.getTileAt(facingTile.x, facingTile.y);
    const def = getTileDefinition(object);
    if (!def?.harvestTime) return false;

    // Get tool definition for speed multiplier and stamina cost
    const toolDef = getToolDefinition(this.currentTool);

    // Check stamina before harvesting
    if (this.survivalSystem) {
      if (!this.survivalSystem.useStamina(toolDef.staminaCost)) {
        // Not enough stamina - survivalSystem will emit 'stamina-insufficient'
        return false;
      }
    }

    const adjustedTime = def.harvestTime / toolDef.harvestSpeedMultiplier;

    this.activeHarvest = {
      tilePos: facingTile,
      totalTime: adjustedTime,
      elapsed: 0,
      tileIndex: object,
      toolUsed: this.currentTool,
    };

    this.progressBar?.setVisible(true);
    return true;
  }

  private showWrongToolMessage(message: string, tilePos: GridPosition): void {
    // Remove any existing message
    this.wrongToolText?.destroy();

    const pixelX = tilePos.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = tilePos.y * TILE_SIZE - 10;

    this.wrongToolText = this.scene.add.text(pixelX, pixelY, message, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ef4444',
      stroke: '#000000',
      strokeThickness: 2,
    });
    this.wrongToolText.setOrigin(0.5, 1);
    this.wrongToolText.setDepth(200);

    // Animate and destroy
    this.scene.tweens.add({
      targets: this.wrongToolText,
      y: pixelY - 15,
      alpha: 0,
      duration: 1000,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.wrongToolText?.destroy();
        this.wrongToolText = null;
      },
    });
  }

  update(delta: number): void {
    this.updateHarvestIndicator();

    if (!this.activeHarvest) return;

    this.activeHarvest.elapsed += delta;
    this.updateProgressBar();

    // Check if still facing the same tile
    const facingTile = this.player.getFacingTile();
    if (facingTile.x !== this.activeHarvest.tilePos.x || facingTile.y !== this.activeHarvest.tilePos.y) {
      this.cancelHarvest();
      return;
    }

    // Check if harvest is complete
    if (this.activeHarvest.elapsed >= this.activeHarvest.totalTime) {
      this.completeHarvest();
    }
  }

  private updateProgressBar(): void {
    if (!this.progressBar || !this.activeHarvest) return;

    const progress = Math.min(this.activeHarvest.elapsed / this.activeHarvest.totalTime, 1);
    const tilePos = this.activeHarvest.tilePos;
    const pixelX = tilePos.x * TILE_SIZE;
    const pixelY = tilePos.y * TILE_SIZE - 6;
    const barWidth = TILE_SIZE;
    const barHeight = 4;

    this.progressBar.clear();

    // Background
    this.progressBar.fillStyle(0x333333, 0.8);
    this.progressBar.fillRect(pixelX, pixelY, barWidth, barHeight);

    // Progress fill
    this.progressBar.fillStyle(0x22c55e, 1);
    this.progressBar.fillRect(pixelX, pixelY, barWidth * progress, barHeight);

    // Border
    this.progressBar.lineStyle(1, 0xffffff, 0.5);
    this.progressBar.strokeRect(pixelX, pixelY, barWidth, barHeight);
  }

  private updateHarvestIndicator(): void {
    if (!this.harvestIndicator) return;

    this.harvestIndicator.clear();

    const facingTile = this.player.getFacingTile();
    if (this.canHarvest(facingTile)) {
      const pixelX = facingTile.x * TILE_SIZE;
      const pixelY = facingTile.y * TILE_SIZE;

      // Check if current tool can harvest
      const toolCheck = this.canHarvestWithCurrentTool(facingTile);

      // Draw highlight: yellow if can harvest, red if wrong tool
      const color = toolCheck.canHarvest ? 0xfbbf24 : 0xef4444;
      this.harvestIndicator.lineStyle(2, color, 0.8);
      this.harvestIndicator.strokeRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
    }
  }

  cancelHarvest(): void {
    this.activeHarvest = null;
    this.progressBar?.setVisible(false);
    this.progressBar?.clear();
  }

  private completeHarvest(): void {
    if (!this.activeHarvest) return;

    const { tilePos, tileIndex } = this.activeHarvest;
    const def = getTileDefinition(tileIndex);

    if (def?.harvestedIndex !== undefined) {
      // Change tile to harvested state
      this.tileManager.setObjectTile(tilePos.x, tilePos.y, def.harvestedIndex);

      // Update tile state
      this.tileManager.updateTileState(tilePos.x, tilePos.y, { currentHealth: 0 });

      // Emit harvest event with newTileIndex for multiplayer sync
      this.events.emit('harvest', {
        position: tilePos,
        resourceType: def.resourceType,
        newTileIndex: def.harvestedIndex,
      });
    }

    // Create particle effect
    this.createHarvestParticles(tilePos);

    this.cancelHarvest();
  }

  private createHarvestParticles(tilePos: GridPosition): void {
    const pixelX = tilePos.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = tilePos.y * TILE_SIZE + TILE_SIZE / 2;

    // Simple particle burst using graphics
    for (let i = 0; i < 6; i++) {
      const particle = this.scene.add.graphics();
      particle.fillStyle(0xfbbf24, 1);
      particle.fillCircle(0, 0, 2);
      particle.setPosition(pixelX, pixelY);
      particle.setDepth(50);

      const angle = (i / 6) * Math.PI * 2;
      const distance = 20;

      this.scene.tweens.add({
        targets: particle,
        x: pixelX + Math.cos(angle) * distance,
        y: pixelY + Math.sin(angle) * distance - 10,
        alpha: 0,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  isHarvesting(): boolean {
    return this.activeHarvest !== null;
  }

  getProgress(): number {
    if (!this.activeHarvest) return 0;
    return this.activeHarvest.elapsed / this.activeHarvest.totalTime;
  }
}
