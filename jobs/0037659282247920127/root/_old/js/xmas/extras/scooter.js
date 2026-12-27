// THE SOUPED-UP SCOOTER: a mobility scooter with flames down its side, a flag on a whippy pole and two exhausts. Faster than any car in the park. (Sandy Bay
// only: there's nowhere to ride one at Tewkes Road.) Two are stood by homes near Nan's, one's further along, and two are outside the clubhouse. Free Roam, like the cars.
//
//   GETTING ON    just like a car: RIDE (C, or A or X in a headset) stood by one, tap it, or point at it and pull the trigger. GET OFF the same way
//   RIDING IT     the walking stick. It's quick straight off (45 miles an hour), and held flat out it goes on winding itself up, to 96: the cars do 90 with
//                 the turbo right over. Then there are flames out of the exhausts. Grass doesn't slow it down. The horn's a brass bulb one: parp parp
//
// It's a car as far as drive.js is concerned (getting on and off, what it bumps into, the end of the road, what it's solid by), and what's different about it is here:
// gear() how fast it's going to be, engine what it sounds like, horn(). It's nobody's car and it isn't stolen: riding one never starts the secret mode, and while
// that's going on they can't be ridden (barred), so nobody turns up at the ramp on one. The model: tools/things/scooter.py.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as things from '../../things.js'; import { ownFor } from '../../perf.js';
import { fxBus } from '../../audio.js';
import { shapeOf } from '../../levels/carshape.js';
import { picture } from '../../pace.js';
import { Car, CARS } from '../drive.js';

// where they stand (metres, the park's own map), and which way they face
export const SPOTS = [{ x: 17.2, z: 4.6, ry: 0 }, { x: -28, z: -22.6, ry: Math.PI }, { x: -123.6, z: 27.6, ry: -0.187 }, { x: -254.3, z: 70.46, ry: 1.384 }, { x: -254.53, z: 71.69, ry: 1.384 }];      // (next door's drive, one behind, one down towards the clubhouse; and two by the terrace's way in)
const QUICK = 1.5, TOP = 3.22, SEEN = 75, SHADOW = 26, PIVOT = [0, 0.375, 0.375], LEAN = 20 * Math.PI / 180, FRONT = { x: 0.225, r: 0.127 }, REAR = { x: 0.245, r: 0.150 };      // (QUICK, TOP: how many times a car's ordinary flat out, 13.4 metres a second. The rest: the model's own measurements)
CARS.scooter = { who: 'nobody', own: 'THE SCOOTER', hop: 'HOP ON', word: 'RIDE', L: 1.46, W: 0.64, H: 1.1, front: 0.46, rear: -0.38, track: 0.235, r: REAR.r, eye: [0, 1.31, -0.17], steer: [0, 0.88, 0.19], kg: 260, bonnet: 0.5 };
// (how high it is all along, so what's dropped on it lies on it: the floor, the front, the seat and its back. One row every 5 cm, from the back; a number every 10 cm out)
{ const n = Math.round(CARS.scooter.L / 0.05), B = new Uint8Array(n * 9); for (let j = 0; j < n; j++) { const z = (j + 0.5 - n / 2) * 0.05, h = z < -0.52 ? 40 : z < -0.42 ? 104 : z < 0.04 ? 58 : z < 0.24 ? 14 : z < 0.52 ? 42 : 20; B[j * 9] = B[j * 9 + 1] = h; B[j * 9 + 2] = z > 0.52 ? 14 : Math.min(h, 58) ; } shapeOf('scooter', btoa(String.fromCharCode(...B))); }
const clamp = THREE.MathUtils.clamp, _q = new THREE.Quaternion(), _t = new THREE.Quaternion(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);

