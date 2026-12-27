// THE JOINER'S SHOP, for both of Nan's houses: skirting boards, coving and architraves as they're moulded, a cupboard's framed front, a vertical blind's slats
import * as THREE from 'three';
import { part } from '../geo.js';
import { moulding, of } from '../finish.js';

export const SKIRTING = [[0.019, 0], [0.019, 0.100], [0.0183, 0.1035], [0.0150, 0.1075], [0.0150, 0.1105], [0.0170, 0.1135], [0.0180, 0.1195], [0.0170, 0.1265], [0.0135, 0.1330], [0.0080, 0.1380], [0, 0.1400]];
export const COVE = [[0, -0.098], [0.007, -0.098], [0.007, -0.089], [0.0115, -0.088], ...[15, 30, 45, 60, 75].map(a => [0.088 - 0.0765 * Math.cos(a * Math.PI / 180), -0.088 + 0.0765 * Math.sin(a * Math.PI / 180)]), [0.088, -0.0115], [0.089, -0.007], [0.098, -0.007], [0.098, 0]];
export const ARCHI = [[0, 0], [0.0105, 0], [0.0125, 0.0020], [0.0125, 0.0095], [0.0140, 0.0115], [0.0145, 0.0155], [0.0170, 0.0205], [0.0195, 0.0275], [0.0208, 0.0360], [0.0212, 0.0460], [0.0212, 0.0640], [0.0200, 0.0680], [0.0170, 0.0700], [0, 0.0700]];
const M = new THREE.Matrix4(), V = (v) => new THREE.Vector3(...v);
// a length of moulding: its middle at c, running along A, its height (or width) up U, facing N (o0, o1: 1 where it turns an outside corner, to meet the next piece)
export function run(k, P, len, m0, m1, c, A, U, N, col, o0 = 0, o1 = 0) { let a = V(A), u = V(U), n = V(N); if (new THREE.Vector3().crossVectors(a, u).dot(n) < 0) { a.negate(); [m0, m1, o0, o1] = [m1, m0, o1, o0]; } const g = moulding(P, len, m0, m1, o0, o1); g.applyMatrix4(M.makeBasis(a, u, n).setPosition(...c)); k.parts.push(part(g, col)); }

// A DOORWAY: its lining, and an architrave round it on both sides (mitred at the corners). A wall at c, t thick, the opening s0 to s1 and h high
export function archway(k, axis, c, s0, s1, h = 2.05, t = 0.12, col = 0xf8f6f0, P = ARCHI) { const w = s1 - s0, mid = (s0 + s1) / 2, x = axis === 'x', at = (a, y, o) => x ? [a, y, c + o] : [c + o, y, a], along = x ? [1, 0, 0] : [0, 0, 1], back = x ? [-1, 0, 0] : [0, 0, -1];
    for (const d of [-1, 1]) { const N = x ? [0, 0, d] : [d, 0, 0], o = d * t / 2;
      run(k, P, h, 0, -1, at(s0, h / 2, o), [0, 1, 0], back, N, col); run(k, P, h, 0, -1, at(s1, h / 2, o), [0, 1, 0], along, N, col); run(k, P, w, -1, -1, at(mid, h, o), along, [0, 1, 0], N, col); }
    x ? k.box(w, 0.02, t + 0.01, mid, h + 0.008, c, col) : k.box(t + 0.01, 0.02, w, c, h + 0.008, mid, col);      // (2 mm proud of the wall's own faces: no flicker between them)
    for (const a of [s0 + 0.008, s1 - 0.008]) x ? k.box(0.02, h, t + 0.01, a, h / 2, c, col) : k.box(t + 0.01, h, 0.02, c, h / 2, a, col); }

