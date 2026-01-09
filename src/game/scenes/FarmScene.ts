import Phaser from 'phaser';
import { TILE_SIZE, MULTIPLAYER, MAP_WIDTH, MAP_HEIGHT } from '../config';
import { TileManager, MapData } from '../world/TileManager';
import { MapGenerator } from '../world/MapGenerator';
import { Player } from '../entities/Player';
import { InputManager } from '../systems/InputManager';
import { HarvestSystem } from '../systems/HarvestSystem';
import { TimeManager } from '../systems/TimeManager';
import { AudioManager } from '../systems/AudioManager';
import { FarmingSystem } from '../systems/FarmingSystem';
import { InventorySystem } from '../systems/InventorySystem';
import { CraftingSystem } from '../systems/CraftingSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { TILE_INDICES } from '../data/TileRegistry';
import { mapHotbarIdToToolType, ToolType } from '../data/ToolRegistry';
import type { ResourceType } from '../data/TileRegistry';
import { CropType } from '../data/CropRegistry';
import { ItemType, ItemCategory, getItemDefinition } from '../data/ItemRegistry';

// Map seed items to crop types
const SEED_TO_CROP: Partial<Record<ItemType, CropType>> = {
  [ItemType.PARSNIP_SEEDS]: CropType.PARSNIP,
  [ItemType.POTATO_SEEDS]: CropType.POTATO,
  [ItemType.CAULIFLOWER_SEEDS]: CropType.CAULIFLOWER,
  [ItemType.TULIP_SEEDS]: CropType.TULIP,
  [ItemType.MELON_SEEDS]: CropType.MELON,
  [ItemType.TOMATO_SEEDS]: CropType.TOMATO,
  [ItemType.CORN_SEEDS]: CropType.CORN,
  [ItemType.SUNFLOWER_SEEDS]: CropType.SUNFLOWER,
  [ItemType.PUMPKIN_SEEDS]: CropType.PUMPKIN,
  [ItemType.EGGPLANT_SEEDS]: CropType.EGGPLANT,
  [ItemType.CRANBERRY_SEEDS]: CropType.CRANBERRY,
  [ItemType.WHEAT_SEEDS]: CropType.WHEAT,
  [ItemType.CARROT_SEEDS]: CropType.CARROT,
  [ItemType.STRAWBERRY_SEEDS]: CropType.STRAWBERRY,
  [ItemType.ANCIENT_SEEDS]: CropType.ANCIENT_FRUIT,
};
import { MultiplayerManager } from '../multiplayer/MultiplayerManager';
import { RemotePlayerManager } from '../multiplayer/RemotePlayerManager';
import { WorldSyncManager } from '../multiplayer/WorldSyncManager';
import {
  PlayerState,
  WorldChangeMessage,
  ConnectionStatus,
  MultiplayerEventType,
} from '../multiplayer/types';

// Legacy: Keeping original hand-crafted farm as alternative mode
// Comment out to use procedural generation
const USE_PROCEDURAL = true; // Toggle between procedural and hand-crafted
const FARM_WIDTH = 48;
const FARM_HEIGHT = 48;

