import Phaser from 'phaser';
import { BiomeType } from '../data/BiomeRegistry';

export enum LayerType {
  SURFACE = 'surface',
  UNDERGROUND_1 = 'underground_1', // Shallow caves (depth 1-10)
  UNDERGROUND_2 = 'underground_2', // Deep caves (depth 11-30)
  UNDERGROUND_3 = 'underground_3', // Abyss (depth 31+)
}

export interface LayerDefinition {
  id: LayerType;
  name: string;
  depth: number; // 0 = surface, negative = underground
  ambientLight: number; // 0-1, affects visibility
  requiresTorch: boolean;
  musicTrack?: string;
  ambientColor: number;
}

export const LAYER_DEFINITIONS: Record<LayerType, LayerDefinition> = {
  [LayerType.SURFACE]: {
    id: LayerType.SURFACE,
    name: 'Surface',
    depth: 0,
    ambientLight: 1.0,
    requiresTorch: false,
    ambientColor: 0xffffff,
  },
  [LayerType.UNDERGROUND_1]: {
    id: LayerType.UNDERGROUND_1,
    name: 'Shallow Caves',
    depth: -1,
    ambientLight: 0.3,
    requiresTorch: true,
    ambientColor: 0x8b7355,
  },
  [LayerType.UNDERGROUND_2]: {
    id: LayerType.UNDERGROUND_2,
    name: 'Deep Caves',
    depth: -2,
    ambientLight: 0.1,
    requiresTorch: true,
    ambientColor: 0x4a4a4a,
  },
  [LayerType.UNDERGROUND_3]: {
    id: LayerType.UNDERGROUND_3,
    name: 'The Abyss',
    depth: -3,
    ambientLight: 0.0,
    requiresTorch: true,
    ambientColor: 0x1a1a2e,
  },
};

export interface WorldLayerData {
  type: LayerType;
  width: number;
  height: number;
  groundLayer: number[][];
  objectLayer: number[][];
  biomeLayer?: BiomeType[][];
  lightMap?: number[][]; // Per-tile light levels
  explored?: boolean[][]; // Fog of war for underground
}

export class WorldLayer {
  private scene: Phaser.Scene;
  private data: WorldLayerData;
  private definition: LayerDefinition;

  // Phaser tilemap components
  private tilemap?: Phaser.Tilemaps.Tilemap;
  private groundTilemapLayer?: Phaser.Tilemaps.TilemapLayer;
  private objectTilemapLayer?: Phaser.Tilemaps.TilemapLayer;

  private isActive: boolean = false;

  constructor(scene: Phaser.Scene, data: WorldLayerData) {
    this.scene = scene;
    this.data = data;
    this.definition = LAYER_DEFINITIONS[data.type];

    // Initialize light map if underground
    if (this.definition.requiresTorch && !data.lightMap) {
      this.initializeLightMap();
    }

    // Initialize fog of war for underground
    if (this.definition.depth < 0 && !data.explored) {
      this.initializeFogOfWar();
    }
  }

  private initializeLightMap(): void {
    const lightMap: number[][] = [];
    for (let y = 0; y < this.data.height; y++) {
      const row: number[] = [];
      for (let x = 0; x < this.data.width; x++) {
        // Base ambient light from layer definition
        row.push(this.definition.ambientLight);
      }
      lightMap.push(row);
    }
    this.data.lightMap = lightMap;
  }

