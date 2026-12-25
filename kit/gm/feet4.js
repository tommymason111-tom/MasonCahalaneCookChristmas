await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; } XM.camera.fov = 32; XM.camera.updateProjectionMatrix(); });
await ev(() => { const T = XM.THREE, pal = [0xff0000, 0x00c000, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xff8000, 0x8000ff, 0x808080, 0x804000, 0x000000, 0xffffff];
  const c = XM.cast.find(x => x.id === 'sophie'), m = c.rag.mesh, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color(), names = c.rag.defs.map(d => d.name).concat((c.rag.extraBones || []).map(e => e.kind + ':' + e.name));
  const colOf = (b) => { const nm = names[b] || ''; return nm === 'foot:lLegL' ? 0xff0000 : nm === 'foot:lLegR' ? 0x0000ff : nm === 'lLegL' ? 0xff9999 : nm === 'lLegR' ? 0x9999ff : nm === 'uLegL' ? 0x00c000 : nm === 'uLegR' ? 0xc0ff00 : nm === 'pelvis' ? 0xffff00 : 0x808080; };
  for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(colOf(si.getComponent(i, j))); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); m.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); });
for (const view of ['side']) {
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
