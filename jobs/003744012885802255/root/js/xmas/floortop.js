// THE FLOOR YOU SEE. room.floorAt(x, z) is the height of the boards, the slab or the lawn a room's built on. What's drawn there is
// laid on top of it: planks, carpet and tiles (8 to 10 mm), a rug or a doormat (13 to 30), paving and tarmac (12 to 15), and up to
// 10 cm for a kerb or the hump in the road. Anything stood on floorAt was sunk that far in. So:
//  - of.top(x, z): the floor as it's drawn, for feet and people (up to 3.5 cm of covering);
//  - of.under(x, z): the same for things lying about, which also lie on top of a low kerb, a step or a plinth (up to 10 cm).
// How thick it is anywhere is read off the house's own shapes (solid.js has them sorted into half-metre boxes): the first time
// anybody needs to know about a half metre of floor, all of it's worked out in one go (a fraction of a millisecond) and kept, at
// every 2.5 cm. Until solid.js is ready: the usual covering for in there and for out here.
// The moment it was ready, everybody's feet, every loose thing and every bit of food asked at once: a couple of hundred half metres in one
// picture, a twentieth of a second, a few moments after you'd come in. So the ones they'll ask about are worked out first, a few a picture
// (lay), and only then does anybody hear about it (main.js: room.floorSeen).
import { Vector3 } from 'three';
import { FLAT as F } from './solid.js';
const TILE = 0.5, N = 20, C = TILE / N, LOWER = 0.012, FEET = 0.035, THINGS = 0.1, STEP = 0.0005, NONE = 255;      // (kept as half millimetres above floorAt - LOWER; NONE: nothing drawn there)
export function floorTop(room, solid, usual = { in: 0.009, out: 0.006 }) {
  const at = room.floorAt || (() => 0), tiles = new Map(), Y = new Float32Array(N * N), lo = new Float32Array(N * N), hi = new Float32Array(N * N); let kT = NaN, last = null, open = false, todo = null;
  // (away from the house and its garden none of its shapes come into it: nothing to work out)
  const bare = new Uint8Array(N * N * 2).fill(NONE), away = (x, z) => solid.done && solid.nx > 0 && (x + TILE < solid.x0 || z + TILE < solid.z0 || x > solid.x0 + solid.nx * 0.5 || z > solid.z0 + solid.nz * 0.5);
  const make = (i, j) => {
    const x0 = i * TILE, z0 = j * TILE; if (away(x0, z0)) return bare; const T = new Uint8Array(N * N * 2).fill(NONE); let ymin = 1e9, ymax = -1e9; lo.fill(-1e9); hi.fill(-1e9);
    for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const y = Y[a + N * b] = at(x0 + (a + 0.5) * C, z0 + (b + 0.5) * C) || 0; if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
    if (solid.nx) solid.flats(x0, z0, x0 + TILE, z0 + TILE, ymin - LOWER, ymax + THINGS, () => { const ax = F[0], ay = F[1], az = F[2], bx = F[3], by = F[4], bz = F[5], cx = F[6], cy = F[7], cz = F[8];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (d > -1e-9 && d < 1e-9) return;
      const a0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / C - 0.5)), a1 = Math.min(N - 1, Math.floor((Math.max(ax, bx, cx) - x0) / C - 0.5)), b0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / C - 0.5)), b1 = Math.min(N - 1, Math.floor((Math.max(az, bz, cz) - z0) / C - 0.5));
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const px = x0 + (a + 0.5) * C - cx, pz = z0 + (b + 0.5) * C - cz, u = ((bz - cz) * px + (cx - bx) * pz) / d, w = ((cz - az) * px + (ax - cx) * pz) / d; if (u < -0.001 || w < -0.001 || u + w > 1.001) continue;
        const k = a + N * b, h = u * ay + w * by + (1 - u - w) * cy - Y[k]; if (h < -LOWER) continue; if (h <= FEET && h > lo[k]) lo[k] = h; if (h <= THINGS && h > hi[k]) hi[k] = h; } });
    for (let k = 0; k < N * N; k++) { if (lo[k] > -1) T[k] = Math.ceil((lo[k] + LOWER) / STEP); if (hi[k] > -1) T[N * N + k] = Math.ceil((hi[k] + LOWER) / STEP); }
    return T; };
  const thick = (x, z, off) => {
    if (!open) return room.indoors && room.indoors(x, z) ? usual.in : usual.out;
    const i = Math.floor(x / TILE), j = Math.floor(z / TILE), key = (i + 4096) * 8192 + j + 4096; let T = last; if (key !== kT) { T = tiles.get(key); if (!T) tiles.set(key, T = make(i, j)); kT = key; last = T; }
    const v = T[off + Math.min(N - 1, ((x - i * TILE) / C) | 0) + N * Math.min(N - 1, ((z - j * TILE) / C) | 0)]; return v === NONE ? 0 : v * STEP - LOWER; };
  // this many milliseconds more of the ones that are about to be asked for. True once they're all there (by then people have walked on a bit: round again, till there's next to nothing left. early: they're not all in yet, so nobody's told)
  const lay = (ms, game, early = false) => { if (open) return true; if (!solid.done) return false; const end = performance.now() + ms; for (;;) {
    if (!todo) { const S = new Set(); wanted(game, (x, z) => { const i = Math.floor(x / TILE), j = Math.floor(z / TILE), key = (i + 4096) * 8192 + j + 4096; if (!tiles.has(key)) S.add(key); }); if (S.size < 3) return early || (open = true); todo = [...S]; if (performance.now() > end) return false; }
    while (todo.length) { const key = todo.pop(); if (!tiles.has(key)) { const j = key % 8192; tiles.set(key, make((key - j) / 8192 - 4096, j - 4096)); if (performance.now() > end) return false; } } todo = null; } };
  // AND ONCE THAT'S DONE, the ground all round you, nearest first, one half metre a go: everybody in a fight runs about on ground nobody's asked about yet, and every new half metre of it was worked out in the
  // middle of it all, in whichever picture they trod on it. True while there's more to do. (r: how far out, metres. Walked away from where it was begun? Round you again)
  let cx = NaN, cz = NaN, ring = 0, step = 0; const ahead = (x, z, r = 11) => {
    if (!open || !solid.done) return false; const i0 = Math.floor(x / TILE), j0 = Math.floor(z / TILE); if (!(Math.abs(i0 - cx) < 6 && Math.abs(j0 - cz) < 6)) { cx = i0; cz = j0; ring = step = 0; }
    for (let look = 0; look < 60; look++) { if (ring * TILE > r) return false; const side = 2 * ring, n = Math.max(1, 4 * side); if (step >= n) { step = 0; ring++; continue; }
      const q = side ? Math.floor(step / side) : 0, k = side ? step % side - ring : 0; step++; const i = cx + (q === 0 ? k : q === 1 ? ring : q === 2 ? -k : -ring), j = cz + (q === 0 ? -ring : q === 1 ? k : q === 2 ? ring : -k), key = (i + 4096) * 8192 + j + 4096;
      if (!tiles.has(key)) { tiles.set(key, make(i, j)); return true; } } return true; };
  // the highest flat thing drawn at x, z, no higher than y and no more than `deep` under it: a table, a shelf, a roof, the floor itself.
  // -Infinity: nothing there. null: not known yet (solid.js is still going round the house)
  const O = new Float64Array(4), over = () => { const x = O[0], z = O[1], y = O[2], ax = F[0], ay = F[1], az = F[2], bx = F[3], by = F[4], bz = F[5], cx = F[6], cy = F[7], cz = F[8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (d > -1e-9 && d < 1e-9) return; const px = x - cx, pz = z - cz, u = ((bz - cz) * px + (cx - bx) * pz) / d, w = ((cz - az) * px + (ax - cx) * pz) / d; if (u < -0.001 || w < -0.001 || u + w > 1.001) return; const h = u * ay + w * by + (1 - u - w) * cy; if (h <= y && h >= O[3] && h > best) best = h; }; let best = -Infinity;
  // (a bit of food come down on a table asks about each of its corners, dozens of them, every picture till it's still, and each one went through everything in that half metre of the house:
  //  up to ten thousandths of a second. So what's flat and facing up in one of solid.js's half metres is gone through the once, and sorted into ten centimetres by ten: the rest of them only have
  //  what's over those to look through, from the ground to the roof (something falling asks lower down each time). Out in the garden that's a handful, out of thousands. over() lets a thing count a thousandth of its size past its edge)
  const LISTS = new Map(), K = 5; let L = null, qx = 0, qz = 0;
  const pick = () => { const x1 = Math.max(F[0], F[3], F[6]), x0 = Math.min(F[0], F[3], F[6]), z1 = Math.max(F[2], F[5], F[8]), z0 = Math.min(F[2], F[5], F[8]), ex = (x1 - x0) * 0.002, ez = (z1 - z0) * 0.002;
    const a0 = Math.max(0, Math.floor((x0 - ex - qx) / TILE * K)), a1 = Math.min(K - 1, Math.floor((x1 + ex - qx) / TILE * K)), b0 = Math.max(0, Math.floor((z0 - ez - qz) / TILE * K)), b1 = Math.min(K - 1, Math.floor((z1 + ez - qz) / TILE * K));
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const l = L[a + K * b]; for (let i = 0; i < 9; i++) l.push(F[i]); } };
  const on = (x, z, y, deep = 6) => { if (!solid.done || !solid.nx) return null; best = -Infinity; O[0] = x; O[1] = z; O[2] = y; O[3] = y - deep;
    const gx = (x - solid.x0) / TILE, gz = (z - solid.z0) / TILE, i = Math.floor(gx), j = Math.floor(gz); if (!(i >= 0 && j >= 0 && i < solid.nx && j < solid.nz)) return best;
    const key = i * 65536 + j; let T = LISTS.get(key);
    if (!T) { if (LISTS.size > 160) LISTS.clear(); L = []; for (let n = 0; n < K * K; n++) L.push([]); qx = solid.x0 + i * TILE; qz = solid.z0 + j * TILE; solid.flats(qx + 1e-6, qz + 1e-6, qx + TILE - 1e-6, qz + TILE - 1e-6, -1e6, 1e6, pick); LISTS.set(key, T = L.map(l => Float64Array.from(l))); L = null; }
    const M = T[Math.min(K - 1, Math.floor((gx - i) * K)) + K * Math.min(K - 1, Math.floor((gz - j) * K))]; for (let k = 0; k < M.length; k += 9) { for (let q = 0; q < 9; q++) F[q] = M[k + q]; over(); } return best; };
  return { on, top: (x, z) => (at(x, z) || 0) + thick(x, z, 0), under: (x, z) => (at(x, z) || 0) + thick(x, z, N * N), lay, ahead, get ready() { return open; }, tiles };
}
// where the floor will be wanted: under everybody's feet, and under and just round everything lying about
const _c = new Vector3();
function wanted(g, f) {
  const round = (x, z, r) => { if (!(x > -4000 && x < 4000 && z > -4000 && z < 4000)) return; f(x, z); f(x + r, z); f(x - r, z); f(x, z + r); f(x, z - r); };
  for (const c of g.cast) if (c.rag && c.rag.root) round(c.rag.root.x, c.rag.root.z, 0.2); round(g.player.head.x, g.player.head.z, 0.2); for (const it of g.items.items) if (!it.dead) round(it.pos.x, it.pos.z, 0.12); if (g.loose) for (const e of g.loose.list) { g.loose.centreOf(e, _c); round(_c.x, _c.z, Math.min(0.3, 0.45 * e.size)); }
}
