await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; const o = c.personalityPose; c.personalityPose = (t) => { o(t); if (window.__HL && window.__HL[c.id]) c.headExtra = window.__HL[c.id]; }; } });
const ids = await ev(() => XM.cast.map(c => c.id));
for (const id of ids) for (const [nm, yaw, pitch] of [['L', 0.9, 0], ['R', -0.9, 0], ['N', 0, 0.45]]) {
  await ev(([id, yaw, pitch]) => { const p = XM.room.gardenStart; for (const c of XM.cast) { c.habit && XM.game.life.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); } const c = XM.cast.find(x => x.id === id); c.rag.placeAt(p.x + 0.85, p.z, -Math.PI / 2); c.faceYaw = -Math.PI / 2; window.__HL = { [id]: { yaw, pitch } };
    const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new XM.THREE.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(c.rag.height * 0.9 - e.y, 0.85); }, [id, yaw, pitch]);
  await sim(1.2); await shot('ht_' + id + '_' + nm); }
