// The letter tiles on the grid: one glowing tile with the next letter the
// word needs, plus grey decoy tiles with other letters. Tiles are placed
// on empty cells only, never on the worm and never on each other.

import { DECOYS, GRID } from './config.js';
import { ALPHABET } from './words.js';
import { pickInt } from './random.js';

/** All cells of the grid, as {x, y} pairs. */
function allCells() {
  const cells = [];
  for (let y = 0; y < GRID.rows; y += 1) {
    for (let x = 0; x < GRID.cols; x += 1) cells.push({ x, y });
  }
  return cells;
}

/** A random empty cell: not on the worm, not on another tile. */
function freeCell(random, worm, tiles) {
  const taken = new Set();
  for (const part of worm.body) taken.add(`${part.x},${part.y}`);
  for (const tile of tiles) taken.add(`${tile.x},${tile.y}`);
  const free = allCells().filter((cell) => !taken.has(`${cell.x},${cell.y}`));
  if (free.length === 0) return null;
  return free[pickInt(random, free.length)];
}

/** A decoy letter: any letter except the one the word needs next. */
function decoyLetter(random, needed) {
  let letter = needed;
  while (letter === needed) letter = ALPHABET[pickInt(random, ALPHABET.length)];
  return letter;
}

export function makeTiles(random) {
  // tiles[0] is always the glowing target tile; the rest are decoys.
  const tiles = [];

  return {
    tiles,
    clear() {
      tiles.length = 0;
    },
    /** The tile the worm is about to eat, or null. */
    at(cell) {
      return tiles.find((tile) => tile.x === cell.x && tile.y === cell.y) ?? null;
    },
    /** Place the target tile (the next letter) and fresh decoys. */
    deal(needed, worm) {
      tiles.length = 0;
      const target = freeCell(random, worm, tiles);
      if (target === null) return;
      tiles.push({ ...target, letter: needed, target: true });
      for (let i = 0; i < DECOYS; i += 1) {
        const spot = freeCell(random, worm, tiles);
        if (spot === null) break;
        tiles.push({ ...spot, letter: decoyLetter(random, needed), target: false });
      }
    },
    /** Take a tile off the grid (it has just been eaten). */
    remove(tile) {
      const index = tiles.indexOf(tile);
      if (index !== -1) tiles.splice(index, 1);
    },
    /** The target tile, if one is on the grid. */
    target() {
      return tiles.find((tile) => tile.target) ?? null;
    },
  };
}
