for (let k = 0; k < 90; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); if (await ev(() => (XM.cast||[]).length >= 8 && XM.cast.every(c => c.rag.modelLoaded) && XM.allIn)) break; }
await sim(3);
console.log('SMOKE', await ev(() => JSON.stringify({ n: XM.cast.length, nan: XM.cast.filter(c => !isFinite(c.rag.root.x)).length, info: XM.cast.map(c => c.id + ':' + JSON.stringify(c.rag.hemSeamInfo || 0)).join(' ') })));
await shot('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/smoke');
