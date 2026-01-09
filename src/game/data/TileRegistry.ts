export enum TerrainType {
  WATER = 'water',
  SAND = 'sand',
  GRASS = 'grass',
  DIRT = 'dirt',
  STONE = 'stone',
}

export enum ResourceType {
  TREE = 'tree',
  ROCK = 'rock',
  BUSH = 'bush',
  CROP = 'crop',
}

export interface TileDefinition {
  index: number;
  walkable: boolean;
  harvestable: boolean;
  resourceType?: ResourceType;
  harvestTime?: number;
  maxHealth?: number;
  harvestedIndex?: number;
  tillable?: boolean;        // Can be tilled with hoe
  plantable?: boolean;       // Can plant crops on this tile
}

// Tile indices map to positions in Kenney Tiny Town tileset (12 cols x 11 rows)
// Index formula: row * 12 + col
export const TILE_INDICES = {
  // Ground tiles (terrain layer)
  WATER: 60,       // Row 5, Col 0 - blue tile (tileset limitation - no proper water)
  SAND: 2,         // Row 0, Col 2 - sandy ground
  GRASS: 0,        // Row 0, Col 0 - solid grass (top-left corner)
  DIRT: 37,        // Row 3, Col 1 - brown dirt path
  STONE: 1,        // Row 0, Col 1 - darker grass variant
  MUD: 38,         // Row 3, Col 2 - dark brown (for swamps)
  SNOW: 3,         // Row 0, Col 3 - light colored tile (for tundra)

  // Resource tiles (objects layer)
  TREE: 16,        // Row 1, Col 4 - round green tree
  TREE_STUMP: 17,  // Row 1, Col 5 - tree stump
  ROCK: 73,        // Row 6, Col 1 - gray stone block (best rock substitute in tileset)
  RUBBLE: 74,      // Row 6, Col 2 - gray stone debris
  BUSH: 18,        // Row 1, Col 6 - round bush
  BUSH_HARVESTED: 19, // Row 1, Col 7 - small plant after harvest

  // New biome-specific resources
  PINE_TREE: 20,   // Row 1, Col 8 - darker tree for tundra
  MUSHROOM: 21,    // Row 1, Col 9 - mushroom for forests/swamps
  CACTUS: 22,      // Row 1, Col 10 - cactus for desert
  DEAD_BUSH: 23,   // Row 1, Col 11 - dead plant for desert
  REEDS: 24,       // Row 2, Col 0 - tall grass/reeds for swamps
  FLOWER_RED: 25,  // Row 2, Col 1 - red flower
  FLOWER_YELLOW: 26, // Row 2, Col 2 - yellow flower
  SHELL: 27,       // Row 2, Col 3 - shell for beach
  DRIFTWOOD: 28,   // Row 2, Col 4 - driftwood for beach

  // Ore tiles
  COPPER_ORE: 75,  // Row 6, Col 3 - copper colored rock
  IRON_ORE: 76,    // Row 6, Col 4 - gray metallic rock
  GOLD_ORE: 77,    // Row 6, Col 5 - gold colored rock
  CRYSTAL: 78,     // Row 6, Col 6 - shiny crystal

  // Special features
  CAVE_ENTRANCE: 79, // Row 6, Col 7 - dark opening

  // Farming tiles
  TILLED_SOIL: 37,    // Row 3, Col 1 - dirt (for tilling)
  CROP_STAGE_1: 19,   // small plant
  CROP_STAGE_2: 18,   // medium plant
  CROP_STAGE_3: 17,   // larger plant
  CROP_READY: 16,     // full plant (tree-like)
  WITHERED_CROP: 74,  // Row 6, Col 2 - debris for withered crops
  WATERED_SOIL: 38,   // Row 3, Col 2 - darker soil (watered)

  // Empty (transparent)
  EMPTY: -1,

  // Building tiles (row 7, starting at index 80)
  WOODEN_WALL: 80,
  STONE_WALL: 81,
  WOODEN_FLOOR: 82,
  STONE_FLOOR: 83,
  WORKBENCH: 84,
  CHEST: 85,
  FURNACE: 86,
  WOODEN_DOOR: 87,
  WOODEN_WINDOW: 88,
  WOODEN_FENCE: 89,
  WOODEN_STAIRS: 90,
  WOODEN_ROOF: 91,
  TORCH: 92,
  BED: 93,
  TABLE: 94,
  CHAIR: 95,
  SHOP_SIGN: 99,

  // Points of interest
  TREASURE_CHEST: 96,  // Row 8, Col 0 - treasure chest
  CAMPFIRE: 97,        // Row 8, Col 1 - campfire
  CRATE: 98,           // Row 8, Col 2 - wooden crate
  BARREL: 100,         // Row 8, Col 4 - barrel
};

