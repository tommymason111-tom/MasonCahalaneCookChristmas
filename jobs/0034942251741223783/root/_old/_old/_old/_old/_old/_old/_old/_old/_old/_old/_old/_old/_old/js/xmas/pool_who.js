// WHOEVER YOU'RE PLAYING AT POOL (poolgame.js): Clive or Norman, who are there already, or one of the family, who comes over from Nan's and in through the door. They walk round to the white, get down over it, have a
// couple of tries, play it, and get out of your way again. How they bend over it and hold the cue is npc_pool.js's, the same for everybody.
//
//   ways = new Ways(club)              the way about the clubhouse, round its tables and its bar: ways.path([x, z], [x, z]) (the building's metres), ways.free(x, z)
//   r = new Rival(M, c, kind)          M: the game (poolgame.js); c: the person; kind: 'npc' (one of the neighbours) or 'family'
//   r.come(), r.play(sh), r.rest()     over to the table; play that shot (pool_play.js choose()); stand out of the way
//   r.update(dt)                       every picture        r.busy  they've a shot on        r.home(now)  that's them done: a neighbour back where they stand, the family back to Nan's
import * as THREE from 'three';
import { CLUB, POOL, clubWorld, clubLocal } from '../levels/clubspec.js';
import { pose, cue as along, down } from './npc_pool.js';
import { FLOOR } from '../ragdoll.js';

const OA = POOL.size[0] / 2, OB = POOL.size[1] / 2, HA = POOL.play[0] / 2, HB = POOL.play[1] / 2, X1 = new THREE.Vector3(1, 0, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const HIT = 3.1, OVER = 4.4, QUICK = 1.35;      // (npc_pool.js's own: when it's hit, and when they're stood up again; and a bit quicker about it, as you're waiting)
const edge = (x, z, nx, nz, a, b) => { let e = 9; if (nx) e = Math.min(e, (a + Math.sign(nx) * x) / Math.abs(nx)); if (nz) e = Math.min(e, (b + Math.sign(nz) * z) / Math.abs(nz)); return e; };

// ---------------------------------------------------------------- the way about. A grid of the room, from what's solid in it, worked out the once
const CELL = 0.2, GX0 = 3.4, GX1 = 16.6, GZ0 = -9.6, GZ1 = 13.2, NX = Math.round((GX1 - GX0) / CELL), NZ = Math.round((GZ1 - GZ0) / CELL), FAT = 0.24;
export class Ways {
  constructor(club) {
    const F = this.f = new Uint8Array(NX * NZ).fill(1), R = CLUB.room, P = CLUB.porch, D = CLUB.door;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = GX0 + (i + 0.5) * CELL, z = GZ0 + (j + 0.5) * CELL; if (x > R.x1 - 0.2 && !(x < P.x1 && z > P.z0 + 0.25 && z < P.z1 - 0.25) && !(x >= P.x1 - 0.2 && Math.abs(z - D.z) < 0.55)) F[i + j * NX] = 0; }
    for (const b of club.things) { if ((b.y0 || 0) > 1.4 || b.y1 < 0.3) continue; const r = b.r + FAT, i0 = Math.max(0, Math.floor((b.x - r - GX0) / CELL)), i1 = Math.min(NX - 1, Math.floor((b.x + r - GX0) / CELL)), j0 = Math.max(0, Math.floor((b.z - r - GZ0) / CELL)), j1 = Math.min(NZ - 1, Math.floor((b.z + r - GZ0) / CELL));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const dx = GX0 + (i + 0.5) * CELL - b.x, dz = GZ0 + (j + 0.5) * CELL - b.z, u = dx * b.c - dz * b.s, w = dx * b.s + dz * b.c; if (Math.abs(u) < b.hw + FAT && Math.abs(w) < b.hd + FAT) F[i + j * NX] = 0; } }
    this.from = new Int32Array(NX * NZ); this.q = new Int32Array(NX * NZ);
  }
  at(x, z) { const i = Math.floor((x - GX0) / CELL), j = Math.floor((z - GZ0) / CELL); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : i + j * NX; }
  free(x, z) { const k = this.at(x, z); return k >= 0 && !!this.f[k]; }
  near(x, z) { let k = this.at(x, z); if (k >= 0 && this.f[k]) return k; let b = -1, bd = 9; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const q = this.at(x + i * CELL, z + j * CELL); if (q < 0 || !this.f[q]) continue; const d = Math.hypot(i, j); if (d < bd) { bd = d; b = q; } } return b; }
  mid(k) { return [GX0 + (k % NX + 0.5) * CELL, GZ0 + (Math.floor(k / NX) + 0.5) * CELL]; }
  clear(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.08); for (let i = 1; i < n; i++) if (!this.free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
  // the corners to go by, ending at b
  path(a, b) {
    const s = this.near(a[0], a[1]), e = this.near(b[0], b[1]); if (s < 0 || e < 0) return [b]; const F = this.from.fill(-1), Q = this.q; let h = 0, t = 0; Q[t++] = e; F[e] = e;      // (from where they're going back to where they are, so it reads off the right way round)
    while (h < t && F[s] < 0) { const k = Q[h++], i = k % NX, j = (k - i) / NX; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = i + di, q = j + dj; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const m = p + q * NX; if (F[m] >= 0 || !this.f[m] || di && dj && (!this.f[i + q * NX] || !this.f[p + j * NX])) continue; F[m] = k; Q[t++] = m; } }
    if (F[s] < 0) return [b]; const L = []; for (let k = s; k !== e; k = F[k]) L.push(this.mid(k)); L.push(this.mid(e)); const O = []; let at = L[0], i = 0; while (i < L.length - 1) { let j = L.length - 1; while (j > i + 1 && !this.clear(at, L[j])) j--; O.push(L[j]); at = L[j]; i = j; } if (!O.length || Math.hypot(b[0] - O[O.length - 1][0], b[1] - O[O.length - 1][1]) > 0.06) O.push(b); return O; }
}

