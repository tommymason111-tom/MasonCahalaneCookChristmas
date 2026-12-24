// the tub's shapes by themselves (no house)
const fs = require('fs'), S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad';
module.exports = async (o) => { const { ctx, log, url, bad } = o; const pg = await ctx.newPage(); pg.on('pageerror', e => log('PAGEERR', e.message, (e.stack || '').slice(0, 400))); pg.on('console', m => { if (m.type() !== 'log') log(m.type(), m.text().slice(0, 300)); });
  const map = fs.readFileSync(process.env.ROOT + '/index.html', 'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0];
  await pg.route('**/__radar.html', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><base href="/">${map}<body style="margin:0"><script type="module">
import * as THREE from 'three'; import * as things from './js/things.js'; import { shapes, miniBar, wrapper } from './js/xmas/chocshapes.js'; import { tubMesh, tubLabel } from './js/xmas/herotub.js';
try { await things.load('sandybay'); const T0 = performance.now(); const A = shapes('selectbox'), t1 = performance.now(), B = shapes('nantub'), t2 = performance.now(), C = shapes('celebtub'), t3 = performance.now();
window.INFO = [A, B, C].map((s, i) => [s.kind, 'body', s.body.index.count / 3, 'lid', s.lid.index.count / 3, 'heap', s.heap ? s.heap.index.count / 3 : 0, 'n', s.n, 'high', s.high.toFixed(4), 'rim', s.rim.toFixed(4), 'lidY', s.lidY, 'ms', [t1 - T0, t2 - t1, t3 - t2][i].toFixed(1)].join(' '));
if (window.__draw) window.__draw.on = true; const W = 1500, H = 1100, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); document.body.appendChild(R.domElement); const sc = new THREE.Scene(); sc.background = new THREE.Color(0xb9b2a4); sc.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 2.2)); const d = new THREE.DirectionalLight(0xfff2dd, 1.8); d.position.set(1, 3, 1.5); sc.add(d);
const put = (m, x, y, z, k = 1.6, rx = 0, ry = 0) => { m.position.set(x, y, z); m.scale.setScalar(k); m.rotation.set(rx, ry, 0); sc.add(m); return m; };
[[A, 1.6], [B, 1.52], [C, 1.6]].forEach(([s, k], i) => { const x = (i - 1) * 0.36; put(new THREE.Mesh(s.body, s.mat), x, 0, 0, k); if (s.heap) put(new THREE.Mesh(s.heap, s.heapMat), x, 0, 0, k); put(new THREE.Mesh(s.lid, s.mat), x, -0.02, 0.3, k); put(new THREE.Mesh(s.lid, s.mat), x + 0.02, 0.04, -0.32, k, -2.2); 
  const half = s.body.clone(); });
put(tubMesh(), -0.72, 0, 0); for (let i = 0; i < 6; i++) put(miniBar(i), -0.78 + (i % 2) * 0.09, 0.0, 0.18 + (i >> 1) * 0.05, 1.6); put(wrapper(), -0.72, 0, 0.34, 1.6);
// one with only a third left
{ const g = new THREE.BufferGeometry(); for (const k in A.body.attributes) g.setAttribute(k, A.body.attributes[k]); g.setIndex(A.body.index); g.setDrawRange(0, A.base + A.upto[14]); put(new THREE.Mesh(g, A.mat), 0.72, 0, 0); }
const cam = new THREE.PerspectiveCamera(34, W / H, 0.01, 20); cam.position.set(0, 1.15, 1.25); cam.lookAt(0, 0, 0.02); R.render(sc, cam); window.P1 = R.domElement.toDataURL('image/jpeg', 0.92);
cam.position.set(-0.15, 0.42, 0.42); cam.lookAt(-0.18, 0, 0); cam.fov = 40; cam.updateProjectionMatrix(); R.render(sc, cam); window.P2 = R.domElement.toDataURL('image/jpeg', 0.92);
cam.position.set(0.5, 0.42, 0.42); cam.lookAt(0.5, 0, 0); R.render(sc, cam); window.P3 = R.domElement.toDataURL('image/jpeg', 0.92); window.L = tubLabel().image.toDataURL('image/png'); window.DONE = 1; } catch (e) { window.DONE = String(e.stack || e); }
</script>` }));
  await pg.goto(url().replace('index.html', '__radar.html')); await pg.waitForFunction(() => window.DONE, null, { timeout: 80000 }); const r = await pg.evaluate(() => [DONE, window.INFO]); log(JSON.stringify(r, null, 1)); for (const k of ['P1', 'P2', 'P3', 'L']) { const u = await pg.evaluate(k => window[k], k); if (u) fs.writeFileSync(`${S}/radarw/${k}.${k === 'L' ? 'png' : 'jpg'}`, Buffer.from(u.split(',')[1], 'base64')); } };
