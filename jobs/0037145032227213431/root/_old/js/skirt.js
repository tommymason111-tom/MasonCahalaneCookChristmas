// A LONG DRESS REBUILT AS CLOTH (modelBody.cloth: Sophie). docs/rig.md, "The skirt rebuilt as cloth".
//
// A scan is one surface: under a tight dress there are no legs, only the dress's own inside and whatever bits of leg the
// scanner happened to catch. Bent and stretched by the skinning, those bits swung out as flaps. So, once, at skin time
// (kept with the finished skin, ragdoll.js):
//  - the scan below the hips goes: the dress, and the legs under it. Kept: everything above the cut, the feet and shoes,
//    the ankles below the hem and the leg the slit shows (its own skin, told apart by the picture's colour);
//  - two clean legs are built under the dress: tubes round each thigh and shin, as thick as her own leg where the slit shows
//    it (the other mirrored), always inside the dress, skinned to the thigh and shin and coloured from her own leg's picture;
//  - the skirt is built again as a tube of cloth, 24 round by 15 down: at every height as wide as the scan's dress was there,
//    with the slit where the scan has it and as high. Its picture (and its surface detail) is the scan's own dress, read
//    off the scan round the tube, so it looks like her dress;
//  - each frame (clothStep, from rig.js) its points follow the hips and legs, lag and swing, and are kept off the legs.
// The skirt's top row lies just over the scan's dress at the hips, moving exactly as it does, so the join can't be seen.
import * as THREE from 'three';
import { FLOOR } from './ragdoll.js';      // (how high the floor is: onFloor)

const TAU = Math.PI * 2;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrapA = (a) => { a %= TAU; return a < 0 ? a + TAU : a; };

// a picture's pixels (once, at skin time)
export function pixels(img) {
  const W = img.width, H = img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, W, H).data; cv.width = cv.height = 1;
  return { px, W, H };
}
// bilinear, wrapping (u, v as the geometry has them; flip: the texture's flipY)
function samp(T, flip, u, v, out) {
  u -= Math.floor(u); v -= Math.floor(v); if (flip) v = 1 - v;
  const x = u * T.W - 0.5, y = v * T.H - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, px = T.px;
  const X0 = (x0 + T.W) % T.W, X1 = (x0 + 1 + T.W) % T.W, Y0 = Math.min(T.H - 1, Math.max(0, y0)), Y1 = Math.min(T.H - 1, Math.max(0, y0 + 1));
  for (let c = 0; c < 3; c++) {
    const a = px[(Y0 * T.W + X0) * 4 + c], b = px[(Y0 * T.W + X1) * 4 + c], d = px[(Y1 * T.W + X0) * 4 + c], e = px[(Y1 * T.W + X1) * 4 + c];
    out[c] = (a * (1 - fx) + b * fx) * (1 - fy) + (d * (1 - fx) + e * fx) * fy; }
  return out;
}

