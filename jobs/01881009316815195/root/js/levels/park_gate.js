// THE WAY IN: Sandy Bay's own gates, across the main road where the park begins. Two tall see-through leaves in dark grey, stone piers with a lit lantern
// on each, matching railings either side as far as the hedge, the park's name, and somewhere to buzz in from. It's all worked out here from how wide
// the road is (no files to fetch), and wears the park's one material (park_mat.js).
//
//   const G = new Gate(root, g)     g: { x, y, z, ry, w, wing }: the middle of the road; local +x runs across it, local +z points out of the park; w: kerb to
//                                   kerb; wing: how far the railings go on past each pier (the hedge takes over there)
//   G.update(dt, x, z, movers)      each picture: x, z where you are; movers: [{ x, z }] anybody else who'd want it open (a car being driven)
//   G.open                          0 shut, 1 right back.   G.near: the detailed one's being drawn
//   gateSolids(g)                   what you'd walk into, [{ x, z, w, d, ry, y1 }] as park_builds.js has them: piers, railings, posts, tubs. Never the leaves, and nothing in the road
//
// THE LEAVES SLIDE. A pair that swung would sweep four metres of road, through whatever was coming the other way; these run back behind the railings, so
// there's nothing they can hit. They start as you come within 16 m (sooner the faster you're coming), and ease shut once everybody's gone.
//
// HOW IT'S DRAWN. Close to, every bar and ring is really there. Further off (FINE) the bars are a strip whose shader works out how much of each dot is bar and how
// much is gap, so they thin to a grey haze and never shimmer; and past NEAR all the rest is one plain drawing. The strips and the signs are one drawing.
import * as THREE from 'three';
import { LAYERS, material } from './park_mat.js';
import { sfx } from '../audio.js';

const FINE = 15, NEAR = 42, MAKE = 110, LAG = 2.5, NIGH = 16;      // (metres: the real bars, the detailed drawing, when that's got ready, how much further before it changes back; how near opens it)
const GREY = 0x565e66, STEEL = 0x82898f, STONE = 0xf3ecdf, CAP = 0xfaf4ea, GREEN = 0x9fb08a;
const PIER = 0.31, HIGH = 1.55, BACK = -0.52, PITCH = 0.1, INK = 0.0165;      // (half a pier; how high the railings are; how far behind the piers' middle the leaves run; between bars, and how thick one is)
export const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const seeded = (a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
// where everything goes, for a road this wide
function plan(g) { const h = g.w / 2, px = h + 0.5, leaf = h + 0.42, xa = px + PIER, xb = xa + g.wing; return { h, px, leaf, xa, xb, back: h + 0.16 }; }
const leafTop = (x, L) => 1.90 + 0.38 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, x / L)));      // (up to where they meet)
const wingTop = (x, P) => HIGH + 0.42 * (1 - smooth((Math.abs(x) - P.xa) / 1.5));      // (and down from the piers)

export function gateSolids(g) {
  const P = plan(g), c = Math.cos(g.ry), s = Math.sin(g.ry), L = [], put = (a, b, w, d, y1, ry = 0) => L.push({ x: +(g.x + a * c + b * s).toFixed(3), z: +(g.z - a * s + b * c).toFixed(3), w, d, ry: g.ry + ry, y1 });
  for (const k of [1, -1]) { put(k * P.px, 0, 0.78, 0.78, 2.5); put(k * (P.xa + P.xb) / 2, 0, g.wing, 0.38, 1.6);
    const a = P.px, b = Math.min(P.xb, P.h + P.leaf + 0.35); put(k * (a + b) / 2, BACK - 0.02, b - a, 0.62, 1.9);      // (where the leaf runs back to, and its motor)
    put(k * TUB(P), 0.66, 0.48, 0.48, 1.1); }
  put(P.h + 0.62, 3.1, 0.22, 0.2, 1.4); put(-(P.h + 0.62), 2.4, 0.1, 0.1, 2); return L;
}
const TUB = (P) => P.xa + 0.62;

