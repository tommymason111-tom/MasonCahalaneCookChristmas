// A ROOM'S THINGS A PIECE AT A TIME (headsets). occlude.js leaves out what's wholly behind a wall, but all of a room's furniture is one drawing, and all the ornaments in the house another: see the
// end of one shelf through a window, and the headset drew every sofa, cupboard and bauble in there. From Nan's garden that was well over half of everything it was given to draw, and none of it could be seen.
//  - a big shape's list of triangles is looked at in pieces, each a few hundred triangles that are near each other. The ones behind a wall, or out of view, are stepped over, and the rest are
//    drawn in the same one drawing as before. Nothing's moved, added or put in another order: it's the very same picture
//  - the loose things and the doors (a drawing or two for the lot) are asked one by one the same way
//  - and the food on the tables, which was never asked at all
// Worked out from where both eyes are for this very picture, by the same sums as a whole thing (occlude.js), so nothing can come late: what was hidden last time is only taken as hidden still if you've not gone
// far enough for it to be any different. What was in view needn't be asked again so often (it only means something's drawn that could have been left out): one picture in thirty-two, or sixty-four for one piece.
//   new Bits()   begin(walls, scene): a new picture   work(ms): a little more of the getting ready   ask(o, g, m): -1 draw it all, 0 none of it, or how many runs of it: from .starts and .counts, .tris triangles in all
import * as THREE from 'three';

const LEAST = 900, CHUNK = 64, MOST = 420, LOTS = /^(loose|mover|door)-batch$/, THINGS = /^things(: glass)?$/, AGAIN = 60, GAP = 180, WHOLE = { 1: 255, 2: 65535, 4: 1 }, _b = new THREE.Box3(), _m = new THREE.Matrix4();
const own = (m) => Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
// (a shader that leaves every corner where it is: three.js's own, the things' (things.js), and any that says it's where it says it is)
const still = (o, m) => !Array.isArray(m) && m.depthTest && !m.isShaderMaterial && !m.displacementMap && !o.userData.windy && !o.userData.withEye && !m.userData.windy && (!own(m) || THINGS.test(m.name) || (m.userData.solid && !m.userData.eyeOwn));
const same = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; };

const LOT = { lot: true }; let turns = 0;
// every shape's pieces, all in a row (not going to a different corner of the memory for each: see Notes in occlude.js). B: a piece's box, S: where in the list of triangles it starts, M: what hid it last. H: how far you'd have to go before it could be any different (occlude.js, slack). C, G and J: the same for each six of them together
class Row {
  constructor() { this.n = this.g = 0; this.room(4096); }
  room(n) { const O = { B: this.B, S: this.S, M: this.M, C: this.C, G: this.G, H: this.H, J: this.J }, h = Math.ceil(n / 4); this.B = new Float32Array(n * 6); this.S = new Int32Array(n); this.M = new Int16Array(n).fill(-2); this.C = new Float32Array(h * 6); this.G = new Int16Array(h).fill(-2); this.H = new Float64Array(n); this.J = new Float64Array(h); if (O.B) for (const k in O) this[k].set(O[k]); }
  take(n) { const g = Math.ceil(n / 6); while (this.n + n > this.S.length || this.g + g > this.G.length) this.room(this.S.length * 2); const r = [this.n, this.g]; this.n += n; this.g += g; return r; }
}
export class Bits {
  constructor() { this.on = true; this.W = null; this.lots = new WeakMap(); this.todo = []; this.job = null; this.tick = 0; this.starts = this.counts = null; this.tris = 0; this.made = this.pieces = 0; this.K = new Row(); }
  begin(W, scene) { this.W = W; this.tick++; if (this.scene !== scene) this.in(scene); }
  in(scene) { this.scene = scene; for (const r of this.todo) r.on = false; if (this.now) this.now.on = false; this.todo = []; this.job = this.now = null;
    scene.traverse(o => { if (o.isMesh && o.geometry && o.material && o.inBits === undefined) this.meet(o, o.geometry, o.material); }); }      // (a house: everything in it's down to be got ready. Anything from the last one that wasn't can ask again)
  // (what sort of thing it is, worked out once. Most are too small to bother with: null)
  meet(o, g, m) { const r = o.isBatchedMesh ? (LOTS.test(o.name) ? LOT : null) : o.isInstancedMesh ? { copies: true, m: null, ok: false } : o.isSkinnedMesh || !o.isMesh ? null : this.worth(o, g, m); o.inBits = r; if (r && r.e) this.todo.push(r); return r; }

