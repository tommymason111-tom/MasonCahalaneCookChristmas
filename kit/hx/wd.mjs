import zlib from 'zlib'; import { execSync } from 'child_process'; import fs from 'fs';
const rd = (z) => { const b = zlib.gunzipSync(z), n = b.readUInt32LE(0); return JSON.parse(b.subarray(4, 4 + n)); };
const a = rd(execSync('git show HEAD:assets/suits/walls-sandybay.shelf', { maxBuffer: 1 << 26 })), b = rd(fs.readFileSync('assets/suits/walls-sandybay.shelf'));
for (const k in b) { const x = a[k], y = b[k]; console.log(k, x && x.h, y.h, typeof y.v, Array.isArray(y.v) ? y.v.length : Object.keys(y.v).length, x && Object.keys(x.v).length); const X = JSON.stringify(x.v), Y = JSON.stringify(y.v); console.log(X.slice(0, 300)); console.log(Y.slice(0, 300)); }
