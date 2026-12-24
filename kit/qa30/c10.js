const HB = { x0: -8.38, x1: 4.95, z0: -17.44, z1: 0 }, cx = (HB.x0 + HB.x1) / 2, cz = (HB.z0 + HB.z1) / 2;
for (const [n, x, z] of [['NE', HB.x1 + 4, HB.z1 + 4], ['NW', HB.x0 - 4, HB.z1 + 4], ['SE', HB.x1 + 4, HB.z0 - 4], ['SW', HB.x0 - 4, HB.z0 - 4], ['over', cx, cz + 3]]) for (const [v, h] of [[1, 9], [2, 11], [3, 14]]) await snap('c10', `drone_${n}${v}`, [x, h, z], [cx, 2.5, cz], { fov: 60, label: `roof drone ${n} h${h}` });
const EV = await ev(() => XM.room.anchors.eaves.map(e => ({ a: [e.a.x, e.a.y, e.a.z], b: [e.b.x, e.b.y, e.b.z], o: e.out ? [e.out.x, 0, e.out.z] : [0, 0, 1] })));
let i = 0; for (const e of EV) { i++; const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, (e.a[2] + e.b[2]) / 2];
  for (const [v, d, t] of [[1, 2.2, 0], [2, 2.6, 0.25], [3, 1.8, -0.25]]) { const px = m[0] + e.o[0] * d + (e.b[0] - e.a[0]) * t, pz = m[2] + e.o[2] * d + (e.b[2] - e.a[2]) * t; const f = await FL(px, pz);
    await snap('c10', `eave${i}_${v}`, [px, f + 1.6, pz], [m[0] + (e.b[0] - e.a[0]) * t, m[1], m[2] + (e.b[2] - e.a[2]) * t], { fov: 70, label: `gutter ${i} v${v}` }); } }
saveMan('c10');
