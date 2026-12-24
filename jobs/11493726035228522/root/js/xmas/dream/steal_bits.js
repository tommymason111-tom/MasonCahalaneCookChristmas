// WHAT FLIES OFF, FLASHES AND MAKES A NOISE when you break into a car (the dream; steal.js): the window's bits, the alarm, and the sounds, all made up as they're needed
import * as THREE from 'three';
import { fxBus, sfx } from '../../audio.js';
const N = 96, LAST = 26, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a);

// ---- the bits of glass: one drawing, however many windows go (the oldest bits are used again)
export class Shards {
  constructor(scene) {
    const g = new THREE.BufferGeometry(), t = 0.0022, P = [[-0.5, -0.34], [0.52, -0.26], [0.06, 0.56]], v = []; const tri = (...q) => { for (const [x, y, z] of q) v.push(x, y, z); }; tri([...P[0], t * 60], [...P[1], t * 60], [...P[2], t * 60]); tri([...P[2], -t * 60], [...P[1], -t * 60], [...P[0], -t * 60]); for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3]; tri([...a, -t * 60], [...b, -t * 60], [...b, t * 60]); tri([...a, -t * 60], [...b, t * 60], [...a, t * 60]); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    this.m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xbfe3da, emissive: 0x2c3f3c, transparent: true, opacity: 0.62, depthWrite: false }), N); this.m.name = 'bits of glass'; this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 4; this.m.raycast = () => {}; scene.add(this.m);
    this.L = Array.from({ length: N }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), ax: new THREE.Vector3(1, 0, 0), a: 0, w: 0, s: 0, t: 0, floor: 0, still: false })); this.i = 0; this.live = 0; this.moving = false; for (let i = 0; i < N; i++) this.m.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
  // car: whose window. dir: which way it was hit (its own frame, x: in is +)
  burst(car, y, z, hard, ground) {
    const O = car.M.I.outline; let z0 = 9, z1 = -9, y0 = 9, y1 = -9; for (const [a, b] of O) { z0 = Math.min(z0, a); z1 = Math.max(z1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    for (let n = 0; n < 62; n++) { let a, b, k = 0; do { a = rnd(z0, z1); b = rnd(y0, y1); } while (!car.onPane(b, a) && ++k < 20); const o = this.L[this.i++ % N], inn = Math.random() < 0.42, near = Math.exp(-Math.hypot(b - y, a - z) * 3.2); o.on = true; o.still = false; o.t = 0; o.s = rnd(0.011, 0.034) * (Math.random() < 0.12 ? 1.6 : 1);
      car.outOf(_p.set(car.pane(b, a) + (inn ? 0.02 : -0.02), b, a), o.p); _a.set((inn ? 1 : -1) * rnd(0.25, 1.5) * (0.4 + near * hard), rnd(-0.2, 1.3) * (0.4 + near), rnd(-0.7, 0.7)); o.v.copy(_a).transformDirection(car.frame()).multiplyScalar(_a.length()); o.ax.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); o.a = rnd(0, 6); o.w = rnd(-16, 16); o.floor = ground(o.p.x, o.p.z) + (inn ? 0.40 : 0.004); }
    this.moving = this.m.visible = true; }
  update(dt) {
    if (!this.m.visible) return; let any = false, go = false; for (let i = 0; i < N; i++) { const o = this.L[i]; if (!o.on) continue; o.t += dt; if (o.t > LAST) { o.on = false; this.m.setMatrixAt(i, _m.makeScale(0, 0, 0)); go = true; continue; } any = true;
      if (!o.still) { go = true; o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); o.a += o.w * dt; if (o.p.y < o.floor) { o.p.y = o.floor; if (o.v.y < -0.9) { o.v.y *= -0.28; o.v.x *= 0.55; o.v.z *= 0.55; o.w *= 0.5; } else { o.still = true; o.ax.set(1, 0, rnd(-0.12, 0.12)).normalize(); o.a = Math.PI / 2 + rnd(-0.1, 0.1); o.p.y += 0.002; } } } else if (o.t < LAST - 1) continue; else go = true;
      const s = o.s * Math.min(1, LAST - o.t); this.m.setMatrixAt(i, _m.compose(o.p, _q.setFromAxisAngle(o.ax, o.a), _s.set(s, s, s * 0.1))); }
    if (go) this.m.instanceMatrix.needsUpdate = true; if (!any) this.m.visible = false; }
  stop() { for (let i = 0; i < N; i++) { this.L[i].on = false; this.m.setMatrixAt(i, _m.makeScale(0, 0, 0)); } this.m.instanceMatrix.needsUpdate = true; this.m.visible = false; }
  dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.m.dispose(); }
}

