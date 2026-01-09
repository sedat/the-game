export enum Season {
  SPRING = 'spring',
  SUMMER = 'summer',
  FALL = 'fall',
  WINTER = 'winter',
}

export interface SeasonDefinition {
  id: Season;
  name: string;
  description: string;
  daysPerSeason: number;
  colorTint: number; // Hex color for visual overlay
  tintIntensity: number; // 0-1 how strong the tint is
  cropGrowthModifier: number; // Multiplier for crop growth speed
  weatherChances: WeatherChances;
  ambientLightModifier: number; // Affects daylight intensity
}

export interface WeatherChances {
  sunny: number;
  cloudy: number;
  rainy: number;
  stormy: number;
}

export const DAYS_PER_SEASON = 28;
export const SEASONS_PER_YEAR = 4;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * SEASONS_PER_YEAR; // 112 days

export const SEASON_ORDER: Season[] = [
  Season.SPRING,
  Season.SUMMER,
  Season.FALL,
  Season.WINTER,
];

export const SEASON_REGISTRY: Record<Season, SeasonDefinition> = {
  [Season.SPRING]: {
    id: Season.SPRING,
    name: 'Spring',
    description: 'A time of new beginnings. Ideal for planting spring crops.',
    daysPerSeason: DAYS_PER_SEASON,
    colorTint: 0x90ee90, // Light green
    tintIntensity: 0.08,
    cropGrowthModifier: 1.0,
    weatherChances: {
      sunny: 0.5,
      cloudy: 0.25,
      rainy: 0.2,
      stormy: 0.05,
    },
    ambientLightModifier: 1.0,
  },
  [Season.SUMMER]: {
    id: Season.SUMMER,
    name: 'Summer',
    description: 'Hot and sunny days. Perfect for summer crops.',
    daysPerSeason: DAYS_PER_SEASON,
    colorTint: 0xffd700, // Golden yellow
    tintIntensity: 0.1,
    cropGrowthModifier: 1.2, // Crops grow faster in summer
    weatherChances: {
      sunny: 0.7,
      cloudy: 0.15,
      rainy: 0.1,
      stormy: 0.05,
    },
    ambientLightModifier: 1.15, // Brighter days
  },
  [Season.FALL]: {
    id: Season.FALL,
    name: 'Fall',
    description: 'Harvest time approaches. Plant fall crops before winter.',
    daysPerSeason: DAYS_PER_SEASON,
    colorTint: 0xffa500, // Orange
    tintIntensity: 0.12,
    cropGrowthModifier: 0.9,
    weatherChances: {
      sunny: 0.4,
      cloudy: 0.3,
      rainy: 0.25,
      stormy: 0.05,
    },
    ambientLightModifier: 0.9, // Shorter days
  },
  [Season.WINTER]: {
    id: Season.WINTER,
    name: 'Winter',
    description: 'Cold and harsh. Most crops cannot survive outside.',
    daysPerSeason: DAYS_PER_SEASON,
    colorTint: 0xadd8e6, // Light blue
    tintIntensity: 0.15,
    cropGrowthModifier: 0.0, // Outdoor crops die
    weatherChances: {
      sunny: 0.3,
      cloudy: 0.35,
      rainy: 0.15, // Snow instead of rain
      stormy: 0.2, // Blizzards
    },
    ambientLightModifier: 0.75, // Shortest days
  },
};

export function getSeasonDefinition(season: Season): SeasonDefinition {
  return SEASON_REGISTRY[season];
}

export function getSeasonFromDay(day: number): Season {
  // Day 1-28 = Spring, 29-56 = Summer, 57-84 = Fall, 85-112 = Winter
  const dayOfYear = ((day - 1) % DAYS_PER_YEAR) + 1;
  const seasonIndex = Math.floor((dayOfYear - 1) / DAYS_PER_SEASON);
  return SEASON_ORDER[seasonIndex] ?? Season.SPRING;
}

export function getDayOfSeason(day: number): number {
  // Returns 1-28
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function getYear(day: number): number {
  // Year 1 starts on day 1
  return Math.floor((day - 1) / DAYS_PER_YEAR) + 1;
}

export function getNextSeason(season: Season): Season {
  const currentIndex = SEASON_ORDER.indexOf(season);
  return SEASON_ORDER[(currentIndex + 1) % SEASON_ORDER.length] ?? Season.SPRING;
}

export function getDaysUntilSeasonEnd(day: number): number {
  const dayOfSeason = getDayOfSeason(day);
  return DAYS_PER_SEASON - dayOfSeason;
}

export function isLastDayOfSeason(day: number): boolean {
  return getDayOfSeason(day) === DAYS_PER_SEASON;
}

export function getSeasonDisplayName(season: Season): string {
  return SEASON_REGISTRY[season].name;
}

// Seasonal color palettes for UI and world rendering
export const SEASON_PALETTES = {
  [Season.SPRING]: {
    primary: 0x90ee90,
    secondary: 0xffc0cb,
    accent: 0x98fb98,
    grass: 0x7ccd7c,
    leaves: 0x90ee90,
  },
  [Season.SUMMER]: {
    primary: 0x32cd32,
    secondary: 0xffd700,
    accent: 0x00ced1,
    grass: 0x228b22,
    leaves: 0x228b22,
  },
  [Season.FALL]: {
    primary: 0xffa500,
    secondary: 0xdc143c,
    accent: 0xdaa520,
    grass: 0x9acd32,
    leaves: 0xff8c00,
  },
  [Season.WINTER]: {
    primary: 0xadd8e6,
    secondary: 0xffffff,
    accent: 0x87ceeb,
    grass: 0xe0e0e0, // Snow covered
    leaves: 0x8b4513, // Bare branches
  },
};
