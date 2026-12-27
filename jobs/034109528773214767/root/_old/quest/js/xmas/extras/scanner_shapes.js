// THE SCANNER ITSELF, and the stickers it fires (scanner.js). A shop's own barcode gun with a roll of yellow labels sat in the top of it: one shape, one material,
// its picture the same sheet the stickers are printed on (scanner_prices.js), so what's on its little screen is whatever it last fired.
//   gun(): nought's in the middle of the fist round it, -Z the way it points, +Y up. Metres
import * as THREE from 'three';
import { toCreasedNormals, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cellOf, uvOf } from './scanner_prices.js';
import { step } from '../../pace.js';

export const LEAN = 15, NOSE = [0, 0.079, -0.128];      // (how far its handle rakes back; where the beam and the stickers come out)
const C = (h) => new THREE.Color(h), DARK = 0x3a3e45, DARKER = 0x17191c, GREEN = 0x4fae32, RED = 0x7d0d14;
const uvw = uvOf(cellOf.white), WU = (uvw[0] + uvw[2]) / 2, WV = (uvw[1] + uvw[3]) / 2;
// every piece: a colour all over, and the white bit of the sheet, unless it's got a picture of its own
function piece(g, col, uv) { if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count, c = C(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (!uv) { const u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { u[i * 2] = WU; u[i * 2 + 1] = WV; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); } for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); g.clearGroups(); return g; }
// an outline seen from the side ([how far forward, how high, how round that corner is]...), w wide, its edges rounded off
function slab(pts, w, bev, col, x = 0) {
  const s = new THREE.Shape(), n = pts.length, P = (i) => pts[(i + n) % n], to = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, k = Math.min(r, L * 0.48) / L; return [a[0] + dx * k, a[1] + dy * k]; };
  for (let i = 0; i < n; i++) { const p = P(i), r = p[2] || 0.0005, a = to(p, P(i - 1), r), b = to(p, P(i + 1), r); if (i) s.lineTo(a[0], a[1]); else s.moveTo(a[0], a[1]); s.quadraticCurveTo(p[0], p[1], b[0], b[1]); } s.closePath();
  let g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0005, w - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 5, steps: 1 }); g.translate(0, 0, -(w - 2 * bev) / 2); g = toCreasedNormals(g, 0.7); g.rotateY(Math.PI / 2); g.translate(x, 0, 0);      // (its side was drawn forward along X: that's -Z now)
  return piece(g, col); }
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return g; };
const box = (w, h, d, col, ...p) => piece(at(new THREE.BoxGeometry(w, h, d), ...p), col), cyl = (r1, r2, h, n, col, ...p) => piece(at(new THREE.CylinderGeometry(r1, r2, h, n), ...p), col);
// a flat picture off the sheet, w by h, lying on something
function print(cell, w, h, ...p) { const g = new THREE.PlaneGeometry(w, h), u = uvOf(cell), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, a.getX(i) ? u[2] : u[0], a.getY(i) ? u[3] : u[1]); return piece(at(g, ...p), 0xffffff, true); }
// (a bit at a time: it's made while you're playing)
export async function gun() {
  const t = Math.tan(LEAN * Math.PI / 180), G = [], h = (y, o) => y * t + o;      // (h: along the handle, which leans)
  // the handle, with ribs up its back and a foot to it
  G.push(slab([[h(0.062, 0.021), 0.062, 0.004], [h(0.020, 0.0175), 0.020, 0.02], [h(-0.070, 0.0185), -0.070, 0.006], [h(-0.074, -0.0185), -0.074, 0.008], [h(-0.01, -0.0185), -0.010, 0.03], [h(0.062, -0.024), 0.062, 0.004]], 0.033, 0.0085, DARK));
  G.push(slab([[h(-0.067, 0.0205), -0.067, 0.003], [h(-0.082, 0.0205), -0.082, 0.004], [h(-0.082, -0.0205), -0.082, 0.004], [h(-0.067, -0.0205), -0.067, 0.003]], 0.037, 0.005, DARKER));
  for (let i = 0; i < 6; i++) { const y = -0.056 + i * 0.0165; G.push(box(0.021, 0.0055, 0.004, DARKER, 0, y, -h(y, -0.0183), LEAN * Math.PI / 180, 0, 0)); }
  await step();
  // the head: a wedge of a thing, wider at the front, with a green stripe down each side
  G.push(slab([[0.118, 0.106, 0.008], [0.126, 0.058, 0.008], [0.060, 0.050, 0.02], [-0.050, 0.050, 0.012], [-0.066, 0.066, 0.010], [-0.048, 0.110, 0.008], [0.030, 0.112, 0.01]], 0.064, 0.0085, DARK));
  await step(); for (const s of [-1, 1]) G.push(slab([[0.104, 0.084, 0.003], [0.106, 0.075, 0.003], [-0.046, 0.071, 0.003], [-0.050, 0.080, 0.003]], 0.003, 0.001, GREEN, s * 0.0318));
  await step();
  // the front: a black surround, the red window it reads through, and the slot the stickers come out of over it
  G.push(slab([[0.1285, 0.102, 0.003], [0.1335, 0.060, 0.003], [0.120, 0.060, 0.002], [0.115, 0.102, 0.002]], 0.054, 0.002, DARKER)); const tilt = Math.atan2(0.005, 0.042);
  G.push(box(0.044, 0.020, 0.003, RED, 0, 0.0755, -0.1325, -tilt)); G.push(box(0.040, 0.0016, 0.0032, 0xff3a30, 0, 0.0755, -0.1328, -tilt)); G.push(box(0.047, 0.0045, 0.004, 0x050506, 0, 0.0945, -0.1300, -tilt)); G.push(box(0.042, 0.0009, 0.006, 0xffde10, 0, 0.0945, -0.1315, -tilt));
  await step();
  // the trigger, and the guard round it
  G.push(slab([[0.034, 0.050, 0.002], [0.0315, 0.030, 0.01], [0.037, 0.014, 0.004], [0.030, 0.012, 0.003], [0.0205, 0.030, 0.01], [0.020, 0.050, 0.002]], 0.013, 0.003, RED));
  await step();
  // the roll of labels, half sunk in the top, on its spindle
  G.push(cyl(0.030, 0.030, 0.046, 40, 0xffdc12, 0, 0.112, -0.062, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) { G.push(cyl(0.0305, 0.0305, 0.0016, 40, 0xf3c800, s * 0.0215, 0.112, -0.062, 0, 0, Math.PI / 2)); G.push(cyl(0.0115, 0.0115, 0.050, 20, 0xf5f1e8, 0, 0.112, -0.062, 0, 0, Math.PI / 2)); G.push(slab([[0.086, 0.098, 0.004], [0.074, 0.126, 0.010], [0.050, 0.126, 0.010], [0.038, 0.098, 0.004]], 0.005, 0.0015, DARK, s * 0.0285)); G.push(cyl(0.0055, 0.0055, 0.0645, 16, 0x8d939b, 0, 0.112, -0.062, 0, 0, Math.PI / 2)); }
  await step();
  // the screen on its back, leaning towards you, and its keys
  const L = -0.98; G.push(piece(at(toCreasedNormals(new THREE.BoxGeometry(0.058, 0.044, 0.010), 0.5), 0, 0.1105, 0.034, L), DARKER)); const scr = print(cellOf.white, 0.0505, 0.0315, 0, 0.1105 + 0.0052 * Math.cos(L + Math.PI / 2) + 0.0035, 0.034 + 0.0052 * Math.sin(L + Math.PI / 2) + 0.0032, L); const from = G.reduce((s, g) => s + g.attributes.position.count, 0); G.push(scr);
  for (let i = 0; i < 3; i++) G.push(cyl(0.0036, 0.0036, 0.003, 12, [0xd23a30, 0xe8e8e8, GREEN][i], (i - 1) * 0.014, 0.0885, 0.0608, 0.62 + Math.PI / 2 - 0.9)); G.push(cyl(0.003, 0.003, 0.003, 12, 0x58ff6a, 0.0225, 0.1215, 0.0205, L + Math.PI / 2));
  // Lisa's bit of tape on its side
  G.push(print(cellOf.tape, 0.040, 0.025, 0.0327, 0.0945, 0.004, 0, Math.PI / 2, 0.05)); G.push(print(cellOf.tape, 0.040, 0.025, -0.0327, 0.0945, 0.004, 0, -Math.PI / 2, -0.05));
  await step(); const g = mergeGeometries(G, false); G.forEach(q => q.dispose()); g.userData.screen = from; g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
// what's on its screen
export function showOn(g, cell) { const u = uvOf(cell), a = g.attributes.uv, f = g.userData.screen, s = [[0, 1], [0, 0], [1, 1], [0, 0], [1, 0], [1, 1]]; for (let i = 0; i < 6; i++) a.setXY(f + i, s[i][0] ? u[2] : u[0], s[i][1] ? u[3] : u[1]); a.needsUpdate = true; }
