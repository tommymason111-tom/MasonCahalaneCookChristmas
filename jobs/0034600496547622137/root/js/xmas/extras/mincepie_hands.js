// THE TINY MINCE PIE, WHAT YOU CAN TAKE HOLD OF DOWN THERE (mincepie.js). You're a thirtieth of the size, but your hands still work: anybody by the shoe, the trouser leg or whatever's in reach (over they go,
// away from you, and you can drag them about), food and things (held out in front of you: they're as big as a car), doors as ever.
//
// Everything about a hand was measured in metres for somebody full size: how near counts as touching, how hard a throw is, where a thing sits in your fist. So for as long as you're small, the few places the
// game asks are answered from here instead (swap), and put back exactly as they were when you grow (back). player.tiny is this, for main.js to ask
//   aim()        a screen: what GRAB would take: { c } somebody, { it } food, { e } a thing, null        button()  GRAB / THROW's been pressed        tap(ray)  they've tapped
//   mouth(it)    how far what's in your hand is from your mouth: it only counts when you mean it to (it's never more than an inch from you)
//   away(p)      how far a point is from the nearest bit of anybody (their shoes as well), less than nothing if it's inside: they're as solid as the furniture (mincepie.js room())
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { foodSize } from '../../foods.js';
import { sfx } from '../../audio.js';

const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PEOPLE = 0.085, ROUND = 0.1, THINGS = 0.2, TOUCH = 0.022, FORCE = 1500, FROM = 0.5;      // (metres: how far off you can take hold of somebody, somebody who isn't quite where you're looking, and a thing, on a screen; how near your hand has to be in the headset. FORCE: how hard the hold pulls. FROM: how much of a throw you've kept)
const _p = V(), _l = V(), _w = V(), _d = V(), _n = V(), _f = V(), _u = V(), _at = V(), _to = V(), _q = new THREE.Quaternion(), _r = new THREE.Ray(), _box = new THREE.Box3(), HIT = { c: null, part: null, d: 0, at: V() }, Y = new THREE.Vector3(0, 1, 0);

// how far a point (in that part's own space, from its middle) is from the part: a box along the bone, a ball for a head
function gap(D, l) { if (D.sphere) return l.length() - D.sphere; const h = D.half; let x, y, z; if (D.t) { y = l.dot(D.dir); const s = l.lengthSq() - y * y; x = Math.sqrt(Math.max(0, s)); z = 0; } else { x = Math.abs(l.x); y = l.y; z = Math.abs(l.z); } const ax = x - h[0], ay = Math.abs(y) - h[1], az = D.t ? -9 : z - h[2], o = Math.hypot(Math.max(0, ax), Math.max(0, ay), Math.max(0, az)); return o > 0 ? o : Math.max(ax, ay, az); }
// their shoe: from the heel to the toe, along the floor (ragdoll.js has where it is on them)
function shoe(F, D, l) { const x = l.x + D.center.x - F.ankle.x, y = l.y + D.center.y - F.sole, z = l.z + D.center.z, r = 0.042, zz = clamp(z, F.heel + r, F.toe - r); return Math.hypot(x, Math.max(0, y - 0.075, -y), z - zz) - r; }

