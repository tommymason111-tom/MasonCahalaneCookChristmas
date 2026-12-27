// HOW HIGH EVERYTHING IS, for somebody who can fly (body.js). The game only ever knew what stops you on foot: a home out in the park was a shape on the ground, as high as the sky. Here's the top of each of them, roof slopes and all.
//   tops.at(x, z)         how high the top of whatever's there is (the ground, if there's nothing): homes, the clubhouse and the rest, tree trunks, walls, hedges, parked cars, lamp posts. tops.what says what it was
//   tops.leaves(x, y, z)  how deep in a tree's leaves that is (0: not in any)      tops.tree the last tree it found
//   tops.ray(from, dir, far, out)   the first of them that way
// Nan's own house, its garden and Tewkes Road are solid.js's, every triangle of them; this is the park beyond. A home's roof is worked out once for each of the five kinds of home, from its plainest shape, the first time one's near; so's each of the big buildings
import * as THREE from 'three';
import { KINDS } from '../../levels/park_treeshape.js'; import { straight } from '../../pace.js';
const TC = 24, NO = -99;

// the tops of a shape's triangles, on a square grid. (*of: a bit at a time)
const heights = (geo, m, cell) => straight(new Heights().of(geo, m, cell));
class Heights {
  *of(geo, m, cell) {
    const _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], P = geo.attributes.position, I = geo.index, n = I ? I.count : P.count; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; const v = _v[0]; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (m) v.applyMatrix4(m); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); if (i % 4000 === 3999) yield; } yield;
    this.c = cell; this.x0 = x0; this.z0 = z0; const w = this.w = Math.max(1, Math.min(400, Math.ceil((x1 - x0) / cell))), d = this.d = Math.max(1, Math.min(400, Math.ceil((z1 - z0) / cell))), H = this.H = new Float32Array(w * d).fill(NO);
    for (let i = 0; i + 2 < n; i += 3) { if (i % 900 === 897) yield; for (let k = 0; k < 3; k++) { _v[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k); if (m) _v[k].applyMatrix4(m); } const [a, b, c] = _v, D = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(D) < 1e-6) continue;
      const lo = (p, q, r, o) => Math.max(0, Math.floor((Math.min(p, q, r) - o) / cell)), hi = (p, q, r, o, N) => Math.min(N - 1, Math.floor((Math.max(p, q, r) - o) / cell)), e = -0.02;
      for (let j = lo(a.z, b.z, c.z, z0), J = hi(a.z, b.z, c.z, z0, d); j <= J; j++) for (let i2 = lo(a.x, b.x, c.x, x0), X = hi(a.x, b.x, c.x, x0, w); i2 <= X; i2++) { const px = x0 + (i2 + 0.5) * cell, pz = z0 + (j + 0.5) * cell, s = ((b.z - c.z) * (px - c.x) + (c.x - b.x) * (pz - c.z)) / D, t = ((c.z - a.z) * (px - c.x) + (a.x - c.x) * (pz - c.z)) / D, u = 1 - s - t; if (s < e || t < e || u < e) continue; const y = s * a.y + t * b.y + u * c.y, o = j * w + i2; if (y > H[o]) H[o] = y; } } return this; }
  // (between four cells where they're all part of it; else the nearest)
  at(x, z) { const u = (x - this.x0) / this.c - 0.5, v = (z - this.z0) / this.c - 0.5, i = Math.floor(u), j = Math.floor(v), { w, d, H } = this; if (i >= 0 && j >= 0 && i + 1 < w && j + 1 < d) { const o = j * w + i, a = H[o], b = H[o + 1], c = H[o + w], e = H[o + w + 1]; if (Math.max(a, b, c, e) - Math.min(a, b, c, e) < 1.2) { const p = u - i, q = v - j; return (a * (1 - p) + b * p) * (1 - q) + (c * (1 - p) + e * p) * q; } } const a = Math.round(u), b = Math.round(v); return a >= 0 && b >= 0 && a < w && b < d ? H[b * w + a] : NO; }
}

