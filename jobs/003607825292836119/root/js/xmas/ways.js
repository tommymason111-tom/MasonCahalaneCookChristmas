// THE WAY THERE (Nan's Hangry: the fairy lights along the floor in the headset, the GPS on a phone or computer): like a sat
// nav, always somewhere you can really walk.
//
//   Ways(room)      a map of the house from above in 10 cm squares: where your feet can go by the game's own walls (player.js,
//                   clampHead: the same ones that stop you), what's in the way there (chairs, plants, presents, anything the
//                   little details' surface map can see stood on the floor), and what's a wall. Doors are never walls: shut, they
//                   open for you, so the way goes through them.
//   to(goal, out)   somewhere to go: it finds the spot you'd stand to reach it (the same side of the wall as it, in front of the
//                   cupboard or fridge it's in), then works outwards from there, square by square, how to get to it from
//                   everywhere (it stops a bit past where you are, and carries on if you wander off): so when you go another
//                   way, the new way's there at once.
//   work(ms)        all of it is done a couple of milliseconds a picture.
//   way(x, z)       the way from here: { px, pz, s (how far along each point is), len, end, bulbs, wire }, kept to the middle of
//                   doorways and off the furniture, its corners rounded. The lights are counted from where it ends, sat on the
//                   floor or in the middle of a stair, so they stay put as you walk.
import * as THREE from 'three';

const C = 0.1, BODY = 0.25, SIDE = 0.45;      // (a square; how near a wall your middle can be (player.js: 0.22); how near's a bit close)
const NO = 0, OK = 1, TIGHT = 2, MESS = 3, KIND = 3, WALL = 4, REACH = 8, THING = 16;      // (each square: what sort it is, and: a wall stands here, you can get here, something stands here)
export const STEP = 0.3;      // (between the lights)
const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1], W = [0, 10, 15, 130];
const COST = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let d = 0; d < 2; d++) COST.push(Math.round((W[a] + W[b]) / 2 * (d ? 1.414 : 1)));
const _a = new THREE.Vector3(), _c = new THREE.Vector3(), _b = new THREE.Box3(), clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// where a line from (x, z), going (X, Z), first meets a box seen from above: 0.. 1 of the way along (2: it doesn't. Stood in it: that one doesn't count)
export function cross(x, z, X, Z, b) { let a = 0, c = 1; for (let i = 0; i < 2; i++) { const p = i ? z : x, d = i ? Z : X, lo = i ? b.z0 : b.x0, hi = i ? b.z1 : b.x1; if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return 2; continue; } let q = (lo - p) / d, w = (hi - p) / d; if (q > w) { const t = q; q = w; w = t; } if (q > a) a = q; if (w < c) c = w; if (a > c) return 2; } return a > 0 ? a : 2; }

