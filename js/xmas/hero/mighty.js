// THE FLYER ('mighty': hero.js says how a hero's made, and what he's called): flies fist first (flight.js), as strong as anything (H.smash), and has laser eyes. Half a 1930s strongman, half an airman.
//   FLY          a fist held out in front, squeezed: the way your arm points. Both: flat out. Both arms out with your hands open: hover
//   THE CLAP and the BIG BANG are in tricks.js; punching, lifting and throwing in strong.js
//   LASER EYES   look at it and hold both triggers (a button on a screen): two beams, warm as a toaster's bars. They toast bread, burst melons, and leave a glowing line that cools. On somebody it's only ever their hat that's singed
import * as THREE from 'three';
import { Sky, LOOKS, UP } from './sky.js'; import { Flight } from './flight.js'; import { Strong, STRONG_MOVES } from './strong.js'; import { Tricks, TRICK_MOVES } from './tricks.js'; import { Bender, BEND_MOVE } from './bender.js';
const V = () => new THREE.Vector3(), _r = V(), _u = V(), _l = V(), _a = V(), _b = V(), _s = V(), HOT = 0xff8a30, clamp = THREE.MathUtils.clamp;

export default class Flyer {
  static info = { id: 'mighty', moves: [
    { id: 'fly', name: 'FLY', key: 'X', big: true, hold: true, how: { vr: 'Hold a fist out in front of you and squeeze', phone: 'Hold FLY and look where you want to go', pc: 'Hold X and look where you want to go' } },
    { id: 'eyes', name: 'LASER EYES', key: 'C', big: true, hold: true, how: { vr: 'Look at something and hold both triggers', phone: 'Look at something and hold LASER', pc: 'Look at something and hold C' } },
    ...TRICK_MOVES, ...STRONG_MOVES, BEND_MOVE,
    { id: 'flat', name: 'FLAT OUT', press: false, how: { vr: 'Flying: put both fists out in front', phone: 'Flying: push the stick up as well', pc: 'Flying: hold W as well' } },
    { id: 'hover', name: 'HOVER', press: false, how: { vr: 'Flying: open your hands and hold both arms out', phone: 'Flying: pull the stick back', pc: 'Flying: hold S' } },
    { id: 'leap', name: 'GREAT JUMP', press: false, how: { vr: 'Outdoors, press A. Again in the air goes higher. Flying, it\'s a burst of speed', phone: 'Outdoors, tap JUMP. Again in the air goes higher. Flying, it\'s a burst of speed', pc: 'Outdoors, press Space. Again in the air goes higher. Flying, it\'s a burst of speed' } },
  ] };
  constructor(H) { this.H = H; this.S = null; this.F = null; this.btn = false; this.k = 0; this.heat = 0; this.at = V(); this.told = 0; }
  async load() { this.S = await Sky.of(this.H); this.F = new Flight(this.H, this.S, { flat: 0.95 }); this.X = new Strong(this.H, this.S); this.K = new Tricks(this.H, this.S); this.L = new Bender(this.H, this.S); this.rest = this.S.rest.then(() => (this.L ? this.L.load() : null)).then(() => { if (this.L && this.H.who === this) this.L.on(); }); }
  on() { this.S.start(); this.L.on(); }
  off() { this.btn = false; this.k = 0; if (this.K) this.K.off(); if (this.L) this.L.off(); if (this.X) this.X.off(); if (this.F) this.F.off(); if (this.S) this.S.stop(); }
  dispose() { if (this.L) this.L.dispose(); this.L = null; }      // (the house is shut: hero.js. He's only made once)
  // THE HEADSET. The triggers are for the eyes and the fists. Something right by your hand (a handle, a sweet) still comes first (hero.js asks); a grip with your arm down is still an ordinary grip
  press(h, k) { if (this.F.air) return true; if (this.L.press(h, k) || this.X.press(h, k)) return true; if (k === 'trigger') return !this.handy(h); return h.out > 0.4 && h.dir.y > -0.5 && !this.handy(h); }
  handy(h) { const a = h.raw && h.raw.aim; return !!(a && a.near); }
  release(h, k) { this.L.release(h, k); this.X.release(h, k); }
  button(id, down) { if (id === 'fly') return this.F.button(down); if (id === 'eyes') { this.btn = down; return true; } return this.L.button(id, down) || this.K.button(id, down) || this.X.button(id, down); }
  update(dt) { this.F.update(dt); const A = this.F.on && !this.F.hover, C = this.X.up ? 'sky' : null; this.S.arms.want(A && this.F.two ? 'fist' : C, A && !C ? 'fist' : C); this.L.update(dt); if (!this.L.hand) this.X.update(dt, this.F); this.K.update(dt, this.F); this.eyes(dt); this.S.update(dt); }

