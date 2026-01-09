import Phaser from 'phaser';
import { TILE_SIZE } from '../config';
import { Direction } from '../systems/InputManager';
import type { TileManager } from '../world/TileManager';

export interface GridPosition {
  x: number;
  y: number;
}

// Network state for multiplayer synchronization
export interface NetworkPlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  facing: Direction;
  health: number;
  maxHealth: number;
  isMoving: boolean;
  color: number;
}

// Frame indices for 8-frame player sprite
const PLAYER_FRAMES = {
  [Direction.DOWN]: { stand: 0, walk: 1 },
  [Direction.LEFT]: { stand: 2, walk: 3 },
  [Direction.RIGHT]: { stand: 4, walk: 5 },
  [Direction.UP]: { stand: 6, walk: 7 },
};

export class Player {
  private scene: Phaser.Scene;
  private sprite: Phaser.GameObjects.Sprite;
  private shadow: Phaser.GameObjects.Ellipse;
  private gridPosition: GridPosition;
  private isMoving: boolean = false;
  private moveSpeed: number = 180; // pixels per second (increased for better feel)
  private tileManager: TileManager;
  private facing: Direction = Direction.DOWN;

  // Combat properties
  private health: number = 100;
  private maxHealth: number = 100;
  private isInvincible: boolean = false;
  private isDead: boolean = false;

  // Multiplayer identity
  private playerId: string = '';
  private playerName: string = 'Player';
  private playerColor: number = 0x22c55e;

  constructor(scene: Phaser.Scene, tileManager: TileManager, startX: number, startY: number) {
    this.scene = scene;
    this.tileManager = tileManager;
    this.gridPosition = { x: startX, y: startY };

    // Create sprite at grid position
    const pixelX = startX * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = startY * TILE_SIZE + TILE_SIZE / 2;

    // Create shadow underneath player
    this.shadow = scene.add.ellipse(pixelX, pixelY + 6, 12, 6, 0x000000, 0.3);
    this.shadow.setDepth(9);

    this.sprite = scene.add.sprite(pixelX, pixelY, 'player', 0);
    this.sprite.setDepth(10);
  }

  move(direction: Direction): boolean {
    if (this.isMoving || this.isDead) return false;

    this.facing = direction;

    const targetPos = this.getTargetPosition(direction);

    // Check if target is walkable
    if (!this.tileManager.isWalkable(targetPos.x, targetPos.y)) {
      this.playBumpAnimation(direction);
      return false;
    }

    this.isMoving = true;
    this.gridPosition = targetPos;

    const targetPixelX = targetPos.x * TILE_SIZE + TILE_SIZE / 2;
    const targetPixelY = targetPos.y * TILE_SIZE + TILE_SIZE / 2;

    const distance = TILE_SIZE;
    const duration = (distance / this.moveSpeed) * 1000;

    // Play walking animation
    this.playWalkAnimation();

    // Tween sprite position with smooth easing
    this.scene.tweens.add({
      targets: this.sprite,
      x: targetPixelX,
      y: targetPixelY,
      duration,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.isMoving = false;
        this.updateAnimation(); // Return to standing frame
      },
    });

    // Tween shadow position
    this.scene.tweens.add({
      targets: this.shadow,
      x: targetPixelX,
      y: targetPixelY + 6,
      duration,
      ease: 'Cubic.easeOut',
    });

