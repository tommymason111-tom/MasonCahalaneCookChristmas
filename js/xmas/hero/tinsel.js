// SWINGING: a reel of cord on each wrist, with a grab hook on the end of it. (hero.js says how a hero's made; the sums of the swinging are in tinsel_rope.js, what it looks like in tinsel_look.js, tying people up in tinsel_parcel.js)
//
//   SWING    point up and ahead and hold the trigger (hold SWING on a screen): the hook shoots out and catches, and you're swinging on it. Let go on the way up (your hand buzzes: now!) and on you fly; catch the next with
//            either hand. Squeeze the grip as well and you pull yourself in, and go quicker
//            What it catches: whatever you're pointing at that's real, a wall, a roof, a lamp post, a tree, or failing that the best edge of a roof on your way (tinsel_stick.js), and it stays stuck to that very spot while
//            you swing by it, over it or round it. Only where there's nothing does a steel ring pop out of the sky for it to catch on. A gold ring shows you where it'll stick before you fire; a pale broken one's the sky
//   ZIP      point at any spot, near or far, and squeeze the grip: straight there, up and over whatever's between, and stood on top of it. Or pointed at the side of a building, on to the wall, ready to climb
//   CLIMB    hands on a wall and squeeze: tinsel_climb.js
//   FLIP     jump, in the air: up he goes again, head over heels with the cord whirling round him. (In a headset you never go over yourself, only the cord does; on a screen you see the whole world go round)
//   YANK     point at something to eat or drink, or lying about, and pull the trigger: it's whipped into your hand
//   GLUE     point anywhere downwards and pull the trigger: a ball of glue. Whoever's near when it bursts is stuck there a while (tinsel_more.js, and the yank, and roping a car)
//   ROPE     both arms straight out to the sides, and both triggers: cord all round the room, or round the car you're looking at
//   TIE UP   point at somebody and pull the trigger: round and round them it goes, and it's knotted at the front
// In the headset you're moved through the air smoothly and never turned or tipped.
import * as THREE from 'three'; import { picture } from '../../pace.js';
import { Rope, plan, HOLD } from './tinsel_rope.js';
import { Fling } from './tinsel_fling.js';
import { cordGeo, ropeMat, coilMat, hookGeo, ringGeo, steelMat } from './tinsel_look.js'; import { Arms } from './arms.js'; import { POSES } from '../grips.js';
import { Parcels } from './tinsel_parcel.js'; import { Climb } from './tinsel_climb.js'; import { spot } from './spot.js'; import { More } from './tinsel_more.js';
import { Stick, splatGeo } from './tinsel_stick.js'; import { fxBus } from '../../audio.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _p = { x: 0, y: 0, z: 0 }, _d = { x: 0, y: 0, z: 0, fx: 0, fz: 0 }, _hit = { d: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 }, clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const SHOOT = 95, FAR = 75;      // (how fast the hook flies out, m/s; how far off you can zip to)

