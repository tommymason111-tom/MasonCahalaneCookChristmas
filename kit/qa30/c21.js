// 21: drive the player into every wall/fence from every zone; 22: walk start -> every zone by the nav path
await ev(() => { window.__w = {}; const R = XM.room;
  __w.solid = (x, z, y0) => { for (const c of R.colliders) if (x > c.min.x + 0.02 && x < c.max.x - 0.02 && z > c.min.z + 0.02 && z < c.max.z - 0.02 && c.max.y > y0 + 0.5 && c.min.y < y0 + 1.5 && (c.max.y - c.min.y) > 0.6) return c; return null; };
  __w.zoneOf = (x, z) => { for (const [k, q] of Object.entries(R.zones)) if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) return k; return 'out'; };
  __w.drive = (yaw, sec) => { const p = XM.player, r = p.rig.position, log = { inWall: 0, fell: 0, maxDrop: 0, path: [] }; let px = r.x, pz = r.z;
    for (let i = 0; i < sec * 30; i++) { p.flatYaw = yaw - p.rig.rotation.y; p.flatPitch = 0; p.flatMove = { x: 0, z: -1 }; XM.sim(1 / 30);
      const h = p.head, f = R.floorAt ? (R.floorAt(h.x, h.z) || 0) : 0; const drop = f - r.y; if (drop > log.maxDrop) log.maxDrop = drop; if (r.y < -0.5) log.fell++;
      for (let t = 0.25; t <= 1; t += 0.25) { const x = px + (h.x - px) * t, z = pz + (h.z - pz) * t; const c = __w.solid(x, z, f); if (c) { log.inWall++; log.wall = [+x.toFixed(2), +z.toFixed(2), +c.min.x.toFixed(2), +c.min.z.toFixed(2), +c.max.x.toFixed(2), +c.max.z.toFixed(2)]; break; } }
      px = h.x; pz = h.z; }
    p.flatMove = { x: 0, z: 0 }; log.end = [+p.head.x.toFixed(2), +p.head.z.toFixed(2), +r.y.toFixed(2)]; log.zone = __w.zoneOf(p.head.x, p.head.z); return log; };
  __w.place = (x, z) => { const p = XM.player; p.rig.position.x += x - p.head.x; p.rig.position.z += z - p.head.z; p.resetHandHistory && p.resetHandHistory(); XM.sim(1 / 30); };
});
const zs = await ev(() => Object.entries(XM.room.zones).map(([k, z]) => { const n = XM.room.nav, c = n.nearestFree((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2), cc = n.center(c); return [k, cc.x, cc.y]; }));
const bad = []; let runs = 0;
for (const [k, x, z] of zs) for (let a = 0; a < 8; a++) { runs++;
  const L = await ev(([x, z, a]) => { XM.player.ghost = false; __w.place(x, z); return __w.drive(a * Math.PI / 4, 4); }, [x, z, a]);
  if (L.inWall || L.fell || L.maxDrop > 0.25 || L.zone === 'out') bad.push([k, a, L]); }
console.log('C21 runs', runs, 'bad', bad.length, JSON.stringify(bad).slice(0, 4000));
// 22: walk to every zone along the nav path
const res22 = [];
for (const [k, x, z] of zs) { const r = await ev(([x, z]) => { const R = XM.room, p = XM.player; __w.place(R.start.x, R.start.z - 0.3); const path = R.nav.path(p.head.x, p.head.z, x, z); if (!path) return { nopath: true };
    let i = 0, stuck = 0, best = 1e9, t = 0, inWall = 0; const pts = path.map(v => [v.x, v.y]); pts.push([x, z]);
    while (i < pts.length && t < 60) { const [tx, tz] = pts[i], dx = tx - p.head.x, dz = tz - p.head.z, d = Math.hypot(dx, dz); if (d < 0.3) { i++; best = 1e9; stuck = 0; continue; }
      p.flatYaw = Math.atan2(-dx, -dz) - p.rig.rotation.y; p.flatMove = { x: 0, z: -1 }; XM.sim(1 / 30); t += 1 / 30; if (__w.solid(p.head.x, p.head.z, R.floorAt(p.head.x, p.head.z) || 0)) inWall++;
      if (d < best - 0.01) { best = d; stuck = 0; } else if ((stuck += 1 / 30) > 2) return { stuckAt: [+p.head.x.toFixed(2), +p.head.z.toFixed(2)], wp: i, of: pts.length, t: +t.toFixed(1), inWall }; }
    p.flatMove = { x: 0, z: 0 }; return { ok: i >= pts.length, t: +t.toFixed(1), end: [+p.head.x.toFixed(2), +p.head.z.toFixed(2)], y: +p.rig.position.y.toFixed(2), inWall }; }, [x, z]);
  res22.push([k, r]); }
console.log('C22', JSON.stringify(res22));
