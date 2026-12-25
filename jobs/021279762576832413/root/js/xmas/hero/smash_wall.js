// THE WALLS, FOR BREAKING (smash.js). Which bits of the house are walls, which triangles of it are near each of them, and cutting a ragged hole right through the lot.
//
//   W = new Walls(g)              g: the game (main.js)
//   yield* W.build()              once, as the suit goes on, a sliver at a time: every wall, and for every wall a list of the triangles near it (so a punch only ever looks at those)
//   W.at(pos, dir, reach)         the wall in front of a fist -> { run, a, y, side, d } or null
//   W.spot(run, a, open)          the best place near there for a hole you can walk through -> { a, hw, base, top, ... } or null: never over the edge of a doorway or into the wall round the corner
//   yield* W.cut(hole)            works out what's left of every triangle the hole goes through, and swaps it in, one shape at a time
//   W.heal(hole)                  this one back exactly as it was
//
// IT ALWAYS GOES BACK TO THE LAST CORNER. A shape with a hole in it is a copy, stood in for the real one, which is kept as it was, and goes back when its last hole's mended. The few really big ones (a copy's a megabyte or
// more, too much to send to the chip in one go) aren't copied: the triangles in the way are folded up where they are, with what they were written down, and what's left round the edge of them is a little shape of its own.
import * as THREE from 'three';

const BIG = 6e5, THIN = 0.46, NEAR = 0.22, CELL = 0.5, SLACK = 900, TALL = 1.6;
const num = (v, d) => (v == null ? d : v), _b = new THREE.Box3();
const isWall = (b) => b && !b.soft && !b.door && !b.pocket && !b.park && !b.car && b.x0 > -9000 && b.x1 > b.x0 && b.z1 > b.z0;

