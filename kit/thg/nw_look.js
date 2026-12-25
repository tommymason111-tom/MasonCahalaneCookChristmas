// the wardrobes at Tewkes Road's two bedrooms, from the middle of each room, with every tall wardrobe door's place. nw_look.js LABEL place
const K = require('./wl_kit.js');
module.exports = async (o) => { const { log, args } = o, place = args[0] || 'tewkes', pg = await K.open(o, place);
  const r = await pg.evaluate((place) => { const out = { pics: {} }, B = new XM.THREE.Box3(), R = XM.room, w = XM.game.extras.by.wardrobe; out.ways = w && w.ways.map(c => [c.x, c.z, c.nx, c.nz, c.w].map(v => +v.toFixed(2)));
    out.d = (R.doors || []).filter(d => d.group && /wardrobe/i.test(d.name || '')).map(d => { d.group.updateWorldMatrix(true, false); if (d.box) B.copy(d.box).applyMatrix4(d.group.matrixWorld); else B.setFromObject(d.group); return [d.name, ...[B.min.x, B.max.x, B.min.z, B.max.z, B.min.y, B.max.y].map(v => +v.toFixed(2))].join(' '); });
    const V = place === 'tewkes' ? { spare_door: [[1.2, 1.62, -2.75], [0.9, 1.3, -6.5]], spare_far: [[4.4, 1.62, -3.0], [0.6, 1.3, -6.0]], spare_front: [[2.0, 1.62, -4.4], [0.2, 1.3, -5.4]], nan_door: [[0.8, 1.62, -8.6], [4.4, 1.3, -7.0]], nan_far: [[0.8, 1.62, -10.4], [4.0, 1.2, -6.9]] } : {};
    for (const [n, [f, a]] of Object.entries(V)) out.pics[n] = W.pic(1000, 640, f, a, 78); return out; }, place);
  for (const [k, u] of Object.entries(r.pics)) K.save('nw_' + place + '_' + k, u); log(JSON.stringify(r.ways)); for (const d of r.d) log(d); };
