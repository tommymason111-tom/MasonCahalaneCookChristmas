// DARTS in the clubhouse. The board on the far wall's a real one: three darts, a line to stand at, and the score chalked up beside it.
//   headset    point at the board and squeeze (or pull the trigger): there's a dart in your hand, and a ring on the board where it's going. Hold it steady and the ring closes in. Flick it and let go
//              (or just let go): it goes to the ring. How you flicked it moves it a little. Squeeze again for the next. The ring stays where you were aiming while your arm's moving, because
//              nobody can keep a controller pointed at a treble twenty while they're throwing it
//   screen     tap the board where you want it. (The button says DARTS when you're looking at it; after that it changes the game)
// Three to a turn, then they come back to you by themselves. THE GAMES, chalked on the little board to the right of it (point at one or tap it): 501, 301, round the clock, and just a throw.
// 501 and 301 finish on nought exactly, any way you like (no doubles needed: it's Christmas); go past it and it's bust, back to where that turn started. Round the clock's one to twenty, then the bull;
// a double or a treble counts as its number. Your fewest darts are remembered on the device.
// Nobody gets hit: with somebody in the way it's not thrown, and if they walk in front of one it drops at their feet.
import * as THREE from 'three';
import { step } from '../pace.js';
import { POSES } from './grips.js';
import { free } from './club_things.js';
import { slate, write, line } from './chalk.js';

const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, FACE = 13.34, BX = 10.25, BY = 1.75, G = 9.81, N = 3, TAIL = V().set(0, 0, -1);
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
// the three left in it (where the room was built with them): how far right and up of the middle, and how they've tipped
const LEFT = [[0.012, 0.1035, 0.1], [-0.03, 0.098, -0.12], [0.05, -0.06, 0.05]], PULL = { lo: [10.05, 1.55, 13.19], hi: [10.45, 1.98, 13.3465] };
export const GAMES = { 501: '501', 301: '301', clock: 'Round the clock', free: 'Just a throw' };
// what a dart's worth, r right and u up of the middle (metres)
export function scoreAt(r, u) {
  const d = Math.hypot(r, u) * 1000; if (d <= 7.2) return { v: 50, n: 25, m: 2, name: 'Bullseye!' }; if (d <= 15.9) return { v: 25, n: 25, m: 1, name: '25' }; if (d > 170) return { v: 0, n: 0, m: 0, name: d > 225 ? 'Off the board' : 'Just outside' };
  const n = ORDER[(Math.round(Math.atan2(r, u) / (Math.PI / 10)) + 20) % 20], m = d >= 162 ? 2 : d >= 99 && d <= 107 ? 3 : 1; return { v: n * m, n, m, name: (m === 3 ? 'Treble ' : m === 2 ? 'Double ' : '') + n };
}
// the scoring, by itself (no pictures): throw(score) says what happened
export const ROUND = ORDER;
export class Score {
  constructor(kind) { this.kind = kind; this.new(); }
  new() { this.left = this.was = +this.kind || 0; this.next = 1; this.darts = 0; this.turn = []; this.totals = []; this.sums = []; this.over = false; this.top = 0; }
  throw(s) {
    if (this.over) this.new(); if (this.turn.length === N) { this.turn = []; } if (!this.turn.length) this.was = this.left; this.darts++; this.turn.push(s); const sum = this.turn.reduce((a, q) => a + q.v, 0), out = { s, sum, last: this.turn.length === N };
    if (this.kind === 'clock') { const want = this.next === 21 ? 25 : this.next; if (s.n === want) { out.hit = true; if (++this.next > 21) out.won = this.over = true; } }
    else if (this.kind !== 'free') { this.left -= s.v; if (this.left === 0) out.won = this.over = true; else if (this.left < 0) { this.left = this.was; out.bust = out.last = true; } }
    if (out.last || out.won) { if (!out.won) while (this.turn.length < N) this.turn.push({ v: 0, name: '' }); this.sums.push(out.bust ? 'bust' : sum); this.totals.push(this.left); this.top = Math.max(this.top, out.bust ? 0 : sum); out.ton = !out.bust && sum >= 100 ? sum : 0; }
    return out;
  }
}

