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

export class Player {
  private scene: Phaser.Scene;
  private sprite: Phaser.GameObjects.Sprite;
  private gridPosition: GridPosition;
  private isMoving: boolean = false;
  private moveSpeed: number = 150; // pixels per second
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

    this.sprite = scene.add.sprite(pixelX, pixelY, 'player', 0);
    this.sprite.setDepth(10);
  }

  move(direction: Direction): boolean {
    if (this.isMoving) return false;

    this.facing = direction;
    this.updateAnimation();

    const targetPos = this.getTargetPosition(direction);

    // Check if target is walkable
    if (!this.tileManager.isWalkable(targetPos.x, targetPos.y)) {
      return false;
    }

    this.isMoving = true;
    this.gridPosition = targetPos;

    const targetPixelX = targetPos.x * TILE_SIZE + TILE_SIZE / 2;
    const targetPixelY = targetPos.y * TILE_SIZE + TILE_SIZE / 2;

    const distance = TILE_SIZE;
    const duration = (distance / this.moveSpeed) * 1000;

    this.scene.tweens.add({
      targets: this.sprite,
      x: targetPixelX,
      y: targetPixelY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        this.isMoving = false;
      },
    });

    return true;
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
    switch (this.facing) {
      case Direction.DOWN:
        this.sprite.setFrame(0);
        break;
      case Direction.LEFT:
        this.sprite.setFrame(1);
        break;
      case Direction.RIGHT:
        this.sprite.setFrame(2);
        break;
      case Direction.UP:
        this.sprite.setFrame(3);
        break;
    }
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

    if (died) {
      this.isDead = true;
    }

    return { newHealth: this.health, died };
  }

  setInvincible(duration: number): void {
    this.isInvincible = true;

    // Flicker effect during invincibility
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.4,
      duration: 100,
      yoyo: true,
      repeat: Math.floor(duration / 200),
      onComplete: () => {
        this.sprite.setAlpha(1);
        this.isInvincible = false;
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
    this.gridPosition = { x, y };
    this.sprite.setPosition(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2);
    this.health = this.maxHealth;
    this.isDead = false;
    this.isMoving = false;
    this.isInvincible = false;
    this.sprite.setAlpha(1);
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

    // Update sprite position
    const pixelX = data.x * TILE_SIZE + TILE_SIZE / 2;
    const pixelY = data.y * TILE_SIZE + TILE_SIZE / 2;
    this.sprite.setPosition(pixelX, pixelY);
    this.updateAnimation();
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
