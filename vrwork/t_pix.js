// the same pictures from the same spots, every time: chance seeded, the house as it stands the moment it's ready (food out, nobody in yet). args: tag place [tier]
// pix/<tag>/<place>_<n>.png; then node pixcmp.py <tagA> <tagB>
const fs = require('fs');
module.exports = async ({ ctx, fresh, url, log, bad, args }) => {
  const [tag, place = 'sandybay', q = 'medium'] = args, OUT = `${__dirname}/pix/${tag}`; fs.mkdirSync(OUT, { recursive: true });
  await ctx.addInitScript(() => { let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__reseed = (n) => { s = n; };
    // (stopped in the very moment the page says it's ready, before the loop's first turn, and time stood still)
    new MutationObserver((_, ob) => { if (document.body && document.body.classList.contains('ready') && window.XM && !window.__stop) { window.__stop = 1; XM.renderer.setAnimationLoop(null); ob.disconnect(); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  // (three.js's own ids come off the same dice: given dice of their own, or whatever's downloading changes what the house rolls)
  const lib = '/tmp/xm/libs/three-0.170.0/package/build/three.module.js', src = fs.readFileSync(lib, 'utf8').replace(/const d([0-3]) = Math\.random\(\)/g, 'const d$1 = __idRandom()');
  await ctx.route(/three@0\.170\.0\/build\/three\.module\.js/, (rt) => rt.fulfill({ body: src, contentType: 'text/javascript' })); await ctx.addInitScript(() => { const r = Math.random; let k = 7; window.__idRandom = () => { k = (Math.imul(k, 1664525) + 1013904223) >>> 0; return k / 4294967296; }; });
  const pg = await fresh(); await pg.goto(url(`?go=1&q=${q}&me=tommy&place=${place}&mode=roam`));
  await pg.waitForFunction(() => !!window.__stop, null, { timeout: 240000, polling: 20 });
  const r = await pg.evaluate(async () => { const { renderer: R, scene, room, THREE: T, cast } = XM, W = 720, H = 480, rt = new T.WebGLRenderTarget(W, H, { samples: 0 }); rt.texture.colorSpace = T.SRGBColorSpace; rt.isXRRenderTarget = true; const out = [], cam = new T.PerspectiveCamera(80, W / H, 0.05, 120);
    for (const c of cast) c.rag.group.visible = false; for (const o of scene.children) if (o.isSprite) o.visible = false; if (XM.teddy && XM.teddy.group) XM.teddy.group.visible = false; if (XM.teddy) for (const k of ['mesh', 'root', 'obj']) if (XM.teddy[k] && XM.teddy[k].isObject3D) XM.teddy[k].visible = false;
    const z = room.zones || {}, spots = []; for (const [k, v] of Object.entries(z)) if (v && isFinite(v.x0)) { const x = (v.x0 + v.x1) / 2, zz = (v.z0 + v.z1) / 2; for (const yaw of [0.7, 3.8]) spots.push([k, x, zz, yaw]); }
    { let T0 = 50000; performance.now = () => T0; Date.now = () => 1766000000000 + T0; window.__tick = () => { T0 += 50; }; } __reseed(777); const S = room.start; spots.push(['start', S.x, S.z, S.yaw], ['start2', S.x, S.z, S.yaw + 2]); const oc = R.xr.enabled, old = R.getRenderTarget();
    for (const [k, x, zz, yaw] of spots) { const y = (room.floorAt ? room.floorAt(x, zz) || 0 : 0) + 1.55; cam.position.set(x, y, zz); cam.rotation.set(-0.15, yaw, 0, 'YXZ'); cam.updateMatrixWorld(); room.camera = cam; __reseed(99); for (let i = 0; i < 40; i++) { __tick(); room.update && room.update(0.05); } R.xr.enabled = false; R.setRenderTarget(rt); R.clear(); R.render(scene, cam); const calls = R.info.render.calls, px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(old); R.xr.enabled = oc;
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); for (let q = 0; q < H; q++) im.data.set(px.subarray((H - 1 - q) * W * 4, (H - q) * W * 4), q * W * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); out.push([k + '_' + Math.round(yaw * 10), calls, c.toDataURL('image/png')]); }
    return { out, cast: cast.length, items: XM.items.items.length }; });
  for (const [k, , d] of r.out) fs.writeFileSync(`${OUT}/${place}_${k}.png`, Buffer.from(d.split(',')[1], 'base64')); log(tag, place, q, r.out.length, 'pictures; people in', r.cast, 'food', r.items, '| draws', r.out.map(([k, c]) => k + ' ' + c).join(', '));
};
