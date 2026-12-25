// IS THERE ANYTHING IN THE WAY? Between your eye (or your hand) and a thing you're reaching for: the side of a fridge, a shelf,
// a wall. Asked the plain way, it meant testing every triangle in the house, up to twenty times over, the moment you pulled the
// trigger. Here the house's still shapes are sorted once into half-metre boxes, a sliver of a picture at a time once you're in,
// and a question only looks at the few boxes its line goes through.
// What counts: everything still that you'd bump your hand on. Not people, food, loose things or anything that moves; not leaves
// (the tree, the bushes) or a glow of light. The doors that open are asked separately (main.js): they're wherever they are now.
import * as THREE from 'three';

export const FLAT = new Float64Array(9);      // (handed over in here: nine numbers given to a function are nine little things made and thrown away, for every face looked at, for every sweet in the air)
const CELL = 0.5, TOP = 8.5, LOW = -0.6, _box = new THREE.Box3(), _m = new THREE.Matrix4();
// how big a shape is, a few hundred corners at a time (three's own way does it in one go: 10 ms and more for a whole wall of the house)
function* boxOf(g) { const p = g.attributes.position, b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { b.expandByPoint(v.fromBufferAttribute(p, i)); if (i % 400 === 399) yield; } g.boundingBox = b; }
export class Solid {
  // skip(object) -> true for what doesn't count
  constructor(scene, skip) { this.scene = scene; this.skip = skip; this.done = false; this.job = this.build(); this.t = 0; this.mark = 0; this.gaps = []; }
  // (a hole's been knocked through here: hero/smash.js. n: which way the wall faces (0 x, 2 z), d0..d1 from one side of it to the other, has(along, up))
  gap(x, y, z) { for (const h of this.gaps) { const d = h.n ? z : x; if (d > h.d0 && d < h.d1 && h.has(h.n ? x : z, y)) return true; } return false; }
  // (a telephone wire, or an aerial: long, and no thicker than your finger, and up over your head. Nobody's stopped by one, or stands on it: they go through it, on the end of a line or flying. hero/body.js)
  wire(v) { const ax = v[3] - v[0], ay = v[4] - v[1], az = v[5] - v[2], bx = v[6] - v[0], by = v[7] - v[1], bz = v[8] - v[2], l = Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz); if (l < 0.09) return false; const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; return x * x + y * y + z * z < l * 0.0006; }
  // a bit more sorting, for this many milliseconds. True once it's ready
  tick(ms) { if (this.done) return true; const end = performance.now() + ms; do { if (this.job.next().done) { this.done = true; this.job = null; break; } } while (performance.now() < end); return this.done; }
  // (the cheap houses along Tewkes Road, a row of them made in one go: each one's as solid as the ones done properly. Nothing smaller than a house counts)
  * rows(o, list) { const m = Array.isArray(o.material) ? o.material[0] : o.material; o.updateWorldMatrix(true, false); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); const e = _m.elements; if (Math.hypot(e[0], e[1], e[2]) < 5) return; _m.premultiply(o.matrixWorld); if (Math.abs(e[12]) < 52 && Math.abs(e[14]) < 52) list.push({ g: o.geometry, e: _m.elements.slice(), side: m.side ?? 0, flip: false }); if (i % 20 === 19) yield; } }
  * build() {
    const list = [], all = new THREE.Box3(); let work = [this.scene], n = 0;
    while (work.length) { const o = work.pop(); if (!o.visible || (o !== this.scene && this.skip(o))) continue; for (const c of o.children) work.push(c); if (++n % 60 === 0) yield;
      if (o.isInstancedMesh && o.userData.keep) { yield* this.rows(o, list); continue; }
      if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position) continue;
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.visible === false || (m.transparent && (m.opacity < 0.04 || m.blending === THREE.AdditiveBlending || (m.isMeshBasicMaterial && m.opacity < 0.35)))) continue;
      const g = o.geometry; if (!g.boundingBox) yield* boxOf(g); o.updateWorldMatrix(true, false); _box.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (_box.max.y < LOW || _box.min.y > TOP || _box.isEmpty() || (_box.max.x - _box.min.x > (m.side === THREE.BackSide ? 24 : 90) && _box.max.y - _box.min.y > 1)) continue;      // (not the sky, which is seen from inside; the lawn and the road are flat)
      all.union(_box); list.push({ g, e: o.matrixWorld.clone().elements, side: m.side ?? 0, flip: o.matrixWorld.determinant() < 0 }); }
    const x0 = this.x0 = Math.max(-45, all.min.x) - 0.01, z0 = this.z0 = Math.max(-45, all.min.z) - 0.01, nx = this.nx = Math.max(1, Math.ceil((Math.min(45, all.max.x) - x0 + 0.02) / CELL)), nz = this.nz = Math.max(1, Math.ceil((Math.min(45, all.max.z) - z0 + 0.02) / CELL)), ny = this.ny = Math.ceil((TOP - LOW) / CELL);
    if (!Number.isFinite(nx * nz) || list.length === 0) { this.nx = this.nz = 0; return; }
    // (positions kept to the nearest couple of millimetres, in half the room)
    let N = 0; for (const l of list) N += Math.ceil((l.g.index ? l.g.index.count : l.g.attributes.position.count) / 3);
    const head = this.head = new Int32Array(nx * ny * nz).fill(-1); yield; const V = this.V = new Int16Array(N * 9); yield; const side = this.side = new Int8Array(N); this.seen = new Int32Array(N); yield; const tri = this.tri = [], next = this.next = []; let used = 0, nt = 0; const cx = this.cx = x0 + 46, cz = this.cz = z0 + 46, v = new Float32Array(9), Q = this.Q = 32000 / 46.5, cl = (n) => n < -32700 ? -32700 : n > 32700 ? 32700 : Math.round(n);
    for (const { g, e, side: sd, flip } of list) { const P = g.attributes.position, I = g.index, r = g.drawRange, from = Math.max(0, r.start), to = Math.min(I ? I.count : P.count, r.count === Infinity ? 1e9 : r.start + r.count), pa = !P.isInterleavedBufferAttribute && !P.normalized && P.itemSize === 3 ? P.array : null, ia = I && I.array;
      for (let i = from; i + 2 < to; i += 3) { if (((i - from) / 3 | 0) % 60 === 59) yield;
        let lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;
        for (let k = 0; k < 3; k++) { const j = ia ? ia[i + k] : i + k, a = pa ? pa[j * 3] : P.getX(j), b = pa ? pa[j * 3 + 1] : P.getY(j), c = pa ? pa[j * 3 + 2] : P.getZ(j), x = e[0] * a + e[4] * b + e[8] * c + e[12], y = e[1] * a + e[5] * b + e[9] * c + e[13], z = e[2] * a + e[6] * b + e[10] * c + e[14]; v[k * 3] = x; v[k * 3 + 1] = y; v[k * 3 + 2] = z;
          if (x < lx) lx = x; if (x > hx) hx = x; if (y < ly) ly = y; if (y > hy) hy = y; if (z < lz) lz = z; if (z > hz) hz = z; }
        if (hy < LOW || ly > TOP || (ly > 2.7 && this.wire(v))) continue; const X0 = Math.max(0, Math.floor((lx - x0) / CELL)), X1 = Math.min(nx - 1, Math.floor((hx - x0) / CELL)), Y0 = Math.max(0, Math.floor((ly - LOW) / CELL)), Y1 = Math.min(ny - 1, Math.floor((hy - LOW) / CELL)), Z0 = Math.max(0, Math.floor((lz - z0) / CELL)), Z1 = Math.min(nz - 1, Math.floor((hz - z0) / CELL)); if (X1 < X0 || Y1 < Y0 || Z1 < Z0) continue;
        for (let k = 0; k < 3; k++) { V[nt * 9 + k * 3] = cl((v[k * 3] - cx) * Q); V[nt * 9 + k * 3 + 1] = cl(v[k * 3 + 1] * Q); V[nt * 9 + k * 3 + 2] = cl((v[k * 3 + 2] - cz) * Q); }
        side[nt] = sd === THREE.DoubleSide ? 0 : (sd === THREE.BackSide) !== flip ? -1 : 1;
        for (let a = X0; a <= X1; a++) for (let b = Y0; b <= Y1; b++) for (let c = Z0; c <= Z1; c++) { const k = a + nx * (c + nz * b), o = used >> 14; if (o >= tri.length) { tri.push(new Int32Array(16384)); next.push(new Int32Array(16384)); } tri[o][used & 16383] = nt; next[o][used & 16383] = head[k]; head[k] = used++; }
        nt++; } }
    this.nt = nt; this.used = used;
  }
  // does anything still cross the line from a towards b, in its first `far` metres? (until it's sorted: nothing it knows of)
  // (out, if you want to know what: out.d how far along the nearest is, out.nx .ny .nz the way it faces, not of any set length)
  hits(a, b, far, out = null) {
    if (!this.done || !this.nx || far <= 0) return false; let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const L = Math.hypot(dx, dy, dz); if (L < 1e-6) return false; dx /= L; dy /= L; dz /= L;
    const { nx, ny, nz, x0, z0, cx, cz, head, next, tri, V, side, seen } = this, U = 1 / this.Q, mark = ++this.mark; let hit = false;
    let i = Math.floor((a.x - x0) / CELL), j = Math.floor((a.y - LOW) / CELL), k = Math.floor((a.z - z0) / CELL); const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1, sk = dz > 0 ? 1 : -1, big = 1e9;
    let tx = dx ? ((i + (dx > 0 ? 1 : 0)) * CELL + x0 - a.x) / dx : big, ty = dy ? ((j + (dy > 0 ? 1 : 0)) * CELL + LOW - a.y) / dy : big, tz = dz ? ((k + (dz > 0 ? 1 : 0)) * CELL + z0 - a.z) / dz : big; const ax = dx ? CELL / Math.abs(dx) : big, ay = dy ? CELL / Math.abs(dy) : big, az = dz ? CELL / Math.abs(dz) : big;
    for (let n = 0, t = 0; n < 400 && t <= far; n++) {
      if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) for (let q = head[i + nx * (k + nz * j)]; q >= 0; q = next[q >> 14][q & 16383]) { const T = tri[q >> 14][q & 16383]; if (seen[T] === mark) continue; seen[T] = mark;
        const o = T * 9, ex = (V[o + 3] - V[o]) * U, ey = (V[o + 4] - V[o + 1]) * U, ez = (V[o + 5] - V[o + 2]) * U, fx = (V[o + 6] - V[o]) * U, fy = (V[o + 7] - V[o + 1]) * U, fz = (V[o + 8] - V[o + 2]) * U;
        const px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (det > -1e-10 && det < 1e-10 || side[T] * det < 0) continue;      // (edge on, or the back of a one-sided face)
        const inv = 1 / det, qx = a.x - V[o] * U - cx, qy = a.y - V[o + 1] * U, qz = a.z - V[o + 2] * U - cz, u = (qx * px + qy * py + qz * pz) * inv; if (u < 0 || u > 1) continue;
        const rx = qy * ez - qz * ey, ry = qz * ex - qx * ez, rz = qx * ey - qy * ex, w = (dx * rx + dy * ry + dz * rz) * inv; if (w < 0 || u + w > 1) continue; const d = (fx * rx + fy * ry + fz * rz) * inv; if (d >= 0 && d <= far && !(this.gaps.length && this.gap(a.x + dx * d, a.y + dy * d, a.z + dz * d))) { if (!out) return true; far = out.d = d; hit = true; const g = det < 0 ? -1 : 1; out.nx = (ey * fz - ez * fy) * g; out.ny = (ez * fx - ex * fz) * g; out.nz = (ex * fy - ey * fx) * g; } }
      if (tx < ty && tx < tz) { t = tx; tx += ax; i += si; } else if (ty < tz) { t = ty; ty += ay; j += sj; } else { t = tz; tz += az; k += sk; } }
    return hit;
  }
  // every still face that's flat and looking up, over x0..x1, z0..z1 and between those heights: f(), with its three corners in FLAT (x, y, z each). For the floor (floortop.js)
  flats(x0, z0, x1, z1, y0, y1, f) {
    const { nx, ny, nz, cx, cz, head, next, tri, V, side, seen } = this, U = 1 / this.Q, mark = ++this.mark, ci = (v, n) => Math.min(n - 1, Math.max(0, v));
    if (x1 < this.x0 || z1 < this.z0 || x0 > this.x0 + nx * CELL || z0 > this.z0 + nz * CELL) return;
    for (let j = ci(Math.floor((y0 - LOW) / CELL), ny), je = ci(Math.floor((y1 - LOW) / CELL), ny); j <= je; j++) for (let k = ci(Math.floor((z0 - this.z0) / CELL), nz), ke = ci(Math.floor((z1 - this.z0) / CELL), nz); k <= ke; k++) for (let i = ci(Math.floor((x0 - this.x0) / CELL), nx), ie = ci(Math.floor((x1 - this.x0) / CELL), nx); i <= ie; i++)
      for (let q = head[i + nx * (k + nz * j)]; q >= 0; q = next[q >> 14][q & 16383]) { const T = tri[q >> 14][q & 16383]; if (seen[T] === mark) continue; seen[T] = mark; const o = T * 9, ay = V[o + 1] * U, by = V[o + 4] * U, cy = V[o + 7] * U;
        if ((ay < y0 && by < y0 && cy < y0) || (ay > y1 && by > y1 && cy > y1)) continue; const ax = V[o] * U + cx, az = V[o + 2] * U + cz, bx = V[o + 3] * U + cx, bz = V[o + 5] * U + cz, ex = V[o + 6] * U + cx, ez = V[o + 8] * U + cz;
        const px = bx - ax, py = by - ay, pz = bz - az, rx = ex - ax, ry = cy - ay, rz = ez - az, X = py * rz - pz * ry, Y = pz * rx - px * rz, Z = px * ry - py * rx, s = side[T]; if ((s === 0 ? Math.abs(Y) : Y * s) < 0.9 * Math.sqrt(X * X + Y * Y + Z * Z) || Y === 0) continue;
        FLAT[0] = ax; FLAT[1] = ay; FLAT[2] = az; FLAT[3] = bx; FLAT[4] = by; FLAT[5] = bz; FLAT[6] = ex; FLAT[7] = cy; FLAT[8] = ez; f(); }
  }
}
