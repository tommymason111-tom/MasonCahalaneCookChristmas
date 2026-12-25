const log = (...a) => console.log('T>', ...a);
log(JSON.stringify(await ev(() => ({ clean: XM.room.__nhClean, mode: !!XM.mode && XM.mode.constructor.name, want: XM.mode.want, where: XM.mode.wantWhere, v: XM.mode.hunger.v }))));
await sim(2); await shot('a_start');
log(await ev(() => document.getElementById('nh-gps').innerText.replace(/\n/g,' | ') + ' || want: ' + document.getElementById('nh-want').innerText.replace(/\n/g,' ')));
await sim(8);
log(JSON.stringify(await ev(() => { const M = XM.mode; return { v: M.hunger.v.toFixed(3), clock: M.clock.toFixed(1), moves: [...M.movesSeen], dzNext: M.dzNext.toFixed(1), joanHabit: XM.game.who('joan').habit && XM.game.who('joan').habit.kind, seated: XM.game.who('joan').seated }; })));
await shot('b_10s');
// distractions, one each
for (const id of ['karen','joan','paul','charli','sophie','jimmy','lisa','michael','teddy']) {
  const ok = await ev((id) => XM.mode.dzStart(id), id); await sim(1.2);
  log(id, ok, await ev(() => { const d = XM.mode.dz; return d ? d.task + ' ' + d.phase + ' :: ' + (document.getElementById('nh-dz').hidden ? '(no card)' : document.getElementById('nh-dz').innerText.replace(/\s+/g,' ').slice(0,160)) + ' || ' + document.getElementById('nh-dzb').innerText : 'none'; }));
  await shot('dz_' + id);
  await ev(() => { const d = XM.mode.dz; if (d) { d.finish(true); } }); await sim(1.5);
}
log('dz ended', await ev(() => !XM.mode.dz));
log('errors?');
