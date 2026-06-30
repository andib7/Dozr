import { ORB_TYPE_KEYS, OrbTypeKey } from '../theme/colors';
import { Orb, Rarity, RARITY_ORDER } from './types';

let counter = 0;
export function newId(prefix = 'orb'): string {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter}`;
}

export function makeOrb(type: OrbTypeKey, rarity: Rarity): Orb {
  return { id: newId(), type, rarity };
}

export function randomOrbType(): OrbTypeKey {
  return ORB_TYPE_KEYS[Math.floor(Math.random() * ORB_TYPE_KEYS.length)];
}

// Combine/upgrade: 3 orbs of the same type AND rarity -> 1 orb of the next
// rarity up (same type). Legendary can't be upgraded. Returns null if the
// inputs are invalid.
export const COMBINE_COST = 3;

export function canCombine(orbs: Orb[]): boolean {
  if (orbs.length !== COMBINE_COST) return false;
  const [first] = orbs;
  if (first.rarity === 'legendary') return false;
  return orbs.every((o) => o.type === first.type && o.rarity === first.rarity);
}

export function nextRarity(r: Rarity): Rarity | null {
  const i = RARITY_ORDER.indexOf(r);
  return i >= 0 && i < RARITY_ORDER.length - 1 ? RARITY_ORDER[i + 1] : null;
}

export function combine(orbs: Orb[]): Orb | null {
  if (!canCombine(orbs)) return null;
  const up = nextRarity(orbs[0].rarity);
  if (!up) return null;
  return makeOrb(orbs[0].type, up);
}

// The MVP boost: the equipped orb improves rare-drop chance in chests. This
// returns a 0..1 "luck" value summed across equipped orbs, scaled by rarity.
const RARITY_LUCK: Record<Rarity, number> = {
  common: 0.05,
  rare: 0.1,
  epic: 0.18,
  legendary: 0.3,
};

export function equippedLuck(equipped: Orb[]): number {
  return equipped.reduce((sum, o) => sum + RARITY_LUCK[o.rarity], 0);
}
