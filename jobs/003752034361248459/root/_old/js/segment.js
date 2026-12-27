// BODY PARTS CUT FROM THE SCAN BY WHAT THEY ARE (docs/rig.md): the skin's weights worked out from the scan's own shape and
// picture where nearest-bone skinning can't tell things apart. Everything here runs once when a person is first skinned
// and is kept with the finished skin (ragdoll.js), so it costs nothing on later loads.
//   hemSplit: a pair of shorts' hem over the knee: the cloth goes with the thigh, the leg's skin below it with the shin.
import * as THREE from 'three';
import { picOf } from './famtex.js';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// the model's own picture, small, read back once: the colour (0..1 r, g, b) at a point's texture place
export function texSampler(map, uv, N = 512) {
  const im = picOf(map); if (!im || !uv || typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N);
  const px = g.getImageData(0, 0, N, N).data, flip = map.flipY; cv.width = cv.height = 1;
  const at = (u, w, out) => { u %= 1; w %= 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4;
    out[0] = px[o] / 255; out[1] = px[o + 1] / 255; out[2] = px[o + 2] / 255; return out; };
  return { at, vert: (i, out) => at(uv.getX(i), uv.getY(i), out), tri: (a, b, c, out) => at((uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3, (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3, out) };
}

// copies of one point (a texture seam) share a number, so the cut and the weights never split them
export function weldIds(pos, q = 4000) {
  const n = pos.count, id = new Int32Array(n), seen = new Map(); let m = 0;
  for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * q) + ',' + Math.round(pos.getY(i) * q) + ',' + Math.round(pos.getZ(i) * q); let j = seen.get(k); if (j === undefined) { j = m++; seen.set(k, j); } id[i] = j; }
  return { id, count: m };
}

const share = (si, sw, v, b) => { let w = 0; for (let j = 0; j < 4; j++) if (si[v * 4 + j] === b) w += sw[v * 4 + j]; return w; };
// move all of a point's weight on bone `from` onto bone `to` (kept heaviest first)
function moveWeight(si, sw, v, from, to, amount = 1) {
  const o = v * 4; let wf = 0, slotT = -1; for (let j = 0; j < 4; j++) { if (si[o + j] === from && sw[o + j] > 0) wf += sw[o + j]; if (si[o + j] === to && sw[o + j] > 0) slotT = j; }
  const m = wf * amount; if (m <= 0) return;
  for (let j = 0; j < 4; j++) if (si[o + j] === from && sw[o + j] > 0) sw[o + j] *= 1 - amount;
  if (slotT < 0) { let lo = 0; for (let j = 1; j < 4; j++) if (sw[o + j] < sw[o + lo]) lo = j; if (sw[o + lo] > 1e-6) { /* (no room: the smallest goes) */ } si[o + lo] = to; sw[o + lo] = m; }
  else sw[o + slotT] += m;
  sortSlots(si, sw, v);
}
function sortSlots(si, sw, v) { const o = v * 4; let t = 0; for (let j = 0; j < 4; j++) t += sw[o + j]; for (let j = 0; j < 4; j++) sw[o + j] /= t || 1;
  for (let a = 1; a < 4; a++) for (let c = a; c > 0 && sw[o + c] > sw[o + c - 1]; c--) { const ti = si[o + c], tw = sw[o + c]; si[o + c] = si[o + c - 1]; sw[o + c] = sw[o + c - 1]; si[o + c - 1] = ti; sw[o + c - 1] = tw; }
  for (let j = 0; j < 4; j++) if (sw[o + j] <= 0) { sw[o + j] = 0; si[o + j] = 0; } }

