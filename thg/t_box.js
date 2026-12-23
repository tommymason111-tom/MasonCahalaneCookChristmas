// who draws a box at a place: every k.box of the level is written down with where it was asked for. args: place x y z (in the level's own numbers, from its floor)
const kit = require('/tmp/xm/floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o; const pg = await kit.open({ ...o, place: args[0], mode: 'roam', extra: '&tex=webp' }); const r = await pg.evaluate(() => (window.__boxes || []).length + ' boxes\n' + (window.__boxes || []).join('\n')); for (const l of r.split('\n').slice(0, 12)) log(l); };
