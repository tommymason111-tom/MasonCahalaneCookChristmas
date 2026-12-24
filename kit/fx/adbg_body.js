for (const id of IDS) {
  await ev((id) => __RS.enter(id), id);
  const out = await ev(() => { const R = __RS, T = R.T, r = R.r, qa = (x, y, z, an) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), an);
    R.setPose(r, { uArmL: qa(0, 0, 1, 1.4), uArmR: qa(0, 0, 1, -1.4) });
    const m = r.mesh, geo = m.geometry, pos = geo.attributes.position, idx = geo.index.array, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, N = R.names(r), h = r.height;
    const P = []; const cur = (i) => P[i] || (P[i] = m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld));
    const lab = (v) => { let b = 0, w = -1; for (let j = 0; j < 4; j++) if (sw.getComponent(v, j) > w) { w = sw.getComponent(v, j); b = si.getComponent(v, j); } return R.PART_OF(N[b] || ''); };
    const sh = r.parts.uArmL.def.a; const hist = {}; const ys = [];
    for (let f = 0; f < idx.length; f += 3) { let worst = 0; for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; const r0 = Math.hypot(pos.getX(a) - pos.getX(b), pos.getY(a) - pos.getY(b), pos.getZ(a) - pos.getZ(b)); if (r0 < 0.004 * h) continue; worst = Math.max(worst, cur(a).distanceTo(cur(b)) / r0); }
      if (worst < 2.5) continue; const L = [lab(idx[f]), lab(idx[f + 1]), lab(idx[f + 2])].sort().join('+'); const cy = (pos.getY(idx[f]) - sh.y) / h, cx = pos.getX(idx[f]) / h;
      if (Math.abs(cx) < 0.05) continue; const k = L + ' dy' + (Math.round(cy * 20) / 20).toFixed(2); hist[k] = (hist[k] || 0) + 1; }
    return Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 40); });
  console.log('DBG', JSON.stringify(out));
  await ev(() => __RS.leave());
}
