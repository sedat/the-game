# World Generation System Specification

## Overview
Procedural world generation system using simplex noise to create varied, natural-looking 2D terrain with multiple biomes and resource placement.

## Current Implementation

### Files
- `src/game/world/MapGenerator.ts` - Main generation logic
- `src/game/data/BiomeRegistry.ts` - Biome definitions
- `src/game/data/TileRegistry.ts` - Tile type definitions
- `src/game/world/TileManager.ts` - Tile state management
- `src/game/config.ts` - Map size configuration (128x128)

### Architecture

#### Noise-Based Generation
```typescript
// Multiple noise layers for natural variation
- elevationNoise: Controls height/terrain type
- moistureNoise: Controls humidity levels
- temperatureNoise: Controls climate zones
- resourceNoise: Controls resource placement density
```

#### Generation Pipeline
1. **Seed Processing**
   - URL parameter: `?seed=custom_seed`
   - Hashed and split for multiple noise functions
   - Same seed = identical world for all players

2. **Terrain Generation (First Pass)**
   ```
   For each tile (128x128):
   ├── Sample elevation noise
   ├── Sample moisture noise
   ├── Sample temperature noise
   ├── Determine biome type (BiomeRegistry.getBiomeAt)
   └── Set ground tile based on biome
   ```

3. **Resource Placement (Second Pass)**
   ```
   For each tile:
   ├── Check biome-specific resource probability
   ├── Sample resource noise for density
   ├── Place trees/rocks/bushes based on biome rules
   └── Ensure spawn area is clear of obstacles
   ```

### Biome System

#### Available Biomes
| Biome | Elevation | Moisture | Temp | Ground Tiles | Resources |
|-------|-----------|----------|------|--------------|-----------|
| Grassland | 0.3-0.7 | 0.3-0.7 | 0.4-0.7 | GRASS | Trees, Bushes, Flowers |
| Forest | 0.3-0.6 | 0.5-0.9 | 0.4-0.6 | GRASS, DIRT | Dense Trees, Mushrooms |
| Desert | 0.4-0.7 | 0.0-0.3 | 0.6-1.0 | SAND | Cactus, Dead Bush, Rocks |
| Beach | 0.2-0.4 | 0.4-0.7 | 0.5-0.8 | SAND | Shells, Driftwood |
| Mountain | 0.7-1.0 | 0.2-0.6 | 0.2-0.5 | STONE | Rocks, Ore Deposits |
| Swamp | 0.2-0.4 | 0.7-1.0 | 0.4-0.6 | MUD | Reeds, Mushrooms |
| Tundra | 0.3-0.6 | 0.3-0.6 | 0.0-0.3 | SNOW | Pine Trees, Rocks |
| Water | <0.2 | any | any | WATER | None (impassable) |

#### Biome Configuration
```typescript
// src/game/data/BiomeRegistry.ts
interface BiomeDef {
  name: string;
  groundTiles: number[];      // Possible ground tile indices
  resourceDensity: number;    // 0.0 - 1.0
  resources: {
    tileIndex: number;
    weight: number;           // Spawn probability
  }[];
}
```

### Tile System

#### Tile Types
- **Ground Layer**: Terrain (grass, dirt, sand, water, stone, mud, snow)
- **Object Layer**: Resources, buildings, crops

#### Tile Properties
```typescript
interface TileDefinition {
  index: number;              // Sprite index
  walkable: boolean;          // Player collision
  harvestable: boolean;       // Can be harvested
  resourceType?: ResourceType;
  harvestTime?: number;       // ms to harvest
  maxHealth?: number;         // Hits to break
  tillable?: boolean;         // Can till with hoe
  plantable?: boolean;        // Can plant crops
}
```

### Resource Placement Algorithm
```typescript
// Pseudo-code
for each biome tile:
  if (resourceNoise > biome.resourceDensity):
    weightedList = biome.resources
    selectedResource = weightedRandom(weightedList)

    // Spacing logic to avoid clustering
    if (nearbyTiles.count(selectedResource) < maxNearby):
      placeResource(selectedResource)
```

### Player Spawn Logic
```typescript
// Find safe spawn point
for attempts in 0..100:
  randomPos = (width/2 ± random, height/2 ± random)

  if isWalkable(randomPos) AND
     noObjectsNearby(randomPos, radius=3) AND
     notWater(randomPos):
    return randomPos

// Fallback: center of map
return (width/2, height/2)
```

## Current Issues & Polish Needed

### Performance
- [ ] Generation currently blocks UI (128x128 = 16,384 tiles)
- [ ] No loading screen during generation
- [ ] Consider chunked generation or web worker

### Visual Quality
- [ ] Biome transitions can be abrupt
- [ ] No transition blending between biomes
- [ ] Resource placement can look too uniform/random

### Gameplay Balance
- [ ] Some biomes too sparse (desert) or too dense (forest)
- [ ] Ore distribution not well balanced
- [ ] No guarantee of each biome type in generated world

