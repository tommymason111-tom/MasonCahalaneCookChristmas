// WHAT A BROKEN WALL LOOKS LIKE (smash.js): the ragged edge with what the wall's really made of showing in it, the lumps that come out of it, and the dust.
//
//   outline(h)                 the shape of the hole, ragged, on to h: P (its corners, going round), a0 a1 y0 y1 d0 d1, ca cy, has(a, y)
//   B = new Bits(scene, mat)   one shape for all of it (six holes' worth): one thing to draw while there's a hole anywhere, nothing when there isn't. mat: the house's own plain coloured material, so there's no new shader
//   B.rim(h, kind, look)       the edge: 'brick' (Tewkes Road: bricks and mortar, plaster on them), 'frame' (Nan's new house: timber, boards, and wool in the outside walls), 'shed' (just boards)
//   B.burst(h, dir, power)     the lumps set off. B.update(dt, floor)     B.clear(h)
//   D = new Dust(scene)        D.puff(...), D.update(dt, eye)
import * as THREE from 'three';

const R = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.random() * l.length | 0], clamp = THREE.MathUtils.clamp;
export const SLOTS = 6; const RIM = 2100, LUMPS = 34, SLOT = (RIM + LUMPS * 12) * 3;      // (triangles)
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }, tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const BRICKS = [0xa85a3e, 0x9c4f36, 0xb5674a, 0x8f4a35, 0xa9603f, 0xbd7452].map(lin), MORTAR = lin(0xb9b1a3), BLOCK = [0x8d8a84, 0x98958e, 0x827f79, 0xa19d95].map(lin), PLASTER = lin(0xe6e1d8), PINK = lin(0xd8b3a2), WOOD = [0xc9a06a, 0xbd935c, 0xd4ad78, 0xb58a55].map(lin), DARKWOOD = [0x7b5a3a, 0x6e4f32, 0x876444].map(lin), WOOL = [0xd3b768, 0xc4a553, 0xdcc684].map(lin), PAPER = lin(0xb7a58c), GAP = lin(0x2a2622);

export function outline(h) {
  const half = h.hw, y0 = h.base + 0.03, y1 = h.top, L = [], ca = h.a, cy = y0 + (y1 - y0) * 0.5, round = 0.34; const side = (s) => { const out = []; let y = y0; while (y < y1 - round) { out.push([ca + s * (half + R(-0.035, 0.085)), y]); y += R(0.1, 0.19); } return out; };
  const l = side(-1), r = side(1); l[0][1] = r[0][1] = y0; for (const p of r) L.push(p); const n = 9; for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; L.push([ca + Math.cos(t) * (half - 0.02) + R(-0.04, 0.04), y1 - round + Math.sin(t) ** 0.8 * (round + R(-0.09, 0.05))]); } for (const p of l.reverse()) L.push(p);
  // (going round it, always further on: anything that isn't is left out)
  const P = [], t0 = Math.atan2(L[0][1] - cy, L[0][0] - ca); let was = -1e9; for (const [a, y] of L) { let t = Math.atan2(y - cy, a - ca) - t0; while (t < -1e-6) t += Math.PI * 2; if (t > 6.27) continue; if (t < was + 0.03 && P.length) continue; was = t; P.push(a, y); }
  h.P = P; h.ca = ca; h.cy = cy; h.a0 = Infinity; h.a1 = -Infinity; h.y0 = y0; h.y1 = -Infinity; for (let i = 0; i < P.length; i += 2) { h.a0 = Math.min(h.a0, P[i]); h.a1 = Math.max(h.a1, P[i]); h.y1 = Math.max(h.y1, P[i + 1]); } h.d0 = h.c + h.r0; h.d1 = h.c + h.r1;
  h.has = (a, y) => { let inn = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const yi = P[i + 1], yj = P[j + 1]; if ((yi > y) !== (yj > y) && a < (P[j] - P[i]) * (y - yi) / (yj - yi) + P[i]) inn = !inn; } return inn; };
  // (where its sides are at this height)
  h.at = (y) => { let lo = Infinity, hi = -Infinity; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const yi = P[i + 1], yj = P[j + 1]; if ((yi > y) === (yj > y)) continue; const a = (P[j] - P[i]) * (y - yi) / (yj - yi) + P[i]; if (a < lo) lo = a; if (a > hi) hi = a; } return [lo, hi]; };
  h.head = (a) => { let t = -Infinity; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const p = P[i], q = P[j]; if ((p > a) === (q > a)) continue; const y = (P[j + 1] - P[i + 1]) * (a - p) / (q - p) + P[i + 1]; if (y > t) t = y; } return t; };
  return h; }

