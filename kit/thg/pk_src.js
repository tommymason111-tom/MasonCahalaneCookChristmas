// where the merged patches' triangles come from: pk_src.js LABEL out=file
const fs = require('fs');
module.exports = async (o) => { const { log, args } = o, S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad', u0 = (q) => o.url(q);
  const pg = await require('./re_kit.js').open({ ...o, url: (q) => o.url(q) }, 'sandybay'); const r = await pg.evaluate(() => PSRC); fs.mkdirSync(`${S}/pk/src`, { recursive: true }); fs.writeFileSync(`${S}/pk/src/src.json`, JSON.stringify(r)); log('done', r.length); };
