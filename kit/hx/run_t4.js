const log = (...a) => console.log('T>', ...a);
const wait = (ms) => pg.waitForTimeout(ms);
const tp = (x, z) => ev(([x, z]) => { XM.player.rig.position.x = x; XM.player.rig.position.z = z; }, [x, z]);
const press = (sel, type) => ev(([sel, type]) => { const b = document.querySelector(sel); if (b) b.dispatchEvent(new PointerEvent(type, { bubbles: true })); return !!b; }, [sel, type]);
async function solve(id) {
  const ok = await ev((id) => XM.mode.dzStart(id), id); if (!ok) { log(id, 'NOT STARTED'); return; }
  await sim(1.0); await wait(600);
  const info = await ev(() => { const d = XM.mode.dz; return d && { task: d.task, kind: d.phoneKind, phase: d.phase }; });
  log(id, JSON.stringify(info)); await shot('dz_' + id + '_card');
  const t = info && info.task;
  if (t === 'phone') {
    await ev((k) => { const $ = (s) => document.querySelector('#nh-dz ' + s), $$ = (s) => [...document.querySelectorAll('#nh-dz ' + s)];
      if (k === 'mute') $('.big').click(); else if (k === 'bright') { const r = $('input'); r.value = 100; r.dispatchEvent(new Event('input')); }
      else if (k === 'green') $$('.cb').find(b => b.style.background.includes('46, 204, 113')).click(); else if (k === 'ads') $$('.ad button').forEach(b => b.click());
      else if (k === 'caps') $('[data-c]').click(); else if (k === 'photos') { $('.hb').click(); $('[data-a="Photos"]').click(); } }, info.kind);
    await wait(300); await shot('dz_' + id + '_solved'); await wait(400); await sim(1.5);
  } else if (t === 'mud') {
    await ev(() => { const fl = document.querySelectorAll('#nh-dz [data-s]'); if (fl.length) fl.forEach(b => b.click()); else { const m = document.querySelector('#nh-dz .nh-mat'); const r = m.getBoundingClientRect(); m.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + 10, bubbles: true }));
      for (let i = 0; i < 30; i++) m.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + (i % 2 ? 250 : 10), buttons: 1, bubbles: true })); } });
    await sim(1.5);
  } else if (t === 'hold') { await press('#nh-dz .nh-hold', 'pointerdown'); await sim(1.6); await shot('dz_' + id + '_holding'); await sim(1.8); await press('#nh-dz .nh-hold', 'pointerup'); await sim(1.2); }
  else if (t === 'bargain' || t === 'listen') { await sim(3); await wait(300); await shot('dz_' + id + '_ring'); await sim(4); }
  else if (t === 'photos') { for (let i = 0; i < 3; i++) { await sim(1.3); await ev(() => document.querySelector('#nh-dz [data-ok]').click()); await wait(400); if (i === 1) await shot('dz_' + id + '_p2'); } await sim(1.5); }
  else if (t === 'selfie') { await ev(() => document.querySelector('#nh-dz [data-p]').click()); await sim(1.6); await wait(200); await shot('dz_' + id + '_count'); await sim(2.0); await wait(150); await shot('dz_' + id + '_snap'); await sim(2); }
  else if (t === 'mash') { for (let i = 0; i < 16; i++) { await press('#nh-dz [data-b]', 'pointerdown'); await press('#nh-dz [data-b]', 'pointerdown'); await sim(0.15); if (i === 7) await shot('dz_' + id + '_mash'); } await sim(1.5); }
  else if (t === 'teddyRun') {
    await ev(() => { const b = document.querySelector('#nh-dz [data-ok]'); b && b.click(); }); await sim(4); await wait(200); await shot('dz_' + id + '_gps');
    log('gps', await ev(() => document.getElementById('nh-gps').innerText.replace(/\n/g, ' | ')));
    const tdp = await ev(() => [XM.teddy.x, XM.teddy.z]); await tp(tdp[0] + 0.9, tdp[1]); await sim(0.5); await wait(200); await shot('dz_' + id + '_near');
    await ev(() => document.getElementById('nh-act').click()); await sim(0.5);
    const lp = await ev(() => { const l = XM.game.who('lisa'); return [l.rag.root.x, l.rag.root.z]; });
    for (let i = 1; i <= 6; i++) { const cur = await ev(() => [XM.player.head.x, XM.player.head.z]); await tp(cur[0] + (lp[0] - cur[0]) * 0.3, cur[1] + (lp[1] - cur[1]) * 0.3); await sim(0.6); if (i === 2) { await wait(100); await shot('dz_' + id + '_lead'); } }
    await tp(lp[0] + 1.0, lp[1]); await sim(2);
  } else if (t === 'stick') {
    await ev(() => { const b = document.querySelector('#nh-dz [data-ok]'); b && b.click(); }); await sim(1.5); await wait(200); await shot('dz_' + id + '_gps');
    log('gps', await ev(() => document.getElementById('nh-gps').innerText.replace(/\n/g, ' | ')));
    const sp = await ev(() => [XM.mode.dz.spot.x, XM.mode.dz.spot.z]); await tp(sp[0] + 0.8, sp[1]); await sim(0.4); await wait(200); await shot('dz_' + id + '_near');
    await ev(() => document.getElementById('nh-act').click()); await sim(0.4); await shot('dz_' + id + '_carry');
    const mp = await ev(() => { const l = XM.game.who('michael'); return [l.rag.root.x, l.rag.root.z]; }); await tp(mp[0] + 1.1, mp[1]); await sim(0.4);
    await ev(() => document.getElementById('nh-act').click()); await sim(2);
  } else if (t === 'knock') { await sim(0.8); await wait(300); await shot('dz_' + id + '_charge'); await sim(1.5); await wait(400); await shot('dz_' + id + '_lick'); await sim(5); }
  const after = await ev(() => ({ dz: XM.mode.dz ? XM.mode.dz.id + ':' + XM.mode.dz.phase : null, done: XM.mode.dzDone, count: XM.mode.dzCount }));
  log('  ->', JSON.stringify(after));
  await sim(1.2);
}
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
log(JSON.stringify(await ev(() => XM.room.__nhClean)));
await sim(1);
for (const id of (process.env.DZ || 'karen,joan,paul,charli,sophie,jimmy,lisa,michael,teddy,tommy').split(',')) await solve(id);
log('dzDone', await ev(() => XM.mode.dzDone + '/' + XM.mode.dzCount + ' log ' + XM.mode.dzLog.join(',')));
