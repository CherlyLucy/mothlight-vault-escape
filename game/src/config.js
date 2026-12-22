// Mothlight Vault — shared constants: room layout, hotspots, symbols, items, hints.
// The whole game is one room in a single 1280x720 frame. Every clickable thing in
// that frame is a hotspot here; render.js draws the room around these rectangles
// and input.js hit-tests against them, so what you see is exactly what you can click.

export const W = 1280;
export const H = 720;

// The three locks, in the order the clue chain opens them.
export const LOCKS = [
  { id: 'safe', label: 'SAFE · KEYPAD' },
  { id: 'cabinet', label: 'CABINET · PADLOCK' },
  { id: 'door', label: 'DOOR · SYMBOL DIAL' },
];

// Dial symbols. The UV mural shows three of these, in order, for each seed.
export const SYMBOLS = ['moth', 'moon', 'key', 'wave', 'star', 'eye'];
export const SYMBOL_GLYPH = { moth: '🦋', moon: '☾', key: '⚿', wave: '≈', star: '★', eye: '◉' };

// Collectibles and lore: six silver moth pins and four readable notes are
// hidden around the room; all six pins before escaping earns the secret
// Mothkeeper ending. Eight achievements are judged on the escape card.
export const PIN_TOTAL = 6;
export const NOTE_TOTAL = 4;
export const ACHIEVEMENT_TOTAL = 8;

// Difficulty, chosen on the cover before the dawn countdown starts.
// dawn = seconds until dawn breaks (the countdown pauses inside close-up
// panels, so reading clues is never punished); hintCost is grade points
// per hint; wrongPenalty is dawn seconds a wrong keypad code burns.
export const DIFFICULTIES = {
  story:    { id: 'story',    label: 'Story',    dawn: 900, hintCost: 3,  wrongPenalty: 0,
              blurb: '15:00 to dawn · hints −3 · wrong codes free' },
  classic:  { id: 'classic',  label: 'Classic',  dawn: 600, hintCost: 6,  wrongPenalty: 15,
              blurb: '10:00 to dawn · hints −6 · wrong code −0:15' },
  ironmoth: { id: 'ironmoth', label: 'Ironmoth', dawn: 360, hintCost: 12, wrongPenalty: 30,
              blurb: '6:00 to dawn · hints −12 · wrong code −0:30' },
};
export const DIFFICULTY_IDS = ['story', 'classic', 'ironmoth'];

// Inventory items, in the order the chain earns them.
export const ITEMS = {
  screwdriver: { label: 'Screwdriver', hint: 'Flat-head, still warm from under the rug.' },
  tornNote: { label: 'Torn note', hint: '“Count what the moths carry.”' },
  brassKey: { label: 'Brass key', hint: 'Heavy, cabinet-sized teeth.' },
  uvTorch: { label: 'UV torch', hint: 'Reveals what the room hides in plain sight.' },
  crank: { label: 'Dial crank', hint: 'Fits the socket beside the door dial.' },
  ledger: { label: 'Ledger page', hint: 'Violet light for the blank wall — and a time in the margin, for the clock.' },
  windowNote: { label: 'Sill note', hint: '“Dawn takes the pins first. Be out, or be the collection.”' },
  keeperNote: { label: 'Keeper’s note', hint: '“Six pins, and the vault calls you keeper instead of specimen.”' },
  mothSeal: { label: 'Moth seal', hint: 'Wax and silver. Breaking it bought back ninety seconds of night.' },
  mothPin: { label: 'Moth pin', hint: 'A collector’s pin. Six are hidden in the room.' },
};

// Hotspots in room coordinates (x, y, w, h). `panel` opens a close-up;
// plain hotspots act immediately (pick up, search, read).
export const HOTSPOTS = [
  { id: 'painting', label: 'Moth painting', x: 88, y: 92, w: 252, h: 196, panel: 'painting' },
  { id: 'window', label: 'Rain window', x: 392, y: 64, w: 196, h: 300, panel: 'window' },
  { id: 'clock', label: 'Stopped clock', x: 632, y: 78, w: 104, h: 150, panel: 'clock' },
  { id: 'bookshelf', label: 'Bookshelf', x: 768, y: 96, w: 150, h: 330 },
  { id: 'door', label: 'Vault door · symbol dial', x: 962, y: 84, w: 232, h: 470, panel: 'door' },
  { id: 'desk', label: 'Desk & safe', x: 70, y: 392, w: 330, h: 196, panel: 'safe' },
  { id: 'cabinet', label: 'Padlocked cabinet', x: 452, y: 356, w: 210, h: 232, panel: 'cabinet' },
  { id: 'plant', label: 'Fern', x: 700, y: 430, w: 92, h: 158 },
  { id: 'vent', label: 'Wall vent', x: 812, y: 462, w: 104, h: 84 },
  { id: 'rug', label: 'Worn rug', x: 300, y: 596, w: 430, h: 62 },
  { id: 'mural', label: 'Blank wall', x: 612, y: 252, w: 132, h: 120, panel: 'mural' },
];

export const hotspotById = (id) => HOTSPOTS.find((h) => h.id === id);

// Objective line per chain stage (state.stage). Always names the next lock,
// never the answer: the clues in the room carry the answers.
export const OBJECTIVES = [
  'Search the room. Something here opens the safe under the desk.',
  'The safe is open. Its brass key fits one padlock in this room.',
  'Cabinet open. Fit the crank, then learn the door dial’s order.',
  'The dial remembers the mural. Set the three symbols and turn.',
  'The vault door is open. Walk out.',
];

// Tiered hints per stage: a nudge, then the mechanism, then nearly the answer.
// A hint is offered only once the room has stalled (or on H), and each one
// costs grade — the room should be solved by looking, not by asking.
export const HINTS = [
  [
    'The painting is not decoration. Look at what each moth carries on its wings.',
    'Four moths, left to right. Count the pale spots on each one.',
    'Those four counts are the safe keypad code, in order.',
  ],
  [
    'Brass teeth, cabinet-sized. Try the key where a padlock hangs.',
    'Click the padlocked cabinet with the brass key in your inventory.',
    'Open the cabinet close-up and use the brass key on its padlock.',
  ],
  [
    'The ledger page mentions violet light, a blank-looking wall, and a time in its margin.',
    'Use the UV torch on the blank wall; set the stopped clock to the ledger’s margin time.',
    'Shine the torch for the dial order. The clock drawer holds a pin, a note and ninety seconds.',
  ],
  [
    'The mural’s three symbols, left to right, are the dial setting.',
    'Click each dial ring to cycle it; the crank must be fitted first.',
    'Set ring 1, 2, 3 to the mural order, then pull the door lever.',
  ],
  ['Just walk out. You have earned the rain.'],
];

export const STALL_SECONDS = 45; // no progress for this long => hint button glows
