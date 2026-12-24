// DRIVEN INTO SOMETHING (every mode, both houses). drive.js asks this what a car's touching and hands it the knock; so do the police's cars (dream/cops_car.js).
//
//   crash.into(car, x, z, ry)          how far into something it'd be, stood there (0: clear)
//   crash.meet(car, x, z, ry, dt)      it's on its way there and something's in the way: the knock, what it does to both of them, and where the car ends up (never inside anything)
//   crash.slide(car, dt)               what's left of a knock carrying it along, or round, till the tyres have hold of it again
//   crash.rock(car, xr) / jolt(rig)    rocking on its springs; the headset's own little nudge (a few centimetres, dying away: the horizon never moves)
//   crash.update(dt)                   everything that's been knocked: other cars sliding, whatever's been knocked over, bits, dents, alarms
//   crash.mend()                       the game's started again: every car as good as new and everything back where it stood
//
// WHAT'S SOLID is just what's drawn: the homes', cars', walls' and sheds' own boxes, turned the way they are, and the round things' own circles. What's no box (a hedge, the water, the
// sea wall, the clubhouse) comes off the park's map of where a car can go. A knock's worked out as it really goes: how fast the two come together where they touch, how heavy each is, how
// far off the middle it is (that turns it), and how much they rub. OTHER CARS are shoved and stay where they end up. What gives way (posts, fences, tubs, hedges) is crash_over.js's.
// `car.up` (metres off the ground, if it's in the air): whatever's lower than that is passed over.
// Next to nothing's done while nothing's being hit. What it needs is made ahead, a bit at a time, as you get in (warm()).
import * as THREE from 'three';
import { Dents, Bits, Spray, Alarms, Scrape, pick, cut, copy, noise, glass } from './crash_fx.js';
import { Over } from './crash_over.js';
import { carBlocks } from '../levels/stand.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
const _a = V(), _b = V(), _m = new THREE.Matrix4(), SA = { ux: 0, uz: 0, w: 0 }, SB = { ux: 0, uz: 0, w: 0 };
const CELL = 8, REACH = CELL * 0.7072 + 2.75, LIVE = 9, HOP = 0.3;
// the neighbours' cars (their size: dream/stolen.py), and how heavy everybody's is
const PARKED = { 'pc-car-1': { W: 1.725, L: 3.98, H: 1.455, kg: 1080 }, 'pc-car-2': { W: 1.8, L: 4.5, H: 1.44, kg: 1350 }, 'pc-car-3': { W: 1.86, L: 4.34, H: 1.625, kg: 1550 }, 'pc-car-4': { W: 1.63, L: 3.54, H: 1.495, kg: 940 } }, KG = { captur: 1280, ecosport: 1300, juke: 1250, bmw: 1850 };
const kindOf = (id) => PARKED[(id || '').replace('-far', '')] || PARKED['pc-car-1'];
const kg = (b) => b.crew ? 1800 : KG[b.id] || (b.C && b.C.kg) || (b.M ? kindOf(b.id).kg : 1200);
// (Tewkes Road's front gardens, up to and between the houses; and the bungalows further along, that are only drawn: tewkes_street.js. In metres, as they come out)
const GARDENS = [[-94.6, 94.6, 15.7, 34], [-94.6, -9.95, -1.5, 7], [10.2, 94.6, -1.5, 7]], ALONG = []; for (let x = -88; x <= 88; x += 15.5) if (Math.abs(x) >= 42) { ALONG.push([x, x % 2 ? -5 : -4.4], [x + 6, 26.1]); }
const LINES = { joan: ['Ooh! Mind the gnomes!', 'Are you all right, my darling?', 'Never mind, love, it\'s only a car.'], lisa: ['Steady on!', 'Whoops-a-daisy!', 'You\'re meant to go ROUND things!'], karen: ['Who\'s sweeping that up? Me. It\'ll be me.', 'Mind the paintwork!', 'I\'ve only just tidied out here!'], paul: ['That\'ll buff out.', 'I can fix that. Bit of filler. Tenner.', 'Mind the gnomes!'], michael: ['Blimey! You all right?', 'Mind the gnomes!', 'Special delivery!'], tommy: ['OI OI! Ten out of ten.', 'Mind the gnomes!', 'Did anyone film that?'], charli: ['I work in insurance. I saw nothing.', 'That\'s your no-claims gone.', 'Oh my days, are you OK?'], sophie: ['And THAT is why I get the Tube.', 'Mind the gnomes!', 'You all right in there?'], jimmy: ['Critical hit!', 'That\'s physics, that is.', 'Mind the gnomes!'] },
  HIS = ['Not the Beemer!', 'Mind my alloys!', 'That\'ll buff out. It\'ll HAVE to buff out.', 'I got a good deal on that car!'];      // (Paul, when it's his own you're in)

// ---- one car against one box, each turned its own way: how far in, and into H the shortest way out and where they touch
const H = { d: 0, nx: 0, nz: 0, px: 0, pz: 0, t: null, o: null, kind: '' };
function lap(x, z, s, c, hw, hl, t, X, Z, S, K, HW, HL) {
  const dx = X - x, dz = Z - z, ca = Math.abs(c * K + s * S), sa = Math.abs(s * K - c * S);
  const a = dx * c - dz * s, r0 = hw + HW * ca + HL * sa - Math.abs(a); if (r0 <= H.d) return false; const b = dx * s + dz * c, r1 = hl + HW * sa + HL * ca - Math.abs(b); if (r1 <= H.d) return false;
  const e = dx * K - dz * S, r2 = HW + hw * ca + hl * sa - Math.abs(e); if (r2 <= H.d) return false; const f = dx * S + dz * K, r3 = HL + hw * sa + hl * ca - Math.abs(f); if (r3 <= H.d) return false;
  const m = Math.min(r0, r1, r2, r3); let nx, nz, g; if (m === r2) { nx = K; nz = -S; g = e; } else if (m === r3) { nx = S; nz = K; g = f; } else if (m === r0) { nx = c; nz = -s; g = a; } else { nx = s; nz = c; g = b; } if (g > 0) { nx = -nx; nz = -nz; } H.d = m; H.nx = nx; H.nz = nz; H.t = t;
  let n = 0, px = 0, pz = 0; for (let i = 0; i < 4; i++) { const u = i & 1 ? 1 : -1, v = i & 2 ? 1 : -1; let qx = x + u * hw * c + v * hl * s, qz = z - u * hw * s + v * hl * c, ex = qx - X, ez = qz - Z; if (Math.abs(ex * K - ez * S) < HW + 0.02 && Math.abs(ex * S + ez * K) < HL + 0.02) { px += qx; pz += qz; n++; } qx = X + u * HW * K + v * HL * S; qz = Z - u * HW * S + v * HL * K; ex = qx - x; ez = qz - z; if (Math.abs(ex * c - ez * s) < hw + 0.02 && Math.abs(ex * s + ez * c) < hl + 0.02) { px += qx; pz += qz; n++; } }
  if (n) { H.px = px / n; H.pz = pz / n; } else { const u = clamp(a, -hw, hw), v = clamp(b, -hl, hl); H.px = x + u * c + v * s; H.pz = z - u * s + v * c; } return true; }
