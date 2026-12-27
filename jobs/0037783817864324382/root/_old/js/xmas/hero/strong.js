// STRENGTH, FOR THE FLYER AND THE SUN HERO (mighty.js, sunny.js): what your hands and the buttons do. What happens to the wall, the car or the sofa is all smash.js (H.smash).
//   PUNCH     a shut hand going forwards quickly, with something in front of it. Flying at a wall with both fists out they do it by themselves, so you go through
//   LIFT      reach for something heavy and squeeze: up it comes (smash.js says whether there's anything). Let go and it's put down; let go while you're swinging it and it's thrown
//   STAMP     a shut fist punched straight down, stood on the ground; its button; or coming down hard: everything round him jumps (smash.js stomp)
//   T = new Strong(H, sky)    T.press(hand, key) -> true: it's got hold of something    T.release(hand, key)    T.button('punch' | 'lift', down)    T.update(dt, flight)    T.off()
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _d = V(), _v = V(), _p = V(), clamp = THREE.MathUtils.clamp, QUICK = 2.3;
export const STRONG_MOVES = [
  { id: 'punch', name: 'PUNCH', key: 'G', how: { vr: 'Make a fist and punch it', phone: 'Go up to it and tap PUNCH', pc: 'Go up to it and press G' } },
  { id: 'lift', name: 'LIFT AND THROW', short: 'LIFT', key: 'H', how: { vr: 'Reach for a car, squeeze both grips and lift. Swing and let go to throw it', phone: 'Go up to it and tap LIFT, then tap again to throw it', pc: 'Go up to it and press H, then again to throw it' } },
  { id: 'stomp', name: 'STAMP', key: 'J', how: { vr: 'Stand on the ground, make a fist and punch straight down', phone: 'Stand on the ground and tap STAMP', pc: 'Stand on the ground and press J' } },
];
export class Strong {
  constructor(H, sky) { this.H = H; this.sky = sky; this.got = [false, false]; this.wait = [0, 0]; this.best = [0, 1].map(() => ({ v: V(), t: 9 })); this.through = 0; this.up = false; }
  get M() { return this.H.smash; }
  // (how fast he's already going that way, m/s: off the ground it all goes into the punch, and into the throw)
  own(d) { const B = this.H.body; return B.own && !B.grounded ? Math.max(0, B.vel.dot(d)) : 0; }
  // (anything lifted: neither hand's doing anything else)
  get busy() { return this.got[0] || this.got[1] || this.up; }
  press(h, k) { if (k !== 'grip' || this.got[h.i]) return false; if (this.H.folk && this.H.folk.take(h)) return true; if (!this.M || !this.M.lift(h)) return false; this.got[h.i] = h.strong = true; this.H.did('lift'); this.H.buzz(h, 0.6, 80); return true; }
  release(h, k) { if (k !== 'grip' || !this.got[h.i]) return; this.got[h.i] = h.strong = false; const b = this.best[h.i], v = b.t < 0.2 && b.v.lengthSq() > h.vel.lengthSq() ? b.v : h.vel; if (v.length() > 1.6) this.M.throw(h, v); else this.M.drop(h); }
  // (everything round him jumps. Only with his feet on something)
  stamp(k = 1) { const H = this.H, M = this.M; if (!M || !H.body.grounded || this.busy || !M.stomp(k)) return false; if (H.raid.now) H.raid.now.stomp(k); if (H.cars) H.cars.stomp(H.body.pos, k); if (H.folk) H.folk.hit(H.body.pos, null, 'stomp', k, { r: 2.6 + 1.7 * k }); H.lits.set('stomp', H.t + 0.8); for (const h of H.hands) H.buzz(h, Math.min(1, 0.6 * k), 90); if (!H.xr) this.sky.arms.jab(); return true; }
  button(id, down) { const H = this.H, h = H.hands[1]; if (!this.M) return false; if (!down) return true; if (id === 'stomp') return this.stamp(1);
    if (id === 'punch') { this.hit(_p.copy(H.eye).addScaledVector(H.look, 0.3).setY(H.eye.y - 0.25), _d.copy(H.look), Math.min(2, 1 + this.own(_d) / 30), 1.5 + this.own(_d) * 0.04); return true; }
    if (id !== 'lift') return false; if (H.raid.now && !this.up && H.raid.now.lift()) return true; if (H.folk && !this.up && H.folk.lift()) return true; if (this.up) { this.up = false; this.M.throw(h, _v.copy(H.look).multiplyScalar(11).setY(H.look.y * 11 + 4)); H.lit('lift', false); return true; } if (!this.M.lift(h)) return false; this.up = true; H.did('lift'); H.lit('lift', true); return true; }
  // (what a fist comes up against: smash.js breaks it if it's breakable. Anybody in the way goes a good long way: folkhit.js)
  hit(p, d, power, reach) { if (!this.H.xr) this.sky.arms.jab(); const H = this.H, S = this.sky, Q = H.raid.now; if (Q && Q.hit(p, d, power, reach)) { H.did('punch'); return true; } const R = S.cast(p, d, reach); H.did('punch'); if (R.what === 'person') { if (H.folk && H.folk.hit(R.p, d, 'punch', power, { who: R.who })) return true; R.who.flinch(d, 1); S.snd.thump(0.4); H.say('blown', { who: R.who, pos: R.p }); return true; } if (R.what === 'kit') { R.it.warm(1, true); return true; } if (R.what === 'car') { S.snd.thump(0.5); return H.cars.punch(H.cars.hit, d, power); } if (R.what !== 'solid') return false; const y = this.M.punch(R.p, d, power); if (!y) { S.snd.thump(0.35); S.B.dust(R.p, R.n, 3, 0.5, 0xd8d2c8); } return !!y; }
  update(dt, F) {
    const H = this.H, B = H.body; if (this.busy && !(this.M && this.M.holding)) { this.got[0] = this.got[1] = this.up = false; for (const h of H.hands) h.strong = false; H.lit('lift', false); }
    // (the quickest of the last fifth of a second: a hand's already slowing as it lets go)
    for (const h of H.hands) { const b = this.best[h.i]; b.t += dt; if (b.t > 0.2 || h.vel.lengthSq() >= b.v.lengthSq()) { b.v.copy(h.vel); b.t = 0; } }
    for (const h of H.hands) { this.wait[h.i] -= dt; if (!H.xr || !h.here || !h.grip || h.full || h.strong || this.got[h.i]) continue; if (h.shutT < 0.3) { if (H.folk && h.shutT > 0.02 && H.folk.take(h)) h.mine.grip = true; continue; } if (this.wait[h.i] > 0) continue;      // (a hand that's only just shutting takes hold: it was never a punch)
      const s = h.vel.length(); if (s < QUICK) continue; _d.copy(h.vel).divideScalar(s); if (_d.y < -0.8 && h.palm.y < H.eye.y - 0.5 && B.grounded) { this.wait[h.i] = 0.35; this.stamp(Math.min(2, s / 3)); continue; } if (_d.dot(h.dir) < 0.55) continue; const R = this.sky.cast(_p.copy(h.palm).addScaledVector(_d, -0.06), _d, 0.34 + Math.min(1.2, this.own(_d) * 0.03)); if (!R.what || R.what === 'food' || R.what === 'candle' || R.what === 'kit' || R.what === 'foe') continue; this.wait[h.i] = 0.2; H.buzz(h, clamp(s / 5, 0.5, 1), 90); this.hit(_p, _d, clamp(s / 4 + this.own(_d) / 30, 0.6, 2), 0.4 + Math.min(1.2, this.own(_d) * 0.03)); }      // (as hard as he swung it, and one hand straight after the other)
    // flying right up to something with both fists out (from further off he's lifted over it: body.js lift)
    this.through -= dt; if (F && F.on && !F.hover && F.two && this.through <= 0 && B.air === 'fly') { const s = F.speed || B.vel.length(); if (s > 5 || F.want > 7) { _p.copy(B.pos).setY(H.eye.y - 0.3); _d.copy(F.dir); const R = this.sky.cast(_p, _d, 1.1 + s * 0.05); if ((R.what === 'solid' || R.what === 'car') && Math.abs(R.n.y) < 0.5) { this.through = 0.6; this.hit(_p, _d, 1.6, 1.2 + s * 0.05); } } } }
  off() { for (const h of this.H.hands) if (this.got[h.i] && this.M) this.M.drop(h); if (this.up && this.M) this.M.drop(this.H.hands[1]); this.got[0] = this.got[1] = this.up = false; }
}
