await sim(1);
console.log(await ev(() => { const L = XM.game.life, out = [], fa = XM.room.floorAt || (() => 0); for (const o of XM.cast) { o.active = false; o.life = { k: 'none' }; }
  const seats = L.seats.slice(); const cast = XM.cast.slice(); const pairs = [];
  // seat each person on a different seat, several rounds
  for (let round = 0; round < Math.ceil(seats.length / cast.length); round++) {
    for (const c of cast) { c.unseat && c.unseat(); c.life = { k: 'none' }; c.state = 'idle'; c.rag.setMode('anim', 0); }
    const used = [];
    cast.forEach((c, i) => { const s = seats[round * cast.length + i]; if (!s) return; s.who = null; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.7, s.z + Math.cos(s.yaw) * 0.7, s.yaw); c.active = true; L.goSit(c); used.push([c, s]); });
    for (let i = 0; i < 400; i++) { for (const [c] of used) L.tick(c, 1 / 30); XM.sim(1 / 30); if (used.every(([c]) => c.seated && !c.glide)) break; }
    for (const [c] of used) c.active = false;
    let worst = new Map();
    for (let f = 0; f < 600; f++) { XM.sim(1 / 30); if (f % 10) continue;
      for (const [c, s] of used) { const s2 = c.life && c.life.seat || s; const pel = c.rag.parts.pelvis.body.position, top = fa(s2.x, s2.z) + s2.h; const dy = pel.y - top, dxz = Math.hypot(c.rag.root.x - s2.x, c.rag.root.z - s2.z);
        const w = worst.get(c) || { dy0: dy, dyMin: dy, dyMax: dy, dxz: 0, unsat: 0, s: s2 }; w.dyMin = Math.min(w.dyMin, dy); w.dyMax = Math.max(w.dyMax, dy); w.dxz = Math.max(w.dxz, dxz); if (!c.seated) w.unsat++; worst.set(c, w); } }
    for (const [c, w] of worst) out.push(c.id + ' seat h' + w.s.h.toFixed(2) + ' pelvis-seat ' + w.dyMin.toFixed(3) + '..' + w.dyMax.toFixed(3) + ' drift ' + w.dxz.toFixed(2) + (w.unsat ? ' UNSEATED x' + w.unsat : ''));
  }
  return out.join('\n'); }));
