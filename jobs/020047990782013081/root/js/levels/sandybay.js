// NAN'S NEW HOUSE (SANDY BAY): Joan's park home on Sandy Bay, "a luxury residential resort" (gated, over-50s) on
// Thorney Bay Road, Canvey Island. Christmas Day afternoon. Looking down (x along her street, +z toward the road):
//
// Laid out like the aerial photo of her plot (Wave Road in front, Pebble Road behind the green verge), and Nan's house
// itself EXACTLY to the family's own floor plan, 1.3x bigger so it's easy to walk round but every room is properly
// furnished (drawn looking down, the road at the bottom: drawing px -> metres x = (px - 1089) * 0.01284 * 1.3 + 0.51,
// z = (py - 702.5) * 0.01284 * 1.3 - 1.1, so the drawing's right is +x and its bottom is +z).
//   x -27          the way in: barrier, the turquoise SANDY BAY sign, the Sales Office (across)
//   x -27 .. -15   Nan's left-hand neighbour (a Sonata), and the home behind it that fronts Pebble Road
//   x -14.0..-9.4  NAN'S DRIVE down the left of her plot, side hedge to home (pale block paving, a dropped kerb),
//                  from the road right back to the back hedge beside the sheds; her silver Nissan Micra parked on it
//   z 7.5 .. 13    Wave Road (tarmac, low pale kerbs, slim anthracite lamp posts), Seafarer Drive off it to the north
//   z -5.1..2.9    NAN'S HOME (x -9.4 .. 10.4), floor up on its chassis (0.65 m). West to east: the mirrored wardrobes |
//                  the RED BEDROOM (back, with its en-suite + walk-in shower) and the YELLOW BEDROOM (front) | the
//                  hall (both bedroom doors straight ahead, the bathroom on the left), the front-door corridor | the
//                  KITCHEN-DINER, the hub (L of units, the island and its four stools, the table for six running front
//                  to back: nine places with the stools) | the LIVING ROOM (two sofas, the media wall: the fire under
//                  the TV, the French doors on to the deck). (No airing cupboard: that space is the kitchen's, the fridge
//                  recessed into it.)
//   z 2.9 .. 5.4   the L-shaped DECKING along the front and down the living room's end (clear glass balustrade);
//                  the decking stairs off its LEFT end (from the drive: a path along the front of the bedrooms, then up
//                  on to the deck and along to the FRONT DOOR), stairs off the back of the end strip
//   z -5.1..-13.1  her back garden: grass, two garden SHEDS in the back left-hand corner facing in toward the lawn,
//                  their backs to the back hedge; the back door's steps, the washing line; side hedges
//   z -13.1..-13.8 the long back hedge, right along the backs of the sheds (a little gate at the side path). No home
//                  behind her: just the hedge, then
//   z -13.8..-20.6 THE GREEN, the long grass verge along Pebble Road
//   x 17.5 .. 23.8 Nan's right-hand neighbour (a Sonata, end-on to the road); the green carries on behind it
//   x 27 .. 46     the clubhouse (mock-Tudor gable) and its heated pool behind brick piers and railings
//   x 48           the white sea wall, a gate through to the promenade, the revetment, the beach, the estuary
//   z -20.6..-26.2 Pebble Road; across it, a row of homes facing it
import { has, stand, instead, park, heap, matrixOf } from './stand.js';
import { mould } from './frame.js';
import { along, dressSigns } from './hang.js';
import { CARS as FAMCARS } from '../xmas/drive.js';
import { size as sizeOf, parts as thingParts } from '../things.js';
import * as THREE from 'three';
import { step } from '../pace.js';
import { Kit } from './kit.js';
import { GlowBatch } from './glow.js';
import { NavGrid } from '../nav.js';
import { part, sph, cyl, merge, vcLambert, windy, shift } from '../geo.js';
import { start as startLooks, skirting, cove, bead } from './sandybay_looks.js';
import { ceiling, ready as finished } from '../finish.js';
import { windowFrame, shelfRun, BOARD, SILL } from './joinery.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { photoSlot, dogPhotoTex, grandadPhotoTex } from '../portraits.js';
import { canvasTex } from '../textures.js';
import { matFor } from '../surfaces.js';
import { windMesh } from '../wind.js';
import { updateOutdoor, pottedPlant, leafBush, hedgeShell, LEAFY_HI } from './outdoor.js';
import { rng, bulb, buildBulbs, lightString, MULTI, WARM, wreath, xmasTree, presents, reindeer, hangryTex, calendarTex, flameTex, blanketTex } from './sandybay_props.js';
import * as TX from './sandybay_tex.js';
import { FL, EAVE, PITCH, C, Bag, roofGeo, roofTrim, porchRoof } from './sandybay_estate.js';
const MODELS_L = (h) => MODELS[h.model].L;
import { nissan } from './nissan.js';
import { L, car, metreUV2 } from './sandybay_resort.js';
import { openPark } from './park.js';
import { cloudsOn } from './park_mat.js';
import * as F from './sandybay_furn.js';
import * as RM from './sandybay_rooms.js';
import * as KR2 from './sandybay_rooms2.js';
import * as CARS from './sandybay_cars.js';
import * as GD from './sandybay_garden.js';
import * as OUT from './outsun.js';
import * as MIR from './sandybay_mirrors.js';
import { bag, chromeCyl, inside, rbox } from './sandybay_rooms.js';

const _skyV = new THREE.Vector3();
const FAM = (n) => './assets/family/' + n + '.glb';

// ---- Nan's home, to the family's floor plan, 1.3x the drawing's own scale (every room, the hall and every doorway is
// easy to walk through, and the rooms are still properly full: about 19.8 m by 7.9 m), moved 0.51 m along and 1.1 m
// back on her plot. PX / PZ turn the drawing's metres (x = (px - 1089) * 0.01284, z = (py - 702.5) * 0.01284) into the
// bigger home's: each value's comment is the drawing's pixel it comes from. The furniture is real-world size and sized
// to its room: the fitted bath and the walk-in shower wall to wall, the wardrobes across each bedroom, the kitchen's
// units the length of their walls.
const S = 1.3, XO = 0.51, ZO = -1.1;
const PX = (x) => x * S + XO, PZ = (z) => z * S + ZO;
const HX0 = PX(-7.625), HX1 = PX(7.625) - 1.3, HZ0 = PZ(-3.05), HZ1 = PZ(3.05), ZC = ZO, WT = 0.14, IH = 2.3, VAULT = 3.5;   // (px 495..1683, py 465..940) IH: walls inside (at the eaves); VAULT: the ridge inside
const XWF = HX0 + 0.575;                // the mirrored wardrobes' fronts (px 540; real-size wardrobes)
const XW = PX(-3.71);                   // the bedrooms | the en-suite, hall and bathroom (px 800)
const ZM = PZ(0);                       // the red bedroom (back) | the yellow bedroom (front) (py 703)
const XS = PX(-2.36), ZE = PZ(-1.355);  // the shower's west wall (px 905); the en-suite | hall wall (py 597): the shower is x XS..XC0, z ZE..ZM
const XC0 = PX(-1.015), XC1 = PX(-0.37);  // the en-suite's east wall (px 1010) is the kitchen's west wall now (there's no airing cupboard: its space,
                                          // px 1010..1060, is the kitchen's, the fridge recessed into it); XC1 (px 1060) is where the vault starts
const ZBA = PZ(0) + 1.25, XBA = PX(-0.95);      // (the hall a normal park-home width: 1.15 m clear; the bathroom has the rest)
// // the bathroom (py 790, px 1015): x XW..XBA, z ZBA..front; the hall runs along z ZM..ZBA
const XK = PX(0.4), ZK = PZ(1.38);      // the short wall between the front-door corridor and the kitchen's front corner (px 1120, from py 810)
const P1 = PX(3.2) - 0.6;               // kitchen | living room (px 1338; 0.6 m narrower than the drawing: the tall unit's on the left-hand run, the back door in the corner)
const span = (c, w) => ({ a: c - w / 2, b: c + w / 2 });
const DOOR = 1.2;                       // every inner doorway 1.2 m wide (the back door 1.1)
const FD = { x0: span(PX(-0.34), DOOR).a, x1: span(PX(-0.34), DOOR).b };     // THE FRONT DOOR, in the front wall into the corridor (px 1035..1085)
const BKD = { x0: XC0 + 0.69, x1: XC0 + 0.69 + 1.1 };                        // the back door, in the back left-hand corner of the kitchen, right beside the end of the left-hand run (its tall unit)
const FRD = { z0: PZ(1.15), z1: PZ(2.4) };
const TVW = { z0: PZ(-0.16) - 2.2, z1: PZ(-0.16) - 0.95 };                    // a floor-to-ceiling window to the left of the TV (on the TV wall)                                    // the living room's French doors on to the deck (py 795..890)
const doorZ = (c, w = DOOR) => ({ z0: c - w / 2, z1: c + w / 2 });
const D = { red: doorZ(PZ(-0.55) - 0.11, 1.05), yel: doorZ(PZ(0) + 1.25 - 0.55, 0.9), ens: doorZ(PZ(-2.375)), bath: { x0: span(PX(-2.475), DOOR).a, x1: span(PX(-2.475), DOOR).b }, kl: doorZ(0.4, 1.6) };   // the inner doorways (kitchen | living room: 1.6 m double glazed doors, toward the garden end of the wall, clear of the units)
// THE AIRING CUPBOARD: a door in the hall wall opposite the red bedroom's, a shallow cupboard behind it (XS..XA), taken off
// the walk-in shower's end
const AC = doorZ(PZ(-0.55) - 0.11, 0.75), XA = XS + 0.62;
const DECK = { x0: PX(-4.03), x1: HX1 + 2.6, z1: PZ(4.98), zb: PZ(-3.63), endX: HX1 };     // the L of decking: along the front (px 775..1855, py 940..1090) and down the living room's end (from py 420; 2.6 m wide)
const DSTEP = { x0: DECK.x0 - 0.9, x1: DECK.x0, z0: (HZ1 + DECK.z1) / 2 - 0.8, z1: (HZ1 + DECK.z1) / 2 + 0.8 };   // THE DECKING STAIRS: off the deck's LEFT end (toward the drive), down toward -x
const FRONTZ = DECK.z1 + 0.9;           // the front lawn's line of decorations (reindeer, Santa's sign) in front of the deck
const DPATH = { z0: DSTEP.z0 + 0.15, z1: DSTEP.z1 - 0.15 };                    // the path from the drive along the bedrooms' front to the decking stairs
const BDSTEP = { x0: (HX1 + DECK.x1) / 2 - 0.8, x1: (HX1 + DECK.x1) / 2 + 0.8, z0: DECK.zb - 0.9, z1: DECK.zb };     // the deck's back stairs, down to the back garden
const BSTEP = { x0: (BKD.x0 + BKD.x1) / 2 - 0.85, x1: (BKD.x0 + BKD.x1) / 2 + 0.85, z0: HZ0 - 1.5, z1: HZ0, land: 0.6 };   // the back door's steps: 1.7 m wide, a 0.6 m landing at the door, then three 0.3 m treads (0.16 m risers)
// THE BACK of her plot: the long back hedge runs right along the backs of the sheds (the drawing's "garage" boxes), so
// the garden ends there. The sheds sit 1.25 m further back than the drawing has them, so the clear lawn between the back
// of the home and the hedge is a full 7 m deep for Fling the Family (the back door's steps stay off it).
const SHED = { x0: -9.7, x1: -7.45, z0: L.HEDGE.z1 + 0.12, zm: L.HEDGE.z1 + 0.12 + 1.85, z1: L.HEDGE.z1 + 0.12 + 3.7 };   // the two garden sheds (px 493..648, py 57..318), doors east on to the lawn, backs to the hedge
const LAWN = { x0: -6.15, x1: 10.15, z0: L.HEDGE.z1 + 0.1, z1: HZ0 - 2.65 };    // the back garden's clear lawn (Fling the Family is played on it): 16.3 m by 7.0 m
const PLOT = { x0: -14.4, x1: DECK.x1 + 2.0, gate0: DECK.x1 + 0.1, gate1: DECK.x1 + 1.25 };         // Nan's plot's sides (hedges), the back gate in the hedge
// NAN'S DRIVE (the line at px 87, py 145..1180): the whole strip from her side hedge to the side of her home, from Wave
// Road (a dropped kerb) all the way back past the sheds to the back hedge. x1 is the home's skirting; behind the home it
// stops at the sheds' bases (xb). L.DROP (the dropped kerb, in sandybay_resort.js) is the same width.
const DRIVE = { x0: PLOT.x0 + 0.4, x1: HX0 - 0.015, xb: SHED.x0 - 0.1, z0: L.HEDGE.z1 };
const GREEN = { x0: -13.4, x1: 24.6, z0: -20.4, z1: L.HEDGE.z0 - 0.7 };   // THE GREEN: the verge behind the back hedge
const HZH = (HZ1 - HZ0) / 2 - 0.1;                                         // the vault's half-span inside (from the ridge over ZC)
// THE KITCHEN's runs (the owner's sketch over the screenshot): down the left-hand (hall-side) wall from the back, the tall
// larder in the corner beside the back door, base units + worktop + wall cupboards, then the American fridge; opposite
// the fridge on the living-room wall the floor-to-ceiling oven + microwave tower, units either side of it (the hob and
// hood behind it); the L of worktops along the back wall with the sink under the window
const KL = XC0 + 0.05, KR = P1 - 0.06;                                     // the kitchen's inside faces, left (hall side) and right (living-room side)
const LAR = { z0: HZ0 + WT, z1: HZ0 + WT + 0.6 };                          // the tall larder, in the back left-hand corner
const FRZ0 = PZ(0) - 0.08 - 0.9;                                           // the fridge (0.9 wide), at the front end of the left-hand wall (where the hall opens in)
const TOWZ = { z0: FRZ0 + 0.15, z1: FRZ0 + 0.75 };                          // the oven tower, straight across from the fridge
// (the oven tower is the LAST unit down the living-room wall: nothing after it, the HANGRY-O-METER on the bare wall past it)
const ceilAt = (z) => IH + (VAULT - IH) * (1 - Math.min(1, Math.abs(z - ZC) / HZH));   // the vaulted ceiling's height inside at z
const PAINT = { lounge: 0xd8d6d2, kitchen: 0xbdb8b0, hall: 0xc9c2b7, red: 0xeee2dc, redF: 0x8e1b26, yel: 0xf6f0dc, yelF: 0xf1e3b4, bath: 0xe9e4da };

