import Phaser from 'phaser';
import { TILE_SIZE, MULTIPLAYER } from '../config';
import { Direction } from '../systems/InputManager';
import { PlayerState } from '../multiplayer/types';

export interface GridPosition {
  x: number;
  y: number;
}

// Frame indices for 8-frame player sprite
const PLAYER_FRAMES = {
  [Direction.DOWN]: { stand: 0, walk: 1 },
  [Direction.LEFT]: { stand: 2, walk: 3 },
  [Direction.RIGHT]: { stand: 4, walk: 5 },
  [Direction.UP]: { stand: 6, walk: 7 },
};

export class RemotePlayer {
  private scene: Phaser.Scene;
  private sprite: Phaser.GameObjects.Sprite;
  private shadow: Phaser.GameObjects.Ellipse;
  private nameLabel: Phaser.GameObjects.Text;
  private healthBar: Phaser.GameObjects.Graphics;

  private gridPosition: GridPosition;
  private targetPosition: GridPosition;
  private pixelPosition: { x: number; y: number };
  private facing: Direction = Direction.DOWN;
  private playerColor: number;
  private playerId: string;
  private playerName: string;
  private health: number = 100;
  private maxHealth: number = 100;
  private isInterpolating: boolean = false;

  constructor(scene: Phaser.Scene, state: PlayerState) {
    this.scene = scene;
    this.playerId = state.id;
    this.playerName = state.name;
    this.playerColor = state.color;
    this.gridPosition = { x: state.x, y: state.y };
    this.targetPosition = { x: state.x, y: state.y };
    this.health = state.health;
    this.maxHealth = state.maxHealth;
    this.facing = state.facing;

    // Calculate pixel position
    const pixelX = state.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = state.y * TILE_SIZE + TILE_SIZE / 2;
    this.pixelPosition = { x: pixelX, y: pixelY };

    // Create shadow underneath player
    this.shadow = scene.add.ellipse(pixelX, pixelY + 6, 12, 6, 0x000000, 0.3);
    this.shadow.setDepth(9);

    // Create sprite with tint
    this.sprite = scene.add.sprite(pixelX, pixelY, 'player', 0);
    this.sprite.setDepth(10);
    this.sprite.setTint(this.playerColor);

    // Create name label above sprite
    this.nameLabel = scene.add.text(pixelX, pixelY - TILE_SIZE, this.playerName, {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    });
    this.nameLabel.setOrigin(0.5, 1);
    this.nameLabel.setDepth(11);

    // Create health bar
    this.healthBar = scene.add.graphics();
    this.healthBar.setDepth(11);
    this.updateHealthBar();

    // Set initial animation frame
    this.updateAnimation();
  }

  // Update from network state
  updateFromNetwork(state: PlayerState): void {
    // Update target position for interpolation
    if (state.x !== this.targetPosition.x || state.y !== this.targetPosition.y) {
      this.targetPosition = { x: state.x, y: state.y };
      this.startInterpolation();
    }

    // Update facing and animation
    if (state.facing !== this.facing) {
      this.facing = state.facing;
      this.updateAnimation();
    }

    // Update health
    if (state.health !== this.health) {
      this.health = state.health;
      this.updateHealthBar();
    }
  }

  // Start interpolating to target position
  private startInterpolation(): void {
    if (this.isInterpolating) {
      // Stop current tween - must use pixelPosition as that's the tween target
      this.scene.tweens.killTweensOf(this.pixelPosition);
    }

    this.isInterpolating = true;
    this.updateAnimation(); // Switch to walking frame
    const targetPixelX = this.targetPosition.x * TILE_SIZE + TILE_SIZE / 2;
    const targetPixelY = this.targetPosition.y * TILE_SIZE + TILE_SIZE / 2;

    // Calculate distance for duration
    const dx = targetPixelX - this.pixelPosition.x;
    const dy = targetPixelY - this.pixelPosition.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Teleport if too far (more than 3 tiles) or if this is likely the first position update
    if (distance > TILE_SIZE * 3 || (this.gridPosition.x === 0 && this.gridPosition.y === 0 && distance > TILE_SIZE)) {
      // Teleport directly
      this.pixelPosition = { x: targetPixelX, y: targetPixelY };
      this.gridPosition = { ...this.targetPosition };
      this.sprite.setPosition(targetPixelX, targetPixelY);
      this.shadow.setPosition(targetPixelX, targetPixelY + 6);
      this.updateUIPositions();
      this.isInterpolating = false;
      this.updateAnimation(); // Switch back to standing frame
      return;
    }

    // Smooth interpolation
    const duration = MULTIPLAYER.INTERPOLATION_DELAY;

    this.scene.tweens.add({
      targets: this.pixelPosition,
      x: targetPixelX,
      y: targetPixelY,
      duration,
      ease: 'Linear',
      onUpdate: () => {
        this.sprite.setPosition(this.pixelPosition.x, this.pixelPosition.y);
        this.shadow.setPosition(this.pixelPosition.x, this.pixelPosition.y + 6);
        this.updateUIPositions();
      },
      onComplete: () => {
        this.gridPosition = { ...this.targetPosition };
        this.isInterpolating = false;
        this.updateAnimation(); // Switch back to standing frame
      },
    });
  }

  // Update sprite animation based on facing direction
  private updateAnimation(): void {
    const frames = PLAYER_FRAMES[this.facing];
    // Use walking frame if interpolating, standing frame otherwise
    this.sprite.setFrame(this.isInterpolating ? frames.walk : frames.stand);
  }

  // Update name label and health bar positions
  private updateUIPositions(): void {
    this.nameLabel.setPosition(this.pixelPosition.x, this.pixelPosition.y - TILE_SIZE);
    this.updateHealthBar();
  }

  // Draw health bar
  private updateHealthBar(): void {
    this.healthBar.clear();

    const barWidth = 16;
    const barHeight = 3;
    const x = this.pixelPosition.x - barWidth / 2;
    const y = this.pixelPosition.y - TILE_SIZE - 4;

    // Background
    this.healthBar.fillStyle(0x000000, 0.5);
    this.healthBar.fillRect(x, y, barWidth, barHeight);

    // Health fill
    const healthPercent = this.health / this.maxHealth;
    const healthColor = healthPercent > 0.5 ? 0x22c55e : healthPercent > 0.25 ? 0xf59e0b : 0xef4444;
    this.healthBar.fillStyle(healthColor, 1);
    this.healthBar.fillRect(x, y, barWidth * healthPercent, barHeight);
  }

  // Update called every frame
  update(_delta: number): void {
    // Additional per-frame updates if needed
  }

  // Getters
  getId(): string {
    return this.playerId;
  }

  getName(): string {
    return this.playerName;
  }

  getColor(): number {
    return this.playerColor;
  }

  getGridPosition(): GridPosition {
    return { ...this.gridPosition };
  }

  getSprite(): Phaser.GameObjects.Sprite {
    return this.sprite;
  }

  // Clean up
  destroy(): void {
    this.scene.tweens.killTweensOf(this.pixelPosition);
    this.shadow.destroy();
    this.sprite.destroy();
    this.nameLabel.destroy();
    this.healthBar.destroy();
  }
}
