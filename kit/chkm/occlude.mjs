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
import * as THREE from './three.mjs';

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
  for (let t = 0, c = 0; t + 5 < n; t += 3) { if (++c % 400 === 0) yield;
    tri(t, 0); const x = flat(0); if (x < 0) continue; const A = turn(0, x); if (Math.abs(A) < 0.12) continue;
    tri(t + 3, 9); if (flat(9) !== x || Math.abs(v[x] - v[9 + x]) > 1e-4) continue; const B = turn(9, x); if (A * B <= 0) continue;
    const p = (x + 1) % 3, q = (x + 2) % 3; let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity; for (let k = 0; k < 6; k++) { const u = v[k * 3 + p], w = v[k * 3 + q]; if (u < u0) u0 = u; if (u > u1) u1 = u; if (w < w0) w0 = w; if (w > w1) w1 = w; }
    const area = (u1 - u0) * (w1 - w0); if (Math.abs(Math.abs(A) + Math.abs(B) - area) > area * 2e-3 || Math.abs(Math.abs(A) - Math.abs(B)) > area * 2e-3) continue;      // (two halves of one rectangle)
    let s = Math.sign(A); if (flip !== back) s = -s; t += 3;
    for (const d of both ? [1, -1] : [s]) { const k = x + (d > 0 ? '+' : '-') + Math.round(v[x] / 0.01); (planes.get(k) || planes.set(k, []).get(k)).push({ x, d, c: v[x], u0, u1, w0, w1, src }); } }
}
// faces side by side in one plane are one wall: every biggest rectangle there is in what they cover between them
function* join(planes, out) {
  const keys = [...planes.keys()];
  for (const k of keys) { yield; const m = /^(\d)([+-])(-?\d+)$/.exec(k), nb = planes.get(m[1] + m[2] + (+m[3] + 1)), all = planes.get(k).concat(nb || []); all.sort((a, b) => a.c - b.c);
    for (let i = 0; i < all.length;) { yield; let j = i + 1; while (j < all.length && all[j].c - all[i].c <= GAP) j++; const L = all.slice(i, j); i = j; if (nb && L.every(f => nb.includes(f))) continue;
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
    for (let e = 0; e < 4; e++) { if (++c % 6 === 0) yield; const alongU = e < 2, fix = e === 0 ? w.w0 : e === 1 ? w.w1 : e === 2 ? w.u0 : w.u1, out = e === 0 || e === 2 ? -1 : 1, a0 = alongU ? w.u0 : w.w0, a1 = alongU ? w.u1 : w.w1, n = Math.max(2, Math.min(40, Math.ceil((a1 - a0) / 0.4) + 1)), got = new Set(); const fa = alongU ? q : p, la = alongU ? p : q;
      // (walls square on to this edge, in the plane it ends at; and ones as good as in the same plane, carrying on past it)
      const L = []; for (const [x, v] of [[fa, fix], [w.x, w.c]]) for (const dv of [-0.03, 0.03]) { const l = at.get(cell(x, v + dv)); if (l) for (const o of l) if (o !== w && !L.includes(o) && Math.abs(o.c - v) < 0.03) L.push(o); }
      let all = true; for (let i = 0; all && i < n; i++) { P[la] = a0 + (a1 - a0) * i / (n - 1); let hit = null;
        for (const o of L) { const op = (o.x + 1) % 3, oq = (o.x + 2) % 3; if (o.x === w.x) { if (o.d !== w.d) continue; P[fa] = fix + out * 0.12; P[w.x] = o.c; } else { P[fa] = o.c; P[w.x] = w.c + w.d * 0.12; } if (P[op] > o.u0 - 0.03 && P[op] < o.u1 + 0.03 && P[oq] > o.w0 - 0.03 && P[oq] < o.w1 + 0.03) { hit = o; if (got.has(o)) break; } }
        if (hit) got.add(hit); else all = false; }
      if (all) w.meet[e] = [...got]; } }
}

const N = 128, EDGE = 1 - 2 / N, _s = new THREE.Sphere(), _e = new THREE.Vector3(), vx = new Float64Array(12), vy = new Float64Array(12), vw = new Float64Array(12), ve = new Uint8Array(8), tx = new Float64Array(12), ty = new Float64Array(12), tw = new Float64Array(12), te = new Uint8Array(8), px = new Float64Array(12), py = new Float64Array(12);
const LOTS = /^(loose|mover|door)-batch$/, WORTH = 12, ROWS = 160, _box = new THREE.Box3(), NOBODY = [], NONE = new Float32Array(0), _m = new THREE.Matrix4(), eA = new Float64Array(12), eB = new Float64Array(12), eC = new Float64Array(12), P3 = [0, 0, 0];
// how much bigger than it is a thing's box is taken to be. A handle set right into a wall's face, and a panel drawn a touch nearer than it is so
// it doesn't flicker on its door (polygonOffset), can both show at the very edge of the wall they're on. And a shader of its own may move it: a leaf in the wind
const room = (m, own) => own ? 0.15 : m.polygonOffset ? 0.06 : 0.012;
// put away: shrunk to nothing. (Not simply one with no volume: ice.js keeps which shape a flat piece is where its height would go, so all of it came out as nothing, and none was ever drawn in the headset)
const away = (e) => Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[4]) + Math.abs(e[5]) + Math.abs(e[6]) + Math.abs(e[8]) + Math.abs(e[9]) + Math.abs(e[10]) < 3e-5;
const shown = (o) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
// (told whenever an attribute's really sent to the chip, as well as whoever was being told already)
const onSent = (a, f) => { const was = a.onUploadCallback; a.onUploadCallback = function () { was.call(this); f(); }; };
// (two lists of numbers, the same as far as n? And one written over the other)
function alike(A, d, n) { for (let i = 0; i < n; i++) if (A[i] !== d[i]) return false; return true; }
function over(A, d, n) { for (let i = 0; i < n; i++) d[i] = A[i]; }
let ticks = 0, turns = 0, ways = 0;      // (ticks: one more each picture, whoever's. turns: so they don't all ask in the same picture)
// what's kept about each thing that's drawn, all in a row: a few hundred are asked about every picture, and going to a different corner of the memory for each took longer than the asking.
// M: what hid it last (two each: yours, and the phone in your hand's). H: and how far you'd have to go before that could be any different (slack). F: its box. E: where it was when its box was worked out. few: how seldom it's asked again while it's in sight. much: how much is saved by leaving it out (a drawing, and its triangles). A thing's number is its own (hideNo), and the rest of it is in its behindBox
class Notes {
  constructor() { this.n = 0; this.room(2048); }
  room(n) { const M = new Int16Array(n * 2).fill(-2), F = new Float64Array(n * 6), E = new Float64Array(n * 16).fill(NaN), few = new Uint8Array(n), much = new Float32Array(n), H = new Float64Array(n * 2); if (this.M) { much.set(this.much); M.set(this.M); H.set(this.H); F.set(this.F); E.set(this.E); few.set(this.few); } this.M = M; this.H = H; this.F = F; this.E = E; this.few = few; this.much = much; }
  add(o) { const no = this.n++; if (no * 2 >= this.M.length) this.room(no * 2); const g = o.geometry, P = g.attributes.position, t = (g.index ? g.index.count : P ? P.count : 0) / 3 * (o.isInstancedMesh ? o.count : 1); this.few[no] = t > 6000 ? 1 : t > 1200 ? 3 : 7; this.much[no] = 1 + t / 3000; o.hideNo = no; o.behindBox = { no, b: new THREE.Box3(), none: true, kind: o.isBatchedMesh ? 0 : o.isSkinnedMesh ? 1 : o.isInstancedMesh ? 2 : 3, sprite: !!o.isSprite, mesh: !!o.isMesh, m: null, mv: 0, own: false, free: false, g: null, v: -1, v0: -1, n: 0, e: o.isBatchedMesh ? new Float64Array(16).fill(NaN) : null, odd: o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender }; }
}
export class Walls {
  constructor() { this.walls = []; this.srcs = []; this.near = []; this.job = null; this.done = false; this.at = new THREE.Vector3(1e9, 0, 0); this.n = 0; this.on = true; this.ready = false; this.hid = 0; this.asked = 0; this.S = new Notes(); this.slot = 0; this.boxes = { delete: (o) => { o.hideNo = undefined; } }; this.sent = new WeakMap(); this.inst = null; this.instN = 0; this.nw = 0.1; this.close = 0.1; this.ring = false; this.flat = new Float64Array(6); this.laid = false; this.deep = true; this.much = 1; this.tick = this.turn = this.charts = this.more = this.used = this.found = this.nOnes = 0; this.step = 1; this.eyes = 2; this.last = this.had = this.park = this.fine = null; this.way = 0;
    this.eye = [0, 1].map(() => ({ m: new Float64Array(16), at: [0, 0, 0], far: new Float32Array(N * N), v0: -1, v1: 1, v2: -1, v3: 1 })); this.box = null; }
  *find(scene) {
    const planes = new Map(), list = [], all = [];
    for (const o of scene.children) if (o.isGroup && o.children.length > 40 && !o.children.some(c => c.isSkinnedMesh || c.isBone)) all.push(...o.children); else all.push(o);      // (a house that's all in one group: Tewkes Road)
    for (const o of all) if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.children.length && !o.userData.live && !/batch|wind|food/i.test(o.name) && o.geometry && o.geometry.attributes.position && !Object.keys(o.geometry.morphAttributes).length && plain(o.material)) list.push(o);
    for (const o of list) { if (!shown(o)) continue; const s = { o, m: o.material, g: o.geometry, v: o.geometry.attributes.position.version, e: o.matrixWorld.elements.slice(), ok: true }; yield; yield* faces(o, s, planes); this.srcs.push(s); }
    const out = []; yield* join(planes, out); const used = new Set(out.flatMap(w => w.srcs)); this.srcs = this.srcs.filter(s => used.has(s)); yield* corners(out); this.walls = out;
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
    this.ready = this.done && this.on && this.walls.length > 0; this.hid = this.asked = 0; if (!this.ready) return; this.nw = Math.max(0.06, near * 1.1); this.close = near * 0.99;
    const a = eyes[0].at;
    // (the walls that take up most of the view from about here: looked out again as you move. Only which are asked, never what the answer is)
    if (this.at.distanceToSquared(a) > 0.09 || ++this.n > 200) { this.n = 0; this.at.copy(a); const E = [a.x, a.y, a.z]; for (let _i2 = 0, _n2 = this.walls; _i2 < _n2.length; _i2++) { const w = _n2[_i2]; const d = (E[w.x] - w.c) * w.d; if (d < -0.3 || (w.x === 1 && w.d > 0 && w.c < 1.2)) { w.k = 0; continue; }      // (nothing's under the ground floor)
        const p = (w.x + 1) % 3, q = (w.x + 2) % 3, u = E[p], v = E[q], du = Math.max(0, w.u0 - u, u - w.u1), dv = Math.max(0, w.w0 - v, v - w.w1), D = Math.max(0.4, d); const r = D * D + du * du + dv * dv; w.k = Math.min(9, w.u1 - w.u0) * Math.min(9, w.w1 - w.w0) * D / (r * Math.sqrt(r)); }
      const B = this.box; if (B && Math.hypot(Math.max(0, B[0] - a.x, a.x - B[3]), Math.max(0, B[2] - a.z, a.z - B[5])) > 12) for (const w of this.walls) if (w.home) w.k *= 8;      // (well away from the house: its own walls first)
      let top = 0; for (const w of this.walls) if (w.k > top) top = w.k; const least = Math.min(0.01, top * 0.02); this.near = this.walls.filter(w => w.k > least).sort((x, y) => y.k - x.k).slice(0, 48); }
    const P = scene.userData.blocks; if (this.massAt !== this.at.x + this.at.z || this.massN !== (P ? P.n : 0)) { this.massAt = this.at.x + this.at.z; this.massN = P ? P.n : 0; this.block(P, a); } this.behind = P && this.mass.length && shown(P.root) ? this.mass : NOBODY;
    const eyed = this.eyes = eyes[0] === eyes[1] ? 1 : 2; for (let k = 0; k < eyed; k++) { const e = this.eye[k], A = eyes[k].proj.elements, B = eyes[k].view.elements; e.at[0] = eyes[k].at.x; e.at[1] = eyes[k].at.y; e.at[2] = eyes[k].at.z;
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) e.m[c * 4 + r] = A[r] * B[c * 4] + A[4 + r] * B[c * 4 + 1] + A[8 + r] * B[c * 4 + 2] + A[12 + r] * B[c * 4 + 3];
      this.closeUp(e); this.sides(e); }
    if (Object.hasOwn(this, 'pace')) this.pace[this.slot][5] = this.more; this.slot = this.mine ? 1 : 0; this.laid = false; this.used = 0; if (!Object.hasOwn(this, 'rows')) { this.rows = new Float64Array(ROWS * 16); this.axes = new Uint8Array(ROWS * 4); this.ones = new Uint8Array(64); } this.park = P; this.tick = ++ticks; this.beat(eyes[0].at); this.dig(eyes[0].at); this.charts = 0; let far = this.moved(eyes, eyed); if (this.had !== this.walls) { this.had = this.walls; this.last = null; this.fine = new Int32Array(this.walls.length); far = Infinity; for (let i = 0; i < this.walls.length; i++) this.walls[i].no = i; } if (far < 1000) this.way += far; else this.way = Math.max(ways, this.way) + 1e5; if (this.way > ways) ways = this.way;      // (a wall that's come down, or gone back up: they're numbered again. What anything remembers is only ever where to look first)
  }
  // WHAT WAS IN SIGHT IS ASKED AGAIN BY THE CLOCK AND BY HOW FAR YOU'VE GONE, not by the picture: a phone that only manages twenty pictures a second was left drawing things that had gone behind a wall for far longer than
  // a headset was. There's a beat every fourteen thousandths of a second (a headset's picture), or for every centimetre you go if that's more: the biggest things are asked every two beats, the smallest every eight. (Turning
  // makes no difference to what's behind a wall. Anything that comes round into view is asked there and then)      step: how many beats since the last picture. The phone in your hand keeps its own
  beat(p) { if (!Object.hasOwn(this, 'pace')) this.pace = [new Float64Array(14).fill(NaN), new Float64Array(14).fill(NaN)]; const Q = this.pace[this.slot], t = performance.now(), n = Math.max((t - Q[0]) / 13.9, Math.sqrt((p.x - Q[1]) ** 2 + (p.y - Q[2]) ** 2 + (p.z - Q[3]) ** 2) * 100), was = Math.floor(Q[4]), now = (Q[4] === Q[4] ? Q[4] : 0) + (n < 8 ? n : 8); Q[0] = t; Q[1] = p.x; Q[2] = p.y; Q[3] = p.z; Q[4] = now % 4096; this.turn = Math.floor(now); this.step = was === was ? this.turn - was : 8; }
  due(n, few) { return few === 0 || ((n + this.turn) & few) < this.step; }
  // (how far either eye's gone since the picture before)
  moved(eyes, n) { if (!Object.hasOwn(this, 'was')) this.was = new Float64Array(6).fill(NaN); const O = this.was; let far = 0; for (let k = 0; k < 2; k++) { const p = eyes[k < n ? k : 0].at, i = k * 3, d = Math.sqrt((p.x - O[i]) ** 2 + (p.y - O[i + 1]) ** 2 + (p.z - O[i + 2]) ** 2); if (!(d <= far)) far = d; O[i] = p.x; O[i + 1] = p.y; O[i + 2] = p.z; } return far === far ? far * 1.0001 : Infinity; }
  // THE PARK'S OTHER HOMES hide things as well. From across the park there are two or three rows of them between you and Nan's, and everything in her house was drawn behind them. Each counts as a
  // shape a hand's width inside its walls and roof, and only hides what's further off than its furthest corner. Only the ones that are drawn, and only
  // once you're well away from the house (scene.userData.blocks, from park.js: { root, list, n }: n goes up each time it's looked at what's in view, and a home's own `on` is the last time it was). These are the ones worth asking: in the way of the house first, then whatever takes up most of the view
  block(P, a) {
    const B = this.box, L = this.mass = []; if (!P || !B || Math.hypot(Math.max(0, B[0] - a.x, a.x - B[3]), Math.max(0, B[2] - a.z, a.z - B[5])) < 12) return;
    const hx = (B[0] + B[3]) / 2 - a.x, hz = (B[2] + B[5]) / 2 - a.z, D = Math.hypot(hx, hz); for (let _i3 = 0, _n3 = P.list; _i3 < _n3.length; _i3++) { const h = _n3[_i3]; const dx = h.x - a.x, dz = h.z - a.z, d = Math.hypot(dx, dz), on = (dx * hx + dz * hz) / D; h.way = on > 0 && on < D - 12 && Math.abs(dx * hz - dz * hx) / D < h.r + 12 ? 1 + 8 / Math.max(4, d) : d < 120 ? 8 / Math.max(4, d) : 0; if (h.way > 0.08) L.push(h); }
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
  // (the chart's a square wider than the view all the way round, so what's right at the edge of the view has something past it to go by as well: hidesBox)
  closeUp(e) {
    const m = e.m; for (let c = 0; c < 16; c += 4) { m[c] *= EDGE; m[c + 1] *= EDGE; } e.v0 = e.v2 = -EDGE; e.v1 = e.v3 = EDGE; const H = this.box; let B = H; if (H && this.behind.length > 1 && this.behind[1].way > 1 && Math.hypot(Math.max(0, H[0] - e.at[0], e.at[0] - H[3]), Math.max(0, H[2] - e.at[2], e.at[2] - H[5])) > 45) { B = this.wide || (this.wide = []); B[0] = H[0] - 7; B[1] = -0.4; B[2] = H[2] - 12; B[3] = H[3] + 7; B[4] = H[4] + 2.2; B[5] = H[5] + 15; } let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; if (!B) return;
    for (let i = 0; i < 8; i++) { const x = B[i & 1 ? 3 : 0], y = B[i & 2 ? 4 : 1], z = B[i & 4 ? 5 : 2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < this.nw) return; const u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    if (x0 < -1) x0 = -1; if (x1 > 1) x1 = 1; if (y0 < -1) y0 = -1; if (y1 > 1) y1 = 1; if (x1 - x0 < 1e-5 || y1 - y0 < 1e-5 || x1 - x0 > 1) return;
    const sx = 2 * EDGE / (x1 - x0), sy = 2 * EDGE / (y1 - y0), ox = -(x0 + x1) / 2 * sx, oy = -(y0 + y1) / 2 * sy; for (let c = 0; c < 16; c += 4) { m[c] = m[c] * sx + m[c + 3] * ox; m[c + 1] = m[c + 1] * sy + m[c + 3] * oy; }
    e.v0 = ox - sx * EDGE; e.v1 = ox + sx * EDGE; e.v2 = oy - sy * EDGE; e.v3 = oy + sy * EDGE;
  }
  faces(w, e) { if ((e.at[w.x] - w.c) * w.d < 0.01) return false; const L = w.srcs; for (let i = 0; i < L.length; i++) { const s = L[i]; if (!(s.t === this.tick ? s.ok : this.sure(s))) return false; } return true; }
  // (what a wall's made of: in sight, and just as it was when it was found? Looked at once a picture, and only the ones that are asked about)
  sure(s) { s.t = this.tick; const o = s.o, e = o.matrixWorld.elements, f = s.e; return s.ok = shown(o) && o.material === s.m && o.geometry === s.g && s.g.attributes.position.version === s.v && s.m.visible && !s.m.transparent && s.m.opacity >= 1 && s.m.depthWrite && e[12] === f[12] && e[13] === f[13] && e[14] === f[14] && e[0] === f[0] && e[10] === f[10] && e[8] === f[8]; }
  // one wall on to one eye's chart: each square it covers all of gets how far away it is there (1 / distance, the furthest in that square)
  lay(w, e) {
    if (!this.faces(w, e)) return; const m = e.m, x = w.x, p = (x + 1) % 3, q = (x + 2) % 3, nw = this.nw; let n = 0, inn = 0;
    P3[x] = w.c; for (let i = 0; i < 4; i++) { P3[p] = i === 1 || i === 2 ? w.u1 : w.u0; P3[q] = i > 1 ? w.w1 : w.w0; vx[i] = m[0] * P3[0] + m[4] * P3[1] + m[8] * P3[2] + m[12]; vy[i] = m[1] * P3[0] + m[5] * P3[1] + m[9] * P3[2] + m[13]; vw[i] = m[3] * P3[0] + m[7] * P3[1] + m[11] * P3[2] + m[15]; if (vw[i] >= nw) inn++; }
    if (!inn) return;
    // (edges, in order round it: w0, u1, w1, u0. Is each up against another wall whose face you can see?)
    for (let i = 0; i < 4; i++) { const M = w.meet[i === 0 ? 0 : i === 1 ? 3 : i === 2 ? 1 : 2]; let shut = !!M; if (M) for (let k = 0; k < M.length; k++) if (!this.faces(M[k], e)) { shut = false; break; } ve[i] = shut ? 1 : 0; }
    let X = vx, Y = vy, W = vw, F = ve; n = 4;
    if (inn < 4) { n = 0; for (let i = 0; i < 4; i++) { const j = (i + 1) & 3, a = vw[i] >= nw, b = vw[j] >= nw; if (a) { tx[n] = vx[i]; ty[n] = vy[i]; tw[n] = vw[i]; te[n++] = ve[i]; } if (a !== b) { const t = (nw - vw[i]) / (vw[j] - vw[i]); tx[n] = vx[i] + (vx[j] - vx[i]) * t; ty[n] = vy[i] + (vy[j] - vy[i]) * t; tw[n] = nw; te[n++] = a ? 0 : ve[i]; } } X = tx; Y = ty; W = tw; F = te; }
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
  // is this box wholly behind walls, from both eyes? (B: six numbers from i on, its nearest corner and its furthest)
  hidesBox(b) { const F = this.flat; F[0] = b.min.x; F[1] = b.min.y; F[2] = b.min.z; F[3] = b.max.x; F[4] = b.max.y; F[5] = b.max.z; return this.chart(F, 0); }
  chart(B, i) {
    if (!this.laid) this.layAll(); this.charts++; const ax = B[i], ay = B[i + 1], az = B[i + 2], cx = B[i + 3], cy = B[i + 4], cz = B[i + 5], nw = this.nw;
    for (let k = 0; k < this.eyes; k++) { const E = this.eye[k], m = E.m, far = E.far; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, near = 0, infront = 0;
      for (let i = 0; i < 8; i++) { const x = i & 1 ? cx : ax, y = i & 2 ? cy : ay, z = i & 4 ? cz : az, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < nw) continue; infront++; const iw = 1 / w, u = (m[0] * x + m[4] * y + m[8] * z + m[12]) * iw, v = (m[1] * x + m[5] * y + m[9] * z + m[13]) * iw; if (iw > near) near = iw; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
      if (!infront) continue; if (infront < 8) return false;
      if (x1 < E.v0 || y1 < E.v2 || x0 > E.v1 || y0 > E.v3) continue;      // (not in this eye's view at all)
      if (x0 < E.v0) x0 = E.v0; if (x1 > E.v1) x1 = E.v1; if (y0 < E.v2) y0 = E.v2; if (y1 > E.v3) y1 = E.v3; if (x0 < -1.0001 || x1 > 1.0001 || y0 < -1.0001 || y1 > 1.0001) return false;      // (some of it's in view past the edge of the chart, where there's no wall to be behind)
      let l = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * N - 0.01)), r = Math.min(N - 1, Math.floor((x1 * 0.5 + 0.5) * N + 0.01)), t = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * N - 0.01)), d = Math.min(N - 1, Math.floor((y1 * 0.5 + 0.5) * N + 0.01)); near *= 1.0005;
      if (this.ring) { if (l > 0) l--; if (r < N - 1) r++; if (t > 0) t--; if (d < N - 1) d++; }      // (the squares all round it have to be covered as well: bits.js, for a piece of something)
      for (let y = t; y <= d; y++) for (let o = y * N + l, z = y * N + r; o <= z; o++) if (far[o] < near) return false; }
    return true;
  }
  // WHAT HID IT LAST TIME NEARLY ALWAYS STILL DOES. Making the chart, and looking everything's box up in it, took longer than some of what it saved. So each thing remembers the one wall it was behind, or the
  // side of the view it was off, and that's all that's asked next time: a few sums, exact, from where both eyes are for this very picture. Only when that's no longer so is anything else asked. What was in
  // sight is only asked again every so often (it's drawn meanwhile, so nothing's ever missing): beat, above.
  // And being behind a wall is only to do with where you ARE, not which way you're facing: so when it's asked, how far you could go, any way at all, before it could be any different is worked out too (slack),
  // and it isn't asked again till you've gone that far. (way: how far you've gone altogether. The wall itself is still looked at every picture: up, and just as it was)
  //   again(M, H, j, B, i, few, turn): M[j] is what it remembers (0 it was in sight, 1 to 5 off that side of the view, 6 and up that wall, -1 behind several together, -2 never asked). H[j]: good till way gets to this. Whoever changes the box puts it back to 0
  up(n) { const v = this.fine[n], t = this.tick; if (v === t) return true; if (v === -t) return false; const w = this.walls[n], is = !!w && (w.t === t ? w.row : this.fit(w)) >= 0; this.fine[n] = is ? t : -t; return is; }
  again(M, H, j, B, i, few, turn) {
    const m = M[j]; let w = null; if (m > 5) { if (this.way < H[j] && this.up(m - 6)) return true; w = this.walls[m - 6]; if (w && this.alone(w, B, i)) { H[j] = this.way + this.slack(w.row, B, i); return true; } } else if (m > 0) { if (this.off(m - 1, B, i)) return true; } else if (m === 0) { if (!this.due(turn, few)) return false; } else if (m === -1 && this.deep && !this.due(turn, 7) && this.chart(B, i)) { this.more += this.ring ? 0.25 : this.much; return true; }
    const l = this.last; if (l && l !== w && this.alone(l, B, i)) { M[j] = l.no + 6; H[j] = this.way + this.slack(l.row, B, i); return true; }      // (whatever hid the one before it: they're often in the same room)
    for (let k = 0; k < 5; k++) if (this.off(k, B, i)) { M[j] = k + 1; return true; }
    const o = this.which(B, i); if (o) { this.last = o; M[j] = o.no + 6; H[j] = this.way + this.slack(o.row, B, i); return true; }
    if (this.deep && this.chart(B, i)) { this.more += this.ring ? 0.25 : this.much; M[j] = -1; return true; } M[j] = 0; return false;
  }
  // THE CHART's only for what two or three walls hide between them, and that's a handful of things in most places: not worth making it for. But somebody in the next room can be one of them, and they're more than all the
  // rest together, so what's left out is weighed (much), not counted. It's tried for eight beats (long enough for everything to have been asked) every second, and each time you've turned twenty degrees or gone a
  // step or so, and kept on for as long as it's leaving out enough to be worth it. From across the park, with other homes in the way, always      (Q: 5 what it left out, 6 beats of the try to go, 7 beats since the last, 8 on where that was and which way you faced)
  dig(p) {
    const Q = this.pace[this.slot], m = this.eye[0].m, more = Q[5]; Q[5] = this.more = 0; this.deep = true; if (this.behind.length) return; Q[7] += this.step; if (Q[6] > 0) { Q[6] -= this.step; return; } if (more >= WORTH) return;
    if (Q[7] < 72 && m[3] * Q[11] + m[7] * Q[12] + m[11] * Q[13] > 0.94 && (p.x - Q[8]) ** 2 + (p.y - Q[9]) ** 2 + (p.z - Q[10]) ** 2 < 0.16) { this.deep = false; return; }
    Q[6] = 8; Q[7] = 0; Q[8] = p.x; Q[9] = p.y; Q[10] = p.z; Q[11] = m[3]; Q[12] = m[7]; Q[13] = m[11];
  }
  // (is it all behind this one wall? From each eye, every line of sight to it goes through the wall's rectangle first. Only one that's facing both of you, just as it was, and not so near your face that the
  //  picture's cut off this side of it: fit. What's the same for everything asked about a wall is worked out once a picture, a row each)
  alone(w, B, i) { const r = w.t === this.tick ? w.row : this.fit(w); return r >= 0 && this.covers(r, B, i); }
  covers(r, B, i) {
    const T = this.rows, I = this.axes, o = r * 16, j = r * 4, c = T[o], s = T[o + 1], a = s * (c - B[i + I[j]]); if (a < 0.002) return false; const z = s * (c - B[i + I[j + 1]]), p = i + I[j + 2], q = i + I[j + 3], n = this.eyes;
    for (let k = 0, t = o + 2; k < n; k++, t += 7) { const D = T[t], near = D + a, far = D + z; let e = T[t + 1], g = T[t + 3]; if (B[p] * D - e < g * (g > 0 ? far : near)) return false; g = T[t + 4]; if (B[p + 3] * D - e > g * (g > 0 ? near : far)) return false;
      e = T[t + 2]; g = T[t + 5]; if (B[q] * D - e < g * (g > 0 ? far : near)) return false; g = T[t + 6]; if (B[q + 3] * D - e > g * (g > 0 ? near : far)) return false; }
    return true; }
  // (it's behind it now: how far could either eye go and it still be? The line from an eye past an edge of the wall is on the right side of the box by f, and going a step any way changes f by no more than a step times
  //  how far the box's furthest corner is from that edge: across, and past the wall. So the least of f over that, of the four edges and both eyes, less a hair)
  slack(r, B, i) {
    const T = this.rows, I = this.axes, o = r * 16, j = r * 4, c = T[o], s = T[o + 1], a = s * (c - B[i + I[j]]), z = s * (c - B[i + I[j + 1]]), n = this.eyes; let far = 1000;
    for (let k = 0, t = o + 2; k < n; k++, t += 7) { const D = T[t]; for (let h = 0; h < 2; h++) { const p = i + I[j + 2 + h], e = T[t + 1 + h] / D, lo = B[p] - e, hi = B[p + 3] - e, g0 = T[t + 3 + h * 2], g1 = T[t + 4 + h * 2]; let v = lo - g0, w = hi - g0, f = (v * D - g0 * (g0 > 0 ? z : a)) / (Math.max(v < 0 ? -v : v, w < 0 ? -w : w) + z); if (f < far) far = f; v = g1 - hi; w = g1 - lo; f = (v * D + g1 * (g1 > 0 ? a : z)) / (Math.max(v < 0 ? -v : v, w < 0 ? -w : w) + z); if (f < far) far = f; } }
    return far * 0.98 - 0.0005; }
  fit(w) {
    w.t = this.tick; w.row = -1; const x = w.x, n = this.eyes, least = this.nw * 2.5; for (let k = 0; k < n; k++) if ((this.eye[k].at[x] - w.c) * w.d < least) return -1; if (this.used >= ROWS || !this.faces(w, this.eye[0])) return -1;
    const r = w.row = this.used++, T = this.rows, I = this.axes, o = r * 16, p = x === 2 ? 0 : x + 1, q = x === 0 ? 2 : x - 1; T[o] = w.c; T[o + 1] = w.d; I[r * 4] = w.d > 0 ? x + 3 : x; I[r * 4 + 1] = w.d > 0 ? x : x + 3; I[r * 4 + 2] = p; I[r * 4 + 3] = q;
    for (let k = 0, t = o + 2; k < n; k++, t += 7) { const E = this.eye[k].at, D = (E[x] - w.c) * w.d; T[t] = D; T[t + 1] = E[p] * D; T[t + 2] = E[q] * D; T[t + 3] = w.u0 - E[p]; T[t + 4] = w.u1 - E[p]; T[t + 5] = w.w0 - E[q]; T[t + 6] = w.w1 - E[q]; } return r; }
  // (is there any one wall it's behind? The ones that take up most of the view first)
  which(B, i) { const L = this.near, K = this.ones; if (this.found !== this.tick) { this.found = this.tick; let n = 0; for (let k = 0; k < L.length; k++) if ((L[k].t === this.tick ? L[k].row : this.fit(L[k])) >= 0) K[n++] = k; this.nOnes = n; }
    for (let k = 0; k < this.nOnes; k++) { const w = L[K[k]]; if (this.covers(w.row, B, i)) return w; } return null; }
  // (all of it past this side of both eyes' views? 0 left, 1 right, 2 below, 3 above, 4 behind you)
  off(k, B, i) { k *= 4; for (let e = 0; e < this.eyes; e++) { const S = this.eye[e].side, a = S[k], b = S[k + 1], c = S[k + 2]; if (a * B[a > 0 ? i + 3 : i] + b * B[b > 0 ? i + 4 : i + 1] + c * B[c > 0 ? i + 5 : i + 2] + S[k + 3] >= 0) return false; } return true; }
  sides(e) { const m = e.m, S = e.side || (e.side = new Float64Array(20)); for (let c = 0; c < 4; c++) { const x = m[c * 4], y = m[c * 4 + 1], w = m[c * 4 + 3]; S[c] = x - e.v0 * w; S[4 + c] = e.v1 * w - x; S[8 + c] = y - e.v2 * w; S[12 + c] = e.v3 * w - y; S[16 + c] = w; } S[19] -= this.close; }
  layAll() { this.laid = true; const L = this.near, M = this.behind, P = this.park; for (let k = 0; k < this.eyes; k++) { const e = this.eye[k]; e.far.fill(0); for (let i = 0; i < L.length; i++) this.lay(L[i], e); for (let i = 0; i < M.length; i++) { const h = M[i]; if (h.on === P.n && h.row.m && h.row.m.visible) this.mound(h, e); } } }
  // THE SAME THING LOTS OF TIMES IN ONE DRAW (plates, sweets, baubles, balloons). Most say they've moved every picture when they haven't, and
  // were sent to the chip again each time: they're compared with what was last sent first. And each copy has its own box, so the lot's left
  // out if every one of them's behind a wall or out of view (they were drawn wherever you looked).
  // (what's on the chip is whatever was sent last, and that isn't always from here: a picture drawn the ordinary way in between (a phone's
  //  camera, the game on a screen before you put the headset on) sends its own. So it's noted each time anything's really sent, by whoever.
  //  Going by our own count alone, the next moves were taken for old news and never sent: food you threw stayed hanging in the air)
  // (owed: it's changed since the chip last had it, as it was behind a wall. It's still to be sent, however many times it comes out the same after that)
  copies(scene) {
    if (!this.inst || ++this.instN > 90) { this.instN = 0; this.instR = []; const L = this.inst = []; scene.traverse(o => { if (o.isInstancedMesh) L.push(o); }); }
    for (let ii = 0, IL = this.inst; ii < IL.length; ii++) { const o = IL[ii], a = o.instanceMatrix, n = o.count * 16; let r = this.instR[ii] || (this.instR[ii] = this.sent.get(o)); if (!r) { this.sent.set(o, r = { v: a.version, at: a.version, d: a.array.slice(0, Math.min(n, 4096)), n, boxes: null, c: null, cv: 0, cat: 0, owed: false, cowed: false }); onSent(a, () => { r.at = a.version; r.owed = false; if (a.version !== r.v) r.n = -1; }); continue; }
      if (r.v !== a.version || r.n !== n) { const A = a.array, d = r.d; const same = r.n === n && n <= d.length && alike(A, d, n);
        if (same) { if (r.owed) r.v = a.version; else a.version = r.at; } else { r.v = a.version; r.n = n; r.boxes = null; r.owed = true; if (n <= 4096) { if (d.length < n) r.d = A.slice(0, n); else over(A, d, n); } else r.d = NONE; } }
      const c = o.instanceColor; if (c) { const m = o.count * c.itemSize; if (!r.c || r.cn !== m) { r.c = m <= 1024 ? c.array.slice(0, m) : NONE; if (r.of !== c) { r.of = c; r.cat = c.version; onSent(c, () => { r.cat = c.version; r.cowed = false; if (c.version !== r.cv) r.cn = -1; }); } r.cn = m; r.cv = c.version; r.cowed = true; } else if (c.version !== r.cv) { const A = c.array, d = r.c; const same = m <= d.length && alike(A, d, m); if (same) { if (r.cowed) r.cv = c.version; else c.version = r.cat; } else { r.cv = c.version; r.cowed = true; over(A, d, Math.min(m, d.length)); } } } }
  }
  hidesCopies(o, own, now) {
    const n = o.count, r = this.sent.get(o); if (!n) return true; if (!r || n > 64 || !(o.instanceMatrix.array)) return false; const z = this.slot, e = o.matrixWorld.elements; if (!r.F) { r.F = new Float64Array(390); r.K = [new Int16Array(65).fill(-2), new Int16Array(65).fill(-2)]; r.H = [new Float64Array(65), new Float64Array(65)]; r.out = [-1, -1]; r.no = ++turns; } const F = r.F, K = r.K[z], H = r.H[z]; let s = r.out[z]; if (!now && s >= 0 && !this.due(r.no, 15)) return false;      // (out: which of them was in sight. That's enough for all of them to be drawn, so it's the first one asked)
    if (!r.boxes || r.g !== o.geometry || r.e12 !== e[12] || r.e13 !== e[13] || r.e14 !== e[14] || r.e0 !== e[0] || r.e8 !== e[8] || r.e5 !== e[5]) { const g = o.geometry; if (!g.boundingBox) { if (!g.attributes.position.array) return false; g.computeBoundingBox(); }
      r.g = g; r.e12 = e[12]; r.e13 = e[13]; r.e14 = e[14]; r.e0 = e[0]; r.e8 = e[8]; r.e5 = e[5]; r.boxes = true; r.H[0].fill(0); r.H[1].fill(0); const more = room(o.material, own); let k = 0; for (let i = 0; i < n; i++) { o.getMatrixAt(i, _m); if (away(_m.elements)) continue; _m.premultiply(o.matrixWorld); _box.copy(g.boundingBox).applyMatrix4(_m).expandByScalar(more); _box.min.toArray(F, k * 6); _box.max.toArray(F, k * 6 + 3); k++; } r.nb = k; for (let a = 0; a < 3; a++) { let l = Infinity, h = -Infinity; for (let i = 0; i < k; i++) { const p = i * 6 + a; if (F[p] < l) l = F[p]; if (F[p + 3] > h) h = F[p + 3]; } F[384 + a] = l; F[387 + a] = h; } }
    if (s >= 0 && s < r.nb && !this.again(K, H, s, F, s * 6, 0, s)) return false; if (r.nb > 2 && this.again(K, H, 64, F, 384, 15, r.no)) { r.out[z] = -1; return true; }      // (all of them in the one box, first: a table's worth of plates is mostly behind the one wall)
    for (let i = 0; i < r.nb; i++) if (i !== s && !this.again(K, H, i, F, i * 6, 0, i)) { r.out[z] = i; return false; } r.out[z] = -1; return true;
  }
  // is this thing behind a wall, or out of sight altogether? (anything it can't be sure of: no)
  hides(o, m) {
    if (!this.ready) return false; const S = this.S, no = o.hideNo; if (no === undefined) { if (m.depthTest) S.add(o); return false; }      // (the first time it's drawn whatever: so everything it needs is on the chip before it's ever in sight)
    const j = no * 2 + this.slot; if (S.M[j] === 0 && !this.due(no, S.few[no])) return false;      // (it was in sight: asked again every two beats for the biggest shapes, every eight for the smallest)
    if (!m.depthTest || o.userData.withEye) return false;
    this.asked++; const r = o.behindBox; this.much = S.much[no] / (r.kind === 2 ? o.count : 1); const h = this.look(o, m, r, j); if (h) this.hid++; if (!h && r.kind) S.M[j] = 0; else if (S.M[j] === 0) S.M[j] = -2; return h;
  }
  // (all the loose things in the house are a drawing or two, and so are its doors: gone altogether when you're across the park and every one of them's behind somebody's home. Their boxes are only put together again when one's moved)
  hidesLot(o, r, j) {
    const t = o._matricesTexture, I = o._instanceInfo; if (!t || !I || I.length > 900) return false; const e = o.matrixWorld.elements; let same = r.g === o.geometry && r.v === t.version && r.n === I.length; for (let i = 0; same && i < 16; i++) if (r.e[i] !== e[i]) same = false;
    if (!same) { r.g = o.geometry; r.v = t.version; r.n = I.length; for (let i = 0; i < 16; i++) r.e[i] = e[i]; r.b.makeEmpty(); for (let i = 0; i < I.length; i++) { if (I[i].active === false) continue; o.getMatrixAt(i, _m); if (away(_m.elements)) continue; const b = o.getBoundingBoxAt(I[i].geometryIndex, _box); if (b) r.b.union(b.applyMatrix4(_m)); } if (!r.b.isEmpty()) r.b.applyMatrix4(o.matrixWorld).expandByScalar(0.15); }
    return !r.b.isEmpty() && this.box6(r.b, r.no, j);
  }
  // (this thing's box, asked the quick way. j: where what it remembers is kept. The phone in your hand looks from somewhere else, so it has its own: lens.js)
  box6(b, no, j) { const F = this.S.F, i = no * 6; F[i] = b.min.x; F[i + 1] = b.min.y; F[i + 2] = b.min.z; F[i + 3] = b.max.x; F[i + 4] = b.max.y; F[i + 5] = b.max.z; this.S.H[j] = 0; return this.again(this.S.M, this.S.H, j, F, i, 0, no); }
  look(o, m, r, j) {
    if (r.kind === 0) return o._multiDrawCount === 0 || this.behind.length > 0 && LOTS.test(o.name) && this.hidesLot(o, r, j);      // (it's just looked at which of its own bits are in view, and none are)
    if (r.kind === 1) { const w = o.matrixWorld.elements; if (w[12] || w[14]) return false;      // (drawn somewhere other than where they stand: dream/riders.js)
      const b = o.boundingSphere && o.boundingSphere.box; return !!b && o.frustumCulled && !b.isEmpty() && this.box6(b, r.no, j); }
    if (r.m !== m || r.mv !== m.version) { r.m = m; r.mv = m.version; r.own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'); r.free = !!m.isShaderMaterial; } const own = r.own; if (r.free || (own && !o.frustumCulled)) return false;      // (its own shader could put it anywhere)
    if (r.kind === 2) return this.hidesCopies(o, own, true);
    if (!o.frustumCulled && !r.sprite && (r.odd || !r.mesh)) return false;
    const g = o.geometry, e = o.matrixWorld.elements, P = g.attributes.position, v = P ? P.version : 0, E = this.S.E, q = r.no * 16; if (!P && !r.sprite) return false;      // (nothing to it yet: early.js, sending a shape off a bit at a time. It used to stop the practice look round where it was)
    let same = r.g === g && r.v === v; for (let i = 0; same && i < 16; i++) if (E[q + i] !== e[i]) same = false; if (same) return !r.none && this.again(this.S.M, this.S.H, j, this.S.F, r.no * 6, 0, r.no);
    { this.S.H[r.no * 2] = this.S.H[r.no * 2 + 1] = 0; if (r.g !== g) { r.g = g; r.v0 = v; } r.v = v; for (let i = 0; i < 16; i++) E[q + i] = e[i];
      if (r.sprite) { _e.setFromMatrixPosition(o.matrixWorld); const k = 0.75 * o.matrixWorld.getMaxScaleOnAxis() * (1 + 2 * Math.hypot(o.center.x - 0.5, o.center.y - 0.5)); r.b.min.copy(_e).addScalar(-k); r.b.max.copy(_e).addScalar(k); }
      else if (!r.mesh || g.morphAttributes.position || v !== r.v0 || P.isInterleavedBufferAttribute && !P.data.array) r.b.makeEmpty();      // (a shape that's being changed as it goes along: never)
      else if (g.boundingBox || (P.array && P.count < 6000)) { if (!g.boundingBox) g.computeBoundingBox(); r.b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); }
      else if (g.boundingSphere && o.frustumCulled) _s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld).getBoundingBox(r.b); else r.b.makeEmpty();
      if (!r.b.isEmpty()) r.b.expandByScalar(room(m, own)); }
    r.none = r.b.isEmpty(); return !r.none && this.box6(r.b, r.no, j);
  }
  stats() { return { walls: this.walls.length, near: this.near.length, from: this.srcs.length, asked: this.asked, hid: this.hid, ready: this.ready }; }
}
