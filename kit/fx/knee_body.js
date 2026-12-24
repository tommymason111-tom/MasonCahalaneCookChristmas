for (const id of IDS) {
  const info = await ev((id) => __RS.enter(id), id); const h = info.h;
  const V = async (name, what, eye, at, fov) => { if (process.env.NOSHOT) return; await ev(([w, e, a, f]) => { __RS.show(w); __RS.view(e, a, f); }, [what, eye, at, fov]); await shot(`${TAG}_${id}_${name}`); };
  await ev(() => { const R = __RS; R.setPose(R.r); });
  const K = await ev(() => __RS.joint('lLegL', 'a'));
  await V('legs_bind', 'tex', [0.15 * h, K[1], 1.1 * h], [0.04*h, K[1], 0], 30);
  await V('legs_bind_c', 'col', [0.15 * h, K[1], 1.1 * h], [0.04*h, K[1], 0], 30);
  const st = await ev(() => { const R = __RS, T = R.T, qa = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(x, y, z).normalize(), a);
    R.setPose(R.r, { uLegL: qa(1, 0, 0, -1.3), lLegL: qa(1, 0, 0, 1.7), uLegR: qa(1, 0, 0, -0.5), lLegR: qa(1, 0, 0, 1.0) }); return R.stretch(R.r, R.r.mesh.geometry); });
  const J = await ev(() => ({ kn: __RS.joint('lLegL', 'a'), knR: __RS.joint('lLegR', 'a') }));
  const cu = async (nm, j, off, what = 'tex') => { const e = [j[0] + off[0] * h, j[1] + off[1] * h, j[2] + off[2] * h]; await V(nm, what, e, j, 24); };
  await cu('kneeL_side', J.kn, [0.4, 0.05, 0.15]); await cu('kneeL_front', J.kn, [0.1, 0.0, 0.42]); await cu('kneeL_under', J.kn, [0.2, -0.25, 0.3]); await cu('kneeL_side_c', J.kn, [0.4, 0.05, 0.15], 'col');
  await cu('kneeR_side', J.knR, [-0.4, 0.05, 0.2]); await cu('kneeR_back', J.knR, [-0.1, 0.05, -0.42]);
  console.log('KNEE', id, JSON.stringify(st.knee), JSON.stringify(await ev(() => __RS.r.hemInfo || null)));
  await ev(() => __RS.leave());
}