// SHORTS' HEMS AT THE KNEE. The knee's skin blends from the thigh to the shin over a band either side of the joint; where a
// pair of shorts ends inside that band, the hem's cloth and the leg's skin just under it were each part thigh and part
// shin, and the smoothing had mixed them, so a bent knee pulled the skin under the hem out in brown shards and the hem
// bent with the knee. Here each triangle round the knee is told apart by its colour in the scan's picture (the leg's own
// skin, measured down the shin, against the shorts' cloth, measured up the thigh): all of the cloth goes with the thigh
// (shorts don't bend at the knee), and the skin is the shin's, blending in from the hem's edge over a few centimetres of
// skin only (measured over the skin's surface from the hem), so nothing is ever stretched across the hem itself.
// A leg whose skin and cloth can't be told apart (long trousers, leggings, a long dress) is left as it was.
export function hemSplit(r, geo, si, sw, tex) {
  const out = {}; if (!geo.index || !tex) return out;
  const D = r.defs, kH = r.height / 1.68, pos = geo.attributes.position, idx = geo.index.array, n = pos.count;
  const W = weldIds(pos), c3 = [0, 0, 0], v = new THREE.Vector3();
  for (const S of ['L', 'R']) {
    const u = D.findIndex(d => d.name === 'uLeg' + S), l = D.findIndex(d => d.name === 'lLeg' + S); if (u < 0 || l < 0) continue;
    const J = D[l].a, dir = D[l].dir.clone().add(D[u].dir).normalize(), rr = 0.085 * kH;
    const y0 = J.y - 0.13 * kH, y1 = J.y + 0.2 * kH;
    // the leg's own points round the knee (nothing else on them)
    const inR = new Uint8Array(n); let cnt = 0;
    for (let i = 0; i < n; i++) { const y = pos.getY(i); if (y < y0 || y > y1) continue; if (share(si, sw, i, u) + share(si, sw, i, l) < 0.97) continue; inR[i] = 1; cnt++; }
    if (cnt < 100) continue;
    // the two colours: the skin down the shin (below the knee's band) and the cloth up the thigh
    const col = (lo, hi) => { const A = []; for (let i = 0; i < n; i++) { if (!inR[i]) continue; const y = pos.getY(i); if (y < lo || y > hi) continue; A.push(tex.vert(i, [0, 0, 0])); }
      if (A.length < 20) return null; const m = [0, 1, 2].map(k => { const s = A.map(a => a[k]).sort((p, q) => p - q); return s[s.length >> 1]; }); return m; };
    const skin = col(y0, J.y - 0.09 * kH), cloth = col(J.y + 0.13 * kH, y1);
    const info = out[S] = { skin: skin && skin.map(x => +x.toFixed(2)), cloth: cloth && cloth.map(x => +x.toFixed(2)) };
    if (!skin || !cloth) { info.skip = 'no colours'; continue; }
    const dc = Math.hypot(skin[0] - cloth[0], skin[1] - cloth[1], skin[2] - cloth[2]), skinLike = skin[0] - skin[2] > 0.06 && skin[0] >= skin[1];
    info.diff = +dc.toFixed(2);
    if (dc < 0.12 || !skinLike) { info.skip = 'skin and cloth alike'; continue; }
    // each triangle round the knee: nearer the skin's colour or the cloth's
    const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + 2 * ((a[0] - a[2]) - (b[0] - b[2])) ** 2;      // (and how warm it is: skin in shadow is still warmer than grey or beige cloth in shadow)
    const tris = [], lab = [];
    for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2]; if (!inR[a] || !inR[b] || !inR[c]) continue;
      tex.tri(a, b, c, c3); const isCloth = dist(c3, cloth) < dist(c3, skin); tris.push(f); lab.push(isCloth ? 1 : 0); }
    // tidied: a speck of one among the other (a freckle, a crease's shadow) takes its neighbours' (by shared points)
    const triOfW = new Map(); tris.forEach((f, t) => { for (let e = 0; e < 3; e++) { const w = W.id[idx[f + e]]; (triOfW.get(w) || triOfW.set(w, []).get(w)).push(t); } });
    for (let it = 0; it < 3; it++) { const nl = lab.slice(); let ch = 0;
      tris.forEach((f, t) => { let c = 0, s = 0; for (let e = 0; e < 3; e++) for (const t2 of triOfW.get(W.id[idx[f + e]])) if (t2 !== t) { c += lab[t2]; s++; } if (!s) return; const k = lab[t] ? 1 - c / s : c / s; if (k > 0.75) { nl[t] = 1 - lab[t]; ch++; } });
      lab.splice(0, lab.length, ...nl); if (!ch) break; }
    // the cloth must hang from the thigh: cloth not joined (through cloth) to the top of the band is a stain on the skin; skin not
    // joined (through skin) to the bottom of the band is a gap in the cloth's picture
    const keepJoined = (want, seedY, up) => { const seen = new Uint8Array(tris.length), st = [];
      tris.forEach((f, t) => { if (lab[t] !== want) return; let y = 0; for (let e = 0; e < 3; e++) y += pos.getY(idx[f + e]) / 3; if (up ? y > seedY : y < seedY) { seen[t] = 1; st.push(t); } });
      while (st.length) { const t = st.pop(), f = tris[t]; for (let e = 0; e < 3; e++) for (const t2 of triOfW.get(W.id[idx[f + e]])) if (!seen[t2] && lab[t2] === want) { seen[t2] = 1; st.push(t2); } }
      let flip = 0; tris.forEach((f, t) => { if (lab[t] === want && !seen[t]) { lab[t] = 1 - want; flip++; } }); return flip; };
    info.stains = keepJoined(1, J.y + 0.12 * kH, true); info.gaps = keepJoined(0, J.y - 0.08 * kH, false);
    // the hem: points on both cloth and skin. Where is it?
    const wCloth = new Uint8Array(W.count), wSkin = new Uint8Array(W.count);
    tris.forEach((f, t) => { for (let e = 0; e < 3; e++) (lab[t] ? wCloth : wSkin)[W.id[idx[f + e]]] = 1; });
    let hemN = 0, hemLo = 1e9, hemHi = -1e9, clothN = 0;
    for (let i = 0; i < n; i++) { if (!inR[i]) continue; const w = W.id[i]; if (wCloth[w]) clothN++; if (wCloth[w] && wSkin[w]) { hemN++; const y = pos.getY(i); hemLo = Math.min(hemLo, y); hemHi = Math.max(hemHi, y); } }
    info.hem = hemN; info.clothN = clothN;
    if (hemN < 12 || clothN < 50) { info.skip = 'no hem'; continue; }
    info.hemY = [+(hemLo - J.y).toFixed(3), +(hemHi - J.y).toFixed(3)];
    // (a hem well above the knee's band is left as it was: the knee bends in the skin below it already)
    if (hemLo > J.y + 1.6 * rr) { info.skip = 'hem above the knee'; continue; }
    // (and a hem below the knee (a tight skirt, long shorts) isn't a pair of shorts over it: left as it was)
    if (hemHi < J.y + 0.02 * kH) { info.skip = 'hem below the knee'; continue; }
    // the skin's distance from the hem, over the skin (each copy of a point the same)
    const dW = new Float32Array(W.count).fill(1e9), wPos = new Float32Array(W.count * 3);
    for (let i = 0; i < n; i++) { const w = W.id[i]; wPos[w * 3] = pos.getX(i); wPos[w * 3 + 1] = pos.getY(i); wPos[w * 3 + 2] = pos.getZ(i); if (inR[i] && wCloth[w]) dW[w] = 0; }
    const edges = []; tris.forEach((f, t) => { if (lab[t]) return; for (let e = 0; e < 3; e++) { const a = W.id[idx[f + e]], b = W.id[idx[f + (e + 1) % 3]]; edges.push(a, b, Math.hypot(wPos[a * 3] - wPos[b * 3], wPos[a * 3 + 1] - wPos[b * 3 + 1], wPos[a * 3 + 2] - wPos[b * 3 + 2])); } });
    for (let it = 0; it < 200; it++) { let ch = 0; for (let k = 0; k < edges.length; k += 3) { const a = edges[k], b = edges[k + 1], L = edges[k + 2]; if (dW[a] + L < dW[b] - 1e-7) { dW[b] = dW[a] + L; ch++; } else if (dW[b] + L < dW[a] - 1e-7) { dW[a] = dW[b] + L; ch++; } } if (!ch) break; }
    // the weights: the cloth all thigh; the skin the knee's blend, from nothing at the hem to all of it 6 cm of skin away
    const band = 0.06 * kH; let moved = 0;
    for (let i = 0; i < n; i++) { if (!inR[i]) continue; const w = W.id[i], tot = share(si, sw, i, u) + share(si, sw, i, l);
      let t;
      if (wCloth[w]) t = 0;
      else { v.fromBufferAttribute(pos, i); const t0 = sstep(-rr, rr, v.sub(J).dot(dir)); t = t0 * sstep(0, band, dW[w]); }
      // (set exactly: the shin's share t of what's on the leg)
      const o = i * 4, rest = []; for (let j = 0; j < 4; j++) { const b = si[o + j]; if (b !== u && b !== l && sw[o + j] > 0) rest.push([b, sw[o + j]]); }
      const ent = rest.concat([[u, tot * (1 - t)], [l, tot * t]]).filter(e => e[1] > 1e-5).sort((p, q) => q[1] - p[1]).slice(0, 4);
      for (let j = 0; j < 4; j++) { si[o + j] = ent[j] ? ent[j][0] : 0; sw[o + j] = ent[j] ? ent[j][1] : 0; } sortSlots(si, sw, i); moved++; }
    info.moved = moved;
  }
  return out;
}