function round(x, z, s, c, hw, hl, t, X, Z, R) { const dx = X - x, dz = Z - z, a = dx * c - dz * s, b = dx * s + dz * c, u = clamp(a, -hw, hw), v = clamp(b, -hl, hl), e = a - u, f = b - v, q = e * e + f * f; let d, nu, nv; if (q > 1e-9) { const l = Math.sqrt(q); d = R - l; nu = -e / l; nv = -f / l; } else { const i = hw - Math.abs(a), j = hl - Math.abs(b); if (i < j) { d = R + i; nu = a > 0 ? -1 : 1; nv = 0; } else { d = R + j; nu = 0; nv = b > 0 ? -1 : 1; } } if (d <= H.d) return false; H.d = d; H.nx = nu * c + nv * s; H.nz = -nu * s + nv * c; H.px = x + u * c + v * s; H.pz = z - u * s + v * c; H.t = t; return true; }
const away = (t, x, z) => { const dx = x - t.x, dz = z - t.z; return t.r !== undefined ? Math.max(0, Math.hypot(dx, dz) - t.r) : Math.hypot(Math.max(0, Math.abs(dx * t.c - dz * t.s) - t.hw), Math.max(0, Math.abs(dx * t.s + dz * t.c) - t.hl)); };

// ---- a neighbour's parked car once it's been hit: a real one of its own from then on
class Loose {
  constructor(id, x, y, z, ry, C = kindOf(id)) { this.id = id; this.C = { ...C }; this.C.front = this.C.L * 0.3; this.C.rear = -this.C.L * 0.3; this.C.track = this.C.W * 0.43; this.x = x; this.z = z; this.ry = ry; this.y = y; this.v = this.kx = this.kz = this.kw = 0; this.adrift = true; this.loose = true; this.far = 0; const G = this.group = new THREE.Group(); G.name = 'knocked car'; G.userData.live = true; this.body = new THREE.Group(); G.add(this.body); this.out = new THREE.Group(); this.body.add(this.out); this.tip = this.lean = 0; }
  set(dt = 0) { const s = Math.sin(this.ry), c = Math.cos(this.ry), C = this.C, floor = this.floor; if (floor) { const h = (u, v) => floor(this.x + u * c + v * s, this.z - u * s + v * c), a = h(-C.track, C.front), b = h(C.track, C.front), d = h(-C.track, C.rear), e = h(C.track, C.rear), k = dt ? 1 - Math.exp(-10 * dt) : 0; this.tip += (-Math.atan2((a + b - d - e) / 2, C.front - C.rear) - this.tip) * k; this.lean += (Math.atan2((b + e - a - d) / 2, 2 * C.track) - this.lean) * k; this.y += ((a + b + d + e) / 4 - this.y) * k; } this.group.position.set(this.x, this.y, this.z); this.group.rotation.set(this.tip, this.ry, this.lean, 'YXZ'); this.group.updateMatrixWorld(true); }
}

export class Crash {
  constructor(D) {
    this.D = D; this.g = D.g; const R = this.R = D.g.room, P = this.P = R.park || null; this.ground = P ? (x, z) => P.ground(x, z) : () => 0; this.cells = new Map(); this.sig = -1; this.solidOf = undefined; this.boxes = []; this.live = []; this.todo = []; this.t = 0; this.daze = 0; this.lineT = 0; this.scr = { p: V(), k: 0 }; this.scrape = new Scrape(); this.kick = V(); this.kickV = V(); this.dead = false; this.stage = 0; this.on = false; this.L = []; this.count = { knocks: 0, over: 0 };
    this.rects = D.roads.slice(); if (!P) for (const [x0, x1, z0, z1] of GARDENS) this.rects.push({ x0, x1, z0, z1 }); this.over = new Over(this);
  }

