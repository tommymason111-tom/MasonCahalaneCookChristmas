const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const IDS = (process.env.IDS || 'joan').split(',');
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, yaw: Math.PI / 2 }; });
for (const id of IDS) {
  await ev(([id, p]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 4, p.z - co * 4, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 6, p.z + co * 6, 0.9); for (let i = 0; i < 40; i++) XM.sim(1 / 30); }, [id, P0]);
  const w = await ev(([id, l]) => QA.worst(id, 25, 2, l || null), [id, process.env.LAB]); console.log(id, 'n', w.n, 'hemC', JSON.stringify(w.hemC), 'ys', JSON.stringify(w.ys && w.ys.map(x => +x.toFixed(3)))); for (const t of w.top) console.log('  ', t);
}
