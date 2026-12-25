const r = await ev(async () => {
  const t0 = performance.now();
  // wait until all cast models are in
  for (let i = 0; i < 400 && !XM.cast.every(c => c.rag.mesh); i++) await new Promise(r => setTimeout(r, 100));
  const tModels = performance.now();
  for (let i = 0; i < 30; i++) { XM.sim(1 / 30); XM.renderer.render(XM.scene, XM.camera); }
  const p = XM.room.gardenStart; XM.cast.forEach((c, i) => { c.rag.placeAt(p.x + 2 + (i % 3) * 0.8, p.z - 1 + Math.floor(i / 3) * 1.0, -Math.PI / 2); }); XM.player.rig.position.set(p.x, 0, p.z); XM.player.flatYaw = -Math.PI / 2; XM.player.flatPitch = -0.1;
  for (let i = 0; i < 10; i++) { XM.sim(1 / 30); XM.renderer.render(XM.scene, XM.camera); }
  for (let i = 0; i < 300; i++) { XM.sim(1 / 30); if (i % 10 === 0) XM.renderer.render(XM.scene, XM.camera); await new Promise(r => setTimeout(r, 4)); }
  const gl = XM.renderer.getContext(); let simT = 0, renT = 0; const N = 60;
  for (let i = 0; i < N; i++) { const a = performance.now(); XM.sim(1 / 30); const b = performance.now(); XM.renderer.render(XM.scene, XM.camera); gl.finish(); const c = performance.now(); simT += b - a; renT += c - b; }
  const info = XM.renderer.info;
  return { loadToModelsMs: Math.round(tModels), simMs: +(simT / N).toFixed(1), renderMs: +(renT / N).toFixed(1), tris: info.render.triangles, calls: info.render.calls, geos: info.memory.geometries, tex: info.memory.textures, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null,
    castTris: XM.cast.map(c => c.id + ':' + (c.rag.mesh ? c.rag.mesh.geometry.index.count / 3 : 0)).join(' ') };
});
console.log(JSON.stringify(r));
await shot('crowd');
