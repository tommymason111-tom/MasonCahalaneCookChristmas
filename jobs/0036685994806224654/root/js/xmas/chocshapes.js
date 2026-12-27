// WHAT A TUB OF CHOCOLATES IS MADE OF, once it can be opened (choctub.js): the tub with nothing on top, its lid by itself, and a proper heap of
// wrapped sweets inside. The tub, the lid and the heap wear the pictures the closed one always had (herotub.js, or the Celebrations tub's own),
// so there's nothing new to load, and the heap is one drawing however many are in it.
//
//   ready(kind)       makes that sort of tub's shapes, a little at a time (they take a moment)
//   shapes(kind)      { body, lid, heap, upto: [how many corners to draw for n sweets], ... } (made there and then if they weren't)
//   miniBar(i)        one of the little Heroes, by itself
//   wrapper()         an empty wrapper
import * as THREE from 'three';
import * as things from '../things.js';
import { step } from '../pace.js';
import { BARS, FOILS, PLAIN, NANS, INSIDE, barUV, foilUV, tubMat, tubShape } from './herotub.js';

const TAU = Math.PI * 2; let SEED = 11; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
// ---- a shape being put together: corners, their places on the picture, triangles
class Pile {
  constructor() { this.P = []; this.N = []; this.U = []; this.I = []; }
  get n() { return this.P.length / 3; }
  add(o, m) { const at = this.n, a = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < o.P.length; i += 3) { a.set(o.P[i], o.P[i + 1], o.P[i + 2]).applyMatrix4(m); this.P.push(a.x, a.y, a.z); a.set(o.N[i], o.N[i + 1], o.N[i + 2]).applyMatrix3(nm).normalize(); this.N.push(a.x, a.y, a.z); } for (const u of o.U) this.U.push(u); for (const i of o.I) this.I.push(at + i); return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.U), 2)); g.setIndex(this.I); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true; return g; }
}
const fromGeo = (g) => ({ P: [...g.attributes.position.array], N: [...g.attributes.normal.array], U: [...g.attributes.uv.array], I: g.index ? [...g.index.array] : [...Array(g.attributes.position.count).keys()] });
// a sheet of corners, across x along: at(i, j) -> [x, y, z, u, v]; its normals worked out from its own triangles
function sheet(nx, nz, at, flip = false) {
  const o = { P: [], N: [], U: [], I: [] }; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const [x, y, z, u, v] = at(i, j); o.P.push(x, y, z); o.U.push(u, v); o.N.push(0, 0, 0); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; flip ? o.I.push(a, b, a + 1, b, b + 1, a + 1) : o.I.push(a, a + 1, b, b, a + 1, b + 1); }
  return smooth(o);
}
function smooth(o) { const P = o.P, N = o.N, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); N.fill(0);
  for (let t = 0; t < o.I.length; t += 3) { const [i, j, k] = [o.I[t] * 3, o.I[t + 1] * 3, o.I[t + 2] * 3]; a.set(P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2]); b.set(P[k] - P[i], P[k + 1] - P[i + 1], P[k + 2] - P[i + 2]); c.crossVectors(a, b); for (const q of [i, j, k]) { N[q] += c.x; N[q + 1] += c.y; N[q + 2] += c.z; } }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return o; }
const joined = (...L) => { const p = new Pile(), m = new THREE.Matrix4(); for (const o of L) p.add(o, m); return { P: p.P, N: p.N, U: p.U, I: p.I }; };

// ---- the sweets, the size they are in the tub (herotub.js's measure: it's all drawn 1.6 times bigger than life). Lying flat, their long way along x
// a little bar in its wrapper: a pillow, pinched flat at both ends
const L = 0.036, W = 0.0156, T = 0.0088;
function bar(i) { const [u0, v0, u1, v1] = barUV(i), X = [-0.5, -0.42, -0.33, 0, 0.33, 0.42, 0.5], H = [0.05, 0.09, 0.8, 1, 0.8, 0.09, 0.05], D = [1, 0.97, 0.9, 0.92, 0.9, 0.97, 1], Z = [-1, -0.72, 0, 0.72, 1], Y = [0, 0.78, 1, 0.78, 0];
  const at = (s) => (a, b) => { const x = X[a], z = Z[b]; return [x * L, s * Y[b] * H[a] * T / 2 + (H[a] < 0.1 ? (b % 2 ? 1 : -1) * 0.0004 : 0), z * W / 2 * D[a], u0 + (u1 - u0) * (s > 0 ? x + 0.5 : 0.5 - x), v1 - (v1 - v0) * (z + 1) / 2]; };
  return joined(sheet(6, 4, at(1)), sheet(6, 4, at(-1), true)); }