export class Hands {
  constructor(M) { this.M = M; const E = M.E, g = this.g = E.g; this.P = g.player; this.L = E.o.loose || null; this.C = g.carrier || null; this.kept = []; this.held = new Map(); this.on = false; this.near = []; this.grip = V(); this.mineNow = null; this.go = V(); this.was = V(); this.boxes = new Map(); }
  get v() { return this.P.scale; }
  swap(o, k, fn) { if (!o) return; this.kept.push([o, k, Object.hasOwn(o, k), o[k]]); o[k] = fn; }
  start() {
    if (this.on) return; this.on = true; const T = this, P = this.P, L = this.L, C = this.C; this.boxes.clear(); this.was.copy(P.head); this.go.set(0, 0, 0);
    this.swap(P, 'tiny', this); this.swap(P, 'noGrab', false);
    // (is there anything in the way? The house's own shapes and the doors, not the full-size boxes round the furniture: you're under half of it)
    this.swap(P, 'canReach', (p) => T.clear(P.head, p)); this.swap(P, 'canGrabNow', (a, p) => T.clear(a, p) || T.clear(P.head, p)); this.swap(P, 'canReachVR', (h, p) => T.clear(h.pos, p) || T.clear(P.head, p));
    const mine = P.mine, rel = P.releaseTommy, vel = P.throwVel, thr = P.flatThrow;
    this.swap(P, 'mine', (h, k) => T.press(h) || !!(mine && mine(h, k))); this.swap(P, 'grabTommy', (h) => { T.press(h); });
    // (letting go of somebody: they're let down where they are, unless you really swung)
    this.swap(P, 'releaseTommy', (h) => { const c = h.heldWho, s = _u.copy(h.vel).sub(T.go).divideScalar(T.v), n = s.length(); rel.call(P, h); if (c && !(c.grabbedBy > 0) && n > 1.7) T.fling(c, s.multiplyScalar(Math.min(1, 2.6 / n)), Math.min(1.5, n * 0.4)); });
    // (thrown as hard as your own arm threw it, not as hard as an arm a thirtieth the size would)
    this.swap(P, 'throwVel', (h, mass, out) => { vel.call(P, h, mass, out); const s = _u.copy(h.fast.lengthSq() > h.vel.lengthSq() ? h.fast : h.vel).sub(T.go).divideScalar(T.v), n = s.length(); return n < 1.2 ? out : out.copy(s).multiplyScalar(Math.min(0.32, 2.2 / n)); });
    this.swap(P, 'flatThrow', (p = 7) => thr.call(P, p * 0.28));
    // (picked up: it comes from where it was)
    const ti = P.takeItem, fg = P.flatGrab; this.swap(P, 'takeItem', (h, it, far) => { T.got(it); ti.call(P, h, it, far); }); this.swap(P, 'flatGrab', (it) => { T.got(it); fg.call(P, it); });
    if (L) { const drop = L.drop, take = L.take; this.swap(L, 'drop', (v = null) => drop.call(L, v && P.flatMode ? v.multiplyScalar(0.25) : v)); this.swap(L, 'take', (e) => { T.got(e); take.call(L, e); }); }
    if (C) { this.swap(C, 'grab', (c) => T.lift(c)); this.swap(C, 'update', () => T.carry()); this.swap(C, 'launch', (dx, dz, v, up) => { const k = C.drop(); if (!k) return null; P.swingHand && P.swingHand(5); k.c.released(); T.fling(k.c, _u.set(dx, 0, dz).multiplyScalar(1.7 + Math.max(0, v - 3) * 0.2), 1.5); return k.c; }); }
  }
  // (let go of everything, and every one of them put back)
  back() {
    if (!this.on) return; this.on = false; const P = this.P, L = this.L, C = this.C; if (L && L.held) L.drop(); if (P.flatDrop) P.flatDrop(); for (const h of P.hands || []) if (h.held || h.heldPart || h.extra) P.release(h, true); if (C && C.who) { const k = C.drop(); if (k) k.c.released(); }
    this.held.clear(); for (const [o, k, own, was] of this.kept.reverse()) if (own) o[k] = was; else delete o[k]; this.kept.length = 0; this.near.length = 0; this.boxes.clear(); P.gripWorld = null; P.extraPose = null; }

