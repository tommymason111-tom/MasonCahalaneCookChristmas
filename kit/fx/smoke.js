for (let k = 0; k < 60; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1000)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(4);
const t = await ev(() => { const c = XM.cast.filter(c => c.rag.rig); for (const x of c) x.rag.rig.drawnAt = performance.now() + 1e5; for (let k = 0; k < 600; k++) for (const x of c) x.rag.rig.update(1 / 60); let t0 = performance.now(); for (let k = 0; k < 60; k++) for (const x of c) x.rag.rig.update(1 / 60); return { n: c.length, ms: ((performance.now() - t0) / 60).toFixed(3), hem: JSON.stringify((XM.cast.find(c => c.id === 'michael') || {}).rag?.hemInfo?.L?.moved), cloth: XM.cast.filter(c => c.rag.rig && c.rag.rig.cloth).map(c => c.id).join(","), bones: XM.cast.map(c => c.id + ':' + (c.rag.bones || []).length).join(' ') }; });
console.log('SMOKE', JSON.stringify(t));
await shot((process.env.TAG || 'S') + '_view');
