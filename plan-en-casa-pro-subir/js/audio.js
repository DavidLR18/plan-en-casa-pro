// Synthesised sound design (Web Audio) and a spoken coach (speech synthesis). No audio files.
import { S } from './store.js';

let ctx = null, master = null, wet = null;

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  master = ctx.createGain();
  master.connect(comp); comp.connect(ctx.destination);
  // Small synthetic room: a decaying noise impulse through a convolver.
  const len = ctx.sampleRate * 1.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  wet = ctx.createGain(); wet.gain.value = 0.22;
  wet.connect(conv); conv.connect(master);
  return true;
}
export const unlock = () => init();

function out(dry = 1, rev = 1) {
  const g = ctx.createGain(); g.gain.value = dry;
  g.connect(master);
  if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(wet); }
  return g;
}

function tone({ f, t = 0, d = 0.25, type = 'sine', v = 0.3, a = 0.005, f2 = null, rev = 1, detune = 0 }) {
  const t0 = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); o.detune.value = detune;
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(v, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g); g.connect(out(1, rev));
  o.start(t0); o.stop(t0 + d + 0.05);
}

function noise({ t = 0, d = 0.06, v = 0.2, hp = 2000, rev = 0 }) {
  const t0 = ctx.currentTime + t, len = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, len, ctx.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = ctx.createGain(); g.gain.value = v;
  s.connect(f); f.connect(g); g.connect(out(1, rev)); s.start(t0);
}

// FM bell for the end of a rest.
function bell(f, t = 0, v = 0.28, d = 1.8) {
  const t0 = ctx.currentTime + t, car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  car.frequency.value = f; mod.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 2.2, t0); mg.gain.exponentialRampToValueAtTime(1, t0 + d);
  mod.connect(mg); mg.connect(car.frequency);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  car.connect(g); g.connect(out(1, 1.2));
  car.start(t0); mod.start(t0); car.stop(t0 + d + 0.1); mod.stop(t0 + d + 0.1);
}

const SOUNDS = {
  tap: () => { noise({ d: 0.025, v: 0.12, hp: 3500 }); tone({ f: 1400, d: 0.04, v: 0.06, rev: 0 }); },
  toggle: () => tone({ f: 880, f2: 1320, d: 0.08, type: 'triangle', v: 0.12, rev: 0.3 }),
  set: () => { tone({ f: 523, d: 0.18, type: 'triangle', v: 0.22 }); tone({ f: 784, t: 0.07, d: 0.28, type: 'triangle', v: 0.22 }); tone({ f: 1568, t: 0.07, d: 0.35, v: 0.05 }); noise({ d: 0.05, v: 0.08, hp: 5000, rev: 0.6 }); },
  tick: () => { tone({ f: 1050, d: 0.05, type: 'square', v: 0.06, rev: 0 }); noise({ d: 0.02, v: 0.06, hp: 4000 }); },
  go: () => { tone({ f: 660, d: 0.12, type: 'square', v: 0.08 }); tone({ f: 990, t: 0.1, d: 0.3, type: 'square', v: 0.1 }); },
  restEnd: () => { bell(523.25); bell(783.99, 0.12, 0.18); },
  xp: () => { [1320, 1760, 2093].forEach((f, i) => tone({ f, t: i * 0.04, d: 0.12, v: 0.05, rev: 0.6 })); },
  pr: () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone({ f, t: i * 0.11, d: 0.5, type: 'sawtooth', v: 0.07 }); tone({ f: f * 2, t: i * 0.11, d: 0.4, v: 0.04 }); });
    [523.25, 659.25, 783.99, 1046.5].forEach(f => tone({ f, t: 0.5, d: 1.4, type: 'triangle', v: 0.08 }));
    noise({ t: 0.48, d: 0.4, v: 0.08, hp: 6000, rev: 1 });
  },
  levelUp: () => {
    tone({ f: 220, f2: 880, d: 0.6, type: 'sawtooth', v: 0.06 });
    [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => tone({ f, t: 0.5 + i * 0.07, d: 1.2, type: 'triangle', v: 0.09 }));
    [2637, 3136, 3951].forEach((f, i) => tone({ f, t: 0.6 + i * 0.09, d: 0.3, v: 0.03 }));
  },
  done: () => { [392, 493.88, 587.33, 783.99].forEach((f, i) => tone({ f, t: i * 0.06, d: 1.8, type: 'triangle', v: 0.09 })); bell(1567.98, 0.3, 0.06, 1.4); },
  error: () => tone({ f: 220, f2: 160, d: 0.18, type: 'square', v: 0.06, rev: 0 })
};

export function sfx(name) {
  if (!S.settings.sound || !init()) return;
  master.gain.value = S.settings.volume;
  try { SOUNDS[name] && SOUNDS[name](); } catch (e) { /* audio glitch: never block the UI */ }
}

export function buzz(pattern) {
  if (!S.settings.haptics) return;
  try { navigator.vibrate && navigator.vibrate(pattern); } catch (e) { /* not supported */ }
}

// ── voice coach ──
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  return vs.find(v => /es-(MX|US|419|CO)/i.test(v.lang)) || vs.find(v => /es-ES/i.test(v.lang)) || vs[0] || null;
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };

export function say(text, { interrupt = true } = {}) {
  if (!S.settings.voice || !('speechSynthesis' in window)) return;
  try {
    if (interrupt) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    voice = voice || pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : 'es-ES'; u.rate = 1.04; u.pitch = 0.95; u.volume = Math.min(1, S.settings.volume + 0.2);
    speechSynthesis.speak(u);
  } catch (e) { /* speech not available */ }
}
export const hush = () => { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } };
