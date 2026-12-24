// REALCAR(): walks up to one of the park's own cars, yanks its door open and hands it over, ready to get into. (Where stealing's only a stand-in, one of the family's marked as stolen, as before)
window.REALCAR = async (skip = 0) => { const X = XM, d = X.dream, S = d.steal, D = X.driving, P = X.room.park, p = X.player, w = (ms) => new Promise(r => setTimeout(r, ms)); if (!S || !S.fetch || !P || !P.cars) { const c = D.cars[2]; c.stolen = true; return c; }
  const near = P.cars.filter(e => !e.taken).map(e => [Math.hypot(e.x, e.z - 15), e]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let n = 0;
  for (const e of near.slice(0, 40)) { const lx = -1.62, x = e.x + lx * e.c, z = e.z - lx * e.s; await P.near(x, z, 30); if (P.clear(x, z) < 0.35 || n++ < skip) continue;
    p.rig.position.x += x - p.head.x; p.rig.position.z += z - p.head.z; p.rig.updateMatrixWorld(true); for (let i = 0; i < 8; i++) { X.sim(1 / 30); await w(0); } p.flatYaw = Math.atan2(-(e.x - p.head.x), -(e.z - p.head.z)) - p.rig.rotation.y;
    for (let i = 0; i < 300 && !(S.near && S.near.spare); i++) { X.sim(1 / 30); await w(20); } if (!S.near || !S.near.spare) continue; const T = S.near; S.real(T, c => S.yank(c, 1.2)); for (let i = 0; i < 25; i++) { X.sim(1 / 30); await w(0); } const c = T.car; if (!c || c.locked) continue; c.stolen = true; return c; }
  throw new Error('REALCAR: none would open'); };
