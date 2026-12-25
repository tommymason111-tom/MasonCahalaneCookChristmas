// every loose thing in a house in the hand, before and after. t_hold_loose.js LABEL house [only]
const L = require('./jc_lib.js'), fs = require('fs');
module.exports = async (o) => { const { log, args } = o, place = args[0] || 'sandybay', pg = await L.open(o, { place, mode: 'roam' });
  await pg.evaluate('window.__hs = ' + require('./hold_sheet.js').toString()); const r = await pg.evaluate((only) => window.__hs({ only }), args[1] || null);
  log('things', r.n, 'bad', JSON.stringify(r.bad)); for (const n of r.names) log(n); r.old.forEach((u, i) => L.save('hold_' + place + '_old' + i, u)); r.now.forEach((u, i) => L.save('hold_' + place + '_now' + i, u)); };