// TRIANGLES DRAWN ROUND AN AXIS: each triangle laid out by its angle round the axis and its height, onto a grid of
// G.NW x G.NH cells, keeping in each cell the nearest (min) or furthest (max) surface from the axis: which triangle, and
// where in it. (A triangle that wraps past angle 0 is drawn on both sides of the seam.)
function raster(G, tris, ang, Y, dep, max) {
  const { NW, NH, y0, y1 } = G, z = G.z, t = G.t, b = G.b, sy = NH / (y1 - y0), sx = NW / TAU;
  for (let q = 0; q < tris.length; q += 3) {
    const A = tris[q], B = tris[q + 1], C = tris[q + 2]; let xa = ang[A] * sx, xb = ang[B] * sx, xc = ang[C] * sx;
    const mn = Math.min(xa, xb, xc), mx = Math.max(xa, xb, xc); if (mx - mn > NW / 2) { if (xa < NW / 2) xa += NW; if (xb < NW / 2) xb += NW; if (xc < NW / 2) xc += NW; }
    const ya = (y1 - Y[A]) * sy, yb = (y1 - Y[B]) * sy, yc = (y1 - Y[C]) * sy;
    const den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); if (Math.abs(den) < 1e-12) continue;
    const X0 = Math.floor(Math.min(xa, xb, xc)), X1 = Math.ceil(Math.max(xa, xb, xc)), Y0 = Math.max(0, Math.floor(Math.min(ya, yb, yc))), Y1 = Math.min(NH - 1, Math.ceil(Math.max(ya, yb, yc)));
    if (X1 - X0 > NW / 3) continue;
    for (let iy = Y0; iy <= Y1; iy++) { const py = iy + 0.5;
      for (let ixx = X0; ixx <= X1; ixx++) { const px = ixx + 0.5;
        const l1 = ((yb - yc) * (px - xc) + (xc - xb) * (py - yc)) / den, l2 = ((yc - ya) * (px - xc) + (xa - xc) * (py - yc)) / den, l3 = 1 - l1 - l2;
        if (l1 < -0.01 || l2 < -0.01 || l3 < -0.01) continue;
        const d = l1 * dep[A] + l2 * dep[B] + l3 * dep[C], c = iy * NW + ((ixx % NW) + NW) % NW;
        if (t[c] < 0 || (max ? d > z[c] : d < z[c])) { z[c] = d; t[c] = q; b[c * 2] = l1; b[c * 2 + 1] = l2; } } } }
}
const grid = (NW, NH, y0, y1) => ({ NW, NH, y0, y1, z: new Float32Array(NW * NH), t: new Int32Array(NW * NH).fill(-1), b: new Float32Array(NW * NH * 2) });
// every cell's nearest cell that `ok` says yes to (wrapping round in angle): fills gaps by the nearest
function nearestFill(NW, NH, ok) {
  const src = new Int32Array(NW * NH).fill(-1), q = new Int32Array(NW * NH); let h = 0, e = 0;
  for (let c = 0; c < NW * NH; c++) if (ok(c)) { src[c] = c; q[e++] = c; }
  while (h < e) { const c = q[h++], x = c % NW, y = (c / NW) | 0;
    for (const d of [y * NW + (x + 1) % NW, y * NW + (x + NW - 1) % NW, y > 0 ? c - NW : -1, y < NH - 1 ? c + NW : -1]) if (d >= 0 && src[d] < 0) { src[d] = src[c]; q[e++] = d; } }
  return src;
}
// a field smoothed by a box (wrapping round in angle), NaN cells left out
function blur(F, NW, NH, rx, ry) {
  const T = new Float32Array(F.length), O = new Float32Array(F.length);
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { let s = 0, k = 0; for (let d = -rx; d <= rx; d++) { const v = F[y * NW + (x + d + NW) % NW]; if (v === v) { s += v; k++; } } T[y * NW + x] = k ? s / k : NaN; }
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { let s = 0, k = 0; for (let d = -ry; d <= ry; d++) { const yy = y + d; if (yy < 0 || yy >= NH) continue; const v = T[yy * NW + x]; if (v === v) { s += v; k++; } } O[y * NW + x] = k ? s / k : NaN; }
  return O;
}
// weights (bone, weight, ...) mixed: (1 - f) of a and f of b, the four biggest
function mixW(a, b, f) {
  const m = new Map(); for (const [L, k] of [[a, 1 - f], [b, f]]) if (k > 1e-4) for (const [bn, w] of L) m.set(bn, (m.get(bn) || 0) + w * k);
  const o = [...m].filter(e => e[1] > 1e-4).sort((x, y) => y[1] - x[1]).slice(0, 4); let t = 0; for (const e of o) t += e[1]; return o.map(e => [e[0], e[1] / (t || 1)]);
}
// gaps in a picture filled by pull-push: each gap takes a blur of what's round it, wider and wider (C channels, has: 0/1)
function pullPush(acc, has, W, H, C, fb) {
  const lv = [{ W, H, c: acc, w: Float32Array.from(has) }];
  while (lv[lv.length - 1].W > 2 && lv[lv.length - 1].H > 2) { const L = lv[lv.length - 1], W2 = L.W >> 1, H2 = L.H >> 1, c2 = new Float32Array(W2 * H2 * C), w2 = new Float32Array(W2 * H2), s = new Float32Array(C);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let sw = 0; s.fill(0); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const o = (y * 2 + dy) * L.W + x * 2 + dx, w = L.w[o]; if (!w) continue; sw += w; for (let t = 0; t < C; t++) s[t] += L.c[o * C + t] * w; }
      const o2 = y * W2 + x; w2[o2] = Math.min(1, sw); if (sw) for (let t = 0; t < C; t++) c2[o2 * C + t] = s[t] / sw; }
    lv.push({ W: W2, H: H2, c: c2, w: w2 }); }
  for (let i = lv.length - 1; i > 0; i--) { const L = lv[i - 1], U = lv[i];
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { const o = y * L.W + x; if (L.w[o] >= 1) continue;
      // (bilinear from the coarser level, so a filled gap is smooth, not blocky)
      const fx = Math.min(U.W - 1.001, Math.max(0, (x + 0.5) / 2 - 0.5)), fy = Math.min(U.H - 1.001, Math.max(0, (y + 0.5) / 2 - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0, k = L.w[o];
      for (let t = 0; t < C; t++) { const g = (xx, yy) => U.w[yy * U.W + xx] > 0 ? U.c[(yy * U.W + xx) * C + t] : fb[t];
        const up = (g(x0, y0) * (1 - ax) + g(x0 + 1, y0) * ax) * (1 - ay) + (g(x0, y0 + 1) * (1 - ax) + g(x0 + 1, y0 + 1) * ax) * ay; L.c[o * C + t] = L.c[o * C + t] * k + up * (1 - k); }
      L.w[o] = 1; } }
  return acc;
}
// a triangle's own directions along the picture (dP/du, dP/dv), as three.js's normal maps take them
function triFrame(P, UV, a, b, c) {
  const e1 = [P.getX(b) - P.getX(a), P.getY(b) - P.getY(a), P.getZ(b) - P.getZ(a)], e2 = [P.getX(c) - P.getX(a), P.getY(c) - P.getY(a), P.getZ(c) - P.getZ(a)];
  const du1 = UV.getX(b) - UV.getX(a), dv1 = UV.getY(b) - UV.getY(a), du2 = UV.getX(c) - UV.getX(a), dv2 = UV.getY(c) - UV.getY(a), det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-14) return null; const k = 1 / det;
  return { T: [0, 1, 2].map(i => (e1[i] * dv2 - e2[i] * dv1) * k), B: [0, 1, 2].map(i => (e2[i] * du1 - e1[i] * du2) * k) };
}
const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ---------------------------------------------------------------------------------------------- built once (cached)
export function buildCloth(r, geo, SI, SW, spec, fineOf) {
  const O = r.clothOpt || {}, D = r.defs, kH = spec.kH, P = geo.attributes.position, UV = geo.attributes.uv, NM = geo.attributes.normal, n = P.count;
  const TX = r._clothTex; if (!TX || !(TX.map || TX.px) || !UV || !geo.index || !r.dressAxes) return null;
  const col = TX.px || pixels(TX.map), flip = !!TX.flip, nrm = TX.npx || (TX.nrm ? pixels(TX.nrm) : null), nflip = !!TX.nflip;
  const ix = (nm) => D.findIndex(d => d.name === nm), uL = ix('uLegL'), lL = ix('lLegL'), uR = ix('uLegR'), lR = ix('lLegR'), pel = ix('pelvis');
  const hipY = D[uL].a.y, kneeY = D[lL].a.y, ankY = Math.max(D[lL].b.y, D[lR].b.y), hx = Math.abs(D[uL].a.x - D[uR].a.x) / 2, mid = (D[uL].a.x + D[uR].a.x) / 2, pv = r.dressAxes.pivot;
  const yCut = spec.hem ? spec.hem.ys[0] : hipY - 0.06 * kH, hemBones = spec.hem ? new Set(spec.hem.bi) : new Set();
  const I0 = geo.index.array, nT = I0.length;
  // each point: the picture's brightness there, its angle round the dress's middle and its distance from it
  const lum = new Float32Array(n), ang = new Float32Array(n), rad = new Float32Array(n), Y = new Float32Array(n), _c = [0, 0, 0];
  for (let v = 0; v < n; v++) { samp(col, flip, UV.getX(v), UV.getY(v), _c); lum[v] = (0.3 * _c[0] + 0.59 * _c[1] + 0.11 * _c[2]) / 255;
    const dx = P.getX(v) - pv.x, dz = P.getZ(v) - pv.z; ang[v] = wrapA(Math.atan2(dx, dz)); rad[v] = Math.hypot(dx, dz); Y[v] = P.getY(v); }
  const DARK = O.dark || 0.15, dark = (v) => lum[v] < DARK;
  // ---- 1. the dress as it stands, laid out round its middle: the furthest surface in each direction, and the dress's own
  const yLo = ankY, yHi = yCut + 0.04 * kH, NW = O.gridW || 720, NH = Math.round((yHi - yLo) / (0.0015 * kH));
  const low = [], drs = [];
  for (let f = 0; f < nT; f += 3) { const a = I0[f], b = I0[f + 1], c = I0[f + 2]; if (Math.min(Y[a], Y[b], Y[c]) > yHi || Math.max(Y[a], Y[b], Y[c]) < yLo) continue;
    low.push(a, b, c); if ((dark(a) ? 1 : 0) + (dark(b) ? 1 : 0) + (dark(c) ? 1 : 0) >= 2) drs.push(a, b, c); }
  const GO = grid(NW, NH, yLo, yHi), GD = grid(NW, NH, yLo, yHi); raster(GO, low, ang, Y, rad, true); raster(GD, drs, ang, Y, rad, true);
  const cy = (iy) => yHi - (iy + 0.5) * (yHi - yLo) / NH, rowOf = (y) => Math.min(NH - 1, Math.max(0, Math.floor((yHi - y) / (yHi - yLo) * NH)));
  const isD = new Uint8Array(NW * NH); for (let c = 0; c < NW * NH; c++) isD[c] = GD.t[c] >= 0 && GD.z[c] >= GO.z[c] - 0.004 * kH ? 1 : 0;
  // the hem: each angle's dress followed down from the hips, unbroken (a gap of more than a centimetre ends it); where that
  // ends above the knee the slit has opened it, and the hem there is its neighbours'
  const hemY = new Float32Array(NW).fill(NaN), good = new Uint8Array(NW), gapMax = Math.round(0.012 * kH / ((yHi - yLo) / NH));
  for (let x = 0; x < NW; x++) { let last = -1, gap = 0; for (let iy = rowOf(yCut - 0.02 * kH); iy < NH; iy++) { if (isD[iy * NW + x]) { last = iy; gap = 0; } else if (++gap > gapMax) break; }
    if (last >= 0) hemY[x] = cy(last); }
  // (and only where it reaches down near the lowest of the hem: a column the slit's slanting edge crosses ends wherever it crosses)
  { const H = Array.from(hemY).filter(y => y === y).sort((a, b) => a - b); if (H.length < NW / 4) return null; const lo = H[Math.floor(H.length * 0.15)] + 0.07 * kH;
    for (let x = 0; x < NW; x++) good[x] = hemY[x] < lo ? 1 : 0; }
  { let ng = 0; for (let x = 0; x < NW; x++) ng += good[x]; if (ng < NW / 4) return null;
    for (let x = 0; x < NW; x++) if (!good[x]) { let a = 1, b = 1; while (!good[(x - a + NW) % NW]) a++; while (!good[(x + b) % NW]) b++;
      hemY[x] = (hemY[(x - a + NW) % NW] * b + hemY[(x + b) % NW] * a) / (a + b); }
    const h2 = blur(hemY, NW, 1, 6, 0); hemY.set(h2); }
  const hemAt = (a) => { const x = wrapA(a) / TAU * NW - 0.5, x0 = Math.floor(x), f = x - x0; return hemY[(x0 + NW) % NW] * (1 - f) + hemY[(x0 + 1) % NW] * f; };
  let hemMean = 0, hemLo = Infinity; for (let x = 0; x < NW; x++) { hemMean += hemY[x] / NW; hemLo = Math.min(hemLo, hemY[x]); }
  // the slit: the biggest stretch of no dress between the hips and the hem
  const comp = new Int32Array(NW * NH).fill(-1), open = (c) => !isD[c] && cy((c / NW) | 0) > hemY[c % NW] + 0.002 * kH && cy((c / NW) | 0) < yCut;
  let best = -1, bestN = 0, nc = 0; const stk = [];
  for (let c0 = 0; c0 < NW * NH; c0++) { if (comp[c0] >= 0 || !open(c0)) continue; let cnt = 0; comp[c0] = nc; stk.push(c0);
    while (stk.length) { const c = stk.pop(), x = c % NW, y = (c / NW) | 0; cnt++;
      for (const d of [y * NW + (x + 1) % NW, y * NW + (x + NW - 1) % NW, y > 0 ? c - NW : -1, y < NH - 1 ? c + NW : -1]) if (d >= 0 && comp[d] < 0 && open(d)) { comp[d] = nc; stk.push(d); } }
    if (cnt > bestN) { bestN = cnt; best = nc; } nc++; }
  let slit = null;
  if (best >= 0 && bestN > 0.01 * NW * NH) {
    let sx = 0, sz = 0; for (let c = 0; c < NW * NH; c++) if (comp[c] === best) { const a = ((c % NW) + 0.5) / NW * TAU; sx += Math.sin(a); sz += Math.cos(a); }
    const th0 = wrapA(Math.atan2(sx, sz)), g0 = new Float32Array(NH).fill(NaN), g1 = new Float32Array(NH).fill(NaN); let top = -1;
    for (let iy = 0; iy < NH; iy++) { let lo = Infinity, hi = -Infinity; for (let x = 0; x < NW; x++) if (comp[iy * NW + x] === best) { let d = ((x + 0.5) / NW * TAU - th0) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; lo = Math.min(lo, d); hi = Math.max(hi, d); }
      if (hi - lo >= 2.5 * TAU / NW) { if (top < 0) top = iy; g0[iy] = lo; g1[iy] = hi; } }
    if (top >= 0) {
      // (widening all the way down, smoothed: the scan's edges are ragged)
      for (let iy = top + 1; iy < NH; iy++) { if (!(g0[iy] === g0[iy])) { g0[iy] = g0[iy - 1]; g1[iy] = g1[iy - 1]; } g0[iy] = Math.min(g0[iy], g0[iy - 1]); g1[iy] = Math.max(g1[iy], g1[iy - 1]); }
      const s0 = blur(g0, 1, NH, 0, 6), s1 = blur(g1, 1, NH, 0, 6);
      for (let iy = top; iy < NH; iy++) { g0[iy] = s0[iy]; g1[iy] = s1[iy]; } for (let iy = top + 1; iy < NH; iy++) { g0[iy] = Math.min(g0[iy], g0[iy - 1]); g1[iy] = Math.max(g1[iy], g1[iy - 1]); }
      const m0 = (g0[top] + g1[top]) / 2; slit = { th0, top, yA: cy(top) + 0.5 * (yHi - yLo) / NH, g0, g1, m: m0, side: Math.sign(Math.sin(th0 + m0)) || 1 }; } }
  const gapAt = (y) => { if (!slit || y >= slit.yA) return null; const iy = Math.min(NH - 1, Math.max(slit.top, rowOf(y))); return [slit.g0[iy], slit.g1[iy]]; };
  // the dress's distance from its middle, every angle and height (where it isn't, the nearest that is), smoothed
  const inGap = (a, y, m = 0) => { const g = gapAt(y); if (!g) return false; let d = (a - slit.th0) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d > g[0] - m && d < g[1] + m; };
  // (and where something of her came through it (the scanner showed a bit of calf through the back), round that, so the
  //  skirt covers it)
  const Rf = new Float32Array(NW * NH); { const src = nearestFill(NW, NH, (c) => isD[c] === 1); for (let c = 0; c < NW * NH; c++) { Rf[c] = src[c] >= 0 ? GD.z[src[c]] : NaN;
    const x = c % NW, iy = (c / NW) | 0, y = cy(iy), a = (x + 0.5) / NW * TAU; if (!isD[c] && GO.t[c] >= 0 && y > hemY[x] && y < yCut && !inGap(a, y, 0.15)) Rf[c] = Math.max(Rf[c] === Rf[c] ? Rf[c] : 0, GO.z[c] + 0.004 * kH); } }
  const Rs = blur(Rf, NW, NH, 3, 3);
  const Rat = (a, y) => { const x = wrapA(a) / TAU * NW - 0.5, x0 = Math.floor(x), fx = x - x0, yy = (yHi - y) / (yHi - yLo) * NH - 0.5, y0 = Math.min(NH - 2, Math.max(0, Math.floor(yy))), fy = Math.min(1, Math.max(0, yy - y0));
    const g = (xx, yv) => Rs[yv * NW + ((xx % NW) + NW) % NW]; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy; };

  // ---- 2. what of the scan stays: above the cut, the feet, the ankles below the hem, and the leg the slit shows
  const slitCell = new Uint8Array(NW * NH); if (slit) { for (let c = 0; c < NW * NH; c++) if (comp[c] === best) slitCell[c] = 1;
    for (let it = 0; it < 3; it++) { const s2 = slitCell.slice(); for (let c = 0; c < NW * NH; c++) if (slitCell[c]) { const x = c % NW, y = (c / NW) | 0; s2[y * NW + (x + 1) % NW] = 1; s2[y * NW + (x + NW - 1) % NW] = 1; if (y > 0) s2[c - NW] = 1; if (y < NH - 1) s2[c + NW] = 1; } slitCell.set(s2); } }
  const legB = new Set(); for (let i = 0; i < spec.names.length; i++) if (/^(uLeg|lLeg|thigh|shin|knee|patella|ankleRoll|hip[LR]|ankle|foot)/.test(spec.names[i])) legB.add(i);
  const legW = (v) => { let w = 0; for (let q = 0; q < 4; q++) if (legB.has(SI[v * 4 + q])) w += SW[v * 4 + q]; return w; };
  const cellOf = (a, y) => rowOf(y) * NW + Math.min(NW - 1, Math.floor(wrapA(a) / TAU * NW));
  const keepT = new Uint8Array(nT / 3); let kSkin = 0, kAnk = 0, cut = 0;
  for (let f = 0; f < nT; f += 3) { const a = I0[f], b = I0[f + 1], c = I0[f + 2], t = f / 3, ymax = Math.max(Y[a], Y[b], Y[c]);
    if (ymax >= yCut || ymax < ankY + 0.015 * kH) { keepT[t] = 1; continue; }
    if (dark(a) || dark(b) || dark(c)) { cut++; continue; }
    // (skin below the hem: the ankles)
    if (Y[a] < hemAt(ang[a]) - 0.002 * kH && Y[b] < hemAt(ang[b]) - 0.002 * kH && Y[c] < hemAt(ang[c]) - 0.002 * kH) { keepT[t] = 1; kAnk++; continue; }
    // (the leg the slit shows: skin that's the outside of her there, on the leg)
    const ca = Math.atan2((Math.sin(ang[a]) + Math.sin(ang[b]) + Math.sin(ang[c])), (Math.cos(ang[a]) + Math.cos(ang[b]) + Math.cos(ang[c]))), cyy = (Y[a] + Y[b] + Y[c]) / 3, cr = (rad[a] + rad[b] + rad[c]) / 3, cc = cellOf(ca, cyy);
    if (O.slitSkin && slitCell[cc] && GO.t[cc] >= 0 && cr >= GO.z[cc] - 0.012 * kH && legW(a) > 0.9 && legW(b) > 0.9 && legW(c) > 0.9) { keepT[t] = 1; kSkin++; continue; }
    cut++; }
  const keep = []; for (let f = 0; f < nT; f += 3) if (keepT[f / 3]) keep.push(I0[f], I0[f + 1], I0[f + 2]);
  const used = new Uint8Array(n); for (const v of keep) used[v] = 1;
  // (points still hanging on the old hem's chains, by the cut: the weights of the nearest point above it that isn't)
  const above = []; for (let v = 0; v < n; v++) if (used[v] && Y[v] > yCut - 0.03 * kH && Y[v] < yCut + 0.1 * kH) { let ch = false; for (let q = 0; q < 4; q++) if (SW[v * 4 + q] > 0 && hemBones.has(SI[v * 4 + q])) ch = true; if (!ch) above.push(v); }
  const nearAbove = (x, y, z) => { let bi = -1, bd = Infinity; for (const v of above) { const d = (P.getX(v) - x) ** 2 + (Y[v] - y) ** 2 + (P.getZ(v) - z) ** 2; if (d < bd) { bd = d; bi = v; } } return bi; };
  const wOf = (v) => { const o = []; for (let q = 0; q < 4; q++) if (SW[v * 4 + q] > 1e-4) o.push([SI[v * 4 + q], SW[v * 4 + q]]); return o; };
  let rew = 0; for (let v = 0; v < n; v++) { if (!used[v]) continue; let ch = false; for (let q = 0; q < 4; q++) if (SW[v * 4 + q] > 0 && hemBones.has(SI[v * 4 + q])) ch = true; if (!ch) continue;
    const s = nearAbove(P.getX(v), Y[v], P.getZ(v)); if (s < 0) continue; for (let q = 0; q < 4; q++) { SI[v * 4 + q] = SI[s * 4 + q]; SW[v * 4 + q] = SW[s * 4 + q]; } rew++; }

  // ---- 3. the skirt: a tube of NC x NR, as wide as the dress was at every height, the slit where it was
  const NC = O.cols || 24, NR = O.rows || 15, NC1 = NC + 1, NV = NR * NC1;
  const y0 = yCut + 0.012 * kH, yA = slit ? Math.min(slit.yA, yCut - 0.04 * kH) : hemMean, n1 = Math.min(NR - 4, Math.max(1, Math.round((NR - 1) * (y0 - yA) / (y0 - hemMean))));
  const aA = slit ? slit.th0 + slit.m : Math.PI;      // (where the slit starts, round the dress: the tube's seam above it)
  const ga = new Float32Array(NV), gy = new Float32Array(NV), p = new Float32Array(NV * 3), row = new Uint8Array(NV);
  for (let j = 0; j < NR; j++) { const yn = j <= n1 ? y0 - (y0 - yA) * j / n1 : yA - (yA - hemMean) * (j - n1) / (NR - 1 - n1), g = j > n1 ? gapAt(yn) : null;
    for (let k = 0; k <= NC; k++) { const m = j * NC1 + k; let a;
      if (!g) a = aA + TAU * k / NC; else { const a1 = slit.th0 + g[1], a0 = slit.th0 + g[0] + TAU; a = a1 + (a0 - a1) * k / NC; }
      const y = j <= n1 ? yn : yA - (yA - hemAt(a)) * (j - n1) / (NR - 1 - n1), R = Rat(a, y) + (j === 0 ? 0.0025 : 0.0012) * kH;
      ga[m] = a; gy[m] = y; row[m] = j; p[m * 3] = pv.x + Math.sin(a) * R; p[m * 3 + 1] = y; p[m * 3 + 2] = pv.z + Math.cos(a) * R; } }
  const weld = (j) => j <= n1;      // (rows above the slit's top: closed round, the last column is the first)
  const vi = (j, k) => j * NC1 + (k === NC && weld(j) ? 0 : k);
  const sIdx = []; for (let j = 0; j < NR - 1; j++) for (let k = 0; k < NC; k++) { const a = vi(j, k), b = vi(j + 1, k), c = vi(j, k + 1), d = vi(j + 1, k + 1); sIdx.push(a, b, c, c, b, d); }
  const sUV = new Float32Array(NV * 2); for (let m = 0; m < NV; m++) { sUV[m * 2] = (m % NC1) / NC; sUV[m * 2 + 1] = 1 - row[m] / (NR - 1); }
  // its weights: the top rows exactly as the scan under them (the join moves as one); lower down, the hips and the legs
  // (the leg on that side: the thigh above the knee, the shin below), the front by the slit going with the other leg, so a
  // step through the slit opens it instead of dragging the dress
  const sw4 = new Float32Array(NV * 4), si4 = new Uint16Array(NV * 4), pin = new Uint8Array(NV);
  const legSide = (x, y, z, a) => { let sL = sstep(-1.3 * hx, 1.3 * hx, x - mid); if (slit) { const fr = sstep(0, 0.6, Math.cos(a - (slit.th0 + slit.m) + slit.side * 0.0)) * sstep(yA, yA - 0.1 * kH, y), toward = slit.side > 0 ? 1 : 0;
      const sideS = slit.side > 0 ? sL : 1 - sL; const s2 = sideS * (1 - 0.55 * fr * sstep(-0.2, 0.6, Math.cos(a))); sL = toward ? s2 : 1 - s2; } return sL; };
  for (let m = 0; m < NV; m++) { const x = p[m * 3], y = p[m * 3 + 1], z = p[m * 3 + 2], tk = sstep(kneeY - 0.04 * kH, kneeY + 0.04 * kH, y), g = 0.95 * sstep(yCut + 0.01 * kH, yCut - 0.12 * kH, y), sL = legSide(x, y, z, ga[m]);
    const c0 = [[pel, 1 - g], [uL, g * sL * tk], [lL, g * sL * (1 - tk)], [uR, g * (1 - sL) * tk], [lR, g * (1 - sL) * (1 - tk)]].filter(e => e[1] > 1e-4).flat();
    let w = fineOf(x, y, z, c0); const f = sstep(yCut - 0.07 * kH, yCut - 0.01 * kH, y);
    if (f > 0) { const s = nearAbove(x, y, z); if (s >= 0) w = mixW(w, wOf(s), f); }
    if (y >= yCut - 0.015 * kH) pin[m] = 1;
    for (let q = 0; q < 4; q++) { si4[m * 4 + q] = w[q] ? w[q][0] : 0; sw4[m * 4 + q] = w[q] ? w[q][1] : 0; } }

  // ---- 4. its picture: the scan's own dress, read off the scan round the tube (and its surface detail with it)
  const TW = O.tex || 512, TH = TW, stex = new Uint8Array(TW * TH * 4), ntex = nrm ? new Uint8Array(TW * TH * 4) : null;
  const frames = new Map(), _n = [0, 0, 0], sAcc = new Float32Array(TW * TH * 3), nAcc = new Float32Array(TW * TH * 3), sHas = new Uint8Array(TW * TH);
  const at = (A, k, j) => A[j * NC1 + k];
  // (read where the scan's dress is itself, every corner of its triangle the dress's dark: where it isn't (behind the slit's
  //  edge, the bit of calf the scanner showed through it) the fabric round it is blended in, so no skin colour comes in)
  let dAvg = [0, 0, 0], dN = 0;
  for (let ty = 0; ty < TH; ty++) { const jf = (1 - (ty + 0.5) / TH) * (NR - 1), j0 = Math.min(NR - 2, Math.floor(jf)), fy = jf - j0;
    for (let tx = 0; tx < TW; tx++) { const kf = (tx + 0.5) / TW * NC, k0 = Math.min(NC - 1, Math.floor(kf)), fx = kf - k0, o = ty * TW + tx;
      const a = (at(ga, k0, j0) * (1 - fx) + at(ga, k0 + 1, j0) * fx) * (1 - fy) + (at(ga, k0, j0 + 1) * (1 - fx) + at(ga, k0 + 1, j0 + 1) * fx) * fy;
      const y = (at(gy, k0, j0) * (1 - fx) + at(gy, k0 + 1, j0) * fx) * (1 - fy) + (at(gy, k0, j0 + 1) * (1 - fx) + at(gy, k0 + 1, j0 + 1) * fx) * fy;
      const c = cellOf(a, y); if (!isD[c]) continue; const q = GD.t[c], A = drs[q], B = drs[q + 1], C = drs[q + 2]; if (!(dark(A) && dark(B) && dark(C))) continue;
      const l1 = GD.b[c * 2], l2 = GD.b[c * 2 + 1], l3 = 1 - l1 - l2, u = l1 * UV.getX(A) + l2 * UV.getX(B) + l3 * UV.getX(C), v = l1 * UV.getY(A) + l2 * UV.getY(B) + l3 * UV.getY(C);
      samp(col, flip, u, v, _c); if ((0.3 * _c[0] + 0.59 * _c[1] + 0.11 * _c[2]) / 255 > DARK * 1.3) continue;
      sAcc[o * 3] = _c[0]; sAcc[o * 3 + 1] = _c[1]; sAcc[o * 3 + 2] = _c[2]; sHas[o] = 1; dAvg[0] += _c[0]; dAvg[1] += _c[1]; dAvg[2] += _c[2]; dN++;
      let out = [0, 0, 1];
      if (nrm) { let F = frames.get(q); if (F === undefined) { F = triFrame(P, UV, A, B, C); frames.set(q, F); }
        const N = norm3([l1 * NM.getX(A) + l2 * NM.getX(B) + l3 * NM.getX(C), l1 * NM.getY(A) + l2 * NM.getY(B) + l3 * NM.getY(C), l1 * NM.getZ(A) + l2 * NM.getZ(B) + l3 * NM.getZ(C)]);
        if (F) { samp(nrm, nflip, u, v, _n); const mx = _n[0] / 127.5 - 1, my = _n[1] / 127.5 - 1, mz = _n[2] / 127.5 - 1;
          const T = norm3(F.T.slice()), Bv = norm3(F.B.slice()), w = norm3([T[0] * mx + Bv[0] * my + N[0] * mz, T[1] * mx + Bv[1] * my + N[1] * mz, T[2] * mx + Bv[2] * my + N[2] * mz]);
          // (the detail only, against the skirt's own directions: along it round the dress, and up)
          const ts = [Math.cos(a), 0, -Math.sin(a)], k1 = dot3(ts, N); ts[0] -= N[0] * k1; ts[1] -= N[1] * k1; ts[2] -= N[2] * k1; norm3(ts);
          const bs = [N[1] * ts[2] - N[2] * ts[1], N[2] * ts[0] - N[0] * ts[2], N[0] * ts[1] - N[1] * ts[0]];      // (N x T: up the dress)
          out = norm3([dot3(w, ts), dot3(w, bs), Math.max(0.2, dot3(w, N))]); if (out[2] < 0.9) { const k = Math.sqrt((1 - 0.81) / (out[0] * out[0] + out[1] * out[1] || 1)); out = [out[0] * k, out[1] * k, 0.9]; } } }      // (the weave and folds, never a fold so steep the edge it came off shows)
      nAcc[o * 3] = out[0]; nAcc[o * 3 + 1] = out[1]; nAcc[o * 3 + 2] = out[2]; } }
  dAvg = dN ? dAvg.map(x => x / dN) : [22, 22, 26]; pullPush(sAcc, sHas, TW, TH, 3, dAvg); if (nrm) pullPush(nAcc, sHas, TW, TH, 3, [0, 0, 1]);
  for (let o = 0; o < TW * TH; o++) { stex[o * 4] = sAcc[o * 3]; stex[o * 4 + 1] = sAcc[o * 3 + 1]; stex[o * 4 + 2] = sAcc[o * 3 + 2]; stex[o * 4 + 3] = 255;
    if (ntex) { const v = norm3([nAcc[o * 3], nAcc[o * 3 + 1], nAcc[o * 3 + 2] || 1]); ntex[o * 4] = Math.round((v[0] * 0.5 + 0.5) * 255); ntex[o * 4 + 1] = Math.round((v[1] * 0.5 + 0.5) * 255); ntex[o * 4 + 2] = Math.round((v[2] * 0.5 + 0.5) * 255); ntex[o * 4 + 3] = 255; } }

  // ---- 5. the legs: tubes round each thigh and shin, from inside the hips to inside the ankles, where her legs are in the
  // scan (not on the bones' lines: Sophie's scan stands with her feet a hand's width further back than her bones)
  const sgnL = Math.sign(D[uL].a.x - mid) || 1, sideOf = (x) => (x - mid) * sgnL > 0 ? 0 : 1;      // (0: the left leg)
  const skinV = (v) => !dark(v) && legW(v) > 0.9 && Y[v] < yCut && Y[v] > ankY;
  const yT = yCut + 0.006 * kH, yB = Math.max(ankY + 0.02 * kH, hemLo - 0.014 * kH), NL = O.legRows || Math.max(12, Math.round((yT - yB) / (0.016 * kH))) + 1, NA = O.legCols || 32, NA1 = NA + 1;
  const circ = (A) => { let a = 0, b = 0, c = 0, d = 0, e = 0, g = 0, h = 0, k = 0; const m = A.length / 2;
    for (let q = 0; q < A.length; q += 2) { const x = A[q], z = A[q + 1], w = -(x * x + z * z); a += x * x; b += x * z; c += x; d += z * z; e += z; g += w * x; h += w * z; k += w; }
    const M = new THREE.Matrix3().set(a, b, c, b, d, e, c, e, m); if (Math.abs(M.determinant()) < 1e-14) return null; const S = new THREE.Vector3(g, h, k).applyMatrix3(M.invert());
    const cx = -S.x / 2, cz = -S.y / 2, r2 = cx * cx + cz * cz - S.z; return r2 > 0 ? [cx, cz, Math.sqrt(r2)] : null; };
  const ly = new Float32Array(NL); for (let j = 0; j < NL; j++) ly[j] = yT - (yT - yB) * j / (NL - 1);
  // (each ring's middle and thickness: a circle through that leg's own skin; else the other leg's, mirrored; else the rings
  //  above and below it)
  const LC = [0, 1].map(() => ({ c: new Float32Array(NL * 2).fill(NaN), r: new Float32Array(NL).fill(NaN), w: new Float32Array(NL) }));
  { const byRow = Array.from({ length: NL }, () => [[], []]);
    for (let v = 0; v < n; v++) { if (!used[v] || !skinV(v)) continue; const jf = (yT - Y[v]) / (yT - yB) * (NL - 1), j = Math.round(jf); if (j < 0 || j >= NL || Math.abs(Y[v] - ly[j]) > 0.012 * kH) continue; byRow[j][sideOf(P.getX(v))].push(P.getX(v), P.getZ(v)); }
    for (let v = 0; v < n; v++) { if (used[v] || !skinV(v)) continue; const jf = (yT - Y[v]) / (yT - yB) * (NL - 1), j = Math.round(jf); if (j < 0 || j >= NL || Math.abs(Y[v] - ly[j]) > 0.012 * kH) continue; byRow[j][sideOf(P.getX(v))].push(P.getX(v), P.getZ(v)); }
    for (let j = 0; j < NL; j++) for (let s = 0; s < 2; s++) { const A = byRow[j][s]; if (A.length < 60) continue; const C = circ(A); if (!C || C[2] < 0.025 * kH || C[2] > 0.11 * kH) continue;
      const a = Math.atan2(C[0] - pv.x, C[1] - pv.z); if (ly[j] > hemAt(a) && Math.hypot(C[0] - pv.x, C[1] - pv.z) > Rat(a, ly[j]) - 0.5 * C[2]) continue;
      LC[s].c[j * 2] = C[0]; LC[s].c[j * 2 + 1] = C[1]; LC[s].r[j] = C[2]; LC[s].w[j] = 1; }
    for (let s = 0; s < 2; s++) { const o = LC[1 - s], L = LC[s]; for (let j = 0; j < NL; j++) if (!L.w[j] && o.w[j] === 1) { L.c[j * 2] = 2 * mid - o.c[j * 2]; L.c[j * 2 + 1] = o.c[j * 2 + 1]; L.r[j] = o.r[j]; L.w[j] = 0.4; } }
    for (let s = 0; s < 2; s++) { const L = LC[s], ok = []; for (let j = 0; j < NL; j++) if (L.w[j]) ok.push(j);
      if (!ok.length) for (let j = 0; j < NL; j++) { const Lg = ly[j] > kneeY ? D[s ? uR : uL] : D[s ? lR : lL], t = (Lg.a.y - ly[j]) / (Lg.a.y - Lg.b.y || 1); L.c[j * 2] = Lg.a.x + (Lg.b.x - Lg.a.x) * t; L.c[j * 2 + 1] = Lg.a.z + (Lg.b.z - Lg.a.z) * t; L.r[j] = 0.85 * (Lg.r || 0.05 * kH); L.w[j] = 0.1; }
      else for (let j = 0; j < NL; j++) if (!L.w[j]) { let a = -1, b = -1; for (const q of ok) { if (q < j) a = q; if (q > j && b < 0) b = q; } const A = a < 0 ? b : a, B = b < 0 ? a : b, f = A === B ? 0 : (j - A) / (B - A);
        L.c[j * 2] = L.c[A * 2] * (1 - f) + L.c[B * 2] * f; L.c[j * 2 + 1] = L.c[A * 2 + 1] * (1 - f) + L.c[B * 2 + 1] * f; L.r[j] = L.r[A] * (1 - f) + L.r[B] * f; L.w[j] = 0.15; }
      for (let it = 0; it < 4; it++) { const c2 = L.c.slice(), r2 = L.r.slice(); for (let j = 0; j < NL; j++) { let sx = 0, sz = 0, sr = 0, sw = 0; for (let d = -2; d <= 2; d++) { const q = j + d; if (q < 0 || q >= NL) continue; const w = L.w[q] * (d ? 1 : 2); sx += c2[q * 2] * w; sz += c2[q * 2 + 1] * w; sr += r2[q] * w; sw += w; } L.c[j * 2] = sx / sw; L.c[j * 2 + 1] = sz / sw; L.r[j] = sr / sw; } } } }
  // (every ring's middle well inside the dress: Sophie's scan shows a bit of her right calf through the back of it, and a
  //  middle out there would put the leg through the cloth)
  for (let s = 0; s < 2; s++) for (let pass = 0; pass < 3; pass++) { const L = LC[s];
    for (let j = 0; j < NL; j++) { const x = L.c[j * 2] - pv.x, z = L.c[j * 2 + 1] - pv.z, d = Math.hypot(x, z), a = Math.atan2(x, z); if (ly[j] < hemAt(a) || inGap(a, ly[j], 0.8)) continue; const mx = Rat(a, ly[j]) - Math.max(0.035 * kH, 0.8 * L.r[j]) - 0.008 * kH;
      if (d > mx && d > 1e-6) { const k = Math.max(0, mx) / d; L.c[j * 2] = pv.x + x * k; L.c[j * 2 + 1] = pv.z + z * k; } }
    if (pass < 2) { const c2 = L.c.slice(); for (let j = 1; j < NL - 1; j++) for (const o of [0, 1]) L.c[j * 2 + o] = 0.25 * c2[j * 2 - 2 + o] + 0.5 * c2[j * 2 + o] + 0.25 * c2[j * 2 + 2 + o]; } }
  const cAt = (s, y) => { const L = LC[s], jf = Math.min(NL - 1.001, Math.max(0, (yT - y) / (yT - yB) * (NL - 1))), j0 = Math.floor(jf), f = jf - j0; return [L.c[j0 * 2] * (1 - f) + L.c[j0 * 2 + 2] * f, L.c[j0 * 2 + 1] * (1 - f) + L.c[j0 * 2 + 3] * f]; };
  // her own legs' skin laid out round each leg (the nearest skin to its middle, every angle and height; the right leg's
  // angles mirrored, so the two line up)
  const LW = 256, LH = 512, ly0 = yB - 0.01 * kH, ly1 = yT + 0.01 * kH, lrow = (y) => Math.min(LH - 1, Math.max(0, Math.floor((ly1 - y) / (ly1 - ly0) * LH)));
  const GLs = [], SKs = [], lang = new Float32Array(n), ldep = new Float32Array(n), side = new Uint8Array(n);
  for (let v = 0; v < n; v++) { if (Y[v] > ly1 + 0.03 || Y[v] < ly0 - 0.03) continue; const s = side[v] = sideOf(P.getX(v)), c = cAt(s, Y[v]), dx = P.getX(v) - c[0], dz = P.getZ(v) - c[1]; lang[v] = wrapA(Math.atan2(dx * sgnL * (s ? -1 : 1), dz)); ldep[v] = Math.hypot(dx, dz); }
  for (let s = 0; s < 2; s++) { const sk = []; for (let f = 0; f < nT; f += 3) { const a = I0[f], b = I0[f + 1], c = I0[f + 2]; if (!(skinV(a) && skinV(b) && skinV(c)) || side[a] !== s || side[b] !== s || side[c] !== s) continue; if (Math.max(ldep[a], ldep[b], ldep[c]) > 0.12 * kH) continue; sk.push(a, b, c); }
    const G = grid(LW, LH, ly0, ly1); raster(G, sk, lang, Y, ldep, true); GLs.push(G); SKs.push(sk); }
  // (the thickness round each ring: that leg's own where measured, else the other's, else the ring's circle; smoothed)
  const Lrs = [0, 1].map(s => { const F = new Float32Array(LW * LH).fill(NaN); for (let c = 0; c < LW * LH; c++) { const G = GLs[s].t[c] >= 0 ? GLs[s] : GLs[1 - s].t[c] >= 0 ? GLs[1 - s] : null; if (G) F[c] = G.z[c]; } return blur(F, LW, LH, 3, 3); });
  const keptSkin = [new Uint8Array(LW * LH), new Uint8Array(LW * LH)];
  for (let f = 0; f < keep.length; f += 3) { const a = keep[f], b = keep[f + 1], c = keep[f + 2]; if (!(skinV(a) && skinV(b) && skinV(c)) || Y[a] < hemLo) continue; for (const v of [a, b, c]) keptSkin[side[v]][lrow(Y[v]) * LW + Math.min(LW - 1, Math.floor(lang[v] / TAU * LW))] = 1; }
  for (const K of keptSkin) { const k2 = K.slice(); for (let c = 0; c < LW * LH; c++) if (k2[c]) { const x = c % LW, y = (c / LW) | 0; for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const yy = y + dy; if (yy >= 0 && yy < LH) K[yy * LW + (x + dx + LW) % LW] = 1; } } }
  // (where a level ray out from a leg's middle first meets the skirt as made: its triangles, not the dress it was measured off)
  const sTri = []; for (let f = 0; f < sIdx.length; f += 3) { const A = sIdx[f] * 3, B = sIdx[f + 1] * 3, C = sIdx[f + 2] * 3; sTri.push([A, B, C, Math.min(p[A + 1], p[B + 1], p[C + 1]), Math.max(p[A + 1], p[B + 1], p[C + 1])]); }
  const skirtHit = (ox, oy, oz, dx, dz) => { let best = Infinity;
    for (const [A, B, C, y0, y1] of sTri) { if (oy < y0 - 1e-6 || oy > y1 + 1e-6) continue;
      const e1x = p[B] - p[A], e1y = p[B + 1] - p[A + 1], e1z = p[B + 2] - p[A + 2], e2x = p[C] - p[A], e2y = p[C + 1] - p[A + 1], e2z = p[C + 2] - p[A + 2];
      const px = -e2y * dz, py = dz * e2x - dx * e2z, pz = e2y * dx, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue; const inv = 1 / det;
      const tx = ox - p[A], ty = oy - p[A + 1], tz = oz - p[A + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 0 && t < best) best = t; }
    return best; };
  const NLV = 2 * NL * NA1, lhid = new Uint8Array(NLV), lp = new Float32Array(NLV * 3), luv = new Float32Array(NLV * 2), lsi = new Uint16Array(NLV * 4), lsw = new Float32Array(NLV * 4), lIdx = [], ringMax = new Float32Array(2 * NL);
  for (let s = 0; s < 2; s++) { const U = s ? uR : uL, Lg = s ? lR : lL, ms = s ? -1 : 1;
    for (let j = 0; j < NL; j++) { const y = ly[j], c = cAt(s, y), rj = LC[s].r[j];
      for (let q = 0; q <= NA; q++) { const m = (s * NL + j) * NA1 + q, phi = TAU * (q % NA) / NA, cc = lrow(y) * LW + Math.floor(phi / TAU * LW) % LW;
        // (as thick as her own leg there where it was measured (a little inside it where the scan's own skin is kept over
        //  it), else the ring's circle; always inside the skirt)
        let R = Lrs[s][cc] === Lrs[s][cc] ? Math.min(Math.max(Lrs[s][cc], 0.85 * rj), 1.25 * rj) : rj; R = keptSkin[s][cc] ? R * 0.955 : Math.min(R, 1.1 * rj);
        const dx = Math.sin(phi) * sgnL * ms, dz = Math.cos(phi);
        const inside = (k) => { const x = c[0] + dx * R * k, z = c[1] + dz * R * k, a = Math.atan2(x - pv.x, z - pv.z), cc2 = cellOf(a, y); if (slitCell[cc2] || y < hemAt(a) - 0.004 * kH) return true; return Math.hypot(x - pv.x, z - pv.z) < Rat(a, y) - 0.007 * kH; };
        // (out of sight under the skirt (not by the slit, above the hem): a little slimmer, so the cloth's corners never catch it)
        if (y > yB + 0.03 * kH) { let vis = 0; const x1 = c[0] + dx * R, z1 = c[1] + dz * R, a1 = Math.atan2(x1 - pv.x, z1 - pv.z); for (let dA = -0.35; dA <= 0.351; dA += 0.07) for (const dy of [-0.03, 0, 0.03]) { const cc3 = cellOf(a1 + dA, y + dy * kH); if (slitCell[cc3] || y + dy * kH < hemAt(a1 + dA)) vis++; } R *= 1 - (0.12 + 0.13 * sstep(yCut - 0.12 * kH, yCut - 0.02 * kH, y)) * (1 - Math.min(1, vis / 4)); if (!vis) lhid[m] = 1; }
        let k = 1; if (!inside(1)) { let lo = lhid[m] ? 0.2 : 0.85, hi = 1; for (let it = 0; it < 12; it++) { const md = (lo + hi) / 2; if (inside(md)) lo = md; else hi = md; } k = lo; }
        const x = c[0] + dx * R * k, z = c[1] + dz * R * k; lp[m * 3] = x; lp[m * 3 + 1] = y; lp[m * 3 + 2] = z; luv[m * 2] = (s + q / NA) / 2; luv[m * 2 + 1] = (y - ly0) / (ly1 - ly0); ringMax[s * NL + j] = Math.max(ringMax[s * NL + j], R * k);
        const tk = sstep(kneeY - 0.06 * kH, kneeY + 0.06 * kH, y), w0 = []; if (tk > 1e-4) w0.push(U, tk); if (tk < 1 - 1e-4) w0.push(Lg, 1 - tk);
        let w = fineOf(x, y, z, w0); const f = sstep(yCut - (O.legBlend || 0.18) * kH, yCut + 0.004 * kH, y); if (f > 0) { const sv = nearAbove(x, y, z); if (sv >= 0) w = mixW(w, wOf(sv), f); }
        for (let t = 0; t < 4; t++) { lsi[m * 4 + t] = w[t] ? w[t][0] : 0; lsw[m * 4 + t] = w[t] ? w[t][1] : 0; } }
      if (j < NL - 1) for (let q = 0; q < NA; q++) { const a = (s * NL + j) * NA1 + q, b = a + NA1, c = a + 1, d = b + 1; if (sgnL * ms > 0) lIdx.push(a, b, c, c, b, d); else lIdx.push(a, c, b, c, d, b); } } }
  // (the skirt let out where a leg (as round as hers) would come through it standing, below the join; then each leg kept
  //  inside the skirt as it's actually made, between its points too)
  { const dA = 1.5 * Math.PI / NC, push = new Float32Array(NV);
    for (let m = 0; m < NV; m++) { const y = p[m * 3 + 1]; if (y > yCut - 0.03 * kH) continue; const a = ga[m], R0 = Math.hypot(p[m * 3] - pv.x, p[m * 3 + 2] - pv.z); let need = 0;
      for (let v = 0; v < NLV; v++) { const ly_ = lp[v * 3 + 1]; if (Math.abs(ly_ - y) > 0.03 * kH) continue; const x = lp[v * 3] - pv.x, z = lp[v * 3 + 2] - pv.z; let d = (Math.atan2(x, z) - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) > dA) continue;
        need = Math.max(need, Math.hypot(x, z) * Math.cos(d) + 0.008 * kH - R0); }
      push[m] = Math.min(0.04 * kH, Math.max(0, need)); }
    const p2 = push.slice(); for (let m = 0; m < NV; m++) { const j = row[m], k = m % NC1; let mx = p2[m]; for (const [dj, dk] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const jj = j + dj, kk = k + dk; if (jj < 0 || jj >= NR || kk < 0 || kk > NC) continue; mx = Math.max(mx, 0.6 * p2[jj * NC1 + kk]); } push[m] = mx; }
    for (let m = 0; m < NV; m++) if (push[m] > 0) { const x = p[m * 3] - pv.x, z = p[m * 3 + 2] - pv.z, d = Math.hypot(x, z) || 1; p[m * 3] += x / d * push[m]; p[m * 3 + 2] += z / d * push[m]; }
    for (let j = 0; j <= n1; j++) { const a2 = j * NC1, b2 = a2 + NC; p[b2 * 3] = p[a2 * 3]; p[b2 * 3 + 2] = p[a2 * 3 + 2]; }
    sTri.length = 0; for (let f = 0; f < sIdx.length; f += 3) { const A = sIdx[f] * 3, B = sIdx[f + 1] * 3, C = sIdx[f + 2] * 3; sTri.push([A, B, C, Math.min(p[A + 1], p[B + 1], p[C + 1]), Math.max(p[A + 1], p[B + 1], p[C + 1])]); }
    ringMax.fill(0);
    for (let s = 0; s < 2; s++) for (let j = 0; j < NL; j++) { const c = cAt(s, ly[j]); for (let q = 0; q <= NA; q++) { const m = (s * NL + j) * NA1 + q, dx = lp[m * 3] - c[0], dz = lp[m * 3 + 2] - c[1], r = Math.hypot(dx, dz) || 1e-6;
      const t = skirtHit(c[0], ly[j], c[1], dx / r, dz / r); if (t < Infinity && r > t - 0.006 * kH) { const r2 = Math.max((lhid[m] ? 0.2 : 0.85) * r, t - 0.006 * kH); lp[m * 3] = c[0] + dx / r * r2; lp[m * 3 + 2] = c[1] + dz / r * r2; }
      ringMax[s * NL + j] = Math.max(ringMax[s * NL + j], Math.hypot(lp[m * 3] - c[0], lp[m * 3 + 2] - c[1])); } } }
  // (her legs' picture, round each leg, side by side: her own skin, the other leg's mirrored where hers wasn't seen, the
  //  rest filled in from it)
  const LTW = 2 * LW, LTH = LH, ltex = new Uint8Array(LTW * LTH * 4);
  for (let s = 0; s < 2; s++) { const acc = new Float32Array(LW * LH * 3), has = new Uint8Array(LW * LH); let avg = [0, 0, 0], na = 0;
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < LW; tx++) { const c = (LH - 1 - ty) * LW + tx, o2 = GLs[s].t[c] >= 0 ? s : GLs[1 - s].t[c] >= 0 ? 1 - s : -1; if (o2 < 0) continue;      // (texture rows run up the leg; the grid's run down)
      const G = GLs[o2], sk = SKs[o2], q = G.t[c], A = sk[q], B = sk[q + 1], C = sk[q + 2], l1 = G.b[c * 2], l2 = G.b[c * 2 + 1], l3 = 1 - l1 - l2;
      samp(col, flip, l1 * UV.getX(A) + l2 * UV.getX(B) + l3 * UV.getX(C), l1 * UV.getY(A) + l2 * UV.getY(B) + l3 * UV.getY(C), _c); if ((0.3 * _c[0] + 0.59 * _c[1] + 0.11 * _c[2]) / 255 < 0.24) continue; const o = ty * LW + tx; acc.set(_c, o * 3); has[o] = 1; avg[0] += _c[0]; avg[1] += _c[1]; avg[2] += _c[2]; na++; }
    avg = na ? avg.map(x => x / na) : [190, 140, 110]; pullPush(acc, has, LW, LH, 3, avg);
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < LW; tx++) { const o = ty * LW + tx, O4 = (ty * LTW + s * LW + tx) * 4; ltex[O4] = acc[o * 3]; ltex[O4 + 1] = acc[o * 3 + 1]; ltex[O4 + 2] = acc[o * 3 + 2]; ltex[O4 + 3] = 255; } }
  // what the skirt keeps off: each leg as a chain of short capsules from ring to ring up its own middle, each ring as thick
  // as the tube there and carried as that ring of the tube is (its points' weights, together), so the chain bends and twists
  // with the tube itself
  const cen = new Float32Array(2 * NL * 3), csi = new Uint16Array(2 * NL * 4), csw = new Float32Array(2 * NL * 4);
  for (let s = 0; s < 2; s++) for (let j = 0; j < NL; j++) { const R = s * NL + j, c = cAt(s, ly[j]); cen[R * 3] = c[0]; cen[R * 3 + 1] = ly[j]; cen[R * 3 + 2] = c[1];
    const acc = new Map(); for (let q = 0; q < NA; q++) { const m = R * NA1 + q; for (let t = 0; t < 4; t++) if (lsw[m * 4 + t] > 0) acc.set(lsi[m * 4 + t], (acc.get(lsi[m * 4 + t]) || 0) + lsw[m * 4 + t]); }
    const w = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), sm = w.reduce((a, e) => a + e[1], 0) || 1; w.forEach((e, t) => { csi[R * 4 + t] = e[0]; csw[R * 4 + t] = e[1] / sm; }); }
  const caps = [], CS = Math.max(1, Math.round(0.03 * kH / ((yT - yB) / (NL - 1)))); for (let s = 0; s < 2; s++) for (let j = 0; j < NL - 1; j += CS) { const j1 = Math.min(NL - 1, j + CS); let ra = ringMax[s * NL + j], rb = ringMax[s * NL + j1]; for (let q = j + 1; q < j1; q++) { const f = (q - j) / (j1 - j), e = ringMax[s * NL + q] - (ra * (1 - f) + rb * f); if (e > 0) { ra += e; rb += e; } }
    caps.push({ a: s * NL + j, b: s * NL + j1, ra, rb, s }); }      // (a capsule every few rings, as thick as the rings it spans)
  // (how far each point of the skirt hangs off each of them as it stands: never nearer than that)
  // (the slit's two edges, below its top: the leg on that side doesn't shove them round its front (it'd wrap a strip of
  //  the edge round the thigh); the edge slides past it, behind the leg it shows)
  const edge = new Uint8Array(NV), slitLeg = slit ? (Math.sign(Math.sin(slit.th0 + slit.m)) * sgnL > 0 ? 0 : 1) : -1;
  if (slit) for (let m = 0; m < NV; m++) { const k = m % NC1; if (row[m] > n1 && (k <= 1 || k >= NC - 1)) edge[m] = 1; }
  const NCP = caps.length, d0 = new Float32Array(NV * NCP);
  for (let m = 0; m < NV; m++) caps.forEach((c, ci) => { const A = c.a * 3, B = c.b * 3, ax = cen[B] - cen[A], ay = cen[B + 1] - cen[A + 1], az = cen[B + 2] - cen[A + 2], x = p[m * 3] - cen[A], y = p[m * 3 + 1] - cen[A + 1], z = p[m * 3 + 2] - cen[A + 2], t = Math.min(1, Math.max(0, (x * ax + y * ay + z * az) / (ax * ax + ay * ay + az * az)));
    d0[m * NCP + ci] = Math.hypot(x - ax * t, y - ay * t, z - az * t); });
  if (r._clothDbg) Object.assign(r._clothDbg, { isD, hemY, comp, best, NW, NH, yLo, yHi, slit, ga, gy, keepT, Lr: Lrs[0], LW, LH, keptSkin: keptSkin[0], cen: [0, 1].map(s => Array.from(ly, y => cAt(s, y))), skirtHit });
  geo.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(keep) : Uint16Array.from(keep), 1));
  return { skirt: { p, uv: sUV, i: Uint16Array.from(sIdx), si: si4, sw: sw4, row, pin, NC, NR, n1, tex: stex, ntex, TW, TH, d0, edge, slitLeg },
    legs: { p: lp, uv: luv, i: Uint16Array.from(lIdx), si: lsi, sw: lsw, tex: ltex, TW: LTW, TH: LTH, NA, NL, hid: lhid, fit: LC.map(L => Array.from(L.w)) },
    caps, cen: { p: cen, si: csi, sw: csw }, info: { cut, kSkin, kAnk, rew, tris: keep.length / 3, was: nT / 3, slit: slit ? { yA: +yA.toFixed(3), a0: +(slit.th0 + slit.g0[NH - 1]).toFixed(2), a1: +(slit.th0 + slit.g1[NH - 1]).toFixed(2) } : null, hem: [+hemLo.toFixed(3), +hemMean.toFixed(3)], yCut: +yCut.toFixed(3), legRows: NL, n1 } };
}

