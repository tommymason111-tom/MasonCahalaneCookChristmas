// SHAPES FOR THE LEAP (the dream: leap_ramp.js, leap_beach.js): boxes, pipes, turned shapes and bent pipes put straight into plain number lists, so a whole ramp or beach is one
// drawing that wears the park's own material (levels/park_mat.js), and its lights another (leap_glow.js). Nothing here touches the graphics chip.
import * as THREE from 'three';
import { LAYERS } from '../../levels/park_mat.js';
const _c = new THREE.Color(), HEX = new Map(), TAU = Math.PI * 2;
export const tint = (hex) => { let c = HEX.get(hex); if (!c) { _c.set(hex); HEX.set(hex, c = [_c.r, _c.g, _c.b]); } return c; };
export const seeded = (a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
const more = (a, n) => { const b = new a.constructor(Math.max(n, a.length * 2)); b.set(a); return b; };

// ---- where the next thing goes: a spot, a way round and a size, one inside another
class Placed {
  constructor() { this.e = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]); this.f = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]); this.stack = []; }      // (e: three rows of turning and size, then the spot. f: the same for which way things face)
  // (from here on everything's measured from the spot x, y, z, turned: ry about the upright first, then rx, then rz; k: how big, or [x, y, z])
  into(x, y, z, ry = 0, k = 1, rx = 0, rz = 0) { this.stack.push([this.e.slice(), this.f.slice()]); const e = this.e, F = this.f, [kx, ky, kz] = k.length ? k : [k, k, k], a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), g = Math.cos(rz), h = Math.sin(rz);
    const m = [a * g + b * d * h, b * d * g - a * h, b * c, c * h, c * g, -d, a * d * h - b * g, b * h + a * d * g, a * c]; const [o, O] = this.stack[this.stack.length - 1], K = [kx, ky, kz];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) F[r * 3 + i] = (O[r * 3] * m[i] + O[r * 3 + 1] * m[3 + i] + O[r * 3 + 2] * m[6 + i]) / K[i]; for (let i = 0; i < 9; i++) m[i] *= K[i % 3];
    for (let r = 0; r < 3; r++) { for (let i = 0; i < 3; i++) e[r * 3 + i] = o[r * 3] * m[i] + o[r * 3 + 1] * m[3 + i] + o[r * 3 + 2] * m[6 + i]; e[9 + r] = o[r * 3] * x + o[r * 3 + 1] * y + o[r * 3 + 2] * z + o[9 + r]; } return this; }
  out() { const [e, f] = this.stack.pop(); this.e.set(e); this.f.set(f); return this; }
  spot(x, y, z) { const e = this.e; return [e[0] * x + e[1] * y + e[2] * z + e[9], e[3] * x + e[4] * y + e[5] * z + e[10], e[6] * x + e[7] * y + e[8] * z + e[11]]; }
}

