await sim(0.5);
console.log(await ev(() => { const T = XM.THREE, out = []; for (const id of ['karen', 'charli']) { const c = XM.cast.find(x => x.id === id), r = c.rag, m = r.mesh, g = m.geometry, si = g.attributes.skinIndex, P = g.attributes.position;
  const names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name)); const cnt = {};
  for (let i = 0; i < P.count; i++) { const b = names[si.getX(i)]; if (b !== 'chest' && b !== 'pelvis' && b !== 'head') continue; const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i);
    if (x > 0.2 || z > 0.16) { const k = b + (x > 0.2 ? ' x>.2' : '') + (z > 0.16 ? ' z>.16' : ''); (cnt[k] = cnt[k] || []).push([P.getX(i), y, z].map(v => v.toFixed(2)).join(',')); } }
  out.push(id + ' ' + Object.entries(cnt).map(([k, v]) => k + ' n' + v.length + ' e.g. ' + v.slice(0, 4).join(' ')).join('\n  ')); } return out.join('\n'); }));
