// THE FAMILY'S CARS, AND DRIVING THEM: Nan's grey Renault Captur, Karen's black Ford EcoSport, Jimmy's blue Nissan Juke, Paul's black BMW 630d GT (modelled from
// Tommy's photos: tools/things/cars.py outside, carsin.py inside (Paul's: gt.py, gtin.py), carspec.py the measurements they all keep to). The level parks them (levels/stand.js park(): room.cars)
// and says where a car can go (room.roads: rectangles; room.ends: where the road runs out into the mist, and you're turned round).
//
//   GETTING IN    stood by one: the SIT button says DRIVE (C on a keyboard, A or X in a headset); or tap it, or point at it and press the trigger
//   DRIVING       the walking stick: forward to go, back to stop and reverse, sideways to steer. The horn: HORN, E, or a trigger. DRIVE's button gets you out
//   MANUAL        (a headset only) hold the wheel to steer, the triggers to go and go back: wheel.js, with the switch in the car that changes it, and the card that says how
//   OPENING UP    a tap (or a trigger, or a hand's squeeze) on the boot, the bonnet or a back door opens it, and shuts it. Sat in it, a tap on a side window winds it down: car_parts.js
//   THE TURBO     a lever between the seats (turbo.js): 1x, 2x or 3x as fast
//   THE SAT NAV   on the dashboard (satnav.js): the way to Nan's house, or to the clubhouse. Touch it, tap it or click it
//   CRASHING      whatever you drive into's shoved, knocked over, or (a home, a wall, a big tree) stops you, with a bang: crash.js
//   YOU CAN'T     hit anyone (it stops, and beeps). Off the road's fine, over the grass, down the dike's banks and up the hill to the sea wall (slower than on the tarmac, and it tips with the ground): only what's really solid stops it. Flat out is 30 miles an hour; it slows itself for a bend, and for the end of the road
// What a car's solid by (its blockers, colliders, the physics' box, the family's walking map) goes with it: taken away as you set off, put down where you leave it.
import * as THREE from 'three';
import * as things from '../things.js';
import { fxBus } from '../audio.js';
import { carBlocks } from '../levels/stand.js';
import { topOf } from '../levels/carshape.js';
import { SatNav, unitAhead } from './satnav.js';
import { Wheel } from './wheel.js';
import { Turbo } from './turbo.js';
import { Crash } from './crash.js'; import { CarFamily } from './car_family.js'; import { CarParts, tick } from './car_parts.js'; import { satAs } from './dashkit.js'; import { early } from '../early.js'; import { picture } from '../pace.js';

// (metres, in the car's own frame: its front to +z, up y, the driver's side -x. From carspec.py)
export const CARS = {
  captur: { who: 'Nan', own: "NAN'S CAR", L: 4.239, W: 1.797, H: 1.576, front: 1.262, rear: -1.377, track: 0.785, r: 0.343, eye: [-0.365, 1.265, -0.21], steer: [-0.365, 0.945, 0.265], tilt: 24, bonnet: 1.0, dash: { at: [-0.365, 0.9754, 0.5208], w: 0.066, tip: -0.366 } },
  ecosport: { who: 'Karen', own: "KAREN'S CAR", L: 4.017, W: 1.765, H: 1.66, front: 1.160, rear: -1.359, track: 0.76, r: 0.327, eye: [-0.355, 1.315, -0.24], steer: [-0.355, 0.985, 0.225], tilt: 26, bonnet: 1.05, dash: { at: [-0.4355, 0.9584, 0.5117], w: 0.03, tip: -0.349 }, hands: { r: 0.0535, tip: -0.349, mph: [-0.4355, 0.977, 0.520], rpm: [-0.2745, 0.977, 0.520] } },
  juke: { who: 'Jimmy', own: "JIMMY'S CAR", L: 4.210, W: 1.800, H: 1.595, front: 1.275, rear: -1.361, track: 0.78, r: 0.343, eye: [-0.365, 1.280, -0.22], steer: [-0.365, 0.960, 0.255], tilt: 24, bonnet: 1.05, dash: { at: [-0.4535, 0.9573, 0.5202], w: 0.026, tip: -0.349 }, hands: { r: 0.0465, tip: -0.349, deg: 132, mph: [-0.4535, 0.973, 0.5275], rpm: [-0.2765, 0.973, 0.5275] } },
  bmw: { who: 'Paul', own: "PAUL'S CAR", L: 5.091, W: 1.902, H: 1.538, front: 1.658, rear: -1.412, track: 0.80, r: 0.350, eye: [-0.375, 1.235, -0.155], steer: [-0.375, 0.928, 0.320], tilt: 24, bonnet: 1.0, dash: { at: [-0.375, 0.961, 0.583], w: 0.06, tip: -0.3665 }, hands: { r: 0.046, tip: -0.3665, deg: 128, mph: [-0.2808, 0.9535, 0.5803], rpm: [-0.4692, 0.9535, 0.5803] } },
};
const FAST = 13.4, GRASS = 8.5, BACK = 3.6, PULL = 4.4, STOP = 9, EASE = 2.6, GRIP = 5.2, MPH = 2.237, INSIDE = 9, THIN = 12;      // metres a second forwards and backwards; how it picks up, brakes, rolls to a stop; how hard it can corner; how close before its inside's drawn
let HANDED = 0; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _b = new THREE.Box3(), _hit = new THREE.Vector3(), _ray = new THREE.Ray(), _inv = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function sign(text, w, h, px = 512) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'), H = c.height, r = H * 0.28;
  g.fillStyle = 'rgba(18,24,38,0.92)'; g.beginPath(); g.roundRect(3, 3, px - 6, H - 6, r); g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffd84a'; g.stroke(); const L = [].concat(text); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  L.forEach((t, i) => { let s = H / (L.length + 0.7) * (i ? 0.62 : 0.86); const f = () => { g.font = `900 ${s}px "Arial Black", Arial, sans-serif`; }; f(); while (g.measureText(t).width > px * 0.9 && s > 10) { s -= 2; f(); } if (i) g.fillStyle = '#ffe9a8'; g.fillText(t, px / 2, H * (i + 0.72) / (L.length + 0.44)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 8; return m;
}
// (ahead of time, a bit at a time: every car's shapes, its sign and its stuck-on sat nav. rest(): somewhere to stop for the headset's hallway. All in one go it was a picture that didn't come)
const signs = new Map(), signOf = (C) => sign([C.hop || 'DRIVE ' + C.own, 'press  A  or  X'], 0.62, 0.2);
export async function carsAhead(cars, rest) { signs.clear(); for (const { id } of cars) { if (!things.has(id) || !CARS[id]) continue; for (const [n, how] of [['', null], ['-in', null], ['-steer', null], ['-wheel', { mid: true }], ['-far', null], ['-wheel-far', { mid: true }]]) { things.parts(id + n, how); await rest(); } signs.set(id, signOf(CARS[id])); await rest(); unitAhead(id); await rest(); } }

