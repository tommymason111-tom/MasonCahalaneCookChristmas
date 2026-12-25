await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; } XM.camera.fov = 45; XM.camera.updateProjectionMatrix(); });
const place = (id, yaw, d = 1.6, ah = 0.6) => ev(([id, yaw, d, ah]) => { const p = XM.room.gardenStart; for (const c of XM.cast) { c.habit && XM.game.life.habits.stop(c); if (c.id !== id) c.rag.placeAt(p.x + 30, p.z + 20, 0); } const c = XM.cast.find(x => x.id === id); c.rag.placeAt(p.x + d, p.z, yaw); c.faceYaw = yaw; const P = XM.player; P.rig.position.set(p.x, 0, p.z); P.flatYaw = -Math.PI / 2; const e = new XM.THREE.Vector3(); XM.camera.getWorldPosition(e); P.flatPitch = Math.atan2(c.rag.height * ah - e.y, d); }, [id, yaw, d, ah]);
// sip + cheers
for (const [id, kind, at] of [['lisa', 'sip', 0.46], ['sophie', 'cheers', 0.42], ['sophie', 'cheers', 0.7]]) { await place(id, -Math.PI / 2 + 0.6, 1.1, 0.85); await sim(0.6); await ev(([id, kind]) => XM.game.life.habits.start(XM.cast.find(c => c.id === id), kind), [id, kind]); await sim(await ev(([id]) => XM.cast.find(c => c.id === id).habit.dur, [id]) * at); await shot('r_' + id + kind + at); }
// get up: front and back
for (const [id, vy] of [['karen', -1], ['jimmy', 1], ['joan', -1]]) { await place(id, -Math.PI / 2 + 0.9, 2.2, 0.35); await sim(0.5);
  await ev(([id, vy]) => { const c = XM.cast.find(x => x.id === id); c.knockOut('hit'); for (const p of c.rag.list) p.body.velocity.set(0, 2, vy * 2.5); }, [id, vy]);
  await sim(2.4); const land = await ev(([id]) => XM.cast.find(x => x.id === id).landed, [id]); for (let k = 0; k < 4; k++) { await shot('r_up_' + id + k); await sim(0.5); } console.log(id, land); }
// grab while seated
const g = await ev(() => { const L = XM.game.life, c = XM.cast.find(x => x.id === 'paul'); const s = L.seats[0]; s.who = null; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.8, s.z + Math.cos(s.yaw) * 0.8, s.yaw); c.active = true; L.goSit(c); for (let i = 0; i < 300 && !c.seated; i++) { L.tick(c, 1 / 30); XM.sim(1 / 30); } const was = c.seated; c.grabbed(); for (let i = 0; i < 20; i++) XM.sim(1 / 30); return 'was ' + was + ' now ' + c.seated + ' seatwho ' + (s.who && s.who.id) + ' life ' + c.life.k; });
console.log('grab', g);
