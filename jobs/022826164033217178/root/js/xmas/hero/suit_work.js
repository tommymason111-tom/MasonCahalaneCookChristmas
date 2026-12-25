// THE LONG SUMS OF A SUIT, done off to the side (a worker), so no picture waits for them: his sleeves, cut out of the suit's file for each arm, and SuperJim's bigger hands. On this side they were four to ten seconds of slivers,
// some of them a twentieth of a second long.
//   await sum('open', { zip })     a suit's .geo file (a Blob) -> { J, P, nm, uv, ex, ix, si, sw, arms: [left, right] or null }
//   await sum('strong', hand)               a hand and where its joints are (suit.js strongGeo) -> { a, na, b, nb }: how it looks stronger, and what a fist adds
//   await sum('lump')                      -> { D }: the picture of a lump of smoke
//   sumNow('strong', hand)                  the same this instant, here
// (no workers to be had, or one that's gone wrong? Done here)
function BENCH() {
  // A sleeve stopped at the elbow, and its open end showed whenever he reached out. So it goes on up: the plain end of it (from 20 cm up) turned back on itself and then on again, so the pattern runs straight through, as thick as it was at the elbow
  const rest = (s, p, N, T, R, I) => {
    const n = p.length / 3, U = new Array(n).fill(0), y = (i) => p[i * 3 + 1], SNAP = 0.0055; let top = 0, from = 0.2; for (let i = 0; i < n; i++) top = Math.max(top, y(i)); { const q = []; for (let i = 0; i < n; i++) if (y(i) > 0.2) q.push(y(i)); q.sort((a, b) => a - b); for (let i = 1; i < q.length; i++) if (q[i] - q[i - 1] > 0.003) { from = (q[i] + q[i - 1]) / 2; break; } }      // (between one ring of points and the next)
    const L = []; for (let i = 0; i < I.length; i += 3) if (y(I[i]) > from && y(I[i + 1]) > from && y(I[i + 2]) > from) L.push(I[i], I[i + 1], I[i + 2]); if (!L.length) return { U, elb: null, up: 0 };
    let low = top; for (const i of L) low = Math.min(low, y(i)); const V = [...new Set(L)], ring = (f) => { const q = V.filter(f), c = [0, 0, 0]; for (const i of q) for (let k = 0; k < 3; k++) c[k] += p[i * 3 + k] / q.length; let r = 0; for (const i of q) r += Math.hypot(p[i * 3] - c[0], p[i * 3 + 2] - c[2]) / q.length; return { c, r }; };
    const A = ring(i => y(i) > top - SNAP), B = ring(i => y(i) < low + SNAP), E = A.c[1], F = B.c[1], long = E - F, elb = [A.c[0] * s, A.c[1], A.c[2]];
    for (const back of [true, false]) { const M = new Map(); for (const i of V) { const h = y(i), end = h > top - SNAP, q = end ? E : h < low + SNAP ? F : h, u = (q - F) / long, a = Math.max(1e-5, back ? E - q : long + q - F), k = A.r / (B.r + (A.r - B.r) * u); M.set(i, p.length / 3);
        if (back && end) p.push(p[i * 3], h, p[i * 3 + 2]); else p.push(A.c[0] + (p[i * 3] - (B.c[0] + (A.c[0] - B.c[0]) * u)) * k, E + a, A.c[2] + (p[i * 3 + 2] - (B.c[2] + (A.c[2] - B.c[2]) * u)) * k); N.push(N[i * 4], back ? -N[i * 4 + 1] : N[i * 4 + 1], N[i * 4 + 2], 0); T.push(T[i * 2], T[i * 2 + 1]); R.push(0); U.push(s * a); }
      for (let i = 0; i < L.length; i += 3) { const [a, b, c] = [M.get(L[i]), M.get(L[i + 1]), M.get(L[i + 2])]; if (back) I.push(a, c, b); else I.push(a, b, c); } }
    return { U, elb, up: long * 2 }; };
  // (your own sleeve: the pieces at the end, round the hand model's wrist: tools/suits/ made it for the left one, z up; the right's its mirror)
  const arm = (s, L, P, nm, uv, ex) => { const seen = new Map(), I = [], p = [], N = [], T = [], R = []; for (let i = 0; i < L.length; i += 3) for (const c of s > 0 ? [0, 1, 2] : [0, 2, 1]) { const w = L[i + c]; let k = seen.get(w); if (k == null) { seen.set(w, k = p.length / 3); p.push(s * P[w * 3], P[w * 3 + 2], -P[w * 3 + 1]); N.push(s * nm[w * 4], nm[w * 4 + 2], -nm[w * 4 + 1], 0); T.push(uv[w * 2], uv[w * 2 + 1]); R.push(ex[w * 4] < -0.5 ? (s > 0 ? 1 : 2) : 0); } I.push(k); }
    const { U, elb, up } = rest(s, p, N, T, R, I); return { p: new Float32Array(p), N: new Int8Array(N), T: new Uint16Array(T), R: new Float32Array(R), U: new Float32Array(U), I: p.length / 3 < 65536 ? new Uint16Array(I) : new Uint32Array(I), elb, up }; };
  return {
    // (a lump of JimCrawler's smoke: snow_look.js says what's in it)
    lump() {
      const n = 160, im = { data: new Uint8ClampedArray(n * n * 4) }, B = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.36, k = 0.055 + r() * 0.085 + (0.36 - d) * 0.16; B.push([0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, k, (0.36 - d) * 0.55 + r() * 0.06]); }
      for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, v = 1 - (y + 0.5) / n; let nx = 0, ny = 0, w = 0, top = 0, thick = 0; for (const [bx, by, br, bz] of B) { const dx = (u - bx) / br, dy = (v - by) / br, q = 1 - dx * dx - dy * dy; if (q <= 0) continue; const z = bz + Math.sqrt(q) * br, k = Math.exp(z * 46); nx += dx * k; ny += dy * k; w += k; top = Math.max(top, z); thick += (1 - thick) * Math.min(1, q * 1.5) * 0.8; }
        const o = (y * n + x) * 4, e = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2.03); im.data[o] = 127.5 + 127 * (w ? nx / w : 0); im.data[o + 1] = 127.5 + 127 * (w ? ny / w : 0); im.data[o + 2] = 255 * Math.min(1, top / 0.36); im.data[o + 3] = 255 * Math.min(1, thick * Math.min(1, e * 4)); } }
      // (where there's none of it, it still faces you: or the edges come out dark)
      for (let i = 0; i < n * n; i++) if (im.data[i * 4 + 3] < 2) im.data[i * 4 + 3] = 1;
      return { D: im.data }; },
    async open({ zip }) {
      const buf = await new Response(zip.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))), o = 4 + l, n = J.n, at = J.at, A = (C, k, c, L = n) => new C(buf.slice(o + at[k], o + at[k] + L * c * C.BYTES_PER_ELEMENT));
      const q = A(Uint16Array, 'pos', 3), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { const c = i % 3; P[i] = J.lo[c] + q[i] / 65535 * (J.hi[c] - J.lo[c]); } const nm = A(Int8Array, 'nrm', 4), uv = A(Uint16Array, 'uv', 2), ex = A(Float32Array, 'ex', 4), all = A(n < 65536 ? Uint16Array : Uint32Array, 'ix', 3, J.tris), L = all.subarray(J.cut);
      return { J, P, nm, uv, ex, ix: all.slice(0, J.cut), si: new Uint16Array(A(Uint8Array, 'si', 4)), sw: A(Uint8Array, 'sw', 4), arms: L.length ? [arm(1, L, P, nm, uv, ex), arm(-1, L, P, nm, uv, ex)] : null }; },
    // (no gloves, but stronger: his own hand and his own skin, the fingers and the wrist thicker, bigger knuckles; and, as it closes to a fist, the knuckles and the cords along the back of it standing out (a second shape it's eased to))
    //  P, N, I: the hand. wr: its wrist, K, J: the first and second joints of its four fingers, one after another. out: which way the back of it is
    strong({ P, N, I, wr, K, J, out }) {
      const n = P.length / 3, a = new Float32Array(n * 3), b = new Float32Array(n * 3), gs = (x, s) => Math.exp(-(x * x) / (s * s)), unit = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }, d = unit(K[3] - wr[0], K[4] - wr[1], K[5] - wr[2]);
      const E = []; for (let f = 0; f < 4; f++) { const x = wr[0] - K[f * 3], y = wr[1] - K[f * 3 + 1], z = wr[2] - K[f * 3 + 2]; E.push([...unit(x, y, z), Math.hypot(x, y, z) * 0.72]); }
      for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2], back = Math.max(0, nx * out), along = (x - wr[0]) * d[0] + (y - wr[1]) * d[1] + (z - wr[2]) * d[2]; let base = 0.0012 + 0.0012 * Math.max(0, Math.min(1, -along / 0.012 + 0.6)), fist = 0;
        for (let f = 0; f < 4; f++) { const cx = x - K[f * 3], cy = y - K[f * 3 + 1], cz = z - K[f * 3 + 2], q = Math.hypot(cx, cy, cz), j = Math.hypot(x - J[f * 3], y - J[f * 3 + 1], z - J[f * 3 + 2]); base += back * (0.0010 * gs(q, 0.0125) + 0.0006 * gs(j, 0.0095)); fist += back * (0.0030 * gs(q, 0.0115) + 0.0013 * gs(j, 0.0085));
          // (a cord from each knuckle, two thirds of the way back to the wrist)
          const [ex, ey, ez, L] = E[f], s = Math.max(0.004, Math.min(L, cx * ex + cy * ey + cz * ez)), h = Math.hypot(cy - ey * s, cz - ez * s), fade = Math.sin(Math.PI * Math.min(1, (s / L) * 0.86 + 0.14)); base += back * 0.0005 * gs(h, 0.0026) * fade; fist += back * 0.0017 * gs(h, 0.0026) * fade; }
        a[i * 3] = x + nx * base; a[i * 3 + 1] = y + ny * base; a[i * 3 + 2] = z + nz * base; b[i * 3] = a[i * 3] + nx * fist; b[i * 3 + 1] = a[i * 3 + 1] + ny * fist; b[i * 3 + 2] = a[i * 3 + 2] + nz * fist; }
      // (which way each point faces, over the joins in its picture too)
      const key = new Uint32Array(n), seen = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 1e5) + ',' + Math.round(P[i * 3 + 1] * 1e5) + ',' + Math.round(P[i * 3 + 2] * 1e5); let q = seen.get(k); if (q == null) seen.set(k, q = i); key[i] = q; }
      const face = (p) => { const s = new Float32Array(n * 3); for (let i = 0; i < I.length; i += 3) { const u = I[i] * 3, v = I[i + 1] * 3, w = I[i + 2] * 3, x = p[v] - p[u], y = p[v + 1] - p[u + 1], z = p[v + 2] - p[u + 2], X = p[w] - p[u], Y = p[w + 1] - p[u + 1], Z = p[w + 2] - p[u + 2], cx = y * Z - z * Y, cy = z * X - x * Z, cz = x * Y - y * X; for (let c = 0; c < 3; c++) { const q = key[I[i + c]] * 3; s[q] += cx; s[q + 1] += cy; s[q + 2] += cz; } } const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const q = key[i] * 3, r = unit(s[q], s[q + 1], s[q + 2]); o[i * 3] = r[0]; o[i * 3 + 1] = r[1]; o[i * 3 + 2] = r[2]; } return o; };
      const na = face(a), nb = face(b); for (let i = 0; i < n * 3; i++) { b[i] -= a[i]; nb[i] -= na[i]; } return { a, na, b, nb }; } }; }