export class Car {
  constructor(id, at, scene, xr) {
    const C = this.C = CARS[id], D = this.D = at; this.id = id; this.x = at.x; this.z = at.z; this.ry = at.ry; this.home = { x: at.x, z: at.z, ry: at.ry }; this.v = 0; this.st = 0; this.roll = 0; this.blocks = at.blocks; void D;
    const G = this.group = new THREE.Group(); G.name = 'car ' + id; G.userData.live = true; const body = this.body = new THREE.Group(); G.add(body);
    const add = (n, how) => { const o = things.build(n, how); if (!o) return null; o.traverse(q => { if (q.isMesh) { q.castShadow = !q.material.transparent; q.receiveShadow = !q.material.transparent; } }); body.add(o); return o; }, dim = (o) => { if (o) o.traverse(q => { if (q.isMesh && q.geometry.attributes.day) q.material = things.inside(q.material); }); };      // (dim: lit by what daylight gets in at the windows)
    this.out = add(id); this.low = add(id + '-far'); this.in = add(id + '-in'); if (this.in) this.in.traverse(q => { q.castShadow = false; }); dim(this.in);
    // the steering wheel turns about its own middle (it's made stood up, its face to the driver), the top leaning away from you
    const sw = things.build(id + '-steer'); if (sw) { dim(sw); const p = new THREE.Group(); p.position.set(...C.steer); p.rotation.x = THREE.MathUtils.degToRad(C.tilt); this.rim = new THREE.Group(); this.rim.add(sw); p.add(this.rim); body.add(p); this.steerG = p; }
    // the four road wheels, one draw
    const W = things.parts(id + '-wheel', { mid: true }); if (W) { this.wheels = new THREE.InstancedMesh(W[0][0], W[0][1], 4); this.wheels.castShadow = true; this.wheels.frustumCulled = false; G.add(this.wheels); this.tyres = [W[0][0], (things.parts(id + '-wheel-far', { mid: true }) || W)[0][0]]; }
    if (this.out) this.out.traverse(q => { if (q.isMesh && !q.material.transparent) this.skin = q; }); this.todo = [this.in, this.low].map(o => o && o.children[0]).filter(Boolean); if (this.low) this.todo.splice(-1, 0, this.skin);      // (low: it again with fewer corners to it, for when it's a way off)
    this.spin = 0; this.sign = signs.get(id) || signOf(C); signs.delete(id); this.sign.visible = false; this.sign.position.set(-C.W / 2 - 0.12, 1.32, -0.1); this.sign.rotation.y = -Math.PI / 2; G.add(this.sign); this.xr = xr;
    // (what's drawn on its dashboard: the speed)
    if (this.in) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; this.dial = { g: c.getContext('2d'), t: new THREE.CanvasTexture(c), was: -1 }; this.dial.t.colorSpace = THREE.SRGBColorSpace; const o = at.dash || C.dash; if (o) { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.w / 2), new THREE.MeshBasicMaterial({ map: this.dial.t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.position.set(...o.at); m.rotation.set(o.tip || 0, Math.PI, 0, 'YXZ'); m.renderOrder = 4; body.add(m); this.dial.m = m; } }
    // (and the two hands on a clock-faced one: miles an hour (0 to 140) and how hard the engine's working (0 to 7), each from so many degrees one side of the top (hands.deg, 128) to the same the other)
    if (this.in && C.hands) { const H = C.hands, s = new THREE.Shape(); s.moveTo(-0.0016, -0.011); s.lineTo(0.0016, -0.011); s.lineTo(0.0007, H.r * 0.8); s.lineTo(-0.0007, H.r * 0.8); const g = new THREE.ShapeGeometry(s), c = new THREE.CircleGeometry(0.0062, 16), m = new THREE.MeshBasicMaterial({ color: 0xff5a2a, toneMapped: false }), k = new THREE.MeshBasicMaterial({ color: 0x0b0c0e }); this.hands = {}; this.handG = new THREE.Group();
      for (const n of ['mph', 'rpm']) { const p = new THREE.Group(), h = new THREE.Mesh(g, m), hub = new THREE.Mesh(c, k); p.position.set(...H[n]); p.rotation.set(H.tip, Math.PI, 0, 'YXZ'); h.position.z = 0.002; hub.position.z = 0.0026; p.add(h, hub); this.handG.add(p); this.hands[n] = h; } body.add(this.handG); this.point(0, 0); }
    this.parts = CarParts.of(this); scene.add(G); this.set(); this.near(1e9);
  }
  // (stood on the ground at its four wheels: up on the hill, nose down the bank. floor: how high the ground is, Driving gives it one)
  set(dt = 0) { const G = this.group, C = this.C, s = Math.sin(this.ry), c = Math.cos(this.ry); let y = 0, tip = 0, lean = 0;
    if (this.floor) { const h = (lx, lz) => this.floor(this.x + lx * c + lz * s, this.z - lx * s + lz * c), a = h(-C.track, C.front), b = h(C.track, C.front), d = h(-C.track, C.rear), e = h(C.track, C.rear); y = (a + b + d + e) / 4; tip = -Math.atan2((a + b - d - e) / 2, C.front - C.rear); lean = Math.atan2((b + e - a - d) / 2, 2 * C.track); y += Math.tan(tip) * (C.front + C.rear) / 2; }
    if (this.air) { this.y = this.air.y; this.tip = this.air.tip * (this.calm ? 0.55 : 1); this.lean = this.air.lean * (this.calm ? 0.55 : 1); G.position.set(this.x, this.y, this.z); G.rotation.set(this.tip, this.ry, this.lean, 'YXZ'); G.updateMatrixWorld(true); this.turnWheels(); return; }      // (up a ramp, or off the end of it: dream/story.js)
    if (this.calm) { tip *= 0.55; lean *= 0.55; } const k = dt ? 1 - Math.exp(-12 * dt) : 1;      // (calm: with somebody in it in a headset it tips about half as far: they're sat level, so the wheel would swing away from their hands)
    this.y = (this.y || 0) + (y - (this.y || 0)) * (dt ? 1 - Math.exp(-22 * dt) : 1); this.tip = (this.tip || 0) + (tip - (this.tip || 0)) * k; this.lean = (this.lean || 0) + (lean - (this.lean || 0)) * k;
    G.position.set(this.x, this.y, this.z); G.rotation.set(this.tip, this.ry, this.lean, 'YXZ'); G.updateMatrixWorld(true); this.turnWheels(); }
  turnWheels() { const W = this.wheels, C = this.C; if (!W) return; let i = 0; for (const [z, k] of [[C.front, 1], [C.rear, 0]]) for (const s of [-1, 1]) { _q.setFromEuler(_e.set(0, (s > 0 ? Math.PI : 0) + (k ? -this.st : 0), 0, 'YXZ')); _q.multiply(_q2.setFromAxisAngle(_v.set(1, 0, 0), s > 0 ? -this.spin : this.spin)); W.setMatrixAt(i++, _m.compose(_p.set(s * C.track, C.r, z), _q, _s)); } W.instanceMatrix.needsUpdate = true; }
  // (thin: the one with fewer corners, a way off. bent: knocked about, its dents are in the full one (crash_fx.js). And what it isn't wearing just yet is handed to the graphics chip as you come near, one shape at a time, by drawing
  // a single corner of it: so nothing stops the moment it turns into its full self, or its seats come into view)
  near(d) { let P = this.part; if (P) { P.geometry.setDrawRange(0, Infinity); P.frustumCulled = true; P = this.part = null; }
    const lo = !!this.low && d > (this.thin ? THIN - 1 : THIN) && !this.bent, on = d < INSIDE, I = this.in && this.in.children[0], L = this.low && this.low.children[0]; if (this.thin !== lo && this.wheels) this.wheels.geometry = this.tyres[+lo]; this.thin = lo;
    if (this.todo.length && d < 45 && performance.now() - HANDED > 50) { P = this.todo.pop(); if (P && P !== (lo ? L : this.skin) && !(P === I && on)) { HANDED = performance.now(); P.geometry.setDrawRange(0, 3); P.frustumCulled = false; this.part = P; } else P = null; }
    if (L) { this.low.visible = lo || P === L; this.skin.visible = !lo || P === this.skin; } if (I) { this.in.visible = on || P === I; if (this.steerG) this.steerG.visible = on; }
    const by = on && d < 5; if (this.by === by) return; this.by = by; if (this.dial && this.dial.m) this.dial.m.visible = by; if (this.handG) this.handG.visible = by; if (this.unit) this.unit.visible = by; }      // (the hands on its clocks are a millimetre wide: from right by it)
  dir(out = _v) { return out.set(Math.sin(this.ry), 0, Math.cos(this.ry)); }
  local(x, y, z, out) { const s = Math.sin(this.ry), c = Math.cos(this.ry); return out.set(this.x + x * c + z * s, y, this.z - x * s + z * c); }
  point(mph, rpm) { if (!this.hands) return; const D = this.C.hands.deg || 128, at = (h, k) => { h.rotation.z = -THREE.MathUtils.degToRad(-D + 2 * D * Math.min(1, Math.max(0, k))); }; at(this.hands.mph, mph / 140); at(this.hands.rpm, rpm / 7000); }
  // (way: the indicator that's lit just now: -1 left, 1 right)
  speedo(mph, way = 0) { const D = this.dial, k = mph + way * 1000; if (!D || !D.m || D.was === k) return; D.was = k; const g = D.g; g.clearRect(0, 0, 128, 64); g.fillStyle = '#eaf4ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 60px Arial, sans-serif'; g.fillText(String(mph), 64, 34); if (way) { const x = way > 0 ? 126 : 2; g.fillStyle = '#35ff6a'; g.beginPath(); g.moveTo(x, 32); g.lineTo(x - way * 20, 14); g.lineTo(x - way * 20, 50); g.fill(); } D.t.needsUpdate = true; }
  // (a hand by one of its front doors' handles, either side: squeezing there gets you in, the same as A or X)
  touch(p) { const q = this.group.worldToLocal(_hit.copy(p)), C = this.C, x = Math.abs(q.x) - C.W / 2; return x > -0.2 && x < 0.3 && q.y > 0.5 && q.y < 1.5 && q.z > -1.2 && q.z < 1; }
  rayHit(ray) { this.group.updateMatrixWorld(); _inv.copy(this.group.matrixWorld).invert(); _ray.copy(ray).applyMatrix4(_inv); const C = this.C; _b.min.set(-C.W / 2, 0.1, -C.L / 2); _b.max.set(C.W / 2, C.H, C.L / 2); const h = _ray.intersectBox(_b, _hit); return h ? h.distanceTo(_ray.origin) : Infinity; }
  dispose() { if (this.parts) this.parts.settle(); this.group.removeFromParent(); this.sign.geometry.dispose(); this.sign.material.map.dispose(); this.sign.material.dispose(); if (this.wheels) this.wheels.dispose(); if (this.dial) { this.dial.t.dispose(); if (this.dial.m) { this.dial.m.geometry.dispose(); this.dial.m.material.dispose(); } } if (this.handG) this.handG.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); }
}

