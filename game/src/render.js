// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred, the
// margin filled with the backdrop colour. Flat shapes and canvas text:
// the grid, the worm, the letter tiles, the HUD and the panels.

import { FIELD, FONT, GRID, LIVES, PALETTE } from './config.js';
import { roundCount } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const CELL = GRID.cell;
const ORIGIN_X = GRID.originX;
const ORIGIN_Y = GRID.originY;

// A fixed starfield, placed by a tiny hash so every run shows the same sky.
const STARS = [];
for (let i = 0; i < 90; i += 1) {
  const a = Math.sin(i * 127.1) * 43758.5453;
  const b = Math.sin(i * 311.7) * 12543.1234;
  STARS.push({
    x: (a - Math.floor(a)) * FIELD.width,
    y: (b - Math.floor(b)) * FIELD.height,
    r: 1 + ((a - Math.floor(a)) * 2),
  });
}

function cellCentre(cell) {
  return {
    x: ORIGIN_X + cell.x * CELL + CELL / 2,
    y: ORIGIN_Y + cell.y * CELL + CELL / 2,
  };
}

function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    ctx.font = fonts.get(size);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function drawSky() {
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.star;
    for (const star of STARS) {
      ctx.globalAlpha = 0.35 + (star.r % 1) * 0.5;
      ctx.fillRect(star.x, star.y, star.r, star.r);
    }
    ctx.globalAlpha = 1;
  }

  function drawGrid() {
    ctx.strokeStyle = PALETTE.gridLine;
    ctx.lineWidth = 1;
    for (let c = 0; c <= GRID.cols; c += 1) {
      const x = ORIGIN_X + c * CELL;
      ctx.beginPath();
      ctx.moveTo(x, ORIGIN_Y);
      ctx.lineTo(x, ORIGIN_Y + GRID.rows * CELL);
      ctx.stroke();
    }
    for (let r = 0; r <= GRID.rows; r += 1) {
      const y = ORIGIN_Y + r * CELL;
      ctx.beginPath();
      ctx.moveTo(ORIGIN_X, y);
      ctx.lineTo(ORIGIN_X + GRID.cols * CELL, y);
      ctx.stroke();
    }
  }

  function drawTiles(world, nowMs) {
    for (const tile of world.tiles.tiles) {
      const centre = cellCentre(tile);
      const pulse = tile.target ? 0.75 + 0.25 * Math.sin(nowMs / 220) : 1;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = tile.target ? PALETTE.targetLetter : PALETTE.decoyTile;
      const size = tile.target ? 52 : 46;
      ctx.beginPath();
      ctx.arc(centre.x, centre.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = tile.target ? PALETTE.backdrop : PALETTE.decoyLetter;
      text(tile.letter, centre.x, centre.y + 13, 34, tile.target ? PALETTE.backdrop : PALETTE.decoyLetter, 'center');
    }
  }

  function drawWorm(world) {
    const body = world.worm.body;
    for (let i = body.length - 1; i >= 0; i -= 1) {
      const centre = cellCentre(body[i]);
      const isHead = i === 0;
      ctx.fillStyle = isHead ? PALETTE.worm : PALETTE.wormBelly;
      ctx.beginPath();
      ctx.arc(centre.x, centre.y, isHead ? 26 : 22, 0, Math.PI * 2);
      ctx.fill();
      if (isHead) {
        // Two eyes, looking in the direction of travel.
        const d = world.worm.direction;
        const px = -d.y;
        const py = d.x;
        for (const side of [-1, 1]) {
          const ex = centre.x + d.x * 10 + px * side * 10;
          const ey = centre.y + d.y * 10 + py * side * 10;
          ctx.fillStyle = PALETTE.text;
          ctx.beginPath();
          ctx.arc(ex, ey, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = PALETTE.wormEye;
          ctx.beginPath();
          ctx.arc(ex + d.x * 2, ey + d.y * 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawWordProgress(state) {
    const word = state.word;
    const box = 44;
    const gap = 8;
    const total = word.length * (box + gap) - gap;
    let x = FIELD.width / 2 - total / 2;
    const y = 14;
    for (let i = 0; i < word.length; i += 1) {
      const done = i < state.collected;
      const next = i === state.collected;
      ctx.fillStyle = done ? PALETTE.targetLetter : PALETTE.tile;
      ctx.fillRect(x, y, box, box);
      ctx.strokeStyle = next ? PALETTE.targetLetter : PALETTE.gridLine;
      ctx.lineWidth = next ? 3 : 1;
      ctx.strokeRect(x, y, box, box);
      const color = done ? PALETTE.backdrop : next ? PALETTE.targetLetter : PALETTE.muted;
      text(word[i], x + box / 2, y + 32, 28, color, 'center');
      x += box + gap;
    }
  }

  function drawHud(world, state) {
    const s = state;
    text(`Score ${s.score}`, 24, 48, 28, PALETTE.text, 'left');
    text(`Word ${Math.min(s.round + 1, roundCount())}/${roundCount()}`, 24, 72, 18, PALETTE.muted, 'left');
    drawWordProgress(s);
    let hearts = '';
    for (let i = 0; i < LIVES; i += 1) hearts += i < s.lives ? '♥' : '♡';
    text(hearts, FIELD.width - 24, 48, 28, PALETTE.danger, 'right');
    text(formatTime(s.elapsedMs), FIELD.width - 24, 72, 18, PALETTE.muted, 'right');
    if (s.stunMs > 0) {
      text('Bitten! Shaken off…', FIELD.width / 2, FIELD.height - 12, 20, PALETTE.danger, 'center');
    }
  }

  function drawPanel(title, lines, prompt) {
    const width = 780;
    const lineHeight = 32;
    const top = 118;
    const height = top + lines.length * lineHeight + 78;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    text(title, FIELD.width / 2, y + 72, 46, PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + top + i * lineHeight, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 34, 23, PALETTE.accent, 'center');
  }

  const TITLE_LINES = [
    'Eat the glowing letter to spell the word — in order.',
    'Grey letters are decoys: one bite costs a heart.',
    'Walls and your own tail cost a heart too. You have 3.',
    'Steer with arrow keys or WASD. P pauses. R restarts.',
    'Spell all 6 space words to win. The worm gets faster.',
  ];

  /** Paint one frame: sky, grid, tiles, worm, then the HUD or a panel. */
  function draw(world, screen, best, nowMs) {
    const state = world.state;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky();
    drawGrid();
    drawTiles(world, nowMs);
    drawWorm(world);
    if (screen === SCREEN_TITLE) {
      const lines = [...TITLE_LINES, `Best score: ${best}`];
      drawPanel('LETTERWORM', lines, 'Press Space or click to start');
      return;
    }
    drawHud(world, state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The worm waits for you.'], 'Press P to keep playing');
    } else if (screen === SCREEN_OVER) {
      const won = state.status === 'won';
      const lines = [
        won ? 'You spelled the whole cosmos!' : `The worm ran out of hearts on ${state.word}.`,
        `Score ${state.score}   •   Best ${Math.max(best, state.score)}`,
        `Words spelled: ${won ? roundCount() : state.round} of ${roundCount()}`,
      ];
      drawPanel(won ? 'COSMOS SPELLED!' : 'Game over', lines, 'Press Space or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
