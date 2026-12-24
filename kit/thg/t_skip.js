// which of the little decorations found a place: args: place
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0] });
  log(await pg.evaluate(async () => { const D = XM.details, t0 = performance.now(); for (let i = 0; i < 9000 && D && !D.ready && performance.now() - t0 < 45000; i++) { D.update(1 / 60); if (i % 20 === 0) await new Promise(r => setTimeout(r)); } return D.ready + ' done ' + (D.D.done || []).length + ' | not placed ' + D.D.skipped.length + ': ' + D.D.skipped.map(s => String(s).replace(/^(M\d+|R\d+|\S+) (.{0,28}).*?: (.*)$/, '$1 $2 => $3')).join(' | '); })); };
