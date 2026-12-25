// A PARKED CAR THAT ISN'T THERE ANY MORE (the dream): not drawn (park.js leaves out whatever's `taken`), its long shadow lifted off the ground, and nothing solid where it stood, for
// you, for anything that's thrown, or for another car. And all of it put back again just as it was.
// What's solid in the park is written down as how far each spot is from the nearest solid thing (park.js, field()). Take a car away and the spots nearest to it are nearer to
// something else now: how far is worked out from the ones round about, which already know.
import * as THREE from 'three';
import { GRID } from '../../levels/park.js';
import { shade } from '../../levels/outsun.js';
import { SUN } from '../../levels/outsun.js';
const { HALF, GR, NG } = GRID, REACH = 6.3, PAD = 17, NEAR = 0.35;      // (REACH: as far off as it's written down; PAD: how many spots each way of it could be affected)
const off = (T, x, z) => { const dx = x - T.x, dz = z - T.z, a = Math.abs(dx * T.c - dz * T.s) - 0.95, b = Math.abs(dx * T.s + dz * T.c) - 2.15; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)); };
// how far each spot is from the car alone, done just as the map was (make.py: solid or not every quarter of a metre, then how far from the middles of those), so it can be told what's down to the car. (LEAN: the map's a quarter of a metre
// out, across and down. If it's ever put right this notices)
const FINE = 0.25, FAT = 0.1, LEAN = [0.25, 0]; function* own(T, F, i0, j0, n) {
  const inn = [], rim = [], sq = (x, z) => { const dx = x - T.x, dz = z - T.z; return Math.max(Math.abs(dx * T.c - dz * T.s) - 0.95, Math.abs(dx * T.s + dz * T.c) - 2.15) - FAT; }; const u = Math.round(T.x / FINE), v = Math.round(T.z / FINE); for (let j = v - 12; j <= v + 12; j++) for (let i = u - 12; i <= u + 12; i++) { const d = sq(i * FINE, j * FINE); if (d < 0) inn.push(i * FINE, j * FINE); else if (d < 0.36) rim.push(i * FINE, j * FINE); }
  let best = null, bn = -1; for (const o of LEAN) { const C = new Float32Array(n * n); let hit = 0; for (let j = 0; j < n; j++) { if (j % 9 === 0) yield; for (let i = 0; i < n; i++) { const x = (i0 + i) * GR + o, z = (j0 + j) * GR + o, solid = sq(x, z) < 0, P = solid ? rim : inn; let d = 99; for (let k = 0; k < P.length; k += 2) { const a = P[k] - x, b = P[k + 1] - z, e = a * a + b * b; if (e < d) d = e; } d = Math.sqrt(d); if (solid) d = -d; C[j * n + i] = d; if (d < 1.5 && Math.abs(F[j * n + i] - d) < 0.14) hit++; } } if (hit > bn) { bn = hit; best = C; } } return best; }

export class Gaps {
  constructor(g, D) { this.g = g; this.D = D; this.park = g.room.park; this.all = []; this.todo = []; this.park.onSquare = (s) => { for (const T of this.all) { this.mark(T, [s], true); if (T.gone) this.lift(T, [s]); } }; }
  // (what open() leaves to be done: a little of it a picture, or it was a stop just as you'd got in)
  update() { if (!this.todo.length) return; const t0 = performance.now(); do { if (this.todo[0].next().done) this.todo.shift(); } while (this.todo.length && performance.now() - t0 < 1.5); }
  finish(T) { for (const j of T.jobs || []) { const i = this.todo.indexOf(j); if (i < 0) continue; this.todo.splice(i, 1); while (!j.next().done); } T.jobs = null; }
  mark(T, squares, on) { for (const s of squares) for (const t of s.things) if ((/^pc-car/.test(t.id) || t.id === 'pc-reindeer') && Math.hypot(t.x - T.x, t.z - T.z) < NEAR && (!on || t.taken !== true)) t.taken = on; if (T.far) T.far.taken = on; this.park.dirty = true; }
  // (it's a real one now, stood in the same place: still as solid as it was)
  hide(T) { T.gone = false; T.was = []; this.all.push(T); this.mark(T, this.park.sq.values(), true); }
  // it's being driven off: nothing's left there
  open(T) { if (T.gone) return; T.gone = true; if (T.far) T.far.gone = true; T.jobs = [this.lifting(T, [...this.park.sq.values()]), this.sunning(T)]; this.todo.push(...T.jobs);
    const R = this.g.room, B = R.blockers || []; T.blocks = B.filter(b => b.park && b.y1 === 1.5 && off(T, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) < -0.2); for (const b of T.blocks) B.splice(B.indexOf(b), 1); if (T.blocks.length) this.D.map(T.blocks); }
  back(T) { const i = this.all.indexOf(T); if (i < 0) return; this.finish(T); if (T.far) { T.far.gone = false; T.far.ajar = 0; } this.all.splice(i, 1); this.mark(T, this.park.sq.values(), false); for (const [A, k, v] of T.was) A[k] = v; T.was.length = 0; if (!T.gone) return; T.gone = false; this.sun(T, true); if (T.blocks.length) { this.g.room.blockers.push(...T.blocks); this.D.map(T.blocks); T.blocks = []; } }
  // everything back, the last one taken first
  stop() { for (const T of [...this.all].reverse()) this.back(T); }
  dispose() { this.stop(); if (this.park) this.park.onSquare = null; }

