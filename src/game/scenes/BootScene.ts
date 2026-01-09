import Phaser from 'phaser';
import { TILE_SIZE } from '../config';

/**
 * Cohesive Color Palette - Inspired by top indie games (Stardew Valley, Moonlighter, Littlewood)
 * Warm, inviting colors with good contrast and readability
 */
const PALETTE = {
  // Grass - Lush, vibrant greens
  grass: {
    dark: 0x3d6b35,
    mid: 0x5a8f4a,
    light: 0x7ab35f,
    highlight: 0x9cd176,
    flower1: 0xf4d03f,
    flower2: 0xe74c3c,
  },
  // Water - Deep, inviting blues
  water: {
    deep: 0x1a4a6e,
    dark: 0x2d6a8a,
    mid: 0x4a9cb8,
    light: 0x7ac4dc,
    highlight: 0xaadeef,
    foam: 0xdff0f7,
  },
  // Dirt/Earth - Rich brown tones
  dirt: {
    dark: 0x4a3525,
    mid: 0x6b4d35,
    light: 0x8c6845,
    highlight: 0xa88560,
  },
  // Sand - Warm beach colors
  sand: {
    dark: 0xc4a050,
    mid: 0xdcb868,
    light: 0xecd080,
    highlight: 0xf5e0a0,
  },
  // Stone/Rock - Cool grays with slight blue
  stone: {
    dark: 0x3d4152,
    mid: 0x5a6075,
    light: 0x7a8295,
    highlight: 0x9aa5b5,
    moss: 0x4a6b45,
  },
  // Wood - Warm browns
  wood: {
    dark: 0x3d2818,
    mid: 0x5c3d28,
    light: 0x7a5538,
    highlight: 0x986d48,
    bark: 0x2d1f12,
  },
  // Foliage - Deep greens for trees
  foliage: {
    dark: 0x1f4a28,
    mid: 0x2d6835,
    light: 0x458545,
    highlight: 0x5da55a,
    shadow: 0x153520,
  },
  // Berries/Fruits
  berry: {
    dark: 0x8b2040,
    mid: 0xc43058,
    light: 0xe85070,
    highlight: 0xf080a0,
  },
  // UI - Modern dark theme
  ui: {
    bgDark: 0x0d1117,
    bg: 0x161b22,
    bgLight: 0x21262d,
    border: 0x30363d,
    borderLight: 0x484f58,
    accent: 0xf0883e,
    accentLight: 0xffa657,
    health: 0xda3633,
    healthLight: 0xf85149,
    stamina: 0x238636,
    staminaLight: 0x3fb950,
    mana: 0x58a6ff,
    text: 0xf0f6fc,
    textDim: 0x8b949e,
    gold: 0xf4d03f,
  },
  // Player colors
  player: {
    skin: 0xf5d0a9,
    skinShadow: 0xd4a574,
    hair: 0x4a3525,
    hairHighlight: 0x6b4d35,
    shirt: 0x3584e4,
    shirtLight: 0x62a0ea,
    pants: 0x1c3a5c,
    pantsLight: 0x2d5a8a,
    shoes: 0x3d2818,
  },
  // Enemy colors
  slime: {
    dark: 0x166534,
    mid: 0x22c55e,
    light: 0x4ade80,
    highlight: 0xbbf7d0,
    eye: 0x1f2937,
  },
};

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.createLoadingBar();
    this.loadAudioAssets();
  }

  private createLoadingBar(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Modern gradient background
    const bg = this.add.graphics();
    bg.fillGradientStyle(PALETTE.ui.bgDark, PALETTE.ui.bgDark, PALETTE.ui.bg, PALETTE.ui.bg);
    bg.fillRect(0, 0, width, height);

    // Progress bar container with glow effect
    const progressBox = this.add.graphics();
    progressBox.fillStyle(PALETTE.ui.bgLight, 1);
    progressBox.fillRoundedRect(width / 2 - 162, height / 2 - 27, 324, 54, 12);
    progressBox.lineStyle(2, PALETTE.ui.border, 1);
    progressBox.strokeRoundedRect(width / 2 - 162, height / 2 - 27, 324, 54, 12);

    const progressBar = this.add.graphics();

    // Modern loading text
    const loadingText = this.add.text(width / 2, height / 2 - 70, 'LOADING', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#f0f6fc',
    });
    loadingText.setOrigin(0.5, 0.5);

    // Subtitle
    const subtitleText = this.add.text(width / 2, height / 2 + 50, 'Generating world...', {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '14px',
      color: '#8b949e',
    });
    subtitleText.setOrigin(0.5, 0.5);

    const percentText = this.add.text(width / 2, height / 2, '0%', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: '#f0f6fc',
    });
    percentText.setOrigin(0.5, 0.5);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      // Gradient fill for progress
      progressBar.fillStyle(PALETTE.ui.accent, 1);
      progressBar.fillRoundedRect(width / 2 - 150, height / 2 - 15, 300 * value, 30, 8);
      percentText.setText(`${Math.floor(value * 100)}%`);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      subtitleText.destroy();
      percentText.destroy();
      bg.destroy();
    });
  }

  private loadAudioAssets(): void {
    // Load audio assets
    this.load.audio('sfx-chop', 'assets/audio/sfx/chop.ogg');
    this.load.audio('sfx-click', 'assets/audio/sfx/click1.ogg');
    this.load.audio('sfx-coins', 'assets/audio/sfx/handleCoins.ogg');
    this.load.audio('sfx-metal', 'assets/audio/sfx/metalClick.ogg');
    this.load.audio('sfx-switch', 'assets/audio/sfx/switch3.ogg');

    for (let i = 0; i <= 9; i++) {
      this.load.audio(`sfx-footstep${i}`, `assets/audio/sfx/footstep0${i}.ogg`);
    }
  }

  create(): void {
    // Generate all game assets
    this.generateTileset();
    this.generatePlayer();
    this.generateEnemies();
    this.generateNPCs();
    this.generateUIElements();
    this.generateCustomTiles();

    // Create player animations
    this.createAnimations();

    this.scene.start('FarmScene');
  }

  private generateTileset(): void {
    const cols = 12;
    const rows = 12; // Increased for new building tiles
    const g = this.make.graphics({ x: 0, y: 0 });

    // Generate each tile in the tileset
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * TILE_SIZE;
        const y = row * TILE_SIZE;
        this.drawTile(g, x, y, row, col);
      }
    }

    g.generateTexture('tileset', cols * TILE_SIZE, rows * TILE_SIZE);
    g.destroy();
  }

  private drawTile(g: Phaser.GameObjects.Graphics, x: number, y: number, row: number, col: number): void {
    const index = row * 12 + col;

    switch (index) {
      case 0: // Grass
        this.drawGrassTile(g, x, y, 0);
        break;
      case 1: // Grass variant
        this.drawGrassTile(g, x, y, 1);
        break;
      case 2: // Sand
        this.drawSandTile(g, x, y);
        break;
      case 3: // Snow
        this.drawSnowTile(g, x, y);
        break;
      case 16: // Tree
        this.drawTreeTile(g, x, y);
        break;
      case 17: // Tree stump
        this.drawStumpTile(g, x, y);
        break;
      case 18: // Bush
        this.drawBushTile(g, x, y);
        break;
      case 19: // Bush harvested / small plant
        this.drawSmallPlantTile(g, x, y);
        break;
      case 20: // Pine tree
        this.drawPineTreeTile(g, x, y);
        break;
      case 21: // Mushroom
        this.drawMushroomTile(g, x, y);
        break;
      case 22: // Cactus
        this.drawCactusTile(g, x, y);
        break;
      case 23: // Dead bush
        this.drawDeadBushTile(g, x, y);
        break;
      case 24: // Reeds
        this.drawReedsTile(g, x, y);
        break;
      case 25: // Red flower
        this.drawFlowerTile(g, x, y, 'red');
        break;
      case 26: // Yellow flower
        this.drawFlowerTile(g, x, y, 'yellow');
        break;
      case 27: // Shell
        this.drawShellTile(g, x, y);
        break;
      case 28: // Driftwood
        this.drawDriftwoodTile(g, x, y);
        break;
      case 37: // Dirt
        this.drawDirtTile(g, x, y);
        break;
      case 38: // Mud
        this.drawMudTile(g, x, y);
        break;
      case 60: // Water
        this.drawWaterTile(g, x, y);
        break;
      case 73: // Rock
        this.drawRockTile(g, x, y);
        break;
      case 74: // Rubble
        this.drawRubbleTile(g, x, y);
        break;
      case 75: // Copper ore
        this.drawOreTile(g, x, y, 'copper');
        break;
      case 76: // Iron ore
        this.drawOreTile(g, x, y, 'iron');
        break;
      case 77: // Gold ore
        this.drawOreTile(g, x, y, 'gold');
        break;
      case 78: // Crystal
        this.drawCrystalTile(g, x, y);
        break;
      case 79: // Cave entrance
        this.drawCaveEntranceTile(g, x, y);
        break;
      // Building tiles
      case 80: // Wooden wall
        this.drawWoodenWallTile(g, x, y);
        break;
      case 81: // Stone wall
        this.drawStoneWallTile(g, x, y);
        break;
      case 82: // Wooden floor
        this.drawWoodenFloorTile(g, x, y);
        break;
      case 83: // Stone floor
        this.drawStoneFloorTile(g, x, y);
        break;
      case 84: // Workbench
        this.drawWorkbenchTile(g, x, y);
        break;
      case 85: // Chest
        this.drawChestTile(g, x, y);
        break;
      case 86: // Furnace
        this.drawFurnaceTile(g, x, y);
        break;
      case 87: // Wooden door
        this.drawWoodenDoorTile(g, x, y);
        break;
      case 88: // Wooden window
        this.drawWoodenWindowTile(g, x, y);
        break;
      case 89: // Wooden fence
        this.drawWoodenFenceTile(g, x, y);
        break;
      case 90: // Wooden stairs
        this.drawWoodenStairsTile(g, x, y);
        break;
      case 91: // Wooden roof
        this.drawWoodenRoofTile(g, x, y);
        break;
      case 92: // Torch
        this.drawTorchTile(g, x, y);
        break;
      case 93: // Bed
        this.drawBedTile(g, x, y);
        break;
      case 94: // Table
        this.drawTableTile(g, x, y);
        break;
      case 95: // Chair
        this.drawChairTile(g, x, y);
        break;
      case 96: // Mine entrance
        this.drawMineEntranceTile(g, x, y);
        break;
      case 97: // Town path / cobblestone
        this.drawTownPathTile(g, x, y);
        break;
      case 98: // House front
        this.drawHouseTile(g, x, y);
        break;
      case 99: // Shop sign
        this.drawShopSignTile(g, x, y);
        break;
      // NPC sprites start at 100
      case 100: // Mayor
      case 101: // Shopkeeper
      case 102: // Farmer Girl
      case 103: // Blacksmith
      case 104: // Doctor
      case 105: // Fisherman
      case 106: // Artist
      case 107: // Scientist
      case 108: // Adventurer
      case 109: // Rebel
      case 110: // Carpenter
      case 111: // Rancher
      case 112: // Wizard
      case 113: // Miner
        this.drawNPCTile(g, x, y, index - 100);
        break;
      default:
        // Empty/transparent or unused tile
        break;
    }
  }

  private drawGrassTile(g: Phaser.GameObjects.Graphics, x: number, y: number, variant: number): void {
    // Base grass color
    g.fillStyle(PALETTE.grass.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Texture variation using noise pattern
    const seed = variant * 100;
    for (let py = 0; py < TILE_SIZE; py += 2) {
      for (let px = 0; px < TILE_SIZE; px += 2) {
        const noise = Math.sin(px * 0.5 + seed) * Math.cos(py * 0.7 + seed);
        if (noise > 0.3) {
          g.fillStyle(PALETTE.grass.light, 0.6);
          g.fillRect(x + px, y + py, 1, 1);
        } else if (noise < -0.3) {
          g.fillStyle(PALETTE.grass.dark, 0.4);
          g.fillRect(x + px, y + py, 1, 1);
        }
      }
    }

    // Small grass blades
    g.fillStyle(PALETTE.grass.highlight, 0.8);
    if (variant === 0) {
      g.fillRect(x + 3, y + 10, 1, 3);
      g.fillRect(x + 4, y + 11, 1, 2);
      g.fillRect(x + 11, y + 5, 1, 3);
      g.fillRect(x + 12, y + 6, 1, 2);
    } else {
      // Add tiny flowers on variant
      g.fillStyle(PALETTE.grass.flower1, 1);
      g.fillRect(x + 5, y + 8, 2, 2);
      g.fillStyle(PALETTE.grass.flower2, 1);
      g.fillRect(x + 11, y + 12, 2, 2);
    }
  }

  private drawWaterTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Deep water base
    g.fillStyle(PALETTE.water.dark, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Mid-tone waves
    g.fillStyle(PALETTE.water.mid, 1);
    for (let i = 0; i < 3; i++) {
      const waveY = y + 3 + i * 5;
      g.fillRect(x, waveY, TILE_SIZE, 2);
    }

    // Light reflections
    g.fillStyle(PALETTE.water.light, 0.7);
    g.fillRect(x + 2, y + 2, 4, 1);
    g.fillRect(x + 10, y + 4, 3, 1);
    g.fillRect(x + 4, y + 9, 5, 1);
    g.fillRect(x + 12, y + 12, 2, 1);

    // Sparkle highlights
    g.fillStyle(PALETTE.water.highlight, 0.9);
    g.fillRect(x + 3, y + 2, 1, 1);
    g.fillRect(x + 11, y + 4, 1, 1);
    g.fillRect(x + 6, y + 9, 1, 1);
  }

  private drawDirtTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base dirt
    g.fillStyle(PALETTE.dirt.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Texture
    for (let py = 0; py < TILE_SIZE; py += 2) {
      for (let px = 0; px < TILE_SIZE; px += 2) {
        const noise = Math.sin(px * 0.8 + py * 0.3) * Math.cos(py * 0.6);
        if (noise > 0.2) {
          g.fillStyle(PALETTE.dirt.light, 0.5);
          g.fillRect(x + px, y + py, 1, 1);
        } else if (noise < -0.2) {
          g.fillStyle(PALETTE.dirt.dark, 0.4);
          g.fillRect(x + px, y + py, 1, 1);
        }
      }
    }

    // Small pebbles
    g.fillStyle(PALETTE.stone.mid, 0.6);
    g.fillRect(x + 4, y + 6, 2, 1);
    g.fillRect(x + 10, y + 11, 1, 1);
    g.fillRect(x + 2, y + 13, 1, 1);
  }

  private drawSandTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base sand
    g.fillStyle(PALETTE.sand.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Texture
    for (let py = 0; py < TILE_SIZE; py += 2) {
      for (let px = 0; px < TILE_SIZE; px += 2) {
        const noise = Math.sin(px * 0.4 + py * 0.5) * Math.cos(py * 0.4 + px * 0.3);
        if (noise > 0.25) {
          g.fillStyle(PALETTE.sand.light, 0.6);
          g.fillRect(x + px, y + py, 1, 1);
        } else if (noise < -0.25) {
          g.fillStyle(PALETTE.sand.dark, 0.3);
          g.fillRect(x + px, y + py, 1, 1);
        }
      }
    }

    // Shell/sparkle
    g.fillStyle(PALETTE.sand.highlight, 0.8);
    g.fillRect(x + 6, y + 9, 2, 1);
  }

  private drawTreeTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Tree trunk
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 6, y + 10, 4, 6);
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 6, y + 10, 1, 6);
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 9, y + 11, 1, 4);

    // Foliage - layered circles for depth
    // Shadow layer
    g.fillStyle(PALETTE.foliage.shadow, 1);
    g.fillCircle(x + 8, y + 7, 7);

    // Main foliage
    g.fillStyle(PALETTE.foliage.dark, 1);
    g.fillCircle(x + 8, y + 6, 6);

    g.fillStyle(PALETTE.foliage.mid, 1);
    g.fillCircle(x + 7, y + 5, 5);
    g.fillCircle(x + 10, y + 6, 3);

    g.fillStyle(PALETTE.foliage.light, 1);
    g.fillCircle(x + 6, y + 4, 3);
    g.fillCircle(x + 9, y + 5, 2);

    // Highlights
    g.fillStyle(PALETTE.foliage.highlight, 0.8);
    g.fillRect(x + 4, y + 2, 2, 2);
    g.fillRect(x + 8, y + 3, 1, 1);
  }

  private drawStumpTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Stump base
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 4, y + 8, 8, 6);

    // Darker side
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 4, y + 8, 2, 6);

    // Top of stump (cut surface)
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 4, y + 8, 8, 2);

    // Rings on top
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 6, y + 8, 4, 1);
    g.fillStyle(PALETTE.wood.dark, 0.5);
    g.fillRect(x + 7, y + 9, 2, 1);

    // Small grass around
    g.fillStyle(PALETTE.grass.mid, 1);
    g.fillRect(x + 2, y + 13, 2, 2);
    g.fillRect(x + 12, y + 12, 2, 3);
  }

  private drawBushTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Bush shadow
    g.fillStyle(PALETTE.foliage.shadow, 1);
    g.fillCircle(x + 8, y + 10, 6);

    // Main bush
    g.fillStyle(PALETTE.foliage.dark, 1);
    g.fillCircle(x + 8, y + 9, 5);

    g.fillStyle(PALETTE.foliage.mid, 1);
    g.fillCircle(x + 7, y + 8, 4);
    g.fillCircle(x + 10, y + 9, 3);

    g.fillStyle(PALETTE.foliage.light, 1);
    g.fillCircle(x + 6, y + 7, 2);

    // Berries!
    g.fillStyle(PALETTE.berry.dark, 1);
    g.fillCircle(x + 5, y + 10, 2);
    g.fillCircle(x + 10, y + 8, 2);
    g.fillCircle(x + 8, y + 11, 2);

    g.fillStyle(PALETTE.berry.light, 1);
    g.fillRect(x + 4, y + 9, 1, 1);
    g.fillRect(x + 9, y + 7, 1, 1);
    g.fillRect(x + 7, y + 10, 1, 1);
  }

  private drawSmallPlantTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Small grass/plant remnant
    g.fillStyle(PALETTE.foliage.mid, 1);
    g.fillRect(x + 6, y + 11, 2, 4);
    g.fillRect(x + 9, y + 12, 2, 3);

    g.fillStyle(PALETTE.foliage.light, 1);
    g.fillRect(x + 7, y + 10, 1, 2);
    g.fillRect(x + 10, y + 11, 1, 2);
  }

  private drawRockTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Rock shadow
    g.fillStyle(PALETTE.stone.dark, 1);
    g.fillRect(x + 2, y + 7, 12, 8);
    g.fillRect(x + 4, y + 5, 8, 2);

    // Main rock body
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 3, y + 6, 10, 7);
    g.fillRect(x + 5, y + 4, 6, 2);

    // Light side
    g.fillStyle(PALETTE.stone.light, 1);
    g.fillRect(x + 4, y + 5, 4, 4);
    g.fillRect(x + 6, y + 4, 3, 1);

    // Highlight
    g.fillStyle(PALETTE.stone.highlight, 1);
    g.fillRect(x + 5, y + 5, 2, 2);

    // Moss detail
    g.fillStyle(PALETTE.stone.moss, 0.6);
    g.fillRect(x + 10, y + 10, 2, 2);
    g.fillRect(x + 4, y + 11, 1, 1);
  }

  private drawRubbleTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Small rock pieces
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 3, y + 11, 3, 2);
    g.fillRect(x + 8, y + 10, 4, 3);
    g.fillRect(x + 5, y + 13, 2, 2);

    // Lighter highlights
    g.fillStyle(PALETTE.stone.light, 1);
    g.fillRect(x + 3, y + 11, 1, 1);
    g.fillRect(x + 9, y + 10, 2, 1);

    // Tiny pebbles
    g.fillStyle(PALETTE.stone.dark, 0.7);
    g.fillRect(x + 12, y + 12, 1, 1);
    g.fillRect(x + 2, y + 14, 1, 1);
  }

  // Building tile drawing methods
  private drawWoodenWallTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base planks
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Horizontal plank lines
    g.fillStyle(PALETTE.wood.dark, 1);
    for (let i = 0; i < TILE_SIZE; i += 4) {
      g.fillRect(x, y + i, TILE_SIZE, 1);
    }

    // Vertical grain lines
    g.fillStyle(PALETTE.wood.light, 0.4);
    g.fillRect(x + 3, y, 1, TILE_SIZE);
    g.fillRect(x + 8, y, 1, TILE_SIZE);
    g.fillRect(x + 13, y, 1, TILE_SIZE);

    // Highlight on top
    g.fillStyle(PALETTE.wood.highlight, 0.6);
    g.fillRect(x, y, TILE_SIZE, 2);

    // Dark edge on bottom
    g.fillStyle(PALETTE.wood.bark, 0.5);
    g.fillRect(x, y + TILE_SIZE - 2, TILE_SIZE, 2);
  }

  private drawStoneWallTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base stone
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Stone brick pattern
    g.fillStyle(PALETTE.stone.dark, 1);
    // Horizontal mortar lines
    g.fillRect(x, y + 5, TILE_SIZE, 1);
    g.fillRect(x, y + 10, TILE_SIZE, 1);
    // Vertical mortar lines (offset)
    g.fillRect(x + 7, y, 1, 5);
    g.fillRect(x + 3, y + 6, 1, 4);
    g.fillRect(x + 11, y + 6, 1, 4);
    g.fillRect(x + 7, y + 11, 1, 5);

    // Light highlights on bricks
    g.fillStyle(PALETTE.stone.light, 0.5);
    g.fillRect(x + 1, y + 1, 5, 2);
    g.fillRect(x + 9, y + 1, 5, 2);
    g.fillRect(x + 5, y + 7, 5, 2);
    g.fillRect(x + 1, y + 12, 5, 2);
    g.fillRect(x + 9, y + 12, 5, 2);
  }

  private drawWoodenFloorTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base wood
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Plank lines (horizontal for floor boards)
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y + 4, TILE_SIZE, 1);
    g.fillRect(x, y + 10, TILE_SIZE, 1);

    // Grain details
    g.fillStyle(PALETTE.wood.dark, 0.3);
    g.fillRect(x + 2, y + 1, 3, 1);
    g.fillRect(x + 10, y + 2, 2, 1);
    g.fillRect(x + 5, y + 6, 4, 1);
    g.fillRect(x + 1, y + 12, 2, 1);
    g.fillRect(x + 8, y + 13, 3, 1);

    // Subtle highlight
    g.fillStyle(PALETTE.wood.highlight, 0.3);
    g.fillRect(x + 6, y + 0, 4, 1);
    g.fillRect(x + 2, y + 5, 3, 1);
  }

  private drawStoneFloorTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base stone
    g.fillStyle(PALETTE.stone.light, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Tile pattern with mortar
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x, y + 7, TILE_SIZE, 1);
    g.fillRect(x + 7, y, 1, TILE_SIZE);

    // Subtle variation in tiles
    g.fillStyle(PALETTE.stone.highlight, 0.3);
    g.fillRect(x + 1, y + 1, 5, 5);
    g.fillRect(x + 9, y + 9, 5, 5);

    g.fillStyle(PALETTE.stone.dark, 0.2);
    g.fillRect(x + 9, y + 1, 5, 5);
    g.fillRect(x + 1, y + 9, 5, 5);
  }

  private drawWorkbenchTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Table legs
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 2, y + 10, 2, 6);
    g.fillRect(x + 12, y + 10, 2, 6);

    // Table surface
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 1, y + 6, 14, 4);

    // Surface highlight
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 2, y + 6, 12, 2);

    // Surface shadow
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 1, y + 9, 14, 1);

    // Tools on bench (hammer shape)
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 4, y + 4, 2, 3);
    g.fillRect(x + 3, y + 3, 4, 2);

    // Saw on bench
    g.fillStyle(PALETTE.stone.light, 1);
    g.fillRect(x + 9, y + 4, 4, 1);
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 11, y + 2, 2, 3);
  }

  private drawChestTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Shadow
    g.fillStyle(0x000000, 0.2);
    g.fillRect(x + 2, y + 13, 12, 2);

    // Main body
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 2, y + 7, 12, 7);

    // Body shadow
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 2, y + 11, 12, 3);

    // Lid
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 2, y + 5, 12, 3);

    // Lid highlight
    g.fillStyle(PALETTE.wood.highlight, 0.6);
    g.fillRect(x + 2, y + 5, 12, 1);

    // Metal trim/band
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 2, y + 7, 12, 1);
    g.fillRect(x + 7, y + 5, 2, 7);

    // Lock
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillRect(x + 7, y + 9, 2, 2);
    g.fillStyle(0xf9e076, 1);
    g.fillRect(x + 7, y + 9, 1, 1);
  }

  private drawFurnaceTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base stone structure
    g.fillStyle(PALETTE.stone.dark, 1);
    g.fillRect(x + 2, y + 4, 12, 12);

    // Main body
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 3, y + 5, 10, 10);

    // Opening (dark)
    g.fillStyle(0x1a1a1a, 1);
    g.fillRect(x + 5, y + 8, 6, 5);

    // Fire glow inside
    g.fillStyle(0xff6b35, 0.8);
    g.fillRect(x + 6, y + 10, 4, 2);
    g.fillStyle(0xffaa00, 0.9);
    g.fillRect(x + 7, y + 9, 2, 2);

    // Chimney
    g.fillStyle(PALETTE.stone.dark, 1);
    g.fillRect(x + 6, y + 1, 4, 4);
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 7, y + 2, 2, 2);

    // Stone texture
    g.fillStyle(PALETTE.stone.light, 0.3);
    g.fillRect(x + 4, y + 6, 2, 1);
    g.fillRect(x + 10, y + 6, 2, 1);
    g.fillRect(x + 3, y + 13, 2, 1);
    g.fillRect(x + 11, y + 13, 2, 1);
  }

  private drawWoodenDoorTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Door frame
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 1, y, 14, TILE_SIZE);

    // Door panels
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 2, y + 1, 12, 14);

    // Panel details
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 3, y + 2, 4, 5);
    g.fillRect(x + 9, y + 2, 4, 5);
    g.fillRect(x + 3, y + 9, 4, 5);
    g.fillRect(x + 9, y + 9, 4, 5);

    // Panel insets
    g.fillStyle(PALETTE.wood.dark, 0.4);
    g.fillRect(x + 4, y + 3, 2, 3);
    g.fillRect(x + 10, y + 3, 2, 3);
    g.fillRect(x + 4, y + 10, 2, 3);
    g.fillRect(x + 10, y + 10, 2, 3);

    // Door handle
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillRect(x + 11, y + 8, 2, 2);
    g.fillStyle(0xf9e076, 1);
    g.fillRect(x + 11, y + 8, 1, 1);
  }

  private drawWoodenWindowTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Window frame
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Glass panes (light blue)
    g.fillStyle(PALETTE.water.light, 0.8);
    g.fillRect(x + 2, y + 2, 5, 5);
    g.fillRect(x + 9, y + 2, 5, 5);
    g.fillRect(x + 2, y + 9, 5, 5);
    g.fillRect(x + 9, y + 9, 5, 5);

    // Glass highlights
    g.fillStyle(PALETTE.water.highlight, 0.6);
    g.fillRect(x + 2, y + 2, 2, 2);
    g.fillRect(x + 9, y + 2, 2, 2);

    // Frame details
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 7, y, 2, TILE_SIZE);
    g.fillRect(x, y + 7, TILE_SIZE, 2);

    // Frame highlight
    g.fillStyle(PALETTE.wood.light, 0.5);
    g.fillRect(x, y, TILE_SIZE, 1);
  }

  private drawWoodenFenceTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Fence posts
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 1, y + 4, 3, 12);
    g.fillRect(x + 12, y + 4, 3, 12);

    // Post tops (pointed)
    g.fillRect(x + 2, y + 2, 1, 2);
    g.fillRect(x + 13, y + 2, 1, 2);

    // Horizontal rails
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x, y + 6, TILE_SIZE, 2);
    g.fillRect(x, y + 11, TILE_SIZE, 2);

    // Rail shadows
    g.fillStyle(PALETTE.wood.dark, 0.5);
    g.fillRect(x, y + 8, TILE_SIZE, 1);
    g.fillRect(x, y + 13, TILE_SIZE, 1);

    // Post highlights
    g.fillStyle(PALETTE.wood.highlight, 0.5);
    g.fillRect(x + 1, y + 4, 1, 10);
    g.fillRect(x + 12, y + 4, 1, 10);
  }

  private drawWoodenStairsTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Background
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Stair steps (3 steps going up-right)
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y + 11, 5, 5);
    g.fillRect(x + 5, y + 6, 6, 10);
    g.fillRect(x + 11, y + 1, 5, 15);

    // Step tops (lighter)
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x, y + 11, 5, 2);
    g.fillRect(x + 5, y + 6, 6, 2);
    g.fillRect(x + 11, y + 1, 5, 2);

    // Step fronts (darker shadow)
    g.fillStyle(PALETTE.wood.dark, 0.6);
    g.fillRect(x + 4, y + 11, 1, 5);
    g.fillRect(x + 10, y + 6, 1, 10);
  }

  private drawWoodenRoofTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base roof color
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Shingle pattern (overlapping rows)
    g.fillStyle(PALETTE.wood.dark, 1);
    for (let row = 0; row < 4; row++) {
      const yPos = y + row * 4;
      const offset = row % 2 === 0 ? 0 : 4;
      g.fillRect(x + offset, yPos + 3, 4, 1);
      g.fillRect(x + offset + 8, yPos + 3, 4, 1);
    }

    // Shingle highlights
    g.fillStyle(PALETTE.wood.light, 0.5);
    for (let row = 0; row < 4; row++) {
      const yPos = y + row * 4;
      const offset = row % 2 === 0 ? 0 : 4;
      g.fillRect(x + offset, yPos, 4, 1);
      g.fillRect(x + offset + 8, yPos, 4, 1);
    }
  }

  private drawTorchTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Torch handle
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 6, y + 6, 4, 10);

    // Handle detail
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 6, y + 6, 1, 10);
    g.fillStyle(PALETTE.wood.light, 0.6);
    g.fillRect(x + 9, y + 7, 1, 8);

    // Flame base (orange)
    g.fillStyle(0xff6b35, 1);
    g.fillRect(x + 5, y + 3, 6, 4);

    // Flame middle (yellow-orange)
    g.fillStyle(0xffaa00, 1);
    g.fillRect(x + 6, y + 1, 4, 4);

    // Flame tip (bright yellow)
    g.fillStyle(0xffdd44, 1);
    g.fillRect(x + 7, y, 2, 3);

    // Flame highlights
    g.fillStyle(0xffeebb, 0.8);
    g.fillRect(x + 7, y + 1, 1, 1);
  }

  private drawBedTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Bed frame legs
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 1, y + 12, 2, 4);
    g.fillRect(x + 13, y + 12, 2, 4);

    // Bed frame
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y + 8, TILE_SIZE, 5);

    // Mattress
    g.fillStyle(0xf5f5dc, 1); // Beige/cream
    g.fillRect(x + 1, y + 5, 14, 4);

    // Pillow
    g.fillStyle(0xffffff, 1);
    g.fillRect(x + 1, y + 3, 5, 3);
    g.fillStyle(0xe8e8e8, 1);
    g.fillRect(x + 1, y + 5, 5, 1);

    // Blanket
    g.fillStyle(PALETTE.player.shirt, 1);
    g.fillRect(x + 6, y + 4, 9, 5);
    g.fillStyle(PALETTE.player.shirtLight, 0.6);
    g.fillRect(x + 6, y + 4, 9, 2);

    // Frame highlight
    g.fillStyle(PALETTE.wood.light, 0.5);
    g.fillRect(x, y + 8, TILE_SIZE, 1);
  }

  private drawTableTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Table legs
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 2, y + 9, 2, 7);
    g.fillRect(x + 12, y + 9, 2, 7);

    // Table top
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x, y + 5, TILE_SIZE, 4);

    // Table surface highlight
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 1, y + 5, 14, 2);

    // Surface shadow
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x, y + 8, TILE_SIZE, 1);

    // Leg details
    g.fillStyle(PALETTE.wood.mid, 0.8);
    g.fillRect(x + 3, y + 10, 1, 5);
    g.fillRect(x + 13, y + 10, 1, 5);
  }

  private drawChairTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Chair back
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 4, y + 1, 8, 8);

    // Back detail (slats)
    g.fillStyle(PALETTE.wood.dark, 0.4);
    g.fillRect(x + 6, y + 2, 1, 6);
    g.fillRect(x + 9, y + 2, 1, 6);

    // Back highlight
    g.fillStyle(PALETTE.wood.light, 0.5);
    g.fillRect(x + 4, y + 1, 8, 1);

    // Seat
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 3, y + 9, 10, 3);
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 3, y + 11, 10, 1);

    // Legs
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 3, y + 12, 2, 4);
    g.fillRect(x + 11, y + 12, 2, 4);

    // Leg highlights
    g.fillStyle(PALETTE.wood.mid, 0.7);
    g.fillRect(x + 4, y + 13, 1, 2);
    g.fillRect(x + 12, y + 13, 1, 2);
  }

  private drawMineEntranceTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Stone frame
    g.fillStyle(PALETTE.stone.dark, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Entrance opening (dark)
    g.fillStyle(0x0a0a0a, 1);
    g.fillRect(x + 3, y + 4, 10, 12);

    // Stone frame details
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 1, y + 1, 2, 14);
    g.fillRect(x + 13, y + 1, 2, 14);
    g.fillRect(x + 1, y + 1, 14, 3);

    // Arch at top
    g.fillStyle(PALETTE.stone.light, 1);
    g.fillRect(x + 3, y + 2, 10, 1);

    // Ladder hint inside
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 7, y + 6, 2, 8);
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 5, y + 8, 6, 1);
    g.fillRect(x + 5, y + 11, 6, 1);

    // Support beams
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 3, y + 4, 1, 12);
    g.fillRect(x + 12, y + 4, 1, 12);
  }

  private drawTownPathTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Cobblestone base
    g.fillStyle(PALETTE.stone.light, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Stone pattern
    g.fillStyle(PALETTE.stone.mid, 1);
    // Row 1
    g.fillRect(x + 1, y + 1, 6, 6);
    g.fillRect(x + 9, y + 1, 6, 6);
    // Row 2 (offset)
    g.fillRect(x + 5, y + 9, 6, 6);
    g.fillRect(x + 1, y + 9, 3, 6);
    g.fillRect(x + 12, y + 9, 3, 6);

    // Highlights
    g.fillStyle(PALETTE.stone.highlight, 0.5);
    g.fillRect(x + 2, y + 2, 2, 2);
    g.fillRect(x + 10, y + 2, 2, 2);
    g.fillRect(x + 6, y + 10, 2, 2);

    // Gaps/mortar
    g.fillStyle(PALETTE.dirt.mid, 0.7);
    g.fillRect(x + 7, y, 2, TILE_SIZE);
    g.fillRect(x, y + 7, TILE_SIZE, 2);
  }

  private drawHouseTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // House base
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x, y + 4, TILE_SIZE, 12);

    // Roof
    g.fillStyle(PALETTE.berry.dark, 1);
    g.fillRect(x, y, TILE_SIZE, 5);
    g.fillStyle(PALETTE.berry.mid, 1);
    g.fillRect(x + 2, y + 1, 12, 2);

    // Door
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 6, y + 8, 4, 8);
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillRect(x + 8, y + 11, 1, 1);

    // Window
    g.fillStyle(PALETTE.water.light, 0.8);
    g.fillRect(x + 2, y + 7, 3, 3);
    g.fillRect(x + 11, y + 7, 3, 3);
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 3, y + 7, 1, 3);
    g.fillRect(x + 12, y + 7, 1, 3);
  }

  private drawShopSignTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Post
    g.fillStyle(PALETTE.wood.mid, 1);
    g.fillRect(x + 7, y + 6, 2, 10);

    // Sign board
    g.fillStyle(PALETTE.wood.light, 1);
    g.fillRect(x + 2, y + 2, 12, 6);
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 2, y + 7, 12, 1);

    // Frame
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillRect(x + 2, y + 2, 12, 1);
    g.fillRect(x + 2, y + 2, 1, 5);
    g.fillRect(x + 13, y + 2, 1, 5);

    // Text representation (coin icon for shop)
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillCircle(x + 8, y + 5, 2);
  }

  private drawNPCTile(g: Phaser.GameObjects.Graphics, x: number, y: number, npcIndex: number): void {
    // NPC colors based on index
    const npcColors = [
      { hair: 0x4a4a4a, shirt: 0x8b0000, skin: 0xf5d0a9 }, // Mayor - gray hair, red suit
      { hair: 0x8b4513, shirt: 0x228b22, skin: 0xf5d0a9 }, // Shopkeeper - brown hair, green apron
      { hair: 0xffd700, shirt: 0xff69b4, skin: 0xffe4c4 }, // Farmer Girl - blonde, pink
      { hair: 0x2f2f2f, shirt: 0x8b4513, skin: 0xd2691e }, // Blacksmith - dark, brown
      { hair: 0xffffff, shirt: 0xffffff, skin: 0xf5deb3 }, // Doctor - white coat
      { hair: 0x4169e1, shirt: 0x4682b4, skin: 0xf5d0a9 }, // Fisherman - blue
      { hair: 0x9370db, shirt: 0xda70d6, skin: 0xffe4e1 }, // Artist - purple
      { hair: 0x2f4f4f, shirt: 0x708090, skin: 0xf5f5f5 }, // Scientist - gray
      { hair: 0x8b0000, shirt: 0x556b2f, skin: 0xd2b48c }, // Adventurer - red hair, green
      { hair: 0x000000, shirt: 0x1a1a1a, skin: 0xf5d0a9 }, // Rebel - black
      { hair: 0xa0522d, shirt: 0xf4a460, skin: 0xf5d0a9 }, // Carpenter - brown
      { hair: 0xdaa520, shirt: 0x8b4513, skin: 0xf5d0a9 }, // Rancher - golden brown
      { hair: 0x4b0082, shirt: 0x9400d3, skin: 0xe6e6fa }, // Wizard - purple
      { hair: 0x696969, shirt: 0x808080, skin: 0xd2b48c }, // Miner - gray
    ];

    const colors = npcColors[npcIndex] ?? npcColors[0]!;

    // Shadow
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(x + 8, y + 15, 8, 3);

    // Shoes
    g.fillStyle(0x3d2818, 1);
    g.fillRect(x + 5, y + 13, 2, 2);
    g.fillRect(x + 9, y + 13, 2, 2);

    // Pants/skirt
    g.fillStyle(0x1c3a5c, 1);
    g.fillRect(x + 5, y + 10, 6, 4);

    // Shirt body
    g.fillStyle(colors.shirt, 1);
    g.fillRect(x + 5, y + 6, 6, 5);

    // Arms
    g.fillStyle(colors.skin, 1);
    g.fillRect(x + 3, y + 7, 2, 4);
    g.fillRect(x + 11, y + 7, 2, 4);

    // Head
    g.fillStyle(colors.skin, 1);
    g.fillRect(x + 5, y + 1, 6, 6);

    // Hair
    g.fillStyle(colors.hair, 1);
    g.fillRect(x + 5, y + 0, 6, 2);
    g.fillRect(x + 5, y + 2, 1, 1);
    g.fillRect(x + 10, y + 2, 1, 1);

    // Eyes
    g.fillStyle(0x2d3748, 1);
    g.fillRect(x + 6, y + 3, 1, 1);
    g.fillRect(x + 9, y + 3, 1, 1);
  }

  private generateNPCs(): void {
    // Generate a spritesheet with all NPCs
    const g = this.make.graphics({ x: 0, y: 0 });
    const npcCount = 14;

    for (let i = 0; i < npcCount; i++) {
      this.drawNPCTile(g, i * TILE_SIZE, 0, i);
    }

    g.generateTexture('npcs', npcCount * TILE_SIZE, TILE_SIZE);
    g.destroy();

    // Add frame definitions
    const texture = this.textures.get('npcs');
    for (let i = 0; i < npcCount; i++) {
      texture.add(i, 0, i * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE);
    }
  }

  private generatePlayer(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Create 8 frames for player (2 per direction: standing, walking)
    // Frame layout: down-stand(0), down-walk(1), left-stand(2), left-walk(3),
    //               right-stand(4), right-walk(5), up-stand(6), up-walk(7)
    for (let dir = 0; dir < 4; dir++) {
      // Standing frame
      this.drawPlayerFrame(g, (dir * 2) * TILE_SIZE, 0, dir, false);
      // Walking frame
      this.drawPlayerFrame(g, (dir * 2 + 1) * TILE_SIZE, 0, dir, true);
    }

    g.generateTexture('player', 8 * TILE_SIZE, TILE_SIZE);
    g.destroy();

    // Add spritesheet frames
    const texture = this.textures.get('player');
    for (let i = 0; i < 8; i++) {
      texture.add(i, 0, i * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE);
    }
  }

  private generateEnemies(): void {
    this.generateSlime();
  }

  private generateSlime(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Create 4 frames: idle, stretch (pre-hop), squash (land), hurt
    for (let i = 0; i < 4; i++) {
      this.drawSlimeFrame(g, i * TILE_SIZE, 0, i);
    }

    g.generateTexture('slime', 4 * TILE_SIZE, TILE_SIZE);
    g.destroy();

    // Add spritesheet frames
    const texture = this.textures.get('slime');
    texture.add(0, 0, 0, 0, TILE_SIZE, TILE_SIZE);
    texture.add(1, 0, TILE_SIZE, 0, TILE_SIZE, TILE_SIZE);
    texture.add(2, 0, TILE_SIZE * 2, 0, TILE_SIZE, TILE_SIZE);
    texture.add(3, 0, TILE_SIZE * 3, 0, TILE_SIZE, TILE_SIZE);
  }

  private drawSlimeFrame(g: Phaser.GameObjects.Graphics, x: number, y: number, frame: number): void {
    const S = PALETTE.slime;

    // Adjust shape based on frame for squash/stretch
    let yOffset = 0;
    let bodyHeight = 10;
    let bodyWidth = 12;

    if (frame === 1) {
      // Stretched (pre-hop)
      yOffset = -2;
      bodyHeight = 12;
      bodyWidth = 10;
    } else if (frame === 2) {
      // Squashed (landing)
      yOffset = 2;
      bodyHeight = 8;
      bodyWidth = 14;
    }

    // Shadow
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(x + 8, y + 14, bodyWidth - 2, 4);

    // Main body
    g.fillStyle(S.mid, 1);
    g.fillEllipse(x + 8, y + 8 + yOffset, bodyWidth, bodyHeight);

    // Dark underside
    g.fillStyle(S.dark, 1);
    g.fillEllipse(x + 8, y + 10 + yOffset, bodyWidth - 2, bodyHeight / 2);

    // Light top
    g.fillStyle(S.light, 1);
    g.fillEllipse(x + 6, y + 6 + yOffset, 5, 4);

    // Highlight shine
    g.fillStyle(S.highlight, 1);
    g.fillRect(x + 4, y + 4 + yOffset, 2, 2);

    // Eyes
    g.fillStyle(S.eye, 1);
    g.fillRect(x + 5, y + 7 + yOffset, 2, 2);
    g.fillRect(x + 9, y + 7 + yOffset, 2, 2);

    // Eye shine
    g.fillStyle(0xffffff, 1);
    g.fillRect(x + 5, y + 7 + yOffset, 1, 1);
    g.fillRect(x + 9, y + 7 + yOffset, 1, 1);

    // Hurt frame: add white overlay
    if (frame === 3) {
      g.fillStyle(0xffffff, 0.6);
      g.fillEllipse(x + 8, y + 8 + yOffset, bodyWidth, bodyHeight);
    }
  }

  private drawPlayerFrame(g: Phaser.GameObjects.Graphics, x: number, y: number, direction: number, isWalking: boolean = false): void {
    const P = PALETTE.player;

    // Walking animation offsets for legs
    const legOffset = isWalking ? 1 : 0;
    const bodyBob = isWalking ? -1 : 0; // Slight bob up when walking

    // Shadow (slightly larger when walking to show motion)
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(x + 8, y + 15, isWalking ? 9 : 8, 3);

    // Shoes with walking animation
    g.fillStyle(P.shoes, 1);
    if (isWalking) {
      // One foot forward, one back for walking animation
      if (direction === 0 || direction === 3) { // Front/Back
        g.fillRect(x + 4, y + 13 - legOffset, 2, 2);
        g.fillRect(x + 10, y + 13 + legOffset, 2, 2);
      } else if (direction === 1) { // Left
        g.fillRect(x + 5, y + 12, 2, 3); // Foot stepping
        g.fillRect(x + 9, y + 14, 2, 1);
      } else { // Right
        g.fillRect(x + 5, y + 14, 2, 1);
        g.fillRect(x + 9, y + 12, 2, 3); // Foot stepping
      }
    } else {
      g.fillRect(x + 5, y + 13, 2, 2);
      g.fillRect(x + 9, y + 13, 2, 2);
    }

    // Pants with walking animation
    g.fillStyle(P.pants, 1);
    if (isWalking) {
      if (direction === 0 || direction === 3) { // Front/Back
        g.fillRect(x + 4, y + 10 + bodyBob, 3, 4);
        g.fillRect(x + 9, y + 10 + bodyBob, 3, 4);
      } else {
        g.fillRect(x + 5, y + 10 + bodyBob, 6, 4);
      }
    } else {
      g.fillRect(x + 5, y + 10, 6, 4);
    }
    g.fillStyle(P.pantsLight, 1);
    g.fillRect(x + 6, y + 10 + bodyBob, 2, 2);

    // Shirt body
    g.fillStyle(P.shirt, 1);
    g.fillRect(x + 5, y + 6 + bodyBob, 6, 5);
    g.fillStyle(P.shirtLight, 1);
    g.fillRect(x + 6, y + 6 + bodyBob, 3, 3);

    // Arms based on direction (with swing for walking)
    g.fillStyle(P.skin, 1);
    const armSwing = isWalking ? 1 : 0;
    if (direction === 1) { // Left
      g.fillRect(x + 3, y + 7 + bodyBob - armSwing, 2, 4);
      g.fillStyle(P.skinShadow, 1);
      g.fillRect(x + 3, y + 10 + bodyBob - armSwing, 2, 1);
    } else if (direction === 2) { // Right
      g.fillRect(x + 11, y + 7 + bodyBob + armSwing, 2, 4);
      g.fillStyle(P.skinShadow, 1);
      g.fillRect(x + 11, y + 10 + bodyBob + armSwing, 2, 1);
    } else { // Front/Back - both arms with opposite swing
      g.fillRect(x + 3, y + 7 + bodyBob - armSwing, 2, 4);
      g.fillRect(x + 11, y + 7 + bodyBob + armSwing, 2, 4);
      g.fillStyle(P.skinShadow, 1);
      g.fillRect(x + 3, y + 10 + bodyBob - armSwing, 2, 1);
      g.fillRect(x + 11, y + 10 + bodyBob + armSwing, 2, 1);
    }

    // Head
    g.fillStyle(P.skin, 1);
    g.fillRect(x + 5, y + 1 + bodyBob, 6, 6);
    g.fillStyle(P.skinShadow, 1);
    g.fillRect(x + 5, y + 5 + bodyBob, 6, 2);

    // Hair
    g.fillStyle(P.hair, 1);
    if (direction === 3) { // Back view
      g.fillRect(x + 5, y + 0 + bodyBob, 6, 4);
    } else {
      g.fillRect(x + 5, y + 0 + bodyBob, 6, 2);
      g.fillRect(x + 5, y + 2 + bodyBob, 1, 1);
      g.fillRect(x + 10, y + 2 + bodyBob, 1, 1);
    }
    g.fillStyle(P.hairHighlight, 1);
    g.fillRect(x + 7, y + 0 + bodyBob, 2, 1);

    // Face (front and sides only)
    if (direction !== 3) {
      // Eyes
      g.fillStyle(0x2d3748, 1);
      if (direction === 0) { // Front
        g.fillRect(x + 6, y + 3 + bodyBob, 1, 1);
        g.fillRect(x + 9, y + 3 + bodyBob, 1, 1);
        // Eye shine
        g.fillStyle(0xffffff, 1);
        g.fillRect(x + 6, y + 3 + bodyBob, 1, 1);
      } else if (direction === 1) { // Left
        g.fillRect(x + 6, y + 3 + bodyBob, 1, 1);
      } else { // Right
        g.fillRect(x + 9, y + 3 + bodyBob, 1, 1);
      }
    }
  }

  private generateUIElements(): void {
    this.generateUIPanel();
    this.generateItemSlot();
    this.generateHealthBar();
    this.generateMinimap();
    this.generateIcons();
  }

  private generateUIPanel(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Modern panel with subtle gradient
    g.fillStyle(PALETTE.ui.bg, 0.95);
    g.fillRoundedRect(0, 0, 200, 60, 8);

    g.lineStyle(1, PALETTE.ui.border, 1);
    g.strokeRoundedRect(0, 0, 200, 60, 8);

    // Inner glow effect
    g.lineStyle(1, PALETTE.ui.bgLight, 0.5);
    g.strokeRoundedRect(1, 1, 198, 58, 7);

    g.generateTexture('ui-panel', 200, 60);
    g.destroy();
  }

  private generateItemSlot(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    const size = 40;

    // Empty slot - modern dark style
    g.fillStyle(PALETTE.ui.bgDark, 0.9);
    g.fillRoundedRect(0, 0, size, size, 6);
    g.lineStyle(1, PALETTE.ui.border, 1);
    g.strokeRoundedRect(0, 0, size, size, 6);

    g.generateTexture('item-slot', size, size);
    g.clear();

    // Selected slot - border only (no fill to keep icons visible)
    // Accent border
    g.lineStyle(3, PALETTE.ui.accent, 1);
    g.strokeRoundedRect(1, 1, size - 2, size - 2, 5);

    // Inner glow effect
    g.lineStyle(1, PALETTE.ui.accentLight, 0.6);
    g.strokeRoundedRect(3, 3, size - 6, size - 6, 4);

    g.generateTexture('item-slot-selected', size, size);
    g.destroy();
  }

  private generateHealthBar(): void {
    const g = this.make.graphics({ x: 0, y: 0 });

    // Bar background
    g.fillStyle(PALETTE.ui.bgDark, 0.95);
    g.fillRoundedRect(0, 0, 120, 16, 4);
    g.lineStyle(1, PALETTE.ui.border, 1);
    g.strokeRoundedRect(0, 0, 120, 16, 4);

    g.generateTexture('bar-bg', 120, 16);
    g.clear();

    // Health fill with gradient effect
    g.fillStyle(PALETTE.ui.health, 1);
    g.fillRoundedRect(0, 0, 116, 12, 3);
    g.fillStyle(PALETTE.ui.healthLight, 0.5);
    g.fillRoundedRect(0, 0, 116, 6, 3);

    g.generateTexture('health-fill', 116, 12);
    g.clear();

    // Stamina fill
    g.fillStyle(PALETTE.ui.stamina, 1);
    g.fillRoundedRect(0, 0, 116, 12, 3);
    g.fillStyle(PALETTE.ui.staminaLight, 0.5);
    g.fillRoundedRect(0, 0, 116, 6, 3);

    g.generateTexture('stamina-fill', 116, 12);
    g.destroy();
  }

  private generateMinimap(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    const size = 100;

    // Modern minimap frame
    g.fillStyle(PALETTE.ui.bg, 0.95);
    g.fillRoundedRect(0, 0, size, size, 8);
    g.lineStyle(2, PALETTE.ui.border, 1);
    g.strokeRoundedRect(0, 0, size, size, 8);

    // Inner border for map area
    g.lineStyle(1, PALETTE.ui.bgLight, 1);
    g.strokeRoundedRect(4, 4, size - 8, size - 8, 6);

    g.generateTexture('minimap-frame', size, size);
    g.destroy();
  }

  private generateIcons(): void {
    const g = this.make.graphics({ x: 0, y: 0 });
    const iconSize = 16;

    // Heart icon
    this.drawHeartIcon(g, iconSize);
    g.generateTexture('icon-heart', iconSize, iconSize);
    g.clear();

    // Energy icon
    this.drawEnergyIcon(g, iconSize);
    g.generateTexture('icon-energy', iconSize, iconSize);
    g.clear();

    // Hunger icon
    this.drawHungerIcon(g, iconSize);
    g.generateTexture('icon-hunger', iconSize, iconSize);
    g.clear();

    // Coin icon
    this.drawCoinIcon(g, iconSize);
    g.generateTexture('icon-coin', iconSize, iconSize);
    g.clear();

    // Clock icon
    this.drawClockIcon(g, iconSize);
    g.generateTexture('icon-clock', iconSize, iconSize);
    g.destroy();
  }

  private drawHeartIcon(g: Phaser.GameObjects.Graphics, _size: number): void {
    g.fillStyle(PALETTE.ui.health, 1);
    // Heart shape
    g.fillRect(2, 4, 4, 4);
    g.fillRect(10, 4, 4, 4);
    g.fillRect(1, 5, 6, 5);
    g.fillRect(9, 5, 6, 5);
    g.fillRect(3, 9, 10, 3);
    g.fillRect(4, 11, 8, 2);
    g.fillRect(6, 13, 4, 1);
    g.fillRect(7, 14, 2, 1);
    // Highlight
    g.fillStyle(PALETTE.ui.healthLight, 1);
    g.fillRect(3, 5, 2, 2);
  }

  private drawEnergyIcon(g: Phaser.GameObjects.Graphics, _size: number): void {
    g.fillStyle(PALETTE.ui.stamina, 1);
    // Lightning bolt
    g.fillRect(8, 1, 4, 2);
    g.fillRect(6, 3, 4, 2);
    g.fillRect(4, 5, 4, 2);
    g.fillRect(6, 7, 6, 2);
    g.fillRect(5, 9, 4, 2);
    g.fillRect(4, 11, 3, 2);
    g.fillRect(3, 13, 2, 2);
    // Highlight
    g.fillStyle(PALETTE.ui.staminaLight, 1);
    g.fillRect(8, 1, 2, 1);
    g.fillRect(6, 3, 2, 1);
  }

  private drawCoinIcon(g: Phaser.GameObjects.Graphics, _size: number): void {
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillCircle(8, 8, 6);
    g.fillStyle(0xf9e076, 1);
    g.fillCircle(7, 7, 4);
    g.fillStyle(PALETTE.ui.gold, 1);
    g.fillCircle(8, 8, 2);
  }

  private drawClockIcon(g: Phaser.GameObjects.Graphics, _size: number): void {
    g.fillStyle(PALETTE.ui.textDim, 1);
    g.fillCircle(8, 8, 6);
    g.fillStyle(PALETTE.ui.bg, 1);
    g.fillCircle(8, 8, 4);
    g.fillStyle(PALETTE.ui.textDim, 1);
    // Clock hands
    g.fillRect(7, 4, 2, 5);
    g.fillRect(7, 7, 4, 2);
  }

  private drawHungerIcon(g: Phaser.GameObjects.Graphics, _size: number): void {
    // Drumstick / food icon (orange/amber color)
    const hungerColor = 0xf59e0b; // Amber
    const hungerLight = 0xfbbf24;
    const boneColor = 0xf5f5f4;

    // Meat part (rounded shape)
    g.fillStyle(hungerColor, 1);
    g.fillCircle(6, 8, 5);
    g.fillRect(6, 5, 6, 6);
    g.fillCircle(10, 8, 4);

    // Meat highlight
    g.fillStyle(hungerLight, 1);
    g.fillCircle(5, 7, 2);

    // Bone end
    g.fillStyle(boneColor, 1);
    g.fillRect(11, 7, 4, 2);
    g.fillCircle(14, 6, 1.5);
    g.fillCircle(14, 10, 1.5);
  }

  private generateCustomTiles(): void {
    // Generate high-quality custom rock texture
    const rockG = this.make.graphics({ x: 0, y: 0 });
    this.drawRockTile(rockG, 0, 0);
    rockG.generateTexture('rock-custom', TILE_SIZE, TILE_SIZE);
    rockG.destroy();

    // Generate custom rubble texture
    const rubbleG = this.make.graphics({ x: 0, y: 0 });
    this.drawRubbleTile(rubbleG, 0, 0);
    rubbleG.generateTexture('rubble-custom', TILE_SIZE, TILE_SIZE);
    rubbleG.destroy();

    // Generate custom water texture
    const waterG = this.make.graphics({ x: 0, y: 0 });
    this.drawWaterTile(waterG, 0, 0);
    waterG.generateTexture('water-custom', TILE_SIZE, TILE_SIZE);
    waterG.destroy();
  }

  // ===== NEW BIOME TILES =====

  private drawSnowTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base snow color - bright white/blue
    g.fillStyle(0xf0f8ff, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Subtle texture with sparkles
    for (let py = 0; py < TILE_SIZE; py += 3) {
      for (let px = 0; px < TILE_SIZE; px += 3) {
        if (Math.random() > 0.7) {
          g.fillStyle(0xffffff, 0.9);
          g.fillRect(x + px, y + py, 1, 1);
        }
      }
    }

    // Shadow areas
    g.fillStyle(0xe0e8f0, 0.3);
    g.fillRect(x + 1, y + TILE_SIZE - 3, 5, 2);
    g.fillRect(x + 10, y + 2, 4, 2);
  }

  private drawMudTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Dark muddy brown
    g.fillStyle(0x3d2f1f, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Wet texture
    for (let py = 0; py < TILE_SIZE; py += 2) {
      for (let px = 0; px < TILE_SIZE; px += 2) {
        const noise = Math.sin(px * 0.6) * Math.cos(py * 0.4);
        if (noise > 0.3) {
          g.fillStyle(0x4a3525, 0.7);
          g.fillRect(x + px, y + py, 1, 1);
        }
      }
    }

    // Water puddles
    g.fillStyle(0x2d5a8a, 0.5);
    g.fillRect(x + 3, y + 5, 4, 3);
    g.fillRect(x + 9, y + 11, 3, 2);
  }

  private drawPineTreeTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Darker green for pine
    const pineGreen = 0x2d4a35;
    const darkPine = 0x1f3525;

    // Trunk
    g.fillStyle(PALETTE.wood.dark, 1);
    g.fillRect(x + 7, y + 10, 2, 6);

    // Pine cone shape (triangular)
    g.fillStyle(pineGreen, 1);
    g.fillRect(x + 5, y + 9, 6, 2);
    g.fillRect(x + 4, y + 7, 8, 2);
    g.fillRect(x + 3, y + 5, 10, 2);
    g.fillRect(x + 2, y + 3, 12, 2);

    // Dark shading
    g.fillStyle(darkPine, 0.6);
    g.fillRect(x + 2, y + 4, 1, 1);
    g.fillRect(x + 3, y + 6, 1, 1);
    g.fillRect(x + 4, y + 8, 1, 1);
  }

  private drawMushroomTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Mushroom cap - red with white spots
    g.fillStyle(0xc43058, 1);
    g.fillRect(x + 5, y + 9, 6, 4);
    g.fillRect(x + 4, y + 10, 8, 2);

    // White spots
    g.fillStyle(0xffffff, 1);
    g.fillRect(x + 6, y + 10, 2, 2);
    g.fillRect(x + 10, y + 11, 1, 1);

    // Stem
    g.fillStyle(0xf5e0a0, 1);
    g.fillRect(x + 7, y + 13, 2, 3);
  }

  private drawCactusTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Cactus green
    const cactusGreen = 0x5a8f4a;
    const darkGreen = 0x3d6b35;

    // Main body
    g.fillStyle(cactusGreen, 1);
    g.fillRect(x + 6, y + 6, 4, 10);

    // Arms
    g.fillRect(x + 4, y + 9, 2, 4);
    g.fillRect(x + 10, y + 9, 2, 4);

    // Dark outline
    g.fillStyle(darkGreen, 1);
    g.lineStyle(1, darkGreen);
    g.strokeRect(x + 6, y + 6, 4, 10);

    // Spikes
    g.fillStyle(0xffffff, 0.8);
    for (let i = 0; i < 5; i++) {
      g.fillRect(x + 7, y + 7 + i * 2, 1, 1);
    }
  }

  private drawDeadBushTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Dead brown branches
    g.fillStyle(0x6b4d35, 1);
    g.fillRect(x + 7, y + 10, 2, 6);

    // Thin branches
    g.fillRect(x + 5, y + 11, 2, 1);
    g.fillRect(x + 9, y + 11, 2, 1);
    g.fillRect(x + 4, y + 9, 1, 2);
    g.fillRect(x + 11, y + 9, 1, 2);

    // Dry twigs
    g.fillStyle(0x8c6845, 0.8);
    g.fillRect(x + 6, y + 8, 4, 1);
    g.fillRect(x + 8, y + 13, 1, 2);
  }

  private drawReedsTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Tall swamp grass
    g.fillStyle(0x5a8f4a, 1);

    // Multiple reeds
    for (let i = 0; i < 4; i++) {
      const reedX = x + 3 + i * 3;
      g.fillRect(reedX, y + 5, 1, 11);
      g.fillRect(reedX, y + 4, 1, 1);
    }

    // Reed heads
    g.fillStyle(0x7ab35f, 1);
    g.fillRect(x + 3, y + 3, 2, 2);
    g.fillRect(x + 6, y + 2, 2, 2);
    g.fillRect(x + 9, y + 3, 2, 2);
    g.fillRect(x + 12, y + 4, 2, 2);
  }

  private drawFlowerTile(g: Phaser.GameObjects.Graphics, x: number, y: number, color: 'red' | 'yellow'): void {
    const flowerColor = color === 'red' ? 0xe74c3c : 0xf4d03f;

    // Stem
    g.fillStyle(0x5a8f4a, 1);
    g.fillRect(x + 7, y + 10, 1, 6);

    // Flower petals (simple cross pattern)
    g.fillStyle(flowerColor, 1);
    g.fillRect(x + 6, y + 9, 3, 3); // Center + petals
    g.fillRect(x + 7, y + 8, 1, 1); // Top petal
    g.fillRect(x + 7, y + 12, 1, 1); // Bottom petal
    g.fillRect(x + 5, y + 10, 1, 1); // Left petal
    g.fillRect(x + 9, y + 10, 1, 1); // Right petal

    // Center
    g.fillStyle(0xf4d03f, 1);
    g.fillRect(x + 7, y + 10, 1, 1);
  }

  private drawShellTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Shell - spiral pattern
    g.fillStyle(0xf5e0a0, 1);
    g.fillRect(x + 6, y + 11, 4, 4);

    // Spiral detail
    g.fillStyle(0xdcb868, 1);
    g.fillRect(x + 7, y + 12, 2, 2);
    g.fillRect(x + 8, y + 13, 1, 1);

    // Shadow
    g.fillStyle(0xc4a050, 0.5);
    g.fillRect(x + 6, y + 14, 4, 1);
  }

  private drawDriftwoodTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Weathered wood log
    g.fillStyle(0x8c6845, 1);
    g.fillRect(x + 2, y + 11, 12, 3);

    // Wood grain
    g.fillStyle(0x6b4d35, 0.6);
    g.fillRect(x + 3, y + 11, 1, 3);
    g.fillRect(x + 6, y + 11, 1, 3);
    g.fillRect(x + 9, y + 11, 1, 3);
    g.fillRect(x + 12, y + 11, 1, 3);

    // Highlights
    g.fillStyle(0xa88560, 0.8);
    g.fillRect(x + 2, y + 11, 12, 1);
  }

  private drawOreTile(g: Phaser.GameObjects.Graphics, x: number, y: number, type: 'copper' | 'iron' | 'gold'): void {
    // Base rock
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Ore veins
    let oreColor: number;
    switch (type) {
      case 'copper':
        oreColor = 0xb87333;
        break;
      case 'iron':
        oreColor = 0x708090;
        break;
      case 'gold':
        oreColor = 0xffd700;
        break;
    }

    // Ore deposits
    g.fillStyle(oreColor, 1);
    g.fillRect(x + 4, y + 5, 3, 2);
    g.fillRect(x + 9, y + 8, 2, 3);
    g.fillRect(x + 3, y + 11, 2, 2);
    g.fillRect(x + 10, y + 13, 2, 1);

    // Sparkle
    g.fillStyle(0xffffff, 0.7);
    g.fillRect(x + 5, y + 6, 1, 1);
    g.fillRect(x + 10, y + 9, 1, 1);
  }

  private drawCrystalTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Base rock
    g.fillStyle(PALETTE.stone.dark, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Crystal formations (pink/purple)
    const crystalColor = 0xda70d6;
    const crystalLight = 0xff99ff;

    // Main crystal
    g.fillStyle(crystalColor, 1);
    g.fillRect(x + 6, y + 6, 4, 8);
    g.fillRect(x + 7, y + 5, 2, 1);

    // Side crystals
    g.fillRect(x + 4, y + 10, 2, 4);
    g.fillRect(x + 10, y + 9, 2, 5);

    // Highlights
    g.fillStyle(crystalLight, 0.9);
    g.fillRect(x + 7, y + 7, 1, 5);
    g.fillRect(x + 8, y + 8, 1, 1);

    // Sparkles
    g.fillStyle(0xffffff, 1);
    g.fillRect(x + 7, y + 6, 1, 1);
    g.fillRect(x + 8, y + 10, 1, 1);
  }

  private drawCaveEntranceTile(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    // Rock surrounding
    g.fillStyle(PALETTE.stone.dark, 1);
    g.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Dark cave opening
    g.fillStyle(0x000000, 1);
    g.fillRect(x + 4, y + 6, 8, 8);

    // Cave mouth detail
    g.fillStyle(PALETTE.stone.mid, 1);
    g.fillRect(x + 3, y + 5, 10, 1);
    g.fillRect(x + 3, y + 14, 10, 1);
    g.fillRect(x + 3, y + 6, 1, 8);
    g.fillRect(x + 12, y + 6, 1, 8);

    // Depth shading
    g.fillStyle(0x1a1a1a, 1);
    g.fillRect(x + 5, y + 7, 6, 6);
  }

  private createAnimations(): void {
    // Player idle animations (8-frame layout: down 0-1, left 2-3, right 4-5, up 6-7)
    this.anims.create({
      key: 'player-idle-down',
      frames: [{ key: 'player', frame: 0 }],
      frameRate: 1,
    });
    this.anims.create({
      key: 'player-idle-left',
      frames: [{ key: 'player', frame: 2 }],
      frameRate: 1,
    });
    this.anims.create({
      key: 'player-idle-right',
      frames: [{ key: 'player', frame: 4 }],
      frameRate: 1,
    });
    this.anims.create({
      key: 'player-idle-up',
      frames: [{ key: 'player', frame: 6 }],
      frameRate: 1,
    });

    // Player walking animations (2-frame cycle for each direction)
    this.anims.create({
      key: 'player-walk-down',
      frames: [
        { key: 'player', frame: 0 },
        { key: 'player', frame: 1 },
      ],
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'player-walk-left',
      frames: [
        { key: 'player', frame: 2 },
        { key: 'player', frame: 3 },
      ],
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'player-walk-right',
      frames: [
        { key: 'player', frame: 4 },
        { key: 'player', frame: 5 },
      ],
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'player-walk-up',
      frames: [
        { key: 'player', frame: 6 },
        { key: 'player', frame: 7 },
      ],
      frameRate: 8,
      repeat: -1,
    });

    // Slime animations
    this.anims.create({
      key: 'slime-idle',
      frames: [{ key: 'slime', frame: 0 }],
      frameRate: 1,
    });
    this.anims.create({
      key: 'slime-hop',
      frames: [
        { key: 'slime', frame: 1 },
        { key: 'slime', frame: 0 },
        { key: 'slime', frame: 2 },
        { key: 'slime', frame: 0 },
      ],
      frameRate: 12,
    });
    this.anims.create({
      key: 'slime-hurt',
      frames: [{ key: 'slime', frame: 3 }],
      frameRate: 1,
    });
  }
}