function createFarmMap(): MapData {
  const groundLayer: number[][] = [];
  const objectLayer: number[][] = [];

  for (let y = 0; y < FARM_HEIGHT; y++) {
    const groundRow: number[] = [];
    const objectRow: number[] = [];

    for (let x = 0; x < FARM_WIDTH; x++) {
      // Default to grass
      let ground = TILE_INDICES.GRASS;
      let object = TILE_INDICES.EMPTY;

      // Border with water
      if (x === 0 || y === 0 || x === FARM_WIDTH - 1 || y === FARM_HEIGHT - 1) {
        ground = TILE_INDICES.WATER;
      }
      // Second border with sand
      else if (x === 1 || y === 1 || x === FARM_WIDTH - 2 || y === FARM_HEIGHT - 2) {
        ground = TILE_INDICES.SAND;
      }
      // ===== FARMHOUSE AREA (top-left, 4-12 x 4-9) =====
      // Farmhouse floor
      else if (x >= 5 && x <= 11 && y >= 5 && y <= 8) {
        ground = TILE_INDICES.WOODEN_FLOOR;
      }
      // Farmhouse walls (top wall)
      else if (x >= 4 && x <= 12 && y === 4) {
        ground = TILE_INDICES.GRASS;
        object = TILE_INDICES.WOODEN_WALL;
      }
      // Farmhouse walls (side walls)
      else if ((x === 4 || x === 12) && y >= 5 && y <= 8) {
        ground = TILE_INDICES.GRASS;
        object = TILE_INDICES.WOODEN_WALL;
      }
      // Farmhouse bottom wall with door
      else if (y === 9 && x >= 4 && x <= 12) {
        if (x === 8) {
          // Door entrance
          ground = TILE_INDICES.WOODEN_FLOOR;
        } else {
          ground = TILE_INDICES.GRASS;
          object = TILE_INDICES.WOODEN_WALL;
        }
      }
      // Bed inside farmhouse (interact to sleep)
      else if (x === 6 && y === 6) {
        ground = TILE_INDICES.WOODEN_FLOOR;
        object = TILE_INDICES.BED;
      }
      // Table inside farmhouse
      else if (x === 10 && y === 6) {
        ground = TILE_INDICES.WOODEN_FLOOR;
        object = TILE_INDICES.TABLE;
      }

      // ===== SHIPPING BIN (near farmhouse) =====
      else if (x === 14 && y === 6) {
        object = TILE_INDICES.CHEST;
      }

      // ===== SEED SHOP AREA (right side) =====
      // Shop floor
      else if (x >= 38 && x <= 42 && y >= 10 && y <= 14) {
        ground = TILE_INDICES.WOODEN_FLOOR;
      }
      // Shop walls
      else if (x >= 37 && x <= 43 && y === 9) {
        object = TILE_INDICES.WOODEN_WALL;
      }
      else if ((x === 37 || x === 43) && y >= 10 && y <= 14) {
        object = TILE_INDICES.WOODEN_WALL;
      }
      else if (y === 15 && x >= 37 && x <= 43) {
        if (x === 40) {
          ground = TILE_INDICES.WOODEN_FLOOR; // shop entrance
        } else {
          object = TILE_INDICES.WOODEN_WALL;
        }
      }
      // Shop sign
      else if (x === 40 && y === 16) {
        object = TILE_INDICES.SHOP_SIGN;
      }

      // ===== MAIN PATH (connects farmhouse to shop) =====
      else if (y === 12 && x >= 8 && x <= 40) {
        ground = TILE_INDICES.DIRT;
      }
      // Path down from farmhouse door
      else if (x === 8 && y >= 10 && y <= 12) {
        ground = TILE_INDICES.DIRT;
      }
      // Path to shop entrance
      else if (x === 40 && y >= 12 && y <= 15) {
        ground = TILE_INDICES.DIRT;
      }

      // ===== FARMING AREA (central open area) =====
      // This is left as grass for tilling

      // ===== TREES (forest corners) =====
      // Bottom-left forest
      else if (x >= 3 && x <= 8 && y >= 38 && y <= 44) {
        if ((x + y) % 3 === 0 && x > 2 && y < 45) {
          object = TILE_INDICES.TREE;
        }
      }
      // Top-right forest
      else if (x >= 40 && x <= 45 && y >= 3 && y <= 7) {
        if ((x + y) % 3 === 0 && x < 46 && y > 2) {
          object = TILE_INDICES.TREE;
        }
      }

      // ===== ROCKS (quarry area, bottom-right) =====
      else if (x >= 38 && x <= 44 && y >= 38 && y <= 44) {
        if ((x * y) % 4 === 0) {
          object = TILE_INDICES.ROCK;
        }
      }

      // ===== BUSHES (scattered) =====
      else if (x >= 20 && x <= 30 && y >= 30 && y <= 35) {
        if ((x + y * 2) % 7 === 0) {
          object = TILE_INDICES.BUSH;
        }
      }

      // ===== FENCING around farm area =====
      else if (y === 20 && x >= 3 && x <= 35 && x % 2 === 0) {
        object = TILE_INDICES.WOODEN_FENCE;
      }

      groundRow.push(ground);
      objectRow.push(object);
    }

    groundLayer.push(groundRow);
    objectLayer.push(objectRow);
  }

  return {
    width: FARM_WIDTH,
    height: FARM_HEIGHT,
    groundLayer,
    objectLayer,
    playerSpawn: { x: 8, y: 11 }, // Spawn just outside farmhouse door
  };
}

