// the coffee machine and the stretch of counter to its left
module.exports = async (o) => { const pg = await require('./ba_kit.js').up(o, { pics: true });
  for (const [n, f, a, v] of [['cof1', [4.75, 1.62, -7.2], [3.95, 1.25, -7.6], 52], ['cof2', [4.5, 1.45, -7.35], [4.1, 1.28, -7.58], 45], ['top5', [3.95, 2.0, -5.7], [3.92, 1.03, -5.7001], 52], ['top6', [3.95, 2.0, -0.3], [3.92, 1.03, -0.3001], 52]]) await pg.snap(n, `EYES({ W: 1100, HH: 800, fov: ${v}, from: W(${f}), at: W(${a}) })`); };
