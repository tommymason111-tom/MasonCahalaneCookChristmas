log(JSON.stringify(await ev(() => ({ clean: XM.room.__nhClean && { kept: XM.room.__nhClean.kept, moved: XM.room.__nhClean.moved, dropped: XM.room.__nhClean.dropped }, doors: (XM.room.doors || []).map(d => d.name).join('|') }))));
await sim(1);
log('want', await ev(() => XM.mode.want + ' :: ' + XM.mode.wantWhere));
// anger stages: set the meter and watch her moves
for (const v of [0.2, 0.5, 0.75, 0.95]) { await ev((v) => { XM.mode.hunger.v = v; XM.mode.nan.nextT = 0; }, v); await sim(6); const j0 = await ev(() => { const j = XM.game.who('joan'); return [j.habit && j.habit.kind, j.seated]; });
  const jp = await ev(() => { const j = XM.game.who('joan'), r = j.rag.root, P = XM.player; P.rig.position.x = r.x + Math.sin(j.rag.yaw) * 1.8; P.rig.position.z = r.z + Math.cos(j.rag.yaw) * 1.8; P.flatYaw = 0; return 1; });
  await ev(() => { const j = XM.game.who('joan'), P = XM.player; P.faceToward(j.rag.root.x, j.rag.root.z, 0.01); }); await sim(0.6); await pg.waitForTimeout(150); log('stage', v, JSON.stringify(j0)); await shot('stage_' + v); }
await ev(() => { XM.mode.hunger.v = 0.6; });
// feeding: grab the wanted thing (teleport by it), take it to Nan, give it
const feedOnce = async (wrong) => {
  const r = await ev((wrong) => { const M = XM.mode, P = XM.player; let it = wrong ? XM.items.items.find(i => !i.dead && !i.heldBy && i.type !== M.want && !i.def.prop) : M.nearestWanted(); if (!it) return 'no item';
    P.rig.position.x = it.pos.x + 0.6; P.rig.position.z = it.pos.z; P.flatGrab(it); const j = XM.game.who('joan'); P.rig.position.x = j.rag.root.x + 1.2; P.rig.position.z = j.rag.root.z; return it.type; }, wrong);
  await sim(0.4); const v0 = await ev(() => XM.mode.hunger.v);
  const g = await ev(() => { const h = XM.player.flatHolder.held; return h ? [h.type, XM.mode.canGive(h), XM.mode.give(h)] : 'nothing held'; });
  await sim(0.3); await pg.waitForTimeout(300); const v1 = await ev(() => XM.mode.hunger.v);
  log(wrong ? 'WRONG' : 'GIVE', r, JSON.stringify(g), v0.toFixed(3), '->', v1.toFixed(3));
};
await feedOnce(true); await shot('wrong'); await sim(1.5); await shot('wrong2');
await feedOnce(false); await sim(2.5);
// throw: put the wanted thing in the air flying at Nan
await ev(() => { XM.mode.hunger.v = 0.8; });
const thr = await ev(() => { const M = XM.mode, it = M.nearestWanted(), j = XM.game.who('joan'); if (!it) return 'none'; const h = j.headPos(new XM.THREE.Vector3()); it.pos.set(h.x + 1.2, h.y, h.z); it.prev.copy(it.pos); it.vel.set(-6, 0.5, 0); it.resting = false; it.thrownByPlayer = true; it.spawnScale = 1; return [it.type, M.hunger.v]; });
await sim(0.6); log('THROW', JSON.stringify(thr), await ev(() => XM.mode.hunger.v.toFixed(3) + ' fed ' + XM.mode.fed + ' joanDown ' + XM.game.who('joan').down));
log('moves seen', await ev(() => [...XM.mode.movesSeen].join(',')));

await ev(() => { XM.mode.hunger.v = 0.5; });
