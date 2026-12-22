// Close-up panels: the painting, the safe keypad, the cabinet padlock,
// the blank wall under UV light, and the door dial. Clicking a hotspot
// in the room opens its panel; every button a panel draws is listed by
// panelButtons() so input.js hit-tests exactly what is on screen.

import { ITEMS, SYMBOLS, W } from './config.js';
import { drawItemIcon, drawMoth, drawSymbol, rr, text } from './render.js';
import { dialSymbols, formatClock, formatTime, hasItem } from './state.js';

export const PANEL = { x: 230, y: 84, w: 820, h: 528 };
export const CLOSE_BTN = { id: 'close', x: PANEL.x + PANEL.w - 58, y: PANEL.y + 14, w: 44, h: 44 };

const INK = '#e8dfc8';
const DIM = '#a99f83';
const GOLD = '#d9a441';

function keypadButtons() {
  const buttons = [];
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  digits.forEach((d, i) => {
    buttons.push({
      id: `key:${d}`, label: d,
      x: 700 + (i % 3) * 92, y: 268 + Math.floor(i / 3) * 76, w: 80, h: 64,
    });
  });
  return buttons;
}

export function panelButtons(s) {
  if (!s.panel) return [];
  const buttons = [CLOSE_BTN];
  if (s.panel === 'safe' && !s.flags.safeOpen) buttons.push(...keypadButtons());
  if (s.panel === 'cabinet' && !s.flags.cabinetOpen) {
    buttons.push({ id: 'cabinet:unlock', label: hasItem(s, 'brassKey') ? 'Use the brass key' : 'Try the padlock', x: 490, y: 500, w: 300, h: 56 });
  }
  if (s.panel === 'door' && !s.flags.doorOpen) {
    if (!s.flags.crankFitted) {
      buttons.push({ id: 'door:crank', label: hasItem(s, 'crank') ? 'Fit the dial crank' : 'Crank socket (empty)', x: 300, y: 500, w: 300, h: 56 });
    } else {
      buttons.push(
        { id: 'dial:0', label: 'Turn outer ring', x: 318, y: 500, w: 190, h: 56 },
        { id: 'dial:1', label: 'Turn middle ring', x: 524, y: 500, w: 190, h: 56 },
        { id: 'dial:2', label: 'Turn inner ring', x: 730, y: 500, w: 190, h: 56 },
      );
    }
    buttons.push({ id: 'door:lever', label: 'Pull the lever', x: 936, y: 500, w: 150, h: 56 });
  }
  if (s.panel === 'mural' && hasItem(s, 'uvTorch') && !s.flags.muralSeen) {
    buttons.push({ id: 'mural:shine', label: 'Shine the UV torch', x: 490, y: 500, w: 300, h: 56 });
  }
  if (s.panel === 'clock' && !s.flags.clockDrawerOpen) {
    buttons.push(
      { id: 'clock:h-1', label: 'Hour −', x: 300, y: 500, w: 130, h: 56 },
      { id: 'clock:h+1', label: 'Hour +', x: 442, y: 500, w: 130, h: 56 },
      { id: 'clock:m-5', label: 'Min −5', x: 584, y: 500, w: 130, h: 56 },
      { id: 'clock:m+5', label: 'Min +5', x: 726, y: 500, w: 130, h: 56 },
      { id: 'clock:try', label: 'Try the drawer', x: 868, y: 500, w: 172, h: 56 },
    );
  }
  return buttons;
}

function drawButton(ctx, b, primary = true) {
  ctx.fillStyle = primary ? 'rgba(217,164,65,0.2)' : 'rgba(232,223,200,0.08)';
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = primary ? GOLD : 'rgba(232,223,200,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, { size: 17, color: INK, align: 'center' });
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(5,8,10,0.72)';
  ctx.fillRect(0, 50, W, 614);
  ctx.fillStyle = 'rgba(15,26,26,0.98)';
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.75)'; ctx.lineWidth = 2.4;
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.stroke();
  text(ctx, title, PANEL.x + 36, PANEL.y + 42, { size: 27, color: INK });
  if (subtitle) text(ctx, subtitle, PANEL.x + 36, PANEL.y + 74, { size: 16, color: DIM, weight: 500 });
  const c = CLOSE_BTN;
  ctx.fillStyle = 'rgba(232,223,200,0.08)';
  rr(ctx, c.x, c.y, c.w, c.h, 10); ctx.fill();
  text(ctx, '✕', c.x + c.w / 2, c.y + c.h / 2 + 1, { size: 19, color: INK, align: 'center' });
  text(ctx, 'Esc to step back', PANEL.x + PANEL.w - 36, PANEL.y + PANEL.h - 22,
    { size: 13.5, color: DIM, align: 'right', weight: 500 });
}

