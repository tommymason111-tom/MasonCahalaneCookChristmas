// SWINGING: a reel of cord on each wrist, with a grab hook on the end of it. (hero.js says how a hero's made; the sums of the swinging are in tinsel_rope.js, what it looks like in tinsel_look.js, tying people up in tinsel_parcel.js)
//
//   SWING    point up and ahead and hold the trigger (hold SWING on a screen): the hook shoots out and catches, and you're swinging on it. Let go on the way up (your hand buzzes: now!) and on you fly; catch the next with
//            either hand. Squeeze the grip as well and you pull yourself in, and go quicker
//            What it catches: the nearest tall thing to where you're pointing (a tree, a lamp post, a roof). If there's nothing up there, a steel ring pops out of the sky and it catches on that. Either way the
//            swing's worked out from a good high point (tinsel_rope.js plan), so that it takes you over the roofs; a low thing's let go of, and the hook jumps up to a ring, as you come up to it
//   ZIP      point at any spot, near or far, and squeeze the grip: straight there, up and over whatever's between, and stood on top of it
//   CLIMB    hands on a wall and squeeze: tinsel_climb.js
//   FLIP     jump, in the air: up he goes again, head over heels with the cord whirling round him. (In a headset you never go over yourself, only the cord does; on a screen you see the whole world go round)
//   YANK     point at something to eat or drink, or lying about, and pull the trigger: it's whipped into your hand
//   GLUE     point anywhere downwards and pull the trigger: a ball of glue. Whoever's near when it bursts is stuck there a while (tinsel_more.js, and the yank, and roping a car)
//   ROPE     both arms straight out to the sides, and both triggers: cord all round the room, or round the car you're looking at
//   TIE UP   point at somebody and pull the trigger: round and round them it goes, and it's knotted at the front
// In the headset you're moved through the air smoothly and never turned or tipped.
import * as THREE from 'three';
import { Rope, plan, HOLD } from './tinsel_rope.js';
import { cordGeo, ropeMat, coilMat, hookGeo, ringGeo, steelMat } from './tinsel_look.js'; import { Arms } from './arms.js'; import { POSES } from '../grips.js';
import { Parcels } from './tinsel_parcel.js'; import { Climb } from './tinsel_climb.js'; import { spot } from './spot.js'; import { More } from './tinsel_more.js';
import { fxBus } from '../../audio.js'; import { KINDS } from '../../levels/park_treeshape.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _p = { x: 0, y: 0, z: 0 }, _d = { x: 0, y: 0, z: 0, fx: 0, fz: 0 }, _hit = { d: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 }, clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const SHOOT = 95, FAR = 75, NEARBY = 34, CONE = 0.93;      // (how fast the hook flies out, m/s; how far off you can zip to; how far off something tall to catch on may be, and how near the way you're pointing: about 21 degrees)

