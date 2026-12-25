// sw.js place wait order   a suit pressed WAIT seconds after he's in, live (_old) and new on one computer, at true speed: how long, and how many pictures, till he's in it and till all of it's there; then a second, different one 20 s later
const L = require('./jc_lib.js');
module.exports = async (o) => { const { log, args } = o, [place = 'sandybay', wait = '12', order = 'old,new'] = args;
  for (const which of order.split(',')) { const O = which.startsWith('old') ? { ...o, url: (q) => o.url(q).replace('/index.html', '/_old/index.html') } : o; let pg; try { pg = await L.open(O, { place, mode: 'roam', me: 'jimmy' }); } catch (e) { log(which, 'FAILED to open', String(e).slice(0, 300)); continue; }
    try { log(which, await pg.evaluate(async (wait) => { const G = XM.renderer; for (let i = 0; i < 400 && !XM.game.hero; i++) await J.w(30); if (J.xr) { await J.hands(); J.H.left.rest(); J.H.right.rest(); } const H = XM.game.hero, g = XM.room.gardenStart || XM.room.start, out = [], T = []; let last = performance.now(), n = 0, run = null; const a = last;
      const list = [['mighty', wait], ['snow', wait + 20]];
      await new Promise(done => { let end = 0; G.__jc(() => { if (end) return; const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t; const s = (t - a) / 1000; n++;
        if (list.length && s > list[0][1] && !run) { const id = list.shift()[0]; run = { id, t, n, at: {} }; const K = H.kits.get(id); run.was = K ? (K.ready ? 'ready' : 'going') : 'not begun'; H.pick(id); }
        J.at(g.x, g.z, s * 0.7); XM.sim(dt); G.render(XM.scene, XM.camera); T.push(performance.now() - t);
        if (run) { const see = (k, v) => { if (v && !run.at[k]) run.at[k] = ((performance.now() - run.t) / 1000).toFixed(2) + ' s ' + (n - run.n + 1) + ' pics'; }; see('in it', H.on === run.id); see('all of it', H.on === run.id && H.whole); if (run.at['all of it'] || (t - run.t) > 18000) { out.push(`${run.id} (${run.was}, ${run.n} pictures in): ${JSON.stringify(run.at)}`); run = null; if (!list.length) { end = 1; J.own(true); done(); } } } }); });
      T.sort((x, y) => x - y); return out.join(' | ') + ` | ${n} pictures, ${(n / ((performance.now() - a) / 1000)).toFixed(0)} a second, usual ${T[T.length >> 1].toFixed(1)}`; }, +wait)); } catch (e) { log(which, 'FAILED ' + String(e.stack || e).slice(0, 400)); }
    await pg.close().catch(() => {}); } };
