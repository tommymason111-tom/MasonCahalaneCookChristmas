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
log(JSON.stringify(await ev(() => ({ clean: XM.room.__nhClean && { kept: XM.room.__nhClean.kept, moved: XM.room.__nhClean.moved, dropped: XM.room.__nhClean.dropped, log: XM.room.__nhClean.log }, want: XM.mode.want, where: XM.mode.wantWhere }))));
await sim(1); await pg.waitForTimeout(300); await shot('start');
for (const id of (process.env.DZ || 'jimmy,lisa,michael,teddy,tommy').split(',')) { await ev(() => { XM.mode.hunger.v = 0.5; }); await solve(id); }
log('dzDone', await ev(() => XM.mode.dzDone + '/' + XM.mode.dzCount + ' log ' + XM.mode.dzLog.join(',')));
// a wanted drink from the outdoor fridge: where does it say?
log('outdoor', await ev(() => { const M = XM.mode, out = []; for (const f of (XM.room.fixedSpawns || []).slice(-4)) out.push(f.id + ': ' + M.where(f.pos)); return out.join(' / '); }));
// lose: leave it maxed
await ev(() => { const d = XM.mode.dz; if (d) d.cleanup(); XM.mode.dzNext = 999; XM.mode.hunger.v = 1; }); await sim(9); await pg.waitForTimeout(800); await shot('lose');
log('over', await ev(() => XM.game.G.over + ' ' + document.getElementById('rs-title').textContent + ' | ' + document.getElementById('rs-lines').innerText.replace(/\n/g, ' | ')));
// play again, in place
const t0 = Date.now(); await ev(() => document.querySelector('#hud-result [data-r="again"]').click()); await sim(0.2); const t1 = Date.now();
log('restart ms (wall incl. 6 frames)', t1 - t0, 'internal', await ev(() => window.__restartMs), 'state', await ev(() => [XM.game.G.over, XM.mode.hunger.v, XM.mode.clock.toFixed(1), XM.items.items.length, document.getElementById('hud-result').hidden, !!document.getElementById('nh-bar')].join(',')));
await sim(3); await pg.waitForTimeout(400); await shot('again');
// win
await ev(() => { XM.mode.hunger.v = 0.05; }); const wi = await ev(() => { const M = XM.mode, it = M.nearestWanted(); if (!it) return 'none'; XM.player.flatGrab(it); const j = XM.game.who('joan'); XM.player.rig.position.x = j.rag.root.x + 1.2; XM.player.rig.position.z = j.rag.root.z; return it.type; });
await sim(0.4); await ev(() => XM.mode.give(XM.player.flatHolder.held)); await sim(0.5); await pg.waitForTimeout(800); await shot('win');
log('win', wi, await ev(() => document.getElementById('rs-title').textContent + ' | ' + document.getElementById('rs-lines').innerText.replace(/\n/g, ' | ')));
// the old way, for comparison: reload with ?go=1
const r0 = Date.now(); await pg.goto(pg.url().split('?')[0] + '?go=1&me=tommy&place=tewkes&mode=hangry'); await pg.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 300000 }); log('reload ms', Date.now() - r0);