// ---------------------------------------------------------------- one of them
const REST = [[7.3, 10.0], [6.95, 8.35], [6.9, 11.75], [5.3, 8.3], [5.0, 12.25], [7.9, 11.1], [4.1, 8.4], [4.05, 11.9]];      // (out of the way, by the table: the building's metres)
// (off the table by as much as they're kept off it: a slanted shot by a corner had them trying to stand in the corner of it, walking on the spot. The table's metres)
const KEEP = 0.21, out = (x, z) => { const u = OA + KEEP - Math.abs(x), w = OB + KEEP - Math.abs(z); if (u <= 0 || w <= 0) return [x, z]; return u < w ? [(Math.sign(x) || 1) * (OA + KEEP), z] : [x, (Math.sign(z) || 1) * (OB + KEEP)]; };
export class Rival {
  constructor(M, c, kind) { this.M = M; this.c = c; this.kind = kind; this.id = c.id; this.sh = null; this.s = null; this.stage = 'away'; this.t = 0; this.tries = 0; this.mesh = null; this.keep = null; }
  get g() { return this.M.g; }
  get busy() { return !!this.sh; }
  // (over by the table, on their feet: they could play one now)
  get ready() { return this.stage === 'stood' || this.stage === 'rest' && (this.here || this.gap(this.spot) < 2.5); }
  at() { return clubLocal(this.c.rag.root.x, this.c.rag.root.z); }
  // ---- walking there
  go(to, speed = 1.05) { const c = this.c, L = this.M.ways.path(this.at(), to).map(p => { const [x, z] = clubWorld(p[0], p[1]); return new THREE.Vector2(x, z); }), e = L[L.length - 1]; let l = 0, q = c.rag.root; l += Math.hypot(L[0].x - q.x, L[0].y - q.z); for (let i = 1; i < L.length; i++) l += L[i].distanceTo(L[i - 1]); c.faceYaw = null; c.seated = false; c.goTo(e.x, e.y, speed); c.path = L; c.moveTarget = L.shift(); c.walkLimit = 5 + l * 1.7 / speed; this.goal = to; this.goT = 0; }
  // (walking and not getting anywhere: something, or somebody, is in the way)
  stuck(dt) { const q = this.c.rag.root; if (this.c.state !== 'walk' || this.goT < 0.9) { this.sx = q.x; this.sz = q.z; this.sT = 0; return false; } if ((this.sT += dt) < 1) return false; const m = Math.hypot(q.x - this.sx, q.z - this.sz); this.sx = q.x; this.sz = q.z; this.sT = 0; return m < 0.15; }
  gap(p) { const a = this.at(); return Math.hypot(a[0] - p[0], a[1] - p[1]); }

