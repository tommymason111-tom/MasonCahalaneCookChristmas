const fs = require('fs');
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => ['sophie','joan','lisa'].every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded))); if (ok) break; }
console.log(await ev(() => XM.cast.filter(c => c.rag.rig && c.rag.rig.spec.hem).map(c => c.id + ' top ' + c.rag.rig.spec.hem.ys[0].toFixed(3) + ' kH ' + c.rag.rig.spec.kH.toFixed(3) + '\n' + JSON.stringify(c.rag.hemSeamInfo.comps.slice(0, 40))).join('\n')));
