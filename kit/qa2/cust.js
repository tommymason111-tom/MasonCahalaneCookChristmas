const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/';
const IDS = (process.env.IDS || 'sophie').split(','), TAG = process.env.TAG || 'CU', OUT = Q + 'shots/' + TAG + '/'; fs.mkdirSync(OUT, { recursive: true });
for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev((ids) => ids.every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded)) && XM.allIn, IDS); if (ok) break; }
await ev(fs.readFileSync(Q + 'lib.js', 'utf8')); await ev((s) => { window.__STAND = s; }, !!process.env.STAND);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
for (const id of IDS) {
  await ev((id) => { const c = QA.solo(id, 0, 0, 0); const ss = XM.room.quiz.seats, s = ss[1] || ss[0]; const yaw = s.yaw ?? s.ry ?? 0; c.rag.placeAt(s.x + Math.sin(yaw) * 0.9, s.z + Math.cos(yaw) * 0.9, yaw); for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    if (!window.__STAND) for (let k = 0; k < 200 && !c.seated; k++) { c.backTo(s.x, s.z, yaw, true); XM.sim(1 / 30); } for (let i = 0; i < 70; i++) { const pr = XM.player.rig.position; pr.x = c.rag.root.x + 2; pr.z = c.rag.root.z; XM.sim(1 / 30); } }, id);
  if (process.env.CV) {
  await ev((id) => { const r = QA.C(id).rag, m = r.mesh, g = m.geometry, uv = g.attributes.uv, n = uv.count, col = new Float32Array(n * 3), map = m.material.map, N = 1024;
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const c2 = cv.getContext('2d'); c2.drawImage(map.image, 0, 0, N, N); const px = c2.getImageData(0, 0, N, N).data, flip = map.flipY;
    for (let i = 0; i < n; i++) { let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4;
      const R = px[o] / 255, G = px[o + 1] / 255, B = px[o + 2] / 255, L = 0.3 * R + 0.59 * G + 0.11 * B; col.set(L >= 0.15 ? (R - B > 0.06 ? [1, 0.6, 0.3] : [0.3, 0.6, 1]) : [0.1, 0.1, 0.1], i * 3); }
    g.setAttribute('color', new XM.THREE.BufferAttribute(col, 3)); m.material = new XM.THREE.MeshBasicMaterial({ vertexColors: true, side: 2 }); }, id);
  }
  if (process.env.BV) {
  await ev((id) => { const r = QA.C(id).rag, m = r.mesh, g = m.geometry, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names, n = SI.count, col = new Float32Array(n * 3);
    const cl = (nm) => nm === 'skirt' ? [1, 0.55, 0] : /^skirt/.test(nm) ? [1, 0.2, 0.2] : /lLeg|shin|knee|patella|ankleRoll/i.test(nm) ? [0.2, 0.9, 0.2] : /uLeg|thigh/i.test(nm) ? [0.2, 0.4, 1] : /pelvis|hip/i.test(nm) ? [1, 0.95, 0.3] : [0.7, 0.7, 0.7];
    for (let i = 0; i < n; i++) { const c = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const q = cl(N[SI.getComponent(i, j)] || ''); for (let t = 0; t < 3; t++) c[t] += w * q[t]; } col.set(c, i * 3); }
    g.setAttribute('color', new XM.THREE.BufferAttribute(col, 3)); QA.__mat = m.material; m.material = new XM.THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }); }, id);
  }
  for (const [nm, part, end, dir, d] of [['kneeL', 'lLegL', 'a', [0.5, 0.3, 0.8], 0.7], ['kneeR', 'lLegR', 'a', [-0.5, 0.3, 0.8], 0.7], ['ankL', 'lLegL', 'b', [0.6, 0.2, 0.8], 0.6], ['ankR', 'lLegR', 'b', [-0.6, 0.2, 0.8], 0.6], ['hipL', 'uLegL', 'a', [1, 0.2, 0.3], 0.7], ['under', 'lLegL', 'a', [0.2, -0.5, 1], 0.9]])
    { await ev(([id, part, end, dir, d]) => { QA.aim(id, dir, QA.joint(id, part, end), d, 30); QA.draw(id, false); }, [id, part, end, dir, d]); await shot(`${OUT}${id}_${nm}`); }
}