const _q = new THREE.Quaternion(), _w = new THREE.Vector3(), _e = new THREE.Euler();
export class Bits {
  constructor(scene, mat) {
    const n = SLOTS * SLOT, g = this.geo = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.col = new Float32Array(n * 3); this.scene = scene; this.slots = new Array(SLOTS).fill(null);
    for (const [k, a] of [['position', this.pos], ['normal', this.nor], ['color', this.col]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1e3, -1e3, -1e3), new THREE.Vector3(1e3, 1e3, 1e3));
    const m = this.mesh = new THREE.Mesh(g, mat); m.name = 'smash'; m.userData.live = true; m.visible = false; m.receiveShadow = true; m.castShadow = true; m.raycast = () => {}; m.matrixAutoUpdate = false; scene.add(m); this.nudge = 0; g.setDrawRange(0, 0); }
  slot(h) { let i = this.slots.indexOf(h); if (i < 0) { i = this.slots.indexOf(null); if (i < 0) return -1; this.slots[i] = h; } return i; }
  // ---- putting triangles in: everything's said as along the wall, up, and through it
  begin(h) { this.h = h; this.k = this.slot(h) * SLOT; this.end = this.k + RIM * 3; this.k0 = this.k; }
  v(a, y, d, na, ny, nd, c) { const h = this.h, i = this.k++ * 3, P = this.pos, N = this.nor, C = this.col; P[i + 1] = y; N[i + 1] = ny; if (h.n) { P[i] = a; P[i + 2] = h.c + d; N[i] = na; N[i + 2] = nd; } else { P[i] = h.c + d; P[i + 2] = a; N[i] = nd; N[i + 2] = na; } C[i] = c[0]; C[i + 1] = c[1]; C[i + 2] = c[2]; }
  // a triangle, facing whichever way it's told to (toward)
  tri(p, q, r, t, c) { if (this.k + 3 > this.end) return; const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-9) return; x /= l; y /= l; z /= l; let flip = x * t[0] + y * t[1] + z * t[2] < 0; if (flip) { x = -x; y = -y; z = -z; }
    if (!this.h.n) flip = !flip;      // (said the other way about, it's a mirror image)
    this.v(p[0], p[1], p[2], x, y, z, c); if (flip) { this.v(r[0], r[1], r[2], x, y, z, c); this.v(q[0], q[1], q[2], x, y, z, c); } else { this.v(q[0], q[1], q[2], x, y, z, c); this.v(r[0], r[1], r[2], x, y, z, c); } }
  quad(p, q, r, s, t, c) { this.tri(p, q, r, t, c); this.tri(p, r, s, t, c); }
  // a lump: a box with its corners knocked about
  lump(a, y, d, ha, hy, hd, c, rough = 0.12, tilt = 0) { const X = [], cs = Math.cos(tilt), sn = Math.sin(tilt); for (let i = 0; i < 8; i++) { const u = (i & 1 ? 1 : -1) * ha * (1 - Math.random() * rough), v = (i & 2 ? 1 : -1) * hy * (1 - Math.random() * rough), w = (i & 4 ? 1 : -1) * hd * (1 - Math.random() * rough * 0.7); X.push([a + u * cs - v * sn, y + u * sn + v * cs, d + w]); }
    for (const [i, j, k, l] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) { const m = [0, 1, 2].map(q => (X[i][q] + X[j][q] + X[k][q] + X[l][q]) / 4 - [a, y, d][q]); this.quad(X[i], X[j], X[k], X[l], m, tint(c, R(0.93, 1.05))); } }
  // a snapped-off piece of wood, along (1: along the wall, 0: up), its end in splinters
  snapped(a, y, d, w, dp, len, up, c, dir) { const n = 4; for (let i = 0; i < n; i++) { const o = (i + 0.5) / n * 2 - 1, l = len * R(0.45, 1.1), u = o * w, tip = u + R(-0.3, 0.3) * w / n, cc = tint(c, R(0.88, 1.08)), hw = w / n; const at = (s, t, q) => (up ? [a + s, y + t * dir, d + q] : [a + t * dir, y + s, d + q]), A = at(u - hw, -0.04, -dp), B = at(u + hw, -0.04, -dp), C = at(u + hw, -0.04, dp), D = at(u - hw, -0.04, dp), k = l * 0.62, E = at(u - hw, k, -dp), F = at(u + hw, k, -dp), G = at(u + hw, k, dp), H = at(u - hw, k, dp), T = at(tip, l, R(-0.6, 0.6) * dp), S = (s, t, q) => (up ? [s, t * dir, q] : [t * dir, s, q]);
      this.quad(A, B, F, E, [0, 0, -1], cc); this.quad(D, C, G, H, [0, 0, 1], cc); this.quad(A, D, H, E, S(-1, 0, 0), cc); this.quad(B, C, G, F, S(1, 0, 0), cc); const e = tint(c, 1.18); this.tri(E, F, T, S(0, 0.4, -1), e); this.tri(H, G, T, S(0, 0.4, 1), e); this.tri(E, H, T, S(-1, 0.4, 0), e); this.tri(F, G, T, S(1, 0.4, 0), e); } }

  // ---------------------------------------------------------------- the edge
  // look: { faces: [the colour of the wall on each side], out: which side's out of doors (-1, 1, 0), skin: how thick the finish is on each }
  rim(h, kind, look) {
    this.begin(h); const P = h.P, n = P.length / 2, t = h.t / 2, L = [], ring = (d0, d1, c, back = 0) => L.push([d0, d1, c, back]);
    if (kind === 'brick') { const p = Math.min(0.014, t * 0.25); ring(-t, -t + p, look.out === -1 ? BRICKS[0] : PLASTER); ring(-t + p, t - p, tint(MORTAR, 0.62), 0.012); ring(t - p, t, look.out === 1 ? BRICKS[0] : PLASTER); }
    else if (kind === 'frame') { const p = Math.min(0.013, t * 0.25); ring(-t, -t + p, look.out === -1 ? WOOD[0] : PLASTER); ring(-t + p, t - p, look.out ? tint(WOOL[1], 0.72) : GAP, 0.045); ring(t - p, t, look.out === 1 ? WOOD[0] : PLASTER); }
    else ring(-t, t, DARKWOOD[0]);
    const mid = (i) => { const j = (i + n - 1) % n, k = (i + 1) % n, x = P[k * 2 + 1] - P[j * 2 + 1], y = P[j * 2] - P[k * 2], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };      // (straight out from the hole's middle)
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = mid(i), B = mid(j), a = P[i * 2], y = P[i * 2 + 1], b = P[j * 2], z = P[j * 2 + 1], to = [h.ca - (a + b) / 2, h.cy - (y + z) / 2, 0]; for (const [d0, d1, c, back] of L) { const cc = tint(c, R(0.9, 1.04)); this.quad([a + A[0] * back, y + A[1] * back, d0], [b + B[0] * back, z + B[1] * back, d0], [b + B[0] * back, z + B[1] * back, d1], [a + A[0] * back, y + A[1] * back, d1], to, cc); if (back) for (const [d, s] of [[d0, 1], [d1, -1]]) this.quad([a, y, d], [b, z, d], [b + B[0] * back, z + B[1] * back, d], [a + A[0] * back, y + A[1] * back, d], [0, 0, s], tint(PAPER, 0.8)); } }
    if (kind === 'brick') this.bricks(h, look); else if (kind === 'frame') this.timber(h, look); else this.boards(h);
    this.cracks(h, look); const end = this.end; this.pos.fill(0, this.k * 3, end * 3); this.up(this.k0, end - this.k0); h.rims = (this.k - this.k0) / 3; }
  bricks(h, look) { const t = h.t / 2, p = 0.02, leaves = t > 0.09 ? [[-t + p, -t + p + 0.102, look.out === -1], [t - p - 0.102, t - p, look.out === 1]] : [[-t + p * 0.8, t - p * 0.8, false]], C = 0.075;
    leaves.forEach(([d0, d1, face], q) => { const big = look.out && !face, rise = big ? C * 3 : C, long = big ? 0.22 : 0.108, set = big ? BLOCK : BRICKS; let row = 0;
      for (let y = h.y0; y < h.y1 + 0.02; y += rise, row++) { const [lo, hi] = h.at(clamp(y + rise / 2, h.y0 + 0.01, h.y1 - 0.02)); if (!(hi > lo)) continue; const tall = Math.min(rise, h.y1 - y + 0.05); for (const s of [-1, 1]) { const e = s < 0 ? lo : hi; if (Math.random() < 0.1) continue; const stick = (row + q) % 2 ? R(0.05, 0.1) : R(0.008, 0.035); this.lump(e - s * (stick - long), y + tall / 2, (d0 + d1) / 2, long, tall / 2 - 0.005, (d1 - d0) / 2, pick(set), 0.14, Math.random() < 0.12 ? R(-0.12, 0.12) : 0); } }
      // (along the top: a course of them hanging on, one or two about to come down)
      for (let a = h.a0 + R(0.05, 0.12); a < h.a1 - 0.08; a += big ? 0.45 : 0.225) { const y = h.head(a); if (y < h.y1 - 0.45) continue; const drop = R(0.0, 0.05); this.lump(a, y - drop + 0.033, (d0 + d1) / 2, big ? 0.2 : 0.105, big ? 0.07 : 0.032, (d1 - d0) / 2, pick(set), 0.13, Math.random() < 0.25 ? R(-0.3, 0.3) : R(-0.03, 0.03)); } });
  }
  timber(h, look) { const t = h.t / 2 - 0.016, dp = Math.max(0.02, t), at = Math.round(h.a / 0.4) * 0.4;
    for (let a = at - 0.8; a <= at + 0.8; a += 0.4) { if (a < h.a0 + 0.06 || a > h.a1 - 0.06) continue; const y = h.head(a); if (y > h.y0 + 1) this.snapped(a, y + 0.03, 0, 0.024, dp, R(0.1, 0.34), true, pick(WOOD), -1); this.snapped(a, h.y0 - 0.02, 0, 0.024, dp, R(0.05, 0.13), true, pick(WOOD), 1); }
    for (const y of [h.y0 + 0.55, h.y0 + 1.25]) { if (y > h.y1 - 0.3) continue; const [lo, hi] = h.at(y); this.snapped(lo - 0.02, y, 0, 0.022, dp, R(0.05, 0.13), false, pick(WOOD), 1); this.snapped(hi + 0.02, y, 0, 0.022, dp, R(0.05, 0.13), false, pick(WOOD), -1); }
    // (the wool hangs out of an outside wall in tufts)
    if (look.out) for (let i = 0; i < h.P.length; i += 2) { const a = h.P[i], y = h.P[i + 1]; if (y < h.y0 + 0.05 || Math.random() < 0.22) continue; const u = h.ca - a, v = h.cy - y, l = Math.hypot(u, v) || 1; for (let k = 0, m = 2 + Math.random() * 3 | 0; k < m; k++) { const q = R(-0.045, 0.022), long = R(0.022, 0.06), c = tint(pick(WOOL), R(0.72, 1)); this.lump(a + u / l * q + R(-0.03, 0.03), y + v / l * q + R(-0.07, 0.07), R(-0.45, 0.45) * t, long, R(0.008, 0.026), t * R(0.25, 0.7), c, 0.65, R(-1.5, 1.5)); } }
    // (plasterboard: torn corners hanging on by their paper, the wall's colour on one side and white on the other)
    for (let i = 0; i < h.P.length; i += 2) { if (Math.random() < 0.45) continue; const j = (i + 2) % h.P.length, a = h.P[i], y = h.P[i + 1], b = h.P[j], z = h.P[j + 1]; if (Math.max(y, z) < h.y0 + 0.08) continue; for (const s of [-1, 1]) { if (look.out === s || Math.random() < 0.4) continue; const w = (h.ca - (a + b) / 2), l = Math.hypot(w, h.cy - (y + z) / 2) || 1, k = R(0.05, 0.12), d = s * (h.t / 2 - 0.003), T = [(a + b) / 2 + w / l * k + R(-0.03, 0.03), (y + z) / 2 + (h.cy - (y + z) / 2) / l * k * 0.6 - R(0, 0.03), d + s * R(0.0, 0.06)]; this.tri([a, y, d], [b, z, d], T, [0, 0, s], look.faces[s < 0 ? 0 : 1] || PLASTER); this.tri([a, y, d - s * 0.004], [b, z, d - s * 0.004], [T[0], T[1], T[2] - s * 0.004], [0, 0, -s], PLASTER); } } }
  boards(h) { const t = h.t / 2; for (let a = Math.ceil(h.a0 / 0.12) * 0.12; a < h.a1; a += 0.12) { const y = h.head(a); if (y > h.y0 + 0.8) this.snapped(a, y + 0.02, 0, 0.055, Math.max(0.006, t * 0.7), R(0.03, 0.2), true, pick(DARKWOOD), -1); this.snapped(a, h.y0 - 0.02, 0, 0.055, Math.max(0.006, t * 0.7), R(0.03, 0.12), true, pick(DARKWOOD), 1); } }
  // cracks running off across the wall on both sides, thinner as they go
  cracks(h, look) { const n = h.P.length / 2; for (const s of [-1, 1]) for (let i = 0; i < n; i += 1 + (Math.random() * 3 | 0)) { let a = h.P[i * 2], y = h.P[i * 2 + 1]; if (y < h.y0 + 0.12) continue; let ux = a - h.ca, uy = (y - h.cy) * 0.8; const l = Math.hypot(ux, uy); ux /= l; uy /= l; let w = R(0.003, 0.0075); const d = s * (h.t / 2 + 0.0095), k = 2 + (Math.random() * 3 | 0), dark = tint(look.faces[s < 0 ? 0 : 1] || PLASTER, 0.32);
      for (let q = 0; q < k; q++) { const len = R(0.05, 0.13), tx = ux + R(-0.7, 0.7), ty = uy + R(-0.7, 0.7), m = Math.hypot(tx, ty) || 1, b = a + tx / m * len, z = y + ty / m * len, w1 = q === k - 1 ? 0 : w * R(0.5, 0.85); if (b < h.run.a0 + 0.02 || b > h.run.a1 - 0.02 || z > h.run.y1 - 0.05) break; const px = -ty / m, py = tx / m; this.quad([a - px * w, y - py * w, d], [a + px * w, y + py * w, d], [b + px * w1, z + py * w1, d], [b - px * w1, z - py * w1, d], [0, 0, s], dark); a = b; y = z; w = w1; } } }

  // ---------------------------------------------------------------- the lumps
  burst(h, kind, look, side, power) {
    const at = this.slot(h) * SLOT + RIM * 3, L = h.lumps = [], b = h.lump = { at, t: 0, live: true }, s = -side;      // (they go the way the fist was going)
    for (let i = 0; i < LUMPS; i++) { const u = Math.random(), flat = kind === 'frame' ? u < 0.62 : u < 0.3, wood = kind === 'shed' || (kind === 'frame' && u > 0.8); let hx, hy, hz, c, c2;
      if (wood) { hx = R(0.05, 0.16); hy = R(0.012, 0.024); hz = R(0.01, 0.02); c = c2 = pick(kind === 'shed' ? DARKWOOD : WOOD); } else if (flat) { hx = R(0.03, 0.12); hy = R(0.03, 0.1); hz = R(0.006, 0.01); c = PLASTER; c2 = look.faces[Math.random() < 0.5 ? 0 : 1] || PLASTER; } else if (kind === 'frame') { hx = R(0.03, 0.07); hy = R(0.025, 0.05); hz = R(0.02, 0.045); c = c2 = look.out ? pick(WOOL) : pick(WOOD); } else { const half = Math.random() < 0.7; hx = half ? R(0.03, 0.06) : 0.105; hy = 0.032; hz = R(0.035, 0.05); c = c2 = pick(look.out && Math.random() < 0.35 ? BLOCK : BRICKS); }
      const X = new Float32Array(24); for (let k = 0; k < 8; k++) { X[k * 3] = (k & 1 ? hx : -hx) * R(0.55, 1); X[k * 3 + 1] = (k & 2 ? hy : -hy) * R(0.6, 1); X[k * 3 + 2] = (k & 4 ? hz : -hz) * R(0.75, 1); }
      const y = h.y0 + Math.sqrt(Math.random()) * (h.y1 - h.y0 - 0.1), [lo, hi] = h.at(y), a = R(lo + 0.05, hi - 0.05) || h.a, f = R(1.2, 4.6) * (0.7 + power * 0.4) * (Math.random() < 0.14 ? -0.5 : 1), sp = (a - h.a) * R(0.8, 2.6);
      const o = { X, r: Math.min(hx, hy, hz), big: Math.max(hx, hy), c, c2, x: h.n ? a : h.c, y, z: h.n ? h.c : a, vx: h.n ? sp : s * f, vy: R(0.2, 2.6) * (0.6 + power * 0.4), vz: h.n ? s * f : sp, q: new THREE.Quaternion().setFromEuler(_e.set(R(0, 6), R(0, 6), R(0, 6))), wx: R(-9, 9), wy: R(-9, 9), wz: R(-9, 9), rest: false, hits: 0, flat: flat || wood }; L.push(o); }
    this.colours(h); this.pose(h); }
  colours(h) { let k = h.lump.at * 3; const C = this.col; for (const o of h.lumps) for (let f = 0; f < 6; f++) { const c = f === 1 ? o.c2 : o.c, s = 0.9 + ((f * 7) % 5) * 0.03; for (let i = 0; i < 6; i++) { C[k++] = c[0] * s; C[k++] = c[1] * s; C[k++] = c[2] * s; } } this.range('color', h.lump.at * 3, LUMPS * 108); }
  pose(h) { const P = this.pos, N = this.nor; let k = h.lump.at * 3; const v = this.tmp || (this.tmp = new Float32Array(24));
    for (const o of h.lumps) { const q = o.q, x = q.x, y = q.y, z = q.z, w = q.w, m0 = 1 - 2 * (y * y + z * z), m1 = 2 * (x * y - w * z), m2 = 2 * (x * z + w * y), m3 = 2 * (x * y + w * z), m4 = 1 - 2 * (x * x + z * z), m5 = 2 * (y * z - w * x), m6 = 2 * (x * z - w * y), m7 = 2 * (y * z + w * x), m8 = 1 - 2 * (x * x + y * y), X = o.X;
      for (let i = 0; i < 24; i += 3) { v[i] = X[i] * m0 + X[i + 1] * m1 + X[i + 2] * m2 + o.x; v[i + 1] = X[i] * m3 + X[i + 1] * m4 + X[i + 2] * m5 + o.y; v[i + 2] = X[i] * m6 + X[i + 1] * m7 + X[i + 2] * m8 + o.z; }
      for (let f = 0; f < 6; f++) { const a = FACE[f * 4] * 3, b = FACE[f * 4 + 1] * 3, c = FACE[f * 4 + 2] * 3, d = FACE[f * 4 + 3] * 3, ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], vx = v[d] - v[a], vy = v[d + 1] - v[a + 1], vz = v[d + 2] - v[a + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
        for (let j = 0; j < 6; j++) { const i = j === 0 || j === 3 ? a : j === 1 ? b : j === 5 ? d : c; P[k] = v[i]; P[k + 1] = v[i + 1]; P[k + 2] = v[i + 2]; N[k] = nx; N[k + 1] = ny; N[k + 2] = nz; k += 3; } } }
    this.range('position', h.lump.at * 3, LUMPS * 108); this.range('normal', h.lump.at * 3, LUMPS * 108); }
  range(name, from, n) { const a = this.geo.attributes[name]; a.addUpdateRange(from, n); a.needsUpdate = true; }
  up(v0, n) { for (const k of ['position', 'normal', 'color']) this.range(k, v0 * 3, n * 3); }
  show() { let top = 0; this.slots.forEach((h, i) => { if (h) top = (i + 1) * SLOT; }); this.geo.setDrawRange(0, top); this.mesh.visible = top > 0; if (!top) return; const s = this.geo.boundingSphere, B = new THREE.Box3(); for (const h of this.slots) if (h) for (const e of [-1, 1]) B.expandByPoint(_w.set(h.n ? h.a + e * 3 : h.c + e * 6, h.base + e * 2.6, h.n ? h.c + e * 6 : h.a + e * 3)); B.getBoundingSphere(s); this.geo.boundingBox.copy(B); }
  // (the sun's shadows of the house are kept from one picture to the next till something that casts one's moved: this has. quality.js)
  shade() { this.nudge = this.nudge ? 0 : 2e-4; this.mesh.matrix.makeTranslation(0, this.nudge, 0); this.mesh.matrixWorldNeedsUpdate = true; }
  update(dt, floor) { for (const h of this.slots) { const b = h && h.lump; if (!b || !b.live) continue; b.t += dt; let going = 0; const n = Math.max(1, Math.ceil(dt / 0.02)), s = dt / n;
      for (const o of h.lumps) { if (o.rest) continue; going++; for (let i = 0; i < n; i++) { const was = o.y; o.vy -= 9.8 * s; o.x += o.vx * s; o.y += o.vy * s; o.z += o.vz * s; _q.set(o.wx * s / 2, o.wy * s / 2, o.wz * s / 2, 0).multiply(o.q); o.q.set(o.q.x + _q.x, o.q.y + _q.y, o.q.z + _q.z, o.q.w + _q.w).normalize();
          const f = floor(o.x, o.z), lie = o.flat ? o.r + 0.004 : o.r; if (o.y < f + lie + 0.012 && o.vy < 0) { if (f - (was - lie) > 0.25) { o.x -= o.vx * s * 2; o.z -= o.vz * s * 2; o.vx *= -0.3; o.vz *= -0.3; continue; }      // (the side of a step: back off it)
            o.y = f + lie; o.hits++; const k = 0.3; if (o.vy < -1.2 && o.hits < 4) { o.vy *= -k; o.vx *= 0.55; o.vz *= 0.55; o.wx *= 0.5; o.wy *= 0.5; o.wz *= 0.5; } else { o.rest = true;
              // (flat on whichever side it's nearest to lying on)
              _w.set(0, 1, 0).applyQuaternion(_q.copy(o.q).invert()); const ax = Math.abs(_w.x), ay = Math.abs(_w.y), az = Math.abs(_w.z), e = o.flat ? [0, 0, Math.sign(_w.z) || 1] : ax > ay && ax > az ? [Math.sign(_w.x), 0, 0] : ay > az ? [0, Math.sign(_w.y), 0] : [0, 0, Math.sign(_w.z)]; const now = new THREE.Vector3(...e).applyQuaternion(o.q); o.q.premultiply(_q.setFromUnitVectors(now, _w.set(0, 1, 0))); let lo = 0; for (let j = 0; j < 8; j++) { _w.set(o.X[j * 3], o.X[j * 3 + 1], o.X[j * 3 + 2]).applyQuaternion(o.q); lo = Math.min(lo, _w.y); } o.y = f + 0.002 - lo; break; } } } }
      this.pose(h); if (!going) { b.live = false; this.shade(); } } }
  get busy() { return this.slots.some(h => h && h.lump && h.lump.live); }
  clear(h) { const i = this.slots.indexOf(h); if (i < 0) return; this.slots[i] = null; this.pos.fill(0, i * SLOT * 3, (i + 1) * SLOT * 3); this.range('position', i * SLOT * 3, SLOT * 3); h.lumps = null; h.lump = null; this.show(); this.shade(); }
  dispose() { this.scene.remove(this.mesh); this.geo.dispose(); }
}
const FACE = [4, 5, 7, 6, 1, 0, 2, 3, 5, 1, 3, 7, 0, 4, 6, 2, 6, 7, 3, 2, 0, 1, 5, 4];      // (a box's six sides, each the right way round; the second's the painted one)