  private initializeFogOfWar(): void {
    const explored: boolean[][] = [];
    for (let y = 0; y < this.data.height; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < this.data.width; x++) {
        row.push(false);
      }
      explored.push(row);
    }
    this.data.explored = explored;
  }

  // Create tilemap for this layer
  createTilemap(tilesetKey: string, tileSize: number): void {
    this.tilemap = this.scene.make.tilemap({
      data: this.data.groundLayer,
      tileWidth: tileSize,
      tileHeight: tileSize,
    });

    const tileset = this.tilemap.addTilesetImage(tilesetKey, tilesetKey, tileSize, tileSize);
    if (!tileset) {
      console.error('Failed to create tileset for layer:', this.data.type);
      return;
    }

    // Create ground layer
    const groundLayer = this.tilemap.createLayer(0, tileset, 0, 0);
    if (groundLayer) {
      this.groundTilemapLayer = groundLayer;
      this.groundTilemapLayer.setDepth(this.getDepthOffset());
    }

    // Create object layer as a separate tilemap layer
    const objectTilemap = this.scene.make.tilemap({
      data: this.data.objectLayer,
      tileWidth: tileSize,
      tileHeight: tileSize,
    });

    const objectTileset = objectTilemap.addTilesetImage(tilesetKey, tilesetKey, tileSize, tileSize);
    if (objectTileset) {
      const objectLayer = objectTilemap.createLayer(0, objectTileset, 0, 0);
      if (objectLayer) {
        this.objectTilemapLayer = objectLayer;
        this.objectTilemapLayer.setDepth(this.getDepthOffset() + 1);
      }
    }
  }

  private getDepthOffset(): number {
    // Surface at depth 0, underground layers at negative depths
    // Multiply by 10 to allow for sub-layers
    return this.definition.depth * 10;
  }

  // Activate this layer (show it)
  activate(): void {
    this.isActive = true;
    if (this.groundTilemapLayer) {
      this.groundTilemapLayer.setVisible(true);
    }
    if (this.objectTilemapLayer) {
      this.objectTilemapLayer.setVisible(true);
    }
  }

  // Deactivate this layer (hide it)
  deactivate(): void {
    this.isActive = false;
    if (this.groundTilemapLayer) {
      this.groundTilemapLayer.setVisible(false);
    }
    if (this.objectTilemapLayer) {
      this.objectTilemapLayer.setVisible(false);
    }
  }

  // Get tile at position
  getGroundTile(x: number, y: number): number {
    if (x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return -1;
    }
    return this.data.groundLayer[y]?.[x] ?? -1;
  }

  getObjectTile(x: number, y: number): number {
    if (x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return -1;
    }
    return this.data.objectLayer[y]?.[x] ?? -1;
  }

  // Set tile at position
  setGroundTile(x: number, y: number, tileIndex: number): void {
    if (x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return;
    }
    const row = this.data.groundLayer[y];
    if (row) {
      row[x] = tileIndex;
    }
    if (this.groundTilemapLayer) {
      this.groundTilemapLayer.putTileAt(tileIndex, x, y);
    }
  }

  setObjectTile(x: number, y: number, tileIndex: number): void {
    if (x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return;
    }
    const row = this.data.objectLayer[y];
    if (row) {
      row[x] = tileIndex;
    }
    if (this.objectTilemapLayer) {
      this.objectTilemapLayer.putTileAt(tileIndex, x, y);
    }
  }

  // Get biome at position (only for surface)
  getBiome(x: number, y: number): BiomeType | undefined {
    if (!this.data.biomeLayer || x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return undefined;
    }
    return this.data.biomeLayer[y]?.[x];
  }

  // Light management
  getLightLevel(x: number, y: number): number {
    if (!this.data.lightMap || x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return this.definition.ambientLight;
    }
    return this.data.lightMap[y]?.[x] ?? this.definition.ambientLight;
  }

  setLightLevel(x: number, y: number, level: number): void {
    if (!this.data.lightMap || x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return;
    }
    const row = this.data.lightMap[y];
    if (row) {
      row[x] = Math.max(0, Math.min(1, level));
    }
  }

  // Add light source (like torch)
  addLightSource(x: number, y: number, radius: number, intensity: number): void {
    if (!this.data.lightMap) return;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const tx = x + dx;
        const ty = y + dy;

        if (tx < 0 || tx >= this.data.width || ty < 0 || ty >= this.data.height) {
          continue;
        }

        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= radius) {
          const falloff = 1 - distance / radius;
          const addedLight = intensity * falloff * falloff; // Quadratic falloff
          const row = this.data.lightMap[ty];
          if (row) {
            row[tx] = Math.min(1, (row[tx] ?? 0) + addedLight);
          }
        }
      }
    }
  }

  // Fog of war
  isExplored(x: number, y: number): boolean {
    if (!this.data.explored || x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
      return true; // Surface is always explored
    }
    return this.data.explored[y]?.[x] ?? true;
  }

  revealArea(centerX: number, centerY: number, radius: number): void {
    if (!this.data.explored) return;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = centerX + dx;
        const y = centerY + dy;

        if (x < 0 || x >= this.data.width || y < 0 || y >= this.data.height) {
          continue;
        }

        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= radius) {
          const row = this.data.explored[y];
          if (row) {
            row[x] = true;
          }
        }
      }
    }
  }

  // Getters
  getType(): LayerType {
    return this.data.type;
  }

  getDefinition(): LayerDefinition {
    return this.definition;
  }

  getWidth(): number {
    return this.data.width;
  }

  getHeight(): number {
    return this.data.height;
  }

  isLayerActive(): boolean {
    return this.isActive;
  }

  requiresTorchLight(): boolean {
    return this.definition.requiresTorch;
  }

  getAmbientColor(): number {
    return this.definition.ambientColor;
  }

  // Serialization
  toJSON(): WorldLayerData {
    return { ...this.data };
  }

  static fromJSON(scene: Phaser.Scene, data: WorldLayerData): WorldLayer {
    return new WorldLayer(scene, data);
  }

  // Cleanup
  destroy(): void {
    if (this.groundTilemapLayer) {
      this.groundTilemapLayer.destroy();
    }
    if (this.objectTilemapLayer) {
      this.objectTilemapLayer.destroy();
    }
    if (this.tilemap) {
      this.tilemap.destroy();
    }
  }
}

