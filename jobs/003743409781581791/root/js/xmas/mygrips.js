// HOW THE THINGS ABOUT THE HOUSE SIT IN YOUR OWN HAND (hold.js has the ways of holding; grips.js says which kind of thing each one is, and has the family's hands).
// (On its own, and not in grips.js: what's ready-made (assets/ready) goes by that file)
import * as THREE from 'three';
import { addHoldSpecs, holdTransform, sizedBy } from '../hold.js';
import { foodSize } from '../foods.js';
import { ensureHoldSpec } from './grips.js';
import { straight } from '../pace.js';

const X = [1, 0, 0], nX = [-1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
addHoldSpecs({ pigblanket: { cradle: 0.0155, axis: X, up: Y, at: [0, 0, 0] }, turkeyleg: { axis: nX, up: Z, at: [-0.06, 0, 0], r: 0.011 } });      // (a turkey leg by its bone, the meat of it up)
// how a hand holds that kind of food (or drink, or tool): the fingers, the thumb and the hand's own turn
export function foodPose(type) { ensureHoldSpec(type); return holdTransform(type, 'right').pose; }
sizedBy(foodSize);

// ---------------- IN YOUR OWN HAND: the same thing, said the way hold.js says it (how it's held, by which part, how thick it is there), worked out the first time you pick
// it up from its own shape: where a mug's handle is, how thick a bottle is where your hand goes, which end of a pan's the handle. null: it wants two hands
const _p = new THREE.Vector3(), _im = new THREE.Matrix4(), _pm = new THREE.Matrix4(), arr = (v) => [v.x, v.y, v.z];
function* pointsOf(e) {      // (points all over it, a few thousand at most, from its middle, in its own frame at its real size: its corners, and along its long edges)
  const m = e.mesh, C = e.shape.centre, ws = m.getWorldScale(new THREE.Vector3()), P = []; m.updateMatrixWorld(true); _im.copy(m.matrixWorld).invert(); const L = []; let n = 0;
  m.traverse(o => { if (!o.isMesh || o.isSprite || !o.geometry || !o.geometry.attributes.position) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && ((mt.transparent && mt.opacity < 0.6 && !/glass|cup|mug|jug/i.test(e.name || '')) || mt.blending === THREE.AdditiveBlending)) return; const g = o.geometry; L.push(o); n += (g.index ? g.index.count : g.attributes.position.count) / 3; });
  const st = 3 * Math.max(1, Math.ceil(n / 1600)), T = [0, 0, 0], M = L.map(o => new THREE.Matrix4().multiplyMatrices(_im, o.matrixWorld)), v = new THREE.Vector3(); let q = 0; for (const o of L) { const pm = M[q++], a = o.geometry.attributes.position, ix = o.geometry.index, N = ix ? ix.count : a.count;
    for (let i = 0, z = 0; i + 2 < N; i += st) { if (++z % 80 === 0) yield; for (let k = 0; k < 3; k++) P.push(T[k] = v.fromBufferAttribute(a, ix ? ix.getX(i + k) : i + k).applyMatrix4(pm).multiply(ws).sub(C).toArray());
      if (P.length < 9000) for (let k = 0; k < 3; k++) { const A = T[k], B = T[(k + 1) % 3], c = Math.floor(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) / 0.01); for (let q = 1; q < c && c < 200; q++) P.push([0, 1, 2].map(w => A[w] + (B[w] - A[w]) * q / c)); } } }
  return P; }
