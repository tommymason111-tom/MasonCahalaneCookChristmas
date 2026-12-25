await sim(1);
const out = await ev(() => { const c = XM.cast.find(x => x.id === "lisa"), r = c.rag, L = 1; if (r._sdHist) return JSON.stringify(r._sdHist); if (!L) return 'none'; const g = r.mesh.geometry, si = g.attributes.skinIndex, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  const H = { foot: new Array(10).fill(0), other: new Array(10).fill(0) }; for (let i = 0; i < Math.min(L.length, si.count); i++) { if (!L[i]) continue; const nm = names[si.getComponent(i, 0)] || ''; H[nm.startsWith('foot') ? 'foot' : 'other'][Math.min(9, L[i] * 10 | 0)]++; } return JSON.stringify(H); });
console.log('DBG', out);