  ask(o, g, m) {
    const W = this.W; if (!this.on || !W || !W.ready) return -1; let r = o.inBits; if (r === undefined) r = this.meet(o, g, m); if (r === null) return -1;
    // (played safe: the squares of the chart all round a piece have to be covered too. Where two walls meet, a square on the join counts as covered, and at the end of a narrow one there could be a sliver of a
    //  gap in it. A whole room's things are never small enough to be in there, but a piece of one might be)
    W.ring = true; let n = -1; if (r === LOT) { if (m.depthTest) n = this.lot(o); } else if (r.copies) { if (r.m !== m) { r.m = m; r.ok = THINGS.test(m.name) && !o.userData.windy && !o.userData.withEye; } if (r.ok && !o.frustumCulled && m.depthTest && W.hidesCopies(o, true)) n = 0; } else n = this.some(r, o, g, m); W.ring = false; return n; }
  some(r, o, g, m) {
    if (r.at === this.tick && r.m === m && r.g === g) return r.n > 0 ? this.give(r) : r.n;      // (a see-through one's drawn twice: its backs, then its fronts)
    if (r.g !== g || r.iv !== (g.index ? g.index.version : 0) || r.pv !== g.attributes.position.version || !same(r.e, o.matrixWorld.elements)) { this.over(r, o, g); return -1; }      // (it's been changed: all of it, till it's been looked at again)
    if (!r.ok) { if (!r.on && ++r.wait > AGAIN) { r.on = true; this.todo.push(r); } return -1; }
    // (only so much of its list is wanted: its mouldings close to or from far off, levels/twin.js; what's drawn another way, levels/stand.js)
    r.at = this.tick; r.m = m; const W = this.W, turn = W.turn, s0 = g.drawRange.start, s1 = Math.min(r.end, s0 + g.drawRange.count); let anew = r.s0 !== s0 || r.s1 !== s1; const all = r.n === -1 && !anew; if (all && ((r.no + turn) & 31)) return -1;
    const few = all ? 0 : 31, less = all ? 0 : 63, K = this.K, M = K.M, B = K.B, G = K.G, C = K.C, H = K.H, J = K.J, way = W.way, last = r.i1;      // (every bit of it was in sight: all of them asked again, one picture in thirty-two. Drawn a moment longer than it need be is all that costs)
    for (let k = r.g0, i = r.i0; i < last; k++, i += 6) { const gm = G[k]; if (gm > 5 && way < J[k] && W.up(gm - 6)) continue;
      if (gm !== 0 || !((k + turn) & few)) { const h = W.again(G, J, k, C, k * 6, 0, k); if (h !== (gm > 0 || gm === -1)) anew = true; if (h) continue; }
      for (let p = i, e = i + 6 < last ? i + 6 : last; p < e; p++) { const v = M[p]; if (v === 0 ? (p + turn) & less : v > 5 && way < H[p] && W.up(v - 6)) continue; if (W.again(M, H, p, B, p * 6, 0, p) !== (v > 0 || v === -1)) anew = true; } }
    if (anew) { r.s0 = s0; r.s1 = s1; r.n = this.runs(r); } return r.n > 0 ? this.give(r) : r.n;
  }
  // (its runs of triangles to draw: pieces side by side as one, and across a gap that's too little to be worth stopping for. -1 all of it, 0 none)
  runs(r) { const { M, G, S } = this.K, w = r.w, s0 = r.s0, s1 = r.s1, A = r.starts, C = r.counts; let k = 0, end = -1e9, tris = 0;
    for (let i = r.i0; i < r.i1; i++) { const f = S[i], to = i + 1 < r.i1 ? S[i + 1] : r.end; if (f >= s1) break; if (to <= s0) continue; const v = M[i], q = G[r.g0 + Math.floor((i - r.i0) / 6)]; if (v > 0 || v === -1 || q > 0 || q === -1) continue;
      const a = Math.max(s0, f), z = Math.min(s1, to); if (a - end <= GAP) { C[k - 1] += z - end; tris += z - end; } else { A[k] = a * w; C[k++] = z - a; tris += z - a; } end = z; }
    r.tris = tris / 3; return k && tris >= s1 - s0 - GAP ? -1 : k; }
  give(r) { this.starts = r.starts; this.counts = r.counts; this.tris = r.tris; return r.n; }

