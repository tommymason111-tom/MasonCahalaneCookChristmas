// tr_feet.js: on foot, stood still, on a screen: does anything of theirs move you? args: which scenes (all)
const K = require('./t_cops_kit.js'); module.exports = async (h) => { const { log, args } = h, pg = await K.open(h), only = args[0];
  await pg.evaluate(async () => { const X = XM, d = X.dream; d.start(); const H = d.heavy; d.hurt = () => {}; for (let i = 0; i < 500 && !(H.van && H.heli && H.block); i++) { T.step(0.05, () => { d.heat = 15; d.spotted(); }); await new Promise(r => setTimeout(r, 20)); } }); await pg.evaluate(require('./tr_feet_lib.js'));
  const run = async (name, f, a) => { if (only && !only.split(',').includes(name.split(' ')[0])) return; log(name + ' ' + JSON.stringify(await pg.evaluate(f, a))); };
  log('on foot ' + await pg.evaluate(async () => { window.step = async (s, f) => { T.step(s, f); }; window.walk = (v) => { XM.player.flatMove.z = v; }; window.w = (ms) => new Promise(r => setTimeout(r, ms)); return onFoot(step, w); }));
  await require('./tr_feet_sc.js')(run);
  await pg.close(); };
