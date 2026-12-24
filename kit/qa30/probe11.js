await sim(1);
console.log('P11', JSON.stringify(await ev(() => { const R = XM.room, ds = R.doors.filter(d => /garden room door/.test(d.name)); const c = XM.cast.find(q => q.id === 'paul');
  if (c.seated && c.standUp) c.standUp(); c.life = { k: 'follow', until: 1e9 }; c.habit = null; c.nextMove = 1e9;
  c.rag.placeAt(-6.6, -12.0, 0); for (let i = 0; i < 10; i++) XM.sim(1 / 30);
  c.goTo(-6.35, -15.85, 0.9); const log = [];
  for (let t = 0; t < 30; t += 1) { for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.nextMove = 1e9; log.push([t, +c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2), c.state, ds.map(d => +d.angle.toFixed(2)).join('/'), c.path ? c.path.length : (c.route ? c.route.length : '-'), c.life && c.life.k]); }
  return log; })));
