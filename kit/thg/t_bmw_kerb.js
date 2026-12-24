// what's at the kerb outside each house, and what's solid there: t_bmw_kerb.js LABEL place
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o; const pg = await kit.open({ ...o, place: args[0] || 'sandybay' }); pg.on('pageerror', e => log('PAGE ERROR', String(e).slice(0, 300)));
  log(JSON.stringify(await pg.evaluate(() => { const R = XM.room, D = XM.driving, out = { sc: R.scale, bounds: R.bounds, outer: R.outer, roads: D.roads.slice(0, 6), ends: D.ends }; out.cars = D.cars.map(c => [c.id, +c.x.toFixed(2), +c.z.toFixed(2), +c.ry.toFixed(2)]);
    const z0 = Math.min(...D.cars.map(c => c.z)), zk = D.cars.find(c => c.id === 'ecosport').z; out.zk = zk; const f = (v) => +v.toFixed(2);
    out.block = (R.blockers || []).filter(b => b.z1 > zk - 3.5 && b.z0 < zk + 6 && b.x1 > -26 && b.x0 < 26 && !b.door).map(b => [f(b.x0), f(b.x1), f(b.z0), f(b.z1), b.y1 == null ? null : f(b.y1), b.car ? 'car' : b.park ? 'park' : '']);
    const N = R.nav, row = (z) => { let s = ''; for (let x = -20; x <= 20; x += 0.5) { const k = N.idx(x, z); s += k < 0 ? ' ' : N.free[k] ? '.' : '#'; } return f(z) + ' ' + s; }; out.nav = []; for (let z = zk - 5; z < zk + 5; z += 0.5) out.nav.push(row(z));
    const K = R.park; if (K && K.homesNear) out.homes = K.homesNear(0, 0, 45).map(h => [f(h.x), f(h.z), f(h.ry || 0), h.d && h.d.size && h.d.size.map(f)]);
    const P = K && K.sq ? [...K.sq.values()].flatMap(s => s.things.filter(t => Math.abs(t.x) < 26 && Math.abs(t.z - zk) < 6).map(t => [t.id, f(t.x), f(t.z)])) : []; out.things = P; return out; }), null, 0)); };
