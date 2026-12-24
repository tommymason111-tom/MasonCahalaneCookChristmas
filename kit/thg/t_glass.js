// which see-through bits are drawn one at a time. args: place
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o, pg = await kit.open({ ...o, place: args[0] });
  const r = await pg.evaluate(async () => { for (let i = 0; i < 5; i++) XM.sim(1 / 30); XM.renderer.render(XM.scene, XM.camera); const out = [], F = new Map(); for (const it of XM.items.items) it.obj.traverse(q => F.set(q, it.id || it.name || (it.def && it.def.name) || '?'));
    XM.scene.traverse(m => { if (!m.isMesh || !m.userData.glass) return; let vis = true; for (let q = m; q; q = q.parent) if (!q.visible) vis = false; out.push([m.parent.userData.thing, F.get(m) || 'no food', 'layer ' + m.layers.mask + '/' + m.parent.layers.mask, vis, m.material.uuid.slice(0, 4), m.parent.parent.name || m.parent.parent.type, Object.keys(m.parent.parent.userData).join()].join(' ')); });
    const C = {}; for (const l of out) C[l] = (C[l] || 0) + 1; return Object.entries(C).map(([k, v]) => v + ' ' + k); }); for (const l of r) log(l); };
