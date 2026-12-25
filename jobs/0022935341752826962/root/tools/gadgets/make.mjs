// READY-MADE GADGETS -> assets/made/*.bin and *.tex, and their fingerprints in js/xmas/made.js. What's in them: the headset and its controllers, the scanner, the suitcase and its beach, the tricks' things,
// and the floor of the wood in the wardrobe. page.js has them all made by the game's own scripts, in a browser; then they're packed (the pictures by tex.py).
// Run it again when any of the scripts named in page.js has changed (tools/readycheck.mjs says so). Until then the game goes back to making that one itself.
//   node tools/gadgets/make.mjs LIBS       LIBS: a folder with node_modules/ (three@0.170.0, cannon-es@0.20.0, and @fontsource/roboto, @fontsource/noto-serif and @fontsource/dancing-script: a headset's own letters, which are Android's)
//   node tools/gadgets/make.mjs pack FILE  only the packing, of what page.js gave (made on another computer)
//   node tools/gadgets/make.mjs same NAME...  a script's changed, and you've made sure what it makes hasn't: the file's told so, and is used again
//   node tools/gadgets/make.mjs check      are the fingerprints inside the files today's? (Those are what the game goes by. readycheck.mjs only knows what it was last told)
// Needs Playwright, and Python with astc-encoder-py, numpy and pillow. Then: python3 tools/stamp.py, and node tools/readycheck.mjs made gadgets
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import http from 'http'; import crypto from 'crypto'; import { execFileSync } from 'child_process'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import { print } from '../readycheck.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(path.dirname(HERE)), OUT = path.join(ROOT, 'assets/made');
// what's done in the page, first: the game's own letters, and the headset's
export const letters = (dir) => { const b = (f) => 'data:font/woff2;base64,' + fs.readFileSync(f).toString('base64'), g = (n) => path.join(ROOT, 'assets/fonts', n + '.woff2'), h = (p, w) => path.join(dir, '@fontsource', p, 'files', `${p}-latin-${w}-normal.woff2`);
  return [['Mountains of Christmas', '700', b(g('mountains'))], ['Fredoka', '500', b(g('fredoka500'))], ['Fredoka', '600', b(g('fredoka600'))], ['Arial', '700', b(h('roboto', 700))], ['Arial', '900', b(h('roboto', 900))], ['Georgia', '700', b(h('noto-serif', 700))], ['Georgia', '900', b(h('noto-serif', 900))], ['Comic Sans MS', '700', b(h('dancing-script', 700))]]; };
export const inPage = async (L) => { for (const [n, weight, u] of L) { const f = new FontFace(n, `url(${u})`, { weight }); await f.load(); document.fonts.add(f); } return JSON.stringify(await (await import(new URL('tools/gadgets/page.js', location.origin + location.pathname.replace(/[^/]*$/, '')).href)).all()); };

const open = (name) => { const b = zlib.gunzipSync(fs.readFileSync(path.join(OUT, name + '.bin'))), n = b.readUInt32LE(0); return { head: JSON.parse(b.subarray(4, 4 + n)), blobs: b.subarray(4 + n) }; };
export const old = () => fs.readdirSync(OUT).filter(f => f.endsWith('.bin')).flatMap(f => Object.entries(open(f.slice(0, -4)).head.from).filter(([q, h]) => print(q) !== h).map(([q]) => `${f}: ${q} has changed`));
const SIZE = { f32: 4, u32: 4, u16: 2, i16: 2, u8: 1, i8: 1 };
// [u32 how long the words are][the words, JSON][the lists, each at a place that divides by four], squeezed
const write = (f, head, blobs) => { let h = Buffer.from(JSON.stringify(head)); h = Buffer.concat([h, Buffer.alloc((4 - h.length % 4) % 4, 32)]); const n = Buffer.alloc(4); n.writeUInt32LE(h.length); const all = Buffer.concat([n, h, ...blobs]), z = zlib.gzipSync(all, { level: 9 }); fs.writeFileSync(path.join(OUT, f), z); console.log(f.padEnd(14), (all.length / 1024).toFixed(0) + 'K, ' + (z.length / 1024).toFixed(0) + 'K to fetch'); };
export function pack(all) {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(OUT, '.t-')); try {
    for (const [name, G] of Object.entries(all)) {
      const blobs = []; let at = 0; const put = ([k, s]) => { const b = Buffer.from(s, 'base64'), o = at, pad = (4 - b.length % 4) % 4; blobs.push(b, Buffer.alloc(pad)); at += b.length + pad; return [k, o, b.length / SIZE[k]]; }, shapes = {};
      for (const [k, s] of Object.entries(G.shapes)) shapes[k] = { has: s.has.map(([a, size, norm, ...L]) => [a, size, norm, ...put(L)]), ix: s.ix ? put(s.ix) : null, round: s.round, name: s.name || undefined };
      write(name + '.bin', { from: Object.fromEntries(G.from.map(f => [f, print(f)])), shapes, told: G.told }, blobs);
      const P = Object.entries(G.pictures); if (!P.length) continue; fs.writeFileSync(path.join(tmp, 'in.json'), JSON.stringify(P)); execFileSync('python3', [path.join(HERE, 'tex.py'), path.join(tmp, 'in.json'), path.join(OUT, name + '.tex')], { stdio: 'inherit' }); }
  } finally { fs.rmSync(tmp, { recursive: true }); }
  list(); }
function list() {
  const F = Object.fromEntries(fs.readdirSync(OUT).filter(f => /\.(bin|tex)$/.test(f)).sort().map(f => [f, print('assets/made/' + f)])), js = path.join(ROOT, 'js/xmas/made.js'); fs.writeFileSync(js, fs.readFileSync(js, 'utf8').replace(/\/\*<files>\*\/.*?\/\*<\/files>\*\//s, () => '/*<files>*/const FILES = ' + JSON.stringify(F) + ';/*</files>*/')); }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2); if (A[0] === 'pack') pack(JSON.parse(fs.readFileSync(A[1], 'utf8')));
  else if (A[0] === 'same') { for (const n of A.slice(1)) { const { head, blobs } = open(n); for (const f in head.from) head.from[f] = print(f); write(n + '.bin', head, [blobs]); } list(); }
  else if (A[0] === 'check') { const L = old(); console.log(L.join('\n') || 'all of them are up to date'); process.exitCode = L.length ? 1 : 0; }
  else { const LIBS = path.resolve(A[0], 'node_modules'), { chromium } = createRequire(import.meta.url)('playwright'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
    const sv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
    const b = await chromium.launch(), p = await b.newPage(); await p.route(/cdn\.jsdelivr\.net/, (r) => { const m = /npm\/(@?[^@]+)@[^/]+\/(.*?)(\?|$)/.exec(r.request().url()), f = m && path.join(LIBS, m[1], m[2]); return f && fs.existsSync(f) ? r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f) }) : r.abort(); });
    await p.goto(`http://localhost:${sv.address().port}/index.html`); pack(JSON.parse(await p.evaluate(inPage, letters(LIBS)))); await b.close(); sv.close(); } }
