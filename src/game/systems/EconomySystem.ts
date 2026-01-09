import Phaser from 'phaser';
import { ItemType } from '../data/ItemRegistry';
import { Season } from '../data/SeasonRegistry';

export interface ShopItem {
  itemType: ItemType;
  price: number;
  season?: Season; // If set, only available in this season
}

// Seed prices for the shop
export const SHOP_INVENTORY: ShopItem[] = [
  // Spring seeds
  { itemType: ItemType.PARSNIP_SEEDS, price: 20, season: Season.SPRING },
  { itemType: ItemType.POTATO_SEEDS, price: 50, season: Season.SPRING },
  { itemType: ItemType.CAULIFLOWER_SEEDS, price: 80, season: Season.SPRING },

  // Summer seeds
  { itemType: ItemType.MELON_SEEDS, price: 80, season: Season.SUMMER },
  { itemType: ItemType.TOMATO_SEEDS, price: 50, season: Season.SUMMER },
  { itemType: ItemType.CORN_SEEDS, price: 150, season: Season.SUMMER },

  // Fall seeds
  { itemType: ItemType.PUMPKIN_SEEDS, price: 100, season: Season.FALL },
  { itemType: ItemType.EGGPLANT_SEEDS, price: 20, season: Season.FALL },
  { itemType: ItemType.CRANBERRY_SEEDS, price: 240, season: Season.FALL },
];

// Sell prices for crops
export const SELL_PRICES: Partial<Record<ItemType, number>> = {
  // Crops
  [ItemType.PARSNIP]: 35,
  [ItemType.POTATO]: 80,
  [ItemType.CAULIFLOWER]: 175,
  [ItemType.MELON]: 250,
  [ItemType.TOMATO]: 60,
  [ItemType.CORN]: 50,
  [ItemType.PUMPKIN]: 320,
  [ItemType.EGGPLANT]: 60,
  [ItemType.CRANBERRY]: 75,

  // Resources
  [ItemType.WOOD]: 2,
  [ItemType.STONE]: 2,
  [ItemType.FIBER]: 1,
  [ItemType.BERRY]: 10,
};

export interface ShippingBinItem {
  itemType: ItemType;
  quantity: number;
}

export class EconomySystem {
  private gold: number = 500; // Starting gold
  private shippingBin: ShippingBinItem[] = [];

  public events: Phaser.Events.EventEmitter;

  constructor() {
    this.events = new Phaser.Events.EventEmitter();
  }

  getGold(): number {
    return this.gold;
  }

  addGold(amount: number): void {
    this.gold += amount;
    this.events.emit('gold-changed', { gold: this.gold, change: amount });
  }

  spendGold(amount: number): boolean {
    if (this.gold < amount) return false;
    this.gold -= amount;
    this.events.emit('gold-changed', { gold: this.gold, change: -amount });
    return true;
  }

  canAfford(amount: number): boolean {
    return this.gold >= amount;
  }

  // Shop functionality
  getAvailableSeeds(currentSeason: Season): ShopItem[] {
    return SHOP_INVENTORY.filter(item =>
      !item.season || item.season === currentSeason
    );
  }

  buyItem(itemType: ItemType, quantity: number = 1): { success: boolean; cost: number } {
    const shopItem = SHOP_INVENTORY.find(item => item.itemType === itemType);
    if (!shopItem) return { success: false, cost: 0 };

    const totalCost = shopItem.price * quantity;
    if (!this.canAfford(totalCost)) return { success: false, cost: totalCost };

    this.spendGold(totalCost);
    this.events.emit('item-purchased', { itemType, quantity, cost: totalCost });
    return { success: true, cost: totalCost };
  }

  // Shipping functionality
  addToShippingBin(itemType: ItemType, quantity: number = 1): boolean {
    const sellPrice = SELL_PRICES[itemType];
    if (sellPrice === undefined) return false; // Can't sell this item

    // Check if already in bin
    const existing = this.shippingBin.find(item => item.itemType === itemType);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.shippingBin.push({ itemType, quantity });
    }

    this.events.emit('item-shipped', { itemType, quantity });
    return true;
  }

  getShippingBinContents(): ShippingBinItem[] {
    return [...this.shippingBin];
  }

  getShippingBinValue(): number {
    return this.shippingBin.reduce((total, item) => {
      const price = SELL_PRICES[item.itemType] ?? 0;
      return total + (price * item.quantity);
    }, 0);
  }

  // Called when player sleeps - sells all items in shipping bin
  processShippingBin(): number {
    const totalValue = this.getShippingBinValue();

    if (totalValue > 0) {
      this.addGold(totalValue);
      this.events.emit('shipping-processed', {
        items: [...this.shippingBin],
        totalValue
      });
    }

    this.shippingBin = [];
    return totalValue;
  }

  // Serialization
  toJSON(): { gold: number; shippingBin: ShippingBinItem[] } {
    return {
      gold: this.gold,
      shippingBin: this.shippingBin,
    };
  }

  fromJSON(data: { gold: number; shippingBin?: ShippingBinItem[] }): void {
    this.gold = data.gold;
    this.shippingBin = data.shippingBin ?? [];
    this.events.emit('gold-changed', { gold: this.gold, change: 0 });
  }
}