// ---------------------------------------------------------------------------------------------- the meshes (each load)
export function clothMeshes(r, mesh) {
  const C = r.cloth; if (!C || !C.skirt) return null;
  const S = C.skirt, L = C.legs, mk = (px, W, H) => { const t = new THREE.DataTexture(px, W, H, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  // the skirt: its points worked out each frame (clothStep) and handed to the drawing through the hips' bone, so it's drawn,
  // lit and shadowed like the rest of her
  const g = new THREE.BufferGeometry(), NV = S.p.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(S.p.slice(), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(S.uv, 2)); g.setIndex(new THREE.BufferAttribute(S.i, 1));
  const one = new Uint16Array(NV * 4), w1 = new Float32Array(NV * 4); for (let m = 0; m < NV; m++) w1[m * 4] = 1;      // (all on bone 0, the hips: clothStep puts each point where the hips' bone carries it to where it should be)
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(one, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w1, 4)); g.computeVertexNormals();
  const tex = mk(S.tex, S.TW, S.TH), mat = new THREE.MeshLambertMaterial({ map: tex, color: 0xe6e6e6, emissive: 0x3a3a3a, emissiveMap: tex, side: THREE.DoubleSide });
  if (S.ntex) { const nt = mk(S.ntex, S.TW, S.TH); nt.colorSpace = THREE.NoColorSpace; mat.normalMap = nt; }
  const sk = new THREE.SkinnedMesh(g, mat); sk.name = 'skirt'; sk.frustumCulled = false; sk.userData.rest = S.p;
  // the legs: skinned to the thigh and shin like the rest of her
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(L.p, 3)); lg.setAttribute('uv', new THREE.BufferAttribute(L.uv, 2)); lg.setIndex(new THREE.BufferAttribute(L.i, 1));
  lg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(L.si, 4)); lg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(L.sw, 4)); lg.computeVertexNormals();
  { const N = lg.attributes.normal, NA1 = L.NA + 1; for (let s = 0; s < 2; s++) for (let j = 0; j < L.NL; j++) { const a = (s * L.NL + j) * NA1, b = a + L.NA; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  const lt = mk(L.tex, L.TW, L.TH); lt.wrapS = THREE.ClampToEdgeWrapping; const lmat = new THREE.MeshLambertMaterial({ map: lt, color: 0xe6e6e6, emissive: 0x3a3a3a, emissiveMap: lt, side: THREE.FrontSide });
  const legs = new THREE.SkinnedMesh(lg, lmat); legs.name = 'legs'; legs.frustumCulled = false;
  for (const m of [legs, sk]) { m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); mesh.parent.add(m); m.updateMatrixWorld(true); m.bind(mesh.skeleton, mesh.bindMatrix); }
  const NVs = NV, st = { x: new Float32Array(NVs * 3), pv: new Float32Array(NVs * 3), t: new Float32Array(NVs * 3), pt: new Float32Array(NVs * 3), live: false, rest: new Float32Array(NVs), ring: new Float32Array(NVs), lj: new Float32Array(NVs), cw: Array.from({ length: C.cen.p.length / 3 }, () => new THREE.Vector3()) }; st.cap = C.caps.map(c => [st.cw[c.a], st.cw[c.b]]);
  const NC1 = S.NC + 1;
  for (let m = 0; m < NVs; m++) { const j = S.row[m], k = m % NC1, p = S.p;
    if (j) { const u = m - NC1; st.rest[m] = Math.hypot(p[m * 3] - p[u * 3], p[m * 3 + 1] - p[u * 3 + 1], p[m * 3 + 2] - p[u * 3 + 2]); }
    if (k < S.NC) { const q = k + 1 === S.NC && j <= S.n1 ? m - k : m + 1; st.ring[m] = Math.hypot(p[m * 3] - p[q * 3], p[m * 3 + 1] - p[q * 3 + 1], p[m * 3 + 2] - p[q * 3 + 2]); } }
  // (the bones its points hang from, each a matrix once a frame)
  const ub = [...new Set([...Array.from(S.si).filter((_, q) => S.sw[q] > 0), ...Array.from(C.cen.si).filter((_, q) => C.cen.sw[q] > 0)])]; st.ub = ub; st.M = new Float64Array(ub.length * 12); const slot = new Map(ub.map((b, i) => [b, i * 12]));
  st.wm = new Int32Array(NVs * 4); st.ww = new Float32Array(NVs * 4); for (let q = 0; q < NVs * 4; q++) { st.wm[q] = S.sw[q] > 0 ? slot.get(S.si[q]) : -1; st.ww[q] = S.sw[q]; }
  st.ncap = C.caps.length; st.cm = Int32Array.from(C.cen.si, (b, q) => C.cen.sw[q] > 0 ? slot.get(b) : -1);
  return { skirt: sk, legs, st };
}

