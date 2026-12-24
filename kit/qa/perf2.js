const fs = require('fs');
for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
const r = await ev(() => { const L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; XM.cast.forEach((c, i) => { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.seated) c.unseat(); c.rag.placeAt(x - 3.5 + i, z, 0); c.faceYaw = 0; c.state = 'idle'; });
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const cam = XM.camera; cam.position.set(x, 1.5, z + 4.5); cam.lookAt(x, 0.9, z); cam.updateMatrixWorld();
  const R = XM.renderer, gl = R.getContext(), px = new Uint8Array(4); const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const time = (f, n = 15) => { f(); sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) f(); sync(); return (performance.now() - t0) / n; };
  const mats = []; XM.cast.forEach(c => c.rag.group.traverse(o => { if (o.isSkinnedMesh && o.material && !mats.includes(o.material)) mats.push(o.material); }));
  const orig = mats.map(m => m.side);
  const famOnly = () => { const sc = XM.scene; const vis = []; sc.children.forEach(o => { if (!o.isLight && !XM.cast.some(c => c.rag.group === o)) { vis.push([o, o.visible]); o.visible = false; } }); R.shadowMap.needsUpdate = true; R.render(sc, cam); for (const [o, v] of vis) o.visible = v; };
  const set = (front) => mats.forEach((m, i) => { m.side = front ? 0 : orig[i]; m.needsUpdate = true; });
  const out = { mats: mats.length, sides: orig.join(''), shadow: R.shadowMap.enabled, autoUpd: R.shadowMap.autoUpdate };
  out.band = XM.cast.map(c => c.id + ':' + JSON.stringify(c.rag.bandInfo || 0)).join(' '); for (const k of ['ds', 'fs', 'ds', 'fs', 'ds', 'fs']) { set(k === 'fs'); famOnly(); R.info.reset(); R.info.autoReset = false; famOnly(); const tri = R.info.render.triangles, calls = R.info.render.calls; R.info.autoReset = true;
    const t = time(famOnly), w = time(() => { R.shadowMap.needsUpdate = true; R.render(XM.scene, cam); }); (out[k] || (out[k] = [])).push([t.toFixed(1), w.toFixed(1), tri, calls]); }
  set(false); return out; });
console.log('PERF2', JSON.stringify(r));
