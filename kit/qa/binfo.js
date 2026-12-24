for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
console.log('BINFO', await ev(() => XM.cast.map(c => c.id + ':' + JSON.stringify(c.rag.bandInfo || 0)).join(' ')));