// THE HAND, RE-CUT FROM ITS SHAPE. Measured over the hand's own surface from the wrist, the fingers and the thumb are the
// places furthest away; walking back down from each tip, a finger stays a piece of its own until it meets the next one at
// the web between them (a merge tree of the distance: each finger's base is where its piece joins another). That finds
// the real gaps between the fingers wherever they are (fanned out, crooked, long or short), not the hand's width split
// evenly. The thumb is the piece that leaves the hand furthest round from the fingers' way, on the index finger's side.
// Each finger's own line runs from the middle of its base to its tip; its knuckle is a quarter of its length back into the
// hand from the web, and its two further joints at 47% and 76% of the way from the knuckle to the tip. The thumb's three:
// its root down by the wrist, the joint at the web and the one between.
// Returns null for a hand whose fingers can't be told apart (joined by skin all the way along, or pressed against
// something in the scan): those keep the even split.
// (marks: where each finger is on this very hand, xmas/fingermarks.js: used as they are)
export function handCut(geo, list, ax, kH, marks) {
  const pos = geo.attributes.position, idx = geo.index && geo.index.array; if (marks) return cutFrom(markedFingers(pos, list, ax, kH, marks), list.length, ax, true);
  if (!idx || list.length < 200) return null;
  // (worked on the hand laid flat: its skin drawn onto the palm's plane at a millimetre a pixel, so the gaps between the fingers
  //  are gaps in the picture whatever the scan's mesh is like inside them; front and back of a finger land on the same pixels)
  const v = new THREE.Vector3(), n = list.length, tq = new Float32Array(n), uq = new Float32Array(n), inL = new Map();
  let t0 = 1e9, t1 = -1e9, u0 = 1e9, u1 = -1e9;
  for (let q = 0; q < n; q++) { v.fromBufferAttribute(pos, list[q]).sub(ax.knuckle); tq[q] = v.dot(ax.along); uq[q] = v.dot(ax.width); inL.set(list[q], q);
    t0 = Math.min(t0, tq[q]); t1 = Math.max(t1, tq[q]); u0 = Math.min(u0, uq[q]); u1 = Math.max(u1, uq[q]); }
  const px = 0.001 * kH, GW = Math.ceil((u1 - u0) / px) + 3, GH = Math.ceil((t1 - t0) / px) + 3; if (GW * GH > 400000) return null;
  const gx = (u) => (u - u0) / px + 1, gy = (t) => (t - t0) / px + 1, M = new Uint8Array(GW * GH);
  for (let f = 0; f < idx.length; f += 3) { const a = inL.get(idx[f]), b = inL.get(idx[f + 1]), c = inL.get(idx[f + 2]); if (a === undefined || b === undefined || c === undefined) continue;
    const X = [gx(uq[a]), gx(uq[b]), gx(uq[c])], Y = [gy(tq[a]), gy(tq[b]), gy(tq[c])], ar = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
    for (let y = Math.floor(Math.min(...Y)); y <= Math.ceil(Math.max(...Y)); y++) for (let x = Math.floor(Math.min(...X)); x <= Math.ceil(Math.max(...X)); x++) {
      if (Math.abs(ar) < 1e-9) { M[y * GW + x] = 1; continue; }
      const px0 = x + 0.5, py0 = y + 0.5, l1 = ((X[1] - px0) * (Y[2] - py0) - (X[2] - px0) * (Y[1] - py0)) / ar, l2 = ((X[2] - px0) * (Y[0] - py0) - (X[0] - px0) * (Y[2] - py0)) / ar;
      if (l1 >= -0.15 && l2 >= -0.15 && 1 - l1 - l2 >= -0.15) M[y * GW + x] = 1; } }
  // (pinholes closed)
  { const C = M.slice(); for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) { const k = y * GW + x; if (M[k]) continue; let c = 0; for (const o of [1, -1, GW, -GW]) c += M[k + o]; if (c >= 3) C[k] = 1; } M.set(C); }
  // the distance from the wrist, in the picture
  const m = GW * GH, d = new Float64Array(m).fill(1e9), H = [], push = (j, x) => { H.push([x, j]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let s = i; if (l < H.length && H[l][0] < H[s][0]) s = l; if (r < H.length && H[r][0] < H[s][0]) s = r; if (s === i) break; [H[s], H[i]] = [H[i], H[s]]; i = s; } } return top; };
  // (measured from the middle of the palm: the fingers, the thumb and the forearm's cut end are then all the places furthest away)
  let cx = 0, cy = 0, cn = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const t = t0 + (y - 1) * px; if (M[y * GW + x] && t > -0.07 * kH && t < -0.015 * kH) { cx += x; cy += y; cn++; } }
  if (!cn) return null; cx /= cn; cy /= cn; let c0 = -1, cd = 1e9; for (let j = 0; j < GW * GH; j++) if (M[j]) { const e = Math.hypot(j % GW - cx, ((j / GW) | 0) - cy); if (e < cd) { cd = e; c0 = j; } }
  d[c0] = 0; push(c0, 0);
  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  const nbs = (j) => { const x = j % GW, y = (j / GW) | 0, o = []; for (const [dx, dy, w] of N8) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const k = Y * GW + X; if (M[k]) o.push(k, w); } return o; };
  while (H.length) { const [x, j] = pop(); if (x > d[j]) continue; const o = nbs(j); for (let k = 0; k < o.length; k += 2) { const y = x + o[k + 1]; if (y < d[o[k]]) { d[o[k]] = y; push(o[k], y); } } }
  for (let j = 0; j < m; j++) d[j] *= px;      // (in metres from here)
  // the merge tree, from the tips down: each piece keeps its tip; a piece that meets an older one (a higher tip) at a saddle
  // ends there (its own skin ends at its first meeting with another finger), unless it's only a bump (under 1.2 cm)
  const order = []; for (let j = 0; j < m; j++) if (M[j] && d[j] < 1e6) order.push(j); order.sort((p, q) => d[q] - d[p]);
  if (!order.length) return null;
  const par = new Int32Array(m).fill(-1), find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const peak = new Float32Array(m), tipOf = new Int32Array(m), merged = new Uint8Array(m), sad = new Float32Array(m), lab = new Int32Array(m).fill(-1), pieces = [], minP = 0.012 * kH;
  const members = new Map();      // (tip -> its pixels, while it's a piece of its own)
  for (const j of order) {
    const o = nbs(j), roots = []; for (let k = 0; k < o.length; k += 2) if (par[o[k]] >= 0) { const r = find(o[k]); if (!roots.includes(r)) roots.push(r); }
    roots.sort((a, b) => peak[b] - peak[a]);
    if (!roots.length) { par[j] = j; peak[j] = d[j]; tipOf[j] = j; lab[j] = j; members.set(j, [j]); continue; }
    const R = roots[0]; par[j] = R; if (!merged[R]) { lab[j] = tipOf[R]; members.get(tipOf[R]).push(j); }
    for (let k = 1; k < roots.length; k++) { const c = roots[k];
      if (peak[c] - d[j] >= minP) { pieces.push({ tip: tipOf[c], saddle: merged[c] ? sad[c] : d[j], peak: peak[c] }); if (peak[R] - d[j] >= minP && !merged[R]) { merged[R] = 1; sad[R] = d[j]; } }
      else { const mc = members.get(tipOf[c]) || []; for (const q of mc) lab[q] = merged[R] ? -1 : tipOf[R]; if (!merged[R]) members.get(tipOf[R]).push(...mc); members.delete(tipOf[c]); }      // (a bump: back into the piece it's on)
      par[c] = R; }
  }
  const root = find(order[0]); if (merged[root]) pieces.push({ tip: tipOf[root], saddle: sad[root], peak: peak[root] });
  // each of the hand's points: its pixel's piece and distance
  const pl = new Int32Array(n), pd = new Float32Array(n);
  for (let q = 0; q < n; q++) { let k = Math.round(gy(tq[q]) - 0.5) * GW + Math.round(gx(uq[q]) - 0.5); if (!M[k]) { const o = nbs(k); if (o.length) k = o[0]; } pl[q] = lab[k] ?? -1; pd[q] = d[k] < 1e6 ? d[k] : 0; }
  const V = (q, o) => o.fromBufferAttribute(pos, list[q]);
  // what each piece is: its base (the middle of its skin just above the saddle), its tip, its line
  const F = [];
  for (const p of pieces) { const mem = []; for (let q = 0; q < n; q++) if (pl[q] === p.tip) mem.push(q); if (mem.length < 12) continue;
    const base = new THREE.Vector3(), tip = new THREE.Vector3(); let nb0 = 0, nt = 0;
    for (const q of mem) { if (pd[q] < p.saddle + 0.008 * kH) { base.add(V(q, v)); nb0++; } if (pd[q] > p.peak - 0.006 * kH) { tip.add(V(q, v)); nt++; } }
    if (!nb0 || !nt) continue; base.multiplyScalar(1 / nb0); tip.multiplyScalar(1 / nt);
    const dir = tip.clone().sub(base), len = dir.length(); if (len < 0.015 * kH) continue; dir.normalize();
    F.push({ mem, base, tip, dir, len, u: base.clone().sub(ax.knuckle).dot(ax.width), t: base.clone().sub(ax.knuckle).dot(ax.along), cos: dir.dot(ax.along), saddle: p.saddle });
  }
  return cutFrom(F, n, ax, false, kH);
}

