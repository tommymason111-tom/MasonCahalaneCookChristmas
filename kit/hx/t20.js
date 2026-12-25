const cnt = () => ev(() => { const R = XM.room, its = XM.items.items.filter(i => !i.dead && !i.heldBy), fx = (p) => (R.fixedSpawns || []).some(f => f.pos.distanceTo(p) < 0.18); const drinksX = new Set((R.fixedSpawns || []).map(f => f.id));
  return JSON.stringify({ inFridge: its.filter(i => fx(i.pos)).length, fridgeTypesOutside: its.filter(i => drinksX.has(i.type) && !fx(i.pos)).map(i => i.type).length, queued: XM.items.__nhFridgeQ.length }); });
await sim(2); log('load', await cnt());
await ev(() => { const R = XM.room; for (const it of XM.items.items.slice()) if (!it.dead && (R.fixedSpawns || []).some(f => f.pos.distanceTo(it.pos) < 0.18)) { XM.items.remove(it); XM.items.queueRespawn(it.type, 0.5); } });
log('removed fridge drinks', await cnt()); await sim(3); log('after 3 s', await cnt());