  // ---------------------------------------------------------------- what's there
  // something else solid, put up as you play (the dream's ramp): [{ x, z, c, s, hw, hl, y1, kind }], or null when it's gone
  more(L) { this.extra = L; this.solidOf = undefined; }
  // the boxes and circles round a spot, got together the first time it's asked about (and again when there's more of the park in, or something's gone)
  cell(x, z) { const P = this.P, W = this.D.solid(), n = P ? P.sq.size * 4 + (P.homes ? 1 : 0) + (P.cars ? 2 : 0) : 0; if (n !== this.sig || this.solidOf !== W) { this.sig = n; if (this.solidOf !== W) { this.solidOf = W; this.boxes = this.solids(W).concat(this.extra || []); } this.cells.clear(); } const i = Math.floor(x / CELL), j = Math.floor(z / CELL), k = (i + 5000) * 10000 + j + 5000; let L = this.cells.get(k); if (!L) { if (this.cells.size > 300) this.cells.clear(); this.cells.set(k, L = this.gather((i + 0.5) * CELL, (j + 0.5) * CELL)); } return L; }
  // (the house's own: squared up to the world. The long ones that only keep people off the neighbours' gardens are nothing you can see, so they're left out)
  solids(W) { const K = this.boxOf || (this.boxOf = new Map()), one = (b, more) => { let t = K.get(b); if (!t) K.set(b, t = { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, c: 1, s: 0, hw: (b.x1 - b.x0) / 2, hl: (b.z1 - b.z0) / 2, y1: b.y1 ?? 1, kind: 'house', b, ...more }); return t; }; if (this.P) return W.map(b => one(b));
    const mine = new Set(this.D.cars.flatMap(c => c.blocks || [])), near = (b) => this.rects.some(r => b.x1 > r.x0 && b.x0 < r.x1 && b.z1 > r.z0 && b.z0 < r.z1), L = (this.R.blockers || []).filter(b => !b.door && !b.pocket && !b.park && !mine.has(b) && (b.y1 ?? 1) > 0.25 && b.x0 > -9000 && near(b) && !(b.hard && !b.car && b.x1 - b.x0 > 5 && (b.y1 ?? 1) <= 2)).map(b => one(b, b.y1 === 1.35 && b.x1 - b.x0 > 1.5 && b.z1 - b.z0 > 1.5 ? { kind: 'parked' } : null)); this.along = this.along || ALONG.map(([x, z]) => ({ x: x * 1.1, z: z * 1.1, c: 1, s: 0, hw: 4.84, hl: 5.17, y1: 2.5, kind: 'home' })); return L.concat(this.along); }
  gather(x, z) { const P = this.P, out = { L: [], O: [], C: [] }, far = (o, r) => Math.abs(o.x - x) > r || Math.abs(o.z - z) > r, put = (t) => { if (away(t, x, z) < REACH) out.L.push(t); };
    for (const t of this.boxes) put(t); if (!P) return out;
    const turned = (h, c, s, b, y1, kind, more) => { const u = (b.x0 + b.x1) / 2, v = (b.z0 + b.z1) / 2; return { x: h.x + u * c + v * s, z: h.z - u * s + v * c, c, s, hw: (b.x1 - b.x0) / 2, hl: (b.z1 - b.z0) / 2, y1, kind, ...more }; };
    for (const h of P.homes || [...P.sq.values()].flatMap(s => s.homes)) { if (far(h, h.r + 12)) continue; const c = Math.cos(h.ry), s = Math.sin(h.ry), L = h.d.solids || []; for (const b of L.length ? L : [{ x0: -h.d.size[0] / 2, x1: h.d.size[0] / 2, z0: -h.d.size[1] / 2, z1: h.d.size[1] / 2 }]) if ((b.y0 || 0) < 1.2 && (b.y1 ?? 3) > 0.2) put(turned(h, c, s, b, b.y1 ?? 3, 'home', { h })); }
    for (const e of P.cars || []) if (!far(e.was0 || e, 14) || !far(e, 14)) { if (!e.was0) { const K = kindOf(e.id); e.was0 = { x: e.x, z: e.z, c: e.c, s: e.s, y: e.y || 0, hw: K.W / 2, hl: K.L / 2 }; } out.C.push(e); }
    const seen = new Set(), key = (b) => Math.round(b.x * 20) + ',' + Math.round(b.z * 20); for (const s of P.sq.values()) { if (Math.abs(s.x - x) > 60 || Math.abs(s.z - z) > 60) continue;
      for (const b of s.sol || []) { if (far(b, 30) || seen.has(b.id || key(b))) continue; seen.add(b.id || key(b)); if (!b.t) b.t = turned(b, b.c, b.s, b, b.y1, 'garden', { sol: b, sq: s }); put(b.t); }
      for (const p of s.posts) { if (far(p, REACH + 1) || seen.has(key(p))) continue; seen.add(key(p)); if (!p.t) p.t = { x: p.x, z: p.z, r: p.r, y1: 1, kind: 'post', post: p, sq: s }; out.O.push(p.t); }
      for (const b of s.boxes) { if (b.soft || far(b, 30) || (b.y1 || 1) < 0.2 || seen.has(b)) continue; seen.add(b); put({ x: b.x, z: b.z, c: b.c, s: b.s, hw: b.w / 2, hl: b.d / 2, y1: b.y1 || 1, kind: 'club', door: b.door || null }); } }
    out.G = this.over.gone.filter(t => away(t, x, z) < REACH); return out; }      // (what's gone: it's nothing to hit, but it's why the map says there's something there)
  // how deep it'd be, into H
  probe(b, x, z, ry) {
    const s = Math.sin(ry), c = Math.cos(ry), C = b.C, hw = C.W / 2 + 0.02, hl = C.L / 2 + 0.02, P = this.P, D = this.D, up = b.up || 0; H.d = b.slack || 0; H.t = null; H.o = null; H.kind = ''; let f0 = 9; if (P) { f0 = P.field('drive', x, z); if (f0 === null) f0 = -9; }
    const near = f0 < 3.4 || !P || this.home(x, z), Q = near ? this.cell(x, z) : null;
    if (near) { for (const t of Q.L) if (!t.gone && t.y1 > up && !(t.door && t.door.open > 0.3) && lap(x, z, s, c, hw, hl, t, t.x, t.z, t.s, t.c, t.hw, t.hl)) { H.kind = t.kind; H.o = null; } for (const t of Q.O) if (!t.gone && t.y1 > up && round(x, z, s, c, hw, hl, t, t.x, t.z, t.r)) { H.kind = 'post'; H.o = null; }
      if (up < 1.4) for (const e of Q.C) if (!e.taken && !e.live && !e.gone) { const K = kindOf(e.id); if (lap(x, z, s, c, hw, hl, e, e.x, e.z, e.s, e.c, K.W / 2, K.L / 2)) { H.kind = 'parked'; H.o = null; } } }
    if (up < 1.4) { for (const o of this.live) this.car(b, o, 'loose', x, z, s, c, hw, hl); const me = b.crew ? D.now : null; for (const o of D.cars) if (o !== me && !o.of) this.car(b, o, 'car', x, z, s, c, hw, hl); if (b !== D.now) { const K = this.police(); if (K) for (const o of K) if (o.on && !(b.shove > 0)) this.car(b, o, 'police', x, z, s, c, hw, hl); } }
    if (b.adrift && !b.crew) for (const p of this.g.cast) { const r = p.rag && p.rag.root; if (!r || p.active === false) continue; const dx = r.x - x, dz = r.z - z; if (dx * dx + dz * dz < 9 && round(x, z, s, c, hw, hl, p, r.x, r.z, 0.34)) { H.kind = 'person'; H.o = null; } }
    if (!P || f0 < 3.4 && up < 0.5) this.other(x, z, s, c, hw, hl, Q); return H.kind ? H : null; }
  car(b, o, kind, x, z, s, c, hw, hl) { const dx = o.x - x, dz = o.z - z; if (o === b || dx * dx + dz * dz > 30 || o.hid) return; if (lap(x, z, s, c, hw, hl, o, o.x, o.z, Math.sin(o.ry), Math.cos(o.ry), o.C.W / 2, o.C.L / 2)) { H.kind = kind; H.o = o; } }
  home(x, z) { for (const r of this.D.roads) if (x > r.x0 - 9 && x < r.x1 + 9 && z > r.z0 - 14 && z < r.z1 + 14) return true; return false; }
  // hedges, water, the sea wall, the clubhouse, the edge of what there is: where the map says it's solid and it's no box we know of
  other(x, z, s, c, hw, hl, Q) { const P = this.P; for (let i = 0; i < 8; i++) { const u = i < 3 ? -1 : i < 6 ? 1 : 0, v = i < 6 ? (i % 3) - 1 : i === 6 ? 1 : -1, px = x + u * hw * c + v * hl * s, pz = z - u * hw * s + v * hl * c; let f = P ? P.road(px, pz) : -1e9; if (f >= -0.02) continue; let inn = false, off = 1e9, wx = 0, wz = 0; for (const r of this.rects) { const ex = px < r.x0 ? r.x0 - px : px > r.x1 ? r.x1 - px : 0, ez = pz < r.z0 ? r.z0 - pz : pz > r.z1 ? r.z1 - pz : 0; if (!ex && !ez) { inn = true; break; } const d = Math.hypot(ex, ez); if (d < off) { off = d; wx = ex / d; wz = ez / d; } } if (inn) continue;
      if (!P) { if (off > H.d) { H.d = off; H.nx = wx; H.nz = wz; H.px = px; H.pz = pz; H.t = null; H.o = null; H.kind = 'edge'; } continue; }
      const l = Math.hypot(x - px, z - pz) || 1, cx = (x - px) / l, cz = (z - pz) / l; if (f <= -8.9) { if (H.d < 0.5) { H.d = 0.5; H.nx = cx; H.nz = cz; H.px = px; H.pz = pz; H.t = null; H.o = null; H.kind = 'edge'; } continue; }
      f = Math.min(-f, off); if (f <= H.d || Q && this.known(Q, px, pz)) continue; const g = P.slope('drive', px, pz); H.d = f; if (g && g[0] * cx + g[1] * cz > -0.2) { H.nx = g[0]; H.nz = g[1]; } else { H.nx = cx; H.nz = cz; } H.px = px; H.pz = pz; H.t = null; H.o = null; H.kind = 'ground'; } }
  known(Q, x, z) { const m = 0.42; for (const t of Q.L) if (t.kind !== 'club' && away(t, x, z) < m) return true; for (const t of Q.O) if (away(t, x, z) < m) return true; for (const e of Q.C) if (away(e.was0, x, z) < m) return true; for (const t of Q.G) if (away(t, x, z) < m) return true; return false; }
  police() { const M = this.g.dream, C = M && M.cops; return C && C.cars && C.cars.length && C.cars[0].crew ? C.cars : null; }
  into(b, x, z, ry) { return this.probe(b, x, z, ry) ? H.d - (b.slack || 0) : 0; }

