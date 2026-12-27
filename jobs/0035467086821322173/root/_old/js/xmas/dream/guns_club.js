// GUNS IN THE CLUBHOUSE: what a shot comes up against in there (its walls, ceiling, bar, tables and chairs: levels/clubin.js), and what a rocket does to it. The chairs and stools go flying
// (club_chairs.js), the tables go over, the bottles come off the shelves and the glasses off the tables (club_bits.js, fetched when you've a gun and you're nearly there), everything that hangs
// swings (club_sway.js), the lights dip, the pool balls run, and it's all where it lands till you start again or you've gone. The people in there: guns_folk.js.
//   in(p)                 is that in there?       club: the place itself, if it's being shown       C: its things (club_things.js), once they're here
//   cast(o, d, max, out)  from in there. 0: it's hit something (or nothing, as far as max) and out says what. More than 0: it's gone out of the open doors, that far along
//   door(o, d, max)       from outside: how far along it goes in by the open doors (0: it doesn't. Less than 0: they're shut, and that's how far: stop(o, d, t, out))
//   wall(o, d, out)       from outside: anything that says it goes further than the outside of the place is stopped there (clubshell.js)
//   walled(a, b)          is there any of the outside of the place, its roof or its doors (if they're shut), between those two spots? (H, faces(n): where, and which way it faces)
//   blast(P, kind), shot(P, d, power, bit)
// Nobody's ever shut in: once it's all come to rest, if you couldn't walk from where you are to the doors, what's been knocked about can be walked through (a few hundred steps of the floor looked at a picture).
import * as THREE from 'three';
import { CLUB, POOL } from '../../levels/clubspec.js';
import { DOORS } from '../../levels/park_builds.js';
import { shell, side } from '../../levels/clubshell.js';
import { SMALL_DEVICE } from '../../letgo.js';
import { step } from '../../pace.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _o = V(), _d = V(), _p = V(), _g = { a: 0, b: 0, nx: 0, nz: 0 }, _n = V(), _g3 = V(), rnd = (a, b = 0) => b + Math.random() * (a - b), C = Math.cos(CLUB.ry), N = Math.sin(CLUB.ry), R = CLUB.room, P = CLUB.porch, D = CLUB.door, H = CLUB.ceil, BACK = 3.3;
const ROOM = /^clubhouse: room/, BOX = { x: 0, z: 0, c: 1, s: 0, w: 0, d: 0, y0: 0, y1: 0, r: 0 }, BEAM = { x: (H.beam[0] + H.beam[1]) / 2, z: 1.8, c: 1, s: 0, w: (H.beam[1] - H.beam[0]) / 2, d: 12, y0: H.beamY, y1: 3, r: 12.1 }, NORM = V(), CELL = 0.16, GX = Math.ceil((P.x1 - BACK) / CELL), GZ = Math.ceil((R.z1 - R.z0) / CELL);
const open = () => !!DOORS.length && DOORS[0].open > 0.3;
export class Club {
  constructor(G) { this.G = G; this.d = G.d; this.asked = null; this.hot = false; this.flood = null; this.dip = 0; this.wait = 0; this.t = 0; this.H = { t: 0, nx: 0, ny: 0, nz: 0, inn: false, top: false }; this.W = { d: 0, normal: V(), what: '', on: null, pane: false }; }
  get club() { const K = this.d.g.room.park, c = K && K.club; return c && c.near ? c : null; }
  get C() { const E = this.d.g.extras, X = E && E.by && E.by.clubhouse; return X && X.C && X.C.lift.ok ? X.C : null; }
  in(p) { if (!this.club) return false; const q = this.local(p, _g3); return side(q.x, q.y, q.z) === 1; }
  local(p, out) { const [a, b] = this.club.local(p.x, p.z); return out.set(a, p.y, b); }
  turn(d, out) { return out.set(d.x * C - d.z * N, d.y, d.x * N + d.z * C); }
  cast(o, d, max, out) {
    const club = this.club; this.local(o, _o); this.turn(d, _d); let best = max, gone = 0, what = '', bit = null; _n.set(0, 1, 0); const { x: a, y, z: b } = _o, u = _d.x, v = _d.y, w = _d.z, wall = (t, x, yy, z, k = 'wall') => { if (t > 0 && t < best) { best = t; what = k; gone = 0; _n.set(x, yy, z); } };
    if (v < -1e-6) wall((y - R.floor) / -v, 0, 1, 0, 'floor'); else if (v > 1e-6) for (const [h, front] of [[H.back, false], [H.front, true]]) { const t = (h - y) / v; if ((a + u * t > BEAM.x) === front) wall(t, 0, -1, 0); }
    if (u < -1e-6) wall((a - BACK) / -u, 1, 0, 0);
    if (Math.abs(w) > 1e-6) { const s = Math.sign(w), n = -s; let t = ((s > 0 ? R.z1 : R.z0) - b) / w; if (a + u * t < R.x1 + 0.01) wall(t, 0, 0, n); t = ((s > 0 ? P.z1 : P.z0) - b) / w; const x = a + u * t; if (x > R.x1 && x < P.x1 + 0.01) wall(t, 0, 0, n); }
    if (u > 1e-6) { if (a < R.x1) { const t = (R.x1 - a) / u, z = b + w * t; if (!(z > P.z0 && z < P.z1 && y + v * t < 2.45)) wall(t, -1, 0, 0); } const t = Math.max(0.02, (P.x1 - a) / u), z = b + w * t; if (t < best && z > P.z0 && z < P.z1) { if (open() && Math.abs(z - D.z) < D.w / 2 && y + v * t < D.head) { best = t; what = ''; gone = t + 0.3; } else wall(t, -1, 0, 0); } }
    const shell_ = best < max ? best : 0;
    for (const q of club.things) { if (q.y1 <= q.y0) continue; BOX.x = q.x; BOX.z = q.z; BOX.c = q.c; BOX.s = q.s; BOX.w = q.hw; BOX.d = q.hd; BOX.y0 = q.y0; BOX.y1 = q.y1; BOX.r = q.r; const h = this.box(BOX, best); if (h < best) wall(h, NORM.x, NORM.y, NORM.z); } { const h = this.box(BEAM, best); if (h < best) wall(h, NORM.x, NORM.y, NORM.z); }
    const X = this.C, B = X && X.by.bits; if (B && B.on) { const e = B.hit(_o, _d, best); if (e) { bit = e; wall(B.hitD, -u, -v, -w); } }
    if (gone) return gone; out.on = null; out.glass = out.wheel = out.helped = out.window = false; out.tyre = out.tri = -1; out.who = null; out.d = best; out.what = what === 'floor' ? 'wall' : what; out.dir.copy(d); out.point.copy(o).addScaledVector(d, best); out.normal.set(_n.x * C + _n.z * N, _n.y, -_n.x * N + _n.z * C); out.bit = bit; if (shell_ && best === shell_) this.face(o, d, best, out); return 0; }
  // (what's really drawn there, for the mark to go on: the wall or the ceiling itself, a door, or a window's glass, that's set back in it. Till that's sorted, or where there's nothing of the kind, it's the flat of the wall, and no mark)
  face(o, d, t, out) { const T = this.G.hits.true, W = this.W, k = Math.abs(d.dot(out.normal)), most = Math.min(4, 0.19 / Math.max(0.05, k)); W.d = t + most; W.on = null; W.pane = false; for (const m of this.sides()) { const Q = T.tree(m.geometry, 0, Infinity, true); if (Q && T.one(Q, m.matrixWorld, o, d, W)) W.on = m; } T.house(o, d, W); if (!W.on || W.d < t - most) return; out.d = W.d; out.on = W.on; out.window = W.pane; out.point.copy(o).addScaledVector(d, W.d); out.normal.copy(W.normal); W.on = null; }
  sides() { const L = this.L || (this.L = []); L.length = 0; for (const q of this.club.pieces) { const m = q.near && q.near.visible ? q.near : q.far || q.near; if (m && ROOM.test(m.name)) L.push(m); } return L; }
  walled(a, b) { const c = this.club; if (!c) return false; this.local(a, _o); this.local(b, _d); return shell(_o.x, _o.y, _o.z, _d.x - _o.x, _d.y - _o.y, _d.z - _o.z, this.H, false); }
  faces(n) { const H = this.H; return n.set(H.nx * C + H.nz * N, H.ny, -H.nx * N + H.nz * C); }
  wall(o, d, out) { const H = this.H, n = Math.min(out.d, 60); this.local(o, _o); this.turn(d, _d); if (!shell(_o.x, _o.y, _o.z, _d.x * n, _d.y * n, _d.z * n, H, false)) return; const t = H.t * n; if (out.d < t || (out.what && out.d < t + 0.5)) return; const k = Math.abs(_d.x * H.nx + _d.y * H.ny + _d.z * H.nz); if ((out.d - t) * k < 0.3 && out.what) return; this.stop(o, d, t, out); this.faces(out.normal); }
  // a turned box, from _o along _d: how far (Infinity: it doesn't), and NORM
  box(b, best) { const dx = _o.x - b.x, dz = _o.z - b.z, ox = dx * b.c - dz * b.s, oz = dx * b.s + dz * b.c, vx = _d.x * b.c - _d.z * b.s, vz = _d.x * b.s + _d.z * b.c; let t0 = -1e9, t1 = best, ax = -1, sg = 0;
    for (let i = 0; i < 3; i++) { const p = i === 0 ? ox : i === 1 ? _o.y : oz, v = i === 0 ? vx : i === 1 ? _d.y : vz, lo = i === 0 ? -b.w : i === 1 ? b.y0 : -b.d, hi = i === 0 ? b.w : i === 1 ? b.y1 : b.d; if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return Infinity; continue; } let a = (lo - p) / v, c = (hi - p) / v, q = -1; if (a > c) { const m = a; a = c; c = m; q = 1; } if (a > t0) { t0 = a; ax = i; sg = q; } if (c < t1) t1 = c; if (t0 > t1) return Infinity; }
    if (t0 <= 0.001) return Infinity; if (ax === 0) NORM.set(sg * b.c, 0, -sg * b.s); else if (ax === 1) NORM.set(0, sg, 0); else NORM.set(sg * b.s, 0, sg * b.c); return t0; }
  door(o, d, max) { if (!this.club) return 0; this.local(o, _o); this.turn(d, _d); if (_d.x > -1e-6 || _o.x < D.x) return 0; const t = (_o.x - D.x) / -_d.x, z = _o.z + _d.z * t, y = _o.y + _d.y * t; return t < max + 0.05 && Math.abs(z - D.z) < D.w / 2 - 0.02 && y > 0.02 && y < D.head ? open() ? t + 0.05 : -t : 0; }
  stop(o, d, t, out) { out.on = null; out.glass = out.wheel = out.helped = out.window = false; out.tyre = out.tri = -1; out.who = null; out.d = t; out.what = 'wall'; out.dir.copy(d); out.point.copy(o).addScaledVector(d, t); out.normal.set(C, 0, -N); }

  // ---- a bang in there (guns_folk.js has the people)
  get lite() { return SMALL_DEVICE || this.G.xr; }
  blast(at, kind) {
    if (!this.in(at)) return; const X = this.C; if (!X) return; const big = kind === 'blast', few = this.lite, Q = X.by, p = this.local(at, _p), me = this.d.g.player.head;
    const F = this.G.folk, q = at.clone(), pp = p.clone(), then = (fn) => F.later(() => { if (!X.dead && X.lift.ok) fn(); });
    // (the little things in the next picture, the chairs in the one after and what hangs in the one after that, rather than all in the one that's got the bang in it as well)
    if (Q.bits) then(() => { if (Q.bits.on) Q.bits.blast(pp, big ? 6.5 : 3, big ? 6.4 : 3.6, big ? (few ? 36 : 70) : 12, few ? 9 : 24, then); }); if (Q.chairs) then(() => Q.chairs.blast(q, big ? 7.5 : 3.6, big ? 7.4 : 4.2, big ? (few ? 14 : 26) : 6, few ? 3 : 8, then)); if (Q.sway) then(() => Q.sway.blast(pp, big ? 15 : 6, big ? 1.8 : 0.8));
    const T = this.club.pool, d = Math.hypot(p.x - POOL.x, p.z - POOL.z); if (T && !T.game && T.turn === null && T.cue.mode === 'rest' && !T.aiming && d < (big ? 6 : 3)) for (let i = 0; i < T.up.length; i++) if (T.up[i] === 2) { const a = Math.random() * 6.28, v = rnd(1, 0.4) * (big ? 3.4 : 1.8) * (1 - 0.7 * d / 6); T.sums.push(i, T.vx[i] + Math.cos(a) * v, T.vz[i] + Math.sin(a) * v); }      // (not in the middle of somebody's game)
    if (big) { if (Q.lights && Q.lights.on) this.dip = 1; const J = Q.juke; if (J && J.now >= 0 && J.at) { X.say('record_scratch', J.at.x, J.at.y, J.at.z, 0.7); J.stop(true); } if (Q.tree && Math.hypot(p.x - 12.47, p.z - 12.59) < 6) X.say('tinkle', 12.47, 1.2, 12.59, 0.8); if (Math.hypot(p.x - 3.6, p.z + 6) < 6) X.say('glass_stack', 3.6, 1.5, -6, 0.6); }
    this.hot = true; this.flood = null; }
  // one bullet: a bottle's in bits, a chair or a table hops, a lamp swings
  shot(at, d, power, bit) { const X = this.C; if (!X || !this.in(at)) return; const Q = X.by, B = Q.bits; this.turn(d, _d); const v = 1.5 + power * 1.6; if (bit && B && B.on) { B.poke(bit, V(_d.x, _d.y, _d.z), v); return; } const p = this.local(at, _p), L = Q.chairs && Q.chairs.L;
    if (Q.chairs) for (const e of Q.chairs.all) { if (L.held === e || e.heldBy || L.flying.has(e)) continue; const c = L.centreOf(e, _o); if (Math.abs(c.x - at.x) < 0.4 && Math.abs(c.z - at.z) < 0.4 && Math.abs(c.y - at.y) < e.B[3] / 2 + 0.05 && !(this.d.g.player.seat === e.s && this.d.g.player.seated) && (e.s.gone || !this.d.g.seats.taken(e.s, 'me'))) { const l = Math.hypot(d.x, d.z) || 1; Q.chairs.fling(e, d.x / l * v, 1.5 + power * 0.5, d.z / l * v, 4); this.hot = true; return; } }
    if (B && B.on) for (const e of B.all) if (e.kind === 'table' && Math.abs(p.x - e.p.x) < 0.4 && Math.abs(p.z - e.p.z) < 0.4 && Math.abs(p.y - e.p.y) < 0.6) { B.poke(e, V(_d.x, 0, _d.z), v); this.hot = true; return; }
    if (Q.sway) Q.sway.blast(p, 0.45, 0.6); }

  update(dt) {
    const club = this.club; if (!club) return; const X = this.C; if (!X) return; const Q = X.by, B = Q.bits;
    if (!B && this.G.live && X.by.bingo !== undefined && this.asked !== X && X.parts.length) { this.asked = X; import('../club_bits.js').then(async m => { if (X.dead || !X.lift.ok) return; const it = new m.default(X); it.smash = (w, k) => { const fx = this.G.fx; if (fx) { fx.bits(w, null, 5, k === 'cup' ? 0.9 : 0.62, k === 'cup' ? 0.9 : 0.8, k === 'cup' ? 0.86 : 0.7); } }; it.keepOff = (e) => this.off(e); X.parts.push(it); X.by.bits = it; await it.load(); if (X.dead) it.dispose(); }).catch(e => console.warn('guns: the clubhouse\'s bits', e)); }
    if ((this.wait -= dt) < 0) { this.wait = 0.5; if (!this.busy && this.G.live && X.parts.length && !(this.set === X)) this.soon(X); }
    if (this.dip > 0) { this.dip = Math.max(0, this.dip - dt * 1.3); if (Q.lights && Q.lights.on && Q.lights.k === 1) { const k = this.dip; club.lights(1 - 0.55 * (k > 0.8 ? (1 - k) * 5 : k / 0.8)); } }      // (down once and slowly back: no flashing)
    if (this.hot && !(Q.chairs && Q.chairs.out.size) && !(B && B.flying.size)) this.way(); }
  // what a bang in there will want, got ready on the side in small steps, before there is one: each chair's own shape, each thing that swings's, and how high the floor is under everywhere things could land
  async soon(X) { this.busy = true; try { const ok = () => !X.dead && X.lift.ok, Q = X.by, K = this.club; if (!K) return; if (Q.chairs && Q.chairs.L) { await Q.chairs.soon(step); if (!ok() || Q.chairs.all.some(e => !e.part && !(e.none > 3))) return; }
      if (Q.sway) for (const e of [...Q.sway.all]) if (!e.part.mesh) { e.part.make(); await step(); if (!ok()) return; }
      const F = this.d.g.room.floorUnder; if (F) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const a of [BACK, P.x1]) for (const b of [R.z0, R.z1]) { const x = CLUB.x + a * C + b * N, z = CLUB.z - a * N + b * C; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        for (let x = Math.floor(x0 * 2) / 2 + 0.25; x < x1 + 0.25; x += 0.5) for (let z = Math.floor(z0 * 2) / 2 + 0.25; z < z1 + 0.25; z += 0.5) if (K.inside(x, z)) { F(x, z); await step(); if (!ok()) return; } }
      this.set = X; } catch (e) { this.set = X; console.warn('guns: the clubhouse, ready', e); } finally { this.busy = false; } }
  // (a table never lands on you, or on anybody sat there)
  off(e) { if (!this.club) return; const at = (h, r) => { const [a, b] = this.club.local(h.x, h.z), x = e.p.x - a, z = e.p.z - b, l = Math.hypot(x, z); if (l > r || l < 1e-4) return; e.p.x = a + x / l * r; e.p.z = b + z / l * r; const k = (e.v.x * x + e.v.z * z) / l; if (k < 0) { e.v.x -= x / l * k * 1.3; e.v.z -= z / l * k * 1.3; } }; at(this.d.g.player.head, 0.8); const n = this.d.g.npc; if (n) for (const c of n.on) if (c.seated && !c.down) at(c.pos, 0.62); }
  // can you still get to the doors? The floor looked over from where you are, a bit a picture
  way() {
    const club = this.club, me = this.d.g.player.head; let F = this.flood; if (!F) { if (!this.in(me)) { this.hot = false; return; } const [a, b] = club.local(me.x, me.z), i = Math.max(0, Math.min(GX - 1, Math.floor((a - BACK) / CELL))), j = Math.max(0, Math.min(GZ - 1, Math.floor((b - R.z0) / CELL))); F = this.flood = { seen: new Uint8Array(GX * GZ), q: [i + j * GX], n: 0 }; F.seen[F.q[0]] = 1; }
    const t0 = performance.now(); for (let k = 0; k < 420; k++) { if ((k & 31) === 31 && performance.now() - t0 > 1.5) return; if (F.n >= F.q.length) { this.shut(); return; } const c = F.q[F.n++], i = c % GX, j = (c - i) / GX; if (BACK + (i + 0.5) * CELL > 13.45) { this.hot = false; this.flood = null; this.clear = true; return; } for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + x, b = j + z; if (a < 0 || b < 0 || a >= GX || b >= GZ) continue; const m = a + b * GX; if (F.seen[m]) continue; F.seen[m] = 1; _g.a = BACK + (a + 0.5) * CELL; _g.b = R.z0 + (b + 0.5) * CELL; const u = _g.a, v = _g.b; if (club.out(_g, 0.19, 0.3) && Math.hypot(_g.a - u, _g.b - v) > 0.02) continue; F.q.push(m); } } }
  shut() { this.hot = false; this.flood = null; this.clear = false; const X = this.C; if (!X) return; if (X.by.chairs) for (const e of X.by.chairs.all) X.by.chairs.ghost(e); if (X.by.bits) for (const e of X.by.bits.all) if (e.moved) X.by.bits.ghost(e); }
  reset() { this.hot = false; this.flood = null; if (this.dip) { this.dip = 0; const c = this.club; if (c) c.lights(1); } }
}
