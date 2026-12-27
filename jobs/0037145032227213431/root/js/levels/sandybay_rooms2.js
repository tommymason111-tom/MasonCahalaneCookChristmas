// Sandy Bay, room by room from the family's photos (2): THE KITCHEN-DINER (dark charcoal woodgrain units, handleless with
// J-pull lips, a dark woodgrain worktop with a rounded edge; the gas hob and the chimney hood over white metro tiles, the
// lit double oven in its tower, the tall housing unit by the back door, the island with its rounded end and the dark grey
// stools, the dining table under its polka-dot cloth, the dark grey chairs, the telly) and NAN'S BEDROOM (the mirrored
// sliding wardrobes, the divan with the ditsy floral duvet, the satin runner, the pink corduroy cushions, the grey
// eyelet curtains and vertical blinds, the radiator with the airer over it, the telly in the corner, the heart on the door).
// Built at floor level (y = 0). The textured / shiny parts go into the level's Bag by key (one draw each).
import { has, stand, instead, LAMP_SHADE } from './stand.js';
import { leanGlass, flames } from './fittings.js';
import { dress, behind, drawer } from './wearing.js';
import { along } from './hang.js';
import { size as sizeOf } from '../things.js';
import { parts as thingParts } from '../things.js';
import * as THREE from 'three';
import { slats } from './joinery.js';
import { eased, moulding } from '../finish.js';
import { step } from '../pace.js';
import { part, sph } from '../geo.js';
import { metreUV } from './sandybay_estate.js';
import { bulb, flameTex } from './sandybay_props.js';
import { standPresent } from './stand.js';
import { shelf } from './sandybay_shelf.js';
import * as TX from './sandybay_tex.js';
import { rbox, bag, chromeBox, chromeCyl, inside, basis, P, drawnCurtain, curtainPole, plated } from './sandybay_rooms.js';

// (a loose thing you can pick up, when the level asks for them: see room.loose)
const LZ = (loose, kind, name, mass, fn) => loose ? loose(kind, name, mass, fn) : fn();
// (a cushion you can pick up, in its remade model: facing ry, tipped back by lean)
const plumped = (mesh, id, ry, lean) => mesh && dress(mesh, [[id, 0, 0, 0, 0, { m: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(lean, ry, 0, 'YXZ')) }]]);
const WHITES = [0xf2f2f0, 0xf5f5f3, 0xeeeeec, 0xe4e4e1];
const DARK = 0x29292b, PLINTH = 0x141516, GROOVE = 0x0f1011, STEEL = 0xbcc0c3;
// a textured geometry (already in place) mapped in metres into a bag key
const tgeo = (W, key, g, tile = 1) => { g = g.index ? g.toNonIndexed() : g; return W.add(key, metreUV(g, tile)); };
// a box along a run: axis 'x' = the run along x against a wall at z = c (dir = the room side), a = along, off = out from the wall
const runBox = (k, axis, c, dir) => (len, h, d, a, y, off, col, opts) => axis === 'x' ? k.box(len, h, d, a, y, c + dir * off, col, opts) : k.box(d, h, len, c + dir * off, y, a, col, opts);
const runTex = (W, axis, c, dir) => (key, len, h, d, a, y, off) => axis === 'x' ? W.tbox(key, len, h, d, a, y, c + dir * off, 1) : W.tbox(key, d, h, len, c + dir * off, y, a, 1);