// ---- the engine, the horn, the bump: made up as they're needed, like every other sound here
class Noise {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out } = B, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'triangle'; o1.frequency.value = 38; o2.frequency.value = 76; f.type = 'lowpass'; f.frequency.value = 220; f.Q.value = 1.2; g.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(out); n.buffer = B.noise; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 260; nf.Q.value = 0.6; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(out); const o3 = ctx.createOscillator(), wg = ctx.createGain(); o3.type = 'sine'; o3.frequency.value = 900; wg.gain.value = 0; o3.connect(wg); wg.connect(out); o3.start(); o1.start(); o2.start(); n.start();      // (o3: the turbo's whistle)
    g.gain.setTargetAtTime(0.09, ctx.currentTime, 0.12); this.on = { ctx, o1, o2, o3, f, g, n, ng, wg }; this.spin = 0; }
  // (T: what the turbo's in; pull: whether it's picking up. It winds up as it pulls, and sinks away)
  set(v, throttle, soft = false, T = 1, pull = 0) { const A = this.on; if (!A) return; const t = A.ctx.currentTime, far = Math.abs(v) / FAST, k = Math.min(1, far), over = Math.max(0, Math.min(2, far - 1)), gear = (far * 2.6 / (1 + 0.45 * over)) % 1, hz = 36 + 30 * k + 13 * over + (26 + 8 * over) * gear * (k > 0.02 ? 1 : 0) + 10 * throttle; this.spin += ((T > 1 ? (0.35 + 0.65 * pull) * Math.min(1, 0.25 + far / T) * throttle : 0) - this.spin) * 0.05; A.o3.frequency.setTargetAtTime(700 + 2300 * this.spin * (T > 2 ? 1.25 : 1), t, 0.08); A.o1.frequency.setTargetAtTime(hz, t, 0.09); A.o2.frequency.setTargetAtTime(hz * 2, t, 0.09); A.f.frequency.setTargetAtTime(200 + 420 * k + 240 * throttle + 220 * over, t, 0.1); for (const [g, a] of [[A.g.gain, 0.075 + 0.05 * throttle], [A.ng.gain, (soft ? 0.3 : 0.11) * k * (1 + 0.8 * over)], [A.wg.gain, 0.014 * this.spin * this.spin]]) { g.cancelScheduledValues(t); g.setTargetAtTime(a, t, 0.1); g.setTargetAtTime(0, t + 0.4, 0.12); } }      // (nothing said for a moment, as when it's paused: it dies away)
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.ctx.currentTime; A.g.gain.setTargetAtTime(0, t, 0.12); A.ng.gain.setTargetAtTime(0, t, 0.1); A.wg.gain.setTargetAtTime(0, t, 0.1); for (const o of [A.o1, A.o2, A.o3, A.n]) try { o.stop(t + 0.8); } catch (e) {} }
  horn(id, long = 0.38) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime, k = { captur: [440, 554], ecosport: [370, 466], juke: [494, 622], bmw: [415, 523] }[id] || [440, 554], g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 0.015); g.gain.setValueAtTime(0.13, t + long); g.gain.linearRampToValueAtTime(0, t + long + 0.05); f.connect(g); g.connect(out);
    for (const h of k) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(t); o.stop(t + long + 0.1); } }
  beep(n = 2) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime; for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 1250; g.gain.setValueAtTime(0.05, t + i * 0.16); g.gain.setValueAtTime(0, t + i * 0.16 + 0.08); o.connect(g); g.connect(out); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 0.1); } }
}

