// WHAT'S REALLY DRAWN THERE (dream/guns_hits.js): a line against the very triangles of the park's ground, garden walls, homes, cars, benches and bins, so a shot
// lands on what you can see and not on the rough boxes that stop people walking through things; and the bullet holes, which are only ever put on one of those.
//
//   tick(at)               each picture: a little more of the sorting it needs (a thousandth of a second at most), for whatever's nearest
//   cast(o, d, max, W)     the first of them along a line, nearer than max: W { d, normal, what, on } or null. knows(what, it): is that one sorted yet? (if not, go by its box)
//   hole(p, n, on, ...)    a mark left there: it goes where that goes (a car being driven, a door opening), hides when that isn't drawn and goes for good when that does
//
// The triangles of a thing are sorted into boxes within boxes once (a tree of them), a few at a time; after that a line only looks at the handful it goes by.
import * as THREE from 'three';
import * as things from '../../things.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), LEAF = 6, SLICE = 0.9, HOLES = 64, STAY = 45;
const _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _o = V(), _d = V(), _v = V(), _t = V(), _u = V(), _c = V(), HARD = /^pc-car|^op-(bench|bin|bollard|planter)|^statue-planter/;

// ---------------------------------------------------------------- one shape, sorted
class Tree {
  constructor(geo, from = 0, count = Infinity) { const p = geo.attributes.position, I = geo.index; this.geo = geo; this.v = p.version; this.done = false; this.t = 0; this.tri = -1; const n = this.n = Math.floor(Math.min(I ? I.count : p.count, count) / 3); if (p.array instanceof Float32Array && !p.isInterleavedBufferAttribute) this.P = p.array; else { this.P = new Float32Array(p.count * 3); this.from = p; }
    this.I = I ? I.array : null; this.O = new Uint32Array(n); for (let i = 0; i < n; i++) this.O[i] = from + i * 3; const m = Math.max(1, Math.ceil(n / (LEAF / 2)) * 2); this.B = new Float32Array(m * 6); this.L = new Int32Array(m * 2); this.work = this.build(); }
  at(i) { return (this.I ? this.I[i] : i) * 3; }
  * build() {
    if (this.from) { const p = this.from, a = this.P; for (let i = 0; i < p.count; i++) { a[i * 3] = p.getX(i); a[i * 3 + 1] = p.getY(i); a[i * 3 + 2] = p.getZ(i); if ((i & 255) === 255) yield 256; } this.from = null; }
    const { P, O, B, L, n } = this, C = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const a = this.at(O[k]), b = this.at(O[k] + 1), c = this.at(O[k] + 2); for (let q = 0; q < 3; q++) C[k * 3 + q] = P[a + q] + P[b + q] + P[c + q]; if ((k & 255) === 255) yield 256; }
    const K = new Uint32Array(n); for (let k = 0; k < n; k++) K[k] = k; const todo = [0, 0, n]; let used = 1;      // (K: which triangle, by its place in C; put into O's order at the end)
    while (todo.length) { const hi = todo.pop(), lo = todo.pop(), at = todo.pop(), b = at * 6; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, cx0 = Infinity, cy0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cy1 = -Infinity, cz1 = -Infinity;
      for (let k = lo; k < hi; k++) { const t = K[k], c = t * 3; for (let q = 0; q < 3; q++) { const i = this.at(O[t] + q), x = P[i], y = P[i + 1], z = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } const x = C[c], y = C[c + 1], z = C[c + 2]; if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y; if (z < cz0) cz0 = z; if (z > cz1) cz1 = z; }
      B[b] = x0; B[b + 1] = y0; B[b + 2] = z0; B[b + 3] = x1; B[b + 4] = y1; B[b + 5] = z1; const m = hi - lo; if (m <= LEAF) { L[at * 2] = lo; L[at * 2 + 1] = m; yield m; continue; }
      const ex = cx1 - cx0, ey = cy1 - cy0, ez = cz1 - cz0, ax = ex > ey ? (ex > ez ? 0 : 2) : ey > ez ? 1 : 2, mid = (lo + hi) >> 1; let l = lo, r = hi - 1; while (l < r) { const pv = C[K[(l + r) >> 1] * 3 + ax]; let i = l, j = r; while (i <= j) { while (C[K[i] * 3 + ax] < pv) i++; while (C[K[j] * 3 + ax] > pv) j--; if (i <= j) { const w = K[i]; K[i++] = K[j]; K[j--] = w; } } if (mid <= j) r = j; else if (mid >= i) l = i; else break; }
      L[at * 2] = used; L[at * 2 + 1] = 0; todo.push(used, lo, mid, used + 1, mid, hi); used += 2; yield m * 2; }
    const o = new Uint32Array(n); for (let k = 0; k < n; k++) o[k] = O[K[k]]; this.O = o; this.done = true; }
  // how far along (in this shape's own frame; d needn't be a metre long): Infinity if it's missed. Only the side of a triangle that's drawn counts, unless both are
  ray(ox, oy, oz, dx, dy, dz, max, both = false) {
    const { P, O, B, L } = this, ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let best = max, tri = -1, sp = 0; STACK[sp++] = 0;
    while (sp) { const at = STACK[--sp], b = at * 6; let a = (B[b] - ox) * ix, c = (B[b + 3] - ox) * ix, t0 = a < c ? a : c, t1 = a < c ? c : a; a = (B[b + 1] - oy) * iy; c = (B[b + 4] - oy) * iy; { const l = a < c ? a : c, h = a < c ? c : a; if (l > t0) t0 = l; if (h < t1) t1 = h; } a = (B[b + 2] - oz) * iz; c = (B[b + 5] - oz) * iz; { const l = a < c ? a : c, h = a < c ? c : a; if (l > t0) t0 = l; if (h < t1) t1 = h; } if (!(t1 >= t0 - 1e-6) || t1 < 0 || t0 > best) continue;
      const n = L[at * 2 + 1], f = L[at * 2]; if (!n) { STACK[sp++] = f; STACK[sp++] = f + 1; continue; }
      for (let k = f; k < f + n; k++) { const i = this.at(O[k]), j = this.at(O[k] + 1), q = this.at(O[k] + 2), e1x = P[j] - P[i], e1y = P[j + 1] - P[i + 1], e1z = P[j + 2] - P[i + 2], e2x = P[q] - P[i], e2y = P[q + 1] - P[i + 1], e2z = P[q + 2] - P[i + 2], px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (both ? Math.abs(det) < 1e-12 : det < 1e-12) continue;
        const inv = 1 / det, sx = ox - P[i], sy = oy - P[i + 1], sz = oz - P[i + 2], u = (sx * px + sy * py + sz * pz) * inv; if (u < -1e-5 || u > 1.00001) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < -1e-5 || u + v > 1.00001) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 1e-4 && t < best) { best = t; tri = O[k]; } } }
    this.tri = tri; return tri < 0 ? Infinity : best; }
  // which way that one faces
  face(out) { const P = this.P, i = this.at(this.tri), j = this.at(this.tri + 1), k = this.at(this.tri + 2), ax = P[j] - P[i], ay = P[j + 1] - P[i + 1], az = P[j + 2] - P[i + 2], bx = P[k] - P[i], by = P[k + 1] - P[i + 1], bz = P[k + 2] - P[i + 2]; return out.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx).normalize(); }
}
const STACK = new Int32Array(96);