// ---- a whirr that climbs into a howl, and the wind going by
class Whirr {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out } = B, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(), r = ctx.createOscillator(), rg = ctx.createGain(), rf = ctx.createBiquadFilter();
    o1.type = 'triangle'; o2.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 2; g.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(out); n.buffer = B.noise; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 500; nf.Q.value = 0.5; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(out);
    r.type = 'sawtooth'; r.frequency.value = 45; rf.type = 'lowpass'; rf.frequency.value = 420; rg.gain.value = 0; r.connect(rf); rf.connect(rg); rg.connect(out); for (const o of [o1, o2, n, r]) o.start(); this.on = { ctx, o1, o2, f, g, n, nf, ng, r, rg, rf }; }
  // (v: how fast; throttle: how far the stick's over; T: how wound up it is, QUICK to TOP)
  set(v, throttle, soft, T) { const A = this.on; if (!A) return; const t = A.ctx.currentTime, k = Math.min(1, Math.abs(v) / 43), w = clamp((T - QUICK) / (TOP - QUICK), 0, 1), hz = 95 + 620 * Math.pow(k, 0.75) + 25 * throttle; A.o1.frequency.setTargetAtTime(hz, t, 0.08); A.o2.frequency.setTargetAtTime(hz * 1.503, t, 0.08); A.f.frequency.setTargetAtTime(500 + 1900 * k, t, 0.1); A.nf.frequency.setTargetAtTime(350 + 900 * k, t, 0.1); A.r.frequency.setTargetAtTime(42 + 105 * k, t, 0.07); A.rf.frequency.setTargetAtTime(260 + 900 * w, t, 0.1);
    for (const [g, a] of [[A.g.gain, k > 0.004 || throttle ? 0.02 + 0.025 * throttle + 0.02 * k : 0], [A.ng.gain, 0.24 * k * k + 0.03 * k], [A.rg.gain, 0.012 * throttle + 0.085 * w * Math.min(1, k * 2)]]) { g.cancelScheduledValues(t); g.setTargetAtTime(a, t, 0.1); g.setTargetAtTime(0, t + 0.4, 0.12); } }      // (paused, and nobody's told it anything: it dies away)
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.ctx.currentTime; for (const g of [A.g, A.ng, A.rg]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.1); } for (const o of [A.o1, A.o2, A.n, A.r]) try { o.stop(t + 0.7); } catch (e) {} }
}
// (a rubber bulb and a brass horn: squeezed, twice)
function parp() { const B = fxBus(); if (!B) return; const { ctx, out } = B, t0 = ctx.currentTime; for (const [at, hz, long] of [[0, 292, 0.13], [0.19, 262, 0.26]]) { const t = t0 + at, o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'square'; for (const [q, m] of [[o, 1], [o2, 2.01]]) { q.frequency.setValueAtTime(hz * m * 0.8, t); q.frequency.exponentialRampToValueAtTime(hz * m, t + 0.035); q.frequency.setValueAtTime(hz * m, t + long - 0.05); q.frequency.exponentialRampToValueAtTime(hz * m * 0.72, t + long + 0.04); q.connect(f); q.start(t); q.stop(t + long + 0.08); }
  f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.34, t + 0.02); g.gain.setValueAtTime(0.34, t + long - 0.04); g.gain.linearRampToValueAtTime(0, t + long + 0.05); f.connect(g); g.connect(out); } }

// ---- what all of them share: the shapes, the flames, the number on the dial
class Kit {
  constructor(E) {
    this.E = E; const part = (id) => things.parts(id)[0]; this.mat = part('sc-shell')[1]; this.body = mergeGeometries(['sc-shell', 'sc-base', 'sc-seat'].map(id => part(id)[0]), false); this.tiller = part('sc-tiller')[0]; this.wheel = part('sc-wheel')[0]; this.body.computeBoundingSphere();
    // (a flame: two cones, one inside the other, white at the pipe and gone to nothing at its tip. Both pipes' in one, pointing back and a bit up)
    const P = [], C = [], N3 = [], I = []; for (const s of [-1, 1]) for (const [r, l, c0, c1] of [[0.040, 0.56, [1, 0.34, 0.04, 0.85], [0.85, 0.08, 0.01, 0]], [0.022, 0.30, [1, 0.72, 0.30, 0.8], [1, 0.36, 0.05, 0]]]) { const b = P.length / 3, N = 14; for (const [d, w, c] of [[0, 0.8, c0], [0.22, 1.15, c0], [0.6, 0.7, c0.map((v, i) => (v + c1[i]) / 2)], [1, 0.02, c1]]) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; P.push(s * 0.092 + Math.cos(a) * r * w, Math.sin(a) * r * w, -d * l); N3.push(Math.cos(a), Math.sin(a), 0); C.push(...c); } for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const p = b + j * N + i, q = b + j * N + (i + 1) % N; I.push(p, p + N, q, q, p + N, q + N); } }
    const g = this.flame = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N3, 3)); g.setAttribute('hue', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I);
    // (thickest in its middle and nothing at its edges, as a flame is: a cone all one strength is a cone)
    this.fire = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'attribute vec4 hue; varying vec4 vHue; varying vec3 vN, vV; void main() { vHue = hue; vec4 p = modelViewMatrix * vec4( position, 1.0 ); vN = normalMatrix * normal; vV = - p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec4 vHue; varying vec3 vN, vV; void main() { float k = max( 0.0, dot( normalize( vN ), normalize( vV ) ) ); gl_FragColor = vec4( vHue.rgb, vHue.a * k * k * k ); }' });
    const c = document.createElement('canvas'); c.width = c.height = 128; this.g = c.getContext('2d'); this.face = new THREE.CanvasTexture(c); this.face.colorSpace = THREE.SRGBColorSpace; this.face.anisotropy = 4; this.round = new THREE.CircleGeometry(0.0335, 40); this.glow = new THREE.MeshBasicMaterial({ map: this.face, toneMapped: false, fog: false }); this.was = -1; this.speed(0);
  }
  // the dial: miles an hour, and a ring round it that fills up to 96
  speed(mph) { if (this.was === mph) return; this.was = mph; const g = this.g, k = Math.min(1, mph / 96); g.fillStyle = '#0b1118'; g.fillRect(0, 0, 128, 128); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#26323f'; g.beginPath(); g.arc(64, 64, 53, Math.PI * 0.75, Math.PI * 2.25); g.stroke(); if (k > 0.01) { g.strokeStyle = k > 0.6 ? '#ff5a1c' : k > 0.35 ? '#ffb41c' : '#7fe04a'; g.beginPath(); g.arc(64, 64, 53, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * k)); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '900 54px Arial, sans-serif'; g.fillText(String(mph), 64, 64); g.fillStyle = '#9fb4c6'; g.font = '700 17px Arial, sans-serif'; g.fillText('mph', 64, 103); this.face.needsUpdate = true; }
  dispose() { this.body.dispose(); this.flame.dispose(); this.fire.dispose(); this.face.dispose(); this.round.dispose(); this.glow.dispose(); }
}

