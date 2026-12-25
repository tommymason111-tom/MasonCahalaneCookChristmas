const K = require('./wl_kit.js');
module.exports = async (o) => { const { log } = o; const pg = await K.open(o, 'tewkes');
  const r = await pg.evaluate(async () => { if (window.__hi) await window.__hi; const T = XM.THREE, V = (x, y, z) => new T.Vector3(x, y, z), out = [];
    for (const d of XM.room.doors) { const n = d.group ? d.group.children.filter(c => c.isGroup && c.children.some(m => m.isMesh && m.material.alphaTest === 0.5 && m.material.polygonOffset)).length : 0; if (n) { const b = new T.Box3().setFromObject(d.group); out.push(d.name + ' ' + n + ' handle ' + (d.handle ? d.handle().toArray().map(q => q.toFixed(2)) : '-') + ' box ' + b.min.toArray().map(q => q.toFixed(2)) + ' > ' + b.max.toArray().map(q => q.toFixed(2)) + ' scale ' + d.group.getWorldScale(V()).toArray().map(q => q.toFixed(2))); } }
    return out; }); for (const l of r) log(l); };