// ---------------------------------------------------------------- one shape with holes in it
// (indexed ones are the scanned things, all small triangles: only their list's copied, and what's in the way is left out of it whole. The house's own flat walls have no list: they're cut properly)
class Patch {
  constructor(o, own) { this.o = o; this.base = o.geometry; this.was = null; this.side = null; this.holes = new Map(); this.geo = null; this.n = this.base.attributes.position.count; this.used = this.n; this.cap = 0; this.at = new Map(); this.idx = this.base.index || null; if (own && !this.idx && this.bytes() > BIG) { this.was = new Map(); this.used = 0; } }
  get on() { return this.was ? this.base : this.geo; }
  make(more) {      // (a copy with room for `more` corners on the end)
    const b = this.base, g = new THREE.BufferGeometry(), old = this.geo; g.name = b.name; Object.assign(g.userData, b.userData); g.boundingBox = b.boundingBox; g.boundingSphere = b.boundingSphere;
    if (this.was) { this.cap = this.used + more; for (const k in b.attributes) { const a = b.attributes[k], A = new a.array.constructor(this.cap * a.itemSize); if (old) A.set(old.attributes[k].array.subarray(0, this.used * a.itemSize)); const q = new THREE.BufferAttribute(A, a.itemSize, a.normalized); q.gpuType = a.gpuType; g.setAttribute(k, q); } g.setDrawRange(0, this.used); this.geo = g; const o = this.o; if (!this.side) { const m = this.side = new THREE.Mesh(g, o.material); m.name = 'smash edge'; m.userData.live = true; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.layers.mask = o.layers.mask; m.raycast = () => {}; m.matrixAutoUpdate = false; m.matrix.copy(o.matrix); o.parent.add(m); } else this.side.geometry = g; if (old) old.dispose(); return; }
    if (this.idx) { for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setIndex(new THREE.BufferAttribute((old || b).index.array.slice(), 1)); g.userData.shared = true; }
    else { const from = old || b, keep = old ? this.used : this.n; this.cap = keep + more; for (const k in b.attributes) { const a = b.attributes[k], A = new a.array.constructor(this.cap * a.itemSize); A.set(from.attributes[k].array.subarray(0, keep * a.itemSize)); const q = new THREE.BufferAttribute(A, a.itemSize, a.normalized); q.gpuType = a.gpuType; g.setAttribute(k, q); } }
    if (b.groups.length) for (const q of b.groups) g.addGroup(q.start, q.count, q.materialIndex); g.setDrawRange(0, this.idx ? Infinity : this.used); this.geo = g; this.o.geometry = g; if (old) { if (this.idx) for (const k in old.attributes) old.deleteAttribute(k); old.dispose(); } }
  bytes() { let n = 0; if (this.was) return 0; if (this.idx) return this.idx.array.byteLength; for (const k in this.base.attributes) n += this.base.attributes[k].array.byteLength; return n; }
  // the hole's own list: [[triangle, its pieces: numbers in sixes (where, and how much of each corner), corners], ...]
  put(hole, list) { this.holes.set(hole, list); let more = 0; for (const [, p] of list) more += p ? p.length / 3 : 0; if (this.idx) { if (!this.geo) this.make(0); } else if (!this.geo || this.used + more > this.cap) this.make(more + SLACK); for (const [t, p] of list) this.set(t, p); this.sent(); }
  set(t, p) {
    const g = this.geo; if (this.idx) { const I = g.index; if (p === undefined) { for (let k = 0; k < 3; k++) I.array[t * 3 + k] = this.idx.array[t * 3 + k]; } else { const v = I.array[t * 3]; I.array[t * 3 + 1] = v; I.array[t * 3 + 2] = v; } this.lot(I, t * 3, 3); return; }
    if (this.was) { this.fold(t, p); return; } const P = g.attributes.position, B = this.base.attributes, was = this.at.get(t); if (was) { for (let i = was[0]; i < was[0] + was[1]; i++) P.array[i * 3] = P.array[i * 3 + 1] = P.array[i * 3 + 2] = 0; this.lot(P, was[0] * 3, was[1] * 3); this.at.delete(t); }
    if (p === undefined) { for (let k = 0; k < 9; k++) P.array[t * 9 + k] = B.position.array[t * 9 + k]; this.lot(P, t * 9, 9); return; }
    for (let k = 3; k < 9; k++) P.array[t * 9 + k] = P.array[t * 9 + k % 3]; this.lot(P, t * 9, 9); const n = p.length / 3; if (!n) return; const v0 = this.used, i0 = t * 3;
    for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, A = a.array, S = B[k].array, whole = !(A instanceof Float32Array); for (let v = 0; v < n; v++) for (let c = 0; c < s; c++) { const x = S[i0 * s + c] * p[v * 3] + S[(i0 + 1) * s + c] * p[v * 3 + 1] + S[(i0 + 2) * s + c] * p[v * 3 + 2]; A[(v0 + v) * s + c] = whole ? Math.round(x) : x; } this.lot(a, v0 * s, n * s); }
    this.used += n; this.at.set(t, [v0, n]); g.setDrawRange(0, this.used); }
  // (one of the really big ones: the same, but the triangle's folded up in the real one)
  fold(t, p) {
    const g = this.geo, G = g.attributes.position, B = this.base.attributes, P = B.position, was = this.at.get(t); let W = this.was.get(t); if (was) { G.array.fill(0, was[0] * 3, (was[0] + was[1]) * 3); this.lot(G, was[0] * 3, was[1] * 3); this.at.delete(t); }
    if (p === undefined) { if (W) { P.array.set(W, t * 9); this.lot(P, t * 9, 9); this.was.delete(t); } return; } if (!W) { this.was.set(t, W = P.array.slice(t * 9, t * 9 + 9)); for (let k = 3; k < 9; k++) P.array[t * 9 + k] = P.array[t * 9 + k % 3]; this.lot(P, t * 9, 9); }
    const n = p.length / 3; if (!n) return; const v0 = this.used, i0 = t * 3; for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, A = a.array, S = a === G ? W : B[k].array, at = a === G ? 0 : i0 * s, whole = !(A instanceof Float32Array); for (let v = 0; v < n; v++) for (let c = 0; c < s; c++) { const x = S[at + c] * p[v * 3] + S[at + s + c] * p[v * 3 + 1] + S[at + 2 * s + c] * p[v * 3 + 2]; A[(v0 + v) * s + c] = whole ? Math.round(x) : x; } this.lot(a, v0 * s, n * s); } this.used += n; this.at.set(t, [v0, n]); g.setDrawRange(0, this.used); }
  lot(a, from, n) { const L = a.updateRanges, l = L[L.length - 1]; if (l && l.start + l.count === from) l.count += n; else a.addUpdateRange(from, n); a.needsUpdate = true; }
  sent() { const g = this.geo; for (const a of [g.index, ...Object.values(g.attributes), this.was && this.base.attributes.position]) if (a && a.updateRanges.length > 60) { let lo = 1e9, hi = 0; for (const r of a.updateRanges) { if (r.start < lo) lo = r.start; if (r.start + r.count > hi) hi = r.start + r.count; } a.clearUpdateRanges(); a.addUpdateRange(lo, hi - lo); } }
  // (list: what the triangles it shared with other holes are now)
  take(hole, list) { this.holes.delete(hole); if (!this.holes.size) { this.drop(); return true; } let more = 0; for (const [, p] of list) more += p ? p.length / 3 : 0; if (!this.idx && this.used + more > this.cap) this.make(more + SLACK); for (const [t, p] of list) this.set(t, p); this.sent(); return false; }
  drop() { const o = this.o, g = this.geo; if (!g) return; if (this.was) { const P = this.base.attributes.position; for (const [t, W] of this.was) { P.array.set(W, t * 9); this.lot(P, t * 9, 9); } this.sent(); this.was.clear(); this.side.removeFromParent(); this.side = null; g.dispose(); this.geo = null; this.used = 0; this.at.clear(); this.holes.clear(); return; } if (o.geometry === g) o.geometry = this.base; if (this.idx) for (const k in g.attributes) g.deleteAttribute(k); g.dispose(); this.geo = null; this.used = this.n; this.at.clear(); this.holes.clear(); }
}

