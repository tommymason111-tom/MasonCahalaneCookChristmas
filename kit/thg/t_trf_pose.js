// the neighbours sat at a steering wheel: their skins worked out, and written down (for tools/things/drivers)
const L = require('./jc_lib.js'), fs = require('fs'); module.exports = async (o) => { const { log } = o, pg = await L.open(o, {});
  const r = await pg.evaluate(async () => { const X = XM, out = {}; J.at(-150, 60); for (let i = 0; i < 8; i++) await J.run(1); const cl = X.room.park.club; return { npc: X.npc && X.npc.on.map(c => c.id + ':' + c.P.m), club: cl && Object.keys(cl).slice(0, 40), at: cl && [cl.x, cl.z] }; }); log(JSON.stringify(r)); };
