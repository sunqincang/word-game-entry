// Letterworm's rules and state, with no drawing and no browser in it.
// step() advances one worm tick and returns what happened as bit flags,
// so the caller can react (sounds, messages, screens) without the world
// knowing about any of them.

import { LIVES, STUN_MS, TICK } from './config.js';
import { makeRandom } from './random.js';
import { makeWorm } from './worm.js';
import { makeTiles } from './letters.js';
import {
  letterPoints,
  roundCount,
  winBonus,
  wordForRound,
  wordPoints,
} from './words.js';

export const EVENT_EAT_OK = 1;
export const EVENT_EAT_BAD = 2;
export const EVENT_HIT = 4;
export const EVENT_WORD = 8;
export const EVENT_WIN = 16;
export const EVENT_OVER = 32;

/** How fast the worm moves this round, in milliseconds per tick. */
export function tickMs(round) {
  return Math.max(
    TICK.fastestMs,
    TICK.startMs - round * TICK.fasterPerRoundMs,
  );
}

export function makeWorld(seed) {
  const random = makeRandom(seed);
  const worm = makeWorm();
  const tiles = makeTiles(random);
  const state = {
    round: 0,
    word: wordForRound(0),
    collected: 0,
    score: 0,
    lives: LIVES,
    stunMs: 0,
    elapsedMs: 0,
    status: 'playing',
  };

  /** The letter the word needs next. */
  function needed() {
    return state.word[state.collected];
  }

  function loseLife() {
    state.lives -= 1;
    if (state.lives <= 0) {
      state.status = 'lost';
      return EVENT_OVER;
    }
    return 0;
  }

  function crash() {
    let events = EVENT_HIT;
    events |= loseLife();
    if (state.status === 'playing') {
      worm.reset();
      // A tile under the fresh worm would be eaten for free: re-deal.
      if (worm.body.some((part) => tiles.at(part) !== null)) {
        tiles.deal(needed(), worm);
      }
    }
    return events;
  }

  function startRound() {
    state.word = wordForRound(state.round);
    state.collected = 0;
    worm.reset();
    tiles.deal(needed(), worm);
  }

  function reset() {
    state.round = 0;
    state.score = 0;
    state.lives = LIVES;
    state.stunMs = 0;
    state.elapsedMs = 0;
    state.status = 'playing';
    startRound();
  }

  /**
   * One worm tick. `request` is the steering direction {x, y}. Returns the
   * EVENT_* flags for what happened on this tick.
   */
  function step(dtMs, request) {
    if (state.status !== 'playing') return 0;
    state.elapsedMs += dtMs;
    if (state.stunMs > 0) {
      state.stunMs -= dtMs;
      return 0;
    }
    worm.steer(request);
    if (worm.hitsWall() || worm.hitsSelf()) return crash();

    const head = worm.advance();
    const tile = tiles.at(head);
    if (tile === null) return 0;

    if (tile.target) {
      tiles.remove(tile);
      worm.grow();
      state.score += letterPoints();
      state.collected += 1;
      if (state.collected < state.word.length) {
        tiles.deal(needed(), worm);
        return EVENT_EAT_OK;
      }
      state.score += wordPoints();
      state.round += 1;
      if (state.round >= roundCount()) {
        state.score += winBonus(state.lives);
        state.status = 'won';
        return EVENT_EAT_OK | EVENT_WORD | EVENT_WIN;
      }
      startRound();
      return EVENT_EAT_OK | EVENT_WORD;
    }

    // A decoy: it bites. One heart gone, the worm stunned, the tile gone.
    tiles.remove(tile);
    state.stunMs = STUN_MS;
    let events = EVENT_EAT_BAD;
    events |= loseLife();
    return events;
  }

  reset();
  return {
    state,
    worm,
    tiles,
    reset,
    step,
    needed,
    tickMs() {
      return tickMs(state.round);
    },
  };
}
