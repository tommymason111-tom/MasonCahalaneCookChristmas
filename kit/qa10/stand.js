// standing views: env IDS, TAG. Full body front/q34/side/back/sideR + lower-body closeups
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const TAG = process.env.TAG || 'ST', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const IDS = (process.env.IDS || 'sophie').split(',');
for (let k = 0; k < 300; k++) { await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
console.log('INFO', JSON.stringify(await ev((ids) => ids.map(id => [id, QA.C(id).rag.cloth && QA.C(id).rag.cloth.info, QA.C(id).rag.group.children.map(o => o.name + ':' + o.type)]), IDS)));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } if (XM.player.flatGrip) XM.player.flatGrip.visible = false; });
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2 }; });
for (const id of IDS) {
  await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 60; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2.5; pr.z = c.rag.root.z; XM.sim(1 / 30); } }, [id, P0]);
  console.log('LOW', id, JSON.stringify(await ev((id) => QA.low(id), id)));
  for (const v of ['front', 'q34', 'side', 'back', 'sideR', 'q34b']) {
    const st = await ev(([id, v]) => { QA.frame(id, v); return QA.draw(id, true); }, [id, v]); console.log('FULL', id, v, JSON.stringify(st && { px: st.px, n: st.n })); await shot(`${OUT}${id}_full_${v}`);
    await ev(([id, v]) => { const a = QA.joint(id, 'lLegL', 'a'), b = QA.joint(id, 'lLegR', 'a'); QA.aim(id, v, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, (a[2] + b[2]) / 2], 1.0, 30); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${id}_low_${v}`);
  }
}
console.log('ST DONE');
