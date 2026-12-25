import { readFileSync } from 'fs';
const buf = new ArrayBuffer(4), f = new Float32Array(buf), u = new Uint32Array(buf);
const src = readFileSync(process.argv[2], 'utf8'); const THREE = await import(process.argv[3]); const HALF = THREE.DataUtils.toHalfFloat;
const n = 400000, A = new Int16Array(n); for (let i = 0; i < n; i++) A[i] = i < 65536 ? i - 32768 : Math.round((Math.random() + Math.random() - 1) * 9000);
const old = () => { const small = new Map(), o = new Uint16Array(n); for (let i = 0; i < n; i++) { const x = A[i]; let h = small.get(x); if (h === undefined) small.set(x, h = HALF(x / 4096)); o[i] = h; } return o; };
let S = null; const now = () => { S = S || new Int32Array(65536).fill(-1); const o = new Uint16Array(n); for (let i = 0; i < n; i++) { const x = A[i], q = x & 65535; let h = S[q]; if (h < 0) S[q] = h = HALF(x / 4096); o[i] = h; } return o; };
for (let k = 0; k < 4; k++) { let t = performance.now(); const a = old(); const ta = performance.now() - t; t = performance.now(); const b = now(); const tb = performance.now() - t; let bad = 0; for (let i = 0; i < n; i++) if (a[i] !== b[i]) bad++; console.log('differ', bad, 'old ms', ta.toFixed(2), 'new ms', tb.toFixed(2)); }