// ---------------------------------------------------------------- making shapes
export class Bits {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.l = []; this.k = []; this.i = []; this.pen(); }
  // what the next bits are made of: a layer of the park's pictures, a colour over it, and which part (6 metal, 7 glowing)
  pen(layer = 'plain', hex = 0xffffff, part = 0, bright = 1) { const c = new THREE.Color(hex), L = LAYERS[layer] || LAYERS.plain; this.L = L.index; this.M = L.metres; this.K = part; this.R = c.r * bright; this.G = c.g * bright; this.B = c.b * bright; return this; }
  v(x, y, z, nx, ny, nz, s = 1, u = 0, w = 0) { const l = Math.hypot(nx, ny, nz) || 1, n = this.p.length / 3; this.p.push(x, y, z); this.n.push(nx / l, ny / l, nz / l); this.u.push(u / this.M, w / this.M); this.c.push(this.R * s, this.G * s, this.B * s); this.l.push(this.L); this.k.push(this.K); return n; }
  // (the same point once more, u metres further on along the picture: where something round comes back to where it started)
  again(a, u) { const n = this.p.length / 3; for (const [A, k] of [[this.p, 3], [this.n, 3], [this.u, 2], [this.c, 3], [this.l, 1], [this.k, 1]]) for (let i = 0; i < k; i++) A.push(A[a * k + i]); this.u[n * 2] += u / this.M; return n; }
  // (whichever way round its corners are given, a triangle's seen from the side its first corner's normal points)
  t(a, b, c) { const p = this.p, n = this.n, o = a * 3, q = b * 3, r = c * 3, ux = p[q] - p[o], uy = p[q + 1] - p[o + 1], uz = p[q + 2] - p[o + 2], vx = p[r] - p[o], vy = p[r + 1] - p[o + 1], vz = p[r + 2] - p[o + 2]; const f = (uy * vz - uz * vy) * (n[o] + n[q] + n[r]) + (uz * vx - ux * vz) * (n[o + 1] + n[q + 1] + n[r + 1]) + (ux * vy - uy * vx) * (n[o + 2] + n[q + 2] + n[r + 2]); if (f >= 0) this.i.push(a, b, c); else this.i.push(a, c, b); }
  q(a, b, c, d) { this.t(a, b, c); this.t(a, c, d); }
  face(P, N, s = 1, w = null, h = null) { const S = Array.isArray(s) ? s : [s, s, s, s], W = w ?? Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]), H = h ?? Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]); const [a, b, c, d] = P.map((p, i) => this.v(p[0], p[1], p[2], N[0], N[1], N[2], S[i], i === 1 || i === 2 ? W : 0, i > 1 ? H : 0)); this.q(a, b, c, d); }
  box(x, y, z, w, h, d, { ry = 0, foot = 1, ends = true, under = false } = {}) { const c = Math.cos(ry), s = Math.sin(ry), a = w / 2, b = d / 2, y0 = y - h / 2, y1 = y + h / 2, P = (q, r, e) => [x + q * c + r * s, e, z - q * s + r * c], S = [foot, foot, 1, 1];
    this.face([P(-a, b, y0), P(a, b, y0), P(a, b, y1), P(-a, b, y1)], [s, 0, c], S); this.face([P(a, -b, y0), P(-a, -b, y0), P(-a, -b, y1), P(a, -b, y1)], [-s, 0, -c], S);
    if (ends) { this.face([P(a, b, y0), P(a, -b, y0), P(a, -b, y1), P(a, b, y1)], [c, 0, -s], S); this.face([P(-a, -b, y0), P(-a, b, y0), P(-a, b, y1), P(-a, -b, y1)], [-c, 0, s], S); }
    this.face([P(-a, b, y1), P(a, b, y1), P(a, -b, y1), P(-a, -b, y1)], [0, 1, 0], 1.06); if (under) this.face([P(-a, -b, y0), P(a, -b, y0), P(a, b, y0), P(-a, b, y0)], [0, -1, 0], 0.6); }
  // a square thing built up from the ground (a pier, a tub, a lantern): [half as wide, how high, shade]...
  square(x, z, R, y = 0) { let v = 0; for (let j = 0; j + 1 < R.length; j++) { const [a, ya, sa = 1] = R[j], [b, yb, sb = 1] = R[j + 1], dy = yb - ya, dr = b - a, l = Math.hypot(dy, dr); if (l < 1e-5) continue; const ny = -dr / l, nr = dy / l; for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const f = (r, t, h) => [x + s * r + c * t * r, y + h, z + c * r - s * t * r], P = [f(a, -1, ya), f(a, 1, ya), f(b, 1, yb), f(b, -1, yb)], N = [s * nr, ny, c * nr], I = P.map((p, i) => this.v(p[0], p[1], p[2], N[0], N[1], N[2], i < 2 ? sa : sb, (i === 1 || i === 2 ? 1 : -1) * (i < 2 ? a : b) + 3 * (c ? 0 : 1), v + (i > 1 ? l : 0))); this.q(...I); } v += l; } }
  // ...and a round one
  turned(x, z, R, n = 12, y = 0) { const rows = R.map(([r, h, s = 1], j) => { const a = R[Math.max(0, j - 1)], b = R[Math.min(R.length - 1, j + 1)], dy = b[1] - a[1], dr = b[0] - a[0], row = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; row.push(this.v(x + Math.cos(t) * r, y + h, z + Math.sin(t) * r, Math.cos(t) * dy, -dr, Math.sin(t) * dy, s, t * r, h)); } return row; }); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { if (R[j][0] > 1e-4) this.t(rows[j][i], rows[j][i + 1], rows[j + 1][i]); if (R[j + 1][0] > 1e-4) this.t(rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]); } }
  // a round bar standing up
  bar(x, z, y0, y1, r, n = 5) { let a = -1, b = -1; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2 + 0.5, c = Math.cos(t), s = Math.sin(t), q = this.v(x + c * r, y0, z + s * r, c, 0, s, 0.82, 0, y0), w = this.v(x + c * r, y1, z + s * r, c, 0, s, 1, 0, y1); if (i) this.q(a, q, w, b); a = q; b = w; } }
  // a hoop, facing you; f: how thick
  hoop(x, y, z, R, f, n = 12, m = 3, z1 = f) { const rows = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), row = []; for (let j = 0; j < m; j++) { const q = j / m * Math.PI * 2 + Math.PI / 2, a = Math.cos(q), b = Math.sin(q); row.push(this.v(x + c * (R + a * f), y + s * (R + a * f), z + b * z1, c * a, s * a, b)); } rows.push(row); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.q(rows[i][j], rows[(i + 1) % n][j], rows[(i + 1) % n][(j + 1) % m], rows[i][(j + 1) % m]); }
  // a rail across that follows a line: f(x) its middle
  rail(X, f, h, d, z) { let P = null; for (const x of X) { const y = f(x), e = 0.01, k = (f(x + e) - f(x - e)) / (2 * e), Q = [[-d / 2, -h / 2, 0, 0, -1, 1], [-d / 2, h / 2, 0, 0, -1, 1], [d / 2, h / 2, 0, 0, 1, 1], [d / 2, -h / 2, 0, 0, 1, 1], [-d / 2, h / 2, -k, 1, 0, 1.08], [d / 2, h / 2, -k, 1, 0, 1.08], [-d / 2, -h / 2, k, -1, 0, 0.55], [d / 2, -h / 2, k, -1, 0, 0.55]].map(([a, b, nx, ny, nz, s]) => this.v(x, y + b, z + a, nx, ny, nz, s, x, a + b)); if (P) for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7]]) this.q(P[a], Q[a], Q[b], P[b]); P = Q; } }
  // something rounded and lumpy; tip: turned in the plane facing you (its picture's laid over it from the top, like a cloth: no pinch where you look down on it)
  blob(x, y, z, rx, ry, rz, n = 10, m = 6, wob = 0, rnd = null, tip = 0, low = 0.55) { const c = Math.cos(tip), s = Math.sin(tip), rows = []; for (let j = 0; j <= m; j++) { const a = j / m * Math.PI, y1 = -Math.cos(a), r = Math.sin(a), row = []; for (let i = 0; i <= n; i++) { if (i === n) { row.push(row[0]); break; } const t = (i + (j & 1) / 2) / n * Math.PI * 2, k = 1 + (rnd ? (rnd() - 0.5) * wob : 0), px = Math.cos(t) * r * rx * k, py = y1 * ry * k, pz = Math.sin(t) * r * rz * k, nx = Math.cos(t) * r / rx, ny = y1 / ry, nz = Math.sin(t) * r / rz; row.push(this.v(x + px * c - py * s, y + px * s + py * c, z + pz, nx * c - ny * s, nx * s + ny * c, nz, (low + (1 - low) * (y1 * 0.5 + 0.5)) * (rnd ? 0.8 + rnd() * 0.4 : 1), (Math.PI - a) * Math.cos(t) * rx, (Math.PI - a) * Math.sin(t) * rx)); } rows.push(row); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (j) this.t(rows[j][i], rows[j][i + 1], rows[j + 1][i]); if (j < m - 1) this.t(rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]); } }
  dot(x, y, z, r) { const V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(([a, b, c]) => this.v(x + a * r, y + b * r, z + c * r, a, b, c)); for (const a of [0, 1]) for (const b of [2, 3]) for (const c of [4, 5]) this.t(V[a], V[b], V[c]); }
  wheel(x, y, z, r, w, n = 14) { const rim = []; for (const [q, s] of [[w / 2, 1], [-w / 2, -1]]) { const m = this.v(x, y, z + q, 0, 0, s, 0.8), R = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; R.push(this.v(x + Math.cos(t) * r, y + Math.sin(t) * r, z + q, 0, 0, s)); } for (let i = 0; i < n; i++) this.t(m, R[i], R[(i + 1) % n]); rim.push(q); } let a, b; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), p = this.v(x + c * r, y + s * r, z + rim[0], c, s, 0, 0.9), q = this.v(x + c * r, y + s * r, z + rim[1], c, s, 0, 0.9); if (i) this.q(a, p, q, b); a = p; b = q; } }
  geo(name) { let q; for (const J = this.baked(name); !(q = J.next()).done;); return q.value; }
  // (the same, stopping for breath: a big one's several thousandths of a second)
  *baked(name) { const g = new THREE.BufferGeometry(), n = this.p.length / 3, N = new Int8Array(n * 4), W = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127); W[i * 4] = this.l[i]; W[i * 4 + 1] = this.k[i]; } const ib = new THREE.InterleavedBuffer(W, 4); yield;
    for (const [k, a, z] of [['position', this.p, 3], ['uv', this.u, 2], ['color', this.c, 3]]) { g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); yield; }
    g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('lay', new THREE.InterleavedBufferAttribute(ib, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(ib, 1, 1)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); yield; g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true; g.name = name; this.p = this.n = this.u = this.c = this.i = null; return g; }
}
export const spread = (a, b, step) => { const n = Math.max(1, Math.round((b - a) / step)), L = []; for (let i = 0; i <= n; i++) L.push(a + (b - a) * i / n); return L; };
const bars = (a, b) => { const n = Math.max(1, Math.round((b - a) / PITCH)), p = (b - a) / n; return { n, p, at: (i) => a + (i + 0.5) * p }; };

