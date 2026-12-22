// Mothlight Vault — drawing the room. One frame, everything that matters
// in it: the painting whose moths carry the safe code, the rain window,
// the blank wall the UV torch wakes, the padlocked cabinet, the desk safe,
// and the vault door with its three-ring symbol dial. Inventory along the
// bottom, the three locks and the objective along the top.

import { DIFFICULTIES, DIFFICULTY_IDS, H, HOTSPOTS, ITEMS, LOCKS, NOTE_TOTAL, PIN_TOTAL, W, hotspotById } from './config.js';
import { achievements, dawnFraction, dawnRemaining, dialSymbols, formatTime, grade, hasItem, hintReady, locksOpen, objective, objectiveChecklist } from './state.js';

export const UI = {
  hint: { x: 1052, y: 662, w: 104, h: 44 },
  journal: { x: 1166, y: 662, w: 104, h: 44 },
  mute: { x: 1218, y: 8, w: 52, h: 36 },
  // Cover / difficulty select, drawn over the room before the run starts.
  coverCards: DIFFICULTY_IDS.map((id, i) => ({ id: `difficulty:${id}`, difficulty: id, x: 250 + i * 272, y: 392, w: 252, h: 118 })),
  begin: { id: 'begin', x: 490, y: 538, w: 300, h: 58 },
};

const INK = '#e8dfc8';
const DIM = '#a99f83';
const GOLD = '#d9a441';
const TEAL = '#173a3a';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function text(ctx, str, x, y, { size = 16, color = INK, align = 'left', weight = 600, font = 'Georgia, serif' } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxWidth, lineHeight, opts = {}) {
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    ctx.font = `${opts.weight ?? 600} ${opts.size ?? 16}px ${opts.font ?? 'Georgia, serif'}`;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, yy, opts);
      line = word;
      yy += lineHeight;
    } else line = trial;
  }
  if (line) text(ctx, line, x, yy, opts);
  return yy;
}

