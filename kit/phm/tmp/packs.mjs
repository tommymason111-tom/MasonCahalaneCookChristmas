import fs from 'fs'; import zlib from 'zlib';
const A = process.argv[2];
for (const f of process.argv.slice(3)) { const p = fs.readFileSync(A + '/' + f), b = zlib.gunzipSync(p), n = b.readUInt32LE(0), j = JSON.parse(b.subarray(4, 4 + n)); const L = [];
  const walk = (o, at) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.levels || o.l) ) { const v = o.levels || o.l; for (const x of v) if (Array.isArray(x)) L.push([at, ...x]); return; } for (const [k, v] of Object.entries(o)) walk(v, at + '.' + k); }; walk(j, '');
  L.sort((a, b) => a[3] - b[3]); let end = 0, gaps = 0, back = 0; for (const x of L) { if (x[3] !== end) gaps++; end = x[3] + x[4]; }
  console.log(f, 'packed', (p.length / 1048576).toFixed(1), 'opened', (b.length / 1048576).toFixed(1), 'list', n, 'levels', L.length, 'gaps', gaps, 'end', end, 'of', b.length - 4 - n, 'list keys', Object.keys(j).slice(0, 6).join()); console.log('   ', L.slice(0, 8).map(x => x.join(' ')).join(' | '), '...', L.slice(-1).map(x => x.join(' ')).join()); }
