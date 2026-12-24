// OVER THINGS YOU JUMP (player.js): a wall by the clubhouse, a garden's little hedge, a bench. In the air your knees come up, and whatever's lower than your feet isn't in your way.
//
//   leap.near(b, r, x, z, sort, top)   how close you may be to a thing now (r: as close as ever; 0: you're over it). player.js, levels/park.js and levels/park_near.js ask it, only while leap.on
//   leap.settle(x, z, fy)              you're here and the ground's fy: what's under your feet holds them up. true: it's seen to how high you are
//   leap.step(dt)                      once a picture, before you move
//   leap.roof(was)                     your head stops at a ceiling
// What's low enough is up to LOW over the ground it's on. Homes, cars, posts, gates, railings, fences, hedges you couldn't step over, and the house's own walls and whatever's stood against them stop you as they always have,
// and so does anything too big to clear in a jump (a pond, a round flower bed). A picnic table you can stand on. Off anything else you slip down gently, over the side you were heading for.
import { nearBlockers } from './perf.js';
export const SPRING = { screen: 3.9, headset: 3.3 };      // (metres a second: 78 cm up on a screen, 56 in a headset. 56 and 40 till 24 December)
const TUCK = 0.3, LOW = 0.96, WIDE = 1.7, EDGE = 0.03, REACH = 0.36, SLIP = 1.5, GROW = 1.4, LIFT = 1.7, HEAD = 0.13, _u = [0, 0], _a = { x: 0, y: 0, z: 0 }, _b = { x: 0, y: 0, z: 0 }, _o = { d: 0 }, _p = { x: 0, z: 0 };
const local = (q, x, z) => { const dx = x - q.x, dz = z - q.z; _u[0] = dx * q.c - dz * q.s; _u[1] = dx * q.s + dz * q.c; return _u; };
const off = (q, x, z) => { const [u, v] = local(q, x, z); return Math.hypot(u < q.x0 ? q.x0 - u : u > q.x1 ? u - q.x1 : 0, v < q.z0 ? q.z0 - v : v > q.z1 ? v - q.z1 : 0); };
const picnic = (u, v) => Math.abs(v) < 0.4 ? 0.762 : 0.462;      // (the table, and the seat down each side: tools/park/builds_club.py)

export class Leap {
  constructor(p) { this.p = p; this.what = new WeakMap(); this.m = new Map(); this.perch = this.held = this.slide = null; this.legs = 1; this.dt = 1 / 60; this.vx = this.vz = this.lx = this.lz = 0; this.again = 0; }
  get free() { return this.p.jumpY > 0 || !!this.perch; }
  get on() { return this.p.jumpY > 0 || !!this.perch || this.m.size > 0; }
  // how high your feet are: over the ground you jumped from, knees up
  get feet() { const p = this.p, j = Math.max(0, p.jumpY || 0); return (p.floorY || 0) + (j + this.legs * Math.min(TUCK, j)) * (p.scale || 1); }
  get canJump() { return !(this.p.jumpY > 0) || !!this.held; }      // (off the top of a wall too)
  up() { this.legs = 1; this.held = this.slide = null; return this.p.flatMode ? SPRING.screen : SPRING.headset; }
  drop() { this.m.clear(); this.perch = this.held = this.slide = null; }

  // ---- what a thing is to somebody jumping: its own box, how high its top is, and whether you can stand on it. null: it stops you, however high you are
  thing(b, sort) { let q = this.what.get(b); if (q === undefined) this.what.set(b, q = this.look(b, sort)); return q; }
  look(b, sort) {
    const R = this.p.room, P = R && R.park; if (!R) return null;
    if (sort === 'house') {      // (the house's and its garden's: boxes square to the map)
      if (!this.low(b) || b.x1 - b.x0 > 60) return null;
      const T = new Set([b]), all = R.blockers || [], L = [b]; let x0 = b.x0, x1 = b.x1, z0 = b.z0, z1 = b.z1;      // (and whatever low thing's up against it: a round bed is a dozen of them)
      while (L.length && T.size < 40) { const a = L.pop(); for (const o of all) if (!T.has(o) && o.x0 < a.x1 + 0.02 && o.x1 > a.x0 - 0.02 && o.z0 < a.z1 + 0.02 && o.z1 > a.z0 - 0.02 && this.low(o)) { T.add(o); L.push(o); x0 = Math.min(x0, o.x0); x1 = Math.max(x1, o.x1); z0 = Math.min(z0, o.z0); z1 = Math.max(z1, o.z1); } }
      return Math.min(x1 - x0, z1 - z0) > WIDE ? null : { x: 0, z: 0, c: 1, s: 0, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, top: b.y1 }; }
    if (sort === 'near') {      // (park_near.js: a neighbour's deck, once your feet are high enough to step on to it; a garden's wall or hedge)
      if (b.car) return null; if (b.floor || b.steps) return { x: b.x, z: b.z, c: b.c, s: b.s, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, top: 9, deck: true };
      return b.home || b.base || !(b.y1 <= LOW) || Math.min(b.x1 - b.x0, b.z1 - b.z0) > WIDE || P.ground(b.x, b.z) > 0.15 ? null : { x: b.x, z: b.z, c: b.c, s: b.s, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, top: b.y1 }; }
    const top = b.top ?? b.y1; if (b.door || !(top <= LOW) || Math.min(b.w, b.d) > WIDE || P.ground(b.x, b.z) > 0.15) return null;      // (park.js: the club's walls, benches and planters. top: a brick wall's own height, where what's kept for the cars is more)
    return { x: b.x, z: b.z, c: b.c, s: b.s, x0: -b.w / 2, x1: b.w / 2, z0: -b.d / 2, z1: b.d / 2, top, stand: b.w === 1.55 && b.d === 1.45 ? picnic : null };
  }
  low(b) { if (b.park || b.soft || b.door || b.car || b.hung || b.glass || b.y0 || !(b.y1 < 3)) return false; const R = this.p.room, mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2, g = R.floorAt ? R.floorAt(mx, mz) || 0 : 0; if (b.y1 - g > LOW) return false;
    if (R.indoors) for (const x of [b.x0 - 0.2, mx, b.x1 + 0.2]) for (const z of [b.z0 - 0.2, mz, b.z1 + 0.2]) if (R.indoors(x, z)) return false; return true; }

