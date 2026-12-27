const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [,, G, OUT, HOW] = process.argv, T = '/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/three-0.170.0/package/';
const PAGE = `<!doctype html><body style="margin:0;background:#8aa"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three'; import { settleMaterials } from '/js/perf.js'; import { Foes } from '/js/xmas/hero/foe.js';
const R = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, antialias: true }); R.setSize(900, 560); document.body.append(R.domElement); R.debug.checkShaderErrors = true;
const S = new THREE.Scene(); S.background = new THREE.Color(0x9fb4c0); S.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2.2)); const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(2, 4, 5); S.add(sun);
const C = new THREE.PerspectiveCamera(38, 900 / 560, 0.1, 50); C.position.set(0, 1.35, 5.2); C.lookAt(0, 0.95, 0);
const H = { eye: C.position, g: { room: {}, scene: S, renderer: R, camera: C }, body: null, fx: null, dead: false, wanted: () => true, room: async () => {}, noise() {} };
const errs = []; const ce = console.error; console.error = (...a) => errs.push(a.join(' ').slice(0, 1500));
const F = new Foes(H); await F.load(); const was = [F.B.whole.material, F.B.cut.material];
if (${JSON.stringify(process.argv[4])} !== 'never copied') for (const o of [F.B.whole, F.B.cut]) settleMaterials(o);
const a = F.spawn('walker', -1.25, 0, 0), b = F.spawn('walker', 1.25, 0, 0); for (let i = 0; i < 20; i++) F.update(1 / 60);
const p = new THREE.Vector3(); F.chest(b, p); F.cut(b, 'torso', p, new THREE.Vector3(0.35, 1, 0).normalize(), new THREE.Vector3(0.6, 1.6, 0.2)); for (let i = 0; i < 14; i++) F.update(1 / 60);
R.render(S, C); console.error = ce; const defs = (m) => Object.keys(m.defines || {}).filter(k => k.startsWith('FOE')).join('+') || 'none';
window.OUT = { swapped: [F.B.whole.material !== was[0], F.B.cut.material !== was[1]], settings: [defs(F.B.whole.material), defs(F.B.cut.material)], cutPieces: F.B.nb, whole: F.B.na, programs: R.info.programs.length, says: (errs.join(' ').match(/ERROR: [^\\n]*/g) || []).slice(0, 3), other: errs.slice(0, 2).map(e => e.slice(0, 160)) };
</script>`;
const TYPE = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(PAGE); } const f = u.startsWith('/three/') ? T + u.slice(7) : [path.join(G, u), path.join('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/live131', u)].find(x => fs.existsSync(x)); if (!f || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); });
srv.listen(0, async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 900, height: 560 } }); p.on('pageerror', e => console.log('PAGE', (e.stack || e.message).slice(0, 700))); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.OUT, null, { timeout: 25000 }).catch(e => console.log('no answer')); console.log(HOW || '', JSON.stringify(await p.evaluate(() => window.OUT))); await p.screenshot({ path: OUT }); await b.close(); srv.close(); });
