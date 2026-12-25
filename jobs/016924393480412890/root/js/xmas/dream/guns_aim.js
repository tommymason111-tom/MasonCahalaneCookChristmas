// WHERE IT'S POINTING (dream/guns.js): a thin soft line out of the end of the gun, and (in the headset) a crisp ring where the shot will really land; on a screen the ring's
// the one in the middle (guns_keys.js) and only the line's from here. The ring looks the same size however far off it is, white with a dark edge so it shows on a bright sky and
// on a dark road; yellow on a car you could hit; and green, with four ticks closing in, on one of the police.
//
//   steady(q, dt, id)     the way the hand's pointing, with the little shakes taken out of it (a quick turn goes straight through), and a heavy one a touch behind the hand
//   update(...)           each picture. The looking (guns_hits.js) is only done every third one: between them it slides along whatever it's on
//   help: pointed very nearly at one of the police, it leans over to them, gently; the shot goes where the ring is, always
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
export const WIDE = 0.045;      // (how far off one of them, in radians, still counts: two and a half degrees)
// the same to look at from anywhere: this much of how far off it is, across. How quickly each gun comes round after the hand: [when it's only shaking, when it's really turning]
const ACROSS = 0.040, QUICK = { pistol: [13, 150], raygun: [13, 150], ak: [11, 105], shotgun: [11, 105], rpg: [8, 60], minigun: [7, 44] };
const _o = V(), _d = V(), _p = V(), _e = V(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion();
export class Aim {
  constructor(G) { this.G = G; this.q = new THREE.Quaternion(); this.fresh = true; this.off = V(); this.to = V(); this.n = V(0, 1, 0); this.p = V(); this.d = 0; this.far = true; this.who = false; this.car = false; this.k = 0; this.ring = this.line = null; this.tick = 0; }
  steady(q, dt, id) {
    const R = this.G.p.rig.quaternion; _r.copy(R).invert().multiply(q);      // (as you're sat or stood: a car going round a corner isn't your hand shaking)
    if (this.fresh) { this.fresh = false; this.q.copy(_r); return q; } const a = this.q.angleTo(_r), [lo, hi] = QUICK[id] || QUICK.pistol; if (a > 0.6) this.q.copy(_r); else this.q.slerp(_r, 1 - Math.exp(-dt * (lo + (hi - lo) * Math.min(1, a / 0.03)))); return q.copy(R).multiply(this.q);
  }
  // what a look found: where the ring goes, and what colour it is
  read(A, d, range) { this.d = A.d; this.far = A.d >= range - 1; this.p.copy(A.point); this.n.copy(A.normal); this.who = !!A.who; this.folk = !!(A.who && A.who.folk); this.car = !A.who && A.what === 'car'; if (A.who && A.helped) this.to.subVectors(A.dir, d); else this.to.set(0, 0, 0); }
  // a shot's gone off in this picture. A: what it found, if it looked along the very same line (then that does for the ring as well); null if it went a touch to one side: the ring's own look waits for the next picture, so there's hardly ever the two of them in one
  shot(A, d, range) { if (A) { this.read(A, d, range); this.tick = 1; this.told = true; } else this.busy = true; }
  // o, d: from where, and which way (a headset: the end of the gun; a screen: your eye). muz: the end of the gun
  update(o, d, muz, dt, xr, wide, range) {
    const G = this.G, fx = G.fx; if (this.told) this.told = false; else if (this.tick % 3 === 0 && this.busy && !this.late && this.line) this.late = true; else if (this.tick++ % 3 === 0 || !this.line) { this.late = false; this.read(G.hits.aim(o, d, range, wide), d, range); } this.busy = false;
    this.off.lerp(this.to, 1 - Math.exp(-dt * 16)); _d.copy(d).add(this.off).normalize(); let t = this.d; if (!this.far) { const c = _d.dot(this.n); if (Math.abs(c) > 0.05) { const u = _p.subVectors(this.p, o).dot(this.n) / c; if (u > this.d * 0.75 && u < this.d * 1.33) t = u; } } else t = Math.min(t, 70);
    _p.copy(o).addScaledVector(_d, t); this.k += ((this.who || this.car ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 22)); if (this.who || this.car) this.c = this.who && !this.folk ? HIT : CAR; const k = this.k, C = this.c || HIT, r = 1 + (C[0] - 1) * k, g = 1 + (C[1] - 1) * k, b = 0.96 + (C[2] - 0.96) * k;
    if (xr) { if (!this.ring) this.ring = fx.hold(11, _p, 0.03); const R = this.ring, c = G.p.camera; _e.setFromMatrixPosition(c.matrixWorld); const D = _e.distanceTo(_p), f = 0.98 - 0.3 * Math.min(1, D / 35);      // (a bit this side of what it's on, more the further off that is: or the road would hide the bottom of it)
      R.p.lerpVectors(_e, _p, f); R.s = D * f * ACROSS * (this.who ? 1.18 - 0.10 * k : 1); R.cell = this.who ? 13 : 11; R.rot = 0; R.add = 0; fx.col(R, r * 1.15, g * 1.15, b * 1.15, this.far ? 0.8 : 1); }
    if (!this.line) this.line = fx.hold(14, muz, 0.006); const L = this.line, l = _e.subVectors(_p, muz).length(); L.how = 1; L.p.copy(muz); L.d.copy(_e).divideScalar(l || 1); L.len = Math.max(0.05, Math.min(l * 0.96, 13)); L.s = xr ? 0.0065 : 0.005; L.rot = 0; L.add = 0.45; fx.col(L, r, g, b, (xr ? 0.5 : 0.28) + 0.15 * k);
  }
  // (put away, or not yet in your hand)
  none() { const fx = this.G.fx; if (this.ring) this.ring = fx.free(this.ring); if (this.line) this.line = fx.free(this.line); this.off.set(0, 0, 0); this.to.set(0, 0, 0); this.k = 0; this.who = this.folk = this.car = this.told = this.busy = this.late = false; }
}
const HIT = [0.18, 1, 0.12], CAR = [1, 0.78, 0.10];
