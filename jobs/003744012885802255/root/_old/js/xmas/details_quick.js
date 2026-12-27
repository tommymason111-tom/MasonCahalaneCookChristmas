// THE SAME PLACES FOUND FOR THE LITTLE DETAILS, SOONER. Where each one's put is asked of the map of the house (details_core.js SurfaceMap): is this bit of shelf flat, clear and free; what wall does a line across the room meet; is that
// stretch of wall clear. They're asked it a hundred thousand times over while the house is being made, and nearly every answer's no. These give the very same answers, to the last bit, with nothing made to be thrown away, the likeliest
// "no" asked first, and no sum done twice. (Not written in details_core.js itself: the maps that come ready-made with the game go by that file, and they'd all have to be made again.)
//   seek(map, x, z, w, d, h, o)     the first good spot round (x, z): details_more1.js spot(). wallRay() and wallClear() take the place of the map's own
import { SurfaceMap, TAU } from './details_core.js';
const M = SurfaceMap.prototype, { abs, cos, floor, hypot, max, round, sin, sqrt, PI } = Math;
// (the steps are added up one by one, as cells() does it, so they fall on the same squares. ue, ve: the last of them each way)
function lay(w, d, ry, cell) { const L = {}; const cs = cell * 0.7, u0 = -w / 2, v0 = -d / 2, ul = w / 2 + 1e-6, vl = d / 2 + 1e-6; let ue = NaN, ve = NaN; for (let u = u0; u <= ul; u += cs) ue = u; for (let v = v0; v <= vl; v += cs) ve = v; L.cs = cs; L.c = cos(ry); L.s = sin(ry); L.u0 = u0; L.v0 = v0; L.ul = ul; L.vl = vl; L.ue = ue; L.ve = ve; return L; }
// (one bit of it: anything the matter there? used: 0, it doesn't mind what's taken; 1, only a door's swing will do; 2, nothing taken at all)
function bad(m, X, Z, y, h, tol, used) { const i = floor((X - m.x0) / m.cell), j = floor((Z - m.z0) / m.cell); if (i < 0 || j < 0 || i >= m.nx || j >= m.nz) return false; const c = j * m.nx + i; return abs(m.top[c] - y) > tol || m.wall[c] !== 0 || m.above[c] - y < h || (used !== 0 && m.used[c] !== 0 && !(used === 1 && m.used[c] === 1)); }
// (its corners first: one of them's over the edge, more often than not)
function clear(m, L, x, z, y, h, tol, used) { const { cs, c, s, u0, v0, ul, vl, ue, ve } = L; if (ue !== ue || ve !== ve) return true;
  if (bad(m, x + u0 * c + v0 * s, z - u0 * s + v0 * c, y, h, tol, used) || bad(m, x + ue * c + ve * s, z - ue * s + ve * c, y, h, tol, used) || bad(m, x + ue * c + v0 * s, z - ue * s + v0 * c, y, h, tol, used) || bad(m, x + u0 * c + ve * s, z - u0 * s + ve * c, y, h, tol, used)) return false;
  for (let v = v0; v <= vl; v += cs) for (let u = u0; u <= ul; u += cs) if (bad(m, x + u * c + v * s, z - u * s + v * c, y, h, tol, used)) return false; return true; }
const minds = (o) => (o.allowUsed ? 0 : o.allowSoft ? 1 : 2);

// ---------------------------------------------------------------- a line across the room: the first wall it meets. (three.js's own sums for a line and a triangle, in the same order, on plain numbers: B is what it met)
const B = { x: 0, z: 0, d: 0, X: 0, Y: 0, Z: 0, t: 0 }; let turn = 0;
function meet(m, x, y, z, dx, dz, far) { const { vStart, vList, vTri: v, x0, z0, cell, nx, nz } = m, step = cell * 0.5, n = m.vSee.length, seen = m._seen && m._seen.length === n ? m._seen : (m._seen = new Int32Array(n)), me = ++turn; let got = false, last = -1;
  for (let s = 0; s <= far; s += step) { const i = floor((x + dx * s - x0) / cell), j = floor((z + dz * s - z0) / cell); if (i < 0 || j < 0 || i >= nx || j >= nz) break; const c = j * nx + i;
    if (c !== last) { last = c; for (let q = vStart[c], e = vStart[c + 1]; q < e; q++) { const t = vList[q]; if (seen[t] === me) continue; seen[t] = me; const o = t * 9, ax = v[o], ay = v[o + 1], az = v[o + 2], ex = v[o + 3] - ax, ey = v[o + 4] - ay, ez = v[o + 5] - az, fx = v[o + 6] - ax, fy = v[o + 7] - ay, fz = v[o + 8] - az, X = ey * fz - ez * fy, Z = ex * fy - ey * fx;
      let N = dx * X + dz * Z, g = 1; if (N < 0) { g = -1; N = -N; } else if (!(N > 0)) continue; const px = x - ax, py = y - ay, pz = z - az, a = g * (dx * (py * fz - pz * fy) + dz * (px * fy - py * fx)); if (a < 0) continue; const b = g * (dx * (ey * pz - ez * py) + dz * (ex * py - ey * px)); if (b < 0 || a + b > N) continue;
      const Y = ez * fx - ex * fz, k = -g * (px * X + py * Y + pz * Z); if (k < 0) continue; const r = k / N, hx = x + dx * r, hz = z + dz * r, gx = hx - x, gz = hz - z, d = sqrt(gx * gx + gz * gz); if (!got || d < B.d) { got = true; B.x = hx; B.z = hz; B.d = d; B.X = X; B.Y = Y; B.Z = Z; B.t = t; } } }
    if (got && s > B.d + step * 2) break; }
  return got; }