// World manager to handle multiple layers
export class WorldLayerManager {
  private scene: Phaser.Scene;
  private layers: Map<LayerType, WorldLayer> = new Map();
  private activeLayer: LayerType = LayerType.SURFACE;
  public events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.events = new Phaser.Events.EventEmitter();
  }

  addLayer(data: WorldLayerData): WorldLayer {
    const layer = new WorldLayer(this.scene, data);
    this.layers.set(data.type, layer);
    return layer;
  }

  getLayer(type: LayerType): WorldLayer | undefined {
    return this.layers.get(type);
  }

  getActiveLayer(): WorldLayer | undefined {
    return this.layers.get(this.activeLayer);
  }

  getActiveLayerType(): LayerType {
    return this.activeLayer;
  }

  switchToLayer(type: LayerType): boolean {
    const targetLayer = this.layers.get(type);
    if (!targetLayer) {
      console.warn(`Layer ${type} not found`);
      return false;
    }

    const previousLayer = this.layers.get(this.activeLayer);
    if (previousLayer) {
      previousLayer.deactivate();
    }

    this.activeLayer = type;
    targetLayer.activate();

    this.events.emit('layer-changed', {
      from: previousLayer?.getType(),
      to: type,
      definition: targetLayer.getDefinition(),
    });

    return true;
  }

  // Check if player can enter a layer (e.g., needs mine entrance)
  canEnterLayer(_type: LayerType, _fromX: number, _fromY: number): boolean {
    const currentLayer = this.getActiveLayer();
    if (!currentLayer) return false;

    // Surface -> Underground requires mine entrance
    if (this.activeLayer === LayerType.SURFACE && _type !== LayerType.SURFACE) {
      // TODO: Check for mine entrance tile at position
      return true; // For now, allow
    }

    // Underground -> Surface requires ladder/stairs
    if (this.activeLayer !== LayerType.SURFACE && _type === LayerType.SURFACE) {
      // TODO: Check for exit tile at position
      return true; // For now, allow
    }

    return true;
  }

  // Initialize all layer tilemaps
  initializeTilemaps(tilesetKey: string, tileSize: number): void {
    for (const layer of this.layers.values()) {
      layer.createTilemap(tilesetKey, tileSize);
    }

    // Activate surface by default
    const surface = this.layers.get(LayerType.SURFACE);
    if (surface) {
      surface.activate();
    }
  }

  // Cleanup
  destroy(): void {
    for (const layer of this.layers.values()) {
      layer.destroy();
    }
    this.layers.clear();
    this.events.destroy();
  }
}
