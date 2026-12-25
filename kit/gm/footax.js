await sim(0.2);
for (const id of ['lisa', 'sophie', 'joan', 'karen', 'charli']) console.log('AX', await ev((id) => { const c = XM.cast.find(x => x.id === id), r = c.rag, kH = r.height / 1.68, g = r.mesh.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, names = r.defs.map(d => d.name).concat((r.extraBones || []).map(e => e.kind + ':' + e.name));
  let s = id + ' h ' + r.height.toFixed(2) + ' skirt ' + r.skirt + ' '; for (const nm in (r.footAxes || {})) { const a = r.footAxes[nm], k = r.defs.findIndex(d => d.name === nm), b = r.defs[k].b; s += '\n  ' + nm + ' ankle ' + a.ankle.toArray().map(x => x.toFixed(3)) + ' sole ' + a.sole.toFixed(3) + ' heel ' + a.heel.toFixed(3) + ' toe ' + a.toe.toFixed(3) + ' leg.b ' + b.toArray().map(x => x.toFixed(3));
    const H = {}; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); if (Math.abs(x - a.ankle.x) > 0.07 * kH || y > a.ankle.y + 0.02 * kH || z < a.heel - 0.03 * kH || z > a.toe + 0.06 * kH) continue; const nmb = names[si.getComponent(i, 0)]; H[nmb] = (H[nmb] || 0) + 1; }
    s += '\n    box ' + JSON.stringify(H); }
  return s; }, id));
