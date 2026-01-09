import Phaser from 'phaser';
import {
  Season,
  getSeasonFromDay,
  getDayOfSeason,
  getYear,
  getSeasonDefinition,
  getDaysUntilSeasonEnd,
  isLastDayOfSeason,
} from '../data/SeasonRegistry';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export interface TimeState {
  gameTime: number;      // Minutes since midnight (0-1440)
  day: number;           // Day count (total days played)
  timeOfDay: TimeOfDay;  // Current period
  dayProgress: number;   // 0-1 progress through day
  season: Season;        // Current season
  dayOfSeason: number;   // Day within current season (1-28)
  year: number;          // Current year
  daysUntilSeasonEnd: number; // Days remaining in season
}

export class TimeManager {
  private gameTime: number = 6 * 60; // Start at 6:00 AM
  private day: number = 1;
  private timeScale: number = 10; // 1 real second = 10 game minutes
  private paused: boolean = false;

  public events: Phaser.Events.EventEmitter;

  // Time periods (in game hours)
  private readonly DAWN_START = 5;
  private readonly DAWN_END = 7;
  private readonly DUSK_START = 18;
  private readonly DUSK_END = 20;
  private readonly NIGHT_START = 20;
  private readonly NIGHT_END = 5;

  constructor() {
    this.events = new Phaser.Events.EventEmitter();
  }

  update(delta: number): void {
    if (this.paused) return;

    const previousTimeOfDay = this.getTimeOfDay();
    const previousSeason = this.getSeason();
    const previousHour = this.getHour();

    // Advance time: delta is in ms, convert to game minutes
    this.gameTime += (delta / 1000) * this.timeScale;

    // Handle day rollover
    if (this.gameTime >= 24 * 60) {
      this.gameTime = this.gameTime % (24 * 60);
      const wasLastDayOfSeason = isLastDayOfSeason(this.day);
      this.day++;

      this.events.emit('new-day', {
        day: this.day,
        dayOfSeason: getDayOfSeason(this.day),
        season: this.getSeason(),
        year: this.getYear(),
      });

      // Check for season change
      const currentSeason = this.getSeason();
      if (wasLastDayOfSeason && currentSeason !== previousSeason) {
        this.events.emit('season-changed', {
          from: previousSeason,
          to: currentSeason,
          year: this.getYear(),
          day: this.day,
        });

        // Specific event for entering new season
        this.events.emit(`season-${currentSeason}`, {
          year: this.getYear(),
          day: this.day,
        });
      }
    }

    // Emit time-of-day change events
    const currentTimeOfDay = this.getTimeOfDay();
    if (currentTimeOfDay !== previousTimeOfDay) {
      this.events.emit('time-of-day-changed', {
        from: previousTimeOfDay,
        to: currentTimeOfDay,
      });

      // Specific events for each transition
      this.events.emit(currentTimeOfDay, { day: this.day });
    }

    // Emit hour change events
    const currentHour = this.getHour();
    if (currentHour !== previousHour) {
      this.events.emit('hour-changed', {
        hour: currentHour,
        day: this.day,
        season: this.getSeason(),
      });
    }

    // Emit time update
    this.events.emit('time-changed', this.getTimeState());
  }

  getTimeOfDay(): TimeOfDay {
    const hours = this.gameTime / 60;

    if (hours >= this.DAWN_START && hours < this.DAWN_END) {
      return 'dawn';
    } else if (hours >= this.DAWN_END && hours < this.DUSK_START) {
      return 'day';
    } else if (hours >= this.DUSK_START && hours < this.DUSK_END) {
      return 'dusk';
    } else {
      return 'night';
    }
  }

  getTimeState(): TimeState {
    return {
      gameTime: this.gameTime,
      day: this.day,
      timeOfDay: this.getTimeOfDay(),
      dayProgress: this.gameTime / (24 * 60),
      season: this.getSeason(),
      dayOfSeason: this.getDayOfSeason(),
      year: this.getYear(),
      daysUntilSeasonEnd: this.getDaysUntilSeasonEnd(),
    };
  }

  // Season methods
  getSeason(): Season {
    return getSeasonFromDay(this.day);
  }

  getDayOfSeason(): number {
    return getDayOfSeason(this.day);
  }

  getYear(): number {
    return getYear(this.day);
  }

  getDaysUntilSeasonEnd(): number {
    return getDaysUntilSeasonEnd(this.day);
  }

  getSeasonDefinition() {
    return getSeasonDefinition(this.getSeason());
  }

  getCropGrowthModifier(): number {
    return this.getSeasonDefinition().cropGrowthModifier;
  }

  getAmbientLightModifier(): number {
    return this.getSeasonDefinition().ambientLightModifier;
  }

