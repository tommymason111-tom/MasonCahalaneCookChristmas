const IDS = (process.env.IDS || 'lisa,michael,sophie,jimmy,joan').split(','), D = +(process.env.D || 1.4), PITCH = +(process.env.PITCH || -0.05), WCOL = !!process.env.WCOL;
await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); });
if (WCOL) await ev((ONLY) => { const T = XM.THREE, pal = [0xff0000, 0x00c000, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xff8000, 0x8000ff, 0x808080, 0x804000, 0x000000];
  for (const c of XM.cast) { const m = c.rag.mesh; if (!m) continue; const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3), cc = new T.Color();
    for (let i = 0; i < n; i++) { let r = 0, gg = 0, b = 0; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (!w) continue; cc.setHex(ONLY ? (si.getComponent(i, j) === +ONLY ? 0x0000ff : 0xffffff) : pal[si.getComponent(i, j) % pal.length]); r += cc.r * w; gg += cc.g * w; b += cc.b * w; } col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); m.material = new T.MeshBasicMaterial({ vertexColors: true }); } }, process.env.ONLY || '');
for (const id of IDS) {
  const ok = await ev(([id, D, PITCH]) => { const p = XM.room.gardenStart || XM.room.start; let found = false; for (const c of XM.cast) { c.active = false; if (c.id === id) found = true; c.rag.placeAt(c.id === id ? p.x + D : 40 + Math.random() * 5, c.id === id ? p.z : 40, 0); c.faceYaw = -Math.PI / 2; } XM.player.rig.position.set(p.x, 0, p.z); XM.player.rig.rotation.y = 0; XM.player.flatYaw = -Math.PI / 2; XM.player.flatPitch = PITCH; return found; }, [id, D, PITCH]);
  if (!ok) { console.log('no', id); continue; }
  await sim(1.5);
  if (process.env.AIM) await ev(([id, D, A]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), e = new T.Vector3(); XM.camera.getWorldPosition(e); XM.player.flatPitch = Math.atan2(c.rag.height * A - e.y, D); }, [id, D, +process.env.AIM]);
  await sim(0.3); await shot(id + '_front');
  await ev((id) => { XM.cast.find(x => x.id === id).faceYaw = 0; }, id); await sim(1.2); await shot(id + '_side');
  await ev((id) => { XM.cast.find(x => x.id === id).faceYaw = Math.PI / 2; }, id); await sim(1.2); await shot(id + '_back');
  await ev(([id, D]) => { const p = XM.room.gardenStart || XM.room.start, c = XM.cast.find(x => x.id === id); c.rag.placeAt(p.x + D + 0.7, p.z + 2.4, 0); c.goTo(p.x + D + 0.7, p.z - 2.6, 0.9); }, [id, D]);
  let k = 0; for (const t of [1.2, 0.27, 0.27, 0.27]) { await sim(t); await shot(id + '_walk' + (k++)); }
  await ev(([id, D]) => { const p = XM.room.gardenStart || XM.room.start, c = XM.cast.find(x => x.id === id); c.rag.placeAt(p.x + D + 4.5, p.z, 0); c.goTo(p.x + D - 0.3, p.z, 0.9); }, [id, D]);
  for (const t of [1.6, 0.3, 0.3]) { await sim(t); await shot(id + '_walk' + (k++)); }
}
