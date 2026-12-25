// LITTLE DETAILS: the shared kit (details.js runs them). Everything here is added on top of a level at runtime: nothing in
// the level files is changed.
//
//   SurfaceMap   the level drawn into a fine grid seen from above (5 cm cells): the highest surface that faces up in each cell
//                below head height (tables, worktops, sills, floors, seats), what colour it is, how much room there is above
//                it, and the walls (with their exact faces, for hanging things). place() finds a flat, clear spot of a given
//                size on the surface it's asked for, so nothing a detail adds floats or cuts into anything.
//   Atlas        one canvas for every printed thing (cards, labels, wrappers, magazines): one texture, one draw call.
//   Builder      little models made of coloured boxes and shapes (and printed panels) in their own frame, then put down in
//                the world (merged into the static detail meshes) or kept as their own mesh (anything that moves).
//   Taps         things you can tap (a phone or computer) or touch with a hand in VR: the level's door tapping is wrapped, so
//                main.js only needs the one call.
import * as THREE from 'three';
import * as things from '../things.js';
import { SMALL_DEVICE, letGoAfterUpload } from '../letgo.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { part, merge, vcLambert } from '../geo.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;

// =============================================================================================================== SurfaceMap
const KEPT = ['floor', 'top', 'above', 'col', 'wall', 'bed', 'vStart', 'vList', 'vTri', 'vSee'];
const CAPH = 1.85;             // (the highest surface counted above the floor: head height. Shelves above it don't hide worktops)
export class SurfaceMap {
  constructor(room, rect, cell = 0.05, floor = null) {      // (floor: the ground's height in each cell, if it's been kept)
    this.room = room; this.cell = cell;
    this.x0 = rect.x0; this.z0 = rect.z0; this.nx = Math.ceil((rect.x1 - rect.x0) / cell); this.nz = Math.ceil((rect.z1 - rect.z0) / cell);
    const n = this.nx * this.nz;
    this.top = new Float32Array(n).fill(-9); this.above = new Float32Array(n).fill(99); this.col = new Uint32Array(n); this.floor = floor && floor.length === n ? floor : new Float32Array(n);
    this.wall = new Uint8Array(n); this.used = new Uint8Array(n);      // used: 1 = taken (a loose prop, a food spot, a seat, a detail already put down)
    const fa = room.floorAt; if (this.floor !== floor) for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const x = this.x0 + (i + 0.5) * cell, z = this.z0 + (j + 0.5) * cell; this.floor[j * this.nx + i] = fa ? (fa(x, z) || 0) : 0; }
  }
  // (what drawing the level in worked out, to keep, and put back: the same house always comes out the same: details.js)
  toKeep() { const o = {}; for (const k of KEPT) o[k] = this[k]; return o; }
  putBack(o) { const n = this.nx * this.nz; for (const k of ['top', 'above', 'col', 'wall', 'bed']) if (!o[k] || o[k].length !== n) return false; for (const k of KEPT) this[k] = o[k]; this.prof = { kept: true }; return true; }
  idx(x, z) { const i = Math.floor((x - this.x0) / this.cell), j = Math.floor((z - this.z0) / this.cell); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  // draw every triangle of these meshes in (two passes: the tops, then the room above them)
  build(meshes) { for (const _ of this.steps(meshes)) {} }
  // the same, a bit at a time (a generator: each step a few milliseconds' work), so the game never stalls for it
  *steps(meshes) {
    const t00 = performance.now();
    // (the triangles go straight into growing typed arrays, a slice of points at a time: no giant plain arrays to collect)
    let tris = new Float32Array(9 << 15), cols = new Uint32Array(1 << 15), nt = 0; const C = new THREE.Color();
    const grow = () => { const t2 = new Float32Array(tris.length * 2); t2.set(tris); tris = t2; const c2 = new Uint32Array(cols.length * 2); c2.set(cols); cols = c2; };
    const X1 = this.x0 + this.nx * this.cell, Z1 = this.z0 + this.nz * this.cell, SLICE = 2000;
    for (const m of meshes) {
      const g = m.geometry, pos = g.attributes.position; if (!pos) continue;
      m.updateWorldMatrix(true, false);
      const bb = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), wb = bb.clone().applyMatrix4(m.matrixWorld);
      if (wb.max.x < this.x0 || wb.min.x > X1 || wb.max.z < this.z0 || wb.min.z > Z1) continue;
      const col = g.attributes.color, mc = m.material && m.material.color, idx = g.index, n = idx ? idx.count : pos.count;
      const mm = m.material, see = mm && (mm.transparent || mm.alphaTest > 0 || (mm.opacity ?? 1) < 0.99) ? 0x1000000 : 0;      // (see-through: glass, a fly screen, net curtains: never hung on)
      const W = new Float32Array(pos.count * 3), e = m.matrixWorld.elements;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
        W[i * 3] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; W[i * 3 + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; W[i * 3 + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
        if (i % SLICE === SLICE - 1) yield 1; }
      yield 1;
      const mHex = mc ? mc.getHex() : 0x808080;
      for (let t = 0; t < n; t += 3) {
        if (t % (SLICE * 3) === SLICE * 3 - 3) yield 1;
        const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2;
        const ax = W[a * 3], az = W[a * 3 + 2], bx = W[b * 3], bz = W[b * 3 + 2], cx = W[c * 3], cz = W[c * 3 + 2];
        if (Math.max(ax, bx, cx) < this.x0 || Math.min(ax, bx, cx) > X1 || Math.max(az, bz, cz) < this.z0 || Math.min(az, bz, cz) > Z1) continue;
        if (nt >= cols.length) grow();
        const o = nt * 9; tris[o] = ax; tris[o + 1] = W[a * 3 + 1]; tris[o + 2] = az; tris[o + 3] = bx; tris[o + 4] = W[b * 3 + 1]; tris[o + 5] = bz; tris[o + 6] = cx; tris[o + 7] = W[c * 3 + 1]; tris[o + 8] = cz;
        cols[nt++] = (col ? C.fromBufferAttribute(col, a).getHex() : mHex) | see;
      }
    }
    const tA = performance.now(); this.tris = tris.subarray(0, nt * 9); this.tcol = cols.subarray(0, nt); const NT = nt, CH = 200;      // (a few: one of them can be a whole floor)
    for (let a = 0; a < NT; a += CH) { this.pass(1, a, Math.min(NT, a + CH)); yield 1; }
    const tB = performance.now(); this._pc = []; this._pv = []; this._vt = []; this._vs = []; this._vn = 0; this._lc = -1; this._lt = -1;
    for (let a = 0; a < NT; a += CH) { this.pass(2, a, Math.min(NT, a + CH)); yield 1; }
    yield 1; this.index(); this.prof = { collect: tA - t00, p1: tB - tA, p2: performance.now() - tB, tris: NT, meshes: meshes.length };
    this.tris = null;
  }
  pass(k, t0, t1) {
    const T = this.tris, cs = this.cell, nx = this.nx, top = this.top, above = this.above, fl = this.floor;
    let vn = this._vn || 0, lastC = this._lc ?? -1, lastT = this._lt ?? -1;
    for (let ti = t0, t = t0 * 9; ti < t1; t += 9, ti++) {
      const ax = T[t], ay = T[t + 1], az = T[t + 2], bx = T[t + 3], by = T[t + 4], bz = T[t + 5], cx = T[t + 6], cy = T[t + 7], cz = T[t + 8];
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
      let nX = uy * vz - uz * vy, nY = uz * vx - ux * vz, nZ = ux * vy - uy * vx; const nl = Math.hypot(nX, nY, nZ); if (nl < 1e-9) continue; nX /= nl; nY /= nl; nZ /= nl;
      const ymin = Math.min(ay, by, cy), ymax = Math.max(ay, by, cy);
      if (Math.abs(nY) < 0.2) {      // a wall's face: a thin line from above
        const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
        const len = Math.hypot(x1 - x0, z1 - z0), steps = Math.max(1, Math.ceil(len / (cs * 0.5)));
        // (the segment the triangle stands on: its two furthest-apart corners seen from above)
        let px = ax, pz = az, qx = bx, qz = bz, best = Math.hypot(bx - ax, bz - az);
        const dAC = Math.hypot(cx - ax, cz - az), dBC = Math.hypot(cx - bx, cz - bz); if (dAC > best) { best = dAC; qx = cx; qz = cz; } if (dBC > best) { px = bx; pz = bz; qx = cx; qz = cz; }
        for (let s = 0; s <= steps; s++) { const u = s / steps, i = this.idx(px + (qx - px) * u, pz + (qz - pz) * u); if (i < 0) continue;
          const f = fl[i];
          if (k === 1) { if (ymin < f + 0.3 && ymax > f + 0.25) { const v = Math.min(ymax, f + CAPH); if (v > top[i]) { top[i] = v; this.col[i] = this.tcol[ti]; } this.wall[i] = 1; const W = this._wy || (this._wy = new Float32Array(top.length).fill(-9)); if (v > W[i]) W[i] = v; } }
          else { if (ymin > top[i] + 0.003 && ymin < above[i]) above[i] = ymin;
            if (lastC !== i || lastT !== vn) { this._pc.push(i); this._pv.push(vn); lastC = i; lastT = vn; } } }
        if (k === 2) { this._vt.push(ax, ay, az, bx, by, bz, cx, cy, cz); this._vs.push((this.tcol[ti] >>> 24) & 1); vn++; }
        continue;
      }
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - this.x0) / cs)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - this.x0) / cs));
      const j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - this.z0) / cs)), j1 = Math.min(this.nz - 1, Math.floor((Math.max(az, bz, cz) - this.z0) / cs));
      if (i1 < i0 || j1 < j0) continue;
      const det = ux * vz - uz * vx; if (Math.abs(det) < 1e-12) continue;
      if (i1 - i0 <= 1 && j1 - j0 <= 1) {      // (a small triangle, thinner than a cell: a tap's spout, a lamp's stem: counted at its middle too)
        const mx = (ax + bx + cx) / 3, mz = (az + bz + cz) / 3, my = (ay + by + cy) / 3, c = this.idx(mx, mz);
        if (c >= 0) { const f = fl[c]; if (k === 1) { if (nY > 0 && my <= f + CAPH && my > top[c]) { top[c] = my; this.col[c] = this.tcol[ti]; } } else if (my > top[c] + 0.003 && my < above[c]) above[c] = my; } }
      for (let j = j0; j <= j1; j++) { const z = this.z0 + (j + 0.5) * cs;
        for (let i = i0; i <= i1; i++) { const x = this.x0 + (i + 0.5) * cs, px = x - ax, pz = z - az;
          const s = (px * vz - pz * vx) / det, r = (ux * pz - uz * px) / det; if (s < -1e-4 || r < -1e-4 || s + r > 1.0001) continue;
          const y = ay + s * uy + r * vy, c = j * nx + i, f = fl[c];
          if (k === 1) { if (nY > 0 && y <= f + CAPH && y > top[c]) { top[c] = y; this.col[c] = this.tcol[ti]; } }
          else if (y > top[c] + 0.003 && y < above[c]) above[c] = y;
        } }
    }
    if (k === 2) { this._vn = vn; this._lc = lastC; this._lt = lastT; }
  }
  // the walls' faces by cell (a compact index: start[cell]..start[cell+1] into list), for wallRay
  index() {
    const n = this.top.length, cnt = new Int32Array(n + 1), pc = this._pc, pv = this._pv;
    if (this._wy) for (let i = 0; i < n; i++) if (this.wall[i] && this._wy[i] < this.top[i] - 0.01) this.wall[i] = 0; this._wy = null;      // (a cupboard's side or a drawer's front UNDER a worktop is no wall to what stands on top)
    for (const c of pc) cnt[c + 1]++; for (let i = 0; i < n; i++) cnt[i + 1] += cnt[i];
    const fill = cnt.slice(), list = new Int32Array(pc.length); for (let k = 0; k < pc.length; k++) list[fill[pc[k]]++] = pv[k];
    this.vStart = cnt; this.vList = list; this.vTri = new Float32Array(this._vt); this.vSee = Uint8Array.from(this._vs); this._pc = this._pv = this._vt = this._vs = null;
  }
  topAt(x, z) { const i = this.idx(x, z); return i < 0 ? null : this.top[i]; }
  // mark a rectangle (centre, size, turn) as taken
  mark(x, z, w, d, ry = 0, v = 1) { this.cells(x, z, w, d, ry, (i) => { this.used[i] = v; }); }
  markBox(b, pick = false) { const cs = this.cell; if (pick && !this.pick) this.pick = new Uint8Array(this.used.length); for (let z = b.min.z; z <= b.max.z + cs * 0.5; z += cs) for (let x = b.min.x; x <= b.max.x + cs * 0.5; x += cs) { const i = this.idx(x, z); if (i >= 0) { this.used[i] = 1; if (pick) this.pick[i] = 1; } } }      // (pick: a pickup or food is there, kept in its own mask too)
  picked(i) { return !!(this.pick && this.pick[i]); }
  cells(x, z, w, d, ry, fn) {
    const cs = this.cell * 0.7, c = Math.cos(ry), s = Math.sin(ry);
    for (let v = -d / 2; v <= d / 2 + 1e-6; v += cs) for (let u = -w / 2; u <= w / 2 + 1e-6; u += cs) { const i = this.idx(x + u * c + v * s, z - u * s + v * c); if (i >= 0 && fn(i) === false) return false; }
    return true;
  }
  // is this footprint flat (all at one height), clear above for h, and free? returns the surface height, or null
  fits(x, z, w, d, ry, h, opts = {}) {
    const { lo = -9, hi = 99, tol = 0.012, margin = 0.02, allowUsed = false, floorOnly = false, notFloor = false, col = null } = opts;
    const i0 = this.idx(x, z); if (i0 < 0) return null; const y = this.top[i0];
    if (y < lo || y > hi) return null;
    if (floorOnly && Math.abs(y - this.floor[i0]) > 0.02) return null;
    if (notFloor && Math.abs(y - this.floor[i0]) < 0.05) return null;
    if (col && !col(this.col[i0])) return null;
    if (!opts.bed && this.bed && this.bed[i0]) return null;      // (not on a bed or a sofa's seat: big soft surfaces)
    const ok = this.cells(x, z, w + margin * 2, d + margin * 2, ry, (i) => {
      if (Math.abs(this.top[i] - y) > tol || this.wall[i]) return false;
      if (this.above[i] - y < h) return false;
      if (!allowUsed && this.used[i] && !(opts.allowSoft && this.used[i] === 1)) return false;      // (allowSoft: a flat thing may go where a door swings over, never in a keep-clear box)
    });
    return ok ? y : null;
  }
  // the nearest spot (to x, z, within rad) where a w x d footprint fits: { x, y, z } or null. Turns tried: ry, then ry +/- 90 degrees
  place(x, z, w, d, h, opts = {}) {
    const rad = opts.rad ?? 0.8, ry = opts.ry ?? 0, step = opts.step ?? this.cell, tries = opts.turns ? [ry, ry + Math.PI / 2] : [ry];
    const ind = this.room.indoors ? this.room.indoors.bind(this.room) : null, side = ind && !opts.anySide ? ind(x, z) : null;      // (never through a wall or a window: the same side, in or out, as where it was asked for)
    // (nowhere near high enough, or the floor when it's a top that's wanted: known from the one square under its middle, before anything's asked about which room it's in. It's most of the places tried)
    const { lo = -9, hi = 99, floorOnly = false, notFloor = false } = opts, no = (i) => { if (i < 0) return true; const y = this.top[i], f = y - this.floor[i]; return y < lo || y > hi || (floorOnly && Math.abs(f) > 0.02) || (notFloor && Math.abs(f) < 0.05); };
    for (let r = 0; r <= rad + 1e-6; r += step) {
      const n = r === 0 ? 1 : Math.max(6, Math.round(TAU * r / step));
      for (let k = 0; k < n; k++) { const a = k / n * TAU + (opts.phase || 0), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (no(this.idx(px, pz))) continue;
        if (opts.inside && !opts.inside(px, pz)) continue;
        if (side !== null && ind(px, pz) !== side) continue;
        for (const t of tries) { const y = this.fits(px, pz, w, d, t, h, opts); if (y != null) { if (opts.mark !== false) this.mark(px, pz, w, d, t); return { x: px, y, z: pz, ry: t }; } } }
    }
    return null;
  }
  // a ray along the ground plane at height y from (x, z) in direction (dx, dz): the first wall face it meets { x, z, d, nx, nz }
  wallRay(x, y, z, dx, dz, maxD = 6) {
    const l = Math.hypot(dx, dz); dx /= l; dz /= l; const step = this.cell * 0.5; let best = null;
    const O = new THREE.Vector3(x, y, z), D = new THREE.Vector3(dx, 0, dz), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), hit = new THREE.Vector3(), ray = new THREE.Ray(O, D);
    const seen = new Set();
    for (let s = 0; s <= maxD; s += step) {
      const i = this.idx(x + dx * s, z + dz * s); if (i < 0) break;
      for (let q = this.vStart[i]; q < this.vStart[i + 1]; q++) { const ti = this.vList[q]; if (seen.has(ti)) continue; seen.add(ti); const v = this.vTri, o = ti * 9;
        A.set(v[o], v[o + 1], v[o + 2]); B.set(v[o + 3], v[o + 4], v[o + 5]); C.set(v[o + 6], v[o + 7], v[o + 8]);
        if (ray.intersectTriangle(A, B, C, false, hit)) { const d = hit.distanceTo(O); if (!best || d < best.d) { const n = new THREE.Vector3().subVectors(B, A).cross(C.clone().sub(A)).normalize(); if (n.x * dx + n.z * dz > 0) n.negate(); best = { x: hit.x, z: hit.z, d, nx: n.x, nz: n.z, see: !!this.vSee[ti] }; } } }
      if (best && s > best.d + step * 2) break;
    }
    return best;
  }
  // is the wall at this hit flat and clear over [a0, a1] along it and [y0, y1] up it (nothing stood in front within depth)?
  wallClear(hit, halfW, y0, y1, depth = 0.08) {
    if (hit.see) return false;
    const tx = -hit.nz, tz = hit.nx;
    for (let u = -halfW; u <= halfW + 1e-6; u += this.cell) {
      const px = hit.x + tx * u, pz = hit.z + tz * u;
      for (const yy of [y0, (y0 + y1) / 2, y1]) { const w = this.wallRay(px + hit.nx * 0.3, yy, pz + hit.nz * 0.3, -hit.nx, -hit.nz, 0.6); if (!w || w.see || Math.abs(w.d - 0.3) > 0.012) return false; }
      for (const dd of [-0.03, 0.01]) { const i = this.idx(px + hit.nx * dd, pz + hit.nz * dd); if (i >= 0 && this.used[i] === 2) return false; }      // (a keep-clear box at the wall itself)
      for (let dd = this.cell; dd <= depth; dd += this.cell) { const i = this.idx(px + hit.nx * dd, pz + hit.nz * dd); if (i < 0) return false; if (this.top[i] > y0 - 0.02 && this.top[i] < y1) return false; if (this.used[i] === 2 || (this.wall[i] && this.top[i] > y0 - 0.02)) return false; }      // (nothing tall stood in front: a hung thing mustn't end up behind a cupboard)
    }
    return true;
  }
  isFloor(i) { return Math.abs(this.top[i] - this.floor[i]) < 0.02; }
  // beds (and big sofa seats): connected surfaces 30 to 72 cm up, bigger than 1.1 square metres, indoors
  findBeds() { for (const _ of this.bedSteps()) {} }
  *bedSteps() {
    const n = this.top.length, bed = new Uint8Array(n), seen = new Uint8Array(n), nx = this.nx, cs = this.cell;
    for (let i0 = 0; i0 < n; i0++) { if (i0 % 20000 === 19999) yield 1; if (seen[i0]) continue; const h0 = this.top[i0] - this.floor[i0]; if (h0 < 0.3 || h0 > 0.72 || this.wall[i0]) { seen[i0] = 1; continue; }
      const st = [i0], cells = []; seen[i0] = 1; const y = this.top[i0];
      while (st.length) { const c = st.pop(); cells.push(c); const i = c % nx, j = (c / nx) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= nx || jj >= this.nz) continue; const k = jj * nx + ii; if (seen[k] || this.wall[k] || Math.abs(this.top[k] - y) > 0.06) continue; seen[k] = 1; st.push(k); } }
      if (cells.length * cs * cs > 1.1) { const c = cells[0]; const x = this.x0 + (c % nx + 0.5) * cs, z = this.z0 + (((c / nx) | 0) + 0.5) * cs; if (!this.room.indoors || this.room.indoors(x, z)) for (const k of cells) bed[k] = 1; } }
    this.bed = bed;
  }
}

