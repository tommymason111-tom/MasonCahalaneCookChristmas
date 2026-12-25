const chk = () => ev(() => { const R = XM.room, nd = (R.anchors && R.anchors.noDetail) || [], its = XM.items.items.filter(i => !i.dead && !i.heldBy);
  const inBox = (p) => nd.find(b => p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1 && p.y > (b.y0 ?? -9) && p.y < (b.y1 ?? 9));
  const fx = (p) => (R.fixedSpawns || []).some(f => f.pos.distanceTo(p) < 0.18);
  const bad = its.filter(i => inBox(i.pos) && !fx(i.pos)).map(i => i.type + '@' + i.pos.toArray().map(v => v.toFixed(2)).join(','));
  const inFridge = its.filter(i => inBox(i.pos) && fx(i.pos)).length; let ov = 0; for (let a = 0; a < its.length; a++) for (let b = a + 1; b < its.length; b++) if (its[a].pos.distanceTo(its[b].pos) < its[a].radius + its[b].radius) ov++;
  return JSON.stringify({ boxes: nd.length, badInKeepClear: bad, inFridgeOK: inFridge, foodOverlaps: ov, spawns: R.spawns.length, dropped: R.__nhClean && R.__nhClean.log.filter(l => /keep-clear/.test(l[3])).length }); });
await sim(2); log('load', await chk());
await ev(() => { const its = XM.items.items.filter(i => !i.dead && !i.heldBy).slice(0, 14); for (const it of its) { XM.items.remove(it); XM.items.queueRespawn(it.type, 0.1); } });
await sim(4); log('respawns', await chk());
