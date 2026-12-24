for (const k of IND) { const z = Z[k], f = await FL(z.cx, z.cz);
  const pos = await ev(([x, zz]) => { const n = XM.room.nav, c = n.nearestFree(x, zz), cc = n.center(c); return [cc.x, cc.y]; }, [z.cx, z.cz]);
  for (const [dn, a] of [['+z', 0], ['+x', Math.PI / 2], ['-z', Math.PI], ['-x', -Math.PI / 2]]) for (const [v, h, o] of [[1, 0.22, 0], [2, 0.3, 0.12], [3, 0.5, -0.12]]) {
    const fx = Math.sin(a), fz = Math.cos(a); await snap('c11', `${k}_${dn}_${v}`, [pos[0] + o, f + h, pos[1] + o], [pos[0] + fx * 4, f + 0.12, pos[1] + fz * 4], { fov: 80, label: `${k} low ${dn} v${v}` }); } }
saveMan('c11');
