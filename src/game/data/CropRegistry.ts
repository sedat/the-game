import { Season } from './SeasonRegistry';
import { ItemType } from './ItemRegistry';

export enum CropType {
  // Spring crops
  PARSNIP = 'parsnip',
  POTATO = 'potato',
  CAULIFLOWER = 'cauliflower',
  TULIP = 'tulip',

  // Summer crops
  MELON = 'melon',
  TOMATO = 'tomato',
  CORN = 'corn',
  SUNFLOWER = 'sunflower',

  // Fall crops
  PUMPKIN = 'pumpkin',
  EGGPLANT = 'eggplant',
  CRANBERRY = 'cranberry',
  WHEAT = 'wheat',

  // Multi-season crops
  CARROT = 'carrot', // Spring + Fall

  // Greenhouse only (any season)
  STRAWBERRY = 'strawberry',
  ANCIENT_FRUIT = 'ancient_fruit',
}

export enum CropQuality {
  NORMAL = 'normal',
  SILVER = 'silver',
  GOLD = 'gold',
  IRIDIUM = 'iridium',
}

export interface CropDefinition {
  id: CropType;
  name: string;
  description: string;
  seasons: Season[]; // Which seasons this crop can grow
  daysToGrow: number; // Total days from planting to harvest
  growthStages: number; // Number of visual growth stages (typically 4)
  regrowDays: number; // Days to regrow after harvest (0 = doesn't regrow)
  harvestYield: {
    min: number;
    max: number;
  };
  seedItem: ItemType; // Item ID for planting
  harvestItem: ItemType; // Item received on harvest
  sellPrice: number; // Base sell price
  qualityChance: {
    silver: number; // Base chance for silver quality
    gold: number; // Base chance for gold quality
    iridium: number; // Base chance for iridium quality
  };
  isFlower: boolean;
  trellisCrop: boolean; // Requires trellis, blocks movement when grown
}

export const QUALITY_MULTIPLIERS: Record<CropQuality, number> = {
  [CropQuality.NORMAL]: 1.0,
  [CropQuality.SILVER]: 1.25,
  [CropQuality.GOLD]: 1.5,
  [CropQuality.IRIDIUM]: 2.0,
};