### Technical Debt
- [ ] Noise parameters hardcoded (should be configurable)
- [ ] No validation for spawn point safety
- [ ] Biome edges can have invalid tile combinations

## Polish Requirements

### 1. Biome Transition Smoothing
**Goal**: Natural, gradual transitions between biomes
```typescript
// Weighted blending at biome boundaries
function getGroundTile(x, y, biome, neighbors):
  if (isEdgeTile):
    weights = calculateNeighborWeights(neighbors)
    return weightedChoice([
      biome.groundTiles,
      ...neighborBiomes.groundTiles
    ], weights)
```

### 2. Resource Distribution Balance
- **Trees**: Cluster in forests, sparse elsewhere
- **Rocks**: Dense in mountains, occasional elsewhere
- **Ores**: Rare, mountain-biased, depth-based if mines added
- **Forage**: Season-specific flowers/mushrooms

### 3. Visual Variety
```typescript
// Add tile variations
GRASS: [TILE_INDICES.GRASS, GRASS_VARIANT_1, GRASS_VARIANT_2]
WATER: [animated frames for water]
```

### 4. Performance Optimization
```typescript
// Chunked generation with progress
async generateChunked(chunkSize = 16):
  totalChunks = (width * height) / (chunkSize * chunkSize)

  for chunk in chunks:
    await nextFrame() // Don't block UI
    generateChunk(chunk)
    updateProgressBar(chunk / totalChunks)
```

### 5. Debug Tools
```typescript
// URL parameters
?seed=test123
?debug=biomes     // Show biome boundaries
?debug=resources  // Show resource heat map
?biome=desert     // Force specific biome
```

## Testing Requirements

### Automated Tests
- [ ] Same seed produces identical maps
- [ ] All biomes reachable and walkable
- [ ] No invalid tile combinations
- [ ] Spawn point always safe
- [ ] Resource counts within expected ranges

### Manual Testing Scenarios
1. **Variety Test**: Generate 10 worlds with different seeds
   - Verify visual distinctiveness
   - Check biome coverage (should have 4-6 different biomes)

2. **Edge Case Test**: Specific seeds that caused issues
   - `seed=island` - Should have water boundaries
   - `seed=desert` - Should be mostly desert but still playable
   - `seed=forest` - Dense trees but navigable paths

3. **Multiplayer Test**: 4 players join same room
   - All see identical terrain
   - Resources in same positions
   - No desync issues

### Performance Benchmarks
- Generation time: < 500ms for 128x128 map
- No frame drops during generation
- Memory usage: < 50MB increase

## Future Enhancements

### Structural Features
- [ ] Rivers/lakes (connected water bodies)
- [ ] Paths between biomes (natural walkways)
- [ ] Points of interest (caves, ruins, villages)
- [ ] Clearings in forests (natural farming areas)

### Advanced Noise
- [ ] Erosion simulation for realistic terrain
- [ ] Temperature/moisture affect each other
- [ ] Seasonal snow coverage (winter biomes expand)

### Persistence
- [ ] Save modified world state (harvested resources)
- [ ] Track which tiles have been changed
- [ ] Regenerate only modified chunks

## API Reference

### MapGenerator
```typescript
class MapGenerator {
  constructor(seed: string)

  generate(width: number, height: number): MapData {
    width: number
    height: number
    groundLayer: number[][]
    objectLayer: number[][]
    playerSpawn: { x: number, y: number }
  }
}
```

### BiomeRegistry
```typescript
function getBiomeAt(
  elevation: number,  // -1 to 1
  moisture: number,   // -1 to 1
  temperature: number // -1 to 1
): BiomeType

function getBiomeDefinition(biome: BiomeType): BiomeDef
```

### TileManager
```typescript
class TileManager {
  createFromMapData(mapData: MapData): void
  getTileAt(x: number, y: number): { ground: number, object: number }
  setGroundTile(x: number, y: number, index: number): void
  setObjectTile(x: number, y: number, index: number): void
  isWalkable(x: number, y: number): boolean
}
```

## Configuration

### Noise Parameters
```typescript
// src/game/world/MapGenerator.ts
const ELEVATION_CONFIG = {
  scale: 0.05,        // Lower = larger features
  octaves: 4,         // More = more detail
  persistence: 0.5,   // Amplitude falloff
  lacunarity: 2.0     // Frequency multiplier
}
```

### Map Size Options
```typescript
// config.ts
MAP_WIDTH: 128   // Tiles (2048px at 16px/tile)
MAP_HEIGHT: 128
TILE_SIZE: 16    // Pixels
```

## Success Criteria

### Visual Quality
- ✓ Natural-looking terrain
- ✓ Recognizable biomes
- ✓ Smooth transitions
- ✓ No obvious patterns/repetition

### Gameplay
- ✓ All areas explorable
- ✓ Resources accessible
- ✓ Balanced biome distribution
- ✓ Safe spawn every time

### Technical
- ✓ Fast generation (<500ms)
- ✓ Deterministic (same seed = same world)
- ✓ Multiplayer compatible
- ✓ Low memory usage
