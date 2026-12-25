// regression: run the mode a while; report the family's state, Michael's stick, grips, Fling ragdolls, Nan's hunger
const r = await ev(async () => {
  for (let i = 0; i < 900; i++) { if (XM.cast.length >= 8 && XM.cast.every(c => c.rag.mesh)) break; await new Promise(r => setTimeout(r, 100)); for (let k = 0; k < 3; k++) XM.sim(1/30); }
  const out = { n: XM.cast.length, mode: XM.mode && XM.mode.constructor && XM.mode.constructor.name };
  let nan = 0, seats = 0, habits = {}, ragd = 0, maxSq = 0, jaw = 0;
  const t0 = performance.now();
  for (let i = 0; i < 30 * 40; i++) { XM.sim(1/30);
    for (const c of XM.cast) { const p = c.rag.parts.chest.body.position; if (!isFinite(p.x + p.y + p.z)) nan++; if (c.seated) seats++; if (c.habit) habits[c.habit.kind] = 1; if (c.rag.mode === 'ragdoll') ragd++;
      if (c.motion) { maxSq = Math.max(maxSq, c.motion.stat.sq); jaw = Math.max(jaw, c.motion.stat.jaw || 0); } }
    if (i === 300 && XM.mode && XM.mode.hunger) XM.mode.hunger.v = 0.9;
    if (i === 200) { const k = XM.cast.find(c => c.id === 'paul'); if (k) { k.knockOut(); for (const n in k.rag.parts) k.rag.parts[n].body.velocity.set(0, 5, 3); } }
  }
  const m = XM.cast.find(c => c.id === 'michael');
  Object.assign(out, { ms: ((performance.now() - t0) / 1200).toFixed(2), nan, seatFrames: seats, habits: Object.keys(habits).join(','), ragdollFrames: ragd, maxSq: maxSq.toFixed(3), jaw: jaw.toFixed(3),
    stick: m && m.stick ? m.stick.mode : 'none', hunger: XM.mode && XM.mode.hunger ? (+XM.mode.hunger.v).toFixed(2) : '-', rig: XM.cast.filter(c => c.rag.rig).length, motion: XM.cast.filter(c => c.motion).length });
  return out;
});
console.log('REG', JSON.stringify(r));
await shot('end');