// one rope to look at: from the middle of a hand to wherever its hook's stuck, with a steel ring of its own for when that's the sky. Let go of, it stays stuck where it was shot: it swings there from its top end for a few
// seconds, then runs up into it and is gone. (One that's only been for a zip or to tie somebody up is wound back in to the wrist)
const HANG = 5, MANY = 5, FWD = V().set(0, 0, 1);
class Line {
  constructor(T) { const L = T.look; this.mat = ropeMat(); this.mesh = new THREE.Mesh(L.cord, this.mat); this.mesh.name = 'cord'; this.hook = new THREE.Mesh(L.hook, L.steel); this.hook.name = 'cord: hook'; this.ring = new THREE.Mesh(L.ring, L.steel); this.ring.name = 'cord: ring'; for (const m of this.all = [this.mesh, this.hook, this.ring]) { m.visible = false; m.userData.live = true; m.raycast = () => {}; } this.mesh.frustumCulled = false;
    this.out = this.wave = this.sag = 0; this.end = V(); this.tail = V(); this.v = V(); this.mode = ''; this.t = 0; this.hand = null; this.k = this.kv = 0; this.sky = false; this.caught = false; this.seed = Math.random() * 9; }
  get on() { return this.mode === 'held'; }
  get free() { return !this.mode && !this.ring.visible; }
  shoot(hand, to) { this.hand = hand; this.end.copy(to); this.out = 0.4; this.wave = 0.16; this.sag = 0; this.mode = 'held'; this.t = 0; this.mesh.visible = true; this.sky = this.caught = false; }
  // wound back in to the wrist
  drop() { if (this.mode === 'held') { this.mode = 'in'; this.t = 0.45; this.sky = false; } }
  // left where it's stuck
  leave(v, floor) { if (this.mode !== 'held') return; const U = this.mat.uniforms; this.tail.copy(U.uA.value); this.v.copy(v).multiplyScalar(0.5); this.mode = 'left'; this.t = HANG; this.L = Math.min(this.tail.distanceTo(this.end), Math.max(1, this.end.y - floor - 0.4)); }
  hide() { this.mode = ''; this.mesh.visible = this.hook.visible = false; this.sky = false; }
  gone() { this.hide(); this.ring.visible = false; this.k = 0; }
  // the ring pops out, or it's gone in again. (It faces you, and the hook's round the bottom of it)
  pop(at) { this.sky = true; this.kv = 9; this.ring.position.copy(at).y += RING * 0.93; this.ring.visible = true; if (this.hand) this.turn = Math.atan2(this.hand.palm.x - at.x, this.hand.palm.z - at.z); }
  update(dt, t, taut) { this.hang(dt, t); if (!this.mesh.visible) return; const U = this.mat.uniforms, h = this.hand; U.uT.value = t; if (this.mode !== 'left' && h) this.tail.copy(h.palm); let L = this.tail.distanceTo(this.end);
    if (this.mode === 'held') { if (this.out < L) this.out += SHOOT * dt; else { this.out = L + 1; if (!this.caught) { this.caught = true; if (this.onCatch) this.onCatch(this); } } this.wave *= Math.exp(-dt * (this.out < L ? 1 : 9)); this.sag += ((1 - taut) * Math.min(0.9, L * 0.05) - this.sag) * Math.min(1, dt * 8); }
    else if (this.mode === 'in') { this.t -= dt; this.out = Math.min(this.out, L) - Math.max(L * 2.4, 14) * dt; this.sag += dt * 5; if (this.t <= 0 || this.out < 0.3) { this.hide(); return; } }
    else { this.t -= dt; const v = this.v; v.y -= 15 * dt; v.multiplyScalar(Math.exp(-dt * 0.5)); this.tail.addScaledVector(v, dt); if (this.t < 0.7) this.L *= Math.exp(-dt * 7); _a.subVectors(this.tail, this.end); L = _a.length() || 1; if (L > this.L) { _a.divideScalar(L); this.tail.copy(this.end).addScaledVector(_a, this.L); const o = v.dot(_a); if (o > 0) v.addScaledVector(_a, -o); L = this.L; } this.out = L + 1; this.wave += (0.05 - this.wave) * Math.min(1, dt * 3); this.sag *= Math.exp(-dt * 6); if (this.t <= 0 || L < 0.12) { this.hide(); return; } }
    U.uA.value.copy(this.tail); U.uB.value.copy(this.end); U.uOut.value = this.out; U.uWave.value = this.wave < 0.002 ? 0 : this.wave; U.uSag.value = this.sag < 0.004 ? 0 : this.sag; this.claws(L, t, h); }
  // the hook, on the end of however much is out, pointing the way it went. (A little bigger a long way off, so that you can see it's caught)
  claws(L, t, h) { const k = this.hook, s = Math.min(this.out, L), u = s / Math.max(L, 0.05), w = this.mat.uniforms.uWave.value * Math.min(1, s * 0.4) * Math.min(1, (L - s) * 0.8); _a.subVectors(this.end, this.tail).normalize(); k.quaternion.setFromUnitVectors(FWD, _a); k.position.lerpVectors(this.tail, this.end, u); k.position.y -= this.sag * 4 * u * (1 - u); if (w > 0.001) { _b.set(0, 1, 0); if (Math.abs(_a.y) > 0.94) _b.set(1, 0, 0); _b.crossVectors(_a, _b).normalize(); _c.crossVectors(_b, _a); k.position.addScaledVector(_b, w * Math.sin(s * 1.7 - t * 38)).addScaledVector(_c, w * Math.cos(s * 1.35 - t * 31)); }
    const far = h ? k.position.distanceTo(h.palm) : 12; k.scale.setScalar(clamp(far * 0.14, 1, 2.6) * (this.mode === 'left' ? clamp(this.t / 0.5, 0.01, 1) : 1)); if (this.mode === 'held' && !this.caught) k.rotateZ(t * 21); k.position.addScaledVector(_a, -0.03 * k.scale.x); k.visible = true; }
  hang(dt, t) { const b = this.ring; if (!b.visible) return; if (this.sky) { this.kv += ((1 - this.k) * 190 - this.kv * 13) * dt; this.k = Math.max(0.01, this.k + this.kv * dt); } else { this.k -= dt * 4.5; if (this.k <= 0.02) { this.k = 0; b.visible = false; return; } } b.scale.setScalar(RING * this.k); b.rotation.set(Math.sin(t * 2.3 + this.seed) * 0.05, this.turn || 0, Math.sin(t * 1.9) * 0.06); }
}
const RING = 0.42;
// the wind in your ears, louder the faster you go; the reel as the cord goes out; and the hook biting
class Sound {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out } = B, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = B.noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(out); n.start(); this.on = { ctx, n, f, g }; }
  wind(v) { const A = this.on; if (!A) { if (v > 5) this.start(); return; } const t = A.ctx.currentTime, k = clamp((v - 5) / 28, 0, 1); A.f.frequency.setTargetAtTime(300 + 900 * k, t, 0.12); A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(0.26 * k * k + 0.03 * k, t, 0.12); A.g.gain.setTargetAtTime(0, t + 0.4, 0.15); }
  // the cord running out off the reel, or back on to it: a hiss, and the ratchet clicking
  reel(up = true, k = 1, n = 9) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t0 = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = B.noise; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(up ? 900 : 3200, t0); f.frequency.exponentialRampToValueAtTime(up ? 4200 : 800, t0 + 0.2); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.34 * k, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.26); src.connect(f); f.connect(g); g.connect(out); src.start(t0, Math.random() * 0.5); src.stop(t0 + 0.28);
    for (let i = 0; i < n; i++) { const e = i / n, t = t0 + (up ? e * e : e * (2 - e)) * 0.24, o = ctx.createOscillator(), q = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.012); q.gain.setValueAtTime(0.05 * k, t); q.gain.exponentialRampToValueAtTime(0.0004, t + 0.022); o.connect(q); q.connect(out); o.start(t); o.stop(t + 0.025); } }
  // the hook's bitten: a clank, further off the quieter
  clank(k = 1) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime; for (const [hz, a, d] of [[523, 0.16, 0.16], [1187, 0.13, 0.22], [2210, 0.09, 0.14], [3470, 0.05, 0.08]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz * 1.02, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.03); g.gain.setValueAtTime(a * k, t); g.gain.exponentialRampToValueAtTime(0.0004, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); } }
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.ctx.currentTime; A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(0, t, 0.08); try { A.n.stop(t + 0.5); } catch (e) {} }
}

