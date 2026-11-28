// Sandy Bay, room by room from the family's photos (2): THE KITCHEN-DINER (dark charcoal woodgrain units, handleless with
// J-pull lips, a dark woodgrain worktop with a rounded edge; the gas hob and the chimney hood over white metro tiles, the
// lit double oven in its tower, the tall housing unit by the back door, the island with its rounded end and the dark grey
// stools, the dining table under its polka-dot cloth, the dark grey chairs, the telly) and NAN'S BEDROOM (the mirrored
// sliding wardrobes, the divan with the ditsy floral duvet, the satin runner, the pink corduroy cushions, the grey
// eyelet curtains and vertical blinds, the radiator with the airer over it, the telly in the corner, the heart on the door).
// Built at floor level (y = 0). The textured / shiny parts go into the level's Bag by key (one draw each).
import * as THREE from 'three';
import { part, sph } from '../geo.js';
import { metreUV } from './sandybay_estate.js';
import { bulb } from './sandybay_props.js';
import * as TX from './sandybay_tex.js';
import { rbox, bag, chromeBox, chromeCyl, inside, basis, P, drawnCurtain, curtainPole } from './sandybay_rooms.js';

const DARK = 0x29292b, PLINTH = 0x141516, GROOVE = 0x0f1011, STEEL = 0xbcc0c3;
// a textured geometry (already in place) mapped in metres into a bag key
const tgeo = (W, key, g, tile = 1) => { g = g.index ? g.toNonIndexed() : g; W.add(key, metreUV(g, tile)); };
// a box along a run: axis 'x' = the run along x against a wall at z = c (dir = the room side), a = along, off = out from the wall
const runBox = (k, axis, c, dir) => (len, h, d, a, y, off, col, opts) => axis === 'x' ? k.box(len, h, d, a, y, c + dir * off, col, opts) : k.box(d, h, len, c + dir * off, y, a, col, opts);
const runTex = (W, axis, c, dir) => (key, len, h, d, a, y, off) => axis === 'x' ? W.tbox(key, len, h, d, a, y, c + dir * off, 1) : W.tbox(key, d, h, len, c + dir * off, y, a, 1);

