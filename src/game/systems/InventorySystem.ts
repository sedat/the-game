import Phaser from 'phaser';
import { ItemType, isStackable, getMaxStack } from '../data/ItemRegistry';

export interface InventorySlot {
  itemType: ItemType | null;
  count: number;
}

export interface InventoryConfig {
  slots: number;
  hotbarSlots: number;
}

const DEFAULT_CONFIG: InventoryConfig = {
  slots: 36,
  hotbarSlots: 9,
};

export class InventorySystem {
  private slots: InventorySlot[];
  private config: InventoryConfig;
  private selectedSlot: number = 0;
  public events: Phaser.Events.EventEmitter;

  constructor(_scene: Phaser.Scene, config?: Partial<InventoryConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.events = new Phaser.Events.EventEmitter();

    // Initialize empty slots
    this.slots = Array.from({ length: this.config.slots }, () => ({
      itemType: null,
      count: 0,
    }));
  }

  /**
   * Add items to inventory, stacking where possible
   * Returns the number of items that couldn't be added (overflow)
   */
  addItem(itemType: ItemType, count: number): { added: number; overflow: number } {
    let remaining = count;
    const maxStack = getMaxStack(itemType);
    const stackable = isStackable(itemType);

    // First, try to stack with existing items
    if (stackable) {
      for (let i = 0; i < this.slots.length && remaining > 0; i++) {
        const slot = this.slots[i]!;
        if (slot.itemType === itemType && slot.count < maxStack) {
          const canAdd = Math.min(remaining, maxStack - slot.count);
          slot.count += canAdd;
          remaining -= canAdd;
          this.events.emit('slot-updated', i, slot);
        }
      }
    }

    // Then, find empty slots for remaining items
    for (let i = 0; i < this.slots.length && remaining > 0; i++) {
      const slot = this.slots[i]!;
      if (slot.itemType === null) {
        const canAdd = stackable ? Math.min(remaining, maxStack) : 1;
        slot.itemType = itemType;
        slot.count = canAdd;
        remaining -= canAdd;
        this.events.emit('slot-updated', i, slot);
      }
    }

    const added = count - remaining;
    if (added > 0) {
      this.events.emit('inventory-changed');
    }

    return { added, overflow: remaining };
  }

  /**
   * Remove items from inventory
   * Returns true if successful, false if not enough items
   */
  removeItem(itemType: ItemType, count: number): boolean {
    if (!this.hasItem(itemType, count)) {
      return false;
    }

    let remaining = count;

    // Remove from slots, starting from the end (preserve hotbar items)
    for (let i = this.slots.length - 1; i >= 0 && remaining > 0; i--) {
      const slot = this.slots[i]!;
      if (slot.itemType === itemType) {
        const toRemove = Math.min(remaining, slot.count);
        slot.count -= toRemove;
        remaining -= toRemove;

        if (slot.count === 0) {
          slot.itemType = null;
        }
        this.events.emit('slot-updated', i, slot);
      }
    }

    this.events.emit('inventory-changed');
    return true;
  }

  /**
   * Check if inventory has at least count of itemType
   */
  hasItem(itemType: ItemType, count: number = 1): boolean {
    return this.getItemCount(itemType) >= count;
  }

  /**
   * Get total count of an item type across all slots
   */
  getItemCount(itemType: ItemType): number {
    return this.slots.reduce((total, slot) => {
      if (slot.itemType === itemType) {
        return total + slot.count;
      }
      return total;
    }, 0);
  }

  /**
   * Get a specific slot
   */
  getSlot(index: number): InventorySlot {
    if (index < 0 || index >= this.slots.length) {
      return { itemType: null, count: 0 };
    }
    const slot = this.slots[index];
    return slot ? { ...slot } : { itemType: null, count: 0 };
  }

  /**
   * Set a specific slot's contents
   */
  setSlot(index: number, itemType: ItemType | null, count: number): void {
    if (index < 0 || index >= this.slots.length) return;

    this.slots[index] = { itemType, count: itemType ? count : 0 };
    this.events.emit('slot-updated', index, this.slots[index]);
    this.events.emit('inventory-changed');
  }

  /**
   * Swap contents of two slots
   */
  swapSlots(from: number, to: number): void {
    if (from < 0 || from >= this.slots.length) return;
    if (to < 0 || to >= this.slots.length) return;

    const fromSlot = this.slots[from]!;
    const toSlot = this.slots[to]!;
    const temp: InventorySlot = { itemType: fromSlot.itemType, count: fromSlot.count };
    this.slots[from] = { itemType: toSlot.itemType, count: toSlot.count };
    this.slots[to] = temp;

    this.events.emit('slot-updated', from, this.slots[from]);
    this.events.emit('slot-updated', to, this.slots[to]);
    this.events.emit('inventory-changed');
  }

  /**
   * Get all hotbar slots
   */
  getHotbarSlots(): InventorySlot[] {
    return this.slots.slice(0, this.config.hotbarSlots).map((slot) => ({ ...slot }));
  }

  /**
   * Get currently selected hotbar slot index
   */
  getSelectedSlot(): number {
    return this.selectedSlot;
  }

  /**
   * Set selected hotbar slot
   */
  setSelectedSlot(index: number): void {
    if (index < 0 || index >= this.config.hotbarSlots) return;
    this.selectedSlot = index;
    this.events.emit('slot-selected', index);
  }

  /**
   * Get the item in the currently selected slot
   */
  getSelectedItem(): InventorySlot {
    return this.getSlot(this.selectedSlot);
  }

  /**
   * Get all slots
   */
  getAllSlots(): InventorySlot[] {
    return this.slots.map((slot) => ({ ...slot }));
  }

  /**
   * Get config
   */
  getConfig(): InventoryConfig {
    return { ...this.config };
  }

  /**
   * Find first slot with given item type
   */
  findSlotWithItem(itemType: ItemType): number {
    return this.slots.findIndex((slot) => slot.itemType === itemType);
  }

  /**
   * Check if inventory is full
   */
  isFull(): boolean {
    return this.slots.every((slot) => slot.itemType !== null);
  }

  /**
   * Get number of empty slots
   */
  getEmptySlotCount(): number {
    return this.slots.filter((slot) => slot.itemType === null).length;
  }

  /**
   * Clear all slots
   */
  clear(): void {
    this.slots = Array.from({ length: this.config.slots }, () => ({
      itemType: null,
      count: 0,
    }));
    this.events.emit('inventory-changed');
  }

  /**
   * Serialize inventory for saving
   */
  toJSON(): object {
    return {
      slots: this.slots,
      selectedSlot: this.selectedSlot,
    };
  }

  /**
   * Load inventory from saved data
   */
  fromJSON(data: { slots: InventorySlot[]; selectedSlot: number }): void {
    if (data.slots && Array.isArray(data.slots)) {
      this.slots = data.slots.map((slot) => ({
        itemType: slot.itemType,
        count: slot.count,
      }));
    }
    if (typeof data.selectedSlot === 'number') {
      this.selectedSlot = data.selectedSlot;
    }
    this.events.emit('inventory-changed');
  }
}
