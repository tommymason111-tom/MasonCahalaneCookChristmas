// ROOT=<dir> node memprof.cjs <place> <mode> <me> [visits=1] : loads the game as an iPhone 15 Pro Max would, says what memory it holds
const { chromium, devices } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os'); const { execSync } = require('child_process');
const root = process.env.ROOT, LIB = '/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs';
const [place = 'sandybay', mode = 'roam', me = 'tommy', visits = '1'] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(root, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
const MB = (b) => Math.round(b / 1048576);
srv.listen(0, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-')); const ip = devices['iPhone 15 Pro Max'];
  const ctx = await chromium.launchPersistentContext(dir, { ...ip, defaultBrowserType: undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--expose-gc'] });
  await ctx.addInitScript(fs.readFileSync(__dirname + '/track.js', 'utf8'));
  await ctx.route('https://cdn.jsdelivr.net/**', (rt) => { const u = rt.request().url(); const m = u.match(/(three|cannon-es|meshoptimizer)@[\d.]+\/(.*)$/); const d = { three: 'three-0.170.0', 'cannon-es': 'cannon-es-0.20.0', meshoptimizer: 'meshoptimizer' }; return m ? rt.fulfill({ path: `${LIB}/${d[m[1]]}/package/${m[2]}`, contentType: m[2].endsWith('.wasm') ? 'application/wasm' : 'text/javascript' }) : rt.abort(); });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, rt => rt.abort());
  // the real memory of this browser's own processes (its pictures and "graphics chip" memory are all in there)
  const kids = () => { const by = {}; for (const d of fs.readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; try { const st = fs.readFileSync(`/proc/${d}/stat`, 'utf8'); const pp = st.slice(st.lastIndexOf(')') + 2).split(' ')[1]; (by[pp] = by[pp] || []).push(d); } catch (e) {} } const out = [], q = [String(process.pid)]; while (q.length) for (const k of by[q.pop()] || []) { out.push(k); q.push(k); } return out; };
  const pss = () => { let t = 0; for (const p of kids()) try { t += +fs.readFileSync(`/proc/${p}/smaps_rollup`, 'utf8').match(/\nPss:\s+(\d+)/)[1] * 1024; } catch (e) {} return t; };
  for (let v = 1; v <= +visits; v++) {
    const pg = await ctx.newPage(); pg.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 200))); pg.on('crash', () => console.log('CRASH')); pg.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !/404|ERR_FAILED|GPU stall/.test(t)) console.log(m.type(), t.slice(0, 200)); });
    let pk = 0, stop = false; const poll = (async () => { while (!stop) { pk = Math.max(pk, pss()); await new Promise(r => setTimeout(r, 250)); } })();
    const t0 = Date.now(); await pg.goto(`http://localhost:${srv.address().port}/index.html?go=1&me=${me}&place=${place}&mode=${mode}${process.env.QS || ''}`);
    await pg.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 300000 }); const tr = Date.now() - t0;
    const ready = await pg.evaluate(() => __mem.now()); await pg.evaluate((k) => { const L = XM.look, r = L.render.bind(L); let n = 0; L.render = (a, b) => { if (n++ % k === 0) r(a, b); }; document.getElementById('play-flat').click(); }, +(process.env.EVERY || 12));
    await pg.waitForFunction(() => window.XM && XM.allIn, null, { timeout: 300000, polling: 500 }); await pg.waitForTimeout(+(process.env.SETTLE || 3000));
    const r = await pg.evaluate(() => { const T = __mem; const tx = []; const seen = new Set(); XM.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && !seen.has(t)) { seen.add(t); const s = Math.max(t.image.width || 0, t.image.height || 0); if (s >= 2048) tx.push(k + ' ' + t.image.width + 'x' + t.image.height); } } }); const c = {}; for (const t of tx) c[t] = (c[t] || 0) + 1;
      return { now: T.now(), peak: T.peak, at: T.peakAt, parts: T.peakParts, big: c, cast: XM.cast.length, n: XM.renderer.info.memory, bt: T.bigTex(), lb: 1 ? T.live('bmp') : '', lc: 1 ? T.live('cv') : '', marks: __xmLoadTimes().filter(x => x[2] > 1500) }; });
    const cdp = await ctx.newCDPSession(pg); const heap = await cdp.send('Runtime.getHeapUsage'); stop = true; await poll; const end = pss();
    const f = (o) => Object.entries(o).map(([k, x]) => k + ' ' + MB(x)).join('  ');
    console.log(`${path.basename(root)} ${place}/${mode}/${me} visit ${v}: ready ${tr}ms, all in ${Date.now() - t0}ms, cast ${r.cast}\n  pictures+graphics PEAK ${MB(r.peak)} MB at ${r.at} (${f(r.parts)})\n  at the start of play: ${f(ready)}\n  settled: ${f(r.now)}\n  script heap ${MB(heap.usedSize)} + arrays ${MB(heap.backingStorageSize || 0)}; whole browser real memory: peak ${MB(pk)} end ${MB(end)}\n  2048+ pictures in the scene: ${JSON.stringify(r.big)}  ${JSON.stringify(r.n)}\n  biggest on the graphics chip: ${r.bt}${process.env.LIVE ? '\n  live bitmaps\n' + r.lb + '\n  live canvases\n' + r.lc : ''}\n  slow steps ${JSON.stringify(r.marks)}`);
    await pg.close();
  }
  await ctx.close(); srv.close(); fs.rmSync(dir, { recursive: true, force: true });
});
