const log = (...a) => console.log('T>', ...a);
const wait = (ms) => pg.waitForTimeout(ms);
const tp = (x, z) => ev(([x, z]) => { XM.player.rig.position.x = x; XM.player.rig.position.z = z; }, [x, z]);
const press = (sel, type) => ev(([sel, type]) => { const b = document.querySelector(sel); if (b) b.dispatchEvent(new PointerEvent(type, { bubbles: true })); return !!b; }, [sel, type]);
async function solve(id) {
  await ev(() => { const d = XM.mode.dz; if (d) d.cleanup(); XM.mode.dzNext = 999; });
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
