import { ChestReward, ChestTier, Rarity } from './types';
import { equippedLuck, makeOrb, randomOrbType } from './orbs';
import { Orb } from './types';

// Per-tier config: currency range, how many orbs drop, and base rarity weights.
const TIER_CONFIG: Record<
  ChestTier,
  { currency: [number, number]; orbCount: number; weights: Record<Rarity, number> }
> = {
  bronze: {
    currency: [10, 25],
    orbCount: 1,
    weights: { common: 80, rare: 18, epic: 2, legendary: 0 },
  },
  silver: {
    currency: [25, 50],
    orbCount: 1,
    weights: { common: 60, rare: 30, epic: 9, legendary: 1 },
  },
  gold: {
    currency: [50, 90],
    orbCount: 2,
    weights: { common: 40, rare: 38, epic: 18, legendary: 4 },
  },
  platinum: {
    currency: [90, 150],
    orbCount: 2,
    weights: { common: 25, rare: 38, epic: 27, legendary: 10 },
  },
};

function randInt([lo, hi]: [number, number]): number {
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

// Apply equipped-orb luck by shifting weight from common toward higher rarities.
function adjustedWeights(base: Record<Rarity, number>, luck: number): Record<Rarity, number> {
  const shift = base.common * Math.min(0.8, luck); // cap the drain on common
  return {
    common: base.common - shift,
    rare: base.rare + shift * 0.5,
    epic: base.epic + shift * 0.35,
    legendary: base.legendary + shift * 0.15,
  };
}

function rollRarity(weights: Record<Rarity, number>): Rarity {
  const entries = Object.entries(weights) as [Rarity, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [rarity, w] of entries) {
    if ((r -= w) <= 0) return rarity;
  }
  return 'common';
}

// Open a chest. `equipped` orbs influence rare-drop odds (the MVP boost).
export function openChest(tier: ChestTier, equipped: Orb[]): ChestReward {
  const cfg = TIER_CONFIG[tier];
  const luck = equippedLuck(equipped);
  const weights = adjustedWeights(cfg.weights, luck);

  const orbs: Orb[] = [];
  for (let i = 0; i < cfg.orbCount; i++) {
    orbs.push(makeOrb(randomOrbType(), rollRarity(weights)));
  }

  return { currency: randInt(cfg.currency), orbs };
}