// lying askew in its own frame (a remote left across the arm of the sofa, a photo leaning back on its stand): how far it's turned about that way (k), going by the smallest box that goes round it
// (only the ones round the outside can be the furthest out whichever way it's turned: everything well inside the furthest eight ways out is left out of it first, and that's nearly all of them)
function* askew(P, k) { const i = (k + 1) % 3, j = (k + 2) % 3, N = P.length, X = new Float64Array(N), Y = new Float64Array(N); for (let q = 0; q < N; q++) { X[q] = P[q][i]; Y[q] = P[q][j]; } yield;
  const V = []; for (let d = 0; d < 8; d++) { const c = Math.cos(d * Math.PI / 4), s = Math.sin(d * Math.PI / 4); let b = -1e9, w = 0; for (let q = 0; q < N; q++) { const v = X[q] * c + Y[q] * s; if (v > b) { b = v; w = q; } } if (!V.length || V[V.length - 1] !== w) V.push(w); if (d & 1) yield; }
  let n = 0; for (let q = 0; q < N; q++) { if (q % 2000 === 1999) yield; let out = V.length < 3; for (let d = 0; d < V.length && !out; d++) { const a = V[d], b = V[(d + 1) % V.length]; if (a !== b && (X[b] - X[a]) * (Y[q] - Y[a]) - (Y[b] - Y[a]) * (X[q] - X[a]) <= 1e-9) out = true; } if (out) { X[n] = X[q]; Y[n++] = Y[q]; } }
  const box = (a) => { const c = Math.cos(a), s = Math.sin(a); let i0 = 9, i1 = -9, j0 = 9, j1 = -9; for (let q = 0; q < n; q++) { const x = X[q] * c + Y[q] * s, y = Y[q] * c - X[q] * s; if (x < i0) i0 = x; if (x > i1) i1 = x; if (y < j0) j0 = y; if (y > j1) j1 = y; } return (i1 - i0) * (j1 - j0); };
  let b = 0, m = box(0) * 0.86; for (let d = -44; d < 45; d += 2) { if (d % 10 === 0) yield; const q = box(d * Math.PI / 180); if (q < m) { m = q; b = d * Math.PI / 180; } } return b; }
const turned = (p, k, a) => { const i = (k + 1) % 3, j = (k + 2) % 3, c = Math.cos(a), s = Math.sin(a), o = [...p]; o[i] = p[i] * c - p[j] * s; o[j] = p[i] * s + p[j] * c; return o; };
// which way's up on what's printed on top of it (a magazine, a board), in its own frame. null: nothing is
function printUp(e) { const u = e.shape.up, su = e.shape.upSign, w = [0, 0, 0]; let any = false; _im.copy(e.mesh.matrixWorld).invert();
  e.mesh.traverse(o => { const g = o.geometry, at = o.isMesh && g && g.attributes, mt = Array.isArray(o.material) ? null : o.material; if (!at || !mt || !mt.map || !at.uv || !at.normal || !at.position) return; _pm.multiplyMatrices(_im, o.matrixWorld); const L = []; for (let i = 0; i < Math.min(at.position.count, 400); i++) { if (_p.fromBufferAttribute(at.normal, i).transformDirection(_pm).getComponent(u) * su < 0.7) continue; L.push([at.uv.getY(i), ..._p.fromBufferAttribute(at.position, i).applyMatrix4(_pm).toArray()]); }
    if (L.length < 3) return; const M = [0, 1, 2, 3].map(k => L.reduce((q, v) => q + v[k], 0) / L.length); for (const v of L) for (let k = 0; k < 3; k++) w[k] += (v[0] - M[0]) * (v[k + 1] - M[k + 1]); any = true; }); return any ? w : null; }
