// how true every grip's turn is (1 = its shape is kept), and how far the seen turn is from the meant one
const kit = require('../floorw/kit.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0], mode: 'roam' });
  const r = await pg.evaluate(async () => { const T = XM.THREE, U = (p) => { const s = document.querySelector('script[type=importmap]'); const m = s ? JSON.parse(s.textContent).imports : {}; const abs = new URL(p, location).href; for (const k in m) if (new URL(k, location).href === abs) return new URL(m[k], location).href; return abs; };
    const H = await import(U('js/hold.js')), C = await import(U('js/config.js')); const out = [];
    for (const t of Object.keys(C.FOODS)) for (const side of ['right', 'left']) { const h = H.holdTransform(t, side), n = h.q.length(), s = H.holdSpec(t); if (!s) { out.push([t, side, +n.toFixed(4), 'no spec']); continue; } if (!s.rest) { if (Math.abs(n - 1) > 1e-3) out.push([t, side, +n.toFixed(4), 'wrap']); continue; }
      const up = new T.Vector3(0, 1, 0), f = new T.Vector3().fromArray(s.fwd), sd = new T.Vector3().crossVectors(up, f), a = new T.Matrix4().makeBasis(sd, up, f), b = new T.Matrix4().makeBasis(new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, -1, 0)), q = new T.Quaternion().setFromRotationMatrix(b.multiply(a.invert())); if (s.tilt) q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), s.tilt)); if (side === 'left') q.set(q.x, -q.y, -q.z, q.w);
      out.push([t, side, +n.toFixed(4), 'rest', s.fwd.join(), s.tilt || 0, 'off by ' + (q.angleTo(h.q.clone().normalize()) * 57.3).toFixed(1)]); }
    const loose = (XM.game.loose ? XM.game.loose.list : []).filter(e => e.grip && e.grip.q && Math.abs(e.grip.q.length() - 1) > 1e-3).map(e => [e.name, e.grip.type, +e.grip.q.length().toFixed(4)]);
    return { out, loose, n: XM.game.loose && XM.game.loose.list.length }; });
  for (const l of r.out) log(l.join(' ')); log('loose off: ' + JSON.stringify(r.loose) + ' of ' + r.n); };
