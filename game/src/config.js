// Letterworm tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// The word grid sits under the HUD bar. 16 columns by 10 rows of 64px cells.
export const GRID = { cols: 16, rows: 10, cell: 64, originX: 128, originY: 72 };

// One worm step every TICK_MS milliseconds; each round the worm gets quicker.
export const TICK = { startMs: 210, fasterPerRoundMs: 15, fastestMs: 120 };

// The six words to spell, in order. Short first, longer and quicker later.
export const WORDS = ['MOON', 'COMET', 'PLANET', 'ROCKET', 'GALAXY', 'COSMOS'];

// How many wrong bites and crashes the worm survives in one run.
export const LIVES = 3;

// Points: a right letter, a finished word, and a heart left at the win.
export const POINTS = { letter: 10, word: 50, heartLeft: 25 };

// Decoys on the grid at once, and how long a wrong bite stuns the worm (ms).
export const DECOYS = 2;
export const STUN_MS = 500;

export const PALETTE = {
  backdrop: '#0d1220',
  sky: '#141a2e',
  gridLine: '#232c47',
  star: '#8fa3d9',
  worm: '#58d68d',
  wormBelly: '#2e8b57',
  wormEye: '#0d1220',
  targetLetter: '#f2c94c',
  targetGlow: '#f2c94c',
  decoyLetter: '#9aa5b1',
  decoyTile: '#2a3040',
  tile: '#1d2438',
  panel: '#1b2236',
  panelEdge: '#3a4a6b',
  text: '#eef1f5',
  muted: '#9aa5b1',
  accent: '#f2c94c',
  danger: '#e5534b',
  good: '#58d68d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Best score, kept in this browser only.
export const BEST_KEY = 'letterworm.best';
