// THE POLICE'S SOUNDS (the dream), all made up as they're needed: their sirens (a wail, a yelp, the old nee-naw), each where its car is, higher coming
// towards you and lower going away; their engines; a crunch, a screech of tyres, a door, and the boing of a ray gun's ripple.
import { fxBus } from '../../audio.js';

const at = (p, x, y, z, t) => { if (p.positionX) { p.positionX.setTargetAtTime(x, t, 0.04); p.positionY.setTargetAtTime(y, t, 0.04); p.positionZ.setTargetAtTime(z, t, 0.04); } else p.setPosition(x, y, z); };
const panner = (ctx, ref, roll) => { const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; return p; };
// (what each kind does: the note it sits on, how far it swings either side, how often, and whether it slides or jumps)
const KINDS = { wail: [980, 420, 0.23, 'triangle'], yelp: [1040, 400, 2.9, 'triangle'], neenaw: [512, 72, 0.95, 'square'] };

// one car's: its siren and its engine, off one place
export class CarSound {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out } = B, o = ctx.createOscillator(), o2 = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain(), e = ctx.createOscillator(), ef = ctx.createBiquadFilter(), eg = ctx.createGain(), p = panner(ctx, 7, 1.15);
    o.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 7; f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.55; g.gain.value = 0; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); o.connect(f); o2.connect(f); f.connect(g); g.connect(p);
    e.type = 'sawtooth'; e.frequency.value = 42; ef.type = 'lowpass'; ef.frequency.value = 260; eg.gain.value = 0; e.connect(ef); ef.connect(eg); eg.connect(p); p.connect(out); for (const q of [o, o2, l, e]) q.start(); this.on = { ctx, o, o2, l, lg, f, g, e, ef, eg, p }; this.kind = null; this.d = null; this.pull = 0; }
  // kind: which of them, or null for quiet. v: how fast it's going. (x, y, z): where; h: your head
  set(dt, kind, v, x, y, z, h, k = 1) { const A = this.on; if (!A) return; const t = A.ctx.currentTime, d = Math.hypot(x - h.x, z - h.z);
    if (kind && kind !== this.kind) { const [n, w, r, s] = KINDS[kind]; this.kind = kind; A.l.type = s; A.l.frequency.setValueAtTime(r, t); A.lg.gain.setTargetAtTime(w, t, 0.02); for (const o of [A.o, A.o2]) o.frequency.setTargetAtTime(n, t, 0.02); }
    if (this.d != null && dt > 0) { const go = Math.max(-45, Math.min(45, (d - this.d) / dt)); this.pull += (go - this.pull) * Math.min(1, dt * 5); } this.d = d; const cents = 1200 * Math.log2(343 / (343 + this.pull * 1.7));      // (a touch more of it than there really is)
    for (const o of [A.o, A.o2, A.e]) o.detune.setTargetAtTime(cents + (o === A.o2 ? 7 : 0), t, 0.08); at(A.p, x, y, z, t); A.f.frequency.setTargetAtTime(Math.max(620, 1500 - d * 7), t, 0.2);
    A.e.frequency.setTargetAtTime(38 + 2.2 * Math.abs(v) + 24 * ((Math.abs(v) * 0.17) % 1), t, 0.08);
    for (const [G, a] of [[A.g.gain, kind ? 0.115 * k : 0], [A.eg.gain, k ? 0.05 + 0.006 * Math.abs(v) : 0]]) { G.cancelScheduledValues(t); G.setTargetAtTime(a, t, kind ? 0.06 : 0.25); G.setTargetAtTime(0, t + 0.4, 0.12); } }      // (nothing said for a moment, as when it's paused: it dies away)
  // running down, as it's finished off
  droop() { const A = this.on; if (!A || this.down) return; this.down = true; const t = A.ctx.currentTime; for (const o of [A.o, A.o2]) { o.frequency.cancelScheduledValues(t); o.frequency.setTargetAtTime(110, t, 0.55); } A.lg.gain.setTargetAtTime(20, t, 0.4); }
  stop() { const A = this.on; if (!A) return; this.on = null; this.down = false; const t = A.ctx.currentTime; for (const G of [A.g.gain, A.eg.gain]) { G.cancelScheduledValues(t); G.setTargetAtTime(0, t, 0.05); } for (const o of [A.o, A.o2, A.l, A.e]) try { o.stop(t + 0.4); } catch (e) {} setTimeout(() => { try { A.p.disconnect(); } catch (e) {} }, 700); }
}

