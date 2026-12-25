await sim(1);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; c.habitT = 1e9; } XM.camera.fov = 50; XM.camera.updateProjectionMatrix(); });
const cam = (x, z, yaw, pitch) => ev(([x, z, yaw, pitch]) => { const P = XM.player; P.rig.position.set(x, 0, z); P.flatYaw = yaw; P.flatPitch = pitch; }, [x, z, yaw, pitch]);
const away = (ids) => ev((ids) => { const p = XM.room.gardenStart; for (const c of XM.cast) if (!ids.includes(c.id)) c.rag.placeAt(p.x + 40, p.z + 30, 0); }, ids);
// 3. a conversation: Lisa, Karen and Charli chatting
await away(['lisa', 'karen', 'charli']);
await ev(() => { const p = XM.room.gardenStart, L = XM.game.life; const ids = ['lisa', 'karen', 'charli'], cs = ids.map(i => XM.cast.find(x => x.id === i)); const grp = { id: 1, members: cs };
  cs.forEach((c, i) => { const a = i * 2.1; c.rag.placeAt(p.x + 3 + Math.cos(a) * 0.6, p.z + Math.sin(a) * 0.6, 0); c.life = { k: 'chat', grp, until: 1e9 }; c.active = true; c.nextMove = 1e9; c.habitT = 1e9; }); });
await ev(() => { const L = XM.game.life; const cs = ['lisa', 'karen', 'charli'].map(i => XM.cast.find(x => x.id === i)); for (const c of cs) { c.idleTick = (dt) => L.tick(c, dt); } });
await sim(1.5);
for (let k = 0; k < 6; k++) { await ev((k) => { const cs = ['lisa', 'karen', 'charli'].map(i => XM.cast.find(x => x.id === i)); cs[k % 3].say(['Mum, honestly.', 'I said that!', 'Coaster. COASTER.', 'Where\'s Teddy?', 'Lisbon in March!', 'Not today, Lisa.'][k], 3); }, k); await sim(0.7); await shot('chat' + k); }
console.log(await ev(() => ['lisa','karen','charli'].map(i => { const c = XM.cast.find(x => x.id === i); return i + ' fy ' + (c.faceYaw == null ? '-' : c.faceYaw.toFixed(2)) + ' yaw ' + c.rag.yaw.toFixed(2) + ' st ' + c.state + ' act ' + c.active + ' life ' + c.life.k + ' pos ' + c.rag.root.x.toFixed(2) + ',' + c.rag.root.z.toFixed(2); }).join('\n')));
/* flies past: a sprout thrown past Michael
await away(['michael']);
await ev(() => { const p = XM.room.gardenStart, c = XM.cast.find(x => x.id === 'michael'); c.rag.placeAt(p.x + 2.5, p.z, -Math.PI / 2); c.faceYaw = -Math.PI / 2; });
await sim(1);
await ev(() => { const p = XM.room.gardenStart, it = XM.game.items.spawn('sprout', new XM.THREE.Vector3(p.x + 2.5, 1.6, p.z + 1.5)); if (it) { it.vel.set(0, 0.5, -7); it.resting = false; } window.__it = it; });
for (let k = 0; k < 5; k++) { await sim(0.12); await shot('flinch' + k); }
console.log(await ev(() => XM.cast.map(c => c.id + ':' + (c.lookAt ? 'look' : '-') + (c.habit ? '/' + c.habit.kind : '')).join(' ')));
*/