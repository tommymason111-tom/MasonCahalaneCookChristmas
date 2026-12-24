const IND = ['lounge', 'hall', 'dining', 'kitchen', 'bed', 'ensuite', 'bed2', 'bath', 'study', 'utility', 'gardenroom'];
const DOORWAYS = await ev(async () => { const P = await import('/js/levels/tewkes_plan.js'), S = XM.room.scale, out = [];
  const D = { ...P.D, gardenroomDeck: { ax: 'z', c: P.XDK, a0: -15.5, a1: -14.4 }, grandadsGate: { ax: 'x', c: -15.75, a0: -3.93, a1: -2.13 }, sideGate: { ax: 'x', c: P.GATEZ, a0: P.E + 0.13, a1: P.MSHED.x0 }, frontPath: { ax: 'x', c: P.ZPAVE, a0: -0.6, a1: 0.6 } };
  for (const [k, d] of Object.entries(D)) { const m = (d.a0 + d.a1) / 2 * S, e = d.c * S; out.push({ a: k, b: '', ax: d.ax === 'x' ? 'z' : 'x', e, m, w: (d.a1 - d.a0) * S, sa: 1, x: d.ax === 'x' ? m : e, z: d.ax === 'x' ? e : m }); }
  return out; });
for (const k of IND) { const z = Z[k], f = await FL(z.cx, z.cz);
  const pos = await ev(([x, zz]) => { const n = XM.room.nav, c = n.nearestFree(x, zz), cc = n.center(c); return [cc.x, cc.y]; }, [z.cx, z.cz]);
  for (const [dn, a] of [['+z', 0], ['+x', Math.PI / 2], ['-z', Math.PI], ['-x', -Math.PI / 2]]) for (const [v, h, o] of [[1, 0.22, 0], [2, 0.3, 0.12], [3, 0.5, -0.12]]) {
    const fx = Math.sin(a), fz = Math.cos(a); await snap('c11', `${k}_${dn}_${v}`, [pos[0] + o, f + h, pos[1] + o], [pos[0] + fx * 4, f + 0.12, pos[1] + fz * 4], { fov: 80, label: `${k} low ${dn} v${v}` }); } }
saveMan('c11');