// A moth with `spots` pale dots across its wings — the safe code, in plain
// sight on the painting. Drawn the same in the room and in close-up.
export function drawMoth(ctx, x, y, scale, spots, glow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const wing = glow ? '#c9b8ff' : '#8a6f4d';
  const wingDark = glow ? '#7d5fd0' : '#5d4630';
  for (const side of [-1, 1]) {
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.ellipse(side * 26, -12, 30, 17, side * -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = wingDark;
    ctx.beginPath();
    ctx.ellipse(side * 20, 14, 22, 13, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,10,.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.quadraticCurveTo(side * 22, -34, side * 34, -40);
    ctx.stroke();
  }
  // The spots: split across both upper wings, always countable.
  ctx.fillStyle = glow ? '#f2eaff' : '#f4e3b2';
  const spotsAt = [[-34, -20], [-20, -8], [-42, -6], [-12, -22], [34, -20], [20, -8], [42, -6], [12, -22], [0, -26]];
  for (let i = 0; i < Math.min(spots, spotsAt.length); i++) {
    ctx.beginPath();
    ctx.arc(spotsAt[i][0], spotsAt[i][1], 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = glow ? '#e6dcff' : '#3d2c1c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -26, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Dial / mural symbols, drawn as shapes so they read at any size.
export function drawSymbol(ctx, name, x, y, size, color = GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  const s = size;
  if (name === 'moon') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, Math.PI * 0.32, Math.PI * 1.68); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.2, 0, s * 0.34, Math.PI * 1.55, Math.PI * 0.45, true); ctx.stroke();
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.2 : s * 0.46;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  } else if (name === 'wave') {
    for (const dy of [-0.18, 0.16]) {
      ctx.beginPath();
      for (let px = -s * 0.45; px <= s * 0.45; px += 3) {
        const py = s * dy + Math.sin((px / s) * Math.PI * 2.4) * s * 0.11;
        px === -s * 0.45 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (name === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.14, s * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, s * 0.02); ctx.lineTo(s * 0.42, s * 0.42);
    ctx.moveTo(s * 0.24, s * 0.24); ctx.lineTo(s * 0.42, s * 0.14);
    ctx.moveTo(s * 0.36, s * 0.36); ctx.lineTo(s * 0.5, s * 0.24);
    ctx.stroke();
  } else if (name === 'eye') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.48, 0);
    ctx.quadraticCurveTo(0, -s * 0.52, s * 0.48, 0);
    ctx.quadraticCurveTo(0, s * 0.52, -s * 0.48, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2); ctx.fill();
  } else { // moth
    drawMoth(ctx, 0, s * 0.08, s / 95, 0, true);
  }
  ctx.restore();
}

export function drawItemIcon(ctx, item, x, y, size = 34) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.lineCap = 'round';
  if (item === 'screwdriver') {
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.42); ctx.lineTo(s * 0.12, -s * 0.12); ctx.stroke();
    ctx.strokeStyle = '#b0402e'; ctx.lineWidth = s * 0.3;
    ctx.beginPath(); ctx.moveTo(s * 0.14, -s * 0.14); ctx.lineTo(s * 0.44, -s * 0.44); ctx.stroke();
  } else if (item === 'brassKey') {
    ctx.strokeStyle = GOLD; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(-s * 0.26, -s * 0.2, s * 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.02); ctx.lineTo(s * 0.44, s * 0.44);
    ctx.moveTo(s * 0.22, s * 0.22); ctx.lineTo(s * 0.42, s * 0.1);
    ctx.moveTo(s * 0.36, s * 0.36); ctx.lineTo(s * 0.52, s * 0.22);
    ctx.stroke();
  } else if (item === 'uvTorch') {
    ctx.fillStyle = '#3a3350'; rr(ctx, -s * 0.16, -s * 0.05, s * 0.32, s * 0.52, 4); ctx.fill();
    ctx.fillStyle = '#8f7bff';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.05); ctx.lineTo(-s * 0.42, -s * 0.5);
    ctx.lineTo(s * 0.42, -s * 0.5); ctx.lineTo(s * 0.16, -s * 0.05);
    ctx.closePath(); ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#d9d0ff'; ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.13, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = s * 0.15;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.3); ctx.lineTo(s * 0.05, s * 0.3);
    ctx.lineTo(s * 0.05, -s * 0.28); ctx.lineTo(s * 0.42, -s * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#7a4a28'; rr(ctx, s * 0.3, -s * 0.42, s * 0.24, s * 0.3, 5); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(-s * 0.42, s * 0.3, s * 0.14, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'mothSeal') {
    ctx.fillStyle = '#8e2f3c';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.31, 0, Math.PI * 2); ctx.stroke();
    drawMoth(ctx, 0, s * 0.04, s / 150, 0, true);
  } else if (item === 'tornNote' || item === 'ledger' || item === 'windowNote' || item === 'keeperNote') {
    ctx.fillStyle = item === 'ledger' ? '#e6d7ae' : item === 'keeperNote' ? '#d9ccff' : '#efe6cc';
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, -s * 0.44); ctx.lineTo(s * 0.34, -s * 0.44);
    ctx.lineTo(s * 0.34, s * 0.3); ctx.lineTo(s * 0.12, s * 0.44);
    ctx.lineTo(-s * 0.1, s * 0.3); ctx.lineTo(-s * 0.34, s * 0.44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s * 0.22 + i * s * 0.2);
      ctx.lineTo(s * 0.22 - (i === 2 ? s * 0.14 : 0), -s * 0.22 + i * s * 0.2);
      ctx.stroke();
    }
  } else if (item === 'mothPin') {
    drawMoth(ctx, 0, 0, s / 95, 4, true);
    ctx.strokeStyle = '#d8dce4'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, s * 0.2); ctx.lineTo(s * 0.3, s * 0.5); ctx.stroke();
  }
  ctx.restore();
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 48, 0, 580);
  wall.addColorStop(0, '#1d3d3c');
  wall.addColorStop(0.65, '#16302f');
  wall.addColorStop(1, '#102625');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 48, W, 512);
  // Faded damask stripes + wainscot
  ctx.fillStyle = 'rgba(232,223,200,0.045)';
  for (let x = 24; x < W; x += 72) ctx.fillRect(x, 48, 26, 430);
  ctx.fillStyle = '#0d1f1e';
  ctx.fillRect(0, 478, W, 82);
  ctx.fillStyle = 'rgba(217,164,65,0.35)';
  ctx.fillRect(0, 478, W, 3);
  for (let x = 30; x < W; x += 128) {
    ctx.strokeStyle = 'rgba(232,223,200,0.13)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 494, 96, 50);
  }
  // Floorboards in perspective
  const floor = ctx.createLinearGradient(0, 560, 0, 664);
  floor.addColorStop(0, '#4a3220');
  floor.addColorStop(1, '#2c1d12');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, W, 104);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 96 - 120, 664);
    ctx.lineTo(i * 92, 560);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 592); ctx.lineTo(W, 592); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 626); ctx.lineTo(W, 626); ctx.stroke();
  // Dust motes drifting in the lamp light
  ctx.fillStyle = 'rgba(244,227,178,0.35)';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + Math.sin(t * 0.24 + i * 1.7) * 22 + W) % W;
    const y = 90 + ((i * 97 + t * (4 + (i % 5))) % 430);
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 2 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPainting(ctx, s) {
  const { x, y, w, h } = hotspotById('painting');
  ctx.fillStyle = '#6e4f1e'; rr(ctx, x - 8, y - 8, w + 16, h + 16, 6); ctx.fill();
  ctx.fillStyle = GOLD; rr(ctx, x - 3, y - 3, w + 6, h + 6, 4); ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1b2440');
  sky.addColorStop(1, '#3a2c4a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f4e3b2';
  ctx.beginPath(); ctx.arc(x + w - 42, y + 38, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(244,227,178,0.8)';
  for (let i = 0; i < 26; i++) ctx.fillRect(x + ((i * 53) % w), y + ((i * 37) % 110), 2, 2);
  // Four moths, left to right — their wing spots are the safe code.
  s.code.forEach((spots, i) => {
    drawMoth(ctx, x + 38 + i * 60, y + 118 + (i % 2 ? 16 : -8), 0.62, spots);
  });
  text(ctx, '“Four moths, counting”', x + w / 2, y + h - 16, { size: 14, color: '#d8c9a0', align: 'center', weight: 500 });
}

function drawWindow(ctx, s, t) {
  const { x, y, w, h } = hotspotById('window');
  ctx.fillStyle = '#241a12'; rr(ctx, x - 10, y - 10, w + 20, h + 20, 90); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 82);
  ctx.clip();
  const night = ctx.createLinearGradient(0, y, 0, y + h);
  night.addColorStop(0, '#101c33');
  night.addColorStop(1, '#274058');
  ctx.fillStyle = night;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e9e2c8';
  ctx.beginPath(); ctx.arc(x + 52, y + 56, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#101c33';
  ctx.beginPath(); ctx.arc(x + 66, y + 48, 21, 0, Math.PI * 2); ctx.fill();
  // Stained-glass fanlight: pretty, and a decoy — the mural holds the order.
  const glass = ['#7a3b4f', '#b07a2e', '#2e5f6e', '#5d4a8a', '#7a3b4f'];
  glass.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 86);
    ctx.arc(x + w / 2, y + 86, 92, Math.PI + (i * Math.PI) / 5, Math.PI + ((i + 1) * Math.PI) / 5);
    ctx.closePath(); ctx.fill();
  });
  ctx.globalAlpha = 1;
  // Rain streaks
  ctx.strokeStyle = 'rgba(190,215,235,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const rx = x + ((i * 41) % w);
    const ry = y + ((i * 67 + t * 260) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 17); ctx.stroke();
  }
  // Dawn creeping up the glass as the countdown drains.
  const dawnGlow = ctx.createLinearGradient(0, y + h, 0, y);
  dawnGlow.addColorStop(0, `rgba(255,170,90,${(1 - dawnFraction(s)) * 0.42})`);
  dawnGlow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = dawnGlow;
  ctx.fillRect(x, y, w, h);
  // Lead bars
  ctx.strokeStyle = '#17110c';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  for (const fy of [0.3, 0.55, 0.8]) {
    ctx.beginPath(); ctx.moveTo(x, y + h * fy); ctx.lineTo(x + w, y + h * fy); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(x - 16, y + h + 8, w + 32, 12);
}

