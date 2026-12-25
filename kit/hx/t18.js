await sim(1);
for (const id of ['joan', 'karen', 'paul', 'charli', 'sophie', 'jimmy', 'lisa', 'michael', 'teddy']) {
  await ev(() => { const d = XM.mode.dz; if (d) d.cleanup(); XM.mode.dzNext = 999; XM.mode.hunger.v = 0.6; if (XM.teddy) { XM.teddy.carriedBy = null; XM.teddy.setMode('follow'); } });
  const ok = await ev((id) => XM.mode.dzStart(id), id); await sim(1.0); await shot('warm'); await pg.waitForTimeout(900); await shot('warm'); await pg.waitForTimeout(300);
  log(id, ok, await ev(() => { const pf = document.querySelector('#nh-dz .pf'), tk = document.querySelector('#nh-dz .tk'); return pf ? pf.getBoundingClientRect().width.toFixed(0) + 'px ' + (tk && tk.textContent) : 'no card'; }));
  await shot('c_' + id);
  if (id === 'karen' && ok) { await ev(() => { if (XM.mode.dz) XM.mode.dz.finish(true); }); await sim(0.05); await shot('warm'); await pg.waitForTimeout(250); await shot('c_karen_done'); }
}
