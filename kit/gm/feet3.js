await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; } XM.camera.fov = 32; XM.camera.updateProjectionMatrix(); });
for (const view of ['side', 'front']) {
  await ev(() => { const p = XM.room.gardenStart, c = XM.cast.find(x => x.id === 'sophie'); for (const o of XM.cast) if (o !== c) o.rag.placeAt(p.x + 30, p.z + 20, 0); c.rag.placeAt(p.x + 2, p.z + 3, Math.PI); c.goTo(p.x + 2, p.z - 7, 0.9); });
  await sim(1.3);
  for (let k = 0; k < 8; k++) {
    await ev((view) => { const T = XM.THREE, c = XM.cast.find(x => x.id === 'sophie'), r = c.rag, v = r.moveVel, sp = Math.hypot(v.x, v.z) || 1, dx = v.x / sp, dz = v.z / sp;
      const cx = view === 'side' ? r.root.x - dz * 1.7 : r.root.x + dx * 2.0, cz = view === 'side' ? r.root.z + dx * 1.7 : r.root.z + dz * 2.0;
      XM.camera.parent && XM.camera.parent.updateMatrixWorld(true);
      const P = XM.player; P.rig.position.set(cx, 0, cz); P.rig.rotation.y = 0; P.rig.updateMatrixWorld(true);
      const e = new T.Vector3(); XM.camera.getWorldPosition(e); const tx = r.root.x - e.x, tz = r.root.z - e.z;
      P.flatYaw = Math.atan2(-tx, -tz); P.flatPitch = Math.atan2(0.45 - e.y, Math.hypot(tx, tz)); }, view);
    await sim(0.02); await shot('f3_' + view + k); await sim(0.09); } }