// ---------------------------------------------------------------- a dart: its point at nought, the rest of it along -z. Made of what the room's made of (levels/clubin.js), so it shines like the room does
function shape() {
  const P = [], M = [], T = [], K = [], I = [], put = (p, n, c, g, k) => { P.push(...p); M.push(...n); T.push(...c.map(v => Math.round(Math.sqrt(v / 2) * 255)), Math.round(g * 255)); K.push(0, k, 0, 0); return P.length / 3 - 1; };
  const STEEL = [0.62, 0.62, 0.64], TUNG = [0.36, 0.36, 0.38], GOLD = [0.78, 0.55, 0.2], RED = [0.42, 0.008, 0.014], WHITE = [0.72, 0.7, 0.66], BLACK = [0.03, 0.03, 0.035], S = 10;
  const body = (L, c, g, k) => { for (let i = 0; i + 1 < L.length; i++) { const [z0, r0] = L[i], [z1, r1] = L[i + 1], l = Math.hypot(z1 - z0, r1 - r0) || 1, nr = (z1 - z0) / l, nz = (r1 - r0) / l; let a = -1, b = -1; for (let j = 0; j <= S; j++) { const t = j / S * Math.PI * 2, x = Math.cos(t), y = Math.sin(t), n = [x * nr, y * nr, nz]; const p = put([x * r0, y * r0, -z0], n, c, g, k), q = put([x * r1, y * r1, -z1], n, c, g, k); if (j) I.push(a, p, b, b, p, q); a = p; b = q; } } };
  body([[0, 0.0002], [0.006, 0.001], [0.031, 0.0012]], STEEL, 0.85, 1); body([[0.031, 0.0014], [0.032, 0.0026], [0.036, 0.0034], [0.045, 0.0035]], TUNG, 0.7, 1);
  for (let i = 0; i < 5; i++) { const z = 0.045 + i * 0.0064; body([[z, 0.0035], [z + 0.0004, 0.0029], [z + 0.0024, 0.0029], [z + 0.0028, 0.0035]], GOLD, 0.6, 1); body([[z + 0.0028, 0.0035], [z + 0.0064, 0.0035]], TUNG, 0.7, 1); }
  body([[0.077, 0.0035], [0.083, 0.0031], [0.085, 0.0021]], TUNG, 0.7, 1); body([[0.085, 0.0022], [0.116, 0.0018], [0.121, 0.001]], BLACK, 0.5, 0);
  const F = [[0.111, 0.0012], [0.124, 0.0175], [0.13, 0.0192], [0.146, 0.0192], [0.152, 0.0165], [0.1545, 0.0012]], band = (z) => 0.13 < z && z < 0.139;
  for (let f = 0; f < 4; f++) { const t = f * Math.PI / 2 + 0.4, x = Math.cos(t), y = Math.sin(t); for (const s of [1, -1]) { const n = [-y * s, x * s, 0], o = 0.0002 * s, at = (z, r) => [x * r - y * o, y * r + x * o, -z], quad = (a, b, c) => { const k = a.map(([z, r]) => put(at(z, r), n, c, 0.35, 0)), l = b.map(([z, r]) => put(at(z, r), n, c, 0.35, 0)); s > 0 ? I.push(k[0], k[1], l[0], l[0], k[1], l[1]) : I.push(k[0], l[0], k[1], l[0], l[1], k[1]); };
    for (let i = 0; i + 1 < F.length; i++) { const [z0, r0] = F[i], [z1, r1] = F[i + 1]; if (i === 2) { const zs = [z0, 0.134, 0.14, z1]; for (let q = 0; q < 3; q++) quad([[zs[q], 0.0012], [zs[q], r0]], [[zs[q + 1], 0.0012], [zs[q + 1], r0]], q === 1 ? WHITE : RED); } else quad([[z0, 0.0012], [z0, r0]], [[z1, 0.0012], [z1, r1]], RED); } } }
  return { P, M, T, K, I, n: P.length / 3 };
}
// all three in one drawing, moved on the way to the chip
class Darts {
  constructor(club) {
    const S = this.S = shape(), n = S.n, g = this.g = new THREE.BufferGeometry(), at = (a, w) => { const o = new a(n * N * w); return o; }, T = at(Uint8Array, 4), K = at(Uint8Array, 4), L = at(Uint8Array, 4), ix = new Uint16Array(S.I.length * N); this.p = at(Float32Array, 3); this.n = at(Int8Array, 4);
    for (let i = 0; i < N; i++) { T.set(S.T, i * n * 4); K.set(S.K, i * n * 4); S.I.forEach((v, q) => { ix[i * S.I.length + q] = v + i * n; }); } for (let i = 0; i < L.length; i += 4) L.set([62, 58, 52, 0], i);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * N * 2).fill(0.37), 2)); g.setAttribute('tint', new THREE.BufferAttribute(T, 4, true)); g.setAttribute('light', new THREE.BufferAttribute(L, 4, true)); g.setAttribute('what', new THREE.BufferAttribute(K, 4, false)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.userData.keep = true;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(BX, 1.4, 11), 6); for (const k of ['position', 'normal']) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
    const mat = club.pieces.find(q => q.near && q.near.name.includes(' end,')).near.material, m = this.mesh = new THREE.Mesh(g, mat); m.name = 'clubhouse: the darts'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.visible = false; club.group.add(m); m.updateMatrixWorld(true); this.m = new THREE.Matrix4();
  }
  // (i: which. at: where its point is, dir: which way it points, roll: how far round it's turned; null: not there)
  put(i, at, dir, roll = 0) { const { P, M, n } = this.S, o = i * n, p = this.p, q = this.n; if (!at) { p.fill(0, o * 3, (o + n) * 3); } else {
      const zx = dir.x, zy = dir.y, zz = dir.z, l = Math.hypot(zx, zz) || 1; let xx = zz / l, xy = 0, xz = -zx / l, yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx; const c = Math.cos(roll), s = Math.sin(roll), ax = xx * c + yx * s, ay = xy * c + yy * s, az = xz * c + yz * s; yx = yx * c - xx * s; yy = yy * c - xy * s; yz = yz * c - xz * s; xx = ax; xy = ay; xz = az;
      for (let i = 0; i < n; i++) { const a = P[i * 3], b = P[i * 3 + 1], d = P[i * 3 + 2], e = M[i * 3], f = M[i * 3 + 1], h = M[i * 3 + 2], k = (o + i) * 3, w = (o + i) * 4; p[k] = at.x + a * xx + b * yx + d * zx; p[k + 1] = at.y + a * xy + b * yy + d * zy; p[k + 2] = at.z + a * xz + b * yz + d * zz; q[w] = (e * xx + f * yx + h * zx) * 127; q[w + 1] = (e * xy + f * yy + h * zy) * 127; q[w + 2] = (e * xz + f * yz + h * zz) * 127; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); }
}

