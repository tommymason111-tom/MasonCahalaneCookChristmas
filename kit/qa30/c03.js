const ind = await ev(() => Object.fromEntries(Object.entries(XM.room.zones).map(([k, z]) => [k, XM.room.indoors((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2)])));
for (const [k, z] of Object.entries(Z)) { const f = await FL(z.cx, z.cz); const w = Math.max(z.x1 - z.x0, z.z1 - z.z0); let i = 0;
  for (const [dx, dz] of [[0, 0], [0.2, 0.15], [-0.15, -0.2]]) { i++;
    if (ind[k]) await snap('c03', `${k}_${i}`, [z.cx + dx, f + 2.25, z.cz + dz], [z.cx + dx, f, z.cz + dz - 0.001], { fov: 110, label: `${k} under-ceiling top-down v${i}`, holes: true });
    else await snap('c03', `${k}_${i}`, [z.cx + dx * 4, f + w * 0.9 + 6, z.cz + dz * 4], [z.cx + dx * 4, f, z.cz + dz * 4 - 0.001], { fov: 70, label: `${k} drone top-down v${i}` }); } }
// whole site from high, three angles
for (const [n, c] of [['siteA', [0, 45, 2]], ['siteB', [2, 42, -2]], ['siteC', [-2, 48, 0]]]) await snap('c03', n, c, [c[0], 0, c[2] - 0.001], { fov: 70, label: n + ' whole plot', holes: true });
saveMan('c03');
