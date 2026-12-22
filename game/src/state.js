// Mothlight Vault — puzzle state and rules, with no drawing in it.
// The chain, in order, each lock answering the previous one:
//   painting moths (spots) -> safe keypad -> brass key + UV torch
//   brass key -> cabinet padlock -> dial crank + ledger page
//   UV torch on the blank wall -> mural symbol order -> door dial -> out
// Side chains: rug -> screwdriver -> vent -> torn note; and the stopped
// clock — the ledger margin names a time, setting the hands to it springs
// a drawer with a pin, the keeper's note and a seal worth +90s of night.
// Pressure: a dawn countdown (length by difficulty) that pauses inside
// close-up panels; wrong codes burn dawn, hints cost grade. Six moth
// pins earn the secret Mothkeeper ending; four lore notes, eight
// achievements and an S/A/B/C grade are judged on the escape card.
// render.js and panels.js only read this state; every rule lives here so
// the headless test can solve the room exactly as a player would.

import { DIFFICULTIES, HINTS, OBJECTIVES, PIN_TOTAL, SYMBOLS } from './config.js';
import { mulberry32, rollCode, shuffled } from './random.js';

export function createGame(seed = 7, difficulty = 'classic') {
  const rng = mulberry32(seed);
  const mode = DIFFICULTIES[difficulty] ? difficulty : 'classic';
  return {
    seed,
    difficulty: mode,                          // story | classic | ironmoth
    started: false,                            // cover / difficulty select first
    dawnLeft: DIFFICULTIES[mode].dawn,         // seconds until dawn breaks
    dawnExpired: false,
    ending: null,                              // 'mothkeeper' | 'normal'
    code: rollCode(rng),                       // safe keypad, from the moths
    dialOrder: shuffled(rng, SYMBOLS).slice(0, 3), // mural order, for the door
    // The ledger margin's time: the stopped clock must be set to this.
    clockTarget: { h: 1 + Math.floor(rng() * 12), m: Math.floor(rng() * 12) * 5 },
    clockH: 11, clockM: 47,                    // where the hands stopped
    notes: [],                                 // lore note ids read (of 4)
    stage: 0,                                  // index into OBJECTIVES / HINTS
    inventory: [],                             // item ids, pickup order
    pins: 0,                                   // hidden moth pins found (of 6)
    flags: {
      rugMoved: false, ventOpen: false, paintingSeen: false,
      safeOpen: false, cabinetOpen: false, muralSeen: false,
      crankFitted: false, doorOpen: false, escaped: false,
      booksSearched: false, plantSearched: false, clockSeen: false,
      clockDrawerOpen: false, rugPinTaken: false, cabinetPinTaken: false,
      windowSearched: false,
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
  say(s, `A silver moth pin, hidden ${where}. (${s.pins} of ${PIN_TOTAL} — collectors would weep.)`);
  note(s, `Moth pin found ${where} (${s.pins}/${PIN_TOTAL}).`);
  s.events.push('pin');
  s.lastProgressAt = s.time;
}

// A lore note: carried in the inventory, counted for the Archivist
// achievement, and written into the journal so it can be re-read.
function findNote(s, id, text, journalText) {
  if (!s.notes.includes(id)) s.notes.push(id);
  if (!has(s, id)) s.inventory.push(id);
  say(s, text);
  note(s, journalText);
  s.events.push('page');
  s.lastProgressAt = s.time;
}

export const formatClock = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
export const difficultyOf = (s) => DIFFICULTIES[s.difficulty];
export const dawnRemaining = (s) => Math.max(0, Math.ceil(s.dawnLeft));
export const dawnFraction = (s) =>
  Math.max(0, Math.min(1, s.dawnLeft / difficultyOf(s).dawn));

// Cover screen: pick a difficulty, then begin. The dawn countdown only
// runs once started, outside panels, and before escaping.
export function setDifficulty(s, id) {
  if (s.started || !DIFFICULTIES[id]) return false;
  s.difficulty = id;
  s.dawnLeft = DIFFICULTIES[id].dawn;
  s.events.push('click');
  return true;
}

export function startGame(s) {
  if (s.started) return false;
  s.started = true;
  s.lastProgressAt = s.time;
  say(s, `Dawn in ${formatTime(dawnRemaining(s))}. One room, three locks, six pins. Go.`);
  s.events.push('unlock');
  return true;
}

// The HUD objective tracker: main chain plus the optional clock drawer.
export function objectiveChecklist(s) {
  return [
    { id: 'safe', label: 'Safe', done: s.flags.safeOpen },
    { id: 'cabinet', label: 'Cabinet', done: s.flags.cabinetOpen },
    { id: 'clock', label: 'Clock drawer', done: s.flags.clockDrawerOpen },
    { id: 'mural', label: 'UV mural', done: s.flags.muralSeen },
    { id: 'door', label: 'Door dial', done: s.flags.doorOpen },
  ];
}

// Eight achievements, judged live and listed on the escape card.
export function achievements(s) {
  const out = s.flags.escaped;
  return [
    { id: 'counter', label: 'Moth Counter', desc: 'Safe open, no wrong code', unlocked: s.flags.safeOpen && s.wrongCodes === 0 },
    { id: 'violet', label: 'Violet Reader', desc: 'Read the UV mural', unlocked: s.flags.muralSeen },
    { id: 'clockmender', label: 'Clockmender', desc: 'Spring the clock drawer', unlocked: s.flags.clockDrawerOpen },
    { id: 'archivist', label: 'Archivist', desc: 'Read all 4 lore notes', unlocked: s.notes.length >= 4 },
    { id: 'collector', label: 'Pin Collector', desc: 'Find 3 moth pins', unlocked: s.pins >= 3 },
    { id: 'mothkeeper', label: 'Mothkeeper', desc: 'Escape with all 6 pins', unlocked: out && s.pins >= PIN_TOTAL },
    { id: 'unaided', label: 'Unaided', desc: 'Escape with no hints', unlocked: out && s.hintsUsed === 0 },
    { id: 'beforedawn', label: 'Before Dawn', desc: 'Escape before dawn breaks', unlocked: out && !s.dawnExpired },
  ];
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
      if (!s.flags.rugPinTaken) {
        s.flags.rugPinTaken = true;
        findPin(s, 'stitched into the rug’s turned-back corner');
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
        if (!s.notes.includes('tornNote')) s.notes.push('tornNote');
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
      say(s, s.flags.clockDrawerOpen
        ? 'The clock ticks again, smug as a cat. Its drawer stands open.'
        : `Stopped at ${formatClock(s.clockH, s.clockM)}. A drawer seam hides under the pendulum.`);
      return false;
    case 'cabinet':
      if (s.flags.cabinetOpen && !s.flags.cabinetPinTaken) {
        s.flags.cabinetPinTaken = true;
        findPin(s, 'taped under the cabinet’s top shelf');
        return true;
      }
      return false;
    case 'window':
      if (!s.flags.windowSearched) {
        s.flags.windowSearched = true;
        findNote(s, 'windowNote',
          'Tucked in the sill: “Dawn takes the pins first. Be out, or be the collection.”',
          'Sill note: “Dawn takes the pins first. Be out, or be the collection.”');
        return true;
      }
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
  const penalty = difficultyOf(s).wrongPenalty;
  if (penalty > 0 && s.started) burnDawn(s, penalty);
  say(s, penalty > 0 && s.started
    ? `A flat buzz — and dawn jumps ${penalty}s closer. Count the moths.`
    : 'A flat buzz. The moths would not approve of guessing.');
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
  if (!s.notes.includes('ledger')) s.notes.push('ledger');
  note(s, `Cabinet open. Crank + ledger: “Shine the violet light where the wall looks blank.” Margin, in pencil: “the clock lies — set it to ${formatClock(s.clockTarget.h, s.clockTarget.m)}.”`);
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
  // All six pins before escaping: the vault names you keeper, not specimen.
  s.ending = s.pins >= PIN_TOTAL ? 'mothkeeper' : 'normal';
  note(s, s.ending === 'mothkeeper'
    ? 'Escaped with all six pins. Mothkeeper ending.'
    : `Escaped with ${s.pins}/${PIN_TOTAL} pins.`);
  s.events.push('escape');
  return true;
}

// The stopped clock: turn the hands, then try the drawer. The ledger
// margin names the true time; the drawer pays a pin, the keeper's note
// and a moth seal that buys back ninety seconds of night.
export function setClock(s, dh = 0, dm = 0) {
  if (s.flags.clockDrawerOpen) return 'open';
  s.clockH = ((s.clockH - 1 + dh) % 12 + 12) % 12 + 1;
  s.clockM = ((s.clockM + dm) % 60 + 60) % 60;
  s.events.push('tick');
  return formatClock(s.clockH, s.clockM);
}

export function tryClock(s) {
  if (s.flags.clockDrawerOpen) return 'open';
  if (s.clockH !== s.clockTarget.h || s.clockM !== s.clockTarget.m) {
    say(s, has(s, 'ledger')
      ? `The drawer stays shut at ${formatClock(s.clockH, s.clockM)}. The ledger margin said ${formatClock(s.clockTarget.h, s.clockTarget.m)}.`
      : `The drawer stays shut at ${formatClock(s.clockH, s.clockM)}. Somewhere, a page names the true time.`);
    s.events.push('locked');
    return 'locked';
  }
  s.flags.clockDrawerOpen = true;
  s.dawnLeft += 90;
  s.dawnExpired = s.dawnLeft <= 0;
  if (!has(s, 'mothSeal')) s.inventory.push('mothSeal');
  findNote(s, 'keeperNote',
    'The drawer springs: a keeper’s note, a moth seal — and ninety seconds of night bought back.',
    'Keeper’s note: “Six pins, and the vault calls you keeper instead of specimen.” Clock drawer open (+90s dawn).');
  s.pins += 1;
  if (!has(s, 'mothPin')) s.inventory.push('mothPin');
  note(s, `Moth pin in the clock drawer (${s.pins}/${PIN_TOTAL}).`);
  s.events.push('chime');
  s.lastProgressAt = s.time;
  return 'unlocked';
}

// Dawn pressure: burning seconds can break dawn early. Dawn breaking is
// not death — the room stays solvable, but the grade and the Before Dawn
// achievement remember it.
export function burnDawn(s, seconds) {
  s.dawnLeft -= seconds;
  if (s.dawnLeft <= 0 && !s.dawnExpired) {
    s.dawnExpired = true;
    s.events.push('dawn');
    note(s, 'Dawn broke over the vault. Still escapable — the grade will remember.');
  }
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
  // S/A/B/C from time, hints (priced by difficulty), wrong codes, dawn
  // remaining, pins, notes and the clock drawer.
  const mode = difficultyOf(s);
  let score = 72
    + s.pins * 3
    + s.notes.length * 1.5
    + (s.flags.clockDrawerOpen ? 4 : 0)
    + (s.dawnExpired ? -14 : Math.min(10, dawnRemaining(s) / 60))
    - s.hintsUsed * mode.hintCost
    - s.wrongCodes * 3
    - Math.max(0, s.time / 60 - 6) * 3;
  score = Math.max(5, Math.min(100, Math.round(score)));
  const letter = score >= 92 ? 'S' : score >= 78 ? 'A' : score >= 60 ? 'B' : 'C';
  return { score, letter };
}

export function tick(s, dt) {
  if (!s.started || s.flags.escaped) return;
  s.time += dt;
  // The countdown pauses inside close-up panels: reading clues is free,
  // wandering the room is not.
  if (!s.panel) burnDawn(s, dt);
}

export const formatTime = (t) =>
  `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
