await sim(0.3);
console.log(await ev(() => { const c = XM.cast.find(x => x.id === 'sophie'), r = c.rag, g = r.mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name)), out = [];
  for (let i = 0; i < P.count; i++) { if (Math.abs(P.getX(i) + 0.28) < 0.015 && P.getY(i) < 0.06 && P.getZ(i) < -0.13) out.push([P.getX(i), P.getY(i), P.getZ(i)].map(v => v.toFixed(3)).join(',') + ' lum ' + (r._lum ? r._lum(i).toFixed(2) : '-') + ' ' + [0, 1, 2, 3].filter(j => sw.getComponent(i, j) > 0.01).map(j => names[si.getComponent(i, j)] + '=' + sw.getComponent(i, j).toFixed(2)).join('+')); }
  return out.slice(0, 12).join('\n'); }));
