const IDS = (process.env.IDS || 'lisa,michael,sophie,jimmy,joan').split(',');
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); XM.michaelSits && (XM.michaelSits.t = 1e9); });
for (const id of IDS) {
  // sit
  const info = await ev((id) => { const q = XM.room.quiz, h = q.host, seats = q.seats.filter(s => !(h && Math.hypot(s.x - h.x, s.z - h.z) < 0.2)); const s = seats[0];
    for (const c of XM.cast) { c.active = false; c.seated = false; if (c.id !== id) c.rag.placeAt(40 + Math.random() * 5, 40, 0); }
    const m = XM.cast.find(c => c.id === id); m.rag.placeAt(s.x + Math.sin(s.yaw) * 0.6, s.z + Math.cos(s.yaw) * 0.6, s.yaw); window.__seat = s; return [s.x, s.z, s.yaw]; }, id);
  for (let i = 0; i < 40; i++) { const done = await ev((id) => { const m = XM.cast.find(c => c.id === id), s = window.__seat; if (m.seated && !m.glide) return true; m.backTo(s.x, s.z, s.yaw, true); XM.sim(1 / 30); XM.sim(1 / 30); XM.sim(1 / 30); return false; }, id); if (done) break; }
  await ev((id) => { const s = window.__seat, P = XM.player, d = 1.7; P.rig.position.set(s.x + Math.sin(s.yaw) * d, 0, s.z + Math.cos(s.yaw) * d); P.rig.rotation.y = 0; P.flatYaw = s.yaw; P.flatPitch = -0.3; XM.cast.find(c => c.id === id).faceYaw = s.yaw; }, id);
  await sim(1.5); await shot(id + '_sit');
  console.log(await ev((id) => { const T = XM.THREE, m = XM.cast.find(c => c.id === id), r = m.rag, mesh = r.mesh, g = mesh.geometry, si = g.attributes.skinIndex, p = g.attributes.position, v = new T.Vector3();
    const out = []; const k = r.defs.findIndex(d => d.name === 'lLegL'), fb = r.footBone && r.footBone.lLegL;
    for (const want of [k, fb]) { let y0 = 1e9, y1 = -1e9, c = 0, xs = 0, zs = 0; for (let i = 0; i < p.count; i += 1) if (si.getX(i) === want) { v.fromBufferAttribute(p, i); mesh.applyBoneTransform(i, v); v.applyMatrix4(mesh.matrixWorld); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); xs += v.x; zs += v.z; c++; } out.push(want + ' n' + c + ' y ' + y0.toFixed(2) + '..' + y1.toFixed(2) + ' xz ' + (xs / c).toFixed(2) + ',' + (zs / c).toFixed(2)); }
    const b = r.parts.lLegL.body; out.push('shin body ' + [b.position.x, b.position.y, b.position.z].map(a => a.toFixed(2)) + ' bind a ' + r.parts.lLegL.def.a.toArray().map(a => a.toFixed(2)) + ' b ' + r.parts.lLegL.def.b.toArray().map(a => a.toFixed(2)) + ' scale ' + mesh.matrixWorld.elements[0].toFixed(2) + ' meshpos ' + mesh.position.toArray().map(a => a.toFixed(2)) + ' group ' + r.group.position.toArray().map(a => a.toFixed(2)));
    return out.join('\n'); }, id));

  await ev((id) => { const keep = new Set(); XM.cast.forEach(c => c.rag.group.traverse(o => keep.add(o))); XM.scene.traverse(o => { if (o.isMesh && !keep.has(o)) { o.userData.__v = o.visible; o.visible = false; } }); }, id);
  await sim(0.05); await shot(id + '_sitbare');
  await ev(() => { XM.scene.traverse(o => { if (o.isMesh && o.userData.__v !== undefined) { o.visible = o.userData.__v; delete o.userData.__v; } }); });
  await ev(() => { XM.player.flatYaw += 0.9; }); await ev((id) => { const s = window.__seat, P = XM.player, d = 1.6, a = s.yaw + 0.9; P.rig.position.set(s.x + Math.sin(a) * d, 0, s.z + Math.cos(a) * d); P.flatYaw = a; }, id); await sim(0.3); await shot(id + '_sit2');
  // knocked over
  await ev((id) => { const m = XM.cast.find(c => c.id === id); m.seated = false; const p = XM.room.gardenStart; m.rag.placeAt(p.x + 2.5, p.z, -Math.PI / 2); m.active = false; const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; P.flatPitch = -0.25; }, id);
  await sim(1);
  await ev((id) => { const m = XM.cast.find(c => c.id === id); m.knockOut('hit'); for (const pt of m.rag.list) pt.body.velocity.set(1.5, 3.5, 0.8); }, id);
  await sim(0.35); await shot(id + '_fly');
  await sim(2.2); await shot(id + '_down');
}
