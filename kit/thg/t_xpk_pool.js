// park helper: the pool and the stars, one after the other. args: which (pool,stars)  place
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o, S = process.env.WORK + '/..', place = args[1] || 'sandybay', pg = await kit.open({ ...o, place }); pg.on('pageerror', e => log('PAGE ERROR', String(e.stack || e).slice(0, 400))); pg.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') log('CON', m.text().slice(0, 600)); }); log('open');
  const W = (args[0] || 'stars,pool').split(','); if (W.includes('stars')) await require('./xpk_stars.js')(pg, log, S, null, 'stars_' + place); if (W.includes('pool')) await require('./xpk_plug.js')(pg, log, S); };
