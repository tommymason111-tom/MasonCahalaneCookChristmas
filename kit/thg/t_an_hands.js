// hands hanging: standing and walking, front and side, close: t_an_hands.js H tag ids
const L = require('./t_an_lib.js');
module.exports = async (o) => { const { log, args } = o, [tag, ids] = args, pg = await L.open(o, 'sandybay', 'roam', ids.split(',').includes('tommy') ? 'lisa' : 'tommy'); await pg.evaluate(() => { AN.ln = AN.line(6); AN.gy = AN.ln.y; }); const I = ids.split(',');
  await pg.evaluate((n) => AN.sheet(190, 250, 8, n), I.length);
  for (const id of I) await pg.evaluate((id) => { const A = AN, c = A.who(id), l = A.ln, p = XM.player; A.only = [id]; for (const o of XM.cast) if (o !== c) o.rag.placeAt(l.x - 30, l.z, 0); c.rag.placeAt(l.x, l.z, l.an); c.state = 'idle'; A.quiet(); p.rig.position.set(l.x + Math.cos(l.an) * 2.5, 0, l.z - Math.sin(l.an) * 2.5); A.sim(100); const h = c.rag.height * 0.56;
    A.view(c, 0, 2.3, h, 24, id + ' stood'); A.view(c, 90, 2.3, h, 24); A.view(c, -90, 2.3, h, 24); c.goTo(l.bx, l.bz, 0.85); A.sim(100); let k = 0; for (const ph of [0.0, 0.25, 0.5, 0.75]) { let n = 0; while (Math.abs(((c.gait.ph - ph + 1.5) % 1) - 0.5) > 0.02 && n++ < 120) A.sim(1); A.view(c, 0, 2.3, h, 24, String(ph)); if (ph === 0.5) A.view(c, 90, 2.3, h, 24); } }, id);
  L.save(tag, await pg.evaluate(() => AN.done())); };
