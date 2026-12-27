// THE HOUSES' FITTINGS, MADE CLOSE UP: cupboard and drawer fronts with an arched panel and tongue-and-groove boards, birdcage knobs, worktop edges, pelmets and
// cornices. Real shapes with their corners rolled over and smooth normals, so an edge catches the light however near you put your face to it, and there's no
// picture of one to go soft. (What they're made of, the paint and its sheen, is js/finish.js as ever.)
//
//   cottageFront(w, h, t, { arch, n, ins })    a door: { geo, shade }, its middle at 0, 0, 0, facing +z. n: how many boards (0: a flat panel). shade: how dark each corner of it
//   drawerFront(w, h, t)                       a plain drawer front, a routed line down either end
//   cage(across)                               a birdcage knob: twisted wires between two beads on a stem, its foot at z = 0 (stood up, or lying across)
//   hangKnobs(group, col, [[pos, ry, lying]])  birdcage knobs hung on a door or a drawer, each a mesh of its own: further off than you could see through it, it's a solid one (loose.js)
//   leanGlass(group)                           an oven door's glass: lying open it doesn't throw the window's light straight up at you
//   oneSheet(group, labels)                    the bits of paper stuck on a door, all on one picture, drawn in one go
//   shadeIn(mesh, shade, from)                 the first corners of a merged mesh made that much darker (down in the joints, where the light doesn't get)
//   nosed(w, h, d, tile, r)                    a worktop w x h x d with its long and short top edges rolled over, its picture laid on as texBox does
//   upvc(outer, cells, { T, sash })            a plastic window's frame, both faces: { geo, shade, seal }: the beads round each pane of glass, the black seals, the sashes that open standing proud
//   flamesAhead(rest)                          (their picture's worked out dot by dot: a bit at a time, before they're wanted)
//   flames(w, h)                               the electric fires' flames, standing up out of the logs: { mesh, update(t) } (they flicker)
//   catchHandle()                              the handle on a window that opens
//   sillBoard(len, d, t)                       a window board, its front edge rounded over (z 0: the wall, y 0: its top)
//   roomDoor(w, h, t)                          a moulded two-panel door, the top one arched, both faces: { geo, shade }, its middle at 0, 0, 0
//   telly(w, h, zs)                            a telly round a screen w x h that stands zs off the wall; soundbar(w, h, d) -> { cloth, hard }
//   radiator(w, h)                             a panel radiator: { geo, shade, dark }, z 0 the wall, y 0 its foot (its valves are things: ft-valve-l, ft-valve-r)
//   lay3(k, shape, colour, pos, rot)           one of them into the room's plain things, its shading with it
import * as THREE from 'three';
import { part, merge } from '../geo.js';
import { eased, of } from '../finish.js';

const PI = Math.PI;
class Shape { constructor() { this.P = []; this.N = []; this.S = []; }
  v(p, n, s = 1) { const l = Math.hypot(n[0], n[1], n[2]) || 1; this.P.push(p[0], p[1], p[2]); this.N.push(n[0] / l, n[1] / l, n[2] / l); this.S.push(s); }
  // (four corners round, each [place, normal, shade]; turned about if they were given clockwise, seen from the side they face)
  quad(a, b, c, d) { const [p, q, r] = [a[0], b[0], c[0]], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], f = [0, 1, 2].reduce((m, i) => m + x[i] * (a[1][i] + b[1][i] + c[1][i] + d[1][i]), 0) >= 0; for (const k of f ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) this.v(...k); }
  add(g, x = 0, y = 0, z = 0) { const p = g.attributes.position, n = g.attributes.normal, ix = g.index; for (let i = 0; i < (ix ? ix.count : p.count); i++) { const j = ix ? ix.getX(i) : i; this.v([p.getX(j) + x, p.getY(j) + y, p.getZ(j) + z], [n.getX(j), n.getY(j), n.getZ(j)]); } return this; }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.N), 3)); return { geo: g, shade: new Float32Array(this.S) }; } }

// the board itself: its sides, its front edges rolled over (r), its back. What's inside the edges is the caller's
function slab(G, X, Y, T, r) { const R = [[0, -T, 1, 0], [0, T - r, 1, 0], [r * 0.293, T - r * 0.293, 0.7071, 0.7071], [r, T, 0, 1]];
  for (let i = 0; i < 3; i++) { const [a, za, sa, ca] = R[i], [b, zb, sb, cb] = R[i + 1];
    for (const s of [-1, 1]) { G.quad([[s * (X - a), -(Y - a), za], [s * sa, 0, ca]], [[s * (X - a), Y - a, za], [s * sa, 0, ca]], [[s * (X - b), Y - b, zb], [s * sb, 0, cb]], [[s * (X - b), -(Y - b), zb], [s * sb, 0, cb]]);
      G.quad([[-(X - a), s * (Y - a), za], [0, s * sa, ca]], [[X - a, s * (Y - a), za], [0, s * sa, ca]], [[X - b, s * (Y - b), zb], [0, s * sb, cb]], [[-(X - b), s * (Y - b), zb], [0, s * sb, cb]]); } }
  G.quad([[-X, -Y, -T], [0, 0, -1]], [[X, -Y, -T], [0, 0, -1]], [[X, Y, -T], [0, 0, -1]], [[-X, Y, -T], [0, 0, -1]]); }
