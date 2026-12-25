for (let k = 0; k < 60; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag && c.rag.modelLoaded).length); if (n >= 8) break; }
const r = await ev(() => (XM.cast || []).map(c => [c.id, c.rag.bones && c.rag.bones.length, c.rag.rig ? c.rag.rig.spec.bones.length : 'none', !!c.rag.finCached]));
console.log('RIG', JSON.stringify(r));
const t = await ev(() => { const t0 = performance.now(); for (let i = 0; i < 60; i++) XM.sim(1/60); const t1 = performance.now(); let u = 0; for (const c of XM.cast) if (c.rag.rig) { const a = performance.now(); for (let i = 0; i < 100; i++) c.rag.rig.update(1/60); u += (performance.now() - a) / 100; } return [(t1 - t0) / 60, u]; });
console.log('MSFRAME', JSON.stringify(t));
await shot('a');
