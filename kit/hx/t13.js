await sim(0.5);
const rows = process.env.NOTABLE ? [] : await ev(() => { const M = XM.mode, R = XM.room, out = [];
  const zoneOf = (x, z) => { let b = null, ba = 1e9; for (const k in R.zones) { if (k === 'bedrooms') continue; const q = R.zones[k]; if (x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) continue; const a = (q.x1 - q.x0) * (q.z1 - q.z0); if (a < ba) { ba = a; b = k; } } return b; };
  const add = (src, id, p) => { const q = M.place(p); out.push([src, id, p.x.toFixed(2) + ',' + p.y.toFixed(2) + ',' + p.z.toFixed(2), zoneOf(p.x, p.z) || '-', q.room, q.text]); };
  for (const s of R.spawns) add('spawn', '', s);
  for (const f of R.fixedSpawns || []) add('fixed', f.id, f.pos);
  return out; });
log('src   | id | pos | zone map | ROOM | text');
for (const r of rows) log(r.join(' | '));
// a wanted thing inside a cupboard/drawer/fridge: the pop-up and the door lit up
const hit = await ev(() => { const M = XM.mode, R = XM.room; for (const it of XM.items.items) { if (it.dead || it.heldBy) continue; const q = M.place(it.pos); if (q.door && q.door.kind !== 'fridge') { M.want = it.type; M.supplyT = 1e9; for (const o of XM.items.items.slice()) if (o !== it && o.type === it.type && !o.heldBy) XM.items.remove(o); const d = q.door, P = XM.player; P.rig.position.x = d.c.x + d.out.x * 1.9; P.rig.position.z = d.c.z + d.out.z * 1.9; P.faceToward(d.c.x, d.c.z, 0.01); return it.type + ' :: ' + q.room + ' · ' + q.text; } } return 'none'; });
log('door target', hit);
await ev(() => { const M = XM.mode, it = M.nearestWanted(), pl = it && M.itemPlace(it); M.ui.showWant('🍫', 'Nan wants ' + M.want + '!', pl ? `<b>${pl.room}</b> · ${pl.text}` : '?', 6, true); });
await sim(0.8); await pg.waitForTimeout(500); await shot('door');
log('gps', await ev(() => document.getElementById('nh-gps').innerText.replace(/\n/g, ' | ')));