// ---- solid things
export class Shape extends Placed {
  constructor(v = 4096) { super(); this.n = this.m = 0; this.P = new Float32Array(v * 3); this.N = new Int8Array(v * 4); this.U = new Float32Array(v * 2); this.C = new Uint8Array(v * 4); this.L = new Uint8Array(v * 4); this.I = new Uint16Array(v * 6); this.wear('plain', 0xffffff); }
  // what it's made of: one of the park's pictures, its colour, and which part (0 plain, 6 metal, 7 lit up; 1 to 4: a colour of its own for each copy)
  wear(layer, hex = 0xffffff, part = 0) { const l = LAYERS[layer] || LAYERS.plain; this.lay = l.index; this.met = l.metres; this.part = part; this.col = tint(hex); return this; }
  dye(hex) { this.col = tint(hex); return this; }
  room(v, i) { const n = this.n + v; if (n * 3 > this.P.length) { this.P = more(this.P, n * 3); this.N = more(this.N, n * 4); this.U = more(this.U, n * 2); this.C = more(this.C, n * 4); this.L = more(this.L, n * 4); } if (this.m + i > this.I.length) this.I = more(this.I, this.m + i); }
  // a corner: where, which way it faces, where in its picture (in metres), how light
  v(x, y, z, nx, ny, nz, u = 0, w = 0, k = 1) { if ((this.n + 1) * 3 > this.P.length) this.room(1, 0); const i = this.n++, e = this.e, f = this.f, a = i * 4, c = this.col, X = f[0] * nx + f[1] * ny + f[2] * nz, Y = f[3] * nx + f[4] * ny + f[5] * nz, Z = f[6] * nx + f[7] * ny + f[8] * nz, l = 127 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1);
    this.P[i * 3] = e[0] * x + e[1] * y + e[2] * z + e[9]; this.P[i * 3 + 1] = e[3] * x + e[4] * y + e[5] * z + e[10]; this.P[i * 3 + 2] = e[6] * x + e[7] * y + e[8] * z + e[11]; this.N[a] = X * l; this.N[a + 1] = Y * l; this.N[a + 2] = Z * l; this.U[i * 2] = u / this.met; this.U[i * 2 + 1] = w / this.met;
    for (let q = 0; q < 3; q++) this.C[a + q] = Math.min(255, c[q] * k * 255 + 0.5); this.C[a + 3] = 255; this.L[a] = this.lay; this.L[a + 1] = this.part; return i; }
  tri(a, b, c) { if (this.m + 3 > this.I.length) this.I = more(this.I, this.m + 3); this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; return this; }
  // four corners, anticlockwise seen from its front; k: how light each is
  quad(a, b, c, d, k = 1, both = false) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], X = c[0] - a[0], Y = c[1] - a[1], Z = c[2] - a[2]; let nx = uy * (vz + Z) - uz * (vy + Y), ny = uz * (vx + X) - ux * (vz + Z), nz = ux * (vy + Y) - uy * (vx + X); if (!(nx * nx + ny * ny + nz * nz > 1e-14)) { nx = Y * vz - Z * vy; ny = Z * vx - X * vz; nz = X * vy - Y * vx; }
    const w = Math.hypot(ux, uy, uz), h = Math.hypot(vx, vy, vz), K = typeof k === 'number' ? [k, k, k, k] : k; for (let s = 0; s < (both ? 2 : 1); s++) { const g = s ? -1 : 1, i = this.v(a[0], a[1], a[2], nx * g, ny * g, nz * g, 0, 0, K[0]); this.v(b[0], b[1], b[2], nx * g, ny * g, nz * g, w, 0, K[1]); this.v(c[0], c[1], c[2], nx * g, ny * g, nz * g, w, h, K[2]); this.v(d[0], d[1], d[2], nx * g, ny * g, nz * g, 0, h, K[3]);
      if (s) this.tri(i, i + 2, i + 1).tri(i, i + 3, i + 2); else this.tri(i, i + 1, i + 2).tri(i, i + 2, i + 3); } return this; }
  // a flat three-cornered thing seen from both sides, lit as if it faced (nx, ny, nz); k: how light each corner is
  leaf(a, b, c, nx = 0, ny = 1, nz = 0, k0 = 1, k1 = 1, k2 = 1) { const i = this.v(...a, nx, ny, nz, 0, 0, k0); this.v(...b, nx, ny, nz, 0.3, 0, k1); this.v(...c, nx, ny, nz, 0.15, 0.4, k2); return this.tri(i, i + 1, i + 2).tri(i, i + 2, i + 1); }
  // a box about its middle (w across, h up, d deep). foot: how light its bottom edge is beside its top; no: sides left out (any of 'udfbrl')
  box(x, y, z, w, h, d, foot = 1, no = '') { const X0 = x - w / 2, X1 = x + w / 2, Y0 = y - h / 2, Y1 = y + h / 2, Z0 = z - d / 2, Z1 = z + d / 2, K = [foot, foot, 1, 1];
    if (!no.includes('f')) this.quad([X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1], K); if (!no.includes('b')) this.quad([X1, Y0, Z0], [X0, Y0, Z0], [X0, Y1, Z0], [X1, Y1, Z0], K); if (!no.includes('r')) this.quad([X1, Y0, Z1], [X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], K);
    if (!no.includes('l')) this.quad([X0, Y0, Z0], [X0, Y0, Z1], [X0, Y1, Z1], [X0, Y1, Z0], K); if (!no.includes('u')) this.quad([X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0]); if (!no.includes('d')) this.quad([X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1], foot); return this; }
  // a beam from one spot to another, square
  beam(a, b, w, h = w, k = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1; let rx = dz, rz = -dx, q = Math.hypot(rx, rz); if (q < 1e-5) { rx = 1; rz = 0; q = 1; } rx *= w / 2 / q; rz *= w / 2 / q; const ux = (dy * rz) / l, uy = (dz * rx - dx * rz) / l, uz = (-dy * rx) / l, f = h / w, U = [ux * f, uy * f, uz * f];
    const at = (p, s, t) => [p[0] + rx * s + U[0] * t, p[1] + U[1] * t, p[2] + rz * s + U[2] * t]; const A = [at(a, -1, -1), at(a, 1, -1), at(a, 1, 1), at(a, -1, 1)], B = [at(b, -1, -1), at(b, 1, -1), at(b, 1, 1), at(b, -1, 1)], S = [0.8, 0.95, 1, 0.95]; const up = U[1] >= 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (up) this.quad(A[i], A[j], B[j], B[i], S[i] * k); else this.quad(A[j], A[i], B[i], B[j], S[i] * k); } return this; }
  // a pipe from one spot to another. n sides; ends: shut
  pipe(a, b, r, r2 = r, n = 6, ends = false, k = 1) { return this.bent([a, b], [r, r2], n, ends, null, k); }
  // a pipe through a lot of spots; r: how thick at each; col(i, j): its colour there (hex), or null
  bent(L, r, n = 6, ends = false, col = null, k = 1) { const m = L.length, R = (i) => typeof r === 'number' ? r : r[i]; let ax, ay, az, run = 0, row = -1;
    for (let i = 0; i < m; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(m - 1, i + 1)]; let tx = q[0] - p[0], ty = q[1] - p[1], tz = q[2] - p[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (!i) { if (Math.abs(ty) > 0.9) { ax = 1; ay = 0; az = 0; } else { ax = 0; ay = 1; az = 0; } } const d = ax * tx + ay * ty + az * tz; ax -= tx * d; ay -= ty * d; az -= tz * d; const e = Math.hypot(ax, ay, az) || 1; ax /= e; ay /= e; az /= e; const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
      if (i) run += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]); const o = L[i], g = R(i), here = this.n;
      for (let j = 0; j <= n; j++) { const t = j / n * TAU, c = Math.cos(t), s = Math.sin(t), nx = ax * c + bx * s, ny = ay * c + by * s, nz = az * c + bz * s; if (col) this.dye(col(i, j)); this.v(o[0] + nx * g, o[1] + ny * g, o[2] + nz * g, nx, ny, nz, t * g, run, k * (0.9 + 0.1 * ny)); }
      if (i) for (let j = 0; j < n; j++) { const u = row + j, v = here + j; this.tri(u, u + 1, v).tri(u + 1, v + 1, v); } row = here;
      if (ends && (i === 0 || i === m - 1) && g > 1e-4) { const f = i ? 1 : -1, w = this.v(o[0], o[1], o[2], tx * f, ty * f, tz * f), z = this.n; for (let j = 0; j <= n; j++) { const t = j / n * TAU, c = Math.cos(t), s = Math.sin(t); this.v(o[0] + (ax * c + bx * s) * g, o[1] + (ay * c + by * s) * g, o[2] + (az * c + bz * s) * g, tx * f, ty * f, tz * f, c * g, s * g, k); } for (let j = 0; j < n; j++) if (f > 0) this.tri(w, z + j, z + j + 1); else this.tri(w, z + j + 1, z + j); } }
    return this; }
  // a shape turned about its upright: R = [[how far out, how high, (its colour)], ...] from the bottom up; col(j, i): or its colour here; squash: [x, z]; sharp: its rings aren't smoothed into each other
  turned(R, n = 12, col = null, squash = null, sharp = false) { const m = R.length, sx = squash ? squash[0] : 1, sz = squash ? squash[1] : 1; let run = 0;
    const row = (j, dr, dy, k) => { const here = this.n, r = Math.max(0, R[j][0]); for (let i = 0; i <= n; i++) { const t = i / n * TAU, c = Math.sin(t), s = Math.cos(t); if (col) this.dye(col(j, i)); else if (R[j][2] !== undefined) this.dye(R[j][2]); this.v(c * r * sx, R[j][1], s * r * sz, c * dy / sx, -dr, s * dy / sz, t * Math.max(r, 0.15), run, k); } return here; };
    let last = -1; for (let j = 0; j < m; j++) { const a = R[Math.max(0, j - 1)], b = R[Math.min(m - 1, j + 1)]; if (j) run += Math.hypot(R[j][0] - R[j - 1][0], R[j][1] - R[j - 1][1]); let here; if (sharp && j) { const dr = R[j][0] - R[j - 1][0], dy = R[j][1] - R[j - 1][1]; last = row(j - 1, dr, dy, 1); here = row(j, dr, dy, 1); } else if (sharp) continue; else here = row(j, b[0] - a[0], b[1] - a[1], 1);
      if (j) for (let i = 0; i < n; i++) { const u = last + i, v = here + i; if (R[j - 1][0] > 1e-4) this.tri(u, u + 1, v + 1); if (R[j][0] > 1e-4) this.tri(u, v + 1, v); } last = here; } return this; }
  // a ball, or an egg
  ball(x, y, z, rx, ry = rx, rz = rx, n = 12, m = 8, col = null) { this.into(x, y, z, 0, [rx, ry, rz]); const R = []; for (let j = 0; j <= m; j++) { const a = -Math.PI / 2 + Math.PI * j / m; R.push([Math.cos(a), Math.sin(a)]); } this.turned(R, n, col); return this.out(); }
  // a hoop lying flat (R across, r thick); col(i, j)
  hoop(x, y, z, R, r, n = 24, m = 8, col = null, a0 = 0, a1 = TAU) { this.into(x, y, z); let last = -1; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n, c = Math.sin(t), s = Math.cos(t), here = this.n; for (let j = 0; j <= m; j++) { const q = j / m * TAU, cq = Math.cos(q), sq = Math.sin(q); if (col) this.dye(col(i, j)); this.v(c * (R + cq * r), sq * r, s * (R + cq * r), c * cq, sq, s * cq, t * R, q * r, 0.92 + 0.08 * sq); } if (i) for (let j = 0; j < m; j++) { const u = last + j, v = here + j; this.tri(u, v, v + 1).tri(u, v + 1, u + 1); } last = here; } return this.out(); }

  geo(name) { const g = new THREE.BufferGeometry(), n = this.n, B = (a, k, z, f = false) => new THREE.BufferAttribute(a.slice(0, n * k), z, f); g.setAttribute('position', B(this.P, 3, 3)); g.setAttribute('normal', B(this.N, 4, 4, true)); g.setAttribute('uv', B(this.U, 2, 2)); g.setAttribute('color', B(this.C, 4, 4, true)); const ib = new THREE.InterleavedBuffer(this.L.slice(0, n * 4), 4); g.setAttribute('lay', new THREE.InterleavedBufferAttribute(ib, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(ib, 1, 1));
    g.setIndex(new THREE.BufferAttribute(this.I.slice(0, this.m), 1)); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.name = name; this.P = this.N = this.U = this.C = this.L = this.I = null; return g; }
}