export default class Tinsel {
  static info = { id: 'tinsel', moves: [
    { id: 'swing', key: 'X', name: 'SWING', big: true, hold: true, how: { vr: 'Point up and ahead, and hold the trigger. Let go on the way up!', phone: 'Hold SWING. Let go on the way up!', pc: 'Hold it down. Let go on the way up!' } },
    { id: 'zip', key: 'C', name: 'ZIP', big: true, how: { vr: 'Point at any spot and squeeze the grip', phone: 'Look at any spot and tap ZIP', pc: 'Look at any spot and press it' } },
    { id: 'climb', press: false, name: 'CLIMB', how: { vr: 'Put a hand on a wall outside, squeeze the grip and pull. Then the other hand', phone: 'Walk at a wall outside and keep going', pc: 'Walk at a wall outside and keep going' } },
    { id: 'flip', press: false, name: 'FLIP', how: { vr: 'Press jump when you\'re in the air', phone: 'Tap JUMP when you\'re in the air', pc: 'Press Space when you\'re in the air' } },
    { id: 'parcel', key: 'V', name: 'TIE UP', big: true, secs: 1.2, how: { vr: 'Point at somebody and pull the trigger', phone: 'Look at somebody and tap TIE UP', pc: 'Look at somebody and press it' } },
    { id: 'bauble', name: 'GLUE BALL', key: 'B', secs: 0.5, how: { vr: 'Point down at the ground, or at a table, and pull the trigger', phone: 'Look where you want it and tap', pc: 'Look where you want it and press B' } },
    { id: 'yank', name: 'YANK', key: 'G', how: { vr: 'Point at food, or anything lying about, and pull the trigger', phone: 'Look at food, or anything lying about, and tap', pc: 'Look at food, or anything lying about, and press G' } },
    { id: 'dress', name: 'ROPE IT', key: 'H', secs: 2, how: { vr: 'Arms straight out to the sides, and both triggers: cord all round the car in front of you, or the room', phone: 'Look at a parked car, or do it in a room', pc: 'Look at a parked car, or do it in a room' } },
    { id: 'reel', press: false, name: 'PULL IN', how: { vr: 'Squeeze the grip as you swing, to go faster', phone: 'Push the stick forwards as you swing', pc: 'Hold W as you swing, to go faster' } }] };