// upright lines routed in a flat front at each of `at`: the places across it to join up, [x, z, how it leans, how dark]
const GW = 0.0026, GD = 0.0023, LINE = [[-1, 0, 0, 1], [-0.5, 0.55, 1, 0.80], [0, 1, 0, 0.55], [0.5, 0.55, -1, 0.80], [1, 0, 0, 1]];
function across(x0, x1, at, D, more = []) { const L = [[x0, D, 0, 1], [x1, D, 0, 1]]; for (const c of at) for (const [q, d, n, s] of LINE) L.push([c + q * GW, D - d * GD, n, s]); for (const x of more) if (x > x0 + 1e-5 && x < x1 - 1e-5 && !at.some(c => Math.abs(x - c) < GW * 1.6)) L.push([x, D, 0, 1]); return L.sort((a, b) => a[0] - b[0]); }

export function cottageFront(w, h, t, { arch = true, n = 5, ins = 0.055, insY = ins } = {}) { const G = new Shape(), X = w / 2, Y = h / 2, T = t / 2, r = 0.0028, x1 = X - ins, yb = -Y + insY, top = Y - insY, rise = arch ? Math.min(0.062, x1 * 0.34, (top - yb) * 0.4) : 0, ys = top - rise, R = rise ? (x1 * x1 + rise * rise) / (2 * rise) : 0, cy = top - R, NA = rise ? 10 : 1;
  slab(G, X, Y, T, r);
  // the step down to the panel: a small quarter round, a hollow, and on down behind the boards
  const P = [[0, 0, 0, 1], [0.0016, 0.0005, 0.62, 1], [0.0046, 0.0033, 0.95, 0.92], [0.0080, 0.0058, 0.45, 0.80], [0.0086, 0.0092, 1.6, 0.72]], D = T - 0.0062;
  const up = (u, o) => { const x = u * (x1 - o); return rise ? [x, cy + Math.sqrt((R - o) * (R - o) - x * x)] : [x, top - o]; };
  for (let i = 0; i < P.length - 1; i++) { const [a, da, na, sa] = P[i], [b, db, nb, sb] = P[i + 1], A = (x, y, ix, iy) => [[x, y, T - da], [ix * na, iy * na, 1], sa], B = (x, y, ix, iy) => [[x, y, T - db], [ix * nb, iy * nb, 1], sb], ya = up(1, a)[1], yb2 = up(1, b)[1];
    G.quad(A(-(x1 - a), yb + a, 0, 1), A(x1 - a, yb + a, 0, 1), B(x1 - b, yb + b, 0, 1), B(-(x1 - b), yb + b, 0, 1));
    for (const s of [-1, 1]) G.quad(A(s * (x1 - a), yb + a, -s, 0), A(s * (x1 - a), ya, -s, 0), B(s * (x1 - b), yb2, -s, 0), B(s * (x1 - b), yb + b, -s, 0));
    for (let j = 0; j < NA; j++) { const q = [j, j + 1].map(k => { const u = k / NA * 2 - 1, pa = up(u, a), pb = up(u, b), l = rise ? Math.hypot(pa[0], pa[1] - cy) : 1, d = rise ? [-pa[0] / l, -(pa[1] - cy) / l] : [0, -1]; return [A(pa[0], pa[1], ...d), B(pb[0], pb[1], ...d)]; }); G.quad(q[0][0], q[1][0], q[1][1], q[0][1]); } }
  // the frame's own face, round it
  const F = (x, y) => [[x, y, T], [0, 0, 1]], xi = X - r, yi = Y - r, f = (a, b, c, d) => G.quad(F(a, c), F(b, c), F(b, d), F(a, d)); f(-xi, -x1, -yi, yb); f(-x1, x1, -yi, yb); f(x1, xi, -yi, yb); for (const s of [-1, 1]) { f(s < 0 ? -xi : x1, s < 0 ? -x1 : xi, yb, ys); f(s < 0 ? -xi : x1, s < 0 ? -x1 : xi, ys, yi); }
  for (let j = 0; j < NA; j++) { const [p, q] = [j, j + 1].map(k => up(k / NA * 2 - 1, 0)); G.quad(F(...p), F(...q), F(q[0], yi), F(p[0], yi)); }
  // the boards
  const oe = P[3][0], x2 = x1 - oe, joins = []; for (let i = 1; i < n; i++) joins.push(-x1 + 2 * x1 * i / n); const S = across(-x2, x2, joins, D, rise ? Array.from({ length: NA - 1 }, (_, j) => ((j + 1) / NA * 2 - 1) * x2) : []), hi = (x) => (rise ? cy + Math.sqrt((R - oe) * (R - oe) - x * x) : top - oe) + 0.0004, lo = yb + oe - 0.0004;
  for (let i = 0; i < S.length - 1; i++) { const [a, b] = [S[i], S[i + 1]]; G.quad([[a[0], lo, a[1]], [a[2], 0, 1], a[3] * 0.97], [[b[0], lo, b[1]], [b[2], 0, 1], b[3] * 0.97], [[b[0], hi(b[0]), b[1]], [b[2], 0, 1], b[3] * 0.97], [[a[0], hi(a[0]), a[1]], [a[2], 0, 1], a[3] * 0.97]); }
  return G.done(); }

