// PEOPLE OUT FOR A WALK round Sandy Bay (walkers_people.js: who, and what they say). They're neighbours like the rest (npc.js), so anything that can be done to one of those can be done to these;
// but instead of a place of their own they've the roads: along the edge of one, over to the other side now and then with a look both ways first, round the corners, and on.
//
//   W = new Walkers(N)       N: the Neighbours. It puts its people in N.who, and says where each is to be fetched to
//   W.think(h)               twice a second: who's been left behind is put down again further along, out of sight, so there's always somebody about, however fast you're going
//   W.update(dt)             every picture: where each of them's off to next
//
// Three on a phone or a headset, five on a computer; two while the police are after you.
import * as THREE from 'three';
import ROADS from '../levels/parkroads.js';
import { WALKERS, ANYBODY } from './walkers_people.js';
const rnd = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, _p = { x: 0, z: 0, ux: 0, uz: 0 }, _q = { x: 0, z: 0, ux: 0, uz: 0 }, LEAD = 3.2;
let NET = null;      // the roads: each edge its line, how far along it each point is, and what meets at each end
export function net() { if (NET) return NET; const at = ROADS.nodes.map(() => []), E = []; ROADS.edges.forEach(([a, b, , w, mid, how]) => { const L = [...ROADS.nodes[a], ...mid, ...ROADS.nodes[b]], cum = [0]; for (let k = 2; k < L.length; k += 2) cum.push(cum[k / 2 - 1] + Math.hypot(L[k] - L[k - 2], L[k + 1] - L[k - 1])); const e = { i: E.length, a, b, w, L, cum, len: cum[cum.length - 1] }; if (how === 1 || e.len < 1) return; E.push(e); at[a].push(e); at[b].push(e); }); return (NET = { E, at }); }
export function along(e, s, o) { const C = e.cum; let k = 1; while (k < C.length - 1 && C[k] < s) k++; const l = C[k] - C[k - 1] || 1, t = clamp((s - C[k - 1]) / l, 0, 1), i = k * 2, dx = e.L[i] - e.L[i - 2], dz = e.L[i + 1] - e.L[i - 1]; o.x = e.L[i - 2] + dx * t; o.z = e.L[i - 1] + dz * t; o.ux = dx / l; o.uz = dz / l; return o; }