// ---------------------------------------------------------------- cutting: a piece is numbers in sixes: along the wall, up, through it, and how much of each of its triangle's three corners
const N6 = 6; const half = (p, A, B, C, out) => {      // (what's left of a piece where A * along + B * up + C >= 0)
  const n = p.length / N6; out.length = 0; let k0 = p[(n - 1) * N6] * A + p[(n - 1) * N6 + 1] * B + C, j = (n - 1) * N6; for (let i = 0; i < n; i++) { const q = i * N6, k = p[q] * A + p[q + 1] * B + C; if ((k >= 0) !== (k0 >= 0)) { const t = k0 / (k0 - k); for (let c = 0; c < N6; c++) out.push(p[j + c] + (p[q + c] - p[j + c]) * t); } if (k >= 0) for (let c = 0; c < N6; c++) out.push(p[q + c]); k0 = k; j = q; } return out; };
const deep = (p, s, d, out) => { const n = p.length / N6; out.length = 0; let j = (n - 1) * N6, k0 = (p[j + 2] - d) * s; for (let i = 0; i < n; i++) { const q = i * N6, k = (p[q + 2] - d) * s; if ((k >= 0) !== (k0 >= 0)) { const t = k0 / (k0 - k); for (let c = 0; c < N6; c++) out.push(p[j + c] + (p[q + c] - p[j + c]) * t); } if (k >= 0) for (let c = 0; c < N6; c++) out.push(p[q + c]); k0 = k; j = q; } return out; };
const real = (p) => p.length >= 3 * N6, size = (p) => { let x = 0, y = 0, z = 0; for (let i = 1; i + 1 < p.length / N6; i++) { const a = i * N6, b = a + N6, ax = p[a] - p[0], ay = p[a + 1] - p[1], az = p[a + 2] - p[2], bx = p[b] - p[0], by = p[b + 1] - p[1], bz = p[b + 2] - p[2]; x += ay * bz - az * by; y += az * bx - ax * bz; z += ax * by - ay * bx; } return Math.sqrt(x * x + y * y + z * z) / 2; };
// what's left of a piece once this hole's been knocked through it, on the end of `out`
function through(p, h, out) {
  let a0 = 1e9, a1 = -1e9, y0 = 1e9, y1 = -1e9, d0 = 1e9, d1 = -1e9; for (let i = 0; i < p.length; i += N6) { const a = p[i], y = p[i + 1], d = p[i + 2]; if (a < a0) a0 = a; if (a > a1) a1 = a; if (y < y0) y0 = y; if (y > y1) y1 = y; if (d < d0) d0 = d; if (d > d1) d1 = d; }
  if (a0 >= h.a1 || a1 <= h.a0 || y0 >= h.y1 || y1 <= h.y0 || d0 >= h.d1 || d1 <= h.d0) { out.push(p); return; }
  if (a1 - a0 < 0.09 && y1 - y0 < 0.09) { if (!h.has((a0 + a1) / 2, (y0 + y1) / 2)) out.push(p); return; }      // (too small to be worth cutting: it's in it or it isn't)
  if (d0 < h.d0) { const q = deep(p, -1, h.d0, []); if (real(q)) out.push(q); p = deep(p, 1, h.d0, []); if (!real(p)) return; }
  if (d1 > h.d1) { const q = deep(p, 1, h.d1, []); if (real(q)) out.push(q); p = deep(p, -1, h.d1, []); if (!real(p)) return; }
  // (the plain parts off to the four sides first, so the fiddly bits are only round the edge of it)
  for (const [A, B, C] of [[-1, 0, h.a0], [1, 0, -h.a1], [0, -1, h.y0], [0, 1, -h.y1]]) { const q = half(p, A, B, C, []); if (real(q)) { out.push(q); p = half(p, -A, -B, -C, []); if (!real(p)) return; } }
  const P = h.P, n = P.length / 2, ca = h.ca, cy = h.cy, s1 = [], s2 = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, ux = P[i * 2] - ca, uy = P[i * 2 + 1] - cy, vx = P[j * 2] - ca, vy = P[j * 2 + 1] - cy;
    half(p, -uy, ux, uy * ca - ux * cy, s1); if (!real(s1)) continue; half(s1, vy, -vx, vx * cy - vy * ca, s2); if (!real(s2)) continue;
    const ex = P[j * 2] - P[i * 2], ey = P[j * 2 + 1] - P[i * 2 + 1], q = half(s2, ey, -ex, ex * P[i * 2 + 1] - ey * P[i * 2], []); if (real(q) && size(q) > 1e-6) out.push(q); }
}

