// A ROOM'S THINGS A PIECE AT A TIME (headsets). occlude.js leaves out what's wholly behind a wall, but all of a room's furniture is one drawing, and all the ornaments in the house another: see the
// end of one shelf through a window, and the headset drew every sofa, cupboard and bauble in there. From Nan's garden that was well over half of everything it was given to draw, and none of it could be seen.
//  - a big shape's list of triangles is looked at in pieces, each a few hundred triangles that are near each other. The ones behind a wall, or out of view, are stepped over, and the rest are
//    drawn in the same one drawing as before. Nothing's moved, added or put in another order: it's the very same picture
//  - the loose things and the doors (a drawing or two for the lot) are asked one by one the same way
//  - and the food on the tables, which was never asked at all
// Worked out from where both eyes are for this very picture, by the same chart of walls, so nothing can come late: what was hidden last time is always asked again. What was in view needn't be (it only means
// something's drawn that could have been left out), so that's asked one picture in eight.
//   new Bits()   begin(walls, scene): a new picture   list(scene): everything in it to be got ready   work(ms): a little more of the getting ready   ask(o, g, m): -1 draw it all, 0 none of it, or how many runs of it: from .starts and .counts, .tris triangles in all
import * as THREE from 'three';

const LEAST = 900, CHUNK = 64, MOST = 420, LOTS = /^(loose|mover|door)-batch$/, THINGS = /^things(: glass)?$/, AGAIN = 60, _b = new THREE.Box3(), _v = new THREE.Vector3(), _m = new THREE.Matrix4();
const own = (m) => Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
// (a shader that leaves every corner where it is: three.js's own, the things' (things.js), and any that says it's where it says it is)
const still = (o, m) => !Array.isArray(m) && m.depthTest && !m.isShaderMaterial && !m.displacementMap && !o.userData.windy && !o.userData.withEye && !m.userData.windy && (!own(m) || THINGS.test(m.name) || (m.userData.solid && !m.userData.eyeOwn));
const same = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; };

export class Bits {
  constructor() { this.on = true; this.W = null; this.map = new WeakMap(); this.lots = new WeakMap(); this.todo = []; this.job = null; this.tick = 0; this.starts = new Int32Array(256); this.counts = new Int32Array(256); this.tris = 0; this.asked = this.made = this.pieces = 0; }
  begin(W, scene) { this.W = W; this.tick++; this.asked = 0; if (this.scene !== scene) this.in(scene); }
  in(scene) { this.scene = scene; this.todo = []; this.job = null; }
  // (all there is in the house, got ready before the door opens: main.js)
  list(scene) { if (this.scene !== scene) this.in(scene); scene.traverse(o => { if (o.isMesh && o.geometry && o.material && !this.map.has(o)) { const r = this.worth(o, o.geometry, o.material); this.map.set(o, r); if (r) this.todo.push(r); } }); }
  // (is that piece out of sight, from both eyes?)
  hid(B, i) { this.asked++; i *= 6; _b.min.set(B[i], B[i + 1], B[i + 2]); _b.max.set(B[i + 3], B[i + 4], B[i + 5]); return this.behind(_b); }
  // (played safe: the squares of the chart all round it have to be covered too. Where two walls meet, a square on the join counts as covered, and at the end of a narrow one there could be a sliver of a
  //  gap in it. A whole room's things are never small enough to be in there, but a piece of one might be)
  behind(b) { const W = this.W; W.ring = true; const h = W.hidesBox(b); W.ring = false; return h; }
  copies(o) { const W = this.W; W.ring = true; const h = W.hidesCopies(o, true); W.ring = false; return h; }