// ---- things that shine (leap_glow.js draws them): each corner has a colour, how it's lit (HOW), when its turn comes, and where it is across and along a beam
export class Shine extends Placed {
  constructor(v = 2048) { super(); this.n = this.m = 0; this.P = new Float32Array(v * 3); this.C = new Uint8Array(v * 4); this.H = new Float32Array(v * 4); this.I = new Uint16Array(v * 6); this.is(0); }
  // (kind: leap_glow.js; when: where its turn comes in the running of the lights; add: 0 it covers what's behind it, 1 it only adds light)
  is(kind, hex = 0xffffff, when = 0, add = 0) { this.kind = kind; this.col = tint(hex); this.when = when; this.add = add; return this; }
  v(x, y, z, u = 0, w = 0) { if ((this.n + 1) * 3 > this.P.length) { const n = this.n * 2; this.P = more(this.P, n * 3); this.C = more(this.C, n * 4); this.H = more(this.H, n * 4); } const i = this.n++, p = this.spot(x, y, z), a = i * 4; this.P.set(p, i * 3); for (let q = 0; q < 3; q++) this.C[a + q] = this.col[q] * 255 + 0.5; this.C[a + 3] = this.add * 255; this.H[a] = this.kind; this.H[a + 1] = this.when; this.H[a + 2] = u; this.H[a + 3] = w; return i; }
  tri(a, b, c) { if (this.m + 3 > this.I.length) this.I = more(this.I, this.m + 3); this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; return this; }
  quad(a, b, c, d, w0 = null, w1 = null) { const was = this.when; if (w0 !== null) this.when = w0; const i = this.v(...a); this.v(...b); if (w1 !== null) this.when = w1; this.v(...c); this.v(...d); this.when = was; return this.tri(i, i + 1, i + 2).tri(i, i + 2, i + 3); }
  // a tube of light through a lot of spots (three-sided: it's thin). when(i): its turn at each spot
  tube(L, r, when = null) { let last = -1; const m = L.length; for (let i = 0; i < m; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(m - 1, i + 1)]; let tx = q[0] - p[0], ty = q[1] - p[1], tz = q[2] - p[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let ax = Math.abs(ty) > 0.95 ? 1 : 0, ay = ax ? 0 : 1, az = 0; const d = ax * tx + ay * ty; ax -= tx * d; ay -= ty * d; az -= tz * d; const e = Math.hypot(ax, ay, az); ax /= e; ay /= e; az /= e; const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax; if (when) this.when = when(i); const here = this.n;
      for (let j = 0; j < 4; j++) { const t = j / 4 * TAU, c = Math.cos(t) * r, s = Math.sin(t) * r; this.v(L[i][0] + ax * c + bx * s, L[i][1] + ay * c + by * s, L[i][2] + az * c + bz * s); } if (i) for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; this.tri(last + j, last + k, here + j).tri(last + k, here + k, here + j); } last = here; } return this; }
  // a bulb
  bulb(x, y, z, r) { const a = this.v(x, y + r * 1.25, z), b = this.v(x, y - r * 1.25, z), c = this.v(x + r, y, z), d = this.v(x, y, z + r), e = this.v(x - r, y, z), f = this.v(x, y, z - r); return this.tri(a, d, c).tri(a, e, d).tri(a, f, e).tri(a, c, f).tri(b, c, d).tri(b, d, e).tri(b, e, f).tri(b, f, c); }
  geo(name) { const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('gCol', new THREE.BufferAttribute(this.C.slice(0, n * 4), 4, true)); g.setAttribute('gHow', new THREE.BufferAttribute(this.H.slice(0, n * 4), 4)); g.setIndex(new THREE.BufferAttribute(this.I.slice(0, this.m), 1)); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.name = name; this.P = this.C = this.H = this.I = null; return g; }
}

