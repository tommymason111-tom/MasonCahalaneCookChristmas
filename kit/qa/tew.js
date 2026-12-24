const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const TAG = process.env.TAG || 'TW', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const IDS = (process.env.IDS || 'sophie,paul').split(','), SEAT = +(process.env.SEAT || 6);
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
for (const id of IDS) {
  const r = await ev(([i, id]) => { const R = XM.room, s = R.seats[i], c = XM.cast.find(q => q.id === id);
    for (const o of XM.cast) { if (o.life && o.life.seat === s) o.life = { k: 'none' }; if (o !== c) { o.rag.placeAt(50 + Math.random() * 10, 50, 0); } }
    let t = 0; c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.4, s.z + Math.cos(s.yaw) * 0.4, s.yaw); c.state = 'idle'; c.path = null; c.target = null; c.glide = null; c.seated = false; c.backTries = 0; c.backTo(s.x, s.z, s.yaw, true); c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; s.who = c;
    while (t < 6 && !(c.life && c.life.sat)) { for (let j = 0; j < 15; j++) XM.sim(1 / 30); t += 0.5; c.nextMove = 1e9; }
    for (let j = 0; j < 60; j++) XM.sim(1 / 30); return { sat: !!(c.life && c.life.sat), seated: c.seated, kind: s.kind || s.type, h: s.h }; }, [SEAT, id]);
  console.log('SEAT', id, JSON.stringify(r));
  const m = await ev((id) => QA.measure(id), id); console.log('M', id, m.p98, m.max, m.atLab, JSON.stringify(m.reg));
  for (const v of ['front', 'q34', 'side']) { await ev(([id, v]) => { const c = QA.C(id), y = c.rag.yaw, j = QA.joint(id, 'lLegL', 'a'), k = QA.joint(id, 'lLegR', 'a'), a = { front: 0, q34: 0.8, side: 1.57 }[v]; QA.aim(id, [-Math.sin(y + a), 0.15, -Math.cos(y + a)], j.map((x, i) => (x + k[i]) / 2), 1.4); QA.draw(id); }, [id, v]); await shot(`${OUT}${TAG}_${id}_${v}`); }
}
