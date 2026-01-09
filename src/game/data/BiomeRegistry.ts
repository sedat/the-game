// Comprehensive biome system for procedural world generation

export enum BiomeType {
  OCEAN = 'ocean',
  BEACH = 'beach',
  PLAINS = 'plains',
  FOREST = 'forest',
  DESERT = 'desert',
  MOUNTAINS = 'mountains',
  SWAMP = 'swamp',
  TUNDRA = 'tundra',
}

export interface BiomeDefinition {
  id: BiomeType;
  name: string;
  displayName: string;
  temperatureRange: { min: number; max: number };
  moistureRange: { min: number; max: number };
  elevationRange: { min: number; max: number };
  color: number; // For minimap
  description: string;
}

const BIOMES: Record<BiomeType, BiomeDefinition> = {
  [BiomeType.OCEAN]: {
    id: BiomeType.OCEAN,
    name: 'ocean',
    displayName: 'Ocean',
    temperatureRange: { min: -1, max: 1 },
    moistureRange: { min: 0.5, max: 1 },
    elevationRange: { min: -1, max: -0.3 },
    color: 0x1e40af,
    description: 'Deep waters teeming with life',
  },
  [BiomeType.BEACH]: {
    id: BiomeType.BEACH,
    name: 'beach',
    displayName: 'Beach',
    temperatureRange: { min: 0, max: 1 },
    moistureRange: { min: 0.2, max: 0.6 },
    elevationRange: { min: -0.3, max: -0.1 },
    color: 0xfde047,
    description: 'Sandy shores between land and sea',
  },
  [BiomeType.PLAINS]: {
    id: BiomeType.PLAINS,
    name: 'plains',
    displayName: 'Plains',
    temperatureRange: { min: 0, max: 0.6 },
    moistureRange: { min: 0.2, max: 0.6 },
    elevationRange: { min: -0.1, max: 0.3 },
    color: 0x84cc16,
    description: 'Open grasslands with scattered trees',
  },
  [BiomeType.FOREST]: {
    id: BiomeType.FOREST,
    name: 'forest',
    displayName: 'Forest',
    temperatureRange: { min: 0.2, max: 0.8 },
    moistureRange: { min: 0.4, max: 0.8 },
    elevationRange: { min: -0.1, max: 0.4 },
    color: 0x16a34a,
    description: 'Dense woodlands filled with trees',
  },
  [BiomeType.DESERT]: {
    id: BiomeType.DESERT,
    name: 'desert',
    displayName: 'Desert',
    temperatureRange: { min: 0.6, max: 1 },
    moistureRange: { min: -1, max: 0.2 },
    elevationRange: { min: -0.1, max: 0.3 },
    color: 0xfbbf24,
    description: 'Hot, dry sands with sparse vegetation',
  },
  [BiomeType.MOUNTAINS]: {
    id: BiomeType.MOUNTAINS,
    name: 'mountains',
    displayName: 'Mountains',
    temperatureRange: { min: -0.5, max: 0.5 },
    moistureRange: { min: -1, max: 1 },
    elevationRange: { min: 0.3, max: 1 },
    color: 0x78716c,
    description: 'Rocky peaks rich with minerals',
  },
  [BiomeType.SWAMP]: {
    id: BiomeType.SWAMP,
    name: 'swamp',
    displayName: 'Swamp',
    temperatureRange: { min: 0.3, max: 0.8 },
    moistureRange: { min: 0.6, max: 1 },
    elevationRange: { min: -0.2, max: 0.1 },
    color: 0x65a30d,
    description: 'Murky wetlands with strange plants',
  },
  [BiomeType.TUNDRA]: {
    id: BiomeType.TUNDRA,
    name: 'tundra',
    displayName: 'Tundra',
    temperatureRange: { min: -1, max: -0.2 },
    moistureRange: { min: -1, max: 0.4 },
    elevationRange: { min: -0.1, max: 0.4 },
    color: 0xe0f2fe,
    description: 'Frozen lands with sparse vegetation',
  },
};

/**
 * Determines the biome based on temperature, moisture, and elevation
 */
export function getBiomeAt(
  temperature: number,
  moisture: number,
  elevation: number
): BiomeType {
  // Ocean - very low elevation
  if (elevation < -0.3) {
    return BiomeType.OCEAN;
  }

  // Beach - low elevation near water
  if (elevation < -0.1) {
    return BiomeType.BEACH;
  }

  // Mountains - high elevation
  if (elevation > 0.3) {
    return BiomeType.MOUNTAINS;
  }

  // Tundra - very cold
  if (temperature < -0.2) {
    return BiomeType.TUNDRA;
  }

  // Desert - hot and dry
  if (temperature > 0.5 && moisture < 0.2) {
    return BiomeType.DESERT;
  }

  // Swamp - wet low areas
  if (moisture > 0.6 && elevation < 0.1) {
    return BiomeType.SWAMP;
  }

  // Forest - moderate temp, high moisture
  if (moisture > 0.4 && temperature > 0.2 && temperature < 0.8) {
    return BiomeType.FOREST;
  }

  // Default to plains
  return BiomeType.PLAINS;
}

export function getBiomeDefinition(biome: BiomeType): BiomeDefinition {
  return BIOMES[biome] || BIOMES[BiomeType.PLAINS];
}

export function getAllBiomes(): BiomeDefinition[] {
  return Object.values(BIOMES);
}
