// THE STREET LANTERNS: tall black posts with the same lantern on top as the park's own gates have (park_gate2.js), down all the roads.
//
//   const L = new ParkLamps(root, list)    list: [[x, z, ry, y], ...]: where each stands, y the ground there (they're round, so ry only turns what you'd bump into)
//   L.update(dt, x, z)                     each picture, where you are
//   lampSolids(list)                       what you'd walk into, as park_builds.js has them
//
// WHAT'S DRAWN. All of them in one drawing, and the glass of the ones close by in another: one long shape with room in it for a few detailed lamps and a lot of plain
// ones. Going about only moves lamps in and out of those places, and that's looked at every couple of metres, and written only when it comes out different.
import * as THREE from 'three';
import { material } from './park_mat.js';
import { haze } from './park_gate.js';
import { Steel, Clear, lantern, GLASS, BLACK } from './park_gate2.js';

const FINE = 25, FAR = 130, LAG = 2.5, STEP = 2, TOP = 3.6, FEW = 4, MANY = 72;      // (metres: the detailed one; none at all; how much further before it changes back; how far you go between looks; how high the lantern sits. How many of each there's room for)

export const lampSolids = (list) => list.map(([x, z, ry = 0, y = 0]) => ({ x, z, ry, w: 0.2, d: 0.2, y1: +(y + 4).toFixed(2) }));

// one lamp, stood at 0, 0
function lamp(fine) {
  const B = new Steel(); B.pen('plain', BLACK, 6).turned(0, 0, fine ? [[0.1, 0, 0.7], [0.1, 0.05], [0.088, 0.07], [0.088, 0.74], [0.1, 0.76], [0.1, 0.8], [0.07, 0.84], [0.05, 0.9], [0.046, 2.1], [0.056, 2.11], [0.056, 2.15], [0.044, 2.16], [0.038, 3.5], [0.056, 3.52], [0.056, 3.57], [0.05, TOP]] : [[0.092, 0, 0.8], [0.092, 0.78], [0.05, 0.88], [0.04, TOP]], fine ? 14 : 6);
  if (fine) { B.box(0, 0.42, 0.088, 0.09, 0.3, 0.012); B.box(0, 3.34, 0, 0.5, 0.018, 0.018, { under: true }); for (const x of [-0.25, 0.25]) B.turned(x, 0, [[0, 3.318], [0.018, 3.328], [0.018, 3.352], [0, 3.362]], 6); }      // (its little door; the bar a ladder leans on)
  lantern(B, null, 0, 0, TOP, fine); return B;
}
// n of the same thing, one after another: only where they stand is ever written again
function rows(geo, n, first, into) {
  const v = geo.attributes.position.count, at = (a, i, c) => a.isInterleavedBufferAttribute ? i * a.data.stride + a.offset + c : i * a.itemSize + c; for (const [k, a] of Object.entries(into.attributes)) { if (k === 'position') continue; const b = geo.attributes[k], A = a.isInterleavedBufferAttribute ? a.data.array : a.array, D = b.isInterleavedBufferAttribute ? b.data.array : b.array; for (let j = 0; j < n; j++) for (let i = 0; i < v; i++) for (let c = 0; c < a.itemSize; c++) A[at(a, first + j * v + i, c)] = D[at(b, i, c)]; }
}