// each point of the hand to the finger whose line it's nearest to, past that finger's base
function markedFingers(pos, list, ax, kH, marks) {
  const v = new THREE.Vector3(), F = marks.f.map(m => { const base = new THREE.Vector3(m[0], m[1], m[2]), tip = new THREE.Vector3(m[3], m[4], m[5]), dir = tip.clone().sub(base), len = dir.length(); dir.normalize();
    return { mem: [], base, tip, dir, len, u: base.clone().sub(ax.knuckle).dot(ax.width), t: base.clone().sub(ax.knuckle).dot(ax.along), cos: dir.dot(ax.along) }; });
  for (let q = 0; q < list.length; q++) { let best = 1e9, on = -1; for (let k = 0; k < 5; k++) { const f = F[k]; v.fromBufferAttribute(pos, list[q]).sub(f.base); const s = v.dot(f.dir); if (s < -0.001 * kH) continue; const r = Math.sqrt(Math.max(0, v.lengthSq() - s * s)); if (r < marks.r * (k === 4 ? 1.2 : 1) && r < best) { best = r; on = k; } } if (on >= 0) F[on].mem.push(q); }
  return F;
}

// the fingers and the thumb told apart, and their joints
function cutFrom(F, n, ax, marked, kH) {
  if (F.length < 4) return null;
  // (the forearm's cut end, or a scrap by it: a piece pointing back up the arm)
  if (!marked) for (let k = F.length - 1; k >= 0; k--) if (F[k].cos < -0.7) F.splice(k, 1);      // (no thumb points straight back up the arm)
  if (F.length < 4) return null;
  // the thumb: the piece whose web is furthest down the hand, well below the fingers' webs or leaving the hand well round from them
  const byT = F.slice().sort((a, b) => a.t - b.t); let th = marked ? F[4] : byT[0];
  if (marked) ; else if (F.length < 5 || !(th.t < byT[1].t - 0.02 * kH || th.cos < 0.5)) th = null;
  // (the fingers in order from the index: across the hand, from the end nearer the thumb's tip, or from +width without a thumb)
  const fing = marked ? F.slice(0, 4) : F.filter(f => f !== th).sort((a, b) => b.u - a.u);
  if (!marked && th && fing.length === 4 && fing[3].base.distanceTo(th.tip) < fing[0].base.distanceTo(th.tip)) fing.reverse();
  if (fing.length !== 4) return null;
  const names = ['index', 'middle', 'ring', 'pinky'], out = { label: new Int8Array(n).fill(-1), fingers: {}, thumb: null };
  fing.forEach((f, k) => {
    const mcp = f.base.clone().addScaledVector(f.dir, -0.3 * f.len), full = f.tip.distanceTo(mcp);
    const bend = new THREE.Vector3().crossVectors(f.dir, ax.palm).normalize();
    out.fingers[names[k]] = { k: mcp, j2: mcp.clone().addScaledVector(f.dir, 0.47 * full), j3: mcp.clone().addScaledVector(f.dir, 0.76 * full), dir: f.dir, bend, len: full, u: f.u };
    for (const q of f.mem) out.label[q] = k; });
  if (th) { const mcp = th.base.clone().addScaledVector(th.dir, 0.05 * th.len), full = th.tip.distanceTo(mcp), cmc = th.base.clone().addScaledVector(th.dir, -0.6 * th.len);
    // (the thumb bends towards the palm: about the line across it, square to the palm's face)
    const bend = new THREE.Vector3().crossVectors(th.dir, ax.palm).normalize();
    out.thumb = { c: cmc, k: mcp, j: mcp.clone().addScaledVector(th.dir, 0.52 * full), dir: th.dir, bend, len: full + 0.65 * th.len, base: th.base.clone() };
    for (const q of th.mem) out.label[q] = 4; }
  return out;
}

