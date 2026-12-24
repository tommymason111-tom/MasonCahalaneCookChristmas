// a stop when any box or shape 12 x 10 cm is made: who asked for it
const kit = require('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/floorw/kit2.js');
module.exports = async (o) => { const { log } = o; const pg = await kit.open({ ...o, place: 'sandybay', mode: 'roam', extra: '&tex=webp' }); const r = await pg.evaluate(() => (window.__boxes || [])); for (const l of r.slice(0, 20)) log(l); };
