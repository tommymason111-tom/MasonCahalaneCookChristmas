// how somebody looks doing each bit of it: Karen's horror and her cloth, Sophie down low, Nan eating one: t_ff_who.js LABEL place
const kit = require('../floorw/kit2.js'), fs = require('fs'), S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ffp'; fs.mkdirSync(S, { recursive: true });
module.exports = async (o) => { const { log, args } = o, place = args[0] || 'sandybay'; const pg = await kit.open({ ...o, place, mode: 'roam' }); pg.on('pageerror', e => log('PAGE ERROR', String(e).slice(0, 400))); await require('./ff_page.js')(pg);
  const r = await pg.evaluate(async () => { const X = FFX, F = X.F, G = X.G, H = G.life.habits, out = []; X.at(6.6, -2.4); X.run(1);
    const cam = (id, c, dy = 0.9, k = 0.7) => { const r = c.rag, y = r.yaw + k, b = r.rootFloor(); out.push([id, X.pic(r.root.x + Math.sin(y) * 2.4, b + 1.3, r.root.z + Math.cos(y) * 2.4, r.root.x, b + dy, r.root.z, 460, 560, 50)]); };
    const put = (c, x, z) => { H.stop(c); G.life.release(c); c.state = 'idle'; c.path = null; c.rag.placeAt(x, z, Math.atan2(X.P.head.x - x, X.P.head.z - z)); };
    const S2 = G.who('sophie'), K = G.who('karen'), N = G.who('joan'); put(S2, 6.6, 0.4); put(G.who('jimmy'), 5.6, 0.2); put(G.who('charli'), 7.6, 0.2); put(K, 4.6, 0.9); X.run(0.3);
    let n = 0; while (!F.on && n < 12) { X.toss(); X.run(0.7); n++; } F.len = 16; const seen = {}; let nan = 0;
    X.run(90, 1 / 30, () => { const f = F.F.find(q => q.c === S2); if (f) for (const k of ['duck', 'got', 'low']) if (f[k] > 0.85 && !seen[k]) { seen[k] = 1; cam('w_sophie_' + k, S2); }
      if (K.habit && K.habit.kind === 'ffHorror' && K.t - K.habit.t0 > 1.2 && !seen.h) { seen.h = 1; cam('w_karen_horror', K, 1.1); } if (K.habit && K.habit.kind === 'ffWipe' && K.t - K.habit.t0 > 1.2 && (seen.w || 0) < 2 && K.habit !== seen.wh) { seen.wh = K.habit; seen.w = (seen.w || 0) + 1; cam('w_karen_wipe' + seen.w, K, 0.6); }
      if (F.phase === 'on' && !nan && F.t - F.t0 > 5 && F.kinds) { nan = 1; const it = F.spawn('mincepie', N.rag.root.clone().add(new X.T.Vector3(0.3, 0.6, 0.3))); it.heldBy = null; it.vel.set(0, -1, 0); F.air.push(it.thrower = { it, f: F.F[0], by: F.F[0].c.id, t: 0, hit: true, dud: true, real: false, seen: new Set(), fade: 0 }); }
      if (N.habit && N.habit.kind === 'ffNibble' && N.t - N.habit.t0 > 1.4 && !seen.n) { seen.n = 1; cam('w_nan_eats', N, 0.9, 0.5); } return F.on; });
    return { out, seen: Object.keys(seen).join(), max: X.maxT.toFixed(1) + ' ' + X.maxAt, by: X.byS(), says: X.says.filter(s => /karen|joan/.test(s)).join(' | ') }; });
  for (const [n, u] of r.out) fs.writeFileSync(`${S}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); r.out = r.out.map(q => q[0]).join(); log('who', JSON.stringify(r)); await pg.close(); };
