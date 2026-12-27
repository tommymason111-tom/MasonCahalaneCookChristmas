// GLUE ON THE SEAT (glue.js): squeeze the tube on a chair and somebody'll be along to sit in it. They have a nice sit down, they go to get up, and the seat's coming with them: they waddle
// about bent double with it stuck to their bottom, heaving at it, till it goes off with a pop. (The whole chair, if it's one of the few light enough to be picked up; the rest are part of the house,
// and it's the cushion that comes.)
//   P = new Prank(glue)   P.over(point) / P.under(ray) -> a seat   P.squeeze(seat)   P.update(dt)   P.off(now)
import * as THREE from 'three';
import { TheirHands } from '../favhands.js';
import { SAY } from './glue_say.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = THREE.MathUtils.clamp, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (t) => t * t * (3 - 2 * t);
const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), WALKS = 15, TIP = 0.72;

// a blob of it, in a few puddles; and the cushion
function puddle() {
  const P = [], N = [], I = []; for (const [x, z, r] of [[0, 0, 0.062], [0.07, 0.03, 0.036], [-0.06, 0.045, 0.030], [-0.035, -0.06, 0.040], [0.055, -0.055, 0.022], [0.105, 0.0, 0.014], [-0.1, -0.02, 0.016]]) { const o = P.length / 3; for (let j = 0; j <= 4; j++) { const a = j / 4 * Math.PI / 2; for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, w = r * (1 + 0.12 * Math.sin(t * 3 + x * 90)), s = Math.sin(a), h = r * 0.16; P.push(x + Math.cos(t) * s * w, Math.cos(a) * h, z + Math.sin(t) * s * w); const n = _a.set(Math.cos(t) * s * 0.5, Math.cos(a) + 0.15, Math.sin(t) * s * 0.5).normalize(); N.push(n.x, n.y, n.z); if (j < 4) { const k = (i + 1) % 14, A = o + j * 14; I.push(A + i, A + k, A + 14 + i, A + k, A + 14 + k, A + 14 + i); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
function pad() {
  const g = new THREE.SphereGeometry(1, 28, 16), p = g.attributes.position, sq = (v, e) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < p.count; i++) { const x = sq(p.getX(i), 0.42), z = sq(p.getZ(i), 0.42), y = sq(p.getY(i), 0.8), m = Math.max(Math.abs(x), Math.abs(z)); p.setXYZ(i, x * 0.215, y * 0.052 * (1 - 0.55 * m ** 5), z * 0.215); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9c1f2c, roughness: 0.92, metalness: 0 })); m.castShadow = m.receiveShadow = true; m.userData.live = true; m.name = 'a squashed cushion'; m.visible = false; return m; }

export class Prank {
  constructor(G) { this.G = G; this.g = G.g; this.E = G.E; this.s = null; this.T = null; this.t = 0; this.told = false; }
  get seats() { const L = this.g.life; return (L && L.seats) || []; }
  top(s) { const r = this.g.room; return (r.floorAt ? r.floorAt(s.x, s.z) || 0 : 0) + (s.h || 0.47); }
  // the seat that spot's just over (your hand, with the tube in it), or the one this line comes down on (a tap)
  over(p) { let b = null, bd = 0.27; for (const s of this.seats) { if (s.who) continue; const y = this.top(s), d = Math.hypot(p.x - s.x, p.z - s.z); if (d < bd && p.y > y - 0.1 && p.y < y + 0.4) { bd = d; b = s; } } return b; }
  under(ray, most) { let b = null, bd = most; if (ray.direction.y > -0.05) return null; for (const s of this.seats) { if (s.who) continue; const t = (this.top(s) - ray.origin.y) / ray.direction.y; if (t < 0.2 || t > bd) continue; if (Math.hypot(ray.origin.x + ray.direction.x * t - s.x, ray.origin.z + ray.direction.z * t - s.z) < 0.24) { bd = t; b = s; } } return b; }
  // is there one near enough to be worth a mention?
  close() { const h = this.g.player.head; return this.seats.some(s => !s.who && Math.hypot(s.x - h.x, s.z - h.z) < 1.6 && Math.abs(this.top(s) + 1.1 - h.y) < 0.6); }
  // the chair itself, if it's one that can be picked up
  chair(s) { return s.id === undefined ? null : (this.g.room.loose || []).find(e => (e.seatIds ? e.seatIds.includes(s.id) : e.seatId === s.id) && !e.heldBy && (e.size || 1) < 1.5 && (e.seatIds ? e.seatIds.length : 1) < 2) || null; }
  squeeze(s) {
    if (this.s || this.T) return false; const y = this.top(s); if (!this.blob) { this.blob = new THREE.Mesh(puddle(), this.G.mat); this.blob.userData.live = true; this.blob.raycast = () => {}; this.blob.renderOrder = 2; this.g.scene.add(this.blob); }
    if (!this.chair(s) && !this.pad) { const m = this.pad = pad(); this.g.scene.add(m); this.E.ready(m).catch(() => {}); this.padE = { mesh: m, kind: 'soft', name: 'a squashed cushion', mass: 0.3, heldBy: this.G.shut }; this.g.room.loose.push(this.padE); this.G.L.refresh(); this.padE.restQ = new THREE.Quaternion(); }      // (restQ: which way up it settles, loose.js: noted when a thing's picked up, and this never is)
    this.s = s; this.t = 0; this.asks = 0; this.wait = 2.5; const b = this.blob; b.visible = true; b.position.set(s.x, y + 0.004, s.z); b.rotation.y = rnd(0, 6); b.scale.setScalar(0.2); this.G.sound('squirt', b.position); this.g.crumbs.burst(b.position, ['#ffffff', '#e4f4ff', '#cfe9f7'], 12, 0.8); this.G.word2('SQUIDGE!', b.position, 0.14); this.G.buzz(0.7, 80); return true; }

  update(dt) {
    if (this.s) this.waiting(dt, this.s); if (this.T) this.stuck(dt, this.T); }
  // somebody'll want a sit down in a minute: whoever's nearest, and free
  waiting(dt, s) {
    this.t += dt; const g = this.g, L = g.life, b = this.blob; if (b.scale.x < 1) b.scale.setScalar(Math.min(1, b.scale.x + dt * 1.6)); if (s.who === 'gone' || this.t > 240) { b.visible = false; this.s = null; return; }
    for (const c of g.cast) if (c.seated && !c.glide && !c.down && c.rag.mode === 'anim' && Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z) < 0.3) { this.s = null; b.visible = false; this.T = { c, s, st: 'sat', t: 0, k: 0, rel: V(), q: new THREE.Quaternion(), at: null, vx: 0, vz: 0, heave: rnd(2.5, 4), h: 0, say: 0 }; if (c.life && c.life.k === 'sit') c.life.until = 1e12; c.nextMove = 1e9; c.say(pick((SAY[c.id] || SAY._).sat || SAY._.sat), 4); return; }
    if ((this.wait -= dt) > 0 || s.who) return; this.wait = 9; if (this.asks++ > 12) return; let w = null, wd = 14; for (const c of g.cast) { if (!L.ready(c) || c.seated || !this.G.folk.can(c)) continue; const d = Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z); if (d < wd) { wd = d; w = c; } }
    if (w) { L.release(w); s.who = w; w.life = { k: 'sit', seat: s, go: 0, sat: false, until: L.t + 60 }; w.nextMove = 6; } }
  // up they get, and it comes too
  rise(T) {
    const c = T.c, R = c.rag, e = T.e = this.chair(T.s) || this.padE; if (!e || (e.heldBy && e.heldBy !== this.G.shut) || this.G.L.held === e) { this.spare(T); return; } this.G.L.flying.delete(e); const own = e === this.padE; R.pos('pelvis', _a); T.yaw = R.yaw; _q.setFromAxisAngle(Y, -R.yaw);
    if (own) { T.rel.set(0, -0.135, -0.03); T.q.identity(); e.mesh.visible = true; } else { c.seated = false; const who = T.s.who; T.s.who = null; this.G.L.take(e); T.s.who = who; T.rel.copy(e.mesh.position).sub(_a).applyQuaternion(_q); T.q.copy(_q).multiply(e.mesh.quaternion); c.seated = true; }
    e.heldBy = this.G.shut; e.snap = null; T.own = own; const L = this.g.life; L.release(c); T.s.who = own ? null : 'gone'; c.active = false; c.wrapped = true; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; T.st = 'up'; T.t = 0; T.act = (dt) => this.waddle(T, dt); T.hands = new TheirHands(c, (dt) => this.grip(T, dt)); this.G.sound('stretch', _a); }
  // where it is, from their hips: tipped up behind them as they bend
  carry(T) { const R = T.c.rag, m = T.e.mesh, k = ease(T.k); R.pos('pelvis', _a); _q.setFromAxisAngle(Y, R.yaw).multiply(_q2.setFromAxisAngle(X, k * TIP + T.h * 0.10)); m.position.copy(T.rel); m.position.z -= k * 0.03; m.position.applyQuaternion(_q).add(_a); m.quaternion.copy(_q).multiply(T.q); m.updateMatrixWorld(true); }
  grip(T, dt) { const H = T.hands, R = T.c.rag; if (!H) return; R.pos('pelvis', _a); _q.setFromAxisAngle(Y, R.yaw).multiply(_q2.setFromAxisAngle(X, ease(T.k) * TIP)); const full = T.c.stick && T.c.stick.mode === 'hand'; for (const sd of ['L', 'R']) { const x = sd === 'L' ? 1 : -1, t = H[sd]; if (sd === 'R' && full) continue; t.on = 'palm'; t.at.set(x * 0.235, -0.13 - 0.02 * T.h, 0.04 - 0.03 * T.h).applyQuaternion(_q).add(_a); t.along.set(-x * 0.15, -0.55, -0.6).applyQuaternion(_q2.setFromAxisAngle(Y, R.yaw)).normalize(); t.thumb.set(-x * 0.2, 0.2, 1).applyQuaternion(_q2).normalize(); t.pole.set(x * 0.8, 0.1, -0.6).applyQuaternion(_q2).normalize(); t.w = clamp(T.k * 1.4 - 0.3, 0, 1); H.fingers(sd, dt, 0.55, 0.6, 0.6, 0.6, 0.3); } }
  waddle(T, dt) {
    if (dt <= 0) return; const c = T.c, R = c.rag, p = R.root, nv = this.g.room.nav; T.w = (T.w || 0) + dt; let want = 0;
    if (T.h > 0.02 || T.heaving) want = 0; else { if (!T.at || (T.at.t -= dt) < 0 || Math.hypot(T.at.x - p.x, T.at.z - p.z) < 0.3) { T.at = null; const L = this.g.life; for (let i = 0; i < 24 && !T.at; i++) { const a = R.yaw + rnd(-1.7, 1.7) * (0.4 + i / 14), d = rnd(1, 2.6), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; let ok = !L || L.allowed(x, z); if (nv) for (let t = 0.35; ok && t <= 1; t += 0.13) { const k = nv.idx(p.x + (x - p.x) * t, p.z + (z - p.z) * t); ok = k >= 0 && !!nv.free[k]; } if (ok) T.at = { x, z, t: d / 0.55 + 1 }; } if (!T.at) T.at = { x: p.x, z: p.z, t: 1 }; } want = Math.hypot(T.at.x - p.x, T.at.z - p.z) > 0.3 ? 0.78 : 0; }
    if (want) c.turnTo(Math.atan2(T.at.x - p.x, T.at.z - p.z), dt, 3.2); const go = want && Math.abs(turn(Math.atan2(T.at.x - p.x, T.at.z - p.z) - R.yaw)) < 0.9 ? want : 0; T.v = (T.v || 0) + (go - (T.v || 0)) * Math.min(1, dt * 6); R.moveVel.set(Math.sin(R.yaw) * T.v, 0, Math.cos(R.yaw) * T.v); if (T.v > 0.06) c.walkPose(dt, T.v); else c.setIdlePose(c.t);
    // bent double, rocking from foot to foot; and a good heave at it now and then
    if (T.heaving) { T.heaving -= dt; if (T.heaving <= 0) { T.heaving = 0; } T.h = Math.sin(clamp(1 - T.heaving / 1.3, 0, 1) * Math.PI) * (1 + 0.2 * Math.sin(T.w * 38)); } else { T.h *= Math.exp(-dt * 8); if ((T.heave -= dt) < 0) { T.heave = rnd(3, 4.5); T.heaving = 1.3; R.pos('pelvis', _a); this.G.sound('stretch', _a); } }
    const k = ease(T.k), sway = Math.sin(T.w * 6.4) * 0.07 * Math.min(1, T.v * 1.6); c.crouchK = 0.52 * k + 0.12 * Math.max(0, T.h); R.pose.pelvis.premultiply(_q.setFromAxisAngle(X, 0.42 * k)); R.pose.chest.premultiply(_q.setFromAxisAngle(X, (0.62 - 0.35 * T.h) * k)).multiply(_q2.setFromAxisAngle(_b.set(0, 0, 1), sway)); }
  stuck(dt, T) {
    const c = T.c, R = c.rag; T.t += dt; const lost = c.gone || c.down || R.mode !== 'anim' || (this.g.carrier && this.g.carrier.who === c) || !this.g.cast.includes(c);
    if (T.st === 'sat') { if (lost || !c.seated) { this.spare(T); return; } if (T.t > 3.2) this.rise(T); return; }
    if (lost || (T.st === 'walk' && (c.state !== 'act' || c.actUpdate !== T.act))) { this.pop(false); return; }
    T.k = Math.min(1, T.k + dt / 0.9); if (T.st === 'up') { c.nextMove = 1e9; if ((c.state === 'idle' && !c.glide && !c.seated) || T.t > 2) { c.glide = null; c.seated = false; c.state = 'act'; c.stateT = 0; c.actUpdate = T.act; T.st = 'walk'; T.t = 0; c.say(pick((SAY[c.id] || SAY._).chair || SAY._.chair), 5); T.say = rnd(5, 7); } }
    this.carry(T); if (T.st !== 'walk') return; c.slapCool = Math.max(c.slapCool || 0, 0); if ((T.say -= dt) < 0) { T.say = rnd(5, 7); c.say(pick((SAY[c.id] || SAY._).chair || SAY._.chair), 5); } if (T.t > WALKS && !T.heaving) this.pop(true); }
  // (it never got as far as that: they get up in their own time, like anybody sitting down)
  spare(T) { this.T = null; const c = T.c, L = this.g.life; if (c.life && c.life.until > 1e11) c.life.until = (L ? L.t : 0) + 6; if (c.nextMove > 1e8) c.nextMove = 6; }
  // off it comes
  pop(own) {
    const T = this.T; if (!T) return; this.T = null; const c = T.c, e = T.e, R = c.rag, y = R.yaw; if (T.hands) own ? T.hands.off() : T.hands.gone();
    if (e && e.heldBy === this.G.shut) { e.heldBy = null; e.vel = V(-Math.sin(y) * (own ? 1.5 : 0.3), own ? 1.6 : 0.2, -Math.cos(y) * (own ? 1.5 : 0.3)); e.spin = V(-Math.cos(y), 0, Math.sin(y)).multiplyScalar(own ? 2.2 : 0); e.let = true; if (!e.restQ) e.restQ = new THREE.Quaternion(); e.hit = new Set(this.g.cast); this.G.L.flying.add(e); }
    c.crouchK = 0; if (own) { R.pos('pelvis', _a); this.G.thwuck(_a, 'THWUCK!'); this.G.folk.back(c, Math.sin(y), Math.cos(y), 0.32); } else { const st = c.state, mine = c.actUpdate === T.act; this.G.folk.give(c, T.act); if (!mine) c.state = st; } }
  off(now) { if (this.T) { if (this.T.st === 'sat') this.spare(this.T); else { const T = this.T; this.pop(!now); if (now && T.e) { const e = T.e; if (e.vel) e.vel.set(0, 0, 0); } } } if (this.s) { if (this.s.who && this.s.who !== 'gone' && this.s.who.life && this.s.who.life.seat !== this.s) this.s.who = null; this.s = null; } if (this.blob) this.blob.visible = false; if (now && this.padE && this.pad.visible) { const e = this.padE; this.G.L.flying.delete(e); e.vel = null; e.heldBy = this.G.shut; this.pad.visible = false; } }
  dispose() { this.off(true); if (this.blob) { this.blob.removeFromParent(); this.blob.geometry.dispose(); this.blob = null; } if (this.pad) { for (const l of [this.g.room.loose, this.G.L.list]) { const i = l.indexOf(this.padE); if (i >= 0) l.splice(i, 1); } this.pad.removeFromParent(); this.pad.geometry.dispose(); this.pad.material.dispose(); this.pad = this.padE = null; } }
}
