// The worm itself: a list of grid cells, head first, moving one cell per
// tick. It knows nothing about words or letters, only where its body is
// and whether a step would hit a wall or itself.

import { GRID } from './config.js';

/** Where a fresh worm starts: three cells across the middle, facing right. */
export function makeWorm() {
  const midY = Math.floor(GRID.rows / 2);
  const midX = Math.floor(GRID.cols / 2);
  const body = [
    { x: midX, y: midY },
    { x: midX - 1, y: midY },
    { x: midX - 2, y: midY },
  ];
  let direction = { x: 1, y: 0 };
  let growBy = 0;

  return {
    body,
    get direction() {
      return direction;
    },
    reset() {
      body.length = 0;
      body.push(
        { x: midX, y: midY },
        { x: midX - 1, y: midY },
        { x: midX - 2, y: midY },
      );
      direction = { x: 1, y: 0 };
      growBy = 0;
    },
    /** Queue one extra segment, added as the worm moves. */
    grow() {
      growBy += 1;
    },
    /** Is this cell part of the worm (the tail tip counts, it moves away)? */
    occupies(cell) {
      return body.some((part) => part.x === cell.x && part.y === cell.y);
    },
    /** The cell the head would enter if it kept its direction. */
    headAhead() {
      return { x: body[0].x + direction.x, y: body[0].y + direction.y };
    },
    /** Turn, unless the request is a U-turn or a standstill. */
    steer(request) {
      if (!request || (request.x === 0 && request.y === 0)) return;
      if (request.x === -direction.x && request.y === -direction.y) return;
      direction = { x: request.x, y: request.y };
    },
    /** One step: move the head forward, drop the tail unless growing. */
    advance() {
      const next = this.headAhead();
      body.unshift(next);
      if (growBy > 0) growBy -= 1;
      else body.pop();
      return next;
    },
    /** Would the head's next cell leave the grid? */
    hitsWall() {
      const next = this.headAhead();
      return (
        next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows
      );
    },
    /** Would the head's next cell run into its own body? The tail tip is
     *  about to move away, so it does not count as a collision. */
    hitsSelf() {
      const next = this.headAhead();
      return body.slice(0, -1).some((part) => part.x === next.x && part.y === next.y);
    },
  };
}
