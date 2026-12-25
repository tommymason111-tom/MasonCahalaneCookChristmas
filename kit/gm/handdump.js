await sim(0.5);
const out = await ev(() => { const res = {};
  for (const c of XM.cast) { const r = c.rag, m = r.mesh; if (!m) continue; const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, P = m.geometry.attributes.position, B = r.defs.length;
    for (const n of ['lArmR']) { const ax = r.handAxes[n]; if (!ax) continue; const pts = [], v = new XM.THREE.Vector3();
      for (let i = 0; i < si.count; i++) { const b = si.getX(i); const e = r.extraBones[b - B]; if (!e || e.name !== n || !(e.kind === 'hand' || e.kind === 'fingers' || e.kind === 'middle')) continue;
        v.fromBufferAttribute(P, i).sub(ax.knuckle); pts.push([+v.dot(ax.along).toFixed(4), +v.dot(ax.width).toFixed(4), +v.dot(ax.palm).toFixed(4), e.kind[0] + (e.seg || 0)]); }
      res[c.id + n] = pts; } }
  return res; });
require('fs').writeFileSync(process.env.OUTJ, JSON.stringify(out)); console.log(Object.entries(out).map(([k, v]) => k + ':' + v.length).join(' '));
