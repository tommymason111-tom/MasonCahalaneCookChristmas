await sim(1);
const out = await ev(() => { const r = XM.cast.find(x => x.id === 'sophie').rag, g = r.mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  const L = []; for (let i = 0; i < pos.count && L.length < 14; i += 7) { const y = pos.getY(i), x = pos.getX(i); if (y < 0.22 || y > 0.3 || Math.abs(Math.abs(x) - 0.1) > 0.06) continue; let s = ''; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0.01) s += names[si.getComponent(i, j)] + ':' + w.toFixed(2) + ' '; } L.push((r._lum ? r._lum(i).toFixed(2) : 'nolum') + ' ' + x.toFixed(3) + ',' + y.toFixed(3) + ',' + pos.getZ(i).toFixed(3) + ' ' + s); }
  return JSON.stringify({ L, bbox: (g.computeBoundingBox(), g.boundingBox), scale: r.mesh.scale.toArray(), gscale: r.group.scale.toArray() }); });
console.log('DBG', out);