export class Walls {
  constructor(g) { this.g = g; this.R = g.room; this.runs = []; this.patches = new Map(); this.done = false; this.n = 0; this.scene = g.scene; }
  floor(x, z) { return this.R.floorAt ? this.R.floorAt(x, z) || 0 : 0; }

  // ---------------------------------------------------------------- finding them
  collect() {
    const L = []; for (const b of this.R.blockers || []) { if (!isWall(b)) continue; const w = b.x1 - b.x0, d = b.z1 - b.z0, n = w < d ? 0 : 2, t = Math.min(w, d), l = Math.max(w, d); if (t > THIN || l < 0.3 || b.y1 == null) continue; const f = this.floor((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2); if (b.y1 - Math.min(f, 0.7) < TALL + 0.1) continue; L.push({ b, n, c: n ? (b.z0 + b.z1) / 2 : (b.x0 + b.x1) / 2, t, a0: n ? b.x0 : b.z0, a1: n ? b.x1 : b.z1, y1: b.y1 }); }
    L.sort((p, q) => p.n - q.n || Math.round((p.c - q.c) / 0.03) || p.a0 - q.a0); const out = [];
    for (const w of L) { const r = out.find(r => r.n === w.n && Math.abs(r.c - w.c) < 0.03 && Math.abs(r.t - w.t) < 0.07 && w.a0 < r.a1 + 0.04 && w.a1 > r.a0 - 0.04); if (r) { r.a0 = Math.min(r.a0, w.a0); r.a1 = Math.max(r.a1, w.a1); r.y1 = Math.max(r.y1, w.y1); r.t = Math.max(r.t, w.t); } else out.push({ n: w.n, c: w.c, t: w.t, a0: w.a0, a1: w.a1, y1: w.y1, tris: new Map(), low: 0 }); }
    this.runs = out.filter(r => r.a1 - r.a0 > 0.95); for (const r of this.runs) { let lo = 9; for (const s of [-1, 1]) for (let a = r.a0 + 0.2; a < r.a1; a += 0.5) lo = Math.min(lo, r.n ? this.floor(a, r.c + s * (r.t / 2 + 0.35)) : this.floor(r.c + s * (r.t / 2 + 0.35), a)); r.low = lo; }
  }
  // the shapes it could be made of
  shapes() { const L = [], doors = new Set((this.R.doors || []).map(d => d && d.group)), rig = this.g.player && this.g.player.rig;
    const go = (o) => { if (!o.visible || o === rig || doors.has(o) || o.isLight || o.isCamera || (o.userData && (o.userData.live || o.userData.loose || o.userData.item)) || /^windy|-batch$|^park|^smash|food batch|tree/.test(o.name)) return;
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && o.geometry && o.geometry.attributes.position) { const g = o.geometry, P = g.attributes.position, m = Array.isArray(o.material) ? o.material[0] : o.material; if (P.array && P.itemSize === 3 && !Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || !a.array) && !g.morphAttributes.position && m && !m.isShaderMaterial && !(g.drawRange.start || g.drawRange.count < 1e9) && !Array.isArray(o.material)) L.push(o); }
      for (const c of o.children) go(c); }; go(this.scene); return L; }
  * build() {
    this.collect(); yield; this.uses = new Map(); this.scene.traverse(o => { if (o.geometry) this.uses.set(o.geometry, (this.uses.get(o.geometry) || 0) + 1); }); yield; const H = this.scene.userData.home, near = new Map(), R = this.runs; let k = 0;
    R.forEach((r, i) => { r.i = i; const x0 = r.n ? r.a0 : r.c - r.t / 2 - NEAR, x1 = r.n ? r.a1 : r.c + r.t / 2 + NEAR, z0 = r.n ? r.c - r.t / 2 - NEAR : r.a0, z1 = r.n ? r.c + r.t / 2 + NEAR : r.a1; r.box = [x0, x1, z0, z1]; for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) { const q = a * 8192 + b; (near.get(q) || near.set(q, []).get(q)).push(i); } });
    if (!R.length) { this.done = true; return; } const X0 = Math.min(...R.map(r => r.box[0])), X1 = Math.max(...R.map(r => r.box[1])), Z0 = Math.min(...R.map(r => r.box[2])), Z1 = Math.max(...R.map(r => r.box[3])), low = Math.min(...R.map(r => r.low)), top = Math.max(...R.map(r => r.low)) + 2.4, mark = new Int32Array(R.length);
    for (const o of this.shapes()) { yield; o.updateWorldMatrix(true, false); const g = o.geometry, P = g.attributes.position.array, I = g.index && g.index.array, n = (I ? I.length : P.length / 3) / 3 | 0, e = o.matrixWorld.elements, L = new Map(); if (g.boundingBox) { _b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (_b.max.x < X0 || _b.min.x > X1 || _b.max.z < Z0 || _b.min.z > Z1 || _b.max.y < low || _b.min.y > top) continue; }
      mark.fill(-1); for (let t = 0; t < n; t++) { if (++k % 400 === 0) yield; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (let c = 0; c < 3; c++) { const i = (I ? I[t * 3 + c] : t * 3 + c) * 3, a = P[i], b = P[i + 1], d = P[i + 2], x = e[0] * a + e[4] * b + e[8] * d + e[12], y = e[1] * a + e[5] * b + e[9] * d + e[13], z = e[2] * a + e[6] * b + e[10] * d + e[14]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        if (y1 < low + 0.004 || y0 > top || x1 < X0 || x0 > X1 || z1 < Z0 || z0 > Z1) continue;
        for (let a = Math.max(Math.floor(x0 / CELL), Math.floor(X0 / CELL)), A = Math.min(Math.floor(x1 / CELL), Math.floor(X1 / CELL)); a <= A; a++) for (let b = Math.max(Math.floor(z0 / CELL), Math.floor(Z0 / CELL)), B = Math.min(Math.floor(z1 / CELL), Math.floor(Z1 / CELL)); b <= B; b++) { const l = near.get(a * 8192 + b); if (l) for (const i of l) { if (mark[i] === t) continue; mark[i] = t; const r = R[i], q = r.box; if (x1 < q[0] || x0 > q[1] || z1 < q[2] || z0 > q[3] || y1 < r.low + 0.004 || y0 > r.low + 2.95) continue; (L.get(i) || L.set(i, []).get(i)).push(t); } } }
      for (const [i, l] of L) R[i].tris.set(o, Uint32Array.from(l)); }
    this.done = true; this.n = k; }

  // ---------------------------------------------------------------- where the hole goes
  at(pos, dir, reach = 0.6) { let best = null; for (const r of this.runs) { const p = r.n ? pos.z : pos.x, v = r.n ? dir.z : dir.x, a = r.n ? pos.x : pos.z, u = r.n ? dir.x : dir.z, off = p - r.c, h = r.t / 2; if (pos.y > r.y1 + 0.3 || pos.y < r.low - 0.3) continue; let t = 0, side = 0;
      if (Math.abs(off) < h + 0.03) side = v > 0 ? -1 : v < 0 ? 1 : Math.sign(off) || 1; else { if (off * v >= 0) continue; t = (Math.abs(off) - h) / Math.abs(v); side = Math.sign(off); if (t > reach) continue; } const A = a + u * t; if (A < r.a0 - 0.05 || A > r.a1 + 0.05 || (Math.abs(v) < 0.3 && t > 0)) continue; if (!best || t < best.t) best = { run: r, a: A, y: pos.y + dir.y * t, side, t }; } return best; }
  // what's in the way of walking through: other walls (never), and furniture (not if it can be helped)
  spot(r, a, open, others) { const want = Math.min(0.68, (r.a1 - r.a0) / 2 - 0.05); if (want < 0.44) return null; const solid = [], h = r.t / 2, box = r.n ? (b) => [b.x0, b.x1, b.z0 - r.c, b.z1 - r.c] : (b) => [b.z0, b.z1, b.x0 - r.c, b.x1 - r.c];
    for (const b of this.R.blockers || []) { if (b.soft || b.x0 < -9000 || (b.y1 ?? 9) < r.low + 0.3) continue; const q = box(b); if (q[1] < a - 2 || q[0] > a + 2 || q[2] > h + 0.7 || q[3] < -h - 0.7) continue; if (q[2] >= -h - 0.06 && q[3] <= h + 0.06 && !b.door) continue; const thin = Math.min(b.x1 - b.x0, b.z1 - b.z0) < THIN && (b.y1 ?? 9) - r.low > TALL; solid.push([...q, thin ? 1 : 0]); }
    let best = null; for (let hw = want; hw >= 0.44; hw -= 0.08) { for (let s = -14; s <= 14; s++) { const c = Math.max(r.a0 + 0.05 + hw, Math.min(r.a1 - 0.05 - hw, a + s * 0.05)); let cost = Math.abs(c - a) + (want - hw) * 2, no = false; for (const o of others) if (Math.abs(o.a - c) < o.hw + hw + 0.12) { no = true; break; } if (no) continue;
        for (const q of solid) { const l = Math.min(q[1], c + hw + (q[4] ? 0.03 : -0.1)) - Math.max(q[0], c - hw - (q[4] ? 0.03 : -0.1)); if (l <= 0) continue; if (q[4] && q[2] < h + 0.12 && q[3] > -h - 0.12) { no = true; break; } cost += l * 1.6; } if (no) continue; if (!best || cost < best.cost - 1e-6) best = { a: c, hw, cost }; } if (best && best.cost < 0.5) break; }
    if (!best) return null; const f = (s, d) => (r.n ? this.floor(best.a, r.c + s * d) : this.floor(r.c + s * d, best.a)), f0 = f(-1, h + 0.35), f1 = f(1, h + 0.35), base = Math.max(f0, f1), top = Math.min(base + 2.16, r.y1 - 0.1); if (top - base < 1.5) return null;
    // (what's hung on it goes with it: a hand's depth out from the wall. But not where something's stood against it: that's not to have its back sliced off)
    const out = (s) => solid.some(q => (s < 0 ? q[3] > -h - 0.3 && q[2] < -h : q[2] < h + 0.3 && q[3] > h) && q[1] > best.a - best.hw && q[0] < best.a + best.hw) ? 0.03 : 0.19;
    return { run: r, n: r.n, c: r.c, t: r.t, a: best.a, hw: best.hw, base, top, f0, f1, r0: -h - out(-1), r1: h + out(1) }; }

  // ---------------------------------------------------------------- the cut
  piece(o, t, holes) { const S0 = o.userData.__smash, g = S0 ? S0.base : o.geometry, W = S0 && S0.was && S0.was.get(t), P = W || g.attributes.position.array, I = g.index && g.index.array, e = o.matrixWorld.elements, h = holes[0], p = []; for (let c = 0; c < 3; c++) { const i = (W ? c : I ? I[t * 3 + c] : t * 3 + c) * 3, a = P[i], b = P[i + 1], d = P[i + 2], x = e[0] * a + e[4] * b + e[8] * d + e[12], y = e[1] * a + e[5] * b + e[9] * d + e[13], z = e[2] * a + e[6] * b + e[10] * d + e[14]; p.push(h.n ? x : z, y, h.n ? z : x, c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0); }
    let L = [p], cut = false; for (const q of holes) { const M = []; for (const s of L) { if (q.n !== h.n) { const S = s.slice(); for (let i = 0; i < S.length; i += N6) { const v = S[i]; S[i] = S[i + 2]; S[i + 2] = v; } const T = []; through(S, q, T); for (const w of T) for (let i = 0; i < w.length; i += N6) { const v = w[i]; w[i] = w[i + 2]; w[i + 2] = v; } M.push(...T); } else through(s, q, M); } if (M.length !== L.length || M.some((m, i) => m !== L[i])) cut = true; L = M; }
    if (!cut) return undefined; const out = []; for (const s of L) for (let i = 1; i + 1 < s.length / N6; i++) for (const v of [0, i, i + 1]) out.push(s[v * N6 + 3], s[v * N6 + 4], s[v * N6 + 5]); return out; }
  // (o's other holes: a triangle can go right along a wall, through two of them)
  * cut(h, most = 7e5) {
    const L = []; let k = 0; for (const [o, tris] of h.run.tris) { if (!o.parent || !o.visible) continue; const P = this.patches.get(o), g = P ? P.base : o.geometry, pos = g.attributes.position.array, I = g.index && g.index.array, e = o.matrixWorld.elements, list = [], own = P ? [...P.holes.keys()] : [];
      if (P ? o.geometry !== P.on : o.geometry.attributes.position.array.length < (I ? 0 : tris[tris.length - 1] * 9)) continue;      // (somebody's changed it since: left alone)
      for (const t of tris) { if (++k % 60 === 0) yield; let lo = 1e9, hi = -1e9, y0 = 1e9, y1 = -1e9, d0 = 1e9, d1 = -1e9; const W = P && P.was && P.was.get(t), src = W || pos; for (let c = 0; c < 3; c++) { const i = (W ? c : I ? I[t * 3 + c] : t * 3 + c) * 3, a = src[i], b = src[i + 1], d = src[i + 2], x = e[0] * a + e[4] * b + e[8] * d + e[12], y = e[1] * a + e[5] * b + e[9] * d + e[13], z = e[2] * a + e[6] * b + e[10] * d + e[14], u = h.n ? x : z, v = h.n ? z : x; if (u < lo) lo = u; if (u > hi) hi = u; if (y < y0) y0 = y; if (y > y1) y1 = y; if (v < d0) d0 = v; if (v > d1) d1 = v; }
        if (hi <= h.a0 || lo >= h.a1 || y1 <= h.y0 || y0 >= h.y1 || d1 <= h.d0 || d0 >= h.d1) continue; if (I) { const u = (lo + hi) / 2, v = (d0 + d1) / 2; if (v > h.d0 && v < h.d1 && h.has(u, (y0 + y1) / 2)) list.push([t, null]); continue; } if (P) o.userData.__smash = P; const p = this.piece(o, t, own.concat(h)); delete o.userData.__smash; if (p !== undefined) list.push([t, p]); }
      if (list.length) L.push([o, list]); }
    // (the big ones each in a picture of their own: a copy of one's a megabyte or two for the chip)
    L.sort((p, q) => q[1].length - p[1].length); let sent = 0; h.shapes = []; for (const [o, list] of L) { let P = this.patches.get(o); if (!P) this.patches.set(o, P = new Patch(o, this.uses.get(o.geometry) === 1)); const n = P.geo ? 0 : P.bytes(); if (sent && sent + n > most) { sent = 0; yield 'picture'; } sent += n; P.put(h, list); h.shapes.push(P); } }
  heal(h) { for (const P of h.shapes || []) { const mine = P.holes.get(h); if (!mine) continue; let list = []; if (P.holes.size > 1) { const own = [...P.holes.keys()].filter(q => q !== h); P.o.userData.__smash = P; list = mine.map(([t]) => { return [t, P.idx ? (own.some(q => P.holes.get(q).some(l => l[0] === t)) ? null : undefined) : this.piece(P.o, t, own)]; }); delete P.o.userData.__smash; } if (P.take(h, list)) this.patches.delete(P.o); } h.shapes = []; }
  healAll() { for (const P of this.patches.values()) P.drop(); this.patches.clear(); }
}
