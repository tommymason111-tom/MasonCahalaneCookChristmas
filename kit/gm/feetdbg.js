await sim(1);
await ev(() => { for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'lisa,sophie,joan').split(',');
for (const id of IDS) {
  const out = await ev((id) => { const T = XM.THREE, p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id); if (c.seated && c.unseat) c.unseat(); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); for (let i = 0; i < 60; i++) XM.sim(1 / 30); c.state = 'idle'; c.goTo(p.x + 2, p.z - 6, 0.9); for (let i = 0; i < 35; i++) XM.sim(1 / 30);
    const r = c.rag, m = r.mesh; r.group.updateMatrixWorld(true); const g = m.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index.array, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
    const bs = (i) => { let s = ''; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0.01) s += names[si.getComponent(i, j)] + ':' + w.toFixed(2) + ' '; } return s; };
    const fv = (i) => { const v = new T.Vector3().fromBufferAttribute(pos, i); return v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3); };
    const n0 = r.shoeSeamTris + ' seams, verts ' + pos.count; const A = new T.Vector3(), B = new T.Vector3(), a2 = new T.Vector3(), b2 = new T.Vector3(), E = [];
    for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; if (a > b) continue; A.fromBufferAttribute(pos, a); B.fromBufferAttribute(pos, b); if (A.y > 0.3 && B.y > 0.3) continue; const L0 = A.distanceTo(B); if (L0 < 0.002) continue;
      m.getVertexPosition(a, a2); m.getVertexPosition(b, b2); const k = a2.distanceTo(b2) / L0; if (k > 2) E.push([k, a, b]); }
    E.sort((x, y) => y[0] - x[0]);
    const hist = {}; for (const [k, a, b] of E) { const key = bs(a).split(':')[0] + ' / ' + bs(b).split(':')[0]; hist[key] = (hist[key] || 0) + 1; }
    return id + ' n>3x ' + E.length + '\n  ' + JSON.stringify(hist) + '\n' + E.slice(0, 8).map(([k, a, b]) => '  ' + k.toFixed(1) + 'x  [' + fv(a) + '] ' + bs(a) + ' -- [' + fv(b) + '] ' + bs(b)).join('\n')
      + '\n' + E.slice(0, 3).map(([k, a, b]) => { const t = []; for (let f = 0; f < idx.length; f += 3) { const tv = [idx[f], idx[f + 1], idx[f + 2]]; if (tv.includes(a) && tv.includes(b)) t.push('tri ' + f / 3 + ': ' + tv.map(v => v + '{' + bs(v) + '}').join(' ')); } return '  edge ' + a + '-' + b + ' n0 ' + n0 + ': ' + t.join(' || '); }).join('\n') + '\n  skirt ' + r.skirt + ' rigidFeet ' + r.rigidFeet + ' footAxes ' + JSON.stringify(Object.keys(r.footAxes || {})); }, id);
  console.log('DBG', out);
}