interface AmbientParticle {
  sprite: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  type: 'leaf' | 'dust' | 'sparkle';
}

export class FarmScene extends Phaser.Scene {
  private tileManager!: TileManager;
  private player!: Player;
  private inputManager!: InputManager;
  private harvestSystem!: HarvestSystem;
  private timeManager!: TimeManager;
  private audioManager!: AudioManager;
  private farmingSystem!: FarmingSystem;
  private inventorySystem!: InventorySystem;
  private craftingSystem!: CraftingSystem;
  private economySystem!: EconomySystem;

  private isInitialized: boolean = false;

  // Visual effects
  private ambientParticles: AmbientParticle[] = [];
  private dayNightOverlay!: Phaser.GameObjects.Graphics;
  private seasonOverlay!: Phaser.GameObjects.Graphics;
  private sleepOverlay!: Phaser.GameObjects.Graphics;
  private isSleeping: boolean = false;

  // Multiplayer
  private multiplayerManager: MultiplayerManager | null = null;
  private remotePlayerManager: RemotePlayerManager | null = null;
  private worldSyncManager: WorldSyncManager | null = null;
  private isMultiplayer: boolean = false;
  private roomId: string | null = null;
  private mapSeed: string = 'farm';

  constructor() {
    super({ key: 'FarmScene' });
  }

  create(): void {
    this.initializeGame();
  }

  private initializeGame(): void {
    // Parse URL params for multiplayer and debug
    const { seed, roomId, debug, forceBiome } = this.parseUrlParams();
    this.mapSeed = seed;
    this.roomId = roomId;
    this.isMultiplayer = roomId !== null;

    // Create map (procedural or hand-crafted)
    const farmMap = USE_PROCEDURAL
      ? new MapGenerator(seed, { debug: !!debug }).generate(MAP_WIDTH, MAP_HEIGHT)
      : createFarmMap();

    console.log(`World generated! Size: ${farmMap.width}x${farmMap.height}, Seed: ${seed}`);

    // Log debug info
    if (debug) {
      console.log(`Debug mode: ${debug}`);
    }
    if (forceBiome) {
      console.log(`Force biome: ${forceBiome} (not yet implemented - use different seeds to get different biome distributions)`);
    }

    // Create tile manager and render map
    this.tileManager = new TileManager(this);
    this.tileManager.createFromMapData(farmMap);

    // Create player
    this.player = new Player(
      this,
      this.tileManager,
      farmMap.playerSpawn.x,
      farmMap.playerSpawn.y
    );

    // Set up multiplayer if room is specified
    if (this.isMultiplayer && roomId) {
      this.initializeMultiplayer(roomId, seed);
    }

    // Set up input
    this.inputManager = new InputManager(this);

    // Set up harvest system
    this.harvestSystem = new HarvestSystem(this, this.player, this.tileManager);
    this.harvestSystem.events.on('harvest', this.onHarvest, this);

    // Set up time manager
    this.timeManager = new TimeManager();
    this.timeManager.events.on('time-changed', this.onTimeChanged, this);
    this.timeManager.events.on('new-day', this.onNewDay, this);

    // Set up audio manager
    this.audioManager = new AudioManager(this);

    // Set up farming system
    this.farmingSystem = new FarmingSystem(this, this.player, this.tileManager, this.timeManager);
    this.farmingSystem.events.on('tilled', this.onTilled, this);
    this.farmingSystem.events.on('planted', this.onPlanted, this);

    // Set up inventory system
    this.inventorySystem = new InventorySystem(this);
    // Give player starting tools
    this.inventorySystem.addItem(ItemType.HOE, 1);
    this.inventorySystem.addItem(ItemType.WATERING_CAN, 1);
    // Give player starting seeds
    this.inventorySystem.addItem(ItemType.PARSNIP_SEEDS, 15);

    // Set up crafting system
    this.craftingSystem = new CraftingSystem(this, this.inventorySystem);

    // Set up economy system
    this.economySystem = new EconomySystem();
    this.economySystem.events.on('gold-changed', this.onGoldChanged, this);

    // Set up camera
    this.setupCamera();

    // Create overlays
    this.createDayNightOverlay();
    this.createSeasonOverlay();
    this.createSleepOverlay();

    // Start ambient particle system
    this.time.addEvent({
      delay: 500,
      callback: this.spawnAmbientParticle,
      callbackScope: this,
      loop: true,
    });

    // Launch UI scene
    this.scene.launch('UIScene');

    // Listen for tool changes from UIScene
    const uiScene = this.scene.get('UIScene');
    uiScene.events.on('tool-changed', this.onToolChanged, this);

    console.log('Farm initialized! WASD to move, E to interact, 1-9 for hotbar');
    this.isInitialized = true;
  }

