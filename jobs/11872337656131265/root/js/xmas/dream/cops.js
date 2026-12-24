// THE POLICE (the dream): made-up people, in made-up cars (cops_car.js) and on foot (cops_foot.js). This is who's sent, from where, and what they know.
//
//   SENT        the first car a few seconds after you drive off, from a road you can't see, siren going; more as dream.stars goes up (three cars and eight
//               police at the very most). One's finished with and another's on its way
//   KNOWING     they go for where you are while any of them can see you, and for where you were last seen when none can. dream.lost (dream.js): nobody has for a
//               good while, and they only drive about looking, wider then nearer, till one does. Indoors at Nan's or in the clubhouse they can't see you, and won't come in
//   YOUR CAR    knocks theirs about and theirs yours; whoever's on foot goes over its bonnet
//   PUT AWAY    stop(): every one of them out of sight, out of the physics, and quiet. dispose(): gone
import * as THREE from 'three';
import { Kit, CopCar, Way, PC } from './cops_car.js';
import { Cop } from './cops_foot.js';
import { noise } from './cops_sound.js';
import { folk } from './folk.js';

const CARS = [0, 1, 2, 3, 3, 3], TOP = 18.5, clamp = THREE.MathUtils.clamp, KIND = ['wail', 'neenaw', 'yelp'];
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _n = new THREE.Vector3(), _at = { x: 0, z: 0 }, _l = { x: 0, z: 0 }, _d = { x: 0, z: 0 };
const slice = () => new Promise(r => (typeof requestAnimationFrame === 'function' ? setTimeout(r, 0) : r()));

export class Cops {
  constructor(d) { this.d = d; const g = d.g, D = this.driving = d.o.driving; this.park = g.room.park; this.map = D.nav && D.nav.map; this.roads = D.roads; this.cars = []; this.cops = []; this.you = { x: 0, y: 0, z: 0, vx: 0, vz: 0, v: 0, ry: 0, car: null, at: new THREE.Vector3() }; this.last = { x: 0, z: 0 }; this.lost = false; this.running = false; this.ground = (x, z) => this.park.ground(x, z); this.t = 0; }
  async ready() { if (!this.park || !this.map) return; this.kit = new Kit(); await this.kit.ready(this.d.o.renderer, slice); const F = this.folk = folk; await F.ready(this.d.g); if (this.dead) return;
    for (let i = 0; i < 3; i++) this.cars.push(new CopCar(this, i)); for (let i = 0; i < 8; i++) { const c = F.make(i, { police: true }), l = c.rag.rig && c.rag.rig.lids; if (l) l.set(0); this.cops.push(new Cop(this, i, c));      // (their first blink measures their eyes: now, not in the middle of it)
      await slice(); if (this.dead) return; }
    this.isReady = true; const G = this.d.guns; if (G && G.pistol) G.pistol.then(() => { for (const c of this.cops) this.arm(c); }).catch(() => {}); }
  // a pistol in their right hand
  arm(c) { const G = this.d.guns; if (this.dead || c.gun || !G || !G.model) return; const g = G.model('pistol'); if (!g || !g.root) return; const { pos, quat } = c.c.gripAt('R'); g.root.position.copy(pos); g.root.quaternion.copy(quat); c.c.hand('R').add(g.root); c.gun = g; }

  start() { if (!this.isReady) return; this.stop(); this.running = true; this.t = 0; this.sendT = 0.3; this.seen = 0; this.lostT = 0; this.slowT = 0; const a = this.d.at; this.last.x = a.x; this.last.z = a.z; this.sent = 0; this.ramT = 0; }
  get fx() { const G = this.d.guns; return G && G.fx; }
  get live() { return this.d.on && !this.d.away; }      // (shooting, and sending more: not once you're down)
  mayShoot(c) { let n = 0; for (const o of this.cops) if (o !== c && o.mode === 'foot' && o.job === 'shoot') n++; return n < 4; }
  // (how good they are goes up the longer it's gone on: cops_foot.js fire(). But it's never all over in the first minute: nearly done for that soon, and everything misses)
  kind() { return this.d.t < 50 && this.d.health < 0.35; }
  shoot(a, b) { const G = this.d.guns; if (G && G.shot) G.shot(a, b, 'pistol', 0.8); if (this.d.wreck) this.d.wreck.shot(a, b); }
  spotted(who, d) { this.seen = 0; this.last.x = this.you.x; this.last.z = this.you.z; if (this.d.spotted) this.d.spotted(); }

