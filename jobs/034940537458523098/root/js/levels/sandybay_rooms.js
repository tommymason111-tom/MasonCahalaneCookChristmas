// Sandy Bay, room by room from the family's own photos: the front-door entry (the white door with its crescent of smoky
// glass, the grey eyelet curtain drawn back and tied, the slatted screen through to the dining table, the sliding
// cupboard, the shoes by the door), the inner hall (oak doors, the little mirrored table, the airing cupboard) and the
// main bathroom (the bath along the dark tiles, the toilet behind the door, the basin beside it, the two tall windows).
// Vertex-coloured pieces go into the Kit (merged); the textured and the shiny ones (oak doors, curtain fabric, tiles,
// mirrors, chrome) go into the level's Bag by key, one draw each for the whole house. Built at floor level (y = 0).
import * as THREE from 'three';
import { louvres } from './joinery.js';
import { silvery } from './mirrors.js';
import { step } from '../pace.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, sph } from '../geo.js';
import { bulb } from './sandybay_props.js';
import { has, stand, instead, hollowed } from './stand.js';
import { dress } from './wearing.js';
import * as TX from './sandybay_tex.js';

export const rbox = (w, h, d, r = 0.03, seg = 3) => { const __t = performance.now(), __g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); globalThis.__w && __w.add('rbox', __t); return __g; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const xf = (g, pos, rot, scl) => { g.applyMatrix4(_m.compose(_v.set(...(pos || [0, 0, 0])), _q.setFromEuler(_e.set(...(rot || [0, 0, 0]))), _s.set(...(scl || [1, 1, 1])))); return g; };
// a shiny / textured piece into the bag: keeps (or adds) UVs
export function bag(...a) { const t = performance.now(); bag0(...a); __w.add('bag', t); }
function bag0(W, key, g, pos, rot, scl) {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  if (!g.attributes.normal) g.computeVertexNormals();
  W.add(key, xf(g, pos, rot, scl));
}
export const chromeBox = (W, w, h, d, x, y, z, rot) => bag(W, 'chrome', new THREE.BoxGeometry(w, h, d), [x, y, z], rot);
export const chromeCyl = (W, r, h, x, y, z, rot, seg = 12) => bag(W, 'chrome', new THREE.CylinderGeometry(r, r, h, seg), [x, y, z], rot);
// a geometry turned inside out (a bowl / bath seen from inside): winding and normals flipped
export function inside(g) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position.array, n = g.attributes.normal.array;
  for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) { const a = i + 3 + j, b = i + 6 + j; [p[a], p[b]] = [p[b], p[a]]; [n[a], n[b]] = [n[b], n[a]]; }
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  return g;
}
// a piece in a local frame (u along `dir`, y up, n off its face) -> world: the basis for doors and anything at an angle
export const basis = (hx, hz, ang) => { const dx = Math.cos(ang), dz = Math.sin(ang); return new THREE.Matrix4().makeBasis(_v.set(dx, 0, dz).clone(), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dz, 0, dx)).setPosition(hx, 0, hz); };
export const P = (k, g, col, M) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M); k.parts.push(part(g, col)); };
const local = (g, x, y, z, rot) => xf(g, [x, y, z], rot || [0, 0, 0]);

