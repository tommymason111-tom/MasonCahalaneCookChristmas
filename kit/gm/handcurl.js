await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } });
const IDS = (process.env.IDS || 'paul,joan,lisa').split(','), CURLS = (process.env.CURLS || '0.3,0.9').split(',').map(Number), SD = process.env.SD || 'L';
for (const id of IDS) for (const cu of CURLS) {
  await ev(([id, cu, sd]) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0);
    const c = XM.cast.find(x => x.id === id), r = c.rag; r.placeAt(p.x + 2, p.z, 0); c.faceYaw = 0;
    for (let i = 0; i < 15; i++) { const hp = r.handPose['lArm' + sd]; hp.curl = cu; hp.mid = cu; hp.heldF = r.frameNo; XM.sim(1 / 30); } }, [id, cu, SD]);
  for (const [nm, ang, up] of [['a', 1.2, 0.05], ['b', 2.6, -0.1]]) {
    await ev(([id, sd, ang, up]) => { const T = XM.THREE, c = XM.cast.find(x => x.id === id), h = c.rag.grip('lArm' + sd, new T.Vector3());
      const cam = window.__cuCam || (window.__cuCam = new T.PerspectiveCamera(30, 1, 0.01, 60)); const d = 0.3, a = ang * (sd === 'L' ? 1 : -1);
      cam.position.set(h.x + Math.sin(a) * d, h.y + up, h.z + Math.cos(a) * d); cam.lookAt(h); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); XM.renderer.render(XM.scene, cam); }, [id, SD, ang, up]);
    await shot('hcurl_' + id + '_' + cu + '_' + nm); } }
