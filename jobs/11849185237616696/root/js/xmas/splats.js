// BITS OF FOOD STUCK TO PEOPLE after a food fight's got them (foodfight.js), and a bit at the edge of your own view for a moment when it's you.
// One shape and the crumbs' own material (fx.js), so it's one more thing to draw for all of them, and nothing new to build. Nothing's drawn when there's none about.
//   on(c, at, colours)    somebody's got it down their front         view(colours, side)    you have (side: -1 left, 1 right)
import * as THREE from 'three';

const MANY = 18, VIEW = 5, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _t = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _Z = new THREE.Vector3(0, 0, 1), sm = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a);
let SHAPE = null;      // (a flat lumpy dollop with a couple of drips running down out of it)
function shape() {
  if (SHAPE) return SHAPE; const g = new THREE.SphereGeometry(1, 22, 9), P = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const a = Math.atan2(v.y, v.x), e = 1 + 0.13 * Math.sin(a * 2 + 0.7) + 0.09 * Math.sin(a * 3 + 2) + 0.06 * Math.sin(a * 7 + 1); v.x *= e; v.y *= e; if (v.y < 0) v.y *= 1 + 0.55 * Math.exp(-((v.x - 0.35) * (v.x - 0.35)) * 40) + 0.35 * Math.exp(-((v.x + 0.4) * (v.x + 0.4)) * 60); v.z *= 0.34 * (1 + 0.25 * Math.sin(v.x * 6) * Math.cos(v.y * 5)); P.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('uv'); g.computeVertexNormals(); return (SHAPE = g); }
// how far forward and back their clothes come, square by square, off their own model: a few thousand points a picture (true once it's done), as there are too many of
// them to go through in one
const NX = 20, NY = 48;
export function measure(r, many = 4000) {
  let S = r._splat; if (!S) { const H = r.height, sh = r.parts.uArmL.def.a; S = r._splat = { H, at: 0, f: new Float32Array(NX * NY).fill(-9), b: new Float32Array(NY).fill(9), top: sh.y - 0.09 * H / 1.68, wx: Math.abs(sh.x) }; }
  const P = r.mesh.geometry.attributes.position, H = S.H, end = Math.min(P.count, S.at + many); for (let i = S.at; i < end; i++) { const x = P.getX(i), y = P.getY(i), ax = Math.abs(x); if (ax > 0.25 || y < 0 || (y > S.top && ax > S.wx * 0.75)) continue; const z = P.getZ(i), j = Math.min(NY - 1, (y / H * NY) | 0), k = Math.min(NX - 1, ((x + 0.25) / 0.5 * NX) | 0); if (z > S.f[j * NX + k]) S.f[j * NX + k] = z; if (z < S.b[j] && ax < 0.06) S.b[j] = z; }
  S.at = end; return end >= P.count; }
