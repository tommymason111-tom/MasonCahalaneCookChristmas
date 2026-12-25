// THE CROWD'S MOVES, UNPACKED OUT OF THE WAY (crowd.js). Each body's moves come squashed up small (assets/folk/crowd/, tools/crowd/bake.mjs): undoing them, putting the packs end to end and turning the lot into
// the numbers the graphics chip takes is plain sums, but they were done on the page, a bit in every picture for as long as they lasted. Another part of the processor does it and
// hands them over finished. (No such thing to be had, or it's gone quiet? The very same sums here, a sliver of a picture at a time: step)
//   await tables(blobs, live, m, step)       the packs' files -> { W, rows, moves, half, packs: [{ A, F, rows, y }], rest, H, head, neck, jaw, up, names }
//   await few(T, bones, step)                those bones' numbers, kept to be looked at here, and the fingers' -> { P, F }. T's packs are handed over for good. null: they got lost on the way (ask for the tables again: here)
// The sums stand on their own (a worker's given them as they're written): nothing from outside
import { onLeave } from '../pace.js';

// a number as the chip's short ones (the same as three's own DataUtils.toHalfFloat)
export function shorts() { const B = new Uint32Array(512), S = new Uint32Array(512), f = new Float32Array(1), u = new Uint32Array(f.buffer); for (let i = 0; i < 256; i++) { const e = i - 127, [b, s] = e < -27 ? [0, 24] : e < -14 ? [0x0400 >> (-e - 14), -e - 1] : e <= 15 ? [(e + 15) << 10, 13] : e < 128 ? [0x7c00, 24] : [0x7c00, 13]; B[i] = b; B[i | 256] = b | 0x8000; S[i] = S[i | 256] = s; }
  return (v) => { f[0] = Math.max(-65504, Math.min(65504, v)); const q = u[0], e = q >> 23 & 0x1ff; return B[e] + ((q & 0x7fffff) >> S[e]); }; }
// one pack's file -> the bones (a row for each moment), what the fingers are up to, and the list of what's where
export function* opened(b) { const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); yield; const o = 4 + n + ((4 - (n & 3)) & 3), C = H.bones * 8, A = new Int16Array(H.rows * C), F = new Int16Array(H.rows * 16);
  const back = function* (D, C, at) { const L = new Uint8Array(b, at, D.length), U = new Uint8Array(b, at + D.length, D.length), R = D.length / C; let k = 0; for (let c = 0; c < C; c++) { let p = 0; for (let y = 0; y < R; y++, k++) { const e = L[k] | U[k] << 8; p = p + (e >> 1 ^ -(e & 1)) << 16 >> 16; D[y * C + c] = p; } if (c % 3 === 2) yield; } };      // (three columns at a go, a few thousand numbers: 48 was a stutter in a headset)
  yield* back(A, C, o); yield* back(F, 16, o + A.length * 2); yield; H.A = A; H.F = F; return H; }
// all of them end to end: the rows at the top are how they're made (bone by bone, stood still) and `live` for whoever's just been a full one
export function* joined(L, live, m) {
  if (!L.length) throw new Error('no moves for ' + m); const HALF = shorts(), H = L[0], W = H.bones, rows = 1 + live + L.reduce((n, t) => n + t.rows, 0), moves = {}, half = new Uint16Array(rows * W * 8);
  let y = 1 + live; for (const t of L) { if (t.bones !== W) throw new Error('moves of another shape: ' + m); for (const k in t.moves) moves[k] = { ...t.moves[k], at: t.moves[k].at - t.live + y, name: k }; t.y = y; y += t.rows; }
  for (let i = 0; i < W; i++) { const o = i * 8, r = H.rest[i]; half.set([HALF(r[0]), HALF(r[1]), HALF(r[2]), HALF(H.H[i]), 0, 0, 0, HALF(1)], o); for (let l = 1; l <= live; l++) half.set([0, 0, 0, HALF(1), 0, 0, 0, HALF(1)], l * W * 8 + o); } yield;
  const small = new Uint16Array(65536); for (const t of L) { const to = t.y * W * 8, A = t.A; for (let a = 0; a < A.length; a += 8192) { for (let i = a, e = Math.min(a + 8192, A.length); i < e; i++) { const x = A[i]; half[to + i] = x ? small[x & 65535] || (small[x & 65535] = HALF(x / 4096)) : 0; } yield; } }
  return { W, rows, moves, half, packs: L.map(({ A, F, rows, y }) => ({ A, F, rows, y })), rest: H.rest, H: H.H, head: H.head, neck: H.neck, jaw: H.jaw, up: H.up, names: H.names }; }
