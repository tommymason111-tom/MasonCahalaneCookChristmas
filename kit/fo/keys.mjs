import fs from 'fs'; import zlib from 'zlib'; import path from 'path';
const ROOT = process.argv[2], R = (await import(ROOT + '/js/ready.js')).default, html = fs.readFileSync(ROOT + '/index.html', 'utf8'), im = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const ver = (...f) => f.map(f => (im['./' + f] || '').split('?v=')[1] || '-').join('.');
const V = ver('js/ragdoll.js', 'js/xmas/family.js', 'js/xmas/fingermarks.js', 'js/squad.js', 'js/quality.js', 'js/rig.js', 'js/segment.js', 'js/skirt.js', 'js/famtex.js', 'js/legs.js'), rv = ver('js/ragdoll.js');
console.log('now', V);
for (const P of R.packs) { if (!P.who) continue; const b = zlib.gunzipSync(fs.readFileSync(path.join(ROOT, P.f))), n = b.readUInt32LE(0), H = JSON.parse(b.subarray(4, 4 + n)); for (const [k] of H) if (/^fin\|/.test(k)) { const a = k.split('|'); console.log(P.who.padEnd(9), a[1], '| fp', a[2], '| rag', a[3] === rv, '|', a[4], '| ver', k.includes('|' + V), '| len', k.length, '| opts', k.slice(k.indexOf('|{') + 1, k.indexOf('|{') + 60)); } else console.log(P.who.padEnd(9), '   ', k.slice(0, 90)); }
