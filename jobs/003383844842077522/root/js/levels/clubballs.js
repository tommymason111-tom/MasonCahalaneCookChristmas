// HOW THE BALLS GO on the clubhouse's pool table: the sums on their own (no three.js in here, so they can be tried out of sight, or in node). clubpool.js draws them.
//
//   t = new Balls()                 set up for the break. x across the table, z along it, from its middle, in metres; the triangle's at the +z end, they break from the other
//   t.strike(nx, nz, v, spin)       the white's hit along nx, nz (one long) and goes off at v metres a second. spin: { side: -1..1 (right +), top: -1..1 (follow +, screw back -) }
//   t.step()                        the next H of a second, while t.moving
//   t.run(most)                     the whole of it, till everything's stopped: what happened, as below
//   t.shot                          what's happened since it was hit: { first: 'red' | 'yellow' | 'black' | null, potted: ['red', ...] in order, ids: [their numbers], white: it went in, cushion: how many balls touched one after the first hit, off: [], time }
//   t.look(nx, nz, v, spin)         what an aiming line shows, without playing it: { hit: the first ball it'd touch (or -1), gx, gz: where the white is when it does, ox, oz: which way that ball goes, ov: how fast, wx, wz, wv: and the white, far: how far the white gets, hole }
//   t.place(x, z)                   the white put down there, or in the nearest clear place: { x, z }
//   t.copy(other), t.rack()
//   t.hear(what, how hard, ball)    if you set it: 'ball', 'cushion', 'pot'
//
// Balls slide before they roll (so a hard shot screws back, or follows on), knock each other along the line between their middles with a bit of grip (so side and a thin hit throw them slightly), and
// come off a cushion slower, side turning the angle. Each knock's worked out at the moment it happens, however far they'd go in a step, so nothing goes through anything.
import { POOL } from './clubspec.js';

export const N = 16, WHITE = 15, BLACK = 7, H = 1 / 400, HA = POOL.play[0] / 2, HB = POOL.play[1] / 2, FOOT = HB / 2, HEAD = -(HB - 0.366), TOP = 8;
export const kindOf = (i) => (i === WHITE ? 'white' : i === BLACK ? 'black' : i < BLACK ? 'red' : 'yellow');
export const HOLES = [-1, 1].flatMap(z => [-1, 1].map(x => [x * (HA + 0.012), z * (HB + 0.012), 0.052])).concat([-1, 1].map(x => [x * (HA + 0.043), 0, 0.049]));      // (as clubin_left.py cuts them)
const JAW = 0.048, JAWS = [-1, 1].flatMap(x => [-1, 1].flatMap(z => [[x * (HA + JAW), z * (0.049 + JAW)], [x * (HA + JAW), z * (HB - 0.06 - JAW)], [x * (HA - 0.06 - JAW), z * (HB + JAW)]]));      // the rounded ends of the cushions
const G = 9.81, SLIDE = 0.2 * G, ROLL = 0.15, DRAG = 0.035, TWIST = 11, BOUNCE = 0.95, GRIP = 0.045, RUBBER = 0.8, RUB = 0.17, NOSE = 0.24, IN = 0.87, DROP = 0.13, R = (i) => (i === WHITE ? POOL.white : POOL.ball), M = (i) => (i === WHITE ? (POOL.white / POOL.ball) ** 3 : 1);
const RS = Float64Array.from({ length: N }, (_, i) => R(i)), MS = Float64Array.from({ length: N }, (_, i) => M(i)), F = () => new Float64Array(N), PACK = new Uint8Array(N * 2);

