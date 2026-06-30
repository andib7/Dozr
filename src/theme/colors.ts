// App color palette. Dark, calm, "nighttime" feel with vivid orb accents.

export const colors = {
  bg: '#0E1228',
  bgElevated: '#171C3A',
  card: '#1E2547',
  cardBorder: '#2A3262',
  text: '#EaEBF5',
  textDim: '#9AA0C2',
  textFaint: '#5C638C',
  accent: '#6C7BFF',
  success: '#4ADE80',
  warn: '#FBBF24',
  danger: '#F87171',
} as const;

// The five orb types. `key` is the stable id stored in data; the rest is presentation.
export const ORB_TYPES = {
  amber: {
    key: 'amber',
    name: 'Amber',
    theme: 'Consistency',
    color: '#F5A623',
    glow: '#FFD37A',
    blurb: 'Boosts streak & score from regular sleep.',
  },
  violet: {
    key: 'violet',
    name: 'Violet',
    theme: 'Deep Rest',
    color: '#A06BFF',
    glow: '#C9A6FF',
    blurb: 'Boosts rare drop chance on restful nights.',
  },
  gold: {
    key: 'gold',
    name: 'Gold',
    theme: 'Fortune',
    color: '#F2D24B',
    glow: '#FFF0A6',
    blurb: 'Boosts currency earned from chests.',
  },
  teal: {
    key: 'teal',
    name: 'Teal',
    theme: 'Early Bird',
    color: '#2DD4BF',
    glow: '#9DF5EA',
    blurb: 'Boosts the bonus for logging right after waking.',
  },
  crimson: {
    key: 'crimson',
    name: 'Crimson',
    theme: 'Rivalry',
    color: '#F2547B',
    glow: '#FFA6BC',
    blurb: 'Boosts points toward friend & squad standings.',
  },
} as const;

export type OrbTypeKey = keyof typeof ORB_TYPES;
export const ORB_TYPE_KEYS = Object.keys(ORB_TYPES) as OrbTypeKey[];
