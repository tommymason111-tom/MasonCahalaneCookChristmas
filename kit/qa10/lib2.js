(() => {
  // the skirt's shape now against its targets: folded faces, rows passed by the row under them, a jagged hem, and skirt
  // edges / faces cutting through a leg's capsules (any pose)
  QA.fold = (id) => { const r = QA.C(id).rag, S = r.cloth.skirt, st = r.clothObj.st, X = st.x, T = st.t, NC = S.NC, NC1 = NC + 1, NR = S.NR, kH = r.rig.spec.kH;
    const vi = (j, k) => j * NC1 + (k === NC && j <= S.n1 ? 0 : k);
    const nrm = (A, a, b, c) => { const ux = A[b * 3] - A[a * 3], uy = A[b * 3 + 1] - A[a * 3 + 1], uz = A[b * 3 + 2] - A[a * 3 + 2], vx = A[c * 3] - A[a * 3], vy = A[c * 3 + 1] - A[a * 3 + 1], vz = A[c * 3 + 2] - A[a * 3 + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
    let flip = 0, inv = 0, jag = 0, jagRow = [], cut = 0, cutE = 0, cutDeep = 0, tris = 0;
    for (let j = 0; j < NR - 1; j++) for (let k = 0; k < NC; k++) { const a = vi(j, k), b = vi(j + 1, k), c = vi(j, k + 1), d = vi(j + 1, k + 1);
      for (const [p, q, s] of [[a, b, c], [c, b, d]]) { const n1 = nrm(X, p, q, s), n2 = nrm(T, p, q, s), l = Math.hypot(...n1) * Math.hypot(...n2); tris++; if (l > 0 && (n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2]) / l < 0) flip++; } }
    for (let m = NC1; m < S.row.length; m++) { if (S.pin[m]) continue; const u = m - NC1, tx = T[m * 3] - T[u * 3], ty = T[m * 3 + 1] - T[u * 3 + 1], tz = T[m * 3 + 2] - T[u * 3 + 2], L = tx * tx + ty * ty + tz * tz;
      if (((X[m * 3] - X[u * 3]) * tx + (X[m * 3 + 1] - X[u * 3 + 1]) * ty + (X[m * 3 + 2] - X[u * 3 + 2]) * tz) / L < 0.3) inv++; }
    for (const j of [NR - 1, NR - 2]) { let w = 0; for (let k = 1; k < NC; k++) { const a = vi(j, k - 1), b = vi(j, k), c = vi(j, k + 1); let s = 0; for (let e = 0; e < 3; e++) { const D = (m) => X[m * 3 + e] - T[m * 3 + e]; s += (D(a) - 2 * D(b) + D(c)) ** 2; } w = Math.max(w, Math.sqrt(s) / (st.ring[b] || 0.03)); } jagRow.push(+w.toFixed(2)); jag = Math.max(jag, w); }
    // cuts: points along every skirt edge and each face's middle, inside a capsule by > 3 mm
    const caps = r.cloth.caps, CP = st.cap, kc = 0.003;
    const inside = (x, y, z, skipS) => { let worst = 0; for (let ci = 0; ci < caps.length; ci++) { const c = caps[ci]; if (c.s === skipS) continue; const A = CP[ci][0], B = CP[ci][1], ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, L2 = ax * ax + ay * ay + az * az || 1e-9, px = x - A.x, py = y - A.y, pz = z - A.z;
      const t = Math.min(1, Math.max(0, (px * ax + py * ay + pz * az) / L2)), ex = px - ax * t, ey = py - ay * t, ez = pz - az * t, d = Math.sqrt(ex * ex + ey * ey + ez * ez) - (c.ra + (c.rb - c.ra) * t); if (d < worst) worst = d; } return worst; };
    const P = (m) => [X[m * 3], X[m * 3 + 1], X[m * 3 + 2]];
    const E = []; for (let j = 0; j < NR; j++) for (let k = 0; k < NC; k++) { if (j < NR - 1) E.push([vi(j, k), vi(j + 1, k)]); E.push([vi(j, k), vi(j, k + 1)]); }
    for (const [a, b] of E) { if (S.pin[a] && S.pin[b]) continue; const A = P(a), B = P(b); let w = 0; for (const t of [0.25, 0.5, 0.75]) w = Math.min(w, inside(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t, -1)); if (w < -kc) { cut++; if (S.edge && (S.edge[a] || S.edge[b])) cutE++; } if (w < -0.015) cutDeep++; }
    for (let j = 0; j < NR - 1; j++) for (let k = 0; k < NC; k++) { const q = [vi(j, k), vi(j + 1, k), vi(j, k + 1), vi(j + 1, k + 1)]; if (q.every(m => S.pin[m])) continue; let x = 0, y = 0, z = 0; for (const m of q) { x += X[m * 3] / 4; y += X[m * 3 + 1] / 4; z += X[m * 3 + 2] / 4; } const w = inside(x, y, z, -1); if (w < -kc) cut++; if (w < -0.015) cutDeep++; }
    return { flip, inv, jag: +jag.toFixed(2), jagRow, cut, cutE, cutDeep }; };
})();
QA.pin = (id) => { const r = QA.C(id).rag, S = r.cloth.skirt, st = r.clothObj.st, X = st.x, caps = r.cloth.caps, CP = st.cap, d0 = S.d0, nc = caps.length, kH = r.rig.spec.kH, kc = 0.01 * kH;
  let inP = 0, inF = 0, deep = 0, rows = {}, gated = 0, edgeIn = 0, live = st.live, ck = globalThis.__ck;
  let both = 0, edgeOnly = 0;
  for (let m = 0; m < S.row.length; m++) { let w = 0; const ws = [0, 0]; for (let ci = 0; ci < nc; ci++) { const c = caps[ci], A = CP[ci][0], B = CP[ci][1], ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, L2 = ax * ax + ay * ay + az * az || 1e-9, px = X[m * 3] - A.x, py = X[m * 3 + 1] - A.y, pz = X[m * 3 + 2] - A.z;
      const t = Math.min(1, Math.max(0, (px * ax + py * ay + pz * az) / L2)), d = Math.hypot(px - ax * t, py - ay * t, pz - az * t), rr = Math.min(c.ra + (c.rb - c.ra) * t + kc, 0.985 * d0[m * nc + ci]); if (S.edge[m] && c.s === S.slitLeg) continue; w = Math.min(w, d - rr); ws[c.s] = Math.min(ws[c.s], d - rr); }
    if (ws[0] < -0.005 && ws[1] < -0.005) both++;
    if (w < -0.005 && S.edge[m]) edgeIn++; if (w < -0.005) { if (S.pin[m]) inP++; else { inF++; rows[S.row[m]] = (rows[S.row[m]] || 0) + 1; if (!(st.room[m] < st.lj[m] + 0.02 * kH)) gated++; } if (w < -0.02) deep++; } }
  return { inP, inF, deep, gated, rows, edgeIn, both }; };
QA.sk = (id) => { const r = QA.C(id).rag, S = r.cloth.skirt, st = r.clothObj.st, X = st.x, T = st.t, NC = S.NC, NC1 = NC + 1, NR = S.NR, p = S.p, sc = r.mesh.matrixWorld.elements[0] ? new XM.THREE.Vector3().setFromMatrixScale(r.mesh.matrixWorld).x : 1;
  const vi = (j, k) => j * NC1 + (k === NC && j <= S.n1 ? 0 : k), out = { X: {}, T: {}, Xp: [], Tp: [] };
  const L = (A, a, b) => Math.hypot(A[a * 3] - A[b * 3], A[a * 3 + 1] - A[b * 3 + 1], A[a * 3 + 2] - A[b * 3 + 2]);
  for (let j = 0; j < NR; j++) for (let k = 0; k < NC; k++) for (const [a, b, ty] of [[vi(j, k), vi(j, k + 1), 'h'], ...(j < NR - 1 ? [[vi(j, k), vi(j + 1, k), 'v'], [vi(j, k + 1), vi(j + 1, k), 'd']] : [])]) {
    const r0 = L(p, a, b) * sc; if (r0 < 1e-4) continue; for (const nm of ['X', 'T']) { const q = L(nm === 'X' ? X : T, a, b) / r0; out[nm + 'p'].push(q); if (q > 2.5) { const key = ty + j; out[nm][key] = (out[nm][key] || 0) + 1; if (nm === 'X') (out.cols || (out.cols = {}))[ty + j + ':' + k] = +q.toFixed(1); } } }
  for (const nm of ['Xp', 'Tp']) { const A = out[nm].sort((x, y) => x - y); out[nm] = +A[Math.floor(A.length * 0.98)].toFixed(2); } return out; };
QA.legStr = (id) => { const r = QA.C(id).rag, L = r.cloth.legs, lg = r.clothObj.legs, W = QA.skinned(lg), P = L.p, NA1 = L.NA + 1, sc = new XM.THREE.Vector3().setFromMatrixScale(r.mesh.matrixWorld).x, kneeJ = {};
  const out = { ring: {}, type: {} }, A = [];
  const len = (B, a, b, s) => Math.hypot(B[a * 3] - B[b * 3], B[a * 3 + 1] - B[b * 3 + 1], B[a * 3 + 2] - B[b * 3 + 2]) * s;
  for (let s = 0; s < 2; s++) for (let j = 0; j < L.NL; j++) for (let q = 0; q < L.NA; q++) { const a = (s * L.NL + j) * NA1 + q; for (const [b, ty] of [[a + 1, 'h'], ...(j < L.NL - 1 ? [[a + NA1, 'v']] : [])]) { const r0 = len(P, a, b, sc); if (r0 < 1e-4) continue; const k = len(W, a, b, 1) / r0; A.push(k); if (k > 1.7) { const key = s + ':' + j; out.ring[key] = (out.ring[key] || 0) + 1; out.type[ty] = (out.type[ty] || 0) + 1; } } }
  A.sort((x, y) => x - y); out.p98 = A[Math.floor(A.length * 0.98)]; out.NL = L.NL; out.kneeRing = L.kneeRing; return out; };
