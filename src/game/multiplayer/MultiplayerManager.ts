import Phaser from 'phaser';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';
import {
  PlayerState,
  PlayerMoveMessage,
  WorldChangeMessage,
  TimeSyncMessage,
  PresenceState,
  MultiplayerUrlParams,
  ConnectionStatus,
  MultiplayerEventType,
} from './types';
import { Direction } from '../systems/InputManager';
import { MULTIPLAYER } from '../config';

export class MultiplayerManager {
  public events: Phaser.Events.EventEmitter;

  private channel: RealtimeChannel | null = null;
  private roomId: string;
  private seed: string;
  private localPlayerId: string = '';
  private localPlayerName: string = 'Player';
  private localPlayerColor: number = 0x22c55e;
  private connectedPlayers: Map<string, PlayerState> = new Map();
  private connectionStatus: ConnectionStatus = ConnectionStatus.DISCONNECTED;
  private positionBroadcastTimer: number | null = null;
  private lastBroadcastPosition: { x: number; y: number; facing: Direction } | null = null;
  private timeSyncTimer: number | null = null;
  private isTimeHost: boolean = false; // First player becomes time host

  constructor(roomId: string, seed: string) {
    this.roomId = roomId;
    this.seed = seed;
    this.events = new Phaser.Events.EventEmitter();
  }

  // Parse URL parameters for multiplayer
  static parseUrlParams(): MultiplayerUrlParams {
    const urlParams = new URLSearchParams(window.location.search);
    const seed = urlParams.get('seed') || Math.random().toString(36).substring(2, 10);
    const roomId = urlParams.get('room');
    return { seed, roomId };
  }

  // Generate a shareable room URL
  static generateRoomUrl(seed: string, roomId: string): string {
    const url = new URL(window.location.href);
    url.searchParams.set('seed', seed);
    url.searchParams.set('room', roomId);
    return url.toString();
  }

  // Generate a random room ID
  static generateRoomId(): string {
    return Math.random().toString(36).substring(2, 8);
  }

  // Initialize and connect to the multiplayer room
  async initialize(playerId: string, playerName: string): Promise<boolean> {
    if (!isSupabaseConfigured() || !supabase) {
      console.warn('Supabase not configured, multiplayer disabled');
      return false;
    }

    this.localPlayerId = playerId;
    this.localPlayerName = playerName;
    this.connectionStatus = ConnectionStatus.CONNECTING;
    this.events.emit('connection-changed', this.connectionStatus);

    try {
      // Create the channel
      this.channel = supabase.channel(`game-room:${this.roomId}`, {
        config: {
          broadcast: { self: false },
          presence: { key: this.localPlayerId },
        },
      });

      // Set up presence handlers
      this.channel.on('presence', { event: 'sync' }, () => {
        this.handlePresenceSync();
      });

      this.channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
        this.handlePlayerJoin(key, newPresences as unknown as PresenceState[]);
      });

      this.channel.on('presence', { event: 'leave' }, ({ key }) => {
        this.handlePlayerLeave(key);
      });

      // Set up broadcast handlers
      this.channel.on('broadcast', { event: 'player_move' }, ({ payload }) => {
        this.handlePlayerMove(payload as PlayerMoveMessage);
      });

      this.channel.on('broadcast', { event: 'world_change' }, ({ payload }) => {
        this.handleWorldChange(payload as WorldChangeMessage);
      });

      this.channel.on('broadcast', { event: 'time_sync' }, ({ payload }) => {
        this.handleTimeSync(payload as TimeSyncMessage);
      });

