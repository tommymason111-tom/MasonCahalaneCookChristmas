for (const id of IDS) {
  const info = await ev((id) => __RS.enter(id), id); const h = info.h;
  await ev(() => { const R = __RS, T = R.T, qa = (x, y, z, an) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), an); R.setPose(R.r, { uArmL: qa(0, 0, 1, 2.5), uArmR: qa(0, 0, 1, -2.5) }); });
  const S = await ev(() => __RS.joint('uArmL', 'a'));
  for (const [vn, e] of [['side', [S[0] + 0.5 * h, S[1] - 0.15 * h, 0]], ['backdiag', [S[0] + 0.35 * h, S[1] - 0.15 * h, -0.35 * h]], ['back', [0.1 * h, S[1] - 0.1 * h, -0.6 * h]], ['frontdiag', [S[0] + 0.35 * h, S[1] - 0.15 * h, 0.35 * h]]])
    for (const w of ['tex', 'col']) { await ev(([w, e, a]) => { __RS.show(w); __RS.view(e, a, 30); }, [w, e, [S[0] - 0.05 * h, S[1] - 0.15 * h, 0]]); await shot(`${TAG}_${id}_${vn}_${w}`); }
  await ev(() => __RS.leave());
}
