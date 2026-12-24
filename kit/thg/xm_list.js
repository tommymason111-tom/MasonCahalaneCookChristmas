const kit = require('../floorw/kit2.js'), fs = require('fs');
module.exports = async (o) => { const { log, args } = o, place = args[0], pg = await kit.open({ ...o, place }); pg.on('pageerror', e => log('ERR ' + e.message));
  const r = await pg.evaluate(async () => { const T = XM.THREE, R = XM.room, B = new T.Box3(), D0 = XM.details, t0 = performance.now(); for (let i = 0; i < 9000 && !D0.ready && performance.now() - t0 < 45000; i++) { D0.update(1 / 60); if (i % 20 === 0) await new Promise(r => setTimeout(r)); }
    const L = (R.loose || []).filter(e => e && e.mesh).map(e => { B.setFromObject(e.mesh); if (B.isEmpty()) return e.name + " | EMPTY"; const s = B.getSize(new T.Vector3()), c = B.getCenter(new T.Vector3()); return [e.kind || e.type || '', e.name, e.remade || '-', c.toArray().map(v => +v.toFixed(3)).join(','), s.toArray().map(v => +v.toFixed(3)).join('x')].join(' | '); });
    L.length; const F = XM.items ? XM.items.items.map(i => i.type + ' ' + i.pos.toArray().map(v => v.toFixed(3)).join(',')) : [];
    const I = XM.renderer.info; return { loose: L, food: F, scale: R.scale, zones: R.zones, x: 1 }; });
  fs.writeFileSync(__dirname + '/out/xm_' + place + '.json', JSON.stringify(r, null, 1)); log('ok ' + r.loose.length); };
