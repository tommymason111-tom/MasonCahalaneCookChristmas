const IND = ['lounge', 'hall', 'dining', 'kitchen', 'bed', 'ensuite', 'bed2', 'bath', 'study', 'utility', 'gardenroom'];
const DOORWAYS = await ev(async () => { const P = await import('/js/levels/tewkes_plan.js'), S = XM.room.scale, out = [];
  const D = { ...P.D, gardenroomDeck: { ax: 'z', c: P.XDK, a0: -15.5, a1: -14.4 }, grandadsGate: { ax: 'x', c: -15.75, a0: -3.93, a1: -2.13 }, sideGate: { ax: 'x', c: P.GATEZ, a0: P.E + 0.13, a1: P.MSHED.x0 }, frontPath: { ax: 'x', c: P.ZPAVE, a0: -0.6, a1: 0.6 } };
  for (const [k, d] of Object.entries(D)) { const m = (d.a0 + d.a1) / 2 * S, e = d.c * S; out.push({ a: k, b: '', ax: d.ax === 'x' ? 'z' : 'x', e, m, w: (d.a1 - d.a0) * S, sa: 1, x: d.ax === 'x' ? m : e, z: d.ax === 'x' ? e : m }); }
  return out; });
for (const k of IND) { const z = Z[k], f = await FL(z.cx, z.cz);
  for (const [cn, x, zz] of [['a', z.x0, z.z0], ['b', z.x1, z.z0], ['c', z.x1, z.z1], ['d', z.x0, z.z1]]) for (const [v, dx, dy] of [[1, 0, 0], [2, 0.2, 0.15], [3, -0.2, -0.1]]) {
    const cx = z.cx + dx * (zz < z.cz ? 1 : -1), cz = z.cz + dx; await snap('c06', `${k}_${cn}${v}`, [cx, f + 1.7 + dy, cz], [x, f + 2.35, zz], { fov: 60, holes: true, label: `${k} ceiling corner ${cn} v${v}` }); } }
saveMan('c06');
