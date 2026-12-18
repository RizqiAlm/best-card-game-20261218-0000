// WebAudio sound, synthesised live: plucked strings for cards, a low drum
// for the rival, chimes for lanterns. No audio files, no network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureContext();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, seconds, type, gain, slideTo) {
  if (muted || !ensureContext()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

function noise(seconds, gain, lowpass) {
  if (muted || !ensureContext()) return;
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(t);
}

// A pentatonic ladder so chained cards climb like a festival tune.
const LADDER = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export const sfx = {
  draw() { noise(0.12, 0.05, 2400); },
  select() { tone(660, 0.07, 'triangle', 0.05); },
  play(chain) { tone(LADDER[Math.min(chain, LADDER.length - 1)], 0.28, 'triangle', 0.12); noise(0.08, 0.04, 3000); },
  hit() { noise(0.18, 0.16, 900); tone(150, 0.2, 'sine', 0.14, 70); },
  blocked() { tone(1180, 0.14, 'square', 0.035); tone(880, 0.18, 'triangle', 0.06); },
  burn() { noise(0.35, 0.08, 1600); },
  poison() { tone(320, 0.3, 'sine', 0.07, 180); },
  heal() { tone(523.25, 0.3, 'sine', 0.08); setTimeout(() => tone(783.99, 0.35, 'sine', 0.08), 110); },
  burst() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 80));
    noise(0.4, 0.06, 4000);
  },
  rivalTurn() { tone(98, 0.4, 'sine', 0.16, 65); noise(0.2, 0.06, 500); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.05, 130); noise(0.15, 0.1, 800); },
  victory() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      setTimeout(() => tone(f, 0.55, 'triangle', 0.13), i * 140));
  },
  defeat() {
    [392, 329.63, 261.63, 196].forEach((f, i) =>
      setTimeout(() => tone(f, 0.6, 'sine', 0.11), i * 220));
  },
};