// ---------------------------------------------------------------- the kitchen's units
// BASE UNITS along a wall (a0..a1): woodgrain fronts (doors, a 3-drawer stack where asked), J-pull grooves along their
// tops, a black plinth (a stainless heater grille where asked), the dark woodgrain worktop 38 mm thick, its front rounded
export function kBase({ k, W }, axis, c, a0, a1, dir, { depth = 0.6, skip = [], drawers = [], vent = null, top = true, ends = [] } = {}) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), len = a1 - a0, m = (a0 + a1) / 2;
  B(len, 0.825, depth - 0.04, m, 0.1 + 0.825 / 2, (depth - 0.04) / 2, DARK, { block: true, collide: true });
  B(len, 0.1, depth - 0.08, m, 0.05, (depth - 0.08) / 2, PLINTH);
  if (top) { TT('ktop', len + 0.01, 0.038, depth + 0.01, m, 0.911, (depth + 0.01) / 2);
    const g = new THREE.CylinderGeometry(0.019, 0.019, len + 0.01, 10, 1); axis === 'x' ? g.rotateZ(Math.PI / 2) : g.rotateX(Math.PI / 2); g.translate(axis === 'x' ? m : c + dir * (depth + 0.01), 0.911, axis === 'x' ? c + dir * (depth + 0.01) : m); tgeo(W, 'ktop', g); }
  const n = Math.max(1, Math.round(len / 0.6)), w = len / n;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5); if (skip.some(([s0, s1]) => a > s0 && a < s1)) continue;
    const dr = drawers.some(([s0, s1]) => a > s0 && a < s1), rows = dr ? [[0.1, 0.34], [0.36, 0.6], [0.62, 0.86]] : [[0.1, 0.86]];
    for (const [y0, y1] of rows) { TT('kwood', w - 0.006, y1 - y0, 0.02, a, (y0 + y1) / 2, depth - 0.01); B(w - 0.006, 0.022, 0.016, a, y1 + 0.011, depth - 0.022, GROOVE); B(w - 0.006, 0.004, 0.02, a, y1 + 0.024, depth - 0.01, 0x3a3a3c); } }
  for (const ae of ends) TT('kwood', 0.02, 0.89, depth, ae, 0.445, depth / 2);
  if (vent != null) { B(0.4, 0.07, 0.01, vent, 0.05, depth - 0.07, STEEL); for (let i = 0; i < 14; i++) B(0.006, 0.05, 0.012, vent - 0.17 + i * 0.026, 0.05, depth - 0.068, 0x5a5e60); }
}
// WALL UNITS: woodgrain doors with a handleless lip along the bottom, a dark shadow gap under them, an LED strip
export function kWall({ k, W }, axis, c, a0, a1, dir, { y0 = 1.45, h = 0.72, depth = 0.35, ends = [] } = {}) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), len = a1 - a0, m = (a0 + a1) / 2;
  B(len, h, depth - 0.02, m, y0 + h / 2, (depth - 0.02) / 2, DARK);
  B(len - 0.04, 0.012, 0.03, m, y0 - 0.006, depth - 0.08, 0xfff2d8);
  const n = Math.max(1, Math.round(len / 0.5)), w = len / n;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5); TT('kwood', w - 0.006, h - 0.03, 0.02, a, y0 + 0.03 + (h - 0.03) / 2, depth - 0.01); B(w - 0.006, 0.026, 0.016, a, y0 + 0.013, depth - 0.022, GROOVE); }
  TT('kwood', len + 0.01, 0.02, depth + 0.01, m, y0 + h + 0.01, (depth + 0.01) / 2);
  for (const ae of ends) TT('kwood', 0.02, h + 0.02, depth, ae, y0 + h / 2, depth / 2);
}
// THE OVEN TOWER: floor to near the ceiling; a black plinth with round vents, a woodgrain door below, the built-in
// stainless DOUBLE OVEN (two black glass doors with long bar handles, both lit with roast potatoes on their trays; a
// control strip with four knobs, a little clock and red lights), a woodgrain door above
export function kOvenTower({ k, W, glassQuad }, axis, c, a0, a1, dir, h) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), w = a1 - a0, m = (a0 + a1) / 2, D = 0.6;
  B(w, 0.62, D - 0.02, m, 0.31, (D - 0.02) / 2, DARK, { block: true, collide: true }); B(w, h - 1.62, D - 0.02, m, (h + 1.62) / 2, (D - 0.02) / 2, DARK, { collide: true });
  B(w, 1.0, D - 0.24, m, 1.12, (D - 0.24) / 2, DARK, { block: true });
  B(w - 0.004, 0.12, 0.02, m, 0.06, D - 0.03, PLINTH); for (const u of [-0.18, 0.18]) { const [x, z] = axis === 'x' ? [m + u, c + dir * (D - 0.018)] : [c + dir * (D - 0.018), m + u]; k.parts.push(part(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 14).rotateX(Math.PI / 2).rotateY(axis === 'x' ? 0 : Math.PI / 2), 0x2a2b2d, [x, 0.06, z])); }
  TT('kwood', w - 0.006, 0.46, 0.02, m, 0.13 + 0.23, D - 0.01); B(w - 0.006, 0.022, 0.016, m, 0.6, D - 0.022, GROOVE);
  // the oven's stainless surround (0.62 .. 1.62): the control strip on top, the bands between and beside the doors
  B(w - 0.01, 0.1, 0.02, m, 1.57, D - 0.012, STEEL); B(w - 0.01, 0.04, 0.02, m, 0.64, D - 0.012, STEEL); B(w - 0.01, 0.03, 0.02, m, 1.175, D - 0.012, STEEL);
  for (const sgn of [-1, 1]) B(0.025, 1.0, 0.02, m + sgn * (w / 2 - 0.0175), 1.12, D - 0.012, STEEL);
  B(w - 0.06, 0.08, 0.006, m, 1.565, D + 0.001, 0x9ea2a5);
  for (const u of [-0.2, -0.13, 0.13, 0.2]) { const [x, z] = axis === 'x' ? [m + u * w / 0.6, c + dir * (D + 0.01)] : [c + dir * (D + 0.01), m + u * w / 0.6]; chromeCyl(W, 0.017, 0.022, x, 1.565, z, axis === 'x' ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2], 14); }
  B(0.1, 0.035, 0.006, m, 1.565, D + 0.004, 0x0b0b0c); B(0.06, 0.014, 0.004, m, 1.565, D + 0.008, 0xff6a2a);
  for (const u of [-0.25, 0.25]) B(0.008, 0.008, 0.006, m + u * w / 0.6, 1.585, D + 0.005, 0xff2a1a);
  const gq = axis === 'x' ? (u0, u1, ya, yb) => glassQuad([m + u0, ya, c + dir * (D + 0.004)], [m + u1, ya, c + dir * (D + 0.004)], [m + u1, yb, c + dir * (D + 0.004)], [m + u0, yb, c + dir * (D + 0.004)]) : (u0, u1, ya, yb) => glassQuad([c + dir * (D + 0.004), ya, m + u0], [c + dir * (D + 0.004), ya, m + u1], [c + dir * (D + 0.004), yb, m + u1], [c + dir * (D + 0.004), yb, m + u0]);
  // the two ovens (the main oven below, bigger; the top oven above): black glass doors round a window on to the lit oven
  for (const [y0, y1] of [[0.66, 1.16], [1.19, 1.52]]) { const hh = y1 - y0, ym = (y0 + y1) / 2, ww = w - 0.05, iw = ww - 0.2, ih = hh - 0.14, iy = ym;
    B(ww, 0.07, 0.012, m, y1 - 0.035, D + 0.002, 0x0d0e0f); B(ww, 0.07, 0.012, m, y0 + 0.035, D + 0.002, 0x0d0e0f); for (const sgn of [-1, 1]) B(0.1, hh - 0.14, 0.012, m + sgn * (ww / 2 - 0.05), ym, D + 0.002, 0x0d0e0f);
    B(iw, ih, 0.004, m, iy, D - 0.215, 0xc8702a); B(iw, ih * 0.45, 0.004, m, iy + ih * 0.25, D - 0.21, 0xe8963e);
    for (const sgn of [-1, 1]) B(0.004, ih, 0.21, m + sgn * iw / 2, iy, D - 0.11, 0x4a2a14); B(iw, 0.004, 0.21, m, iy + ih / 2, D - 0.11, 0x6a3a1a); B(iw, 0.004, 0.21, m, iy - ih / 2, D - 0.11, 0x2a1a10);
    B(iw - 0.01, 0.008, 0.18, m, iy - ih * 0.2, D - 0.11, 0x3a3a3c);
    for (let i = 0; i < 10; i++) { const u = -iw / 2 + 0.04 + (i % 5) * (iw - 0.08) / 4, o = D - 0.06 - Math.floor(i / 5) * 0.08, [x, z] = axis === 'x' ? [m + u, c + dir * o] : [c + dir * o, m + u]; k.parts.push(part(sph(0.024, 7, 5), i % 3 ? 0xe0a246 : 0xd08a30, [x, iy - ih * 0.2 + 0.022, z], [0, i, 0], [1.2, 0.8, 1])); }
    for (let r = 0; r < 2; r++) B(iw, 0.004, 0.004, m, iy + ih * (0.05 + r * 0.25), D - 0.04, 0x8a8a8a);
    gq(-iw / 2, iw / 2, y0 + 0.07, y1 - 0.07);
    k.lamp(axis === 'x' ? m : c + dir * (D - 0.12), iy + ih * 0.35, axis === 'x' ? c + dir * (D - 0.12) : m, 0xffb060, 0.0, true);
    const hy = y1 - 0.045, [hx, hz] = axis === 'x' ? [m, c + dir * (D + 0.045)] : [c + dir * (D + 0.045), m]; chromeCyl(W, 0.011, w - 0.14, hx, hy, hz, axis === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], 10);
    for (const u of [-1, 1]) { const [sx, sz] = axis === 'x' ? [m + u * (w / 2 - 0.1), c + dir * (D + 0.025)] : [c + dir * (D + 0.025), m + u * (w / 2 - 0.1)]; chromeBox(W, 0.02, 0.02, 0.03, sx, hy, sz); } }
  { const [lx, lz] = axis === 'x' ? [m, c + dir * (D + 0.012)] : [c + dir * (D + 0.012), m]; k.label('NANSWORTH', 0.07, 0.016, [lx, 0.69, lz], [0, axis === 'x' ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2), 0], { bg: '#0d0e0f', fg: '#d8d8d8', border: null, size: 60 }); }
  TT('kwood', w - 0.006, h - 1.66, 0.02, m, 1.64 + (h - 1.66) / 2, D - 0.01); B(w - 0.006, 0.022, 0.016, m, 1.63, D - 0.022, GROOVE);
}
// THE TALL HOUSING UNIT by the back door: a cupboard door at the top, a tall door in the middle, an OPEN RECESS at the
// bottom (dark inside: the pedal bin and the carrier bags)
export function kHousing({ k, W }, axis, c, a0, a1, dir, h) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), w = a1 - a0, m = (a0 + a1) / 2, D = 0.6;
  B(w, h - 0.56, D - 0.02, m, 0.56 + (h - 0.56) / 2, (D - 0.02) / 2, DARK, { collide: true });
  B(w, 0.56, 0.02, m, 0.28, 0.01, 0x111213); B(w, 0.02, D, m, 0.01, D / 2, 0x161718);
  for (const s of [-1, 1]) TT('kwood', 0.02, h, D, m + s * (w / 2 - 0.01), h / 2, D / 2);
  TT('kwood', w - 0.046, 0.02, D, m, 0.55, D / 2);
  TT('kwood', w - 0.046, 1.18, 0.02, m, 0.58 + 0.59, D - 0.01); B(w - 0.046, 0.022, 0.016, m, 1.78, D - 0.022, GROOVE);
  TT('kwood', w - 0.046, h - 1.82, 0.02, m, 1.8 + (h - 1.82) / 2, D - 0.01);
  { const [bx, bz] = axis === 'x' ? [m - w * 0.15, c + dir * 0.3] : [c + dir * 0.3, m - w * 0.15]; chromeCyl(W, 0.13, 0.4, bx, 0.22, bz, null, 18); k.cyl(0.132, 0.132, 0.02, bx, 0.43, bz, 0x1a1a1c, 18); k.box(0.08, 0.02, 0.05, bx, 0.03, bz + (axis === 'x' ? dir * 0.14 : 0), 0x1a1a1c); }
  for (let i = 0; i < 3; i++) { const [px, pz] = axis === 'x' ? [m + w * 0.22, c + dir * (0.2 + i * 0.12)] : [c + dir * (0.2 + i * 0.12), m + w * 0.22]; k.parts.push(part(rbox(0.16, 0.22 - i * 0.04, 0.12, 0.04), [0x3a7ad8, 0xf2f2f0, 0x5a9a2a][i], [px, 0.13, pz], [0, i * 0.5, 0.1 * i])); }
  B(w - 0.06, 0.04, 0.03, m, h - 0.02, D - 0.015, DARK);
}
// THE GAS HOB: stainless, five burners (a wok burner in the middle) under black cast-iron pan supports, knobs along the front
export function gasHob({ k, W }, axis, c, a, dir, wt) {
  const B = runBox(k, axis, c, dir), at = (u, o) => axis === 'x' ? [a + u, c + dir * o] : [c + dir * o, a + u];
  B(0.75, 0.008, 0.5, a, wt + 0.004, 0.31, 0xc8ccd0); B(0.76, 0.004, 0.51, a, wt + 0.001, 0.31, 0x8a8e92);
  for (const [u, o, r] of [[-0.24, 0.18, 0.04], [-0.24, 0.42, 0.05], [0, 0.3, 0.065], [0.24, 0.18, 0.05], [0.24, 0.42, 0.04]]) { const [x, z] = at(u, o);
    k.cyl(r + 0.02, r + 0.02, 0.006, x, wt + 0.011, z, 0x2a2a2c, 18); k.cyl(r, r, 0.014, x, wt + 0.018, z, 0x111112, 18); k.cyl(r * 0.6, r * 0.6, 0.004, x, wt + 0.026, z, 0x3a3a3c, 14); }
  // the pan supports: three grids of black bars
  for (const [u0, u1] of [[-0.37, -0.12], [-0.12, 0.12], [0.12, 0.37]]) { const um = (u0 + u1) / 2, uw = u1 - u0;
    for (const o of [0.08, 0.3, 0.53]) B(uw, 0.014, 0.012, a + um, wt + 0.036, o, 0x0c0c0d);
    for (const u of [u0 + 0.006, um, u1 - 0.006]) B(0.012, 0.014, 0.46, a + u, wt + 0.036, 0.305, 0x0c0c0d);
    for (const [du, dO] of [[-0.05, 0.18], [0.05, 0.18], [-0.05, 0.42], [0.05, 0.42]]) B(0.008, 0.03, 0.03, a + um + du * (uw / 0.25), wt + 0.028, dO, 0x0c0c0d); }
  for (let i = 0; i < 5; i++) { const [x, z] = at(-0.3 + i * 0.15, 0.585); k.cyl(0.018, 0.02, 0.025, x, wt + 0.02, z, 0x151516, 12); chromeCyl(W, 0.021, 0.004, x, wt + 0.01, z, null, 14); }
}
// THE CHIMNEY HOOD: stainless, a square chimney up to the slope, a curved glass canopy, a light under it
export function chimneyHood({ k, W, glassQuad }, axis, c, a, dir, ceil) {
  const B = runBox(k, axis, c, dir), BW = 0.9;
  B(BW, 0.07, 0.34, a, 1.66, 0.17, STEEL); B(BW - 0.04, 0.004, 0.3, a, 1.624, 0.17, 0x8a8e92);
  for (let i = 0; i < 6; i++) B(0.05, 0.012, 0.006, a - 0.13 + i * 0.012, 1.66, 0.343, 0x9aa0a4);
  B(0.27, ceil - 1.69, 0.24, a, (ceil + 1.69) / 2, 0.12, STEEL); for (const s of [-1, 1]) B(0.004, ceil - 1.69, 0.004, a + s * 0.12, (ceil + 1.69) / 2, 0.24, 0x9aa0a4);
  B(0.27, 0.006, 0.244, a, 1.95, 0.12, 0x9ea2a6);
  const N = 7, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, ang = t * Math.PI * 0.42; pts.push([0.34 + Math.sin(ang) * 0.22, 1.66 - (1 - Math.cos(ang)) * 0.22]); }
  for (let i = 0; i < N; i++) { const [o0, y0] = pts[i], [o1, y1] = pts[i + 1];
    axis === 'x' ? glassQuad([a - BW / 2, y0, c + dir * o0], [a + BW / 2, y0, c + dir * o0], [a + BW / 2, y1, c + dir * o1], [a - BW / 2, y1, c + dir * o1]) : glassQuad([c + dir * o0, y0, a - BW / 2], [c + dir * o0, y0, a + BW / 2], [c + dir * o1, y1, a + BW / 2], [c + dir * o1, y1, a - BW / 2]); }
  const [o, y] = pts[N]; B(BW, 0.006, 0.006, a, y, o, 0xb8bcbe);
  const [lx, lz] = axis === 'x' ? [a, c + dir * 0.17] : [c + dir * 0.17, a]; k.lamp(lx, 1.615, lz, 0xfff2d8, 0.03, true); k.pool(lx, 0.94, lz, 0.9, 0xfff0d0);
}
// stainless pans (one with a lid), a three-tier steamer, on a hob centred (x, z)
export function pansOnHob({ k, W }, x, z, wt, along) {
  const at = (u, o) => along === 'z' ? [x + o, z + u] : [x + u, z + o];
  { const [px, pz] = at(-0.24, -0.12); chromeCyl(W, 0.11, 0.15, px, wt + 0.115, pz, null, 20); k.cyl(0.1, 0.1, 0.004, px, wt + 0.19, pz, 0x6a4a2a, 16); for (const s of [-1, 1]) chromeBox(W, 0.05, 0.015, 0.02, px + (along === 'z' ? 0 : s * 0.13), wt + 0.17, pz + (along === 'z' ? s * 0.13 : 0)); }
  { const [px, pz] = at(0, 0); for (let i = 0; i < 3; i++) { chromeCyl(W, 0.12, 0.1, px, wt + 0.09 + i * 0.1, pz, null, 22); chromeCyl(W, 0.123, 0.006, px, wt + 0.14 + i * 0.1, pz, null, 22); } bag(W, 'chrome', new THREE.SphereGeometry(0.125, 20, 6, 0, Math.PI * 2, 0, Math.PI * 0.35), [px, wt + 0.28, pz]); chromeCyl(W, 0.012, 0.03, px, wt + 0.4, pz, null, 8); }
  { const [px, pz] = at(0.24, 0.12); chromeCyl(W, 0.1, 0.12, px, wt + 0.1, pz, null, 20); bag(W, 'chrome', new THREE.SphereGeometry(0.102, 18, 5, 0, Math.PI * 2, 0, Math.PI * 0.3), [px, wt + 0.15, pz]); for (let i = 0; i < 6; i++) k.parts.push(part(sph(0.022, 6, 4), 0x4a8a2a, [px + Math.cos(i) * 0.05, wt + 0.16, pz + Math.sin(i) * 0.05])); }
}
// THE ISLAND: woodgrain units under a dark woodgrain top with one end ROUNDED (a big D), a deep overhang along the front
// for the stools (the overhang on +z), the woodgrain panel under it
export function roundIsland({ k, W }, x, z, w, d, over) {
  const r = d / 2, xs = x + w / 2 - r, bd = d - over, x0 = x - w / 2, cx1 = xs + 0.12;
  k.box(cx1 - x0, 0.825, bd, (x0 + cx1) / 2, 0.1 + 0.4125, z - over / 2, DARK, { block: true });
  k.box(cx1 - x0 - 0.06, 0.1, bd - 0.06, (x0 + cx1) / 2, 0.05, z - over / 2, PLINTH);
  { const s = new THREE.Shape(); s.moveTo(x0 - x, -d / 2 - 0.01); s.lineTo(xs - x, -d / 2 - 0.01); s.absarc(xs - x, 0, r + 0.01, -Math.PI / 2, Math.PI / 2, false); s.lineTo(x0 - x, d / 2 + 0.01); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.038, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 24 }); g.rotateX(Math.PI / 2); g.translate(x, 0.93 - 0.008, z); tgeo(W, 'ktop', g); }
  k.colliders.push({ min: new THREE.Vector3(x0, 0.85, z - d / 2), max: new THREE.Vector3(x + w / 2, 0.93, z + d / 2) });
  k.blockers.push({ x0, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: 0.93 });
  const n = Math.round((cx1 - x0) / 0.5), cw = (cx1 - x0) / n, fz = z - over / 2 - bd / 2;
  for (let i = 0; i < n; i++) { const a = x0 + cw * (i + 0.5); W.tbox('kwood', cw - 0.006, 0.76, 0.02, a, 0.48, fz - 0.01, 1); k.box(cw - 0.006, 0.022, 0.016, a, 0.871, fz + 0.002, GROOVE); }
  W.tbox('kwood', 0.02, 0.825, bd, x0 - 0.01, 0.51, z - over / 2, 1); W.tbox('kwood', 0.02, 0.825, bd, cx1 + 0.01, 0.51, z - over / 2, 1);
  W.tbox('kwood', cx1 - x0, 0.7, 0.02, (x0 + cx1) / 2, 0.45, z + d / 2 - over - 0.01, 1);
}
// a TALL DARK GREY bar stool: an upholstered seat with a low back, slim black legs, a chrome footrest ring. Faces ry.
export function darkStool({ k, W }, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], SEAT = 0x4a4c50;
  k.parts.push(part(rbox(0.42, 0.09, 0.4, 0.04), SEAT, [x, 0.72, z], [0, ry, 0]));
  { const [bx, bz] = at(0, -0.18); k.parts.push(part(rbox(0.4, 0.22, 0.06, 0.03), SEAT, [bx, 0.86, bz], [-0.15, ry, 0], [1, 1, 1])); }
  { const [bx, bz] = at(0, -0.2); k.box(0.36, 0.012, 0.012, bx, 0.97, bz, 0x2a2b2d, { rot: [0, ry, 0] }); }
  for (const a of [-0.15, 0.15]) for (const b of [-0.14, 0.14]) { const [lx, lz] = at(a, b); k.parts.push(part(new THREE.CylinderGeometry(0.012, 0.01, 0.68, 6), 0x161617, [lx, 0.34, lz], [b * 0.25, ry, -a * 0.25])); }
  const ring = new THREE.TorusGeometry(0.17, 0.009, 6, 24); ring.rotateX(Math.PI / 2); bag(W, 'chrome', ring, [x, 0.3, z]);
  k.blockers.push({ x0: x - 0.21, x1: x + 0.21, z0: z - 0.21, z1: z + 0.21, y1: 0.95 });
  k.seats.push({ x, z, yaw: ry, h: 0.765 });
}
// the back door's leaf: white uPVC, two glazed panes (top and bottom) with grey venetian blinds inside the glass, a mid
// rail, a white handle; hinged at (hx, hz), the leaf running at ang
export function backDoorLeaf({ k, glassQuad }, hx, hz, ang, w, { h = 2.02, t = 0.06 } = {}) {
  const M = basis(hx, hz, ang), WH = 0xf6f6f4, box = (bw, bh, bd, u, y, n, col) => P(k, new THREE.BoxGeometry(bw, bh, bd).translate(u, y, n), col, M);
  box(w, 0.12, t, w / 2, h - 0.06, 0, WH); box(w, 0.2, t, w / 2, 0.1, 0, WH); box(w, 0.14, t, w / 2, 1.0, 0, WH); for (const u of [0.06, w - 0.06]) box(0.12, h, t, u, h / 2, 0, WH);
  const v = new THREE.Vector3(), W2 = (u, y, n) => v.set(u, y, n).applyMatrix4(M).toArray();
  for (const [y0, y1] of [[0.2, 0.93], [1.07, h - 0.12]]) { for (const n of [-0.012, 0.012]) glassQuad(W2(0.12, y0, n), W2(w - 0.12, y0, n), W2(w - 0.12, y1, n), W2(0.12, y1, n));
    for (let y = y1 - 0.02; y > y0 + 0.01; y -= 0.025) P(k, new THREE.BoxGeometry(w - 0.26, 0.003, 0.018).rotateX(0.4).translate(w / 2, y, 0), 0xa3a8ad, M);
    P(k, new THREE.BoxGeometry(w - 0.24, 0.025, 0.02).translate(w / 2, y1 - 0.0125, 0), 0xb4b8bc, M); }
  for (const s of [-1, 1]) { box(0.035, 0.2, 0.012, w - 0.08, 1.05, s * (t / 2 + 0.006), WH); box(0.13, 0.025, 0.03, w - 0.13, 1.1, s * (t / 2 + 0.03), 0xf2f2f0); }
}
// white VERTICAL BLINDS in a window (axis 'x' = along x at z = c, d = the room side), a little scalloped chain along the bottom
export function verticalBlind({ k }, axis, c, a0, a1, yTop, yBot, d) {
  const B = (w, h, t, a, y, off, col, ry = 0) => axis === 'x' ? k.box(w, h, t, a, y, c + d * off, col, { rot: [0, ry, 0] }) : k.box(t, h, w, c + d * off, y, a, col, { rot: [0, ry, 0] });
  const len = a1 - a0, m = (a0 + a1) / 2; B(len + 0.04, 0.04, 0.05, m, yTop - 0.02, 0.03, 0xf4f4f2);
  const n = Math.round(len / 0.08); for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * len / n; B(0.089, yTop - yBot - 0.05, 0.003, a, (yTop + yBot) / 2 - 0.025, 0.045, i % 2 ? 0xf2f2f0 : 0xeeeeec, 0.25);
    for (const s of [-1, 1]) B(0.04, 0.003, 0.003, a + s * 0.02, yBot + 0.02 + (s > 0 ? 0.012 : 0), 0.03, 0xd8d8d8, 0); B(0.06, 0.012, 0.006, a, yBot + 0.008, 0.045, 0xe8e8e6); }
  B(0.004, 0.6, 0.004, a1 - 0.03, yTop - 0.35, 0.07, 0xdedede);
}
// a white wire clothes AIRER hooked over a radiator top (axis 'x' = radiator along x at z = c, d = the room side; y = the
// radiator's top)
export function airer({ k }, axis, c, a, w, d, y) {
  const B = (ww, h, t, aa, yy, off) => axis === 'x' ? k.box(ww, h, t, aa, yy, c + d * off, 0xf6f6f4) : k.box(t, h, ww, c + d * off, yy, aa, 0xf6f6f4);
  for (let i = 0; i < 6; i++) B(w, 0.006, 0.006, a, y + 0.02 - i * 0.004, 0.1 + i * 0.045);
  for (const s of [-1, 1]) { B(0.006, 0.006, 0.28, a + s * w / 2, y + 0.01, 0.2); B(0.006, 0.12, 0.006, a + s * w / 2, y - 0.04, 0.06); B(0.006, 0.2, 0.006, a + s * w / 2, y - 0.08, 0.33); }
  B(w, 0.006, 0.006, a, y - 0.17, 0.33);
}
// THE DINING TABLE: chunky oak, thick square legs, a red/pink polka-dot cloth hanging over its sides. Returns its top.
export function polkaTable({ k, W }, x, z, w, d, h) {
  k.box(w, 0.05, d, x, h - 0.025, z, 0xc08a48, { collide: true, block: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.09, h - 0.05, 0.09, x + sx * (w / 2 - 0.07), (h - 0.05) / 2, z + sz * (d / 2 - 0.07), 0xc08a48);
  for (const sz of [-1, 1]) k.box(w - 0.2, 0.08, 0.03, x, h - 0.09, z + sz * (d / 2 - 0.07), 0xa8763c);
  const drop = 0.22; W.tbox('polka', w + 0.03, 0.004, d + 0.03, x, h + 0.002, z, 0.4);
  for (const s of [-1, 1]) { W.tbox('polka', 0.004, drop, d + 0.03, x + s * (w / 2 + 0.015), h - drop / 2 + 0.004, z, 0.4); W.tbox('polka', w + 0.03, drop, 0.004, x, h - drop / 2 + 0.004, z + s * (d / 2 + 0.015), 0.4); }
  return h + 0.004;
}
// a dark grey upholstered HIGH-BACK dining chair on oak legs, facing ry (records the seat)
export function greyChair({ k }, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], UP = 0x5a5c60;
  k.parts.push(part(rbox(0.44, 0.09, 0.44, 0.03), UP, [x, 0.46, z], [0, ry, 0]));
  { const [bx, bz] = at(0, -0.2); k.parts.push(part(rbox(0.44, 0.6, 0.07, 0.03), UP, [bx, 0.79, bz], [-0.06, ry, 0])); }
  for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) { const [lx, lz] = at(a, b); k.box(0.035, 0.42, 0.035, lx, 0.21, lz, 0xb88648, { rot: [0, ry, 0] }); }
  k.blockers.push({ x0: x - 0.24, x1: x + 0.24, z0: z - 0.24, z1: z + 0.24, y1: 0.55 });
  k.seats.push({ x, z, yaw: ry, h: 0.51 });
}
// a black flat-screen telly on the wall (axis 'x' = wall along x at z = c, d = room side), optionally with a small box on a
// glass shelf under it; bracket = on an arm out from a corner
export function wallTV({ k, glassQuad }, axis, c, a, y, d, { w = 0.72, h = 0.43, shelf = false, out = 0.05 } = {}) {
  const B = (ww, hh, t, aa, yy, off, col) => axis === 'x' ? k.box(ww, hh, t, aa, yy, c + d * off, col) : k.box(t, hh, ww, c + d * off, yy, aa, col);
  B(0.2, 0.2, out, a, y, out / 2, 0x1a1a1c); B(w, h, 0.045, a, y, out + 0.022, 0x111213); B(w - 0.03, h - 0.03, 0.002, a, y, out + 0.046, 0x1c2026);
  B(w * 0.3, h * 0.25, 0.001, a - w * 0.15, y + h * 0.18, out + 0.0475, 0x2a3038);
  if (shelf) { const sy = y - h / 2 - 0.12; const q = (o0, o1, aa0, aa1) => axis === 'x' ? glassQuad([aa0, sy, c + d * o0], [aa1, sy, c + d * o0], [aa1, sy, c + d * o1], [aa0, sy, c + d * o1]) : glassQuad([c + d * o0, sy, aa0], [c + d * o0, sy, aa1], [c + d * o1, sy, aa1], [c + d * o1, sy, aa0]);
    q(0.01, 0.2, a - 0.2, a + 0.2); B(0.4, 0.01, 0.012, a, sy - 0.01, 0.006, 0x8a8e92); B(0.24, 0.05, 0.16, a + 0.04, sy + 0.026, 0.1, 0x1a1a1c); B(0.012, 0.006, 0.002, a + 0.12, sy + 0.03, 0.181, 0xff3020); }
}

