// WHICH WAY THEY'RE GOING (round.js): along the left of a road, round the corner at the end of it and on down another. The roads are walkers.js's own.
//   w = new Way(park)      w.on(e, s, dir): from here.     w.at(d, side, out): the place d metres further on, side metres to the left of the middle: { x, z, ux, uz } (u: which way the road's going there)
//   w.follow(x, z)         they've got to x, z: how far along that is, and on to the next road if it's past the end of this one.      w.find(x, z): the nearest road to there
//   w.left(d)              how far out to the left they can go there and still be on the road
import { net, along } from '../walkers.js';
const _a = { x: 0, z: 0, ux: 0, uz: 0 }, _b = { x: 0, z: 0, ux: 0, uz: 0 }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export class Way {
  constructor(park) { this.P = park; this.e = null; this.s = 0; this.dir = 1; this.n = null; this.nd = 1; this.back = false; }
  on(e, s, dir) { this.e = e; this.s = s; this.dir = dir; this.n = null; this.turned = 0; return this; }
  get rest() { return this.dir > 0 ? this.e.len - this.s : this.s; }
  // the road after this one: straight on more often than not; never one that isn't there (or isn't here yet); back the way they came if there's nothing else
  next() { if (this.n) return this.n; const { at } = net(), n = this.dir > 0 ? this.e.b : this.e.a; along(this.e, this.dir > 0 ? this.e.len : 0, _a); const vx = _a.ux * this.dir, vz = _a.uz * this.dir; let best = null, bk = 0;
    for (const e of at[n]) { if (e === this.e || e.len < 6) continue; const d = e.a === n ? 1 : -1; along(e, d > 0 ? Math.min(4, e.len) : Math.max(0, e.len - 4), _b); if (this.P.road(_b.x, _b.z) < 0.4) continue; const k = Math.random() * (1.4 + (_b.ux * vx + _b.uz * vz) * d); if (k > bk) { bk = k; best = e; this.nd = d; } }
    this.back = !best; if (!best) this.nd = -this.dir; return (this.n = best || this.e); }
  at(d, side, o) { const r = this.rest; let e = this.e, dir = this.dir, s; if (d <= r) s = this.s + d * dir; else { e = this.next(); const over = Math.min(e.len, d - r); dir = this.nd; s = dir > 0 ? over : e.len - over; } along(e, clamp(s, 0, e.len), o); o.ux *= dir; o.uz *= dir; o.x += o.uz * side; o.z -= o.ux * side; return o; }
  follow(x, z) { for (let k = 0; k < 2; k++) { along(this.e, clamp(this.s, 0, this.e.len), _a); this.s += clamp((x - _a.x) * _a.ux + (z - _a.z) * _a.uz, -3, 3); } if (this.rest < 0.4) { const e = this.next(); this.e = e; this.dir = this.nd; this.s = this.dir > 0 ? 0.01 : e.len - 0.01; this.n = null; this.turned = 1; } }
  find(x, z, ux = 0, uz = 0) { let bd = 1e9; for (const e of net().E) for (let k = 2; k < e.L.length; k += 2) { const ax = e.L[k - 2], az = e.L[k - 1], vx = e.L[k] - ax, vz = e.L[k + 1] - az, l = Math.hypot(vx, vz) || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / (l * l), 0, 1), d = Math.hypot(ax + vx * t - x, az + vz * t - z); if (d < bd) { bd = d; this.e = e; this.s = e.cum[k / 2 - 1] + l * t; this.dir = vx * ux + vz * uz < 0 ? -1 : 1; } } this.n = null; return bd; }
  left(d, want = 9) { let o = clamp(this.e.w / 2 - 0.85, 0.3, want); for (let k = 0; k < 4; k++, o *= 0.62) { this.at(d, o, _b); if (this.P.road(_b.x, _b.z) > 0.5) return o; } return 0; }
}
// somewhere for them to be: on a road near you, and not in front of your nose. free(x, z): is there anybody there already?   { e, s, dir }, or null
export function somewhere(N, park, h, free, near = 20, deep = 26) {
  const { E } = net(), car = N.o.car && N.o.car(), sp = N.speed || 0, g = car && car.v < -0.5 ? -1 : 1, f = car ? { x: Math.sin(car.ry) * g, z: Math.cos(car.ry) * g } : N.g.player.fwd, fl = Math.hypot(f.x, f.z) || 1, fast = !!car && sp > 3, lo = fast ? clamp(24 + sp * 1.5, 34, 66) : near, hi = lo + deep; let best = null, bk = 0;
  for (const e of E) { const L = e.L, x0 = Math.min(L[0], L[L.length - 2]) - e.len, x1 = Math.max(L[0], L[L.length - 2]) + e.len; if (h.x < x0 - hi || h.x > x1 + hi || e.len < 9) continue;
    for (let s = 1 + Math.random() * 6; s < e.len; s += 7) { along(e, s, _a); const dx = _a.x - h.x, dz = _a.z - h.z, d = Math.hypot(dx, dz); if (d < lo || d > hi) continue; const a = (dx * f.x + dz * f.z) / (d * fl); if (fast ? a < 0.45 : a > 0.45 && d < 40) continue; if (!free(_a.x, _a.z) || park.road(_a.x, _a.z) < 0.8) continue; const k = Math.random() * (fast && a > 0.85 ? 3 : 1); if (k > bk) { bk = k; best = { e, s, dir: (_a.ux * -dx + _a.uz * -dz) * (fast ? 1 : 1) > 0 ? 1 : -1 }; } } }      // (coming your way)
  return best; }