// ---------------------------------------------------------------- the pieces
function pier(B, x, fine) {
  B.pen('kerb', STONE, 0, 1.25).square(x, 0, [[0.39, 0, 0.62], [0.39, 0.27, 1], [0.375, 0.30, 1.05], [PIER, 0.33, 1.05]]);
  B.pen('stone', STONE, 0, 1.18).square(x, 0, [[PIER, 0.33, 0.86], [PIER, 0.9, 1], [PIER, 2.18, 1]]);
  B.pen('kerb', CAP, 0, 1.3).square(x, 0, fine ? [[0.335, 2.18, 0.7], [0.335, 2.23, 1], [0.35, 2.25, 0.75], [0.43, 2.30, 0.7], [0.43, 2.365, 1], [0.415, 2.38, 1.06], [0.16, 2.47, 1.08], [0.16, 2.5, 1], [0, 2.5, 1]] : [[0.335, 2.18, 0.75], [0.43, 2.30, 0.75], [0.43, 2.37, 1], [0.16, 2.47, 1.08], [0, 2.48, 1]]);
  if (fine) B.square(x, 0, [[PIER, 2.182, 0.6], [0.335, 2.18, 0.6]]);
  // the lantern
  const y = 2.5, m = GREY; if (fine) B.pen('plain', m, 6).square(x, 0, [[0.125, 0, 0.8], [0.125, 0.025], [0.06, 0.05], [0.06, 0.075], [0.115, 0.085], [0.115, 0.105], [0.1, 0.106]], y);
  B.pen('plain', 0xffc26a, 7).square(x, 0, [[0.082, 0.1, 0.85], [0.095, 0.22, 1.25], [0.108, 0.385, 0.8]], y);
  if (fine) { B.pen('plain', m, 6); for (const a of [-1, 1]) for (const b of [-1, 1]) { const w = 0.009; for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const f = (r, t, h) => [x + a * r + s * w + c * t * w, y + h, b * r + c * w - s * t * w]; B.face([f(0.088, -1, 0.1), f(0.088, 1, 0.1), f(0.114, 1, 0.39), f(0.114, -1, 0.39)], [s, 0, c]); } }
    for (const [c, s] of [[1, 0], [0, 1]]) for (const k of [1, -1]) B.box(x + s * k * 0.1, y + 0.25, c * k * 0.1, 0.008, 0.29, 0.008, { ry: c ? 0 : Math.PI / 2, ends: true }); }
  B.pen('plain', m, 6).square(x, 0, fine ? [[0.11, 0.385, 0.6], [0.155, 0.388, 0.7], [0.155, 0.405], [0.075, 0.475, 1.05], [0.05, 0.478], [0.05, 0.51], [0.062, 0.518], [0.062, 0.53], [0, 0.548]] : [[0.155, 0.385, 0.7], [0.155, 0.405], [0.06, 0.48], [0.055, 0.53], [0, 0.545]], y); if (fine) B.turned(x, 0, [[0.008, 0.54], [0.012, 0.556], [0.022, 0.572], [0.024, 0.588], [0.014, 0.606], [0.004, 0.622], [0, 0.64]], 8, y);
}
function wing(B, P, k, fine) {
  const L = P.xb - P.xa, m = k * (P.xa + P.xb) / 2, endX = k * (P.xb - 0.2), a = P.xa, b = P.xb - 0.4, X = spread(a, b, fine ? 0.16 : 0.7).filter(x => fine || true);
  B.pen('stone', STONE, 0, 1.16).box(m, 0.23, 0, L, 0.46, 0.26, { foot: 0.66, ends: false });
  B.pen('kerb', CAP, 0, 1.3); if (fine) { const q = (r, y) => [r, y]; void q; B.box(m, 0.505, 0, L, 0.07, 0.35, { ends: false, under: true }); B.box(m, 0.55, 0, L, 0.022, 0.29, { ends: false }); } else B.box(m, 0.51, 0, L, 0.09, 0.34, { ends: false });
  // the post at the far end, a ball on it
  B.pen('stone', STONE, 0, 1.18).square(endX, 0, [[0.2, 0, 0.66], [0.2, 0.4, 1], [0.2, 1.62, 1]]); B.pen('kerb', CAP, 0, 1.3).square(endX, 0, [[0.2, 1.62, 0.7], [0.265, 1.66, 0.72], [0.265, 1.715, 1], [0.1, 1.765, 1.08], [0.06, 1.78, 1], [0.06, 1.8, 1]]);
  B.turned(endX, 0, fine ? [[0.05, 1.79, 0.7], [0.075, 1.8, 0.8], [0.11, 1.83, 0.85], [0.13, 1.88, 0.95], [0.13, 1.92, 1], [0.105, 1.975, 1.05], [0.055, 2.01, 1.08], [0, 2.02, 1.08]] : [[0.05, 1.79, 0.8], [0.13, 1.89, 0.95], [0.07, 2.0, 1.05], [0, 2.02, 1.05]], fine ? 16 : 6);
  // the rails: two along the top with rings between, one along the bottom
  B.pen('plain', GREY, 6); const top = (x) => wingTop(x, P), S = X.map(x => k * x); B.rail(S, x => top(x) - 0.018, 0.036, fine ? 0.05 : 0.045, 0); B.rail(S, x => top(x) - 0.145, 0.024, 0.032, 0); B.rail([k * a, k * b], () => 0.655, 0.03, 0.032, 0);
  if (!fine) return;
  for (const x of posts(P)) { B.box(k * x, (0.56 + top(x) + 0.03) / 2, 0, 0.055, top(x) + 0.03 - 0.56, 0.055, { foot: 0.8 }); B.square(k * x, 0, [[0.036, 0, 0.7], [0.036, 0.012], [0.012, 0.022], [0.012, 0.03]], top(x) + 0.03); B.dot(k * x, top(x) + 0.078, 0, 0.026); B.square(k * x, 0, [[0.055, 0, 0.8], [0.055, 0.01], [0.03, 0.014]], 0.561); }
}
const posts = (P) => { const a = P.xa + 1.55, b = P.xb - 0.4, n = Math.max(1, Math.round((b - a) / 2.2)), L = []; for (let i = 0; i < n; i++) L.push(a + (b - a) * i / n); return L; };
function* wingBars(B, P, k) { B.pen('plain', GREY, 6); const Q = bars(P.xa, P.xb - 0.4), C = posts(P); for (let i = 0; i < Q.n; i++) { const x = Q.at(i), t = wingTop(x, P); if (C.every(c => Math.abs(c - x) > 0.045)) B.bar(k * x, 0, 0.665, t - 0.15, INK / 2); if (!(i & 1) && C.every(c => Math.abs(c - x) > 0.07)) B.hoop(k * x, t - 0.0845, 0, 0.0415, 0.0055, 10, 3); if (i % 20 === 19) yield; } }
// a tub with a clipped ball in it, a few lights
function tub(B, x, z, rnd) { B.pen('plain', GREY, 6).square(x, z, [[0.19, 0, 0.7], [0.225, 0.41, 1], [0.24, 0.415], [0.24, 0.455, 1.05], [0.205, 0.456], [0.2, 0.4, 0.5]]); B.pen('mud', 0xffffff, 0, 0.8).face([[x - 0.2, 0.4, z + 0.2], [x + 0.2, 0.4, z + 0.2], [x + 0.2, 0.4, z - 0.2], [x - 0.2, 0.4, z - 0.2]], [0, 1, 0]);
  const y = 0.74, R = 0.33; B.pen('hedge', 0xc4dc9c, 0, 1.9).blob(x, y, z, R, R, R, 16, 10, 0.075, rnd, 0, 0.35); B.pen('plain', 0xffdc9a, 7); for (let i = 0; i < 26; i++) { const h = 1 - (i + 0.5) / 26 * 1.75, r = Math.sqrt(1 - h * h), t = i * 2.4; B.dot(x + Math.cos(t) * r * R * 1.01, y + h * R * 1.01, z + Math.sin(t) * r * R * 1.01, 0.009); } }
