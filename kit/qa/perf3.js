for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
const r = await ev(() => { const L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; XM.cast.forEach((c, i) => { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.seated) c.unseat(); c.rag.placeAt(x - 3.5 + i, z, 0); c.faceYaw = 0; c.state = 'idle'; });
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const cam = XM.camera; cam.position.set(x, 1.5, z + 4.5); cam.lookAt(x, 0.9, z); cam.updateMatrixWorld();
  const R = XM.renderer, gl = R.getContext(), px = new Uint8Array(4); const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const time = (f, n = 12) => { f(); sync(); const t0 = performance.now(); for (let i = 0; i < n; i++) f(); sync(); return (performance.now() - t0) / n; };
  const famOnly = () => { const sc = XM.scene; const vis = []; sc.children.forEach(o => { if (!o.isLight && !XM.cast.some(c => c.rag.group === o)) { vis.push([o, o.visible]); o.visible = false; } }); R.shadowMap.needsUpdate = true; R.render(sc, cam); for (const [o, v] of vis) o.visible = v; };
  const ds = XM.cast.filter(c => c.rag.doubleSide);
  const mode = (k) => ds.forEach(c => { const m = c.rag.mesh, ins = c.rag.insideMesh; if (ins) ins.visible = k === 'band'; if (k !== 'band') { m.material.side = k === 'full' ? 2 : 0; m.material.needsUpdate = true; m.__ob = m.__ob || m.onBeforeRender; m.onBeforeRender = () => {}; } else if (m.__ob) { m.onBeforeRender = m.__ob; } });
  const out = { info: XM.cast.map(c => c.id + ':' + JSON.stringify(c.rag.bandInfo || 0)).join(' ') };
  for (const k of ['full', 'band', 'front', 'full', 'band', 'front', 'full', 'band', 'front']) { mode(k); famOnly(); famOnly(); R.info.autoReset = false; R.info.reset(); famOnly(); const tri = R.info.render.triangles, calls = R.info.render.calls; R.info.autoReset = true;
    const t = time(famOnly); (out[k] || (out[k] = [])).push([+t.toFixed(1), tri, calls]); }
  mode('band'); return out; });
console.log('PERF3', JSON.stringify(r));