// the weights of a re-cut hand: each finger's skin on its own three bones (shared either side of each joint over a band a
// quarter of a segment wide), the palm's skin by the knuckles shared with the finger (or the two fingers) whose base it's
// under, the thumb's on its three and the ball of the thumb on its first, the rest on the hand. B: { hand, index: [3],
// middle: [3], ring: [3], pinky: [3], thumb: [3] } bone numbers.
export function handWeights(geo, list, cut, ax, kH, B, si, sw, ease) {
  const pos = geo.attributes.position, v = new THREE.Vector3(), names = ['index', 'middle', 'ring', 'pinky'], Fs = names.map(n => cut.fingers[n]), T = cut.thumb;
  const kb = 0.011 * kH, ent = new Map(), add = (b, w) => { if (w > 1e-5) ent.set(b, (ent.get(b) || 0) + w); };
  const segs = (f, s, w, bones) => { const jb = 0.13 * f.len, a2 = sstep(-jb, jb, s - 0.47 * f.len), a3 = sstep(-jb, jb, s - 0.76 * f.len); add(bones[0], w * (1 - a2)); add(bones[1], w * (a2 - a3)); add(bones[2], w * a3); };
  const us = Fs.map(f => f.u);
  // the thumb's share: its own skin all of it; the ball of the thumb below it, by how near the thumb's own line it is
  // (then SMOOTHED over the skin round the base of the thumb, up to just past its knuckle: the thumb's own piece ends at the
  //  web with a step from all of it to under half, and its swing across the palm (handAxes.thumb.sw) stretched the skin
  //  over that step up to six times its length; spread over the skin there, the swing bends it smoothly)
  const TW = new Float32Array(list.length);
  if (T) { const seg = T.k.distanceTo(T.c), zone = new Uint8Array(list.length), zf = new Float32Array(list.length), sq = new Float32Array(list.length);
    for (let q = 0; q < list.length; q++) { v.fromBufferAttribute(pos, list[q]); const lb = cut.label[q], s = v.clone().sub(T.c).dot(T.dir), r = v.distanceTo(T.c.clone().addScaledVector(T.dir, Math.max(0, s)));
      TW[q] = lb === 4 ? 1 : lb < 0 ? 0.85 * (1 - sstep(0.012 * kH, 0.03 * kH, r)) * sstep(0.1 * seg, 0.6 * seg, s) : 0;
      sq[q] = s; if (s < seg + 0.026 * kH && r < 0.04 * kH && lb !== 0 && lb !== 1) zone[q] = 1; }
    const idx = geo.index && geo.index.array;
    if (idx) { const W = weldIds(pos), qOf = new Map(); list.forEach((i, q) => { const w = W.id[i]; if (!qOf.has(w)) qOf.set(w, []); qOf.get(w).push(q); });
      const nb = new Map(), link = (a, b) => { (nb.get(a) || nb.set(a, new Set()).get(a)).add(b); };
      const inL = new Set(list.map(i => W.id[i]));
      for (let f = 0; f < idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = W.id[idx[f + k]], b = W.id[idx[f + (k + 1) % 3]]; if (a !== b && inL.has(a) && inL.has(b)) { link(a, b); link(b, a); } }
      // (how coarse the skin is round there: on a hand with long edges there (Paul's, about 13 mm) the easing back spans only
      //  an edge or two, and only made it worse; that hand's smoothing ends 12 mm past the knuckle, as it did before)
      let el = 0, en = 0; { const pa = new THREE.Vector3(), pb = new THREE.Vector3(); for (const [w, qs] of qOf) { if (!qs.some(q => zone[q])) continue; const N = nb.get(w); if (!N) continue; pa.fromBufferAttribute(pos, list[qs[0]]); for (const b of N) { const qb = qOf.get(b); if (!qb) continue; pb.fromBufferAttribute(pos, list[qb[0]]); el += pa.distanceTo(pb); en++; } } }
      el = en ? el / en : 0; const coarse = el > 0.012 * kH, t0 = ease ? ease[0] : coarse ? 0.012 : 0.006, t1 = ease ? ease[1] : coarse ? 0.0121 : 0.026;      // (or the hand's own, family.js modelBody.thumbEase)
      for (let q = 0; q < list.length; q++) if (zone[q]) { zf[q] = 1 - sstep(seg + t0 * kH, seg + t1 * kH, sq[q]); if (zf[q] <= 0) zone[q] = 0; }
      const ws = [...qOf.keys()].filter(w => qOf.get(w).some(q => zone[q])), val = new Map(); for (const [w, qs] of qOf) val.set(w, Math.max(...qs.map(q => TW[q])));
      const v0 = new Map(val);
      for (let it = 0; it < 14; it++) { const nx = new Map(); for (const w of ws) { const N = nb.get(w); if (!N || !N.size) continue; let t = 0; for (const b of N) t += val.get(b) ?? 0; nx.set(w, 0.5 * val.get(w) + 0.5 * t / N.size); } for (const [w, x] of nx) val.set(w, x); }
      for (const w of ws) for (const q of qOf.get(w)) { const k = Math.max(...qOf.get(w).map(q2 => zf[q2])); TW[q] = v0.get(w) + (val.get(w) - v0.get(w)) * k; } } }      // (past the knuckle, back to its own share bit by bit: no step where the smoothing ends)
  for (let q = 0; q < list.length; q++) {
    const i = list[q]; v.fromBufferAttribute(pos, i); ent.clear(); const lb = cut.label[q];
    let tw = 0;
    if (T) { tw = TW[q];
      if (tw > 0) { const sk = v.clone().sub(T.k).dot(T.dir), jb = 0.012 * kH, a2 = sstep(-jb, jb, sk), a3 = sstep(-jb, jb, sk - T.j.distanceTo(T.k)); add(B.thumb[0], tw * (1 - a2)); add(B.thumb[1], tw * (a2 - a3)); add(B.thumb[2], tw * a3); } }
    const rest = 1 - tw;
    if (rest > 1e-5) {
      // the finger (or the two, between their bases) whose skin this is
      let lanes;
      if (lb >= 0 && lb < 4) lanes = [[lb, 1]];
      else { const u = v.clone().sub(ax.knuckle).dot(ax.width); let k = 0; while (k < 3 && u < (us[k] + us[k + 1]) / 2) k++;
        const nbk = u > us[k] ? k - 1 : k + 1; if (nbk < 0 || nbk > 3) lanes = [[k, 1]]; else { const x = (u - us[k]) / (us[nbk] - us[k]), g = sstep(0.3, 0.7, x); lanes = [[k, 1 - g * 0.5], [nbk, g * 0.5]]; } }
      for (const [k, lw] of lanes) { const f = Fs[k], s = v.clone().sub(f.k).dot(f.dir), w = lb === k ? Math.max(sstep(-kb, kb, s), 0.999) : sstep(-kb, kb, s);
        add(B.hand, rest * lw * (1 - w)); segs(f, s, rest * lw * w, B[names[k]]); }
    }
    const e = [...ent].sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const x of e) t += x[1];
    for (let j = 0; j < 4; j++) { const x = e[j]; si[i * 4 + j] = x ? x[0] : 0; sw[i * 4 + j] = x ? x[1] / t : 0; }
  }
}