export class Ways {
  constructor(room) {
    this.room = room; const b = room.bounds; this.x0 = b.x0; this.z0 = b.z0; this.nx = Math.ceil((b.x1 - b.x0) / C); this.nz = Math.ceil((b.z1 - b.z0) / C);
    this.map = null; this.mats = []; this.jobs = [this.build()]; this.made = false; this.goal = null; this.spot = null; this.ver = 0; this.ms = 0; this.worst = 0;
  }
  floor(x, z) { return this.room.floorAt ? this.room.floorAt(x, z) || 0 : 0; }
  // (as it's drawn, where that's lower: the house says a doorway's as high as the deck outside it from the middle of the wall)
  drawn(x, z) { const f = this.floor(x, z), M = this.map, c = M ? M.idx(x, z) : -1; if (c < 0 || f < 0.05) return f; let t = M.top[c]; if (t > f + 1) for (const o of [1, -1, M.nx, -M.nx]) if (M.top[c + o] < t) t = M.top[c + o]; return t < f - 0.05 && t > f - 0.5 ? t : f; }
  idx(x, z) { const i = Math.floor((x - this.x0) / C), j = Math.floor((z - this.z0) / C); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  cx(k) { return this.x0 + (k % this.nx + 0.5) * C; }
  cz(k) { return this.z0 + (Math.floor(k / this.nx) + 0.5) * C; }

  // ---------------- the map ----------------
  *build() {
    const { nx, nz, room } = this, n = nx * nz, K = this.K = new Uint8Array(n).fill(OK), m = Math.ceil(BODY / C);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (i >= m && i < nx - m && j >= m && j < nz - m) { i = nx - m - 1; continue; } K[j * nx + i] = NO; }
    yield; const doors = new Set((room.doors || []).map(d => d && d.blk).filter(Boolean)); let c = 0;
    for (const b of room.blockers || []) {
      if (b.pocket || b.door || doors.has(b) || !(b.x1 > b.x0 - 1) || b.x0 < -9000) continue; if (++c % 12 === 0) yield;
      const fl = this.floor((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2), top = (b.y1 ?? 1) - fl; if (b.soft && top < 0.07) continue;
      const r = b.soft ? 0.2 : SIDE, wall = !b.soft && top > 1.5 && !((b.y0 || 0) - fl > 0.6);
      const i0 = Math.max(0, Math.floor((b.x0 - r - this.x0) / C)), i1 = Math.min(nx - 1, Math.floor((b.x1 + r - this.x0) / C)), j0 = Math.max(0, Math.floor((b.z0 - r - this.z0) / C)), j1 = Math.min(nz - 1, Math.floor((b.z1 + r - this.z0) / C));
      for (let j = j0; j <= j1; j++) { const z = this.z0 + (j + 0.5) * C, dz = z < b.z0 ? b.z0 - z : z > b.z1 ? z - b.z1 : 0;
        for (let i = i0; i <= i1; i++) { const x = this.x0 + (i + 0.5) * C, dx = x < b.x0 ? b.x0 - x : x > b.x1 ? x - b.x1 : 0, d = Math.hypot(dx, dz), k = j * nx + i; let v = K[k], q = v & KIND;
          if (dx <= C / 2 && dz <= C / 2) v |= THING | (wall ? WALL : 0);
          if (b.soft) { if (d <= 0.06) q = q === NO ? NO : MESS; else if (d <= r && q === OK) q = TIGHT; } else if (d <= BODY) q = NO; else if (d <= r && q === OK) q = TIGHT;
          K[k] = (v & ~KIND) | q; } } }
    yield; yield* this.doorLeaves(); yield* this.reach();
    this.dist = new Int32Array(n); this.from = new Uint8Array(n); this.next = new Int32Array(n); this.prev = new Int32Array(n); this.head = new Int32Array(256); this.made = true; this.ver++;
  }
  // (a door stood open is in the way where its leaf is)
  // the doors you walk through, and whether one's shut (Sandy Bay's room doors are built open: 'open' is shut for those)
  big() { return this.bigs || (this.bigs = (this.room.doors || []).filter(d => d && d.group && ((d.h || 0) > 1.6 || d.lowY === false) && !/wardrobe|fridge|freezer|cupboard/i.test(d.name || ''))); }
  closed(d) { return d.lowY === false ? d.isOpen : !d.isOpen; }
  // the first shut one on the way, from s to s + far: { d, s, x, z }
  shutOn(R, s, far) { const p = { x: 0, z: 0 }; let best = null; for (const d of this.big()) { if (!this.closed(d)) continue; const b = d.box && d.box.isBox3 ? d.box : null, a = _a.set(b ? b.min.x : 0, 0.5, b ? (b.min.z + b.max.z) / 2 : 0), c = _c.set(b ? b.max.x : d.w || 0.8, 0.5, b ? (b.min.z + b.max.z) / 2 : 0); if (b && b.max.z - b.min.z > b.max.x - b.min.x) { a.set((b.min.x + b.max.x) / 2, 0.5, b.min.z); c.set((b.min.x + b.max.x) / 2, 0.5, b.max.z); } d.group.localToWorld(a); d.group.localToWorld(c);
      const ux = c.x - a.x, uz = c.z - a.z, L = ux * ux + uz * uz || 1; let was = null; for (let q = s; q <= Math.min(R.len, s + far); q += 0.1) { this.at(R, q, p); const n = (p.x - a.x) * uz - (p.z - a.z) * ux, t = ((p.x - a.x) * ux + (p.z - a.z) * uz) / L; if (was != null && n * was <= 0 && t > -0.1 && t < 1.1) { if (!best || q < best.s) best = { d, s: q, x: (a.x + c.x) / 2, z: (a.z + c.z) / 2 }; break; } was = n; } }
    return best; }
  *doorLeaves() {
    const b = new THREE.Box3(), shut = this.shut = []; let c = 0; for (const d of this.big()) { const closed = this.closed(d);
      if (d.box && d.box.isBox3) b.copy(d.box); else if (d.w) { b.min.set(0, 0, -0.03); b.max.set(d.w, d.h, 0.03); } else continue; d.group.updateWorldMatrix(true, false); b.applyMatrix4(d.group.matrixWorld); if (b.max.x - b.min.x > 1.7 || b.max.z - b.min.z > 1.7) continue; if (closed) { shut.push([b.min.x - 0.1, b.max.x + 0.1, b.min.z - 0.1, b.max.z + 0.1]); continue; } this.mess(b.min.x, b.max.x, b.min.z, b.max.z); if (++c % 3 === 0) yield; }
  }
  mess(x0, x1, z0, z1) { const { nx, nz, K } = this; for (let j = Math.max(0, Math.floor((z0 - 0.1 - this.z0) / C)); j <= Math.min(nz - 1, Math.floor((z1 + 0.1 - this.z0) / C)); j++) for (let i = Math.max(0, Math.floor((x0 - 0.1 - this.x0) / C)); i <= Math.min(nx - 1, Math.floor((x1 + 0.1 - this.x0) / C)); i++) { const k = j * nx + i, x = this.x0 + (i + 0.5) * C, z = this.z0 + (j + 0.5) * C, inn = x > x0 - 0.05 && x < x1 + 0.05 && z > z0 - 0.05 && z < z1 + 0.05, q = K[k] & KIND; if (q === NO) continue; if (inn) K[k] = (K[k] & ~KIND) | MESS | THING; else if (q === OK) K[k] = (K[k] & ~KIND) | TIGHT; } }
  // everywhere you can walk to from the front door
  *reach() {
    const { nx, nz, K, room } = this, st = room.start || { x: 0, z: 0 }, s = this.near(st.x, st.z, 0); if (s < 0) return; const q = new Int32Array(nx * nz); let a = 0, e = 0; q[e++] = s; K[s] |= REACH;
    while (a < e) { const k = q[a++], i = k % nx, j = (k - i) / nx; if (a % 2000 === 0) yield;
      for (let d = 0; d < 8; d++) { const x = i + DI[d], y = j + DJ[d]; if (x < 0 || y < 0 || x >= nx || y >= nz) continue; const m = y * nx + x, v = K[m]; if ((v & REACH) || !(v & KIND)) continue; if (d > 3 && (!(K[j * nx + x] & KIND) || !(K[y * nx + i] & KIND))) continue; K[m] = v | REACH; q[e++] = m; } }
  }
  // what the little details' surface map can see stood on the floor (once it's drawn: details_core.js)
  // (a floor that's a bit higher than the house says: the sheds' boards (flat for 60 cm and more both ways), a kerb (a long flat strip))
  boards(M, c) { const T = M.top, y = T[c], mx = M.nx, run = (o) => { let n = 1; for (let k = c + o, i = 0; i < 14 && Math.abs(T[k] - y) < 0.012; k += o, i++) n++; for (let k = c - o, i = 0; i < 14 && Math.abs(T[k] - y) < 0.012; k -= o, i++) n++; return n; }; const a = run(1), b = run(mx); return (a >= 12 && b >= 12) || Math.max(a, b) >= 26; }
  // (D: the little details, once they're all made: their map of the house, and a box round each of them)
  see(D) { if (this.map || !D || !D.done || !D.map || !D.map.vTri) return; this.map = D.map; this.jobs.push(this.clutter(D.map, (D.statics && D.statics.boxes) || [])); }
  *clutter(M, boxes) {
    for (const b of boxes) { const w = b.max.x - b.min.x, d = b.max.z - b.min.z, f = this.floor((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2); if (w < 1.6 && d < 1.6 && b.min.y < f + 0.12 && b.min.y > f - 0.2 && b.max.y > f + 0.004) { if (b.max.y > f + 0.03) this.mess(b.min.x, b.max.x, b.min.z, b.max.z); else if (w > 0.12 && d > 0.12) this.mats.push([b.min.x, b.max.x, b.min.z, b.max.z, b.max.y]); } } yield;      // (something flat, like a mat: the lights sit on it)
    const { nx, K } = this, F = M.floor, T = M.top, mx = M.nx, q = [], hi = (c) => { let f = F[c]; for (const o of [1, -1, mx, -mx, mx + 1, mx - 1, -mx + 1, -mx - 1]) { const g = F[c + o]; if (g > f) f = g; } return T[c] - f; };      // (the edge of a stair isn't something in the way)
    const j0 = Math.max(0, Math.ceil((M.z0 - this.z0) / C) + 1), j1 = Math.min(this.nz - 1, Math.floor((M.z0 + M.nz * M.cell - this.z0) / C) - 2), i0 = Math.max(0, Math.ceil((M.x0 - this.x0) / C) + 1), i1 = Math.min(nx - 1, Math.floor((M.x0 + mx * M.cell - this.x0) / C) - 2);
    for (let j = j0; j <= j1; j++) { if (j % 2 === 0) yield; for (let i = i0; i <= i1; i++) { const k = j * nx + i, v = K[k]; if (!(v & KIND) || (v & KIND) === MESS) continue; const x = this.x0 + (i + 0.5) * C, z = this.z0 + (j + 0.5) * C; let h = false;
      for (let s = 0; s < 4 && !h; s++) { const c = M.idx(x + (s & 1 ? 0.025 : -0.025), z + (s & 2 ? 0.025 : -0.025)); if (c > mx && c < T.length - mx - 1) { const u = hi(c); h = u > 0.07 && u < 1.8 && !(u < 0.15 && this.boards(M, c)); } } if (h && !this.shut.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3])) q.push(k); } }      // (nor's a shut door: it opens)
    yield; for (const k of q) K[k] = (K[k] & ~KIND) | MESS | THING; for (const k of q) for (let d = 0; d < 8; d++) { const m = k + DI[d] + DJ[d] * nx; if ((K[m] & KIND) === OK) K[m] = (K[m] & ~KIND) | TIGHT; }
    if (q.length) { this.ver++; if (this.goal) this.again = true; }
  }

