// Screenshot staging: ?shot=cover|keypad|uv|escape&seed=N puts the room
// in a real mid-game state (same rules, same drawing) so screenshots/
// are honest renders of the game itself, taken by its maker.
//   cover  — title over the live room: difficulty select, dawn HUD,
//            objective tracker, inventory bar
//   keypad — the safe close-up, two digits in, dawn ticking behind it
//   uv     — the blank wall under violet light: the mural symbol order
//   escape — Mothkeeper ending: grade, achievements, all six pins

import {
  createGame, escape, fitCrank, interact, keypadPress, pullLever,
  setClock, shineMural, startGame, tryCabinet, tryClock,
} from './state.js';
import { SYMBOLS } from './config.js';

function solveToSafe(s) {
  interact(s, 'window');   // sill note
  interact(s, 'rug');      // screwdriver
  interact(s, 'rug');      // pin in the rug corner
  interact(s, 'vent');     // torn note
  interact(s, 'painting');
  for (const d of s.code) keypadPress(s, d);
}

function solveToCabinet(s) {
  solveToSafe(s);
  tryCabinet(s);
  interact(s, 'cabinet');  // pin under the top shelf
}

// Set the stopped clock to the ledger margin time, via the same
// hour/minute steps a player clicks.
function solveClock(s) {
  let dh = (s.clockTarget.h - s.clockH + 12) % 12;
  while (dh-- > 0) setClock(s, 1, 0);
  let dm = ((s.clockTarget.m - s.clockM) % 60 + 60) % 60;
  while (dm >= 5) { setClock(s, 0, 5); dm -= 5; }
  while (dm > 0) { setClock(s, 0, 1); dm -= 1; }
  return tryClock(s);
}

export function stageShot(name, seed = 7) {
  const s = createGame(seed, 'classic');
  if (name === 'cover') {
    // Pre-run cover over the untouched room; difficulty select showing.
    s.message = 'Choose your night.';
    s.events.length = 0;
    return s;
  }
  startGame(s);
  s.time = 214;
  s.dawnLeft = 386;
  if (name === 'keypad') {
    interact(s, 'window');
    interact(s, 'rug');
    interact(s, 'vent');
    interact(s, 'painting');
    keypadPress(s, s.code[0]);
    keypadPress(s, s.code[1]);
    s.panel = 'safe';
    s.message = 'Two digits in — counted off the moths, left to right.';
  } else if (name === 'uv') {
    solveToCabinet(s);
    solveClock(s);
    fitCrank(s);
    shineMural(s);
    s.panel = 'mural';
    s.dawnLeft = 342;
  } else if (name === 'escape') {
    solveToCabinet(s);
    interact(s, 'plant');                    // pin
    interact(s, 'bookshelf');
    interact(s, 'bookshelf');                // pin
    interact(s, 'vent');                     // pin
    solveClock(s);                           // pin + keeper note + seal
    fitCrank(s);
    shineMural(s);
    s.dial = s.dialOrder.map((name2) => SYMBOLS.indexOf(name2));
    pullLever(s);
    escape(s);
    s.time = 286;
    s.dawnLeft = 404;
  }
  s.lastProgressAt = s.time;
  s.events.length = 0;
  return s;
}
