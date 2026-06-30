# Lumen — Sleep Rewards App

A mobile (React Native + Expo v56 + TypeScript) app that gamifies good sleep
habits for a general audience, with a social/competitive layer.

> Expo v56 — read versioned docs at https://docs.expo.dev/versions/v56.0.0/
> before writing code that touches Expo APIs.

## The core loop (morning ritual)
Open app → log last night's sleep → animated Sleep Score reveal → chest tier
reveal → tap to open chest (currency + orbs) → social nudge → done.

## Key concepts
- **Sleep Score (0-100)**: consistency-based. Duration match (40) + bedtime/wake
  closeness to the user's own target (40) + self-rated rest (20). See
  `src/game/scoring.ts`.
- **Chests**: tier (bronze/silver/gold/platinum) from the score. Weighted loot
  table. `src/game/chest.ts`.
- **Orbs**: 5 types (Amber=Consistency, Violet=Deep Rest, Gold=Fortune,
  Teal=Early Bird, Crimson=Rivalry). MVP boost = equipped orb improves rare-drop
  chance. Combine 3 same-type/rarity → 1 next rarity. `src/game/orbs.ts`.
- **Early Log Bonus**: +5 score for logging within 60 min of waking (carrot, no
  penalty for logging late).
- **Equip slots**: 1 free, 2 for premium (`maxEquippedOrbs`).

## Architecture
- `src/game/*` — pure TypeScript game logic (no React). Easily unit-testable.
- `src/state/AppContext.tsx` — single React Context holding all app data, with
  actions. Persisted to AsyncStorage (`src/state/storage.ts`).
- `src/screens/*` — one file per screen.
- `src/navigation/RootNavigator.tsx` — onboarding gate + bottom tabs (Home /
  Orbs / Squad) + modal stack (LogSleep, Reveal).
- `src/components/ui.tsx`, `TimeStepper.tsx` — shared UI.

## Run
- `npm start` then press `w` (web), `a` (Android), or scan QR with Expo Go.
- `npx tsc --noEmit` to typecheck.

## Not yet built (next steps)
- Backend + real friends/squads (Squad screen uses mock data).
- Apple Health / Google Fit import (currently manual logging only).
- Other orb boost types beyond chest odds; cosmetic shop for currency.

Note: requires Node >= 20.19.4 (current dev machine is 20.16 — bundles but warns).
