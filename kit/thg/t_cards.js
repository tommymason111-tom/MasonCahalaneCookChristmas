// the headset menu's house and game cards, pictured
const kit = require('../mt/kit.js');
module.exports = async ({ ctx, fresh, url, log }) => { const pg = await fresh(); pg.on('pageerror', e => log('ERR', String(e).slice(0, 300)));
  await pg.goto(url('')); await pg.waitForFunction(() => { const v = document.getElementById('title-vr'); return v && !v.hidden && !v.disabled; }, null, { timeout: 60000 });
  await pg.evaluate(() => document.getElementById('title-vr').click()); await pg.waitForFunction(() => __app.waiting && __app.hall.menus.cur, null, { timeout: 60000 }); await kit.put(pg);
  await pg.evaluate(async () => { K.hands(); await K.w(500); await K.press('play'); await K.w(1200); await K.press('michael'); await K.w(1500); }); await kit.shot(pg, 'cards_house');
  await pg.evaluate(async () => { await K.press('sandybay'); await K.w(1500); }); await kit.shot(pg, 'cards_what'); log('done'); };
