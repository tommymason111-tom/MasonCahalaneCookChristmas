for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
await sim(6); await shot('a');
console.log('SMOKE', JSON.stringify(await ev(() => ({ xr: XM.renderer.xr.isPresenting, n: XM.cast.length, loaded: XM.cast.filter(c => c.rag.modelLoaded).length, rigs: XM.cast.filter(c => c.rag.rig).length, hems: XM.cast.filter(c => c.rag.rig && c.rag.rig.spec.hem).map(c => c.id + ':' + JSON.stringify(c.rag.hemSeamInfo)).join(' ') }))));
