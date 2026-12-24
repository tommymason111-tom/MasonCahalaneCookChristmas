const fs = require('fs'); const Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/';
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
await ev(fs.readFileSync(Q + 'qa_lib.js', 'utf8'));
const r = await ev(() => { const L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; XM.cast.forEach((c, i) => { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.seated) c.unseat(); c.rag.placeAt(x - 3.5 + i, z, 0); c.faceYaw = 0; c.state = 'idle'; });
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const cam = XM.camera; cam.position.set(x, 1.5, z + 4.5); cam.lookAt(x, 0.9, z); cam.updateMatrixWorld();
  const R = XM.renderer, gl = R.getContext(), px = new Uint8Array(4); const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  // the family alone (layer 7 trick: hide the house) and the whole frame
  const T = XM.THREE; const fam = new T.Scene(); const lights = XM.scene.children.filter(o => o.isLight);
  const time = (f, n = 20) => { f(); sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) f(); sync(); return (performance.now() - t0) / n; };
  const famOnly = () => { const sc = XM.scene; const vis = []; sc.children.forEach(o => { if (!o.isLight && !XM.cast.some(c => c.rag.group === o)) { vis.push([o, o.visible]); o.visible = false; } }); R.render(sc, cam); for (const [o, v] of vis) o.visible = v; };
  const rig = time(() => { for (const c of XM.cast) if (c.rag.rig) c.rag.rig.update(1 / 72); }, 50);
  return { fam: time(famOnly).toFixed(2), whole: time(() => R.render(XM.scene, cam)).toFixed(2), rig: rig.toFixed(3), q: window.__quality && window.__quality.state && window.__quality.state.live };
});
console.log('PERF', JSON.stringify(r));
