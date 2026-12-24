await sim(8);
await ev(() => { window.__w = {}; const R = XM.room;
  __w.solid = (x, z, y0) => { for (const c of R.colliders) if (x > c.min.x + 0.03 && x < c.max.x - 0.03 && z > c.min.z + 0.03 && z < c.max.z - 0.03 && c.max.y > y0 + 0.5 && c.min.y < y0 + 1.5 && (c.max.y - c.min.y) > 0.6) return c; return null; };
  __w.feet = (c) => { const r = c.rag, out = []; for (const k of ['footL', 'footR', 'lfoot', 'rfoot', 'shinL', 'shinR']) { const p = r.parts[k]; if (p) out.push(p.body.position.y); } return out; };
});
const cast = await ev(() => XM.cast.map(c => c.id + ':' + Object.keys(c.rag.parts).join('/')));
console.log('CAST', JSON.stringify(cast).slice(0, 600));
const zs = await ev(() => Object.entries(XM.room.zones).map(([k, z]) => { const n = XM.room.nav, c = n.nearestFree((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2), cc = n.center(c); return [k, cc.x, cc.y]; }));
const ids = await ev(() => XM.cast.map(c => c.id));
const out = [];
for (const id of ids) { const res = await ev(([id, zs]) => { const R = XM.room, c = XM.cast.find(q => q.id === id), o = [];
    for (const [k, x, z] of zs) { if (c.down || c.rag.mode !== 'anim') { o.push([k, 'down']); continue; }
      if (c.seated && c.standUp) c.standUp(); c.life = { k: 'follow', until: 1e9 }; c.habit = null; c.nextMove = 1e9; c.goTo(x, z, 0.9);
      let t = 0, inWall = 0, minFoot = 9, maxFoot = -9, stuck = 0, last = [c.rag.root.x, c.rag.root.z], wallAt = null;
      while (t < 40) { for (let i = 0; i < 15; i++) XM.sim(1 / 30); t += 0.5; c.life = { k: 'follow', until: 1e9 }; c.nextMove = 1e9;
        const rx = c.rag.root.x, rz = c.rag.root.z, f = R.floorAt(rx, rz) || 0; const w = __w.solid(rx, rz, f); if (w) { inWall++; wallAt = [+rx.toFixed(2), +rz.toFixed(2)]; }
        if (c.rag.mesh) { const T = XM.THREE, b = new T.Box3().setFromObject(c.rag.mesh); const g = b.min.y - f; if (c.state !== 'walk') { minFoot = Math.min(minFoot, g); maxFoot = Math.max(maxFoot, g); } }
        if (Math.hypot(rx - last[0], rz - last[1]) < 0.05 && c.state === 'walk') stuck += 0.5; else stuck = 0; last = [rx, rz];
        if (c.state !== 'walk' && Math.hypot(rx - x, rz - z) < 0.8) break; if (stuck > 4) break; }
      const d = Math.hypot(c.rag.root.x - x, c.rag.root.z - z);
      if (d > 0.9 || inWall || stuck > 4 || minFoot < -0.08 || maxFoot > 0.12) o.push([k, { d: +d.toFixed(2), t, inWall, wallAt, stuck, at: [+c.rag.root.x.toFixed(2), +c.rag.root.z.toFixed(2)], feet: [+minFoot.toFixed(2), +maxFoot.toFixed(2)], st: c.state }]); }
    return o; }, [id, zs]);
  out.push([id, res]); console.log('C23', id, JSON.stringify(res)); }