// ---------------------------------------------------------------------------------------------- each frame (rig.js)
// Each point of the skirt follows where the hips and legs carry it (its target), lagging and swinging, kept its length from
// the point above and from its neighbours round, pushed off the legs (never nearer a leg than it hangs off it standing,
// up to the leg's own thickness) and never far from its target. The top rows are where the scan's dress under them is.
const H3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
// CLOTH LIES ON THE FLOOR, never down through it: whichever of these n points (x, y, z, ...) are under the floor at that spot (a step
// they're hanging over, the floor they're lying on) are put on top of it, `up` over it. (Looked up only for what's low enough to be near one)
export function onFloor(A, n, x, z, up) {
  const F = FLOOR.at; if (!F) return; const near = F(x, z) + 0.5 + up; for (let o = 0; o < n * 3; o += 3) if (A[o + 1] < near) { const f = F(A[o], A[o + 2]) + up; if (A[o + 1] < f) A[o + 1] = f; }
}
const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3();
export function clothStep(rig, dt, seen) {
  const r = rig.r, O = r.clothObj, S = r.cloth.skirt, st = O.st, NC = S.NC, NC1 = NC + 1, NV = S.row.length, NR = S.NR, kH = rig.spec.kH;
  const Q = rig.Q, Sc = rig.S, P = rig.P, R = rig.spec.rest, M = st.M, X = st.x, PV = st.pv, T = st.t, p = S.p;
  for (let u = 0; u < st.ub.length; u++) { const b = st.ub[u], q = Q[b], sc = Sc[b], o = u * 12, x = q.x, y = q.y, z = q.z, w = q.w;
    const r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w), r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w), r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
    M[o] = r00 * sc.x; M[o + 1] = r01 * sc.y; M[o + 2] = r02 * sc.z; M[o + 4] = r10 * sc.x; M[o + 5] = r11 * sc.y; M[o + 6] = r12 * sc.z; M[o + 8] = r20 * sc.x; M[o + 9] = r21 * sc.y; M[o + 10] = r22 * sc.z;
    const rb = R[b]; M[o + 3] = P[b].x - (M[o] * rb.x + M[o + 1] * rb.y + M[o + 2] * rb.z); M[o + 7] = P[b].y - (M[o + 4] * rb.x + M[o + 5] * rb.y + M[o + 6] * rb.z); M[o + 11] = P[b].z - (M[o + 8] * rb.x + M[o + 9] * rb.y + M[o + 10] * rb.z); }
  for (let m = 0; m < NV; m++) { const px = p[m * 3], py = p[m * 3 + 1], pz = p[m * 3 + 2]; let tx = 0, ty = 0, tz = 0;
    for (let q = m * 4; q < m * 4 + 4; q++) { const o = st.wm[q]; if (o < 0) continue; const k = st.ww[q]; tx += k * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3]); ty += k * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7]); tz += k * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11]); }
    T[m * 3] = tx; T[m * 3 + 1] = ty; T[m * 3 + 2] = tz; }
  onFloor(T, NV, P[0].x, P[0].z, 0.006);
  const caps = r.cloth.caps, CP = st.cap, CE = r.cloth.cen; for (let R = 0; R < st.cw.length; R++) { const px = CE.p[R * 3], py = CE.p[R * 3 + 1], pz = CE.p[R * 3 + 2]; let tx = 0, ty = 0, tz = 0;
    for (let q = R * 4; q < R * 4 + 4; q++) { const o = st.cm[q]; if (o < 0) continue; const k = CE.sw[q]; tx += k * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3]); ty += k * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7]); tz += k * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11]); }
    st.cw[R].set(tx, ty, tz); }
  const h = Math.min(dt, 1 / 20); let snap = !seen || !st.live || !(h > 0);
  if (!snap) for (let m = 0; m < NV; m += 7) if (Math.abs(T[m * 3] - X[m * 3]) + Math.abs(T[m * 3 + 2] - X[m * 3 + 2]) > 0.4) { snap = true; break; }
  // (each capsule this frame: its start, its line, and a ball round it to skip it quickly)
  const d0 = S.d0, nc = caps.length, kc = 0.01 * kH, CA = st.ca || (st.ca = new Float64Array(nc * 12)), pad = 0.06 * kH, BX = st.bx || (st.bx = new Float64Array(12)), sl = S.slitLeg;
  BX.fill(Infinity, 0, 3); BX.fill(-Infinity, 3, 6); BX.fill(Infinity, 6, 9); BX.fill(-Infinity, 9, 12);
  for (let ci = 0; ci < nc; ci++) { const A = CP[ci][0], B = CP[ci][1], c = caps[ci], q = ci * 12, ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, L2 = ax * ax + ay * ay + az * az || 1e-9, rm = Math.max(c.ra, c.rb) + kc, br = 0.5 * Math.sqrt(L2) + rm;
    CA[q] = A.x; CA[q + 1] = A.y; CA[q + 2] = A.z; CA[q + 3] = ax; CA[q + 4] = ay; CA[q + 5] = az; CA[q + 6] = 1 / L2; CA[q + 7] = br * br; CA[q + 8] = (br + pad) * (br + pad); CA[q + 9] = c.ra + kc; CA[q + 10] = c.rb - c.ra; CA[q + 11] = c.s;
    const b = c.s * 6, e = rm + pad; for (let k = 0; k < 3; k++) { const u = k ? (k === 1 ? A.y : A.z) : A.x, v = k ? (k === 1 ? B.y : B.z) : B.x; BX[b + k] = Math.min(BX[b + k], u - e, v - e); BX[b + 3 + k] = Math.max(BX[b + 3 + k], u + e, v + e); } }
  const C0 = st.ca0 || (st.ca0 = new Float64Array(nc * 6)), have0 = !!st.ca0ok && !snap;
  const CL = st.cl || (st.cl = new Int32Array(NV).fill(-1)), cl = 0.02 * kH, NCI = st.nci || (st.nci = new Int16Array(NV * 2).fill(-1)), WIN = 3;      // (each point's nearest capsule on each leg, as last measured: only those round it are tried)      // (the capsules last frame)
  const half = nc >> 1, inBox = (A, o, s) => { const b = s * 6; return A[o] > BX[b] && A[o] < BX[b + 3] && A[o + 1] > BX[b + 1] && A[o + 1] < BX[b + 4] && A[o + 2] > BX[b + 2] && A[o + 2] < BX[b + 5]; };
  const pushOff = (m) => { const o = m * 3, ed = S.edge && S.edge[m], nb = m * nc;
    for (let s = 0; s < 2; s++) { const nn = NCI[m * 2 + s]; if ((ed && s === sl) || nn < 0 || !inBox(X, o, s)) continue;
      for (let ci = Math.max(s * half, nn - WIN), ce = Math.min(s * half + half, nn + WIN + 1); ci < ce; ci++) { const q = ci * 12, x = X[o] - CA[q], y = X[o + 1] - CA[q + 1], z = X[o + 2] - CA[q + 2], ax = CA[q + 3], ay = CA[q + 4], az = CA[q + 5];
        const mx = x - 0.5 * ax, my = y - 0.5 * ay, mz = z - 0.5 * az; if (mx * mx + my * my + mz * mz > CA[q + 7]) continue;
        const t = Math.min(1, Math.max(0, (x * ax + y * ay + z * az) * CA[q + 6])), rr = Math.min(CA[q + 9] + CA[q + 10] * t, 0.985 * d0[nb + ci]);
        const ex = x - ax * t, ey = y - ay * t, ez = z - az * t, d2 = ex * ex + ey * ey + ez * ez;
        if (d2 < (rr + cl) * (rr + cl)) CL[m] = fc;      // (near enough a leg that the faces round it are tried too)
        if (d2 >= rr * rr) continue;
        // (out on the side it belongs: its target's, where that's clear of the leg; else where it was last frame against where
        //  the leg was, so a leg moving fast, or the cloth, never goes through and out the other side)
        let sx = 0, sy = 0, sz = 0; { const tx = T[o] - CA[q], ty = T[o + 1] - CA[q + 1], tz = T[o + 2] - CA[q + 2], tt = Math.min(1, Math.max(0, (tx * ax + ty * ay + tz * az) * CA[q + 6])), rT = CA[q + 9] + CA[q + 10] * tt;
          sx = tx - ax * tt; sy = ty - ay * tt; sz = tz - az * tt;
          if (sx * sx + sy * sy + sz * sz < 0.64 * rT * rT) { if (have0) { const b = ci * 6, bx = C0[b + 3] - C0[b], by = C0[b + 4] - C0[b + 1], bz = C0[b + 5] - C0[b + 2], px = PV[o] - C0[b], py = PV[o + 1] - C0[b + 1], pz = PV[o + 2] - C0[b + 2], tp = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9);
            sx = px - bx * tp; sy = py - by * tp; sz = pz - bz * tp; const k = (sx * ax + sy * ay + sz * az) * CA[q + 6]; sx -= ax * k; sy -= ay * k; sz -= az * k;
            if (tp < 0.02 || tp > 0.98 || t < 0.02 || t > 0.98 || sx * sx + sy * sy + sz * sz < 0.25 * rr * rr) sx = sy = sz = 0; } else sx = sy = sz = 0; } }
        if ((sx * ex + sy * ey + sz * ez < 0 || d2 < 1e-10) && sx * sx + sy * sy + sz * sz > 1e-10) { const k = rr / H3(sx, sy, sz); X[o] = CA[q] + ax * t + sx * k; X[o + 1] = CA[q + 1] + ay * t + sy * k; X[o + 2] = CA[q + 2] + az * t + sz * k; }
        else if (d2 > 1e-12) { const k = rr / Math.sqrt(d2) - 1; X[o] += ex * k; X[o + 1] += ey * k; X[o + 2] += ez * k; } } } };
  // (how near its target comes to a leg: the cloth gets less leeway there)
  const roomOf = (m) => { const o = m * 3; let room = Infinity;
    for (let s = 0; s < 2; s++) { NCI[m * 2 + s] = -1; if (!inBox(T, o, s)) continue; let best = Infinity;
      for (let ci = s * half, ce = ci + half; ci < ce; ci++) { const q = ci * 12, x = T[o] - CA[q], y = T[o + 1] - CA[q + 1], z = T[o + 2] - CA[q + 2], ax = CA[q + 3], ay = CA[q + 4], az = CA[q + 5];
        const mx = x - 0.5 * ax, my = y - 0.5 * ay, mz = z - 0.5 * az; if (mx * mx + my * my + mz * mz > CA[q + 8]) continue;
        const t = Math.min(1, Math.max(0, (x * ax + y * ay + z * az) * CA[q + 6])), ex = x - ax * t, ey = y - ay * t, ez = z - az * t;
        const d = Math.sqrt(ex * ex + ey * ey + ez * ez) - (CA[q + 9] + CA[q + 10] * t); if (d < best) { best = d; NCI[m * 2 + s] = ci; } room = Math.min(room, d); } }
    return room; };
  const RM = st.room || (st.room = new Float32Array(NV).fill(NaN)), fc = st.fc = (st.fc || 0) + 1;
  if (snap) { X.set(T); if (seen) for (let m = 0; m < NV; m++) if (!S.pin[m]) { RM[m] = roomOf(m); if (RM[m] < 0.02 * kH) pushOff(m); } PV.set(X); st.pt.set(T); st.live = seen; }
  else {
    const drag = Math.exp(-2.5 * h), lim = 0.07 * kH, vmax = 1.2 * h, PT = st.pt, n1 = S.n1, top = st.top || (st.top = (() => { let t = 0; for (let m = 0; m < NV; m++) if (S.pin[m]) t = Math.max(t, S.row[m]); return t; })());
    for (let m = 0; m < NV; m++) { const o = m * 3, j = S.row[m];
      if (S.pin[m]) { X[o] = T[o]; X[o + 1] = T[o + 1]; X[o + 2] = T[o + 2]; PV[o] = T[o]; PV[o + 1] = T[o + 1]; PV[o + 2] = T[o + 2]; st.lj[m] = 0; continue; }
      const fr = (j - top) / Math.max(1, NR - 1 - top), f = 1 - Math.exp(-(26 - 12 * fr) * h);
      for (let c = 0; c < 3; c++) { const x = X[o + c], v = (x - PV[o + c]) * drag; PV[o + c] = x; X[o + c] = x + v + (T[o + c] - x - v) * f; }
      { const ex = X[o] - PV[o] - (T[o] - PT[o]), ey = X[o + 1] - PV[o + 1] - (T[o + 1] - PT[o + 1]), ez = X[o + 2] - PV[o + 2] - (T[o + 2] - PT[o + 2]), ev = H3(ex, ey, ez);
        if (ev > vmax) { const k = 1 - vmax / ev; X[o] -= ex * k; X[o + 1] -= ey * k; X[o + 2] -= ez * k; } }
      { const u = o - NC1 * 3; let dx = X[o] - X[u], dy = X[o + 1] - X[u + 1], dz = X[o + 2] - X[u + 2]; const L = H3(dx, dy, dz) || 1, Rr = st.rest[m], Rt = Math.max(Rr, H3(T[o] - T[u], T[o + 1] - T[u + 1], T[o + 2] - T[u + 2]));      // (as long as it hangs, or as far as the legs stretch it)
        if (L > 1.03 * Rt || L < 0.85 * Rr) { const k = Math.min(1.03 * Rt, Math.max(0.85 * Rr, L)) / L; X[o] = X[u] + dx * k; X[o + 1] = X[u + 1] + dy * k; X[o + 2] = X[u + 2] + dz * k; } }
      if ((m + fc) % 3 === 0 || !(RM[m] === RM[m])) RM[m] = roomOf(m); const room = RM[m];      // (re-measured every third frame, in turn)
      const lj = lim * fr * Math.min(1, Math.max(0, room / (0.06 * kH))), dx = X[o] - T[o], dy = X[o + 1] - T[o + 1], dz = X[o + 2] - T[o + 2], e = H3(dx, dy, dz);
      if (e > lj) { const k = lj / (e || 1); X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; }
      st.lj[m] = lj; }
    // (round each row: neighbours never more than 1.3 times as far apart as they hang standing; then back within reach)
    for (let it = 0; it < 2; it++) for (let m = 0; m < NV; m++) { const k = m % NC1, j = S.row[m]; if (k >= NC || S.pin[m]) continue; const q = k + 1 === NC && j <= n1 ? m - k : m + 1, a = m * 3, b = q * 3;
      const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = H3(dx, dy, dz), mx = 1.3 * Math.max(st.ring[m], Math.min(1.5 * st.ring[m], H3(T[b] - T[a], T[b + 1] - T[a + 1], T[b + 2] - T[a + 2])));
      if (d > mx) { const kk = 0.5 * (d - mx) / d; X[a] += dx * kk; X[a + 1] += dy * kk; X[a + 2] += dz * kk; X[b] -= dx * kk; X[b + 1] -= dy * kk; X[b + 2] -= dz * kk; } }
    // (the cloth's stiffness against bending: each point's offset from its target eased towards its neighbours', more so
    //  lower down, so the hem swings as one edge instead of going ragged)
    const D = st.tmp || (st.tmp = new Float32Array(NV * 3)), nbr = st.nbr || (st.nbr = (() => { const A = new Int32Array(NV * 4).fill(-1);
      for (let m = 0; m < NV; m++) { const j = S.row[m], k = m % NC1, w = j <= n1; if (k === NC && w) continue; A[m * 4] = k > 0 ? m - 1 : w ? j * NC1 + NC - 1 : -1; A[m * 4 + 1] = k + 1 === NC && w ? j * NC1 : k < NC ? m + 1 : -1; A[m * 4 + 2] = j > 0 ? m - NC1 : -1; A[m * 4 + 3] = j < NR - 1 ? m + NC1 : -1; } return A; })());
    { for (let m = 0; m < NV * 3; m++) D[m] = X[m] - T[m];
      for (let m = 0; m < NV; m++) { if (S.pin[m] || nbr[m * 4] < 0 && nbr[m * 4 + 1] < 0) continue; const o = m * 3, fr = (S.row[m] - top) / Math.max(1, NR - 1 - top), be = 0.25 + 0.5 * fr; let ax = 0, ay = 0, az = 0, n = 0;
        for (let e = 0; e < 4; e++) { const q = nbr[m * 4 + e]; if (q < 0) continue; const wq = e < 2 ? 1 : 0.5; ax += D[q * 3] * wq; ay += D[q * 3 + 1] * wq; az += D[q * 3 + 2] * wq; n += wq; }
        if (n) { X[o] += be * (ax / n - D[o]); X[o + 1] += be * (ay / n - D[o + 1]); X[o + 2] += be * (az / n - D[o + 2]); } } }
    // (no row passing the one above it, and no two neighbours round a row closer than half as far apart as they hang)
    for (let m = NC1; m < NV; m++) { if (S.pin[m]) continue; const o = m * 3, u = o - NC1 * 3, tx = T[o] - T[u], ty = T[o + 1] - T[u + 1], tz = T[o + 2] - T[u + 2], L2 = tx * tx + ty * ty + tz * tz || 1e-9, pr = ((X[o] - X[u]) * tx + (X[o + 1] - X[u + 1]) * ty + (X[o + 2] - X[u + 2]) * tz) / L2;
      if (pr < 0.45) { const k = 0.45 - pr; X[o] += tx * k; X[o + 1] += ty * k; X[o + 2] += tz * k; } }
    for (let m = 0; m < NV; m++) { const k = m % NC1, j = S.row[m]; if (k >= NC) continue; const q = k + 1 === NC && j <= n1 ? m - k : m + 1, a = m * 3, b = q * 3, mn = 0.45 * st.ring[m]; if (S.pin[m] && S.pin[q]) continue;
      const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = H3(dx, dy, dz); if (d >= mn || d < 1e-9) continue; const fa = S.pin[m] ? 0 : S.pin[q] ? 1 : 0.5, fb = 1 - fa, kk = (mn - d) / d;
      X[a] -= dx * kk * fa; X[a + 1] -= dy * kk * fa; X[a + 2] -= dz * kk * fa; X[b] += dx * kk * fb; X[b + 1] += dy * kk * fb; X[b + 2] += dz * kk * fb; }
    for (let m = 0; m < NV; m++) { if (S.pin[m]) continue; const o = m * 3, dx = X[o] - T[o], dy = X[o + 1] - T[o + 1], dz = X[o + 2] - T[o + 2], e = H3(dx, dy, dz), lj = st.lj[m];
      if (e > lj) { const k = lj / (e || 1); X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; }
      if (RM[m] < lj + 0.02 * kH) pushOff(m); }      // (and last, off the legs (only those near enough one to touch it): nothing else gets the last word over that)
    // (and each face's middle off them too, its corners moved together: a leg can't come through between the points)
    const qk = kc, VS = st.vs || (st.vs = new Int32Array(4));      // (the faces kept off the legs themselves; the points a centimetre clear)
    const pushSet = (n) => { let nf = 0, near = false, cx = 0, cy = 0, cz = 0, edq = false;
      for (let i = 0; i < n; i++) { const v = VS[i]; if (!S.pin[v]) nf++; if (CL[v] === fc) near = true; if (S.edge && S.edge[v]) edq = true; cx += X[v * 3]; cy += X[v * 3 + 1]; cz += X[v * 3 + 2]; }
      if (!nf || !near) return; cx /= n; cy /= n; cz /= n;
      for (let s2 = 0; s2 < 2; s2++) { if (edq && s2 === sl) continue; const bb = s2 * 6; if (!(cx > BX[bb] && cx < BX[bb + 3] && cy > BX[bb + 1] && cy < BX[bb + 4] && cz > BX[bb + 2] && cz < BX[bb + 5])) continue;
        let nn = -1; for (let i = 0; i < n && nn < 0; i++) nn = NCI[VS[i] * 2 + s2]; if (nn < 0) continue;
        for (let ci = Math.max(s2 * half, nn - WIN), ce = Math.min(s2 * half + half, nn + WIN + 1); ci < ce; ci++) { const q = ci * 12, x = cx - CA[q], y = cy - CA[q + 1], z = cz - CA[q + 2], ax = CA[q + 3], ay = CA[q + 4], az = CA[q + 5];
          const mx = x - 0.5 * ax, my = y - 0.5 * ay, mz = z - 0.5 * az; if (mx * mx + my * my + mz * mz > CA[q + 7]) continue;
          let dr = 0; for (let i = 0; i < n; i++) dr += d0[VS[i] * nc + ci];
          const t = Math.min(1, Math.max(0, (x * ax + y * ay + z * az) * CA[q + 6])), rr = Math.min(CA[q + 9] - qk + CA[q + 10] * t, 0.96 * dr / n);
          const ex = x - ax * t, ey = y - ay * t, ez = z - az * t, d2 = ex * ex + ey * ey + ez * ez; if (d2 >= rr * rr || d2 < 1e-12) continue;
          const dd = Math.sqrt(d2), k = Math.min(2 * (rr - dd), (rr - dd) * n / nf) / dd;
          for (let i = 0; i < n; i++) { const v = VS[i]; if (S.pin[v]) continue; X[v * 3] += ex * k; X[v * 3 + 1] += ey * k; X[v * 3 + 2] += ez * k; } } } };
    const vi = (j, k) => j * NC1 + (k === NC && j <= n1 ? 0 : k);
    for (let j = 0; j < NR - 1; j++) for (let k = 0; k < NC; k++) { VS[0] = vi(j, k); VS[1] = vi(j + 1, k); VS[2] = vi(j, k + 1); VS[3] = vi(j + 1, k + 1); pushSet(4); }
    PT.set(T);
  }
  for (let ci = 0; ci < nc; ci++) { const q = ci * 12, b = ci * 6; C0[b] = CA[q]; C0[b + 1] = CA[q + 1]; C0[b + 2] = CA[q + 2]; C0[b + 3] = CA[q] + CA[q + 3]; C0[b + 4] = CA[q + 1] + CA[q + 4]; C0[b + 5] = CA[q + 2] + CA[q + 5]; } st.ca0ok = true;
  onFloor(X, NV, P[0].x, P[0].z, 0.006);
  // (the closed rows' last column is their first)
  for (let j = 0; j <= S.n1; j++) { const a = j * NC1, b = a + NC; X[b * 3] = X[a * 3]; X[b * 3 + 1] = X[a * 3 + 1]; X[b * 3 + 2] = X[a * 3 + 2]; }
  // into the hips' bone's own space (the drawing carries it back out): pos = rest + (S Q)^-1 (x - P)
  const g = O.skirt.geometry, PA = g.attributes.position, NA = g.attributes.normal, pa = PA.array, na = NA.array, idx = g.index.array, b0 = R[0], q0 = _q.copy(Q[0]).invert(), s0 = Sc[0];
  na.fill(0);
  for (let f = 0; f < idx.length; f += 3) { const a = idx[f] * 3, b = idx[f + 1] * 3, c = idx[f + 2] * 3, ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[c] - X[a], vy = X[c + 1] - X[a + 1], vz = X[c + 2] - X[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; na[a] += nx; na[a + 1] += ny; na[a + 2] += nz; na[b] += nx; na[b + 1] += ny; na[b + 2] += nz; na[c] += nx; na[c + 1] += ny; na[c + 2] += nz; }
  for (let j = 0; j <= S.n1; j++) { const a = j * NC1 * 3, b = (j * NC1 + NC) * 3; na[b] = na[a]; na[b + 1] = na[a + 1]; na[b + 2] = na[a + 2]; }
  { const x = q0.x, y = q0.y, z = q0.z, w = q0.w, r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w), r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w), r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
    const px = P[0].x, py = P[0].y, pz = P[0].z, ix = 1 / s0.x, iy = 1 / s0.y, iz = 1 / s0.z;
    for (let m = 0; m < NV; m++) { const o = m * 3, vx = X[o] - px, vy = X[o + 1] - py, vz = X[o + 2] - pz; pa[o] = b0.x + (r00 * vx + r01 * vy + r02 * vz) * ix; pa[o + 1] = b0.y + (r10 * vx + r11 * vy + r12 * vz) * iy; pa[o + 2] = b0.z + (r20 * vx + r21 * vy + r22 * vz) * iz;
      const nx = na[o], ny = na[o + 1], nz = na[o + 2], wx = r00 * nx + r01 * ny + r02 * nz, wy = r10 * nx + r11 * ny + r12 * nz, wz = r20 * nx + r21 * ny + r22 * nz, l = 1 / (Math.sqrt(wx * wx + wy * wy + wz * wz) || 1); na[o] = wx * l; na[o + 1] = wy * l; na[o + 2] = wz * l; } }
  PA.needsUpdate = true; NA.needsUpdate = true;
}