  // ---- over they come
  come() {
    const c = this.c; this.stage = 'come'; this.t = 0; if (this.kind === 'npc') { this.rest(); return; }
    // one of the family: borrowed from whatever they were doing, a cue in their hand, in at the door while you're not looking at it
    const P = c.pos; this.from = { x: P.x, z: P.z, yaw: c.rag.yaw }; this.wait = 0; this.stage = 'due';
  }
  take(x, z, yaw) {
    const g = this.g, c = this.c, room = g.room, park = room.park, r = c.rag;
    const own = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return () => { if (d) Object.defineProperty(o, k, d); else delete o[k]; }; }, back = this.keep = [own(c, 'room'), own(c, 'personalityPose'), own(r, 'constrain'), own(c, 'walkMul')];
    // (the house's own way about, its walls and its furniture stop at Nan's fence: here it's the clubhouse's that keep them out of things, as the neighbours are kept. npc.js)
    const R = c.room = Object.create(room); R.nav = null; if (park.outer) R.bounds = { ...room.bounds, x0: park.outer.x0, x1: park.outer.x1, z0: park.outer.z0, z1: park.outer.z1 }; const me = { x, z }; r.constrain = (root) => { if (c.seated || c.glide) return; const q = park.good; park.good = me; park.push(root, 0.2); park.good = q; };
    g.onFeet(c, x, z, yaw); c.active = false; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; c.stayPut = true;
    for (const q of r.list) { const was = q.body.local; q.body.local = true; back.push(() => { q.body.local = was; }); }
    const st = c.stick; if (st) { c.stick = null; st.mesh.visible = false; back.push(() => { c.stick = st; st.mesh.visible = true; st.mode = 'hand'; st.tipSet = false; }); }      // (he's got a cue to lean on)
    const pp = c.personalityPose; c.personalityPose = (t) => { pp.call(c, t); if (c.seated || c.down) return; r.aim('uArmR', -0.28, -0.8, 0.5); r.aim('lArmR', -0.12, 0.42, 0.9); if (c.shot) pose(c, c.shot); };
    const [shape, mat] = this.M.cueOf(); this.mesh = new THREE.Mesh(shape, mat); this.mesh.castShadow = true; this.mesh.userData.live = true; g.scene.add(this.mesh); c.walkMul = Math.max(c.walkMul || 1, 0.95);
  }
  // (somewhere you're not looking: outside the door, or the far end of the room)
  arrive(dt) {
    const L = [[15.4, CLUB.zc], [13.5, CLUB.zc], [9.2, -9], [8.7, -7.2]]; this.wait += dt; for (const [x, z] of L) { const [a, b] = clubWorld(x, z); if (!this.M.unseen(a, b)) continue; this.take(a, b, Math.atan2(...((p) => [p[0] - a, p[1] - b])(clubWorld(8, 5)))); this.stage = 'come'; this.rest(1.5); return; }
    if (this.wait > 3) { const [a, b] = clubWorld(15.4, CLUB.zc); this.take(a, b, -Math.PI / 2 + CLUB.ry); this.stage = 'come'; this.rest(1.5); } }
  // ---- out of the way: the nearest place to stand that nobody's in, and not right by you
  rest(speed = 1.25) {
    const h = this.M.you(), me = this.at(), others = this.M.folk(this.c); let b = null, bs = 1e9; if (this.kind === 'npc') b = clubLocal(this.c.home.x, this.c.home.z); else for (const p of REST) { if (!this.M.ways.free(p[0], p[1]) || others.some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < 0.65)) continue; const d = Math.hypot(p[0] - h[0], p[1] - h[1]), s = Math.hypot(p[0] - me[0], p[1] - me[1]) * 0.6 + Math.max(0, 1.5 - d) * 5; if (s < bs) { bs = s; b = p; } }
    this.spot = b || REST[0]; this.sh = null; const c = this.c; c.shot = this.kind === 'npc' ? { stage: 'back', u: 0 } : null; c.crouchK = 0; this.stage = 'rest'; if (this.gap(this.spot) > 0.2) this.go(this.spot, speed); }

  // ---------------------------------------------------------------- a shot. Where they'd have to stand for one from x, z along nx, nz (the table's metres): { p, e }
  stand(x, z, nx, nz) {
    const e = edge(x, z, nx, nz, OA, OB); if (e < 1.3) { const b = Math.min(e + 0.34, Math.max(e + 0.2, 1.3)); return { p: out(x - nx * b + nz * 0.13, z - nz * b - nx * 0.13), e }; }
    // (too far to get behind it: at the long side, by where the butt of the cue is)
    const px = x - nx * 0.85, pz = clamp(z - nz * 0.85, -OB, OB), s = Math.sign(px) || 1; return { p: [s * (OA + 0.2), pz], e, side: s }; }
  // how awkward that is, for choosing (pool_play.js)
  reach(x, z, nx, nz) { const S = this.stand(x, z, nx, nz), e = S.e, h = this.M.you(), px = S.p[0] + POOL.x, pz = S.p[1] + POOL.z; let k = e < 0.98 ? Math.max(0, e - 0.6) * 0.3 : e < 1.3 ? 0.3 + (e - 0.98) * 3 : 1.6 + e * 0.6; const K = this.M.ways; if (K.at(px, pz) < 0 || !K.free(px, pz) && !K.free(px + (px - POOL.x) * 0.12, pz + (pz - POOL.z) * 0.08)) k += 3; if (Math.hypot(px - h[0], pz - h[1]) < 0.7) k += 1.2; return k; }
  play(sh) {
    const T = this.M.T, x = T.x[15], z = T.z[15], { nx, nz } = sh, S = this.stand(x, z, nx, nz), e = edge(x, z, nx, nz, HA, HB), O = { at: _a, dir: _b }; let tilt = clamp(Math.atan2(POOL.rail + 0.02 - POOL.bed - POOL.white, Math.max(0.03, e)), 0.05, 0.6); if (T.lie) { T.lie(nx, nz, 0, sh.spin, O); tilt = Math.max(0.03, Math.asin(-_b.y)); }
    const yaw = Math.atan2(nx, nz) + CLUB.ry, w = clubWorld(x + POOL.x, z + POOL.z); this.sh = sh; this.p = [S.p[0] + POOL.x, S.p[1] + POOL.z]; this.tries = 0; this.t = 0; this.hit = false; this.stage = 'walk';
    this.c.shot = { stage: 'walk', t: 0, u: 0, tries: 0, n: [nx, nz], stand: S.p, yaw, v: sh.v, w: new THREE.Vector3(w[0], POOL.bed + POOL.white, w[1]), dir: new THREE.Vector3(Math.sin(yaw) * Math.cos(tilt), -Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)) }; this.go(this.p, 1.4); }

  update(dt) {
    const c = this.c, M = this.M; this.t += dt; this.goT = (this.goT || 0) + dt; if (this.stage === 'due') { this.arrive(dt); return; } if (this.stage === 'gone') return;
    if (this.keep) { c.nextMove = 1e9; c.active = false; c.busyHands = true; c.activity = null; c.stayPut = true; }
    // (knocked over, picked up: it waits, and they start again once they're back on their feet)
    if (c.down) { this.was = true; if (c.shot) { c.shot = null; c.crouchK = 0; } this.cue(); return; }
    if (this.was) { this.was = false; if (this.sh && !this.hit) this.play(this.sh); else this.rest(); }
    const s = c.shot;
    if (this.stage === 'walk') { if (c.state === 'walk' && this.goT < 14) { if (this.stuck(dt)) { c.walkLimit = 1e-6; if (this.gap(this.p) < 0.7) this.tries = 2; } this.cue(); return; } const d = this.gap(this.p); if (d > 0.2 && this.tries < 2) { this.tries++; this.go(this.p, 1.3); this.cue(); return; } if (d > 0.05 && d < 1.6 && c.state === 'idle' && !c.glide && !this.slid) { this.slid = true; const [x, z] = clubWorld(...this.p); c.glide = { x0: c.rag.root.x, z0: c.rag.root.z, x, z, y0: c.rag.yaw, yaw: c.rag.yaw + wrap(s.yaw - c.rag.yaw), t: 0, dur: Math.max(0.4, d * 0.9) }; this.cue(); return; } if (c.glide) { this.cue(); return; } this.slid = false; this.stage = 'aim'; s.stage = 'aim'; s.u = 0; this.t = 0; }
    if (this.stage === 'aim') { c.faceYaw = s.yaw; if (Math.abs(wrap(s.yaw - c.rag.yaw)) > 0.2 && s.u < 0.05 && this.t < 3) { this.cue(); return; } const was = s.u; s.u += dt * QUICK;
      if (was < HIT && s.u >= HIT) { this.hit = true; if (!M.struck(this, this.sh)) { this.sh = null; } } if (s.u > OVER) { s.stage = 'back'; c.crouchK = 0; c.faceYaw = null; this.sh = null; this.stage = 'stood'; this.t = 0; if (this.kind === 'family') c.shot = null; } }
    // stood about, waiting: facing the table (or you)
    else if (this.stage === 'rest') { if (c.state !== 'walk') { if (this.gap(this.spot) > 0.5 && this.goT > 1.5 && this.tries < 6) { this.tries++; this.go(this.spot, 1); } else { if (this.kind === 'npc' && s) s.stage = 'back'; const [x, z] = clubWorld(POOL.x, POOL.z); c.faceYaw = Math.atan2(x - c.rag.root.x, z - c.rag.root.z); this.here = true; this.tries = 0; } } }
    // off home: the family walk out of the door; the neighbours go back to where they stand
    else if (this.stage === 'leave') { if (c.state !== 'walk' || this.t > 16 || M.unseen(c.rag.root.x, c.rag.root.z)) { this.drop(); return; } }
    this.cue();
  }
  // the cue: stood on its end in their hand, or down along the shot (a neighbour's own is npc.js's)
  cue() { const m = this.mesh, c = this.c; if (!m) return; const R = c.rag.grip('lArmR', _a), f = FLOOR.at ? FLOOR.at(R.x, R.z) || 0 : 0, k = down(c.shot); m.visible = !c.down; if (k > 0) along(c.shot, m); if (k >= 1) return; _b.set(R.x, Math.max(f + 0.01, R.y - 1.12), R.z); _q.setFromAxisAngle(X1, 0.03); if (k > 0) { m.position.lerp(_b, 1 - k); m.quaternion.slerp(_q, 1 - k); } else { m.position.copy(_b); m.quaternion.copy(_q); } }

  // ---------------------------------------------------------------- that's them done
  home(now = false) {
    const c = this.c; this.sh = null; if (this.stage === 'due') { this.stage = 'gone'; return; } if (this.stage === 'gone') return; c.crouchK = 0; if (this.kind === 'npc') { this.stage = 'gone'; if (c.gone) return; c.faceYaw = null; if (!now && !c.down) { const s = c.home, p = clubLocal(s.x, s.z); this.go(p, 0.9); } c.shot = null; c.nextMove = 3; return; }
    if (now || c.down || c.disposed) { this.drop(); return; } c.shot = null; this.stage = 'leave'; this.t = 0; this.go([15.4, CLUB.zc], 1.1); }
  // (the family: everything about them put back as it was, and they're at Nan's again)
  drop() {
    const c = this.c, g = this.g; this.stage = 'gone'; this.sh = null; if (this.mesh) { this.mesh.removeFromParent(); this.mesh = null; } const K = this.keep; this.keep = null; if (!K) return; c.shot = null; c.crouchK = 0; for (const f of K) f(); delete c.stayPut; c.busyHands = false; if (c.disposed) return;
    let { x, z, yaw } = this.from; const nav = g.room.nav; if (nav) { const k = nav.nearestFree(x, z); if (k >= 0) { const p = nav.center(k); x = p.x; z = p.y; } } if (c.rag.constrainForget) c.rag.constrainForget(); c.grabbedBy = 0; g.onFeet(c, x, z, yaw); }
}
