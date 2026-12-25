// ROUND THE PARK ON CHRISTMAS AFTERNOON: whoever's out on the roads that isn't just stood on a porch. The mobility scooters are here (scoot.js drives them, fleet.js draws them, people.js is who's on them): Mabel off
// round the roads with a trifle, Humphrey and Muriel's race, and Blanche doing laps of the clubhouse car park. And on foot (stroll.js): Constance
// and her stick, Olwen and her frame, Phyllis and her trolley, the couples, and a family with a football (family.js).
//   R = new Round(N)     N: the Neighbours (npc.js), who own it     R.update(dt, h)   every picture     R.hurt(c), R.bang(at)   somebody's been hit; something's gone off     R.dispose()
//   game.people = { all: [{ x, z }] }      whoever's out on foot, for the same reason
//   game.scooters = { all: [{ x, z, ry, v, C: { W, L } }] }      whichever are out, for the cars to give way to
// Nothing's fetched till you've been out of doors a few seconds in Free Roam, and then it's made a bit to a picture. They're only ever put down on a road near you where you're not looking, so there's always somebody
// about without there having to be many; nothing's worked out or drawn while you're indoors.
import { step as pace } from '../../pace.js';
import * as things from '../../things.js';
import { quality } from '../../quality.js';
import { early } from '../../early.js';
import { CLUB } from '../../levels/clubspec.js';
import { Crowd } from '../crowd.js';
import { RIDERS, STROLL, FAMILY, GROUPS } from './people.js';
import { Fleet } from './fleet.js';
import { Scoot } from './scoot.js';
import { Stroll } from './stroll.js';
import { THINGS } from '../crowd_things.js'; import { add } from './hold.js'; add(THINGS);      // (what they've got with them: a stick, a frame, a trolley, a bag of chips)
import { Outing } from './family.js';
import { somewhere } from './ways.js';
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { sin, cos, hypot, abs } = Math, _o = { x: 0, z: 0, ux: 0, uz: 0 };
// ---- the lap of the clubhouse car park, corner by corner (it's rounded off between them)
const LAP = [[-255, 102], [-246, 111], [-229, 114], [-221, 126], [-228, 139], [-247, 136], [-270, 143], [-290, 137], [-296, 114], [-295, 100], [-291, 96], [-287, 101], [-285, 115], [-275, 125], [-263, 121], [-259, 109]];
export class Loop {
  constructor() { const n = LAP.length, L = this.L = [], C = this.C = [0]; for (let i = 0; i < n; i++) { const p0 = LAP[(i + n - 1) % n], p1 = LAP[i], p2 = LAP[(i + 1) % n], p3 = LAP[(i + 2) % n]; for (let k = 0; k < 8; k++) { const t = k / 8, a = t * t, b = a * t, f = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * a + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * b); L.push([f(0), f(1)]); } } for (let i = 1; i <= L.length; i++) C.push(C[i - 1] + hypot(L[i % L.length][0] - L[i - 1][0], L[i % L.length][1] - L[i - 1][1])); this.len = C[L.length]; }
  on(s, o) { const { L, C } = this, n = L.length; s = ((s % this.len) + this.len) % this.len; let i = 0; while (i < n - 1 && C[i + 1] < s) i++; const a = L[i], b = L[(i + 1) % n], l = C[i + 1] - C[i] || 1, t = (s - C[i]) / l; o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; o.ux = (b[0] - a[0]) / l; o.uz = (b[1] - a[1]) / l; return o; }
  at(c, d, side, o) { this.on((c.ls || 0) + d, o); o.x += o.uz * side; o.z -= o.ux * side; return o; }
  follow(c) { for (let k = 0; k < 2; k++) { this.on(c.ls, _o); c.ls += clamp((c.x - _o.x) * _o.ux + (c.z - _o.z) * _o.uz, -2, 2); } if (c.ls > this.len) { c.ls -= this.len; c.laps = (c.laps || 0) + 1; c.quip = 0; } }
  side(c) { this.on(c.ls, _o); return (c.x - _o.x) * _o.uz - (c.z - _o.z) * _o.ux; }
  find(c) { let b = 1e9; for (let s = 0; s < this.len; s += 1.5) { this.on(s, _o); const d = hypot(_o.x - c.x, _o.z - c.z); if (d < b) { b = d; c.ls = s; } } return b; }
}
// ---- the race: off the line together, a road's length of it, whoever's in front at the end has won, a breather, and best of however many it is by now
class Race {
  constructor(R, a, b) { this.R = R; this.a = a; this.b = b; a.lane = 0; b.lane = 1; a.mate = b; b.mate = a; this.on = false; this.t = 0; this.wait = 0; this.far = 0; this.seed = rnd(0, 9); }      // (gone_: how far in front of the other one, along the road)
  line() { this.on = false; this.wait = 2.5; this.far = 0; }
  speed(s) { if (!this.on || !(s.mate.out && s.mate.on) && s.gone_ > 6) return 0; return 1.05 + 0.26 * sin(this.t * 0.43 + s.lane * Math.PI + this.seed) + 0.1 * sin(this.t * 1.1 + s.lane * 2); }
  step(dt) { const { a, b } = this; if (!a.out) return; this.t += dt; for (const s of [a, b]) { const m = s.mate; s.gone_ = s.way.i === m.way.i ? m.way.rest - s.way.rest : (s.way.i - m.way.i) * 9; } if (!this.on) { if ((this.wait -= dt) < 0 && a.on && b.on && a.stopT <= 0 && b.stopT <= 0) this.on = true; return; }
    this.far += dt * 0.5 * (Math.max(0, a.v) + Math.max(0, b.v)); if (this.far > 34 && a.state === 'go' && b.state === 'go' && a.on && b.on) { const w = a.gone_ > 0 ? a : b, l = w.mate; this.on = false; this.wait = 11; this.far = 0; w.stopT = l.stopT = 9.5; w.chatting = l.chatting = true; if (!w.p.c) { w.p.do('rideCheer', 0.25); w.p.speak('won', 4); } w.peep(3); this.R.later(2.9, () => { if (!l.p.c) { l.p.do('rideFist', 0.3); l.p.speak('lost', 4); } }); w.p.look(l.p, 9); l.p.look(w.p, 9); } }
}

