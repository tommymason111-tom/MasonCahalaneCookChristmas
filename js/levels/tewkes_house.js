// NAN'S OLD HOUSE, THE BUILDING: the walls (white render over a red-brown brick plinth on the front, brick round the
// sides and back), every room's floor, wall finish and ceiling, the doors (white moulded two-panel doors with arched top
// panels, chrome levers), the windows (anthracite uPVC on the front, white round the back, cream vertical blinds
// inside), the radiators, the roofs (a front gable over the hall and bathroom, a lower gable over the living room set
// back, hips round the back, brown concrete tiles), the little open porch with its sunburst gable, the white uPVC
// conservatory (the dining room) with its hipped polycarbonate roof, and the white-clad garden room with the awning.
// All from the family's floor plan (tewkes_plan.js) and their photos.
import { has, stand, instead } from './stand.js';
import { size as sizeOf, build as buildThing } from '../things.js';
import * as THREE from 'three';
import { step } from '../pace.js';
import * as TX from './tewkes_tex.js';
import { surf, matFor } from '../surfaces.js';
import { hipRoof } from './tewkes_bung.js';
import { stick } from './tewkes_props.js';
import { tileTex } from './kit.js';
import { part } from '../geo.js';
import { SwingDoor } from './sandybay_garden.js';
import { houseDoor } from './tewkes_open.js';
import { upvc, sillBoard, lay3, radiator as panelRad } from './fittings.js';
import { ceiling, ready as finished } from '../finish.js';
import { start as startLooks, mouldings, slats, polycarb, skylight } from './tewkes_looks.js';

// a big heavy door: Sandy Bay's SwingDoor with its own (slower) speed, and a blocker that's there while it's shut and gone once it's open
export class HeavyDoor extends SwingDoor {
  constructor(scene, o) { super(scene, o); this.speed = o.speed ?? 7; this.blk = o.blocker || null; this.cx = o.hinge[0] + Math.cos(o.closed) * o.w / 2; this.cz = o.hinge[2] - Math.sin(o.closed) * o.w / 2; this.sync(); }
  update(dt) { this.live = true; if (!this.drag) { const d = this.target - this.angle; if (Math.abs(d) > 1e-4) { this.angle += d * Math.min(1, dt * this.speed); this.group.rotation.y = this.angle; } } this.sync();
    // (shut, it opens for anyone of the family walking up to it, like the room doors: the walking map goes through it, so nobody's left stood at the glass)
    if ((this.chk = (this.chk || 0) - dt) > 0) return; this.chk = 0.25;
    if (Math.abs(this.target - this.closed) > 0.05 || this.drag) return;
    const X = (typeof window !== 'undefined' && window.XM) || null; if (!X) return; const S = (X.room && X.room.scale) || 1, cx = this.cx * S, cz = this.cz * S;
    for (const c of X.cast || []) { const r = c.rag && c.rag.root; if (r && c.active !== false && !c.down && (r.x - cx) * (r.x - cx) + (r.z - cz) * (r.z - cz) < 1.0) { this.target = this.openA; return; } }
    const p = X.player && X.player.rig && X.player.rig.position; if (p && (p.x - cx) * (p.x - cx) + (p.z - cz) * (p.z - cz) < 0.3) this.target = this.openA; }      // (and for you, if you walk right into it)
  sync() { if (!this.blk) return; const open = Math.abs(this.angle - this.closed) > 0.7, b = this.blk; b.y1 = open ? 0.001 : 2.0; b.soft = open; b.hard = !open;
    // (people are kept out of every blocker, soft or not: open, it's moved right out of the way, and put back when it shuts)
    if (!this.live) return;      // (not while the house is still being built and scaled: from its first update on)
    if (open && !this.away) { this.away = [b.x0, b.x1, b.z0, b.z1]; b.x0 = b.x1 = b.z0 = b.z1 = -9999; }
    else if (!open && this.away) { [b.x0, b.x1, b.z0, b.z1] = this.away; this.away = null; } }
}
import { DECKH, CEIL, EAVE, WT, IT, W, LW, XU, XDK, XF, XKE, XHW, XB, XWC, XHE, E, ZPN, ZDN, ZN, ZDU, ZWC, ZS, ZB2, ZP, ZST, ZH, ZLF, ZF, D, WIN } from './tewkes_plan.js';

export const CREAM = 0xefe5cf, WHITE = 0xf6f5f0, ANTH = 0x3a3d42, CHROME = 0xd4d8dc, SKIRT = 0xf8f6f0;

