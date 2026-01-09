import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { GridPosition } from '../entities/Player';
import type { CropType } from '../data/CropRegistry';
import type { TileState } from '../world/TileManager';
import type { InventorySlot } from './InventorySystem';

// Inline types for save data (simplified for MVP - no buildings/NPCs)
interface PlacedBuilding {
  id: string;
  type: string;
  position: GridPosition;
}

interface NPCSaveData {
  npcId: string;
  friendshipPoints: number;
}

interface RelationshipMilestone {
  npcId: string;
  milestone: string;
}

interface MarriageState {
  spouse: string | null;
  marriedDay: number;
  marriedSeason: string;
  marriedYear: number;
  children: number;
}

export interface GameSaveData {
  // Player state
  player_x: number;
  player_y: number;
  player_facing: string;
  player_health: number;
  player_stamina?: number;
  player_hunger?: number;
  player_spawn_x: number;
  player_spawn_y: number;

  // Time state
  game_time: number;
  game_day: number;

  // World state
  map_seed: string;

  // Complex state as JSONB
  inventory: {
    slots: InventorySlot[];
    selectedSlot: number;
  };
  buildings: [string, PlacedBuilding][];
  crops: Array<{
    key: string;
    cropType: CropType;
    plantedDay: number;
    currentStage: number;
    position: GridPosition;
  }>;
  tile_states: Record<string, TileState>;
  modified_ground_tiles: Array<{ x: number; y: number; index: number }>;

  // NPC/Relationship state (optional for backwards compatibility)
  npcs?: NPCSaveData[];
  milestones?: RelationshipMilestone[];
  marriage?: MarriageState;
}

export class SaveManager {
  private userId: string | null = null;
  private autoSaveInterval: ReturnType<typeof setInterval> | null = null;
  private autoSaveIntervalMs: number = 60000; // 1 minute
  private isDirty: boolean = false;
  private isSaving: boolean = false;
  private isLoading: boolean = false;
  private lastSaveTime: number = 0;

  public onSaveStart?: () => void;
  public onSaveComplete?: () => void;
  public onSaveError?: (error: Error) => void;
  public onLoadComplete?: (data: GameSaveData) => void;

  async initialize(): Promise<boolean> {
    if (!isSupabaseConfigured()) {
      console.warn('SaveManager: Supabase not configured, save system disabled');
      return false;
    }

    try {
      // Check for existing session
      const {
        data: { session },
      } = await supabase!.auth.getSession();

      if (session?.user) {
        this.userId = session.user.id;
        console.log('SaveManager: Resumed session for user', this.userId);
        return true;
      }

      // Sign in anonymously
      return await this.signInAnonymously();
    } catch (error) {
      console.error('SaveManager: Failed to initialize', error);
      return false;
    }
  }

  private async signInAnonymously(): Promise<boolean> {
    if (!supabase) return false;

    try {
      const { data, error } = await supabase.auth.signInAnonymously();

      if (error) {
        console.error('SaveManager: Anonymous sign-in failed', error);
        return false;
      }

      if (data.user) {
        this.userId = data.user.id;
        console.log('SaveManager: Signed in anonymously as', this.userId);
        return true;
      }

      return false;
    } catch (error) {
      console.error('SaveManager: Anonymous sign-in error', error);
      return false;
    }
  }

  async save(saveData: GameSaveData): Promise<boolean> {
    if (!supabase || !this.userId) {
      console.warn('SaveManager: Cannot save - not authenticated');
      return false;
    }

    if (this.isSaving) {
      console.log('SaveManager: Save already in progress, skipping');
      return false;
    }

    this.isSaving = true;
    this.onSaveStart?.();

    try {
      const { error } = await supabase.from('game_saves').upsert(
        {
          user_id: this.userId,
          player_x: saveData.player_x,
          player_y: saveData.player_y,
          player_facing: saveData.player_facing,
          player_health: saveData.player_health,
          player_spawn_x: saveData.player_spawn_x,
          player_spawn_y: saveData.player_spawn_y,
          game_time: saveData.game_time,
          game_day: saveData.game_day,
          map_seed: saveData.map_seed,
          inventory: saveData.inventory,
          buildings: saveData.buildings,
          crops: saveData.crops,
          tile_states: saveData.tile_states,
          modified_ground_tiles: saveData.modified_ground_tiles,
        },
        {
          onConflict: 'user_id',
        }
      );

      if (error) {
        console.error('SaveManager: Save failed', error);
        this.onSaveError?.(new Error(error.message));
        return false;
      }

      this.isDirty = false;
      this.lastSaveTime = Date.now();
      console.log('SaveManager: Game saved successfully');
      this.onSaveComplete?.();
      return true;
    } catch (error) {
      console.error('SaveManager: Save error', error);
      this.onSaveError?.(error as Error);
      return false;
    } finally {
      this.isSaving = false;
    }
  }

