await sim(3);
const r = await ev(() => { const T = XM.THREE, R = XM.room, rc = new T.Raycaster(); rc.camera = XM.camera; const res = [], skipNames = /door|drawer|cupboard|wardrobe/i;
  const targets = []; XM.scene.traverse(o => { if (o.isMesh && o.visible && !o.isSkinnedMesh && !(o.material && o.material.transparent && o.material.opacity < 0.5)) targets.push(o); });
  for (const e of R.loose) { const m = e.mesh; if (!m || !m.parent) continue; m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m); if (b.isEmpty()) continue;
    const self = new Set(); m.traverse(o => self.add(o)); const c = b.getCenter(new T.Vector3()); let worst = null;
    // cast at centre and 4 inner points of the footprint
    const pts = [[c.x, c.z]], sx = (b.max.x - b.min.x) * 0.3, sz = (b.max.z - b.min.z) * 0.3; pts.push([c.x + sx, c.z + sz], [c.x - sx, c.z - sz], [c.x + sx, c.z - sz], [c.x - sx, c.z + sz]);
    let minGap = 9, hitAbove = 0;
    for (const [x, z] of pts) { rc.set(new T.Vector3(x, b.min.y + 0.03, z), new T.Vector3(0, -1, 0)); rc.far = 3; const h = rc.intersectObjects(targets, false).find(i => !self.has(i.object)); if (h) minGap = Math.min(minGap, h.point.y - b.min.y < 0 ? b.min.y - h.point.y : b.min.y - h.point.y); }
    // anything solid just above the bottom inside the footprint (sunk)?
    rc.set(new T.Vector3(c.x, b.min.y + Math.min(0.15, (b.max.y - b.min.y) * 0.5), c.z), new T.Vector3(0, -1, 0)); rc.far = Math.min(0.15, (b.max.y - b.min.y) * 0.5) - 0.012; const s2 = rc.intersectObjects(targets, false).find(i => !self.has(i.object));
    const sunk = s2 ? +(s2.point.y - b.min.y).toFixed(3) : 0;
    if (minGap > 0.015 || sunk > 0.012) res.push([e.name, +c.x.toFixed(2), +b.min.y.toFixed(2), +c.z.toFixed(2), 'gap', +minGap.toFixed(3), 'sunk', sunk, s2 ? (s2.object.name || s2.object.userData.auditSite || '') : '']); }
  return { n: R.loose.length, bad: res }; });
console.log('C12 loose', r.n, 'bad', r.bad.length); for (const b of r.bad) console.log('C12', JSON.stringify(b));
