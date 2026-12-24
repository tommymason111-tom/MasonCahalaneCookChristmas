for (const id of IDS) {
  const info = await ev((id) => __RS.enter(id), id); const h = info.h;
  const V = async (name, what, eye, at, fov) => { await ev(([w, e, a, f]) => { __RS.show(w); __RS.view(e, a, f); }, [what, eye, at, fov]); await shot(`${TAG}_${id}_${name}`); };
  const res = {};
  for (const [pn, a] of [['bind', 0], ['raise', 1.4], ['up', 2.5], ['fwd', 1.4]]) {
    const st = await ev(([pn, a]) => { const R = __RS, T = R.T, qa = (x, y, z, an) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), an);
      const L = pn === 'fwd' ? { uArmL: qa(1, 0, 0, -1.4), uArmR: qa(1, 0, 0, -1.4) } : { uArmL: qa(0, 0, 1, a), uArmR: qa(0, 0, 1, -a) };
      R.setPose(R.r, L); const s = R.stretch(R.r, R.r.mesh.geometry); return [s.shoulder, s.elbow].join(' '); }, [pn, a]);
    res[pn] = st;
    const S = await ev(() => __RS.joint('uArmL', 'a'));
    await V(pn + '_front', 'tex', [0, S[1] - 0.1 * h, 1.2 * h], [0, S[1] - 0.12 * h, 0], 30);
    await V(pn + '_back', 'tex', [0, S[1] - 0.1 * h, -1.2 * h], [0, S[1] - 0.12 * h, 0], 30);
    await V(pn + '_pit', 'tex', [S[0] + 0.35 * h, S[1] - 0.25 * h, 0.35 * h], [S[0] - 0.05 * h, S[1] - 0.12 * h, 0], 30);
    await V(pn + '_pit_c', 'col', [S[0] + 0.35 * h, S[1] - 0.25 * h, 0.35 * h], [S[0] - 0.05 * h, S[1] - 0.12 * h, 0], 30);
  }
  console.log('ARMS', id, JSON.stringify(res), JSON.stringify(await ev(() => __RS.r.armSplitInfo || null)));
  await ev(() => __RS.leave());
}
