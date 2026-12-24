await sim(1);
console.log('P10', JSON.stringify(await ev(() => { const R = XM.room, ds = R.doors.filter(d => /garden room door|Grandad/.test(d.name)); const c = XM.cast[0];
  const o = { n: ds.length, info: ds.map(d => [d.name, d.constructor.name, +d.angle.toFixed(2), d.closed, d.openA, +(d.cx||0).toFixed(2), +(d.cz||0).toFixed(2), d.blk && d.blk.hard]) };
  c.rag.placeAt(-6.9, -13.7, 0); for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  o.after = ds.map(d => [d.name, +d.angle.toFixed(2), d.blk && d.blk.hard, +d.target.toFixed(2)]); o.root = [c.rag.root.x, c.rag.root.z]; o.cast = XM.cast.length; return o; })));
