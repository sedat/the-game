export enum ItemCategory {
  TOOL = 'tool',
  RESOURCE = 'resource',
  MATERIAL = 'material',
  CONSUMABLE = 'consumable',
  PLACEABLE = 'placeable',
  SEED = 'seed',
  ANIMAL_PRODUCT = 'animal_product',
  ORE = 'ore',
  GIFT = 'gift',
  MONSTER_DROP = 'monster_drop',
  EQUIPMENT = 'equipment',
}

export enum ItemType {
  // === TOOLS ===
  HAND = 'hand',
  // Basic tools
  AXE = 'axe',
  PICKAXE = 'pickaxe',
  HOE = 'hoe',
  HAMMER = 'hammer',
  WATERING_CAN = 'watering_can',
  FISHING_ROD = 'fishing_rod',
  SCYTHE = 'scythe',
  // Copper tools
  COPPER_AXE = 'copper_axe',
  COPPER_PICKAXE = 'copper_pickaxe',
  COPPER_HOE = 'copper_hoe',
  COPPER_WATERING_CAN = 'copper_watering_can',
  // Iron tools
  IRON_AXE = 'iron_axe',
  IRON_PICKAXE = 'iron_pickaxe',
  IRON_HOE = 'iron_hoe',
  IRON_WATERING_CAN = 'iron_watering_can',
  // Gold tools
  GOLD_AXE = 'gold_axe',
  GOLD_PICKAXE = 'gold_pickaxe',
  GOLD_HOE = 'gold_hoe',
  GOLD_WATERING_CAN = 'gold_watering_can',
  // Iridium tools
  IRIDIUM_AXE = 'iridium_axe',
  IRIDIUM_PICKAXE = 'iridium_pickaxe',
  IRIDIUM_HOE = 'iridium_hoe',
  IRIDIUM_WATERING_CAN = 'iridium_watering_can',

  // === RESOURCES ===
  WOOD = 'wood',
  HARDWOOD = 'hardwood',
  STONE = 'stone',
  FIBER = 'fiber',
  CLAY = 'clay',
  COAL = 'coal',
  SAP = 'sap',

  // === ORES ===
  COPPER_ORE = 'copper_ore',
  IRON_ORE = 'iron_ore',
  GOLD_ORE = 'gold_ore',
  IRIDIUM_ORE = 'iridium_ore',
  DIAMOND = 'diamond',
  RUBY = 'ruby',
  EMERALD = 'emerald',
  AMETHYST = 'amethyst',

  // === MATERIALS (crafted) ===
  PLANK = 'plank',
  STONE_BRICK = 'stone_brick',
  COPPER_BAR = 'copper_bar',
  IRON_BAR = 'iron_bar',
  GOLD_BAR = 'gold_bar',
  IRIDIUM_BAR = 'iridium_bar',
  REFINED_QUARTZ = 'refined_quartz',
  BATTERY = 'battery',

  // === SEEDS ===
  PARSNIP_SEEDS = 'parsnip_seeds',
  POTATO_SEEDS = 'potato_seeds',
  CAULIFLOWER_SEEDS = 'cauliflower_seeds',
  TULIP_SEEDS = 'tulip_seeds',
  MELON_SEEDS = 'melon_seeds',
  TOMATO_SEEDS = 'tomato_seeds',
  CORN_SEEDS = 'corn_seeds',
  SUNFLOWER_SEEDS = 'sunflower_seeds',
  PUMPKIN_SEEDS = 'pumpkin_seeds',
  EGGPLANT_SEEDS = 'eggplant_seeds',
  CRANBERRY_SEEDS = 'cranberry_seeds',
  WHEAT_SEEDS = 'wheat_seeds',
  CARROT_SEEDS = 'carrot_seeds',
  STRAWBERRY_SEEDS = 'strawberry_seeds',
  ANCIENT_SEEDS = 'ancient_seeds',

  // === CROPS (harvested) ===
  PARSNIP = 'parsnip',
  POTATO = 'potato',
  CAULIFLOWER = 'cauliflower',
  TULIP = 'tulip',
  MELON = 'melon',
  TOMATO = 'tomato',
  CORN = 'corn',
  SUNFLOWER = 'sunflower',
  PUMPKIN = 'pumpkin',
  EGGPLANT = 'eggplant',
  CRANBERRY = 'cranberry',
  WHEAT = 'wheat',
  CARROT = 'carrot',
  STRAWBERRY = 'strawberry',
  ANCIENT_FRUIT = 'ancient_fruit',

  // === FORAGED/WILD ===
  BERRY = 'berry',
  WILD_HORSERADISH = 'wild_horseradish',
  DAFFODIL = 'daffodil',
  LEEK = 'leek',
  SPRING_ONION = 'spring_onion',
  GRAPE = 'grape',
  SPICE_BERRY = 'spice_berry',
  SWEET_PEA = 'sweet_pea',
  COMMON_MUSHROOM = 'common_mushroom',
  CHANTERELLE = 'chanterelle',
  HAZELNUT = 'hazelnut',
  WILD_PLUM = 'wild_plum',
  WINTER_ROOT = 'winter_root',
  CRYSTAL_FRUIT = 'crystal_fruit',
  SNOW_YAM = 'snow_yam',
  CROCUS = 'crocus',

  // === ANIMAL PRODUCTS ===
  EGG = 'egg',
  LARGE_EGG = 'large_egg',
  MILK = 'milk',
  LARGE_MILK = 'large_milk',
  WOOL = 'wool',
  TRUFFLE = 'truffle',
  DUCK_EGG = 'duck_egg',
  DUCK_FEATHER = 'duck_feather',
  RABBIT_FOOT = 'rabbit_foot',
  HAY = 'hay',