function drawPaintingPanel(ctx, s) {
  panelShell(ctx, '“Four moths, counting”', 'Oil on board. The pale spots on each moth’s wings are painted with unusual care.');
  const x = PANEL.x + 60, y = PANEL.y + 118, w = PANEL.w - 120, h = 300;
  ctx.fillStyle = '#6e4f1e'; rr(ctx, x - 10, y - 10, w + 20, h + 20, 8); ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1b2440');
  sky.addColorStop(1, '#3a2c4a');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f4e3b2';
  ctx.beginPath(); ctx.arc(x + w - 64, y + 54, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(244,227,178,0.8)';
  for (let i = 0; i < 40; i++) ctx.fillRect(x + ((i * 71) % w), y + ((i * 43) % 150), 2.4, 2.4);
  s.code.forEach((spots, i) => {
    const mx = x + 104 + i * 172;
    drawMoth(ctx, mx, y + 168 + (i % 2 ? 22 : -14), 1.55, spots);
    text(ctx, `${i + 1}`, mx, y + h - 26, { size: 17, color: '#d8c9a0', align: 'center', font: 'ui-monospace, monospace' });
  });
  text(ctx, 'Count the pale spots on each moth, left to right. Four counts, four digits — somewhere in this room, a keypad is waiting.',
    W / 2, PANEL.y + PANEL.h - 58, { size: 16.5, color: '#d8c9a0', align: 'center', weight: 500 });
}

function drawSafePanel(ctx, s) {
  panelShell(ctx, 'Desk safe · keypad lock', s.flags.safeOpen
    ? 'Open. The brass key and UV torch are already in your inventory.'
    : 'Four digits. The room has already told you them — if you looked at the painting.');
  const x = 330, y = 210, w = 300, h = 300;
  ctx.fillStyle = '#232a31'; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = s.flags.safeOpen ? '#7fc98a' : '#4a5560'; ctx.lineWidth = 4;
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 10); ctx.stroke();
  if (s.flags.safeOpen) {
    ctx.fillStyle = '#10151a'; rr(ctx, x + 30, y + 30, w - 60, h - 60, 8); ctx.fill();
    drawItemIcon(ctx, 'brassKey', x + w / 2 - 58, y + 128, 64);
    drawItemIcon(ctx, 'uvTorch', x + w / 2 + 58, y + 128, 64);
    text(ctx, 'SAFE OPEN ✓', x + w / 2, y + 216, { size: 24, color: '#7fc98a', align: 'center' });
    text(ctx, 'brass key · UV torch — taken', x + w / 2, y + 250, { size: 15.5, color: DIM, align: 'center', weight: 500 });
    return;
  }
  ctx.fillStyle = '#0e1418'; rr(ctx, x + 44, y + 40, w - 88, 54, 8); ctx.fill();
  const shown = s.keypad.padEnd(4, '·').split('').join(' ');
  text(ctx, shown, x + w / 2, y + 68, { size: 34, color: '#9fe8b0', align: 'center', font: 'ui-monospace, monospace' });
  // Wheel + hinges, for weight
  ctx.strokeStyle = '#8b929c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 196, 52, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 196);
    ctx.lineTo(x + w / 2 + Math.cos(a) * 52, y + 196 + Math.sin(a) * 52);
    ctx.stroke();
  }
  text(ctx, s.wrongCodes ? `wrong codes so far: ${s.wrongCodes} — no penalty, count the moths` : 'type digits, or click the keypad — wrong codes cost nothing',
    x + w / 2, y + h + 34, { size: 15, color: DIM, align: 'center', weight: 500 });
  for (const b of keypadButtons()) {
    ctx.fillStyle = 'rgba(232,223,200,0.17)';
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(244,227,178,0.85)'; ctx.lineWidth = 2.2;
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1,
      { size: 28, color: '#fff3cf', align: 'center', font: 'ui-monospace, monospace' });
  }
}