// ---------------------------------------------------------------- the kitchen's units
// what's in a cupboard: a stack of plates, cups, tins, a pan (seeded by i). A shelf at height y, centred (x, z), w wide
function cupboardStuff(k, x, y, z, w, i, alongZ, what = null, ry = 0) {
  if (what && shelf(k, what, x, y, z, ry)) return;
  const at = (u, o = 0) => alongZ ? [x + o, z + u] : [x + u, z + o], kind = i % 4;
  if (kind === 0) for (let j = 0; j < 7; j++) { const [px, pz] = at(-w * 0.2); k.cyl(0.12, 0.11, 0.014, px, y + 0.008 + j * 0.016, pz, 0xf6f6f4, 18); }
  if (kind === 0 || kind === 2) for (let j = 0; j < 3; j++) { const [px, pz] = at(w * 0.12 + j * 0.09, 0.04); k.cyl(0.04, 0.035, 0.09, px, y + 0.045, pz, [0xf4f0e6, 0xc8102e, 0x2f6d73][j], 12); }
  if (kind === 1) for (let j = 0; j < 4; j++) { const [px, pz] = at(-w * 0.3 + j * 0.1); k.cyl(0.037, 0.037, 0.11, px, y + 0.055, pz, [0xc8102e, 0x2a6a2a, 0xd8b030, 0x1e5aa8][j], 12); k.cyl(0.036, 0.036, 0.004, px, y + 0.112, pz, 0xc8ccd0, 12); }
  if (kind === 1 || kind === 3) { const [px, pz] = at(w * 0.2); k.cyl(0.1, 0.09, 0.1, px, y + 0.05, pz, 0x9ea2a6, 18); k.cyl(0.095, 0.095, 0.006, px, y + 0.1, pz, 0x5a5e62, 18); }
  if (kind === 2) { const [px, pz] = at(-w * 0.22); k.box(0.16, 0.22, 0.08, px, y + 0.11, pz, 0xd8b030); k.box(0.1, 0.08, 0.082, px, y + 0.12, pz, 0xc8102e); k.cyl(0.03, 0.03, 0.16, px + (alongZ ? 0 : 0.12), y + 0.08, pz + (alongZ ? 0.12 : 0), 0xf4f0e6, 12); k.cyl(0.031, 0.031, 0.03, px + (alongZ ? 0 : 0.12), y + 0.15, pz + (alongZ ? 0.12 : 0), 0xc8102e, 12); }      // cereal, a tub of gravy granules
  if (kind === 3) for (let j = 0; j < 5; j++) { const [px, pz] = at(-w * 0.24); k.cyl(0.11, 0.1, 0.025, px, y + 0.013 + j * 0.026, pz, 0xf2f2ee, 16); }
}
// a hollow carcass (back, sides, base, top, shelves) along a run: the unit at a (w wide), from y0 to y1, depth deep
function hollow(k, B, a, w, y0, y1, depth, shelves = [], IN = 0xd6d4cf) {
  B(w, y1 - y0, 0.016, a, (y0 + y1) / 2, 0.008, IN);
  for (const s of [-1, 1]) B(0.016, y1 - y0, depth - 0.02, a + s * (w / 2 - 0.008), (y0 + y1) / 2, (depth - 0.02) / 2, IN);
  B(w, 0.016, depth - 0.02, a, y0 + 0.008, (depth - 0.02) / 2, IN); B(w, 0.016, depth - 0.02, a, y1 - 0.008, (depth - 0.02) / 2, IN);
  for (const y of shelves) B(w - 0.03, 0.014, depth - 0.06, a, y, (depth - 0.06) / 2 + 0.02, 0xe6e4df);
}
// BASE UNITS along a wall (a0..a1): woodgrain fronts (doors, a 3-drawer stack where asked), J-pull grooves along their
// tops, a black plinth (a stainless heater grille where asked), the dark woodgrain worktop 38 mm thick, its front rounded.
// open = the units (by index) that really open (hollow behind, things inside: the drawers slide out, the doors swing);
// dish = the unit that's the integrated dishwasher (a drop-down door, racks of plates inside)
export function kBase({ k, W, opener }, axis, c, a0, a1, dir, { depth = 0.6, skip = [], drawers = [], vent = null, top = true, ends = [], open = [], dish = -1, sink = null, on = {} } = {}) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), len = a1 - a0, m = (a0 + a1) / 2;
  const n = Math.max(1, Math.round(len / 0.6)), w = len / n, OP = opener ? new Set([...open, dish]) : new Set();
  // the carcass: solid where the units stay shut, hollow behind the ones that open
  { let s0 = null; for (let i = 0; i <= n; i++) { const shut = i < n && !OP.has(i); if (shut && s0 == null) s0 = i; if (!shut && s0 != null) { const ca = a0 + s0 * w, cb = a0 + i * w, solid = (u0, u1, o0, o1, h) => B(u1 - u0, h, o1 - o0, (u0 + u1) / 2, 0.1 + h / 2, (o0 + o1) / 2, DARK, { collide: true }), oe = depth - 0.04; s0 = null;
      if (!(sink && sink.a0 > ca && sink.a1 < cb)) { solid(ca, cb, 0, oe, 0.825); continue; }
      solid(ca, sink.a0, 0, oe, 0.825); solid(sink.a1, cb, 0, oe, 0.825); solid(sink.a0, sink.a1, 0, sink.o0, 0.825); solid(sink.a0, sink.a1, sink.o1, oe, 0.825); solid(sink.a0, sink.a1, sink.o0, sink.o1, sink.floor - 0.1); } } }      // (a well cut in it for the sink's bowl: what's dropped in lands on the bottom)
  k.blockers.push(axis === 'x' ? { x0: a0, x1: a1, z0: Math.min(c, c + dir * depth), z1: Math.max(c, c + dir * depth), y1: 0.93 } : { x0: Math.min(c, c + dir * depth), x1: Math.max(c, c + dir * depth), z0: a0, z1: a1, y1: 0.93 });
  B(len, 0.1, depth - 0.08, m, 0.05, (depth - 0.08) / 2, PLINTH);
  if (top) { const slab = (u0, u1, o0, o1) => TT('ktop', u1 - u0, 0.038, o1 - o0, (u0 + u1) / 2, 0.911, (o0 + o1) / 2), te = depth + 0.01, t0 = a0 - 0.005, t1 = a1 + 0.005;
    if (sink) { slab(t0, sink.a0, 0, te); slab(sink.a1, t1, 0, te); slab(sink.a0, sink.a1, 0, sink.o0); slab(sink.a0, sink.a1, sink.o1, te); } else slab(t0, t1, 0, te);
    const g = new THREE.CylinderGeometry(0.019, 0.019, len + 0.01, 10, 1); axis === 'x' ? g.rotateZ(Math.PI / 2) : g.rotateX(Math.PI / 2); g.translate(axis === 'x' ? m : c + dir * (depth + 0.01), 0.911, axis === 'x' ? c + dir * (depth + 0.01) : m); tgeo(W, 'ktop', g); }
  const P = (o, aa, y = 0) => axis === 'x' ? [aa, y, c + dir * o] : [c + dir * o, y, aa];
  const face = axis === 'z' ? dir * Math.PI / 2 : dir > 0 ? 0 : Math.PI, swingAng = (axis === 'z' ? dir : -dir) * 1.9, slideV = (d) => axis === 'z' ? [dir * d, 0, 0] : [0, 0, dir * d], dropAng = axis === 'z' ? -dir * Math.PI * 0.48 : dir * Math.PI * 0.48;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5); if (skip.some(([s0, s1]) => a > s0 && a < s1)) continue;
    const dr = drawers.some(([s0, s1]) => a > s0 && a < s1), rows = dr ? [[0.1, 0.34], [0.36, 0.6], [0.62, 0.86]] : [[0.1, 0.86]];
    const front = (y0, y1) => { TT('kwood', w - 0.006, y1 - y0, 0.02, a, (y0 + y1) / 2, depth - 0.01); B(w - 0.006, 0.022, 0.016, a, y1 + 0.011, depth - 0.022, GROOVE); B(w - 0.006, 0.004, 0.02, a, y1 + 0.024, depth - 0.01, 0x3a3a3c); };
    if (!OP.has(i)) { for (const [y0, y1] of rows) front(y0, y1); continue; }
    if (i === dish) {      // THE DISHWASHER: a stainless tub, two racks of plates and cups, a drop-down door
      hollow(k, B, a, w, 0.1, 0.86, depth - 0.02, [], 0xb8bcc0);
      const racks = has(['sb-dish-low', 'sb-dish-top']); if (racks) { const c0 = P((depth - 0.12) / 2 + 0.05, a); stand(k, 'sb-dish-low', c0[0], 0.2, c0[2], face, { k: (w - 0.075) / 0.474 }); stand(k, 'sb-dish-top', c0[0], 0.56, c0[2], face, { k: (w - 0.075) / 0.474 }); }
      if (!racks) { for (const y of [0.24, 0.56]) { B(w - 0.08, 0.008, depth - 0.12, a, y, (depth - 0.12) / 2 + 0.04, 0x9a9ea2); for (let j = 0; j < 7; j++) B(0.006, 0.08, depth - 0.12, a - w / 2 + 0.06 + j * (w - 0.12) / 6, y + 0.04, (depth - 0.12) / 2 + 0.04, 0xc8ccd0); }
      for (let j = 0; j < 8; j++) { const pp = P(0.14 + j * 0.045, a - 0.06); k.parts.push(part(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 18).rotateX(Math.PI / 2).rotateY(axis === 'x' ? 0 : Math.PI / 2), 0xf6f6f4, [pp[0], 0.36, pp[2]])); }
      for (let j = 0; j < 6; j++) { const pp = P(0.15 + (j % 3) * 0.12, a + 0.05 + Math.floor(j / 3) * 0.1); k.cyl(0.04, 0.035, 0.09, pp[0], 0.62, pp[2], [0xf4f0e6, 0xc8102e, 0x2f6d73][j % 3], 12); } }
      opener('the dishwasher', P(depth, a, 0.1), { axis: axis === 'z' ? 'z' : 'x', angle: dropAng }, () => { front(0.1, 0.86); B(w * 0.5, 0.012, 0.004, a, 0.8, depth + 0.002, 0x3a3a3c); });
      continue; }
    hollow(k, B, a, w, 0.1, 0.89, depth - 0.02, dr ? [] : [0.5]);
    if (!dr) { const on2 = on[i] || []; [0.116, 0.507].forEach((y, j) => cupboardStuff(k, ...P(0.3, a, y), w, i + j, axis === 'z', on2[j], face));
      opener('a kitchen cupboard', P(depth, a - w / 2), { axis: 'y', angle: swingAng }, () => front(0.1, 0.86)); }
    else rows.forEach(([y0, y1], r) => opener('a drawer', P(depth, a, y0), { slide: slideV(0.42) }, () => { front(y0, y1);
      const D = depth - 0.08, ty = y0 + 0.02; B(w - 0.06, 0.012, D, a, ty, depth - 0.03 - D / 2, 0xe6e4df); for (const s2 of [-1, 1]) B(0.012, y1 - y0 - 0.06, D, a + s2 * (w / 2 - 0.035), ty + (y1 - y0 - 0.06) / 2, depth - 0.03 - D / 2, 0xe6e4df); B(w - 0.06, y1 - y0 - 0.06, 0.012, a, ty + (y1 - y0 - 0.06) / 2, depth - 0.03 - D, 0xe6e4df);
      // (the knives and forks in the top drawer, the tea towels under them, the pans in the bottom one)
      const mid = P(depth - 0.03 - D / 2, a), kd = Math.min(1, (w - 0.09) / 0.424);
      if (r === 2 && stand(k, dir < 0 ? 'sb-utensils' : 'sb-cutlery', mid[0], ty + 0.006, mid[2], face, { k: [(w - 0.09) / 0.424, 1, (D - 0.03) / 0.424] })) return; if (r === 1 && stand(k, 'sb-teatowels', mid[0], ty + 0.006, mid[2], face, { k: kd })) return;
      const pans = dir < 0 ? ['sb-casserole', 'sb-saucepans'] : ['sb-mixbowls', 'sb-frypan'], rt = axis === 'x' ? dir : -dir;
      if (r === 0 && has(pans)) { pans.forEach((id, j) => { const p = P(depth - 0.03 - D / 2 + (j ? -0.02 : 0.03), a + rt * (j ? 0.118 : -0.116)); stand(k, id, p[0], ty + 0.006, p[2], face + (j ? -1.5 : 1.62), { k: 0.96 }); }); return; }
      if (r === 0) for (let j = 0; j < 9; j++) B(0.012, 0.006, 0.2, a - w / 2 + 0.1 + j * 0.045, ty + 0.01, depth - 0.2, j % 3 ? 0xc8ccd0 : 0xb8bcc0);        // cutlery
      else if (r === 1) for (let j = 0; j < 3; j++) B(0.3, 0.012, 0.2, a, ty + 0.01 + j * 0.014, depth - 0.25, [0xc8102e, 0xf4f0e6, 0x2a6a2a][j]);   // tea towels
      else { const pp = P(depth - 0.25, a); k.cyl(0.1, 0.09, 0.08, pp[0], ty + 0.045, pp[2], 0x9ea2a6, 18); k.cyl(0.12, 0.12, 0.012, pp[0] + (axis === 'x' ? 0.1 : 0), ty + 0.1, pp[2] + (axis === 'x' ? 0 : 0.1), 0x1a1b1d, 18); } }));     // a pan and a lid
  }
  for (const ae of ends) TT('kwood', 0.026, 0.89, depth, ae, 0.445, depth / 2);      // (3 mm proud of the carcass's side each way: not in its plane)
  if (vent != null) { B(0.4, 0.07, 0.01, vent, 0.05, depth - 0.07, STEEL); for (let i = 0; i < 14; i++) B(0.006, 0.05, 0.012, vent - 0.17 + i * 0.026, 0.05, depth - 0.068, 0x5a5e60); }
}
// WALL UNITS: woodgrain doors with a handleless lip along the bottom, a dark shadow gap under them, an LED strip. open =
// the units (by index) that open: hollow, cups and plates inside
export function kWall({ k, W, opener }, axis, c, a0, a1, dir, { y0 = 1.45, h = 0.72, depth = 0.35, ends = [], open = [], on = {} } = {}) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), len = a1 - a0, m = (a0 + a1) / 2;
  const n = Math.max(1, Math.round(len / 0.5)), w = len / n, OP = opener ? new Set(open) : new Set();
  { let s0 = null; for (let i = 0; i <= n; i++) { const shut = i < n && !OP.has(i); if (shut && s0 == null) s0 = i; if (!shut && s0 != null) { const ca = a0 + s0 * w, cb = a0 + i * w; B(cb - ca, h, depth - 0.02, (ca + cb) / 2, y0 + h / 2, (depth - 0.02) / 2, DARK); s0 = null; } } }
  B(len - 0.04, 0.012, 0.03, m, y0 - 0.006, depth - 0.08, 0xfff2d8);
  const P = (o, aa, y = 0) => axis === 'x' ? [aa, y, c + dir * o] : [c + dir * o, y, aa], swingAng = (axis === 'z' ? dir : -dir) * 1.9;
  for (let i = 0; i < n; i++) { const a = a0 + w * (i + 0.5), front = () => { TT('kwood', w - 0.006, h - 0.03, 0.02, a, y0 + 0.03 + (h - 0.03) / 2, depth - 0.01); B(w - 0.006, 0.026, 0.016, a, y0 + 0.013, depth - 0.022, GROOVE); };
    if (!OP.has(i)) { front(); continue; }
    hollow(k, B, a, w, y0, y0 + h, depth - 0.02, [y0 + h / 2]);
    [[y0 + 0.016, i], [y0 + h / 2 + 0.007, i + 2]].forEach(([y, j], q) => { const [x, , z] = P(0.17, a); cupboardStuff(k, x, y, z, w, j, axis === 'z', (on[i] || [])[q], axis === 'z' ? dir * Math.PI / 2 : dir > 0 ? 0 : Math.PI); });
    opener('a wall cupboard', P(depth, a - w / 2), { axis: 'y', angle: swingAng }, front); }
  TT('kwood', len + 0.01, 0.02, depth + 0.01, m, y0 + h + 0.01, (depth + 0.01) / 2);
  for (const ae of ends) TT('kwood', 0.026, h + 0.02, depth, ae, y0 + h / 2, depth / 2);
}
// THE OVEN TOWER: floor to near the ceiling; a black plinth with round vents, a woodgrain door below, the built-in
// stainless DOUBLE OVEN (two black glass doors with long bar handles, both lit with roast potatoes on their trays; a
// control strip with four knobs, a little clock and red lights), a woodgrain door above
export function kOvenTower({ k, W, glassQuad, opener, scene }, axis, c, a0, a1, dir, h) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), w = a1 - a0, m = (a0 + a1) / 2, D = 0.6;
  B(w, 0.62, D - 0.02, m, 0.31, (D - 0.02) / 2, DARK, { block: true, collide: true }); B(w, h - 1.62, D - 0.02, m, (h + 1.62) / 2, (D - 0.02) / 2, DARK, { collide: true });
  const FIT = has(['sf-oven', 'sf-oven-low', 'sf-oven-top']), FRY = axis === 'x' ? (dir > 0 ? 0 : Math.PI) : dir * Math.PI / 2, FP = (o, y) => axis === 'x' ? [m, y, c + dir * o] : [c + dir * o, y, m];      // (the remade one's ovens go further in)
  B(w, 1.0, D - 0.24, m, 1.12, (D - 0.24) / 2, DARK, { block: true }); if (FIT) { k.parts.pop().dispose(); if (k.boxRec) k.boxRec.pop(); B(w, 1.0, 0.12, m, 1.12, 0.06, DARK); }
  for (const sgn of [-1, 1]) B(0.02, 1.0, D - 0.02, m + sgn * (w / 2 - 0.01), 1.12, (D - 0.02) / 2, DARK);      // (the tower's sides closed round the ovens: solid from every angle)
  B(w - 0.004, 0.12, 0.02, m, 0.06, D - 0.03, PLINTH); for (const u of [-0.18, 0.18]) { const [x, z] = axis === 'x' ? [m + u, c + dir * (D - 0.018)] : [c + dir * (D - 0.018), m + u]; k.parts.push(part(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 14).rotateX(Math.PI / 2).rotateY(axis === 'x' ? 0 : Math.PI / 2), 0x2a2b2d, [x, 0.06, z])); }
  TT('kwood', w - 0.006, 0.46, 0.02, m, 0.13 + 0.23, D - 0.01); B(w - 0.006, 0.022, 0.016, m, 0.6, D - 0.022, GROOVE);
  // the oven's stainless surround (0.62 .. 1.62): the control strip on top, the bands between and beside the doors
  instead(k, 'sf-oven', [...FP(D, 0), FRY], () => {
  B(w - 0.01, 0.1, 0.02, m, 1.57, D - 0.012, STEEL); B(w - 0.01, 0.04, 0.02, m, 0.64, D - 0.012, STEEL); B(w - 0.01, 0.03, 0.02, m, 1.175, D - 0.012, STEEL);
  for (const sgn of [-1, 1]) B(0.025, 1.0, 0.02, m + sgn * (w / 2 - 0.0175), 1.12, D - 0.012, STEEL);
  B(w - 0.06, 0.08, 0.006, m, 1.565, D + 0.001, 0x9ea2a5);
  for (const u of [-0.2, -0.13, 0.13, 0.2]) { const [x, z] = axis === 'x' ? [m + u * w / 0.6, c + dir * (D + 0.01)] : [c + dir * (D + 0.01), m + u * w / 0.6]; chromeCyl(W, 0.017, 0.022, x, 1.565, z, axis === 'x' ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2], 14); }
  B(0.1, 0.035, 0.006, m, 1.565, D + 0.004, 0x0b0b0c); B(0.06, 0.014, 0.004, m, 1.565, D + 0.008, 0xff6a2a);
  for (const u of [-0.25, 0.25]) B(0.008, 0.008, 0.006, m + u * w / 0.6, 1.585, D + 0.005, 0xff2a1a); });
  const gq = axis === 'x' ? (u0, u1, ya, yb) => glassQuad([m + u0, ya, c + dir * (D + 0.004)], [m + u1, ya, c + dir * (D + 0.004)], [m + u1, yb, c + dir * (D + 0.004)], [m + u0, yb, c + dir * (D + 0.004)]) : (u0, u1, ya, yb) => glassQuad([c + dir * (D + 0.004), ya, m + u0], [c + dir * (D + 0.004), ya, m + u1], [c + dir * (D + 0.004), yb, m + u1], [c + dir * (D + 0.004), yb, m + u0]);
  // the two ovens (the main oven below, bigger; the top oven above): black glass doors round a window on to the lit oven
  for (const [y0, y1] of [[0.66, 1.16], [1.19, 1.52]]) { const hh = y1 - y0, ym = (y0 + y1) / 2, ww = w - 0.05, iw = ww - 0.2, ih = hh - 0.14, iy = ym, HI = y0 > 1 ? 'sf-oven-top' : 'sf-oven-low';
    if (!FIT) {
    B(iw, ih, 0.004, m, iy, D - 0.215, 0xc8702a); B(iw, ih * 0.45, 0.004, m, iy + ih * 0.25, D - 0.21, 0xe8963e);
    for (const sgn of [-1, 1]) B(0.004, ih, 0.21, m + sgn * iw / 2, iy, D - 0.11, 0x4a2a14); B(iw, 0.004, 0.21, m, iy + ih / 2, D - 0.11, 0x6a3a1a); B(iw, 0.004, 0.21, m, iy - ih / 2, D - 0.11, 0x2a1a10);
    }
    const tin = axis === 'x' ? [m, c + dir * (D - (FIT ? 0.18 : 0.115))] : [c + dir * (D - (FIT ? 0.18 : 0.115)), m], TIN = stand(k, 'sb-roasties', tin[0], FIT ? iy - (hh - 0.1) * 0.2 - 0.0035 : iy - ih * 0.2 - 0.004, tin[1], axis === 'x' ? 0 : Math.PI / 2, { k: Math.min(1, (iw - 0.02) / 0.34) });      // (a tin of roast potatoes on the shelf)
    if (!TIN) B(iw - 0.01, 0.008, 0.18, m, iy - ih * 0.2, D - 0.11, 0x3a3a3c); if (!TIN) for (let i = 0; i < 10; i++) { const u = -iw / 2 + 0.04 + (i % 5) * (iw - 0.08) / 4, o = D - 0.06 - Math.floor(i / 5) * 0.08, [x, z] = axis === 'x' ? [m + u, c + dir * o] : [c + dir * o, m + u]; k.parts.push(part(sph(0.024, 7, 5), i % 3 ? 0xe0a246 : 0xd08a30, [x, iy - ih * 0.2 + 0.022, z], [0, i, 0], [1.2, 0.8, 1])); }
    if (!FIT) for (let r = 0; r < 2; r++) B(iw, 0.004, 0.004, m, iy + ih * (0.05 + r * 0.25), D - 0.04, 0x8a8a8a);
    k.lamp(axis === 'x' ? m : c + dir * (D - 0.12), iy + ih * 0.35, axis === 'x' ? c + dir * (D - 0.12) : m, 0xffb060, 0.0, true);
    // THE DOOR (black glass round a window on to the lit oven, the bar handle): it drops down to open
    const buildDoor = () => { if (FIT) return stand(k, HI, ...FP(D + 0.008, y0), FRY); B(ww, 0.07, 0.012, m, y1 - 0.035, D + 0.002, 0x0d0e0f); B(ww, 0.07, 0.012, m, y0 + 0.035, D + 0.002, 0x0d0e0f); for (const sgn of [-1, 1]) B(0.1, hh - 0.14, 0.012, m + sgn * (ww / 2 - 0.05), ym, D + 0.002, 0x0d0e0f);
      if (scene) { const gm = new THREE.Mesh(new THREE.PlaneGeometry(iw, hh - 0.14), new THREE.MeshLambertMaterial({ color: 0x3a2a20, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }));
        gm.position.set(...(axis === 'x' ? [m, ym, c + dir * (D + 0.004)] : [c + dir * (D + 0.004), ym, m])); if (axis === 'z') gm.rotation.y = Math.PI / 2; gm.renderOrder = 2; scene.add(gm); } else gq(-iw / 2, iw / 2, y0 + 0.07, y1 - 0.07);
      const hy = y1 - 0.045, [hx, hz] = axis === 'x' ? [m, c + dir * (D + 0.045)] : [c + dir * (D + 0.045), m]; chromeCyl(W, 0.011, w - 0.14, hx, hy, hz, axis === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], 10);
      for (const u of [-1, 1]) { const [sx, sz] = axis === 'x' ? [m + u * (w / 2 - 0.1), c + dir * (D + 0.025)] : [c + dir * (D + 0.025), m + u * (w / 2 - 0.1)]; chromeBox(W, 0.02, 0.02, 0.03, sx, hy, sz); } };
    if (opener) { const d_ = opener('the oven', axis === 'x' ? [m, y0, c + dir * (D + 0.008)] : [c + dir * (D + 0.008), y0, m], { axis: axis === 'z' ? 'z' : 'x', angle: axis === 'z' ? -dir * Math.PI * 0.47 : dir * Math.PI * 0.47, whole: [HI], ...(FIT ? { handle: axis === 'z' ? new THREE.Vector3(dir * 0.056, hh - 0.045, 0) : new THREE.Vector3(0, hh - 0.045, dir * 0.056) } : {}) }, buildDoor); if (d_ && FIT) leanGlass(d_.group, axis === 'z' ? -dir * 0.2 : dir * 0.2, axis === 'z' ? 'Z' : 'X'); } else buildDoor(); }
  if (!FIT) { const [lx, lz] = axis === 'x' ? [m, c + dir * (D + 0.012)] : [c + dir * (D + 0.012), m]; k.label('NANSWORTH', 0.07, 0.016, [lx, 0.69, lz], [0, axis === 'x' ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2), 0], { bg: '#0d0e0f', fg: '#d8d8d8', border: null, size: 60 }); }
  TT('kwood', w - 0.006, h - 1.66, 0.02, m, 1.64 + (h - 1.66) / 2, D - 0.01); B(w - 0.006, 0.022, 0.016, m, 1.63, D - 0.022, GROOVE);
}
// THE TALL HOUSING UNIT by the back door: a cupboard door at the top, a tall door in the middle, an OPEN RECESS at the
// bottom (dark inside: the pedal bin and the carrier bags)
export function kHousing({ k, W, loose }, axis, c, a0, a1, dir, h) {
  const B = runBox(k, axis, c, dir), TT = runTex(W, axis, c, dir), w = a1 - a0, m = (a0 + a1) / 2, D = 0.6;
  B(w, h - 0.56, D - 0.02, m, 0.56 + (h - 0.56) / 2, (D - 0.02) / 2, DARK, { collide: true });
  B(w, 0.56, 0.02, m, 0.28, 0.01, 0x111213); B(w, 0.02, D, m, 0.01, D / 2, 0x161718);
  for (const s of [-1, 1]) TT('kwood', 0.026, h, D, m + s * (w / 2 - 0.01), h / 2, D / 2);      // (proud of the carcass's sides, not in their plane)
  TT('kwood', w - 0.046, 0.02, D, m, 0.55, D / 2);
  TT('kwood', w - 0.046, 1.18, 0.02, m, 0.58 + 0.59, D - 0.01); B(w - 0.046, 0.022, 0.016, m, 1.78, D - 0.022, GROOVE);
  TT('kwood', w - 0.046, h - 1.82, 0.02, m, 1.8 + (h - 1.82) / 2, D - 0.01);
  const face = axis === 'z' ? dir * Math.PI / 2 : dir > 0 ? 0 : Math.PI, P = (o, a) => axis === 'x' ? [a, 0.02, c + dir * o] : [c + dir * o, 0.02, a];
  LZ(loose, 'object', 'the pedal bin', 3, () => { const [bx, bz] = axis === 'x' ? [m - w * 0.15, c + dir * 0.3] : [c + dir * 0.3, m - w * 0.15]; if (stand(k, 'sb-pedalbin', ...P(0.34, m - w * 0.19), face)) return; chromeCyl(W, 0.13, 0.4, bx, 0.22, bz, null, 18); k.cyl(0.132, 0.132, 0.02, bx, 0.43, bz, 0x1a1a1c, 18); k.box(0.08, 0.02, 0.05, bx, 0.03, bz + (axis === 'x' ? dir * 0.14 : 0), 0x1a1a1c); });
  if (!stand(k, 'sb-carriers', ...P(0.33, m + w * 0.24), face)) for (let i = 0; i < 3; i++) { const [px, pz] = axis === 'x' ? [m + w * 0.22, c + dir * (0.2 + i * 0.12)] : [c + dir * (0.2 + i * 0.12), m + w * 0.22]; k.parts.push(part(rbox(0.16, 0.22 - i * 0.04, 0.12, 0.04), [0x3a7ad8, 0xf2f2f0, 0x5a9a2a][i], [px, 0.13, pz], [0, i * 0.5, 0.1 * i])); }
  B(w - 0.06, 0.04, 0.03, m, h - 0.02, D - 0.015, DARK);
}
// THE GAS HOB: stainless, five burners (a wok burner in the middle) under black cast-iron pan supports, knobs along the front
export function gasHob({ k, W }, axis, c, a, dir, wt) {
  const B = runBox(k, axis, c, dir), at = (u, o) => axis === 'x' ? [a + u, c + dir * o] : [c + dir * o, a + u];
  if (stand(k, 'sf-hob', at(0, 0.31)[0], wt, at(0, 0.31)[1], axis === 'x' ? (dir > 0 ? 0 : Math.PI) : dir * Math.PI / 2)) return;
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
  const B = runBox(k, axis, c, dir), BW = 0.9, HOOD = stand(k, 'sf-hood', ...(axis === 'x' ? [a, 0, c] : [c, 0, a]), axis === 'x' ? (dir > 0 ? 0 : Math.PI) : dir * Math.PI / 2);      // (the remade one's chimney is cut to this kitchen's slope)
  if (!HOOD) {
  B(BW, 0.07, 0.34, a, 1.66, 0.17, STEEL); B(BW - 0.04, 0.004, 0.3, a, 1.624, 0.17, 0x8a8e92);
  for (let i = 0; i < 6; i++) B(0.05, 0.012, 0.006, a - 0.13 + i * 0.012, 1.66, 0.343, 0x9aa0a4);
  B(0.27, ceil - 1.69, 0.24, a, (ceil + 1.69) / 2, 0.12, STEEL); for (const s of [-1, 1]) B(0.004, ceil - 1.69, 0.004, a + s * 0.12, (ceil + 1.69) / 2, 0.24, 0x9aa0a4);
  B(0.27, 0.006, 0.244, a, 1.95, 0.12, 0x9ea2a6);
  const N = 7, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, ang = t * Math.PI * 0.42; pts.push([0.34 + Math.sin(ang) * 0.22, 1.66 - (1 - Math.cos(ang)) * 0.22]); }
  for (let i = 0; i < N; i++) { const [o0, y0] = pts[i], [o1, y1] = pts[i + 1];
    axis === 'x' ? glassQuad([a - BW / 2, y0, c + dir * o0], [a + BW / 2, y0, c + dir * o0], [a + BW / 2, y1, c + dir * o1], [a - BW / 2, y1, c + dir * o1]) : glassQuad([c + dir * o0, y0, a - BW / 2], [c + dir * o0, y0, a + BW / 2], [c + dir * o1, y1, a + BW / 2], [c + dir * o1, y1, a - BW / 2]); }
  const [o, y] = pts[N]; B(BW, 0.006, 0.006, a, y, o, 0xb8bcbe); }
  const [lx, lz] = axis === 'x' ? [a, c + dir * 0.17] : [c + dir * 0.17, a]; k.lamp(lx, 1.615, lz, 0xfff2d8, 0.03, true); k.pool(lx, 0.94, lz, 0.9, 0xfff0d0);
}
// stainless pans (one with a lid), a three-tier steamer, on a hob centred (x, z)
export function pansOnHob({ k, W }, x, z, wt, along) {
  const at = (u, o) => along === 'z' ? [x + o, z + u] : [x + u, z + o];
  const AL = along === 'z' ? -Math.PI / 2 : 0, put = (id, u, o, ry) => { const [px, pz] = at(u, o); return stand(k, id, px, wt + 0.0432, pz, ry); };      // (stood on the hob's bars)
  if (!put('saucepan', -0.24, -0.12, AL + Math.PI)) { const [px, pz] = at(-0.24, -0.12); chromeCyl(W, 0.11, 0.15, px, wt + 0.115, pz, null, 20); k.cyl(0.1, 0.1, 0.004, px, wt + 0.19, pz, 0x6a4a2a, 16); for (const s of [-1, 1]) chromeBox(W, 0.05, 0.015, 0.02, px + (along === 'z' ? 0 : s * 0.13), wt + 0.17, pz + (along === 'z' ? s * 0.13 : 0)); }
  if (!put('steamer', 0, 0, AL + Math.PI / 2)) { const [px, pz] = at(0, 0); for (let i = 0; i < 3; i++) { chromeCyl(W, 0.12, 0.1, px, wt + 0.09 + i * 0.1, pz, null, 22); chromeCyl(W, 0.123, 0.006, px, wt + 0.14 + i * 0.1, pz, null, 22); } bag(W, 'chrome', new THREE.SphereGeometry(0.125, 20, 6, 0, Math.PI * 2, 0, Math.PI * 0.35), [px, wt + 0.28, pz]); chromeCyl(W, 0.012, 0.03, px, wt + 0.4, pz, null, 8); }
  if (!put('saucepan-small', 0.24, 0.12, AL)) { const [px, pz] = at(0.24, 0.12); chromeCyl(W, 0.1, 0.12, px, wt + 0.1, pz, null, 20); bag(W, 'chrome', new THREE.SphereGeometry(0.102, 18, 5, 0, Math.PI * 2, 0, Math.PI * 0.3), [px, wt + 0.15, pz]); for (let i = 0; i < 6; i++) k.parts.push(part(sph(0.022, 6, 4), 0x4a8a2a, [px + Math.cos(i) * 0.05, wt + 0.16, pz + Math.sin(i) * 0.05])); }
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
  W.tbox('kwood', cx1 - x0, 0.7, 0.026, (x0 + cx1) / 2, 0.45, z + d / 2 - over - 0.01, 1);      // (3 mm proud of the carcass's back)
}
// a TALL DARK GREY bar stool: an upholstered seat with a low back, slim black legs, a chrome footrest ring. Faces ry.
export function darkStool({ k, W }, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], SEAT = 0x4a4c50;
  k.parts.push(part(rbox(0.42, 0.09, 0.4, 0.04), SEAT, [x, 0.72, z], [0, ry, 0]));
  { const [bx, bz] = at(0, -0.18); k.parts.push(part(rbox(0.4, 0.22, 0.06, 0.03), SEAT, [bx, 0.86, bz], [-0.15, ry, 0], [1, 1, 1])); }
  { const [bx, bz] = at(0, -0.2); k.box(0.36, 0.012, 0.012, bx, 0.97, bz, 0x2a2b2d, { rot: [0, ry, 0] }); }
  for (const a of [-0.15, 0.15]) for (const b of [-0.14, 0.14]) { const [lx, lz] = at(a, b); k.parts.push(part(new THREE.CylinderGeometry(0.012, 0.01, 0.68, 6), 0x161617, [lx, 0.34, lz], [b * 0.25, ry, -a * 0.25])); }
  const ring = new THREE.TorusGeometry(0.17, 0.009, 6, 24); ring.rotateX(Math.PI / 2); bag(W, 'chrome', ring, [x, 0.3, z]);
  k.blockers.push({ x0: x - 0.17, x1: x + 0.17, z0: z - 0.17, z1: z + 0.17, y1: 0.95 });      // (its legs' footprint: the seat overhangs them)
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
  if (!plated()) for (const s of [-1, 1]) { box(0.035, 0.2, 0.012, w - 0.08, 1.05, s * (t / 2 + 0.006), WH); box(0.13, 0.025, 0.03, w - 0.13, 1.1, s * (t / 2 + 0.03), 0xf2f2f0); }
}
// white VERTICAL BLINDS in a window (axis 'x' = along x at z = c, d = the room side), a little scalloped chain along the bottom
export function verticalBlind({ k }, axis, c, a0, a1, yTop, yBot, d) {
  const B = (w, h, t, a, y, off, col) => axis === 'x' ? k.box(w, h, t, a, y, c + d * off, col) : k.box(t, h, w, c + d * off, y, a, col), len = a1 - a0, back = len < 0.25, O = back ? 0.05 : 0.088;      // (O: how far out it hangs, clear of the window's handles)
  B(len + 0.04, 0.034, 0.042, (a0 + a1) / 2, yTop - 0.017, O, 0xf4f4f2);      // (its rail)
  // (hung across the window, turned part open; or, drawn right back to one side, the slats packed one behind another, edge on)
  if (back) slats(k, axis, c + d * O, a0, a1, yBot, yTop - 0.034, { turn: 1.36, pitch: 0.0155, cols: WHITES }); else slats(k, axis, c + d * O, a0, a1, yBot, yTop - 0.034, { turn: 0.27, pitch: 0.08, cols: WHITES });
  B(0.004, 0.6, 0.004, a1 - 0.03, yTop - 0.35, O + 0.05, 0xdedede);      // (its cord)
}
// a white wire clothes AIRER hooked over a radiator top (axis 'x' = radiator along x at z = c, d = the room side; y = the
// radiator's top)
export function airer({ k }, axis, c, a, w, d, y) {
  if (Math.abs(w - 0.9) < 0.02 && stand(k, 'sc-airer', ...(axis === 'x' ? [a, y, c, d > 0 ? 0 : Math.PI] : [c, y, a, d * Math.PI / 2]))) return;
  const B = (ww, h, t, aa, yy, off) => axis === 'x' ? k.box(ww, h, t, aa, yy, c + d * off, 0xf6f6f4) : k.box(t, h, ww, c + d * off, yy, aa, 0xf6f6f4);
  for (let i = 0; i < 6; i++) B(w, 0.006, 0.006, a, y + 0.02 - i * 0.004, 0.1 + i * 0.045);
  for (const s of [-1, 1]) { B(0.006, 0.006, 0.28, a + s * w / 2, y + 0.01, 0.2); B(0.006, 0.12, 0.006, a + s * w / 2, y - 0.04, 0.06); B(0.006, 0.2, 0.006, a + s * w / 2, y - 0.08, 0.33); }
  B(w, 0.006, 0.006, a, y - 0.17, 0.33);
}
// THE DINING TABLE: chunky oak, thick square legs, a red/pink polka-dot cloth hanging over its sides. Returns its top.
export function polkaTable({ k, W }, x, z, w, d, h) { instead(k, 'sb-table', [x, 0, z, 0, { k: [w / 0.95, 1, d / 1.9] }], () => {
  k.box(w, 0.05, d, x, h - 0.025, z, 0xc08a48, { collide: true, block: true });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.09, h - 0.05, 0.09, x + sx * (w / 2 - 0.07), (h - 0.05) / 2, z + sz * (d / 2 - 0.07), 0xc08a48);
  for (const sz of [-1, 1]) k.box(w - 0.2, 0.08, 0.03, x, h - 0.09, z + sz * (d / 2 - 0.07), 0xa8763c); });
  if (!stand(k, 'sb-cloth', x, h - 0.76, z, 0, { k: [w / 0.95, 1, d / 1.9] })) tableCloth(W, 'polka', x, z, w, d, h + 0.004, 0.22, 0.4); return h + 0.004;
}
// a CLOTH laid over a table w x d (key: its material, tile: metres to a picture): dead flat on top at y, over the edge and down by drop in soft
// folds, each corner hanging lower in a fold of its own; its pattern runs on over the edge without a join, and it has an inside
function tableCloth(W, key, x, z, w, d, y, drop, tile) {
  const hw = w / 2, hd = d / 2, r = 0.006, E = [], P = [x, y, z], U = [x / tile, z / tile], I = []; let s = 0;
  for (let q = 0; q < 4; q++) { const cx = (q === 0 || q === 3 ? 1 : -1) * (hw - r), cz = (q < 2 ? 1 : -1) * (hd - r), len = (q % 2 ? hd : hw) * 2 - r * 2, n = Math.round(len / 0.032), m = s + 0.005;
    for (let i = 0; i <= 8; i++) { const a = (q + i / 8) * Math.PI / 2; E.push({ x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a), s: s + i / 8 * 0.01, m }); } s += 0.01; const e = E[E.length - 1];
    for (let i = 1; i < n; i++) E.push({ x: e.x - Math.sin((q + 1) * Math.PI / 2) * len * i / n, z: e.z + Math.cos((q + 1) * Math.PI / 2) * len * i / n, nx: e.nx, nz: e.nz, s: s + len * i / n, m: i / n < 0.5 ? m : s + len + 0.005 }); s += len; }
  const N = E.length, bell = (u, k) => Math.exp(-(u / k) * (u / k));
  // [how far down (0 the edge .. 1 the hem), how far out from it, on top of that for its folds, how far below y]
  const ROWS = [[0, -0.005, 0, 0], [0, 0.003, 0, 0.0014], [0.03, 0.006, 0, 0.0066], [0.42, 0.006, 1, 0], [1, 0.006, 1, 0], [1, 0.0042, 1, -0.0016], [0.42, 0.0042, 1, 0], [0.03, 0.0044, 0, 0.0076]];
  ROWS.forEach(([t, o, f, dn], j) => { for (const e of E) { const u = Math.abs(e.s - e.m), c1 = bell(u, 0.05), c2 = bell(u - 0.115, 0.055), c = bell(u, 0.16), g = e.s / s * Math.PI * 2, wv = 0.55 * Math.sin(g * 23 + 0.6) + 0.3 * Math.sin(g * 37 + 2.1) + 0.25 * Math.sin(g * 11 + 4);
      const L = drop / Math.max(Math.abs(e.nx), Math.abs(e.nz)), off = o + f * (t * 0.009 + Math.pow(t, 1.3) * 0.0135 * wv * (1 - c) + t * (0.052 * c1 - 0.010 * c2)), flat = j < 2 ? o : Math.max(o, L * t);
      P.push(x + e.x + e.nx * off, y - (f ? L * t * 0.985 : 0) - dn, z + e.z + e.nz * off); U.push((x + e.x + e.nx * flat) / tile, (z + e.z + e.nz * flat) / tile); } });
  for (let i = 0; i < N; i++) { const i2 = (i + 1) % N; I.push(0, 1 + i2, 1 + i); for (let j = 0; j < ROWS.length - 1; j++) { const a = 1 + j * N + i, b = 1 + j * N + i2; j < 5 ? I.push(a, b, a + N, b, b + N, a + N) : I.push(a, b, b + N, a, b + N, a + N); } }      // (its inside cut the same way as its outside, or they'd cross)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); W.add(key, g);
}
// a dark grey upholstered HIGH-BACK dining chair on oak legs, facing ry (records the seat)
export function greyChair({ k }, x, z, ry) { instead(k, 'sb-chair', [x, 0, z, ry], () => {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], UP = 0x5a5c60;
  k.parts.push(part(rbox(0.44, 0.09, 0.44, 0.03), UP, [x, 0.46, z], [0, ry, 0]));
  { const [bx, bz] = at(0, -0.2); k.parts.push(part(rbox(0.44, 0.6, 0.07, 0.03), UP, [bx, 0.79, bz], [-0.06, ry, 0])); }
  for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) { const [lx, lz] = at(a, b); k.box(0.035, 0.42, 0.035, lx, 0.21, lz, 0xb88648, { rot: [0, ry, 0] }); }
  k.blockers.push({ x0: x - 0.24, x1: x + 0.24, z0: z - 0.24, z1: z + 0.24, y1: 0.55 });
  k.seats.push({ x, z, yaw: ry, h: 0.51 }); });
}
// a black flat-screen telly on the wall (axis 'x' = wall along x at z = c, d = room side), optionally with a small box on a
// glass shelf under it; bracket = on an arm out from a corner
export function wallTV({ k, glassQuad }, axis, c, a, y, d, { w = 0.72, h = 0.43, shelf = false, out = 0.05 } = {}) {
  const B = (ww, hh, t, aa, yy, off, col) => axis === 'x' ? k.box(ww, hh, t, aa, yy, c + d * off, col) : k.box(t, hh, ww, c + d * off, yy, aa, col);
  if (w === 0.6 && !shelf && axis === 'x' && stand(k, 'sc-tv', a, y, c, d > 0 ? 0 : Math.PI)) return;      // (the bedroom's)
  // (the dining end's: a smaller one. The same model as the bedroom's, that hung from its middle)
  if (!(shelf && axis === 'x' && stand(k, 'sc-tv', a, y, c, d > 0 ? 0 : Math.PI, { k: w / 0.6 }))) {
    B(0.2, 0.2, out, a, y, out / 2, 0x1a1a1c); B(w, h, 0.045, a, y, out + 0.022, 0x111213); B(w - 0.03, h - 0.03, 0.002, a, y, out + 0.046, 0x1c2026);
    B(w * 0.3, h * 0.25, 0.001, a - w * 0.15, y + h * 0.18, out + 0.0475, 0x2a3038); }
  if (shelf) { const sy = y - h / 2 - 0.12; const q = (o0, o1, aa0, aa1) => axis === 'x' ? glassQuad([aa0, sy, c + d * o0], [aa1, sy, c + d * o0], [aa1, sy, c + d * o1], [aa0, sy, c + d * o1]) : glassQuad([c + d * o0, sy, aa0], [c + d * o0, sy, aa1], [c + d * o1, sy, aa1], [c + d * o1, sy, aa0]);
    q(0.01, 0.2, a - 0.2, a + 0.2); B(0.4, 0.01, 0.012, a, sy - 0.01, 0.006, 0x8a8e92); if (!stand(k, 'sb-settop', ...(axis === 'x' ? [a + 0.04, sy + 0.001, c + d * 0.105] : [c + d * 0.105, sy + 0.001, a + 0.04]), axis === 'x' ? (d > 0 ? 0 : Math.PI) : d * Math.PI / 2)) { B(0.24, 0.05, 0.16, a + 0.04, sy + 0.026, 0.1, 0x1a1a1c); B(0.012, 0.006, 0.002, a + 0.12, sy + 0.03, 0.181, 0xff3020); } }
}

