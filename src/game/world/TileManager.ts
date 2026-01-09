import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { getTileDefinition, isWalkable, TILE_INDICES } from '../data/TileRegistry';

// Map data interface (previously from MapGenerator)
export interface MapData {
  width: number;
  height: number;
  groundLayer: number[][];
  objectLayer: number[][];
  playerSpawn: { x: number; y: number };
  // Optional debug data
  biomeMap?: string[][];
  elevationMap?: number[][];
}

export interface TileState {
  currentHealth: number;
  maxHealth: number;
  originalIndex: number;
}

export class TileManager {
  private scene: Phaser.Scene;
  private groundLayer: Phaser.Tilemaps.TilemapLayer;
  private objectLayer: Phaser.Tilemaps.TilemapLayer;
  private tilemap: Phaser.Tilemaps.Tilemap;
  private tileStates: Map<string, TileState> = new Map();
  private customSprites: Map<string, Phaser.GameObjects.Image> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.tilemap = null!;
    this.groundLayer = null!;
    this.objectLayer = null!;
  }

  createFromMapData(map: MapData): void {
    // Create tilemap from generated data
    this.tilemap = this.scene.make.tilemap({
      data: map.groundLayer,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    // Add tileset
    const tileset = this.tilemap.addTilesetImage('tileset', 'tileset', TILE_SIZE, TILE_SIZE, 0, 0);
    if (!tileset) {
      console.error('Failed to create tileset');
      return;
    }

    // Create ground layer
    const groundLayer = this.tilemap.createLayer(0, tileset, 0, 0);
    if (!groundLayer) {
      console.error('Failed to create ground layer');
      return;
    }
    this.groundLayer = groundLayer;

    // Add custom water sprites on top of water tiles
    this.addCustomGroundSprites(map);

    // Create object layer manually using sprites (since we need dynamic tiles)
    this.createObjectLayer(map);

    // Add custom rock sprites on top of rock tiles
    this.addCustomObjectSprites(map);

    // Initialize tile states for harvestable resources
    this.initializeTileStates(map);
  }

  private addCustomGroundSprites(map: MapData): void {
    // Add custom water sprites
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const groundIndex = map.groundLayer[y]?.[x];
        if (groundIndex === TILE_INDICES.WATER) {
          const sprite = this.scene.add.image(
            x * TILE_SIZE + TILE_SIZE / 2,
            y * TILE_SIZE + TILE_SIZE / 2,
            'water-custom'
          );
          sprite.setDepth(1);
          this.customSprites.set(`ground-${x},${y}`, sprite);
        }
      }
    }
  }

  private addCustomObjectSprites(map: MapData): void {
    // Add custom rock sprites
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const objectIndex = map.objectLayer[y]?.[x];
        if (objectIndex === TILE_INDICES.ROCK) {
          const sprite = this.scene.add.image(
            x * TILE_SIZE + TILE_SIZE / 2,
            y * TILE_SIZE + TILE_SIZE / 2,
            'rock-custom'
          );
          sprite.setDepth(10);
          this.customSprites.set(`object-${x},${y}`, sprite);
        }
      }
    }
  }

  private createObjectLayer(map: MapData): void {
    // Create a second tilemap for objects
    const objectTilemap = this.scene.make.tilemap({
      data: map.objectLayer.map((row) => row.map((tile) => (tile === TILE_INDICES.EMPTY ? -1 : tile))),
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const tileset = objectTilemap.addTilesetImage('tileset', 'tileset', TILE_SIZE, TILE_SIZE, 0, 0);
    if (!tileset) return;

    const objectLayer = objectTilemap.createLayer(0, tileset, 0, 0);
    if (!objectLayer) return;

    this.objectLayer = objectLayer;
  }

  private initializeTileStates(map: MapData): void {
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const objectIndex = map.objectLayer[y]?.[x];
        if (objectIndex !== undefined && objectIndex !== TILE_INDICES.EMPTY) {
          const def = getTileDefinition(objectIndex);
          if (def?.harvestable && def.maxHealth) {
            this.tileStates.set(`${x},${y}`, {
              currentHealth: def.maxHealth,
              maxHealth: def.maxHealth,
              originalIndex: objectIndex,
            });
          }
        }
      }
    }
  }

  getTileAt(x: number, y: number): { ground: number; object: number } {
    const ground = this.groundLayer?.getTileAt(x, y)?.index ?? -1;
    const object = this.objectLayer?.getTileAt(x, y)?.index ?? -1;
    return { ground, object };
  }

  getTileState(x: number, y: number): TileState | undefined {
    return this.tileStates.get(`${x},${y}`);
  }

  updateTileState(x: number, y: number, state: Partial<TileState>): void {
    const key = `${x},${y}`;
    const current = this.tileStates.get(key);
    if (current) {
      this.tileStates.set(key, { ...current, ...state });
    }
  }

  setObjectTile(x: number, y: number, index: number): void {
    if (this.objectLayer) {
      this.objectLayer.putTileAt(index, x, y);
    }

    // Handle custom sprite replacement
    const key = `object-${x},${y}`;
    const existingSprite = this.customSprites.get(key);
    if (existingSprite) {
      existingSprite.destroy();
      this.customSprites.delete(key);
    }

    // If the new tile is rubble, add custom rubble sprite
    if (index === TILE_INDICES.RUBBLE) {
      const sprite = this.scene.add.image(
        x * TILE_SIZE + TILE_SIZE / 2,
        y * TILE_SIZE + TILE_SIZE / 2,
        'rubble-custom'
      );
      sprite.setDepth(10);
      this.customSprites.set(key, sprite);
    }
  }

  setGroundTile(x: number, y: number, index: number): void {
    if (this.groundLayer) {
      this.groundLayer.putTileAt(index, x, y);
    }
  }

  removeObjectTile(x: number, y: number): void {
    if (this.objectLayer) {
      this.objectLayer.removeTileAt(x, y);
    }
  }

  isWalkable(x: number, y: number): boolean {
    const { ground, object } = this.getTileAt(x, y);

    // Check bounds
    if (ground === -1) return false;

    // Check ground walkability
    if (!isWalkable(ground)) return false;

    // Check if there's a blocking object
    if (object !== -1 && !isWalkable(object)) return false;

    return true;
  }

  getWorldBounds(): { width: number; height: number } {
    return {
      width: this.tilemap?.widthInPixels ?? 0,
      height: this.tilemap?.heightInPixels ?? 0,
    };
  }

  getTilemap(): Phaser.Tilemaps.Tilemap {
    return this.tilemap;
  }

  // Serialization for save system
  toJSON(): Record<string, TileState> {
    const result: Record<string, TileState> = {};
    this.tileStates.forEach((state, key) => {
      result[key] = state;
    });
    return result;
  }

  fromJSON(data: Record<string, TileState>): void {
    this.tileStates.clear();
    Object.entries(data).forEach(([key, state]) => {
      this.tileStates.set(key, state);
    });
  }

  // Get modified ground tiles (for saving tilled soil, etc.)
  getModifiedGroundTiles(): Array<{ x: number; y: number; index: number }> {
    const modified: Array<{ x: number; y: number; index: number }> = [];
    if (!this.groundLayer) return modified;

    const width = this.tilemap.width;
    const height = this.tilemap.height;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const tile = this.groundLayer.getTileAt(x, y);
        // Check for tilled soil
        if (tile && tile.index === TILE_INDICES.TILLED_SOIL) {
          modified.push({ x, y, index: tile.index });
        }
      }
    }
    return modified;
  }

  // Restore modified ground tiles
  restoreModifiedGroundTiles(tiles: Array<{ x: number; y: number; index: number }>): void {
    tiles.forEach(({ x, y, index }) => {
      this.setGroundTile(x, y, index);
    });
  }
}