  // ---------------------------------------------------------------- the knock
  // it wants to be at (x, z) turned ry and there's something there: true, it got somewhere
  meet(b, x, z, ry, dt) {
    const X = b.x, Z = b.z, A = b.ry, was = this.into(b, X, Z, A); let ok = false;
    for (let i = 0; i < 7; i++) { const h = this.probe(b, x, z, ry); if (!h || h.d - (b.slack || 0) < 0.004) { ok = true; break; } const nx = h.nx, nz = h.nz, d = h.d - (b.slack || 0); if (this.knock(b, x, z, ry, dt)) continue; x += nx * (d + 0.003); z += nz * (d + 0.003); }
    if (!ok) { const now = this.into(b, x, z, ry); ok = now < 0.02 || now < was - 1e-4; }
    if (!ok) { x = X; z = Z; ry = A; }      // (wedged: it stays where it was, which was clear)
    b.x = x; b.z = z; b.ry = turnTo(ry); return ok; }
  // how it's moving, taken apart (all of it together) and put back again: along the way it points, and what it's been knocked into doing
  load(b, S) { const s = Math.sin(b.ry), c = Math.cos(b.ry), v = b.v || 0; if (b.crew) { S.ux = s * v + b.px; S.uz = c * v + b.pz; S.w = b.pw; } else { S.ux = s * v + (b.kx || 0); S.uz = c * v + (b.kz || 0); S.w = b.kw || 0; } return S; }
  save(b, S) { const s = Math.sin(b.ry), c = Math.cos(b.ry), v = b.adrift ? 0 : S.ux * s + S.uz * c, x = S.ux - v * s, z = S.uz - v * c; b.v = v; if (b.crew) { b.px = x; b.pz = z; b.pw = S.w; } else { b.kx = x; b.kz = z; b.kw = S.w; } }
  push(S, m, I, jx, jz, rx, rz, k) { S.ux += jx / m; S.uz += jz / m; S.w += (rz * jx - rx * jz) / I * k; }
  xr() { return this.g.renderer.xr.isPresenting; }
  // -> true: whatever it was gave way, and it's not there any more
  knock(b, x, z, ry, dt) {
    const h = H, D = this.D, me = b === D.now, xr = me && this.xr(), nx = h.nx, nz = h.nz, px = h.px, pz = h.pz, kind = h.kind, t = h.t, rx = px - x, rz = pz - z, m = kg(b), I = m * 1.75; let o = h.o, B = null, M = 1, J = 1, qx = 0, qz = 0; const A = this.load(b, SA);
    if (kind === 'parked' && -((A.ux + A.w * rz) * nx + (A.uz - A.w * rx) * nz) > 0.5) o = this.wake(t);      // (only leant on, it stays one of the park's own)
    if (o) { B = this.load(o, SB); M = kg(o); J = M * 1.75; qx = px - o.x; qz = pz - o.z; }
    const ax = A.ux + A.w * rz - (B ? B.ux + B.w * qz : 0), az = A.uz - A.w * rx - (B ? B.uz - B.w * qx : 0), vn = ax * nx + az * nz, sp = -vn, tx = -nz, tz = nx, vt = ax * tx + az * tz;
    const rn = rz * nx - rx * nz, qn = qz * nx - qx * nz, rt = rz * tx - rx * tz, qt = qz * tx - qx * tz;
    if (!o) { const g = this.over.gives(kind, t, px, pz); if (g) { const j = Math.max(0, sp) / (1 / m + rn * rn / I + 1 / g.kg); this.push(A, m, I, nx * j, nz * j, rx, rz, 0.5); this.save(b, A); this.over.fell(g, t, px, pz, nx, nz, A, b); if (sp > 0.4) this.thump(b, g.sound, j / m, 0, px, pz, nx, nz, x, z, ry, null, sp); return true; } }
    if (vn >= -1e-4) return false; const K = 1 / m + rn * rn / I + (B ? 1 / M + qn * qn / J : 0), T = 1 / m + rt * rt / I + (B ? 1 / M + qt * qt / J : 0), soft = kind === 'edge' || kind === 'ground', e = sp < 0.9 || kind === 'person' ? 0 : soft ? 0.07 : 0.17, j = Math.min((1 + e) * sp, sp + 4) / K, mu = soft ? 0.2 : B ? 0.32 : 0.38, jt = clamp(-vt / T, -mu * j, mu * j), jx = nx * j + tx * jt, jz = nz * j + tz * jt;
    this.push(A, m, I, jx, jz, rx, rz, xr ? 0.3 : me ? 0.62 : 0.85); { const q = xr ? 0.85 : 2.8; A.w = clamp(A.w, -q, q); } this.save(b, A); if (B) { this.push(B, M, J, -jx, -jz, qx, qz, 0.85); B.w = clamp(B.w, -3.2, 3.2); this.drift(o); this.save(o, B); }
    if (kind !== 'person') this.thump(b, soft ? 'soft' : kind, j / m, vt, px, pz, nx, nz, x, z, ry, o, sp); return false; }
  // one of the family's (or the police's) that's been hit: it's loose till it's stopped
  drift(o) { if (o === this.D.now || o.crew) return; if (!o.adrift) { o.adrift = true; if (!o.loose) this.D.take(o); } o.restT = 0; if (!this.L.includes(o)) this.L.push(o); }
  // carried on by a knock: across the way it's pointing, and round
  slide(b, dt) { if (b.crew || !(b.kx || b.kz || b.kw)) return; const free = !!b.adrift, sp = Math.hypot(b.kx, b.kz), n = Math.min(5, Math.max(1, Math.ceil(Math.max(sp, Math.abs(b.kw || 0) * 2) * dt / HOP))), d = dt / n; for (let i = 0; i < n; i++) { if (!(b.kx || b.kz || b.kw)) break; const x = b.x + b.kx * d, z = b.z + b.kz * d, ry = b.ry + b.kw * d; if (!free && b.v && b.kw) { const A = this.load(b, SA); b.ry += b.kw * d; this.save(b, A); b.ry -= b.kw * d; }      // (turned round while it's going: it carries on the way it was going, not the way it points)
        if (this.into(b, x, z, ry) < 0.004) { b.x = x; b.z = z; b.ry = turnTo(ry); } else this.meet(b, x, z, ry, d); }
    // the tyres: they grip across, and (with nobody in it, the handbrake's on) drag along
    const s = Math.sin(b.ry), c = Math.cos(b.ry); let f = b.kx * s + b.kz * c, l = b.kx * c - b.kz * s; const ease = (v, a, k) => { v *= Math.exp(-k * dt); return Math.abs(v) <= a * dt ? 0 : v - Math.sign(v) * a * dt; }; f = ease(f, free ? 3.6 : 6, free ? 0.15 : 2); l = ease(l, free ? 5.5 : 8, free ? 0.35 : 2.4); b.kw = ease(b.kw, free ? 1.6 : 1.4, free ? 0.9 : 3.4); b.kx = f * s + l * c; b.kz = f * c - l * s; }
  // letting off, it still slows itself in time for what's coming; foot down, it's up to you
  eases(want, v) { return Math.abs(want) < Math.abs(v) - 0.4; }
  get dazed() { return this.daze > 0; }

