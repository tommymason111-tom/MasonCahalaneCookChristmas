// ODDS AND ENDS both houses' plants are made with (greens_sandybay.js, greens_tewkes.js; js/greens.js grows them)
//   none, low(h), bits(n, ...), big(n), first(n)    which of a thing's own triangles stay: none; the ones lower than h; the ones in a bit of n triangles; in a bit of at least n (stems, trunks); the first n of them
//   middles(g, n)                         where the middle of each bit of n triangles is (a flower's head, a leaf): [x, y, z, how big]
//   crown(...), rose(...)                 a cabbage palm's head; a red rose, petals inside petals
import { V, U, shade, reseed } from './greens.js';
import AT from './greenpage.js';

// (which bits of a thing are joined together: how many triangles in the bit each is part of. The garland's berries and lights are kept, its paper leaves aren't)
// (corners in the same place, to a tenth of a millimetre, are one: found by what they hash to, not by writing each out as a word. of: which bit each triangle's in, n: how many are in that bit)
const LUMPS = new WeakMap(); function joints(g) { let r = LUMPS.get(g); if (r) return r; const p = g.attributes.position, I = g.index.array, n = p.count, id = new Int32Array(n), up = [], X = [], Y = [], Z = []; let size = 64; while (size < n * 2) size *= 2; const tab = new Int32Array(size).fill(-1), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < n; i++) { const x = Math.round(p.getX(i) * 1e4) + 0, y = Math.round(p.getY(i) * 1e4) + 0, z = Math.round(p.getZ(i) * 1e4) + 0; let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1), k; while ((k = tab[h]) >= 0 && (X[k] !== x || Y[k] !== y || Z[k] !== z)) h = (h + 1) & (size - 1); if (k < 0) { tab[h] = k = up.length; up.push(k); X.push(x); Y.push(y); Z.push(z); } id[i] = k; }
  for (let t = 0; t < I.length; t += 3) for (let j = 1; j < 3; j++) up[top(id[I[t + j]])] = top(id[I[t]]); const T = I.length / 3, of = new Int32Array(T), many = new Int32Array(up.length), c = new Int32Array(T); for (let t = 0; t < T; t++) many[of[t] = top(id[I[t * 3]])]++; for (let t = 0; t < T; t++) c[t] = many[of[t]]; LUMPS.set(g, r = { of, n: c }); return r; }
export const lumps = (g) => joints(g).n;
export const none = () => false, low = (h) => (x, y) => y < h;
export const bits = (...N) => (x, y, z, t, g) => N.includes(lumps(g)[t]);
export const big = (n) => (x, y, z, t, g) => lumps(g)[t] >= n;
export const first = (n) => (x, y, z, t) => t < n;
export function middles(g, n) { const p = g.attributes.position, I = g.index.array, { of, n: L } = joints(g), M = new Map(); for (let t = 0; t < L.length; t++) if (L[t] === n) { let m = M.get(of[t]); if (!m) M.set(of[t], m = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]); for (let j = t * 3; j < t * 3 + 3; j++) { const i = I[j], x = p.getX(i), y = p.getY(i), z = p.getZ(i); m[0] = Math.min(m[0], x); m[1] = Math.max(m[1], x); m[2] = Math.min(m[2], y); m[3] = Math.max(m[3], y); m[4] = Math.min(m[4], z); m[5] = Math.max(m[5], z); } }
  return [...M.values()].map(m => [(m[0] + m[1]) / 2, (m[2] + m[3]) / 2, (m[4] + m[5]) / 2, Math.max(m[1] - m[0], m[5] - m[4], m[3] - m[2]) / 2]); }

// (a cabbage palm's head: long narrow leaves every way out of one spot, the new ones straight up in the middle, the old ones hanging, brown at the bottom)
export function crown(S, at, k, n, L, { young = false, green = [0.60, 0.77, 0.50], wide = 1 } = {}) { reseed(at.x * 97 + at.z * 53); const A = AT.co0, W = (A.m[1] - A.m[0]) * 1.12 * wide; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, a = i * 2.39996 + U(-0.2, 0.2), up = young ? U(0.7, 1.35) : 1.45 - q * 2.15 + U(-0.12, 0.12), d = V(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), old = !young && q > 0.90; S.strap(old ? 'co1' : 'co0', at.clone().addScaledVector(d, 0.02).add(V(0, -q * 0.05 * k, 0)), d, L * k * U(0.85, 1.12), W * U(0.85, 1.1), young ? 0.5 : 0.35 + 0.75 * Math.sin(Math.min(1.57, q * 2)) , q < 0.3 ? 3 : 4, { tint: shade(old ? [0.9, 0.9, 0.9] : green, 0.16, 0.05), open: 1 - 0.35 * q, sway: [0.55, 0.3, 0.9] }); } }
export function rose(I, p, d, k) { const c = [0.58, 0.016, 0.02], a = U(0, 6.28); for (const [s, up, puff, t] of [[1.12, -0.004, -0.014, 0.8], [0.86, 0.004, -0.006, 1], [0.55, 0.012, 0.012, 0.72]]) I.tuft('ro0', p.clone().addScaledVector(d, up * k), d, a + s * 3, s * k, { back: true, puff, tint: shade(c.map(v => v * t), 0.06, 0), open: 1, sway: [0.05, 0.2, 0.3] }); }
