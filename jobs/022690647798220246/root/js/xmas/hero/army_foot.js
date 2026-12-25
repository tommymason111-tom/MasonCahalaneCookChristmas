// THE SQUAD ON FOOT (army.js says who comes when; army_mind.js what they're after): the men in black, the ones with shields, and the soldiers in green. Made up, grown-ups, faces covered, nobody's real force. They're built on the Clatterjacks' own machinery
// (foe.js), so everything a hero can do to one of those he can do to one of these: an arm, a leg or a head comes off where it's pulled or cut, they're cut in half, they're blown to bits. Where a robot has sparks they have red.
// QUICK AND OVER THE TOP, NEVER NASTY: whatever would finish one finishes him there and then, a yell and he's done. Nobody lies there, nobody begs, nothing's drawn of what's inside. And it's only ever these: nobody else in the game can be hurt like it.
//   S = new Squad(R)   await S.load()   f = S.spawn('swat' | 'shield' | 'soldier', x, z, yaw)      (the rest: foe.js)
//   S.gore       R.gore: on, all that. Off: they're knocked flying, and get up and give up, and nothing ever comes off anybody
//   S.sit(f, pos, quat)      riding in something: put there, sat down, and nothing of foe.js's own done to him till S.stand(f)
//   S.disarm(f, vel)   what's in his hands knocked out of them      S.blast(at, r, k)  somebody else's bang      S.fleck(f, point, dir, n)   S.limb(part)      raid.js's
//   IN THE HEADSET nothing red ever comes at your eyes: it goes the other way, and any that's within 0.75 m of them isn't there
import * as THREE from 'three';
import { Foes } from './foe.js'; import { shape } from './army_foot_shape.js'; import { MEN } from './army_foot_rig.js'; import { sound } from './army_sound.js'; import { shoulders } from './army_foot_moves.js'; import { blobTex } from '../../textures.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _e = V(), _q = new THREE.Quaternion(), UP = V().set(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, NEAR = 0.75, SPLATS = 12, FEET = 12, LONG = 20;
const HEARD = { slice: ['cut', 1], wrench: ['rip', 1], crash: ['cut', 1.1], clank: ['thud', 0.7], thump: ['thud', 1] };