  ask(o, g, m) {
    if (!this.on || !this.W || !this.W.ready) return -1;
    if (o.isBatchedMesh) return LOTS.test(o.name) && m.depthTest ? this.lot(o) : -1;
    if (o.isInstancedMesh) return !o.frustumCulled && THINGS.test(m.name) && !o.userData.windy && !o.userData.withEye && m.depthTest && this.copies(o) ? 0 : -1;
    if (o.isSkinnedMesh || !o.isMesh) return -1;
    let r = this.map.get(o); if (r === undefined) { this.map.set(o, r = this.worth(o, g, m)); if (r) this.todo.push(r); }
    if (!r) return -1; if (r.at === this.tick && r.m === m && r.g === g) return r.n > 0 ? this.put(r) : r.n;      // (a see-through one's drawn twice: its backs, then its fronts)
    if (r.g !== g || r.iv !== (g.index ? g.index.version : 0) || r.pv !== g.attributes.position.version || !same(r.e, o.matrixWorld.elements)) { this.over(r, o, g); return -1; }      // (it's been changed: all of it, till it's been looked at again)
    if (!r.ok) { if (!r.on && ++r.wait > AGAIN) { r.on = true; this.todo.push(r); } return -1; }
    // (only so much of its list is wanted: its mouldings close to or from far off, levels/twin.js; what's drawn another way, levels/stand.js)
    r.at = this.tick; r.m = m; const V = r.vis, G = r.G, S = r.S, n = V.length, t = this.tick, s0 = g.drawRange.start, s1 = Math.min(S[n], s0 + g.drawRange.count); let seen = 0, not = 0;
    for (let k = 0, j = 0; j < n; k++, j += 6) { const e = Math.min(n, j + 6); if (S[j] >= s1) break; if (S[e] <= s0) continue;
      if (G[k] ? this.hid(r.GB, k) : ((k + t) & 7) === 0 && this.hid(r.GB, k)) { G[k] = 1; for (let i = j; i < e; i++) V[i] = 0; not++; continue; } G[k] = 0;
      for (let i = j; i < e; i++) { if (S[i] >= s1) break; if (S[i + 1] <= s0) continue; if (!V[i] || ((i + t) & 7) === 0) V[i] = this.hid(r.B, i) ? 0 : 1; if (V[i]) seen++; else not++; } }
    if (!not) return r.n = -1; if (!seen) return r.n = 0; r.s0 = s0; r.s1 = s1; return this.put(r);
  }
  // (its runs of triangles to draw, pieces side by side as one)
  put(r) { const V = r.vis, n = V.length, S = r.S, w = r.w, s0 = r.s0, s1 = r.s1; let k = 0, tris = 0; for (let i = 0; i < n; i++) { if (S[i] >= s1) break; if (!V[i] || S[i + 1] <= s0) continue; const a = Math.max(s0, S[i]); while (i + 1 < n && V[i + 1]) i++; const c = Math.min(s1, S[i + 1]) - a; this.starts[k] = a * w; this.counts[k++] = c; tris += c; } this.tris = tris / 3; return r.n = k; }

  // THE LOOSE THINGS AND THE DOORS: three.js has just listed which of them are in view (perObjectFrustumCulled: it lists them afresh for every drawing, the shadows' too). The ones behind a wall come off that list
  lot(o) {
    const c = o._multiDrawCount, T = o._matricesTexture, I = o._indirectTexture; if (c < 2 || !o.perObjectFrustumCulled || !T || !I) return -1; const M = T.image.data, X = I.image.data, info = o._instanceInfo, S = o._multiDrawStarts, C = o._multiDrawCounts, N = info.length; if (N > 900) return -1;
    let r = this.lots.get(o); if (!r || r.n < N || r.g !== o.geometry) this.lots.set(o, r = { n: N, g: o.geometry, B: new Float32Array(N * 6), K: new Float32Array(N * 12).fill(NaN), id: new Int32Array(N).fill(-1), vis: new Uint8Array(N).fill(1), e: new Float64Array(16).fill(NaN) });
    if (!same(r.e, o.matrixWorld.elements)) { for (let i = 0; i < 16; i++) r.e[i] = o.matrixWorld.elements[i]; r.id.fill(-1); } const K = r.K, B = r.B, V = r.vis; let k = 0;
    for (let j = 0; j < c; j++) { const i = X[j], p = i * 16, q = i * 12, id = info[i].geometryIndex; let is = r.id[i] === id; for (let a = 0, b = 0; is && a < 12; a++, b++) { if ((b & 3) === 3) b++; if (K[q + a] !== M[p + b]) is = false; }
      if (!is) { r.id[i] = id; for (let a = 0, b = 0; a < 12; a++, b++) { if ((b & 3) === 3) b++; K[q + a] = M[p + b]; } _m.fromArray(M, p).premultiply(o.matrixWorld); if (!o.getBoundingBoxAt(id, _b) || _b.isEmpty()) { B[i * 6] = NaN; } else { _b.applyMatrix4(_m).expandByScalar(0.012); _b.min.toArray(B, i * 6); _b.max.toArray(B, i * 6 + 3); } V[i] = 1; }
      if (B[i * 6] === B[i * 6] && (!is || !V[i] || ((i + this.tick) & 7) === 0)) V[i] = this.hid(B, i) ? 0 : 1;
      if (V[i]) { if (k !== j) { X[k] = i; S[k] = S[j]; C[k] = C[j]; } k++; } }
    if (k < c) o._multiDrawCount = k; return k ? -1 : 0;      // (its own list says what's drawn)
  }

