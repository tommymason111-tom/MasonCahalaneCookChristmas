const K = require('./wl_kit.js');
module.exports = async (o) => { const { log } = o; const pg = await K.open(o, 'sandybay');
  log(JSON.stringify(await pg.evaluate(async () => { if (window.__hi) await window.__hi; const T = XM.THREE, d = XM.room.doors.find(q => /drinks fridge/.test(q.name)), b = new T.Box3().setFromObject(d.group); return { name: d.name, min: b.min.toArray(), max: b.max.toArray(), h: d.handle().toArray(), kids: d.group.children.map(c => c.geometry.index ? c.geometry.index.count / 3 : 0) }; }))); };
