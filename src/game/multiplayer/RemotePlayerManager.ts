import Phaser from 'phaser';
import { RemotePlayer } from '../entities/RemotePlayer';
import { PlayerState } from './types';

export class RemotePlayerManager {
  private scene: Phaser.Scene;
  private remotePlayers: Map<string, RemotePlayer> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  // Add a new remote player
  addPlayer(state: PlayerState): RemotePlayer {
    // Remove existing player with same ID if exists
    if (this.remotePlayers.has(state.id)) {
      this.removePlayer(state.id);
    }

    const remotePlayer = new RemotePlayer(this.scene, state);
    this.remotePlayers.set(state.id, remotePlayer);

    return remotePlayer;
  }

  // Remove a remote player
  removePlayer(playerId: string): void {
    const player = this.remotePlayers.get(playerId);
    if (player) {
      player.destroy();
      this.remotePlayers.delete(playerId);
    }
  }

  // Update a remote player's state
  updatePlayer(state: PlayerState): void {
    const player = this.remotePlayers.get(state.id);
    if (player) {
      player.updateFromNetwork(state);
    } else {
      // Player doesn't exist yet, add them
      this.addPlayer(state);
    }
  }

  // Get a specific remote player
  getPlayer(playerId: string): RemotePlayer | undefined {
    return this.remotePlayers.get(playerId);
  }

  // Get all remote players
  getAllPlayers(): RemotePlayer[] {
    return Array.from(this.remotePlayers.values());
  }

  // Get player count
  getPlayerCount(): number {
    return this.remotePlayers.size;
  }

  // Check if player exists
  hasPlayer(playerId: string): boolean {
    return this.remotePlayers.has(playerId);
  }

  // Update all remote players (called every frame)
  update(delta: number): void {
    for (const player of this.remotePlayers.values()) {
      player.update(delta);
    }
  }

  // Clean up all remote players
  destroy(): void {
    for (const player of this.remotePlayers.values()) {
      player.destroy();
    }
    this.remotePlayers.clear();
  }
}