  constructor(H) { this.H = H; this.rope = new Rope(); this.plan = { x: 0, y: 0, z: 0, L: 0, hx: 0, hz: 0, low: 0 }; this.by = null; this.keep = V(); this.first = true; this.lean = { reel: 0, sx: 0, sz: 0 }; this.t = 0; this.hook = V(); this.high = V(); this.real = 0; this.zipping = null; this.sound = new Sound(); this.arms = new Arms(H); this.poses = { left: null, right: null }; this.climb = new Climb(H, this); this.more = new More(H, this); this.wide = [false, false]; this.cur = [null, null]; this.flips = 0; this.spin = 0; this.hoopT = 0; this.aimT = 0; this.aimI = 1; this.buzzT = 0; this.fell = 0;
    const B = this.B = H.body, T = this; this.world = { get outer() { return H.g.room.outer || H.g.room.bounds; }, top(x, z) { return T.indoors ? B.floor(x, z) : B.top(x, z); } }; this.tick = (p, v, dt) => this.step(p, v, dt); }
  async load() {
    const H = this.H, S = H.g.scene; this.look = { cord: cordGeo(130, 46), hook: hookGeo(), ring: ringGeo(), steel: steelMat() }; this.lines = []; for (let i = 0; i < MANY; i++) { const l = new Line(this); l.onCatch = (q) => { const d = q.end.distanceTo(H.eye); this.sound.clank(clamp(9 / (6 + d), 0.2, 1)); if (q.hand) H.buzz(q.hand, 0.7, 30); }; this.lines.push(l); S.add(...l.all); }
    // where it'd go: a small ring on the spot
    { const g = new THREE.RingGeometry(0.16, 0.2, 40), c = this.mark = new THREE.Mesh(g, this.mm = new THREE.MeshBasicMaterial({ color: 0xf2f5f8, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); c.visible = false; c.renderOrder = 12; c.userData.live = true; c.name = 'cord: the spot'; c.raycast = () => {}; S.add(c); }
    this.parcels = new Parcels(H, this); await this.parcels.load(); await this.more.load();
    { const m = this.hoop = new THREE.Mesh(this.parcels.geo, this.hm = coilMat()); this.hm.uniforms.uTurns.value = 2.2; this.hm.uniforms.uLong.value = 17; { const p = this.hm.uniforms.uP.value; for (let i = 0; i < p.length; i++) p[i] = 1.2; } m.visible = false; m.frustumCulled = false; m.userData.live = true; m.name = 'cord: a flip'; m.raycast = () => {}; S.add(m); }
    const all = new THREE.Group(); all.add(...[...this.lines[0].all, this.mark, this.hoop].map(m => { const q = new THREE.Mesh(m.geometry, m.material); q.frustumCulled = false; return q; })); await H.ready(all); all.clear(); }
  on() { this.live = true; this.arms.on(); }
  off() { this.live = false; this.let(true); this.arms.off(); this.hold(null, null); this.zipping = null; if (this.B.rope === this.tick) this.B.rope = null; this.sound.stop(); this.climb.free(); this.more.off(); if (this.lines) for (const l of this.lines) { l.gone(); for (const m of l.all) m.removeFromParent(); } for (const m of [this.mark, this.hoop]) if (m) m.removeFromParent(); this.parcels && this.parcels.off();
    for (const o of [...Object.values(this.look || {}), this.mm, this.hm, this.mark && this.mark.geometry, ...(this.lines || []).map(l => l.mat)]) if (o) o.dispose(); }
  get indoors() { const R = this.H.g.room, P = this.B.pos; return !!(R.indoors && R.indoors(P.x, P.z)) && P.y - this.B.floor(P.x, P.z) < 2.6; }

  // ---------------------------------------------------------------- what's pressed
  press(h, k) {
    if (k === 'grip' && this.by !== h && (this.climb.grab(h) || this.climb.missed(h))) return true; if (k === 'trigger') { const Q = this.H.raid.now; if (Q && Q.rope(h, h.palm, h.aim, this.flying ? 0.03 : 0.08)) return true;
      // (both arms straight out to the sides is roping the place: it waits for the other trigger. In the air, everything's a swing)
      if (!this.flying) { if (this.sideways(h) && this.sideways(this.H.hands[1 - h.i])) { this.wide[h.i] = true; if (this.wide[1 - h.i]) { this.wide[0] = this.wide[1] = false; this.more.all(h); } return true; } const c = this.parcels.aimed(h); if (c) { this.parcels.wrap(c, h); return true; } const it = h.aim.y < 0.3 && this.more.thing(h.palm, h.aim); if (it) return this.more.yank(it, h); if (h.aim.y < -0.12) return this.more.bomb(h, h.palm, h.aim); } else { const c = h.aim.y < 0.1 && this.parcels.aimed(h, h.palm, h.aim, 0.03); if (c) { this.parcels.wrap(c, h); return true; } }
      this.swing(h); return true; }
    if (this.by === h) { this.lean.reel = 1; this.H.lit('reel', true); return true; } this.zip(h, h.palm, h.aim); return true; }
  sideways(h) { const L = this.H.look, l = Math.hypot(L.x, L.z) || 1; return h.here && h.out > 0.6 && Math.abs(h.dir.y) < 0.4 && (h.dir.x * L.x + h.dir.z * L.z) / l < 0.4 && (-L.z * h.dir.x + L.x * h.dir.z) * (h.i ? 1 : -1) > 0; }
  release(h, k) { if (k === 'trigger' && this.H.raid.P && this.H.raid.P.unrope(h)) return; this.wide[h.i] = this.wide[h.i] && k !== 'trigger'; if (k === 'grip' && this.climb.drop(h)) return; if (k === 'trigger') { if (this.by === h) this.let(); } else if (this.by === h || this.lean.reel) { this.lean.reel = 0; this.H.lit('reel', false); } }
  button(id, down) {
    const H = this.H, h = H.hands[this.turn ? 0 : 1];
    if (id === 'flip') return down ? this.flip() : true; if (id === 'swing') { if (down) { this.turn = !this.turn; this.swing(h); } else this.let(); return true; }
    if (id === 'parcel' && !down && H.raid.P && H.raid.P.unrope(H.hands[1])) return true; if (!down) return true; if (id === 'zip') return this.zip(H.hands[1], H.eye, H.look); const Q = H.raid.now; if (Q && ((id === 'parcel' && Q.rope(H.hands[1], H.eye, H.look, 0.25)) || (id === 'yank' && Q.yank(H.hands[1], H.eye, H.look, 0.2)))) return true; if (id === 'parcel') { const c = this.parcels.aimed(H.hands[1], H.eye, H.look, 0.35); if (!c) return false; this.parcels.wrap(c, H.hands[1]); return true; } if (id === 'bauble') return this.more.bomb(H.hands[1], _b.copy(H.hands[1].palm), H.look); if (id === 'yank') { const it = this.more.thing(H.eye, H.look); return it ? this.more.yank(it, H.hands[1]) : false; } if (id === 'dress') return this.more.all(null); return false; }

  // a line for that hand: a spare one, or whichever's been left hanging longest
  shoot(h, to) { const old = this.cur[h.i]; if (old && old.on) old.drop(); let l = this.lines.find(q => q.free); if (!l) { l = null; for (const q of this.lines) if (!q.on && (!l || q.t < l.t)) l = q; } if (!l) return null; if (l.mode) l.gone(); l.shoot(h, to); return this.cur[h.i] = l; }
  // up off his feet, and it's this file that says how fast he goes till he's down
  lift() { const B = this.B; if (B.grounded || B.air !== 'swing') { B.push(_a.set(0, 0.01, 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.flying = true; }
  carry(v) { this.keep.copy(v); this.lift(); this.B.vel.copy(this.keep); this.first = true; this.rope.on = false; this.rope.kick = 0; }
  stopRopes() { if (this.by) this.let(true); this.zipping = null; this.rope.on = false; }
  get busy() { return !!(this.by || this.zipping); }

  // ---------------------------------------------------------------- jump: off the wall, or in the air a flip (two of them, till he's caught something or landed)
  jump(down) { if (!down) return false; if (this.climb.on) return this.climb.kick(); if (this.B.grounded || this.B.air === 'walk' || this.rope.on || this.zipping) return false; return this.flip(); }
  flip() {
    const H = this.H, B = this.B; if (B.grounded || B.air === 'walk' || this.climb.on || this.flips >= 2 || this.spin > 0.15 || this.indoors) return false; if (this.by) this.let(true); this.flips++; const v = _b.copy(this.flying ? this.keep : B.vel), l = Math.hypot(H.look.x, H.look.z) || 1; v.y = Math.max(v.y * 0.4, 0) + 5.6; v.x += H.look.x / l * 1.6; v.z += H.look.z / l * 1.6; const s = H.stick; this.way = Math.abs(s.x) > 0.5 && Math.abs(s.x) > Math.abs(s.z) ? Math.sign(s.x) : 0; if (this.way) { v.x += -H.look.z / l * 2.4 * this.way; v.z += H.look.x / l * 2.4 * this.way; }
    this.carry(v); this.spin = 1; this.hoopT = 1; H.noise('whoosh', null, 0.6); this.sound.reel(true, 0.8); for (const h of H.hands) H.buzz(h, 0.5, 60); H.did('flip'); return true; }
  whirl(dt) {
    if (this.spin > 0) { this.spin = Math.max(0, this.spin - dt / 0.72); if (!this.H.xr && this.spin > 0) { const e = 1 - this.spin, a = -(e * e * (3 - 2 * e)) * 6.28319, c = this.H.o.camera; if (this.way) c.rotateZ(a * this.way); else c.rotateX(a); c.updateMatrixWorld(true); } }
    const m = this.hoop; if (this.hoopT <= 0) { m.visible = false; return; } this.hoopT = Math.max(0, this.hoopT - dt / 0.95); const e = 1 - this.hoopT, U = this.hm.uniforms, P = this.B.pos; m.visible = this.hoopT > 0; U.uC.value.copy(P); U.uGrow.value = e * 0.45; U.uY.value.set(0.35 + e * 0.5, 1.1 + e * 1.3); U.uOut.value = Math.min(1, e * 2.6) * (e > 0.75 ? 1 - (e - 0.75) * 4 : 1); U.uYaw.value = e * 11; U.uLean.value.set(0, 0); }

  // ---------------------------------------------------------------- the swing
  swing(h) {
    const H = this.H, B = this.B, xr = H.xr; this.zipping = null; this.climb.free(); this.flips = 0; if (B.air !== 'swing' || !this.flying) this.keep.copy(B.vel); if (this.by && this.by !== h) this.let(true);
    // (the way you're pointing: the hand's own way and the arm's, whichever's the higher, as people do either. On a screen, where you look, and always upwards)
    const a = h.aim, d = h.dir, use = xr ? (a.y > d.y ? a : d) : H.look; _d.x = use.x; _d.y = use.y; _d.z = use.z; if (!xr) _d.y = Math.max(_d.y, 0.75); _d.fx = H.look.x; _d.fz = H.look.z;
    this.stand(); const q = plan(_p, this.keep, _d, this.world, this.plan), inside = this.indoors; if (inside) this.under(q);
    this.high.set(q.x, q.y, q.z); this.real = !inside && this.nearest(use, q) ? 1 : inside ? 2 : 0; if (!this.real) this.hook.copy(this.high); this.by = h; this.turnT = 0; this.rope.hold(_p, this.keep, q); { const l = this.shoot(h, this.hook); if (l && !this.real) l.pop(this.high); }
    if (B.grounded || B.air !== 'swing') { this.keep.y = Math.max(this.keep.y, inside ? 1.2 : 3); B.push(_a.set(0, Math.max(0.1, this.keep.y - B.vel.y), 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.first = true; this.flying = true; this.lean.reel = 0; this.ripeSaid = false; H.buzz(h, 0.6, 45); this.sound.reel(true); H.did('swing'); H.lit('swing', true); }
  // (indoors: from the ceiling over the way you're pointing, and gently: there isn't the room)
  under(q) { const P = this.B.pos, f = this.B.floor(P.x, P.z), x = P.x + q.hx * 1.7, z = P.z + q.hz * 1.7; _a.set(P.x + q.hx * 0.9, P.y + 1.4, P.z + q.hz * 0.9); const c = this.B.ray(_a, _b.set(0, 1, 0), 5, _hit); this.hook.set(c ? c.x : x, c ? c.y : f + 2.3, c ? c.z : z); q.x = x; q.z = z; q.y = f + 4.6; q.low = f + HOLD + 0.22; q.L = q.y - q.low; q.best = 5; q.G = 9; q.clear = 0.1; }
  // the nearest tall thing to where you're pointing: a tree, a lamp post, a roof. It has to be well over your head
  nearest(way, q) {
    const R = this.H.g.room, P = R.park, eye = this.H.eye; let best = 0; q.best = q.G = q.clear = 0; const see = (x, y, z) => { const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, d = Math.hypot(dx, dy, dz); if (d < 4 || d > NEARBY || dy < d * 0.17) return; const c = (dx * way.x + dy * way.y + dz * way.z) / d, s = c - d * 0.0012; if (c > CONE && s > best) { best = s; this.hook.set(x, y, z); } };
    if (P) { const L = P.lamps; if (L && L.at) for (let i = 0; i < L.n; i++) if (Math.abs(L.at[i * 3] - eye.x) < NEARBY) see(L.at[i * 3], L.at[i * 3 + 1] + 4.05, L.at[i * 3 + 2]); for (const h of P.homes || []) { if (Math.abs(h.x - eye.x) > NEARBY + 14 || Math.abs(h.z - eye.z) > NEARBY + 14) continue; const c = Math.cos(h.ry), s = Math.sin(h.ry), w = h.d.size[0] / 2, y = (h.d.reach && h.d.reach.y1 || 4.75) - 0.05; for (let u = -w + 0.6; u <= w; u += 2) see(h.x + u * c, y, h.z - u * s); }
      for (const c of P.forest && P.forest.cells || []) { if (Math.abs(c.x - eye.x) > NEARBY + 17 || Math.abs(c.z - eye.z) > NEARBY + 17) continue; for (const t of c.L) if (!t.small && t.kind < KINDS.length) see(t.x, t.y + KINDS[t.kind].h * t.k * 0.82, t.z); } }
    // (and whatever the hand's really pointing at, anywhere)
    if (way.y > 0.1) { const c = this.B.ray(eye, way, NEARBY, _hit); if (c && c.y > eye.y + 1.5 && c.d > 4) { best = 1; this.hook.set(c.x, c.y, c.z); } } return best > 0; }
  stand() { const P = this.B.pos; _p.x = P.x; _p.y = P.y + HOLD; _p.z = P.z; }
  let(quiet = false) { const h = this.by; if (!h) return; this.by = null; const k = this.rope.letGo(), l = this.cur[h.i]; if (l) { l.leave(this.B.vel, this.B.floor(l.end.x, l.end.z)); this.cur[h.i] = null; } this.lean.reel = 0; this.H.lit('swing', false); this.H.lit('reel', false); if (quiet) { this.rope.on = false; return; } if (k > 0.4) { this.sound.reel(false, 0.5); this.H.buzz(h, 0.35, 30); } }

  // each little step of it (body.js: B.rope). The speed's ours: what the body made of it since is only what it ran into
  step(P, v, dt) {
    if (this.first) { this.first = false; v.copy(this.keep); this.B.edges(v); } if (this.climb.on) { this.climb.step(P, v, dt); return; } if (this.zipping) { this.zoom(P, v, dt); return; }
    _p.x = P.x; _p.y = P.y + HOLD; _p.z = P.z; if (this.rope.on) { this.rope.swing(_p, v, dt, this.world, this.lean); if (this.rope.done) this.let(); } else this.rope.fly(_p, v, dt, this.world, this.lean); }

  // ---------------------------------------------------------------- the zip: straight there, and stood on it
  zip(h, from, way) {
    const H = this.H, B = this.B, Q = H.raid.now, to = (Q && Q.zip(from, way, _c)) || this.spot(from, way, _c); if (!to) { H.buzz(h, 0.15, 20); return false; } const P = B.pos, far = Math.hypot(to.x - P.x, to.y - P.y, to.z - P.z); if (far < 1.6) return false; if (this.by) this.let(true); this.climb.free(); this.flips = 0; this.rope.on = false;
    // (over whatever's in the way: how high it has to bend to clear it)
    let up = clamp(far * 0.07, 0.35, 3); for (let i = 1; i < 14; i++) { const e = i / 14, y = this.world.top(P.x + (to.x - P.x) * e, P.z + (to.z - P.z) * e) + 0.5 - (P.y + (to.y - P.y) * e), b = 4 * e * (1 - e); if (y > up * b) up = Math.min(14, y / b); }
    this.zipping = { x0: P.x, y0: P.y, z0: P.z, x1: to.x, y1: to.y, z1: to.z, up, t: 0, T: clamp(0.5 + far / 21, 0.6, 2.6), h, stuck: 0 }; this.hook.set(to.x, to.y + 0.25, to.z); this.shoot(h, this.hook); this.real = 1;
    if (B.air !== 'swing' || B.grounded) { B.push(_a.set(0, 1, 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.first = true; this.flying = true; this.keep.set(0, 0.5, 0); H.buzz(h, 0.7, 50); this.sound.reel(true, 1.2, 14); H.noise('zip', null, 0.7); H.did('zip'); return true; }
  spot(from, way, out) { return spot(this.H, from, way, FAR, out); }
  zoom(P, v, dt) { const Z = this.zipping; Z.t += dt; const e1 = clamp(Z.t / Z.T, 0, 1), e = e1 * e1 * e1 * (e1 * (e1 * 6 - 15) + 10), k = 1 / Math.max(dt, 1e-3) * Math.min(1, dt * 14 + ease(Z.t * 4)); _a.set(Z.x0 + (Z.x1 - Z.x0) * e, Z.y0 + (Z.y1 - Z.y0) * e + Z.up * 4 * e * (1 - e) + 0.02, Z.z0 + (Z.z1 - Z.z0) * e); v.set((_a.x - P.x) * k, (_a.y - P.y) * k, (_a.z - P.z) * k); const l = v.length(); if (l > 44) v.multiplyScalar(44 / l);
    if (_a.distanceTo(P) > 2.2) Z.stuck += dt; if (Z.t >= Z.T || Z.stuck > 0.3) { this.zipping = null; if (Z.stuck > 0.3) v.multiplyScalar(0.3); else v.set(0, -0.5, 0); this.rope.kick = 0; { const l = this.cur[Z.h.i]; if (l) l.drop(); } this.H.buzz(Z.h, 0.4, 40); } }

  // ---------------------------------------------------------------- every picture
  landed() { this.rope.row = 0; this.flips = 0; }
  update(dt) {
    const H = this.H, B = this.B, h = this.by; this.t += dt; this.first = true; this.keep.copy(B.vel); const S = this.lean; this.climb.update(dt); if (h) this.turnT += dt;
    // (the stick leans you over; on a screen, pushed forwards, it pulls you in as well)
    { const l = Math.hypot(H.look.x, H.look.z) || 1, fx = H.look.x / l, fz = H.look.z / l, s = H.stick; S.sx = -fz * s.x - fx * s.z; S.sz = fx * s.x - fz * s.z; if (!H.xr && this.rope.on) { const on = s.z < -0.5; if (on !== S.reel > 0) { S.reel = on ? 0.8 : 0; H.lit('reel', on); } } }
    if (this.flying) {
      if (B.air !== 'swing') { if (this.rope.on || this.zipping || this.climb.on) { B.push(_a.set(0, 2.2, 0)); B.mode('swing'); B.rope = this.tick; this.keep.copy(B.vel); } else { this.flying = false; B.rope = null; this.landed(); } }      // (a toe on the ground: that's no reason to stop)
      this.sound.wind(B.vel.length()); }
    if (h && this.rope.on) {
      // (what it's caught on's low, or you've come up to it: the hook jumps on up to a ring)
      if (this.real === 1 && this.rope.t > 0.3) { const dy = this.hook.y - H.eye.y, d = this.hook.distanceTo(H.eye); if (dy < d * 0.2 || d < 3) { this.real = 0.99; const l = this.cur[h.i]; if (l) l.pop(this.high); } } if (this.real > 0 && this.real < 1) this.real = Math.max(0, this.real - dt * 4); if (this.real < 1 && this.cur[h.i]) this.cur[h.i].end.lerpVectors(this.high, this.hook, ease(this.real));
      if (this.rope.ripe) { if ((this.buzzT -= dt) <= 0) { this.buzzT = 0.11; H.buzz(h, this.ripeSaid ? 0.45 : 0.8, 35); this.ripeSaid = true; } } }
    for (const l of this.lines) l.update(dt, this.t, this.rope.on || this.zipping ? this.rope.on ? this.rope.taut : 1 : 0.4); this.whirl(dt); { const c = this.cur; this.hold(c[0] && c[0].on, c[1] && c[1].on); } this.aiming(dt); this.parcels.update(dt); this.more.update(dt); }
  // his hand's shut round the cord while it's out: on a screen it's up in front of you as well (arms.js), in a headset it's your own hand
  hold(l, r) { const P = this.H.g.player, Q = this.poses; if (!this.H.xr) this.arms.want(l ? 'rope' : null, r ? 'rope' : null); else this.arms.want(null, null); Q.left = l ? POSES.handle : null; Q.right = r ? POSES.handle : null; if (l || r) { if (!P.handPose) P.handPose = Q; } else if (P.handPose === Q) P.handPose = null; }
  // where a squeeze would zip you to, while your arm's held out at something (a hand at a time, a dozen times a second)
  aiming(dt) {
    const H = this.H, m = this.mark; if ((this.aimT -= dt) > 0) return; this.aimT = 0.08; const xr = H.xr; let h = H.hands[this.aimI], ok = (!this.flying || !this.rope.on) && !this.climb.on; if (xr) { const o = H.hands[1 - this.aimI], good = (q) => q.here && q.out > 0.55 && !q.full && !q.trigger && !q.grip; if (!good(h)) { if (good(o)) { this.aimI = 1 - this.aimI; h = o; } else ok = false; } } else ok = ok && this.flying !== true;
    const to = ok ? this.spot(xr ? h.palm : H.eye, xr ? h.aim : H.look, _c) : null, d = to ? to.distanceTo(H.eye) : 0; if (!to || d < 3.5) { m.visible = false; return; } m.visible = true; m.position.set(to.x, to.y + 0.06, to.z); m.quaternion.setFromAxisAngle(_a.set(1, 0, 0), -Math.PI / 2); m.scale.setScalar(clamp(d * 0.11, 0.7, 5)); }
}
