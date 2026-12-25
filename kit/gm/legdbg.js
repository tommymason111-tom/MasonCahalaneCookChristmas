await sim(0.3);
console.log(await ev(() => { const c = XM.cast.find(x => x.id === 'sophie'), r = c.rag, g = r.mesh.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name)), cnt = {};
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0.15 || y > 0.4) continue; const x = P.getX(i); const key = (x > 0 ? 'L' : 'R') + ' ' + names[si.getX(i)] + (sw.getX(i) > 0.9 ? '' : '~'); cnt[key] = (cnt[key] || 0) + 1; }
  const d = r.defs.find(d => d.name === 'lLegL'); return JSON.stringify(cnt) + ' shinL a ' + d.a.toArray().map(v => v.toFixed(2)) + ' b ' + d.b.toArray().map(v => v.toFixed(2)) + ' h ' + r.height; }));
