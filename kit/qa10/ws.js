// side-on walking frames. env IDS, TAG, BV=1 bone colours, SPD (0.9), N frames (6), EVERY (5)
const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/';
const TAG = process.env.TAG || 'WS', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
const IDS = (process.env.IDS || 'sophie').split(','), SPD = +(process.env.SPD || 0.9), NF = +(process.env.N || 6), EV = +(process.env.EVERY || 5);
for (let k = 0; k < 300; k++) { await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await sim(3);
await ev(fs.readFileSync(Q + 'lib.js', 'utf8'));
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } if (XM.player.flatGrip) XM.player.flatGrip.visible = false; });
const P0 = await ev(() => { const L = XM.room.lawn; return { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2, yaw: (L.x1 - L.x0) > (L.z1 - L.z0) ? Math.PI / 2 : 0 }; });
for (const id of IDS) {
  if (process.env.BV) await ev((id) => { const r = QA.C(id).rag, m = r.mesh, g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, n = SI.count, col = new Float32Array(n * 3);
    const cl = (nm) => nm === 'skirt' ? [1, 0.55, 0] : /^skirt/.test(nm) ? [1, 0.2, 0.2] : /lLeg|shin|knee|patella|ankleRoll/i.test(nm) ? (/R\d?$/.test(nm) ? [0.1, 0.6, 0.1] : [0.5, 1, 0.5]) : /uLeg|thigh/i.test(nm) ? (/R\d?$/.test(nm) ? [0.1, 0.2, 0.8] : [0.5, 0.7, 1]) : /pelvis|hip/i.test(nm) ? [1, 0.95, 0.3] : /foot|ankle|toe/.test(nm) ? [0.8, 0.3, 0.9] : [0.7, 0.7, 0.7];
    for (let i = 0; i < n; i++) { const c = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const q = cl(N[SI.getComponent(i, j)] || ''); for (let t = 0; t < 3; t++) c[t] += w * q[t]; } col.set(c, i * 3); }
    g.setAttribute('color', new XM.THREE.BufferAttribute(col, 3)); m.material = new XM.THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }); }, id);
  await ev(([id, p, sp]) => { const s = Math.sin(p.yaw), co = Math.cos(p.yaw), c = QA.solo(id, p.x - s * 5, p.z - co * 5, p.yaw); for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.goTo(p.x + s * 9, p.z + co * 9, sp); for (let i = 0; i < 40; i++) XM.sim(1 / 30); }, [id, P0, SPD]);
  for (let f = 0; f < NF; f++) {
    const lo = await ev(([id, n, DS, AY]) => { const c = QA.C(id); for (let i = 0; i < n; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2.2; pr.z = c.rag.root.z; XM.sim(1 / 30); }
      const r = c.rag, y = r.yaw || 0, at = [r.root.x, AY * (r.height || 1.6), r.root.z]; const d = [Math.cos(y), 0, -Math.sin(y)];
      const cam = QA.cam; cam.fov = 30; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.set(at[0] + d[0] * DS, at[1], at[2] + d[2] * DS); cam.lookAt(at[0], at[1], at[2]);
      cam.layers.enableAll(); XM.scene.updateMatrixWorld(true); XM.renderer.setRenderTarget(null); XM.renderer.render(XM.scene, cam); cam.layers.set(7); return QA.low(id); }, [id, EV, +(process.env.DIST || 2), +(process.env.AIMY || 0.42)]);
    console.log('F', id, f, JSON.stringify(lo));
    await shot(`${OUT}${id}_${f}`);
  }
}
console.log('WS DONE');
