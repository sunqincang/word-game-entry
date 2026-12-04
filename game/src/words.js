// The words Letterworm asks for, and the scoring around them.
// All six are plain space words; the game spells them in order, short
// first, and the worm speeds up a little with every word finished.

import { POINTS, WORDS } from './config.js';

/** The word for a round (0-based). Rounds past the list repeat the last. */
export function wordForRound(round) {
  return WORDS[Math.min(round, WORDS.length - 1)];
}

/** How many rounds a full run has. */
export function roundCount() {
  return WORDS.length;
}

/** Points for eating one right letter. */
export function letterPoints() {
  return POINTS.letter;
}

/** Points for finishing a word: a flat bonus for the word itself. */
export function wordPoints() {
  return POINTS.word;
}

/** Win bonus: every heart still alive when the last word is spelled. */
export function winBonus(heartsLeft) {
  return heartsLeft * POINTS.heartLeft;
}

/** The alphabet a decoy letter is drawn from. */
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
