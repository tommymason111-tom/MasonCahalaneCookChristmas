await sim(1);
console.log('P13', JSON.stringify(await ev(() => { const R = XM.room, c = XM.cast.find(q => q.id === 'jimmy'), res = {};
  const run = (from, to) => { if (c.seated && c.standUp) c.standUp(); c.life = { k: 'follow', until: 1e9 }; c.habit = null; c.nextMove = 1e9;
    c.rag.placeAt(from[0], from[1], 0); for (let i = 0; i < 10; i++) XM.sim(1 / 30);
    const p = R.nav.path(from[0], from[1], to[0], to[1]); c.goTo(to[0], to[1], 0.9); const log = [];
    for (let t = 0; t < 25; t += 1) { for (let i = 0; i < 30; i++) XM.sim(1 / 30); c.nextMove = 1e9; log.push([+c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2), c.state]); }
    const blk = R.blockers.filter(b => Math.abs((b.x0 + b.x1) / 2 - c.rag.root.x) < 1 && Math.abs((b.z0 + b.z1) / 2 - c.rag.root.z) < 1).map(b => [b.x0, b.z0, b.x1, b.z1, b.y1, b.soft ? 's' : '', b.hard ? 'h' : ''].map(v => typeof v === 'number' ? +v.toFixed(2) : v));
    return { path: p && p.map(v => [+v.x.toFixed(2), +v.y.toFixed(2)]), log, blk }; };
  res.toLounge = run([-6.4, -11.6], [-3.05, -3.85]); res.toUtil = run([-6.4, -11.6], [-6.35, -8.35]); return res; })));