export class Scooter extends Car {
  constructor(at, E, K, who) {
    super('scooter', at, E.g.scene, false); this.K = K; this.E = E; this.who = who; this.T = QUICK; this.t = 0; this.engine = new Whirr(); this.fresh = true; if (E.g.room.park) this.floor = (x, z) => E.g.room.park.ground(x, z);
    const put = (g, to) => { const o = new THREE.Mesh(g, K.mat); o.castShadow = o.receiveShadow = true; to.add(o); return o; }; this.group.name = 'scooter'; this.main = put(K.body, this.body);
    // the tiller: it turns about its own post, and the post leans back to you
    const lean = new THREE.Group(); lean.position.set(...PIVOT); lean.rotation.x = -LEAN; this.till = new THREE.Group(); lean.add(this.till); this.body.add(lean); this.top = put(K.tiller, this.till);
    this.face = new THREE.Mesh(K.round, K.glow); this.face.position.set(0, 0.5642, -0.0322); this.face.quaternion.setFromRotationMatrix(_m.makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0.4695, 0.8829), new THREE.Vector3(0, 0.8829, -0.4695))); this.face.visible = false; this.till.add(this.face);
    this.wheels = ownFor(new THREE.InstancedMesh(K.wheel, K.mat, 4)); this.wheels.castShadow = this.wheels.receiveShadow = true; this.wheels.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.15, 0), 0.8); this.group.add(this.wheels);
    this.fl = new THREE.Mesh(K.flame, K.fire); this.fl.position.set(0, 0.168, -0.745); this.fl.rotation.x = 0.35; this.fl.renderOrder = 6; this.fl.visible = false; this.body.add(this.fl);
    this.set(); this.far = null; this.near(1e9);
  }
  // (four wheels, a size smaller at the front. The tyres only turn so far, or they'd be through the mudguards)
  turnWheels() { const W = this.wheels; if (!this.K || !W) return; const C = this.C, st = clamp(this.st, -0.45, 0.45); this.till.rotation.y = -st * 1.25; let i = 0; for (const [z, w, k] of [[C.front, FRONT, 1], [C.rear, REAR, 0]]) for (const s of [-1, 1]) { _q.setFromAxisAngle(Y, (s > 0 ? Math.PI : 0) - (k ? st : 0)); _t.setFromAxisAngle(X, (s > 0 ? -1 : 1) * this.spin * (k ? REAR.r / FRONT.r : 1)); W.setMatrixAt(i++, _m.compose(_p.set(s * w.x, w.r, z), _q.multiply(_t), _s.setScalar(w.r / REAR.r))); } W.instanceMatrix.needsUpdate = true; }
  // (a long way off it isn't drawn, and a fair way off it has no shadow)
  near(d) { if (!this.K) return; const on = d < SEEN, sh = d < SHADOW; if (this.group.visible !== on) this.group.visible = on; if (on && this.fresh) { this.fresh = false; this.set(); } if (this.main.castShadow !== sh) this.main.castShadow = this.top.castShadow = this.wheels.castShadow = sh; }      // (fresh: the ground under it's only known once you're near)
  // ---- drive.js: somebody's got on, and off again (or been taken off it)
  on() { this.T = QUICK; this.topped = false; this.face.visible = true; this.K.speed(0); this.engine.start(); this.who.rode(this); }
  off() { this.T = QUICK; this.face.visible = this.fl.visible = false; this.st = 0; this.engine.stop(); this.turnWheels(); }
  // how many times a car's flat out it'll do just now: held right over and going straight enough, it goes on climbing; ease off and it sinks back
  gear(dt, y) { this.t += dt; const hard = y > 0.82 && this.v > 9; this.T = clamp(this.T + (hard ? 0.42 : -1.3) * dt, QUICK, TOP); const k = clamp((this.T - 2) / 1, 0, 1) * (hard && this.v > 22 ? 1 : 0), F = this.fl; this.hot = (this.hot || 0) + (k - (this.hot || 0)) * Math.min(1, dt * 6); if (F.visible !== this.hot > 0.05) F.visible = this.hot > 0.05; if (F.visible) F.scale.set(0.8 + 0.3 * this.hot + 0.08 * Math.sin(this.t * 61), 0.8 + 0.3 * this.hot + 0.08 * Math.sin(this.t * 53 + 1), this.hot * (0.85 + 0.14 * Math.sin(this.t * 47) + 0.1 * Math.sin(this.t * 83 + 2)));
    if (!this.topped && this.v > 40.6) { this.topped = true; this.who.flatOut(); } return this.T; }
  bars() { return null; }      // (a headset: it's the stick, there's no wheel to hold)
  speedo(mph) { if (this.K) this.K.speed(mph); }
  horn() { parp(); return true; }
  get keys() { return KEYS; }
  dispose() { this.engine.stop(); super.dispose(); }
}
const KEYS = [['Left stick forward', 'go, and keep going'], ['Left stick back', 'stop, reverse'], ['Left stick sideways', 'steer'], ['Trigger', 'parp parp'], ['A or X', 'get off'], ['Y', 'menu']];

