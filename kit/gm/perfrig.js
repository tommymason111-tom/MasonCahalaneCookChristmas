for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const n = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length); if (n >= 8) break; }
await sim(2);
const t = await ev(() => { const R = []; for (let rep = 0; rep < 3; rep++) { const t0 = performance.now(); for (let i = 0; i < 120; i++) { XM.sim(1 / 72); XM.renderer.render(XM.scene, XM.camera); } R.push((performance.now() - t0) / 120); }
  let u = 0; for (const c of XM.cast) if (c.rag.rig) { const a = performance.now(); for (let i = 0; i < 200; i++) c.rag.rig.update(1 / 72); u += (performance.now() - a) / 200; } return { frame: R.map(x => x.toFixed(2)), rigAll: u.toFixed(3), bones: XM.cast.map(c => c.rag.bones.length).join(',') }; });
console.log('PERF', JSON.stringify(t));
