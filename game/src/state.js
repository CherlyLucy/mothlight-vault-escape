// Mothlight Vault — puzzle state and rules, with no drawing in it.
// The chain, in order, each lock answering the previous one:
//   painting moths (spots) -> safe keypad -> brass key + UV torch
//   brass key -> cabinet padlock -> dial crank + ledger page
//   UV torch on the blank wall -> mural symbol order -> door dial -> out
// Side chain: rug -> screwdriver -> vent -> torn note + a hidden moth pin.
// render.js and panels.js only read this state; every rule lives here so
// the headless test can solve the room exactly as a player would.

import { HINTS, OBJECTIVES, SYMBOLS } from './config.js';
import { mulberry32, rollCode, shuffled } from './random.js';

export function createGame(seed = 7) {
  const rng = mulberry32(seed);
  return {
    seed,
    code: rollCode(rng),                       // safe keypad, from the moths
    dialOrder: shuffled(rng, SYMBOLS).slice(0, 3), // mural order, for the door
    stage: 0,                                  // index into OBJECTIVES / HINTS
    inventory: [],                             // item ids, pickup order
    pins: 0,                                   // hidden moth pins found (of 3)
    flags: {
      rugMoved: false, ventOpen: false, paintingSeen: false,
      safeOpen: false, cabinetOpen: false, muralSeen: false,
      crankFitted: false, doorOpen: false, escaped: false,
      booksSearched: false, plantSearched: false, clockSeen: false,
    },
    keypad: '',                                // digits typed so far
    dial: [0, 1, 2],                           // symbol index per ring
    panel: null,                               // open close-up, or null (the room)
    message: 'Rain on the glass. One room, three locks, no handle on your side.',
    messageAt: 0,
    journal: ['Locked in the Mothlight Vault. The door has a symbol dial and no handle.'],
    hintsUsed: 0,
    hintTier: 0,
    wrongCodes: 0,
    clicks: 0,
    time: 0,                                   // seconds in the room
    lastProgressAt: 0,
    hover: null,
    focusIndex: -1,                            // keyboard hotspot cursor
    muted: false,
    events: [],                                // sound/animation cues for main.js
  };
}

const has = (s, item) => s.inventory.includes(item);
export const hasItem = has;

function say(s, text) {
  s.message = text;
  s.messageAt = s.time;
}

function note(s, text) {
  if (!s.journal.includes(text)) s.journal.push(text);
}

function progress(s, stage) {
  s.stage = Math.max(s.stage, stage);
  s.hintTier = 0;
  s.lastProgressAt = s.time;
}

function give(s, item, text) {
  if (!has(s, item)) s.inventory.push(item);
  say(s, text);
  s.events.push('pickup');
  s.lastProgressAt = s.time;
}

function findPin(s, where) {
  s.pins += 1;
  if (!has(s, 'mothPin')) s.inventory.push('mothPin');
  say(s, `A silver moth pin, hidden ${where}. (${s.pins} of 3 — collectors would weep.)`);
  note(s, `Moth pin found ${where} (${s.pins}/3).`);
  s.events.push('pin');
  s.lastProgressAt = s.time;
}

export const objective = (s) => OBJECTIVES[s.stage];
export const locksOpen = (s) => [s.flags.safeOpen, s.flags.cabinetOpen, s.flags.doorOpen];

