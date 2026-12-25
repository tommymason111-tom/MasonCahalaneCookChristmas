// A CHALKBOARD YOU CAN HANG ANYWHERE: a proper one, in a wooden frame with mitred corners, a ledge with the chalk and the rubber on it, and writing in real chalk strokes (chalk.js). It's for telling you
// how something's done, right by the thing itself (bar_board.js behind the bar, club_boards.js by the darts, the pool table and the rest, home_notes.js at Nan's).
//
//   b = new Chalkboard({ into, at: [x, y, z], ry, w, h, name, px, frame, ledge, tilt, back })     at: the middle of its back, against the wall. It faces along ry (0: +z). tilt: leaning out
//                                                                                               at the top, so it looks down at you; back: how far off the wall its top is then (two struts hold it)
//   b.write(key, jobs)     what's on it: a list of (g, W, H, b) => {}, each a bit of the writing (in millimetres from its top left corner). The same key again: nothing's done
//   b.steps(key, S)        a list with the done ones ticked, and what to do now in big letters. S: { name, list, at (which one's now, from 0), now }
//   b.howto(key, S)        S: { name, rows: [[big, small]...], foot }: how something's done, a few big lines
//   b.dim(k)  b.show(on)  b.dispose()
//
// COSTS NEXT TO NOTHING: two flat drawings (the wood's one shape, the slate's one picture). It's only written on when it changes, a line a picture (tick: one bit of one board, whichever's waiting), and it's only
// sent to the graphics chip when it's all there, so nobody ever sees half a board, or a hitch
import * as THREE from 'three';
import { slate, write, line, wide } from './chalk.js';
import { quiet } from './vrparts.js';

export const CHALK = { white: '#eeebe2', yellow: '#f6d873', pink: '#f0a3a3', green: '#a6dba0', blue: '#a9d4f5', dim: '#8f958f' };
const ALL = new Set();
// (called once a picture by whoever has one: main.js) one bit of one board
export function tick() { for (const b of ALL) if (b.jobs.length) { b.step(); return; } }

// a length of moulding: the outline of its end, run round the outside of the board and mitred at the corners
function frame(w, h, wood, ledge, back) {
  const P = [], N = [], C = [], I = [], c = new THREE.Color(), push = (a, b, d, e, col, k = 1) => { const u = b.clone().sub(a), v = e.clone().sub(a), n = u.cross(v).normalize(), i = P.length / 3; c.set(col); for (const [p, q] of [[a, 1], [b, 0.93], [d, 0.97], [e, 1.04]]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(c.r * k * q, c.g * k * q, c.b * k * q); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = 0.034, prof = [[0, 0], [0, 0.017], [0.006, 0.023], [0.014, 0.0245], [0.024, 0.021], [0.028, 0.0155], [S, 0.0135], [S, 0.0075]], at = (o, z) => [V(-w / 2 + o, h / 2 - o, z), V(w / 2 - o, h / 2 - o, z), V(w / 2 - o, -h / 2 + o, z), V(-w / 2 + o, -h / 2 + o, z)];      // (how far in from the edge, how far out from the wall)
  for (let i = 0; i < prof.length - 1; i++) { const A = at(...prof[i]), B = at(...prof[i + 1]); for (let s = 0; s < 4; s++) { const e = (s + 1) % 4; push(A[s], B[s], B[e], A[e], wood, (s % 2 ? 0.92 : 1) * (i === 3 ? 1.12 : i > 4 ? 0.72 : 1)); } }
  const box = (x, y, z, a, b, d, col, k = 1) => { const x0 = x - a / 2, x1 = x + a / 2, y0 = y - b / 2, y1 = y + b / 2, z0 = z - d / 2, z1 = z + d / 2; push(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), col, k); push(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), col, k * 1.1); push(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), col, k * 0.6); push(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), col, k * 0.85); push(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), col, k * 0.85); };
  if (back) for (const s of [-1, 1]) box(s * w * 0.36, h / 2 - 0.05, -back / 2, 0.022, 0.03, back, '#3a2b20');
  if (ledge) { const L = w * 0.62, y = -h / 2 + 0.002, X = L / 2; box(0, y, 0.041, L, 0.011, 0.05, wood); box(0, y + 0.009, 0.0635, L, 0.009, 0.006, wood, 0.95);
    // two sticks of chalk and the rubber (a felt pad on a wooden back)
    const stick = (x, z, l, r, col, a) => { const n = 9, co = Math.cos(a), si = Math.sin(a), Y = y + 0.0055 + r; for (let i = 0; i < n; i++) { const p = i / n * Math.PI * 2, q = (i + 1) / n * Math.PI * 2, f = (t, g) => V(x + co * t - si * Math.cos(g) * r, Y + Math.sin(g) * r, z + si * t + co * Math.cos(g) * r); push(f(-l / 2, p), f(-l / 2, q), f(l / 2, q), f(l / 2, p), col, 0.8 + 0.25 * Math.sin((p + q) / 2)); push(f(l / 2, p), f(l / 2, q), V(x + co * l / 2, Y, z + si * l / 2), V(x + co * l / 2, Y, z + si * l / 2), col, 0.9); push(f(-l / 2, q), f(-l / 2, p), V(x - co * l / 2, Y, z - si * l / 2), V(x - co * l / 2, Y, z - si * l / 2), col, 0.9); } };
    stick(-X * 0.62, 0.042, 0.062, 0.0048, '#f4f1e8', 0.1); stick(-X * 0.34, 0.046, 0.038, 0.0048, '#f2cf5a', -0.25); box(X * 0.62, y + 0.0055 + 0.008, 0.041, 0.105, 0.016, 0.034, '#4a4e52'); box(X * 0.62, y + 0.0055 + 0.021, 0.041, 0.107, 0.011, 0.036, '#c79a5e'); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); return G;
}

