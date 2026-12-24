// stretched-edge pictures of the lower body while walking / striding. env IDS, TAG, THR
const fs = require('fs');
const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const TAG = process.env.TAG || 'V', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const IDS = (process.env.IDS || 'lisa').split(','), THR = +(process.env.THR || 2);
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, yaw: Math.PI / 2 }; });
const step = (n) => ev((n) => { for (let i = 0; i < n; i++) XM.sim(1 / 30); }, n);
for (const id of IDS) {
  await ev(([id, p]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 4, p.z - co * 4, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 6, p.z + co * 6, 0.9); }, [id, P0]).catch(async () => ev(([id, p]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 4, p.z - co * 4, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 6, p.z + co * 6, 0.9); }, [id, P0]));
  await step(30);
  for (let k = 0; k < (+process.env.N || 4); k++) {
    await step(5);
    const inf = await ev(([id, t]) => QA.edgeViz(id, t), [id, THR]); console.log('VIZ', id, k, inf.n, JSON.stringify(await ev((id) => QA.C(id).rag.hemSeamInfo, id)));
    for (const v of ['front', 'side', 'back', 'q34']) { await ev(([id, v]) => { const r = QA.C(id).rag, j = QA.joint(id, 'lLegL', 'a'), h = r.height; QA.aim(id, v, [r.root.x, 0.3 * h, r.root.z], 1.5); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${TAG}_${id}_${k}_${v}`); }
    await ev(() => QA.edgeOff());
  }
}
