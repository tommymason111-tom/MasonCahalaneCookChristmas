// Sandy Bay furniture: the modern, high-spec pieces of Nan's park home, made of boxes and cylinders (vertex colours,
// merged by the Kit). Everything's built at floor level (y = 0); the house lifts the lot on to its raised floor.
// Faces: ry is the way a piece faces (0 = toward +z), as the Kit's chairs (theirs: 0 = toward -z; noted where used).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, sph, cyl } from '../geo.js';
import { mould } from './frame.js';
import { has, stand, instead, LAMP_SHADE } from './stand.js';
import { dress } from './wearing.js';
import { curtainPole, plated } from './sandybay_rooms.js';

export const OAK = 0xb98a4e, OAKD = 0x9a7040, CHAR = 0x3a3d42, STONE = 0x8e8f8c, CHROME = 0xd2d6da, BLK = 0x1a1b1d, WHITE = 0xf7f7f5;
const rbox = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
// local -> world helpers for a piece at (x, z) facing ry (local +z = the front)
function frame(x, z, ry) { const c = Math.cos(ry), s = Math.sin(ry); return { at: (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], c, s }; }
function rotBlock(k, x, z, ry, w, d, y1) { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hx = c * w / 2 + s * d / 2, hz = s * w / 2 + c * d / 2; k.blockers.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y1 }); }
// (a piece's own tilt is applied in the piece's frame, then the whole is turned by ry: a chair or bed turned side-on still
// leans its back / pillows the right way, not sideways)
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function P(k, f, ry, geo, col, lx, y, lz, rot = [0, 0, 0], scl = [1, 1, 1]) { const [px, pz] = f.at(lx, lz);
  if (scl[0] !== 1 || scl[1] !== 1 || scl[2] !== 1) geo.scale(scl[0], scl[1], scl[2]);
  if (rot[0] || rot[1] || rot[2]) geo.applyQuaternion(_q.setFromEuler(_e.set(rot[0], rot[1], rot[2])));
  k.parts.push(part(geo, col, [px, y, pz], [0, ry, 0])); }
function Bx(k, f, ry, w, h, d, lx, y, lz, col, rx = 0) { P(k, f, ry, new THREE.BoxGeometry(w, h, d), col, lx, y, lz, [rx, 0, 0]); }

