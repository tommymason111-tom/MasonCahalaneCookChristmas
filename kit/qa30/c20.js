const B = await ev(() => XM.room.bounds);
const views = [['road-east-end', [12, 1.6, 11], [30, 1.4, 11]], ['road-west-end', [-12, 1.6, 11], [-30, 1.4, 11]], ['road-east-high', [10, 8, 11], [30, 0, 11]], ['road-west-high', [-10, 8, 11], [-30, 0, 11]],
  ['opposite-houses', [0, 1.6, 9.5], [0, 2, 22]], ['opposite-high', [0, 10, 8], [0, 0, 26]], ['back-over-fence', [3, 2.6, -17.2], [3, 1, -30]], ['back-high', [0, 12, -12], [0, 0, -30]],
  ['east-neighbour', [9.0, 1.8, -8], [20, 1.2, -8]], ['west-neighbour', [-8.2, 1.8, 3], [-20, 1.2, 3]], ['sky-up', [0, 1.6, 8], [0, 30, 0]], ['corner-world', [B.x1 - 1, 2, B.z1 - 1], [B.x1 + 20, 0, B.z1 + 20]],
  ['corner-world2', [B.x0 + 1, 2, B.z0 + 1], [B.x0 - 20, 0, B.z0 - 20]], ['corner-world3', [B.x0 + 1, 2, B.z1 - 1], [B.x0 - 20, 0, B.z1 + 20]], ['corner-world4', [B.x1 - 1, 2, B.z0 + 1], [B.x1 + 20, 0, B.z0 - 20]]];
for (const [n, c, l] of views) for (const [v, d] of [[1, 0], [2, 0.3], [3, -0.3]]) await snap('c20', `${n}_${v}`, [c[0] + d, c[1], c[2] + d], l, { fov: 75, label: n + ' v' + v, holes: !/sky-up/.test(n) });
saveMan('c20');
