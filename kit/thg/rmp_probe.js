// the lie of the land round the ramp and the beach
const kit = require('../floorw/kit2.js'), fs = require('fs'), OUT = __dirname + '/../sw/ramp/';
module.exports = async (o) => { const { log } = o, pg = await kit.open({ ...o, place: 'sandybay' }); log('in');
  const r = await pg.evaluate(async () => { const P = XM.player, R = XM.room, K = R.park, T = XM.THREE; const sq = [];
    P.x = 60; P.z = -70; for (let i = 0; i < 200; i++) { XM.sim(1 / 30); await new Promise(r => setTimeout(r, 10)); }
    const g = [], x0 = -60, z0 = -220, nx = 201, nz = 251; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) g.push(+K.ground(x0 + i, z0 + j).toFixed(2));
    const road = []; for (let j = 0; j < nz; j += 2) for (let i = 0; i < nx; i += 2) road.push(+K.road(x0 + i, z0 + j).toFixed(1));
    const things = [], homes = [], sol = [], walls = []; for (const s of K.sq.values()) { for (const t of s.things) if (t.x > -60 && t.x < 140 && t.z < 30 && t.z > -220) things.push([t.id, +t.x.toFixed(1), +t.z.toFixed(1), +(t.k || 1).toFixed(2), t.y || 0]); for (const h of s.homes) homes.push([+h.x.toFixed(1), +h.z.toFixed(1), h.ry, h.d.size, h.num]); for (const h of s.sol) sol.push([+h.x.toFixed(1), +h.z.toFixed(1), h.x1 - h.x0, h.z1 - h.z0, h.y1]); for (const h of s.walls) walls.push([+h.x.toFixed(1), +h.z.toFixed(1), h.ry, h.w, h.d, h.h]); }
    const L = []; XM.scene.traverse(q => { if (q.isLight) L.push([q.type, q.name, q.color.toArray().map(v => +v.toFixed(2)), q.intensity, q.castShadow]); });
    const lens = []; XM.scene.traverse(q => { if (q.isCamera) lens.push([q.type, q.near, q.far, q.fov]); });
    const w = []; XM.scene.traverse(q => { if (/park|sea|water|estuary/.test(q.name || '')) w.push([q.name, q.type, q.position.toArray().map(v => +v.toFixed(2)), q.visible]); });
    return { x0, z0, nx, nz, g, road, things, homes, sol, walls, L, lens, w, fog: XM.scene.fog && [XM.scene.fog.near, XM.scene.fog.far, XM.scene.fog.color.getHexString()], tm: [XM.renderer.toneMapping, XM.renderer.toneMappingExposure], cam: XM.camera && [XM.camera.near, XM.camera.far, XM.camera.fov], sqs: [...K.sq.values()].map(s => [s.i, s.j]), keys: Object.keys(XM).join() }; });
  fs.writeFileSync(OUT + 'probe.json', JSON.stringify(r)); log(JSON.stringify({ L: r.L, lens: r.lens, fog: r.fog, tm: r.tm, cam: r.cam, sqs: r.sqs, keys: r.keys, n: [r.things.length, r.homes.length, r.sol.length, r.walls.length] })); log(JSON.stringify(r.w).slice(0, 1800)); };
