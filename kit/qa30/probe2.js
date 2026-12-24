console.log('PROBE2', JSON.stringify(await ev(() => { const R = XM.room, A = R.anchors || {}, r2 = v => Math.round(v * 100) / 100, T = XM.THREE;
 const sm = (v) => Array.isArray(v) ? v.slice(0, 3).map(x => typeof x === 'object' ? Object.fromEntries(Object.entries(x).slice(0, 8).map(([k, y]) => [k, typeof y === 'number' ? r2(y) : (y && y.isVector3 ? [r2(y.x), r2(y.y), r2(y.z)] : typeof y)])) : x) : (v && typeof v === 'object' ? Object.keys(v) : v);
 const an = {}; for (const [k, v] of Object.entries(A)) an[k] = [Array.isArray(v) ? v.length : '-', sm(v)];
 const doors = R.doors.map(d => { const b = new T.Box3(); const m = d.mesh || d.group || d.pivot || d.obj; if (m) b.setFromObject(m); return [d.name || d.constructor.name, d.constructor.name, b.isEmpty() ? null : [r2(b.min.x), r2(b.min.y), r2(b.min.z), r2(b.max.x), r2(b.max.y), r2(b.max.z)], Object.keys(d).slice(0, 14).join(',')]; });
 return { an, nd: doors.length, doors, seat0: R.seats[0], spawns0: R.spawns.slice(0, 3), fixed: (R.fixedSpawns || []).slice(0, 2), stash: R.stash }; })));
console.log('RAY', JSON.stringify(await ev(() => { const T = XM.THREE, rc = new T.Raycaster(); const out = [];
 for (const [n, o, d] of [['dinUp', [-6.4, 1.6, -11.8], [0, 1, 0]], ['dinUp2', [-6.4, 1.6, -11.8], [0.5, 0.6, 0]], ['loungeWinTop', [-2.9, 1.6, -3.5], [0, 0.2, 1]], ['loungeWin', [-2.9, 1.6, -3.5], [0, 0.05, 1]]]) {
  rc.set(new T.Vector3(...o), new T.Vector3(...d).normalize()); rc.far = 30;
  const h = rc.intersectObjects(XM.scene.children, true).slice(0, 5).map(i => { const m = Array.isArray(i.object.material) ? i.object.material[0] : i.object.material; return [i.object.type, i.object.name || '', +i.distance.toFixed(2), i.object.visible, m && m.type, m && m.transparent, m && m.opacity, m && m.side, m && m.visible, i.object.layers.mask, i.object.userData.auditSite || '']; });
  out.push([n, h]); } return out; })));