// how thick it is between two heights along one of its ways: its middle there, and half its width each way
function cut(P, k, a, b) { const lo = [9, 9, 9], hi = [-9, -9, -9]; let n = 0; for (const p of P) if (p[k] >= a && p[k] <= b) { n++; for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } } return n < 3 ? null : { c: lo.map((v, i) => (v + hi[i]) / 2), h: lo.map((v, i) => (hi[i] - v) / 2) }; }
// (mining: the same, a bit at a time, for getting it ready before you pick it up: firsts.js)
export const mineOf = (e) => straight(mining(e));
export function* mining(e) {
  const sh = e.shape, g = e.grip, name = (e.name || '').toLowerCase(); if (!sh || !g || g.two || !g.type) return null;
  const u = sh.up, su = sh.upSign, D = arr(sh.size), mid = [0, 0, 0], lean = sh.thin !== u && g.type === 'edge'; let P = yield* pointsOf(e), k0 = u, on = P; yield; if (lean) { k0 = [0, 1, 2].find(q => q !== u && q !== sh.thin); on = P.filter(p => Math.abs(p[k0]) > D[k0] / 2 - 0.012); if (on.length < 8) on = P; }      // (a photo: going by its two side edges, not its stand)
  const a0 = /shoe|trainer|boot|slipper|ugg/.test(name) ? 0 : yield* askew(on, k0); yield; if (a0 || lean) { const Q = P, n = P.length; P = []; for (let i = 0; i < n; i++) { if (i % 1500 === 1499) yield; P.push(turned(Q[i], k0, -a0)); } yield; on = lean && on.length < P.length ? P.filter(p => Math.abs(p[k0]) > D[k0] / 2 - 0.012) : P; for (let k = 0; k < 3; k++) { let lo = 9, hi = -9; for (const p of on) { if (p[k] < lo) lo = p[k]; if (p[k] > hi) hi = p[k]; } D[k] = hi - lo; mid[k] = (lo + hi) / 2; } yield; for (const p of P) for (let k = 0; k < 3; k++) p[k] -= mid[k]; yield; }
  const s = wayOf(e, sh, g, name, D, P, u, su, e.remade ? [0, 0, -1] : printUp(e), (w) => turned(w, k0, -a0)); if (!s) return null;
  for (const k of ['axis', 'up', 'out', 'front', 'fwd', 'pinch', 'in', 'back']) if (Array.isArray(s[k])) s[k] = turned(s[k], k0, a0); s.at = turned((s.at || [0, 0, 0]).map((v, k) => v + mid[k]), k0, a0).map((v, k) => v + sh.centre.getComponent(k)); return s;
}
// (D: how big it is, P: its points, both square on and from its middle)
function wayOf(e, sh, g, name, D, P, u, su, print, sq) {
  const [i, j] = [0, 1, 2].filter(q => q !== u), l = D[i] >= D[j] ? i : j, s = l === i ? j : i, H = D[u] / 2, big = Math.max(...D), small = Math.min(...D);
  const way = (k, m = 1) => { const a = [0, 0, 0]; a[k] = m; return a; }, U = way(u, su), dn = way(u, -su), at = (o) => { const a = [0, 0, 0]; for (const [k, v] of o) a[k] += v; return a; }, C = [0, 0, 0], clamp = THREE.MathUtils.clamp;
  const W = print && sq(print), tl = W && Math.abs(W[l]) > Math.abs(W[s]), top = W ? Math.sign(W[tl ? l : s]) || 1 : 1;      // (what's printed on it, the right way up to you. The remade ones all have their front along z)
  const fw = way(tl ? l : s, top), near = W && D[l] - D[s] < D[l] * 0.15 ? fw : W ? way(s, tl ? 1 : top) : way(s, -1);
  // round it, stood up: there, or wherever it's cut at that height
  const round = (y, r0) => { const c = cut(P, u, y - 0.02, y + 0.02) || { c: [0, 0, 0], h: D.map(v => v / 2) }; const r = clamp(r0 || Math.min(c.h[l], c.h[s]), 0.004, 0.07), b = Math.max(c.h[l], c.h[s]); return { axis: dn, up: near.map(v => -v), at: at([[l, c.c[l]], [s, c.c[s]], [u, y]]), r, ...(!r0 && b > r * 1.2 ? { broad: Math.min(b, 0.07) } : {}) }; };
  // which end along that way is the thin one (the handle): 1 or -1
  const thin = (k) => { const o = [0, 1, 2].filter(q => q !== k), q = D[k] / 2, A = cut(P, k, q * 0.55, q), B = cut(P, k, -q, -q * 0.55), w = (c) => (c ? c.h[o[0]] * c.h[o[1]] + 0.02 * (c.h[o[0]] + c.h[o[1]]) : 9); return w(A) <= w(B) ? 1 : -1; };
  const rod = (k, e1, back, more) => { const y = e1 * Math.max(0, D[k] / 2 - back), c = cut(P, k, y - 0.012, y + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }, o = [0, 1, 2].filter(q => q !== k); return { axis: way(k, e1), up: k === u ? way(s) : U, at: at([[o[0], c.c[o[0]]], [o[1], c.c[o[1]]], [k, y]]), r: clamp(Math.min(c.h[o[0]], c.h[o[1]]), 0.004, 0.03), ...more }; };
  // flat: by the edge nearest you. Stood up: by the edge at the side, its front to you
  const flat = (tk) => { const f = tl ? l : s, q = D[f] / 2, c = cut(P, f, top > 0 ? -q : q - Math.min(0.03, D[f] * 0.25), top > 0 ? -q + Math.min(0.03, D[f] * 0.25) : q) || { c: [0, 0, 0], h: D.map(v => v / 2) }; if (!tk && c.h[u] > 0.014) return { palm: 1, up: U, fwd: way(f, top), at: at([[f, -top * Math.max(0, q - 0.075)], [u, c.c[u] - su * c.h[u]]]) };      // (too thick to get your thumb over: a big book)
    return { under: 1, up: U, fwd: way(f, top), at: at([[f, -top * q], [u, c.c[u] - su * c.h[u]]]), t: tk || Math.max(0.004, c.h[u] * 2) }; };
  const stood = (tk) => { const f = sh.thin, F = way(f, sh.front || 1), k = [0, 1, 2].find(q => q !== f && q !== u), t = Math.min(tk || 0.026, D[f]), side = new THREE.Vector3(...U).cross(new THREE.Vector3(...F)); return { card: t, up: U, front: F, at: at([[k, side.getComponent(k) * D[k] / 2], [f, (sh.front || 1) * (D[f] / 2 - t / 2)], [u, -su * Math.min(0.06, H * 0.2)]]) }; };
  const palm = () => ({ palm: 1, up: U, fwd: W ? fw : way(s), at: at([[u, -su * H]]) }), edge = (tk) => (sh.thin === u ? flat(tk) : stood(tk));
  const scissors = () => { const m = thin(l); return { under: 1, up: U, fwd: way(l, m), at: at([[l, -m * D[l] / 2], [u, -su * H]]), t: D[u] }; };      // (by the handles, the blades ahead)
  // the handle on its side: whichever end sticks out thin, with room for your fingers behind it, and not up at the top of it (that's flowers). If both do, the thinner; or (a kettle) the taller: the other's its spout
  const ear = (tall) => { let b = null; for (const m of [1, -1]) { const q = D[l] / 2, t = tall ? 0.022 : 0.006, c = cut(P, l, m > 0 ? q - t : -q, m > 0 ? q : -q + t); if (c && c.h[s] < D[s] * 0.28 && Math.abs(c.c[u]) < D[u] * 0.3 && (tall || !P.some(p => p[l] * m < q - 0.013 && p[l] * m > q - 0.02 && Math.abs(p[u] - c.c[u]) < 0.009)) && (!b || (tall ? c.h[u] > b.c.h[u] : c.h[s] < b.c.h[s]))) b = { m, c, q }; } return b; };
  switch (g.type) {
    case 'hanger': return { hang: 1, axis: way(l), up: U, at: at([[u, su * (H - 0.02)]]), r: 0.008 };
    case 'shaft': if (/spirit/.test(name)) return { hang: 1, axis: way(l), up: U, at: C, r: clamp(H, 0.012, 0.024) }; { const k = D.indexOf(big), e1 = k === u ? -su : thin(k), y = -e1 * big * 0.1, c = cut(P, k, y - 0.03, y + 0.03) || { c: [0, 0, 0], h: [0.02, 0.02, 0.02] }, o = [0, 1, 2].filter(q => q !== k); return { axis: way(k, e1), up: way(o[0]), at: at([[k, y], [o[0], c.c[o[0]]], [o[1], c.c[o[1]]]]), r: clamp(Math.min(c.h[o[0]], c.h[o[1]]), 0.006, 0.03) }; }
    case 'edge': return /scissors/.test(name) ? scissors() : edge();
    case 'squeeze': return edge(Math.min(0.05, D[sh.thin] * 0.7));
    case 'flat': return /plate|tray/.test(name) ? flat() : palm();
    case 'pinch': if (small > 0.05 || (small > 0.04 && D[u] === small && D[s] > D[l] * 0.85)) return { r: small / 2, up: U, fwd: way(l), at: C }; { const k = D.indexOf(small); return { tips: clamp(small / 2, 0.003, 0.027), pinch: way(k), up: k === u ? way(l) : U, at: C }; }
    case 'handle': {
      if (/shoe|trainer|boot|slipper|ugg/.test(name)) { const t = (m) => { let y = -9; for (const p of P) if (p[l] * m > D[l] * 0.25) y = Math.max(y, p[u] * su); return y; }, m = t(1) >= t(-1) ? 1 : -1; return { hang: 1, axis: way(s), up: U, at: at([[l, m * D[l] * 0.42], [u, su * (Math.max(t(1), t(-1)) - 0.012)]]), r: 0.007 }; }
      if (/\bpan\b|saucepan|torch/.test(name) && l !== u) return rod(l, thin(l), 0.06, { tool: 1 });
      if (/clamp/.test(name)) return edge();
      if (/drill|hairdryer/.test(name)) { const y = -su * D[u] * 0.08, c = cut(P, u, y - 0.012, y + 0.012); if (c) return { axis: dn, up: way(l, Math.sign(c.c[l]) || 1), at: at([[l, c.c[l]], [s, c.c[s]], [u, y]]), r: clamp(/drill/.test(name) ? Math.max(c.h[l], c.h[s]) : Math.min(c.h[l], c.h[s]), 0.01, 0.045) }; }      // (by the handle, the end of it that blows (or drills) out ahead)
      if (/kettle/.test(name)) { const E = ear(true); if (E) { const r = E.c.h[s]; let y = -9; for (const p of P) if (p[l] * E.m > E.q - 0.004) y = Math.max(y, p[u] * su); return r < 0.022 ? { axis: dn, up: way(l, E.m), at: at([[l, E.m * (E.q - 0.008)], [s, E.c.c[s]], [u, E.c.c[u]]]), r: clamp(r, 0.0058, 0.014), on: 0.002 } : { hang: 1, back: way(l, E.m), up: U, at: at([[l, E.m * (E.q - 0.014)], [s, E.c.c[s]], [u, su * (y - 0.012)]]), r: 0.014 }; } }      // (a broad handle: over the top of it)
      if (/hammer/.test(name)) { const k = D.indexOf(big); return rod(k, thin(k), Math.min(0.07, big * 0.3)); }
      const c = cut(P, u, su > 0 ? H - 0.012 : -H, su > 0 ? H : -H + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }, k = c.h[l] >= c.h[s] ? l : s; return { hang: 1, axis: way(k), up: U, at: at([[l, c.c[l]], [s, c.c[s]], [u, su * (H - 0.007)]]), r: 0.008 }; }
    case 'wrap': {
      if (D[l] - D[s] > 0.012 && D[s] < 0.13) { const E = ear(), gap = D[l] - D[s]; if (E) { if (gap >= 0.017) return { axis: dn, up: way(l, E.m), at: at([[l, E.m * (E.q - 0.006)], [s, E.c.c[s]], [u, E.c.c[u]]]), r: 0.0058, on: gap < 0.026 ? 0.006 : 0.002 }; return { axis: dn, out: way(l, E.m), at: at([[l, -E.m * gap / 2]]), r: clamp(D[s] / 2, 0.012, 0.07) }; } }
      const t = round(D[u] > 0.15 ? su * -H * 0.25 : 0); return t.r > 0.058 && D[u] < 0.12 ? palm() : t; }
    case 'palm': if (/tape measure/.test(name)) { const m = -thin(l), q = D[l] / 2, c = cut(P, l, m > 0 ? q - 0.05 : -q, m > 0 ? q : -q + 0.05); return { palm: 1, up: U, fwd: way(l, -m), at: at([[l, m * (q - 0.037)], [s, c ? c.c[s] : 0], [u, -su * H]]) }; }
      if (/phone/.test(name) && D[u] < 0.03) { const m = tl ? top : 1, side = new THREE.Vector3(...way(l, m)).cross(new THREE.Vector3(...U)); return { card: D[u], up: way(l, m), front: U, at: at([[s, side.getComponent(s) * D[s] / 2], [l, -m * D[l] * 0.12]]) }; }      // (its screen to you)
      if (/remote|controller/.test(name) && D[u] < 0.05) return { lay: D[s], t: D[u], axis: way(l), up: U, at: at([[l, D[l] * 0.12]]) }; if (D[s] > 0.075 && D[u] > 0.05) return palm(); if (D[s] > 0.05) return edge(); return rod(l, thin(l), Math.min(0.06, D[l] * 0.32), { tool: 1 });
    default: if (small > 0.11) { const t = D[u] > 0.2 ? round(-su * H * (/flowers/.test(name) ? 0.5 : 0.25)) : null; return t && t.r < 0.056 ? t : palm(); } if (D[u] < 0.055) return D[s] > 0.05 ? flat() : rod(l, thin(l), D[l] * 0.35, { tool: 1 }); if (D[s] < 0.11) return round(D[u] > 0.15 ? su * -H * 0.25 : 0, clamp(D[s] / 2, 0.01, 0.06)); return palm();
  }
}