  private parseUrlParams(): { seed: string; roomId: string | null; debug: string | null; forceBiome: string | null } {
    const params = MultiplayerManager.parseUrlParams();
    const urlParams = new URLSearchParams(window.location.search);
    return {
      seed: params.seed || 'farm',
      roomId: params.roomId,
      debug: urlParams.get('debug'),
      forceBiome: urlParams.get('biome'),
    };
  }

  private async initializeMultiplayer(roomId: string, seed: string): Promise<void> {
    const playerId = Math.random().toString(36).substring(2, 10);
    const playerName = `Farmer ${playerId.substring(0, 4)}`;
    const playerColor = MULTIPLAYER.PLAYER_COLORS[0] ?? 0x22c55e;

    this.player.setPlayerId(playerId);
    this.player.setPlayerName(playerName);
    this.player.setPlayerColor(playerColor);

    this.multiplayerManager = new MultiplayerManager(roomId, seed);
    this.remotePlayerManager = new RemotePlayerManager(this);
    this.worldSyncManager = new WorldSyncManager();

    this.multiplayerManager.events.on('player-joined', this.onRemotePlayerJoined, this);
    this.multiplayerManager.events.on('player-left', this.onRemotePlayerLeft, this);
    this.multiplayerManager.events.on('player-moved', this.onRemotePlayerMoved, this);
    this.multiplayerManager.events.on('world-changed', this.onRemoteWorldChanged, this);
    this.multiplayerManager.events.on('connection-changed', this.onConnectionChanged, this);

    const connected = await this.multiplayerManager.initialize(playerId, playerName);

    if (connected) {
      this.multiplayerManager.startPositionBroadcast(() => ({
        x: this.player.getGridPosition().x,
        y: this.player.getGridPosition().y,
        facing: this.player.getFacing(),
        isMoving: this.player.getIsMoving(),
        health: this.player.getHealth(),
      }));

      console.log(`Multiplayer connected! Room: ${roomId}`);
    } else {
      console.warn('Failed to connect to multiplayer room');
      this.isMultiplayer = false;
    }
  }

  private onRemotePlayerJoined(state: PlayerState): void {
    if (!this.remotePlayerManager) return;
    this.remotePlayerManager.addPlayer(state);
    console.log(`Player joined: ${state.name}`);
    this.events.emit('multiplayer-player-joined', state);
  }

  private onRemotePlayerLeft(playerId: string): void {
    if (!this.remotePlayerManager) return;
    const player = this.remotePlayerManager.getPlayer(playerId);
    const playerName = player?.getName() || 'Unknown';
    this.remotePlayerManager.removePlayer(playerId);
    console.log(`Player left: ${playerName}`);
    this.events.emit('multiplayer-player-left', { playerId, playerName });
  }

  private onRemotePlayerMoved(state: PlayerState): void {
    if (!this.remotePlayerManager) return;
    this.remotePlayerManager.updatePlayer(state);
  }

  private onRemoteWorldChanged(change: WorldChangeMessage): void {
    if (!this.worldSyncManager) return;
    if (!this.worldSyncManager.shouldApplyChange(change)) return;

    switch (change.changeType) {
      case 'harvest':
        this.applyRemoteHarvest(change);
        break;
      case 'till':
        this.applyRemoteTill(change);
        break;
      case 'plant':
        this.applyRemotePlant(change);
        break;
    }

    this.worldSyncManager.applyRemoteChange(change);
  }

  private applyRemoteHarvest(change: WorldChangeMessage): void {
    const { position, data } = change;
    if (data.newTileIndex !== undefined) {
      this.tileManager.setObjectTile(position.x, position.y, data.newTileIndex);
    }
    this.createHarvestBurst(position.x, position.y, (data.resourceType as ResourceType) || 'tree');
  }

