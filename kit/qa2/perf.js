for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 9 && XM.allIn); if (ok) break; }
const r = await ev(() => { const L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; XM.cast.forEach((c, i) => { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.seated) c.unseat(); c.rag.placeAt(x - 4 + i, z, 0); c.faceYaw = 0; c.state = 'idle'; });
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const out = {};
  for (let rep = 0; rep < 3; rep++) for (const sit of [0, 1]) {
    for (const c of XM.cast) if (c.rag.rig) { c.rag.rig.drawnAt = performance.now() + 1e9; if (c.rag.rig.cloth) { const C = c.rag.rig.cloth; if (C.ld) for (const k of [0, 1]) C.ld[k].copy(sit ? new XM.THREE.Vector3(0, 0, 1) : c.rag.defs[c.rag.rig.spec.hem.legs[k]].b.clone().sub(c.rag.defs[c.rag.rig.spec.hem.legs[k]].a).normalize()); } }
    for (let i = 0; i < 30; i++) for (const c of XM.cast) if (c.rag.rig) c.rag.rig.update(1 / 72);
    const t0 = performance.now(), N = 300; for (let i = 0; i < N; i++) for (const c of XM.cast) if (c.rag.rig) c.rag.rig.update(1 / 72);
    const t = (performance.now() - t0) / N; (out[sit ? 'sitblend' : 'stand'] || (out[sit ? 'sitblend' : 'stand'] = [])).push(+t.toFixed(3)); }
  return { n: XM.cast.filter(c => c.rag.rig).length, sit: XM.cast.filter(c => c.rag.rig && c.rag.rig.cloth && c.rag.rig.cloth.sit).map(c => c.id + ':' + Array.from(c.rag.rig.cloth.sit).map(v => v.toFixed(2))).join(' '), ...out };
});
console.log('PERF', JSON.stringify(r));