export class Chalkboard {
  constructor({ into, at, ry = 0, w = 0.9, h = 0.7, name = 'a chalkboard', px = 900, frame: wood = '#6d4526', ledge = true, tilt = 0, back = 0, lit = null, seed = 3 }) {
    this.w = w; this.h = h; this.jobs = []; this.key = null; this.seed = seed; const M = 0.034, iw = this.iw = w - M * 2, ih = this.ih = h - M * 2, G = this.root = new THREE.Group(); G.name = name; G.position.set(...at); G.rotation.order = 'YXZ'; G.rotation.set(tilt, ry, 0);
    const cv = this.cv = document.createElement('canvas'); cv.width = Math.round(iw * px); cv.height = Math.round(ih * px); this.g = cv.getContext('2d', { willReadFrequently: true }); this.k = px / 1000; const t = this.tex = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.keep = true;
    const s = this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(iw + 0.002, ih + 0.002), new THREE.MeshBasicMaterial({ map: t, color: 0xd8d2c6, toneMapped: false })); s.position.z = 0.0085; const f = this.wood = new THREE.Mesh(frame(w, h, wood, ledge, back), lit || new THREE.MeshLambertMaterial({ vertexColors: true })); this.own = !lit;
    for (const o of [s, f]) { quiet(o); o.userData.park = true; o.geometry.userData.keep = true; o.raycast = () => {}; o.name = name; G.add(o); } into.add(G); G.updateMatrixWorld(true); G.matrixAutoUpdate = s.matrixAutoUpdate = f.matrixAutoUpdate = false; s.updateMatrix(); f.updateMatrix(); ALL.add(this); this.wipe(); }
  wipe() { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); slate(g, 0, 0, this.cv.width, this.cv.height, this.seed); }
  // ---- writing on it
  write(key, jobs) { if (key === this.key) return; this.key = key; this.jobs = [() => this.wipe(), ...jobs, () => { this.tex.needsUpdate = true; }]; }
  step() { const f = this.jobs.shift(), g = this.g; g.setTransform(this.k, 0, 0, this.k, 0, 0); try { f(g, this.iw * 1000, this.ih * 1000, this); } catch (e) { this.jobs = []; console.warn('chalkboard', e); } }
  finish() { while (this.jobs.length) this.step(); }
  steps(key, S) {
    if (key === this.key) return; if (this.iw > this.ih * 3) return this.across(key, S); const W = this.iw * 1000, H = this.ih * 1000, n = S.list.length, m = W * 0.05, J = [], most = 9, now = S.now || S.list[S.at] || '', i0 = Math.max(0, Math.min(n - most, S.at - 4)), show = S.list.slice(i0, i0 + most);
    const T = Math.min(58, H * 0.085), top = m * 0.9 + T, box = H * 0.27, gap = Math.min(58, (H - top - 34 - box) / show.length), z = Math.min(33, gap * 0.6);
    J.push((g) => { write(g, S.name, W / 2, top, T, { align: 'center', c: CHALK.yellow, fit: W - m * 2, w: T * 0.095 }); const w = Math.min(W - m * 2, wide(S.name, T)); line(g, [[W / 2 - w / 2, top + 13], [W / 2 + w / 2, top + 10]], { c: CHALK.yellow, w: 3.4 }); });
    show.forEach((t, k) => { const i = i0 + k, y = top + 34 + gap * (k + 0.72), done = i < S.at, me = i === S.at; J.push((g) => { const x = m + z * 1.9; if (done) line(g, [[m + z * 0.2, y - z * 0.42], [m + z * 0.6, y], [m + z * 1.4, y - z * 1.05]], { c: CHALK.green, w: 4.6, seed: i }); else if (me) line(g, [[m, y - z * 0.45], [m + z * 1.35, y - z * 0.45], [m + z * 0.9, y - z * 0.95], [m + z * 1.35, y - z * 0.45], [m + z * 0.9, y + z * 0.05]], { c: CHALK.yellow, w: 4.6, seed: i }); else write(g, `${i + 1}.`, m + z * 0.25, y, z * 0.86, { c: CHALK.dim, seed: i });
      write(g, t, x, y, me ? z * 1.1 : z * 0.92, { c: done ? CHALK.dim : me ? CHALK.yellow : CHALK.white, fit: W - x - m, seed: i + 4 }); }); });
    J.push((g) => this.big(g, now, m, H - box - m * 0.55, W - m * 2, box, S.at)); this.write(key, J); }
  // the same on a long low board: the list in two columns, and what to do now in the box on the right
  across(key, S) {
    const W = this.iw * 1000, H = this.ih * 1000, n = S.list.length, m = H * 0.075, J = [], L = W * 0.64, T = H * 0.135, top = m + T, most = 10, now = S.now || S.list[S.at] || '', i0 = Math.max(0, Math.min(n - most, S.at - 5)), show = S.list.slice(i0, i0 + most), rows = Math.max(3, Math.ceil(show.length / 2)), gap = Math.min(H * 0.17, (H - top - m * 1.5) / rows), z = gap * 0.52, cw = (L - m * 2) / 2;
    J.push((g) => { write(g, S.name, m * 1.4, top, T, { c: CHALK.yellow, fit: L * 0.66, w: T * 0.095 }); const w = Math.min(L * 0.66, wide(S.name, T)); line(g, [[m * 1.4, top + 12], [m * 1.4 + w, top + 9]], { c: CHALK.yellow, w: 3.2 }); if (n > 1) write(g, `step ${S.at + 1} of ${n}`, L - m, top, T * 0.62, { align: 'right', c: CHALK.pink }); });
    show.forEach((t, k) => { const i = i0 + k, c = Math.floor(k / rows), x0 = m * 1.4 + c * cw, y = top + m * 0.7 + gap * (k % rows + 0.78), done = i < S.at, me = i === S.at; J.push((g) => { if (done) line(g, [[x0, y - z * 0.42], [x0 + z * 0.4, y], [x0 + z * 1.2, y - z * 1.05]], { c: CHALK.green, w: 4, seed: i }); else if (me) line(g, [[x0 - z * 0.1, y - z * 0.45], [x0 + z * 1.2, y - z * 0.45], [x0 + z * 0.75, y - z * 0.95], [x0 + z * 1.2, y - z * 0.45], [x0 + z * 0.75, y + z * 0.05]], { c: CHALK.yellow, w: 4, seed: i }); else write(g, `${i + 1}.`, x0, y, z * 0.9, { c: CHALK.dim, seed: i });
      write(g, t, x0 + z * 1.75, y, z, { c: done ? CHALK.dim : me ? CHALK.yellow : CHALK.white, fit: cw - z * 2.4, seed: i + 4, w: z * (me ? 0.11 : 0.09) }); }); });
    J.push((g) => this.big(g, now, L, m, W - L - m, H - m * 2, S.at)); this.write(key, J); }
  // what to do now, big, in a chalk box
  big(g, s, x, y, w, h, seed = 1) { line(g, [[x, y + 3], [x + w, y], [x + w - 2, y + h], [x + 2, y + h - 3], [x, y + 3]], { c: CHALK.yellow, w: 3.6, seed: seed + 2 }); const L = fold(s, w - 40, h - 26, 62); L.lines.forEach((l, i) => write(g, l, x + w / 2, y + (h - L.lines.length * L.z * 1.5) / 2 + L.z * (1.24 + i * 1.5), L.z, { align: 'center', c: CHALK.white, w: L.z * 0.1, seed: seed + i })); }
  howto(key, S) {
    if (key === this.key) return; if (this.iw > this.ih * 3) return this.along(key, S); const W = this.iw * 1000, H = this.ih * 1000, m = W * 0.06, J = [], T = Math.min(S.big || 64, H * 0.11), top = m * 0.8 + T, foot = S.foot ? H * 0.17 : 0, n = S.rows.length, gap = (H - top - 26 - foot - m * 0.4) / n;
    J.push((g) => { write(g, S.name, W / 2, top, T, { align: 'center', c: CHALK.yellow, fit: W - m * 2, w: T * 0.095 }); const w = Math.min(W - m * 2, wide(S.name, T)); line(g, [[W / 2 - w / 2, top + 13], [W / 2 + w / 2, top + 10]], { c: CHALK.yellow, w: 3.4 }); });
    S.rows.forEach((r, i) => J.push((g) => { const [a, b, c] = Array.isArray(r) ? r : [r], y = top + 26 + gap * i, hot = c === 'now', x = m; const Z = fold(a, W - m * 2, b ? gap * 0.6 : gap * 0.92, Math.min(S.z || 52, gap * (b ? 0.44 : 0.6))); const tall = Z.lines.length * Z.z * 1.42 + (b ? gap * 0.3 : 0), y0 = y + (gap - tall) / 2; Z.lines.forEach((l, k) => write(g, l, S.left ? x : W / 2, y0 + Z.z * (1.1 + k * 1.42), Z.z, { align: S.left ? 'left' : 'center', c: hot ? CHALK.yellow : CHALK.white, w: Z.z * 0.098, seed: i + k })); if (b) { const q = Math.min(gap * 0.24, 32); write(g, b, S.left ? x : W / 2, y0 + Z.lines.length * Z.z * 1.42 + q * 1.35, q, { align: S.left ? 'left' : 'center', c: CHALK.blue, fit: W - m * 2, seed: i + 9 }); } }));
    if (S.foot) J.push((g) => { line(g, [[m, H - foot], [W - m, H - foot - 4]], { w: 2.6, c: CHALK.dim }); const L = fold(S.foot, W - m * 2, foot - 30, 40); L.lines.forEach((l, i) => write(g, l, W / 2, H - foot + (foot - L.lines.length * L.z * 1.42) / 2 + L.z * (1.1 + i * 1.42), L.z, { align: 'center', c: CHALK.pink, seed: i })); }); this.write(key, J); }
  along(key, S) {
    const W = this.iw * 1000, H = this.ih * 1000, m = H * 0.08, T = H * 0.17, top = m + T, n = S.rows.length, cw = (W - m * 2) / n, J = [(g) => { write(g, S.name, W / 2, top, T, { align: 'center', c: CHALK.yellow, fit: W - m * 2, w: T * 0.095 }); const w = Math.min(W - m * 2, wide(S.name, T)); line(g, [[W / 2 - w / 2, top + 13], [W / 2 + w / 2, top + 10]], { c: CHALK.yellow, w: 3.4 }); }];
    S.rows.forEach((r, i) => J.push((g) => { const x = m + cw * (i + 0.5), h = H - top - m * 1.4, y = top + m * 0.9, Z = fold(r[0], cw - 40, h * 0.62, H * 0.145), q = Math.min(Z.z * 0.72, H * 0.085), R = r[1] ? fold(r[1], cw - 40, h * 0.42, q) : { lines: [], z: q }, tall = Z.lines.length * Z.z * 1.42 + R.lines.length * R.z * 1.5 + (R.lines.length ? 8 : 0), y0 = y + (h - tall) / 2; if (i) line(g, [[x - cw / 2, y + 6], [x - cw / 2 + 2, y + h - 6]], { c: CHALK.dim, w: 2.4 });
      Z.lines.forEach((l, k) => write(g, l, x, y0 + Z.z * (1.1 + k * 1.42), Z.z, { align: 'center', seed: i + k, w: Z.z * 0.098 })); R.lines.forEach((l, k) => write(g, l, x, y0 + Z.lines.length * Z.z * 1.42 + 8 + R.z * (1.1 + k * 1.5), R.z, { align: 'center', c: CHALK.blue, seed: i + k + 5 })); })); this.write(key, J); }
  // ---- the rest
  dim(k) { this.sheet.material.color.setHex(0xd8d2c6).multiplyScalar(k); if (this.own) this.wood.material.color.setScalar(k); }
  show(on) { if (this.root.visible !== on) this.root.visible = on; }
  dispose() { ALL.delete(this); this.jobs = []; this.root.removeFromParent(); this.sheet.geometry.dispose(); this.wood.geometry.dispose(); this.sheet.material.dispose(); if (this.own) this.wood.material.dispose(); this.tex.dispose(); }
}
// words over as many lines as it takes, as big as will fit (z: the biggest a capital's to be)
export function fold(s, w, h, z) { let L; for (; ; z *= 0.95) { L = ['']; for (const q of String(s).split(' ')) { const t = L[L.length - 1], n = t ? t + ' ' + q : q; if (t && wide(n, z) > w) L.push(q); else L[L.length - 1] = n; } if (z < 8 || L.length * z * 1.45 <= h && L.every(l => wide(l, z) <= w)) return { lines: L, z }; } }
