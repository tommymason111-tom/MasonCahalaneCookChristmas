const nanAt = () => ev(() => { const j = XM.game.who('joan'), s = XM.mode.nan.seat; return { x: +j.rag.root.x.toFixed(2), z: +j.rag.root.z.toFixed(2), seated: j.seated, seat: s && [+s.x.toFixed(2), +s.z.toFixed(2)], room: XM.mode.place(new XM.THREE.Vector3(j.rag.root.x, 1, j.rag.root.z)).room }; });
const overlaps = () => ev(() => { const its = XM.items.items.filter(i => !i.dead && !i.heldBy), out = []; for (let i = 0; i < its.length; i++) for (let j = i + 1; j < its.length; j++) { const a = its[i], b = its[j]; if (a.pos.distanceTo(b.pos) < a.radius + b.radius) out.push(a.type + '/' + b.type + '@' + a.pos.x.toFixed(2) + ',' + a.pos.y.toFixed(2) + ',' + a.pos.z.toFixed(2) + (a.resting ? 'R' : 'F')); } return out.length + (out.length ? ' ' + out.slice(0, 10).join(',') : ''); });
await sim(1);
log('nan start', JSON.stringify(await nanAt()), 'seat choices', await ev(() => XM.mode.nan.seatChoices), 'overlaps', await overlaps(), 'stash items', await ev(() => { const s = XM.room.stash; return s ? XM.items.items.filter(i => !i.dead && Math.hypot(i.pos.x - s.x, i.pos.z - s.z) < 0.4).map(i => i.type).join(',') : 'no stash'; }));
// wants: give the right thing 6 times; where each one was put
let prev = null;
for (let k = 0; k < 6; k++) {
  const w = await ev(() => { const M = XM.mode, it = M.wantItem, q = it && M.itemPlace(it); return it ? { type: it.type, x: it.pos.x, z: it.pos.z, room: q.room, text: q.text, v: M.hunger.v } : null; });
  log('want', k, w && `${w.type} · ${w.room} · ${w.text} · ${prev ? 'moved ' + Math.hypot(w.x - prev.x, w.z - prev.z).toFixed(1) + ' m' + (w.room !== prev.room ? ' (other room)' : '') : ''} · v=${w.v.toFixed(2)}`);
  prev = w; await ev(() => { XM.mode.hunger.v = Math.max(XM.mode.hunger.v, 0.6); });
  await ev(() => { const M = XM.mode, it = M.wantItem; if (!it) return; XM.player.flatGrab(it); const j = XM.game.who('joan'); XM.player.rig.position.x = j.rag.root.x + Math.sin(j.rag.yaw) * 1.2; XM.player.rig.position.z = j.rag.root.z + Math.cos(j.rag.yaw) * 1.2; });
  await sim(0.3); await ev(() => { const h = XM.player.flatHolder.held; if (h) XM.mode.give(h); }); await sim(2.5);
}
log('after 6 fed', await ev(() => 'v=' + XM.mode.hunger.v.toFixed(2) + ' fed=' + XM.mode.fed + ' over=' + XM.game.G.over), 'nan', JSON.stringify(await nanAt()), 'overlaps', await overlaps());
await ev(() => { XM.mode.hunger.v = 0.6; });
// the cadence
log('dz intervals', await ev(() => Array.from({ length: 8 }, () => XM.mode.dzInterval().toFixed(1)).join(' ')));
// the cards
for (const id of ['joan', 'karen', 'paul', 'charli', 'sophie', 'jimmy', 'lisa', 'michael', 'teddy']) {
  await ev(() => { const d = XM.mode.dz; if (d) d.cleanup(); XM.mode.dzNext = 999; XM.mode.hunger.v = 0.6; });
  const ok = await ev((id) => XM.mode.dzStart(id), id); log('card', id, ok); await sim(1.0); await pg.waitForTimeout(900); await shot('card_' + id);
  if (id === 'karen' && ok) { await ev(() => { const fl = document.querySelectorAll('#nh-dz [data-s]'); if (fl.length) fl.forEach(b => b.click()); else if (XM.mode.dz) XM.mode.dz.finish(true); }); await sim(0.1); await pg.waitForTimeout(350); await shot('card_karen_done'); }
  if (id === 'joan') log('nan during her dz', JSON.stringify(await nanAt()));
}
await ev(() => { const d = XM.mode.dz; if (d) d.cleanup(); }); await sim(2);
log('nan end', JSON.stringify(await nanAt()), 'overlaps', await overlaps());
