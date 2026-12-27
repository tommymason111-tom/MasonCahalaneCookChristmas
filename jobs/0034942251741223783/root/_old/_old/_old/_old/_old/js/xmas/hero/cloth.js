// WHAT STREAMS OUT BEHIND HIM: a scarf's two ends, a coat's two tails. Each is a line of eight points, each point pulled down by its own weight, blown by the wind of his going, held to the one above it and kept off his back; the chip
// bends the cloth along them (suit.js). Nothing's made while it runs
import * as THREE from 'three';
const V3 = THREE.Vector3, N = 8, _v = new V3(), _p = new V3(), _m = new THREE.Matrix4(), _r = new V3(), _c = new V3(), _q = new THREE.Quaternion();
// (where each hangs from on him as he was scanned, how long it is, how hard the air drags at it, how it flaps)
const HANG = { mighty: { bone: 'chest', at: [[-0.055, 1.585, -0.135], [0.040, 1.570, -0.140]], long: [1.18, 0.98], air: 4.2, flap: 1, back: 0.205 }, snow: { bone: 'pelvis', at: [[-0.075, 1.0, -0.135], [0.075, 1.0, -0.135]], long: [0.62, 0.62], air: 2.4, flap: 0.6, back: 0.165 } };
export function ends(rag, S) { const K = HANG[S.id]; if (!K) return null; const i = rag.defs.findIndex(d => d.name === K.bone); return i < 0 ? null : new Ends(rag, S, K, i); }
class Ends {
  constructor(rag, S, K, bone) { this.rag = rag; this.S = S; this.K = K; this.t = 0; this.left = 0; this.fresh = true; this.wind = new V3(); this.was = new V3(); this.go = new V3(); this.B = rag.mesh.skeleton.bones[bone]; const inv = new THREE.Matrix4().multiplyMatrices(rag.mesh.skeleton.boneInverses[bone], rag.mesh.bindMatrix); this.at = K.at.map(a => new V3(...a).applyMatrix4(inv)); this.pts = K.at.map(() => Array.from({ length: N }, () => ({ p: new V3(), o: new V3() }))); }
  // (what blows it: his own speed's worked out; and any wind that's asked for)
  update(dt) {
    const B = this.B, U = this.S.uni; B.updateWorldMatrix(true, false); _p.setFromMatrixPosition(B.matrixWorld); _q.setFromRotationMatrix(B.matrixWorld); _r.set(1, 0, 0).applyQuaternion(_q); this.r = _r;
    if (this.fresh || _p.distanceToSquared(this.was) > 9) { this.fresh = true; this.go.set(0, 0, 0); } else if (dt > 1e-4) { _v.subVectors(_p, this.was).divideScalar(dt); this.go.lerp(_v, Math.min(1, dt * 8)); } this.was.copy(_p);
    this.left = Math.min(0.05, this.left + dt); const h = 1 / 60; do { this.t += h; this.step(h, B); this.left -= h; } while (this.left >= h);
    _m.copy(this.rag.mesh.matrixWorld).invert(); for (let c = 0; c < this.pts.length; c++) for (let i = 0; i < N; i++) U.uChain.value[c * N + i].copy(this.pts[c][i].p).applyMatrix4(_m); U.uRight.value.copy(_r).transformDirection(_m); }
  step(h, B) { const K = this.K, w = Math.min(9, this.go.length() + this.wind.length()), fl = w * K.flap, f = K.air * h;
    for (let c = 0; c < this.pts.length; c++) { const L = this.pts[c], s = K.long[c] / (N - 1); _c.copy(this.at[c]).applyMatrix4(B.matrixWorld); if (this.fresh) for (let i = 0; i < N; i++) { L[i].p.copy(_c); L[i].p.y -= i * s; L[i].o.copy(L[i].p); }
      for (let i = 1; i < N; i++) { const q = L[i], k = i / (N - 1); _v.subVectors(q.p, q.o).multiplyScalar(0.985).addScaledVector(this.wind, f * h).addScaledVector(q.p, 0); q.o.copy(q.p); _v.multiplyScalar(1 - Math.min(0.5, K.air * h * 0.6)); _v.y += (-9.8 + Math.sin(this.t * 9 - k * 6 + c * 2) * fl * 1.3 * k) * h * h; _v.addScaledVector(this.wind, K.air * h * h * 1.5).addScaledVector(_r, Math.sin(this.t * 6.3 - k * 5 + c) * fl * 0.9 * k * h * h); q.p.add(_v); }
      L[0].p.copy(_c); L[0].o.copy(_c);
      for (let n = 0; n < 4; n++) for (let i = 1; i < N; i++) { const a = L[i - 1].p, b = L[i].p; _v.subVectors(b, a); const d = _v.length() || 1e-4, e = (d - s) / d; if (i === 1) b.addScaledVector(_v, -e); else { a.addScaledVector(_v, e * 0.5); b.addScaledVector(_v, -e * 0.5); } this.clear(b, i / (N - 1)); } } this.fresh = false; }
  // (kept off his back and his legs: outside a long egg round the middle of him, turned the way he is, while he's upright)
  clear(p, k) { const r = this.rag, e = r.mesh.matrixWorld.elements; const x0 = this.was.x, z0 = this.was.z; _v.set(p.x - x0, 0, p.z - z0); const rx = _r.x, rz = _r.z, l = Math.hypot(rx, rz); if (l < 0.5) return; const ux = rx / l, uz = rz / l, x = _v.x * ux + _v.z * uz, z = -_v.x * uz + _v.z * ux, a = 0.215, b = this.K.back + 0.01 * k, d = (x / a) ** 2 + (z / b) ** 2; void e; if (d < 1 && d > 1e-6) { const m = 1 / Math.sqrt(d), X = x * m, Z = z * m; p.x = x0 + X * ux - Z * uz; p.z = z0 + X * uz + Z * ux; } }
}
