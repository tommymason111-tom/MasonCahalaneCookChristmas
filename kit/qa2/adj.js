for (let k = 0; k < 150; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).some(c => c.id === 'sophie' && c.rag.modelLoaded) && XM.allIn); if (ok) break; }
console.log(await ev(() => { const r = XM.cast.find(q => q.id === 'sophie').rag, g = r.mesh.geometry, P = g.attributes.position, I = g.index.array, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, N = r.rig.spec.names;
  const find = (x, y, z) => { const o = []; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < 6e-4 && Math.abs(P.getY(i) - y) < 6e-4 && Math.abs(P.getZ(i) - z) < 6e-4) o.push(i); return o; };
  const A = find(0.112, 0.478, -0.085), B = find(0.11, 0.471, -0.085), out = [JSON.stringify({ A, B, hsi: r.hemSeamInfo, n: P.count, idx: I.length, lod: r.qlod && r.qlod.levels.map(l => l.kind), same: g === r.qlod.base })];
  const w = (i) => [0, 1, 2, 3].map(j => N[SI.getComponent(i, j)] + ':' + SW.getComponent(i, j).toFixed(2)).join(' ');
  for (const a of A) out.push('A ' + a + ' ' + w(a)); for (const b of B) out.push('B ' + b + ' ' + w(b));
  for (let f = 0; f < I.length; f += 3) { const t = [I[f], I[f + 1], I[f + 2]]; if (t.some(v => A.includes(v)) && t.some(v => B.includes(v))) out.push('T ' + t.join(',')); }
  return out.join('\n'); }));