export class Round {
  constructor(N) { this.N = N; this.g = N.g; this.state = 'off'; this.due = 1; this.sorry = 0; this.gone = false; this.C = null; this.all = []; this.strolls = []; this.foot = []; this.t = 0; this.inT = 0; this.turn = 0; this.near = []; this.pool = []; this.h = { x: 0, y: 1.6, z: 0 }; this.loop = new Loop(); this.driving = false; }
  get park() { return this.g.room.park; }
  high(x, z) { return this.park.height(x, z); }
  later(s, f) { if (this.C) this.C.later(s, f); }
  has(id) { return this.state !== 'off' && !!(this.C && this.C.by.has(id)); }
  update(dt, h) {
    this.t += dt; if (this.state === 'off') { if ((this.due -= dt) < 0) { this.due = 0.6; if (this.sorry < 2 && this.N.o.mode() === 'roam' && this.outside(h)) this.open(); } return; } if (this.N.o.mode() !== 'roam') { this.close(); return; } if (this.state !== 'on') return;
    const out = this.outside(h); this.inT = out ? 0 : this.inT + dt; const show = out || this.inT < 6; if (this.inT > 90 || !this.F.fine) { this.close(); return; } if (show !== this.C.on) { this.C.show(show); if (!show) { this.F.hide(); this.list.length = 0; } } if (!show) return;
    const me = this.h; me.x = h.x; me.y = h.y; me.z = h.z; this.driving = !!(this.N.o.car && this.N.o.car()); this.turn++; if ((this.due -= dt) < 0) { this.due = 0.5; this.think(h); } this.gather(dt); this.race.step(dt); for (const s of this.all) s.step(Math.min(dt, 0.06), h); for (const s of this.strolls) s.step(Math.min(dt, 0.06), h); this.knocks(h); this.C.update(dt, h); this.F.draw(this.all, h, this.g.player.fwd, 60); }
  outside(h) { const R = this.g.room, K = R.park && R.park.club; return !(R.indoors && R.indoors(h.x, h.z)) && !(K && K.near && K.inside(h.x, h.z)); }
  async open() {
    this.state = 'coming'; const run = this.run_ = {}, want = () => this.run_ === run && !this.gone, g = this.g; try {
      await things.extra('scooter'); if (!want()) return; const F = this.F = new Fleet(g.scene); await F.make(pace); if (!want()) return; F.root.visible = true; for (const o of F.root.children) { await early(o, [], want); if (!want()) return; } F.root.visible = false;
      const C = this.C = new Crowd(g, { packs: ['round', 'stroll', 'family'], name: 'round the park', floor: (x, z) => this.high(x, z), max: 24, far: 60, hold: 24, full: 3 }); this.lite = C.lite; this.later_ = [];
      for (const P of RIDERS) { const p = C.add({ who: P, x: 1e6, z: 1e6, y: 0, yaw: 0, sit: 0.58, move: P.does === 'race' ? 'rideRace' : 'ride' }); p.hidden = true; p.hiddenT = Infinity; this.all.push(new Scoot(this, p)); }
      C.hook = (ev, p) => this.hook(ev, p); if (!await C.ready(pace, want)) return; if (!want()) return; const by = (d) => this.all.filter(s => s.does === d); this.race = new Race(this, ...by('race')); this.units = [by('cruise'), by('race'), by('track')]; g.scooters = { all: this.list = [] }; this.due = 0; this.state = 'on';
      // (the ones on foot after that, when there's a moment)
      try { for (const n in GROUPS) { const who = [...STROLL, ...FAMILY].filter(P => P.g === n).map(P => { const p = C.add({ who: P, x: 1e6, z: 1e6, y: 0, yaw: 0, move: P.stand }); p.hidden = true; p.hiddenT = Infinity; return p; }); this.later_.push(new (n === 'family' ? Outing : Stroll)(this, n, who, GROUPS[n])); } if (!await C.ready(pace, want)) return; if (want()) { this.strolls = this.later_; for (const s of this.strolls) for (const { p } of s.L) this.foot.push({ get x() { return p.hidden || p.c ? NaN : p.x; }, get z() { return p.z; } }); } } catch (e) { console.warn('round the park, on foot', e); } } catch (e) { this.sorry++; console.warn('round the park', e); if (this.run_ === run) this.close(); } }
  hook(ev, p) { const s = this.all.find(q => q.p === p); if (!s) { if (ev === 'back') { p.settle_ = 1; p.home.x = p.x; p.home.z = p.z; if (p.cross) { p.cross = false; if (p.has('stickWave') && !p.hidden) { p.do('stickWave', 0.3); p.speak('wary', 4); } } } return; } if (ev === 'full') { s.fullT = 0; if (s.state !== 'knocked') s.v *= 0.6; } else { p.do(p.base, 0.5); s.seat(); } }
  // twice a second: who's been left behind, and somewhere further on for them to be. The ones in the car park are only there if you are
  think(h) {
    const N = this.N, club = hypot(h.x - CLUB.x + 5, h.z - CLUB.z - 38), [M, A, B] = this.units, high = h.y > 14, D = this.g.dream; const want = new Set(); if (club < 105) want.add(B); if (!(club < 60 && this.lite)) want.add(A); if (!this.lite || !(club < 105)) want.add(M); if (D && D.on && this.lite) { want.clear(); want.add(M); }
    for (const U of this.units) { const s = U[0]; if (!want.has(U)) { if (s.out && s.d > 25) for (const q of U) q.away(); continue; }
      if (s.out) { const f = this.g.player.fwd, fl = hypot(f.x, f.z) || 1, d = s.d, a = ((s.x - h.x) * f.x + (s.z - h.z) * f.z) / ((d || 1) * fl), lost = U === B ? d > 120 : d > 82 || a < 0.1 && d > (N.speed > 4 ? 26 : 55); s.lost = lost ? s.lost + 0.5 : 0; if (s.lost < 1.5 || U.some(q => q.p.c && q.d < 45)) continue; if (U === B) { s.away(); continue; } }
      if (high) continue; if (U === B) { if (s.d < 9e5 && s.out) continue; for (let k = 0; k < 6; k++) { s.ls = Math.random() * this.loop.len; this.loop.on(s.ls, _o); const d = hypot(_o.x - h.x, _o.z - h.z), f = this.g.player.fwd, a = ((_o.x - h.x) * f.x + (_o.z - h.z) * f.z) / (d * (hypot(f.x, f.z) || 1)); if (d < 14 || a > 0.4 && d < 45 || this.park.road(_o.x, _o.z) < 0.7) continue; s.put(_o.x, _o.z, Math.atan2(_o.ux, _o.uz)); break; } continue; }
      const w = somewhere(N, this.park, h, (x, z) => this.free(U, x, z)); if (!w) continue; const race = U === A, route = race ? [] : null; U.forEach((q, i) => { q.way.on(w.e, w.s, w.dir).route = route; q.lat = q.aim = race ? q.way.left(0, 1.9) - i * 1.02 : q.way.left(0); q.way.at(0, q.aim, _o); q.put(_o.x, _o.z, Math.atan2(_o.ux, _o.uz)); }); if (race) this.race.line(); }
    this.list.length = 0; for (const s of this.all) if (s.out) this.list.push(s); this.walks(h, high, D); }
  // and the ones on foot: so many people at once, whoever's turn it is
  walks(h, high, D) { const most = D && D.on ? 2 : this.lite ? 5 : 12, f = this.g.player.fwd, fl = hypot(f.x, f.z) || 1; let n = 0; for (const s of this.strolls) { if (!s.out) continue; const a = ((s.x - h.x) * f.x + (s.z - h.z) * f.z) / ((s.d || 1) * fl), lost = s.d > 75 || a < 0.1 && s.d > (this.N.speed > 4 ? 26 : 45); s.lost = lost ? s.lost + 0.5 : 0; if (s.lost > 1.5 && !s.L.some(m => m.p.c && s.d < 45) || n + s.L.length > most && s.d > 25) s.away(); else n += s.L.length; }
    if (n >= most || high) return; const L = this.strolls.filter(s => !s.out && n + s.L.length <= most); if (!L.length) return; const s = L[Math.floor(Math.random() * L.length)], w = somewhere(this.N, this.park, h, (x, z) => this.free(null, x, z), 18, 24); if (w) s.put(w.e, w.s, w.dir); }
  sight(s) { return hypot(s.x - CLUB.x, s.z - CLUB.z) > 30 ? CLUB : { x: 0, z: 0 }; }      // (what there is to point at)
  free(U, x, z) { for (const s of this.all) if (s.out && !(U && U.includes(s)) && hypot(s.x - x, s.z - z) < 14) return false; for (const s of this.strolls) if (s.out && hypot(s.x - x, s.z - z) < 12) return false; for (const c of this.N.on) if (hypot(c.pos.x - x, c.pos.z - z) < 5) return false; const L = this.N.o.cars && this.N.o.cars(); if (L) for (const o of L) if (hypot(o.x - x, o.z - z) < 7) return false; return true; }
  // everything there is to go round, a few times a second: { x, z, r, you, car }
  // (the porches keep the same list, folk/out.js, and can come or go after this does: so it's put in with whatever's there)
  tell() { const g = this.g; if (!this.foot.length || g.people && g.people === this.told) return; if (!g.people) g.people = { all: [] }; this.told = g.people; g.people.all.push(...this.foot); }
  gather(dt) { if ((this.gT = (this.gT || 0) - dt) > 0) return; this.gT = 0.12; const L = this.near; this.tell(); let n = 0; const put = (x, z, r, you, car, of) => { const q = this.pool[n] || (this.pool[n] = {}); q.x = x; q.z = z; q.r = r; q.you = you; q.car = car; q.of = of; L[n++] = q; }; if (!this.driving) put(this.h.x, this.h.z, 0.3, true, false, null); for (const c of this.N.on) if (c.faded > 0.5 && !(c.who && this.C.by.get(c.who.id) === c.who)) put(c.pos.x, c.pos.z, 0.32, false, false, c); for (const c of this.g.cast) put(c.pos.x, c.pos.z, 0.32, false, false, c); for (const s of this.all) if (s.out) { put(s.x + sin(s.ry) * 0.3, s.z + cos(s.ry) * 0.3, 0.4, false, false, s); put(s.x - sin(s.ry) * 0.35, s.z - cos(s.ry) * 0.35, 0.4, false, false, s); } for (const s of this.strolls) if (s.out) for (const m of s.L) if (!m.p.hidden) { const q = m.p.c ? m.p.c.pos : m.p; put(q.x, q.z, 0.34, false, false, s); }
    const K = this.N.o.cars && this.N.o.cars(); this.cars = K || []; if (K) for (const o of K) { let near = false; for (const s of this.strolls) if (s.out && abs(s.x - o.x) < 13 && abs(s.z - o.z) < 13) near = true; for (const s of this.all) if (s.out && abs(s.x - o.x) < 13 && abs(s.z - o.z) < 13) near = true; if (!near) continue; const w = o.C.W / 2, l = o.C.L / 2 - w; for (let k = -1; k <= 1; k++) put(o.x + sin(o.ry) * l * k, o.z + cos(o.ry) * l * k, w, false, true, o); } L.length = n; }
  about(s) { const L = s.L_ || (s.L_ = []); L.length = 0; for (const q of this.near) if (q.of !== s && abs(q.x - s.x) < 9 && abs(q.z - s.z) < 9 && !(s.mate && q.of === s.mate)) L.push(q); return L; }
  carNear(s, r) { for (const o of this.cars || []) if (abs(o.v) > 0.6 && hypot(o.x - s.x, o.z - s.z) < r) return true; return false; }
  someone(s, r) { for (const c of this.N.on) if (!c.down && c.faded === 1 && !c.who && hypot(c.pos.x - s.x, c.pos.z - s.z) < r) return { at: c, c }; for (const o of this.strolls) if (o.out && hypot(o.x - s.x, o.z - s.z) < r + 1) { o.hold = Math.max(o.hold, 8); return { at: o.L[0].p, c: null, walk: o }; } for (const o of this.all) if (o !== s && o.out && o.on && o.does !== 'race' && hypot(o.x - s.x, o.z - s.z) < r) return { at: o.p, c: null }; return null; }
  // your hand, or a car, into one of them
  knocks(h) {
    const pl = this.g.player; for (const s of this.all) { if (!s.out) continue; if (!pl.flatMode && s.d < 2.2) for (const q of pl.hands) { if (!q.pos || !(q.speed > 1.9) || s.state === 'knocked' && s.sT < 0.6) continue; const dx = q.pos.x - s.x, dz = q.pos.z - s.z, a = dx * sin(s.ry) + dz * cos(s.ry), b = dx * cos(s.ry) - dz * sin(s.ry); if (abs(a) < 0.82 && abs(b) < 0.42 && q.pos.y < s.y + 0.95) s.knock(q.vel.x, q.vel.z, clamp(q.speed / 6.5, 0.3, 1)); }
      for (const o of this.cars || []) { if (!(abs(o.v) > 0.8)) continue; const dx = s.x - o.x, dz = s.z - o.z; if (dx * dx + dz * dz > 16) continue; const a = dx * sin(o.ry) + dz * cos(o.ry), b = dx * cos(o.ry) - dz * sin(o.ry); if (abs(b) < o.C.W / 2 + 0.36 && abs(a) < o.C.L / 2 + 0.55) { const k = Math.sign(o.v); s.knock(sin(o.ry) * k + cos(o.ry) * 0.5 * Math.sign(b), cos(o.ry) * k - sin(o.ry) * 0.5 * Math.sign(b), clamp(abs(o.v) / 7, 0.3, 1.4)); s.sx += sin(o.ry) * o.v * 0.6; s.sz += cos(o.ry) * o.v * 0.6; } } } }
  hurt(c) { if (this.state !== 'on') return; const s = this.all.find(q => q.p.c === c); if (!s) { const w = this.strolls.find(q => q.L.some(m => m.p.c === c)); if (w) { c.who.cross = true; w.hurt(c.who, this.h); } return; } const h = this.h; s.knock(s.x - h.x, s.z - h.z, c.down ? 0.75 : 0.5); }
  bang(at) { if (this.state === 'on' && this.C.on && at) this.C.bang(at, 14); }
  close() { this.run_ = null; this.state = 'off'; this.due = 6; if (this.C) this.C.dispose(); if (this.F) this.F.dispose(); this.C = this.F = null; this.all.length = 0; for (const s of this.later_ || []) if (s.dispose) s.dispose(); this.strolls = []; this.later_ = []; { const M = this.told; if (M) { M.all = M.all.filter(q => !this.foot.includes(q)); if (this.g.people === M && !M.all.length) this.g.people = null; } this.told = null; this.foot.length = 0; } if (this.g.scooters && this.g.scooters.all === this.list) this.g.scooters = null; this.list = null; }
  dispose() { this.gone = true; this.close(); }
}
