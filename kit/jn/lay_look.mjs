// LOOK= for samehouse: rooms' light then out of doors', timed
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { pathToFileURL } from 'node:url';
const { scene, room, THREE } = globalThis.HOUSE, ROOT = process.argv[3], place = process.argv[4].split('>').pop();
const src = fs.readFileSync(path.join(ROOT, 'js/lightout.js'), 'utf8'); const f = path.join(ROOT, 'js/_lay_try.js'); fs.writeFileSync(f, src + (/export \{ dress/.test(src) ? '' : '\nexport { dress as lay_, file as file_ };')); const O = await import(pathToFileURL(f).href); fs.rmSync(f);
const V = await import(pathToFileURL(path.join(ROOT, 'js/lightvol.js')).href);
try { V.start(place); const n = await V.dress(scene, null); console.log('rooms', n, 'faces', JSON.stringify(V.now().times)); } catch (e) { console.log('rooms failed', e.message); }
const d = await O.file_(place, 'lo'); const L = []; scene.traverse(o => { if (o.isMesh && o.geometry?.attributes?.position) L.push(o); });
const was = L.map(o => o.geometry.attributes.xmLm && o.geometry.attributes.xmLm.array.slice());
const reset = () => L.forEach((o, i) => { const g = o.geometry; delete g.userData.xmOut; if (was[i]) g.setAttribute('xmLm', new THREE.BufferAttribute(was[i].slice(), 2, true)); else g.deleteAttribute('xmLm'); });
const sum = () => { const h = crypto.createHash('md5'); for (const o of L) { const a = o.geometry.attributes.xmLm; if (a) h.update(Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength)); h.update(a ? '1' : '0'); } return h.digest('hex').slice(0, 12); };
const T = []; let n; if (process.env.COLD) { const KM = await import(pathToFileURL(path.join(ROOT, 'js/lasttime.js')).href), K = new KM.Kept('lit ' + place, 'v1'); await K.in; reset(); const t = performance.now(); await O.lay_(scene, null, d.j, K); console.log('COLD, kept:', (performance.now() - t).toFixed(1), 'ms;', K.used, 'from last time', K.made, 'worked out; sum', sum()); process.exit(0); } for (let i = 0; i < 7; i++) { reset(); const t = performance.now(); n = await O.lay_(scene, null, d.j); T.push((performance.now() - t).toFixed(1)); }
console.log(place, 'out of doors', n, 'faces; ms', T.join(' '), 'sum', sum(), 'charts', d.j.charts.length, 'meshes', L.length);
globalThis.LAY = { O, d, L, reset, sum, was };
if (process.env.MORE) await import(pathToFileURL(process.env.MORE).href);
