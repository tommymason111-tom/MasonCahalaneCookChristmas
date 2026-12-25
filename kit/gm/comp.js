await sim(0.1);
console.log('COMP', await ev(() => XM.cast.map(c => { const r = c.rag, g = r.mesh.geometry, pos = g.attributes.position, idx = g.index.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = pos.count, names = r.defs.map(d => d.name).concat(r.extraBones.map(e => e.kind + ':' + e.name));
  const key = new Map(), w = new Int32Array(n); for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 2e4) + ',' + Math.round(pos.getY(i) * 2e4) + ',' + Math.round(pos.getZ(i) * 2e4); let q = key.get(k); if (q === undefined) { q = i; key.set(k, q); } w[i] = q; }
  const P = Int32Array.from({ length: n }, (_, i) => i), f = (a) => { while (P[a] !== a) { P[a] = P[P[a]]; a = P[a]; } return a; };
  const used = new Uint8Array(n); for (let t = 0; t < idx.length; t += 3) { const a = f(w[idx[t]]), b = f(w[idx[t + 1]]), cc = f(w[idx[t + 2]]); used[w[idx[t]]] = used[w[idx[t + 1]]] = used[w[idx[t + 2]]] = 1; P[a] = cc; P[b] = cc; }
  const comp = new Map(); for (let i = 0; i < n; i++) { if (!used[i] || w[i] !== i) continue; const rt = f(i); const o = comp.get(rt) || { n: 0, maxY: -1, bone: {} }; o.n++; o.maxY = Math.max(o.maxY, pos.getY(i)); const b = names[si.getX(i)]; o.bone[b] = (o.bone[b] || 0) + 1; comp.set(rt, o); }
  const small = [...comp.values()].filter(o => o.n < 60 && o.maxY < 0.4); const big = [...comp.values()].filter(o => o.n >= 60).length;
  return c.id + ' comps ' + comp.size + ' big ' + big + ' smallLow ' + small.length + ' e.g. ' + small.slice(0, 4).map(o => o.n + '@' + o.maxY.toFixed(2) + JSON.stringify(o.bone)).join(' '); }).join('\n')));