const WORK = `const B = (${BENCH})(), give = (r, L = []) => { for (const v of Object.values(r)) if (v && v.buffer) L.push(v.buffer); else if (Array.isArray(v)) v.forEach(q => q && typeof q === 'object' && give(q, L)); return L; };
onmessage = async (e) => { const [n, k, m] = e.data; try { const r = await B[k](m); postMessage([n, r], give(r)); } catch (x) { postMessage([n, null]); } };`;
let W = null, here = null, count = 0, idle = 0; const asked = new Map();
const letGo = () => { clearTimeout(idle); if (W) W.terminate(); W = null; const L = [...asked.values()]; asked.clear(); for (const q of L) q(null); };
// (the words of it: what's been made beforehand by it goes by these, shelf.js)
export const words = (kind) => String((here || (here = BENCH()))[kind]);
export const sumNow = (kind, m) => (here || (here = BENCH()))[kind](m);
export async function sum(kind, m) {
  const r = await new Promise(done => { try {
    clearTimeout(idle); if (!W) { const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); W.onerror = letGo; W.onmessage = (e) => { const [n, a] = e.data, q = asked.get(n); asked.delete(n); if (!asked.size) { clearTimeout(idle); idle = setTimeout(letGo, 8000); } if (q) q(a); }; }
    const n = ++count, late = setTimeout(() => asked.has(n) && letGo(), 15000); asked.set(n, (a) => { clearTimeout(late); done(a); }); W.postMessage([n, kind, m]); } catch (e) { done(null); } });
  return r || sumNow(kind, m); }
