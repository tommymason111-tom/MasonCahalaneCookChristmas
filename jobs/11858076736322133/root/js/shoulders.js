// NATURAL SHOULDERS. The family were scanned with their arms straight out, and skin turned round the shoulder joint from there
// keeps its distance from it: the arm coming down swept the raised shoulder round into a ball (a leg-of-mutton sleeve), up to
// 14 times stretched, pushed the arms out from the ribs and made everyone look stocky. What a shoulder should do instead is
// worked out once, off the device (tools/shoulders.py): the body round each shoulder bent as a soft solid, the skin firm and
// the armpit soft, with the arm hanging, swinging, holding, reaching and raised; then the weights on the rig's own shoulder
// bones, and the resting shape, that make plain skinning give those shapes. They're kept on a small grid round each shoulder
// (js/xmas/shoulders/<id>.js), read once while a person is skinned, and the skin is kept with the change in it: nothing extra
// is done, stored or drawn after that. The grid is in the scan's own space, so it doesn't mind the model's points changing.
import * as THREE from 'three';
import { rigSpec } from './rig.js';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bytes = async (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); };
const NB = 6;      // (the bones: the chest, the collarbone, the shoulder's ring of three, the arm)

class Field {
  constructor(d, k, b) {
    this.k = k; this.a = d.a; this.ax = d.ax; this.sg = d.a[0] < 0 ? -1 : 1; this.lo = d.lo; this.cell = d.cell; this.dim = d.dim; this.P = d.press; this.hold = d.hold;
    // (the numbers as tools/shoulders.py packs them: each its change from the one before, all of a kind together)
    const n = d.n, nx = d.dim[0] + 1, ny = d.dim[1] + 1, nz = d.dim[2] + 1; this.ny = ny; this.nz = nz; let o = 0;
    const two = (out, at, st) => { let v = 0; for (let i = 0; i < n; i++) { v = (v + b[o + i] + b[o + n + i] * 256) & 65535; out[at + i * st] = v; } o += n * 2; }, one = (out, at, st) => { let v = 0; for (let i = 0; i < n; i++) { v = (v + b[o + i]) & 255; out[at + i * st] = v; } o += n; };
    const ix = new Uint16Array(n); two(ix, 0, 1); this.q = new Int16Array(n * 3); for (let c = 0; c < 3; c++) two(this.q, c, 3); this.w = new Uint8Array(n * (NB - 1)); for (let c = 0; c < NB - 1; c++) one(this.w, c, NB - 1); this.g = new Uint8Array(n); one(this.g, 0, 1);
    this.at = new Int16Array(nx * ny * nz).fill(-1); for (let i = 0; i < n; i++) this.at[ix[i]] = i;
    // (the poses the light is made right for: each one's bones, 3 x 4)
    this.B = d.bones; this.al = d.share;
    this.W = new Float64Array(NB); this.d = new Float64Array(3); this.m = 0;
  }
  // the side of the body under the arm, pulled out with it in the scan: how far in it goes at (x, y) with the arm lying against it
  press(x, y) {
    const P = this.P, h = 1.68 * this.k, dy = y - this.a[1], hx = x * this.sg; if (dy < -0.24 * h || dy > 0.02 * h) return 0;
    const u = Math.min(P.w.length - 1, Math.max(0, (dy - P.y0) / P.dy)), i = Math.min(P.w.length - 2, Math.floor(u)), w = P.w[i] + (P.w[i + 1] - P.w[i]) * (u - i), x0 = 0.5 * w; if (hx <= x0) return 0;
    const c = Math.min(1, (P.lim - x0) / (w - x0)), s = sstep(-0.24 * h, -0.13 * h, dy) * (1 - sstep(-0.03 * h, 0.02 * h, dy)), e = hx - x0;
    return -this.sg * (1 - c) * s * (e < 0.02 * h ? e * e / (0.04 * h) : e - 0.01 * h);
  }
  // at a point: this.W its weights, this.d how far its resting place moves, this.m how much of it is the shoulder's (0: left as it was)
  look(x, y, z) {
    const W = this.W, d = this.d, k = this.k, a = this.a, H = this.hold; W.fill(0); d.fill(0); this.m = 0; if (x * this.sg < 0.015 * k) return false;
    const fx = (x - this.lo[0]) / this.cell, fy = (y - this.lo[1]) / this.cell, fz = (z - this.lo[2]) / this.cell, i = Math.floor(fx), j = Math.floor(fy), l = Math.floor(fz);
    const u = fx - i, v = fy - j, t = fz - l; let tot = 0, g = 0;
    for (let c = 0; c < 8; c++) { const ci = c & 1, cj = (c >> 1) & 1, cl = c >> 2, wt = (ci ? u : 1 - u) * (cj ? v : 1 - v) * (cl ? t : 1 - t); if (wt < 1e-6) continue;
      const I = i + ci, J = j + cj, K = l + cl, n = I < 0 || J < 0 || K < 0 || I > this.dim[0] || J > this.dim[1] || K > this.dim[2] ? -1 : this.at[(I * this.ny + J) * this.nz + K];
      if (n >= 0) { let s = 0; for (let b = 1; b < NB; b++) { const w = this.w[n * (NB - 1) + b - 1] / 255; W[b] += wt * w; s += w; } W[0] += wt * (1 - s); g += wt * this.g[n] / 255; for (let e = 0; e < 3; e++) d[e] += wt * this.q[n * 3 + e] * 1e-4; tot += wt; continue; }
      // (beyond the grid's own corners the chest and the arm are held as they were)
      const X = this.lo[0] + (i + ci) * this.cell, Y = this.lo[1] + (j + cj) * this.cell, Z = this.lo[2] + (l + cl) * this.cell, al = (X - a[0]) * this.ax[0] + (Y - a[1]) * this.ax[1] + (Z - a[2]) * this.ax[2], dy = Y - a[1];
      if (al > H.arm * k && dy > -0.12 * k) { W[NB - 1] += wt; tot += wt; }
      else if (X * this.sg < Math.abs(a[0]) - H.neck * k || dy < -H.side * k) { W[0] += wt; d[0] += wt * this.press(X, Y); tot += wt; } }
    if (tot < 0.05) return false;
    for (let b = 0; b < NB; b++) W[b] /= tot; d[0] /= tot; d[1] /= tot; d[2] /= tot; this.m = Math.min(1, 1.6 * g / tot); return true;
  }
  // where a point goes in pose p
  posed(p, x, y, z, out) {
    if (!this.look(x, y, z)) return false; const B = this.B[p], X = x + this.d[0], Y = y + this.d[1], Z = z + this.d[2]; out[0] = out[1] = out[2] = 0;
    for (let b = 0; b < NB; b++) { const w = this.W[b]; if (w) for (let r = 0; r < 3; r++) { const o = b * 12 + r * 4; out[r] += w * (B[o] * X + B[o + 1] * Y + B[o + 2] * Z + B[o + 3]); } } return true;
  }
}

