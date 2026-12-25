await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } XM.camera.fov = 18; XM.camera.updateProjectionMatrix(); });
for (const [id, kind, at, ang] of [['sophie', 'scroll', 0.45, 0], ['sophie', 'scroll', 0.45, 1.2], ['lisa', 'sip', 0.25, 0], ['lisa', 'sip', 0.25, 1.2], ['karen', 'cheers', 0.25, 0.4], ['paul', 'tinker', 0.45, 0.4]]) {
  const ok = await ev(([id, kind, at, ang]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
    const c = XM.cast.find(x => x.id === id); if (!c) return false; const yaw = -Math.PI / 2 + ang; c.rag.placeAt(p.x + 1.0, p.z, yaw); c.faceYaw = yaw; for (let i = 0; i < 20; i++) XM.sim(1 / 30);
    L.habits.start(c, kind); const N = Math.round(c.habit.dur * at * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30);
    const hnd = c.rag.grip('lArmR', new T.Vector3()), P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new T.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(hnd.y - e.y, Math.hypot(hnd.x - e.x, hnd.z - e.z)); P.flatYaw = Math.atan2(-(hnd.x - e.x), -(hnd.z - e.z)); return true; }, [id, kind, at, ang]);
  if (!ok) continue; await sim(0.03); await shot('fg_' + id + kind + ang); }
