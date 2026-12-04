[![make.fun - Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sunqincang/word-game-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sunqincang/word-game-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Letterworm — spell it or get eaten

Entry for make.fun `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`
(Build a Word Game People Want to Play).

A spelling snake. Steer the worm around a starfield grid and eat the
glowing letters **in order** to spell the word at the top of the screen.
Grey letters are decoys: one bite costs a heart, and so does crashing
into a wall or your own tail. Spell all six space words — MOON, COMET,
PLANET, ROCKET, GALAXY, COSMOS — to win. The worm gets a little faster
with every word you finish.

## How to play

- **Goal:** eat the glowing gold letter, then the next one, until the
  word is complete. The word's letters light up at the top as you eat
  them; the next letter you need is outlined in gold.
- **Steer:** arrow keys or WASD. The worm turns at its next step and
  never turns straight back into itself.
- **Start / restart:** Space, Enter, or click. **Pause:** P or Esc.
  **Restart mid-run:** R.
- **Lives:** 3 hearts. A decoy bite costs one heart and stuns the worm
  for a moment; a wall or tail crash costs one heart and the worm starts
  again from the middle.
- **Score:** 10 points per right letter, 50 per finished word, 25 per
  heart still alive when the last word is spelled. Your best score is
  kept in the browser.

## Run it

No install, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

`main.ts` (Node 22, standard library only) hands the game in: it copies
`game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

Competition: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

License: MIT. Author: sunqincang.
