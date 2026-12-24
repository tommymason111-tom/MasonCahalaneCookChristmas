await sim(2);
const r = await ev(() => { const T = XM.THREE, R = XM.room, rc = new T.Raycaster(); rc.camera = XM.camera; const n = R.nav, out = [];
  const targets = []; XM.scene.traverse(o => { if (o.isMesh && o.visible && !o.isSkinnedMesh && !(o.material && o.material.transparent && o.material.opacity < 0.5)) targets.push(o); });
  const items = new Set(); for (const e of R.loose) e.mesh && e.mesh.traverse(o => items.add(o));
  const L = []; (R.spawns || []).forEach((s, i) => L.push(['spawn' + i, s])); (R.fixedSpawns || []).forEach((s, i) => L.push(['fixed' + i, s])); if (R.startFood) [].concat(R.startFood).forEach((s, i) => L.push(['startFood' + i, s]));
  if (R.stash) { const st = Array.isArray(R.stash) ? R.stash : [R.stash]; st.forEach((s, i) => L.push(['stash' + i, s])); }
  for (const [k, s] of L) { const p = s.pos || s.p || s; const x = p.x, y = p.y ?? p.h ?? null, z = p.z; if (!Number.isFinite(x)) { out.push([k, 'nopos', JSON.stringify(Object.keys(s))]); continue; }
    rc.set(new T.Vector3(x, (y ?? 1) + 0.4, z), new T.Vector3(0, -1, 0)); rc.far = 3; const h = rc.intersectObjects(targets, false).find(i => !items.has(i.object));
    const c = n.nearestFree(x, z), cc = n.center(c), reach = Math.hypot(cc.x - x, cc.y - z), path = n.path(R.start.x, R.start.z - 0.4, cc.x, cc.y);
    out.push([k, +x.toFixed(2), y == null ? null : +y.toFixed(2), +z.toFixed(2), 'surf', h ? +h.point.y.toFixed(2) : null, h ? (h.object.name || '') : '', 'standDist', +reach.toFixed(2), 'path', !!path]); }
  return out; });
for (const l of r) console.log('C25', JSON.stringify(l));
// 26: dev teleports
const pl = await ev(() => { const R = XM.room, Z = R.zones, o = []; for (const [k, z] of Object.entries(Z)) o.push([k, z.spot ? z.spot.x : (z.x0 + z.x1) / 2, z.spot ? z.spot.z : (z.z0 + z.z1) / 2]); o.unshift(['start', R.start.x, R.start.z]); o.push(['gstart', R.gardenStart.x, R.gardenStart.z]); return o; });
for (const [k, x, z] of pl) { const r = await ev(([x, z]) => { const R = XM.room, p = XM.player; p.rig.position.x = x; p.rig.position.z = z; p.resetHandHistory && p.resetHandHistory(); p.flatYaw = 0;
    for (let i = 0; i < 20; i++) XM.sim(1 / 30); const h = p.head, f = R.floorAt(h.x, h.z) || 0; let inside = null;
    for (const c of R.colliders) if (h.x > c.min.x && h.x < c.max.x && h.z > c.min.z && h.z < c.max.z && c.max.y > f + 0.3 && c.min.y < f + 1.7) { inside = [+c.min.x.toFixed(2), +c.min.z.toFixed(2), +c.max.x.toFixed(2), +c.max.z.toFixed(2), +c.min.y.toFixed(2), +c.max.y.toFixed(2)]; break; }
    const blk = R.blockers.find(b => !b.soft && h.x > b.x0 && h.x < b.x1 && h.z > b.z0 && h.z < b.z1);
    const free = R.nav.free[R.nav.idx(h.x, h.z)] || 0; return { moved: +Math.hypot(h.x - x, h.z - z).toFixed(2), at: [+h.x.toFixed(2), +h.z.toFixed(2)], y: +p.rig.position.y.toFixed(2), floor: +f.toFixed(2), inside, blk: blk ? [blk.x0, blk.z0, blk.x1, blk.z1].map(v => +v.toFixed(2)) : null, free }; }, [x, z]);
  console.log('C26', k, JSON.stringify(r));
  for (const [v, a] of [[1, 0], [2, 2.1], [3, -2.1]]) { await ev(([a]) => { const p = XM.player; p.flatYaw = a; p.flatPitch = -0.15; XM.sim(1 / 30); XM.look.render(XM.scene, XM.camera); }, [a]); await shot(`/c26_${k}_${v}`); MAN.push({ check: 'c26', file: `c26_${k}_${v}.png`, label: `teleport ${k} view${v}` }); } }
saveMan('c26');
