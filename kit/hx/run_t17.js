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
