await sim(1);
const out = await ev(() => { const r = XM.cast.find(x => x.id === 'sophie').rag, g = r.mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  const H = {}; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y > 0.35) continue; const side = pos.getX(i) > 0.04 ? 'L' : 'R', band = y < 0.08 ? 'foot' : y < 0.2 ? 'ankle' : 'shin', k = side + band; const h = H[k] || (H[k] = {}); for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0) { const nm = names[si.getComponent(i, j)]; h[nm] = +((h[nm] || 0) + w).toFixed(1); } } }
  return JSON.stringify({ defs: r.defs.filter(d => /Leg|pelvis/.test(d.name)).map(d => d.name + ' a' + d.a.toArray().map(x => x.toFixed(2)) + ' b' + d.b.toArray().map(x => x.toFixed(2))), H, dropped: r.droppedChips, tidied: r.tidiedFeet }); });
console.log('DBG', out);