export class Driving {
  // g: main.js's game. o: { allowed() -> true or why not, hint(text), fade(fn) (the headset's), onChange() }
  constructor(g, o = {}) {
    this.g = g; this.o = o; this.cars = []; this.now = null; this.snd = new Noise(); this.inp = { x: 0, y: 0 }; this.t = 0; this.saidT = 0; this.dead = false; const room = g.room, SC = room.scale || 1;
    this.roads = (room.roads || []).map(r => ({ x0: r.x0 * SC, x1: r.x1 * SC, z0: r.z0 * SC, z1: r.z1 * SC, pave: r.pave })); this.ends = (room.ends || []).map(e => ({ ...e, at: e.at * SC, near: e.near * SC, far: e.far * SC }));
    for (const c of room.cars || []) if (things.has(c.id)) { const q = new Car(c.id, { ...c, x: c.x * SC, z: c.z * SC, blocks: c.blocks }, g.scene); if (room.park && room.floorAt) q.floor = (x, z) => room.park.ground(x, z); this.cars.push(q); }
    this.walls = null; this.nav = new SatNav(this); this.turbo = new Turbo(this); this.wheel = new Wheel(this); this.crash = new Crash(this); this.folk = new CarFamily(this);
  }
  get driving() { return !!this.now; }
  // the one you're stood by (its nearest side), if there is one
  by(max = 1.15) { const h = this.g.player.head; let best = null, bd = max; for (const c of this.cars) { if (c.barred) continue; if (c.wreck) continue; const s = Math.sin(c.ry), k = Math.cos(c.ry), dx = h.x - c.x, dz = h.z - c.z, lx = dx * k - dz * s, lz = dx * s + dz * k, d = Math.hypot(Math.max(0, Math.abs(lx) - c.C.W / 2), Math.max(0, Math.abs(lz) - c.C.L / 2)); if (d < bd) { bd = d; best = c; } } return best; }
  tap(ray, reach) { if (this.now) return !!(this.now.parts && this.now.parts.inside(ray)); let best = null, bd = reach; for (const c of this.cars) { if (c.barred) continue; const d = c.wreck ? Infinity : c.rayHit(ray); if (d < bd) { bd = d; best = c; } } if (!best) return false; if (!this.opens(best, best.parts && best.parts.tap(ray, this.g.player.head, reach))) this.getIn(best); return true; }
  // (what came of trying to open some part of it: false, it wasn't one)
  opens(car, was) { if (was === 'jam') this.say('It\'s bent: it won\'t open!'); return !!was; }