  private applyRemoteTill(change: WorldChangeMessage): void {
    const { position } = change;
    this.farmingSystem.applyRemoteTill?.(position);
  }

  private applyRemotePlant(change: WorldChangeMessage): void {
    const { position, data } = change;
    if (data.cropType) {
      this.farmingSystem.applyRemotePlant?.(position, data.cropType as CropType);
    }
  }

  private onConnectionChanged(status: ConnectionStatus): void {
    console.log(`Multiplayer connection status: ${status}`);
    this.events.emit('multiplayer-connection-changed', status);
  }

  private broadcastWorldChange(
    changeType: 'harvest' | 'till' | 'plant',
    position: { x: number; y: number },
    data: Record<string, unknown> = {}
  ): void {
    if (!this.isMultiplayer || !this.multiplayerManager || !this.worldSyncManager) return;

    const change = { changeType, position, data };

    this.worldSyncManager.registerLocalChange({
      type: MultiplayerEventType.WORLD_CHANGE,
      playerId: this.player.getPlayerId(),
      changeType,
      position,
      data,
      timestamp: Date.now(),
    });

    this.multiplayerManager.broadcastWorldChange(change);
  }

  private setupCamera(): void {
    const bounds = this.tileManager.getWorldBounds();
    this.cameras.main.setBounds(0, 0, bounds.width, bounds.height);
    this.cameras.main.startFollow(this.player.getSprite(), true, 0.08, 0.08);
    this.cameras.main.setZoom(3);
    this.cameras.main.setRoundPixels(true);
  }

  private createDayNightOverlay(): void {
    this.dayNightOverlay = this.add.graphics();
    this.dayNightOverlay.setScrollFactor(0);
    this.dayNightOverlay.setDepth(850);
    this.dayNightOverlay.fillStyle(0x1a1a4a, 1);
    this.dayNightOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
    this.dayNightOverlay.setAlpha(0);
  }

  private createSeasonOverlay(): void {
    this.seasonOverlay = this.add.graphics();
    this.seasonOverlay.setScrollFactor(0);
    this.seasonOverlay.setDepth(849); // Below day/night overlay
    this.seasonOverlay.setAlpha(0);
  }

  private createSleepOverlay(): void {
    this.sleepOverlay = this.add.graphics();
    this.sleepOverlay.setScrollFactor(0);
    this.sleepOverlay.setDepth(1000); // Above everything
    this.sleepOverlay.fillStyle(0x000000, 1);
    this.sleepOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
    this.sleepOverlay.setAlpha(0);
  }

  private updateDayNightOverlay(): void {
    const nightIntensity = this.timeManager.getNightIntensity();
    this.dayNightOverlay.setAlpha(nightIntensity * 0.5);
  }

  private updateSeasonOverlay(): void {
    const { color, intensity } = this.timeManager.getSeasonColorTint();
    this.seasonOverlay.clear();
    this.seasonOverlay.fillStyle(color, 1);
    this.seasonOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
    this.seasonOverlay.setAlpha(intensity);
  }

  private canSleep(): boolean {
    // Check if player is facing a bed tile
    const facingTile = this.player.getFacingTile();
    const { object } = this.tileManager.getTileAt(facingTile.x, facingTile.y);
    return object === TILE_INDICES.BED;
  }

  private canUseShop(): boolean {
    // Check if player is facing a shop sign
    const facingTile = this.player.getFacingTile();
    const { object } = this.tileManager.getTileAt(facingTile.x, facingTile.y);
    return object === TILE_INDICES.SHOP_SIGN;
  }

  private canUseShippingBin(): boolean {
    // Check if player is facing the shipping bin (chest)
    const facingTile = this.player.getFacingTile();
    const { object } = this.tileManager.getTileAt(facingTile.x, facingTile.y);
    return object === TILE_INDICES.CHEST;
  }

  private openShop(): void {
    // Get available seeds for current season
    const currentSeason = this.timeManager.getSeason();
    const availableSeeds = this.economySystem.getAvailableSeeds(currentSeason);

    // Emit event to open shop UI
    this.events.emit('open-shop', {
      items: availableSeeds,
      gold: this.economySystem.getGold(),
    });
  }

