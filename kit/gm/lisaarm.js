await sim(0.3);
console.log(await ev(() => { const c = XM.cast.find(x => x.id === 'lisa'), r = c.rag, g = r.mesh.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, P = g.attributes.position, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  const cnt = {}; for (let i = 0; i < P.count; i++) { if (P.getY(i) > 1.1) continue; for (let j = 0; j < 4; j++) { const nm = names[si.getComponent(i, j)] || ''; if (sw.getComponent(i, j) > 0.05 && /Arm|hand|fingers|middle/.test(nm)) { const k = nm + ' y' + P.getY(i).toFixed(1) + ' x' + Math.abs(P.getX(i)).toFixed(1); cnt[k] = (cnt[k] || 0) + 1; } } }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 15).map(e => e[1] + ' ' + e[0]).join('\n'); }));