// Quality Street: round ones in foil, a triangle, the long ones, and the ones twisted at both ends. (c: which foil)
function lump(c, n, r, h, turn = 0) { const [u0, v0, u1, v1] = foilUV(c), R = [0.02, 0.86, 1, 0.8, 0.02], Y = [-0.5, -0.5, -0.1, 0.42, 0.5]; const o = sheet(4, n, (k, j) => { const a = -j / n * TAU + turn; return [Math.cos(a) * r * R[k], Y[k] * h, Math.sin(a) * r * R[k], u0 + (u1 - u0) * Math.abs((j / n * 4) % 2 - 1), v0 + (v1 - v0) * k / 4]; }); return o; }
function twist(c, long, r) { const [u0, v0, u1, v1] = foilUV(c), X = [-1, -0.92, -0.62, -0.5, 0, 0.5, 0.62, 0.92, 1].map(x => x * long / 2), R = [0.9, 1.15, 0.28, 0.86, 1, 0.86, 0.28, 1.15, 0.9], F = [0.12, 0.2, 0.8, 0.9, 0.9, 0.9, 0.8, 0.2, 0.12], n = 8;
  return sheet(8, n, (k, j) => { const a = -j / n * TAU, w = k < 2 || k > 6 ? 1 + 0.16 * (j % 2 ? 1 : -1) : 1; return [X[k], Math.sin(a) * r * R[k] * F[k], Math.cos(a) * r * R[k] * w, u0 + (u1 - u0) * (k / 8), v0 + (v1 - v0) * Math.abs((j / n * 4) % 2 - 1)]; }); }
const QS = [() => twist(0, 0.034, 0.0072), () => lump(1, 14, 0.0098, 0.005), () => lump(2, 12, 0.0088, 0.0105), () => lump(3, 3, 0.0125, 0.008, 0.5), () => twist(4, 0.036, 0.0062), () => lump(5, 8, 0.0092, 0.0094), () => twist(6, 0.037, 0.0056), () => twist(1, 0.035, 0.0064), () => lump(7, 6, 0.0094, 0.0076), () => twist(3, 0.034, 0.0066)];