export async function buildSandyBay(scene, sel = {}) {
  // FLING THE FAMILY: the garden goes on past the side hedge, behind the right-hand neighbour's home, to about 30 m (the
  // hedge stops short of the lane, no washing line). Feed Nan and Free Roam keep the garden as it is
  const FLING = (sel.mode || (typeof location !== 'undefined' ? new URLSearchParams(location.search).get('mode') : '')) === 'fling'; await step();
  const LANE = { x0: LAWN.x0 + 0.3, x1: 24.2, z: (LAWN.z0 + LAWN.z1) / 2 }, XLAWN = { ...LAWN, x1: 25.0 }, SIDECUT = LAWN.z1 + 0.4;
  let deckSofa = null, drinksSpot = null; const doors = [], fixedSpawns = [];
  const BD = L.BOUNDS;
  const k = new Kit(scene, { ...BD, y1: 8 }); k.paints = new Set(Object.values(PAINT)); startLooks({ x0: HX0 - 0.6, x1: DECK.x1 + 0.4, z0: DECK.zb - 0.4, z1: DECK.z1 + 0.4, y1: 5.2 });      // (js/finish.js: the home and its decking)
  // ANCHORS for the little details (js/xmas/details*.js): points made while building go in k.anchorPts too, so lift()
  // raises them with everything else on to the home's floor
  const AN = { windows: [], radiators: k.radA = [], lamps: k.lampA = [], deck: { hang: [], rails: [] }, neighbourSpots: [] }, aP = (o) => { (k.anchorPts = k.anchorPts || []).push(o); return o; };
  const rnd = rng(2512);
  const W = k.bag = new Bag();
  // LOOSE THINGS you can pick up (room.loose): whatever fn builds is kept out of the static merge and made its own mesh,
  // centred on itself (its labels and textured bits ride along as children); one shared material for the lot
  const looseList = [], loosePend = [], BULBMAT = new THREE.MeshBasicMaterial({ vertexColors: true });
  // capture whatever fn builds (vertex-coloured parts, textured bag pieces, labels / meshes added to the scene) and make
  // it one group at `at` (or its own middle): a mesh for the coloured parts, one child per texture (its material set once
  // the level's materials exist), the labels as children
  function capture(fn, at = null, { drop = false, whole = null } = {}) {      // (drop: something that moves keeps no colliders or blockers of its own. whole: the remade thing that is it, so its size is that one's)
    const gq0 = glassPos.length, c0 = k.colliders.length, bl0 = k.blockers.length, p0 = k.parts.length, ch0 = scene.children.length, w0 = new Map([...W.lists].map(([key, l]) => [key, l.length])), b0 = (k._bulbs || []).length, h0 = k.halos ? k.halos.list.length : 0, st0 = (k.stood || []).length;
    fn(); const WH = whole ? (k.stood || []).slice(st0).filter(s => whole.includes(s.id)) : [];
    const vc = k.parts.splice(p0), kids = scene.children.slice(ch0), tex = [];
    if (drop) { k.colliders.splice(c0); k.blockers.splice(bl0); }
    // (its glass too, a pane of its own that moves with it: a glazed door's)
    { const gl = glassPos.splice(gq0); if (gl.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, GLASSMAT); m.renderOrder = 2; scene.add(m); kids.push(m); } }
    const capTag = globalThis.__SB_AUDIT ? (gs) => { for (const g of gs) g.userData.capOf = true; } : null; if (capTag) capTag(vc);
    // (fairy-light bulbs and their halos go with it too: its own little glowing balls and halos, not the level's)
    const bl = (k._bulbs || []).splice(b0), hl = k.halos ? k.halos.list.splice(h0) : [];
    if (bl.length) { const g = merge(bl.map(([x, y, z, r, col]) => part(new THREE.OctahedronGeometry(r, 0), col, [x, y, z]))), m = new THREE.Mesh(g, BULBMAT); scene.add(m); kids.push(m); }
    if (hl.length) { const gb = new GlowBatch(false, 0.55, 2.4); gb.list = hl.map(h => h.slice()); const c = new THREE.Vector3(); for (const h of gb.list) c.add(new THREE.Vector3(h[0], h[1], h[2])); c.divideScalar(gb.list.length);
      for (const h of gb.list) { h[0] -= c.x; h[1] -= c.y; h[2] -= c.z; } const m = gb.build(scene); m.position.copy(c); m.frustumCulled = false; m.raycast = () => {}; kids.push(m); }
    for (const [key, l] of W.lists) { const n0 = w0.get(key) || 0; if (l.length > n0) { const sp = l.splice(n0); if (capTag) capTag(sp); tex.push([key, sp]); } }
    if (!vc.length && !tex.length && !kids.length && !WH.length) return null;
    const geo = vc.length ? merge(vc) : new THREE.BufferGeometry(), tgeos = tex.map(([key, l]) => [key, mergeGeometries(l, false)]);
    const box = new THREE.Box3(); for (const g of [geo, ...tgeos.map(t => t[1])]) { if (!g.attributes.position) continue; g.computeBoundingBox(); box.union(g.boundingBox); }
    for (const c of kids) box.expandByPoint(c.position); for (const s of WH) for (const [g] of thingParts(s.id) || []) { if (!g.boundingBox) g.computeBoundingBox(); box.union(g.boundingBox.clone().applyMatrix4(matrixOf(s))); }
    const c = at ? new THREE.Vector3(...at) : box.getCenter(new THREE.Vector3());
    if (geo.attributes.position) { shift(geo, -c.x, -c.y, -c.z); geo.computeBoundingSphere(); }
    // (a group of plain meshes side by side, none with anything on it: so the draw batching can take every one of them)
    const mesh = new THREE.Group(); mesh.position.copy(c); scene.add(mesh); if (capTag) { mesh.userData.cap0 = c.clone(); for (const g of [...vc, ...tex.flatMap(t => t[1])]) g.userData.capOf = mesh; } if (geo.attributes.position) mesh.add(new THREE.Mesh(geo, vcLambert));
    for (const [key, g] of tgeos) { g.translate(-c.x, -c.y, -c.z); g.computeBoundingSphere(); const m = new THREE.Mesh(g, vcLambert); mesh.add(m); loosePend.push([m, key]); }
    for (const ch of kids) { scene.remove(ch); ch.position.sub(c); mesh.add(ch); }
    box.min.sub(c); box.max.sub(c);
    return { mesh, box };
  }
  // a KEEPSAKE (the memorial photos: Max, Archie, Grandad): picked up to LOOK at, and PLACE puts it back where it stood
  // (loose.js: never thrown or dropped elsewhere)
  function keepsake(mesh) { const e = mesh && looseList.find(q => q.mesh === mesh); if (e) e.keepsake = true; return mesh; }
  function loose(kind, name, mass, fn) {
    // (only small things you'd pick up in one hand: chairs, stools, the ottoman, plants in pots, lamps, bins, the bike,
    // the mower stay put, as part of the room, and their seats stay seats)
    if ((kind === 'furniture' && mass > 2.5) || /pedal bin/.test(name)) { fn(); return null; }
    const s0 = k.seats.length, r = capture(fn); if (!r) return null; r.mesh.userData.loose = true;
    const e = { mesh: r.mesh, kind, name, mass }; if (k.seats.length > s0) { e.seatId = s0; if (k.seats.length > s0 + 1) e.seatIds = [...Array(k.seats.length - s0).keys()].map(i => s0 + i); }      // (a seat: lift it and its seat goes with it)
    looseList.push(e);
    return r.mesh;
  }
  // SOMETHING THAT OPENS (a door on hinges, a drop-down door, a drawer, a sliding door): fn builds it shut; it turns about
  // `axis` through `pivot` by `angle`, or slides by `slide`. Tap / click it (or grab it in VR); it shuts itself after a while
  // A ROOM'S DOOR that opens and shuts: built as it stands (open, as the photos have it), hinged at (hx, hz); tap it (or
  // grab it in VR) and it swings by turn (radians, about y) to shut, the way that goes through the room, not the wall; it
  // swings back open by itself after a while, so nobody's ever shut in. It's never solid (the family walk through)
  function door(name, hx, hz, turn, fn) { return opener(name, [hx, 0, hz], { axis: 'y', angle: turn, door: true, noSweep: true }, fn); }
  function opener(name, pivot, spec, fn) {
    const s0 = (k.stood || []).length, r = capture(fn, pivot, { drop: !!spec.door, whole: spec.whole }), sl = (k.stood || []).splice(s0); if (!r) return null;
    if (sl.length) { const by = new Map(); for (const s of sl) for (const [g, m] of thingParts(s.id) || []) { const M4 = matrixOf(s), q = g.clone().applyMatrix4(M4).translate(-pivot[0], -pivot[1], -pivot[2]); q.userData = {}; if (M4.determinant() < 0) { const i = q.index.array; for (let j = 0; j < i.length; j += 3) [i[j], i[j + 1]] = [i[j + 1], i[j]]; } by.has(m) ? by.get(m).push(q) : by.set(m, [q]); }      // (remade things on it or in it (a handle, a drawer's knives and forks) go with it)
      for (const [m, l] of by) { const g = l.length > 1 ? mergeGeometries(l, false) : l[0]; if (!g) continue; g.computeBoundingSphere(); r.mesh.add(new THREE.Mesh(g, m)); } }
    const d = new GD.Opener(r.mesh, { name, box: r.box.expandByScalar(0.01), handle: r.box.getCenter(new THREE.Vector3()), auto: 40, ...spec });
    doors.push(d); return d;
  }
  await step();
  // (an overlap audit for testing only: with globalThis.__SB_AUDIT set, every piece's box is recorded with the line of
  // this file that built it, so a test can list pieces of different objects that cut into each other)
  if (globalThis.__SB_AUDIT) { const rec = globalThis.__SB_AUDIT, lineOf = (l) => { const q = l && l.match(/sandybay\.js[^:]*:(\d+)/); return q ? +q[1] : 0; }, self = lineOf((new Error().stack || '').split('\n').find(l => /sandybay\.js/.test(l)));
    const where = () => { for (const l of (new Error().stack || '').split('\n')) { const n = lineOf(l); if (n && (n < self - 1 || n > self + 6)) return n; } return 0; };
    // (and which builders made it: the function names in the stack from the level's files, for sorting pieces into kinds)
    const fnsOf = () => { const out = []; for (const l of (new Error().stack || '').split('\n')) { const q = l.match(/at (?:[\w$]+\.)?([\w$]+) \(.*\/(?:levels|js)\/([\w]+)\.js/); if (q && !/^(grab|kp|wa|push|add|box|cyl|tbox|sbox|part|P|B|R|T|Bx)$/.test(q[1])) out.push(q[1]); } return out.slice(0, 6).join('<'); };
    const grab = (g, key) => { g.computeBoundingBox(); const b = g.boundingBox; rec.push({ line: where(), fns: fnsOf(), inst: globalThis.__SB_INST || 0, key, min: b.min.toArray(), max: b.max.toArray(), g }); };
    const kp = k.parts.push.bind(k.parts); k.parts.push = (...gs) => { for (const g of gs) grab(g, 'vc'); return kp(...gs); };
    const wa = W.add.bind(W); W.add = (key, g) => { const r = wa(key, g); grab(r, key); return r; };
    const kl = k.label.bind(k); k.label = (text, w, h, pos, rot, opts = {}) => { const m = kl(text, w, h, pos, rot, opts); (rec.labels = rec.labels || []).push({ text, w, h: m.userData.size[1], line: where(), fns: fnsOf(), inst: globalThis.__SB_INST || 0, m, tex: !!opts.tex }); return m; }; }
  const photos = [];
  const R = (x0, z0, x1, z1, h, y, color, opts) => k.box(Math.abs(x1 - x0), h, Math.abs(z1 - z0), (x0 + x1) / 2, y ?? h / 2, (z0 + z1) / 2, color, opts);
  const T = (key, x0, z0, x1, z1, h, y, tile = 1) => W.tbox(key, x1 - x0, h, z1 - z0, (x0 + x1) / 2, y, (z0 + z1) / 2, tile);
  const sign = (text, w, h, x, y, z, ry, opts = {}) => k.label(text, w, h, [x, y, z], Array.isArray(ry) ? ry : [0, ry, 0], opts);
  const note = (text, w, h, x, y, z, ry, bg = '#fffbe8', fg = '#222', size = 40, border = null) => sign(text, w, h, x, y, z, ry, { bg, fg, border, size });
  const yxz = (rx, ry, rz = 0) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), 'XYZ'); return [e.x, e.y, e.z]; };
  await step();
  // glass: every pane in one transparent mesh
  const glassPos = k.panes = [], GLASSMAT = new THREE.MeshLambertMaterial({ color: 0xd8ecf4, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  // (each upright or flat pane is solid too: a thin collider, so a thrown pudding bounces off a window instead of
  // flying out through it; sweep.js and the physics pick it up from room.colliders)
  const glassQuad = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) glassPos.push(...p);
    const lo = [0, 1, 2].map(i => Math.min(a[i], b[i], c[i], d[i])), hi = [0, 1, 2].map(i => Math.max(a[i], b[i], c[i], d[i])), ext = [0, 1, 2].map(i => hi[i] - lo[i]), thin = ext.indexOf(Math.min(...ext));
    if (ext[thin] > 0.03 || ext[(thin + 1) % 3] * ext[(thin + 2) % 3] < 0.01) return;      // (slanted, or tiny: none)
    lo[thin] -= 0.01; hi[thin] += 0.01; k.colliders.push({ min: new THREE.Vector3(...lo), max: new THREE.Vector3(...hi), glass: true });
    // (floor-to-ceiling glass, like the French doors' side panes, is a wall to walk into too)
    if (thin !== 1 && ext[1] > 1.5 && (lo[1] < 0.35 || Math.abs(lo[1] - FL) < 0.35)) k.blockers.push({ x0: lo[0] - 0.02, x1: hi[0] + 0.02, z0: lo[2] - 0.02, z1: hi[2] + 0.02, y1: hi[1], hard: true, glass: true }); };
  const glassTri = (a, b, c) => { for (const p of [a, b, c]) glassPos.push(...p); };

  // LIFT: everything built inside fn (at floor level, y = 0) is raised by dy on to the home's floor: the merged parts,
  // the textured bag, the colliders / blockers / spawns, labels and other meshes, lamps, glows, bulbs, lights, glass
  async function lift(dy, fn) {
    const n0 = { p: k.parts.length, r: (k.boxRec || []).length, c: k.colliders.length, b: k.blockers.length, s: k.spawns.length, ch: scene.children.length, l: (k.lights || []).length, bu: (k._bulbs || []).length,
      h: k.halos ? k.halos.list.length : 0, po: k.pools ? k.pools.list.length : 0, lamps: new Map([...(k.lamps || new Map())].map(([c, l]) => [c, l.length])), g: glassPos.length,
      W: new Map([...W.lists].map(([key, l]) => [key, l.length])), Wt: W.trim.length, ap: (k.anchorPts || []).length, st: (k.stood || []).length }; await step();
    await fn();
    for (let i = n0.p; i < k.parts.length; i++) { const g = k.parts[i]; shift(g, 0, dy, 0); await step(); if (g.userData.wind) g.userData.windDy = (g.userData.windDy || 0) + dy; }      // (a plant's base goes up with it: wind.js)
    const rec = k.boxRec || []; for (let i = n0.r; i < rec.length; i++) { rec[i].min[1] += dy; rec[i].max[1] += dy; }
    for (let i = n0.c; i < k.colliders.length; i++) { k.colliders[i].min.y += dy; k.colliders[i].max.y += dy; }
    for (let i = n0.b; i < k.blockers.length; i++) k.blockers[i].y1 = (k.blockers[i].y1 ?? 0.5) + dy;
    for (let i = n0.s; i < k.spawns.length; i++) k.spawns[i].y += dy;
    for (let i = n0.ch; i < scene.children.length; i++) scene.children[i].position.y += dy;
    for (let i = n0.l; i < (k.lights || []).length; i++) k.lights[i].l.position.y += dy;
    for (let i = n0.bu; i < (k._bulbs || []).length; i++) k._bulbs[i][1] += dy;
    if (k.halos) for (let i = n0.h; i < k.halos.list.length; i++) k.halos.list[i][1] += dy;
    if (k.pools) for (let i = n0.po; i < k.pools.list.length; i++) k.pools.list[i][1] += dy;
    for (const [c, l] of k.lamps || []) for (let i = n0.lamps.get(c) || 0; i < l.length; i++) l[i][1] += dy;
    for (let i = n0.g + 1; i < glassPos.length; i += 3) glassPos[i] += dy;
    for (let i = n0.st; i < (k.stood || []).length; i++) k.stood[i].y += dy;
    const upY = (o) => { for (const key of ['y', 'top', 'y0', 'y1', 'cy', 'bowlY', 'floorY']) if (typeof o[key] === 'number') o[key] += dy; for (const v of Object.values(o)) if (v && typeof v === 'object' && !Array.isArray(v) && !v.isObject3D && typeof v.y === 'number') upY(v); };
    for (let i = n0.ap; i < (k.anchorPts || []).length; i++) upY(k.anchorPts[i]);
    for (const [key, l] of W.lists) { for (let i = n0.W.get(key) || 0; i < l.length; i++) l[i].translate(0, dy, 0); await step(); await step(); }
    for (let i = n0.Wt; i < W.trim.length; i++) { const g = W.trim[i]; g.translate(0, dy, 0); if (g.userData.wind) g.userData.windDy = (g.userData.windDy || 0) + dy; }
  }

  await step();
  // ======================================================== SKY (a low winter sun), the ground
  const SUN_DIR = OUT.SUN.clone();
  const skyRig = new THREE.Group(); skyRig.userData.withEye = true; scene.add(skyRig);      // (centred on whichever eye's looking: stereo.js)
  // a big winter sky: a soft gradient (blue overhead, a pale estuary haze at the horizon), the low sun's glow
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.ShaderMaterial({
    uniforms: { uZen: { value: new THREE.Color(0.07, 0.25, 0.8) }, uMid: { value: new THREE.Color(0.13, 0.46, 1.35) }, uHor: { value: new THREE.Color(1.45, 1.68, 2.1) }, uLow: { value: new THREE.Color(1.3, 1.5, 1.85) }, uSun: { value: SUN_DIR.clone() } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; gl_Position.z = p.w * 0.99999; }',
    fragmentShader: `uniform vec3 uZen, uMid, uHor, uLow, uSun; varying vec3 vDir;
      void main() { vec3 d = normalize(vDir); float h = d.y;
        vec3 col = h > 0.0 ? mix(mix(uHor, uMid, smoothstep(-0.02, 0.24, h)), uZen, smoothstep(0.12, 0.8, h)) : mix(uHor, uLow, smoothstep(0.0, 0.1, -h));
        float s = max(dot(d, normalize(uSun)), 0.0); col += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 4.0 + pow(s, 40.0) * 0.25 + pow(s, 6.0) * 0.1);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false }));
  await step();
  sky.renderOrder = -100; sky.frustumCulled = false;
  skyRig.add(sky);
  const noClouds = new THREE.DataTexture(new Uint8Array(4), 1, 1); noClouds.colorSpace = THREE.SRGBColorSpace; noClouds.needsUpdate = true;      // (a clear sky till they're here)
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(34, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshBasicMaterial({ map: noClouds, color: new THREE.Color(2.5, 2.5, 2.55), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); await step();
  clouds.renderOrder = -98; clouds.frustumCulled = false; skyRig.add(clouds); cloudsOn(clouds);
  clouds.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.z = gl_Position.w * 0.99998;'); };      // (behind everything, however far off: they're see-through, so they're drawn after it)
  sky.onBeforeRender = (r, sc, cam) => { _skyV.setFromMatrixPosition(cam.matrixWorld); if (skyRig.position.distanceToSquared(_skyV) > 1e-6) { skyRig.position.copy(_skyV); skyRig.updateMatrixWorld(true); } };
  // the ground: neat vivid lawn all over her plot (past it, it's the park's own: park.js)
  const groundPiece = (x0, z0, x1, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); W.geo('lawn', metreUV2(g, 2)); };
  groundPiece(PLOT.x0, L.HEDGE.z0, PLOT.x1, L.ROAD.z0); await step();

  // ======================================================== the whole of Sandy Bay round about, from its own map (park.js: a square at a time)
  const bay = await openPark(scene, { x: 0, z: 0 }); await step();
  k.blockers.push(...bay.boxes(BD.x0, BD.z0, BD.x1, BD.z1)); await step();      // (the homes, cars and posts near enough for the family to walk into)
  // the neighbour OPPOSITE Nan: an obnoxious amount of grey garden statues (lions, gnomes, cherubs, a Buddha, herons,
  // meerkats, an eagle, planters on plinths, a fountain), all over the front garden and down the side
  { const opp = bay.homesNear(4, 20, 12).sort((p, q) => Math.hypot(p.x - 4, p.z - 20) - Math.hypot(q.x - 4, q.z - 20))[0];
    if (opp) { const X = opp.d.size[0] / 2, W2 = opp.d.size[1] / 2, P = opp.d.path, at = (x, z) => { const v = new THREE.Vector3(x, 0, z).applyMatrix4(opp.m); return [v.x, v.z]; }, box = (x0, z0, x1, z1, pad) => { const p = at(x0, z0), q = at(x1, z1); return { x0: Math.min(p[0], q[0]) - pad, x1: Math.max(p[0], q[0]) + pad, z0: Math.min(p[1], q[1]) - pad, z1: Math.max(p[1], q[1]) + pad }; };
      const keep = [...bay.boxes(-30, 12, 40, 30).map(q => ({ x0: q.x0 - 0.12, x1: q.x1 + 0.12, z0: q.z0 - 0.12, z1: q.z1 + 0.12 })), box(P.x - 0.7, W2, P.x + 0.7, W2 + 12, 0.15), box(opp.end > 0 ? X : -X - 5, -W2 - 2, opp.end > 0 ? X + 5 : -X, W2 + 12, 0)]; await step();      // (her steps and path, her drive, the lamps)
      const front = box(-X, W2, X, W2 + 9, 0), side = box(opp.end > 0 ? -X - 2.4 : X, -W2, opp.end > 0 ? -X : X + 2.4, W2, 0), face = opp.ry; front.z0 = Math.max(front.z0, L.ROAD.z1 + 0.35);
      GD.statueGarden(k, front.x0, front.z0, front.x1, front.z1, face, rnd, keep); await step(); GD.statueGarden(k, side.x0, Math.max(side.z0, L.ROAD.z1 + 0.35), side.x1, side.z1, face + 0.6, rnd, keep); await step();
      const nx = at(P.x - 1.6, 0)[0]; note('PLEASE DO NOT TOUCH THE STATUES. (THERE ARE 74. WE COUNT THEM.)', 0.6, 0.18, nx, 0.9, L.ROAD.z1 + 0.3, Math.PI, '#ffffff', '#4a4e55', 34); await step(); k.box(0.05, 0.9, 0.05, nx, 0.45, L.ROAD.z1 + 0.34, 0x4a4c50); } }

  // ======================================================== NAN'S HOME: the shell
  // an outside wall: a core (painted inside), lap siding outside above the skirting, grey brick-effect skirting below.
  // axis 'x' = along x at z = c (outer face), dir = outward (+1/-1); holes [a0, a1, y0, y1] (absolute y);
  // paintAt(a) = the colour inside at a
  function extWall(axis, c, a0, a1, dir, holes, paintAt, breaks = []) {
    const t = WT, cc = c - dir * t / 2;
    const seg = (s0, s1, y0, y1) => {
      if (s1 - s0 < 0.005 || y1 - y0 < 0.005) return;
      const cuts = [s0, ...breaks.filter(b => b > s0 + 0.01 && b < s1 - 0.01), s1];
      for (let i = 0; i < cuts.length - 1; i++) { const u0 = cuts[i], u1 = cuts[i + 1], m = (u0 + u1) / 2, len = u1 - u0 + 0.002, hh = y1 - y0 + 0.002, my = (y0 + y1) / 2;      // (each piece a hair over the next: a line of daylight showed down the joins)
        const block = y0 < 0.3 && y1 > FL + 0.3;      // (a wall from the ground, or the wall under a window: the glass above it stops you too)
        axis === 'x' ? k.box(len, hh, t, m, my, cc, paintAt(m), { collide: true, block }) : k.box(t, hh, len, cc, my, m, paintAt(m), { collide: true, block });
        if (block) { const b = k.blockers[k.blockers.length - 1]; b.hard = true; b.y1 = Math.max(b.y1, FL + 2.0); } }
      const len = s1 - s0, m = (s0 + s1) / 2, so = c + dir * 0.0125;
      const sy0 = Math.max(y0, 0.7), sy1 = y1;
      if (sy1 > sy0 + 0.005) axis === 'x' ? W.sbox(len, sy1 - sy0, 0.025, m, (sy0 + sy1) / 2, so, 'renderN') : W.sbox(0.025, sy1 - sy0, len, so, (sy0 + sy1) / 2, m, 'renderN');
      const ky1 = Math.min(y1, 0.7);
      if (ky1 > y0 + 0.005) axis === 'x' ? T('brickD', s0, so - 0.0125, s1, so + 0.0125, ky1 - y0, (y0 + ky1) / 2, 0.86) : T('brickD', so - 0.0125, s0, so + 0.0125, s1, ky1 - y0, (y0 + ky1) / 2, 0.86);
    };
    const spans = new Map();
    for (const [s0, s1, y0, y1] of holes) { const key = s0 + '|' + s1; if (!spans.has(key)) spans.set(key, { s0, s1, g: [] }); spans.get(key).g.push([y0, y1]); }
    let a = a0;
    for (const { s0, s1, g } of [...spans.values()].sort((p, q) => p.s0 - q.s0)) { seg(a, s0, 0, EAVE); let y = 0; for (const [y0, y1] of g.sort((p, q) => p[0] - q[0])) { seg(s0, s1, y, y0); y = y1; } seg(s0, s1, y, EAVE); a = s1; }
    seg(a, a1, 0, EAVE);
  }
  // white uPVC (or anthracite) frame + glazing in a hole of an outside wall (absolute y); frosted = obscure glass
  function glaze(axis, c, s0, s1, y0, y1, dir, { frame = C.ANTH, panes = 2, transom = true, sill = true, frosted = false } = {}) {
    const w = s1 - s0, hh = y1 - y0, mid = (s0 + s1) / 2, my = (y0 + y1) / 2, gc = c - dir * 0.05;
    AN.windows.push({ c: axis === 'x' ? { x: mid, y: my, z: gc } : { x: gc, y: my, z: mid }, u: axis === 'x' ? { x: 1, z: 0 } : { x: 0, z: 1 }, n: axis === 'x' ? { x: 0, z: -dir } : { x: -dir, z: 0 }, w, h: hh, y0, y1, frosted, sillIn: sill ? (axis === 'x' ? { x: mid, y: y0 + 0.03, z: c - dir * 0.2 } : { x: c - dir * 0.2, y: y0 + 0.03, z: mid }) : null });      // (n points into the room)
    if (frosted) { axis === 'x' ? k.box(w, hh, 0.012, mid, my, gc, 0xe4eaec, { collide: true }) : k.box(0.012, hh, w, gc, my, mid, 0xe4eaec, { collide: true }); }
    else if (axis === 'x') glassQuad([s0, y0, gc], [s1, y0, gc], [s1, y1, gc], [s0, y1, gc]); else glassQuad([gc, y0, s0], [gc, y0, s1], [gc, y1, s1], [gc, y1, s0]);
    windowFrame(k, axis, gc, s0, s1, y0, y1, { col: frame, panes, transom: transom ? hh * 0.27 : 0, room: -dir });
    if (sill) { shelfRun(k, axis, c - dir * 0.02, s0 - 0.06, s1 + 0.06, y0 - 0.02, dir, SILL, frame); shelfRun(k, axis, c - dir * 0.1, s0, s1, y0 + 0.015, -dir, BOARD(0.2), 0xf4f4f2); }      // (its sill outside, the window board inside)
  }
  await step();
  const byX = (pairs) => (a) => { for (const [x1, col] of pairs) if (a < x1) return col; return pairs[pairs.length - 1][1]; };
  const frontPaint = byX([[XW, PAINT.yel], [XBA, PAINT.bath], [XK, PAINT.hall], [P1, PAINT.kitchen], [99, PAINT.lounge]]);
  const backPaint = byX([[XW, PAINT.red], [XC0, PAINT.bath], [P1, PAINT.kitchen], [99, PAINT.lounge]]);
  const Y = (y) => FL + y;
  // the openings (absolute heights): windows, the front door, the back door, the living room's French doors
  // (the windows sit where the drawing's do, scaled; the kitchen's back window moves along over the sink, clear of the
  // larder and the oven tower beside the back door)
  const WF = { yel: [PX(-6.4), PX(-4.8)], bath: [XW + 0.36, XW + 0.81], bath2: [XBA - 1.445, XBA - 0.995], kit: [PX(1.0), PX(2.2)], liv: [5.4, 5.95], liv2: [7.8, 8.35] };
  const WB = { red: [PX(-6.3), PX(-4.7)], ens: [PX(-2.6), PX(-1.95)], sink: [BKD.x1 + 0.72, BKD.x1 + 1.92], liv: [4.7, 5.7], liv2: [6.6, 7.6], livT: [7.95, 8.75] };   // (the living room's back wall: a window either side of a mirror, then a tall window like the French doors)
  const WIN = {
    front: [[...WF.yel, Y(0.9), Y(2.05)], [...WF.bath, Y(0.85), Y(2.05)], [...WF.bath2, Y(0.85), Y(2.05)], [FD.x0, FD.x1, FL, Y(2.08)], [...WF.kit, Y(1.05), Y(2.05)], [...WF.liv, Y(0.62), Y(2.18)], [...WF.liv2, Y(0.62), Y(2.18)]],
    back: [[...WB.red, Y(0.9), Y(2.05)], [...WB.ens, Y(1.45), Y(2.05)], [BKD.x0, BKD.x1, FL, Y(2.08)], [...WB.sink, Y(1.05), Y(2.05)], [...WB.liv, Y(1.0), Y(2.1)], [...WB.liv2, Y(1.0), Y(2.1)], [...WB.livT, FL, Y(2.1)]],
    end: [[FRD.z0, FRD.z1, FL, Y(2.1)], [TVW.z0, TVW.z1, FL, Y(2.1)]],
  };
  await step();
  extWall('x', HZ1, HX0, HX1, 1, WIN.front, frontPaint, [XW, XBA, XK, P1]); await step();
  extWall('x', HZ0, HX0, HX1, -1, WIN.back, backPaint, [XW, XC0, XC1, P1]); await step();
  extWall('z', HX0, HZ0 + WT, HZ1 - WT, -1, [], (z) => z < ZM ? PAINT.red : PAINT.yel, [ZM]); await step();
  extWall('z', HX1, HZ0 + WT, HZ1 - WT, 1, WIN.end, () => PAINT.lounge); await step();
  // glazing
  glaze('x', HZ1, ...WF.yel, Y(0.9), Y(2.05), 1, { panes: 3 });                                      // the yellow bedroom
  glaze('x', HZ1, ...WF.bath, Y(0.85), Y(2.05), 1, { panes: 1, transom: false, frosted: true }); glaze('x', HZ1, ...WF.bath2, Y(0.85), Y(2.05), 1, { panes: 1, transom: false, frosted: true });   // the bathroom's two tall narrow windows
  glaze('x', HZ1, ...WF.kit, Y(1.05), Y(2.05), 1, { panes: 2 });                                      // the kitchen, over the end of the table
  glaze('x', HZ1, ...WF.liv, Y(0.62), Y(2.18), 1, { panes: 1, frame: C.ANTH }); glaze('x', HZ1, ...WF.liv2, Y(0.62), Y(2.18), 1, { panes: 1, frame: C.ANTH });   // the living room's two tall narrow windows, either side of the sofa
  glaze('x', HZ0, ...WB.red, Y(0.9), Y(2.05), -1, { panes: 3 });                                      // the red bedroom
  glaze('x', HZ0, ...WB.ens, Y(1.45), Y(2.05), -1, { panes: 1, transom: false, frosted: true });      // the en-suite
  glaze('x', HZ0, ...WB.sink, Y(1.05), Y(2.05), -1, { panes: 2 });                                    // over the sink
  glaze('x', HZ0, ...WB.liv, Y(1.0), Y(2.1), -1, { panes: 1 }); glaze('x', HZ0, ...WB.liv2, Y(1.0), Y(2.1), -1, { panes: 1 }); glaze('x', HZ0, ...WB.livT, FL + 0.02, Y(2.1), -1, { panes: 1, transom: false, sill: false });   // the living room's back windows
  await step();
  // door frames (white uPVC) round the back door and the French doors; the front door's is anthracite
  const doorFrame = (axis, c, s0, s1, dir, col = C.WHITE) => { const fb = (len, h, a, y) => axis === 'x' ? k.box(len, h, 0.1, a, y, c - dir * 0.05, col) : k.box(0.1, h, len, c - dir * 0.05, y, a, col);
    fb(s1 - s0 + 0.1, 0.07, (s0 + s1) / 2, Y(2.08)); fb(0.06, Y(2.08) - FL, s0 + 0.03, (FL + Y(2.08)) / 2); fb(0.06, Y(2.08) - FL, s1 - 0.03, (FL + Y(2.08)) / 2);
    // (the threshold runs right through the wall, from a lip outside to over the floor's edge inside: no gap to see down)
    axis === 'x' ? k.box(s1 - s0, 0.03, 0.27, (s0 + s1) / 2, FL + 0.015, c - dir * 0.065, 0x5a5c5e) : k.box(0.27, 0.03, s1 - s0, c - dir * 0.065, FL + 0.015, (s0 + s1) / 2, 0x5a5c5e); };
  doorFrame('x', HZ1, FD.x0, FD.x1, 1, C.WHITE); doorFrame('x', HZ0, BKD.x0, BKD.x1, -1); doorFrame('z', HX1, FRD.z0, FRD.z1, 1);
  // (the French doors hang just outside the wall: the frame steps out to meet them (a rebate), so looking up past the
  // head or along a jamb there's no slit of sky between the frame and the shut leaves; open, they fold past it)
  k.box(0.035, 0.07, FRD.z1 - FRD.z0, HX1 + 0.0175, Y(2.08), (FRD.z0 + FRD.z1) / 2, C.WHITE);
  for (const zj of [FRD.z0 + 0.03, FRD.z1 - 0.03]) k.box(0.035, Y(2.08) - FL, 0.06, HX1 + 0.0175, (FL + Y(2.08)) / 2, zj, C.WHITE);
  glaze('z', HX1, TVW.z0, TVW.z1, FL + 0.02, Y(2.1), 1, { panes: 1, transom: false, sill: false });
  if (globalThis.__SB_AUDIT) globalThis.__SB_AUDIT.openings = [['x', FD.x0, FD.x1, HZ1 - WT, HZ1], ['x', BKD.x0, BKD.x1, HZ0, HZ0 + WT], ['z', FRD.z0, FRD.z1, HX1 - WT, HX1], ['z', TVW.z0, TVW.z1, HX1 - WT, HX1], ['x', WB.livT[0], WB.livT[1], HZ0, HZ0 + WT]];
  // (under the floor-length windows, a sill board through the wall's thickness; and they're glass to the floor: nobody walks out through them)
  k.box(WT + 0.06, 0.02, TVW.z1 - TVW.z0, HX1 - WT / 2 + 0.01, FL + 0.01, (TVW.z0 + TVW.z1) / 2, 0x4a4c4e); k.box(WB.livT[1] - WB.livT[0], 0.02, WT + 0.06, (WB.livT[0] + WB.livT[1]) / 2, FL + 0.01, HZ0 + WT / 2 - 0.01, 0x4a4c4e);
  k.blockers.push({ x0: HX1 - WT, x1: HX1, z0: TVW.z0, z1: TVW.z1, y1: Y(2.1), hard: true }, { x0: WB.livT[0], x1: WB.livT[1], z0: HZ0, z1: HZ0 + WT, y1: Y(2.1), hard: true });
  await step();
  // the living room's end gable: a glazed triangle up into the vault over the TV wall
  { const x = HX1 - 0.05, y1 = EAVE, apex = Y(VAULT) - 0.02, hw = 2.95;
    glassTri([x, y1, ZC + hw], [x, y1, ZC - hw], [x, apex, ZC]);
    k.box(0.1, 0.08, hw * 2 + 0.08, x, y1 - 0.02, ZC, C.WHITE);
    for (const s of [-1, 1]) { const len = Math.hypot(hw, apex - y1); k.box(0.1, 0.07, len, x, (y1 + apex) / 2, ZC + s * hw / 2, C.WHITE, { rot: [s * Math.atan2(apex - y1, hw), 0, 0] }); }
    k.box(0.1, apex - y1, 0.06, x, (y1 + apex) / 2, ZC, C.WHITE);
    // (the wall between the glass's sloping sides and the vaulted ceiling, inside: the ceiling meets the eaves line further
    // out than the glass does, so without it a sliver of sky showed along both slopes and in the corners)
    { const zE = HZH * (1 - (y1 - Y(IH)) / (VAULT - IH)), s = new THREE.Shape();
      s.moveTo(-zE, y1); s.lineTo(-hw, y1); s.lineTo(0, apex); s.lineTo(hw, y1); s.lineTo(zE, y1); s.lineTo(0, Y(VAULT) + 0.06); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); g.translate(0, 0, -0.02); g.rotateY(Math.PI / 2); k.parts.push(part(g, PAINT.lounge, [HX1 - 0.07, 0, ZC])); }
    const xo = HX1 + 0.0125, top = EAVE + (HZ1 - ZC) * PITCH;
    const quad = (a, b, c, d) => { W.stri(a, b, c, 'renderN'); W.stri(a, c, d, 'renderN'); };
    quad([xo, EAVE, HZ1], [xo, EAVE, ZC + hw], [xo, apex, ZC], [xo, top, ZC]);
    quad([xo, EAVE, ZC - hw], [xo, EAVE, HZ0], [xo, top, ZC], [xo, apex, ZC]);
  }
  await step();
  // the roof: concrete interlocking tiles, charcoal; hipped over the bedroom end, the gable over the living room
  const RF = roofGeo(W, 'roof', HX0, HX1, HZ0, HZ1, { hipL: true, hipR: false });
  { const b = new Bag(); roofTrim(b, RF, { fine: true, soffit: 0.33 }); k.parts.push(...b.trim); }
  // THE PORCH over the front door: a little gable on slim anthracite posts standing on the decking
  const FDX = (FD.x0 + FD.x1) / 2;
  porchRoof(W, FDX, HZ1 - 0.25, HZ1 + 1.25, 1.7, EAVE - 0.12, 0.8, { posts: true, sidKey: 'renderN', wall: HZ1 - 0.07, top: Y(IH) + 0.1, fine: true, floor: FL });
  for (const s of [-1, 1]) k.blockers.push({ x0: FDX + s * 0.8 - 0.06, x1: FDX + s * 0.8 + 0.06, z0: HZ1 + 1.14, z1: HZ1 + 1.26, y1: 2.9, soft: true });   // (slim posts: you slide past)
  // corner boards, gutters' downpipes, a trim line over the grey band
  for (const x of [HX0, HX1]) for (const z of [HZ0, HZ1]) k.box(0.12, EAVE - 0.7, 0.12, x + Math.sign(x) * 0.01, 0.7 + (EAVE - 0.7) / 2, z + Math.sign(z - ZC) * 0.01, C.WHITE);
  const SKIN = 0.0255;      // (the render and the brick stand this far out from the wall's own face: what hangs on them starts here)
  for (const [x, s] of [[HX0 + 0.35, 1], [HX0 + 0.35, -1], [HX1 - 0.4, 1], [PX(3.0), -1]]) if (!stand(k, 'op-downpipe', x, 0, s > 0 ? HZ1 + SKIN : HZ0 - SKIN, s > 0 ? 0 : Math.PI, { out: true })) k.cyl(0.04, 0.04, EAVE - 0.25, x, (EAVE - 0.25) / 2, s > 0 ? HZ1 + 0.1 : HZ0 - 0.1, C.ANTH, 6);
  // (the trim line over the grey band: broken at the doors and the tall window, never a bar across a doorway)
  const trimRun = (a0, a1, gaps, put) => { let t = a0; for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 - t > 0.01) put(t, g0); t = g1; } if (a1 - t > 0.01) put(t, a1); };
  trimRun(HX0 - 0.03, HX1 + 0.03, [[BKD.x0, BKD.x1], [WB.livT[0], WB.livT[1]]], (a, b) => k.box(b - a, 0.04, 0.03, (a + b) / 2, 0.71, HZ0 - 0.03, C.WHITE));
  trimRun(HX0 - 0.03, HX1 + 0.03, [[FD.x0, FD.x1]], (a, b) => k.box(b - a, 0.04, 0.03, (a + b) / 2, 0.71, HZ1 + 0.03, C.WHITE));
  k.box(0.03, 0.04, HZ1 - HZ0 + 0.06, HX0 - 0.03, 0.71, ZC, C.WHITE);
  await step();
  trimRun(HZ0 - 0.03, HZ1 + 0.03, [[FRD.z0, FRD.z1], [TVW.z0, TVW.z1]], (a, b) => k.box(0.03, 0.04, b - a, HX1 + 0.03, 0.71, (a + b) / 2, C.WHITE));
  // wall lanterns (anthracite, warm): either side of the front door, by the back door, by the French doors
  const lantern = (x, y, z, nx, nz) => { const on = stand(k, 'op-lantern', x + nx * SKIN, y, z + nz * SKIN, Math.atan2(nx, nz), { out: true }) ? 0.125 : 0.09; if (on < 0.1) { k.box(0.13, 0.22, 0.13, x + nx * 0.08, y, z + nz * 0.08, 0x1e1f21); k.box(0.09, 0.14, 0.09, x + nx * 0.085, y - 0.01, z + nz * 0.085, 0xffe0a0); } k.lamp(x + nx * on, y - 0.01, z + nz * on, 0xffe2a8, 0.0, true); };
  lantern(FD.x0 - 0.2, Y(1.9), HZ1, 0, 1); lantern(FD.x1 + 0.2, Y(1.9), HZ1, 0, 1); lantern(BKD.x1 + 0.2, Y(1.9), HZ0, 0, -1); await step(); lantern(HX1, Y(1.9), FRD.z0 - (FRD.z1 - FRD.z0) / 2 - 0.25, 1, 0); lantern(HX1 - 0.38, Y(1.9), HZ1, 0, 1);   // (the French doors' lanterns clear of the leaves folded back against the wall: one past the left leaf, one round the corner)
  // (small things on the walls: the electric meter's box, the air bricks in the grey band, the boiler's flue)
  if (has(['op-meterbox', 'op-vent', 'op-flue'])) { const o = { out: true }; stand(k, 'op-meterbox', HX0 - SKIN, 1.35, HZ1 - 0.75, -Math.PI / 2, o); stand(k, 'op-flue', 3.45, Y(1.95), HZ0 - SKIN, Math.PI, o);
    for (const x of [-8.1, -6.0]) stand(k, 'op-vent', x, 0.42, HZ1 + SKIN, 0, o); for (const x of [-6.4, -4.0, 3.6, 5.6, 7.1]) stand(k, 'op-vent', x, 0.42, HZ0 - SKIN, Math.PI, o); stand(k, 'op-vent', HX0 - SKIN, 0.42, ZC, -Math.PI / 2, o); }
  // the Christmas wreath by the front door, the house number
  wreath(k, FD.x1 + 0.9, Y(1.72), HZ1 + 0.01, 1, 0.17, true); await step();
  if (stand(k, 'op-plaque', FD.x0 - 0.62, Y(1.66), HZ1 + SKIN, 0, { out: true })) { stand(k, 'op-letterbox', FD.x1 + 0.80, Y(1.16), HZ1 + SKIN, 0, { out: true }); stand(k, 'op-doorbell', FD.x0 - 0.15, Y(1.18), HZ1 + SKIN, 0, { out: true }); }      // (the slate with the 7 and her name; the letterbox under the wreath; the bell)
  else { k.label('7', 0.3, 0.16, [FD.x0 - 0.62, Y(1.62), HZ1 + 0.03], [0, 0, 0], { bg: '#2b2d30', fg: '#ffffff', border: null, size: 80 }); await step();
  k.label("JOAN'S", 0.5, 0.12, [FD.x0 - 0.62, Y(1.43), HZ1 + 0.03], [0, 0, 0], { bg: '#2b2d30', fg: '#6dcfcf', border: null, size: 60 }); }
  // the doormat on the deck outside the front door
  if (has('doormat')) { stand(k, 'doormat', FDX, FL, HZ1 + 0.42, 0, { out: true }); note('WIPE YOUR FEET (MICHAEL, THAT MEANS YOU)', 0.3, 0.13, FD.x1 + 0.36, Y(has('op-baytree') ? 1.6 : 1.3), HZ1 + 0.03, [0, 0, 0], '#4a4a48', '#f1f1ee', 36); }
  else { k.box(0.9, 0.012, 0.55, FDX, FL + 0.006, HZ1 + 0.42, 0x4a4a48); note('WIPE YOUR FEET (MICHAEL, THAT MEANS YOU)', 0.8, 0.45, FDX, FL + 0.014, HZ1 + 0.42, [-Math.PI / 2, 0, 0], '#4a4a48', '#f1f1ee', 36); } await step();
  k.spawns.push(new THREE.Vector3(FD.x1 + 0.55, FL + 0.1, HZ1 + 0.3)); await step();
  // Christmas lights along both eaves and the gable, icicle-white on the front
  lightString(k, [[RF.xa + 0.2, RF.ye - 0.18, RF.zb + 0.1], [RF.xb - 0.2, RF.ye - 0.18, RF.zb + 0.1]], { spacing: 0.2, sag: 0.05, colors: [0xeaf4ff, 0xeaf4ff, 0xffd890], halo: 0.07, wire: null }); await step();
  lightString(k, [[RF.xa + 0.2, RF.ye - 0.18, RF.za - 0.1], [RF.xb - 0.2, RF.ye - 0.18, RF.za - 0.1]], { spacing: 0.25, sag: 0.05, colors: MULTI, halo: 0.07, wire: null });
  await step();
  lightString(k, [[RF.xb + 0.05, RF.ye - 0.05, RF.zb], [RF.xb + 0.05, RF.yr + 0.02, RF.zc], [RF.xb + 0.05, RF.ye - 0.05, RF.za]], { spacing: 0.2, sag: 0.0, colors: WARM, halo: 0.07, wire: null });

  // ======================================================== THE DECKING (L-shaped): dark composite boards, clear glass balustrade
  // along the front of the house (x DECK.x0 .. x1) and down the living room's end (x endX .. x1, from the back corner
  // zb to the front); the decking stairs off its LEFT end (you come from the drive along the path in front of the
  // bedrooms and step up on to the deck from the side, then along to the front door); stairs off the back of the end
  // strip down to the back garden. The front edge, toward the road, is all balustrade.
  { const { x0, x1, z1, zb, endX } = DECK, FH = FL - 0.04;
    T('deck', x0, HZ1, x1, z1, 0.04, FL - 0.02, 1); T('deck', endX, zb, x1, HZ1, 0.04, FL - 0.021, 1);
    for (const [a, b, c, d] of [[x0, z1, x1, z1 + 0.02], [x1, zb, x1 + 0.02, z1], [endX, zb - 0.02, x1, zb], [x0 - 0.02, HZ1, x0, z1], [endX - 0.02, zb, endX, HZ0]]) T('deck', a, b, c, d, FH, FH / 2, 1);      // (its skirt: the same boards, as on the steps)
    k.colliders.push({ min: new THREE.Vector3(x0, 0, HZ1), max: new THREE.Vector3(x1, FL, z1) }, { min: new THREE.Vector3(endX, 0, zb), max: new THREE.Vector3(x1, FL, HZ1) });
    // the balustrade: clear glass panels, slim black posts and a top rail; gaps for the two flights of stairs
    const runs = [['x', z1, x0, x1], ['z', x0, HZ1, DSTEP.z0], ['z', x0, DSTEP.z1, z1], ['z', x1, zb, z1], ['x', zb, endX, BDSTEP.x0], ['x', zb, BDSTEP.x1, x1], ['z', endX, zb, HZ0]];
    const MODEL = has(['op-post', 'op-rail']), posts = [];      // (the remade posts, glass clamps and rails. A corner's post is only stood once)
    const post = (x, y, z, ry, h = 1) => { if (posts.some(p => Math.abs(p[0] - x) < 0.07 && Math.abs(p[1] - z) < 0.07 && Math.abs(p[2] - y) < 0.3)) return; posts.push([x, z, y]); stand(k, 'op-post', x, y, z, ry, { k: [1, h, 1], out: true }); };
    const rail = (x0, y0, z0, x1, y1, z1) => { const run = Math.hypot(x1 - x0, z1 - z0), up = y1 - y0, m = up ? 1 : Math.max(1, Math.round(run / 2.2)), w = run / m, a = Math.asin(Math.max(-0.95, Math.min(0.95, up))); for (let i = 0; i < m; i++) { const f = (i + 0.5) / m; stand(k, 'op-rail', x0 + (x1 - x0) * f, y0 + up * 0.5, z0 + (z1 - z0) * f, Math.atan2(-(z1 - z0), x1 - x0), { k: [w / Math.cos(a), 1, 1], turn: [0, 0, a], out: true }); } }; k.handrail = MODEL ? { post, rail } : null;
    for (const [ax, c, a0, a1] of runs) {
      const n = Math.max(1, Math.round((a1 - a0) / 1.1)), w = (a1 - a0) / n;
      for (let i = 0; i < n; i++) { const s0 = a0 + i * w + 0.03, s1 = a0 + (i + 1) * w - 0.03; ax === 'x' ? glassQuad([s0, FL + 0.06, c], [s1, FL + 0.06, c], [s1, FL + 0.98, c], [s0, FL + 0.98, c]) : glassQuad([c, FL + 0.06, s0], [c, FL + 0.06, s1], [c, FL + 0.98, s1], [c, FL + 0.98, s0]); }
      for (let i = 0; i <= n; i++) { const a = a0 + i * w; if (MODEL) ax === 'x' ? post(a, FL, c, 0) : post(c, FL, a, Math.PI / 2); else ax === 'x' ? k.box(0.04, 1.02, 0.04, a, FL + 0.51, c, 0x1e1f21) : k.box(0.04, 1.02, 0.04, c, FL + 0.51, a, 0x1e1f21); AN.deck.hang.push(ax === 'x' ? { x: a, y: FL + 1.02, z: c } : { x: c, y: FL + 1.02, z: a }); }
      AN.deck.rails.push(ax === 'x' ? [{ x: a0, y: FL + 1.0, z: c }, { x: a1, y: FL + 1.0, z: c }] : [{ x: c, y: FL + 1.0, z: a0 }, { x: c, y: FL + 1.0, z: a1 }]);
      if (MODEL) ax === 'x' ? rail(a0 - 0.02, FL + 1.0, c, a1 + 0.02, FL + 1.0, c) : rail(c, FL + 1.0, a0 - 0.02, c, FL + 1.0, a1 + 0.02); else ax === 'x' ? k.box(a1 - a0 + 0.04, 0.04, 0.05, (a0 + a1) / 2, FL + 1.02, c, 0x1e1f21) : k.box(0.05, 0.04, a1 - a0 + 0.04, c, FL + 1.02, (a0 + a1) / 2, 0x1e1f21);
      k.blockers.push(ax === 'x' ? { x0: a0, x1: a1, z0: c - 0.04, z1: c + 0.04, y1: FL + 1.0, hard: true } : { x0: c - 0.04, x1: c + 0.04, z0: a0, z1: a1, y1: FL + 1.0, hard: true });
      if (a1 - a0 > 0.8) lightString(k, [ax === 'x' ? [a0 + 0.05, FL + 1.0, c] : [c, FL + 1.0, a0 + 0.05], ax === 'x' ? [a1 - 0.05, FL + 1.0, c] : [c, FL + 1.0, a1 - 0.05]], { spacing: 0.18, sag: 0.05, colors: WARM, halo: 0.06, wire: null });
    }
    // THE DECKING STAIRS (off the left end): three wide composite steps down toward the drive (-x), a nosing on each,
    // black handrails either side (sloping down with the steps, a post at each end)
    for (let i = 0; i < 3; i++) { const xb = DSTEP.x1 - i * 0.3, h = FL * (3 - i) / 4; T('deck', xb - 0.3, DSTEP.z0, xb, DSTEP.z1, h, h / 2, 1); k.colliders.push({ min: new THREE.Vector3(xb - 0.3, 0, DSTEP.z0), max: new THREE.Vector3(xb, h, DSTEP.z1) });
      k.box(0.03, 0.025, DSTEP.z1 - DSTEP.z0, xb - 0.3 + 0.015, h - 0.0125 + 0.001, (DSTEP.z0 + DSTEP.z1) / 2, 0x3a3a3c); }
    for (const z of [DSTEP.z0, DSTEP.z1]) { k.blockers.push({ x0: DSTEP.x0, x1: DSTEP.x1, z0: z - 0.03, z1: z + 0.03, y1: FL });
      if (MODEL) { post(DSTEP.x1 - 0.02, FL, z, 0); post(DSTEP.x0 + 0.05, 0, z, 0, 0.95 + FL * 0.25); rail(DSTEP.x0 + 0.02, FL * 0.25 + 0.945, z, DSTEP.x1, FL + 0.99, z); continue; }
      k.box(Math.hypot(0.9, FL) + 0.05, 0.04, 0.04, (DSTEP.x0 + DSTEP.x1) / 2, FL * 0.5 + 0.92, z, 0x1e1f21, { rot: [0, 0, Math.atan2(FL, 0.9)] });
      for (const [x, y0] of [[DSTEP.x1 - 0.02, FL], [DSTEP.x0 + 0.05, 0]]) k.box(0.04, 0.95 + (y0 ? 0 : FL * 0.25), 0.04, x, y0 + (0.95 + (y0 ? 0 : FL * 0.25)) / 2, z, 0x1e1f21); }
    // the back stairs off the end strip, down to the back garden
    for (let i = 0; i < 3; i++) { const zt = BDSTEP.z1 - i * 0.3, h = FL * (3 - i) / 4; T('deck', BDSTEP.x0, zt - 0.3, BDSTEP.x1, zt, h, h / 2, 1); k.colliders.push({ min: new THREE.Vector3(BDSTEP.x0, 0, zt - 0.3), max: new THREE.Vector3(BDSTEP.x1, h, zt) }); }
    for (const x of [BDSTEP.x0, BDSTEP.x1]) k.blockers.push({ x0: x - 0.03, x1: x + 0.03, z0: BDSTEP.z0, z1: BDSTEP.z1, y1: FL });
    // (dark grey composite treads with lighter nosings; a glass balustrade on black posts and a black handrail both sides,
    // a standard rose in a grey pot by the bottom step)
    for (let i = 0; i < 3; i++) { const zt = BDSTEP.z1 - i * 0.3, h = FL * (3 - i) / 4; k.box(BDSTEP.x1 - BDSTEP.x0, 0.025, 0.035, (BDSTEP.x0 + BDSTEP.x1) / 2, h - 0.011, zt - 0.3 + 0.017, 0xa8aaac); }
    for (const x of [BDSTEP.x0 + 0.03, BDSTEP.x1 - 0.03]) { const zt = BDSTEP.z1, zb = BDSTEP.z0 + 0.05, L2 = Math.hypot(zt - zb, FL);
      if (MODEL) { post(x, FL, zt - 0.02, Math.PI / 2); post(x, FL / 4, zb, Math.PI / 2); rail(x, FL / 4 + 0.995, zb - 0.03, x, FL + 0.995, zt); } else for (const [z, y0] of [[zt - 0.02, FL], [zb, FL / 4]]) k.box(0.045, 1.0 + (FL - y0) * 0, 0.045, x, y0 + 0.5, z, 0x1a1b1d);
      glassQuad([x, FL / 4 + 0.08, zb + 0.03], [x, FL + 0.08, zt - 0.05], [x, FL + 0.95, zt - 0.05], [x, FL / 4 + 0.95, zb + 0.03]);
      if (!MODEL) k.box(0.05, 0.04, L2 + 0.06, x, (FL + FL / 4) / 2 + 1.0, (zt + zb) / 2, 0x1a1b1d, { rot: [-Math.atan2(FL * 0.75, zt - zb), 0, 0] }); }
    instead(k, 'op-rose', [BDSTEP.x1 + 0.32, 0, BDSTEP.z0 + 0.25, 0.4, { out: true, sway: { by: 0.02, from: 0.85 } }], () => loose('furniture', 'the rose in its pot', 9, () => { const rx = BDSTEP.x1 + 0.32, rz = BDSTEP.z0 + 0.25; k.cyl(0.16, 0.12, 0.34, rx, 0.17, rz, 0x5a5d60, 14); k.cyl(0.015, 0.018, 0.75, rx, 0.7, rz, 0x6a5040, 6); k.parts.push(part(new THREE.IcosahedronGeometry(0.24, 1), 0x2f5a26, [rx, 1.18, rz]));
      for (let i = 0; i < 9; i++) k.parts.push(part(sph(0.04, 8, 6), i % 3 ? 0xf4e8b0 : 0xf8f0d0, [rx + Math.cos(i * 2.3) * 0.2, 1.18 + Math.sin(i * 1.7) * 0.16, rz + Math.sin(i * 2.3) * 0.2]));
      k.blockers.push({ x0: rx - 0.18, x1: rx + 0.18, z0: rz - 0.18, z1: rz + 0.18, y1: 1.4 }); }));
    { const lx = HX1 - 1.2, lz = HZ0 - 0.015; if (!stand(k, 'op-steplight', lx, 0.45, HZ0 - SKIN, Math.PI, { out: true })) { k.box(0.12, 0.06, 0.02, lx, 0.45, lz, 0x1a1b1d); k.box(0.08, 0.02, 0.012, lx, 0.44, lz - 0.012, 0xfff0d0); } k.lamp(lx, 0.44, lz - 0.02, 0xfff0d0, 0.0, true); } await step();
    // on the deck: a charcoal rattan sofa (covered for winter) and its table on the end strip, pots with clipped bay
    // balls by the front door, a lit reindeer
    // a GREY CORNER SOFA in the deck's front corner (along the front glass and back along the end), its grey table
    deckSofa = await KR2.cornerSofa({ k, loose }, x1 - 0.1, z1 - 0.1, FL, { la: 2.3, lb: 1.7 }); await step();
    note('SANDY BAY SOCIAL: SUMMER BBQS AT JOAN\'S (BRING YOUR OWN CHAIR)', 0.5, 0.22, deckSofa.tx, FL + deckSofa.th + 0.004, deckSofa.tz, [-Math.PI / 2, 0, 0], '#5ec8c8', '#ffffff', 34); await step();
    for (const [x, z] of [[FD.x0 - 0.42, HZ1 + 0.36], [FD.x1 + 0.45, HZ1 + 0.36]]) instead(k, 'op-baytree', [x, FL, z, x < FDX ? 0.25 : -0.3, { out: true, sway: { by: 0.012, leaves: 0.005, from: 0.85 } }], () => loose('furniture', 'a bay tree in a pot', 10, () => { k.cyl(0.24, 0.2, 0.5, x, FL + 0.25, z, 0x3a3c40, 12); k.cyl(0.02, 0.02, 0.5, x, FL + 0.75, z, 0x5a4030, 5); k.parts.push(part(new THREE.IcosahedronGeometry(0.3, 1), 0x2f5a26, [x, FL + 1.15, z])); k.blockers.push({ x0: x - 0.24, x1: x + 0.24, z0: z - 0.24, z1: z + 0.24, y1: FL + 1.4 });
      bulb(k, x + 0.12, FL + 1.2, z + 0.22, 0xffd890, 0.015, 0.05); bulb(k, x - 0.15, FL + 1.05, z + 0.18, 0xffd890, 0.015, 0.05); }));
    if (stand(k, 'op-planter', 2.9, FL, HZ1 + 0.32, 0, { out: true, sway: { by: 0.01, leaves: 0.005, from: 0.40 } })) k.blockers.push({ x0: 2.36, x1: 3.44, z0: HZ1, z1: HZ1 + 0.62, y1: FL + 0.5 });      // (a trough of winter flowers under the window)
    reindeer(k, DSTEP.x0 - 0.15, DSTEP.z1 + 1.15, 0.6, 0.8, 0, true);      // (by the decking stairs, on the lawn: clear of the corner sofa)
  }

  await step();
  // ======================================================== the plot: the drive (left), the path to the decking stairs, the front lawn
  // NAN'S DRIVE (pale block paving), side hedge to home and road to back hedge, with a charcoal block edging round it
  T('paving', DRIVE.x0, HZ0, DRIVE.x1, L.ROAD.z0 - 0.15, 0.012, 0.007, 1);                                    // beside the home, out to the dropped kerb
  T('paving', DRIVE.x0, DRIVE.z0, DRIVE.xb, HZ0, 0.012, 0.007, 1);                                             // on past the back of the home, beside the sheds
  { const EDGE = 0x5d5e5c, e = (x0, z0, x1, z1) => R(x0, z0, x1, z1, 0.022, 0.011, EDGE);
    e(DRIVE.x0, DRIVE.z0, DRIVE.x0 + 0.1, L.ROAD.z0 - 0.15);                                                   // along the side hedge
    e(DRIVE.x0, DRIVE.z0, DRIVE.xb, DRIVE.z0 + 0.1);                                                           // across the back, at the hedge
    // (behind the home the drive runs right up to the house and the garden's paving: no grass strip)
    T('paving', DRIVE.xb, SHED.z1 + 0.1, SHED.x1 + 0.1, HZ0, 0.012, 0.0072, 1);                                                            // behind the home, between the sheds and the home: the drive | the garden
    e(DRIVE.x1 - 0.1, HZ1 + 0.03, DRIVE.x1, DPATH.z0); e(DRIVE.x1 - 0.1, DPATH.z1, DRIVE.x1, L.ROAD.z0 - 0.25);   // in front of the home: the drive | the front lawn (the path to the deck steps turns off it)
    e(DRIVE.x0, L.ROAD.z0 - 0.25, DRIVE.x1, L.ROAD.z0 - 0.15); }                                                 // at the dropped kerb
  T('slab', DRIVE.x1, DPATH.z0, DSTEP.x0 + 0.05, DPATH.z1, 0.012, 0.006, 1.2);                                // the path from the drive along the bedrooms' front to the decking stairs
  T('slab', PLOT.gate0, DECK.z1 + 0.1, PLOT.gate1, L.ROAD.z0 - 0.15, 0.012, 0.006, 1.2);                       // the side path from Wave Road...
  T('slab', PLOT.gate0, L.HEDGE.z0 - 0.1, PLOT.gate1, DECK.z1 + 0.1, 0.012, 0.006, 1.2);                       // ...round to the back gate
  await step();
  // GREY BLOCK PAVING (like the drive) from the deck's back stairs, along the back of the home past the back door's
  // steps, round to the sheds' apron (all of it off the lawn: Fling the Family keeps its grass)
  // (the band along the back of the house, as the owner drew it: widest by the back door and out to the deck's stairs,
  // a little narrower along to the sheds; the lawn starts where it ends, still one clear rectangle for Fling)
  const PB = { xm: -1.5, zw: LAWN.z1, zn: HZ0 - 1.8 };
  T('paving', PB.xm, PB.zw, BDSTEP.x1 + 0.3, HZ0, 0.012, 0.0072, 1);
  T('paving', SHED.x1 + 0.1, PB.zn, PB.xm, HZ0, 0.012, 0.0072, 1);
  T('paving', BDSTEP.x0 - 0.3, BDSTEP.z0 - 1.0, PLOT.gate0, PB.zw, 0.012, 0.0072, 1);
  T('paving', SHED.x1 + 0.1, SHED.z1 + 0.1, SHED.x1 + 1.1, PB.zn, 0.012, 0.0072, 1);
  for (const [x0, z0, x1, z1] of [[SHED.x1 + 1.1, PB.zn - 0.06, PB.xm, PB.zn], [PB.xm - 0.06, PB.zw - 0.06, PB.xm, PB.zn], [PB.xm, PB.zw - 0.06, BDSTEP.x0 - 0.3, PB.zw], [BDSTEP.x0 - 0.36, BDSTEP.z0 - 1.06, BDSTEP.x0 - 0.3, PB.zw], [BDSTEP.x0 - 0.3, BDSTEP.z0 - 1.06, PLOT.gate0, BDSTEP.z0 - 1.0], [SHED.x1 + 1.1, SHED.z1 + 0.1, SHED.x1 + 1.16, PB.zn]]) R(x0, z0, x1, z1, 0.022, 0.011, 0x5d5e5c);
  // the back garden's ARTIFICIAL GRASS (even, short, bright), wall to hedge; a grey edging kerb along the hedges
  T('turf', DRIVE.xb, L.HEDGE.z1, PLOT.x1 - 0.35, HZ0, 0.008, 0.004, 2);
  R(DRIVE.xb, L.HEDGE.z1, PLOT.x1 - 0.35, L.HEDGE.z1 + 0.1, 0.05, 0.025, 0x8a8c8e); R(PLOT.x1 - 0.45, FLING ? SIDECUT : L.HEDGE.z1 + 0.1, PLOT.x1 - 0.35, HZ0 + 0.6, 0.05, 0.025, 0x8a8c8e);
  // Nan's car: a dark grey Nissan Micra on the drive, nose toward the road, tucked over by the side hedge (2.3 m clear beside the home)
  // ...and the family's cars behind and in front of it: Karen's black Ford EcoSport, Jimmy's blue Nissan
  // (parked straight, one behind the other down the drive, about 1.3 m between them: room to walk between and round each)
  // (the remade ones, which you can drive: Nan's has the drive to itself, nose out, so it can get away; Karen's, Jimmy's and Paul's are at the kerb outside)
  if (!FLING && has(['captur', 'captur-in', 'ecosport', 'ecosport-in', 'juke', 'juke-in'])) { const RZ = L.ROAD.z0 + 1.06; park(k, 'captur', FAMCARS.captur, DRIVE.x0 + 1.9, 3.9, 0); park(k, 'ecosport', FAMCARS.ecosport, -3.7, RZ, Math.PI / 2); park(k, 'juke', FAMCARS.juke, 4.7, RZ, Math.PI / 2);
    if (has(['bmw', 'bmw-in'])) park(k, 'bmw', FAMCARS.bmw, 10.65, RZ, Math.PI / 2);      // (Paul's: the end of the row, short of next door's drive)
    // where they can go: her drive, and every road, drive and car park there is (bay.road)
    { const sx = DRIVE.x0 + 0.28; if (!stand(k, 'op-stake', sx, 0, 5.3, Math.PI / 2, { out: true })) k.box(0.04, 0.95, 0.04, sx, 0.47, 5.3, 0x5a4030); note('NAN\'S CAR. (SHE WALKS EVERYWHERE. IT\'S FOR THE BIG SHOP.)', 0.6, 0.14, sx + 0.03, 1.0, 5.3, Math.PI / 2, '#ffffff', '#2b2d30', 34); }
    k.roads = [{ x0: DRIVE.x0 + 0.5, x1: DRIVE.x1 - 0.05, z0: -7, z1: L.ROAD.z0 + 1 }]; }
  else { { const cx = DRIVE.x0 + 1.9; CARS.ecosport(k, cx, 4.9, 0, { plate: 'K4REN' }); await step(); nissan(scene, k, cx, -5.55, 0, { color: 0x1f4fa8, plate: 'J1MMY' }); await step(); }
  { const cx = DRIVE.x0 + 1.9, cz = -0.37; nissan(scene, k, cx, cz, 0, { color: 0x5d6168, plate: 'NAN 7' }); await step();
    note('NAN\'S CAR. (SHE WALKS EVERYWHERE. IT\'S FOR THE BIG SHOP.)', 0.6, 0.14, cx + 0.86, 1.0, cz - 0.4, Math.PI / 2, '#ffffff', '#2b2d30', 34); } }
  await step();
  // the front lawn: a light-up reindeer pair, Santa's sign, little solar lights along the path
  reindeer(k, PX(3.6), FRONTZ - 0.3, 0.6, 0.85, 0, true); await step(); reindeer(k, PX(5.0), FRONTZ - 0.15, -0.3, 0.7, 0, true);
  { const sz = FRONTZ - 0.1; if (!stand(k, 'op-santapost', PX(7.0), 0, sz, 0, { out: true })) k.box(0.05, 1.0, 0.05, PX(7.0), 0.5, sz, 0x5a4030); await step(); sign('SANTA PLEASE STOP HERE (NAN HAS BEEN VERY GOOD. MOSTLY.)', 0.8, 0.4, PX(7.0), 1.05, sz + 0.03, 0.0, { bg: '#c8102e', fg: '#fff', border: '#ffd84a', size: 44 }); await step(); }
  for (let x = DRIVE.x1 + 0.4; x < DSTEP.x0 - 0.2; x += 0.7) { const z = DPATH.z1 + 0.12, md = stand(k, 'op-solar', x, 0, z, x * 7, { out: true, turn: [0.03 * Math.sin(x * 9), 0, 0.04 * Math.cos(x * 5)] }); if (!md) { k.cyl(0.012, 0.012, 0.3, x, 0.15, z, 0x2a2a2a, 5); k.cyl(0.04, 0.035, 0.05, x, 0.32, z, 0x2a2a2a, 8); } bulb(k, x, md ? 0.265 : 0.3, z, 0xfff2d0, 0.022, 0.12); }
  // the back garden: grass again (a big clear lawn), the washing line off to the right, TWO GARDEN SHEDS in the back
  // left-hand corner by the drive, facing in toward the garden; hedges round it, the long back hedge with a little gate
  // at the side path (no home behind Nan: just the hedge, then the green)
  const hedge = (x0, z0, x1, z1, h = 1.1, key = 'hedge') => { T(key, x0, z0, x1, z1, h, h / 2, 1); k.blockers.push({ x0, x1, z0, z1, y1: h }); hedgeShell(k, x0, z0, x1, z1, h, key === 'laurel' ? { cols: [0x3e7a2a, 0x4a8a30, 0x56963a, 0x346c24, 0x60a040], leaf: 0.1 } : {}); };      // (HIGH / ULTRA: a leafy outline: outdoor.js)
  hedge(PLOT.x0 + 0.4, L.HEDGE.z0, PLOT.gate0, L.HEDGE.z1, 1.6, 'laurel'); hedge(PLOT.gate1, L.HEDGE.z0, FLING ? XLAWN.x1 + 0.5 : PLOT.x1, L.HEDGE.z1, 1.6, 'laurel');     // (tall glossy laurel along her garden)
  hedge(PLOT.x0, L.HEDGE.z0, PLOT.x0 + 0.4, L.ROAD.z0 - 0.6, 0.95); hedge(PLOT.x1 - 0.35, FLING ? SIDECUT : L.HEDGE.z1, PLOT.x1, -3.3, 1.9, 'laurel');     // down each side of her garden
  if (FLING) { T('turf', PLOT.x1 - 0.35, L.HEDGE.z1, XLAWN.x1, SIDECUT, 0.008, 0.004, 2);                              // the lawn on past the side hedge, behind next door
    R(PLOT.x1 - 0.35, L.HEDGE.z1, XLAWN.x1, L.HEDGE.z1 + 0.1, 0.05, 0.025, 0x8a8c8e); R(PLOT.x1 - 0.35, SIDECUT - 0.1, XLAWN.x1, SIDECUT, 0.05, 0.025, 0x8a8c8e);
    hedge(XLAWN.x1, L.HEDGE.z1, XLAWN.x1 + 0.5, SIDECUT, 1.6, 'laurel'); }                                          // (a laurel across its far end)
  { const gz = (L.HEDGE.z0 + L.HEDGE.z1) / 2;                                                                       // the gate: two posts, a slatted grey gate swung open
    instead(k, 'op-gatepost', [[PLOT.gate0 + 0.05, 0, gz, 0.0, { out: true }], [PLOT.gate1 - 0.05, 0, gz, Math.PI, { out: true }]], () => { for (const x of [PLOT.gate0 + 0.05, PLOT.gate1 - 0.05]) k.box(0.1, 1.15, 0.1, x, 0.575, gz, 0x4a4c50, { block: true }); });
    if (!stand(k, 'op-gate', PLOT.gate1 - 0.13, 0.04, gz - 0.07, Math.PI / 2 - 0.06, { out: true })) { for (let i = 0; i < 7; i++) k.box(0.13, 0.95, 0.03, PLOT.gate1 - 0.12, 0.55, gz - 0.12 - i * 0.15, 0x6a6c70);
    for (const y of [0.25, 0.85]) k.box(0.05, 0.07, 1.05, PLOT.gate1 - 0.1, y, gz - 0.6, 0x55575b); }
    stand(k, 'op-robin', PLOT.gate0 + 0.05, 1.152, gz, Math.PI + 0.5, { k: 1.1, out: true });      // (a robin's come to see what's going on)
    k.blockers.push({ x0: PLOT.gate1 - 0.16, x1: PLOT.gate1 - 0.06, z0: gz - 1.15, z1: gz - 0.05, y1: 1.0 }); }
  await step();
  // THE SHEDS: two modern grey composite garden sheds side by side, their doors and windows on the garden side (+x),
  // apex roofs (charcoal felt) with the gable over the door, on a slab base; a paved apron in front of them
  { const shed = (x0, x1, z0, z1, txt, wr) => {
      const eh = 1.95, rise = 0.42, zm = (z0 + z1) / 2, w = z1 - z0, d = x1 - x0, WALL = 0x6c7177, GROOVE = 0x5e6368, TRIM = 0x2e3135, ROOFC = 0x34373b, DOORC = 0x575c62;
      R(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, 0.08, 0.04, 0xa4a29b, { collide: true });                              // the slab base
      // (WALK-IN: hollow right through, thin walls with blockers, a boarded floor, a light; the door's the way in)
      const T2 = 0.05, xi = x0 + T2, dz = zm - w * 0.17, dw = 0.82, wz = zm + w * 0.3, M = has(['op-shed', 'op-batten']);
      instead(k, 'op-shed', [(x0 + x1) / 2, 0.08, zm, Math.PI / 2, { out: true }], () => {      // (the remade shed: boarded inside and out, felt shingles, open up to the roof)
      k.box(T2, eh, w, x0 + T2 / 2, 0.08 + eh / 2, zm, WALL); k.blockers.push({ x0, x1: x0 + T2, z0, z1, y1: 2.4, hard: true });
      for (const [za, zb] of [[z0, z0 + T2], [z1 - T2, z1]]) { k.box(d, eh, T2, (x0 + x1) / 2, 0.08 + eh / 2, (za + zb) / 2, WALL); k.blockers.push({ x0, x1, z0: za, z1: zb, y1: 2.4, hard: true }); }
      for (const [xa, xb2, za, zb] of [[x0 + T2, x1, z0 + T2, z1 - T2]]) { k.box(xb2 - xa, 0.012, zb - za, (xa + xb2) / 2, 0.086, (za + zb) / 2, 0x7a6248); for (let z = za + 0.12; z < zb; z += 0.12) k.box(xb2 - xa, 0.002, 0.004, (xa + xb2) / 2, 0.093, z, 0x5a4634); }
      k.box(d - 0.1, 0.02, w - 0.1, (x0 + x1) / 2, 0.08 + eh - 0.01, zm, 0x3a3d40); k.box(d - 0.1, 0.006, 0.08, (x0 + x1) / 2, 0.08 + eh - 0.02, zm, 0x8a8e92);
      k.box(0.012, eh - 0.3, w - 0.12, x0 + T2 + 0.006, 0.08 + eh / 2, zm, 0x4a4e52);
      for (let z = z0 + 0.15; z < z1 - 0.05; z += 0.15) for (const x of [x0 - 0.006, x1 + 0.006]) if (x < x1 || (Math.abs(z - dz) > dw / 2 + 0.04 && Math.abs(z - wz) > 0.31)) k.box(0.012, eh - 0.08, 0.014, x, 0.08 + eh / 2, z, GROOVE);   // the cladding's grooves, front and back
      for (let x = x0 + 0.15; x < x1 - 0.05; x += 0.15) for (const z of [z0 - 0.006, z1 + 0.006]) k.box(0.014, eh - 0.08, 0.012, x, 0.08 + eh / 2, z, GROOVE);
      for (const xf of [x0, x1]) { const g = new THREE.BufferGeometry(), y0 = 0.08 + eh, xx = xf === x1 ? xf + 0.002 : xf - 0.002;
        g.setAttribute('position', new THREE.Float32BufferAttribute(xf === x1 ? [xx, y0, z1, xx, y0, z0, xx, y0 + rise, zm] : [xx, y0, z0, xx, y0, z1, xx, y0 + rise, zm], 3)); g.computeVertexNormals(); k.parts.push(part(g, WALL)); }
      const half = w / 2 + 0.1, slope = Math.atan2(rise, w / 2), len = half / Math.cos(slope);
      for (const s of [-1, 1]) k.box(d + 0.3, 0.05, len, (x0 + x1) / 2 + 0.05, 0.08 + eh + rise / 2 + 0.03, zm + s * (len / 2) * Math.cos(slope), ROOFC, { rot: [s * slope, 0, 0] });
      for (const s of [-1, 1]) k.box(0.04, 0.1, len, x1 + 0.2, 0.08 + eh + rise / 2, zm + s * (len / 2) * Math.cos(slope), TRIM, { rot: [s * slope, 0, 0] });     // the bargeboards over the door
      for (const x of [x0, x1]) for (const z of [z0, z1]) k.box(0.05, eh, 0.05, x, 0.08 + eh / 2, z, TRIM);
      // the door (a tall single door, a black T-hinge, a handle and lock) and a window beside it, both facing the garden
      // the front wall round the doorway, the frame; THE DOOR on its hinges (tap it / grab its handle to open it)
      k.box(0.05, eh, dz - dw / 2 - z0, x1 - 0.025, 0.08 + eh / 2, (z0 + dz - dw / 2) / 2, WALL); k.box(0.05, eh, z1 - dz - dw / 2, x1 - 0.025, 0.08 + eh / 2, (z1 + dz + dw / 2) / 2, WALL);
      k.blockers.push({ x0: x1 - 0.05, x1: x1 + 0.05, z0, z1: dz - dw / 2, y1: 2.4, hard: true }, { x0: x1 - 0.05, x1: x1 + 0.05, z0: dz + dw / 2, z1, y1: 2.4, hard: true }); k.box(0.05, eh - 1.84, dw, x1 - 0.025, 0.08 + 1.84 + (eh - 1.84) / 2, dz, WALL);
      k.box(0.06, 1.86, 0.05, x1 + 0.03, 0.08 + 0.93, dz - dw / 2, TRIM); k.box(0.06, 1.86, 0.05, x1 + 0.03, 0.08 + 0.93, dz + dw / 2, TRIM); k.box(0.06, 0.05, dw + 0.1, x1 + 0.03, 0.08 + 1.84, dz, TRIM);
      k.box(0.05, 0.62, 0.5, x1 + 0.02, 0.08 + 1.35, wz, TRIM); k.box(0.055, 0.52, 0.4, x1 + 0.022, 0.08 + 1.35, wz, 0x7f97a8); k.box(0.06, 0.03, 0.4, x1 + 0.03, 0.08 + 1.35, wz, TRIM);
      k.box(0.1, 0.03, 0.56, x1 + 0.06, 0.08 + 1.03, wz, TRIM); });
      if (M) { const lx = (x0 + x1) / 2, ly = 0.08 + eh + 0.37; stand(k, 'op-batten', lx, ly, zm, 0); k.lamp(lx, ly - 0.105, zm, 0xfff0d0, 0.012, false); for (const s of [-0.22, -0.11, 0, 0.11, 0.22]) k.halo(lx + s, ly - 0.12, zm, 0.26, 0xfff0d0); k.light(lx, ly - 0.3, zm, 0xffeccc, 1.5, 3.4, 0, 3.2); } else k.lamp((x0 + x1) / 2, 0.08 + eh - 0.06, zm, 0xfff0d0, 0.04, true);      // (and it lights the place: it was gloomy in here by day)
      const door = GD.shedDoor(scene, txt.split(':')[0].toLowerCase(), x1, dz - dw / 2 + 0.01, dw - 0.02, 0.08); doors.push(door); void DOORC;
      { const lb = k.label(txt, 0.6, 0.2, [x1 + 0.058, 0.08 + 1.35, dz], [0, Math.PI / 2, 0], { bg: '#fffbe8', fg: '#222', border: null, size: 30 }); door.group.attach(lb); }
      if (wr && has('wreath')) { const s = sizeOf('wreath'), q = 0.33 / s[0]; stand(k, 'wreath', x1 + 0.05 + s[2] * q / 2, 0.08 + 1.98 - 0.165, wz, Math.PI / 2, { k: q, out: true }); } else if (wr) wreath(k, x1 + 0.03, 0.08 + 1.98, wz, 1, 0.11);
      return { dz, xi, x0, x1, z0, z1, zm };
    };
    const s1 = shed(SHED.x0, SHED.x1, SHED.z0, SHED.zm - 0.05, "SHED 1: THE DRINKS FRIDGE (AND GRANDAD'S TOOLS). SHUT THE DOOR.", false); await step();
    const s2 = shed(SHED.x0, SHED.x1, SHED.zm + 0.05, SHED.z1, "SHED 2: NAN'S CHRISTMAS DECORATIONS (ALL OF THEM, SINCE 1974)", true); await step();
    // THE DRINKS FRIDGE against the BACK wall of shed 1 (walk in and fetch them: Coke Zero, J2O, lemonade, lager); shed
    // bits round the edges, a clear way in from the door to the back (the shelves on the far side, the tools flat on the near wall)
    const shedBits = (sh, kind) => { const { x0, x1, z0, z1, dz } = sh, sx0 = x0 + 0.05, zf = z1 - 0.05, sd = 0.32, BR = 0x8a6a48;
      // shelves down the far side wall (from the back to near the door)
      const sa = kind === 'drinks' ? sx0 + 0.62 : sx0 + 0.02, sb = x1 - 0.12;
      if (!stand(k, kind === 'drinks' ? 'op-shelf-tools' : 'op-shelf-deco', (sa + sb) / 2, 0.092, zf - 0.16, Math.PI)) {
      for (const y of [0.5, 0.95, 1.4]) k.box(sb - sa, 0.02, sd, (sa + sb) / 2, y, zf - sd / 2, BR); for (const x of [sa + 0.01, sb - 0.01]) k.box(0.03, 1.5, 0.03, x, 0.83, zf - sd + 0.02, 0x5a4634);
      for (let i = 0; i < 9; i++) { const x = sa + 0.18 + (i % 3) * (sb - sa - 0.36) / 2, y = [0.5, 0.95, 1.4][Math.floor(i / 3)] + 0.01, kd = (i * 7) % 4;
        if (kind === 'drinks') { if (kd === 0) k.cyl(0.08, 0.08, 0.16, x, y + 0.08, zf - 0.16, [0x2a5aa8, 0xb81e1e, 0xd8b030][i % 3], 12); else if (kd === 1) { k.box(0.22, 0.16, 0.2, x, y + 0.08, zf - 0.15, 0xc8b08a); KR2.boxDetail(k, x, y + 0.08, zf - 0.15, zf - 0.25, 0.22, 0.16, -1); } else if (kd === 2) k.cyl(0.05, 0.06, 0.24, x, y + 0.12, zf - 0.15, 0x3a7a3a, 10); else { k.box(0.18, 0.1, 0.22, x, y + 0.05, zf - 0.15, 0xc8102e); k.box(0.18, 0.012, 0.222, x, y + 0.085, zf - 0.15, 0x8a0a1a); k.box(0.03, 0.03, 0.03, x, y + 0.11, zf - 0.15, 0x1a1a1a); } }
        else { k.box(0.3, 0.26, 0.26, x, y + 0.13, zf - 0.16, 0xc8b08a); KR2.boxDetail(k, x, y + 0.13, zf - 0.16, zf - 0.29, 0.3, 0.26, -1, [0xc8102e, 0x1e5a2a, 0xd4af37, 0xf4f0e6][i % 4]); } } }
      k.blockers.push({ x0: sa, x1: sb, z0: zf - sd, z1: zf, y1: 1.5 });
      // tools hung flat on the near wall: a spade, a rake, a broom (and in shed 2, the folded deckchairs leant there)
      const zn = z0 + 0.07;
      if (kind === 'drinks') { for (const [x, h, col] of [[sx0 + 0.75, 1.2, 0x6a4a2a], [sx0 + 0.95, 1.3, 0x7a5a32], [sx0 + 1.15, 1.25, 0x5a3a20]]) loose('object', ['a spade', 'a rake', 'a garden fork'][Math.round((x - sx0 - 0.75) / 0.2)], 1.6, () => { k.box(0.03, h, 0.025, x, 0.15 + h / 2, zn, col); k.box(0.18, 0.2, 0.012, x, 0.18, zn + 0.01, 0x8a8e92); }); if (!stand(k, 'op-toolrail', sx0 + 1.07, 1.0, z0 + 0.05, 0)) k.box(0.6, 0.03, 0.03, sx0 + 0.95, 1.55, zn - 0.01, 0x2a2c2e); }
      else instead(k, 'op-deckchairs', [sx0 + 1.0, 0.092, z0 + 0.052, 0], () => { for (let i = 0; i < 3; i++) loose('furniture', 'a deckchair', 3, () => KR2.foldedDeckchair(k, sx0 + 1.0, zn + 0.06 + i * 0.1, [0x2a5aa8, 0xc8102e, 0x2a8a4a][i], 0.06, 0.095)); });
      k.blockers.push({ x0: sx0 + 0.6, x1: sx0 + 1.3, z0, z1: z0 + 0.14, y1: 1.4 });
      // the mower (shed 1) or the bike (shed 2) under the far shelves' end by the door
      if (kind === 'drinks') instead(k, 'mower', [x1 - 0.5, 0.08, zf - 0.27, -Math.PI / 2], () => loose('furniture', 'the lawnmower', 18, () => { const mx = x1 - 0.46, mz = zf - 0.27; k.box(0.36, 0.22, 0.32, mx, 0.25, mz, 0x2a8a3a); k.box(0.3, 0.05, 0.3, mx, 0.38, mz, 0x1e1e1e); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.07, 0.07, 0.04, mx + sx * 0.14, 0.15, mz + sz * 0.16, 0x111111, 10); }));
      else if (has('bike')) { const bz = zf - sd - 0.25; stand(k, 'bike', sx0 + 0.85, 0.092, bz, Math.PI); k.blockers.push({ x0: sx0 + 0.11, x1: sx0 + 1.59, z0: bz - 0.1, z1: zf - sd, y1: 1.0 }, { x0: sx0 + 0.32, x1: sx0 + 0.62, z0: bz - 0.26, z1: bz, y1: 1.0 }); }      // (its whole length, and its handlebars sticking out)
      else instead(k, 'bike', [sx0 + 0.85, 0.092, zf - sd - 0.25, Math.PI], () => loose('furniture', 'a bike', 12, () => { const bx = sx0 + 0.85, bz = zf - sd - 0.05; for (const dx of [-0.42, 0.42]) { const t = new THREE.TorusGeometry(0.3, 0.02, 6, 24); k.parts.push(part(t, 0x151515, [bx + dx, 0.41, bz])); k.parts.push(part(new THREE.TorusGeometry(0.29, 0.004, 4, 24), 0xc8ccd0, [bx + dx, 0.41, bz])); }
        k.box(0.86, 0.03, 0.02, bx, 0.62, bz, 0xc8102e, { rot: [0, 0, 0.1] }); k.box(0.02, 0.4, 0.02, bx - 0.15, 0.6, bz, 0xc8102e, { rot: [0, 0, 0.5] }); k.box(0.02, 0.4, 0.02, bx + 0.25, 0.6, bz, 0xc8102e, { rot: [0, 0, -0.2] }); k.box(0.2, 0.04, 0.08, bx - 0.25, 0.85, bz, 0x111111); k.box(0.02, 0.02, 0.4, bx + 0.32, 0.95, bz - 0.2, 0x2a2c2e);
        k.blockers.push({ x0: bx - 0.75, x1: bx + 0.75, z0: bz - 0.06, z1: bz + 0.06, y1: 1.0 }); }));
    };
    { const f = GD.drinksFridge(k, scene, s1.x0 + 0.06, s1.dz, 0.1); await step(); doors.push(f.door); drinksSpot = { x: s1.x0 + 0.95, y: 0.6, z: s1.dz }; fixedSpawns.push(...f.spots); shedBits(s1, 'drinks'); } await step();
    shedBits(s2, 'deco'); await step();
    // (the wreath sits in shed 2's door's own plane, turned to face the garden)
    T('paving', SHED.x1 + 0.1, SHED.z0 - 0.1, SHED.x1 + 1.1, SHED.z1 + 0.1, 0.012, 0.0072, 1);
    lightString(k, [[SHED.x1 + 0.25, 0.08 + 1.9, SHED.z0], [SHED.x1 + 0.25, 0.08 + 1.9, SHED.z1]], { spacing: 0.22, sag: 0.06, colors: MULTI, halo: 0.07, wire: null });
    instead(k, 'wheelie-bin', [HX0 + 0.8, 0, HZ0 - 0.4, Math.PI, { out: true }], () => loose('furniture', 'the wheelie bin', 12, () => KR2.wheelieBin(k, HX0 + 0.8, HZ0 - 0.4, Math.PI))); k.blockers.push({ x0: HX0 + 0.45, x1: HX0 + 1.15, z0: HZ0 - 0.8, z1: HZ0 - 0.02, y1: 1.1 }); }        // the wheelie bin, against the back of the home by the drive (was: the gas bottles' cover, against the back of the home by the drive
  await step();
  if (!FLING) { const x = LAWN.x1 + 1.5, z = (LAWN.z0 + LAWN.z1) / 2; instead(k, 'washing-line-silver', [x, 0, z, -0.3, { out: true }], () => { k.cyl(0.05, 0.05, 1.8, x, 0.9, z, 0xc8ccd0, 8); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3; k.box(1.3, 0.025, 0.025, x + Math.cos(a) * 0.65, 1.75, z + Math.sin(a) * 0.65, 0xc8ccd0, { rot: [0, -a, 0] }); } }); k.blockers.push({ x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1, y1: 1.8 }); }
  // a few neat round bushes and a cordyline or two along the plot's edges (Canvey's palm trees)
  const cordyline = (x, z, h = 1.6) => { const two = h > 1.8, q = two ? h / 2.0 : h / 1.6; k.blockers.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, y1: h + 0.5 }); if (stand(k, two ? 'op-palm-2' : 'op-palm-1', x, 0, z, x * 3.1 + z, { k: q, out: true, sway: { by: 0.07, leaves: 0.016, from: 0.9 * q } })) return;
    k.cyl(0.07, 0.1, h, x, h / 2, z, 0x6a5440, 6); for (let i = 0; i < 16; i++) { const a = i * 2.4, e = 0.2 + (i % 4) * 0.35; const g = new THREE.ConeGeometry(0.035, 0.75, 3); g.translate(0, 0.37, 0); g.rotateZ(e); g.rotateY(a); windy({ sway: 0.06, flutter: 0.018, base: h - 0.7, h: 1.4 }, () => k.parts.push(part(g, i % 2 ? 0x4a6a2a : 0x5a7a34, [x, h, z]))); } };
  cordyline(DRIVE.x1 + 0.45, DPATH.z1 + 0.75); cordyline(DECK.x1 - 1.5, FRONTZ - 0.1, 1.9); cordyline(22.0, 6.6, 2.1); cordyline(-15.0, 4.5, 1.7);
  for (const [x, z, r] of [[HX0 + 2.4, DPATH.z1 + 0.6, 0.35], [HX0 + 1.3, DPATH.z1 + 0.55, 0.3], [DECK.x1 - 3.7, FRONTZ - 0.2, 0.32], [8.0, HZ0 - 0.45, 0.3], [-3.0, HZ0 - 0.45, 0.28]]) { const b = 1 + Math.round(Math.abs(x) * 3 + r * 100) % 3, bs = has('op-shrub-' + b) && sizeOf('op-shrub-' + b); if (bs) stand(k, 'op-shrub-' + b, x, 0, z, x * 2.3, { k: r * 2.45 / bs[0], out: true, sway: true }); else if (LEAFY_HI) leafBush(k, x, r * 0.8, z, r * 1.15, { sy: 0.78, base: 0, h: r * 1.7, cols: [0x2e5a22, 0x3a6a2a, 0x46782f, 0x2a5220, 0x52843a] }); else windy({ sway: 0.025, flutter: 0.006, base: 0, h: r * 1.6 }, () => k.parts.push(part(new THREE.IcosahedronGeometry(r, 1), 0x3a6a2a, [x, r * 0.8, z], [0, 0, 0], [1.2, 0.85, 1.2]))); k.blockers.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y1: r * 1.5 }); } await step();
  // THE GREEN behind Nan's hedge: clear grass along Pebble Road, a bench at its far end, a tree, the green's own sign
  { const bx = GREEN.x1 + 0.5, bz = (GREEN.z0 + GREEN.z1) / 2; if (!stand(k, 'op-bench', bx + 0.05, 0, bz, -Math.PI / 2, { out: true })) { for (const s of [-1, 1]) k.box(0.5, 0.45, 0.06, bx, 0.23, bz + s * 0.8, 0x1e1f21); for (let i = 0; i < 4; i++) k.box(0.1, 0.03, 1.7, bx - 0.15 + i * 0.12, 0.46, bz, 0x2e2f31); }
    k.blockers.push({ x0: bx - 0.3, x1: bx + 0.3, z0: bz - 0.85, z1: bz + 0.85, y1: 0.9 }); k.seats.push({ x: bx, z: bz - 0.4, yaw: -Math.PI / 2, h: 0.47 }, { x: bx, z: bz + 0.4, yaw: -Math.PI / 2, h: 0.47 });
    { const sx = PLOT.gate1 + 1.4, sz = L.HEDGE.z0 - 0.35, tex = TX.parkSignTex(['The Green', 'NO BALL GAMES. (FAMILY FLINGING: ASK JOAN.)'], { bg: '#4a4e55' });   // just through the gate
      for (const d of [-1, 1]) k.label('green', 1.2, 0.4, [sx, 1.0, sz + d * 0.03], [0, d > 0 ? 0 : Math.PI, 0], { tex });
      if (!stand(k, 'op-greenframe', sx, 0, sz, 0, { out: true })) for (const x of [sx - 0.45, sx + 0.45]) k.box(0.05, 1.0, 0.05, x, 0.5, sz, 0x26282a); k.blockers.push({ x0: sx - 0.6, x1: sx + 0.6, z0: sz - 0.1, z1: sz + 0.1, y1: 1.2 }); }
    const tx = GREEN.x1 + 1.6, tz = L.HEDGE.z0 - 1.4;
    const tree = stand(k, 'op-tree-2', tx, 0, tz, 1.1, { k: 1.05, out: true, sway: { by: 0.10, leaves: 0.012, from: 2.0 } }); if (!tree) k.cyl(0.12, 0.18, 2.4, tx, 1.2, tz, 0x7a6a5a, 7); if (tree); else if (LEAFY_HI) leafBush(k, tx, 3.2, tz, 1.45, { sy: 1.08, base: 0, h: 4.7, sway: 0.08, flutter: 0.01, cols: [0x3e5e2a, 0x4a6a32, 0x56763a, 0x34522a, 0x5e7e40] }); else windy({ sway: 0.07, flutter: 0.008, base: 0, h: 4.7 }, () => k.parts.push(part(new THREE.IcosahedronGeometry(1.4, 1), 0x4a6a32, [tx, 3.2, tz], [0, 0, 0], [1, 1.1, 1]))); k.blockers.push({ x0: tx - 0.2, x1: tx + 0.2, z0: tz - 0.2, z1: tz + 0.2, y1: 3 }); }
  await step();
  // THE BACK DOOR'S STEPS: wide pale steps (a landing at the door, three treads down to the paving), a black railing with
  // glass either side; the garden hose on its reel to the right of them (as you face the house), an outdoor tap; a little
  // round bistro table for two on the paving beside them, a mug on it
  { const { x0, x1, z1, land } = BSTEP;
    instead(k, 'op-backsteps', [(x0 + x1) / 2, 0, z1, Math.PI, { out: true }], () => {
    R(x0, z1 - land, x1, z1, FL, FL / 2, C.STEP, { collide: true });
    for (let i = 0; i < 3; i++) { const h = FL * (3 - i) / 4, za = z1 - land - 0.3 * i; R(x0, za - 0.3, x1, za, h, h / 2, C.STEP, { collide: true }); k.box(x1 - x0, 0.012, 0.03, (x0 + x1) / 2, h + 0.001, za - 0.29, 0xb8b6b0); } });
    for (const x of [x0 + 0.03, x1 - 0.03]) { const zt = z1 - 0.15, zb = BSTEP.z0 + 0.05, yb = FL / 4;
      const H = k.handrail; if (H) { H.post(x, FL, zt, Math.PI / 2); H.post(x, FL, z1 - land, Math.PI / 2); H.post(x, yb, zb, Math.PI / 2); H.rail(x, FL + 0.99, z1 - land, x, FL + 0.99, zt + 0.02); H.rail(x, yb + 0.99, zb - 0.03, x, FL + 0.99, z1 - land); }
      else { k.box(0.045, 1.0, 0.045, x, FL + 0.5, zt, 0x1a1b1d); k.box(0.045, 1.0, 0.045, x, FL + 0.5, z1 - land, 0x1a1b1d); k.box(0.045, 1.0, 0.045, x, yb + 0.5, zb, 0x1a1b1d); }
      glassQuad([x, FL + 0.08, zt], [x, FL + 0.08, z1 - land], [x, FL + 0.95, z1 - land], [x, FL + 0.95, zt]);
      glassQuad([x, FL + 0.08, z1 - land], [x, yb + 0.08, zb], [x, yb + 0.95, zb], [x, FL + 0.95, z1 - land]);
      if (!H) k.box(0.05, 0.04, land - 0.15, x, FL + 1.0, (zt + z1 - land) / 2, 0x1a1b1d);
      const L2 = Math.hypot(z1 - land - zb, FL - yb); if (!H) k.box(0.05, 0.04, L2, x, (FL + yb) / 2 + 1.0, (z1 - land + zb) / 2, 0x1a1b1d, { rot: [-Math.atan2(FL - yb, z1 - land - zb), 0, 0] });
      k.blockers.push({ x0: x - 0.04, x1: x + 0.04, z0: BSTEP.z0, z1: z1 - 0.1, y1: FL + 1.0, hard: true }); }
    // the hose reel and the tap, on the wall to the right of the steps
    { const hx = x0 - (has('op-hose') ? 1.2 : 0.45), hz = HZ0 - 0.015; instead(k, 'op-hose', [hx, 0, HZ0 - SKIN, Math.PI, { out: true }], () => { k.box(0.06, 0.06, 0.04, hx + 0.2, 0.62, hz - 0.02, 0x8a8e92); k.cyl(0.02, 0.02, 0.06, hx + 0.2, 0.58, hz - 0.05, 0xb08a3a, 8); k.box(0.06, 0.012, 0.012, hx + 0.2, 0.66, hz - 0.06, 0x1a1a1a);
      k.box(0.05, 0.3, 0.08, hx, 0.42, hz - 0.04, 0x2a6a2a); k.parts.push(part(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 18).rotateX(Math.PI / 2), 0x2a6a2a, [hx, 0.42, hz - 0.12]));
      k.parts.push(part(new THREE.TorusGeometry(0.14, 0.022, 6, 22).rotateX(0), 0x3a8a3a, [hx, 0.42, hz - 0.12])); k.parts.push(part(new THREE.TorusGeometry(0.11, 0.022, 6, 20), 0x3a8a3a, [hx, 0.42, hz - 0.12]));
      k.box(0.03, 0.03, 0.12, hx + 0.12, 0.3, hz - 0.12, 0x2a6a2a, { rot: [0, 0, 0.6] }); k.blockers.push({ x0: hx - 0.2, x1: hx + 0.25, z0: hz - 0.2, z1: hz, y1: 0.7 }); }); }
    // the bistro table and two chairs, a mug
    { const tx = x1 + 1.05, tz = HZ0 - 1.25, M = 0x2a2c2e; if (!stand(k, 'op-bistro', tx, 0, tz, 0.5, { out: true })) { k.cyl(0.3, 0.3, 0.025, tx, 0.72, tz, M, 22); k.cyl(0.29, 0.29, 0.004, tx, 0.734, tz, 0x3a3c3e, 22); k.cyl(0.025, 0.025, 0.7, tx, 0.36, tz, M, 8); k.cyl(0.22, 0.24, 0.02, tx, 0.01, tz, M, 16); }
      if (!stand(k, 'op-mug', tx + 0.08, 0.736, tz - 0.05, 0.7, { out: true })) { k.cyl(0.04, 0.035, 0.09, tx + 0.08, 0.78, tz - 0.05, 0xf4f0e6, 12); k.cyl(0.034, 0.034, 0.004, tx + 0.08, 0.823, tz - 0.05, 0x6a4022, 12); }
      k.blockers.push({ x0: tx - 0.3, x1: tx + 0.3, z0: tz - 0.3, z1: tz + 0.3, y1: 0.75 }); k.spawns.push(new THREE.Vector3(tx - 0.08, 0.8, tz + 0.05));
      for (const s2 of [-1, 1]) instead(k, 'op-bistro-chair', [tx + s2 * 0.5, 0, tz, s2 > 0 ? -Math.PI / 2 - 0.12 : Math.PI / 2 + 0.16, { out: true }], () => loose('furniture', 'a bistro chair', 3, () => { const cx = tx + s2 * 0.5, cz = tz, ry = s2 > 0 ? -Math.PI / 2 : Math.PI / 2; k.cyl(0.19, 0.19, 0.02, cx, 0.46, cz, M, 16); for (const [lx, lz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) k.box(0.018, 0.46, 0.018, cx + lx, 0.23, cz + lz, M);
        k.box(0.02, 0.4, 0.34, cx + s2 * 0.17, 0.68, cz, M); for (let i = 0; i < 5; i++) k.box(0.022, 0.012, 0.32, cx + s2 * 0.17, 0.52 + i * 0.07, cz, 0x3a3c3e);
        k.blockers.push({ x0: cx - 0.2, x1: cx + 0.2, z0: cz - 0.2, z1: cz + 0.2, y1: 0.5 }); k.seats.push({ x: cx, z: cz, yaw: ry, h: 0.47 }); })); } }

  await step();
  // ======================================================== INSIDE (built at floor level, lifted on to the floor)
  let hostSeat, quizSeats = [], dinnerSeats = [], STASH, COATS = null, TREE, DOGBED, KETTLE, TVINFO, FRIDGE, ISLAND, LARDER, KCOUNTER, flame = null;
  const NAMES = ['NAN', 'KAREN', 'PAUL', 'TOMMY', 'CHARLI', 'LISA', 'MICHAEL', 'SOPHIE', 'JIMMY'];
  const TBL = { x: (XK + 0.05 + P1 - 0.06) / 2, z: 1.3, w: 0.95, d: 1.9, h: 0.76 };          // the kitchen table: running front to back (along z), six chairs, three a side
  await lift(FL, async () => {
    const XI0 = HX0 + WT, XI1 = HX1 - WT, ZI0 = HZ0 + WT, ZI1 = HZ1 - WT;       // the inside faces
    const DW = 0.05;      // half a partition
    const X = { k, W, T, glassQuad, glassTri, note, scene, loose, opener };                                 // (for the rooms built from the photos)
    const SL = { z0: ZI1 - 0.98, z1: ZI1 - 0.43, y0: 0.9, y1: 2.1 };               // the slatted opening in the entry's partition
    await step();
    // ---- floors, as the photos show them: light grey-beige oak wide planks through the kitchen-diner, the living room and
    // the front-door entry; grey oak HERRINGBONE in the inner hall (from the bathroom and bedroom doors, the airing
    // cupboard too); carpet in the bedrooms; light grey stone-effect vinyl in the bathrooms
    T('plank', P1, ZI0, XI1, ZI1, 0.02, 0.0, 2.4); T('carpetG', XI0, ZI0, XW, ZM, 0.02, 0.0, 0.5); T('carpet', XI0, ZM, XW, ZI1, 0.02, 0.0, 0.5);
    T('plank', XC1, ZI0, P1, ZI1, 0.02, 0.0, 2.4); T('herring', XW, ZE, XA, ZM, 0.02, 0.0, TX.HERRING_M); T('herring', XW, ZM, XBA, ZBA, 0.02, 0.0, TX.HERRING_M); T('plank', XBA, ZM, XC1, ZBA, 0.02, 0.0, 2.4);
    T('plank', XBA, ZBA, XC1, ZI1, 0.02, 0.0, 2.4); T('plank', XC0, ZI0, XC1, ZM, 0.02, 0.0, 2.4);
    T('bfloor', XW, ZI0, XC0, ZE, 0.021, 0.0, 1.5); T('bfloor', XA, ZE, XC0, ZM, 0.021, 0.0, 1.5); T('bfloor', XW, ZBA, XBA, ZI1, 0.021, 0.0, 1.5);
    await step();
    // THRESHOLD STRIPS (brushed metal) wherever one floor meets another, each on a straight line under a door or across the
    // hall where it opens into the entry (the herringbone is the inner hall; the planks run from the entry into the kitchen)
    { const TS = 0xb4b6b4, strip = (axis, c, a0, a1) => axis === 'z' ? k.box(0.035, 0.007, a1 - a0, c, 0.0135, (a0 + a1) / 2, TS) : k.box(a1 - a0, 0.007, 0.035, (a0 + a1) / 2, 0.0135, c, TS);
      strip('z', XBA, ZM + DW, ZBA - DW);                                            // inner hall | entry
      for (const d of [D.red, D.yel, D.ens]) strip('z', XW, d.z0, d.z1);             // the bedrooms, the en-suite
      strip('x', ZBA, D.bath.x0, D.bath.x1);                                         // the bathroom
      strip('z', XS, AC.z0, AC.z1); strip('z', P1, D.kl.z0, D.kl.z1); }              // the airing cupboard, the living room's doors
    await step();
    // ---- the walls inside: thin partitions (2.3 m, the vaulted rooms get a gable on top)
    const wall = (axis, c, a0, a1, holes, color, t = 0.1, h = IH) => {
      const seg = (s0, s1, y0, y1) => { if (s1 - s0 < 0.01 || y1 - y0 < 0.01) return; const len = s1 - s0, m = (s0 + s1) / 2, block = y0 < 0.3 && y1 > 1.5;
        axis === 'x' ? k.box(len, y1 - y0, t, m, (y0 + y1) / 2, c, color, { collide: true, block }) : k.box(t, y1 - y0, len, c, (y0 + y1) / 2, m, color, { collide: true, block });
        if (block) k.blockers[k.blockers.length - 1].hard = true; };      // (a short piece of wall is still a wall: never 'soft')
      let a = a0; for (const [s0, s1, y1] of holes.slice().sort((p, q) => p[0] - q[0])) { seg(a, s0, 0, h); seg(s0, s1, y1 ?? 2.05, h); a = s1; } seg(a, a1, 0, h);
    };
    await step();
    const skin = (axis, c, a0, a1, side, color, h = IH, y0 = 0) => axis === 'x' ? k.box(a1 - a0, h - y0, 0.006, (a0 + a1) / 2, y0 + (h - y0) / 2, c + side * 0.003, color) : k.box(0.006, h - y0, a1 - a0, c + side * 0.003, y0 + (h - y0) / 2, (a0 + a1) / 2, color);
    // a skin (or a tiled face) along a wall face, round its doorways (holes [a0, a1, lintel])
    const around = (a0, a1, holes, fn) => { let a = a0; for (const [s0, s1, y1 = 2.05] of holes.slice().sort((p, q) => p[0] - q[0])) { if (s0 > a + 0.005) fn(a, s0, 0); fn(s0, s1, y1); a = s1; } if (a1 > a + 0.005) fn(a, a1, 0); };
    const skinH = (axis, c, a0, a1, side, color, holes = []) => around(a0, a1, holes, (s0, s1, y0) => skin(axis, c, s0, s1, side, color, IH, y0));
    const tiles = (axis, c, a0, a1, side, holes = []) => around(a0, a1, holes, (s0, s1, y0) => { const p0 = side > 0 ? c : c - 0.01;
      axis === 'x' ? T('marbleB', s0, p0, s1, p0 + 0.01, IH - y0, y0 + (IH - y0) / 2, 1) : T('marbleB', p0, s0, p0 + 0.01, s1, IH - y0, y0 + (IH - y0) / 2, 1); });
    await step();
    const gableTop = (x, color, t = 0.12) => { const s = new THREE.Shape(); s.moveTo(-HZH, IH); s.lineTo(HZH, IH); s.lineTo(0, VAULT + 0.04); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); g.rotateY(Math.PI / 2); const q = part(g, color, [x, 0, ZC]); q.userData.paint = true; k.parts.push(q); };
    const hRed = [[D.ens.z0, D.ens.z1], [D.red.z0, D.red.z1]], hYel = [[D.yel.z0, D.yel.z1]];
    // the bedroom wing's spine (bedrooms | en-suite, hall, bathroom): the en-suite's door (from the red bedroom), the two bedroom doors off the hall
    wall('z', XW, ZI0, ZI1, [...hRed, ...hYel], PAINT.hall); await step();
    skinH('z', XW - DW, ZI0, ZM - DW, -1, PAINT.red, hRed); skinH('z', XW - DW, ZM + DW, ZI1, -1, PAINT.yel, hYel);
    tiles('z', XW + DW, ZI0, ZE - DW, 1, [[D.ens.z0, D.ens.z1]]);
    await step();
    // red bedroom | yellow bedroom: a deep red feature wall behind the red room's bed, mustard behind the yellow one's
    wall('x', ZM, XI0, XW - DW, [], PAINT.red); skin('x', ZM - DW, XWF, XW - DW, -1, PAINT.red); skin('x', ZM + DW, XWF, XW - DW, 1, PAINT.yelF);
    // the en-suite's wall along the hall, the shower's walls; the en-suite | kitchen wall (no airing cupboard: the hall's
    // wall carries on past the shower to the end of the fridge's recess, so the fridge is housed, its side never bare)
    wall('x', ZE, XW + DW, XA + DW, [], PAINT.hall); tiles('x', ZE - DW, XW + DW, XA + DW, -1);
    wall('z', XS, ZE - DW, ZM + DW, [[AC.z0, AC.z1, 2.05]], PAINT.hall);                       // the hall wall, the airing cupboard's door in it
    wall('z', XA, ZE - DW, ZM + DW, [], PAINT.hall); tiles('z', XA + DW, ZE, ZM - DW, 1);    // the cupboard | the shower
    await step();
    wall('x', ZM, XS - DW, XC1 + DW, [], PAINT.hall); tiles('x', ZM - DW, XA + DW, XC0 - DW, -1); skin('x', ZM - DW, XC0 + DW, XC1 + DW, -1, PAINT.kitchen);
    wall('z', XC0, ZI0, ZM - DW, [], PAINT.kitchen); tiles('z', XC0 - DW, ZI0, ZM - DW, -1);
    // (the tiled walls with a window in them: tiled round the window, not over it)
    const tilesWin = (c, a0, a1, side, [w0, w1], y0, y1) => { const p0 = side > 0 ? c : c - 0.01;
      tiles('x', c, a0, w0, side); tiles('x', c, w1, a1, side);
      T('marbleB', w0, p0, w1, p0 + 0.01, y0, y0 / 2, 1); T('marbleB', w0, p0, w1, p0 + 0.01, IH - y1, (y1 + IH) / 2, 1);
      for (const [x0, x1] of [[w0 - 0.01, w0], [w1, w1 + 0.01]]) T('marbleB', x0, side > 0 ? c - WT : c, x1, side > 0 ? c : c + WT, y1 - y0, (y0 + y1) / 2, 1);   // the reveals
      T('marbleB', w0, side > 0 ? c - WT : c, w1, side > 0 ? c : c + WT, 0.01, y1 + 0.005, 1); };
    await step();
    tilesWin(ZI0, XW + DW, XC0 - DW, 1, WB.ens, 1.45, 2.05);
    // the bathroom: its door off the hall (on the left as you walk in), its wall along the front-door corridor
    // (the main bathroom, from the photos: light grey stone tiles to 1.2 m with a chrome trim on three walls, plain walls
    // above; the bath wall full height in the darker grey tiles)
    wall('x', ZBA, XW + DW, XBA + DW, [[D.bath.x0, D.bath.x1]], PAINT.hall);
    wall('z', XBA, ZBA + DW, ZI1, [], PAINT.hall);
    await step();
    RM.tileBand(X, 'x', ZBA + DW, XW + DW, XBA - DW, 1, { holes: [[D.bath.x0 - 0.075, D.bath.x1 + 0.075]] });
    RM.tileBand(X, 'z', XW + DW, ZBA + DW, ZI1, 1);
    RM.tileBand(X, 'x', ZI1, XW + DW, XBA - DW, -1, { holes: [[...WF.bath, 0.85, 2.05], [...WF.bath2, 0.85, 2.05]] });
    RM.tileBand(X, 'z', XBA - DW, ZBA + DW, ZI1, -1, { y1: IH, key: 'tileD' });
    around(XW + DW, XBA - DW, [[D.bath.x0 - 0.075, D.bath.x1 + 0.075, 2.12]], (s0, s1, y0) => skin('x', ZBA + DW, s0, s1, 1, PAINT.bath, IH, Math.max(1.212, y0)));
    skin('z', XW + DW, ZBA + DW, ZI1, 1, PAINT.bath, IH, 1.212);
    await step();
    // THE PARTITION between the front-door entry and the dining end of the kitchen: a short return wall (its end faces the
    // dining area), a tall narrow SLATTED opening in it near the door, through which (and past its end) you see the table
    wall('z', XK, ZK, SL.z0, [], PAINT.kitchen); wall('z', XK, SL.z1, ZI1, [], PAINT.kitchen);
    k.box(0.1, SL.y0, SL.z1 - SL.z0, XK, SL.y0 / 2, (SL.z0 + SL.z1) / 2, PAINT.kitchen, { collide: true }); k.box(0.1, IH - SL.y1, SL.z1 - SL.z0, XK, (SL.y1 + IH) / 2, (SL.z0 + SL.z1) / 2, PAINT.kitchen, { collide: true });
    k.blockers.push({ x0: XK - 0.05, x1: XK + 0.05, z0: SL.z0, z1: SL.z1, y1: SL.y1, hard: true });
    skin('z', XK - DW, ZK, SL.z0, -1, PAINT.hall); skin('z', XK - DW, SL.z1, ZI1, -1, PAINT.hall); skin('z', XK - DW, SL.z0, SL.z1, -1, PAINT.hall, SL.y0); skin('z', XK - DW, SL.z0, SL.z1, -1, PAINT.hall, IH, SL.y1);
    k.box(0.1, IH, 0.1, XK, IH / 2, ZK, 0xf4f4f2);
    RM.slatScreen(X, XK, SL.z0, SL.z1, SL.y0, SL.y1, 0.1, rnd);
    await step();
    // P1 (kitchen | living room): a glazed door at the front end
    wall('z', P1, ZI0, ZI1, [[D.kl.z0, D.kl.z1, 2.1]], PAINT.kitchen, 0.12); skinH('z', P1 + 0.06, ZI0, ZI1, 1, PAINT.lounge, [[D.kl.z0, D.kl.z1, 2.1]]);
    gableTop(P1, PAINT.lounge); gableTop(XC1, PAINT.kitchen);
    // ---- ceilings: flat over the bedroom wing; vaulted (white tongue and groove) over the kitchen and living room, an oak beam
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(XC1 - XI0, ZI1 - ZI0).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xfff0f4, emissive: 0x5e5a58 })); if (finished()) ceiling(m.material); m.position.set((XI0 + XC1) / 2, IH, (ZI0 + ZI1) / 2); scene.add(m); }
    for (const s of [-1, 1]) { const x0 = XC1, x1 = XI1, za = ZC + s * HZH, zr = ZC, g = new THREE.BufferGeometry(), sl = Math.hypot(HZH, VAULT - IH);
      const pos = s < 0 ? [x0, IH, za, x1, IH, za, x1, VAULT, zr, x0, IH, za, x1, VAULT, zr, x0, VAULT, zr] : [x1, IH, za, x0, IH, za, x0, VAULT, zr, x1, IH, za, x0, VAULT, zr, x1, VAULT, zr];
      const uv = []; for (let i = 0; i < 6; i++) { const px = pos[i * 3], py = pos[i * 3 + 1]; uv.push(px, (py - IH) / (VAULT - IH) * sl); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
      W.geo('tng', g); }
    await step();
    k.box(XI1 - XC1, 0.22, 0.16, (XC1 + XI1) / 2, VAULT - 0.08, ZC, 0xf4f4f2);
    // skirting (white) round the rooms (gaps at the doorways: up to the architraves, where a door has them)
    const cased = new Set([D.red, D.yel, D.ens, D.kl, AC].map(d => d.z0).concat(D.bath.x0));
    const skirt = (axis, c, a0, a1, d, gaps = []) => around(a0, a1, gaps.map(([s0, s1]) => cased.has(s0) ? [s0 - 0.069, s1 + 0.069, 99] : [s0, s1, 99]), (s0, s1, y0) => { if (y0 < 9) skirting(k, axis, c, s0, s1, d); });
    // white coving where a wall meets the flat ceiling (a plaster cove)
    const coving = (axis, c, a0, a1, d, o0 = 0, o1 = 0) => { if (a1 - a0 > 0.02) cove(k, axis, c, a0, a1, IH, d, o0, o1); };
    // (the vaulted rooms: a bead where the sloping ceiling comes down to the long walls, and up the ends)
    for (const [x0, x1] of [[XC1, P1 - 0.06], [P1 + 0.06, XI1]]) for (const s of [-1, 1]) bead(k, [x0, ceilAt(ZC + s * (HZ1 - ZC - WT)), ZC + s * (HZ1 - ZC - WT)], [x1, ceilAt(ZC + s * (HZ1 - ZC - WT)), ZC + s * (HZ1 - ZC - WT)], [0, 0, -s]);
    for (const [x, n] of [[XC1 + 0.06, 1], [P1 - 0.06, -1], [P1 + 0.06, 1]]) for (const s of [-1, 1]) bead(k, [x, IH, ZC + s * HZH], [x, VAULT, ZC], [n, 0, 0]);
    skirt('x', ZI1, P1 + 0.06, XI1, -1); skirt('x', ZI0, P1 + 0.06, XI1, 1); skirt('z', XI1, ZI0, ZI1, -1, [[FRD.z0, FRD.z1], [TVW.z0, TVW.z1]]); skirt('z', P1 + 0.06, ZI0, ZI1, 1, [[D.kl.z0, D.kl.z1]]);
    await step();
    skirt('z', P1 - 0.06, TOWZ.z1, ZI1, -1, [[D.kl.z0, D.kl.z1]]); skirt('x', ZI1, XK + DW, P1 - 0.06, -1); skirt('z', XK + DW, ZK, ZI1, 1);
    skirt('x', ZI0, XWF, XW - DW, 1); skirt('x', ZM - DW, XWF, XW - DW, -1); skirt('z', XW - DW, ZI0, ZM - DW, -1, hRed);
    skirt('x', ZI1, XWF, XW - DW, -1); skirt('x', ZM + DW, XWF, XW - DW, 1); skirt('z', XW - DW, ZM + DW, ZI1, -1, hYel);
    skirt('z', XW + DW, ZE + DW, ZBA - DW, 1, [[D.red.z0, D.red.z1], [D.yel.z0, D.yel.z1]]); skirt('x', ZE + DW, XW + DW, XS - DW, 1); skirt('z', XS - DW, ZE + DW, ZM + DW, -1, [[AC.z0, AC.z1]]);
    skirt('x', ZM + DW, XS - DW, XC1 + DW, 1); skirt('x', ZBA - DW, XW + DW, XBA + DW, -1, [[D.bath.x0, D.bath.x1]]); skirt('z', XBA + DW + 0.45, ZI1 - 0.55, ZI1, 1); skirt('z', XK - DW, ZK, ZI1, -1);
    await step();
    // ---- LED downlights everywhere, ceiling lights
    for (const [x, z] of [[-6.2, -2.3], [-4.7, -2.3], [-6.2, -0.8], [-4.7, -0.8], [-6.2, 0.8], [-4.7, 0.8], [-6.2, 2.2], [-4.7, 2.2], [-3.0, -0.65], [-2.9, 0.55], [-1.8, 0.55], [-0.65, 0.55], [-0.3, 2.1], [-0.3, 1.2], [-2.4, -2.15], [-1.7, -0.7]]) F.downlight(k, PX(x), IH, PZ(x < -4 ? z / S : z));
    for (const x of [0.25, 1.45, 2.6, 4.1, 5.4, 6.7]) for (const s of [-1, 1]) { const z = ZC + s * 2.6; F.downlight(k, PX(x), ceilAt(z), z); }
    k.light(PX(5.4), 2.6, ZC, 0xfff0dc, 3.8, 13); k.light(PX(1.5), 2.6, ZC, 0xfff4e6, 3.4, 12); k.light(PX(-2.2), 2.0, PZ(0.4), 0xfff0dc, 2.2, 10); k.light(PX(-5.4), 2.0, ZC, 0xfff0dc, 2.1, 10);

    await step();
    // ================================================ THE LIVING ROOM (x 4.7 .. 10.3), from the family's photos: warm grey walls,
    // one FEATURE WALL in silver-grey wave wallpaper (the TV wall, and round by the kitchen door); the TV on the end wall
    // with the black wall-hung ELECTRIC FIRE under it (a clock, little figures, tinsel and holly on top), a tall silver
    // vase of sprays beside it; cream LEATHER RECLINERS (one along the kitchen wall facing the TV: Nan's end by her
    // chocolate; the 3-seater along the front under the PHOTO COLLAGE, between two tall narrow windows with vertical
    // blinds and grey eyelet curtains); the chunky oak coffee table on a striped rug, Teddy's fluffy bed; the oak
    // sideboard and the tall cabinet (red tinsel) along the back; the TREE by the French doors, the TAKE YOUR PICK board,
    // a grey high-back chair, a black folding chair, the chrome tripod lamp
    const TVZ = PZ(-0.16), TVRY = -Math.PI / 2, LW = 'waveW';
    // the feature wallpaper: the end wall (round the French doors) and the kitchen wall's living-room face (round its door)
    { const xw = XI1 - 0.003; for (const [z0, z1, y0, y1] of [[ZI0, TVW.z0, 0, IH], [TVW.z1, FRD.z0, 0, IH], [FRD.z1, ZI1, 0, IH], [FRD.z0, FRD.z1, 2.1, IH], [TVW.z0, TVW.z1, 2.1, IH]]) W.tbox(LW, 0.004, y1 - y0, z1 - z0, xw, (y0 + y1) / 2, (z0 + z1) / 2, 1);
      const xp = P1 + 0.063; for (const [z0, z1, y0, y1] of [[ZI0, D.kl.z0 - 0.07, 0, IH], [D.kl.z1 + 0.07, ZI1, 0, IH], [D.kl.z0 - 0.07, D.kl.z1 + 0.07, 2.17, IH]]) W.tbox(LW, 0.004, y1 - y0, z1 - z0, xp, (y0 + y1) / 2, (z0 + z1) / 2, 1); }
    // the TV on the wall, the fire under it
    { const x0 = XI1, w = 1.3, h = 0.74, y = 1.74, sx = x0 - 0.06;
      k.box(0.03, 0.2, 0.3, x0 - 0.015, y, TVZ, 0x1a1a1c); k.box(0.03, h + 0.024, w + 0.024, x0 - 0.045, y, TVZ, 0x0e0f10); k.box(0.004, 0.008, 0.008, x0 - 0.061, y - h / 2 - 0.004, TVZ + 0.5, 0xff2020);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.03, h - 0.03), new THREE.MeshBasicMaterial({ map: TX.tvTex(), color: 0xb8b8b8 })); await step(); scr.position.set(sx - 0.001, y, TVZ); scr.rotation.y = TVRY; scene.add(scr); scr.userData.tv = { w: w - 0.03, h: h - 0.03 };
      TVINFO = { x: sx, y: y + FL, z: TVZ, ry: TVRY, w: w - 0.03, h: h - 0.03 };
      flame = KR2.wallFire(X, x0, TVZ, 0.7, -1); await step();
      KR2.silverVase(X, x0 - 0.2, TVZ - 0.7); await step();
      note("MICHAEL: DO NOT DELIVER THE CHRISTMAS CARDS. YOU'RE RETIRED. (LOVE, NAN)", 0.46, 0.16, x0 - 0.006, 2.3, TVZ, -Math.PI / 2, '#c8102e', '#ffffff', 32, '#ffd84a'); await step();
      ['JOAN', 'KAREN', 'LISA', 'JIMMY (XXL)'].forEach((nm, i) => { const z = TVZ + [-0.36, -0.12, 0.12, 0.36][i], big = i === 3 ? 1.3 : 1, sx2 = x0 - 0.16, cy = 0.66;      // the stockings hung under the fire
        const SK = 'stocking-' + (i % 4 + 1), sk = has(SK) ? sizeOf(SK) : null, q = sk ? 0.33 * big / sk[1] : 1;
        k.box(0.012, 0.05, 0.012, sx2 + 0.03, cy + 0.04, z, 0xc9a24a);
        if (sk) stand(k, SK, sx2, cy + 0.04 - sk[1] * q, z, -Math.PI / 2, { k: q }); else { k.box(0.05, 0.24 * big, 0.1, sx2, cy - 0.12 * big, z, 0xc8102e); k.box(0.06, 0.05, 0.11, sx2, cy, z, 0xf8f8f8); k.box(0.05, 0.06, 0.1, sx2, cy - 0.22 * big, z + 0.045, 0xc8102e); }
        k.label(nm, 0.1, 0.035, [sx2 - (sk ? sk[2] * q / 2 + 0.004 : 0.031), cy, z], [0, -Math.PI / 2, 0], { bg: '#ffffff', fg: '#c8102e', border: null, size: 44 }); }); await step();
      F.socket(k, 'z', XI1 - 0.006, TVZ - 0.6, 0.3, -1); F.socket(k, 'z', XI1 - 0.006, TVZ + 0.6, 0.3, -1);
      k.spawns.push(new THREE.Vector3(x0 - 0.07, 1.33, TVZ - 0.3), new THREE.Vector3(x0 - 0.07, 1.33, TVZ + 0.3)); }
    await step();
    // the seats: the recliner on the kitchen wall facing the TV (Nan's end nearest her chocolate), the 3-seater along the
    // front (one footrest up), the grey high-back chair in the front corner, the black folding chair by the tree
    const take = (n0) => { for (let i = n0; i < k.seats.length; i++) quizSeats.push({ ...k.seats[i] }); };
    const KWS = { x: P1 + 0.06 + 0.48, z: TVZ - 0.55, len: 2.4 };
    let n0 = k.seats.length; await KR2.reclinerSofa(X, { x: KWS.x, z: KWS.z, len: KWS.len, ry: -Math.PI / 2, seats: 3 }); await step(); take(n0);
    const WL = { a: [5.4, 5.95], b: [7.8, 8.35] };                                          // the two tall narrow windows on the front wall
    const LS = { x: (WL.a[1] + WL.b[0]) / 2, z: ZI1 - 0.475 - 0.1, len: 2.3 };
    n0 = k.seats.length; await KR2.reclinerSofa(X, { x: LS.x, z: LS.z, len: LS.len, ry: 0, seats: 3, footUp: [2] }); await step(); take(n0);
    await step();
    { const cx = WL.a[0] - 0.2, cz = ZI1 - 0.95; n0 = k.seats.length; loose('furniture', 'a dining chair', 6, () => KR2.greyChair(X, cx, cz, Math.atan2(XI1 - cx, TVZ - cz))); await step(); take(n0); }
    // her side table at the sofa's end, with THE TIN
    { const sx = P1 + 0.4, sz = KWS.z - KWS.len / 2 - 0.36, h = F.sideTable(k, sx, sz, { r: 0.22 });
      const tub = has('heroes'), ty = h + 0.097;      // (it opens: xmas/choctub.js stands it here)
      if (!tub) { k.cyl(0.12, 0.12, 0.08, sx + 0.03, h + 0.04, sz + 0.02, 0x6a1aa0, 20); k.cyl(0.125, 0.125, 0.02, sx + 0.03, h + 0.085, sz + 0.02, 0xd4af37, 20); } await step();   // THE TIN
      if (!tub) k.label("NAN'S", 0.16, 0.06, [sx + 0.03, ty, sz + 0.02], [-Math.PI / 2, 0, 0], { bg: '#6a1aa0', fg: '#ffd84a', border: null, size: 60 }); await step();
      note("NAN'S CHOCOLATE. NOT YOURS. NOT EVEN AT CHRISTMAS.", 0.2, 0.11, sx + 0.06, h + 0.004, sz - 0.14, [-Math.PI / 2, 0, -0.3], '#ffffff', '#c8102e', 30, '#c8102e'); await step();
      if (!stand(k, 'mug', sx - 0.12, h, sz + 0.08, 1.2)) { k.cyl(0.04, 0.035, 0.09, sx - 0.12, h + 0.045, sz + 0.1, 0xf4f4f4, 10); k.cyl(0.034, 0.034, 0.005, sx - 0.12, h + 0.088, sz + 0.1, 0x8a5a3a, 10); }
      if (!stand(k, 'sb-sweets', sx + 0.05, h, sz + 0.175, 0.1)) for (let i = 0; i < 4; i++) k.box(0.05, 0.02, 0.03, sx + 0.12 - i * 0.04, h + 0.01, sz + 0.19, [0x8a1aa0, 0xffd84a, 0x2a8a4a, 0xc8102e][i], { rot: [0, i, 0] });
      STASH = { x: sx + 0.03, y: h + 0.1 + FL, z: sz + 0.02, tin: tub ? { top: h + FL, ry: 0, k: 0.95 } : null }; }
    await step();
    // Nan's place: the sofa seat nearest her chocolate (taken out of the others' seats)
    { let bi = 0, bd = Infinity; quizSeats.forEach((q, i) => { const d = Math.hypot(q.x - STASH.x, q.z - STASH.z); if (d < bd) { bd = d; bi = i; } }); hostSeat = quizSeats.splice(bi, 1)[0]; }
    // THE BACK WALL: a window either side of a big mirror, the OAK SIDEBOARD under them (candles, a ginger jar, a vase, a
    // present; the cards), the TALL CABINET in red tinsel, then the tall window (glazed to the floor, like the French doors)
    { const x0 = WB.liv[1] - 0.1, x1 = WB.liv2[0] + 0.1, h = KR2.oakSideboard(X, ZI0, x0, x1, 1), z = ZI0 + 0.225, mx = (WB.liv[1] + WB.liv2[0]) / 2; await step();
      // MAX and ARCHIE, the family's dogs, remembered fondly: two framed photos stood on the sideboard
      // ...and GRANDAD between them: Robert Cook, Nan's husband, a kind portrait in a dark oak frame, remembered with love
      [['max', x0 + 0.31, 0.14, 0.2, 0.256, 'Max (photo)'], ['grandad', x0 + 0.57, 0, 0.2, 0.256, 'Grandad (photo)'], ['archie', x0 + 0.83, -0.12, 0.2, 0.256, 'Archie (photo)']].forEach(([who, fx, ry, fw, fh, name]) => keepsake(loose('picture', name, 0.4, () => { const fz = z - 0.09, tilt = -0.16, fc = who === 'grandad' ? 0x3a2414 : 0x5a3a22;      /* (stood towards the back; the candle, the cards, the present and the vase in front, clear of them) */
        k.box(fw + 0.04, fh + 0.04, 0.02, fx, h + fh / 2 + 0.03, fz, fc, { rot: [tilt, ry, 0] }); k.box(0.02, 0.17, 0.012, fx - Math.sin(ry) * 0.06, h + 0.08, fz - Math.cos(ry) * 0.06, fc, { rot: [-0.45, ry, 0] });
        const c = Math.cos(ry), sn = Math.sin(ry), off = 0.0115; k.label(who, fw, fh, [fx + sn * off, h + fh / 2 + 0.03, fz + c * off], yxz(tilt, ry), { tex: who === 'grandad' ? grandadPhotoTex() : dogPhotoTex(who, { w: 250, h: 320 }) }); }))); await step();
      /* (no food spawns on the sideboard: nothing lands in front of the photos) */
      // ...and nothing else either: room.anchors.noDetail = boxes ({ x0, x1, z0, z1, y0, y1 }) the little details and the
      // food keep clear of: the whole sideboard top, the memorial photos and the space in front of them
      (AN.noDetail = AN.noDetail || []).push(aP({ x0: x0 - 0.02, x1: x1 + 0.02, z0: ZI0, z1: ZI0 + 0.47, y0: h - 0.02, y1: h + 0.45 })); await step();
      note("CARDS FROM SANDY BAY: 61. CARDS FROM THE FAMILY: 4. (THANKS, EVERYONE.)", 0.32, 0.1, mx - 0.12, h + 0.004, z + 0.14, [-Math.PI / 2, 0, 0], '#fffbe8', '#8a1a1a', 30); await step();
      k.box(0.86, 0.96, 0.02, mx, 1.6, ZI0 + 0.01, 0xd8dcde); W.tbox('mirLounge', 0.82, 0.92, 0.004, mx, 1.6, ZI0 + 0.022, 1);
      MIR.hang('lounge', [mx, FL + 1.6, ZI0 + 0.024], [0, 0, 1], [P1 + DW, XI1, ZI0, ZI1], { y0: FL, y1: FL + VAULT, size: [0.82, 0.92], vault: [ZC, FL + VAULT, (VAULT - IH) / HZH] });
      for (const wv of [WB.liv, WB.liv2]) KR2.verticalBlind(X, 'x', HZ0 + 0.06, ...wv, 2.08, 1.03, 1); await step();
      KR2.verticalBlind(X, 'x', HZ0 + 0.06, ...WB.livT, 2.08, 0.05, 1);
      RM.curtainPole(X, 'x', ZI0 + 0.09, WB.livT[0] - 0.3, WB.livT[1] + 0.06, 2.28, 1); await step();
      RM.drawnCurtain(X, { axis: 'x', c: ZI0, nr: 1, aw: WB.livT[0] - 0.02, ua: -1, top: 2.25, tieY: 1.05, wTop: 0.24, wBot: 0.26 }); await step();
      /* (one curtain only, on the left: the tree's in the corner on the right) */ }
    await step();
    // the coffee table on the striped rug, Teddy's bed
    const CT = { x: (P1 + 0.07 + XI1) / 2, z: (ZI0 + ZI1) / 2 };      // (in the middle of the room)
    KR2.oakCoffeeTable(X, CT.x, CT.z); await step();
    AN.coffeeTable = aP({ cx: CT.x, cz: CT.z, x0: CT.x - 0.55, x1: CT.x + 0.55, z0: CT.z - 0.3, z1: CT.z + 0.3, y: 0.45 });
    AN.pie = aP({ cx: CT.x - 0.445, cz: CT.z + 0.1, y: 0.45, nx: CT.x - 0.29, nz: CT.z + 0.17, ry: -0.35 }); (AN.noDetail = AN.noDetail || []).push(aP({ x0: CT.x - 0.54, x1: CT.x - 0.225, z0: CT.z - 0.02, z1: CT.z + 0.23, y0: 0.43, y1: 0.7 }));      // (one mince pie on a plate, and a note: extras/mincepie.js)
    note("REMOTE: NAN'S. ASK. (DON'T.)", 0.2, 0.06, CT.x - 0.1, 0.4515, CT.z + 0.26, [-Math.PI / 2, 0, 0.3], '#fffbe8', '#c8102e', 34); await step();
    T('rugS', CT.x - 1.5, CT.z - 1.25, CT.x + 1.5, CT.z + 1.25, 0.012, 0.007, 2);
    DOGBED = { x: CT.x + 0.2, z: CT.z + 1.2 }; KR2.dogBed(X, DOGBED.x, DOGBED.z, rnd);      // (Teddy's: on the rug, between the table and the sofa)
    await step();
    // THE TREE by the French doors: tall and slim, warm white lights, red poinsettias, silver and red baubles, red ribbons,
    // a big red-and-gold bow on top, presents under it; the TAKE YOUR PICK board in the back corner, the folding chair
    TREE = { x: XI1 - 0.58, z: ZI0 + 0.66 };      // (in the back right-hand corner as you come in from the kitchen, by the tall window)
    { const TH = 2.45, TR = 0.46; await instead(k, 'tree-sandybay', [TREE.x, 0, TREE.z], () => xmasTree(k, TREE.x, TREE.z, { h: TH, R: TR, rnd })); await step();
      const surf = (f, a, o = 1) => { const y = 0.42 + f * (TH - 0.62), r = TR * (1 - f * 0.88) * o; return [TREE.x + Math.cos(a) * r, y, TREE.z + Math.sin(a) * r]; };
      const OLDT = !has('tree-sandybay');      // (the remade tree has its own baubles, ribbon and star: only the lights are still ours)
      if (OLDT) for (let i = 0; i < 26; i++) { const f = 0.05 + (i / 26) * 0.8, a = i * 2.39, [px, py, pz] = surf(f, a, 1.02);
        for (let p2 = 0; p2 < 6; p2++) { const g = new THREE.SphereGeometry(0.03, 6, 4); g.scale(1.6, 0.35, 0.7); g.translate(0.035, 0, 0); g.rotateY(p2 * Math.PI / 3); k.parts.push(part(g, p2 % 2 ? 0xc8102e : 0xb00e22, [px, py, pz], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6])); }
        k.parts.push(part(sph(0.012, 6, 4), 0xf2c818, [px, py + 0.01, pz])); }
      if (OLDT) for (let i = 0; i < 40; i++) { const f = 0.04 + (i / 40) * 0.84, a = i * 1.7 + 0.5, [px, py, pz] = surf(f, a, 1.0); await step(); k.parts.push(part(sph(0.032, 10, 8), i % 2 ? 0xd8dde2 : 0xc01a26, [px, py - 0.04, pz])); }
      if (OLDT) for (let i = 0; i < 60; i++) { const f = i / 60 * 0.9, a = f * Math.PI * 2 * 4, [px, py, pz] = surf(f, a, 1.04); k.box(0.07, 0.025, 0.006, px, py, pz, 0xc8102e, { rot: [0, -a, 0.5] }); }
      for (let i = 0; i < 80; i++) { const f = 0.02 + (i / 80) * 0.9, a = i * 2.9, [px, py, pz] = surf(f, a, 1.03); bulb(k, px, py, pz, 0xfff0c8, 0.012, 0.07); }
      if (OLDT) { const ty = 0.42 + (TH - 0.62) + 0.15; for (const s2 of [-1, 1]) k.parts.push(part(sph(0.09, 10, 8), 0xc8102e, [TREE.x + s2 * 0.08, ty, TREE.z], [0, 0, s2 * 0.5], [1.2, 0.6, 0.5])); k.parts.push(part(sph(0.04, 8, 6), 0xd4af37, [TREE.x, ty, TREE.z]));
        for (const s2 of [-1, 1]) k.box(0.03, 0.2, 0.01, TREE.x + s2 * 0.04, ty - 0.12, TREE.z, 0xd4af37, { rot: [0, 0, s2 * 0.3] }); } await step();
      // (the gift tags lie on top of the first two presents, and go with them)
      const TAGS = [['TO JIMMY. (ANOTHER JUMPER. SORRY.)', '#1a3a6a'], ['TO CHARLI: THE ONE YOU "LITERALLY SAID"', '#8a1aa0']];
      const ps = presents(k, TREE.x - 0.15, TREE.z, 8, rnd, 0.45, (f, [px, h, pz, ry, i]) => loose('furniture', 'a present', 1.2, () => { f(); if (TAGS[i]) note(TAGS[i][0], 0.16, 0.08, px, h + 0.004, pz, [-Math.PI / 2, 0, ry], '#ffffff', TAGS[i][1], 30); }), (px, pz, r) => px + r < HX1 - WT - 0.05 && pz - r > HZ0 + WT + 0.05); await step(); ps.slice(0, 3).forEach(([x, h, z]) => k.spawns.push(new THREE.Vector3(x, h + 0.06, z))); }
    await step();
    { const fx = XI1 - 1.6, fz = TVW.z0 + 0.3; n0 = k.seats.length; loose('furniture', 'a folding chair', 3, () => KR2.foldingChair(X, fx, fz, Math.atan2(XI1 - 0.5 - fx, TVZ - fz))); take(n0); }
    // (no bar: the drinks are in the fridge in the shed, room.drinks)
    // the curtains: grey eyelet curtains on chrome poles (ball finials), drawn back with thick rope tie-backs; white vertical
    // blinds (the French doors' drawn right back to the sides); the chrome tripod floor lamp in the front corner
    for (const [w0, w1, aw, ua] of [[...WL.a, WL.a[0] - 0.02, -1], [...WL.b, WL.b[1] + 0.02, 1]]) { RM.curtainPole(X, 'x', ZI1 - 0.09, Math.min(w0, aw) - 0.3, Math.max(w1, aw) + 0.3, 2.28, -1); await step();
      RM.drawnCurtain(X, { axis: 'x', c: ZI1, nr: -1, aw, ua, top: 2.25, tieY: 1.05, wTop: 0.26, wBot: 0.3 }); await step(); KR2.verticalBlind(X, 'x', HZ1 - 0.06, w0, w1, 2.18, 0.62, -1); }
    await step();
    RM.curtainPole(X, 'z', XI1 - 0.09, FRD.z0 - 0.32, FRD.z1 + 0.32, 2.28, -1); await step();
    RM.drawnCurtain(X, { axis: 'z', c: XI1, nr: -1, aw: FRD.z0 - 0.02, ua: -1, top: 2.25, tieY: 1.05, wTop: 0.24, wBot: 0.26 }); await step();
    RM.drawnCurtain(X, { axis: 'z', c: XI1, nr: -1, aw: FRD.z1 + 0.02, ua: 1, top: 2.25, tieY: 1.05, wTop: 0.24, wBot: 0.26 }); await step();
    KR2.verticalBlind(X, 'z', XI1, FRD.z0, FRD.z0 + 0.18, 2.2, 0.05, -1); KR2.verticalBlind(X, 'z', XI1, FRD.z1 - 0.18, FRD.z1, 2.2, 0.05, -1);
    // (the new tall window left of the TV: blinds drawn to the sides, the same grey curtains tied back)
    RM.curtainPole(X, 'z', XI1 - 0.09, TVW.z0 - 0.3, TVW.z1 + 0.12, 2.28, -1);
    await step();
    RM.drawnCurtain(X, { axis: 'z', c: XI1, nr: -1, aw: TVW.z0 - 0.02, ua: -1, top: 2.25, tieY: 1.05, wTop: 0.22, wBot: 0.24 }); await step();
    KR2.verticalBlind(X, 'z', XI1, TVW.z0, TVW.z0 + 0.16, 2.2, 0.05, -1); KR2.verticalBlind(X, 'z', XI1, TVW.z1 - 0.16, TVW.z1, 2.2, 0.05, -1);
    loose('furniture', 'the tripod floor lamp', 4, () => KR2.tripodLamp(X, XI1 - 0.75, ZI1 - 0.72, -2.4)); await step();
    loose('furniture', 'a pot plant', 5, () => { const px = P1 + 0.45, pz = ZI0 + 0.45, n = k.parts.length; pottedPlant(k, px, pz, { s: 0.64, pot: 0x2e3033, rim: 0x3a3c40 }); if (has('sb-plantpot')) { for (const p of k.parts.splice(n, 3)) p.dispose(); stand(k, 'sb-plantpot', px, 0, pz, 0.7); } }     /* (clear of the open glazed door and the wall) */);      // (in the front corner where the bar was)
    await step();
    // THE PHOTO COLLAGE over the sofa: a frameless acrylic frame on chrome stand-offs, the family in a grid (a big one in
    // the middle)
    { const cx = LS.x, cy = 1.72, z = ZI1, W0 = 1.04, H0 = 0.76; k.box(W0, H0, 0.006, cx, cy, z - 0.015, 0xf6f4ee);
      // (all the prints painted into ONE picture: one draw for the whole collage)
      const CW = 1024, CH = Math.round(CW * H0 / W0), cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const cg = cv.getContext('2d'); cg.fillStyle = '#f6f4ee'; cg.fillRect(0, 0, CW, CH);
      const ctex = new THREE.CanvasTexture(cv); await step(); ctex.colorSpace = THREE.SRGBColorSpace; ctex.anisotropy = 4;
      const who = [['joan'], ['karen', 'paul'], ['tommy'], ['charli'], ['lisa', 'michael'], ['sophie'], ['jimmy'], ['karen', 'lisa'], ['tommy', 'charli'], ['joan', 'karen', 'lisa'], ['michael'], ['paul'], ['sophie', 'jimmy']], bgs = ['beach', 'studio', 'xmas'];
      const tile = (u0, v0, uw, vh, w2, bg) => { const sl = photoSlot(uw * CW > vh * CH ? 320 : 240, uw * CW > vh * CH ? 250 : 320, { who: w2.map(FAM), bg, caption: '' }); photos.push(sl);
        sl.onPaint = (q) => { cg.drawImage(q.canvas, 0, 0, q.canvas.width, q.canvas.height - 26, u0 * CW, v0 * CH, uw * CW, vh * CH); ctex.needsUpdate = true; }; sl.onPaint(sl); };
      let n = 0; const m = 0.03 / W0, mv = 0.03 / H0, tw = (1 - 2 * m) / 4, th = (1 - 2 * mv) / 4, gap = 0.012;
      for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 4; c2++) { if ((r === 1 || r === 2) && (c2 === 1 || c2 === 2)) continue; tile(m + tw * c2 + gap / 2, mv + th * r + gap / 2, tw - gap, th - gap, who[n % who.length], bgs[n % 3]); n++; } await step();
      tile(m + tw + gap / 2, mv + th + gap / 2, tw * 2 - gap, th * 2 - gap, ['joan', 'michael'], 'beach');
      k.label('collage', W0, H0, [cx, cy, z - 0.02], [0, Math.PI, 0], { tex: ctex });
      glassQuad([cx - W0 / 2 - 0.02, cy - H0 / 2 - 0.02, z - 0.04], [cx + W0 / 2 + 0.02, cy - H0 / 2 - 0.02, z - 0.04], [cx + W0 / 2 + 0.02, cy + H0 / 2 + 0.02, z - 0.04], [cx - W0 / 2 - 0.02, cy + H0 / 2 + 0.02, z - 0.04]);
      for (const sx2 of [-1, 1]) for (const sy of [-1, 1]) chromeCyl(W, 0.016, 0.045, cx + sx2 * (W0 / 2 - 0.01), cy + sy * (H0 / 2 - 0.01), z - 0.022, [Math.PI / 2, 0, 0], 12); }
    await step();
    fam('x', ZI1, WL.a[0] - 1.0, 1.62, 0.3, 0.4, -1, ['michael'], 'studio', 'Michael · 30 years of 1st class post');
    fam('x', ZI1, WL.a[0] - 0.55, 1.62, 0.3, 0.42, -1, ['joan'], 'beach', 'Nan · Sandy Bay summer BBQ');
    fam('z', P1 + 0.066, KWS.z - 0.2, 1.55, 0.95, 0.62, 1, ['joan', 'karen', 'lisa'], 'xmas', 'Joan & her girls · Christmas', 0x1e1f21); await step();
    // cards on strings, a lit garland over the French doors, the wifi notes, sockets and the light switch
    cardString(k, [WB.liv[0], 2.24, ZI0 + 0.03], [WB.liv2[1], 2.24, ZI0 + 0.03], 'x', 1, rnd, 18); cardString(k, [P1 + 0.08, 2.2, KWS.z - KWS.len / 2 - 0.2], [P1 + 0.08, 2.2, D.kl.z0 - 0.15], 'z', 1, rnd, 18);
    const gl = has('xd-garland') ? [0.055, 0.045] : [0, 0]; lightString(k, [[XI1 - 0.14 - gl[0], 2.36 + gl[1], FRD.z0 - 0.3], [XI1 - 0.14 - gl[0], 2.36 + gl[1], FRD.z1 + 0.3]], { spacing: 0.12, sag: 0.1, colors: WARM, halo: 0.06, wire: null });
    await step();
    if (!along(k, 'xd-garland', [XI1 - 0.14, 2.41, FRD.z0 - 0.3], [XI1 - 0.14, 2.41, FRD.z1 + 0.3], { sag: 0.1, len: 0.3 })) for (let i = 0; i < 18; i++) k.parts.push(part(new THREE.IcosahedronGeometry(0.05, 0), i % 2 ? 0x1e5a2a : 0x2a6a32, [XI1 - 0.14, 2.41 - Math.sin(i / 17 * Math.PI) * 0.1, FRD.z0 - 0.3 + i * (FRD.z1 - FRD.z0 + 0.6) / 17]));
    note("JIMMY: THE WIFI IS FOR NAN'S IPAD, NOT YOUR 90GB GAME UPDATE.", 0.34, 0.13, P1 + 0.068, 1.42, D.kl.z0 - 0.4, Math.PI / 2, '#e8ffe0', '#1a5a1a', 30); await step();
    note('WIFI: SANDYBAY60PLUS. NO, NAN DOES NOT KNOW WHERE THE ROUTER IS.', 0.34, 0.14, P1 + 0.068, 1.78, D.kl.z0 - 0.4, Math.PI / 2, '#e0f0ff', '#1a3a8a', 30);
    F.socket(k, 'x', ZI1, P1 + 1.0, 0.3, -1); F.socket(k, 'x', ZI0, P1 + 1.2, 0.3, 1); RM.steelSwitch(X, 'z', P1 + 0.066, D.kl.z0 - 0.16, 1.2, 1, 2);
    // the white boxed beam across the slope on the tree side
    { const bx = XI1 - 1.6, za = ZI0 + 0.15, zb = ZC, ya = ceilAt(za) - 0.1, yb = VAULT - 0.1, L = Math.hypot(zb - za, yb - ya); k.box(0.16, 0.2, L, bx, (ya + yb) / 2, (za + zb) / 2, 0xf4f4f2, { rot: [-Math.atan2(yb - ya, zb - za), 0, 0] }); }
    await step();
    k.spawns.push(new THREE.Vector3(CT.x + 0.2, 0.52, CT.z - 0.1));

    await step();
    // ================================================ THE KITCHEN-DINER: THE HUB, from the family's photos. Every unit dark
    // charcoal WOODGRAIN, handleless (a J-pull lip along each door and drawer), a dark woodgrain worktop with a rounded
    // edge. Down the left-hand wall (the hall side) from the back: the TALL HOUSING UNIT in the corner by the back door (an
    // open recess at the bottom for the bin), base units and drawers with a low metro upstand, wall units, the fridge at the
    // front end; along the back wall: the white uPVC back door, a boxed-in pillar, the integrated dishwasher and the sink
    // under the window (metro tiles along its foot, a white venetian blind); round the corner down the living-room wall:
    // the GAS HOB under a stainless CHIMNEY HOOD (white bevelled metro tiles behind it), drawers under it, then the OVEN
    // TOWER with its lit double oven, LAST (just the HANGRY-O-METER on the bare wall after it, then the doors to the living
    // room); the ISLAND across the middle (its far end rounded, four tall dark grey stools); the dining table toward the
    // front window under its polka-dot cloth; a roof window in the slope
    const WT2 = 0.93, RX = KR, LX = KL, LF = LX + 0.6, RF = RX - 0.6;
    const RUN = { z0: ZI0 + 0.6, z1: TOWZ.z0 }, RW = (RUN.z1 - RUN.z0) / 4, HOB = RUN.z0 + RW * 2.5;          // the hob run's four units; the hob over the third
    const PIL = { x0: BKD.x1 + 0.04, x1: BKD.x1 + 0.2 };                                                    // the boxed-in pillar right of the back door
    const steelSock = (axis, c, a, y, d) => { if (stand(k, 'sc-socket-steel', ...(axis === 'x' ? [a, y, c, d > 0 ? 0 : Math.PI] : [c, y, a, d * Math.PI / 2]))) return; const B = (w, h, t, aa, yy, off, col) => axis === 'x' ? k.box(w, h, t, aa, yy, c + d * off, col) : k.box(t, h, w, c + d * off, yy, aa, col);
      B(0.146, 0.086, 0.008, a, y, 0.004, 0x9a9b98); for (const u of [-0.036, 0.036]) { B(0.006, 0.012, 0.004, a + u, y + 0.016, 0.0085, 0x1a1a1a); B(0.01, 0.005, 0.004, a + u - 0.012, y - 0.008, 0.0085, 0x1a1a1a); B(0.01, 0.005, 0.004, a + u + 0.012, y - 0.008, 0.0085, 0x1a1a1a); B(0.012, 0.008, 0.005, a + u + 0.024, y + 0.028, 0.009, 0x2a2a2a); } };
    await step();
    // THE TALL HOUSING UNIT in the corner beside the back door (Nan's "larder"): a cupboard at the top, a tall door, an open
    // recess at the bottom with the pedal bin and the carrier bags
    // (it's the END of the left-hand run, in the back corner, the back door right beside it)
    const LARZ = { z0: ZI0, z1: ZI0 + 0.62 };
    { const m = (LARZ.z0 + LARZ.z1) / 2, f = LX + 0.6;
      KR2.kHousing(X, 'z', LX, LARZ.z0, LARZ.z1, 1, IH - 0.01); await step();
      k.label('calendar', 0.3, 0.38, [f + 0.012, 1.3, m], [0, Math.PI / 2, 0], { tex: calendarTex() }); await step();
      note("NAN'S CUPBOARD: 14 TINS OF QUALITY STREET, 1 BROOM, 0 ROOM.", 0.3, 0.1, f + 0.012, 0.98, m, Math.PI / 2, '#fffbe8', '#5a2a14', 30); }
    await step();
    // the left-hand wall: drawers and cupboards, the worktop, a low metro upstand, wall units over; the corner blind
    KR2.kBase(X, 'z', LX, LARZ.z1, FRZ0, 1, { drawers: [[FRZ0 - 1.25, FRZ0 - 0.6]], ends: [FRZ0 - 0.01, LARZ.z1 + 0.01], open: [1, 2], on: { 1: ['baking', 'cereal'] } }); await step();
    KR2.kWall(X, 'z', LX, LARZ.z1, FRZ0, 1, { ends: [FRZ0 - 0.01], open: [1], on: { 1: ['mugs', 'brew'] } });
    T('metro', LX, LARZ.z1, LX + 0.012, FRZ0, 0.15, WT2 + 0.075, 0.4); await step();
    steelSock('z', LX + 0.012, LAR.z1 + 1.15, 1.16, 1); steelSock('z', LX + 0.012, FRZ0 - 0.5, 1.16, 1);
    // the white FAMILY frame: the word in raised letters on top, a strip of little photos
    { const zc = LAR.z1 + 0.6, x = LX + 0.012, y = 1.24; k.box(0.016, 0.13, 0.62, x + 0.008, y, zc, 0xf6f6f4); await step();
      ['karen', 'lisa', 'joan', 'sophie'].forEach((who, i) => fam('z', x + 0.016, zc - 0.225 + i * 0.15, y, 0.11, 0.09, 1, [who], 'studio', '', 0xf6f6f4)); await step();
      const m = k.label('family', 0.42, 0.1, [x + 0.012, y + 0.12, zc], [0, Math.PI / 2, 0], { tex: TX.familyWordTex() }); m.material.transparent = true; m.material.alphaTest = 0.3; }
    await step();
    note("KETTLE ON = 4 OF NAN'S FRIENDS ARRIVE WITHIN 4 MINUTES", 0.4, 0.14, LX + 0.012, 1.31, FRZ0 - 0.55, Math.PI / 2, '#fffbe8', '#222', 30); await step();
    // on the worktop: the cream hobnail KETTLE, a cola bottle and fizzy cans, the wire fruit basket with bananas, a black
    // handbag, a couple of letters
    KETTLE = { x: LX + 0.3, y: WT2 + 0.12 + FL, z: FRZ0 - 0.45 };
    loose('object', "Nan's kettle", 1.4, () => { { const kx = KETTLE.x, kz = KETTLE.z; k.cyl(0.085, 0.1, 0.22, kx, WT2 + 0.12, kz, 0xf0e8d8, 18); for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + r * 0.2, rr = 0.1 - r * 0.0028 + 0.002; k.parts.push(part(sph(0.009, 5, 4), 0xf4ecdc, [kx + Math.cos(a) * rr, WT2 + 0.03 + r * 0.032, kz + Math.sin(a) * rr])); }
      k.box(0.03, 0.15, 0.06, kx - 0.1, WT2 + 0.14, kz, 0xece2d0); k.cyl(0.09, 0.09, 0.02, kx, WT2 + 0.24, kz, 0xeae0cc, 16); k.cyl(0.11, 0.11, 0.012, kx, WT2 + 0.006, kz, 0xd8d0c0, 16); k.box(0.06, 0.04, 0.04, kx + 0.1, WT2 + 0.2, kz, 0xeee4d2, { rot: [0, 0, -0.5] }); } });
    await step();
    { const bz = FRZ0 - 0.95, bx = LX + 0.15;
      loose('object', 'a bottle of cola', 1.6, () => { k.cyl(0.04, 0.045, 0.3, bx, WT2 + 0.15, bz, 0x2a1a14, 12); k.cyl(0.015, 0.03, 0.06, bx, WT2 + 0.33, bz, 0x2a1a14, 10); k.cyl(0.016, 0.016, 0.02, bx, WT2 + 0.37, bz, 0x1e3a8a, 10); k.cyl(0.046, 0.046, 0.08, bx, WT2 + 0.18, bz, 0x1e3a8a, 12); k.cyl(0.0465, 0.0465, 0.012, bx, WT2 + 0.17, bz, 0xc8102e, 12);
        k.label('FIZZ COLA', 0.07, 0.03, [bx + 0.0475, WT2 + 0.2, bz], [0, Math.PI / 2, 0], { bg: '#1e3a8a', fg: '#ffffff', border: null, size: 50 }); }); }
    instead(k, 'sb-fruit', [LX + 0.28, WT2, FRZ0 - 1.45, Math.PI / 2], () => { const fx = LX + 0.28, fz = FRZ0 - 1.45; for (const y of [0.02, 0.08, 0.13]) { bag(W, 'chrome', new THREE.TorusGeometry(0.13 - y * 0.2, 0.003, 4, 24).rotateX(Math.PI / 2), [fx, WT2 + y, fz]); } for (let i = 0; i < 6; i++) { const a = i * 1.05; chromeCyl(W, 0.002, 0.13, fx + Math.cos(a) * 0.115, WT2 + 0.07, fz + Math.sin(a) * 0.115, [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], 4); }
      for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.1, 0.018, 6, 10, 1.6); g.rotateZ(-0.8); k.parts.push(part(g, i % 2 ? 0xf0d040 : 0xe8c838, [fx - 0.02 + i * 0.015, WT2 + 0.14, fz - 0.03 + i * 0.02], [Math.PI / 2 - 0.3, i * 0.3, 0])); } });
    await step();
    // the back wall: the pillar beside the back door, the dishwasher and the sink run, the window (metro along its foot, a
    // white venetian blind), wall units in the corner; the microwave, toaster and pod coffee machine in the corner
    k.box(PIL.x1 - PIL.x0, ceilAt(ZI0 + 0.62), 0.62, (PIL.x0 + PIL.x1) / 2, ceilAt(ZI0 + 0.62) / 2, ZI0 + 0.31, 0xe8e5de, { collide: true, block: true });
    // (the sink's bowl is let right into the worktop: SINK, the hole for it. The thing's 0.9 x 0.47, its bowl 0.45 x 0.305 a bit to the left, and its rim laps over the hole)
    const SINKX = (WB.sink[0] + WB.sink[1]) / 2, SINK = has(['sb-sink', 'sb-tap']) ? { x: SINKX + 0.1, z: ZI0 + 0.335, a0: SINKX - 0.33, a1: SINKX + 0.13, o0: 0.23, o1: 0.545, floor: WT2 - 0.17 } : null;
    KR2.kBase(X, 'x', ZI0, PIL.x1, RX, 1, { dish: 0, open: [3], sink: SINK, on: { 3: ['pans', 'oven'] } }); await step();      // (the dishwasher next to the pillar; the cupboard by the corner opens)
    T('metro', WB.sink[0], ZI0, WB.sink[1], ZI0 + 0.012, 0.11, WT2 + 0.055, 0.4);
    RM.venetian(X, 'x', HZ0 + 0.06, WB.sink[0], WB.sink[1], 2.03, 1.5, 1, { col: 0xeeeeec }); await step();
    KR2.kWall(X, 'x', ZI0, WB.sink[1] + 0.05, RX, 1, { ends: [WB.sink[1] + 0.06], open: [0, 1], on: { 0: ['gravy', 'glasses'], 1: ['few', 'plates'] } }); await step();
    steelSock('x', ZI0, WB.sink[1] + 0.35, 1.16, 1);
    await step();
    if (!stand(k, 'sb-switch-brass', WB.sink[1] + 0.62, 1.2 - 0.0925, ZI0 + 0.005, 0, { k: [1.1, 1.27, 1] })) { const sx = WB.sink[1] + 0.62, y = 1.2; k.box(0.16, 0.2, 0.008, sx, y, ZI0 + 0.004, 0xb8a26a); for (let i = 0; i < 6; i++) k.box(0.035, 0.03, 0.006, sx - 0.028 + (i % 2) * 0.056, y + 0.05 - Math.floor(i / 2) * 0.05, ZI0 + 0.009, 0xc8b27a); }
    { const mx = RX - 0.32, mz = ZI0 + 0.3; instead(k, 'sb-microwave', [mx, WT2, mz - 0.02], () => { k.parts.push(part(rbox(0.46, 0.27, 0.34, 0.02), 0xf4f4f2, [mx, WT2 + 0.135, mz])); k.box(0.3, 0.19, 0.006, mx - 0.06, WT2 + 0.135, mz + 0.171, 0x1e2226); k.box(0.08, 0.2, 0.006, mx + 0.16, WT2 + 0.135, mz + 0.171, 0xe8e8e6); k.box(0.04, 0.015, 0.004, mx + 0.16, WT2 + 0.2, mz + 0.175, 0x3ad8ff); }); await step();
      const tx = WB.sink[1] + 0.3, tz = ZI0 + 0.25; if (!has(['toaster', 'toaster-lever'])) { k.parts.push(part(rbox(0.28, 0.19, 0.17, 0.03), 0xf4f4f2, [tx, WT2 + 0.095, tz])); await step(); for (const s2 of [-1, 1]) k.box(0.2, 0.004, 0.03, tx, WT2 + 0.191, tz + s2 * 0.035, 0x1a1a1a); k.box(0.02, 0.03, 0.02, tx + 0.15, WT2 + 0.1, tz, 0xc8ccd0); }      // (the remade one is a detail you can tap: details.js HOMES)
      const cx = RX - 0.25, cz = ZI0 + 0.78; instead(k, 'sb-podcoffee', [cx, WT2, cz, -Math.PI / 2], () => { k.parts.push(part(rbox(0.2, 0.3, 0.3, 0.04), 0x151516, [cx, WT2 + 0.15, cz])); k.box(0.04, 0.03, 0.12, cx - 0.1, WT2 + 0.2, cz, 0x2a2a2c); k.cyl(0.03, 0.025, 0.06, cx - 0.06, WT2 + 0.05, cz, 0xf4f4f4, 10); k.box(0.14, 0.012, 0.14, cx - 0.06, WT2 + 0.006, cz, 0x2a2a2c); });
      // oven gloves, a tray of mince pies
      /* (the worktop left of the sink kept clear: room to put things down) */ (AN.noDetail = AN.noDetail || []).push(aP({ x0: WB.sink[0] - 0.45, x1: WB.sink[0] + 0.3, z0: ZI0, z1: ZI0 + 0.62, y0: WT2 - 0.02, y1: WT2 + 0.45 }));
      /* (the worktop by the oven tower kept clear: room for food) */ }
    await step();
    // THE SINK: an undermount stainless bowl and drainer grooves cut in the worktop, a black swan-neck mixer tap, a plug
    const SZ = ZI0 + 0.33, TOPY = WT2;
    { const tx = SINKX - 0.1, tz = ZI0 + 0.195, TAP = 0x1a1b1d;      // (in front of the window board)
      if (SINK) { stand(k, 'sb-sink', SINK.x, TOPY - 0.17, SINK.z); stand(k, 'sb-tap', tx, TOPY + 0.0015, tz); } else {
      k.box(0.56, 0.004, 0.42, SINKX - 0.1, TOPY + 0.001, SZ, 0xa8acb0); k.box(0.5, 0.004, 0.36, SINKX - 0.1, TOPY + 0.0025, SZ, 0x55585c); k.box(0.46, 0.004, 0.32, SINKX - 0.1, TOPY + 0.0035, SZ, 0x6e7276);
      k.cyl(0.025, 0.025, 0.004, SINKX - 0.1, TOPY + 0.0045, SZ + 0.03, 0x2a2a2c, 12);
      for (let i = 0; i < 6; i++) k.box(0.3, 0.002, 0.008, SINKX + 0.36, TOPY + 0.0012, SZ - 0.15 + i * 0.06, 0x6a6b68);
      k.cyl(0.028, 0.03, 0.04, tx, TOPY + 0.02, tz, TAP, 12); k.cyl(0.014, 0.014, 0.3, tx, TOPY + 0.19, tz, TAP, 10);
      k.parts.push(part(new THREE.TorusGeometry(0.09, 0.014, 6, 14, Math.PI).rotateY(-Math.PI / 2), TAP, [tx, TOPY + 0.34, tz + 0.09]));
      k.cyl(0.014, 0.012, 0.08, tx, TOPY + 0.3, tz + 0.18, TAP, 10); k.box(0.012, 0.012, 0.07, tx + 0.04, TOPY + 0.12, tz, TAP, { rot: [0.5, 0, 0] }); }
      AN.sinkTap = aP({ cx: SINKX - 0.1, cz: SZ, x0: SINKX - 0.33, x1: SINKX + 0.13, z0: SZ - (SINK ? 0.1 : 0.16), z1: SZ + (SINK ? 0.21 : 0.16), y: TOPY + 0.005, top: TOPY, bowlY: TOPY - (SINK ? 0.168 : 0.18), tap: { x: tx, y: TOPY + 0.34, z: tz }, spout: { x: tx, y: TOPY + (SINK ? 0.255 : 0.26), z: tz + 0.18, floorY: TOPY - (SINK ? 0.17 : 0.18) }, drainer: { x0: SINKX + 0.21, x1: SINKX + 0.51, z0: SZ - 0.16, z1: SZ + 0.16 }, win: 0 });
      loose('object', 'the washing-up liquid', 0.5, () => { k.parts.push(part(rbox(0.07, 0.17, 0.045, 0.02), 0x2a9a6a, [SINKX + 0.62, TOPY + 0.085, ZI0 + 0.22])); k.cyl(0.012, 0.016, 0.03, SINKX + 0.62, TOPY + 0.185, ZI0 + 0.22, 0xf4f4f2, 8); k.box(0.05, 0.06, 0.002, SINKX + 0.62, TOPY + 0.09, ZI0 + 0.243, 0xf4f4f2); }); }                                   // the washing-up liquid's bottle (teal)
    await step();
    // the living-room wall: drawers under the GAS HOB, cupboards, the plinth heater; the CHIMNEY HOOD over white bevelled
    // metro tiles; wall units either side of it; then THE OVEN TOWER, LAST
    KR2.kBase(X, 'z', RX, RUN.z0, RUN.z1, -1, { drawers: [[HOB - RW / 2, HOB + RW / 2]], vent: RUN.z1 - RW / 2, open: [0, 2], on: { 0: ['tins', 'oven'] } }); await step();
    KR2.kOvenTower(X, 'z', RX, TOWZ.z0, TOWZ.z1, -1, IH - 0.02); await step();
    KR2.gasHob(X, 'z', RX, HOB, -1, WT2);
    T('metro', RX - 0.012, HOB - 0.45, RX, HOB + 0.45, 0.68, WT2 + 0.34, 0.4); await step();
    KR2.chimneyHood(X, 'z', RX, HOB, -1, ceilAt(HOB)); await step();
    KR2.kWall(X, 'z', RX, ZI0 + 0.35, HOB - 0.47, -1, { ends: [HOB - 0.48] }); await step(); KR2.kWall(X, 'z', RX, HOB + 0.47, TOWZ.z0, -1, { ends: [HOB + 0.48] });
    await step();
    KR2.pansOnHob(X, RX - 0.31, HOB, WT2, 'z'); await step();
    steelSock('z', RX - 0.012, HOB - 0.62, 1.16, -1); await step(); steelSock('z', RX - 0.012, TOWZ.z0 - 0.3, 1.16, -1);
    sign("NAN'S KITCHEN: OPEN 24 HOURS (FOR TEA)", 0.9, 0.18, RX - 0.005, 2.55, (TOWZ.z0 + TOWZ.z1) / 2, -Math.PI / 2, { bg: '#2b2d30', fg: '#ffffff', border: '#6dcfcf', size: 40 }); await step();
    note('GRAVY: KAREN. NO, LISA. NO, KAREN. (NAN IS DOING IT.)', 0.36, 0.13, RX - 0.012, 1.28, HOB + 0.66, -Math.PI / 2, '#fffbe8', '#5a2a14', 30);
    // LISA: the Asda bag for life on the worktop, and her note
    { const ax = LX + 0.3, az = FRZ0 - 1.1, y = TOPY; instead(k, 'xm-asda', [LX + 0.26, y, az - 0.04, Math.PI / 2], () => { k.box(0.32, 0.36, 0.2, ax, y + 0.18, az, 0x5a9a2a); for (const s2 of [-1, 1]) k.box(0.02, 0.16, 0.02, ax + s2 * 0.06, y + 0.42, az, 0x4a8a22);
      k.label('ASDA', 0.24, 0.1, [ax + 0.162, y + 0.2, az], [0, Math.PI / 2, 0], { bg: '#5a9a2a', fg: '#ffffff', border: null, size: 70 });
      k.box(0.12, 0.08, 0.05, ax - 0.05, y + 0.38, az, 0xd8a050); k.box(0.122, 0.03, 0.052, ax - 0.05, y + 0.39, az, 0xc8102e); k.cyl(0.028, 0.03, 0.2, ax + 0.06, y + 0.42, az, 0x5a0a1a, 10); k.cyl(0.012, 0.014, 0.06, ax + 0.06, y + 0.55, az, 0x5a0a1a, 8); }); await step();
      note("LISA'S STAFF DISCOUNT APPLIES TO NOTHING HERE", 0.26, 0.1, ax + 0.05, y + 0.003, az + 0.32, [-Math.PI / 2, 0, Math.PI / 2], '#fffbe8', '#2a6a1a', 30); }
    await step();
    k.spawns.push(new THREE.Vector3(RX - 0.3, WT2 + 0.1, RUN.z0 + 0.35), new THREE.Vector3(RX - 0.35, WT2 + 0.1, HOB + 0.6),
      new THREE.Vector3(LX + 0.32, WT2 + 0.1, FRZ0 - 0.75), new THREE.Vector3(LX + 0.32, WT2 + 0.1, LAR.z1 + 0.85), new THREE.Vector3(LX + 0.3, WT2 + 0.1, LAR.z1 + 0.25));
    // the roof window in the slope over the sink side: the sky through it, a white lining and frame
    { const x0 = 1.95, x1 = 2.9, z0 = ZI0 + 1.05, z1 = ZI0 + 2.0, yA = ceilAt(z0) - 0.01, yB = ceilAt(z1) - 0.01, ang = Math.atan2(yB - yA, z1 - z0), L = Math.hypot(z1 - z0, yB - yA);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, yA, z0, x1, yA, z0, x1, yB, z1, x0, yA, z0, x1, yB, z1, x0, yB, z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TX.skylightTex(), side: THREE.DoubleSide })); scene.add(m);
      for (const x of [x0, x1]) k.box(0.07, 0.06, L + 0.07, x, (yA + yB) / 2 - 0.02, (z0 + z1) / 2, 0xf6f6f4, { rot: [-ang, 0, 0] });
      for (const [z, y] of [[z0, yA], [z1, yB]]) k.box(x1 - x0 + 0.07, 0.06, 0.07, (x0 + x1) / 2, y - 0.02, z, 0xf6f6f4);
      k.box(x1 - x0 - 0.04, 0.02, 0.02, (x0 + x1) / 2, (yA + yB) / 2 - 0.012, (z0 + z1) / 2, 0xf0f0ee, { rot: [-ang, 0, 0] }); }
    await step();
    // THE FRIDGE on the left-hand wall, recessed into the old cupboard's space: magnets and notes (its doors face into the
    // kitchen, toward +x); a cupboard over it
    // THE FRIDGE (black American, two doors that open: the freezer on the left, the fridge on the right, lit inside, the
    // Christmas food in it, a few things you can take out); the notes and magnets on its doors
    const FD2 = 0.72, FH = 1.79, FR = { front: LX + FD2 + 0.012 }, fzm = FRZ0 + 0.45, fz0 = FRZ0, fz1 = FRZ0 + 0.9;
    const BIGF = has(['sf-fridge-in', 'sf-fridge-door', 'sf-freezer-door']);
    { const BLK = 0x1c1d1f, IN = 0xeef2f4, xb = LX + 0.02, xf = LX + FD2 - 0.03, RACK = has('sb-doorrack'), SD = RACK ? 0.505 : FD2 - 0.1;      // (the shelves stop short of the racks in the doors)
      if (BIGF) stand(k, 'sf-fridge-in', LX + FD2 - 0.03, 0, fzm, Math.PI / 2); else {
      k.box(FD2 - 0.03, 0.04, fz1 - fz0, LX + (FD2 - 0.03) / 2, 0.02, fzm, BLK); k.box(FD2 - 0.03, 0.04, fz1 - fz0, LX + (FD2 - 0.03) / 2, FH - 0.02, fzm, BLK);
      for (const z of [fz0 + 0.02, fz1 - 0.02]) k.box(FD2 - 0.03, FH, 0.04, LX + (FD2 - 0.03) / 2, FH / 2, z, BLK);
      k.box(0.02, FH, fz1 - fz0, xb, FH / 2, fzm, IN); k.box(FD2 - 0.05, FH - 0.08, 0.03, LX + (FD2 - 0.05) / 2 + 0.02, FH / 2, fz0 + 0.36, IN);    // the back, the divider
      k.box(0.012, FH - 0.08, 0.03, LX + FD2 - 0.039, FH / 2, fzm, BLK);      // (the upright the two doors shut on: no light down the join)
      k.box(0.006, FH - 0.1, 0.32, xb + 0.012, FH / 2, (fz0 + 0.36 + fz1) / 2, IN); k.box(0.006, FH - 0.1, 0.3, xb + 0.012, FH / 2, (fz0 + fz0 + 0.36) / 2, 0xe2eaf0);
      for (const y of [0.45, 0.85, 1.25]) { k.box(SD, 0.008, 0.48, LX + SD / 2 + 0.03, y, (fz0 + 0.38 + fz1) / 2, 0xdfe9ee); k.box(SD, 0.008, 0.3, LX + SD / 2 + 0.03, y + 0.05, fz0 + 0.19, 0xdfe9ee); if (RACK) { k.box(0.008, 0.016, 0.48, LX + SD + 0.03, y, (fz0 + 0.38 + fz1) / 2, 0xb4c4cc); k.box(0.008, 0.016, 0.3, LX + SD + 0.03, y + 0.05, fz0 + 0.19, 0xb4c4cc); } } }
      const CRISP = stand(k, 'sb-crisper', LX + (FD2 - 0.12) / 2 + 0.045, 0.062, (fz0 + 0.38 + fz1) / 2, Math.PI / 2, { k: [1.02, 1.04, 1.02] }); if (!CRISP) k.box(FD2 - 0.12, 0.22, 0.46, LX + (FD2 - 0.12) / 2 + 0.04, 0.17, (fz0 + 0.38 + fz1) / 2, 0xd8ecf2); if (!CRISP) k.box(0.012, 0.06, 0.3, LX + FD2 - 0.075, 0.25, (fz0 + 0.38 + fz1) / 2, 0xb8d0d8); if (!CRISP) for (let i = 0; i < 5; i++) k.parts.push(part(sph(0.04, 8, 6), [0x3a8a2a, 0xd84a2a, 0xe8c838, 0x3a8a2a, 0xe86a2a][i], [LX + 0.25 + (i % 3) * 0.12, 0.22, fz0 + 0.5 + Math.floor(i / 3) * 0.15]));       // the salad drawer
      k.lamp(xb + 0.15, FH - 0.12, (fz0 + 0.38 + fz1) / 2, 0xeef6ff, 0.04, true); k.lamp(xb + 0.15, FH - 0.12, fz0 + 0.18, 0xeef6ff, 0.03, true);
      // what's in it: the trifle, the cheese board, the cream, the leftovers; frozen peas and ice cream in the freezer
      const fzc = (fz0 + 0.38 + fz1) / 2;
      const F1 = Math.PI / 2, full = has(['sb-trifle', 'sb-cheeseboard', 'sb-cream', 'sb-butter', 'sb-eggs', 'sb-tubs']);
      if (full) for (const [id, o, y, u, a = 0, kk = 1] of [['sb-cheeseboard', 0.27, 0.454, 0.1, 0.1], ['sb-trifle', 0.3, 0.854, -0.1, 0.4], ['sb-cream', 0.46, 0.854, 0.155, 0.1], ['sb-eggs', 0.26, 0.854, 0.13, -0.05], ['sb-butter', 0.47, 0.854, -0.13, 0.12], ['sb-tubs', 0.3, 1.254, 0.035, 0.06, 0.95], ['sb-jam', 0.44, 1.254, 0.16, -0.2]]) stand(k, id, LX + o, y, fzc + u, F1 + a, { k: kk });
      if (!full) { k.cyl(0.1, 0.09, 0.12, LX + 0.3, 0.92, fzc - 0.1, 0xe8f2f6, 16); k.cyl(0.095, 0.095, 0.04, LX + 0.3, 0.97, fzc - 0.1, 0xf4ecd8, 16); k.cyl(0.095, 0.095, 0.05, LX + 0.3, 0.9, fzc - 0.1, 0xc8102e, 16);
      k.box(0.24, 0.02, 0.16, LX + 0.32, 0.465, fzc + 0.08, 0x8a6a48); for (let i = 0; i < 4; i++) k.box(0.06, 0.04, 0.05, LX + 0.25 + (i % 2) * 0.1, 0.495, fzc + 0.04 + Math.floor(i / 2) * 0.08, [0xf2d878, 0xf4f0e0, 0xe8b860, 0xb8d070][i]);
      k.cyl(0.035, 0.035, 0.12, LX + 0.45, 0.91, fzc + 0.15, 0xf4f4f2, 12); k.box(0.2, 0.06, 0.14, LX + 0.3, 1.29, fzc + 0.05, 0xf2f2ee); k.box(0.21, 0.01, 0.15, LX + 0.3, 1.325, fzc + 0.05, 0xb8d8e8); }
      // the freezer: a bag of peas, a tub of ice cream, a box of fish fingers (one on each shelf)
      const cold = has(['sb-frozen-peas', 'sb-icecream', 'sb-fishfingers', 'sb-frozen-roasties']);
      if (cold) for (const [id, o, y, u, a = 0] of [['sb-frozen-peas', 0.46, 0.504, 0, 0.06], ['sb-frozen-roasties', 0.25, 0.504, 0, -0.05], ['sb-frozen-roasties', 0.44, 0.042, 0, 0.05], ['sb-frozen-peas', 0.42, 0.1, 0.01, -0.12], ['sb-frozen-peas', 0.2, 0.042, 0, 0.1], ['sb-icecream', 0.45, 0.904, 0.05, 0.1], ['sb-icecream', 0.29, 0.904, -0.05, -0.3], ['sb-fishfingers', 0.42, 1.304, 0, 0.04], ['sb-fishfingers', 0.41, 1.3515, 0.004, -0.08]]) stand(k, id, LX + o, y, fz0 + 0.19 + u, Math.PI / 2 + a);
      if (!cold) { const fx2 = LX + 0.3, fz2 = fz0 + 0.19; k.parts.push(part(rbox(0.18, 0.05, 0.13, 0.024), 0x2a8a3a, [fx2, 0.527, fz2])); k.label('PEAS', 0.08, 0.03, [fx2, 0.553, fz2], [-Math.PI / 2, 0, -Math.PI / 2], { bg: '#2a8a3a', fg: '#ffffff', border: null, size: 60 }); await step();
        k.cyl(0.07, 0.065, 0.11, fx2, 0.955, fz2, 0xf4ece0, 16); k.cyl(0.072, 0.072, 0.012, fx2, 1.012, fz2, 0x5a2a1a, 16);
        k.box(0.2, 0.045, 0.12, fx2, 1.323, fz2, 0x1e5aa8); k.label('FISH FINGERS', 0.12, 0.03, [fx2, 1.346, fz2], [-Math.PI / 2, 0, -Math.PI / 2], { bg: '#1e5aa8', fg: '#ffd84a', border: null, size: 50 }); }
      // the top shelf's cartons (milk, orange juice); the leftover turkey on a plate under foil on the bottom shelf
      const carton = (x, z, col, txt) => { k.box(0.07, 0.17, 0.07, x, 1.339, z, 0xf8f8f6); k.box(0.072, 0.07, 0.072, x, 1.33, z, col); const g = new THREE.CylinderGeometry(0.0495, 0.0495, 0.07, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, 0.55, 1); k.parts.push(part(g, 0xf8f8f6, [x, 1.44, z]));
        k.label(txt, 0.06, 0.025, [x + 0.0365, 1.33, z], [0, Math.PI / 2, 0], { bg: '#' + col.toString(16).padStart(6, '0'), fg: '#ffffff', border: null, size: 50 }); };
      loose('object', 'a carton of milk', 1.0, () => carton(LX + 0.2, fzc + 0.2, 0x1e5aa8, 'MILK')); await step();
      loose('object', 'a carton of orange juice', 1.0, () => carton(LX + 0.18, fzc - 0.19, 0xe8801e, 'JUICE'));
      loose('object', 'the leftover turkey', 1.2, () => { const tx = LX + 0.22, tz = fzc - 0.14; k.cyl(0.11, 0.1, 0.015, tx, 0.463, tz, 0xf4f4f2, 18); k.parts.push(part(new THREE.SphereGeometry(0.085, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xc8ccd0, [tx, 0.47, tz], [0, 0, 0], [1.1, 0.7, 1]));
        for (let i = 0; i < 6; i++) k.box(0.05, 0.002, 0.004, tx - 0.04 + i * 0.016, 0.47 + 0.055 - Math.abs(i - 2.5) * 0.008, tz, 0xe2e4e6, { rot: [0, 0.5, 0.3] }); });      // (the foil's creases)
      fixedSpawns.push({ id: 'beercan', pos: new THREE.Vector3(LX + 0.45, FL + 1.32, fzc - 0.12) }, { id: 'cokezero', pos: new THREE.Vector3(LX + 0.48, FL + 0.52, fzc - 0.15) }, { id: 'mincepie', pos: new THREE.Vector3(LX + 0.5, FL + 0.9, fzc + 0.05) }, { id: 'lemonade', pos: new THREE.Vector3(LX + 0.45, FL + 0.6, fzc + 0.12) });
      for (let i = 0; i < 4; i++) k.colliders.push({ min: new THREE.Vector3(xb, 0, fz0 + 0.38), max: new THREE.Vector3(xf, [0.45, 0.85, 1.25, 0.3][i], fz1 - 0.04) });
      k.blockers.push({ x0: LX, x1: LX + FD2, z0: fz0, z1: fz1, y1: FH }); }
    await step();
    // the doors: the freezer's (left, hinged at its far edge) and the fridge's (right, with the notes and magnets)
    const fx = FR.front, R2 = Math.PI / 2, doorSlab = (z0, z1) => { if (BIGF) return stand(k, z0 < fzm - 0.1 ? 'sf-freezer-door' : 'sf-fridge-door', LX + FD2, 0, (z0 + z1) / 2, Math.PI / 2); k.box(0.06, FH - 0.04, z1 - z0 - 0.006, LX + FD2 - 0.0, FH / 2, (z0 + z1) / 2, 0x1c1d1f); k.box(0.004, FH - 0.08, z1 - z0 - 0.04, LX + FD2 + 0.032, FH / 2, (z0 + z1) / 2, 0x26282a); };
    // (the racks inside each door, and what's in them: [which, rack, along])
    const rack = (z, w, L) => { if (!stand(k, 'sb-doorrack', LX + FD2 - 0.0305, 0.33, z, -R2, { k: [w, 1, 1] })) return; for (const [id, r, u, a, up] of L) { const y = 0.33 + [0.036, 0.406, 0.756, 1.076][r], x = LX + FD2 - 0.031 - 0.063; if (up) stand(k, id, x + a, y + up, z + u, -R2, { turn: [R2, 0, 0] }); else stand(k, id, x, y, z + u, -R2 + (id === 'sb-butter' ? 0 : u * 2)); } };      // (up: a flat box or bag stood on its edge, its front to you, that far up to its middle; a: how far back in the rack)
    const frD = [];
    frD.push(opener("the freezer's door", [LX + FD2, 0, fz0], { axis: 'y', angle: 1.8, whole: ['sf-freezer-door'] }, () => { doorSlab(fz0, fzm); rack(fz0 + 0.1925, 0.76, [['sb-frozen-roasties', 0, 0.0, 0.058, 0.081], ['sb-frozen-peas', 0, 0.012, 0.014, 0.071], ['sb-fishfingers', 1, 0.006, 0.05, 0.061], ['sb-fishfingers', 1, -0.014, 0.006, 0.061], ['sb-frozen-peas', 2, 0.006, 0.026, 0.071], ['sb-frozen-roasties', 3, 0.0, 0.056, 0.081], ['sb-fishfingers', 3, 0.01, -0.002, 0.061]]); if (BIGF) return; k.box(0.04, 0.7, 0.025, fx + 0.03, 1.05, fzm - 0.05, 0x7a7d80); k.box(0.012, 0.3, 0.2, fx + 0.02, 1.15, fz0 + 0.2, 0x2c2e30); k.box(0.012, 0.02, 0.14, fx + 0.024, 1.32, fz0 + 0.2, 0x58c8ff); })); await step();
    frD.push(opener("the fridge's door", [LX + FD2, 0, fz1], { axis: 'y', angle: -1.8, whole: ['sf-fridge-door'] }, () => { doorSlab(fzm, fz1); rack(fz1 - 0.24, 1, [['sb-sauce', 0, -0.12], ['sb-sauce', 0, -0.045], ['coke', 0, 0.04], ['coke', 0, 0.115], ['sb-jam', 1, -0.13], ['sb-jam', 1, -0.05], ['sb-cream', 1, 0.035], ['sb-cream', 1, 0.12], ['sb-custard', 2, -0.1], ['sb-jam', 2, 0.0], ['sb-butter', 3, 0.09], ['sb-butter', 3, -0.08]]); if (!BIGF) k.box(0.04, 0.7, 0.025, fx + 0.03, 1.05, fzm + 0.05, 0x7a7d80);
      note('DINNER AT 2. NAN GETS HANGRY AT 2:01', 0.38, 0.2, fx, 1.6, fzm + 0.24, R2, '#fff3c0', '#c8102e', 40, '#c8102e');
      note("SOPHIE: BOXING DAY BRUNCH WITH THE GIRLS, 11AM (BOTTOMLESS. OBVIOUSLY.)", 0.36, 0.15, fx, 1.35, fzm + 0.244, R2, '#e0f0ff', '#1a3a8a', 30);
      note("TOMMY: NO 'SYNERGY' AT THE DINNER TABLE", 0.34, 0.12, fx, 1.05, fzm + 0.24, R2, '#ffe6f0', '#6a1a4a', 30);
      note('PAUL: YOU CAN ARGUE WITH THE GRAVY AFTER DINNER. NOT BEFORE.', 0.36, 0.15, fx, 0.8, fzm + 0.244, R2, '#e8ffe0', '#1a5a1a', 30);
      note('CHARLI: YES, YOU LITERALLY SAID THAT', 0.34, 0.12, fx, 0.55, fzm + 0.24, R2, '#fff', '#8a1aa0', 30);
      k.box(0.008, 0.11, 0.16, fx + 0.002, 0.42, fzm + 0.24, 0x7aa0c8); }));
    await step();
    FRIDGE = { x: fx + 0.35, z: fzm };
    // (no loose magnets on this door: some were over the freezer's half, and hung in the air when this one opened)
    // (its front: the two doors' faces, facing +x; magnets put on it should ride on the doors: doors[0] the freezer's, doors[1] the fridge's)
    AN.fridgeFront = aP({ x: LX + FD2 + 0.03, cx: LX + FD2 + 0.03, cy: FH / 2, cz: fzm, z0: fz0, z1: fz1, y0: 0.08, y1: FH - 0.04, w: fz1 - fz0, h: FH - 0.12, nx: 1, nz: 0, ux: 0, uz: 1, ice: { u0: -0.325, u1: -0.125, y0: 0.93, y1: 1.24 }, doors: frD.filter(Boolean).map(d => d.group) });
    F.downlight(k, (XC0 + XC1) / 2, IH, LAR.z1 + 0.6); F.downlight(k, (XC0 + XC1) / 2, IH, FRZ0 + 0.45);
    await step();
    // THE ISLAND: dark woodgrain, LANDSCAPE (its length along x, parallel to the back wall) between the fridge and the oven
    // tower, its far end (toward the oven) ROUNDED, a deep overhang along the front for the FOUR TALL DARK GREY STOOLS; on
    // it the turkey resting, the pudding, the black PREPARE board, the colander, a flask, a yogurt, a slice of cake, a
    // waffle, a can, the tubs; place settings for the three on the stools nearest the table
    const IS = { x: (LF + RF) / 2, z: ZI0 + 0.62 + 1.08 + 0.46, w: 1.5, d: 0.92 };
    KR2.roundIsland(X, IS.x, IS.z, IS.w, IS.d, 0.3); await step(); ISLAND = { x: IS.x, z: IS.z - 0.12 }; LARDER = { x: LX + 0.3, z: (LARZ.z0 + LARZ.z1) / 2 }; KCOUNTER = { x: LX + 0.32, z: FRZ0 - 0.55 };
    // (two stools along the front, one round each end: the far end's the rounded one. The near end's is tucked in close,
    // so there's still a way past it between the island and the units to the back door and the sink)
    const stools = []; for (const [sx, sz, ry] of [[IS.x - 0.38, IS.z + IS.d / 2 + 0.24, Math.PI], [IS.x + 0.38, IS.z + IS.d / 2 + 0.24, Math.PI], [IS.x - IS.w / 2 - 0.27, IS.z - 0.26, Math.PI / 2], [IS.x + IS.w / 2 + 0.37, IS.z, -Math.PI / 2]]) { loose('furniture', 'a bar stool', 7, () => KR2.darkStool(X, sx, sz, ry)); await step(); stools.push(k.seats[k.seats.length - 1]); }
    { const y = 0.93, x = IS.x - 0.42, z = IS.z - 0.2; instead(k, 'xm-turkey', [x, y, z], () => { k.box(0.46, 0.06, 0.34, x, y + 0.03, z, 0x9aa0a8); k.box(0.42, 0.02, 0.3, x, y + 0.05, z, 0x6a3a14);
      k.parts.push(part(sph(0.16, 14, 10), 0xc0742c, [x, y + 0.15, z], [0, 0, 0], [1.3, 0.85, 1])); for (const s2 of [-1, 1]) { k.parts.push(part(sph(0.06, 8, 6), 0xb0642a, [x + 0.15, y + 0.12, z + s2 * 0.1], [0, 0, 0], [1.6, 0.8, 0.8])); k.parts.push(part(cyl(0.012, 0.012, 0.06, 5), 0xf4f0e6, [x + 0.25, y + 0.13, z + s2 * 0.1], [0, 0, Math.PI / 2])); } });
      note('TURKEY IN: 9AM. TURKEY OUT: WHEN NAN SAYS.', 0.3, 0.1, IS.x - 0.7, y + 0.005, z, [-Math.PI / 2, 0, Math.PI / 2], '#fff2e0', '#8a1a1a', 30);
      k.spawns.push(new THREE.Vector3(x, y + 0.32, z));
      const px = IS.x + 0.48, pz = IS.z - 0.3; instead(k, 'xm-pudding', [px, y, pz, 0.35], () => { k.cyl(0.13, 0.12, 0.02, px, y + 0.01, pz, 0xf4f4f4, 14); k.parts.push(part(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x3a1a0e, [px, y + 0.02, pz])); k.parts.push(part(new THREE.SphereGeometry(0.102, 12, 4, 0, Math.PI * 2, 0, 0.6), 0xf4f0e0, [px, y + 0.02, pz])); for (let i = 0; i < 3; i++) k.parts.push(part(new THREE.IcosahedronGeometry(0.02, 0), i ? 0x1e5a2a : 0xc8102e, [px + (i - 1) * 0.02, y + 0.13, pz])); }); await step();
      k.spawns.push(new THREE.Vector3(px, y + 0.15, pz), new THREE.Vector3(IS.x + 0.05, y + 0.08, IS.z - 0.25)); }
    await step();
    { const y = 0.93, bx = IS.x + 0.02, bz = IS.z - 0.22;     // (the front half is kept clear for the three place settings)
      loose('object', 'the PREPARE chopping board', 0.9, () => { k.box(0.4, 0.012, 0.3, bx, y + 0.006, bz, 0x111112, { rot: [0, 0.06, 0] }); k.label('prepare', 0.38, 0.28, [bx, y + 0.0125, bz], yxz(-Math.PI / 2, 0.06), { tex: TX.prepareTex() }); }); await step();
      loose('object', 'a slice of cake', 0.3, () => { k.box(0.11, 0.022, 0.1, IS.x - 0.62, y + 0.011, IS.z + 0.04, 0x6a3e1a); k.box(0.12, 0.024, 0.11, IS.x - 0.62, y + 0.012, IS.z + 0.04, 0xe6eef2, { rot: [0, 0.2, 0] }); }); }
    for (const dx of [-0.4, 0.4]) F.globePendant(k, IS.x + dx, IS.z, ceilAt(IS.z) - 0.02, 1.75);
    await step();
    // THE TABLE for six: the chunky oak table running front to back under a red/pink POLKA-DOT cloth, three dark grey
    // high-back chairs down each side; crackers, crowns, plates, place cards, food. Christmas dinner is for nine: the six at
    // the table and the three on the island's stools nearest it (Jimmy's on a stool: leg room). Nan at the head of the
    // table: the window end, the living-room side
    { const { x: TX, z: TZ, w: TW, d: TD, h: TH } = TBL;
      KR2.polkaTable(X, TX, TZ, TW, TD, TH);
      const s0 = k.seats.length, cx = TW / 2 + 0.33;
      for (const dz of [0.6, 0, -0.6]) { loose('furniture', 'a dining chair', 6, () => KR2.greyChair(X, TX + cx, TZ + dz, -Math.PI / 2)); await step(); loose('furniture', 'a dining chair', 6, () => KR2.greyChair(X, TX - cx, TZ + dz, Math.PI / 2)); await step(); }
      const chairs = k.seats.slice(s0);
      quizSeats.push(...[chairs[2], chairs[4]].map(s => ({ ...s })));                                                   // (two of the chairs count for the TV too)
      const near = stools.slice().sort((p, q) => Math.hypot(p.x - TX, p.z - TZ) - Math.hypot(q.x - TX, q.z - TZ)).slice(0, 3);
      const all = [...chairs.map(s => [s, { x0: TX - TW / 2, x1: TX + TW / 2, z0: TZ - TD / 2, z1: TZ + TD / 2, y: TH + 0.004 }]), ...near.map(s => [s, { x0: IS.x - IS.w / 2, x1: IS.x + IS.w / 2, z0: IS.z - IS.d / 2, z1: IS.z + IS.d / 2, y: 0.93 }])];
      all.forEach(([s, B], n) => { const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), TY = B.y, px = Math.max(B.x0 + 0.16, Math.min(B.x1 - 0.16, s.x + fx * 0.46)), pz = Math.max(B.z0 + 0.16, Math.min(B.z1 - 0.16, s.z + fz * 0.46));
        dinnerSeats.push({ x: s.x, z: s.z, yaw: s.yaw, h: s.h, name: NAMES[n] });
        // (each place from the side you sit: a slate, the plate and napkin with a paper hat on, the fork on the left, the knife and spoon on the right, your name propped in front, a glass of wine and one of water)
        const ry = Math.atan2(fx, fz), cx2 = Math.cos(ry), sx = Math.sin(ry), at = (right, on) => [px - cx2 * right + fx * on, pz + sx * right + fz * on], laid = has(['xm-setting-sb', 'xm-crown-' + (n % 5 + 1), 'xm-card', 'xm-glasses-red', 'xm-glasses-white']);
        if (laid) { const you = ry + Math.PI, put = (id, right, on, up = 0, turn = 0, how) => { const [x, z] = at(right, on); return stand(k, id, x, TY + up, z, you + turn, how); };
          put('xm-setting-sb', 0, 0); put('xm-crown-' + (n % 5 + 1), 0, 0.004, 0.0212, n * 1.7); put('xm-card', 0, -0.13); if (n || !put('sherry', 0.13, 0.16)) put(n % 3 ? 'xm-glasses-white' : 'xm-glasses-red', 0.13, 0.165); }
        else { k.cyl(0.13, 0.12, 0.015, px, TY + 0.008, pz, 0x4a4e55, 32); k.cyl(0.11, 0.1, 0.012, px, TY + 0.018, pz, 0xffffff, 32); k.cyl(0.06, 0.06, 0.002, px, TY + 0.025, pz, 0xe8e0c8, 24);
        k.parts.push(part(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 20, 1, true), [0xffd84a, 0xc8102e, 0x2a8a4a, 0x1e88e5, 0xe86aa0][n % 5], [px, TY + 0.05, pz])); }
        if (!stand(k, n % 2 && has('xm-cracker') ? 'xm-cracker' : 'cracker', ...((q) => [q[0], TY, q[1]])(!laid ? at(-0.158, 0) : NAMES[n] === 'JIMMY' ? at(-0.174, -0.106) : at(-0.187, 0)), ry + Math.PI / 2 + (laid && NAMES[n] === 'JIMMY' ? 1.03 : 0))) k.box(0.04, 0.04, 0.2, px + cx2 * 0.15, TY + 0.02, pz - sx * 0.15, n % 2 ? 0xc8102e : 0x1e5a2a, { rot: [0, ry, 0] });
        if (!laid) { k.box(0.015, 0.004, 0.15, px - cx2 * 0.14, TY + 0.004, pz + sx * 0.14, 0xc8ccd0, { rot: [0, ry, 0] }); k.box(0.015, 0.004, 0.15, px + cx2 * 0.15 + cx2 * 0.05, TY + 0.004, pz - sx * 0.2, 0xc8ccd0, { rot: [0, ry, 0] });
        { const gx = px + fx * 0.17 + cx2 * 0.13, gz = pz + fz * 0.17 - sx * 0.13, W = n === 0 ? 0x6a3a1a : n % 3 ? 0xf0e0a0 : 0x8a1a2a;      // (a glass each, with something in it)
          if (stand(k, 'glass', gx, TY, gz, n, { k: 0.8 })) k.cyl(0.031, 0.027, 0.045, gx, TY + 0.03, gz, W, 18); else { k.cyl(0.03, 0.025, 0.11, gx, TY + 0.055, gz, 0xd8eef6, 8); k.cyl(0.026, 0.022, 0.05, gx, TY + 0.03, gz, W, 8); } } }
        k.label(NAMES[n] === 'JIMMY' ? 'JIMMY (THE STOOL: LEG ROOM)' : NAMES[n] === 'NAN' ? 'NAN (THE BOSS)' : NAMES[n], 0.16, 0.05, [px - fx * 0.13, TY + 0.035, pz - fz * 0.13], yxz(-0.5, ry + Math.PI), { bg: '#ffffff', fg: '#8a1a1a', border: '#d4af37', size: 40 }); }); await step();
      const y = TH + 0.004;
      if (!stand(k, 'xm-roasties', TX + 0.02, y, TZ - 0.3, 0.4)) { k.cyl(0.15, 0.12, 0.05, TX + 0.02, y + 0.025, TZ - 0.3, 0xf4f4f4, 32); if (!heap(k, 'roastie', TX + 0.02, y + 0.05, TZ - 0.3, 0.095, 7, 3)) for (let i = 0; i < 12; i++) k.parts.push(part(sph(0.03, 6, 4), 0xd89a3a, [TX + 0.02 + Math.cos(i * 2.4) * 0.08 * (i % 3 / 2 + 0.3), y + 0.07, TZ - 0.3 + Math.sin(i * 2.4) * 0.08 * (i % 3 / 2 + 0.3)], [0, 0, 0], [1.3, 0.9, 1])); }
      if (!stand(k, 'xm-sprouts', TX - 0.06, y, TZ + 0.3, 1.1)) { k.cyl(0.11, 0.09, 0.05, TX - 0.06, y + 0.025, TZ + 0.3, 0xf4f4f4, 28); if (!heap(k, 'sprout', TX - 0.06, y + 0.05, TZ + 0.3, 0.066, 7, 3)) for (let i = 0; i < 14; i++) k.parts.push(part(sph(0.022, 6, 4), 0x4a8a2a, [TX - 0.06 + Math.cos(i * 2.1) * 0.06 * ((i % 4) / 3), y + 0.06, TZ + 0.3 + Math.sin(i * 2.1) * 0.06 * ((i % 4) / 3)])); }
      if (!stand(k, 'xm-gravyboat', TX + 0.03, y, TZ + 0.62, Math.PI / 2)) { k.parts.push(part(sph(0.07, 20, 14), 0xf4f4f4, [TX + 0.04, y + 0.05, TZ + 0.62], [0, 0, 0], [0.9, 0.7, 1.6])); k.cyl(0.07, 0.07, 0.005, TX + 0.04, y + 0.085, TZ + 0.62, 0x5a2a14, 24); }
      for (const [x, z] of [[TX + 0.02, TZ - 0.3], [TX - 0.06, TZ + 0.3], [TX + 0.04, TZ + 0.62]]) k.spawns.push(new THREE.Vector3(x, TH + 0.1, z));
      note("NO ELBOWS ON THE TABLE. NO PHONES AT THE TABLE. (NAN'S RULES.)", 0.3, 0.1, TX, y + 0.002, TZ - TD / 2 + 0.1, [-Math.PI / 2, 0, 0], '#fffbe8', '#8a1a1a', 28);
      // a linear pendant over the table (along it)
      const ct = ceilAt(TZ) - 0.02; if (!stand(k, 'sb-barlamp', TX, 1.95, TZ, Math.PI / 2)) k.box(0.12, 0.06, 1.2, TX, 1.95, TZ, 0x1e1f21); for (const dz of [-0.45, 0, 0.45]) { const c2 = ceilAt(TZ + dz) - 0.02; k.box(0.008, c2 - 1.95, 0.008, TX, (c2 + 1.95) / 2, TZ + dz, 0x2a2a2a); k.lamp(TX, 1.92, TZ + dz, 0xfff0d0, 0.035, true); }
      void ct; k.pool(TX, TH + 0.01, TZ, 1.4, 0xffc070); }
    await step();
    // the walls: the HANGRY-O-METER on the bare living-room wall past the oven tower (nothing under it), BREAK GLASS by the
    // back door, the cards, the photos
    { const xf = RX, hz = (TOWZ.z1 + D.kl.z0 - 0.07) / 2;
      if (!stand(k, 'dt-hangry-sb', xf, 1.32, hz, -Math.PI / 2)) { k.parts.push(part(cyl(0.3, 0.3, 0.04, 28), 0x2b2d30, [xf - 0.02, 1.62, hz], [0, 0, Math.PI / 2])); const m = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), new THREE.MeshLambertMaterial({ map: hangryTex() })); await step(); m.position.set(xf - 0.045, 1.62, hz); m.rotation.y = -Math.PI / 2; scene.add(m); }
      note('1:58. TWO MINUTES.', 0.3, 0.06, xf - 0.012, 2.02, hz, -Math.PI / 2, '#fffbe8', '#c8102e', 34);
      const bx = BKD.x1 + 0.52, zf = ZI0; const bg = stand(k, 'xd-break-sb', bx, 1.35, zf, 0); if (!bg) { R(bx - 0.25, zf, bx + 0.25, zf + 0.02, 0.4, 1.55, 0x8a0a1a); R(bx - 0.25, zf, bx + 0.25, zf + 0.1, 0.04, 1.37, 0xc8102e); R(bx - 0.25, zf, bx + 0.25, zf + 0.1, 0.06, 1.72, 0xc8102e); for (const s of [-1, 1]) R(bx + s * 0.23 - 0.02, zf, bx + s * 0.23 + 0.02, zf + 0.1, 0.4, 1.55, 0xc8102e);
      for (let i = 0; i < 18; i++) k.box(0.05, 0.03, 0.03, bx - 0.18 + (i % 6) * 0.07, 1.43 + Math.floor(i / 6) * 0.06, zf + 0.05, [0x8a1aa0, 0xffd84a, 0x2a8a4a, 0xc8102e, 0x1e88e5, 0xff7a00][i % 6], { rot: [0, 0, (i % 3 - 1) * 0.5] }); }
      glassQuad([bx - 0.21, 1.37, zf + 0.095], [bx + 0.21, 1.37, zf + 0.095], [bx + 0.21, 1.62, zf + 0.095], [bx - 0.21, 1.62, zf + 0.095]);
      sign('IN CASE OF HANGRY NAN: BREAK GLASS', 0.46, 0.1, bx, 1.69, zf + 0.105, 0, { bg: '#c8102e', fg: '#ffffff', border: null, size: 40 }); await step();
      note('(QUALITY STREETS INSIDE. NOT THE COCONUT ONES.)', 0.42, 0.07, bx, bg ? 1.262 : 1.3, zf + 0.012, 0, '#ffffff', '#c8102e', 30);
      { const on = has(['xd-cards-a', 'xd-cards-b']), y = on ? 2.25 : 2.22, z = ZI1 - (on ? 0.15 : 0.02); cardString(k, [XK + 0.2, y, z], [P1 - 0.3, y, z], 'x', -1, rnd, 22); }      // (the real ones hang in front of the curtain pole, not behind it)
      await step();
      fam('z', XK + DW, (ZK + SL.z0) / 2, 1.6, 0.8, 0.56, 1, ['karen', 'paul', 'tommy', 'charli'], 'beach', 'Karen, Paul, Tommy & Charli · Tenerife');
      fam('x', ZI1, WF.kit[1] + 0.55, 1.55, 0.42, 0.55, -1, ['tommy'], 'studio', 'Tommy · Marketing Award (for crisps)');
      fam('z', XK + DW, (SL.z1 + 0.05 + ZI1) / 2, 1.6, 0.24, 0.34, 1, ['charli'], 'studio', 'Charli · "I said that first"'); await step();
      fam('z', P1 - 0.06, (D.kl.z1 + ZI1) / 2, 1.6, 0.34, 0.42, -1, ['karen', 'lisa'], 'studio', 'Karen & Lisa · already arguing');
      // THE DINING END, from the photo: the telly on the wall beside the window (a little box on a glass shelf under it),
      // grey eyelet curtains drawn back with rope tie-backs, white vertical blinds, a white radiator under the window
      KR2.wallTV(X, 'x', ZI1, XK + DW + 0.26, 1.86, -1, { w: 0.44, h: 0.27, shelf: true });      // (clear of the gathered curtain)
      RM.curtainPole(X, 'x', ZI1 - 0.09, WF.kit[0] - 0.34, WF.kit[1] + 0.32, 2.2, -1); await step();
      RM.drawnCurtain(X, { axis: 'x', c: ZI1, nr: -1, aw: WF.kit[0] - 0.25, ua: 1, top: 2.17, tieY: 1.05, wTop: 0.26, wBot: 0.3 }); await step();      // (gathered clear of the telly)
      RM.drawnCurtain(X, { axis: 'x', c: ZI1, nr: -1, aw: WF.kit[1] + 0.3, ua: -1, top: 2.17, tieY: 1.05, wTop: 0.26, wBot: 0.3 }); await step();
      KR2.verticalBlind(X, 'x', HZ1 - 0.06, WF.kit[0], WF.kit[1], 2.03, 1.08, -1); await step();
      RM.radiatorTRV(X, ZI1, (WF.kit[0] + WF.kit[1]) / 2, 1.0, -1, { y: 0.42 });
      F.socket(k, 'z', P1 - 0.06, D.kl.z1 + 0.45, 0.3, -1); F.socket(k, 'z', P1 - 0.06, D.kl.z1 + 0.2, 1.2, -1, { sw: true }); }
    await step();
    // THE DOUBLE GLAZED DOORS into the living room (1.6 m): lined and architraved, both leaves open into the living room:
    // one folded back flat against the living-room wall, the other stood open beside the sofa's arm
    F.architrave(k, 'z', P1, D.kl.z0, D.kl.z1, 2.1, 0.12);
    { const lw = (D.kl.z1 - D.kl.z0) / 2 - 0.02;
      door('the living room door', P1 + 0.068, D.kl.z0 + 0.045, -Math.PI / 2, () => KR2.oakGlazedLeaf(X, P1 + 0.068, D.kl.z0 + 0.045, 0, lw, { h: 2.06 })); await step();
      door('the living room door', P1 + 0.06 + 0.09, D.kl.z1 + 0.075, Math.PI - 0.08, () => KR2.oakGlazedLeaf(X, P1 + 0.06 + 0.09, D.kl.z1 + 0.075, Math.PI / 2 - 0.08, lw, { h: 2.06 }));
      k.blockers.push({ x0: P1 + 0.06, x1: P1 + 0.06 + lw + 0.02, z0: D.kl.z0 + 0.01, z1: D.kl.z0 + 0.08, y1: 2.08, hard: true }); }

    await step();
    // ================================================ THE HALL (two bedroom doors straight ahead, the bathroom on the left),
    // the front-door corridor
    { // coat hooks with coats on the shower's wall, Jimmy's shoes under them, a print at the end of the wall
      const z = ZM + DW, hx = PX(-1.85) + 1.85;      // (hx: the hooks' shift along the bigger hall)
      // (the coats and the shoes live in the open cupboard by the front door now; just Nan's note and Jimmy's huge shoes)
      if (false) for (let i = 0; i < 4; i++) { const x = hx - 2.2 + i * 0.23; k.box(0.02, 0.03, 0.06, x, 1.75, z + 0.04, 0x1a1a1a); k.box(0.3, 0.75, 0.12, x, 1.36, z + 0.08, [0x3a3a5a, 0x8a3a2a, 0x2a4a3a, 0xd8c8a8][i], { rot: [-0.04 * (i % 2 ? 1 : -1), 0, 0] }); }
      loose('object', "Jimmy's trainers (size 13)", 1.4, () => KR2.trainers(k, hx - 1.3, z + 0.22, Math.PI / 2 + 0.2, { len: 0.36 })); await step(); note("JIMMY'S SHOES (SIZE 13). DO NOT TRIP.", 0.3, 0.1, hx - 1.3, 0.004, z + 0.5, [-Math.PI / 2, 0, 0], '#fffbe8', '#222', 30);
      note('KEYS. GLASSES. PURSE. BUS PASS. CHOCOLATE.', 0.3, 0.2, hx - 1.25, 1.65, z + 0.005, 0, '#fffbe8', '#222', 30); await step();
      F.framed(k, 'x', z, (XC0 + XC1) / 2, 1.62, 0.5, 0.65, 1, TX.printTex(2)); await step();
      F.socket(k, 'x', z, XC0 + 0.2, 1.2, 1, { sw: true }); F.socket(k, 'x', z, XS + 0.3, 0.3, 1);
      MIR.hang('hall', [PX(-1.5), FL + 1.62, ZBA - DW - 0.012], [0, 0, -1], [XW + DW, XC1, ZM + DW, ZBA - DW], { y0: FL, y1: FL + IH });
      // a mirror on the bathroom wall, the big family photo beside the bedroom doors, a string of lights
      if (stand(k, 'sb-hallmirror', PX(-1.5), 1.195, ZBA - DW - 0.016, Math.PI)) W.tbox('mirHall', 0.52, 0.77, 0.008, PX(-1.5), 1.62, ZBA - DW - 0.008, 1); else { k.box(0.55, 0.8, 0.02, PX(-1.5), 1.62, ZBA - DW - 0.01, 0x1e1f21); k.box(0.51, 0.76, 0.015, PX(-1.5), 1.62, ZBA - DW - 0.02, 0xb8c6cc); }
      fam('x', ZE + DW, (XW + XS) / 2 - 0.1, 1.6, 0.75, 0.55, 1, ['lisa', 'michael', 'sophie', 'jimmy'], 'xmas', 'Lisa, Michael, Sophie & Jimmy');
      fam('x', ZBA - DW, PX(-3.32), 1.55, 0.3, 0.42, -1, ['sophie'], 'studio', 'Sophie · London (again)');
      lightString(k, [[XS - 0.02, 2.25, ZM + DW + 0.03], [XC1 + 0.02, 2.25, ZM + DW + 0.03]], { spacing: 0.15, sag: 0.06, colors: WARM, wire: null }); await step();
      note('BEDROOMS AHEAD. BATHROOM ON THE LEFT. (NAN\'S EN-SUITE IS NAN\'S.)', 0.3, 0.13, XS - DW - 0.012, 1.55, (AC.z1 + ZM) / 2, -Math.PI / 2, '#ffffff', '#4a4e55', 28);
      // THE INNER HALL, from the photo: at the end, a white radiator with its valve and a brushed steel switch; the little
      // MIRRORED TABLE between the two bedroom doors (anemones, lavender, fairy lights); the AIRING CUPBOARD opposite the
      // red bedroom's door, its oak door left ajar (the hot-water cylinder, towels on slatted shelves)
      RM.radiatorTRV(X, ZE + DW, (XW + XS) / 2 - 0.1, 0.6, 1);
      RM.steelSwitch(X, 'x', ZE + DW, XS - DW - 0.22, 1.2, 1, 1); RM.steelSwitch(X, 'z', XS - DW, AC.z1 + 0.16, 1.2, -1, 2); await step();
      RM.mirrorConsole(X, XW + DW, (D.red.z1 + D.yel.z0) / 2, 1, rnd); await step();
      await RM.airingCupboard(X, XS + DW, XA - DW, ZE + DW, ZM - DW, rnd); await step();
      { const w = AC.z1 - AC.z0 - 0.04, hx = XS - DW - 0.022, hz = AC.z1 - 0.02;      // (shut; tap it to look inside)
        F.architrave(k, 'z', XS, AC.z0, AC.z1, 2.05, 0.1);
        RM.doorSet(opener('the airing cupboard', [hx, 0, hz], { axis: 'y', angle: 1.55 }, () => RM.oakDoor(X, hx, hz, -Math.PI / 2, w)), -Math.PI / 2, w, -1); await step(); }
      // THE FRONT-DOOR ENTRY, from the photos: the floor-to-ceiling SLIDING CUPBOARD down the left as you walk in (it
      // stops short of the door: a little shelf on its end with the cards Michael sorted and a mirror), the slatted screen
      // on the right (built with the walls), the grey eyelet CURTAIN on its chrome pole right across the door wall, drawn
      // back to the partition side and tied with a thick rope; the shoes and the sherpa jacket by the partition; Nan's
      // shopping trolley in the corner (her coat over it, her leaflets in it); a black bristle mat inside the door
      const CB = { xw: XBA + DW, xf: XBA + DW + 0.45, z0: ZBA + DW, z1: ZI1 - 0.55 };
      RM.slidingCupboard(X, CB.xw, CB.xf, CB.z0, CB.z1, IH, PAINT.hall, { open: true }); await step();
      // (its front door slid OPEN by the front door: coats on the rail, scarves and hats on the shelf, shoes and boots on
      // the floor, a bag, an umbrella; Nan's leaflets on the shelf and a bundle of post SORTED BY MICHAEL)
      { const bay = await RM.cupboardOpenBay(X, CB.xw, CB.xf, CB.z0, CB.z1, IH, rnd), sx = (CB.xw + CB.xf) / 2; COATS = [{ x: CB.xf, z: (bay.z0 + bay.z1) / 2, nx: 1, nz: 0, w: bay.z1 - bay.z0, d: 0.42, y0: 0.55, y1: 1.7 }]; await step();
        note('SORTED BY MICHAEL (ALL THE SAME POSTCODE)', 0.2, 0.08, CB.xf - 0.01, 1.83, bay.z0 + 0.32, Math.PI / 2, '#ffffff', '#c8102e', 30); await step();
        note('LEAFLETS: 200 TO DO. (BINGO FIRST.)', 0.16, 0.08, CB.xf - 0.01, 1.83, bay.z1 - 0.18, Math.PI / 2, '#fff3c0', '#c8102e', 34, '#c8102e');
        k.spawns.push(new THREE.Vector3(sx, 1.8, bay.z0 + 0.3)); }
      await step();
      RM.trolley(X, CB.xw + 0.2, ZI1 - 0.2, -Math.PI / 2); await step(); k.blockers.push({ x0: CB.xw, x1: CB.xw + 0.4, z0: ZI1 - 0.38, z1: ZI1, y1: 1.0 });
      RM.shoesByDoor(X, XK - DW - 0.45, ZI1 - 0.88, rnd); await step();
      RM.curtainPole(X, 'x', ZI1 - 0.09, XBA + DW + 0.02, XK - DW - 0.02, 2.2, -1); await step();
      RM.drawnCurtain(X, { axis: 'x', c: ZI1, nr: -1, aw: XK - DW, ua: -1, top: 2.17, tieY: 1.0 }); await step();
      instead(k, 'sc-mat', [(FD.x0 + FD.x1) / 2, 0, ZI1 - 0.34, 0], () => { const mx = (FD.x0 + FD.x1) / 2, mz = ZI1 - 0.34; k.box(0.92, 0.012, 0.56, mx, 0.006, mz, 0x161718); k.box(0.86, 0.004, 0.5, mx, 0.013, mz, 0x2a2b2d); for (let i = 0; i < 24; i++) k.box(0.84, 0.002, 0.004, mx, 0.0155, mz - 0.24 + i * 0.021, 0x3a3b3d); });
      RM.steelSwitch(X, 'z', XK - DW, SL.z0 - 0.18, 1.2, -1, 2);
      for (const [axis, c, a0, a1, side, o0, o1] of [['z', CB.xf, CB.z0, CB.z1, 1, 1], ['x', CB.z0, CB.xw, CB.xf, -1, 0, 1], ['z', CB.xw, ZBA - DW, CB.z0, 1, 1], ['z', XK - DW, ZK, ZI1, -1], ['x', ZI1, XBA + DW, XK - DW, -1]]) { coving(axis, c, a0, a1, side, o0, o1); await step(); }      // (and round the end of the bathroom's wall, and the cupboard's)
      // the back door (glazed, opens out: swung back flat against the outside of the house, past the larder); THE FRONT
      // DOOR (white uPVC, its crescent of smoky glass): open out on to the deck, back on its hinges by the partition side,
      // so the way in is clear and the curtain's drawn back beside it
      RM.plateSet(door('the back door', BKD.x0 + 0.02, ZI0 - WT - 0.04, -Math.PI, () => KR2.backDoorLeaf(X, BKD.x0 + 0.02, ZI0 - WT - 0.04, Math.PI, BKD.x1 - BKD.x0 - 0.04)), Math.PI, BKD.x1 - BKD.x0 - 0.04, -1, { t: 0.06, back: 0.06, y: 1.1, white: true }); await step();
      RM.plateSet(door('the front door', FD.x1 - 0.04, HZ1 + 0.005, -Math.PI / 2, () => RM.frontDoor(X, FD.x1 - 0.04, HZ1 + 0.005, Math.PI / 2, DOOR - 0.05)), Math.PI / 2, DOOR - 0.05, -1, { box: [(DOOR - 0.05) * 0.7, 0.27] }); await step();
      k.blockers.push({ x0: FD.x1 - 0.085, x1: FD.x1 + 0.005, z0: HZ1, z1: HZ1 + DOOR - 0.03, y1: 2.1, hard: true }); }
    await step();
    // the hall's and the bathroom's coving (white, where the walls meet the ceiling)
    for (const [axis, c, a0, a1, side, o0, o1] of [['x', ZE + DW, XW + DW, XS - DW, 1], ['z', XW + DW, ZE + DW, ZBA - DW, 1], ['z', XS - DW, ZE + DW, ZM + DW, -1, 0, 1], ['x', ZM + DW, XS - DW, XC1, 1, 1], ['x', ZBA - DW, XW + DW, XBA + DW, -1, 0, 1],
      ['x', ZBA + DW, XW + DW, XBA - DW, 1], ['z', XW + DW, ZBA + DW, ZI1, 1], ['x', ZI1, XW + DW, XBA - DW, -1], ['z', XBA - DW, ZBA + DW, ZI1, -1]]) coving(axis, c, a0, a1, side, o0, o1);
    // the en-suite: toilet, vanity, the walk-in shower (a tray, a glass screen, a rain head)
    { instead(k, 'sb-loo', [PX(-2.14), 0, ZI0 + 0.3525, 0], () => F.toilet(k, 'x', ZI0 + 0.012, PX(-2.14), 1));     // (its back to the tiles, not in them)
      F.vanity(k, 'z', XC0 - DW, PZ(-2.4), -1, { w: 0.6 }); MIR.hang('ensuite', [XC0 - DW - 0.016, FL + 1.5, PZ(-2.4)], [-1, 0, 0], [XW + DW, XC0 - DW, ZI0, ZE - DW], { y0: FL, y1: FL + IH, size: [0.54, 0.7] });
      instead(k, ['sc-enstray', 'sc-ensglass', 'sb-shower'], [[(XA + XC0) / 2, 0, (ZE + ZM - DW) / 2, 0], [XA + DW, 0, ZE, 0], [XC0 - DW - 0.2, 0.92, (ZE + ZM) / 2, -Math.PI / 2]], () => {
      R(XA + DW, ZE, XC0 - DW, ZM - DW, 0.04, 0.02, 0xf4f4f2); k.box(0.3, 0.012, 0.3, (XA + XC0) / 2, 0.045, (ZE + ZM) / 2, 0x9aa0a4);
      k.box(0.6, 2.0, 0.01, XA + DW + 0.3, 1.0, ZE, 0xcfe6ee); k.box(0.03, 2.0, 0.03, XA + DW + 0.6, 1.0, ZE, F.CHROME); k.box(0.012, 0.02, ZM - ZE, XA + DW + 0.6, 2.0, (ZE + ZM) / 2, F.CHROME);   // the glass screen (a stay to the back wall)
      k.box(0.04, 0.04, 0.35, XC0 - 0.2, 2.1, (ZE + ZM) / 2, F.CHROME); k.cyl(0.12, 0.12, 0.015, XC0 - 0.35, 2.08, (ZE + ZM) / 2, F.CHROME, 16); k.box(0.06, 0.18, 0.1, XC0 - DW - 0.03, 1.1, (ZE + ZM) / 2, F.CHROME); }); await step();
      note("NAN'S EN-SUITE. KNOCK. THEN KNOCK AGAIN.", 0.36, 0.13, PX(-3.0), 1.75, ZE - DW - 0.012, Math.PI, '#ffffff', '#4a4e55', 30);
      F.towelRail(k, 'x', ZE - DW - 0.01, PX(-3.0), -1, { w: 0.5, y0: 0.45, h: 1.1, towel: 0xf4f0e6, towel2: 0xc8102e });      // a chrome towel rail, towels over it
      k.spawns.push(new THREE.Vector3(XC0 - DW - 0.22, 0.95, PZ(-2.4) + 0.15)); }
    await step();
    // THE MAIN BATHROOM, from the photos: the bath along the dark-tiled wall (the corridor side), its taps by the door
    // wall, its foot at the window wall; the TOILET behind the door (the hinge side, against the side wall) with the tall
    // chrome ladder rail between it and the door; the BASIN on its left on the same wall, a long mirror over both; the two
    // tall narrow windows on the outside wall with grey venetian blinds, the hippo print between them, a towel ring
    { RM.bath(X, XBA - DW, ZBA + DW, ZI1, -1); await step();
      note("THE BATH: SOPHIE'S, 6:00 TO 6:40 (BRUNCH AT 10)", 0.34, 0.12, XBA - DW - 0.012, 1.75, ZI1 - 0.55, -Math.PI / 2, '#ffffff', '#1a3a8a', 30); await step();
      RM.squareToilet(X, XW + DW, ZBA + DW + 0.44, 1); await step();
      RM.vanity(X, XW + DW, ZI1 - 0.62, 1); await step();
      { const mz0 = ZBA + DW + 0.2, mz1 = ZI1 - 0.25; k.box(0.008, 0.62, mz1 - mz0, XW + DW + 0.004, 1.62, (mz0 + mz1) / 2, 0xdfe4e6); W.tbox('mirBath', 0.004, 0.6, mz1 - mz0 - 0.02, XW + DW + 0.009, 1.62, (mz0 + mz1) / 2, 1);
        MIR.hang('bath', [XW + DW + 0.011, FL + 1.62, (mz0 + mz1) / 2], [1, 0, 0], [XW + DW, XBA - DW, ZBA + DW, ZI1], { y0: FL, y1: FL + IH, size: [mz1 - mz0 - 0.02, 0.6] }); }
      RM.ladderRail(X, ZBA + DW, XW + DW + 0.55, 1); await step();
      instead(k, 'sc-looroll', [XW + DW, 0.74, ZBA + DW + 0.12, Math.PI / 2], () => { const hz = ZBA + DW + 0.12; W.tbox('chrome', 0.03, 0.06, 0.05, XW + DW + 0.015, 0.74, hz, 1); W.tbox('chrome', 0.1, 0.012, 0.012, XW + DW + 0.07, 0.74, hz, 1); k.parts.push(part(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 16).rotateZ(Math.PI / 2), 0xfbfbfa, [XW + DW + 0.08, 0.69, hz])); });
      for (const wv of [WF.bath, WF.bath2]) { RM.venetian(X, 'x', HZ1 - 0.06, wv[0], wv[1], 2.03, 1.0, -1); await step(); }
      const pa = (WF.bath[1] + WF.bath2[0]) / 2; RM.hippoPrint(X, ZI1, pa, 1.62, -1); await step();
      instead(k, 'sc-towelring', [pa + 0.18, 1.0, ZI1, Math.PI], () => { W.tbox('chrome', 0.05, 0.05, 0.02, pa + 0.18, 1.0, ZI1 - 0.01, 1); const g = new THREE.TorusGeometry(0.08, 0.007, 6, 24); g.translate(pa + 0.18, 0.93, ZI1 - 0.025); W.geo('chrome', g); });
      RM.steelSwitch(X, 'x', ZBA + DW, D.bath.x1 + 0.2, 1.2, 1, 2);
      for (const z of [ZBA + 0.75, ZBA + 1.55]) for (const x of [XW + 0.9, XBA - 1.0]) F.downlight(k, x, IH, z);
      for (let x = XW + 0.6; x < XBA - 0.1; x += 0.6) k.box(0.006, 0.002, ZI1 - ZBA - DW, x, IH - 0.001, (ZBA + ZI1) / 2, 0xe4e2dc);       // the ceiling's panels
      k.spawns.push(new THREE.Vector3(XBA - DW - 0.08, 0.65, ZI1 - 0.25)); }
    await step();
    // THE RED BEDROOM (Nan's), as it really is in the photo: floor-to-ceiling MIRRORED SLIDING WARDROBES right across the
    // end wall, the divan (head against the hall-side wall) with its ditsy floral duvet, the grey satin runner across the
    // foot and the dusty pink corduroy cushions; the tall window with white vertical blinds and grey eyelet curtains tied
    // back with rope, the radiator under it with the white airer hooked over, the telly high in the corner, the grey chest
    // of drawers; soft grey carpet, pale walls, white coving; a little heart on the door handle
    { const bx = PX(-5.48), wm = (WB.red[0] + WB.red[1]) / 2;
      KR2.mirrorSlides(X, XI0, XWF, ZI0, ZM - DW - 0.01, IH); MIR.hang('red', [XWF, FL + 1.3, (ZI0 + ZM) / 2], [1, 0, 0], [XWF, XW - DW, ZI0, ZM - DW], { y0: FL, y1: FL + IH }); await step();
      KR2.nanBed(X, bx, ZM - DW, -1, { w: 1.6, l: 2.0 }); await step();
      F.bedside(k, bx - 1.2, ZM - 0.3, Math.PI, { opener, loose, n: 0 }); await step(); F.bedside(k, bx + 1.2, ZM - 0.3, Math.PI, { opener, loose, n: 1 }); k.spawns.push(new THREE.Vector3(bx - 1.2, 0.62, ZM - 0.3), new THREE.Vector3(bx, 0.78, ZM - 1.4));
      RM.curtainPole(X, 'x', ZI0 + 0.09, WB.red[0] - 0.28, WB.red[1] + 0.28, 2.2, 1); await step();
      RM.drawnCurtain(X, { axis: 'x', c: ZI0, nr: 1, aw: WB.red[0] - 0.25, ua: 1, top: 2.17, tieY: 1.0, wTop: 0.27 }); await step();
      RM.drawnCurtain(X, { axis: 'x', c: ZI0, nr: 1, aw: WB.red[1] + 0.25, ua: -1, top: 2.17, tieY: 1.0, wTop: 0.27 }); await step();
      KR2.verticalBlind(X, 'x', HZ0 + 0.06, WB.red[0], WB.red[1], 2.03, 0.93, 1); await step();
      RM.radiatorTRV(X, ZI0, wm, 1.0, 1, { y: 0.42 }); KR2.airer(X, 'x', ZI0, wm, 0.9, 1, 0.68);
      KR2.wallTV(X, 'x', ZI0, XW - DW - 0.5, 1.98, 1, { w: 0.6, h: 0.36, out: 0.14 }); if (MIR.has('red')) W.add('mirRed', MIR.screen(0.578, 0.327, XW - DW - 0.5, 1.9855, ZI0 + 0.1874));      // (off, so the room shows faintly in it)
      await step();
      KR2.greyChest(X, ZI0, XWF + 0.5, 1); await step();
      F.socket(k, 'x', ZM - DW, bx - 1.62, 0.3, -1); F.socket(k, 'x', ZM - DW, bx + 1.62, 0.3, -1); RM.steelSwitch(X, 'z', XW - DW, D.red.z1 + 0.17, 1.2, -1, 1);
      F.framed(k, 'x', ZM - DW, bx, 1.75, 1.0, 0.45, -1, TX.printTex(3)); await step();
      note("NAN'S ROOM. THE PRESENTS ARE NOT UNDER THE BED. (THEY ARE.)", 0.42, 0.16, PX(-4.2), 1.4, ZI0 + 0.012, 0, '#ffffff', '#8a1a1a', 30);
      if (!stand(k, 'xd-baubles-wall', bx, 2.17, ZM - DW, Math.PI)) for (let i = 0; i < 3; i++) { const x = bx - 0.5 + i * 0.5; k.parts.push(part(sph(0.05, 8, 6), [0xc8102e, 0xd4af37, 0xc8102e][i], [x, 2.2 - (i % 2) * 0.05, ZM - DW - 0.06])); }
      /* (the little heart on its door handle: made with the door, below, so it swings with it) */
      for (const [axis, c, a0, a1, side] of [['x', ZI0, XWF, XW - DW, 1], ['x', ZM - DW, XWF, XW - DW, -1], ['z', XW - DW, ZI0, ZM - DW, -1]]) coving(axis, c, a0, a1, side);
      F.downlight(k, bx, IH, ZM - 2.4); }
    await step();
    // THE YELLOW BEDROOM: a double bed (head against the mustard wall), yellow bedding, cushions and curtains, the
    // mirrored wardrobes, a bedside
    { const bx = PX(-5.52), YEL = 0xf3e2a6, DYEL = 0xd9c79a;      // (a soft buttery yellow: an accent, not a shout)
      instead(k, 'sb-sparebed', [bx, 0, ZM + DW + 1.11, 0], () => F.bed(k, bx, ZM + DW + 1.11, 0, { w: 1.5, l: 1.95, head: DYEL, duvet: 0xfbf3d6, throwCol: YEL, pillow: 0xfff8e0, cushions: [YEL] })); await step();      // (just the pillows and one cushion: a tidy bed)
      F.bedside(k, bx - 1.15, ZM + 0.3, 0, { opener, loose, n: 2 }); await step(); F.bedside(k, bx + 1.15, ZM + 0.3, 0, { opener, loose, n: 3 }); await step();
      loose('furniture', 'the ottoman', 14, () => { const oz = ZM + DW + 2.42, OC = 0xe6d5a2, TOP = 0xefe0b0;      // (padded, buttoned, piped, on little dark feet)
        instead(k, 'sc-ottoman', [bx, 0, oz, 0], () => { k.parts.push(part(rbox(1.3, 0.34, 0.45, 0.035), OC, [bx, 0.23, oz]), part(rbox(1.32, 0.09, 0.47, 0.04), TOP, [bx, 0.44, oz]));
        for (let i = 0; i < 5; i++) for (const r of [-1, 1]) k.parts.push(part(sph(0.012, 8, 6), 0xc8b480, [bx - 0.5 + i * 0.25 + (r > 0 ? 0.125 : 0) * (i < 4 ? 1 : 0), 0.484, oz + r * 0.1]));
        for (const s2 of [-1, 1]) k.parts.push(part(new THREE.CylinderGeometry(0.008, 0.008, 1.3, 6).rotateZ(Math.PI / 2), 0xc8b480, [bx, 0.397, oz + s2 * 0.236]), part(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 6).rotateX(Math.PI / 2), 0xc8b480, [bx + s2 * 0.661, 0.397, oz]));
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.02, 0.06, bx + sx * 0.6, 0.03, oz + sz * 0.18, 0x3a2a1e, 8); });
        k.blockers.push({ x0: bx - 0.66, x1: bx + 0.66, z0: oz - 0.24, z1: oz + 0.24, y1: 0.49 }); }); await step();   // the ottoman at its foot
      { const x0 = XW - DW - 0.95, x1 = XW - DW - 0.1, d = 0.45, h = 0.85;                 // a chest of drawers by the window, the hairdryer on it
        instead(k, 'sc-oakchest', [(x0 + x1) / 2, 0, ZI1 - d / 2, Math.PI], () => { R(x0, ZI1 - d, x1, ZI1, h, h / 2, F.OAK, { block: true, collide: true }); for (let i = 0; i < 3; i++) { k.box(x1 - x0 - 0.04, 0.24, 0.012, (x0 + x1) / 2, 0.16 + i * 0.26, ZI1 - d - 0.006, F.OAKD); k.box(0.16, 0.02, 0.025, (x0 + x1) / 2, 0.24 + i * 0.26, ZI1 - d - 0.02, F.BLK); } });
        loose('object', "Sophie's hairdryer", 0.6, () => { k.parts.push(part(rbox(0.07, 0.07, 0.2, 0.03), 0xc8508a, [x0 + 0.2, h + 0.12, ZI1 - 0.2])); k.cyl(0.045, 0.04, 0.03, x0 + 0.2, h + 0.12, ZI1 - 0.31, 0x2a2a2a, 14); k.parts.push(part(rbox(0.04, 0.12, 0.05, 0.015), 0xc8508a, [x0 + 0.2, h + 0.06, ZI1 - 0.14], [0.2, 0, 0])); }); await step(); note("SOPHIE: YOUR HAIR STRAIGHTENERS ARE STILL ON. (THEY'RE NOT. NAN CHECKED. 4 TIMES.)", 0.3, 0.12, (x0 + x1) / 2 + 0.1, h + 0.004, ZI1 - 0.25, [-Math.PI / 2, 0, 0], '#fff6cc', '#1a3a8a', 26); await step();
        k.spawns.push(new THREE.Vector3((x0 + x1) / 2 + 0.15, h + 0.08, ZI1 - 0.2)); }
      F.mirrorWardrobe(k, 'z', XI0, ZM + DW + 0.01, ZI1, 1, { depth: XWF - XI0, h: IH, mirror: true }); MIR.hang('yellow', [XWF + 0.04, FL + 1.3, (ZM + ZI1) / 2], [1, 0, 0], [XWF, XW - DW, ZM + DW, ZI1], { y0: FL, y1: FL + IH }); await step(); F.radiator(k, 'x', ZI1, (WF.yel[0] + WF.yel[1]) / 2, 1.0, -1); await step();
      F.curtains(k, 'x', ZI1, ...WF.yel, -1, 2.27, { col: 0xf0e2b4, col2: 0xd8c48a }); await step();
      F.rug(k, bx - 1.4, ZM + DW + 0.3, bx + 1.4, ZM + DW + 2.7, 0xf4ead0, 0xffffff); await step();
      F.socket(k, 'x', ZM + DW, bx - 1.55, 0.3, 1); F.socket(k, 'x', ZM + DW, bx + 1.55, 0.3, 1);
      note("THE SPARE ROOM: SOPHIE'S (AFTER A NIGHT OUT WITH THE GIRLS)", 0.4, 0.14, PX(-4.25), 1.6, ZI1 - 0.012, Math.PI, '#fff6cc', '#1a3a8a', 30); await step();
      k.spawns.push(new THREE.Vector3(bx, 0.75, ZM + 1.4)); }
    await step();
    // the inner doors (white panels, chrome levers), open: the bedrooms' back flat against their walls, the en-suite's
    // along its back wall, the bathroom's back toward the basin (the bath's in full view as you walk in)
    // (each leaf just clear of the wall and its architrave; every inner doorway lined and architraved both sides)
    // (the doors are light OAK, Palermo style, as in the photos)
    const RD = door('the red bedroom door', XW - DW - 0.085, D.red.z0 + 0.02, Math.PI, () => { RM.oakDoor(X, XW - DW - 0.085, D.red.z0 + 0.02, -Math.PI / 2, D.red.z1 - D.red.z0 - 0.06); const hx = XW - DW - 0.041, hz = D.red.z0 + 0.02, w = D.red.z1 - D.red.z0 - 0.06; KR2.heartSign(X, hx - 0.075 - 0.044, 0.9, hz - (w - 0.1), -Math.PI / 2, TX.heartTex()); }); RM.doorSet(RD, -Math.PI / 2, D.red.z1 - D.red.z0 - 0.06, 1); await step(); RM.doorSet(door('the yellow bedroom door', XW - DW - 0.085, D.yel.z1 - 0.02, -Math.PI, () => RM.oakDoor(X, XW - DW - 0.085, D.yel.z1 - 0.02, Math.PI / 2, D.yel.z1 - D.yel.z0 - 0.06)), Math.PI / 2, D.yel.z1 - D.yel.z0 - 0.06, -1); await step();
    RM.doorSet(door('the en-suite door', XW + DW + 0.02, D.ens.z0 + 0.03, -Math.PI / 2, () => RM.oakDoor(X, XW + DW + 0.02, D.ens.z0 + 0.03, 0, DOOR - 0.06, { turn: true })), 0, DOOR - 0.06, -1); await step(); RM.doorSet(door('the bathroom door', D.bath.x0 + 0.03, ZBA + DW + 0.02, Math.PI / 2, () => RM.oakDoor(X, D.bath.x0 + 0.03, ZBA + DW + 0.02, Math.PI / 2, DOOR - 0.06, { turn: true })), Math.PI / 2, DOOR - 0.06, 1);
    for (const d of [D.red, D.yel, D.ens]) { F.architrave(k, 'z', XW, d.z0, d.z1, 2.05, 0.1); await step(); }
    F.architrave(k, 'x', ZBA, D.bath.x0, D.bath.x1, 2.05, 0.1);
    // the French doors: both glazed leaves open out against the house on to the deck
    { const fw = (FRD.z1 - FRD.z0) / 2 - 0.0005, o = { t: 0.045, back: 0.05, y: 1.05, hinges: [0.22, 1.0, 1.82] }; RM.plateSet(door('the French doors', HX1 + 0.06, FRD.z0, -Math.PI, () => F.openDoor(k, HX1 + 0.06, FRD.z0, false, -1, (FRD.z1 - FRD.z0) / 2 - 0.0005, { glazed: glassQuad, h: 2.075 })), -Math.PI / 2, fw, -1, o); RM.plateSet(door('the French doors', HX1 + 0.06, FRD.z1, Math.PI, () => F.openDoor(k, HX1 + 0.06, FRD.z1, false, 1, (FRD.z1 - FRD.z0) / 2 - 0.0005, { glazed: glassQuad, h: 2.075 })), Math.PI / 2, fw, 1, o); }   // (shut, they meet in the middle and reach up behind the frame's head: no slit of sky)
  });
  await step();

  // ======================================================== build it
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(glassPos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, GLASSMAT); m.renderOrder = 2; scene.add(m); }
  k.parts.push(...W.trim); W.trim = [];
  await step(); const mats = buildMats();
  for (const [m, key] of loosePend) if (mats[key]) { m.material = mats[key]; await step(); }
  for (const [key] of W.lists) { await step(); const g = W.merged(key); await step(); if (!g) continue; const mat = mats[key]; if (!mat) { console.warn('sandybay: no material for', key); continue; } const m = new THREE.Mesh(g, mat); m.userData.bag = key; scene.add(m);
    if (key === 'hedge' || key === 'laurel') windMesh(m, 'height', { y0: 0.25, y1: key === 'laurel' ? 1.9 : 1.2, sway: 0.016, flutter: 0.005 }); }      // (the hedges stir in the wind from the ground up: wind.js)
  await step();
  buildBulbs(k, scene);
  await step();
  // the outdoor furniture of the whole resort merged in big 30 m tiles (a handful of draws for the street, the club,
  // the sea wall...); the home's own pieces stay in the Kit's finer patches. (Coplanar faces are pulled apart first.)
  { await step(); k.zfixed0 = await k.separateCoplanar(); await step(); const tiles = new Map(), keep = [], c = new THREE.Vector3();
    for (const g of k.parts) { g.computeBoundingBox(); await step(); g.boundingBox.getCenter(c);
      if (c.x > HX0 - 1.5 && c.x < DECK.x1 + 1 && c.z > DECK.zb - 1.5 && c.z < FRONTZ + 0.6) { keep.push(g); continue; }
      const key = Math.floor(c.x / 30) + ',' + Math.floor(c.z / 30); (tiles.get(key) || tiles.set(key, []).get(key)).push(g); await step(); }
    k.parts = keep; const kept = new Set(keep); await step(); k.boxRec = (k.boxRec || []).filter(r => !r.g || r.g.isMesh || kept.has(r.g)); await step();
    for (const list of tiles.values()) { await step(); const m = new THREE.Mesh(merge(list), vcLambert); await step(); m.userData.tile = true; scene.add(m); } }
  // only walls and the big furniture stop the player: anything small (chairs, stools, side tables, lamps, plants, pots,
  // presents, bins, posts, decorations) is SOFT, so you slide past it instead of snagging (the family still walk round
  // it all on the nav grid). Balustrades and the deck's edges are always hard.
  for (const b of k.blockers) { const w = b.x1 - b.x0, d = b.z1 - b.z0;
    if (!b.hard && Math.max(w, d) <= 0.8 && w * d <= 0.5 && (b.y1 ?? 0.5) < FL + 1.9) b.soft = true; }
  await step();
  // SOLID CEILINGS: the ceilings were only pictures, so anyone flung upwards went straight through the roof to the sky and
  // fell back in. Flat over the bedroom wing (bedrooms, en-suite, hall, bathroom), and over the kitchen and the living room
  // in strips along the vault (each strip's underside at the lower of its two edges: a few cm short of the boards at most)
  { const XI0 = HX0 + WT, XI1 = HX1 - WT, ZI0 = HZ0 + WT, ZI1 = HZ1 - WT, V = THREE.Vector3;
    k.colliders.push({ min: new V(XI0, Y(IH), ZI0), max: new V(XC1, Y(VAULT) + 0.3, ZI1) });      // (deep: the loft space. A thin one let someone flung hard enough tunnel through)
    const n = 24, dz = (ZI1 - ZI0) / n;
    for (let i = 0; i < n; i++) { const za = ZI0 + i * dz, zb = za + dz, y0 = Y(Math.min(ceilAt(za), ceilAt(zb)));
      k.colliders.push({ min: new V(XC1, y0, za), max: new V(XI1, Y(VAULT) + 0.3, zb) }); } }
  dressSigns(k); await step();      // (the notices' pins and tape, the signs' boards)
  const room = await k.finish({
    name: 'Sandy Bay',
    sky: 0xd8e4f0, ground: 0x6a8a5a, hemiI: 1.45, sun: 0xffdcb0, sunI: 2.4, sunPos: OUT.SUN.toArray(), ambient: 0.42,
    start: { x: (FD.x0 + FD.x1) / 2, z: HZ1 + 0.75, yaw: 0 },      // on the decking outside the front door, facing in (the corridor, the kitchen beyond)
    spotCount: 30,
  }); await step();
  // little pockets nobody can walk to are closed off (nobody's ever put down where they can't walk out of)
  { const n = room.nav, seen = new Uint8Array(n.free.length), st = [n.nearestFree(room.start.x, room.start.z)]; seen[st[0]] = 1;
    while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
    let shut = 0; for (let m = 0; m < n.free.length; m++) if (n.free[m] && !seen[m]) { const x = n.x0 + ((m % n.nx) + 0.5) * n.cell, z = n.z0 + (Math.floor(m / n.nx) + 0.5) * n.cell; k.blockers.push({ x0: x - 0.01, x1: x + 0.01, z0: z - 0.01, z1: z + 0.01, y1: 0.01, pocket: true, soft: true }); shut++; }
    if (shut) { room.nav = new NavGrid(room); room.tommySpots = room.nav.sampleSpots(30); }
    room.navShut = shut; }
  await step();
  // the family start indoors: the park's so big that a random pick of hang-out spots hardly ever lands in the house, so
  // this level's grid always offers a few in the lounge and kitchen first
  { const nav = room.nav, base = nav.sampleSpots.bind(nav), inLiving = (x, z) => x > XC1 + 0.3 && x < HX1 - 0.3 && z > HZ0 + 0.3 && z < HZ1 - 0.3;
    nav.sampleSpots = (n, minGap = 2.2) => {
      const cand = [];
      for (let k2 = 0; k2 < nav.free.length; k2++) { if (!nav.free[k2]) continue; const c = nav.center(k2); if (!inLiving(c.x, c.y)) continue;
        const i = k2 % nav.nx, j = Math.floor(k2 / nav.nx); let ok = true; for (let dj = -1; dj <= 1 && ok; dj++) for (let di = -1; di <= 1; di++) if (!nav.free[(j + dj) * nav.nx + i + di]) { ok = false; break; } if (ok) cand.push(c); }
      const inside = []; for (let t = 0; t < 400 && inside.length < 10 && cand.length; t++) { const p = cand[Math.floor(Math.random() * cand.length)]; if (inside.every(o => o.distanceTo(p) > 1.0)) inside.push(p.clone()); }
      return [...inside, ...base(n, minGap).filter(p => !inLiving(p.x, p.y))].slice(0, Math.max(n, inside.length));
    };
    room.tommySpots = nav.sampleSpots(30); }
  // a low winter sun with soft shadows over Nan's end of the street; a light haze out to the estuary
  room.shadows = true;
  room.far = 4600;      // (how far you can see: right over the park and the estuary to the other side. main.js)
  const sun = room.sun; sun.castShadow = true;
  sun.target.position.set(4, 0, 0); scene.add(sun.target); sun.position.copy(OUT.SUN).multiplyScalar(26).add(sun.target.position); OUT.sky(scene);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 2, far: 80 }); sun.shadow.camera.updateProjectionMatrix();
  await step();
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.traverse(o => { if (o.isMesh && o !== sky && o !== clouds) { const bigFlat = o.userData.bag && /^(lawn|tarmac|paving|slab|turf|sand|pool|coping|carpet|vinyl|tng|marble|rugL|herring|plank|bfloor|rugS)/.test(o.userData.bag); o.castShadow = !o.material.transparent && !o.isInstancedMesh && !bigFlat; o.receiveShadow = true; } });
  scene.fog = new THREE.Fog(0xe4ebf2, 260, 9000);      // (a clear day: you can see right over the park; only the last of it goes into the haze)
  { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex(), color: 0xfff0d8, transparent: true, depthWrite: false, fog: false }));
    sp.position.copy(SUN_DIR).multiplyScalar(28); sp.scale.setScalar(9); sp.renderOrder = -97; sp.frustumCulled = false; skyRig.add(sp);
    room.skyRefs = { sky, sunSprite: sp, clouds }; }
  // raised floors: the home, the L of decking, the decking stairs, the deck's back stairs, the back door's steps
  const inHome = (x, z) => x > HX0 && x < HX1 && z > HZ0 && z < HZ1;
  scene.userData.home = [HX0 - 0.3, HX1 + 0.3, HZ0 - 0.3, HZ1 + 0.3];      // (her walls: from far off, what's behind them is worked out on a chart of just the house: occlude.js)
  const stepH = (d) => FL * (3 - Math.min(2, Math.floor(d / 0.3))) / 4;
  room.floorAt = (x, z) => {
    if (inHome(x, z)) return FL;
    if (x < PLOT.x0 || x > PLOT.x1 || z < L.HEDGE.z0 || z > L.ROAD.z0) return bay.height(x, z);      // (the rest of the park)
    if (z >= HZ1 && z < DECK.z1 && x > DECK.x0 && x < DECK.x1) return FL;
    if (x >= DECK.endX && x < DECK.x1 && z > DECK.zb && z < HZ1) return FL;
    if (z >= DSTEP.z0 && z < DSTEP.z1 && x > DSTEP.x0 && x <= DSTEP.x1) return stepH(DSTEP.x1 - x);
    if (z > BDSTEP.z0 && z <= BDSTEP.z1 && x >= BDSTEP.x0 && x < BDSTEP.x1) return stepH(BDSTEP.z1 - z);
    if (z > BSTEP.z0 && z <= BSTEP.z1 && x >= BSTEP.x0 && x < BSTEP.x1) { const d = BSTEP.z1 - z; return d < BSTEP.land ? FL : stepH(d - BSTEP.land); }
    return 0;
  };
  await step();
  room.indoors = (x, z) => inHome(x, z);
  const baseUpdate = room.update.bind(room);
  // a room door someone's shut opens again for the family walking up to it (or for you walking right into it): the
  // house's doors have no blocker, so a shut one was walked straight through. (target 1 = shut for these: built open)
  const roomDoors = doors.filter(d => d instanceof GD.Opener && d.lowY === false && /door/.test(d.name) && !/fridge|freezer|oven|shed|cupboard|wardrobe/.test(d.name));
  let doorT = 0; const _db = new THREE.Box3(), _dc = new THREE.Vector3(); const doorsFor = (dt) => { if ((doorT += dt) < 0.2) return; doorT = 0; const X = globalThis.XM; if (!X) return;
    for (const d of roomDoors) { if (d.target !== 1 || d.openFor < 1.5) continue; _db.setFromObject(d.group).getCenter(_dc); const cx = _dc.x, cz = _dc.z;      // (where the shut leaf is: its handle point isn't in the room's frame for these)
      if ((X.cast || []).some(c => { const r = c.rag && c.rag.root; return r && !c.down && (r.x - cx) ** 2 + (r.z - cz) ** 2 < 1.0; })) { d.close(); continue; }
      const p = X.player && X.player.rig && X.player.rig.position; if (p && (p.x - cx) ** 2 + (p.z - cz) ** 2 < 0.3) d.close(); } };
  room.park = bay; room.places = bay.places; room.outer = bay.outer; room.sharpen = (r, o) => bay.sharpen(r, { ...o, indoors: room.indoors });      // (you can go anywhere in the park; the family stay near home, inside room.bounds)
  room.update = (dt) => { baseUpdate(dt); doorsFor(dt); { const X = globalThis.XM; if (X && X.player && X.player.camera) bay.update(dt, X.player.camera); } const t = room.t || 0; updateOutdoor(t); if (flame) flame.update(t); };
  // ---- what the game needs to know
  room.zones = {
    lounge: { x0: P1, x1: HX1, z0: HZ0, z1: HZ1 },
    kitchen: { x0: XC1, x1: P1, z0: HZ0, z1: HZ1 },
    hall: { x0: XW, x1: XC1, z0: ZE, z1: ZBA },
    corridor: { x0: XBA, x1: XK, z0: ZBA, z1: HZ1 },
    bathroom: { x0: XW, x1: XBA, z0: ZBA, z1: HZ1 },
    redBedroom: { x0: HX0, x1: XW, z0: HZ0, z1: ZM },
    ensuite: { x0: XW, x1: XC0, z0: HZ0, z1: ZM },
    yellowBedroom: { x0: HX0, x1: XW, z0: ZM, z1: HZ1 },
    bedrooms: { x0: HX0, x1: XW, z0: HZ0, z1: HZ1 },
    deck: { x0: DECK.x0, x1: DECK.x1, z0: DECK.zb, z1: DECK.z1 },
    garden: { x0: PLOT.x0, x1: PLOT.x1, z0: L.HEDGE.z1, z1: HZ0 },
    lawn: { x0: LAWN.x0, x1: LAWN.x1, z0: LAWN.z0, z1: LAWN.z1 },
    sheds: { x0: SHED.x0, x1: SHED.x1, z0: SHED.z0, z1: SHED.z1 },
    drive: { x0: DRIVE.x0, x1: DRIVE.x1, z0: DRIVE.z0, z1: L.ROAD.z0 },
    green: { x0: GREEN.x0, x1: GREEN.x1, z0: GREEN.z0, z1: GREEN.z1 },
    front: { x0: DRIVE.x1, x1: PLOT.gate0, z0: DECK.z1, z1: L.ROAD.z0 },
    road: { x0: BD.x0, x1: BD.x1, z0: L.ROAD.z0, z1: L.ROAD.z1 },
  };
  await step();
  // (where the dev panel's PLACES drops you for a zone whose middle is no good: in a cupboard, a wall, a car, the pool)
  room.placeSpots = { lounge: { x: 6.45, z: 0.15 }, hall: { x: -2.7, z: -0.4 }, corridor: { x: 0.2, z: 1.4 }, ensuite: { x: -3.05, z: -3.55 }, redBedroom: { x: -6.6, z: -3.9 }, yellowBedroom: { x: -6.6, z: 2.1 }, bedrooms: { x: -4.95, z: 0.75 }, deck: { x: 5.0, z: 4.4 },
    garden: { x: 0.4, z: -8.0 }, sheds: { x: -6.8, z: -10.5 }, drive: { x: -10.2, z: -3.0 } };
  for (const [k, sp] of Object.entries(room.placeSpots)) if (room.zones[k]) room.zones[k].spot = sp;      // (the dev panel's PLACES reads a zone's spot)
  room.floor = FL;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  for (const s of [hostSeat, ...quizSeats, ...dinnerSeats]) s.yaw = wrap(s.yaw);
  room.quiz = {
    host: { x: hostSeat.x, z: hostSeat.z, yaw: hostSeat.yaw, h: hostSeat.h },
    seats: quizSeats.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, h: s.h })),
    tv: TVINFO,
    stand: [[6.2, -1.6], [4.9, -0.3], [6.6, 1.2], [3.75, 1.55]].map(([x, z]) => ({ x: PX(x), z: PZ(z) })),
  };
  room.dinner = { seats: dinnerSeats, table: { x: TBL.x, z: TBL.z, w: TBL.w, d: TBL.d, h: TBL.h, y: FL + TBL.h } };
  room.kitchen = { kettle: KETTLE, fridge: FRIDGE, counter: { x: KCOUNTER.x, y: FL + 0.93, z: KCOUNTER.z }, island: { x: ISLAND.x, y: FL + 0.93, z: ISLAND.z }, larder: LARDER };
  await step();
  room.stash = STASH; room.coats = COATS;      // (coats: where they hang in the open, their front, the way they face: extras/wardrobe.js)
  room.tree = { x: TREE.x, z: TREE.z };
  room.drinks = drinksSpot;      // (the drinks fridge in shed 1: go out and fetch them)
  room.loose = looseList;      // the things you can pick up (separate meshes): [{ mesh, kind: 'picture' | 'object' | 'soft' | 'furniture', name, mass (kg), seatId? (its entry in room.seats) }]
  room.dogBed = DOGBED;      // Teddy's fluffy bed by the coffee table
  // Nan's plot, where the family can wander on their own: the home, the L of decking, the back garden, the paving by the
  // sheds (not the drive, the road or anyone else's garden)
  room.roamArea = [{ x0: HX0, x1: HX1, z0: HZ0, z1: HZ1 }, { x0: DECK.x0, x1: DECK.x1, z0: HZ1, z1: DECK.z1 }, { x0: DECK.endX, x1: DECK.x1, z0: DECK.zb, z1: HZ1 },
    { x0: DRIVE.xb, x1: PLOT.x1 - 0.4, z0: L.HEDGE.z1, z1: HZ0 }];
  // the doors you can open (the sheds', the drinks fridge's) and the drinks in the fridge (see sandybay_garden.js)
  GD.wireDoors(room, doors); GD.batchOpeners(scene, doors); room.fixedSpawns = fixedSpawns;
  await step();
  // ANCHORS for the little details: where things are, so they needn't be found from the surface map. Doors: x, z the
  // opening's middle (in the wall), in = the way into the home, y the floor inside, yOut outside. Windows: c the middle of
  // the glass, n into the room. Roof: lines as pairs of points. Lamps: y the shade's top (bulb inside it)
  { const fdw = FD.x1 - FD.x0, lw = DOOR - 0.05;
    AN.frontDoor = { x: (FD.x0 + FD.x1) / 2, z: HZ1 - WT / 2, w: fdw, nx: 0, nz: 1, inX: 0, inZ: -1, y: FL, yOut: FL - 0.02, found: true, open: true,
      letterbox: { x: FD.x1 - 0.04, y: FL + 0.27, z: HZ1 + 0.005 + lw * 0.7, nx: -1, nz: 0 }, hall: { x: (FD.x0 + FD.x1) / 2, y: FL, z: HZ1 - WT - 0.4 } };
    AN.backDoor = { x: (BKD.x0 + BKD.x1) / 2, z: HZ0 + WT / 2, w: BKD.x1 - BKD.x0, nx: 0, nz: -1, inX: 0, inZ: 1, y: FL, yOut: FL, found: true, open: true, letterbox: null };
    AN.frenchDoors = { x: HX1 - WT / 2, z: (FRD.z0 + FRD.z1) / 2, w: FRD.z1 - FRD.z0, nx: 1, nz: 0, inX: -1, inZ: 0, y: FL, yOut: FL - 0.02 };
    const ov = 0.35, xa = HX0 - ov, xb = HX1 + ov, za = HZ0 - ov, zb = HZ1 + ov, zc = (HZ0 + HZ1) / 2, hd = (zb - za) / 2, ye = EAVE - ov * PITCH, yr = ye + hd * PITCH, rxa = xa + hd;
    const p3 = (x, y, z) => ({ x, y, z });
    AN.roof = { ridges: [[p3(rxa, yr, zc), p3(xb, yr, zc)]], hips: [[p3(xa, ye, za), p3(rxa, yr, zc)], [p3(xa, ye, zb), p3(rxa, yr, zc)]],
      eaves: [[p3(xa, ye, zb), p3(xb, ye, zb)], [p3(xa, ye, za), p3(xb, ye, za)], [p3(xa, ye, za), p3(xa, ye, zb)]], gutters: [[p3(xa, ye - 0.06, zb + 0.05), p3(xb, ye - 0.06, zb + 0.05)], [p3(xa, ye - 0.06, za - 0.05), p3(xb, ye - 0.06, za - 0.05)]],
      gable: [[p3(xb, ye, za), p3(xb, yr, zc)], [p3(xb, ye, zb), p3(xb, yr, zc)]] };
    // the neighbours' front gardens (Nan's own row, and the home behind): clear grass for a snowman or such
    for (const h of bay.homesNear(0, 0, 40)) { if (h.z > L.ROAD.z1) continue; const X = h.d.size[0] / 2, v = new THREE.Vector3();
      for (const lx of [-X + 1.4, X - 1.4]) { v.set(lx, 0, h.d.size[1] / 2 + 1.9).applyMatrix4(h.m); const { x, z } = v; if (x > BD.x0 && x < BD.x1 && z > BD.z0 && z < BD.z1 && bay.road(x, z) < -0.5 && !k.blockers.some(b => !b.soft && x > b.x0 - 0.5 && x < b.x1 + 0.5 && z > b.z0 - 0.5 && z < b.z1 + 0.5)) AN.neighbourSpots.push({ x, y: 0, z, faceYaw: h.ry }); } } }
  room.anchors = AN;
  await step();
  room.lawn = FLING ? XLAWN : LAWN;
  if (FLING) room.flingLane = { x0: LANE.x0, z0: LANE.z, x1: LANE.x1, z1: LANE.z, w: 3.0 };      // (Fling: from the back of the run-up, by the sheds, to the far end: about 30 m)
  room.gardenStart = { x: LAWN.x0 + 0.5, z: (LAWN.z0 + LAWN.z1) / 2, yaw: -Math.PI / 2 };      // the lawn's left-hand end (by the sheds), flinging down its length; the queue lines up behind toward the house
  room.familyPhotos = photos;
  room.activities = [
    ...quizSeats.slice(0, 5).map(s => ({ x: s.x, z: s.z, yaw: s.yaw, pose: 'sit' })),
    { x: hostSeat.x, z: hostSeat.z, yaw: hostSeat.yaw, pose: 'sit' },
    ...[[6.2, -1.7, -Math.PI / 2, 'drink'], [2.1, 0.0, -Math.PI / 2, 'chat'], [0.61, -1.92, Math.PI, 'phone'], [1.2, 0.25, Math.PI / 2, 'chat'],
      [8.25, 0.4, Math.PI / 2, 'phone'], [3.0, -5.6, Math.PI, 'drink'], [2.0, 3.9, 0, 'chat'], [-2.0, 0.6, -Math.PI / 2, 'chat']].map(([x, z, yaw, pose]) => ({ x: PX(x), z: PZ(z), yaw, pose })),
  ];
  return room;

  // a family photo on a wall (the faces painted from their models). axis 'x' = on a wall along x at z = c, d = which way
  function fam(axis, c, a, y, w, h, d, who, bg, caption, frameCol = 0x1e1f21) {
    if (w < 0.01) return;
    const sl = photoSlot(w > h ? 320 : 240, w > h ? 250 : 320, { who: who.map(FAM), bg, caption }); photos.push(sl);
    mould(k, axis, c, a, y, d, { W: w + 0.08, H: h + 0.08, w: w - 0.04, h: h - 0.04, z: 0.035, col: frameCol });
    if (axis === 'x') { k.label('photo', w - 0.04, h - 0.04, [a, y, c + d * 0.035], [0, d > 0 ? 0 : Math.PI, 0], { tex: sl.tex }); }
    else { k.label('photo', w - 0.04, h - 0.04, [c + d * 0.035, y, a], [0, d > 0 ? Math.PI / 2 : -Math.PI / 2, 0], { tex: sl.tex }); }
  }
}

// every textured surface's material (the bag's keys), each made the first time it's asked for (so a picture nothing wears is never drawn)
function buildMats() {
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o }), D2 = { side: THREE.DoubleSide }; let env = null; const roomEnv = () => (env = env || TX.roomEnvTex());
  // (S: the close-up one if it's come (surfaces.js: its name, how many metres one drawn picture covers), else the drawn one)
  const S = (name, per, old, o = {}, dye = null) => matFor(name, per, old, o, dye), L = (name, per, tex, o = {}, dye = null) => { const { stripe, ...q } = o; return S(name, per, () => lam(tex(), q), o, dye); };
  const phong = (map, shininess, specular) => new THREE.MeshPhongMaterial({ map, shininess, specular }), gloss = (m, k) => { if (!m.userData.surf) m.userData.gloss = k; return m; };      // (gloss: HIGH / ULTRA: the marble and the worktops catch a soft reflection of the room: look.js richMaterials)
  const how = {
    sidB: () => lam(TX.sidingTex({ band: 0.9 })), sid: () => M.sidB, sidW: () => lam(TX.sidingTex({ band: 0 })), sidG: () => lam(TX.sidingTex({ band: 0, base: '#c9cccc' })),
    roof: () => L('roof', 1, () => TX.roofTileTex(), D2), slate: () => lam(TX.slateTex(), D2),
    lawn: () => { const m = L('lawn', 2, () => TX.lawnTex([108, 160, 46]), { stripe: [0.045, 1] }, '#6ca02e'); m.map.userData.grass = true; return m; },      // (real grass, not the artificial lawn: tufts grow on it on HIGH / ULTRA, outdoor.js grassTufts)
    turf: () => L('turf', 2, () => TX.lawnTex([108, 164, 46], false), {}, '#6ca42e'), hedge: () => L('hedge', 1, () => TX.hedgeTex()), laurel: () => L('laurel', 1, () => TX.laurelTex()),
    paving: () => L('paving', 1, () => TX.pavingTex()), slab: () => L('pslab', 1.2, () => TX.slabTex()), tarmac: () => lam(TX.tarmacTex()), coping: () => L('pslab', 1.2, () => TX.slabTex([244, 243, 238]), {}, '#ecebe7'),
    render: () => L('render', 2, () => TX.renderTex(), {}, '#f2f2ee'), renderTri: () => M.render, renderN: () => L('render', 2, () => TX.renderTex([214, 219, 224]), {}, '#d6dbe0'),
    brick: () => lam(TX.brickTex()), brickD: () => L('brickd', 0.86, () => TX.brickTex([66, 66, 70])), skirt: () => lam(TX.skirtTex()), pool: () => lam(TX.poolTex(), { emissive: 0x0a3a55 }), sand: () => lam(TX.sandTex()), deck: () => L('cdeck', 1, () => TX.deckTex()),
    // the inside, from the family's photos: the floors, the bathroom's tiles, the oak doors, the curtain fabric; mirrors
    // and chrome (a soft reflection of a room: no extra render)
    carpet: () => L('carpet', 0.5, () => TX.carpetTex(), {}, [184, 176, 164]), carpetG: () => L('carpet', 0.5, () => TX.carpetTex([148, 147, 145]), {}, [148, 147, 145]), rugL: () => lam(TX.carpetTex([150, 146, 140])), rugS: () => L('rug', 2, () => TX.stripeRugTex()),
    vinyl: () => lam(TX.vinylTex()), slat: () => lam(TX.slatTex()), tng: () => L('tng', 1, () => TX.tngTex(), { emissive: 0x4a4644 }), waveW: () => S('wave', 1, () => phong(TX.waveWallTex(), 50, 0x4a4a48)),
    marbleK: () => gloss(lam(TX.marbleTex({ cols: 1, rows: 2 })), 0.14), marbleB: () => gloss(L('marble', 1, () => TX.marbleTex({ base: '#e6dccb', vein: 'rgba(150,130,105,', cols: 2, rows: 4 })), 0.12),
    kwood: () => S('kwood', 1, () => phong(TX.kitchenWoodTex(false), 14, 0x1c1c1c)), ktop: () => gloss(S('ktop', 1, () => phong(TX.kitchenWoodTex(true), 30, 0x262626)), 0.1), metro: () => S('metro', 0.4, () => phong(TX.metroTex(), 90, 0x5a5a5a)),
    polka: () => lam(TX.polkaTex()), floral: () => lam(TX.floralTex()), satin: () => phong(TX.satinTex(), 70, 0x6a6a6a), cord: () => lam(TX.corduroyTex()), curtain: () => lam(TX.curtainTex(), D2),
    herring: () => L('herring', TX.HERRING_M, () => TX.herringTex()), plank: () => L('plank', 2.4, () => TX.plankTex()), bfloor: () => L('bfloor', 1.5, () => TX.stoneVinylTex()),
    tileL: () => S('tileL', 1.2, () => phong(TX.stoneTileTex(false), 60, 0x2a2a2a)), tileD: () => S('tileD', 1.2, () => phong(TX.stoneTileTex(true), 60, 0x2a2a2a)), oakDoor: () => S('oak', 1, () => phong(TX.oakDoorTex(), 18, 0x1a1a1a)),
    mirRed: () => MIR.wear('red') || M.mirror, mirYel: () => MIR.wear('yellow') || M.mirror, mirLounge: () => MIR.wear('lounge') || M.mirror, mirHall: () => MIR.wear('hall') || M.mirror, mirBath: () => MIR.wear('bath') || M.mirror, mirEns: () => MIR.wear('ensuite') || M.mirror,
    mirror: () => new THREE.MeshPhongMaterial({ color: 0xc8d2d6, envMap: roomEnv(), combine: THREE.MixOperation, reflectivity: 0.9, shininess: 120, specular: 0x666666 }),
    chrome: () => new THREE.MeshPhongMaterial({ color: 0xc4c8cc, envMap: roomEnv(), combine: THREE.MixOperation, reflectivity: 0.62, shininess: 110, specular: 0xffffff }),
  };
  const made = {}, M = {}; for (const key of Object.keys(how)) Object.defineProperty(M, key, { enumerable: true, get: () => made[key] || (made[key] = how[key]()) });
  return M;
}

// Christmas cards hung on a ribbon along a wall: axis 'x' (along x at z) or 'z'; d = which way they face
function cardString(k, a, b, axis, d, rnd, n) {
  const COL = [0xf4f0e6, 0xc8102e, 0x1e5a2a, 0x1e3a8a, 0xffffff, 0xd4af37, 0x8a1a2a];
  if (!n) return; const CARDS = ['xd-cards-a', 'xd-cards-b'];
  if (has(CARDS) && !rnd.old) { const old = () => cardString(k, a, b, axis, d, Object.assign(() => rnd(), { old: true }), n); instead(k, CARDS, null, old);      // (real cards, folded over the string with a peg: hang.js. The old ones still take their turns at rnd, so nothing after moves)
    const flip = axis === 'x' ? (b[0] > a[0]) !== (d > 0) : (b[2] < a[2]) !== (d > 0); const at = (p) => [p[0], p[1] - 0.17, p[2]]; along(k, CARDS, at(flip ? b : a), at(flip ? a : b), { sag: 0, len: 0.99 }); return; }      // (their string's 0.17 m up from what they're stood by)
  k.box(axis === 'x' ? Math.abs(b[0] - a[0]) : 0.006, 0.01, axis === 'z' ? Math.abs(b[2] - a[2]) : 0.006, (a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, 0xc8102e);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, w = 0.1 + rnd() * 0.05, h = 0.13 + rnd() * 0.05, c = COL[i % COL.length], y = a[1] - h / 2 - 0.01;
    if (axis === 'x') { k.box(w, h, 0.004, x, y, z + d * 0.004, c, { rot: [0, 0, (rnd() - 0.5) * 0.15] }); k.box(w * 0.5, h * 0.4, 0.003, x, y, z + d * 0.007, [0xffffff, 0xc8102e, 0xd4af37, 0x2a8a4a][i % 4]); }
    else { k.box(0.004, h, w, x + d * 0.004, y, z, c, { rot: [(rnd() - 0.5) * 0.15, 0, 0] }); k.box(0.003, h * 0.4, w * 0.5, x + d * 0.007, y, z, [0xffffff, 0xc8102e, 0xd4af37, 0x2a8a4a][i % 4]); } }
}
function sunGlowTex() {
  return canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.12, 'rgba(255,240,210,1)'); gr.addColorStop(0.3, 'rgba(255,220,170,0.45)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
}
// big skies: broad stratocumulus over the estuary
