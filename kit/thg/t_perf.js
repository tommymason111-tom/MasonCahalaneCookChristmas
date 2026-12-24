// how much there is to draw from a dozen places in a house: args: place. (run on two versions to compare)
const kit = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args } = o, place = args[0], pg = await kit.open({ ...o, place });
  const r = await pg.evaluate(async () => { const T = XM.THREE, R = XM.room, t0 = performance.now(); for (let i = 0; i < 9000 && XM.details && !XM.details.ready && performance.now() - t0 < 45000; i++) { XM.details.update(1 / 60); if (i % 20 === 0) await new Promise(r => setTimeout(r)); }
    if (window.__draw) window.__draw.on = true; const ren = XM.renderer, cam = new T.PerspectiveCamera(95, 1, 0.05, XM.room.far || 200), rt = new T.WebGLRenderTarget(64, 64), out = [], z = R.zones || {}, pts = []; XM.sim(1 / 60);
    for (const [n, b] of Object.entries(z)) if (b && b.x0 !== undefined) pts.push([n, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]); pts.unshift(['start', R.start.x, R.start.z]);
    let C = 0, G = 0, most = [0, 0]; for (const [n, x, zz] of pts) { const y = (R.floorAt ? R.floorAt(x, zz) || 0 : 0) + 1.6; let c = 0, t = 0; for (let k = 0; k < 4; k++) { cam.position.set(x, y, zz); cam.rotation.set(0, k * Math.PI / 2, 0); cam.updateMatrixWorld(true); ren.info.autoReset = false; ren.info.reset(); ren.setRenderTarget(rt); ren.render(XM.scene, cam); ren.setRenderTarget(null); c = Math.max(c, ren.info.render.calls); t = Math.max(t, ren.info.render.triangles); } C += c; G += t; if (t > most[1]) most = [c, t, n]; out.push(`${n} ${c}/${Math.round(t / 1000)}k`); }
    const m = ren.info.memory; return { n: pts.length, avgCalls: Math.round(C / pts.length), avgTris: Math.round(G / pts.length / 1000) + 'k', most: most.join(' '), mem: { g: m.geometries, t: m.textures }, out: out.join(', ') }; });
  log(JSON.stringify(r)); };
