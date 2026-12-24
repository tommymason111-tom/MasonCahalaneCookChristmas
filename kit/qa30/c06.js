for (const k of IND) { const z = Z[k], f = await FL(z.cx, z.cz);
  for (const [cn, x, zz] of [['a', z.x0, z.z0], ['b', z.x1, z.z0], ['c', z.x1, z.z1], ['d', z.x0, z.z1]]) for (const [v, dx, dy] of [[1, 0, 0], [2, 0.2, 0.15], [3, -0.2, -0.1]]) {
    const cx = z.cx + dx * (zz < z.cz ? 1 : -1), cz = z.cz + dx; await snap('c06', `${k}_${cn}${v}`, [cx, f + 1.7 + dy, cz], [x, f + 2.35, zz], { fov: 60, holes: true, label: `${k} ceiling corner ${cn} v${v}` }); } }
saveMan('c06');