// ---- the heap: dropped in one at a time, each wherever's lowest of a few places, and leaning the way what's under it leans. In the order they went in,
// so the last ones in are the first ones out
function* heap(sorts, n, { R, y0, y1, k = 1 }) {
  const G = 30, F = new Float32Array(G * G).fill(y0), cell = 2 * R / G, H = (x, z) => { const i = Math.floor((x + R) / cell), j = Math.floor((z + R) / cell); return i < 0 || j < 0 || i >= G || j >= G ? y1 : F[i + j * G]; };
  const out = new Pile(), upto = [0], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(k, k, k), size = sorts.map(o => { let x = 0, y = 0, z = 0; for (let i = 0; i < o.P.length; i += 3) { x = Math.max(x, Math.abs(o.P[i])); y = Math.max(y, Math.abs(o.P[i + 1])); z = Math.max(z, Math.abs(o.P[i + 2])); } return [x * k, y * k, z * k]; }), kinds = [];
  let bag = []; for (let s = 0; s < n; s++) { if (s % 4 === 3) yield; if (!bag.length) bag = sorts.map((_, i) => i).sort(() => rnd() - 0.5); const c = bag.pop(), [hx, hy, hz] = size[c]; let best = null;
    for (let t = 0; t < 14; t++) { const yaw = rnd() * TAU, cs = Math.cos(yaw), sn = Math.sin(yaw), a = rnd() * TAU, al = Math.abs(cs * Math.cos(a) - sn * Math.sin(a)), d = Math.sqrt(rnd()) * (R - 0.98 * (hx * al + hz * (1 - al)) - 0.12 * hx), x = Math.cos(a) * d, z = Math.sin(a) * d; let top = -1, sum = 0, w = 0;
      for (const p of [-0.8, 0, 0.8]) for (const r of [-0.6, 0.6]) { const h = H(x + cs * hx * p + sn * hz * r, z - sn * hx * p + cs * hz * r); sum += h; w++; if (h > top) top = h; }
      const y = top * 0.55 + sum / w * 0.45 + d * d * (y1 - y0) / (R * R) * 0.2; if (!best || y < best.y) best = { y, at: top * 0.55 + sum / w * 0.45, x, z, yaw, cs, sn }; }
    const { x, z, yaw, cs, sn } = best, ex = H(x + cs * hx * 0.8, z - sn * hx * 0.8) - H(x - cs * hx * 0.8, z + sn * hx * 0.8), ez = H(x + sn * hz * 0.8, z + cs * hz * 0.8) - H(x - sn * hz * 0.8, z - cs * hz * 0.8), lim = (v) => Math.max(-0.5, Math.min(0.5, v));
    q.setFromEuler(e.set(-lim(Math.atan2(ez, hz * 1.6)) * 0.7 + (rnd() - 0.5) * 0.24, yaw, lim(Math.atan2(ex, hx * 1.6)) * 0.8 + (rnd() - 0.5) * 0.12, 'YXZ')); m.compose(new THREE.Vector3(x, best.at + hy * 0.96, z), q, one); out.add(sorts[c], m); upto.push(out.I.length); kinds.push(c);
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const dx = -R + (i + 0.5) * cell - x, dz = -R + (j + 0.5) * cell - z, u = cs * dx - sn * dz, v = sn * dx + cs * dz; if (Math.abs(u) < hx * 0.92 && Math.abs(v) < hz * 0.9) F[i + j * G] = Math.max(F[i + j * G], best.at + hy * 1.8); } }
  return { out, upto, kinds, high: Math.max(...F) };
}
// what's above the line (every corner of it) is the lid; the rest's the tub
function cut(g, y) { const o = fromGeo(g), P = o.P, side = [[], []]; for (let t = 0; t < o.I.length; t += 3) side[Math.min(P[o.I[t] * 3 + 1], P[o.I[t + 1] * 3 + 1], P[o.I[t + 2] * 3 + 1]) >= y ? 1 : 0].push(o.I[t], o.I[t + 1], o.I[t + 2]);
  return side.map(I => { const M = new Map(), q = { P: [], N: [], U: [], I: [] }; for (const i of I) { let j = M.get(i); if (j === undefined) { j = q.P.length / 3; M.set(i, j); q.P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); q.N.push(o.N[i * 3], o.N[i * 3 + 1], o.N[i * 3 + 2]); q.U.push(o.U[i * 2], o.U[i * 2 + 1]); } q.I.push(j); } return q; }); }
// turned like a pot: rows of [radius, height, u, v], seen from the side its normals say (out: from outside or above)
const turned = (rows, n = 40, inside = false) => sheet(rows.length - 1, n, (k, j) => { const a = j / n * TAU, [r, y, u, v] = rows[k]; return [Math.sin(a) * r, y, Math.cos(a) * r, u, v]; }, inside);

