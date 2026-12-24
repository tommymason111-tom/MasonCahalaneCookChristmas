for (let k = 0; k < 80; k++) { await sim(0.3); await new Promise(r => setTimeout(r, 1500)); const ok = await ev(() => ['lisa', 'joan', 'sophie'].every(id => (XM.cast || []).some(c => c.id === id && c.rag.modelLoaded))); if (ok) break; }
console.log('WD', JSON.stringify(await ev(() => ['lisa', 'joan', 'sophie'].map(id => { const r = XM.cast.find(c => c.id === id).rag, g = r.mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, P = g.attributes.position, N = r.rig.names, H = r.rig.spec.hem;
  const out = { id, ys: H.ys.map(y => +y.toFixed(3)), mixed: {}, chain: 0 };
  for (let i = 0; i < si.count; i++) { let wd = 0, wc = 0; for (let j = 0; j < 4; j++) { const nm = N[si.getComponent(i, j)]; if (nm === 'skirt') wd += sw.getComponent(i, j); if (/^skirt\d/.test(nm)) wc += sw.getComponent(i, j); }
    if (wc > 0) out.chain++; if (wd > 0 && P.getY(i) < H.ys[0]) { const k = (Math.round(P.getY(i) * 20) / 20).toFixed(2) + (wc > 0 ? 'c' : ''); out.mixed[k] = (out.mixed[k] || 0) + 1; } }
  return out; }))));
