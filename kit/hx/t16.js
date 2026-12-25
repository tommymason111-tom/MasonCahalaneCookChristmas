const check = () => ev(() => {
  const T = XM.THREE, items = XM.items.items.filter(i => !i.dead && !i.heldBy), out = { ff: [], close: 0, fp: [], fd: [], pp: 0, pd: 0, n: items.length };
  const loose = (XM.game.loose && XM.game.loose.list) || [], boxes = loose.map(e => { e.mesh.updateMatrixWorld(true); return new T.Box3().setFromObject(e.mesh); });
  const D = XM.details, st = D && (D.statics || (D.D && D.D.statics)), db = (st && st.boxes) || [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j], d = a.pos.distanceTo(b.pos); if (d < a.radius + b.radius) out.ff.push(a.type + '/' + b.type + '@' + a.pos.toArray().map(v => v.toFixed(2)).join(',')); else if (d < a.radius + b.radius + 0.02) out.close++; }
  for (const it of items) { boxes.forEach((b, k) => { if (b.distanceToPoint(it.pos) < it.radius * 0.9) out.fp.push(it.type + '/' + (loose[k].name || loose[k].kind)); }); for (const b of db) if (b.distanceToPoint(it.pos) < it.radius * 0.9) out.fd.push(it.type + '@' + it.pos.toArray().map(v => v.toFixed(2)).join(',')); }
  for (let i = 0; i < boxes.length; i++) { for (let j = i + 1; j < boxes.length; j++) if (boxes[i].intersectsBox(boxes[j])) out.pp++; for (const b of db) if (boxes[i].intersectsBox(b)) out.pd++; }
  out.details = db.length; out.loose = loose.length; return JSON.stringify(out); });
await ev(() => XM.details && XM.details.finish && XM.details.finish()); await sim(3);
log('after load', await check());
// respawns: take a dozen away and let them come back
await ev(() => { const its = XM.items.items.filter(i => !i.dead && !i.heldBy).slice(0, 12); for (const it of its) { XM.items.remove(it); XM.items.queueRespawn(it.type, 0.1); } });
await sim(3); log('after respawns', await check());