  // === ARTISAN GOODS ===
  CHEESE = 'cheese',
  MAYONNAISE = 'mayonnaise',
  BUTTER = 'butter',
  CLOTH = 'cloth',
  TRUFFLE_OIL = 'truffle_oil',
  WINE = 'wine',
  JUICE = 'juice',
  JAM = 'jam',
  PICKLES = 'pickles',
  HONEY = 'honey',

  // === COOKED FOOD ===
  FRIED_EGG = 'fried_egg',
  OMELET = 'omelet',
  BREAD = 'bread',
  PANCAKES = 'pancakes',
  PIZZA = 'pizza',
  SPAGHETTI = 'spaghetti',
  SALAD = 'salad',
  CHEESE_CAULIFLOWER = 'cheese_cauliflower',
  PUMPKIN_PIE = 'pumpkin_pie',
  FRUIT_SALAD = 'fruit_salad',

  // === PLACEABLES (buildings) ===
  WOODEN_WALL = 'wooden_wall',
  STONE_WALL = 'stone_wall',
  WOODEN_FLOOR = 'wooden_floor',
  STONE_FLOOR = 'stone_floor',
  WOODEN_DOOR = 'wooden_door',
  WOODEN_WINDOW = 'wooden_window',
  WOODEN_FENCE = 'wooden_fence',
  WOODEN_STAIRS = 'wooden_stairs',
  WOODEN_ROOF = 'wooden_roof',
  TORCH = 'torch',
  BED = 'bed',
  TABLE = 'table',
  CHAIR = 'chair',
  WORKBENCH = 'workbench',
  CHEST = 'chest',
  FURNACE = 'furnace',
  SPRINKLER = 'sprinkler',
  QUALITY_SPRINKLER = 'quality_sprinkler',
  IRIDIUM_SPRINKLER = 'iridium_sprinkler',
  SCARECROW = 'scarecrow',
  BEE_HOUSE = 'bee_house',
  PRESERVE_JAR = 'preserve_jar',
  KEG = 'keg',
  CHEESE_PRESS = 'cheese_press',
  MAYONNAISE_MACHINE = 'mayonnaise_machine',
  LOOM = 'loom',
  OIL_MAKER = 'oil_maker',
  SEED_MAKER = 'seed_maker',
  MINE_ENTRANCE = 'mine_entrance',
  LADDER = 'ladder',

  // === MONSTER DROPS ===
  SLIME = 'slime',
  BAT_WING = 'bat_wing',
  BUG_MEAT = 'bug_meat',
  BONE = 'bone',
  VOID_ESSENCE = 'void_essence',
  SOLAR_ESSENCE = 'solar_essence',
  SQUID_INK = 'squid_ink',
  CRAB = 'crab',

  // === ADDITIONAL GEMS ===
  TOPAZ = 'topaz',
  AQUAMARINE = 'aquamarine',
  JADE = 'jade',
  PRISMATIC_SHARD = 'prismatic_shard',
  OBSIDIAN = 'obsidian',

  // === ADDITIONAL ANIMAL PRODUCTS ===
  GOAT_CHEESE = 'goat_cheese',
  VOID_EGG = 'void_egg',
  DINOSAUR_EGG = 'dinosaur_egg',

  // === ADDITIONAL FORAGED/FOOD ===
  APPLE = 'apple',
  PURPLE_MUSHROOM = 'purple_mushroom',
  PUMPKIN_SOUP = 'pumpkin_soup',

  // === EQUIPMENT ===
  STRAW_HAT = 'straw_hat',
}

export interface FoodEffects {
  hunger?: number;
  health?: number;
  stamina?: number;
  duration?: number; // For buffs
}

export interface ItemDefinition {
  id: ItemType;
  name: string;
  description: string;
  category: ItemCategory;
  stackable: boolean;
  maxStack: number;
  sellPrice?: number;
  foodEffects?: FoodEffects;
  toolTier?: number; // For tiered tools (0=basic, 1=copper, 2=iron, 3=gold, 4=iridium)
}

// Helper to create item definitions more concisely
function item(
  id: ItemType,
  name: string,
  description: string,
  category: ItemCategory,
  maxStack: number = 99,
  extras: Partial<ItemDefinition> = {}
): ItemDefinition {
  return {
    id,
    name,
    description,
    category,
    stackable: maxStack > 1,
    maxStack,
    ...extras,
  };
}