export class Balls {
  constructor() { for (const k of ['x', 'z', 'y', 'vx', 'vz', 'vy', 'wx', 'wy', 'wz']) this[k] = F(); this.up = new Uint8Array(N); this.felt = new Uint8Array(N); this.moving = this.pack = false; this.shot = null; this.hear = null; this.seen = {}; this.rack(); }      // (up: 2 on the table, 1 dropping, 0 gone)
  rack() {
    const r = POOL.ball, D = [0, 8, 1, 2, BLACK, 9, 10, 3, 11, 4, 5, 12, 6, 13, 14]; let k = 0; this.clear(); for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) { const b = D[k++]; this.x[b] = (i - row / 2) * (r * 2 + 0.0001) + (Math.random() - 0.5) * 0.0003; this.z[b] = FOOT + (row - 2) * (r * 1.7321 + 0.0001) + (Math.random() - 0.5) * 0.0003; }
    this.x[WHITE] = 0.05; this.z[WHITE] = HEAD - 0.03; this.y.fill(0); this.up.fill(2); this.shot = null;
  }
  clear() { for (const k of ['vx', 'vz', 'vy', 'wx', 'wy', 'wz']) this[k].fill(0); this.moving = false; }
  copy(o) { for (const k of ['x', 'z', 'y', 'vx', 'vz', 'vy', 'wx', 'wy', 'wz', 'up', 'felt']) this[k].set(o[k]); this.moving = o.moving; this.pack = o.pack; this.shot = o.shot && { ...o.shot, potted: [...o.shot.potted], ids: [...o.shot.ids], off: [] }; return this; }
  fresh() { this.felt.fill(0); return (this.shot = { first: null, potted: [], ids: [], white: false, cushion: 0, off: [], time: 0 }); }
  strike(nx, nz, v, spin) {
    const i = WHITE, s = spin || 0; let a = +s.side || 0, b = +s.top || 0; const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } v = Math.min(TOP, v); const w = 1.25 * v / RS[i]; this.fresh(); this.pack = Math.hypot(this.x[BLACK], this.z[BLACK] - FOOT) < 0.002 && this.up.every(u => u === 2); this.vx[i] = nx * v; this.vz[i] = nz * v; this.wx[i] = nz * b * w; this.wz[i] = -nx * b * w; this.wy[i] = a * w; this.moving = true; }
  push(i, vx, vz) { this.vx[i] = vx; this.vz[i] = vz; this.moving = true; }      // (shoved by a hand)
  run(most = 30) { for (let k = 0; this.moving && k < most / H; k++) this.step(); return this.shot; }
  // the nearest place to x, z that the white fits (zMax: no further up the table than this)
  place(x, z, zMax = HB) { const r = RS[WHITE], ok = (x, z) => { if (Math.abs(x) > HA - r - 0.002 || Math.abs(z) > HB - r - 0.002 || z > zMax + 1e-6) return false; for (let k = 0; k < HOLES.length; k++) if (Math.hypot(x - HOLES[k][0], z - HOLES[k][1]) < HOLES[k][2] + 0.004) return false; for (let i = 0; i < WHITE; i++) if (this.up[i] === 2 && Math.hypot(this.x[i] - x, this.z[i] - z) < POOL.ball + r + 0.001) return false; return true; };
    const i = WHITE; let X = Math.max(-HA + r + 0.003, Math.min(HA - r - 0.003, x)), Z = Math.max(-HB + r + 0.003, Math.min(Math.min(zMax, HB - r - 0.003), z)); if (!ok(X, Z)) { let best = 9, bx = 0, bz = HEAD; for (let d = 0.01; d < 1 && best > 8; d += 0.01) for (let a = 0; a < 24; a++) { const px = X + Math.cos(a / 12 * Math.PI) * d, pz = Z + Math.sin(a / 12 * Math.PI) * d; if (ok(px, pz)) { best = d; bx = px; bz = pz; break; } } X = bx; Z = bz; }
    this.x[i] = X; this.z[i] = Z; this.y[i] = this.vx[i] = this.vz[i] = this.vy[i] = this.wx[i] = this.wy[i] = this.wz[i] = 0; this.up[i] = 2; return { x: X, z: Z }; }

  // ---- H of a second
  step() {
    const { x, z, vx, vz, wx, wy, wz, up } = this; let going = false; if (this.shot) this.shot.time += H;
    for (let i = 0; i < N; i++) {
      if (up[i] === 1) { this.fall(i); if (up[i]) going = true; continue; } if (up[i] !== 2) continue;
      if (wy[i]) wy[i] = Math.abs(wy[i]) <= TWIST * H ? 0 : wy[i] - Math.sign(wy[i]) * TWIST * H;
      if (!vx[i] && !vz[i] && !wx[i] && !wz[i]) continue; going = true; const r = RS[i], ux = vx[i] + r * wz[i], uz = vz[i] - r * wx[i], u = Math.hypot(ux, uz);      // (how fast the bottom of it's skidding on the cloth)
      if (u > 3.5 * SLIDE * H) { const ax = -SLIDE * H * ux / u, az = -SLIDE * H * uz / u; vx[i] += ax; vz[i] += az; wx[i] -= 2.5 * az / r; wz[i] += 2.5 * ax / r; }
      else { vx[i] -= ux * 2 / 7; vz[i] -= uz * 2 / 7; const v = Math.hypot(vx[i], vz[i]), k = v < 0.006 ? 0 : Math.max(0, 1 - (ROLL + DRAG * v) * H / v); vx[i] *= k; vz[i] *= k; wx[i] = vz[i] / r; wz[i] = -vx[i] / r; if (!k) wy[i] = 0; }
    }
    if (!going) { this.moving = false; return; } if (this.pack && this.shot && this.shot.first && up[WHITE] === 2) this.spare();
    let left = H; for (let n = 0; n < 90 && left > 0; n++) {      // (from one knock to the next)
      let t = left, a = -1, b = -1, nx = 0, nz = 0;
      for (let i = 0; i < N; i++) {
        if (up[i] !== 2 || (!vx[i] && !vz[i])) continue; const xi = x[i], zi = z[i], vxi = vx[i], vzi = vz[i], ri = RS[i];
        for (let j = 0; j < N; j++) { if (j === i || up[j] !== 2 || (j < i && (vx[j] || vz[j]))) continue; const dx = x[j] - xi, dz = z[j] - zi, wx_ = vxi - vx[j], wz_ = vzi - vz[j], B = dx * wx_ + dz * wz_; if (B <= 1e-7) continue; const S = ri + RS[j], C = dx * dx + dz * dz - S * S, A = wx_ * wx_ + wz_ * wz_; if (C > 0 && (B * B < A * C || C > 2 * B * t)) continue; const T = C <= 0 ? 0 : (B - Math.sqrt(B * B - A * C)) / A; if (T < t) { t = T; a = i; b = j; } }
        const X = Math.abs(xi) + Math.abs(vxi) * t, Z = Math.abs(zi) + Math.abs(vzi) * t; if (X < HA - ri && Z < HB - ri) continue;
        if (vxi) { const s = Math.sign(vxi), T = Math.max(0, (HA - ri - s * xi) / Math.abs(vxi)), q = Math.abs(zi + vzi * T); if (T < t && q > 0.049 + JAW && q < HB - 0.06 - JAW && (T > 0 || s * xi > 0)) { t = T; a = i; b = -2; nx = s; nz = 0; } }
        if (vzi) { const s = Math.sign(vzi), T = Math.max(0, (HB - ri - s * zi) / Math.abs(vzi)), q = Math.abs(xi + vxi * T); if (T < t && q < HA - 0.06 - JAW && (T > 0 || s * zi > 0)) { t = T; a = i; b = -2; nx = 0; nz = s; } }
        const A = vxi * vxi + vzi * vzi;
        for (let k = 0; k < JAWS.length; k++) { const dx = JAWS[k][0] - xi, dz = JAWS[k][1] - zi, B = dx * vxi + dz * vzi; if (B <= 1e-7) continue; const S = JAW + ri, C = dx * dx + dz * dz - S * S, D = B * B - A * C; if (C > 0 && D < 0) continue; const T = C <= 0 ? 0 : (B - Math.sqrt(D)) / A; if (T < t) { t = T; a = i; b = -2; nx = (dx - vxi * T) / S; nz = (dz - vzi * T) / S; } }
        for (let k = 0; k < HOLES.length; k++) { const dx = HOLES[k][0] - xi, dz = HOLES[k][1] - zi, S = HOLES[k][2] * IN, C = dx * dx + dz * dz - S * S, B = dx * vxi + dz * vzi; if (C > 0 && (B <= 0 || B * B < A * C)) continue; const T = C <= 0 ? 0 : (B - Math.sqrt(B * B - A * C)) / A; if (T < t) { t = T; a = i; b = -3; } }
      }
      for (let i = 0; i < N; i++) if (up[i] === 2) { x[i] += vx[i] * t; z[i] += vz[i] * t; } left -= t; if (a < 0) break;
      if (b >= 0) this.knock(a, b); else if (b === -2) this.bounce(a, nx, nz); else this.pot(a);
    }
    this.apart();
  }
  // the break's kind to you: coming back off the pack, the white bends a hair away from a pocket it'd have dropped in (it was going in off nearly every other break)
  spare() {
    const { x, z, vx, vz, wx, wz } = this, i = WHITE, v = Math.hypot(vx[i], vz[i]); if (v < 0.05) return; for (const h of HOLES) { const dx = h[0] - x[i], dz = h[1] - z[i], l = (dx * vx[i] + dz * vz[i]) / v; if (l < 0.02 || l > 0.55) continue; const s = (dx * vz[i] - dz * vx[i]) / v; if (Math.abs(s) > 0.075) continue;
      const a = (s > 0 ? -1 : 1) * v * H * 0.7, c = Math.cos(a), n = Math.sin(a), X = vx[i], W = wx[i]; vx[i] = X * c + vz[i] * n; vz[i] = vz[i] * c - X * n; wx[i] = W * c + wz[i] * n; wz[i] = wz[i] * c - W * n; return; } }
  // two balls: along the line between their middles, with a bit of grip where they touch
  knock(i, j) {
    const { x, z, vx, vz, wx, wy, wz } = this; let nx = x[j] - x[i], nz = z[j] - z[i]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const w = (vx[i] - vx[j]) * nx + (vz[i] - vz[j]) * nz, im = 1 / MS[i] + 1 / MS[j]; if (this.shot && !this.shot.first && (i === WHITE || j === WHITE)) this.shot.first = kindOf(i === WHITE ? j : i); if (w <= 0) return; if (w > 0.25 && this.crowd(i, j)) return;
    const e = w > 0.12 ? BOUNCE : BOUNCE * Math.max(0.1, w / 0.12), J = (1 + e) * w / im, ri = RS[i], rj = RS[j], st = (vx[i] - vx[j]) * nz - (vz[i] - vz[j]) * nx + ri * wy[i] + rj * wy[j], sy = ri * (wz[i] * nx - wx[i] * nz) + rj * (wz[j] * nx - wx[j] * nz), s = Math.hypot(st, sy), q = s > 1e-9 ? Math.min(GRIP * J, s / (3.5 * im)) / s : 0, qt = q * st, qy = q * sy;
    vx[i] -= (nx * J + nz * qt) / MS[i]; vz[i] -= (nz * J - nx * qt) / MS[i]; vx[j] += (nx * J + nz * qt) / MS[j]; vz[j] += (nz * J - nx * qt) / MS[j];
    for (let k = i, n = 0; n < 2; n++, k = j) { const c = 2.5 / (MS[k] * RS[k]); wy[k] -= c * qt; wz[k] -= c * qy * nx; wx[k] += c * qy * nz; } if (this.hear) this.hear('ball', w, i);
  }
  // a ball hit into others it's touching (the break, most of all): they all push on each other at once, as springy as real ones are, a few millionths of a second at a time. (One knock after another would send it all out through a single ball)
  crowd(a, b) {
    const { x, z, vx, vz, up } = this, C = PACK, near = 0.0012; let n = 0; C[n++] = a; C[n++] = b; for (let k = 0; k < n; k++) for (let j = 0; j < N; j++) { if (up[j] !== 2) continue; let had = false; for (let q = 0; q < n; q++) if (C[q] === j) had = true; if (had) continue; const i = C[k], dx = x[j] - x[i], dz = z[j] - z[i], S = RS[i] + RS[j] + near; if (dx * dx + dz * dz < S * S) C[n++] = j; } if (n < 3) return false;
    if (this.hear) this.hear('ball', Math.hypot(vx[a] - vx[b], vz[a] - vz[b]), a); const dt = 1.2e-5; let quiet = 0;
    for (let s = 0; s < 700 && quiet < 40; s++) { let any = false;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { const i = C[p], j = C[q], dx = x[j] - x[i], dz = z[j] - z[i], S = RS[i] + RS[j], d2 = dx * dx + dz * dz; if (d2 >= S * S) continue; const l = Math.sqrt(d2), nx = dx / l, nz = dz / l, d = S - l, w = (vx[i] - vx[j]) * nx + (vz[i] - vz[j]) * nz, f = 9.4e8 * d * Math.sqrt(d) * (w > 0 ? 1 : BOUNCE * BOUNCE) * dt; any = true; vx[i] -= nx * f / MS[i]; vz[i] -= nz * f / MS[i]; vx[j] += nx * f / MS[j]; vz[j] += nz * f / MS[j]; }
      for (let p = 0; p < n; p++) { const i = C[p]; x[i] += vx[i] * dt; z[i] += vz[i] * dt; } quiet = any ? 0 : quiet + 1; }
    return true;
  }
  // off a cushion (nx, nz: into it). Its nose is a bit above the ball's middle, which takes most of the roll off it
  bounce(i, nx, nz) {
    const { vx, vz, wx, wy, wz } = this, r = RS[i], w = vx[i] * nx + vz[i] * nz; if (w <= 0) return; const e = Math.max(0.3, w < 0.1 ? 0.5 : RUBBER - 0.035 * w), J = (1 + e) * w, st = vx[i] * nz - vz[i] * nx + r * wy[i], sy = r * (wz[i] * nx - wx[i] * nz), s = Math.hypot(st, sy), q = s > 1e-9 ? Math.min(RUB * J, s / 3.5) / s : 0, qt = q * st, qy = q * sy, c = 2.5 / r;
    vx[i] -= nx * J + nz * qt; vz[i] -= nz * J - nx * qt; wy[i] -= c * qt; wz[i] += c * (NOSE * J - qy) * nx; wx[i] -= c * (NOSE * J - qy) * nz; const S = this.shot; if (S && S.first && !this.felt[i]) { this.felt[i] = 1; S.cushion++; } if (this.hear) this.hear('cushion', w, i);
  }
  pot(i) { const S = this.shot; this.up[i] = 1; this.vy[i] = 0; if (S) { if (i === WHITE) S.white = true; else { S.potted.push(kindOf(i)); S.ids.push(i); } } if (this.hear) this.hear('pot', Math.hypot(this.vx[i], this.vz[i]), i); }
  // over the edge: down it goes, off the back of the pocket
  fall(i) { const { x, y, z, vx, vy, vz } = this; vy[i] -= G * H; y[i] += vy[i] * H; x[i] += vx[i] * H; z[i] += vz[i] * H; let h = HOLES[0], b = 9; for (let k = 0; k < HOLES.length; k++) { const d = Math.hypot(x[i] - HOLES[k][0], z[i] - HOLES[k][1]); if (d < b) { b = d; h = HOLES[k]; } } const m = Math.max(0.012, h[2] * IN - (y[i] < -0.01 ? 0.016 : 0)); if (b > m) { const nx = (x[i] - h[0]) / b, nz = (z[i] - h[1]) / b, w = vx[i] * nx + vz[i] * nz; x[i] = h[0] + nx * m; z[i] = h[1] + nz * m; if (w > 0) { vx[i] -= nx * w * 1.25; vz[i] -= nz * w * 1.25; } } if (y[i] < -DROP) { this.up[i] = 0; vx[i] = vz[i] = vy[i] = this.wx[i] = this.wy[i] = this.wz[i] = 0; if (this.hear) this.hear('gone', 0, i); } }
  // (nothing's ever left inside anything else, or off the table)
  apart() {
    const { x, z, vx, vz, up } = this;
    for (let i = 0; i < N; i++) { if (up[i] !== 2) continue; for (let j = i + 1; j < N; j++) { if (up[j] !== 2) continue; const dx = x[j] - x[i], dz = z[j] - z[i], S = RS[i] + RS[j], q = dx * dx + dz * dz; if (q >= S * S) continue; const l = Math.sqrt(q) || 1e-6, m = (S - l) / 2 + 1e-7, nx = dx / l, nz = q ? dz / l : 1; x[i] -= nx * m; z[i] -= nz * m; x[j] += nx * m; z[j] += nz * m; }
      const r = RS[i], ax = Math.abs(x[i]), az = Math.abs(z[i]); if (ax < HA - r && az < HB - r) continue; const sx = Math.sign(x[i]), sz = Math.sign(z[i]); if (ax > HA - r && az > 0.049 + JAW && az < HB - 0.06 - JAW) x[i] = sx * (HA - r); if (az > HB - r && ax < HA - 0.06 - JAW) z[i] = sz * (HB - r);
      for (let k = 0; k < JAWS.length; k++) { const dx = x[i] - JAWS[k][0], dz = z[i] - JAWS[k][1], l = Math.hypot(dx, dz); if (l < JAW + r && l > 1e-6) { x[i] = JAWS[k][0] + dx / l * (JAW + r); z[i] = JAWS[k][1] + dz / l * (JAW + r); } }
      if (Math.abs(x[i]) > HA + 0.07 || Math.abs(z[i]) > HB + 0.045) { x[i] = sx * Math.min(ax, HA - r); z[i] = sz * Math.min(az, HB - r); vx[i] = vz[i] = 0; } }
  }

  // ---- where it'd go
  look(nx, nz, v = 2, spin = null, out = this.seen) {
    const i = WHITE, x = this.x[i], z = this.z[i], r = RS[i]; let far = 9, hit = -1, hole = -1, wall = 0, wx = 0, wz = 0;
    for (let j = 0; j < WHITE; j++) { if (this.up[j] !== 2) continue; const dx = this.x[j] - x, dz = this.z[j] - z, B = dx * nx + dz * nz; if (B <= 0) continue; const S = r + RS[j], C = dx * dx + dz * dz - S * S, D = B * B - C; if (D < 0) continue; const t = Math.max(0, B - Math.sqrt(D)); if (t < far) { far = t; hit = j; } }
    if (nx) { const t = (HA - r - Math.sign(nx) * x) / Math.abs(nx), q = Math.abs(z + nz * t); if (t >= 0 && t < far && q > 0.049 + JAW && q < HB - 0.06 - JAW) { far = t; hit = -1; wall = 1; wx = Math.sign(nx); wz = 0; } } if (nz) { const t = (HB - r - Math.sign(nz) * z) / Math.abs(nz), q = Math.abs(x + nx * t); if (t >= 0 && t < far && q < HA - 0.06 - JAW) { far = t; hit = -1; wall = 1; wx = 0; wz = Math.sign(nz); } }
    for (let k = 0; k < JAWS.length; k++) { const dx = JAWS[k][0] - x, dz = JAWS[k][1] - z, B = dx * nx + dz * nz; if (B <= 0) continue; const S = JAW + r, D = B * B - (dx * dx + dz * dz - S * S); if (D < 0) continue; const t = Math.max(0, B - Math.sqrt(D)); if (t < far) { far = t; hit = -1; wall = 1; wx = (dx - nx * t) / S; wz = (dz - nz * t) / S; } }
    for (let k = 0; k < HOLES.length; k++) { const dx = HOLES[k][0] - x, dz = HOLES[k][1] - z, B = dx * nx + dz * nz; if (B <= 0) continue; const S = HOLES[k][2] * IN, D = B * B - (dx * dx + dz * dz - S * S); if (D < 0) continue; const t = Math.max(0, B - Math.sqrt(D)); if (t < far) { far = t; hit = -1; wall = 0; hole = k; } }
    // (how it's going when it gets there: skidding, or rolling by then)
    let b = spin ? +spin.top || 0 : 0; const a = spin ? +spin.side || 0 : 0; let q = 1.25 * b * v, u = v - q, V = v; const s = Math.sign(u), tr = Math.abs(u) / (3.5 * SLIDE), dr = v * tr - s * SLIDE * tr * tr / 2; if (far < dr) { const k = v * v - 2 * s * SLIDE * far, e = Math.sqrt(Math.max(0.0001, k)); q += s * 2.5 * Math.abs(v - e); V = e; } else { V = v - s * SLIDE * tr; V = Math.sqrt(Math.max(0.02, V * V - 2 * (ROLL + DRAG * V) * (far - dr))); q = V; }
    out.far = far; out.hit = hit; out.hole = hole; out.gx = x + nx * far; out.gz = z + nz * far; out.wall = wall; out.ox = out.oz = out.ov = out.wx = out.wz = out.wv = 0;
    const T = Balls.pad || (Balls.pad = new Balls()); T.shot = null; T.hear = null; T.vx[i] = nx * V; T.vz[i] = nz * V; T.wx[i] = nz * q / r; T.wz[i] = -nx * q / r; T.wy[i] = 1.25 * a * v / r; T.x[i] = out.gx; T.z[i] = out.gz;
    if (hit >= 0) { T.x[hit] = this.x[hit]; T.z[hit] = this.z[hit]; T.vx[hit] = T.vz[hit] = T.wx[hit] = T.wy[hit] = T.wz[hit] = 0; T.knock(i, hit); const w = Math.hypot(T.vx[hit], T.vz[hit]) || 1; out.ov = w; out.ox = T.vx[hit] / w; out.oz = T.vz[hit] / w; } else if (wall) T.bounce(i, wx, wz); else return out;
    const X = (5 * T.vx[i] - 2 * r * T.wz[i]) / 7, Z = (5 * T.vz[i] + 2 * r * T.wx[i]) / 7, w = Math.hypot(X, Z); out.wv = w; if (w > 1e-4) { out.wx = X / w; out.wz = Z / w; } return out;      // (the way it ends up going, once it's done skidding)
  }
}
