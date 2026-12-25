// jn_start4.js LABEL place mode : a start-up that also looks whether what 2.104.0 brings is there and can be touched, and starts again
const L = require('./jc_lib.js');
module.exports = async (o) => { const { log, args, bad } = o, place = args[0] || 'sandybay', mode = args[1] || 'roam'; const pg = await L.open(o, { place, mode, me: 'tommy' }); pg.on('pageerror', () => bad.push('page error'));
  log(await pg.evaluate(async () => { const G = XM.game, r = {}; for (let i = 0; i < 500 && !(G.antics && G.antics.ready && G.moving && G.extras && G.extras.by && G.extras.by.mincepie && G.extras.by.glue); i++) { await J.run(0.2); await J.w(50); } r.antics = !!(G.antics && G.antics.ready); r.moving = G.moving ? (G.moving.all || []).length : null; r.extras = G.extras && G.extras.by ? Object.keys(G.extras.by).join(' ') : null; r.traffic = !!(XM.traffic && XM.traffic.ready); await J.run(6); await J.w(200); await J.run(4);
    // each moving part found on its model?
    if (G.moving && G.moving.all) { const by = {}; for (const P of G.moving.all) { const k = (P.s && P.s.id || '?') + ':' + P.T.name; by[k] = (by[k] || 0) + 1; } r.parts = by; } return JSON.stringify(r); }));
  log(await pg.evaluate(async () => { const r = {}; await window.__app.again(); XM.renderer.setAnimationLoop(null); await J.run(6); r.again = XM.cast.length; r.antics = !!XM.game.antics; r.moving = !!XM.game.moving; r.nowhere = XM.cast.some(c => !isFinite(c.rag.root.x)); return 'again ' + JSON.stringify(r); }));
};
