const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const IDS = (process.env.IDS || 'joan').split(','), TAG = process.env.TAG || 'SD', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
for (const id of IDS) {
  await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) XM.sim(1 / 30); }, id);
  const w = await ev(([id, l]) => QA.worst(id, 25, 2, l || null), [id, process.env.LAB]); console.log(id, 'n', w.n); for (const t of w.top) console.log('  ', JSON.stringify(t));
  console.log('HSI', JSON.stringify(await ev((id) => QA.C(id).rag.hemSeamInfo, id))); console.log('VIZ', JSON.stringify(await ev((id) => QA.edgeViz(id, 2), id)));
  for (const v of ['front', 'side', 'q34']) { await ev(([id, v]) => { const j = QA.joint(id, 'lLegL', 'a'), k = QA.joint(id, 'lLegR', 'a'); QA.aim(id, v, j.map((x, i) => (x + k[i]) / 2), 1.1); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${TAG}_${id}_${v}`); }
  await ev(() => QA.edgeOff());
}
