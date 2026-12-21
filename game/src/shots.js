// Screenshot staging: ?shot=cover|keypad|uv|escape&seed=N puts the room
// in a real mid-game state (same rules, same drawing) so screenshots/
// are honest renders of the game itself, taken by its maker.
//   cover  — the whole room: painting clue, three locks, inventory, objective
//   keypad — the safe close-up, two digits in, moth painting behind the panel
//   uv     — the blank wall under violet light: the mural symbol order
//   escape — door open, light spilling in, grade card

import { createGame, escape, fitCrank, interact, keypadPress, pullLever, shineMural, tryCabinet } from './state.js';
import { SYMBOLS } from './config.js';

function solveToSafe(s) {
  interact(s, 'rug');
  interact(s, 'vent');
  interact(s, 'painting');
  for (const d of s.code) keypadPress(s, d);
}

function solveToCabinet(s) {
  solveToSafe(s);
  tryCabinet(s);
}

export function stageShot(name, seed = 7) {
  const s = createGame(seed);
  s.time = 214;
  if (name === 'cover') {
    solveToCabinet(s);
    interact(s, 'plant');
    s.panel = null;
    s.hover = 'door';
    s.message = 'Cabinet open: crank and ledger in hand. The blank wall is next — by violet light.';
    s.lastProgressAt = s.time;
  } else if (name === 'keypad') {
    interact(s, 'rug');
    interact(s, 'vent');
    interact(s, 'painting');
    keypadPress(s, s.code[0]);
    keypadPress(s, s.code[1]);
    s.panel = 'safe';
    s.message = 'Two digits in — counted off the moths, left to right.';
  } else if (name === 'uv') {
    solveToCabinet(s);
    fitCrank(s);
    shineMural(s);
    s.panel = 'mural';
  } else if (name === 'escape') {
    solveToCabinet(s);
    interact(s, 'plant');
    interact(s, 'bookshelf');
    interact(s, 'bookshelf');
    interact(s, 'vent');
    fitCrank(s);
    shineMural(s);
    s.dial = s.dialOrder.map((name2) => SYMBOLS.indexOf(name2));
    pullLever(s);
    escape(s);
    s.time = 286;
  }
  s.events.length = 0;
  return s;
}
