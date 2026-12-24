const fs = require('fs'), kit = require('../mt/kit.js');
exports.kit = kit;
exports.shot = async (pg, name, o) => { const d = await pg.evaluate((o) => K.see(o), { fov: 75, ...o }); fs.writeFileSync(__dirname + '/' + name + '.jpg', Buffer.from(d.split(',')[1], 'base64')); };
// from the title into the hallway. ok: the code's been typed in on this device
exports.hall = async (ctx, fresh, url, { ok = true, path = '', q = '?q=medium' } = {}) => { await ctx.addInitScript((ok) => { try { ok ? localStorage.setItem('xm_dev_ok', '1') : 0; } catch (e) {} }, ok); const pg = await fresh(); await pg.goto(url(q).replace('/index.html', path + '/index.html')); await pg.waitForFunction(() => { const v = document.getElementById('title-vr'); return v && !v.hidden && !v.disabled; }, null, { timeout: 60000 }); await pg.evaluate(() => document.getElementById('title-vr').click()); await pg.waitForFunction(() => window.__app && __app.waiting && __app.hall.menus && __app.hall.menus.cur, null, { timeout: 60000 }); await kit.put(pg); await pg.evaluate(async () => { K.hands(); await K.w(700); }); return pg; };
// from the hallway into the test room, till its board's up
exports.room = async (pg, place) => { await pg.evaluate(async (place) => { await K.press('test'); await K.w(700); await K.press(place); }, place); await exports.board(pg); };
exports.board = async (pg) => { await pg.waitForFunction(() => !__app.waiting && !__app.busy && window.XM && __app.ui.test && __app.ui.open === __app.ui.test, null, { timeout: 90000 }); await pg.evaluate(async () => { K.hands(); await K.w(400); }); };
