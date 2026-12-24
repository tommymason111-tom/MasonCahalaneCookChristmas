// sitdbg variant: colour by bone class. red=skirt chain, green=shin, blue=thigh, grey=other
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
const IDS = (process.env.IDS || 'joan').split(','), TAG = process.env.TAG || 'LV', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const SIT = process.env.SIT !== '0';
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
for (const id of IDS) {
  await ev(([id, sit]) => { const c = QA.solo(id, 0, 0, 0); if (!sit) { for (let i = 0; i < 60; i++) XM.sim(1 / 30); return; } const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) XM.sim(1 / 30); }, [id, SIT]);
  await ev((id) => { const r = QA.C(id).rag, m = r.mesh, g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, n = SI.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) if (SW.getComponent(i, j) > w) { w = SW.getComponent(i, j); b = SI.getComponent(i, j); } const nm = N[b] || '';
      const c = /^skirt/.test(nm) ? [1, 0.2, 0.2] : /lLeg|shin|knee|calf/i.test(nm) ? [0.2, 0.9, 0.2] : /uLeg|thigh/i.test(nm) ? [0.2, 0.4, 1] : [0.7, 0.7, 0.7]; col.set(c, i * 3); }
    g.setAttribute('color', new XM.THREE.BufferAttribute(col, 3)); QA.__mat = m.material; m.material = new XM.THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }); }, id);
  for (const v of ['front', 'side', 'q34', 'back']) { await ev(([id, v]) => { const j = QA.joint(id, 'lLegL', 'a'), k = QA.joint(id, 'lLegR', 'a'); QA.aim(id, v, j.map((x, i) => (x + k[i]) / 2), 1.1); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${TAG}_${id}_${v}`); }
}
