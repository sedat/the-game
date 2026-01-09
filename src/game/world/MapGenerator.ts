import { createNoise2D, NoiseFunction2D } from 'simplex-noise';
import { TILE_INDICES } from '../data/TileRegistry';
import { BiomeType, getBiomeAt } from '../data/BiomeRegistry';
import { MapData } from './TileManager';

interface NoiseConfig {
  scale: number;
  octaves: number;
  persistence: number;
  lacunarity: number;
}

// Configurable noise parameters (can be overridden via constructor)
export interface GeneratorConfig {
  elevation: NoiseConfig;
  moisture: NoiseConfig;
  temperature: NoiseConfig;
  resource: NoiseConfig;
  // Resource density multipliers per biome
  resourceDensity: Partial<Record<BiomeType, number>>;
  // Enable debug mode
  debug?: boolean;
}

const DEFAULT_CONFIG: GeneratorConfig = {
  elevation: { scale: 0.02, octaves: 4, persistence: 0.5, lacunarity: 2 },
  moisture: { scale: 0.03, octaves: 3, persistence: 0.4, lacunarity: 2 },
  temperature: { scale: 0.025, octaves: 2, persistence: 0.3, lacunarity: 2 },
  resource: { scale: 0.1, octaves: 1, persistence: 0.5, lacunarity: 2 },
  resourceDensity: {
    [BiomeType.FOREST]: 1.2,     // Denser trees
    [BiomeType.PLAINS]: 0.8,     // More sparse
    [BiomeType.DESERT]: 0.5,     // Very sparse
    [BiomeType.MOUNTAINS]: 1.0,
    [BiomeType.SWAMP]: 0.9,
    [BiomeType.TUNDRA]: 0.6,
    [BiomeType.BEACH]: 0.4,
    [BiomeType.OCEAN]: 0,
  },
  debug: false,
};

export class MapGenerator {
  private elevationNoise: NoiseFunction2D;
  private moistureNoise: NoiseFunction2D;
  private temperatureNoise: NoiseFunction2D;
  private resourceNoise: NoiseFunction2D;
  private transitionNoise: NoiseFunction2D;
  private config: GeneratorConfig;
  private seed: string;

  constructor(seed: string = 'default', config: Partial<GeneratorConfig> = {}) {
    this.seed = seed;
    this.config = { ...DEFAULT_CONFIG, ...config };

    // Create separate noise functions for different terrain aspects
    this.elevationNoise = createNoise2D(this.hashSeed(seed + 'elevation'));
    this.moistureNoise = createNoise2D(this.hashSeed(seed + 'moisture'));
    this.temperatureNoise = createNoise2D(this.hashSeed(seed + 'temperature'));
    this.resourceNoise = createNoise2D(this.hashSeed(seed + 'resource'));
    this.transitionNoise = createNoise2D(this.hashSeed(seed + 'transition'));
  }

  private hashSeed(seed: string): () => number {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(i);
      hash = hash & hash;
    }