  // ---- what you see, hear and feel. dv: how much speed it knocked off (metres a second); vt: how fast it's scraping along
  thump(b, kind, dv, vt, px, pz, nx, nz, x, z, ry, o, sp) {
    const me = b === this.D.now, near = this.near(px, pz), y = this.ground(px, pz) + 0.55, s = Math.sin(ry), c = Math.cos(ry), hard = kind !== 'soft' && kind !== 'leaves', u = (px - x) * c - (pz - z) * s, v = (px - x) * s + (pz - z) * c; if (near > 90) return;
    if (hard && Math.abs(vt) > 1.6 && kind !== 'timber') { const k = clamp(Math.abs(vt) / 14, 0.12, 1); this.scr.p.set(px, y, pz); this.scr.k = Math.max(this.scr.k, k); if (this.spray && Math.random() < 0.35 + k * 0.5) this.spray.sparks(this.scr.p, vt * -nz, vt * nx, 1 + Math.round(k * 4)); if (this.t - (b.scuffT || -9) > 0.28 && dv < 1.6) { b.scuffT = this.t; this.dent(b, u, v, nx, nz, s, c, 0.012, 0.42, 0, 1); if (o) this.dentOf(o, px, pz, -nx, -nz, 0.012, 0.42, 0, 1); } if (me && this.t - (this.buzzT || -9) > 0.06) { this.buzzT = this.t; this.pulse(0.18 + 0.3 * k, 70); } }
    if (dv < 0.45 || this.t - (b.thumpT || -9) < 0.12 && dv < (b.thumpV || 0) * 1.3) return; b.thumpT = this.t; b.thumpV = dv; const k = clamp((dv - 0.3) / 10, 0.03, 1); _a.set(px, y, pz); this.count.knocks++;
    // the springs: the nose dips, it leans, and it rocks back
    const F = dv * (nx * s + nz * c), L = dv * (nx * c - nz * s), R = b.rk || (b.rk = { a: 0, av: 0, r: 0, rv: 0 }); if (b.crew) b.rk = null; R.av = clamp(R.av - F * 0.13, -1.25, 1.25); R.rv = clamp(R.rv + L * 0.14, -1.2, 1.2); if (o && !o.crew) { const q = o.rk || (o.rk = { a: 0, av: 0, r: 0, rv: 0 }), S = Math.sin(o.ry), K = Math.cos(o.ry), w = dv * kg(b) / kg(o); q.av = clamp(q.av + w * (nx * S + nz * K) * 0.13, -1.25, 1.25); q.rv = clamp(q.rv - w * (nx * K - nz * S) * 0.14, -1.3, 1.3); if (!this.L.includes(o)) this.L.push(o); }
    if (kind === 'soft') noise('thud', _a, 0.4 + k); else if (kind === 'leaves') noise('leaves', _a, 0.5 + k); else { if (kind === 'timber') noise('timber', _a, 0.45 + k); if (kind !== 'timber' || dv > 1) noise('crash', _a, kind === 'timber' || kind === 'clank' ? k * 0.7 : k); }
    if (hard && this.bits) { if (sp > 3.5) this.spray.sparks(_a, nx * sp * 0.4 - nz * vt * 0.4, nz * sp * 0.4 + nx * vt * 0.4, Math.min(26, Math.round(sp * 1.6))); this.spray.dust(_a, 2 + Math.round(k * 7), 0.5 + k, kind === 'home' || kind === 'garden' || kind === 'house' ? 0.8 : 0.3); if (sp > 2.2 && dv > 0.7) this.bits.burst(_a, nx * sp * 0.35, nz * sp * 0.35, Math.min(22, 2 + Math.round(sp * 1.2)), TRIM, 0.05 + 0.03 * k, 1.5 + k * 2); }
    // dents, lamps, glass. (Never the same spot twice over in a moment)
    if (hard) { const deep = clamp(sp * 0.017, 0.012, 0.19), wide = kind === 'post' || kind === 'clank' ? 0.42 : clamp(0.42 + sp * 0.045, 0.45, 0.95); if (sp > 1.1) { this.dent(b, u, v, nx, nz, s, c, deep * (kind === 'timber' ? 0.5 : 1), wide, 1, 0); if (o) this.dentOf(o, px, pz, -nx, -nz, deep, wide, 1, 0); }
      this.lamp(b, u, v, sp, _a); if (o) { const S = Math.sin(o.ry), K = Math.cos(o.ry), X = px - o.x, Z = pz - o.z; this.lamp(o, X * K - Z * S, X * S + Z * K, sp, _a); if (!o.crew && dv > 0.9 && this.alarms && Math.random() < 0.85) this.alarms.start(o, rnd(9, 15)); } if (sp > 9.5 && dv > 5 && v > b.C.L * 0.3) this.todo.push(() => { if (this.dents && this.dents.screen(b)) glass(_b.set(b.x, y + 0.5, b.z), 0.6); }); }
    if (me) { const xr = this.xr(); this.pulse(clamp(0.3 + dv * 0.09, 0.3, 1), 60 + Math.min(200, dv * 22)); if (!xr) this.g.player.shake && this.g.player.shake(clamp(dv * 0.085, 0.12, 0.9)); else this.kickV.x += clamp(nx * dv * 0.05, -0.32, 0.32), this.kickV.z += clamp(nz * dv * 0.05, -0.32, 0.32); if (dv > 2.6) this.daze = clamp(dv * 0.045, 0.15, 0.5); if (dv > 2.4) this.chat(px, pz); } }
  pulse(k, ms) { for (const h of this.g.player.hands) h.pulse && h.pulse(k, ms); }
  near(x, z) { const h = this.D.now || this.g.player.head; return Math.hypot(h.x - x, h.z - z); }
  dent(b, u, v, nx, nz, s, c, deep, wide, kind, along) { if (!this.dents || this.todo.length > 6) return; const du = nx * c - nz * s, dv = nx * s + nz * c, y = kind ? rnd(0.5, 0.64) : rnd(0.45, 0.75); this.todo.push(() => { b.body.updateWorldMatrix(true, false); this.dents.dent(b, V(u, y, v).applyMatrix4(b.body.matrixWorld), V(du, 0, dv).transformDirection(b.body.matrixWorld), deep, wide, kind, along); }); }
  dentOf(o, px, pz, nx, nz, deep, wide, kind, along) { const S = Math.sin(o.ry), K = Math.cos(o.ry), X = px - o.x, Z = pz - o.z; this.dent(o, X * K - Z * S, X * S + Z * K, nx, nz, S, K, deep, wide, kind, along); }
  lamp(b, u, v, sp, at) { const C = b.C; if (sp < 4 || Math.abs(u) < C.W / 2 - 0.62 || Math.abs(v) < C.L / 2 - 0.5 || !this.dents) return; const p = at.clone(); this.todo.push(() => { if (this.dents.lamp(b, Math.sign(u), Math.sign(v))) { glass(p, 0.7); this.bits.burst(p, 0, 0, 10, v > 0 ? GLASS : REDS, 0.03, 1.4); } }); }
  // the police's car's just been bumped (dream/cops.js works that one out): the same bang, dents and sparks
  bumped(v) { const K = this.police(), b = this.D.now; if (!K || !b) return false; const s = Math.sin(b.ry), c = Math.cos(b.ry); H.d = 0; H.kind = ''; H.o = null; for (const o of K) if (o.on) this.car(b, o, 'police', b.x, b.z, s, c, b.C.W / 2 + 0.2, b.C.L / 2 + 0.2); if (!H.o) return false; const sp = v / 0.35; this.thump(b, 'police', sp * 0.4, 0, H.px, H.pz, H.nx, H.nz, b.x, b.z, b.ry, H.o, sp); return true; }
  // somebody in the family who saw it, now and then
  chat(x, z) { if (this.t < this.lineT) return; let who = null, bd = 16; for (const p of this.g.cast) { const r = p.rag && p.rag.root; if (!r || p.active === false || p.down || !LINES[p.id]) continue; const d = Math.hypot(r.x - x, r.z - z); if (d < bd) { bd = d; who = p; } } if (!who) return; this.lineT = this.t + rnd(12, 20); const L = who.id === 'paul' && this.D.now && this.D.now.id === 'bmw' ? HIS : LINES[who.id]; who.say(L[Math.floor(Math.random() * L.length)], 3); }

