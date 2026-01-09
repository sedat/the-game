import Phaser from 'phaser';

export enum Direction {
  UP = 'up',
  DOWN = 'down',
  LEFT = 'left',
  RIGHT = 'right',
}

export class InputManager {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private interactKey: Phaser.Input.Keyboard.Key;
  private escKey: Phaser.Input.Keyboard.Key;
  private craftKey: Phaser.Input.Keyboard.Key;
  private lastDirection: Direction = Direction.DOWN;
  private enabled: boolean = true;

  constructor(scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) {
      throw new Error('Keyboard input not available');
    }

    this.cursors = keyboard.createCursorKeys();
    this.wasd = {
      W: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
    this.interactKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.craftKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
  }

  getMovementDirection(): Direction | null {
    if (!this.enabled) return null;

    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      this.lastDirection = Direction.UP;
      return Direction.UP;
    }
    if (this.cursors.down.isDown || this.wasd.S.isDown) {
      this.lastDirection = Direction.DOWN;
      return Direction.DOWN;
    }
    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      this.lastDirection = Direction.LEFT;
      return Direction.LEFT;
    }
    if (this.cursors.right.isDown || this.wasd.D.isDown) {
      this.lastDirection = Direction.RIGHT;
      return Direction.RIGHT;
    }
    return null;
  }

  isInteractPressed(): boolean {
    if (!this.enabled) return false;
    return Phaser.Input.Keyboard.JustDown(this.interactKey);
  }

  isInteractHeld(): boolean {
    if (!this.enabled) return false;
    return this.interactKey.isDown;
  }

  isInteractJustPressed(): boolean {
    if (!this.enabled) return false;
    return Phaser.Input.Keyboard.JustDown(this.interactKey);
  }

  isKeyJustPressed(key: string): boolean {
    if (!this.enabled) return false;

    switch (key.toUpperCase()) {
      case 'W':
        return Phaser.Input.Keyboard.JustDown(this.wasd.W);
      case 'A':
        return Phaser.Input.Keyboard.JustDown(this.wasd.A);
      case 'S':
        return Phaser.Input.Keyboard.JustDown(this.wasd.S);
      case 'D':
        return Phaser.Input.Keyboard.JustDown(this.wasd.D);
      case 'UP':
        return Phaser.Input.Keyboard.JustDown(this.cursors.up);
      case 'DOWN':
        return Phaser.Input.Keyboard.JustDown(this.cursors.down);
      case 'LEFT':
        return Phaser.Input.Keyboard.JustDown(this.cursors.left);
      case 'RIGHT':
        return Phaser.Input.Keyboard.JustDown(this.cursors.right);
      case 'ESC':
      case 'ESCAPE':
        return Phaser.Input.Keyboard.JustDown(this.escKey);
      case 'C':
        return Phaser.Input.Keyboard.JustDown(this.craftKey);
      default:
        return false;
    }
  }

  isCraftPressed(): boolean {
    if (!this.enabled) return false;
    return Phaser.Input.Keyboard.JustDown(this.craftKey);
  }

  getLastDirection(): Direction {
    return this.lastDirection;
  }

  disable(): void {
    this.enabled = false;
  }

  enable(): void {
    this.enabled = true;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}
