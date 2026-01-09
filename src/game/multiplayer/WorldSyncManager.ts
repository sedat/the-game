import { WorldChangeMessage, WorldChangeType } from './types';

interface PendingChange {
  message: WorldChangeMessage;
  appliedAt: number;
}

export class WorldSyncManager {
  // Track applied changes to prevent duplicates
  private appliedChanges: Map<string, PendingChange> = new Map();

  // Track local pending changes for conflict resolution
  private localPendingChanges: Map<string, WorldChangeMessage> = new Map();

  // Time window for considering changes as conflicting (ms)
  private conflictWindow: number = 500;

  // Maximum age of tracked changes before cleanup (ms)
  private maxChangeAge: number = 10000;

  constructor() {
    // Periodically clean up old changes
    setInterval(() => this.cleanupOldChanges(), 5000);
  }

  // Generate a unique key for a change based on position and type
  getChangeKey(position: { x: number; y: number }, changeType: WorldChangeType): string {
    return `${position.x},${position.y}:${changeType}`;
  }

  // Register a local change before broadcasting
  registerLocalChange(change: WorldChangeMessage): void {
    const key = this.getChangeKey(change.position, change.changeType);
    this.localPendingChanges.set(key, change);

    // Also mark as applied
    this.appliedChanges.set(key, {
      message: change,
      appliedAt: Date.now(),
    });
  }

  // Check if a remote change should be applied
  shouldApplyChange(change: WorldChangeMessage): boolean {
    const key = this.getChangeKey(change.position, change.changeType);

    // Check if we already applied this change
    const existing = this.appliedChanges.get(key);
    if (existing) {
      // If the existing change is newer, don't apply
      if (existing.message.timestamp >= change.timestamp) {
        return false;
      }

      // If the existing change is within the conflict window, use timestamp tiebreaker
      if (Date.now() - existing.appliedAt < this.conflictWindow) {
        // First timestamp wins
        if (existing.message.timestamp < change.timestamp) {
          return false;
        }
        // Same timestamp - lower player ID wins (tiebreaker)
        if (
          existing.message.timestamp === change.timestamp &&
          existing.message.playerId < change.playerId
        ) {
          return false;
        }
      }
    }

    // Check if we have a local pending change that conflicts
    const localChange = this.localPendingChanges.get(key);
    if (localChange) {
      // Our local change was first
      if (localChange.timestamp < change.timestamp) {
        return false;
      }
      // Same timestamp - compare player IDs
      if (localChange.timestamp === change.timestamp && localChange.playerId < change.playerId) {
        return false;
      }
    }

    return true;
  }

  // Mark a remote change as applied
  applyRemoteChange(change: WorldChangeMessage): void {
    const key = this.getChangeKey(change.position, change.changeType);

    // Remove from local pending if it was superseded
    this.localPendingChanges.delete(key);

    // Mark as applied
    this.appliedChanges.set(key, {
      message: change,
      appliedAt: Date.now(),
    });
  }

  // Check if a position has a pending or recently applied change
  hasRecentChange(position: { x: number; y: number }, changeType: WorldChangeType): boolean {
    const key = this.getChangeKey(position, changeType);
    const change = this.appliedChanges.get(key);

    if (!change) return false;

    return Date.now() - change.appliedAt < this.conflictWindow;
  }

  // Clear local pending change after confirmation
  clearLocalPending(position: { x: number; y: number }, changeType: WorldChangeType): void {
    const key = this.getChangeKey(position, changeType);
    this.localPendingChanges.delete(key);
  }

  // Clean up old tracked changes
  private cleanupOldChanges(): void {
    const now = Date.now();

    for (const [key, change] of this.appliedChanges) {
      if (now - change.appliedAt > this.maxChangeAge) {
        this.appliedChanges.delete(key);
      }
    }

    for (const [key, change] of this.localPendingChanges) {
      if (now - change.timestamp > this.maxChangeAge) {
        this.localPendingChanges.delete(key);
      }
    }
  }

  // Get count of tracked changes (for debugging)
  getTrackedChangeCount(): { applied: number; pending: number } {
    return {
      applied: this.appliedChanges.size,
      pending: this.localPendingChanges.size,
    };
  }

  // Clear all tracked changes
  clear(): void {
    this.appliedChanges.clear();
    this.localPendingChanges.clear();
  }
}