// a cross-back oak dining chair (an upholstered oatmeal seat with piping), facing ry; records the seat. Real legs: square
// tapered front legs, back legs running up into the back (raked), side and front stretchers, the seat rails
export function crossChair(k, x, z, ry, { wood = OAK, seat = 0xd9cfc0 } = {}) {
  const f = frame(x, z, ry), B = (w, h, d, lx, y, lz, col, rx = 0) => Bx(k, f, ry, w, h, d, lx, y, lz, col, rx);
  const dark = new THREE.Color(wood).multiplyScalar(0.82).getHex(), pipe = new THREE.Color(seat).multiplyScalar(0.8).getHex();
  B(0.44, 0.035, 0.42, 0, 0.4375, 0.0, wood);                                                      // the seat board
  for (const s of [-1, 1]) B(0.025, 0.07, 0.36, s * 0.195, 0.385, 0.0, dark);                       // the side rails under it
  B(0.36, 0.07, 0.025, 0, 0.385, 0.195, dark); B(0.36, 0.07, 0.025, 0, 0.385, -0.185, dark);       // front and back rails
  P(k, f, ry, rbox(0.41, 0.05, 0.39, 0.02), seat, 0, 0.48, 0.01);                                  // the pad
  B(0.4, 0.008, 0.008, 0, 0.48, 0.205, pipe);                                                       // its piping along the front
  for (const a of [-0.19, 0.19]) { P(k, f, ry, new THREE.CylinderGeometry(0.019, 0.014, 0.42, 4, 1).rotateY(Math.PI / 4), wood, a, 0.21, 0.19);   // front legs, tapered
    B(0.04, 0.9, 0.04, a, 0.45, -0.2, wood, -0.05); }                                               // back legs, raked, up into the back
  B(0.42, 0.06, 0.03, 0, 0.88, -0.222, wood); B(0.36, 0.035, 0.025, 0, 0.5, -0.2, wood);          // the top rail, the low back rail
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.035, 0.42, 0.022); g.rotateZ(s * 0.72); P(k, f, ry, g, wood, 0, 0.69, -0.212, [-0.05, 0, 0]); }   // the cross
  for (const s of [-1, 1]) B(0.02, 0.025, 0.36, s * 0.19, 0.14, 0.0, dark);                         // stretchers
  B(0.36, 0.025, 0.02, 0, 0.14, 0.19, dark);
  k.seats.push({ x, z, yaw: ry, h: 0.51 });
}
// a dining table: an oak top with a slim edge, aprons on all four sides, square tapered legs, its top a food spot. w along
// x, d along z (the runner runs down the table's length, whichever way that is)
export function diningTable(k, x, z, w, d, { h = 0.76, top = OAK, cloth = null, runner = 0xa01828 } = {}) {
  const TT = 0.04;
  k.box(w, TT, d, x, h - TT / 2, z, top, { collide: true, block: true });
  k.box(w - 0.03, 0.012, d - 0.03, x, h - TT - 0.006, z, OAKD);                                                   // the underside lip (a shadow line under the edge)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lx = x + sx * (w / 2 - 0.09), lz = z + sz * (d / 2 - 0.09);
    k.parts.push(part(new THREE.CylinderGeometry(0.045, 0.028, h - TT - 0.012, 4, 1).rotateY(Math.PI / 4), OAKD, [lx, (h - TT - 0.012) / 2, lz])); }
  const ay = h - TT - 0.012 - 0.045;
  for (const sz of [-1, 1]) k.box(w - 0.22, 0.09, 0.025, x, ay, z + sz * (d / 2 - 0.08), OAKD);                  // the aprons
  for (const sx of [-1, 1]) k.box(0.025, 0.09, d - 0.22, x + sx * (w / 2 - 0.08), ay, z, OAKD);
  if (cloth) k.box(w + 0.02, 0.006, d + 0.02, x, h + 0.003, z, cloth);
  if (runner) { d > w ? k.box(0.34, 0.004, d - 0.1, x, h + 0.002, z, runner) : k.box(w - 0.1, 0.004, 0.34, x, h + 0.002, z, runner);
    const gold = 0xd4af37; d > w ? [-1, 1].forEach(s => k.box(0.012, 0.0045, d - 0.12, x + s * 0.15, h + 0.0022, z, gold)) : [-1, 1].forEach(s => k.box(w - 0.12, 0.0045, 0.012, x, h + 0.0022, z + s * 0.15, gold)); }
}
// a bar stool: grey upholstered seat with a low back, black legs and foot ring. Faces ry. Seat 0.72.
export function barStool(k, x, z, ry, { seat = 0x8c8e90 } = {}) {
  const f = frame(x, z, ry), B = (w, h, d, lx, y, lz, col, rx = 0) => Bx(k, f, ry, w, h, d, lx, y, lz, col, rx);
  P(k, f, ry, rbox(0.42, 0.09, 0.4, 0.04), seat, 0, 0.72, 0); P(k, f, ry, rbox(0.4, 0.22, 0.06, 0.03), seat, 0, 0.88, -0.18, [-0.15, 0, 0]);
  for (const a of [-0.16, 0.16]) for (const b of [-0.15, 0.15]) B(0.025, 0.68, 0.025, a, 0.34, b, BLK);
  for (const b of [-0.15, 0.15]) B(0.34, 0.02, 0.02, 0, 0.26, b, BLK); for (const a of [-0.16, 0.16]) B(0.02, 0.02, 0.32, a, 0.26, 0, BLK);
  k.blockers.push({ x0: x - 0.21, x1: x + 0.21, z0: z - 0.21, z1: z + 0.21, y1: 0.95 });
  k.seats.push({ x, z, yaw: ry, h: 0.765 });
}
// A SOFA, properly made: tapered oak legs, a plinth, the back frame and plump arms (a rolled top, a piped front), separate
// seat cushions (piped along the front) and back cushions sat ON the seat's back edge leaning back against the frame, scatter
// cushions sat on the seat leaning on the back cushions (worked out so nothing pokes into anything), a throw with a fringe.
// Faces local -z (like the Kit's sofas); ry turns it; each seat recorded (yaw = the way a sitter faces). Returns the seats.
export function lounger(k, { x, z, len, depth = 0.95, ry = 0, color = 0xcfc4b4, seats = 3, armL = true, armR = true, cushions = [], throwCol = null, throwAt = 1, legCol = OAKD }) {
  const f = frame(x, z, ry), PP = (g, col, lx, y, lz) => P(k, f, ry, g, col, lx, y, lz);
  const sh = (c, m) => new THREE.Color(c).multiplyScalar(m).getHex(), dark = sh(color, 0.84), light = sh(color, 1.06), pipe = sh(color, 0.72);
  const D = depth, ARM = 0.17, x0 = -len / 2 + (armL ? ARM : 0), x1 = len / 2 - (armR ? ARM : 0), inner = x1 - x0, sw = inner / seats;
  const SEAT = 0.5, FB = D / 2 - 0.2;            // the seat top; the back frame's front face
  // legs (tapered, oak), the plinth
  const legX = [-len / 2 + 0.07, len / 2 - 0.07]; if (len > 2.2) legX.push(0);
  for (const lx of legX) for (const lz of [-D / 2 + 0.07, D / 2 - 0.07]) PP(new THREE.CylinderGeometry(0.022, 0.016, 0.1, 8), legCol, lx, 0.05, lz);
  PP(rbox(len - 0.02, 0.24, D - 0.02, 0.03), dark, 0, 0.22, 0);
  PP(new THREE.BoxGeometry(inner, 0.014, 0.014), pipe, (x0 + x1) / 2, 0.335, -D / 2 + 0.006);
  // the back frame
  PP(rbox(len, 0.72, 0.2, 0.05), color, 0, 0.46, D / 2 - 0.1);
  PP(new THREE.CylinderGeometry(0.035, 0.035, len - 0.08, 10).rotateZ(Math.PI / 2), light, 0, 0.8, D / 2 - 0.1);   // its rounded top edge
  // the arms: a panel, a rolled top, piping round the front
  for (const [on, s] of [[armL, -1], [armR, 1]]) if (on) { const ax = s * (len / 2 - ARM / 2);
    PP(rbox(ARM, 0.52, D, 0.05), color, ax, 0.36, 0);
    PP(new THREE.CylinderGeometry(0.088, 0.088, D - 0.03, 14).rotateX(Math.PI / 2), light, ax, 0.62, -0.0);
    PP(new THREE.CylinderGeometry(0.094, 0.094, 0.014, 14).rotateX(Math.PI / 2), pipe, ax, 0.62, -D / 2 + 0.02);              // the piped scroll on the arm's front
    PP(rbox(ARM - 0.03, 0.44, 0.014, 0.006), dark, ax, 0.34, -D / 2 + 0.003); }                                               // its front panel
  // the seat cushions (piped), the back cushions: each back cushion's bottom sits on the seat's back edge and it leans
  // back (TB) until its top just touches the frame
  const TB = 0.18, BH = 0.44, BT = 0.2, cb = FB - (BT / 2 * Math.cos(TB) + BH / 2 * Math.sin(TB)) - 0.003, yb = SEAT + BH / 2 * Math.cos(TB) + BT / 2 * Math.sin(TB) - 0.012;
  const zFront = (y) => cb - BT / 2 * Math.cos(TB) + ((y - yb) / Math.cos(TB)) * Math.sin(TB);      // the back cushions' front face at height y
  const out = [], seatD = D / 2 - 0.2 + D / 2 - 0.015, sz = (-D / 2 + 0.015 + FB) / 2;
  for (let i = 0; i < seats; i++) {
    const lx = x0 + sw * (i + 0.5);
    PP(rbox(sw - 0.012, 0.16, seatD, 0.05), light, lx, SEAT - 0.08, sz);
    for (const y of [SEAT - 0.014, SEAT - 0.146]) PP(new THREE.BoxGeometry(sw - 0.08, 0.011, 0.011), pipe, lx, y, -D / 2 + 0.021);
    PP(rbox(sw - 0.02, BH, BT, 0.07).rotateX(TB), light, lx, yb, cb);
    const [sx2, sz2] = f.at(lx, -D / 2 + 0.36);      // (sat well forward on the cushion, clear of the scatter cushions: knees at its front edge, shins in front of it)
    const st = { x: sx2, z: sz2, yaw: ry + Math.PI, h: SEAT }; if (k.seats) k.seats.push(st); out.push(st);
  }
  // scatter cushions: sat on the seat, leaning back on the back cushions; placed from their corners so they touch, not cut in
  cushions.forEach((col, i) => {
    const n = cushions.length, lx = n === 1 ? x0 + 0.3 : x0 + 0.27 + (inner - 0.54) * i / (n - 1), tilt = 0.3, yaw = (i % 2 ? -1 : 1) * 0.14 * (i === 0 || i === n - 1 ? 1 : 0.5);
    const g = rbox(0.42, 0.42, 0.14, 0.06); g.scale(1, 1, 0.9); g.rotateX(tilt); g.rotateY(yaw); g.computeBoundingBox();
    const pos = g.attributes.position; let ylo = Infinity; for (let j = 0; j < pos.count; j++) ylo = Math.min(ylo, pos.getY(j));
    const cy = SEAT - 0.012 - ylo; let cz = Infinity;
    for (let j = 0; j < pos.count; j++) cz = Math.min(cz, zFront(cy + pos.getY(j)) - pos.getZ(j) - 0.008);
    PP(g, col, lx, cy, cz);
    PP(new THREE.BoxGeometry(0.4, 0.4, 0.012).rotateX(tilt).rotateY(yaw), sh(col, 0.85), lx, cy, cz);        // the seam / flange round its edge
  });
  // a throw folded over one seat and down the front, a fringe on it
  if (throwCol != null) { const si = throwAt < 0 ? 0 : seats - 1, lx = x0 + sw * (si + 0.5) + (si ? 0.08 : -0.08), tw = Math.min(0.55, sw - 0.06);
    PP(new THREE.BoxGeometry(tw, 0.012, seatD - 0.2), throwCol, lx, SEAT + 0.006, sz - 0.07);
    PP(new THREE.BoxGeometry(tw, 0.3, 0.012), throwCol, lx, SEAT - 0.15, -D / 2 - 0.004);
    PP(rbox(tw, 0.03, 0.04, 0.012), throwCol, lx, SEAT + 0.006, -D / 2 + 0.012);
    for (let t = 0; t < 9; t++) PP(new THREE.BoxGeometry(0.012, 0.06, 0.006), sh(throwCol, 0.85), lx - tw / 2 + 0.03 + t * (tw - 0.06) / 8, SEAT - 0.33, -D / 2 - 0.006); }
  rotBlock(k, x, z, ry, len, D, 0.8);
  return out;
}
// kitchen base units along a wall: matt charcoal slab doors, black bar handles, the stone worktop. axis 'x' = the run
// goes along x with its back on the wall at z = c, the fronts facing dir (+1 / -1).
export function baseRun(k, axis, c, a0, a1, dir, { depth = 0.6, h = 0.9, top = STONE, col = CHAR, skip = [], wt = 0.03 } = {}) {
  const len = a1 - a0, m = (a0 + a1) / 2, cz = c + dir * depth / 2;
  const B = (w, hh, d, aa, y, off, cl, opts) => axis === 'x' ? k.box(w, hh, d, aa, y, c + dir * off, cl, opts) : k.box(d, hh, w, c + dir * off, y, aa, cl, opts);
  B(len, h - 0.1, depth - 0.05, m, 0.1 + (h - 0.1) / 2, (depth - 0.05) / 2, col, { block: true });
  B(len, 0.1, depth - 0.1, m, 0.05, (depth - 0.1) / 2, 0x161718);
  B(len + 0.01, wt, depth + 0.02, m, h + wt / 2, (depth + 0.02) / 2, top, { collide: true });
  B(len + 0.01, wt, 0.01, m, h + wt / 2, depth + 0.02, 0x6e6f6c);
  const n = Math.max(1, Math.round(len / 0.6)), w = len / n;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5); if (skip.some(([s0, s1]) => a > s0 && a < s1)) continue;
    B(w - 0.006, 0.76, 0.02, a, 0.1 + 0.39, depth - 0.04, col); B(0.006, 0.78, 0.022, a - w / 2, 0.49, depth - 0.04, 0x202224);
    B(w * 0.6, 0.016, 0.03, a, h - 0.07, depth - 0.01, BLK); B(w - 0.006, 0.005, 0.022, a, h - 0.14, depth - 0.035, 0x202224); }
  void cz;
}
// wall cupboards over a run (matt charcoal slab doors, a black bar along each bottom edge, a light strip under them)
export function wallUnits(k, axis, c, a0, a1, dir, { y0 = 1.45, h = 0.72, depth = 0.35, col = CHAR } = {}) {
  const len = a1 - a0, m = (a0 + a1) / 2;
  const B = (w, hh, d, aa, y, off, cl) => axis === 'x' ? k.box(w, hh, d, aa, y, c + dir * off, cl) : k.box(d, hh, w, c + dir * off, y, aa, cl);
  B(len, h, depth - 0.02, m, y0 + h / 2, (depth - 0.02) / 2, col);
  B(len - 0.04, 0.012, 0.03, m, y0 - 0.006, depth - 0.06, 0xfff2d8);                  // the under-cupboard LED strip
  const n = Math.max(1, Math.round(len / 0.5)), w = len / n;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5);
    B(w - 0.006, h - 0.02, 0.02, a, y0 + h / 2, depth - 0.01, col); B(0.006, h, 0.022, a - w / 2, y0 + h / 2, depth - 0.01, 0x202224);
    B(w * 0.6, 0.016, 0.03, a, y0 + 0.04, depth + 0.005, BLK); }
}
// a tall unit (oven + microwave stacked, or a larder) on a wall, fronts facing dir
export function towerUnit(k, axis, c, a0, a1, dir, { h = 2.2, depth = 0.6, col = CHAR, ovens = true } = {}) {
  const m = (a0 + a1) / 2, w = a1 - a0, B = (ww, hh, d, aa, y, off, cl, opts) => axis === 'x' ? k.box(ww, hh, d, aa, y, c + dir * off, cl, opts) : k.box(d, hh, ww, c + dir * off, y, aa, cl, opts);
  B(w, h, depth, m, h / 2, depth / 2, col, { block: true });
  if (ovens) { B(w - 0.06, 0.6, 0.02, m, 0.95, depth + 0.005, 0x111214); B(w - 0.16, 0.36, 0.022, m, 0.92, depth + 0.006, 0x3a2a1e); B(w - 0.1, 0.03, 0.04, m, 1.2, depth + 0.03, CHROME);
    B(w - 0.06, 0.4, 0.02, m, 1.5, depth + 0.005, 0x111214); B(w * 0.5, 0.24, 0.022, m - w * 0.1, 1.5, depth + 0.006, 0x26303a); B(0.12, 0.3, 0.022, m + w * 0.33, 1.5, depth + 0.006, 0x2a2c2e);
    B(w - 0.006, 0.6, 0.02, m, 1.98, depth + 0.004, col); B(w - 0.006, 0.55, 0.02, m, 0.38, depth + 0.004, col); B(w * 0.5, 0.016, 0.03, m, 0.62, depth + 0.02, BLK); B(w * 0.5, 0.016, 0.03, m, 1.71, depth + 0.02, BLK);
    B(w - 0.06, 0.05, 0.022, m, 1.275, depth + 0.006, 0x0b0b0c); B(0.07, 0.016, 0.024, m, 1.275, depth + 0.007, 0x3ad8ff);                 // the oven's control strip, its clock (lit)
    for (const u of [-0.17, -0.11, 0.11, 0.17]) B(0.025, 0.025, 0.024, m + u * w / 0.6, 1.275, depth + 0.007, 0x4a4c50);
    B(0.07, 0.022, 0.024, m + w * 0.33, 1.6, depth + 0.007, 0x3ad8ff); for (let i = 0; i < 6; i++) B(0.025, 0.016, 0.024, m + w * 0.33 + (i % 2 ? 0.02 : -0.02), 1.53 - Math.floor(i / 2) * 0.035, depth + 0.007, 0x4a4c50);   // the microwave's display + keys
    for (let i = 0; i < 3; i++) B(w - 0.24, 0.006, 0.024, m, 0.82 + i * 0.1, depth + 0.004, 0x2a2420); }                         // the oven's shelf runners through the glass
}
// a black American fridge-freezer (two doors, water dispenser), its back on the wall
export function americanFridge(k, axis, c, a0, a1, dir, { h = 1.79, depth = 0.72 } = {}) {
  const m = (a0 + a1) / 2, w = a1 - a0, B = (ww, hh, d, aa, y, off, cl, opts) => axis === 'x' ? k.box(ww, hh, d, aa, y, c + dir * off, cl, opts) : k.box(d, hh, ww, c + dir * off, y, aa, cl, opts);
  B(w, h, depth, m, h / 2, depth / 2, 0x1c1d1f, { block: true, collide: true });
  B(0.006, h - 0.06, 0.02, m, h / 2, depth + 0.005, 0x0a0a0b);
  for (const s of [-1, 1]) B(0.025, 0.7, 0.04, m + s * 0.05, 1.05, depth + 0.03, 0x7a7d80);
  B(0.2, 0.3, 0.01, m - w * 0.25, 1.15, depth + 0.006, 0x2c2e30); B(0.14, 0.02, 0.012, m - w * 0.25, 1.32, depth + 0.008, 0x58c8ff);
  return { front: c + dir * (depth + 0.012) };
}
// an induction hob in a worktop and the angled black glass extractor above it
export function hobAndHood(k, axis, c, a, dir, wt = 0.93) {
  const B = (ww, hh, d, aa, y, off, cl, rot) => axis === 'x' ? k.box(ww, hh, d, aa, y, c + dir * off, cl, rot ? { rot } : undefined) : k.box(d, hh, ww, c + dir * off, y, aa, cl, rot ? { rot } : undefined);
  B(0.6, 0.01, 0.52, a, wt + 0.005, 0.3, 0x0c0c0e);
  for (const [dx, dz, r] of [[-0.15, 0.18, 0.1], [0.15, 0.18, 0.08], [-0.15, 0.42, 0.08], [0.15, 0.42, 0.1]]) { const pz = c + dir * dz; axis === 'x' ? k.cyl(r, r, 0.004, a + dx, wt + 0.011, pz, 0x2a2a2e, 16) : k.cyl(r, r, 0.004, pz, wt + 0.011, a + dx, 0x2a2a2e, 16); }
  B(0.5, 0.006, 0.05, a, wt + 0.012, 0.535, 0x1e1e22); for (let i = 0; i < 4; i++) B(0.02, 0.003, 0.02, a - 0.18 + i * 0.12, wt + 0.0155, 0.535, 0xd8d8d8); B(0.03, 0.003, 0.012, a + 0.21, wt + 0.0155, 0.535, 0xff3020);   // its touch controls
  B(0.62, 0.012, 0.54, a, wt + 0.0015, 0.3, 0x2a2a2e);                                                                       // its bevelled edge
  B(0.6, 0.4, 0.05, a, 1.75, 0.08, 0x141416); B(0.6, 0.04, 0.38, a, 1.56, 0.22, 0x141416);
  const tilt = 0.55; if (axis === 'x') k.box(0.6, 0.48, 0.02, a, 1.72, c + dir * 0.25, 0x0e0f11, { rot: [dir * tilt, 0, 0] }); else k.box(0.02, 0.48, 0.6, c + dir * 0.25, 1.72, a, 0x0e0f11, { rot: [0, 0, -dir * tilt] });
  B(0.25, 0.6, 0.25, a, 2.25, 0.14, 0x141416);
}
// the island: charcoal slab doors on the kitchen side, an oak-clad end, stone top with an overhang for stools
// (alongZ: its length w runs along z, the doors on the -x side)
export function island(k, x, z, w, d, { over = 0.28, top = STONE, col = CHAR, wt = 0.03, h = 0.9, alongZ = false } = {}) {
  if (alongZ) {      // (built along x, then each box turned a quarter round about the island's middle)
    const box = k.box.bind(k), sw = (bw, bh, bd2, bx, by, bz, cl, opts) => box(bd2, bh, bw, x + (bz - z), by, z - (bx - x), cl, opts);
    k.box = sw; try { island(k, x, z, w, d, { over, top, col, wt, h }); } finally { k.box = box; }
    return;
  }
  const bd = d - over;      // the cabinet depth (the overhang is on +z)
  k.box(w, h - 0.1, bd, x, 0.1 + (h - 0.1) / 2, z - over / 2, col, { block: true }); k.box(w - 0.06, 0.1, bd - 0.06, x, 0.05, z - over / 2, 0x161718);
  k.box(w + 0.04, wt, d + 0.02, x, h + wt / 2, z, top, { collide: true, block: true });
  const n = Math.round(w / 0.5), cw = w / n;
  for (let i = 0; i < n; i++) { const a = x - w / 2 + cw * (i + 0.5); k.box(cw - 0.006, 0.76, 0.02, a, 0.49, z - over / 2 - bd / 2 - 0.01, col); k.box(cw * 0.6, 0.016, 0.03, a, h - 0.07, z - over / 2 - bd / 2 - 0.03, BLK); }
  for (const s of [-1, 1]) k.box(0.04, h, d, x + s * (w / 2 + 0.0), h / 2, z, OAK);
  k.box(w, 0.6, 0.02, x, 0.5, z + d / 2 - over - 0.01, 0x2c2f33);          // the panel under the overhang
}
// a modern TV: slim black panel on an oak media unit (screen plain dark; the picture is set by the level)
export function tvUnit(k, x, z, ry, w = 1.8, { h = 0.45, d = 0.42 } = {}) {
  const f = frame(x, z, ry), B = (ww, hh, dd, lx, y, lz, col) => Bx(k, f, ry, ww, hh, dd, lx, y, lz, col);
  B(w, h - 0.08, d, 0, 0.08 + (h - 0.08) / 2, 0, OAK); B(w - 0.04, 0.08, d - 0.06, 0, 0.04, -0.02, 0x1e1f21);
  for (let i = 0; i < 3; i++) B(w / 3 - 0.02, h - 0.14, 0.012, -w / 3 + i * w / 3, 0.08 + (h - 0.08) / 2, d / 2 + 0.003, i === 1 ? 0x2c2e31 : OAKD);
  k.colliders.push({ min: new THREE.Vector3(x - (Math.abs(Math.cos(ry)) * w + Math.abs(Math.sin(ry)) * d) / 2, h - 0.02, z - (Math.abs(Math.sin(ry)) * w + Math.abs(Math.cos(ry)) * d) / 2), max: new THREE.Vector3(x + (Math.abs(Math.cos(ry)) * w + Math.abs(Math.sin(ry)) * d) / 2, h, z + (Math.abs(Math.sin(ry)) * w + Math.abs(Math.cos(ry)) * d) / 2) });
  rotBlock(k, x, z, ry, w, d, h);
  return f;
}
// an oak coffee table (a lower shelf), its top a food spot
export function coffeeTable(k, x, z, w, d, { h = 0.42 } = {}) {
  k.box(w, 0.04, d, x, h - 0.02, z, OAK, { collide: true, block: true }); k.box(w - 0.1, 0.025, d - 0.1, x, 0.12, z, OAKD);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.05, h - 0.04, 0.05, x + sx * (w / 2 - 0.06), (h - 0.04) / 2, z + sz * (d / 2 - 0.06), OAKD);
  k.spawns.push(new THREE.Vector3(x - w * 0.2, h + 0.08, z), new THREE.Vector3(x + w * 0.22, h + 0.08, z));
}
// a round side table (oak top, black stem): returns the top height
export function sideTable(k, x, z, { r = 0.26, h = 0.56 } = {}) {
  instead(k, 'sb-sidetable', [x, 0, z, 0.4, { k: [r / 0.22, h / 0.56, r / 0.22] }], () => { k.cyl(r, r, 0.03, x, h - 0.015, z, OAK, 20, { collide: true }); k.cyl(0.025, 0.025, h - 0.03, x, (h - 0.03) / 2, z, BLK, 6); k.cyl(r * 0.6, r * 0.65, 0.02, x, 0.01, z, BLK, 16); });
  k.blockers.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y1: h });
  return h;
}
// a table lamp: ceramic base, oatmeal drum shade, a glow
export function tableLamp(k, x, y, z, { base = 0x5a6a70, shade = 0xe8dfcf } = {}) {
  if (has(['lamp-base', 'lamp-shade'])) { const o = { x, y: y + 0.478, z, kind: 'table', y0: y, bulb: { x, y: y + 0.335, z }, shadeR: 0.12 }; (k.lampA = k.lampA || []).push(o); (k.anchorPts = k.anchorPts || []).push(o);
    stand(k, 'lamp-base', x, y, z, 0.3); stand(k, 'lamp-shade', x, y + LAMP_SHADE, z, 0.3); k.lamp(x, y + 0.36, z, 0xffe2b0, 0.05); return; }
  { const o = { x, y: y + 0.53, z, kind: 'table', y0: y, bulb: { x, y: y + 0.38, z }, shadeR: 0.15 }; (k.lampA = k.lampA || []).push(o); (k.anchorPts = k.anchorPts || []).push(o); }      // (room.anchors.lamps: y = the shade's top)
  k.parts.push(part(sph(0.09, 12, 8), base, [x, y + 0.118, z], [0, 0, 0], [1, 1.2, 1])); k.cyl(0.01, 0.01, 0.18, x, y + 0.28, z, CHROME, 5);
  k.parts.push(part(new THREE.CylinderGeometry(0.15, 0.17, 0.2, 18, 1, true), shade, [x, y + 0.43, z]));                     // the shade (open top and bottom: the bulb's glow shows)
  for (const yy of [0.33, 0.53]) k.parts.push(part(new THREE.TorusGeometry(yy < 0.4 ? 0.17 : 0.15, 0.005, 4, 18).rotateX(Math.PI / 2), new THREE.Color(shade).multiplyScalar(0.85).getHex(), [x, y + yy, z]));   // its trims
  k.cyl(0.004, 0.004, 0.15, x, y + 0.45, z, CHROME, 4); k.parts.push(part(sph(0.012, 8, 6), CHROME, [x, y + 0.54, z])); k.cyl(0.02, 0.02, 0.04, x, y + 0.38, z, 0xf8f0d8, 8);   // harp, finial, bulb
  k.cyl(0.07, 0.08, 0.012, x, y + 0.006, z, new THREE.Color(base).multiplyScalar(0.8).getHex(), 16); k.lamp(x, y + 0.4, z, 0xffe2b0, 0.05);
}
// an oatmeal drum pendant on a cord from the ceiling at height top
export function drumPendant(k, x, z, top, y, { r = 0.26, col = 0xe2d8c6 } = {}) {
  k.cyl(0.006, 0.006, top - y - 0.12, x, (top + y + 0.12) / 2, z, 0x2a2a2a, 4); k.cyl(0.05, 0.05, 0.03, x, top - 0.015, z, WHITE, 10);
  k.parts.push(part(new THREE.CylinderGeometry(r, r, 0.26, 24, 1, true), col, [x, y, z])); k.cyl(r - 0.01, r - 0.01, 0.005, x, y - 0.12, z, 0xf8f0e0, 20);
  k.lamp(x, y - 0.05, z, 0xffe8c0, 0.06, true);
}
// a glass globe pendant
export function globePendant(k, x, z, top, y) {
  k.cyl(0.005, 0.005, top - y - 0.12, x, (top + y + 0.12) / 2, z, 0x2a2a2a, 4); k.cyl(0.04, 0.04, 0.03, x, top - 0.015, z, BLK, 10);
  instead(k, 'sb-globe', [x, y - 0.12, z], () => { k.cyl(0.035, 0.035, 0.05, x, y + 0.12, z, BLK, 10); k.parts.push(part(sph(0.12, 14, 10), 0xd8e8ee, [x, y, z])); }); k.lamp(x, y, z, 0xffe6b0, 0.035, true);
}
// a slim white panel radiator on a wall (axis 'x' = along x at z = c, d = the room's side)
export function radiator(k, axis, c, a, w, d, { y = 0.42, h = 0.5 } = {}) {
  { const o = axis === 'x' ? { x: a, y, z: c + d * 0.06, nx: 0, nz: d, ux: 1, uz: 0 } : { x: c + d * 0.06, y, z: a, nx: d, nz: 0, ux: 0, uz: 1 }; Object.assign(o, { w, h, top: y + h / 2 }); (k.radA = k.radA || []).push(o); (k.anchorPts = k.anchorPts || []).push(o); }      // (room.anchors.radiators)
  const B = (ww, hh, t, aa, yy, off, col) => axis === 'x' ? k.box(ww, hh, t, aa, yy, c + d * off, col) : k.box(t, hh, ww, c + d * off, yy, aa, col);
  if (Math.abs(w - 1) < 0.02 && Math.abs(y - 0.42) < 0.01 && stand(k, 'sc-radiator', ...(axis === 'x' ? [a, 0, c, d > 0 ? 0 : Math.PI] : [c, 0, a, d * Math.PI / 2]))) return;
  B(w, h, 0.06, a, y, 0.06, 0xf4f4f2); for (let i = 1; i < Math.round(w / 0.08); i++) B(0.006, h - 0.04, 0.005, a - w / 2 + i * 0.08, y, 0.092, 0xdcdcd8);
  B(0.03, 0.06, 0.03, a + w / 2 + 0.02, y - h / 2 - 0.02, 0.05, CHROME);
}
// a white panel door (open, swung back against a wall): from hinge (hx, hz), leaf along +-x / +-z, w wide. turn (radians,
// about the hinge) swings it further round from there, so it can sit almost flat against a wall rather than stick out
export function openDoor(k, hx, hz, alongX, sign, w, { col = WHITE, h = 2.03, lever = CHROME, glazed = false, turn = 0 } = {}) {
  let dx = alongX ? sign : 0, dz = alongX ? 0 : sign;
  if (turn) { const c = Math.cos(turn), s = Math.sin(turn); [dx, dz] = [dx * c + dz * s, -dx * s + dz * c]; }
  const ry = Math.atan2(-dz, dx), nx = -dz, nz = dx;      // the leaf's own x runs from the hinge to the free edge; n = its face
  const at = (u, n = 0) => [hx + dx * u + nx * n, hz + dz * u + nz * n];        // u along the leaf, n off its face
  const B = (len, hh, t, u, y, cl, n = 0) => { const [x, z] = at(u, n); k.box(len, hh, t, x, y, z, cl, { rot: [0, ry, 0] }); };
  if (glazed) {       // a white frame round a big pane of glass (glazed = the level's glass-quad function)
    B(w, 0.12, 0.045, w / 2, 0.16, col); B(w, 0.12, 0.045, w / 2, h - 0.06, col); B(0.1, h, 0.045, 0.05, h / 2, col); B(0.1, h, 0.045, w - 0.05, h / 2, col); B(w, 0.18, 0.045, w / 2, 0.09, col);
    if (typeof glazed === 'function') { const [x0, z0] = at(0.1), [x1, z1] = at(w - 0.1), y0 = 0.22, y1 = h - 0.12; glazed([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]); }
  } else {
    B(w, h, 0.04, w / 2, h / 2, col);
    const pc = new THREE.Color(col).multiplyScalar(col === WHITE ? 0.97 : 1.25).getHex();      // (the raised panels: a shade off the door's own colour)
    for (const [py, ph] of [[0.55, 0.7], [1.45, 0.8]]) B(w - 0.24, ph, 0.046, w / 2, py, pc);
  }
  if (!(glazed && plated())) for (const s2 of [-1, 1]) { B(0.12, 0.02, 0.02, w - 0.12, 1.02, lever, s2 * 0.04); B(0.05, 0.08, 0.012, w - 0.07, 1.02, lever, s2 * 0.026); B(0.03, 0.025, 0.006, w - 0.07, 0.94, 0x2a2a2a, s2 * 0.026); }   // levers, roses, keyholes
  if (!(glazed && plated())) for (const y of [0.22, 1.0, 1.82]) { B(0.03, 0.1, 0.05, 0.0, y, 0x8a8e92); k.parts.push(part(new THREE.CylinderGeometry(0.009, 0.009, 0.11, 6), 0x8a8e92, [...[at(0)[0], y, at(0)[1]]])); }   // hinges
}
// floor-length curtains (pleated) either side of an opening on a chrome pole. axis 'x' = on a wall along x at z = c,
// d = the room side; a0..a1 = the opening
export function curtains(k, axis, c, a0, a1, d, top, { col = 0x8f9396, col2 = 0xc9a03a, y0 = 0.015 } = {}) {
  const B = (w, h, t, a, y, off, cl) => axis === 'x' ? k.box(w, h, t, a, y, c + d * off, cl) : k.box(t, h, w, c + d * off, y, a, cl);
  const at = (a, off) => axis === 'x' ? [a, c + d * off] : [c + d * off, a];
  // (the spare room's: one pleated curtain, its rings on a chrome pole, stood either side)
  if (col === 0xf0e2b4 && has(['sc-curtain', 'sc-finial']) && k.bag) { const ry = axis === 'x' ? (d > 0 ? 0 : Math.PI) : d * Math.PI / 2, P = (a, y) => axis === 'x' ? [a, y, c - d * 0.03, ry] : [c - d * 0.03, y, a, ry]; stand(k, 'sc-curtain', ...P(a0 - 0.13, top - 2.27)); stand(k, 'sc-curtain', ...P(a1 + 0.13, top - 2.27)); curtainPole({ k, W: k.bag }, axis, c + d * 0.09, a0 - 0.42, a1 + 0.42, top, d); return; }
  B(a1 - a0 + 0.8, 0.025, 0.025, (a0 + a1) / 2, top, 0.12, CHROME);
  for (const a of [a0 - 0.4, a1 + 0.4]) { B(0.06, 0.05, 0.05, a, top, 0.12, CHROME); B(0.02, 0.06, 0.12, a, top, 0.06, CHROME); }       // finials, brackets
  const dark = new THREE.Color(col).multiplyScalar(0.84).getHex(), H = top - 0.045 - y0;      // (y0: where they stop: the floor, or just above a unit under the window)
  for (const [s, e] of [[a0 - 0.38, a0 + 0.12], [a1 - 0.12, a1 + 0.38]]) { const n = 7, w = (e - s) / n;
    B(e - s, H, 0.012, (s + e) / 2, y0 + H / 2, 0.085, dark);                                                   // the lining behind the folds
    for (let i = 0; i < n; i++) { const [px, pz] = at(s + w * (i + 0.5), 0.1 + (i % 2) * 0.012);                     // each fold: a soft rounded pleat
      const g = new THREE.CylinderGeometry(w * 0.62, w * 0.62, H, 7, 1, true); g.scale(1, 1, 0.55); if (axis === 'z') g.rotateY(Math.PI / 2);
      k.parts.push(part(g, i % 2 ? col : new THREE.Color(col).multiplyScalar(0.93).getHex(), [px, y0 + H / 2, pz])); }
    B(e - s, 0.18, 0.09, (s + e) / 2, top - 0.12, 0.11, col2);                                                     // a band at the top (the heading)
    for (let i = 0; i < 8; i++) B(0.012, 0.012, 0.02, s + (i + 0.5) * (e - s) / 8, top, 0.12, 0x9a9ea2); }       // the rings
}
// a double bed: upholstered taupe headboard, white bedding, a grey throw and cushions. The head against a wall;
// ry = the way the foot points (0 = +z)
// (a themed room: duvet, throw, pillows and the three cushions' colours can be given)
export function bed(k, x, z, ry, { w = 1.5, l = 2.0, head = 0x9d9184, duvet = 0xf7f6f3, throwCol = 0x6e7275, pillow = 0xfafaf8, cushions = [0x2f6d73, 0xc9a03a, 0x2f6d73] } = {}) {
  const f = frame(x, z, ry), B = (ww, h, d, lx, y, lz, col, rx = 0) => Bx(k, f, ry, ww, h, d, lx, y, lz, col, rx);
  const sh = (c, m) => new THREE.Color(c).multiplyScalar(m).getHex(), MAT = 0xf4f2ee;
  // the divan base on little feet, the mattress (piped edges)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(k, f, ry, new THREE.CylinderGeometry(0.03, 0.025, 0.06, 8), 0x2a2a2a, sx * (w / 2 - 0.05), 0.03, sz * (l / 2 - 0.08));
  P(k, f, ry, rbox(w + 0.06, 0.26, l, 0.03), head, 0, 0.19, 0);
  P(k, f, ry, rbox(w, 0.22, l - 0.06, 0.04), MAT, 0, 0.43, 0.02);
  for (const y of [0.535, 0.325]) { for (const s of [-1, 1]) B(0.012, 0.012, l - 0.1, s * (w / 2 - 0.004), y, 0.02, 0xd8d4cc); B(w - 0.04, 0.012, 0.012, 0, y, l / 2 - 0.006, 0xd8d4cc); }
  // the duvet: over the top, hanging down the sides and the foot, turned down at the top; a couple of soft folds
  const DT = 0.545, dl = l - 0.42, dz = 0.19;
  P(k, f, ry, rbox(w + 0.04, 0.07, dl, 0.03), duvet, 0, DT + 0.035, dz);
  for (const s of [-1, 1]) P(k, f, ry, rbox(0.03, 0.26, dl, 0.012), duvet, s * (w / 2 + 0.017), DT - 0.1, dz);
  P(k, f, ry, rbox(w + 0.07, 0.26, 0.03, 0.012), duvet, 0, DT - 0.1, l / 2 + 0.018);
  P(k, f, ry, rbox(w + 0.06, 0.04, 0.26, 0.018), sh(duvet, 0.95), 0, DT + 0.085, -l / 2 + 0.62);                 // the turn-down
  for (const [u, rw, t] of [[-0.05, 0.55, 0.08], [0.22, 0.4, -0.1]]) P(k, f, ry, rbox(w * rw, 0.014, 0.07, 0.007).rotateY(t), sh(duvet, 0.97), t, DT + 0.072, u);
  P(k, f, ry, rbox(w + 0.12, 0.04, 0.55, 0.02), throwCol, 0, DT + 0.09, l / 2 - 0.36);                           // a throw across the foot...
  for (const s of [-1, 1]) P(k, f, ry, rbox(0.03, 0.24, 0.55, 0.01), throwCol, s * (w / 2 + 0.05), DT - 0.04, l / 2 - 0.36);   // ...hanging over the sides
  // pillows (two each side, stacked, leaning on the headboard), then three cushions leaning on the pillows
  // (worked out from their corners: the lower pillows lie on the mattress, the upper ones sit on them leaning on the
  // headboard, the cushions sit on the lower pillows leaning on the upper ones: touching, never inside each other)
  for (const s of [-1, 1]) { P(k, f, ry, rbox(w / 2 - 0.08, 0.13, 0.42, 0.06), pillow, s * w / 4, 0.6, -l / 2 + 0.27);
    P(k, f, ry, rbox(w / 2 - 0.1, 0.12, 0.38, 0.06), sh(pillow, 0.98), s * w / 4, 0.847, -l / 2 + 0.178, [-1.0, 0, 0]); }
  for (const [s, col] of [[-1, cushions[0]], [0, cushions[1]], [1, cushions[2]]]) P(k, f, ry, rbox(0.36, 0.32, 0.1, 0.05), col, s * 0.37, 0.835, -l / 2 + 0.435, [-0.42, 0, 0]);
  // the headboard: tall, upholstered, buttoned, panelled
  const hw = w + 0.3, hz = -l / 2 - 0.04;
  P(k, f, ry, rbox(hw, 1.25, 0.12, 0.05), head, 0, 0.72, hz);
  for (let i = -2; i <= 2; i++) B(0.012, 0.95, 0.02, i * hw / 5.4, 0.78, hz + 0.055, sh(head, 0.85));
  for (let r = 0; r < 3; r++) for (let i = -3; i <= 3; i++) if ((i + r) % 2 === 0) P(k, f, ry, sph(0.014, 6, 4), sh(head, 0.7), i * hw / 7.6, 0.9 + r * 0.17, hz + 0.062);
  rotBlock(k, x, z, ry, w + 0.3, l + 0.1, 0.7);
  { const b = k.blockers[k.blockers.length - 1]; k.colliders.push({ min: new THREE.Vector3(b.x0 + 0.05, 0, b.z0 + 0.05), max: new THREE.Vector3(b.x1 - 0.05, 0.6, b.z1 - 0.05) }); }   // (things dropped on it land on the duvet)
}
// an oak-effect bedside unit (two drawers), a lamp on it
export function bedside(k, x, z, ry, { lamp = true, opener = null, n = 0, loose = null } = {}) {
  const f = frame(x, z, ry), B = (w, h, d, lx, y, lz, col) => Bx(k, f, ry, w, h, d, lx, y, lz, col);
  if (!opener) { B(0.45, 0.5, 0.4, 0, 0.3, 0, OAK); B(0.45, 0.05, 0.4, 0, 0.03, 0, 0x2a2a2a);
    for (const y of [0.2, 0.42]) { B(0.42, 0.005, 0.01, 0, y + 0.1, 0.2, OAKD); B(0.12, 0.012, 0.02, 0, y, 0.205, BLK); } }
  else {      // TWO DRAWERS THAT OPEN: a hollow oak carcass, each drawer a tray with something in it
    const IN = 0xd8c49a, SOCKS = 'sc-drawer-c', BITS = n < 2 ? 'sc-drawer-a' : 'sc-drawer-b', REAL = has(['sc-bedside', SOCKS, BITS]);
    instead(k, REAL ? 'sc-bedside' : '', [x, 0, z, ry], () => { B(0.45, 0.05, 0.4, 0, 0.03, 0, 0x2a2a2a); B(0.45, 0.02, 0.4, 0, 0.54, 0, OAK); B(0.45, 0.02, 0.38, 0, 0.065, -0.01, OAK);
    for (const s2 of [-1, 1]) B(0.02, 0.47, 0.4, s2 * 0.215, 0.305, 0, OAK); B(0.41, 0.47, 0.02, 0, 0.305, -0.19, OAKD); B(0.41, 0.015, 0.36, 0, 0.3, -0.01, IN); });
    const [dx, dz] = [f.s, f.c];
    [[0.075, 0.295], [0.31, 0.53]].forEach(([y0, y1], r) => { const [px, pz] = f.at(0, 0.2);
      const leaf = opener('a bedside drawer', [px, y0, pz], { slide: [dx * 0.27, 0, dz * 0.27] }, () => {
        const h = y1 - y0; B(0.43, h - 0.006, 0.02, 0, y0 + h / 2, 0.19, OAK); B(0.42, 0.005, 0.01, 0, y1 - 0.004, 0.2, OAKD); B(0.12, 0.012, 0.02, 0, y0 + h * 0.55, 0.205, BLK);
        B(0.38, 0.01, 0.32, 0, y0 + 0.012, 0.02, IN); for (const s2 of [-1, 1]) B(0.01, h - 0.05, 0.32, s2 * 0.19, y0 + (h - 0.05) / 2 + 0.012, 0.02, IN); B(0.38, h - 0.05, 0.01, 0, y0 + (h - 0.05) / 2 + 0.012, -0.14, IN);
        if (r === 1) { B(0.13, 0.03, 0.19, -0.08, y0 + 0.032, 0.02, [0x2a4a7a, 0x7a2a2a][n % 2]); B(0.12, 0.002, 0.18, -0.08, y0 + 0.048, 0.02, 0xf2eee2); B(0.14, 0.025, 0.05, 0.1, y0 + 0.03, 0.05, 0x1a1b1d); }    // a paperback, a glasses case
        else for (let i = 0; i < 4; i++) B(0.07, 0.04, 0.12, -0.12 + i * 0.08, y0 + 0.037, 0.0, [0xf4f0e6, 0x3a3c40, 0xc8102e, 0x6a8ab0][(i + n) % 4]); });   // rolled socks
      if (REAL) dress(leaf, [[r === 1 ? BITS : SOCKS, 0, 0, 0, ry], ...(has('sc-bedside-front') ? [['sc-bedside-front', 0, 0, 0, ry]] : [])]);      // (its new front goes over the old one)
    }); }
  k.colliders.push({ min: new THREE.Vector3(x - 0.22, 0.5, z - 0.2), max: new THREE.Vector3(x + 0.22, 0.55, z + 0.2) });
  k.blockers.push({ x0: x - 0.24, x1: x + 0.24, z0: z - 0.24, z1: z + 0.24, y1: 0.55 });
  if (lamp) tableLamp(k, x, 0.55, z, { base: 0x9aa0a4 });
  if (loose) loose('object', 'a book', 0.4, () => { const [px, pz] = f.at(0.155, 0.07), cols = [0x1e4e7a, 0x8a1a2a, 0x2a5a3a, 0xd8b04a];      // a book on top, beside the lamp (clear of its base)
    k.box(0.12, 0.035, 0.19, px, 0.57, pz, cols[n % 4], { rot: [0, ry + 0.12, 0] }); k.box(0.11, 0.03, 0.18, px + 0.004, 0.57, pz, 0xf2eee2, { rot: [0, ry + 0.12, 0] }); });
}
// mirrored sliding wardrobes along a wall (axis 'x' = along x at z = c, d = the room side)
// mirror: floor-to-ceiling mirrored sliding doors (real mirror glass in slim grey frames)
export function mirrorWardrobe(k, axis, c, a0, a1, d, { h = 2.25, depth = 0.62, mirror = false } = {}) {
  const B = (w, hh, t, a, y, off, col, opts) => axis === 'x' ? k.box(w, hh, t, a, y, c + d * off, col, opts) : k.box(t, hh, w, c + d * off, y, a, col, opts);
  const m = (a0 + a1) / 2, len = a1 - a0;
  B(len, h, depth, m, h / 2, depth / 2, 0xe8e6e2, { block: true });
  if (mirror) {
    const n = Math.max(2, Math.round(len / 0.95)), w = len / n, FR = 0x7e858a;
    for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5), off = depth + 0.006 + (i % 2) * 0.028;
      B(w + 0.01, h - 0.05, 0.016, a, h / 2, off, FR);                                                    // the slim frame (it shows round the glass)
      const g = [w - 0.05, h - 0.13, 0.006, a, h / 2, off + 0.0085];                                      // the mirror glass: a real one, like the red bedroom's
      if (k.bag) axis === 'x' ? k.bag.tbox('mirror', g[0], g[1], g[2], g[3], g[4], c + d * g[5], 1) : k.bag.tbox('mirror', g[2], g[1], g[0], c + d * g[5], g[4], g[3], 1);
      else B(...g, i % 2 ? 0xd9e2e7 : 0xd0dade);
    }
    B(len, 0.05, 0.07, m, h - 0.025, depth + 0.035, FR); B(len, 0.05, 0.07, m, 0.025, depth + 0.035, FR);     // the top and bottom tracks
    return;
  }
  const n = Math.max(2, Math.round(len / 0.9)), w = len / n;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5); B(w - 0.03, h - 0.12, 0.02, a, h / 2, depth + 0.01 + (i % 2) * 0.03, i % 2 ? 0xb9c8d0 : 0xa9bac4); B(w - 0.01, h - 0.08, 0.015, a, h / 2, depth + 0.004 + (i % 2) * 0.03, 0x9aa0a4); }
  B(len, 0.04, 0.06, m, h - 0.02, depth + 0.03, 0x9aa0a4); B(len, 0.04, 0.06, m, 0.02, depth + 0.03, 0x9aa0a4);
}
// a fitted white bath along a wall (panelled, wall to wall from a0 to a1) with a chrome shower over it at the a1 end and a
// glass screen; ledge = a tiled shelf boxed in at the a0 end (toiletries on it); axis 'z' = along z at x = c, d = room side
export function bath(k, axis, c, a0, a1, d, { ledge = 0, width = 0.75 } = {}) {
  const m = (a0 + a1) / 2, len = a1 - a0, B = (w, h, t, a, y, off, col, opts) => axis === 'x' ? k.box(w, h, t, a, y, c + d * off, col, opts) : k.box(t, h, w, c + d * off, y, a, col, opts);
  const hw = width / 2, t0 = a0 + ledge, tm = (t0 + a1) / 2, tl = a1 - t0;
  B(len, 0.56, width, m, 0.28, hw, 0xf8f8f6, { block: true });                       // the bath panel, wall to wall
  B(len, 0.03, width + 0.02, m, 0.575, hw + 0.01, 0xfbfbfa);                         // its rim
  B(tl - 0.16, 0.035, width - 0.18, tm, 0.575, hw, 0xe4eef2);                        // the tub
  for (let i = 1; i < Math.round(len / 0.6); i++) B(0.006, 0.5, 0.004, a0 + i * len / Math.round(len / 0.6), 0.27, width + 0.002, 0xe6e6e2);   // the panel's joints
  if (ledge > 0.05) { B(ledge, 0.012, width, a0 + ledge / 2, 0.596, hw, 0xdcd8d0);
    [[0.12, 0.2, 0xf4f4f4, 0.035], [0.25, 0.15, 0x2f6d73, 0.03], [0.35, 0.12, 0xc9a03a, 0.04]].forEach(([u, h, col, r]) => { if (u < ledge - 0.05) { const a = a0 + u, o = c + d * (width * 0.6); axis === 'x' ? k.cyl(r, r, h, a, 0.6 + h / 2, o, col, 10) : k.cyl(r, r, h, o, 0.6 + h / 2, a, col, 10); } }); }
  B(0.04, 1.4, 0.04, a1 - 0.25, 1.4, 0.06, CHROME); B(0.2, 0.02, 0.2, a1 - 0.25, 2.1, 0.16, CHROME); B(0.12, 0.12, 0.06, a1 - 0.25, 1.0, 0.04, CHROME);
  B(0.8, 1.4, 0.01, a1 - 0.85 + 0.4, 1.27, width, 0xcfe6ee);       // the glass screen
  B(0.03, 1.4, 0.03, a1 - 0.85, 1.27, width, CHROME);
}
// a grey gloss vanity unit + basin, an LED mirror above (axis/c/d as above; a = centre)
export function vanity(k, axis, c, a, d, { w = 0.7 } = {}) {
  const B = (ww, h, t, aa, y, off, col, opts) => axis === 'x' ? k.box(ww, h, t, aa, y, c + d * off, col, opts) : k.box(t, h, ww, c + d * off, y, aa, col, opts);
  instead(k, 'basin-top', axis === 'x' ? [a, 0.785, c + d * 0.226, d > 0 ? 0 : Math.PI, { k: [(w + 0.02) / 0.62, 1, 0.957] }] : [c + d * 0.226, 0.785, a, d * Math.PI / 2, { k: [(w + 0.02) / 0.62, 1, 0.957] }], () => {
  B(w, 0.5, 0.42, a, 0.55, 0.21, 0x8a8e92, { block: true }); B(w + 0.02, 0.06, 0.45, a, 0.83, 0.225, 0xf8f8f6, { collide: true }); B(w * 0.6, 0.02, 0.28, a, 0.86, 0.24, 0xe6eef0);
  B(0.03, 0.14, 0.03, a, 0.93, 0.07, CHROME); B(0.03, 0.03, 0.12, a, 0.99, 0.12, CHROME); });
  instead(k, w === 0.6 && has('basin-top') ? 'sc-ensvanity' : '', axis === 'x' ? [a, 0, c, d > 0 ? 0 : Math.PI] : [c, 0, a, d * Math.PI / 2], () => {
  if (has('basin-top')) { B(w, 0.49, 0.02, a, 0.545, 0.41, 0x8a8e92); B(w, 0.02, 0.4, a, 0.31, 0.2, 0x8a8e92); for (const s of [-1, 1]) B(0.02, 0.49, 0.4, a + s * (w / 2 - 0.01), 0.545, 0.2, 0x8a8e92); }      // (hollow, for the bowl to sink into)
  B(w - 0.06, 0.7, 0.02, a, 1.5, 0.012, 0xb8c6cc); B(w - 0.02, 0.74, 0.012, a, 1.5, 0.006, 0xfaf6ea); });
  if (w === 0.6 && has(['basin-top', 'sc-ensvanity']) && k.bag) axis === 'x' ? k.bag.tbox('mirror', 0.54, 0.7, 0.002, a, 1.5, c + d * 0.0146, 1) : k.bag.tbox('mirror', 0.002, 0.7, 0.54, c + d * 0.0146, 1.5, a, 1);      // (its glass)
  k.lamp(axis === 'x' ? a : c + d * 0.03, 1.5, axis === 'x' ? c + d * 0.03 : a, 0xfff6e0, 0.0, false);
}
// a close-coupled toilet against a wall: the pan, the cistern with its lid and a chrome flush button, a soft-close seat
// (a ring) and the lid up against the cistern
export function toilet(k, axis, c, a, d) {
  const B = (ww, h, t, aa, y, off, col) => axis === 'x' ? k.box(ww, h, t, aa, y, c + d * off, col) : k.box(t, h, ww, c + d * off, y, aa, col);
  const at = (aa, off) => axis === 'x' ? [aa, c + d * off] : [c + d * off, aa];
  B(0.38, 0.36, 0.17, a, 0.6, 0.085, 0xf8f8f6); B(0.4, 0.025, 0.19, a, 0.7925, 0.095, 0xfbfbfa);                // the cistern, its lid
  { const [px, pz] = at(a, 0.09); k.cyl(0.028, 0.028, 0.012, px, 0.811, pz, CHROME, 12); k.cyl(0.012, 0.012, 0.004, px - 0.012 * (axis === 'x'), 0.818, pz - 0.012 * (axis !== 'x'), 0xb0b4b8, 8); }
  B(0.3, 0.06, 0.4, a, 0.03, 0.4, 0xf2f2f0);                                                                       // the foot
  { const [px, pz] = at(a, 0.42); k.parts.push(part(new THREE.CylinderGeometry(0.19, 0.15, 0.34, 18), 0xf6f6f4, [px, 0.23, pz], [0, 0, 0], axis === 'x' ? [1, 1, 1.25] : [1.25, 1, 1]));   // the pan
    k.parts.push(part(new THREE.CylinderGeometry(0.17, 0.17, 0.004, 18), 0xd8e4e8, [px, 0.398, pz], [0, 0, 0], axis === 'x' ? [1, 1, 1.25] : [1.25, 1, 1]));
    const ring = new THREE.TorusGeometry(0.155, 0.028, 5, 20); ring.rotateX(Math.PI / 2); ring.scale(axis === 'x' ? 1 : 1.25, 0.55, axis === 'x' ? 1.25 : 1);
    k.parts.push(part(ring, 0xffffff, [px, 0.415, pz])); }                                                       // the seat
  B(0.38, 0.4, 0.022, a, 0.625, 0.205, 0xfdfdfc); B(0.04, 0.03, 0.04, a - 0.12, 0.425, 0.205, CHROME); B(0.04, 0.03, 0.04, a + 0.12, 0.425, 0.205, CHROME);   // the lid (up), its hinges
  k.blockers.push(axis === 'x' ? { x0: a - 0.2, x1: a + 0.2, z0: Math.min(c, c + d * 0.7), z1: Math.max(c, c + d * 0.7), y1: 0.8 } : { x0: Math.min(c, c + d * 0.7), x1: Math.max(c, c + d * 0.7), z0: a - 0.2, z1: a + 0.2, y1: 0.8 });
}
// a chrome ladder towel rail on a wall, a towel folded over it (axis 'x' = along x at z = c, d = the room side)
export function towelRail(k, axis, c, a, d, { w = 0.5, y0 = 0.25, h = 1.1, towel = 0xf4f0e6, towel2 = null } = {}) {
  const B = (ww, hh, t, aa, y, off, col) => axis === 'x' ? k.box(ww, hh, t, aa, y, c + d * off, col) : k.box(t, hh, ww, c + d * off, y, aa, col);
  if (axis === 'x' && w === 0.5 && towel2 === 0xc8102e && stand(k, 'sc-ensrail', a, y0 - 0.45, c, d > 0 ? 0 : Math.PI)) return;      // (the en-suite's)
  for (const s of [-1, 1]) { B(0.03, h, 0.03, a + s * w / 2, y0 + h / 2, 0.065, CHROME); for (const y of [y0 + 0.1, y0 + h - 0.1]) B(0.02, 0.02, 0.05, a + s * w / 2, y, 0.03, CHROME); }
  const n = Math.round(h / 0.12); for (let i = 0; i < n; i++) B(w, 0.018, 0.018, a, y0 + 0.05 + i * (h - 0.1) / (n - 1), 0.065, CHROME);
  B(w - 0.08, 0.55, 0.012, a, y0 + h - 0.32, 0.05, towel); B(w - 0.08, 0.5, 0.012, a, y0 + h - 0.3, 0.083, towel); B(w - 0.08, 0.025, 0.045, a, y0 + h - 0.045, 0.065, towel);
  if (towel2 != null) { B(w - 0.16, 0.32, 0.012, a, y0 + 0.4, 0.047, towel2); B(w - 0.16, 0.3, 0.012, a, y0 + 0.41, 0.084, towel2); B(w - 0.16, 0.022, 0.045, a, y0 + 0.565, 0.065, towel2); }
}
// a white door lining and architrave round an inner doorway (both faces of a wall t thick): axis 'x' = the wall runs along
// x at z = c; s0..s1 the opening, top the lintel
export function architrave(k, axis, c, s0, s1, top, t = 0.1, { col = WHITE } = {}) {
  const B = (ww, hh, dd, aa, y, off) => axis === 'x' ? k.box(ww, hh, dd, aa, y, c + off, col) : k.box(dd, hh, ww, c + off, y, aa, col);
  B(0.02, top, t + 0.004, s0 + 0.01, top / 2, 0); B(0.02, top, t + 0.004, s1 - 0.01, top / 2, 0); B(s1 - s0, 0.02, t + 0.004, (s0 + s1) / 2, top - 0.01, 0);   // the lining
  for (const side of [-1, 1]) { const off = side * (t / 2 + 0.008);
    B(0.07, top + 0.07, 0.016, s0 - 0.035, (top + 0.07) / 2, off); B(0.07, top + 0.07, 0.016, s1 + 0.035, (top + 0.07) / 2, off); B(s1 - s0 + 0.14, 0.07, 0.016, (s0 + s1) / 2, top + 0.035, off); }
}
// a white socket (double) or light switch on a wall face (axis 'x' = the wall along x at z = c, d = the room side)
export function socket(k, axis, c, a, y, d, { sw = false, dbl = true } = {}) {
  const B = (ww, hh, t, aa, yy, off, col) => axis === 'x' ? k.box(ww, hh, t, aa, yy, c + d * off, col) : k.box(t, hh, ww, c + d * off, yy, aa, col);
  if ((sw || dbl) && stand(k, sw ? 'sc-switch' : 'sc-socket', ...(axis === 'x' ? [a, y, c, d > 0 ? 0 : Math.PI] : [c, y, a, d * Math.PI / 2]))) return;
  if (sw) { B(0.086, 0.086, 0.01, a, y, 0.005, 0xf8f8f6); B(0.03, 0.05, 0.008, a, y, 0.012, 0xeeeeec); return; }
  const w = dbl ? 0.146 : 0.086; B(w, 0.086, 0.01, a, y, 0.005, 0xf8f8f6);
  for (const u of dbl ? [-0.036, 0.036] : [0]) { for (const [dx, dy, ww, hh] of [[0, 0.016, 0.006, 0.012], [-0.012, -0.008, 0.01, 0.005], [0.012, -0.008, 0.01, 0.005]]) B(ww, hh, 0.004, a + u + dx, y + dy, 0.0105, 0x3a3a3a);
    B(0.012, 0.008, 0.004, a + u + 0.024, y + 0.028, 0.0105, 0xc8c8c4); }
}
// a rug with a border and a fringe at its ends (along x: the fringe on the x ends)
export function rug(k, x0, z0, x1, z1, col, border, { y = 0.013, fringe = 0xece4d4 } = {}) {
  const t = 0.006, bw = 0.09, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (Math.abs(x1 - x0 - 2.8) < 0.01 && Math.abs(z1 - z0 - 2.4) < 0.01 && has('sc-rug')) { for (const ry of [0, Math.PI]) stand(k, 'sc-rug', cx, y - 0.001, cz, ry); return; }      // (the spare room's, in two halves)
  k.box(x1 - x0, t, z1 - z0, cx, y + t / 2, cz, col);
  for (const s of [-1, 1]) { k.box(x1 - x0 - 0.08, 0.0015, bw, cx, y + t + 0.0008, cz + s * ((z1 - z0) / 2 - 0.04 - bw / 2), border); k.box(bw, 0.0015, z1 - z0 - 0.08 - 2 * bw, cx + s * ((x1 - x0) / 2 - 0.04 - bw / 2), y + t + 0.0008, cz, border); }
  const n = Math.round((z1 - z0) / 0.05); for (const xe of [x0, x1]) for (let i = 0; i < n; i++) k.box(0.05, 0.003, 0.012, xe + (xe === x0 ? -0.022 : 0.022), y + 0.0015, z0 + (i + 0.5) * (z1 - z0) / n, fringe);
}
// a wall-hung desk with a chair, a laptop
export function desk(k, axis, c, a, d, { w = 1.2 } = {}) {
  const B = (ww, h, t, aa, y, off, col, opts) => axis === 'x' ? k.box(ww, h, t, aa, y, c + d * off, col, opts) : k.box(t, h, ww, c + d * off, y, aa, col, opts);
  B(w, 0.04, 0.55, a, 0.74, 0.275, OAK, { collide: true, block: true }); B(w, 0.16, 0.45, a, 0.64, 0.225, 0xeceae6);
  B(0.34, 0.012, 0.24, a, 0.766, 0.3, 0x3a3c40); B(0.34, 0.22, 0.012, a, 0.88, 0.17, 0x2a2c30);
  const cx = axis === 'x' ? a : c + d * 0.85, cz = axis === 'x' ? c + d * 0.85 : a;
  k.cyl(0.24, 0.26, 0.08, cx, 0.47, cz, 0x4a4e55, 14); k.cyl(0.03, 0.03, 0.4, cx, 0.24, cz, BLK, 6); k.cyl(0.28, 0.28, 0.02, cx, 0.03, cz, BLK, 5);
  axis === 'x' ? k.box(0.44, 0.42, 0.06, cx, 0.75, cz + d * 0.22, 0x4a4e55) : k.box(0.06, 0.42, 0.44, cx + d * 0.22, 0.75, cz, 0x4a4e55);
  k.seats.push({ x: cx, z: cz, yaw: axis === 'x' ? (d > 0 ? Math.PI : 0) : (d > 0 ? -Math.PI / 2 : Math.PI / 2), h: 0.5 });
}
// a picture frame (black) holding a texture, flat on a wall (axis/c/d as above)
export function framed(k, axis, c, a, y, w, h, d, tex, { frameCol = 0x1e1f21, mount = 0xf6f4ee } = {}) {
  mould(k, axis, c, a, y, d, { W: w + 0.06, H: h + 0.06, w: w - 0.08, h: h - 0.08, z: 0.035, col: frameCol, mount });
  if (axis === 'x') { k.label('art', w - 0.08, h - 0.08, [a, y, c + d * 0.035], [0, d > 0 ? 0 : Math.PI, 0], { tex }); }
  else { k.label('art', w - 0.08, h - 0.08, [c + d * 0.035, y, a], [0, d > 0 ? Math.PI / 2 : -Math.PI / 2, 0], { tex }); }
}
// a low LED downlight in a ceiling (a bright disc)
// (a rolled white rim standing a few millimetres proud of the ceiling, sloping in to the lamp set back in the middle of it)
let RIM = null;
export function downlight(k, x, y, z) {
  if (!RIM) { RIM = new THREE.LatheGeometry([[0.0475, -0.001], [0.0465, -0.0052], [0.044, -0.0066], [0.0405, -0.006], [0.0375, -0.0035], [0.034, -0.0012]].map(p => new THREE.Vector2(...p)), 20); }
  k.parts.push(part(RIM.clone(), 0xecebe6, [x, y, z])); k.cyl(0.0345, 0.0345, 0.001, x, y - 0.001, z, 0xd8d4ca, 20); k.lamp(x, y - 0.0022, z, 0xfff6e6, 0.026, false); }
