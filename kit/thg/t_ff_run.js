// one food fight, start to finish: t_ff_run.js LABEL place mode seed
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args, bad } = o, place = args[0] || 'sandybay', mode = args[1] || 'roam'; const pg = await kit.open({ ...o, place, mode }); pg.on('pageerror', e => { log('PAGE ERROR', String(e).slice(0, 400)); bad && bad('page error'); }); pg.on('console', m => { if (/food fight/.test(m.text())) log('CONSOLE', m.text().slice(0, 500)); });
  log('fight object', await require('./ff_page.js')(pg));
  const r = await pg.evaluate(async ([place, mode]) => { const X = FFX, F = X.F, P = X.P, R = XM.room; const lo = place === 'sandybay' ? [6.6, -2.4] : [-2.6, -3.2]; X.at(...lo); 
    if (mode === 'roam') { const near = ['jimmy', 'charli', 'paul', 'tommy', 'sophie', 'lisa'].map(i => X.G.who(i)).filter(Boolean); X.run(2); }
    else { X.run(6); }
    const start = X.snap(); const o = {}; o.before = XM.cast.map(c => c.id + ' ' + Math.hypot(c.rag.root.x - P.head.x, c.rag.root.z - P.head.z).toFixed(1)).join(', ');
    const tosses = []; for (let i = 0; i < 8 && !F.on; i++) { X.toss(); X.run(1.2); tosses.push([+F.t.toFixed(1), F.log.map(q => q[1]).join('+'), F.phase, +F.brew || 0]); } o.tosses = JSON.stringify(tosses);
    o.who = F.F.map(f => f.c.id).join(); o.len = F.len; const kinds = {}; const st = {}; let t0 = F.t, spots = {};
    X.run(120, 1 / 30, () => { for (const f of F.F) { st[f.c.id] = st[f.c.id] || {}; st[f.c.id][f.st] = (st[f.c.id][f.st] || 0) + 1; if (f.spot) spots[f.c.id + ' ' + f.spot.x.toFixed(1) + ',' + f.spot.z.toFixed(1) + ' hide' + f.spot.hide + (f.spot.bad ? ' BAD' : '')] = 1; } kinds[F.phase] = (kinds[F.phase] || 0) + 1; return F.on; });
    o.took = F.t - t0; o.phases = JSON.stringify(Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, +(v / 30).toFixed(1)]))); o.st = JSON.stringify(st); o.spots = Object.keys(spots).join(' | '); o.throws = X.throws; o.result = F.result; o.maxLoose = X.maxLoose; o.avg = (X.tms / X.n).toFixed(3); o.max = X.maxT.toFixed(1) + ' ' + X.maxAt; o.nanTarget = !!X.nanTarget;
    o.says = X.says.join(' | '); o.log = X.log.map(q => q.join(' ')).join(' | '); o.score = JSON.stringify([...F.score]); X.run(3); o.after = JSON.stringify(X.snap()); o.air = F.air.length; o.items = XM.items.items.length; o.cool = F.cool; return o; }, [place, mode]);
  for (const k in r) log(k, r[k]); await pg.close(); };
