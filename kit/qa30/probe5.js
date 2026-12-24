await sim(1);
console.log('P5', JSON.stringify(await ev(() => { const R = XM.room, n = R.nav, out = {};
  out.start = [R.start.x, R.start.z]; out.navShut = R.navShut;
  for (const [k, z] of Object.entries(R.zones)) { const c = n.nearestFree((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2), cc = n.center(c);
    const p = n.path(R.start.x, R.start.z - 0.3, cc.x, cc.y); out[k] = [+cc.x.toFixed(2), +cc.y.toFixed(2), p ? p.length : null, n.free[n.cellAt ? n.cellAt(cc.x, cc.y) : 0]]; }
  const cols = R.colliders.filter(c => c.max.x > -8.3 && c.min.x < -7.7 && c.max.z > -4.3 && c.min.z < -3.6).map(c => [c.min.toArray().map(v => +v.toFixed(2)), c.max.toArray().map(v => +v.toFixed(2)), c.name || c.kind || '']);
  out.studyCols = cols;
  out.ensCols = R.colliders.filter(c => c.max.x > -1.3 && c.min.x < -0.7 && c.max.z > -9.95 && c.min.z < -9.2).map(c => [c.min.toArray().map(v => +v.toFixed(2)), c.max.toArray().map(v => +v.toFixed(2))]);
  out.hallCols = R.colliders.filter(c => c.max.x > -1.3 && c.min.x < -0.5 && c.max.z > -0.6 && c.min.z < 0.2).map(c => [c.min.toArray().map(v => +v.toFixed(2)), c.max.toArray().map(v => +v.toFixed(2))]);
  out.navKeys = Object.getOwnPropertyNames(Object.getPrototypeOf(n));
  return out; })));