// ---------------------------------------------------------------- dust: soft puffs that always face you, all in one go, and nothing at all once it's settled
const PUFFS = 30;
export class Dust {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = R(0, 6.3), r = R(0, 26), s = R(16, 34), x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, 'rgba(255,255,255,0.26)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
    const d = g.getImageData(0, 0, 128, 128); for (let i = 0; i < d.data.length; i += 4) d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; g.putImageData(d, 0, 0); this.tex = new THREE.CanvasTexture(c); this.tex.premultiplyAlpha = false;
    const G = this.geo = new THREE.BufferGeometry(), uv = new Float32Array(PUFFS * 8), ix = []; for (let i = 0; i < PUFFS; i++) { uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } this.pos = new Float32Array(PUFFS * 12); this.col = new Float32Array(PUFFS * 16); G.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setAttribute('color', new THREE.BufferAttribute(this.col, 4)); G.setIndex(ix); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, vertexColors: true, transparent: true, depthWrite: false }); const m = this.mesh = new THREE.Mesh(G, this.mat); m.name = 'smash dust'; m.userData.live = true; m.frustumCulled = false; m.visible = false; m.renderOrder = 6; m.raycast = () => {}; scene.add(m); this.scene = scene; this.L = []; for (let i = 0; i < PUFFS; i++) this.L.push({ t: 9, life: 1 }); this.k = 0; }
  puff(x, y, z, vx, vy, vz, size, life, hue, a = 0.5) { const p = this.L[this.k++ % PUFFS]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s = size; p.life = life; p.t = 0; p.a = a; p.c = hue; p.r = R(0, 6.3); p.w = R(-0.5, 0.5); this.mesh.visible = true; this.on = true; }
  update(dt, eye, right, up) { if (!this.on) return; let any = false; const P = this.pos, C = this.col; for (let i = 0; i < PUFFS; i++) { const p = this.L[i], o = i * 12; if (p.t >= p.life) { P.fill(0, o, o + 12); continue; } p.t += dt; any = true; const k = p.t / p.life, d = Math.exp(-3.2 * dt); p.vx *= d; p.vy = p.vy * d + 0.05 * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.w * dt; const s = p.s * (0.45 + 1.1 * Math.sqrt(k)), c = Math.cos(p.r) * s, n = Math.sin(p.r) * s, off = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z), a = p.a * Math.min(1, 0.45 + p.t * 14) * (1 - k) ** 1.4 * clamp((off - 0.25) / 0.9, 0, 1);      // (thin right in front of your face)
      for (let j = 0; j < 4; j++) { const u = (j === 0 || j === 3 ? -1 : 1), v = j < 2 ? -1 : 1, A = u * c - v * n, B = u * n + v * c; P[o + j * 3] = p.x + right.x * A + up.x * B; P[o + j * 3 + 1] = p.y + right.y * A + up.y * B; P[o + j * 3 + 2] = p.z + right.z * A + up.z * B; const q = i * 16 + j * 4; C[q] = p.c[0]; C[q + 1] = p.c[1]; C[q + 2] = p.c[2]; C[q + 3] = a; } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true; if (!any) { this.on = false; this.mesh.visible = false; } }
  clear() { for (const p of this.L) p.t = 9; this.on = false; this.mesh.visible = false; }
  dispose() { this.scene.remove(this.mesh); this.geo.dispose(); this.mat.dispose(); this.tex.dispose(); }
}
export const COL = { lin, tint, PLASTER, BRICKS, WOOD, DARKWOOD };
