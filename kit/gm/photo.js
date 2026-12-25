await sim(4);
await ev(() => { const P = XM.player, s = XM.room.start; P.rig.position.set(s.x, 0, s.z); });
console.log('ok');