// ---- lettering and pictures on boards: corners in one drawn sheet
export class Boards extends Placed {
  constructor(W, H) { super(); this.W = W; this.H = H; this.p = []; this.u = []; this.i = []; }
  // (w wide and h high about its middle, facing +z; [x, y, w, h]: its picture on the sheet, in dots from the top left. both: read from behind too)
  board(x, y, z, w, h, R, both = false) { for (let s = 0; s < (both ? 2 : 1); s++) { const g = s ? -1 : 1, b = this.p.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.p.push(...this.spot(x + a * g * w / 2, y + c * h / 2, z - s * 0.02)); this.u.push((R[0] + (a + 1) / 2 * R[2]) / this.W, 1 - (R[1] + (1 - c) / 2 * R[3]) / this.H); } this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } return this; }
  geo(name) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.name = name; return g; }
}

// ---- soft dark patches on the ground: what a thing's long shadow would be (a real one would mean drawing it all again)
export class Shade {
  constructor(ground, sun) { this.g = ground; this.s = [sun.x / sun.y, sun.z / sun.y]; this.p = []; this.c = []; this.i = []; }
  v(x, z, a) { this.p.push(x, this.g(x, z) + 0.035, z); this.c.push(0.016, 0.018, 0.05, a); return this.p.length / 3 - 1; }
  // where the shadow of a spot y above the ground falls
  at(x, y, z) { const h = y - this.g(x, z); return [x - this.s[0] * h, z - this.s[1] * h]; }
  // a round thing r across, y up from the ground at (x, z)
  spot(x, z, r, a = 0.5, y = 0, long = 1) { const [X, Z] = [x - this.s[0] * y, z - this.s[1] * y], l = Math.hypot(...this.s), dx = this.s[0] / l, dz = this.s[1] / l, m = this.v(X, Z, a), n = 10, b = this.p.length / 3; const small = r < 1.3; for (const [f, k] of small ? [[1.15, 0]] : [[0.72, a * 0.8], [1.12, 0]]) for (let i = 0; i < n; i++) { const t = i / n * TAU, u = Math.cos(t) * r * f * long, w = Math.sin(t) * r * f; this.v(X + dx * u - dz * w, Z + dz * u + dx * w, k); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.i.push(m, b + j, b + i); if (!small) this.i.push(b + i, b + j, b + n + i, b + j, b + n + j, b + n + i); } return this; }
  // a strip between two edges: [x, z] pairs; its two sides fade out over `soft` metres
  strip(A, B, a = 0.5, soft = 0.5, bits = 1) { let last = -1; for (let i = 0; i < A.length; i++) { const [ax, az] = A[i], [bx, bz] = B[i], w = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / w, uz = (bz - az) / w, here = this.p.length / 3, n = bits + 3; this.v(ax - ux * soft, az - uz * soft, 0); for (let q = 0; q <= bits; q++) { const f = q / bits; this.v(ax + (bx - ax) * f, az + (bz - az) * f, typeof a === 'number' ? a : a(i)); } this.v(bx + ux * soft, bz + uz * soft, 0); if (i) for (let q = 0; q < n - 1; q++) this.i.push(last + q, last + q + 1, here + q, last + q + 1, here + q + 1, here + q); last = here; } return this; }
  // a pole's
  pole(x, z, h, r, a = 0.42) { const L = [], R = [], n = Math.max(2, Math.ceil(h / 3)), l = Math.hypot(...this.s), px = -this.s[1] / l * r, pz = this.s[0] / l * r; for (let i = 0; i <= n; i++) { const [X, Z] = [x - this.s[0] * h * i / n, z - this.s[1] * h * i / n]; L.push([X + px, Z + pz]); R.push([X - px, Z - pz]); } return this.strip(L, R, (i) => a * (1 - 0.6 * i / n), r * 0.8); }
  geo(name) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4)); g.setIndex(this.i); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.name = name; return g; }
}
