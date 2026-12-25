const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const id = 'sophie';
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((id) => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded) && XM.allIn, id); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8')); await ev(fs.readFileSync(Q + 'lib2.js', 'utf8'));
const step = (n) => ev(([n, id]) => { const c = QA.C(id); for (let i = 0; i < n; i++) { if (c.rag.rig) c.rag.rig.drawnAt = performance.now(); XM.sim(1 / 30); } }, [n, id]);
await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) XM.sim(1 / 30); }, id);
await step(3);
console.log('SK', JSON.stringify(await ev((id) => ({ leg: QA.legStr(id), sk: QA.sk(id), n1: QA.C(id).rag.cloth.skirt.n1, top: QA.C(id).rag.clothObj.st.top, worst: (() => { const w = QA.worst ? QA.worst(id, 12, 2.5, 'low') : null; return w && w.top; })() }), id)));
console.log('IT DONE');
