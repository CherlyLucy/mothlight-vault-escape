// Input: mouse clicks and hover over the room's hotspots and panel
// buttons, plus a full keyboard route (Tab/arrow to focus a hotspot,
// Enter to use it, digits on the keypad, H hint, J journal, M mute,
// Esc to step back, R for a new room once out).

import { HOTSPOTS } from './config.js';
import { panelButtons } from './panels.js';
import { UI } from './render.js';
import { DIFFICULTY_IDS } from './config.js';
import {
  dialCycle, escape, fitCrank, interact, keypadClear, keypadPress,
  pullLever, setClock, setDifficulty, shineMural, startGame, takeHint,
  tryCabinet, tryClock,
} from './state.js';

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// Later hotspots win overlaps (the mural wall over the cabinet corner).
export function hotspotAt(p) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    if (inside(p, HOTSPOTS[i])) return HOTSPOTS[i];
  }
  return null;
}

export function openHotspot(s, hotspot) {
  interact(s, hotspot.id);
  if (hotspot.panel) {
    s.panel = hotspot.panel;
    if (hotspot.panel === 'mural') shineMural(s);
    s.events.push('click');
  }
  return hotspot.id;
}

export function handlePanelButton(s, id) {
  if (id === 'close') { s.panel = null; s.events.push('click'); return; }
  if (id.startsWith('key:')) {
    const key = id.slice(4);
    if (key === 'C' || key === '⌫') keypadClear(s);
    else if (keypadPress(s, key) === 'unlocked') { /* stay in panel: show the open safe */ }
    return;
  }
  if (id === 'cabinet:unlock') { tryCabinet(s); return; }
  if (id.startsWith('clock:')) {
    if (id === 'clock:h-1') setClock(s, -1, 0);
    else if (id === 'clock:h+1') setClock(s, 1, 0);
    else if (id === 'clock:m-5') setClock(s, 0, -5);
    else if (id === 'clock:m+5') setClock(s, 0, 5);
    else if (id === 'clock:try') tryClock(s);
    return;
  }
  if (id === 'mural:shine') { shineMural(s); return; }
  if (id === 'door:crank') { fitCrank(s); return; }
  if (id.startsWith('dial:')) { dialCycle(s, Number(id.slice(5))); return; }
  if (id === 'door:lever') {
    if (pullLever(s) === 'unlocked') s.panel = null;
  }
}

// One click, routed: escape card > panel buttons > dial rings > UI > room.
export function handleClick(s, p, hooks) {
  if (!s.started) {
    const card = UI.coverCards.find((c) => inside(p, c));
    if (card) { setDifficulty(s, card.difficulty); return; }
    if (inside(p, UI.begin)) startGame(s);
    return;
  }
  if (s.flags.escaped) { hooks.newRoom(); return; }
  if (s.panel) {
    const button = panelButtons(s).find((b) => inside(p, b));
    if (button) { handlePanelButton(s, button.id); return; }
    if (s.panel === 'door' && s.flags.crankFitted && !s.flags.doorOpen) {
      // Clicking a ring itself turns it: outer, middle, inner by radius.
      const d = Math.hypot(p.x - 560, p.y - 322);
      if (d <= 168 && d > 124) dialCycle(s, 0);
      else if (d <= 124 && d > 80) dialCycle(s, 1);
      else if (d <= 80 && d > 36) dialCycle(s, 2);
      return;
    }
    return;
  }
  if (inside(p, UI.hint)) { takeHint(s); return; }
  if (inside(p, UI.journal)) { s.panel = 'journal'; s.events.push('page'); return; }
  if (inside(p, UI.mute)) { hooks.toggleMute(); return; }
  const hotspot = hotspotAt(p);
  if (hotspot) {
    if (hotspot.id === 'door' && s.flags.doorOpen) { escape(s); return; }
    openHotspot(s, hotspot);
  }
}

export function handleKey(s, key, hooks) {
  if (key === 'm' || key === 'M') { hooks.toggleMute(); return; }
  if (!s.started) {
    if (['1', '2', '3'].includes(key)) setDifficulty(s, DIFFICULTY_IDS[Number(key) - 1]);
    else if (key === 'Enter' || key === ' ') startGame(s);
    return;
  }
  if (s.flags.escaped) {
    if (key === 'r' || key === 'R' || key === 'Enter') hooks.newRoom();
    return;
  }
  if (key === 'Escape') { s.panel = null; return; }
  if (key === 'h' || key === 'H') { if (!s.panel) takeHint(s); return; }
  if (key === 'j' || key === 'J') {
    s.panel = s.panel === 'journal' ? null : 'journal';
    return;
  }
  if (s.panel === 'safe' && /^[0-9]$/.test(key)) { keypadPress(s, key); return; }
  if (s.panel === 'safe' && (key === 'Backspace' || key === 'Delete')) { keypadClear(s); return; }
  if (s.panel === 'door' && ['1', '2', '3'].includes(key)) { dialCycle(s, Number(key) - 1); return; }
  if (s.panel === 'door' && (key === 'Enter' || key === ' ')) {
    if (pullLever(s) === 'unlocked') s.panel = null;
    return;
  }
  if (s.panel) return;
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
    s.focusIndex = (s.focusIndex + 1) % HOTSPOTS.length;
    s.hover = HOTSPOTS[s.focusIndex].id;
    return;
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    s.focusIndex = (s.focusIndex - 1 + HOTSPOTS.length) % HOTSPOTS.length;
    s.hover = HOTSPOTS[s.focusIndex].id;
    return;
  }
  if ((key === 'Enter' || key === ' ') && s.focusIndex >= 0) {
    const hotspot = HOTSPOTS[s.focusIndex];
    if (hotspot.id === 'door' && s.flags.doorOpen) escape(s);
    else openHotspot(s, hotspot);
  }
}
