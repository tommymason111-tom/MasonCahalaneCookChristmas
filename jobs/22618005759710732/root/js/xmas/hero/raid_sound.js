// WHAT THE BAD ROBOTS SOUND LIKE (raid.js), and hitting one: made up as they're played, no files, out through the game's own effects and from where they are.
//   din('drop' | 'land' | 'spot' | 'step' | 'wind' | 'swipe' | 'charge' | 'bolt' | 'fizz' | 'tang' | 'clank' | 'wreck' | 'cut' | 'jeer' | 'growl' | 'hurt' | 'spent' | 'back' | 'win' | 'soak' | 'die', where, how loud)
import { fxBus } from '../../audio.js'; import { inTurn } from './noise.js';
const rnd = (a, b) => a + Math.random() * (b - a); let busy = 0; const last = {};
const tone = (c, o, t, type, f0, f1, d, k, a = 0.01) => { const q = c.createOscillator(), g = c.createGain(); q.type = type; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + Math.min(a, d / 3)); g.gain.exponentialRampToValueAtTime(0.0008, t + d); q.connect(g); g.connect(o); q.start(t); q.stop(t + d + 0.02); };
const air = (c, N, o, t, type, f0, f1, d, k, q = 0.8, rise = 0.1) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = N; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + d * rise); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f); f.connect(g); g.connect(o); s.start(t, Math.random() * 0.4); s.stop(t + d + 0.02); };
// (struck metal: notes that don't belong together, dying away at different speeds)
const metal = (c, o, t, f, d, k) => { for (const [r, a, l] of [[1, 1, 1], [2.32, 0.6, 0.7], [3.87, 0.4, 0.5], [5.61, 0.22, 0.34]]) tone(c, o, t, 'triangle', f * r * 1.01, f * r, d * l, k * a, 0.002); };
const MAKE = {
  drop: (c, N, o, t) => { tone(c, o, t, 'sine', 1250, 240, 1.3, 0.22, 0.2); air(c, N, o, t, 'bandpass', 2600, 500, 1.3, 0.5, 1, 0.7); return 1.4; },
  land: (c, N, o, t) => { tone(c, o, t, 'sine', 88, 26, 0.7, 1.2); air(c, N, o, t, 'lowpass', 1100, 90, 0.7, 0.9, 0.6, 0.02); metal(c, o, t + 0.02, 132, 0.5, 0.22); return 0.9; },
  spot: (c, N, o, t) => { for (const [at, f] of [[0, 150], [0.17, 226]]) { tone(c, o, t + at, 'sawtooth', f, f * 1.03, 0.16, 0.20); tone(c, o, t + at, 'square', f * 2.01, f * 2, 0.14, 0.06); } return 0.5; },
  step: (c, N, o, t) => { tone(c, o, t, 'sine', 92, 40, 0.12, 0.5); metal(c, o, t, 210 + rnd(-20, 20), 0.09, 0.05); air(c, N, o, t + 0.05, 'bandpass', 900, 1500, 0.13, 0.07, 3); return 0.25; },
  wind: (c, N, o, t) => { tone(c, o, t, 'sawtooth', 70, 320, 0.8, 0.13, 0.3); tone(c, o, t, 'square', 141, 644, 0.8, 0.05, 0.3); air(c, N, o, t, 'bandpass', 400, 2200, 0.8, 0.12, 2, 0.8); return 0.9; },
  swipe: (c, N, o, t) => { air(c, N, o, t, 'bandpass', 500, 1700, 0.28, 0.8, 0.9, 0.4); return 0.35; },
  charge: (c, N, o, t) => { tone(c, o, t, 'sine', 220, 880, 0.9, 0.16, 0.5); tone(c, o, t, 'triangle', 223, 894, 0.9, 0.12, 0.5); return 1; },
  bolt: (c, N, o, t) => { tone(c, o, t, 'sawtooth', 620, 90, 0.26, 0.20, 0.004); tone(c, o, t, 'sine', 300, 60, 0.3, 0.45, 0.004); return 0.4; },
  fizz: (c, N, o, t) => { air(c, N, o, t, 'highpass', 5200, 2200, 0.22, 0.28, 0.6, 0.04); return 0.3; },
  tang: (c, N, o, t) => { metal(c, o, t, 420, 0.4, 0.22); tone(c, o, t, 'sine', 140, 60, 0.12, 0.6); return 0.5; },
  clank: (c, N, o, t) => { metal(c, o, t, 176 + rnd(-16, 16), 0.42, 0.3); tone(c, o, t, 'sine', 120, 42, 0.18, 0.9, 0.003); air(c, N, o, t, 'highpass', 1800, 900, 0.07, 0.6, 0.6, 0.02); return 0.55; },
  wreck: (c, N, o, t) => { tone(c, o, t, 'sine', 96, 28, 0.55, 1.1, 0.003); air(c, N, o, t, 'lowpass', 4200, 200, 0.4, 1, 0.6, 0.01); metal(c, o, t, 150, 0.6, 0.3); for (let i = 0; i < 7; i++) metal(c, o, t + 0.12 + i * 0.09 + rnd(0, 0.05), rnd(260, 760), 0.13, 0.12 * (1 - i / 9)); return 1.1; },
  cut: (c, N, o, t) => { air(c, N, o, t, 'highpass', 3000, 7000, 0.35, 0.5, 0.7, 0.05); tone(c, o, t, 'sawtooth', 900, 2600, 0.12, 0.08); metal(c, o, t + 0.22, 330, 0.3, 0.14); return 0.6; },
  creak: (c, N, o, t) => { const f = rnd(150, 330); tone(c, o, t, 'sawtooth', f, f * rnd(1.15, 1.5), 0.16, 0.13, 0.04); air(c, N, o, t, 'bandpass', f * 5, f * 7, 0.15, 0.2, 5, 0.4); return 0.25; },
  jeer: (c, N, o, t) => { for (let i = 0; i < 4; i++) { const f = 210 - i * 22; tone(c, o, t + i * 0.17, 'square', f, f * 0.82, 0.12, 0.13); tone(c, o, t + i * 0.17, 'sawtooth', f * 1.5, f * 1.2, 0.12, 0.06); } return 0.8; },
  growl: (c, N, o, t) => { tone(c, o, t, 'sawtooth', 62, 96, 0.5, 0.3, 0.08); tone(c, o, t, 'square', 93, 141, 0.5, 0.12, 0.08); tone(c, o, t + 0.12, 'sine', 880, 1320, 0.14, 0.12); tone(c, o, t + 0.3, 'sine', 880, 1320, 0.14, 0.12); return 0.6; },
  hurt: (c, N, o, t) => { tone(c, o, t, 'sine', 130, 44, 0.24, 0.9, 0.003); air(c, N, o, t, 'bandpass', 3200, 900, 0.3, 0.35, 0.8, 0.02); return 0.4; },
  spent: (c, N, o, t) => { tone(c, o, t, 'triangle', 420, 70, 1.3, 0.34); tone(c, o, t, 'sawtooth', 210, 36, 1.3, 0.08); return 1.4; },
  back: (c, N, o, t) => { tone(c, o, t, 'triangle', 98, 392, 0.7, 0.3, 0.3); for (const f of [196, 294, 392]) tone(c, o, t + 0.45, 'triangle', f, f, 0.8, 0.12); air(c, N, o, t + 0.4, 'bandpass', 300, 2400, 0.5, 0.5); return 1.3; },
  win: (c, N, o, t) => { [196, 247, 294, 392].forEach((f, i) => { tone(c, o, t + i * 0.1, 'triangle', f, f, 0.5, 0.17); tone(c, o, t + i * 0.1, 'sawtooth', f, f, 0.3, 0.035); }); return 1; },
  soak: (c, N, o, t) => { tone(c, o, t, 'sine', 330, 660, 0.3, 0.3); tone(c, o, t, 'triangle', 495, 990, 0.3, 0.12); return 0.4; },
  die: (c, N, o, t) => { tone(c, o, t, 'square', 260, 40, 0.8, 0.10); tone(c, o, t, 'sine', 520, 52, 0.9, 0.18); return 1; },
};
export function din(id, pos = null, k = 1, gap = 0.05) {
  const f = MAKE[id], B = fxBus(); if (typeof window !== 'undefined' && window.__sfxLog) window.__sfxLog.push('robots ' + id); if (!f || !B || busy > 9) return; const c = B.ctx, now = c.currentTime; if (now - (last[id] ?? -9) < gap) return; last[id] = now; busy++; const at = pos && { x: pos.x, y: pos.y, z: pos.z }; inTurn(() => make(f, B, at, k), () => busy--); }
function make(f, B, pos, k) {
  const c = B.ctx, t = c.currentTime + 0.005, g = c.createGain(); let p = null; g.gain.value = 0.7 * k; if (pos) { p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 3.5; p.rolloffFactor = 1; if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y || 0; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y || 0, pos.z); g.connect(p); p.connect(B.out); } else g.connect(B.out);
  const d = f(c, B.noise, g, t); setTimeout(() => { busy--; try { g.disconnect(); if (p) p.disconnect(); } catch (e) { /* gone already */ } }, d * 1000 + 120); }
