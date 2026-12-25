// dress QA: env IDS, TAG, SCEN (sit,tw,stride,walk,run,lie), BV=1 bone-colour views when sitting
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const TAG = process.env.TAG || 'D', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const IDS = (process.env.IDS || 'sophie').split(','), SC = (process.env.SCEN || 'sit,stride,walk,run,lie').split(',');
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
console.log('INFO', JSON.stringify(await ev((ids) => ids.map(id => [id, QA.C(id).rag.inpaintInfo, QA.C(id).rag.hemSeamInfo, QA.C(id).rag.cloth && QA.C(id).rag.cloth.info]), IDS)));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } if (XM.player.flatGrip) XM.player.flatGrip.visible = false; });
if (process.env.DBG) await ev((ids) => { const T = XM.THREE; for (const id of ids) { const c = QA.C(id); for (const o of c.rag.group.children) { if (o.name === 'skirt') o.material = new T.MeshLambertMaterial({ color: 0x30c030, side: 2 }); if (o.name === 'legs') o.material = new T.MeshLambertMaterial({ color: 0x3050ff }); } c.rag.mesh.material = new T.MeshLambertMaterial({ color: 0xdddddd, side: 2 }); } }, IDS);
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, yaw: (L.x1 - L.x0) > (L.z1 - L.z0) ? Math.PI / 2 : 0 }; });
const step = (n) => ev(([n, id]) => { const c = QA.C(id); for (let i = 0; i < n; i++) { if (c.rag.rig) c.rag.rig.drawnAt = performance.now(); const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2.2; pr.z = c.rag.root.z; XM.sim(1 / 30); } }, [n, CUR]);
let CUR = IDS[0];
const rec = [];
const sample = async (id, scen, k, world = false) => {
  await step(2);
  const low = await ev((id) => QA.low(id), id); const mags = {};
  for (const v of ['front', 'side', 'q34']) {
    mags[v] = await ev(([id, v, world]) => { const c = QA.C(id), r = c.rag, j = QA.joint(id, 'uLegL', 'a'), k = QA.joint(id, 'uLegR', 'a'), a = QA.joint(id, 'lLegL', 'b'), b = QA.joint(id, 'lLegR', 'b');
      const at = [(j[0] + k[0] + a[0] + b[0]) / 4, (j[1] + k[1] + a[1] + b[1]) / 4, (j[2] + k[2] + a[2] + b[2]) / 4];
      QA.aim(id, world ? { front: [0, 0.6, 1], side: [1, 0.6, 0], q34: [0.7, 0.6, 0.7] }[v] : v, at, 1.6, 30, world); return QA.mag(id); }, [id, v, world]);
    await shot(`${OUT}${TAG}_${id}_${scen}${k}_${v}`);
    if (process.env.VARS) for (const [nm, vis] of [['nolegs', [1, 0, 1]], ['noscan', [0, 1, 1]], ['onlyskirt', [0, 0, 1]]]) { await ev(([id, vis]) => { const c = QA.C(id); c.rag.mesh.visible = !!vis[0]; for (const o of c.rag.group.children) { if (o.name === 'legs') o.visible = !!vis[1]; if (o.name === 'skirt') o.visible = !!vis[2]; } QA.draw(id, false); }, [id, vis]); await shot(`${OUT}${TAG}_${id}_${scen}${k}${nm}_${v}`); await ev((id) => { const c = QA.C(id); c.rag.mesh.visible = true; for (const o of c.rag.group.children) if (o.name === 'legs' || o.name === 'skirt') o.visible = true; }, id); } }
  const poke = await ev((id) => QA.poke(id), id); const o = { id, scen, k, ...low, poke, mag: mags, magSum: Object.values(mags).reduce((s, m) => s + m.px, 0) }; rec.push(o); console.log('M', JSON.stringify(o));
  if (process.env.WORST) { const w = await ev(([id, n]) => QA.worst(id, n, 2.5, 'low'), [id, +process.env.WORST]); console.log('W', scen, k, w.n); for (const t of w.top) console.log('   ', t); }
};
const bv = async (id, scen) => {
  await ev((id) => { const r = QA.C(id).rag, m = r.mesh, g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, n = SI.count, col = new Float32Array(n * 3);
    const cl = (nm) => nm === 'skirt' ? [1, 0.55, 0] : /^skirt/.test(nm) ? [1, 0.2, 0.2] : /lLeg|shin|knee|patella|ankleRoll/i.test(nm) ? [0.2, 0.9, 0.2] : /uLeg|thigh/i.test(nm) ? [0.2, 0.4, 1] : /pelvis|hip/i.test(nm) ? [1, 0.95, 0.3] : [0.7, 0.7, 0.7];
    for (let i = 0; i < n; i++) { const c = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const q = cl(N[SI.getComponent(i, j)] || ''); for (let t = 0; t < 3; t++) c[t] += w * q[t]; } col.set(c, i * 3); }
    g.setAttribute('color', new XM.THREE.BufferAttribute(col, 3)); QA.__mat = m.material; m.material = new XM.THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }); }, id);
  for (const v of ['front', 'side', 'q34']) { await ev(([id, v]) => { const j = QA.joint(id, 'uLegL', 'a'), k = QA.joint(id, 'uLegR', 'a'), a = QA.joint(id, 'lLegL', 'b'), b = QA.joint(id, 'lLegR', 'b'); QA.aim(id, v, [(j[0] + k[0] + a[0] + b[0]) / 4, (j[1] + k[1] + a[1] + b[1]) / 4, (j[2] + k[2] + a[2] + b[2]) / 4], 1.6); QA.draw(id, false); }, [id, v]); await shot(`${OUT}${TAG}_${id}_bv${scen}_${v}`); }
  await ev((id) => { const m = QA.C(id).rag.mesh; m.material = QA.__mat; }, id);
};
for (const id of IDS) {
  CUR = id;
  if (SC.includes('sit')) {
    await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
      for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) XM.sim(1 / 30); }, id);
    await sample(id, 'sit', 0); await step(30); await sample(id, 'sit', 1); if (process.env.BV) await bv(id, 'sit');
    await ev((id) => { const c = QA.C(id); if (c.unseat) c.unseat(); }, id); await step(20);
  }
  if (SC.includes('tw')) {
    const r = await ev(([i, id]) => { const R = XM.room, s = R.seats[i], c = XM.cast.find(q => q.id === id); QA.solo(id, 0, 0, 0);
      let t = 0; c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.4, s.z + Math.cos(s.yaw) * 0.4, s.yaw); c.state = 'idle'; c.path = null; c.target = null; c.glide = null; c.seated = false; c.backTries = 0; c.backTo(s.x, s.z, s.yaw, true); c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; s.who = c;
      while (t < 6 && !(c.life && c.life.sat)) { for (let j = 0; j < 15; j++) XM.sim(1 / 30); t += 0.5; c.nextMove = 1e9; }
      for (let j = 0; j < 60; j++) XM.sim(1 / 30); return { sat: !!(c.life && c.life.sat), seated: c.seated }; }, [+(process.env.SEAT || 6), id]);
    console.log('SEAT', id, JSON.stringify(r)); await sample(id, 'tw', 0); if (process.env.BV) await bv(id, 'tw');
    await ev((id) => { const c = QA.C(id); c.life = { k: 'none', until: 1e9 }; if (c.unseat) c.unseat(); }, id); await step(20);
  }
  if (SC.includes('stride')) {
    await ev(([id, p]) => { const c = QA.solo(id, p.x, p.z, 0); for (let i = 0; i < 20; i++) XM.sim(1 / 30); c.__xp = { uLegL: [0, -0.75, 0.66], lLegL: [0, -1, 0.15], uLegR: [0, -0.8, -0.6], lLegR: [0, -0.7, -0.7] };
      if (!c.__xpw) { c.__xpw = true; const f = c.personalityPose ? c.personalityPose.bind(c) : null; c.personalityPose = function (t) { f && f(t); if (this.__xp) for (const n in this.__xp) { const a = this.__xp[n]; this.rag.aim(n, a[0], a[1], a[2]); } }; } }, [id, P0]);
    await step(30); await sample(id, 'stride', 0); if (process.env.BV) await bv(id, 'stride'); await ev((id) => { QA.C(id).__xp = null; }, id);
  }
  for (const [nm, sp] of [['walk', 0.9], ['run', 3.2]]) if (SC.includes(nm)) {
    await ev(([id, p, sp]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 5, p.z - co * 5, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 9, p.z + co * 9, sp); }, [id, P0, sp]);
    await step(30); for (let k = 0; k < 3; k++) { await step(nm === 'run' ? 4 : 7); await sample(id, nm, k); }
  }
  if (SC.includes('lie')) {
    await ev(([id, p]) => { const c = QA.solo(id, p.x - Math.sin(p.yaw) * 4, p.z - Math.cos(p.yaw) * 4, p.yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30); c.knockOut('launched'); for (const pt of c.rag.list) pt.body.velocity.set(Math.sin(p.yaw) * 6, 6, Math.cos(p.yaw) * 6); }, [id, P0]);
    await step(70); await sample(id, 'lie', 0, true); await step(25); await sample(id, 'lie', 1, true);
  }
}
fs.writeFileSync(`${Q}${TAG}.json`, JSON.stringify(rec));