    return () => {
      hash = (hash * 9301 + 49297) % 233280;
      return hash / 233280;
    };
  }

  generate(width: number, height: number): MapData {
    const groundLayer: number[][] = [];
    const objectLayer: number[][] = [];

    // First pass: Generate base terrain and biomes
    const biomeMap: BiomeType[][] = [];
    const elevationMap: number[][] = [];
    const moistureMap: number[][] = [];

    for (let y = 0; y < height; y++) {
      const groundRow: number[] = [];
      const objectRow: number[] = [];

      for (let x = 0; x < width; x++) {
        // Generate noise values using configurable parameters
        const elevation = this.getMultiOctaveNoise(
          this.elevationNoise,
          x, y,
          this.config.elevation
        );

        const moisture = this.getMultiOctaveNoise(
          this.moistureNoise,
          x, y,
          this.config.moisture
        );

        const temperature = this.getMultiOctaveNoise(
          this.temperatureNoise,
          x, y,
          this.config.temperature
        );

        // Determine biome
        const biome = getBiomeAt(temperature, moisture, elevation);
        if (!biomeMap[y]) biomeMap[y] = [];
        biomeMap[y]![x] = biome;

        if (!elevationMap[y]) elevationMap[y] = [];
        elevationMap[y]![x] = elevation;

        if (!moistureMap[y]) moistureMap[y] = [];
        moistureMap[y]![x] = moisture;

        // Set ground tile based on biome and elevation
        const ground = this.getGroundTileForBiome(biome, elevation, moisture);
        groundRow.push(ground);

        // Initialize object layer as empty (resources will be added in second pass)
        objectRow.push(TILE_INDICES.EMPTY);
      }

      groundLayer.push(groundRow);
      objectLayer.push(objectRow);
    }

    // 1.5 pass: Apply biome transition smoothing
    this.applyBiomeTransitions(groundLayer, biomeMap, elevationMap, moistureMap, width, height);

    // Second pass: Add water features (rivers and lakes)
    this.generateWaterFeatures(groundLayer, elevationMap, width, height);

    // Third pass: Add resources based on biome
    this.generateResources(objectLayer, biomeMap, elevationMap, width, height);

    // Fourth pass: Add points of interest
    this.generatePointsOfInterest(objectLayer, biomeMap, groundLayer, width, height);

    // Find suitable spawn point
    const playerSpawn = this.findSpawnPoint(groundLayer, objectLayer, width, height);

    // Build result with optional debug data
    const result: MapData = {
      width,
      height,
      groundLayer,
      objectLayer,
      playerSpawn,
    };

    // Include debug data if enabled
    if (this.config.debug) {
      result.biomeMap = biomeMap.map(row =>
        row.map(biome => biome as string)
      );
      result.elevationMap = elevationMap;
      console.log(`[MapGenerator] Debug mode enabled. Seed: ${this.seed}`);
      console.log(`[MapGenerator] Spawn point: (${playerSpawn.x}, ${playerSpawn.y})`);

      // Log biome distribution
      const biomeCounts: Record<string, number> = {};
      for (const row of biomeMap) {
        for (const biome of row) {
          biomeCounts[biome] = (biomeCounts[biome] || 0) + 1;
        }
      }
      console.log('[MapGenerator] Biome distribution:', biomeCounts);
    }

    return result;
  }

  private getMultiOctaveNoise(
    noiseFunc: NoiseFunction2D,
    x: number,
    y: number,
    config: NoiseConfig
  ): number {
    let value = 0;
    let amplitude = 1;
    let frequency = 1;
    let maxValue = 0;

    for (let i = 0; i < config.octaves; i++) {
      const sampleX = (x * config.scale * frequency);
      const sampleY = (y * config.scale * frequency);

      value += noiseFunc(sampleX, sampleY) * amplitude;
      maxValue += amplitude;

      amplitude *= config.persistence;
      frequency *= config.lacunarity;
    }

    return value / maxValue;
  }

  private getGroundTileForBiome(biome: BiomeType, elevation: number, moisture: number): number {
    switch (biome) {
      case BiomeType.OCEAN:
        return TILE_INDICES.WATER;

      case BiomeType.BEACH:
        return TILE_INDICES.SAND;

      case BiomeType.DESERT:
        return TILE_INDICES.SAND;

      case BiomeType.PLAINS:
        return TILE_INDICES.GRASS;

      case BiomeType.FOREST:
        return TILE_INDICES.GRASS;

      case BiomeType.SWAMP:
        return moisture > 0.3 ? TILE_INDICES.WATER : TILE_INDICES.MUD;

      case BiomeType.MOUNTAINS:
        return elevation > 0.5 ? TILE_INDICES.STONE : TILE_INDICES.DIRT;

      case BiomeType.TUNDRA:
        return TILE_INDICES.SNOW;

      default:
        return TILE_INDICES.GRASS;
    }
  }

  /**
   * Apply biome transition smoothing for natural gradual transitions between biomes.
   * Uses weighted blending based on neighboring biomes and noise for variety.
   */
  private applyBiomeTransitions(
    groundLayer: number[][],
    biomeMap: BiomeType[][],
    elevationMap: number[][],
    moistureMap: number[][],
    width: number,
    height: number
  ): void {
    // Create a copy to avoid modifying while iterating
    const newGroundLayer: number[][] = groundLayer.map(row => [...row]);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const currentBiome = biomeMap[y]?.[x];
        if (currentBiome === undefined) continue;

        // Skip water - it doesn't transition
        if (currentBiome === BiomeType.OCEAN) continue;

        // Get neighboring biomes
        const neighbors = this.getNeighborBiomes(biomeMap, x, y, width, height);

        // Check if this is an edge tile (has different neighbors)
        const uniqueNeighbors = new Set(neighbors.filter(b => b !== currentBiome));

        if (uniqueNeighbors.size > 0) {
          // This is a transition tile - apply blending
          const elevation = elevationMap[y]?.[x] ?? 0;
          const moisture = moistureMap[y]?.[x] ?? 0;

          // Use transition noise to add variety
          const transitionValue = this.transitionNoise(x * 0.15, y * 0.15);

          // Calculate weighted transition
          const blendedTile = this.calculateTransitionTile(
            currentBiome,
            Array.from(uniqueNeighbors),
            elevation,
            moisture,
            transitionValue
          );

          const row = newGroundLayer[y];
          if (row) row[x] = blendedTile;
        }
      }
    }

    // Copy back the modified layer
    for (let y = 0; y < height; y++) {
      const srcRow = newGroundLayer[y];
      const dstRow = groundLayer[y];
      if (srcRow && dstRow) {
        for (let x = 0; x < width; x++) {
          const tile = srcRow[x];
          if (tile !== undefined) {
            dstRow[x] = tile;
          }
        }
      }
    }
  }

  private getNeighborBiomes(
    biomeMap: BiomeType[][],
    x: number,
    y: number,
    width: number,
    height: number
  ): BiomeType[] {
    const neighbors: BiomeType[] = [];
    const offsets = [
      { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
      { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
      { dx: -1, dy: -1 }, { dx: 1, dy: -1 },
      { dx: -1, dy: 1 }, { dx: 1, dy: 1 },
    ];

    for (const { dx, dy } of offsets) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const biome = biomeMap[ny]?.[nx];
        if (biome !== undefined) {
          neighbors.push(biome);
        }
      }
    }

    return neighbors;
  }

  private calculateTransitionTile(
    currentBiome: BiomeType,
    neighborBiomes: BiomeType[],
    elevation: number,
    moisture: number,
    transitionNoise: number
  ): number {
    // Define transition rules between biomes
    const currentTile = this.getGroundTileForBiome(currentBiome, elevation, moisture);

    // Priority transitions - some biome transitions should use specific tiles
    for (const neighborBiome of neighborBiomes) {
      // Beach transitions
      if ((currentBiome === BiomeType.OCEAN && neighborBiome !== BiomeType.OCEAN) ||
          (neighborBiome === BiomeType.OCEAN && currentBiome !== BiomeType.OCEAN)) {
        // Shore/beach transition
        if (transitionNoise > -0.2) {
          return TILE_INDICES.SAND;
        }
      }

      // Forest to plains - use dirt path occasionally
      if ((currentBiome === BiomeType.FOREST && neighborBiome === BiomeType.PLAINS) ||
          (currentBiome === BiomeType.PLAINS && neighborBiome === BiomeType.FOREST)) {
        if (transitionNoise > 0.3) {
          return TILE_INDICES.DIRT;
        }
      }

      // Mountain transitions - use dirt at lower elevations
      if (currentBiome === BiomeType.MOUNTAINS || neighborBiome === BiomeType.MOUNTAINS) {
        if (elevation < 0.4 && transitionNoise > 0) {
          return TILE_INDICES.DIRT;
        }
        if (elevation < 0.35) {
          return TILE_INDICES.GRASS;
        }
      }

      // Desert transitions - sand/dirt blend
      if ((currentBiome === BiomeType.DESERT && neighborBiome === BiomeType.PLAINS) ||
          (currentBiome === BiomeType.PLAINS && neighborBiome === BiomeType.DESERT)) {
        if (transitionNoise > 0.2) {
          return TILE_INDICES.DIRT;
        }
        if (transitionNoise > -0.2) {
          return TILE_INDICES.SAND;
        }
      }

      // Swamp transitions - mud at edges
      if (currentBiome === BiomeType.SWAMP || neighborBiome === BiomeType.SWAMP) {
        if (transitionNoise > 0.1 && moisture < 0.5) {
          return TILE_INDICES.MUD;
        }
      }

      // Tundra transitions - mix snow with grass/dirt
      if ((currentBiome === BiomeType.TUNDRA && neighborBiome !== BiomeType.TUNDRA) ||
          (neighborBiome === BiomeType.TUNDRA && currentBiome !== BiomeType.TUNDRA)) {
        if (transitionNoise > 0.2) {
          return TILE_INDICES.DIRT;
        }
        if (transitionNoise > -0.1) {
          return TILE_INDICES.GRASS;
        }
      }
    }

    return currentTile;
  }

  private generateWaterFeatures(
    groundLayer: number[][],
    elevationMap: number[][],
    width: number,
    height: number
  ): void {
    // Generate lakes in low-elevation areas
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const elevation = elevationMap[y]?.[x];
        if (elevation === undefined) continue;

        // Lake formation in very low areas
        if (elevation < -0.4) {
          const row = groundLayer[y];
          if (row) row[x] = TILE_INDICES.WATER;

          // Expand lake slightly
          if (elevation < -0.5) {
            if (x > 0 && groundLayer[y]) groundLayer[y]![x - 1] = TILE_INDICES.WATER;
            if (x < width - 1 && groundLayer[y]) groundLayer[y]![x + 1] = TILE_INDICES.WATER;
            if (y > 0 && groundLayer[y - 1]) groundLayer[y - 1]![x] = TILE_INDICES.WATER;
            if (y < height - 1 && groundLayer[y + 1]) groundLayer[y + 1]![x] = TILE_INDICES.WATER;
          }
        }
      }
    }

    // Generate rivers (simplified - follows low elevation)
    const riverCount = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < riverCount; i++) {
      this.generateRiver(groundLayer, elevationMap, width, height);
    }
  }

  private generateRiver(
    groundLayer: number[][],
    elevationMap: number[][],
    width: number,
    height: number
  ): void {
    // Start from a high point
    let x = Math.floor(Math.random() * width);
    let y = Math.floor(Math.random() * height);

    const maxSteps = width + height;
    let steps = 0;

    while (steps < maxSteps) {
      if (x < 1 || x >= width - 1 || y < 1 || y >= height - 1) break;

      // Place water
      const row = groundLayer[y];
      if (row) row[x] = TILE_INDICES.WATER;

      // Flow to lowest neighbor
      const currentElevation = elevationMap[y]?.[x];
      if (currentElevation === undefined) break;

      let lowestElevation = currentElevation;
      let nextX = x;
      let nextY = y;

      const neighbors = [
        { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
        { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
      ];

      for (const { dx, dy } of neighbors) {
        const nx = x + dx;
        const ny = y + dy;

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const neighborElevation = elevationMap[ny]?.[nx];
          if (neighborElevation !== undefined && neighborElevation < lowestElevation) {
            lowestElevation = neighborElevation;
            nextX = nx;
            nextY = ny;
          }
        }
      }

      // If no lower neighbor, stop (reached local minimum)
      if (nextX === x && nextY === y) break;

      x = nextX;
      y = nextY;
      steps++;
    }
  }

  private generateResources(
    objectLayer: number[][],
    biomeMap: BiomeType[][],
    elevationMap: number[][],
    width: number,
    height: number
  ): void {
    // Use multi-octave noise for better clustering
    const clusterNoise = this.getMultiOctaveNoise.bind(this, this.resourceNoise);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const biome = biomeMap[y]?.[x];
        const elevation = elevationMap[y]?.[x];
        if (biome === undefined || elevation === undefined) continue;

        // Get density multiplier for this biome
        const densityMultiplier = this.config.resourceDensity[biome] ?? 1.0;
        if (densityMultiplier === 0) continue;

        // Use noise for natural clustering
        const resourceValue = clusterNoise(x, y, this.config.resource);

        // Apply density multiplier to thresholds (lower threshold = more resources)
        const adjustedThreshold = (threshold: number) => threshold / densityMultiplier;

        // Skip if tile already has something
        const objectRow = objectLayer[y];
        if (!objectRow || objectRow[x] !== TILE_INDICES.EMPTY) continue;

        // Add spacing check to prevent over-clustering
        if (this.hasNearbyResource(objectLayer, x, y, width, height, 1)) {
          continue;
        }

        switch (biome) {
          case BiomeType.FOREST:
            // Dense trees in clusters
            if (resourceValue > adjustedThreshold(0.15)) {
              objectRow[x] = TILE_INDICES.TREE;
            } else if (resourceValue > adjustedThreshold(-0.35) && resourceValue < adjustedThreshold(-0.2)) {
              objectRow[x] = TILE_INDICES.BUSH;
            } else if (resourceValue > adjustedThreshold(-0.55) && resourceValue < adjustedThreshold(-0.4)) {
              objectRow[x] = TILE_INDICES.MUSHROOM;
            }
            break;

          case BiomeType.PLAINS:
            // Scattered trees and bushes - more open for farming
            if (resourceValue > adjustedThreshold(0.55)) {
              objectRow[x] = TILE_INDICES.TREE;
            } else if (resourceValue > adjustedThreshold(0.35) && resourceValue < adjustedThreshold(0.45)) {
              objectRow[x] = TILE_INDICES.BUSH;
            } else if (resourceValue > adjustedThreshold(-0.55) && resourceValue < adjustedThreshold(-0.45)) {
              objectRow[x] = TILE_INDICES.FLOWER_RED;
            } else if (resourceValue > adjustedThreshold(-0.65) && resourceValue < adjustedThreshold(-0.55)) {
              objectRow[x] = TILE_INDICES.FLOWER_YELLOW;
            }
            break;

          case BiomeType.DESERT:
            // Sparse cacti
            if (resourceValue > 0.6) {
              objectRow[x] = TILE_INDICES.CACTUS;
            } else if (resourceValue > 0.4 && resourceValue < 0.45) {
              objectRow[x] = TILE_INDICES.DEAD_BUSH;
            }
            break;

          case BiomeType.MOUNTAINS:
            // Rock and ore clusters
            if (elevation > 0.3) {
              if (resourceValue > 0.3) {
                objectRow[x] = TILE_INDICES.ROCK;
              } else if (resourceValue > 0.15 && resourceValue < 0.25) {
                objectRow[x] = TILE_INDICES.COPPER_ORE;
              } else if (resourceValue > 0.05 && resourceValue < 0.1) {
                objectRow[x] = TILE_INDICES.IRON_ORE;
              } else if (resourceValue > -0.1 && resourceValue < -0.05) {
                objectRow[x] = TILE_INDICES.GOLD_ORE;
              } else if (resourceValue > -0.15 && resourceValue < -0.12) {
                objectRow[x] = TILE_INDICES.CRYSTAL;
              }

              // Cave entrances at high elevation
              if (elevation > 0.6 && resourceValue > 0.7) {
                objectRow[x] = TILE_INDICES.CAVE_ENTRANCE;
              }
            }
            break;

          case BiomeType.SWAMP:
            // Reeds and mushrooms
            if (resourceValue > 0.3) {
              objectRow[x] = TILE_INDICES.REEDS;
            } else if (resourceValue > 0.1 && resourceValue < 0.2) {
              objectRow[x] = TILE_INDICES.MUSHROOM;
            } else if (resourceValue > -0.3 && resourceValue < -0.2) {
              objectRow[x] = TILE_INDICES.BUSH;
            }
            break;

          case BiomeType.TUNDRA:
            // Sparse pine trees
            if (resourceValue > 0.6) {
              objectRow[x] = TILE_INDICES.PINE_TREE;
            } else if (resourceValue > 0.4 && resourceValue < 0.45) {
              objectRow[x] = TILE_INDICES.ROCK;
            }
            break;

          case BiomeType.BEACH:
            // Shells and driftwood
            if (resourceValue > 0.7) {
              objectRow[x] = TILE_INDICES.SHELL;
            } else if (resourceValue > 0.5 && resourceValue < 0.55) {
              objectRow[x] = TILE_INDICES.DRIFTWOOD;
            }
            break;
        }
      }
    }
  }

  /**
   * Check if there's already a resource nearby to prevent over-clustering
   */
  private hasNearbyResource(
    objectLayer: number[][],
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): boolean {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx === 0 && dy === 0) continue;

        const nx = x + dx;
        const ny = y + dy;

        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

        const tile = objectLayer[ny]?.[nx];
        if (tile !== undefined && tile !== TILE_INDICES.EMPTY) {
          return true;
        }
      }
    }
    return false;
  }

  private generatePointsOfInterest(
    objectLayer: number[][],
    _biomeMap: BiomeType[][],
    groundLayer: number[][],
    width: number,
    height: number
  ): void {
    // Generate treasure chests (10-15 per map)
    const chestCount = 10 + Math.floor(Math.random() * 6);
    this.placeRandomObjects(objectLayer, groundLayer, width, height, TILE_INDICES.TREASURE_CHEST, chestCount);

    // Generate abandoned camps (5-8 per map)
    const campCount = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < campCount; i++) {
      this.placeAbandonedCamp(objectLayer, groundLayer, width, height);
    }

    // Generate ruins (2-4 per map)
    const ruinCount = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < ruinCount; i++) {
      this.placeRuins(objectLayer, groundLayer, width, height);
    }
  }

  private placeRandomObjects(
    objectLayer: number[][],
    groundLayer: number[][],
    width: number,
    height: number,
    tileIndex: number,
    count: number
  ): void {
    let placed = 0;
    let attempts = 0;
    const maxAttempts = count * 10;

    while (placed < count && attempts < maxAttempts) {
      const x = Math.floor(Math.random() * width);
      const y = Math.floor(Math.random() * height);

      // Check if spot is valid (walkable ground, no object)
      if (this.isValidPlacement(objectLayer, groundLayer, x, y, width, height)) {
        const row = objectLayer[y];
        if (row) row[x] = tileIndex;
        placed++;
      }

      attempts++;
    }
  }

  private placeAbandonedCamp(
    objectLayer: number[][],
    groundLayer: number[][],
    width: number,
    height: number
  ): void {
    // Find a clear area
    const x = Math.floor(Math.random() * (width - 4)) + 2;
    const y = Math.floor(Math.random() * (height - 4)) + 2;

    if (!this.isValidPlacement(objectLayer, groundLayer, x, y, width, height)) return;

    // Place campfire in center
    const row = objectLayer[y];
    if (row) row[x] = TILE_INDICES.CAMPFIRE;

    // Place some crates/chests around
    const offsets = [
      { dx: -1, dy: -1 }, { dx: 1, dy: -1 },
      { dx: -1, dy: 1 }, { dx: 1, dy: 1 },
    ];

    for (const { dx, dy } of offsets) {
      const nx = x + dx;
      const ny = y + dy;

      if (Math.random() > 0.5 && this.isValidPlacement(objectLayer, groundLayer, nx, ny, width, height)) {
        const targetRow = objectLayer[ny];
        if (targetRow) targetRow[nx] = Math.random() > 0.5 ? TILE_INDICES.CRATE : TILE_INDICES.BARREL;
      }
    }
  }

  private placeRuins(
    objectLayer: number[][],
    _groundLayer: number[][],
    width: number,
    height: number
  ): void {
    // Find a clear area
    const x = Math.floor(Math.random() * (width - 6)) + 3;
    const y = Math.floor(Math.random() * (height - 6)) + 3;

    // Create broken wall structure (5x5)
    const structure = [
      [1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 2, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 0, 1, 1],
    ];

    for (let dy = 0; dy < 5; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        const nx = x + dx - 2;
        const ny = y + dy - 2;

        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

        const tile = structure[dy]?.[dx];
        const targetRow = objectLayer[ny];
        if (!targetRow) continue;

        if (tile === 1 && Math.random() > 0.3) { // 70% chance for wall
          targetRow[nx] = TILE_INDICES.STONE_WALL;
        } else if (tile === 2) { // Treasure in center
          targetRow[nx] = TILE_INDICES.TREASURE_CHEST;
        }
      }
    }
  }

  private isValidPlacement(
    objectLayer: number[][],
    groundLayer: number[][],
    x: number,
    y: number,
    width: number,
    height: number
  ): boolean {
    if (x < 1 || x >= width - 1 || y < 1 || y >= height - 1) return false;

    // Check if ground is walkable (not water)
    const ground = groundLayer[y]?.[x];
    if (ground === undefined || ground === TILE_INDICES.WATER) return false;

    // Check if no object already there
    const object = objectLayer[y]?.[x];
    if (object === undefined || object !== TILE_INDICES.EMPTY) return false;

    return true;
  }

  private findSpawnPoint(
    groundLayer: number[][],
    objectLayer: number[][],
    width: number,
    height: number
  ): { x: number; y: number } {
    // Try to find a clear grass area near center with enough room around it
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    const searchRadius = 30;
    const clearRadius = 3; // Area around spawn that should be clear

    // First pass: find a suitable spawn location
    let spawnPoint: { x: number; y: number } | null = null;

    for (let radius = 0; radius < searchRadius && !spawnPoint; radius++) {
      for (let angle = 0; angle < Math.PI * 2; angle += 0.3) {
        const x = Math.floor(centerX + Math.cos(angle) * radius);
        const y = Math.floor(centerY + Math.sin(angle) * radius);

        if (x < clearRadius || x >= width - clearRadius ||
            y < clearRadius || y >= height - clearRadius) continue;

        // Check if the spawn area is suitable
        if (this.isValidSpawnArea(groundLayer, objectLayer, x, y, width, height, clearRadius)) {
          spawnPoint = { x, y };
          break;
        }
      }
    }

    // Fallback to center if no suitable spot found
    if (!spawnPoint) {
      spawnPoint = { x: centerX, y: centerY };
    }

    // Clear the area around spawn point
    this.clearSpawnArea(groundLayer, objectLayer, spawnPoint.x, spawnPoint.y, width, height, clearRadius);

    return spawnPoint;
  }

  /**
   * Check if a location has enough clear area for spawn
   */
  private isValidSpawnArea(
    groundLayer: number[][],
    objectLayer: number[][],
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): boolean {
    let clearTiles = 0;
    let totalTiles = 0;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = x + dx;
        const ny = y + dy;

        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

        totalTiles++;
        const ground = groundLayer[ny]?.[nx];
        const object = objectLayer[ny]?.[nx];

        // Check if walkable ground (not water) and no blocking object
        if (ground !== undefined && ground !== TILE_INDICES.WATER &&
            (object === undefined || object === TILE_INDICES.EMPTY)) {
          clearTiles++;
        }
      }
    }

    // Require at least 70% of the area to be clear
    return clearTiles / totalTiles >= 0.7;
  }

  /**
   * Clear objects around spawn point to ensure safe spawn
   */
  private clearSpawnArea(
    groundLayer: number[][],
    objectLayer: number[][],
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = x + dx;
        const ny = y + dy;

        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

        // Clear any objects in the spawn area
        const objectRow = objectLayer[ny];
        if (objectRow) {
          objectRow[nx] = TILE_INDICES.EMPTY;
        }

        // Ensure ground is walkable (convert water to grass if needed)
        const groundRow = groundLayer[ny];
        if (groundRow) {
          const ground = groundRow[nx];
          if (ground === TILE_INDICES.WATER) {
            groundRow[nx] = TILE_INDICES.GRASS;
          }
        }
      }
    }
  }
}
