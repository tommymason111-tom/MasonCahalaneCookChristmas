// t_gn_lie.js: the guns lying about: where they are, and what they look like. args: out.jpg
const K = require('./gn_kit.js');
module.exports = async (o) => { const { log, args } = o, pg = await K.open(o); const tall = (process.env.DEV || 'iphone') === 'iphone';
  log(JSON.stringify(await pg.evaluate(async () => { const X = XM, d = X.dream, G = d.guns, L = G.lying.L, out = {}; G.away(); T.step(0.2); out.at = L.map(q => [q.id, Math.round(q.x), Math.round(q.z), q.set ? 1 : 0]);
    // the four near where it began, from where you'd be
    const P = X.player, c = X.driving.cars[2]; const look = (q, r, pitch = -0.2) => { let b = null; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (X.room.park.clear(x, z) > 0.4 && G.hits.cast(new T.V(x, 1.5, z), q.p.clone().sub(new T.V(x, 1.5, z)).normalize(), r).what !== 'home') { b = [x, z, a]; break; } } if (!b) b = [q.x, q.z + r, 0]; T.to(b[0], b[1], b[2] - 0, pitch); };
    const near = L.filter(q => q.set && q.d < 60).sort((a, b) => a.d - b.d); T.to(c.x, c.z + 2, c.ry + Math.PI, -0.05); await T.pic('from where it began');
    for (const q of near.slice(0, 3)) { look(q, 9); T.step(0.4); await T.pic(q.id + ' 9 m off'); look(q, 2.2, -0.3); T.step(0.4); await T.pic(q.id + ' pointed at'); }
    const f = async (id, n) => { const q = L.filter(q => q.id === id)[n || 0]; if (!q) return; T.to(q.x, q.z + 3, 0); for (let i = 0; i < 60 && !q.set; i++) { T.step(0.1); await new Promise(r => setTimeout(r, 60)); } for (let i = 0; i < 12; i++) { T.step(0.2); await new Promise(r => setTimeout(r, 80)); } if (!q.set) { out['not ' + id + n] = 1; return; } look(q, 2.4, -0.3); T.step(0.4); await T.pic(id + ' at ' + Math.round(q.x) + ',' + Math.round(q.z)); out[id + n] = [+q.y.toFixed(2), +X.room.park.ground(q.x, q.z).toFixed(2)]; };
    await f('shotgun', 0); await f('raygun', 0); await f('minigun', 0); await f('pistol', 0); await f('rpg', 0); return out; })));
  await K.sheet(o, pg, args[0], tall ? 5 : 3, tall ? 330 : 560); };
