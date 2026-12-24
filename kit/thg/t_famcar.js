// how far the family can walk (the walking map), and whether they come to a car stood outside Nan's; and what one looks like sat in it
const K = require('./t_cops_kit.js');
module.exports = async (o) => { const { log } = o, pg = await K.open(o, {});
  log(JSON.stringify(await pg.evaluate(async () => { const X = XM, D = X.driving, N = X.room.nav, out = {}; out.nav = [N.x0, N.z0, N.x0 + N.nx * N.cell, N.z0 + N.nz * N.cell, N.cell]; out.bounds = X.room.bounds; out.outer = X.room.outer; X.dream.hurt = () => {};
    const row = (x) => { let s = ''; for (let z = N.z0 + 0.2; z < N.z0 + N.nz * N.cell; z += 0.5) { const k = N.idx(x, z); s += k >= 0 && N.free[k] ? '.' : '#'; } return s; }; out.rows = [-12, -8, -4, -2, 0, 2, 4, 6, 8, 12].map(x => x + ' ' + row(x));
    const c = D.now; out.car = c && [c.id, c.x, c.z]; c.x = 1; c.z = 8.6; c.ry = Math.PI / 2; c.v = 0; c.set(); T.step(0.2); const L = X.cast.filter(q => q.id !== 'tommy'); out.at = L.map(q => q.id + ' ' + q.rag.root.x.toFixed(1) + ',' + q.rag.root.z.toFixed(1) + ' ' + q.state + ' ' + q.rag.mode);
    for (const q of L) { X.game && X.game.life && X.game.life.release(q); q.state = 'idle'; q.life = { k: 'none', until: 1e9 }; q.goTo(c.x + 1, c.z - 1.6, 1.5); } out.path = L.map(q => q.id + ' ' + (q.path ? q.path.length : 'none')); const track = [];
    for (let i = 0; i < 6; i++) { T.step(5, () => { c.v = 0; }); track.push(L.map(q => q.rag.root.x.toFixed(1) + ',' + q.rag.root.z.toFixed(1) + (q.state === 'walk' ? 'w' : '')).join(' ')); } out.track = track; return out; }), null, 1)); };