function drawClock(ctx, s, t) {
  const { x, y, w } = hotspotById('clock');
  ctx.fillStyle = '#3a281a'; rr(ctx, x, y, w, 150, 48); ctx.fill();
  ctx.fillStyle = '#e9dfc4';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 56, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 56, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.arc(x + w / 2 + Math.sin(a) * 32, y + 56 - Math.cos(a) * 32, i % 3 ? 2 : 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hands show the set time (stopped at 11:47 until the player turns them)
  const hourAngle = ((s.clockH % 12) + s.clockM / 60) * Math.PI / 6;
  const minAngle = s.clockM * Math.PI / 30;
  ctx.strokeStyle = '#2c2118'; ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 56);
  ctx.lineTo(x + w / 2 + Math.sin(hourAngle) * 20, y + 56 - Math.cos(hourAngle) * 20); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 56);
  ctx.lineTo(x + w / 2 + Math.sin(minAngle) * 30, y + 56 - Math.cos(minAngle) * 30); ctx.stroke();
  // Drawer seam under the face; it glows once sprung. Pendulum swings
  // again only after the drawer opens — the clock remembers being alive.
  ctx.strokeStyle = s.flags.clockDrawerOpen ? '#7fc98a' : 'rgba(217,164,65,0.55)';
  ctx.lineWidth = 2;
  rr(ctx, x + 14, y + 104, w - 28, 34, 5); ctx.stroke();
  const swing = s.flags.clockDrawerOpen ? Math.sin(t * 2.6) * 14 : 0;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 100); ctx.lineTo(x + w / 2 + swing, y + 128); ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x + w / 2 + swing, y + 132, 9, 0, Math.PI * 2); ctx.fill();
}

function drawBookshelf(ctx, s) {
  const { x, y, w, h } = hotspotById('bookshelf');
  ctx.fillStyle = '#2e2015'; rr(ctx, x, y, w, h, 5); ctx.fill();
  const spines = ['#6e3b32', '#2e5f6e', '#b07a2e', '#4a5d3a', '#5d4a8a', '#7a4a28', '#37506e'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 16 + shelf * 80;
    let bx = x + 12;
    for (let i = 0; bx < x + w - 24; i++) {
      const bw = 13 + ((i * 7 + shelf * 3) % 9);
      const bh = 52 + ((i * 11 + shelf) % 14);
      ctx.fillStyle = spines[(i + shelf * 2) % spines.length];
      ctx.fillRect(bx, sy + 62 - bh, bw, bh);
      ctx.fillStyle = 'rgba(244,227,178,0.65)';
      ctx.fillRect(bx + 2, sy + 62 - bh + 7, bw - 4, 3);
      bx += bw + 3;
    }
    ctx.fillStyle = '#45301e';
    ctx.fillRect(x + 6, sy + 62, w - 12, 8);
  }
  if (s.flags.booksSearched && !s.flags.bookPinTaken) {
    ctx.fillStyle = 'rgba(244,227,178,0.9)';
    text(ctx, '?', x + w - 22, y + 44, { size: 22, color: GOLD, align: 'center' });
  }
}

function drawMuralWall(ctx, s) {
  const { x, y, w, h } = hotspotById('mural');
  ctx.fillStyle = 'rgba(232,223,200,0.05)';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(232,223,200,0.1)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 8); ctx.stroke();
  if (s.flags.muralSeen) {
    // Once revealed, the mural keeps a faint violet afterglow in the room.
    s.dialOrder.forEach((name, i) => {
      drawSymbol(ctx, name, x + 26 + i * 40, y + h / 2, 30, 'rgba(178,156,255,0.85)');
    });
  } else {
    text(ctx, 'blank wall', x + w / 2, y + h / 2, { size: 14, color: 'rgba(169,159,131,0.55)', align: 'center', weight: 500 });
  }
}

