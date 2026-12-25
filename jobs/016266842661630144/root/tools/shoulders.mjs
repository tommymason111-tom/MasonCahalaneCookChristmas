// Saves everyone's finished skin as the game makes it, but without js/shoulders.js (?shoulders=0), for tools/shoulders.py.
//   usage: LIB=<dir with three-0.170.0/package, cannon-es-0.20.0/package, meshoptimizer/package> node tools/shoulders.mjs <out dir> [id ...]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), LIB = process.env.LIB, [out, ...want] = process.argv.slice(2), ids = want.length ? want : 'tommy charli karen paul lisa michael sophie joan jimmy'.split(' ');
if (!out || !LIB) { console.log('usage: LIB=<dir> node tools/shoulders.mjs <out dir> [id ...]'); process.exit(1); } fs.mkdirSync(out, { recursive: true });
const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm' }, DIR = { three: 'three-0.170.0', 'cannon-es': 'cannon-es-0.20.0', meshoptimizer: 'meshoptimizer' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// (whoever's playing isn't one of the cast: jimmy's got from a second go, as tommy)
for (const [me, who] of [['jimmy', ids.filter(i => i !== 'jimmy')], ['tommy', ids.filter(i => i === 'jimmy')]]) { if (!who.length) continue;
  const pg = await (await b.newContext({ viewport: { width: 300, height: 300 } })).newPage(); pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.route('https://cdn.jsdelivr.net/**', rt => { const m = rt.request().url().match(/(three|cannon-es|meshoptimizer)@[\d.]+\/(.*)$/); return m ? rt.fulfill({ path: `${LIB}/${DIR[m[1]]}/package/${m[2]}`, contentType: 'text/javascript' }) : rt.abort(); }); await pg.route(/fonts\.(googleapis|gstatic)\.com/, rt => rt.abort());
  await pg.goto(`http://localhost:${srv.address().port}/index.html?go=1&me=${me}&place=sandybay&mode=roam&shoulders=0`); await pg.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 240000 });
  await pg.evaluate(() => { XM.look.render = () => {}; document.getElementById('play-flat').click(); }); await pg.waitForFunction(() => XM.allIn, null, { timeout: 240000, polling: 500 });
  for (const id of who) { const r = await pg.evaluate((id) => { const rag = XM.cast.find(c => c.id === id).rag, g = rag.mesh.geometry, A = g.attributes, u = ['L', 'R'].map(s => rag.defs.find(d => d.name === 'uArm' + s));
      const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, F = (a) => { const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k); return b64(f); };
      return { info: { names: rag.rig.spec.names, kH: rag.height / 1.68, h: rag.height, uA: u.map(d => [...d.a.toArray(), ...d.b.toArray()]) }, bin: { idx: b64(Uint32Array.from(g.index.array)), pos: F(A.position), si: F(A.skinIndex), sw: F(A.skinWeight) } }; }, id);
    for (const k in r.bin) fs.writeFileSync(path.join(out, `d_${id}_${k}.bin`), Buffer.from(r.bin[k], 'base64')); fs.writeFileSync(path.join(out, `d_${id}.json`), JSON.stringify(r.info)); console.log(id); }
  await pg.close(); }
await b.close(); srv.close();