// ARMS FUSED TO THE BODY (modelBody.armSplit): a scan stood with its arms against its sides has the inside of each arm and
// the side of the body as one surface, with the skin between them guessed by position, so lifting an arm dragged strips of
// the sleeve off the body and left them hanging, or pulled the side of the body out with the arm. Below the armpit each point
// there is told apart by which way it faces: a point facing out from the arm's middle line is the arm's, a point facing back
// at the arm is the body's side. And the skin the arm hid in the scan (the scanner coloured it with whatever it guessed,
// often the hair's colour) takes the picture of the nearest skin of its own part that could be seen, so the side of the body
// and the inside of the arm show the dress, not a smear of hair, once the arm is up.
export function armSeparate(r, geo, si, sw, tex) {
  const pos = geo.attributes.position, uv = geo.attributes.uv, n = pos.count, D = r.defs, kH = r.height / 1.68, idx = geo.index && geo.index.array;
  if (!idx) return null;
  const I = (nm) => D.findIndex(d => d.name === nm), chest = I('chest'), pelvis = I('pelvis'), head = I('head');
  // the scan's own surface facing (the welded copies of a point share it)
  const nrm = new Float32Array(n * 3), W = weldIds(pos), acc = new Float32Array(W.count * 3);
  for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2];
    const ux = pos.getX(b) - pos.getX(a), uy = pos.getY(b) - pos.getY(a), uz = pos.getZ(b) - pos.getZ(a), vx = pos.getX(c) - pos.getX(a), vy = pos.getY(c) - pos.getY(a), vz = pos.getZ(c) - pos.getZ(a);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const v of [a, b, c]) { const o = W.id[v] * 3; acc[o] += nx; acc[o + 1] += ny; acc[o + 2] += nz; } }
  for (let v = 0; v < n; v++) { const o = W.id[v] * 3, l = Math.hypot(acc[o], acc[o + 1], acc[o + 2]) || 1; nrm[v * 3] = acc[o] / l; nrm[v * 3 + 1] = acc[o + 1] / l; nrm[v * 3 + 2] = acc[o + 2] / l; }
  const pitY = Math.min(D[I('uArmL')].a.y, D[I('uArmR')].a.y) - r.armSplit * kH, hipY = D[I('uLegL')].a.y;
  const seg = (v, d, out) => { const ax = d.b.x - d.a.x, ay = d.b.y - d.a.y, az = d.b.z - d.a.z, L2 = ax * ax + ay * ay + az * az || 1;
    const t = Math.max(0, Math.min(1, ((pos.getX(v) - d.a.x) * ax + (pos.getY(v) - d.a.y) * ay + (pos.getZ(v) - d.a.z) * az) / L2));
    out[0] = pos.getX(v) - (d.a.x + ax * t); out[1] = pos.getY(v) - (d.a.y + ay * t); out[2] = pos.getZ(v) - (d.a.z + az * t); return Math.hypot(out[0], out[1], out[2]); };
  const set1 = (v, b) => { si[v * 4] = b; sw[v * 4] = 1; for (let j = 1; j < 4; j++) { si[v * 4 + j] = 0; sw[v * 4 + j] = 0; } };
  const info = { toArm: 0, toBody: 0, hairBack: 0, recoloured: 0 }, zone = new Int8Array(n), dmA = new Float32Array(n).fill(1e9), off = [0, 0, 0], o2 = [0, 0, 0];
  for (const S of ['L', 'R']) {
    const ku = I('uArm' + S), kl = I('lArm' + S); if (ku < 0 || kl < 0) continue; const sx = S === 'L' ? 1 : -1;
    for (let v = 0; v < n; v++) { const y = pos.getY(v); if (y > pitY + 0.02 * kH || y < hipY - 0.05 * kH || pos.getX(v) * sx < 0.03 * kH) continue;
      const du = seg(v, D[ku], off), dl = seg(v, D[kl], o2), d = Math.min(du, dl), o = du <= dl ? off : o2, near = du <= dl ? ku : kl;
      if (d > 0.11 * kH) continue; zone[v] = sx; dmA[v] = d;
      if (y > pitY) continue;
      const facing = (o[0] * nrm[v * 3] + o[1] * nrm[v * 3 + 1] + o[2] * nrm[v * 3 + 2]) / (d || 1), b = si[v * 4], isArm = b === ku || b === kl;
      if (b === head) { set1(v, y > D[chest].a.y ? chest : pelvis); info.hairBack++; }      // (hair-coloured skin under the arm, taken for hair: it's the body's)
      const b2 = si[v * 4];
      if (!isArm && (b2 === chest || b2 === pelvis) && d < 0.07 * kH && facing > 0.35) { set1(v, near); info.toArm++; }
      else if (isArm && facing < -0.35 && d > 0.025 * kH) { set1(v, y > D[chest].a.y ? chest : pelvis); info.toBody++; }
    }
  }
  // the hidden skin's picture: each point the arm covered (the body's side beside the arm; the inside of the arm, facing the
  // body), coloured unlike its part's skin that could be seen, takes the picture of the nearest such skin that could be seen,
  // found across the surface's own picture (never across a seam in it, so no triangle spans two pieces of the picture)
  if (tex && uv) {
    const c = [0, 0, 0], grp = (v) => { const b = si[v * 4], nm = D[b] ? D[b].name : ''; return nm.includes('Arm') ? 1 : (b === chest || b === pelvis) ? 2 : 0; };
    const ref = [null, [0, 0, 0, 0], [0, 0, 0, 0]], hidden = new Uint8Array(n);
    for (let v = 0; v < n; v++) { if (!zone[v] || pos.getY(v) > pitY + 0.02 * kH) continue; const g = grp(v); if (!g) continue;
      const inward = -nrm[v * 3] * zone[v];      // (facing the middle of the body)
      const h = g === 2 ? dmA[v] < 0.085 * kH && nrm[v * 3] * zone[v] > -0.2 : inward > 0.45 && dmA[v] < 0.11 * kH;
      if (h) { hidden[v] = g; continue; } tex.vert(v, c); const R = ref[g]; R[0] += c[0]; R[1] += c[1]; R[2] += c[2]; R[3]++; }
    for (let g = 1; g < 3; g++) { const R = ref[g]; if (R[3]) { R[0] /= R[3]; R[1] /= R[3]; R[2] /= R[3]; } }
    const off_ = (v, g) => { tex.vert(v, c); const R = ref[g]; return !R[3] || Math.hypot(c[0] - R[0], c[1] - R[1], c[2] - R[2]) >= 0.09; };
    const bad = new Uint8Array(n); for (let v = 0; v < n; v++) if (hidden[v] && off_(v, hidden[v])) bad[v] = 1;
    // (spread outwards from the good skin round each patch, edge by edge, within the picture's own pieces)
    const nb = Array.from({ length: n }, () => null);
    for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; if (!bad[p] && !bad[q]) continue; (nb[p] || (nb[p] = [])).push(q); (nb[q] || (nb[q] = [])).push(p); }
    const from = new Int32Array(n).fill(-1); let Q = [];
    for (let v = 0; v < n; v++) if (bad[v] && nb[v]) for (const q of nb[v]) if (!bad[q] && grp(q) === grp(v) && !off_(q, grp(v))) { from[v] = q; Q.push(v); break; }
    while (Q.length) { const N2 = []; for (const v of Q) for (const q of nb[v] || []) if (bad[q] && from[q] < 0 && grp(q) === grp(v)) { from[q] = from[v]; N2.push(q); } Q = N2; }
    // (a piece of the picture that's all hidden skin, with nothing seen to spread from: it all takes one point of the picture,
    //  the seen skin's own colour, so it's evenly that colour and nothing smears across it)
    const plain = [0, -1, -1];
    for (let g = 1; g < 3; g++) { let bd = Infinity; const R = ref[g]; if (!R[3]) continue;
      for (let v = 0; v < n; v++) { if (!zone[v] || hidden[v] || grp(v) !== g) continue; tex.vert(v, c); const d = Math.hypot(c[0] - R[0], c[1] - R[1], c[2] - R[2]); if (d < bd) { bd = d; plain[g] = v; } } }
    for (let v = 0; v < n; v++) { const q = from[v] >= 0 ? from[v] : bad[v] && hidden[v] === 2 ? plain[2] : -1; if (q < 0) continue; uv.setXY(v, uv.getX(q), uv.getY(q)); if (from[v] >= 0) info.recoloured++; else info.plain = (info.plain || 0) + 1; }
    uv.needsUpdate = true;
  }
  return info;
}