function drawDeskAndSafe(ctx, s, t) {
  const { x, y, w } = hotspotById('desk');
  // Lamp glow first, so it washes the desk and painting corner.
  const flicker = 0.92 + Math.sin(t * 11) * 0.03 + Math.sin(t * 23.7) * 0.025;
  const glow = ctx.createRadialGradient(x + 292, y + 26, 8, x + 292, y + 26, 240);
  glow.addColorStop(0, `rgba(255,196,96,${0.34 * flicker})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 190, 520, 430);
  // Desk body
  ctx.fillStyle = '#3d2a1a'; rr(ctx, x, y + 34, w, 162, 6); ctx.fill();
  ctx.fillStyle = '#54391f'; rr(ctx, x - 8, y + 22, w + 16, 22, 5); ctx.fill();
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x + 18, y + 58, 118, 52);
  ctx.fillRect(x + 18, y + 122, 118, 52);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x + 77, y + 84, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 77, y + 148, 5, 0, Math.PI * 2); ctx.fill();
  // Papers + inkwell on top
  ctx.fillStyle = '#e6d7ae';
  ctx.save(); ctx.translate(x + 86, y + 14); ctx.rotate(-0.06); ctx.fillRect(-52, -10, 104, 20); ctx.restore();
  ctx.fillStyle = '#1c2430'; rr(ctx, x + 168, y + 2, 22, 18, 3); ctx.fill();
  // Lamp
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 292, y + 24); ctx.lineTo(x + 292, y - 22); ctx.stroke();
  ctx.fillStyle = '#1f5c46';
  ctx.beginPath();
  ctx.moveTo(x + 258, y - 20); ctx.lineTo(x + 326, y - 20); ctx.lineTo(x + 308, y - 52); ctx.lineTo(x + 276, y - 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,214,130,${flicker})`;
  ctx.beginPath(); ctx.ellipse(x + 292, y - 19, 32, 6, 0, 0, Math.PI * 2); ctx.fill();
  // The safe, set into the desk's right side — lock 1, keypad and all.
  const sx = x + 196, sy = y + 58, sw = 116, sh = 118;
  ctx.fillStyle = '#232a31'; rr(ctx, sx, sy, sw, sh, 8); ctx.fill();
  ctx.strokeStyle = s.flags.safeOpen ? '#7fc98a' : '#4a5560'; ctx.lineWidth = 3;
  rr(ctx, sx + 6, sy + 6, sw - 12, sh - 12, 6); ctx.stroke();
  if (s.flags.safeOpen) {
    ctx.fillStyle = '#10151a'; rr(ctx, sx + 14, sy + 14, sw - 28, sh - 28, 5); ctx.fill();
    text(ctx, 'OPEN', sx + sw / 2, sy + sh / 2, { size: 17, color: '#7fc98a', align: 'center' });
  } else {
    ctx.fillStyle = '#39434d';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      rr(ctx, sx + 22 + c * 26, sy + 34 + r * 24, 19, 17, 3); ctx.fill();
    }
    ctx.fillStyle = '#0e1418'; rr(ctx, sx + 20, sy + 12, sw - 40, 16, 3); ctx.fill();
    text(ctx, s.keypad ? '●'.repeat(s.keypad.length) : '· · · ·', sx + sw / 2, sy + 21,
      { size: 13, color: '#9fe8b0', align: 'center', font: 'ui-monospace, monospace' });
  }
  text(ctx, 'SAFE', sx + sw / 2, sy + sh + 13, { size: 12, color: DIM, align: 'center' });
}

function drawCabinet(ctx, s) {
  const { x, y, w, h } = hotspotById('cabinet');
  ctx.fillStyle = '#33241a'; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = '#42301f'; rr(ctx, x + 12, y + 14, w - 24, h - 28, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 14); ctx.lineTo(x + w / 2, y + h - 14); ctx.stroke();
  for (const px of [x + 26, x + w - 26]) {
    ctx.strokeStyle = 'rgba(232,223,200,0.14)'; ctx.lineWidth = 2;
    ctx.strokeRect(px - 14, y + 34, 28, h - 90);
  }
  // Bottles / jars silhouettes behind glass at the top
  ctx.fillStyle = 'rgba(46,95,110,0.5)';
  ctx.fillRect(x + 30, y + 30, w - 60, 44);
  ctx.fillStyle = 'rgba(180,220,200,0.35)';
  [0.2, 0.42, 0.66, 0.84].forEach((f, i) => {
    rr(ctx, x + w * f - 9, y + 38 + (i % 2) * 6, 18, 32 - (i % 2) * 6, 5); ctx.fill();
  });
  if (s.flags.cabinetOpen) {
    ctx.fillStyle = 'rgba(255,214,130,0.16)';
    rr(ctx, x + 16, y + 84, w - 32, h - 110, 5); ctx.fill();
    text(ctx, 'OPEN', x + w / 2, y + 128, { size: 17, color: '#7fc98a', align: 'center' });
    drawItemIcon(ctx, 'ledger', x + w / 2 - 34, y + 168, 36);
    drawItemIcon(ctx, 'crank', x + w / 2 + 36, y + 168, 36);
  } else {
    // Chain + brass padlock — lock 2.
    ctx.strokeStyle = '#8b929c'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 104); ctx.quadraticCurveTo(x + w / 2, y + 138, x + w - 24, y + 104);
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 126, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = GOLD; rr(ctx, x + w / 2 - 24, y + 124, 48, 42, 7); ctx.fill();
    ctx.fillStyle = '#5d4310';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 142, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 3, y + 142, 6, 12);
    if (hasItem(s, 'brassKey')) drawItemIcon(ctx, 'brassKey', x + w - 34, y + 196, 34);
  }
  text(ctx, 'CABINET', x + w / 2, y + h + 14, { size: 12, color: DIM, align: 'center' });
}