// THE TOP LEVELLED (some people only): the scan's own steps and ridges there (a seam stood up, a hard edge left under the hair),
// each spot raised or lowered to lie on the smooth shape through them. A small map, looking down on the shoulder
class Top {
  constructor(t, sg) { this.sg = sg; Object.assign(this, t); const u8 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
    this.H = new Int8Array(u8(t.h)); this.S = new Int16Array(u8(t.s)); const n = this.H.length, z = this.nz, A = this.A = new Float32Array(n);      // (H: how high the scan is there, S: how high the smooth shape is, A: whether there's anything to level)
    for (let i = 0; i < n; i++) { let m = 0; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) { const k = i + p * z + q; if (k >= 0 && k < n) m = Math.max(m, Math.abs(this.S[k] * 5e-5 - this.H[k] * 1e-3)); } A[i] = sstep(0.0006, 0.0018, m); }
    this.w = this.up = this.on = 0; }
  // how much a point is on the top (this.w), how far it goes up (this.up), and the smooth shape's slope there (this.gx, this.gz)
  look(x, y, z) {
    const fx = (x * this.sg - this.x0) / this.c, fz = (z - this.z0) / this.c; this.w = this.up = this.on = 0; if (fx < 0 || fz < 0 || fx > this.nx - 1.001 || fz > this.nz - 1.001) return false;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, o = i * this.nz + j, n = this.nz, S = this.S, bl = (A) => A[o] * (1 - u) * (1 - v) + A[o + n] * u * (1 - v) + A[o + 1] * (1 - u) * v + A[o + n + 1] * u * v;
    const h = this.y0 + bl(this.H) * 1e-3, s = this.y0 + bl(S) * 5e-5, w = 1 - sstep(this.near, this.far, h - y), on = bl(this.A); if (w <= 0) return false; const at = 1 - sstep(0.6 * this.near, 1.4 * this.near, h - y);
    // (the top itself lies on the smooth shape; what's under it goes along)
    this.w = w; this.on = on; this.up = on * (at * Math.max(-0.014, Math.min(0.014, s - y)) + (1 - at) * w * (s - h)); this.gx = this.sg * ((S[o + n] - S[o]) * (1 - v) + (S[o + n + 1] - S[o + 1]) * v) * 5e-5 / this.c; this.gz = ((S[o + 1] - S[o]) * (1 - u) + (S[o + n + 1] - S[o + n]) * u) * 5e-5 / this.c; return true;
  }
}
// a scan's few big flat triangles over the shoulder cut finer (any side longer than L with both ends on the top), so they can
// curve: new points only ever go on the end, so nothing that knows a point by its number is upset
function finer(geo, sk, ok, L) {
  // (each list as it was, and what's added to it)
  const more = (a, n, norm) => ({ a, n, norm, x: [], get(i) { return i < a.length ? a[i] : this.x[i - a.length]; }, all() { const o = new a.constructor(a.length + this.x.length); o.set(a); o.set(this.x, a.length); return o; } });
  const at = Object.entries(geo.attributes).map(([name, a]) => ({ name, ...more(a.array, a.itemSize, a.normalized) })), P = at.find(a => a.name === 'position'), SI = more(sk.skinIndex, 4), SW = more(sk.skinWeight, 4), n0 = P.a.length / 3; let I = geo.index.array, n = n0;
  const top = (v) => ok(P.get(v * 3), P.get(v * 3 + 1), P.get(v * 3 + 2), v, SI, SW);
  for (let round = 0; round < 3; round++) {
    const mid = new Map(), out = new Array(I.length), add = []; let any = false;
    const half = (a, b) => { let d = 0; for (let e = 0; e < 3; e++) d += (P.get(a * 3 + e) - P.get(b * 3 + e)) ** 2; if (d <= L * L) return -1; const k = a < b ? a * 1e6 + b : b * 1e6 + a, h = mid.get(k); if (h !== undefined) return h; let m = -1;
      if (top(a) && top(b)) { m = n++; for (const A of at) for (let e = 0; e < A.n; e++) A.x.push((A.get(a * A.n + e) + A.get(b * A.n + e)) / 2);
        const w = new Map(); for (const q of [a, b]) for (let j = 0; j < 4; j++) { const g = SW.get(q * 4 + j), i = SI.get(q * 4 + j); if (g > 0) w.set(i, (w.get(i) || 0) + g / 2); }
        const t = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), s = t.reduce((x, y) => x + y[1], 0) || 1; for (let j = 0; j < 4; j++) { SI.x.push(t[j] ? t[j][0] : 0); SW.x.push(t[j] ? t[j][1] / s : 0); } }
      mid.set(k, m); return m; };
    for (let f = 0; f < I.length; f += 3) { const a = I[f], b = I[f + 1], c = I[f + 2], x = half(a, b), y = half(b, c), z = half(c, a), hits = (x >= 0) + (y >= 0) + (z >= 0), put = (p, q, r) => { out[f] = p; out[f + 1] = q; out[f + 2] = r; }; if (!hits) { put(a, b, c); continue; } any = true;
      if (hits === 3) { put(x, y, z); add.push(a, x, z, x, b, y, z, y, c); } else if (hits === 1) { if (x >= 0) { put(a, x, c); add.push(x, b, c); } else if (y >= 0) { put(b, y, a); add.push(y, c, a); } else { put(c, z, b); add.push(z, a, b); } }
      else if (x < 0) { put(y, c, z); add.push(a, b, y, a, y, z); } else if (y < 0) { put(a, x, z); add.push(x, b, c, x, c, z); } else { put(x, b, y); add.push(a, x, y, a, y, c); } }
    I = add.length ? out.concat(add) : out; if (!any) break; }
  if (n === n0) return sk;
  for (const A of at) geo.setAttribute(A.name, new THREE.BufferAttribute(A.all(), A.n, A.norm)); geo.setIndex(Array.from(I)); return { ...sk, skinIndex: SI.all(), skinWeight: SW.all() };
}

