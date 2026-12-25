const K = require('./wl_kit.js'), fs = require('fs');
module.exports = async (o) => { const { log } = o, S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; const pg = await K.open(o, 'sandybay');
  const r = await pg.evaluate(async () => { if (window.__hi) await window.__hi; const T = XM.THREE, V = (x, y, z) => new T.Vector3(x, y, z), out = [];
    const ds = XM.room.doors.filter(d => /oven/i.test(d.name) && !/cupboard|drawer/i.test(d.name)); const d = ds.sort((a, b) => b.group.getWorldPosition(V()).y - a.group.getWorldPosition(V()).y)[0];
    d.group.traverse(q => { if (q.isMesh) out.push('mesh ' + (q.name || '-') + ' tris ' + (q.geometry.index ? q.geometry.index.count : q.geometry.attributes.position.count) / 3); });
    const b0 = d.group.getWorldPosition(V()), from = V(2.3, 2.5, -1.4), ray = new T.Ray(from, V(b0.x, b0.y + 0.12, -1.4).sub(from).normalize()); out.push('tap front ' + XM.room.doorTap(ray, 3)); for (let i = 0; i < 45; i++) XM.sim(1 / 30); out.push('open ' + d.isOpen + ' t ' + d.t);
    const h = d.handle(), up = new T.Ray(V(h.x, h.y + 0.8, h.z), V(0, -1, 0)); out.push('tap at the note from above ' + XM.room.doorTap(up, 3)); for (let i = 0; i < 60; i++) XM.sim(1 / 30); out.push('open ' + d.isOpen + ' t ' + d.t);
    const m = V(2.3, 2.5, -1.63), hh = d.handle(), ry = new T.Ray(m, hh.clone().sub(m).normalize()); out.push('tap on the note, shut ' + XM.room.doorTap(ry, 3) + ' open? ' + d.isOpen + ' target ' + d.target);
    return out; }); for (const l of r) log(l); };
