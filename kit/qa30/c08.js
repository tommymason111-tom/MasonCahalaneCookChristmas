const WIN = await ev(() => XM.room.anchors.windows.map(w => ({ name: w.name, c: [w.c.x, w.c.y, w.c.z], n: [w.n.x, w.n.y || 0, w.n.z], u: [w.u.x, w.u.y || 0, w.u.z], w: w.w, h: w.h, y0: w.y0, y1: w.y1 })));
console.log('WIN', JSON.stringify(WIN.map(w => [w.name, w.c.map(v => +v.toFixed(2)), w.n.map(v => +v.toFixed(2))])));
let wi = 0; for (const w of WIN) { wi++; const cy = (w.y0 + w.y1) / 2;
  for (const [sd, s, dist] of [['in', -1, 1.4], ['out', 1, 2.6]]) for (const [v, lat, dy] of [[1, 0, 0], [2, 0.35, 0.1], [3, -0.35, -0.12]]) {
    const cx = w.c[0] + w.n[0] * s * dist + w.u[0] * lat, cz = w.c[2] + w.n[2] * s * dist + w.u[2] * lat; const f = await FL(cx, cz);
    await snap('c08', `w${wi}_${sd}${v}`, [cx, Math.max(f + 1.5, cy) + dy, cz], [w.c[0], cy, w.c[2]], { fov: 65, holes: sd === 'in', label: `${w.name} ${sd} v${v}` }); } }
saveMan('c08');