  near(b, r, x, z, sort, top) {
    const q = this.thing(b, sort); if (!q) return r; if (q.deck) q.top = top;
    const d = off(q, x, z), m = this.m.get(q), clear = q === this.perch || this.feet >= q.top - 0.03;
    if (!m) { if (!clear || !this.free) return r; if (d < r) this.m.set(q, { r: d }); return 0; }
    if (q.deck && d < 1e-4) { m.r = 0; return 0; }      // (come down on somebody's deck or its steps: you're stood on it, and the floor's on its way up to your feet. Not slid out at the side)
    // (nearly: a hand on the top and over. Or on it already: settle holds you up)
    if (clear || (!q.deck && ((d < 0.12 && this.feet > q.top - 0.2 && this.free) || (d <= EDGE && this.feet >= (q.stand ? q.stand(_u[0], _u[1]) : q.top) - REACH)))) { m.r = Math.min(r, d); return 0; }
    return Math.min(r, m.r); }

  // ---- once a picture
  step(dt) {
    const p = this.p, h = p.head, dx = h.x - this.lx, dz = h.z - this.lz; this.lx = h.x; this.lz = h.z; this.dt = Math.min(0.05, Math.max(1e-3, dt)); const far = Math.hypot(dx, dz) > 1.5; const k = far ? 0 : 1 / this.dt; this.vx += (dx * k - this.vx) * 0.4; this.vz += (dz * k - this.vz) * 0.4;
    if (!this.on) return; if (far || p.seat || p.seatAnim || p.drive || p.ghost || Object.hasOwn(p, 'clampHead')) { this.drop(); return; }
    for (const [q, m] of this.m) { m.r += GROW * this.dt; if (m.r >= 0.22 && q !== this.held && q !== this.perch && !(off(q, h.x, h.z) < 0.22 && this.feet >= q.top - 0.03)) this.m.delete(q); }      // (down beside it: you're moved off it gently, not all at once)
    const s = this.slide; if (this.held && s) { const v = this.vx * s.x + this.vz * s.z - s.v; if (v < -0.8) { if ((s.no += dt) > 0.12) this.slide = null; } else s.no = 0; s.v = Math.max(0, SLIP - Math.max(0, v)); p.rig.position.x += s.x * s.v * this.dt; p.rig.position.z += s.z * s.v * this.dt; s.t += dt; if (s.t > 0.4 && Math.hypot(this.vx, this.vz) < 0.2) { this.slide = null; this.not = s.i; } }
  }
  // which side of it to come down: the way you're going, if there's room there; or the nearest there is
  side(q, x, z) {
    const [u, v] = local(q, x, z), hx = this.vx * q.c - this.vz * q.s, hz = this.vx * q.s + this.vz * q.c, sp = Math.hypot(hx, hz), n = sp > 0.4 ? 1 / sp : 0; let best = null, cost = 1e9;
    for (let i = 0; i < 4; i++) { if (i === this.not) continue; const a = i === 0 ? 1 : i === 1 ? -1 : 0, e = i === 2 ? 1 : i === 3 ? -1 : 0, d = a > 0 ? q.x1 - u : a < 0 ? u - q.x0 : e > 0 ? q.z1 - v : v - q.z0, c = d - 0.8 * n * (a * hx + e * hz); if (c >= cost) continue;
      const wx = a * q.c + e * q.s, wz = -a * q.s + e * q.c; if (!this.room(x + wx * (d + 0.24), z + wz * (d + 0.24))) continue; cost = c; best = { x: wx, z: wz, v: 0, t: 0, no: 0, i }; }
    this.not = -1; return best; }
  room(x, z) {
    const R = this.p.room, B = R.outer || R.bounds; if (B && (x < B.x0 + 0.2 || x > B.x1 - 0.2 || z < B.z0 + 0.2 || z > B.z1 - 0.2)) return false;
    for (const b of nearBlockers(R, x, z)) { if (b.park || b.soft || (!this.p.flatMode && !((b.y1 ?? 1) > 1.6))) continue; if (x > b.x0 - 0.16 && x < b.x1 + 0.16 && z > b.z0 - 0.16 && z < b.z1 + 0.16) return false; }
    const P = R.park; if (P) { const f = P.field('rest', x, z); if (f !== null && f < 0.15 && !P.pool.near(x, z, 1) && !(P.club && P.club.inside(x, z))) return false; for (const b of P.stops.at(x, z)) if (!b.floor && !b.steps && !b.car && off(b, x, z) < 0.16) return false; const g = P.good && { ...P.good }; _p.x = x; _p.z = z; P.push(_p, 0.18, 0, 0.12); P.good = g; if (Math.hypot(_p.x - x, _p.z - z) > 0.06) return false; } return true; }