// ---------------------------------------------------------------- Nan's bedroom
// FLOOR-TO-CEILING MIRRORED SLIDING WARDROBES across a wall along z (back at xw, front at xf), three mirror panels in slim
// white/silver frames, a white top track (pelmet), a floor track
export function mirrorSlides({ k, W }, xw, xf, z0, z1, h) {
  const d = Math.sign(xf - xw), m = (z0 + z1) / 2, len = z1 - z0, FR = 0xe4e6e8;
  k.box(Math.abs(xf - xw) - 0.04, h, len, (xw + xf) / 2 - d * 0.02, h / 2, m, 0xe8e6e2, { block: true });
  k.box(0.07, 0.1, len, xf - d * 0.02, h - 0.05, m, 0xf6f6f4); k.box(0.07, 0.02, len, xf - d * 0.02, 0.01, m, 0xc8ccd0);
  const n = 3, pw = len / n + 0.03;
  for (let i = 0; i < n; i++) { const zc = z0 + len * (i + 0.5) / n, x = xf - d * (i === 1 ? 0.045 : 0.014), ph = h - 0.12;
    W.tbox('mirror', 0.006, ph - 0.03, pw - 0.04, x + d * 0.003, 0.02 + ph / 2, zc, 1);
    for (const s of [-1, 1]) k.box(0.02, ph, 0.022, x + d * 0.002, 0.02 + ph / 2, zc + s * (pw / 2 - 0.011), FR);
    k.box(0.02, 0.022, pw, x + d * 0.002, ph + 0.01, zc, FR); k.box(0.02, 0.03, pw, x + d * 0.002, 0.035, zc, FR); }
}
// THE DIVAN: a grey velvety base on little castors, along z (head at zh against a wall, foot toward fd), the ditsy floral
// duvet, the grey satin runner across the foot hanging over both sides, white floral pillows, dusty pink corduroy
// cushions propped against them (everything sat ON the bed)
export function nanBed({ k, W }, x, zh, fd, { w = 1.6, l = 2.0 } = {}) {
  const zf = zh + fd * l, zm = (zh + zf) / 2, Z = (o) => zh + fd * o, put = (key, g, pos, rot, tile) => { g = g.index ? g.toNonIndexed() : g; if (rot) g.rotateX(rot); g.translate(...pos); W.add(key, metreUV(g, tile)); };
  k.parts.push(part(rbox(w, 0.36, l, 0.04), 0x8f8c87, [x, 0.07 + 0.18, zm]));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.025, 0.04, x + sx * (w / 2 - 0.08), 0.03, zm + sz * (l / 2 - 0.08), 0x2a2a2a, 10);
  k.parts.push(part(rbox(w - 0.03, 0.22, l - 0.03, 0.06), 0xf2eeea, [x, 0.43 + 0.11, zm]));
  const top = 0.65, dl = l - 0.36, dz = Z(0.36 + dl / 2);
  put('floral', rbox(w + 0.1, 0.07, dl, 0.035), [x, top + 0.035, dz], 0, 0.5);
  for (const s of [-1, 1]) put('floral', rbox(0.03, 0.36, dl, 0.012), [x + s * (w / 2 + 0.035), top - 0.13, dz], 0, 0.5);
  put('floral', rbox(w + 0.1, 0.36, 0.03, 0.012), [x, top - 0.13, Z(l + 0.035)], 0, 0.5);
  // the runner across the foot
  const rz = Z(l - 0.32); put('satin', new THREE.BoxGeometry(w + 0.14, 0.006, 0.48), [x, top + 0.073, rz], 0, 0.3);
  for (const s of [-1, 1]) put('satin', new THREE.BoxGeometry(0.006, 0.38, 0.48), [x + s * (w / 2 + 0.072), top - 0.115, rz], 0, 0.3);
  // pillows (white floral) against the wall, cushions propped on them
  for (const s of [-1, 1]) { const g = rbox(0.68, 0.15, 0.44, 0.07, 4); g.rotateX(fd * 0.35); put('floral', g, [x + s * 0.38, top + 0.12, Z(0.25)], 0, 0.5); }
  for (const [u, sz, tilt] of [[-0.42, 0.5, 0.42], [0, 0.48, 0.38], [0.42, 0.5, 0.42]]) { const g = rbox(sz, sz * 0.92, 0.15, 0.06, 4); g.rotateX(-fd * tilt); put('cord', g, [x + u, top + 0.07 + sz * 0.42, Z(0.56)], 0, 0.25); }
  k.blockers.push({ x0: x - w / 2 - 0.06, x1: x + w / 2 + 0.06, z0: Math.min(zh, zf), z1: Math.max(zh, zf), y1: 0.75 });
  k.colliders.push({ min: new THREE.Vector3(x - w / 2, 0, Math.min(zh, zf) + 0.05), max: new THREE.Vector3(x + w / 2, top + 0.05, Math.max(zh, zf) - 0.05) });
}
// a grey 3-drawer chest against a wall along x (at z = c, facing d): a little lamp, toiletries, a round mirror on a stand
export function greyChest({ k, W }, c, a, d, { w = 0.8, dep = 0.42, h = 0.78 } = {}) {
  const z = c + d * dep / 2; k.box(w, h, dep, a, h / 2, z, 0x8a8c8e, { block: true, collide: true });
  for (let i = 0; i < 3; i++) { const y = 0.1 + i * 0.23 + 0.11; k.box(w - 0.04, 0.21, 0.012, a, y, c + d * (dep + 0.006), 0x969899); chromeBox(W, 0.14, 0.014, 0.02, a, y + 0.05, c + d * (dep + 0.022)); }
  k.box(w + 0.02, 0.025, dep + 0.02, a, h + 0.0125, z, 0x9a9c9e);
  const y = h + 0.025; k.cyl(0.05, 0.06, 0.2, a - w * 0.32, y + 0.1, z, 0xf2f2f0, 12); k.cyl(0.1, 0.13, 0.14, a - w * 0.32, y + 0.27, z, 0xf6f0e4, 16); k.lamp(a - w * 0.32, y + 0.24, z, 0xffe6b8, 0.0, true);
  [[0.05, 0x2a6a9a, 0.12], [0.1, 0xf4f4f2, 0.16], [0.15, 0xc8508a, 0.1], [0.2, 0x1a1a1a, 0.14]].forEach(([u, col, hh]) => k.cyl(0.022, 0.022, hh, a + u, y + hh / 2, z - d * 0.08, col, 10));
  chromeCyl(W, 0.008, 0.18, a + w * 0.33, y + 0.09, z, null, 8); bag(W, 'mirror', new THREE.CylinderGeometry(0.09, 0.09, 0.006, 24).rotateX(Math.PI / 2), [a + w * 0.33, y + 0.26, z]); k.parts.push(part(new THREE.TorusGeometry(0.092, 0.006, 6, 24), 0xd8d8d8, [a + w * 0.33, y + 0.26, z]));
  k.spawns.push(new THREE.Vector3(a + 0.05, y + 0.06, z + d * 0.08));
}
// a little white wooden heart hanging on a door lever by a pink ribbon (pos = where it hangs; ry = the way it faces)
export function heartSign({ k }, x, y, z, ry, tex) {
  const m = k.label('heart', 0.1, 0.1, [x, y, z], [0, ry, 0], { tex }); m.material.transparent = true; m.material.alphaTest = 0.4;
  k.box(0.004, 0.09, 0.004, x, y + 0.085, z, 0xe88aa0);
}