// Clicking a room hotspot. Returns true when something changed.
// Panels are opened by input.js; this handles the plain searches and,
// for panel hotspots, the first-look flavour that teaches the chain.
export function interact(s, id) {
  if (s.flags.escaped) return false;
  s.clicks += 1;
  switch (id) {
    case 'rug':
      if (!s.flags.rugMoved) {
        s.flags.rugMoved = true;
        give(s, 'screwdriver', 'Under the rug: a flat-head screwdriver, left like a promise.');
        note(s, 'Screwdriver under the rug.');
        return true;
      }
      say(s, 'Floorboards, dust, and the ghost of a rug pattern. Nothing else.');
      return false;
    case 'vent':
      if (!s.flags.ventOpen) {
        if (!has(s, 'screwdriver')) {
          say(s, 'Four flat-head screws. The vent keeps its secrets politely.');
          s.events.push('locked');
          return false;
        }
        s.flags.ventOpen = true;
        give(s, 'tornNote', 'Behind the vent: a torn note — “Count what the moths carry.”');
        note(s, 'Vent note: “Count what the moths carry.”');
        s.events.push('unscrew');
        return true;
      }
      if (!s.flags.ventPinTaken) {
        s.flags.ventPinTaken = true;
        findPin(s, 'taped inside the vent');
        return true;
      }
      say(s, 'Cool air, old dust. The vent has given all it had.');
      return false;
    case 'plant':
      if (!s.flags.plantSearched) {
        s.flags.plantSearched = true;
        findPin(s, 'pinned to a fern frond');
        return true;
      }
      say(s, 'The fern is thriving. Someone waters it. Someone is not you.');
      return false;
    case 'bookshelf':
      if (!s.flags.booksSearched) {
        s.flags.booksSearched = true;
        say(s, 'Ledgers, atlases, a book of moths with every page dog-eared. One spine is hollow…');
        note(s, 'Bookshelf: a hollow book of moths. Search again?');
        s.events.push('page');
        return true;
      }
      if (!s.flags.bookPinTaken) {
        s.flags.bookPinTaken = true;
        findPin(s, 'inside the hollow book of moths');
        return true;
      }
      say(s, 'You could read your way out, given a year and a ladder. The door is faster.');
      return false;
    case 'painting':
      if (!s.flags.paintingSeen) {
        s.flags.paintingSeen = true;
        note(s, 'Painting: four moths, pale spots on their wings, left to right.');
        s.lastProgressAt = s.time;
      }
      return true;
    case 'clock':
      s.flags.clockSeen = true;
      say(s, 'Stopped at 11:47. The second hand twitches, as if remembering.');
      return false;
    case 'window':
      say(s, 'Rain, a flooded lane, lamplight far off. The glass is barred with lead.');
      return false;
    default:
      return false;
  }
}

// Safe keypad. Four digits, checked the moment the fourth lands:
// the room answers at once, right or wrong, with weight.
export function keypadPress(s, digit) {
  if (s.flags.safeOpen) return 'open';
  s.keypad = (s.keypad + String(digit)).slice(0, 4);
  s.events.push('beep');
  if (s.keypad.length < 4) return 'typing';
  const entered = s.keypad;
  s.keypad = '';
  if (entered === s.code.join('')) {
    s.flags.safeOpen = true;
    progress(s, 1);
    give(s, 'brassKey', 'The safe sighs open: a brass key and a violet UV torch.');
    s.inventory.push('uvTorch');
    note(s, 'Safe open. Brass key + UV torch taken.');
    s.events.push('unlock');
    return 'unlocked';
  }
  s.wrongCodes += 1;
  say(s, 'A flat buzz. The moths would not approve of guessing.');
  s.events.push('buzz');
  return 'wrong';
}

export function keypadClear(s) {
  s.keypad = '';
  s.events.push('beep');
}

// Cabinet padlock: needs the brass key from the safe. No key, no theatre.
export function tryCabinet(s) {
  if (s.flags.cabinetOpen) {
    say(s, 'The cabinet stands open, smelling of cedar and secrets.');
    return 'open';
  }
  if (!has(s, 'brassKey')) {
    say(s, 'A brass padlock, cabinet-sized. It wants its key, not your optimism.');
    s.events.push('locked');
    return 'locked';
  }
  s.flags.cabinetOpen = true;
  progress(s, 2);
  give(s, 'crank', 'The padlock drops. Inside: a dial crank and a ledger page.');
  s.inventory.push('ledger');
  note(s, 'Cabinet open. Crank + ledger page: “Shine the violet light where the wall looks blank.”');
  s.events.push('unlock');
  return 'unlocked';
}