// where a thing stood about the park is (they're written down as a turn, a size and a spot, and drawn by the hundred)
const spot = (t, out) => { const k = t.k; return out.set(t.c, 0, t.s, t.x, 0, k, 0, t.y || 0, -t.s, 0, t.c, t.z, 0, 0, 0, 1); };

export class True {
  constructor(d) { this.d = d; this.park = d.g.room.park; this.trees = new WeakMap(); this.todo = []; this.now = null; this.lookT = 0; this.cars = new WeakMap(); this.cop = new WeakMap(); this.firm = new WeakMap(); this.H = []; this.quads = null; this.W = { d: 0, normal: V(), what: '', on: null }; }
  // ---------------------------------------------------------------- the sorting
  tree(geo, from = 0, count = Infinity, soon = false) { if (!geo || !geo.attributes.position || !geo.attributes.position.array) return null; let t = this.trees.get(geo); if (t && t.v !== geo.attributes.position.version) { this.trees.delete(geo); t = null; } if (!t) { t = new Tree(geo, from, count); this.trees.set(geo, t); this.todo.push(t); } if (t.done) return t; if (soon && this.todo[0] !== t) { const i = this.todo.indexOf(t); if (i > 0) { this.todo.splice(i, 1); this.todo.unshift(t); } } return null; }
  square(s, soon) { const [f, c, n] = s.n; return this.tree(s.mesh.geometry, f, c + n, soon); }
  thing(id, soon) { const L = HARD.test(id) && things.parts(id); return L ? this.tree(L[0][0], 0, Infinity, soon) : null; }
  tick(at) {
    const t0 = performance.now(); if (this.park && --this.lookT <= 0) { this.lookT = 24; const P = this.park, x = at.x, z = at.z; for (const s of P.sq.values()) { if (Math.max(Math.abs(s.x - x), Math.abs(s.z - z)) < 62) this.square(s); for (const h of s.homes) if (h.d.near && Math.hypot(h.x - x, h.z - z) < 60) this.tree(h.d.near); } for (const id of KINDS) this.thing(id); if (P.built) for (const b of P.built) if (Math.hypot(b.x - x, b.z - z) < b.r + 40) this.each(b.m[0], (m) => { this.tree(m.geometry); });
      for (const L of [this.d.o.driving && this.d.o.driving.cars, this.d.cops && this.d.cops.cars]) if (L) for (const c of L) if ((c.stolen || c.isCar) && Math.hypot(c.x - x, c.z - z) < 45) { if (c.big) { if (c.near) for (const id of VAN) this.tree(c.paint.shape(id)); continue; } for (const m of this.bits(c)) this.tree(m.geometry); if (c.isCar && !c.big) this.tree(c.shut.geometry); } }
    while (this.todo.length) { const T = this.todo[0]; let k = 999; while (!T.done) { if (k > 500) { if (performance.now() - t0 > SLICE) break; k = 0; } const w = T.work.next(); if (w.done) break; k += w.value; } if (!T.done) return; T.work = null; this.todo.shift(); if (performance.now() - t0 > SLICE) return; } }
  each(o, fn) { if (o.isMesh && !Array.isArray(o.material) && !o.material.transparent) fn(o); for (const c of o.children) this.each(c, fn); }
  // the pieces of a car that a shot can meet, found once: [mesh, ...]. (What's only a picture or a light is left out)
  bits(c) { let L = this.cars.get(c); if (L && L.n === count(c)) return L; L = []; const mine = c.isCar ? c : null, go = (o) => { if (o.isSprite || o.name === 'indicators' || /^gun /.test(o.name)) return; if (o.isMesh && o.geometry && o.geometry.index && o.geometry.index.count > 90 && !Array.isArray(o.material) && o.material.blending !== THREE.AdditiveBlending && !(o.material.transparent && o.material.isMeshBasicMaterial)) { L.push(o); if (mine) this.cop.set(o, c); } for (const q of o.children) go(q); }; go(c.isCar ? c.apart : c.group); if (c.isCar && c.wheels) L.push(c.wheels); L.n = count(c); this.cars.set(c, L); return L; }