M.wallRay = function (x, y, z, dx, dz, maxD = 6) { const l = hypot(dx, dz); dx /= l; dz /= l; if (!meet(this, x, y, z, dx, dz, maxD)) return null; const k = 1 / (sqrt(B.X * B.X + B.Y * B.Y + B.Z * B.Z) || 1); let nx = B.X * k, nz = B.Z * k; if (nx * dx + nz * dz > 0) { nx = -nx; nz = -nz; } return { x: B.x, z: B.z, d: B.d, nx, nz, see: !!this.vSee[B.t] }; };
// (what's stood against the wall is only a look at the map: that's asked all the way along before any lines are drawn to it)
M.wallClear = function (hit, halfW, y0, y1, depth = 0.08) { if (hit.see) return false; const { cell, top, used, wall } = this, hx = hit.nx, hz = hit.nz, tx = -hz, tz = hx, l = hypot(-hx, -hz), dx = -hx / l, dz = -hz / l;
  for (let u = -halfW; u <= halfW + 1e-6; u += cell) { const px = hit.x + tx * u, pz = hit.z + tz * u; let i = this.idx(px + hx * -0.03, pz + hz * -0.03); if (i >= 0 && used[i] === 2) return false; i = this.idx(px + hx * 0.01, pz + hz * 0.01); if (i >= 0 && used[i] === 2) return false;
    for (let dd = cell; dd <= depth; dd += cell) { i = this.idx(px + hx * dd, pz + hz * dd); if (i < 0 || (top[i] > y0 - 0.02 && top[i] < y1) || used[i] === 2 || (wall[i] && top[i] > y0 - 0.02)) return false; } }
  const ym = (y0 + y1) / 2; for (let u = -halfW; u <= halfW + 1e-6; u += cell) { const px = hit.x + tx * u + hx * 0.3, pz = hit.z + tz * u + hz * 0.3; for (let k = 0; k < 3; k++) if (!meet(this, px, k === 0 ? y0 : k === 1 ? ym : y1, pz, dx, dz, 0.6) || this.vSee[B.t] || abs(B.d - 0.3) > 0.012) return false; } return true; };

// ---------------------------------------------------------------- round and round from the middle, a little further out each time. Tens of thousands of places for one ornament: nearly all of them are the wrong height, or the floor when it's a top that's wanted, and
// that's known from the one square under its middle; then whether it'd lie flat there, one way round or the other; and only then which room it's in, which is the longest to ask
export function* seek(m, x, z, w, d, h, o) { const margin = o.margin ?? 0.02, W = w + margin * 2, H = d + margin * 2, turned = o.ry + PI / 2, A = lay(W, H, o.ry, m.cell), C = lay(W, H, turned, m.cell), used = minds(o);
  for (let r = 0; r <= o.rad + 1e-6; yield 1) { const a = rings(m, o, A, C, used, x, z, h, r); r = far; if (a !== a) continue; const t = gone ? turned : o.ry, px = x + cos(a) * r, pz = z + sin(a) * r, y = m.top[m.idx(px, pz)]; m.mark(px, pz, w, d, t); return { x: px, y, z: pz, ry: t }; }
  return null; }
// (a few times round: which way from the middle the first good one is, or no number at all. Functions to themselves: the browser never gets a long loop quick in one that stops for breath.
//  far: how far out that one is, or how far out to go on from; gone: it only fits the other way about)
let far = 0, gone = false;
function rings(m, o, A, C, used, x, z, h, r) { for (let q = 0; r <= o.rad + 1e-6 && q <= 500; r += o.step) { const n = r === 0 ? 1 : max(6, round(TAU * r / o.step)), a = ring(m, o, A, C, used, x, z, h, r, n); if (a === a) { far = r; return a; } q += n; } far = r; return NaN; }
function ring(m, o, A, C, used, x, z, h, r, n) { const { top, floor: low, bed, nx, nz, x0, z0, cell } = m, { phase, lo, hi, inside, tol = 0.012, col = null } = o, flat = !!o.floorOnly, up = !!o.notFloor, soft = !o.bed && !!bed, dc = cos(TAU / n), ds = sin(TAU / n); let co = cos(phase), si = sin(phase);
  for (let k = 0; k < n; k++) { const fx = (x + co * r - x0) / cell, fz = (z + si * r - z0) / cell, e = co; co = co * dc - si * ds; si = si * dc + e * ds;
    // (which square it's on: step by step from the last one, which is a millionth of a millionth out by the end. Anything that near the edge of a square is worked out the long way, and so is anything that might do)
    let i = floor(fx), j = floor(fz); if (fx - i < 1e-6 || i + 1 - fx < 1e-6 || fz - j < 1e-6 || j + 1 - fz < 1e-6) { const a = k / n * TAU + phase; i = floor((x + cos(a) * r - x0) / cell); j = floor((z + sin(a) * r - z0) / cell); } if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
    const c = j * nx + i, y = top[c]; if (y < lo || y > hi) continue; const s = abs(y - low[c]); if ((flat && s > 0.02) || (up && s < 0.05) || (soft && bed[c] !== 0) || (col !== null && !col(m.col[c]))) continue;
    const a = k / n * TAU + phase, px = x + cos(a) * r, pz = z + sin(a) * r; gone = false; if (!clear(m, A, px, pz, y, h, tol, used)) { gone = true; if (!clear(m, C, px, pz, y, h, tol, used)) continue; } if (inside && !inside(px, pz)) continue; return a; }
  return NaN; }
