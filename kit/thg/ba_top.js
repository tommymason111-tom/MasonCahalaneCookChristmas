// the counter from above and from standing, lids shut then open
module.exports = async (o) => { const pg = await require('./ba_kit.js').up(o, { pics: true }); if (!(await pg.evaluate(() => !!B.H))) o.bad.push('no hands');
  const T = { top1: ['W(3.92,2.05,-1.55)', 'W(3.90,1.03,-1.5501)', 62], top2: ['W(3.92,2.05,-2.6)', 'W(3.90,1.03,-2.6001)', 62], top4: ['W(3.92,2.05,-6.9)', 'W(3.90,1.03,-6.9001)', 62], eye1: ['W(4.62,1.62,-1.7)', 'W(3.9,1.1,-1.65)', 88], eye4: ['W(4.62,1.62,-7.0)', 'W(3.9,1.1,-7.0)', 88] };
  const go = async (s) => { for (const k in T) await pg.snap(k + s, `EYES({ W: 1100, HH: 800, fov: ${T[k][2]}, from: ${T[k][0]}, at: ${T[k][1]} })`); };
  await go(''); await pg.evaluate(async () => { for (const k in B.H.lids) B.H.lids[k].open(); await FR(80); }); await pg.snap('eye1o', `EYES({ W: 1100, HH: 800, fov: 88, from: ${T.eye1[0]}, at: ${T.eye1[1]} })`); await pg.snap('eye4o', `EYES({ W: 1100, HH: 800, fov: 88, from: ${T.eye4[0]}, at: ${T.eye4[1]} })`); };