// ---------------------------------------------------------------- Nan's bedroom
// FLOOR-TO-CEILING MIRRORED SLIDING WARDROBES across a wall along z (back at xw, front at xf), three mirror panels in slim
// white/silver frames, a white top track (pelmet), a floor track
export function mirrorSlides({ k, W, opener }, xw, xf, z0, z1, h) {
  const d = Math.sign(xf - xw), m = (z0 + z1) / 2, len = z1 - z0, FR = 0xe4e6e8, b1 = z0 + len / 3, dep = Math.abs(xf - xw) - 0.04, cx = (xw + xf) / 2 - d * 0.02; let bay = null;
  if (opener) { k.box(dep, h, z1 - b1, cx, h / 2, (b1 + z1) / 2, 0xe8e6e2); k.blockers.push({ x0: Math.min(xw, xf), x1: Math.max(xw, xf), z0, z1, y1: h, hard: true });
    // the first bay hollow: a rail of Nan's clothes, a shelf of jumpers, shoe boxes
    const IN = 0xf2f0ec; k.box(0.02, h, b1 - z0, xw + d * 0.01, h / 2, (z0 + b1) / 2, IN); k.box(dep, 0.02, b1 - z0, cx, 0.03, (z0 + b1) / 2, IN); k.box(dep, h - 0.12, 0.02, cx, (h - 0.12) / 2, b1 - 0.01, IN); k.box(dep, 0.02, b1 - z0, cx, 1.85, (z0 + b1) / 2, IN);
    chromeCyl(W, 0.012, b1 - z0 - 0.06, cx, 1.72, (z0 + b1) / 2, [Math.PI / 2, 0, 0], 10);
    const RY = d * Math.PI / 2, ZM = (z0 + b1) / 2;      // (Nan's dresses, blouses and cardigans on their hangers; her jumpers folded; her shoe boxes)
    const inn = new THREE.Group(); inn.name = 'in the wardrobe'; inn.userData.live = true; bay = dress(inn, [['sc-robe', cx, 1.72, ZM, RY], ['sc-jumpers', cx, 1.86, ZM, RY], ['sc-shoeboxes', cx, 0.04, z0 + 0.2, RY]]) ? inn : null; if (bay) { for (const c of bay.children) c.userData.live = true; k.scene.add(bay); } else {
    for (let i = 0; i < 9; i++) { const z = z0 + 0.08 + i * (b1 - z0 - 0.16) / 8, L = 0.6 + (i % 3) * 0.25; k.parts.push(part(rbox(0.4, L, 0.06, 0.02), [0xb3142a, 0xe8d8c8, 0x5a6a8a, 0xc87a9a, 0x2a2a2e, 0xd8c098][i % 6], [cx, 1.68 - L / 2, z])); }
    for (let i = 0; i < 4; i++) k.box(0.34, 0.08, 0.3, cx, 1.9 + i * 0.085, (z0 + b1) / 2 + (i % 2 ? 0.1 : -0.1), [0xd8c8b8, 0x8a8e92, 0xc8a8b8, 0xf2f2ee][i]);
    for (let i = 0; i < 3; i++) { k.box(0.32, 0.14, 0.22, cx, 0.11 + i * 0.145, z0 + 0.2, [0xe8e0d0, 0x2a2a2e, 0xc8102e][i]); k.box(0.326, 0.03, 0.226, cx, 0.165 + i * 0.145, z0 + 0.2, [0xd8d0c0, 0x1a1a1e, 0xa80a1e][i]); } }      // shoe boxes, their lids
  } else k.box(dep, h, len, cx, h / 2, m, 0xe8e6e2, { block: true });
  k.box(0.07, 0.1, len, xf - d * 0.02, h - 0.05, m, 0xf6f6f4); k.box(0.07, 0.02, len, xf - d * 0.02, 0.01, m, 0xc8ccd0);
  const n = 3, pw = len / n + 0.03;
  for (let i = 0; i < n; i++) { const zc = z0 + len * (i + 0.5) / n, x = xf - d * (i === 1 ? 0.045 : 0.014), ph = h - 0.12;
    const panel = () => { W.tbox('mirRed', 0.006, ph - 0.03, pw - 0.04, x + d * 0.003, 0.02 + ph / 2, zc, 1);
      for (const s of [-1, 1]) k.box(0.02, ph, 0.022, x + d * 0.002, 0.02 + ph / 2, zc + s * (pw / 2 - 0.011), FR);
      k.box(0.02, 0.022, pw, x + d * 0.002, ph + 0.01, zc, FR); k.box(0.02, 0.03, pw, x + d * 0.002, 0.035, zc, FR); };
    if (opener && i === 0) behind(opener('the wardrobe', [x, 0, zc], { slide: [0, 0, len / n] }, panel), bay); else panel(); }
}
// THE DIVAN: a grey velvety base on little castors, along z (head at zh against a wall, foot toward fd), the ditsy floral
// duvet, the grey satin runner across the foot hanging over both sides, white floral pillows, dusty pink corduroy
// cushions propped against them (everything sat ON the bed)
export function nanBed({ k, W, loose }, x, zh, fd, { w = 1.6, l = 2.0 } = {}) {
  const zf = zh + fd * l, zm = (zh + zf) / 2, Z = (o) => zh + fd * o, put = (key, g, pos, rot, tile) => { g = g.index ? g.toNonIndexed() : g; if (rot) g.rotateX(rot); g.translate(...pos); W.add(key, metreUV(g, tile)); };
  const top = 0.65; instead(k, 'sb-nanbed', [x, 0, zm, fd < 0 ? Math.PI : 0], () => {
  k.parts.push(part(rbox(w, 0.36, l, 0.04), 0x8f8c87, [x, 0.07 + 0.18, zm]));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.025, 0.04, x + sx * (w / 2 - 0.08), 0.03, zm + sz * (l / 2 - 0.08), 0x2a2a2a, 10);
  k.parts.push(part(rbox(w - 0.03, 0.22, l - 0.03, 0.06), 0xf2eeea, [x, 0.43 + 0.11, zm]));
  const dl = l - 0.36, dz = Z(0.36 + dl / 2);
  put('floral', rbox(w + 0.1, 0.07, dl, 0.035), [x, top + 0.035, dz], 0, 0.5);
  for (const s of [-1, 1]) put('floral', rbox(0.03, 0.36, dl, 0.012), [x + s * (w / 2 + 0.035), top - 0.13, dz], 0, 0.5);
  put('floral', rbox(w + 0.1, 0.36, 0.03, 0.012), [x, top - 0.13, Z(l + 0.035)], 0, 0.5);
  // the runner across the foot
  const rz = Z(l - 0.32); put('satin', new THREE.BoxGeometry(w + 0.14, 0.006, 0.48), [x, top + 0.073, rz], 0, 0.3);
  for (const s of [-1, 1]) put('satin', new THREE.BoxGeometry(0.006, 0.38, 0.48), [x + s * (w / 2 + 0.072), top - 0.115, rz], 0, 0.3);
  // pillows (white floral) against the wall, cushions propped on them
  for (const s of [-1, 1]) { const g = rbox(0.68, 0.15, 0.44, 0.07, 4); g.rotateX(fd * 0.35); put('floral', g, [x + s * 0.38, top + 0.12, Z(0.25)], 0, 0.5); } });
  for (const [u, sz, tilt] of [[0, 0.48, 0.38]]) plumped(LZ(loose, 'soft', 'a pink corduroy cushion', 0.5, () => { const g = rbox(sz, sz * 0.92, 0.15, 0.06, 4); g.rotateX(-fd * tilt); put('cord', g, [x + u, top + 0.07 + sz * 0.42, Z(0.56)], 0, 0.25); }), 'sb-cushion-cord', 0, -fd * tilt);
  k.blockers.push({ x0: x - w / 2 - 0.06, x1: x + w / 2 + 0.06, z0: Math.min(zh, zf), z1: Math.max(zh, zf), y1: 0.75 });
  k.colliders.push({ min: new THREE.Vector3(x - w / 2, 0, Math.min(zh, zf) + 0.05), max: new THREE.Vector3(x + w / 2, top + 0.05, Math.max(zh, zf) - 0.05) });
}
// a grey 3-drawer chest against a wall along x (at z = c, facing d): a little lamp, toiletries, a round mirror on a stand
export function greyChest({ k, W, opener }, c, a, d, { w = 0.8, dep = 0.42, h = 0.78 } = {}) {
  const z = c + d * dep / 2, FACE = d > 0 ? 0 : Math.PI, REAL = opener && has(['sc-chest', 'sc-chest-drawer']);
  instead(k, REAL ? 'sc-chest' : '', [a, 0, z, FACE], () => { if (opener) { k.box(w, 0.53, dep, a, 0.265, z, 0x8a8c8e, { block: true, collide: true }); k.box(w, 0.02, dep, a, h - 0.01, z, 0x8a8c8e, { collide: true }); for (const s2 of [-1, 1]) k.box(0.02, h - 0.53, dep, a + s2 * (w / 2 - 0.01), (h + 0.53) / 2, z, 0x8a8c8e); k.box(w, h - 0.53, 0.02, a, (h + 0.53) / 2, c + d * 0.01, 0x7a7c7e); } else k.box(w, h, dep, a, h / 2, z, 0x8a8c8e, { block: true, collide: true }); k.box(w + 0.02, 0.025, dep + 0.02, a, h + 0.0125, z, 0x9a9c9e); });
  for (let i = 0; i < 3; i++) { if (REAL && i < 2) continue; const y = 0.1 + i * 0.23 + 0.11, front = () => { k.box(w - 0.04, 0.21, 0.012, a, y, c + d * (dep + 0.006), 0x969899); chromeBox(W, 0.14, 0.014, 0.02, a, y + 0.05, c + d * (dep + 0.022)); };
    if (opener && i === 2) { const leaf = opener('a drawer', [a, y, c + d * dep], { slide: [0, 0, d * 0.32] }, () => { front(); const D = dep - 0.06; k.box(w - 0.08, 0.012, D, a, y - 0.09, c + d * (dep - D / 2), 0xe6e4df); for (const s2 of [-1, 1]) k.box(0.012, 0.15, D, a + s2 * (w / 2 - 0.05), y - 0.02, c + d * (dep - D / 2), 0xe6e4df);
      for (let j = 0; j < 6; j++) k.parts.push(part(rbox(0.12, 0.05, 0.1, 0.02), [0xf4f0f2, 0xc87a9a, 0x8a8e92, 0xe8d8c8, 0x2a2a2e, 0xb3142a][j], [a - 0.25 + (j % 3) * 0.2, y - 0.055, c + d * (dep - 0.12 - Math.floor(j / 3) * 0.14)])); });
      if (REAL) drawer(leaf, 'sc-chest-drawer', 'sc-chest-front', FACE); }
    else front(); }
  const y = h + 0.025, LK = 0.74; instead(k, ['lamp-base', 'lamp-shade', 'sc-dresser', 'sc-standmirror'], [[a - w * 0.32, y, z, 0.3, { k: LK }], [a - w * 0.32, y + LAMP_SHADE * LK, z, 0.3, { k: LK }], [a, y, z, FACE], [a + w * 0.33, y, z, FACE]], () => { k.cyl(0.05, 0.06, 0.2, a - w * 0.32, y + 0.1, z, 0xf2f2f0, 12); k.cyl(0.1, 0.13, 0.14, a - w * 0.32, y + 0.27, z, 0xf6f0e4, 16); k.lamp(a - w * 0.32, y + 0.24, z, 0xffe6b8, 0.0, true);
  [[0.05, 0x2a6a9a, 0.12], [0.1, 0xf4f4f2, 0.16], [0.15, 0xc8508a, 0.1], [0.2, 0x1a1a1a, 0.14]].forEach(([u, col, hh]) => k.cyl(0.022, 0.022, hh, a + u, y + hh / 2, z - d * 0.08, col, 10));
  chromeCyl(W, 0.008, 0.18, a + w * 0.33, y + 0.09, z, null, 8); bag(W, 'mirRed', new THREE.CylinderGeometry(0.09, 0.09, 0.006, 24).rotateX(Math.PI / 2), [a + w * 0.33, y + 0.26, z]); k.parts.push(part(new THREE.TorusGeometry(0.092, 0.006, 6, 24), 0xd8d8d8, [a + w * 0.33, y + 0.26, z])); });
  k.spawns.push(new THREE.Vector3(a + 0.05, y + 0.06, z + d * 0.08));
}
// a little white wooden heart hanging on a door lever by a pink ribbon (pos = where it hangs; ry = the way it faces)
export function heartSign({ k }, x, y, z, ry, tex) {
  const m = k.label('heart', 0.1, 0.1, [x, y, z], [0, ry, 0], { tex }); m.material.transparent = true; m.material.alphaTest = 0.4;
  k.box(0.004, 0.09, 0.004, x, y + 0.085, z, 0xe88aa0);
}