      // Subscribe to the channel and wait for SUBSCRIBED status
      const subscribed = await new Promise<boolean>((resolve) => {
        const timeout = setTimeout(() => {
          console.warn('Multiplayer subscription timeout');
          resolve(false);
        }, 10000); // 10 second timeout

        this.channel!.subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            clearTimeout(timeout);
            // Track our presence
            await this.channel?.track({
              id: this.localPlayerId,
              name: this.localPlayerName,
              color: this.localPlayerColor,
              joinedAt: Date.now(),
            } as PresenceState);

            this.connectionStatus = ConnectionStatus.CONNECTED;
            this.events.emit('connection-changed', this.connectionStatus);
            resolve(true);
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            clearTimeout(timeout);
            resolve(false);
          }
        });
      });

      return subscribed;
    } catch (error) {
      console.error('Failed to initialize multiplayer:', error);
      this.connectionStatus = ConnectionStatus.ERROR;
      this.events.emit('connection-changed', this.connectionStatus);
      return false;
    }
  }

  // Leave the room and clean up
  async leave(): Promise<void> {
    this.stopPositionBroadcast();
    this.stopTimeSyncBroadcast();

    if (this.channel) {
      await this.channel.unsubscribe();
      this.channel = null;
    }

    this.connectedPlayers.clear();
    this.connectionStatus = ConnectionStatus.DISCONNECTED;
    this.events.emit('connection-changed', this.connectionStatus);
  }

  // Start broadcasting player position at regular intervals
  startPositionBroadcast(
    getPosition: () => { x: number; y: number; facing: Direction; isMoving: boolean; health: number }
  ): void {
    if (this.positionBroadcastTimer !== null) return;

    // Immediately broadcast current position so other players can see us
    const initialPos = getPosition();
    this.lastBroadcastPosition = { x: initialPos.x, y: initialPos.y, facing: initialPos.facing };
    this.broadcastPlayerMove(initialPos.x, initialPos.y, initialPos.facing, initialPos.isMoving, initialPos.health);

    this.positionBroadcastTimer = window.setInterval(() => {
      const pos = getPosition();

      // Only broadcast if position changed
      if (
        this.lastBroadcastPosition &&
        this.lastBroadcastPosition.x === pos.x &&
        this.lastBroadcastPosition.y === pos.y &&
        this.lastBroadcastPosition.facing === pos.facing &&
        !pos.isMoving
      ) {
        return;
      }

      this.lastBroadcastPosition = { x: pos.x, y: pos.y, facing: pos.facing };
      this.broadcastPlayerMove(pos.x, pos.y, pos.facing, pos.isMoving, pos.health);
    }, MULTIPLAYER.POSITION_BROADCAST_RATE);
  }

  // Stop broadcasting position
  stopPositionBroadcast(): void {
    if (this.positionBroadcastTimer !== null) {
      window.clearInterval(this.positionBroadcastTimer);
      this.positionBroadcastTimer = null;
    }
  }

  // Broadcast player movement
  broadcastPlayerMove(
    x: number,
    y: number,
    facing: Direction,
    isMoving: boolean,
    health: number
  ): void {
    if (!this.channel || this.connectionStatus !== ConnectionStatus.CONNECTED) return;

    const message: PlayerMoveMessage = {
      type: MultiplayerEventType.PLAYER_MOVE,
      playerId: this.localPlayerId,
      x,
      y,
      facing,
      isMoving,
      health,
      timestamp: Date.now(),
    };

    this.channel.send({
      type: 'broadcast',
      event: 'player_move',
      payload: message,
    });
  }

  // Broadcast a world change (harvest, build, etc.)
  broadcastWorldChange(change: Omit<WorldChangeMessage, 'type' | 'playerId' | 'timestamp'>): void {
    if (!this.channel || this.connectionStatus !== ConnectionStatus.CONNECTED) return;

    const message: WorldChangeMessage = {
      type: MultiplayerEventType.WORLD_CHANGE,
      playerId: this.localPlayerId,
      changeType: change.changeType,
      position: change.position,
      data: change.data,
      timestamp: Date.now(),
    };

    this.channel.send({
      type: 'broadcast',
      event: 'world_change',
      payload: message,
    });
  }

  // Broadcast time sync (called periodically by time host)
  broadcastTimeSync(gameTime: number, day: number): void {
    if (!this.channel || this.connectionStatus !== ConnectionStatus.CONNECTED) return;
    if (!this.isTimeHost) return; // Only host broadcasts time

    const message: TimeSyncMessage = {
      type: MultiplayerEventType.TIME_SYNC,
      playerId: this.localPlayerId,
      gameTime,
      day,
      timestamp: Date.now(),
    };

    this.channel.send({
      type: 'broadcast',
      event: 'time_sync',
      payload: message,
    });
  }

  // Start time sync broadcasting (only for host)
  startTimeSyncBroadcast(getTime: () => { gameTime: number; day: number }): void {
    // Determine if we're the time host (first player or no other players)
    if (this.connectedPlayers.size === 0) {
      this.isTimeHost = true;
    }

    if (!this.isTimeHost) return;
    if (this.timeSyncTimer !== null) return;

    // Broadcast time every 5 seconds
    this.timeSyncTimer = window.setInterval(() => {
      const time = getTime();
      this.broadcastTimeSync(time.gameTime, time.day);
    }, 5000);

    // Immediately broadcast current time
    const time = getTime();
    this.broadcastTimeSync(time.gameTime, time.day);
  }

  // Stop time sync broadcasting
  stopTimeSyncBroadcast(): void {
    if (this.timeSyncTimer !== null) {
      window.clearInterval(this.timeSyncTimer);
      this.timeSyncTimer = null;
    }
  }

  // Handle incoming time sync
  private handleTimeSync(message: TimeSyncMessage): void {
    if (message.playerId === this.localPlayerId) return;

    // If we receive a time sync, we're not the host
    this.isTimeHost = false;
    this.stopTimeSyncBroadcast();

    // Emit time sync event for GameScene to handle
    this.events.emit('time-sync', {
      gameTime: message.gameTime,
      day: message.day,
    });
  }

  // Check if this player is the time host
  isHost(): boolean {
    return this.isTimeHost;
  }

  // Handle presence sync (get all currently connected players)
  private handlePresenceSync(): void {
    if (!this.channel) return;

    const presenceState = this.channel.presenceState();

    // Check for players who left
    for (const [playerId] of this.connectedPlayers) {
      if (!presenceState[playerId]) {
        this.handlePlayerLeave(playerId);
      }
    }
  }

  // Handle a player joining
  private handlePlayerJoin(playerId: string, presences: PresenceState[]): void {
    if (playerId === this.localPlayerId) return;

    const presence = presences[0];
    if (!presence) return;

    // If we're the time host, immediately broadcast time to sync the new player
    if (this.isTimeHost) {
      this.events.emit('request-time-broadcast');
    }

    // Check if player already exists (from position broadcast that arrived first)
    const existingPlayer = this.connectedPlayers.get(playerId);
    if (existingPlayer) {
      // Update name from presence if available
      if (presence.name) {
        existingPlayer.name = presence.name;
      }
      return; // Player already added via position broadcast
    }

    // Check if room is full
    if (this.connectedPlayers.size >= MULTIPLAYER.MAX_PLAYERS - 1) {
      console.warn('Room is full, ignoring join');
      return;
    }

    // Assign color based on join order
    const colorIndex = this.connectedPlayers.size % MULTIPLAYER.PLAYER_COLORS.length;

    const playerState: PlayerState = {
      id: playerId,
      name: presence.name || `Player ${this.connectedPlayers.size + 2}`,
      x: 0,
      y: 0,
      facing: Direction.DOWN,
      health: 100,
      maxHealth: 100,
      isMoving: false,
      color: MULTIPLAYER.PLAYER_COLORS[colorIndex] ?? 0x22c55e,
      lastUpdate: Date.now(),
    };

    this.connectedPlayers.set(playerId, playerState);
    this.events.emit('player-joined', playerState);
  }

  // Handle a player leaving
  private handlePlayerLeave(playerId: string): void {
    if (playerId === this.localPlayerId) return;

    if (this.connectedPlayers.has(playerId)) {
      this.connectedPlayers.delete(playerId);
      this.events.emit('player-left', playerId);
    }
  }

  // Handle incoming player movement
  private handlePlayerMove(message: PlayerMoveMessage): void {
    if (message.playerId === this.localPlayerId) return;

    let player = this.connectedPlayers.get(message.playerId);

    // If player doesn't exist yet (position arrived before presence), create them
    if (!player) {
      // Assign color based on current player count
      const colorIndex = this.connectedPlayers.size % MULTIPLAYER.PLAYER_COLORS.length;

      player = {
        id: message.playerId,
        name: `Player ${message.playerId.substring(0, 4)}`,
        x: message.x,
        y: message.y,
        facing: message.facing,
        health: message.health,
        maxHealth: 100,
        isMoving: message.isMoving,
        color: MULTIPLAYER.PLAYER_COLORS[colorIndex] ?? 0x22c55e,
        lastUpdate: message.timestamp,
      };

      this.connectedPlayers.set(message.playerId, player);
      this.events.emit('player-joined', player);
      return;
    }

    // Update player state
    player.x = message.x;
    player.y = message.y;
    player.facing = message.facing;
    player.isMoving = message.isMoving;
    player.health = message.health;
    player.lastUpdate = message.timestamp;

    this.events.emit('player-moved', player);
  }

  // Handle incoming world change
  private handleWorldChange(message: WorldChangeMessage): void {
    if (message.playerId === this.localPlayerId) return;

    this.events.emit('world-changed', message);
  }

  // Getters
  getRoomId(): string {
    return this.roomId;
  }

  getSeed(): string {
    return this.seed;
  }

  getLocalPlayerId(): string {
    return this.localPlayerId;
  }

  getLocalPlayerColor(): number {
    return this.localPlayerColor;
  }

  setLocalPlayerColor(color: number): void {
    this.localPlayerColor = color;
  }

  getConnectedPlayers(): PlayerState[] {
    return Array.from(this.connectedPlayers.values());
  }

  getPlayerCount(): number {
    return this.connectedPlayers.size + 1; // +1 for local player
  }

  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus;
  }

  isConnected(): boolean {
    return this.connectionStatus === ConnectionStatus.CONNECTED;
  }

  isMultiplayerActive(): boolean {
    return this.channel !== null && this.connectionStatus === ConnectionStatus.CONNECTED;
  }
}
