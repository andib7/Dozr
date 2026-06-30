import { OrbTypeKey } from '../theme/colors';

// Rarity tiers shared by orbs and (later) other loot.
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary'];

export const RARITY_META: Record<Rarity, { name: string; color: string }> = {
  common: { name: 'Common', color: '#9AA0C2' },
  rare: { name: 'Rare', color: '#6C7BFF' },
  epic: { name: 'Epic', color: '#A06BFF' },
  legendary: { name: 'Legendary', color: '#F2D24B' },
};

// Chest tiers earned from the nightly Sleep Score.
export type ChestTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export const CHEST_META: Record<ChestTier, { name: string; color: string }> = {
  bronze: { name: 'Bronze', color: '#CD7F32' },
  silver: { name: 'Silver', color: '#C0C7D8' },
  gold: { name: 'Gold', color: '#F2D24B' },
  platinum: { name: 'Platinum', color: '#7FE7E0' },
};

// A single owned orb instance.
export interface Orb {
  id: string;
  type: OrbTypeKey;
  rarity: Rarity;
}

// One night of logged sleep.
export interface SleepLog {
  id: string;
  date: string; // ISO date of the wake-up morning, e.g. "2026-06-29"
  bedtime: string; // ISO datetime
  wakeTime: string; // ISO datetime
  restRating: number; // 1-5 self report
  loggedAt: string; // ISO datetime the user actually logged
  score: number; // 0-100 computed Sleep Score
  earlyLogBonus: boolean;
  chestTier: ChestTier;
  opened: boolean;
}

// What a chest gave when opened.
export interface ChestReward {
  currency: number;
  orbs: Orb[];
}

// User goal/profile config.
export interface SleepGoal {
  targetBedtime: string; // "HH:MM" 24h, the user's intended bedtime
  targetWakeTime: string; // "HH:MM"
  targetDurationHours: number; // e.g. 8
}

export interface PlayerState {
  currency: number;
  xp: number;
  streak: number;
  longestStreak: number;
  orbs: Orb[];
  equippedOrbIds: string[];
  maxEquippedOrbs: number; // 1 free, 2 for premium
  isPremium: boolean;
}

export interface AppData {
  goal: SleepGoal;
  player: PlayerState;
  logs: SleepLog[];
  onboarded: boolean;
}