// ---- the short ones: what, where, how loud
const MAKE = {
  crunch(c, n, o, t, k) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), b = c.createOscillator(), bg = c.createGain(); s.buffer = n; s.loop = true; s.playbackRate.value = 0.6 + Math.random() * 0.3; f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.28); g.gain.setValueAtTime(0.9 * k, t); g.gain.exponentialRampToValueAtTime(0.002, t + 0.34); s.connect(f); f.connect(g); g.connect(o); s.start(t, Math.random() * 0.4); s.stop(t + 0.36);
    b.type = 'triangle'; b.frequency.setValueAtTime(150, t); b.frequency.exponentialRampToValueAtTime(48, t + 0.16); bg.gain.setValueAtTime(0.8 * k, t); bg.gain.exponentialRampToValueAtTime(0.002, t + 0.22); b.connect(bg); bg.connect(o); b.start(t); b.stop(t + 0.24); return 0.4; },
  screech(c, n, o, t, k) { const a = c.createOscillator(), b = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); a.type = b.type = 'sawtooth'; const h = 820 + Math.random() * 160; a.frequency.setValueAtTime(h * 1.18, t); a.frequency.linearRampToValueAtTime(h, t + 0.6); b.frequency.setValueAtTime(h * 1.62, t); b.frequency.linearRampToValueAtTime(h * 1.4, t + 0.6); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 1.4; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13 * k, t + 0.05); g.gain.setValueAtTime(0.13 * k, t + 0.4); g.gain.exponentialRampToValueAtTime(0.001, t + 0.65); a.connect(f); b.connect(f); f.connect(g); g.connect(o); a.start(t); b.start(t); a.stop(t + 0.7); b.stop(t + 0.7); return 0.75; },
  door(c, n, o, t, k) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; f.type = 'lowpass'; f.frequency.value = 360; g.gain.setValueAtTime(0.7 * k, t); g.gain.exponentialRampToValueAtTime(0.002, t + 0.16); s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + 0.18); return 0.2; },
  boing(c, n, o, t, k) { const a = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(); a.type = 'triangle'; a.frequency.setValueAtTime(130, t); a.frequency.exponentialRampToValueAtTime(420, t + 0.42); l.frequency.setValueAtTime(26, t); l.frequency.linearRampToValueAtTime(11, t + 0.5); lg.gain.setValueAtTime(70, t); lg.gain.linearRampToValueAtTime(8, t + 0.5); l.connect(lg); lg.connect(a.frequency); g.gain.setValueAtTime(0.5 * k, t); g.gain.exponentialRampToValueAtTime(0.002, t + 0.55); a.connect(g); g.connect(o); a.start(t); l.start(t); a.stop(t + 0.6); l.stop(t + 0.6); return 0.65; },
};
let busy = 0;
export function noise(kind, p, k = 1) { const B = fxBus(); if (!B || busy > 7) return; const { ctx, out } = B, o = panner(ctx, 4, 1); if (o.positionX) { o.positionX.value = p.x; o.positionY.value = p.y || 0; o.positionZ.value = p.z; } else o.setPosition(p.x, p.y || 0, p.z); o.connect(out); busy++; const long = MAKE[kind](ctx, B.noise, o, ctx.currentTime, Math.min(1.2, k)); setTimeout(() => { busy--; try { o.disconnect(); } catch (e) {} }, long * 1000 + 150); }