export class Walkers {
  constructor(N) {
    this.N = N; this.park = N.g.room.park; this.t = 0; const L = [...WALKERS].sort(() => Math.random() - 0.5).slice(0, N.lite ? 3 : 5);
    this.list = L.map(P => { const w = { P: { ...P, does: 'walk', lines: { ...ANYBODY, ...P.lines } }, spot: { x: 1e6, z: 1e6, yaw: 0, h: 0, way: [] }, about: true, roll: 1e12, wait: rnd(0, 1.5), out: true, e: null, s: 0, dir: 1, side: 1, lat: 1, crossT: rnd(6, 20), hold: 0, stuck: 0 }; N.who.push(w); return w; });
  }
  get most() { const d = this.N.g.dream; return d && d.on ? 2 : this.N.lite ? this.N.round && this.N.round.state === 'on' ? 1 : 3 : 5; }      // (one, once there are the ones on their scooters as well: round/round.js)
  // how far out from the middle: just in from the edge, as far as there's road there
  edge(e, s, dir, side) { let o = clamp(e.w / 2 - 0.55, 1.1, 4.2); along(e, s, _q); for (let k = 0; k < 3; k++, o *= 0.6) { const f = this.park.road(_q.x - _q.uz * dir * side * o, _q.z + _q.ux * dir * side * o); if (f > 0.1 || f < -8) break; } return o; }
  // where they'd be s along it, lat across (-1..1: the left edge to the right one, the way they're going)
  point(w, s, lat, out) { along(w.e, clamp(s, 0, w.e.len), out); const o = this.edge(w.e, clamp(s, 0, w.e.len), w.dir, Math.sign(lat) || 1) * Math.abs(lat); along(w.e, clamp(s, 0, w.e.len), out); const x = out.x - out.uz * w.dir * Math.sign(lat || 1) * o, z = out.z + out.ux * w.dir * Math.sign(lat || 1) * o; out.x = x; out.z = z; return out; }
  // somewhere to be, on a road near you and not in front of your nose: further on up the road, if you're driving
  place(w, h) {
    const N = this.N, { E } = net(), sp = N.speed, car = N.o.car && N.o.car(), f = car ? { x: Math.sin(car.ry) * (car.v < -0.5 ? -1 : 1), z: Math.cos(car.ry) * (car.v < -0.5 ? -1 : 1) } : N.g.player.fwd, fl = Math.hypot(f.x, f.z) || 1, fast = !!car && sp > 3, lo = fast ? clamp(20 + sp * 1.5, 30, 62) : w.c ? 30 : 16, hi = lo + (fast ? 26 : 22); let best = null, bk = 0;
    for (const e of E) { const x0 = Math.min(...[e.L[0], e.L[e.L.length - 2]]) - e.len, x1 = Math.max(e.L[0], e.L[e.L.length - 2]) + e.len; if (h.x < x0 - hi || h.x > x1 + hi) continue;
      for (let s = rnd(0, 6); s < e.len; s += 7) { along(e, s, _p); const dx = _p.x - h.x, dz = _p.z - h.z, d = Math.hypot(dx, dz); if (d < lo || d > hi) continue; const a = (dx * f.x + dz * f.z) / (d * fl); if (fast ? a < 0.45 : a > 0.5 && d < 26) continue; if (this.list.some(o => o !== w && o.c && Math.hypot(o.c.pos.x - _p.x, o.c.pos.z - _p.z) < 9)) continue;
        const r = this.park.road(_p.x, _p.z); if (r < 0.5) continue; const k = Math.random() * (fast ? (a > 0.93 ? 5 : a > 0.8 ? 2.5 : 1) : 1); if (k > bk) { bk = k; best = { e, s }; } } }
    if (!best) return false; w.e = best.e; w.s = best.s; w.dir = Math.random() < 0.5 ? 1 : -1; w.side = w.lat = Math.random() < 0.5 ? 1 : -1; w.crossT = fast ? rnd(0.5, 5) : rnd(5, 18); w.hold = w.stuck = 0; w.near = false; const p = this.point(w, w.s, w.lat, _p), S = w.spot; S.x = p.x; S.z = p.z; S.yaw = Math.atan2(p.ux * w.dir, p.uz * w.dir); return true;
  }
  think(h) {
    const N = this.N, f = N.g.player.fwd, fl = Math.hypot(f.x, f.z) || 1, fast = N.speed > 4; let n = 0;
    for (const w of this.list) { const c = w.c; w.rest = n >= this.most; n++; if (c && (c.kept || c.leaving)) continue;
      if (!c) { if (w.rest) { w.spot.x = 1e6; continue; } const d = Math.hypot(w.spot.x - h.x, w.spot.z - h.z); if (N.busy !== w.P && (d > 46 || d < 12) && !this.place(w, h)) w.spot.x = 1e6; continue; }
      w.spot.x = c.pos.x; w.spot.z = c.pos.z; if (c.state === 'grabbed' || c.have || w.rest) continue; const dx = c.pos.x - h.x, dz = c.pos.z - h.z, d = Math.hypot(dx, dz), a = (dx * f.x + dz * f.z) / ((d || 1) * fl), lost = d > 88 || (a < 0.1 && d > (fast ? 24 : 50)) || (w.stuck > 5 && (a < 0.2 && d > 8 || d > 34));
      if (lost) { w.gone = (w.gone || 0) + 0.5; if (w.gone > (fast ? 0.4 : 1.4) && !(c.down && d < 45) && this.place(w, h)) { this.put(w); w.gone = 0; } } else w.gone = 0; }
  }
  // picked up from where they were and put down there
  put(w) { const c = w.c, S = w.spot; if (c.down || c.rag.mode !== 'anim') { c.rag.setMode('anim', 0); c.state = 'idle'; } c.state = 'idle'; c.stateT = 0; c.path = null; c.seated = false; c.flewT = 0; c.pendingLine = null; c.speakT = 0; c.met = 0; c.faceYaw = null; c.rag.placeAt(S.x, S.z, S.yaw); c.fade(0); c.fadeTo = 1; }
  update(dt) {
    this.t += dt; for (const w of this.list) { const c = w.c; if (!c || c.faded <= 0 || !w.e) continue;
      if (c.down || c.rag.mode !== 'anim' || c.state !== 'idle' && c.state !== 'walk') { w.hold = Math.max(w.hold, 1.6); w.lost = true; continue; }
      if (w.lost) { w.lost = false; this.find(w); }
      // stopped for a word with you, or to have whatever you've given them
      // (a few lines, a quarter of a minute or so, and then they've to be getting on)
      const word = c.off < 4.2 && c.speakT > 0 && !(this.N.o.car && this.N.o.car()); if (c.off > 9) w.said = 0; if (word && (w.said = (w.said || 0) + dt) > 11) c.more = 40; if (c.have || word && w.said < 14) w.hold = Math.max(w.hold, 0.9); if (w.hold > 0) { w.hold -= dt; w.mark = null; if (c.state === 'walk' && !c.dodging) { c.state = 'idle'; c.stateT = 0; c.path = null; } c.nextMove = 5; continue; }
      if (c.dodging) { if (this.N.t < c.dodging) continue; c.dodging = 0; this.find(w); }
      if ((w.tick = (w.tick || 0) - dt) > 0) continue; w.tick = 0.12; this.step(w, c); }
  }
  // which bit of road are they on now? (after being knocked over, or thrown)
  find(w) { const p = w.c.pos; let bd = 1e9; for (const e of net().E) for (let k = 2; k < e.L.length; k += 2) { const ax = e.L[k - 2], az = e.L[k - 1], ux = e.L[k] - ax, uz = e.L[k + 1] - az, l = Math.hypot(ux, uz) || 1, t = clamp(((p.x - ax) * ux + (p.z - az) * uz) / (l * l), 0, 1), d = Math.hypot(ax + ux * t - p.x, az + uz * t - p.z); if (d < bd) { bd = d; w.e = e; w.s = e.cum[k / 2 - 1] + l * t; const s = (-(p.x - ax) * uz + (p.z - az) * ux) / l * w.dir; w.side = w.lat = s < 0 ? -1 : 1; } } }
  step(w, c) {
    const p = c.pos, N = this.N; along(w.e, w.s, _q);      // how far along are they?
    for (let k = 0; k < 2; k++) { const ds = (p.x - _q.x) * _q.ux + (p.z - _q.z) * _q.uz; w.s = clamp(w.s + ds, 0, w.e.len); along(w.e, w.s, _q); }
    const left = w.dir > 0 ? w.e.len - w.s : w.s; if (left < 1.3) this.turn(w);
    // over the road: a look each way, and across
    w.crossT -= 0.12; if (w.crossT < 0 && w.lat === w.side && left > 9) { w.crossT = rnd(14, 34); w.side = -w.side; w.look = 0.9; } if (w.look > 0) { w.look -= 0.12; along(w.e, w.s, _q); const g = w.look > 0.45 ? 1 : -1; N.look(c, (c.eyes || (c.eyes = new THREE.Vector3())).set(p.x + _q.ux * 9 * g, 1.5, p.z + _q.uz * 9 * g), 0.5); if (w.look > 0) { w.mark = null; return; } }
    if (w.lat !== w.side) { const to = this.point(w, w.s, w.side, _p); if (Math.hypot(to.x - p.x, to.z - p.z) < 0.7) w.lat = w.side; }
    const over = w.lat !== w.side, sp = w.P.sp * (over ? 1.12 : 1), to = this.point(w, w.s + w.dir * (over ? 1.4 : LEAD), over ? w.side : w.lat, _p); this.round(w, c, to); this.go(c, to.x, to.z, sp);
    // not getting anywhere: the other way, and if that's no good they'll be put down somewhere else once you're not looking
    const m = w.mark || (w.mark = { x: p.x, z: p.z, t: this.t }); if (this.t - m.t > 2.5) { if (Math.hypot(p.x - m.x, p.z - m.z) < 0.5) { w.stuck++; if (w.stuck % 2) { w.side = w.lat = -w.side; } else w.dir = -w.dir; } else w.stuck = 0; m.x = p.x; m.z = p.z; m.t = this.t; }
  }
  // somebody stood there, or a car left there: round it, on whichever side there's the more road
  round(w, c, to) {
    const N = this.N, p = c.pos, dx = to.x - p.x, dz = to.z - p.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, car = N.o.car && N.o.car(); let bd = 4.4, bx = 0, bz = 0, bs = 0, br = 0;
    const see = (x, z, r, cx, cz) => { const ax = x - p.x, az = z - p.z, al = ax * ux + az * uz, la = ax * -uz + az * ux; if (al < -0.1 || al > bd || Math.abs(la) > r + (w.way ? 0.3 : 0)) return; const m = (cx - p.x) * -uz + (cz - p.z) * ux; bd = al; bx = x; bz = z; br = r; bs = m > 0 ? -1 : 1; };
    if (!car) { const h = N.g.player.head; see(h.x, h.z, 0.85, h.x, h.z); } for (const o of N.on) if (o !== c && !(o.w && o.w.out && o.state === 'walk') && Math.abs(o.pos.x - p.x) + Math.abs(o.pos.z - p.z) < 6) see(o.pos.x, o.pos.z, 0.8, o.pos.x, o.pos.z);
    const L = N.o.cars ? N.o.cars() : null; if (L) for (const o of L) { if (Math.abs(o.x - p.x) + Math.abs(o.z - p.z) > 12) continue; const s = Math.sin(o.ry), k = Math.cos(o.ry), R = o.C.W / 2 + 0.85; for (let i = -1; i <= 1; i++) { const q = i * (o.C.L / 2 - o.C.W / 2); see(o.x + s * q, o.z + k * q, R, o.x, o.z); } }
    if (!bs) { w.way = 0; return; } if (w.way) bs = w.way; const at = (s) => this.park.road(bx - uz * s * (br + 0.15), bz + ux * s * (br + 0.15)); if (at(bs) < 0 && at(-bs) > 0) bs = -bs; w.way = bs; to.x = bx - uz * bs * (br + 0.15); to.z = bz + ux * bs * (br + 0.15); }
  // (already walking: only where they're going changes, so they never break step)
  go(c, x, z, sp) { if (c.state === 'walk' && c.walkGoal && c.moveTarget) { c.moveTarget.set(x, z); c.walkGoal.x = x; c.walkGoal.z = z; c.walkSpeed = sp; c.stateT = 0; c.walkLimit = 20; if (c.walkT > 9) { c.walkT = 5; c.walkProbe = null; } } else { c.faceYaw = null; c.goTo(x, z, sp); } }
  // the end of that one: on to another that meets it there (straight on, more often than not), or back the way they came
  turn(w) { const n = w.dir > 0 ? w.e.b : w.e.a, { at } = net(); along(w.e, w.dir > 0 ? w.e.len : 0, _q); const vx = _q.ux * w.dir, vz = _q.uz * w.dir; let b = null, bk = 0, bd = 1;
    for (const e of at[n]) { if (e === w.e) continue; const d = e.a === n ? 1 : -1, s = d > 0 ? Math.min(4, e.len) : Math.max(0, e.len - 4); along(e, s, _p); const r = this.park.road(_p.x, _p.z); if (r < 0.4) continue; const k = Math.random() * (1.4 + (_p.ux * vx + _p.uz * vz) * d); if (k > bk) { bk = k; b = e; bd = d; } }
    if (b) { w.e = b; w.dir = bd; w.s = bd > 0 ? 0 : b.len; } else { w.dir = -w.dir; w.side = w.lat = -w.lat; } }
}