function posts2(B, P, fine) {      // (the speaker to buzz in at, on the driver's side; and how fast you may go)
  const x = P.h + 0.62, z = 3.1, a = -0.55; B.pen('plain', GREY, 6); B.box(x, 0.62, z, 0.11, 1.24, 0.09, { ry: a, foot: 0.7 }); if (fine) B.square(x, z, [[0.11, 0, 0.8], [0.11, 0.012], [0.06, 0.016]]); B.box(x, 1.22, z, 0.21, 0.4, 0.1, { ry: a, under: true }); if (fine) { const s = Math.sin(a), c = Math.cos(a); B.box(x + 0.02 * s, 1.435, z + 0.02 * c, 0.25, 0.022, 0.16, { ry: a, under: true }); }
  const q = -(P.h + 0.62), w = 2.4; if (fine) { B.pen('plain', STEEL, 6).bar(q, w, 0, 1.98, 0.03, 10); B.turned(q, w, [[0.03, 0.0], [0.034, 0.0], [0.034, 0.012], [0, 0.018]], 10, 1.98); } else B.pen('plain', STEEL, 6).box(q, 1, w, 0.055, 2, 0.055);
  B.pen('plain', 0x9aa0a4, 0); const m = B.v(q, 1.72, w + 0.036, 0, 0, -1), R = []; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; R.push(B.v(q + Math.cos(t) * 0.235, 1.72 + Math.sin(t) * 0.235, w + 0.036, 0, 0, -1)); } for (let i = 0; i < 24; i++) B.t(m, R[i], R[(i + 1) % 24]);
}
const SIGN = { w: 2.5, h: 0.64, y: 1.03, z: 0.075 }, signX = (P) => -(P.xa + 1.55 + Math.min(4.3, P.xb - P.xa - 2) / 2 + 0.25);
function name(B, P, fine) { const x = signX(P); B.pen('plain', 0x2e3338, 6).box(x, SIGN.y, SIGN.z - 0.02, SIGN.w, SIGN.h, 0.034, { under: true }); if (!fine) return; B.pen('plain', STEEL, 6); for (const a of [-1, 1]) for (const b of [-1, 1]) B.wheel(x + a * (SIGN.w / 2 - 0.05), SIGN.y + b * (SIGN.h / 2 - 0.05), SIGN.z, 0.013, 0.014, 10); }

// a leaf: from where they meet (0) to its tail, the way it runs back. The other's the same one turned about
function* leafFrame(B, L, fine) {
  const top = (x) => leafTop(x, L), a = 0.004, X = spread(a, L, fine ? 0.14 : 0.75); B.pen('plain', GREY, 6);
  for (const [x, t] of [[a + 0.035, top(0)], [L - 0.035, top(L)]]) B.box(x, (0.1 + t) / 2, 0, 0.07, t - 0.1, 0.062, { foot: 0.85 });
  B.box((a + L) / 2, 0.16, 0, L - a, 0.1, 0.062, { ends: false, foot: 0.8, under: true }); B.rail(X, x => top(x) - 0.02, 0.04, 0.062, 0); B.rail(X, x => top(x) - 0.162, 0.026, 0.036, 0); B.box((a + L) / 2, 0.94, 0, L - a - 0.14, 0.034, 0.036, { ends: false, under: true });
  if (!fine) return; yield;
  B.pen('plain', STEEL, 6); for (const z of [0.036, -0.036]) B.box(L / 2, 0.125, z, L - 0.1, 0.022, 0.01, { ends: false });      // (the rack the motor drives)
  for (const x of [0.45, L - 0.45]) { B.pen('plain', GREY, 6).box(x, 0.125, 0, 0.24, 0.06, 0.085, { under: true }); B.pen('plain', STEEL, 6).wheel(x - 0.055, 0.052, 0, 0.044, 0.03); B.wheel(x + 0.055, 0.052, 0, 0.044, 0.03); }
  // the lock, a handle each side, the soft edge where they meet; a cap on each stile
  B.pen('plain', 0x2a2e32, 6).box(0.075, 1.12, 0, 0.13, 0.25, 0.078, { under: true }); B.pen('plain', 0xb9bec2, 6); for (const s of [1, -1]) { B.box(0.075, 1.16, s * 0.042, 0.03, 0.12, 0.006); B.box(0.075, 1.17, s * 0.058, 0.018, 0.018, 0.03, { under: true }); B.box(0.13, 1.17, s * 0.074, 0.128, 0.018, 0.014, { under: true }); B.wheel(0.075, 1.065, s * 0.041, 0.012, 0.006, 10); }
  B.pen('plain', 0x141618, 0).box(0.002, 1.2, 0, 0.012, 1.9, 0.03); B.pen('plain', GREY, 6); for (const [x, t] of [[a + 0.035, top(0)], [L - 0.035, top(L)]]) { B.square(x, 0, [[0.042, 0, 0.7], [0.042, 0.012], [0.014, 0.024], [0.014, 0.034]], t); B.turned(x, 0, [[0.012, 0.03], [0.026, 0.044], [0.031, 0.062], [0.025, 0.08], [0.01, 0.09], [0, 0.092]], 10, t); }
  yield; yield* wreath(B, L * 0.52, 1.375, seeded(41));
}
function* leafBars(B, L) { const top = (x) => leafTop(x, L), Q = bars(0.074, L - 0.07); B.pen('plain', GREY, 6);
  for (let i = 0; i < Q.n; i++) { const x = Q.at(i), t = top(x); B.bar(x, 0, 0.21, t - 0.17, INK / 2); if (i) B.bar(x - Q.p / 2, 0, 0.21, 0.925, INK * 0.42); B.hoop(x, t - 0.0955, 0, 0.0445, 0.006, 11, 3); if (i & 1) B.turned(x, 0, [[0.008, -0.022], [0.0165, -0.009], [0.0165, 0.009], [0.008, 0.022]], 5, 1.02); if (i % 8 === 7) yield; } }