export function drawerFront(w, h, t, { lines = 0.042 } = {}) { const G = new Shape(), X = w / 2, Y = h / 2, T = t / 2, r = 0.0028; slab(G, X, Y, T, r); const S = across(-X + r, X - r, lines ? [-X + lines, X - lines] : [], T), y = Y - r;
  for (let i = 0; i < S.length - 1; i++) { const [a, b] = [S[i], S[i + 1]]; G.quad([[a[0], -y, a[1]], [a[2], 0, 1], a[3]], [[b[0], -y, b[1]], [b[2], 0, 1], b[3]], [[b[0], y, b[1]], [b[2], 0, 1], b[3]], [[a[0], y, a[1]], [a[2], 0, 1], a[3]]); } return G.done(); }

export function shadeIn(mesh, shade, from = 0) { const c = mesh.geometry.attributes.color; if (!c) return; for (let i = 0; i < shade.length; i++) if (shade[i] !== 1) { const j = from + i; c.setXYZ(j, c.getX(j) * shade[i], c.getY(j) * shade[i], c.getZ(j) * shade[i]); } }

// a birdcage knob: five wires twisted round between two pointed ends, stood off on a stem with a round foot
const CAGE = [null, null];
const lathed = (G, P, n, put) => { for (let j = 0; j < P.length - 1; j++) for (let k = 0; k < n; k++) { const v = (i, m) => { const [r, y, nr, ny] = P[i], a = m / n * PI * 2, c = Math.cos(a), s = Math.sin(a); return [put(c * r, y, s * r), put(c * nr, ny, s * nr)]; }; G.quad(v(j, k), v(j, k + 1), v(j + 1, k + 1), v(j + 1, k)); } };
const KL = 0.0215, KB = 0.0132, KOFF = 0.0275, bulge = (u) => 0.0022 + (KB - 0.0022) * Math.pow(Math.max(0, Math.cos(u * PI / 2)), 0.72);      // (half as long, as fat, and as far off the door as the real ones)
export function cage(lying = false, far = false) { const at = (lying ? 1 : 0) + (far ? 2 : 0); if (CAGE[at]) return CAGE[at].clone(); const G = new Shape(), L = KL, off = KOFF, W = 5, SEG = 7, wr = 0.00155, n0 = far ? 6 : 7;
  const spine = (i, u) => { const a = i / W * PI * 2 + u * 1.25, r = bulge(u); return [Math.cos(a) * r, u * L, Math.sin(a) * r]; };
  if (!far) for (let i = 0; i < W; i++) { let was = null; for (let j = 0; j <= SEG; j++) { const u = j / SEG * 2 - 1, p = spine(i, u), q = spine(i, Math.min(1, u + 0.05)), o = spine(i, Math.max(-1, u - 0.05)), T = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(), A = new THREE.Vector3(p[0], 0, p[2]).normalize(), B = new THREE.Vector3().crossVectors(T, A).normalize(); A.crossVectors(B, T);
      const ring = [0, 1, 2, 3].map(k => { const a = k / 3 * PI * 2, n = [A.x * Math.cos(a) + B.x * Math.sin(a), A.y * Math.cos(a) + B.y * Math.sin(a), A.z * Math.cos(a) + B.z * Math.sin(a)]; return [[p[0] + n[0] * wr, p[1] + n[1] * wr, p[2] + n[2] * wr], n]; });
      if (was) for (let k = 0; k < 3; k++) G.quad(was[k], was[k + 1], ring[k + 1], ring[k]); was = ring; } }
  // (from across the room its wires are thinner than a dot of the picture, and twinkle: the same outline, solid)
  else { const P = [-1, -0.72, -0.36, 0, 0.36, 0.72, 1].map(u => { const r = bulge(u) + wr * 0.4, d = (bulge(Math.min(1, u + 0.05)) - bulge(Math.max(-1, u - 0.05))) / (0.1 * L), l = Math.hypot(1, d); return [r, u * L, 1 / l, -d / l]; }); lathed(G, P, 8, (x, y, z) => [x, y, z]); }
  for (const s of [-1, 1]) lathed(G, far ? [[0.0046, L - 0.0020, 1, 0], [0.0002, L + 0.0062, 0.6, 0.8]] : [[0.0044, L - 0.0040, 0.9, -0.5], [0.0050, L - 0.0006, 1, 0.3], [0.0026, L + 0.0032, 0.7, 0.8], [0.0002, L + 0.0062, 0.5, 1]], far ? 5 : 6, (x, y, z) => [x, s * y, z]);      // (its two ends)
  lathed(G, far ? [[0.0088, -off, 1, 0.1], [0.0074, 0.0034 - off, 0.6, 0.8], [0.0034, 0.0060 - off, 1, 0.2], [0.0033, 0.0180 - off, 1, 0]] : [[0.0088, -off, 1, 0.1], [0.0084, 0.0020 - off, 0.6, 0.8], [0.0042, 0.0042 - off, 0.7, 0.7], [0.0033, 0.0070 - off, 1, 0], [0.0033, 0.0180 - off, 1, 0]], n0, (x, y, z) => [x, z, y]);                  // (the foot and the stem)
  const { geo } = G.done(); geo.translate(0, 0, off); if (lying) geo.rotateZ(PI / 2);
  CAGE[at] = geo; return geo.clone(); }