// ---------------------------------------------------------------- the living room
// a cream LEATHER RECLINER SOFA: chunky padded arms, plump pillow backs, a seat each; footrests up on the seats listed in
// footUp. Faces its local -z (like the Kit's sofas); ry turns it. Records each seat (yaw = the way a sitter faces).
export async function reclinerSofa(X, o) {
  if (!has('sofa')) return oldSofa(X, o); const s = sizeOf('sofa');      // (Nan's cream leather one, from the photo: it doesn't recline)
  return instead(X.k, 'sofa', [o.x, 0, o.z, (o.ry || 0) + Math.PI, { k: [o.len / s[0], 1, 1] }], () => oldSofa(X, { ...o, footUp: [] }));
}
async function oldSofa({ k }, { x, z, len, ry = 0, seats = 3, footUp = [], col = 0xd8ccb6 }) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], SEAM = new THREE.Color(col).multiplyScalar(0.86).getHex(), DK = new THREE.Color(col).multiplyScalar(0.93).getHex();
  const R = (w, h, d, lx, y, lz, cl, r = 0.05, rx = 0) => { const [px, pz] = at(lx, lz); k.parts.push(part(rbox(w, h, d, r, 3), cl, [px, y, pz], [0, ry, 0])); if (rx) { const g = k.parts.pop(); g.dispose(); const g2 = rbox(w, h, d, r, 3); g2.rotateX(rx); k.parts.push(part(g2, cl, [px, y, pz], [0, ry, 0])); } };
  const AW = 0.24, sw = (len - 2 * AW) / seats, D = 0.95;
  R(len - 0.04, 0.1, D - 0.1, 0, 0.07, 0.02, 0x2a2622, 0.02);
  R(len, 0.72, 0.2, 0, 0.5, D / 2 - 0.1, DK, 0.06);                                                                      // the back frame
  for (const sd of [-1, 1]) { R(AW, 0.5, D, sd * (len / 2 - AW / 2), 0.33, 0, col, 0.07); R(AW + 0.04, 0.16, D + 0.02, sd * (len / 2 - AW / 2), 0.62, 0.0, col, 0.07); R(AW - 0.04, 0.12, 0.1, sd * (len / 2 - AW / 2), 0.6, -D / 2 - 0.01, SEAM, 0.05); }
  const out = [];
  for (let i = 0; i < seats; i++) { await step(); const lx = -len / 2 + AW + sw * (i + 0.5);
    R(sw - 0.01, 0.3, D - 0.2, lx, 0.25, -0.05, DK, 0.05);                                                               // the seat's body
    R(sw - 0.02, 0.16, D - 0.32, lx, 0.47, -0.06, col, 0.07);                                                              // the seat cushion
    R(sw - 0.03, 0.3, 0.2, lx, 0.68, 0.26, col, 0.09, -0.18); R(sw - 0.03, 0.26, 0.18, lx, 0.93, 0.3, col, 0.09, -0.22);        // the pillow back (two plump rolls)
    R(sw - 0.06, 0.006, 0.012, lx, 0.8, 0.17, SEAM, 0.002);
    if (footUp.includes(i)) { R(sw - 0.06, 0.09, 0.42, lx, 0.36, -D / 2 - 0.25, col, 0.04); for (const sd of [-1, 1]) { const [bx, bz] = at(lx + sd * (sw / 2 - 0.08), -D / 2 - 0.12); k.box(0.02, 0.02, 0.3, bx, 0.24, bz, 0x1a1a1a, { rot: [0.5, ry, 0] }); } }
    else R(sw - 0.04, 0.26, 0.05, lx, 0.24, -D / 2 + 0.07, SEAM, 0.02);
    const [px, pz] = at(lx, -0.22); const st = { x: px, z: pz, yaw: ry + Math.PI, h: 0.53 }; k.seats.push(st); out.push(st); }      // (the hips well forward on the cushion: the shins hang in front of the sofa, never through it)
  const ext = footUp.length ? 0.45 : 0, hx = Math.abs(c) * len / 2 + Math.abs(s) * (D + ext) / 2, hz = Math.abs(s) * len / 2 + Math.abs(c) * (D + ext) / 2, [cx, cz] = at(0, -ext / 2);
  k.blockers.push({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y1: 0.95 });
  return out;
}
// THE WALL-HUNG ELECTRIC FIRE (black, a glass front, flames over white pebbles) on a wall along z at x = c (d = the room
// side), centred on a, its bottom at y0; on top: a white carriage clock, little Christmas figures, red tinsel and holly.
// Returns the flame (it flickers)
export function wallFire({ k, glassQuad, scene, loose }, c, a, y0, d) {
  const W0 = 0.95, H = 0.52, T = 0.13, x = c + d * T / 2, ym = y0 + H / 2, xf = c + d * T;
  const FR = has('fire-sandybay') ? sizeOf('fire-sandybay') : null;      // (the black glass-fronted one, from the photo; its flame, its glow and what's on its shelf are still ours)
  if (FR) stand(k, 'fire-sandybay', c + d * FR[2] / 2, y0, a, d > 0 ? Math.PI / 2 : -Math.PI / 2, { k: [W0 / FR[0], H / FR[1], 1] });
  else {
  k.box(T, H, W0, x, ym, a, 0x0e0e0f); k.box(0.004, H - 0.12, W0 - 0.16, xf - d * 0.06, ym - 0.02, a, 0x050505);
  for (let i = 0; i < 26; i++) k.parts.push(part(new THREE.IcosahedronGeometry(0.018, 0), i % 4 ? 0xf2f2ee : 0xffd0a0, [xf - d * (0.03 + (i % 3) * 0.015), y0 + 0.09, a - W0 / 2 + 0.1 + i * (W0 - 0.2) / 25]));
  }
  let FL = null; if (FR) { FL = flames(0.74, 0.29); FL.mesh.position.set(xf - d * 0.060, y0 + 0.102, a); FL.mesh.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(FL.mesh); }      // (its flames, standing up among the logs)
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(W0 - 0.22, 0.2), new THREE.MeshBasicMaterial({ map: flameTex(), color: 0xffffff, transparent: true, depthWrite: false })); fl.position.set(xf - d * 0.05, y0 + 0.19, a); fl.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(fl); const y1 = fl.position.y; FL = { mesh: fl, update(t) { fl.scale.y = 1 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.03; fl.position.y = y1 + (fl.scale.y - 1) * 0.2; } }; }
  if (!FR) k.box(0.004, 0.03, W0 - 0.2, xf - d * 0.04, y0 + 0.1, a, 0xff8a30);
  glassQuad([xf + d * 0.002, y0 + 0.06, a - W0 / 2 + 0.07], [xf + d * 0.002, y0 + 0.06, a + W0 / 2 - 0.07], [xf + d * 0.002, y0 + H - 0.08, a + W0 / 2 - 0.07], [xf + d * 0.002, y0 + H - 0.08, a - W0 / 2 + 0.07]);
  k.halo(xf + d * 0.15, y0 + 0.2, a, 0.9, 0xff8030); k.pool(xf + d * 0.9, 0.01, a, 1.4, 0xff9040);
  const top = y0 + H; if (!FR) k.box(T + 0.01, 0.012, W0 + 0.01, x, top + 0.006, a, 0x1a1a1b);
  // the carriage clock, a snowman and a Santa, tinsel and holly
  LZ(loose, 'object', 'the carriage clock', 0.6, () => { { const cz = a - 0.05; k.box(0.07, 0.15, 0.11, x, top + 0.087, cz, 0xf6f6f2); k.parts.push(part(new THREE.SphereGeometry(0.055, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xf6f6f2, [x, top + 0.16, cz], [0, 0, 0], [0.7, 0.6, 1]));
    k.label('clock', 0.075, 0.075, [x + d * 0.036, top + 0.1, cz], [0, d > 0 ? Math.PI / 2 : -Math.PI / 2, 0], { tex: TX.clockTex() }); } });
  LZ(loose, 'object', 'a little snowman', 0.2, () => { { const sz = a + 0.28; k.parts.push(part(sph(0.04, 10, 8), 0xffffff, [x, top + 0.05, sz])); k.parts.push(part(sph(0.03, 10, 8), 0xffffff, [x, top + 0.11, sz])); k.cyl(0.03, 0.03, 0.01, x, top + 0.135, sz, 0x1a1a1a, 10); k.cyl(0.02, 0.02, 0.04, x, top + 0.16, sz, 0x1a1a1a, 10); k.box(0.012, 0.012, 0.03, x + d * 0.03, top + 0.11, sz, 0xff8a20); } });
  LZ(loose, 'object', 'a little Santa', 0.2, () => { { const sz = a - 0.3; k.parts.push(part(new THREE.ConeGeometry(0.045, 0.12, 10), 0xc8102e, [x, top + 0.07, sz])); k.parts.push(part(sph(0.028, 8, 6), 0xf2c8a8, [x, top + 0.14, sz])); k.parts.push(part(new THREE.ConeGeometry(0.03, 0.06, 8), 0xc8102e, [x, top + 0.18, sz])); k.parts.push(part(sph(0.012, 6, 4), 0xffffff, [x, top + 0.21, sz])); } });
  if (!along(k, 'xd-tinsel-red', [x + d * (T / 2 - 0.004), top + 0.008, a - W0 / 2 + 0.03], [x + d * (T / 2 - 0.004), top + 0.008, a + W0 / 2 - 0.03], { sag: 0.035, len: 0.25, r: 0.8 })) for (let i = 0; i < 30; i++) k.parts.push(part(new THREE.IcosahedronGeometry(0.02, 0), i % 3 ? 0xc8102e : 0xe8303a, [x + d * (T / 2 - 0.01), top + 0.005 - Math.sin(i / 29 * Math.PI) * 0.04, a - W0 / 2 + i * W0 / 29]));
  const holly = [[0.17, 0.3, 0.95], [0.27, 2.4, 0.8]].map(([u, ry, q]) => stand(k, 'xd-holly', x, top + 0.0005, a + W0 / 2 - u + 0.05, ry, { k: q }))[0];
  if (!holly) for (let i = 0; i < 8; i++) { const hz = a + W0 / 2 - 0.05 - i * 0.03; k.parts.push(part(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0.02, 0.012], [0.04, 0], [0.06, 0.012], [0.04, 0.025], [0.02, 0.016]].map(([u, v]) => new THREE.Vector2(u, v)))), 0x1e5a2a, [x, top + 0.015, hz], [-Math.PI / 2 + 0.3, i, 0])); }
  if (!holly) for (let i = 0; i < 5; i++) k.parts.push(part(sph(0.009, 6, 4), 0xc8102e, [x + (i % 2) * 0.01, top + 0.02, a + W0 / 2 - 0.08 - i * 0.02]));
  k.blockers.push({ x0: Math.min(c, xf), x1: Math.max(c, xf), z0: a - W0 / 2, z1: a + W0 / 2, y1: top });
  return FL;
}
// a tall SILVER VASE with black and yellow (forsythia) sprays and red flowers
export function silverVase({ k, W }, x, z) {
  instead(k, 'sb-twigvase', [x, 0, z, 0.4], () => {
  bag(W, 'chrome', new THREE.CylinderGeometry(0.09, 0.07, 0.62, 20), [x, 0.31, z]); bag(W, 'chrome', new THREE.TorusGeometry(0.09, 0.012, 6, 20).rotateX(Math.PI / 2), [x, 0.62, z]);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.06 + (i % 4) * 0.05, h = 0.95 + (i % 5) * 0.12, tx = x + Math.cos(a) * r, tz = z + Math.sin(a) * r, d0 = new THREE.Vector3(tx - x, h - 0.6, tz - z), len = d0.length();
    const st = new THREE.CylinderGeometry(0.004, 0.005, len, 4); st.translate(0, len / 2, 0); st.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d0.clone().normalize())); k.parts.push(part(st, i % 3 ? 0x2a2a22 : 0x111111, [x, 0.6, z]));
    for (let j = 0; j < 7; j++) { const t = 0.4 + j * 0.09; k.parts.push(part(sph(i % 3 ? 0.016 : 0.022, 5, 4), i % 3 ? (j % 2 ? 0xf2c818 : 0xe8b810) : 0x0c0c0c, [x + (tx - x) * t, 0.6 + (h - 0.6) * t, z + (tz - z) * t], [0, j, 0], [1, i % 3 ? 0.7 : 1.4, 1])); } }
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; for (let p = 0; p < 6; p++) k.parts.push(part(sph(0.022, 6, 4), 0xb3141e, [x + Math.cos(a) * 0.1 + Math.cos(p) * 0.02, 0.78 + (i % 2) * 0.05, z + Math.sin(a) * 0.1 + Math.sin(p) * 0.02])); } });
  k.blockers.push({ x0: x - 0.12, x1: x + 0.12, z0: z - 0.12, z1: z + 0.12, y1: 0.7 });
}
// a chrome spotlight FLOOR LAMP on a black tripod
export function tripodLamp({ k, W }, x, z, face = 0) {
  { const o = { x, y: 1.8, z, kind: 'floor', y0: 0, bulb: { x: x + Math.sin(face) * 0.04, y: 1.66, z: z + Math.cos(face) * 0.04 }, shadeR: 0.14 }; (k.lampA = k.lampA || []).push(o); (k.anchorPts = k.anchorPts || []).push(o); }      // (room.anchors.lamps)
  instead(k, 'sb-tripod', [x, 0, z, face], () => {
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + face, g = new THREE.CylinderGeometry(0.012, 0.012, 1.25, 6); g.rotateZ(0.32); g.rotateY(-a); k.parts.push(part(g, 0x151516, [x + Math.cos(a) * 0.19, 0.6, z + Math.sin(a) * 0.19])); }
  k.cyl(0.016, 0.016, 0.5, x, 1.38, z, 0x151516, 8);
  bag(W, 'chrome', new THREE.SphereGeometry(0.14, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateX(Math.PI / 2).rotateY(face), [x, 1.66, z]);
  bag(W, 'chrome', new THREE.TorusGeometry(0.135, 0.012, 6, 24).rotateY(face), [x + Math.sin(face) * 0.03, 1.66, z + Math.cos(face) * 0.03]);
  k.cyl(0.11, 0.11, 0.004, x + Math.sin(face) * 0.035, 1.66, z + Math.cos(face) * 0.035, 0x202020, 18); k.lamp(x + Math.sin(face) * 0.04, 1.66, z + Math.cos(face) * 0.04, 0xfff0d0, 0.05, true); });
  k.blockers.push({ x0: x - 0.22, x1: x + 0.22, z0: z - 0.22, z1: z + 0.22, y1: 1.8 });
}
// a CHUNKY OAK COFFEE TABLE with a shelf under it: chocolate tubs, mugs, a bottle and a glass, remotes, phones, a mosaic
// glass candle lamp; presents and bags on the shelf. Returns the top's height
export function oakCoffeeTable({ k, W, loose }, x, z, w = 1.1, d = 0.6, h = 0.45) {
  instead(k, 'sb-coffee', [x, 0, z, 0, { k: [w / 1.1, h / 0.45, d / 0.6] }], () => { W.tbox('oakDoor', w, 0.06, d, x, h - 0.03, z, 1); k.colliders.push({ min: new THREE.Vector3(x - w / 2, 0, z - d / 2), max: new THREE.Vector3(x + w / 2, h, z + d / 2) });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) W.tbox('oakDoor', 0.08, h - 0.06, 0.08, x + sx * (w / 2 - 0.05), (h - 0.06) / 2, z + sz * (d / 2 - 0.05), 1);
  W.tbox('oakDoor', w - 0.12, 0.03, d - 0.12, x, 0.12, z, 1); });
  k.blockers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h });
  const y = h;
  LZ(loose, 'object', 'a tub of chocolates (purple)', 0.9, () => { k.cyl(0.1, 0.1, 0.11, x - 0.24, y + 0.055, z - 0.04, 0x5a1a8a, 18); k.cyl(0.103, 0.103, 0.02, x - 0.24, y + 0.115, z - 0.04, 0x7a2aaa, 18); k.label('CHOC-A-BLOCK', 0.14, 0.05, [x - 0.24, y + 0.126, z - 0.04], [-Math.PI / 2, 0, 0], { bg: '#7a2aaa', fg: '#ffd84a', border: null, size: 40 }); });
  LZ(loose, 'object', 'a tub of sweets (red)', 0.8, () => { k.cyl(0.11, 0.11, 0.09, x + 0.05, y + 0.045, z + 0.1, 0xc8102e, 18); k.cyl(0.113, 0.113, 0.02, x + 0.05, y + 0.095, z + 0.1, 0xe8303a, 18); k.label('SWEET TREATS', 0.15, 0.05, [x + 0.05, y + 0.106, z + 0.1], [-Math.PI / 2, 0, 0], { bg: '#e8303a', fg: '#ffffff', border: null, size: 40 }); });
  for (const [mx, mz, col] of [[x + 0.3, z - 0.15, 0xf4f0e6]]) LZ(loose, 'object', 'a mug', 0.3, () => { k.cyl(0.04, 0.036, 0.1, mx, y + 0.05, mz, col, 14); k.cyl(0.034, 0.034, 0.004, mx, y + 0.098, mz, 0x6a4022, 12); k.parts.push(part(new THREE.TorusGeometry(0.025, 0.007, 5, 10, Math.PI), col, [mx + 0.045, y + 0.05, mz], [0, 0, -Math.PI / 2])); });
  LZ(loose, 'object', 'a bottle', 0.8, () => { k.cyl(0.03, 0.03, 0.2, x + 0.18, y + 0.1, z - 0.02, 0x2a5a2a, 10); k.cyl(0.012, 0.016, 0.06, x + 0.18, y + 0.23, z - 0.02, 0x2a5a2a, 8); });
  LZ(loose, 'object', 'a glass', 0.15, () => k.cyl(0.036, 0.03, 0.1, x + 0.26, y + 0.05, z + 0.02, 0xe0f0f6, 12));
  LZ(loose, 'object', 'the TV remote', 0.12, () => k.box(0.05, 0.02, 0.18, x - 0.12, y + 0.01, z + 0.18, 0x111112, { rot: [0, 0.3, 0] }));
  LZ(loose, 'object', 'the other remote', 0.12, () => k.box(0.045, 0.02, 0.16, x + 0.4, y + 0.01, z + 0.18, 0x151516, { rot: [0, -0.2, 0] }));
  LZ(loose, 'object', 'a phone', 0.2, () => k.box(0.075, 0.008, 0.15, x + 0.42, y + 0.004, z - 0.02, 0x0c0c0c, { rot: [0, 0.5, 0] }));
  LZ(loose, 'object', 'a mosaic candle lamp', 0.5, () => { { const lx = x - 0.45, lz = z - 0.16; for (let i = 0; i < 40; i++) { const a = (i % 10) / 10 * Math.PI * 2, yy = y + 0.02 + Math.floor(i / 10) * 0.035; k.box(0.025, 0.03, 0.006, lx + Math.cos(a) * 0.055, yy, lz + Math.sin(a) * 0.055, [0xe8e0c8, 0xc8b890, 0xf4f0e0, 0xd8c8a0][i % 4], { rot: [0, -a + Math.PI / 2, 0] }); } k.lamp(lx, y + 0.08, lz, 0xffc870, 0.03, true); } });
  [[x - 0.31, 0xc8102e, 0.24, 0.13, 0.31, 0.06], [x + 0.012, 0x1e5a2a, 0.33, 0.15, 0.15, -0.07], [x + 0.32, 0x5a1a8a, 0.21, 0.15, 0.24, 0.12]].forEach(([px, col, pw, ph, pd, ry], i) => { if (standPresent(k, i * 2 + 1, px, 0.136, z, pw, ph, pd, ry)) return; k.box(0.24, 0.12, 0.3, px, 0.2, z, col); k.box(0.245, 0.122, 0.03, px, 0.2, z, 0xd4af37); });
}
// the gold-wrapped "TAKE YOUR PICK" board on an easel: 32 gold-wrapped tubes (8 x 4), a handwritten sign on top
export function takeYourPick({ k }, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], B = (w, h, d, lx, y, lz, col, rot = [0, 0, 0]) => { const [px, pz] = at(lx, lz); k.box(w, h, d, px, y, pz, col, { rot: [rot[0], ry + rot[1], rot[2]] }); };
  for (const [lx, lz, rx, rz] of [[-0.25, 0.05, 0, -0.12], [0.25, 0.05, 0, 0.12], [0, -0.3, 0.35, 0]]) B(0.025, 1.3, 0.025, lx, 0.62, lz, 0x151516, [rx, 0, rz]);
  B(0.78, 0.6, 0.12, 0, 1.15, 0.12, 0xc9a03a); B(0.8, 0.03, 0.14, 0, 0.85, 0.12, 0x151516);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const lx = -0.315 + i * 0.09, y = 0.94 + r * 0.135, [px, pz] = at(lx, 0.19); const g = new THREE.CylinderGeometry(0.04, 0.04, 0.06, 14); g.rotateX(Math.PI / 2);
    k.parts.push(part(g, [0xd4af37, 0xe2bf48, 0xc9a032][(r + i) % 3], [px, y, pz], [0, ry, 0])); const g2 = new THREE.CircleGeometry(0.032, 14); g2.translate(0, 0, 0.031); k.parts.push(part(g2, 0xf4ecd0, [px, y, pz], [0, ry, 0])); }
  const [lx2, lz2] = at(0, 0.15); k.label('TAKE YOUR PICK!', 0.36, 0.09, [lx2, 1.51, lz2], [0, ry, 0], { bg: '#fbf3d6', fg: '#2a2a2a', border: '#c9a03a', size: 46 });
  const hx = Math.abs(c) * 0.42 + Math.abs(s) * 0.3, hz = Math.abs(s) * 0.42 + Math.abs(c) * 0.3; k.blockers.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y1: 1.5 });
}
// a black FOLDING CHAIR facing ry (records its seat)
export function foldingChair({ k }, x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], B = (w, h, d, lx, y, lz, col, rx = 0) => { const [px, pz] = at(lx, lz); k.box(w, h, d, px, y, pz, col, { rot: [rx, ry, 0] }); };
  instead(k, 'sb-foldchair', [x, 0, z, ry], () => { B(0.4, 0.03, 0.38, 0, 0.46, 0, 0x161617); B(0.4, 0.24, 0.025, 0, 0.78, -0.2, 0x161617, -0.08);
  for (const sx of [-0.19, 0.19]) { B(0.02, 0.9, 0.02, sx, 0.45, -0.07, 0x222224, 0.28); B(0.02, 0.62, 0.02, sx, 0.3, 0.04, 0x222224, -0.38); } });
  k.blockers.push({ x0: x - 0.22, x1: x + 0.22, z0: z - 0.22, z1: z + 0.22, y1: 0.55 }); k.seats.push({ x, z, yaw: ry, h: 0.49 });
}
// TEDDY'S BED: a grey fluffy round dog bed
export function dogBed({ k }, x, z, rnd) {
  instead(k, 'sb-dogbed', [x, 0.012, z, 0.25], () => { k.cyl(0.36, 0.38, 0.06, x, 0.03, z, 0x8e9196, 24); k.parts.push(part(new THREE.TorusGeometry(0.33, 0.1, 10, 28).rotateX(Math.PI / 2), 0x9a9da2, [x, 0.12, z])); k.cyl(0.26, 0.26, 0.04, x, 0.08, z, 0xa8abb0, 20);
  for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 2, r = 0.25 + rnd() * 0.17, y = 0.08 + rnd() * 0.12; k.parts.push(part(sph(0.025 + rnd() * 0.02, 5, 4), rnd() < 0.5 ? 0xb0b3b8 : 0x8a8d92, [x + Math.cos(a) * r, y, z + Math.sin(a) * r])); } });
}
// an OAK SIDEBOARD against a wall along x (at z = c, facing d), its things: a lit pillar candle, a ginger jar, a vase, a
// present; returns its top
// a hollow oak carcass against a wall along x (at z = c, facing d): x0..x1, 0.02..h, dep deep, shelves at the heights given
function oakCarcass(W, c, x0, x1, d, h, dep, shelves = []) {
  const m = (x0 + x1) / 2, len = x1 - x0, zc = c + d * dep / 2;
  W.tbox('oakDoor', len, h - 0.02, 0.018, m, (h + 0.02) / 2, c + d * 0.009, 1); W.tbox('oakDoor', len, 0.02, dep - 0.02, m, 0.03, c + d * (dep - 0.02) / 2, 1);
  for (const x of [x0 + 0.009, x1 - 0.009]) W.tbox('oakDoor', 0.018, h - 0.02, dep - 0.02, x, (h + 0.02) / 2, c + d * (dep - 0.02) / 2, 1);
  for (const y of shelves) W.tbox('oakDoor', len - 0.036, 0.016, dep - 0.06, m, y, c + d * ((dep - 0.06) / 2 + 0.01), 1);
  void zc;
}
// (a door that's been remade: its old shapes come out of the group that swings, the model goes in, at (x, y, z) in it; flip: turned over, for one hinged on its other side)
function wear(group, id, x, y, z, ry, kx, flip) {
  for (const c of [...group.children]) group.remove(c);
  for (const [g0, m] of thingParts(id)) { let g = g0; if (flip) { g = g0.clone(); g.scale(-1, 1, 1); const i = g.index.array; for (let j = 0; j < i.length; j += 3) { const t = i[j]; i[j] = i[j + 1]; i[j + 1] = t; } } const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.scale.x = kx; group.add(o); } }
