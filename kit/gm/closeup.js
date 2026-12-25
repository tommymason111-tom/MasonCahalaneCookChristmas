await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); });
const JOBS = (process.env.JOBS || 'karen:clap,karen:wave,charli:wave,charli:stretch').split(',');
for (const job of JOBS) { const [id, kind] = job.split(':');
  for (const [nm, ang] of [['f', 0], ['q', 0.8]]) {
    await ev(([id, kind, ang]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); c.active = false; c.life = { k: 'none' }; if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
      const c = XM.cast.find(x => x.id === id), yaw = -Math.PI / 2 + ang; c.rag.placeAt(p.x + 1.3, p.z, yaw); c.faceYaw = yaw;
      for (let i = 0; i < 20; i++) XM.sim(1 / 30); if (kind !== 'idle') L.habits.start(c, kind); const N = kind === 'idle' ? 5 : Math.round(c.habit.dur * 0.45 * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30);
      const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new T.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(c.rag.height * 0.75 - e.y, 1.3); XM.camera.fov = 50; XM.camera.updateProjectionMatrix(); }, [id, kind, ang]);
    await sim(0.03); await shot('cu_' + id + '_' + kind + '_' + nm); } }