export async function buildHouse(C) {
  startLooks(); const { k, Q, wall, skin, polyFloor, PI } = C, { trim, arch } = mouldings(C);
  const BRICK = C.mats.BRICK, REND = surf('render', 1.2, TX.renderTex, '#ecebe5'); await step();
  const doorMat = new THREE.MeshLambertMaterial({ map: TX.doorTex() }); await step();
  const blindMat = new THREE.MeshLambertMaterial({ map: TX.blindsTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
  const ceilMat = new THREE.MeshLambertMaterial({ color: 0xf8f7f2, emissive: 0x403e38, side: THREE.DoubleSide }); if (finished()) ceiling(ceilMat);
  await step();
  const glassMat = C.mats.glassMat, frostMat = C.mats.frostMat;
  const frontGlass = new THREE.MeshBasicMaterial({ map: TX.frontGlassTex(), color: 0xc8c8c8 });
  const DH = (o, h = 2.05) => [o.a0, o.a1, 0, o.y1 || h];
  const WH = (o) => [o.a0, o.a1, o.y0, o.y1];
  const OPS = [...Object.values(D).map(o => ({ ...o, y0: 0, y1: o.y1 || 2.05 })), ...Object.values(WIN)];
  await step();
  const holesAt = (axis, f) => OPS.filter(o => o.ax === axis && Math.abs(o.c - f) < 0.14).map(o => [o.a0, o.a1, o.y0, o.y1]);
  // a room's wall faces: [axis, face, a0, a1, dir] → paint/tiles from y0 to y1 (holes found from the plan's openings)
  const finish = (faces, look, { y0 = 0, y1 = CEIL, tile = 0.6, trimOpts = null, extraHoles = [] } = {}) => { for (const [axis, f, a0, a1, dir] of faces) { const holes = [...holesAt(axis, f), ...extraHoles]; skin(axis, f, a0, a1, y0, y1, holes, dir, look, tile); if (trimOpts) trim(axis, f, a0, a1, dir, holes, trimOpts); } };
  const out = { blindMat, doorMat, OPS };

  await step();
  // ======================================================== FLOORS
  const OAT = surf('carpet', 1.2, () => TX.carpetTex(), '#d1c6b3'), GREYC = surf('carpet', 1.2, () => TX.carpetTex('#a6a6a4', ['#969694', '#b4b4b2', '#9c9c9a', '#bcbcba']), '#a9a9a7'), OAKB = surf('laminate', 1.6, TX.laminateTex); await step();
  polyFloor([[[LW, ZS], [XKE, ZS], [XKE, ZP], [XB, ZP], [XB, ZH], [XHW, ZH], [XHW, ZLF], [LW, ZLF]], [[XKE, ZWC], [XWC, ZWC], [XWC, ZB2], [XB, ZB2], [XB, ZP], [XKE, ZP]]], OAT, 0.008, 1.2); await step();   // living room, inner hall
  polyFloor([[[XWC, ZN], [E, ZN], [E, ZB2], [XWC, ZB2]], [[W, ZS], [LW, ZS], [LW, ZST], [W, ZST]], ], OAT, 0.0081, 1.2);   // Nan's, the office
  polyFloor([[[XB, ZB2], [E, ZB2], [E, ZH], [XB, ZH]]], GREYC, 0.0082, 1.2); await step();                                                 // the spare room: grey
  polyFloor([[[XDK, ZN - WT / 2 - 0.01], [XKE, ZN - WT / 2 - 0.01], [XKE, ZS], [XDK, ZS]]], surf('slate', 1.2, TX.slateTex), 0.0083, 1.2);   // the kitchen's slate (the fridge/oven recess too, and out to the back doorstep)
  await step();
  polyFloor([[[D.front.a0 - 0.1, ZF], [D.front.a1 + 0.1, ZF], [D.front.a1 + 0.1, ZF + WT / 2 + 0.01], [D.front.a0 - 0.1, ZF + WT / 2 + 0.01]]], OAKB, 0.0084, 1.6); await step();   // the front doorstep
  polyFloor([[[W, ZDU], [XDK, ZDU], [XDK, ZS], [W, ZS]]], surf('check', 0.6, () => tileTex('#c8beb0', '#bcb2a4', '#8a8074', 64), '#beb5a7'), 0.0083, 0.6);   // the utility's tiles
  polyFloor([[[XHW, ZH], [XHE, ZH], [XHE, ZF], [XHW, ZF]]], OAKB, 0.0084, 1.6); await step(); polyFloor([[[W, ZDN], [XDK, ZDN], [XDK, ZDU], [W, ZDU]]], surf('carpet', 1.2, () => TX.carpetTex('#d2c4ac', ['#c2b49a', '#dcd0ba', '#c8ba9e', '#e2d8c4']), '#d3c6af'), 0.0084, 1.2);   // the dining room's beige carpet   // the hall, the conservatory
  polyFloor([[[XHE, ZH], [E, ZH], [E, ZF], [XHE, ZF]]], surf('travf', 0.9, TX.travFloorTex), 0.0085, 0.9); await step();                                      // the bathroom
  polyFloor([[[XKE, ZN], [XWC, ZN], [XWC, ZWC], [XKE, ZWC]]], surf('check', 0.6, () => tileTex('#d6d6d4', '#cacac8', '#9a9a98', 64), '#ccccca'), 0.0086, 0.6);   // the en-suite
  await step();
  polyFloor([[[W, ZPN], [XDK, ZPN], [XDK, ZDN], [W, ZDN]]], surf('check', 0.6, () => tileTex('#b8a690', '#ad9a84', '#7a6a58', 64), '#af9d87'), 0.0087, 0.9);     // the garden room

  // ======================================================== THE SHELL
  // render over a brick plinth (the front, and the street-facing returns), brick everywhere else
  const PL = 0.85;
  await step();
  const ext = (axis, c, a0, a1, front, holes) => { if (front) { wall(axis, c, a0, a1, 0, PL, holes, { tex: BRICK, t: WT, upTo: EAVE }); wall(axis, c, a0, a1, PL, EAVE, holes, { tex: REND, t: WT, tile: 1.2, block: false }); } else wall(axis, c, a0, a1, 0, EAVE, holes, { tex: BRICK, t: WT }); };
  ext('x', ZF, XHW - WT / 2, E + WT / 2, true, [DH(D.front, 2.1), WH(WIN.bath)]); await step();
  ext('x', ZLF, LW - WT / 2, XHW, true, [WH(WIN.liv)]);
  ext('z', XHW, ZLF + WT / 2, ZF - WT / 2, true, []);
  ext('x', ZST, W - WT / 2, LW + WT / 2, true, [WH(WIN.study)]);
  await step();
  ext('z', LW, ZST + WT / 2, ZLF - WT / 2, false, []);
  ext('z', W, ZDU - IT / 2, ZST - WT / 2, false, []);
  ext('x', ZN, XDK + 0.07, E + WT / 2, false, [DH(D.back, 2.06), WH(WIN.sink), WH(WIN.ens), WH(WIN.nan)]);
  ext('z', E, ZN + WT / 2, ZF - WT / 2, false, [WH(WIN.bed2)]);
  await step();
  // brick quoins up the front corners and pillars (they show through the render), the plinth's brick-on-edge course
  for (const [x, z] of [[XHW - WT / 2, ZF], [E + WT / 2, ZF], [LW - WT / 2, ZLF], [W - WT / 2, ZST]]) { for (let i = 0; i < 9; i++) { const y = PL + 0.04 + i * 0.19, w = i % 2 ? 0.34 : 0.24;
    k.texBox(w, 0.17, 0.016, x + (x > 0 ? -w / 2 : w / 2), y + 0.085, z + WT / 2 + 0.008, BRICK, { tile: 0.6 }); } await step(); }
  for (const [x0, x1, z] of [[XHW - WT / 2, D.front.a0 - 0.05, ZF], [D.front.a1 + 0.05, E + WT / 2, ZF], [LW - WT / 2, XHW, ZLF], [W - WT / 2, LW + WT / 2, ZST]]) k.box(x1 - x0, 0.05, 0.05, (x0 + x1) / 2, PL + 0.02, z + WT / 2 + 0.02, 0x7a3a2a); await step();
  // interior walls
  const iw = (axis, c, a0, a1, t = IT) => wall(axis, c, a0, a1, 0, CEIL, holesAt(axis, c), { t });
  await step();
  iw('z', XDK, ZN, ZS); iw('x', ZDU, W, XDK); iw('x', ZS, W, XKE); iw('z', LW, ZS, ZST);
  iw('z', XKE, ZN - WT / 2, ZS + IT / 2, 0.2); iw('x', ZWC, XKE, XWC); iw('z', XWC, ZN, ZWC); iw('z', XWC, ZWC, ZB2); iw('x', ZB2, XB, E); iw('x', ZP, XKE, XB);
  iw('z', XB, ZB2, ZH); iw('x', ZH, XHW, E); await step(); iw('z', XHW, ZH, ZLF); await step(); iw('z', XHE, ZH, ZF);
  // the living room's chimney breast (the wall-hung fire is on it)
  const BRX = LW + 0.36, BRZ0 = -4.45, BRZ1 = -2.5;
  await step();
  C.R(LW, BRZ0, BRX, BRZ1, CEIL, CEIL / 2, CREAM, { collide: true, block: true }); out.breast = { x: BRX, z0: BRZ0, z1: BRZ1 };
  // architraves round the inside doorways, the open doorways' linings
  for (const o of [D.liv, D.bath, D.bed2, D.study, D.kit, D.nan, D.ens, D.dk, D.box]) arch(o.ax, o.c, o.a0, o.a1, 2.05, o === D.ens || o === D.nan ? IT : IT, SKIRT);
  arch('x', ZF, D.front.a0, D.front.a1, 2.1, WT, WHITE); arch('x', ZN, D.back.a0, D.back.a1, 2.06, WT, WHITE); arch('x', ZDN, D.french.a0, D.french.a1, 2.08, IT, WHITE);

  await step();
  // ======================================================== WALL FINISHES, ROOM BY ROOM
  const TRIM = { cove: true };
  const iL = (c, t, d) => c + d * t / 2;           // the face of a wall of thickness t at c, on the side d
  // the living room (cream; the breast papered the same), the inner hall
  finish([['z', iL(LW, IT, 1), ZS, ZST, 1], ['z', iL(LW, WT, 1), ZST, BRZ0, 1], ['z', iL(LW, WT, 1), BRZ1, ZLF, 1], ['x', iL(ZS, IT, 1), LW, XKE, 1], ['x', iL(ZLF, WT, -1), LW, XHW, -1],
    ['z', iL(XHW, IT, -1), ZH, ZLF, -1], ['x', iL(ZH, IT, -1), XHW, XB, -1], ['z', iL(XB, IT, -1), ZP, ZH, -1], ['x', iL(ZP, IT, 1), XKE, XB, 1],
    ['z', BRX, BRZ0, BRZ1, 1], ['x', BRZ0, LW, BRX, -1], ['x', BRZ1, LW, BRX, 1]], CREAM, { trimOpts: TRIM });
  await step();
  finish([['z', iL(XKE, 0.2, 1), ZWC, ZS, 1], ['x', iL(ZWC, IT, 1), XKE, XWC, 1], ['x', iL(ZB2, IT, -1), XB, XWC, -1], ['z', iL(XB, IT, -1), ZB2, ZP, -1], ['x', iL(ZP, IT, -1), XKE, XB, -1]], CREAM, { trimOpts: TRIM });
  // the hall
  finish([['z', iL(XHW, IT, 1), ZH, ZLF, 1], ['z', iL(XHW, WT, 1), ZLF, ZF, 1], ['z', iL(XHE, IT, -1), ZH, ZF, -1], ['x', iL(ZH, IT, 1), XHW, XHE, 1], ['x', iL(ZF, WT, -1), XHW, XHE, -1]], CREAM, { trimOpts: TRIM });
  // (where the hall's side wall steps in by the front door: closed off, floor to ceiling, with its own bit of skirting)
  k.box(WT / 2, CEIL, WT / 2, XHW + WT / 4, CEIL / 2, ZLF + WT / 4, CREAM, { paint: true }); trim('x', ZLF, XHW + IT / 2, XHW + WT / 2, -1, [], TRIM);
  // the office (a warm beige), Nan's room (soft white), the spare room (cream)
  finish([['z', iL(W, WT, 1), ZS, ZST, 1], ['z', iL(LW, IT, -1), ZS, ZST, -1], ['x', iL(ZS, IT, 1), W, LW, 1], ['x', iL(ZST, WT, -1), W, LW, -1]], 0xe8dccb, { trimOpts: TRIM });
  await step();
  finish([['z', iL(XWC, IT, 1), ZN, ZB2, 1], ['z', iL(E, WT, -1), ZN, ZB2, -1], ['x', iL(ZN, WT, 1), XWC, E, 1], ['x', iL(ZB2, IT, -1), XWC, E, -1]], 0xf2eee6, { trimOpts: TRIM });
  finish([['z', iL(XB, IT, 1), ZB2, ZH, 1], ['z', iL(E, WT, -1), ZB2, ZH, -1], ['x', iL(ZB2, IT, 1), XB, E, 1], ['x', iL(ZH, IT, -1), XB, E, -1]], 0xefe6d0, { trimOpts: TRIM });
  // the utility: soft cream, white metro tiles between the worktops and the wall cupboards
  { const F = [['z', iL(W, WT, 1), ZDU, ZS, 1], ['z', iL(XDK, IT, -1), ZDU, ZS, -1], ['x', iL(ZDU, IT, 1), W, XDK, 1], ['x', iL(ZS, IT, -1), W, XDK, -1]];
    finish(F, 0xf0e8d8, { trimOpts: TRIM }); await step(); finish([F[0], F[1], F[3]].map(([a, f, a0, a1, d]) => [a, f + d * 0.002, a0, a1, d]), surf('metrok', 0.5, TX.metroTex), { y0: 0.92, y1: 1.45, tile: 0.5 }); }
  await step();
  // the kitchen: cream, white metro tiles to the ceiling round the sink and the back door, and between the worktops and the wall units
  { const MET = surf('metrok', 0.5, TX.metroTex);
    finish([['x', iL(ZN, WT, 1), XDK, XKE, 1]], MET, { tile: 0.5 });
    finish([['z', iL(XDK, IT, 1), ZN, ZDU, 1], ['z', iL(XKE, 0.2, -1), ZN, ZS, -1], ['x', iL(ZS, IT, -1), XF, XKE, -1]], 0xf2ead6, { trimOpts: TRIM });      // (the owner, 25 Dec: no wall at the end of the recess, it poked out over the way through to the dining room; the units have finished ends instead: tewkes_rooms.js)
    finish([['z', iL(XKE, 0.2, -1) - 0.002, ZN, -6.5, -1]], MET, { y0: 0.92, y1: 1.5, tile: 0.5 });
    finish([['z', iL(XDK, IT, 1), ZDU, ZS, 1], ['x', iL(ZS, IT, -1), XDK, XF, -1]], 0xf2ead6, {}); }
  await step();
  // the washer & dryer cupboard (painted), the bathroom (travertine-look tiles to the ceiling, a mosaic border), the en-suite (white gloss, grey mosaic)
  { const F = [['z', iL(XHE, IT, 1), ZH, ZF, 1], ['z', iL(E, WT, -1), ZH, ZF, -1], ['x', iL(ZH, IT, 1), XHE, E, 1], ['x', iL(ZF, WT, -1), XHE, E, -1]];
    finish(F, surf('trav', 0.9, TX.travTex), { tile: 0.9 }); await step(); finish(F.map(([a, f, a0, a1, d]) => [a, f + d * 0.002, a0, a1, d]), surf('mosaic', 0.25, () => TX.mosaicTex()), { y0: 1.02, y1: 1.07, tile: 0.25 }); trim; }
  { const F = [['z', iL(XKE, 0.2, 1), ZN, ZWC, 1], ['z', iL(XWC, IT, -1), ZN, ZWC, -1], ['x', iL(ZN, WT, 1), XKE, XWC, 1], ['x', iL(ZWC, IT, -1), XKE, XWC, -1]];
    finish(F, surf('gloss', 0.5, TX.glossTileTex), { tile: 0.5 }); await step(); finish(F.map(([a, f, a0, a1, d]) => [a, f + d * 0.002, a0, a1, d]), surf('mosaice', 0.25, () => TX.mosaicTex(['#8a8c90', '#c8cace', '#5a5c60', '#e0e2e6', '#a0a2a6'])), { y0: 1.22, y1: 1.27, tile: 0.25 }); }
  await step();
  // the conservatory's two solid walls (the box room's and the garden room's side), the garden room's lining (white cladding)
  finish([['x', iL(ZDU, IT, -1), W, XDK, -1], ], 0xe6d2ba, { y1: 2.28, trimOpts: { cove: false, ceil: 2.28 } });   // (beige-peach)

  // ======================================================== CEILINGS (smooth white), the loft hatch
  for (const [x0, z0, x1, z1] of [[XDK, ZN, XKE, ZS], [W, ZDU, XDK, ZS], [W, ZS, LW, ZST], [LW, ZS, XB, ZLF], [XKE, ZN, E, ZH], [XHW, ZH, E, ZF], [W, ZPN, XDK, ZDN]])
    { Q.add(ceilMat, x1 - x0, z1 - z0, (x0 + x1) / 2, CEIL, (z0 + z1) / 2, 0, PI / 2); k.colliders.push({ min: new THREE.Vector3(x0, CEIL, z0), max: new THREE.Vector3(x1, CEIL + 0.3, z1) }); }      // (solid: nobody's flung up through it into the loft)
  await step();
  if (!stand(k, 'tl-loft-hatch', 0.05, CEIL, -1.8)) { const lz = -1.8; k.box(0.7, 0.02, 0.6, 0.05, CEIL - 0.01, lz, WHITE); k.box(0.62, 0.012, 0.52, 0.05, CEIL - 0.025, lz, 0xfbfaf6); k.cyl(0.012, 0.012, 0.03, 0.3, CEIL - 0.04, lz, 0x9a9a9a, 6); }

  // ======================================================== THE DOORS
  // an open door leaf: hinge at (hx, hz), the leaf running out along (dx, dz), w wide: the moulded face on both sides, chrome levers
  const leaf = (hx, hz, dx, dz, w = 0.82, { h = 1.98, mat = doorMat, col = WHITE, lever = true } = {}) => {
    const ry = Math.atan2(-dz, dx), nx = -dz, nz = dx, mx = hx + dx * w / 2, mz = hz + dz * w / 2;
    k.box(w, h, 0.038, mx, h / 2 + 0.01, mz, col, { rot: [0, ry, 0] });
    if (mat) for (const s of [-1, 1]) Q.add(mat, w - 0.004, h - 0.004, mx + nx * s * 0.0195, h / 2 + 0.01, mz + nz * s * 0.0195, ry + (s > 0 ? 0 : PI));
    if (lever) for (const s of [-1, 1]) { const lx = hx + dx * (w - 0.07) + nx * s * 0.03, lz = hz + dz * (w - 0.07) + nz * s * 0.03; k.box(0.04, 0.16, 0.012, lx, 1.0, lz, CHROME, { rot: [0, ry, 0] });
      const ex = lx + nx * s * 0.03, ez = lz + nz * s * 0.03; k.box(0.12, 0.018, 0.02, ex - dx * 0.05, 1.04, ez - dz * 0.05, CHROME, { rot: [0, ry, 0] }); }
    const x0 = Math.min(hx, hx + dx * w) - 0.03, x1 = Math.max(hx, hx + dx * w) + 0.03, z0 = Math.min(hz, hz + dz * w) - 0.03, z1 = Math.max(hz, hz + dz * w) + 0.03;
    k.blockers.push({ x0, x1, z0, z1, y1: 2, hard: true }); return { x: mx, z: mz, nx, nz, ry };      // (a door stood open is as solid as the wall: you can't walk, or put your head, through it)
  };
  await step();
  out.leaf = leaf;
  leaf(D.front.a1 - 0.03, iL(ZF, WT, -1) - 0.02, 0, -1, 0.88, { mat: null, col: 0x62666c, lever: false });   // the grey composite front door (its glass panel added outside)
  // (the living room's door from the hall came off: it was in the way. Just the frame now)
  // the room doors open and shut now (they start open against the wall, as they always stood): tap one, or grab its lever in VR
  const DW = (o) => o.a1 - o.a0 - 0.08, hd = (name, hx, hz, open, shut, w) => { (out.doors = out.doors || []).push(houseDoor(C.scene, { name, hinge: [hx, 0.01, hz], open, shut, w })); return { x: hx + open[0] * w / 2, z: hz + open[1] * w / 2, nx: -open[1], nz: open[0], ry: Math.atan2(-open[1], open[0]) }; };
  await step();
  hd('the bathroom door', iL(XHE, IT, 1) + 0.02, D.bath.a0 + 0.04, [1, 0], [0, 1], DW(D.bath));
  out.bed2Door = hd('the spare room door', D.bed2.a0 + 0.04, iL(ZH, IT, -1) - 0.02, [0, -1], [1, 0], DW(D.bed2)); await step();
  hd("Grandad's office door", iL(LW, IT, -1) - 0.02, D.study.a0 + 0.04, [-1, 0], [0, 1], DW(D.study));
  hd('the en-suite door', iL(XWC, IT, -1) - 0.02, D.ens.a0 + 0.04, [-1, 0], [0, 1], DW(D.ens));
  hd('the box room door', D.box.a0 + 0.04, iL(ZDU, IT, 1) + 0.02, [0, 1], [1, 0], DW(D.box));
  await step();
  // the GLAZED SCREEN between the dining room and the garden room: white uPVC, full-height glass either side with cream vertical
  // blinds over each pane, and a pair of glazed doors in the middle, both open into the garden room
  { const z = ZDN, Y1 = 2.1, x0 = W + 0.07, x1 = XDK - 0.07, P = (a, b) => { const n = Math.max(1, Math.round((b - a) / 0.7)), w = (b - a) / n;
      for (let i = 0; i < n; i++) { const m = a + w * (i + 0.5); Q.add(glassMat, w - 0.06, Y1 - 0.14, m, (Y1 + 0.1) / 2, z, 0);  slats(k, 'x', z + 0.09, m - w / 2 + 0.04, m + w / 2 - 0.04, Y1 - 0.04 - (Y1 - 0.1) * 0.62, Y1 + 0.036); }
      { const F = upvc([a - 0.035 - (a + b) / 2, b + 0.035 - (a + b) / 2, -Y1 / 2, Y1 / 2], Array.from({ length: n }, (_, i) => [a + w * i + 0.035 - (a + b) / 2, a + w * (i + 1) - 0.035 - (a + b) / 2, 0.1 - Y1 / 2, Y1 / 2 - 0.045]), { T: 0.05, leaf: true }); lay3(k, F, WHITE, [(a + b) / 2, Y1 / 2, z]); lay3(k, F.seal, 0x1a1a1b, [(a + b) / 2, Y1 / 2, z]);  }
      k.box(b - a + 0.04, 0.05, 0.08, (a + b) / 2, Y1 + 0.06, z + 0.07, 0xf0ece0);
      k.blockers.push({ x0: a, x1: b, z0: z - 0.06, z1: z + 0.06, y1: 2.2, hard: true }); k.colliders.push({ min: new THREE.Vector3(a, 0, z - 0.05), max: new THREE.Vector3(b, Y1, z + 0.05) }); };
    P(x0, D.french.a0 - 0.04); P(D.french.a1 + 0.04, x1);
    for (const [a, b] of [[D.french.a0 - 0.08, D.french.a0 + 0.012], [D.french.a1 - 0.012, D.french.a1 + 0.08]]) C.late.push({ x0: a, x1: b, z0: z - 0.08, z1: z + 0.08, y1: 2.2, hard: true });      // (the doorway's jambs and architraves: the walking map's left as it was)
    k.box(x1 - x0, 0.12, 0.12, (x0 + x1) / 2, Y1 + 0.06, z, WHITE); k.box(x1 - x0, CEIL - Y1 - 0.12, 0.1, (x0 + x1) / 2, (CEIL + Y1 + 0.12) / 2, z, 0xf2f0ea);
    // the big white double doors: they really open (tap them, or grab a handle in VR), slowly, being big and heavy; shut, they block the way
    out.doors = out.doors || [];
    const w = (D.french.a1 - D.french.a0) / 2 - 0.02, LEAF = upvc([-w / 2, w / 2, -1.0, 1.0], [[-w / 2 + 0.08, w / 2 - 0.08, -0.9, 0.9]], { T: 0.03, leaf: true });
    for (const [hx, closed, name] of [[D.french.a0 + 0.01, 0, 'the garden room door (left)'], [D.french.a1 - 0.01, PI, 'the garden room door (right)']]) {
      const blk = { x0: Math.min(hx, hx + (closed ? -w : w)), x1: Math.max(hx, hx + (closed ? -w : w)), z0: z - 0.05, z1: z + 0.05, y1: 2.0, hard: true }; (out.doorBlocks = out.doorBlocks || []).push(blk);      // (added after the walking map's made: the family can go through when it's open)
      out.doors.push(new HeavyDoor(C.scene, { name, hinge: [hx, 0.02, z], w, h: 2.0, t: 0.06, closed, open: PI / 2, speed: 7, blocker: blk, handle: [w - 0.08, 1.05, 0.05], glass: { w: w - 0.16, h: 1.72, x: w / 2, y: 1.04 },
        build: (add) => { add(LEAF.geo.clone(), WHITE, [w / 2, 1.0, 0]); add(LEAF.seal.geo.clone(), 0x1a1a1b, [w / 2, 1.0, 0]);
          for (const sd of [-1, 1]) {      // (a pull handle each side: a round bar on two stand-offs, on its plate)
            add(new THREE.BoxGeometry(0.036, 0.26, 0.004), 0xb8bcc2, [w - 0.05, 1.05, sd * 0.032]); { const g = new THREE.CylinderGeometry(0.0095, 0.0095, 0.2, 10); add(g, CHROME, [w - 0.05, 1.05, sd * 0.062]); }
            for (const dy of [-0.1, 0.1]) { add(new THREE.SphereGeometry(0.0125, 10, 6), CHROME, [w - 0.05, 1.05 + dy, sd * 0.062]); const g = new THREE.CylinderGeometry(0.007, 0.010, 0.03, 8); g.rotateX(sd * PI / 2); add(g, CHROME, [w - 0.05, 1.05 + dy * 0.8, sd * 0.047]); }
            { const g = new THREE.CylinderGeometry(0.006, 0.006, 0.003, 10); g.rotateX(PI / 2); add(g, 0x202024, [w - 0.05, 0.895, sd * 0.0345]); } } } })); } }
  await step();
  // the back doorway: the black mesh fly screen across it (two halves that meet in the middle, no collider)
  {     // (the back door itself is off: just the black magnetic fly screen in the doorway, which you walk straight through)
    const mesh = new THREE.MeshBasicMaterial({ map: flyTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0x9a9a9a });
    const fw = (D.back.a1 - D.back.a0 - 0.08) / 2; for (const s of [0, 1]) Q.add(mesh, fw, 2.0, D.back.a0 + 0.04 + fw * (s + 0.5), 1.02, ZN - 0.06, 0);
    k.box(D.back.a1 - D.back.a0, 0.012, 0.012, (D.back.a0 + D.back.a1) / 2, 1.02, ZN - 0.06, 0x111111); }

  await step();
  // ======================================================== WINDOWS, BLINDS, RADIATORS
  // a window in its hole: the frame (white or anthracite), the glazing (top-opening lights), a tiled sill outside, a
  // white window board inside, cream vertical blinds on the room side (drawn to the side or down)
  const window_ = (o, { inside = 1, col = WHITE, frost = false, blinds = 0.65, front = false } = {}) => {
    const t = WT; C.glaze(o.ax, o.c, o.a0, o.a1, o.y0, o.y1, { frame: col, bars: Math.max(1, Math.round((o.a1 - o.a0) / 0.8)), sill: false, t, mat: frost ? frostMat : glassMat, inside });
    const w = o.a1 - o.a0, mid = (o.a0 + o.a1) / 2, B = (bw, bh, bd, a, y, off, cl) => o.ax === 'x' ? k.box(bw, bh, bd, a, y, o.c + off, cl) : k.box(bd, bh, bw, o.c + off, y, a, cl);
    B(w + 0.12, 0.05, 0.16, mid, o.y0 - 0.03, -inside * (t / 2 + 0.06), front ? 0xf4f2ec : 0x9a4a32);      // the outside sill (red tiles round the back)
    if (!front) for (let i = 0; i < Math.round(w / 0.16); i++) B(0.15, 0.012, 0.165, o.a0 + 0.08 + i * (w / Math.round(w / 0.16)), o.y0 - 0.001, -inside * (t / 2 + 0.06), 0x6a2a1a);
    { const bd = o === WIN.sink ? 0.1 : o === WIN.ens ? 0.06 : 0.2; const f0 = 0.033, d0 = t / 2 - 0.02 - f0, R = [0, o.ax === 'x' ? (inside > 0 ? 0 : PI) : (inside > 0 ? PI / 2 : -PI / 2), 0], at = (d, y) => o.ax === 'x' ? [mid, y, o.c + inside * d] : [o.c + inside * d, y, mid]; lay3(k, sillBoard(w + 0.1, bd), WHITE, at(t / 2 - 0.02, o.y0), R); if (d0 > 0.01) k.parts.push(part(new THREE.BoxGeometry(w, 0.006, d0 + 0.02), WHITE, at(f0 + (d0 + 0.02) / 2 - 0.001, o.y0 - 0.0025), R)); }      // the window board (a narrow one over the sink, behind the tap), and on under the frame: the bare brick showed between them
    if (blinds) { const bh = (o.y1 - o.y0 + 0.12) * blinds, off = inside * (t / 2 + 0.11), f0 = o.c + inside * t / 2, f1 = o.c + inside * (t / 2 + 0.14);
      C.late.push(o.ax === 'x' ? { x0: o.a0 - 0.08, x1: o.a1 + 0.08, z0: Math.min(f0, f1), z1: Math.max(f0, f1), y0: o.y1 + 0.06 - bh, y1: 2.4, hard: true, hung: true } : { x0: Math.min(f0, f1), x1: Math.max(f0, f1), z0: o.a0 - 0.08, z1: o.a1 + 0.08, y0: o.y1 + 0.06 - bh, y1: 2.4, hard: true, hung: true });      // (the blind: your eye stops at it, not in it; from the blind's foot up, so the sill under it is still in reach)
      const P = o.ax === 'x' ? [mid, o.y1 + 0.06 - bh / 2, o.c + off] : [o.c + off, o.y1 + 0.06 - bh / 2, mid]; slats(k, o.ax, o.c + off, o.a0 - 0.05, o.a1 + 0.05, P[1] - bh / 2, o.y1 + 0.056, { turn: 0.5 });
      B(w + 0.16, 0.05, 0.06, mid, o.y1 + 0.08, inside * (t / 2 + 0.11), 0xf0ece0); }
  };
  await step();
  out.window = window_;
  window_(WIN.liv, { inside: -1, col: ANTH, front: true, blinds: 0.35 }); await step(); window_(WIN.bath, { inside: -1, col: ANTH, front: true, blinds: 0.6 }); await step(); window_(WIN.study, { inside: -1, col: ANTH, front: true, blinds: 0.25 });
  window_(WIN.sink, { inside: 1, blinds: 0.45 }); window_(WIN.ens, { inside: 1, frost: true, blinds: 0 }); window_(WIN.nan, { inside: 1, blinds: 0.42 }); await step(); window_(WIN.bed2, { inside: -1, blinds: 0.95 });      // (Nan's blind half up: her photos on the sill show)
  // a single white panel radiator under a window (or on a wall): axis/f the wall face, dir into the room, a = the middle along it
  out.wallItems = [];
  await step();
  const radiator = (axis, f, dir, a, w = 1.0, h = 0.5, y0 = 0.15) => { out.wallItems.push({ name: 'radiator', ax: axis, f, dir, a0: a - w / 2, a1: a + w / 2, y0, y1: y0 + h });
    if (has('ft-valve-l')) { const ry = axis === 'x' ? (dir > 0 ? 0 : PI) : dir * PI / 2, q = axis === 'x' ? dir : -dir, at = (d) => axis === 'x' ? [a + q * d, 0, f] : [f, 0, a + q * d], G = panelRad(w, h), [px, , pz] = at(0); lay3(k, G, 0xf4f4f2, [px, y0, pz], [0, ry, 0]); lay3(k, G.dark, 0x242424, [px, y0, pz], [0, ry, 0]);
      for (const [id, s] of [['ft-valve-l', -1], ['ft-valve-r', 1]]) { const [x, , z] = at(s * w / 2); stand(k, id, x, y0 - 0.15, z, ry); } return; }
    const P = (o) => axis === 'x' ? [a, y0 + h / 2, f + dir * o] : [f + dir * o, y0 + h / 2, a];
    { const [x, y, z] = P(0.06); axis === 'x' ? k.box(w, h, 0.05, x, y, z, 0xf4f4f2) : k.box(0.05, h, w, x, y, z, 0xf4f4f2); }
    for (let i = 0; i < Math.round(w / 0.05); i++) { const s = -w / 2 + 0.025 + i * 0.05, [x, y, z] = P(0.088); axis === 'x' ? k.box(0.012, h - 0.04, 0.008, x + s, y, z, 0xe4e4e2) : k.box(0.008, h - 0.04, 0.012, x, y, z + s, 0xe4e4e2); }
    { const [x, y, z] = P(0.06); axis === 'x' ? k.box(w, 0.02, 0.06, x, y0 + h + 0.01, z, 0xe8e8e6) : k.box(0.06, 0.02, w, x, y0 + h + 0.01, z, 0xe8e8e6); }
    for (const s of [-1, 1]) { const [x, , z] = P(0.06), ax = axis === 'x' ? x + s * (w / 2 + 0.04) : x, az = axis === 'x' ? z : z + s * (w / 2 + 0.04); k.cyl(0.012, 0.012, y0, ax, y0 / 2, az, 0xe8e8e8, 6); k.cyl(0.02, 0.02, 0.06, ax, y0 + 0.02, az, s > 0 ? 0xf4f4f4 : CHROME, 8); } };
  await step();
  out.radiator = radiator;
  radiator('x', iL(ZLF, WT, -1), -1, (WIN.liv.a0 + WIN.liv.a1) / 2, 1.4, 0.5, 0.12);
  radiator('x', iL(ZDU, IT, 1), 1, -5.5, 0.8); await step();                                                  // the utility's (the worktops are under its window)
  radiator('x', iL(ZN, WT, 1), 1, (WIN.nan.a0 + WIN.nan.a1) / 2, 1.2);
  radiator('z', iL(E, WT, -1), -1, (WIN.bed2.a0 + WIN.bed2.a1) / 2, 1.4);
  await step();
  radiator('x', iL(ZST, WT, -1), -1, (WIN.study.a0 + WIN.study.a1) / 2, 1.0); await step();
  radiator('x', iL(ZH, IT, 1), 1, 3.2, 0.5, 0.6, 0.15); await step();                                        // the bathroom's (on the back wall, clear of the bath and the basin)
  radiator('x', iL(ZH, IT, 1), 1, -0.64, 0.5, 0.5, 0.15);                                       // the hall's (on the back wall, beside the spare room's door)

  await step();
  // ======================================================== THE ROOFS (brown concrete interlocking tiles, white fascias)
  const roofMat = C.mats.roofMat, BARGE = WHITE, P = 0.6;
  const gable = (x0, x1, z, y, top, out, wallX0, wallX1) => {                                   // a gable end over a wall at z: rendered triangle, white bargeboards
    const xm = (x0 + x1) / 2, tan = (top - y) / ((x1 - x0) / 2), yw0 = y + (wallX0 - x0) * tan, sh = new THREE.Shape([new THREE.Vector2(wallX0, yw0), new THREE.Vector2(wallX1, y + (x1 - wallX1) * tan), new THREE.Vector2(xm, top - 0.02)]);
    for (const s of [-1, 1]) { const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.2, p.getY(i) / 1.2); g.translate(0, 0, z + s * 0.12); if (s < 0) g.scale(1, 1, 1); Q.geo(out, g); }
    const len = Math.hypot((x1 - x0) / 2, top - y), ang = Math.atan2(top - y, (x1 - x0) / 2);
    for (const s of [-1, 1]) { k.box(len + 0.05, 0.2, 0.04, xm - s * (x1 - x0) / 4, (y + top) / 2 - 0.08, z + 0.3, BARGE, { rot: [0, 0, s * ang] }); k.box(len + 0.05, 0.03, 0.3, xm - s * (x1 - x0) / 4, (y + top) / 2 + 0.03, z + 0.16, 0x5a3a2a, { rot: [0, 0, s * ang] }); }
  };
  await step();
  const rendMat = matFor('render', 1.2, () => new THREE.MeshLambertMaterial({ map: (() => { const t = REND.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), side: THREE.DoubleSide }), { side: THREE.DoubleSide }, '#ecebe5');
  // (each roof's ridge and its gutter lines are noted for the little details: room.anchors)
  out.ridges = []; out.eaves = [];
  const HR = (o) => { const r = hipRoof(Q, k, roofMat, o); const { x0, x1, z0, z1, y } = o, alongX = o.axis ? o.axis === 'x' : x1 - x0 >= z1 - z0, hw = (alongX ? z1 - z0 : x1 - x0) / 2, E2 = (e) => ((o.ends || {})[e] || 'hip') === 'hip';
    if (alongX) out.ridges.push({ a: [E2('x0') ? x0 + hw : x0, r.top, (z0 + z1) / 2], b: [E2('x1') ? x1 - hw : x1, r.top, (z0 + z1) / 2] }); else out.ridges.push({ a: [(x0 + x1) / 2, r.top, E2('z0') ? z0 + hw : z0], b: [(x0 + x1) / 2, r.top, E2('z1') ? z1 - hw : z1] });
    const ed = o.edges || { x0: true, x1: true, z0: true, z1: true }, gy = y - 0.1;
    if (ed.z0) out.eaves.push({ a: [x0, gy, z0 - 0.07], b: [x1, gy, z0 - 0.07], out: [0, -1] }); if (ed.z1) out.eaves.push({ a: [x0, gy, z1 + 0.07], b: [x1, gy, z1 + 0.07], out: [0, 1] });
    if (ed.x0) out.eaves.push({ a: [x0 - 0.07, gy, z0], b: [x0 - 0.07, gy, z1], out: [-1, 0] }); if (ed.x1) out.eaves.push({ a: [x1 + 0.07, gy, z0], b: [x1 + 0.07, gy, z1], out: [1, 0] });
    return r; };
  await step();
  // the main roof over the bedrooms, en-suite, hall and bathroom: hipped at the back, a GABLE to the street
  const R1 = HR({ x0: XKE - 0.3, x1: E + 0.35, z0: ZN - 0.35, z1: ZF + 0.3, y: EAVE, p: P, ov: 0.35, axis: 'z', ends: { z1: 'open' }, edges: { x0: false, x1: true, z0: true, z1: false } }); await step();
  gable(XKE - 0.3, E + 0.35, ZF, EAVE, R1.top, rendMat, XHW - WT / 2, E + WT / 2);
  // the living room: a lower gable, set back
  const R2 = HR({ x0: LW - 0.35, x1: XKE + 0.05, z0: ZS - 0.2, z1: ZLF + 0.3, y: EAVE, p: P, ov: 0.35, axis: 'z', ends: { z1: 'open' }, edges: { x0: true, x1: false, z0: false, z1: false } });
  gable(LW - 0.35, XKE + 0.05, ZLF, EAVE, R2.top, rendMat, LW - WT / 2, XHW - 0.05);
  await step();
  // the back: the box room / washer / kitchen block, the kitchen's back, the office (all hipped)
  HR({ x0: W - 0.35, x1: XKE + 0.1, z0: ZDU - 0.1, z1: ZS + 0.35, y: EAVE, p: P, ov: 0.35, axis: 'x', edges: { x0: true, x1: false, z0: false, z1: false } });
  HR({ x0: XDK - 0.1, x1: XKE + 0.1, z0: ZN - 0.35, z1: ZDU + 0.4, y: EAVE, p: P, ov: 0.35, axis: 'x', ends: { x0: 'open' }, edges: { x0: false, x1: false, z0: true, z1: false } });
  HR({ x0: W - 0.35, x1: LW + 0.3, z0: ZS - 0.3, z1: ZST + 0.35, y: EAVE, p: P, ov: 0.35, axis: 'z', ends: { z0: 'open' }, edges: { x0: true, x1: false, z0: false, z1: true } });
  out.roofTop = R1.top; out.R1 = R1;
  await step();
  // soffits/eaves under the gables' overhang, the TV aerial, white downpipes
  { const cx = 1.6, cz = -6.5, top = R1.top; out.aerial = { x: cx, y: top + 1.3, z: cz }; if (!stand(k, 'out-aerial', cx, top - 0.2, cz, 0, { out: true })) { k.cyl(0.02, 0.02, 1.6, cx, top + 0.6, cz, 0x9a9a9a, 6); for (let i = 0; i < 7; i++) k.box(0.012, 0.012, 0.55 - i * 0.05, cx + 0.05 + i * 0.07, top + 1.3, cz, 0x9a9a9a); k.box(0.5, 0.015, 0.015, cx + 0.25, top + 1.3, cz, 0x9a9a9a); } }
  for (const [x, z] of [[E + 0.17, ZN + 0.25], [E + 0.17, ZF - 0.3], [XHW - 0.18, ZLF + 0.15], [W - 0.17, ZST - 0.3], [-0.5, ZN - 0.17]]) { if (!stand(k, 'out-downpipe', x, 0, z, z < ZN ? Math.PI : x > 0 ? Math.PI / 2 : -Math.PI / 2, { out: true })) { k.cyl(0.035, 0.035, EAVE - 0.15, x, (EAVE - 0.15) / 2, z, 0xf2f2f0, 8); k.box(0.12, 0.08, 0.12, x, 0.04, z, 0x6a6a6a); } k.blockers.push({ x0: x - 0.06, x1: x + 0.06, z0: z - 0.06, z1: z + 0.06, y1: EAVE - 0.15, hard: true }); }      // (a downpipe's a post: solid)

  // ======================================================== THE PORCH (open, a little pitched roof, a sunburst gable on white posts)
  { const px0 = -0.85, px1 = 0.85, pz1 = 1.15, py = 2.3, ptop = 2.95, xm = 0;
    const timber = has('out-porch') ? (f) => instead(k, 'out-porch', null, f) : (f) => f(); if (has('out-porch')) stand(k, 'out-porch', xm, 0, 0, 0, { out: true });      // (tools/things/more_out.py: the posts, the beams, the ceiling, the bargeboards and the sunburst)
    timber(() => { for (const x of [px0 + 0.05, px1 - 0.05]) { k.box(0.1, py, 0.1, x, py / 2, pz1 - 0.05, WHITE, { collide: true }); k.box(0.16, 0.1, 0.16, x, 0.05, pz1 - 0.05, 0xd8d8d4); k.blockers.push({ x0: x - 0.07, x1: x + 0.07, z0: pz1 - 0.12, z1: pz1 + 0.02, y1: 2.3, hard: true }); }
    k.box(px1 - px0, 0.14, 0.08, xm, py, pz1 - 0.05, WHITE); for (const x of [px0 + 0.05, px1 - 0.05]) k.box(0.08, 0.14, pz1, x, py, pz1 / 2, WHITE); });
    const half = (px1 - px0) / 2 + 0.12, ang = Math.atan2(ptop - py, half), sl = Math.hypot(half, ptop - py);
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(sl, pz1 + 0.15); g.rotateX(-PI / 2); g.rotateZ(-s * ang); g.translate(xm + s * half / 2, (py + ptop) / 2 + 0.06, pz1 / 2 + 0.05);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sl / 2.6, uv.getY(i) * (pz1 + 0.15) / 2.6); Q.geo(roofMat, g); timber(() => k.box(sl + 0.04, 0.16, 0.03, xm + s * half / 2, (py + ptop) / 2 - 0.02, pz1 + 0.13, WHITE, { rot: [0, 0, -s * ang] })); }
    k.box(0.12, 0.1, pz1 + 0.2, xm, ptop + 0.08, pz1 / 2, 0x6a3a2a);
    // the sunburst truss in the gable: a tie beam, a king post, rays fanning out from a half-moon at its foot
    timber(() => { const by = py + 0.1; k.box(px1 - px0 + 0.1, 0.06, 0.05, xm, by, pz1 + 0.08, WHITE); k.box(0.05, ptop - by, 0.05, xm, (by + ptop) / 2, pz1 + 0.08, WHITE);
    for (let i = 1; i < 8; i++) { const a = PI * i / 8, L = (ptop - by) / (Math.sin(a) + Math.abs(Math.cos(a)) * (ptop - py) / half) * 0.88; stick(k, new THREE.Vector3(xm, by, pz1 + 0.08), new THREE.Vector3(xm + Math.cos(a) * L, by + Math.sin(a) * L, pz1 + 0.08), 0.012, 0.012, WHITE, 4); }
    { const g = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16, 1, false, 0, PI); g.rotateX(PI / 2); g.rotateZ(PI / 2); k.parts.push(part(g, WHITE, [xm, by + 0.02, pz1 + 0.08])); }
    k.box(px1 - px0 - 0.1, 0.02, pz1 - 0.05, xm, py - 0.08, pz1 / 2, 0xf4f4f0); });                // the porch ceiling
    // the front step: a slight step up (15 cm) of red quarry tiles with a blue-brick edge, the coir doormat on it, a hardwood sill in the doorway
    { const SH = 0.15, sw = px1 - px0 + 0.2, sd = pz1 + 0.3; k.texBox(sw, SH, sd, xm, SH / 2, sd / 2, surf('check', 0.6, () => tileTex('#8e3c2c', '#823628', '#5a2a20', 64), '#853829'), { tile: 0.6, collide: true });
      for (const [w, d, x, z] of [[sw + 0.04, 0.06, xm, sd + 0.01], [0.06, sd, xm - sw / 2 - 0.01, sd / 2], [0.06, sd, xm + sw / 2 + 0.01, sd / 2]]) k.box(w, SH + 0.005, d, x, (SH + 0.005) / 2, z, 0x3a3a44);
      if (!stand(k, 'doormat', xm, SH, 0.42, 0, { out: true })) { k.box(0.8, 0.018, 0.48, xm, SH + 0.009, 0.42, 0x9a7a4a); k.box(0.72, 0.004, 0.4, xm, SH + 0.019, 0.42, 0xb08e5a); for (let i = 0; i < 2; i++) k.box(0.7 - i * 0.14, 0.004, 0.02, xm, SH + 0.021, 0.3 + i * 0.24, 0x5a3a20); }
      k.box(D.front.a1 - D.front.a0, SH, WT + 0.02, xm, SH / 2, ZF, 0x8a5a32, { collide: true }); k.box(D.front.a1 - D.front.a0, 0.012, 0.03, xm, SH + 0.006, ZF - WT / 2 - 0.005, 0xb8b8b4);
      out.frontStep = { x0: xm - sw / 2 - 0.04, x1: xm + sw / 2 + 0.04, z0: ZF - WT / 2 - 0.01, z1: sd + 0.04, h: SH }; }
    k.lamp(xm, py - 0.12, pz1 / 2, 0xffe6b8, 0.04); if (!stand(k, 'out-porchlamp', xm, py - 0.088, pz1 / 2, 0, { out: true })) k.cyl(0.07, 0.05, 0.1, xm, py - 0.12, pz1 / 2, 0xf8f8f4, 10); }
  await step();
  // the front door's glass panel (tall, frosted, from outside: the door stands open), the letterbox, the number plate left off
  { const hx = D.front.a1 - 0.03, hz = iL(ZF, WT, -1) - 0.02; Q.add(frostMat, 0.2, 1.3, hx + 0.021, 1.15, hz - 0.44, PI / 2); Q.add(frostMat, 0.2, 1.3, hx - 0.021, 1.15, hz - 0.44, -PI / 2);
    for (const s of [-1, 1]) { const x = hx + s * 0.0265; for (const e of [-1, 1]) { k.box(0.015, 1.356, 0.028, x, 1.15, hz - 0.44 + e * 0.114, 0x62666c); k.box(0.015, 0.028, 0.2, x, 1.15 + e * 0.664, hz - 0.44, 0x62666c); } }      // (the bead that holds its glass in, both sides)
    if (!stand(k, 'tl-front-set', hx, 0.8, hz - 0.44, PI / 2)) { k.box(0.05, 0.05, 0.3, hx, 0.8, hz - 0.44, CHROME); k.box(0.06, 0.3, 0.02, hx, 1.05, hz - 0.8, CHROME); } }      // (letterbox, lock and handle, the spyhole: both sides of the door)

  await step();
  // ======================================================== THE DINING ROOM: solid walls (white uPVC panelling outside, beige-peach in) with a strip of short HIGH windows on the left-hand side
  // just under the conservatory-style roof (three white panes a side), the hipped polycarbonate roof over it
  { const TOP = 2.3, WY0 = 1.74, WY1 = 2.22, x0 = W, x1 = XDK;
    const frame3 = (axis, c, a0, a1, y0, y1, cells) => { const x = axis === 'x', m = (a0 + a1) / 2, my = (y0 + y1) / 2, F = upvc([(a0 - a1) / 2 - 0.035, (a1 - a0) / 2 + 0.035, y0 - my, y1 - my], cells.map(([p, q, u, v]) => x ? [p - m, q - m, u - my, v - my] : [m - q, m - p, u - my, v - my]), { T: 0.05 }); for (const [g, col] of [[F, WHITE], [F.seal, 0x1a1a1b]]) lay3(k, g, col, x ? [m, my, c] : [c, my, m], [0, x ? 0 : PI / 2, 0]); };      // (the plastic frames round their glass)
    const side = (axis, c, a0, a1, dir) => { const len = a1 - a0, m = (a0 + a1) / 2, B = (w, h, d, a, y, cl, o = 0, opts) => axis === 'x' ? k.box(w, h, d, a, y, c + o, cl, opts) : k.box(d, h, w, c + o, y, a, cl, opts);
      B(len, WY0, 0.14, m, WY0 / 2, WHITE, 0, { collide: true }); B(len, TOP - WY1, 0.14, m, (TOP + WY1) / 2, WHITE);
      for (let i = 0; i < Math.round(len / 0.6); i++) B(0.008, WY0 - 0.2, 0.01, a0 + (i + 0.5) * len / Math.round(len / 0.6), WY0 / 2 + 0.05, 0xdcdcd8, -dir * 0.075);      // the panels' joints outside
      B(len - 0.02, WY0 - 0.008, 0.008, m, WY0 / 2, 0xe6d2ba, dir * 0.074, { paint: true }); B(len - 0.02, 0.13, 0.02, m, 0.07, SKIRT, dir * 0.08);                                   // inside: beige-peach, skirting
      B(len, 0.03, 0.2, m, WY0 + 0.015, WHITE, dir * 0.03);                                                                                                      // the window board
      for (let i = 0; i < 3; i++) { const a = a0 + len * (i + 0.5) / 3; Q.add(glassMat, len / 3 - 0.08, WY1 - WY0 - 0.06, axis === 'x' ? a : c, (WY0 + WY1) / 2, axis === 'x' ? c : a, axis === 'x' ? 0 : PI / 2); }
      k.colliders.push(axis === 'x' ? { min: new THREE.Vector3(a0, WY0, c - 0.04), max: new THREE.Vector3(a1, WY1, c + 0.04) } : { min: new THREE.Vector3(c - 0.04, WY0, a0), max: new THREE.Vector3(c + 0.04, WY1, a1) });      // (the glass stops thrown things)
      frame3(axis, c, a0, a1, WY0, WY1, Array.from({ length: 3 }, (_, i) => [a0 + len * i / 3 + 0.035, a0 + len * (i + 1) / 3 - 0.035, WY0 + 0.05, WY1 - 0.05]));
      const bi = c + dir * 0.135; k.blockers.push(axis === 'x' ? { x0: a0, x1: a1, z0: Math.min(c - dir * 0.08, bi), z1: Math.max(c - dir * 0.08, bi), y1: TOP, hard: true } : { x0: Math.min(c - dir * 0.08, bi), x1: Math.max(c - dir * 0.08, bi), z0: a0, z1: a1, y1: TOP, hard: true }); };      // (out to the window board's edge)
    // the garden side: the white uPVC conservatory glazing on its panelled dwarf wall, vertical blinds (as it always was); the left side: the high windows
    const sideGlass = (axis, c, a0, a1, dir) => { const DW = 0.62; { const len = a1 - a0, n = Math.max(2, Math.round(len / 0.72)), pw = len / n, B = (w, h, d, a, y, cl, o = 0) => axis === 'x' ? k.box(w, h, d, a, y, c + o, cl, { collide: true }) : k.box(d, h, w, c + o, y, a, cl, { collide: true });
      B(len, DW, 0.12, (a0 + a1) / 2, DW / 2, WHITE); for (let i = 0; i < n; i++) B(pw - 0.08, DW - 0.12, 0.01, a0 + pw * (i + 0.5), DW / 2, 0xe8e8e4, dir * 0.065);
      B(len + 0.06, 0.05, 0.2, (a0 + a1) / 2, DW + 0.025, WHITE); B(len, 0.12, 0.12, (a0 + a1) / 2, TOP - 0.06, WHITE);
      frame3(axis, c, a0, a1, DW + 0.05, TOP - 0.12, Array.from({ length: n }, (_, i) => i).flatMap(i => [[a0 + pw * i + 0.035, a0 + pw * (i + 1) - 0.035, DW + 0.10, TOP - 0.58], [a0 + pw * i + 0.035, a0 + pw * (i + 1) - 0.035, TOP - 0.52, TOP - 0.17]]));
      for (let i = 0; i < n; i++) { const a = a0 + pw * (i + 0.5); Q.add(glassMat, pw - 0.07, TOP - DW - 0.12, axis === 'x' ? a : c, (TOP + DW) / 2, axis === 'x' ? c : a, axis === 'x' ? 0 : PI / 2);
        slats(k, axis, c + dir * 0.115, a - pw / 2 + 0.02, a + pw / 2 - 0.02, TOP - 0.25 - (TOP - DW - 0.4), TOP - 0.252); }
      B(len, 0.045, 0.05, (a0 + a1) / 2, TOP - 0.23, WHITE, dir * 0.115);      // (the blinds' rail)
      k.colliders.push(axis === 'x' ? { min: new THREE.Vector3(a0, DW, c - 0.04), max: new THREE.Vector3(a1, TOP, c + 0.04) } : { min: new THREE.Vector3(c - 0.04, DW, a0), max: new THREE.Vector3(c + 0.04, TOP, a1) });      // (the glass stops thrown things)
      k.blockers.push(axis === 'x' ? { x0: a0, x1: a1, z0: c - 0.08, z1: c + 0.08, y1: TOP, hard: true } : { x0: c - 0.08, x1: c + 0.08, z0: a0, z1: a1, y1: TOP, hard: true }); }; };
    sideGlass('z', x1, ZDN + IT / 2, ZN + 0.02, -1); await step(); side('z', x0, ZDN + IT / 2, ZDU - IT / 2, 1); await step();
    for (const [x, z] of [[x0, ZDN], [x1, ZDN]]) k.box(0.14, TOP, 0.14, x, TOP / 2, z, WHITE, { collide: true, block: true });
    // the roof: hipped, polycarbonate panes between white glazing bars, a ridge with a finial at the garden end
    const polyMat = polycarb(1.2);
    k.colliders.push({ min: new THREE.Vector3(x0, TOP + 0.03, ZDN), max: new THREE.Vector3(x1, TOP + 0.33, ZDU) }); await step();      // (the roof stops anyone flung up at it)
    const CR = hipRoof(Q, k, polyMat, { x0: x0 - 0.12, x1: x1 + 0.12, z0: ZDN - 0.12, z1: ZDU, y: TOP + 0.02, p: 0.42, ov: 0.12, axis: 'z', ends: { z1: 'open' }, edges: { x0: true, x1: true, z0: false, z1: false }, skip: { x1: [ZDN - 0.12, ZN + 0.1] }, ridgeCol: WHITE, fascia: WHITE, tile: 1.2 });      // (the garden side's gutter stops at the house: not on through the kitchen)
    const xm = (x0 + x1) / 2; k.cyl(0.03, 0.05, 0.4, xm, CR.top + 0.2, ZDN - 0.12 + (x1 - x0 + 0.24) / 2, WHITE, 8); k.parts.push(part(new THREE.SphereGeometry(0.05, 8, 6), WHITE, [xm, CR.top + 0.42, ZDN - 0.12 + (x1 - x0 + 0.24) / 2]));
    for (let i = 1; i < 5; i++) { const z = ZDN + (ZDU - ZDN) * i / 5, h = CR.height(xm, z); await step(); for (const s of [-1, 1]) stick(k, new THREE.Vector3(xm + s * ((x1 - x0) / 2 + 0.1), TOP + 0.04, z), new THREE.Vector3(xm, h + 0.02, z), 0.02, 0.02, WHITE, 4); }
    // the end against the house (the utility wall): filled in up to the roof, so there's no gap to the sky over the end wall
    { const sh = new THREE.Shape(); sh.moveTo(x0 - 0.12, TOP); sh.lineTo(x1 + 0.12, TOP); sh.lineTo(xm, CR.top + 0.02); sh.closePath();
      for (const [dz, ry] of [[-0.06, PI], [0.0, 0]]) { const g = new THREE.ShapeGeometry(sh); if (ry) { g.rotateY(PI); g.translate(2 * xm, 0, 0); } k.parts.push(part(g, 0xe6d2ba, [0, 0, ZDU - IT / 2 + dz])); } }
    out.consTop = CR.top; }

  await step();
  // ======================================================== THE GARDEN ROOM (white vertical cladding, a flat roof, the awning off its deck side)
  { const H = 2.45, CLAD = surf('clad', 1, TX.cladTex);
    const GD0 = ZPN + 0.07, GD1 = ZPN + 1.87;      // (Grandad's big door: the deck end of the clad wall, from the fence)
    for (const [axis, c, a0, a1] of [['z', XDK, GD1, ZDN - IT / 2], ['x', ZPN, W - 0.1, XDK + 0.1], ['z', W, ZPN, ZDN]]) { const len = a1 - a0, m = (a0 + a1) / 2;
      axis === 'x' ? k.texBox(len, H, 0.14, m, H / 2, c, CLAD, { tile: 0.8, collide: true, block: true }) : k.texBox(0.14, H, len, c, H / 2, m, CLAD, { tile: 0.8, collide: true, block: true }); }
    k.texBox(0.14, 0.14, GD1 - GD0, XDK, H - 0.07, (GD0 + GD1) / 2, CLAD, { tile: 0.8 });      // (the clad header over Grandad's door: no strip of sky over it)
    k.box(XDK - W + 0.3, 0.12, ZDN - ZPN + 0.25, (W + XDK) / 2, H + 0.06, (ZPN + ZDN) / 2 - 0.05, 0x3a3a3c); k.box(XDK - W + 0.32, 0.16, 0.04, (W + XDK) / 2, H + 0.02, ZPN - 0.13, WHITE); k.box(0.04, 0.16, ZDN - ZPN + 0.25, XDK + 0.16, H + 0.02, (ZPN + ZDN) / 2, WHITE);
    k.box(XDK - W - 0.1, CEIL - H + 0.2, 0.12, (W + XDK) / 2, H - 0.06, ZDN, 0xf4f0e6);
    { const cx = (W + XDK) / 2, cz = (ZPN + ZDN) / 2; Q.add(skylight(), 1.2, 0.7, cx, CEIL - 0.004, cz, 0, PI / 2); for (const [w, d, dx, dz] of [[1.3, 0.05, 0, 0.375], [1.3, 0.05, 0, -0.375], [0.05, 0.8, 0.625, 0], [0.05, 0.8, -0.625, 0]]) k.box(w, 0.06, d, cx + dx, CEIL - 0.03, cz + dz, WHITE);
      k.box(1.3, 0.1, 0.8, cx, H + 0.16, cz, 0xe8eef2); await step(); k.light(cx, 1.9, cz, 0xe8f2ff, 1.6, 4.5); await step(); }                                              // the roof light
    // GRANDAD'S DOOR: the big white clad door at the deck end of the garden room (he built it). It swings out, slowly (it's heavy),
    // hinged on the fence side, right round flat against the fence; tap it, or grab it in VR. It starts shut
    { const w = GD1 - GD0, hh = H - 0.15 - DECKH, blk = { x0: XDK - 0.08, x1: XDK + 0.08, z0: GD0, z1: GD1, y1: 2.2, hard: true }; (out.doorBlocks = out.doorBlocks || []).push(blk);
      out.doors = out.doors || [];
      out.doors.push(new HeavyDoor(C.scene, { name: "Grandad's door", hinge: [XDK + 0.075, DECKH + 0.006, GD0], w, h: hh, t: 0.07, closed: -PI / 2, open: -0.04, speed: 1.6, blocker: blk, handle: [w - 0.12, 1.05, 0.06],
        build: (add) => { add(new THREE.BoxGeometry(w, hh, 0.07), 0xeceeee, [w / 2, hh / 2, 0]); for (let i = 1; i < Math.round(w / 0.12); i++) for (const sd of [-1, 1]) add(new THREE.BoxGeometry(0.006, hh - 0.02, 0.004), 0xc8ccce, [i * 0.12, hh / 2, sd * 0.036]);
          for (const y of [0.35, hh / 2, hh - 0.35]) for (const sd of [-1, 1]) add(new THREE.BoxGeometry(w - 0.06, 0.08, 0.012), 0xe2e6e6, [w / 2, y, sd * 0.04]);
          for (const sd of [-1, 1]) { add(new THREE.BoxGeometry(0.16, 0.035, 0.03), 0x2a2a2a, [w - 0.12, 1.05, sd * 0.05]); add(new THREE.BoxGeometry(0.03, 0.08, 0.03), 0x2a2a2a, [w - 0.06, 1.05, sd * 0.045]); }
          for (const y of [0.4, hh - 0.4]) add(new THREE.BoxGeometry(0.3, 0.04, 0.08), 0x2a2a2a, [0.15, y, 0]); } }));
      { const g = out.doors[out.doors.length - 1].group, m = buildThing('out-gate'); if (m) { const o = g.children[0]; g.remove(o); o.geometry.dispose(); m.scale.set(1 / 1.1, 1, 1 / 1.1); m.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.add(m); } } await step();      // (exactly his door, better made: tools/things/more_out.py)
      C.k.box(0.16, DECKH, w, XDK, DECKH / 2, (GD0 + GD1) / 2, 0xd8dcdc); C.k.box(0.16, 0.15, w + 0.14, XDK, H - 0.075, (GD0 + GD1) / 2, 0xeceeee);   // the sill (the deck's height) and the head over it
      { const gd = out.doors[out.doors.length - 1]; gd.target = gd.angle = gd.openA; gd.group.rotation.y = gd.angle; gd.sync(); }      // (it starts open, back against the fence)
      out.bigDoor = { hinge: [XDK + 0.075, GD0], w }; }
    out.gardenRoom = { x0: W, x1: XDK, z0: ZPN, z1: ZDN, H }; }
  return out;
}

// the black magnetic fly screen: a fine mesh with darker seams
function flyTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  g.clearRect(0, 0, 64, 128); g.strokeStyle = 'rgba(20,20,20,0.55)'; g.lineWidth = 1; for (let x = 0; x < 64; x += 3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 0; y < 128; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
  g.fillStyle = 'rgba(10,10,10,0.95)'; g.fillRect(0, 0, 4, 128); g.fillRect(60, 0, 4, 128); for (let y = 10; y < 128; y += 20) g.fillRect(58, y, 6, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