  // ---------------------------------------------------------------- a line
  // one shape in its place (M: how it's put there; its size the same every way). True if it's nearer than what's in W
  one(T, M, o, d, W, both) { _i.copy(M).invert(); _o.copy(o).applyMatrix4(_i); _d.copy(d).transformDirection(_i); const k = _v.setFromMatrixColumn(M, 0).length(), t = T.ray(_o.x, _o.y, _o.z, _d.x, _d.y, _d.z, W.d / k, both); if (t === Infinity) return false; W.d = t * k; W.tri = T.tri; T.face(W.normal).transformDirection(M); if (both && W.normal.dot(d) > 0) W.normal.negate(); return true; }
  by(x, y, z, r, o, d, max) { const dx = x - o.x, dy = y - o.y, dz = z - o.z, k = dx * d.x + dy * d.y + dz * d.z; if (k < -r || k > max + r) return false; return dx * dx + dy * dy + dz * dz - k * k < r * r; }
  cast(o, d, max, skip = null) {
    const W = this.W, P = this.park; W.d = max; W.what = ''; W.on = null; W.glass = W.wheel = false; if (!P) return null;
    for (const s of P.sq.values()) { const cx = s.x - o.x, cz = s.z - o.z, h2 = d.x * d.x + d.z * d.z, t = h2 > 1e-6 ? Math.max(0, Math.min(W.d, (cx * d.x + cz * d.z) / h2)) : 0; if (Math.abs(cx - d.x * t) > 80 || Math.abs(cz - d.z * t) > 80) continue;
      const T = this.square(s, t < 60); if (T && this.one(T, s.mesh.matrixWorld, o, d, W)) { W.what = W.normal.y > 0.7 ? 'ground' : 'wall'; W.on = STILL; }
      for (const h of s.homes) { if (!h.d.near || !this.by(h.x, 1.8, h.z, h.r, o, d, W.d)) continue; const Q = this.tree(h.d.near, 0, Infinity, true); if (Q && this.one(Q, h.m, o, d, W)) { W.what = 'home'; W.on = STILL; } }
      for (const t of this.hard(s)) { if (!this.by(t.x, (t.y || 0) + 0.5, t.z, 1.3 * t.k, o, d, W.d)) continue; const Q = this.thing(t.id, true); if (Q && this.one(Q, spot(t, _m), o, d, W)) { W.what = 'wall'; W.on = STILL; } } }
    for (const t of this.parked()) { if (t.taken || !this.by(t.x, (t.y || 0) + 0.7, t.z, 2.6, o, d, W.d)) continue; const Q = this.thing(t.id, true); if (Q && this.one(Q, spot(t, _m), o, d, W)) { W.what = 'car'; W.on = t; } }
    if (P.built) for (const b of P.built) if (this.by(b.x, 2, b.z, b.r + 1, o, d, W.d)) this.each(b.m[0], (m) => { const Q = this.tree(m.geometry, 0, Infinity, true); if (Q && this.one(Q, m.matrixWorld, o, d, W, m.material.side === THREE.DoubleSide)) { W.what = 'home'; W.on = m.name === 'park: door' ? m : STILL; } });
    const D = this.d.o.driving; if (D && D.cars) for (const c of D.cars) if (c.stolen && c !== skip && c.group.visible) this.car(c, o, d, W);
    return W.on ? W : null; }
  // the benches, bins and such of one square, found once
  hard(s) { let L = this.firm.get(s); if (!L || L.n !== s.things.length) { L = s.things.filter(t => !t.big && HARD.test(t.id)); L.n = s.things.length; this.firm.set(s, L); } return L; }
  // every parked car there is (the whole park's list once it's in, the squares' own till then)
  parked() { const P = this.park; if (P.cars) return P.cars; const L = this.few || (this.few = []); L.length = 0; for (const s of P.sq.values()) for (const t of s.things) if (t.big && /^pc-car/.test(t.id)) L.push(t); return L; }
  // a real one, that's been touched (or the police's): each of its pieces wherever it is now, its doors open or shut
  car(c, o, d, W, panes = true) { if (c.big) return this.van(c, o, d, W); if (!this.by(c.x, (c.y || 0) + 0.8, c.z, 3.2, o, d, W.d)) return false; let any = false; for (const m of this.bits(c)) { if (!(c.isCar || shown(m, c.group))) continue; const T = this.tree(m.geometry, 0, Infinity, true); if (!T) continue; const glass = m.material.transparent; if (glass && !panes) continue; for (let i = 0, n = m.isInstancedMesh ? m.count : 1; i < n; i++) { let M = m.matrixWorld; if (m.isInstancedMesh) { m.getMatrixAt(i, _t2); M = _t2.premultiply(m.matrixWorld); } if (this.one(T, M, o, d, W, glass)) { any = true; W.what = 'car'; W.on = m; W.glass = glass; W.wheel = m.isInstancedMesh && m.count > 1; } } } return any; }
  // how far along it something of one of the police's cars is in the way, that can't be seen through: not its glass; and (cosy: it's somebody half in or half out of it) nothing that's inside it, a steering wheel or a seat back's no shield. Infinity: nothing
  solid(c, o, d, max, cosy) { const W = this.W, k0 = W.d, o0 = W.on, g0 = W.glass, w0 = W.what, h0 = W.wheel; _sn.copy(W.normal); let at = 0, out = Infinity; for (let i = 0; i < 6 && at < max; i++) { W.d = max - at; _so.copy(o).addScaledVector(d, at); if (!this.car(c, _so, d, W, false)) break; at += W.d; if (cosy && !c.big && this.police && this.police.inside(c, _so.copy(o).addScaledVector(d, at))) { at += 0.01; continue; } out = at; break; } W.d = k0; W.on = o0; W.glass = g0; W.what = w0; W.wheel = h0; W.normal.copy(_sn); return out; }
  // the armoured van: the one drawing, its shell, its back doors and its wheels each on a bone of their own. (It's got no glass that can be seen through, and nothing on it to put a hole in)
  van(c, o, d, W) { if (!c.near || !this.by(c.x, (c.y || 0) + 1.2, c.z, 4, o, d, W.d)) return false; let any = false; for (let i = 0; i < VAN.length; i++) { const T = this.tree(c.paint.shape(VAN[i]), 0, Infinity, true); if (T && this.one(T, c.near.bones[i].matrixWorld, o, d, W)) { any = true; W.what = 'car'; W.on = null; W.glass = false; W.wheel = i > 2; } } return any; }
  // is what's drawn there sorted yet? (then what cast() said about it is all there is to say)
  has(s) { const [f, c, n] = s.n, T = this.trees.get(s.mesh.geometry); void f; void c; void n; return !!(T && T.done); }
  hasHome(h) { const T = h.d.near && this.trees.get(h.d.near); return !!(T && T.done); }
  hasThing(id) { const L = HARD.test(id) && things.parts(id), T = L && this.trees.get(L[0][0]); return !!(T && T.done); }
  sorted(c) { if (c.big) { if (!c.near) return false; for (const id of VAN) { const T = this.trees.get(c.paint.shape(id)); if (!T || !T.done) return false; } return true; } for (const m of this.bits(c)) { const T = this.trees.get(m.geometry); if (!T || !T.done) return false; } return true; }
  hasBuilt(b) { let ok = true; this.each(b.m[0], (m) => { const T = this.trees.get(m.geometry); if (!T || !T.done) ok = false; }); return ok; }