// ---- the three tubs. R: how wide, y: where its lid comes down to (both the closed one's own measure), in: its inside
const MADE = new Map(); export function forgetShapes() { const L = [...MADE.values()]; MADE.clear(); for (const S of L) if (S) for (const g of [S.body, S.lid, S.heap]) g && g.dispose(); }
export function shapes(kind) { if (!MADE.has(kind)) for (const _ of making(kind)); return MADE.get(kind); }
export async function ready(kind) { if (!MADE.has(kind)) for (const _ of making(kind)) await step(); return MADE.get(kind); }
function* making(kind) {
  SEED = 11; const I4 = new THREE.Matrix4(); let S = null;
  if (kind === 'celebtub') {
    const L0 = things.parts('celebtub', { mid: true }); if (!L0) return;      // (Tewkes Road hasn't got one)
    const [g, mat] = L0[0], y = 0.0665 - 0.0475, f = -0.0475, [tub, lid] = cut(g, 0.0645 - 0.0475), red = [200 / 4096, 1590 / 5120], dark = [440 / 4096, 1840 / 5120];
    const body = new Pile().add(tub, I4).add(turned([[0.1030, y, ...red], [0.1012, y + 0.0008, ...red], [0.0994, y - 0.0004, ...red], [0.0972, y - 0.03, ...red]], 44), I4).add(turned([[0.0972, y - 0.03, ...dark], [0.0925, f + 0.004, ...dark], [0.0001, f + 0.004, ...dark]], 44), I4);
    const under = new Pile().add(lid, I4).add(turned([[0.0001, 0.0903 - 0.0475 - 0.0016, ...red], [0.1052, 0.0903 - 0.0475 - 0.0018, ...red], [0.1042, 0.0650 - 0.0475 + 0.0008, ...red]], 44), I4);
    yield; const ids = ['cel-galaxy', 'cel-bounty', 'cel-twix', 'cel-maltesers', 'cel-mars', 'cel-milkyway', 'cel-snickers'], sorts = ids.map(id => fromGeo(things.parts(id, { mid: true })[0][0])), H = yield* heap(sorts, 44, { R: 0.094, y0: f + 0.006, y1: y, k: 1.28 });
    S = { body: body.geo(), mat, lid: under.geo(), heap: H.out.geo(), heapMat: things.parts(ids[0], { mid: true })[0][1], base: 0, upto: H.upto, kinds: H.kinds, R: 0.11, rim: y, lidY: 0.0785 - 0.0475 + 0.0005, high: H.high }; yield;
    for (const q of ['body', 'lid', 'heap']) { S[q].scale(1 / 1.6, 1 / 1.6, 1 / 1.6); S[q].computeBoundingBox(); S[q].computeBoundingSphere(); } for (const q of ['R', 'rim', 'lidY', 'high']) S[q] /= 1.6;      // (in the same measure as the others: it's food, so it's drawn 1.6 times bigger)
  } else {
    const [tub, lid] = cut(tubShape(), 0.0189 - 0.0045), y = 0.0194, f = -0.0277, [u0, v0, u1, v1] = INSIDE, um = (u0 + u1) / 2, vd = v0 + 0.01, vt = v1 - 0.004;
    const body = new Pile().add(tub, I4).add(turned([[0.0687, y, ...PLAIN], [0.0676, y + 0.0007, ...PLAIN], [0.0664, y, ...PLAIN]], 44), I4).add(turned([[0.0664, y, um, vt], [0.0645, y - 0.02, um, (vt + vd) / 2], [0.0618, f + 0.004, um, vd], [0.0001, f + 0.0032, um, vd]], 44), I4);
    const under = new Pile().add(lid, I4).add(turned([[0.0001, 0.0236, um, vt - 0.02], [0.0688, 0.0234, um, vt - 0.02]], 44), I4).add(turned([[0.0688, 0.0234, ...PLAIN], [0.0682, 0.0189 + 0.0004, ...PLAIN]], 44), I4);
    // (NAN'S, on the lid of hers)
    if (kind === 'nantub') { const [a, b, c, d] = NANS, w = 0.034, h = w * 62 / 164; for (const [z, yy] of [[0.0275, 0.0264]]) under.add(sheet(4, 1, (i, j) => [(i / 4 - 0.5) * 2 * w, yy, z + (j - 0.5) * 2 * h, a + (c - a) * i / 4, d - (d - b) * j]), I4); }
    yield; const H = yield* heap(kind === 'nantub' ? QS.map(f => f()) : BARS.map((_, i) => bar(i)), kind === 'nantub' ? 96 : 84, { R: 0.0625, y0: f + 0.0045, y1: y }), base = body.I.length; yield; body.add({ P: H.out.P, N: H.out.N, U: H.out.U, I: H.out.I }, I4);
    S = { body: body.geo(), mat: tubMat(), lid: under.geo(), heap: null, base, upto: H.upto, kinds: H.kinds, R: 0.0725, rim: y, lidY: 0.0234, high: H.high };
  }
  yield; S.kind = kind; S.n = S.upto.length - 1; MADE.set(kind, S); return S;
}
const BARG = []; export const miniBar = (i) => new THREE.Mesh(BARG[i] || (BARG[i] = (() => { const p = new Pile(); p.add(bar(i), new THREE.Matrix4()); return p.geo(); })()), tubMat());
// an empty wrapper: a crinkled bit of foil
let WRAP = null; export function wrapper() { if (!WRAP) { SEED = 5; const [u0, v0, u1, v1] = foilUV(0), at = Array.from({ length: 42 }, () => rnd()); const f = (s) => sheet(6, 5, (i, j) => { const q = at[i * 6 + j]; return [(i / 6 - 0.5) * 0.042, (q - 0.3) * 0.0095 + s * 0.0002, (j / 5 - 0.5) * 0.03 * (0.8 + 0.3 * at[(i * 6 + j + 9) % 42]), u0 + (u1 - u0) * i / 6, v0 + (v1 - v0) * j / 5]; }, s < 0); const p = new Pile(), I4 = new THREE.Matrix4(); p.add(f(1), I4).add(f(-1), I4); WRAP = p.geo(); } return new THREE.Mesh(WRAP, tubMat()); }
