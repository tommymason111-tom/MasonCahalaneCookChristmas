await sim(1);
console.log('P7', JSON.stringify(await ev(() => { const R = XM.room, n = R.nav;
  const near = (x, z, r) => ({ col: R.colliders.filter(c => c.max.x > x - r && c.min.x < x + r && c.max.z > z - r && c.min.z < z + r).map(c => [c.min.toArray().map(v => +v.toFixed(2)), c.max.toArray().map(v => +v.toFixed(2))]),
    blk: R.blockers.filter(b => b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r).map(b => [b.x0, b.z0, b.x1, b.z1, b.y1, b.soft ? 's' : '', b.hard ? 'h' : ''].map(v => typeof v === 'number' ? +v.toFixed(2) : v)) });
  const p = n.path(R.start.x, R.start.z - 0.3, -6.35, -15.85); return { near: near(-6.24, -13.85, 0.6), path: p && p.map(v => [+v.x.toFixed(2), +v.y.toFixed(2)]) }; })));