  lift(T, squares) { const j = this.lifting(T, squares); while (!j.next().done); }
  *lifting(T, squares) {
    const i0 = Math.round(T.x / GR) - PAD, j0 = Math.round(T.z / GR) - PAD, n = PAD * 2 + 1, L = squares.filter(s => Math.abs(s.x - T.x) < HALF + PAD * GR && Math.abs(s.z - T.z) < HALF + PAD * GR); if (!L.length) return;
    for (const which of ['walk', 'drive']) {
      const F = new Float32Array(n * n).fill(NaN), mine = new Uint8Array(n * n), spots = []; const each = (fn) => { for (const s of L) { const u0 = Math.round((s.x - HALF) / GR), v0 = Math.round((s.z - HALF) / GR); for (let j = Math.max(j0, v0); j < Math.min(j0 + n, v0 + NG); j++) for (let i = Math.max(i0, u0); i < Math.min(i0 + n, u0 + NG); i++) fn(s[which], (j - v0) * NG + i - u0, (j - j0) * n + i - i0); } };
      each((A, k, q) => { F[q] = A[k] * 0.05; }); const C = yield* own(T, F, i0, j0, n), out = F.slice(); yield;
      // whose doing each spot is: the car's own, near enough, or something else's. Something solid that ran into the car is only as thick now as it's far from where the car was
      for (let q = 0; q < n * n; q++) { const f = F[q], d = C[q]; if (f !== f) continue; if (d < 0 || (d < REACH && Math.abs(f - d) < 0.3) || (f < 0 && f > -0.36 && d < 0.27)) mine[q] = 1; else if (f < -d) out[q] = -d; }
      for (let q = 0; q < n * n; q++) if (!mine[q] && F[q] === F[q]) { const i = q % n, j = (q / n) | 0; let edge = false; for (let b = -2; b <= 2 && !edge; b++) for (let a = -2; a <= 2; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < n && v < n && mine[v * n + u]) { edge = true; break; } } if (edge) spots.push(i, j, out[q]); }
      yield;
      for (let q = 0; q < n * n; q++) if (mine[q]) { const i = q % n, j = (q / n) | 0; let d = REACH; for (let k = 0; k < spots.length; k += 3) { const e = spots[k + 2] + Math.hypot(spots[k] - i, spots[k + 1] - j) * GR; if (e < d) d = e; } out[q] = Math.max(F[q], d); }
      each((A, k, q) => { if (out[q] === F[q]) return; T.was.push([A, k, A[k]]); A[k] = Math.min(127, Math.round(out[q] * 20)); }); yield;
    } }
  // the shade it threw (outsun.js: how high up the shade comes over every spot): down to the ground again, over as far as the sun would have thrown it
  sun(T, back = false) { const j = this.sunning(T, back); while (!j.next().done); }
  *sunning(T, back = false) {
    const U = shade.uniforms, t = U.osField.value, r = this.g.renderer, I = t && t.image; if (!I || !I.data || I.width < 9) return; const A = U.osAt.value, H = U.osHigh.value, cw = 1 / A.z / I.width, cd = 1 / A.w / I.height, step = H.y / 255;
    if (!back) { const l = Math.hypot(SUN.x, SUN.z), ux = SUN.x / l, uz = SUN.z / l, tip = SUN.y / l, far = 1.42 / tip + 0.6, ex = T.x - ux * far, ez = T.z - uz * far, i0 = Math.max(0, Math.floor((Math.min(T.x, ex) - 2.6 - A.x) / cw)), i1 = Math.min(I.width - 1, Math.ceil((Math.max(T.x, ex) + 2.6 - A.x) / cw)), j0 = Math.max(0, Math.floor((Math.min(T.z, ez) - 2.6 - A.y) / cd)), j1 = Math.min(I.height - 1, Math.ceil((Math.max(T.z, ez) + 2.6 - A.y) / cd)); if (i1 <= i0 || j1 <= j0) return;
      const w = i1 - i0 + 1, h = j1 - j0 + 1, old = new Uint8Array(w * h), now = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (i === 0 || i === w >> 1) yield; const k = (j0 + j) * I.width + i0 + i, v = I.data[k], x = A.x + (i0 + i + 0.5) * cw, z = A.y + (j0 + j + 0.5) * cd, y = this.park.ground(x, z); old[j * w + i] = now[j * w + i] = v; let top = -9; for (let s = 0; s < far + 2; s += 0.2) if (off(T, x + ux * s, z + uz * s) < 0.45) { top = 1.42 + (T.y || 0) - Math.max(0, s - 0.3) * tip; break; } if (H.x + v * step <= top + 0.25) now[j * w + i] = Math.round((y - H.x) / step); }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, v = I.data[(j0 + j) * I.width + i0 + i]; if (now[k] === old[k]) now[k] = v; old[k] = v; } T.shade = { i0, j0, w, h, old, now }; }
    const Q = T.shade; if (!Q) return; const a = back ? Q.old : Q.now; for (let j = 0; j < Q.h; j++) I.data.set(a.subarray(j * Q.w, (j + 1) * Q.w), (Q.j0 + j) * I.width + Q.i0);
    const p = new THREE.DataTexture(a, Q.w, Q.h, THREE.RedFormat); p.unpackAlignment = 1; try { r.copyTextureToTexture(p, t, null, new THREE.Vector2(Q.i0, Q.j0)); } catch (e) { console.warn('shade', e); } p.dispose(); }
}
