for (let k = 0; k < 60; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1000)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(2);
console.log('PROF', await ev(() => { const out = []; for (const id of ['lisa', 'joan', 'sophie']) { const g = XM.cast.find(c => c.id === id).rag.rig; g.drawnAt = performance.now() + 1e6;
  for (let i = 0; i < 1500; i++) { g.hemStep(1 / 60, true); g.update(1 / 60); } let t0 = performance.now(); for (let i = 0; i < 500; i++) g.hemStep(1 / 60, true); const hs = (performance.now() - t0) / 500;
  t0 = performance.now(); for (let i = 0; i < 500; i++) g.update(1 / 60); const up = (performance.now() - t0) / 500;
  const g2 = XM.cast.find(c => c.id === 'jimmy').rag.rig; for (let i = 0; i < 1500; i++) g2.update(1 / 60); t0 = performance.now(); for (let i = 0; i < 500; i++) g2.update(1 / 60); const up0 = (performance.now() - t0) / 500;
  out.push(id + ' hemStep ' + hs.toFixed(3) + ' update ' + up.toFixed(3) + ' (no hem ' + up0.toFixed(3) + ')'); } return out.join(' | '); }));
