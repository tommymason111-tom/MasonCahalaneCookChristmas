// Grid navigation for the characters: a walkable grid over the level (cells
// blocked by furniture and walls, padded by a body width) and A* paths, so the
// squad can find their way round a whole pub or supermarket.
import * as THREE from 'three';
import { straight } from './pace.js';

const _spot = new THREE.Vector2();
export class NavGrid {
  constructor(room, cell = 0.3, pad = 0.28) {
    const b = room.bounds;
    this.cell = cell; this.x0 = b.x0; this.z0 = b.z0;
    this.nx = Math.ceil((b.x1 - b.x0) / cell); this.nz = Math.ceil((b.z1 - b.z0) / cell);
    this.free = new Uint8Array(this.nx * this.nz);
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = this.x0 + (i + 0.5) * cell, z = this.z0 + (j + 0.5) * cell;
      this.free[j * this.nx + i] = x > b.x0 + pad && x < b.x1 - pad && z > b.z0 + pad && z < b.z1 - pad ? 1 : 0;
    }
    // (FASTER LOADING: each blocker marks just the cells round it, by the very same test, instead of every cell testing every
    // blocker: the same grid, a fraction of the time (it was most of a second of the house's build on a headset))
    const nx = this.nx, nz = this.nz, free = this.free;
    for (const k of room.blockers) {
      const i0 = Math.max(0, Math.floor((k.x0 - pad - this.x0) / cell - 0.5) - 1), i1 = Math.min(nx - 1, Math.ceil((k.x1 + pad - this.x0) / cell - 0.5) + 1);
      const j0 = Math.max(0, Math.floor((k.z0 - pad - this.z0) / cell - 0.5) - 1), j1 = Math.min(nz - 1, Math.ceil((k.z1 + pad - this.z0) / cell - 0.5) + 1);
      for (let j = j0; j <= j1; j++) { const z = this.z0 + (j + 0.5) * cell; if (!(z > k.z0 - pad && z < k.z1 + pad)) continue;
        for (let i = i0; i <= i1; i++) { const q = j * nx + i; if (!free[q]) continue; const x = this.x0 + (i + 0.5) * cell; if (x > k.x0 - pad && x < k.x1 + pad) free[q] = 0; } }
    }
  }
  idx(x, z) {
    const i = Math.floor((x - this.x0) / this.cell), j = Math.floor((z - this.z0) / this.cell);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return -1;
    return j * this.nx + i;
  }
  center(k, out = new THREE.Vector2()) { return out.set(this.x0 + ((k % this.nx) + 0.5) * this.cell, this.z0 + (Math.floor(k / this.nx) + 0.5) * this.cell); }
  // nearest free cell (spiral search)
  nearestFree(x, z) {
    const k = this.idx(x, z);
    if (k >= 0 && this.free[k]) return k;
    const ci = Math.floor((x - this.x0) / this.cell), cj = Math.floor((z - this.z0) / this.cell);
    for (let r = 1; r < 25; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const i = ci + di, j = cj + dj;
      if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue;
      if (this.free[j * this.nx + i]) return j * this.nx + i;
    }
    return -1;
  }
  // A* from (x0,z0) to (x1,z1): array of Vector2 waypoints (simplified), or null
  // (how long path finding has taken this frame: main.js zeroes it every frame. Once it's over BUDGET, anyone else setting
  // off this frame walks straight at their goal for a frame and gets their route on the next: several people picking
  // somewhere to go in the same frame stuttered the game)
  get busy() { return this.spent > 3; }
  path(x0, z0, x1, z1) { const t0 = performance.now(); try { const J = this.look(this.one || (this.one = {}), x0, z0, x1, z1); return J.out !== undefined ? J.out : this.search(J, Infinity) ? this.pull(J) : null; } finally { this.spent = (this.spent || 0) + performance.now() - t0; } }
  // THE SAME, A BIT AT A TIME, for whoever can wait a moment: undefined: not found yet, ask again next picture. A long way round (out of the garden, through the house and
  // up the drive) is thousands of squares, and took a picture and a half by itself on a headset. `who`: they take turns. The same route as path() gives, from where they
  // stood when they first asked
  ask(who, x0, z0, x1, z1) {
    if (this.busy) return undefined; const t0 = performance.now(); let J = this.job; if (J && J.who !== who) { if (t0 - J.t < 400) return undefined; J = null; }      // (somebody else's is half done; or was, and they've thought better of it)
    try {
      if (!J || J.x1 !== x1 || J.z1 !== z1) { J = this.look(this.two || (this.two = {}), x0, z0, x1, z1); if (J.out !== undefined) { this.job = null; return J.out; } J.who = who; J.found = false; this.job = J; }
      if (!J.found) { const r = this.search(J, 1.5); if (r === null) { J.t = performance.now(); return undefined; } if (!r) { this.job = null; return null; } J.found = true; if (performance.now() - t0 > 0.7) { J.t = performance.now(); return undefined; } }
      const out = this.pull(J, 1.5); if (out === undefined) { J.t = performance.now(); return undefined; } this.job = null; return out;
    } finally { this.spent = (this.spent || 0) + performance.now() - t0; }
  }
  // (J: one search's own workings, kept between searches, not made afresh: half a megabyte for the pub, every time anyone set off somewhere. A cell's g / came / closed only
  //  count if they were set in THIS search (its stamp))
  look(J, x0, z0, x1, z1) {
    const s = this.nearestFree(x0, z0), t = this.nearestFree(x1, z1); J.x1 = x1; J.z1 = z1; J.who = null; J.out = s < 0 || t < 0 ? null : s === t ? [new THREE.Vector2(x1, z1)] : undefined; if (J.out !== undefined) return J;
    const n = this.nx * this.nz; if (!J.g || J.g.length !== n) { J.g = new Float32Array(n); J.f = new Float32Array(n); J.came = new Int32Array(n); J.seen = new Uint32Array(n); J.shut = new Uint32Array(n); J.gen = 0; J.heap = []; }
    if (++J.gen >= 0xffffffff) { J.seen.fill(0); J.shut.fill(0); J.gen = 1; }
    J.t1 = t; J.pts = J.way = null; J.a = 0; J.n = 0; J.iter = 0; J.seen[s] = J.gen; J.g[s] = 0; J.came[s] = -1; J.f[s] = 0; J.heap[J.n++] = s; return J;
  }
  // true: found, false: no way there, null: had its `most` milliseconds. On plain numbers, with nothing made and no little functions asked for each square
  search(J, most) {
    const G = J.g, f = J.f, came = J.came, seen = J.seen, shut = J.shut, cur = J.gen, heap = J.heap, t = J.t1, free = this.free, nx = this.nx, nz = this.nz, tx = t % nx, tz = (t - tx) / nx, till = most < 1e6 ? performance.now() + most : 0; let hn = J.n, iter = J.iter;
    // a binary heap of cells ordered by f (fast even across a whole pub)
    while (hn > 0 && iter++ < 40000) {
      if (till && (iter & 127) === 0 && performance.now() > till) { J.n = hn; J.iter = iter; return null; }
      const k = heap[0], last = heap[--hn];
      if (hn > 0) { let i = 0; const fl = f[last];
        for (;;) { const l = 2 * i + 1, r = l + 1; let m = -1, fm = fl;
          if (l < hn && f[heap[l]] < fm) { m = l; fm = f[heap[l]]; }
          if (r < hn && f[heap[r]] < fm) m = r;
          if (m < 0) break; heap[i] = heap[m]; i = m; }
        heap[i] = last; }
      if (k === t) return true;
      if (shut[k] === cur) continue; shut[k] = cur;
      const ki = k % nx, kj = (k - ki) / nx, gk = G[k];
      for (let dj = -1; dj <= 1; dj++) { const j = kj + dj; if (j < 0 || j >= nz) continue; const row = j * nx, az = j > tz ? j - tz : tz - j;
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const i = ki + di; if (i < 0 || i >= nx) continue;
          const m = row + i;
          if (!free[m] || shut[m] === cur) continue;
          if (di && dj && (!free[kj * nx + i] || !free[row + ki])) continue;   // no corner cutting
          const ng = gk + (di && dj ? 1.414 : 1);
          if (seen[m] !== cur || ng < G[m]) { seen[m] = cur; G[m] = ng; came[m] = k; const ax = i > tx ? i - tx : tx - i; f[m] = ng + (ax > az ? ax + 0.414 * az : az + 0.414 * ax);
            let q = hn++; const fm = f[m]; while (q > 0) { const p = (q - 1) >> 1; if (f[heap[p]] <= fm) break; heap[q] = heap[p]; q = p; } heap[q] = m; }
        } }
    }
    return false;
  }
  // the squares it goes through, down to the corners it turns at (undefined: had its `most` milliseconds, go on from there next time)
  pull(J, most = Infinity) {
    const x1 = J.x1, z1 = J.z1, came = J.came, t = J.t1, till = most < 1e6 ? performance.now() + most : 0; let pts = J.pts, out = J.way, a = J.a;
    if (!pts) {
    const cells = []; for (let k = t; k !== -1; k = came[k]) cells.push(k);      // (every cell on the way was set in this search)
    cells.reverse();
    // string-pull: keep only the waypoints needed for straight walking
    pts = J.pts = cells.map(k => this.center(k)); out = J.way = []; a = 0; }
    // (looking back from the far end, one square nearer each time, what's in the way is nearly always the same thing in the same place: so that's looked at first
    //  (_hit: how far along it was), instead of walking the whole line again to find it. The same answer, and most of what a long way round cost)
    while (a < pts.length - 1) {
      if (till && a && performance.now() > till) { J.a = a; return undefined; }
      let b = pts.length - 1; this._hit = 0;
      while (b > a + 1 && !this.clear(pts[a], pts[b])) b--;
      out.push(pts[b]); a = b;
    }
    J.pts = J.way = null;
    { const tk = this.idx(x1, z1); if (tk >= 0 && this.free[tk]) out[out.length - 1] = new THREE.Vector2(x1, z1); }   // (a goal inside furniture: stop at the nearest free spot instead)
    return out;
  }
  // a straight line is only "clear" if a body's width either side of it is too: the line alone let a route graze a lamp
  // post or a door's corner closer than a body (0.22 m) fits, and whoever walked it was held on the corner till they gave up
  clear(a, b) {
    const dx = b.x - a.x, dz = b.y - a.y, d = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)), steps = Math.ceil(d / (this.cell * 0.5)), h = this._hit;
    if (h > 0) for (let s = Math.max(1, h - 1), e = Math.min(steps - 1, h + 1); s <= e; s++) if (!this.fits(a.x + dx * (s / steps), a.y + dz * (s / steps))) { this._hit = s; return false; }
    for (let s = 1; s < steps; s++) if (!this.fits(a.x + dx * (s / steps), a.y + dz * (s / steps))) { this._hit = s; return false; }
    return true;
  }
  fits(x, z) {
    const free = this.free, x0 = this.x0, z0 = this.z0, c = this.cell, nx = this.nx, nz = this.nz;
    for (let dz = -0.1; dz < 0.15; dz += 0.1) { const j = Math.floor((z + dz - z0) / c); if (j < 0 || j >= nz) return false;
      for (let dx = -0.1; dx < 0.15; dx += 0.1) { const i = Math.floor((x + dx - x0) / c); if (i < 0 || i >= nx || !free[j * nx + i]) return false; } }
    return true;
  }
  // where a room's players start: n spots round (x, z), a body's width apart, all walkable and reached from there on foot
  // (never through a wall), nearest first, the ones behind you (out of the door) last. The same on every game, so each
  // player takes theirs by their place in the room. (A straight line either side of the door put the fifth player onwards
  // inside the walls or out in the car park)
  spread(x, z, yaw, n, gap = 0.75, ok = null) {      // (ok(x, z): somewhere else it has to be, e.g. indoors like the start)
    const key = [x, z, yaw, n, gap].join(','); if (this._spread && this._spread.key === key) return this._spread.out;
    const s = this.nearestFree(x, z), out = [new THREE.Vector2(x, z)]; if (s < 0) return out;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), dist = new Map([[s, 0]]), q = [s], cand = [];
    for (let h = 0; h < q.length && dist.get(q[h]) < 40; h++) { const k = q[h], ki = k % this.nx, kj = Math.floor(k / this.nx), d = dist.get(k);
      const c = this.center(k), behind = (c.x - x) * fx + (c.y - z) * fz < -0.4; if (!ok || ok(c.x, c.y)) cand.push({ c, sc: d * this.cell + (behind ? 1.2 : 0) });
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i = ki + di, j = kj + dj;
        if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const m = j * this.nx + i;
        if (!this.free[m] || dist.has(m) || (di && dj && (!this.free[kj * this.nx + i] || !this.free[j * this.nx + ki]))) continue;
        dist.set(m, d + 1); q.push(m); } }
    cand.sort((a, b) => a.sc - b.sc);
    for (const { c } of cand) { if (out.length >= n) break; if (out.every(o => o.distanceTo(c) >= gap)) out.push(c); }
    this._spread = { key, out }; return out;
  }
  // room to stand about there without being in anybody's way? (Not in a doorway, a corridor or the gap between two worktops)
  roomy(x, z) { const k = this.idx(x, z); if (k < 0) return false; const i = k % this.nx, j = Math.floor(k / this.nx); let n = 0;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (i + di >= 0 && i + di < this.nx && j + dj >= 0 && j + dj < this.nz && this.free[(j + dj) * this.nx + i + di]) n++; return n >= 17; }
  // the nearest such place on foot from (x, z) that ok(x, z) likes, without going through a way(x, z) that says no
  roomNear(x, z, ok, way) { const s = this.nearestFree(x, z); if (s < 0) return null; const seen = new Set([s]), q = [s], c = new THREE.Vector2();
    for (let h = 0; h < q.length && h < 900; h++) { const k = q[h]; this.center(k, c); if (h && this.roomy(c.x, c.y) && ok(c.x, c.y)) return c.clone();
      for (const d of [1, -1, this.nx, -this.nx]) { const m = k + d; if (m < 0 || m >= this.free.length || !this.free[m] || seen.has(m)) continue; this.center(m, c); if (!way(c.x, c.y)) continue; seen.add(m); q.push(m); } }
    return null; }
  // spread-out hang-out spots with some elbow room
  sampleSpots(n, minGap = 2.2) { return straight(this.spotsBit(n, minGap)); }
  *spotsBit(n, minGap = 2.2) {      // (the same, a bit at a time: pace.js slowly())
    const out = [], cand = [];
    for (let k = 0; k < this.free.length; k++) {
      if (!(k & 4095)) yield; if (!this.free[k]) continue;
      const i = k % this.nx, j = Math.floor(k / this.nx);
      let room = true;
      for (let dj = -2; dj <= 2 && room; dj++) for (let di = -2; di <= 2; di++) { const m = (j + dj) * this.nx + (i + di); if (i + di < 0 || i + di >= this.nx || j + dj < 0 || j + dj >= this.nz || !this.free[m]) { room = false; break; } }
      if (room) cand.push(k);
    }
    for (let tries = 0; tries < 3000 && out.length < n && cand.length; tries++) { if (!(tries & 255)) yield;
      const p = this.center(cand[Math.floor(Math.random() * cand.length)], _spot); let clear = true;
      for (let q = 0; q < out.length; q++) { const dx = out[q].x - p.x, dy = out[q].y - p.y; if (dx * dx + dy * dy <= minGap * minGap) { clear = false; break; } }      // (up to three thousand goes, each asked of all there are so far)
      if (clear) out.push(p.clone());
    }
    return out;
  }
}
