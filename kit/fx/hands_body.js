for (const id of IDS) {
  await ev((id) => __RS.enter(id), id);
  const V = async (name, what, eye, at, fov) => { if (process.env.NOSHOT) return; await ev(([w, e, a, f]) => { __RS.show(w); __RS.view(e, a, f); }, [what, eye, at, fov]); await shot(`${TAG}_${id}_${name}`); };
  const res = {};
  for (const [nm, c, m] of [['open', 0, 0], ['half', 0.5, 0.5], ['fist', 1, 1], ['mid', 1, 0], ['nomid', 0, 1]]) {
    const H = await ev(([c, m]) => { const R = __RS, r = R.r, T = R.T; R.setPose(r); for (const k in r.handPose) { r.handPose[k].curl = c; r.handPose[k].mid = m; } r.sync(); r.group.updateMatrixWorld(true);
      const geo = r.mesh.geometry, pos = geo.attributes.position, idx = geo.index.array, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, N = R.names(r), mm = r.mesh;
      const fb = new Set(); N.forEach((n, i) => { if (/^(index|middle|ring|pinky|thumb)/.test(n)) fb.add(i); });
      const sel = new Uint8Array(pos.count); for (let i = 0; i < pos.count; i++) for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > 0.01 && fb.has(si.getComponent(i, j))) sel[i] = 1;
      const P = [], cur = (i) => P[i] || (P[i] = mm.getVertexPosition(i, new T.Vector3()));
      const A = []; for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; if (!sel[a] && !sel[b]) continue; if (a > b) continue;
        const r0 = Math.hypot(pos.getX(a) - pos.getX(b), pos.getY(a) - pos.getY(b), pos.getZ(a) - pos.getZ(b)); if (r0 < 1e-4) continue; const k = cur(a).distanceTo(cur(b)) / r0; A.push(Math.max(k, 1 / Math.max(k, 1e-3))); }
      A.sort((p, q) => p - q); const ax = r.handAxes.lArmL;
      return { st: A.length ? [A[Math.floor(A.length * 0.99)].toFixed(2), A[A.length - 1].toFixed(1), A.filter(x => x > 2).length].join('/') : '-', tris: idx.length / 3, K: ax.knuckle.toArray(), palm: ax.palm.toArray(), w: ax.width.toArray(), al: ax.along.toArray() }; }, [c, m]);
    res[nm] = H.st; res.tris = H.tris;
    const e = (k, mul) => H.K.map((x, i) => x + (H.palm[i] * k + H.w[i] * 0.4 * Math.abs(k) - H.al[i] * 0.3 * Math.abs(k)) * mul);
    const e2 = H.K.map((x, i) => x + (H.w[i] * 1 + H.palm[i] * 0.3) * 0.25);
    await V(`${nm}_palm`, 'tex', e(1, 0.26), H.K, 32); await V(`${nm}_back`, 'tex', e(-1, 0.26), H.K, 32); await V(`${nm}_side`, 'tex', e2, H.K, 32); await V(`${nm}_back_c`, 'col', e(-1, 0.26), H.K, 32);
  }
  console.log('HANDST', id, JSON.stringify(res), JSON.stringify(await ev(() => __RS.r.handCutInfo)));
  await ev(() => __RS.leave());
}