const OAKSB = ['sb-sideboard', 'sb-sideboard-door'];
export function oakSideboard({ k, W, loose, opener }, c, x0, x1, d, { h = 0.8, dep = 0.45 } = {}) {
  const z = c + d * dep / 2, m = (x0 + x1) / 2, len = x1 - x0;
  if (opener) { instead(k, OAKSB, [[m, 0, z + d * 0.01, d > 0 ? 0 : Math.PI, { k: [len / 1.1, 1, 1] }]], () => { oakCarcass(W, c, x0, x1, d, h - 0.04, dep - 0.02, [0.4]); W.tbox('oakDoor', len + 0.02, 0.04, dep + 0.02, m, h - 0.02, z + d * 0.01, 1); });
    const n = Math.max(2, Math.round(len / 0.5)), w = len / n;
    for (let i = 1; i < n; i++) W.tbox('oakDoor', 0.05, h - 0.09, 0.012, x0 + w * i, (h - 0.04) / 2 + 0.01, c + d * (dep - 0.008), 1);      // (an upright behind the join: what's inside doesn't show down the gap)
    for (let i = 0; i < n; i++) { const a = x0 + w * (i + 0.5), left = i < n / 2, hx = left ? a - w / 2 : a + w / 2;
      [[0.04, i], [0.41, i + 2]].forEach(([y, j], q) => cupboardStuff(k, a, y, c + d * 0.2, w, j, false, [['tureen', 'best'], ['linen', 'tea']][i % 2][q], d > 0 ? 0 : Math.PI));
      const leaf = opener('the sideboard', [hx, 0, c + d * dep], { axis: 'y', angle: (left ? -d : d) * 1.85 }, () => { W.tbox('oakDoor', w - 0.008, h - 0.08, 0.02, a, (h - 0.04) / 2 + 0.01, c + d * (dep + 0.01), 1); chromeBox(W, 0.1, 0.012, 0.02, a + (left ? 1 : -1) * (w / 2 - 0.08), h - 0.14, c + d * (dep + 0.03)); });
      if (leaf && has(OAKSB)) wear(leaf.group, 'sb-sideboard-door', a - hx, 0.03, d * 0.01, d > 0 ? 0 : Math.PI, (w - 0.008) / 0.542, d > 0 ? !left : left); }
  } else { W.tbox('oakDoor', len, h - 0.04, dep, m, (h - 0.04) / 2 + 0.02, z, 1); W.tbox('oakDoor', len + 0.02, 0.04, dep + 0.02, m, h - 0.02, z + d * 0.01, 1); }
  k.blockers.push({ x0, x1, z0: Math.min(c, c + d * dep), z1: Math.max(c, c + d * dep), y1: h }); k.colliders.push({ min: new THREE.Vector3(x0, 0, Math.min(c, c + d * dep)), max: new THREE.Vector3(x1, h, Math.max(c, c + d * dep)) });
  if (!opener) { const n = Math.max(2, Math.round(len / 0.5)), w = len / n; for (let i = 0; i < n; i++) { const a = x0 + w * (i + 0.5); k.box(0.004, h - 0.08, 0.004, x0 + w * i, h / 2, c + d * (dep + 0.002), 0x7a5428); k.box(w - 0.04, 0.004, 0.004, a, h - 0.2, c + d * (dep + 0.002), 0x7a5428); chromeBox(W, 0.1, 0.012, 0.02, a, h - 0.12, c + d * (dep + 0.012)); } }
  const y = h;
  LZ(loose, 'object', 'a pillar candle', 0.6, () => { k.cyl(0.05, 0.05, 0.16, x0 + 0.13, y + 0.08, z, 0xf4ecd8, 16); bulb(k, x0 + 0.13, y + 0.175, z, 0xffb850, 0.01, 0.14); k.lamp(x0 + 0.13, y + 0.2, z, 0xffc070, 0.0, true); k.cyl(0.08, 0.08, 0.015, x0 + 0.13, y + 0.008, z, 0x1a1a1a, 14); });
  /* (no ginger jar: the sideboard's for the family's photos) */
  LZ(loose, 'object', 'a vase of flowers', 0.8, () => { k.cyl(0.05, 0.035, 0.26, x1 - 0.12, y + 0.13, z - 0.04, 0xd8e6ea, 12); for (let i = 0; i < 4; i++) k.parts.push(part(sph(0.03, 6, 4), 0xc8102e, [x1 - 0.12 + (i - 1.5) * 0.03, y + 0.29 + (i % 2) * 0.03, z - 0.04])); });
  /* (no present on it either: nothing in front of the photos) */
  return y;
}
// a TALL OAK CABINET against a wall along x, red tinsel round it
export function tallCabinet({ k, W, opener }, c, a, d, { w = 0.5, h = 1.85, dep = 0.4 } = {}) {
  if (opener) { oakCarcass(W, c, a - w / 2, a + w / 2, d, h, dep - 0.02, [0.45, 0.9, 1.35]); W.tbox('oakDoor', w, 0.02, dep, a, h - 0.01, c + d * dep / 2, 1);
    // its shelves: the board games, the photo albums, the good glasses
    for (let i = 0; i < 4; i++) { k.box(0.36, 0.06, 0.26, a, 0.07 + i * 0.065, c + d * 0.17, [0xc8102e, 0x1e5aa8, 0x2a8a3a, 0xd8b030][i]); k.box(0.362, 0.012, 0.262, a, 0.09 + i * 0.065, c + d * 0.17, 0xf4f0e6); k.box(0.2, 0.03, 0.002, a, 0.07 + i * 0.065, c + d * 0.301, 0xf4f0e6); }      // board games, their lids and labels
    for (let i = 0; i < 5; i++) k.box(0.05, 0.3, 0.24, a - 0.16 + i * 0.065, 0.625, c + d * 0.15, [0x5a2a1a, 0x2a3a5a, 0x8a1a2a, 0x3a5a3a, 0x6a4a2a][i]);
    for (let i = 0; i < 6; i++) k.cyl(0.03, 0.025, 0.14, a - 0.15 + (i % 3) * 0.15, 0.98 + Math.floor(i / 3) * 0.45, c + d * (0.12 + (i % 2) * 0.1), 0xe0f0f6, 10);
    opener('the tall cabinet', [a - w / 2, 0, c + d * dep], { axis: 'y', angle: -d * 1.85 }, () => { W.tbox('oakDoor', w - 0.01, h - 0.04, 0.02, a, h / 2, c + d * (dep + 0.01), 1); k.box(0.004, h - 0.1, 0.004, a, h / 2, c + d * (dep + 0.022), 0x7a5428); chromeBox(W, 0.012, 0.12, 0.02, a + w / 2 - 0.06, 1.0, c + d * (dep + 0.03)); });
  } else W.tbox('oakDoor', w, h, dep, a, h / 2, c + d * dep / 2, 1); if (!opener) k.box(0.004, h - 0.1, 0.004, a, h / 2, c + d * (dep + 0.002), 0x7a5428); if (!opener) chromeBox(W, 0.012, 0.12, 0.02, a + 0.04, 1.0, c + d * (dep + 0.012));
  k.blockers.push({ x0: a - w / 2, x1: a + w / 2, z0: Math.min(c, c + d * dep), z1: Math.max(c, c + d * dep), y1: h });
  for (let i = 0; i < 60; i++) { const t = i / 59, side = t < 0.5 ? -1 : 1, yy = t < 0.5 ? h - t * 2 * (h - 0.2) : 0.2 + (t - 0.5) * 2 * (h - 0.2);
    k.parts.push(part(new THREE.IcosahedronGeometry(0.03, 0), i % 3 ? 0xc8102e : 0xe8303a, [a + side * (w / 2 + 0.01), yy, c + d * (dep + 0.01)])); }
  for (let i = 0; i < 16; i++) k.parts.push(part(new THREE.IcosahedronGeometry(0.03, 0), i % 2 ? 0xc8102e : 0xe8303a, [a - w / 2 + i * w / 15, h + 0.01, c + d * (dep + 0.01)]));
}
// an OAK GLAZED DOOR leaf (several small glass panes up the leaf), hinged at (hx, hz), the leaf at angle ang
export function oakGlazedLeaf({ k, W, glassQuad }, hx, hz, ang, w, { h = 2.06, t = 0.045 } = {}) {
  const M = basis(hx, hz, ang), laid = (g, on) => { g = tgeo(W, 'oakDoor', g); if (on) { const q = g.attributes.uv.array; for (let i = 0; i < q.length; i += 2) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } g.applyMatrix4(M); }, oak = (bw, bh, bd, u, y) => { const g = eased(bw, bh, bd, 0.0022); g.translate(u, y, 0); laid(g, bw > bh); },      // (the grain runs along each piece)
    BD = [[t / 2 - 0.004, 0], [t / 2 - 0.004, 0.004], [t / 2 - 0.0065, 0.0075], [0.0045, 0.0115], [0.0025, 0.0120]], BEADS = [...BD, ...BD.slice().reverse().map(([z, y]) => [-z, y])], bead = (len, u, y, rot) => { const g = moulding(BEADS, len, 1, 1); g.rotateZ(rot); g.translate(u, y, 0); laid(g, Math.abs(Math.cos(rot)) > 0.5); };      // (the beads that hold each pane in)
  oak(0.12, h, t, 0.06, h / 2); oak(0.12, h, t, w - 0.06, h / 2); oak(w - 0.24, 0.12, t, w / 2, h - 0.06); oak(w - 0.24, 0.24, t, w / 2, 0.12);
  const v = new THREE.Vector3(), Wp = (u, y) => v.set(u, y, 0).applyMatrix4(M).toArray(), n = 5, y0 = 0.24, y1 = h - 0.12, ph = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const a = y0 + i * ph; if (i) oak(w - 0.24, 0.05, t, w / 2, a); { const b0 = i ? a + 0.025 : a, b1 = i < n - 1 ? a + ph - 0.025 : a + ph; bead(w - 0.24, w / 2, b0, 0); bead(w - 0.24, w / 2, b1, Math.PI); bead(b1 - b0, 0.12, (b0 + b1) / 2, -Math.PI / 2); bead(b1 - b0, w - 0.12, (b0 + b1) / 2, Math.PI / 2); } { const b0 = i ? a + 0.025 : a, b1 = i < n - 1 ? a + ph - 0.025 : a + ph; glassQuad(Wp(0.12, b0), Wp(w - 0.12, b0), Wp(w - 0.12, b1), Wp(0.12, b1)); } }
  for (const s of [-1, 1]) { if (has('sc-lever')) { const p = new THREE.Vector3(w - 0.07, 1.02, s * t / 2).applyMatrix4(M), o = new THREE.Vector3(0, 0, s).transformDirection(M); stand(k, 'sc-lever', p.x, p.y, p.z, Math.atan2(o.x, o.z), { k: [s, 1, 1] }); continue; }      // (the same levers as the oak doors', pointing back at the hinge)
    const g = new THREE.BoxGeometry(0.12, 0.018, 0.018); g.translate(w - 0.12, 1.02, s * (t / 2 + 0.04)); g.applyMatrix4(M); bag(W, 'chrome', g); const r = new THREE.CylinderGeometry(0.025, 0.025, 0.01, 14); r.rotateX(Math.PI / 2); r.translate(w - 0.07, 1.02, s * (t / 2 + 0.005)); r.applyMatrix4(M); bag(W, 'chrome', r); }
}

