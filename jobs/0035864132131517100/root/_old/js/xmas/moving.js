// THINGS WITH MOVING PARTS, in both houses, their gardens and streets: a toilet's lid and its flush, the loo roll, a letterbox's flap, the bin's lid, Grandad's chair, the curtains,
// the washing turning over in the machine, a clock with a pendulum... Touch one (your hand in a headset, a tap or a click on a screen) and it does what it does: it's got some weight,
// it bounces as it stops, it makes its own noise.
//
// What there is and how each one goes: moving_parts.js. Most are part of the room already and only come out of it while they're moving (moving_cut.js); the few that are new
// are one small shape between them (moving_bits.js). Whatever's still isn't looked at, and nothing's asked more than four times a second what's near you.
//   new Moving(game, { renderer, camera, touch, loose })   .update(dt)   .dispose()   .all: every one there is
//   for the hands (reach.js), as with the taps: .offer(...) .can(...) .take(h, P, near) .hold(h, dt, off) .light(P) .unlit()
import * as THREE from 'three';
import { matrixOf } from '../levels/stand.js';
import { snd, loop } from './details_sound.js';
import './moving_sound.js';
import { cutting, cutRun } from './moving_cut.js';
import { PARTS, extras } from './moving_parts.js';

const V = () => new THREE.Vector3(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _ray = new THREE.Ray(), _box = new THREE.Box3(), _hit = V(), REACH = 3.1, NEAR = 0.2;
// how: what sort of thing it is, and what you've to say about it
//   lid    two ways to be, and its own weight takes it to one of them (down: which, 0 as it was built or 1): a toilet's lid, a bin's, a breadbin's
//   turn   two ways to be, and it stays where it's put: a mirror you can flip, a knob
//   flap   on a spring or its own weight: it goes, and comes back with a clack: a letterbox, a door handle
//   press  a button: in, and out again
//   swing  hung up (or on a stalk, stiff): it swings about and settles
//   spin   round and round, slower and slower
//   pull   drawn out and back: curtains, a roll of paper
const HOW = {
  lid(P, dt) { const T = P.T, dn = T.down || 0; if (P.held) return P.follow(dt);
    if (P.to === dn) { const s = dn ? 1 : -1, off = dn ? P.u : 1 - P.u; P.v += s * (T.heavy || 9) * (0.22 + Math.max(0, off)) * dt; P.u += P.v * dt; if (dn ? P.u < 0 : P.u > 1) { P.u = 1 - dn; P.v *= -0.2; }      // (flung right back: it goes no further than it goes)
      if (dn ? P.u >= 1 : P.u <= 0) { const k = Math.abs(P.v); P.u = dn; P.v = -P.v * (T.bounce ?? 0.28); if (k > 0.35) P.me.say(P, T.shut || 'lidShut', Math.min(1, 0.2 + k * 0.2)); if (k < 0.4) { P.v = 0; return true; } } }
    else { const up = 1 - dn; P.v += ((up - P.u) * 70 - P.v * 12) * dt; P.u += P.v * dt; if (up ? P.u >= 1 : P.u <= 0) { const k = Math.abs(P.v); P.u = up; P.v *= -0.25; if (k > 0.3) P.me.say(P, T.back || 'knock', Math.min(0.6, k * 0.2)); if (k < 0.3) { P.v = 0; return true; } } else if (Math.abs(P.u - up) < 0.002 && Math.abs(P.v) < 0.02) { P.u = up; P.v = 0; return true; } }
    return false; },
  turn(P, dt) { if (P.held) return P.follow(dt); const w = P.T.w || 13; P.v += ((P.to - P.u) * w * w - P.v * 2 * w * (P.T.z ?? 0.55)) * dt; P.u += P.v * dt; if (Math.abs(P.to - P.u) < 0.002 && Math.abs(P.v) < 0.03) { P.u = P.to; P.v = 0; return true; } return false; },
  flap(P, dt) { if (P.held) return P.follow(dt); const w = P.T.w || 16; P.v += (-P.u * w * w - P.v * 2 * w * 0.12) * dt; P.u += P.v * dt; if (P.u <= 0) { const k = Math.abs(P.v); P.u = 0; P.v = k * (P.T.bounce ?? 0.3); if (k > 0.6) P.me.say(P, P.T.shut || 'flapShut', Math.min(1, k * 0.09)); if (k < 0.7) { P.v = 0; return true; } } else if (P.u > 1) { P.u = 1; P.v *= -0.2; } return false; },
  press(P, dt) { if (P.held) { P.u += (1 - P.u) * Math.min(1, dt * 30); return false; } if (P.dn > 0) { P.dn -= dt; P.u += (1 - P.u) * Math.min(1, dt * 34); return false; } P.u -= P.u * Math.min(1, dt * 18); if (P.u < 0.02) { P.u = 0; return true; } return false; },
  swing(P, dt) { if (P.held) { const k = Math.min(1, dt * 20); const x = P.x, y = P.y; P.x += (P.hx - P.x) * k; P.y += (P.hy - P.y) * k; P.vx = (P.x - x) / dt; P.vy = (P.y - y) / dt; return false; }
    const T = P.T, w = T.w || 6, w2 = w * w, f = 2 * (T.z || 0.05) * w; P.vx += (-w2 * P.x - f * P.vx) * dt; P.vy += (-w2 * P.y - f * P.vy) * dt; P.x += P.vx * dt; P.y += P.vy * dt; if (T.wall && P.x < 0) { P.x = 0; const k = Math.abs(P.vx); P.vx = k * 0.3; if (k > 0.9 && T.knock) P.me.say(P, T.knock, Math.min(0.6, k * 0.12)); }
    const L = Math.hypot(P.x, P.y), top = T.max || 0.4; if (L > top) { P.x *= top / L; P.y *= top / L; P.vx *= 0.6; P.vy *= 0.6; } if (L < 0.003 && Math.abs(P.vx) + Math.abs(P.vy) < 0.02) { P.x = P.y = P.vx = P.vy = 0; return true; } return false; },
  spin(P, dt) { if (P.run) return P.run(dt); const was = P.a; if (!P.held) P.v -= P.v * Math.min(1, (P.T.drag || 0.9) * dt) + Math.sign(P.v) * Math.min(Math.abs(P.v), (P.T.rub || 0.35) * dt); P.a += P.v * dt; const n = P.T.ticks; if (n && Math.floor(P.a / TAU * n) !== Math.floor(was / TAU * n)) P.me.say(P, P.T.tick || 'wheelTick', Math.min(0.5, 0.08 + Math.abs(P.v) * 0.04), 0.03); if (!P.held && Math.abs(P.v) < 0.015) { P.v = 0; return true; } return false; },
  pull(P, dt) { if (P.held) return P.follow(dt); const s = P.T.speed || 1.8, d = P.to - P.u; P.v += (Math.sign(d) * s - P.v) * Math.min(1, dt * 9); P.u += P.v * dt; if (d * (P.to - P.u) <= 0 || Math.abs(P.to - P.u) < 0.002) { P.u = P.to; P.v = 0; if (P.T.stop) P.me.say(P, P.T.stop, 0.4); return true; } return false; },
};

// ---------------------------------------------------------------- one of them
class Part {
  constructor(me, s, T, M) {
    this.me = me; this.by = me; this.s = s; this.T = T; this.M = M; this.Mi = M.clone().invert(); this.Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(M)); const at = (p) => V().fromArray(p).applyMatrix4(M);
    this.at = at(T.at); this.axis = T.axis ? V().fromArray(T.axis).normalize().applyQuaternion(this.Q) : null; this.box = T.box.length && typeof T.box[0] === 'number' ? [T.box] : T.box; const B = this.lo = new THREE.Box3(); for (const b of this.box) B.expandByPoint(_a.set(b[0], b[1], b[2])).expandByPoint(_a.set(b[3], b[4], b[5])); if (T.touch) B.set(_a.fromArray(T.touch).clone(), _b.fromArray(T.touch, 3).clone());
    this.big = B.getSize(_a).length() > 0.45; this.mid = at(B.getCenter(_a).toArray()); this.tip = (T.tip ? at(T.tip) : this.mid.clone()).sub(this.at); this.w = V().copy(this.at).add(this.tip); this.len = T.len || 0.06; this.u = 0; this.v = 0; this.to = 0; this.tu = 0; this.x = this.y = this.vx = this.vy = this.hx = this.hy = 0; this.a = 0; this.q = new THREE.Quaternion(); this.d = T.dir || T.yank ? V() : null; this.cut = undefined; this.lit = 0; this.held = 0; this.dn = 0; this.said = -9; this.sound = null; this.bit = null; }
  // it's in a hand: it goes where the hand's taken it
  follow(dt) { const was = this.u; this.u += (this.tu - this.u) * Math.min(1, dt * 26); this.v = clamp((this.u - was) / Math.max(dt, 0.004), -6, 6); return false; }
  // where it is now: its turn, or its shift
  pose() {
    const T = this.T, C = this.cut; let home = false;
    if (T.how === 'swing') { const L = Math.hypot(this.x, this.y); home = L < 1e-5; if (home) this.q.identity(); else if (this.axis) this.q.setFromAxisAngle(this.axis, this.x); else { const k = T.stalk ? -1 : 1; this.q.setFromAxisAngle(_a.set(-this.y / L * k, 0, this.x / L * k), L); } }
    else if (T.how === 'spin') { const r = ((this.a % TAU) + TAU) % TAU; home = !this.v && !this.held && r < 1e-4; this.q.setFromAxisAngle(this.axis, r); }
    else if (T.how === 'press') { home = this.u < 0.01; this.d.fromArray(T.dir).applyQuaternion(this.Q).multiplyScalar(this.u); }
    else if (T.how === 'pull') { home = Math.abs(this.u) < 0.002; if (C && !home) { const f = T.draw(this, this.u); _m.copy(this.Mi).multiply(_t.makeTranslation(this.at.x, this.at.y, this.at.z)); _n.copy(_m).invert(); C.stretch((v) => f(v.applyMatrix4(_m)).applyMatrix4(_n)); } }
    else { home = Math.abs(this.u) < 1e-4; this.q.setFromAxisAngle(this.axis, this.u * T.max); }
    if (this.bit) this.bit(this, home); else if (C) { if (T.how !== 'pull') C.put(this.q, this.d); C.out(!home); }
    const G = T.grab && T.grab(this.u, this); if (G) this.w.fromArray(G).applyMatrix4(this.M); else { this.w.copy(this.tip).applyQuaternion(this.q).add(this.at); if (this.d) this.w.add(this.d); } this.home = home; }
}
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _t = new THREE.Matrix4();

