await sim(8);
const seats = await ev(() => XM.room.seats.map((s, i) => [i, s.x, s.z, s.yaw, s.h ?? s.y]));
const ids = await ev(() => XM.cast.map(c => c.id));
let k = 0;
for (const [i, sx, sz, syaw, sh] of seats) { const id = ids[k++ % ids.length];
  const r = await ev(([i, id]) => { const R = XM.room, s = R.seats[i], c = XM.cast.find(q => q.id === id); if (!c || c.down) return { skip: 1 };
    for (const o of XM.cast) if (o.life && o.life.seat === s) { o.life = { k: 'none' }; }
    if (c.seated && c.standUp) c.standUp(); for (let j = 0; j < 30; j++) XM.sim(1 / 30);
    c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.75, s.z + Math.cos(s.yaw) * 0.75, s.yaw); c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; for (let j = 0; j < 40; j++) XM.sim(1 / 30); const st0 = c.state; s.who = c; c.habit = null; c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; c.nextMove = 1e9;
    let t = 0; c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.4, s.z + Math.cos(s.yaw) * 0.4, s.yaw); c.state = 'idle'; c.path = null; c.target = null; c.glide = null; c.seated = false; c.backTries = 0; c.backTo(s.x, s.z, s.yaw, true); c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; while (t < 6 && !(c.life && c.life.sat)) { for (let j = 0; j < 15; j++) XM.sim(1 / 30); t += 0.5; c.nextMove = 1e9; }
    for (let j = 0; j < 45; j++) XM.sim(1 / 30);
    const pel = c.rag.parts.pelvis.body.position, T = XM.THREE, b = new T.Box3().setFromObject(c.rag.mesh);
    const f = R.floorAt(s.x, s.z) || 0;
    const rt = c.rag.root; return { st0, rootOff: +Math.hypot(rt.x - s.x, rt.z - s.z).toFixed(2), sat: !!(c.life && c.life.sat), seated: !!c.seated, t, pelvisOff: [+(pel.x - s.x).toFixed(2), +(pel.y - f - s.h).toFixed(2), +(pel.z - s.z).toFixed(2)], meshMinY: +(b.min.y - f).toFixed(2), yawErr: +Math.atan2(Math.sin(c.rag.yaw - s.yaw), Math.cos(c.rag.yaw - s.yaw)).toFixed(2) }; }, [i, id]);
  console.log('C24', i, id, sx.toFixed(2), sz.toFixed(2), 'h' + sh, JSON.stringify(r));
  const f = await FL(sx, sz), fx = Math.sin(syaw), fz = Math.cos(syaw);
  for (const [v, a, d] of [[1, 0, 1.6], [2, 0.7, 1.5], [3, -0.9, 1.4]]) { const ax = Math.sin(syaw + a), az = Math.cos(syaw + a); const dd = await ev(([x, y, z, ax, az, d]) => { const T = XM.THREE, rc = new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(ax, 0, az), 0.3, d); if (!window.__rcl) { window.__rcl = []; XM.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position) window.__rcl.push(o); }); } let h = null; try { h = rc.intersectObjects(window.__rcl, false).find(q => q.object.visible && !(q.object.material && q.object.material.transparent)); } catch (e) {} return h ? Math.max(0.5, h.distance - 0.12) : d; }, [sx, f + 1.1, sz, ax, az, d]);
    await snap('c24', `s${i}_${v}`, [sx + ax * dd, f + 1.1, sz + az * dd], [sx, f + sh + 0.15, sz], { fov: 60, label: `seat${i} ${id} v${v}`, px: sx + ax * 3, pz: sz + az * 3 }); } }
saveMan('c24');
