// audio.js — every sound is synthesised with WebAudio; no audio files.
// A soft gallery ambience of plucked notes under the action, rising chimes
// for finds (higher with each combo step), a dull thud for mistakes.

let ctx = null;
let master = null;
let ambienceTimer = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.2, delay = 0, slideTo = null } = {}) {
  if (!ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.18, gain = 0.12, delay = 0, freq = 900 } = {}) {
  if (!ensureContext()) return;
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
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
}

// Pentatonic ladder: each consecutive find climbs one rung.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

export const sfx = {
  unlock() { ensureContext(); },
  click() { tone(740, { type: 'triangle', dur: 0.07, gain: 0.08 }); },
  found(comboStep) {
    const base = LADDER[Math.min(comboStep, LADDER.length - 1)];
    tone(base, { type: 'sine', dur: 0.34, gain: 0.22 });
    tone(base * 2, { type: 'sine', dur: 0.28, gain: 0.1, delay: 0.03 });
    tone(base * 1.5, { type: 'triangle', dur: 0.3, gain: 0.12, delay: 0.07 });
    noiseBurst({ dur: 0.12, gain: 0.05, freq: 3200 });
    if (comboStep >= 4) {
      // A little sparkle arpeggio once a streak is properly rolling.
      [2, 2.5, 3].forEach((mult, i) =>
        tone(base * mult, { type: 'sine', dur: 0.32, gain: 0.07, delay: 0.1 + i * 0.06 }));
    }
  },
  wrong() {
    tone(160, { type: 'square', dur: 0.2, gain: 0.07, slideTo: 95 });
    noiseBurst({ dur: 0.16, gain: 0.1, freq: 320 });
  },
  hint() {
    tone(987.77, { type: 'sine', dur: 0.4, gain: 0.14 });
    tone(1318.5, { type: 'sine', dur: 0.45, gain: 0.12, delay: 0.12 });
    tone(1568, { type: 'sine', dur: 0.5, gain: 0.1, delay: 0.24 });
  },
  tick() { tone(1180, { type: 'square', dur: 0.045, gain: 0.045 }); },
  heartbeat() {
    tone(58, { type: 'sine', dur: 0.16, gain: 0.34, slideTo: 44 });
    tone(54, { type: 'sine', dur: 0.14, gain: 0.26, delay: 0.17, slideTo: 42 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.55, gain: 0.18, delay: i * 0.11 }));
    noiseBurst({ dur: 0.5, gain: 0.04, freq: 5200, delay: 0.3 });
  },
  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.5, gain: 0.15, delay: i * 0.17 }));
  },
  unlockScene() {
    tone(783.99, { type: 'sine', dur: 0.3, gain: 0.14 });
    tone(1174.7, { type: 'sine', dur: 0.42, gain: 0.14, delay: 0.1 });
  },
};

// Gentle plucked ambience while a scene is open; stops in menus.
const AMBIENCE_NOTES = [261.63, 329.63, 392, 493.88, 587.33, 392, 329.63, 440];
export function startAmbience() {
  if (!ensureContext() || ambienceTimer) return;
  let step = 0;
  const pluck = () => {
    const f = AMBIENCE_NOTES[step % AMBIENCE_NOTES.length];
    tone(f, { type: 'triangle', dur: 1.6, gain: 0.035 });
    tone(f * 2, { type: 'sine', dur: 1.1, gain: 0.012, delay: 0.02 });
    step++;
  };
  pluck();
  ambienceTimer = setInterval(pluck, 2400);
}

export function stopAmbience() {
  if (ambienceTimer) clearInterval(ambienceTimer);
  ambienceTimer = null;
}