export class Moving {
  constructor(g, o = {}) {
    this.g = g; this.o = o; this.room = g.room; this.t = 0; this.all = []; this.near = []; this.going = new Set(); this.nearT = 0; this.dead = false; this.finding = null; this.hands = [0, 1].map(() => ({ p: V(), v: V(), ok: false })); this.told = new Set(); this.idle = []; this.bits = []; this.jobs = []; this.waits = [];
    const SC = this.room.scale || 1; for (const s of this.room.stood || []) for (const T of PARTS[s.id] || []) try { this.add(s, T, matrixOf(s, SC, new THREE.Matrix4())); } catch (e) { console.warn('moving', s.id, e); }
    try { extras(this); } catch (e) { console.warn('moving things', e); }
    const base = this.base = this.room.doorTap, me = this; this.mine = function (ray, max = 3) { return (!me.dead && me.tap(ray, max)) || (base ? base.call(this, ray, max) : false); }; this.room.doorTap = this.mine; }
  add(s, T, M) { const P = new Part(this, s, T, M); this.all.push(P); if (T.first) T.first(P, this); if (T.idle) this.idle.push(P); return P; }
  // (one said over and over is said once)
  say(P, name, vol = 1, gap = 0.08) { if (!name || this.t - P.said < gap) return; P.said = this.t; snd(name, P.w, vol); }
  // its own few triangles, found the first time they're wanted
  // (all at once, if you've touched it before it's been found: usually it's been got ready while you walked up)
  find(P) { if (P.cut !== undefined) return P.cut; const w = this.look(P); this.seek(w, Infinity); return P.cut; }
  look(P) { if (this.finding && this.finding.P === P) return this.finding; const R = this.g.player.reach, m = P.s.moves; return { P, w: P.bit || !(P.s.run || (m && m.mesh && m.mesh.geometry)) ? null : P.s.run ? (function* (g) { return cutRun(P.s.still, P.s.run, P.at, g.scene, R && R.paint); })(this.g) : cutting(m.mesh, m.from, m.from + m.n, P.Mi, P.box, P.at, this.g.scene, R && R.paint, P.T.slice) }; }
  seek(F, ms) { const P = F.P, t = performance.now(); try { if (!F.w) P.cut = null; else for (;;) { const r = F.w.next(); if (r.done) { P.cut = r.value; if (!P.cut) console.warn('moving: nothing there', P.s.id, P.T.name); break; } if (performance.now() - t > ms) return; } } catch (e) { P.cut = null; console.warn('moving', P.s.id, e); } if (this.finding === F) this.finding = null; }
  go(P) { this.find(P); this.going.add(P); }

