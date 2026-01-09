import Phaser from 'phaser';
import { ItemType } from '../data/ItemRegistry';
import { RecipeDefinition, getRecipe, getAllRecipes } from '../data/CraftingRegistry';
import type { InventorySystem } from './InventorySystem';

// Building system interface for optional station checking
interface BuildingSystemLike {
  isNearStation(stationType: ItemType, radius: number): boolean;
}

interface CraftingAction {
  recipe: RecipeDefinition;
  startTime: number;
  elapsed: number;
}

export class CraftingSystem {
  private inventory: InventorySystem;
  private buildingSystem: BuildingSystemLike | null = null;
  private activeCrafting: CraftingAction | null = null;

  public events: Phaser.Events.EventEmitter;

  constructor(_scene: Phaser.Scene, inventory: InventorySystem) {
    this.inventory = inventory;
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Set reference to building system (for checking nearby stations)
   */
  setBuildingSystem(buildingSystem: BuildingSystemLike): void {
    this.buildingSystem = buildingSystem;
  }

  /**
   * Check if near a workbench
   */
  isNearWorkbench(): boolean {
    if (!this.buildingSystem) return false;
    return this.buildingSystem.isNearStation(ItemType.WORKBENCH, 1);
  }

  /**
   * Check if near a furnace
   */
  isNearFurnace(): boolean {
    if (!this.buildingSystem) return false;
    return this.buildingSystem.isNearStation(ItemType.FURNACE, 1);
  }

  /**
   * Check if the player has all ingredients for a recipe
   */
  canCraft(recipeId: string): boolean {
    const recipe = getRecipe(recipeId);
    if (!recipe) return false;

    for (const ingredient of recipe.ingredients) {
      if (!this.inventory.hasItem(ingredient.itemType, ingredient.count)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get all recipes that can be crafted with current inventory
   */
  getAvailableRecipes(): RecipeDefinition[] {
    return getAllRecipes().filter((recipe) => this.canCraft(recipe.id));
  }

  /**
   * Get all recipes (for display purposes)
   */
  getAllRecipes(): RecipeDefinition[] {
    return getAllRecipes();
  }

  /**
   * Start crafting a recipe
   */
  startCraft(recipeId: string): boolean {
    if (this.activeCrafting) return false;

    const recipe = getRecipe(recipeId);
    if (!recipe) return false;

    if (!this.canCraft(recipeId)) return false;

    // Remove ingredients from inventory
    for (const ingredient of recipe.ingredients) {
      if (!this.inventory.removeItem(ingredient.itemType, ingredient.count)) {
        // Rollback if something goes wrong
        return false;
      }
    }

    this.activeCrafting = {
      recipe,
      startTime: Date.now(),
      elapsed: 0,
    };

    this.events.emit('craft-started', { recipe });

    return true;
  }

  /**
   * Cancel current crafting and refund ingredients
   */
  cancelCraft(): void {
    if (!this.activeCrafting) return;

    // Refund ingredients
    for (const ingredient of this.activeCrafting.recipe.ingredients) {
      this.inventory.addItem(ingredient.itemType, ingredient.count);
    }

    this.events.emit('craft-cancelled', { recipe: this.activeCrafting.recipe });

    this.activeCrafting = null;
  }

  /**
   * Complete the current crafting action
   */
  private completeCraft(): void {
    if (!this.activeCrafting) return;

    const recipe = this.activeCrafting.recipe;

    // Add output to inventory
    const result = this.inventory.addItem(recipe.output.itemType, recipe.output.count);

    if (result.overflow > 0) {
      // Inventory full - items lost (could drop on ground in future)
      console.warn(`Crafting overflow: ${result.overflow} ${recipe.output.itemType} lost`);
    }

    this.events.emit('craft-complete', {
      recipe,
      output: recipe.output,
    });

    this.activeCrafting = null;
  }

  /**
   * Update crafting progress
   */
  update(delta: number): void {
    if (!this.activeCrafting) return;

    this.activeCrafting.elapsed += delta;

    const progress = Math.min(1, this.activeCrafting.elapsed / this.activeCrafting.recipe.craftTime);

    this.events.emit('craft-progress', {
      recipe: this.activeCrafting.recipe,
      progress,
      elapsed: this.activeCrafting.elapsed,
      total: this.activeCrafting.recipe.craftTime,
    });

    if (this.activeCrafting.elapsed >= this.activeCrafting.recipe.craftTime) {
      this.completeCraft();
    }
  }

  /**
   * Check if currently crafting
   */
  isCrafting(): boolean {
    return this.activeCrafting !== null;
  }

  /**
   * Get current craft progress (0-1)
   */
  getCraftProgress(): number {
    if (!this.activeCrafting) return 0;
    return Math.min(1, this.activeCrafting.elapsed / this.activeCrafting.recipe.craftTime);
  }

  /**
   * Get currently crafting recipe
   */
  getCurrentRecipe(): RecipeDefinition | null {
    return this.activeCrafting?.recipe || null;
  }

  /**
   * Instant craft (for testing or special cases)
   */
  instantCraft(recipeId: string): boolean {
    const recipe = getRecipe(recipeId);
    if (!recipe) return false;

    if (!this.canCraft(recipeId)) return false;

    // Remove ingredients
    for (const ingredient of recipe.ingredients) {
      this.inventory.removeItem(ingredient.itemType, ingredient.count);
    }

    // Add output
    this.inventory.addItem(recipe.output.itemType, recipe.output.count);

    this.events.emit('craft-complete', {
      recipe,
      output: recipe.output,
    });

    return true;
  }

  /**
   * Get ingredient display info for a recipe
   */
  getIngredientStatus(recipeId: string): { itemType: ItemType; required: number; available: number; hasEnough: boolean }[] {
    const recipe = getRecipe(recipeId);
    if (!recipe) return [];

    return recipe.ingredients.map((ingredient) => {
      const available = this.inventory.getItemCount(ingredient.itemType);
      return {
        itemType: ingredient.itemType,
        required: ingredient.count,
        available,
        hasEnough: available >= ingredient.count,
      };
    });
  }
}
