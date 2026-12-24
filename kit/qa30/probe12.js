await sim(1);
console.log('P12', JSON.stringify(await ev(() => { const R = XM.room, c = XM.cast.find(q => q.id === 'lisa'), out = [];
  const trySit = (i) => { const s = R.seats[i]; for (const o of XM.cast) if (o.life && o.life.seat === s) o.life = { k: 'none' };
    if (c.seated && c.standUp) c.standUp(); const a = [c.state, !!c.glide, !!c.seated];
    for (let j = 0; j < 90; j++) XM.sim(1 / 30);
    c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.75, s.z + Math.cos(s.yaw) * 0.75, s.yaw); c.life = { k: 'none' }; c.habit = null; c.nextMove = 1e9; for (let j = 0; j < 40; j++) XM.sim(1 / 30);
    const b = [c.state, !!c.glide, !!c.seated, c.backTries || 0];
    s.who = c; c.life = { k: 'sit', seat: s, go: 0, sat: false, until: 1e9 }; c.nextMove = 1e9;
    const tr = []; for (let j = 0; j < 8; j++) { for (let q = 0; q < 8; q++) XM.sim(1 / 30); tr.push([c.state, !!c.glide, !!c.seated, +Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z).toFixed(2)]); }
    return { i, a, b, tr }; };
  out.push(trySit(0)); out.push(trySit(8)); out.push(trySit(14)); return out; })));
