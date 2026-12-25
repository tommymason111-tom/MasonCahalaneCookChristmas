// WHAT A SHOT COMES UP AGAINST (dream/guns.js): the park's homes, walls, parked cars and the ground, by what's really drawn there (guns_true.js: or by the rough box of
// one, for the moment or two till its triangles are sorted), trees and lamps by the post they stand on, Nan's own house and fences (sweep.js), and the police (cops.js).
// Never the family or Teddy: nothing here knows they're there, so everything goes past them.
//   cast(o, d, max)       the first solid thing along a line: { d, point, normal, what, on }   what: 'ground', 'wall', 'home', 'car', 'post', 'nans' (Nan's own: it stops there and nothing's marked), or '' (nothing: out to max)
//                         on: the very thing that's drawn there, that a hole can be put in (null: something's there, but only roughly: no hole)
//   (inn, folk: the clubhouse and the neighbours, guns_club.js and guns_folk.js)
//   aim(o, d, max, wide)  the police as well, and helped: one of them anywhere within so wide of where it's pointed counts. The same answer, with who
//                         IF YOU CAN SEE ANY BIT OF ONE OF THEM THERE, IT HITS THEM: their cars stop a shot only where something solid's really drawn, never by the box round them, and glass never does
import * as THREE from 'three';
import * as things from '../../things.js';
import { sweep } from '../../sweep.js';
import { True } from './guns_true.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _n = V(), _t = V(), _ray = new THREE.Ray(), CELL = 64, UP = V(0, 1, 0), _far = V(), _hn = V();
const TRIES = 4, ASKS = 6, RINGS = [0.3, 0.6, 0.95], _pane = V(), _su = V(), _sv = V(), _X = V(1, 0, 0);
const answer = () => ({ d: 0, point: V(), normal: V(0, 1, 0), what: '', who: null, dir: V(), helped: false, on: null, glass: false, wheel: false, tyre: -1, tri: -1, bit: null, pane: null });      // (pane: the first window it goes through on its way to somebody, if that's a car of yours)
export class Hits {
  constructor(d) { this.d = d; this.room = d.g.room; this.park = this.room.park; this.true = new True(d); this.own = { colliders: null, blockers: [], n: -1 }; this.H = answer(); this.A = answer(); this.near = []; this.sw = {}; const B = this.room.bounds || { x0: -20, x1: 28, z0: -22, z1: 16 }; this.N = { x0: B.x0 - 1, x1: B.x1 + 1, z0: B.z0 - 1, z1: B.z1 + 1 }; }
  // a square of the park's solid things, as turned boxes (worked out once, the first time a shot goes near it)
  boxes(s) { if (s.shotAt) return s.shotAt; const L = [], put = (x, z, ry, w, d, y0, y1, what, of = null) => { if (w > 0 && d > 0 && y1 > y0) L.push({ of, x, z, c: Math.cos(ry), s: Math.sin(ry), w: w / 2, d: d / 2, y0, y1, r: Math.hypot(w, d) / 2, what }); };
    for (const h of s.homes) { const q = h.d.solids || [], c = Math.cos(h.ry), n = Math.sin(h.ry), one = (x0, x1, z0, z1, y0, y1) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; put(h.x + x * c + z * n, h.z - x * n + z * c, h.ry, x1 - x0, z1 - z0, y0, y1, 'home', h); };
      if (!q.length) one(-h.d.size[0] / 2, h.d.size[0] / 2, -h.d.size[1] / 2, h.d.size[1] / 2, 0, 3.4); q.forEach((b, i) => one(b.x0, b.x1, b.z0, b.z1, b.y0 || 0, i || (b.y1 || 0) < 2.6 ? b.y1 ?? 2.5 : b.y1 + 0.45)); }      // (the first's the home itself: its roof goes up a bit above its walls)
    for (const w of s.walls) put(w.x, w.z, w.ry, Math.max(w.w, 0.05), Math.max(w.d, 0.05), 0, w.h, 'wall', s);
    // (a post that's only what stops you walking through a bin or a bench: that's no higher than it is, and it's drawn, so its triangles are gone by. The rest are trees and lamps)
    for (const p of s.posts) { let t = null; for (const q of s.things) if (KIND.test(q.id) && Math.abs(q.x - p.x) < 0.8 && Math.abs(q.z - p.z) < 0.8) { t = q; break; } const S = t && things.size(t.id); put(p.x, p.z, 0, p.r * 1.7, p.r * 1.7, 0, S ? S[1] * t.k + (t.y || 0) : 3, 'post', t); }
    for (const b of s.boxes) { put(b.x, b.z, b.ry, b.w, b.d, 0, b.y1, 'wall'); const q = L[L.length - 1]; if (q) q.door = b.door; }
    return s.shotAt = L; }
  // where the ground is along it (steps of a few metres, then closed in on)
  floor(o, d, max) { const P = this.park, at = (t) => o.y + d.y * t - P.ground(o.x + d.x * t, o.z + d.z * t); if (d.y > 0.12) return max; let t0 = 0, a = at(0); if (a <= 0) return max; for (let t = 0; t < max;) { const step = Math.min(max - t, Math.max(1.5, Math.min(5, d.y < -0.02 ? a / -d.y * 0.98 + 0.05 : 5))); t += step; const b = at(t); if (b <= 0) { let lo = t0, hi = t; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (at(m) > 0) lo = m; else hi = m; } return lo; } t0 = t; a = b; } return max; }
  // (in the clubhouse it's what's in there: its own walls, tables and chairs, and out of the doors if they're open. guns_club.js)
  cast(o, d, max = 160, out = this.H) { const I = this.inn; out.bit = null; if (!I || !I.club) return this.past(o, d, max, out); const t = I.in(o) ? I.cast(o, d, max, out) : -1; if (t === 0) return out; if (t > 0) { this.past(_go.copy(o).addScaledVector(d, t), d, Math.max(0.1, max - t), out); out.d += t; return out; } this.past(o, d, max, out); const u = I.door(o, d, out.d); if (u < 0) I.stop(o, d, -u, out); else if (u > 0) { I.cast(_go.copy(o).addScaledVector(d, u), d, Math.max(0.1, max - u), out); out.d += u; } return out; }
  past(o, d, max, out) {
    const P = this.park, T = this.true, D = this.d.o.driving, S = T.cast(o, d, max, D && D.now); let best = max, what = '', on = null, glass = false, wheel = false; _n.set(0, 1, 0); if (S) { best = S.d; what = S.what; on = S.on; glass = S.glass; wheel = S.wheel; _n.copy(S.normal); }
    // (the ground roughly: only where the real one isn't sorted yet, or if there's nothing else at all)
    if (P) { const f = this.floor(o, d, max); if (f < best) { const s = P.sq.get((Math.floor((o.x + d.x * f) / CELL + 0.5) + 500) * 1000 + Math.floor((o.z + d.z * f) / CELL + 0.5) + 500); if (!s || !T.has(s) || !S) { best = f; what = 'ground'; on = null; _n.set(0, 1, 0); } } }
    if (P) for (const s of P.sq.values()) { const cx = s.x - o.x, cz = s.z - o.z, al = cx * d.x + cz * d.z, h2 = d.x * d.x + d.z * d.z, t = h2 > 1e-6 ? Math.max(0, Math.min(best, al / h2)) : 0, ex = Math.abs(cx - d.x * t), ez = Math.abs(cz - d.z * t); if (ex > CELL * 1.25 || ez > CELL * 1.25) continue;
      const inn = T.has(s), built = P.built; for (const b of this.boxes(s)) { if (b.door && b.door.open > 0.3) continue; if (b.of && (b.what === 'home' ? T.hasHome(b.of) : b.what === 'wall' ? inn : T.hasThing(b.of.id))) continue; const h = this.box(b, o, d, best); if (h < best) { if (!b.of && b.what === 'wall' && built && built.some(q => Math.hypot(q.x - b.x, q.z - b.z) < q.r && T.hasBuilt(q))) continue; best = h; what = b.what; on = null; _n.copy(_t); } }
      for (const q of s.things) { if (!q.big || q.taken || T.hasThing(q.id)) continue; CAR.x = q.x; CAR.z = q.z; CAR.c = q.c; CAR.s = q.s; CAR.y0 = (q.y || 0) + 0.15; CAR.y1 = (q.y || 0) + 1.45; const h = this.box(CAR, o, d, best); if (h < best) { best = h; what = 'car'; on = null; _n.copy(_t); } } }
    // the family's cars, and Nan's own house, fences and hedges
    if (D && D.cars) for (const c of D.cars) { if (c === D.now || (c.stolen && (!c.group.visible || T.sorted(c)))) continue; _ray.origin.copy(o); _ray.direction.copy(d); const h = c.rayHit(_ray); if (h < best) { best = h; what = c.stolen ? 'car' : 'nans'; on = null; _n.copy(d).negate(); } }
    const N = this.N; let t0 = 0, t1 = best; for (const [a, lo, hi] of [[0, N.x0, N.x1], [1, N.z0, N.z1]]) { const p = a ? o.z : o.x, v = a ? d.z : d.x; if (Math.abs(v) < 1e-7) { if (p < lo || p > hi) t1 = -1; continue; } let u = (lo - p) / v, w = (hi - p) / v; if (u > w) { const q = u; u = w; w = q; } t0 = Math.max(t0, u); t1 = Math.min(t1, w); }
    for (let t = t0; t < t1; t += 12) { const e = Math.min(t1, t + 12); _a.copy(o).addScaledVector(d, t); _b.copy(o).addScaledVector(d, e); if (Math.min(_a.y, _b.y) > 6) continue; if (sweep(this.hers(), _a, _b, 0.01, this.sw)) { const h = t + (e - t) * this.sw.t; if (h < best) { on = null; best = h; what = this.nans(_a.lerp(_b, this.sw.t)) ? 'nans' : 'wall'; if (this.sw.n) _n.copy(this.sw.n); } break; } }
    if (on && this.nans(out.point.copy(o).addScaledVector(d, best))) on = null; out.on = on; out.glass = glass && !!on; out.wheel = wheel; out.d = best; out.what = what; out.who = null; out.tyre = -1; out.helped = false; out.dir.copy(d); out.point.copy(o).addScaledVector(d, best); out.normal.copy(_n); return out; }
  // Nan's own solid things: without the park's homes, cars and posts, that are in with them as rough boxes for people to walk round (a shot there goes by the real ones)
  hers() { const R = this.room, O = this.own, n = (R.colliders || []).length * 10000 + (R.blockers || []).length; if (O.n !== n) { O.n = n; O.colliders = R.colliders; O.blockers = (R.blockers || []).filter(b => b && !b.park); O.__sweep = null; } return O; }
  // one turned box: how far along (Infinity: not), and _t the way that side of it faces. From inside it, it's not there
  box(b, o, d, best) { const dx = o.x - b.x, dz = o.z - b.z, k = -(dx * d.x + dz * d.z); { const h2 = d.x * d.x + d.z * d.z, t = h2 > 1e-6 ? Math.max(0, k / h2) : 0, ex = dx + d.x * t, ez = dz + d.z * t; if (ex * ex + ez * ez > b.r * b.r) return Infinity; }
    const ox = dx * b.c - dz * b.s, oz = dx * b.s + dz * b.c, vx = d.x * b.c - d.z * b.s, vz = d.x * b.s + d.z * b.c; let t0 = -1e9, t1 = best, ax = -1, sg = 0;
    for (let i = 0; i < 3; i++) { const p = i === 0 ? ox : i === 1 ? o.y : oz, v = i === 0 ? vx : i === 1 ? d.y : vz, lo = i === 0 ? -b.w : i === 1 ? b.y0 : -b.d, hi = i === 0 ? b.w : i === 1 ? b.y1 : b.d; if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return Infinity; continue; } let a = (lo - p) / v, c = (hi - p) / v, q = -1; if (a > c) { const m = a; a = c; c = m; q = 1; } if (a > t0) { t0 = a; ax = i; sg = q; } if (c < t1) t1 = c; if (t0 > t1) return Infinity; }
    if (t0 <= 0.001) return Infinity; if (ax === 0) _t.set(sg * b.c, 0, -sg * b.s); else if (ax === 1) _t.set(0, sg, 0); else _t.set(sg * b.s, 0, sg * b.c); return t0; }

  // the police along it, as far as the first wall. wide: how far off (in radians) still counts as pointed at them
  aim(o, d, max = 160, wide = 0) { const A = this.them(o, d, max, wide); if (this.police) this.police.tyre(A, o, d, max, wide); if (this.folk) this.folk.aim(A, o, d, wide); return A; }      // (or one of their tyres: guns_police.js. A.tyre says which)
  them(o, d, max, wide) {
    const A = this.cast(o, d, max, this.A), C = this.d.cops, P = this.police; A.pane = null; if (!C || !C.running || !P) return A;
    // whoever's in plain sight along it comes first. Glass is no shield (theirs, or a car of yours); nor is anything sat inside one of their cars
    if (A.glass) { this.pane = this.pane || V(); A.pane = this.pane.copy(A.point); } let h = C.person(o, d, A.glass ? this.beyond(o, d, A.d, max) : A.d); if (h && !this.behind(o, d, h.d, h.who)) { if (!C.cars.some(c => c.on && !c.big && P.sat(c, o, d, 0, h.d))) return this.took(A, h, o, d, false); } A.pane = null;      // (somebody sat in it, in front of them: see below)
    const hit = this.theirs(A, o, d, A.d); if (!wide || (hit && !A.who.isCar)) return A;
    // near enough to one of them, and any bit of them to be seen: it goes to them. (Their middle for choice, then whatever of them's showing nearest to it.) Somebody by their car comes before the car
    const L = this.near; let n = 0; for (const c of C.cops) { if (!c.on || c.mode === 'car' || c.mode === 'off' || c.gone > 0 || (hit && c.up === false)) continue; c.chest(_t).sub(o); const l = _t.length(); if (l > 95 || l < 0.4 || _t.dot(d) < l * 0.8) continue; if (Math.acos(Math.min(1, _t.dot(d) / l)) > wide + 1.3 / l) continue;
      const put = (x, y, z, off) => { const e = L[n] || (L[n] = { d: V(), l: 0, off: 0 }); n++; e.l = Math.hypot(x, y, z); e.d.set(x, y, z).divideScalar(e.l); e.off = off; }, worse = c.up === false ? 0.02 : 0;
      { const a = Math.max(0, Math.acos(Math.min(1, _t.dot(d) / l)) - 0.16 / l) + worse; if (a < wide) put(_t.x, _t.y, _t.z, a - 0.02); }
      for (const p of c.c.rag.list) { const q = C.limb(p, o, d); if (q.m < 0.3) continue; const e = Math.sqrt(q.e), off = Math.max(0, e - q.r) / q.m + worse; if (off >= wide) continue; const k = e > 1e-4 ? Math.max(0, e - q.r * 0.6) / e : 0; put(d.x * q.m + (q.x - d.x * q.m) * k, d.y * q.m + (q.y - d.y * q.m) * k, d.z * q.m + (q.z - d.z * q.m) * k, off); } }
    // (what's in the way of it is asked last, and of only so many: that's what takes the time)
    let asks = 0; const to = (l) => { h = C.person(o, V2, l + 0.5); if (!h || asks >= ASKS || this.behind(o, V2, h.d, h.who)) return false; asks++; const W = this.cast(o, V2, h.d), g = W.glass, soil = W.what === 'ground'; if (g) _pane.copy(W.point); const end = g ? this.beyond(o, V2, W.d, h.d) : W.d; if (end < (soil ? Math.min(h.d, l - 0.9) : h.d - 0.05)) return false; if (g) A.pane = (this.pane = this.pane || V()).copy(_pane); this.took(A, h, o, V2, true); return true; };
    if (n) for (let go = 0; go < TRIES; go++) { let b = -1; for (let i = 0; i < n; i++) if (L[i].off < 9 && (b < 0 || L[i].off < L[b].off)) b = i; if (b < 0) break; const e = L[b]; e.off += 9; V2.copy(e.d); if (to(e.l)) return A; }
    // (behind something, but there may be some of them to be seen past the edge of it: round the line, closest first)
    if (n) { _su.crossVectors(d, Math.abs(d.y) > 0.9 ? _X : UP).normalize(); _sv.crossVectors(_su, d); let far = 0; for (let i = 0; i < n; i++) far = Math.max(far, L[i].l); for (const k of RINGS) for (let i = 0; i < 8; i++) { const a = (i + k) * 0.7854, q = k * wide; V2.copy(d).addScaledVector(_su, Math.cos(a) * q).addScaledVector(_sv, Math.sin(a) * q).normalize(); if (to(far)) return A; } }
    // (or to one of their cars, if that's all there is)
    if (hit) return A; let best = null, bk = wide, bd = 0; for (const c of C.cars) { if (!c.on || c.mode === 'dead') continue; _t.set(c.x, (c.y || c.pos.y) + 0.75, c.z).sub(o); const l = _t.length(); if (l > 95 || l < 0.4) continue; _t.divideScalar(l); const cs = _t.dot(d); if (cs < 0.9) continue; const off = Math.max(0, Math.acos(Math.min(1, cs)) - 1.0 / l) + 0.012; if (off < bk) { bk = off; best = c; V2.copy(_t); bd = l; } }
    if (!best) return A; const W = this.cast(o, V2, bd); if (W.d < bd - 0.9 - best.C.W / 2) return A; if (this.theirs(A, o, V2, bd + 1.5)) A.helped = true; return A; }
  // where the first thing is that isn't glass, from a window at d
  beyond(o, d, at, max) { const B = this.B = this.B || answer(); for (let i = 0; i < 6; i++) { at += 0.02; if (at >= max) return max; this.cast(_far.copy(o).addScaledVector(d, at), d, max - at, B); at += B.d; if (!B.glass) return at; } return at; }
  // is one of their cars in the way, as far as l: something of it that's really drawn there, and can't be seen through
  behind(o, d, l, who) { const T = this.true; for (const c of this.d.cops.cars) if (c.on && T.by(c.x, (c.y || 0) + 1, c.z, c.big ? 4 : 3.2, o, d, l) && T.solid(c, o, d, l, who.mode === 'out' || who.mode === 'in') < l) return true; return false; }
  // the nearest of their cars along it, nearer than max, by what's drawn there; or by its box for the moment or two till its triangles are sorted (or the helicopter): into A, and true
  theirs(A, o, d, max) {
    const C = this.d.cops, T = this.true, P = this.police, W = T.W; let bd = max, who = null, on = null, glass = false, wheel = false, tri = -1; _ray.origin.copy(o); _ray.direction.copy(d);
    for (const c of C.cars) { if (!c.on) continue; if (!T.sorted(c)) { const h = c.ray(_ray, bd); if (h) { bd = h.d; who = c; on = null; glass = wheel = false; tri = -1; _hn.copy(h.normal); } continue; }
      W.d = bd; W.on = null; if (T.car(c, o, d, W)) { bd = W.d; who = c; on = W.on; glass = W.glass; wheel = W.wheel; tri = W.tri; _hn.copy(W.normal); } else if (!c.big && P.sat(c, o, d, 0, bd)) { bd = Math.max(0.1, P.far - 0.4); who = c; on = null; glass = wheel = false; tri = -1; _hn.copy(d).negate(); } W.on = null; }      // (nothing there, a window out or a door open, but there's somebody sat behind it)
    const H = this.d.heavy, h = H && H.ray(_ray, bd); if (h) { this.took(A, h, o, d, false); return true; } if (!who) return false;
    A.d = bd; A.point.copy(o).addScaledVector(d, bd); A.normal.copy(_hn); A.who = who; A.what = 'who'; A.on = on; A.glass = glass; A.wheel = wheel; A.tri = tri; A.tyre = -1; A.bit = null; A.dir.copy(d); A.helped = false; return true; }
  took(A, h, o, d, helped) { A.d = h.d; A.point.copy(h.point); if (h.normal) A.normal.copy(h.normal); else A.normal.copy(d).negate(); A.who = h.who; A.what = 'who'; A.on = A.bit = null; A.glass = A.wheel = false; A.tyre = A.tri = -1; A.dir.copy(d); A.helped = helped; return A; }
  // in Nan's plot: things there are hers
  nans(p) { return p.x > HERS.x0 && p.x < HERS.x1 && p.z > HERS.z0 && p.z < HERS.z1; }
}
const HERS = { x0: -14.7, x1: 13.8, z0: -14.0, z1: 7.4 };      // (Nan's: her drive to the side path, and the back hedge to the kerb. levels/sandybay.js)
const KIND = /^op-(bench|bin|bollard|planter)|^statue-planter/, V2 = V(), _go = V(), CAR = { x: 0, z: 0, c: 1, s: 0, w: 0.9, d: 2.1, y0: 0.15, y1: 1.45, r: 2.3 };