export class Tops {
  constructor(room) { this.room = room; this.P = room.park || null; this.kinds = new Map(); this.big = new Map(); this.what = ''; this.tree = null; this.trees = null; this.from = null; this.o = { x: 0, y: 0, z: 0 }; }
  home(d) { let m = this.kinds.get(d.id); if (!m) { const g = d.far || d.mid || d.near; if (!g) return null; m = heights(g, null, 0.25); this.kinds.set(d.id, m); } return m; }
  build(b) { let m = this.big.get(b); if (m === undefined) { const L = []; b.m[1].updateMatrixWorld(true); b.m[1].traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position && !(o.material && o.material.transparent)) L.push(heights(o.geometry, o.matrixWorld, 0.4)); }); this.big.set(b, m = L); } return m; }
  // (before he's ever put a suit on: the roof of each kind of home there is, and where the trees are. Asked for the first time as he took off, or by whoever was coming for him, each was up to ten thousandths of a second)
  *ahead() { const P = this.P; if (!P) return; for (const h of P.homes || []) { const d = h && h.d, g = d && !this.kinds.has(d.id) && (d.far || d.mid || d.near); if (!g) continue; yield; const m = yield* new Heights().of(g, null, 0.25); if (!this.kinds.has(d.id)) this.kinds.set(d.id, m); } yield; this.wood(); }
  // (the trees, a square of land at a time)
  wood() { const F = this.P.forest; if (!F || this.from === F.cells) return; this.from = F.cells; const M = this.trees = new Map(); for (const c of F.cells) for (const t of c.L) { if (t.small || t.kind >= KINDS.length) continue; const K = KINDS[t.kind], h = K.h * t.k, r = Math.min(K.w * 0.42, K.h * 0.36) * t.k, q = { x: t.x, z: t.z, y: t.y, h, r, cy: t.y + h - r * 1.05, trunk: 0.1 + 0.02 * h }, k = Math.floor(t.x / TC) * 4096 + Math.floor(t.z / TC); let L = M.get(k); if (!L) M.set(k, L = []); L.push(q); } }
  near(x, z) { this.wood(); const O = this.found || (this.found = []); O.length = 0; const M = this.trees; if (!M) return O; const i0 = Math.floor((x - 5) / TC), i1 = Math.floor((x + 5) / TC), j0 = Math.floor((z - 5) / TC), j1 = Math.floor((z + 5) / TC); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = M.get(i * 4096 + j); if (L) for (const t of L) if (Math.abs(t.x - x) < 5 && Math.abs(t.z - z) < 5) O.push(t); } return O; }

  at(x, z, trees = true) {
    const P = this.P, R = this.room; this.what = 'ground'; if (!P) return (R.floorAt ? R.floorAt(x, z) : 0) || 0; let y = P.ground(x, z), seen = null;
    for (const b of P.stops.at(x, z)) { if (b.home) { if (b.home === seen) continue; seen = b.home; const m = this.home(b.home.d); if (!m) continue; const dx = x - b.home.x, dz = z - b.home.z, h = m.at(dx * b.c - dz * b.s, dx * b.s + dz * b.c); if (h > y) { y = h; this.what = 'home'; } continue; }
      if (b.y1 <= y || (b.car && b.car.gone)) continue; const dx = x - b.x, dz = z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; if (u < b.x0 || u > b.x1 || v < b.z0 || v > b.z1) continue; y = b.y1; this.what = b.car ? 'car' : 'wall'; }
    if (P.field('walk', x, z) !== null && P.last) for (const b of P.last.s.boxes) { if (b.y1 <= y) continue; const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > b.r * b.r || Math.abs(dx * b.c - dz * b.s) > b.w / 2 || Math.abs(dx * b.s + dz * b.c) > b.d / 2) continue; y = b.y1; this.what = 'post'; this.post = b; }
    if (P.built) for (const b of P.built) { if ((b.x - x) ** 2 + (b.z - z) ** 2 > b.r * b.r) continue; for (const m of this.build(b)) { const h = m.at(x, z); if (h > y + 0.05) { y = h; this.what = 'building'; } } }
    if (trees) for (const t of this.near(x, z)) if ((t.x - x) ** 2 + (t.z - z) ** 2 < t.trunk * t.trunk && t.y + t.h * 0.6 > y) { y = t.y + t.h * 0.6; this.what = 'tree'; this.tree = t; }
    return y; }
  leaves(x, y, z) { if (!this.P) return 0; let k = 0; for (const t of this.near(x, z)) { const d = Math.hypot(x - t.x, y - t.cy, z - t.z); if (d < t.r && 1 - d / t.r > k) { k = 1 - d / t.r; this.tree = t; } } return k; }

  // (a step at a time, then closer and closer to where it went in)
  ray(from, dir, far, out) {
    if (!this.P) return null; let was = 0; const hit = (d) => { const x = from.x + dir.x * d, y = from.y + dir.y * d, z = from.z + dir.z * d; if (y > 17 && dir.y >= 0) return -1; if (y > 17) return 0; if (y <= this.at(x, z)) return 1; if (this.leaves(x, y, z) > 0) { this.what = 'leaves'; return 1; } return 0; };
    if (hit(0) > 0) was = 0.6; for (let d = was + 0.4; d <= far; d += 0.4) { const h = hit(d); if (h < 0) return null; if (!h) { was = d; continue; } let a = was, b = d; for (let i = 0; i < 5; i++) { const m = (a + b) / 2; if (hit(m) > 0) b = m; else a = m; } hit(b); const what = this.what; out.d = a; out.x = from.x + dir.x * a; out.y = from.y + dir.y * a; out.z = from.z + dir.z * a; out.what = what; out.tree = what === 'tree' || what === 'leaves' ? this.tree : null; this.facing(out, dir); out.what = what; return out; } return null; }
  facing(o, dir) { const e = 0.3; if (o.what === 'leaves') { const t = o.tree, l = Math.hypot(o.x - t.x, o.y - t.cy, o.z - t.z) || 1; o.nx = (o.x - t.x) / l; o.ny = (o.y - t.cy) / l; o.nz = (o.z - t.z) / l; return; } const x = this.at(o.x + e, o.z, false) - this.at(o.x - e, o.z, false), z = this.at(o.x, o.z + e, false) - this.at(o.x, o.z - e, false); if (Math.hypot(x, z) > 1.6) { const l = Math.hypot(x, z); o.nx = -x / l; o.ny = 0; o.nz = -z / l; } else { const l = Math.hypot(x, z, 2 * e); o.nx = -x / l; o.ny = 2 * e / l; o.nz = -z / l; } if (o.nx * dir.x + o.ny * dir.y + o.nz * dir.z > 0) { o.nx = -dir.x; o.ny = -dir.y; o.nz = -dir.z; } }
}
