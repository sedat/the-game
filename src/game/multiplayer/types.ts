import { Direction } from '../systems/InputManager';

// Message types for Supabase Realtime Broadcast
export enum MultiplayerEventType {
  PLAYER_MOVE = 'player_move',
  PLAYER_ACTION = 'player_action',
  WORLD_CHANGE = 'world_change',
  HARVEST_START = 'harvest_start',
  HARVEST_COMPLETE = 'harvest_complete',
  BUILDING_PLACED = 'building_placed',
  BUILDING_DESTROYED = 'building_destroyed',
  PLAYER_DAMAGE = 'player_damage',
  PLAYER_DIED = 'player_died',
  TIME_SYNC = 'time_sync',
}

// Player state for network synchronization
export interface PlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  facing: Direction;
  health: number;
  maxHealth: number;
  isMoving: boolean;
  color: number;
  lastUpdate: number;
}

// Presence state tracked via Supabase Presence
export interface PresenceState {
  id: string;
  name: string;
  color: number;
  joinedAt: number;
}

// Player position broadcast message
export interface PlayerMoveMessage {
  type: MultiplayerEventType.PLAYER_MOVE;
  playerId: string;
  x: number;
  y: number;
  facing: Direction;
  isMoving: boolean;
  health: number;
  timestamp: number;
}

// Time sync broadcast message
export interface TimeSyncMessage {
  type: MultiplayerEventType.TIME_SYNC;
  playerId: string;
  gameTime: number; // Minutes since midnight (0-1440)
  day: number;
  timestamp: number;
}

// World change types
export type WorldChangeType = 'harvest' | 'build' | 'destroy' | 'till' | 'plant';

// World change broadcast message
export interface WorldChangeMessage {
  type: MultiplayerEventType.WORLD_CHANGE;
  playerId: string;
  changeType: WorldChangeType;
  position: { x: number; y: number };
  data: WorldChangeData;
  timestamp: number;
}

// Data payload for world changes
export interface WorldChangeData {
  // For harvest
  resourceType?: string;
  newTileIndex?: number;

  // For build
  buildingType?: string;
  buildingId?: string;

  // For till/plant
  cropType?: string;
}

// Room configuration
export interface RoomConfig {
  seed: string;
  roomId: string;
  maxPlayers: number;
  hostId: string;
  createdAt: number;
}

// URL parameters for multiplayer
export interface MultiplayerUrlParams {
  seed: string;
  roomId: string | null;
}

// Connection status
export enum ConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error',
}

// Events emitted by MultiplayerManager
export interface MultiplayerEvents {
  'player-joined': (state: PlayerState) => void;
  'player-left': (playerId: string) => void;
  'player-moved': (state: PlayerState) => void;
  'world-changed': (change: WorldChangeMessage) => void;
  'connection-changed': (status: ConnectionStatus) => void;
  'time-sync': (data: { gameTime: number; day: number }) => void;
}