  // ---------------------------------------------------------------- touched
  // from: which way it's been pushed (the world), if it's something that swings
  press(P, from = null, k = 1) {
    const T = P.T; if (T.can && !T.can(P, this)) return; this.go(P);
    if (T.how === 'lid' || T.how === 'turn' || T.how === 'pull') { P.to = P.to > 0.5 ? 0 : 1; if (T.steps) P.to = 1; this.say(P, P.to !== (T.down || 0) || T.how !== 'lid' ? T.open || 'hinge' : T.close || 'hinge', 0.5); }
    else if (T.how === 'flap') { P.v = Math.max(P.v, (T.go || 14) * k); this.say(P, T.open || 'hinge', 0.4); }
    else if (T.how === 'press') { P.dn = 0.12; this.say(P, T.open || 'click', 0.6); }
    else if (T.how === 'spin') { P.v += (T.go || 7) * k * (P.v < -0.5 ? -1 : 1); P.v = clamp(P.v, -(T.top || 16), T.top || 16); this.say(P, T.open, 0.5); }
    else if (T.how === 'swing') { this.push(P, from, k); this.say(P, T.open || 'rattle', 0.5); if (T.yank) { let t = 0; this.busy(P, (dt) => { t += dt; P.d.y = t < 0.24 ? -0.03 * Math.sin(Math.PI * t / 0.24) : 0; this.going.add(P); return t >= 0.24; }); } }
    if (T.does) T.does(P, this); }
  push(P, from, k = 1) { const T = P.T, g = (T.go || 1.6) * k; if (P.axis) { P.vx += T.wall ? g : from && _c.crossVectors(P.axis, _d.set(0, T.stalk ? 1 : -1, 0)).dot(from) < 0 ? -g : g; return; } if (!from) from = _d.subVectors(P.at, this.g.player.head); _c.copy(from).setY(0); if (_c.lengthSq() < 1e-6) _c.set(1, 0, 0); _c.normalize(); P.vx += _c.x * g; P.vy += _c.z * g; }
  // on a screen: the nearest one the finger's on
  tap(ray, max) {
    let best = null, bd = Math.min(max, REACH); for (const P of this.near) { if (P.T.live && !P.T.live(P, this)) continue; const d = this.hit(P, ray, 0.012); if (d < bd) { bd = d; best = P; } }
    if (!best) return false; const L = this.o.loose && this.o.loose(); if (L && L.rayHit) { const h = L.rayHit(ray, bd); if (h && h.d < bd - 0.02) return false; }
    const can = this.g.player.canReach; if (can && !this.can(best, (p) => can(p))) return false; this.press(best, ray.direction); return true; }
  // how far along a line it is (its box, wherever it's got to), or 1e9
  hit(P, ray, more) {
    const s = P.s, B = _box.copy(P.lo); if (P.T.grow) P.T.grow(P, B); _ray.copy(ray); if (!P.home && P.T.how !== 'pull' && P.u + Math.abs(P.x) + Math.abs(P.a) > 0) { _q.copy(P.q).invert(); _ray.origin.sub(P.at).applyQuaternion(_q).add(P.at); _ray.direction.applyQuaternion(_q); }
    _ray.applyMatrix4(P.Mi); const al = _a.subVectors(P.w, ray.origin).dot(ray.direction); if (al < -0.4) return 1e9; B.expandByScalar(more + Math.max(0, al) * 0.009); const h = B.containsPoint(_ray.origin) ? _hit.copy(_ray.origin) : _ray.intersectBox(B, _hit); return h ? h.distanceTo(_ray.origin) : 1e9; }
  can(P, ok) { return ok(P.w) || ok(P.mid) || ok(_e.copy(P.w).setY(P.w.y + 0.14)) || (P.T.wallside && ok(_e.copy(P.w).addScaledVector(_d.set(0, 0, 1).applyQuaternion(P.Q), 0.12))); }