// The blank wall: bare plaster until the UV torch is shone on it.
export function shineMural(s) {
  if (!has(s, 'uvTorch')) {
    say(s, 'Blank plaster, faintly warm. If something is written here, daylight is not showing it.');
    return 'blank';
  }
  if (!s.flags.muralSeen) {
    s.flags.muralSeen = true;
    progress(s, 3);
    note(s, `UV mural: ${s.dialOrder.join(' → ')}. The dial order.`);
    s.events.push('reveal');
  }
  say(s, `Violet light: three symbols glow — ${s.dialOrder.join(', ')}. Left to right.`);
  return 'revealed';
}

// Door dial: three rings, each click turns one ring a step with a tick.
// The crank must be fitted before the rings will move at all.
export function fitCrank(s) {
  if (s.flags.crankFitted) return 'fitted';
  if (!has(s, 'crank')) {
    say(s, 'A square socket beside the dial. Something crank-shaped belongs here.');
    s.events.push('locked');
    return 'missing';
  }
  s.flags.crankFitted = true;
  say(s, 'The crank seats with a clunk. The three rings are yours to turn.');
  s.events.push('clunk');
  s.lastProgressAt = s.time;
  return 'fitted';
}

export function dialCycle(s, ring, dir = 1) {
  if (s.flags.doorOpen) return 'open';
  if (!s.flags.crankFitted) return fitCrank(s) === 'fitted' ? 'fitted' : 'locked';
  s.dial[ring] = (s.dial[ring] + dir + SYMBOLS.length) % SYMBOLS.length;
  s.events.push('tick');
  return 'turned';
}

export const dialSymbols = (s) => s.dial.map((i) => SYMBOLS[i]);

// The lever: rewards understanding the mural, not trying everything —
// a wrong setting costs nothing but a sound, and the room says why.
export function pullLever(s) {
  if (s.flags.doorOpen) return 'open';
  if (!s.flags.crankFitted) {
    say(s, 'The lever is stiff as a secret. The dial needs its crank first.');
    s.events.push('locked');
    return 'locked';
  }
  if (dialSymbols(s).join(',') === s.dialOrder.join(',')) {
    s.flags.doorOpen = true;
    progress(s, 4);
    say(s, 'Bolts draw back like a held breath let go. The vault door swings open.');
    note(s, 'Door dial set to the mural order. Escaped the Mothlight Vault.');
    s.events.push('door');
    return 'unlocked';
  }
  say(s, s.flags.muralSeen
    ? 'A deep thunk, and nothing. The mural order — left to right — is the setting.'
    : 'A deep thunk, and nothing. Guessing at symbols is a long night’s work.');
  s.events.push('buzz');
  return 'wrong';
}

export function escape(s) {
  if (!s.flags.doorOpen || s.flags.escaped) return false;
  s.flags.escaped = true;
  s.panel = null;
  s.events.push('escape');
  return true;
}

// Hints: offered when the room has stalled, tiered per stage, each one
// recorded so the final grade can honour an unaided escape.
export const hintReady = (s) => !s.flags.escaped && s.time - s.lastProgressAt >= 45;

export function takeHint(s) {
  const tiers = HINTS[s.stage];
  const text = tiers[Math.min(s.hintTier, tiers.length - 1)];
  s.hintTier += 1;
  s.hintsUsed += 1;
  say(s, `Hint: ${text}`);
  note(s, `Hint taken: ${text}`);
  s.events.push('hint');
  return text;
}

export function grade(s) {
  const minutes = s.time / 60;
  let score = 100 - s.hintsUsed * 9 - s.wrongCodes * 3 - Math.max(0, minutes - 4) * 4 + s.pins * 4;
  score = Math.max(5, Math.min(100, Math.round(score)));
  const letter = score >= 92 ? 'S' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : 'D';
  return { score, letter };
}

export function tick(s, dt) {
  if (!s.flags.escaped) s.time += dt;
}

export const formatTime = (t) =>
  `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
