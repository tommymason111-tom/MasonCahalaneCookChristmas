// the on-screen meter at four hungers, on this device. args: name
const kit = require('/tmp/xm/floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o; const pg = await kit.open({ ...o, place: 'sandybay', mode: 'hangry', extra: '&tex=webp' }); pg.on('pageerror', e => log('ERR ' + e.message));
  await pg.evaluate(() => { XM.renderer.setAnimationLoop(null); for (let i = 0; i < 40; i++) XM.sim(1 / 30); const c = document.querySelector('#ways,#howto,.modal'); });
  for (const [i, v] of [0.12, 0.5, 0.74, 0.96].entries()) { log(await pg.evaluate((v) => { const M = XM.mode, u = M.ui || M.hud || Object.values(M).find(x => x && x.el && x.el.bar); if (!u) return Object.keys(M).join(','); u.meter(v, v < 0.35 ? 0 : v < 0.62 ? 1 : v < 0.86 ? 2 : 3, 83, false); return 'ok'; }, v)); await pg.waitForTimeout(500); const vp = pg.viewportSize(); await pg.screenshot({ path: `/tmp/xm/det/hud_${args[0]}_${i}.png`, clip: { x: 0, y: 0, width: Math.min(vp.width, 700), height: 150 } }); } };
