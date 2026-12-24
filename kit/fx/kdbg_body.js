for (const id of IDS) {
  const info = await ev((id) => __RS.enter(id), id);
  const out = await ev(() => { const R = __RS, T = R.T, r = R.r, qa = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), a);
    R.setPose(r, { uLegL: qa(1, 0, 0, -1.3), lLegL: qa(1, 0, 0, 1.7), uLegR: qa(1, 0, 0, -0.5), lLegR: qa(1, 0, 0, 1.0) });
    const m = r.mesh, geo = m.geometry, pos = geo.attributes.position, idx = geo.index.array, h = r.height, J = r.parts.lLegL.def.a, N = R.names(r), si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    const P = [], cur = (i) => P[i] || (P[i] = m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld));
    const nm = (v) => [0,1,2,3].filter(j => sw.getComponent(v, j) > 0.05).map(j => N[si.getComponent(v, j)] + sw.getComponent(v, j).toFixed(2)).join(',');
    const L = []; const hist = {};
    for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; const r0 = Math.hypot(pos.getX(a) - pos.getX(b), pos.getY(a) - pos.getY(b), pos.getZ(a) - pos.getZ(b)); if (r0 < 0.006 * h) continue;
      const my = (pos.getY(a) + pos.getY(b)) / 2, mx = (pos.getX(a) + pos.getX(b)) / 2, mz = (pos.getZ(a)+pos.getZ(b))/2; if (Math.hypot(mx - J.x, my - J.y, mz - J.z) > 0.09 * h || mz < J.z - 0.02 * h) continue;
      const k = cur(a).distanceTo(cur(b)) / r0, bad = Math.max(k, 1 / k); if (bad > 1.5) { const yb = Math.round((my - J.y) / 0.02) * 2; hist[yb] = (hist[yb] || 0) + 1; } if (bad > 2.2) L.push(bad.toFixed(2) + ' dy' + (my - J.y).toFixed(3) + ' z' + (mz - J.z).toFixed(3) + ' ' + nm(a) + ' | ' + nm(b)); }
    return JSON.stringify(hist) + ' n>2.2 ' + L.length + '\n' + L.slice(0, 6).join('\n'); });
  console.log('DBG', id, out); await ev(() => __RS.leave());
}
