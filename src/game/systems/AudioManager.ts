import Phaser from 'phaser';
import type { ResourceType } from '../data/TileRegistry';

export class AudioManager {
  private scene: Phaser.Scene;
  private musicVolume: number = 0.5;
  private sfxVolume: number = 0.7;
  private muted: boolean = false;

  // Sound references
  private footstepSounds: Phaser.Sound.BaseSound[] = [];
  private lastFootstepIndex: number = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.initSounds();
  }

  private initSounds(): void {
    // Pre-load footstep sound references
    for (let i = 0; i <= 9; i++) {
      const key = `sfx-footstep${i}`;
      if (this.scene.cache.audio.exists(key)) {
        this.footstepSounds.push(this.scene.sound.add(key, { volume: this.sfxVolume * 0.3 }));
      }
    }
  }

  playHarvestSound(resourceType: ResourceType): void {
    if (this.muted) return;

    let soundKey: string;
    switch (resourceType) {
      case 'tree':
        soundKey = 'sfx-chop';
        break;
      case 'rock':
        soundKey = 'sfx-metal';
        break;
      case 'bush':
        soundKey = 'sfx-switch';
        break;
      default:
        soundKey = 'sfx-chop';
    }

    this.playSound(soundKey, this.sfxVolume);
  }

  playFootstep(): void {
    if (this.muted) return;
    if (this.footstepSounds.length === 0) return;

    // Play random footstep, avoiding the last one played
    let index = Math.floor(Math.random() * this.footstepSounds.length);
    if (index === this.lastFootstepIndex && this.footstepSounds.length > 1) {
      index = (index + 1) % this.footstepSounds.length;
    }
    this.lastFootstepIndex = index;

    const sound = this.footstepSounds[index];
    if (sound && !sound.isPlaying) {
      sound.play();
    }
  }

  playUIClick(): void {
    if (this.muted) return;
    this.playSound('sfx-click', this.sfxVolume * 0.5);
  }

  playItemPickup(): void {
    if (this.muted) return;
    this.playSound('sfx-coins', this.sfxVolume * 0.6);
  }

  // Combat sounds
  playEnemyHit(): void {
    if (this.muted) return;
    this.playSound('sfx-metal', this.sfxVolume * 0.5);
  }

  playEnemyDeath(): void {
    if (this.muted) return;
    this.playSound('sfx-switch', this.sfxVolume * 0.6);
  }

  playPlayerHurt(): void {
    if (this.muted) return;
    this.playSound('sfx-click', this.sfxVolume * 0.7);
  }

  private playSound(key: string, volume: number): void {
    if (!this.scene.cache.audio.exists(key)) {
      return;
    }

    try {
      this.scene.sound.play(key, { volume });
    } catch (e) {
      // Audio context may not be ready yet
      console.warn('Could not play sound:', key);
    }
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  mute(): void {
    this.muted = true;
    this.scene.sound.mute = true;
  }

  unmute(): void {
    this.muted = false;
    this.scene.sound.mute = false;
  }

  toggleMute(): boolean {
    if (this.muted) {
      this.unmute();
    } else {
      this.mute();
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }
}