  // THE LOOSE THINGS AND THE DOORS: three.js has just listed which of them are in view (perObjectFrustumCulled: it lists them afresh for every drawing, the shadows' too). The ones behind a wall come off that list
  lot(o) {
    const c = o._multiDrawCount, T = o._matricesTexture, I = o._indirectTexture; if (c < 2 || !o.perObjectFrustumCulled || !T || !I) return -1; const D = T.image.data, X = I.image.data, info = o._instanceInfo, S = o._multiDrawStarts, C = o._multiDrawCounts, N = info.length; if (N > 900) return -1;
    let r = this.lots.get(o); if (!r || r.n < N || r.g !== o.geometry) this.lots.set(o, r = { n: N, g: o.geometry, B: new Float32Array(N * 6), K: new Float32Array(N * 12).fill(NaN), id: new Int32Array(N).fill(-1), M: new Int16Array(N).fill(-2), H: new Float64Array(N), e: new Float64Array(16).fill(NaN), v: -1 }); const W = this.W, K = r.K, B = r.B, M = r.M; let k = 0;
    if (!same(r.e, o.matrixWorld.elements)) { for (let i = 0; i < 16; i++) r.e[i] = o.matrixWorld.elements[i]; r.id.fill(-1); }
    for (let j = 0; j < c; j++) { const i = X[j], p = i * 16, q = i * 12, id = info[i].geometryIndex; let is = r.id[i] === id; for (let a = 0, b = 0; is && a < 12; a++, b++) { if ((b & 3) === 3) b++; if (K[q + a] !== D[p + b]) is = false; }
      if (!is) { r.id[i] = id; r.H[i] = 0; for (let a = 0, b = 0; a < 12; a++, b++) { if ((b & 3) === 3) b++; K[q + a] = D[p + b]; } _m.fromArray(D, p).premultiply(o.matrixWorld); if (!o.getBoundingBoxAt(id, _b) || _b.isEmpty()) { B[i * 6] = NaN; } else { _b.applyMatrix4(_m).expandByScalar(0.012); _b.min.toArray(B, i * 6); _b.max.toArray(B, i * 6 + 3); } }
      if (B[i * 6] === B[i * 6] && W.again(M, r.H, i, B, i * 6, 7, i)) continue; if (k !== j) { X[k] = i; S[k] = S[j]; C[k] = C[j]; } k++; }
    if (k < c) o._multiDrawCount = k; return k ? -1 : 0;      // (its own list says what's drawn)
  }

