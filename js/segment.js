// BODY PARTS CUT FROM THE SCAN BY WHAT THEY ARE (docs/rig.md): the skin's weights worked out from the scan's own shape and
// picture where nearest-bone skinning can't tell things apart. Everything here runs once when a person is first skinned
// and is kept with the finished skin (ragdoll.js), so it costs nothing on later loads.
//   hemSplit: a pair of shorts' hem over the knee: the cloth goes with the thigh, the leg's skin below it with the shin.
import * as THREE from 'three';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// the model's own picture, small, read back once: the colour (0..1 r, g, b) at a point's texture place
export function texSampler(map, uv, N = 512) {
  if (!map || !map.image || !uv || typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(map.image, 0, 0, N, N);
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
