const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const TAG = process.env.TAG || 'DC', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true }); const id = 'sophie';
for (let k = 0; k < 300; k++) { await new Promise(r => setTimeout(r, 1000)); const ok = await ev((id) => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded) && XM.allIn, id); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2 }; });
await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 60; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2.5; pr.z = c.rag.root.z; XM.sim(1 / 30); }
  const T = XM.THREE; for (const o of c.rag.group.children) { if (o.name === 'skirt') { o.material = new T.MeshLambertMaterial({ color: 0x30c030, side: 2 }); } if (o.name === 'legs') o.material = new T.MeshLambertMaterial({ color: 0x3050ff }); }
  c.rag.mesh.material = new T.MeshLambertMaterial({ color: 0xdddddd, side: 2 }); }, [id, P0]);
for (const v of ['front', 'q34', 'side', 'back', 'sideR', 'q34b']) {
  await ev(([id, v]) => { const a = QA.joint(id, 'lLegL', 'a'), b = QA.joint(id, 'lLegR', 'a'); QA.aim(id, v, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, (a[2] + b[2]) / 2], 1.3, 30); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${id}_low_${v}`); }
await ev((id) => { const c = QA.C(id); c.rag.mesh.visible = false; }, id);
for (const v of ['front', 'q34', 'side', 'back', 'sideR', 'q34b']) {
  await ev(([id, v]) => { const a = QA.joint(id, 'lLegL', 'a'), b = QA.joint(id, 'lLegR', 'a'); QA.aim(id, v, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, (a[2] + b[2]) / 2], 1.3, 30); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${id}_noscan_${v}`); }