  async load(): Promise<GameSaveData | null> {
    if (!supabase || !this.userId) {
      console.warn('SaveManager: Cannot load - not authenticated');
      return null;
    }

    if (this.isLoading) {
      console.log('SaveManager: Load already in progress');
      return null;
    }

    this.isLoading = true;

    try {
      const { data, error } = await supabase
        .from('game_saves')
        .select('*')
        .eq('user_id', this.userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned - no save exists
          console.log('SaveManager: No save found');
          return null;
        }
        console.error('SaveManager: Load failed', error);
        return null;
      }

      if (!data) {
        return null;
      }

      const saveData: GameSaveData = {
        player_x: data.player_x,
        player_y: data.player_y,
        player_facing: data.player_facing,
        player_health: data.player_health,
        player_spawn_x: data.player_spawn_x,
        player_spawn_y: data.player_spawn_y,
        game_time: data.game_time,
        game_day: data.game_day,
        map_seed: data.map_seed,
        inventory: data.inventory,
        buildings: data.buildings,
        crops: data.crops,
        tile_states: data.tile_states,
        modified_ground_tiles: data.modified_ground_tiles || [],
      };

      console.log('SaveManager: Game loaded successfully');
      this.onLoadComplete?.(saveData);
      return saveData;
    } catch (error) {
      console.error('SaveManager: Load error', error);
      return null;
    } finally {
      this.isLoading = false;
    }
  }

  async hasSave(): Promise<boolean> {
    if (!supabase || !this.userId) {
      return false;
    }

    try {
      const { count, error } = await supabase
        .from('game_saves')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', this.userId);

      if (error) {
        console.error('SaveManager: Check save error', error);
        return false;
      }

      return (count ?? 0) > 0;
    } catch (error) {
      console.error('SaveManager: Check save error', error);
      return false;
    }
  }

  async deleteSave(): Promise<boolean> {
    if (!supabase || !this.userId) {
      return false;
    }

    try {
      const { error } = await supabase.from('game_saves').delete().eq('user_id', this.userId);

      if (error) {
        console.error('SaveManager: Delete failed', error);
        return false;
      }

      console.log('SaveManager: Save deleted');
      return true;
    } catch (error) {
      console.error('SaveManager: Delete error', error);
      return false;
    }
  }

  startAutoSave(collectSaveData: () => GameSaveData): void {
    this.stopAutoSave();

    this.autoSaveInterval = setInterval(async () => {
      if (this.isDirty && !this.isSaving) {
        const saveData = collectSaveData();
        await this.save(saveData);
      }
    }, this.autoSaveIntervalMs);

    console.log('SaveManager: Auto-save started (interval: ' + this.autoSaveIntervalMs + 'ms)');
  }

  stopAutoSave(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
      console.log('SaveManager: Auto-save stopped');
    }
  }

  markDirty(): void {
    this.isDirty = true;
  }

  isAuthenticated(): boolean {
    return this.userId !== null;
  }

  getUserId(): string | null {
    return this.userId;
  }

  getIsSaving(): boolean {
    return this.isSaving;
  }

  getLastSaveTime(): number {
    return this.lastSaveTime;
  }

  setAutoSaveInterval(ms: number): void {
    this.autoSaveIntervalMs = Math.max(10000, ms); // Minimum 10 seconds
  }
}
