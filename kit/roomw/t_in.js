// args: place, then pages to look at
const L = require('./lib.js');
module.exports = async ({ ctx, fresh, url, log, args }) => { const [place, ...parts] = args, pg = await L.hall(ctx, fresh, url); log('hall', await pg.evaluate(() => K.things().map(t => t.it ? t.it.id : 'back').join()));
  await pg.evaluate(async () => { await K.card('play'); await K.w(200); }); await L.shot(pg, 'hall_start'); await L.room(pg, place);
  log('in', await pg.evaluate(() => JSON.stringify({ pick: __app.pick, mode: XM.mode.constructor.name, test: XM.game.test, paused: __app.world.isPaused(), page: __app.ui.test.page, n: __app.ui.test.things.length, d: __app.ui.test.root.position.distanceTo(XM.player.head).toFixed(2) })));
  for (const [i, p] of ['people', 'food', 'wants', 'tries'].entries()) if (!parts.length || parts.includes(p)) { await pg.evaluate(async (i) => { await K.press(i); await K.card(i === 3 ? 6 : 6 + i); await K.w(200); }, i); log(p, await pg.evaluate(() => __app.ui.test.page + ' ' + __app.ui.test.things.filter(t => t.o.visible).length)); await L.shot(pg, place + '_board_' + p); } };