// VERTICAL BLINDS: slats of cloth 89 mm wide, each a touch bowed and hung a little differently, turned part open, weighted at the foot with the chain that
// links them. along: 'x' or 'z'; c: where they hang; a0 to a1; y0 their foot, y1 the rail
export function slats(k, along, c, a0, a1, y0, y1, { turn = 0.62, pitch = 0.078, cols = [0xeee6d2, 0xf1ead8, 0xebe2cd, 0xe0d7c1] } = {}) { const n = Math.max(2, Math.round((a1 - a0) / pitch)), step = (a1 - a0) / n, W2 = 0.0445, SEG = 3, T = [[], [], []], H = [], x = along === 'x';
  let s = Math.abs(Math.sin(a0 * 37.7 + c * 91.3)) * 1000; const rnd = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 4; i++) rnd();
  for (let i = 0; i < n; i++) { const m = a0 + (i + 0.5) * step + (rnd() - 0.5) * 0.004, th = turn + (rnd() - 0.5) * 0.12, L = T[Math.floor(rnd() * 3)], cs = Math.cos(th), sn = Math.sin(th), foot = y0 + (rnd() - 0.5) * 0.003;
    const P = []; for (let j = 0; j <= SEG; j++) { const u = j / SEG * 2 - 1, b = 0.0065 * (1 - u * u), g = 0.0130 / W2 * u; const a = u * W2 * cs - b * sn, o = u * W2 * sn + b * cs; let na = g * cs - sn, no = g * sn + cs; const l = Math.hypot(na, no); P.push([m + a, c + o, na / l, no / l]); }
    for (const [lo, hi, A] of [[foot + 0.030, y1, L], [foot, foot + 0.030, H]]) for (let j = 0; j < SEG; j++) { const p = P[j], q = P[j + 1]; for (const f of [1, -1]) { const Q = [[p, lo], [q, lo], [q, hi], [p, lo], [q, hi], [p, hi]]; if ((f > 0) !== x) Q.reverse(); for (const [r, y] of Q) A.push(...(x ? [r[0], y, r[1] + f * 0.0004, r[2] * f, 0, r[3] * f] : [r[1] + f * 0.0004, y, r[0], r[3] * f, 0, r[2] * f])); } } }
  of('cloth', () => { [[T[0], cols[0]], [T[1], cols[1]], [T[2], cols[2]], [H, cols[3]]].forEach(([A, col]) => { if (!A.length) return; const v = A.length / 6, pos = new Float32Array(v * 3), nor = new Float32Array(v * 3); for (let i = 0; i < v; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = A[i * 6 + j]; nor[i * 3 + j] = A[i * 6 + 3 + j]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); k.parts.push(part(g, col)); }); });
  of('', () => { const w = a1 - a0 - 0.05, m = (a0 + a1) / 2; for (const o of [-0.030, 0.030]) x ? k.box(w, 0.0025, 0.0025, m, y0 + 0.010, c + o * Math.sin(turn), 0xf4f4f0) : k.box(0.0025, 0.0025, w, c + o * Math.sin(turn), y0 + 0.010, m, 0xf4f4f0); }); }

// A CUPBOARD'S OR DRAWER'S FRONT: a real frame (its edges eased, a bevel down to the panel all round) and the panel set back in it, its boards V-jointed
// (n of them; 0: a flat panel). Middle of the leaf at (cx, cy), its back at z0, w x h x t, facing fz. No more triangles than the flat strips it had
export function cabFront(add, w, h, t, [cx, cy, cz], fz, col, panel, { ins = 0.065, insY = ins, n = 0, kind = 'paint' } = {}) { const F = [], B = [], V = [], X = w / 2, Y = h / 2, T = t / 2, e = Math.min(0.0025, t * 0.2), x1 = X - ins, y1 = Y - insY, dp = 0.0075, bv = 0.0055, x2 = x1 - bv, y2 = y1 - bv, D = T - dp;
  const quad = (L, a, b, c, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N) || 1; for (const p of [a, b, c, a, c, d]) L.push(...p, N[0] / l, N[1] / l, N[2] / l); };
  const ring = (L, a, b, za, c, d, zc) => { quad(L, [-a, -b, za], [a, -b, za], [c, -d, zc], [-c, -d, zc]); quad(L, [a, -b, za], [a, b, za], [c, d, zc], [c, -d, zc]); quad(L, [a, b, za], [-a, b, za], [-c, d, zc], [c, d, zc]); quad(L, [-a, b, za], [-a, -b, za], [-c, -d, zc], [-c, d, zc]); };
  ring(F, X, Y, -T, X, Y, T - e); ring(F, X, Y, T - e, X - e, Y - e, T); ring(F, X - e, Y - e, T, x1, y1, T); ring(F, x1, y1, T, x2, y2, D); quad(F, [X, -Y, -T], [-X, -Y, -T], [-X, Y, -T], [X, Y, -T]);
  const g = 0.0032, dg = 0.0042; for (let i = 0; i < Math.max(1, n); i++) { const m = Math.max(1, n), a = -x2 + 2 * x2 * i / m + (i ? g : 0), b = -x2 + 2 * x2 * (i + 1) / m - (i < m - 1 ? g : 0); quad(B, [a, -y2, D], [b, -y2, D], [b, y2, D], [a, y2, D]); if (i < m - 1) { const c = b + g, d = b + 2 * g; quad(V, [b, -y2, D], [c, -y2, D - dg], [c, y2, D - dg], [b, y2, D]); quad(V, [c, -y2, D - dg], [d, -y2, D], [d, y2, D], [c, y2, D - dg]); } }
  for (const [L, c] of [[F, col], [B, panel], [V, panel]]) { if (!L.length) continue; const q = L.length / 6, pos = new Float32Array(q * 3), nor = new Float32Array(q * 3); for (let i = 0; i < q; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = L[i * 6 + j]; nor[i * 3 + j] = L[i * 6 + 3 + j]; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); of(kind, () => add(G, L === V ? dark(c) : c, [cx, cy, cz], [0, fz > 0 ? 0 : Math.PI, 0])); } }