export const CROP_REGISTRY: Record<CropType, CropDefinition> = {
  // === SPRING CROPS ===
  [CropType.PARSNIP]: {
    id: CropType.PARSNIP,
    name: 'Parsnip',
    description: 'A spring tuber closely related to the carrot.',
    seasons: [Season.SPRING],
    daysToGrow: 4,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.PARSNIP_SEEDS,
    harvestItem: ItemType.PARSNIP,
    sellPrice: 35,
    qualityChance: { silver: 0.1, gold: 0.05, iridium: 0.01 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.POTATO]: {
    id: CropType.POTATO,
    name: 'Potato',
    description: 'A versatile tuber with a chance for extra harvest.',
    seasons: [Season.SPRING],
    daysToGrow: 6,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 3 },
    seedItem: ItemType.POTATO_SEEDS,
    harvestItem: ItemType.POTATO,
    sellPrice: 80,
    qualityChance: { silver: 0.12, gold: 0.06, iridium: 0.02 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.CAULIFLOWER]: {
    id: CropType.CAULIFLOWER,
    name: 'Cauliflower',
    description: 'A prized spring vegetable. Takes time to grow.',
    seasons: [Season.SPRING],
    daysToGrow: 12,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.CAULIFLOWER_SEEDS,
    harvestItem: ItemType.CAULIFLOWER,
    sellPrice: 175,
    qualityChance: { silver: 0.15, gold: 0.08, iridium: 0.03 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.TULIP]: {
    id: CropType.TULIP,
    name: 'Tulip',
    description: 'A beautiful spring flower. Makes great gifts.',
    seasons: [Season.SPRING],
    daysToGrow: 6,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.TULIP_SEEDS,
    harvestItem: ItemType.TULIP,
    sellPrice: 30,
    qualityChance: { silver: 0.08, gold: 0.04, iridium: 0.01 },
    isFlower: true,
    trellisCrop: false,
  },

  // === SUMMER CROPS ===
  [CropType.MELON]: {
    id: CropType.MELON,
    name: 'Melon',
    description: 'A sweet summer treat. Very valuable when gold quality.',
    seasons: [Season.SUMMER],
    daysToGrow: 12,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.MELON_SEEDS,
    harvestItem: ItemType.MELON,
    sellPrice: 250,
    qualityChance: { silver: 0.15, gold: 0.1, iridium: 0.04 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.TOMATO]: {
    id: CropType.TOMATO,
    name: 'Tomato',
    description: 'A juicy red fruit. Keeps producing after first harvest.',
    seasons: [Season.SUMMER],
    daysToGrow: 11,
    growthStages: 4,
    regrowDays: 4,
    harvestYield: { min: 1, max: 2 },
    seedItem: ItemType.TOMATO_SEEDS,
    harvestItem: ItemType.TOMATO,
    sellPrice: 60,
    qualityChance: { silver: 0.12, gold: 0.06, iridium: 0.02 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.CORN]: {
    id: CropType.CORN,
    name: 'Corn',
    description: 'A tall grain. Grows in summer and fall.',
    seasons: [Season.SUMMER, Season.FALL],
    daysToGrow: 14,
    growthStages: 4,
    regrowDays: 4,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.CORN_SEEDS,
    harvestItem: ItemType.CORN,
    sellPrice: 50,
    qualityChance: { silver: 0.1, gold: 0.05, iridium: 0.01 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.SUNFLOWER]: {
    id: CropType.SUNFLOWER,
    name: 'Sunflower',
    description: 'A tall flower that produces seeds. Grows in summer and fall.',
    seasons: [Season.SUMMER, Season.FALL],
    daysToGrow: 8,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.SUNFLOWER_SEEDS,
    harvestItem: ItemType.SUNFLOWER,
    sellPrice: 80,
    qualityChance: { silver: 0.1, gold: 0.05, iridium: 0.02 },
    isFlower: true,
    trellisCrop: false,
  },

  // === FALL CROPS ===
  [CropType.PUMPKIN]: {
    id: CropType.PUMPKIN,
    name: 'Pumpkin',
    description: 'A fall favorite. Very valuable at high quality.',
    seasons: [Season.FALL],
    daysToGrow: 13,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.PUMPKIN_SEEDS,
    harvestItem: ItemType.PUMPKIN,
    sellPrice: 320,
    qualityChance: { silver: 0.15, gold: 0.1, iridium: 0.05 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.EGGPLANT]: {
    id: CropType.EGGPLANT,
    name: 'Eggplant',
    description: 'A purple vegetable. Keeps producing after first harvest.',
    seasons: [Season.FALL],
    daysToGrow: 5,
    growthStages: 4,
    regrowDays: 5,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.EGGPLANT_SEEDS,
    harvestItem: ItemType.EGGPLANT,
    sellPrice: 60,
    qualityChance: { silver: 0.12, gold: 0.06, iridium: 0.02 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.CRANBERRY]: {
    id: CropType.CRANBERRY,
    name: 'Cranberries',
    description: 'Tart berries. Harvest multiple at once, then regrow.',
    seasons: [Season.FALL],
    daysToGrow: 7,
    growthStages: 4,
    regrowDays: 5,
    harvestYield: { min: 2, max: 4 },
    seedItem: ItemType.CRANBERRY_SEEDS,
    harvestItem: ItemType.CRANBERRY,
    sellPrice: 75,
    qualityChance: { silver: 0.1, gold: 0.05, iridium: 0.02 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.WHEAT]: {
    id: CropType.WHEAT,
    name: 'Wheat',
    description: 'Essential grain for flour. Also produces hay.',
    seasons: [Season.SUMMER, Season.FALL],
    daysToGrow: 4,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 2 },
    seedItem: ItemType.WHEAT_SEEDS,
    harvestItem: ItemType.WHEAT,
    sellPrice: 25,
    qualityChance: { silver: 0.08, gold: 0.04, iridium: 0.01 },
    isFlower: false,
    trellisCrop: false,
  },

  // === MULTI-SEASON CROPS ===
  [CropType.CARROT]: {
    id: CropType.CARROT,
    name: 'Carrot',
    description: 'A crunchy root vegetable. Grows in spring and fall.',
    seasons: [Season.SPRING, Season.FALL],
    daysToGrow: 3,
    growthStages: 4,
    regrowDays: 0,
    harvestYield: { min: 1, max: 2 },
    seedItem: ItemType.CARROT_SEEDS,
    harvestItem: ItemType.CARROT,
    sellPrice: 35,
    qualityChance: { silver: 0.1, gold: 0.05, iridium: 0.01 },
    isFlower: false,
    trellisCrop: false,
  },

  // === SPECIAL CROPS ===
  [CropType.STRAWBERRY]: {
    id: CropType.STRAWBERRY,
    name: 'Strawberry',
    description: 'Sweet berries. Keeps producing after first harvest.',
    seasons: [Season.SPRING],
    daysToGrow: 8,
    growthStages: 4,
    regrowDays: 4,
    harvestYield: { min: 1, max: 2 },
    seedItem: ItemType.STRAWBERRY_SEEDS,
    harvestItem: ItemType.STRAWBERRY,
    sellPrice: 120,
    qualityChance: { silver: 0.12, gold: 0.08, iridium: 0.03 },
    isFlower: false,
    trellisCrop: false,
  },
  [CropType.ANCIENT_FRUIT]: {
    id: CropType.ANCIENT_FRUIT,
    name: 'Ancient Fruit',
    description: 'A rare and valuable fruit from ancient seeds.',
    seasons: [Season.SPRING, Season.SUMMER, Season.FALL],
    daysToGrow: 28,
    growthStages: 4,
    regrowDays: 7,
    harvestYield: { min: 1, max: 1 },
    seedItem: ItemType.ANCIENT_SEEDS,
    harvestItem: ItemType.ANCIENT_FRUIT,
    sellPrice: 550,
    qualityChance: { silver: 0.2, gold: 0.15, iridium: 0.08 },
    isFlower: false,
    trellisCrop: false,
  },
};

export function getCropDefinition(cropType: CropType): CropDefinition {
  return CROP_REGISTRY[cropType];
}

export function getDaysPerStage(cropType: CropType): number {
  const crop = CROP_REGISTRY[cropType];
  return crop.daysToGrow / crop.growthStages;
}

export function canGrowInSeason(cropType: CropType, season: Season): boolean {
  const crop = CROP_REGISTRY[cropType];
  return crop.seasons.includes(season);
}

export function getCropsForSeason(season: Season): CropDefinition[] {
  return Object.values(CROP_REGISTRY).filter((crop) => crop.seasons.includes(season));
}

export function getRegrowingCrops(): CropDefinition[] {
  return Object.values(CROP_REGISTRY).filter((crop) => crop.regrowDays > 0);
}

export function calculateQuality(crop: CropDefinition, fertilizer: number = 0): CropQuality {
  const rand = Math.random();
  const bonus = fertilizer * 0.1; // Fertilizer increases quality chances

  if (rand < crop.qualityChance.iridium + bonus * 0.3) {
    return CropQuality.IRIDIUM;
  }
  if (rand < crop.qualityChance.gold + bonus * 0.5) {
    return CropQuality.GOLD;
  }
  if (rand < crop.qualityChance.silver + bonus) {
    return CropQuality.SILVER;
  }
  return CropQuality.NORMAL;
}

export function getSellPrice(cropType: CropType, quality: CropQuality): number {
  const crop = CROP_REGISTRY[cropType];
  return Math.floor(crop.sellPrice * QUALITY_MULTIPLIERS[quality]);
}

export function getAllCropTypes(): CropType[] {
  return Object.values(CropType);
}

export function getFlowers(): CropDefinition[] {
  return Object.values(CROP_REGISTRY).filter((crop) => crop.isFlower);
}
