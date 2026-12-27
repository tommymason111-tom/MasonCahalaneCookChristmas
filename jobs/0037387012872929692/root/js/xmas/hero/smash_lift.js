// PICKING A CAR UP (smash.js: lift, drop, throw). Any car that's parked: the family's, and the neighbours'. Up over his head, spun on a finger, shaken, put down again as gently as you like, or thrown.
//
//   L = new Lift(S)      S: Smash
//   L.grab(hand) -> what he's got hold of, or null       L.let(hand, v)     let go of it: put down, or thrown at v (m/s)       L.spin(k)     round it goes
//   L.update(dt)         L.back()     every one of them where it was, as good as new, this instant
//
// How it goes along the ground, what it runs into and what it knocks over are crash.js's: it's knocked, like any other car (drift), with how high up it is written on it (up) so it goes over what's low. This is only up, over and down again.
// NOBODY'S HURT. Nobody's ever in one that can be picked up. Anybody it's coming down near is off out of the way first, and it never comes to rest on anybody, or on you.
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { noise } from '../crash_fx.js';
import { Props } from './smash_props.js';
// what's switched on (props: lamp posts, bins and tubs, at Sandy Bay only: at Tewkes Road they've not been seen to work; soon: cars got ready as he walks up)
export const ON = { props: true, soon: true, stomp: true };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
const _p = V(), _c = V(), _v = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), X = V(1, 0, 0), Z = V(0, 0, 1), FAST = 13, LATER = [22, 90];      // (LATER: seconds till it's back where it was, if you're not looking and if you are)

// over and over, seen from the end of it: a shape with six corners (its tyres, its waist, its roof) that's thrown up, turns, and lands on whichever comes first. (As a rocket does it to one: dream/guns_cars.js)
class Roll {
  constructor(o) { const C = o.C, w = C.W / 2, H = C.H || 1.5; this.P = [[-w * 0.92, 0], [w * 0.92, 0], [-w, H * 0.62], [w, H * 0.62], [-w * 0.7, H], [w * 0.7, H]]; this.cy = H * 0.4; this.L = C.L * 0.44; this.y = this.cy; this.vy = this.a = this.w = this.u = this.p = this.pw = 0; this.t = this.rest = 0; this.still = true; this.K = [o.body, o.wheels, o.farM].filter(Boolean).map(q => ({ q, p: q.position.clone(), r: q.quaternion.clone() })); }
  get up() { return Math.max(0, this.y - this.cy); }
  go(vy, w, u) { this.vy = vy; this.w = clamp(w, -7, 7); this.u = u; this.pw = -this.p * 2; this.t = this.rest = 0; this.still = false; this.down = false; }
  // -> how hard, the moment it first comes down (0: it hasn't)
  update(dt) { if (this.still) return 0; let hit = 0; const n = Math.min(5, Math.ceil(dt / 0.011)), d = dt / n; for (let i = 0; i < n && !this.still; i++) { const v = -this.vy; if (this.step(d) && !this.down) { this.down = true; hit = Math.max(0.5, v); } } return hit; }
  step(d) { const k2 = 0.5; this.t += d; this.vy -= 9.8 * d; this.y += this.vy * d; this.a += this.w * d; this.p = clamp(this.p + this.pw * d, -0.5, 0.5); const s = Math.sin(this.a), c = Math.cos(this.a), end = this.L * Math.abs(Math.sin(this.p)) * 0.8; let deep = 0, on = 0, by = 0;
    for (const [px, py] of this.P) { const x = px * c - (py - this.cy) * s, y = px * s + (py - this.cy) * c, h = this.y + y - end; if (h < 0.04) by++; if (h > 0) continue; on++; if (-h > deep) deep = -h; const vn = this.vy + this.w * x; if (vn >= 0) continue; const j = -(1 + (vn < -1.3 ? 0.2 : 0)) * vn / (1 + x * x / k2) * 0.62, f = clamp(-(this.u - this.w * y) / (1 + y * y / k2) * 0.5, -0.5 * j, 0.5 * j); this.vy += j; this.u += f; this.w += (x * j - y * f) / k2; }
    if (!on) return false; this.y += deep * 0.8; this.w *= Math.exp(-1.9 * d); this.u *= Math.exp(-2.6 * d); this.pw += (-70 * this.p - 9 * this.pw) * d;
    const e = this.vy * this.vy + this.w * this.w + this.pw * this.pw * 0.3 + this.p * this.p * 4; this.rest = e < 0.06 && by > 1 ? this.rest + d : 0; if (this.rest > 0.25) { this.still = true; this.vy = this.w = this.pw = this.p = 0; } else if (this.t > 5) { const to = Math.round(this.a / (Math.PI / 2)) * (Math.PI / 2); this.w += ((to - this.a) * 30 - this.w * 6) * d; if (this.t > 8) { this.a = to; this.p = this.w = 0; this.still = true; this.y = this.low(); } }
    return true; }
  low() { let m = 9; const s = Math.sin(this.a), c = Math.cos(this.a); for (const [px, py] of this.P) m = Math.min(m, px * s + (py - this.cy) * c); return -m; }
  get upright() { return Math.abs(turn(this.a)) < 0.12; }
  pose() { _q.setFromAxisAngle(X, this.p).multiply(_q2.setFromAxisAngle(Z, this.a)); for (const { q, p, r } of this.K) { q.quaternion.copy(_q).multiply(r); _c.copy(p); _c.y -= this.cy; q.position.copy(_c.applyQuaternion(_q)); q.position.y += this.y; } }
  off() { for (const { q, p, r } of this.K) { q.position.copy(p); q.quaternion.copy(r); } } }