export class Squad extends Foes {
  constructor(R) {
    // (what they're heard as: not a robot's clanks and sparks)
    const H = Object.create(R.H, { noise: { value: (id, p, k) => { const h = HEARD[id]; if (h) sound(h[0], p, h[1] * (k || 1)); else R.H.noise(id, p, k); } } }); super(H, { kinds: MEN, shape, name: 'army', most: 230, tris: 20000, bits: 2600, near: 3, mids: 4, flesh: true, crowd: 6 }); this.raid = R; this.men = []; this.pools = []; this.w0 = V(); }
  get gore() { return this.raid.gore !== false; }
  async load() {
    // (a soft dark patch under every boot, or they look to be stood on nothing: only the nearest two have a shadow off the sun)
    const o = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), FEET), G = new THREE.Group(); o.name = 'army: under their boots'; o.frustumCulled = false; o.userData.live = true; o.raycast = () => {}; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < FEET; i++) o.setMatrixAt(i, _M); G.add(o); this.under = o; await Promise.all([this.H.ready ? this.H.ready(G) : null, super.load()]); if (this.dead || !this.B) { this.bare(); return; } o.visible = false; this.H.g.scene.add(o);
    for (let i = 0; i < SPLATS; i++) { const s = this.B.take('bits', 1); if (s >= 0) this.pools.push({ s, on: false, p: V(), r: 0, t: 0, a: 0, wait: 0 }); } }
  bare() { const o = this.under; if (!o) return; this.under = null; o.removeFromParent(); o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); o.dispose(); }
  drop() { this.bare(); super.drop(); }
  boots() { const o = this.under; if (!o || !o.parent || o.parent.isGroup) return; const E = o.instanceMatrix.array; let n = 0; for (const f of this.list) { if (!f.alive || f.seat || f.air || f.tipA) continue; for (const l of f.legs) { const i = f.K.at[l.i ? 'footR' : 'footL']; if (n >= FEET || f.slot[i] < 0) continue; const p = f.P[i], y = this.floor(p.x, p.z), k = clamp(1 - (p.y - f.K.sole - y) / 0.28, 0, 1); if (k < 0.05) continue; const s = Math.sin(l.yaw), c = Math.cos(l.yaw), w = 0.34 * k, d = 0.62 * k, q = n++ * 16; E[q] = c * w; E[q + 2] = -s * w; E[q + 8] = s * d; E[q + 10] = c * d; E[q + 12] = p.x + s * 0.05; E[q + 13] = y + 0.012; E[q + 14] = p.z + c * 0.05; } } o.count = n; o.visible = n > 0; if (n) o.instanceMatrix.needsUpdate = true; }
  spawn(kind, x, z, yaw = 0) { const f = super.spawn(kind, x, z, yaw); if (!f) return null; f.name = kind === 'soldier' ? 'Soldier' : 'Squad'; f.armed = true; f.seat = null; return f; }
  limb(part) { return part === 'gun' ? 'gun' : part === 'head' ? 'head' : /^(uarm|farm|hand)/.test(part) ? 'arm' + part.slice(-1) : /^(thigh|shin|foot)/.test(part) ? 'leg' + part.slice(-1) : /^(arm|leg)[LR]$/.test(part) ? part : 'body'; }

  // ---------------------------------------------------------------- sat in something, or hanging off it
  sit(f, p, q, pose = 'sit') { f.seat = f.seat || { p: V(), q: new THREE.Quaternion() }; f.seat.p.copy(p); f.seat.q.copy(q); f.pose = pose; f.own = true; f.pos.set(p.x, p.y - f.K.hip, p.z); f.fall = 0; }
  stand(f) { if (!f.seat) return; f.seat = null; f.own = false; f.fall = 0; f.hipY = null; f.was.copy(f.pos); f.mv.set(0, 0, 0); for (const l of f.legs) { l.p.set(f.pos.x, this.floor(f.pos.x, f.pos.z), f.pos.z); l.t = -1; } }
  look(f) {
    shoulders(f);
    // (his own bones, all turned together to sit the way the seat does. His feet hang down of their own accord: he's off the ground)
    if (f.seat) { const s = f.seat, K = f.K; _a.copy(f.P[0]); _q.copy(s.q).multiply(_Q.setFromAxisAngle(UP, -f.yawD)); for (let i = 0; i < K.n; i++) if (f.slot[i] >= 0) { f.P[i].sub(_a).applyQuaternion(_q).add(s.p); f.Q[i].premultiply(_q); } if (f.pose === 'sit') this.lap(f); }
    // (what he's got hold of. A shield's kept square on in front of him, whatever his arm's doing)
    const A = f.K.at, i = A.gun, h = f.K.parts[i].up; if (f.slot[i] >= 0 && f.slot[h] >= 0) { this.joinOn(f, i); if (f.kind !== 'shield') f.Q[i].copy(f.Q[h]); else if (f.air || f.grab || f.tipA || f.seat) f.Q[i].copy(f.Q[A.torso]); else { f.Q[i].setFromEuler(_E.set(0.04 + (f.c[2] || 0) * 0.3, f.yawD + 0.1, 0, 'YXZ')); f.P[i].copy(f.P[h]); f.P[i].x += Math.sin(f.yawD) * 0.05; f.P[i].z += Math.cos(f.yawD) * 0.05; } }
    super.look(f); }
  // (thighs out in front, shins down)
  lap(f) { const A = f.K.at; for (const s of ['L', 'R']) { const t = A['thigh' + s], h = A['shin' + s], o = A['foot' + s], k = s === 'L' ? 1 : -1; if (f.slot[t] < 0) continue; f.Q[t].copy(f.Q[0]).multiply(_Q.setFromEuler(_E.set(-1.42, 0, 0.1 * k))); if (f.slot[h] >= 0) { this.joinOn(f, h); f.Q[h].copy(f.Q[t]).multiply(_Q.setFromEuler(_E.set(1.4, 0, 0))); } if (f.slot[o] >= 0) { this.joinOn(f, o); f.Q[o].copy(f.Q[h]); } } }
  joinOn(f, i) { const p = f.K.parts[i]; f.P[i].set(p.at[0], p.at[1], p.at[2]).applyQuaternion(f.Q[p.up]).add(f.P[p.up]); }

  // ---------------------------------------------------------------- red
  spray(p, dir, n) {
    if (!this.gore) return; const L = this.loose, X = this.raid.H.fx, E = this.raid.H.eye; _e.subVectors(p, E); const d = _e.length() || 1; _e.divideScalar(d); n = Math.min(16, n | 0); const at = L.kd; L.oil(p, dir || UP, n, 1.25);
    // (never your way)
    for (let i = 0; i < n; i++) { const o = L.drops[(at + i) % L.drops.length], k = o.v.dot(_e); if (k < 0.4 && d < 3) o.v.addScaledVector(_e, 0.4 - k); }
    if (X && d > 1) for (let i = 0; i < Math.min(9, n); i++) { const o = X.one(); o.long = rnd(0.18, 0.42); o.drag = 3.5; o.fall = 5; o.x = p.x; o.y = p.y; o.z = p.z; const k = rnd(0.8, 3); o.u = (dir ? dir.x * k : 0) + rnd(-1, 1); o.v = (dir ? dir.y * k : 0) + rnd(0, 1.6); o.w = (dir ? dir.z * k : 0) + rnd(-1, 1); const b = o.u * _e.x + o.v * _e.y + o.w * _e.z; if (b < 0) { o.u -= _e.x * b; o.v -= _e.y * b; o.w -= _e.z * b; } o.s = rnd(0.05, 0.15); o.grow = 1.5; X.hue(o, '#7d0709', rnd(0.6, 1)); o.a = 0.75; } }
  fleck(f, p, dir, n) { if (f.quits || (f.mind && f.mind.quit)) return; if (this.gore && n > 10) this.spray(p, dir, n * 0.4); const X = this.raid.H.fx; if (X) X.dust(p, 3, 0.35, '#8d8a80'); }
  // what's left on the ground, for a while. (They only ever come out of doors)
  splat(p, r = 0.45, wait = 0.25) { if (!this.gore || !this.pools.length) return; let o = this.pools[0]; for (const q of this.pools) { if (!q.on) { o = q; break; } if (q.t > o.t) o = q; } const y = this.floor(p.x, p.z); if (p.y - y > 3 || this.raid.indoors(p.x, p.z)) return; o.on = true; o.t = 0; o.wait = wait; o.r = r * rnd(0.8, 1.2); o.a = rnd(0, 6.28); o.p.set(p.x, y + 0.014, p.z); }
  puddles(dt) { const B = this.B; let n = 0; for (const o of this.pools) { if (!o.on) continue; o.t += dt; if (o.t > LONG) { o.on = false; continue; } n++; const u = clamp((o.t - o.wait) / 0.9, 0, 1), k = o.r * 2 * (1 - (1 - u) ** 3) * clamp((LONG - o.t) / 3, 0, 1), c = Math.cos(o.a) * k, s = Math.sin(o.a) * k, M = B.M, i = o.s * 16; M[i] = c; M[i + 1] = 0; M[i + 2] = -s; M[i + 3] = 0; M[i + 4] = 0; M[i + 5] = 0.22 * Math.min(1, k); M[i + 6] = 0; M[i + 7] = 0; M[i + 8] = s; M[i + 9] = 0; M[i + 10] = c; M[i + 11] = 0; M[i + 12] = o.p.x; M[i + 13] = o.p.y; M[i + 14] = o.p.z; M[i + 15] = 1; B.moved = true; } this.wet = n; }
  close() { super.close(); if (this.wet) for (const o of this.pools) if (o.on && o.t > o.wait) this.B.add(o.s, o.p.distanceToSquared(this.H.eye) < 30 ? 1 : 2); }

  // ---------------------------------------------------------------- what's done to them
  // something's off him. A gun's only a gun; anything else and that's that
  lost(f, point, vel) {
    const A = f.K.at, on = (id) => f.slot[A[id]] >= 0, h = f.has, cut = (id) => !on(id) || (this.B.planes[f.slot[A[id]]] && id === 'head'), was = h.head && h.armL && h.armR && h.legL && h.legR; h.head = !cut('head'); h.armL = on('handL'); h.armR = on('handR'); h.legL = on('footL'); h.legR = on('footR'); f.armed = on('gun'); if (h.head && h.armL && h.armR && h.legL && h.legR) { f.sore = 0; return; }
    if (was) { this.say(f); this.splat(_a.copy(point), 0.3); } if (f.grab) { f.done = true; f.sore = this.t; return; } this.finish(f, 'cut'); }
  say(f) { if (this.t - (f.said || -9) > 1) { f.said = this.t; sound('yell', f.mid, 0.8, 0.12); } }
  over(f, how) { if (f.alive) { this.splat(f.mid, how.trim() === 'smash' ? 0.55 : 0.42, 0.35); this.say(f); } super.over(f, how); }
  // what's in his hands: knocked out of them, or taken
  joint(f, part) { return part === 'gun' ? f.K.at.gun : super.joint(f, part); }
  disarm(f, vel = null) { const i = f.K.at.gun; if (!f.alive || f.slot[i] < 0) return null; const g = this.divide(f, [i], null, 0, true); if (!g) return null; f.open[i] = f.pull[i] = 0; const p = this.share(f, g, false, f.P[i].clone(), _b.set(0, 1, 0).clone(), vel, 'gun')[0]; if (p) { p.smoke = 0; p.cutPart = -1; if (vel) p.v.copy(vel); } return p; }
  rip(f, part, vel = null) {
    if (part === 'gun') { const p = this.disarm(f, vel); if (p) sound('tink', p.pos, 1); return p; }
    if (!this.gore) { this.disarm(f, _a.set(rnd(-2, 2), 3, rnd(-2, 2))); f.quits = true; sound('oof', f.mid, 1); return null; } return super.rip(f, part, vel); }
  cut(f, part, point, normal, vel) { if (this.gore || f.piece) return super.cut(f, part, point, normal, vel); this.beat(f, _a.copy(vel || normal).setY(0.2), 5); return false; }
  // (a laser on one with nothing to come off him: his gear smokes, and he's off his feet)
  burn(f, part, point, dir, dt, wide) { if (this.gore || f.piece) { const i = typeof part === 'number' ? part : f.K.at[part]; return super.burn(f, i, point, dir, i === f.K.at.gun || (i === f.K.at.gun && f.kind === 'shield') ? dt * 0.6 : dt, wide); } f.warm = (f.warm || 0) + dt; f.stung = this.t; const X = this.raid.H.fx; if (X && Math.random() < dt * 20) X.smoke(point, 1, 0.2); if (f.warm > 0.4) { f.warm = 0; this.beat(f, _a.copy(dir).setY(0.25), 6); } return false; }
  smash(f, dir, speed = 6) { if (!f.alive) return; if (this.gore) { this.disarm(f, _a.set(dir.x * 3 + rnd(-2, 2), 4, dir.z * 3 + rnd(-2, 2))); super.smash(f, dir, speed); return; } this.beat(f, dir, speed); }
  // knocked flying, and he's had enough
  beat(f, dir, speed = 6) { if (!f.alive) return; f.quits = true; this.disarm(f, _b.set(dir.x * 3 + rnd(-2, 2), 4, dir.z * 3 + rnd(-2, 2))); this.say(f); if (f.air) return; const l = Math.hypot(dir.x, dir.z) || 1, k = clamp(speed, 4, 7.5); this.fling(f, _c.set(dir.x / l * k, 2.6 + k * 0.25, dir.z / l * k)); }
  flying(f, dt) { if (!this.gore || f.quits) f.air.v.clampLength(0, 7.8); super.flying(f, dt); }
  finish(f, how) { if (!this.gore && how !== 'left') { f.quits = true; f.done = false; return null; } return super.finish(f, how); }
  // somebody else's bang (army_air.js): whoever of them's near it. Nobody else, ever
  blast(at, r = 4, k = 1) { const P = this.raid.P; if (P) P.blow(at, null, r, k); }

  self(f, dt) { if (f.seat) { f.reel = 0; return; } super.self(f, dt); }
  update(dt) {
    if (!this.B) return; const L = this.loose, E = this.raid.H.eye; if (this.wet || this.pools.some(o => o.on)) { this.puddles(Math.min(dt, 0.06)); L.live = Math.max(L.live, this.wet); }
    if (L.live) for (const o of L.drops) if (o.on && !o.down && o.p.distanceToSquared(E) < NEAR * NEAR) o.on = false; super.update(dt); this.boots(); if (this.wet) L.live = Math.max(L.live, 1); }
  clear() { for (const o of this.pools) o.on = false; this.wet = 0; super.clear(); if (this.under) this.under.visible = false; }
}
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler();
