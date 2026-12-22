// Mothlight Vault — entry point. Wires the canvas, the room state,
// input, synthesized sound and the render loop. No network, no library:
// open game/index.html in desktop Chrome and play.
// Controls: cover difficulty select (click or 1/2/3, Enter begins) ·
// click objects · Esc step back · H hint · J journal · M mute ·
// Tab + Enter keyboard route · digits on the keypad · 1/2/3 turn dial rings.
// The dawn countdown pauses inside close-up panels.

import { H, W } from './config.js';
import { initAudio, playCue, setMuted } from './audio.js';
import { handleClick, handleKey, hotspotAt } from './input.js';
import { drawPanel } from './panels.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createGame, objective, tick } from './state.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number(params.get('seed'));
let seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 7;
let state = shot ? stageShot(shot, seed) : createGame(seed);

const hooks = {
  newRoom() {
    seed = Math.floor(Math.random() * 900000) + 10;
    state = createGame(seed, state.difficulty);
    announce();
  },
  toggleMute() {
    state.muted = !state.muted;
    setMuted(state.muted);
  },
};

function announce() {
  status.textContent = `${objective(state)} ${state.message}`;
}

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  canvas.style.margin = `${Math.max(0, (innerHeight - H * scale) / 2)}px auto`;
}
addEventListener('resize', resize);
resize();

function toRoom(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  if (state.panel) { canvas.style.cursor = 'default'; return; }
  const hotspot = hotspotAt(toRoom(event));
  state.hover = hotspot ? hotspot.id : null;
  if (hotspot) state.focusIndex = -1;
  canvas.style.cursor = hotspot ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  initAudio();
  const before = state.message;
  handleClick(state, toRoom(event), hooks);
  for (const cue of state.events.splice(0)) playCue(cue);
  if (state.message !== before) announce();
});

addEventListener('keydown', (event) => {
  if (['Tab', ' ', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
  }
  initAudio();
  const before = state.message;
  handleKey(state, event.key, hooks);
  for (const cue of state.events.splice(0)) playCue(cue);
  if (state.message !== before) announce();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) tick(state, dt);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  render(ctx, state, now / 1000);
  drawPanel(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