  // ---------------------------------------------------------------- hands, in a headset (reach.js asks)
  offer(R, h, ptr, o, d, wall, was) {
    const near0 = this.near, hx = h.pos.x, hy = h.pos.y, hz = h.pos.z; for (let i = 0; i < near0.length; i++) { const P = near0[i]; if (P.T.live && !P.T.live(P, this)) continue; const gx = P.w.x - hx, gy = P.w.y - hy, gz = P.w.z - hz; let gap = Math.sqrt(gx * gx + gy * gy + gz * gz); if (P.T.how === 'pull' && P.big && gap < 1.6) { const B = _box.copy(P.lo); if (P.T.grow) P.T.grow(P, B); gap = Math.max(0.04, B.distanceToPoint(_e.copy(h.pos).applyMatrix4(P.Mi))); } let c = 1e9, near = false; if (gap < NEAR)      // (a curtain: anywhere on it)
        { c = gap / NEAR * 0.5; near = true; }
      if (ptr) { _ray2.origin.copy(o); _ray2.direction.copy(d); const t = this.hit(P, _ray2, 0.01); if (t < (P.big ? 1.9 : 2.7) && t < wall + 0.05) c = Math.min(c, (P.big ? 0.62 : 0.22) + t * 0.06); }
      if (c > 1e8) continue; if (P === was) c -= 0.12; R.put('tap', P, P, c, gap, near); } }
  take(h, P, near) {
    h.pulse(0.6, 40); if (P.T.can && !P.T.can(P, this)) return; const T = P.T; if (!near || T.how === 'press' || T.click) { this.press(P, _d.set(0, 0, -1).applyQuaternion(h.quat)); return; }
    this.go(P); P.held++; P.tu = P.u; h.door = { tap: true, H: P, t: 0, p0: h.pos.clone(), q0: h.quat.clone(), last: h.pos.clone(), u0: P.u, x0: P.x, y0: P.y, a0: P.a, far: 0, was: P.u, to: P.to }; if (T.how === 'spin') P.v = 0; }
  hold(h, dt, off) {
    const o = h.door, P = o.H, T = P.T; o.t += dt; _a.subVectors(h.pos, o.p0); o.far = Math.max(o.far, _a.length()); this.going.add(P);
    if (T.how === 'spin') { _b.subVectors(o.last, P.at); _c.subVectors(h.pos, P.at); for (const v of [_b, _c]) v.addScaledVector(P.axis, -v.dot(P.axis)); if (_b.lengthSq() > 1e-4 && _c.lengthSq() > 1e-4) { const a = Math.atan2(_d.crossVectors(_b, _c).dot(P.axis), _b.dot(_c)); P.v += (a / Math.max(dt, 0.004) - P.v) * Math.min(1, dt * 24); } }
    else if (T.how === 'swing') { const L = Math.max(0.1, P.tip.length()); if (P.axis) { _d.crossVectors(P.axis, P.tip).normalize(); P.hx = clamp(o.x0 + _a.dot(_d) / L, T.wall ? 0 : -(T.max || 0.4), T.max || 0.4); } else { const s = T.stalk ? 1 : 1; P.hx = clamp(o.x0 + _a.x / L * s, -(T.max || 0.4), T.max || 0.4); P.hy = clamp(o.y0 + _a.z / L * s, -(T.max || 0.4), T.max || 0.4); } }
    // (a cord: pulled down, not only swung about)
    if (T.yank) { const dn = clamp(-_a.y, 0, 0.2); P.d.y = -Math.min(0.03, dn); if (dn > T.yank && !o.down) { o.down = o.yanked = true; h.pulse(0.6, 35); this.say(P, T.open, 0.5); T.does(P, this); } else if (dn < T.yank * 0.4) o.down = false; }
    if (T.how === 'pull') { P.tu = clamp(o.u0 + _a.dot(T.along(P, _d)), 0, 1); }
    // (a lid, a flap, a mirror: how far round its hinge your hand's taken the bit you've got hold of; a letterbox or a door's handle gives whichever way you tug it)
    else if (T.how !== 'swing' && T.how !== 'spin') { _b.copy(P.tip).applyQuaternion(_q.setFromAxisAngle(P.axis, o.u0 * T.max)); _b.addScaledVector(P.axis, -_b.dot(P.axis)); _c.copy(_b).add(_a); _c.addScaledVector(P.axis, -_c.dot(P.axis)); let an = Math.atan2(_d.crossVectors(_b, _c).dot(P.axis), _b.dot(_c)) * Math.sign(T.max); if (an < -2) an += TAU; let du = an / Math.abs(T.max); if (T.how === 'flap') du = Math.max(du, _a.length() * 0.8 / Math.max(0.03, P.tip.length() * Math.abs(T.max))); if (T.twist) { _q.copy(h.quat).multiply(_q2.copy(o.q0).invert()); let tw = 2 * Math.atan2(_q.x * P.axis.x + _q.y * P.axis.y + _q.z * P.axis.z, _q.w); if (tw > Math.PI) tw -= TAU; else if (tw < -Math.PI) tw += TAU; const k = tw / T.max; if (Math.abs(k) > Math.abs(du)) du = k; } P.tu = clamp(o.u0 + du, 0, 1); }
    if (T.how !== 'swing' && T.how !== 'spin' && Math.abs(P.tu - o.was) > 0.16) { o.was = P.tu; h.pulse(0.2, 12); if (T.drawn) this.say(P, T.drawn, 0.3, 0.12); } o.last.copy(h.pos);
    if (h.grabbing && h.tracked && !off && h.pos.distanceTo(P.w) < (T.far || 0.6)) return;
    // let go: a press if it hardly moved, or its own weight has it
    h.door = null; P.held = Math.max(0, P.held - 1); h.pulse(0.3, 25); const quick = o.far < 0.03 || (o.t < 0.25 && o.far < 0.05); if (T.yank) P.d.y = 0; if (quick && !o.yanked) { P.to = o.to; this.press(P, _d.set(0, 0, -1).applyQuaternion(h.quat)); return; }
    if (T.how === 'lid') { const dn = T.down || 0, b = T.balance ?? 0.85, f = dn ? 1 - P.u : P.u; P.to = f > b ? 1 - dn : dn; } else if (T.how === 'turn') P.to = P.u > 0.5 ? 1 : 0; else if (T.how === 'pull') P.to = P.u; if (T.does && T.how !== 'swing') T.does(P, this); }
  unlit() { for (const P of this.shone || NONE) { P.lit = 0; if (P.cut) P.cut.light(false); } if (this.shone) this.shone.length = 0; }
  // (a big thing only has the soft glow where you'd take hold of it: a whole curtain lit up would be daft)
  light(P) { if (P.lit || P.big) return; P.lit = 1; (this.shone || (this.shone = [])).push(P); const C = this.find(P); if (C) C.light(true); }