// a wheelie bin (charcoal, a lid with its hinge and handle, two wheels and an axle, the council's number on it), its
// handle side to the wall, at (x, z) facing ry
export function wheelieBin(k, x, z, ry, col = 0x2a2c2e) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const g = new THREE.CylinderGeometry(0.33, 0.27, 0.95, 4, 1); g.rotateY(Math.PI / 4); g.scale(1, 1, 1.25); { const [px, pz] = at(0, 0); k.parts.push(part(g, col, [px, 0.55, pz], [0, ry, 0])); }
  { const [px, pz] = at(0, 0.02); k.parts.push(part(rbox(0.5, 0.05, 0.62, 0.02), col, [px, 1.045, pz], [0, ry, 0])); }
  { const [px, pz] = at(0, -0.32); k.box(0.42, 0.04, 0.05, px, 1.0, pz, 0x1a1b1d, { rot: [0, ry, 0] }); }
  for (const sx of [-1, 1]) { const [px, pz] = at(sx * 0.24, -0.26); k.parts.push(part(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14).rotateZ(Math.PI / 2), 0x111112, [px, 0.1, pz], [0, ry, 0])); }
  { const [px, pz] = at(0, -0.26); k.parts.push(part(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 6).rotateZ(Math.PI / 2), 0x8a8e92, [px, 0.1, pz], [0, ry, 0])); }
  { const [px, pz] = at(0, 0.36); k.box(0.12, 0.08, 0.004, px, 0.8, pz, 0xf4f4f2, { rot: [0, ry, 0] }); k.box(0.08, 0.02, 0.005, px, 0.8, pz, 0x2a2c2e, { rot: [0, ry, 0] }); }
}
// a pair of big trainers (white, grey soles, laces, a tick-free swoosh of colour), at (x, z), the toes toward ry
export function trainers(k, x, z, ry, { len = 0.32, col = 0xf2f2f0, accent = 0x1e5aa8 } = {}) {
  for (const sx of [-1, 1]) { const c = Math.cos(ry), s = Math.sin(ry), lx = sx * 0.075, px = x + lx * c, pz = z - lx * s, r2 = ry + sx * 0.08;
    k.parts.push(part(rbox(0.11, 0.035, len, 0.015), 0x9a9ea2, [px, 0.018, pz], [0, r2, 0])); k.parts.push(part(rbox(0.1, 0.075, len - 0.02, 0.035), col, [px, 0.07, pz], [0, r2, 0]));
    k.parts.push(part(rbox(0.07, 0.05, 0.1, 0.02), col, [px - Math.sin(r2) * len * 0.3, 0.12, pz - Math.cos(r2) * len * 0.3], [0, r2, 0]));
    for (let i = 0; i < 4; i++) k.box(0.06, 0.006, 0.008, px + Math.sin(r2) * (0.02 + i * 0.03), 0.112 - i * 0.004, pz + Math.cos(r2) * (0.02 + i * 0.03), 0x2a2a2a, { rot: [0, r2, 0] });
    k.box(0.102, 0.02, len * 0.4, px, 0.06, pz - Math.cos(r2) * 0.03, accent, { rot: [0, r2, 0] }); }
}
// tape across a cardboard box and a label on its front (axis 'x': the front faces +z / -z by d)
export function boxDetail(k, x, y, zc, zf, w, h, d, label = 0xf4f4f2) {      // (y the middle; zc its middle, zf its front face; d which way the front faces)
  k.box(w + 0.004, 0.004, 0.05, x, y + h / 2 + 0.002, zc, 0xc8a870); k.box(0.05, h * 0.6, 0.003, x, y + h * 0.2, zf + d * 0.002, 0xc8a870);
  k.box(w * 0.4, h * 0.25, 0.003, x + w * 0.2, y - h * 0.15, zf + d * 0.002, label); for (let i = 0; i < 2; i++) k.box(w * 0.3, 0.006, 0.002, x + w * 0.2, y - h * 0.1 - i * 0.025, zf + d * 0.004, 0x2a2a2a);
}

