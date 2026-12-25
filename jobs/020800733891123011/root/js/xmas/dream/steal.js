// STEALING A CAR (the dream): any of the cars parked about the park, never Nan's, Karen's or Jimmy's. Nothing says you can till you're stood by it (any part of it: a lot of them are parked with their
// nose or their boot to the road, or a side up against a hedge): then BREAK IN's on the button (or, in a headset, on a sign by it), and there's a light on its handle and its window. (The passenger's door is the driver's in a mirror: T.side and car.side say which, -1 the driver's, and every sum here's done as if it was the driver's) Break the window or yank the door till it gives, and it's yours to drive like the family's are.
//
//   IN A HEADSET    any of these, whichever somebody tries first: squeeze by the handle and pull (one long pull, or three short ones: a hard yank's quicker); punch the window (or hit it with
//                   whatever you're holding); point at the window or the door and pull the trigger; or press A or X, a yank each time
//   ON A SCREEN     tap the window: it cracks, then it goes. Or tap the door, or BREAK IN (C on a computer): a yank each time
//   IN IT           the glove box: point at it and pull the trigger, or reach over. On a screen tap it, or GLOVE BOX (V on a computer). There's a pistol in there
//
// A parked car's one of a hundred drawn all together. As you stop by one the real thing's made ready out of sight (steal_car.js), and the moment you touch it that's swapped in, stood in
// exactly the same place (steal_park.js takes the parked one out, and puts it back at the end). What flies off and makes a noise: steal_bits.js
import * as THREE from 'three';
import { fist, HOLD } from '../wheel.js';
import { sign } from '../drive.js';
import { sfx } from '../../audio.js';
import { early } from '../../early.js';
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, ONE = new THREE.Quaternion();
// each of the four: how wide, long and high, where its handle is and the middle of its window (stolen.py says)
const KIND = { 'pc-car-1': { W: 1.725, L: 3.98, H: 1.455, handle: [-0.878, 0.872, -0.115], win: [-0.7355, 1.146, 0.09] }, 'pc-car-2': { W: 1.8, L: 4.5, H: 1.44, handle: [-0.914, 0.85, 0.03], win: [-0.755, 1.125, 0.219] }, 'pc-car-3': { W: 1.86, L: 4.34, H: 1.625, handle: [-0.937, 0.965, -0.095], win: [-0.812, 1.267, 0.148] }, 'pc-car-4': { W: 1.63, L: 3.54, H: 1.495, handle: [-0.83, 0.872, 0.005], win: [-0.702, 1.162, 0.188] } };
const REACH = 1.35, ARM = 1.6, GRAB = 0.3, TUG = 0.14, SLIP = 0.6, KNOCK = 0.5, CRACK = 0.7, BURST = 1.9, FAR = 32, EASE = 0.24;      // (how near any part of it you've got to be, and in a headset; how near its handle your hand; how far each tug is; when it slips off. How fast a hand has to be going to knock on the glass, crack it, and go through it. How far off one you've left is drawn with the parked ones again. How much it can brush by things getting off the drive)
const _v = V(), _p = V(), _a = V(), _b = V(), _s = V(), _n = V(), _q = new THREE.Quaternion(), _g = new THREE.Quaternion(), _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), _hand = new THREE.Ray(), _box = new THREE.Box3(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1), _mm = new THREE.Matrix4();