// a Christmas wreath: fir, berries, a few baubles, a red bow (the same from both sides)
function* wreath(B, x, y, rnd) {
  const R = 0.265, r = 0.062, n = 22, m = 7, rows = []; B.pen('hedge', 0x9fc08a, 0, 1.5); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), row = []; for (let j = 0; j < m; j++) { const q = j / m * Math.PI * 2, k = r * (0.82 + rnd() * 0.36), a = Math.cos(q), b = Math.sin(q); row.push(B.v(x + c * (R + a * k), y + s * (R + a * k), b * k * 1.05, c * a, s * a, b, 0.55 + rnd() * 0.5, t * 0.5, q * 0.1)); } row.push(B.again(row[0], 0)); B.u[row[m] * 2 + 1] += 0.1 * Math.PI * 2 / B.M; rows.push(row); } rows.push(rows[0].map(a => B.again(a, Math.PI))); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) B.q(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
  yield; B.pen('plain', 0x2f5a2c, 0); for (let i = 0; i < 190; i++) { const t = rnd() * 6.283, q = rnd() * 6.283, c = Math.cos(t), s = Math.sin(t), a = Math.cos(q), b = Math.sin(q), N = [c * a, s * a, b * 1.2], k = r * 0.8, p = [x + c * (R + a * k), y + s * (R + a * k), b * k], l = 0.045 + rnd() * 0.04, sw = 0.7 + rnd() * 0.5, d = [N[0] - s * sw, N[1] + c * sw, N[2] * 0.9], dl = Math.hypot(...d), w = 0.0065, e = [c * w * 1.2, s * w * 1.2, w * (rnd() - 0.5)], h = 0.55 + rnd() * 0.95, A = [p[0] + e[0], p[1] + e[1], p[2] + e[2]], C = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], T = [p[0] + d[0] / dl * l, p[1] + d[1] / dl * l, p[2] + d[2] / dl * l];
    const v = (o, g) => B.v(o[0], o[1], o[2], N[0], N[1], N[2] + (N[2] < 0 ? -0.4 : 0.4), g); const g0 = v(A, h * 0.6), g1 = v(C, h * 0.6), g2 = v(T, h * 1.5); B.i.push(g0, g1, g2, g0, g2, g1); }
  yield; for (const f of [1, -1]) { for (let i = 0; i < 7; i++) { const t = i / 7 * 6.283 + 0.35; if (Math.sin(t) < -0.8) continue; if (i % 2) { B.pen('plain', 0xd9a441, 6, 1.1).blob(x + Math.cos(t) * R, y + Math.sin(t) * R, f * 0.062, 0.027, 0.027, 0.027, 8, 6); } else { B.pen('plain', 0xb3121a, 0, 1.1); for (const [a, b] of [[0, 0], [0.021, 0.012], [0.003, 0.025]]) B.dot(x + Math.cos(t) * R + a, y + Math.sin(t) * R + b, f * (0.066 + a), 0.013); } }
    // the bow, at the bottom
    const bx = x, by = y - R - 0.005, bz = f * 0.082; B.pen('plain', 0xa80f18, 0, 1.15); for (const s of [1, -1]) { B.blob(bx + s * 0.075, by + 0.018, bz, 0.076, 0.042, 0.024, 10, 6, 0, null, s * 0.3, 0.5); B.pen('plain', 0x5e060c, 0); B.blob(bx + s * 0.088, by + 0.02, bz + f * 0.012, 0.043, 0.02, 0.0165, 8, 4, 0, null, s * 0.3, 0.8); B.pen('plain', 0xa80f18, 0, 1.15);
      const e = s * 0.075, P = [[bx, by, bz], [bx + s * 0.026, by - 0.012, bz], [bx + e + s * 0.03, by - 0.185, bz + f * 0.012], [bx + e - s * 0.012, by - 0.16, bz + f * 0.016], [bx + e - s * 0.034, by - 0.2, bz + f * 0.012]]; const V = P.map((p, i) => B.v(p[0], p[1], p[2], s * 0.25, 0.1, f, i < 2 ? 0.7 : 1)); B.t(V[0], V[1], V[3]); B.t(V[1], V[2], V[3]); B.t(V[0], V[3], V[4]); }
    B.blob(bx, by + 0.006, bz + f * 0.012, 0.024, 0.026, 0.02, 8, 5); } }
