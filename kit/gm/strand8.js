// deterministic stretch count: a fixed 4 s straight walk from a fixed spot, sampled every 3rd frame; reports mean and max
await sim(1);
const list = (process.env.LIST || 'sophie').split(','), HAB = process.env.HAB || '';
console.log(await ev(([list, HAB]) => { const T = XM.THREE, p = XM.room.gardenStart, out = []; let seed = 12345; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const o of XM.cast) { o.active = false; o.life = { k: 'none' }; o.habit && XM.game.life.habits.stop(o); o.habitT = 1e9; o.waveCool = 1e9; } const T0 = XM.game.teddy; if (T0) { T0.kissT = 1e9; T0.wanderT = 1e9; }
  for (const id of list) { const c = XM.cast.find(x => x.id === id); for (const o of XM.cast) if (o !== c) o.rag.placeAt(p.x + 30, p.z + 20, 0);
    c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); for (let i = 0; i < 30; i++) XM.sim(1 / 30); if (HAB) { c.habitT = 0; XM.game.life.habits.start(c, HAB); } else c.goTo(p.x + 2, p.z - 8, 0.9);
    const r = c.rag, m = r.mesh, g = m.geometry, P = g.attributes.position, idx = g.index.array, n = P.count, W = new Float32Array(n * 3), v = new T.Vector3(), cnt = new Map();
    const L = (a, b) => Math.hypot(W[a * 3] - W[b * 3], W[a * 3 + 1] - W[b * 3 + 1], W[a * 3 + 2] - W[b * 3 + 2]), B = (a, b) => Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b));
    let tot = 0, mx = 0, ns = 0;
    for (let f = 0; f < 120; f++) { XM.sim(1 / 30); if (f < 15 || f % 3) continue; XM.scene.updateMatrixWorld(true); m.skeleton.update(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
      let bad = 0; for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], cc = idx[t + 2], e = Math.max(L(a, b), L(b, cc), L(a, cc)), e0 = Math.max(B(a, b), B(b, cc), B(a, cc)); if (e > 0.15 && e > e0 * 3) { bad++; const key = [P.getX(a), P.getY(a), P.getZ(a)].map(x => x.toFixed(2)).join(','); cnt.set(key, (cnt.get(key) || 0) + 1); } }
      tot += bad; mx = Math.max(mx, bad); ns++; }
    out.push(id + ' mean ' + (tot / ns).toFixed(1) + ' max ' + mx + '  worst at ' + [...cnt.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]).join(' | ')); }
  return out.join('\n'); }, [list, HAB]));