// a fingerprint of these meshes, the big ones the house and its street are made of (not a door that might be open): where they are, their shapes (a few points of each), their colours and whether they're see-through
export function printOf(meshes) {
  let n = 0, h = 0x811c9dc5, h2 = 7; const F = new Float32Array(1), I = new Int32Array(F.buffer), num = (x) => { F[0] = Math.round(x * 2000) / 2000 + 0; h = Math.imul(h ^ I[0], 0x01000193); h2 = Math.imul(h2 + I[0], 0x9E3779B1) ^ (h2 >>> 13); };
  for (const m of meshes) { const g = m.geometry, p = g.attributes.position, mt = m.material; if (!p || p.count < 1500) continue; n++; m.updateWorldMatrix(true, false); const e = m.matrixWorld.elements; for (let i = 0; i < 16; i++) num(e[i]);
    num(p.count); num(g.index ? g.index.count : -1); num(g.attributes.color ? 1 : 0); num(mt.color ? mt.color.getHex() / 2000 : -1); num(mt.transparent || mt.alphaTest > 0 || (mt.opacity ?? 1) < 0.99 ? 1 : 0);
    const st = Math.max(1, Math.floor(p.count / 24)); for (let i = 0; i < p.count; i += st) { num(p.getX(i)); num(p.getY(i)); num(p.getZ(i)); if (g.attributes.color) num(g.attributes.color.getX(i)); } }
  return n + '.' + (h >>> 0).toString(36) + '.' + (h2 >>> 0).toString(36); }

