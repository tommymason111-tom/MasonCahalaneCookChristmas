// THE FLYER ('mighty': hero.js says how a hero's made, and what he's called): flies fist first (flight.js), as strong as anything (H.smash), and has laser eyes. Half a 1930s strongman, half an airman.
//   FLY          a fist held out in front, squeezed: the way your arm points, further out is faster. Both: flat out. Palms down: hover
//   BIG BANG and the GIANT CRACKER are in tricks.js; punching, lifting and throwing in strong.js
//   LASER EYES   look at it and hold both triggers (a button on a screen): two beams, warm as a toaster's bars. They light candles, toast bread, and leave a glowing line that cools. On somebody it's only ever their hat that's singed
import * as THREE from 'three';
import { Sky, LOOKS, UP } from './sky.js'; import { Flight } from './flight.js'; import { Strong, STRONG_MOVES } from './strong.js'; import { Tricks, TRICK_MOVES } from './tricks.js';
const V = () => new THREE.Vector3(), _r = V(), _u = V(), _l = V(), _a = V(), _b = V(), _s = V(), clamp = THREE.MathUtils.clamp;

export default class Flyer {
  static info = { id: 'mighty', moves: [
<<<<<<< HEAD
    { id: 'fly', name: 'FLY', big: true, hold: true, how: { vr: 'Hold a fist out in front of you and squeeze', phone: 'Hold FLY and look where you want to go', pc: 'Hold X and look where you want to go' } },
    { id: 'eyes', name: 'LASER EYES', big: true, hold: true, how: { vr: 'Look at something and hold both triggers', phone: 'Look at something and hold LASER', pc: 'Look at something and hold C' } },
    ...TRICK_MOVES, ...STRONG_MOVES,
    { id: 'flat', name: 'FLAT OUT', how: { vr: 'Flying: put both fists out in front', phone: 'Flying: push the stick up as well', pc: 'Flying: hold W as well' } },
    { id: 'hover', name: 'HOVER', how: { vr: 'Flying: open your hands and hold both arms out', phone: 'Flying: pull the stick back', pc: 'Flying: hold S' } },
=======
    { id: 'fly', name: 'FLY', key: 'X', big: true, hold: true, how: { vr: 'Hold a fist out in front of you and squeeze', phone: 'Hold FLY and look where you want to go', pc: 'Hold X and look where you want to go' } },
    { id: 'eyes', name: 'LASER EYES', key: 'C', big: true, hold: true, how: { vr: 'Look at something and hold both triggers', phone: 'Look at something and hold LASER', pc: 'Look at something and hold C' } },
    ...STRONG_MOVES,
    { id: 'flat', name: 'FLAT OUT', press: false, how: { vr: 'Flying: put both fists out in front', phone: 'Flying: push the stick up as well', pc: 'Flying: hold W as well' } },
    { id: 'hover', name: 'HOVER', press: false, how: { vr: 'Flying: open your hands, palms down', phone: 'Flying: pull the stick back', pc: 'Flying: hold S' } },
>>>>>>> t-hero
  ] };
  constructor(H) { this.H = H; this.S = null; this.F = null; this.btn = false; this.k = 0; this.heat = 0; this.at = V(); this.told = 0; }
  async load() { this.S = await Sky.of(this.H); this.F = new Flight(this.H, this.S, { flat: 0.9 }); this.X = new Strong(this.H, this.S); this.K = new Tricks(this.H, this.S); await this.K.load(); }
  on() { this.S.start(); }
  off() { this.btn = false; this.k = 0; if (this.K) { this.K.dispose(); this.K = null; } if (this.X) this.X.off(); if (this.F) this.F.off(); if (this.S) this.S.stop(); }
  // THE HEADSET. The triggers are for the eyes and the fists. Something right by your hand (a handle, a sweet) still comes first (hero.js asks); a grip with your arm down is still an ordinary grip
  press(h, k) { if (this.K.press(h, k) || this.X.press(h, k)) return true; if (k === 'trigger') return !this.handy(h); return h.out > 0.4 && h.dir.y > -0.5 && !this.handy(h); }
  handy(h) { const a = h.raw && h.raw.aim; return !!(a && a.near); }
  release(h, k) { this.K.release(h, k); this.X.release(h, k); }
  button(id, down) { if (id === 'fly') return this.F.button(down); if (id === 'eyes') { this.btn = down; return true; } return this.K.button(id, down) || this.X.button(id, down); }
  update(dt) { this.F.update(dt); if (!this.K.busy) this.X.update(dt, this.F); this.K.update(dt, this.F); this.eyes(dt); this.S.update(dt); }

  landed(hard) { this.F.land(hard); }

  // ---------------------------------------------------------------- laser eyes
  // both triggers, and neither hand a fist (that's flying). Flying with one, the other hand's trigger's enough
  asked() { const H = this.H; if (this.X.busy || this.K.busy) return false; if (!H.xr) return this.btn; const [l, r] = H.hands, a = l.here && l.trigger && !l.full, b = r.here && r.trigger && !r.full; return this.F.on && !this.F.hover ? (a && !l.fist && r.fist) || (b && !r.fist && l.fist) : a && b && !l.grip && !r.grip; }
  eyes(dt) {
    const H = this.H, S = this.S, on = this.asked(); this.k = clamp(this.k + (on ? dt / 0.12 : -dt / 0.1), 0, 1); S.snd.eyes(this.k); H.lit('eyes', on); if (this.k <= 0) { if (this.was) { this.was = false; S.B.lift(0); S.snd.sizzle(0); this.fresh = true; } return; }
    if (!this.was) { this.was = true; this.fresh = true; H.did('eyes'); if (H.xr) for (const h of H.hands) H.buzz(h, 0.35, 40); }
    // (where you're looking, followed a touch smoothly: your head's never quite still)
    if (this.fresh) { this.at.copy(H.look); this.fresh = false; } this.at.lerp(H.look, 1 - Math.exp(-dt * 26)).normalize(); const d = this.at, R = S.cast(H.eye, d, 130);
    // out of your own eyes: a bit below where you see from, and set off a little way in front, or you'd be looking down the middle of them
    _r.crossVectors(d, UP); if (_r.lengthSq() < 1e-4) _r.set(1, 0, 0); _r.normalize(); _u.crossVectors(_r, d); for (const s of [-1, 1]) { _a.copy(H.eye).addScaledVector(_r, 0.034 * s).addScaledVector(_u, -0.028); S.B.beam(s < 0 ? 0 : 1, _a, _b.copy(R.p).addScaledVector(_r, 0.006 * s), LOOKS.eyes, this.k); }
    if (this.k > 0.6 && R.what) { S.warm(R, dt); if (R.what === 'solid') { S.B.mark(0, R.p, R.n, clamp(0.010 + R.d * 0.0012, 0.012, 0.06)); this.heat += dt * 26; while (this.heat > 1) { this.heat -= 1; S.B.sparks(R.p, R.n, 1, Math.random() < 0.5 ? 0xffb347 : 0xffe2a0); if (Math.random() < 0.10) S.B.steam(R.p, 0.8, 0xcfcac4); } } else S.B.lift(0); } else S.B.lift(0);
    S.snd.sizzle(R.what && R.d < 14 ? this.k * (1 - R.d / 16) : 0); if (H.xr && (this.told += dt) > 0.12) { this.told = 0; for (const h of H.hands) H.buzz(h, 0.08, 20); } }
}