const HUNG = new Map();
export function hangKnobs(group, col, L) { for (const [pos, ry = 0, lying = false] of L) { const key = col + ':' + lying; let Q = HUNG.get(key); if (!Q) HUNG.set(key, Q = [false, true].map(far => of('gloss', () => merge([part(cage(lying, far), col, [0, 0, 0], [0, 0, 0])]))));
    const m = new THREE.Mesh(Q[0], group.children[0].material); m.position.set(...pos); m.rotation.y = ry; m.castShadow = group.children[0].castShadow; m.receiveShadow = group.children[0].receiveShadow; m.userData.far = Q[1]; group.add(m); } }

export function nosed(w, h, d, tile, r = 0.006) { const X = w / 2, Y = h / 2, Z = d / 2, P = [], N = [], U = [], ix = [], R = [[0, -Y, 1, 0], [0, Y - r, 1, 0], [r * 0.293, Y - r * 0.293, 0.7071, 0.7071], [r, Y, 0, 1]];
  const q = (V) => { const b = P.length / 3; for (const [p, n, u] of V) { P.push(...p); N.push(...n); U.push(u[0] / tile, u[1] / tile); } const [a, c, e] = V.map(v => v[0]), A = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], B = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], x = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], m = V[0][1].map((v, i) => v + V[2][1][i]); ix.push(...(x[0] * m[0] + x[1] * m[1] + x[2] * m[2] > 0 ? [b, b + 1, b + 2, b, b + 2, b + 3] : [b, b + 2, b + 1, b, b + 3, b + 2])); };
  for (let i = 0; i < 3; i++) { const [a, ya, sa, ca] = R[i], [b, yb, sb, cb] = R[i + 1], va = Y - ya + a, vb = Y - yb + b;      // (how far round the edge, for its picture)
    for (const s of [-1, 1]) { q([[[-(X - a), ya, s * (Z - a)], [0, ca, s * sa], [X + a, Z + va]], [[X - a, ya, s * (Z - a)], [0, ca, s * sa], [X * 2 - a, Z + va]], [[X - b, yb, s * (Z - b)], [0, cb, s * sb], [X * 2 - b, Z + vb]], [[-(X - b), yb, s * (Z - b)], [0, cb, s * sb], [X + b, Z + vb]]]);
      q([[[s * (X - a), ya, -(Z - a)], [s * sa, ca, 0], [X + va, a]], [[s * (X - a), ya, Z - a], [s * sa, ca, 0], [X + va, Z * 2 - a]], [[s * (X - b), yb, Z - b], [s * sb, cb, 0], [X + vb, Z * 2 - b]], [[s * (X - b), yb, -(Z - b)], [s * sb, cb, 0], [X + vb, b]]]); } }
  q([[[-(X - r), Y, -(Z - r)], [0, 1, 0], [r, r]], [[X - r, Y, -(Z - r)], [0, 1, 0], [w - r, r]], [[X - r, Y, Z - r], [0, 1, 0], [w - r, d - r]], [[-(X - r), Y, Z - r], [0, 1, 0], [r, d - r]]]);
  q([[[-X, -Y, -Z], [0, -1, 0], [0, 0]], [[X, -Y, -Z], [0, -1, 0], [w, 0]], [[X, -Y, Z], [0, -1, 0], [w, d]], [[-X, -Y, Z], [0, -1, 0], [0, d]]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setIndex(ix); return g; }

export function lay3(k, { geo, shade }, col, pos = [0, 0, 0], rot = [0, 0, 0]) { const p = part(geo, col, pos, rot); if (shade) shadeIn({ geometry: p }, shade); k.parts.push(p); return p; }

// ---------------------------------------------------------------- strips round an opening [x0, x1, y0, y1], its top bowed up by `rise`. P: [how far out from its edge, z, which way it faces (out, forward), how dark]; s: 1 the front, -1 the back
const NARC = 8, bow = ([x0, x1, , y1], rise) => { const cx = (x0 + x1) / 2, X = (x1 - x0) / 2, R = rise ? (X * X + rise * rise) / (2 * rise) : 0, cy = y1 - R; return (u, o) => { const x = u * (X + o); return rise ? [cx + x, cy + Math.sqrt((R + o) * (R + o) - x * x)] : [cx + x, y1 + o]; }; };
function rim(G, box, P, s = 1, rise = 0) { const [x0, x1, y0] = box, up = bow(box, rise), N = rise ? NARC : 1;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], V = (q, x, y, dx, dy) => [[x, y, s * q[1]], [dx * q[2], dy * q[2], s * q[3]], q[4] === undefined ? 1 : q[4]], ya = up(1, a[0])[1], yb = up(1, b[0])[1];
    G.quad(V(a, x0 - a[0], y0 - a[0], 0, -1), V(a, x1 + a[0], y0 - a[0], 0, -1), V(b, x1 + b[0], y0 - b[0], 0, -1), V(b, x0 - b[0], y0 - b[0], 0, -1));
    G.quad(V(a, x0 - a[0], y0 - a[0], -1, 0), V(a, x0 - a[0], ya, -1, 0), V(b, x0 - b[0], yb, -1, 0), V(b, x0 - b[0], y0 - b[0], -1, 0)); G.quad(V(a, x1 + a[0], y0 - a[0], 1, 0), V(a, x1 + a[0], ya, 1, 0), V(b, x1 + b[0], yb, 1, 0), V(b, x1 + b[0], y0 - b[0], 1, 0));
    for (let j = 0; j < N; j++) { const q = [j, j + 1].map(m => { const u = m / N * 2 - 1, p = up(u, a[0]), r = up(u, b[0]), l = u * (rise ? 0.35 : 0); return [V(a, p[0], p[1], l, 1), V(b, r[0], r[1], l, 1)]; }); G.quad(q[0][0], q[1][0], q[1][1], q[0][1]); } } }
