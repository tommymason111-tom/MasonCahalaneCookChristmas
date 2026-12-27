// THE PARK'S GROUND IN ONE DRAWING. It comes a square at a time (park.js), and each was a drawing of its own: seven to ten of them in most pictures, for each eye. The squares' numbers are all kept in the one shape
// here, in the same words as the homes' lots (park_mat.js, lots), and the chip's told which of them to draw in one go: the very ones that were drawn before, nearest first as they were.
// Each square still has its own shape and its own list of triangles for everybody else to look at and change (crash_over.js cuts hedges out of them); only its drawing's done here.
//   new Ground(root)
//   .room(corners, thirds)     somewhere for a square's numbers, to be written straight into: { p, nm, uv, c, lp }. null: it's full, and the square's a drawing of its own as it always was
//   .more(square)              the next of its lists off to the chip, one a picture, before it's put in the park. -> was there one to send?
//   .put(seat, mesh)           it's all there, and in the park: drawn from now on
//   .out(seat)                 it's gone
import * as THREE from 'three'; import { Walls } from './occl_stub.mjs';
import { turf, ACROSS } from './park_mat_stub.mjs';

const CORNERS = 245760, THIRDS = 491520, MOST = 40, none = () => {};      // (the most there can be of them in reach at once, anywhere in the park, and a bit over)
// what's behind a wall isn't drawn (occlude.js), and it's still asked about each square by itself
let now = null; const hides = Walls.prototype.hides; Walls.prototype.hides = function (o, m) { return now !== null && o === now.m ? !now.leave(this, m) : hides.call(this, o, m); };
const _m = new THREE.Matrix4(), _f = new THREE.Frustum(), _v = new THREE.Vector3();
class Row {
  constructor(n) { this.free = [[0, n]]; }
  take(n) { for (let i = 0; i < this.free.length; i++) { const f = this.free[i]; if (f[1] < n) continue; const a = f[0]; f[0] += n; f[1] -= n; if (!f[1]) this.free.splice(i, 1); return a; } return -1; }
  give(a, n) { const F = this.free; let i = 0; while (i < F.length && F[i][0] < a) i++; F.splice(i, 0, [a, n]); if (i + 1 < F.length && a + n === F[i + 1][0]) { F[i][1] += F[i + 1][1]; F.splice(i + 1, 1); } if (i && F[i - 1][0] + F[i - 1][1] === a) { F[i - 1][1] += F[i][1]; F.splice(i, 1); } }
}
export class Ground {
  constructor(root) { this.root = root; this.m = null; this.up = false; this.x = this.z = 0; this.seats = []; this.shown = []; this.nos = Array.from({ length: MOST }, (_, i) => MOST - 1 - i); this.vs = new Row(CORNERS); this.is = new Row(THIRDS); }
  make() {
    const g = new THREE.BufferGeometry(), own = (a) => { a.onUpload(() => a.clearUpdateRanges()); return a; }, A = (a, n, k) => own(new THREE.BufferAttribute(a, n, k)), P = A(new Float32Array(CORNERS * 3), 3), ib = this.ib = own(new THREE.InterleavedBuffer(new Uint8Array(CORNERS * 4), 4));
    P.onUpload(() => { P.clearUpdateRanges(); this.up = true; }); g.setAttribute('position', P); g.setAttribute('normal', A(new Int8Array(CORNERS * 4), 4, true)); g.setAttribute('uv', A(new Float32Array(CORNERS * 2), 2)); g.setAttribute('color', A(new Uint8Array(CORNERS * 4), 4, true));
    g.setAttribute('lay', new THREE.InterleavedBufferAttribute(ib, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(ib, 1, 1)); g.setAttribute('kind', new THREE.InterleavedBufferAttribute(ib, 1, 2)); g.setIndex(A(new Uint32Array(THIRDS), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1e4, -1e4, -1e4), new THREE.Vector3(1e4, 1e4, 1e4));
    const m = this.m = new THREE.Mesh(g, turf()), sheet = (d, w, f, t) => { const x = new THREE.DataTexture(d, w, 1, f, t); x.needsUpdate = true; return x; }, D = this.D = new Float32Array(ACROSS * 12);
    // (each square's row of the sheet: not turned, its own size; where it is; and white, so its colours are its own)
    for (let i = 0; i < MOST; i++) { const o = i * 12; D[o] = D[o + 2] = D[o + 3] = 1; D[o + 8] = D[o + 9] = D[o + 10] = D[o + 11] = 0xffffff; }
    m.isBatchedMesh = true; m._colorsTexture = m.colorTexture = null; m._matricesTexture = sheet(D, ACROSS * 3, THREE.RGBAFormat, THREE.FloatType); m._indirectTexture = sheet(Uint32Array.from({ length: MOST }, (_, i) => i), MOST, THREE.RedIntegerFormat, THREE.UnsignedIntType);
    m._multiDrawStarts = new Int32Array(MOST); m._multiDrawCounts = new Int32Array(MOST); m._multiDrawInstances = null; m._multiDrawCount = 0;
    m.name = 'park: the ground'; m.receiveShadow = true; Object.defineProperty(m, 'castShadow', { get: () => false, set() {} }); m.userData.live = m.userData.park = true; m.raycast = none; m.matrixAutoUpdate = m.frustumCulled = m.visible = false;
    m.onBeforeRender = (r, sc, cam) => this.pick(cam); this.root.add(m); now = this;
  }
  room(V, I) {
    if (!this.m) this.make(); if (!this.nos.length) return null; const v = this.vs.take(V); if (v < 0) return null; const i = this.is.take(I); if (i < 0) { this.vs.give(v, V); return null; }
    const a = this.m.geometry.attributes, w = (x, n) => x.array.subarray(v * n, (v + V) * n); return { no: this.nos.pop(), v, V, i, I, p: w(a.position, 3), nm: w(a.normal, 4), uv: w(a.uv, 2), c: w(a.color, 4), lp: w(this.ib, 4), mesh: null, ball: null, z: 0, sent: 0 };
  }
  put(s, mesh) {
    const o = s.no * 12, e = mesh.position; while (s.sent < 6) this.send(s, mesh);
    this.D[o + 4] = e.x - this.x; this.D[o + 5] = e.y; this.D[o + 6] = e.z - this.z; this.m._matricesTexture.needsUpdate = true; s.mesh = mesh; s.ball = mesh.geometry.boundingSphere.clone(); s.ball.center.add(e); mesh.layers.mask = 0; const X = mesh.geometry.index; Object.defineProperty(X, 'needsUpdate', { configurable: true, set: (v) => { if (!v) return; X.version++; if (s.mesh) this.again(s); } }); this.seats.push(s); this.m.visible = true;
  }
  send(s, mesh) {
    const g = this.m.geometry, a = g.attributes, k = s.sent++; if (k === 5) return this.again(s, mesh.geometry.index, true); if (!k) for (let q = 2; q < s.lp.length; q += 4) s.lp[q] = s.no;
    const x = k === 4 ? this.ib : [a.position, a.normal, a.uv, a.color][k], n = k === 4 ? 4 : x.itemSize; x.addUpdateRange(s.v * n, s.V * n); x.needsUpdate = true;
  }
  more(q) { const s = q.seat; if (!s || !this.up || s.sent > 5) return false; this.send(s, q.mesh); return true; }      // (none of it's there yet: it all goes together)
  // its list of triangles has been changed
  again(s, X = s.mesh.geometry.index, all = false) {
    const I = X.array, J = this.m.geometry.index, B = J.array, some = (a, n) => { for (let k = a, e = a + n; k < e; k++) B[s.i + k] = I[k] + s.v; J.addUpdateRange(s.i + a, n); }; if (all || !X.updateRanges.length) some(0, I.length); else for (const r of X.updateRanges) some(r.start, r.count); X.clearUpdateRanges(); J.needsUpdate = true;
  }
  out(s) { const k = this.seats.indexOf(s); if (k >= 0) this.seats.splice(k, 1); this.vs.give(s.v, s.V); this.is.give(s.i, s.I); this.nos.push(s.no); s.mesh = null; if (!this.seats.length) this.m.visible = false; }
  // (where they are's kept from somewhere near you, not from the middle of the park: the chip's own sums are done in short numbers, and the edges of things a long way from the middle came out a hair different)
  by(x, z) { if (Math.abs(x - this.x) < 48 && Math.abs(z - this.z) < 48) return; const m = this.m, e = m.matrix.elements; this.x = e[12] = Math.round(x / 64) * 64; this.z = e[14] = Math.round(z / 64) * 64; m.matrixWorld.copy(m.matrix); for (const s of this.seats) { const o = s.no * 12, p = s.mesh.position; this.D[o + 4] = p.x - this.x; this.D[o + 6] = p.z - this.z; } m._matricesTexture.needsUpdate = true; }
  // which of them are in view of this eye (or pair of them), nearest first: as three.js did it when they were things of their own
  pick(cam) {
    const L = this.shown, S = this.seats, w = cam.matrixWorld.elements; this.by(w[12], w[14]); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); L.length = 0;
    for (let i = 0; i < S.length; i++) { const s = S[i], M = s.mesh; if (!M.visible || !_f.intersectsSphere(s.ball)) continue; s.z = _v.copy(M.position).applyMatrix4(_m).z; let k = L.length; L.push(s); while (k && (L[k - 1].z > s.z || L[k - 1].z === s.z && L[k - 1].mesh.id > M.id)) { L[k] = L[k - 1]; k--; } L[k] = s; }
    this.list(); }
  list() { const L = this.shown, m = this.m; let n = 0, t = 0; for (let i = 0; i < L.length; i++) { const s = L[i], r = s.mesh.geometry.drawRange, c = Math.min(r.count, s.I - r.start); if (c <= 0) continue; m._multiDrawStarts[n] = (s.i + r.start) * 4; m._multiDrawCounts[n++] = c; t += c; } m._multiDrawCount = n; m.geometry.drawRange.count = t; return n; }
  // the ones behind a wall left out. -> is there anything left?
  leave(walls, mat) { const L = this.shown; let k = 0; for (let i = 0; i < L.length; i++) if (!walls.hides(L[i].mesh, mat)) L[k++] = L[i]; if (k === L.length) return k > 0; L.length = k; return this.list() > 0; }
  dispose() { const m = this.m; if (now === this) now = null; if (!m) return; m.removeFromParent(); m.geometry.dispose(); m._matricesTexture.dispose(); m._indirectTexture.dispose(); this.m = null; this.seats.length = this.shown.length = 0; }
}
