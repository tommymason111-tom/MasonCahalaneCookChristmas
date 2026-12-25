await sim(1);
const list = (process.env.LIST || '').split(',');
console.log(await ev(async (list) => { const T = XM.THREE, p = XM.room.gardenStart, out = []; for (const o of XM.cast) { o.active = false; o.life = { k: 'none' }; }
  const measure = (c) => { const r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, idx = g.index.array, n = P.count, W = new Float32Array(n * 3), v = new T.Vector3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
    const L = (a, b) => Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]), B = (a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));
    let bad = 0; for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], cc = idx[f + 2]; const e = Math.max(L(a, b), L(b, cc), L(a, cc)), e0 = Math.max(B(a, b), B(b, cc), B(a, cc)); if (e > 0.06 && e > e0 * 2.5) bad++; } return bad; };
  for (const job of list) { const [who, kind] = job.split(':'); const c = XM.cast.find(x => x.id === who); if (!c) continue; c.rag.placeAt(p.x + 1.5, p.z, 0); c.faceYaw = 0; c.habit && XM.game.life.habits.stop(c);
    for (let i = 0; i < 30; i++) XM.sim(1 / 30);
    let worst = 0;
    if (kind === 'walk') { c.goTo(p.x + 1.5, p.z - 4, 0.9); for (let i = 0; i < 60; i++) { XM.sim(1 / 30); if (i % 10 === 0) worst = Math.max(worst, measure(c)); } }
    else if (kind === 'fling') { c.knockOut('hit'); for (const pt of c.rag.list) pt.body.velocity.set(1.5, 3.5, 0.8); for (let i = 0; i < 60; i++) { XM.sim(1 / 30); if (i % 10 === 0) worst = Math.max(worst, measure(c)); } for (let i = 0; i < 120; i++) XM.sim(1 / 30); }
    else { if (!XM.game.life.habits.start(c, kind)) { out.push(job + ' n/a'); continue; } const N = Math.round(c.habit.dur * 30); for (let i = 0; i < N; i++) { XM.sim(1 / 30); if (i % 15 === 0) worst = Math.max(worst, measure(c)); } }
    out.push(job + ' ' + worst + (c.rag.rigidSeams != null ? ' (rigid seams ' + c.rag.rigidSeams + ')' : '')); }
  return out.join('\n'); }, list));