// ---------------------------------------------------------------- outside
// A GREY CORNER SOFA on a deck (its outer corner at (xc, zc): one side along -x from it, one along -z), plump grey
// cushions, and a grey table in front of it. y0 = the deck's height. Seats recorded (h above the deck). Returns the table.
export async function cornerSofa({ k, loose }, xc, zc, y0, { la = 2.3, lb = 1.7, D = 0.8 } = {}) {
  const FR = 0x67696d, CU = 0xb2b4b6, BK = 0xa2a4a6, M = la === 2.3 && lb === 1.7 && stand(k, 'op-cornersofa', xc, y0, zc, 0, { out: true });      // (the remade one: grey rattan, buttoned-down cushions. The two scatter cushions are still the ones you pick up)
  const R = (w, h, d, x, y, z, col, r = 0.05) => M || k.parts.push(part(rbox(w, h, d, r, 3), col, [x, y0 + y, z]));
  // the long side (along the front, facing -z) and the short side (along the end, facing -x)
  R(la, 0.36, D, xc - la / 2, 0.2, zc - D / 2, FR); R(D, 0.36, lb - D, xc - D / 2, 0.2, zc - D - (lb - D) / 2, FR);
  R(la, 0.62, 0.16, xc - la / 2, 0.43, zc - 0.08, FR); R(0.16, 0.62, lb, xc - 0.08, 0.43, zc - lb / 2, FR);
  R(0.16, 0.5, D, xc - la + 0.08, 0.37, zc - D / 2, FR); R(D, 0.5, 0.16, xc - D / 2, 0.37, zc - lb + 0.08, FR);
  await step(); const seats = [], nA = 3, nB = 1;
  for (let i = 0; i < nA; i++) { const w = (la - 0.16 - D) / nA + (i === nA - 1 ? 0 : 0), x = xc - la + 0.16 + w * (i + 0.5); R(w - 0.02, 0.14, D - 0.2, x, 0.45, zc - D / 2 - 0.06, CU, 0.06); R(w - 0.04, 0.42, 0.16, x, 0.72, zc - 0.22, BK, 0.07); seats.push({ x, z: zc - D + 0.24, yaw: Math.PI, h: 0.5 }); }
  await step(); R(D - 0.18, 0.14, D - 0.18, xc - D / 2 - 0.06, 0.45, zc - D / 2 - 0.06, CU, 0.06); R(0.4, 0.4, 0.14, xc - 0.3, 0.72, zc - 0.22, BK, 0.07); R(0.14, 0.4, 0.4, xc - 0.22, 0.72, zc - 0.3, BK, 0.07);
  for (let i = 0; i < nB; i++) { const z = zc - D - (lb - D - 0.16) / 2; R(D - 0.2, 0.14, lb - D - 0.18, xc - D / 2 - 0.06, 0.45, z, CU, 0.06); R(0.16, 0.42, lb - D - 0.2, xc - 0.22, 0.72, z, BK, 0.07); seats.push({ x: xc - D + 0.24, z, yaw: -Math.PI / 2, h: 0.5 }); }
  for (const [x, z, c2, ry] of [[xc - 0.9, zc - 0.41, 0xc8102e, 0], [xc - 0.41, zc - 1.2, 0x2f6d73, Math.PI / 2]])      plumped(/* (each sat against its back, tipped back on to it: the long side's back is at +z, the short side's at +x) */ LZ(loose, 'soft', 'a cushion', 0.4, () => puffyCushion(k, x, y0 + 0.66, z, c2, 0.38, ry, 0.28)), c2 === 0xc8102e ? 'op-cushion-red' : 'op-cushion-teal', ry, 0.28);
  await step(); k.seats.push(...seats);
  k.blockers.push({ x0: xc - la, x1: xc, z0: zc - D, z1: zc, y1: y0 + 0.8 }, { x0: xc - D, x1: xc, z0: zc - lb, z1: zc - D, y1: y0 + 0.8 });
  const tx = xc - D - 0.62, tz = zc - D - 0.5, th = 0.42;
  if (!stand(k, 'op-decktable', tx, y0, tz, 0, { out: true })) { k.parts.push(part(rbox(0.8, 0.05, 0.7, 0.02), 0x5a5c60, [tx, y0 + th - 0.025, tz])); for (let i = 0; i < 7; i++) k.box(0.1, 0.006, 0.68, tx - 0.33 + i * 0.11, y0 + th + 0.002, tz, 0x6a6c70);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.05, th - 0.05, 0.05, tx + sx * 0.35, y0 + (th - 0.05) / 2, tz + sz * 0.3, 0x4a4c50); }
  k.blockers.push({ x0: tx - 0.4, x1: tx + 0.4, z0: tz - 0.35, z1: tz + 0.35, y1: y0 + th }); k.colliders.push({ min: new THREE.Vector3(tx - 0.4, y0, tz - 0.35), max: new THREE.Vector3(tx + 0.4, y0 + th, tz + 0.35) });
  k.spawns.push(new THREE.Vector3(tx + 0.15, y0 + th + 0.08, tz));
  return { tx, tz, th, seats };
}