// the flat of a frame [X0, X1, Y0, Y1] at z, with holes cut in it ([x0, x1, y0, y1, rise])
function face(G, [X0, X1, Y0, Y1], holes, z, s = 1, shade = 1) { const F = (x, y) => [[x, y, s * z], [0, 0, s], shade], uniq = (L, a, b) => [...new Set([a, b, ...L].map(v => Math.round(Math.min(b, Math.max(a, v)) * 1e5) / 1e5))].sort((p, q) => p - q), xs = uniq(holes.flatMap(h => [h[0], h[1]]), X0, X1), ys = uniq(holes.flatMap(h => [h[2], h[3]]), Y0, Y1);
  for (let j = 0; j < ys.length - 1; j++) { const y = (ys[j] + ys[j + 1]) / 2; let from = null; for (let i = 0; i < xs.length; i++) { const x = (xs[i] + xs[i + 1]) / 2, solid = i < xs.length - 1 && !holes.some(h => x > h[0] && x < h[1] && y > h[2] && y < h[3]); if (solid && from === null) from = xs[i]; if (!solid && from !== null) { G.quad(F(from, ys[j]), F(xs[i], ys[j]), F(xs[i], ys[j + 1]), F(from, ys[j + 1])); from = null; } } }
  for (const h of holes) if (h[4]) { const up = bow(h, h[4]); for (let j = 0; j < NARC; j++) { const p = up(j / NARC * 2 - 1, 0), q = up((j + 1) / NARC * 2 - 1, 0); G.quad(F(p[0], p[1]), F(q[0], q[1]), F(q[0], h[3]), F(p[0], h[3])); } } }
const grown = ([a, b, c, d], o) => [a - o, b + o, c - o, d + o];

export function upvc(outer, cells, { T = 0.035, sash = [], back = true, leaf: door = false } = {}) { const G = new Shape(), S = new Shape(), up = 0.009, H = [];
  const bead = (t) => [[0, 0.0070, -1, 0.3, 0.72], [0.0010, 0.0092, -0.8, 0.6, 0.92], [0.0110, T - 0.0150, -0.62, 0.78], [0.0130, T - 0.0140, 0, 1], [0.0148, T - 0.0140, 0, 1, 0.78], [0.0154, T - 0.0128, -1, 0.2, 0.72], [0.0154, t - 0.0045, -1, 0.15, 0.96], [0.0168, t - 0.0012, -0.6, 0.8], [0.0200, t, 0, 1]];
  for (const s of back ? [1, -1] : [1]) { cells.forEach((c, i) => { const o = sash.includes(i) ? 0.0310 : 0.0200, t = sash.includes(i) ? T + up : T; rim(G, c, bead(t), s); H.push(grown(c, o));
      if (sash.includes(i)) rim(G, c, [[0.0200, t, 0, 1], [0.0288, t, 0, 1], [0.0303, t - 0.0012, 0.6, 0.8], [0.0310, t - 0.0040, 1, 0.1], [0.0310, T, 1, 0.1, 0.70]], s);
      rim(S, c, [[-0.0034, 0.0016, -0.8, 0.6], [-0.0022, 0.0064, -0.6, 0.8], [0.0006, 0.0082, 0, 1]], s); }); face(G, door ? grown(outer, -0.002) : outer, H.splice(0), T, s); }
  if (door) leaf(G, outer[1], outer[3], T, 0.002);      // (one with edges you can see: a door, a screen's end)
  const g = G.done(); g.seal = S.done(); return g; }

export function catchHandle() { const G = new Shape(); G.add(eased(0.108, 0.024, 0.010, 0.003), 0, 0, 0.005); const n = new THREE.CylinderGeometry(0.0085, 0.0100, 0.026, 12, 1, true); n.rotateX(PI / 2); G.add(n, -0.030, 0, 0.022); G.add(eased(0.030, 0.020, 0.014, 0.0045), -0.030, 0, 0.034); G.add(eased(0.112, 0.0165, 0.0115, 0.0042), 0.022, -0.0015, 0.0365); return G.done(); }

const ARC = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; });
// a shape drawn along x: its outline [z, y, how it faces z, y], its two ends closed
function along(G, P, len, ends = true) { for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], v = (s, p) => [[s * len / 2, p[1], p[0]], [0, p[3], p[2]]]; G.quad(v(-1, a), v(1, a), v(1, b), v(-1, b)); }
  if (ends) for (const s of [-1, 1]) for (let i = 1; i < P.length - 2; i += 1) { const v = (p) => [[s * len / 2, p[1], p[0]], [s, 0, 0]]; G.quad(v(P[0]), v(P[i]), v(P[i + 1]), v(P[i + 1])); } }
