console.log('DOORWAYS', JSON.stringify(DOORWAYS.map(d => [d.a, d.b, +d.x.toFixed(2), +d.z.toFixed(2), +d.w.toFixed(2)])));
let di = 0; for (const d of DOORWAYS) { di++; const nx = d.ax === 'x' ? 1 : 0, nz = d.ax === 'x' ? 0 : 1;
  for (const s of [1, -1]) { const side = (s * d.sa) > 0 ? d.a : d.b; const f = await FL(d.x - nx * s * 0.6, d.z - nz * s * 0.6);
    for (const [v, lat] of [[1, 0], [2, 0.15], [3, -0.15]]) { const lx = nz * lat, lz = nx * lat;
      await snap('c05', `d${di}_${s > 0 ? 'A' : 'B'}${v}`, [d.x - nx * s * 0.7 + lx, f + 1.55, d.z - nz * s * 0.7 + lz], [d.x + lx, f, d.z + lz], { fov: 70, label: `${d.a}|${d.b} from ${side} v${v}` });
      await snap('c07', `d${di}_${s > 0 ? 'A' : 'B'}${v}`, [d.x - nx * s * 1.6 + lx, f + 1.6, d.z - nz * s * 1.6 + lz], [d.x + nx * s * 3 + lx, f + 1.35, d.z + nz * s * 3 + lz], { fov: 70, label: `${d.a}|${d.b} thru from ${side} v${v}` }); } } }
saveMan('c05');
