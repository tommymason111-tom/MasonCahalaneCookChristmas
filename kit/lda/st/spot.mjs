import { readFileSync, writeFileSync } from 'fs'; import { gunzipSync } from 'zlib'; import { pathToFileURL } from 'url';
const S = process.argv[2], T = S + '/t/light/', three = process.argv[3];
let src = readFileSync(T + 'js/occlude.js', 'utf8').replace(/from 'three'/g, `from '${pathToFileURL(three)}'`); writeFileSync(S + '/lda/st/occ.mjs', src);
const THREE = await import(pathToFileURL(three)), { Walls } = await import('./occ.mjs');
const b = gunzipSync(readFileSync(T + 'assets/park/far.sqs')), n = b.readUInt32LE(0), H = JSON.parse(b.subarray(4, 4 + n).toString()), SZ = { blue: 17.1, yellow: 18.5, red: 19.7, green: 23.6 };
const row = { m: { visible: true } }, list = H.homes.map(h => ({ x: h[0], z: h[1], ry: h[2], d: { size: [SZ[h[4]] || 17.1, 7.93] }, r: 11, row, on: 1 }));
const scene = { userData: { blocks: { root: { visible: true, isScene: true }, list, n: 1 } } };
let rs = 7; const R = () => (rs = Math.imul(rs ^ rs >>> 15, 1 | rs) + 0x6D2B79F5 | 0, ((rs ^ rs >>> 14) >>> 0) / 4294967296);
const blocked = (e, t) => { for (const h of list) { const c = Math.cos(h.ry), s = Math.sin(h.ry), l = (x, y, z) => { const dx = x - h.x, dz = z - h.z; return [dx * c - dz * s, y, dx * s + dz * c]; }, a = l(...e), q = l(...t), hw = h.d.size[0] / 2, hd = 3.965, B = [[-hw, hw], [0, 3.07], [-hd, hd]]; let t0 = 0, t1 = 1; for (let i = 0; i < 3; i++) { const d = q[i] - a[i]; if (Math.abs(d) < 1e-12) { if (a[i] < B[i][0] || a[i] > B[i][1]) t0 = 2; continue; } let u = (B[i][0] - a[i]) / d, v = (B[i][1] - a[i]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (t0 < t1) return true; } return false; };

const cam = new THREE.PerspectiveCamera(96, 1, 0.05, 400), w = new Walls(); w.walls = [{ x: 1, d: 1, c: 0, u0: 0, u1: 1, w0: 0, w1: 1, srcs: [], n: 0, meet: [null, null, null, null] }]; w.done = true; w.copies = () => {}; w.box = [-7.6, 0, -4, 6.3, 3.5, 4];
cam.position.set(-185, 1.65, 66); cam.lookAt(-180, 1.2, 66); cam.updateMatrixWorld(true); const eyes = [-0.032, 0.032].map(o => { const m = cam.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(o, 0, 0)); return { at: new THREE.Vector3().setFromMatrixPosition(m), proj: cam.projectionMatrix, view: m.clone().invert() }; });
w.begin(eyes, 0.05, scene); console.log(w.mass.map(h => [h.x | 0, h.z | 0, +h.way.toFixed(2), Math.hypot(h.x + 185, h.z - 66) | 0].join(' ')).join(' | ')); const e = w.eye[0]; console.log([e.v0, e.v1, e.v2, e.v3].map(v => +v.toFixed(1)));
for (let y = 127; y >= 0; y -= 8) { let r = ''; for (let x = 0; x < 128; x += 2) { const f = e.far[y * 128 + x]; r += f ? (1 / f / 25 | 0) : '.'; } console.log(r); }