  getSeasonColorTint(): { color: number; intensity: number } {
    const def = this.getSeasonDefinition();
    return { color: def.colorTint, intensity: def.tintIntensity };
  }

  getFormattedDate(): string {
    const season = this.getSeasonDefinition();
    return `${season.name} ${this.getDayOfSeason()}, Year ${this.getYear()}`;
  }

  getGameTime(): number {
    return this.gameTime;
  }

  getDay(): number {
    return this.day;
  }

  getHour(): number {
    return Math.floor(this.gameTime / 60);
  }

  getMinute(): number {
    return Math.floor(this.gameTime % 60);
  }

  getFormattedTime(): string {
    const hours = Math.floor(this.gameTime / 60);
    const minutes = Math.floor(this.gameTime % 60);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${displayMinutes} ${ampm}`;
  }

  getDaylightIntensity(): number {
    const hours = this.gameTime / 60;
    const seasonModifier = this.getAmbientLightModifier();
    let baseIntensity: number;

    // Full daylight from 7 AM to 6 PM
    if (hours >= this.DAWN_END && hours < this.DUSK_START) {
      baseIntensity = 1;
    }
    // Dawn transition (5-7 AM)
    else if (hours >= this.DAWN_START && hours < this.DAWN_END) {
      baseIntensity = (hours - this.DAWN_START) / (this.DAWN_END - this.DAWN_START);
    }
    // Dusk transition (6-8 PM)
    else if (hours >= this.DUSK_START && hours < this.DUSK_END) {
      baseIntensity = 1 - (hours - this.DUSK_START) / (this.DUSK_END - this.DUSK_START);
    }
    // Night
    else {
      baseIntensity = 0;
    }

    // Apply season modifier (clamped to 0-1)
    return Math.min(1, Math.max(0, baseIntensity * seasonModifier));
  }

  getNightIntensity(): number {
    return 1 - this.getDaylightIntensity();
  }

  getDawnDuskIntensity(): number {
    const hours = this.gameTime / 60;

    // Dawn (5-7 AM) - peak at 6 AM
    if (hours >= this.DAWN_START && hours < this.DAWN_END) {
      const progress = (hours - this.DAWN_START) / (this.DAWN_END - this.DAWN_START);
      return Math.sin(progress * Math.PI);
    }

    // Dusk (6-8 PM) - peak at 7 PM
    if (hours >= this.DUSK_START && hours < this.DUSK_END) {
      const progress = (hours - this.DUSK_START) / (this.DUSK_END - this.DUSK_START);
      return Math.sin(progress * Math.PI);
    }

    return 0;
  }

  isNight(): boolean {
    const hours = this.gameTime / 60;
    return hours >= this.NIGHT_START || hours < this.NIGHT_END;
  }

  setTimeScale(scale: number): void {
    this.timeScale = Math.max(0.1, scale);
  }

  getTimeScale(): number {
    return this.timeScale;
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  isPaused(): boolean {
    return this.paused;
  }

  setTime(hours: number, minutes: number = 0): void {
    this.gameTime = hours * 60 + minutes;
    this.events.emit('time-changed', this.getTimeState());
  }

  setDay(day: number): void {
    this.day = Math.max(1, day);
    this.events.emit('new-day', { day: this.day });
  }

  /**
   * Advance to the next day (used for sleeping)
   * Returns the new day number
   */
  advanceToNextDay(): number {
    const previousSeason = this.getSeason();
    const wasLastDayOfSeason = isLastDayOfSeason(this.day);

    this.day++;
    this.gameTime = 6 * 60; // Reset to 6:00 AM

    // Emit new day event
    this.events.emit('new-day', {
      day: this.day,
      dayOfSeason: getDayOfSeason(this.day),
      season: this.getSeason(),
      year: this.getYear(),
    });

    // Check for season change
    const currentSeason = this.getSeason();
    if (wasLastDayOfSeason && currentSeason !== previousSeason) {
      this.events.emit('season-changed', {
        from: previousSeason,
        to: currentSeason,
        year: this.getYear(),
        day: this.day,
      });

      this.events.emit(`season-${currentSeason}`, {
        year: this.getYear(),
        day: this.day,
      });
    }

    this.events.emit('time-changed', this.getTimeState());

    return this.day;
  }

  // Serialization for save system
  toJSON(): { gameTime: number; day: number } {
    return {
      gameTime: this.gameTime,
      day: this.day,
    };
  }

  fromJSON(data: { gameTime: number; day: number }): void {
    this.gameTime = data.gameTime;
    this.day = data.day;
    this.events.emit('time-changed', this.getTimeState());
  }
}
