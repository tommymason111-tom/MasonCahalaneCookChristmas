await sim(1);
const who = process.env.WHO || 'karen', kind = process.env.KIND || 'wipe';
console.log(await ev(async ([who, kind]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === who), p = XM.room.gardenStart; for (const o of XM.cast) { o.active = false; o.life = { k: 'none' }; } c.rag.placeAt(p.x + 1.5, p.z, 0); c.faceYaw = 0;
  for (let i = 0; i < 30; i++) XM.sim(1 / 30);
  XM.game.life.habits.start(c, kind); for (let i = 0; i < Math.round(c.habit.dur * 0.45 * 30); i++) XM.sim(1 / 30);
  const r = c.rag, m = r.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, P = g.attributes.position, idx = g.index.array, n = P.count;
  const W = new Float32Array(n * 3), v = new T.Vector3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
  const names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name)); const cnt = {}; let bad = 0;
  const L = (a, b) => Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]), B = (a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));
  for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], cc = idx[f + 2]; const s = Math.max(L(a, b) / (B(a, b) + 1e-4), L(b, cc) / (B(b, cc) + 1e-4), L(a, cc) / (B(a, cc) + 1e-4)); if (Math.max(L(a, b), L(b, cc), L(a, cc)) > 0.15 && Math.max(L(a, b), L(b, cc), L(a, cc)) > 3 * Math.max(B(a, b), B(b, cc), B(a, cc))) { bad++;
    for (const q of [a, b, cc]) { const bp = [P.getX(q), P.getY(q), P.getZ(q)].map(x => x.toFixed(2)).join(','); const k = bp + ' ' + [0, 1, 2, 3].filter(j => sw.getComponent(q, j) > 0.05).map(j => names[si.getComponent(q, j)] + '=' + sw.getComponent(q, j).toFixed(2)).join('+'); cnt[k] = (cnt[k] || 0) + 1; } } }
  return 'bad tris ' + bad + '\n' + Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 14).map(e => e[1] + ' ' + e[0]).join('\n'); }, [who, kind]));
