const K = require('./wl_kit.js');
module.exports = async (o) => { const { log } = o; const pg = await K.open(o, 'sandybay');
  const r = await pg.evaluate(async () => { if (window.__hi) await window.__hi; const T = XM.THREE, V = (x, y, z) => new T.Vector3(x, y, z), out = [];
    for (const c of XM.cast) { c.rag.group.visible = false; }
    const ds = XM.room.doors.filter(d => /oven/i.test(d.name) && !/cupboard|drawer/i.test(d.name)); const d = ds.sort((a, b) => b.group.getWorldPosition(V()).y - a.group.getWorldPosition(V()).y)[0];
    const box = () => { const b = new T.Box3(); d.group.updateMatrixWorld(true); d.group.traverse(q => { if (q.isMesh) { q.geometry.computeBoundingBox(); b.union(q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld)); } }); return b; };
    d.group.traverse(q => { if (q.isMesh) out.push('mesh ' + (q.name || '-') + ' ' + JSON.stringify(q.geometry.boundingBox || 0)); });
    const b0 = box(); out.push('t ' + d.t + ' target ' + d.target);
    for (let round = 0; round < 3; round++) { const before = XM.room.doors.map(q => q.target); const from = V(2.3, 2.5, -1.63), ray = new T.Ray(from, b0.getCenter(V()).sub(from).normalize()); out.push('tap front ' + XM.room.doorTap(ray, 3)); for (let i = 0; i < 60; i++) XM.sim(1 / 30);
      out.push('open? ' + d.isOpen + ' t ' + d.t + ' changed: ' + XM.room.doors.filter((q, i) => q.target !== before[i]).map(q => q.name + '@' + q.group.position.toArray().map(n => n.toFixed(2))).join(' | '));
      const b1 = box(), f2 = b1.getCenter(V()); f2.y += 1; const mid = XM.room.doors.map(q => q.target), ray2 = new T.Ray(f2, V(0, -1, 0)); out.push('hits from above: ' + XM.room.doors.map(q => [q.name, q.rayHit(ray2)]).filter(q => q[1] < 3).map(q => q.join(' ')).join(' | ')); out.push('tap above ' + XM.room.doorTap(ray2, 3) + ' target now ' + d.target);
      for (let i = 0; i < 90; i++) { XM.sim(1 / 30); if (i % 15 === 0) out.push('  t ' + d.t.toFixed(3) + ' tg ' + d.target); } out.push('changed: ' + XM.room.doors.filter((q, i) => q.target !== mid[i]).map(q => q.name).join(' | ')); const b2 = box(); out.push('max off ' + b2.max.distanceTo(b0.max).toFixed(3) + ' isOpen ' + d.isOpen); }
    return out; }); for (const l of r) log(l); };