  // ---------------------------------------------------------------- the holes
  // how big a mark there's room for there: something drawn behind the middle of it, and behind its four sides, within 2 cm of flat. 0: none
  room(p, n, on, size) { _t.crossVectors(n, Math.abs(n.y) > 0.9 ? X : UP).normalize(); _u.crossVectors(n, _t); for (const k of size > 0.5 ? BIG : SMALL) { const r = size * k * 0.34; let ok = true; for (let i = 0; i < 5 && ok; i++) { _c.copy(p).addScaledVector(n, 0.05); if (i) _c.addScaledVector(i < 3 ? _t : _u, i & 1 ? r : -r); ok = this.back(_c, n, on); } if (ok) return size * k; } return 0; }
  back(o, n, on) { const W = this.W, k0 = W.d, w0 = W.what, o0 = W.on; _bn.copy(W.normal); W.d = 0.07; const d = _bd.copy(n).negate(); let ok = false; if (on === STILL) { const P = this.park; for (const s of P.sq.values()) { if (Math.abs(s.x - o.x) > 34 || Math.abs(s.z - o.z) > 34) continue; const T = this.square(s); if (T && this.one(T, s.mesh.matrixWorld, o, d, W)) ok = true; } if (!ok) for (const s of P.sq.values()) if (Math.abs(s.x - o.x) < 50 && Math.abs(s.z - o.z) < 50) { for (const h of s.homes) if (h.d.near && this.by(h.x, 1.8, h.z, h.r, o, d, 0.1)) { const Q = this.tree(h.d.near); if (Q && this.one(Q, h.m, o, d, W)) ok = true; } for (const t of this.hard(s)) if (this.by(t.x, (t.y || 0) + 0.5, t.z, 1.3 * t.k, o, d, 0.1)) { const Q = this.thing(t.id); if (Q && this.one(Q, spot(t, _m), o, d, W)) ok = true; } }
      if (!ok && P.built) for (const b of P.built) if (this.by(b.x, 2, b.z, b.r + 1, o, d, 0.1)) this.each(b.m[0], (m) => { const Q = this.tree(m.geometry); if (Q && this.one(Q, m.matrixWorld, o, d, W, m.material.side === THREE.DoubleSide)) ok = true; }); }
    else if (on.isMesh) { const T = this.tree(on.geometry); ok = !!(T && this.one(T, this.place(on, _t2), o, d, W, on.material.transparent)); } else { const Q = this.thing(on.id); ok = !!(Q && this.one(Q, spot(on, _m), o, d, W)); }
    const f = W.normal.dot(n); W.d = k0; W.what = w0; W.on = o0; W.normal.copy(_bn); return ok && f > 0.8; }
  place(m, out) { if (m.isInstancedMesh) { m.getMatrixAt(0, out); return out.premultiply(m.matrixWorld); } return out.copy(m.matrixWorld); }
  where(on, out) { return on === STILL ? null : on.isMesh ? this.place(on, out) : spot(on, out); }
  // p, n: where, and which way it faces; on: what cast() said it's on; q: one of guns_fx.js's bits, the marks' own (kept as long as it's wanted). False if there's no room for one
  hole(fx, p, n, on, size, cell, col, life = STAY) { const s = this.room(p, n, on, size); if (!s) return false; let h = this.H.length < HOLES ? null : this.H.shift(); if (h) fx.free(h.q); else h = { q: null, on: null, p: V(), n: V(), geo: null, v: 0, t: 0, a: 1, x: 0, z: 0 }; const q = h.q = fx.pin(cell, p, s); q.how = 2; q.d.copy(n); q.r = col[0]; q.g = col[1]; q.b = col[2]; h.a = q.a = col[3]; h.on = on; h.t = life; h.p.copy(p); h.n.copy(n); h.geo = on.isMesh ? on.geometry : null; h.v = h.geo ? h.geo.attributes.position.version : 0; { const c = on.isMesh && this.cop.get(on); if (c) { h.x = c.x; h.z = c.z; } } const M = this.where(on, _m); if (M) { _i.copy(M).invert(); h.p.applyMatrix4(_i); h.n.transformDirection(_i); } { const c = h.geo && this.cop.get(on); h.ajar = !!(c && c.ajar && this.hid(c, h)); } this.set(h); this.H.push(h); return true; }
  // (one of the police's with a door open: is that bit still to be seen once they're shut? The pieces of it are all in the shut one's own place, when they are)
  hid(c, h) { const T = this.trees.get(c.shut.geometry); if (!T || !T.done) return true; _pp.copy(h.p).addScaledVector(h.n, 0.04); const t = T.ray(_pp.x, _pp.y, _pp.z, -h.n.x, -h.n.y, -h.n.z, 0.07); return t === Infinity; }
  set(h) { const q = h.q, M = this.where(h.on, _m); if (M) { q.p.copy(h.p).applyMatrix4(M); q.d.copy(h.n).transformDirection(M); } else { q.p.copy(h.p); q.d.copy(h.n); } q.p.addScaledVector(q.d, 0.004); }
  // each picture: gone with what they're on, or along with it
  update(dt, fx, at) { const L = this.H; for (let i = L.length - 1; i >= 0; i--) { const h = L[i], on = h.on; h.t -= dt; let out = h.t <= 0, see = true; if (on === STILL && Math.max(Math.abs(h.p.x - at.x), Math.abs(h.p.z - at.z)) > 58) out = true;      // (that far off its bit of the park may not even be there any more)
     
      if (!out && on !== STILL) { if (on.isMesh) { const c = this.cop.get(on); if (on.geometry !== h.geo || h.geo.attributes.position.version !== h.v || !top(on, this.d.g.scene) || (c && (!c.on || Math.hypot(c.x - h.x, c.z - h.z) > 5))) out = true; else if (c) { see = !!c.isNear && (!h.ajar || c.ajar); h.x = c.x; h.z = c.z; } else see = shown(on, null); } else if (on.taken) { see = false; const k = this.pass(h, on); if (k < 0 || (h.w = (h.w || 0) + dt) > 3) out = true; else if (k) { h.w = 0; see = true; } } }
      if (out) { h.q = fx.free(h.q); h.on = h.geo = null; L.splice(i, 1); continue; } h.q.a = see ? h.a * Math.min(1, h.t / 3) : 0; } }
  // the very last thing before it's all drawn, once every car's been moved: each hole that's on something that moves put back exactly where it was on it
  follow(fx) { for (const h of this.H) if (h.on !== STILL && h.q && h.q.a > 0) { if (h.on.isMesh) h.on.updateWorldMatrix(true, false); this.set(h); fx.move(h.q); } }
  // a parked car's just become a real one (somebody's laid a hand on it: steal.js): its holes go over to that, if that's got something in the very same place
  pass(h, t) { const D = this.d.steal, c = D && D.cars.find(q => q.T && Math.hypot(q.x - t.x, q.z - t.z) < 0.4); if (!c || c.tucked) return -1; if (!this.sorted(c)) { for (const m of this.bits(c)) this.tree(m.geometry, 0, Infinity, true); return 0; } this.set(h); const q = h.q, n = _pn.copy(q.d), W = this.W; _pp.copy(q.p).addScaledVector(n, 0.06); W.d = 0.10; W.on = null; if (!this.car(c, _pp, _bd2.copy(n).negate(), W) || W.wheel || W.normal.dot(n) < 0.7) { W.on = null; return -1; } const m = h.on = W.on; W.on = null; _pp.addScaledVector(n, -W.d); h.geo = m.geometry; h.v = h.geo.attributes.position.version; _i.copy(this.place(m, _m)).invert(); h.p.copy(_pp).applyMatrix4(_i); h.n.copy(W.normal).transformDirection(_i); return true; }
  clear(fx) { for (const h of this.H) h.q = fx.free(h.q); this.H.length = 0; }
  dispose(fx) { if (fx) this.clear(fx); this.todo.length = 0; }
}
const VAN = ['van', 'van-door', 'van-door-2', 'van-wheel', 'van-wheel', 'van-wheel', 'van-wheel'], _so = V(), _sn = V(), STILL = { still: true }, SMALL = [1, 0.6], BIG = [1, 0.75, 0.5, 0.3], KINDS = ['pc-car-1', 'pc-car-2', 'pc-car-3', 'pc-car-4', 'op-bench', 'op-bin', 'op-bollard', 'op-planter', 'statue-planter'], UP = V(0, 1, 0), X = V(1, 0, 0), _t2 = new THREE.Matrix4(), _bn = V(), _bd = V(), _bd2 = V(), _pn = V(), _pp = V();
// is it, and everything it's part of, being drawn; what it's all part of
const shown = (o, to) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === to) break; } return true; }, top = (o, s) => { for (; o; o = o.parent) if (o === s) return o; return null; }, count = (c) => c.group.children.length * 100 + (c.body ? c.body.children.length : 0);
