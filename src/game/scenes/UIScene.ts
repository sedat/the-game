import Phaser from 'phaser';
import type { ResourceType } from '../data/TileRegistry';
import { ItemType, ItemCategory, getItemDefinition, isTool } from '../data/ItemRegistry';
import { RecipeDefinition, getHandCraftableRecipes } from '../data/CraftingRegistry';
import type { InventorySystem } from '../systems/InventorySystem';
import type { CraftingSystem } from '../systems/CraftingSystem';
import type { EconomySystem, ShopItem } from '../systems/EconomySystem';
import { MultiplayerUI } from '../ui/MultiplayerUI';
import { ConnectionStatus, PlayerState } from '../multiplayer/types';

interface PlayerStats {
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  hunger: number;
  maxHunger: number;
  coins: number;
}

export class UIScene extends Phaser.Scene {
  private healthBar!: Phaser.GameObjects.Graphics;
  private staminaBar!: Phaser.GameObjects.Graphics;
  private hungerBar!: Phaser.GameObjects.Graphics;
  private hotbarSlots: Phaser.GameObjects.Image[] = [];
  private hotbarItems: Phaser.GameObjects.Graphics[] = [];
  private hotbarCounts: Phaser.GameObjects.Text[] = [];
  private selectedSlot: number = 0;
  private selectionHighlight!: Phaser.GameObjects.Image;

  private coinText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private dayText!: Phaser.GameObjects.Text;
  private seasonText!: Phaser.GameObjects.Text;

  private minimapGraphics!: Phaser.GameObjects.Graphics;
  private playerDot!: Phaser.GameObjects.Graphics;

  private tooltipContainer!: Phaser.GameObjects.Container;
  private tooltipBg!: Phaser.GameObjects.Graphics;
  private tooltipText!: Phaser.GameObjects.Text;

  // Death UI
  private deathOverlay!: Phaser.GameObjects.Graphics;
  private deathText!: Phaser.GameObjects.Text;

  // Crafting UI
  private craftingContainer!: Phaser.GameObjects.Container;
  private craftingBg!: Phaser.GameObjects.Graphics;
  private craftingTitle!: Phaser.GameObjects.Text;
  private recipeItems: Phaser.GameObjects.Container[] = [];
  private craftingProgressBar!: Phaser.GameObjects.Graphics;
  private craftingProgressBg!: Phaser.GameObjects.Graphics;
  private selectedRecipeIndex: number = 0;
  private craftingSystem: CraftingSystem | null = null;
  private economySystem: EconomySystem | null = null;
  private isCraftingPanelOpen: boolean = false;
  private isHandCraftingMode: boolean = false;
  private currentRecipes: RecipeDefinition[] = [];
  private recipeScrollOffset: number = 0;
  private recipeListContainer!: Phaser.GameObjects.Container;
  private recipeListMask!: Phaser.GameObjects.Graphics;
  private readonly VISIBLE_RECIPES = 4;
  private readonly RECIPE_ITEM_HEIGHT = 44;
  private readonly RECIPE_LIST_START_Y = 64;
  private readonly RECIPE_LIST_HEIGHT = 176; // 4 items * 44px

  private stats: PlayerStats = {
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    hunger: 100,
    maxHunger: 100,
    coins: 0,
  };

  private inventorySystem: InventorySystem | null = null;
  private gameTime: number = 6 * 60; // Start at 6:00 AM (minutes since midnight)
  private day: number = 1;

  // Multiplayer UI
  private multiplayerUI: MultiplayerUI | null = null;

  // Shop UI
  private shopContainer!: Phaser.GameObjects.Container;
  private shopBg!: Phaser.GameObjects.Graphics;
  private shopTitle!: Phaser.GameObjects.Text;
  private shopItems: Phaser.GameObjects.Container[] = [];
  private currentShopItems: ShopItem[] = [];
  private selectedShopIndex: number = 0;
  private isShopOpen: boolean = false;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    this.createHealthStaminaBars();
    this.createHotbar();
    this.createCoinDisplay();
    this.createTimeDisplay();
    this.createMinimap();
    this.createTooltip();
    this.createDeathUI();
    this.createCraftingUI();
    this.createShopUI();
    this.setupInputs();

    // Listen for game events
    const gameScene = this.scene.get('FarmScene') as Phaser.Scene & {
      getInventorySystem: () => InventorySystem;
      getCraftingSystem: () => CraftingSystem;
      getEconomySystem: () => EconomySystem;
    };
    gameScene.events.on('player-moved', this.updateMinimap, this);
    gameScene.events.on('resource-collected', this.onResourceCollected, this);
    gameScene.events.on('survival-stats-update', this.onSurvivalStatsUpdate, this);
    gameScene.events.on('time-update', this.onTimeUpdate, this);
    gameScene.events.on('new-day', this.onNewDay, this);
    gameScene.events.on('inventory-changed', this.onInventoryChanged, this);
    gameScene.events.on('hunger-warning', this.onHungerWarning, this);
    gameScene.events.on('stamina-warning', this.onStaminaWarning, this);
    gameScene.events.on('starving', this.onStarving, this);
    gameScene.events.on('gold-changed', this.onGoldChanged, this);
    gameScene.events.on('open-shop', this.onOpenShop, this);

    // Combat events
    gameScene.events.on('player-damaged', this.onPlayerDamaged, this);
    gameScene.events.on('player-died', this.onPlayerDied, this);
    gameScene.events.on('player-respawned', this.onPlayerRespawned, this);

    // Get inventory and crafting system references (delayed to ensure GameScene has created them)
    this.time.delayedCall(100, () => {
      this.inventorySystem = gameScene.getInventorySystem();
      this.craftingSystem = gameScene.getCraftingSystem();
      this.economySystem = gameScene.getEconomySystem();

      if (this.inventorySystem) {
        this.inventorySystem.events.on('slot-selected', this.onSlotSelected, this);
        this.inventorySystem.events.on('inventory-changed', () => this.updateCraftingRecipes(), this);
        this.refreshHotbar();
      }

      if (this.craftingSystem) {
        this.craftingSystem.events.on('craft-progress', this.onCraftProgress, this);
        this.craftingSystem.events.on('craft-complete', this.onCraftComplete, this);
      }

      // Initialize gold display from economy system
      if (this.economySystem) {
        this.coinText.setText(String(this.economySystem.getGold()));
      }
    });

    // Listen for crafting panel toggle from GameScene
    gameScene.events.on('toggle-crafting-ui', this.toggleCraftingPanel, this);
    gameScene.events.on('open-hand-crafting-ui', this.openHandCraftingPanel, this);
    gameScene.events.on('close-crafting-ui', this.closeCraftingPanel, this);

    // Multiplayer events
    gameScene.events.on('multiplayer-player-joined', this.onMultiplayerPlayerJoined, this);
    gameScene.events.on('multiplayer-player-left', this.onMultiplayerPlayerLeft, this);
    gameScene.events.on('multiplayer-connection-changed', this.onMultiplayerConnectionChanged, this);

