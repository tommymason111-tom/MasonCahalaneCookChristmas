// switches in the headset. args: list of me:place:mode
module.exports = async ({ fresh, url, log, bad, args, stat }) => {
  const pg = await fresh(); await pg.goto(url('?go=1&q=medium&me=tommy&place=sandybay&mode=hangry'));
  await pg.waitForFunction(() => { const v = document.getElementById('enter-vr'); return v && !v.hidden && document.body.classList.contains('ready'); }, null, { timeout: 90000, polling: 50 });
  log('ready', await pg.evaluate(() => XM.loadTimes().map(([n, a, d]) => n + ' ' + d).join(', ')));
  await pg.evaluate(() => document.getElementById('enter-vr').click());
  const see = () => pg.evaluate(() => { const a = XM.app; return { busy: a.busy, wait: a.waiting, k: a.hall && +a.hall.k.toFixed(2), xr: XM.renderer.xr.isPresenting, cast: XM.cast.length, mode: XM.mode && !!XM.mode.started, head: XM.player.head.toArray().map(v => +v.toFixed(2)), start: [XM.room.start.x, XM.room.start.z], chip: a.onChip(), info: XM.renderer.info.memory }; });
  await pg.waitForFunction(() => XM.renderer.xr.isPresenting && !XM.app.busy && !XM.app.waiting, null, { timeout: 200000, polling: 50 }); await pg.waitForTimeout(500); log('in', JSON.stringify(await see()));
  for (const a of args) { const [me, place, mode] = a.split(':'); const ok = await pg.evaluate(async (p) => { const t0 = performance.now(); let worst = 0, last = t0, n = 0, on = true; const s = XM.renderer.xr.getSession(); const f = () => { const t = performance.now(); worst = Math.max(worst, t - last); last = t; n++; if (on) s.requestAnimationFrame(f); }; s.requestAnimationFrame(f); const r = await XM.app.switchTo(p); on = false; return { r, worst: Math.round(worst), n, t: XM.app.times().at(-1) }; }, { me, place, mode }).catch(e => e.message.slice(0, 200)); log(a, JSON.stringify(ok)); await pg.waitForTimeout(700); log('  ', JSON.stringify(await see())); }
};