// the meshes that make up the level itself (not people, food, loose props, glows, the sky, the player)
export function levelMeshes(scene, skip) {
  const out = [];
  scene.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.geometry.isInstancedBufferGeometry) return;
    const m = o.material; if (!m || Array.isArray(m) || m.isShaderMaterial || m.isSpriteMaterial || (m.transparent && m.opacity < 0.15) || m.blending === THREE.AdditiveBlending) return;
    for (let p = o; p; p = p.parent) { if (skip.has(p) || !p.visible || (p.userData && (p.userData.loose || p.userData.live || p.userData.withEye || p.userData.swims))) return; }      // (withEye: the sky)
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius > 120) return;
    out.push(o);
  });
  return out;
}

// =============================================================================================================== Atlas
export class Atlas {
  constructor(size = 2048) {
    this.size = size; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = size; this.g = this.cv.getContext('2d');
    this.x = 0; this.y = 0; this.rowH = 0; this.pad = 6;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.tex.version = 0;      // (not sent till finish(): CanvasTexture asks for it straight away, with next to nothing drawn on it yet)
    this.mat = new THREE.MeshLambertMaterial({ map: this.tex, side: THREE.DoubleSide, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.glow = new THREE.MeshBasicMaterial({ map: this.tex, side: THREE.DoubleSide, alphaTest: 0.5, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  }
  // everything's drawn: off to the chip, the once (it's the whole sheet each time, a stop in the game: until now anything on it
  // just isn't seen), then the page's copy goes (phones and headsets: letgo.js)
  finish() { this.sent = true; if (SMALL_DEVICE) { this.done = true; letGoAfterUpload(this.tex); } this.tex.needsUpdate = true; }
  // a w x h pixel rectangle drawn by draw(g, w, h) (g already moved to its corner): its uv rect [u0, v0, u1, v1]
  rect(w, h, draw) {
    w = Math.ceil(w); h = Math.ceil(h); if (this.done) { console.warn('details: atlas finished with'); return [0, 0, 0.001, 0.001]; }
    if (this.x + w + this.pad > this.size) { this.x = 0; this.y += this.rowH + this.pad; this.rowH = 0; }
    if (this.y + h > this.size) { console.warn('details: atlas full'); return [0, 0, 0.001, 0.001]; }
    const x = this.x, y = this.y, g = this.g;
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(g, w, h); g.restore();
    // (a copy of the edge pixels round it, so mipmaps don't bleed in the neighbours)
    this.x += w + this.pad; this.rowH = Math.max(this.rowH, h); if (this.sent) this.tex.needsUpdate = true;
    const S = this.size; return [(x + 0.5) / S, 1 - (y + h - 0.5) / S, (x + w - 0.5) / S, 1 - (y + 0.5) / S];
  }
}
// a plane w x h (in its own xy, facing +z) showing an atlas rect
export function quadGeo(w, h, uv, flipX = false) {
  const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv;
  for (let i = 0; i < a.count; i++) { let u = a.getX(i), v = a.getY(i); if (flipX) u = 1 - u; a.setXY(i, uv[0] + (uv[2] - uv[0]) * u, uv[1] + (uv[3] - uv[1]) * v); }
  return g;
}

// =============================================================================================================== Builder
// pieces in a little model's own frame (y up from its base, facing +z), then put down somewhere
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export class Builder {
  constructor() { this.vc = []; this.tx = []; this.gl = []; this.th = []; }
  // one of the things modelled from a photo (js/things.js), its bottom's middle at pos: false if it hasn't come (then the caller makes its old one)
  thing(id, pos = [0, 0, 0], rot = [0, 0, 0], k = 1) { const L = things.parts(id); if (!L) return false; _m4.compose(_p.set(...pos), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2], rot[3] || 'XYZ')), _s.set(k, k, k)); for (const [g, m] of L) { const q = g.clone(); q.userData = {}; q.applyMatrix4(_m4); q.userData.mat = m; this.th.push(q); } return true; }
  geo(g, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) { this.vc.push(part(g, color, pos, rot, scl)); return this; }
  box(w, h, d, x, y, z, color, rot) { return this.geo(new THREE.BoxGeometry(w, h, d), color, [x, y, z], rot); }
  cyl(rt, rb, h, x, y, z, color, seg = 12, rot) { return this.geo(new THREE.CylinderGeometry(rt, rb, h, seg), color, [x, y, z], rot); }
  sph(r, x, y, z, color, scl = [1, 1, 1], seg = 10) { return this.geo(new THREE.SphereGeometry(r, seg, Math.max(4, seg * 0.7 | 0)), color, [x, y, z], [0, 0, 0], scl); }
  // a printed panel: w x h, its uv rect, at pos, turned rot (a plane facing +z before turning)
  print(uv, w, h, pos, rot = [0, 0, 0], glow = false) { const g = quadGeo(w, h, uv); _m4.compose(_p.set(...pos), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2], rot[3] || 'XYZ')), _s.set(1, 1, 1)); g.applyMatrix4(_m4); (glow ? this.gl : this.tx).push(g); return this; }
  // a printed panel lying flat on a surface at height y (text the right way up for someone at +z looking down)
  flat(uv, w, d, x, y, z, ry = 0) { return this.print(uv, w, d, [x, y, z], [-Math.PI / 2, ry, 0, 'YXZ']); }
  // every piece moved into the world: at (x, y, z), turned ry about y (and an optional extra matrix)
  out(x, y, z, ry = 0, extra = null) {
    _m4.compose(_p.set(x, y, z), _q.setFromAxisAngle(_s.set(0, 1, 0), ry), _s.set(1, 1, 1)); if (extra) _m4.multiply(extra);
    const M = _m4.clone(); for (const l of [this.vc, this.tx, this.gl, this.th]) for (const g of l) g.applyMatrix4(M);
    return this;
  }
  // all of it as one object (its own mesh, for anything that moves): a group with up to three meshes, origin at the model's own origin
  mesh(atlas) {
    const grp = new THREE.Group();
    if (this.vc.length) grp.add(new THREE.Mesh(merge(this.vc), vcLambert));
    if (this.tx.length) grp.add(new THREE.Mesh(mergeGeometries(this.tx.map(clean), false), atlas.mat));
    if (this.gl.length) grp.add(new THREE.Mesh(mergeGeometries(this.gl.map(clean), false), atlas.glow));
    for (const m of grp.children) { m.castShadow = false; m.receiveShadow = true; }
    for (const [m, L] of byMat(this.th)) grp.add(thingMesh(L, m));
    this.vc = []; this.tx = []; this.gl = []; this.th = [];
    return grp;
  }
}
const byMat = (L) => { const M = new Map(); for (const g of L) (M.get(g.userData.mat) || M.set(g.userData.mat, []).get(g.userData.mat)).push(g); return M; };
const thingMesh = (L, m) => { for (const g of L) g.userData = {}; const o = new THREE.Mesh(L.length > 1 ? mergeGeometries(L, false) : L[0], m); if (m.transparent) o.renderOrder = 3; o.castShadow = false; o.receiveShadow = false; return o; };
const clean = (g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };

