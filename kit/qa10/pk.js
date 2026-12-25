const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'; const id = 'sophie';
for (let k = 0; k < 300; k++) { await new Promise(r => setTimeout(r, 1000)); const ok = await ev((id) => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded) && XM.allIn, id); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, yaw: (L.x1 - L.x0) > (L.z1 - L.z0) ? Math.PI / 2 : 0 }; });
console.log('STAND', JSON.stringify(await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 60; i++) XM.sim(1 / 30); return QA.poke(id); }, [id, P0])));
await ev(([id, p, sp]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 5, p.z - co * 5, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 9, p.z + co * 9, sp); for (let i = 0; i < 30; i++) { c.rag.rig.drawnAt = performance.now(); XM.sim(1 / 30); } }, [id, P0, 0.9]);
const agg = {}; let tot = 0, nn = 0;
for (let f = 0; f < 40; f++) { const r = await ev((id) => { const c = QA.C(id); c.rag.rig.drawnAt = performance.now(); XM.sim(1 / 30); return QA.poke(id); }, id); tot += r.bad; nn++; for (const k in r.hj) agg[k] = (agg[k] || 0) + r.hj[k]; }
console.log('WALK mean', tot / nn, JSON.stringify(agg));