// ROOM FOR THE HANDS: hanging from where the shoulders really are, straight-down arms would put the hands inside wide hips or a
// full skirt. How far out each forearm hangs (character.js setIdlePose, gait.js), so the hand rests just off the body instead
function handRoom(r, geo, sk, spec) {
  const P = geo.attributes.position, n = P.count, k = spec.kH, SI = sk.skinIndex, SW = sk.skinWeight, D = r.defs, B0 = D.length, ex = r.extraBones || [], out = {};
  const armB = new Set(); D.forEach((d, i) => { if (/Arm/.test(d.name)) armB.add(i); }); ex.forEach((e, i) => { if (/Arm/.test(e.name || '')) armB.add(B0 + i); }); spec.names.forEach((nm, i) => { if (/Arm|shoulder|clavicle|forearm|wrist|elbow/i.test(nm)) armB.add(i); });
  for (const s of ['L', 'R']) {
    const u = D.find(d => d.name === 'uArm' + s), l = D.find(d => d.name === 'lArm' + s), sg = u.a.x < 0 ? -1 : 1, LU = u.a.distanceTo(u.b), LL = l.a.distanceTo(l.b), hand = LL * 0.8, y1 = u.a.y - LU * 0.99 - LL * 0.62, y0 = y1 - LL * 0.36, z = u.a.z + 0.02 * LU + 0.16 * LL, bins = new Float32Array(8);
    for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < y0 || y > y1 || Math.abs(P.getZ(i) - z) > 0.06 * k) continue; const x = P.getX(i) * sg; if (x <= 0) continue; let a = 0; for (let j = 0; j < 4; j++) if (armB.has(SI[i * 4 + j])) a += SW[i * 4 + j]; if (a > 0.3) continue;
      const b = Math.min(7, Math.floor((y - y0) / (y1 - y0) * 8)); if (x > bins[b]) bins[b] = x; }
    const w = bins.reduce((x, y) => x + y, 0) / 8, need = w + 0.024 * k - (Math.abs(u.a.x) + 0.1 * LU + 0.05 * hand);
    out[s] = +Math.max(0, Math.min(0.3, need / hand)).toFixed(4); }
  return out;
}

