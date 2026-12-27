const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const G = process.argv[2], T = '/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/three-0.170.0/package/';
const PAGE = `<!doctype html><body><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three'; import { sameFor } from '/js/perf.js';
const R = new THREE.WebGLRenderer({ preserveDrawingBuffer: true }); R.setSize(200, 100); document.body.append(R.domElement);
const make = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff }); m.defines = { ...(m.defines || {}), FOE_HOT: '1.0', FOE_BASE: 7 }; m.customProgramCacheKey = () => 'robot' + Math.random(); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = vec3( FOE_HOT, float( FOE_BASE ) * 0.0, 0.0 );\\n#include <opaque_fragment>'); }; return m; };
const g = new THREE.BoxGeometry(1, 1, 1); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
const S = new THREE.Scene(), C = new THREE.OrthographicCamera(-2, 2, 1, -1, 0.1, 10); C.position.z = 5; S.add(new THREE.AmbientLight(0xffffff, 1));
const put = (x, copied) => { const b = new THREE.BatchedMesh(1, 24, 36, make()); b.addInstance(b.addGeometry(g)); b.position.x = x; const was = b.material; if (copied) b.material = sameFor(b.material, b); S.add(b); return b.material !== was; };
put(-1, false); const swapped = put(1, true); const errs = []; const ce = console.error; console.error = (...a) => errs.push(a.join(' ').slice(0, 2000)); R.render(S, C); console.error = ce;
const gl = R.getContext(), at = (x) => { const p = new Uint8Array(4); gl.readPixels(x, 50, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return [...p].slice(0, 3).join(); };
window.OUT = { swapped, first: at(50), copied: at(150), says: (errs.join(' ').match(/ERROR: [^\\n]*/g) || []).slice(0, 3) };
</script>`;
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(PAGE); } const f = u.startsWith('/three/') ? T + u.slice(7) : path.join(G, u); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/javascript'); r.end(fs.readFileSync(f)); });
srv.listen(0, async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.log('PAGE', e.message.slice(0, 200))); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.OUT, null, { timeout: 20000 }).catch(e => console.log('no answer')); console.log(process.argv[3], JSON.stringify(await p.evaluate(() => window.OUT))); await b.close(); srv.close(); });