  // ---------------------------------------------------------------- what's where
  homely(x, z) { const b = this.d.g.room.bounds; return x > b.x0 - 5 && x < b.x1 + 5 && z > b.z0 - 5 && z < b.z1 + 5; }
  walls() { return this.driving.solid(); }
  // (Nan's own walls, fences and hedges, for anybody on foot)
  fences() { const B = this.d.g.room.blockers || []; if (this._fn !== B.length) { this._fn = B.length; this._f = B.filter(b => !b.soft && !b.door && !b.pocket && !b.park && (b.y1 ?? 1) > 0.25 && x0ok(b)); } return this._f; }
  inside(x, z) { const R = this.d.g.room; if (R.indoors && this.homely(x, z) && R.indoors(x, z)) return true; const C = this.park.club; return !!(C && C.inside && C.inside(x, z, 0)); }
  // somewhere a person can be stood
  free(x, z) { const f = this.park.clear(x, z); if (f < 0.24 && f > -9) return false; if (this.homely(x, z)) { if (this.inside(x, z)) return false; for (const b of this.fences()) if (x > b.x0 - 0.25 && x < b.x1 + 0.25 && z > b.z0 - 0.25 && z < b.z1 + 0.25) return false; } else if (this.inside(x, z)) return false; for (const o of this.cars) if (o.on) { if (this.under(o, x, z, 0.3)) return false; _d.x = x; _d.z = z; if (this.doors(o, _d, 0.24)) return false; } return true; }
  under(o, x, z, r) { const dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > 9) return false; const s = Math.sin(o.ry), c = Math.cos(o.ry); return Math.abs(dx * c - dz * s) < o.C.W / 2 + r && Math.abs(dx * s + dz * c) < o.C.L / 2 + r; }
  // keep somebody out of it all
  push(p, r) { this.park.push(p, r); if (this.homely(p.x, p.z)) for (const b of this.fences()) { if (p.x <= b.x0 - r || p.x >= b.x1 + r || p.z <= b.z0 - r || p.z >= b.z1 + r) continue; const a = p.x - b.x0 + r, c = b.x1 + r - p.x, d = p.z - b.z0 + r, e = b.z1 + r - p.z, m = Math.min(a, c, d, e); if (m === a) p.x = b.x0 - r; else if (m === c) p.x = b.x1 + r; else if (m === d) p.z = b.z0 - r; else p.z = b.z1 + r; }
    for (const o of this.cars) if (o.on) this.around(o, p, r); for (const o of this.driving.cars) if (o !== this.driving.now) this.around(o, p, r); }
  // (their open doors: a line from the hinge to its edge)
  doors(o, p, r) { if (!o.doorsAt || !(o.doorsAt[0] > 0.3 || o.doorsAt[1] > 0.3)) return false; const S = Math.sin(o.ry), C = Math.cos(o.ry); let dx = p.x - o.x, dz = p.z - o.z; if (dx * dx + dz * dz > 7) return false; let lx = dx * C - dz * S, lz = dx * S + dz * C, hit = false; for (const i of [0, 1]) { if (!(o.doorsAt[i] > 0.3)) continue; const s = i ? 1 : -1, a = 1.12 * o.doorsAt[i], hx = s * PC.hinge[0], hz = PC.hinge[1], ux = s * Math.sin(a), uz = -Math.cos(a), t = clamp((lx - hx) * ux + (lz - hz) * uz, 0, 1.08), ex = lx - hx - ux * t, ez = lz - hz - uz * t, q = Math.hypot(ex, ez); if (q >= r || q < 1e-4) continue; lx += ex / q * (r - q); lz += ez / q * (r - q); hit = true; } if (hit) { p.x = o.x + lx * C + lz * S; p.z = o.z - lx * S + lz * C; } return hit; }
  around(o, p, r) { const ajar = this.doors(o, p, r); if (!this.under(o, p.x, p.z, r)) return ajar; const s = Math.sin(o.ry), c = Math.cos(o.ry), dx = p.x - o.x, dz = p.z - o.z, lx = dx * c - dz * s, lz = dx * s + dz * c, a = o.C.W / 2 + r - Math.abs(lx), b = o.C.L / 2 + r - Math.abs(lz); if (a < b) { const k = a * Math.sign(lx || 1); p.x += c * k; p.z -= s * k; } else { const k = b * Math.sign(lz || 1); p.x += s * k; p.z += c * k; } return true; }
  bounce(p, v, r) { this.park.bounce(p, v, r); }
  // (somebody falling, against the cars: off their sides, or onto the top of them and off it)
  carsNear(x, z, out) { out.length = 0; for (const L of [this.cars, this.driving.cars]) for (const o of L) if ((L !== this.cars || o.on) && (o.x - x) ** 2 + (o.z - z) ** 2 < 14) out.push(o); return out; }
  knock(L, p, v, r) { for (const o of L) { const s = Math.sin(o.ry), c = Math.cos(o.ry), dx = p.x - o.x, dz = p.z - o.z, lx = dx * c - dz * s, lz = dx * s + dz * c, a = o.C.W / 2 - 0.06 + r - Math.abs(lx), b = o.C.L / 2 - 0.06 + r - Math.abs(lz); if (a <= 0 || b <= 0) continue; const y = p.y - (o.y || 0), top = lz > 0.8 ? 1.0 : 1.55; if (y > top + r) continue; if (y > top - 0.3 && v.y < 0.5) { p.y = (o.y || 0) + top + r; if (v.y < 0) v.y *= -0.2; v.x += (Math.sign(lx || 1) * c) * 0.12; v.z -= (Math.sign(lx || 1) * s) * 0.12; continue; }
      let nx, nz, k; if (a < b) { k = a; nx = Math.sign(lx || 1) * c; nz = -Math.sign(lx || 1) * s; } else { k = b; nx = Math.sign(lz || 1) * s; nz = Math.sign(lz || 1) * c; } k = Math.min(k, 0.12); p.x += nx * k; p.z += nz * k; const n = v.x * nx + v.z * nz; if (n < 0.6) { v.x += nx * (0.6 - n); v.z += nz * (0.6 - n); } } }
  // is there a clear sight from one spot to another: no homes between (over the hedges and the cars you can see)
  sees(x0, z0, x1, z1) { if (this.inside(x0, z0) !== this.inside(x1, z1)) return false; const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = Math.ceil(L / 0.8), P = this.park, near = this.homely(x0, z0) || this.homely(x1, z1) || this.homely((x0 + x1) / 2, (z0 + z1) / 2); for (let i = 1; i < n; i++) { const x = x0 + dx * i / n, z = z0 + dz * i / n, f = P.clear(x, z); if (f < -0.95 && f > -9) return false; if (near && this.inside(x, z)) return false; } return true; }
  // can a car go straight across there?
  open(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = Math.ceil(L / 1.6); for (let i = 1; i <= n; i++) { const x = x0 + dx * i / n, z = z0 + dz * i / n, f = this.park.road(x, z); if (f < 0.95 && f > -9 && !this.roads.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)) return false; } return true; }
  // how fast a car may go, for whoever's stood in front of it: you on foot, the family, one of their own
  people(car) { const s = Math.sin(car.ry), c = Math.cos(car.ry), g = this.d.g; let v = 99; const see = (x, z, gap) => { const dx = x - car.x, dz = z - car.z; if (dx * dx + dz * dz > 625) return; const lx = dx * c - dz * s, lz = dx * s + dz * c; if (lz < 0 || Math.abs(lx) > 1.7) return; const q = Math.sqrt(2 * 8 * Math.max(0, lz - PC.L / 2 - gap)); if (q < v) { v = q; if (q < 0.5) car.held = 0.6; } };
    if (!this.you.car) see(this.you.x, this.you.z, 3.4); for (const o of this.cops) if (o.up || o.mode === 'down' && !o.gone) see(o.pos.x, o.pos.z, 0.7); if (this.homely(car.x, car.z)) for (const p of g.cast) if (p.rag && p.active !== false) see(p.rag.root.x, p.rag.root.z, 1); return v; }

  // ---------------------------------------------------------------- sending them
  // a bit of road you can't see, about `far` metres off as you'd drive it, facing the way it'll set out. A few pictures' work: true once there's a good one in this.sp
  spawn(far) { const y = this.you, f = this.d.g.player.fwd, E = this.map.edges, S = this.sp || (this.sp = { x: 0, z: 0, a: 0, n: 0, best: 1e9 }), W = this.wy || (this.wy = new Way()); if (!S.n) S.best = 1e9; S.n++; let best = 1e9, bx = 0, bz = 0, ba = 0;
    for (let i = 0; i < 26; i++) { const e = E[Math.floor(Math.random() * E.length)]; if (e.len < 8) continue; const s = 2 + Math.random() * (e.len - 4); this.map.point(e, s, _v); let x = _v.x, z = _v.z; const dx = x - y.x, dz = z - y.z, d = Math.hypot(dx, dz); if (d < 40 || d > 150) continue; const ahead = (dx * f.x + dz * f.z) / (d * (Math.hypot(f.x, f.z) || 1)); let cost = Math.abs(d - far * 0.72) + Math.random() * 20; if (cost > best) continue; if (this.cars.some(o => o.on && Math.hypot(o.x - x, o.z - z) < 14)) continue; if (ahead > 0.1 && this.sees(y.x, y.z, x, z)) cost += 160; if (cost > best) continue; this.map.point(e, s + 1, _w); const a = Math.atan2(_w.x - x, _w.z - z); if (this.cars[0].into(x, z, a) > 0.02) continue; best = cost; bx = x; bz = z; ba = a; }
    if (best < 1e9) for (const a of [ba, ba + Math.PI]) { if (!W.plan(this.map, bx, bz, a, y.x, y.z)) continue; let cost = Math.abs(W.len - far) + (best > 150 ? 160 : 0), q = Math.min(3, W.n - 1); const to = Math.atan2(W.x[q] - bx, W.z[q] - bz) - a; if (Math.cos(to) < 0.3) cost += 60; if (y.car && y.v > 4) cost -= 24 * ((bx - y.x) * y.vx + (bz - y.z) * y.vz) / (Math.hypot(bx - y.x, bz - y.z) * Math.hypot(y.vx, y.vz) || 1);      // (somewhere up ahead of you, for choice)
      if (cost < S.best) { S.best = cost; S.x = bx; S.z = bz; S.a = a; } }
    if (S.n < 7) return false; S.n = 0; return S.best < 150; }
  // (true: sent. null: still looking for where from)
  send() { const car = this.cars.find(c => !c.on), crew = this.cops.filter(c => !c.on); if (!car || crew.length < 2) return false; if (!this.spawn(this.sent ? 85 : 62)) return this.sp.n ? null : false; const p = this.sp; car.put(p.x, p.z, p.a, 9); for (let s = 0; s < 2; s++) { crew[s].sitIn(car, s); car.crew.push(crew[s]); } car.role = [0, 1, 2].find(r => !this.cars.some(c => c.on && c !== car && c.role === r)) ?? 0; this.sent++; return true; }
  // the same car and whoever's in it, somewhere nearer (it's got itself lost, a long way behind, out of sight)
  again(car) { if (!this.spawn(110)) return false; const crew = car.crew.slice(), hp = car.hp; car.put(this.sp.x, this.sp.z, this.sp.a, 8); car.hp = hp; for (const c of crew) { car.crew.push(c); c.sitIn(car, c.seat); } return true; }
  hidden(x, z) { const y = this.you, f = this.d.g.player.fwd, dx = x - y.x, dz = z - y.z, d = Math.hypot(dx, dz) || 1; return d > 140 || (dx * f.x + dz * f.z) / d < 0.25 || !this.sees(y.x, y.z, x, z); }

  // ---------------------------------------------------------------- each picture
  update(dt) { if (!this.running || !(dt > 0)) return; const d = this.d, D = this.driving, y = this.you, me = D.now, a = d.at, v = d.vel; this.t += dt; y.at.copy(a); y.x = a.x; y.z = a.z; y.y = a.y; y.car = me || null; y.vx += (clamp(v.x, -45, 45) - y.vx) * Math.min(1, dt * 8); y.vz += (clamp(v.z, -45, 45) - y.vz) * Math.min(1, dt * 8); y.v = me ? Math.abs(me.v) : Math.hypot(y.vx, y.vz); if (me) y.ry = me.ry; this.seen += dt; this.lost = !!d.lost; this.slowT = y.v < 2.2 ? this.slowT + dt : 0; if (this.lost) this.lostT += dt; else this.lostT = 0;
    // (for a moment after they've lost sight of you they can guess)
    if (this.seen > 0 && this.seen < 2.5) { this.last.x = y.x; this.last.z = y.z; }
    // more of them?
    const goers = this.cars.filter(c => c.on && c.mode === 'drive' && (c.crew.length || c.waiting > 0)).length, want = CARS[clamp(Math.round(d.stars || 1), 1, 5)]; if (this.live && goers < want && (this.sendT -= dt) <= 0) { const q = this.send(); this.sendT = q ? Math.max(2.2, 5.5 - (d.stars || 1)) : q === null ? 0 : 1; }
    for (const c of this.cars) if (c.on) this.command(c, dt);
    this.clash(dt); this.jostle(); for (const c of this.cars) if (c.on) { if (c.ail(dt, this.fx)) this.spill(c); c.draw(dt, d.g.player.head); c.snd.set(dt, c.siren && c.mode === 'drive' && !this.lost ? (Math.hypot(c.x - y.x, c.z - y.z) < 22 && c.v > 4 ? 'yelp' : KIND[c.i]) : null, c.v, c.pos.x, c.pos.y, c.pos.z, d.g.player.head, c.mode === 'drive' && (c.crew.length || c.waiting > 0) ? (c.v < 0.5 && c.parked > 6 ? 0.45 : 1) : 0); }
    for (const c of this.cops) if (c.on) { c.update(dt); this.stray(c, dt); } this.over(dt); this.keepOff();
    const M = this.park.movers; if (M) { if (!M.length) M.push({ x: 1e6, z: 1e6 }); if (!me) { M[0].x = 1e6; M[0].z = 1e6; } M.length = 1; for (const c of this.cars) if (c.on) M.push(c.pos); } }

  // what one of the cars is up to
  command(c, dt) { const y = this.you, d = Math.hypot(c.x - y.x, c.z - y.z), G = this.goal || (this.goal = { x: 0, z: 0, v: 0, direct: false, stop: 0 }); G.direct = false; G.stop = 0; c.waiting = this.cops.filter(o => o.car === c && o.up && !o.down).length; if ((c.lookT = (c.lookT || 0) - dt) <= 0) { c.lookT = 0.22 + Math.random() * 0.1; c.sees = c.crew.length > 0 && c.crew.some(o => o.mode === 'car') && d < 75 && this.sees(c.x, c.z, y.x, y.z); if (c.sees) this.spotted(c, d); c.clear = d < 34 && this.open(c.x, c.z, y.x, y.z); }
    const inn = c.crew.filter(o => o.mode === 'car'), out = c.crew.length - inn.length, still = Math.abs(c.v) < 0.4;
    // finished with, or nobody left to drive it: it's cleared away once you're not looking
    if (c.mode !== 'drive' || !c.crew.length && !c.waiting) { c.drive(dt, null); c.siren = false; c.goneT += dt; const long = c.mode === 'dead' ? c.deadT > 9 : c.goneT > 12; if (long && (this.hidden(c.x, c.z) || c.goneT > 34)) { if (this.fx && this.fx.puff && !this.hidden(c.x, c.z)) for (let i = 0; i < 5; i++) this.fx.puff(_v.set(c.x + (Math.random() - 0.5) * 3, c.y + 0.7, c.z + (Math.random() - 0.5) * 3), 1.1); for (const o of this.cops) if (o.car === c) o.car = null; c.off(); } return; }
    c.goneT = 0; if (out || !inn.length) { c.parked += dt; c.drive(dt, null); if (c.leaving) { c.leaveT += dt; if (inn.length && c.leaveT > 6) { for (const o of c.crew.slice()) if (o.mode === 'foot') { c.crew.splice(c.crew.indexOf(o), 1); o.car = null; o.job = 'chase'; } if (c.crew.length === 1 && inn[0].seat) { inn[0].seat = 0; c.doorsTo[1] = 0; } } } else if (still && c.parked > 0.5) for (const o of inn) o.getOut(); return; }
    c.leaving = false; c.leaveT = 0;
    if (d > 135 || c.jams > 3 && this.hidden(c.x, c.z) || c.jams > 7 && d > 45) { c.farT = (c.farT || 0) + dt; if (c.farT > 2.5 && (this.hidden(c.x, c.z) || c.jams > 7)) { if (this.again(c)) { c.farT = 0; return; } } } else c.farT = 0;
    if (this.lost) { this.search(c, G, dt); c.drive(dt, G); return; }
    // pulled up near you, or as near as it'll go: out they get
    const slow = this.slowT > (y.car ? 0.8 : 0.2), nearly = d < 15 || c.jams > 1 && d < 40; c.nearT = slow && d < 30 ? c.nearT + dt : 0; if (slow && still && nearly && (c.sees || d < 9) || c.nearT > 4.5 || c.jams > 4 && d < 60) { c.parked += dt; if (c.parked > 0.12 && still) { for (const o of inn) o.getOut(); } c.drive(dt, null); return; } c.parked = 0; c.siren = true;
    const know = this.seen < 6 ? y : this.last, fast = y.car && y.v > 13.4 ? Math.max(TOP, Math.min(28, y.v * 0.97)) : TOP; G.x = know.x; G.z = know.z; G.v = fast;
    if (c.clear && this.seen < 3) { G.direct = true; if (!y.car || y.v < 2.5) { G.stop = y.car ? 5.5 + c.role * 1.2 : 8.5; }
      else { const s = Math.sin(y.ry), k = Math.cos(y.ry), sg = Math.sign(y.car.v) || 1, dx = c.x - y.x, dz = c.z - y.z, along = (dx * s + dz * k) * sg, side = dx * k - dz * s, lead = clamp(d / 22, 0, 1.1); let f = 0, l = 0, v = y.v;
        if (c.coolT > 0) { f = -7; l = side > 0 ? 1.2 : -1.2; v = y.v - 1.5; } else if (c.role === 0) { f = 1; v = y.v + 4.5; } else if (c.role === 1) { l = (side > 0 ? 1 : -1) * (along > 4 ? 0 : 2.6); f = along < 3 ? 7 : 5; v = y.v + 3.5; if (along > 5) v = Math.max(2, y.v - 3.5); } else { l = (side > 0 ? 1 : -1) * 2.7; f = along < -4 ? 3 : 0.5; v = y.v + 3; if (Math.abs(along) < 2.5) { l *= 0.4; v = y.v + 1; } }
        G.x = y.x + y.vx * lead * 0.6 + s * sg * f + k * l; G.z = y.z + y.vz * lead * 0.6 + k * sg * f - s * l; G.v = d > 16 ? fast : clamp(v, 2, fast); } }
    else if (y.car && y.v > 4 && c.role && this.seen < 4) { G.x += y.vx * 2.4; G.z += y.vz * 2.4; }      // (heading you off: to where you'll be)
    c.drive(dt, G); }
  // driving about looking: spots round the last place they saw you, closing in on where you are as time goes on
  search(c, G, dt) { c.siren = false; c.nearT = 0; const S = c.hunt || (c.hunt = { x: 0, z: 0, t: 0 }); if ((S.t -= dt) <= 0 || Math.hypot(S.x - c.x, S.z - c.z) < 9) { const k = clamp(this.lostT / 45, 0, 1), r = 85 - 68 * k, a = Math.random() * 6.28, q = r * (0.35 + 0.65 * Math.random()), cx = this.last.x + (this.you.x - this.last.x) * k, cz = this.last.z + (this.you.z - this.last.z) * k; S.x = cx + Math.sin(a) * q; S.z = cz + Math.cos(a) * q; S.t = 14; c.way.n = 0; } G.x = S.x; G.z = S.z; G.v = 8.5; }
  // the bang: whoever was sat in it is out on the grass
  spill(c) { for (const o of c.crew.slice()) { if (o.mode !== 'car') continue; const s = o.seat ? 1 : -1; c.spot(s * 1.5, 0.1, _at); const seat = o.car; o.car = null; o.mode = 'foot'; o.c.rag.placeAt(_at.x, _at.z, c.ry); o.c.show(true); o.shown = true; void seat; o.hit({ point: null, dir: _n.set(Math.cos(c.ry) * s, 0.4, -Math.sin(c.ry) * s).normalize(), power: 0.8, kind: 'blast' }); } c.crew.length = 0; for (const o of this.cops) if (o.car === c) o.car = null; }
  // somebody left behind on foot, a long way off or stuck, with nobody looking: away, and there's another for the next car
  stray(c, dt) { if (c.mode !== 'foot') { c.strayT = 0; return; } const y = this.you, d = Math.hypot(c.pos.x - y.x, c.pos.z - y.z); const lone = !c.car || !c.car.on || c.car.mode !== 'drive'; c.strayT = d > 70 || lone && d > 42 && !c.sees || c.jam > 3 ? (c.strayT || 0) + dt : 0; if (c.strayT > 3 && (this.hidden(c.pos.x, c.pos.z) || d > 90)) c.off(); }

  // ---------------------------------------------------------------- cars against cars, and against people
  clash(dt) { const me = this.driving.now; this.ramT -= dt; for (const c of this.cars) c.shove -= dt; if (!me || !this.live) return; const D = this.driving, C = me.C, s = Math.sin(me.ry), k = Math.cos(me.ry), hw = C.W / 2, hl = C.L / 2; for (const c of this.cars) { if (!c.on || c.up > 0.8 || c.big) continue; const dx = c.x - me.x, dz = c.z - me.z; if (dx * dx + dz * dz > 24) continue; const S = Math.sin(c.ry), K = Math.cos(c.ry), HW = PC.W / 2, HL = PC.L / 2; let least = Infinity, nx = 0, nz = 0; for (const [ax, az] of [[k, -s], [s, k], [K, -S], [S, K]]) { const p = dx * ax + dz * az, r = hw * Math.abs(k * ax - s * az) + hl * Math.abs(s * ax + k * az) + HW * Math.abs(K * ax - S * az) + HL * Math.abs(S * ax + K * az) - Math.abs(p); if (r <= 0) { least = 0; break; } if (r < least) { least = r; const g = Math.sign(p) || 1; nx = ax * g; nz = az * g; } } if (!least || least === Infinity) continue;
      c.shove = 0.35;
      // (apart again: theirs gives the most; yours is only ever eased over, never into anything)
      const x = c.x + nx * least * 0.85, z = c.z + nz * least * 0.85, ok = c.into(x, z, c.ry) < Math.max(0.05, c.into(c.x, c.z, c.ry)); if (ok) { c.x = x; c.z = z; } { const q = Math.min(ok ? 0.03 : 0.10, least), mx = me.x - nx * q, mz = me.z - nz * q; if (D.into(me, mx, mz, me.ry) < 0.03) { me.x = mx; me.z = mz; } }
      const mvx = s * me.v, mvz = k * me.v, rel = (mvx - S * c.v - c.px) * nx + (mvz - K * c.v - c.pz) * nz; if (rel <= 0) continue; const J = rel * 0.62, px = me.x + nx * hl * 0.8, pz = me.z + nz * hl * 0.8, arm = (px - c.x) * nz - (pz - c.z) * nx; c.px += nx * J; c.pz += nz * J; c.pw += clamp(arm * J * -0.16, -2.2, 2.2); { const f = S * nx + K * nz; c.v += J * f * 0.5; c.px -= S * J * f * 0.5; c.pz -= K * J * f * 0.5; } const f = s * nx + k * nz; me.v -= rel * 0.36 * f; c.coolT = Math.max(c.coolT, 1.3 + Math.random() * 1.2);
      if (rel > 1.6 && this.ramT <= 0) { this.ramT = 0.35; D.bump(rel * 0.35); _v.set(px, me.y + 0.7, pz); noise('crunch', _v, 0.35 + rel * 0.07); if (this.fx && this.fx.sparks) this.fx.sparks(_v, _n.set(-nx, 0.3, -nz)); { const w = -(S * c.v * nx + K * c.v * nz); if (w > 2.5 && !this.kind()) this.d.hurt(Math.min(0.06, w * 0.008), c.pos.clone()); } if (rel > 7) c.hurt(Math.min(1.2, (rel - 6) * 0.14)); } } }
  // theirs against one another: eased apart, whatever knocked them together. The one that's being shoved by you shoves the next one along, so however many are round you, you can always push your way out
  jostle() { const D = this.driving, L = this.cars; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { let c = L[i], o = L[j]; if (!c.on || !o.on || c.up > 0.8 || o.up > 0.8) continue; let dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 24) continue; const q = D.touch(c.x, c.z, Math.sin(c.ry), Math.cos(c.ry), HX, HZ, o); if (q < 0.03) continue; if (o.shove > c.shove) { const t = c; c = o; o = t; dx = -dx; dz = -dz; } const l = Math.hypot(dx, dz) || 1, m = Math.min(q, 0.12), a = c.shove, b = o.shove; c.shove = o.shove = 1;      // (only what's solid counts now, not each other)
      const go = (k, g) => { const x = k.x + dx / l * g, z = k.z + dz / l * g; if (k.into(x, z, k.ry) > Math.max(0.04, k.into(k.x, k.z, k.ry))) return false; k.x = x; k.z = z; return true; }; if (!go(o, m)) go(c, -m); else if (!(a > 0)) go(c, -m * 0.5); c.shove = a; o.shove = a > 0 ? Math.max(b, 0.2) : b; } }
  // whoever's in front of your car, when you're going any speed: over the bonnet
  over(dt) { const me = this.driving.now; if (!me || !this.live) return; const s = Math.sin(me.ry), k = Math.cos(me.ry), C = me.C, v = me.v, fast = Math.abs(v) > 3.2; for (const c of this.cops) { if (!c.up) continue; const dx = c.pos.x - me.x, dz = c.pos.z - me.z, lx = dx * k - dz * s, lz = dx * s + dz * k; if (Math.abs(lx) > C.W / 2 + 0.28 || Math.abs(lz) > C.L / 2 + 0.3) continue; if (fast && lz * v > 0) { const g = Math.sign(lx) || 1, w = Math.abs(v); c.hit({ point: _v.set(c.pos.x, c.pos.y + 0.8, c.pos.z), dir: _n.set(s * Math.sign(v) + k * g * 0.35, 0, k * Math.sign(v) - s * g * 0.35), power: Math.min(15, w * 0.82), kind: 'car' }); this.driving.bump(1.6); me.v *= 0.93; } else { _at.x = c.pos.x; _at.z = c.pos.z; this.around(me, _at, 0.32); c.c.rag.root.x = _at.x; c.c.rag.root.z = _at.z; } } }
  // and you can't walk through theirs
  keepOff() { const p = this.d.g.player; if (this.driving.now || p.seat) return; _at.x = p.head.x; _at.z = p.head.z; let on = false; for (const c of this.cars) if (c.on && this.around(c, _at, 0.24)) on = true; if (on) { p.rig.position.x += _at.x - p.head.x; p.rig.position.z += _at.z - p.head.z; p.rig.updateMatrixWorld(true); } }

  // ---------------------------------------------------------------- shot at
  // the nearest of them (or their cars) along a ray: { d, point, normal, who, part } or null. who.hit({ point, dir, power, kind }) then does it
  rayHit(ray, max = 200) { if (!this.running) return null; let best = null, bd = max; for (const c of this.cars) if (c.on) { const h = c.ray(ray, bd); if (h) { best = h; bd = h.d; } }
    { const h = this.d.heavy && this.d.heavy.ray(ray, bd); if (h) { best = h; bd = h.d; } }      // (the helicopter: heat.js)
    let who = null, part = null; const o = ray.origin, u = ray.direction; for (const c of this.cops) { if (!c.on || c.mode === 'car' || c.gone > 0) continue; const b = c.c.rag.parts.pelvis.body.position, bx = b.x - o.x, by = b.y - o.y, bz = b.z - o.z, t = bx * u.x + by * u.y + bz * u.z; if (t < -1.2 || t > bd + 1.2) continue; if (bx * bx + by * by + bz * bz - t * t > 1.5) continue;
      for (const p of c.c.rag.list) { const q = p.body.position, x = q.x - o.x, y = q.y - o.y, z = q.z - o.z, k = x * u.x + y * u.y + z * u.z; if (k < 0 || k > bd) continue; const D = p.def, r = D.sphere || (D.t ? D.t + 0.03 : 0.16); let e = x * x + y * y + z * z - k * k; if (D.t) { _v.copy(D.dir).applyQuaternion(p.body.quaternion); const along = clamp((o.x + u.x * k - q.x) * _v.x + (o.y + u.y * k - q.y) * _v.y + (o.z + u.z * k - q.z) * _v.z, -1, 1) , half = D.half[1], a = clamp(along, -half, half), X = x + _v.x * a, Y = y + _v.y * a, Z = z + _v.z * a, kk = X * u.x + Y * u.y + Z * u.z; e = X * X + Y * Y + Z * Z - kk * kk; } if (e > r * r) continue; const d = k - Math.sqrt(Math.max(0, r * r - e)); if (d < bd) { bd = Math.max(0, d); who = c; part = p; } } }
    if (who) { const pt = o.clone().addScaledVector(u, bd), q = part.body.position; best = { d: bd, point: pt, normal: new THREE.Vector3(pt.x - q.x, pt.y - q.y, pt.z - q.z).normalize(), who, part: part.name }; } return best; }
  // an explosion (kind 'blast') or a ray gun's ripple (kind 'bounce'): everybody within r metres, thrown harder the nearer they are
  blast(point, r, power, kind = 'blast') { if (!this.running) return; if (this.d.heavy) this.d.heavy.blast(point, r, power, kind); for (const c of this.cops) { if (!c.on || c.mode === 'car' || c.gone > 0) continue; const b = c.c.rag.parts.pelvis.body.position, dx = b.x - point.x, dz = b.z - point.z, d = Math.hypot(dx, b.y - point.y, dz); if (d > r) continue; const k = 1 - 0.75 * d / r, l = Math.hypot(dx, dz), a = Math.random() * 6.28; c.hit({ point: null, dir: new THREE.Vector3(l > 0.05 ? dx / l : Math.sin(a), 0.5, l > 0.05 ? dz / l : Math.cos(a)), power: Math.max(kind === 'bounce' ? 0.7 : 0.6, power * k), kind }); }
    for (const c of this.cars) { if (!c.on) continue; const dx = c.x - point.x, dz = c.z - point.z, d = Math.max(0, Math.hypot(dx, dz) - 1.4); if (d > r) continue; const l = Math.hypot(dx, dz) || 1; c.hit({ point, dir: _n.set(dx / l, 0, dz / l), power: power * (1 - 0.8 * d / r), kind }); } }

  // (where their cars are, for the sat nav)
  about() { const L = this.seenAt || (this.seenAt = []); L.length = 0; for (const c of this.cars) if (c.on && c.mode === 'drive' && (c.crew.length || c.waiting > 0)) L.push(c); return L; }

  stop() { this.running = false; for (const c of this.cops) c.off(); for (const c of this.cars) c.off(); const M = this.park && this.park.movers; if (M) M.length = this.driving.now ? Math.min(1, M.length) : 0; }
  dispose() { this.stop(); this.dead = true; this.isReady = false; for (const c of this.cops) c.dispose(); for (const c of this.cars) c.dispose(); this.cops.length = this.cars.length = 0; if (this.kit) this.kit.dispose(); if (this.folk) this.folk.dispose(); this.kit = this.folk = null; }
}
const HX = PC.W / 2, HZ = PC.L / 2;
const x0ok = (b) => b.x0 > -9000;
