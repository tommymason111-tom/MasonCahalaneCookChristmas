await sim(1);
console.log(await ev(() => { const L = XM.game.life, out = []; const c = XM.cast.find(x => x.id === 'karen');
  for (let si = 0; si < L.seats.length; si += 3) { const s = L.seats[si]; for (const o of XM.cast) { o.active = false; o.unseat && o.unseat(); o.life = { k: 'none' }; }
    s.who = null; c.state = 'idle'; c.rag.setMode('anim', 0); c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.7, s.z + Math.cos(s.yaw) * 0.7, s.yaw); c.active = true; L.goSit(c);
    for (let i = 0; i < 400; i++) { L.tick(c, 1 / 30); XM.sim(1 / 30); if (c.seated && !c.glide) break; } c.active = false; for (let i = 0; i < 30; i++) XM.sim(1 / 30);
    const S = c.life.seat || s, info = c.seatHere(), pel = c.rag.parts.pelvis.body.position, f = Math.sin(S.yaw), g = Math.cos(S.yaw);
    const fwd = (pel.x - S.x) * f + (pel.z - S.z) * g;
    out.push('seat ' + si + ' h ' + S.h.toFixed(2) + ' front ' + (info.front || 0).toFixed(2) + ' shiftZ ' + c.rag.shiftZ.toFixed(3) + ' pelvis fwd of seat ' + fwd.toFixed(3) + ' root-seat ' + Math.hypot(c.rag.root.x - S.x, c.rag.root.z - S.z).toFixed(3) + ' seated ' + c.seated); }
  return out.join('\n'); }));
