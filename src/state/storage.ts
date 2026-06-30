import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData } from '../game/types';

const KEY = 'sleepapp:data:v1';

export const defaultData: AppData = {
  onboarded: false,
  goal: {
    targetBedtime: '23:00',
    targetWakeTime: '07:00',
    targetDurationHours: 8,
  },
  player: {
    currency: 0,
    xp: 0,
    streak: 0,
    longestStreak: 0,
    orbs: [],
    equippedOrbIds: [],
    maxEquippedOrbs: 1,
    isPremium: false,
  },
  logs: [],
};

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return defaultData;
    // Shallow-merge so new fields in defaultData survive older saves.
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      ...defaultData,
      ...parsed,
      goal: { ...defaultData.goal, ...parsed.goal },
      player: { ...defaultData.player, ...parsed.player },
      logs: parsed.logs ?? [],
    };
  } catch {
    return defaultData;
  }
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // best-effort; ignore write failures for MVP
  }
}

export async function clearData(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}
