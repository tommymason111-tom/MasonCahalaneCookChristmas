// WHAT A SHOT COMES UP AGAINST (dream/guns.js): the park's homes, walls, parked cars, posts and the ground, as they really stand (levels/park.js), Nan's
// own house and fences (sweep.js), and the police (cops.js). Never the family or Teddy: nothing here knows they're there, so everything goes past them.
//   cast(o, d, max)       the first solid thing along a line: { d, point, normal, what }   what: 'ground', 'wall', 'home', 'car', 'nans' (Nan's own: it stops there and nothing's marked), or '' (nothing: out to max)
//   aim(o, d, max, wide)  the police as well, and helped: one of them anywhere within so wide of where it's pointed counts. The same answer, with who
import * as THREE from 'three';
import { sweep } from '../../sweep.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _n = V(), _t = V(), _ray = new THREE.Ray(), CELL = 64, UP = V(0, 1, 0);
const answer = () => ({ d: 0, point: V(), normal: V(0, 1, 0), what: '', who: null, dir: V(), helped: false });
export class Hits {
  constructor(d) { this.d = d; this.room = d.g.room; this.park = this.room.park; this.H = answer(); this.A = answer(); this.sw = {}; const B = this.room.bounds || { x0: -20, x1: 28, z0: -22, z1: 16 }; this.N = { x0: B.x0 - 1, x1: B.x1 + 1, z0: B.z0 - 1, z1: B.z1 + 1 }; }
  // a square of the park's solid things, as turned boxes (worked out once, the first time a shot goes near it)
  boxes(s) { if (s.shotAt) return s.shotAt; const L = [], put = (x, z, ry, w, d, y0, y1, what) => { if (w > 0 && d > 0 && y1 > y0) L.push({ x, z, c: Math.cos(ry), s: Math.sin(ry), w: w / 2, d: d / 2, y0, y1, r: Math.hypot(w, d) / 2, what }); };
    for (const h of s.homes) { const q = h.d.solids || [], c = Math.cos(h.ry), n = Math.sin(h.ry), one = (x0, x1, z0, z1, y0, y1) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; put(h.x + x * c + z * n, h.z - x * n + z * c, h.ry, x1 - x0, z1 - z0, y0, y1, 'home'); };
      if (!q.length) one(-h.d.size[0] / 2, h.d.size[0] / 2, -h.d.size[1] / 2, h.d.size[1] / 2, 0, 3.4); q.forEach((b, i) => one(b.x0, b.x1, b.z0, b.z1, b.y0 || 0, i || (b.y1 || 0) < 2.6 ? b.y1 ?? 2.5 : b.y1 + 0.45)); }      // (the first's the home itself: its roof goes up a bit above its walls)
    for (const w of s.walls) put(w.x, w.z, w.ry, Math.max(w.w, 0.05), Math.max(w.d, 0.05), 0, w.h, 'wall');
    for (const p of s.posts) put(p.x, p.z, 0, p.r * 1.7, p.r * 1.7, 0, 3, 'wall');
    for (const b of s.boxes) { put(b.x, b.z, b.ry, b.w, b.d, 0, b.y1, 'wall'); L[L.length - 1].door = b.door; }
    return s.shotAt = L; }
  // where the ground is along it (steps of a few metres, then closed in on)
  floor(o, d, max) { const P = this.park, at = (t) => o.y + d.y * t - P.ground(o.x + d.x * t, o.z + d.z * t); if (d.y > 0.12) return max; let t0 = 0, a = at(0); if (a <= 0) return max; for (let t = 0; t < max;) { const step = Math.min(max - t, Math.max(1.5, Math.min(5, d.y < -0.02 ? a / -d.y * 0.98 + 0.05 : 5))); t += step; const b = at(t); if (b <= 0) { let lo = t0, hi = t; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (at(m) > 0) lo = m; else hi = m; } return lo; } t0 = t; a = b; } return max; }
  cast(o, d, max = 160, out = this.H) {
    const P = this.park; let best = max, what = ''; _n.set(0, 1, 0); if (P) { best = this.floor(o, d, max); if (best < max) what = 'ground'; }
    if (P) for (const s of P.sq.values()) { const cx = s.x - o.x, cz = s.z - o.z, al = cx * d.x + cz * d.z, h2 = d.x * d.x + d.z * d.z, t = h2 > 1e-6 ? Math.max(0, Math.min(best, al / h2)) : 0, ex = Math.abs(cx - d.x * t), ez = Math.abs(cz - d.z * t); if (ex > CELL * 1.25 || ez > CELL * 1.25) continue;
      for (const b of this.boxes(s)) { if (b.door && b.door.open > 0.3) continue; const h = this.box(b, o, d, best); if (h < best) { best = h; what = b.what; _n.copy(_t); } }
      for (const q of s.things) { if (!q.big || q.taken) continue; CAR.x = q.x; CAR.z = q.z; CAR.c = q.c; CAR.s = q.s; CAR.y0 = (q.y || 0) + 0.15; CAR.y1 = (q.y || 0) + 1.45; const h = this.box(CAR, o, d, best); if (h < best) { best = h; what = 'car'; _n.copy(_t); } } }
    // the family's cars, and Nan's own house, fences and hedges
    const D = this.d.o.driving; if (D && D.cars) for (const c of D.cars) { if (c === D.now) continue; _ray.origin.copy(o); _ray.direction.copy(d); const h = c.rayHit(_ray); if (h < best) { best = h; what = c.stolen ? 'car' : 'nans'; _n.copy(d).negate(); } }
    const N = this.N; let t0 = 0, t1 = best; for (const [a, lo, hi] of [[0, N.x0, N.x1], [1, N.z0, N.z1]]) { const p = a ? o.z : o.x, v = a ? d.z : d.x; if (Math.abs(v) < 1e-7) { if (p < lo || p > hi) t1 = -1; continue; } let u = (lo - p) / v, w = (hi - p) / v; if (u > w) { const q = u; u = w; w = q; } t0 = Math.max(t0, u); t1 = Math.min(t1, w); }
    for (let t = t0; t < t1; t += 12) { const e = Math.min(t1, t + 12); _a.copy(o).addScaledVector(d, t); _b.copy(o).addScaledVector(d, e); if (Math.min(_a.y, _b.y) > 6) continue; if (sweep(this.room, _a, _b, 0.01, this.sw)) { const h = t + (e - t) * this.sw.t; if (h < best) { best = h; what = this.nans(_a.lerp(_b, this.sw.t)) ? 'nans' : 'wall'; if (this.sw.n) _n.copy(this.sw.n); } break; } }
    out.d = best; out.what = what; out.who = null; out.helped = false; out.dir.copy(d); out.point.copy(o).addScaledVector(d, best); if (what === 'ground') out.normal.copy(UP); else out.normal.copy(_n); return out; }
  // one turned box: how far along (Infinity: not), and _t the way that side of it faces. From inside it, it's not there
  box(b, o, d, best) { const dx = o.x - b.x, dz = o.z - b.z, k = -(dx * d.x + dz * d.z); { const h2 = d.x * d.x + d.z * d.z, t = h2 > 1e-6 ? Math.max(0, k / h2) : 0, ex = dx + d.x * t, ez = dz + d.z * t; if (ex * ex + ez * ez > b.r * b.r) return Infinity; }
    const ox = dx * b.c - dz * b.s, oz = dx * b.s + dz * b.c, vx = d.x * b.c - d.z * b.s, vz = d.x * b.s + d.z * b.c; let t0 = -1e9, t1 = best, ax = -1, sg = 0;
    for (let i = 0; i < 3; i++) { const p = i === 0 ? ox : i === 1 ? o.y : oz, v = i === 0 ? vx : i === 1 ? d.y : vz, lo = i === 0 ? -b.w : i === 1 ? b.y0 : -b.d, hi = i === 0 ? b.w : i === 1 ? b.y1 : b.d; if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return Infinity; continue; } let a = (lo - p) / v, c = (hi - p) / v, q = -1; if (a > c) { const m = a; a = c; c = m; q = 1; } if (a > t0) { t0 = a; ax = i; sg = q; } if (c < t1) t1 = c; if (t0 > t1) return Infinity; }
    if (t0 <= 0.001) return Infinity; if (ax === 0) _t.set(sg * b.c, 0, -sg * b.s); else if (ax === 1) _t.set(0, sg, 0); else _t.set(sg * b.s, 0, sg * b.c); return t0; }

  // the police along it, as far as the first wall. wide: how far off (in radians) still counts as pointed at them
  aim(o, d, max = 160, wide = 0) {
    const A = this.cast(o, d, max, this.A), C = this.d.cops; if (!C || !C.rayHit) return A; _ray.origin.copy(o); _ray.direction.copy(d); let h = C.rayHit(_ray, A.d); if (h) { this.took(A, h, d, false); if (!wide || !C.cars || !C.cars.includes(h.who)) return A; } else if (!wide) return A; const hit = !!h; let bd = 0;      // (near enough to one of them: it goes to them, if there's nothing in the way. One of them stood by their car comes before the car)
    let best = null, bk = wide; for (const list of [C.cops, C.cars]) if (list && !(hit && list === C.cars)) for (const c of list) { if (!c.on || c.mode === 'car' || c.mode === 'dead' || c.gone > 0) continue; const car = list === C.cars; if (car) _t.set(c.x, (c.y || c.pos.y) + 0.75, c.z); else if (c.chest) c.chest(_t); else continue; _t.sub(o); const l = _t.length(); if (l > 95 || l < 0.4) continue; _t.divideScalar(l); const cs = _t.dot(d); if (cs < 0.9) continue; const off = Math.max(0, Math.acos(Math.min(1, cs)) - (car ? 1.0 : 0.16) / l) + (car ? 0.012 : 0) + (c.up === false ? 0.02 : 0); if (off < bk) { bk = off; best = c; V2.copy(_t); bd = l; } }
    if (!best || (hit && best.up === false)) return A; const W = this.cast(o, V2, bd); if (W.d < bd - 0.9) return A; _ray.origin.copy(o); _ray.direction.copy(V2); h = C.rayHit(_ray, bd + 1.5); return h && !(hit && h.who !== best) ? this.took(A, h, V2, true) : A; }
  took(A, h, d, helped) { A.d = h.d; A.point.copy(h.point); if (h.normal) A.normal.copy(h.normal); else A.normal.copy(d).negate(); A.who = h.who; A.what = 'who'; A.dir.copy(d); A.helped = helped; return A; }
  // in Nan's plot: things there are hers
  nans(p) { return p.x > HERS.x0 && p.x < HERS.x1 && p.z > HERS.z0 && p.z < HERS.z1; }
}
const HERS = { x0: -14.7, x1: 13.8, z0: -14.0, z1: 7.4 };      // (Nan's: her drive to the side path, and the back hedge to the kerb. levels/sandybay.js)
const V2 = V(), CAR = { x: 0, z: 0, c: 1, s: 0, w: 0.9, d: 2.1, y0: 0.15, y1: 1.45, r: 2.3 };
