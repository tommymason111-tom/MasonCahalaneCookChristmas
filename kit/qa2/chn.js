const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/';
const IDS = (process.env.IDS || 'sophie').split(','), OUT = Q + 'shots/chn/'; fs.mkdirSync(OUT, { recursive: true });
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
for (const id of IDS) {
  const info = await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2; pr.z = c.rag.root.z; XM.sim(1 / 30); }
    const rg = c.rag.rig, C = rg.cloth, H = rg.spec.hem, T = XM.THREE; const grp = new T.Group(); grp.layers.set(7);
    const mw = c.rag.mesh.matrixWorld; for (let m = 0; m < C.x.length / 3; m++) { const j = m % (H.J + 1), k = Math.floor(m / (H.J + 1)); const s = new T.Mesh(new T.SphereGeometry(0.012), new T.MeshBasicMaterial({ color: new T.Color().setHSL(k / H.K, 1, 0.3 + 0.1 * j), depthTest: false })); s.position.set(C.x[m * 3], C.x[m * 3 + 1], C.x[m * 3 + 2]).applyMatrix4(c.rag.group.matrixWorld); s.layers.set(7); s.renderOrder = 999; XM.scene.add(s); }
    return { sit: Array.from(C.sit), legs: H.legs, hx: C.hx, w2: H.w2.slice(0, 6) }; }, id);
  console.log(id, JSON.stringify(info));
  for (const v of ['front', 'side', 'q34']) { await ev(([id, v]) => { const j = QA.joint(id, 'uLegL', 'a'), k = QA.joint(id, 'lLegR', 'b'); QA.aim(id, v, j.map((x, i) => (x + k[i]) / 2), 1.6); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${id}_${v}`); }
}