  // ---------------- who's near, and what's in the way ----------------
  clear(a, b) { const d = a.distanceTo(b), S = this.g.solid; if (d < 0.02) return true; if (S && S.hits(a, b, d - 0.018)) return false; _r.origin.copy(a); _r.direction.subVectors(b, a).normalize(); for (const D of this.M.doors) if (D.rayHit(_r) < d - 0.02) return false; return true; }
  // (each picture, once: whoever's within a couple of steps of you, theirs)
  round() { const h = this.P.head, A = this.P.cast || this.g.cast, N = this.near; N.length = 0; for (const c of A) { const r = c.rag; if (!r || !r.mesh) continue; const b = r.parts.pelvis.body.position; if (Math.abs(b.x - h.x) < 1.3 && Math.abs(b.z - h.z) < 1.3 && Math.abs(b.y - h.y) < 2.4) N.push(c); } return N; }
  // the bit of anybody nearest to p, if it's within r: HIT { c, part, d, at }. (dir: only what's that way from p)
  // (wide: anybody who isn't behind you, however far up or down it is, and anybody you're touching. Right up against a shoe, the nearest bit of it's hardly ever dead ahead)
  find(p, r, dir = null, wide = false) {
    let b = null; for (const c of this.near) for (const part of c.rag.list) { const B = part.body, D = part.def; if (Math.hypot(B.position.x - p.x, B.position.y - p.y, B.position.z - p.z) > part.radius * 1.8 + r + 0.2) continue;
      _q.set(B.quaternion.x, B.quaternion.y, B.quaternion.z, B.quaternion.w).invert(); _l.set(p.x - B.position.x, p.y - B.position.y, p.z - B.position.z).applyQuaternion(_q); let d = gap(D, _l); const F = c.rag.footAxes && c.rag.footAxes[part.name]; if (F) d = Math.min(d, shoe(F, D, _l)); if (d > r || (b && d >= b.d)) continue;
      if (dir) { this.onto(c, part, _l, d, p, _w); _d.subVectors(_w, p); if (wide) { if (d > 0.03 && _d.x * dir.x + _d.z * dir.z < -0.2 * Math.hypot(_d.x, _d.z) * Math.hypot(dir.x, dir.z)) continue; } else if (_d.lengthSq() > 1e-6 && _d.normalize().dot(dir) < 0.35) continue; } b = HIT; b.c = c; b.part = part; b.d = d; }
    if (b) { const B = b.part.body; _q.set(B.quaternion.x, B.quaternion.y, B.quaternion.z, B.quaternion.w).invert(); _l.set(p.x - B.position.x, p.y - B.position.y, p.z - B.position.z).applyQuaternion(_q); this.onto(b.c, b.part, _l, b.d, p, b.at); } return b; }
  // (from p, the nearest point on them: downhill, the way the distance falls)
  onto(c, part, l, d, p, out) { const D = part.def, F = c.rag.footAxes && c.rag.footAxes[part.name], f = (v) => (F ? Math.min(gap(D, v), shoe(F, D, v)) : gap(D, v)), e = 0.002, x = l.x, y = l.y, z = l.z; _n.set(f(l.set(x + e, y, z)) - f(l.set(x - e, y, z)), f(l.set(x, y + e, z)) - f(l.set(x, y - e, z)), f(l.set(x, y, z + e)) - f(l.set(x, y, z - e))); l.set(x, y, z); if (_n.lengthSq() < 1e-12) return out.copy(p); const B = part.body; return out.copy(p).addScaledVector(_n.normalize().applyQuaternion(_f4.set(B.quaternion.x, B.quaternion.y, B.quaternion.z, B.quaternion.w)), -d); }
  away(p) { let m = 9; for (const c of this.near) { if (c === this.mineNow) continue; for (const part of c.rag.list) { const B = part.body, q = B.position; if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > 0.55 || q.y - p.y > part.radius + 0.35) continue; _q.set(B.quaternion.x, B.quaternion.y, B.quaternion.z, B.quaternion.w).invert(); _l.set(p.x - q.x, p.y - q.y, p.z - q.z).applyQuaternion(_q); const F = c.rag.footAxes && c.rag.footAxes[part.name]; m = Math.min(m, gap(part.def, _l), F ? shoe(F, part.def, _l) : 9); } } return m; }

  // ---------------- somebody ----------------
  // over they go: gently, and away from you, so they never come down on your head
  topple(c, part) {
    const up = c.rag.mode !== 'ragdoll' && !c.seated, h = this.P.head, b = c.rag.parts.pelvis.body.position; c.grabbed(part); part.grabbed = true; if (!up) return; _d.set(b.x - h.x, 0, b.z - h.z); if (_d.lengthSq() < 1e-5) _d.set(this.P.fwd.x, 0, this.P.fwd.z); _d.normalize();
    for (const [n, k] of TIP) { const q = c.rag.parts[n]; if (q) { q.body.velocity.x += _d.x * k; q.body.velocity.z += _d.z * k; } } this.g.words.show('TIMBER!', _w.copy(h).addScaledVector(_d, 0.45).setY(h.y + 0.22), '#ffd400', 0.055, 1.2); sfx('whoosh', c.pos, 0.6); this.M.oi(c); }
  fling(c, v, up) { for (const pt of c.rag.list) pt.body.velocity.set(v.x, up, v.z); }
  // (the headset: that hand's by somebody. True if it's got them)
  press(h) {
    const P = this.P; if (!h.tracked || h.held || h.heldPart || h.remoteGrab || h.extra || h.door || h.own || P.handsOff || P.menuLock || !h.body) return false; this.round(); const H = this.find(h.pos, TOUCH); if (!H) return false; const c = H.c, b = H.part.body; if (c.netDriven) return false;
    h.heldWho = c; this.topple(c, H.part); _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).invert(); _l.set(h.pos.x - b.position.x, h.pos.y - b.position.y, h.pos.z - b.position.z).applyQuaternion(_q); h.body.position.set(h.pos.x, h.pos.y, h.pos.z);
    h.joint = new CANNON.PointToPointConstraint(h.body, new CANNON.Vec3(h.pos.x - h.palm.x, h.pos.y - h.palm.y, h.pos.z - h.palm.z), b, new CANNON.Vec3(_l.x, _l.y, _l.z), FORCE); this.g.physics.world.addConstraint(h.joint); h.heldPart = H.part; h.pulse(0.8, 60); return true; }
  // (a screen: by whatever you're nearest)
  lift(c) {
    const C = this.C, g = this.g, P = this.P; if (C.k) C.drop(); this.round(); _p.copy(P.head); const all = this.near; this.near = [c]; const H = this.find(_p, 0.6); this.near = all; if (!H) return;
    if (!C.carryBody) { C.carryBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 }); C.carryBody.addShape(new CANNON.Sphere(0.03)); g.physics.world.addBody(C.carryBody); }
    this.grip.copy(H.at); C.carryBody.position.set(H.at.x, H.at.y, H.at.z); this.topple(c, H.part); const b = H.part.body; _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).invert(); _l.set(H.at.x - b.position.x, H.at.y - b.position.y, H.at.z - b.position.z).applyQuaternion(_q);
    const joint = new CANNON.PointToPointConstraint(C.carryBody, new CANNON.Vec3(0, 0, 0), b, new CANNON.Vec3(_l.x, _l.y, _l.z), FORCE); g.physics.world.addConstraint(joint); C.k = { c, part: H.part, joint, joint2: null }; P.reachFrom && P.reachFrom(H.at); g.sfx('pickup', null, 0.6); }
  carry() { const C = this.C, k = C.k; if (!k) return; this.hold(_to); const B = C.carryBody, dt = this.dt || 1 / 60, u = Math.min(1, dt * 7); this.grip.lerp(_to, u); B.velocity.set((this.grip.x - B.position.x) / dt, (this.grip.y - B.position.y) / dt, (this.grip.z - B.position.z) / dt); B.position.set(this.grip.x, this.grip.y, this.grip.z); if (k.c.state !== 'grabbed') C.drop(); }
  // where your hand is, on a screen: just in front of you, a bit to the right, waist high
  hold(out) { const P = this.P, v = this.v, f = _f.set(P.fwd.x, 0, P.fwd.z).normalize(); return out.set(P.head.x + (f.x * 0.62 - f.z * 0.16) * v, this.M.fy + 0.62 * v + (P.jumpY || 0) * v, P.head.z + (f.z * 0.62 + f.x * 0.16) * v); }

  // ---------------- a screen: what's in reach, GRAB and a tap ----------------
  aim(from = this.P.head, dir = this.P.fwd) {
    const P = this.P, C = this.C; if (C && C.who) return null; const f = _u.copy(dir); this.round(); let H = this.find(from, PEOPLE, f), b = null, s = -1; const best = H && { c: H.c, d: H.d };
    for (const it of this.g.items.items) { if (it.dead || it.heldBy || !it.obj.visible) continue; _d.subVectors(it.pos, from); const L = _d.length(), d = Math.max(0, L - it.radius); if (d > THINGS || (best && d > best.d)) continue; const k = L < 0.05 ? 1 : _d.dot(f) / L, w = k - d * 2; if (k > 0.72 && w > s && this.clear(from, it.pos)) { s = w; b = { it }; } }
    if (this.L) for (const e of this.L.list) { if (e === this.L.held || e.heldBy) continue; const c = this.L.centreOf(e, _w), D = c.distanceTo(from); if (D > THINGS + e.size * 0.87) continue; const B = this.boxOf(e), d = B.distanceToPoint(from); if (d > THINGS || (best && d > best.d)) continue; _r.origin.copy(from); _r.direction.copy(f); const at = _r.intersectBox(B, _to), k = at ? 1 : _d.subVectors(c, from).dot(f) / Math.max(D, 1e-4), w = k - d * 2 - Math.min(0.3, e.size * 0.1); if (k > 0.72 && w > s && (d < 0.004 || this.clear(from, at || B.clampPoint(from, _to)))) { s = w; b = { e }; } }
    if (!b && !best && dir === P.fwd && (H = this.find(from, ROUND, f, true))) return { c: H.c, d: H.d }; return b || best; }      // (GRAB's never pressed for nothing with somebody stood right by you)
  boxOf(e) { let q = this.boxes.get(e); const p = e.mesh.position; if (!q || q.x !== p.x || q.y !== p.y || q.z !== p.z) { this.boxes.set(e, q = { x: p.x, y: p.y, z: p.z, B: (q && q.B) || new THREE.Box3() }); q.B.setFromObject(e.mesh); } return q.B; }
  hint(t) { const H = this.M.E.o.touch; if (H && H.hint) H.hint(t); }
  button() {
    const P = this.P, C = this.C, L = this.L, g = this.g; if (C && C.who) { _d.set(P.fwd.x, 0, P.fwd.z).normalize(); const c = C.launch(_d.x, _d.z, 3 + (P.sprint ? 3 : 0), 3); if (c) { sfx('throw', c.pos, 1); g.words.show('THROW!', _w.copy(P.head).addScaledVector(_d, 0.5).setY(P.head.y + 0.2), '#ff5a36', 0.055, 1.1); } return; }
    if (L && L.held) { L.throw(); return; } if (P.flatHolder && P.flatHolder.held) { P.flatThrow(); return; } this.take(this.aim()); }
  take(r) { if (!r) { this.hint('Nothing in reach: go right up to a shoe, or something on the floor'); return; } if (r.c) this.C.grab(r.c); else if (r.e) this.L.grab(r.e); else this.P.flatGrab(r.it); }
  tap(ray) { const P = this.P, busy = (this.C && this.C.who) || (this.L && this.L.held) || (P.flatHolder && P.flatHolder.held), r = busy ? null : this.aim(ray.origin, ray.direction); if (r) return this.take(r), true; const R = this.g.room; if (R.doorTap && R.doorTap(ray, 2.5)) return true; if (!busy) this.hint('Too far: go right up to it'); return true; }

  // ---------------- what's in your hands: it's far bigger than you are, so it's held by its near edge, out in front ----------------
  mouth(it) { const P = this.P; if (P.flatHolder && P.flatHolder.held === it) return P.flatEatT > 0.2 ? 0 : 9; for (const h of P.hands) if (h.held === it) return h.pos.distanceTo(P.mouth) < 0.17 * this.v ? 0 : 9; return 9; }
  // (which way it goes from your hand: straight on from you)
  out(at) { const h = this.P.head; _d.set(at.x - h.x, 0, at.z - h.z); if (_d.lengthSq() < 1e-7) _d.set(this.P.fwd.x, 0, this.P.fwd.z); _d.normalize(); if (this.P.flatMode) { const x = _d.x, z = _d.z; _d.set(x * 0.86 - z * 0.51, 0, z * 0.86 + x * 0.51); } return _d; }      // (on a screen, off to the right a bit, so you can see where you're going)
  ease(x, q, at) { if (q.t >= 1) return; q.t = Math.min(1, q.t + (this.dt || 1 / 60) / 0.22); const k = q.t * q.t * (3 - 2 * q.t); at.lerpVectors(q.from, at, k); }
  putItem(it, at) { const o = it.obj, z = foodSize(it.type), c = o.children[0], s = o.scale.y, q = this.held.get(it), d = this.out(at), low = ((c ? c.position.y : 0) + z.low) * s, tall = z.h * s, y = Math.max(this.M.fy + 0.003, at.y - tall * 0.45); _to.set(at.x + d.x * (z.wide * s + 0.002), y - low, at.z + d.z * (z.wide * s + 0.002)); if (q) this.ease(it, q, _to); o.position.copy(_to); o.quaternion.setFromAxisAngle(Y, Math.atan2(d.x, d.z)); }
  putThing(e, at) { const L = this.L, q = this.held.get(e), d = this.out(at), S = e.shape && e.shape.size, a = Math.atan2(d.x, d.z); _f4.setFromAxisAngle(Y, a - q.yaw).multiply(q.q); let n = e.size / 2, up = e.halfY || e.size / 2;
    if (S) { _q.copy(_f4).invert(); _n.copy(d).applyQuaternion(_q); n = (Math.abs(_n.x) * S.x + Math.abs(_n.y) * S.y + Math.abs(_n.z) * S.z) / 2; _n.set(0, 1, 0).applyQuaternion(_q); up = (Math.abs(_n.x) * S.x + Math.abs(_n.y) * S.y + Math.abs(_n.z) * S.z) / 2; }
    _to.set(at.x + d.x * (n + 0.002), Math.max(this.M.fy + 0.003 + up, at.y + up * 0.1), at.z + d.z * (n + 0.002)); this.ease(e, q, _to); e.snap = null; L.place(e, _to, _f4); }

  // ---------------- each picture (after the game's own: it's put where you really hold it) ----------------
  update(dt) {
    this.dt = Math.max(1e-3, dt); const P = this.P, L = this.L, C = this.C, H = this.held; this.round(); _w.subVectors(P.head, this.was).divideScalar(this.dt); if (_w.lengthSq() < 4) this.go.lerp(_w, Math.min(1, this.dt * 14)); this.was.copy(P.head);      // (go: how fast you're walking. That isn't your arm throwing something)
    this.mineNow = C && C.who || null; for (const h of P.hands) if (h.heldWho) this.mineNow = h.heldWho;
    // (nobody walks through you, or off out of reach because you're there: whoever's coming your way goes round. Whoever's stood still stays put)
    for (const c of this.near) { const r = c.rag, m = r.moveVel; if (r.mode !== 'anim' || c.seated || c.glide || !m) continue; const sp = Math.hypot(m.x, m.z); if (sp < 0.08) continue; const dx = P.head.x - r.root.x, dz = P.head.z - r.root.z, on = (dx * m.x + dz * m.z) / sp; if (on < -0.05 || on > 0.8) continue; const s = (dx * m.z - dz * m.x) / sp, q = 0.24 - Math.abs(s); if (q > 0) { const k = Math.min(q, 0.5 * this.dt) * (s < 0 ? 1 : -1) / sp; r.root.x += m.z * k; r.root.z -= m.x * k; } }
    for (const x of H.keys()) if (!(x.heldBy || (L && L.held === x))) H.delete(x);
    const F = P.flatHolder; let g = null; if (P.flatMode) { if (F && F.held && !F.held.dead) { this.got(F.held); g = this.hold(this.grip); this.putItem(F.held, g); } else if (L && L.held && !L.looking) { this.got(L.held); g = this.hold(this.grip); this.putThing(L.held, g); P.twoHands = null; P.handAway = false; P.holdSize = 0; } else if (C && C.k) g = this.grip; }
    for (const h of P.hands) if (h.tracked) { if (h.held && !h.held.dead) { this.got(h.held); this.putItem(h.held, h.pos); } else if (h.extra && h.extra.mesh && h.extra.shape) { this.got(h.extra); this.putThing(h.extra, h.pos); } }
    if (g && P.flatEatT < 0) { (P.gripWorld || (P.gripWorld = V())).copy(g); P.extraPose = null; } else if (P.gripWorld) P.gripWorld = null; }
  got(x) { if (this.held.has(x)) return; if (x.obj) this.held.set(x, { t: 0, from: x.obj.position.clone() }); else this.held.set(x, { t: 0, from: this.L.centreOf(x, V()), q: x.mesh.getWorldQuaternion(new THREE.Quaternion()), yaw: this.yawNow() }); }
  yawNow() { const f = this.P.fwd; return Math.atan2(f.x, f.z); }
}
const TIP = [['pelvis', 0.35], ['chest', 0.9], ['head', 1.2]], _f4 = new THREE.Quaternion();