// a few little things that hardly ever move, as they stand now, in one shape a material (put in the group they're in): what's drawn till one's touched
export function asOne(grp) {
  grp.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(), M = new Map(), out = new THREE.Group(), m4 = new THREE.Matrix4();
  grp.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); g.userData = {}; (M.get(o.material) || M.set(o.material, { o, l: [] }).get(o.material)).l.push(g); });
  for (const [mat, { o, l }] of M) { const m = new THREE.Mesh(l.length > 1 ? mergeGeometries(l, false) : l[0], mat); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; out.add(m); }
  grp.add(out); return out;
}

// the static detail meshes: everything put down that never moves, merged by material (one mesh each for the whole plot)
export class Statics {
  constructor(scene, atlas) { this.scene = scene; this.atlas = atlas; this.cells = new Map(); this.meshes = []; }
  add(b) {
    // (each detail's own box, so food can keep clear of it: feednan.js reads statics.boxes)
    { const bx = new THREE.Box3(); for (const g of [...b.vc, ...b.tx, ...b.gl, ...b.th]) { if (!g.boundingBox) g.computeBoundingBox(); bx.union(g.boundingBox); } if (!bx.isEmpty()) (this.boxes || (this.boxes = [])).push(bx); }
    const key = (g) => { g.computeBoundingBox(); const c = g.boundingBox.getCenter(_p); return 'all'; };      // (one block for the whole plot: they're light, three draws beat dozens)
    for (const [list, kind] of [[b.vc, 'vc'], [b.tx, 'tx'], [b.gl, 'gl']]) for (const g of list) { const k = kind + ':' + key(g); (this.cells.get(k) || this.cells.set(k, []).get(k)).push(g); }
    if (b.th.length) { (this.th || (this.th = [])).push(...b.th); const bx = new THREE.Box3(); for (const g of b.th) { g.computeBoundingBox(); bx.union(g.boundingBox); } (this.at || (this.at = [])).push([b.th.map(g => g.userData.thing).join('+'), bx]); }      // (what and where: for the tests)
    b.vc = []; b.tx = []; b.gl = []; b.th = [];
  }
  build() { for (const _ of this.steps()) {} }
  // (a kind at a time)
  *steps() {
    for (const [k, list] of this.cells) { yield 1;
      const kind = k.split(':')[0];
      const m = kind === 'vc' ? new THREE.Mesh(merge(list), vcLambert) : new THREE.Mesh(mergeGeometries(list.map(clean), false), kind === 'tx' ? this.atlas.mat : this.atlas.glow);
      m.receiveShadow = true; m.castShadow = false; m.name = 'details ' + k; m.userData.details = true; this.scene.add(m); this.meshes.push(m);
    }
    this.cells.clear();
    // (the modelled ones: a patch of the plot at a time, so what's behind you isn't drawn)
    const P = new Map(); for (const g of this.th || []) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(_p), k = Math.floor(c.x / 12) + ',' + Math.floor(c.z / 12); (P.get(k) || P.set(k, []).get(k)).push(g); } this.th = [];
    for (const L of P.values()) for (const [mat, l] of byMat(L)) { yield 1; const m = thingMesh(l, mat); m.name = 'details things'; m.userData.details = true; this.scene.add(m); this.meshes.push(m); }
  }
}

