// WHAT'S BEHIND A WALL ISN'T DRAWN. Stood in the lounge, well over half of the separate things the headset was given to draw
// (pictures, signs, plates, the kitchen's food, people in other rooms) were on the far side of a solid wall: drawn in full,
// twice, and then hidden by it. They're left out now, and the picture is the very same picture.
//
// It's worked out, never guessed, and from where your eyes are for this very picture, so nothing can arrive late however fast
// you turn or walk:
//  - the walls are the house's own: every big flat upright or level face of its solid, still shapes (found once, a sliver of a
//    picture at a time, after you're in). A doorway, an open hatch or a window simply isn't part of one
//  - those faces are laid out, as seen from each eye, on a little chart of how far away the nearest wall is (128 squares each way,
//    worked out here, not by the chip). A square counts only if walls cover the whole of it, so the edge of a doorway never does
//  - a thing's left out only if every square the box it fits in could touch, for both eyes, has a wall nearer than it
//  - a wall that's moved, hidden or turned see-through stops counting that instant
//  - from far off the house is only a square or two of that chart, and nothing in it was ever left out (from the way in, half a kilometre
//    away, five in every six things drawn were indoors at Nan's). So once it's all in front of you the chart's made of just the bit of the
//    view the house takes up: closeUp()
//  - a roof's slopes count too, once you're up above them (a hero flying over): what's under the tiles isn't drawn. slopes(), and slope()
import * as THREE from 'three';

const TINY = 0.004, GAP = 0.0035;      // (how far inside a face's edges a line of sight has to pass; how far apart two faces can be and still be one wall: kit.js pulls touching boxes 1.5 mm apart)
const plain = (m) => m && !Array.isArray(m) && m.visible && !m.transparent && !m.alphaTest && !m.alphaMap && !m.alphaHash && !m.wireframe && m.depthTest && m.depthWrite && m.colorWrite && m.opacity >= 1 && !(m.clippingPlanes && m.clippingPlanes.length)
  && !(Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !m.userData.solid) && (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial || m.isMeshStandardMaterial);