// one rope to look at: from the middle of a hand to wherever its hook's stuck, with a steel ring of its own for when that's the sky. Let go of, it stays stuck where it was shot: it swings there from its top end for a few
// seconds, then runs up into it and is gone. (One that's only been for a zip or to tie somebody up is wound back in to the wrist)
const HANG = 5, MANY = 5, FWD = V().set(0, 0, 1);
class Line {
  constructor(T) { const L = T.look; this.mat = ropeMat(); this.mesh = new THREE.Mesh(L.cord, this.mat); this.mesh.name = 'cord'; this.hook = new THREE.Mesh(L.hook, L.steel); this.hook.name = 'cord: hook'; this.ring = new THREE.Mesh(L.ring, L.steel); this.ring.name = 'cord: ring'; this.pad = new THREE.Mesh(L.pad, L.padm); this.pad.name = 'cord: splayed out'; for (const m of this.all = [this.mesh, this.hook, this.ring, this.pad]) { m.visible = false; m.userData.live = true; m.raycast = () => {}; } this.mesh.frustumCulled = false;
    this.out = this.wave = this.sag = 0; this.end = V(); this.tail = V(); this.v = V(); this.mode = ''; this.t = 0; this.hand = null; this.k = this.kv = 0; this.sky = false; this.caught = false; this.seed = Math.random() * 9; this.n = V(); this.solid = false; this.pk = 0; }
  get on() { return this.mode === 'held'; }
  get free() { return !this.mode && !this.ring.visible; }
  // (n: which way what it'll hit faces, if it's something solid)
  shoot(hand, to, n = null) { this.solid = !!n; if (n) this.n.set(n.nx, n.ny, n.nz); this.pk = 0; this.pad.visible = false; this.hand = hand; this.end.copy(to); this.out = 0.4; this.wave = 0.16; this.sag = 0; this.mode = 'held'; this.t = 0; this.mesh.visible = true; this.sky = this.caught = false; }
  // wound back in to the wrist
  drop() { if (this.mode === 'held') { this.mode = 'in'; this.t = 0.45; this.sky = false; } }
  // left where it's stuck
  leave(v, floor) { if (this.mode !== 'held') return; const U = this.mat.uniforms; this.tail.copy(U.uA.value); this.v.copy(v).multiplyScalar(0.5); this.mode = 'left'; this.t = HANG; this.L = Math.min(this.tail.distanceTo(this.end), Math.max(1, this.end.y - floor - 0.4)); }
  hide() { this.mode = ''; this.mesh.visible = this.hook.visible = this.pad.visible = false; this.sky = false; }
  gone() { this.hide(); this.ring.visible = false; this.k = 0; }
  // the ring pops out, or it's gone in again. (It faces you, and the hook's round the bottom of it)
  pop(at) { this.sky = true; this.kv = 9; this.ring.position.copy(at).y += RING * 0.93; this.ring.visible = true; if (this.hand) this.turn = Math.atan2(this.hand.palm.x - at.x, this.hand.palm.z - at.z); }
  // the end of the cord splays out flat on the wall the moment it hits
  splat(dt) { if (!this.solid || !this.caught || !this.mode) return; const m = this.pad; if (!m.visible) { if (this.n.lengthSq() < 0.5) this.n.set(0, 1, 0); m.visible = true; m.position.copy(this.end).addScaledVector(this.n, 0.006); m.quaternion.setFromUnitVectors(FWD, this.n); m.rotateZ(this.seed * 7 + this.t); this.far = this.hand ? clamp(this.end.distanceTo(this.hand.palm) * 0.075, 1, 2.2) : 1; } this.pk = Math.min(1, this.pk + dt * 6.5); m.scale.setScalar(this.far * (0.25 + 0.75 * (1 - (1 - this.pk) ** 3) + 0.2 * Math.sin(this.pk * Math.PI)) * (this.mode === 'left' ? clamp(this.t / 0.5, 0.01, 1) : this.mode === 'in' ? clamp(this.t / 0.4, 0.01, 1) : 1)); }
  update(dt, t, taut) { this.hang(dt, t); this.splat(dt); if (!this.mesh.visible) return; const U = this.mat.uniforms, h = this.hand; U.uT.value = t; if (this.mode !== 'left' && h) this.tail.copy(h.palm); let L = this.tail.distanceTo(this.end);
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
    { id: 'zip', key: 'C', name: 'ZIP', big: true, how: { vr: 'Point at any spot and squeeze the grip. Keep squeezing to stay on a wall', phone: 'Look at any spot and tap ZIP. Hold it to stay on a wall', pc: 'Look at any spot and press it. Hold it to stay on a wall' } },
    { id: 'climb', press: false, name: 'CLIMB', how: { vr: 'Put a hand on a wall outside, squeeze the grip and pull. Then the other hand', phone: 'Walk at a wall outside and keep going', pc: 'Walk at a wall outside and keep going' } },
    { id: 'flip', press: false, name: 'FLIP', how: { vr: 'Press jump when you\'re in the air', phone: 'Tap JUMP when you\'re in the air', pc: 'Press Space when you\'re in the air' } },
    { id: 'parcel', key: 'V', name: 'TIE UP', big: true, secs: 1.2, how: { vr: 'Point at somebody and pull the trigger. Or hold it, swing your arm, and let go to fling them', phone: 'Look at somebody and tap TIE UP. Or hold it, turn, and let go to fling them', pc: 'Look at somebody and press it. Or hold it, turn, and let go to fling them' } },
    { id: 'bauble', name: 'GLUE BALL', key: 'B', secs: 0.5, how: { vr: 'Point down at the ground, or at a table, and pull the trigger', phone: 'Look where you want it and tap', pc: 'Look where you want it and press B' } },
    { id: 'yank', name: 'YANK', key: 'G', how: { vr: 'Point at food, or anything lying about, and pull the trigger', phone: 'Look at food, or anything lying about, and tap', pc: 'Look at food, or anything lying about, and press G' } },
    { id: 'dress', name: 'ROPE IT', key: 'H', secs: 2, how: { vr: 'Arms straight out to the sides, and both triggers: cord all round the car in front of you, or the room', phone: 'Look at a parked car, or do it in a room', pc: 'Look at a parked car, or do it in a room' } },
    { id: 'reel', press: false, name: 'FASTER', how: { vr: 'Pull your hand down as you swing, or squeeze the grip', phone: 'Push the stick forwards as you swing', pc: 'Hold W as you swing, to go faster' } }] };

  constructor(H) { this.H = H; this.rope = new Rope(); this.plan = { x: 0, y: 0, z: 0, L: 0, hx: 0, hz: 0, low: 0 }; this.by = null; this.keep = V(); this.first = true; this.lean = { reel: 0, drawn: 0, sx: 0, sz: 0 }; this.went = V(); this.goes = false; this.zipOn = false; this.ouch = 0; this.hy = this.hr = 0; this.t = 0; this.hook = V(); this.high = V(); this.real = 0; this.zipping = null; this.sound = new Sound(); this.arms = new Arms(H); this.poses = { left: null, right: null }; this.climb = new Climb(H, this); this.folk = new Fling(H, this); this.sticks = [this.stick = new Stick(H, this), new Stick(H, this)]; this.pick = this.stick; this.seeT = 0; this.more = new More(H, this); this.wide = [false, false]; this.cur = [null, null]; this.flips = 0; this.spin = 0; this.hoopT = 0; this.aimT = 0; this.aimI = 1; this.buzzT = 0; this.fell = 0;
    const B = this.B = H.body, T = this; this.world = { get outer() { return H.g.room.outer || H.g.room.bounds; }, top(x, z) { return T.indoors ? B.floor(x, z) : Math.max(B.top(x, z), T.stick.roof(x, z)); } }; this.tick = (p, v, dt) => this.step(p, v, dt); }
  async load() {      // (the rope he swings on first; rest: everything else, after it)
    const H = this.H, S = H.g.scene, ready = async (L) => { const all = new THREE.Group(); all.add(...L.map(m => { const q = new THREE.Mesh(m.geometry, m.material); q.frustumCulled = false; return q; })); await H.ready(all); all.clear(); }; this.look = { cord: cordGeo(130, 46), hook: hookGeo(), ring: ringGeo(), steel: steelMat(), pad: splatGeo(), padm: new THREE.MeshStandardMaterial({ color: '#a4abb2', roughness: 0.5, metalness: 0.22 }) }; this.lines = []; for (let i = 0; i < MANY; i++) { const l = new Line(this); l.onCatch = (q) => { const d = q.end.distanceTo(H.eye); this.sound.clank(clamp(9 / (6 + d), 0.2, 1)); if (q.solid) H.noise('thump', q.end, 0.45); if (q.hand) H.buzz(q.hand, q.solid ? 0.9 : 0.6, q.solid ? 45 : 30); }; this.lines.push(l); S.add(...l.all); }
    // where it'd go: a small ring on the spot
    { const g = new THREE.RingGeometry(0.16, 0.2, 40), c = this.mark = new THREE.Mesh(g, this.mm = new THREE.MeshBasicMaterial({ color: 0xf2f5f8, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); c.visible = false; c.renderOrder = 12; c.userData.live = true; c.name = 'cord: the spot'; c.raycast = () => {}; S.add(c); }
    S.add(...this.marks = [...this.stick.load(), ...this.sticks[1].load()]); await picture(); this.parcels = new Parcels(H, this); this.parcels.build(); await picture(); this.more.build(); await picture();
    { const m = this.hoop = new THREE.Mesh(this.parcels.geo, this.hm = coilMat()); this.hm.uniforms.uTurns.value = 2.2; this.hm.uniforms.uLong.value = 17; { const p = this.hm.uniforms.uP.value; for (let i = 0; i < p.length; i++) p[i] = 1.2; } m.visible = false; m.frustumCulled = false; m.userData.live = true; m.name = 'cord: a flip'; m.raycast = () => {}; S.add(m); }
    await ready([...this.lines[0].all, this.mark, ...this.marks]); this.rest = (async () => { await this.more.ready(); await this.parcels.ready(); await ready([this.hoop]); })(); }
  on() { this.live = true; this.arms.on(); }      // (Tewkes Road: he's got the whole street for as long as the suit's on, as they all have: street.js)
  off() { this.live = false; this.folk.off(); this.let(true); this.arms.off(); this.hold(null, null); this.zipping = null; if (this.B.rope === this.tick) this.B.rope = null; this.sound.stop(); this.climb.free(); this.more.off(); for (const s of this.sticks) s.off(); if (this.lines) for (const l of this.lines) l.gone(); for (const m of [this.mark, this.hoop]) if (m) m.visible = false; if (this.parcels) this.parcels.off(); }
  dispose() { for (const s of this.sticks) s.dispose(); if (this.lines) for (const l of this.lines) for (const m of l.all) m.removeFromParent(); for (const m of [this.mark, this.hoop]) if (m) m.removeFromParent(); if (this.parcels) this.parcels.dispose(); this.more.dispose();
    for (const o of [...Object.values(this.look || {}), this.mm, this.hm, this.mark && this.mark.geometry, ...(this.lines || []).map(l => l.mat)]) if (o) o.dispose(); }
  get indoors() { const R = this.H.g.room, P = this.B.pos; return !!(R.indoors && R.indoors(P.x, P.z)) && P.y - this.B.floor(P.x, P.z) < 2.6; }

  // ---------------------------------------------------------------- what's pressed
  press(h, k) {
    if (k === 'grip' && this.by !== h && (this.climb.grab(h) || this.climb.missed(h))) return true; if (k === 'trigger') { const Q = this.H.raid.now; if (Q && Q.rope(h, h.palm, h.aim, this.flying ? 0.03 : 0.08)) return true;
      // (both arms straight out to the sides is roping the place: it waits for the other trigger. In the air, everything's a swing)
      if (!this.flying) { if (this.sideways(h) && this.sideways(this.H.hands[1 - h.i])) { this.wide[h.i] = true; if (this.wide[1 - h.i]) { this.wide[0] = this.wide[1] = false; this.more.all(h); } return true; } const c = this.folk.aimed(h); if (c) return this.folk.rope(c, h); if (this.folk.teddy(h)) return true; const it = h.aim.y < 0.3 && this.more.thing(h.palm, h.aim); if (it) return this.more.yank(it, h); if (h.aim.y < -0.12) return this.more.bomb(h, h.palm, h.aim); } else { const c = h.aim.y < 0.1 && this.folk.aimed(h, h.palm, h.aim, 0.04); if (c) return this.folk.rope(c, h); }
      this.swing(h); return true; }
    if (this.by === h) { this.lean.reel = 1; this.H.lit('reel', true); return true; } this.zip(h, h.palm, h.aim); return true; }
  sideways(h) { const L = this.H.look, l = Math.hypot(L.x, L.z) || 1; return h.here && h.out > 0.6 && Math.abs(h.dir.y) < 0.4 && (h.dir.x * L.x + h.dir.z * L.z) / l < 0.4 && (-L.z * h.dir.x + L.x * h.dir.z) * (h.i ? 1 : -1) > 0; }
  release(h, k) { if (k === 'trigger' && (this.H.raid.P && this.H.raid.P.unrope(h) || this.folk.unrope(h))) return; this.wide[h.i] = this.wide[h.i] && k !== 'trigger'; if (k === 'grip' && (this.climb.drop(h) || this.unzip(h))) return; if (k === 'trigger') { if (this.by === h) this.let(); } else if (this.by === h || this.lean.reel) { this.lean.reel = 0; this.H.lit('reel', false); } }
  button(id, down) {
    const H = this.H, h = H.hands[this.turn ? 0 : 1];
    if (id === 'flip') return down ? this.flip() : true; if (id === 'swing') { if (down) { this.turn = !this.turn; this.swing(h); } else this.let(); return true; }
    if (id === 'parcel' && !down && (H.raid.P && H.raid.P.unrope(H.hands[1]) || this.folk.unrope(H.hands[1]))) return true; if (id === 'zip') { this.zipOn = !!down; if (down) return this.zip(H.hands[1], H.eye, H.look); this.climb.drop(H.hands[1]) || this.unzip(H.hands[1]); return true; } if (!down) return true; const Q = H.raid.now; if (Q && ((id === 'parcel' && Q.rope(H.hands[1], H.eye, H.look, 0.25)) || (id === 'yank' && Q.yank(H.hands[1], H.eye, H.look, 0.2)))) return true; if (id === 'parcel') { const c = this.folk.aimed(H.hands[1], H.eye, H.look, 0.3); return c ? this.folk.rope(c, H.hands[1]) : this.folk.teddy(H.hands[1], H.eye, H.look, 0.12); } if (id === 'bauble') return this.more.bomb(H.hands[1], _b.copy(H.hands[1].palm), H.look); if (id === 'yank') { const it = this.more.thing(H.eye, H.look); return it ? this.more.yank(it, H.hands[1]) : false; } if (id === 'dress') return this.more.all(null); return false; }

  // a line for that hand: a spare one, or whichever's been left hanging longest
  shoot(h, to, n = null) { const old = this.cur[h.i]; if (old && old.on) old.drop(); let l = this.lines.find(q => q.free); if (!l) { l = null; for (const q of this.lines) if (!q.on && (!l || q.t < l.t)) l = q; } if (!l) return null; if (l.mode) l.gone(); l.shoot(h, to, n); return this.cur[h.i] = l; }
  // up off his feet, and it's this file that says how fast he goes till he's down
  lift() { const B = this.B; if (B.grounded || B.air !== 'swing') { B.push(_a.set(0, 0.01, 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.flying = true; }
  carry(v) { this.goes = false; this.keep.copy(v); this.lift(); this.B.vel.copy(this.keep); this.first = true; this.rope.on = false; this.rope.kick = 0; }
  stopRopes() { this.folk.stop(); if (this.by) this.let(true); this.zipping = null; this.rope.on = false; }
  // is he still holding on? (the grip, or the ZIP button on a screen)
  held(h) { return this.H.xr ? !!h.grip : this.zipOn; }
  // let go of on his way to a wall: the line's off, and on he flies. (now: whatever he was going to)
  unzip(h, now = false) { const Z = this.zipping; if (!Z || Z.h !== h || !(Z.wall || now)) return false; this.zipping = null; const l = this.cur[h.i]; if (l) { l.leave(this.B.vel, this.B.floor(l.end.x, l.end.z)); this.cur[h.i] = null; } const v = _b.copy(this.B.vel), P = this.B.pos; if (v.length() < 9) { v.set(Z.x1 - P.x, Z.y1 - P.y, Z.z1 - P.z).setLength(9); v.y = Math.max(v.y, 2) + 2; } this.carry(v); return true; }
  get busy() { return !!(this.by || this.zipping); }

  // ---------------------------------------------------------------- jump: always gets him away. Off the wall, off the line, or in the air a flip (two of them, till he's caught something or landed)
  jump(down) { if (!down) return false; if (this.climb.on) return this.climb.kick(); if (this.zipping) return this.unzip(this.zipping.h, true); if (this.by) { this.let(); const v = _b.copy(this.B.vel); v.y += 2.5; this.carry(v); return true; } if (this.B.grounded || this.B.air === 'walk') return false; return this.flip(); }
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
    this.stand(); const inside = this.indoors, s = inside ? null : (this.pick = xr ? this.sticks[h.i] : this.stick).find(xr ? h.palm : H.eye, xr ? a : H.look, this.keep, H.look), q = s ? this.toward(s, xr ? a : H.look, h) : plan(_p, this.keep, _d, this.world, this.plan); q.best = q.G = q.clear = 0; if (inside) this.under(q); this.hy = h.palm.y - H.eye.y; this.hr = Math.hypot(h.palm.x - H.eye.x, h.palm.z - H.eye.z); this.lean.drawn = 0; this.goes = false;
    this.high.set(q.x, q.y, q.z); this.real = s ? 1 : inside ? 2 : 0; if (s) this.hook.set(s.x, s.y, s.z); else if (!inside) this.hook.copy(this.high); this.by = h; this.turnT = 0; this.seeT = 0; this.rope.hold(_p, this.keep, q); { const l = this.shoot(h, this.hook, s); if (l && !this.real) l.pop(this.high); }
    if (B.grounded || B.air !== 'swing') { this.keep.y = Math.max(this.keep.y, inside ? 1.2 : s ? clamp(Math.sqrt(14 * Math.max(0, q.low - _p.y)), 3, 7.5) : 3); B.push(_a.set(0, Math.max(0.1, this.keep.y - B.vel.y), 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.first = true; this.flying = true; this.lean.reel = 0; this.ripeSaid = false; H.buzz(h, 0.6, 45); this.sound.reel(true); H.did('swing'); H.lit('swing', true); }
  // (indoors: from the ceiling over the way you're pointing, and gently: there isn't the room)
  under(q) { const P = this.B.pos, f = this.B.floor(P.x, P.z), x = P.x + q.hx * 1.7, z = P.z + q.hz * 1.7; _a.set(P.x + q.hx * 0.9, P.y + 1.4, P.z + q.hz * 0.9); const c = this.B.ray(_a, _b.set(0, 1, 0), 5, _hit); this.hook.set(c ? c.x : x, c ? c.y : f + 2.3, c ? c.z : z); q.x = x; q.z = z; q.y = f + 4.6; q.low = f + HOLD + 0.22; q.L = q.y - q.low; q.best = 5; q.G = 9; q.clear = 0.1; }
  // stuck to something real: that's what he swings from, and this is the way it'll take him from a standing start. (Going already, he just goes round it)
  toward(s, way, h) {
    const dx = s.x - _p.x, dz = s.z - _p.z, r = Math.hypot(dx, dz) || 1, X = dx / r, Z = dz / r; let hx, hz;
    if (s.post && s.aimed) { const o = Math.asin(Math.min(0.8, 2.5 / r)) * (h.i ? -1 : 1), c = Math.cos(o), n = Math.sin(o); hx = X * c - Z * n; hz = X * n + Z * c; } else { const l = Math.hypot(way.x, way.z), k = s.aimed ? l > 0.2 ? 0.45 : 1 : 0.2; hx = (s.aimed && l > 0.2 ? way.x / l : this.pick.hx) * (1 - k) + X * k; hz = (s.aimed && l > 0.2 ? way.z / l : this.pick.hz) * (1 - k) + Z * k; const m = Math.hypot(hx, hz) || 1; hx /= m; hz /= m; }
    _d.x = hx; _d.y = 0.7; _d.z = hz; return plan(_p, this.keep, _d, this.world, this.plan, s); }
  stand() { const P = this.B.pos; _p.x = P.x; _p.y = P.y + HOLD; _p.z = P.z; }
  let(quiet = false) { const h = this.by; if (!h) return; this.by = null; const k = this.rope.letGo(), l = this.cur[h.i]; if (l) { l.leave(this.B.vel, this.B.floor(l.end.x, l.end.z)); this.cur[h.i] = null; } this.lean.reel = this.lean.drawn = 0; this.H.lit('swing', false); this.H.lit('reel', false); if (quiet) { this.rope.on = false; return; } if (k > 0.4) { this.sound.reel(false, 0.5); this.H.buzz(h, 0.35, 30); } }

  // each little step of it (body.js: B.rope). The speed's ours: what the body made of it since is only what it ran into
  step(P, v, dt) {
    const first = this.first; if (first) { this.first = false; v.copy(this.keep); } if (this.climb.on) { this.goes = false; this.climb.step(P, v, dt); return; } if (this.zipping) { this.goes = false; this.zoom(P, v, dt); return; } this.knock(P, v); if (first) this.B.edges(v);
    _p.x = P.x; _p.y = P.y + HOLD; _p.z = P.z; if (this.rope.on) { this.rope.swing(_p, v, dt, this.world, this.lean); } else this.rope.fly(_p, v, dt, this.world, this.lean); this.went.copy(v); this.goes = true; }
  // he's run into something, on a line or between two of them (body.js stops him dead against it): it never holds him. Up and over it if it's low, or he's near the top of it; round it, if he only brushed it or it's a post, with all his speed; and straight at it he bounces off, gently
  knock(P, v) {
    if (!this.goes) return; const W = this.went, L = this.B.last, x = W.x - v.x, z = W.z - v.z, lost = Math.hypot(x, z), sp = Math.hypot(W.x, W.z);
    // (only slower, and going just the same way: that's leaves, and he goes through those as if they weren't there)
    if (lost > 1e-4 && L.t > 0.08 && v.lengthSq() < W.lengthSq() && v.dot(W) > 0.9999 * Math.sqrt(v.lengthSq() * W.lengthSq())) { v.copy(W); return; }
    if (lost < 0.5 || L.t > 0.08 || sp < 1.5) return; const nx = -x / lost, nz = -z / lost; if (nx * L.nx + nz * L.nz < 0.6) return;
    const T = this.B.tops, f = this.B.floor(P.x, P.z), low = P.y - f < 1.05; if (!low && T && T.P) { const y = T.at(P.x - nx * 0.6, P.z - nz * 0.6), q = y > P.y ? T.what === 'tree' ? T.tree : T.what === 'post' ? T.post : null : null; if (q) { v.x = W.x; v.z = W.z; const d = Math.hypot(P.x - q.x, P.z - q.z); this.B.slip(q.x, q.z, Math.max(q.trunk || Math.max(q.w, q.d) / 2 || 0.1, d - 0.22)); return; } }
    let up = this.world.top(P.x - nx * 0.7, P.z - nz * 0.7) - P.y; if (low && up < 1.1) up = 1.15 - (P.y - f);
    // (a wire, an aerial, the end of a branch: straight on through it)
    else if (up < -60) up = 9; else if (up < 0) { const k = 0.5 / sp, X = P.x + W.x * k, Z = P.z + W.z * k; v.x = W.x; v.z = W.z; if (this.world.top(X, Z) < P.y) { P.x = X; P.z = Z; } return; }
    if (up < 2.4 && !this.indoors) { v.x = W.x; v.z = W.z; v.y = Math.max(v.y, Math.sqrt(26 * Math.max(0.1, up + 0.35))); } else { const s = Math.hypot(v.x, v.z); if (s > sp * 0.35) { const k = sp * 0.97 / s; v.x *= k; v.z *= k; v.x += nx * 0.6; v.z += nz * 0.6; } else { const b = Math.max(1.5, lost * 0.45); v.x += nx * b; v.z += nz * b; v.y = Math.max(v.y, Math.min(4, 1 + lost * 0.2)); } }
    if (this.t - this.ouch > 0.35 && lost > 3) { this.ouch = this.t; this.H.noise('thump', null, clamp(lost / 24, 0.12, 0.5)); for (const h of this.H.hands) this.H.buzz(h, 0.35, 40); } }

  // ---------------------------------------------------------------- the zip: straight there, and stood on it
  zip(h, from, way) {
    const H = this.H, B = this.B, Q = H.raid.now, bot = Q && Q.zip(from, way, _c), wall = !bot && this.side(from, way, _c), to = bot || (wall ? _c : this.spot(from, way, _c));      // (one of the bad robots first, then a wall, then somewhere to stand)
    if (!to) { H.buzz(h, 0.15, 20); return false; } const P = B.pos, far = Math.hypot(to.x - P.x, to.y - P.y, to.z - P.z); if (far < 1.6) return false; if (this.by) this.let(true); this.climb.free(); this.flips = 0; this.rope.on = false;
    // (over whatever's in the way: how high it has to bend to clear it)
    let up = clamp(far * 0.07, 0.35, 3); for (let i = 1; i < 14; i++) { const e = i / 14; if (wall && (1 - e) * far < 2.6) break; const y = this.world.top(P.x + (to.x - P.x) * e, P.z + (to.z - P.z) * e) + 0.5 - (P.y + (to.y - P.y) * e), b = 4 * e * (1 - e); if (y > up * b) up = Math.min(14, y / b); }
    this.zipping = { x0: P.x, y0: P.y, z0: P.z, x1: to.x, y1: to.y, z1: to.z, up, t: 0, T: clamp(0.5 + far / 21, 0.6, 2.6), h, stuck: 0, wall: !!wall, nx: wall ? wall.nx : 0, nz: wall ? wall.nz : 0 }; if (wall) this.hook.set(wall.x, wall.y, wall.z); else this.hook.set(to.x, to.y + 0.25, to.z); this.shoot(h, this.hook, wall); this.real = 1;
    if (B.air !== 'swing' || B.grounded) { B.push(_a.set(0, 1, 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.first = true; this.flying = true; this.keep.y = Math.max(this.keep.y, 0.5); this.zipping.v = (this.zv || (this.zv = V())).copy(this.keep); H.buzz(h, 0.7, 50); this.sound.reel(true, 1.2, 14); H.noise('zip', null, 0.7); H.did('zip'); return true; }
  // the side of a building, and not just under the top of it (then it's up on the roof): where he'd be on that wall
  side(from, way, out) { if (this.indoors) return null; const q = this.B.ray(from, way, FAR, _hit); if (!q || Math.abs(q.ny) > 0.5 || q.what === 'ground' || q.what === 'leaves' || q.what === 'tree' || q.what === 'post' || q.what === 'car') return null; const l = Math.hypot(q.nx, q.nz) || 1, nx = q.nx / l, nz = q.nz / l, f = this.B.floor(q.x + nx * 0.5, q.z + nz * 0.5), t = this.world.top(q.x - nx * 0.7, q.z - nz * 0.7); if (t - q.y < 0.75 || q.y < f + 1.1) return null; const W = this.onWall || (this.onWall = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 }); W.x = q.x; W.y = q.y; W.z = q.z; W.nx = nx; W.nz = nz; out.set(q.x + nx * 0.48, Math.max(f + 0.25, q.y - 1.35), q.z + nz * 0.48); return W; }
  spot(from, way, out) { return spot(this.H, from, way, FAR, out); }
  zoom(P, v, dt) { const Z = this.zipping; Z.t += dt; const e1 = clamp(Z.t / Z.T, 0, 1), e = e1 * e1 * (3 - 2 * e1) + (e1 - 1) * e1 * e1 * (Z.wall ? 0.2 : 0.5), k = 1 / Math.max(dt, 1e-3) * Math.min(1, dt * 14 + ease(Z.t * 4)); _a.set(Z.x0 + (Z.x1 - Z.x0) * e, Z.y0 + (Z.y1 - Z.y0) * e + Z.up * 4 * e * (1 - e) + 0.02, Z.z0 + (Z.z1 - Z.z0) * e); v.set((_a.x - P.x) * k, (_a.y - P.y) * k, (_a.z - P.z) * k); { const l = v.length(); if (l > 44) v.multiplyScalar(44 / l); } if (Z.v && Z.t < 0.3) v.lerpVectors(Z.v, v, ease(Z.t / 0.3));      // (out of whatever he was at, over a moment)
    if (_a.distanceTo(P) > 2.2) Z.stuck += dt; if (Z.t >= Z.T || Z.stuck > 0.3) { this.zipping = null; if (Z.stuck > 0.3) v.multiplyScalar(0.3); else { const l = Math.hypot(v.x, v.z), q = Math.min(1, 6 / (l || 1)); v.set(v.x * q, -0.5, v.z * q); } this.rope.kick = 0; { const l = this.cur[Z.h.i]; if (l) l.drop(); } if (Z.wall && Z.stuck < 0.3 && this.held(Z.h)) { v.set(0, 0, 0); this.climb.perch(Z.nx, Z.nz, Z.h); this.H.noise('thump', null, 0.3); } this.H.buzz(Z.h, 0.4, 40); } }

  // ---------------------------------------------------------------- every picture
  landed() { this.rope.row = 0; this.flips = 0; }
  update(dt) {
    const H = this.H, B = this.B, h = this.by; this.t += dt; this.first = true; this.keep.copy(B.vel); const S = this.lean; this.climb.update(dt); if (h) this.turnT += dt;
    // (the stick leans you over; on a screen, pushed forwards, it pulls you in as well)
    { const l = Math.hypot(H.look.x, H.look.z) || 1, fx = H.look.x / l, fz = H.look.z / l, s = H.stick; S.sx = -fz * s.x - fx * s.z; S.sz = fx * s.x - fz * s.z; if (!H.xr && this.rope.on) { const on = s.z < -0.5; if (on !== this.pushed) { this.pushed = on; H.lit('reel', on); } }
      // (his hand coming down, or in towards him, hauls the line in: five times as far as his hand goes. Up again, and he can do it again)
      if (h && H.xr && this.rope.on) { const y = h.palm.y - H.eye.y, r = Math.hypot(h.palm.x - H.eye.x, h.palm.z - H.eye.z); this.hy = Math.max(this.hy, y); this.hr = Math.max(this.hr, r); S.drawn = clamp(this.hy - y + (this.hr - r) * 0.5 - 0.14, 0, 0.8) * 5; } }
    if (this.flying) {
      if (B.air !== 'swing') { if (this.rope.on || this.zipping || this.climb.on) { B.push(_a.set(0, 2.2, 0)); B.mode('swing'); B.rope = this.tick; this.keep.copy(B.vel); } else { this.flying = false; B.rope = null; this.landed(); } }      // (a toe on the ground: that's no reason to stop)
      this.sound.wind(B.vel.length()); }
    if (h && this.rope.on) {
      if (this.rope.on && this.rope.ripe) { if ((this.buzzT -= dt) <= 0) { this.buzzT = 0.11; H.buzz(h, this.ripeSaid ? 0.45 : 0.8, 35); this.ripeSaid = true; } } }
    for (const l of this.lines) l.update(dt, this.t, this.rope.on || this.zipping ? this.rope.on ? this.rope.taut : 1 : 0.4); this.whirl(dt); { const c = this.cur; this.hold(c[0] && c[0].on, c[1] && c[1].on); } this.aiming(dt); this.folk.update(dt); this.parcels.update(dt); this.more.update(dt); }
  // his hand's shut round the cord while it's out: on a screen it's up in front of you as well (arms.js), in a headset it's your own hand
  hold(l, r) { const P = this.H.g.player, Q = this.poses; if (!this.H.xr) this.arms.want(l ? 'rope' : null, r ? 'rope' : null); else this.arms.want(null, null); Q.left = l ? POSES.handle : null; Q.right = r ? POSES.handle : null; if (l || r) { if (!P.handPose) P.handPose = Q; } else if (P.handPose === Q) P.handPose = null; }
  // what you're pointing at, before you fire: a gold ring just where it'd stick, a pale broken one if that'd be the sky (tinsel_stick.js), and flat on the ground, or a roof, where a squeeze would zip you to (that one a dozen times a second)
  aiming(dt) {
    const H = this.H, m = this.mark, xr = H.xr; let h = H.hands[this.aimI], ok = !this.climb.on || !!this.climb.hang; const out = ok && !this.indoors && !this.zipping; if (xr) { const o = H.hands[1 - this.aimI], good = (q) => q !== this.by && q.here && q.out > 0.55 && !q.full && !q.trigger && !q.grip; for (let i = 0; i < 2; i++) { const q = H.hands[i], S = this.sticks[i], y = out && good(q); if (y) S.look(q.palm, q.aim, this.keep, H.look, 2); S.show(y, q.palm, q.aim, H.eye); }      // (one for each hand)
      if (!good(h)) { if (good(o)) { this.aimI = 1 - this.aimI; h = o; } else ok = false; } }
    const from = xr ? h.palm : H.eye, way = xr ? h.aim : H.look; if (!xr) { if (out) this.stick.look(from, way, this.keep, H.look, 2); this.stick.show(out && !this.rope.on, from, way, H.eye); } this.stick.rest(0.3);
    if ((this.aimT -= dt) > 0) return; this.aimT = 0.08; ok = ok && (xr ? !this.flying || !this.rope.on : !this.flying); const to = ok && !this.side(from, way, _c) ? this.spot(from, way, _c) : null, d = to ? to.distanceTo(H.eye) : 0; if (!to || d < 3.5) { m.visible = false; return; } m.visible = true; m.position.set(to.x, to.y + 0.06, to.z); m.quaternion.setFromAxisAngle(_a.set(1, 0, 0), -Math.PI / 2); m.scale.setScalar(clamp(d * 0.11, 0.7, 5)); }
}
