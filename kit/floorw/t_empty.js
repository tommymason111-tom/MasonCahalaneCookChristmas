// loose things with a piece that has no shape. args: place
const kit = require('./kit2.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0], mode: 'roam' }); await kit.floor(pg, 0.05);
  const r = await pg.evaluate(() => { const out = []; for (const e of XM.game.loose.list) { let bad = 0, n = 0; e.mesh.traverse(q => { if (!q.isMesh) return; n++; if (!q.geometry || !q.geometry.attributes.position) bad++; }); if (bad) out.push(`${e.name}: ${bad} of ${n} empty, mesh ${e.mesh.name || e.mesh.type}, visible ${e.mesh.visible}, thing ${e.thing || e.id || ''} keys ${Object.keys(e).join(',').slice(0, 200)}`); } return [XM.game.loose.list.length + ' loose', ...out]; }); for (const l of r) log(l); };