export function sillBoard(len, d, t = 0.025) { const G = new Shape(), r = Math.min(0.009, t * 0.45); along(G, [[0, -t, 0, -1], [d - r, -t, 0, -1], ...ARC(d - r, -t + r, r, -90, 0, 3), ...ARC(d - r, -r, r, 0, 90, 3), [0, 0, 0, 1]], len); return G.done(); }

// ---------------------------------------------------------------- a moulded door: the stiles and rails flat, a hollow and an ogee down into each panel, the panel standing up again in the middle of it
function leaf(G, X, Y, T, r) { const R = [[r, -T, 0, -1], [r * 0.293, r * 0.293 - T, 0.7071, -0.7071], [0, r - T, 1, 0], [0, T - r, 1, 0], [r * 0.293, T - r * 0.293, 0.7071, 0.7071], [r, T, 0, 1]];
  for (let i = 0; i < 5; i++) { const [a, za, sa, ca] = R[i], [b, zb, sb, cb] = R[i + 1]; for (const s of [-1, 1]) { G.quad([[s * (X - a), a - Y, za], [s * sa, 0, ca]], [[s * (X - a), Y - a, za], [s * sa, 0, ca]], [[s * (X - b), Y - b, zb], [s * sb, 0, cb]], [[s * (X - b), b - Y, zb], [s * sb, 0, cb]]);
      G.quad([[a - X, s * (Y - a), za], [0, s * sa, ca]], [[X - a, s * (Y - a), za], [0, s * sa, ca]], [[X - b, s * (Y - b), zb], [0, s * sb, cb]], [[b - X, s * (Y - b), zb], [0, s * sb, cb]]); } } }
export function roomDoor(w, h, t, { panels, r = 0.002 } = {}) { const G = new Shape(), X = w / 2, Y = h / 2, T = t / 2, L = panels || [[-X + 0.08, X - 0.08, h * 0.52 - Y, h * 0.92 - Y, 0.075], [-X + 0.08, X - 0.08, h * 0.07 - Y, h * 0.45 - Y, 0]]; leaf(G, X, Y, T, r);
  const P = [[0, T, 0, 1], [-0.0018, T - 0.0004, -0.45, 0.9], [-0.0060, T - 0.0040, -0.85, 0.52, 0.95], [-0.0098, T - 0.0072, -0.35, 0.94, 0.86], [-0.0130, T - 0.0078, 0.05, 1, 0.80], [-0.0170, T - 0.0074, 0.24, 0.97, 0.90], [-0.0330, T - 0.0030, 0.24, 0.97], [-0.0360, T - 0.0024, 0, 1]];
  for (const s of [1, -1]) { for (const p of L) { rim(G, p, P, s, p[4]); const o = -0.0360, up = bow(p, p[4]), N = p[4] ? NARC : 1, F = (x, y) => [[x, y, s * (T - 0.0024)], [0, 0, s]]; for (let j = 0; j < N; j++) { const a = up(j / N * 2 - 1, o), b = up((j + 1) / N * 2 - 1, o); G.quad(F(a[0], p[2] - o), F(b[0], p[2] - o), F(b[0], b[1]), F(a[0], a[1])); } } face(G, [-X + r, X - r, -Y + r, Y - r], L, T, s); } return G.done(); }

// ---------------------------------------------------------------- tellies
export function telly(w, h, zs) { const G = new Shape(), X = w / 2 + 0.015, Y = h / 2 + 0.015, f = zs + 0.0036, T = 0.0125, L = new Shape(), open = [-w / 2 + 0.003, w / 2 - 0.003, -h / 2 + 0.003, h / 2 - 0.003], O = 0.0012; leaf(L, X, Y, T, 0.0035); G.add(L.done().geo, 0, 0, f - T);
  rim(G, open, [[0, zs + 0.0014, -1, 0.2, 0.6], [0.0003, f - 0.0005, -0.8, 0.6, 0.9], [O, f, 0, 1]]); face(G, [-X + 0.0035, X - 0.0035, -Y + 0.0035, Y - 0.0035], [grown(open, O)], f);
  const b = f - T * 2; G.add(eased(w * 0.62, h * 0.56, Math.max(0.01, b - 0.006), 0.004), 0, -h * 0.10, b / 2 + 0.004); G.add(eased(0.30, 0.20, 0.010, 0.002), 0, 0, 0.005);      // (the works in a box behind it, the bracket on the wall)
  G.add(eased(0.052, 0.0075, 0.010, 0.0022), 0, -Y - 0.0032, f - 0.012); return G.done(); }      // (and what the remote points at, under the middle)
export function soundbar(w, h, d) { const C = new Shape(), G = new Shape(), r = Math.min(0.016, h * 0.3), sec = (g) => [[0.002, -h / 2 - g, 0, -1], [d - r, -h / 2 - g, 0, -1], ...ARC(d - r, -h / 2 + r, r + g, -90, 0, 4), ...ARC(d - r, h / 2 - r, r + g, 0, 90, 4), [0.002, h / 2 + g, 0, 1]]; along(C, sec(0), w - 0.030, false);
  for (const s of [-1, 1]) { const E = new Shape(); along(E, sec(0.0007), 0.015); G.add(E.done().geo, s * (w / 2 - 0.0075)); }
  G.add(eased(0.150, 0.0024, 0.030, 0.0010), 0, h / 2 + 0.0008, d * 0.52); for (let i = 0; i < 4; i++) { const g = new THREE.CylinderGeometry(0.0062, 0.0068, 0.0020, 14); G.add(g, (i - 1.5) * 0.030, h / 2 + 0.0028, d * 0.52); } G.add(eased(0.036, 0.010, 0.0016, 0.0006), w / 2 - 0.075, -h / 2 + 0.017, d + 0.0002);
  return { cloth: C.done(), hard: G.done() }; }