export class ParkLamps {
  constructor(root, list) {
    this.root = root; this.dead = false; const n = this.n = list.length; this.at = new Float32Array(n * 3); list.forEach(([x, z, , y = 0], i) => { this.at[i * 3] = x; this.at[i * 3 + 1] = y; this.at[i * 3 + 2] = z; });
    this.close = new Uint8Array(n); this.few = Math.min(FEW, n); this.many = Math.min(MANY, n); this.nf = this.nm = 0; this.F = new Int32Array(this.few).fill(-1); this.M = new Int32Array(this.many).fill(-1); this.F1 = new Int32Array(this.few); this.M1 = new Int32Array(this.many); this.x = this.z = 1e9; if (!n) return;
    // the solid part: the detailed ones first, filled from the end, then the plain ones, so that what's in use is always one stretch
    const f = lamp(true).geo('lamp'), m = lamp(false).geo('lamp, plain'), vf = this.vf = f.attributes.position.count, vm = this.vm = m.attributes.position.count, V = vf * this.few + vm * this.many, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3).setUsage(THREE.DynamicDrawUsage)); for (const [k, A, w, norm] of [['normal', Int8Array, 4, true], ['uv', Float32Array, 2], ['color', Float32Array, 3]]) g.setAttribute(k, new THREE.BufferAttribute(new A(V * w), w, !!norm)); const two = new THREE.InterleavedBuffer(new Uint8Array(V * 4), 4); g.setAttribute('lay', new THREE.InterleavedBufferAttribute(two, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(two, 1, 1));
    rows(f, this.few, 0, g); rows(m, this.many, vf * this.few, g); this.iF = f.index.count; this.iM = m.index.count; const I = V > 65535 ? new Uint32Array(this.iF * this.few + this.iM * this.many) : new Uint16Array(this.iF * this.few + this.iM * this.many); let o = 0; for (let j = 0; j < this.few; j++) for (let i = 0; i < this.iF; i++) I[o++] = f.index.array[i] + j * vf; for (let j = 0; j < this.many; j++) for (let i = 0; i < this.iM; i++) I[o++] = m.index.array[i] + vf * this.few + j * vm; g.setIndex(new THREE.BufferAttribute(I, 1));
    this.pf = f.attributes.position.array; this.pm = m.attributes.position.array; f.dispose(); m.dispose(); g.name = 'park: street lamps'; g.userData.keep = true; this.body = this.add(new THREE.Mesh(g, material()), 'park: street lamps'); this.body.receiveShadow = true;
    // the glass
    const C = new Clear(); C.glass(0, 0, TOP, GLASS, 14); const c = C.geo(0), vg = this.vg = c.attributes.position.count, h = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(c.attributes)) h.setAttribute(k, new THREE.BufferAttribute(new Float32Array(vg * this.few * a.itemSize), a.itemSize)); h.attributes.position.setUsage(THREE.DynamicDrawUsage); rows(c, this.few, 0, h); this.iG = c.index.count; const J = new Uint16Array(this.iG * this.few); for (let j = 0; j < this.few; j++) for (let i = 0; i < this.iG; i++) J[j * this.iG + i] = c.index.array[i] + j * vg; h.setIndex(new THREE.BufferAttribute(J, 1)); this.pg = c.attributes.position.array; c.dispose(); h.userData.keep = true;
    const t = this.map = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.userData.keep = true; this.mat = haze(t, BLACK); this.mat.name = 'park: lamp glass'; this.glass = this.add(new THREE.Mesh(h, this.mat), 'park: lamp glass'); this.glass.renderOrder = 2;
  }
  add(m, name) { m.name = name; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; this.root.add(m); return m; }
  // the same shape stood somewhere else
  stand(to, from, v, slot, lamp) { const A = this.at, x = A[lamp * 3], y = A[lamp * 3 + 1], z = A[lamp * 3 + 2]; for (let i = 0, o = slot * 3; i < v * 3; i += 3, o += 3) { to[o] = from[i] + x; to[o + 1] = from[i + 1] + y; to[o + 2] = from[i + 2] + z; } }
  update(dt, x, z) {
    if (this.dead || !this.n) return; const mx = x - this.x, mz = z - this.z; if (mx * mx + mz * mz < STEP * STEP) return; this.x = x; this.z = z;
    // which are close, which are about (if there were ever more than there's room for, the furthest go without)
    let nf = 0, nm = 0; const A = this.at, F1 = this.F1, M1 = this.M1; for (let far = FAR; ; far *= 0.85) { nf = nm = 0; let over = false; for (let i = 0; i < this.n; i++) { const dx = A[i * 3] - x, dz = A[i * 3 + 2] - z, d = dx * dx + dz * dz; if (d > far * far) { this.close[i] = 0; continue; } const r = FINE + (this.close[i] ? LAG : 0); if (d < r * r && nf < this.few) { this.close[i] = 1; F1[nf++] = i; } else { this.close[i] = 0; if (nm < this.many) M1[nm++] = i; else { over = true; break; } } } if (!over || far < 30) break; }
    const P = this.body.geometry.attributes.position, G = this.glass.geometry.attributes.position; let a = 1e9, b = -1;
    for (let j = 0; j < nf; j++) { const s = this.few - 1 - j; if (this.F[j] === F1[j]) continue; this.F[j] = F1[j]; this.stand(P.array, this.pf, this.vf, s * this.vf, F1[j]); this.stand(G.array, this.pg, this.vg, j * this.vg, F1[j]); a = Math.min(a, s * this.vf); b = Math.max(b, (s + 1) * this.vf); G.needsUpdate = true; }
    const o = this.few * this.vf; for (let j = 0; j < nm; j++) { if (this.M[j] === M1[j]) continue; this.M[j] = M1[j]; this.stand(P.array, this.pm, this.vm, o + j * this.vm, M1[j]); a = Math.min(a, o + j * this.vm); b = Math.max(b, o + (j + 1) * this.vm); }
    if (b >= 0) { P.addUpdateRange(a * 3, (b - a) * 3); P.needsUpdate = true; }
    if (nf !== this.nf || nm !== this.nm || !this.drawn) { this.drawn = true; this.nf = nf; this.nm = nm; this.body.visible = nf + nm > 0; this.glass.visible = nf > 0; this.body.geometry.setDrawRange((this.few - nf) * this.iF, nf * this.iF + nm * this.iM); this.glass.geometry.setDrawRange(0, nf * this.iG); }
  }
  dispose() { this.dead = true; if (!this.n) return; for (const m of [this.body, this.glass]) { m.removeFromParent(); m.geometry.dispose(); } this.mat.dispose(); this.map.dispose(); }
}