  private addToShippingBin(): boolean {
    // Get currently selected item
    const selectedSlot = this.inventorySystem.getSelectedItem();
    if (!selectedSlot || !selectedSlot.itemType) return false;

    // Try to add to shipping bin
    const added = this.economySystem.addToShippingBin(selectedSlot.itemType, 1);
    if (added) {
      // Remove from inventory
      this.inventorySystem.removeItem(selectedSlot.itemType, 1);
      this.events.emit('inventory-changed', this.inventorySystem);

      // Show feedback
      if (this.cache.audio.exists('sfx-switch')) {
        this.sound.play('sfx-switch', { volume: 0.3 });
      }

      // Show shipping bin value
      const binValue = this.economySystem.getShippingBinValue();
      console.log(`Added to shipping bin. Current value: ${binValue}g`);
      return true;
    }
    return false;
  }

  private async sleep(): Promise<void> {
    if (this.isSleeping) return;
    this.isSleeping = true;

    // Pause time during transition
    this.timeManager.pause();

    // Fade to black
    this.tweens.add({
      targets: this.sleepOverlay,
      alpha: 1,
      duration: 1000,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        // Process shipping bin (sell items overnight)
        const shippingValue = this.economySystem.processShippingBin();
        if (shippingValue > 0) {
          console.log(`Sold items for ${shippingValue}g`);
        }

        // Advance to next day
        const newDay = this.timeManager.advanceToNextDay();

        // Show day message
        this.showDayMessage(newDay);

        // Wait a moment then fade back in
        this.time.delayedCall(1500, () => {
          this.tweens.add({
            targets: this.sleepOverlay,
            alpha: 0,
            duration: 1000,
            ease: 'Sine.easeInOut',
            onComplete: () => {
              this.isSleeping = false;
              this.timeManager.resume();
            },
          });
        });
      },
    });
  }

  private showDayMessage(_day: number): void {
    const season = this.timeManager.getSeason();
    const dayOfSeason = this.timeManager.getDayOfSeason();
    const year = this.timeManager.getYear();

    const seasonName = season.charAt(0).toUpperCase() + season.slice(1);
    const message = `${seasonName} ${dayOfSeason}, Year ${year}`;

    const text = this.add.text(this.scale.width / 2, this.scale.height / 2, message, {
      fontFamily: 'monospace',
      fontSize: '24px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    });
    text.setOrigin(0.5);
    text.setScrollFactor(0);
    text.setDepth(1001);

    // Fade out the text
    this.time.delayedCall(1000, () => {
      this.tweens.add({
        targets: text,
        alpha: 0,
        duration: 500,
        onComplete: () => text.destroy(),
      });
    });
  }

  private onToolChanged(toolId: string | null): void {
    const toolType = toolId ? mapHotbarIdToToolType(toolId) : ToolType.HAND;
    this.harvestSystem.setCurrentTool(toolType);
    this.farmingSystem.setCurrentTool(toolType);
  }

  private onTimeChanged(timeState: { gameTime: number; day: number }): void {
    this.events.emit('time-update', timeState);
  }

  private onNewDay(data: { day: number }): void {
    this.events.emit('new-day', data);
  }

  private onGoldChanged(data: { gold: number; change: number }): void {
    this.events.emit('gold-changed', data);
  }

  private onTilled(data: { position: { x: number; y: number } }): void {
    if (this.cache.audio.exists('sfx-switch')) {
      this.sound.play('sfx-switch', { volume: 0.5 });
    }
    this.cameras.main.shake(80, 0.002);
    this.broadcastWorldChange('till', data.position);
  }

  private onPlanted(data: { position: { x: number; y: number }; cropType: CropType }): void {
    if (this.cache.audio.exists('sfx-switch')) {
      this.sound.play('sfx-switch', { volume: 0.3 });
    }
    this.broadcastWorldChange('plant', data.position, { cropType: data.cropType });
  }

  private onHarvest(data: {
    position: { x: number; y: number };
    resourceType: ResourceType;
    newTileIndex?: number;
  }): void {
    const itemType = this.mapResourceToItem(data.resourceType);
    this.inventorySystem.addItem(itemType, 1);

    this.events.emit('resource-collected', {
      resourceType: data.resourceType,
      amount: 1,
    });

    this.events.emit('inventory-changed', this.inventorySystem);
    this.audioManager.playHarvestSound(data.resourceType);
    this.createHarvestBurst(data.position.x, data.position.y, data.resourceType);
    this.cameras.main.shake(100, 0.003);

    this.broadcastWorldChange('harvest', data.position, {
      resourceType: data.resourceType,
      newTileIndex: data.newTileIndex,
    });
  }

  private mapResourceToItem(resourceType: ResourceType): ItemType {
    switch (resourceType) {
      case 'tree':
        return ItemType.WOOD;
      case 'rock':
        return ItemType.STONE;
      case 'bush':
        return ItemType.BERRY;
      case 'crop':
        return ItemType.BERRY;
      default:
        return ItemType.WOOD;
    }
  }

  private spawnAmbientParticle(): void {
    if (this.ambientParticles.length > 30) return;

    const camera = this.cameras.main;
    const types: ('leaf' | 'dust' | 'sparkle')[] = ['leaf', 'dust', 'sparkle'];
    const type = types[Math.floor(Math.random() * types.length)]!;

    const particle: AmbientParticle = {
      sprite: this.add.graphics(),
      x: camera.scrollX + Math.random() * this.scale.width / camera.zoom,
      y: camera.scrollY - 10,
      vx: (Math.random() - 0.5) * 0.5,
      vy: 0.3 + Math.random() * 0.3,
      life: 0,
      maxLife: 3000 + Math.random() * 2000,
      type,
    };

    this.drawParticle(particle);
    particle.sprite.setDepth(100);
    this.ambientParticles.push(particle);
  }

  private drawParticle(particle: AmbientParticle): void {
    const g = particle.sprite;
    g.clear();

    switch (particle.type) {
      case 'leaf':
        g.fillStyle(0x22c55e, 0.7);
        g.fillRect(-2, -1, 4, 2);
        g.fillRect(-1, -2, 2, 4);
        break;
      case 'dust':
        g.fillStyle(0xfcd34d, 0.5);
        g.fillCircle(0, 0, 1);
        break;
      case 'sparkle':
        g.fillStyle(0xffffff, 0.8);
        g.fillRect(-1, 0, 2, 1);
        g.fillRect(0, -1, 1, 2);
        break;
    }
  }

  private updateAmbientParticles(delta: number): void {
    for (let i = this.ambientParticles.length - 1; i >= 0; i--) {
      const particle = this.ambientParticles[i];
      if (!particle) continue;

      particle.life += delta;

      if (particle.type === 'leaf') {
        particle.x += particle.vx + Math.sin(particle.life * 0.003) * 0.3;
      } else {
        particle.x += particle.vx;
      }
      particle.y += particle.vy;

      particle.sprite.setPosition(particle.x, particle.y);

      const lifeRatio = particle.life / particle.maxLife;
      if (lifeRatio > 0.7) {
        particle.sprite.setAlpha(1 - ((lifeRatio - 0.7) / 0.3));
      }

      if (particle.life >= particle.maxLife) {
        particle.sprite.destroy();
        this.ambientParticles.splice(i, 1);
      }
    }
  }

  private createHarvestBurst(tileX: number, tileY: number, resourceType: ResourceType): void {
    const pixelX = tileX * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = tileY * TILE_SIZE + TILE_SIZE / 2;

    let color: number;
    switch (resourceType) {
      case 'tree':
        color = 0x22c55e;
        break;
      case 'rock':
        color = 0x9ca3af;
        break;
      case 'bush':
        color = 0xef4444;
        break;
      default:
        color = 0xfbbf24;
    }

    for (let i = 0; i < 12; i++) {
      const particle = this.add.graphics();
      particle.fillStyle(color, 1);
      particle.fillRect(-2, -2, 4, 4);
      particle.setPosition(pixelX, pixelY);
      particle.setDepth(50);

      const angle = (i / 12) * Math.PI * 2;
      const speed = 30 + Math.random() * 20;
      const targetX = pixelX + Math.cos(angle) * speed;
      const targetY = pixelY + Math.sin(angle) * speed - 15;

      this.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: 0.5,
        duration: 400 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }

    const text = this.add.text(pixelX, pixelY - 10, '+1', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    });
    text.setOrigin(0.5);
    text.setDepth(60);

    this.tweens.add({
      targets: text,
      y: pixelY - 30,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  // Public getters for UI access
  getInventorySystem(): InventorySystem {
    return this.inventorySystem;
  }

  getCraftingSystem(): CraftingSystem {
    return this.craftingSystem;
  }

  getEconomySystem(): EconomySystem {
    return this.economySystem;
  }

  isMultiplayerActive(): boolean {
    return this.isMultiplayer && this.multiplayerManager?.isConnected() === true;
  }

  getMultiplayerManager(): MultiplayerManager | null {
    return this.multiplayerManager;
  }

  getRemotePlayerManager(): RemotePlayerManager | null {
    return this.remotePlayerManager;
  }

  getRoomId(): string | null {
    return this.roomId;
  }

  getMapSeed(): string {
    return this.mapSeed;
  }

  update(_time: number, delta: number): void {
    if (!this.isInitialized) return;

    this.handleInput();
    this.harvestSystem.update(delta);
    this.farmingSystem.update();
    this.timeManager.update(delta);
    this.craftingSystem.update(delta);
    this.updateDayNightOverlay();
    this.updateSeasonOverlay();
    this.updateAmbientParticles(delta);

    if (this.remotePlayerManager) {
      this.remotePlayerManager.update(delta);
    }

    this.events.emit('player-moved', this.player.getGridPosition());
  }

  private handleInput(): void {
    // Don't process input while sleeping
    if (this.isSleeping) return;

    // Handle interact input (E key)
    if (this.inputManager.isInteractHeld()) {
      if (!this.harvestSystem.isHarvesting()) {
        // Check if facing bed - trigger sleep
        if (this.canSleep()) {
          this.sleep();
          return;
        }

        // Check if facing shop - open shop UI
        if (this.canUseShop()) {
          this.openShop();
          return;
        }

        // Check if facing shipping bin - add selected item
        if (this.canUseShippingBin()) {
          this.addToShippingBin();
          return;
        }

        // Get currently selected item from hotbar
        const selectedSlot = this.inventorySystem.getSelectedItem();
        const selectedItem = selectedSlot?.itemType ?? null;
        const facingTile = this.player.getFacingTile();

        // Check what action to perform based on selected item
        if (selectedItem) {
          const itemDef = getItemDefinition(selectedItem);

          // If watering can is selected, try to water
          if (selectedItem === ItemType.WATERING_CAN ||
              selectedItem === ItemType.COPPER_WATERING_CAN ||
              selectedItem === ItemType.IRON_WATERING_CAN ||
              selectedItem === ItemType.GOLD_WATERING_CAN ||
              selectedItem === ItemType.IRIDIUM_WATERING_CAN) {
            const watered = this.farmingSystem.waterCrop(facingTile);
            if (watered) {
              if (this.cache.audio.exists('sfx-switch')) {
                this.sound.play('sfx-switch', { volume: 0.3 });
              }
              return;
            }
          }

          // If seed is selected, try to plant
          if (itemDef?.category === ItemCategory.SEED) {
            const cropType = SEED_TO_CROP[selectedItem as ItemType];
            if (cropType && this.farmingSystem.canPlant(facingTile)) {
              const planted = this.farmingSystem.tryPlant(cropType);
              if (planted) {
                // Remove one seed from inventory
                this.inventorySystem.removeItem(selectedItem, 1);
                this.events.emit('inventory-changed', this.inventorySystem);
                return;
              }
            }
          }
        }

        // Try to harvest (hold-based harvesting for resources)
        const harvestStarted = this.harvestSystem.startHarvest();

        // If harvest didn't start, try to till (if hoe equipped)
        if (!harvestStarted) {
          this.farmingSystem.tryTill();
        }
      }
    } else {
      if (this.harvestSystem.isHarvesting()) {
        this.harvestSystem.cancelHarvest();
      }
    }

    // Don't move while harvesting
    if (this.harvestSystem.isHarvesting()) return;

    // Handle movement
    if (!this.player.canMove()) return;

    const direction = this.inputManager.getMovementDirection();
    if (direction) {
      const moved = this.player.move(direction);
      if (moved) {
        this.audioManager.playFootstep();
      }
    }
  }
}