function drawCabinetPanel(ctx, s) {
  panelShell(ctx, 'Cabinet · brass padlock', s.flags.cabinetOpen
    ? 'Open. Crank and ledger page are in your inventory.'
    : 'Chained shut. The padlock’s teeth match one key in this room.');
  const cx = W / 2, cy = 330;
  if (s.flags.cabinetOpen) {
    drawItemIcon(ctx, 'crank', cx - 110, cy - 30, 110);
    drawItemIcon(ctx, 'ledger', cx + 110, cy - 30, 110);
    text(ctx, 'dial crank', cx - 110, cy + 52, { size: 17, color: INK, align: 'center' });
    text(ctx, 'ledger page', cx + 110, cy + 52, { size: 17, color: INK, align: 'center' });
    text(ctx, '“Shine the violet light where the wall looks blank.”', cx, cy + 96,
      { size: 19, color: '#d8c9a0', align: 'center', weight: 500 });
    text(ctx, `Ledger margin, in pencil: “the clock lies — set it to ${formatClock(s.clockTarget.h, s.clockTarget.m)}.”`,
      cx, cy + 130, { size: 17, color: '#b29cff', align: 'center', weight: 500 });
    return;
  }
  ctx.strokeStyle = '#8b929c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 300, cy - 90);
  ctx.quadraticCurveTo(cx, cy - 20, cx + 300, cy - 90);
  ctx.stroke();
  ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(cx, cy - 6, 52, Math.PI, 0); ctx.stroke();
  const grad = ctx.createLinearGradient(cx - 80, cy, cx + 80, cy + 130);
  grad.addColorStop(0, '#e8bc5a');
  grad.addColorStop(1, '#a8781e');
  ctx.fillStyle = grad; rr(ctx, cx - 82, cy, 164, 140, 16); ctx.fill();
  ctx.fillStyle = '#5d4310';
  ctx.beginPath(); ctx.arc(cx, cy + 58, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 8, cy + 58, 16, 38);
  if (hasItem(s, 'brassKey')) {
    drawItemIcon(ctx, 'brassKey', cx + 190, cy + 84, 84);
    text(ctx, 'your brass key fits', cx + 190, cy + 152, { size: 16, color: '#d8c9a0', align: 'center', weight: 500 });
  } else {
    text(ctx, 'No key yet. The safe under the desk is keeping one.', cx, cy + 196,
      { size: 17, color: DIM, align: 'center', weight: 500 });
  }
}