    return true;
  }

  private playWalkAnimation(): void {
    const animKey = `player-walk-${this.facing}`;
    this.sprite.play(animKey, true);
  }

  private playBumpAnimation(direction: Direction): void {
    // Small bump towards blocked tile
    const bumpDistance = 2;
    let bumpX = this.sprite.x;
    let bumpY = this.sprite.y;

    switch (direction) {
      case Direction.UP:
        bumpY -= bumpDistance;
        break;
      case Direction.DOWN:
        bumpY += bumpDistance;
        break;
      case Direction.LEFT:
        bumpX -= bumpDistance;
        break;
      case Direction.RIGHT:
        bumpX += bumpDistance;
        break;
    }

    // Update facing direction
    this.updateAnimation();

    // Bump forward then back
    this.scene.tweens.add({
      targets: this.sprite,
      x: bumpX,
      y: bumpY,
      duration: 50,
      ease: 'Quad.easeOut',
      yoyo: true,
    });

    // Small camera shake for feedback
    this.scene.cameras.main.shake(50, 0.002);
  }

  private getTargetPosition(direction: Direction): GridPosition {
    const { x, y } = this.gridPosition;
    switch (direction) {
      case Direction.UP:
        return { x, y: y - 1 };
      case Direction.DOWN:
        return { x, y: y + 1 };
      case Direction.LEFT:
        return { x: x - 1, y };
      case Direction.RIGHT:
        return { x: x + 1, y };
    }
  }

  private updateAnimation(): void {
    // Stop any playing animation and set to standing frame
    this.sprite.stop();
    const frames = PLAYER_FRAMES[this.facing];
    this.sprite.setFrame(frames.stand);
  }

  getFacingTile(): GridPosition {
    return this.getTargetPosition(this.facing);
  }

  getGridPosition(): GridPosition {
    return { ...this.gridPosition };
  }

  getSprite(): Phaser.GameObjects.Sprite {
    return this.sprite;
  }

  canMove(): boolean {
    return !this.isMoving;
  }

  getFacing(): Direction {
    return this.facing;
  }

  setFacing(direction: Direction): void {
    this.facing = direction;
    this.updateAnimation();
  }

  // Combat methods
  takeDamage(amount: number): { newHealth: number; died: boolean } {
    if (this.isInvincible || this.isDead) {
      return { newHealth: this.health, died: false };
    }

    this.health = Math.max(0, this.health - amount);
    const died = this.health <= 0;

    // Visual feedback for damage
    this.playDamageEffect();

    if (died) {
      this.isDead = true;
      this.playDeathAnimation();
      this.scene.events.emit('player-died', { cause: 'combat' });
    }

    return { newHealth: this.health, died };
  }

  private playDamageEffect(): void {
    // Screen flash red
    this.scene.cameras.main.flash(100, 255, 0, 0, false, (_camera: Phaser.Cameras.Scene2D.Camera, progress: number) => {
      if (progress >= 1) {
        // Flash complete
      }
    });

    // Sprite flash white
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => {
      this.sprite.clearTint();
    });

    // Camera shake
    this.scene.cameras.main.shake(200, 0.005);

    // Create damage particles
    this.createDamageParticles();
  }

  private createDamageParticles(): void {
    const x = this.sprite.x;
    const y = this.sprite.y;

    // Create simple damage particles
    for (let i = 0; i < 5; i++) {
      const particle = this.scene.add.circle(
        x + Phaser.Math.Between(-4, 4),
        y + Phaser.Math.Between(-4, 4),
        2,
        0xff4444
      );
      particle.setDepth(15);

      this.scene.tweens.add({
        targets: particle,
        x: particle.x + Phaser.Math.Between(-10, 10),
        y: particle.y + Phaser.Math.Between(-15, -5),
        alpha: 0,
        scale: 0.5,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  private playDeathAnimation(): void {
    // Spin, shrink, and fade out
    this.scene.tweens.add({
      targets: this.sprite,
      angle: 360,
      alpha: 0,
      scale: 0,
      duration: 800,
      ease: 'Cubic.easeIn',
    });

    // Fade shadow
    this.scene.tweens.add({
      targets: this.shadow,
      alpha: 0,
      scale: 0,
      duration: 800,
      ease: 'Cubic.easeIn',
    });
  }

  setInvincible(duration: number): void {
    this.isInvincible = true;

    // More visible flicker effect during invincibility
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 80,
      yoyo: true,
      repeat: Math.floor(duration / 160),
      onComplete: () => {
        this.sprite.setAlpha(1);
        this.isInvincible = false;
      },
    });

    // Also flicker shadow
    this.scene.tweens.add({
      targets: this.shadow,
      alpha: 0.15,
      duration: 80,
      yoyo: true,
      repeat: Math.floor(duration / 160),
      onComplete: () => {
        this.shadow.setAlpha(0.3);
      },
    });
  }

  knockback(direction: Direction, distance: number = 1): void {
    const targetPos = this.getKnockbackPosition(direction, distance);

    // Only knockback if all tiles in path are walkable
    if (this.tileManager.isWalkable(targetPos.x, targetPos.y)) {
      this.gridPosition = targetPos;

      const targetPixelX = targetPos.x * TILE_SIZE + TILE_SIZE / 2;
      const targetPixelY = targetPos.y * TILE_SIZE + TILE_SIZE / 2;

      this.scene.tweens.add({
        targets: this.sprite,
        x: targetPixelX,
        y: targetPixelY,
        duration: 150,
        ease: 'Quad.easeOut',
      });

      // Also move shadow
      this.scene.tweens.add({
        targets: this.shadow,
        x: targetPixelX,
        y: targetPixelY + 6,
        duration: 150,
        ease: 'Quad.easeOut',
      });
    }
  }

  private getKnockbackPosition(direction: Direction, distance: number): GridPosition {
    const { x, y } = this.gridPosition;
    switch (direction) {
      case Direction.UP:
        return { x, y: y - distance };
      case Direction.DOWN:
        return { x, y: y + distance };
      case Direction.LEFT:
        return { x: x - distance, y };
      case Direction.RIGHT:
        return { x: x + distance, y };
    }
  }

  respawnAt(x: number, y: number): void {
    const pixelX = x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = y * TILE_SIZE + TILE_SIZE / 2;

    this.gridPosition = { x, y };
    this.health = this.maxHealth;
    this.isDead = false;
    this.isMoving = false;
    this.isInvincible = false;

    // Reset sprite
    this.sprite.setPosition(pixelX, pixelY);
    this.sprite.setAlpha(1);
    this.sprite.setScale(1);
    this.sprite.setAngle(0);

    // Reset shadow
    this.shadow.setPosition(pixelX, pixelY + 6);
    this.shadow.setAlpha(0.3);
    this.shadow.setScale(1);

    this.updateAnimation();
    this.setInvincible(2000); // 2 seconds of invincibility after respawn
  }

  // Combat getters
  getHealth(): number {
    return this.health;
  }

  getMaxHealth(): number {
    return this.maxHealth;
  }

  isPlayerDead(): boolean {
    return this.isDead;
  }

  isPlayerInvincible(): boolean {
    return this.isInvincible;
  }

  setHealth(health: number): void {
    this.health = Math.max(0, Math.min(health, this.maxHealth));
  }

  // Serialization for save system
  toJSON(): {
    x: number;
    y: number;
    facing: string;
    health: number;
  } {
    return {
      x: this.gridPosition.x,
      y: this.gridPosition.y,
      facing: this.facing,
      health: this.health,
    };
  }

  fromJSON(data: { x: number; y: number; facing: string; health: number }): void {
    this.gridPosition = { x: data.x, y: data.y };
    this.facing = data.facing as Direction;
    this.health = data.health;
    this.isDead = this.health <= 0;

    // Update sprite and shadow position
    const pixelX = data.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = data.y * TILE_SIZE + TILE_SIZE / 2;
    this.sprite.setPosition(pixelX, pixelY);
    this.shadow.setPosition(pixelX, pixelY + 6);
    this.updateAnimation();
  }

  getShadow(): Phaser.GameObjects.Ellipse {
    return this.shadow;
  }

  // Multiplayer identity methods
  setPlayerId(id: string): void {
    this.playerId = id;
  }

  getPlayerId(): string {
    return this.playerId;
  }

  setPlayerName(name: string): void {
    this.playerName = name;
  }

  getPlayerName(): string {
    return this.playerName;
  }

  setPlayerColor(color: number): void {
    this.playerColor = color;
  }

  getPlayerColor(): number {
    return this.playerColor;
  }

  getIsMoving(): boolean {
    return this.isMoving;
  }

  // Get network state for broadcasting
  getNetworkState(): NetworkPlayerState {
    return {
      id: this.playerId,
      name: this.playerName,
      x: this.gridPosition.x,
      y: this.gridPosition.y,
      facing: this.facing,
      health: this.health,
      maxHealth: this.maxHealth,
      isMoving: this.isMoving,
      color: this.playerColor,
    };
  }
}
