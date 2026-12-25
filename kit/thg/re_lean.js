// re_lean.js LABEL: how far the world slides away when the real head leans over things. Behind the bar, in front of the strawberries; the customers' side; tables; a wall
const K = require('./re_kit.js');
module.exports = async (o) => { const { log, bad } = o, pg = await K.open(o, 'sandybay');
  log('club', await pg.evaluate(() => CLUB()));
  const one = (name, a, b, look, lx, lz) => pg.evaluate(async ([name, a, b, look, lx, lz]) => { const P = XM.player, out = { name }; await UP(); await TOC(a, b, look); await WALK(1.6); const C = (e) => SPEC.clubLocal(e.x, e.z).map(v => +v.toFixed(3)); out.stood = C(EYE()); const [wx, wz] = SPEC.clubWorld(look[0], look[1]); const e0 = EYE(), d0 = Math.hypot(wx - e0.x, wz - e0.z), ux = (wx - e0.x) / d0, uz = (wz - e0.z) / d0; out.flat = +d0.toFixed(3); out.lean = []; let was = 0;
    for (const L of [0.1, 0.2, 0.3, 0.45]) { const r0 = P.rig.position.clone(); window.R00 = window.R00 || null; if (!was) out.r0 = r0; await HEAD(ux * (L - was), 0, uz * (L - was), 24); was = L; await FR(6); const r1 = P.rig.position, e = EYE(); out.lean.push([L, +Math.hypot(r1.x - out.r0.x, r1.z - out.r0.z).toFixed(3), +((e.x - e0.x) * ux + (e.z - e0.z) * uz).toFixed(3)]); }
    await HEAD(-ux * was, 0, -uz * was, 24); await FR(6); const r2 = P.rig.position; out.after = +Math.hypot(r2.x - out.r0.x, r2.z - out.r0.z).toFixed(3); delete out.r0; return out; }, [name, a, b, look, lx, lz]);
  const { SPOT } = await pg.evaluate(async () => { const m = await import('./js/xmas/bar_spots.js'); return { SPOT: m.SPOT }; });
  const s = SPOT.strawberry; for (const [n, a, b, look] of [['strawberries', 4.93, s[2], [s[0], s[2]]], ['fridge', 5.2, 0.6, [4, 0.6]], ['bar, staff side', 4.93, -1.06, [5.96, -1.06]], ['bar, customers', 7.4, -1.06, [5.96, -1.06]]]) { const r = await one(n, a, b, look); log(JSON.stringify(r)); for (const [L, slid] of r.lean) if (slid > 0.01) log('NOT', n, 'lean', L, 'the world slides', slid); }
};
