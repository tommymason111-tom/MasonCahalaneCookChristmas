// SOMEBODY ON THE END OF THE LINE (tinsel.js): the family, the neighbours, anybody about in the park, a robot, a soldier. One on each hand, if he likes. (Who it is, and which bit of them: tinsel_lock.js. Cars and things: tinsel_haul.js)
//   a tap                  ties them up (tinsel_parcel.js; raid_powers.js wrap)
//   hold it, and move      off their feet they come, by whichever bit of them the line's on: upside down by an ankle, trailing from an arm. It's a springy line with somebody's whole weight on it, so a small turn of the wrist
//                          sways them and a big swing sends them round; and when you let go they keep what speed they've got. On a screen: hold the button, look where you want them, let go
//   one on each hand       bring your hands together, and they meet in the middle. Or swing one of them into anybody else
// The family: slapstick, and that's all it is. They yell, they land in a heap, they get up again with something to say, and they go back to where they were. Nobody's hurt. They never come down in the sea, on a roof or off the map.
// Whoever's made up, a soldier or a robot gets it properly, by how hard (H.raid.gore, as with everything else that's done to them).
// Nan, and Teddy, only ever get a gentle tug and somebody says "Jimmy!".
//
//   q[0], q[1] what's on each hand's line: { kind 'folk' | 'foe' | 'car' | 'prop', c | M | o, part, h, l the line, up it's off its feet, L how long, tx where it's wanted, tv how fast that's going, v how fast it is }
import * as THREE from 'three';
import { Folk } from './folk.js'; import { Stuck } from './tinsel_stuck.js'; import { Haul } from './tinsel_haul.js'; import { Lock, SOFT, ON, bone } from './tinsel_lock.js'; import { WORDS } from './folkhit_lines.js'; import { cuttable } from './who_cut.js'; import { ouch } from '../ouch.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _p = V(), _r = V(), _q = new THREE.Quaternion(), HIT = {}, UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, GR = 9.8, TURN = [0, 0.4, -0.4, 0.85, -0.85, 1.4, -1.4, 2.2, -2.2, 3.1];
const UPARM = { armL: 'uArmL', armR: 'uArmR', legL: 'uLegL', legR: 'uLegR', head: 'chest', body: 'pelvis' }, pick = (L) => L[Math.floor(Math.random() * L.length)];

export class Fling extends Folk {
  constructor(H, T) { super(H, 26); this.T = T; this.q = [null, null]; this.away = []; this.air = []; this.lock = new Lock(H, T); this.stuck = new Stuck(H, T, this); this.haul = new Haul(H, T); this.clap = 0; this.gap = this.gapV = 0; this.wide = 0; this.hitT = 0; this.t = 0; this.n = 0; this.goes = _a; }
  get on() { return !!(this.q[0] || this.q[1]); }
  has(M) { const [a, b] = this.q; return !!(a && a.M === M || b && b.M === M); }
  locked(i) { return this.lock.on(i); }
  // (locked on to somebody, or something, down here? Then it's them he wants, and not the jet that's going over)
  aims(i) { const K = this.lock.at[i]; return !!K.kind && !(K.M && K.M.F.carries); }

