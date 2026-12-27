// Saves assets/food/<food>.webp (the pictures on the headset's signs) from tools/foodpics.html.   usage: LIB=<dir with three-0.170.0/package> node tools/foodpics.mjs
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), LIB = process.env.LIB;
const T = { '.js': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
pg.on('pageerror', e => console.log('PAGEERR', e.message));
await pg.route('https://cdn.jsdelivr.net/**', (rt) => { const m = rt.request().url().match(/(three@0\.170\.0|cannon-es@0\.20\.0)\/(.*)$/); return m ? rt.fulfill({ path: LIB + '/' + m[1].replace('@', '-') + '/package/' + m[2], contentType: 'text/javascript' }) : rt.abort(); });
await pg.goto(`http://localhost:${srv.address().port}/tools/foodpics.html`); await pg.waitForFunction(() => document.title === 'ready', null, { timeout: 240000 });
const pics = await pg.evaluate(() => window.PICS); fs.mkdirSync(path.join(root, 'assets/food'), { recursive: true });
for (const [id, url] of Object.entries(pics)) { fs.writeFileSync(path.join(root, 'assets/food', id + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(id); }
await b.close(); srv.close();
