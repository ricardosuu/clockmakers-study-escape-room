# The Clockmaker's Study

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ricardosuu/clockmakers-study-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ricardosuu/clockmakers-study-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

🗝️ A one-room escape game. You wake in a lamplit clockmaker's study at night:
a stopped clock, a painting with too many moons, a sleeping cat — and a door
with **three locks** between you and the dawn.

## How to play

Everything you need is in the single frame. Click objects to inspect them;
found items collect in the **inventory** bar under the room.

1. **Count what is in plain sight.** A note by the lamp gives the order —
   🕖 the stopped clock's hour → ☾ the moons in the painting → 📕 the red
   books → 🪟 the lit window panes. Four counts, four digits: type them into
   the **keypad** on the desk drawer (mouse or keyboard).
2. **The drawer** holds a 🗝️ brass key. It fits the padlock on the glass
   cabinet.
3. **The cabinet** holds a ⚙️ crank handle — and a slim book with a riddle
   about the sun, the leaf and the moon.
4. **The door** has three symbol dials and a square socket. Set the dials in
   the riddle's order, fit the crank, and wind your way out into the dawn. 🌅

Extras: a live timer and step counter, a hint that only ripens once you're
actually stuck (or press `H`), synthesized WebAudio sound effects (no audio
files), keyboard support (`0–9` on the keypad, `1–3` to turn dials, `Esc`
to close dialogs), a star-rated victory screen, and one unbothered cat. 🐱

## Run it

No build step, no network, no dependencies — the game is plain static files
under `game/`.

```sh
node serve.ts          # then open http://localhost:8080/
```

…or serve the `game/` folder with any static file server and open
`game/index.html` in desktop Chrome.

To hand the entry in (copies `game/` + `screenshots/` to the output folder
and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell: HUD, canvas stage, inventory, dialogs
- `game/src/room-art.js` — the whole room, drawn on canvas (clues included)
- `game/src/locks.js` — keypad lock and door dials
- `game/src/inventory.js` — found-items bar
- `game/src/audio.js` — synthesized sound effects
- `game/src/main.js` — game state, clue chain, hints, win screen
- `main.ts` / `serve.ts` — hand-in program and local static server

<sub>Entered on [make.fun](https://make.fun/?ref=dsedx5za&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