// ---- something knocked off (an antler): up, over, and it lies where it lands
export class Tossed { constructor() { this.L = []; }
  go(m, scene, v, ground) { const c = new THREE.Vector3(); m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(c); m.updateWorldMatrix(true, false); const G = new THREE.Group(); m.matrixWorld.decompose(G.position, G.quaternion, G.scale); G.position.copy(c).applyMatrix4(m.matrixWorld); m.position.copy(c).negate(); m.scale.set(1, 1, 1); G.add(m); scene.add(G); this.L.push({ G, m, v, ground, t: 0, still: false }); }
  update(dt) { for (const o of this.L) { if (o.still) continue; o.t += dt; o.v.y -= 9.8 * dt; o.G.position.addScaledVector(o.v, dt); o.G.rotateX(5 * dt); o.G.rotateZ(3 * dt); const y = o.ground(o.G.position.x, o.G.position.z) + 0.05; if (o.G.position.y < y) { o.G.position.y = y; if (o.v.y < -1) { o.v.y *= -0.3; o.v.x *= 0.5; o.v.z *= 0.5; } else { o.still = true; o.G.rotation.set(Math.PI / 2, 0, o.G.rotation.z); } } } }
  stop() { for (const o of this.L) o.G.removeFromParent(); this.L.length = 0; } }

// ---------------------------------------------------------------- the noises
const loud = (at, head) => { const d = at && head ? at.distanceTo(head) : 0; return 1 / (1 + d * d * 0.012); };
// metal and rubber giving: a groan that climbs, and a tick or two in it. k: how hard
export function creak(at, head, k = 1) { const B = fxBus(); if (window.__sfxLog) window.__sfxLog.push('creak'); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, V = loud(at, head) * (0.5 + 0.5 * k), g = ctx.createGain(), f = ctx.createBiquadFilter(), o = ctx.createOscillator(), w = ctx.createOscillator(), wg = ctx.createGain(), L = 0.2 + 0.16 * k; o.type = 'sawtooth'; const hz = rnd(74, 96) * (1 + 0.3 * k); o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * rnd(1.35, 1.7), t + L); w.type = 'square'; w.frequency.value = rnd(24, 38); wg.gain.value = 26; w.connect(wg); wg.connect(o.frequency); f.type = 'bandpass'; f.frequency.setValueAtTime(520, t); f.frequency.linearRampToValueAtTime(1500, t + L); f.Q.value = 3.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3 * V, t + 0.03); g.gain.exponentialRampToValueAtTime(0.002, t + L); o.connect(f); f.connect(g); g.connect(out); o.start(t); w.start(t); o.stop(t + L + 0.05); w.stop(t + L + 0.05);
  const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = noise; nf.type = 'lowpass'; nf.frequency.value = 420; ng.gain.setValueAtTime(0.55 * V, t); ng.gain.exponentialRampToValueAtTime(0.002, t + 0.11); n.connect(nf); nf.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.14); }
// the lock going, and the door flying open
export function clunk(at, head) { const V = loud(at, head); sfx('hit_metal', at, 0.7 * V); creak(at, head, 1); const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime; for (const [f, d, a] of [[128, 0.16, 0.5], [61, 0.24, 0.55], [860, 0.07, 0.16]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = f > 500 ? 'square' : 'sine'; o.frequency.setValueAtTime(f, t + 0.02); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.02 + d); g.gain.setValueAtTime(a * V, t + 0.02); g.gain.exponentialRampToValueAtTime(0.002, t + 0.02 + d); o.connect(g); g.connect(out); o.start(t + 0.02); o.stop(t + d + 0.06); } }
// one hoot of somebody's alarm
function hoot(V, up) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100 + 1700 * V; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1 * V, t + 0.012); g.gain.setValueAtTime(0.1 * V, t + 0.3); g.gain.linearRampToValueAtTime(0, t + 0.35); f.connect(g); g.connect(out); for (const h of up ? [523, 659] : [466, 587]) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = h; o.connect(f); o.start(t); o.stop(t + 0.37); } }
// ---- its alarm: the indicators all flashing, and a hoot with each flash, for a quarter of a minute
export class Alarm {
  constructor() { this.L = []; }
  start(car, secs = 14) { const A = this.L.find(a => a.car === car); if (A) { A.left = Math.max(A.left, secs); return; } this.L.push({ car, left: secs, t: 0, on: false }); }
  hush(car, secs = 0) { const A = this.L.find(a => a.car === car); if (A) A.left = Math.min(A.left, secs); }
  update(dt, head) { for (let i = this.L.length - 1; i >= 0; i--) { const A = this.L[i]; A.left -= dt; A.t += dt; const on = A.left > 0 && A.t % 0.74 < 0.37; if (on !== A.on) { A.on = on; A.car.flash(on); if (on) { A.up = !A.up; _p.set(A.car.x, (A.car.y || 0) + 0.8, A.car.z); const d = _p.distanceTo(head); if (d < 90) hoot(1 / (1 + d * 0.09), A.up); } } if (A.left <= 0) this.L.splice(i, 1); } }
  stop() { for (const A of this.L) A.car.flash(false); this.L.length = 0; }
}