export default class Scooters {
  constructor(E) { this.E = E; this.list = []; this.K = null; this.going = null; this.dead = false; this.rides = 0; }
  get D() { return this.E.o.driving; }
  // (fetched on the quiet once you're in, and only for Free Roam: nobody waits for it)
  update() {
    if (!this.going) { if (this.D && this.E.g.room.park && this.E.g.modeId === 'roam' && SPOTS.length) this.going = this.bring().catch(e => console.warn('scooter', e)); return; }
    const d = this.E.g.dream, bar = !!(d && d.phase !== 'off'); if (bar !== this.bar) { this.bar = bar; for (const c of this.list) c.barred = bar; }
  }
  async bring() {
    const { E } = this, rest = () => new Promise(r => setTimeout(r, 40)).then(picture); await things.extra('scooter'); if (this.dead) return; const K = this.K = new Kit(E); await rest();
    for (const s of SPOTS) { if (this.dead) return; const c = new Scooter({ ...s, blocks: [] }, E, K, this); c.barred = !!this.bar; if (!this.list.length) { await E.ready(c.group); if (this.dead) { c.dispose(); return; } } this.list.push(c); this.D.cars.push(c); this.D.leave(c); await rest(); }
    things.sharpen(E.o.renderer, { pace: rest }).catch(() => {});
  }
  rode() { const n = this.rides++; this.E.found('scooter'); this.E.tell('🔥', 'Souped-up scooter!', n ? '' : 'Keep going flat out: nothing in the park\'s faster', n ? 2.5 : 5); }
  flatOut() { this.E.tell('🏁', 'FLAT OUT!', '96 miles an hour on a mobility scooter', 4); }
  dispose() { this.dead = true; const D = this.D; for (const c of this.list) { if (D) { if (D.now === c) D.quit(); const i = D.cars.indexOf(c); if (i >= 0) { try { D.take(c); } catch (e) {} D.cars.splice(i, 1); } } c.dispose(); } this.list.length = 0; if (this.K) this.K.dispose(); this.K = null; if (this.going) things.drop('scooter'); }
}
