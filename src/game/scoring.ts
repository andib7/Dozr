import { ChestTier, SleepGoal } from './types';

// --- time helpers ---------------------------------------------------------

// Parse "HH:MM" into minutes since midnight.
export function parseClock(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

// Smallest distance in minutes between two clock times, accounting for the
// 24h wrap (e.g. 23:30 and 00:15 are 45 min apart, not ~23h).
export function clockDistanceMinutes(aMinutes: number, bMinutes: number): number {
  const raw = Math.abs(aMinutes - bMinutes);
  return Math.min(raw, 24 * 60 - raw);
}

// Hours of sleep between two ISO datetimes.
export function durationHours(bedtimeISO: string, wakeISO: string): number {
  const ms = new Date(wakeISO).getTime() - new Date(bedtimeISO).getTime();
  return ms / (1000 * 60 * 60);
}

// Minutes-since-midnight for the local time portion of an ISO datetime.
export function clockOf(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

// --- scoring --------------------------------------------------------------

// Map an error (in some unit) to a 0..max score that decays linearly to 0 at
// `tolerance`, then stays 0. Smaller error = higher score.
function tolerant(error: number, tolerance: number, max: number): number {
  if (error >= tolerance) return 0;
  return max * (1 - error / tolerance);
}

export interface ScoreBreakdown {
  total: number; // 0-100
  duration: number;
  consistency: number;
  rest: number;
}

const DURATION_MAX = 40;
const CONSISTENCY_MAX = 40;
const REST_MAX = 20;

// Consistency-based Sleep Score. Rewards hitting the user's own target window
// and duration, plus how rested they felt.
export function computeScore(
  goal: SleepGoal,
  bedtimeISO: string,
  wakeISO: string,
  restRating: number,
): ScoreBreakdown {
  // Duration: full marks within 0.5h of target, decaying to 0 at 3h off.
  const dur = durationHours(bedtimeISO, wakeISO);
  const durErr = Math.max(0, Math.abs(dur - goal.targetDurationHours) - 0.5);
  const duration = Math.round(tolerant(durErr, 2.5, DURATION_MAX));

  // Consistency: average closeness of bedtime & wake to target clock times.
  // Full marks within 15 min, decaying to 0 at 2h off.
  const bedErr = Math.max(0, clockDistanceMinutes(clockOf(bedtimeISO), parseClock(goal.targetBedtime)) - 15);
  const wakeErr = Math.max(0, clockDistanceMinutes(clockOf(wakeISO), parseClock(goal.targetWakeTime)) - 15);
  const bedScore = tolerant(bedErr, 120, CONSISTENCY_MAX / 2);
  const wakeScore = tolerant(wakeErr, 120, CONSISTENCY_MAX / 2);
  const consistency = Math.round(bedScore + wakeScore);

  // Rest: linear from rating 1..5.
  const rest = Math.round(((Math.min(5, Math.max(1, restRating)) - 1) / 4) * REST_MAX);

  const total = Math.min(100, duration + consistency + rest);
  return { total, duration, consistency, rest };
}

// Sleep Score -> chest tier.
export function chestTierForScore(score: number): ChestTier {
  if (score >= 90) return 'platinum';
  if (score >= 75) return 'gold';
  if (score >= 55) return 'silver';
  return 'bronze';
}

// Was the log made soon enough after waking to earn the Early Log Bonus?
// Carrot, not stick: logging within 60 min of wake time counts.
export function isEarlyLog(wakeISO: string, loggedAtISO: string): boolean {
  const mins = (new Date(loggedAtISO).getTime() - new Date(wakeISO).getTime()) / (1000 * 60);
  return mins >= -10 && mins <= 60;
}
