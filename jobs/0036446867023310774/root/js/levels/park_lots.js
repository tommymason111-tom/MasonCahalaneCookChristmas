// A LOT OF DIFFERENT SHAPES IN ONE DRAWING. All the park's homes wear the one material (park_mat.js), but each design at each distance was a drawing of its own, once for each eye: twenty-odd of them
// in most pictures, half of what the park cost. These are put together in one shape, and one sheet of numbers says where each is, how it's turned and its colours: the chip's told of them all in one go. Dot for dot
// what they were.
//   new Lots(root, name, shade)      shade: things' shadows fall on them
//   .add(geo)                        a kind of thing, with clear() and add(t) for what's to be drawn: homes, or { x, z, y, s, c, k, g, dye }
//   .show()                          once all the lists are done
//   new Sorts(root, name, mat, { corners, thirds, dyed })     the same for the things stood about (bollards, benches, bins, the parked cars), in the game's own material for things: one lot of them, near and far. dyed: each has a colour (t.col)
//   .add(geo) -> a kind of thing, or null: there's no room for it, or it's not made the same way as the rest (it has a drawing of its own, then)
import * as THREE from 'three';
import { lots, colour, ACROSS } from './park_mat.js'; import { ownFor } from '../perf.js';

const TILT = 32767;
// (one shape of them all: colours and which way they face in sixteen bits, which is exactly what they were in eight, and as good as exactly for the ones made here)
function joined(L) {
  let n = 0, t = 0; for (const { geo: g } of L) { n += g.attributes.position.count; t += g.index.count; }
  const p = new Float32Array(n * 3), q = new Int16Array(n * 4), u = new Float32Array(n * 2), c = new Uint16Array(n * 4).fill(65535), w = new Uint8Array(n * 4), I = n > 65535 ? new Uint32Array(t) : new Uint16Array(t); let v = 0, o = 0;
  L.forEach(({ geo: g }, kind) => { const { position: P, normal: N, uv: V, color: C, lay, part } = g.attributes, m = P.count;
    for (let i = 0; i < m; i++) { const a = (v + i) * 4, b = (v + i) * 3; p[b] = P.getX(i); p[b + 1] = P.getY(i); p[b + 2] = P.getZ(i); q[a] = Math.round(N.getX(i) * TILT); q[a + 1] = Math.round(N.getY(i) * TILT); q[a + 2] = Math.round(N.getZ(i) * TILT); u[(v + i) * 2] = V.getX(i); u[(v + i) * 2 + 1] = V.getY(i);
      c[a] = Math.round(C.getX(i) * 65535); c[a + 1] = Math.round(C.getY(i) * 65535); c[a + 2] = Math.round(C.getZ(i) * 65535); w[a] = lay.getX(i); w[a + 1] = part.getX(i); w[a + 2] = kind; }
    const J = g.index.array; for (let i = 0; i < J.length; i++) I[o + i] = J[i] + v; L[kind].from = o * I.BYTES_PER_ELEMENT; L[kind].ix = J.length; v += m; o += J.length; });
  const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(w, 4); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
  g.setAttribute('lay', new THREE.InterleavedBufferAttribute(ib, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(ib, 1, 1)); g.setAttribute('kind', new THREE.InterleavedBufferAttribute(ib, 1, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
const sheet = (data, w, h, format, type, internal) => { const t = new THREE.DataTexture(data, w, h, format, type); if (internal) t.internalFormat = internal; t.needsUpdate = true; return t; };

export class Lots {
  constructor(root, name, shade = true) { this.root = root; this.name = name; this.shade = shade; this.kinds = []; this.m = null; this.made = 0; this.room = 0; }
  add(geo) { const me = this, k = { geo, list: [], n: 0, from: 0, ix: 0, get m() { return me.m; }, add(t) { this.list[this.n++] = t; }, clear() { this.n = 0; }, show() {}, dispose() {} }; this.kinds.push(k); return k; }
  make() {
    const K = this.kinds, one = K.length === 1; this.clear(); const g = one ? shared(K[0]) : joined(K), m = this.m = new THREE.Mesh(g, lots()); this.made = K.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1e4, -1e4, -1e4), new THREE.Vector3(1e4, 1e4, 1e4));      // (all over the park)
    // (to three.js it's one of its own lots of different shapes, BatchedMesh, which are told to the chip in one go: but each of these as many times over as it likes. colorTexture: it has to be told there are no colours, or it looks for another shader every time one's drawn)
    m.isBatchedMesh = true; m._colorsTexture = m.colorTexture = null; m._multiDrawStarts = new Int32Array(K.length); m._multiDrawCounts = new Int32Array(K.length); m._multiDrawInstances = new Int32Array(K.length); m._multiDrawCount = 0;
    m._indirectTexture = sheet(new Uint32Array(Math.max(1, K.length)), Math.max(1, K.length), 1, THREE.RedIntegerFormat, THREE.UnsignedIntType); this.sheets(128);
    m.name = this.name; m.receiveShadow = this.shade; Object.defineProperty(m, 'castShadow', { get: () => false, set() {} }); m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.frustumCulled = false; this.root.add(m); }
  sheets(n) { const h = Math.ceil(n / ACROSS), m = this.m; if (m._matricesTexture) m._matricesTexture.dispose(); this.room = h * ACROSS; this.D = new Float32Array(this.room * 12); m._matricesTexture = sheet(this.D, ACROSS * 3, h, THREE.RGBAFormat, THREE.FloatType); }
  show() {
    const K = this.kinds; let n = 0; for (let i = 0; i < K.length; i++) n += K[i].n; if (!n) { if (this.m) { this.m.visible = false; this.m._multiDrawCount = 0; } return; } if (this.made !== K.length) this.make(); const m = this.m; if (n > this.room) this.sheets(Math.ceil(n * 1.4));
    const D = this.D, F = m._indirectTexture.image.data; let at = 0, d = 0;
    for (let i = 0; i < K.length; i++) { const k = K[i], L = k.list, N = k.n; if (F[i] !== at) { F[i] = at; m._indirectTexture.needsUpdate = true; } if (!N) continue; m._multiDrawStarts[d] = k.from; m._multiDrawCounts[d] = k.ix; m._multiDrawInstances[d++] = N; let o = at * 12; at += N;
      for (let j = 0; j < N; j++, o += 12) { const t = L[j]; if (t.m) { const e = t.m.elements, c = t.c; D[o] = e[0]; D[o + 1] = e[8]; D[o + 2] = e[5]; D[o + 3] = t.pick; D[o + 4] = e[12]; D[o + 5] = e[13]; D[o + 6] = e[14]; D[o + 8] = colour(c.walls); D[o + 9] = colour(c.roof); D[o + 10] = colour(c.trim); D[o + 11] = colour(c.door); }
        else { const g = (t.g ?? 1) * (t.fk || 1), h = t.dye; D[o] = t.c * g; D[o + 1] = t.s * g; D[o + 2] = t.k * g; D[o + 3] = 0; D[o + 4] = t.x; D[o + 5] = t.y || 0; D[o + 6] = t.z; if (h) { D[o + 8] = h[0]; D[o + 9] = h[1]; D[o + 10] = h[2]; D[o + 11] = h[3]; } } } }
    m._multiDrawCount = d; for (; d < K.length; d++) m._multiDrawInstances[d] = 0;      // (a phone without the one call for the lot goes through the whole list)
    m._matricesTexture.needsUpdate = true; m.visible = true; }
  clear() { const m = this.m; if (!m) return; m.removeFromParent(); m.geometry.dispose(); m._matricesTexture.dispose(); m._indirectTexture.dispose(); this.m = null; }
  dispose() { this.clear(); }
}
// (just the one: its own numbers, as they are)
function shared(k) { const g = new THREE.BufferGeometry(), G = k.geo; for (const [n, a] of Object.entries(G.attributes)) g.setAttribute(n, a); g.setIndex(G.index); g.userData.keep = true; g.userData.shared = true; k.from = 0; k.ix = G.index.count; return g; }

// ---------------------------------------------------------------- the things stood about
// (each one's a turn of its own in the one drawing, the way three.js's own lots of shapes are, so it's in the very shader the loose things in the house and the cars you can see into are)
const none = () => {};
export class Sorts {
  constructor(root, name, mat, { corners = 24000, thirds = 48000, dyed = false } = {}) { this.root = root; this.name = name; this.mat = mat; this.corners = corners; this.thirds = thirds; this.dyed = dyed; this.kinds = []; this.m = null; }
  add(geo) {
    const m = this.m || this.make(), A = m.geometry.attributes, G = geo.attributes; let id; if (!geo.index) return null; for (const n in G) if (this.kinds.length && (!A[n] || A[n].array.constructor !== G[n].array.constructor)) return null;
    try { id = m.addGeometry(geo); } catch (e) { return null; } const r = m._geometryInfo[id];
    const k = { geo, mat: this.mat, list: [], n: 0, from: r.start * m.geometry.index.array.BYTES_PER_ELEMENT, ix: r.count, get m() { return m; }, add(t) { this.list[this.n++] = t; }, clear() { this.n = 0; }, show: none, dispose: none }; this.kinds.push(k); return k; }
  make() {
    const m = this.m = new THREE.BatchedMesh(256, this.corners, this.thirds, this.mat); if (this.dyed) m._initColorsTexture(); this.order(); m.name = this.name; m.sortObjects = m.perObjectFrustumCulled = m.frustumCulled = false; m.onBeforeRender = m.onBeforeShadow = none;      // (what's in front of you's been picked already: Park.lay)
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); m.boundingBox = new THREE.Box3(new THREE.Vector3(-1e4, -1e4, -1e4), new THREE.Vector3(1e4, 1e4, 1e4)); m.geometry.boundingSphere = m.boundingSphere; m.geometry.boundingBox = m.boundingBox;
    m.receiveShadow = true; Object.defineProperty(m, 'castShadow', { get: () => false, set() {} }); m.userData.live = true; m.userData.park = true; m.raycast = none; m.matrixAutoUpdate = false; m.visible = false; this.root.add(ownFor(m)); return m; }
  order() { const F = this.m._indirectTexture, D = F.image.data; for (let i = 0; i < D.length; i++) D[i] = i; F.needsUpdate = true; const A = this.m._matricesTexture.image.data; for (let i = 15; i < A.length; i += 16) A[i] = 1; }
  show() {
    const m = this.m, K = this.kinds; if (!m) return; let n = 0; for (let i = 0; i < K.length; i++) n += K[i].n; m.visible = n > 0; m._multiDrawCount = n; if (!n) return; if (n > m.maxInstanceCount) { m.setInstanceCount(Math.ceil(n * 1.4)); this.order(); }
    const A = m._matricesTexture.image.data, C = this.dyed ? m._colorsTexture.image.data : null, S = m._multiDrawStarts, N = m._multiDrawCounts; let d = 0;
    for (let i = 0; i < K.length; i++) { const k = K[i], L = k.list; for (let j = 0; j < k.n; j++, d++) { const t = L[j], g = t.g ?? 1, o = d * 16; S[d] = k.from; N[d] = k.ix; A[o] = A[o + 10] = t.c * g; A[o + 2] = -t.s * g; A[o + 8] = t.s * g; A[o + 5] = t.k * g; A[o + 12] = t.x; A[o + 13] = t.y || 0; A[o + 14] = t.z; if (C) { C[d * 4] = t.col[0]; C[d * 4 + 1] = t.col[1]; C[d * 4 + 2] = t.col[2]; } } }
    m._matricesTexture.needsUpdate = true; if (C) m._colorsTexture.needsUpdate = true; }
  dispose() { const m = this.m; if (!m) return; m.removeFromParent(); m.dispose(); this.m = null; }
}
