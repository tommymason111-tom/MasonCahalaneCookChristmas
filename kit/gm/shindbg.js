await sim(1);
const out = await ev(() => { const c = XM.cast.find(x => x.id === 'lisa'), r = c.rag, g = r.mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  const H = {}; let L = [];
  for (let i = 0; i < pos.count; i++) { if (pos.getY(i) > 0.45) continue; let sh = 0, ft = 0; for (let j = 0; j < 4; j++) { const nm = names[si.getComponent(i, j)], w = sw.getComponent(i, j); if (nm === 'lLegL' || nm === 'lLegR') sh += w; if (nm && nm.startsWith('foot')) ft += w; }
    if (sh > 0.5) { const k = (pos.getY(i) * 20 | 0) / 20; H[k] = (H[k] || 0) + 1; if (L.length < 3000) L.push([pos.getX(i), pos.getY(i), pos.getZ(i), ft]); } }
  return JSON.stringify({ tidied: r.tidiedFeet, lost: r.tidiedLost, H, n: pos.count, ankle: r.footAxes && Object.fromEntries(Object.entries(r.footAxes).map(([k, a]) => [k, [a.ankle.x.toFixed(3), a.ankle.y.toFixed(3), a.ankle.z.toFixed(3), a.heel.toFixed(3), a.toe.toFixed(3)]])),
    xr: [Math.min(...L.map(a => a[0])), Math.max(...L.map(a => a[0]))], zr: [Math.min(...L.map(a => a[2])), Math.max(...L.map(a => a[2]))], sample: L.filter((a, i) => i % 60 === 0).map(a => a.map(x => x.toFixed(3)).join(',')) }); });
console.log('DBG', out);
