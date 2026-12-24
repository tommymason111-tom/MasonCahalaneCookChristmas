const IND = ['lounge', 'hall', 'dining', 'kitchen', 'bed', 'ensuite', 'bed2', 'bath', 'study', 'utility', 'gardenroom'];
const DOORWAYS = await ev(async () => { const P = await import('/js/levels/tewkes_plan.js'), S = XM.room.scale, out = [];
  const D = { ...P.D, gardenroomDeck: { ax: 'z', c: P.XDK, a0: -15.5, a1: -14.4 }, grandadsGate: { ax: 'x', c: -15.75, a0: -3.93, a1: -2.13 }, sideGate: { ax: 'x', c: P.GATEZ, a0: P.E + 0.13, a1: P.MSHED.x0 }, frontPath: { ax: 'x', c: P.ZPAVE, a0: -0.6, a1: 0.6 } };
  for (const [k, d] of Object.entries(D)) { const m = (d.a0 + d.a1) / 2 * S, e = d.c * S; out.push({ a: k, b: '', ax: d.ax === 'x' ? 'z' : 'x', e, m, w: (d.a1 - d.a0) * S, sa: 1, x: d.ax === 'x' ? m : e, z: d.ax === 'x' ? e : m }); }
  return out; });
const inner = async (k) => ev(([k]) => { const R = XM.room, q = R.zones[k], n = R.nav, c0 = n.center(n.nearestFree((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2)), f = R.floorAt(c0.x, c0.y) || 0, T = XM.THREE;
  if (!window.__tg) { window.__tg = []; XM.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.visible && !(o.material && (o.material.transparent || Array.isArray(o.material)))) __tg.push(o); }); }
  const rc = new T.Raycaster(); rc.camera = XM.camera; const hit = (dx, dz) => { let best = 9; for (const y of [2.28, 2.2]) { rc.set(new T.Vector3(c0.x, f + y, c0.y), new T.Vector3(dx, 0, dz)); rc.far = 9; const h = rc.intersectObjects(__tg, false)[0]; if (h && h.distance < best) best = h.distance; } return best; };
  return { x0: c0.x - hit(-1, 0), x1: c0.x + hit(1, 0), z0: c0.y - hit(0, -1), z1: c0.y + hit(0, 1), f, cx: c0.x, cz: c0.y }; }, [k]);
for (const k of IND) { const z = await inner(k), f = z.f, i = 0.1; console.log('INNER', k, JSON.stringify(z));
  const walls = [['x0', [z.x0 + i, z.z0 + 0.15], [z.x0 + i, z.z1 - 0.15]], ['x1', [z.x1 - i, z.z1 - 0.15], [z.x1 - i, z.z0 + 0.15]], ['z0', [z.x1 - 0.15, z.z0 + i], [z.x0 + 0.15, z.z0 + i]], ['z1', [z.x0 + 0.15, z.z1 - i], [z.x1 - 0.15, z.z1 - i]]];
  for (const [wn, a, b] of walls) for (const h of [0.22, 1.4, 2.15]) await snap('c04', `${k}_${wn}_${h}`, [a[0], f + h, a[1]], [b[0], f + h, b[1]], { fov: 75, holes: true, label: `${k} wall ${wn} h${h}` }); }
