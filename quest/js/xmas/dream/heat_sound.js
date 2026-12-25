// THE BIGGER TROUBLE'S SOUNDS, all made up as they're needed: the helicopter's blades (a chop that thumps the air when it's over you and is only a mutter a long way off), tyres going bang, cones and
// barriers knocked flying, a parachute opening, a splash. And for a car that's been through it (wreck.js): a bit of steam.
import { fxBus } from '../../audio.js';

const put = (p, x, y, z, t) => { if (p.positionX) { p.positionX.setTargetAtTime(x, t, 0.05); p.positionY.setTargetAtTime(y, t, 0.05); p.positionZ.setTargetAtTime(z, t, 0.05); } else p.setPosition(x, y, z); };
const panner = (c, ref, roll) => { const p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; return p; };

export class Blades {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx: c, out, noise } = B, p = panner(c, 20, 1.5), all = c.createGain(), n = c.createBufferSource(), f = c.createBiquadFilter(), chop = c.createGain(), l = c.createOscillator(), lg = c.createGain(), b = c.createOscillator(), bf = c.createBiquadFilter(), bg = c.createGain(), w = c.createOscillator(), w2 = c.createOscillator(), wg = c.createGain();
    all.gain.value = 0; all.connect(p); p.connect(out); n.buffer = noise; n.loop = true; n.playbackRate.value = 0.55; f.type = 'lowpass'; f.frequency.value = 640; f.Q.value = 0.7; chop.gain.value = 0.34; n.connect(f); f.connect(chop); chop.connect(all); l.type = 'sawtooth'; l.frequency.value = 13; lg.gain.value = 0.42; l.connect(lg); lg.connect(chop.gain);      // (the chop: thirteen blades a second go by)
    b.type = 'sawtooth'; b.frequency.value = 26; bf.type = 'lowpass'; bf.frequency.value = 130; bg.gain.value = 0.5; b.connect(bf); bf.connect(bg); bg.connect(all); w.type = 'triangle'; w.frequency.value = 1480; w2.type = 'sine'; w2.frequency.value = 2230; wg.gain.value = 0.020; w.connect(wg); w2.connect(wg); wg.connect(all); for (const q of [n, l, b, w, w2]) q.start(); this.on = { c, all, p, f, l, b, w, w2, n, bg }; this.d = null; this.pull = 0; }
  // sp: how fast they're turning (1: flying), k: how loud
  set(dt, x, y, z, h, sp = 1, k = 1) { const A = this.on; if (!A) return; const t = A.c.currentTime, d = Math.hypot(x - h.x, y - h.y, z - h.z); if (this.d != null && dt > 0) this.pull += (Math.max(-30, Math.min(30, (d - this.d) / dt)) - this.pull) * Math.min(1, dt * 4); this.d = d; const q = sp * 343 / (343 + this.pull * 1.5); put(A.p, x, y, z, t);
    A.l.frequency.setTargetAtTime(13 * q, t, 0.1); A.b.frequency.setTargetAtTime(26 * q, t, 0.1); A.w.frequency.setTargetAtTime(1480 * q, t, 0.15); A.w2.frequency.setTargetAtTime(2230 * q, t, 0.15); A.f.frequency.setTargetAtTime(Math.max(170, 1050 - d * 7), t, 0.2); const G = A.all.gain; G.cancelScheduledValues(t); G.setTargetAtTime(0.62 * k, t, 0.15); G.setTargetAtTime(0, t + 0.45, 0.15); }      // (nothing said for a moment, as when it's paused: it dies away)
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.c.currentTime; A.all.gain.cancelScheduledValues(t); A.all.gain.setTargetAtTime(0, t, 0.08); for (const o of [A.n, A.l, A.b, A.w, A.w2]) try { o.stop(t + 0.6); } catch (e) {} setTimeout(() => { try { A.p.disconnect(); } catch (e) {} }, 900); }
}

// ---- the short ones: what, where, how loud
const puff = (c, n, o, t, k, type, f0, f1, len, q = 0.8) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(k, t); g.gain.exponentialRampToValueAtTime(0.002, t + len); s.connect(f); f.connect(g); g.connect(o); s.start(t, Math.random() * 0.4); s.stop(t + len + 0.02); };
const note = (c, o, t, k, type, f0, f1, len) => { const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(k, t); g.gain.exponentialRampToValueAtTime(0.002, t + len); s.connect(g); g.connect(o); s.start(t); s.stop(t + len + 0.02); };
const MAKE = {
  bang(c, n, o, t, k) { puff(c, n, o, t, 1.0 * k, 'lowpass', 4200, 300, 0.16); note(c, o, t, 0.8 * k, 'triangle', 190, 55, 0.16); puff(c, n, o, t + 0.10, 0.30 * k, 'bandpass', 3400, 1500, 0.75, 2.5); return 0.95; },      // (and the hiss after it)
  flap(c, n, o, t, k) { puff(c, n, o, t, 0.42 * k, 'lowpass', 520, 170, 0.075); note(c, o, t, 0.26 * k, 'triangle', 96, 60, 0.07); return 0.12; },
  cone(c, n, o, t, k) { const f = 300 + Math.random() * 120; note(c, o, t, 0.5 * k, 'triangle', f, f * 0.55, 0.16); puff(c, n, o, t, 0.3 * k, 'bandpass', 900, 400, 0.08); return 0.2; },
  clatter(c, n, o, t, k) { for (let i = 0; i < 4; i++) { const a = t + i * (0.05 + Math.random() * 0.07), q = k * (1 - i * 0.2); note(c, o, a, 0.14 * q, 'square', 620 + Math.random() * 900, 420, 0.09); puff(c, n, o, a, 0.4 * q, 'bandpass', 2300, 900, 0.09, 1.4); } return 0.6; },
  fwump(c, n, o, t, k) { puff(c, n, o, t, 0.9 * k, 'lowpass', 260, 1500, 0.30); note(c, o, t + 0.05, 0.6 * k, 'sine', 120, 46, 0.32); return 0.5; },
  hiss(c, n, o, t, k) { puff(c, n, o, t, 0.5 * k, 'highpass', 2600, 5200, 1.3, 0.6); return 1.4; },
  splash(c, n, o, t, k) { puff(c, n, o, t, 0.9 * k, 'bandpass', 700, 2600, 0.5, 0.6); puff(c, n, o, t + 0.22, 0.6 * k, 'bandpass', 2400, 700, 1.0, 0.6); return 1.4; },
};
let busy = 0;
export function noise(kind, p, k = 1, ref = 5) { const B = fxBus(); if (!B || busy > 7) return; const { ctx, out } = B, o = panner(ctx, ref, 1); if (o.positionX) { o.positionX.value = p.x; o.positionY.value = p.y || 0; o.positionZ.value = p.z; } else o.setPosition(p.x, p.y || 0, p.z); o.connect(out); busy++; const long = MAKE[kind](ctx, B.noise, o, ctx.currentTime, Math.min(1.3, k)); setTimeout(() => { busy--; try { o.disconnect(); } catch (e) {} }, long * 1000 + 150); }