// what the leaves run on, and what keeps them upright
function works(B, P) {
  B.pen('plain', STEEL, 6).box(0, 0.004, BACK, 2 * P.h, 0.008, 0.1, { ends: false }); B.box(0, 0.007, BACK, 2 * P.h, 0.014, 0.016, { ends: false });
  for (const k of [1, -1]) { const a = P.h + 0.13, b = P.h + P.leaf + 0.42; B.pen('kerb', STONE, 0, 1.05).box(k * (a + b) / 2, 0.011, BACK, b - a, 0.022, 0.36); B.pen('plain', STEEL, 6).box(k * (a + b) / 2, 0.026, BACK, b - a - 0.1, 0.008, 0.1); B.box(k * (a + b) / 2, 0.036, BACK, b - a - 0.1, 0.014, 0.016); }
  for (const k of [1, -1]) { const x = k * (P.h + 0.47); B.pen('plain', GREY, 6); for (const s of [0.092, -0.092]) { B.box(x, 0.62, BACK + s, 0.06, 1.24, 0.06, { foot: 0.75 }); B.box(x, 0.94, BACK + s * 0.6, 0.05, 0.05, 0.045); }
    B.pen('plain', 0x4a5056, 0); B.box(k * (P.h + 1.35), 0.29, BACK - 0.2, 0.34, 0.58, 0.24, { foot: 0.7 }); B.pen('plain', 0x2a2e32, 0).box(k * (P.h + 1.35), 0.6, BACK - 0.2, 0.37, 0.05, 0.27, { under: true });
    B.pen('plain', 0x15171a, 0).box(k * (P.px - PIER - 0.012), 0.55, 0.1, 0.03, 0.09, 0.05, { under: true }); B.pen('plain', 0xff3a20, 7).box(k * (P.px - PIER - 0.029), 0.565, 0.1, 0.004, 0.012, 0.012); } }

// ---------------------------------------------------------------- the signs and the strips of bars: one shape, one material
const SHEET = { name: [0, 0, 1024, 262], five: [4, 270, 236, 236], call: [256, 270, 118, 236] };
function sheet() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#2b3035'; g.fillRect(0, 0, 1024, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
  { const G = g.createLinearGradient(0, 0, 0, 262); G.addColorStop(0, '#363c42'); G.addColorStop(1, '#272c30'); g.fillStyle = G; g.fillRect(0, 0, 1024, 262); g.strokeStyle = '#b9a77f'; g.lineWidth = 3; g.strokeRect(20, 20, 984, 222); g.lineWidth = 1.5; g.strokeRect(29, 29, 966, 204);
    // (raised brass letters, spaced out by hand: a canvas can't be relied on to)
    const T = 'SANDY BAY', gap = 17; let s = 136; const font = () => { g.font = `600 ${s}px Georgia, "Times New Roman", "Noto Serif", serif`; }; font(); const wide = () => [...T].reduce((a, c) => a + (c === ' ' ? s * 0.42 : g.measureText(c).width + gap), -gap); while (wide() > 870) { s -= 2; font(); } const L = 512 - wide() / 2, brass = g.createLinearGradient(0, 70, 0, 180); brass.addColorStop(0, '#f6ead0'); brass.addColorStop(0.5, '#e0cb9c'); brass.addColorStop(1, '#b89a62'); g.textAlign = 'left';
    for (const [dx, dy, f] of [[5, 7, 'rgba(0,0,0,.5)'], [2.5, 3.5, '#6d5a36'], [0, 0, brass]]) { let x = L; g.fillStyle = f; for (const c of T) { if (c === ' ') { x += s * 0.42; continue; } g.fillText(c, x + dx, 122 + dy); x += g.measureText(c).width + gap; } }
    // (a little wave under it, and the sun on it)
    g.strokeStyle = '#d6bf8d'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(512 + d * 62, 207); g.lineTo(512 + d * 300, 207); g.stroke(); } g.beginPath(); for (let x = -44; x <= 44; x += 2) { const y = 211 + Math.sin(x / 44 * Math.PI * 2) * 4.5; x === -44 ? g.moveTo(512 + x, y) : g.lineTo(512 + x, y); } g.stroke(); g.beginPath(); g.arc(512, 203, 12, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.textAlign = 'center'; }
  { const [x, y, w] = SHEET.five, c = x + w / 2, d = y + w / 2; g.clearRect(x - 4, y - 4, w + 8, w + 8); g.fillStyle = '#f4f4f1'; g.beginPath(); g.arc(c, d, w / 2 - 1, 0, 7); g.fill(); g.strokeStyle = '#c8102e'; g.lineWidth = 27; g.beginPath(); g.arc(c, d, w / 2 - 18, 0, 7); g.stroke(); g.fillStyle = '#15181a'; g.font = '700 142px Arial, Helvetica, sans-serif'; g.fillText('5', c, d + 6); }
  { const [x, y, w, h] = SHEET.call, c = x + w / 2; const G = g.createLinearGradient(x, y, x + w, y + h); G.addColorStop(0, '#c9ced2'); G.addColorStop(0.5, '#a9afb4'); G.addColorStop(1, '#8d9499'); g.fillStyle = '#1d2023'; g.fillRect(x, y, w, h); g.fillStyle = G; g.fillRect(x + 5, y + 5, w - 10, h - 10); g.fillStyle = '#23272b'; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(c + (i - 3) * 9, y + 22 + j * 9, 2.6, 0, 7); g.fill(); }
    g.fillStyle = '#2a3036'; g.font = '700 17px Arial, sans-serif'; for (let i = 0; i < 12; i++) { const a = c + (i % 3 - 1) * 29, b = y + 82 + Math.floor(i / 3) * 27; g.fillStyle = '#eceef0'; g.fillRect(a - 12, b - 11, 24, 22); g.fillStyle = '#20252a'; g.fillText('123456789*0#'[i], a, b + 1); }
    g.fillStyle = '#eceef0'; g.beginPath(); g.arc(c, y + 201, 19, 0, 7); g.fill(); g.strokeStyle = '#2f8fd8'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#20252a'; g.lineWidth = 3; g.beginPath(); g.arc(c, y + 199, 8, Math.PI, 0); g.lineTo(c + 11, y + 206); g.lineTo(c - 11, y + 206); g.lineTo(c - 8, y + 199); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.keep = true; return t;
}
// (map: the signs; hex: the bars' colour; run: how far back sliding leaves are, in metres. What each corner is, its `bar`: x along the strip in bars, y how much of it's bar (or
// how far up a ring's band, or how yellow paint is), z which leaf it slides with, w its kind: 0 a sign, 1 bars, 2 and 3 rings, 5 clear glass, 6 worn paint. `ax`: which way the strip runs)
export function haze(map, hex = GREY, run = { value: 0 }) {
  const m = new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }); m.name = 'park: gate signs'; m.userData.eyeOwn = true; m.userData.keep = true; const ink = { value: new THREE.Color(hex) };
  m.onBeforeCompile = (sh) => { sh.uniforms.uInk = ink; sh.uniforms.uRun = run;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bar; attribute vec2 ax; uniform float uRun; varying vec3 vBar; varying vec2 vSl;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += bar.z * uRun; vBar = bar.xyw;').replace('#include <project_vertex>', '#include <project_vertex>\nvSl = vec2( dot( mvPosition.xyz, mat3( modelViewMatrix ) * vec3( - ax.y, 0.0, ax.x ) ), dot( mvPosition.xyz, mat3( modelViewMatrix ) * vec3( ax.x, 0.0, ax.y ) ) );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uInk; varying vec3 vBar; varying vec2 vSl; float ink( float x, float d ) { return floor( x ) * d + clamp( fract( x ) - 0.5 + d * 0.5, 0.0, d ); }')
      // (how much of this dot is bar: a round bar looks as wide from any side, but at a slant there's less gap between it and the next)
      .replace('#include <map_fragment>', `if ( vBar.z > 5.5 ) diffuseColor = vec4( mix( vec3( 0.84, 0.88, 0.93 ), vec3( 0.86, 0.66, 0.37 ), vBar.y ), texture2D( map, vMapUv ).r );
        else if ( vBar.z > 4.5 ) { float f = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); diffuseColor = vec4( 0.72, 0.8, 0.86, 0.12 + 0.62 * f * f * f ); }
        else if ( vBar.z > 0.5 ) { float cs = abs( vSl.x ) / max( 1e-3, length( vSl ) ), w = max( fwidth( vBar.x ), 1e-4 ), a;
        if ( vBar.z < 1.5 ) { float d = min( 1.0, vBar.y / max( 0.02, cs ) ); a = ( ink( vBar.x + w * 0.5, d ) - ink( vBar.x - w * 0.5, d ) ) / w; }
        else { vec3 k = vBar.z < 2.5 ? vec3( 1.1, 0.42, 0.06 ) : vec3( 0.485, 0.207, 0.03 ); float r = abs( length( vec2( fract( vBar.x ) - 0.5, ( vBar.y - 0.5 ) * k.x ) ) - k.y );      // (rings: how far across the band is, how big and how thick they are, in the space one has)
          a = mix( clamp( ( k.z - r ) / w + 0.5, 0.0, 1.0 ) * min( 1.0, 2.0 * k.z / w ), min( 1.0, 12.57 * k.y * k.z / k.x / max( 0.3, cs ) ), smoothstep( 0.25, 0.8, w ) ); }
        diffuseColor = vec4( uInk, clamp( a, 0.0, 1.0 ) ); if ( diffuseColor.a < 0.004 ) discard; } else {
        #include <map_fragment>
        }`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif ( vBar.z > 0.5 ) normal = normalize( vNormal );'); };      // (a round bar's as light from inside as from out)
  m.customProgramCacheKey = () => 'park-gate-7'; return m;
}
export class Flat {      // (the shape for those)
  constructor() { this.p = []; this.n = []; this.u = []; this.b = []; this.a = []; this.i = []; }
  sign([x, y, w, h], cx, cy, cz, W, H, ry = 0) { const c = Math.cos(ry), s = Math.sin(ry), o = this.p.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.p.push(cx + a * W / 2 * c, cy + b * H / 2, cz - a * W / 2 * s); this.n.push(s, 0, c); this.u.push((x + (a + 1) / 2 * w) / 1024, 1 - (y + (1 - b) / 2 * h) / 512); this.b.push(0, 0, 0, 0); this.a.push(1, 0); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // bars (or, kind 2 and 3, rings: the leaves' and the railings') from x0 to x1 (k: 1 or -1, which side), y0(x) to y1(x); per: how many to a metre; ink: how much of it's bar; side: slides with that leaf
  strip(x0, x1, y0, y1, z, per, ink, k, side = 0, n = 1, kind = 1) { let P = -1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, o = this.p.length / 3; for (const e of [0, 1]) { this.p.push(k * x, (e ? y1 : y0)(x), z); this.n.push(0, 0.55, 0.83); this.u.push(0, 0); this.b.push((x - x0) * per, kind > 1 ? e : ink, side, kind); this.a.push(1, 0); } if (i) this.i.push(P, o, o + 1, P, o + 1, P + 1); P = o; } }
  geo(more) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('bar', new THREE.Float32BufferAttribute(this.b, 4)); g.setAttribute('ax', new THREE.Float32BufferAttribute(this.a, 2)); g.setIndex(this.i); g.computeBoundingSphere(); g.boundingSphere.radius += more; g.userData.keep = true; return g; }
}

