import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppData, ChestReward, Orb, SleepGoal, SleepLog } from '../game/types';
import { chestTierForScore, computeScore, isEarlyLog } from '../game/scoring';
import { openChest } from '../game/chest';
import { combine, newId } from '../game/orbs';
import { defaultData, loadData, saveData } from './storage';

interface LogInput {
  bedtime: string; // ISO
  wakeTime: string; // ISO
  restRating: number;
}

interface AppContextValue {
  data: AppData;
  ready: boolean;
  // returns the created log so a screen can route to the reveal
  addSleepLog: (input: LogInput) => SleepLog;
  openChestForLog: (logId: string) => ChestReward | null;
  equippedOrbs: () => Orb[];
  toggleEquip: (orbId: string) => void;
  combineOrbs: (orbIds: string[]) => boolean;
  setGoal: (goal: SleepGoal) => void;
  completeOnboarding: (goal: SleepGoal) => void;
  setPremium: (on: boolean) => void;
  reset: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      setReady(true);
    });
  }, []);

  // Persist on every change once loaded.
  useEffect(() => {
    if (ready) saveData(data);
  }, [data, ready]);

  function todayKey(iso: string): string {
    return new Date(iso).toISOString().slice(0, 10);
  }

  function addSleepLog(input: LogInput): SleepLog {
    const loggedAt = new Date().toISOString();
    const breakdown = computeScore(data.goal, input.bedtime, input.wakeTime, input.restRating);
    const early = isEarlyLog(input.wakeTime, loggedAt);
    // Early Log Bonus: small score nudge (carrot).
    const score = Math.min(100, breakdown.total + (early ? 5 : 0));
    const log: SleepLog = {
      id: newId('log'),
      date: todayKey(input.wakeTime),
      bedtime: input.bedtime,
      wakeTime: input.wakeTime,
      restRating: input.restRating,
      loggedAt,
      score,
      earlyLogBonus: early,
      chestTier: chestTierForScore(score),
      opened: false,
    };

    setData((prev) => {
      // Streak: increment if this morning is consecutive to the last log.
      const last = prev.logs[0];
      let streak = prev.player.streak;
      if (!last) streak = 1;
      else {
        const gapDays = Math.round(
          (new Date(log.date).getTime() - new Date(last.date).getTime()) / 86400000,
        );
        streak = gapDays === 1 ? streak + 1 : gapDays === 0 ? streak : 1;
      }
      return {
        ...prev,
        logs: [log, ...prev.logs],
        player: {
          ...prev.player,
          streak,
          longestStreak: Math.max(prev.player.longestStreak, streak),
          xp: prev.player.xp + score,
        },
      };
    });

    return log;
  }

  function equippedOrbs(): Orb[] {
    const ids = new Set(data.player.equippedOrbIds);
    return data.player.orbs.filter((o) => ids.has(o.id));
  }

  function openChestForLog(logId: string): ChestReward | null {
    const log = data.logs.find((l) => l.id === logId);
    if (!log || log.opened) return null;
    const reward = openChest(log.chestTier, equippedOrbs());

    setData((prev) => ({
      ...prev,
      logs: prev.logs.map((l) => (l.id === logId ? { ...l, opened: true } : l)),
      player: {
        ...prev.player,
        currency: prev.player.currency + reward.currency,
        orbs: [...prev.player.orbs, ...reward.orbs],
      },
    }));

    return reward;
  }

  function toggleEquip(orbId: string) {
    setData((prev) => {
      const equipped = prev.player.equippedOrbIds;
      let next: string[];
      if (equipped.includes(orbId)) {
        next = equipped.filter((id) => id !== orbId);
      } else if (equipped.length < prev.player.maxEquippedOrbs) {
        next = [...equipped, orbId];
      } else {
        // Slot full: replace the oldest equipped orb.
        next = [...equipped.slice(1), orbId];
      }
      return { ...prev, player: { ...prev.player, equippedOrbIds: next } };
    });
  }

  function combineOrbs(orbIds: string[]): boolean {
    const inputs = data.player.orbs.filter((o) => orbIds.includes(o.id));
    const result = combine(inputs);
    if (!result) return false;
    setData((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        orbs: [...prev.player.orbs.filter((o) => !orbIds.includes(o.id)), result],
        equippedOrbIds: prev.player.equippedOrbIds.filter((id) => !orbIds.includes(id)),
      },
    }));
    return true;
  }

  function setGoal(goal: SleepGoal) {
    setData((prev) => ({ ...prev, goal }));
  }

  function completeOnboarding(goal: SleepGoal) {
    setData((prev) => ({ ...prev, goal, onboarded: true }));
  }

  function setPremium(on: boolean) {
    setData((prev) => ({
      ...prev,
      player: { ...prev.player, isPremium: on, maxEquippedOrbs: on ? 2 : 1 },
    }));
  }

  function reset() {
    setData({ ...defaultData });
  }

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      ready,
      addSleepLog,
      openChestForLog,
      equippedOrbs,
      toggleEquip,
      combineOrbs,
      setGoal,
      completeOnboarding,
      setPremium,
      reset,
    }),
    [data, ready],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