// D: a person's own grids. Changes geo's points and the light on them, returns their weights (pace: a breather between the steps)
export async function naturalShoulders(r, geo, sk, D, pace) {
  const spec = rigSpec(r); if (!spec || !D || !D.L) return sk;
  // (made for other marks: the joints have moved in family.js since. Run tools/shoulders.py again)
  for (const s of ['L', 'R']) { const d = r.defs.find(e => e.name === 'uArm' + s); if (Math.hypot(d.a.x - D[s].a[0], d.a.y - D[s].a[1], d.a.z - D[s].a[2]) > 0.002) { console.warn('shoulders: ' + (r.name || '') + ' made for other joints'); return sk; } }
  const headB = new Uint8Array(spec.names.length); spec.names.forEach((nm, b) => { if (/^(head|neck|jaw|cheek)/.test(nm)) headB[b] = 1; });
  const tops = {}; for (const s of ['L', 'R']) if (D[s].top) tops[s] = new Top(D[s].top, D[s].a[0] < 0 ? -1 : 1);
  if (D.split && tops.L && geo.index) sk = finer(geo, sk, (x, y, z, v, SI, SW) => { let h = 0; for (let j = 0; j < 4; j++) if (headB[SI.get(v * 4 + j)]) h += SW.get(v * 4 + j); const t = x > 0 ? tops.L : tops.R; return h < 0.15 && t.look(x, y, z) && t.w > 0.3 && t.on > 0.3; }, D.split);
  const P0 = geo.attributes.position, N0 = geo.attributes.normal, n = P0.count, P = new Float32Array(n * 3), N = N0 ? new Float32Array(n * 3) : null, SI = sk.skinIndex.slice(), SW = sk.skinWeight.slice(), ix = (nm) => spec.names.indexOf(nm), acc = new Map(), k = spec.kH;
  for (let i = 0; i < n; i++) { P[i * 3] = P0.getX(i); P[i * 3 + 1] = P0.getY(i); P[i * 3 + 2] = P0.getZ(i); if (N) { N[i * 3] = N0.getX(i); N[i * 3 + 1] = N0.getY(i); N[i * 3 + 2] = N0.getZ(i); } }
  const c0 = new Float64Array(3), c1 = new Float64Array(3), c2 = new Float64Array(3), W = new Float64Array(NB);
  for (const s of ['L', 'R']) {
    if (pace) await pace(); const T = tops[s], F = new Field(D[s], k, await bytes(D[s].d)), ring = ['chest', 'clavicle' + s, 'shoulder' + s + 1, 'shoulder' + s + 2, 'shoulder' + s + 3, 'uArmRoll' + s].map(ix), arm = ['uArmRoll' + s, 'uArmTwist' + s + 1, 'uArmTwist' + s + 2, 'uArm' + s].map(ix); if (ring.concat(arm).some(b => b < 0)) return sk;
    const uD = r.defs.find(e => e.name === 'uArm' + s), L = uD.a.distanceTo(uD.b);
    for (let i = 0; i < n; i++) {
      const o = i * 4, q = i * 3, x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i); if (!F.look(x, y, z)) continue;
      // (hair and the head stay with the head)
      let hd = 0; for (let j = 0; j < 4; j++) if (headB[SI[o + j]]) hd += SW[o + j]; const keep = 1 - sstep(0, 0.16, hd), g = F.m * keep; if (keep < 1e-3) continue;
      const up = T && T.look(x, y, z) ? T.up * keep : 0, dx = F.d[0] * keep, dy = F.d[1] * keep + up, dz = F.d[2] * keep; if (g < 0.003 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 1e-5) continue; W.set(F.W);
      P[q] = x + dx; P[q + 1] = y + dy; P[q + 2] = z + dz;
      if (g >= 0.003) {
        acc.clear(); const add = (b, w) => { if (w > 1e-5) acc.set(b, (acc.get(b) || 0) + w); };
        for (let j = 0; j < 4; j++) add(SI[o + j], SW[o + j] * (1 - g)); for (let b = 0; b < NB - 1; b++) add(ring[b], g * W[b]);
        // (the arm's share down its twist bones, as rig.js has it)
        const f0 = Math.min(1, Math.max(0, ((x - F.a[0]) * F.ax[0] + (y - F.a[1]) * F.ax[1] + (z - F.a[2]) * F.ax[2]) / L)), u = Math.max(0, (f0 - 0.4) / 0.6) * 3, a = Math.min(2, Math.floor(u)); add(arm[a], g * W[NB - 1] * (1 - u + a)); add(arm[a + 1], g * W[NB - 1] * (u - a));
        const top = [...acc].sort((e, f) => f[1] - e[1]).slice(0, 4); let t = 0; for (const e of top) t += e[1]; for (let j = 0; j < 4; j++) { SI[o + j] = top[j] ? top[j][0] : 0; SW[o + j] = top[j] ? top[j][1] / t : 0; } }
      // THE LIGHT: which way the skin faces in the poses it's mostly seen in, taken back through the same weights
      if (!N) continue; let nx = N[q], ny = N[q + 1], nz = N[q + 2]; const e = 0.004;
      if (T && T.w > 0 && ny > -0.2) { const w = T.w * T.on * keep * sstep(-0.2, 0.3, ny), l = Math.hypot(T.gx, 1, T.gz); nx += w * (-T.gx / l - nx); ny += w * (1 / l - ny); nz += w * (-T.gz / l - nz); const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m; }
      let tx = Math.abs(nx) < 0.8 ? 0 : -nz, ty = Math.abs(nx) < 0.8 ? nz : 0, tz = Math.abs(nx) < 0.8 ? -ny : nx; { const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; }
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx; let rx = 0, ry = 0, rz = 0, ok = true, sure = 0;
      for (let p = 0; p < F.B.length && ok; p++) { ok = F.posed(p, x, y, z, c0) && F.posed(p, x + tx * e, y + ty * e, z + tz * e, c1) && F.posed(p, x + bx * e, y + by * e, z + bz * e, c2); if (!ok) break;
        const ux = c1[0] - c0[0], uy = c1[1] - c0[1], uz = c1[2] - c0[2], vx = c2[0] - c0[0], vy = c2[1] - c0[1], vz = c2[2] - c0[2]; let ax = uy * vz - uz * vy, ay = uz * vx - ux * vz, az = ux * vy - uy * vx; const A = Math.hypot(ax, ay, az), big = sstep(0.25, 0.7, A / (e * e)) * F.al[p], l = big / (A || 1); sure += big; ax *= l; ay *= l; az *= l;
        const B = F.B[p]; for (let b = 0; b < NB; b++) { const w = W[b]; if (!w) continue; const m = b * 12; rx += w * (B[m] * ax + B[m + 4] * ay + B[m + 8] * az); ry += w * (B[m + 1] * ax + B[m + 5] * ay + B[m + 9] * az); rz += w * (B[m + 2] * ax + B[m + 6] * ay + B[m + 10] * az); } }
      // (skin folded away in the armpit, or turned further than skin really turns, keeps more of the light it had)
      const l = Math.hypot(rx, ry, rz); let t = 0; if (ok && l > 1e-3) { rx /= l; ry /= l; rz /= l; t = keep * Math.min(1, sure) * sstep(0.1, 0.7, rx * nx + ry * ny + rz * nz); }
      const mx = nx * (1 - t) + t * rx, my = ny * (1 - t) + t * ry, mz = nz * (1 - t) + t * rz, l2 = Math.hypot(mx, my, mz) || 1; N[q] = mx / l2; N[q + 1] = my / l2; N[q + 2] = mz / l2;
    }
  }
  try { r.handOut = handRoom(r, geo, { skinIndex: SI, skinWeight: SW }, spec); } catch (e) { r.handOut = null; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (N) geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.boundingBox = geo.boundingSphere = null;
  return { ...sk, skinIndex: SI, skinWeight: SW };
}