// ---------------------------------------------------------------- a panel radiator w x h: its front pressed into upright ribs that die away at the top and bottom, the grille along the top, its two ends. z 0: the wall, y 0: its foot
export function radiator(w, h, n = Math.max(6, Math.round(w / 0.054))) { const G = new Shape(), D = new Shape(), p = w / n, zf = 0.086, out = 0.0092, X = w / 2 - 0.002, B = [0.040, 0.026], Y0 = 0.016, Y3 = h - 0.034;
  const f = (x0, x1, y0, y1) => G.quad([[x0, y0, zf], [0, 0, 1]], [[x1, y0, zf], [0, 0, 1]], [[x1, y1, zf], [0, 0, 1]], [[x0, y1, zf], [0, 0, 1]]); f(-X, X, 0, Y0); f(-X, X, Y3, h - 0.004);
  const U = [[-0.14, 0, 0.30, 0.90], [0.14, 0, 0.30, 0.90], [0.35, 1, 0.42, 1], [0.65, 1, -0.42, 1], [0.86, 0, -0.30, 0.90]], R = [[Y0, 0, 0], [Y0 + B[0], 1, 0], [Y3 - B[1], 1, 0], [Y3, 0, 0]];
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { let a = U[j], b = U[j + 1]; const at = (q) => Math.min(X, Math.max(-X, -w / 2 + (i + q[0]) * p)); if (i === 0 && j === 0) a = [0, 0, 0, 1];
      const v = (q, k, first) => { const [y, r] = R[k], flat = q[1] === 0, tilt = first ? 0.30 : -q[2]; return [[at(q), y, zf + out * q[1] * r], [r ? tilt : 0, q[1] && !r ? 0 : q[1] ? (k === 1 ? -0.10 : 0.14) : 0, 1], r && flat ? q[3] : 1]; };
      for (let k = 0; k < 3; k++) G.quad(v(a, k, j === 0 && i > 0), v(b, k), v(b, k + 1), v(a, k + 1, j === 0 && i > 0)); }
  { const a = X, x = -w / 2 + (n - 0.14) * p; f(x, a, Y0, Y3); }
  // the grille: long slots with the dark under them
  const m = Math.max(2, Math.round(w / 0.13)), S = w / m, H = []; for (let i = 0; i < m; i++) for (const r of [-1, 0, 1]) H.push([-w / 2 + i * S + 0.011, -w / 2 + (i + 1) * S - 0.011, r * 0.0165 - 0.0046, r * 0.0165 + 0.0046]); const T = new Shape(), t = 0.006; face(T, [-w / 2 + 0.003, w / 2 - 0.003, -0.034, 0.034], H, 0); const g = T.done().geo; g.rotateX(-PI / 2); G.add(g, 0, h + 0.010, 0.063);
  along(G, [[0.026, h - 0.008, 0, -1], [0.026, h - 0.008, -1, 0], [0.026, h + 0.007, -1, 0], [0.029, h + 0.010, -0.3, 1]], w - 0.001, false); along(G, [[0.097, h + 0.010, 0.3, 1], [0.0995, h + 0.0085, 0.8, 0.7], [0.1000, h + 0.006, 1, 0], [0.1000, h - 0.007, 1, 0], [0.0985, h - 0.008, 0.2, -1], [0.086, h - 0.008, 0, -1]], w - 0.001, false);
  for (const s of [-1, 1]) { G.add(eased(0.005, h + 0.0135, 0.070, 0.0018), s * (w / 2 - 0.0015), h / 2 + 0.0022, 0.064); }
  D.quad(...[[-X, -0.03], [X, -0.03], [X, 0.03], [-X, 0.03]].map(([x, z]) => [[x, h + 0.010 - t, 0.063 + z], [0, 1, 0]])); D.quad(...[[-X, 0.004], [X, 0.004], [X, h - 0.01], [-X, h - 0.01]].map(([x, y]) => [[x, y, 0.034], [0, 0, 1]]));
  const r = G.done(); r.dark = D.done(); return r; }