export const ITEM_REGISTRY: Record<ItemType, ItemDefinition> = {
  // === TOOLS ===
  [ItemType.HAND]: item(ItemType.HAND, 'Hand', 'Your bare hands', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.AXE]: item(ItemType.AXE, 'Axe', 'Used to chop trees', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.PICKAXE]: item(ItemType.PICKAXE, 'Pickaxe', 'Used to mine rocks and ores', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.HOE]: item(ItemType.HOE, 'Hoe', 'Used to till soil', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.HAMMER]: item(ItemType.HAMMER, 'Hammer', 'Used for building and repairs', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.WATERING_CAN]: item(ItemType.WATERING_CAN, 'Watering Can', 'Water your crops', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.FISHING_ROD]: item(ItemType.FISHING_ROD, 'Fishing Rod', 'Catch fish from water', ItemCategory.TOOL, 1, { toolTier: 0 }),
  [ItemType.SCYTHE]: item(ItemType.SCYTHE, 'Scythe', 'Harvest crops and cut grass', ItemCategory.TOOL, 1, { toolTier: 0 }),

  // Copper tools
  [ItemType.COPPER_AXE]: item(ItemType.COPPER_AXE, 'Copper Axe', 'Chops trees faster', ItemCategory.TOOL, 1, { toolTier: 1 }),
  [ItemType.COPPER_PICKAXE]: item(ItemType.COPPER_PICKAXE, 'Copper Pickaxe', 'Mines rocks faster, can mine copper', ItemCategory.TOOL, 1, { toolTier: 1 }),
  [ItemType.COPPER_HOE]: item(ItemType.COPPER_HOE, 'Copper Hoe', 'Tills soil in a larger area', ItemCategory.TOOL, 1, { toolTier: 1 }),
  [ItemType.COPPER_WATERING_CAN]: item(ItemType.COPPER_WATERING_CAN, 'Copper Watering Can', 'Waters multiple tiles', ItemCategory.TOOL, 1, { toolTier: 1 }),

  // Iron tools
  [ItemType.IRON_AXE]: item(ItemType.IRON_AXE, 'Iron Axe', 'Chops trees much faster', ItemCategory.TOOL, 1, { toolTier: 2 }),
  [ItemType.IRON_PICKAXE]: item(ItemType.IRON_PICKAXE, 'Iron Pickaxe', 'Can mine iron ore', ItemCategory.TOOL, 1, { toolTier: 2 }),
  [ItemType.IRON_HOE]: item(ItemType.IRON_HOE, 'Iron Hoe', 'Tills soil in a larger area', ItemCategory.TOOL, 1, { toolTier: 2 }),
  [ItemType.IRON_WATERING_CAN]: item(ItemType.IRON_WATERING_CAN, 'Iron Watering Can', 'Waters a 3x3 area', ItemCategory.TOOL, 1, { toolTier: 2 }),

  // Gold tools
  [ItemType.GOLD_AXE]: item(ItemType.GOLD_AXE, 'Gold Axe', 'Chops trees very fast', ItemCategory.TOOL, 1, { toolTier: 3 }),
  [ItemType.GOLD_PICKAXE]: item(ItemType.GOLD_PICKAXE, 'Gold Pickaxe', 'Can mine gold ore', ItemCategory.TOOL, 1, { toolTier: 3 }),
  [ItemType.GOLD_HOE]: item(ItemType.GOLD_HOE, 'Gold Hoe', 'Tills a large area', ItemCategory.TOOL, 1, { toolTier: 3 }),
  [ItemType.GOLD_WATERING_CAN]: item(ItemType.GOLD_WATERING_CAN, 'Gold Watering Can', 'Waters a 5x3 area', ItemCategory.TOOL, 1, { toolTier: 3 }),

  // Iridium tools
  [ItemType.IRIDIUM_AXE]: item(ItemType.IRIDIUM_AXE, 'Iridium Axe', 'The best axe', ItemCategory.TOOL, 1, { toolTier: 4 }),
  [ItemType.IRIDIUM_PICKAXE]: item(ItemType.IRIDIUM_PICKAXE, 'Iridium Pickaxe', 'Can mine anything', ItemCategory.TOOL, 1, { toolTier: 4 }),
  [ItemType.IRIDIUM_HOE]: item(ItemType.IRIDIUM_HOE, 'Iridium Hoe', 'Tills a huge area', ItemCategory.TOOL, 1, { toolTier: 4 }),
  [ItemType.IRIDIUM_WATERING_CAN]: item(ItemType.IRIDIUM_WATERING_CAN, 'Iridium Watering Can', 'Waters a 6x3 area', ItemCategory.TOOL, 1, { toolTier: 4 }),

  // === RESOURCES ===
  [ItemType.WOOD]: item(ItemType.WOOD, 'Wood', 'Raw wood from trees', ItemCategory.RESOURCE, 99, { sellPrice: 2 }),
  [ItemType.HARDWOOD]: item(ItemType.HARDWOOD, 'Hardwood', 'Dense wood from stumps', ItemCategory.RESOURCE, 99, { sellPrice: 15 }),
  [ItemType.STONE]: item(ItemType.STONE, 'Stone', 'Raw stone from rocks', ItemCategory.RESOURCE, 99, { sellPrice: 2 }),
  [ItemType.FIBER]: item(ItemType.FIBER, 'Fiber', 'Plant fiber for crafting', ItemCategory.RESOURCE, 99, { sellPrice: 1 }),
  [ItemType.CLAY]: item(ItemType.CLAY, 'Clay', 'Found in the ground', ItemCategory.RESOURCE, 99, { sellPrice: 20 }),
  [ItemType.COAL]: item(ItemType.COAL, 'Coal', 'Used for smelting', ItemCategory.RESOURCE, 99, { sellPrice: 15 }),
  [ItemType.SAP]: item(ItemType.SAP, 'Sap', 'Sticky tree sap', ItemCategory.RESOURCE, 99, { sellPrice: 2 }),

  // === ORES ===
  [ItemType.COPPER_ORE]: item(ItemType.COPPER_ORE, 'Copper Ore', 'Smelt into copper bars', ItemCategory.ORE, 99, { sellPrice: 5 }),
  [ItemType.IRON_ORE]: item(ItemType.IRON_ORE, 'Iron Ore', 'Smelt into iron bars', ItemCategory.ORE, 99, { sellPrice: 10 }),
  [ItemType.GOLD_ORE]: item(ItemType.GOLD_ORE, 'Gold Ore', 'Smelt into gold bars', ItemCategory.ORE, 99, { sellPrice: 25 }),
  [ItemType.IRIDIUM_ORE]: item(ItemType.IRIDIUM_ORE, 'Iridium Ore', 'Rare ore from deep mines', ItemCategory.ORE, 99, { sellPrice: 100 }),
  [ItemType.DIAMOND]: item(ItemType.DIAMOND, 'Diamond', 'A rare and valuable gem', ItemCategory.ORE, 99, { sellPrice: 750 }),
  [ItemType.RUBY]: item(ItemType.RUBY, 'Ruby', 'A precious red gem', ItemCategory.ORE, 99, { sellPrice: 250 }),
  [ItemType.EMERALD]: item(ItemType.EMERALD, 'Emerald', 'A precious green gem', ItemCategory.ORE, 99, { sellPrice: 250 }),
  [ItemType.AMETHYST]: item(ItemType.AMETHYST, 'Amethyst', 'A purple gem', ItemCategory.ORE, 99, { sellPrice: 100 }),

  // === MATERIALS ===
  [ItemType.PLANK]: item(ItemType.PLANK, 'Plank', 'Refined wooden plank', ItemCategory.MATERIAL, 99, { sellPrice: 10 }),
  [ItemType.STONE_BRICK]: item(ItemType.STONE_BRICK, 'Stone Brick', 'Refined stone brick', ItemCategory.MATERIAL, 99, { sellPrice: 10 }),
  [ItemType.COPPER_BAR]: item(ItemType.COPPER_BAR, 'Copper Bar', 'Smelted copper', ItemCategory.MATERIAL, 99, { sellPrice: 60 }),
  [ItemType.IRON_BAR]: item(ItemType.IRON_BAR, 'Iron Bar', 'Smelted iron', ItemCategory.MATERIAL, 99, { sellPrice: 120 }),
  [ItemType.GOLD_BAR]: item(ItemType.GOLD_BAR, 'Gold Bar', 'Smelted gold', ItemCategory.MATERIAL, 99, { sellPrice: 250 }),
  [ItemType.IRIDIUM_BAR]: item(ItemType.IRIDIUM_BAR, 'Iridium Bar', 'Smelted iridium', ItemCategory.MATERIAL, 99, { sellPrice: 1000 }),
  [ItemType.REFINED_QUARTZ]: item(ItemType.REFINED_QUARTZ, 'Refined Quartz', 'Purified quartz', ItemCategory.MATERIAL, 99, { sellPrice: 50 }),
  [ItemType.BATTERY]: item(ItemType.BATTERY, 'Battery Pack', 'Stores electrical energy', ItemCategory.MATERIAL, 99, { sellPrice: 500 }),

  // === SEEDS ===
  [ItemType.PARSNIP_SEEDS]: item(ItemType.PARSNIP_SEEDS, 'Parsnip Seeds', 'Plant in spring', ItemCategory.SEED, 99, { sellPrice: 10 }),
  [ItemType.POTATO_SEEDS]: item(ItemType.POTATO_SEEDS, 'Potato Seeds', 'Plant in spring', ItemCategory.SEED, 99, { sellPrice: 25 }),
  [ItemType.CAULIFLOWER_SEEDS]: item(ItemType.CAULIFLOWER_SEEDS, 'Cauliflower Seeds', 'Plant in spring', ItemCategory.SEED, 99, { sellPrice: 40 }),
  [ItemType.TULIP_SEEDS]: item(ItemType.TULIP_SEEDS, 'Tulip Bulb', 'Plant in spring', ItemCategory.SEED, 99, { sellPrice: 10 }),
  [ItemType.MELON_SEEDS]: item(ItemType.MELON_SEEDS, 'Melon Seeds', 'Plant in summer', ItemCategory.SEED, 99, { sellPrice: 40 }),
  [ItemType.TOMATO_SEEDS]: item(ItemType.TOMATO_SEEDS, 'Tomato Seeds', 'Plant in summer', ItemCategory.SEED, 99, { sellPrice: 25 }),
  [ItemType.CORN_SEEDS]: item(ItemType.CORN_SEEDS, 'Corn Seeds', 'Plant in summer or fall', ItemCategory.SEED, 99, { sellPrice: 75 }),
  [ItemType.SUNFLOWER_SEEDS]: item(ItemType.SUNFLOWER_SEEDS, 'Sunflower Seeds', 'Plant in summer or fall', ItemCategory.SEED, 99, { sellPrice: 20 }),
  [ItemType.PUMPKIN_SEEDS]: item(ItemType.PUMPKIN_SEEDS, 'Pumpkin Seeds', 'Plant in fall', ItemCategory.SEED, 99, { sellPrice: 50 }),
  [ItemType.EGGPLANT_SEEDS]: item(ItemType.EGGPLANT_SEEDS, 'Eggplant Seeds', 'Plant in fall', ItemCategory.SEED, 99, { sellPrice: 10 }),
  [ItemType.CRANBERRY_SEEDS]: item(ItemType.CRANBERRY_SEEDS, 'Cranberry Seeds', 'Plant in fall', ItemCategory.SEED, 99, { sellPrice: 120 }),
  [ItemType.WHEAT_SEEDS]: item(ItemType.WHEAT_SEEDS, 'Wheat Seeds', 'Plant in summer or fall', ItemCategory.SEED, 99, { sellPrice: 5 }),
  [ItemType.CARROT_SEEDS]: item(ItemType.CARROT_SEEDS, 'Carrot Seeds', 'Plant in spring or fall', ItemCategory.SEED, 99, { sellPrice: 15 }),
  [ItemType.STRAWBERRY_SEEDS]: item(ItemType.STRAWBERRY_SEEDS, 'Strawberry Seeds', 'Plant in spring', ItemCategory.SEED, 99, { sellPrice: 50 }),
  [ItemType.ANCIENT_SEEDS]: item(ItemType.ANCIENT_SEEDS, 'Ancient Seeds', 'A rare find', ItemCategory.SEED, 99, { sellPrice: 30 }),

  // === CROPS ===
  [ItemType.PARSNIP]: item(ItemType.PARSNIP, 'Parsnip', 'A spring tuber', ItemCategory.CONSUMABLE, 99, { sellPrice: 35, foodEffects: { hunger: 15 } }),
  [ItemType.POTATO]: item(ItemType.POTATO, 'Potato', 'A versatile tuber', ItemCategory.CONSUMABLE, 99, { sellPrice: 80, foodEffects: { hunger: 15 } }),
  [ItemType.CAULIFLOWER]: item(ItemType.CAULIFLOWER, 'Cauliflower', 'A prized vegetable', ItemCategory.CONSUMABLE, 99, { sellPrice: 175, foodEffects: { hunger: 20 } }),
  [ItemType.TULIP]: item(ItemType.TULIP, 'Tulip', 'A beautiful flower', ItemCategory.GIFT, 99, { sellPrice: 30 }),
  [ItemType.MELON]: item(ItemType.MELON, 'Melon', 'Sweet summer fruit', ItemCategory.CONSUMABLE, 99, { sellPrice: 250, foodEffects: { hunger: 30, health: 10 } }),
  [ItemType.TOMATO]: item(ItemType.TOMATO, 'Tomato', 'A juicy red fruit', ItemCategory.CONSUMABLE, 99, { sellPrice: 60, foodEffects: { hunger: 12 } }),
  [ItemType.CORN]: item(ItemType.CORN, 'Corn', 'A tall grain', ItemCategory.CONSUMABLE, 99, { sellPrice: 50, foodEffects: { hunger: 10 } }),
  [ItemType.SUNFLOWER]: item(ItemType.SUNFLOWER, 'Sunflower', 'A tall bright flower', ItemCategory.GIFT, 99, { sellPrice: 80 }),
  [ItemType.PUMPKIN]: item(ItemType.PUMPKIN, 'Pumpkin', 'A fall favorite', ItemCategory.CONSUMABLE, 99, { sellPrice: 320, foodEffects: { hunger: 25 } }),
  [ItemType.EGGPLANT]: item(ItemType.EGGPLANT, 'Eggplant', 'A purple vegetable', ItemCategory.CONSUMABLE, 99, { sellPrice: 60, foodEffects: { hunger: 12 } }),
  [ItemType.CRANBERRY]: item(ItemType.CRANBERRY, 'Cranberries', 'Tart berries', ItemCategory.CONSUMABLE, 99, { sellPrice: 75, foodEffects: { hunger: 8 } }),
  [ItemType.WHEAT]: item(ItemType.WHEAT, 'Wheat', 'Essential grain', ItemCategory.CONSUMABLE, 99, { sellPrice: 25, foodEffects: { hunger: 5 } }),
  [ItemType.CARROT]: item(ItemType.CARROT, 'Carrot', 'A crunchy root vegetable', ItemCategory.CONSUMABLE, 99, { sellPrice: 35, foodEffects: { hunger: 20, stamina: 10 } }),
  [ItemType.STRAWBERRY]: item(ItemType.STRAWBERRY, 'Strawberry', 'Sweet berries', ItemCategory.CONSUMABLE, 99, { sellPrice: 120, foodEffects: { hunger: 15, health: 5 } }),
  [ItemType.ANCIENT_FRUIT]: item(ItemType.ANCIENT_FRUIT, 'Ancient Fruit', 'A rare fruit', ItemCategory.CONSUMABLE, 99, { sellPrice: 550, foodEffects: { hunger: 30, health: 20 } }),

  // === FORAGED ===
  [ItemType.BERRY]: item(ItemType.BERRY, 'Berry', 'Wild berries', ItemCategory.CONSUMABLE, 99, { sellPrice: 20, foodEffects: { hunger: 10, health: 5 } }),
  [ItemType.WILD_HORSERADISH]: item(ItemType.WILD_HORSERADISH, 'Wild Horseradish', 'Spring forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 50, foodEffects: { hunger: 10 } }),
  [ItemType.DAFFODIL]: item(ItemType.DAFFODIL, 'Daffodil', 'A spring flower', ItemCategory.GIFT, 99, { sellPrice: 30 }),
  [ItemType.LEEK]: item(ItemType.LEEK, 'Leek', 'Spring forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 60, foodEffects: { hunger: 15 } }),
  [ItemType.SPRING_ONION]: item(ItemType.SPRING_ONION, 'Spring Onion', 'Spring forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 8, foodEffects: { hunger: 5 } }),
  [ItemType.GRAPE]: item(ItemType.GRAPE, 'Grape', 'Summer forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 80, foodEffects: { hunger: 10 } }),
  [ItemType.SPICE_BERRY]: item(ItemType.SPICE_BERRY, 'Spice Berry', 'Summer forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 80, foodEffects: { hunger: 10, stamina: 5 } }),
  [ItemType.SWEET_PEA]: item(ItemType.SWEET_PEA, 'Sweet Pea', 'A summer flower', ItemCategory.GIFT, 99, { sellPrice: 50 }),
  [ItemType.COMMON_MUSHROOM]: item(ItemType.COMMON_MUSHROOM, 'Common Mushroom', 'Fall forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 40, foodEffects: { hunger: 10 } }),
  [ItemType.CHANTERELLE]: item(ItemType.CHANTERELLE, 'Chanterelle', 'A tasty mushroom', ItemCategory.CONSUMABLE, 99, { sellPrice: 160, foodEffects: { hunger: 20 } }),
  [ItemType.HAZELNUT]: item(ItemType.HAZELNUT, 'Hazelnut', 'Fall forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 90, foodEffects: { hunger: 8 } }),
  [ItemType.WILD_PLUM]: item(ItemType.WILD_PLUM, 'Wild Plum', 'Fall forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 80, foodEffects: { hunger: 10 } }),
  [ItemType.WINTER_ROOT]: item(ItemType.WINTER_ROOT, 'Winter Root', 'Winter forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 70, foodEffects: { hunger: 15 } }),
  [ItemType.CRYSTAL_FRUIT]: item(ItemType.CRYSTAL_FRUIT, 'Crystal Fruit', 'Winter forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 150, foodEffects: { hunger: 20, stamina: 10 } }),
  [ItemType.SNOW_YAM]: item(ItemType.SNOW_YAM, 'Snow Yam', 'Winter forage', ItemCategory.CONSUMABLE, 99, { sellPrice: 100, foodEffects: { hunger: 15 } }),
  [ItemType.CROCUS]: item(ItemType.CROCUS, 'Crocus', 'A winter flower', ItemCategory.GIFT, 99, { sellPrice: 60 }),

  // === ANIMAL PRODUCTS ===
  [ItemType.EGG]: item(ItemType.EGG, 'Egg', 'A chicken egg', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 50 }),
  [ItemType.LARGE_EGG]: item(ItemType.LARGE_EGG, 'Large Egg', 'A large chicken egg', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 95 }),
  [ItemType.MILK]: item(ItemType.MILK, 'Milk', 'Fresh cow milk', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 125 }),
  [ItemType.LARGE_MILK]: item(ItemType.LARGE_MILK, 'Large Milk', 'A large jug of milk', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 190 }),
  [ItemType.WOOL]: item(ItemType.WOOL, 'Wool', 'Soft sheep wool', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 340 }),
  [ItemType.TRUFFLE]: item(ItemType.TRUFFLE, 'Truffle', 'Found by pigs', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 625 }),
  [ItemType.DUCK_EGG]: item(ItemType.DUCK_EGG, 'Duck Egg', 'A duck egg', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 95 }),
  [ItemType.DUCK_FEATHER]: item(ItemType.DUCK_FEATHER, 'Duck Feather', 'Soft feather', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 250 }),
  [ItemType.RABBIT_FOOT]: item(ItemType.RABBIT_FOOT, 'Rabbit Foot', 'Lucky charm', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 565 }),
  [ItemType.HAY]: item(ItemType.HAY, 'Hay', 'Animal feed', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 0 }),

  // === ARTISAN GOODS ===
  [ItemType.CHEESE]: item(ItemType.CHEESE, 'Cheese', 'Made from milk', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 200, foodEffects: { hunger: 25 } }),
  [ItemType.MAYONNAISE]: item(ItemType.MAYONNAISE, 'Mayonnaise', 'Made from eggs', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 190 }),
  [ItemType.BUTTER]: item(ItemType.BUTTER, 'Butter', 'Churned from milk', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 150 }),
  [ItemType.CLOTH]: item(ItemType.CLOTH, 'Cloth', 'Woven from wool', ItemCategory.MATERIAL, 99, { sellPrice: 470 }),
  [ItemType.TRUFFLE_OIL]: item(ItemType.TRUFFLE_OIL, 'Truffle Oil', 'Valuable cooking oil', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 1065 }),
  [ItemType.WINE]: item(ItemType.WINE, 'Wine', 'Aged fruit wine', ItemCategory.CONSUMABLE, 99, { sellPrice: 400, foodEffects: { hunger: 15, stamina: 20 } }),
  [ItemType.JUICE]: item(ItemType.JUICE, 'Juice', 'Fresh vegetable juice', ItemCategory.CONSUMABLE, 99, { sellPrice: 150, foodEffects: { hunger: 20, stamina: 15 } }),
  [ItemType.JAM]: item(ItemType.JAM, 'Jam', 'Preserved fruit', ItemCategory.CONSUMABLE, 99, { sellPrice: 160, foodEffects: { hunger: 15 } }),
  [ItemType.PICKLES]: item(ItemType.PICKLES, 'Pickles', 'Preserved vegetables', ItemCategory.CONSUMABLE, 99, { sellPrice: 150, foodEffects: { hunger: 12 } }),
  [ItemType.HONEY]: item(ItemType.HONEY, 'Honey', 'From beehives', ItemCategory.CONSUMABLE, 99, { sellPrice: 100, foodEffects: { hunger: 10, health: 5 } }),

  // === COOKED FOOD ===
  [ItemType.FRIED_EGG]: item(ItemType.FRIED_EGG, 'Fried Egg', 'Simple breakfast', ItemCategory.CONSUMABLE, 99, { sellPrice: 35, foodEffects: { hunger: 25, stamina: 10 } }),
  [ItemType.OMELET]: item(ItemType.OMELET, 'Omelet', 'Fluffy eggs', ItemCategory.CONSUMABLE, 99, { sellPrice: 125, foodEffects: { hunger: 40, stamina: 20 } }),
  [ItemType.BREAD]: item(ItemType.BREAD, 'Bread', 'Fresh baked bread', ItemCategory.CONSUMABLE, 99, { sellPrice: 60, foodEffects: { hunger: 30 } }),
  [ItemType.PANCAKES]: item(ItemType.PANCAKES, 'Pancakes', 'Fluffy breakfast treat', ItemCategory.CONSUMABLE, 99, { sellPrice: 80, foodEffects: { hunger: 35, stamina: 15 } }),
  [ItemType.PIZZA]: item(ItemType.PIZZA, 'Pizza', 'Delicious pizza', ItemCategory.CONSUMABLE, 99, { sellPrice: 300, foodEffects: { hunger: 60, stamina: 30 } }),
  [ItemType.SPAGHETTI]: item(ItemType.SPAGHETTI, 'Spaghetti', 'Classic pasta dish', ItemCategory.CONSUMABLE, 99, { sellPrice: 120, foodEffects: { hunger: 40 } }),
  [ItemType.SALAD]: item(ItemType.SALAD, 'Salad', 'Fresh and healthy', ItemCategory.CONSUMABLE, 99, { sellPrice: 110, foodEffects: { hunger: 25, health: 15, stamina: 20 } }),
  [ItemType.CHEESE_CAULIFLOWER]: item(ItemType.CHEESE_CAULIFLOWER, 'Cheese Cauliflower', 'Rich and creamy', ItemCategory.CONSUMABLE, 99, { sellPrice: 300, foodEffects: { hunger: 50, stamina: 25 } }),
  [ItemType.PUMPKIN_PIE]: item(ItemType.PUMPKIN_PIE, 'Pumpkin Pie', 'Fall dessert', ItemCategory.CONSUMABLE, 99, { sellPrice: 385, foodEffects: { hunger: 45, health: 10 } }),
  [ItemType.FRUIT_SALAD]: item(ItemType.FRUIT_SALAD, 'Fruit Salad', 'Mixed fresh fruits', ItemCategory.CONSUMABLE, 99, { sellPrice: 450, foodEffects: { hunger: 35, health: 20, stamina: 30 } }),

  // === PLACEABLES ===
  [ItemType.WOODEN_WALL]: item(ItemType.WOODEN_WALL, 'Wooden Wall', 'A sturdy wooden wall', ItemCategory.PLACEABLE, 99),
  [ItemType.STONE_WALL]: item(ItemType.STONE_WALL, 'Stone Wall', 'A strong stone wall', ItemCategory.PLACEABLE, 99),
  [ItemType.WOODEN_FLOOR]: item(ItemType.WOODEN_FLOOR, 'Wooden Floor', 'Wooden floor tiles', ItemCategory.PLACEABLE, 99),
  [ItemType.STONE_FLOOR]: item(ItemType.STONE_FLOOR, 'Stone Floor', 'Stone floor tiles', ItemCategory.PLACEABLE, 99),
  [ItemType.WOODEN_DOOR]: item(ItemType.WOODEN_DOOR, 'Wooden Door', 'A door for your home', ItemCategory.PLACEABLE, 99),
  [ItemType.WOODEN_WINDOW]: item(ItemType.WOODEN_WINDOW, 'Wooden Window', 'Let the light in', ItemCategory.PLACEABLE, 99),
  [ItemType.WOODEN_FENCE]: item(ItemType.WOODEN_FENCE, 'Wooden Fence', 'Keep things in or out', ItemCategory.PLACEABLE, 99),
  [ItemType.WOODEN_STAIRS]: item(ItemType.WOODEN_STAIRS, 'Wooden Stairs', 'Reach higher places', ItemCategory.PLACEABLE, 99),
  [ItemType.WOODEN_ROOF]: item(ItemType.WOODEN_ROOF, 'Wooden Roof', 'Keep the rain out', ItemCategory.PLACEABLE, 99),
  [ItemType.TORCH]: item(ItemType.TORCH, 'Torch', 'Light up the darkness', ItemCategory.PLACEABLE, 99),
  [ItemType.BED]: item(ItemType.BED, 'Bed', 'Rest and save your progress', ItemCategory.PLACEABLE, 10),
  [ItemType.TABLE]: item(ItemType.TABLE, 'Table', 'A sturdy wooden table', ItemCategory.PLACEABLE, 10),
  [ItemType.CHAIR]: item(ItemType.CHAIR, 'Chair', 'Take a seat', ItemCategory.PLACEABLE, 10),
  [ItemType.WORKBENCH]: item(ItemType.WORKBENCH, 'Workbench', 'Craft advanced items', ItemCategory.PLACEABLE, 10),
  [ItemType.CHEST]: item(ItemType.CHEST, 'Chest', 'Store your items', ItemCategory.PLACEABLE, 10),
  [ItemType.FURNACE]: item(ItemType.FURNACE, 'Furnace', 'Smelt ores and cook food', ItemCategory.PLACEABLE, 10),
  [ItemType.SPRINKLER]: item(ItemType.SPRINKLER, 'Sprinkler', 'Waters 4 adjacent tiles', ItemCategory.PLACEABLE, 10),
  [ItemType.QUALITY_SPRINKLER]: item(ItemType.QUALITY_SPRINKLER, 'Quality Sprinkler', 'Waters 8 adjacent tiles', ItemCategory.PLACEABLE, 10),
  [ItemType.IRIDIUM_SPRINKLER]: item(ItemType.IRIDIUM_SPRINKLER, 'Iridium Sprinkler', 'Waters 24 adjacent tiles', ItemCategory.PLACEABLE, 10),
  [ItemType.SCARECROW]: item(ItemType.SCARECROW, 'Scarecrow', 'Prevents crows', ItemCategory.PLACEABLE, 10),
  [ItemType.BEE_HOUSE]: item(ItemType.BEE_HOUSE, 'Bee House', 'Produces honey', ItemCategory.PLACEABLE, 10),
  [ItemType.PRESERVE_JAR]: item(ItemType.PRESERVE_JAR, 'Preserves Jar', 'Makes jams and pickles', ItemCategory.PLACEABLE, 10),
  [ItemType.KEG]: item(ItemType.KEG, 'Keg', 'Makes wine and juice', ItemCategory.PLACEABLE, 10),
  [ItemType.CHEESE_PRESS]: item(ItemType.CHEESE_PRESS, 'Cheese Press', 'Makes cheese', ItemCategory.PLACEABLE, 10),
  [ItemType.MAYONNAISE_MACHINE]: item(ItemType.MAYONNAISE_MACHINE, 'Mayonnaise Machine', 'Makes mayonnaise', ItemCategory.PLACEABLE, 10),
  [ItemType.LOOM]: item(ItemType.LOOM, 'Loom', 'Makes cloth from wool', ItemCategory.PLACEABLE, 10),
  [ItemType.OIL_MAKER]: item(ItemType.OIL_MAKER, 'Oil Maker', 'Makes truffle oil', ItemCategory.PLACEABLE, 10),
  [ItemType.SEED_MAKER]: item(ItemType.SEED_MAKER, 'Seed Maker', 'Extracts seeds from crops', ItemCategory.PLACEABLE, 10),
  [ItemType.MINE_ENTRANCE]: item(ItemType.MINE_ENTRANCE, 'Mine Entrance', 'Enter the mines', ItemCategory.PLACEABLE, 1),
  [ItemType.LADDER]: item(ItemType.LADDER, 'Ladder', 'Go deeper in mines', ItemCategory.PLACEABLE, 99),

  // === MONSTER DROPS ===
  [ItemType.SLIME]: item(ItemType.SLIME, 'Slime', 'Gooey monster residue', ItemCategory.MONSTER_DROP, 99, { sellPrice: 5 }),
  [ItemType.BAT_WING]: item(ItemType.BAT_WING, 'Bat Wing', 'A leathery wing', ItemCategory.MONSTER_DROP, 99, { sellPrice: 15 }),
  [ItemType.BUG_MEAT]: item(ItemType.BUG_MEAT, 'Bug Meat', 'Gross but useful', ItemCategory.MONSTER_DROP, 99, { sellPrice: 8 }),
  [ItemType.BONE]: item(ItemType.BONE, 'Bone', 'Skeletal remains', ItemCategory.MONSTER_DROP, 99, { sellPrice: 25 }),
  [ItemType.VOID_ESSENCE]: item(ItemType.VOID_ESSENCE, 'Void Essence', 'Dark shadow energy', ItemCategory.MONSTER_DROP, 99, { sellPrice: 50 }),
  [ItemType.SOLAR_ESSENCE]: item(ItemType.SOLAR_ESSENCE, 'Solar Essence', 'Radiant energy', ItemCategory.MONSTER_DROP, 99, { sellPrice: 40 }),
  [ItemType.SQUID_INK]: item(ItemType.SQUID_INK, 'Squid Ink', 'Dark ink from squids', ItemCategory.MONSTER_DROP, 99, { sellPrice: 110 }),
  [ItemType.CRAB]: item(ItemType.CRAB, 'Crab', 'A small crustacean', ItemCategory.MONSTER_DROP, 99, { sellPrice: 100, foodEffects: { hunger: 20 } }),

  // === ADDITIONAL GEMS ===
  [ItemType.TOPAZ]: item(ItemType.TOPAZ, 'Topaz', 'A yellow gem', ItemCategory.ORE, 99, { sellPrice: 80 }),
  [ItemType.AQUAMARINE]: item(ItemType.AQUAMARINE, 'Aquamarine', 'A blue-green gem', ItemCategory.ORE, 99, { sellPrice: 180 }),
  [ItemType.JADE]: item(ItemType.JADE, 'Jade', 'A green gem', ItemCategory.ORE, 99, { sellPrice: 200 }),
  [ItemType.PRISMATIC_SHARD]: item(ItemType.PRISMATIC_SHARD, 'Prismatic Shard', 'An extremely rare gem', ItemCategory.ORE, 99, { sellPrice: 2000 }),
  [ItemType.OBSIDIAN]: item(ItemType.OBSIDIAN, 'Obsidian', 'Volcanic glass', ItemCategory.ORE, 99, { sellPrice: 200 }),

  // === ADDITIONAL ANIMAL PRODUCTS ===
  [ItemType.GOAT_CHEESE]: item(ItemType.GOAT_CHEESE, 'Goat Cheese', 'Made from goat milk', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 400, foodEffects: { hunger: 30 } }),
  [ItemType.VOID_EGG]: item(ItemType.VOID_EGG, 'Void Egg', 'A sinister egg', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 65 }),
  [ItemType.DINOSAUR_EGG]: item(ItemType.DINOSAUR_EGG, 'Dinosaur Egg', 'Ancient and rare', ItemCategory.ANIMAL_PRODUCT, 99, { sellPrice: 350 }),

  // === ADDITIONAL FORAGED/FOOD ===
  [ItemType.APPLE]: item(ItemType.APPLE, 'Apple', 'A crunchy fruit', ItemCategory.CONSUMABLE, 99, { sellPrice: 100, foodEffects: { hunger: 15, health: 5 } }),
  [ItemType.PURPLE_MUSHROOM]: item(ItemType.PURPLE_MUSHROOM, 'Purple Mushroom', 'A rare mushroom', ItemCategory.CONSUMABLE, 99, { sellPrice: 250, foodEffects: { hunger: 25 } }),
  [ItemType.PUMPKIN_SOUP]: item(ItemType.PUMPKIN_SOUP, 'Pumpkin Soup', 'Warm and filling', ItemCategory.CONSUMABLE, 99, { sellPrice: 300, foodEffects: { hunger: 50, health: 15, stamina: 20 } }),

  // === EQUIPMENT ===
  [ItemType.STRAW_HAT]: item(ItemType.STRAW_HAT, 'Straw Hat', 'A cute farm hat', ItemCategory.EQUIPMENT, 1, { sellPrice: 50 }),
};

