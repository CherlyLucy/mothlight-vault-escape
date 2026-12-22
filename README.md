# mothlight-vault-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/CherlyLucy/mothlight-vault-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/CherlyLucy/mothlight-vault-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Mothlight Vault** — a one-room escape game in a single frame. Rain on
the glass, a stopped clock, and a vault door with no handle on your
side. No cover screen, no difficulty select, no countdown: the game
opens straight into the room, the timer only counts up, wrong codes
cost nothing, and hints are free. Three locks chain into each other,
and every answer is hidden in plain sight:

1. **Safe · keypad** — the painting *“Four moths, counting”* is not
   decoration. Count the pale spots on each moth's wings, left to right:
   four counts, four digits.
2. **Cabinet · padlock** — the safe holds a brass key and a violet UV
   torch. The key drops the cabinet's padlock; inside are a dial crank and
   a ledger page: *“Shine the violet light where the wall looks blank.”*
   A pencilled margin adds: *“the clock lies — set it to …”*
3. **Door · symbol dial** — the blank wall is not blank. Under UV light a
   fluorescent mural glows: three symbols, left to right. Fit the crank,
   turn the three rings to the mural's order, and pull the lever.

Around the chain, a second side chain and a collector's game:

- **Stopped-clock drawer** — set the clock hands (hour/minute buttons) to
  the ledger margin's time to spring its drawer: a moth pin, the keeper's
  note, and a moth seal stamped in wax and silver.
- **6 hidden silver moth pins** (fern, hollow book, vent, rug corner,
  cabinet shelf, clock drawer) and **4 lore notes** (vent, sill, ledger,
  keeper). Escape with all 6 pins for the secret **Mothkeeper ending**.
- **Clean single-frame HUD** — objective line and the three lock chips
  along the top; count-up timer, pins/notes and a 10-slot inventory
  along the bottom. Nothing else between you and the room.
- **8 achievements** (Moth Counter, Violet Reader, Clockmender, Archivist,
  Pin Collector, Mothkeeper, Unaided, Swift Moth) and an **S/A/B/C
  grade** from pins, notes, the clock drawer, wrong codes and time —
  hints never cost grade — all judged on the escape card.
- A screwdriver under the rug, a torn note behind the vent, a journal that
  remembers everything, tiered hints that glow once you stall, five living
  moths fluttering the lamp, synthesized rain / keypad / chime / bolt
  sounds. Every seed is a fresh room — new moth counts, new mural order,
  new clock time — verified by 54 headless tests (`node ../test.mjs` in the
  build workspace; the chain solves 60/60 seeds, the clock drawer 40/40).

![First screen: the room, painting clue, locks and inventory](screenshots/1-cover.jpg)
![Safe keypad close-up](screenshots/2-keypad.jpg)
![UV mural: the dial order](screenshots/3-uv.jpg)
![Mothkeeper ending: grade S, 8 achievements](screenshots/4-escape.jpg)

## Run it

No build step, no dependencies, no network. Node 22.18+ only for the server:

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/` with
any static HTTP server — `game/index.html` plays offline as-is.

## Controls

- **Click** objects in the room — play starts immediately, no menu; click panel buttons, keypad keys, clock
  hour/minute buttons and dial rings
- **Esc** step back from a close-up · **H** hint · **J** journal · **M** mute
- **Tab / arrows + Enter** keyboard route through the room's hotspots
- **0–9** type the safe code · **1 / 2 / 3** turn dial rings · **Enter** pull the lever
- **R** a new room (new seed) once you are out

## Layout

- `game/` — the game: `index.html` plus ES modules in `game/src/`
  (`config` room layout, `state` puzzle rules, `render` the
  room + slim HUD, `panels` close-ups, `input`, `audio` synthesized
  sound, `shots` staging)
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (`?shot=cover|keypad|uv|escape`)
- `serve.ts` — tiny static server for local play

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
