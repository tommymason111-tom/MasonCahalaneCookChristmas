// THE BAD GUYS' SHAPES, UNPACKED OUT OF THE WAY (foe_shape.js). One file has every part of a set of them, squashed up small: undoing it and putting them all in one lot is plain sums, but
// on the page that was up to a tenth of a second at a go while you were playing. Another part of the processor does it, and hands it over finished. (No such thing to be had, or it's gone
// quiet? The very same sums here, a sliver of a picture at a time)
//   await unpack(blob)     a file's bytes, sorted: { P, N, U, C, I, soft, at, hit, nv }
//   await pack(L)          the same, out of shapes you've already got
//   *opened(buf)  *joined(L)     the sums themselves. They stand on their own (a worker's given them as they're written): nothing from outside
import { step } from '../../pace.js';

// the file's bytes -> { kind: [part: [lod: { P, N, U, C, I, S }]] }
export function* opened(buf) {
  const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), L = {}; let at = n + 4; const cut = (T, k) => { const a = new T(buf, at, k); at += Math.ceil(a.byteLength / 4) * 4; return a; };
  for (const k in H.parts) { L[k] = []; for (const p of H.parts[k]) { const lods = []; L[k].push(lods); yield;
    if (typeof p === 'number') { for (const g of L[k][p]) { const P = g.P.slice(), N = g.N.slice(), I = g.I.slice(); for (let i = 0; i < P.length; i += 3) { P[i] = -P[i]; N[i] = -N[i]; } for (let i = 0; i < I.length; i += 3) { const s = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = s; } lods.push({ P, N, U: g.U, C: g.C, I, S: g.S }); yield; } continue; }
    for (const [v, t] of p) { const p = cut(Int16Array, v * 3), N = cut(Int8Array, v * 3), u = cut(Uint16Array, v * 2), C = cut(Uint8Array, v * 4), S = H.soft ? cut(Uint8Array, v) : null, I = cut(Uint16Array, t), P = new Float32Array(v * 3), U = new Float32Array(v * 2); for (let i = 0; i < v * 3; i++) P[i] = p[i] / 32767 * H.range; for (let i = 0; i < v * 2; i++) U[i] = u[i] / 65535 * 4; lods.push({ P, N, U, C, I, S }); yield; } } }
  return L; }
// and all of those in one lot. at: where each is in it. hit: the plainest of each, on its own, for the laser
export function* joined(L) {
  const DIRS = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) if (Math.abs(x) + Math.abs(y) + Math.abs(z) !== 2) DIRS.push([x, y, z]);
  let nv = 0, ni = 0, soft = null; for (const k in L) for (const p of L[k]) for (const g of p) { nv += g.P.length / 3; ni += g.I.length; if (g.S) soft = 1; } if (soft) soft = new Uint8Array(nv * 4); yield;
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), U = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), at = {}, hit = {}; let v = 0, i = 0;
  for (const k in L) { at[k] = []; hit[k] = []; for (let p = 0; p < L[k].length; p++) { at[k][p] = []; const M = L[k][p]; for (let l = 0; l < M.length; l++) {
    const g = M[l], n = g.P.length / 3, small = g.N instanceof Int8Array; yield; P.set(g.P, v * 3); U.set(g.U, v * 2); C.set(g.C, v * 4); if (g.S) for (let q = 0; q < n; q++) soft[(v + q) * 4] = g.S[q]; for (let q = 0; q < n; q++) for (let c = 0; c < 3; c++) N[(v + q) * 4 + c] = small ? g.N[q * 3 + c] : Math.round(g.N[q * 3 + c] * 127); for (let q = 0; q < g.I.length; q++) I[i + q] = g.I[q] + v; at[k][p][l] = { start: i, count: g.I.length };
    if (l === M.length - 1) { yield; const box = [9, 9, 9, -9, -9, -9]; for (let q = 0; q < n * 3; q++) { const c = q % 3; box[c] = Math.min(box[c], g.P[q]); box[c + 3] = Math.max(box[c + 3], g.P[q]); } const hull = []; for (const d of DIRS) { let b = -1e9, at = 0; for (let q = 0; q < n; q++) { const s = g.P[q * 3] * d[0] + g.P[q * 3 + 1] * d[1] + g.P[q * 3 + 2] * d[2]; if (s > b) { b = s; at = q; } } hull.push(g.P[at * 3], g.P[at * 3 + 1], g.P[at * 3 + 2]); } hit[k][p] = { P: Float32Array.from(g.P), I: Uint16Array.from(g.I), box, hull: Float32Array.from(hull) }; }
    v += n; i += g.I.length; } } }
  return { P, N, U, C, I, soft, at, hit, nv }; }

// here, a bit at a time
async function slow(it) { for (;;) { const r = it.next(); if (r.done) return r.value; await step(); } }
const unzip = (blob) => new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export const pack = (L) => slow(joined(L));
const WORK = () => `${opened}\n${joined}\nconst run = (it) => { for (;;) { const r = it.next(); if (r.done) return r.value; } };
onmessage = async (e) => { try { const R = run(joined(run(opened(await new Response(e.data.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())))), S = new Set([R.P, R.N, R.U, R.C, R.I]); if (R.soft) S.add(R.soft); for (const k in R.hit) for (const h of R.hit[k]) { S.add(h.P); S.add(h.I); S.add(h.hull); } postMessage(R, [...S].map(a => a.buffer)); } catch (x) { postMessage({ bad: String(x) }); } };`;
export async function unpack(blob) {
  let W = null, u = null, late = 0; try { return await new Promise((done, no) => { u = URL.createObjectURL(new Blob([WORK()], { type: 'text/javascript' })); W = new Worker(u); late = setTimeout(() => no(new Error('gone quiet')), 12000); W.onerror = (e) => no(e.message || e); W.onmessage = (e) => (e.data.bad ? no(e.data.bad) : done(e.data)); W.postMessage(blob); }); }
  catch (e) { console.warn('hero, unpacked here', e); return pack(await slow(opened(await unzip(blob)))); }
  finally { clearTimeout(late); if (W) W.terminate(); if (u) URL.revokeObjectURL(u); } }