const dark = (c) => new THREE.Color(c).multiplyScalar(0.80);      // (down in the joints, where the light doesn't get)

// WINDOW FRAMES, as they're extruded in plastic: a flat face, a rounded edge, the bead sloping in to the glass and the black rubber that holds it. Drawn right round
// (the room's side and the outside at once), mitred at the corners. z = 0 is the middle of the glass
const both = (P) => [...P, ...P.slice().reverse().map(([z, y]) => [-z, y])];
export const FRAME = both([[0.045, 0], [0.045, 0.0425], [0.0435, 0.0455], [0.0400, 0.0470], [0.0165, 0.0655], [0.0140, 0.0665]]), RUBBER = both([[0.0145, 0.0660], [0.0135, 0.0690], [0.0105, 0.0700]]);
const SASH = both([[0.053, 0], [0.053, 0.0310], [0.0515, 0.0340], [0.0480, 0.0355], [0.0165, 0.0530], [0.0140, 0.0540]]), SRUB = both([[0.0145, 0.0535], [0.0135, 0.0565], [0.0105, 0.0575]]);
const bar = (w) => { const h = w / 2, q = [[0.038, -(h - 0.0190)], [0.038, h - 0.0190], [0.0360, h - 0.0170], [0.0150, h - 0.0030], [0.0120, h]]; const back = q.slice(1).reverse().map(([z, y]) => [-z, y]); return [...q, ...back, ...q.slice(1).map(([z, y]) => [-z, -y]), ...q.slice(1).reverse().map(([z, y]) => [z, -y])]; };
// four lengths of a moulding round an opening (a0 to a1 along the wall, y0 to y1 up it), its height growing in toward the middle
export function ring(k, axis, c, a0, a1, y0, y1, P, col) { const x = axis === 'x', at = (a, y) => x ? [a, y, c] : [c, y, a], A = x ? [1, 0, 0] : [0, 0, 1], N = x ? [0, 0, 1] : [1, 0, 0], B = A.map(v => -v), m = (a0 + a1) / 2, my = (y0 + y1) / 2, w = a1 - a0, h = y1 - y0;
  run(k, P, w, 1, 1, at(m, y0), A, [0, 1, 0], N, col); run(k, P, w, 1, 1, at(m, y1), A, [0, -1, 0], N, col); run(k, P, h, 1, 1, at(a0, my), [0, 1, 0], A, N, col); run(k, P, h, 1, 1, at(a1, my), [0, 1, 0], B, N, col); }