export class Steal {
  constructor(d) {
    this.d = d; this.D = d.o.driving; this.park = d.g.room.park; this.cars = []; this.near = null; this.word = null; this.t = 0; this.look = 0; this.by = 0; this.said = 0; this.saidT = -99; this.inn = null; this.gen = 0; this.dead = false; this.K = null; this.kit = null; this.M = {}; this.glove = null; this.poses = { left: null, right: null };
    this.arms = { left: { side: 'left' }, right: { side: 'right' } }; for (const A of Object.values(this.arms)) { A.pos = V(); A.quat = new THREE.Quaternion(); A.k = 0; A.p0 = V(); A.runs = new Float32Array(16); A.n = 0; A.s = 9; A.T = null; A.cool = 0; A.hold = A.own = false; }
    this.key = (e) => { if (e.code === 'KeyV' && !e.repeat && this.inn && !this.d.g.player.menuLock && !document.body.classList.contains('paused')) this.box(); };
  }
  get p() { return this.d.g.player; }
  get xr() { return !this.p.flatMode; }
  say(t, s = 4) { const H = this.d.o.hud; if (H && H.toast) H.toast(t, s); else this.d.o.hint(t); }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (this.dead || !this.park) return; this.t += dt; const D = this.D, p = this.p, now = D.now, K = this.K, inn = now && now.stolen ? now : null, lock = p.menuLock || D.busy || p.stunned || this.d.phase === 'over';
    if (inn !== this.inn) { this.inn = inn; if (inn) this.sat(inn); else this.unsat(); }
    if (now) { if (this.near) this.leave(); if (inn) this.inside(inn, dt, lock); } else this.onFoot(dt, lock);
    if (K) { K.gaps.update(); K.shards.update(dt); K.tossed.update(dt); K.alarm.update(dt, p.head); } for (let i = this.cars.length - 1; i >= 0; i--) this.each(this.cars[i], dt); for (const h of p.hands) this.seat(h, dt);
  }
  each(c, dt) {
    const B = this.arms, A = B.left.hold && B.left.T.car === c ? B.left : B.right.hold && B.right.T.car === c ? B.right : null; c.both(() => { if (c.swing(dt, A && c.side === c.T.side && !c.locked && A.a != null ? A.a : null)) sfx('hit_metal', c.outOf(_p.set(...c.M.I.handle), _p), 0.35);
      if (c.give > 0 && c.locked) c.give = Math.max(0, c.give - dt * 0.03); if (c.goes > 0 && (c.goes -= dt) <= 0) this.burst(c); if (c.opens > 0 && (c.opens -= dt) <= 0) { c.open(3.4); this.K.B.creak(_p.set(c.x, c.y + 0.8, c.z), this.p.head, 0.5); } });
    c.clearing(dt); c.glove(dt); c.T.far.ajar = c.locked ? 0 : c.leaves[0].a > 0.6 ? -1 : c.leaves[1].a > 0.6 ? 1 : 0;      // (room to lean in: levels/park_near.js)
    // left behind: a long way off it's drawn along with the parked ones, wherever it's stood. One you never got into goes back to being one
    if (c === this.inn || c.wreck) return; const h = this.p.head, d = Math.hypot(c.x - h.x, c.z - h.z); if (c.locked) c.near(d); if (!c.tucked && d > FAR) { if (c.locked) this.back(c); else this.tuck(c, true); } else if (c.tucked && d < FAR - 5) this.tuck(c, false);
  }
  tuck(c, on) { const e = c.T.far; if (!!c.tucked === on) return; c.tucked = on; c.group.visible = !on; if (on) { e.x = c.x; e.z = c.z; e.s = Math.sin(c.ry); e.c = Math.cos(c.ry); e.y = this.park.ground(c.x, c.z); e.ry = c.ry; e.taken = false; } else { Object.assign(e, c.T.keep); e.taken = true; } this.park.dirty = true; }

  // ---------------------------------------------------------------- stood by one
  onFoot(dt, lock) {
    const p = this.p; if ((this.look -= dt) <= 0) { this.look = 0.14; const T = lock || p.seated ? null : this.find(), s = this.by1, held = this.arms.left.hold || this.arms.right.hold; if (T !== this.near) { if (T) this.turn(T, s); this.leave(T); } else if (T && !held && T.side !== s) { this.turn(T, s); this.leave(T); } }
    if (this.xr && !lock) for (const c of this.cars) if (!c.locked && !c.tucked) { let inn = false; c.both(() => { if (!(c.a > 0.6)) return; c.into(p.head, _v); if (_v.x > -c.C.W / 2 + 0.14 && _v.x < 0.3 && _v.y > 0.7 && _v.y < c.C.H + 0.1 && _v.z > -0.75 && _v.z < 0.35) inn = true; }); if (inn) { this.D.getIn(c); return; } }      // (or lean in through the door)
    const T = this.near; if (!T) return; const locked = this.D.other = !T.car || T.car.locked; this.by += dt; if (this.by > 0.35 && locked) this.fetch(T);
    if (this.by > 0.55 && locked && this.said < 6 && this.t - this.saidT > 20 && !lock) { this.said++; this.saidT = this.t; this.say(this.xr ? '🔒 Locked. Grab the handle and pull, punch the window, or keep pressing A' : matchMedia('(pointer: coarse)').matches ? '🔒 Locked. Tap the window to smash it, or BREAK IN to yank the door' : '🔒 Locked. Click the window to smash it, or press C to yank the door', 5); }
    this.word = !locked || this.xr ? null : T.car && T.car.give > 0.55 ? 'HARDER!' : T.car && T.car.give > 0 ? 'PULL!' : 'BREAK IN'; this.hint(locked && this.by > 0.2 && !lock ? T : null, dt); if (this.xr) { this.tag(locked && !lock && !(T.car && T.car.give > 0) ? T : null); if (lock) this.letGo(); else for (const h of p.hands) this.hand(h, T, dt); }
  }
  leave(T = null) { this.near = T; if (!T) { this.D.other = false; this.tag(null); } this.by = 0; this.word = null; this.hint(null); if (!T) this.letGo(); for (const q of this.spare ? [this.spare] : []) if (q !== T && !q.car) this.unready(q); }
  // which side of it you're stood
  turn(T, s) { T.side = s; for (const c of [T.car, T.spare]) if (c) c.side = s; }
  // every one that's parked about. (The list of them comes with the far view: if that's not got here yet, the ones on the squares round you)
  parkedAll() { const P = this.park; if (!P.cars) return [...P.sq.values()].flatMap(s => s.things.filter(t => KIND[t.id])); if (this.had !== P.cars) { this.had = P.cars; if (this.K) for (const T of this.K.gaps.all) if (!P.cars.includes(T.far)) { const e = P.cars.find(e => Math.hypot(e.x - T.keep.x, e.z - T.keep.z) < 0.35); if (e) T.far = Object.assign(e, { taken: T.far.taken, gone: T.far.gone }); } } return P.cars; }
  // the one you're stood by, whichever bit of it: the nearest, but sooner the one you're looking at. None, if one that you can just get into is nearer. (by1: which of its doors, the driver's or the passenger's)
  find() {
    const h = this.p.head, last = this.near, most = this.xr ? ARM : REACH, look = this.p.camera.getWorldDirection(_a); let best = null, bs = 9, own = false, bu = 0, bz = 0; const rate = (o, x, z, W, L, u, v, mine) => { const d = this.off(W, L, u, v); if (d >= most) return; const a = x - h.x, b = z - h.z, s = d - 0.35 * (a * look.x + b * look.z) / (Math.hypot(a, b) || 1) - (mine ? 0.06 : 0); if (s < bs) { bs = s; best = o; own = !o; bu = u; bz = v; } };
    for (const c of this.cars) { if (c.tucked || (!c.locked && c.leaves.some(l => l.broken))) continue; const K = KIND[c.T.id]; c.group.worldToLocal(_v.copy(h)); if (_v.y > 0.2 && _v.y < 3) rate(c.T, c.x, c.z, K.W, K.L, _v.x, _v.z, last === c.T); }
    for (const c of this.D.cars) { if (c.wreck || c.barred || this.cars.includes(c)) continue; const s = Math.sin(c.ry), k = Math.cos(c.ry), dx = h.x - c.x, dz = h.z - c.z; if (dx * dx + dz * dz < 20) rate(null, c.x, c.z, c.C.W, c.C.L, dx * k - dz * s, dx * s + dz * k, false); }
    for (const e of this.parkedAll()) { if (e.taken || e.wreck) continue; const dx = h.x - e.x, dz = h.z - e.z; if (dx * dx + dz * dz > 20) continue; const K = KIND[e.id]; if (K) rate(e, e.x, e.z, K.W, K.L, dx * e.c - dz * e.s, dx * e.s + dz * e.c, !!last && last.far === e); }
    if (!best || own) return null; const T = best.far ? best : last && last.far === best ? last : this.parked(best), K = KIND[T.id];
    // (stood at its nose or its tail: the door it was, or the one with more room to stand at it)
    if (Math.abs(bu) >= K.W / 2) this.by1 = bu > 0 ? 1 : -1; else if (T === last) this.by1 = T.side; else { const [l, r] = [-1, 1].map(s => { _v.set(s * (K.W / 2 + 0.5), 0, K.handle[2]).applyMatrix4(T.car ? T.car.group.matrixWorld : T.m); return this.park.clear(_v.x, _v.z); }); this.by1 = Math.abs(l - r) > 0.15 ? (r > l ? 1 : -1) : bu > 0 ? 1 : -1; }
    return T;
  }
  // how far off its bodywork you are (inside it: not by it)
  off(W, L, x, z) { const a = Math.abs(x) - W / 2, b = Math.abs(z) - L / 2; return a < -0.1 && b < -0.1 ? 9 : Math.hypot(Math.max(0, a), Math.max(0, b)); }
  // all about a parked one: where it is, its colour, and whether it's the one with the antlers on
  parked(e) { const y = e.y ?? this.park.ground(e.x, e.z), T = { far: e, keep: { x: e.x, z: e.z, s: e.s, c: e.c, y: e.y, ry: e.ry }, id: e.id, n: +e.id.slice(-1), x: e.x, z: e.z, y, s: e.s, c: e.c, ry: Math.atan2(e.s, e.c), col: e.col, side: -1, horns: false, car: null }; T.m = new THREE.Matrix4().makeRotationY(T.ry).setPosition(T.x, T.y, T.z); for (const s of this.park.sq.values()) for (const t of s.things) if (t.id === 'pc-reindeer' && Math.hypot(t.x - T.x, t.z - T.z) < 0.35) T.horns = true; return T; }
  at(T) { const m = T.car ? T.car.group.matrixWorld : T.m; return T.side > 0 ? _mm.multiplyMatrices(m, MIRROR) : m; }

  // ---------------------------------------------------------------- the real thing, made ready out of sight a bit at a time while you're looking at it
  tools() { return this.kit || (this.kit = (async () => { const [C, P, B] = await Promise.all([import('./steal_car.js'), import('./steal_park.js'), import('./steal_bits.js')]); if (this.dead) return null; const g = this.d.g; this.K = { C, B, gaps: new P.Gaps(g, this.D), shards: new B.Shards(g.scene), tossed: new B.Tossed(), alarm: new B.Alarm() }; return this.K; })().catch(e => { this.kit = null; console.warn('steal', e); return null; })); }
  async fetch(T) {
    if (T.car || T.spare || T.asked) return; T.asked = true; const gen = this.gen; try { const K = await this.tools(); if (!K || gen !== this.gen) return; const M = await K.C.shapeFor(T.n); if (this.dead || gen !== this.gen || T.car || T.far.taken) return; if (T !== this.near && !T.then) return;
      if (this.spare && this.spare !== T) this.unready(this.spare); const car = T.spare = new K.C.Stolen(M, T, this.d.g); this.spare = T; car.group.visible = false; if (!T.then) await wait(); if (T.spare !== car) return; this.D.nav.fit(car); car.by = undefined; car.near(0); this.warm(car); if (T.then) this.real(T); }
    catch (e) { console.warn('steal', e); } finally { T.asked = false; } }
  unready(T) { if (T.spare) { T.spare.dispose(this.D.nav); T.spare = null; } if (this.spare === T) this.spare = null; }
  // (what they're drawn with, built off to the side, a bit a picture; and its pictures and shapes sent to the chip: they were all sent in the picture you sat down in it)
  warm(car) { const { renderer: R, camera } = this.d.o, G = this.d.g.scene; try { const on = () => !this.dead && (car.T.spare === car || car.T.car === car), mine = early(car.group, [], on).catch(() => {}); if (this.warmed) return; this.warmed = true; const W = new THREE.Group(), q = new THREE.PlaneGeometry(0.01, 0.01); for (const m of this.K.C.extras()) W.add(new THREE.Mesh(q, m)); mine.then(() => { if (this.dead) return; R.compileAsync(W, camera, G); R.compileAsync(this.K.shards.m, camera, G); }).catch(() => {}); } catch (e) { console.warn('steal', e); } }
  // you've laid a hand on it: that's it now, not the parked one. then(car), at once if it's ready
  real(T, then = T.then) {
    if (T.car) { then && then(T.car); return; } if (!T.spare) { T.then = then; this.fetch(T); return; } const car = T.car = T.spare; T.spare = T.then = null; if (this.spare === T) this.spare = null; if (T.far.taken) { car.dispose(this.D.nav); T.car = null; return; }
    this.d.load();      // (you've laid a hand on it: what's in its glove box is sent for now, so it's there by the time you're sat in it)
    this.K.gaps.hide(T); car.group.visible = true; car.y0 = T.y; this.cars.push(car); then && then(car);
  }
  // the parked one's back, and the real one's gone
  back(c) { this.tuck(c, false); const i = this.cars.indexOf(c), D = this.D, j = D.cars.indexOf(c); if (i >= 0) this.cars.splice(i, 1); if (j >= 0) { D.take(c); D.cars.splice(j, 1); D.walls = null; } this.K.alarm.hush(c); c.flash(false); this.K.gaps.back(c.T); c.dispose(D.nav); c.T.car = null; if (this.near === c.T) this.leave(); }

  // ---------------------------------------------------------------- breaking in
  ground(x, z) { return this.park.ground(x, z); }
  // the glass, hit at (y, z) this hard (metres a second)
  glass(c, y, z, v, h) {
    if (c.broken || c.goes > 0) return; c.outOf(_p.set(c.pane(y, z), y, z), _p); if (v < CRACK) { sfx('hit_glass', _p, 0.35); if (h) h.pulse(0.25, 25); return; }
    c.craze(y, z, v > 2); c.hitAt = [y, z, v]; sfx('hit_glass', _p, 0.8); if (h) h.pulse(0.7, 60); else this.p.shake(0.12); if (v > BURST || c.cracks > 1) { c.goes = 0.07; if (h) h.pulse(1, 140); } else sfx('sd_glass', _p, 0.3); }
  burst(c) { const [y, z, v] = c.hitAt || [c.M.I.win[1], c.M.I.win[2], 2.5], K = this.K; c.smash(); K.shards.burst(c, y, z, Math.min(1.6, v / 2.6), (a, b) => this.ground(a, b)); c.outOf(_p.set(...c.M.I.win), _p); sfx('sd_glass', _p, 1); sfx('shatter', _p, 0.6); if (!this.xr) this.p.shake(0.3);
    if (c.horn) { const m = c.horn; c.horn = null; K.tossed.go(m, this.d.g.scene, c.dir(V()).cross(UP).multiplyScalar(-1.1 * c.side).setY(2.2), (a, b) => this.ground(a, b)); } if (c.locked) { this.unlock(c); if (!this.xr) c.opens = 0.45; } }
  // a yank at the door: k of the way to getting it open
  yank(c, k, h) { if (!c.locked) return; c.give += k; c.pull(0.03 + 0.09 * k); c.outOf(_p.set(...c.M.I.handle), _p); this.K.B.creak(_p, this.p.head, Math.min(1, 0.4 + k)); if (h) h.pulse(Math.min(1, 0.4 + k), 80); else this.p.shake(0.1 + 0.2 * k); if (c.give >= 1) this.forced(c, h); }
  forced(c, h) { c.outOf(_p.set(...c.M.I.handle), _p); this.K.B.clunk(_p, this.p.head); if (h) h.pulse(1, 180); else this.p.shake(0.35); this.unlock(c); c.open(6.5); }
  unlock(c) { c.locked = false; this.K.alarm.start(c); if (!this.D.cars.includes(c)) this.D.cars.push(c); this.D.walls = null; this.word = null; this.hint(null); }

  // ---- on a screen
  tap(ray) {
    if (this.dead || this.xr || this.p.menuLock) return false; if (this.inn) return this.tapIn(ray); return this.hit(ray); }
  // (h: the hand that's pointing, in a headset)
  hit(ray, h = null) {
    const T = this.near; if (!T || this.D.now || (T.car && !T.car.locked)) return false; const from = ray.clone(), K = KIND[T.id], R = _ray.copy(ray).applyMatrix4(_inv.copy(this.at(T)).invert()); _box.min.set(-K.W / 2 - 0.06, 0.1, -K.L / 2); _box.max.set(K.W / 2, K.H, K.L / 2); if (!R.intersectBox(_box, _v)) return false; const at = _v.distanceTo(R.origin); if (_v.x > 0) return this.lean(T, from, at, h);
    const c = T.car || T.spare; if (!c) { this.real(T, () => this.hit(from, h)); return true; } const [a, b, k] = c.M.I.plane, o = R.origin, d = R.direction, t = (a + b * o.y + k * o.z - o.x) / (d.x - b * d.y - k * d.z), y = o.y + d.y * t, z = o.z + d.z * t; if (t > 0 && c.onPane(y, z)) { if (!h) this.poke(ray); this.real(T, (q) => this.glass(q, y, z, q.cracks ? 3 : 1.6, h)); return true; }
    const u = (-K.W / 2 - o.x) / d.x, Y = o.y + d.y * u, Z = o.z + d.z * u; if (u > 0 && c.onDoor(Y, Z)) { this.tug(T, from, h); return true; } return this.lean(T, from, at, h); }
  // (the rest of it, its bonnet say: that's a yank at the door as well. Not with your hands full, or if it's somebody stood in front of it that you mean)
  lean(T, ray, at, h) {
    const g = this.d.g, G = this.d.guns, L = this.d.o.loose, F = this.p.flatHolder; if (at > 2.8 || (!h && ((F && F.held) || (L && L.held) || (G && G.holding))) || (this.D.o.allowed && this.D.o.allowed() !== true)) return false; const o = ray.origin, d = ray.direction, l = Math.hypot(d.x, d.z) || 1;
    for (const c of [...(g.cast || []), ...((g.npc && g.npc.all) || [])]) { const r = c.rag && c.rag.root; if (!r) continue; const a = r.x - o.x, b = r.z - o.z, k = (a * d.x + b * d.z) / l; if (k > 0 && k < at + 0.3 && Math.abs(a * d.z - b * d.x) / l < 0.4) return false; }
    this.tug(T, ray, h); return true; }
  tug(T, ray, h = null) { if (this.t - (this.tugT || -9) < 0.13) return; this.tugT = this.t; if (!h) this.poke(ray); this.real(T, (c) => this.yank(c, h ? 0.4 : 0.27, h)); }
  // (your own hand going out to it, if there's one in the picture)
  poke() { const p = this.p, T = this.near, K = T && KIND[T.id]; if (p.flatGrip && p.flatGrip.visible && !(p.flatHolder && p.flatHolder.held)) p.reachFrom(_p.set(...K.handle).applyMatrix4(this.at(T))); }
  button(k) { if (this.dead || k !== 'sit' || this.D.now || this.p.seated || this.p.menuLock) return false; const T = this.near; if (!T || (T.car && !T.car.locked)) return false; this.tug(T, null, this.xr ? this.nearer(T) : null); return true; }
  // (in a headset: is there a locked one right by you? Then A's a yank at its door and not a hop)
  locked() { const T = this.near; return !!(T && this.xr && !this.dead && !this.D.now && !(T.car && !T.car.locked)); }
  nearer(T) { const at = _p.set(...KIND[T.id].handle).applyMatrix4(this.at(T)); let best = null, bd = 9; for (const h of this.p.hands) if (h.tracked && h.source) { const d = h.palm.distanceTo(at); if (d < bd) { bd = d; best = h; } } return best; }
  // guns.js: has a shot gone through a driver's window? (it stops at the car whatever this says)
  shot(ray, max) { let best = null, bd = max; for (const c of this.cars) for (const s of [-1, 1]) { if (c.tucked || c.leaves[s > 0 ? 1 : 0].broken || c.leaves[s > 0 ? 1 : 0].a > 0.2) continue; const was = c.side; c.side = s; const R = _ray.copy(ray).applyMatrix4(_inv.copy(c.frame()).invert()), [a, b, k] = c.M.I.plane, o = R.origin, d = R.direction, t = (a + b * o.y + k * o.z - o.x) / (d.x - b * d.y - k * d.z), y = o.y + d.y * t, z = o.z + d.z * t; if (t > 0 && t < bd && c.onPane(y, z)) { bd = t; best = { c, y, z, s }; } c.side = was; } if (!best) return null; const { c, y, z, s } = best, was = c.side; c.side = s; this.glass(c, y, z, 4); _n.set(s, 0, 0).transformDirection(c.group.matrixWorld); c.side = was; return { d: bd, point: ray.at(bd, V()), normal: _n.clone() }; }

  // ---- in a headset: hands on it
  hand(h, T, dt) {
    const A = this.arms[h.handedness]; if (!A) return; if (!h.tracked || !h.source) { this.drop(A); A.T = null; return; } A.root = h.ctrlHand && h.ctrlHand.root; A.cool -= dt; if (A.hold) { this.haul(h, A, dt); return; }
    // the glass: a fist (or what's in it) going through where it is. How fast it's going is how fast it's going from your head: walking up to it doesn't count
    const c = T.car || T.spare; if (!c || c.broken || c.a > 0.15 || this.other(h)) { A.T = null; return; } const inv = _inv.copy(this.at(T)).invert(), q = _v.copy(h.held && h.held.pos ? h.held.pos : h.palm).applyMatrix4(inv), s = q.x - c.pane(q.y, q.z), hx = _a.copy(this.p.head).applyMatrix4(inv).x, r = 0.08;
    if (A.T === T && dt > 0) { const v = this.going(A, s - hx, dt); A.v = Math.max(v, (A.v || 0) * 0.6); if (A.s < -r && s >= -r && A.cool <= 0 && v > KNOCK * 0.5 && this.onGlass(c, q.y, q.z)) { A.cool = 0.22; const y = this.gy, z = this.gz, hard = A.v; if (hard > KNOCK) this.real(T, (k) => this.glass(k, y, z, hard, h)); } } else { A.v = 0; A.n = 0; this.going(A, s - hx, dt); } A.T = T; A.s = s;
  }
  // (a fist that lands on the frame, a hand's width off the glass, has hit the glass: the nearest bit of it's gy, gz)
  onGlass(c, y, z) { const [, wy, wz] = c.M.I.win, d = Math.hypot(wy - y, wz - z); for (let m = 0; m < 0.13; m += 0.04) { const k = d > 1e-4 ? Math.min(1, m / d) : 0; this.gy = y + (wy - y) * k; this.gz = z + (wz - z) * k; if (c.onPane(this.gy, this.gz)) return true; } return false; }
  // how fast a hand's going that way: over the last twentieth of a second, so one late picture's neither here nor there
  going(A, x, dt) { const R = A.runs, i = A.n % 8; R[i * 2] = x; R[i * 2 + 1] = dt; A.n++; let t = 0; for (let k = 1, n = Math.min(A.n, 8); k < n; k++) { t += R[((i - k + 9) % 8) * 2 + 1]; if (t > 0.045 || k === n - 1) return (x - R[((i - k + 8) % 8) * 2]) / Math.max(t, 1e-3); } return 0; }
  other(h) { const g = this.d.guns; return !!(g && g.busy && g.busy(h)); }
  palm(h, out) { return h.isHand || !h.grip ? out.copy(h.palm) : fist(h, out); }
  grip(c, out) { return out.set(...c.M.I.handle).sub(c.door.position).applyMatrix4(c.door.matrixWorld); }
  press(h, k) {
    if (this.dead || !h || !this.xr || this.p.menuLock || this.d.phase === 'over') return false; const A = this.arms[h.handedness]; if (!A) return false; if (A.hold || A.own) return true; if (this.other(h)) return false; if (this.inn) return this.pressIn(h, k, A); const T = this.near; if (!T || this.D.now || h.held || h.heldPart || h.extra || h.door) return false;
    const c = T.car, at = c ? this.grip(c, _p) : _p.set(...KIND[T.id].handle).applyMatrix4(this.at(T)); if (this.palm(h, _v).distanceTo(at) > GRAB) { if (k !== 'sel' || h.isHand || !h.ctrl || !this.locked()) return false; h.ctrl.getWorldPosition(_hand.origin); _hand.direction.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_g)); return this.hit(_hand, h); }
    A.hold = true; A.key = k; A.T = T; A.a = null; A.got = A.far = 0; A.ready = true; h.pulse(0.45, 30); sfx('hit_plastic', at, 0.25); this.palm(h, _v).applyMatrix4(_inv.copy(this.at(T)).invert()); A.p0.copy(_v); A.n = 0; this.real(T, () => {}); return true;
  }
  haul(h, A, dt) {
    const T = A.T, c = T.car; if (!h[A.key]) { this.drop(A); return; } if (!c) return; this.palm(h, _v).applyMatrix4(_inv.copy(c.frame()).invert()); const out = Math.max(A.p0.x - _v.x, _v.distanceTo(A.p0) * 0.8), v = this.going(A, -_v.x, dt);      // (whichever way it's pulled, or you step back with hold of it: near enough's near enough)
    if (c.locked) { // (it strains as you lean on it. So far's a tug, however slowly; and a yank's as good as it's fast, till you ease off for the next)
      c.pull(clamp(out * 0.16, 0, 0.05)); if (out > A.far + TUG) { A.far += TUG; this.yank(c, 0.4, h); if (!c.locked) return; } else if (out < A.far - TUG * 0.6) A.far = Math.max(0, out); if (v > 0.85 && (A.ready || A.got)) { const k = clamp((v - 0.55) * 0.24, 0.06, 0.52); if (k > A.got) { const more = k - A.got; if (!A.got) { A.ready = false; A.got = k; this.yank(c, more, h); } else { A.got = k; c.give += more; if (c.give >= 1) this.forced(c, h); } } } else if (v < 0.2) { A.ready = true; A.got = 0; } if (c.locked) { if (out > SLIP || _v.distanceTo(A.p0) > SLIP + 0.1) { this.K.B.creak(h.palm, this.p.head, 0.3); this.drop(A); } return; } }
    // it's open: it goes where your hand does
    const H = c.M.I.hinge, G = c.M.I.handle, rest = Math.atan2(H[0] - G[0], H[2] - G[2]), a = Math.atan2(H[0] - _v.x, H[2] - _v.z) - rest; if (A.off == null) A.off = Math.min(0.12, c.a) - a; A.a = a + A.off; A.off *= Math.exp(-5 * dt); if (this.grip(c, _p).distanceTo(this.palm(h, _a)) > 0.45) this.drop(A);
  }
  drop(A) { if (A.hold) { A.hold = false; A.off = null; A.a = null; } if (this.poses[A.side]) { this.poses[A.side] = null; if (!this.poses.left && !this.poses.right && this.p.handPose === this.poses) this.p.handPose = null; } }
  letGo(now = false) { for (const A of Object.values(this.arms)) { this.drop(A); A.own = false; A.T = null; if (now && A.k) { A.k = 0; if (A.root) { A.root.position.set(0, 0, 0); A.root.quaternion.identity(); } } } }
  // (whatever's holding the door handle isn't free for anything else)
  busy(h) { const A = this.arms[h && h.handedness]; return !!(A && (A.hold || A.own)); }
  // the hand that's got hold of the handle, drawn on it: fingers round it, going with the door
  seat(h, dt) {
    const A = this.arms[h.handedness]; if (!A || !A.root || !(A.hold || A.k > 0)) return; if (!A.hold || !A.T.car) { A.k = Math.max(0, A.k - dt * 9); if (!A.k) { A.root.position.set(0, 0, 0); A.root.quaternion.identity(); } else { A.root.position.copy(A.pos).multiplyScalar(A.k); A.root.quaternion.copy(ONE).slerp(A.quat, A.k); } return; }
    if (h.isHand) return; const c = A.T.car, F = fist(h, null); if (this.p.handPose !== this.poses) this.p.handPose = this.poses; this.poses[A.side] = HOLD; c.door.updateWorldMatrix(true, false); h.grip.updateWorldMatrix(true, false); _a.copy(F.a).transformDirection(h.grip.matrixWorld); _b.set(0, 0, 1).transformDirection(c.door.matrixWorld); if (_a.dot(_b) < 0) _b.negate();
    _q.setFromUnitVectors(_a, _b).multiply(h.grip.getWorldQuaternion(_g)); this.grip(c, _p); _p.sub(_v.copy(F.at).applyQuaternion(_q)); _w.copy(h.grip.matrixWorld).invert().multiply(_m.compose(_p, _q, _s.set(1, 1, 1))).decompose(A.pos, A.quat, _s); A.k = Math.min(1, A.k + dt * 11); A.root.position.copy(A.pos).multiplyScalar(A.k); A.root.quaternion.copy(ONE).slerp(A.quat, A.k);
  }

  // ---------------------------------------------------------------- the light on its handle and its window: the only thing that says you can
  hint(T, dt = 0) {
    let G = this.glow; if (!T) { if (G) { G.visible = false; G.T = null; } return; } if (!G) G = this.glow = lights(this.d.g.scene); if (G.T !== T) { G.T = T; G.k = 0; const K = KIND[T.id]; G.matrix.copy(this.at(T)); G.matrixWorldNeedsUpdate = true; this.spots(G, [[K.handle, 0.12, 0.05], [K.win, 0.2, 0.035]]); if (!style) { style = document.createElement('style'); style.textContent = ['BREAK IN', 'PULL!', 'HARDER!'].map(w => `#btn-sit[data-l="${w}"]::before`).join() + "{content:'💪';margin-right:4px}#btn-sit[data-l=\"BREAK IN\"]{letter-spacing:-.2px;font-size:12px}"; document.head.appendChild(style); } }
    G.visible = true; G.k = Math.min(1, G.k + dt * 3); G.material.opacity = G.k * (0.62 + 0.3 * Math.sin(this.t * 4.6)); }
  // (in a headset there's no button to say it: a sign, like the family's cars have. Over its door if you're stood along the side of it, or at whichever end you are)
  tag(T) { let S = this.board; if (!T) { if (S) S.visible = false; return; } if (!S) { S = this.board = sign(['BREAK IN', 'press  A  or  X'], 0.5, 0.17); S.name = 'a sign by it'; S.raycast = () => {}; this.d.g.scene.add(S); } const K = KIND[T.id], M = T.car ? T.car.group.matrixWorld : T.m, h = this.p.head, q = _b.copy(h).applyMatrix4(_inv.copy(M).invert()), side = Math.abs(q.x) >= K.W / 2;
    if (side) _s.set(Math.sign(q.x) * (K.W / 2 + 0.08), K.H + 0.14, K.handle[2]); else if (q.z > 0) _s.set(0, 1.5, K.L / 2 - 0.6); else _s.set(0, K.H + 0.14, 0.25 - K.L / 2); S.position.copy(_s.applyMatrix4(M)); S.rotation.set(0, Math.atan2(h.x - _s.x, h.z - _s.z), 0); S.visible = true; }
  // (rings of light, flat against its side: [where, how big, how far off it])
  spots(G, L) { const P = G.geometry.attributes.position; L.forEach(([at, r, o], i) => { for (let k = 0; k < 4; k++) { const a = k === 1 || k === 2 ? r : -r, b = k > 1 ? r : -r; P.setXYZ(i * 4 + k, at[0] - o + (i ? b * 0.5 : 0), at[1] + b, at[2] + a); } }); P.needsUpdate = true; G.geometry.computeBoundingSphere(); }

  // ---------------------------------------------------------------- sat in it
  sat(c) {
    this.leave(); c.near(0); if (!c.driven) { c.driven = true; c.loot = true; c.sat = 0; this.K.gaps.open(c.T); c.drive((x, z) => this.park.ground(x, z)); c.slack = clamp(this.D.into(c, c.x, c.z, c.ry) + 0.05, EASE, 0.6); } else c.shut(); this.K.alarm.hush(c, 1.6); this.d.stolen(c); window.addEventListener('keydown', this.key); if (!this.xr) this.pill(); }
  unsat() { window.removeEventListener('keydown', this.key); if (this.dom) { this.dom.remove(); this.dom = null; } this.view = null; for (const A of Object.values(this.arms)) A.own = false; if (this.glint) this.glint.removeFromParent(); }
  inside(c, dt, lock) {
    c.sat = (c.sat || 0) + dt; const p = this.p; if (c.slack) { const s = c.slack, k = c.T.keep; c.slack = 0; const n = this.D.into(c, c.x, c.z, c.ry); c.slack = n < 0.02 && Math.hypot(c.x - k.x, c.z - k.z) > 9 ? 0 : clamp(n + 0.05, EASE, s); }      // (a drive's not much wider than a car, and the map of what's solid is only good to half a metre: it can squeeze by what it was parked against till it's out)
    this.stock(c, dt);
    if (c.lidTo > 0 && !c.loot && (c.shutT = (c.shutT ?? (c.gun ? 7 : 2.2)) - dt) <= 0) { c.lidTo = 0; c.shutT = undefined; sfx('hit_plastic', this.lidAt(c, _p), 0.35); }
    // a glint on it, till you've had what's in it
    const show = (c.loot || c.lidTo > 0 && !!c.gun) && !lock && Math.abs(c.v) < 3 && (!c.lidTo || !!c.gun) && (this.xr || !!this.view); let G = this.glint; if (show) { if (!G) { G = this.glint = lights(null, 0.5); G.matrixAutoUpdate = true; } if (G.parent !== c.body) c.body.add(G); const B = c.M.I.lid, open = c.lidTo > 0; if (G.open !== open || G.c !== c) { G.open = open; G.c = c; this.flat(G, open ? c.M.I.box : B, open, c.M.I.boxsize); } G.visible = true; G.material.opacity = open ? 0.92 : 0.4 + 0.25 * Math.sin(this.t * 4.6); } else if (G) G.visible = false;
    if (this.xr) { for (const h of p.hands) { const A = this.arms[h.handedness]; if (A && A.own && !h.sel && !h.sq) A.own = false; } if (c.loot && !this.toldBox && c.sat > 5 && Math.abs(c.v) < 0.5 && !lock) { this.toldBox = true; this.say('There\'s a glove box. Point at it and pull the trigger', 4); } } else this.glance(c, dt, lock); if (this.dom) this.label(c);
  }
  flat(G, at, open, S) { const P = G.geometry.attributes.position; for (let i = 0; i < 8; i++) { const k = i % 4, a = k === 1 || k === 2 ? 1 : -1, b = k > 1 ? 1 : -1, l = i > 3; if (open) P.setXYZ(i, l ? at[0] + a * S[0] * 0.62 : at[0] - 0.03 + a * 0.128, at[1] + (l ? 0.004 : 0.007), at[2] + b * (l ? 0.15 : 0.085)); else P.setXYZ(i, at[0] - (l ? 0 : a * 0.085), at[1] + 0.085 + (l ? 0 : b * 0.085), at[2] - 0.035); } P.needsUpdate = true; G.geometry.computeBoundingSphere(); }
  lidAt(c, out) { const L = c.M.I.lid; return out.set(L[0], L[1] + 0.07, L[2]).applyMatrix4(c.body.matrixWorld); }
  // THERE'S ALWAYS A PISTOL IN THERE, but for when it's the one in your hand: got in the car again, got one out of another car, put yours away, begun again, it's no matter (they never run out, and one's as good as another). It's put in while the lid's shut, so
  // it's there as it opens. If they're not here yet the lid sticks, and comes open by itself the moment they are: it never opens on nothing, with the gun turning up after
  stock(c, dt) {
    const d = this.d, g = d.guns, live = this.live, ok = live && g && g.isReady; if (!ok) { if (c.gun) this.empty(c); if (live && !d.loading && (this.againT = (this.againT || 0) - dt) <= 0) { this.againT = 4; d.load(); } }
    else if (!c.gun && !c.lidTo && c.lidA < 0.02 && (c.loot || g.holding !== 'pistol')) { const m = c.gun = g.model('pistol', true); if (m) { m.root.traverse(q => { q.castShadow = false; }); m.root.position.set(-0.03, 0.022, 0.005); m.root.quaternion.setFromRotationMatrix(_m.makeBasis(_a.set(0, -1, 0), _b.set(0, 0, 1), _n.set(-1, 0, 0))); c.box.add(m.root); } }
    if (c.gun) c.gun.root.visible = c.lidA > 0.001 || c.lidTo > 0;
    if (!c.stuck) return; if (c.gun || !live) { const h = c.stuck.h; c.stuck = null; this.lift(c, h); } else if ((c.stuck.t += dt) > 15) { c.stuck = null; this.say("It's jammed. Give it a minute", 4); } else if ((c.stuck.n -= dt) <= 0) { c.stuck.n = 0.8; c.jog = 1; sfx('hit_plastic', this.lidAt(c, _p), 0.3); if (c.stuck.h) c.stuck.h.pulse(0.3, 30); } }
  get live() { const f = this.d.phase; return f === 'stolen' || f === 'on'; }
  empty(c) { const m = c.gun; c.gun = null; if (m) { m.root.removeFromParent(); m.dispose && m.dispose(); } }
  // the glove box: open it; and if it's open, take what's in there
  box(h = null) { const c = this.inn; if (!c || c.stuck) return; if (!c.lidTo) { if (c.loot && !c.gun && this.live) { c.stuck = { h, t: 0, n: 0 }; return; } this.lift(c, h); return; } if (c.gun) { this.take(c, h); return; } c.lidTo = 0; if (this.view) this.view.done = true; }
  lift(c, h) { if (c.gun) c.gun.root.visible = true; c.lidTo = 1.3; c.shutT = undefined; sfx('hit_plastic', this.lidAt(c, _p), 0.5); sfx('thud', _p, 0.15); if (h) h.pulse(0.5, 40); if (!this.xr) this.view = { t: 0, yaw: null }; }
  // (into whichever hand it was that took it, from where it's lying)
  take(c, h) { const g = this.d.guns, r = c.gun.root, still = Math.abs(c.v) < 2; r.updateWorldMatrix(true, false); r.matrixWorld.decompose(OUT.p, OUT.q, _s); this.empty(c); c.loot = false; c.shutT = undefined; g.give('pistol', h, still ? OUT : null); if (h) h.pulse(0.8, 70); if (this.view) this.view.done = true; }
  // (where a ray meets it: its lid, or once that's down the hole and what's in it)
  hits(c, ray) { const I = c.M.I, B = I.lid, w = I.boxsize[0] / 2; _ray.copy(ray).applyMatrix4(_inv.copy(c.body.matrixWorld).invert()); if (c.lidTo) { _box.min.set(I.box[0] - w, I.box[1] - 0.08, I.box[2] - 0.2); _box.max.set(I.box[0] + w, I.box[1] + I.boxsize[1], I.box[2] + 0.12); } else { _box.min.set(B[0] - w, B[1] - 0.02, B[2] - 0.05); _box.max.set(B[0] + w, B[1] + I.boxsize[1] + 0.02, B[2] + 0.08); } return !!_ray.intersectBox(_box, _v); }
  tapIn(ray) { const c = this.inn; if (!this.hits(c, ray)) return false; this.box(); return true; }
  pressIn(h, k, A) { const c = this.inn, W = this.D.wheel; if (this.D.busy || (W.arms[h.handedness] && W.arms[h.handedness].hold) || this.D.turbo.holds(h)) return false; this.palm(h, _v); const I = c.M.I, near = this.lidAt(c, _p).distanceTo(_v) < 0.17 || (c.lidTo && _p.set(...I.box).applyMatrix4(c.body.matrixWorld).distanceTo(_v) < 0.19); if (!near) { if (k !== 'sel' || Math.abs(c.v) > 1.5 || !h.ctrl) return false; h.ctrl.updateWorldMatrix(true, false); const e = h.ctrl.matrixWorld.elements, R = POINT; R.origin.set(e[12], e[13], e[14]); R.direction.set(-e[8], -e[9], -e[10]).normalize(); if (!this.hits(c, R)) return false; } A.own = true; this.box(h); return true; }
  // on a screen: a look over at it while it's open, if you're stood still and leave the picture alone
  glance(c, dt, lock) { const G = this.view, p = this.p; if (!G || lock) return; if (G.yaw === null) { G.y0 = p.flatYaw; G.p0 = p.flatPitch; G.yaw = p.flatYaw; G.pitch = p.flatPitch; } if (Math.abs(p.flatYaw - G.yaw) > 0.02 || Math.abs(p.flatPitch - G.pitch) > 0.02) { this.view = null; return; } G.t += dt; if (Math.abs(c.v) > 2.5) G.done = true; const I = c.M.I; _v.set(...I.box).sub(_p.set(...c.C.eye)); const ty = G.done ? G.y0 : Math.atan2(_v.x, _v.z) * 0.94, tp = G.done ? G.p0 : Math.atan2(_v.y, Math.hypot(_v.x, _v.z)) * 0.94, k = 1 - Math.exp(-7 * dt);
    p.flatYaw = G.yaw += (ty - G.yaw) * k; p.flatPitch = G.pitch += (tp - G.pitch) * k; if (G.done && Math.abs(G.yaw - G.y0) < 0.01) { p.flatYaw = G.y0; p.flatPitch = G.p0; this.view = null; } }
  pill() { if (this.dom) return; const d = this.dom = document.createElement('button'); d.type = 'button'; d.id = 'glovebox'; d.innerHTML = `<style>#glovebox{position:fixed;z-index:6;left:max(12px,env(safe-area-inset-left));top:54.2vh;width:78px;min-height:52px;padding:7px 4px 6px;border-radius:16px;background:linear-gradient(135deg,#2c3037,#14161a);border:2px solid #ffd84a;box-shadow:0 6px 18px rgba(0,0,0,.45);color:#fff;font:900 13px/1.12 var(--fh);text-align:center;-webkit-user-select:none;user-select:none;touch-action:none;cursor:pointer}#glovebox[hidden]{display:none}#glovebox small{display:block;font:700 11px/1 var(--fh);opacity:.8;margin-top:4px}@media (max-height:612px){#glovebox{top:max(70px,calc(env(safe-area-inset-top) + 62px));width:100px;min-height:44px}#glovebox small{display:none}}@media (orientation:landscape) and (max-height:500px){body:not(.keys) #glovebox{right:auto;left:calc(max(24px,env(safe-area-inset-left)) + 15px);top:auto;bottom:calc(max(28px,env(safe-area-inset-bottom)) + 140px)}}</style><span></span>${matchMedia('(pointer: coarse)').matches ? '' : '<small>press V</small>'}`; this.dom.word = d.querySelector('span'); d.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!this.p.menuLock) this.box(); }); d.addEventListener('click', (e) => e.preventDefault()); document.body.appendChild(d); }
  label(c) { const d = this.dom, w = c.stuck ? '…' : c.lidTo > 0 ? (c.gun ? 'TAKE IT' : '') : c.loot ? 'GLOVE BOX' : ''; if (d.was === w) return; d.was = w; d.hidden = !w; d.word.textContent = w; }

  // ---------------------------------------------------------------- all of it put back: every car parked where it was, whole
  stop() {
    this.gen++; const D = this.D, K = this.K; this.unsat(); this.inn = null; this.letGo(true); if (D && D.now && D.now.stolen) D.quit(); this.leave(); if (this.spare) this.unready(this.spare); while (this.cars.length) this.back(this.cars[this.cars.length - 1]); if (K) { K.shards.stop(); K.tossed.stop(); K.alarm.stop(); K.gaps.stop(); } this.said = 0; this.saidT = -99; this.toldBox = false; }
  dispose() { this.stop(); this.dead = true; const K = this.K; if (K) { K.gaps.dispose(); K.shards.dispose(); K.C.letGo(); } if (this.board) { const S = this.board; S.removeFromParent(); S.geometry.dispose(); S.material.map.dispose(); S.material.dispose(); this.board = null; } this.D.other = false; for (const G of [this.glow, this.glint]) if (G) { G.removeFromParent(); G.geometry.dispose(); G.material.dispose(); } this.glow = this.glint = this.K = this.near = null; if (style) { style.remove(); style = null; } }
}
const POINT = new THREE.Ray(), OUT = { p: V(), q: new THREE.Quaternion() }, wait = () => new Promise(r => setTimeout(r, 8)); let style = null, RING = null;
// two rings of gold light on one drawing (or a ring, and a pool of light: the glove box's lamp)
function lights(scene, u = 0) {
  if (!RING) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); { const l = g.createRadialGradient(192, 64, 2, 192, 64, 62); l.addColorStop(0, 'rgba(255,230,184,0.95)'); l.addColorStop(0.5, 'rgba(255,214,150,0.5)'); l.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = l; g.fillRect(129, 0, 127, 128); } g.translate(64, 64); const f = g.createRadialGradient(0, 0, 8, 0, 0, 63); f.addColorStop(0, 'rgba(255,214,90,0.34)'); f.addColorStop(0.55, 'rgba(255,206,70,0.16)'); f.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = f; g.fillRect(-64, -64, 128, 128); for (const [w, a] of [[13, 0.22], [8, 0.4], [4, 1]]) { g.strokeStyle = `rgba(255,${w < 5 ? 236 : 208},${w < 5 ? 150 : 70},${a})`; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); } RING = new THREE.CanvasTexture(c); RING.colorSpace = THREE.SRGBColorSpace; RING.userData.keep = true; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0.5, 0, 0.5, 1, 0, 1, u, 0, u + 0.5, 0, u + 0.5, 1, u, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: RING, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.name = 'a light on it'; m.renderOrder = 7; m.matrixAutoUpdate = false; m.visible = false; m.raycast = () => {}; if (scene) scene.add(m); return m;
}