  // ---------------------------------------------------------------- a parked car, hit for the first time: out of the park's picture, and one of its own from now on
  wake(e) {
    if (e.live) return e.live; const P = this.P; let L = null;
    if (P) { const lot = P.lot(e.id, false); if (!lot) return null; L = new Loose(e.id, e.x, e.y || 0, e.z, Math.atan2(e.s, e.c)); L.floor = this.ground; L.e = e; const add = (l, col) => { for (const m of l) { const o = new THREE.InstancedMesh(m.geo, m.mat, 1); o.setMatrixAt(0, _m.identity()); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(col), 3); o.receiveShadow = true; o.castShadow = !m.mat.transparent; if (m.mat.transparent) o.renderOrder = 3; o.frustumCulled = false; o.raycast = () => {}; o.name = 'knocked car'; o.userData.live = true; L.out.add(o); } }; add(lot, e.col); e.live = L; e.g = 0; P.dirty = true;
      for (const s of P.sq.values()) for (const t of s.things) if (t.id === 'pc-reindeer' && !t.taken && Math.hypot(t.x - e.x, t.z - e.z) < 0.35) { const h = P.lot(t.id, false); if (h) { t.taken = true; L.horns = t; const n = L.out.children.length; add(h, t.col); L.hornsM = L.out.children.slice(n); } } this.ends(L); }
    else { L = this.street(e); if (!L) { e.kind = 'house'; return null; } }
    L.set(); this.g.scene.add(L.group); this.live.push(L); L.home = { x: L.x, z: L.z, ry: L.ry, y: L.y }; this.drift(L); this.crowd(); return L; }
  // (what the family's own way about has written down for it, near Nan's)
  ends(L) { const B = this.R.blockers || [], e = L.e, K = L.C, c = Math.cos(L.ry), s = Math.sin(L.ry); L.first = B.filter(b => b.park && b.y1 === 1.5 && (() => { const dx = (b.x0 + b.x1) / 2 - e.x, dz = (b.z0 + b.z1) / 2 - e.z; return Math.abs(dx * c - dz * s) < K.W / 2 && Math.abs(dx * s + dz * c) < K.L / 2; })()); for (const b of L.first) B.splice(B.indexOf(b), 1); if (L.first.length) this.D.map(L.first); }
  // Tewkes Road's: lifted out of the street it's drawn in with everything else
  street(t) { const S = this.over.ready.get(t); if (!S || !S.length) return null; const n = Math.max(t.hw, t.hl) * 2, id = Math.abs(n - 4.52) < 0.25 ? 'pc-car-2' : Math.abs(n - 3.54) < 0.2 ? 'pc-car-4' : 'pc-car-1', ry = t.hw > t.hl ? Math.PI / 2 : 0, L = new Loose(id, t.x, 0, t.z, ry, { ...kindOf(id), W: Math.min(t.hw, t.hl) * 2 - 0.04, L: n - 0.02 }), un = []; for (const { mesh, list } of S) { const o = new THREE.Mesh(copy(mesh, list, t.x, 0, t.z, ry), mesh.material); o.receiveShadow = mesh.receiveShadow; o.castShadow = mesh.castShadow; o.renderOrder = mesh.renderOrder; o.name = 'knocked car'; o.userData.live = true; o.raycast = () => {}; L.out.add(o); un.push(cut(mesh, list)); } L.undo = un; L.t0 = t; t.gone = true; const R = this.R, i = R.blockers.indexOf(t.b); if (i >= 0) R.blockers.splice(i, 1); L.first = [t.b]; L.own = true; this.D.map(L.first); return L; }
  // too many about: the furthest off that's stopped goes back to being one of the park's, where it is
  crowd() { while (this.live.length > LIVE) { let far = null, bd = 32; for (const L of this.live) { if (!L.e || this.L.includes(L)) continue; const d = this.near(L.x, L.z); if (d > bd) { bd = d; far = L; } } if (!far) return; this.drop(far); } }
  drop(L) { const i = this.live.indexOf(L); if (i >= 0) this.live.splice(i, 1); { const j = this.L.indexOf(L); if (j >= 0) this.L.splice(j, 1); } if (this.alarms) this.alarms.hush(L); if (this.dents) this.dents.mend(L); L.group.removeFromParent(); for (const o of L.out.children) { if (o.isInstancedMesh) o.dispose(); else o.geometry.dispose(); } if (L.e) { delete L.e.g; L.e.live = null; this.P.dirty = true; } }
  // stopped: as solid as ever, where it is now
  stood(o) { o.adrift = false; o.kx = o.kz = o.kw = 0; if (!o.loose) { this.D.leave(o); return; } const e = o.e, P = this.P; if (e) { this.wrote(o); P.dirty = true; if (P.stops) P.stops.forget(); if (!e.shifted) (this.shifts || (this.shifts = [])).push(e); e.shifted = true; }
    if (o.first && o.first.length || o.own) { const B = this.R.blockers; if (o.blocks) for (const b of o.blocks) { const i = B.indexOf(b); if (i >= 0) B.splice(i, 1); } const was = o.blocks; o.blocks = carBlocks(o.C, o.x, o.z, o.ry, null); for (const b of o.blocks) { b.park = true; b.y1 = 1.5; } B.push(...o.blocks); if (was) this.D.map(was); this.D.map(o.blocks); if (!P) this.D.walls = null; } }
  wrote(o) { const e = o.e; e.x = o.x; e.z = o.z; e.s = Math.sin(o.ry); e.c = Math.cos(o.ry); e.y = o.y; }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (this.dead) return; this.t += dt; if (this.D.now) this.warm(); if (this.daze > 0) this.daze -= dt;
    for (let i = this.L.length - 1; i >= 0; i--) { const o = this.L[i]; if (o.e && o.e.taken) { this.drop(o); continue; } if (o === this.D.now || !this.live.includes(o) && !this.D.cars.includes(o)) { o.adrift = false; this.L.splice(i, 1); continue; } let on = false; if (o.adrift) { if (o.kx || o.kz || o.kw) { on = true; this.slide(o, dt); if (o.e) { this.wrote(o); } } else if ((o.restT = (o.restT || 0) + dt) > 0.12) this.stood(o); else on = true; o.set(dt); } if (o.rk && this.rock(o)) on = true; if (!on && !o.adrift) this.L.splice(i, 1); }
    if (this.live.length) for (const L of this.live) if (L.e && L.e.taken) { this.drop(L); break; }      // (somebody's driven off in it: the dream)
    if (this.todo.length) { const f = this.todo.shift(); try { f(); } catch (e) { console.warn('crash', e); } }
    this.over.update(dt); if (this.bits) { this.bits.update(dt); this.spray.update(dt); } if (this.alarms && this.alarms.L.length) this.alarms.update(dt, this.g.player.head); if (this.scr.k > 0 || this.scrape.on) { this.scrape.set(this.scr.p, this.scr.k); this.scr.k = 0; }
    this.dtOf = dt; }
  // rocking on its springs. (In the headset hardly at all, for the one you're in)
  rock(b, xr = false) { const R = b.rk; if (!R) return false; const dt = Math.min(0.04, this.dtOf || 0.014); R.av += (-150 * R.a - 7.5 * R.av) * dt; R.a += R.av * dt; R.rv += (-150 * R.r - 7.5 * R.rv) * dt; R.r += R.rv * dt; const k = xr ? 0.25 : 1; b.body.rotation.x = R.a * k; b.body.rotation.z = (b === this.D.now ? xr ? 0 : -(b.roll || 0) : 0) + R.r * k; if (Math.abs(R.a) + Math.abs(R.r) + (Math.abs(R.av) + Math.abs(R.rv)) * 0.08 < 0.0012) { b.body.rotation.x = 0; b.rk = null; return false; } return true; }
  // the headset: you're nudged a few centimetres and it's gone. Never turned, never tipped
  jolt(rig) { const p = this.kick, v = this.kickV; if (!(p.x || p.z || v.x || v.z)) return; const dt = Math.min(0.03, this.dtOf || 0.014); v.addScaledVector(p, -190 * dt).multiplyScalar(Math.exp(-15 * dt)); p.addScaledVector(v, dt); const l = p.length(); if (l > 0.035) p.multiplyScalar(0.035 / l); if (l < 0.0004 && v.length() < 0.006) { p.set(0, 0, 0); v.set(0, 0, 0); } rig.position.add(p); rig.updateMatrixWorld(true); }
  // made ahead, a piece a picture, while you're getting going
  warm() { const me = this.D.now, g = this.g; if (this.dents && this.dents.of && !this.dents.of.has(me) && this.stage > 3) { this.dents.ready(me); return; } if (this.stage > 8 || this.busy) return; const n = this.stage++; if (n === 0) this.dents = new Dents(); else if (n === 1) { this.bits = new Bits(g.scene, this.ground); this.spray = new Spray(g.scene, this.ground); } else if (n === 2) this.alarms = new Alarms(); else if (n === 3) this.dents.ready(me); else if (n === 4) { const W = new THREE.Group(), q = new THREE.PlaneGeometry(0.01, 0.01), a = new THREE.Mesh(q, this.dents.mat); q.setAttribute('normal', q.attributes.normal); a.receiveShadow = true; W.add(a, new THREE.Mesh(q, this.alarms.mat)); for (const o of this.over.warm()) W.add(o); const hid = [this.bits.m, this.spray.m]; const back = hid.map(o => [o, o.parent]); for (const o of hid) { o.visible = true; W.add(o); } this.busy = true; const p = g.renderer.compileAsync(W, g.camera || g.player.camera, g.scene); for (const [o, w] of back) { o.visible = false; w.add(o); } Promise.resolve(p).catch(() => {}).then(() => { this.busy = false; q.dispose(); }); } }

  // ---------------------------------------------------------------- everything back
  mend() { this.L.length = 0; this.todo.length = 0; for (const o of this.D.cars) if (o.adrift) { o.adrift = false; if (o !== this.D.now) this.D.leave(o); } for (const o of this.D.cars) { o.kx = o.kz = o.kw = 0; o.rk = null; if (o.body) o.body.rotation.set(0, 0, 0); }
    if (this.alarms) this.alarms.stop(); for (const L of [...this.live]) { const B = this.R.blockers || []; if (L.blocks) { for (const b of L.blocks) { const i = B.indexOf(b); if (i >= 0) B.splice(i, 1); } this.D.map(L.blocks); } if (L.first && L.first.length) { B.push(...L.first); this.D.map(L.first); } if (L.horns) L.horns.taken = false; if (L.undo) for (const f of L.undo.reverse()) f(); if (L.t0) L.t0.gone = false; const t = L.e; this.drop(L); if (t) this.unshift(t); } if (this.shifts) { for (const e of this.shifts) this.unshift(e); this.shifts.length = 0; }
    this.over.mend(); if (this.dents) for (const c of [...this.dents.of.keys()]) this.dents.mend(c); if (this.bits) { this.bits.clear(); this.spray.clear(); } this.kick.set(0, 0, 0); this.kickV.set(0, 0, 0); this.daze = 0; this.scrape.stop(); this.cells.clear(); if (!this.P) this.D.walls = null; if (this.P) { this.P.dirty = true; if (this.P.stops) this.P.stops.forget(); } }
  unshift(e) { const w = e.was0; if (w) { e.x = w.x; e.z = w.z; e.s = w.s; e.c = w.c; e.y = w.y; } e.shifted = false; }
  dispose() { if (this.dead) return; try { this.mend(); } catch (e) { console.warn('crash', e); } this.dead = true; this.over.dispose(); if (this.dents) this.dents.dispose(); if (this.bits) { this.bits.dispose(); this.spray.dispose(); } if (this.alarms) this.alarms.dispose(); this.cells.clear(); }
}
const TRIM = [0x17181a, 0x232427, 0x101113, 0xd9e2e4, 0x2b2c30, 0xb9c4c8], GLASS = [0xe6f0f2, 0xcfdde0, 0xf4f8f8], REDS = [0xc02a22, 0x8e1a16, 0xe6f0f2];
