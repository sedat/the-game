import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { FarmScene } from './scenes/FarmScene';
import { UIScene } from './scenes/UIScene';

export const TILE_SIZE = 16;
export const MAP_WIDTH = 128; // Increased for biome variety
export const MAP_HEIGHT = 128;
export const GAME_WIDTH = window.innerWidth;
export const GAME_HEIGHT = window.innerHeight;

// Multiplayer configuration
export const MULTIPLAYER = {
  MAX_PLAYERS: 4,
  POSITION_BROADCAST_RATE: 50, // ms between position broadcasts (20Hz)
  INTERPOLATION_DELAY: 50, // ms delay for smooth interpolation
  PLAYER_TIMEOUT: 5000, // ms before considering player disconnected
  PLAYER_COLORS: [0x22c55e, 0x3b82f6, 0xf59e0b, 0xef4444], // Green, Blue, Orange, Red
};

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#0f172a',
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: '100%',
    height: '100%',
  },
  render: {
    pixelArt: true,
    antialias: false,
    roundPixels: true,
  },
  scene: [BootScene, FarmScene, UIScene],
};
