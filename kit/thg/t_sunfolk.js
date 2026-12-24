// the family stood outdoors in the sun, facing it and with their backs to it: t_sunfolk.js LABEL
const kit = require('../floorw/kit2.js'), fs = require('fs');
module.exports = async (o) => { const { log, args } = o, S = process.env.SX, pg = await kit.open({ ...o, place: 'sandybay' }); pg.on('pageerror', e => log('PAGE ERROR', String(e).slice(0, 300)));
  for (const [nm, px, pz, off] of [['sun', +(args[0] || 0), +(args[1] || 12), 0], ['side', +(args[0] || 0), +(args[1] || 12), 1.3]]) {
    const r = await pg.evaluate(async ([nm, px, pz, off]) => { const T = XM.THREE, P = XM.player, R = XM.room; if (window.__draw) window.__draw.on = false; for (let i = 0; i < 4; i++) XM.sim(1 / 30);
      const sun = new T.Vector3(); XM.scene.traverse(q => { if (q.isDirectionalLight && q.castShadow) sun.copy(q.position).sub(q.target.position).normalize(); }); const a = Math.atan2(sun.x, sun.z) + off, f = [Math.sin(a), Math.cos(a)];
      const L = XM.cast.filter(c => c.rag), put = () => L.forEach((c, i) => { const s = (i - (L.length - 1) / 2) * 0.62; c.rag.placeAt(px + f[1] * s, pz - f[0] * s, a); });
      { P.x = px + f[0] * 5.5; P.z = pz + f[1] * 5.5; } put(); for (let i = 0; i < 6; i++) { XM.sim(1 / 30); put(); } for (let i = 0; i < 3; i++) XM.sim(1 / 60);
      const C = new T.PerspectiveCamera(30, 1500 / 520, 0.05, 900), y = (R.floorAt ? R.floorAt(px, pz) : 0); C.position.set(px + f[0] * 3.9, y + 1.45, pz + f[1] * 3.9); C.lookAt(px, y + 1.2, pz); C.updateMatrixWorld(true); C.updateProjectionMatrix(); const B = XM.renderer, rt = new T.WebGLRenderTarget(1500, 520, { samples: 4, colorSpace: T.SRGBColorSpace }); if (window.__draw) window.__draw.on = true;
      const vis = L.map(c => [c.id, +c.rag.root.x.toFixed(1), +c.rag.root.y.toFixed(2), +c.rag.root.z.toFixed(1), c.rag.mesh && c.rag.mesh.visible]); B.setSize(1500, 520, false); B.setPixelRatio(1); B.setRenderTarget(null); B.render(XM.scene, C); const u = B.domElement.toDataURL('image/jpeg', 0.92); rt.dispose(); return { vis, u, sun: sun.toArray().map(q => +q.toFixed(2)) }; }, [nm, px, pz, off]).catch(e => ({ err: String(e).slice(0, 400) }));
    if (r.err) { log(nm, r.err); continue; } fs.writeFileSync(process.env.WORK + '/../map/pics/folk_' + nm + '.jpg', Buffer.from(r.u.split(',')[1], 'base64')); log(nm, JSON.stringify(r.vis), 'sun', r.sun.join()); }
};
