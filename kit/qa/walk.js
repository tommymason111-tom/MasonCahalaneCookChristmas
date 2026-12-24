for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
await sim(4);
const r = await ev(() => { const R = XM.room, n = R.nav, out = [];
  const zs = Object.entries(R.zones).filter(([k]) => ['utility', 'bed2', 'front', 'road', 'hall'].includes(k)).map(([k, z]) => { const c = n.nearestFree((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2), cc = n.center(c); return [k, cc.x, cc.y]; });
  const c = XM.cast.find(q => q.id === 'paul');
  for (const o of XM.cast) if (o !== c) { o.active = false; o.life = { k: 'none', until: 1e9 }; o.nextMove = 1e9; }
  for (const [k, x, z] of zs) { if (c.seated && c.standUp) c.standUp(); c.life = { k: 'follow', until: 1e9 }; c.habit = null; c.nextMove = 1e9; const p0 = [c.rag.root.x, c.rag.root.z];
    const path = n.path(p0[0], p0[1], x, z); c.goTo(x, z, 0.9); const tr = []; let t = 0, ends = [];
    while (t < 40) { for (let i = 0; i < 15; i++) XM.sim(1 / 30); t += 0.5; c.life = { k: 'follow', until: 1e9 }; c.nextMove = 1e9; if (c.state !== 'walk') { ends.push([t, c.stallT, c.walkProbe ? c.walkProbe.tries : -1]); break; } }
    out.push({ k, goal: [+x.toFixed(2), +z.toFixed(2)], from: p0.map(v => +v.toFixed(2)), pathLen: path ? path.length : null, pathEnd: path && path.length ? [+path[path.length - 1].x.toFixed(2), +path[path.length - 1].y.toFixed(2)] : null, at: [+c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2)], d: +Math.hypot(c.rag.root.x - x, c.rag.root.z - z).toFixed(2), t, ends, lim: c.walkLimit }); }
  return out; });
for (const o of r) console.log('W', JSON.stringify(o));
