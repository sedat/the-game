import { ItemType } from './ItemRegistry';

export enum CraftingCategory {
  MATERIALS = 'materials',
  TOOLS = 'tools',
  BUILDING = 'building',
  FURNITURE = 'furniture',
}

export interface RecipeIngredient {
  itemType: ItemType;
  count: number;
}

export interface RecipeDefinition {
  id: string;
  name: string;
  category: CraftingCategory;
  ingredients: RecipeIngredient[];
  output: {
    itemType: ItemType;
    count: number;
  };
  craftTime: number; // milliseconds
  handCraftable: boolean; // Can be crafted without a workbench
}

export const RECIPE_REGISTRY: Record<string, RecipeDefinition> = {
  // Materials - all hand craftable with generous ratios
  plank: {
    id: 'plank',
    name: 'Wooden Planks',
    category: CraftingCategory.MATERIALS,
    ingredients: [{ itemType: ItemType.WOOD, count: 1 }],
    output: { itemType: ItemType.PLANK, count: 4 },
    craftTime: 300,
    handCraftable: true,
  },
  stone_brick: {
    id: 'stone_brick',
    name: 'Stone Bricks',
    category: CraftingCategory.MATERIALS,
    ingredients: [{ itemType: ItemType.STONE, count: 1 }],
    output: { itemType: ItemType.STONE_BRICK, count: 4 },
    craftTime: 400,
    handCraftable: true,
  },

  // Tools - basic tools hand craftable
  hammer: {
    id: 'hammer',
    name: 'Hammer',
    category: CraftingCategory.TOOLS,
    ingredients: [
      { itemType: ItemType.WOOD, count: 2 },
      { itemType: ItemType.STONE, count: 2 },
    ],
    output: { itemType: ItemType.HAMMER, count: 1 },
    craftTime: 800,
    handCraftable: true,
  },

  // Building - basic items hand craftable, better output ratios
  wooden_wall: {
    id: 'wooden_wall',
    name: 'Wooden Wall',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.PLANK, count: 2 }],
    output: { itemType: ItemType.WOODEN_WALL, count: 2 },
    craftTime: 400,
    handCraftable: true,
  },
  stone_wall: {
    id: 'stone_wall',
    name: 'Stone Wall',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.STONE_BRICK, count: 2 }],
    output: { itemType: ItemType.STONE_WALL, count: 2 },
    craftTime: 500,
    handCraftable: true,
  },
  wooden_floor: {
    id: 'wooden_floor',
    name: 'Wooden Floor',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.PLANK, count: 1 }],
    output: { itemType: ItemType.WOODEN_FLOOR, count: 2 },
    craftTime: 250,
    handCraftable: true,
  },
  stone_floor: {
    id: 'stone_floor',
    name: 'Stone Floor',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.STONE_BRICK, count: 1 }],
    output: { itemType: ItemType.STONE_FLOOR, count: 2 },
    craftTime: 300,
    handCraftable: true,
  },
  wooden_door: {
    id: 'wooden_door',
    name: 'Wooden Door',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.PLANK, count: 4 }],
    output: { itemType: ItemType.WOODEN_DOOR, count: 1 },
    craftTime: 500,
    handCraftable: true,
  },
  wooden_window: {
    id: 'wooden_window',
    name: 'Wooden Window',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.PLANK, count: 2 }],
    output: { itemType: ItemType.WOODEN_WINDOW, count: 1 },
    craftTime: 400,
    handCraftable: true,
  },
  wooden_fence: {
    id: 'wooden_fence',
    name: 'Wooden Fence',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.WOOD, count: 1 }],
    output: { itemType: ItemType.WOODEN_FENCE, count: 4 },
    craftTime: 300,
    handCraftable: true,
  },
  wooden_stairs: {
    id: 'wooden_stairs',
    name: 'Wooden Stairs',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.PLANK, count: 3 }],
    output: { itemType: ItemType.WOODEN_STAIRS, count: 2 },
    craftTime: 400,
    handCraftable: true,
  },
  wooden_roof: {
    id: 'wooden_roof',
    name: 'Wooden Roof',
    category: CraftingCategory.BUILDING,
    ingredients: [{ itemType: ItemType.PLANK, count: 2 }],
    output: { itemType: ItemType.WOODEN_ROOF, count: 2 },
    craftTime: 350,
    handCraftable: true,
  },
  torch: {
    id: 'torch',
    name: 'Torch',
    category: CraftingCategory.BUILDING,
    ingredients: [
      { itemType: ItemType.WOOD, count: 1 },
      { itemType: ItemType.FIBER, count: 1 },
    ],
    output: { itemType: ItemType.TORCH, count: 4 },
    craftTime: 200,
    handCraftable: true,
  },

  // Furniture - workbench is hand craftable with lower cost
  workbench: {
    id: 'workbench',
    name: 'Workbench',
    category: CraftingCategory.FURNITURE,
    ingredients: [
      { itemType: ItemType.WOOD, count: 4 },
      { itemType: ItemType.STONE, count: 2 },
    ],
    output: { itemType: ItemType.WORKBENCH, count: 1 },
    craftTime: 1000,
    handCraftable: true,
  },
  chest: {
    id: 'chest',
    name: 'Storage Chest',
    category: CraftingCategory.FURNITURE,
    ingredients: [{ itemType: ItemType.PLANK, count: 4 }],
    output: { itemType: ItemType.CHEST, count: 1 },
    craftTime: 600,
    handCraftable: true,
  },
  furnace: {
    id: 'furnace',
    name: 'Furnace',
    category: CraftingCategory.FURNITURE,
    ingredients: [{ itemType: ItemType.STONE, count: 8 }],
    output: { itemType: ItemType.FURNACE, count: 1 },
    craftTime: 1000,
    handCraftable: false,
  },
  bed: {
    id: 'bed',
    name: 'Bed',
    category: CraftingCategory.FURNITURE,
    ingredients: [
      { itemType: ItemType.PLANK, count: 4 },
      { itemType: ItemType.FIBER, count: 6 },
    ],
    output: { itemType: ItemType.BED, count: 1 },
    craftTime: 800,
    handCraftable: false,
  },
  table: {
    id: 'table',
    name: 'Table',
    category: CraftingCategory.FURNITURE,
    ingredients: [{ itemType: ItemType.PLANK, count: 4 }],
    output: { itemType: ItemType.TABLE, count: 1 },
    craftTime: 500,
    handCraftable: true,
  },
  chair: {
    id: 'chair',
    name: 'Chair',
    category: CraftingCategory.FURNITURE,
    ingredients: [{ itemType: ItemType.PLANK, count: 2 }],
    output: { itemType: ItemType.CHAIR, count: 1 },
    craftTime: 400,
    handCraftable: true,
  },
};

export function getRecipe(id: string): RecipeDefinition | undefined {
  return RECIPE_REGISTRY[id];
}

export function getRecipesByCategory(category: CraftingCategory): RecipeDefinition[] {
  return Object.values(RECIPE_REGISTRY).filter((r) => r.category === category);
}

export function getAllRecipes(): RecipeDefinition[] {
  return Object.values(RECIPE_REGISTRY);
}

export function getRecipeForItem(itemType: ItemType): RecipeDefinition | undefined {
  return Object.values(RECIPE_REGISTRY).find((r) => r.output.itemType === itemType);
}

export function getHandCraftableRecipes(): RecipeDefinition[] {
  return Object.values(RECIPE_REGISTRY).filter((r) => r.handCraftable);
}