    // Check if multiplayer is active and create UI
    this.time.delayedCall(200, () => {
      this.initializeMultiplayerUI();
    });
  }

  private onInventoryChanged(_inventory: InventorySystem): void {
    this.refreshHotbar();
  }

  private onSlotSelected(index: number): void {
    this.selectedSlot = index;
    this.updateSelectionHighlight();
    this.emitToolChanged();
  }

  private onTimeUpdate(timeState: { gameTime: number; day: number }): void {
    this.gameTime = timeState.gameTime;
    // Update time display is handled in update()
  }

  private onNewDay(data: { day: number; season?: string; dayOfSeason?: number }): void {
    this.day = data.day;

    // Update day text to show day of season
    const dayOfSeason = data.dayOfSeason ?? this.day;
    this.dayText.setText(`Day ${dayOfSeason}`);

    // Update season text if provided
    if (data.season) {
      const seasonName = data.season.charAt(0).toUpperCase() + data.season.slice(1);
      this.seasonText.setText(seasonName);

      // Update season color
      const seasonColors: Record<string, string> = {
        spring: '#90ee90', // Light green
        summer: '#ffd700', // Gold
        fall: '#ffa500',   // Orange
        winter: '#add8e6', // Light blue
      };
      this.seasonText.setColor(seasonColors[data.season] ?? '#ffffff');
    }
  }

  private onPlayerDamaged(data: { damage: number; newHealth: number; maxHealth: number }): void {
    this.stats.health = data.newHealth;
    this.stats.maxHealth = data.maxHealth;
    this.updateHealthBar();

    // Flash health bar red
    this.flashHealthBar();
  }

  private onPlayerDied(data?: { cause?: string }): void {
    this.showDeathScreen(data?.cause);
  }

  private onPlayerRespawned(): void {
    this.stats.health = this.stats.maxHealth;
    this.updateHealthBar();
    this.hideDeathScreen();
  }

  private flashHealthBar(): void {
    // Quick flash effect on health bar
    this.tweens.add({
      targets: this.healthBar,
      alpha: 0.5,
      duration: 100,
      yoyo: true,
      repeat: 2,
    });
  }

  private createDeathUI(): void {
    // Death overlay (hidden by default)
    this.deathOverlay = this.add.graphics();
    this.deathOverlay.fillStyle(0x000000, 0.7);
    this.deathOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
    this.deathOverlay.setDepth(2000);
    this.deathOverlay.setVisible(false);

    // Death text
    this.deathText = this.add.text(this.scale.width / 2, this.scale.height / 2, 'You Died', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '24px',
      color: '#ef4444',
    });
    this.deathText.setOrigin(0.5);
    this.deathText.setDepth(2001);
    this.deathText.setVisible(false);
  }

  private showDeathScreen(cause?: string): void {
    // Kill any existing tweens
    this.tweens.killTweensOf(this.deathOverlay);
    this.tweens.killTweensOf(this.deathText);

    // Update death message based on cause
    const message = cause === 'starved' ? 'You Starved' : 'You Died';
    this.deathText.setText(message);

    this.deathOverlay.setVisible(true);
    this.deathText.setVisible(true);
    this.deathOverlay.setAlpha(1);
    this.deathText.setAlpha(1);
  }

  private hideDeathScreen(): void {
    // Kill any existing tweens
    this.tweens.killTweensOf(this.deathOverlay);
    this.tweens.killTweensOf(this.deathText);

    this.deathOverlay.setVisible(false);
    this.deathText.setVisible(false);
    this.deathOverlay.setAlpha(0);
    this.deathText.setAlpha(0);
  }

  // Multiplayer UI methods
  private initializeMultiplayerUI(): void {
    const gameScene = this.scene.get('FarmScene') as Phaser.Scene & {
      isMultiplayerActive: () => boolean;
      getRoomId: () => string | null;
      getMapSeed: () => string;
      getMultiplayerManager: () => { getLocalPlayerId: () => string; getLocalPlayerColor: () => number } | null;
    };

    const roomId = gameScene.getRoomId();
    const seed = gameScene.getMapSeed();

    // Create UI if there's a room ID (even if not connected yet)
    if (roomId) {
      this.multiplayerUI = new MultiplayerUI(this, roomId, seed);

      // Add local player indicator
      const mpManager = gameScene.getMultiplayerManager();
      if (mpManager) {
        const playerId = mpManager.getLocalPlayerId();
        const playerColor = mpManager.getLocalPlayerColor();
        this.multiplayerUI.setLocalPlayer(`Player ${playerId.substring(0, 4)}`, playerColor);
      }

      // Set initial status as connecting
      this.multiplayerUI.updateConnectionStatus(ConnectionStatus.CONNECTING);
    }
  }

  private onMultiplayerPlayerJoined(state: PlayerState): void {
    if (this.multiplayerUI) {
      this.multiplayerUI.addPlayer(state);
    }

    // Show notification
    this.showNotification(`${state.name} joined`);
  }

  private onMultiplayerPlayerLeft(data: { playerId: string; playerName: string }): void {
    if (this.multiplayerUI) {
      this.multiplayerUI.removePlayer(data.playerId);
    }

    // Show notification
    this.showNotification(`${data.playerName} left`);
  }

  private onMultiplayerConnectionChanged(status: ConnectionStatus): void {
    if (this.multiplayerUI) {
      this.multiplayerUI.updateConnectionStatus(status);
    }
  }

  private showNotification(message: string): void {
    const notification = this.add.text(this.scale.width / 2, 50, message, {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#ffffff',
      backgroundColor: '#1e293b',
      padding: { x: 12, y: 6 },
    });
    notification.setOrigin(0.5);
    notification.setDepth(1001);
    notification.setAlpha(0);

    this.tweens.add({
      targets: notification,
      alpha: 1,
      duration: 200,
      onComplete: () => {
        this.tweens.add({
          targets: notification,
          alpha: 0,
          delay: 2000,
          duration: 500,
          onComplete: () => notification.destroy(),
        });
      },
    });
  }

  private createCraftingUI(): void {
    const panelWidth = 280;
    const panelHeight = 320;
    const x = (this.scale.width - panelWidth) / 2;
    const y = (this.scale.height - panelHeight) / 2 - 30;

    // Container for all crafting UI elements
    this.craftingContainer = this.add.container(x, y);
    this.craftingContainer.setDepth(1500);
    this.craftingContainer.setVisible(false);

    // Background panel
    this.craftingBg = this.add.graphics();
    this.craftingBg.fillStyle(0x1e293b, 0.95);
    this.craftingBg.fillRoundedRect(0, 0, panelWidth, panelHeight, 8);
    this.craftingBg.lineStyle(2, 0x475569, 1);
    this.craftingBg.strokeRoundedRect(0, 0, panelWidth, panelHeight, 8);
    this.craftingContainer.add(this.craftingBg);

    // Title
    this.craftingTitle = this.add.text(panelWidth / 2, 16, 'Workbench', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#f1f5f9',
      fontStyle: 'bold',
    });
    this.craftingTitle.setOrigin(0.5, 0);
    this.craftingContainer.add(this.craftingTitle);

    // Subtitle / instructions
    const subtitle = this.add.text(panelWidth / 2, 36, 'W/S to select, E to craft', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#64748b',
    });
    subtitle.setOrigin(0.5, 0);
    this.craftingContainer.add(subtitle);

    // Divider line
    const divider = this.add.graphics();
    divider.lineStyle(1, 0x475569, 1);
    divider.lineBetween(10, 54, panelWidth - 10, 54);
    this.craftingContainer.add(divider);

    // Recipe list container (for scrolling)
    this.recipeListContainer = this.add.container(0, 0);
    this.craftingContainer.add(this.recipeListContainer);

    // Create mask for recipe list (invisible - only used for masking)
    this.recipeListMask = this.add.graphics();
    this.recipeListMask.fillStyle(0xffffff);
    this.recipeListMask.fillRect(
      x + 10,
      y + this.RECIPE_LIST_START_Y,
      panelWidth - 20,
      this.RECIPE_LIST_HEIGHT
    );
    this.recipeListMask.setVisible(false);
    const mask = this.recipeListMask.createGeometryMask();
    this.recipeListContainer.setMask(mask);

    // Scroll indicator (shows when more items available)
    const scrollHint = this.add.text(panelWidth / 2, this.RECIPE_LIST_START_Y + this.RECIPE_LIST_HEIGHT + 4, '', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#64748b',
    });
    scrollHint.setOrigin(0.5, 0);
    scrollHint.setName('scrollHint');
    this.craftingContainer.add(scrollHint);

    // Progress bar background
    this.craftingProgressBg = this.add.graphics();
    this.craftingProgressBg.fillStyle(0x334155, 1);
    this.craftingProgressBg.fillRoundedRect(20, panelHeight - 40, panelWidth - 40, 20, 4);
    this.craftingContainer.add(this.craftingProgressBg);

    // Progress bar fill
    this.craftingProgressBar = this.add.graphics();
    this.craftingContainer.add(this.craftingProgressBar);
  }

  private toggleCraftingPanel(): void {
    if (this.isCraftingPanelOpen) {
      this.closeCraftingPanel();
    } else {
      this.openCraftingPanel(false);
    }
  }

  private openHandCraftingPanel(): void {
    if (this.isCraftingPanelOpen) {
      this.closeCraftingPanel();
    } else {
      this.openCraftingPanel(true);
    }
  }

  private openCraftingPanel(handCrafting: boolean = false): void {
    this.isCraftingPanelOpen = true;
    this.isHandCraftingMode = handCrafting;
    this.craftingContainer.setVisible(true);
    this.selectedRecipeIndex = 0;
    this.recipeScrollOffset = 0;

    // Update title based on mode
    this.craftingTitle.setText(handCrafting ? 'Hand Crafting' : 'Workbench');

    this.updateCraftingRecipes();

    // Animate panel opening
    this.craftingContainer.setAlpha(0);
    this.craftingContainer.setScale(0.9);
    this.tweens.add({
      targets: this.craftingContainer,
      alpha: 1,
      scale: 1,
      duration: 150,
      ease: 'Back.easeOut',
    });
  }

  private closeCraftingPanel(): void {
    this.isCraftingPanelOpen = false;

    // Animate panel closing
    this.tweens.add({
      targets: this.craftingContainer,
      alpha: 0,
      scale: 0.9,
      duration: 100,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.craftingContainer.setVisible(false);
      },
    });

    // Cancel any active crafting
    if (this.craftingSystem?.isCrafting()) {
      this.craftingSystem.cancelCraft();
    }
  }

  private updateCraftingRecipes(): void {
    if (!this.craftingSystem || !this.isCraftingPanelOpen) return;

    // Get recipes based on mode
    if (this.isHandCraftingMode) {
      this.currentRecipes = getHandCraftableRecipes();
    } else {
      this.currentRecipes = this.craftingSystem.getAllRecipes();
    }

    // Clear existing recipe items
    this.recipeItems.forEach((item) => item.destroy());
    this.recipeItems = [];

    // Create recipe list
    const panelWidth = 280;

    this.currentRecipes.forEach((recipe, index) => {
      const y = this.RECIPE_LIST_START_Y + index * this.RECIPE_ITEM_HEIGHT - this.recipeScrollOffset;
      const recipeContainer = this.createRecipeItem(recipe, index, y, panelWidth);
      this.recipeListContainer.add(recipeContainer);
      this.recipeItems.push(recipeContainer);
    });

    this.updateScrollHint();
    this.updateRecipeSelection();
  }

  private updateScrollHint(): void {
    const scrollHint = this.craftingContainer.getByName('scrollHint') as Phaser.GameObjects.Text;
    if (!scrollHint) return;

    const totalRecipes = this.currentRecipes.length;
    if (totalRecipes > this.VISIBLE_RECIPES) {
      const currentStart = Math.floor(this.recipeScrollOffset / this.RECIPE_ITEM_HEIGHT) + 1;
      const currentEnd = Math.min(currentStart + this.VISIBLE_RECIPES - 1, totalRecipes);
      scrollHint.setText(`${currentStart}-${currentEnd} of ${totalRecipes}`);
    } else {
      scrollHint.setText('');
    }
  }

  private createRecipeItem(recipe: RecipeDefinition, index: number, y: number, panelWidth: number): Phaser.GameObjects.Container {
    const container = this.add.container(0, y);
    const canCraft = this.craftingSystem?.canCraft(recipe.id) ?? false;
    const isSelected = index === this.selectedRecipeIndex;

    // Background
    const bg = this.add.graphics();
    if (isSelected) {
      bg.fillStyle(0x3b82f6, 0.3);
      bg.fillRoundedRect(10, 0, panelWidth - 20, 40, 4);
      bg.lineStyle(1, 0x3b82f6, 1);
      bg.strokeRoundedRect(10, 0, panelWidth - 20, 40, 4);
    } else {
      bg.fillStyle(0x334155, 0.5);
      bg.fillRoundedRect(10, 0, panelWidth - 20, 40, 4);
    }
    container.add(bg);

    // Output item icon
    const iconGraphics = this.add.graphics();
    iconGraphics.setPosition(32, 20);
    this.drawItemIconSmall(iconGraphics, recipe.output.itemType, canCraft ? 1 : 0.4);
    container.add(iconGraphics);

    // Recipe name
    const nameColor = canCraft ? '#f1f5f9' : '#64748b';
    const name = this.add.text(54, 6, getItemDefinition(recipe.output.itemType)?.name || recipe.id, {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: nameColor,
      fontStyle: 'bold',
    });
    container.add(name);

    // Ingredients
    const ingredientText = recipe.ingredients
      .map((ing) => {
        const available = this.inventorySystem?.getItemCount(ing.itemType) ?? 0;
        return `${getItemDefinition(ing.itemType)?.name || ing.itemType}: ${available}/${ing.count}`;
      })
      .join('  ');

    const ingredients = this.add.text(54, 22, ingredientText, {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#94a3b8',
    });
    container.add(ingredients);

    // Output count (if > 1)
    if (recipe.output.count > 1) {
      const countText = this.add.text(44, 28, `x${recipe.output.count}`, {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#fbbf24',
      });
      container.add(countText);
    }

    return container;
  }

  private drawItemIconSmall(g: Phaser.GameObjects.Graphics, itemType: ItemType, alpha: number = 1): void {
    g.setAlpha(alpha);
    const def = getItemDefinition(itemType);
    if (!def) return;

    if (def.category === ItemCategory.TOOL) {
      this.drawToolIcon(g, itemType);
    } else if (def.category === ItemCategory.PLACEABLE) {
      this.drawBuildingIcon(g, itemType);
    } else {
      this.drawResourceIcon(g, itemType);
    }
    g.setScale(0.8);
  }

  private updateRecipeSelection(): void {
    // Rebuild recipes with new selection
    if (!this.isCraftingPanelOpen) return;

    const panelWidth = 280;

    this.recipeItems.forEach((item) => {
      item.destroy();
    });
    this.recipeItems = [];

    this.currentRecipes.forEach((recipe, index) => {
      const y = this.RECIPE_LIST_START_Y + index * this.RECIPE_ITEM_HEIGHT - this.recipeScrollOffset;
      const recipeContainer = this.createRecipeItem(recipe, index, y, panelWidth);
      this.recipeListContainer.add(recipeContainer);
      this.recipeItems.push(recipeContainer);
    });

    this.updateScrollHint();
  }

  private ensureSelectionVisible(): void {
    const selectedY = this.selectedRecipeIndex * this.RECIPE_ITEM_HEIGHT;
    const visibleStart = this.recipeScrollOffset;
    const visibleEnd = this.recipeScrollOffset + this.RECIPE_LIST_HEIGHT - this.RECIPE_ITEM_HEIGHT;

    if (selectedY < visibleStart) {
      // Scroll up to show selection
      this.recipeScrollOffset = selectedY;
    } else if (selectedY > visibleEnd) {
      // Scroll down to show selection
      this.recipeScrollOffset = selectedY - this.RECIPE_LIST_HEIGHT + this.RECIPE_ITEM_HEIGHT;
    }

    // Clamp scroll offset
    const maxScroll = Math.max(0, (this.currentRecipes.length - this.VISIBLE_RECIPES) * this.RECIPE_ITEM_HEIGHT);
    this.recipeScrollOffset = Math.max(0, Math.min(this.recipeScrollOffset, maxScroll));
  }

  private selectPreviousRecipe(): void {
    if (this.currentRecipes.length === 0) return;
    this.selectedRecipeIndex = (this.selectedRecipeIndex - 1 + this.currentRecipes.length) % this.currentRecipes.length;
    this.ensureSelectionVisible();
    this.updateRecipeSelection();
  }

  private selectNextRecipe(): void {
    if (this.currentRecipes.length === 0) return;
    this.selectedRecipeIndex = (this.selectedRecipeIndex + 1) % this.currentRecipes.length;
    this.ensureSelectionVisible();
    this.updateRecipeSelection();
  }

  private craftSelectedRecipe(): void {
    if (!this.craftingSystem || this.currentRecipes.length === 0) return;

    const recipe = this.currentRecipes[this.selectedRecipeIndex];
    if (recipe && this.craftingSystem.canCraft(recipe.id)) {
      this.craftingSystem.startCraft(recipe.id);
    }
  }

  private onCraftProgress(data: { progress: number }): void {
    this.updateCraftingProgressBar(data.progress);
  }

  private onCraftComplete(): void {
    this.updateCraftingProgressBar(0);
    this.updateCraftingRecipes();
    this.refreshHotbar();
  }

  private updateCraftingProgressBar(progress: number): void {
    const panelWidth = 280;
    const barWidth = panelWidth - 40;
    const panelHeight = 320;

    this.craftingProgressBar.clear();
    if (progress > 0) {
      this.craftingProgressBar.fillStyle(0x22c55e, 1);
      this.craftingProgressBar.fillRoundedRect(20, panelHeight - 40, barWidth * progress, 20, 4);
    }
  }

  public isCraftingOpen(): boolean {
    return this.isCraftingPanelOpen;
  }

  // ========== SHOP UI ==========

  private createShopUI(): void {
    const panelWidth = 260;
    const panelHeight = 280;
    const x = (this.scale.width - panelWidth) / 2;
    const y = (this.scale.height - panelHeight) / 2 - 30;

    // Container for all shop UI elements
    this.shopContainer = this.add.container(x, y);
    this.shopContainer.setDepth(1500);
    this.shopContainer.setVisible(false);

    // Background panel
    this.shopBg = this.add.graphics();
    this.shopBg.fillStyle(0x1e293b, 0.95);
    this.shopBg.fillRoundedRect(0, 0, panelWidth, panelHeight, 8);
    this.shopBg.lineStyle(2, 0x475569, 1);
    this.shopBg.strokeRoundedRect(0, 0, panelWidth, panelHeight, 8);
    this.shopContainer.add(this.shopBg);

    // Title
    this.shopTitle = this.add.text(panelWidth / 2, 16, 'Seed Shop', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#f1f5f9',
      fontStyle: 'bold',
    });
    this.shopTitle.setOrigin(0.5, 0);
    this.shopContainer.add(this.shopTitle);

    // Instructions
    const subtitle = this.add.text(panelWidth / 2, 36, 'W/S to select, E to buy, Esc to close', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#64748b',
    });
    subtitle.setOrigin(0.5, 0);
    this.shopContainer.add(subtitle);

    // Divider line
    const divider = this.add.graphics();
    divider.lineStyle(1, 0x475569, 1);
    divider.lineBetween(10, 52, panelWidth - 10, 52);
    this.shopContainer.add(divider);
  }

  private onGoldChanged(data: { gold: number; change: number }): void {
    this.stats.coins = data.gold;
    this.coinText.setText(String(data.gold));

    // Show floating gold change indicator
    if (data.change !== 0) {
      const changeText = data.change > 0 ? `+${data.change}g` : `${data.change}g`;
      const changeColor = data.change > 0 ? '#22c55e' : '#ef4444';

      const floatText = this.add.text(this.scale.width - 60, 35, changeText, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: changeColor,
        fontStyle: 'bold',
      });
      floatText.setOrigin(0.5);
      floatText.setDepth(100);

      this.tweens.add({
        targets: floatText,
        y: floatText.y - 20,
        alpha: 0,
        duration: 1000,
        ease: 'Quad.easeOut',
        onComplete: () => floatText.destroy(),
      });
    }
  }

  private onOpenShop(data: { items: ShopItem[]; gold: number }): void {
    if (this.isCraftingPanelOpen) return; // Don't open shop if crafting is open

    this.currentShopItems = data.items;
    this.selectedShopIndex = 0;
    this.isShopOpen = true;
    this.shopContainer.setVisible(true);

    this.updateShopDisplay();

    // Animate panel opening
    this.shopContainer.setAlpha(0);
    this.shopContainer.setScale(0.9);
    this.tweens.add({
      targets: this.shopContainer,
      alpha: 1,
      scale: 1,
      duration: 150,
      ease: 'Back.easeOut',
    });
  }

  private closeShop(): void {
    this.isShopOpen = false;

    this.tweens.add({
      targets: this.shopContainer,
      alpha: 0,
      scale: 0.9,
      duration: 100,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.shopContainer.setVisible(false);
      },
    });
  }

  private updateShopDisplay(): void {
    // Clear existing shop items
    this.shopItems.forEach((item) => item.destroy());
    this.shopItems = [];

    const panelWidth = 260;
    const itemStartY = 60;

    this.currentShopItems.forEach((shopItem, index) => {
      const y = itemStartY + index * 36;
      const container = this.createShopItemDisplay(shopItem, index, y, panelWidth);
      this.shopContainer.add(container);
      this.shopItems.push(container);
    });
  }

  private createShopItemDisplay(
    shopItem: ShopItem,
    index: number,
    y: number,
    panelWidth: number
  ): Phaser.GameObjects.Container {
    const container = this.add.container(0, y);
    const isSelected = index === this.selectedShopIndex;
    const canAfford = this.economySystem?.canAfford(shopItem.price) ?? false;

    // Background
    const bg = this.add.graphics();
    if (isSelected) {
      bg.fillStyle(0x3b82f6, 0.3);
      bg.fillRoundedRect(10, 0, panelWidth - 20, 32, 4);
      bg.lineStyle(1, 0x3b82f6, 1);
      bg.strokeRoundedRect(10, 0, panelWidth - 20, 32, 4);
    } else {
      bg.fillStyle(0x334155, 0.5);
      bg.fillRoundedRect(10, 0, panelWidth - 20, 32, 4);
    }
    container.add(bg);

    // Item icon
    const iconGraphics = this.add.graphics();
    iconGraphics.setPosition(32, 16);
    this.drawSeedIcon(iconGraphics, shopItem.itemType, canAfford ? 1 : 0.4);
    container.add(iconGraphics);

    // Item name
    const itemDef = getItemDefinition(shopItem.itemType);
    const nameColor = canAfford ? '#f1f5f9' : '#64748b';
    const name = this.add.text(50, 8, itemDef?.name || shopItem.itemType, {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: nameColor,
      fontStyle: 'bold',
    });
    container.add(name);

    // Price
    const priceColor = canAfford ? '#fbbf24' : '#ef4444';
    const price = this.add.text(panelWidth - 30, 16, `${shopItem.price}g`, {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: priceColor,
    });
    price.setOrigin(1, 0.5);
    container.add(price);

    return container;
  }

  private drawSeedIcon(g: Phaser.GameObjects.Graphics, _itemType: ItemType, alpha: number): void {
    g.setAlpha(alpha);
    // Simple seed packet icon
    g.fillStyle(0xa16207, 1);
    g.fillRect(-6, -6, 12, 12);
    g.fillStyle(0x78350f, 1);
    g.fillRect(-4, -4, 8, 8);
    g.fillStyle(0x22c55e, 1);
    g.fillCircle(0, 0, 2);
    g.setScale(0.8);
  }

  private selectPreviousShopItem(): void {
    if (this.currentShopItems.length === 0) return;
    this.selectedShopIndex =
      (this.selectedShopIndex - 1 + this.currentShopItems.length) % this.currentShopItems.length;
    this.updateShopDisplay();
  }

  private selectNextShopItem(): void {
    if (this.currentShopItems.length === 0) return;
    this.selectedShopIndex = (this.selectedShopIndex + 1) % this.currentShopItems.length;
    this.updateShopDisplay();
  }

  private buySelectedItem(): void {
    if (!this.economySystem || !this.inventorySystem || this.currentShopItems.length === 0) return;

    const shopItem = this.currentShopItems[this.selectedShopIndex];
    if (!shopItem) return;

    const result = this.economySystem.buyItem(shopItem.itemType, 1);
    if (result.success) {
      // Add item to inventory
      this.inventorySystem.addItem(shopItem.itemType, 1);
      this.refreshHotbar();
      this.updateShopDisplay();

      // Play sound
      if (this.cache.audio.exists('sfx-coins')) {
        this.sound.play('sfx-coins', { volume: 0.4 });
      }
    }
  }

  public isShopPanelOpen(): boolean {
    return this.isShopOpen;
  }

  public handleShopInput(key: string): boolean {
    if (!this.isShopOpen) return false;

    switch (key) {
      case 'w':
      case 'W':
      case 'ArrowUp':
        this.selectPreviousShopItem();
        return true;
      case 's':
      case 'S':
      case 'ArrowDown':
        this.selectNextShopItem();
        return true;
      case 'e':
      case 'E':
        this.buySelectedItem();
        return true;
      case 'Escape':
        this.closeShop();
        return true;
    }
    return false;
  }

  public handleCraftingInput(key: string): boolean {
    if (!this.isCraftingPanelOpen) return false;

    switch (key) {
      case 'w':
      case 'W':
      case 'ArrowUp':
        this.selectPreviousRecipe();
        return true;
      case 's':
      case 'S':
      case 'ArrowDown':
        this.selectNextRecipe();
        return true;
      case 'e':
      case 'E':
        this.craftSelectedRecipe();
        return true;
      case 'Escape':
        this.closeCraftingPanel();
        return true;
    }
    return false;
  }

  private createHealthStaminaBars(): void {
    const x = 20;
    const y = 20;

    // Health icon
    this.add.image(x, y + 8, 'icon-heart').setOrigin(0, 0.5).setScale(1);

    // Health bar background
    this.add.image(x + 24, y, 'bar-bg').setOrigin(0, 0);

    // Health bar fill (we'll use graphics for dynamic width)
    this.healthBar = this.add.graphics();
    this.updateHealthBar();

    // Stamina icon
    this.add.image(x, y + 28, 'icon-energy').setOrigin(0, 0.5).setScale(1);

    // Stamina bar background
    this.add.image(x + 24, y + 20, 'bar-bg').setOrigin(0, 0);

    // Stamina bar fill
    this.staminaBar = this.add.graphics();
    this.updateStaminaBar();

    // Hunger icon
    this.add.image(x, y + 48, 'icon-hunger').setOrigin(0, 0.5).setScale(1);

    // Hunger bar background
    this.add.image(x + 24, y + 40, 'bar-bg').setOrigin(0, 0);

    // Hunger bar fill
    this.hungerBar = this.add.graphics();
    this.updateHungerBar();
  }

  private updateHealthBar(): void {
    this.healthBar.clear();
    const width = 116 * (this.stats.health / this.stats.maxHealth);
    this.healthBar.fillStyle(0xef4444, 1);
    this.healthBar.fillRoundedRect(46, 22, width, 12, 2);
  }

  private updateStaminaBar(): void {
    this.staminaBar.clear();
    const width = 116 * (this.stats.stamina / this.stats.maxStamina);
    this.staminaBar.fillStyle(0x22c55e, 1);
    this.staminaBar.fillRoundedRect(46, 42, width, 12, 2);
  }

  private updateHungerBar(): void {
    this.hungerBar.clear();
    const width = 116 * (this.stats.hunger / this.stats.maxHunger);
    this.hungerBar.fillStyle(0xf59e0b, 1); // Orange/amber color
    this.hungerBar.fillRoundedRect(46, 62, width, 12, 2);
  }

  private createHotbar(): void {
    const slotSize = 40;
    const gap = 4;
    const totalWidth = 9 * slotSize + 8 * gap;
    const startX = (this.scale.width - totalWidth) / 2;
    const y = this.scale.height - slotSize - 15;

    // Create background panel
    const panelBg = this.add.graphics();
    panelBg.fillStyle(0x1e293b, 0.85);
    panelBg.fillRoundedRect(startX - 10, y - 8, totalWidth + 20, slotSize + 16, 8);
    panelBg.lineStyle(2, 0x475569, 1);
    panelBg.strokeRoundedRect(startX - 10, y - 8, totalWidth + 20, slotSize + 16, 8);

    for (let i = 0; i < 9; i++) {
      const slotX = startX + i * (slotSize + gap);

      // Slot background
      const slot = this.add.image(slotX, y, 'item-slot').setOrigin(0, 0);
      this.hotbarSlots.push(slot);

      // Item icon (placeholder graphics)
      const itemGraphics = this.add.graphics();
      itemGraphics.setPosition(slotX + slotSize / 2, y + slotSize / 2);
      this.hotbarItems.push(itemGraphics);

      // Item count text
      const countText = this.add.text(slotX + slotSize - 4, y + slotSize - 4, '', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
      });
      countText.setOrigin(1, 1);
      this.hotbarCounts.push(countText);

      // Number key hint
      this.add.text(slotX + 4, y + 2, `${i + 1}`, {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#94a3b8',
      });

      // Draw initial item
      this.drawHotbarItem(i);
    }

    // Selection highlight
    this.selectionHighlight = this.add.image(startX, y, 'item-slot-selected').setOrigin(0, 0);
    this.updateSelectionHighlight();
  }

  private refreshHotbar(): void {
    for (let i = 0; i < 9; i++) {
      this.drawHotbarItem(i);
    }
  }

  private drawHotbarItem(index: number): void {
    const graphics = this.hotbarItems[index];
    const countText = this.hotbarCounts[index];

    if (!graphics || !countText) return;

    graphics.clear();
    countText.setText('');

    if (!this.inventorySystem) return;

    const slot = this.inventorySystem.getSlot(index);
    if (!slot.itemType) return;

    const itemDef = getItemDefinition(slot.itemType);
    if (!itemDef) return;

    // Draw based on item category
    if (itemDef.category === ItemCategory.TOOL) {
      this.drawToolIcon(graphics, slot.itemType);
    } else if (itemDef.category === ItemCategory.PLACEABLE) {
      this.drawBuildingIcon(graphics, slot.itemType);
      if (slot.count > 1) {
        countText.setText(String(slot.count));
      }
    } else {
      // Resources and materials
      this.drawResourceIcon(graphics, slot.itemType);
      if (slot.count > 1) {
        countText.setText(String(slot.count));
      }
    }
  }

  private drawToolIcon(g: Phaser.GameObjects.Graphics, itemType: ItemType): void {
    switch (itemType) {
      case ItemType.AXE:
        // Handle
        g.fillStyle(0x78350f, 1);
        g.fillRect(-2, -8, 4, 16);
        // Head
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -10, 10, 6);
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-7, -9, 4, 3);
        break;
      case ItemType.PICKAXE:
        // Handle
        g.fillStyle(0x78350f, 1);
        g.fillRect(-2, -6, 4, 14);
        // Head
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-10, -10, 20, 4);
        g.fillRect(-12, -8, 4, 4);
        g.fillRect(8, -8, 4, 4);
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-8, -9, 6, 2);
        break;
      case ItemType.HOE:
        // Handle
        g.fillStyle(0x78350f, 1);
        g.fillRect(-2, -4, 4, 14);
        // Head
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -10, 16, 6);
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-6, -9, 8, 3);
        break;
      case ItemType.HAMMER:
        // Handle
        g.fillStyle(0x78350f, 1);
        g.fillRect(-2, -6, 4, 14);
        // Head
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -10, 16, 8);
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-6, -9, 6, 4);
        break;
    }
  }

  private drawResourceIcon(g: Phaser.GameObjects.Graphics, itemType: ItemType): void {
    switch (itemType) {
      case ItemType.WOOD:
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -6, 16, 12);
        g.fillStyle(0x92400e, 1);
        g.fillRect(-6, -4, 12, 8);
        g.fillStyle(0xa16207, 1);
        g.fillRect(-4, -2, 2, 4);
        g.fillRect(2, -2, 2, 4);
        break;
      case ItemType.STONE:
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -4, 16, 10);
        g.fillRect(-6, -6, 12, 2);
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-6, -4, 6, 4);
        g.fillStyle(0xd1d5db, 1);
        g.fillRect(-4, -3, 2, 2);
        break;
      case ItemType.BERRY:
        g.fillStyle(0xef4444, 1);
        g.fillRect(-6, -4, 12, 10);
        g.fillRect(-4, -6, 8, 2);
        g.fillStyle(0xfca5a5, 1);
        g.fillRect(-4, -4, 4, 4);
        g.fillStyle(0x166534, 1);
        g.fillRect(-2, -8, 4, 3);
        break;
      case ItemType.PLANK:
        g.fillStyle(0xa16207, 1);
        g.fillRect(-8, -5, 16, 10);
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -2, 16, 1);
        g.fillRect(-8, 2, 16, 1);
        g.fillStyle(0xca8a04, 1);
        g.fillRect(-6, -4, 12, 2);
        break;
      case ItemType.STONE_BRICK:
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -5, 16, 10);
        g.fillStyle(0x4b5563, 1);
        g.fillRect(-8, 0, 16, 1);
        g.fillRect(0, -5, 1, 10);
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-6, -4, 5, 3);
        g.fillRect(2, 2, 5, 2);
        break;
    }
  }

  private drawBuildingIcon(g: Phaser.GameObjects.Graphics, itemType: ItemType): void {
    switch (itemType) {
      case ItemType.WOODEN_WALL:
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x5c3d28, 1);
        for (let i = -6; i < 8; i += 4) {
          g.fillRect(-8, i, 16, 1);
        }
        g.fillStyle(0xa16207, 0.5);
        g.fillRect(-4, -8, 1, 16);
        g.fillRect(3, -8, 1, 16);
        break;
      case ItemType.STONE_WALL:
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x4b5563, 1);
        g.fillRect(-8, -2, 16, 1);
        g.fillRect(-8, 4, 16, 1);
        g.fillRect(0, -8, 1, 16);
        g.fillStyle(0x9ca3af, 0.5);
        g.fillRect(-6, -6, 4, 3);
        g.fillRect(3, 0, 4, 3);
        break;
      case ItemType.WOODEN_FLOOR:
        g.fillStyle(0xa16207, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -2, 16, 1);
        g.fillRect(-8, 4, 16, 1);
        break;
      case ItemType.WORKBENCH:
        // Table legs
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-6, 2, 2, 6);
        g.fillRect(4, 2, 2, 6);
        // Table surface
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -2, 16, 4);
        g.fillStyle(0xa16207, 1);
        g.fillRect(-6, -2, 12, 2);
        // Tools
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-4, -5, 3, 3);
        g.fillRect(2, -4, 4, 2);
        break;
      case ItemType.CHEST:
        // Body
        g.fillStyle(0x78350f, 1);
        g.fillRect(-7, -2, 14, 8);
        // Lid
        g.fillStyle(0xa16207, 1);
        g.fillRect(-7, -5, 14, 4);
        // Metal trim
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-7, -2, 14, 1);
        g.fillRect(-1, -5, 2, 6);
        // Lock
        g.fillStyle(0xfbbf24, 1);
        g.fillRect(-1, 0, 2, 2);
        break;
      case ItemType.FURNACE:
        // Body
        g.fillStyle(0x4b5563, 1);
        g.fillRect(-7, -4, 14, 12);
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-5, -2, 10, 8);
        // Opening
        g.fillStyle(0x1a1a1a, 1);
        g.fillRect(-3, 0, 6, 4);
        // Fire
        g.fillStyle(0xff6b35, 0.8);
        g.fillRect(-2, 1, 4, 2);
        g.fillStyle(0xffaa00, 1);
        g.fillRect(-1, 0, 2, 2);
        break;
      case ItemType.STONE_FLOOR:
        g.fillStyle(0x9ca3af, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, 0, 16, 1);
        g.fillRect(0, -8, 1, 16);
        g.fillStyle(0xd1d5db, 0.4);
        g.fillRect(-6, -6, 5, 5);
        g.fillRect(2, 2, 5, 5);
        break;
      case ItemType.WOODEN_DOOR:
        // Door frame
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-7, -8, 14, 16);
        // Door panels
        g.fillStyle(0x78350f, 1);
        g.fillRect(-5, -6, 10, 12);
        // Panel details
        g.fillStyle(0xa16207, 1);
        g.fillRect(-4, -5, 3, 4);
        g.fillRect(1, -5, 3, 4);
        g.fillRect(-4, 1, 3, 4);
        g.fillRect(1, 1, 3, 4);
        // Handle
        g.fillStyle(0xfbbf24, 1);
        g.fillRect(3, 0, 2, 2);
        break;
      case ItemType.WOODEN_WINDOW:
        // Frame
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -8, 16, 16);
        // Glass panes
        g.fillStyle(0x7ac4dc, 0.8);
        g.fillRect(-6, -6, 5, 5);
        g.fillRect(1, -6, 5, 5);
        g.fillRect(-6, 1, 5, 5);
        g.fillRect(1, 1, 5, 5);
        // Frame cross
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-1, -8, 2, 16);
        g.fillRect(-8, -1, 16, 2);
        break;
      case ItemType.WOODEN_FENCE:
        // Posts
        g.fillStyle(0x78350f, 1);
        g.fillRect(-7, -4, 3, 12);
        g.fillRect(4, -4, 3, 12);
        // Post tops
        g.fillRect(-6, -6, 1, 2);
        g.fillRect(5, -6, 1, 2);
        // Rails
        g.fillStyle(0xa16207, 1);
        g.fillRect(-8, -2, 16, 2);
        g.fillRect(-8, 3, 16, 2);
        break;
      case ItemType.WOODEN_STAIRS:
        // Steps
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, 4, 5, 4);
        g.fillRect(-3, 0, 6, 8);
        g.fillRect(3, -4, 5, 12);
        // Step tops
        g.fillStyle(0xa16207, 1);
        g.fillRect(-8, 4, 5, 2);
        g.fillRect(-3, 0, 6, 2);
        g.fillRect(3, -4, 5, 2);
        break;
      case ItemType.WOODEN_ROOF:
        // Shingles
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-8, -4, 16, 1);
        g.fillRect(-4, 0, 16, 1);
        g.fillRect(-8, 4, 16, 1);
        g.fillStyle(0xa16207, 0.5);
        g.fillRect(-8, -8, 4, 1);
        g.fillRect(0, -8, 4, 1);
        g.fillRect(-4, -4, 4, 1);
        g.fillRect(4, -4, 4, 1);
        break;
      case ItemType.TORCH:
        // Handle
        g.fillStyle(0x78350f, 1);
        g.fillRect(-2, 0, 4, 8);
        // Flame
        g.fillStyle(0xff6b35, 1);
        g.fillRect(-3, -4, 6, 5);
        g.fillStyle(0xffaa00, 1);
        g.fillRect(-2, -6, 4, 4);
        g.fillStyle(0xffdd44, 1);
        g.fillRect(-1, -8, 2, 3);
        break;
      case ItemType.BED:
        // Frame
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-8, 2, 16, 6);
        // Mattress
        g.fillStyle(0xf5f5dc, 1);
        g.fillRect(-7, -2, 14, 5);
        // Pillow
        g.fillStyle(0xffffff, 1);
        g.fillRect(-7, -4, 4, 3);
        // Blanket
        g.fillStyle(0x3584e4, 1);
        g.fillRect(-2, -3, 9, 5);
        break;
      case ItemType.TABLE:
        // Legs
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-6, 2, 2, 6);
        g.fillRect(4, 2, 2, 6);
        // Surface
        g.fillStyle(0x78350f, 1);
        g.fillRect(-8, -2, 16, 4);
        g.fillStyle(0xa16207, 1);
        g.fillRect(-7, -2, 14, 2);
        break;
      case ItemType.CHAIR:
        // Back
        g.fillStyle(0x78350f, 1);
        g.fillRect(-4, -8, 8, 8);
        // Seat
        g.fillStyle(0xa16207, 1);
        g.fillRect(-5, 0, 10, 3);
        // Legs
        g.fillStyle(0x5c3d28, 1);
        g.fillRect(-5, 3, 2, 5);
        g.fillRect(3, 3, 2, 5);
        break;
      default:
        // Default building icon - simple block
        g.fillStyle(0x6b7280, 1);
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle(0x9ca3af, 0.5);
        g.fillRect(-6, -6, 12, 12);
        break;
    }
  }

  private updateSelectionHighlight(): void {
    const slotSize = 40;
    const gap = 4;
    const totalWidth = 9 * slotSize + 8 * gap;
    const startX = (this.scale.width - totalWidth) / 2;
    const y = this.scale.height - slotSize - 15;

    const slotX = startX + this.selectedSlot * (slotSize + gap);
    this.selectionHighlight.setPosition(slotX, y);
  }

  private createCoinDisplay(): void {
    const x = this.scale.width - 120;
    const y = 20;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x1e293b, 0.9);
    bg.fillRoundedRect(x - 10, y - 4, 110, 28, 6);
    bg.lineStyle(1, 0x475569, 1);
    bg.strokeRoundedRect(x - 10, y - 4, 110, 28, 6);

    // Coin icon
    this.add.image(x, y + 10, 'icon-coin').setOrigin(0, 0.5);

    // Coin text
    this.coinText = this.add.text(x + 24, y + 10, '0', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#fbbf24',
      fontStyle: 'bold',
    });
    this.coinText.setOrigin(0, 0.5);
  }

  private createTimeDisplay(): void {
    const x = this.scale.width - 120;
    const y = 56;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x1e293b, 0.9);
    bg.fillRoundedRect(x - 10, y - 4, 110, 58, 6);
    bg.lineStyle(1, 0x475569, 1);
    bg.strokeRoundedRect(x - 10, y - 4, 110, 58, 6);

    // Clock icon
    this.add.image(x, y + 10, 'icon-clock').setOrigin(0, 0.5);

    // Time text
    this.timeText = this.add.text(x + 24, y + 10, '6:00 AM', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#94a3b8',
    });
    this.timeText.setOrigin(0, 0.5);

    // Day text (now shows "Season Day X")
    this.dayText = this.add.text(x + 8, y + 28, 'Day 1', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#64748b',
    });
    this.dayText.setOrigin(0, 0.5);

    // Season text
    this.seasonText = this.add.text(x + 8, y + 42, 'Spring', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#90ee90', // Green for Spring
    });
    this.seasonText.setOrigin(0, 0.5);
  }

  private createMinimap(): void {
    const size = 100;
    const x = this.scale.width - size - 15;
    const y = this.scale.height - size - 80;

    // Frame
    this.add.image(x, y, 'minimap-frame').setOrigin(0, 0);

    // Minimap content area
    this.minimapGraphics = this.add.graphics();
    this.minimapGraphics.setPosition(x + 8, y + 8);

    // Player dot
    this.playerDot = this.add.graphics();
    this.playerDot.fillStyle(0xfbbf24, 1);
    this.playerDot.fillCircle(0, 0, 3);
    this.playerDot.setPosition(x + size / 2, y + size / 2);

    // Initialize minimap
    this.updateMinimap({ x: 32, y: 32 });
  }

  private createTooltip(): void {
    this.tooltipContainer = this.add.container(0, 0);
    this.tooltipContainer.setVisible(false);
    this.tooltipContainer.setDepth(1000);

    this.tooltipBg = this.add.graphics();
    this.tooltipText = this.add.text(8, 6, '', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#ffffff',
    });

    this.tooltipContainer.add([this.tooltipBg, this.tooltipText]);
  }

  public showTooltip(text: string, x: number, y: number): void {
    this.tooltipText.setText(text);
    const padding = 8;
    const width = this.tooltipText.width + padding * 2;
    const height = this.tooltipText.height + padding * 2;

    this.tooltipBg.clear();
    this.tooltipBg.fillStyle(0x1e293b, 0.95);
    this.tooltipBg.fillRoundedRect(0, 0, width, height, 4);
    this.tooltipBg.lineStyle(1, 0x475569, 1);
    this.tooltipBg.strokeRoundedRect(0, 0, width, height, 4);

    this.tooltipContainer.setPosition(x, y - height - 5);
    this.tooltipContainer.setVisible(true);
  }

  public hideTooltip(): void {
    this.tooltipContainer.setVisible(false);
  }

  private setupInputs(): void {
    // Number keys for hotbar (using proper Phaser key names)
    const keyNames = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
    keyNames.forEach((keyName, index) => {
      this.input.keyboard?.on(`keydown-${keyName}`, () => {
        this.selectedSlot = index;
        if (this.inventorySystem) {
          this.inventorySystem.setSelectedSlot(index);
        }
        this.updateSelectionHighlight();
        this.emitToolChanged();
        this.playUIClick();
      });
    });

    // Mouse wheel for hotbar scrolling
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: unknown[], _deltaX: number, deltaY: number) => {
      if (deltaY > 0) {
        this.selectedSlot = (this.selectedSlot + 1) % 9;
      } else {
        this.selectedSlot = (this.selectedSlot - 1 + 9) % 9;
      }
      if (this.inventorySystem) {
        this.inventorySystem.setSelectedSlot(this.selectedSlot);
      }
      this.updateSelectionHighlight();
      this.emitToolChanged();
      this.playUIClick();
    });

    // Emit initial tool state
    this.emitToolChanged();
  }

  private playUIClick(): void {
    if (this.cache.audio.exists('sfx-click')) {
      this.sound.play('sfx-click', { volume: 0.3 });
    }
  }

  private emitToolChanged(): void {
    const tool = this.getSelectedTool();
    this.events.emit('tool-changed', tool);
  }

  private updateMinimap(playerPos: { x: number; y: number }): void {
    const mapSize = 84; // Inner size of minimap
    const mapScale = mapSize / 64; // Assuming 64x64 map

    // Update player dot position
    const dotX = this.scale.width - 100 - 15 + 8 + playerPos.x * mapScale;
    const dotY = this.scale.height - 100 - 80 + 8 + playerPos.y * mapScale;
    this.playerDot.setPosition(dotX, dotY);
  }

  private onResourceCollected(data: { resourceType: ResourceType; amount: number }): void {
    // Play pickup sound
    if (this.cache.audio.exists('sfx-coins')) {
      this.sound.play('sfx-coins', { volume: 0.4 });
    }

    // Add coins for certain resources
    if (data.resourceType === 'bush') {
      this.stats.coins += 5;
      this.coinText.setText(String(this.stats.coins));
    }

    // Hotbar refresh is handled by inventory-changed event
  }

  private onSurvivalStatsUpdate(stats: {
    health: number;
    maxHealth: number;
    stamina: number;
    maxStamina: number;
    hunger: number;
    maxHunger: number;
  }): void {
    this.stats.health = stats.health;
    this.stats.maxHealth = stats.maxHealth;
    this.stats.stamina = stats.stamina;
    this.stats.maxStamina = stats.maxStamina;
    this.stats.hunger = stats.hunger;
    this.stats.maxHunger = stats.maxHunger;

    this.updateHealthBar();
    this.updateStaminaBar();
    this.updateHungerBar();
  }

  private onHungerWarning(): void {
    this.flashBar(this.hungerBar, 0xf59e0b);
    this.showWarningText('Hungry!', 0xf59e0b);
  }

  private onStaminaWarning(): void {
    this.flashBar(this.staminaBar, 0x22c55e);
    this.showWarningText('Tired!', 0x22c55e);
  }

  private onStarving(): void {
    this.flashBar(this.hungerBar, 0xef4444);
    this.showWarningText('Starving!', 0xef4444);
  }

  private flashBar(bar: Phaser.GameObjects.Graphics, _color: number): void {
    this.tweens.add({
      targets: bar,
      alpha: 0.3,
      duration: 150,
      yoyo: true,
      repeat: 3,
      onComplete: () => bar.setAlpha(1),
    });
  }

  private showWarningText(message: string, color: number): void {
    const warningText = this.add.text(170, 52, message, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: `#${color.toString(16).padStart(6, '0')}`,
      stroke: '#000000',
      strokeThickness: 2,
    });
    warningText.setDepth(100);

    this.tweens.add({
      targets: warningText,
      alpha: 0,
      y: warningText.y - 20,
      duration: 1500,
      ease: 'Quad.easeOut',
      onComplete: () => warningText.destroy(),
    });
  }

  update(_time: number, _delta: number): void {
    // Survival stats (health, stamina, hunger) are managed by SurvivalSystem
    // and updated via 'survival-stats-update' events

    // Time is managed by TimeManager in GameScene
    // Just update the display
    this.updateTimeDisplay();
  }

  private updateTimeDisplay(): void {
    const hours = Math.floor(this.gameTime / 60);
    const minutes = Math.floor(this.gameTime % 60);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    this.timeText.setText(`${displayHours}:${displayMinutes} ${ampm}`);
  }

  getSelectedTool(): string | null {
    if (!this.inventorySystem) return null;

    const slot = this.inventorySystem.getSlot(this.selectedSlot);
    if (!slot.itemType) return null;

    // Check if it's a tool and return its id for compatibility
    if (isTool(slot.itemType)) {
      return slot.itemType; // ItemType enum values match old tool ids
    }
    return null;
  }
}