// ---------------------------------------------------------------- doors
// AN OAK INTERNAL DOOR (Palermo style: light oak veneer, a groove down each side and seven across between them, a
// brushed chrome lever on a round rose each side, three chrome hinges), hinged at (hx, hz), its leaf running at angle
// ang (radians in x-z: 0 = +x, PI/2 = +z) from the hinge, w wide
// (the leaf: its edges just taken off, and its lines cut in as V grooves: one down each side, seven across between them)
function grooved(w, h, t) { const T = t / 2, r = 0.002, e = 0.0036, b = 0.0008, dp = 0.0030, xa = 0.13 * w, xb = 0.87 * w, y0 = 0.15, y1 = h - 0.15, pos = [], nor = [], uv = [], hu = w * 7.3 % 1;
  const quad = (A, side) => { const u = [0, 1, 2].map(i => A[1][i] - A[0][i]), v = [0, 1, 2].map(i => A[3][i] - A[0][i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); for (const i of [0, 1, 2, 0, 2, 3]) { const p = A[i]; pos.push(...p); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(side === 1 ? p[2] + hu : p[0] + hu, side === 2 ? p[2] + 0.4 : p[1]); } };
  for (const s of [1, -1]) { const Q = (a, c, z0, z1, z2, z3) => { const A = [[a[0], a[1], s * z0], [c[0], a[1], s * z1], [c[0], c[1], s * z2], [a[0], c[1], s * z3]]; quad(s > 0 ? A : [A[1], A[0], A[3], A[2]], 0); }, F = (x0, ya, x1, yb) => Q([x0, ya], [x1, yb], T, T, T, T);
    F(r, r, xa - e, h - r); F(xb + e, r, w - r, h - r); F(xa - e, r, xb + e, y0); F(xa - e, y1, xb + e, h - r);
    for (const x of [xa, xb]) { Q([x - e, y0], [x - b, y1], T, T - dp, T - dp, T); Q([x + b, y0], [x + e, y1], T - dp, T, T, T - dp); }
    for (let i = 0; i < 8; i++) { const a = y0 + (y1 - y0) * i / 8, c = y0 + (y1 - y0) * (i + 1) / 8; F(xa + e, a + (i ? e : 0), xb - e, c - (i < 7 ? e : 0)); if (i) { Q([xa + e, a - e], [xb - e, a - b], T, T, T - dp, T - dp); Q([xa + e, a + b], [xb - e, a + e], T - dp, T - dp, T, T); } }
    const O = [[0, 0], [w, 0], [w, h], [0, h]], I = [[r, r], [w - r, r], [w - r, h - r], [r, h - r]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, A = [[...O[i], s * (T - r)], [...O[j], s * (T - r)], [...I[j], s * T], [...I[i], s * T]]; quad(s > 0 ? A : [A[1], A[0], A[3], A[2]], 0); } }
  const R = T - r; quad([[0, 0, -R], [0, 0, R], [0, h, R], [0, h, -R]], 1); quad([[w, 0, R], [w, 0, -R], [w, h, -R], [w, h, R]], 1); quad([[0, h, R], [w, h, R], [w, h, -R], [0, h, -R]], 2); quad([[0, 0, -R], [w, 0, -R], [w, 0, R], [0, 0, R]], 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; }
export function oakDoor({ k, W }, hx, hz, ang, w, { h = 2.03, t = 0.04, turn = false } = {}) {
  const M = basis(hx, hz, ang), G = 0x5a3c18, REAL = has(DOORSET);
  { const g = grooved(w, h, t); g.applyMatrix4(M); bag(W, 'oakDoor', g); P(k, new THREE.BoxGeometry(w - 0.008, h - 0.008, t - 0.0056).translate(w / 2, h / 2, 0), G, M); }      // (and the dark line down in the bottom of its grooves)
  for (const s of [-1, 1]) {
    if (REAL) continue;      // (its levers and hinges: doorSet below)
    // the lever on its rose (and a thumb-turn / escutcheon under it)
    const ux = w - 0.07;
    { const g = new THREE.CylinderGeometry(0.027, 0.027, 0.012, 16); g.rotateX(Math.PI / 2); g.translate(ux, 1.02, s * (t / 2 + 0.006)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    { const g = new THREE.CylinderGeometry(0.009, 0.009, 0.05, 8); g.rotateX(Math.PI / 2); g.translate(ux, 1.02, s * (t / 2 + 0.03)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    { const g = new THREE.BoxGeometry(0.13, 0.018, 0.018); g.translate(ux - 0.065, 1.02, s * (t / 2 + 0.052)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    { const g = new THREE.CylinderGeometry(0.02, 0.02, 0.008, 14); g.rotateX(Math.PI / 2); g.translate(ux, 0.9, s * (t / 2 + 0.004)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    P(k, new THREE.BoxGeometry(turn ? 0.03 : 0.008, turn ? 0.008 : 0.02, 0.006).translate(ux, 0.9, s * (t / 2 + 0.009)), 0x2a2a2a, M); }
  if (!REAL) for (const y of [0.22, 1.0, 1.8]) { const g = new THREE.BoxGeometry(0.012, 0.1, t + 0.012); g.translate(0.004, y, 0); g.applyMatrix4(M); bag(W, 'chrome', g); }
}
// its levers (both faces), and its three hinges, on the leaf that swings (what door() or opener() gave back). side: which face its hinges' knuckles are on
const DOORSET = ['sc-lever', 'sc-hinge'], PLATES = ['sc-plate', 'sc-plate-w', 'sc-letterbox', 'sc-hinge-w'];
export const plated = () => has(PLATES);
export function doorSet(leaf, ang, w, side, { t = 0.04 } = {}) {
  const m = basis(0, 0, ang); return dress(leaf, [['sc-lever', w - 0.07, 1.02, t / 2, 0, { m }], ['sc-lever', w - 0.07, 1.02, -t / 2, Math.PI, { m, flip: true }], ...[0.22, 1.0, 1.8].map(y => ['sc-hinge', 0, y, side * (t / 2 + 0.002), -Math.PI / 2, { m, flip: side < 0 }])], false);
}
// a uPVC door's: its lever on a long plate (y up it, back from the free edge), its hinges on the face that's outside (side), a letterbox. white: the back door's
export function plateSet(leaf, ang, w, side, { t = 0.07, back = 0.075, y = 1.06, white = false, box = null, hinges = [0.3, 1.05, 1.8] } = {}) {
  if (!plated()) return false; const m = basis(0, 0, ang), L = [];
  for (const s of [1, -1]) { const f = [s * t / 2, s > 0 ? 0 : Math.PI, { m, flip: s < 0 }]; L.push([white ? 'sc-plate-w' : 'sc-plate', w - back, y, ...f]); if (box) L.push(['sc-letterbox', box[0], box[1], ...f]); }
  for (const hy of hinges) L.push(['sc-hinge-w', 0.004, hy, side * t / 2, side > 0 ? 0 : Math.PI, { m, flip: side < 0 }]);
  return dress(leaf, L, false);
}
// THE FRONT DOOR'S LEAF: white uPVC, a raised moulding line, a tall CRESCENT of dark smoky obscure glass along its hinge
// side in a wide brushed stainless surround, a chrome lever and lock, a brushed steel letterbox low down
export function frontDoor({ k, W }, hx, hz, ang, w, { h = 2.02, t = 0.07 } = {}) {
  const M = basis(hx, hz, ang), WHITE = 0xf6f6f4, STEEL = 0xb4b8ba, SMOKE = 0x1f2426;
  P(k, new THREE.BoxGeometry(w, h, t).translate(w / 2, h / 2, 0), WHITE, M);
  // the crescent (u from the hinge, in metres): tips toward the hinge side, bulging toward the handle
  const cres = (T, B, L, Mi) => { const s = new THREE.Shape(), c1 = [2 * L[0] - (T[0] + B[0]) / 2, 2 * L[1] - (T[1] + B[1]) / 2], c2 = [2 * Mi[0] - (T[0] + B[0]) / 2, 2 * Mi[1] - (T[1] + B[1]) / 2];
    s.moveTo(T[0], T[1]); s.quadraticCurveTo(c1[0], c1[1], B[0], B[1]); s.quadraticCurveTo(c2[0], c2[1], T[0], T[1]); return s; };
  const hs = h / 2.03, pt = (a, y) => [a * w, y * hs];
  const rim = cres(pt(0.065, 1.875), pt(0.43, 0.145), pt(0.845, 1.0), pt(0.305, 0.98));
  // (smoked glass, not a hole: it's got the sky in it, paler toward the top, darker from about head height down where it's the garden across the way, and a soft slant of light over it)
  const pane = (s) => { const T = pt(0.1, 1.82), B = pt(0.4, 0.2), side = (Q) => [2 * Q[0] - (T[0] + B[0]) / 2, 2 * Q[1] - (T[1] + B[1]) / 2], c1 = side(pt(0.79, 1.0)), c2 = side(pt(0.37, 0.98)), at = (c, q, i) => (1 - q) * (1 - q) * T[i] + 2 * q * (1 - q) * c[i] + q * q * B[i], R = 30, C = 7, v = [], ix = [];
    for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) { const q = r / R, f = c / C; v.push(at(c2, q, 0) * (1 - f) + at(c1, q, 0) * f, at(c2, q, 1) * (1 - f) + at(c1, q, 1) * f, s * (t / 2 + 0.004)); }
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const a = r * (C + 1) + c, b = a + C + 1; ix.push(...(s > 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); const flat = g.toNonIndexed(), at0 = flat.attributes.position.array.slice(); P(k, flat, SMOKE, M);
    const col = k.parts[k.parts.length - 1].attributes.color, lo = new THREE.Color(0x2b2a28), mid = new THREE.Color(0x5c5a56), hi = new THREE.Color(0x9d988f), x = new THREE.Color(), ss = THREE.MathUtils.smoothstep; for (let i = 0; i < col.count; i++) { const X = at0[i * 3], Y = at0[i * 3 + 1] / hs, d = X * 0.8 + Y; x.copy(lo).lerp(mid, ss(Y, 0.7, 1.3)).lerp(hi, ss(Y, 1.2, 1.85) * 0.8).lerp(hi, 0.42 * ss(d, 1.18, 1.3) * (1 - ss(d, 1.42, 1.56))); col.setXYZ(i, x.r, x.g, x.b); } };
  const mirrorShape = (sh) => { const pts = sh.getPoints(40).map(p => new THREE.Vector2(-p.x, p.y)); return new THREE.Shape(pts); };
  for (const s of [-1, 1]) {
    const face = (shape, off, col) => { const g = new THREE.ShapeGeometry(s > 0 ? shape : mirrorShape(shape), 40); if (s < 0) g.rotateY(Math.PI); g.translate(0, 0, s * (t / 2 + off)); P(k, g, col, M); };
    face(rim, 0.002, STEEL); pane(s);
    // the raised moulding round the leaf's face
    const n = s * (t / 2 + 0.003), ml = 0xe6e6e3;
    P(k, new THREE.BoxGeometry(w - 0.16, 0.012, 0.004).translate(w / 2, h - 0.08, n), ml, M); P(k, new THREE.BoxGeometry(w - 0.16, 0.012, 0.004).translate(w / 2, 0.08, n), ml, M);
    for (const u of [0.08, w - 0.08]) P(k, new THREE.BoxGeometry(0.012, h - 0.16, 0.004).translate(u, h / 2, n), ml, M);
    // lever, lock, letterbox (made properly: plateSet above)
    if (plated()) continue; const ux = w - 0.075;
    { const g = new THREE.BoxGeometry(0.035, 0.22, 0.012); g.translate(ux, 1.0, s * (t / 2 + 0.006)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    { const g = new THREE.BoxGeometry(0.13, 0.02, 0.02); g.translate(ux - 0.06, 1.06, s * (t / 2 + 0.04)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    { const g = new THREE.CylinderGeometry(0.01, 0.01, 0.03, 8); g.rotateX(Math.PI / 2); g.translate(ux, 1.06, s * (t / 2 + 0.025)); g.applyMatrix4(M); bag(W, 'chrome', g); }
    P(k, new THREE.BoxGeometry(0.012, 0.03, 0.004).translate(ux, 0.95, s * (t / 2 + 0.013)), 0x2a2a2a, M);
    P(k, new THREE.BoxGeometry(0.3, 0.07, 0.008).translate(w * 0.7, 0.27, s * (t / 2 + 0.004)), STEEL, M); P(k, new THREE.BoxGeometry(0.26, 0.012, 0.004).translate(w * 0.7, 0.27, s * (t / 2 + 0.009)), 0x5a5e60, M);
  }
  if (!plated()) for (const y of [0.3, 1.05, 1.8]) P(k, new THREE.BoxGeometry(0.03, 0.12, t + 0.02).translate(-0.008, y, 0), 0xf0f0ee, M);    // white uPVC hinges
}

// ---------------------------------------------------------------- fabric
// A CURTAIN DRAWN BACK AND TIED: grey eyelet fabric gathered at one end of its pole, deep soft eyelet folds at the top,
// pinched in by a thick rope tie-back, flaring and pooling a little on the floor. axis 'x' = the pole runs along x at
// z = c (nr = which way the room is from the wall); aw = the end it's drawn to, ua = the way back into the opening
export function drawnCurtain({ k, W }, { axis, c, nr, aw, ua, top = 2.2, tieY = 1.0, wTop = 0.3, wTie = 0.1, wBot = 0.34, folds = 6, pole = 0.09 }) {
  const S = 44, Tn = 40, pos = [], uv = [];
  const put = (a, y, off) => axis === 'x' ? [a, y, c + nr * off] : [c + nr * off, y, a];
  const width = (y) => { if (y >= tieY) { const f = Math.min(1, (y - tieY) / (top - tieY)); return wTie + (wTop - wTie) * Math.pow(f, 0.75); } const f = (tieY - y) / tieY; return wTie + (wBot - wTie) * Math.pow(Math.sin(f * Math.PI / 2), 0.8); };
  const amp = (y) => { if (y >= tieY) { const f = (y - tieY) / (top - tieY); return 0.022 + 0.05 * f * f; } const f = (tieY - y) / tieY; return 0.022 + 0.04 * f; };
  for (let j = 0; j <= Tn; j++) for (let i = 0; i <= S; i++) {
    const s = i / S, ph = s * folds * Math.PI * 2, yy = top - (top + 0.01) * (j / Tn);
    let y = j === 0 ? top + 0.025 + 0.03 * Math.cos(ph) : yy, off = pole + amp(Math.max(0, y)) * Math.sin(ph), wv = width(Math.max(0, Math.min(top, y)));
    if (j === Tn) { y = 0.006; off += 0.07 + 0.02 * Math.sin(ph * 0.5); wv += 0.05; }          // the hem pooling on the floor
    else if (j === Tn - 1) { off += 0.02; }
    pos.push(...put(aw + ua * (0.015 + s * wv), y, off)); uv.push(s * 1.5 / 0.5, y / 0.5);
  }
  const grid = (R) => { const I = []; for (let q = 0; q + 1 < R.length; q++) for (let i = 0; i < S; i++) { const a = R[q] * (S + 1) + i, b = a + 1, d = R[q + 1] * (S + 1) + i, e = d + 1; I.push(a, d, b, b, d, e); } return I; }, all = Array.from({ length: Tn + 1 }, (_, j) => j);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(grid(all)); g.computeVertexNormals();
  // (where the cloth hangs straight its rows add nothing: any that lies within 0.6 mm of the ones above and below it, and faces the same way, is left out. The light on it is still the whole cloth's)
  const N = g.attributes.normal.array, W1 = (S + 1) * 3, straight = (r, s) => { for (let j = r + 1; j < s; j++) { const v = (pos[j * W1 + 1] - pos[r * W1 + 1]) / (pos[s * W1 + 1] - pos[r * W1 + 1]); for (let i = 0; i < W1; i += 3) { let d = 0, n = 0; for (let c = 0; c < 3; c++) { const a = r * W1 + i + c, b = s * W1 + i + c, m = j * W1 + i + c; d += (pos[a] + (pos[b] - pos[a]) * v - pos[m]) ** 2; n += (N[a] + (N[b] - N[a]) * v - N[m]) ** 2; } if (d > 3.6e-7 || n > 0.006) return false; } } return true; };
  const rows = [0]; for (let r = 0; r < Tn;) { let s = r + 1; while (s < Tn && straight(r, s + 1)) s++; rows.push(r = s); } g.setIndex(grid(rows));
  bag(W, 'curtain', g);
  // the eyelets (chrome rings where the folds cross the pole)
  for (let f = 0; f < folds; f++) { const s = (f + 0.25) / folds, a = aw + ua * (0.015 + s * wTop), [x, , z] = put(a, 0, pole);
    const r = new THREE.TorusGeometry(0.024, 0.006, 6, 16); if (axis === 'x') r.rotateY(Math.PI / 2); bag(W, 'chrome', r, [x, top + 0.005, z]); }
  // the rope tie-back round the pinch, its hook on the wall, a tassel
  const RY = axis === 'x' ? (nr > 0 ? 0 : Math.PI) : nr * Math.PI / 2, TB = put(aw + ua * (0.015 + wTie / 2), tieY, pole);
  instead(k, 'sc-tieback', [...TB, RY], () => { const am = aw + ua * (0.015 + wTie / 2), [x, , z] = put(am, 0, pole), rope = new THREE.TorusGeometry(0.1, 0.016, 8, 28); rope.rotateX(Math.PI / 2);
    const sa = (wTie / 2 + 0.03) / 0.1, sd = 0.06 / 0.1; rope.scale(axis === 'x' ? sa : sd, 1, axis === 'x' ? sd : sa); k.parts.push(part(rope, 0xa29e95, [x, tieY, z]));
    const [hx, , hz] = put(aw + ua * 0.01, 0, pole); chromeCyl(W, 0.012, 0.05, hx, tieY + 0.02, hz, axis === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], 8);
    const [tx, , tz] = put(am + ua * (wTie / 2 + 0.02), 0, pole + 0.05);
    k.parts.push(part(sph(0.025, 8, 6), 0xa29e95, [tx, tieY - 0.06, tz])); k.parts.push(part(new THREE.CylinderGeometry(0.012, 0.04, 0.14, 10), 0x9a968d, [tx, tieY - 0.16, tz])); });
}
// a chrome curtain pole with ball finials across a span (axis 'x' = along x at z). nr: which way the room is from the wall it's on (its brackets go back to that, 0.09 off)
export function curtainPole({ k, W }, axis, c, a0, a1, y, nr = 0) {
  const FIN = nr && has('sc-finial'), cut = FIN ? 0.07 : 0, len = a1 - a0 - cut * 2, m = (a0 + a1) / 2;
  axis === 'x' ? chromeCyl(W, 0.014, len, m, y, c, [0, 0, Math.PI / 2], 12) : chromeCyl(W, 0.014, len, c, y, m, [Math.PI / 2, 0, 0], 12);
  if (FIN) { const ry = axis === 'x' ? (nr > 0 ? 0 : Math.PI) : nr * Math.PI / 2, R = axis === 'x' ? nr > 0 : nr < 0;      // (R: its right-hand end is the a1 one)
    for (const [a, right] of [[a1, R], [a0, !R]]) stand(k, 'sc-finial', ...(axis === 'x' ? [a, y, c - nr * 0.09] : [c - nr * 0.09, y, a]), ry, right ? null : { turn: [0, 0, Math.PI] }); return; }
  for (const a of [a0 + 0.02, a1 - 0.02]) { const g = new THREE.SphereGeometry(0.026, 12, 8); axis === 'x' ? bag(W, 'chrome', g, [a, y, c]) : bag(W, 'chrome', g, [c, y, a]); }
}

// ---------------------------------------------------------------- plants
// an ivy leaf (variegated: a cream rim round a green middle), five pointed lobes
const LEAF = (() => { const pts = [[0, 1], [0.18, 0.62], [0.5, 0.7], [0.38, 0.35], [0.62, 0.18], [0.3, 0.02], [0.08, -0.08], [0, -0.02], [-0.08, -0.08], [-0.3, 0.02], [-0.62, 0.18], [-0.38, 0.35], [-0.5, 0.7], [-0.18, 0.62]];
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return s; })();
// trailing artificial ivy along a path of points, leaves either side facing out of the screen both ways; berry sprigs
export function ivyStrand(k, pts, rnd, { size = 0.06, every = 0.07, berries = 0 } = {}) {
  let n = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), d = b.clone().sub(a), len = d.length();
    const st = new THREE.CylinderGeometry(0.0025, 0.0025, len, 4); st.translate(0, len / 2, 0); st.applyQuaternion(_q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); k.parts.push(part(st, 0x5a5a32, [a.x, a.y, a.z]));
    for (let t = 0; t < len; t += every) { const p = a.clone().addScaledVector(d, t / len), sz = size * (0.7 + rnd() * 0.5), side = n % 2 ? 1 : -1, face = rnd() < 0.5 ? 0 : Math.PI; n++;
      const rot = [(rnd() - 0.5) * 0.9, face + (rnd() - 0.5) * 0.8 + Math.PI / 2, side * (0.6 + rnd() * 0.8)];
      const off = new THREE.Vector3(0, 0, 0);
      const outer = new THREE.ShapeGeometry(LEAF), inner = new THREE.ShapeGeometry(LEAF);
      outer.translate(0, 0.04, 0); inner.translate(0, 0.06, 0.004);
      inner.scale(0.7, 0.7, 1);
      for (const [g, col] of [[outer, rnd() < 0.5 ? 0xe8e4c4 : 0xd8dcb0], [inner, rnd() < 0.5 ? 0x3e6a2c : 0x4f7a34]]) { g.scale(sz, sz, 1); const back = g.clone(); back.rotateY(Math.PI); back.translate(0, 0, -0.0005);
        k.parts.push(part(g, col, [p.x + off.x, p.y, p.z], rot)); k.parts.push(part(back, new THREE.Color(col).multiplyScalar(0.85).getHex(), [p.x, p.y, p.z], rot)); } } }
  for (let i = 0; i < berries; i++) { const p = new THREE.Vector3(...pts[Math.min(pts.length - 1, 1 + Math.floor(rnd() * (pts.length - 1)))]);
    for (let j = 0; j < 7; j++) k.parts.push(part(sph(0.009, 6, 4), j % 3 ? 0xb3141e : 0x8a0e16, [p.x + (rnd() - 0.5) * 0.06, p.y + (rnd() - 0.5) * 0.07, p.z + (rnd() - 0.5) * 0.03])); }
}

// ---------------------------------------------------------------- the front-door entry
// THE SLATTED SCREEN in a wall along z at x = c (an opening z0..z1, y0..y1): a white frame both faces, closely spaced
// white vertical slats; a little ivy through them
export function slatScreen({ k }, c, z0, z1, y0, y1, t, rnd) {
  const WH = 0xf6f6f4, m = (z0 + z1) / 2, w = z1 - z0;
  k.box(t + 0.01, 0.02, w, c, y0 + 0.01, m, WH); k.box(t + 0.01, 0.02, w, c, y1 - 0.01, m, WH); k.box(t + 0.01, y1 - y0, 0.02, c, (y0 + y1) / 2, z0 + 0.01, WH); k.box(t + 0.01, y1 - y0, 0.02, c, (y0 + y1) / 2, z1 - 0.01, WH);   // the lining
  for (const s of [-1, 1]) { const x = c + s * (t / 2 + 0.008); k.box(0.016, 0.05, w + 0.1, x, y0 - 0.025, m, WH); k.box(0.016, 0.05, w + 0.1, x, y1 + 0.025, m, WH); k.box(0.016, y1 - y0, 0.05, x, (y0 + y1) / 2, z0 - 0.025, WH); k.box(0.016, y1 - y0, 0.05, x, (y0 + y1) / 2, z1 + 0.025, WH); }
  const n = Math.round(w / 0.045); for (let i = 0; i < n; i++) { const z = z0 + 0.02 + (w - 0.04) * (i + 0.5) / n; k.box(0.06, y1 - y0 - 0.02, 0.022, c, (y0 + y1) / 2, z, i % 2 ? WH : 0xf0f0ee); }
  // a few strands of the ivy from the first photo, woven through, and a sprig of berries
  ivyStrand(k, [[c - 0.04, y1 - 0.05, z0 + 0.08], [c - 0.05, y1 - 0.3, z0 + 0.14], [c - 0.04, y1 - 0.62, z0 + 0.1], [c - 0.05, y1 - 0.9, z0 + 0.16]], rnd, { berries: 1 });
  ivyStrand(k, [[c + 0.04, y1 - 0.04, z1 - 0.1], [c + 0.05, y1 - 0.35, z1 - 0.16], [c + 0.04, y1 - 0.7, z1 - 0.12]], rnd);
}
// FLOOR-TO-CEILING SLIDING CUPBOARD along a wall along z (back at xw, front at xf, z0..z1): three white/light grey panels
// on two tracks in slim grey aluminium frames, a rail across each, a white pelmet and a floor track
export function slidingCupboard({ k }, xw, xf, z0, z1, h, wallCol, { open = false } = {}) {
  const d = Math.sign(xf - xw), m = (z0 + z1) / 2, len = z1 - z0, AL = 0x9ea3a7, PAN = 0xe9e9e6, n = 3, bz = z0 + len * 2 / 3;
  // the carcass: solid behind the shut doors; with open, the last bay (by the front door) is hollow, its door slid across
  const sz1 = open ? bz : z1; k.box(Math.abs(xf - xw) - 0.05, h, sz1 - z0, (xw + xf) / 2 - d * 0.025, h / 2, (z0 + sz1) / 2, wallCol, { collide: true });
  k.blockers.push({ x0: Math.min(xw, xf), x1: Math.max(xw, xf), z0, z1, y1: h, hard: true });
  if (open) { const IN = 0xf2f0ec, dep = Math.abs(xf - xw) - 0.05, cx = (xw + xf) / 2 - d * 0.025;
    k.box(0.02, h, z1 - bz, xw + d * 0.01, h / 2, (bz + z1) / 2, IN); k.box(dep, 0.02, z1 - bz, cx, 0.03, (bz + z1) / 2, IN); k.box(dep, 0.02, z1 - bz, cx, h - 0.1, (bz + z1) / 2, IN);
    k.box(dep, h, 0.02, cx, h / 2, z1 - 0.01, IN); k.box(dep, h, 0.02, cx, h / 2, bz + 0.01, IN); }
  k.box(0.07, 0.09, len, xf - d * 0.02, h - 0.045, m, 0xf6f6f4); k.box(0.07, 0.02, len, xf - d * 0.02, 0.01, m, AL);           // pelmet, floor track
  const pw = len / n + 0.04;
  for (let i = 0; i < n; i++) { const zc = z0 + len * ((open && i === 2 ? 1 : i) + 0.5) / n, x = xf - d * (i === 1 ? 0.045 : 0.012) + (open && i === 2 ? d * 0.03 : 0), py = (h - 0.11) / 2 + 0.02, ph = h - 0.11;
    k.box(0.018, ph, pw - 0.05, x, py, zc, PAN);
    for (const s of [-1, 1]) k.box(0.028, ph, 0.028, x + d * 0.005, py, zc + s * (pw / 2 - 0.014), AL);
    k.box(0.028, 0.028, pw, x + d * 0.005, ph + 0.006, zc, AL); k.box(0.028, 0.028, pw, x + d * 0.005, 0.034, zc, AL); k.box(0.024, 0.026, pw - 0.03, x + d * 0.004, 1.52, zc, AL); }
}
// what's in the cupboard's open bay (the last third, by the front door): a shelf (hats, a scarf folded, Nan's leaflets,
// the post), a chrome rail of coats on hangers (Nan's long black puffer, a red mac, a camel coat, a grey fleece), boots
// and shoes on the floor, a bag hung on a hook, an umbrella leant in the corner. Returns the bay's z range
export async function cupboardOpenBay({ k, W, loose }, xw, xf, z0, z1, h, rnd) {
  const LZ2 = (name, fn) => loose ? loose('soft', name, 1.2, fn) : fn();
  const d = Math.sign(xf - xw), bz = z0 + (z1 - z0) * 2 / 3, cx = (xw + xf) / 2 - d * 0.025, zm = (bz + z1) / 2;
  k.box(Math.abs(xf - xw) - 0.08, 0.02, z1 - bz - 0.04, cx, 1.78, zm, 0xe6e2da);                                                  // the shelf
  chromeCyl(W, 0.012, z1 - bz - 0.06, cx, 1.66, zm, [Math.PI / 2, 0, 0], 10);                                                    // the rail
  for (const [i, [col, L]] of [[0x16171a, 0.95], [0xa8121e, 0.8], [0xb8946a, 0.88], [0x7a7e82, 0.62], [0x2a3a5a, 0.85]].entries()) { await step(); const z = bz + 0.08 + i * (z1 - bz - 0.16) / 4;
    LZ2(['Nan\'s black puffer coat', 'a red mac', 'a camel coat', 'a grey fleece', 'a navy coat'][i], () => { k.box(0.3, 0.012, 0.012, cx, 1.62, z, 0xc8ccd0, { rot: [0, 0, 0] }); k.parts.push(part(new THREE.TorusGeometry(0.02, 0.003, 4, 10, Math.PI), 0xc8ccd0, [cx, 1.645, z], [0, Math.PI / 2, 0]));
    k.parts.push(part(rbox(0.34, L, 0.07, 0.03), col, [cx + (rnd() - 0.5) * 0.02, 1.61 - L / 2, z], [(rnd() - 0.5) * 0.06, 0, (rnd() - 0.5) * 0.04]));
    k.parts.push(part(rbox(0.1, L * 0.7, 0.06, 0.02), new THREE.Color(col).multiplyScalar(0.9).getHex(), [cx + d * 0.12, 1.58 - L * 0.35, z + 0.02], [0, 0, 0.05])); }); } await step();  // (a sleeve)
  const RY = d * Math.PI / 2; instead(k, ['sc-hats', 'sc-post'], [[cx - d * 0.015, 1.79, zm, RY], [cx, 1.79, zm, RY]], () => {
  for (let i = 0; i < 2; i++) { const z = bz + 0.1 + i * 0.22; k.parts.push(part(sph(0.08, 10, 6), i ? 0x6a2a3a : 0xd8d0c0, [cx, 1.86, z], [0, 0, 0], [1, 0.6, 1])); k.cyl(0.11, 0.11, 0.01, cx, 1.8, z, i ? 0x6a2a3a : 0xd8d0c0, 14); }   // hats
  k.box(0.22, 0.05, 0.12, cx, 1.815, z1 - 0.32, 0x4a5a78); for (let i = 0; i < 5; i++) k.box(0.222, 0.052, 0.01, cx, 1.815, z1 - 0.37 + i * 0.025, i % 2 ? 0xd8dce6 : 0x2a3a5a);   // a striped scarf, folded
  for (let i = 0; i < 6; i++) k.box(0.15, 0.012, 0.11, cx + d * 0.05, 1.797 + i * 0.012, bz + 0.32, [0xf4f0e6, 0xc8102e, 0xe8e0d0, 0x1e5a2a][i % 4], { rot: [0, i * 0.15, 0] });   // the post
  k.box(0.004, 0.08, 0.004, cx + d * 0.05, 1.86, bz + 0.32, 0xc8102e);
  for (const [lz, col, hh] of [[z1 - 0.18, 0xffd84a, 0.07], [z1 - 0.08, 0x6dcfcf, 0.05]]) { k.box(0.13, hh, 0.09, cx + d * 0.04, 1.79 + hh / 2, lz, col); k.box(0.135, 0.006, 0.01, cx + d * 0.04, 1.79 + hh * 0.6, lz, 0xc8102e); } });   // the leaflets
  // shoes and boots on the floor of the bay, a bag on a hook, an umbrella in the corner
  instead(k, ['sc-boots', 'white-trainers', 'sc-handbag', 'sc-brolly'], [[cx + d * 0.02, 0.04, zm - 0.04, RY], [cx + d * 0.035, 0.04, zm + 0.198, RY], [xw + d * 0.02, 1.40, z1 - 0.2, RY], [xw + d * 0.05, 0.04, z1 - 0.062, RY]], () => {
  for (let i = 0; i < 3; i++) { const z = bz + 0.1 + i * 0.16; k.parts.push(part(rbox(0.24, i === 1 ? 0.28 : 0.09, 0.09, 0.035), [0x2a1e16, 0x16171a, 0xf4f4f2][i], [cx, (i === 1 ? 0.28 : 0.09) / 2 + 0.04, z])); k.parts.push(part(rbox(0.24, i === 1 ? 0.28 : 0.09, 0.09, 0.035), [0x2a1e16, 0x16171a, 0xf4f4f2][i], [cx + d * 0.02, (i === 1 ? 0.28 : 0.09) / 2 + 0.04, z + 0.07])); }
  k.parts.push(part(rbox(0.06, 0.3, 0.32, 0.03), 0x8a3a2a, [xw + d * 0.06, 1.15, z1 - 0.2])); chromeCyl(W, 0.008, 0.05, xw + d * 0.04, 1.36, z1 - 0.2, [0, 0, Math.PI / 2], 6);
  k.cyl(0.01, 0.01, 0.82, cx + d * 0.08, 0.45, z1 - 0.06, 0x1a1a1c, 6); k.parts.push(part(new THREE.ConeGeometry(0.05, 0.55, 8), 0x1e3a6a, [cx + d * 0.08, 0.38, z1 - 0.06])); k.parts.push(part(new THREE.TorusGeometry(0.035, 0.008, 5, 10, Math.PI), 0x1a1a1c, [cx + d * 0.08 + 0.035, 0.87, z1 - 0.06], [0, Math.PI / 2, 0])); });
  return { z0: bz, z1 };
}
// NAN'S SHOPPING TROLLEY (red handle, a tartan-grey bag) with her black coat thrown over it and a striped scarf; her
// leaflets poking out of the top
export function trolley({ k }, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], B = (w, h, d, lx, y, lz, col, rx = 0) => { const [px, pz] = at(lx, lz); k.box(w, h, d, px, y, pz, col, { rot: [rx, ry, 0] }); };
  B(0.3, 0.55, 0.22, 0, 0.42, 0, 0x3a3c40); B(0.31, 0.03, 0.23, 0, 0.7, 0, 0x2a2c30);
  for (const sx of [-0.13, 0.13]) { B(0.02, 0.95, 0.02, sx, 0.5, -0.13, 0x1a1a1c); const [px, pz] = at(sx, -0.12); k.parts.push(part(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 14).rotateZ(Math.PI / 2), 0x151515, [px, 0.075, pz], [0, ry, 0])); }
  B(0.3, 0.05, 0.05, 0, 0.99, -0.13, 0xc8102e); B(0.05, 0.12, 0.04, -0.12, 0.93, -0.13, 0xc8102e); B(0.05, 0.12, 0.04, 0.12, 0.93, -0.13, 0xc8102e);
  // the coat over the top (a puffer: quilted rolls), a sleeve hanging down, the scarf
  for (let i = 0; i < 5; i++) { const [px, pz] = at(-0.02, 0.06 - i * 0.07); k.parts.push(part(rbox(0.42, 0.07, 0.09, 0.03), 0x141518, [px, 0.8 - Math.abs(i - 2) * 0.02, pz], [0.3, ry, (i - 2) * 0.05])); }
  B(0.12, 0.45, 0.1, 0.16, 0.55, 0.08, 0x18191c, 0.1); B(0.36, 0.3, 0.04, 0, 0.56, 0.14, 0x18191c);
  B(0.1, 0.55, 0.012, -0.08, 0.48, 0.125, 0x4a5a78); for (let i = 0; i < 9; i++) B(0.102, 0.012, 0.014, -0.08, 0.27 + i * 0.055, 0.127, i % 2 ? 0xd8dce6 : 0x2a3a5a);
  for (let i = 0; i < 6; i++) B(0.008, 0.06, 0.014, -0.12 + i * 0.016, 0.18, 0.127, 0xe6e6ea);                                       // its fringe
  for (let i = 0; i < 3; i++) B(0.2, 0.012, 0.14, 0.02, 0.73 + i * 0.013, -0.02, [0xffd84a, 0x6dcfcf, 0xf4f0e6][i], -0.5);         // the leaflets
}
// shoes and boots by the door: UGG-style mini boots, white trainers, a cream sherpa jacket in a heap, a bag of bits
export function shoesByDoor({ k, loose }, x, z, rnd) {
  const LZ = (kind, name, mass, fn) => loose ? loose(kind, name, mass, fn) : fn();
  const boot = (bx, bz, ry) => { k.parts.push(part(rbox(0.11, 0.15, 0.24, 0.045), 0xc4b29a, [bx, 0.095, bz], [0, ry, 0])); k.parts.push(part(rbox(0.115, 0.03, 0.25, 0.012), 0xb8a48a, [bx, 0.015, bz], [0, ry, 0])); k.parts.push(part(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 12), 0xf0e6d6, [bx, 0.17, bz - 0.04 * Math.cos(ry)], [0, ry, 0], [1, 1, 1.3])); };
  LZ('object', 'a pair of UGG-style boots', 1.0, () => { boot(x, z, 0.2); boot(x + 0.13, z + 0.03, 0.1); });
  const trainer = (tx, tz, ry) => { k.parts.push(part(rbox(0.1, 0.075, 0.27, 0.035), 0xf6f6f4, [tx, 0.05, tz], [0, ry, 0])); k.parts.push(part(rbox(0.105, 0.025, 0.28, 0.01), 0xffffff, [tx, 0.012, tz], [0, ry, 0]));
    const c = Math.cos(ry), s = Math.sin(ry); k.parts.push(part(new THREE.BoxGeometry(0.06, 0.012, 0.1), 0xe8e8e8, [tx + s * 0.03, 0.09, tz + c * 0.03], [0.3, ry, 0])); };
  LZ('object', 'a pair of white trainers', 0.8, () => { trainer(x - 0.05, z - 0.3, -0.3); trainer(x + 0.09, z - 0.36, 0.25); });
  LZ('soft', 'a cream sherpa jacket', 0.9, () => { for (let i = 0; i < 9; i++) k.parts.push(part(sph(0.09 + rnd() * 0.05, 10, 7), i % 3 ? 0xeee6d6 : 0xe2d8c6, [x + 0.1 + (rnd() - 0.5) * 0.25, 0.086 + rnd() * 0.12, z + 0.39 + (rnd() - 0.5) * 0.2], [rnd(), rnd(), 0], [1.3, 0.6, 1])); });   // the sherpa jacket
}

// ---------------------------------------------------------------- the inner hall
// THE LITTLE MIRRORED TABLE against a wall along z (face at xw, facing +x / dir), centre zc: mirrored glass on every face,
// two drawers with crystal knobs; on it a dark grey ribbed vase of white anemones with dark centres, lavender, and a
// string of warm fairy lights through them
export function mirrorConsole({ k, W }, xw, zc, dir, rnd) {
  const w = 0.4, d = 0.34, h = 0.62, x = xw + dir * d / 2, SIL = 0xc6cacc;
  k.box(d - 0.02, h - 0.02, w - 0.02, x, h / 2, zc, 0x3a3e42, { block: true });
  silvery(W.tbox('mirHall', d, 0.008, w, x, h - 0.004, zc, 1)); silvery(W.tbox('mirHall', 0.006, h - 0.02, w, x + dir * (d / 2 - 0.003), h / 2, zc, 1));
  for (const s of [-1, 1]) silvery(W.tbox('mirHall', d, h - 0.02, 0.006, x, h / 2, zc + s * (w / 2 - 0.003), 1));
  for (const y of [h - 0.17, h - 0.33]) k.box(0.004, 0.006, w - 0.04, x + dir * (d / 2 + 0.001), y, zc, 0x5a5e60);
  for (const y of [h - 0.09, h - 0.25]) { k.parts.push(part(new THREE.IcosahedronGeometry(0.016, 1), 0xeef6fa, [x + dir * (d / 2 + 0.022), y, zc])); chromeCyl(W, 0.006, 0.02, x + dir * (d / 2 + 0.008), y, zc, [0, 0, Math.PI / 2], 8); }
  for (const s of [-1, 1]) { k.box(0.008, h, 0.008, x + dir * d / 2, h / 2, zc + s * w / 2, SIL); k.box(d, 0.008, 0.008, x, h, zc + s * w / 2, SIL); }
  k.box(0.008, 0.008, w, x + dir * d / 2, h, zc, SIL); k.box(0.008, 0.008, w, x + dir * d / 2, 0.004, zc, SIL);
  // the vase (ribbed), the anemones, the lavender, the fairy lights
  const vx = x - dir * 0.02, vz = zc + 0.06, vy = h;
  instead(k, 'sb-hallvase', [vx, vy, vz, dir > 0 ? Math.PI / 2 : -Math.PI / 2], () => {
  { const g = new THREE.CylinderGeometry(0.055, 0.045, 0.19, 36, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const ax = p.getX(i), az = p.getZ(i), a = Math.atan2(az, ax), f = 1 + 0.07 * Math.abs(Math.sin(a * 9)); p.setX(i, ax * f); p.setZ(i, az * f); } g.computeVertexNormals(); k.parts.push(part(g, 0x3b3e44, [vx, vy + 0.095, vz])); }
  const flower = (fx, fy, fz, rx, rz) => { const rot = [rx, 0, rz];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, g = new THREE.SphereGeometry(0.026, 8, 6); g.scale(1, 0.18, 0.6); g.translate(0.026, 0, 0); g.rotateY(a); g.rotateX(0.08); k.parts.push(part(g, i % 2 ? 0xf7f5f0 : 0xeeebe4, [fx, fy, fz], rot)); }
    k.parts.push(part(sph(0.011, 8, 6), 0x1c1c28, [fx, fy + 0.006, fz], rot)); for (let i = 0; i < 10; i++) { const a = i * 0.63; k.parts.push(part(sph(0.003, 4, 3), 0x101018, [fx + Math.cos(a) * 0.016, fy + 0.008, fz + Math.sin(a) * 0.016], rot)); } };
  const stem = (x0, y0, z0, x1, y1, z1, col = 0x4a6a3a) => { const d0 = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), len = d0.length(), g = new THREE.CylinderGeometry(0.0025, 0.003, len, 4); g.translate(0, len / 2, 0); g.applyQuaternion(_q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d0.normalize())); k.parts.push(part(g, col, [x0, y0, z0])); };
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + rnd() * 0.4, r = 0.05 + rnd() * 0.07, fx = vx + Math.cos(a) * r, fz = vz + Math.sin(a) * r, fy = vy + 0.3 + rnd() * 0.13;
    stem(vx, vy + 0.18, vz, fx, fy, fz); flower(fx, fy, fz, Math.sin(a) * 0.5, -Math.cos(a) * 0.5); }
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, fx = vx + Math.cos(a) * 0.09, fz = vz + Math.sin(a) * 0.09, fy = vy + 0.34 + rnd() * 0.08; stem(vx, vy + 0.18, vz, fx, fy, fz, 0x6a7a5a);
    for (let j = 0; j < 8; j++) k.parts.push(part(sph(0.006, 5, 4), j % 2 ? 0x7a62a8 : 0x8a72b8, [fx + (fx - vx) * j * 0.06, fy + j * 0.012, fz + (fz - vz) * j * 0.06])); } });
  for (let i = 0; i < 22; i++) { const a = i * 1.7, r = 0.04 + rnd() * 0.1; bulb(k, vx + Math.cos(a) * r, vy + 0.2 + rnd() * 0.28, vz + Math.sin(a) * r, 0xffd890, 0.005, 0.035); }
  for (let i = 0; i < 6; i++) bulb(k, x + (rnd() - 0.5) * 0.25, h + 0.008, zc - 0.12 + rnd() * 0.06, 0xffd890, 0.005, 0.03);
  k.spawns.push(new THREE.Vector3(x, h + 0.06, zc - 0.14));
}
// a white single-panel radiator with a thermostatic valve (TRV), on a wall along x at z = c (d = room side)
const _rp = (k, o) => { (k.radA = k.radA || []).push(o); (k.anchorPts = k.anchorPts || []).push(o); };      // (the level's anchors: room.anchors.radiators)
export function radiatorTRV({ k, W }, c, a, w, d, { y = 0.38, h = 0.5 } = {}) {
  _rp(k, { x: a, y, z: c + d * 0.06, w, h, top: y + h / 2, nx: 0, nz: d, ux: 1, uz: 0 });
  instead(k, Math.abs(w - 1) < 0.02 && Math.abs(y - 0.42) < 0.01 ? 'sc-radiator' : Math.abs(w - 0.6) < 0.02 && Math.abs(y - 0.38) < 0.01 ? 'sc-radiator-s' : '', [a, 0, c, d > 0 ? 0 : Math.PI], () => {
  k.box(w, h, 0.05, a, y, c + d * 0.06, 0xf4f4f2); for (let i = 1; i < Math.round(w / 0.05); i++) k.box(0.008, h - 0.06, 0.006, a - w / 2 + i * 0.05, y, c + d * 0.088, 0xe2e2de);
  k.box(w, 0.012, 0.06, a, y + h / 2 + 0.006, c + d * 0.06, 0xe8e8e4);
  const tx = a + w / 2 + 0.05; chromeCyl(W, 0.012, 0.1, tx, y - h / 2 - 0.02, c + d * 0.06, [0, 0, 0], 10); k.cyl(0.022, 0.024, 0.07, tx, y - h / 2 + 0.06, c + d * 0.06, 0xf6f6f4, 14);
  chromeCyl(W, 0.008, y - h / 2 - 0.05, tx, (y - h / 2 - 0.05) / 2, c + d * 0.06, [0, 0, 0], 8); chromeCyl(W, 0.008, y - h / 2 - 0.05, a - w / 2 - 0.05, (y - h / 2 - 0.05) / 2, c + d * 0.06, [0, 0, 0], 8);
  chromeBox(W, 0.06, 0.03, 0.03, a - w / 2 - 0.03, y - h / 2 - 0.03, c + d * 0.06); });
}
// a brushed steel light switch (rockers) on a wall face: axis 'x' = along x at z = c, d = room side; n = gangs
export function steelSwitch({ k }, axis, c, a, y, d, n = 1) {
  const w = n > 2 ? 0.146 : 0.086, B = (ww, hh, t, aa, yy, off, col) => axis === 'x' ? k.box(ww, hh, t, aa, yy, c + d * off, col) : k.box(t, hh, ww, c + d * off, yy, aa, col);
  instead(k, n < 3 ? 'sc-steel' + n : '', axis === 'x' ? [a, y, c, d > 0 ? 0 : Math.PI] : [c, y, a, d * Math.PI / 2], () => {
    B(w, 0.086, 0.008, a, y, 0.004, 0x9a9b98); for (let i = 0; i < n; i++) B(0.014, 0.03, 0.006, a + (i - (n - 1) / 2) * 0.03, y, 0.009, 0x2a2a2a); });
}
// THE AIRING CUPBOARD (a shallow cupboard in the hall wall at x = xh facing -x, inside x0..x1, z0..z1): the hot-water
// cylinder, its pipes, slatted pine shelves of folded towels, a warm light
export async function airingCupboard({ k, W }, x0, x1, z0, z1, rnd) {
  const cx = (x0 + x1) / 2, cz = z0 + 0.32;
  const CYL = has('sc-cylinder'); instead(k, 'sc-cylinder', [cx, 0, cz, -Math.PI / 2], () => { k.cyl(0.22, 0.22, 1.0, cx, 0.55, cz, 0xf2f2ee, 24); k.parts.push(part(new THREE.SphereGeometry(0.22, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2f2ee, [cx, 1.05, cz], [0, 0, 0], [1, 0.45, 1])); k.cyl(0.2, 0.2, 0.05, cx, 0.025, cz, 0x8a8e92, 20); });
  k.label('CYLINDER: 60°C. NAN SAYS DON\'T TOUCH.', 0.16, 0.06, [cx - (CYL ? 0.236 : 0.221), 0.8, cz], [0, -Math.PI / 2, 0], { bg: '#ffffff', fg: '#1a3a8a', border: null, size: 30 });
  if (!CYL) for (const [dz, y0] of [[-0.08, 0.3], [0.08, 0.5]]) { k.cyl(0.011, 0.011, 1.8 - y0, cx + 0.15, (1.8 + y0) / 2, cz + dz, 0xb8733a, 8); }
  if (!CYL) k.cyl(0.011, 0.011, 0.3, cx, 1.22, cz, 0xb8733a, 8), k.cyl(0.08, 0.08, 0.26, cx + 0.12, 1.55, z1 - 0.2, 0xf4f4f0, 14);       // the expansion vessel
  for (const y of [1.45, 1.8, 2.12]) { await step(); const n = Math.floor((z1 - z0) / 0.06);
    for (let i = 0; i < n; i++) k.box(x1 - x0 - 0.02, 0.018, 0.04, cx, y, z0 + 0.03 + i * (z1 - z0 - 0.06) / (n - 1), 0xd9b98a);
    for (let s = 0; s < 3; s++) { const tz = z0 + 0.25 + s * 0.42; if (tz > z1 - 0.2) break; const q = s + Math.round(y * 3);
      instead(k, q % 2 ? 'sc-linen-a' : 'sc-linen-b', [cx - 0.02, y + 0.009, tz, -Math.PI / 2 + ((q * 7) % 5 - 2) * 0.03, { k: [1, y > 2 ? 0.78 : 1, 1] }], () => { for (let j = 0; j < 3 + Math.floor(rnd() * 2); j++) k.parts.push(part(rbox(0.34, 0.06, 0.3, 0.025), [0xf4f2ec, 0x8e9297, 0xb3142a, 0x2f6d73, 0xe8d8c0][(s + j * 2 + Math.round(y * 3)) % 5], [cx - 0.02, y + 0.04 + j * 0.06, tz])); }); } }
  k.lamp(cx, 2.2, (z0 + z1) / 2, 0xffe0a8, 0.03, true);
}

// ---------------------------------------------------------------- the main bathroom
// tiles to dado height (light grey stone, 0.6 x 0.3) capped with a slim chrome trim, on a wall face. axis 'x' = the face
// along x at z = c (side = which way it faces); holes [a0, a1, y0top] skip a doorway (to its lintel) or a window [a0, a1, ylow, yhigh]
export function tileBand({ W, T }, axis, c, a0, a1, side, { y1 = 1.2, key = 'tileL', holes = [] } = {}) {
  const p0 = side > 0 ? c : c - 0.01, seg = (s0, s1, ya, yb) => { if (s1 - s0 < 0.005 || yb - ya < 0.005) return; axis === 'x' ? T(key, s0, p0, s1, p0 + 0.01, yb - ya, (ya + yb) / 2, 1.2) : T(key, p0, s0, p0 + 0.01, s1, yb - ya, (ya + yb) / 2, 1.2); };
  let a = a0;
  for (const [s0, s1, ya, yb] of holes.slice().sort((p, q) => p[0] - q[0])) { seg(a, s0, 0, y1); if (yb === undefined) { /* a doorway */ } else { seg(s0, s1, 0, Math.min(ya, y1)); if (yb < y1) seg(s0, s1, yb, y1); } a = s1; }
  seg(a, a1, 0, y1);
  // the chrome trim along the top: broken at every doorway and window (never a bar across an opening)
  if (y1 < 2) { const o = c + side * 0.012; let t = a0;
    const run = (s0, s1) => { if (s1 - s0 < 0.01) return; const len = s1 - s0, m = (s0 + s1) / 2; axis === 'x' ? chromeBox(W, len, 0.012, 0.008, m, y1 + 0.006, o) : chromeBox(W, 0.008, 0.012, len, o, y1 + 0.006, m); };
    for (const [s0, s1, ya, yb] of holes.slice().sort((p, q) => p[0] - q[0])) { if (yb !== undefined && (y1 < ya || y1 > yb)) continue; run(t, s0); t = s1; }
    run(t, a1); }
}
// a grey aluminium venetian blind in a window (axis 'x' = window along x at z = c, d = the room side), mostly down
export function venetian({ k }, axis, c, a0, a1, yTop, yBot, d, { col = 0xa3a8ad } = {}) { c += d * 0.052;      // (clear of the window's frame and its handles)
  const w = a1 - a0 - 0.02, m = (a0 + a1) / 2, B = (ww, hh, t, a, y, off, cl, rx = 0) => axis === 'x' ? k.box(ww, hh, t, a, y, c + d * off, cl, { rot: [d * rx, 0, 0] }) : k.box(t, hh, ww, c + d * off, y, a, cl, { rot: [0, 0, -d * rx] });
  B(w + 0.01, 0.04, 0.045, m, yTop - 0.02, 0.025, 0xb4b8bc);
  { const ys = []; for (let y = yTop - 0.06; y > yBot; y -= 0.024) ys.push(y); louvres(k, axis, c + d * 0.025, m - w / 2, m + w / 2, ys, d, { col }); }
  B(w, 0.02, 0.03, m, yBot - 0.01, 0.025, 0x9aa0a6);
  for (const u of [-0.32, 0.32]) B(0.003, yTop - yBot, 0.003, m + u * w, (yTop + yBot) / 2, 0.012, 0xdedede);
  B(0.004, 0.75, 0.004, m + w * 0.45, yTop - 0.4, 0.045, 0xe8e8e8); B(0.008, 0.6, 0.008, m - w * 0.45, yTop - 0.35, 0.045, 0xc8ccd0);
}
// THE BATH along a wall along z (the wall's face at xw, the room toward dir), from z0 (the tap end, by the door wall) to
// z1 (the window wall): a white panel, a rim round a real tub (rounded, sunk in), chrome grab handles and a deck mixer,
// a curved-top frameless glass screen on a chrome hinge strip (a folded section by the wall), the thermostatic riser with
// a square rain head, a hand shower and a little shelf; the red fluffy mat over the edge, a candle, little bottles
export function bath({ k, W, glassQuad, glassTri, loose }, xw, z0, z1, dir) {
  const LZ = (kind, name, mass, fn) => loose ? loose(kind, name, mass, fn) : fn();
  const BW = 0.75, len = z1 - z0, RIM = 0.6, xo = xw + dir * BW, zm = (z0 + z1) / 2, WH = 0xf8f8f6;
  instead(k, 'sb-bath', [xw + dir * 0.375, 0, zm, dir * Math.PI / 2, { k: [len / 2.525, 1, 1] }], () => {
  k.box(0.02, RIM - 0.04, len, xo - dir * 0.01, (RIM - 0.04) / 2, zm, 0xf6f6f4);                                       // the panel
  k.box(0.022, 0.006, len, xo - dir * 0.01, 0.1, zm, 0xdedede); k.box(0.022, 0.006, 0.004, xo - dir * 0.01, 0.28, zm, 0xdedede);
  { const s = new THREE.Shape(); s.moveTo(dir * BW, 0); s.lineTo(0, 0); s.lineTo(0, len); s.lineTo(dir * BW, len); s.closePath();
    const hx0 = dir * 0.085, hx1 = dir * 0.665, hz0 = 0.1, hz1 = 1.82, r = 0.14, H = new THREE.Path(), xa = Math.min(hx0, hx1), xb = Math.max(hx0, hx1);
    H.moveTo(xa + r, hz0); H.lineTo(xb - r, hz0); H.quadraticCurveTo(xb, hz0, xb, hz0 + r); H.lineTo(xb, hz1 - r); H.quadraticCurveTo(xb, hz1, xb - r, hz1); H.lineTo(xa + r, hz1); H.quadraticCurveTo(xa, hz1, xa, hz1 - r); H.lineTo(xa, hz0 + r); H.quadraticCurveTo(xa, hz0, xa + r, hz0);
    s.holes.push(H); const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 6 }); g.rotateX(Math.PI / 2); k.parts.push(part(g, WH, [xw, RIM, z0]));
    const tub = inside(rbox(0.574, 0.46, 1.714, 0.14, 4)); k.parts.push(part(tub, 0xf1f4f5, [xw + dir * 0.375, RIM - 0.23, z0 + 0.96]));
    k.cyl(0.022, 0.022, 0.004, xw + dir * 0.375, RIM - 0.455, z0 + 0.3, 0xc8ccd0, 12);                                   // the plug
    k.blockers.push({ x0: Math.min(xw, xo), x1: Math.max(xw, xo), z0, z1, y1: RIM, hard: true }); }
  for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(0.075, 0.009, 6, 16, Math.PI); g.rotateY(Math.PI / 2); bag(W, 'chrome', g, [xw + dir * (0.375 + s * 0.28), RIM - 0.14, z0 + 0.95], [0, 0, 0]); }
  // the deck mixer at the tap end, by the wall; little bottles
  { const tx = xw + dir * 0.16, tz = z0 + 0.05; chromeCyl(W, 0.025, 0.09, tx, RIM + 0.045, tz, null, 12); chromeBox(W, 0.04, 0.03, 0.14, tx, RIM + 0.08, tz + 0.07); for (const s of [-1, 1]) { chromeCyl(W, 0.018, 0.06, tx + dir * s * 0.08, RIM + 0.03, tz, null, 10); chromeBox(W, 0.012, 0.012, 0.06, tx + dir * s * 0.08, RIM + 0.065, tz + 0.02); } } });
  // (solid to anything thrown at it, and hollow: what's thrown in lies in the bottom of it)
  k.colliders.push({ min: new THREE.Vector3(Math.min(xw, xo), 0, z0), max: new THREE.Vector3(Math.max(xw, xo), RIM, z1) });
  { const q = has('sb-bath') ? len / 2.525 : 0, lo = q ? zm + (dir > 0 ? -0.47 : -1.08) * q : z0 + 0.12, hi = q ? zm + (dir > 0 ? 1.08 : 0.47) * q : z0 + 1.8; hollowed(k, xw + dir * 0.375 - 0.23, xw + dir * 0.375 + 0.23, lo, hi, 0.152); }
  [[0.05, 0x2a2a2a, 0.1, 'shampoo'], [0.09, 0xf4f4f2, 0.12, 'conditioner'], [0.13, 0x6a4422, 0.09, 'bubble bath'], [0.17, 0xe8e0c8, 0.08, 'body wash']].forEach(([u, col, h, nm]) => LZ('object', 'a bottle of ' + nm, 0.3, () => { k.cyl(0.018, 0.018, h, xw + dir * 0.04, RIM + h / 2, z0 + 0.04 + u, col, 10); k.cyl(0.01, 0.012, 0.02, xw + dir * 0.04, RIM + h + 0.01, z0 + 0.04 + u, 0xf4f4f2, 8); }));
  // the candle in its jar at the far corner, the red fluffy mat folded over the edge
  LZ('object', 'a candle in a jar', 0.4, () => { const cx = xw + dir * 0.06, cz = z1 - 0.07; k.cyl(0.035, 0.035, 0.08, cx, RIM + 0.04, cz, 0xe2ecef, 14); k.cyl(0.03, 0.03, 0.05, cx, RIM + 0.026, cz, 0xf4ece0, 12); bulb(k, cx, RIM + 0.07, cz, 0xffb850, 0.008, 0.12); k.lamp(cx, RIM + 0.1, cz, 0xffc070, 0.0, true); });
  if (!stand(k, 'sc-bathmat', xo, RIM, z1 - 0.38, dir * Math.PI / 2)) { const mz = z1 - 0.38; TX.fluffyMat(k, 0.3, 0.035, 0.5, xo - dir * 0.13, RIM + 0.02, mz, 0xb01522); TX.fluffyMat(k, 0.035, 0.24, 0.5, xo + dir * 0.012, RIM - 0.08, mz, 0xb01522); }      // (not instead(): the picture for the plain one was painted every time, a fiftieth of a second of it, and thrown away)
  // the screen: a folded section by the wall, the main panel with its curved top, on a chrome hinge strip
  instead(k, 'sb-screen', [xo - dir * 0.03, 0.605, z0 + 0.49, dir * Math.PI / 2], () => { const sx = xo - dir * 0.03, zh = z0 + 0.02, zf = z0 + 0.2, zt = z0 + 0.95, y0 = RIM + 0.005, y1 = 2.0, R = 0.32;
    chromeBox(W, 0.025, y1 - y0, 0.02, sx, (y0 + y1) / 2, zh); chromeBox(W, 0.02, y1 - y0, 0.015, sx, (y0 + y1) / 2, zf);
    glassQuad([sx, y0, zh + 0.01], [sx, y0, zf], [sx, y1, zf], [sx, y1, zh + 0.01]);
    const pts = [[zf, y0], [zt, y0], [zt, y1 - R]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push([zt - R + Math.cos(a) * R, y1 - R + Math.sin(a) * R]); } pts.push([zf, y1]);
    const c = [(zf + zt) / 2, (y0 + y1) / 2]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; glassTri([sx, c[1], c[0]], [sx, a[1], a[0]], [sx, b[1], b[0]]); }
    chromeBox(W, 0.012, 0.012, zt - zf, sx, y0 + 0.006, (zf + zt) / 2); });
  // the riser: a chrome rail on the dark tiles, the arm and square rain head, the bar valve, the hand shower, a shelf
  instead(k, 'sb-shower', [xw + dir * 0.2, 0.92, z0 + 0.52, dir * Math.PI / 2], () => { const rx = xw + dir * 0.03, rz = z0 + 0.42;
    chromeCyl(W, 0.012, 0.95, rx, 1.5, rz, null, 10); chromeBox(W, 0.35, 0.02, 0.02, rx + dir * 0.17, 2.02, rz); chromeBox(W, 0.25, 0.012, 0.25, rx + dir * 0.33, 2.0, rz); k.box(0.2, 0.004, 0.2, rx + dir * 0.33, 1.992, rz, 0xb8bcc0);
    chromeCyl(W, 0.028, 0.32, rx + dir * 0.02, 1.08, rz, [Math.PI / 2, 0, 0], 14); for (const s of [-1, 1]) chromeCyl(W, 0.034, 0.05, rx + dir * 0.02, 1.08, rz + s * 0.18, [Math.PI / 2, 0, 0], 14);
    chromeBox(W, 0.05, 0.04, 0.04, rx + dir * 0.03, 1.45, rz); chromeCyl(W, 0.013, 0.22, rx + dir * 0.06, 1.5, rz + 0.02, [0, 0, 0.2], 10); chromeCyl(W, 0.026, 0.02, rx + dir * 0.08, 1.62, rz + 0.02, [0, 0, 0.2 + Math.PI / 2], 14);
    chromeCyl(W, 0.008, 0.5, rx + dir * 0.05, 1.18, rz + 0.04, null, 6);
    glassQuad([xw + dir * 0.01, 1.33, rz + 0.05], [xw + dir * 0.13, 1.33, rz + 0.05], [xw + dir * 0.13, 1.33, rz + 0.45], [xw + dir * 0.01, 1.33, rz + 0.45]);
    chromeBox(W, 0.012, 0.012, 0.42, xw + dir * 0.13, 1.345, rz + 0.25); for (const s of [0.05, 0.45]) chromeBox(W, 0.12, 0.012, 0.012, xw + dir * 0.07, 1.33, rz + s); });
}
// a white SQUARE close-coupled toilet against a wall along z (face at xw, facing dir along x), centred on z: square seat,
// lid up, chrome flush button
export function squareToilet({ k, W }, xw, z, dir) {
  const X = (o) => xw + dir * o, WH = 0xf9f9f8;
  instead(k, 'sb-loo', [X(0.3405), 0, z, dir * Math.PI / 2], () => {
  k.parts.push(part(rbox(0.17, 0.38, 0.38, 0.03), WH, [X(0.09), 0.6, z])); k.parts.push(part(rbox(0.19, 0.03, 0.4, 0.012), 0xfdfdfc, [X(0.095), 0.805, z]));
  chromeCyl(W, 0.024, 0.01, X(0.1), 0.823, z, null, 16);
  k.parts.push(part(rbox(0.5, 0.4, 0.36, 0.06, 4), WH, [X(0.42), 0.2, z])); k.parts.push(part(rbox(0.36, 0.06, 0.34, 0.02), 0xf2f2f0, [X(0.4), 0.03, z]));
  k.parts.push(part(inside(rbox(0.34, 0.26, 0.26, 0.08, 4)), 0xeef2f3, [X(0.45), 0.272, z])); k.box(0.26, 0.004, 0.18, X(0.46), 0.25, z, 0xd2e2e8);
  { const s = new THREE.Shape(), rr = 0.07, a = 0.21, b = 0.18; s.moveTo(-a + rr, -b); s.lineTo(a - rr, -b); s.quadraticCurveTo(a, -b, a, -b + rr); s.lineTo(a, b - rr); s.quadraticCurveTo(a, b, a - rr, b); s.lineTo(-a + rr, b); s.quadraticCurveTo(-a, b, -a, b - rr); s.lineTo(-a, -b + rr); s.quadraticCurveTo(-a, -b, -a + rr, -b);
    const H = new THREE.Path(), ia = 0.14, ib = 0.12, ir = 0.05; H.moveTo(-ia + ir, -ib); H.lineTo(ia - ir, -ib); H.quadraticCurveTo(ia, -ib, ia, -ib + ir); H.lineTo(ia, ib - ir); H.quadraticCurveTo(ia, ib, ia - ir, ib); H.lineTo(-ia + ir, ib); H.quadraticCurveTo(-ia, ib, -ia, ib - ir); H.lineTo(-ia, -ib + ir); H.quadraticCurveTo(-ia, -ib, -ia + ir, -ib); s.holes.push(H);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 4 }); g.rotateX(-Math.PI / 2); k.parts.push(part(g, 0xffffff, [X(0.44), 0.405, z])); }
  k.parts.push(part(rbox(0.03, 0.42, 0.38, 0.012), 0xfefefe, [X(0.2), 0.63, z], [0, 0, -dir * 0.08]));
  for (const s of [-1, 1]) chromeBox(W, 0.04, 0.02, 0.03, X(0.22), 0.425, z + s * 0.13);
  k.blockers.push({ x0: Math.min(xw, X(0.68)), x1: Math.max(xw, X(0.68)), z0: z - 0.2, z1: z + 0.2, y1: 0.85 }); });
}
// a WHITE GLOSS VANITY (two doors, long brushed steel bar handles, little feet) against a wall along z, an oval white
// vessel basin on top, a tall chrome mixer, a soap bottle
export function vanity({ k, W, opener }, xw, z, dir, { w = 0.6, d = 0.45, h = 0.82 } = {}) {
  const X = (o) => xw + dir * o, REAL = opener && has(['sc-vanity', 'sc-vanity-door']);
  instead(k, REAL ? 'sc-vanity' : '', [xw, 0, z, dir * Math.PI / 2], () => {
  if (opener) {      // hollow, its two doors open: toiletries inside
    const IN = 0xf0f0ee; k.box(0.016, h - 0.06, w, X(0.008), 0.06 + (h - 0.06) / 2, z, IN); for (const s of [-1, 1]) k.box(d - 0.02, h - 0.06, 0.016, X((d - 0.02) / 2), 0.06 + (h - 0.06) / 2, z + s * (w / 2 - 0.008), 0xf6f6f4);
    k.box(d - 0.02, 0.016, w, X((d - 0.02) / 2), 0.068, z, IN); k.box(d - 0.04, 0.012, w - 0.03, X((d - 0.04) / 2), 0.44, z, IN);
    k.blockers.push({ x0: Math.min(xw, X(d)), x1: Math.max(xw, X(d)), z0: z - w / 2, z1: z + w / 2, y1: h });
    [[0.08, 0xf4f4f2, 0.2], [0.14, 0x2a6a9a, 0.16], [0.2, 0xc8508a, 0.12]].forEach(([u, col, hh], i) => { k.cyl(0.03, 0.03, hh, X(0.15 + (i % 2) * 0.1), 0.08 + hh / 2, z - 0.18 + u, col, 10); });
    for (let i = 0; i < 3; i++) k.parts.push(part(rbox(0.16, 0.08, 0.2, 0.03), [0xf4f0e6, 0xa8121e, 0x2f6d73][i], [X(0.15), 0.49 + i * 0.08, z + 0.12]));
    k.box(0.12, 0.04, 0.22, X(0.2), 0.47, z - 0.15, 0x1e88e5);
  } else k.box(d, h - 0.06, w, X(d / 2), 0.06 + (h - 0.06) / 2, z, 0xf6f6f4, { block: true });
  k.box(d - 0.04, 0.06, w - 0.04, X(d / 2 - 0.01), 0.03, z, 0xd8d8d6); });
  const TOP = stand(k, 'sb-basin', X(0.2275), h, z, dir * Math.PI / 2); if (!TOP) k.parts.push(part(rbox(d + 0.01, 0.025, w + 0.01, 0.008), 0xffffff, [X(d / 2), h + 0.012, z]));
  if (opener) for (const s of [-1, 1]) { const leaf = opener('the vanity cupboard', [X(d + 0.01), 0, z + s * w / 2], { axis: 'y', angle: -s * dir * 1.8 }, () => { k.box(0.02, h - 0.08, w / 2 - 0.004, X(d + 0.01), 0.06 + (h - 0.06) / 2, z + s * w / 4, 0xfafaf8); chromeBox(W, 0.016, 0.26, 0.016, X(d + 0.03), h - 0.22, z + s * 0.04); });
    if (REAL) dress(leaf, [['sc-vanity-door', -dir * 0.028, 0, 0, dir * Math.PI / 2, { flip: s * dir < 0 }]]); }
  else { k.box(0.004, h - 0.08, 0.004, X(d + 0.001), 0.06 + (h - 0.06) / 2, z, 0xd6d6d4); for (const s of [-1, 1]) chromeBox(W, 0.016, 0.26, 0.016, X(d + 0.02), h - 0.22, z + s * 0.04); }
  if (!TOP) { const bx = X(d / 2 + 0.02), by = h + 0.025, R = (g) => g;
    k.parts.push(part(R(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), 0xfafafa, [bx, by + 0.13, z], [0, 0, 0], [0.17, 0.13, 0.25]));
    k.parts.push(part(inside(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), 0xeef1f2, [bx, by + 0.13, z], [0, 0, 0], [0.158, 0.12, 0.236]));
    const ring = new THREE.RingGeometry(0.93, 1, 32); ring.rotateX(-Math.PI / 2); k.parts.push(part(ring, 0xffffff, [bx, by + 0.131, z], [0, 0, 0], [0.17, 1, 0.25]));
    k.cyl(0.018, 0.018, 0.004, bx, by + 0.013, z, 0xc8ccd0, 10);
    const tx = X(0.06); chromeCyl(W, 0.022, 0.3, tx, by + 0.15, z, null, 14); chromeBox(W, 0.13, 0.02, 0.035, tx + dir * 0.06, by + 0.29, z, [0, 0, -dir * 0.12]); chromeBox(W, 0.012, 0.012, 0.1, tx, by + 0.32, z + 0.03, [0.4, 0, 0]);
    k.cyl(0.022, 0.024, 0.12, X(0.06), by + 0.06, z + 0.22, 0x8a4a14, 10); chromeCyl(W, 0.006, 0.05, X(0.06), by + 0.145, z + 0.22, null, 6); }
  k.spawns.push(new THREE.Vector3(X(0.12), h + 0.08, z - 0.22));
}
// a tall chrome CURVED LADDER towel rail on a wall along x (face at c, room side d), a red towel over its top end
export function ladderRail({ k, W }, c, a, d, { w = 0.5, y0 = 0.16, h = 1.2, towel = 0xa8121e } = {}) {
  const segs = 10, off = (t) => 0.05 + 0.035 * Math.sin(t * Math.PI); instead(k, w === 0.5 && towel === 0xa8121e ? 'sc-ladder' : '', [a, 0, c, d > 0 ? 0 : Math.PI], () => {
  for (const s of [-1, 1]) for (let i = 0; i < segs; i++) { const t0 = i / segs, t1 = (i + 1) / segs, ya = y0 + h * t0, yb = y0 + h * t1, za = off(t0), zb = off(t1), L = Math.hypot(yb - ya, zb - za), ang = Math.atan2(zb - za, yb - ya);
    chromeCyl(W, 0.014, L + 0.004, a + s * w / 2, (ya + yb) / 2, c + d * (za + zb) / 2, [d * ang, 0, 0], 10); }
  let y = y0 + 0.04; const gaps = [0.36, 0.7];
  while (y < y0 + h - 0.03) { const t = (y - y0) / h; chromeCyl(W, 0.009, w, a, y, c + d * off(t), [0, 0, Math.PI / 2], 8); y += gaps.some(g => Math.abs(t - g) < 0.02) ? 0.07 : 0.033; }
  for (const s of [-1, 1]) for (const yy of [y0 + 0.12, y0 + h - 0.12]) chromeCyl(W, 0.012, 0.05, a + s * w / 2, yy, c + d * 0.025, [Math.PI / 2, 0, 0], 8);
  chromeCyl(W, 0.01, y0 - 0.02, a + w / 2, (y0 - 0.02) / 2, c + d * 0.06, null, 8); k.cyl(0.02, 0.022, 0.06, a + w / 2, y0 - 0.04, c + d * 0.1, 0xf6f6f4, 12);
  const tx = a + w / 2 - 0.08, top = y0 + h - 0.02; k.parts.push(part(rbox(0.2, 0.5, 0.03, 0.012), towel, [tx, top - 0.25, c + d * (off(0.85) + 0.03)])); k.parts.push(part(rbox(0.2, 0.32, 0.03, 0.012), towel, [tx, top - 0.16, c + d * (off(0.85) - 0.03)]));
  k.parts.push(part(rbox(0.2, 0.04, 0.09, 0.02), towel, [tx, top + 0.005, c + d * off(0.95)])); });
}
// a white-washed distressed frame round a print (the hippo and the mouse), flat on a wall along x at z = c, facing d
export function hippoPrint({ k }, c, a, y, d, w = 0.66, h = 0.34) {
  const o = (t) => c + d * t; for (const [ww, hh, aa, yy, col] of [[w + 0.08, 0.04, a, y + h / 2 + 0.02, 0xe6e1d6], [w + 0.08, 0.04, a, y - h / 2 - 0.02, 0xdcd6ca], [0.04, h, a - w / 2 - 0.02, y, 0xe2ddd2], [0.04, h, a + w / 2 + 0.02, y, 0xe8e3d8]]) k.box(ww, hh, 0.025, aa, yy, o(0.0125), col);
  for (let i = 0; i < 14; i++) k.box(0.02 + (i % 3) * 0.01, 0.004, 0.002, a - w / 2 + (i * 0.05) % w, y + (i % 2 ? h / 2 + 0.03 : -h / 2 - 0.03), o(0.026), 0x9a8e7a);
  k.label('art', w - 0.01, h - 0.01, [a, y, o(0.004)], [0, d > 0 ? 0 : Math.PI, 0], { tex: TX.hippoTex() });
  for (const s of [-1, 1]) { const dx = w / 2 - 0.1, dy = 0.06, L = Math.hypot(dx, dy); k.box(L, 0.003, 0.003, a + s * dx / 2, y + h / 2 + 0.04 + dy / 2, o(0.003), 0x8a8a8a, { rot: [0, 0, -s * Math.atan2(dy, dx)] }); }
  k.box(0.012, 0.012, 0.01, a, y + h / 2 + 0.1, o(0.005), 0x6a6a6a);
}
