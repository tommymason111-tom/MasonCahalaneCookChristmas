// WHAT YOU HEAR OF THEM (out.js): the carol singers, and a drone. All of it made on the spot, nothing recorded.
//   choir = new Choir()     choir.sing(name, { x, y, z })  a verse of one of the music box's old carols (carols.js), in four parts; gives how many seconds it'll be.  choir.on   choir.stop()
//   buzz = new Buzz()       buzz.at(x, y, z, k)  the drone, there; k how hard it's working (0: off).    buzz.stop()
// A singer is a buzz put through the shape of a mouth saying "ah" (three notes' worth of resonance), with a wobble; two of them not quite together to each part. Good enough to know the tune by. Just.
import { fxBus } from '../../audio.js';
import { carol } from './../carols.js';
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), put = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); };
const pan = (c, x, y, z, ref, roll) => { const p = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; p.maxDistance = 90; put(p, x, y, z); return p; };
const MOUTH = { hi: [[800, 1, 9], [1250, 0.55, 10], [2900, 0.22, 12]], lo: [[620, 1, 7], [1040, 0.5, 9], [2500, 0.16, 11]] }, SPEED = { 'Silent Night': 88, 'Deck the Halls': 138, 'We Wish You a Merry Christmas': 150, 'Jingle Bells': 168 };

export class Choir {
  constructor() { this.L = null; this.until = 0; }
  get on() { const b = this.L && this.L.ctx; return !!b && b.currentTime < this.until; }
  sing(name, at) {
    this.stop(); const B = fxBus(); if (!B || B.ctx.state !== 'running') return 0; const c = B.ctx, T = carol(name); if (!T || !T.n) return 0; const beat = 60 / (SPEED[name] || T.bpm * 0.8), t0 = c.currentTime + 0.25, off = [], out = c.createGain(), P = pan(c, at.x, at.y, at.z, 4, 1.5); out.gain.value = 0.34; out.connect(P); P.connect(B.out);
    // the tune; and the three parts under it, each the nearest note of the chord to where it was
    const tune = []; let q = 0; for (const [m, b] of T.n) { tune.push([m, q, b]); q += b; } const total = q, ch = []; q = T.pick || 0; for (const s of T.ch.split(' ')) { const [, n, l] = /^([A-G]b?m?7?):?(\d)$/.exec(s); ch.push([T.chords[n] || T.chords.C, q, +l]); q += +l; }
    const near = (C, m) => { let b = C[0], d = 99; for (const x of C) for (const o of [-12, 0, 12]) if (Math.abs(x + o - m) < d) { d = Math.abs(x + o - m); b = x + o; } return b; }, part = (m0, bass) => { let m = m0; return ch.map(([C, a, l]) => { m = bass ? (C[0] < 43 ? C[0] + 12 : C[0]) : near(C.slice(1), (m * 2 + m0) / 3); return [m, a, l]; }); };
    for (const [L, kind, vol, two] of [[tune, 'hi', 0.34, 1], [part(62), 'hi', 0.16, 0], [part(55), 'lo', 0.20, 0], [part(48, true), 'lo', 0.26, 0]]) this.voice(c, out, L, t0, beat, MOUTH[kind], vol, two, off);
    const secs = total * beat; this.until = t0 + secs; this.L = { ctx: c, out, off, P }; for (const o of off) o.stop(t0 + secs + 0.6); off[0].onended = () => { if (this.L && this.L.off === off) this.L = null; try { out.disconnect(); P.disconnect(); } catch (e) {} }; return secs + 0.4; }
  voice(c, out, L, t0, beat, mouth, vol, two, off) {
    const env = c.createGain(), src = c.createGain(); env.gain.value = 0; for (const [f, g, Q] of mouth) { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = Q; k.gain.value = g * 3; src.connect(b); b.connect(k); k.connect(env); } { const b = c.createBiquadFilter(), k = c.createGain(); b.type = 'lowpass'; b.frequency.value = 520; k.gain.value = 0.35; src.connect(b); b.connect(k); k.connect(env); } env.connect(out);
    const wob = c.createOscillator(), wg = c.createGain(); wob.frequency.value = 4.9 + Math.random() * 1.1; wg.gain.value = 16; wob.connect(wg); off.push(wob); wob.start(t0); const os = []; for (const d of two ? [-9, 8] : [Math.random() * 10 - 5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; o.frequency.value = hz(L[0][0] || 60); wg.connect(o.detune); const g = c.createGain(); g.gain.value = two ? 0.5 : 0.8; o.connect(g); g.connect(src); o.start(t0); os.push(o); off.push(o); }
    for (const [m, q, b] of L) { const t = t0 + q * beat + Math.random() * 0.018, e = t0 + (q + b) * beat; if (!m) { env.gain.setTargetAtTime(0, t, 0.05); continue; } for (const o of os) o.frequency.setTargetAtTime(hz(m), Math.max(t0, t - 0.02), 0.022); env.gain.setTargetAtTime(vol, t, 0.045); env.gain.setTargetAtTime(vol * 0.35, Math.max(t + 0.06, e - 0.07), 0.035); }
    const last = L[L.length - 1]; env.gain.setTargetAtTime(0, t0 + (last[1] + last[2]) * beat, 0.12); }
  stop() { const S = this.L; this.L = null; this.until = 0; if (!S) return; const t = S.ctx.currentTime; S.out.gain.cancelScheduledValues(t); S.out.gain.setTargetAtTime(0, t, 0.06); for (const o of S.off) try { o.stop(t + 0.4); } catch (e) {} }
}
export class Buzz {
  constructor() { this.L = null; }
  at(x, y, z, k) { const B = fxBus(); if (!B || k <= 0) { if (this.L) this.stop(); return; } const c = B.ctx; if (!this.L) { if (c.state !== 'running') return; const P = pan(c, x, y, z, 1.6, 1.7), g = c.createGain(), f = c.createBiquadFilter(), os = [178, 183.5, 361].map((h, i) => { const o = c.createOscillator(), q = c.createGain(); o.type = 'sawtooth'; o.frequency.value = h; q.gain.value = [0.4, 0.4, 0.2][i]; o.connect(q); q.connect(f); o.start(); return o; }); f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0; f.connect(g); g.connect(P); P.connect(B.out); this.L = { c, P, g, os }; }
    const L = this.L, t = c.currentTime; put(L.P, x, y, z); L.g.gain.setTargetAtTime(0.11 * k, t, 0.1); L.os.forEach((o, i) => o.frequency.setTargetAtTime([178, 183.5, 361][i] * (0.86 + 0.24 * k), t, 0.12)); }
  stop() { const L = this.L; this.L = null; if (!L) return; const t = L.c.currentTime; L.g.gain.setTargetAtTime(0, t, 0.05); L.os.forEach(o => o.stop(t + 0.4)); L.os[0].onended = () => { try { L.g.disconnect(); L.P.disconnect(); } catch (e) {} }; }
}
