// close-ups (idle) at given body points: env IDS, PTS="name:part:end:dx,dy,dz:dist;..."
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const TAG = process.env.TAG || 'CU', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const IDS = (process.env.IDS || 'joan').split(',');
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2 }; });
const PTS = (process.env.PTS || 'shR:uArmR:a:-0.5,0.5,-0.7:0.35;shL:uArmL:a:0.5,0.5,-0.7:0.35;ankR:lLegR:b:-0.6,0.2,-0.6:0.3;pitR:uArmR:a:-0.7,-0.3,0.5:0.35').split(';').map(s => s.split(':'));
for (const id of IDS) {
  await ev(([id, p]) => { QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 60; i++) XM.sim(1 / 30); }, [id, P0]);
  for (const [nm, part, end, dir, d] of PTS) { await ev(([id, part, end, dir, d]) => { const at = QA.joint(id, part, end); QA.aim(id, dir.split(',').map(Number), at, +d, 30); QA.draw(id, false); }, [id, part, end, dir, d]); await shot(`${OUT}${TAG}_${id}_${nm}`); }
  if (process.env.X) { await ev(new Function('return (' + process.env.X + ')')()); await shot(`${OUT}${TAG}_${id}_X`); }
}
