for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 9 && XM.allIn); if (ok) break; }
const r = await ev(() => { const L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; XM.cast.forEach((c, i) => { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.seated) c.unseat(); c.rag.placeAt(x - 4 + i, z, 0); c.faceYaw = 0; c.state = 'idle'; });
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const so = XM.cast.find(c => c.id === 'sophie').rag, keep = so.clothObj; const out = { all: [], noCloth: [], sophie: [] };
  const run = (list) => { for (const c of list) c.rag.rig.drawnAt = performance.now() + 1e9; for (let i = 0; i < 30; i++) for (const c of list) c.rag.rig.update(1 / 72); const t0 = performance.now(), N = 400; for (let i = 0; i < N; i++) for (const c of list) c.rag.rig.update(1 / 72); return +((performance.now() - t0) / N).toFixed(3); };
  const all = XM.cast.filter(c => c.rag.rig);
  for (let rep = 0; rep < 3; rep++) { so.clothObj = keep; out.all.push(run(all)); out.sophie.push(run([XM.cast.find(c => c.id === 'sophie')])); so.clothObj = null; out.noCloth.push(run(all)); so.clothObj = keep; }
  return { n: all.length, hasCloth: !!keep, ...out, P: Object.fromEntries(Object.entries(globalThis.__P || {}).map(([k, v]) => [k, +(v / 2400 * 1000).toFixed(1)])) }; });
console.log('PERF', JSON.stringify(r));
