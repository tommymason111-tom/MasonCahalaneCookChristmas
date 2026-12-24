// phones and computers: start, play, pause, restart, menu, as now
const fs = require('fs');
module.exports = async ({ fresh, url, ready, allIn, log, bad, args, stat }) => {
  const DEV = process.env.DEV; const pg = await fresh(); const T = Date.now(); await pg.goto(url(`?go=1&me=tommy&place=sandybay&mode=hangry`)); await ready(pg); log(DEV, 'ready', Date.now() - T, 'ms', await pg.evaluate(() => 'vr button hidden ' + document.getElementById('enter-vr').hidden + ' hall ' + !!XM.app.hall));
  const play = () => pg.evaluate(() => { window.__draw && (window.__draw.on = false); document.getElementById('play-flat').click(); });
  const see = () => pg.evaluate(() => ({ tier: window.__quality.tier || (window.__quality.quality && window.__quality.quality.tier), t: +XM.game.G.time.toFixed(1), mode: XM.game.modeId, started: XM.mode && XM.mode.started, cast: XM.cast.length, head: XM.player.head.toArray().map(v => +v.toFixed(2)), flat: XM.player.flatMode, hud: document.querySelector('#hud').className, paused: document.body.classList.contains('paused'), ready: document.getElementById('ready-screen').hidden, items: XM.items.items.length }));
  await play(); await allIn(pg); log('playing', JSON.stringify(await see()));
  await pg.keyboard.down('w'); await pg.waitForTimeout(1500); await pg.keyboard.up('w'); log('walked', JSON.stringify((await see()).head));
  await pg.click('#hud-pause'); await pg.waitForTimeout(300); const a = await see(); await pg.waitForTimeout(800); const b = await see(); log('paused', a.paused, 'time stopped', a.t === b.t); await pg.click('[data-p="resume"]'); await pg.waitForTimeout(500); log('resumed', !(await see()).paused, (await see()).t > b.t);
  await pg.click('#hud-pause'); await pg.click('[data-p="restart"]'); await pg.waitForTimeout(700); log('restarted in place', JSON.stringify(await see()), await pg.evaluate(() => Math.round(window.__restartMs) + ' ms'));
};