  // ---------------------------------------------------------------- getting ready: a shape's pieces, and the box each fits in
  worth(o, g, m) {
    const P = g.attributes.position, I = g.index; if (!P || o.userData.live || !still(o, m) || g.isInstancedBufferGeometry || g.groups.length || Object.keys(g.morphAttributes).length || o.morphTargetInfluences && o.morphTargetInfluences.length || !(P.isInterleavedBufferAttribute ? P.data.array : P.array) || I && !I.array) return null;
    if ((I ? I.count : P.count) / 3 < LEAST) return null; return this.over({ o, m, n: -1, at: -1, goes: 0, wait: 0, on: true, no: ++turns, s0: -1, s1: -1, tris: 0 }, o, g); }
  over(r, o, g) { r.ok = false; r.g = g; r.iv = g.index ? g.index.version : 0; r.pv = g.attributes.position.version; if (!r.e) r.e = new Float64Array(16); for (let i = 0; i < 16; i++) r.e[i] = o.matrixWorld.elements[i]; r.wait = ++r.goes > 6 ? -1e9 : 0; r.on = r.goes === 1; return r; }
  work(ms) { if (!this.job && !this.todo.length) return true; const t = performance.now(); while (this.job || this.todo.length) { if (!this.job) this.job = this.cut(this.now = this.todo.shift()); if (this.job.next().done) this.job = null; if (performance.now() - t > ms) return false; } return true; }
  *cut(r) {
    const { o, g } = r, P = g.attributes.position, I = g.index && g.index.array, n = Math.floor((I ? g.index.count : P.count) / 3) * 3, iv = r.iv, pv = r.pv, e = r.e.slice(), L = [], mix = P.isInterleavedBufferAttribute, A = mix ? P.data.array : P.array, st = mix ? P.data.stride : P.itemSize, of = mix ? P.offset : 0, q = P.normalized ? WHOLE[A.BYTES_PER_ELEMENT] / (/^U/.test(A.constructor.name) ? 1 : 2) : 1; r.on = false; let k = 0;
    for (let i = 0; i < n;) { let z = Math.min(n, i + CHUNK * 3), x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let j = i; j < z; j++) { const p = (I ? I[j] : j) * st + of, a = A[p] / q, b = A[p + 1] / q, c = A[p + 2] / q, x = e[0] * a + e[4] * b + e[8] * c + e[12], y = e[1] * a + e[5] * b + e[9] * c + e[13], w = e[2] * a + e[6] * b + e[10] * c + e[14];
        if (j > i && (j - i) % 3 === 0 && (x < x0 - 0.25 || x > x1 + 0.25 || y < y0 - 0.25 || y > y1 + 0.25 || w < z0 - 0.25 || w > z1 + 0.25)) { z = j; break; }      // (on to something else, somewhere else: the next piece)
        if (x < x0) x0 = x; if (y < y0) y0 = y; if (w < z0) z0 = w; if (x > x1) x1 = x; if (y > y1) y1 = y; if (w > z1) z1 = w; }
      L.push([x0, y0, z0, x1, y1, z1, i, z]); i = z; if (++k % 16 === 0) yield; }
    // (next to each other in the list, and near each other in the room: one piece. Looser and looser till there aren't too many to ask about)
    const size = (b) => b[3] - b[0] + b[4] - b[1] + b[5] - b[2], both = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5]), a[6], b[7]];
    let Q = L; for (let near = 0.5, slack = 1.1, most = MOST * 3, go = 0; go < 12; go++, near *= 1.4, slack *= 1.1, most *= 1.25) { const N = []; for (const b of Q) { if ((++k & 127) === 0) yield; const a = N[N.length - 1]; if (a && b[7] - a[6] <= most) { const u = both(a, b); if (size(u) <= Math.max(near, slack * Math.max(size(a), size(b)))) { N[N.length - 1] = u; continue; } } N.push(b); } yield; Q = N; if (go && Q.length <= Math.max(16, Math.min(160, n / 3 / 160))) break; }
    if (Q.length < 2) { r.wait = -1e9; return; } const c = Q.length, pad = own(r.m) && !THINGS.test(r.m.name) ? 0.03 : r.m.polygonOffset ? 0.06 : 0.012; if (r.g !== g || r.iv !== iv || r.pv !== pv || !same(r.e, e)) return;      // (changed meanwhile: over() has it down to be done again)
    if (!r.space || r.space < c) { const [i0, g0] = this.K.take(c); r.i0 = i0; r.g0 = g0; r.space = c; } const { B, S, M: H, C: GB, G, H: HP, J } = this.K, i0 = r.i0, g0 = r.g0; r.i1 = i0 + c; r.end = n;
    Q.forEach((b, q) => { const i = i0 + q; S[i] = b[6]; H[i] = -2; HP[i] = 0; for (let a = 0; a < 3; a++) { B[i * 6 + a] = b[a] - pad; B[i * 6 + 3 + a] = b[a + 3] + pad; } }); for (let q = 0; q * 6 < c; q++) { const k = g0 + q; G[k] = -2; J[k] = 0; for (let a = 0; a < 3; a++) { let l = Infinity, h = -Infinity; for (let i = i0 + q * 6; i < Math.min(r.i1, i0 + q * 6 + 6); i++) { l = Math.min(l, B[i * 6 + a]); h = Math.max(h, B[i * 6 + 3 + a]); } GB[k * 6 + a] = l; GB[k * 6 + 3 + a] = h; } }
    r.starts = new Int32Array(c); r.counts = new Int32Array(c); r.n = -1; r.s0 = r.s1 = -1; r.w = I ? I.BYTES_PER_ELEMENT : 1; r.i = !!I; r.ok = true; this.made++; this.pieces += c;
  }
  stats() { return { made: this.made, pieces: this.pieces, waiting: this.todo.length + !!this.job }; }
}
