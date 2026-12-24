// the height and clearance of the map along lines: args: place [[x,z],...]  (bare tops, before decorations)
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0] });
  const r = await pg.evaluate(async (P) => { const D0 = XM.details, t0 = performance.now(); for (let i = 0; i < 9000 && !(D0.D && D0.D.map && D0.D.where) && performance.now() - t0 < 45000; i++) { D0.update(1 / 60); if (i % 20 === 0) await new Promise(r => setTimeout(r)); } const M = D0.D.map;
    return P.map(([x, z]) => { const i = M.idx(x, z); return [x, z, M.top[i].toFixed(3), 'above', M.above[i].toFixed(2), 'used', M.used[i]].join(' '); }); }, JSON.parse(args[1])); r.forEach(s => log(s)); };