// ---------------------------------------------------------------- the three blackboards: a big one for the score, on the wall to the right of it all, and the two little ones that were always there
const BIG = { x: 9.1, y: 1.6, w: 0.62, h: 0.93, u: [0, 512] }, LIST = { x: 9.73, y: 1.7, w: 0.235, h: 0.5, u: [512, 768] }, TURN = { x: 10.77, y: 1.7, w: 0.235, h: 0.5, u: [768, 1024] }, CW = 1024, CH = 768;
class Boards {
  constructor(club) {
    const c = this.c = document.createElement('canvas'); c.width = CW; c.height = CH; this.x = c.getContext('2d'); const t = this.t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.keep = true;
    const P = [], U = [], I = [], quad = (a, u) => { const k = P.length / 3; for (const q of a) P.push(...q); for (const [s, r] of u) U.push(s / CW, 1 - r / CH); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    // (the wall's in front of you with its right-hand side towards -x. The big one stands off it by its frame)
    for (const B of [BIG, LIST, TURN]) { const z = B === BIG ? 13.378 : 13.3725, x0 = B.x + B.w / 2, x1 = B.x - B.w / 2, y0 = B.y - B.h / 2, y1 = B.y + B.h / 2, b = B === BIG ? 768 : 544; quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [[B.u[0], b], [B.u[1], b], [B.u[1], 0], [B.u[0], 0]]);
      if (B === BIG) { const w = 13.4, f = [[4, 4], [8, 4], [8, 8], [4, 8]]; quad([[x0, y0, w], [x0, y0, z], [x0, y1, z], [x0, y1, w]], f); quad([[x1, y0, z], [x1, y0, w], [x1, y1, w], [x1, y1, z]], f); quad([[x0, y1, z], [x1, y1, z], [x1, y1, w], [x0, y1, w]], f); quad([[x0, y0, w], [x1, y0, w], [x1, y0, z], [x0, y0, z]], f); } }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeBoundingSphere(); g.userData.keep = true;
    const m = this.mesh = new THREE.Mesh(g, this.mat = new THREE.MeshBasicMaterial({ map: t, color: 0xd8d2c6, toneMapped: false })); m.name = 'clubhouse: the darts blackboards'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.visible = false; club.group.add(m); m.updateMatrixWorld(true);
  }
  draw(S, best) { for (const _ of this.drawing(S, best)); }
  *drawing(S, best) {
    const g = this.x, Y = '#f0d878', W = '#eeebe2', P = '#e9a3a3'; g.fillStyle = '#5a3a20'; g.fillRect(0, 0, 512, 768); g.fillStyle = 'rgba(255,220,170,0.10)'; for (let i = 0; i < 40; i++) g.fillRect(0, i * 19 + (i * 7) % 11, 512, 2); slate(g, 22, 22, 468, 724, 5); yield; slate(g, 512, 0, 512, 544, 9); yield;
    // the score
    const k = S.kind, num = +k; if (num) { write(g, k, 256, 104, 64, { align: 'center', c: Y }); line(g, [[150, 122], [362, 118]], { c: Y, w: 4 }); const T = S.totals.slice(-5), n = T.length; T.forEach((v, i) => { const y = 176 + i * 62 + (5 - Math.min(5, n)) * 0, last = i === n - 1; const sum = S.sums[S.sums.length - n + i]; write(g, sum === 'bust' ? 'bust' : sum, 60, y, 36, { c: sum === 'bust' ? P : W, seed: i + S.sums.length }); if (!last || S.over) { write(g, v, 452, y, 36, { align: 'right', seed: i + 9 }); if (!last) line(g, [[350, y - 10], [458, y - 24]], { w: 3.5, seed: i }); } else write(g, v, 452, y, 36, { align: 'right' }); });
      line(g, [[70, 500], [444, 495]], { w: 3 }); if (S.over) { write(g, 'Game shot!', 256, 590, 62, { align: 'center', c: Y, fit: 420 }); write(g, `in ${S.darts} darts`, 256, 668, 46, { align: 'center' }); } else { write(g, S.left, 256, 666, 140, { align: 'center' }); write(g, S.left <= 60 ? `${S.left} to win` : 'to go', 256, 726, 36, { align: 'center', c: Y }); if (best && !S.darts) write(g, `best so far: ${best} darts`, 256, 230, 34, { align: 'center', c: '#b9bdb6', fit: 420 }); } }
    else if (k === 'clock') { write(g, 'Round the clock', 256, 98, 46, { align: 'center', c: Y, fit: 430 }); line(g, [[70, 116], [442, 112]], { c: Y, w: 4 }); if (S.over) { write(g, 'All the way', 256, 330, 62, { align: 'center', c: Y, fit: 420 }); write(g, 'round!', 256, 420, 62, { align: 'center', c: Y }); write(g, `in ${S.darts} darts`, 256, 540, 46, { align: 'center' }); }
      else { write(g, 'hit the', 256, 190, 40, { align: 'center' }); write(g, S.next === 21 ? 'bull' : S.next, 256, 400, S.next === 21 ? 130 : 170, { align: 'center', w: 13 }); for (let i = 1; i <= 21; i++) { const c = (i - 1) % 7, r = Math.floor((i - 1) / 7), x = 72 + c * 61, y = 520 + r * 74; write(g, i === 21 ? 'B' : i, x, y, 34, { align: 'center', c: i < S.next ? '#8d918c' : W, seed: i }); if (i < S.next) line(g, [[x - 20, y - 4], [x + 20, y - 28]], { w: 3.5, c: Y, seed: i }); } } }
    else { write(g, 'Just a throw', 256, 100, 50, { align: 'center', c: Y, fit: 430 }); line(g, [[90, 118], [422, 114]], { c: Y, w: 4 }); const T = S.sums.slice(-6); if (!T.length) { write(g, 'three darts', 256, 330, 50, { align: 'center' }); write(g, 'off you go', 256, 410, 50, { align: 'center' }); } T.forEach((v, i) => write(g, v, 256, 196 + i * 70, 48, { align: 'center', c: v >= 100 ? Y : W, seed: i + S.sums.length })); if (S.top) { line(g, [[70, 620], [444, 615]], { w: 3 }); write(g, `best ${S.top}`, 256, 704, 56, { align: 'center', c: Y }); } }
    yield;      // the games
    write(g, 'GAMES', 640, 60, 38, { align: 'center', c: Y }); [['501', 0], ['301', 1], ['clock', 2], ['free', 3]].forEach(([q, i]) => { const y = 138 + i * 112, on = q === k, o = { align: 'center', c: on ? Y : W, fit: 216, seed: i + 2 }; if (+q) write(g, q, 640, y + 16, 58, o); else { const [a, b] = q === 'clock' ? ['round', 'the clock'] : ['just', 'a throw']; write(g, a, 640, y - 2, 36, o); write(g, b, 640, y + 42, 36, o); } if (on) line(g, [[528, y - 46], [752, y - 50], [748, y + 56], [532, y + 58], [528, y - 46]], { c: Y, w: 4, seed: i }); });
    yield;      // this turn
    write(g, 'THIS GO', 896, 60, 34, { align: 'center', c: Y }); for (let i = 0; i < 3; i++) { const s = S.turn[i], y = 150 + i * 92; write(g, `${i + 1}.`, 784, y, 34, { c: '#9aa09a' }); if (s && s.name) write(g, s.v === 50 ? 'bull' : s.m > 1 ? (s.m === 3 ? 'T' : 'D') + s.n : s.v || 'miss', 1008, y, 52, { align: 'right', fit: 170, c: s.m === 3 || s.v === 50 ? Y : W, seed: i + s.v }); }
    line(g, [[784, 370], [1008, 366]], { w: 3 }); const sum = S.turn.reduce((a, q) => a + q.v, 0); if (S.turn.length) write(g, sum, 1008, 440, 58, { align: 'right' }); const go = num ? S.over ? 'game shot!' : `${S.left} to go` : k === 'clock' ? S.over ? 'all done!' : S.next === 21 ? 'the bull' : `next: ${S.next}` : S.top ? `best ${S.top}` : ''; if (go) write(g, go, 896, 516, 40, { align: 'center', c: Y, fit: 224 }); this.t.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mat.dispose(); this.t.dispose(); }
}