  // ---------------------------------------------------------------- a picture's worth
  update(dt) {
    if (dt <= 0) return; dt = Math.min(dt, 0.05); this.t += dt; if ((this.nearT -= dt) <= 0) { this.nearT = 0.25; this.around(); } if (this.near.length && this.g.renderer.xr.isPresenting) this.brush(dt); if (this.finding) this.seek(this.finding, 0.4); for (const b of this.bits) b.tick(dt, this); if (this.jobs.length) this.jobs = this.jobs.filter(j => !j.f(dt)); for (let i = this.waits.length - 1; i >= 0; i--) { const w = this.waits[i]; if (w && w.t <= this.t) { this.waits.splice(i, 1); w.f(); } }
    for (const P of this.going) { const n = Math.ceil(dt / 0.013), s = dt / n, f = HOW[P.T.how]; let done = false; for (let i = 0; i < n && !done; i++) done = f(P, s); if (P.T.also) P.T.also(P, this, dt); P.pose(); if (done && !P.held) { this.going.delete(P); if (P.cut && !P.home) P.cut.park(); } } }
  around() { const H = this.g.player.head, L = this.near; L.length = 0; for (const P of this.all) { const x = P.at.x - H.x, z = P.at.z - H.z, y = P.at.y - H.y; if (x * x + z * z < 12 && y * y < 7) L.push(P); }
    for (const P of this.idle) { const x = P.at.x - H.x, z = P.at.z - H.z, d = x * x + z * z; if (d < (P.T.idles || 5) ** 2) P.T.idle(P, this, Math.sqrt(d)); }
    // (a headset lights up what you're reaching for: found one at a time, before you get to it)
    if (this.g.renderer.xr.isPresenting) if (!this.finding) for (const P of L) if (P.cut === undefined && !P.bit) { this.finding = this.look(P); break; } }
  // a hand going past: what hangs is carried along with it, a wheel's sent round
  brush(dt) {
    const H = this.g.player.hands; for (let i = 0; i < 2; i++) { const h = H[i], q = this.hands[i]; if (!h || !h.tracked) { q.ok = false; continue; } if (q.ok) q.v.subVectors(h.pos, q.p).divideScalar(Math.max(0.004, dt)).clampLength(0, 4); else q.v.set(0, 0, 0); q.p.copy(h.pos); q.ok = true; const sp = q.v.length(); if (sp < 0.3 || h.door || h.held) continue;
      for (const P of this.near) { const T = P.T; if (!(T.how === 'swing' || T.how === 'spin') || T.shy || P.held || P.run) continue; const R = P.lo; _b.copy(h.pos); if (!P.home && T.how === 'swing') _b.sub(P.at).applyQuaternion(_q.copy(P.q).invert()).add(P.at); _b.applyMatrix4(P.Mi); if (_b.x < R.min.x - 0.045 || _b.x > R.max.x + 0.045 || _b.y < R.min.y - 0.045 || _b.y > R.max.y + 0.045 || _b.z < R.min.z - 0.045 || _b.z > R.max.z + 0.045) continue;
        const k = Math.min(1, dt * 20) * (T.give || 1), still = !this.going.has(P); if (T.how === 'spin') { _c.subVectors(h.pos, P.at); const w = _d.crossVectors(_c, q.v).dot(P.axis) / Math.max(0.01, _c.lengthSq() - _c.dot(P.axis) ** 2); P.v += (clamp(w, -(T.top || 16), T.top || 16) - P.v) * k; } else { const L = Math.max(0.12, P.tip.length()); if (P.axis) { _d.crossVectors(P.axis, P.tip).normalize(); P.vx += (q.v.dot(_d) / L - P.vx) * k; } else { P.vx += (q.v.x / L - P.vx) * k; P.vy += (q.v.z / L - P.vy) * k; } }
        this.go(P); if (still) { h.pulse(0.2, 25); this.say(P, T.open || 'rattle', Math.min(0.6, sp * 0.25)); } } } }
  // something that goes on for a bit (f(dt) says when it's done), and something for later
  busy(P, f) { this.jobs = this.jobs.filter(j => j.P !== P); this.jobs.push({ P, f }); }
  after(secs, f) { this.waits.push({ t: this.t + secs, f }); }
  // a sound that goes on, from one of them (vol 0: done with)
  hum(P, kind, vol) { if (!P.sound) { if (!vol) return; P.sound = loop(kind); } P.sound.set(vol, P.at); if (!vol) { P.sound.end(); P.sound = null; } }

  dispose() {
    this.dead = true; if (this.room.doorTap === this.mine) this.room.doorTap = this.base; for (const h of this.g.player.hands || []) if (h.door && h.door.H && h.door.H.by === this) h.door = null;
    for (const P of this.all) { if (P.sound) P.sound.end(); if (P.cut) P.cut.dispose(); if (P.end) P.end(); } for (const b of this.bits) b.dispose(); this.all.length = this.near.length = this.idle.length = this.bits.length = this.jobs.length = this.waits.length = 0; this.going.clear(); if (this.shone) this.shone.length = 0; }
}
const NONE = [], _ray2 = new THREE.Ray();
