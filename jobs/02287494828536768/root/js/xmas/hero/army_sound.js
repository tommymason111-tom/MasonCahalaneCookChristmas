// WHAT THE SQUAD SOUND LIKE (army.js), made up as it's played, no files: radios, a loudhailer, rifles, a net gun, a thump and a yell. No words in any of it: the loudhailer's a voice you can't quite make out, and what it said's written over it.
//   sound('shot' | 'stun' | 'net' | 'pop' | 'boom' | 'radio' | 'hail' | 'yell' | 'oof' | 'rip' | 'cut' | 'thud' | 'step' | 'tink' | 'shield' | 'charge' | 'drum' | 'zip' | 'whistle', where, how loud)
import { fxBus } from '../../audio.js'; import { baked } from './baked.js';
const rnd = (a, b) => a + Math.random() * (b - a); let busy = 0; const last = {};
const tone = (c, o, t, type, f0, f1, d, k, a = 0.01) => { const q = c.createOscillator(), g = c.createGain(); q.type = type; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + Math.min(a, d / 3)); g.gain.exponentialRampToValueAtTime(0.0008, t + d); q.connect(g); g.connect(o); q.start(t); q.stop(t + d + 0.02); };
const air = (c, N, o, t, type, f0, f1, d, k, q = 0.8, rise = 0.1) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = N; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + d * rise); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f); f.connect(g); g.connect(o); s.start(t, Math.random() * 0.4); s.stop(t + d + 0.02); };
// (a throat: a buzz through two of the shapes a mouth makes, sliding from one to the other)
const voice = (c, o, t, f, d, k, m0 = [640, 1190], m1 = [420, 900], drop = 0.8) => { const q = c.createOscillator(), g = c.createGain(); q.type = 'sawtooth'; q.frequency.setValueAtTime(f, t); q.frequency.linearRampToValueAtTime(f * 1.12, t + d * 0.25); q.frequency.exponentialRampToValueAtTime(f * drop, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + 0.02); g.gain.setValueAtTime(k, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + d); for (let i = 0; i < 2; i++) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 6; b.frequency.setValueAtTime(m0[i], t); b.frequency.linearRampToValueAtTime(m1[i], t + d); q.connect(b); b.connect(g); } g.connect(o); q.start(t); q.stop(t + d + 0.02); };
const MOUTH = [[300, 870], [530, 1840], [660, 1720], [730, 1090], [570, 840], [440, 1020]];
const MAKE = {
  shot: (c, N, o, t) => { air(c, N, o, t, 'lowpass', 5200, 380, 0.12, 1.2, 0.6, 0.01); tone(c, o, t, 'sine', 190, 52, 0.09, 0.8, 0.002); air(c, N, o, t + 0.03, 'bandpass', 900, 300, 0.3, 0.16, 0.7, 0.05); return 0.4; },
  stun: (c, N, o, t) => { tone(c, o, t, 'square', 1500, 240, 0.2, 0.09, 0.003); tone(c, o, t, 'sine', 700, 120, 0.22, 0.4, 0.003); air(c, N, o, t, 'highpass', 5000, 2600, 0.18, 0.25); return 0.3; },
  net: (c, N, o, t) => { tone(c, o, t, 'sine', 260, 60, 0.16, 0.9, 0.003); air(c, N, o, t, 'bandpass', 1600, 500, 0.5, 0.5, 0.8, 0.1); return 0.6; },
  tube: (c, N, o, t) => { tone(c, o, t, 'sine', 170, 330, 0.12, 1, 0.003); air(c, N, o, t, 'lowpass', 1600, 300, 0.16, 0.7, 0.6, 0.03); return 0.25; },
  pop: (c, N, o, t) => { tone(c, o, t, 'sine', 420, 90, 0.1, 0.6, 0.002); air(c, N, o, t, 'bandpass', 2600, 900, 0.12, 0.4); return 0.2; },
  boom: (c, N, o, t) => { tone(c, o, t, 'sine', 110, 24, 0.9, 1.5, 0.004); air(c, N, o, t, 'lowpass', 3800, 90, 1.1, 1.4, 0.6, 0.01); air(c, N, o, t + 0.1, 'lowpass', 700, 60, 1.5, 0.5, 0.6, 0.1); return 1.7; },
  // (a click, a bit of a hiss, a few words of nothing, and a beep)
  radio: (c, N, o, t) => { air(c, N, o, t, 'bandpass', 2300, 2300, 0.75, 0.16, 1.6, 0.03); let u = t + 0.09; for (let i = 0; i < 5; i++) { const d = rnd(0.06, 0.13); voice(c, o, u, rnd(150, 200), d, 0.24, MOUTH[Math.random() * 6 | 0].map(x => x * 1.35), MOUTH[Math.random() * 6 | 0].map(x => x * 1.35)); u += d + 0.02; } tone(c, o, u + 0.02, 'sine', 1180, 1180, 0.09, 0.14); return 1; },
  hail: (c, N, o, t) => { tone(c, o, t, 'sine', 900, 1500, 0.16, 0.06); let u = t + 0.16; for (let i = 0; i < 8; i++) { const d = rnd(0.1, 0.19), f = 138 + 14 * Math.sin(i * 1.7); voice(c, o, u, f, d, 0.62, MOUTH[(i * 5 + 1) % 6].map(x => x * 1.1), MOUTH[(i * 3 + 2) % 6].map(x => x * 1.1), i === 7 ? 0.7 : 0.94); u += d + 0.03; } air(c, N, o, t + 0.1, 'bandpass', 1500, 1500, u - t, 0.05, 2); return u - t + 0.2; },
  yell: (c, N, o, t) => { voice(c, o, t, rnd(230, 330), 0.42, 0.9, [760, 1250], [560, 960], 0.62); return 0.5; },
  oof: (c, N, o, t) => { voice(c, o, t, rnd(130, 175), 0.2, 0.8, [460, 900], [320, 720], 0.7); air(c, N, o, t, 'bandpass', 900, 400, 0.16, 0.25); return 0.3; },
  cheer: (c, N, o, t) => { for (let i = 0; i < 3; i++) voice(c, o, t + i * 0.05, rnd(150, 220), 0.45, 0.3, [560, 980], [720, 1180], 1.1); return 0.7; },
  // (a cabbage and a wet towel)
  cut: (c, N, o, t) => { air(c, N, o, t, 'highpass', 2600, 5200, 0.14, 0.45, 0.7, 0.05); air(c, N, o, t + 0.05, 'lowpass', 1700, 240, 0.22, 0.9, 2.2, 0.05); tone(c, o, t + 0.05, 'sine', 210, 70, 0.12, 0.5, 0.003); return 0.4; },
  rip: (c, N, o, t) => { for (let i = 0; i < 6; i++) air(c, N, o, t + i * 0.035, 'bandpass', rnd(900, 2200), rnd(400, 900), 0.06, 0.55, 2.5, 0.1); tone(c, o, t + 0.2, 'sine', 160, 48, 0.16, 0.8, 0.003); air(c, N, o, t + 0.2, 'lowpass', 1300, 160, 0.26, 0.8, 2, 0.03); return 0.5; },
  thud: (c, N, o, t) => { tone(c, o, t, 'sine', 118, 40, 0.16, 0.9, 0.003); air(c, N, o, t, 'lowpass', 900, 160, 0.14, 0.6, 0.6, 0.02); return 0.25; },
  creak: (c, N, o, t) => { air(c, N, o, t, 'bandpass', rnd(500, 900), rnd(900, 1500), 0.14, 0.4, 5, 0.4); return 0.2; },
  step: (c, N, o, t) => { tone(c, o, t, 'sine', 95, 45, 0.07, 0.35, 0.003); air(c, N, o, t, 'bandpass', 1400, 500, 0.07, 0.16, 1, 0.05); return 0.12; },
  tink: (c, N, o, t) => { tone(c, o, t, 'triangle', rnd(1900, 2600), 1500, 0.14, 0.22, 0.001); tone(c, o, t, 'triangle', rnd(3300, 4200), 2900, 0.08, 0.1, 0.001); return 0.2; },
  shield: (c, N, o, t) => { tone(c, o, t, 'sine', 165, 70, 0.2, 1, 0.002); tone(c, o, t, 'triangle', 410, 350, 0.22, 0.25, 0.002); air(c, N, o, t, 'bandpass', 1300, 500, 0.1, 0.5); return 0.3; },
  charge: (c, N, o, t) => { air(c, N, o, t, 'highpass', 3000, 2400, 0.03, 0.5, 0.6, 0.1); air(c, N, o, t + 0.09, 'highpass', 2200, 1900, 0.04, 0.6, 0.6, 0.1); tone(c, o, t + 0.09, 'triangle', 900, 700, 0.04, 0.2, 0.002); return 0.2; },
  swipe: (c, N, o, t) => { air(c, N, o, t, 'bandpass', 700, 2100, 0.24, 0.7, 0.9, 0.4); return 0.3; },
  zip: (c, N, o, t) => { air(c, N, o, t, 'bandpass', 900, 2600, 0.9, 0.35, 4, 0.5); return 1; },
  whistle: (c, N, o, t) => { for (const [a, d] of [[0, 0.16], [0.2, 0.16], [0.42, 0.6]]) { tone(c, o, t + a, 'sine', 2150, 2210, d, 0.16); tone(c, o, t + a, 'sine', 2290, 2260, d, 0.12); air(c, N, o, t + a, 'bandpass', 2300, 2300, d, 0.2, 8); } return 1.1; },
};
const step = baked(MAKE.step, 0.12);
export function sound(id, pos = null, k = 1, gap = 0.05) {
  const f = MAKE[id], B = fxBus(); if (typeof window !== 'undefined' && window.__sfxLog) window.__sfxLog.push('squad ' + id); if (!f || !B || busy > 9 || (pos && !(Math.abs(pos.x + pos.z + (pos.y || 0)) < 1e6))) return; const c = B.ctx, t = c.currentTime + 0.005; if (t - (last[id] ?? -9) < gap) return; last[id] = t;
  const g = c.createGain(); let p = null; g.gain.value = 0.7 * k; if (pos) { p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 3.5; p.rolloffFactor = 1; if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y || 0; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y || 0, pos.z); g.connect(p); p.connect(B.out); } else g.connect(B.out);
  busy++; const d = id === 'step' ? step(B, g, t) : f(c, B.noise, g, t); setTimeout(() => { busy--; try { g.disconnect(); if (p) p.disconnect(); } catch (e) { /* gone already */ } }, d * 1000 + 120); }