export function getItemDefinition(itemType: ItemType): ItemDefinition {
  return ITEM_REGISTRY[itemType];
}

export function isStackable(itemType: ItemType): boolean {
  return ITEM_REGISTRY[itemType]?.stackable ?? false;
}

export function getMaxStack(itemType: ItemType): number {
  return ITEM_REGISTRY[itemType]?.maxStack ?? 1;
}

export function isPlaceableItem(itemType: ItemType): boolean {
  return ITEM_REGISTRY[itemType]?.category === ItemCategory.PLACEABLE;
}

export function isTool(itemType: ItemType): boolean {
  return ITEM_REGISTRY[itemType]?.category === ItemCategory.TOOL;
}

export function getItemsByCategory(category: ItemCategory): ItemDefinition[] {
  return Object.values(ITEM_REGISTRY).filter((item) => item.category === category);
}

export function isConsumable(itemType: ItemType): boolean {
  return ITEM_REGISTRY[itemType]?.category === ItemCategory.CONSUMABLE;
}

export function getFoodEffects(itemType: ItemType): FoodEffects | undefined {
  return ITEM_REGISTRY[itemType]?.foodEffects;
}

export function isSeed(itemType: ItemType): boolean {
  return ITEM_REGISTRY[itemType]?.category === ItemCategory.SEED;
}

export function isOre(itemType: ItemType): boolean {
  return ITEM_REGISTRY[itemType]?.category === ItemCategory.ORE;
}

export function getToolTier(itemType: ItemType): number {
  return ITEM_REGISTRY[itemType]?.toolTier ?? 0;
}

export function getSellPrice(itemType: ItemType): number {
  return ITEM_REGISTRY[itemType]?.sellPrice ?? 0;
}