function front(r, x, y) { const S = r._splat, j = (y / S.H * NY) | 0, k = Math.min(NX - 1, Math.max(0, ((x + 0.25) / 0.5 * NX) | 0)); let z = -9; for (let a = -1; a <= 1; a++) for (let d = -1; d <= 1; d++) { const q = S.f[Math.min(NY - 1, Math.max(0, j + a)) * NX + Math.min(NX - 1, Math.max(0, k + d))]; if (q > z) z = q - (a || d ? 0.006 : 0); } return z < -5 ? 0.1 : z; }
function back(r, y) { const S = r._splat, v = S.b[Math.min(NY - 1, Math.max(0, (y / S.H * NY) | 0))]; return v > 5 ? -0.1 : v; }
export class Splats {
  constructor(g) {
    this.g = g; const mk = (n, name) => { const m = new THREE.InstancedMesh(shape(), g.crumbs.mesh.material, n); m.name = name; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; for (let i = 0; i < n; i++) m.setColorAt(i, _c.set(0xffffff)); m.count = 0; m.visible = false; return m; };
    this.m = mk(MANY, 'food stuck to people'); this.m.userData.live = true; g.scene.add(this.m); this.L = []; this.w = mk(VIEW, 'food in your view'); this.w.renderOrder = 19; g.camera.add(this.w); this.V = null;
  }
  // (up by the shoulder on whichever side it hit, laid on their clothes; anywhere on their back. An arm or a leg only gets the crumbs)
  on(c, at, cols) {
    const r = c.rag, head = r.parts.head, P = r.parts.chest; if (!r.mesh || r.mode !== 'anim' || !r._splat) return; const b = P.body, D = P.def, k = r.height / 1.68; _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).invert(); _p.copy(at).sub(b.position).applyQuaternion(_q).add(D.center);
    const f = _p.z > -0.02, lo = r.height * (f ? 0.755 : 0.62), hi = r.height * 0.8, sd = _p.x < 0 ? -1 : 1; if (_p.y < r.height * 0.45) return; for (let i = 0; i < 3 && this.L.length < MANY; i++) { const x = (f ? sd * rnd(0.065, 0.115) : Math.max(-0.1, Math.min(0.1, _p.x + rnd(-0.05, 0.05)))) * k, y = f ? rnd(lo, hi) : Math.max(lo, Math.min(hi, _p.y + (i ? rnd(-0.08, 0.05) : 0))), z = f ? front(r, x, y) : back(r, y), s = (i ? rnd(0.012, 0.02) : rnd(0.03, 0.042)) * k; this.L.push({ c, x: x - D.center.x, y: y - D.center.y, z: z - D.center.z, f, s, a: rnd(-0.5, 0.5), t: 0, end: rnd(13, 20), col: cols[i % cols.length] }); }
    this.paint(); }
  paint() { const m = this.m; for (let i = 0; i < this.L.length; i++) m.setColorAt(i, _c.set(this.L[i].col)); m.instanceColor.needsUpdate = true; }
  // at the edge of what you can see, sliding down and gone in a second and a bit. (It's yours, so it moves with your head: small, off to one side, and never for long)
  view(cols, side) { const cam = this.g.camera, xr = this.g.renderer.xr.isPresenting, D = 0.5, hy = xr ? 0.3 : Math.tan((cam.fov || 60) * Math.PI / 360) * D / (cam.zoom || 1), hx = xr ? 0.3 : Math.min(0.42, hy * (cam.aspect || 1)); this.V = { t: 0, side, D, hx, hy, n: VIEW, o: [[0.9, 0.42, 0.1], [0.98, 0.16, 0.07], [0.8, 0.68, 0.055], [0.99, 0.62, 0.05], [0.93, -0.06, 0.035]].map(q => [q[0] + rnd(-0.03, 0.03), q[1] + rnd(-0.06, 0.06), q[2] * Math.min(hy, 0.3) * (xr ? 0.9 : 1.15), rnd(-3, 3), rnd(0.06, 0.16)]) }; for (let i = 0; i < VIEW; i++) this.w.setColorAt(i, _c.set(cols[i % cols.length])); this.w.instanceColor.needsUpdate = true; }
  dry() { for (const s of this.L) s.end = Math.min(s.end, s.t + rnd(5, 11)); }
  clear() { this.L.length = 0; this.V = null; this.m.visible = this.w.visible = false; this.m.count = this.w.count = 0; }
  dispose() { this.clear(); for (const m of [this.m, this.w]) { m.removeFromParent(); m.dispose(); } }
  update(dt) {
    const L = this.L, m = this.m; if (L.length || m.visible) { let gone = false; for (let i = L.length - 1; i >= 0; i--) { const s = L[i]; s.t += dt; if (s.t > s.end || s.c.disposed || !s.c.rag.mesh) { L.splice(i, 1); gone = true; } } if (gone) this.paint();
      for (let i = 0; i < L.length; i++) { const s = L[i], b = s.c.rag.parts.chest.body, k = s.s * Math.min(1, s.t * 9) * (1 - sm((s.t - s.end + 0.8) / 0.8)); _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); _p.set(s.x, s.y - 0.02 * sm(s.t / 5), s.z).applyQuaternion(_q).add(b.position); _t.setFromAxisAngle(_Z, s.a); _q.multiply(_t); m.setMatrixAt(i, _m.compose(_p, _q, _s.set(k, k * (1 + 0.25 * sm(s.t / 5)), k * 0.8))); }
      m.count = L.length; m.visible = L.length > 0; if (L.length) m.instanceMatrix.needsUpdate = true; }
    const V = this.V, w = this.w; if (!V) return; V.t += dt; const u = V.t / 1.25; if (u >= 1) { this.V = null; w.visible = false; w.count = 0; return; }
    for (let i = 0; i < V.n; i++) { const o = V.o[i], k = o[2] * Math.min(1, V.t * 14) * (1 - sm((u - 0.62) / 0.38)); _p.set(V.side * V.hx * o[0], V.hy * o[1] - o[4] * u * u, -V.D); _t.setFromAxisAngle(_Z, o[3]); w.setMatrixAt(i, _m.compose(_p, _t, _s.set(k, k, k))); } w.count = V.n; w.visible = true; w.instanceMatrix.needsUpdate = true;
  }
}