export const TILE_REGISTRY: Record<number, TileDefinition> = {
  [TILE_INDICES.WATER]: {
    index: TILE_INDICES.WATER,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.SAND]: {
    index: TILE_INDICES.SAND,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.GRASS]: {
    index: TILE_INDICES.GRASS,
    walkable: true,
    harvestable: false,
    tillable: true,
  },
  [TILE_INDICES.DIRT]: {
    index: TILE_INDICES.DIRT,
    walkable: true,
    harvestable: false,
    tillable: true,
  },
  [TILE_INDICES.TILLED_SOIL]: {
    index: TILE_INDICES.TILLED_SOIL,
    walkable: true,
    harvestable: false,
    plantable: true,
  },
  [TILE_INDICES.CROP_STAGE_1]: {
    index: TILE_INDICES.CROP_STAGE_1,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CROP_STAGE_2]: {
    index: TILE_INDICES.CROP_STAGE_2,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CROP_STAGE_3]: {
    index: TILE_INDICES.CROP_STAGE_3,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CROP_READY]: {
    index: TILE_INDICES.CROP_READY,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.CROP,
    harvestTime: 500,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.TILLED_SOIL,
  },
  [TILE_INDICES.WITHERED_CROP]: {
    index: TILE_INDICES.WITHERED_CROP,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.WATERED_SOIL]: {
    index: TILE_INDICES.WATERED_SOIL,
    walkable: true,
    harvestable: false,
    plantable: true,
  },
  [TILE_INDICES.STONE]: {
    index: TILE_INDICES.STONE,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.TREE]: {
    index: TILE_INDICES.TREE,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.TREE,
    harvestTime: 2000,
    maxHealth: 3,
    harvestedIndex: TILE_INDICES.TREE_STUMP,
  },
  [TILE_INDICES.ROCK]: {
    index: TILE_INDICES.ROCK,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.ROCK,
    harvestTime: 3000,
    maxHealth: 5,
    harvestedIndex: TILE_INDICES.RUBBLE,
  },
  [TILE_INDICES.BUSH]: {
    index: TILE_INDICES.BUSH,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 1000,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.BUSH_HARVESTED,
  },

  // Building tiles
  [TILE_INDICES.WOODEN_WALL]: {
    index: TILE_INDICES.WOODEN_WALL,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.STONE_WALL]: {
    index: TILE_INDICES.STONE_WALL,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.WOODEN_FLOOR]: {
    index: TILE_INDICES.WOODEN_FLOOR,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.STONE_FLOOR]: {
    index: TILE_INDICES.STONE_FLOOR,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.WORKBENCH]: {
    index: TILE_INDICES.WORKBENCH,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CHEST]: {
    index: TILE_INDICES.CHEST,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.FURNACE]: {
    index: TILE_INDICES.FURNACE,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.WOODEN_DOOR]: {
    index: TILE_INDICES.WOODEN_DOOR,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.WOODEN_WINDOW]: {
    index: TILE_INDICES.WOODEN_WINDOW,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.WOODEN_FENCE]: {
    index: TILE_INDICES.WOODEN_FENCE,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.WOODEN_STAIRS]: {
    index: TILE_INDICES.WOODEN_STAIRS,
    walkable: true,
    harvestable: false,
  },
  [TILE_INDICES.WOODEN_ROOF]: {
    index: TILE_INDICES.WOODEN_ROOF,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.TORCH]: {
    index: TILE_INDICES.TORCH,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.BED]: {
    index: TILE_INDICES.BED,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.TABLE]: {
    index: TILE_INDICES.TABLE,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CHAIR]: {
    index: TILE_INDICES.CHAIR,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.SHOP_SIGN]: {
    index: TILE_INDICES.SHOP_SIGN,
    walkable: false,
    harvestable: false,
  },

  // New ground tiles
  [TILE_INDICES.MUD]: {
    index: TILE_INDICES.MUD,
    walkable: true,
    harvestable: false,
    tillable: false,
  },
  [TILE_INDICES.SNOW]: {
    index: TILE_INDICES.SNOW,
    walkable: true,
    harvestable: false,
    tillable: false,
  },

  // New biome-specific resources
  [TILE_INDICES.PINE_TREE]: {
    index: TILE_INDICES.PINE_TREE,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.TREE,
    harvestTime: 2200,
    maxHealth: 3,
    harvestedIndex: TILE_INDICES.TREE_STUMP,
  },
  [TILE_INDICES.MUSHROOM]: {
    index: TILE_INDICES.MUSHROOM,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 800,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.CACTUS]: {
    index: TILE_INDICES.CACTUS,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 1500,
    maxHealth: 2,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.DEAD_BUSH]: {
    index: TILE_INDICES.DEAD_BUSH,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 500,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.REEDS]: {
    index: TILE_INDICES.REEDS,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 600,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.FLOWER_RED]: {
    index: TILE_INDICES.FLOWER_RED,
    walkable: true,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 300,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.FLOWER_YELLOW]: {
    index: TILE_INDICES.FLOWER_YELLOW,
    walkable: true,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 300,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.SHELL]: {
    index: TILE_INDICES.SHELL,
    walkable: true,
    harvestable: true,
    resourceType: ResourceType.BUSH,
    harvestTime: 200,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },
  [TILE_INDICES.DRIFTWOOD]: {
    index: TILE_INDICES.DRIFTWOOD,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.TREE,
    harvestTime: 1000,
    maxHealth: 1,
    harvestedIndex: TILE_INDICES.EMPTY,
  },

  // Ore tiles
  [TILE_INDICES.COPPER_ORE]: {
    index: TILE_INDICES.COPPER_ORE,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.ROCK,
    harvestTime: 3500,
    maxHealth: 6,
    harvestedIndex: TILE_INDICES.RUBBLE,
  },
  [TILE_INDICES.IRON_ORE]: {
    index: TILE_INDICES.IRON_ORE,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.ROCK,
    harvestTime: 4000,
    maxHealth: 7,
    harvestedIndex: TILE_INDICES.RUBBLE,
  },
  [TILE_INDICES.GOLD_ORE]: {
    index: TILE_INDICES.GOLD_ORE,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.ROCK,
    harvestTime: 5000,
    maxHealth: 8,
    harvestedIndex: TILE_INDICES.RUBBLE,
  },
  [TILE_INDICES.CRYSTAL]: {
    index: TILE_INDICES.CRYSTAL,
    walkable: false,
    harvestable: true,
    resourceType: ResourceType.ROCK,
    harvestTime: 6000,
    maxHealth: 10,
    harvestedIndex: TILE_INDICES.RUBBLE,
  },

  // Special features
  [TILE_INDICES.CAVE_ENTRANCE]: {
    index: TILE_INDICES.CAVE_ENTRANCE,
    walkable: true,
    harvestable: false,
  },

  // Points of interest
  [TILE_INDICES.TREASURE_CHEST]: {
    index: TILE_INDICES.TREASURE_CHEST,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CAMPFIRE]: {
    index: TILE_INDICES.CAMPFIRE,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.CRATE]: {
    index: TILE_INDICES.CRATE,
    walkable: false,
    harvestable: false,
  },
  [TILE_INDICES.BARREL]: {
    index: TILE_INDICES.BARREL,
    walkable: false,
    harvestable: false,
  },
};

export function getTileDefinition(index: number): TileDefinition | undefined {
  return TILE_REGISTRY[index];
}

export function isWalkable(index: number): boolean {
  const def = TILE_REGISTRY[index];
  return def?.walkable ?? true;
}

export function isHarvestable(index: number): boolean {
  const def = TILE_REGISTRY[index];
  return def?.harvestable ?? false;
}

export function isTillable(index: number): boolean {
  const def = TILE_REGISTRY[index];
  return def?.tillable ?? false;
}

export function isPlantable(index: number): boolean {
  const def = TILE_REGISTRY[index];
  return def?.plantable ?? false;
}