// =============================================================================================================== Taps
// things to tap: { pos (Vector3, or a function giving one), r (how near the ray must pass), reach, onTap(), hint, live() }
export class Taps {
  constructor(room) {
    this.list = []; this.room = room;
    const base = room.doorTap ? room.doorTap.bind(room) : null, baseH = room.doorHands ? room.doorHands.bind(room) : null, P = new THREE.Vector3(), Q = new THREE.Vector3();
    room.doorTap = (ray, maxDist = 3) => {
      let best = null, bd = Math.min(maxDist, 3.2);
      for (const t of this.list) { if (t.live && !t.live()) continue; const p = typeof t.pos === 'function' ? t.pos(P) : P.copy(t.pos);
        const along = Q.subVectors(p, ray.origin).dot(ray.direction); if (along <= 0 || along > Math.min(bd, t.reach || 3)) continue;
        if (ray.distanceSqToPoint(p) < (t.r || 0.12) ** 2) { bd = along; best = t; } }
      // (a door nearer than any detail still wins)
      if (best && base) { const saved = best; if (base(ray, bd)) return true; best = saved; }
      if (best) { best.onTap(); return true; }
      return base ? base(ray, maxDist) : false;
    };
    // VR: a hand pressed (grip or trigger) right at one of them
    room.doorHands = (hands) => {
      if (baseH) baseH(hands);
      for (const h of hands || []) { const p = h.pos, pressed = !!(h.sq || h.sel); if (!p) continue;
        if (pressed && !h._detWas && !h._door && !h.held) for (const t of this.list) { if (t.live && !t.live()) continue; const q = typeof t.pos === 'function' ? t.pos(P) : P.copy(t.pos); if (q.distanceTo(p) < Math.max(0.1, (t.r || 0.12) * 1.2)) { t.onTap(); h.pulse && h.pulse(0.5, 40); break; } }
        h._detWas = pressed; }
    };
  }
  add(t) { this.list.push(t); return t; }
}

// a soft round blob texture (puffs of steam, glows)
let _blob = null;
export function blobTex() {
  if (_blob) return _blob;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  _blob = new THREE.CanvasTexture(c); return _blob;
}
// a canvas texture of its own (for the few things that change: a phone's screen, the snow globe's scene)
export function ownTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.canvas = c; return t; }
