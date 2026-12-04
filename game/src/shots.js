// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world, steered by an autopilot, so the
// frame is what a short game really looks like and the same seed always
// gives the same frame.

import { GRID } from './config.js';
import { EVENT_OVER, EVENT_WORD } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_TICKS = 30;
const PLAY_TICKS = 120;
const END_BLIND_TICKS = 300;
const END_MAX_TICKS = 5000;

const TURNS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/** Manhattan distance between two grid cells. */
function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Is this cell outside the grid, or inside the worm's body? */
function blocked(world, cell) {
  if (cell.x < 0 || cell.x >= GRID.cols || cell.y < 0 || cell.y >= GRID.rows) return true;
  return world.worm.body.slice(0, -1).some((part) => part.x === cell.x && part.y === cell.y);
}

/**
 * Breadth-first step toward the target: the shortest path around the
 * worm's own body (the tail tip is about to move away, so it is not an
 * obstacle) and, when possible, around the decoy tiles. Greedy steering
 * alone loops forever: a body that blocks the direct route makes every
 * step away look cheaper than the step that breaks the loop.
 */
function bfsStep(world, target, avoidDecoys) {
  const head = world.worm.body[0];
  const key = (cell) => `${cell.x},${cell.y}`;
  const blockedCells = new Set();
  const body = world.worm.body;
  for (let i = 0; i < body.length - 1; i += 1) blockedCells.add(key(body[i]));
  if (avoidDecoys) {
    for (const tile of world.tiles.tiles) {
      if (!tile.target) blockedCells.add(key(tile));
    }
  }
  const cameFrom = new Map();
  const seen = new Set([key(head)]);
  const queue = [head];
  while (queue.length > 0) {
    const current = queue.shift();
    if (current.x === target.x && current.y === target.y) {
      let cell = current;
      let first = null;
      while (!(cell.x === head.x && cell.y === head.y)) {
        const step = cameFrom.get(key(cell));
        first = step.dir;
        cell = step.from;
      }
      return first;
    }
    for (const dir of TURNS) {
      const next = { x: current.x + dir.x, y: current.y + dir.y };
      if (next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows) continue;
      if (blockedCells.has(key(next)) || seen.has(key(next))) continue;
      seen.add(key(next));
      cameFrom.set(key(next), { from: current, dir });
      queue.push(next);
    }
  }
  return null;
}

/**
 * The safe autopilot: follow the shortest path to the glowing letter
 * when one exists, else fall back to the closest safe step.
 */
export function safeSteer(world) {
  const worm = world.worm;
  const target = world.tiles.target();
  if (target === null) return worm.direction;
  const head = worm.body[0];
  const current = worm.direction;
  const step = bfsStep(world, target, true) ?? bfsStep(world, target, false);
  if (step !== null) return step;
  let best = current;
  let bestCost = Infinity;
  for (const turn of TURNS) {
    if (turn.x === -current.x && turn.y === -current.y) continue;
    const next = { x: head.x + turn.x, y: head.y + turn.y };
    if (blocked(world, next)) continue;
    const tile = world.tiles.at(next);
    // Stepping onto the glowing letter ends the hunt: take it at any cost.
    if (tile !== null && tile.target) return turn;
    let cost = distance(next, target);
    if (tile !== null && !tile.target) cost += 100;
    // A nudge, not a veto, against a cell whose onward cell is blocked:
    // a hard veto made the worm refuse the whole outer ring, where a
    // target in the corner sits, and loop forever one cell away from it.
    const after = { x: next.x + turn.x, y: next.y + turn.y };
    if (blocked(world, after)) cost += 3;
    if (cost < bestCost) {
      bestCost = cost;
      best = turn;
    }
  }
  return best;
}

/** The reckless autopilot: straight at the glowing letter, no looking. */
function blindSteer(world) {
  const target = world.tiles.target();
  if (target === null) return world.worm.direction;
  const head = world.worm.body[0];
  if (target.x !== head.x) return { x: Math.sign(target.x - head.x), y: 0 };
  return { x: 0, y: Math.sign(target.y - head.y) };
}

/** Run the world forward, one tick at a time, with the given steering. */
function runTicks(world, count, steer) {
  let events = 0;
  for (let i = 0; i < count; i += 1) {
    events = world.step(world.tickMs(), steer(world));
    if (world.state.status !== 'playing') break;
  }
  return events;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    runTicks(world, START_TICKS, safeSteer);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    let eaten = 0;
    for (let i = 0; i < PLAY_TICKS; i += 1) {
      const events = world.step(world.tickMs(), safeSteer(world));
      if (events & EVENT_WORD) eaten += 1;
      if (eaten >= 1 || world.state.status !== 'playing') break;
    }
    const over = world.state.status !== 'playing';
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // End: play blindly until the hearts run out, then wander at random
  // until they do. Either way the frame shows a finished run.
  runTicks(world, END_BLIND_TICKS, blindSteer);
  let guard = 0;
  while (world.state.status === 'playing' && guard < END_MAX_TICKS) {
    const events = world.step(world.tickMs(), TURNS[guard % TURNS.length]);
    guard += 1;
    if (events & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
