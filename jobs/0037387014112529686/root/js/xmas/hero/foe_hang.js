// HELD BY WHEREVER YOU GOT HOLD OF THEM (raid_powers.js; robots and soldiers alike, anything foe_move.js moves). The very spot your hand closed on is on a stiff spring to your hand, and the rest of them hangs off it by its own weight: swings,
// drags its feet, kicks. An arm or a leg you've got hold of is pulled out straight; the ones you haven't flop about after everything else, and one that's being pulled points at the hand that's pulling it.
//   G = new Hang() (the one, made once)     G.take(f, i, point) hold of part i at that point in the world (before F.hold)     G.to: where the hand is, every picture    G.hw: how fast the hand's turning     G.pull, G.pp: the limb being pulled (its first part, or -1) and where to
//   G.seat(i, point) held by somewhere else instead     G.leave() -> let go of (G.q is how they were turned: raid_powers.js gives it to whatever they do next)     hang(f, dt, F) is foe_move.js's, last thing, once they've been posed
import * as THREE from 'three';
import { place } from './foe_move.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), DOWN = V().set(0, -1, 0), Y = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, sin = Math.sin;
const _c = V(), _h = V(), _m = V(), _r = V(), _g = V(), _t = V(), _p = V(), _u = V(), _q = Q(), _k = Q(), _y = Q();
const ROOTS = ['uarmL', 'uarmR', 'thighL', 'thighR', 'jetL', 'jetR'];
// (each kind's limbs: the first part of each, and everything that hangs off it, in order. Worked out once)
const limbs = (K) => K.hangs || (K.hangs = ROOTS.filter(n => K.at[n] != null).map(n => { const j = K.at[n], L = [j]; for (let k = 0; k < L.length; k++) for (let i = 0; i < K.n; i++) if (K.parts[i].up === L[k]) L.push(i); const long = L.reduce((s, i) => s + (i === j ? 0 : Math.hypot(...K.parts[i].at)), 0.12); return { j, L, arm: n[0] === 'u', k: n.endsWith('L') ? 1 : -1, long }; }));
export class Hang {
  constructor() { this.f = null; this.i = 0; this.lp = V(); this.s = V(); this.v = V(); this.to = V(); this.a = V(); this.lt = V(); this.tv = V(); this.fresh = true; this.p0 = V(); this.off = V(); this.pop = false; this.q = Q(); this.w = V(); this.hw = V(); this.t = 0; this.T = 0; this.pull = -1; this.pp = V(); this.D = [0, 1, 2, 3].map(() => ({ d: V(), v: V(), on: false })); }
  take(f, i, point) { this.f = f; f.hang = this; this.p0.copy(f.P[0]); this.off.set(0, 0, 0); this.pop = true; this.seat(i, point); this.v.copy(f.mv).clampLength(0, 5); this.to.copy(point); this.a.set(0, 0, 0); this.w.set(0, 0, 0); this.hw.set(0, 0, 0); this.pull = -1; this.T = Math.random() * 50; for (const d of this.D) d.on = false; if (f.air) this.q.copy(f.air.q); else if (f.tipA) this.q.setFromAxisAngle(f.tipAxis, f.tipA); else this.q.identity(); }
  seat(i, point) { const f = this.f; this.i = i; this.t = 0; this.fresh = true; this.s.copy(point); this.lp.subVectors(point, f.P[i]).applyQuaternion(_q.copy(f.Q[i]).invert()); }
  leave() { if (this.f && this.f.hang === this) this.f.hang = null; this.f = null; this.pull = -1; }
  // (left standing at that slant: over they go from there, and up again)
  fall(f, floor) { if (!f.alive || f.air || f.K.flies || f.tip) return; _t.set(0, 1, 0).applyQuaternion(this.q); const a = Math.acos(clamp(_t.y, -1, 1)); if (a < 0.4) return; const l = Math.hypot(_t.x, _t.z) || 1; f.tip = { t: 0, up: false, vy: 0 }; f.own = true; f.tipAxis.set(_t.z / l, 0, -_t.x / l); f.tipA = Math.min(1.5, a); f.tipV = 0.5; f.tipY = 0; const x = f.pos.x - _t.x * f.K.hip * 0.9, z = f.pos.z - _t.z * f.K.hip * 0.9; f.pos.set(x, floor, z); f.hipY = null; }
}
export function hang(f, dt, F) {
  const G = f.hang, K = f.K, P = f.P, q0 = f.Q, L = limbs(K), h = K.tall / 1.75, n = dt > 0.02 ? 2 : 1, e = dt / n, limp = !!f.done, T = (G.T += dt); G.t += dt; if (f.slot[G.i] < 0) { G.i = K.at.torso; G.lp.set(0, 0.3 * h, 0.12 * h); }
  // whichever arm or leg he's got them by: out straight (up over their head, or down)
  const b = clamp(G.t / 0.3, 0, 1); let mine = -1; for (let k = 0; k < L.length; k++) { const l = L[k]; if (!l.L.includes(G.i) || f.slot[l.j] < 0) continue; mine = k; _y.setFromAxisAngle(Y, f.yawD); { const a = 0.5 + 2.35 * b * b * (3 - 2 * b); if (l.arm) _t.set(sin(a) * l.k, -Math.cos(a), 0.05).normalize(); else _t.set(0.06 * l.k, -1, 0.05).normalize(); } _q.setFromUnitVectors(DOWN, _t).premultiply(_y); q0[l.j].slerp(_q, l.arm ? Math.min(1, b * 3) : b);      // (an arm goes up by way of out to the side: straight from down to up there's no telling which way round)
    for (let m = 1; m < l.L.length; m++) { const i = l.L[m]; if (f.slot[i] < 0) continue; q0[i].slerp(q0[K.parts[i].up], b * 0.9); place(f, i, P[i]); } }
  // the spring to the hand, and the weight of them on the end of it
  const C = _c.copy(P[0]), k = K.mass > 2 ? 190 : 560, c = 2 * 0.85 * Math.sqrt(k); _h.copy(G.lp).applyQuaternion(q0[G.i]).add(P[G.i]); _m.copy(C).lerp(P[K.at.torso], 0.5); _m.y += 0.14 * h; const hd = K.at.head, fl = F.floor(C.x, C.z), rad = 0.13 * h;
  // (how fast the hand itself is going: flying flat out they're still in his hand, not metres behind it. If he's been put somewhere else all at once, they've been put there with him)
  if (G.fresh) { G.fresh = false; G.tv.set(0, 0, 0); } else { _t.subVectors(G.to, G.lt); if (_t.lengthSq() > 6) G.s.add(_t); else G.tv.lerp(_t.divideScalar(Math.max(dt, 0.004)), 1 - Math.exp(-dt * 30)); } G.lt.copy(G.to);
  for (let s = 0; s < n; s++) {
    G.a.subVectors(G.to, G.s).addScaledVector(G.tv, s * e - dt).multiplyScalar(k).addScaledVector(G.v, -c).addScaledVector(G.tv, c).clampLength(0, 240); G.v.addScaledVector(G.a, e); G.s.addScaledVector(G.v, e); G.a.clampLength(0, 90);
    _r.subVectors(_m, _h).applyQuaternion(G.q); const I = _r.lengthSq() + 0.12 * h * h; _g.set(0, -9.8, 0).addScaledVector(G.a, -0.75).addScaledVector(_p.copy(G.tv).clampLength(0, 40), -0.3);      // (and the wind of it: they stream out behind)
    _t.crossVectors(_r, _g).divideScalar(I); G.w.addScaledVector(_t, e);
    if (!limp) { const u = 7 * Math.max(0, sin(T * 1.9) + 0.35); G.w.x += sin(T * 10.3) * u * e; G.w.z += sin(T * 8.1 + 1) * u * e; G.w.y += sin(T * 6.7 + 2) * u * 0.8 * e; }
    // (what of them is on the floor: it holds that end up)
    for (let j = 0; j < 2; j++) { const i = j ? hd : 0; if (i == null || f.slot[i] < 0) continue; _p.copy(P[i]); if (j) _p.y += 0.12 * h; _p.sub(_h).applyQuaternion(G.q); const deep = fl + rad - (G.s.y + _p.y); if (deep > 0) { _u.set(0, Math.min(deep, 0.5) * 420, 0); _t.crossVectors(_p, _u).divideScalar(_p.lengthSq() + 0.2); G.w.addScaledVector(_t, e).multiplyScalar(Math.exp(-e * 9)); } }
    G.w.lerp(G.hw, 1 - Math.exp(-e * (mine < 0 ? 4.2 : 2.4))).clampLength(0, 13); const x = G.w.x * e / 2, y = G.w.y * e / 2, z = G.w.z * e / 2; _q.set(x, y, z, 0).multiply(G.q); G.q.set(G.q.x + _q.x, G.q.y + _q.y, G.q.z + _q.z, G.q.w + _q.w).normalize(); }
  // (caught in the middle of a stride: into his hand over the first few pictures, not all in one)
  if (G.pop) { G.pop = false; G.off.copy(P[0]).sub(_h).applyQuaternion(G.q).add(G.s).sub(G.p0).negate().clampLength(0, 0.45); } else G.off.multiplyScalar(Math.exp(-dt * 13)); _p.addVectors(G.s, G.off);
  for (let i = 0; i < K.n; i++) if (f.slot[i] >= 0) { P[i].sub(_h).applyQuaternion(G.q).add(_p); q0[i].premultiply(G.q); }
  // the ones he hasn't got: after everything else, a bit late
  for (let a = 0; a < L.length && a < 4; a++) { const l = L[a], D = G.D[a]; if (a === mine && G.pull !== l.j || f.slot[l.j] < 0) { D.on = false; continue; } const J = P[l.j]; _u.copy(DOWN).applyQuaternion(q0[l.j]); if (!D.on) { D.on = true; D.d.copy(_u); D.v.set(0, 0, 0); } const pulled = G.pull === l.j; let kk = 95, cc = 9;
    if (pulled) { _t.subVectors(G.pp, J); if (_t.lengthSq() < 1e-4) _t.copy(_u); _t.normalize(); kk = 420; cc = 34; for (let m = 1; m < l.L.length; m++) { const i = l.L[m]; if (f.slot[i] >= 0) q0[i].slerp(q0[K.parts[i].up], b * 0.9); } } else _t.copy(_u).multiplyScalar(limp ? 0.15 : 0.5).addScaledVector(DOWN, limp ? 0.85 : 0.5).addScaledVector(G.a, -0.012).normalize();
    for (let s = 0; s < n; s++) { _p.subVectors(_t, D.d).multiplyScalar(kk).addScaledVector(D.v, -cc); D.v.addScaledVector(_p, e); D.d.addScaledVector(D.v, e); if (D.d.lengthSq() < 1e-4) D.d.copy(_t); D.d.normalize(); D.v.addScaledVector(D.d, -D.v.dot(D.d)); }
    // (never through the floor: along it)
    const low = (fl + (l.arm ? 0.05 : 0.09) * h - J.y) / l.long; if (!K.flies && !pulled && low > -1 && D.d.y < low) { const y = Math.min(low, 0.3), r = Math.hypot(D.d.x, D.d.z); if (r < 1e-3) { D.d.x = sin(f.yawD); D.d.z = Math.cos(f.yawD); } const w = Math.sqrt(1 - y * y) / Math.max(r, 1e-3); D.d.x *= r < 1e-3 ? 1 : w; D.d.z *= r < 1e-3 ? 1 : w; D.d.y = y; D.d.normalize(); if (D.v.y < 0) D.v.y = 0; }
    _k.setFromUnitVectors(_u, D.d); for (let m = 0; m < l.L.length; m++) { const i = l.L[m]; if (f.slot[i] < 0) continue; q0[i].premultiply(_k); if (m) place(f, i, P[i]); }
    // (and the lower half of it: bent, not through the floor)
    const j = l.L[1], o = l.L[2]; if (o == null || pulled || f.slot[j] < 0 || f.slot[o] < 0 || P[o].y > fl + 0.06 * h) continue; _u.subVectors(P[o], P[j]); const len = _u.length() || 1; _u.divideScalar(len); const y = clamp((fl + 0.07 * h - P[j].y) / len, -1, 0.5), r = Math.hypot(_u.x, _u.z); _t.set(r > 0.02 ? _u.x / r : -sin(f.yawD), 0, r > 0.02 ? _u.z / r : -Math.cos(f.yawD)).multiplyScalar(Math.sqrt(1 - y * y)); _t.y = y; _k.setFromUnitVectors(_u, _t.normalize()); for (let m = 1; m < l.L.length; m++) { const i = l.L[m]; if (f.slot[i] < 0) continue; q0[i].premultiply(_k); if (m > 1) place(f, i, P[i]); } }
  f.pos.copy(P[0]); f.pos.y -= K.hip; f.yWas = f.pos.y; f.fall = 0; }
