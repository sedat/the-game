import Phaser from 'phaser';
import { ConnectionStatus, PlayerState } from '../multiplayer/types';
import { MultiplayerManager } from '../multiplayer/MultiplayerManager';

export class MultiplayerUI {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private background: Phaser.GameObjects.Graphics;
  private roomCodeText: Phaser.GameObjects.Text;
  private statusIndicator: Phaser.GameObjects.Graphics;
  private statusText: Phaser.GameObjects.Text;
  private playerListContainer: Phaser.GameObjects.Container;
  private playerTexts: Map<string, Phaser.GameObjects.Text> = new Map();
  private copyButton: Phaser.GameObjects.Text;
  private hasLocalPlayer: boolean = false;

  private roomId: string;
  private seed: string;
  private connectionStatus: ConnectionStatus = ConnectionStatus.DISCONNECTED;

  constructor(scene: Phaser.Scene, roomId: string, seed: string) {
    this.scene = scene;
    this.roomId = roomId;
    this.seed = seed;

    // Create main container - position below coin and time displays (they end around y=100)
    this.container = scene.add.container(scene.scale.width - 150, 110);
    this.container.setScrollFactor(0);
    this.container.setDepth(1000);

    // Create background
    this.background = scene.add.graphics();
    this.container.add(this.background);
    this.drawBackground();

    // Room code label
    const roomLabel = scene.add.text(8, 8, 'Room:', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#94a3b8',
    });
    this.container.add(roomLabel);

    // Room code text
    this.roomCodeText = scene.add.text(45, 8, roomId.toUpperCase(), {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.container.add(this.roomCodeText);

    // Copy button
    this.copyButton = scene.add.text(110, 8, '[Copy]', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#3b82f6',
    });
    this.copyButton.setInteractive({ useHandCursor: true });
    this.copyButton.on('pointerdown', () => this.copyRoomLink());
    this.copyButton.on('pointerover', () => this.copyButton.setColor('#60a5fa'));
    this.copyButton.on('pointerout', () => this.copyButton.setColor('#3b82f6'));
    this.container.add(this.copyButton);

    // Status indicator
    this.statusIndicator = scene.add.graphics();
    this.container.add(this.statusIndicator);

    // Status text
    this.statusText = scene.add.text(18, 24, 'Connecting...', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#94a3b8',
    });
    this.container.add(this.statusText);

    // Player list container
    this.playerListContainer = scene.add.container(0, 42);
    this.container.add(this.playerListContainer);

    this.updateStatusIndicator();
  }

  private drawBackground(): void {
    this.background.clear();
    this.background.fillStyle(0x1e293b, 0.9);
    this.background.fillRoundedRect(0, 0, 140, 100, 6);
    this.background.lineStyle(1, 0x475569, 1);
    this.background.strokeRoundedRect(0, 0, 140, 100, 6);
  }

  private updateStatusIndicator(): void {
    this.statusIndicator.clear();

    let color: number;
    let statusMessage: string;

    switch (this.connectionStatus) {
      case ConnectionStatus.CONNECTED:
        color = 0x22c55e;
        statusMessage = 'Connected';
        break;
      case ConnectionStatus.CONNECTING:
        color = 0xf59e0b;
        statusMessage = 'Connecting...';
        break;
      case ConnectionStatus.ERROR:
        color = 0xef4444;
        statusMessage = 'Error';
        break;
      default:
        color = 0x6b7280;
        statusMessage = 'Disconnected';
    }

    // Draw status dot
    this.statusIndicator.fillStyle(color, 1);
    this.statusIndicator.fillCircle(12, 28, 4);

    this.statusText.setText(statusMessage);
  }

  updateConnectionStatus(status: ConnectionStatus): void {
    this.connectionStatus = status;
    this.updateStatusIndicator();
  }

  addPlayer(state: PlayerState): void {
    if (this.playerTexts.has(state.id)) return;

    // Account for local player taking the first slot
    const index = this.playerTexts.size + (this.hasLocalPlayer ? 1 : 0);
    const y = index * 14;

    // Create color indicator
    const colorDot = this.scene.add.graphics();
    colorDot.fillStyle(state.color, 1);
    colorDot.fillCircle(12, y + 6, 4);
    this.playerListContainer.add(colorDot);

    // Create player name text
    const nameText = this.scene.add.text(20, y, state.name, {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#e2e8f0',
    });
    this.playerListContainer.add(nameText);

    this.playerTexts.set(state.id, nameText);
    this.updateBackgroundSize();
  }

  removePlayer(playerId: string): void {
    const text = this.playerTexts.get(playerId);
    if (text) {
      text.destroy();
      this.playerTexts.delete(playerId);
      this.rebuildPlayerList();
    }
  }

  private rebuildPlayerList(): void {
    // Clear and rebuild player list
    this.playerListContainer.removeAll(true);
    this.playerTexts.clear();
  }

  private updateBackgroundSize(): void {
    const baseHeight = 50;
    const playerCount = this.playerTexts.size + (this.hasLocalPlayer ? 1 : 0);
    const playerHeight = playerCount * 14;
    const totalHeight = baseHeight + playerHeight + 10;

    this.background.clear();
    this.background.fillStyle(0x1e293b, 0.9);
    this.background.fillRoundedRect(0, 0, 140, totalHeight, 6);
    this.background.lineStyle(1, 0x475569, 1);
    this.background.strokeRoundedRect(0, 0, 140, totalHeight, 6);
  }

  private copyRoomLink(): void {
    const url = MultiplayerManager.generateRoomUrl(this.seed, this.roomId);

    // Use clipboard API
    navigator.clipboard
      .writeText(url)
      .then(() => {
        // Show feedback
        const originalText = this.copyButton.text;
        this.copyButton.setText('[Copied!]');
        this.copyButton.setColor('#22c55e');

        this.scene.time.delayedCall(1500, () => {
          this.copyButton.setText(originalText);
          this.copyButton.setColor('#3b82f6');
        });
      })
      .catch((err) => {
        console.error('Failed to copy room link:', err);
      });
  }

  setLocalPlayer(name: string, color: number): void {
    // Add local player indicator at the top of player list
    const colorDot = this.scene.add.graphics();
    colorDot.fillStyle(color, 1);
    colorDot.fillCircle(12, 6, 4);
    this.playerListContainer.add(colorDot);

    const nameText = this.scene.add.text(20, 0, `${name} (you)`, {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#22c55e',
    });
    this.playerListContainer.add(nameText);

    this.hasLocalPlayer = true;
    this.updateBackgroundSize();
  }

  destroy(): void {
    this.container.destroy();
  }
}
