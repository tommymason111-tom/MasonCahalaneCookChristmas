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
