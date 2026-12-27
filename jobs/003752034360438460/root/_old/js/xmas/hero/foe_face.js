// WHERE A CUT FACE IS (foe_mesh.js): the outline of what a cut goes through, worked out from the shape itself the moment it's cut, on a small square of a picture. A cut's plane goes on for ever, so without this what's inside is drawn over the front of the
// lower half when you look down on it. One square for each cut (both halves of it share one), the oldest given up when they run out: then it's only drawn a bit further back.
//   M = new Faces(shape)      M.tex: SIDE by SIDE squares, each TILE dots across      M.make(kind, part, nx, ny, nz, w) -> { x, y, k (from the face's own two directions to 0 to 1 across the square), n (which square), id }
import * as THREE from 'three';
export const SIDE = 8, TILE = 64, WAY = [0.31, 0.72, 0.62];
const SUB = 2, IN = TILE - 2, ROWS = IN * SUB, DEEP = 96, MOST = 6000;
const seg = new Float32Array(MOST * 4), xs = new Float32Array(ROWS * DEEP), dir = new Int8Array(ROWS * DEEP), cnt = new Uint8Array(ROWS), cover = new Float32Array(IN * IN);
export class Faces {
  constructor(shape) { this.shape = shape; this.D = new Uint8Array(SIDE * TILE * SIDE * TILE); const t = this.tex = new THREE.DataTexture(this.D, SIDE * TILE, SIDE * TILE, THREE.RedFormat, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; this.next = 0; this.id = 0; this.last = { kind: null, part: -1, nx: 0, ny: 0, nz: 0, w: 0, x: 0, y: 0, k: 0, n: 0, id: 0, bad: 0 }; }
  make(kind, part, nx, ny, nz, w) {
    if (nx * WAY[0] + ny * WAY[1] + nz * WAY[2] < 0) { nx = -nx; ny = -ny; nz = -nz; w = -w; } const L = this.last; if (L.kind === kind && L.part === part && Math.abs(L.nx - nx) + Math.abs(L.ny - ny) + Math.abs(L.nz - nz) + Math.abs(L.w - w) < 1e-6) return L;      // (its other half)
    L.kind = kind; L.part = part; L.nx = nx; L.ny = ny; L.nz = nz; L.w = w; L.id = ++this.id; L.n = this.next; L.k = 0; L.bad = 0; this.next = (this.next + 1) % (SIDE * SIDE);
    // the face's own two directions (the same sum as in foe_mesh.js)
    let ux, uy, uz; if (Math.abs(ny) < 0.9) { ux = -nz; uy = 0; uz = nx; } else { ux = 0; uy = nz; uz = -ny; } const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul; const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    // every edge it goes through, all the same way round
    const G = this.shape.geo, P = G.attributes.position.array, I = G.index.array, g = this.shape.at(kind, part, 0); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let t = g.start; t < g.start + g.count && n < MOST; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, da = nx * P[a] + ny * P[a + 1] + nz * P[a + 2] + w, db = nx * P[b] + ny * P[b + 1] + nz * P[b + 2] + w, dc = nx * P[c] + ny * P[c + 1] + nz * P[c + 2] + w, A = da >= 0, B = db >= 0, C = dc >= 0; if (A === B && B === C) continue; const o = n * 4;
      for (let e = 0; e < 3; e++) { const p = e === 0 ? a : e === 1 ? b : c, q = e === 0 ? b : e === 1 ? c : a, dp = e === 0 ? da : e === 1 ? db : dc, dq = e === 0 ? db : e === 1 ? dc : da, down = dp >= 0; if (down === (dq >= 0)) continue;
        // (worked from the same end whichever side of the edge it's on, so two that meet, meet exactly)
        const f = p < q, s = f ? dp / (dp - dq) : dq / (dq - dp), i = f ? p : q, j = f ? q : p, X = P[i] + (P[j] - P[i]) * s, Y = P[i + 1] + (P[j + 1] - P[i + 1]) * s, Z = P[i + 2] + (P[j + 2] - P[i + 2]) * s, U = ux * X + uy * Y + uz * Z, Q = vx * X + vy * Y + vz * Z, h = o + (down ? 0 : 2); seg[h] = U; seg[h + 1] = Q; if (U < x0) x0 = U; if (U > x1) x1 = U; if (Q < y0) y0 = Q; if (Q > y1) y1 = Q; } n++; }
    cover.fill(0); if (n) { const size = Math.max(x1 - x0, y1 - y0, 0.01) * 1.02; L.x = (x0 + x1) / 2 - size / 2; L.y = (y0 + y1) / 2 - size / 2; L.k = 1 / size; const k = L.k * IN; cnt.fill(0);
      for (let i = 0; i < n; i++) { const o = i * 4, ay = (seg[o + 1] - L.y) * k * SUB - 0.5, by = (seg[o + 3] - L.y) * k * SUB - 0.5, up = by > ay, lo = up ? ay : by, hi = up ? by : ay; if (hi === lo) continue; const ax = (seg[o] - L.x) * k, bx = (seg[o + 2] - L.x) * k; for (let r = Math.max(0, Math.ceil(lo)); r < hi && r < ROWS; r++) { const m = cnt[r]; if (m >= DEEP) continue; const x = ax + (bx - ax) * (r - ay) / (by - ay); let q = r * DEEP + m; while (q > r * DEEP && xs[q - 1] > x) { xs[q] = xs[q - 1]; dir[q] = dir[q - 1]; q--; } xs[q] = x; dir[q] = up ? 1 : -1; cnt[r] = m + 1; } }
      // along each row: in, till it's come out of everything it went into
      for (let r = 0; r < ROWS; r++) { const m = cnt[r], o = r * DEEP; let turn = 0; for (let i = 0; i < m; i++) turn += dir[o + i]; if (turn) { L.bad++; if (L.bad > ROWS / 2) break; } const row = (r / SUB | 0) * IN; let w2 = 0; for (let i = 0; i < m - 1; i++) { w2 += dir[o + i]; if (!w2) continue; let a = xs[o + i], b = xs[o + i + 1]; a = Math.max(0, a); b = Math.min(IN, b); for (let x = a | 0; x < b; x++) cover[row + x] += (Math.min(b, x + 1) - Math.max(a, x)) / SUB; } } }
    const W = SIDE * TILE, at = (L.n / SIDE | 0) * TILE * W + (L.n % SIDE) * TILE, D = this.D; for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) D[at + y * W + x] = x && y && x <= IN && y <= IN ? Math.min(255, cover[(y - 1) * IN + x - 1] * 255 + 0.5) : 0; this.tex.needsUpdate = true; return L; }
  dispose() { this.tex.dispose(); }
}
