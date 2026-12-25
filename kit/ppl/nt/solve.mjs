// the solver by itself: a made-up heap of n sums over m bodies, this way and that
const n = +(process.argv[2] || 600), m = 40, W = 32, IT = 16; let s = 3; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const M0 = new Float64Array(W * n * 2); for (let i = 0; i < n; i++) { const o = i * W; for (let k = 0; k < 12; k++) M0[o + k] = rnd() - .5; for (let k = 0; k < 12; k++) M0[o + 12 + k] = M0[o + k] * .1; M0[o + 24] = rnd(); M0[o + 25] = 1 / (1 + rnd()); M0[o + 26] = 1e-6; M0[o + 27] = i % 3 ? -5 : 0; M0[o + 28] = i % 3 ? 5 : 1e6; M0[o + 30] = (rnd() * m | 0) * 6; M0[o + 31] = (rnd() * m | 0) * 6; }
function a(M, V) { for (let it = 0; it < IT; it++) { let sum = 0; for (let i = 0, o = 0; i < n; i++, o += W) { const p = M[o + 30] | 0, q = M[o + 31] | 0, lam = M[o + 29];
  const G = M[o] * V[p] + M[o + 1] * V[p + 1] + M[o + 2] * V[p + 2] + M[o + 3] * V[p + 3] + M[o + 4] * V[p + 4] + M[o + 5] * V[p + 5] + M[o + 6] * V[q] + M[o + 7] * V[q + 1] + M[o + 8] * V[q + 2] + M[o + 9] * V[q + 3] + M[o + 10] * V[q + 4] + M[o + 11] * V[q + 5];
  let d = M[o + 25] * (M[o + 24] - G - M[o + 26] * lam); if (lam + d < M[o + 27]) d = M[o + 27] - lam; else if (lam + d > M[o + 28]) d = M[o + 28] - lam;
  M[o + 29] = lam + d; sum += d > 0 ? d : -d;
  V[p] += d * M[o + 12]; V[p + 1] += d * M[o + 13]; V[p + 2] += d * M[o + 14]; V[p + 3] += d * M[o + 15]; V[p + 4] += d * M[o + 16]; V[p + 5] += d * M[o + 17];
  V[q] += d * M[o + 18]; V[q + 1] += d * M[o + 19]; V[q + 2] += d * M[o + 20]; V[q + 3] += d * M[o + 21]; V[q + 4] += d * M[o + 22]; V[q + 5] += d * M[o + 23]; } if (sum < 1e-14) break; } }
const V = new Float64Array(m * 6 * 2); let t; for (let k = 0; k < 400; k++) { if (k === 200) t = performance.now(); const M = M0; for (let i = 0; i < n; i++) M[i * W + 29] = 0; V.fill(0); a(M, V); } console.log('js', ((performance.now() - t) / 200).toFixed(3), 'ms for', n);
