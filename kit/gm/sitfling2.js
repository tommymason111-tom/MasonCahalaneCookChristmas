const IDS = (process.env.IDS || 'lisa,michael,sophie,jimmy,joan').split(',');
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); XM.michaelSits && (XM.michaelSits.t = 1e9); });
if (process.env.WCOL) await ev(() => { const T = XM.THREE, pal = [0xff0000, 0x00c000, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xff8000, 0x8000ff, 0x808080, 0x804000, 0x000000];
  for (const c of XM.cast) { const m = c.rag.mesh; if (!m) continue; const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color();
    for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(pal[si.getComponent(i, j) % pal.length]); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); m.material = new T.MeshBasicMaterial({ vertexColors: true }); } });
for (const id of IDS) {
  // sit
  const info = await ev((id) => { const q = XM.room.quiz, h = q.host, seats = q.seats.filter(s => !(h && Math.hypot(s.x - h.x, s.z - h.z) < 0.2)); const s = seats[0];
    for (const c of XM.cast) { c.active = false; c.seated = false; if (c.id !== id) c.rag.placeAt(40 + Math.random() * 5, 40, 0); }
    const m = XM.cast.find(c => c.id === id); m.rag.placeAt(s.x + Math.sin(s.yaw) * 0.6, s.z + Math.cos(s.yaw) * 0.6, s.yaw); window.__seat = s; return [s.x, s.z, s.yaw]; }, id);
  for (let i = 0; i < 40; i++) { const done = await ev((id) => { const m = XM.cast.find(c => c.id === id), s = window.__seat; if (m.seated && !m.glide) return true; m.backTo(s.x, s.z, s.yaw, true); XM.sim(1 / 30); XM.sim(1 / 30); XM.sim(1 / 30); return false; }, id); if (done) break; }
  await ev((id) => { const s = window.__seat, P = XM.player, d = 1.7; P.rig.position.set(s.x + Math.sin(s.yaw) * d, 0, s.z + Math.cos(s.yaw) * d); P.rig.rotation.y = 0; P.flatYaw = s.yaw; P.flatPitch = -0.3; XM.cast.find(c => c.id === id).faceYaw = s.yaw; }, id);
  await sim(1.5); await shot(id + '_sit');
  await ev(() => { XM.player.flatYaw += 0.9; }); await ev((id) => { const s = window.__seat, P = XM.player, d = 1.6, a = s.yaw + 0.9; P.rig.position.set(s.x + Math.sin(a) * d, 0, s.z + Math.cos(a) * d); P.flatYaw = a; }, id); await sim(0.3); await shot(id + '_sit2');
  // knocked over
  await ev((id) => { const m = XM.cast.find(c => c.id === id); m.seated = false; const p = XM.room.gardenStart; m.rag.placeAt(p.x + 2.5, p.z, -Math.PI / 2); m.active = false; const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; P.flatPitch = -0.25; }, id);
  await sim(1);
  await ev((id) => { const m = XM.cast.find(c => c.id === id); m.knockOut('hit'); for (const pt of m.rag.list) pt.body.velocity.set(1.5, 3.5, 0.8); }, id);
  await sim(0.35); await shot(id + '_fly');
  await sim(2.2); await shot(id + '_down');
}