  // what's in the way of a car: everything solid near a road that isn't one of ours (worked out once: nothing else out there moves)
  solid() { if (this.walls) return this.walls; const near = (b) => this.roads.some(r => b.x1 > r.x0 - 1 && b.x0 < r.x1 + 1 && b.z1 > r.z0 - 1 && b.z0 < r.z1 + 1), mine = new Set(this.cars.flatMap(c => c.blocks || [])), P = this.g.room.park; return this.walls = (this.g.room.blockers || []).filter(b => !b.door && !b.pocket && !b.park && !mine.has(b) && (b.y1 ?? 1) > 0.25 && b.x0 > -9000 && (near(b) || (P && P.road((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) > -1 - Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2))); }      // (the park's own homes, cars and posts are in its own map of where a car can go)
  // how far a car stood at (x, z) turned ry would be into something: 0 is clear
  into(car, x, z, ry) { return this.crash.into(car, x, z, ry); }
  // two cars, each turned its own way: how far into each other (0: clear)
  touch(x, z, s, c, hw, hl, o) {
    const S = Math.sin(o.ry), K = Math.cos(o.ry), HW = o.C.W / 2, HL = o.C.L / 2, dx = o.x - x, dz = o.z - z; let least = Infinity;      // (sideways is (cos, -sin), ahead is (sin, cos))
    for (const [ax, az] of [[c, -s], [s, c], [K, -S], [S, K]]) { const r = hw * Math.abs(c * ax - s * az) + hl * Math.abs(s * ax + c * az) + HW * Math.abs(K * ax - S * az) + HL * Math.abs(S * ax + K * az) - Math.abs(dx * ax + dz * az); if (r <= 0) return 0; if (r < least) least = r; }
    return least;
  }
  // how fast it can be going and still stop short of whatever's in its way, the way it's turning
  clear(car, grip = 1) { const v = car.v, D = 15 * grip, L = v * v / D + 0.8, C = car.C, b = C.front - C.rear, n = grip > 1 ? Math.min(22, Math.ceil(L / 1.9)) : Math.min(8, Math.ceil(L / 1.4)), f = Math.sign(v) * L / n, was = this.into(car, car.x, car.z, car.ry) + 0.12; let x = car.x + Math.sin(car.ry) * C.rear, z = car.z + Math.cos(car.ry) * C.rear, a = car.ry;
    for (let i = 1; i <= n; i++) { x += Math.sin(a) * f; z += Math.cos(a) * f; a -= f / b * Math.tan(car.st); if (this.into(car, x - Math.sin(a) * C.rear, z - Math.cos(a) * C.rear, a) > was) return Math.max(1.4, Math.sqrt(D * Math.max(0, L / n * (i - 1) - 0.2))); } return 99; }

  // ---------------------------------------------------------------- in and out
  getIn(car) {
    if (this.now || this.dead || this.busy || car.wreck) return; const why = this.o.allowed ? this.o.allowed() : true; if (why !== true) { this.say(why); return; }
    const p = this.g.player, xr = this.g.renderer.xr.isPresenting; this.busy = true; if (p.seated) p.standUp(); this.o.empty && this.o.empty(); if (car.parts) car.parts.open('doorF2'); this.wiped = false;
    this.fade(() => { this.busy = false; if (this.dead || !this.cars.includes(car)) return; this.now = car; car.v = 0; car.near(0); car.sign.visible = false; this.take(car);
      p.seatAnim = null; p.seat = { car: true, x: car.x, z: car.z, yaw: car.ry, h: 0.66 }; p.drive = this; this.was = { y: p.rig.position.y - (p.floorY || 0), yaw: p.rig.rotation.y };
      p.rig.updateMatrixWorld(true); this.place(xr, true); this.nav.into(car); if (car.gear) car.on(xr); else { this.turbo.into(car); this.snd.start(); if (!(car.parts && car.parts.behind(false))) this.door(); } this.o.onChange && this.o.onChange(true);      // (car.gear: something with its own way of going, extras/scooter.js: no turbo lever, and its own noise)
      if (car.gear) return; if (xr) this.wheel.into(car); else if (!this.told) { this.told = true; this.say('Forward to go, back to stop, sideways to steer'); } else this.say('🚗 ' + car.C.own); });
  }
  getOut() {
    const car = this.now; if (!car || this.busy || car.ride) return; if (Math.abs(car.v) > 0.6) { this.brake = true; return; }      // (it stops first)
    this.brake = false; this.busy = true; if (car.parts) car.parts.open('doorF2', 0.28); const p = this.g.player, B = this.g.room.outer || this.g.room.bounds;
    this.fade(() => { this.busy = false; if (this.now !== car) return; let far = false;
      let at = this.beside(car); if (!at) { far = true; car.x = car.home.x; car.z = car.home.z; car.ry = car.home.ry; car.st = 0; car.set(); at = this.beside(car) || { x: clamp(car.x, B.x0 + 0.5, B.x1 - 0.5), z: clamp(car.z, B.z0 + 0.5, B.z1 - 0.5) }; }      // (too far from home to walk back: the car's put back where it lives, and you with it)
      car.v = 0; this.now = null; p.drive = null; p.seat = null; p.seatAnim = null; p.sitY = 0; const yaw = car.ry + Math.PI, fl = this.g.room.floorAt ? this.g.room.floorAt(at.x, at.z) || 0 : 0;
      if (p.flatMode) { p.flatYaw = turnTo(yaw - this.was.yaw); p.flatPitch = -0.1; if (p.flatGrip) p.flatGrip.visible = true; } p.rig.rotation.set(0, this.g.renderer.xr.isPresenting ? p.rig.rotation.y : this.was.yaw, 0); p.rig.position.y = this.was.y + fl; p.floorY = fl; p.handsOff = false;
      p.rig.updateMatrixWorld(true); p.camera.getWorldPosition(_v); p.rig.position.x += at.x - _v.x; p.rig.position.z += at.z - _v.z; p.rig.updateMatrixWorld(true); p.resetHandHistory && p.resetHandHistory();
      this.nav.out(); this.turbo.out(); this.wheel.out(); this.leave(car); if (car.gear) car.off(); else { this.snd.stop(); if (!(car.parts && car.parts.behind(true))) this.door(); } this.o.onChange && this.o.onChange(false); if (far) this.say(car.stolen || car.police || car.gear ? 'Put back where it was' : 'Parked back at Nan\'s'); else if (car.parts && !this.toldOpen) { this.toldOpen = true; this.say(this.g.renderer.xr.isPresenting ? 'Squeeze the boot, the bonnet or a back door to open it' : 'Tap the boot, the bonnet or a back door to open it'); } });
  }
  // out this instant, whatever it's doing (the game's started again, you're being put somewhere else): home: the cars go back where they live, too
  // (so far up the road you couldn't walk back to it: parked where it lives, and you by it, as when you get out)
  quit(home = false) { const c = this.now, p = this.g.player; let at = c ? this.beside(c) : null; if (c && !at && !home) { const H = c.home; c.x = H.x; c.z = H.z; c.ry = H.ry; c.st = 0; c.set(); at = this.beside(c); } if (c) { c.v = 0; this.now = null; this.brake = this.busy = false; p.drive = null; p.seat = null; p.seatAnim = null; p.sitY = 0; p.handsOff = false; p.rig.position.y = this.was.y + (p.floorY || 0); if (p.flatMode) { p.rig.rotation.set(0, this.was.yaw, 0); if (p.flatGrip) p.flatGrip.visible = true; } p.rig.updateMatrixWorld(true); p.resetHandHistory && p.resetHandHistory(); this.nav.out(); this.turbo.out(); this.wheel.out(); this.leave(c); if (c.gear) c.off(); this.snd.stop(); this.o.onChange && this.o.onChange(false); }
    if (home) { this.nav.reset(); this.crash.mend(); }
    if (home) for (const o of this.cars) { const H = o.home; if (Math.hypot(o.x - H.x, o.z - H.z) < 0.02 && Math.abs(turnTo(o.ry - H.ry)) < 0.01) continue; this.take(o); o.x = H.x; o.z = H.z; o.ry = H.ry; o.st = 0; o.set(); this.leave(o); }
    return at ? { x: at.x, z: at.z, yaw: c.ry + Math.PI } : null; }      // (where to stand, if you were in one)
  // somewhere to stand by it: your own door first
  beside(car) { const B = this.g.room.outer || this.g.room.bounds, P = this.g.room.park, C = car.C, ok = (x, z) => (!P || P.clear(x, z) > 0.25) && x > B.x0 + 0.4 && x < B.x1 - 0.4 && z > B.z0 + 0.4 && z < B.z1 - 0.4 && !(this.g.room.blockers || []).some(b => !b.soft && !b.door && (b.y1 ?? 1) > 0.25 && x > b.x0 - 0.24 && x < b.x1 + 0.24 && z > b.z0 - 0.24 && z < b.z1 + 0.24) && !this.cars.some(o => o !== car && Math.hypot(o.x - x, o.z - z) < 1.4);
    for (const [lx, lz] of [[-C.W / 2 - 0.55, -0.2], [C.W / 2 + 0.55, -0.2], [-C.W / 2 - 0.55, -1.2], [C.W / 2 + 0.55, -1.2], [0, -C.L / 2 - 0.6], [0, C.L / 2 + 0.6]]) { car.local(lx, 0, lz, _w); if (ok(_w.x, _w.z)) return { x: _w.x, z: _w.z }; } return null; }
  door() { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'lowpass'; f.frequency.value = 340; g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.002, t + 0.17); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + 0.2); }
  say(t) { const h = this.g.hud; if (h && h.toast) h.toast(t, 4); else this.o.hint && this.o.hint(t); }
  fade(fn) { const xr = this.g.renderer.xr.isPresenting; if (xr && this.o.fade) { this.o.fade(fn); return; }
    if (!this.g.player.flatMode || window.__nofade) { fn(); return; } let d = this.dark; if (!d) { d = this.dark = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:#05060a;opacity:0;pointer-events:none;z-index:4;transition:opacity .14s linear'; document.body.appendChild(d); } d.style.opacity = '1'; setTimeout(() => { try { fn(); } finally { setTimeout(() => { d.style.opacity = '0'; }, 60); } }, 150); }

  // ---------------------------------------------------------------- what it's solid by
  take(car) { const R = this.g.room, P = this.g.physics, o = car.blocks || [], out = (L, b) => { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); }; for (const b of o) out(R.blockers, b); for (const c of o.cols || []) { out(R.colliders, c); P && P.removeBox && P.removeBox(c.min.x, c.max.x, c.min.z, c.max.z); } car.blocks = []; this.walls = null; this.map(o); this.drop(car, o); }
  leave(car) { car.calm = false; if (car.dive) car.body.rotation.x = car.dive = 0; { const A = this.g.room.park && this.g.room.park.ahead; if (A) A.x = A.z = 0; } car.set(); car.rpm = 0; car.point(0, 0); const R = this.g.room, P = this.g.physics, up = car.y || 0; car.blocks = carBlocks(car.C, car.x, car.z, car.ry, car.id); if (Math.abs(up) > 0.02) { for (const b of car.blocks) if (b.y1 != null) b.y1 += up; for (const c of car.blocks.cols) { c.min.y += up; c.max.y += up; } } { const K = R.park; if (K) { K.under = null; K.movers.length = 0; K.dirty = true; } } R.blockers.push(...car.blocks); for (const c of car.blocks.cols) { R.colliders.push(c); P && P.addBox && c.max.y > 0.05 && P.addBox(c.min.x, c.max.x, c.min.z, c.max.z, c.max.y); } this.walls = null; this.map(car.blocks); }
  // what's drawn at a spot (room.drawnOn, floortop.js: only what never moves), and now the top of a car if there's one stood there
  over(on) { return (x, z, y, deep = 6) => { let s = on(x, z, y, deep); for (const c of this.cars) { const dx = x - c.x, dz = z - c.z; if (c === this.now || dx * dx + dz * dz > 7.6) continue; const n = Math.sin(c.ry), k = Math.cos(c.ry), h = topOf(c.id, dx * k - dz * n, dx * n + dz * k) + (c.y || 0); if (h <= y && h >= y - deep && !(s >= h)) s = h; } return s; }; }
  // the family's walking map, where a car was or is now
  map(list) { const N = this.g.room.nav, B = this.g.room.blockers || []; this.g.room.__bgrid = this.g.room.__sweep = null; if (!N || !N.free || !list.length) return; const pad = 0.28, b = this.g.room.bounds;
    const x0 = Math.min(...list.map(q => q.x0)) - 0.6, x1 = Math.max(...list.map(q => q.x1)) + 0.6, z0 = Math.min(...list.map(q => q.z0)) - 0.6, z1 = Math.max(...list.map(q => q.z1)) + 0.6, near = B.filter(q => q.x1 > x0 - 1 && q.x0 < x1 + 1 && q.z1 > z0 - 1 && q.z0 < z1 + 1);
    for (let j = Math.max(0, Math.floor((z0 - N.z0) / N.cell)); j <= Math.min(N.nz - 1, Math.floor((z1 - N.z0) / N.cell)); j++) for (let i = Math.max(0, Math.floor((x0 - N.x0) / N.cell)); i <= Math.min(N.nx - 1, Math.floor((x1 - N.x0) / N.cell)); i++) { const x = N.x0 + (i + 0.5) * N.cell, z = N.z0 + (j + 0.5) * N.cell;
      N.free[j * N.nx + i] = x > b.x0 + pad && x < b.x1 - pad && z > b.z0 + pad && z < b.z1 - pad && !near.some(q => x > q.x0 - pad && x < q.x1 + pad && z > q.z0 - pad && z < q.z1 + pad) ? 1 : 0; } }
  // (anything that was sat on its roof or bonnet falls off as it goes: nothing's left hanging in the air)
  drop(car, list) { const on = (p) => list.some(b => p.x > b.x0 - 0.1 && p.x < b.x1 + 0.1 && p.z > b.z0 - 0.1 && p.z < b.z1 + 0.1) && p.y > 0.3; for (const it of (this.g.items && this.g.items.items) || []) if (!it.heldBy && on(it.pos)) { it.resting = false; it.vel.y += 0.3; } this.o.shake && this.o.shake(on); }

  // ---------------------------------------------------------------- each picture
  // (a headset's trigger, pointed out at a side window: it winds down, or up)
  window(h) { const P = this.now && this.now.parts; if (!P || !h.ctrl) return false; h.ctrl.getWorldPosition(_p); _ray.origin.copy(_p); _ray.direction.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); return P.inside(_ray); }
  // (turning at a crawl or a corner, the indicator goes: a click, and its arrow on the dashboard. -> which arrow's lit just now)
  blink(car, dt) { const s = !car.gear && Math.abs(car.st) > 0.2 && Math.abs(car.v) > 0.3 && Math.abs(car.v) < 9 ? Math.sign(car.st) : 0, B = this.bl || (this.bl = { way: 0, left: 0, t: 0, on: false }); if (s) { if (B.left <= 0 || B.way !== s) B.t = 0; B.way = s; B.left = 0.7; } else B.left -= dt; B.t += dt; const on = B.left > 0 && B.t % 0.72 < 0.36; if (on !== B.on) { B.on = on; tick(on); } return on ? B.way : 0; }
  // (player.js: the headset's walking stick, while you're driving)
  stick(x, y) { this.inp.x = x; this.inp.y = y; }
  horn() { const c = this.now; if (!c || this.t - (this.hornT || -9) < 0.25) return; this.hornT = this.t; if (!(c.horn && c.horn() === true)) this.snd.horn(c.id); for (const h of this.g.player.hands) h.pulse && h.pulse(0.3, 60); this.o.onHorn && this.o.onHorn(c); }
  place(xr, first = false) {
    const c = this.now, p = this.g.player, R = p.rig; const S = satAs(p, xr); _w.set(...c.C.eye).add(S.off).applyMatrix4(c.group.matrixWorld); p.seat.x = c.x; p.seat.z = c.z; p.seat.yaw = c.ry;
    if (!xr) { R.rotation.set(-c.tip || 0, c.ry + Math.PI + S.yaw, -c.lean || 0, 'YXZ'); R.position.copy(_w).sub(_v.set(0, p.eyeH ?? 1.6, 0).applyQuaternion(R.quaternion)); if (first) { p.flatYaw = 0; p.flatPitch = S.pitch; } if (p.flatGrip) p.flatGrip.visible = false; R.updateMatrixWorld(true); return; }
    // in the headset your head's put at the driver's once, as you get in, and after that you and your room ride along with the car: lean, look round, it's all yours
    if (first) { p.camera.getWorldDirection(_v); const have = Math.atan2(_v.x, _v.z); p.rotateAroundHead(turnTo(c.ry - have)); R.updateMatrixWorld(true); p.camera.getWorldPosition(_v); R.position.add(_p.subVectors(_w, _v)); R.updateMatrixWorld(true); c.group.updateMatrixWorld(true); this.ride = { yaw: R.rotation.y - c.ry, at: _p.set(...(c.C.steer || c.C.eye)).applyMatrix4(c.group.matrixWorld).sub(R.position).applyAxisAngle(_v.set(0, 1, 0), -c.ry).clone() }; return; }
    // (you stay level, whatever the car's stood on, and it's the steering wheel you're hung from: so that keeps its place under your hands as the car tips round it)
    R.rotation.set(0, c.ry + this.ride.yaw, 0); R.position.set(...(c.C.steer || c.C.eye)).applyMatrix4(c.group.matrixWorld).sub(_v.copy(this.ride.at).applyAxisAngle(_p.set(0, 1, 0), c.ry)); R.updateMatrixWorld(true); this.crash.jolt(R);
  }
  // (the lever and the sat nav's screen, made while you're about the house: getting in was a fifth of a second's work on a phone, all in the one picture)
  async ahead() { this.early = true; try { await picture(); if (this.dead) return; if (!this.turbo.G) for (const _ of this.turbo.making()) { await picture(); if (this.dead || this.turbo.G) break; } if (this.dead) return; await early(this.turbo.G, [], () => !this.dead && !this.now); if (this.dead || !this.nav.map) return; await early(this.nav.make(), [], () => !this.dead && !this.now); } catch (e) { console.warn('car, ahead', e); } }
  update(dt) {
    if (this.dead) return; this.t += dt; if (this.t > 6 && !this.early && !this.now && this.cars.length) this.ahead(); this.crash.update(dt); const g = this.g, p = g.player, xr = g.renderer.xr.isPresenting, me = this.now, h = p.head;
    for (const c of this.cars) { const d = c === me ? 0 : Math.hypot(c.x - h.x, c.z - h.z); if (c !== me) c.near(d); if (c.parts) c.parts.update(dt, d); }
    if (!me) { this.folk.update(dt); this.ask(xr); return; }
    const C = me.C, lock = p.menuLock || p.stunned || this.busy; let x = 0, y = 0; if (xr) this.turbo.hands(dt, lock); const man = xr ? (me.gear ? me.bars(dt, lock) : this.wheel.read(dt, lock)) : null; let T = this.turbo.n, B = T === 1 ? 1 : T === 2 ? 1.5 : 2;      // (man: the wheel and the triggers, if that's how they're driving)
    if (xr) { x = this.inp.x; y = -this.inp.y; p.handsOff = true; for (const q of p.hands) { const b = q.source && q.source.gamepad && q.source.gamepad.buttons, on = !!(b && b[0] && b[0].pressed); if (on && !q._horn && !lock && !(this.g.dream && this.g.dream.busy(q)) && !this.wheel.takes(q) && !this.nav.trigger(q) && !this.window(q)) this.horn(); q._horn = on; } } else { x = p.flatMove.x; y = -p.flatMove.z; } this.inp.x = this.inp.y = 0;
    if (man) { const gun = p.hands.some(q => this.g.dream && this.g.dream.busy(q)); if (!gun || man.x) x = man.x; if (!gun || man.y) y = man.y; }      // (the dream: a gun in the right hand has the trigger, so the left stick's the pedals, and steers if nobody's holding the wheel)
    if (lock || this.brake || this.crash.dazed) { x = 0; y = 0; } const shape = (v, d) => Math.sign(v) * Math.pow(clamp((Math.abs(v) - d) / (1 - d), 0, 1), 1.35); if (!man) { x = shape(x, 0.14); y = shape(y, 0.12); }
    // go, stop, back
    if (me.gear) { T = me.gear(dt, y); B = 1.2; }      // (and nothing anybody does to it makes it go any worse: dream/wreck.js, heat_block.js)
    const P = this.g.room.park, soft = this.soft = !!(P && !me.gear && P.grassy(me.x, me.z)), want = y > 0 ? y * (soft ? GRASS : FAST) * T : y * BACK * B, slow = this.brake || (Math.sign(want) !== Math.sign(me.v) && Math.abs(me.v) > 0.05 && Math.abs(want) > 0.05); let rate = slow ? STOP * T : Math.abs(want) > Math.abs(me.v) ? PULL * T * (soft ? 0.75 : 1) : EASE * T + (Math.abs(want) < 0.05 ? 0.8 : 0); if (Math.abs(want) < 0.05 && !this.brake) rate = 2.2 * T; if (T === 1 && !slow && Math.abs(me.v) > FAST) rate = 7;      // (T: what the turbo lever's in. Out of turbo, it comes down quickly)
    const v0 = me.v; if (!this.wiped && me.parts && Math.abs(me.v) > 2) { this.wiped = true; me.parts.wipe(3); }
    this.goes = Math.abs(want) > 0.5 ? want : 0; this.pull = !slow && Math.abs(want) > Math.abs(me.v) + 0.3 ? 1 : 0;
    me.v += clamp((slow ? 0 : want) - me.v, -rate * dt, rate * dt); if (Math.abs(me.v) < 0.02 && Math.abs(want) < 0.05) me.v = 0;
    // (tight at a crawl, so you can turn round in the road; gentle once you're moving)
    const q0 = C.front - C.rear, grip = Math.max(T, Math.min(3, Math.abs(me.v) / FAST)), most = Math.min(0.93, Math.atan(GRIP * Math.pow(grip, 1.35) * q0 / Math.max(1, me.v * me.v)), grip > 1 ? Math.atan(1.5 * q0 / Math.max(1, Math.abs(me.v))) : 9), st0 = me.st; { const q = (man ? 6 : 1.9) * dt; me.st += clamp(x * most - me.st, -q, q); } void st0;
    // (on rails: the dream's ramp. It says where it goes)
    const ride = !!me.ride; if (ride) me.ride(dt, x, y);
    // (and what's coming: along the way it's turning, as far as it'd take to stop. A hedge or a kerb there and it's already slowing, so it eases up to things instead of banging into them)
    if (!ride && Math.abs(me.v) > 1.5 && this.crash.eases(want, me.v)) { const can = this.clear(me, grip); if (Math.abs(me.v) > can) me.v = Math.sign(me.v) * Math.max(can, Math.abs(me.v) - 11 * grip * dt); }
    for (let go = me.v && !ride ? Math.min(5, Math.ceil(Math.abs(me.v) * dt / 0.32)) : 0, D = dt / go; go > 0 && me.v; go--) { const f = me.v * D, b = C.front - C.rear, back = -C.rear, s = Math.sin(me.ry), k = Math.cos(me.ry), rx = me.x - s * back + s * f, rz = me.z - k * back + k * f, ry = me.ry - f / b * Math.tan(me.st), nx = rx + Math.sin(ry) * back, nz = rz + Math.cos(ry) * back, was = this.into(me, me.x, me.z, me.ry), now = this.into(me, nx, nz, ry);
      const ok = now < 0.02 || now < was - 1e-5;
      // (something's there: crash.js has the knock. It bounces off, scrapes along or shoves it, and it's never left inside anything)
      if (ok) { me.x = nx; me.z = nz; me.ry = turnTo(ry); me.spin += f / C.r; this.stuck = 0; } else { const px = me.x, pz = me.z; this.crash.meet(me, nx, nz, ry, D, (go - 1) * D); me.spin += f / C.r * 0.5; if (Math.hypot(me.x - px, me.z - pz) > Math.abs(f) * 0.2 || Math.abs(me.v) > 0.8) this.stuck = 0; else { this.stuck = (this.stuck || 0) + D; if (this.stuck > 1.6 && Math.abs(want) > 0.5 && this.t - this.saidT > 6) { this.saidT = this.t; this.say(this.wheel.stuck(want > 0, man)); } } }
      // the end of the road: round you go
      for (const e of this.ends) { const q = me[e.ax]; if ((e.dir > 0 ? q > e.at : q < e.at) && !this.busy && Math.sign(me.dir(_v)[e.ax]) === e.dir) { this.busy = true; this.fade(() => { this.busy = false; if (this.now !== me) return; me.v = 0; me.ry = turnTo(me.ry + Math.PI); if (e.ax === 'x') { me.ry = e.dir > 0 ? -Math.PI / 2 : Math.PI / 2; me.z = e.dir > 0 ? e.far : e.near; } me[e.ax] = e.at - e.dir * 0.5; me.st = 0; me.set(); this.place(xr); this.say('End of the road! Turned you round'); }); } }
    }
    if (!ride) this.crash.slide(me, dt);
    me.dive = (me.dive || 0) + (clamp((v0 - me.v) / Math.max(dt, 0.004) * 0.002, -0.013, 0.018) - (me.dive || 0)) * Math.min(1, dt * 5);      // (its nose dips as it brakes, and lifts as it pulls away. Never in the headset)
    me.roll += (clamp(me.v * me.v * Math.tan(me.st) * 0.006, -0.03, 0.03) - me.roll) * Math.min(1, dt * 5); if (!xr) me.body.rotation.z = -me.roll; else me.body.rotation.z = 0;
    this.folk.update(dt); if (P) { const U = P.under || (P.under = {}); U.x = me.x; U.z = me.z; U.s = Math.sin(me.ry); U.c = Math.cos(me.ry); U.w = C.W / 2 + 0.25; U.l = C.L / 2 + 0.15; (P.movers[0] || (P.movers[0] = {})).x = me.x; P.movers[0].z = me.z; }
    if (!xr && soft && me.v) me.body.position.y = Math.sin(this.t * 23) * Math.sin(this.t * 9.1) * 0.011 * Math.min(1, Math.abs(me.v) / 5); else me.body.position.y = 0;      // (jogged about a bit over the grass. Never in the headset)
    if (!ride) this.crash.rock(me, xr); if (!xr) me.body.rotation.x = (me.rk ? me.body.rotation.x : 0) + me.dive; else if (!me.rk) me.body.rotation.x = 0; me.calm = xr; me.set(dt); if (me.rim) me.rim.rotation.z = this.wheel.rim(me, dt); me.speedo(Math.round(Math.abs(me.v) * MPH), this.blink(me, dt)); { const k = Math.min(1, Math.abs(me.v) / FAST), r = 850 + (k > 0.02 ? 900 + 1900 * ((k * 2.6) % 1) : 0) + 700 * Math.min(1, Math.abs(y)); me.rpm = (me.rpm || 850) + (r - (me.rpm || 850)) * Math.min(1, dt * 7); me.point(Math.abs(me.v) * MPH, me.rpm); } this.place(xr); this.nav.update(dt, xr, lock); this.wheel.update(dt, lock); this.turbo.update(dt, lock); (me.engine || this.snd).set(me.v, Math.max(0, Math.abs(y)), soft, T, this.pull);
    if (P) { const A = P.ahead || (P.ahead = { x: 0, z: 0 }), k = Math.abs(me.v) > 12 ? me.v * 0.9 : 0; A.x = Math.sin(me.ry) * k; A.z = Math.cos(me.ry) * k; }      // (going fast, the park's told where you'll be in a second, so it's ready)
    if (this.brake && Math.abs(me.v) < 0.1) this.getOut();
  }
  bump(v) { if (this.crash.bumped(v)) return; const B = fxBus(); if (B) { const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'lowpass'; f.frequency.value = 200; g.gain.setValueAtTime(Math.min(0.7, v * 0.25), t); g.gain.exponentialRampToValueAtTime(0.002, t + 0.2); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + 0.25); } const p = this.g.player; p.shake && p.shake(0.35); for (const h of p.hands) h.pulse && h.pulse(0.5, 80); }
  // stood by one: the sign by its door (the headset: on a screen the button says it), and pointing at it with the trigger
  ask(xr) { const c = xr && (!this.o.allowed || this.o.allowed() === true) ? this.by(1.6) : null; for (const o of this.cars) { const on = o === c && !this.other; if (o.sign.visible !== on) o.sign.visible = on; }      // (other: stood nearer one of somebody else's. dream/steal.js)
   
    if (!c || this.busy) { if (xr) for (const h of this.g.player.hands) h._in = h._gr = true; return; }
    { const s = Math.sin(c.ry), k = Math.cos(c.ry), h = this.g.player.head, lx = (h.x - c.x) * k - (h.z - c.z) * s, side = lx > 0 ? 1 : -1; c.sign.position.x = side * (c.C.W / 2 + 0.12); c.sign.rotation.y = side * Math.PI / 2; }
    for (const h of this.g.player.hands) { const b = h.source && h.source.gamepad && h.source.gamepad.buttons, on = !!(b && b[0] && b[0].pressed), was = h._in, sq = !!(b && b[1] && b[1].pressed), had = h._gr; h._in = on; h._gr = sq; const free = !h.held && !h.heldPart && !h.door && !h.extra; if (sq && !had && free && h.tracked && c.parts && this.opens(c, c.parts.hold(h.palm, this.g.player.head))) { h.pulse && h.pulse(0.4, 40); return; } if (sq && !had && !c.stolen && free && h.tracked && c.touch(h.palm)) { h.pulse && h.pulse(0.6, 50); this.getIn(c); return; } if (!on || was || h.held || h.heldPart || h.door || h.extra || !h.ctrl) continue; h.ctrl.getWorldPosition(_p); _ray.origin.copy(_p); _ray.direction.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); if (c.rayHit(_ray.clone()) < 2.5) { if (!this.opens(c, c.parts && c.parts.tap(_ray, this.g.player.head, 2.5))) this.getIn(c); return; } } }
  dispose() { try { this.quit(); } catch (e) {} this.dead = true; this.snd.stop(); this.folk.dispose(); this.crash.dispose(); this.nav.dispose(); this.turbo.dispose(); this.wheel.dispose(); for (const c of this.cars) c.dispose(); this.cars.length = 0; if (this.dark) this.dark.remove(); }
}