function drawPlantAndVent(ctx, s) {
  const p = hotspotById('plant');
  ctx.fillStyle = '#6e3b32';
  ctx.beginPath();
  ctx.moveTo(p.x + 14, p.y + 104); ctx.lineTo(p.x + p.w - 14, p.y + 104);
  ctx.lineTo(p.x + p.w - 24, p.y + p.h); ctx.lineTo(p.x + 24, p.y + p.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#54302a'; ctx.fillRect(p.x + 8, p.y + 92, p.w - 16, 16);
  ctx.strokeStyle = '#2e6e46'; ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 74 + (i % 4) * 14;
    ctx.lineWidth = 5 - (i % 3);
    ctx.beginPath();
    ctx.moveTo(p.x + p.w / 2, p.y + 96);
    ctx.quadraticCurveTo(
      p.x + p.w / 2 + Math.cos(a) * len * 0.6, p.y + 96 + Math.sin(a) * len * 0.7,
      p.x + p.w / 2 + Math.cos(a) * len, p.y + 96 + Math.sin(a) * len + 26,
    );
    ctx.stroke();
  }
  const v = hotspotById('vent');
  ctx.fillStyle = '#20262c'; rr(ctx, v.x, v.y, v.w, v.h, 6); ctx.fill();
  if (s.flags.ventOpen) {
    ctx.fillStyle = '#07090c'; rr(ctx, v.x + 8, v.y + 8, v.w - 16, v.h - 16, 4); ctx.fill();
    if (!hasItem(s, 'tornNote')) drawItemIcon(ctx, 'tornNote', v.x + v.w / 2, v.y + v.h / 2, 38);
    else text(ctx, 'open vent', v.x + v.w / 2, v.y + v.h / 2, { size: 13, color: DIM, align: 'center' });
  } else {
    ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(v.x + 12, v.y + 18 + i * 16);
      ctx.lineTo(v.x + v.w - 12, v.y + 18 + i * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#c8ccd4';
    for (const [cx, cy] of [[12, 12], [v.w - 12, 12], [12, v.h - 12], [v.w - 12, v.h - 12]]) {
      ctx.beginPath(); ctx.arc(v.x + cx, v.y + cy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawRug(ctx, s) {
  const { x, y, w, h } = hotspotById('rug');
  ctx.fillStyle = '#5d2e3a';
  ctx.beginPath();
  ctx.moveTo(x + 26, y); ctx.lineTo(x + w - 26, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 9); ctx.lineTo(x + w - 48, y + 9); ctx.lineTo(x + w - 24, y + h - 9); ctx.lineTo(x + 24, y + h - 9);
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = 'rgba(217,164,65,0.5)';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(x + 80 + i * 46, y + h / 2);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();
  }
  if (s.flags.rugMoved) {
    // Turned-back corner where the screwdriver lay.
    ctx.fillStyle = '#7a4250';
    ctx.beginPath();
    ctx.moveTo(x + w - 26, y); ctx.lineTo(x + w - 118, y + 6); ctx.lineTo(x + w - 40, y + h - 8);
    ctx.closePath(); ctx.fill();
  }
}

function drawDoor(ctx, s, t) {
  const { x, y, w, h } = hotspotById('door');
  ctx.fillStyle = '#241a12'; rr(ctx, x - 12, y - 12, w + 24, h + 24, 96); ctx.fill();
  if (s.flags.doorOpen) {
    // Open: flooded lane, lamplight, freedom — light spills into the room.
    const spill = ctx.createLinearGradient(x, 0, x - 260, 0);
    spill.addColorStop(0, 'rgba(255,222,150,0.34)');
    spill.addColorStop(1, 'rgba(255,222,150,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x - 280, 664); ctx.lineTo(x + w, 664); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    const out = ctx.createLinearGradient(0, y, 0, y + h);
    out.addColorStop(0, '#2c4258');
    out.addColorStop(0.6, '#5d7d96');
    out.addColorStop(1, '#c9b98a');
    ctx.fillStyle = out; rr(ctx, x, y, w, h, 88); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,180,0.95)';
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + 120, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,235,245,0.55)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 30; i++) {
      const rx = x + ((i * 37) % w);
      const ry = y + ((i * 59 + t * 300) % h);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke();
    }
    // The swung door itself, edge-on at the left jamb.
    ctx.fillStyle = '#2e3a34';
    ctx.beginPath();
    ctx.moveTo(x, y + 30); ctx.lineTo(x - 44, y + 66); ctx.lineTo(x - 44, y + h - 8); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    text(ctx, 'OUT →', x + w / 2, y + h - 44, { size: 24, color: '#24303a', align: 'center' });
    return;
  }
  // Closed vault door: riveted steel, three-ring symbol dial — lock 3.
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#33413c');
  steel.addColorStop(1, '#1e2a26');
  ctx.fillStyle = steel; rr(ctx, x, y, w, h, 88); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.5)'; ctx.lineWidth = 3;
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 76); ctx.stroke();
  ctx.fillStyle = '#141d1a';
  for (let i = 0; i < 9; i++) {
    const ry = y + 52 + i * 46;
    ctx.beginPath(); ctx.arc(x + 26, ry, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 26, ry, 5, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'MOTHLIGHT VAULT', x + w / 2, y + 52, { size: 17, color: GOLD, align: 'center' });
  text(ctx, 'no handle on this side', x + w / 2, y + 78, { size: 13.5, color: DIM, align: 'center', weight: 500 });
  // Dial: three rings, current symbols at the top marker.
  const cx = x + w / 2, cy = y + 212;
  [86, 64, 42].forEach((r, ring) => {
    ctx.fillStyle = ring % 2 ? '#27352f' : '#2f4038';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      ctx.fillStyle = 'rgba(232,223,200,0.5)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 104); ctx.lineTo(cx + 9, cy - 104); ctx.lineTo(cx, cy - 88);
  ctx.closePath(); ctx.fill();
  dialSymbols(s).forEach((name, ring) => {
    const bx = cx - 70 + ring * 46;
    ctx.fillStyle = 'rgba(9,13,16,0.55)';
    ctx.beginPath(); ctx.arc(bx, cy + 112, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, cy + 112, 21, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, name, bx, cy + 112, 30, '#f4e3b2');
  });
  ctx.fillStyle = '#141d1a';
  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
  drawMoth(ctx, cx, cy + 2, 0.3, 0, true);
  // Crank socket + lever
  const sx = x + 40, sy = y + 356;
  ctx.fillStyle = '#141d1a'; rr(ctx, sx - 17, sy - 17, 34, 34, 6); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; rr(ctx, sx - 17, sy - 17, 34, 34, 6); ctx.stroke();
  if (s.flags.crankFitted) drawItemIcon(ctx, 'crank', sx, sy, 40);
  else text(ctx, '□', sx, sy, { size: 20, color: DIM, align: 'center' });
  text(ctx, s.flags.crankFitted ? 'crank fitted' : 'crank socket', sx + 8, sy + 34, { size: 12.5, color: DIM, align: 'center' });
  const lx = x + w - 52, ly = y + 356;
  ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx, ly + 34); ctx.lineTo(lx, ly - 30); ctx.stroke();
  ctx.fillStyle = '#b0402e';
  ctx.beginPath(); ctx.arc(lx, ly - 38, 13, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'lever', lx, ly + 52, { size: 12.5, color: DIM, align: 'center' });
  // Chains across the lower door until the dial is right.
  ctx.strokeStyle = 'rgba(160,168,178,0.75)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 18, y + h - 92); ctx.quadraticCurveTo(cx, y + h - 52, x + w - 18, y + h - 92); ctx.stroke();
}

function drawTopBar(ctx, s) {
  ctx.fillStyle = 'rgba(9,13,16,0.92)';
  ctx.fillRect(0, 0, W, 50);
  ctx.fillStyle = 'rgba(217,164,65,0.5)';
  ctx.fillRect(0, 50, W, 2);
  drawMoth(ctx, 34, 27, 0.34, 4, true);
  text(ctx, 'MOTHLIGHT VAULT', 62, 26, { size: 19, color: INK });
  text(ctx, objective(s), 258, 26, { size: 14.5, color: '#d8c9a0', weight: 500 });
  // Lock chips
  const open = locksOpen(s);
  LOCKS.forEach((lock, i) => {
    const x = 782 + i * 140;
    ctx.fillStyle = open[i] ? 'rgba(70,130,80,0.35)' : 'rgba(232,223,200,0.08)';
    rr(ctx, x, 9, 132, 32, 8); ctx.fill();
    ctx.strokeStyle = open[i] ? '#7fc98a' : 'rgba(232,223,200,0.25)';
    ctx.lineWidth = 1.6;
    rr(ctx, x, 9, 132, 32, 8); ctx.stroke();
    text(ctx, `${open[i] ? '✓' : '🔒'} ${lock.label}`, x + 66, 26,
      { size: 11.5, color: open[i] ? '#a8e0b2' : DIM, align: 'center', font: 'ui-monospace, monospace' });
  });
  text(ctx, s.muted ? '🔇' : '🔊', UI.mute.x + UI.mute.w / 2, 26, { size: 17, align: 'center' });
}

function drawInventory(ctx, s, t) {
  ctx.fillStyle = 'rgba(9,13,16,0.94)';
  ctx.fillRect(0, 664, W, 56);
  ctx.fillStyle = 'rgba(217,164,65,0.5)';
  ctx.fillRect(0, 664, W, 2);
  text(ctx, 'INVENTORY', 18, 684, { size: 12, color: DIM, font: 'ui-monospace, monospace' });
  text(ctx, `⏱ ${formatTime(s.time)}  🦋 pins ${s.pins}/${PIN_TOTAL}  notes ${s.notes.length}/${NOTE_TOTAL}`, 18, 704,
    { size: 12.5, color: DIM, weight: 500 });
  const slots = 10;
  for (let i = 0; i < slots; i++) {
    const x = 190 + i * 85;
    const item = s.inventory[i];
    ctx.fillStyle = item ? 'rgba(217,164,65,0.14)' : 'rgba(232,223,200,0.05)';
    rr(ctx, x, 670, 79, 44, 8); ctx.fill();
    ctx.strokeStyle = item ? 'rgba(217,164,65,0.65)' : 'rgba(232,223,200,0.16)';
    ctx.lineWidth = 1.6;
    rr(ctx, x, 670, 79, 44, 8); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + 20, 692, 30);
      const label = item === 'mothPin' ? `Moth pin ×${s.pins}` : ITEMS[item].label.replace('Screwdriver', 'Screw driver');
      wrap(ctx, label, x + 38, 684, 40, 14, { size: 11, color: INK });
    }
  }
  // Hint + journal buttons; the hint glows only once the room has stalled.
  const ready = hintReady(s);
  const pulse = ready ? 0.65 + Math.sin(t * 4) * 0.35 : 0;
  ctx.fillStyle = ready ? `rgba(217,164,65,${0.25 + pulse * 0.3})` : 'rgba(232,223,200,0.07)';
  rr(ctx, UI.hint.x, UI.hint.y, UI.hint.w, UI.hint.h, 9); ctx.fill();
  ctx.strokeStyle = ready ? GOLD : 'rgba(232,223,200,0.25)';
  ctx.lineWidth = ready ? 2.4 : 1.6;
  rr(ctx, UI.hint.x, UI.hint.y, UI.hint.w, UI.hint.h, 9); ctx.stroke();
  text(ctx, ready ? '💡 Hint?' : '💡 Hint (H)', UI.hint.x + UI.hint.w / 2, UI.hint.y + 23,
    { size: 15, color: ready ? '#f4e3b2' : DIM, align: 'center' });
  ctx.fillStyle = 'rgba(232,223,200,0.07)';
  rr(ctx, UI.journal.x, UI.journal.y, UI.journal.w, UI.journal.h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(232,223,200,0.25)'; ctx.lineWidth = 1.6;
  rr(ctx, UI.journal.x, UI.journal.y, UI.journal.w, UI.journal.h, 9); ctx.stroke();
  text(ctx, '📓 Journal (J)', UI.journal.x + UI.journal.w / 2, UI.journal.y + 23,
    { size: 15, color: INK, align: 'center' });
}

function drawMessage(ctx, s) {
  if (!s.message) return;
  ctx.font = '500 17px Georgia, serif';
  const w = Math.min(920, ctx.measureText(s.message).width + 44);
  const x = (W - w) / 2;
  ctx.fillStyle = 'rgba(9,13,16,0.88)';
  rr(ctx, x, 612, w, 42, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.55)'; ctx.lineWidth = 1.6;
  rr(ctx, x, 612, w, 42, 10); ctx.stroke();
  text(ctx, s.message, W / 2, 634, { size: 17, color: INK, align: 'center', weight: 500 });
}

function drawHover(ctx, s) {
  const id = s.hover ?? (s.focusIndex >= 0 ? HOTSPOTS[s.focusIndex].id : null);
  if (!id || s.panel) return;
  const h = hotspotById(id);
  if (!h) return;
  ctx.strokeStyle = 'rgba(244,227,178,0.9)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([8, 6]);
  rr(ctx, h.x - 5, h.y - 5, h.w + 10, h.h + 10, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(h.label).width + 26;
  const x = Math.max(8, Math.min(W - w - 8, h.x + h.w / 2 - w / 2));
  const y = Math.max(58, h.y - 40);
  ctx.fillStyle = 'rgba(9,13,16,0.92)';
  rr(ctx, x, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.6)'; ctx.lineWidth = 1.4;
  rr(ctx, x, y, w, 30, 8); ctx.stroke();
  text(ctx, h.label, x + w / 2, y + 16, { size: 15, color: '#f4e3b2', align: 'center' });
}

// HUD strip under the top bar: dawn countdown with a draining bar, the
// objective tracker checklist, pins/notes and the difficulty mode.
function drawHudStrip(ctx, s, t) {
  ctx.fillStyle = 'rgba(9,13,16,0.88)';
  ctx.fillRect(0, 52, W, 34);
  ctx.fillStyle = 'rgba(217,164,65,0.35)';
  ctx.fillRect(0, 86, W, 1.6);
  const left = dawnRemaining(s);
  const urgent = s.started && !s.dawnExpired && left <= 60;
  const dawnColor = s.dawnExpired ? '#e07a5f' : urgent && Math.sin(t * 6) > 0 ? '#ffb199' : '#f4e3b2';
  text(ctx, s.dawnExpired ? '☀ DAWN BROKE' : `🌅 DAWN ${formatTime(left)}`, 16, 70,
    { size: 15, color: dawnColor, font: 'ui-monospace, monospace' });
  // Draining dawn bar
  ctx.fillStyle = 'rgba(232,223,200,0.14)';
  rr(ctx, 168, 63, 150, 13, 6); ctx.fill();
  ctx.fillStyle = s.dawnExpired ? '#e07a5f' : '#d9a441';
  const fw = Math.max(0, 150 * dawnFraction(s));
  if (fw > 2) { rr(ctx, 168, 63, fw, 13, 6); ctx.fill(); }
  text(ctx, s.panel ? 'paused in close-up' : DIFFICULTIES[s.difficulty].label.toUpperCase(), 330, 70,
    { size: 12, color: DIM, font: 'ui-monospace, monospace' });
  // Objective tracker checklist
  let x = 478;
  for (const item of objectiveChecklist(s)) {
    const label = `${item.done ? '☑' : '☐'} ${item.label}`;
    ctx.font = '600 13.5px ui-monospace, monospace';
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = item.done ? 'rgba(70,130,80,0.32)' : 'rgba(232,223,200,0.07)';
    rr(ctx, x, 58, w, 23, 7); ctx.fill();
    text(ctx, label, x + w / 2, 70,
      { size: 13.5, color: item.done ? '#a8e0b2' : DIM, align: 'center', font: 'ui-monospace, monospace' });
    x += w + 8;
  }
  text(ctx, `🦋 ${s.pins}/${PIN_TOTAL}   📄 ${s.notes.length}/${NOTE_TOTAL}   hints ${s.hintsUsed}`, 1264, 70,
    { size: 13.5, color: INK, align: 'right', font: 'ui-monospace, monospace' });
}

// Living moths: five of them flutter the lamp and window light, wings
// beating — the room is a collection, and some of it is awake.
function drawFlyingMoths(ctx, t) {
  const anchors = [[362, 392], [490, 180], [700, 300], [880, 240], [250, 300]];
  anchors.forEach(([ax, ay], i) => {
    const x = ax + Math.sin(t * (0.7 + i * 0.13) + i * 2.1) * 46;
    const y = ay + Math.cos(t * (1.1 + i * 0.17) + i * 1.3) * 30;
    const flap = 0.72 + Math.abs(Math.sin(t * 14 + i * 2)) * 0.45;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flap, 1);
    ctx.translate(-x, -y);
    drawMoth(ctx, x, y, 0.34, 0, true);
    ctx.restore();
    ctx.fillStyle = 'rgba(244,227,178,0.25)';
    ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
  });
}

// Cover: title over the live room, difficulty select, begin. The room
// behind it is the real room — painting clue, locks, HUD and all.
function drawCover(ctx, s, t) {
  ctx.fillStyle = 'rgba(7,10,13,0.58)';
  ctx.fillRect(0, 50, W, 614);
  drawMoth(ctx, W / 2, 168, 1.15, 4, true);
  text(ctx, 'MOTHLIGHT VAULT', W / 2, 252, { size: 54, color: INK, align: 'center' });
  text(ctx, 'One room. Three locks. Dawn is coming for the collection — and you.', W / 2, 292,
    { size: 19, color: '#d8c9a0', align: 'center', weight: 500 });
  text(ctx, '3 chained locks · stopped-clock drawer · 6 hidden moth pins · 4 lore notes · 8 achievements · secret Mothkeeper ending',
    W / 2, 326, { size: 15.5, color: DIM, align: 'center', weight: 500 });
  text(ctx, 'CHOOSE YOUR NIGHT', W / 2, 362, { size: 14, color: GOLD, align: 'center', font: 'ui-monospace, monospace' });
  for (const card of UI.coverCards) {
    const mode = DIFFICULTIES[card.difficulty];
    const chosen = s.difficulty === card.difficulty;
    ctx.fillStyle = chosen ? 'rgba(217,164,65,0.24)' : 'rgba(15,26,26,0.92)';
    rr(ctx, card.x, card.y, card.w, card.h, 14); ctx.fill();
    ctx.strokeStyle = chosen ? GOLD : 'rgba(232,223,200,0.3)';
    ctx.lineWidth = chosen ? 3 : 1.8;
    rr(ctx, card.x, card.y, card.w, card.h, 14); ctx.stroke();
    text(ctx, `${chosen ? '◉' : '○'} ${mode.label}`, card.x + card.w / 2, card.y + 32,
      { size: 25, color: chosen ? '#f4e3b2' : INK, align: 'center' });
    wrap(ctx, mode.blurb, card.x + card.w / 2, card.y + 66, card.w - 36, 19,
      { size: 14.5, color: DIM, align: 'center', weight: 500 });
  }
  const b = UI.begin;
  const pulse = 0.85 + Math.sin(t * 3.4) * 0.15;
  ctx.fillStyle = `rgba(217,164,65,${0.32 * pulse})`;
  rr(ctx, b.x, b.y, b.w, b.h, 13); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6;
  rr(ctx, b.x, b.y, b.w, b.h, 13); ctx.stroke();
  text(ctx, '▶  Begin the escape', W / 2, b.y + b.h / 2 + 1, { size: 22, color: '#f4e3b2', align: 'center' });
  text(ctx, 'Keys 1 / 2 / 3 pick a night · Enter begins · click objects · H hint · J journal',
    W / 2, 632, { size: 14.5, color: DIM, align: 'center', weight: 500 });
}

function drawEscapeCard(ctx, s) {
  const g = grade(s);
  const keeper = s.ending === 'mothkeeper';
  ctx.fillStyle = 'rgba(7,10,13,0.62)';
  ctx.fillRect(0, 50, W, 614);
  const x = W / 2 - 430, y = 104, w = 860, h = 500;
  ctx.fillStyle = 'rgba(16,24,24,0.97)';
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = keeper ? '#b29cff' : GOLD; ctx.lineWidth = 2.8;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
  drawMoth(ctx, W / 2, y + 58, 0.95, 6, true);
  text(ctx, keeper ? 'MOTHKEEPER ENDING' : 'YOU ESCAPED THE MOTHLIGHT VAULT', W / 2, y + 122,
    { size: 30, color: keeper ? '#d9ccff' : INK, align: 'center' });
  text(ctx, keeper
    ? 'All six pins in hand, the vault names you keeper instead of specimen.'
    : 'Moths counted, padlock dropped, mural read by violet light.', W / 2, y + 152,
    { size: 16.5, color: DIM, align: 'center', weight: 500 });
  text(ctx, g.letter, x + 110, y + 262, { size: 104, color: GOLD, align: 'center' });
  text(ctx, 'GRADE', x + 110, y + 330, { size: 14, color: DIM, align: 'center', font: 'ui-monospace, monospace' });
  const lines = [
    `Mode               ${DIFFICULTIES[s.difficulty].label}`,
    `Time in the room   ${formatTime(s.time)}`,
    `Dawn remaining     ${s.dawnExpired ? 'broke' : formatTime(dawnRemaining(s))}`,
    `Hints / wrong      ${s.hintsUsed} / ${s.wrongCodes}`,
    `Moth pins          ${s.pins} / ${PIN_TOTAL}`,
    `Lore notes         ${s.notes.length} / ${NOTE_TOTAL}`,
    `Score              ${g.score} / 100`,
  ];
  lines.forEach((line, i) => {
    text(ctx, line, x + 208, y + 198 + i * 27,
      { size: 15.5, color: INK, font: 'ui-monospace, monospace', weight: 500 });
  });
  // Achievements: all eight, unlocked lit, the rest dimmed as a dare.
  const ax = x + 500;
  text(ctx, 'ACHIEVEMENTS', ax, y + 182, { size: 14, color: GOLD, font: 'ui-monospace, monospace' });
  achievements(s).forEach((a, i) => {
    const ay = y + 210 + i * 30;
    text(ctx, a.unlocked ? '🏆' : '·', ax + 4, ay, { size: 15, align: 'center' });
    text(ctx, a.label, ax + 28, ay,
      { size: 16, color: a.unlocked ? '#f4e3b2' : 'rgba(169,159,131,0.55)' });
  });
  const unlocked = achievements(s).filter((a) => a.unlocked).length;
  text(ctx, `${unlocked} / 8 unlocked`, ax, y + 210 + 8 * 30 + 6,
    { size: 14, color: DIM, font: 'ui-monospace, monospace' });
  text(ctx, 'Press R — or click — for a new room (new code, new mural, new clock time)', W / 2, y + h - 28,
    { size: 15.5, color: '#d8c9a0', align: 'center', weight: 500 });
}

export function render(ctx, s, t) {
  ctx.clearRect(0, 0, W, H);
  drawWallAndFloor(ctx, t);
  drawPainting(ctx, s);
  drawWindow(ctx, s, t);
  drawClock(ctx, s, t);
  drawMuralWall(ctx, s);
  drawBookshelf(ctx, s);
  drawDoor(ctx, s, t);
  drawCabinet(ctx, s);
  drawDeskAndSafe(ctx, s, t);
  drawPlantAndVent(ctx, s);
  drawRug(ctx, s);
  // Vignette: unease at the edges, attention in the middle.
  const vig = ctx.createRadialGradient(W / 2, 360, 320, W / 2, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 50, W, 614);
  drawFlyingMoths(ctx, t);
  drawTopBar(ctx, s);
  drawHudStrip(ctx, s, t);
  drawInventory(ctx, s, t);
  if (s.started && !s.panel && !s.flags.escaped) drawMessage(ctx, s);
  if (s.started) drawHover(ctx, s);
  if (!s.started) drawCover(ctx, s, t);
  if (s.flags.escaped) drawEscapeCard(ctx, s);
}
