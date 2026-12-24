await sim(2);
for (const [k, z] of Object.entries(Z)) { if (k === 'road') continue; const f = await FL(z.cx, z.cz);
  for (const [dn, a] of [['+z', 0], ['+x', Math.PI / 2], ['-z', Math.PI], ['-x', -Math.PI / 2]]) { const fx = Math.sin(a), fz = Math.cos(a), hw = Math.min(z.x1 - z.x0, z.z1 - z.z0) / 2;
    for (const [v, o] of [[1, 0], [2, 0.004]]) await snap('c14', `${k}_${dn}_${v}`, [z.cx + o, f + 1.3 + o, z.cz], [z.cx + fx * hw * 0.9, f + 0.2, z.cz + fz * hw * 0.9], { fov: 75, label: `${k} ${dn} floor/wall grazing v${v}` }); } }
saveMan('c14');
