const K = require('./wl_kit.js'), fs = require('fs');
module.exports = async (o) => { const { log, ctx } = o, S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; await ctx.addInitScript(() => { globalThis.__looks = []; });
  const pg = await K.open(o, (o.args.find(a => a.startsWith('place=')) || 'place=tewkes').slice(6)); const L = await pg.evaluate(() => globalThis.__looks); log('parts', L.length); fs.writeFileSync(S + '/tspic/census.json', JSON.stringify(L.map(r => r.map(v => typeof v === 'number' ? +v.toFixed(3) : v)))); };