  // ---------------- somewhere to go ----------------
  // the nearest square you can stand on, never the far side of a wall (bit: only ones like this; over: the far side will do)
  near(x, z, bit = REACH, far = 14, over = false) {
    const ci = Math.floor((x - this.x0) / C), cj = Math.floor((z - this.z0) / C), { nx, nz, K } = this; let best = -1, bd = Infinity;
    for (let r = 0; r <= far; r++) { if (best >= 0 && r * C > bd + C) break; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di += (Math.abs(dj) === r ? 1 : 2 * r || 1)) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const k = j * nx + i, v = K[k]; if (!(v & KIND) || (bit && !(v & bit))) continue; const X = this.cx(k), Z = this.cz(k), d = Math.hypot(X - x, Z - z); if (d < bd && (over || !this.walled(x, z, X, Z))) { bd = d; best = k; } } }
    return best;
  }
  // the square you're on (or, somehow the wrong side of something, the nearest there is)
  me(x, z) { const k = this.near(x, z); return k >= 0 ? k : this.near(x, z, REACH, 40, true); }
  // is there a wall between here and there? (not: what the thing itself is in)
  walled(ax, az, bx, bz, own = null) { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.05); for (let s = 0; s <= n; s++) { const t = n ? s / n : 0, x = ax + (bx - ax) * t, z = az + (bz - az) * t, k = this.idx(x, z); if (k < 0) return true; if (!(this.K[k] & WALL)) continue; if (own && own.some(b => x > b.x0 - 0.06 && x < b.x1 + 0.06 && z > b.z0 - 0.06 && z < b.z1 + 0.06)) continue; return true; } return false; }
  // what might be between you and somebody, up to `far` from (x, z): { tall: walls, tall cupboards, doors wherever they've been left; low: worktops, tables }
  about(x, z, far) {
    const L = this.solidB || (this.solidB = (() => { const doors = new Set((this.room.doors || []).map(d => d && d.blk).filter(Boolean)), out = []; for (const b of this.room.blockers || []) { if (b.soft || b.pocket || b.door || doors.has(b) || !(b.x1 > b.x0 - 1) || b.x0 < -9000) continue; const fl = this.floor((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2), top = (b.y1 ?? 1) - fl; if (top < 0.35 || (b.y0 || 0) - fl > 1.5) continue; out.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, tall: top > 1.2 }); } return out; })());
    const A = { tall: [], low: [] }; for (const b of L) if (b.x0 < x + far && b.x1 > x - far && b.z0 < z + far && b.z1 > z - far) A[b.tall ? 'tall' : 'low'].push(b);
    for (const d of this.big()) { const b = d.box && d.box.isBox3 ? _b.copy(d.box) : d.w ? (_b.min.set(0, 0, -0.03), _b.max.set(d.w, d.h, 0.03), _b) : null; if (!b) continue; d.group.updateWorldMatrix(true, false); b.applyMatrix4(d.group.matrixWorld); if (b.min.x < x + far && b.max.x > x - far && b.min.z < z + far && b.max.z > z - far) A.tall.push({ x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }); }
    return A; }
  // could you see somebody stood at (X, Z) from (x, z)? 2: all of them. 1: over something low. 0: no, not properly
  sees(A, x, z, X, Z) { const l = Math.hypot(X - x, Z - z) || 1, ox = -(Z - z) / l * 0.17, oz = (X - x) / l * 0.17; for (const b of A.tall) for (let k = -1; k <= 1; k++) if (cross(x, z, X + ox * k - x, Z + oz * k - z, b) < 1) return 0; for (const b of A.low) if (cross(x, z, X - x, Z - z, b) < 1) return 1; return 2; }
  // can somebody stand there? 0: no (a wall, furniture, something on the floor, nowhere you can get to); 1: it's a bit close to something; 2: yes
  free(x, z) { const k = this.idx(x, z), v = k < 0 ? 0 : this.K[k], q = v & KIND; return !(v & REACH) || q === NO || q === MESS ? 0 : q === TIGHT ? 1 : 2; }
  // where you'd stand to reach it. out: the way its cupboard or fridge faces
  stand(g, out) {
    const { nx, nz, K } = this, own = (this.room.blockers || []).filter(b => !b.soft && g.x > b.x0 && g.x < b.x1 && g.z > b.z0 && g.z < b.z1), gf = this.floor(g.x, g.z), ci = Math.floor((g.x - this.x0) / C), cj = Math.floor((g.z - this.z0) / C); let best = -1, bs = Infinity;
    for (const [lo, hi] of [[0, 10], [10, 18], [18, 30]]) { for (let dj = -hi; dj <= hi; dj++) for (let di = -hi; di <= hi; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) < lo) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const k = j * nx + i, v = K[k]; if (!(v & REACH)) continue;
        const x = this.cx(k), z = this.cz(k), dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz), q = v & KIND; let s = d + (q === MESS ? 0.9 : q === TIGHT ? 0.06 : 0) + (d < 0.35 ? 0.35 - d : 0); if (out && d > 0.01) s += 0.5 * (1 - (dx * out.x + dz * out.z) / d); if (s >= bs) continue;
        if (Math.abs(this.floor(x, z) - gf) > 0.3) s += 1.5; if (s >= bs || this.walled(x, z, g.x, g.z, own)) continue; bs = s; best = k; } if (best >= 0) break; }
    if (best < 0) best = this.near(g.x, g.z, REACH, 40); return best >= 0 ? best : this.near(g.x, g.z, REACH, 90, true);      // (thrown somewhere you can't get to: as near as you can)
  }
  to(goal, out = null) { this.next1 = { x: goal.x, y: goal.y, z: goal.z, out: out ? { x: out.x, z: out.z } : null }; }
  aim() { const g = this.next1; this.next1 = null; if (!g) return; const k = this.stand(g, g.out); this.goal = g; this.spot = k; this.again = false; this.gen = (this.gen || 0) + 1; if (k < 0) return; const { dist, next, prev, head } = this; dist.fill(0x7fffffff); head.fill(-1); this.cur = 0; this.left = 1; dist[k] = 0; this.from[k] = 255; next[k] = -1; prev[k] = -1; head[0] = k; }
  // outwards from it, nearest squares first (each list holds the squares at one distance), till it's a bit past square `me`
  spread(me, end) {
    const { K, dist, from, next, prev, head, nx, nz } = this; let cur = this.cur, left = this.left, n = 0;
    while (left > 0) { if (me >= 0 && dist[me] + 260 <= cur) break; const b = cur & 255; let k = head[b];
      if (k < 0) { cur++; continue; }
      const nk = next[k]; head[b] = nk; if (nk >= 0) prev[nk] = -1; left--;
      const i = k % nx, j = (k - i) / nx, a = (K[k] & KIND) * 8, dk = dist[k];
      for (let d = 0; d < 8; d++) { const x = i + DI[d], y = j + DJ[d]; if (x < 0 || y < 0 || x >= nx || y >= nz) continue; const m = y * nx + x, q = K[m] & KIND; if (!q || (d > 3 && (!(K[j * nx + x] & KIND) || !(K[y * nx + i] & KIND)))) continue; const v = dk + COST[a + q * 2 + (d > 3 ? 1 : 0)], o = dist[m]; if (v >= o) continue;
        if (o !== 0x7fffffff) { const p = prev[m], nn = next[m]; if (p < 0) head[o & 255] = nn; else next[p] = nn; if (nn >= 0) prev[nn] = p; } else left++;
        dist[m] = v; from[m] = d; const B = v & 255, h = head[B]; next[m] = h; prev[m] = -1; if (h >= 0) prev[h] = m; head[B] = m; }
      if ((++n & 127) === 0 && performance.now() > end) break; }
    this.cur = cur; this.left = left;
  }
  known(k) { return k >= 0 && this.made && this.goal && this.dist[k] < this.cur; }
  // a couple of milliseconds of whatever's to be done. (x, z): where you are. True: the way from there is known
  work(ms, x, z) {
    const t0 = performance.now(), end = t0 + ms;
    try { while (this.jobs.length) { if (this.jobs[0].next().done) this.jobs.shift(); if (performance.now() > end) return false; }
      if (!this.next1 && this.again) this.next1 = this.goal; if (this.next1) { this.aim(); return false; }      // (a picture each)
      if (!this.goal || this.spot < 0) return false; const me = this.me(x, z); if (me < 0) return false; if (this.dist[me] < this.cur) return true; this.spread(me, end); return false; }
    finally { const t = performance.now() - t0; this.ms += t; if (t > this.worst) this.worst = t; }
  }

  // ---------------- the way ----------------
  // a straight line there: is it all squares no worse than `cap`?
  clear(ax, az, bx, bz, cap) { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.05), K = this.K; for (let s = 0; s <= n; s++) { const t = n ? s / n : 0, k = this.idx(ax + (bx - ax) * t, az + (bz - az) * t), q = k < 0 ? NO : K[k] & KIND; if (q === NO || q > cap) return false; } return true; }
  way(x, z) {
    const k0 = this.me(x, z); if (!this.known(k0)) return null; const { nx, from, K } = this, A = []; for (let k = k0, n = 0; k >= 0 && n < 20000; n++) { A.push(k); const d = from[k]; if (d === 255) break; k -= DI[d] + DJ[d] * nx; } A.reverse();
    // pulled straight, from its end back to you: as far as you can go in a line without going anywhere tighter than it had to
    const P = [[this.cx(A[0]), this.cz(A[0])]]; for (let a = 0; a < A.length - 1;) { let b = a + 1, cap = Math.max(K[A[a]] & KIND, K[A[b]] & KIND), miss = 0, c2 = cap; const ax = this.cx(A[a]), az = this.cz(A[a]); for (let t = a + 2; t < A.length && miss < 12; t++) { c2 = Math.max(c2, K[A[t]] & KIND); if (this.clear(ax, az, this.cx(A[t]), this.cz(A[t]), c2)) { b = t; miss = 0; } else miss++; } P.push([this.cx(A[b]), this.cz(A[b])]); a = b; }
    P.reverse();
    // its corners rounded (never into anything)
    const px = [P[0][0]], pz = [P[0][1]]; for (let i = 1; i < P.length - 1; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], [cx, cz] = P[i + 1], l1 = Math.hypot(ax - bx, az - bz) || 1, l2 = Math.hypot(cx - bx, cz - bz) || 1; let done = false;
      for (const r of [0.4, 0.2]) { const r1 = Math.min(r, l1 / 2), r2 = Math.min(r, l2 / 2), x1 = bx + (ax - bx) / l1 * r1, z1 = bz + (az - bz) / l1 * r1, x2 = bx + (cx - bx) / l2 * r2, z2 = bz + (cz - bz) / l2 * r2, Q = []; let ok = true; for (let t = 0; t <= 4; t++) { const u = t / 4, v = 1 - u, X = v * v * x1 + 2 * u * v * bx + u * u * x2, Z = v * v * z1 + 2 * u * v * bz + u * u * z2, k = this.idx(X, Z); if (k < 0 || !(K[k] & KIND)) { ok = false; break; } Q.push([X, Z]); } if (ok) { for (const [X, Z] of Q) { px.push(X); pz.push(Z); } done = true; break; } }
      if (!done) { px.push(bx); pz.push(bz); } }
    if (P.length > 1) { px.push(P[P.length - 1][0]); pz.push(P[P.length - 1][1]); }
    const s = [0]; for (let i = 1; i < px.length; i++) s.push(s[i - 1] + Math.hypot(px[i] - px[i - 1], pz[i] - pz[i - 1]));
    const R = { px, pz, s, len: s[s.length - 1], gen: this.gen, ver: this.ver, goal: this.goal, end: { x: px[px.length - 1], z: pz[pz.length - 1] } }; return R;
  }
  // how far along it's (x, z), and how far off it
  along(R, x, z, out) { let bd = Infinity, bs = 0; const { px, pz, s } = R; for (let i = 1; i < px.length; i++) { const ax = px[i - 1], az = pz[i - 1], dx = px[i] - ax, dz = pz[i] - az, l = dx * dx + dz * dz, t = l ? clamp(((x - ax) * dx + (z - az) * dz) / l, 0, 1) : 0, d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d < bd - 1e-6) { bd = d; bs = s[i - 1] + (s[i] - s[i - 1]) * t; } } if (px.length < 2) { bd = Math.hypot(px[0] - x, pz[0] - z); } out.s = bs; out.d = bd; return out; }
  at(R, s, out) { const S = R.s, n = S.length; s = clamp(s, 0, R.len); let i = 1; while (i < n - 1 && S[i] < s) i++; if (n < 2) { out.x = R.px[0]; out.z = R.pz[0]; return out; } const l = S[i] - S[i - 1], t = l ? (s - S[i - 1]) / l : 0; out.x = R.px[i - 1] + (R.px[i] - R.px[i - 1]) * t; out.z = R.pz[i - 1] + (R.pz[i] - R.pz[i - 1]) * t; return out; }
  // what a light would sit on: the floor as it's drawn (a rug, a tread), where the map can see it
  ground(x, z) { let f = this.drawn(x, z); const M = this.map; for (const m of this.mats) if (x > m[0] && x < m[1] && z > m[2] && z < m[3] && m[4] > f && m[4] < f + 0.05) f = m[4]; if (!M) return f; const c = M.idx(x, z); if (c < 0) return f; const t = M.top[c]; return t > f && (t < f + 0.07 || (t < f + 0.15 && this.boards(M, c))) ? t : f; }
  // where the lights go along it: [x, y, z] each, the first where it ends. On a stair, each one's moved to where it's flat both sides
  lights(R) {
    if (R.bulbs) return R.bulbs; const n = Math.max(1, Math.floor(R.len / STEP) + 1), B = R.bulbs = [], p = { x: 0, z: 0 }, h = (s) => { this.at(R, s, p); return this.drawn(p.x, p.z); };
    for (let k = 0; k < n; k++) { let s = R.len - k * STEP; const y = h(s), a = h(Math.min(R.len, s + 0.13)), b = h(Math.max(0, s - 0.13)); let step = false;
      if (Math.abs(a - y) > 0.02 || Math.abs(b - y) > 0.02) { step = true; let lo = 0, hi = 0; while (lo < 0.3 && s - lo > 0 && Math.abs(h(s - lo - 0.01) - y) < 0.02) lo += 0.01; while (hi < 0.3 && s + hi < R.len && Math.abs(h(s + hi + 0.01) - y) < 0.02) hi += 0.01; if (lo + hi < 0.55) s += (hi - lo) / 2; else if (hi < 0.13) s -= 0.13 - hi; else if (lo < 0.13) s += 0.13 - lo; s = clamp(s, 0, R.len); }
      this.at(R, s, p); const wob = step ? 0 : 0.02, x = p.x + Math.sin(k * 1.9) * wob, z = p.z + Math.cos(k * 2.3) * wob; B.push({ x, y: this.ground(x, z), z, s, step }); }
    return B;
  }
  // the wire between two lights: straight, or over the edge of each stair on the way
  wire(R, a, b, out) { out.push([a.x, a.y, a.z]); if (Math.abs(a.y - b.y) < 0.03) return; const p = { x: 0, z: 0 }, n = Math.max(1, Math.ceil(Math.abs(a.s - b.s) / 0.01)); let y = this.drawn(a.x, a.z), lx = a.x, lz = a.z; for (let i = 1; i <= n && out.length < 400; i++) { this.at(R, a.s + (b.s - a.s) * i / n, p); const f = this.drawn(p.x, p.z); if (Math.abs(f - y) > 0.03) { const up = f > y, ex = up ? lx : p.x, ez = up ? lz : p.z; out.push([ex, y, ez], [ex, f, ez]); y = f; } lx = p.x; lz = p.z; } }
}
