const spots = await ev(() => { const R = XM.room, n = R.nav, o = []; for (const [k, z] of Object.entries(R.zones)) { const cx = (z.x0 + z.x1) / 2, cz = (z.z0 + z.z1) / 2; const ps = [];
  for (const [dx, dz] of [[0, 0], [0.35, 0.25], [-0.3, -0.35]]) { let x = cx + dx, y = cz + dz; if (n) { const c = n.nearestFree(x, y), cc = n.center(c); x = cc.x; y = cc.y; } ps.push([x, y, R.floorAt(x, y) || 0, !!(R.indoors && R.indoors(x, y))]); }
  o.push([k, ps]); } return o; });
for (const [k, ps] of spots) { let i = 0; for (const [x, z, f, ind] of ps) { i++; for (const [dn, a] of [['N', Math.PI], ['E', Math.PI / 2], ['S', 0], ['W', -Math.PI / 2]]) {
  const e = f + 1.6; await snap('c01', `${k}_${i}${dn}`, [x, e, z], [x + Math.sin(a) * 5 * -1 * -1, e - 0.15, z + Math.cos(a) * 5 * -1], { holes: ind, label: `${k} p${i} ${dn}` }); } } }
saveMan('c01');
