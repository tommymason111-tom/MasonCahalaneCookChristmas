await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } XM.camera.fov = 16; XM.camera.updateProjectionMatrix(); });
const W = process.env.WHO || 'charli', AT = +(process.env.AT || 0.12);
for (const [nm, ang] of [['f', 0], ['q', 0.8], ['s', 1.57]]) {
  await ev(([W, ang, AT]) => { const p = XM.room.gardenStart, c = XM.cast.find(x => x.id === W); for (const o of XM.cast) if (o !== c) o.rag.placeAt(p.x + 30, p.z + 20, 0); c.rag.placeAt(p.x + 1.8, p.z, -Math.PI / 2 + ang); c.faceYaw = -Math.PI / 2 + ang; const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new XM.THREE.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(c.rag.height * AT - e.y, 1.8); }, [W, ang, AT]);
  await sim(1.2); await shot('cf_' + W + nm); }
