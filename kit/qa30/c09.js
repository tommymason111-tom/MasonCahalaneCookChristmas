const HB = { x0: -8.38, x1: 4.95, z0: -17.44, z1: 0 }, cx = (HB.x0 + HB.x1) / 2, cz = (HB.z0 + HB.z1) / 2;
const views = [['front', [cx, 0, 9]], ['front-l', [-4, 0, 7.5]], ['front-r', [5, 0, 7.5]], ['back', [cx, 0, -21]], ['back-garden', [3, 0, -16.8]], ['east', [9.2, 0, -6]], ['east-n', [9.2, 0, -13]], ['west', [-12, 0, -8]], ['west-n', [-12, 0, -15]],
  ['corner-NE', [11, 0, 4]], ['corner-NW', [-13, 0, 4]], ['corner-SE', [11, 0, -21]], ['corner-SW', [-13, 0, -21]]];
for (const [n, p] of views) for (const [v, h, dx] of [[1, 1.6, 0], [2, 3.2, 0.4], [3, 6, -0.4]]) { const f = await FL(p[0], p[2]); await snap('c09', `${n}_${v}`, [p[0] + dx, f + h, p[2]], [Math.max(HB.x0, Math.min(HB.x1, p[0])), 1.8, Math.max(HB.z0, Math.min(HB.z1, p[2]))], { fov: 75, label: `${n} h${h}` }); }
saveMan('c09');
