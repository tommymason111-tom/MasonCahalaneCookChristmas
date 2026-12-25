await sim(1.5);
await ev(() => { for (const id of ['touch', 'hud']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } XM.player.flatGrip && (XM.player.flatGrip.visible = false); XM.michaelSits && (XM.michaelSits.t = 1e9); });
const W = (id) => `XM.cast.find(c => c.id === '${id}')`;
const stage = (ids, offs, camD = 2.2) => ev(([ids, offs, camD]) => { const p = XM.room.gardenStart, L = XM.game.life;
  for (const c of XM.cast) { c.habit && L.habits.stop(c); c.seated = false; c.glide = null; c.life = { k: 'none' }; c.faceYaw = null; const i = ids.indexOf(c.id);
    if (i < 0) { c.active = false; c.rag.placeAt(p.x + 30 + Math.random() * 4, p.z + 20, 0); } else { c.active = true; c.nextMove = 99; c.rag.placeAt(p.x + camD + offs[i][0], p.z + offs[i][1], offs[i][2]); c.faceYaw = offs[i][2]; } }
  const P = XM.player; P.rig.position.set(p.x, 0, p.z + 0.6); P.flatYaw = -Math.PI / 2 + 0.25; P.flatPitch = -0.15; }, [ids, offs, camD]);
// hug
await stage(['lisa', 'karen'], [[0, -0.9, 0], [0.3, 0.8, Math.PI]]); await sim(1.0);
console.log('hug', await ev(() => XM.game.life.goHug(XM.cast.find(c => c.id === 'lisa'))));
for (let i = 0; i < 40; i++) { await sim(0.25); const h = await ev(() => { const c = XM.cast.find(c => c.id === 'lisa'); return c.habit && c.habit.kind === 'hug' ? (c.t - c.habit.t0) : -1; }); if (h > 1.4) break; }
await shot('p_hug');
// Tommy helps Nan
await stage(['joan', 'tommy'], [[0, 0, -Math.PI / 2], [0.5, 1.6, Math.PI]]); await sim(1.0);
console.log('helpNan', await ev(() => XM.game.life.goHelpNan(XM.cast.find(c => c.id === 'tommy'))));
for (let i = 0; i < 40; i++) { await sim(0.25); const h = await ev(() => { const c = XM.cast.find(c => c.id === 'tommy'); return c.habit && c.habit.kind === 'helpNan' ? (c.t - c.habit.t0) : -1; }); if (h > 2.5) break; }
await shot('p_helpNan');
// Michael: a near fall (stood), and walking
await stage(['michael'], [[0, 0, -Math.PI / 2 + 0.6]], 1.8); await sim(1.5);
await ev(() => { const c = XM.cast.find(c => c.id === 'michael'); c.active = false; c.gait.nfT = 0; });
await sim(0.45); await shot('p_nearfall1'); await sim(0.4); await shot('p_nearfall2');
await ev(() => { const c = XM.cast.find(c => c.id === 'michael'), p = XM.room.gardenStart; c.rag.placeAt(p.x + 2.4, p.z + 2.5, Math.PI); c.goTo(p.x + 2.4, p.z - 3, 0.9); });
await sim(1.2); await ev(() => { XM.cast.find(c => c.id === 'michael').gait.nfT = 0; }); await sim(0.5); await shot('p_nearfall_walk');
// his stick left stood somewhere
await stage(['michael'], [[0, 0, -Math.PI / 2 + 0.6]], 1.8); await sim(1.0);
console.log('park', await ev(() => XM.cast.find(c => c.id === 'michael').stick.park()));
await ev(() => { const c = XM.cast.find(c => c.id === 'michael'), p = XM.room.gardenStart; c.goTo(p.x + 1.4, p.z - 1.2, 0.8); }); await sim(2.5); await shot('p_stickparked');
// Nan sits down with a sigh
const sat = await ev(() => { const L = XM.game.life, n = XM.cast.find(c => c.id === 'joan'); for (const c of XM.cast) { c.active = c === n; c.habit && L.habits.stop(c); } n.seated = false; n.life = { k: 'none' }; const s = L.seats[0]; n.rag.placeAt(s.x + Math.sin(s.yaw) * 0.8, s.z + Math.cos(s.yaw) * 0.8, s.yaw); s.who = null; L.goSit(n); const S = n.life.seat; const P = XM.player, d = 1.7; P.rig.position.set(S.x + Math.sin(S.yaw) * d, 0, S.z + Math.cos(S.yaw) * d); P.flatYaw = S.yaw; P.flatPitch = -0.3; return [S.x, S.z]; });
for (let i = 0; i < 40; i++) { await sim(0.25); const h = await ev(() => { const c = XM.cast.find(c => c.id === 'joan'); return c.habit && c.habit.kind === 'sigh' ? (c.t - c.habit.t0) : -1; }); if (h > 0.8) break; }
await shot('p_nansigh');