const HELD = { teddy: true, keep: () => true }, _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = new THREE.Quaternion();
const gauss = () => { let a = 0; for (let i = 0; i < 5; i++) a += Math.random() - 0.5; return a * 0.75; };
export default class {
  constructor(C) { this.C = C; this.D = Array.from({ length: N }, () => ({ st: 'left', p: V(), d: V(), v: V(), a: V(), b: V(), t: 0, T: 1, roll: 0, s: null })); this.on = false; this.idle = 0; this.hand = null; this.aim = V(); this.lock = { on: false, t: 0, move: 0, else: 0, ago: 9, at: V(), aim: V(), R: 0.05 }; this.near = false; this.wait = 0; this.kind = '501'; this.best = {}; try { this.best = JSON.parse(localStorage.getItem('xm_darts') || '{}') || {}; if (GAMES[this.best.kind]) this.kind = this.best.kind; } catch (e) { /* no store */ } this.S = new Score(this.kind); this.gone = 0; }
  async load() {
    const C = this.C; this.left = await C.lift.finds('end', PULL); if (!C.lift.ok) return; await step(); this.set = new Darts(C.club); await step(); this.boards = new Boards(C.club); await step(); for (const _ of this.boards.drawing(this.S, this.best[this.kind])) await step(); if (!C.lift.ok) return; await C.E.ready(this.boards.mesh); this.boards.mesh.visible = true;
    // the ring on the board: a gold one, with a dot in it
    const g = this.ringG = new THREE.RingGeometry(0.84, 1, 40, 1), r = this.ring = new THREE.Mesh(g, this.ringM = new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, toneMapped: false })); r.name = 'where the dart\'s going'; r.rotation.y = Math.PI; r.renderOrder = 6; r.userData.live = true; r.raycast = () => {}; r.visible = false; C.group.add(r); const d = this.dot = new THREE.Mesh(this.dotG = new THREE.CircleGeometry(0.0035, 14), this.ringM); d.rotation.y = Math.PI; d.renderOrder = 6; d.userData.live = true; d.raycast = () => {}; d.visible = false; C.group.add(d); await C.E.ready(r);
    const list = (kind, i) => C.spot({ at: [LIST.x, LIST.y + LIST.h / 2 - (138 + i * 112 + 4) / 544 * LIST.h, 13.36], half: [0.125, 0.052, 0.02], far: 4.4, size: 0.1, noRing: false, word: `PLAY ${GAMES[kind].toUpperCase()}`, use: () => { this.game(kind); } }); ['501', '301', 'clock', 'free'].forEach(list);
    this.spot = C.spot({ key: 'darts', at: [BX, BY, 13.32], half: [0.36, 0.36, 0.04], far: 4.6, size: 0.24, word: 'DARTS', hint: C.xr ? 'Darts: squeeze to pick one up' : 'Darts: tap the board to throw one', on: () => !this.on, use: (at, h) => { this.start(); if (h) this.take(h); else this.flat = 0.5; } });
  }
  chalk() { this.boards.draw(this.S, this.best[this.kind]); }
  get inZone() { const m = this.C.me; return m.z > 8.4 && m.z < 13.2 && Math.abs(m.x - BX) < 2; }
  game(kind) { this.kind = kind; this.S = new Score(kind); this.best.kind = kind; this.keep(); this.chalk(); this.C.say('tap', LIST.x, LIST.y, 13.3, 0.6); if (this.on) this.home(0.2); this.last = ''; if (!this.C.xr) this.C.hint(kind === 'clock' ? 'Round the clock: hit 1, then 2, up to 20, then the bull' : kind === 'free' ? 'Just a throw: three darts, best score you can' : `${kind}: get down to 0 exactly`, 4); }      // (in the headset it's on your wrist, and for everybody on the board next to it: club_boards.js)
  keep() { try { localStorage.setItem('xm_darts', JSON.stringify(this.best)); } catch (e) { /* no store */ } }
  // the first dart: the three in the board are yours
  start() { this.idle = 0; if (this.on) return; this.on = true; if (this.left) this.left.hide(true); this.D.forEach((d, i) => { const [r, u, t] = LEFT[i]; d.p.set(BX - r, BY + u, FACE + 0.006); d.d.set(-t * 0.35, -0.1, 1).normalize(); d.st = 'in'; d.roll = i; d.t = 9; }); this.set.mesh.visible = true; this.draw(); this.home(0.28);
    const xr = this.C.xr, p = this.C.g.player; if (!xr) { p.flatDrop && p.flatDrop(); const L = this.C.g.loose; if (L && L.held) L.drop(); const z = this.C.E.o.zoom; if (z && z.goal < 1.1) { this.zoomed = z.goal = innerWidth < innerHeight ? 1.45 : 2; } }
    this.last = ''; if (!this.told && !xr) { this.told = true; this.C.E.tell('🎯', 'Darts', 'Tap the board where you want it to go', 5); } }
  // and nobody's playing any more: back in the board as they were
  stop() { if (!this.on) return; this.on = false; this.letGo(); if (this.left) this.left.hide(false); this.set.mesh.visible = false; this.ring.visible = this.dot.visible = false; this.D.forEach(d => { d.st = 'left'; }); const z = this.C.E.o.zoom; if (z && this.zoomed && Math.abs(z.goal - this.zoomed) < 0.01) z.goal = 1; this.zoomed = 0; }
  letGo() { const h = this.hand; this.hand = null; if (h && h.extra === HELD) { h.extra = null; h.extraCurl = null; h.extraPose = null; } const p = this.C.g.player; if (this.posed) { p.extraPose = null; this.posed = false; } }
  // (they come back to you: out of the board and into your hand, all three)
  home(T = 0.3) { for (const d of this.D) if (d.st === 'in' || d.st === 'lie' || d.st === 'drop') { d.st = 'back'; d.t = 0; d.T = T; d.a.copy(d.p); d.b.copy(d.d); d.s = null; } this.wait = 0; }
  ready() { return this.D.find(d => d.st === 'you'); }
  // ---- the headset
  press(h) {
    if (h.extra === HELD) return true; if (!this.on || !this.inZone || !free(h) || h.aim && h.aim.k || h.teddy || this.hand) return false; this.C.handRay(h); const A = this.C.pick(0.02); if (A && A.s !== this.spot) return false;
    // (anywhere towards the board will do for the next one)
    h.ctrl.getWorldPosition(_a); this.C.local(_a, _b); _c.set(BX, BY, FACE).sub(_b).normalize(); _d.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)).transformDirection(this.C.inv); if (_c.dot(_d) < 0.55) return false; return this.take(h); }
  take(h) {
    let d = this.wait > 0 ? null : this.ready(); if (!d) { if (this.D.some(q => q.st === 'fly')) return true; if (!this.D.some(q => q.st === 'back')) this.home(0.22); d = this.D.find(q => q.st === 'back'); if (!d) return true; } this.idle = 0; this.hand = h; h.extra = HELD; h.extraPose = POSES.pinch; h.extraCurl = 0.7; d.st = 'hand'; d.t = 0; d.a.copy(d.p); d.fresh = !d.p.lengthSq(); this.mine = d; this.steady = 0; this.lock.on = false; this.lock.t = 0; this.lock.ago = 9; this.R = 0.057; this.out = 0; this.heldT = 0; this.aimed = false; this.was = null; this.C.say('pickup', BX, BY, 12.6, 0.3); h.pulse(0.5, 35); return true; }
  // where a hand holds it: between the finger and the thumb, pointing where the controller points
  grip(h, at, dir) { const c = h.ctrlHand, i = c && c.ready && c.bones && c.bones['index-finger-tip'], t = i && c.bones['thumb-tip']; h.ctrl.getWorldQuaternion(_q); dir.set(0, 0, -1).applyQuaternion(_q).transformDirection(this.C.inv); if (i && t) { i.getWorldPosition(_a); t.getWorldPosition(_b); _a.lerp(_b, 0.5); } else _a.copy(h.pos); this.C.local(_a, at); at.addScaledVector(dir, 0.056); }
  holding(dt) {
    const h = this.hand, d = this.mine; if (!h || !d) return; if (h.extra !== HELD || !h.tracked && (this.lost = (this.lost || 0) + dt) > 0.6 || !this.C.xr) { d.st = 'you'; this.letGo(); return; } if (!h.tracked) return; this.lost = 0; this.idle = 0; this.heldT += dt;
    this.grip(h, _c, _d); d.t += dt; const k = Math.min(1, d.t / 0.16); if (k < 1 && !d.fresh) { d.p.lerpVectors(d.a, _c, k * k * (3 - 2 * k)); d.d.lerp(_d, k).normalize(); } else { d.p.copy(_c); d.d.copy(_d); }
    // where it's pointed, on the board. (steady: how long you've been settled on it; the ring closes in as you are)
    h.ctrl.getWorldPosition(_a); this.C.local(_a, _a); let u = 0, on = false; if (_d.z > 0.15) { const t = (FACE - _a.z) / _d.z; u = _e.copy(_d).multiplyScalar(t).add(_a); on = t > 0 && Math.hypot(u.x - BX, u.y - BY) < 0.72; }
    const turn = this.was ? _d.angleTo(this.was) / Math.max(dt, 0.004) : 0; (this.was || (this.was = V())).copy(_d); const calm = (h.speed || 0) < 0.4 && turn < 0.7, K = this.lock;
    // THE RING HOLDS ON to where you'd settled. Drawing your arm back and throwing swings the beam all over the wall: that isn't aiming. It's only when you've settled somewhere else, or you're
    // just turning your wrist to look for another number, that it comes along
    _b.subVectors(d.p, this.C.me); if (on) { this.offT = 0; if (!this.aimed) { this.aimed = true; this.aim.copy(u); K.on = false; K.t = 0; }
      if (!K.on) { this.aim.lerp(u, 1 - Math.exp(-dt * 16)); this.steady = Math.max(0, this.steady - dt); K.t = calm ? K.t + dt : 0; if (K.t > 0.2) { K.on = true; K.move = K.else = 0; K.at.copy(_b); h.pulse(0.12, 12); } }
      else { const off = Math.hypot(u.x - this.aim.x, u.y - this.aim.y), back = _b.z - K.at.z < -0.045; if (calm && off < 0.045) { this.aim.lerp(u, 1 - Math.exp(-dt * 5)); this.steady += dt; K.move = K.else = 0; K.at.lerp(_b, Math.min(1, dt * 2)); } else if (calm) { if ((K.else += dt) > (back ? 0.9 : 0.14)) this.unlock(); } else { K.else = 0; if (_b.distanceTo(K.at) < 0.05) { if ((K.move += dt) > 0.32) this.unlock(); } else K.move = 0; } } }
    else if ((this.offT = (this.offT || 0) + dt) > 0.9) { this.aimed = false; this.steady = 0; K.on = false; }
    K.ago += dt; if (K.on) { K.ago = 0; K.aim.copy(this.aim); K.R = this.R; }
    this.R = 0.011 + 0.046 * Math.exp(-this.steady / 0.4); if (!h.grabbing) { if (this.aimed && !K.on && K.ago < 0.8 && ((h.speed || 0) > 0.8 || turn > 1.2)) { this.aim.copy(K.aim); this.R = K.R; } if (!on && !K.on && K.ago > 0.8) this.aimed = false; this.away(h, d); return; }
    if (this.inZone) this.out = 0; else if ((this.out = (this.out || 0) + dt) > 1.5) { d.st = 'you'; d.p.set(0, 0, 0); this.letGo(); }
  }
  unlock() { const K = this.lock; K.on = false; K.t = 0; this.steady = Math.min(this.steady, 0.15); }
  // let go of
  away(h, d) {
    const v = this.C.g.player.throwVel(h, 0.03, _a), sp = v.length(); _b.copy(v); if (sp > 1e-3) _b.divideScalar(sp).transformDirection(this.C.inv); this.letGo(); const t = _e; let ok = this.aimed;
    if (ok) t.copy(this.aim); else if (sp > 1.4 && _b.z > 0.5) { const k = (FACE - d.p.z) / _b.z; t.copy(_b).multiplyScalar(k).add(d.p); t.x = BX + clamp((t.x - BX) * 0.45, -0.26, 0.26); t.y = BY + clamp((t.y - BY) * 0.45, -0.26, 0.26); this.R = 0.04; ok = true; }      // (thrown like the real thing, with the controller pointing anywhere: it goes where your arm went, near enough)
    if (!ok) { d.st = 'drop'; d.v.copy(_b).multiplyScalar(Math.min(sp, 6)); d.t = 0; return; }
    // the flick: off to one side and it drifts that way, gently and it drops low, hard and it goes high
    if (this.aimed && sp > 1 && _b.z > 0.3) { const k = (FACE - d.p.z) / _b.z, fx = d.p.x + _b.x * k - t.x, fy = d.p.y + _b.y * k - t.y; t.x += clamp(fx * 0.035, -0.03, 0.03); t.y += clamp(fy * 0.02, -0.02, 0.02) + (sp < 2 ? -(2 - sp) * 0.012 : sp > 7 ? (sp - 7) * 0.006 : 0); }
    this.go(d, t, this.R, clamp(sp * 1.6, 6.5, 11), h);
  }
  // off it goes: from where it is to t, give or take r
  go(d, t, r, speed, h) {
    const x = clamp(gauss() * r, -r, r), y = clamp(gauss() * r, -r, r); d.b.set(t.x + x, t.y + y, FACE + 0.007); const who = this.C.someone(d.p, d.b, 0.05); if (who) { d.st = 'you'; this.C.hint(`Hang on: ${who.c.cfg && who.c.cfg.name || 'somebody'}'s in the way`, 2); if (h) h.pulse(0.3, 60); return false; }
    d.a.copy(d.p); d.T = clamp(d.a.distanceTo(d.b) / speed, 0.12, 0.7); d.H = G * d.T * d.T / 8; d.t = 0; d.st = 'fly'; d.h = h; d.spin = (Math.random() - 0.5) * 9; this.C.say('throw', d.p.x, d.p.y, d.p.z, 0.35); return true; }
  // ---- a screen
  tap(ray) {
    if (!this.on || this.C.xr || !this.inZone) return false; this.C.ray(ray.origin, ray.direction); const A = this.C.pick(0.012); if (A && A.s !== this.spot && A.s.at.z > 13.3 && A.s.at.x < 10) return false; this.C.local(ray.origin, _a); _b.copy(ray.direction).transformDirection(this.C.inv); if (_b.z < 0.2) return false; const t = (FACE - _a.z) / _b.z; _c.copy(_b).multiplyScalar(t).add(_a); if (Math.hypot(_c.x - BX, _c.y - BY) > 0.42) return false;
    this.idle = 0; if (this.flat > 0 || this.wait > 0) return true; const d = this.ready(); if (!d) return true; if (!d.p.lengthSq()) this.flatAt(d); this.go(d, _c, 0.017, 8.5, null); this.C.g.player.swingHand && this.C.g.player.swingHand(5); this.flat = 0.28; return true; }
  // (held up at the bottom of the picture, ready)
  flatAt(d) { const p = this.C.g.player, cam = this.C.E.o.camera, z = (p.zoomK || 1), g = p.flatHandModel, i = z < 1.03 && g && g.ready && g.root.visible && g.bones && g.bones['index-finger-tip'], t = i && g.bones['thumb-tip']; cam.updateMatrixWorld(); if (i && t) { i.getWorldPosition(_a); t.getWorldPosition(_b); _a.lerp(_b, 0.5); } else cam.localToWorld(_a.set(0.045 / Math.min(z, 1.6), (cam.aspect < 1 ? -0.195 : -0.135) / z, -0.34)); this.C.local(_a, d.p); _b.set(BX, BY, FACE).sub(d.p).normalize(); d.d.copy(_b); d.p.addScaledVector(_b, 0.05); d.roll = 0.3; }
  get word() { return this.on && !this.C.xr && this.inZone && !this.C.seatBy() ? 'CHANGE GAME' : null; }
  sit() { const L = ['501', '301', 'clock', 'free']; this.game(L[(L.indexOf(this.kind) + 1) % 4]); return true; }

  // ---- every picture
  draw() { this.D.forEach((d, i) => { const see = d.st === 'fly' || d.st === 'in' || d.st === 'hand' || d.st === 'drop' || d.st === 'lie' || d.st === 'back' || d.show; if (see) { let dir = d.d; if (d.st === 'in' && d.t < 0.45) dir = _d.copy(d.d).addScaledVector(_c.set(0.2, 1, 0), Math.exp(-d.t * 11) * Math.sin(d.t * 95) * 0.09).normalize(); this.set.put(i, d.p, dir, d.roll); } else if (d.seen) this.set.put(i, null); d.seen = see; }); }
  update(dt) {
    const C = this.C, near = Math.hypot(C.me.x - BX, C.me.z - 12) < 9; if (near !== this.near) { this.near = near; this.boards.mesh.visible = near; if (this.on) this.set.mesh.visible = near; } if (!this.on) return;
    this.idle += dt; if (this.idle > (this.inZone ? 90 : 14) || C.calm) { this.stop(); return; }
    if (this.flat > 0) this.flat -= dt; if (this.wait > 0 && (this.wait -= dt) <= 0) this.home(0.45); if (this.hand) this.holding(dt); let move = !!this.hand; const mine = this.hand ? this.mine : null;
    const xr = C.xr, me = C.me; for (const d of this.D) { d.t += dt; if (d.st === 'fly') this.fly(d); else if (d.st === 'drop') this.drop(d, dt); else if (d.st === 'lie') { if (d.t > 1.1) { d.st = 'back'; d.t = 0; d.T = 0.3; d.a.copy(d.p); d.b.copy(d.d); } }
      else if (d.st === 'back') { const k = Math.min(1, d.t / d.T), e = k * k; if (xr) { const h = C.g.player.hands.find(q => q.tracked && q.handedness === 'right') || C.g.player.hands.find(q => q.tracked); if (h) C.local(h.pos, _a); else _a.copy(me).setY(me.y - 0.5); } else { C.E.o.camera.updateMatrixWorld(); C.E.o.camera.localToWorld(_a.set(0.1, -0.35, -0.2)); C.local(_a, _a); } d.p.lerpVectors(d.a, _a, e); d.d.copy(d.b).lerp(_b.subVectors(d.a, _a).normalize(), Math.min(1, k * 2)).normalize(); if (k >= 1) { d.st = 'you'; d.p.set(0, 0, 0); if (d === this.D[N - 1] || !this.D.some(q => q.st === 'back')) C.say('darts_reset', me.x, me.y - 0.4, me.z + 0.3, 0.35); } }
      if (d.st !== 'you' && !(d.st === 'in' && d.t > 0.5)) move = true; }
    // the next one, held up ready, on a screen
    if (!xr) { const n = this.inZone && !this.wait ? this.ready() : null; for (const d of this.D) { const s = d === n && !(this.flat > 0.12); if (d.show && !s) move = true; d.show = s; } if (n && n.show) { this.flatAt(n); move = true; const p = C.g.player; if (!this.posed && !(p.flatHolder && p.flatHolder.held)) { p.extraPose = POSES.pinch; this.posed = true; } } else if (this.posed) { C.g.player.extraPose = null; this.posed = false; } }
    const r = this.ring, on = !!mine && this.aimed && !!this.hand; if (r.visible !== on) r.visible = this.dot.visible = on; if (on) { r.position.set(this.aim.x, this.aim.y, FACE - 0.004); r.scale.setScalar(this.R + 0.012); this.dot.position.copy(r.position); }
    if (move || this.moved) this.draw(); this.moved = move; }
  fly(d) {
    const k = Math.min(1, d.t / d.T); _a.copy(d.p); d.p.lerpVectors(d.a, d.b, k); d.p.y += 4 * d.H * k * (1 - k); _b.subVectors(d.b, d.a).divideScalar(d.T); _b.y += 4 * d.H * (1 - 2 * k) / d.T; _b.normalize(); d.d.lerp(_b, Math.min(1, k * 5)).normalize(); d.roll += d.spin * 0.016;
    if (k < 1) { const who = this.C.someone(_a, d.p, 0.02); if (who) { d.p.copy(_a); d.v.copy(_b).multiplyScalar(-0.5); d.v.y = 0.4; d.st = 'drop'; d.t = 0; this.C.say('hit_soft', d.p.x, d.p.y, d.p.z, 0.5); this.scored(d, { v: 0, n: 0, m: 0, name: 'Dropped short' }); } return; }
    d.p.copy(d.b); d.st = 'in'; d.t = 0; d.d.set(d.d.x * 0.6 + (Math.random() - 0.5) * 0.09, d.d.y * 0.7 - 0.05 + (Math.random() - 0.5) * 0.07, d.d.z).normalize(); const u = d.p.y - BY, r = BX - d.p.x; if (Math.abs(r) > 0.34 || Math.abs(u) > 0.34) d.p.z = 13.382;
    this.C.say('dart', d.p.x, d.p.y, d.p.z, 0.9); if (d.h && d.h.pulse) d.h.pulse(0.25, 20); this.scored(d, scoreAt(r, u)); }
  drop(d, dt) { _a.copy(d.p); d.v.y -= G * dt; d.p.addScaledVector(d.v, dt); d.d.lerp(_b.copy(d.v).normalize(), Math.min(1, dt * 6)).normalize(); if (d.p.z > 13.34) { d.p.z = 13.34; d.v.z *= -0.2; } const f = this.C.floor(d.p.x, d.p.z, _a.y + 0.05) + 0.005; if (d.p.y < f) { d.p.y = f; d.d.y = 0; d.d.x += 0.01; d.d.normalize(); d.st = 'lie'; d.t = 0; this.C.say('clack', d.p.x, d.p.y, d.p.z, 0.25); } if (d.t > 4) { d.st = 'you'; d.p.set(0, 0, 0); } }
  scored(d, s) {
    const S = this.S, o = S.throw(s), C = this.C; d.s = s; this.chalk(); let t = s.m >= 2 || s.v === 25 ? s.name + (s.v === 50 ? '' : '!') : s.v ? s.name : s.name;
    if (o.won) { C.say('victory', BX, BY, 13, 0.7); const b = this.best[this.kind], n = S.darts, top = !b || n < b; if (top) { this.best[this.kind] = n; this.keep(); } C.E.tell('🏆', this.kind === 'clock' ? 'All the way round!' : 'Game shot!', `${n} darts${top && b ? ': your best yet' : ''}`, 5); this.chalk(); }
    else if (o.bust) { C.say('aww', BX, BY, 13, 0.5); t = `Bust! Back to ${S.left}`; } else if (o.ton === 180) { C.say('oneeighty', BX, BY, 13, 0.9); C.E.tell('🎯', 'One hundred and EIGHTY!', '', 4); t = ''; } else if (o.hit) { C.say('ding', BX, BY, 13, 0.5); t = S.next === 21 ? 'Just the bull now!' : `Yes! Now ${S.next}`; } else if (o.last) t = this.kind === 'clock' ? `${t}. Still after ${S.next === 21 ? 'the bull' : S.next}` : +this.kind ? `${o.sum}. ${S.left} to go` : `${o.sum}${o.sum === S.top && S.sums.length > 1 ? ': your best yet!' : ''}`;
    this.last = o.won ? 'Game shot!' : t; if (t && !o.won && !C.xr) C.hint(t, 1.8); if (o.last || o.won) { this.wait = o.won ? 4 : 1.9; for (const q of this.D) if (q.st === 'you') { q.p.set(0, 0, 0); } } }
  reset() { this.stop(); }
  dim(k) { if (this.boards) this.boards.mat.color.setHex(0xd8d2c6).multiplyScalar(k); }
  dispose() { this.stop(); if (this.set) this.set.dispose(); if (this.boards) this.boards.dispose(); if (this.ring) { this.ring.removeFromParent(); this.dot.removeFromParent(); this.ringG.dispose(); this.dotG.dispose(); this.ringM.dispose(); } }
}