// every big flat face in a shape (pairs of triangles that make a rectangle, square on to the house), in world space
function* faces(mesh, src, planes) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index && g.index.array, a = P.array, st = P.isInterleavedBufferAttribute ? 0 : P.itemSize; if (!a || !st || P.normalized || (g.index && !I)) return;
  const e = mesh.matrixWorld.elements, still = e[0] === 1 && e[5] === 1 && e[10] === 1 && !e[12] && !e[13] && !e[14], n = I ? I.length : P.count, v = new Float64Array(18), both = mesh.material.side === THREE.DoubleSide, back = mesh.material.side === THREE.BackSide, flip = mesh.matrixWorld.determinant() < 0;
  const tri = (t, o) => { for (let k = 0; k < 3; k++) { const i = (I ? I[t + k] : t + k) * st, x = a[i], y = a[i + 1], z = a[i + 2]; if (still) { v[o + k * 3] = x; v[o + k * 3 + 1] = y; v[o + k * 3 + 2] = z; } else { v[o + k * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[o + k * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; v[o + k * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } } };
  const flat = (o) => { for (let x = 0; x < 3; x++) if (Math.abs(v[o + x] - v[o + 3 + x]) < 1e-4 && Math.abs(v[o + x] - v[o + 6 + x]) < 1e-4) return x; return -1; };
  const turn = (o, x) => { const p = (x + 1) % 3, q = (x + 2) % 3; return ((v[o + 3 + p] - v[o + p]) * (v[o + 6 + q] - v[o + q]) - (v[o + 3 + q] - v[o + q]) * (v[o + 6 + p] - v[o + p])) / 2; };      // (its area, + if it faces up the axis)
  for (let t = 0, c = 0; t + 5 < n; t += 3) { if (++c % 1500 === 0) yield;
    tri(t, 0); const x = flat(0); if (x < 0) continue; const A = turn(0, x); if (Math.abs(A) < 0.12) continue;
    tri(t + 3, 9); if (flat(9) !== x || Math.abs(v[x] - v[9 + x]) > 1e-4) continue; const B = turn(9, x); if (A * B <= 0) continue;
    const p = (x + 1) % 3, q = (x + 2) % 3; let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity; for (let k = 0; k < 6; k++) { const u = v[k * 3 + p], w = v[k * 3 + q]; if (u < u0) u0 = u; if (u > u1) u1 = u; if (w < w0) w0 = w; if (w > w1) w1 = w; }
    const area = (u1 - u0) * (w1 - w0); if (Math.abs(Math.abs(A) + Math.abs(B) - area) > area * 2e-3 || Math.abs(Math.abs(A) - Math.abs(B)) > area * 2e-3) continue;      // (two halves of one rectangle)
    let s = Math.sign(A); if (flip !== back) s = -s; t += 3;
    for (const d of both ? [1, -1] : [s]) { const k = x + (d > 0 ? '+' : '-') + Math.round(v[x] / 0.01); (planes.get(k) || planes.set(k, []).get(k)).push({ x, d, c: v[x], u0, u1, w0, w1, src }); } }
}
// A ROOF'S SLOPES: every big slanting flat bit, three or four corners each, looked at from above only. (A wall's square on to the house; these aren't, so they're kept apart: each its corners, which way it faces, how far along that it is)
const RA = new THREE.Vector3(), RB = new THREE.Vector3(), RC = new THREE.Vector3(), RN = new THREE.Vector3();
function* slopes(mesh, src, out) {
  const g = mesh.geometry, P = g.attributes.position, I = g.index && g.index.array; if (!P.array || P.isInterleavedBufferAttribute || P.normalized || (g.index && !I) || mesh.material.side === THREE.BackSide) return;
  const n = I ? I.length : P.count, at = (t, v) => v.fromBufferAttribute(P, I ? I[t] : t).applyMatrix4(mesh.matrixWorld), same = (a, b) => a.distanceToSquared(b) < 1e-6, a = P.array, st = P.itemSize, e = mesh.matrixWorld.elements, up = (t) => { const i = (I ? I[t] : t) * st; return e[1] * a[i] + e[5] * a[i + 1] + e[9] * a[i + 2] + e[13]; }; let last = null, c = 0;
  for (let t = 0; t + 2 < n; t += 3) { if (++c % 3000 === 0) yield; const y0 = up(t), y1 = up(t + 1), y2 = up(t + 2); if (y0 < 1.8 || y1 < 1.8 || y2 < 1.8 || Math.max(y0, y1, y2) - Math.min(y0, y1, y2) < 0.3) { last = null; continue; } at(t, RA); at(t + 1, RB); at(t + 2, RC); RN.subVectors(RB, RA).cross(RC.clone().sub(RA)); const A = RN.length() / 2; if (A < 1.5) { last = null; continue; } RN.divideScalar(A * 2); if (RN.y < 0) { if (mesh.material.side !== THREE.DoubleSide) { last = null; continue; } RN.negate(); } if (RN.y < 0.25 || RN.y > 0.985) { last = null; continue; }
    const T = [RA.clone(), RB.clone(), RC.clone()], d = RN.dot(RA);
    // (the other half of the last one: the corner of it that's new goes in between the two they share)
    if (last && last.p.length === 3 && last.n.dot(RN) > 0.99999 && Math.abs(last.c - d) < 2e-3) { const fresh = T.filter(v => !last.p.some(q => same(q, v))); if (fresh.length === 1) { const k = [0, 1, 2].find(i => T.some(v => same(v, last.p[i])) && T.some(v => same(v, last.p[(i + 1) % 3]))); if (k !== undefined) { const Q = last.p.slice(); Q.splice(k + 1, 0, fresh[0]); let sign = 0, ok = true; for (let i = 0; i < 4 && ok; i++) { const u = Q[(i + 1) % 4].clone().sub(Q[i]).cross(Q[(i + 2) % 4].clone().sub(Q[(i + 1) % 4])).dot(RN); if (Math.abs(u) < 1e-4 || (sign && Math.sign(u) !== sign)) ok = false; sign = Math.sign(u); } if (ok) { last.p = Q; last.area += A; last = null; continue; } } } }
    out.push(last = { p: T, n: RN.clone(), c: d, area: A, src, g, v: P.version, meet: null, k: 0 }); }
}
// (and whose edge each of their edges is: a ridge, a hip. There's nothing to see between two slopes that meet, if you can see them both)
const ridges = (R) => { const near = (a, b) => a.distanceToSquared(b) < 4e-4; for (const r of R) { const n = r.p.length; r.meet = r.p.map((a, i) => { const b = r.p[(i + 1) % n]; return R.find(o => o !== r && o.p.some((q, j) => { const w = o.p[(j + 1) % o.p.length]; return (near(q, a) && near(w, b)) || (near(q, b) && near(w, a)); })) || null; }); r.x = r.p.reduce((s, q) => s + q.x, 0) / n; r.y = r.p.reduce((s, q) => s + q.y, 0) / n; r.z = r.p.reduce((s, q) => s + q.z, 0) / n; } };
// faces side by side in one plane are one wall: every biggest rectangle there is in what they cover between them
function* join(planes, out) {
  const keys = [...planes.keys()];
  for (const k of keys) { yield; const m = /^(\d)([+-])(-?\d+)$/.exec(k), nb = planes.get(m[1] + m[2] + (+m[3] + 1)), all = planes.get(k).concat(nb || []); all.sort((a, b) => a.c - b.c);
    for (let i = 0; i < all.length;) { let j = i + 1; while (j < all.length && all[j].c - all[i].c <= GAP) j++; const L = all.slice(i, j); i = j; if (nb && L.every(f => nb.includes(f))) continue;
      const uniq = (l) => { const s = l.slice().sort((a, b) => a - b), o = [s[0]]; for (const v of s) if (v - o[o.length - 1] > GAP) o.push(v); return o; }, near = (l, v) => { let b = 0; for (let n = 1; n < l.length; n++) if (Math.abs(l[n] - v) < Math.abs(l[b] - v)) b = n; return b; };
      const U = uniq(L.flatMap(f => [f.u0, f.u1])), V = uniq(L.flatMap(f => [f.w0, f.w1])), nu = U.length - 1, nv = V.length - 1; if (nu < 1 || nv < 1) continue;
      const put = (u0, u1, w0, w1, fs) => { if (u1 - u0 < 0.5 || w1 - w0 < 0.5 || (u1 - u0) * (w1 - w0) < 0.8) return; const d = L[0].d; out.push({ x: L[0].x, d, c: d > 0 ? L[0].c : L[L.length - 1].c, u0: u0 + TINY, u1: u1 - TINY, w0: w0 + TINY, w1: w1 - TINY, srcs: [...new Set(fs.map(f => f.src))], n: 0 }); };      // (its plane: the furthest back of them)
      if (L.length === 1) { put(L[0].u0, L[0].u1, L[0].w0, L[0].w1, L); continue; } if (nu * nv > 6000) { for (const f of L) put(f.u0, f.u1, f.w0, f.w1, [f]); continue; }
      const own = new Int16Array(nu * nv).fill(-1); L.forEach((f, n) => { const a = near(U, f.u0), b = near(U, f.u1), c = near(V, f.w0), d = near(V, f.w1); for (let y = c; y < d; y++) for (let x = a; x < b; x++) own[y * nu + x] = n; });
      const run = new Int32Array(nu), found = [];      // (run: how many rows down each column's been covered without a break)
      for (let y = 0; y < nv; y++) { yield; for (let x = 0; x < nu; x++) run[x] = own[y * nu + x] >= 0 ? run[x] + 1 : 0;
        for (let x = 0; x < nu; x++) { const h = run[x]; if (!h) continue; let a = x, b = x; while (a > 0 && run[a - 1] >= h) a--; while (b < nu - 1 && run[b + 1] >= h) b++; let more = y + 1 < nv; for (let z = a; more && z <= b; z++) if (own[(y + 1) * nu + z] < 0) more = false; if (more) continue;
          const key = a + ',' + b + ',' + (y - h + 1) + ',' + y; if (found.includes(key)) continue; found.push(key); const fs = []; for (let r = y - h + 1; r <= y; r++) for (let z = a; z <= b; z++) { const f = L[own[r * nu + z]]; if (!fs.includes(f)) fs.push(f); }
          put(U[a], U[b + 1], V[y - h + 1], V[y + 1], fs); } } } }
}

// WHERE TWO WALLS MEET: a wall's edge up against another one (a corner, the ceiling, the floor) has nothing to see past it, as long as you
// can see the other's face too. Any other edge is the edge of an opening. For each wall and each of its four edges, who it meets there
function* corners(W) {
  const at = new Map(), cell = (x, c) => x + ':' + Math.floor(c / 0.5); W.forEach((w, i) => { w.i = i; const k = cell(w.x, w.c); (at.get(k) || at.set(k, []).get(k)).push(w); }); const P = [0, 0, 0]; let c = 0;
  for (const w of W) { w.meet = [null, null, null, null]; const p = (w.x + 1) % 3, q = (w.x + 2) % 3;
    for (let e = 0; e < 4; e++) { if (++c % 40 === 0) yield; const alongU = e < 2, fix = e === 0 ? w.w0 : e === 1 ? w.w1 : e === 2 ? w.u0 : w.u1, out = e === 0 || e === 2 ? -1 : 1, a0 = alongU ? w.u0 : w.w0, a1 = alongU ? w.u1 : w.w1, n = Math.max(2, Math.min(40, Math.ceil((a1 - a0) / 0.4) + 1)), got = new Set(); const fa = alongU ? q : p, la = alongU ? p : q;
      // (walls square on to this edge, in the plane it ends at; and ones as good as in the same plane, carrying on past it)
      const L = []; for (const [x, v] of [[fa, fix], [w.x, w.c]]) for (const dv of [-0.03, 0.03]) { const l = at.get(cell(x, v + dv)); if (l) for (const o of l) if (o !== w && !L.includes(o) && Math.abs(o.c - v) < 0.03) L.push(o); }
      let all = true; for (let i = 0; all && i < n; i++) { P[la] = a0 + (a1 - a0) * i / (n - 1); let hit = null;
        for (const o of L) { const op = (o.x + 1) % 3, oq = (o.x + 2) % 3; if (o.x === w.x) { if (o.d !== w.d) continue; P[fa] = fix + out * 0.12; P[w.x] = o.c; } else { P[fa] = o.c; P[w.x] = w.c + w.d * 0.12; } if (P[op] > o.u0 - 0.03 && P[op] < o.u1 + 0.03 && P[oq] > o.w0 - 0.03 && P[oq] < o.w1 + 0.03) { hit = o; if (got.has(o)) break; } }
        if (hit) got.add(hit); else all = false; }
      if (all) w.meet[e] = [...got]; } }
}

const N = 128, _s = new THREE.Sphere(), _e = new THREE.Vector3(), vx = new Float64Array(12), vy = new Float64Array(12), vw = new Float64Array(12), ve = new Uint8Array(8), tx = new Float64Array(12), ty = new Float64Array(12), tw = new Float64Array(12), te = new Uint8Array(8), px = new Float64Array(12), py = new Float64Array(12);
const LOTS = /^(loose|mover|door)-batch$/, _box = new THREE.Box3(), NOBODY = [], NONE = new Float32Array(0), _m = new THREE.Matrix4(), eA = new Float64Array(12), eB = new Float64Array(12), eC = new Float64Array(12), P3 = [0, 0, 0];
// how much bigger than it is a thing's box is taken to be. A handle set right into a wall's face, and a panel drawn a touch nearer than it is so
// it doesn't flicker on its door (polygonOffset), can both show at the very edge of the wall they're on. And a shader of its own may move it: a leaf in the wind
const room = (m, own) => own ? 0.15 : m.polygonOffset ? 0.06 : 0.012;
const shown = (o) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
// (told whenever an attribute's really sent to the chip, as well as whoever was being told already)
const onSent = (a, f) => { const was = a.onUploadCallback; a.onUploadCallback = function () { was.call(this); f(); }; };
export class Walls {
  constructor() { this.walls = []; this.srcs = []; this.near = []; this.roofs = []; this.over = []; this.job = null; this.done = false; this.at = new THREE.Vector3(1e9, 0, 0); this.n = 0; this.on = true; this.ready = false; this.hid = 0; this.asked = 0; this.boxes = new WeakMap(); this.sent = new WeakMap(); this.inst = null; this.instN = 0; this.nw = 0.1;
    this.eye = [0, 1].map(() => ({ m: new Float64Array(16), at: [0, 0, 0], far: new Float32Array(N * N), v0: -1, v1: 1, v2: -1, v3: 1 })); this.box = null; }
  *find(scene) {
    const planes = new Map(), list = [], all = [], tiles = [];
    for (const o of scene.children) if (o.isGroup && o.children.length > 40 && !o.children.some(c => c.isSkinnedMesh || c.isBone)) all.push(...o.children); else all.push(o);      // (a house that's all in one group: Tewkes Road)
    for (const o of all) if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.children.length && !o.userData.live && !/batch|wind|food/i.test(o.name) && o.geometry && o.geometry.attributes.position && !Object.keys(o.geometry.morphAttributes).length && plain(o.material)) list.push(o);
    for (const o of list) { if (!shown(o)) continue; const s = { o, m: o.material, g: o.geometry, v: o.geometry.attributes.position.version, e: o.matrixWorld.elements.slice(), ok: true }; yield; yield* faces(o, s, planes); yield* slopes(o, s, tiles); this.srcs.push(s); }
    const out = []; yield* join(planes, out); const used = new Set([...out.flatMap(w => w.srcs), ...tiles.map(r => r.src)]); this.srcs = this.srcs.filter(s => used.has(s)); yield* corners(out); ridges(tiles); this.walls = out; this.roofs = tiles;
    // (the house itself, not its fences: scene.userData.home, [x0, x1, z0, z1], from main.js)
    const H = scene.userData.home, B = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; if (H) for (const w of out) { const p = (w.x + 1) % 3, q = (w.x + 2) % 3, l = [0, 0, 0], h = [0, 0, 0]; l[w.x] = h[w.x] = w.c; l[p] = w.u0; h[p] = w.u1; l[q] = w.w0; h[q] = w.w1;
      w.home = l[0] > H[0] && h[0] < H[1] && l[2] > H[2] && h[2] < H[3] && l[1] > -0.5; if (w.home) for (let a = 0; a < 3; a++) { if (l[a] < B[a]) B[a] = l[a]; if (h[a] > B[a + 3]) B[a + 3] = h[a]; } }
    this.box = B[0] < B[3] ? B : null;
  }
  // a little more of the finding (ms: how long it may take this picture)
  work(scene, ms) { if (this.done) return; const t = performance.now(); if (!this.job) this.job = this.find(scene); while (performance.now() - t < ms) if (this.job.next().done) { this.done = true; this.job = null; break; } }
  // a new picture, from these two eyes ({ at, proj, view } each)
  begin(eyes, near, scene) {
    if (this.on) this.copies(scene);
    this.ready = this.done && this.on && this.walls.length > 0; this.hid = this.asked = 0; if (!this.ready) return; this.nw = Math.max(0.06, near * 1.1);
    for (const s of this.srcs) { const o = s.o, e = o.matrixWorld.elements, f = s.e; s.ok = shown(o) && o.material === s.m && o.geometry === s.g && s.g.attributes.position.version === s.v && s.m.visible && !s.m.transparent && s.m.opacity >= 1 && s.m.depthWrite && e[12] === f[12] && e[13] === f[13] && e[14] === f[14] && e[0] === f[0] && e[10] === f[10] && e[8] === f[8]; }
    const a = eyes[0].at;
    // (the walls that take up most of the view from about here: looked out again as you move. Only which are asked, never what the answer is)
    if (this.at.distanceToSquared(a) > 0.09 || ++this.n > 200) { this.n = 0; this.at.copy(a); const E = [a.x, a.y, a.z]; for (const w of this.walls) { const d = (E[w.x] - w.c) * w.d; if (d < -0.3 || (w.x === 1 && w.d > 0 && w.c < 1.2)) { w.k = 0; continue; }      // (nothing's under the ground floor)
        const p = (w.x + 1) % 3, q = (w.x + 2) % 3, u = E[p], v = E[q], du = Math.max(0, w.u0 - u, u - w.u1), dv = Math.max(0, w.w0 - v, v - w.w1), D = Math.max(0.4, d); const r = D * D + du * du + dv * dv; w.k = Math.min(9, w.u1 - w.u0) * Math.min(9, w.w1 - w.w0) * D / (r * Math.sqrt(r)); }
      const B = this.box; if (B && Math.hypot(Math.max(0, B[0] - a.x, a.x - B[3]), Math.max(0, B[2] - a.z, a.z - B[5])) > 12) for (const w of this.walls) if (w.home) w.k *= 8;      // (well away from the house: its own walls first)
      let top = 0; for (const w of this.walls) if (w.k > top) top = w.k; const least = Math.min(0.01, top * 0.02); this.near = this.walls.filter(w => w.k > least).sort((x, y) => y.k - x.k).slice(0, 48);
      for (const r of this.roofs) { const d = r.n.x * a.x + r.n.y * a.y + r.n.z * a.z - r.c, q = Math.max(4, (r.x - a.x) ** 2 + (r.y - a.y) ** 2 + (r.z - a.z) ** 2); r.k = d < 0.3 ? 0 : r.area * d / (q * Math.sqrt(q)); } this.over = this.roofs.length ? this.roofs.filter(r => r.k > 0.004).sort((x, y) => y.k - x.k).slice(0, 14) : NOBODY; }
    const P = scene.userData.blocks; if (this.massAt !== this.at.x + this.at.z || this.massN !== (P ? P.n : 0)) { this.massAt = this.at.x + this.at.z; this.massN = P ? P.n : 0; this.block(P, a); } const mass = this.behind = P && this.mass.length && shown(P.root) ? this.mass : NOBODY;
    for (let k = 0; k < 2; k++) { const e = this.eye[k], A = eyes[k].proj.elements, B = eyes[k].view.elements; e.at[0] = eyes[k].at.x; e.at[1] = eyes[k].at.y; e.at[2] = eyes[k].at.z;
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) e.m[c * 4 + r] = A[r] * B[c * 4] + A[4 + r] * B[c * 4 + 1] + A[8 + r] * B[c * 4 + 2] + A[12 + r] * B[c * 4 + 3];
      this.closeUp(e); e.far.fill(0); for (const w of this.near) this.lay(w, e); for (const r of this.over) this.slope(r, e); for (const h of mass) if (h.on === P.n && h.row.m && h.row.m.visible) this.mound(h, e); }
  }
  // THE PARK'S OTHER HOMES hide things as well. From across the park there are two or three rows of them between you and Nan's, and everything in her house was drawn behind them. Each counts as a
  // shape a hand's width inside its walls and roof, and only hides what's further off than its furthest corner. Only the ones that are drawn, and only
  // once you're well away from the house (scene.userData.blocks, from park.js: { root, list, n }: n goes up each time it's looked at what's in view, and a home's own `on` is the last time it was). These are the ones worth asking: in the way of the house first, then whatever takes up most of the view
  block(P, a) {
    const B = this.box, L = this.mass = []; if (!P || !B || Math.hypot(Math.max(0, B[0] - a.x, a.x - B[3]), Math.max(0, B[2] - a.z, a.z - B[5])) < 12) return;
    const hx = (B[0] + B[3]) / 2 - a.x, hz = (B[2] + B[5]) / 2 - a.z, D = Math.hypot(hx, hz); for (const h of P.list) { const dx = h.x - a.x, dz = h.z - a.z, d = Math.hypot(dx, dz), on = (dx * hx + dz * hz) / D; h.way = on > 0 && on < D - 12 && Math.abs(dx * hz - dz * hx) / D < h.r + 12 ? 1 + 8 / Math.max(4, d) : d < 120 ? 8 / Math.max(4, d) : 0; if (h.way > 0.08) L.push(h); }
    L.sort((x, y) => y.way - x.way); if (L.length > 20) L.length = 20; }
  // one of them on to one eye's chart: the outline round its corners, all of it as far off as the furthest. (Eight for its walls, down past the ground it's stood on, and four up inside its roof)
  mound(h, e) {
    const m = e.m, c = Math.cos(h.ry), s = Math.sin(h.ry), w2 = h.d.size[0] / 2 - 0.15, d2 = h.d.size[1] / 2 - 0.15; let far = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < 12; i++) { const k = i > 7 ? 3.4 : 0, a = i & 1 ? w2 - k : k - w2, b = i & 2 ? d2 - k : k - d2, x = h.x + a * c + b * s, y = k ? 4.2 : i & 4 ? 2.9 : -0.6, z = h.z - a * s + b * c, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < this.nw) return; if (w > far) far = w; const u = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * N, v = ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 + 0.5) * N; tx[i] = u; ty[i] = v; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    if (x1 <= 0 || y1 <= 0 || x0 >= N || y0 >= N || x1 - x0 < 1 || y1 - y0 < 1) return;
    // (round the outside of them, one corner after the next)
    let at = 0, n = 0; for (let i = 1; i < 12; i++) if (tx[i] < tx[at] || (tx[i] === tx[at] && ty[i] < ty[at])) at = i; const first = at;
    do { px[n] = tx[at]; py[n++] = ty[at]; let to = at === 0 ? 1 : 0; for (let i = 0; i < 12; i++) { if (i === at) continue; const q = (tx[to] - tx[at]) * (ty[i] - ty[at]) - (ty[to] - ty[at]) * (tx[i] - tx[at]); if (q < 0 || (q === 0 && (tx[i] - tx[at]) ** 2 + (ty[i] - ty[at]) ** 2 > (tx[to] - tx[at]) ** 2 + (ty[to] - ty[at]) ** 2)) to = i; } at = to; } while (at !== first && n < 12); if (at !== first || n < 3) return;
    for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0, A = py[i] - py[j], B = px[j] - px[i]; eA[i] = A; eB[i] = B; eC[i] = -(A * px[i] + B * py[i]) + Math.min(A, 0) + Math.min(B, 0); }
    const z = 1 / far, F = e.far, r0 = Math.max(0, Math.floor(y0)), r1 = Math.min(N - 1, Math.ceil(y1) - 1);
    for (let y = r0; y <= r1; y++) { let l = 0, r = N - 1; for (let i = 0; i < n; i++) { const A = eA[i], v = eB[i] * y + eC[i]; if (A > 1e-9) { const t = -v / A; if (t > l) l = t; } else if (A < -1e-9) { const t = v / -A; if (t < r) r = t; } else if (v < 0) { r = -1; break; } }
      if (l > r) continue; l = Math.ceil(l - 1e-9); r = Math.floor(r + 1e-9); for (let x = l, o = y * N + l; x <= r; x++, o++) if (z > F[o]) F[o] = z; }
  }
  // (the house all in front of you, and not filling the view: this eye's chart is made of just where it is. v0..v3: the edges of the view, on that chart)
  // (from across the park, with other homes in the way of it: her gardens and the cars as well, or anything that's half in the garden is off the edge of the chart)
  closeUp(e) {
    e.v0 = e.v2 = -1; e.v1 = e.v3 = 1; const m = e.m, H = this.box; let B = H; if (H && this.behind.length > 1 && this.behind[1].way > 1 && Math.hypot(Math.max(0, H[0] - e.at[0], e.at[0] - H[3]), Math.max(0, H[2] - e.at[2], e.at[2] - H[5])) > 45) { B = this.wide || (this.wide = []); B[0] = H[0] - 7; B[1] = -0.4; B[2] = H[2] - 12; B[3] = H[3] + 7; B[4] = H[4] + 2.2; B[5] = H[5] + 15; } let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; if (!B) return;
    for (let i = 0; i < 8; i++) { const x = B[i & 1 ? 3 : 0], y = B[i & 2 ? 4 : 1], z = B[i & 4 ? 5 : 2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < this.nw) return; const u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    if (x0 < -1) x0 = -1; if (x1 > 1) x1 = 1; if (y0 < -1) y0 = -1; if (y1 > 1) y1 = 1; if (x1 - x0 < 1e-5 || y1 - y0 < 1e-5 || x1 - x0 > 1) return;
    const sx = 2 / (x1 - x0), sy = 2 / (y1 - y0), ox = -(x0 + x1) / 2 * sx, oy = -(y0 + y1) / 2 * sy; for (let c = 0; c < 16; c += 4) { m[c] = m[c] * sx + m[c + 3] * ox; m[c + 1] = m[c + 1] * sy + m[c + 3] * oy; }
    e.v0 = ox - sx; e.v1 = ox + sx; e.v2 = oy - sy; e.v3 = oy + sy;
  }
  faces(w, e) { if ((e.at[w.x] - w.c) * w.d < 0.01) return false; for (const s of w.srcs) if (!s.ok) return false; return true; }
  // one wall on to one eye's chart: each square it covers all of gets how far away it is there (1 / distance, the furthest in that square)
  lay(w, e) {
    if (!this.faces(w, e)) return; const m = e.m, x = w.x, p = (x + 1) % 3, q = (x + 2) % 3, nw = this.nw; let inn = 0;
    P3[x] = w.c; for (let i = 0; i < 4; i++) { P3[p] = i === 1 || i === 2 ? w.u1 : w.u0; P3[q] = i > 1 ? w.w1 : w.w0; vx[i] = m[0] * P3[0] + m[4] * P3[1] + m[8] * P3[2] + m[12]; vy[i] = m[1] * P3[0] + m[5] * P3[1] + m[9] * P3[2] + m[13]; vw[i] = m[3] * P3[0] + m[7] * P3[1] + m[11] * P3[2] + m[15]; if (vw[i] >= nw) inn++; }
    if (!inn) return;
    // (edges, in order round it: w0, u1, w1, u0. Is each up against another wall whose face you can see?)
    for (let i = 0; i < 4; i++) { const M = w.meet[i === 0 ? 0 : i === 1 ? 3 : i === 2 ? 1 : 2]; let shut = !!M; if (M) for (const o of M) if (!this.faces(o, e)) { shut = false; break; } ve[i] = shut ? 1 : 0; }
    this.fill(e, 4, inn);
  }
  // one slope of a roof, the same way
  above(r, e) { return r.n.x * e.at[0] + r.n.y * e.at[1] + r.n.z * e.at[2] - r.c > 0.01 && r.src.ok && r.src.o.geometry === r.g && r.g.attributes.position.version === r.v; }
  slope(r, e) {
    if (!this.above(r, e)) return; const m = e.m, L = r.p, c = L.length; let inn = 0;
    for (let i = 0; i < c; i++) { const q = L[i]; vx[i] = m[0] * q.x + m[4] * q.y + m[8] * q.z + m[12]; vy[i] = m[1] * q.x + m[5] * q.y + m[9] * q.z + m[13]; vw[i] = m[3] * q.x + m[7] * q.y + m[11] * q.z + m[15]; if (vw[i] >= this.nw) inn++; const o = r.meet[i]; ve[i] = o && this.above(o, e) ? 1 : 0; }
    if (inn) this.fill(e, c, inn);
  }
  // (the c corners of it are in vx, vy, vw, inn of them in front of you, and ve says which edges have nothing to see past them)
  fill(e, c, inn) {
    const nw = this.nw; let X = vx, Y = vy, W = vw, F = ve, n = c;
    if (inn < c) { n = 0; for (let i = 0; i < c; i++) { const j = i + 1 < c ? i + 1 : 0, a = vw[i] >= nw, b = vw[j] >= nw; if (a) { tx[n] = vx[i]; ty[n] = vy[i]; tw[n] = vw[i]; te[n++] = ve[i]; } if (a !== b) { const t = (nw - vw[i]) / (vw[j] - vw[i]); tx[n] = vx[i] + (vx[j] - vx[i]) * t; ty[n] = vy[i] + (vy[j] - vy[i]) * t; tw[n] = nw; te[n++] = a ? 0 : ve[i]; } } X = tx; Y = ty; W = tw; F = te; }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { const a = px[i] = (X[i] / W[i] * 0.5 + 0.5) * N, b = py[i] = (Y[i] / W[i] * 0.5 + 0.5) * N; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    if (x1 <= 0 || y1 <= 0 || x0 >= N || y0 >= N || x1 - x0 < 1 || y1 - y0 < 1) return;
    let A2 = 0; for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0; A2 += px[i] * py[j] - px[j] * py[i]; } if (Math.abs(A2) < 4) return; const sg = A2 > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0, A = (py[i] - py[j]) * sg, B = (px[j] - px[i]) * sg; eA[i] = A; eB[i] = B; eC[i] = -(A * px[i] + B * py[i]) + (F[i] ? Math.max(A, 0) + Math.max(B, 0) : Math.min(A, 0) + Math.min(B, 0)); }
    // (1 / distance goes evenly across the chart)
    let i1 = 1, i2 = 2, D = 0; for (let i = 1; i + 1 < n; i++) { const d = (px[i] - px[0]) * (py[i + 1] - py[0]) - (px[i + 1] - px[0]) * (py[i] - py[0]); if (Math.abs(d) > Math.abs(D)) { D = d; i1 = i; i2 = i + 1; } } if (Math.abs(D) < 1) return;
    const z0 = 1 / W[0], z1 = 1 / W[i1] - z0, z2 = 1 / W[i2] - z0, gx = (z1 * (py[i2] - py[0]) - z2 * (py[i1] - py[0])) / D, gy = (z2 * (px[i1] - px[0]) - z1 * (px[i2] - px[0])) / D, z = z0 - gx * px[0] - gy * py[0] + Math.min(gx, 0) + Math.min(gy, 0);
    const far = e.far, r0 = Math.max(0, Math.floor(y0)), r1 = Math.min(N - 1, Math.ceil(y1) - 1);
    for (let y = r0; y <= r1; y++) { let l = 0, r = N - 1; for (let i = 0; i < n; i++) { const A = eA[i], v = eB[i] * y + eC[i]; if (A > 1e-9) { const t = -v / A; if (t > l) l = t; } else if (A < -1e-9) { const t = v / -A; if (t < r) r = t; } else if (v < 0) { r = -1; break; } }
      if (l > r) continue; l = Math.ceil(l - 1e-9); r = Math.floor(r + 1e-9); let o = y * N + l, v = z + gy * y + gx * l; for (let x = l; x <= r; x++, o++, v += gx) if (v > far[o]) far[o] = v; }
  }
  // is this box wholly behind walls, from both eyes?
  hidesBox(b) {
    const a = b.min, c = b.max, nw = this.nw;
    for (let k = 0; k < 2; k++) { const E = this.eye[k], m = E.m, far = E.far; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, near = 0, infront = 0;
      for (let i = 0; i < 8; i++) { const x = i & 1 ? c.x : a.x, y = i & 2 ? c.y : a.y, z = i & 4 ? c.z : a.z, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < nw) continue; infront++; const iw = 1 / w, u = (m[0] * x + m[4] * y + m[8] * z + m[12]) * iw, v = (m[1] * x + m[5] * y + m[9] * z + m[13]) * iw; if (iw > near) near = iw; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
      if (!infront) continue; if (infront < 8) return false;
      if (x1 < E.v0 || y1 < E.v2 || x0 > E.v1 || y0 > E.v3) continue;      // (not in this eye's view at all)
      if (x0 < E.v0) x0 = E.v0; if (x1 > E.v1) x1 = E.v1; if (y0 < E.v2) y0 = E.v2; if (y1 > E.v3) y1 = E.v3; if (x0 < -1.0001 || x1 > 1.0001 || y0 < -1.0001 || y1 > 1.0001) return false;      // (some of it's in view past the edge of the chart, where there's no wall to be behind)
      const l = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * N - 0.01)), r = Math.min(N - 1, Math.floor((x1 * 0.5 + 0.5) * N + 0.01)), t = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * N - 0.01)), d = Math.min(N - 1, Math.floor((y1 * 0.5 + 0.5) * N + 0.01)); near *= 1.0005;
      for (let y = t; y <= d; y++) for (let o = y * N + l, z = y * N + r; o <= z; o++) if (far[o] < near) return false; }
    return true;
  }
  // THE SAME THING LOTS OF TIMES IN ONE DRAW (plates, sweets, baubles, balloons). Most say they've moved every picture when they haven't, and
  // were sent to the chip again each time: they're compared with what was last sent first. And each copy has its own box, so the lot's left
  // out if every one of them's behind a wall or out of view (they were drawn wherever you looked).
  // (what's on the chip is whatever was sent last, and that isn't always from here: a picture drawn the ordinary way in between (a phone's
  //  camera, the game on a screen before you put the headset on) sends its own. So it's noted each time anything's really sent, by whoever.
  //  Going by our own count alone, the next moves were taken for old news and never sent: food you threw stayed hanging in the air)
  copies(scene) {
    if (!this.inst || ++this.instN > 90) { this.instN = 0; const L = this.inst = []; scene.traverse(o => { if (o.isInstancedMesh) L.push(o); }); }
    for (const o of this.inst) { const a = o.instanceMatrix, n = o.count * 16; let r = this.sent.get(o); if (!r) { this.sent.set(o, r = { v: a.version, at: a.version, d: a.array.slice(0, Math.min(n, 4096)), n, boxes: null, c: null, cv: 0, cat: 0 }); onSent(a, () => { r.at = a.version; if (a.version !== r.v) r.n = -1; }); continue; }
      if (r.v !== a.version || r.n !== n) { const A = a.array, d = r.d; let same = r.n === n && n <= d.length; for (let i = 0; same && i < n; i++) if (A[i] !== d[i]) same = false;
        if (same) a.version = r.at; else { r.v = a.version; r.n = n; r.boxes = null; if (n <= 4096) { if (d.length < n) r.d = A.slice(0, n); else for (let i = 0; i < n; i++) d[i] = A[i]; } else r.d = NONE; } }
      const c = o.instanceColor; if (c) { const m = o.count * c.itemSize; if (!r.c || r.cn !== m) { r.c = m <= 1024 ? c.array.slice(0, m) : NONE; if (r.of !== c) { r.of = c; r.cat = c.version; onSent(c, () => { r.cat = c.version; if (c.version !== r.cv) r.cn = -1; }); } r.cn = m; r.cv = c.version; } else if (c.version !== r.cv) { const A = c.array, d = r.c; let same = m <= d.length; for (let i = 0; same && i < m; i++) if (A[i] !== d[i]) same = false; if (same) c.version = r.cat; else { r.cv = c.version; for (let i = 0; i < m && i < d.length; i++) d[i] = A[i]; } } } }
  }
  hidesCopies(o, own) {
    const n = o.count, r = this.sent.get(o); if (!n) return true; if (!r || n > 64 || !(o.instanceMatrix.array)) return false; const e = o.matrixWorld.elements;
    if (!r.boxes || r.g !== o.geometry || r.e12 !== e[12] || r.e13 !== e[13] || r.e14 !== e[14] || r.e0 !== e[0] || r.e8 !== e[8] || r.e5 !== e[5]) { const g = o.geometry; if (!g.boundingBox) { if (!g.attributes.position.array) return false; g.computeBoundingBox(); }
      r.g = g; r.e12 = e[12]; r.e13 = e[13]; r.e14 = e[14]; r.e0 = e[0]; r.e8 = e[8]; r.e5 = e[5]; const B = r.boxes = []; for (let i = 0; i < n; i++) { o.getMatrixAt(i, _m); if (Math.abs(_m.determinant()) < 1e-15) continue; _m.premultiply(o.matrixWorld); const b = new THREE.Box3().copy(g.boundingBox).applyMatrix4(_m); b.expandByScalar(room(o.material, own)); B.push(b); } }
    for (const b of r.boxes) if (!this.hidesBox(b)) return false; return true;
  }
  // is this thing behind a wall, or out of sight altogether? (anything it can't be sure of: no)
  hides(o, m) {
    if (!this.ready || !m.depthTest || o.userData.withEye) return false;
    let r = this.boxes.get(o); if (!r) { this.boxes.set(o, r = { b: new THREE.Box3(), e: new Float64Array(16).fill(NaN), g: null, v: -1, v0: -1, odd: o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender }); return false; }      // (the first time it's drawn whatever: so everything it needs is on the chip before it's ever in sight)
    this.asked++; const h = this.look(o, m, r); if (h) this.hid++; return h;
  }
  // (all the loose things in the house are a drawing or two, and so are its doors: gone altogether when you're across the park and every one of them's behind somebody's home. Their boxes are only put together again when one's moved)
  hidesLot(o, r) {
    const t = o._matricesTexture, I = o._instanceInfo; if (!t || !I || I.length > 900) return false; const e = o.matrixWorld.elements; let same = r.g === o.geometry && r.v === t.version && r.n === I.length; for (let i = 0; same && i < 16; i++) if (r.e[i] !== e[i]) same = false;
    if (!same) { r.g = o.geometry; r.v = t.version; r.n = I.length; for (let i = 0; i < 16; i++) r.e[i] = e[i]; r.b.makeEmpty(); for (let i = 0; i < I.length; i++) { if (I[i].active === false) continue; o.getMatrixAt(i, _m); if (Math.abs(_m.determinant()) < 1e-15) continue; const b = o.getBoundingBoxAt(I[i].geometryIndex, _box); if (b) r.b.union(b.applyMatrix4(_m)); } if (!r.b.isEmpty()) r.b.applyMatrix4(o.matrixWorld).expandByScalar(0.15); }
    return !r.b.isEmpty() && this.hidesBox(r.b);
  }
  // (and from up above the roof, each of them on its own: three.js has just listed which of its bits are in view, and the ones under the tiles are taken off that list)
  thin(o, r) {
    const t = o._matricesTexture, I = o._instanceInfo; if (!t || !I || I.length > 900 || !(o.perObjectFrustumCulled || o.sortObjects)) return false; const e = o.matrixWorld.elements, L = r.each || (r.each = []); let same = r.ev === t.version && r.eg === o.geometry; for (let i = 0; same && i < 16; i++) if (r.ee[i] !== e[i]) same = false;
    if (!same) { L.length = 0; r.ev = t.version; r.eg = o.geometry; r.ee = e.slice(); }
    const n = o._multiDrawCount, S = o._multiDrawStarts, C = o._multiDrawCounts, A = o._indirectTexture.image.data; let k = 0;
    for (let i = 0; i < n; i++) { const j = A[i], g = I[j].geometryIndex; let q = L[j]; if (!q || q.g !== g) { q = L[j] = { g, b: new THREE.Box3() }; const b = o.getBoundingBoxAt(g, _box); if (b) { o.getMatrixAt(j, _m); q.b.copy(b).applyMatrix4(_m.premultiply(o.matrixWorld)).expandByScalar(0.06); } }
      if (!q.b.isEmpty() && this.hidesBox(q.b)) continue; S[k] = S[i]; C[k] = C[i]; A[k++] = j; }
    o._multiDrawCount = k; return k === 0;
  }
  look(o, m, r) {
    if (o.isBatchedMesh) return o._multiDrawCount === 0 || LOTS.test(o.name) && (this.behind.length > 0 && this.hidesLot(o, r) || this.over.length > 0 && this.thin(o, r));      // (it's just looked at which of its own bits are in view, and none are)
    if (o.isSkinnedMesh) { const w = o.matrixWorld.elements; if (w[12] || w[14]) return false;      // (drawn somewhere other than where they stand: dream/riders.js)
      const b = o.boundingSphere && o.boundingSphere.box; return !!b && o.frustumCulled && !b.isEmpty() && this.hidesBox(b); }
    const own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'); if (m.isShaderMaterial || (own && !o.frustumCulled)) return false;      // (its own shader could put it anywhere)
    if (o.isInstancedMesh) return this.hidesCopies(o, own);
    if (!o.frustumCulled && !o.isSprite && (r.odd || !o.isMesh)) return false;
    const g = o.geometry, e = o.matrixWorld.elements, P = g.attributes.position, v = P ? P.version : 0; let same = r.g === g && r.v === v; for (let i = 0; same && i < 16; i++) if (r.e[i] !== e[i]) same = false;
    if (!same) { if (r.g !== g) { r.g = g; r.v0 = v; } r.v = v; for (let i = 0; i < 16; i++) r.e[i] = e[i];
      if (o.isSprite) { _e.setFromMatrixPosition(o.matrixWorld); const k = 0.75 * o.matrixWorld.getMaxScaleOnAxis() * (1 + 2 * Math.hypot(o.center.x - 0.5, o.center.y - 0.5)); r.b.min.copy(_e).addScalar(-k); r.b.max.copy(_e).addScalar(k); }
      else if (!o.isMesh || g.morphAttributes.position || v !== r.v0 || P.isInterleavedBufferAttribute && !P.data.array) r.b.makeEmpty();      // (a shape that's being changed as it goes along: never)
      else if (g.boundingBox || (P.array && P.count < 6000)) { if (!g.boundingBox) g.computeBoundingBox(); r.b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); }
      else if (g.boundingSphere && o.frustumCulled) _s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld).getBoundingBox(r.b); else r.b.makeEmpty();
      if (!r.b.isEmpty()) r.b.expandByScalar(room(m, own)); }
    return !r.b.isEmpty() && this.hidesBox(r.b);
  }
  stats() { return { walls: this.walls.length, near: this.near.length, roofs: this.roofs.length, over: this.over.length, from: this.srcs.length, asked: this.asked, hid: this.hid, ready: this.ready }; }
}