// only the big bones, and the fingers, are looked at on the page (the rest's the chip's own business)
export function* picked({ W, rows, packs }, bones) { const K = bones.length, P = new Float32Array(rows * K * 8), F = new Float32Array(rows * 16); for (let k = 0; k < K; k++) for (let y = 0; y < rows; y++) P[(y * K + k) * 8 + 3] = P[(y * K + k) * 8 + 7] = 1; yield;
  for (const t of packs) { const C = W * 8, A = t.A, G = t.F; for (let a = 0; a < t.rows; a += 48) { for (let y = a, e = Math.min(a + 48, t.rows); y < e; y++) { for (let k = 0; k < K; k++) for (let j = 0; j < 8; j++) P[((t.y + y) * K + k) * 8 + j] = A[y * C + bones[k] * 8 + j] / 4096; for (let j = 0; j < 16; j++) F[(t.y + y) * 16 + j] = G[y * 16 + j] / 1024; } yield; } } return { P, F }; }

// ---------------------------------------------------------------- the other part of the processor
const unzip = (b) => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const WORK = () => `${shorts}\n${opened}\n${joined}\n${picked}\nconst unzip = ${unzip}, run = (it) => { for (;;) { const r = it.next(); if (r.done) return r.value; } };
onmessage = async ({ data: [n, what, x, a, m] }) => { try { let R, S; if (what === 'tables') { const L = []; for (const b of x) L.push(run(opened(await unzip(b)))); R = run(joined(L, a, m)); S = [R.half.buffer, ...R.packs.flatMap(t => [t.A.buffer, t.F.buffer])]; } else { R = run(picked(x, a)); S = [R.P.buffer, R.F.buffer]; } postMessage([n, R], S); } catch (e) { postMessage([n, null, String((e && e.message) || e)]); } };`;
let W = null, count = 0, idle = 0; const asked = new Map();
const letGo = () => { clearTimeout(idle); if (W) W.terminate(); W = null; for (const [, no] of asked.values()) no(new Error('gone quiet')); asked.clear(); }; onLeave(letGo);
const ask = (msg, give = []) => new Promise((done, no) => { clearTimeout(idle);
  if (!W) { const u = URL.createObjectURL(new Blob([WORK()], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); W.onerror = letGo; W.onmessage = ({ data: [n, R, bad] }) => { const q = asked.get(n); asked.delete(n); if (!asked.size) { clearTimeout(idle); idle = setTimeout(letGo, 4000); } if (q) R ? q[0](R) : q[1](new Error(bad)); }; }
  const n = ++count, late = setTimeout(() => asked.has(n) && letGo(), 15000), end = (f) => (v) => { clearTimeout(late); f(v); }; asked.set(n, [end(done), end(no)]); W.postMessage([n, ...msg], give); });
const slow = async (it, step) => { for (;;) { const r = it.next(); if (r.done) return r.value; await step(); } };
const here = async (blobs, live, m, step) => { const L = []; for (const b of blobs) { const u = await unzip(b); await step(); L.push(await slow(opened(u), step)); } return slow(joined(L, live, m), step); };
export async function tables(blobs, live, m, step, how = '') { if (how !== 'here') try { return await ask(['tables', blobs, live, m]); } catch (e) { if (/^(no moves|moves of)/.test(e.message)) throw e; console.warn('the crowd\'s moves, unpacked here', e); } return here(blobs, live, m, step); }
export async function few(T, bones, step, how = '') { const P = T.packs; if (how === 'here') return slow(picked(T, bones), step); try { return await ask(['few', { W: T.W, rows: T.rows, packs: P }, bones], P.flatMap(t => [t.A.buffer, t.F.buffer])); } catch (e) { console.warn('the crowd\'s moves, picked here', e); return P[0].A.length ? slow(picked(T, bones), step) : null; } }
