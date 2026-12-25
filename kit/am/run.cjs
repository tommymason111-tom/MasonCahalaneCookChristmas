// node game.cjs <url> <outprefix> <w> <h> <script.js>   — loads the game, clicks PLAY, runs the script (async fn body with `shot(name)`, `sim(sec)`, `ev(js)`)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = process.env.ROOT, LIB = '/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs';
const [url, out, w = '390', h = '844', scriptFile] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const XR = !!process.env.XR;
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; if (p === '/__iwer.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(fs.readFileSync(LIB + '/iwer/package/build/iwer.module.js')); return; } const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } if (XR && p.endsWith('index.html')) d = Buffer.from(String(d).replace(/<script type="module" src="\.\/js\/xmas\/menu\.js[^"]*"><\/script>/, '<script type="module">import { XRDevice, metaQuest3 } from "/__iwer.js"; const d = new XRDevice(metaQuest3); d.installRuntime({ forceInstall: true }); window.xrd = d;</script><script type="module" src="./js/xmas/menu.js"></script>')); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: +w < 800, isMobile: +w < 800 });
  pg.on('pageerror', e => console.log('PAGEERR', e.message, (e.stack || '').slice(0, 300))); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (!/404|GPU stall|swiftshader/i.test(t)) console.log(m.type().toUpperCase(), t.slice(0, 300)); } });
  await pg.route('https://cdn.jsdelivr.net/**', async (rt) => { const u = rt.request().url(); let m;
    if ((m = u.match(/three@0\.170\.0\/(.*)$/))) return rt.fulfill({ path: LIB + '/three-0.170.0/package/' + m[1], contentType: 'text/javascript' });
    if ((m = u.match(/cannon-es@0\.20\.0\/(.*)$/))) return rt.fulfill({ path: LIB + '/cannon-es-0.20.0/package/' + m[1], contentType: 'text/javascript' });
    if ((m = u.match(/meshoptimizer@0\.22\.0\/(.*)$/))) return rt.fulfill({ path: LIB + '/meshoptimizer/package/' + m[1], contentType: 'text/javascript' });
    return rt.abort(); });
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, rt => rt.abort());
  if (process.env.SEED) await pg.addInitScript((s) => { let x = +s >>> 0 || 1; Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }, process.env.SEED);
  await pg.goto(`http://localhost:${srv.address().port}${url}`);
  await pg.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 600000 });
  const cdp = await pg.context().newCDPSession(pg);
  const shot = async (name) => { const s = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out + name + '.png', Buffer.from(s.data, 'base64')); };
  const ev = (js, a) => pg.evaluate(js, a);
  const sim = (sec) => pg.evaluate((s) => { for (let i = 0; i < Math.round(s * 30); i++) XM.sim(1 / 30); if (XM.look) { XM.look.setEnabled(!!(window.__quality && window.__quality.state.post)); XM.look.render(XM.scene, XM.camera); } else XM.renderer.render(XM.scene, XM.camera); }, sec);
  if (XR) { console.log('XRDBG', await pg.evaluate(async () => [!!window.xrd, !!navigator.xr, navigator.xr && await navigator.xr.isSessionSupported('immersive-vr'), document.getElementById('enter-vr').outerHTML.slice(0,120)].join(' '))); await pg.waitForFunction(() => !document.getElementById('enter-vr').hidden, null, { timeout: 90000, polling: 500 }); await pg.evaluate(() => document.getElementById('enter-vr').click()); await pg.waitForTimeout(1500); }
  else { await pg.evaluate(() => { document.getElementById('play-flat').click(); XM.renderer.setAnimationLoop(null); }); await pg.waitForTimeout(300); }
  try { await (new Function('shot', 'sim', 'ev', 'pg', 'require', 'return (async () => {' + fs.readFileSync(scriptFile, 'utf8') + '})()'))(shot, sim, ev, pg, require); } catch (e) { console.log('SCRIPTERR', e.message); }
  await b.close(); srv.close();
});