  // ---------------------------------------------------------------- getting ready: a shape's pieces, and the box each fits in
  worth(o, g, m) {
    const P = g.attributes.position, I = g.index; if (!P || o.userData.live || !still(o, m) || g.isInstancedBufferGeometry || g.groups.length || Object.keys(g.morphAttributes).length || o.morphTargetInfluences && o.morphTargetInfluences.length || !(P.isInterleavedBufferAttribute ? P.data.array : P.array) || I && !I.array) return null;
    if ((I ? I.count : P.count) / 3 < LEAST) return null; return this.over({ o, m, n: -1, at: -1, goes: 0, wait: 0, on: true }, o, g); }
  over(r, o, g) { r.ok = false; r.g = g; r.iv = g.index ? g.index.version : 0; r.pv = g.attributes.position.version; if (!r.e) r.e = new Float64Array(16); for (let i = 0; i < 16; i++) r.e[i] = o.matrixWorld.elements[i]; r.wait = ++r.goes > 6 ? -1e9 : 0; r.on = r.goes === 1; return r; }
  work(ms) { const t = performance.now(); while (this.job || this.todo.length) { if (!this.job) this.job = this.cut(this.todo.shift()); if (this.job.next().done) this.job = null; if (performance.now() - t > ms) return false; } return true; }
  *cut(r) {
    const { o, g } = r, P = g.attributes.position, I = g.index && g.index.array, n = Math.floor((I ? g.index.count : P.count) / 3) * 3, iv = r.iv, pv = r.pv, e = r.e.slice(), L = [], M = _m.clone(); M.elements = Array.from(e); r.on = false; let k = 0;
    for (let i = 0; i < n;) { let z = Math.min(n, i + CHUNK * 3); const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity, i, z]; for (let j = i; j < z; j++) { _v.fromBufferAttribute(P, I ? I[j] : j).applyMatrix4(M); if (j > i && (j - i) % 3 === 0 && (_v.x < b[0] - 0.25 || _v.x > b[3] + 0.25 || _v.y < b[1] - 0.25 || _v.y > b[4] + 0.25 || _v.z < b[2] - 0.25 || _v.z > b[5] + 0.25)) { b[7] = z = j; break; }      // (on to something else, somewhere else: the next piece)
      if (_v.x < b[0]) b[0] = _v.x; if (_v.y < b[1]) b[1] = _v.y; if (_v.z < b[2]) b[2] = _v.z; if (_v.x > b[3]) b[3] = _v.x; if (_v.y > b[4]) b[4] = _v.y; if (_v.z > b[5]) b[5] = _v.z; } L.push(b); i = z; if (++k % 3 === 0) yield; }
    // (next to each other in the list, and near each other in the room: one piece. Looser and looser till there aren't too many to ask about)
    const size = (b) => b[3] - b[0] + b[4] - b[1] + b[5] - b[2], both = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5]), a[6], b[7]];
    let Q = L; for (let near = 0.5, slack = 1.1, most = MOST * 3, go = 0; go < 12; go++, near *= 1.4, slack *= 1.1, most *= 1.25) { const N = []; for (const b of Q) { const a = N[N.length - 1]; if (a && b[7] - a[6] <= most) { const u = both(a, b); if (size(u) <= Math.max(near, slack * Math.max(size(a), size(b)))) { N[N.length - 1] = u; continue; } } N.push(b); } yield; Q = N; if (go && Q.length <= Math.max(16, Math.min(160, n / 3 / 160))) break; }
    if (Q.length < 2) { r.wait = -1e9; return; } const c = Q.length, pad = own(r.m) && !THINGS.test(r.m.name) ? 0.03 : r.m.polygonOffset ? 0.06 : 0.012, B = new Float32Array(c * 6), S = new Int32Array(c + 1), gn = Math.ceil(c / 6), GB = new Float32Array(gn * 6);
    Q.forEach((b, i) => { S[i] = b[6]; for (let a = 0; a < 3; a++) { B[i * 6 + a] = b[a] - pad; B[i * 6 + 3 + a] = b[a + 3] + pad; } }); S[c] = n; for (let q = 0; q < gn; q++) { for (let a = 0; a < 3; a++) { let l = Infinity, h = -Infinity; for (let i = q * 6; i < Math.min(c, q * 6 + 6); i++) { l = Math.min(l, B[i * 6 + a]); h = Math.max(h, B[i * 6 + 3 + a]); } GB[q * 6 + a] = l; GB[q * 6 + 3 + a] = h; } }
    if (r.g !== g || r.iv !== iv || r.pv !== pv || !same(r.e, e)) return;      // (changed meanwhile: over() has it down to be done again)
    r.B = B; r.S = S; r.GB = GB; r.vis = new Uint8Array(c).fill(1); r.G = new Uint8Array(gn); r.w = I ? I.BYTES_PER_ELEMENT : 1; r.i = !!I; r.ok = true; this.made++; this.pieces += c; if (this.starts.length < c) { this.starts = new Int32Array(c); this.counts = new Int32Array(c); }
  }
  stats() { return { made: this.made, pieces: this.pieces, waiting: this.todo.length + !!this.job, asked: this.asked }; }
}