// AN ELECTRIC FIRE'S FLAMES: tongues of light worked out dot by dot, swaying and thinning as they go up, added to the dark behind them (so the logs show through)
let FLAME = null, lighting = null;
const flamePic = () => { if (!lighting) lighting = flaming(); while (!FLAME) lighting.next(); return FLAME; };
export async function flamesAhead(rest) { if (!lighting) lighting = flaming(); while (!FLAME) { lighting.next(); await rest(); } }
function* flaming() { const W = 448, H = 176, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const G = Array.from({ length: 1024 }, rnd), nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (m, n) => G[((m & 31) + (n & 31) * 32)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  const N = 19, T = Array.from({ length: N }, (_, i) => { const x = (i + 0.5) / N, mid = 1 - Math.abs(x - 0.5) * 0.7; return { x: x + (rnd() - 0.5) * 0.03, h: (0.34 + 0.62 * rnd()) * mid, w: 0.020 + 0.022 * rnd(), a: 0.012 + 0.02 * rnd(), p: rnd() * 6.3, f: 3 + rnd() * 4 }; });
  const RAMP = [[0, 0, 0, 0], [0.18, 70, 12, 2], [0.42, 205, 62, 8], [0.66, 255, 140, 28], [0.86, 255, 206, 92], [1, 255, 240, 178]], col = (q, k) => { for (let i = 1; i < RAMP.length; i++) if (q <= RAMP[i][0]) { const a = RAMP[i - 1], b = RAMP[i], t = (q - a[0]) / (b[0] - a[0]); return a[k] + (b[k] - a[k]) * t; } return RAMP[5][k]; };
  // (row: how wide each tongue is at this height, how far over it's swayed, how thin it's gone. The same all along the row, so it's only worked out once for each)
  for (let y = 0; y < H; y++) { const v = 1 - (y + 0.5) / H, row = []; for (const t of T) { const e = v / t.h; if (e < 1) row.push(t.x, t.a * Math.sin(v * t.f + t.p) * v * 1.6, t.w * (0.35 + 0.65 * Math.min(1, e * 6)) * Math.pow(1 - e, 0.62), Math.pow(1 - e, 0.40)); } if (y % 8 === 7) yield;
   for (let x = 0; x < W; x++) { const u = (x + 0.5) / W, uu = u + (nz(u * 26, v * 5) - 0.5) * 0.030 * v; let dark = 1;
    for (let i = 0; i < row.length; i += 4) { const d = Math.abs(uu - row[i] - row[i + 1]) / row[i + 2]; if (d < 1) dark *= 1 - 0.80 * Math.pow(1 - d * d, 1.3) * row[i + 3]; }
    const lick = 0.62 + 0.55 * nz(uu * 60, v * 7 + 9) * (0.6 + 0.4 * nz(uu * 130, v * 12)), base = 0.30 * Math.exp(-v * 9), side = Math.min(1, Math.min(u, 1 - u) * 14), q = Math.max(0, Math.min(1, ((1 - dark) * lick * 1.12 + base) * side)), o = (y * W + x) * 4; D[o] = col(q, 1); D[o + 1] = col(q, 2); D[o + 2] = col(q, 3); D[o + 3] = 255; } }
  g.putImageData(im, 0, 0); FLAME = new THREE.CanvasTexture(c); FLAME.colorSpace = THREE.SRGBColorSpace; FLAME.userData.keep = true; }
export function flames(w, h) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: flamePic(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  return { mesh, update(t) { const a = Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.03 + Math.sin(t * 3.1) * 0.04; mesh.scale.y = 1 + a; const c = 0.93 + a * 0.8; mesh.material.color.setRGB(c, c, c); } }; }

// (bits of paper that go round with a door: kit.js's labels, a picture and a drawing each. Their pictures are put on one sheet, side by side, and their shapes joined)
export function oneSheet(group, L) { if (L.length < 2) return; const gap = 8, cv = document.createElement('canvas'); let W = 0, H = 0, x = 0, y = 0, row = 0; const at = L.map(m => { const c = m.material.map.image; if (x + c.width > 2048) { x = 0; y += row + gap; row = 0; } const r = [x, y, c.width, c.height]; x += c.width + gap; row = Math.max(row, c.height); W = Math.max(W, r[0] + r[2]); H = Math.max(H, y + row); return r; });
  cv.width = W; cv.height = H; const g = cv.getContext('2d'), P = [], N = [], U = [], I = [];
  L.forEach((m, i) => { const [ax, ay, w, h] = at[i], q = m.geometry.attributes, n = P.length / 3, v = new THREE.Vector3(); g.drawImage(m.material.map.image, ax, ay); m.updateMatrix(); for (let j = 0; j < q.position.count; j++) { v.fromBufferAttribute(q.position, j).applyMatrix4(m.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q.normal, j).transformDirection(m.matrix); N.push(v.x, v.y, v.z); U.push((ax + q.uv.getX(j) * w) / W, 1 - (ay + (1 - q.uv.getY(j)) * h) / H); } for (const j of m.geometry.index.array) I.push(n + j); });
  const t = new THREE.CanvasTexture(cv), a = L[0].material, o = L[0].material.map; t.colorSpace = o.colorSpace; t.anisotropy = o.anisotropy; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I);
  const m = new THREE.Mesh(G, a); a.map = t; m.receiveShadow = L[0].receiveShadow; for (const q of L) { q.removeFromParent(); if (q.material !== a) { q.material.map.dispose(); q.material.dispose(); } } o.dispose(); group.add(m); return m; }

// (the glass in a door that drops down is a flat sheet, and laid flat all of it caught the same bright window at once: it went white from edge to edge. What it
// mirrors is worked out as if it leaned a bit, so that goes over your head)
export function leanGlass(group, a = 0.2, axis = 'X') { const R = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4()['makeRotation' + axis](a)); for (const o of group.children) if (o.isMesh && o.material.transparent && o.geometry.attributes.normal) { const g = o.geometry = o.geometry.clone(); g.userData.keep = true; g.attributes.normal.applyNormalMatrix(R); } }