// a window: its frame, the bars between its lights, and the little lights along the top that open (each in a frame of its own, with its handle inside).
// room: which way the room is from the glass (1 or -1); transom: how far down from the top the cross bar is (0: none)
export function windowFrame(k, axis, c, a0, a1, y0, y1, { col = 0xf4f4f2, panes = 1, transom = 0, room = 1, bw = 0.06, handle = 0xc8ccd0 } = {}) { const x = axis === 'x', w = a1 - a0, h = y1 - y0, at = (a, y, o = 0) => x ? [a, y, c + o] : [c + o, y, a], A = x ? [1, 0, 0] : [0, 0, 1], N = x ? [0, 0, 1] : [1, 0, 0], BLK = 0x17181a;
  of('gloss', () => { ring(k, axis, c, a0, a1, y0, y1, FRAME, col);
    const BAR = bar(bw); for (let i = 1; i < panes; i++) run(k, BAR, h - 0.08, 0, 0, at(a0 + w * i / panes, (y0 + y1) / 2), [0, 1, 0], A, N, col);
    if (transom) { const yt = y1 - transom; run(k, bar(0.05), w - 0.08, 0, 0, at((a0 + a1) / 2, yt), A, [0, 1, 0], N, col);
      for (let i = 0; i < panes; i++) { const p0 = i ? a0 + w * i / panes + 0.014 : a0 + 0.040, p1 = i < panes - 1 ? a0 + w * (i + 1) / panes - 0.014 : a1 - 0.040, q0 = yt + 0.012, q1 = y1 - 0.040; ring(k, axis, c, p0, p1, q0, q1, SASH, col); } } });
  of('', () => { ring(k, axis, c, a0, a1, y0, y1, RUBBER, BLK); if (transom) { const yt = y1 - transom; for (let i = 0; i < panes; i++) { const p0 = i ? a0 + w * i / panes + 0.014 : a0 + 0.040, p1 = i < panes - 1 ? a0 + w * (i + 1) / panes - 0.014 : a1 - 0.040; ring(k, axis, c, p0, p1, yt + 0.012, y1 - 0.040, SRUB, BLK); } } });
  if (transom) of('metal', () => { const yt = y1 - transom, b = (l, hh, d, a, y, o) => k.box(x ? l : d, hh, x ? d : l, ...at(a, y, room * o), handle); for (let i = 0; i < panes; i++) { const m = a0 + w * (i + 0.5) / panes, y = yt + 0.012 + 0.017; b(0.055, 0.024, 0.008, m, y, 0.057); b(0.014, 0.014, 0.012, m - 0.012, y, 0.066); b(0.105, 0.015, 0.009, m + 0.034, y, 0.0745); } }); }
// the board inside under a window (its front edge rounded), and the sill outside it (its top sloping, to shed the rain). base: where it starts, out from there by d
export const BOARD = (d, t = 0.03) => { const h = t / 2; return [[0, -h], [d - h * 0.6, -h], [d - h * 0.2, -h * 0.75], [d, -h * 0.3], [d, h * 0.3], [d - h * 0.2, h * 0.75], [d - h * 0.6, h], [0, h]]; };
export const SILL = [[0, -0.020], [0.153, -0.020], [0.158, -0.0185], [0.160, -0.015], [0.160, 0.001], [0.157, 0.005], [0.150, 0.007], [0, 0.020]];
export function shelfRun(k, axis, base, a0, a1, y, dir, P, col) { const x = axis === 'x', m = (a0 + a1) / 2; run(k, P, a1 - a0, 0, 0, x ? [m, y, base] : [base, y, m], x ? [1, 0, 0] : [0, 0, 1], [0, 1, 0], x ? [0, 0, dir] : [dir, 0, 0], col); }

// A VENETIAN BLIND'S SLATS: thin metal, each bowed a little across, all tipped the same way. ys: how high each is
export function louvres(k, axis, c, a0, a1, ys, d, { col = 0xa3a8ad, tilt = 0.35, w = 0.025 } = {}) { const n = ys.length, SEG = 3, x = axis === 'x', pos = new Float32Array(n * SEG * 2 * 6 * 3), nor = new Float32Array(pos.length), L = []; let o = 0, s = Math.abs(Math.sin(a0 * 17.3 + c * 71.1)) * 1000; const rnd = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 4; i++) rnd();
  for (const y of ys) { const t = tilt + (rnd() - 0.5) * 0.05, cs = Math.cos(t), sn = Math.sin(t); for (let j = 0; j <= SEG; j++) { const u = j / SEG * 2 - 1, r = u * w / 2, b = 0.0028 * (1 - u * u), g = -0.0056 * u / (w / 2), l = Math.hypot(1, g); L[j] = [r * cs + b * sn, y - r * sn + b * cs, (-g * cs + sn) / l, (g * sn + cs) / l]; }
    for (let j = 0; j < SEG; j++) for (const f of [1, -1]) { const p = L[j], q = L[j + 1], V = [[a0, p], [a0, q], [a1, q], [a0, p], [a1, q], [a1, p]]; if ((f > 0) !== (x === d > 0)) V.reverse(); for (const [a, r] of V) { const off = c + d * r[0], yy = r[1] + f * 0.0003, no = f * r[2] * d, ny = f * r[3]; pos[o] = x ? a : off; pos[o + 1] = yy; pos[o + 2] = x ? off : a; nor[o] = x ? 0 : no; nor[o + 1] = ny; nor[o + 2] = x ? no : 0; o += 3; } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); of('gloss', () => k.parts.push(part(g, col))); }