// A PLUMP SCATTER CUSHION (upright, its faces toward ±z): soft rounded edges, both faces puffed out, a cream piping round
// its edge, a festive band across each face (a cream stripe with little green-and-red stars), a covered button in the middle
export function puffyCushion(k, x, y, z, col, w = 0.38, ry = 0, lean = 0) {      // (ry: which way its face turns, from +z; lean: tipped back against a sofa's back)
  const t = 0.13, P2 = (g, c, pos, rot = [0, 0, 0], scl = [1, 1, 1]) => { const pg = part(g, c, pos, rot, scl); if (lean) pg.rotateX(lean); if (ry) pg.rotateY(ry); pg.translate(x, y, z); k.parts.push(pg); };
  P2(rbox(w, w, t * 0.7, 0.045, 3), col, [0, 0, 0]);                                                                   // the body
  for (const s of [-1, 1]) P2(sph(1, 16, 10), col, [0, 0, s * 0.012], [0, 0, 0], [w * 0.47, w * 0.47, t * 0.42]);  // the puffed faces
  const pc = 0xf2ead6; for (const s of [-1, 1]) { P2(new THREE.CylinderGeometry(0.008, 0.008, w - 0.03, 6).rotateZ(Math.PI / 2), pc, [0, s * (w / 2 - 0.016), 0]); P2(new THREE.CylinderGeometry(0.008, 0.008, w - 0.03, 6), pc, [s * (w / 2 - 0.016), 0, 0]); }
  const bz = t * 0.55, rx = w * 0.47;                                                                                 // the band (a stripe over both puffed faces) and its stars, the buttons
  P2(sph(1, 18, 6), pc, [0, -0.06, 0], [0, 0, 0], [rx, 0.032, bz]);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const sx = -w * 0.27 + i * w * 0.18, sz = bz * Math.sqrt(Math.max(0, 1 - (sx / rx) ** 2));
      P2(new THREE.OctahedronGeometry(0.014, 0), i % 2 ? 0x2a7a3a : 0xc8102e, [sx, -0.06, s * (sz + 0.002)], [0, 0, 0], [1, 1, 0.4]); }
    P2(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 10).rotateX(Math.PI / 2), new THREE.Color(col).multiplyScalar(0.75).getHex(), [0, 0.03, s * (t * 0.42 + 0.01)]); }
}
// A FOLDED DECKCHAIR leant on a wall (its back toward -z): a beech frame (two long rails, the leg frame folded flat
// beside them, cross-bars), a striped canvas sling in col and cream; tilted back a little at the top
export function foldedDeckchair(k, x, z, col, tilt = 0.06, y0 = 0) {      // (y0: the floor it stands on)
  const WOOD = 0xc89a62, yc = 0.6 + y0, sn = Math.sin(tilt), B2 = (w, h, d, lx, y, dz, c) => k.box(w, h, d, x + lx, y, z + dz + (y - yc) * sn, c, { rot: [tilt, 0, 0] });
  for (const s of [-1, 1]) { B2(0.035, 1.12, 0.024, s * 0.27, yc, 0, WOOD); B2(0.03, 0.95, 0.022, s * 0.235, yc - 0.06, 0.03, WOOD); }   // the rails, the folded leg frame
  for (const y of [0.1 + y0, 1.12 + y0]) B2(0.56, 0.03, 0.024, 0, y, 0, WOOD); B2(0.5, 0.025, 0.02, 0, 0.2 + y0, 0.03, WOOD); B2(0.5, 0.025, 0.02, 0, 0.95 + y0, 0.03, WOOD);
  for (let i = 0; i < 7; i++) B2(0.5 / 7, 0.9, 0.008, -0.25 + (i + 0.5) * 0.5 / 7, yc + 0.03, -0.016, i % 2 ? 0xf2ead6 : col);       // the striped canvas
  for (const s of [-1, 1]) B2(0.02, 0.04, 0.03, s * 0.27, 0.55 + y0, 0.02, 0x8a8e92);                                         // the hinges
}