  jump() { return this.F.bound(23); }
  landed(hard) { this.F.land(hard); if (hard > 8) this.X.stamp(Math.min(2, hard / 9)); }

  // ---------------------------------------------------------------- laser eyes
  // both triggers, and neither hand a fist (that's flying). Flying with one, the other hand's trigger's enough
  asked() { const H = this.H; if (this.X.busy) return false; if (!H.xr) return this.btn; const [l, r] = H.hands, a = l.here && l.trigger && !l.full, b = r.here && r.trigger && !r.full; return (a && b && !l.grip && !r.grip) || (this.F.on && !this.F.hover && ((a && !l.grip && r.grip) || (b && !r.grip && l.grip))); }
  eyes(dt) {
    const H = this.H, S = this.S, on = this.asked(); this.k = clamp(this.k + (on ? dt / 0.12 : -dt / 0.1), 0, 1); S.snd.eyes(this.k); H.lit('eyes', on); if (this.k <= 0) { if (this.was) { this.was = false; S.B.lift(0); S.snd.sizzle(0); this.fresh = true; } return; }
    if (!this.was) { this.was = true; this.fresh = true; H.did('eyes'); H.say('laser'); if (H.xr) for (const h of H.hands) H.buzz(h, 0.35, 40); }
    // (where you're looking, followed a touch smoothly: your head's never quite still)
    if (this.fresh) { this.at.copy(H.look); this.fresh = false; } this.at.lerp(H.look, 1 - Math.exp(-dt * 26)).normalize(); const d = this.at, R = S.cast(H.eye, d, 130, true);
    // out of your own eyes: a bit below where you see from, and set off a little way in front, or you'd be looking down the middle of them
    _r.crossVectors(d, UP); if (_r.lengthSq() < 1e-4) _r.set(1, 0, 0); _r.normalize(); _u.crossVectors(_r, d); for (const s of [-1, 1]) { _a.copy(H.eye).addScaledVector(_r, 0.06 * s).addScaledVector(_u, -0.065); S.B.beam(s < 0 ? 0 : 1, _a, _b.copy(R.p).addScaledVector(_r, 0.006 * s), LOOKS.eyes, this.k); }
    if (H.raid.P && this.k > 0.6) H.raid.P.laser('eyes', H.eye, d, R.d, dt); if (this.k > 0.6 && R.what) { S.warm(R, dt); S.B.glow(_b.copy(R.p).addScaledVector(R.n, 0.03), 0.11 + R.d * 0.014, HOT, 0.85 * this.k); if (R.what === 'car') { S.B.lift(0); H.cars.laser('eyes', H.eye, dt); } if (R.what === 'solid') { if (H.cars) H.cars.post(R, d, dt); S.B.mark(0, R.p, R.n, clamp(0.014 + R.d * 0.002, 0.016, 0.08)); this.heat += dt * 26; while (this.heat > 1) { this.heat -= 1; S.B.sparks(R.p, R.n, 1, Math.random() < 0.5 ? 0xffb347 : 0xffe2a0); if (Math.random() < 0.10) S.B.steam(R.p, 0.8, 0xcfcac4); } } else S.B.lift(0); } else S.B.lift(0);
    S.snd.sizzle(R.what && R.d < 14 ? this.k * (1 - R.d / 16) : 0); if (H.xr && (this.told += dt) > 0.12) { this.told = 0; for (const h of H.hands) H.buzz(h, 0.08, 20); } }
}
