// Synthesized sound, no audio files: rain on glass, a lamp's hum, and
// every click, tick, buzz and bolt the room makes. Starts on the first
// interaction (browser rules), M mutes. Weight matters: locks clunk,
// the keypad beeps, a wrong code buzzes flat.

let ctx = null;
let master = null;
let muted = false;
let rainGain = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startRain();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.12, freq = 900, q = 0.7, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// Rain: looped filtered noise, quiet enough to think over.
function startRain() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28; // brown-ish, softer than white
    data[i] = last * 0.9;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.055;
  src.connect(filter).connect(rainGain).connect(master);
  src.start();
  // A distant piano note now and then, like someone else's evening.
  const notes = [220, 261.63, 329.63, 392, 196];
  setInterval(() => {
    if (!muted && Math.random() < 0.55) {
      tone(notes[Math.floor(Math.random() * notes.length)], 2.4, { gain: 0.028 });
    }
  }, 7000);
}

export function playCue(cue) {
  if (!ctx) return;
  switch (cue) {
    case 'click': noise(0.05, { gain: 0.08, freq: 2400 }); tone(620, 0.05, { gain: 0.05 }); break;
    case 'beep': tone(880, 0.09, { type: 'square', gain: 0.045 }); break;
    case 'buzz': tone(140, 0.34, { type: 'sawtooth', gain: 0.09, slide: -40 }); break;
    case 'locked': noise(0.09, { gain: 0.14, freq: 500 }); tone(180, 0.12, { gain: 0.08, slide: -60 }); break;
    case 'tick': noise(0.04, { gain: 0.11, freq: 1800 }); tone(340, 0.05, { type: 'triangle', gain: 0.07 }); break;
    case 'clunk': noise(0.16, { gain: 0.2, freq: 320 }); tone(96, 0.22, { gain: 0.16, slide: -30 }); break;
    case 'unscrew': [0, 1, 2, 3].forEach((i) => noise(0.06, { gain: 0.07, freq: 2600, delay: i * 0.11 })); break;
    case 'page': noise(0.22, { gain: 0.06, freq: 3200, q: 0.4 }); break;
    case 'pickup': tone(659, 0.14, { gain: 0.1 }); tone(988, 0.2, { gain: 0.09, delay: 0.09 }); break;
    case 'pin': tone(1318, 0.16, { gain: 0.08 }); tone(1760, 0.24, { gain: 0.07, delay: 0.1 }); break;
    case 'hint': tone(523, 0.18, { gain: 0.07 }); tone(784, 0.22, { gain: 0.06, delay: 0.12 }); break;
    case 'reveal': tone(440, 0.7, { gain: 0.06, slide: 440 }); tone(1320, 0.9, { gain: 0.04, delay: 0.15 }); break;
    case 'unlock':
      noise(0.12, { gain: 0.16, freq: 700 });
      tone(392, 0.18, { gain: 0.1, delay: 0.08 });
      tone(587, 0.26, { gain: 0.1, delay: 0.2 });
      break;
    case 'door':
      noise(0.9, { gain: 0.1, freq: 240, q: 0.5 });
      tone(73, 1.1, { type: 'triangle', gain: 0.16, slide: 24 });
      [262, 330, 392, 523].forEach((f, i) => tone(f, 0.9, { gain: 0.07, delay: 0.35 + i * 0.16 }));
      break;
    case 'chime':
      [784, 988, 1175].forEach((f, i) => tone(f, 0.8, { gain: 0.08, delay: i * 0.14 }));
      noise(0.14, { gain: 0.1, freq: 900, delay: 0.4 });
      break;
    case 'dawn': tone(196, 1.4, { type: 'triangle', gain: 0.1, slide: 98 }); break;
    case 'escape':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, { gain: 0.09, delay: i * 0.18 }));
      break;
    default: break;
  }
}
