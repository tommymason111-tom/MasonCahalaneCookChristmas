await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const JOBS = (process.env.JOBS || 'joan:choc:0.45:R,lisa:sip:0.25:R,sophie:cheers:0.25:R,sophie:scroll:0.45:R,paul:tinker:0.45:L,paul:tinker:0.45:R,joan:leaflets:0.45:L,paul:deals:0.45:R').split(',');
for (const job of JOBS) { const [id, kind, at, sd] = job.split(':');
  for (const [nm, ang] of [['a', 0.5], ['b', -1.0]]) {
    const out = await ev(([id, kind, at, sd, ang]) => { const T = XM.THREE, p = XM.room.gardenStart, L = XM.game.life; for (const c of XM.cast) { c.habit && L.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); }
      const c = XM.cast.find(x => x.id === id), yaw = 0; c.rag.placeAt(p.x + 2, p.z, yaw); c.faceYaw = yaw; for (let i = 0; i < 20; i++) XM.sim(1 / 30);
      L.habits.start(c, kind); const N = Math.round(c.habit.dur * +at * 30); for (let i = 0; i < N; i++) XM.sim(1 / 30);
      const h = c.rag.grip('lArm' + sd, new T.Vector3()), a = yaw + ang, d = 0.42, P = XM.player;
      const cx = h.x + Math.sin(a) * d, cz = h.z + Math.cos(a) * d; P.rig.position.set(cx, 0, cz); P.rig.updateMatrixWorld(true);
      const e = new T.Vector3(); XM.camera.getWorldPosition(e); P.rig.position.x += cx - e.x; P.rig.position.z += cz - e.z; P.rig.updateMatrixWorld(true); XM.camera.getWorldPosition(e);
      P.flatYaw = Math.atan2(-(h.x - e.x), -(h.z - e.z)); P.flatPitch = Math.atan2(h.y - e.y, Math.hypot(h.x - e.x, h.z - e.z));
      XM.camera.fov = 22; XM.camera.updateProjectionMatrix(); const hp = c.rag.handPose["lArm" + sd], F = c.habit && c.habit.fit; const G = c.habit && c.habit.prop && c.habit.prop.userData.npcGrip; console.log("curl", hp.curl.toFixed(2), hp.mid.toFixed(2), G && G.curl, G && G.mid, JSON.stringify(c.habit && Object.keys(c.habit))); return F ? JSON.stringify(Object.values(F).map(f => f.contacts)) : 'nofit'; }, [id, kind, at, sd, ang]);
    await sim(0.02); await shot('hc_' + id + '_' + kind + sd + '_' + nm); console.log(job, nm, out); } }
