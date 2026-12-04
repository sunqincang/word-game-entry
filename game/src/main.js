// Boot and the one loop: input is read every tick, the world advances one
// worm step per tick (faster every round), and the renderer paints what is
// there. The game moves between four screens: title, play, paused and
// game over.
//
// ?seed=N fixes the letters and the worm's luck. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { EVENT_EAT_BAD, EVENT_EAT_OK, EVENT_WORD, makeWorld } from './world.js';
import { PRESS_PAUSE, PRESS_RESTART, PRESS_START, makeInput } from './input.js';
import { makeRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { safeSteer, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = makeWorld(seed);
const renderer = makeRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts one visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    // A fixed clock, so the glowing letter's pulse is identical every run.
    renderer.draw(world, scene.screen, scene.best, 1000);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = makeInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen
  // changes and each bite.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing. Spell ${world.state.word}. ${world.state.lives} hearts.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(
      world.state.status === 'won'
        ? `You spelled the cosmos! Score ${world.state.score}. Best ${best}.`
        : `Game over. Score ${world.state.score}. Best ${best}.`,
    );
  }

  function handlePresses() {
    const presses = input.takePresses();
    if (presses & PRESS_RESTART && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED)) {
      startGame();
      return;
    }
    if (presses & PRESS_START && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
    } else if (presses & PRESS_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (presses & (PRESS_PAUSE | PRESS_START) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function tick() {
    const steer = input.takeSteer();
    const events = world.step(world.tickMs(), steer);
    if (world.state.status !== 'playing') endGame();
    else if (events) {
      if (events & EVENT_EAT_BAD) announce(`Wrong letter! ${world.state.lives} hearts left.`);
      else if (events & EVENT_WORD) announce(`Word done! Next: ${world.state.word}.`);
      else if (events & EVENT_EAT_OK) announce(`${world.state.collected} of ${world.state.word.length} letters.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(now - last, 250);
    last = now;
    handlePresses();
    if (screen === SCREEN_TITLE) {
      // A lively backdrop: the worm plays itself behind the panel.
      accumulator += elapsed;
      while (accumulator >= world.tickMs()) {
        world.step(world.tickMs(), safeSteer(world));
        accumulator -= world.tickMs();
        if (world.state.status !== 'playing') world.reset();
      }
    } else if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= world.tickMs() && screen === SCREEN_PLAY) {
        tick();
        accumulator -= world.tickMs();
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, best, now);
  }

  // Leaving the tab pauses a running game rather than letting the worm
  // wander unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Letterworm. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
