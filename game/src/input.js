// Keyboard and pointer input for Letterworm.
//
// Steering is a queued direction: the worm turns at its next tick, never
// straight back into itself. Start, pause and restart are one-shot presses,
// queued as flags and taken once by the loop, so a press between two ticks
// is never lost and never counted twice.

export const PRESS_START = 1;
export const PRESS_PAUSE = 2;
export const PRESS_RESTART = 4;

const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);
const UP_KEYS = new Set(['ArrowUp', 'KeyW']);
const DOWN_KEYS = new Set(['ArrowDown', 'KeyS']);
const START_KEYS = new Set(['Space', 'Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const RESTART_KEYS = new Set(['KeyR']);

export function makeInput(canvas) {
  // The direction the player most recently asked for, as {x, y}.
  let queued = { x: 1, y: 0 };
  let pressed = 0;

  function steer(x, y) {
    queued = { x, y };
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT_KEYS.has(event.code)) steer(-1, 0);
    else if (RIGHT_KEYS.has(event.code)) steer(1, 0);
    else if (UP_KEYS.has(event.code)) steer(0, -1);
    else if (DOWN_KEYS.has(event.code)) steer(0, 1);
    else if (START_KEYS.has(event.code)) {
      if (!event.repeat) pressed |= PRESS_START;
    } else if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) pressed |= PRESS_PAUSE;
    } else if (RESTART_KEYS.has(event.code)) {
      if (!event.repeat) pressed |= PRESS_RESTART;
    } else return;
    event.preventDefault();
  });

  // A click or tap is a start press, so the game plays with mouse alone too.
  canvas.addEventListener('pointerdown', () => {
    pressed |= PRESS_START;
  });

  return {
    // The latest steering request; the worm applies it when it is not a
    // U-turn, and the caller clears it by taking it.
    takeSteer() {
      const next = queued;
      queued = { x: 0, y: 0 };
      return next;
    },
    // The one-shot presses since the last call, as PRESS_* flags.
    takePresses() {
      const taken = pressed;
      pressed = 0;
      return taken;
    },
  };
}
