// cb_lib.js: in Sandy Bay's clubhouse (or anywhere), with the neighbours there. CB.club(x, z, lookx, lookz): stood there, in the building's own metres
const L = require('./jc_lib.js'); exports.L = L;
exports.open = async (o, q = {}) => { const pg = await L.open(o, { place: 'sandybay', mode: 'roam', ...q });
  await pg.evaluate(async () => { const X = XM, T = X.THREE; window.SPEC = await import('./js/levels/clubspec.js'); window.CB = {
    async club(x, z, lx, lz, secs = 30) { const [px, pz] = SPEC.clubWorld(x, z), [ax, az] = SPEC.clubWorld(lx, lz), K = X.room.park; if (K.near && !(K.club && K.club.near)) await K.near(px, pz, 126); J.at(px, pz); J.at(px, pz, J.to(ax, az)); for (let i = 0; i < secs * 30 && !(K.club && K.club.near); i++) { X.sim(1 / 60); await J.w(10); J.at(px, pz); } J.at(px, pz, J.to(ax, az)); return !!(K.club && K.club.near); },
    async folk(n = 6, secs = 60) { for (let i = 0; i < secs * 20 && X.npc.on.length < n; i++) { X.sim(1 / 30); await J.w(15); } return X.npc.on.map(c => c.P.id); } }; });
  return pg; };