export class Lift {
  constructor(S) { this.S = S; this.H = S.H; this.g = S.g; this.it = null; this.L = []; this.t = 0; this.props = new Props(S, this); }
  get D() { return (this.H.o || {}).driving || (window.XM && window.XM.driving) || null; }
  get K() { const D = this.D; return D && D.crash; }
  get xr() { return this.H.xr !== undefined ? this.H.xr : this.g.renderer.xr.isPresenting; }
  say(m, o) { const w = this.it || this.L.find(q => q.o === o); if (this.H.say) this.H.say(m, { owner: o.loose ? undefined : o.id, pos: V(o.x, (o.y || 0) + 1, o.z), must: w && !w.said && m === 'car.up' }); }

  // ---------------------------------------------------------------- which one: how far (x, z) is from the side of it
  off(o, C, x, z) { const s = o.s ?? Math.sin(o.ry), c = o.c ?? Math.cos(o.ry), dx = x - o.x, dz = z - o.z; return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - C.W / 2), Math.max(0, Math.abs(dx * s + dz * c) - C.L / 2)); }
  find(x, z, far, look) {
    const D = this.D, K = this.K; if (!K) return null; let best = null, bd = far; const ok = (o) => !look || (o.x - x) * look.x + (o.z - z) * look.z > -0.6, see = (o, C) => { if (Math.abs(o.x - x) > far + 3 || Math.abs(o.z - z) > far + 3 || !ok(o)) return; const d = this.off(o, C, x, z); if (d < bd) { bd = d; best = o; } };
    for (const c of D.cars) if (c !== D.now && !c.of && !c.crew && !c.gear && !c.ride && !c.tucked && !c.wreck) see(c, c.C); for (const o of K.live) if (!o.wreck && !(o.e && o.e.taken)) see(o, o.C);
    const Q = K.cell(x, z); if (K.P) { for (const e of Q.C) if (!e.live && !e.taken && !e.gone && !e.wreck) see(e, SIZE[(e.id || '').replace('-far', '')] || SIZE['pc-car-1']); } else for (const t of Q.L) if (t.kind === 'parked' && !t.gone) see(t, { W: t.hw * 2, L: t.hl * 2 });
    this.near = bd; return best; }
  get holding() { return this.it ? this.it.o : this.props.it ? this.props.it.o : null; }
  grab(h) {
    const K = this.K, P = this.g.player; { const I = this.props.it; if (I) { if (h && h.palm && this.xr && !I.hands.has(h) && h.palm.distanceTo(I.o.position) < I.tall / 2 + 0.5) { I.hands.add(h); return I.o; } return null; } } if (this.it) { if (h && h.palm && this.xr && !this.it.hands.has(h) && this.off(this.it.o, this.it.o.C, h.palm.x, h.palm.z) < 0.9) { this.it.hands.add(h); this.it.two = this.across(); return this.it.o; } return null; } if (!K || this.S.inside(P.head.x, P.head.z)) return null;
    const vr = this.xr && h && h.palm, at = vr ? h.palm : P.head, look = vr ? null : P.fwd, f = this.find(at.x, at.z, vr ? 0.4 : 1.7, look), q = ON.props && K && K.P && this.props.find(at.x, at.z, vr ? 0.4 : 1.5, look); if (q && (!f || q.d < this.near)) return this.props.grab(q, h); if (!f) return null; if (vr && at.y - this.S.floor(at.x, at.z) > 1.9) return null;
    const w = this.have(f); if (!w) return null; const o = w.o, R = o.roll2; this.it = { o, w, hands: new Set(h ? [h] : []), t: 0, rel: turn(o.ry - this.yaw), spin: 0, shake: 0, shakes: 0, up0: R.y, said: false, two: 0, vy: 0, was: V() }; sfx('hit_metal', _p.set(o.x, 0.5, o.z), 0.8); noise('thud', _p, 0.4); this.say('car.up', o); w.said = true; return o; }
  // it's his: out of everybody's way, and it doesn't move but for him
  have(f) { const K = this.K; let o = f; if (!o.body) { if (K.P && !f.was0) f.was0 = { x: f.x, z: f.z, c: f.c, s: f.s, y: f.y || 0, hw: 0.9, hl: 2.1 }; o = f.live || K.wake(f); } if (!o || !o.body) return null;
    let w = this.L.find(q => q.o === o); if (!w) { w = { o, t: 0, off: 0, home: { x: o.x, z: o.z, ry: o.ry }, barred: o.barred }; this.L.push(w); } if (o.rk) { o.rk = null; o.body.rotation.set(0, 0, 0); } if (!o.roll2) o.roll2 = new Roll(o);
    const R = o.roll2; R.still = true; R.p = 0; R.a = turn(R.a); this.free(o); w.t = 0; w.fly = false; w.lay = false; w.held = true; if (K.alarms) K.alarms.hush(o); return w; }
  // (on the end of SpiderJim's line: tinsel_haul.js moves it, and gives it back with toss, or lay)
  tow(f) { if (!this.K || !f || this.it && (this.it.o === f || this.it.o === f.live) || this.L.some(w => w.held && (w.o === f || w.o === f.live))) return null; const w = this.have(f); if (w) { sfx('hit_metal', _p.set(w.o.x, 0.5, w.o.z), 0.8); this.say('car.up', w.o); w.said = true; } return w; }
  get yaw() { const f = this.g.player.fwd; return Math.atan2(f.x, f.z); }
  // out of everybody's way: nothing's stopped by it while it's up
  free(o) { const D = this.D, K = this.K; if (!o.loose) { if (!o.adrift) D.take(o); } else { if (o.blocks) { const B = K.R.blockers, was = o.blocks; for (const b of was) { const i = B.indexOf(b); if (i >= 0) B.splice(i, 1); } o.blocks = null; if (was.length) D.map(was); } if (o.e) { o.e.gone = true; const P = K.P; if (P) { P.dirty = true; if (P.stops) P.stops.forget(); } } } o.adrift = false; { const j = K.L.indexOf(o); if (j >= 0) K.L.splice(j, 1); } o.kx = o.kz = o.kw = 0; o.v = 0; o.barred = true; if (o.sign) o.sign.visible = false; }
  across() { const [a, b] = [...this.it.hands]; if (!a || !b) return 0; const l = a.i ? b : a, r = a.i ? a : b; return Math.atan2(r.palm.x - l.palm.x, r.palm.z - l.palm.z) - this.yaw; }

  // ---------------------------------------------------------------- and let go of
  // (own: how he's going himself, if he's off the ground: it goes with that as well)
  let(h, v, own = null) { if (this.props.it) return this.props.let(h, v); const I = this.it; if (!I) return false; const hard = v && Math.hypot(v.x, v.y, v.z) > 1.4; if (!hard && h && I.hands.size > 1 && I.hands.has(h)) { I.hands.delete(h); I.two = 0; return true; } this.it = null; const { o, w } = I, R = o.roll2; w.held = false; w.t = 0; w.fly = true;
    if (!hard) { w.lay = true; w.vy = 0; return true; }
    // (what an arm does is a few metres a second: with this much behind it, it's three or four times that. Never at your own feet)
    const k = this.xr ? 4 : 1, l = Math.hypot(v.x, v.z) * k, m = clamp(l, this.xr ? Math.min(7.5, l * 4) : 0, FAST) / Math.max(l, 1e-3), x = v.x * k * m + (own ? clamp(own.x, -12, 12) : 0), z = v.z * k * m + (own ? clamp(own.z, -12, 12) : 0), up = clamp(v.y * (this.xr ? 1.7 : 1), 2.6, 8), s = Math.sin(o.ry), c = Math.cos(o.ry), side = x * c - z * s, T = (up + Math.sqrt(up * up + 19.6 * Math.max(0.1, R.up))) / 9.8;
    const go = Math.hypot(x, z), turns = Math.abs(side) > 5 ? (T > 1.25 || go > 11 ? 1 : 0) : 0, to = -(Math.sign(side) || 1) * TAU * turns; w.vx = x; w.vz = z; R.go(up, (to - R.a) / T * (turns ? 0.97 : 1), side); w.lay = false; o.kw = clamp(I.spin * 0.6 + rnd(-0.35, 0.35), -3, 3); this.K.drift(o); o.kx = x; o.kz = z; o.up = R.up; o.slip = 1; sfx('whoosh', _p.set(o.x, 2, o.z), 1); this.say('car.throw', o); return true; }
  // one that's been burnt, bashed or blown up (cars.js): it's back where it lives after a while, like any that's been picked up
  mine(o) { let w = this.L.find(q => q.o === o); if (!w) { w = { o, t: 0, off: 0, home: o.home && !o.loose ? { x: o.home.x, z: o.home.z, ry: o.home.ry } : { x: o.x, z: o.z, ry: o.ry }, barred: o.wreck ? undefined : o.barred }; this.L.push(w); } if (!o.roll2) o.roll2 = new Roll(o); return w; }
  // flung, with nobody's hands on it: punched, or a bang.  v: metres a second   over: right over
  toss(o, v, over = true) { const K = this.K; if (!K || this.it && this.it.o === o) return false; if (o.rk) { o.rk = null; o.body.rotation.set(0, 0, 0); } const w = this.mine(o), R = o.roll2, s = Math.sin(o.ry), c = Math.cos(o.ry), side = v.x * c - v.z * s, T = (v.y + Math.sqrt(v.y * v.y + 19.6 * Math.max(0.1, R.up))) / 9.8, to = over && Math.abs(side) > 1.5 ? -Math.sign(side) * TAU : 0; R.still = true; R.a = turn(R.a); R.p = 0; this.free(o); w.t = 0; w.held = w.lay = false; w.fly = true; w.vx = v.x; w.vz = v.z; R.go(v.y, clamp((to - R.a) / T * 0.97, -6.5, 6.5), side); R.pw = rnd(-1, 1); o.kw = rnd(-1.3, 1.3); K.drift(o); o.kx = v.x; o.kz = v.z; o.up = R.up; o.slip = 1; sfx('whoosh', _p.set(o.x, 2, o.z), 0.9); return true; }
  spin(k = 1) { const I = this.it; if (!I) return false; I.spin = clamp(I.spin + 9 * k, -11, 11); I.vy = 1.6; sfx('whoosh', _p.set(I.o.x, 2, I.o.z), 0.7); this.say('car.spin', I.o); return true; }

  // ---------------------------------------------------------------- each picture
  // the cars you're walking up to are got ready to come away before you're there, a piece a picture. (All of it the moment he gets hold, it was twenty thousandths of a second)
  soon() { const K = this.K, D = this.D, h = this.g.player.head; if (!K || !this.S.live || D.now || this.it || this.t < (this.soonT || 0) || this.S.inside(h.x, h.z)) return; const I = K.R.seein;
    if (K.P) { if (I) for (const e of K.cell(h.x, h.z).C) if (!e.live && !e.taken && !e.gone && Math.abs(e.x - h.x) < 7 && Math.abs(e.z - h.z) < 7 && I.ahead(e.id)) return; } else { if (I && I.cars) for (const e of I.cars) if (!e.live && !e.gone && Math.abs(e.x - h.x) < 9 && Math.abs(e.z - h.z) < 9 && I.ahead(e.id)) return; const O = K.over; if (O && O.ahead) { D.now = { x: h.x, z: h.z, v: 0, ry: 0 }; try { O.ahead(); } finally { D.now = null; } if (O.work) return; } } this.soonT = this.t + 0.25; }
  update(dt) { this.t += dt; if (ON.soon) this.soon(); const q = this.props; if (q.it || q.flying.length) q.update(dt); if (!this.it && !this.L.length) return; if (this.it) this.carry(dt); for (let i = this.L.length - 1; i >= 0; i--) { const w = this.L[i]; if (w.held) continue; if (w.lay) this.lay(w, dt); else if (w.fly) this.fly(w, dt); else this.due(w, dt); } }
  // where it's stood on the ground, and how far up it is
  put(o) { const R = o.roll2; o.set(); const q = o.group, k = clamp(R.up / 0.8, 0, 1); if (k > 0) { q.rotation.set((o.tip || 0) * (1 - k), o.ry, (o.lean || 0) * (1 - k), 'YXZ'); q.updateMatrixWorld(true); } o.up = R.up; R.pose(); }
  carry(dt) {
    const I = this.it, { o } = I, R = o.roll2, P = this.g.player, C = o.C; I.t += dt; const vr = this.xr && I.hands.size && [...I.hands].every(h => h.palm); let hy, hx, hz, over, yaw = this.yaw; const fx = Math.sin(yaw), fz = Math.cos(yaw);
    if (vr) { hx = hy = hz = 0; for (const h of I.hands) { hx += h.palm.x; hy += h.palm.y; hz += h.palm.z; } const n = I.hands.size; hx /= n; hy /= n; hz /= n; over = clamp((hy - (P.head.y - 0.42)) / 0.4, 0, 1); if (n > 1) { const a = this.across(), d = turn(a - I.two); I.rel = turn(I.rel + d); I.two = a; } } else { over = clamp((I.t - 0.25) / 0.7, 0, 1); over = over * over * (3 - 2 * over); hx = P.head.x; hz = P.head.z; hy = P.head.y + 0.28; }
    // spun on a finger, and slowing
    I.spin *= Math.exp(-0.75 * dt); if (Math.abs(I.spin) < 0.25) I.spin = 0; I.rel = turn(I.rel + I.spin * dt);
    // in front of him while it's low, over his head once his hands are up
    const q = I.rel, reach = Math.abs(C.W / 2 * Math.cos(q)) + Math.abs(C.L / 2 * Math.sin(q)), out = (1 - over) * (reach + 0.42) + over * (vr ? 0.12 : 0.95), tx = (vr ? hx * over + P.head.x * (1 - over) : hx) + fx * out, tz = (vr ? hz * over + P.head.z * (1 - over) : hz) + fz * out, ground = this.S.floor(tx, tz), low = Math.min(hy - ground - 0.25, 1.1), ty = vr ? (low + (hy - ground + 0.05 - low) * over) : (hy - ground) * clamp(I.t / 0.95, 0, 1) ** 0.7, k = 1 - Math.exp(-(vr ? 11 : 9) * dt);
    if (I.vy) { I.vy -= 6 * dt; if (I.vy < -1.6) I.vy = 0; } const x = o.x + (tx - o.x) * k, z = o.z + (tz - o.z) * k, ry = turn(o.ry + turn(yaw + I.rel - o.ry) * (I.spin ? 1 : k)), py = R.y; o.up = R.up; const K = this.K; R.y += (Math.max(0, ty) + R.cy - R.y) * k + (I.vy || 0) * dt;
    // (it doesn't go through anything: up against a wall it stays that side of it. You've gone on without it: then it's put down there)
    if (K.into(o, x, z, ry) < 0.03 || I.t < 0.4) { o.x = x; o.z = z; o.ry = ry; } else if (K.into(o, x, z, o.ry) < 0.03) { o.x = x; o.z = z; } else if (K.into(o, o.x, o.z, ry) < 0.03) o.ry = ry; if (Math.hypot(tx - o.x, tz - o.z) > 2.6 || this.S.inside(P.head.x, P.head.z)) { this.put(o); this.let(null, null); return; }
    // how it hangs: it leans the way it's being pulled, and rattles when it's shaken
    const vx = (o.x - I.was.x) / Math.max(dt, 1e-3), vz = (o.z - I.was.z) / Math.max(dt, 1e-3), vy = (R.y - py) / Math.max(dt, 1e-3); if (I.t > 0.1) { const s = Math.sin(o.ry), c = Math.cos(o.ry), e = 1 - Math.exp(-7 * dt), sg = Math.sign(vy) || 0; R.a = turn(R.a); R.a += (clamp((vx * c - vz * s) * -0.035, -0.22, 0.22) + Math.sin(this.t * 1.7) * 0.012 - R.a) * e; R.p += (clamp((vx * s + vz * c) * 0.03, -0.18, 0.18) + Math.sin(this.t * 1.3) * 0.01 - R.p) * e; const m = Math.abs(vy) + Math.hypot(vx, vz) * 0.5; if (vr && m > 1.3) { const d = Math.abs(vy) > 1 ? sg : Math.sign(vx + vz); if (d !== I.shake) { I.shake = d; I.shakes++; I.shakeT = this.t; if (I.shakes > 1) sfx('shake_tin', _p.set(o.x, R.y, o.z), 0.8); if (I.shakes === 4) { this.say('car.shake', o); sfx('coins', _p, 1); } } } if (I.shakes && this.t - I.shakeT > 0.7) I.shakes = 0; }
    I.was.set(o.x, 0, o.z); this.put(o); }
  // put down: a hand's breadth clear of you, and gently
  lay(w, dt) { const o = w.o, R = o.roll2, P = this.g.player, K = this.K; const d = this.off(o, o.C, P.head.x, P.head.z), near = 0.75 - d; if (near > 0 || R.up < 0.01) { let dx = o.x - P.head.x, dz = o.z - P.head.z; const l = Math.hypot(dx, dz); if (l < 0.5) { dx = P.fwd.x; dz = P.fwd.z; } else { dx /= l; dz /= l; } if (near > 0) { const s = Math.min(near + 0.05, 3.4 * dt), x = o.x + dx * s, z = o.z + dz * s; o.up = R.up; if (K.into(o, x, z, o.ry) < 0.03) { o.x = x; o.z = z; } else w.stuck = (w.stuck || 0) + dt; } }
    if (near <= 0 || w.stuck > 0.8) { w.vy = Math.min(1.5, (w.vy || 0) + 5 * dt); R.y = Math.max(R.cy, R.y - w.vy * dt); } R.a += -turn(R.a) * Math.min(1, 7 * dt); R.p -= R.p * Math.min(1, 7 * dt); this.put(o); this.shoo(o, dt); if (R.up > 0.004) return; w.lay = w.fly = false; w.stuck = 0; R.a = R.p = 0; R.y = R.cy; this.settle(w); sfx('thud', _p.set(o.x, 0.2, o.z), 0.7); sfx('hit_metal', _p, 0.4); o.rk = { a: 0, av: 0.25, r: 0, rv: 0.2 }; this.say('car.down', o); }
  fly(w, dt) {
    const o = w.o, R = o.roll2, K = this.K, P = this.g.player; if (!K.L.includes(o) && !o.adrift) { K.drift(o); } o.restT = 0;
    // (nothing drags it while it's in the air: if crash.js has slowed it more than the tyres would, it's hit something)
    if (R.up > 0.12 && !R.down) { if (Math.hypot(o.kx - w.vx, o.kz - w.vz) < 0.6) { o.kx = w.vx; o.kz = w.vz; } else { w.vx = o.kx; w.vz = o.kz; R.w *= 0.6; if (this.t - (w.hitT || -9) > 0.4) { w.hitT = this.t; this.bang(o, 5); } } o.slip = 1; }
    const hit = R.update(dt); if (hit) { this.bang(o, hit); if (K.alarms) K.alarms.start(o, rnd(6, 10)); w.vx *= 0.8; w.vz *= 0.8; o.kx = w.vx; o.kz = w.vz; o.slip = 0; } if (!(o.kx || o.kz || o.kw)) o.kw = 1e-3;
    // coming down on you? It isn't
    if (R.up < 2.1 && this.off(o, o.C, P.head.x, P.head.z) < 0.6) { let dx = o.x - P.head.x, dz = o.z - P.head.z; const l = Math.hypot(dx, dz); if (l < 0.4) { dx = P.fwd.x; dz = P.fwd.z; } else { dx /= l; dz /= l; } if (w.vx * dx + w.vz * dz < 5) { o.kx = w.vx = dx * 5; o.kz = w.vz = dz * 5; } }      // (it's off already: let it go)
    this.shoo(o, dt); o.up = R.up; R.pose(); if (!R.still) return; o.up = 0; w.fly = false; if (R.upright) { R.a = R.p = 0; R.y = R.cy; } this.settle(w); }
  // whoever's under it, or about to be, is given a nudge out of the way
  shoo(o, dt) { if (this.t < (o.shooT || 0) || o.up > 3.4) return; o.shooT = this.t + 0.25; for (const c of [...this.g.cast, ...((this.g.npc && this.g.npc.on) || [])]) { const r = c.rag && c.rag.root; if (!r || c.id === this.g.me || c.down || Math.abs(r.x - o.x) > 4 || Math.abs(r.z - o.z) > 4 || this.off(o, o.C, r.x, r.z) > 0.7) continue; _v.set(r.x - o.x, 0, r.z - o.z); if (_v.lengthSq() < 0.01) _v.set(1, 0, 0); _v.normalize(); try { if (c.flinch) c.flinch(_v.clone(), 1); if (c.rag.mode === 'anim' && c.state !== 'grabbed') { const nx = r.x + _v.x * 0.3, nz = r.z + _v.z * 0.3, N = this.S.R.nav, k = N ? N.idx(nx, nz) : 0; if (!N || k < 0 || N.free[k]) { r.x = nx; r.z = nz; } } } catch (e) {} } }
  // still: as solid as ever, somewhere there's room for it
  settle(w) { const o = w.o, K = this.K, R = o.roll2, P = this.g.player; o.up = 0; if (this.bad(o, o.x, o.z)) { let done = false; for (let r = 0.4; r < 6 && !done; r += 0.4) for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; if (!this.bad(o, x, z)) { o.x = x; o.z = z; done = true; break; } } if (!done) { this.home(w); return; } }
    if (o.e) delete o.e.gone; o.kx = o.kz = o.kw = 0; K.drift(o); o.adrift = true; K.stood(o); o.set(); R.pose(); o.barred = R.upright ? w.barred : true; w.t = 0; w.off = 0; }
  bad(o, x, z) { const C = o.C, q = { x, z, ry: o.ry }; if (this.K.into(o, x, z, o.ry) > 0.05) return true; if (this.off(q, C, this.g.player.head.x, this.g.player.head.z) < 0.35) return true; return this.S.inside(x, z); }
  bang(o, v) { const k = clamp(v / 7, 0.35, 1), K = this.K; _p.set(o.x, (o.y || 0) + 0.3, o.z); noise('crash', _p, k); sfx('thud', _p, k); const c = [0.55, 0.52, 0.46]; if (this.S.dust) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; this.S.dust.puff(o.x + Math.cos(a) * 1.1, (o.y || 0) + 0.12, o.z + Math.sin(a) * 1.1, Math.cos(a) * rnd(1, 2.6), rnd(0.1, 0.6), Math.sin(a) * rnd(1, 2.6), rnd(0.35, 0.6), rnd(0.8, 1.6), c, 0.5); } if (K.bits && K.bits.burst) K.bits.burst(_p, 0, 0, 8, [0x17181a, 0x232427, 0xd9e2e4], 0.07, 2.4); if (K.dents) { const a = o.ry + Math.PI / 2, s = Math.random() < 0.5 ? -1 : 1, px = o.x + Math.sin(a) * o.C.W / 2 * s, pz = o.z + Math.cos(a) * o.C.W / 2 * s; K.dentOf(o, px, pz, -Math.sin(a) * s, -Math.cos(a) * s, 0.05 + 0.08 * k, 0.8, 1, 0); } }

  // ---------------------------------------------------------------- good as new, a while later: when you've been looking the other way, or a puff of dust and there it is
  unseen(x, z) { const p = this.g.player, a = x - p.head.x, b = z - p.head.z, l = Math.hypot(a, b) || 1; return l > 80 || (l > 7 && (a * p.fwd.x + b * p.fwd.z) / l < 0.3); }
  due(w, dt) { const o = w.o, H = w.home; w.t += dt; if (this.D.now === o) { this.L.splice(this.L.indexOf(w), 1); this.right(w); return; } if (o.e && o.e.taken) { this.L.splice(this.L.indexOf(w), 1); return; } if (o.roll2.upright && Math.hypot(o.x - H.x, o.z - H.z) < 1.2 && w.t > 2 && Math.abs(turn(o.ry - H.ry)) < 0.3 && this.unseen(o.x, o.z)) w.t = 1e3; const hid = this.unseen(o.x, o.z) && this.unseen(H.x, H.z); w.off = hid ? w.off + dt : 0; if (w.t < LATER[0] || !(w.off > 2 || w.t > LATER[1])) return; const h = this.g.player.head; if (Math.hypot(h.x - H.x, h.z - H.z) < 3.6) return; for (const c of [...this.D.cars, ...this.K.live]) if (c !== o && Math.hypot(c.x - H.x, c.z - H.z) < 3.4) return; if (!hid && this.S.dust) for (const q of [o, H]) for (let i = 0; i < 7; i++) this.S.dust.puff(q.x + rnd(-1.4, 1.4), rnd(0.3, 1.3), q.z + rnd(-1.4, 1.4), rnd(-0.5, 0.5), rnd(0.1, 0.5), rnd(-0.5, 0.5), rnd(0.7, 1.1), rnd(0.9, 1.6), [0.8, 0.8, 0.8], 0.8); this.home(w); }
  right(w) { const o = w.o; if (o.roll2) { o.roll2.off(); o.roll2 = null; } o.up = 0; o.barred = w.barred; o.rk = null; if (o.e) delete o.e.gone; }
  home(w) { if (this.H.cars) this.H.cars.heal(w.o); const o = w.o, K = this.K, D = this.D, i = this.L.indexOf(w); if (i >= 0) this.L.splice(i, 1); if (this.it && this.it.w === w) this.it = null; if (!K) return; if (K.alarms) K.alarms.hush(o); this.right(w); { const j = K.L.indexOf(o); if (j >= 0) K.L.splice(j, 1); } o.kx = o.kz = o.kw = 0;
    if (!o.loose) { if (K.dents) K.dents.mend(o); if (o.blocks && o.blocks.length) D.take(o); o.adrift = false; const H = o.home || w.home; o.x = H.x; o.z = H.z; o.ry = H.ry; o.v = o.st = 0; o.set(); D.leave(o); return; }
    if (!K.live.includes(o)) return; if (K.giveBack) { K.giveBack(o); return; }
    const B = K.R.blockers; if (o.blocks) { for (const b of o.blocks) { const k = B.indexOf(b); if (k >= 0) B.splice(k, 1); } if (o.blocks.length) D.map(o.blocks); } if (o.first && o.first.length) { B.push(...o.first); D.map(o.first); } if (o.horns) o.horns.taken = false; if (o.undo) for (const f of o.undo.reverse()) f(); if (o.t0) o.t0.gone = false; const e = o.e; K.drop(o); if (e) { K.unshift(e); if (K.shifts) { const k = K.shifts.indexOf(e); if (k >= 0) K.shifts.splice(k, 1); } } if (!K.P) D.walls = null; if (K.P) { K.P.dirty = true; if (K.P.stops) K.P.stops.forget(); } }
  back() { this.props.back(); this.it = null; for (const w of [...this.L]) try { this.home(w); } catch (e) { console.warn('lift', e); } this.L.length = 0; }
}
const SIZE = { 'pc-car-1': { W: 1.725, L: 3.98, H: 1.455 }, 'pc-car-2': { W: 1.8, L: 4.5, H: 1.44 }, 'pc-car-3': { W: 1.86, L: 4.34, H: 1.625 }, 'pc-car-4': { W: 1.63, L: 3.54, H: 1.495 } };