// ---------------------------------------------------------------- the gates
export class Gate {
  constructor(root, g) {
    this.g = g; this.P = plan(g); this.root = root; this.open = 0; this.v = 0; this.hold = 0; this.near = false; this.fine = false; this.back = null; this.px = this.pz = null; this.speed = 0; this.run = { value: 0 }; this.dead = false; this.at = new THREE.Vector3(g.x, (g.y || 0) + 1, g.z);
    const R = this.group = new THREE.Group(), P = this.P; R.name = 'park: the gates'; R.position.set(g.x, g.y || 0, g.z); R.rotation.y = g.ry; R.matrixAutoUpdate = false; R.updateMatrix(); R.userData.live = R.userData.park = true; root.add(R); R.updateMatrixWorld(true);
    this.c = Math.cos(g.ry); this.s = Math.sin(g.ry); this.map = sheet(); this.mat = haze(this.map, GREY, this.run);
    const F = new Flat(); F.sign(SHEET.name, signX(P), SIGN.y, SIGN.z + 0.0, SIGN.w - 0.03, SIGN.h - 0.03); F.sign(SHEET.five, -(P.h + 0.62), 1.72, 2.4 + 0.042, 0.47, 0.47); { const a = -0.55; F.sign(SHEET.call, P.h + 0.62 + Math.sin(a) * 0.053, 1.22, 3.1 + Math.cos(a) * 0.053, 0.17, 0.35, a); } this.signs = F.i.length;
    for (const k of [1, -1]) { const Q = bars(0.074, P.leaf - 0.07), W = bars(P.xa, P.xb - 0.4), d = INK / PITCH, T = (x) => leafTop(x, P.leaf); F.strip(0.074, P.leaf - 0.07, () => 0.21, () => 0.925, BACK, 2 / Q.p, d * 1.85, k, k); F.strip(0.074, P.leaf - 0.07, () => 0.955, x => T(x) - 0.175, BACK, 1 / Q.p, d * 1.04, k, k, 8); F.strip(0.074, P.leaf - 0.07, x => T(x) - 0.15, x => T(x) - 0.04, BACK, 1 / Q.p, 0, k, k, 8, 2);
      F.strip(P.xa, P.xb - 0.4, () => 0.67, x => wingTop(x, P) - 0.155, 0, 1 / W.p, d, k, 0, 10); F.strip(P.xa, P.xb - 0.4, x => wingTop(x, P) - 0.133, x => wingTop(x, P) - 0.036, 0, 0.5 / W.p, 0, k, 0, 10, 3); }
    this.flat = this.add(new THREE.Mesh(F.geo(P.leaf), this.mat), 'park: gate signs'); this.flat.renderOrder = 2;
    { const B = new Bits(); for (const k of [1, -1]) { pier(B, k * P.px, false); wing(B, P, k, false); } name(B, P, false); posts2(B, P, false); const rnd = seeded(9); for (const k of [1, -1]) { B.pen('plain', GREY, 6).square(k * TUB(P), 0.66, [[0.19, 0, 0.7], [0.24, 0.455, 1], [0, 0.456]]); B.pen('hedge', 0xc4dc9c, 0, 1.9).blob(k * TUB(P), 0.74, 0.66, 0.33, 0.33, 0.33, 8, 6, 0.05, rnd, 0, 0.35); }
      const n = B.p.length / 3; for (const _ of leafFrame(B, P.leaf, false)) void _; const e = B.p.length / 3, off = e - n; for (let i = n; i < e; i++) B.p[i * 3 + 2] += BACK; const I = B.i.filter(q => q >= n); for (let i = n; i < e; i++) { B.p.push(-B.p[i * 3], B.p[i * 3 + 1], 2 * BACK - B.p[i * 3 + 2]); B.n.push(-B.n[i * 3], B.n[i * 3 + 1], -B.n[i * 3 + 2]); B.u.push(B.u[i * 2], B.u[i * 2 + 1]); B.c.push(B.c[i * 3], B.c[i * 3 + 1], B.c[i * 3 + 2]); B.l.push(B.l[i]); B.k.push(B.k[i]); } for (const q of I) B.i.push(q + off);      // (both leaves, shut)
      for (const k of [1, -1]) for (const z of [0.06, -0.06]) { B.pen('hedge', 0x9fc08a, 0, 1.5).hoop(k * P.leaf * 0.52, 1.375, BACK, 0.265, 0.075, 8, 4); B.pen('plain', 0xa80f18, 0, 1.15); for (const e of [-1, 1]) { B.blob(k * P.leaf * 0.52 + e * 0.075, 1.12, BACK + z * 1.5, 0.08, 0.045, 0.022, 6, 3, 0, null, e * 0.3, 0.6); B.box(k * P.leaf * 0.52 + e * 0.05, 1.01, BACK + z * 1.45, 0.045, 0.17, 0.01); } }
      B.pen('plain', 0x2a2e32, 6).box(0, 1.12, BACK, 0.27, 0.25, 0.078);
      this.far = this.add(new THREE.Mesh(B.geo('park: gates, far'), material()), 'park: gates, from afar'); }
    this.look(1e9);
  }
  add(m, name, to = this.group) { m.name = name; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.updateMatrix(); to.add(m); m.updateMatrixWorld(true); return m; }
  // the detailed one, a couple of thousandths of a second at a time
  *make() {
    const P = this.P, B = new Bits(), rnd = seeded(23); for (const k of [1, -1]) { pier(B, k * P.px, true); yield; wing(B, P, k, true); yield; tub(B, k * TUB(P), 0.66, rnd); yield; } name(B, P, true); posts2(B, P, true); works(B, P); yield; const plain = B.i.length; for (const k of [1, -1]) yield* wingBars(B, P, k); const a = yield* B.baked('park: gates'); a.userData.plain = plain; a.userData.all = a.index.count; yield;
    const C = new Bits(); yield* leafFrame(C, P.leaf, true); const pl = C.i.length; yield* leafBars(C, P.leaf); const b = yield* C.baked('park: a gate'); b.userData.plain = pl; b.userData.all = b.index.count; yield;
    this.still = this.add(new THREE.Mesh(a, material()), 'park: gates'); this.still.visible = false; this.leaves = [1, -1].map(k => { const m = new THREE.Mesh(b, material()); m.position.set(0, 0, BACK); m.rotation.y = k > 0 ? 0 : Math.PI; m.visible = false; return this.add(m, 'park: a gate'); }); for (const m of [this.still, ...this.leaves]) m.castShadow = m.receiveShadow = true; this.slide();
  }
  slide() { const d = this.open * this.P.back; this.run.value = d; if (this.leaves) { this.leaves[0].position.x = d; this.leaves[1].position.x = -d; for (const m of this.leaves) { m.updateMatrix(); m.updateMatrixWorld(true); } } }
  // d: how far off you are
  look(d) {
    const ready = !!this.leaves, near = ready && (this.open > 0.001 || d < NEAR + (this.near ? LAG : 0)), fine = near && d < FINE + (this.fine ? LAG : 0); if (near === this.near && fine === this.fine && this.drawn) return; this.drawn = true; this.near = near; this.fine = fine; this.far.visible = !near; this.flat.geometry.setDrawRange(0, fine ? this.signs : Infinity);
    if (ready) for (const m of [this.still, ...this.leaves]) { m.visible = near; m.geometry.setDrawRange(0, fine ? m.geometry.userData.all : m.geometry.userData.plain); }
  }
  // how far from the gates (they're a line across the road, so it's to the nearest bit of it; half: how much of it counts)
  off(x, z, half) { const dx = x - this.g.x, dz = z - this.g.z, a = dx * this.c - dz * this.s, b = dx * this.s + dz * this.c; return Math.hypot(Math.max(0, Math.abs(a) - half), b); }
  update(dt, x, z, movers) {
    if (this.dead || !(dt > 0)) return; const d = this.off(x, z, this.P.xb);
    if (!this.leaves && d < MAKE) { if (!this.job) this.job = this.make(); const t = performance.now(); while (!this.job.next().done) if (performance.now() - t > 1.5) break; }
    if (d < 160 || this.open > 0) {
      const v = this.px === null ? 0 : Math.hypot(x - this.px, z - this.pz) / dt; this.speed += ((v < 60 ? v : 0) - this.speed) * Math.min(1, dt * 6);      // (faster than that you've been put here, not come here)
      let on = this.off(x, z, this.P.h) < NIGH + Math.min(130, Math.max(0, this.speed - 3) * 3.2); if (!on && movers) for (const m of movers) if (this.off(m.x, m.z, this.P.h) < NIGH + 6) { on = true; break; }
      this.hold = on ? 2.2 : this.hold - dt; const to = this.hold > 0 ? 1 : 0, q = to - this.open;
      if (q || this.v) { const hurry = Math.max(1, Math.min(2.2, this.speed / 14)), top = to ? 0.5 * hurry : 0.24, soft = to ? 0.75 * hurry : 0.22;      // (hurry: a car in turbo)
        if (Math.abs(q) > 0.98 && !this.v && d < 45) sfx('barrier', this.at, 0.5);
        const want = Math.sign(q) * Math.min(top, Math.sqrt(2 * soft * Math.abs(q))), most = soft * 1.6 * dt; this.v += Math.max(-most, Math.min(most, want - this.v)); const o = this.open + this.v * dt; if (Math.abs(to - o) < 0.002 || (to ? o >= 1 : o <= 0)) { this.open = to; this.v = 0; if (d < 45) sfx('clack', this.at, 0.35); } else this.open = Math.max(0, Math.min(1, o)); this.slide(); } }
    this.px = x; this.pz = z; this.look(d);
  }
  dispose() { this.dead = true; this.job = null; for (const m of [this.flat, this.far, this.still, this.leaves && this.leaves[0]]) if (m) m.geometry.dispose(); this.mat.dispose(); this.map.dispose(); this.group.removeFromParent(); }
}