  // ---------------------------------------------------------------- the trigger: whoever, or whatever, that hand's locked on to. true: a line's gone out to it
  fire(h, from = h.palm, way = h.aim, wide = 0, things = true) {
    const K = this.lock.now(h, from, way, wide), W = this.H.folk; if (W && W.wake && !K) W.wake(from, way, 20); if (!K || (K.kind === 'thing' && !things)) return false; if (this.q[h.i]) this.unrope(h); const { kind, c, M, o, part } = K;
    const y = kind === 'folk' || kind === 'soft' ? this.rope(c, h, part) : kind === 'foe' ? this.tow(M, h, part, from, way, wide) : kind === 'teddy' ? this.teddy(h) : kind === 'thing' ? this.T.more.yank(o, h) : this.haul ? this.haul.rope(K, h, this) : false; if (y) this.lock.clear(K); return y; }
  begin(kind, h, at, more) { const l = this.T.shoot(h, at), q = { kind, h, l, t: 0, up: false, L: clamp(at.distanceTo(this.H.xr ? h.palm : this.H.eye), 2.6, 7), most: 4.6, low: 1.2, tx: V(), tv: V(), x0: V(), v: V(), pv: V(), pt: 9, n: 0, c: null, M: null, o: null, ...more }; this.H.buzz(h, 0.55, 45); this.T.sound.reel(true, 1, 12); return this.q[h.i] = q; }
  // got them: the line's on, and they stop and look at you
  rope(c, h, part = 'body') { if (this.stuck && this.stuck.has(c)) this.stuck.pull(c); this.begin('folk', h, this.lock.spot(c, part, V()), { c, part, took: false, was: c.down, low: part[0] === 'l' ? 1.75 : part === 'body' ? 1.15 : 1.5, from: { x: c.rag.root.x, z: c.rag.root.z, yaw: c.rag.yaw } }); return true; }
  // (one of the bad guys. A truck, or anything that flies, is raid_powers.js's own)
  tow(M, h, part, from, way, wide) { const P = this.H.raid.P; if (M.F.carries) return P.rope(h, from, way, Math.max(0.1, wide)); if (this.stuck && this.stuck.has(M)) this.stuck.pull(M); this.begin('foe', h, this.lock.joint(M, part, V()), { M, part, st: M.st, most: M.K.heavy ? 5.6 : 5, low: M.fly ? 0.9 : part[0] === 'l' ? 1.7 : 1.2, w: V(), x: V() }); return true; }
  // Teddy: a line that just about reaches his collar
  teddy(h) { const D = this.H.g.teddy; if (!D || !D.pos || !D.lisa) return false; _a.set(D.pos.x, (D.pos.y || 0) + 0.3, D.pos.z).sub(h.palm); const d = _a.length() || 1, l = this.T.shoot(h, V().set(D.pos.x, (D.pos.y || 0) + 0.3, D.pos.z)); if (l) this.tugs = { l, t: 0.45 }; this.H.buzz(h, 0.25, 30); if (D.goTo && !D.play) D.goTo(D.pos.x - _a.x / d * 0.7, D.pos.z - _a.z / d * 0.7, 1); const L = D.lisa(); if (L && !L.down && L.say) L.say('Jimmy!', 5); return true; }
  // where the end of that line is
  end(q, out) { return q.kind === 'folk' ? this.lock.spot(q.c, q.part, out) : q.kind === 'foe' ? this.lock.joint(q.M, q.part, out) : out.copy(q.at || q.tx); }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    this.t += dt; this.n++; if (this.tugs) { const g = this.tugs; if ((g.t -= dt) <= 0) { if (g.l.on) g.l.drop(); this.tugs = null; } } if (this.away.length) this.back(dt); this.lock.update(dt); if (this.stuck) this.stuck.update(dt); const [a, b] = this.q; if (this.air.length) this.flying(dt); if (this.haul) this.haul.idle(dt); if (!a && !b) { this.clap = 0; return; }
    if (a) this.hand(a, dt); if (b) this.hand(b, dt); if (a && b) this.close(a, b, dt); for (let i = 0; i < 2; i++) { const q = this.q[i]; if (!q) continue; if (q.kind === 'folk') this.person(q, dt); else if (q.kind === 'foe') this.robot(q, dt); else this.haul.carry(q, dt, this); }
    for (let i = 0; i < 2; i++) { const q = this.q[i]; if (!q) continue; const l = q.l; if (l && l.on && l.hand === q.h) { this.end(q, l.end); l.tight = q.up ? 1 : 0; l.mat.uniforms.uB.value.copy(l.end); } if (q.up && (this.n & 1) === i) this.sweep(q); }
    const [c, d] = this.q; if (c && d && c.up && d.up) this.meet(c, d); }
  // where the arm wants it: out along the way it points, wrist and all, and how fast that's moving
  hand(q, dt) {
    const h = q.h, H = this.H, xr = H.xr; q.t += dt; q.pt += dt; const s = xr ? h.vel.length() : 0; if (xr && (s > q.pv.length() || q.pt > 0.3)) { q.pv.copy(h.vel); q.pt = 0; } if (xr && !h.here) return;
    if (xr) _d.copy(h.dir).multiplyScalar(0.62).addScaledVector(h.aim, 0.38); else { _d.copy(H.look); _d.y = Math.max(_d.y, -0.1) + 0.22; } _d.normalize(); if (q.up) q.L += (Math.min(q.L, q.most) - q.L) * Math.min(1, dt * 1.6); _a.copy(xr ? h.palm : H.eye).addScaledVector(_d, q.L); _a.y = Math.max(_a.y, H.body.floor(_a.x, _a.z) + (q.up ? q.low : 0.1));
    if (!q.n++) { q.tx.copy(_a); q.x0.copy(_a); } if (q.t < 0.1) q.x0.copy(_a); _c.subVectors(_a, q.tx).divideScalar(Math.max(dt, 1e-3)); q.tv.lerp(_c, Math.min(1, dt * 15)).clampLength(0, 20); q.tx.copy(_a); }
  // has he moved it enough to have them off their feet? (Not a shake of the hand: that's a tap)
  pulled(q) { return this.H.xr ? q.t > 0.12 && (q.h.vel.length() > 1.5 || q.tx.distanceTo(q.x0) > Math.max(0.45, q.L * 0.13)) : q.t > 0.34; }
  lose(q) { if (this.q[q.h.i] === q) this.q[q.h.i] = null; if (q.l && q.l.on && q.l.hand === q.h) q.l.drop(); this.H.lit('parcel', false); }

  person(q, dt) {
    const H = this.H, { c, h } = q, r = c.rag; if (!r || !r.group.parent || c.gone || c.inBits || (H.xr && !h.here) || (q.up ? c.state !== 'grabbed' : c.down && !q.was)) { this.lose(q); if (q.took && !q.up) this.free(c); return; }
    if (!q.up) {
      if (q.t > 0.16 && !q.took && this.ok(c)) { q.took = true; this.take(c); c.faceYaw = Math.atan2(H.eye.x - r.root.x, H.eye.z - r.root.z); } if (!this.pulled(q)) return;
      // (Nan: a gentle tug, and that's all)
      if (c.id === SOFT) { this.lose(q); if (q.took) this.free(c); _a.set(H.eye.x - r.root.x, 0, H.eye.z - r.root.z).normalize(); if (c.flinch && !c.down) c.flinch(_a, 0.3); if (c.say) c.say('Jimmy!', 5); H.buzz(h, 0.25, 40); return; }
      // off their feet
      q.up = true; if (q.took) c.wrapped = false; c.grabbed(); r.flung = true; r.strength = q.part === 'body' ? 0.12 : 0.02; q.m = 0; for (const p of r.list) q.m += p.body.mass; q.chain = [r.parts[ON[q.part]].body, r.parts[UPARM[q.part]].body]; q.cm = q.chain[0].mass + q.chain[1].mass; this.end(q, _p); q.L = clamp(_p.distanceTo(H.xr ? h.palm : H.eye), 2.6, 7); H.noise('twang', _p, 0.8); H.noise('swipe', _p, 0.8); H.buzz(h, 0.8, 80); H.lit('parcel', true); }
    // THE PULL: a spring to where the arm wants that bit of them, all their weight on the end of it. Most of it goes to the whole of them and the rest to the bit that's held, so that's what leads and the others trail; and it's their own weight that turns them over
    r.flung = true; this.end(q, _p); q.v.set(0, 0, 0); for (const p of r.list) { const b = p.body, k = b.mass / q.m; q.v.x += b.velocity.x * k; q.v.y += b.velocity.y * k; q.v.z += b.velocity.z * k; } const g = q.chain[0].velocity; _b.set((g.x + q.v.x) / 2, (g.y + q.v.y) / 2, (g.z + q.v.z) / 2); this.pull(q, _p, _b, this.clap > 0 ? 95 : 42, this.clap > 0 ? 8 : 5.2);
    const u = dt * 0.42, e = dt * 0.58 * q.m / q.cm, l = _a.length() * e, x = l > 4 ? e * 4 / l : e, w = Math.exp(-dt * 0.7); for (const p of r.list) { const b = p.body.velocity, o = p.body.angularVelocity; b.x += _a.x * u; b.y += _a.y * u; b.z += _a.z * u; o.x *= w; o.y *= w; o.z *= w; } for (const b of q.chain) { b.velocity.x += _a.x * x; b.velocity.y += _a.y * x; b.velocity.z += _a.z * x; } this.feel(q, dt); }
  // (_a: how hard it's pulled, m/s a second. p where it's held, v how fast that's going)
  pull(q, p, v, k, c) { _a.subVectors(q.tx, p).multiplyScalar(k); _a.x += (q.tv.x * 0.8 - v.x) * c; _a.y += (q.tv.y * 0.8 - v.y) * c + GR * 0.85; _a.z += (q.tv.z * 0.8 - v.z) * c; if (this.clap <= 0) { _c.subVectors(p, this.H.eye); const d = _c.length() || 1; if (d < 1.9) _a.addScaledVector(_c, (1.9 - d) * 130 / d); } _a.clampLength(0, 150); q.pull = _a.length(); return _a; }      // (never through your own head)
  // (the weight of them, in your hand)
  feel(q, dt) { if ((q.bz = (q.bz || 0) - dt) > 0) return; q.bz = 0.09; const k = clamp((q.pull - 14) / 110, 0, 1); if (k > 0.03) this.H.buzz(q.h, 0.08 + 0.5 * k, 40); }

  // a robot, or a soldier: a stiff thing on a string. (Its own arms and legs go on kicking: foe_move.js. f.tow.q is how it's hanging)
  robot(q, dt) {
    const H = this.H, { M, h } = q, f = M.f, P = H.raid.P, B = H.body, hip = f.K.flies ? 0 : f.K.hip; if (!f.alive || !P || !P.R.L.includes(M) || (H.xr && !h.here) || M.st === 'held' || M.st === 'leave' || (q.up && M.st !== 'roped')) { this.lose(q); if (f.tow) { f.tow = null; if (f.alive && f.grab && M.st !== 'held') M.F.hold(f, false); } return; }
    if (!q.up) { if (q.t > 0.22 && M.st !== 'tied' && M.st !== 'roped' && !f.own) M.hold('roped', 1e9); if (!this.pulled(q)) return; q.up = true; if (M.cord) P.uncord(M); M.hold('roped', 1e9); M.F.hold(f, true, null); f.own = false; f.tow = { q: new THREE.Quaternion() }; q.x.copy(f.pos).y += hip; q.v.copy(f.vel); P.din(M, 'swipe', f.pos, 1); H.noise('twang', f.pos, 0.8); H.buzz(h, 0.8, 80); H.lit('parcel', true); this.end(q, _p); q.L = clamp(_p.distanceTo(H.xr ? h.palm : H.eye), 2.6, 8); }
    // (how far that bit of it is from its middle, and how fast that end's going)
    this.end(q, _p); _r.subVectors(_p, q.x).clampLength(0, 1.6); _p.addVectors(q.x, _r); _b.crossVectors(q.w, _r).add(q.v); const heavy = M.K.heavy ? 0.55 : 1; this.pull(q, _p, _b, (this.clap > 0 ? 95 : 40) * heavy, (this.clap > 0 ? 8 : 5) * (heavy < 1 ? 0.7 : 1)); _c.crossVectors(_r, _a).multiplyScalar(dt * 1.5 / (f.K.tall * f.K.tall * 0.11)); q.w.add(_c).multiplyScalar(Math.exp(-dt * 1.6)).clampLength(0, 9); q.v.addScaledVector(_a, dt); q.v.y -= GR * dt; q.v.clampLength(0, 24);
    // (what's in the way: into it, and by how hard)
    const s = q.v.length(); if (s > 1.5) { const y = B.ray(q.x, _d.copy(q.v).divideScalar(s), s * dt + 0.5, HIT); if (y && y.what !== 'leaves' && y.what !== 'ground') { const n = -(q.v.x * y.nx + q.v.y * y.ny + q.v.z * y.nz); if (n > 0) { q.v.x += y.nx * n * 1.35; q.v.y += y.ny * n * 1.35; q.v.z += y.nz * n * 1.35; if (n > 6 && this.t > this.hitT) { this.hitT = this.t + 0.4; H.noise('thump', q.x, 1); H.buzz(h, 1, 110); P.punch(f, 'torso', q.x, _e.set(y.nx, 0.3, y.nz), n > 11 ? 9 : n > 8 ? 1.7 : 1); if (!f.alive) return; } } } }
    q.x.addScaledVector(q.v, dt); { const o = f.tow.q; _q.set(q.w.x * dt / 2, q.w.y * dt / 2, q.w.z * dt / 2, 0).multiply(o); o.set(o.x + _q.x, o.y + _q.y, o.z + _q.z, o.w + _q.w).normalize(); _c.copy(UP).applyQuaternion(o); } const fl = B.floor(q.x.x, q.x.z) + 0.3 + Math.abs(_c.y) * (_c.y > 0 ? hip - 0.3 : 0.6) * (M.fly ? 0.3 : 1); if (q.x.y < fl) { q.x.y = fl; if (q.v.y < 0) q.v.y *= -0.15; q.v.x *= 1 - dt * 3; q.v.z *= 1 - dt * 3; } f.pos.copy(q.x).y -= hip; f.vel.set(0, 0, 0); this.feel(q, dt); }

  // ---------------------------------------------------------------- SMACKED TOGETHER. The hands brought together: both lines pull in to the middle
  close(a, b, dt) {
    if (!this.H.xr || !a.up || !b.up) { this.clap = 0; return; } const g = a.h.palm.distanceTo(b.h.palm); this.gapV += ((this.gap - g) / Math.max(dt, 1e-3) - this.gapV) * Math.min(1, dt * 20); this.gap = g; this.wide = Math.max(g, this.wide - dt * 0.15); this.clap -= dt; if (this.clap <= 0 && this.wide - g > 0.14 && (g < 0.6 && this.gapV > 0.45 || g < 0.24)) { this.clap = 0.7; this.wide = g; }
    if (this.clap > 0) { _a.addVectors(a.tx, b.tx).multiplyScalar(0.5); _b.addVectors(a.tv, b.tv).multiplyScalar(0.5); for (const q of [a, b]) { q.tx.lerp(_a, 0.92); q.tv.copy(_b); } } }
  mid(q, out) { return q.kind === 'folk' ? q.c.rag.pos('chest', out) : q.kind === 'foe' ? this.H.raid.P.R.mid(q.M, out) : out.copy(q.at || q.tx); }
  wideOf(q) { return q.kind === 'folk' ? 0.36 : q.kind === 'foe' ? Math.min(1.2, q.M.K.r) : q.kind === 'car' ? 1.25 : 0.45; }
  meet(a, b) { if (this.t < this.hitT) return; this.mid(a, _p); this.mid(b, _r); _e.subVectors(_r, _p); const d = _e.length(); if (d > this.wideOf(a) + this.wideOf(b) + 0.12) return; if (d > 0.01) _e.divideScalar(d); else _e.set(1, 0, 0); const v = _f.subVectors(a.v, b.v).dot(_e); if (v < 2.2) return; this.hitT = this.t + 0.5; this.clap = 0; const at = _p.clone().lerp(_r, 0.5), dir = _e.clone(); this.bang(at, dir, v); this.hurt(a, at, dir.clone().negate(), v); this.hurt(b, at, dir, v); this.H.buzz(a.h, 1, 140); this.H.buzz(b.h, 1, 140); this.count = (this.count || 0) + 1; }
  // a thump you can see and hear
  bang(at, dir, v) { const H = this.H, k = clamp(v / 12, 0.35, 1); H.noise('thump', at, k); H.g.sfx('punch', at, k); if (H.fx) { H.fx.ring(at, dir, 0.7 + k, '#fff4d8', 0.3, 0.6); H.fx.dust(at, 5, 0.5); } if (H.g.words && this.t > (this.wordT || 0)) { this.wordT = this.t + 0.8; H.g.words.show(pick(WORDS.hit), _a.copy(at).setY(at.y + 0.6), '#ffd400', 0.26, 1.1); } }
  // what it does to one of them. (dir: the way it knocks them)
  hurt(q, at, dir, v) {
    const H = this.H; if (q.kind === 'foe') { if (q.up) q.v.addScaledVector(dir, v * 0.6); H.raid.P.punch(q.M.f, 'torso', at, _e.copy(dir), v > 9 ? 9 : v > 5.5 ? 1.7 : 1); return; } if (q.kind !== 'folk') { q.v.addScaledVector(dir, v * 0.12); this.haul.knock(q, v); return; }
    const c = q.c; if (v > 9 && H.raid.gore && cuttable(c) && H.folk) { this.lose(q); c.released(); if (H.folk.one(c, at, dir, 'fly', v, 0)) return; } for (const p of c.rag.list) { const b = p.body.velocity; b.x += dir.x * v * 0.55; b.y += dir.y * v * 0.55 + 0.6; b.z += dir.z * v * 0.55; } ouch(c, v > 6 ? 'ow' : 'oof'); if (c.neighbour) return; if (this.t > (this.sayT || 0)) { this.sayT = this.t + 5; H.say('blown', { who: c, pos: at }); } }
  // swung into whoever else is stood about
  sweep(q, v = q.v) {
    const s = v.length(); if (s < 4 || this.t < this.hitT) return false; const H = this.H, P = H.raid.now, r = this.wideOf(q); this.mid(q, _p);
    if (P) for (const M of P.R.L) { const f = M.f; if (!f.alive || M === q.M || this.has(M) || M.st === 'leave' || M.st === 'held' || M.st === 'drop') continue; P.R.mid(M, _r).sub(_p); const d = _r.length(); if (d > r + Math.min(1.6, M.K.r) + 0.2 || _r.dot(v) < 0) continue; this.hitT = this.t + 0.25; const at = _p.clone().addScaledVector(_r, 0.5), dir = v.clone().divideScalar(s); this.bang(at, dir, s); P.punch(f, 'torso', at, _e.copy(dir), q.kind === 'car' ? 9 : s > 8 ? 9 : 1.7); this.hurt(q, at, dir.negate(), s * 0.7); H.buzz(q.h, 1, 120); return true; }
    const F = H.folk; if (F) for (const c of this.people) { if (c === q.c || !c.rag || c.down || c === H.g.player.me || c.id === SOFT) continue; const R = c.rag.root, x = R.x - _p.x, z = R.z - _p.z, d = Math.hypot(x, z); if (d > r + 0.45 || _p.y - this.ground(R.x, R.z) > 2.2 || x * v.x + z * v.z < 0 || !F.can(c)) continue; this.hitT = this.t + 0.25; const at = _p.clone(), dir = v.clone().divideScalar(s); this.bang(at, dir, s); F.one(c, at, dir.clone(), 'fly', clamp(s, 6, 12), 0); this.hurt(q, at, dir.negate(), s * 0.6); H.buzz(q.h, 1, 120); return true; } return false; }

  // ---------------------------------------------------------------- let go of: only a tap, and they're tied up. Otherwise away they go, with all the speed they had
  unrope(h) {
    const P = this.H.raid.P; if (P && P.unrope(h)) return true; const q = this.q[h.i]; if (!q) return false; this.q[h.i] = null; const H = this.H, l = q.l; if (l && l.on && l.hand === h) l.drop(); H.lit('parcel', false); if (q.kind === 'foe') { this.loose(q, P); return true; } if (q.kind !== 'folk') { this.haul.let(q, this); return true; }
    const c = q.c; if (!q.up) { if (q.took) this.free(c, 0.5); if (c.id !== SOFT && this.ok(c)) this.T.parcels.wrap(c, h); return true; } if (c.state !== 'grabbed') return true; const o = this.off3(q, 9, 16.5); c.rag.pos('chest', _b);
    if (o > 0 && !q.sticky) { const n = Math.hypot(_a.x, _a.z) || 1, k = this.safe(_b, _a.x / n, _a.z / n, n, _a.y); _a.set(k.x, k.y, k.z); } c.released(); c.rag.flung = true; if (o > 0) { _a.sub(q.v); for (const p of c.rag.list) { const b = p.body.velocity; b.x += _a.x; b.y += _a.y; b.z += _a.z; } H.noise('twang', _b, 1); H.noise('whoosh', _b, 0.7); H.buzz(h, 1, 150); H.did('throw'); this.air.push({ kind: 'folk', c, h, t: 0, v: V(), was: V(), sticky: !!q.sticky }); } this.gone(c, q.from); return true; }
  gone(c, from) { if (!this.away.some(a => a.c === c)) this.away.push({ c, ...from, t: 0, up: 0 }); }
  // -> how fast it goes, 0 if it's only let down gently; and which way, in _a (goes). Its own speed first, and what his hand was doing on top of that. (A flick's a good one. And never back into your own face: round the side of you)
  off3(q, least, most) {
    const H = this.H; this.mid(q, _b); if (H.xr) { _a.copy(q.v).multiplyScalar(1.08); const s = Math.max(q.pv.length(), q.h.vel.length()); if (s > 0.9) _a.addScaledVector(q.pv.length() > q.h.vel.length() ? q.pv : q.h.vel, 1.7); let sp = _a.length(); if (sp < 2.4) return 0; if (sp < least && s > 1.6) _a.multiplyScalar(least / sp); } else _a.copy(H.look).multiplyScalar(least + 4).addScaledVector(q.v, 0.3);
    let x = _a.x, z = _a.z; const n = Math.hypot(x, z) || 1e-3; _c.subVectors(_b, H.eye).setY(0).normalize(); if ((x * _c.x + z * _c.z) / n < -0.45) { const w = _c.z * x - _c.x * z > 0 ? 1 : -1; x = _c.z * w * n; z = -_c.x * w * n; } _a.set(x, clamp(_a.y + 1.6, Math.min(4, n * 0.3), 9.5), z); const sp = _a.length(); if (sp > most) _a.multiplyScalar(most / sp); return Math.min(sp, most); }
  loose(q, P) {
    const { M, h } = q, f = M.f, H = this.H; if (!f.alive || !P) return; if (!q.up) { if (M.st === 'tied' || q.st === 'tied') P.pull(M, h); else P.wrap(M, h); return; } const s = this.off3(q, 11, M.K.heavy ? 17 : 22), o = f.tow; f.tow = null; if (!s) _a.copy(q.v); f.air = { q: o ? o.q.clone() : new THREE.Quaternion(), v: V(), w: V(), t: 0 }; const v = _a.clone(); P.throw(M, v); if (f.air && f.air.w) f.air.w.copy(q.w); M.sticky = !!q.sticky; if (!s) return; H.noise('twang', f.pos, 1); H.buzz(h, 1, 150); H.did('parcel'); P.R.say(M, 'raid.launch', { must: !P.launched }); P.launched = true; }
  // (somebody on their way through the air: whoever they fly into, goes over. And if it's to a wall, and he's said so, that's where they stay)
  flying(dt) { for (let i = this.air.length - 1; i >= 0; i--) { const q = this.air[i], c = q.c, r = c.rag; q.t += dt; if (q.t > 2.6 || !r || r.mode !== 'ragdoll' || c.state !== 'ko' || c.gone) { this.air.splice(i, 1); continue; } r.vel('chest', q.v); if (this.stuck && q.sticky && this.stuck.lands(q, dt)) { this.air.splice(i, 1); continue; } if (q.t > 0.12 && this.sweep(q)) this.air.splice(i, 1); } }
  // how hard, and which way, so that they come down somewhere they can get up from: on the ground, on the map, and dry. (Sooner round a bit to one side, or up in a lob, than a feeble one)
  safe(p, x, z, out, up) {
    const O = this.H.g.room.outer || this.H.g.room.bounds, B = this.H.body, W = this.T.world, o = this.hop || (this.hop = { x: 0, y: 0, z: 0 }); for (let pass = 0; pass < 3; pass++) for (const a of TURN) for (let k = pass < 2 ? 1 : 0.49; k > (pass < 2 ? 0.6 : 0.3); k -= 0.17) { if (!pass && Math.abs(a) > 0.9) break; const c = Math.cos(a), s = Math.sin(a), vx = (x * c - z * s) * out * k, vz = (x * s + z * c) * out * k, vy = up + (1 - k) * 5, f0 = B.floor(p.x, p.z), T = (vy + Math.sqrt(vy * vy + 2 * GR * Math.max(0.1, p.y - f0))) / GR; let good = true;
      for (let i = 1; i <= 10 && good; i++) { const t = T * i / 10, X = p.x + vx * t, Z = p.z + vz * t, Y = p.y + vy * t - GR * t * t / 2, f = B.floor(X, Z); if (O && (X < O.x0 + 5 || X > O.x1 - 5 || Z < O.z0 + 5 || Z > O.z1 - 5) || f < -0.35) good = false; else { const h = W.top(X, Z); if (h > f + 0.6 && (i > 8 || Y < h + 0.6)) { if (h > Y + 1.3 && Y < 4.5) break; good = false; } } } if (good) { o.x = vx; o.y = vy; o.z = vz; return o; } }
    o.x = x * 1.5; o.y = 3; o.z = z * 1.5; return o; }
  // up again, with something to say; and once you're not looking, they're back where they were. (The neighbours walk home by themselves: npc.js)
  back(dt) {
    for (let i = this.away.length - 1; i >= 0; i--) { const a = this.away[i], c = a.c, r = c.rag; a.t += dt; if (!r || !r.group.parent || c.gone) { this.away.splice(i, 1); continue; } if (c.down || r.mode !== 'anim') { a.up = 0; if (a.t > 0.5 && c.pendingLine && !c.neighbour) c.pendingLine = null; continue; }
      if (!a.up) this.H.say('soft', { who: c }); a.up += dt; if (c.neighbour) { this.away.splice(i, 1); continue; } const far = Math.hypot(r.root.x - a.x, r.root.z - a.z); if (far < 3) { this.away.splice(i, 1); continue; } if (a.up < 3) continue; const e = this.H.eye, L = this.H.look, seen = (x, z) => { const X = x - e.x, Z = z - e.z, d = Math.hypot(X, Z) || 1; return d < 45 && (X * L.x + Z * L.z) / d / (Math.hypot(L.x, L.z) || 1) > 0.35; };
      if ((seen(r.root.x, r.root.z) || seen(a.x, a.z)) && a.up < 40) continue; this.home(a); this.away.splice(i, 1); } }
  home(a) { const c = a.c; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; } c.moveTarget = null; c.path = null; c.glide = null; c.rag.placeAt(a.x, a.z, a.yaw); this.free(c, 1); }
  // (the suit's off, or he's caught up in something else)
  stop() { for (const q of this.q) if (q) { this.q[q.h.i] = null; if (q.l && q.l.on) q.l.drop(); if (q.kind === 'folk') { if (q.up) { if (q.c.state === 'grabbed') q.c.released(); this.gone(q.c, q.from); } else if (q.took) this.free(q.c); } else if (q.kind === 'foe') { q.M.f.tow = null; if (q.M.f.alive && q.up) { q.M.F.hold(q.M.f, false); q.M.reel(0.8); } } else this.haul.let(q, this, true); } if (this.tugs) { if (this.tugs.l.on) this.tugs.l.drop(); this.tugs = null; } this.clap = 0; }
  off() { this.stop(); this.lock.off(); this.air.length = 0; if (this.stuck) this.stuck.off(); if (this.haul) this.haul.off(); for (const a of this.away) if (a.c.rag && !a.c.down && a.c.rag.mode === 'anim' && !a.c.neighbour) this.home(a); this.away.length = 0; }
  dispose() { this.lock.dispose(); if (this.stuck) this.stuck.dispose(); }
}
