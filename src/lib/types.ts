import type { Tag } from '../data/recipes';

export interface Settings {
  dishesPerWeek: number;
  portions: number;
  avoid: string;
  startTime: string; // "10:00"
}

export interface Source {
  id: string;
  kind: 'site' | 'recipe';
  name: string;
  url: string;
  // only for kind === 'recipe'
  tag?: Tag;
  cookMinutes?: number;
  jarMl?: 400 | 500;
  ingredients?: string;
  /** Photo taken from the recipe page; '' = looked, none found. */
  image?: string;
}

export interface Plan {
  id: string;
  weekStart: string; // ISO date of Monday
  dishIds: string[];
}

export interface Data {
  settings: Settings;
  sources: Source[];
  ratings: Record<string, number>;
  favorites: string[];
  eaten: Record<string, number>;
  plan: Plan | null;
  cookingDone: string[];
  /** Dishes from last week waiting for a rating. */
  toRate: string[];
}

export const defaultData = (): Data => ({
  settings: { dishesPerWeek: 5, portions: 8, avoid: '', startTime: '10:00' },
  sources: [
    { id: 'jadlonomia', kind: 'site', name: 'Jadłonomia', url: 'https://jadlonomia.com/' },
    { id: 'rozkoszny', kind: 'site', name: 'Rozkoszny', url: 'https://www.rozkoszny.pl/' },
    { id: 'kwestiasmaku', kind: 'site', name: 'Kwestia Smaku', url: 'https://www.kwestiasmaku.com/' },
    { id: 'kukbuk', kind: 'site', name: 'Kukbuk', url: 'https://kukbuk.pl/' },
  ],
  ratings: {},
  favorites: [],
  eaten: {},
  plan: null,
  cookingDone: [],
  toRate: [],
});
