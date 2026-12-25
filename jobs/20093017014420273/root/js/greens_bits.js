// ODDS AND ENDS both houses' plants are made with (greens_sandybay.js, greens_tewkes.js; js/greens.js grows them)
//   none, low(h), bits(n, ...), big(n)    which of a thing's own triangles stay: none; the ones lower than h; the ones in a bit of n triangles; in a bit of at least n (stems, trunks)
//   middles(g, n)                         where the middle of each bit of n triangles is (a flower's head, a leaf): [x, y, z, how big]
//   crown(...)                            a cabbage palm's head
import { V, U, shade, reseed } from './greens.js';
import AT from './greenpage.js';

// (which bits of a thing are joined together: how many triangles in the bit each is part of. The garland's berries and lights are kept, its paper leaves aren't)
const LUMPS = new WeakMap(); export function lumps(g) { if (LUMPS.has(g)) return LUMPS.get(g); const p = g.attributes.position, I = g.index.array, by = new Map(), up = [], top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, id = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); if (!by.has(k)) { by.set(k, up.length); up.push(up.length); } id.push(by.get(k)); } for (let t = 0; t < I.length; t += 3) for (const j of [1, 2]) up[top(id[I[t + j]])] = top(id[I[t]]);
  const n = {}, L = []; for (let t = 0; t < I.length; t += 3) { const k = top(id[I[t]]); L.push(k); n[k] = (n[k] || 0) + 1; } const r = L.map(k => n[k]); LUMPS.set(g, r); return r; }
export const none = () => false, low = (h) => (x, y) => y < h;
export const bits = (...N) => (x, y, z, t, g) => N.includes(lumps(g)[t]);
export const big = (n) => (x, y, z, t, g) => lumps(g)[t] >= n;
export function middles(g, n) { const p = g.attributes.position, I = g.index.array, L = lumps(g), M = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(), up = new Map(), top = (k) => { while (up.get(k) !== k) k = up.get(k); return k; }; for (let t = 0; t < I.length; t += 3) if (L[t / 3] === n) { const [a, b, c] = [0, 1, 2].map(j => { const k = key(I[t + j]); if (!up.has(k)) up.set(k, k); return top(k); }); up.set(b, a); up.set(top(c), a); }
  for (let t = 0; t < I.length; t += 3) if (L[t / 3] === n) { const k = top(key(I[t])), m = M.get(k) || M.set(k, [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]).get(k); for (let j = 0; j < 3; j++) { const i = I[t + j], q = [p.getX(i), p.getY(i), p.getZ(i)]; for (let e = 0; e < 3; e++) { m[e * 2] = Math.min(m[e * 2], q[e]); m[e * 2 + 1] = Math.max(m[e * 2 + 1], q[e]); } } } return [...M.values()].map(m => [(m[0] + m[1]) / 2, (m[2] + m[3]) / 2, (m[4] + m[5]) / 2, Math.max(m[1] - m[0], m[5] - m[4], m[3] - m[2]) / 2]); }

// (a cabbage palm's head: long narrow leaves every way out of one spot, the new ones straight up in the middle, the old ones hanging, brown at the bottom)
export function crown(S, at, k, n, L, young = false) { reseed(at.x * 97 + at.z * 53); const A = AT.co0, W = (A.m[1] - A.m[0]) * 1.12; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, a = i * 2.39996 + U(-0.2, 0.2), up = young ? U(0.7, 1.35) : 1.45 - q * 2.15 + U(-0.12, 0.12), d = V(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), old = !young && q > 0.90; S.strap(old ? 'co1' : 'co0', at.clone().addScaledVector(d, 0.02).add(V(0, -q * 0.05 * k, 0)), d, L * k * U(0.85, 1.12), W * U(0.85, 1.1), young ? 0.5 : 0.35 + 0.75 * Math.sin(Math.min(1.57, q * 2)) , q < 0.3 ? 3 : 4, { tint: shade(old ? [0.9, 0.9, 0.9] : [0.60, 0.77, 0.50], 0.16, 0.05), open: 1 - 0.35 * q, sway: [0.55, 0.3, 0.9] }); } }

