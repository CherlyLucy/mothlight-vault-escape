# mothlight-vault-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/CherlyLucy/mothlight-vault-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/CherlyLucy/mothlight-vault-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Mothlight Vault** — a one-room escape game in a single frame. Rain on the
glass, a stopped clock, and a vault door with no handle on your side. Three
locks chain into each other, and every answer is hidden in plain sight:

1. **Safe · keypad** — the painting *“Four moths, counting”* is not
   decoration. Count the pale spots on each moth's wings, left to right:
   four counts, four digits.
2. **Cabinet · padlock** — the safe holds a brass key and a violet UV
   torch. The key drops the cabinet's padlock; inside are a dial crank and
   a ledger page: *“Shine the violet light where the wall looks blank.”*
3. **Door · symbol dial** — the blank wall is not blank. Under UV light a
   fluorescent mural glows: three symbols, left to right. Fit the crank,
   turn the three rings to the mural's order, and pull the lever.

Around the chain: a screwdriver under the rug, a torn note behind the vent,
three hidden silver moth pins, a journal that remembers everything the room
told you, tiered hints that only glow once you have stalled (and cost
grade), synthesized rain / keypad / bolt sounds, and a graded escape card.
Every seed is a fresh room — new moth counts, new mural order — so the room
can be replayed without memorizing answers.

![The room: painting clue, three locks, inventory](screenshots/1-cover.jpg)
![Safe keypad close-up](screenshots/2-keypad.jpg)
![UV mural: the dial order](screenshots/3-uv.jpg)

## Run it

No build step, no dependencies, no network. Node 22.18+ only for the server:

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with
any static HTTP server — `game/index.html` plays offline as-is.

## Controls

- **Click** objects in the room; click panel buttons, keypad keys and dial rings
- **Esc** step back from a close-up · **H** hint · **J** journal · **M** mute
- **Tab / arrows + Enter** keyboard route through the room's hotspots
- **0–9** type the safe code · **1 / 2 / 3** turn dial rings · **Enter** pull the lever
- **R** a new room (new seed) once you are out

## Layout

- `game/` — the game: `index.html` plus ES modules in `game/src/`
  (`config` room layout, `state` puzzle rules, `render` the room,
  `panels` close-ups, `input`, `audio` synthesized sound, `shots` staging)
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (`?shot=cover|keypad|uv|escape`)
- `serve.ts` — tiny static server for local play

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
