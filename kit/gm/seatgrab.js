await sim(1);
console.log(await ev(() => { const L = XM.game.life, c = XM.cast.find(x => x.id === 'karen'), out = []; for (const o of XM.cast) { o.active = false; o.life = { k: 'none' }; }
  const seats = L.seats.slice(0, 40).filter((s, i) => i % 3 === 0);
  for (const s of seats) { s.who = null; c.unseat(); c.state = 'idle'; c.rag.setMode('anim', 0); c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.8, s.z + Math.cos(s.yaw) * 0.8, s.yaw); c.active = true; c.life = { k: 'none' }; L.goSit(c);
    let i = 0; for (; i < 400 && !c.seated; i++) { L.tick(c, 1 / 30); XM.sim(1 / 30); } if (!c.seated) { out.push('h' + s.h.toFixed(2) + ' no sit'); c.life.seat && (c.life.seat.who = null); continue; }
    for (let k = 0; k < 20; k++) XM.sim(1 / 30); c.grabbed(); for (const p of c.rag.list) p.body.velocity.set(0, 2.5, 0); for (let k = 0; k < 20; k++) XM.sim(1 / 30);
    const pel = c.rag.parts.pelvis.body.position.y, hd = c.rag.parts.head.body.position.y; out.push('h' + s.h.toFixed(2) + ' seated ' + c.seated + ' pelvisY ' + pel.toFixed(2) + ' headY ' + hd.toFixed(2));
    c.released(); for (let k = 0; k < 150; k++) XM.sim(1 / 30); }
  return out.join('\n'); }));
