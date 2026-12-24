for (const id of IDS) {
  await ev((id) => __RS.enter(id), id);
  for (const [pn, a] of [['stand', 0], ['stride', 0.5]]) {
    const st = await ev(([a]) => { const R = __RS, T = R.T, r = R.r, qa = (x, y, z, an) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), an);
      R.setPose(r, { uLegL: qa(1, 0, 0, -a), uLegR: qa(1, 0, 0, a * 0.8), lLegR: qa(1, 0, 0, a * 0.6) });
      const m = r.mesh, geo = m.geometry, pos = geo.attributes.position, idx = geo.index.array, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, N = R.names(r), hipY = r.parts.uLegL.def.a.y;
      const sk = (v) => { for (let j = 0; j < 4; j++) if (sw.getComponent(v, j) > 0.05 && /^skirt/.test(N[si.getComponent(v, j)] || '')) return true; return false; };
      const P = []; const cur = (i) => P[i] || (P[i] = m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld)); const L = [];
      for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; if (!sk(p) && !sk(q)) continue; if (pos.getY(p) > hipY) continue;
        const r0 = Math.hypot(pos.getX(p) - pos.getX(q), pos.getY(p) - pos.getY(q), pos.getZ(p) - pos.getZ(q)); if (r0 < 0.002) continue; const k = cur(p).distanceTo(cur(q)) / r0; L.push(Math.max(k, 1 / Math.max(k, 1e-3))); }
      L.sort((x, y) => x - y); return L.length ? [L.length, L[Math.floor(L.length * 0.5)].toFixed(3), L[Math.floor(L.length * 0.98)].toFixed(2), L[L.length - 1].toFixed(2), (100 * L.filter(x => x > 1.5).length / L.length).toFixed(2) + '%'].join(' ') : 'none'; }, [a]);
    console.log('SK', id, pn, st);
    const h = await ev(() => __RS.r.height);
    for (const [vn, z] of [['back', -1], ['side', 0], ['front', 1]]) { await ev(([z, h]) => { __RS.show('tex'); __RS.view(z === 0 ? [1.6 * h, 0.3 * h, 0] : [0, 0.3 * h, z * 1.6 * h], [0, 0.3 * h, 0], 30); }, [z, h]); await shot(`${TAG}_${id}_${pn}_${vn}`); }
  }
  await ev(() => __RS.leave());
}
