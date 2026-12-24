// Nan's Captur in the game: from outside, from the driver's seat, on the move. args: place
const kit = require('../floorw/kit2.js'), fs = require('fs'), path = require('path');
module.exports = async (o) => { const { log, args, ctx } = o, place = args[0], who = +(args[1] || 0);
  // (the two that haven't come yet: Nan's stands in for them)
  await ctx.route(/\/js\/things\.js/, async (rt) => { const src = fs.readFileSync(path.join(process.env.ROOT, 'js/things.js'), 'utf8'); await rt.fulfill({ contentType: 'text/javascript', body: src.replace("S.fetch = null; })();", "S.fetch = null; for (const n of ['ecosport', 'juke']) for (const q of ['', '-in', '-steer', '-wheel']) if (T.has('captur' + q) && !T.has(n + q)) T.set(n + q, T.get('captur' + q)); })();") }); });
  const pg = await kit.open({ ...o, place }); pg.on('pageerror', e => log('ERR', String(e).slice(0, 300))); await pg.evaluate(require('./shot.js'));
  const r = await pg.evaluate(async (who) => { const X = XM, T = X.THREE, V = T.Vector3, D = X.driving, p = X.player, out = []; if (!D) return [['no driving']]; window.__draw.on = true; window.__nofade = true; const c = D.cars[who], sim = (s) => { for (let t = 0; t < s; t += 1 / 30) X.sim(1 / 30); }; sim(0.2);
    const loc = (x, y, z) => { const s = Math.sin(c.ry), k = Math.cos(c.ry); return new V(c.x + x * k + z * s, y, c.z - x * s + z * k); };
    out.push(['front', __shot(loc(2.6, 1.5, 4.4), loc(0, 0.7, 0), 640, 46)]); out.push(['back', __shot(loc(-2.8, 1.5, -4.2), loc(0, 0.7, 0), 640, 46)]); out.push(['door', __shot(loc(-1.9, 1.6, -0.4), loc(-0.2, 1.0, 0.3), 640, 60)]);
    p.rig.position.x += D.beside(c).x - p.head.x; p.rig.position.z += D.beside(c).z - p.head.z; sim(0.2); D.getIn(c); sim(0.2); const eye = p.head.clone(); out.push(['eye ' + eye.toArray().map(v => v.toFixed(2)), __shot(eye, loc(-0.365, 1.02, 2), 640, 80)]); out.push(['down', __shot(eye, loc(-0.2, 0.75, 0.9), 640, 80)]);
    p.flatMove.x = 0.8; p.flatMove.z = -1; sim(0.7); p.flatMove.x = p.flatMove.z = 0; const e2 = p.head.clone(); out.push(['turning', __shot(e2, loc(-0.365, 0.95, 1.2), 640, 70)]); out.push(['left', __shot(e2, loc(2, 1.1, 0.5), 640, 80)]); return out; }, who);
  r.forEach(([n, p], i) => { log(i, n); if (p) fs.writeFileSync(`${__dirname}/out/cap_${place}_${who}_${i}.jpg`, Buffer.from(p.split(',')[1], 'base64')); }); };