function drawMuralPanel(ctx, s, t) {
  const seen = s.flags.muralSeen;
  panelShell(ctx, seen ? 'The blank wall, by violet light' : 'The blank wall',
    seen ? 'A mural in fluorescent pigment, invisible by daylight. Three symbols, left to right.'
      : 'Bare plaster between the clock and the bookshelf. Faintly warm.');
  const x = PANEL.x + 70, y = PANEL.y + 118, w = PANEL.w - 140, h = 300;
  if (!seen) {
    ctx.fillStyle = '#1a3331'; rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,223,200,0.14)'; ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 10); ctx.stroke();
    text(ctx, hasItem(s, 'uvTorch')
      ? 'Your UV torch is heavy in your pocket. The ledger mentioned violet light…'
      : 'If something is written here, daylight is not showing it.',
    W / 2, y + h / 2, { size: 18, color: DIM, align: 'center', weight: 500 });
    return;
  }
  // UV wash + glowing mural
  const wash = ctx.createRadialGradient(W / 2, y + h / 2, 40, W / 2, y + h / 2, 520);
  wash.addColorStop(0, '#2c2150');
  wash.addColorStop(1, '#120e26');
  ctx.fillStyle = wash; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(178,156,255,0.7)'; ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  // Torch beam from lower left
  ctx.fillStyle = 'rgba(143,123,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h + 46);
  ctx.lineTo(x + 120, y + 30);
  ctx.lineTo(x + w - 120, y + 30);
  ctx.lineTo(x + w - 30, y + h + 46);
  ctx.closePath(); ctx.fill();
  drawItemIcon(ctx, 'uvTorch', x + 44, y + h + 34, 52);
  const pulse = 0.85 + Math.sin(t * 3) * 0.15;
  s.dialOrder.forEach((name, i) => {
    const sx = W / 2 - 210 + i * 210;
    ctx.strokeStyle = `rgba(178,156,255,${0.55 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sx, y + 138, 74, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, name, sx, y + 138, 104, '#d9ccff');
    text(ctx, `${i + 1} · ${name.toUpperCase()}`, sx, y + 244,
      { size: 19, color: '#d9ccff', align: 'center', font: 'ui-monospace, monospace' });
    if (i < 2) text(ctx, '→', sx + 105, y + 138, { size: 34, color: '#b29cff', align: 'center' });
  });
  text(ctx, 'That order — left to right — is the door dial’s setting.', W / 2, y + h - 24,
    { size: 17, color: '#d8c9a0', align: 'center', weight: 500 });
}

function drawDoorPanel(ctx, s) {
  panelShell(ctx, 'Vault door · symbol dial', s.flags.crankFitted
    ? 'Three rings. Click a ring (or its button) to turn it; the marker reads the top symbol.'
    : 'Three rings, frozen. A square socket beside them waits for a crank.');
  const cx = 560, cy = 322;
  const radii = [168, 124, 80];
  radii.forEach((r, ring) => {
    ctx.fillStyle = ring % 2 ? '#27352f' : '#2f4038';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    // Every symbol on the ring, rotated so the chosen one sits at the marker.
    SYMBOLS.forEach((name, i) => {
      const a = -Math.PI / 2 + ((i - s.dial[ring]) * Math.PI) / 3;
      const sx = cx + Math.cos(a) * (r - 24);
      const sy = cy + Math.sin(a) * (r - 24);
      const chosen = i === s.dial[ring];
      if (chosen) {
        ctx.fillStyle = 'rgba(217,164,65,0.28)';
        ctx.beginPath(); ctx.arc(sx, sy, 25, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f4e3b2'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sx, sy, 25, 0, Math.PI * 2); ctx.stroke();
      }
      drawSymbol(ctx, name, sx, sy, ring === 2 ? 34 : 40, chosen ? '#fff3cf' : 'rgba(216,201,160,0.78)');
    });
  });
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy - 196); ctx.lineTo(cx + 13, cy - 196); ctx.lineTo(cx, cy - 172);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141d1a';
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
  drawMoth(ctx, cx, cy + 3, 0.55, 0, true);
  // Current setting + what the room has taught you
  const current = dialSymbols(s);
  text(ctx, 'DIAL NOW', 880, 216, { size: 14, color: DIM, align: 'center', font: 'ui-monospace, monospace' });
  current.forEach((name, i) => {
    drawSymbol(ctx, name, 806 + i * 76, 262, 52, '#f4e3b2');
    text(ctx, name, 806 + i * 76, 302, { size: 14.5, color: INK, align: 'center', weight: 500 });
  });
  if (s.flags.muralSeen) {
    text(ctx, 'MURAL ORDER', 880, 356, { size: 14, color: '#b29cff', align: 'center', font: 'ui-monospace, monospace' });
    s.dialOrder.forEach((name, i) => {
      drawSymbol(ctx, name, 806 + i * 76, 402, 52, '#d9ccff');
      text(ctx, name, 806 + i * 76, 442, { size: 14.5, color: '#d9ccff', align: 'center', weight: 500 });
    });
  } else {
    text(ctx, 'The order is written', 880, 372, { size: 16, color: DIM, align: 'center', weight: 500 });
    text(ctx, 'somewhere in this room —', 880, 398, { size: 16, color: DIM, align: 'center', weight: 500 });
    text(ctx, 'not by daylight.', 880, 424, { size: 16, color: DIM, align: 'center', weight: 500 });
  }
  if (!s.flags.crankFitted) {
    drawItemIcon(ctx, hasItem(s, 'crank') ? 'crank' : 'mothPin', 880, 262, 10); // spacer, keeps layout honest
  }
}

function drawFlavourPanel(ctx, s) {
  if (s.panel === 'window') {
    panelShell(ctx, 'Rain window', 'Lead bars, flooded lane, lamplight far off. Not the way out — the door is.');
    text(ctx, '☾', W / 2, 300, { size: 110, color: '#e9e2c8', align: 'center' });
    text(ctx, 'The glass is cold. Somewhere out there, the collector who locked you in is having tea.',
      W / 2, 430, { size: 17.5, color: DIM, align: 'center', weight: 500 });
  } else if (s.panel === 'clock') {
    const open = s.flags.clockDrawerOpen;
    panelShell(ctx, 'Stopped clock · drawer', open
      ? 'Ticking again. The drawer gave up its pin, note and seal.'
      : hasItem(s, 'ledger')
        ? `The ledger margin said ${formatClock(s.clockTarget.h, s.clockTarget.m)}. Set the hands, try the drawer.`
        : 'A drawer seam under the pendulum. Somewhere, a page names the true time.');
    const cx = W / 2, cy = 316;
    ctx.fillStyle = '#3a281a'; rr(ctx, cx - 120, cy - 150, 240, 300, 60); ctx.fill();
    ctx.fillStyle = '#e9dfc4';
    ctx.beginPath(); ctx.arc(cx, cy - 40, 96, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy - 40, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2c2118';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.arc(cx + Math.sin(a) * 78, cy - 40 - Math.cos(a) * 78, i % 3 ? 4 : 7, 0, Math.PI * 2);
      ctx.fill();
    }
    const hourAngle = ((s.clockH % 12) + s.clockM / 60) * Math.PI / 6;
    const minAngle = s.clockM * Math.PI / 30;
    ctx.strokeStyle = '#2c2118'; ctx.lineCap = 'round'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(cx, cy - 40);
    ctx.lineTo(cx + Math.sin(hourAngle) * 50, cy - 40 - Math.cos(hourAngle) * 50); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy - 40);
    ctx.lineTo(cx + Math.sin(minAngle) * 76, cy - 40 - Math.cos(minAngle) * 76); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(cx, cy - 40, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, formatClock(s.clockH, s.clockM), cx, cy + 92,
      { size: 34, color: '#f4e3b2', align: 'center', font: 'ui-monospace, monospace' });
    // Drawer under the face
    ctx.strokeStyle = open ? '#7fc98a' : 'rgba(217,164,65,0.7)'; ctx.lineWidth = 3;
    rr(ctx, cx - 86, cy + 112, 172, 34, 7); ctx.stroke();
    text(ctx, open ? 'DRAWER OPEN ✓' : 'drawer — shut', cx, cy + 130,
      { size: 15, color: open ? '#a8e0b2' : DIM, align: 'center', font: 'ui-monospace, monospace' });
    if (open) {
      drawItemIcon(ctx, 'keeperNote', cx - 190, cy + 40, 76);
      drawItemIcon(ctx, 'mothSeal', cx + 190, cy + 40, 76);
      drawItemIcon(ctx, 'mothPin', cx + 190, cy - 70, 60);
    } else {
      text(ctx, 'Hour / minute buttons turn the hands. Take all the time you need.',
        cx, 478, { size: 15.5, color: DIM, align: 'center', weight: 500 });
    }
  }
}

function drawJournalPanel(ctx, s) {
  panelShell(ctx, 'Journal', 'Everything the room has told you, in the order it told you.');
  let y = PANEL.y + 122;
  for (const entry of s.journal.slice(-9)) {
    text(ctx, '🦋', PANEL.x + 52, y, { size: 15, align: 'center' });
    // simple wrap
    ctx.font = '500 17px Georgia, serif';
    const words = entry.split(' ');
    let line = '';
    let ly = y;
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > PANEL.w - 150 && line) {
        text(ctx, line, PANEL.x + 82, ly, { size: 17, color: INK, weight: 500 });
        line = word; ly += 24;
      } else line = trial;
    }
    if (line) text(ctx, line, PANEL.x + 82, ly, { size: 17, color: INK, weight: 500 });
    y = ly + 36;
  }
  const carried = s.inventory.map((i) => ITEMS[i].label).join(' · ') || 'nothing yet';
  text(ctx, `Carrying: ${carried}`, PANEL.x + 52, PANEL.y + PANEL.h - 78,
    { size: 15.5, color: '#d8c9a0', weight: 500 });
  text(ctx, `Time ${formatTime(s.time)} · pins ${s.pins}/6 · notes ${s.notes.length}/4 · hints ${s.hintsUsed} (free) · wrong codes ${s.wrongCodes}`,
    PANEL.x + 52, PANEL.y + PANEL.h - 50, { size: 15, color: DIM, weight: 500 });
}

export function drawPanel(ctx, s, t) {
  if (!s.panel) return;
  if (s.panel === 'painting') drawPaintingPanel(ctx, s);
  else if (s.panel === 'safe') drawSafePanel(ctx, s);
  else if (s.panel === 'cabinet') drawCabinetPanel(ctx, s);
  else if (s.panel === 'mural') drawMuralPanel(ctx, s, t);
  else if (s.panel === 'door') drawDoorPanel(ctx, s);
  else if (s.panel === 'journal') drawJournalPanel(ctx, s);
  else drawFlavourPanel(ctx, s);
  for (const b of panelButtons(s)) {
    if (b.id === 'close' || b.id.startsWith('key:')) continue;
    drawButton(ctx, b, b.id !== 'door:lever');
  }
  if (s.message && s.panel !== 'journal') {
    ctx.font = '500 16px Georgia, serif';
    const w = Math.min(900, ctx.measureText(s.message).width + 40);
    ctx.fillStyle = 'rgba(9,13,16,0.9)';
    rr(ctx, (W - w) / 2, 618, w, 38, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.5)'; ctx.lineWidth = 1.4;
    rr(ctx, (W - w) / 2, 618, w, 38, 9); ctx.stroke();
    text(ctx, s.message, W / 2, 638, { size: 16, color: INK, align: 'center', weight: 500 });
  }
}