  // the floor's gone up by this much under you (or down), and you haven't moved
  shift(df) { const p = this.p, s = p.scale || 1; p.floorY = (p.floorY || 0) + df; p.jumpY -= df / s; if (p.flatMode) { p.rig.position.y += df; p.camera.position.y -= df / s; } else p.hopY = (p.hopY || 0) - df; }
  land() { const p = this.p; if (p.flatMode) p.landK = 1; else for (const h of p.hands) h.pulse && h.pulse(0.35, 40); p.onLand && p.onLand(); }
  settle(x, z, fy) {
    const p = this.p; if (!this.on) return false; const s = p.scale || 1; let q = null, y = 0;
    for (const t of this.m.keys()) { if (t.deck || off(t, x, z) > EDGE) continue; const h = t.stand ? t.stand(_u[0], _u[1]) : t.top; if (t !== this.perch && this.feet < h - REACH) continue; if (!q || h > y) { q = t; y = h; } }
    if (q && q.stand && (this.perch || (p.jumpV <= 0 && this.feet <= y + 0.01))) {      // on your feet, on a table
      if (!this.perch) { if (p.jumpY > 0) this.shift(p.jumpY * s); p.jumpY = p.jumpV = 0; this.land(); } this.perch = q; this.held = this.slide = null;
      if (p.jumpY > 0) return true; const d = y - p.floorY, m = Math.sign(d) * Math.min(Math.abs(d), Math.max(0.02, Math.min(LIFT, Math.abs(d) * 10)) * this.dt); p.floorY += m; p.rig.position.y += m; return true; }
    const was = this.perch; this.perch = null; const df = fy - (p.floorY || 0);
    if (was && df < 0) { p.jumpY = Math.max(0, p.jumpY || 0); if (!(p.jumpY > 0)) { p.jumpV = 0; this.legs = 0; } this.shift(df); }      // (off the edge of it: down you come)
    else if (p.jumpY > 0 && Math.abs(df) > 1e-4) { if (p.jumpY * s > df) this.shift(df); else { this.shift(p.jumpY * s); p.jumpY = p.jumpV = 0; this.land(); } }      // (the ground's higher here, or lower)
    if (q && !q.stand) { const n = (q.top - p.floorY) / s, j = this.legs ? (n < TUCK * 2 ? n / 2 : n - TUCK) : n; if (n > 0 && (p.jumpY || 0) < j + 0.004 && !(p.jumpV > 0.3)) { p.jumpY = Math.min(j, Math.max(1e-3, p.jumpY || 0) + 2.2 * this.dt); p.jumpV = 0; if (this.held !== q) { this.held = q; this.slide = null; this.again = 0; } if (!this.slide && (this.again -= this.dt) <= 0) { this.again = 0.15; this.slide = this.side(q, x, z); } } }
    else this.held = this.slide = null;
    return p.jumpY > 0; }

  // ---- your head and what's over it: the ceiling, the top of a doorway, a beam. (was: how high you'd jumped, a picture ago)
  roof(was) {
    const p = this.p, R = p.room, S = p.solid, h = p.head, s = p.scale || 1, eye = h.y - was * s; if (!R || !(p.jumpY > 0)) return; let top = 1e9; const club = R.park && R.park.club;
    for (let i = 0; i < 2; i++) { const x = h.x + this.vx * 0.12 * i, z = h.z + this.vz * 0.12 * i; if (club && club.inside(x, z)) top = Math.min(top, club.roof(x, z)); else if (S && S.done) { _a.x = _b.x = x; _a.z = _b.z = z; _a.y = eye - 0.05; _b.y = eye + 1; if (S.hits(_a, _b, 0.05 + p.jumpY * s + HEAD + 0.05, _o)) top = Math.min(top, _a.y + _o.d); } else if (R.indoors && R.indoors(x, z)) top = Math.min(top, (p.floorY || 0) + 2.3); }
    const c = Math.max(0.001, (top - HEAD - eye) / s); if (p.jumpY <= c) return; p.jumpY = was <= c ? c : Math.max(c, was - 4 * this.dt); p.jumpV = Math.min(p.jumpV, was <= c ? 0 : -3); }
}
