// NAN'S OLD HOUSE, ROOM BY ROOM (furnished as a lived-in home on Christmas Day, from the family's photos):
//   the living room   the wall-hung black electric fire with its pebbles, the clear acrylic photo collage over it, the
//                     big TV on the wall with its soundbar, the mahogany sideboard under it, the wicker chair with the teal
//                     cushion, two sofas where the plan has them, the tree by the front window, the thermostat by the door
//   the kitchen       cream cottage units (tongue-and-groove arched doors, black birdcage knobs), the black granite-look
//                     worktop, white metro tiles, the black oven tower, the oval sink under the window, slate floor tiles
//   the en-suite      white gloss tiles with grey mosaic strips, the walk-in shower, the vanity basin, the mirror
//   Nan's room        the RED ROSE bedroom: white fitted wardrobes either side of the bed with the bridging cupboards
//                     over it, the black divan with the red rose duvet, the red crystal chandelier
//   the spare room    the built-in floor-to-ceiling wardrobe, the black faux-leather headboard, the white bedside, the
//                     yellow curtains over the blinds; the height marks are on the kitchen doorway's frame
//   the bathroom      travertine-look tiles and the mosaic band, the boxed-in bath with oak shaker panels and the tall
//                     oak cabinet at its end, the striped glass bath screen, the little curved basin by the door
//   the utility       worktops all round, wall cupboards, the washing machine and tumble dryer, Nan's sewing machine
//   Grandad's office  Robert Cook's corner desk and PC, his chair, his books and files, the big bevelled mirror
//   the dining room   the travertine marble table laid for nine, the glazed screen to the garden room (its drinks fridge, the big TV)
import { has, stand, instead, standPresent, heap, hollowed, behindDoors } from './stand.js';
import { size as sizeOf, build as buildThing } from '../things.js';
import { parts as thingParts } from '../things.js';
import * as THREE from 'three';
import { canvasTex } from '../textures.js';
import { step } from '../pace.js';
import * as TX from './tewkes_tex.js';
import { surf } from '../surfaces.js';
import { fluffyMat } from './sandybay_tex.js';
import { suitePiece, frame, drawers } from './tewkes_furn.js';
import { christmasTree, present, tinsel, paperChain, rnd, stick, backing, photoFrame, photoStrut } from './tewkes_props.js';
import { part, sph, merge, vcLambert } from '../geo.js';
import { SwingDoor } from './sandybay_garden.js';
import { cabDoor, SlideDrawer, LidHinge, stock, rail, hollow, doorRow } from './tewkes_open.js';
import { fill, inDrawer, wearThing, worktopHole } from './tewkes_larder.js';
import { dogPhotoTex } from '../portraits.js';
import * as PT from '../portraits.js';
import { CEIL, IT, WT, W, LW, XU, XDK, XF, XKE, XHW, XB, XWC, XHE, E, ZPN, ZDN, ZN, ZDU, ZWC, ZS, ZB2, ZP, ZST, ZH, ZLF, ZF, D, WIN } from './tewkes_plan.js';
import { CREAM, WHITE, CHROME } from './tewkes_house.js';
import { mirror } from './tewkes_mirrors.js';
import { mark, KIND, of } from '../finish.js';
import { lay, PELMET, CORNICE } from './tewkes_looks.js';
import { cottageFront, shadeIn, hangKnobs, oneSheet, leanGlass, telly, soundbar, lay3, flames } from './fittings.js';

const glassOf = (...a) => mirror(...a) || new THREE.MeshLambertMaterial({ map: TX.mirrorTex() });      // (a mirror's glass)

const MAHOG = 0x3a1a14, OAKL = 0xc8a676, CREAMU = 0xeee8d2, BLACK = 0x18181a, LAMPC = 0xffe6b8, BRASS = 0xc9a24a;

// a lined curtain, pinch-pleated: w across (along z), h down from its top (y = 0), five pleats nipped in under the heading, opening into folds down to a hem. In
// vertex colours: the sun side of a fold's paler, the bottom of it deeper, a stitched line along the hem (it stirs in the draught, so it isn't one of the baked things)
function pleated(w, h, { pleats = 5, light = 0xf6e8ac, mid = 0xecd98c, deep = 0xb99a48 } = {}) {
  const nu = pleats * 6, ys = [0.035, -0.075, -0.11, -0.4, -1.1, -h + 0.075, -h + 0.07, -h], P = [], C = [], I = [], a = new THREE.Color(light), b = new THREE.Color(mid), d = new THREE.Color(deep), c = new THREE.Color();
  ys.forEach((y, j) => { const t = Math.min(1, Math.max(0, (-y - 0.1) / (h - 0.1))), nip = Math.exp(-Math.pow((y + 0.09) / 0.05, 2)), top = y > -0.12;
    for (let i = 0; i <= nu; i++) { const u = i / nu, ph = u * pleats * Math.PI * 2 + Math.sin(u * 9 + 1) * 0.35 * t, s = Math.sin(ph), amp = top ? 0.024 - nip * 0.008 : 0.026 + t * 0.026, fold = Math.sign(s) * Math.pow(Math.abs(s), 0.75), sw = Math.sin(u * 5 + 2 + t * 2) * 0.012 * t;
      P.push(fold * amp + sw, y, (u - 0.5) * w * (0.94 + t * 0.12) + Math.cos(ph) * 0.012 * (0.4 + t));      // (its room side is -x)
      const k = 0.5 - fold * 0.5; if (k > 0.5) c.copy(b).lerp(a, (k - 0.5) * 2); else c.copy(d).lerp(b, k * 2); if (j === 6 || (top && nip > 0.4)) c.multiplyScalar(0.8); if (y > 0) c.multiplyScalar(0.95); C.push(c.r, c.g, c.b); } });
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i, q = p + nu + 1; I.push(p, p + 1, q + 1, p, q + 1, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal, n0 = P.length / 3, P2 = P.concat(P), C2 = C.concat(C.map(v => v * 0.92)), NN = [...N.array, ...Array.from(N.array, v => -v)], I2 = I.slice(); for (let i = 0; i < I.length; i += 3) I2.push(I[i] + n0, I[i + 2] + n0, I[i + 1] + n0);
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C2, 3)); o.setIndex(I2); o.computeBoundingSphere(); return o;
}

export async function buildRooms(C, H) {
  const { k, Q, fl, PI, R, wsign, photo, standPhoto, faceRy, yawTo, loose } = C;
  const fixed = (kind, name, mass, build) => build();      // (big and heavy things stay put: chairs, stools, the stepladder, planters, the BBQ...)
  const tb = (tex, w, h, d, x, y, z, tile = 0.5, opts = {}) => k.texBox(w, h, d, x, y, z, tex, { tile, ...opts });
  const iL = (c, t, d) => c + d * t / 2;
  const seatMark = () => k.seats.length, take = (m0) => k.seats.slice(m0);
  // what's on a shelf (tewkes_open.js stock), the remade way: models side by side along it, their fronts turned by ry; each w wide (the level's own metres) or as it comes
  const shelf = (axis, a0, a1, y, zb, zf, kind, ids, ry, n = null) => { const L = [].concat(ids), W = has(L) ? sizeOf(L[0])[0] / 1.1 + 0.03 : 1, m = n || Math.max(1, Math.floor((a1 - a0 + 0.05) / W)), zc = (zb + zf) / 2; instead(k, Array.from({ length: m }, (_, i) => L[i % L.length]), Array.from({ length: m }, (_, i) => { const a = a0 + (a1 - a0) * (i + 0.5) / m; return axis === 'x' ? [a, y, zc, ry] : [zc, y, a, ry]; }), () => stock(k, axis, a0, a1, y, zb, zf, kind)); };
  // a bathroom's ceiling light: a chrome ring, its opal dome lit (a slice of a lit ball, the rest of it up over the ceiling)
  const dome = (x, z, c) => { if (!stand(k, 'tl-ceil-light', x, CEIL, z)) return false; k.lamp(x, CEIL + 0.033, z, c, 0.108, false); k.halo(x, CEIL - 0.09, z, 0.45, c); return true; };
  // a remade part on to a group that moves (a drawer's front, what's in it): its true size in a level that's made 1.1 across afterwards
  const onto = (g, id, x = 0, y = 0, z = 0, ry = 0) => { for (const [geo, m] of thingParts(id)) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.scale.set(1 / 1.1, 1, 1 / 1.1); g.add(o); } };
  await step();
  // a chest of drawers / bedside that OPENS (each drawer slides out, clothes folded in it), its back to a wall, facing f
  const CLOTHES = [0xf4f0e6, 0x2a3a5a, 0xc62828, 0x6a8ab8, 0x3a3a3a, 0xe8b8c8, 0xd8c8a8];
  const openDrawers = (x, z, f, { w = 0.8, d = 0.45, h = 0.8, col = 0xf6f6f2 } = {}) => { const F = frame(k, x, z, f), sh = (c2) => new THREE.Color(c2).multiplyScalar(0.85).getHex();
    const BIG = w > 0.8, ID = BIG ? 'tl-chest' : 'tl-bedside', MADE = has([ID, ID + '-front']), FOLD = MADE && has(['tl-fold-a', 'tl-fold-b']);
    instead(k, [ID, ID + '-front'], [[x, 0, z, f]], () => { F.b(w, h - 0.06, 0.016, 0, 0.06 + (h - 0.06) / 2, -d / 2 + 0.008, col); for (const sx of [-1, 1]) F.b(0.018, h - 0.06, d, sx * (w / 2 - 0.009), 0.06 + (h - 0.06) / 2, 0, col);
    F.b(w + 0.02, 0.025, d + 0.02, 0, h + 0.0125, 0, sh(col)); F.b(w - 0.04, 0.06, d - 0.04, 0, 0.03, 0, sh(sh(col))); F.b(w - 0.036, 0.012, d - 0.02, 0, 0.066, 0, 0xf2efe6); });
    F.block(w, d, h, { soft: w <= 0.8 }); F.collide(w, d, h - 0.01, h + 0.025);
    const n = 3, dh = (h - 0.08) / n; out.doors = out.doors || [];
    for (let i = 0; i < n; i++) { const y = 0.07 + dh * (i + 0.5), [fx, fz] = F.at(0, d / 2 + 0.012);
      out.doors.push(new SlideDrawer(C.scene, { name: 'a drawer', at: [fx, y, fz], out: [Math.sin(f), Math.cos(f)], w: w - 0.04, h: dh - 0.01, d: d - 0.05, col: new THREE.Color(col).multiplyScalar(1.0).getHex(), panel: sh(col), knob: BRASS, look: MADE ? 'bare' : 'plain',
        contents: FOLD ? null : (add, b) => { for (let j = 0; j < Math.max(1, Math.floor(b.w / 0.16)); j++) for (let m2 = 0; m2 < 2; m2++) add(new THREE.BoxGeometry(0.14, 0.035, b.d * 0.42), CLOTHES[(i * 3 + j * 2 + m2) % CLOTHES.length], [-b.w / 2 + 0.08 + j * 0.16, b.y + 0.018 + m2 * 0.036, b.zc + (m2 ? 0.02 : -0.03)]); } }));
      const g = out.doors[out.doors.length - 1].group; if (MADE) onto(g, ID + '-front'); if (FOLD) for (let j = 0, m = BIG ? 3 : 1; j < m; j++) onto(g, (i + j) % 2 ? 'tl-fold-b' : 'tl-fold-a', (j - (m - 1) / 2) * 0.4, -(dh - 0.01) / 2 + 0.032, -0.02 - (d - 0.08) / 2, (i + j) % 4 > 1 ? PI : 0); }
    return F; };
  await step();
  const pendant = (x, z, { col = 0xf8f4ea, drop = 0.35, light = 2.4, dist = 6.5, glow = LAMPC } = {}) => { instead(k, 'tl-pendant', [x, CEIL, z], () => { k.cyl(0.05, 0.05, 0.03, x, CEIL - 0.015, z, WHITE, 10); k.cyl(0.006, 0.006, drop, x, CEIL - drop / 2, z, 0xeeeeee, 4);
    k.parts.push(part(sph(0.07, 10, 8), col, [x, CEIL - drop - 0.05, z])); }); k.lamp(x, CEIL - drop - 0.05, z, glow, 0.05); if (light) k.light(x, CEIL - drop - 0.2, z, 0xffe8c8, light, dist); };
  const out = {};

  await step();
  // ======================================================== THE LIVING ROOM
  const fW = iL(LW, IT, 1), nZ = iL(ZS, IT, 1), sZ = iL(ZLF, WT, -1), eX = iL(XB, IT, -1);
  // ---- the TV on the wall over the sideboard, the soundbar, the set-top box
  const tv3 = (w, h, zs, at, ry) => of('gloss', () => lay3(k, telly(w, h, zs), 0x121214, at, [0, ry, 0])), bar3 = (w, h, d, at, ry) => { const B = soundbar(w, h, d); of('cloth', () => lay3(k, B.cloth, 0x3a3b40, at, [0, ry, 0])); of('gloss', () => lay3(k, B.hard, 0x161618, at, [0, ry, 0])); };
  const TVX = -3.5, TVW = 1.22, TVH = 0.69, TVY = 1.58;
  tv3(TVW, TVH, 0.062, [TVX, TVY, nZ], 0);
  const scr = { x: TVX, y: TVY, z: nZ + 0.062 };
  await step();
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(TVW, TVH), mirror('lounge', [scr.x, scr.y, scr.z], 0, TVW, TVH, 0.055)); m.position.set(scr.x, scr.y, scr.z); await step(); C.scene.add(m); m.userData.tv = { w: TVW, h: TVH }; }
  bar3(0.9, 0.07, 0.085, [TVX, 1.12, nZ], 0);
  k.cyl(0.004, 0.004, 0.45, TVX - 0.1, 0.98, nZ + 0.02, 0x111111, 4);                     // the cable down the wall
  // the mahogany sideboard: two cupboards, three drawers between, brass drop handles, a rope-edge top
  { const x0 = TVX - 0.72, x1 = TVX + 0.72, d = 0.46, Hs = 0.78, z0 = nZ, z1 = nZ + d;
    // (the remade one: the fixed part of it is one model; the doors' and the drawers' fronts, made at the size they come out, 1.1 across, go on to the groups that move)
    const SBM = ['tw-sideboard', 'tw-sideboard-door', 'tw-sideboard-drawer'], MADE = has(SBM), front = (g, id, x, clear, wide = 1) => { if (clear) for (const c of [...g.children]) g.remove(c); for (const [geo, m] of thingParts(id)) { const o = new THREE.Mesh(geo, m); o.position.x = x; o.scale.set(wide / 1.1, 1, 1 / 1.1); g.add(o); } };
    instead(k, SBM, [[TVX, 0, z0 + 0.245, 0]], () => { hollow(k, 'x', z0, 1, x0, x1, 0.06, Hs - 0.018, d, { col: MAHOG, inside: 0x5a2a1c, shelves: [0.42] }); R(x0 - 0.02, z0, x1 + 0.02, z1 + 0.03, 0.035, Hs, 0x2a120c, { collide: true }); });
    if (!MADE) for (const xx of [x0 + 0.47, x1 - 0.47]) R(xx - 0.009, z0, xx + 0.009, z1, Hs - 0.08, (Hs - 0.08) / 2 + 0.06, MAHOG);      // (the cupboards either side, the drawers between)
    for (const [a, b, y, kind, id] of [[x0 + 0.03, x0 + 0.45, 0.432, 'crockery', 'tl-sb-china'], [x1 - 0.45, x1 - 0.03, 0.432, 'crockery', 'tl-sb-tea'], [x0 + 0.03, x0 + 0.45, 0.078, 'linen', 'tl-sb-cloths'], [x1 - 0.45, x1 - 0.03, 0.078, 'tins', 'tl-sb-tins']]) shelf('x', a, b, y, z0 + 0.03, z1 - 0.04, kind, id, 0, 1);
    if (!MADE) for (let i = 0; i < 48; i++) { k.box(0.03, 0.012, 0.012, x0 + 0.015 + i * 0.0305, Hs - 0.02, z1 + 0.035, 0x4a2418, { rot: [0.6, 0, 0] }); await step(); }
    if (!MADE) R(x0 + 0.04, z1 - 0.02, x1 - 0.04, z1 + 0.02, 0.06, 0.04, 0x2a120c);
    for (const [a, b] of [[x0 + 0.03, x0 + 0.46], [x1 - 0.46, x1 - 0.03]]) { const made = doorRow(C.scene, out.doors = out.doors || [], 'x', z1, 1, a, b, 0.1, Hs - 0.06, { n: 1, col: 0x4a2219, panel: 0x3e1c14, knob: BRASS, name: 'the sideboard', frame: k, frameCol: 0x34160f }); if (MADE) for (const q of made) front(q.group, 'tw-sideboard-door', 0.212, true); }
    const SB_IN = ['tl-dr-candles', 'tl-dr-cards', 'tl-dr-games'], SB_FILL = [(add, b) => { for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), [0xc62828, 0xf4f0e6, 0xd4af37][i % 3], [-b.w * 0.35 + i * 0.05, b.y + 0.012, b.zc], [Math.PI / 2, 0, 0]); },      // candles
      (add, b) => { for (let i = 0; i < 2; i++) add(new THREE.BoxGeometry(0.065, 0.02, 0.09), [0xc62828, 0x1e3a8a][i], [-0.15 + i * 0.1, b.y + 0.01, b.zc]); add(new THREE.BoxGeometry(0.18, 0.03, 0.2), 0xf4f0e6, [0.1, b.y + 0.015, b.zc]); },   // cards, the best napkins
      (add, b) => { add(new THREE.BoxGeometry(0.23, 0.05, 0.24), 0x2a5a2a, [-0.078, b.y + 0.025, b.zc]); add(new THREE.BoxGeometry(0.2, 0.004, 0.2), 0xf4f0e6, [-0.078, b.y + 0.052, b.zc]); add(new THREE.BoxGeometry(0.13, 0.04, 0.2), 0xc62828, [0.12, b.y + 0.02, b.zc]); }];   // the board games
    if (!MADE) for (const [ya, yb] of [[0.078, 0.122], [0.278, 0.302], [0.458, 0.482], [0.638, Hs - 0.036]]) { R(x0 + 0.475, z1 - 0.02, x1 - 0.475, z1 + 0.004, yb - ya, (ya + yb) / 2, 0x4a2219); await step(); await step(); }      // (the rails round the drawers: shut, you see the drawer fronts, not into them)
    for (let i = 0; i < 3; i++) { const y = 0.2 + i * 0.18; out.doors.push(new SlideDrawer(C.scene, { name: 'a sideboard drawer', at: [TVX, y, z1 + 0.02], out: [0, 1], w: x1 - x0 - 0.96, h: 0.16, d: 0.38, col: 0x4a2219, panel: 0x3e1c14, knob: BRASS, look: MADE ? 'bare' : 'plain', contents: has(SB_IN[i]) ? null : SB_FILL[i] })); if (MADE) front(out.doors[out.doors.length - 1].group, 'tw-sideboard-drawer', 0, false, 1.019); if (has(SB_IN[i])) onto(out.doors[out.doors.length - 1].group, SB_IN[i], 0, -0.08 + 0.032, -0.02 - 0.175); await step(); }
    if (!MADE) R(x0 + 0.02, z1 - 0.02, x1 - 0.02, z1 + 0.02, 0.06, 0.03, 0x2a120c);
    if (!stand(k, 'tl-settop', TVX, Hs + 0.025, nZ + 0.13)) { k.box(0.36, 0.05, 0.22, TVX, Hs + 0.05, nZ + 0.13, 0x151517); k.box(0.34, 0.012, 0.004, TVX, Hs + 0.06, nZ + 0.241, 0x2a2a30); for (let i = 0; i < 3; i++) k.box(0.014, 0.008, 0.004, TVX - 0.12 + i * 0.03, Hs + 0.04, nZ + 0.242, 0x3a3a40); for (let i = 0; i < 6; i++) k.box(0.2, 0.002, 0.006, TVX - 0.03, Hs + 0.0755, nZ + 0.06 + i * 0.025, 0x0a0a0c); } k.lamp(TVX + 0.15, Hs + 0.05, nZ + 0.242, 0x40ff60, 0.006, false);        // the set-top box, behind the clock
    // the old dark-brown mantel clock (a Napoleon hat), centred under the TV: a cream face, black Roman numerals, a brass bezel, brass hands that keep the real time
    loose('object', 'the mantel clock', 1.6, () => { const cx = TVX - 0.18, cz = nZ + 0.34,      // (a little left of centre: room for Grandad's photo)
      y0 = Hs + 0.035, D2 = 0.11, WD = 0x3a1e12;
      for (const [dx, dz] of [[-0.15, -0.035], [0.15, -0.035], [-0.15, 0.035], [0.15, 0.035]]) k.parts.push(part(sph(0.016, 8, 6), WD, [cx + dx, y0 + 0.012, cz + dz]));
      k.box(0.38, 0.03, D2 + 0.02, cx, y0 + 0.035, cz, 0x2a140a); k.box(0.36, 0.06, D2, cx, y0 + 0.08, cz, WD);
      { const sh = new THREE.Shape(); sh.moveTo(-0.2, 0); sh.bezierCurveTo(-0.2, 0.05, -0.12, 0.06, -0.08, 0.1); sh.bezierCurveTo(-0.05, 0.15, 0.05, 0.15, 0.08, 0.1); sh.bezierCurveTo(0.12, 0.06, 0.2, 0.05, 0.2, 0); sh.lineTo(-0.2, 0);
        const g = new THREE.ExtrudeGeometry(sh, { depth: D2 - 0.01, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.translate(0, 0, -(D2 - 0.01) / 2); k.parts.push(part(g, WD, [cx, y0 + 0.11, cz])); }
      const fy = y0 + 0.17, fz = cz + D2 / 2 + 0.012; { const g = new THREE.CylinderGeometry(0.062, 0.062, 0.012, 24); g.rotateX(PI / 2); k.parts.push(part(g, BRASS, [cx, fy, fz - 0.006])); }
      { const t = new THREE.TorusGeometry(0.058, 0.007, 6, 24); k.parts.push(part(t, BRASS, [cx, fy, fz])); }
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.054, 24), new THREE.MeshLambertMaterial({ map: mantelFaceTex() })); face.position.set(cx, fy, fz + 0.002); C.scene.add(face); face.userData.keep = true;
      const hand = (L, w, col) => { const g = new THREE.BoxGeometry(w, L, 0.002); g.translate(0, L / 2 - 0.006, 0); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col })); m.position.set(cx, fy, fz + 0.005); C.scene.add(m); m.userData.keep = true; return m; };
      const hH = hand(0.03, 0.006, 0x8a6a2a), hM = hand(0.045, 0.004, 0x8a6a2a), hS = hand(0.048, 0.0015, 0x1a1a1a);
      out.clockTick = () => { const d = new Date(), sec = d.getSeconds(), min = d.getMinutes() + sec / 60, hr = (d.getHours() % 12) + min / 60; hS.rotation.z = -sec / 60 * PI * 2; hM.rotation.z = -min / 60 * PI * 2; hH.rotation.z = -hr / 12 * PI * 2; };
      out.clockTick(); }); await step();
    // Christmas cards along the top, a little LED village
    for (let i = 0; i < 9; i++) { const x = x0 + 0.08 + i * 0.16, h = 0.13 + (i % 3) * 0.02; if (Math.abs(x - (TVX - 0.18)) < 0.26 || Math.abs(x - (TVX + 0.2)) < 0.15 || Math.abs(x - (TVX - 0.56)) < 0.16 || Math.abs(x - (TVX + 0.56)) < 0.16) continue; k.label('card', 0.1, h, [x, Hs + 0.035 + h / 2, nZ + 0.1 + (i % 2) * 0.05], [0, (i % 3 - 1) * 0.3, 0], { tex: TX.cardTex(i) }); }
    tinsel(k, [x0, Hs + 0.03, z1 + 0.04], [x1, Hs + 0.03, z1 + 0.04], 0xc62828, { sag: 0.02, r: 0.03 }); await step();
    // the family dogs, remembered: Max (the Masons' Shih Tzu) and Archie (the Cahalanes'), in little silver frames at either end
    // and Grandad (Robert Cook), in a wooden frame beside them: a gentle painted portrait, "Grandad · Robert Cook ❤"
    loose('picture', 'Grandad', 0.4, () => { const px = TVX + 0.2, pz = nZ + 0.2, fw = 0.2, fh = 0.25, ry = 0.08, fx = Math.sin(ry), fz = Math.cos(ry);
      photoFrame(k, [px, Hs + 0.019 + fh / 2 + 0.02, pz], ry, fw, fh, 0x6a4a2a);
      k.label('photo', fw, fh, [px + fx * 0.009, Hs + 0.019 + fh / 2 + 0.02, pz + fz * 0.009], [-0.12, ry, 0], { tex: PT.grandadPhotoTex ? PT.grandadPhotoTex() : TX.grandadFallbackTex() });
      photoStrut(k, [px - fx * 0.07, Hs + 0.019 + fh * 0.33, pz - fz * 0.07], ry, fh); }); await step();
    for (const [dx, who, ry] of [[-0.56, 'max', 0.12], [0.56, 'archie', -0.12]]) { loose('picture', who === 'max' ? 'Max' : 'Archie', 0.35, () => { const px = TVX + dx, pz = nZ + 0.16, fw = 0.256, fh = 0.2, fx = Math.sin(ry), fz = Math.cos(ry);
      photoFrame(k, [px, Hs + 0.035 + fh / 2 + 0.015, pz], ry, fw, fh, 0xc8ccd2);
      k.label('photo', fw, fh, [px + fx * 0.008, Hs + 0.035 + fh / 2 + 0.015, pz + fz * 0.008], [-0.12, ry, 0], { tex: dogPhotoTex(who) });
      photoStrut(k, [px - fx * 0.06, Hs + 0.035 + fh * 0.33, pz - fz * 0.06], ry, fh); }); await step(); await step(); }
    out.sideboardTop = { x0, x1, z0, z1, y0: Hs, y1: Hs + 0.45 }; }      // (no food spawns on the sideboard: the photos, the clock and the cards have it)
  await step();
  // ---- the wall-hung black electric fire on the breast, black pebbles, a flame glow; the clear acrylic photo collage over it
  const BX = H.breast.x, FZ = (H.breast.z0 + H.breast.z1) / 2;
  k.blockers.push({ x0: BX - 0.01, x1: BX + 0.12, z0: FZ - 0.5, z1: FZ + 0.5, y1: 2.2, hard: true });      // (the fire and the collage over it stand off the breast: solid)
  { const FR = has('fire-tewkes') ? sizeOf('fire-tewkes') : null; if (FR) stand(k, 'fire-tewkes', BX + 0.06, 0.64, FZ, PI / 2, { k: [0.98 / FR[0], 0.56 / FR[1], 1] });
    else { k.box(0.1, 0.56, 0.98, BX + 0.05, 0.92, FZ, 0x0e0e10); k.box(0.012, 0.42, 0.78, BX + 0.104, 0.92, FZ, 0x050506); }
    if (!FR) for (let i = 0; i < 26; i++) { k.parts.push(part(sph(0.025, 6, 4), [0x1a1a1c, 0x2a2a2c, 0x111112][i % 3], [BX + 0.07, 0.74 + (i % 2) * 0.018, FZ - 0.34 + (i * 0.027) % 0.68], [0, i, 0], [1.4, 0.7, 1.1])); await step(); }
    if (FR) { const FL = flames(0.74, 0.30); FL.mesh.position.set(BX + 0.052, 0.752, FZ); FL.mesh.rotation.y = PI / 2; C.scene.add(FL.mesh); out.flames = FL; }      // (its flames, standing up out of the pebbles)
    else k.label('electric fire', 0.72, 0.22, [BX + 0.116, 0.85, FZ], [0, PI / 2, 0], { tex: TX.fireTex(), glow: true }); await step(); k.light(BX + 0.5, 0.9, FZ, 0xff7a30, 1.0, 2.6, 0.25); k.halo(BX + 0.2, 0.86, FZ, 0.7, 0xff8030);
    // the collage: a clear acrylic sheet on chrome stand-off bolts, family photos behind it
    const cy = 1.78, cw = 1.0, ch = 0.74; Q.add(C.mats.glassMat, cw, ch, BX + 0.035, cy, FZ, PI / 2); for (const [dy, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const g = new THREE.CylinderGeometry(0.014, 0.014, 0.035, 8); g.rotateZ(PI / 2); k.parts.push(part(g, CHROME, [BX + 0.018, cy + dy * (ch / 2 - 0.03), FZ + dz * (cw / 2 - 0.03)])); } await step();
    const PH = [[['karen', 'lisa'], 'beach', 'Karen & Lisa'], [['joan'], 'studio', 'Nan'], [['tommy', 'charli'], 'xmas', 'Tommy & Charli'], [['sophie'], 'studio', 'Sophie'], [['jimmy'], 'studio', 'Jimmy'], [['paul', 'karen'], 'beach', 'Karen & Paul'], [['lisa', 'michael'], 'xmas', 'Lisa & Michael'], [['joan', 'karen', 'lisa'], 'studio', 'Nan & the girls'], [['tommy', 'charli', 'sophie', 'jimmy'], 'xmas', 'The grandkids']];
    PH.forEach(([who, bg, cap], i) => { const col = i % 3, row = Math.floor(i / 3), w = 0.3, h = 0.22; photo('z', BX + 0.004, 1, FZ - 0.33 + col * 0.33 + (row % 2) * 0.02, cy + 0.24 - row * 0.24, w, h, who, bg, cap, 0xf4f4f4); }); await step(); }
  await step();
  wsign('z', BX, 1, FZ, 0.235, 0.5, 0.08, "NO, YOU CAN'T TURN THE FIRE UP. — NAN", { bg: '#fffaf0', fg: '#6a1a2a', border: null, size: 46 }); await step();
  // stockings hung under the fire (on little hooks), one for everyone
  ['NAN', 'KAREN', 'LISA', 'PAUL', 'MICHAEL'].forEach((n, i) => { const z = FZ - 0.4 + i * 0.2, SK = 'stocking-' + (i % 4 + 1); if (has(SK)) { const s = sizeOf(SK), q = 0.32 / s[1]; stand(k, SK, BX + 0.012 + s[2] * q / 2, 0.64 - 0.32, z, PI / 2, { k: q }); return; } k.box(0.03, 0.26, 0.1, BX + 0.13, 0.48, z, [0xc62828, 0x2e7d32, 0xc62828, 0x1e5aa8, 0x2e7d32][i]); k.box(0.03, 0.06, 0.12, BX + 0.13, 0.61, z, 0xf4f4f0); k.box(0.03, 0.06, 0.08, BX + 0.13, 0.37, z + 0.04, [0xc62828, 0x2e7d32, 0xc62828, 0x1e5aa8, 0x2e7d32][i]); });
  // ---- the sofas (as the plan has them: one along the right, facing the fire; one under the front window), the wicker chair
  const quizSeats = []; let m0 = seatMark();
  await step();
  const SOFA = 0x8a8278, SC = [0xc62828, 0xece4d4, 0x2e5a3a];
  const RS = { x: iL(XB, IT, -1) - 0.46, z: -3.6, len: 2.2 }; await instead(k, 'tl-sofa', [RS.x, 0, RS.z, -PI / 2], () => suitePiece(k, RS.x, RS.z, -PI / 2, { len: RS.len, seats: 3, col: SOFA, scatter: [[-0.62, SC[0]], [0.62, SC[1]]], lace: false, valance: false })); await step();
  const FS = { x: -2.85, z: sZ - 0.57, len: 2.1 }; await instead(k, 'tl-sofa', [FS.x, 0, FS.z, PI, { k: [0.955, 1, 1] }], () => suitePiece(k, FS.x, FS.z, PI, { len: FS.len, seats: 3, col: SOFA, scatter: [[-0.6, SC[2]], [0.6, SC[0]]], lace: false, valance: false })); await step();
  if (has('tl-sofa')) for (const [s, f, lx, id, a] of [[RS, -PI / 2, -0.62, 'red', 0.05], [RS, -PI / 2, 0.62, 'cream', -0.05], [FS, PI, -0.6, 'green', 0.05], [FS, PI, 0.6, 'red', -0.05]]) { const lz = 0.02; stand(k, 'tl-cushion-' + id, s.x + Math.cos(f) * lx + Math.sin(f) * lz, 0.7205, s.z - Math.sin(f) * lx + Math.cos(f) * lz, f, { turn: [-0.35, 0, a] }); }      // (their scatter cushions)
  quizSeats.push(...take(m0));
  await step();
  // the wicker chair (teal seat cushion), by the fire
  instead(k, 'wicker-chair', [-4.22, 0, -2.06, yawTo(-4.22, -2.06, -2.6, -3.6), { k: 1.04 }], () => { const cx = -4.22, cz = -2.06, f = yawTo(cx, cz, -2.6, -3.6), F = frame(k, cx, cz, f), WK = 0x6a4a2a;
    F.r(0.62, 0.1, 0.56, 0, 0.38, 0.02, WK, 0.04); F.r(0.56, 0.1, 0.5, 0, 0.47, 0.04, 0x1e6a7a, 0.04); F.r(0.66, 0.5, 0.08, 0, 0.72, -0.27, WK, 0.04, [-0.12, 0, 0]);
    for (const sx of [-1, 1]) { F.r(0.07, 0.24, 0.5, sx * 0.31, 0.56, 0.0, WK, 0.03); for (const sz of [-1, 1]) F.cy(0.016, 0.016, 0.36, sx * 0.27, 0.18, sz * 0.22, WK, 6, [sz * 0.12, 0, sx * 0.1]); }
    for (let i = 0; i < 7; i++) F.b(0.64, 0.008, 0.01, 0, 0.62 + i * 0.05, -0.31 + i * 0.006, 0x8a6a42, [-0.12, 0, 0]);
    F.block(0.66, 0.6, 0.6, { soft: true }); k.seats.push({ x: cx + Math.sin(f) * 0.05, z: cz + Math.cos(f) * 0.05, yaw: f, h: 0.52 }); quizSeats.push(k.seats[k.seats.length - 1]); });
  await step();
  // the coffee table (oak, a glass top), the Radio Times, a bowl of satsumas and nuts
  { const cx = -2.85, cz = -2.95; out.coffee = { x0: cx - 0.5, x1: cx + 0.5, z0: cz - 0.28, z1: cz + 0.28, y: 0.435 }; instead(k, 'tw-coffee', [cx, 0, cz], () => { R(cx - 0.5, cz - 0.28, cx + 0.5, cz + 0.28, 0.03, 0.42, OAKL, { collide: true }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R(cx + sx * 0.46 - 0.025, cz + sz * 0.24 - 0.025, cx + sx * 0.46 + 0.025, cz + sz * 0.24 + 0.025, 0.4, 0.2, 0x8a6a42); R(cx - 0.46, cz - 0.24, cx + 0.46, cz + 0.24, 0.02, 0.12, OAKL); });
    k.blockers.push({ x0: cx - 0.5, x1: cx + 0.5, z0: cz - 0.28, z1: cz + 0.28, y1: 0.44, soft: true }); await step();
    loose('object', "the fruit bowl", 0.6, () => k.cyl(0.14, 0.09, 0.06, cx + 0.32, 0.465, cz, 0xf4f0e6, 18)); await step();      // (the bowl, and each satsuma on its own)
    for (let i = 0; i < 8; i++) { const a = i < 6 ? i * Math.PI / 3 : Math.PI / 6, d = i < 6 ? 0.074 : i === 6 ? 0 : 0.043, sx = cx + 0.32 + Math.cos(a) * d, sy = 0.506 + (i === 7 ? 0.049 : 0), sz = cz + Math.sin(a) * d;      // (six round one, and one on top: touching, never in each other)
      loose('object', 'a satsuma', 0.1, () => { k.parts.push(part(sph(0.032, 8, 6), 0xff8a1a, [sx, sy, sz])); k.parts.push(part(sph(0.006, 5, 4), 0x3a6a2a, [sx, sy + 0.032, sz])); }); await step(); }
    loose('object', "the Radio Times", 0.3, () => { k.box(0.21, 0.01, 0.28, cx - 0.33, 0.44, cz + 0.02, 0xc62828, { rot: [0, 0.2, 0] }); k.label('RADIO TIMES — CHRISTMAS DOUBLE ISSUE (CIRCLED IN BIRO: EVERYTHING)', 0.19, 0.26, [cx - 0.33, 0.447, cz + 0.02], [-PI / 2, 0, 0.2], { bg: '#c62828', fg: '#fff', border: null, size: 44 }); });
    k.spawns.push(new THREE.Vector3(cx + 0.2, 0.52, cz), new THREE.Vector3(cx - 0.3, 0.5, cz - 0.1)); }
  await step();
  // NAN'S side table at the end of the right-hand sofa (her chocolate: the tin; Nan doesn't have an armchair, she has the end of the sofa nearest it)
  const ST = { x: RS.x + 0.12, z: RS.z - RS.len / 2 - 0.207 };      // (between the sofa's arm and the little wall, not in either)
  instead(k, 'tl-wine-table', [ST.x, 0, ST.z, 0, { k: [0.94, 1, 0.94] }], () => { k.cyl(0.19, 0.19, 0.03, ST.x, 0.58, ST.z, MAHOG, 18, { collide: true }); k.cyl(0.025, 0.035, 0.56, ST.x, 0.29, ST.z, MAHOG, 8); k.cyl(0.15, 0.17, 0.03, ST.x, 0.015, ST.z, MAHOG, 12); }); k.blockers.push({ x0: ST.x - 0.19, x1: ST.x + 0.19, z0: ST.z - 0.19, z1: ST.z + 0.19, y1: 0.6, soft: true });
  const stash = { x: ST.x - 0.02, y: 0.69, z: ST.z + 0.03 };
  if (has('heroes')) stash.tin = { dx: 0.033, top: 0.595, ry: 0.5, k: 0.84 };      // (it opens: xmas/choctub.js stands it there)
  else { const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 24, 1, true), new THREE.MeshLambertMaterial({ map: TX.tinTex() })); await step(); tin.position.set(stash.x, 0.64, stash.z); tin.rotation.y = -0.8; C.scene.add(tin);
    k.cyl(0.103, 0.103, 0.015, stash.x, 0.69, stash.z, 0x5a1a8a, 24); k.cyl(0.07, 0.07, 0.004, stash.x, 0.699, stash.z, 0xd4af37, 18); }
  await step();
  k.label("NAN'S CHOCOLATE. NOT YOURS. NOT EVEN AT CHRISTMAS.", 0.12, 0.085, [ST.x + 0.05, 0.6, ST.z - 0.08], [-PI / 2, 0, 0.9], { bg: '#fffbe8', fg: '#1a3aa8', border: null, size: 48 }); await step();
  loose('object', "Nan's remote", 0.15, () => k.box(0.05, 0.015, 0.16, ST.x - 0.12, 0.603, ST.z - 0.06, 0x222222, { rot: [0, 0.5, 0] })); k.spawns.push(new THREE.Vector3(ST.x - 0.06, 0.66, ST.z - 0.1));      // (the remote beside the tin, not under it)
  // the tree in the corner by the front window (fairy lights, presents under it)
  const TREE = { x: -4.42, z: -0.98 };      // (in the corner, clear of the sofa, the wicker chair and the blind)
  await instead(k, 'tree-tewkes', [TREE.x, 0, TREE.z], () => christmasTree(k, fl, TREE.x, TREE.z, { h: 1.85, r: 0.4, base: 0.28 }));
  await step();
  // NAN'S CHOCOLATE DECORATIONS: foil-wrapped chocolate Santas, snowmen, bells, stars and coins on little gold loops, all over the
  // tree, lots in purple foil (she always has them). Some you can take off the tree
  { const base = 0.28, h = 1.85, r = 0.4, top = base + h, FOIL = [0x5a1a8a, 0xd4af37, 0xc62828, 0x5a1a8a, 0x2e7d32, 0xc0c4c8, 0x6a2a9a], NAMES = ['coin', 'Santa', 'bell', 'star', 'snowman'];
    for (let i = 0; i < 34; i++) { const f = 0.08 + ((i * 7) % 34) / 34 * 0.8, y = base + 0.18 + (top - 0.45 - base - 0.18) * f, R = (r * (1 - f * 0.9) + 0.05) * 1.02, a = i * 2.39996, x = TREE.x + Math.cos(a) * R, z = TREE.z + Math.sin(a) * R, col = FOIL[i % FOIL.length], kind = i % 5; await step();
      const build = () => { const g = new THREE.TorusGeometry(0.01, 0.0018, 4, 8); g.rotateY(-a); k.parts.push(part(g, 0xd4af37, [x, y + 0.04, z]));
        if (kind === 0) { const c = new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14); c.rotateX(PI / 2); c.rotateY(PI / 2 - a); k.parts.push(part(c, 0xd4af37, [x, y + 0.012, z])); }
        else if (kind === 1) { k.parts.push(part(new THREE.ConeGeometry(0.02, 0.05, 8), col, [x, y, z])); k.parts.push(part(sph(0.013, 8, 6), 0xf4e8d8, [x, y + 0.03, z])); k.parts.push(part(new THREE.ConeGeometry(0.011, 0.02, 6), col, [x, y + 0.045, z])); }
        else if (kind === 2) { const b = new THREE.ConeGeometry(0.022, 0.04, 10, 1, true); k.parts.push(part(b, col, [x, y + 0.008, z])); k.parts.push(part(sph(0.006, 5, 4), 0xd4af37, [x, y - 0.014, z])); }
        else if (kind === 3) { for (const rr of [0, PI / 4]) { const s2 = new THREE.BoxGeometry(0.036, 0.036, 0.008); s2.rotateZ(rr); s2.rotateY(PI / 2 - a); k.parts.push(part(s2, col, [x, y + 0.012, z])); } }
        else { k.parts.push(part(sph(0.016, 8, 6), col, [x, y, z])); k.parts.push(part(sph(0.011, 8, 6), col, [x, y + 0.024, z])); } };
      if (i % 4 === 0) loose('object', 'a chocolate ' + NAMES[kind] + ' off the tree', 0.03, build); else build(); await step(); } }
  await step();
  { const PCOL = [[0xc62828, 0xffd84a], [0x1e5aa8, 0xf4f4f4], [0x2e7d32, 0xc62828], [0xf4f0e6, 0xc62828], [0x8e24aa, 0xffd84a], [0xd4af37, 0x1e5aa8]];
    [[-4.66, -1.42, 0.26, 0.2, 0.22, 0.3], [-4.12, -1.4, 0.22, 0.16, 0.2, -0.4], [-4.1, -0.64, 0.26, 0.14, 0.22, 0.6], [-4.68, -0.6, 0.2, 0.24, 0.2, 0.1], [-4.4, -1.48, 0.18, 0.12, 0.16, 0.9]].forEach(([x, z, w, h, d, ry], i) => (w * h * d <= 0.0072 ? loose : fixed)('object', 'a present', 0.4 + w * h * d * 40, () => {      // (only the ones no bigger than a shoebox can be picked up)
      if (w * h * d <= 0.0072 || !standPresent(k, i, x, 0, z, w, h, d, ry)) present(k, x, z, w, h, d, PCOL[i % 6][0], PCOL[i % 6][1], ry);
      if (i === 2) k.label('TO NAN, FROM MICHAEL (WRAPPED IN A ROYAL MAIL SACK, AGAIN)', 0.2, 0.08, [-4.1, 0.145, -0.64], [-PI / 2, 0, 0.6], { bg: '#fffbe8', fg: '#c62828', border: null, size: 44 });
      if (i === 0) k.label('TO JIMMY. MIND YOUR HEAD OPENING IT.', 0.16, 0.07, [-4.66, 0.205, -1.42], [-PI / 2, 0, 0.3], { bg: '#fffbe8', fg: '#1e5aa8', border: null, size: 44 }); })); await step();
    }
  await step();
  fl.string([WIN.liv.a0 - 0.05, 2.2, sZ - 0.08], [WIN.liv.a1 + 0.05, 2.2, sZ - 0.08], 22, { sag: 0.08 });
  // the thermostat by the office door, a light switch, the pendant lights, tinsel along the coving, cards on strings
  if (!stand(k, 'tl-thermostat', LW + IT / 2 + 0.25, 1.5, nZ)) { k.box(0.08, 0.12, 0.025, LW + IT / 2 + 0.25, 1.5, nZ + 0.012, 0xf4f4f0); k.box(0.05, 0.03, 0.005, LW + IT / 2 + 0.25, 1.52, nZ + 0.026, 0x6a8a6a); }
  if (!stand(k, 'tl-switch', D.kit.a1 + 0.12, 1.25, nZ)) k.box(0.08, 0.08, 0.012, D.kit.a1 + 0.12, 1.25, nZ + 0.006, 0xf4f4f0);
  for (const [x, y, z, ry] of [[iL(XWC, IT, 1), 1.25, -7.42, PI / 2], [1.09, 1.25, iL(ZH, IT, -1), PI]]) stand(k, 'tl-switch', x, y, z, ry);      // (Nan's room and the spare room: a light switch inside the door; and a socket or two low on the walls)
  for (const [x, z, ry] of [[-4.45, nZ, 0], [1.5, iL(ZH, IT, -1), PI], [iL(XWC, IT, 1), -7.62, PI / 2], [iL(W, WT, 1) + 1.75, iL(ZS, IT, 1), 0]]) stand(k, 'tl-socket', x, 0.3, z, ry);
  pendant(-2.9, -4.1); pendant(-2.9, -1.9, { light: 1.8 });
  await step();
  for (const [a, b] of [[[fW + 0.03, 2.33, nZ + 0.03], [-1.35, 2.33, nZ + 0.03]], [[eX - 0.03, 2.33, ZP + 0.1], [eX - 0.03, 2.33, iL(ZH, IT, -1) - 0.03]], [[fW + 0.03, 2.33, sZ - 0.03], [iL(XHW, IT, -1), 2.33, sZ - 0.03]]]) tinsel(k, a, b, 0xd4af37, { sag: 0.1 }); await step();
  for (let i = 0; i < 2; i++) { const z = [-4.65, -2.85][i]; k.box(0.004, 0.004, 1.0, eX - 0.012, 1.85, z, 0xc62828); for (let j = 0; j < 5; j++) k.label('card', 0.1, 0.14, [eX - 0.016, 1.76, z - 0.4 + j * 0.2], [0, -PI / 2, 0], { tex: TX.cardTex(j + i * 6) }); await step(); }
  for (const [x, z] of [[fW + 0.05, nZ + 0.05], [eX - 0.05, ZP + 0.05], [eX - 0.05, iL(ZH, IT, -1) - 0.05], [fW + 0.05, sZ - 0.05]]) paperChain(k, [x, CEIL - 0.05, z], [-2.9, CEIL - 0.1, -3.2], { sag: 0.28 }); await step();
  wsign('z', eX, -1, -3.72, 1.62, 0.6, 0.42, "NAN'S HOUSE RULES\n1. NAN IS ALWAYS RIGHT\n2. PAUL MAY ARGUE ONCE\n3. 'I LITERALLY SAID THAT' DOESN'T COUNT AFTERWARDS, CHARLI\n4. NO PHONES AT THE TABLE (TOMMY)", { bg: '#fff8e7', fg: '#1a1a1a', border: '#c0392b', size: 44, board: 0xb08a3a }); await step();
  const STAND = [{ x: -3.4, z: -4.6 }, { x: -2.4, z: -4.3 }, { x: -3.9, z: -3.5 }, { x: -2.2, z: -2.0 }];

  await step();
  // ======================================================== THE KITCHEN
  const kW = iL(XDK, IT, 1), kN = iL(ZN, WT, 1), kE = iL(XKE, 0.2, -1), GRAN = surf('granite', 0.6, TX.graniteTex); await step();
  // a cream cottage unit front: tongue-and-groove door(s) with an arched top rail, a black birdcage knob
  // the units OPEN: cream tongue-and-groove doors on hinges, drawers that slide out (see tewkes_open.js), the carcasses hollow
  // with a shelf, and something in every one (pans and the roasting tin, plates, bowls, mugs, tins, cereal, tea towels, cutlery)
  const DRAWER_FILL = [
    (add, b) => { for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(b.w * 0.8, 0.02, 0.24), [0xf4f0e6, 0xc62828, 0x2e7d32, 0xf4f0e6][i], [0, b.y + 0.01 + i * 0.022, b.zc]); },                  // tea towels
    (add, b) => { for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(0.025, 0.025, b.w * 0.75, 10); g.rotateZ(PI / 2); add(g, [0xc8ccd0, 0xe8f0f4, 0xb8a888][i], [0, b.y + 0.026, b.zc - 0.1 + i * 0.09]); } },   // foil, cling film, baking paper
    (add, b) => { add(new THREE.BoxGeometry(b.w * 0.85, 0.012, b.d * 0.7), 0xd8d0c0, [0, b.y + 0.006, b.zc]); for (let i = 0; i < 12; i++) add(new THREE.BoxGeometry(0.012, 0.006, 0.19), 0xc8ccd0, [-b.w * 0.36 + i * b.w * 0.065, b.y + 0.016, b.zc]); },   // utensils
    (add, b) => { add(new THREE.BoxGeometry(b.w * 0.8, 0.04, b.d * 0.75), 0xe8e0d0, [0, b.y + 0.02, b.zc]); for (let c = 0; c < 4; c++) { add(new THREE.BoxGeometry(0.006, 0.04, b.d * 0.75), 0xd8d0c0, [-b.w * 0.3 + c * b.w * 0.2, b.y + 0.02, b.zc]); for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.014, 0.006, 0.18), 0xc8ccd0, [-b.w * 0.4 + c * b.w * 0.2 + 0.02 + (i % 3) * 0.02, b.y + 0.044 + Math.floor(i / 3) * 0.006, b.zc]); } },   // the cutlery tray
  ];
  await step();
  const front = (axis, f, dir, a0, a1, y0, y1, { drawers = 0, depth = 0.5, name = 'a cupboard', full = [] } = {}) => { const w = a1 - a0, n = Math.max(1, Math.round(w / 0.5)), dw = w / n, o = axis === 'x' ? [0, dir] : [dir, 0];
    out.doors = out.doors || [];
    for (let i = 0; i < n; i++) { const a = a0 + dw * (i + 0.5);
      if (drawers) { for (let j = 0; j < drawers; j++) { const hh = (y1 - y0) / drawers, y = y0 + hh * (j + 0.5), at = axis === 'x' ? [a, y, f + dir * 0.02] : [f + dir * 0.02, y, a];
          out.doors.push(new SlideDrawer(C.scene, { name: 'a drawer', at, out: o, w: dw, h: hh, d: Math.min(depth, 0.5), col: CREAMU, look: j ? 'cottage' : 'cottage-arch', contents: has(full[j] || 'none') ? null : DRAWER_FILL[Math.min(3, j)] })); if (has(full[j] || 'none')) inDrawer(out.doors[out.doors.length - 1], full[j]); } continue; }
      const left = i % 2 === 0, edge = left ? a - dw / 2 + 0.002 : a + dw / 2 - 0.002, along = axis === 'x' ? [left ? 1 : -1, 0] : [0, left ? 1 : -1];
      out.doors.push(cabDoor(C.scene, { name, hinge: axis === 'x' ? [edge, y0 + 0.004, f + dir * 0.012] : [f + dir * 0.012, y0 + 0.004, edge], along, out: o, w: dw - 0.006, h: y1 - y0 - 0.008, col: CREAMU, look: 'cottage' })); } };
  await step();
  // a slab in a run's own terms: a along the run, d out from the wall (0 = the wall)
  const slab = (axis, f, dir, a0, a1, d0, d1, h, y, col = 0xf2ead4) => { const za = f + dir * d0, zb = f + dir * d1; axis === 'x' ? R(a0, Math.min(za, zb), a1, Math.max(za, zb), h, y, col) : R(Math.min(za, zb), a0, Math.max(za, zb), a1, h, y, col); };
  let fillN = 0;
  // (a door that opens, wearing its remade self: x, the middle of it from its hinge)
  const remade = (d, id, x) => { if (!has(id)) return; for (const c of [...d.group.children]) { d.group.remove(c); c.geometry.dispose(); } wearThing(d.group, id, [x, 0, 0], { ry: d.fz < 0 ? PI : 0 }); };
  // a base run: a hollow carcass (back, floor, ends, a shelf), plinth, the fronts, the black worktop (0.92)
  const LOWS = ['tk-pans', 'tk-roasters', 'tk-mixing', 'tk-casserole', 'tk-frypans'], UPS = ['tk-cereal', 'tk-baking', 'tk-packets', 'tk-tins', 'tk-sauces'], WALL = ['tk-mugs', 'tk-plates', 'tk-glasses', 'tk-teaset', 'tk-bowls'], TOPS = ['tk-brews', 'tk-sauces', 'tk-canisters', 'tk-packets', 'tk-tins', 'tk-baking'];
  // (what: what's on its bottom, what's on its shelf (tewkes_larder.js); full: what's in its drawers, from the bottom one up; hole: a sink's let into its worktop)
  const run = (axis, f, dir, a0, a1, { dep = 0.6, drawers = null, skipTop = false, what = [LOWS, UPS], full = [], hole = null } = {}) => { const m = (a0 + a1) / 2, len = a1 - a0;
    k.blockers.push(axis === 'x' ? { x0: a0, x1: a1, z0: Math.min(f, f + dir * dep), z1: Math.max(f, f + dir * dep), y1: 0.88, hard: true } : { x0: Math.min(f, f + dir * dep), x1: Math.max(f, f + dir * dep), z0: a0, z1: a1, y1: 0.88, hard: true });      // (solid: never 'soft', with the wall cupboards over it)
    slab(axis, f, dir, a0, a1, 0, 0.018, 0.76, 0.5); slab(axis, f, dir, a0, a1, 0, dep - 0.02, 0.018, 0.129); for (const [q0, q1] of hole ? [[a0, hole.x - hole.rx - 0.01], [hole.x + hole.rx + 0.01, a1]] : [[a0, a1]]) slab(axis, f, dir, q0, q1, 0, dep - 0.02, 0.018, 0.861);
    for (const e of [a0, a1 - 0.018]) slab(axis, f, dir, e, e + 0.018, 0, dep - 0.02, 0.76, 0.5, CREAMU);
    slab(axis, f, dir, a0, a1, 0, 0.12, 0.12, 0.06, 0xd8d0b6); axis === 'x' ? k.box(len, 0.1, 0.02, m, 0.05, f + dir * (dep - 0.05), 0xd8d0b6) : k.box(0.02, 0.1, len, f + dir * (dep - 0.05), 0.05, m, 0xd8d0b6);
    if (drawers) front(axis, f + dir * dep, dir, drawers[0], drawers[1], 0.12, 0.88, { drawers: 4, depth: dep - 0.08, full });
    const segs = drawers ? [[a0, drawers[0]], [drawers[1], a1]] : [[a0, a1]];
    for (const [s0, s1] of segs) if (s1 - s0 > 0.1) { front(axis, f + dir * dep, dir, s0, s1, 0.12, 0.88);
      fill(k, axis, s0 + 0.02, s1 - 0.02, 0.138, f + dir * 0.03, f + dir * (dep - 0.02), what[0], 'pans'); if (hole) continue;      // (under the sink: no shelf, the pipes are there)
      slab(axis, f, dir, s0 + 0.02, s1 - 0.02, 0.02, dep - 0.06, 0.016, 0.5); fill(k, axis, s0 + 0.02, s1 - 0.02, 0.508, f + dir * 0.03, f + dir * (dep - 0.06), what[1], ++fillN % 2 ? 'crockery' : 'food', { front: 0.03 }); }
    if (hole) worktopHole(k, GRAN, len + 0.02, 0.04, dep + 0.03, m, 0.9, f + dir * (dep + 0.03) / 2, 0.6, hole.x, hole.z, hole.rx, hole.rz, hole.base); else if (!skipTop) axis === 'x' ? tb(GRAN, len + 0.02, 0.04, dep + 0.03, m, 0.9, f + dir * (dep + 0.03) / 2, 0.6, { collide: true, nose: true }) : tb(GRAN, dep + 0.03, 0.04, len + 0.02, f + dir * (dep + 0.03) / 2, 0.9, m, 0.6, { collide: true, nose: true }); };
  await step();
  const wallUnit = (axis, f, dir, a0, a1, y0 = 1.45, y1 = 2.2, dep = 0.32, what = [WALL, TOPS]) => { const ym = (y0 + y1) / 2;
    { const fa = Math.min(f, f + dir * (dep + 0.03)), fb = Math.max(f, f + dir * (dep + 0.03)); C.late.push(axis === 'x' ? { x0: a0, x1: a1, z0: fa, z1: fb, y0: y0 - 0.06, y1, hard: true, hung: true } : { x0: fa, x1: fb, z0: a0, z1: a1, y0: y0 - 0.06, y1, hard: true, hung: true }); }      // (your head stops at the cupboard doors: it's over the worktop, so nobody's feet notice)
    slab(axis, f, dir, a0, a1, 0, 0.015, y1 - y0, ym); for (const e of [a0, a1 - 0.018]) slab(axis, f, dir, e, e + 0.018, 0, dep, y1 - y0, ym, CREAMU); slab(axis, f, dir, a0 + 0.02, a1 - 0.02, 0.015, dep - 0.03, 0.016, ym);
    fill(k, axis, a0 + 0.02, a1 - 0.02, y0 + 0.001, f + dir * 0.015, f + dir * (dep - 0.012), what[0], 'crockery', { front: 0.015 }); fill(k, axis, a0 + 0.02, a1 - 0.02, ym + 0.0085, f + dir * 0.015, f + dir * (dep - 0.03), what[1], ++fillN % 2 ? 'food' : 'tins', { front: 0.012 });
    front(axis, f + dir * dep, dir, a0, a1, y0, y1); axis === 'x' ? k.box(a1 - a0 + 0.04, 0.05, dep + 0.04, (a0 + a1) / 2, y1 + 0.025, f + dir * dep / 2, CREAMU) : k.box(dep + 0.04, 0.05, a1 - a0 + 0.04, f + dir * dep / 2, y1 + 0.025, (a0 + a1) / 2, CREAMU);
    axis === 'x' ? k.box(a1 - a0, 0.02, dep, (a0 + a1) / 2, y0 - 0.01, f + dir * dep / 2, 0xfff4d8) : k.box(dep, 0.02, a1 - a0, f + dir * dep / 2, y0 - 0.01, (a0 + a1) / 2, 0xfff4d8);
    const at = (y, o) => axis === 'x' ? [(a0 + a1) / 2, y, f + dir * (dep + o)] : [f + dir * (dep + o), y, (a0 + a1) / 2], A = axis === 'x' ? [1, 0, 0] : [0, 0, 1], N = axis === 'x' ? [0, 0, dir] : [dir, 0, 0];
    lay(k, PELMET, a1 - a0 + 0.04, 0, 0, at(y0 + 0.005, 0.0075), A, [0, 1, 0], N, CREAMU); lay(k, CORNICE, a1 - a0 + 0.06, 0, 0, at(y1 + 0.0475, 0.015), A, [0, 1, 0], N, 0xe6dec4); };              // the pelmet, the cornice
  await step();
  // the west run in the recess: the black oven tower, the tall fridge-freezer housing, a drawer stack and a cupboard
  const fR = XF - 0.04;
  { const z0 = iL(ZS, IT, -1), TW = 0.6, zT = z0 - 0.62, tallN = zT - TW;                // (from the living-room end: the fridge, then the oven tower)
    // the tall cream housing: a cupboard at the bottom, the built-in black oven, the black microwave over it, a cupboard on top
    // the tall cream housing, hollow: a cupboard at the bottom, the oven (its door opens: the turkey's in), the microwave (a pudding on the
    // turntable), a cupboard on top. The oven's door drops down, the microwave's is hinged on the left
    { const z0t = zT - TW, z1t = zT, DK = 0x1a1a1c;
      R(kW, z0t, fR, z0t + 0.018, 2.22, 1.11, CREAMU); R(kW, z1t - 0.018, fR, z1t, 2.22, 1.11, CREAMU); R(kW, z0t, kW + 0.018, z1t, 2.22, 1.11, CREAMU);
      for (const [y, h] of [[0.11, 0.02], [0.81, 0.04], [1.40, 0.1], [1.885, 0.03], [2.21, 0.02]]) y === 1.40 ? R(kW + 0.004, z0t + 0.003, fR, z1t - 0.003, h, y, 0x101012) : R(kW, z0t, fR, z1t, h, y, CREAMU);      // (the black one between the ovens stops just inside the housing's sides, or it showed through them)
      k.blockers.push({ x0: kW, x1: fR + 0.04, z0: z0t, z1: z1t, y1: 2.22, hard: true }); k.colliders.push({ min: new THREE.Vector3(kW, 0, z0t), max: new THREE.Vector3(fR, 2.22, z1t) });
      k.box(0.62, 0.05, TW + 0.04, (kW + fR) / 2 + 0.01, 2.245, zT - TW / 2, 0xe6dec4);
      // inside the oven: black enamel, two racks, the roasting tin and the turkey; inside the microwave: the glass turntable, a pudding
      instead(k, 'ft-oven-in', [fR, 0, zT - TW / 2, PI / 2], () => { R(kW + 0.018, z0t + 0.018, kW + 0.03, z1t - 0.018, 0.52, 1.09, DK); for (const z of [z0t + 0.018, z1t - 0.03]) R(kW + 0.03, z, fR - 0.03, z + 0.012, 0.52, 1.09, DK); R(kW + 0.03, z0t + 0.03, fR - 0.03, z1t - 0.03, 0.01, 0.835, DK); R(kW + 0.03, z0t + 0.03, fR - 0.03, z1t - 0.03, 0.01, 1.345, DK);
        for (const z of [z0t + 0.018, z1t - 0.03]) R(kW + 0.03, z, fR - 0.03, z + 0.012, 0.4, 1.66, 0xb8bcc0); R(kW + 0.018, z0t + 0.018, kW + 0.03, z1t - 0.018, 0.4, 1.66, 0xb8bcc0); R(kW + 0.03, z0t + 0.03, fR - 0.03, z1t - 0.03, 0.01, 1.455, 0xc8ccd0); });
      const ox = (kW + fR) / 2, oz2 = zT - TW / 2; instead(k, ['tk-ovenrack', 'tk-ovenrack'], [0.95, 1.16].map(y => [ox - 0.005, y - 0.004, oz2, PI / 2, { k: [1, 1, 0.98] }]), () => { for (const y of [0.95, 1.16]) { R(kW + 0.04, z0t + 0.04, fR - 0.05, z1t - 0.04, 0.006, y, 0x8a8e92); for (let i = 0; i < 9; i++) R(kW + 0.04, z0t + 0.06 + i * 0.055, fR - 0.05, z0t + 0.066 + i * 0.055, 0.008, y + 0.004, 0xa8acb0); } });
      { const tx = (kW + fR) / 2 + 0.02, tz = zT - TW / 2; instead(k, 'tk-ovenin', [tx, 0.956, tz, PI / 2], () => { k.box(0.36, 0.06, 0.28, tx, 0.985, tz, 0x6a6e72); k.box(0.32, 0.004, 0.24, tx, 1.016, tz, 0x3a2a1a);
        const g = new THREE.SphereGeometry(0.11, 14, 10); g.scale(1.2, 0.8, 1); k.parts.push(part(g, 0xb8702a, [tx, 1.075, tz])); for (const s2 of [-1, 1]) { const d = new THREE.CylinderGeometry(0.025, 0.04, 0.12, 8); d.rotateZ(PI / 2 - 0.4); d.rotateY(s2 * 0.5); k.parts.push(part(d, 0xa8642a, [tx + 0.12, 1.06, tz + s2 * 0.05])); k.parts.push(part(sph(0.015, 6, 4), 0xf4f0e6, [tx + 0.18, 1.085, tz + s2 * 0.08])); }
        for (let i = 0; i < 6; i++) k.parts.push(part(sph(0.03, 8, 6), 0xd8a050, [tx - 0.13 + (i % 3) * 0.13, 1.03, tz + (i < 3 ? -0.1 : 0.1)])); }); }      // (roast potatoes round it)
      k.lamp(kW + 0.06, 1.3, zT - TW / 2, 0xff9a4a, 0.03, false); k.light(fR - 0.1, 1.1, zT - TW / 2, 0xffa860, 0.4, 0.9);
      instead(k, 'tk-micropud', [ox, 1.461, oz2 - 0.06, PI / 2], () => { k.cyl(0.13, 0.13, 0.008, (kW + fR) / 2, 1.465, zT - TW / 2 - 0.06, 0xd8e8ee, 20); k.cyl(0.07, 0.05, 0.05, (kW + fR) / 2, 1.495, zT - TW / 2 - 0.06, 0xf4f0e6, 14); k.parts.push(part(sph(0.055, 10, 8), 0x3a1a0a, [(kW + fR) / 2, 1.53, zT - TW / 2 - 0.06], [0, 0, 0], [1, 0.8, 1])); });
      fill(k, 'z', z0t + 0.02, z1t - 0.02, 0.121, kW + 0.03, fR - 0.05, ['tk-roasters'], 'pans'); fill(k, 'z', z0t + 0.02, z1t - 0.02, 1.9, kW + 0.03, fR - 0.03, ['tk-canisters'], 'tins'); }
    const FX = fR + 0.005, oz = zT - TW / 2; front('z', fR, 1, zT - TW + 0.01, zT - 0.01, 0.1, 0.8); await step(); front('z', fR, 1, zT - TW + 0.01, zT - 0.01, 1.9, 2.2); await step();
    { const z0t = zT - TW, ow = 0.58, oh = 0.53, oven = cabDoor(C.scene, { name: 'the oven', hinge: [fR + 0.017, 0.83, z0t + 0.01], along: [0, 1], out: [1, 0], w: ow, h: oh, t: 0.03, drop: 1.54, handleAt: [ow / 2, oh - 0.05, 0.05],
        build: (add, fz) => { add(new THREE.BoxGeometry(ow, oh, 0.03), 0x0c0c0e, [ow / 2, oh / 2, 0]); add(new THREE.BoxGeometry(0.46, 0.32, 0.006), 0x1a1c20, [ow / 2, oh / 2 - 0.04, fz * 0.017]); add(new THREE.BoxGeometry(0.42, 0.28, 0.004), 0x26282e, [ow / 2, oh / 2 - 0.04, fz * 0.02]);
          add(new THREE.BoxGeometry(0.44, 0.025, 0.04), CHROME, [ow / 2, oh - 0.05, fz * 0.045]); add(new THREE.BoxGeometry(0.5, 0.45, 0.004), 0x34373c, [ow / 2, oh / 2, -fz * 0.0165]); add(new THREE.BoxGeometry(0.4, 0.3, 0.004), 0x121418, [ow / 2, oh / 2 - 0.01, -fz * 0.0185]); for (const y of [0.03, oh - 0.03]) add(new THREE.BoxGeometry(0.52, 0.008, 0.008), 0x8a8e92, [ow / 2, y, -fz * 0.017]); for (const dx of [-0.2, 0.2]) add(new THREE.BoxGeometry(0.02, 0.02, 0.03), CHROME, [ow / 2 + dx, oh - 0.05, fz * 0.03]); } });
      remade(oven, 'ft-oven-door', ow / 2); leanGlass(oven.group); out.doors.push(oven); { const m = k.label('TURKEY. 7KG. IN SINCE 6AM. DO NOT TOUCH.', 0.3, 0.08, [0, 0, 0], [0, 0, 0], { bg: '#fffbe8', fg: '#b71c1c', border: null, size: 48 }); oven.group.add(m); m.position.set(ow / 2, 0.1, oven.fz * 0.022); m.rotation.y = oven.fz > 0 ? 0 : PI; } await step();
      const mw = 0.43, mh = 0.4, micro = cabDoor(C.scene, { name: 'the microwave', hinge: [fR + 0.017, 1.46, z0t + 0.01], along: [0, 1], out: [1, 0], w: mw, h: mh, t: 0.03, open: 1.5, handleAt: [mw - 0.03, mh / 2, 0.04],
        build: (add, fz) => { add(new THREE.BoxGeometry(mw, mh, 0.03), 0x0c0c0e, [mw / 2, mh / 2, 0]); add(new THREE.BoxGeometry(0.33, 0.27, 0.004), 0x1e2024, [mw / 2 - 0.03, mh / 2, fz * 0.017]); add(new THREE.BoxGeometry(0.02, 0.3, 0.025), 0x2a2a2c, [mw - 0.03, mh / 2, fz * 0.025]); } });
      remade(micro, 'ft-micro-door', mw / 2); out.doors.push(micro); }
    // (the controls on the front of them: the dials and the clock between the two doors, the microwave's buttons beside its own)
    const FACE = has('ft-oven-face'); instead(k, 'ft-oven-face', [fR, 1.361, oz, PI / 2], () => { k.box(0.03, 0.42, 0.14, FX + 0.01, 1.66, oz + 0.22, 0x0c0c0e); k.box(0.004, 0.36, 0.12, FX + 0.027, 1.66, oz + 0.2, 0x141416); k.box(0.006, 0.07, 0.56, FX + 0.027, 1.39, oz, 0x101012);
      for (let i = 0; i < 4; i++) k.cyl(0.012, 0.012, 0.02, FX + 0.035, 1.39, oz + (i < 2 ? -0.22 + i * 0.05 : 0.12 + (i - 2) * 0.05), 0x3a3a3a, 8); for (let i = 0; i < 6; i++) k.box(0.006, 0.02, 0.03, FX + 0.03, 1.7 - Math.floor(i / 2) * 0.04, oz + 0.18 + (i % 2) * 0.04, 0x3a3a3a); });
    await step(); k.label('16:42', 0.07, 0.03, FACE ? [fR + 0.0322, 1.407, oz] : [FX + 0.032, 1.39, oz], [0, PI / 2, 0], { bg: '#050505', fg: '#ff2a1a', border: null, size: 60, glow: true }); await step();
    k.label('0:30', 0.06, 0.025, FACE ? [fR + 0.0322, 1.7913, oz + 0.219] : [FX + 0.034, 1.78, oz + 0.2], [0, PI / 2, 0], { bg: '#050505', fg: '#ff2a1a', border: null, size: 60, glow: true });
    // the INTEGRATED FRIDGE, LEFT of the oven (as you face them): a tall cream tongue-and-groove door with an arched top rail and two
    // birdcage knobs that really opens (tap it, or grab the knob in VR), and a lit fridge inside full of Christmas
    const fz1 = z0, fz0 = z0 - 0.62, fzc = (fz0 + fz1) / 2, FB = 0.08, FT = 2.18, inX0 = kW + 0.04, inX1 = fR - 0.02;
    for (const [x0b, x1b, z0b, z1b, y0b, y1b] of [[kW, kW + 0.04, fz0, fz1, 0, 2.22], [kW, fR, fz0, fz0 + 0.03, 0, 2.22], [kW, fR, fz1 - 0.03, fz1, 0, 2.22], [kW, fR, fz0, fz1, 0, FB], [kW, fR, fz0, fz1, FT, 2.22]]) R(x0b, z0b, x1b, z1b, y1b - y0b, (y0b + y1b) / 2, CREAMU, { collide: true });
    const FIN = has('ft-fridge-in'), inside = (f) => FIN ? instead(k, 'ft-fridge-in', null, f) : f(); if (FIN) stand(k, 'ft-fridge-in', fR, 0, fzc, PI / 2);      // (the remade one: liner, shelves, the salad drawer's front, the light's housing)
    { const LH = FT - FB - 0.02, LY = (FT + FB) / 2, LC = 0xf6f8fa; inside(() => { R(inX0, fz0 + 0.03, inX0 + 0.006, fz1 - 0.03, LH, LY, LC); R(inX0, fz0 + 0.03, inX1, fz0 + 0.036, LH, LY, LC); R(inX0, fz1 - 0.036, inX1, fz1 - 0.03, LH, LY, LC); R(inX0, fz0 + 0.03, inX1, fz1 - 0.03, 0.006, FB + 0.003, LC); R(inX0, fz0 + 0.03, inX1, fz1 - 0.03, 0.006, FT - 0.003, LC); }); }   // the white liner (hollow: you see what's in it)
    k.box(0.62, 0.05, 0.66, (kW + fR) / 2 + 0.01, 2.245, fzc, 0xe6dec4);
    k.blockers.push({ x0: kW, x1: fR + 0.04, z0: fz0, z1: fz1, y1: 2.22, hard: true });      // (out to the fridge door's face)
    const SH = [0.45, 0.85, 1.25, 1.65]; for (const y of SH) { inside(() => R(inX0, fz0 + 0.04, inX1 - 0.02, fz1 - 0.04, 0.008, y, 0xd8e8f0)); k.colliders.push({ min: new THREE.Vector3(inX0, y - 0.006, fz0 + 0.04), max: new THREE.Vector3(inX1 - 0.02, y + 0.006, fz1 - 0.04) }); }
    { const dy = FB + 0.01; inside(() => { if (has('tk-salad')) { R(inX1 - 0.04, fz0 + 0.04, inX1 - 0.03, fz1 - 0.04, 0.055, dy + 0.245, 0xf4f8fa); R(inX1 - 0.04, fz0 + 0.04, inX1 - 0.03, fz1 - 0.04, 0.05, dy + 0.025, 0xf4f8fa); } else R(inX1 - 0.04, fz0 + 0.04, inX1 - 0.025, fz1 - 0.04, 0.28, dy + 0.14, 0xdfeaf0); k.box(0.08, 0.025, 0.012, inX1 - 0.02, dy + 0.25, fzc, 0xc8d4dc); });      // the salad drawer's front, full of veg
      instead(k, 'tk-salad', [inX0 + 0.35, dy, fzc, PI / 2], () => {
      for (let i = 0; i < 5; i++) { const g = new THREE.CylinderGeometry(0.004, 0.017, 0.17, 7); g.rotateZ(PI / 2); g.rotateY(0.3 * i); k.parts.push(part(g, 0xe8761a, [inX0 + 0.15 + (i % 2) * 0.03, dy + 0.03 + i * 0.012, fz0 + 0.14 + i * 0.03])); }
      for (let i = 0; i < 14; i++) k.parts.push(part(new THREE.SphereGeometry(0.019, 7, 5), [0x4a7a2a, 0x5a8a32, 0x3e6a24][i % 3], [inX0 + 0.1 + (i % 5) * 0.05, dy + 0.025 + Math.floor(i / 5) * 0.03, fzc + 0.1 + (i % 3) * 0.035]));
      k.parts.push(part(new THREE.SphereGeometry(0.075, 10, 8), 0x8ac04a, [inX0 + 0.32, dy + 0.07, fzc - 0.02])); k.parts.push(part(new THREE.SphereGeometry(0.05, 8, 6), 0xc8a060, [inX0 + 0.12, dy + 0.05, fzc - 0.06])); }); }                                                                                            // the salad drawer
    k.lamp(inX1 - 0.25, FT - (FIN ? 0.02 : 0.06), fzc, 0xf0f8ff, 0.03, false); k.light(fR + 0.3, 1.2, fzc, 0xe8f4ff, 0.5, 1.4);
    // what's in it: milk, the Baileys chilling, the trifle, the cheese board, a stack of yoghurts, the ham under foil, the sprouts (prepped since Tuesday)
    const SHT = 0.004; await instead(k, ['tk-fr-milk', 'tk-fr-trifle', 'tk-fr-cheese', 'tk-fr-ham'], [[inX0 + 0.13, SH[2] + SHT, fzc, PI / 2], [inX0 + 0.16, SH[1] + SHT, fzc + 0.03, PI / 2], [inX0 + 0.14, SH[0] + SHT, fzc, PI / 2], [inX0 + 0.17, SH[3] + SHT, fzc, PI / 2]], async () => {
    k.cyl(0.05, 0.05, 0.22, inX0 + 0.12, SH[2] + 0.11, fz0 + 0.12, 0xf8f8f8, 10); k.cyl(0.02, 0.02, 0.04, inX0 + 0.12, SH[2] + 0.24, fz0 + 0.12, 0x2a6ab8, 8);
    k.cyl(0.11, 0.09, 0.14, inX0 + 0.25, SH[1] + 0.07, fzc + 0.08, 0xe8e8f0, 16); k.cyl(0.1, 0.1, 0.02, inX0 + 0.25, SH[1] + 0.13, fzc + 0.08, 0xf8f4ec, 16); k.cyl(0.1, 0.1, 0.04, inX0 + 0.25, SH[1] + 0.06, fzc + 0.08, 0xc62828, 16);
    k.box(0.28, 0.02, 0.22, inX0 + 0.2, SH[0] + 0.01, fzc - 0.1, 0xa87a4a); for (let i = 0; i < 4; i++) { k.box(0.07, 0.05, 0.06, inX0 + 0.12 + i * 0.06, SH[0] + 0.045, fzc - 0.1, [0xf4d060, 0xf8f4e0, 0xe8a040, 0xd8c070][i]); await step(); }
    k.parts.push(part(new THREE.SphereGeometry(0.1, 12, 8, 0, PI * 2, 0, PI / 2), 0xd8dce0, [inX0 + 0.25, SH[3], fzc]));
    k.box(0.07, 0.2, 0.07, inX0 + 0.3, SH[2] + 0.1, fzc - 0.1, 0xf08a1a); k.box(0.072, 0.03, 0.072, inX0 + 0.3, SH[2] + 0.215, fzc - 0.1, 0xf4f4f0); k.box(0.002, 0.08, 0.05, inX0 + 0.336, SH[2] + 0.1, fzc - 0.1, 0xfff4dc);      // orange juice
    k.cyl(0.05, 0.045, 0.06, inX0 + 0.14, SH[1] + 0.03, fz1 - 0.14, 0xf4e060, 14); k.cyl(0.051, 0.051, 0.01, inX0 + 0.14, SH[1] + 0.065, fz1 - 0.14, 0xe8c040, 14);      // the butter
    k.box(0.1, 0.06, 0.2, inX0 + 0.17, SH[2] + 0.03, fzc + 0.12, 0xc8b89a); for (let i = 0; i < 6; i++) k.parts.push(part(sph(0.021, 8, 6), 0xf4e8d8, [inX0 + 0.145 + (i % 2) * 0.05, SH[2] + 0.07, fzc + 0.05 + Math.floor(i / 2) * 0.065], [0, 0, 0], [1, 1.25, 1]));      // half a dozen eggs
    for (let i = 0; i < 6; i++) k.cyl(0.03, 0.028, 0.06, inX0 + 0.1 + (i % 3) * 0.065, SH[0] + 0.03 + Math.floor(i / 3) * 0.06, fz1 - 0.12, [0xf4f0e8, 0xf0c8d8, 0xf4f0e8][i % 3], 10); });
    const fridgeSpawns = [['prosecco', SH[2], fzc + 0.12], ['baileys', SH[1], fz0 + 0.12], ['pudding', SH[3], fz0 + 0.12], ['beer', SH[0], fzc + 0.15], ['pigblanket', SH[3], fz1 - 0.14]].map(([id, y, z]) => ({ id, pos: new THREE.Vector3(inX1 - 0.12, y + 0.08, z) }));
    // the door
    const frontShade = [], door = new SwingDoor(C.scene, { name: 'the fridge', hinge: [fR + 0.012, FB - 0.02, fz1 - 0.004], w: 0.6, h: FT - FB + 0.06, t: 0.022, closed: PI / 2, open: PI / 2 - 1.4, handle: [0.54, 1.1, 0.06],      // (as far as its knobs touching the wall: any further and it went through it, with the height chart showing in the door)
     
      build: (add) => { const w = 0.6, h = FT - FB + 0.06, J = 1.113;      // (two fronts on the one door, as they are: the fridge's over the freezer's, a knob each side of the join)
        for (const [y0, y1] of [[0, J], [J + 0.004, h]]) { const f = cottageFront(w - 0.004, y1 - y0, 0.022, { n: 7, ins: 0.06 }); frontShade.push(f.shade); of('paint', () => add(f.geo, CREAMU, [w / 2, (y0 + y1) / 2, 0])); }
        if (has('ft-fridge-door')) return;
        add(new THREE.BoxGeometry(w - 0.04, h - 0.06, 0.04), 0xe8eef2, [w / 2, h / 2, -0.03]); for (const y of [0.5, 0.95, 1.4]) add(new THREE.BoxGeometry(w - 0.12, 0.06, 0.08), 0xf4f8fa, [w / 2, y, -0.08]); } });   // the inside of the door: the shelves
    { let n = 0; for (const q of frontShade) { shadeIn(door.group.children[0], q, n); n += q.length; } } hangKnobs(door.group, 0x1a1a1a, [1.198, 1.028].map(y => [[0.568, y, 0.011]]));
    const notes = [[0.42, 1.55, 0.18, 0.11, "SOPHIE: BOXING DAY BRUNCH WITH THE GIRLS. SAVE NAN A CROISSANT.", '#fff8b0', '#222'], [0.18, 1.5, 0.17, 0.12, "TOMMY: NO SAYING 'SYNERGY' AT THE TABLE", '#d8f0ff', '#1a3a6a'], [0.42, 1.0, 0.18, 0.11, "PAUL: THE ANSWER IS NOT 'IT DEPENDS'", '#ffe0e0', '#8a1a1a'], [0.18, 1.05, 0.17, 0.1, '"I LITERALLY SAID THAT" — CHARLI, EVERY YEAR', '#f0e0ff', '#5a1a8a'], [0.3, 0.62, 0.24, 0.18, "JIMMY'S KIDS AT SCHOOL MADE HIM A CARD: 'BEST SIR EVER'. HE PRETENDS HE'S NOT CHUFFED.", '#fffef6', '#222']];
    if (has('ft-fridge-door')) { wearThing(door.group, 'ft-fridge-door', [0.3, 0, 0]); const bins = door.group.children[door.group.children.length - 1]; if (bins.material.transparent) Object.defineProperty(bins, 'visible', { get: () => Math.abs(door.angle - door.closed) > 0.004, set: () => {} }); }      // (the clear bins aren't drawn while it's shut)
    for (const [id, y] of [['tk-fr-door', 1.43], ['tk-fr-doorb', 0.98]]) if (has(id)) wearThing(door.group, id, [0.3, y, -0.081], { ry: PI });      // (its shelves: jars and bottles)
    door.group.updateMatrixWorld(true); await step();
    const stuck = []; for (const [lx, ly, w, h, text, bg, fg] of notes) { const m = k.label(text, w, h, [0, 0, 0], [0, 0, 0], { bg, fg, border: null, size: 44 }); await step(); door.group.add(m); m.position.set(lx, ly, 0.016); m.rotation.set(0, 0, (rnd() - 0.5) * 0.12); delete m.userData.sign; stuck.push(m); } oneSheet(door.group, stuck);
    (out.doors = out.doors || []).push(door); out.fixedSpawns = fridgeSpawns;
    out.fridge = { x: fR + 0.35, z: fzc }; out.fridgeBox = { x0: kW, x1: fR + 0.05, z0: fz0, z1: fz1, y0: FB - 0.05, y1: FT + 0.05 };
    run('z', kW, 1, ZDU + IT / 2 + 0.02, tallN, { dep: fR - kW, drawers: [tallN - 0.5, tallN], what: [['tk-frypans', 'tk-casserole'], ['tk-bowls', 'tk-mugs']], full: ['tk-teatowels', 'tk-rolls', 'tk-utensils', 'tk-cutlery'] }); await step();
    wallUnit('z', kW, 1, ZDU + IT / 2 + 0.02, tallN, 1.45, 2.2, 0.32, [['tk-plates', 'tk-mugs'], ['tk-brews', 'tk-sauces']]); await step();
    // (the units' ends, seen from the way through to the dining room: a framed cream panel on each, and the plinth turned round the corner)
    { const e = ZDU + IT / 2 + 0.02, end = (x1, y0, y1, w = 0.07) => { const x0 = kW, a = e - 0.0095, b = e - 0.004, ym = (y0 + y1) / 2; R(x0, b, x1, e, y1 - y0, ym, CREAMU); for (const y of [y0 + w / 2, y1 - w / 2]) R(x0, a, x1, b, w, y, CREAMU); for (const x of [x0, x1 - w]) R(x, a, x + w, b, y1 - y0 - w * 2, ym, CREAMU); };
      end(fR, 0.1, 0.88); end(kW + 0.32, 1.45, 2.2, 0.05); R(kW, e + 0.03, fR - 0.05, e + 0.05, 0.1, 0.05, 0xd8d0b6); }
    k.spawns.push(new THREE.Vector3(kW + 0.3, 0.98, ZDU + 0.35)); }
  await step();
  // the sink run under the window (between the dining doorway and the back door): the oval beige composite sink, a swan-neck tap, a plant on the sill
  const sx0 = -3.62, sx1 = D.back.a0 - 0.09;
  const SINK = has('tk-sink'), sinkX = (WIN.sink.a0 + WIN.sink.a1) / 2;
  run('x', kN, 1, sx0, sx1, { dep: 0.6, what: [['tk-undersink'], []], hole: SINK ? { x: sinkX, z: kN + 0.3, rx: 0.226, rz: 0.156, base: 0.775 } : null });
  { const cx = sinkX, cz = kN + 0.3, g = new THREE.CylinderGeometry(0.24, 0.24, 0.02, 24); out.sinkTap = { cx, cz, rx: 0.2, rz: 0.14, bowlY: SINK ? 0.775 : 0.93, top: 0.92, tap: [cx, 1.22, kN + 0.13], spout: [cx, 1.21, kN + 0.31] }; instead(k, 'tk-sink', [cx, 0.92, cz, 0], () => { g.scale(1, 1, 0.7); k.parts.push(part(g, 0xc8b89a, [cx, 0.925, cz]));
    { const b = new THREE.CylinderGeometry(0.2, 0.18, 0.012, 24); b.scale(1, 1, 0.68); k.parts.push(part(b, 0x9a8a70, [cx, 0.932, cz])); }
    k.cyl(0.018, 0.022, 0.3, cx, 1.07, kN + 0.13, CHROME, 8); { const g2 = new THREE.TorusGeometry(0.09, 0.012, 6, 12, PI); g2.rotateY(PI / 2); k.parts.push(part(g2, CHROME, [cx, 1.22, kN + 0.22])); } });
    if (!stand(k, 'fairy', cx + 0.1, 0.92, kN + 0.07, 0.25)) { const g = new THREE.CylinderGeometry(0.03, 0.034, 0.16, 12); g.scale(1, 1, 0.6); k.parts.push(part(g, 0x2aa83a, [cx + 0.1, 1.0, kN + 0.07])); k.cyl(0.012, 0.018, 0.03, cx + 0.1, 1.095, kN + 0.07, 0xf4f4f0, 8); k.cyl(0.005, 0.008, 0.015, cx + 0.1, 1.118, kN + 0.07, 0xf4f4f0, 6); k.box(0.04, 0.06, 0.002, cx + 0.1, 1.0, kN + 0.09, 0xfff8e0); }      // the washing-up liquid
    if (!SINK) { k.box(0.11, 0.02, 0.07, cx - 0.12, 0.93, kN + 0.07, 0xf4d040); k.box(0.11, 0.008, 0.07, cx - 0.12, 0.944, kN + 0.07, 0x2a8a3a); }      // the sponge (scourer side up)
    instead(k, 'tk-violet', [cx + 0.2, WIN.sink.y0, kN + 0.025, 0.3], () => { k.cyl(0.045, 0.04, 0.09, cx + 0.2, WIN.sink.y0 + 0.045, kN + 0.02, 0x5a8ab8, 10); for (let i = 0; i < 9; i++) k.parts.push(part(sph(0.025, 6, 4), 0x3a7a2a, [cx + 0.2 + Math.cos(i) * 0.03, WIN.sink.y0 + 0.12 + (i % 3) * 0.025, kN + 0.02 + Math.sin(i) * 0.03])); });   // the plant pot on the window board
    }
  await step();
  // the east run (the drawer tower, the kettle, the microwave's spot, mugs), wall units over it
  const ez0 = -9.35, ez1 = -6.9;
  run('z', kE, -1, ez0, ez1, { dep: 0.6, drawers: [ez1 - 0.5, ez1], what: [['tk-pans', 'tk-roasters', 'tk-mixing', 'tk-casserole'], ['tk-cereal', 'tk-baking', 'tk-packets', 'tk-tins']], full: ['tk-teatowels', 'tk-rolls', 'tk-junk', 'tk-cutlery'] }); await step(); wallUnit('z', kE, -1, ez0, ez1 - 0.6, 1.45, 2.2, 0.32, [['tk-mugs', 'tk-glasses', 'tk-plates', 'tk-bowls', 'tk-teaset'], ['tk-packets', 'tk-canisters', 'tk-sauces', 'tk-tins']]); await step();
  const kettle = { x: kE - 0.3, y: 0.92, z: -8.9 }, counter = { x: kE - 0.32, y: 0.94, z: -7.7 };
  out.kettleMesh = loose('object', 'the kettle', 1.2, () => { k.cyl(0.08, 0.09, 0.2, kettle.x, kettle.y + 0.1, kettle.z, 0xe8e8e8, 14); k.box(0.03, 0.12, 0.1, kettle.x + 0.1, kettle.y + 0.12, kettle.z, 0xd8d8d8); k.cyl(0.015, 0.02, 0.06, kettle.x - 0.1, kettle.y + 0.16, kettle.z, 0xe8e8e8, 6); k.cyl(0.04, 0.05, 0.015, kettle.x, kettle.y + 0.208, kettle.z, 0xd8d8d8, 12); k.cyl(0.1, 0.1, 0.012, kettle.x, kettle.y + 0.006, kettle.z, 0x2a2a2a, 14); });      // (a kettle you can pick up, on its base)
  k.label("KETTLE'S ALWAYS ON", 0.18, 0.05, [kE - 0.015, 1.2, kettle.z], [0, -PI / 2, 0], { bg: '#e8e8e8', fg: '#333', border: null, size: 44 });
  await step();
  for (let i = 0; i < 3; i++) loose('object', 'a mug', 0.3, () => k.cyl(0.04, 0.035, 0.09, kE - 0.2 + (i % 2) * 0.1, 0.965, -8.55 + Math.floor(i / 2) * 0.11, [0xf4f4f4, 0xc62828, 0x1e5aa8, 0xffd84a, 0x2e7d32, 0xf4f4f4][i], 10));
  if (!has(['toaster', 'toaster-lever'])) { const tx = kE - 0.3, tz = -8.15; k.box(0.26, 0.15, 0.18, tx, 1.0, tz, 0xc8c8cc); k.box(0.27, 0.03, 0.19, tx, 0.935, tz, 0x2a2a2a);      // the toaster: two slots, the lever, the dial, the crumb tray
      for (const dz of [-0.04, 0.04]) k.box(0.2, 0.004, 0.025, tx, 1.077, tz + dz, 0x1a1a1a); k.box(0.02, 0.05, 0.03, tx + 0.14, 1.0, tz - 0.04, 0x1a1a1a); k.cyl(0.012, 0.012, 0.01, tx, 1.0, tz + 0.095, 0x1a1a1a, 10); k.box(0.12, 0.006, 0.04, tx + 0.02, 0.93, tz + 0.095, 0x2a2a2a); }
    instead(k, 'tk-breadbin', [kE - 0.3, 0.92, -7.75, -PI / 2], () => { const bx = kE - 0.3, bz = -7.75, g = new THREE.CylinderGeometry(0.15, 0.15, 0.34, 18, 1, false, 0, PI); g.rotateZ(PI / 2); g.rotateY(PI / 2); k.box(0.3, 0.12, 0.34, bx, 0.98, bz, 0xc62828); k.parts.push(part(g, 0xc62828, [bx, 1.04, bz], [0, 0, 0], [1, 0.75, 1]));      // the red roll-top bread bin
      k.box(0.006, 0.02, 0.12, bx - 0.15, 1.1, bz, 0xd8d8dc); k.box(0.31, 0.012, 0.35, bx, 0.926, bz, 0x2a2a2a); k.label('BREAD', 0.2, 0.06, [kE - 0.455, 0.99, -7.75], [0, -PI / 2, 0], { bg: '#c62828', fg: '#fff', border: null, size: 60 }); });
  await step();
  k.label("LISA'S STAFF DISCOUNT APPLIES TO NOTHING HERE", 0.36, 0.14, [kE - 0.015, 1.25, -7.3], [0, -PI / 2, 0], { bg: '#2e8a3a', fg: '#fff', border: '#ffd84a', size: 48 }); await step();
  // the mince pies cooling, the pudding (Nan will set fire to it): the rest of the worktops left clear (for the food)
  instead(k, 'tk-mincepies', [kE - 0.3, 0.92, -9.15, 0], () => { k.box(0.36, 0.01, 0.26, kE - 0.3, 0.925, -9.15, 0xa0a0a8); for (let i = 0; i < 9; i++) k.cyl(0.035, 0.03, 0.025, kE - 0.42 + (i % 3) * 0.12, 0.943, -9.25 + Math.floor(i / 3) * 0.1, 0xd8a050, 10); });
  instead(k, 'tk-pudding', [kW + 0.3, 0.92, -7.9, PI / 2], () => { k.parts.push(part(sph(0.08, 12, 8), 0x4a2410, [kW + 0.3, 0.98, -7.9], [0, 0, 0], [1, 0.8, 1])); k.parts.push(part(sph(0.05, 10, 6), 0xf8f4ec, [kW + 0.3, 1.03, -7.9], [0, 0, 0], [1, 0.3, 1])); });
  backing(k, 0.26, 0.06, [kW + 0.46, 0.96, -7.9], [0, PI / 2, 0], 0xfffbe8, 0.004, 0.006); k.box(0.004, 0.07, 0.24, kW + 0.445, 0.955, -7.9, 0xf0ead8, { rot: [0, 0, -0.35] });   // (a little folded card: its other half behind the words)
  await step();
  k.label('PUDDING. NAN WILL SET FIRE TO IT. STAND BACK.', 0.26, 0.06, [kW + 0.46, 0.96, -7.9], [0, PI / 2, 0], { bg: '#fffbe8', fg: '#b71c1c', border: null, size: 44 }); await step();
  wsign('x', kN, 1, (D.back.a0 + D.back.a1) / 2, 2.2, 0.7, 0.12, 'JIMMY: MIND YOUR HEAD', { bg: '#ffd400', fg: '#111', border: '#111', size: 52 }); await step();
  // the HANGRY-O-METER and the break-glass box (on the wall by the living-room doorway)
  if (!stand(k, 'dt-hangry-tk', kE, 1.47, -6.6, -PI / 2)) { k.label('hangry-o-meter', 0.5, 0.41, [kE - 0.014, 1.7, -6.6], [0, -PI / 2, 0], { tex: TX.hangryTex() }); k.box(0.012, 0.46, 0.56, kE - 0.004, 1.7, -6.6, 0x2a2a2a); } await step();
  { const z = -7.15; instead(k, 'tk-breakglass', [kE - (sizeOf('tk-breakglass') || [0, 0, 0.08])[2] / 2.2, 1.37, z, -PI / 2], () => { k.box(0.06, 0.36, 0.3, kE - 0.03, 1.55, z, 0xc62828); k.box(0.004, 0.26, 0.22, kE - 0.062, 1.53, z, 0xbfe4ff); for (let i = 0; i < 6; i++) k.box(0.02, 0.03, 0.05, kE - 0.05, 1.45 + (i % 3) * 0.07, z - 0.05 + Math.floor(i / 3) * 0.08, [0xffd400, 0xff4a8a, 0x4ad8ff, 0x7aff4a, 0xff8a1a, 0x8e24aa][i], { rot: [0.5, 0, 0.3 * i] });
    k.label('IN CASE OF HANGRY NAN: BREAK GLASS (QUALITY STREET INSIDE)', 0.28, 0.08, [kE - 0.006, 1.8, z], [0, -PI / 2, 0], { bg: '#c62828', fg: '#fff', border: null, size: 46 }); }); }
  await step();
  if (!stand(k, 'tk-strip', (kW + kE) / 2, CEIL - 0.002, -8.0, 0, { k: [2, 1, 1] })) k.box(1.2, 0.05, 0.12, (kW + kE) / 2, CEIL - 0.03, -8.0, 0xf4f4f4); k.halo((kW + kE) / 2, CEIL - 0.08, -8.0, 0.8, 0xe8f0ff); k.light((kW + kE) / 2, 2.1, -8.0, 0xf4f4ff, 2.6, 6);
  for (const z of [-9.4, -7.0]) { if (!stand(k, 'tk-spot', (kW + kE) / 2, CEIL - 0.001, z)) k.cyl(0.04, 0.04, 0.02, (kW + kE) / 2, CEIL - 0.01, z, 0xf4f4f4, 10); k.lamp((kW + kE) / 2, CEIL - 0.025, z, 0xfff4e0, 0.02, false); }
  if (!stand(k, 'doormat', (D.back.a0 + D.back.a1) / 2, 0.004, kN + 0.3, PI, { k: [0.62 / (sizeOf('doormat') || [0.7])[0], 1, 0.42 / (sizeOf('doormat') || [1, 1, 0.4])[2]] })) k.box(0.6, 0.012, 0.4, (D.back.a0 + D.back.a1) / 2, 0.012, kN + 0.3, 0x5a4a3a);                                      // the doormat
  fixed('furniture', 'the pedal bin', 3, () => { const bx = D.back.a1 + 0.22, bz = kN + 0.22; instead(k, 'tk-bin', [bx, 0, bz + 0.014, 0], () => { k.cyl(0.14, 0.13, 0.42, bx, 0.22, bz, 0xc8ccd0, 18); k.cyl(0.145, 0.145, 0.02, bx, 0.02, bz, 0x2a2a2a, 18);      // the stainless pedal bin
    { const g = new THREE.SphereGeometry(0.142, 18, 6, 0, PI * 2, 0, PI / 2); g.scale(1, 0.18, 1); k.parts.push(part(g, 0xd8dce0, [bx, 0.43, bz])); } k.cyl(0.143, 0.143, 0.012, bx, 0.43, bz, 0x9a9ea2, 18); k.box(0.07, 0.012, 0.1, bx, 0.03, bz + 0.17, 0x2a2a2a); k.box(0.05, 0.01, 0.02, bx, 0.06, bz + 0.13, 0x6a6e72); }); });
  await step();
  paperChain(k, [kW + 0.05, CEIL - 0.04, kN + 0.05], [kE - 0.05, CEIL - 0.04, -7.0], { sag: 0.25 }); await step();
  for (const v of [[kE - 0.3, 0.98, -8.4], [kW + 0.3, 0.98, -8.0], [SINK ? -2.98 : -3.2, 0.98, kN + 0.3]]) k.spawns.push(new THREE.Vector3(...v));

  // ======================================================== THE EN-SUITE (off Nan's room)
  { const x0 = iL(XKE, 0.2, 1), x1 = iL(XWC, IT, -1), z0 = iL(ZN, WT, 1), z1 = iL(ZWC, IT, -1);
    // the WC on the left wall (a white close-coupled loo)
    instead(k, 'tk-loo', [x0 + 0.312, 0, -9.55, PI / 2, { k: [1.05, 1, 1.05] }], () => { const F = frame(k, x0 + 0.36, -9.55, PI / 2); F.cy(0.13, 0.11, 0.38, 0, 0.19, 0.05, 0xf8f8f6, 14); F.r(0.38, 0.06, 0.5, 0, 0.41, 0.05, 0xf8f8f6, 0.03); F.r(0.38, 0.04, 0.46, 0, 0.455, 0.06, 0xfafafa, 0.02); F.r(0.42, 0.36, 0.18, 0, 0.62, -0.25, 0xf8f8f6, 0.03); F.b(0.05, 0.02, 0.05, 0, 0.81, -0.25, CHROME); F.block(0.42, 0.7, 0.8, { soft: true }); });
    // the white gloss vanity unit, a square chrome tap, the soap pump and hand gel; the frameless tiled mirror, the magnifying mirror
    { const vz = -8.7, F = frame(k, x0 + 0.24, vz, PI / 2), TOP = stand(k, 'basin-top', x0 + 0.25, 0.805, vz, PI / 2, { k: [1.1, 1, 1.12] });
      instead(k, 'tl-vanity', [x0 + 0.5 / 2.2 + 0.004, 0, vz, PI / 2], () => { if (TOP) { F.b(0.6, 0.808, 0.02, 0, 0.404, 0.22, 0xfafaf8); for (const s of [-1, 1]) F.b(0.02, 0.808, 0.45, s * 0.29, 0.404, 0, 0xfafaf8); } else F.b(0.6, 0.78, 0.46, 0, 0.39, 0, 0xfafaf8); F.b(0.56, 0.36, 0.01, 0, 0.6, 0.235, 0xffffff); F.b(0.56, 0.3, 0.01, 0, 0.2, 0.235, 0xffffff); F.b(0.6, 0.012, 0.012, 0, 0.42, 0.24, 0xd8d8d8); });
      if (!TOP) F.r(0.62, 0.1, 0.5, 0, 0.83, 0.02, 0xfbfbfb, 0.04); if (!TOP) { const g = new THREE.CylinderGeometry(0.17, 0.15, 0.012, 20); g.scale(1, 1, 0.8); F.g(g, 0xe4e8ea, 0, 0.885, 0.05); }
      if (!TOP) { F.b(0.05, 0.16, 0.05, 0, 0.96, -0.17, CHROME); F.b(0.04, 0.03, 0.1, 0, 1.02, -0.12, CHROME); } instead(k, 'tl-ens-soaps', [x0 + 0.095, 0.88, vz, PI / 2], () => { F.cy(0.03, 0.03, 0.1, -0.2, 0.93, -0.14, 0xf4f0e6, 10); F.cy(0.03, 0.035, 0.14, 0.22, 0.95, -0.14, 0xe8f0f4, 10); });
      F.block(0.62, 0.5, 0.85, { soft: true }); F.collide(0.6, 0.46, 0, 0.88); await step();
      Q.add(glassOf('ensuite', [x0 + 0.006, 1.5, vz], PI / 2, 0.72, 0.58), 0.72, 0.58, x0 + 0.006, 1.5, vz, PI / 2); await step(); for (let i = 1; i < 3; i++) k.box(0.004, 0.58, 0.003, x0 + 0.008, 1.5, vz - 0.36 + i * 0.24, 0xd8dce0);
      if (!stand(k, 'tl-shaving-mirror', x0 + 0.14, 1.58, vz + 0.46, PI / 2)) { k.box(0.03, 0.08, 0.08, x0 + 0.015, 1.55, vz + 0.46, CHROME); k.cyl(0.08, 0.08, 0.015, x0 + 0.14, 1.58, vz + 0.46, 0xc8d4dc, 16); k.box(0.12, 0.012, 0.012, x0 + 0.07, 1.58, vz + 0.46, CHROME); }
      if (stand(k, 'tl-mirror-light', x0 + 0.06, 1.86, vz, PI / 2)) for (const s of [-1, 1]) k.halo(x0 + 0.1, 1.86, vz + s * 0.14, 0.42, 0xfff4e0); else { k.box(0.12, 0.03, 0.6, x0 + 0.06, 1.86, vz, 0xf4f4f4); k.lamp(x0 + 0.08, 1.845, vz, 0xfff4e0, 0.03, false); } }
    // the walk-in shower across the end: a frameless glass panel, the square thermostatic valve, a handheld on a riser, a tiled niche; a grey mosaic stripe down the wall
    { const gz = -8.15; Q.add(C.mats.glassMat, x1 - x0 - 0.5, 2.0, (x0 + x1 - 0.5) / 2, 1.0, gz, 0); k.box(x1 - x0 - 0.5, 0.012, 0.012, (x0 + x1 - 0.5) / 2, 2.0, gz, CHROME); k.box(0.012, 0.012, z1 - gz, x0 + 0.02, 2.0, (gz + z1) / 2, CHROME);
      k.blockers.push({ x0, x1: x1 - 0.5, z0: gz - 0.02, z1: gz + 0.02, y1: 2, hard: true }); if (!stand(k, 'tl-shower-tray', (x0 + x1) / 2, 0, (gz + z1) / 2)) k.box(x1 - x0, 0.03, z1 - gz, (x0 + x1) / 2, 0.015, (gz + z1) / 2, 0xe4e4e2);
      const vx = (x0 + x1) / 2 - 0.1; instead(k, 'tl-shower-kit', [vx, 1.0, z1, PI], () => { k.box(0.18, 0.3, 0.02, vx, 1.15, z1 - 0.01, CHROME); for (const y of [1.05, 1.25]) k.cyl(0.035, 0.035, 0.04, vx, y, z1 - 0.03, 0xe0e4e8, 12);
      k.cyl(0.012, 0.012, 0.9, vx + 0.3, 1.5, z1 - 0.03, CHROME, 8); k.cyl(0.05, 0.03, 0.18, vx + 0.3, 1.75, z1 - 0.07, CHROME, 12); });
      k.texBox(0.05, CEIL, 0.01, vx - 0.25, CEIL / 2, z1 - 0.006, surf('mosaice', 0.25, () => TX.mosaicTex(['#8a8c90', '#c8cace', '#5a5c60', '#e0e2e6', '#a0a2a6'])), { tile: 0.25 });
      if (!stand(k, 'tl-niche', x0 + 0.05, 1.25, (gz + z1) / 2, PI / 2)) { k.box(0.1, 0.32, 0.5, x0 + 0.05, 1.25, (gz + z1) / 2, 0xe8e8e6); k.cyl(0.03, 0.03, 0.15, x0 + 0.06, 1.18, (gz + z1) / 2 - 0.1, 0x2a6ab8, 8); k.cyl(0.03, 0.03, 0.13, x0 + 0.06, 1.17, (gz + z1) / 2 + 0.05, 0xf0c8d8, 8); } }
    if (!stand(k, 'tl-towel-pink', x1 - 0.041, 1.31, -8.45, -PI / 2)) { k.box(0.04, 0.03, 0.34, x1 - 0.03, 1.3, -8.45, CHROME); k.box(0.05, 0.4, 0.3, x1 - 0.05, 1.12, -8.45, 0xf0b8c8); }       // a towel
    stand(k, 'tl-loo-roll', x0 + 0.56, 0.74, z0 + 0.068); stand(k, 'tl-loo-brush', x0 + 0.1, 0, -9.17);
    if (!dome((x0 + x1) / 2, -8.7, 0xfff4e8)) { k.cyl(0.1, 0.1, 0.03, (x0 + x1) / 2, CEIL - 0.015, -8.7, 0xf4f4f4, 12); k.lamp((x0 + x1) / 2, CEIL - 0.03, -8.7, 0xfff4e8, 0.03); } k.light((x0 + x1) / 2, 2.0, -8.7, 0xfff4e8, 1.6, 4);
    k.spawns.push(new THREE.Vector3(x0 + 0.3, 0.93, -8.5)); }

  await step();
  // ======================================================== NAN'S ROOM: the red rose bedroom
  { const x0 = iL(XWC, IT, 1), x1 = iL(E, WT, -1), z0 = iL(ZN, WT, 1), z1 = iL(ZB2, IT, -1), BZ = -8.25, BL = 2.0, BW = 1.4, ROSE = TX.roseDuvetTex(); await step();
    // the fitted furniture: tall white wardrobes either side of the bed (raised arched-panel doors, crystal knobs), bridging cupboards over it with downlights
    const wardrobe = (za, zb) => { const d = 0.6, xa = x1 - d, had = (k.stood || []).length;      // (they open: a rail of Nan's clothes, the linen on the shelf, her shoes)
      hollow(k, 'z', x1, -1, za, zb, 0.06, 2.3, d - 0.02, { shelves: [1.86] }); rail(k, 'z', za + 0.05, zb - 0.05, 1.76, x1 - 0.3, [0xe8b8c8, 0xc62828, 0xf4f0e6, 0x8a6a9a, 0x2a3a5a, 0xd8a0b0, 0x6a8ab8, 0xf0e0c0], [['tl-hung-nan'], -PI / 2]);
      shelf('z', za + 0.03, zb - 0.03, 1.87, x1 - 0.03, xa + 0.06, 'linen', 'tl-linen', -PI / 2); shelf('z', za + 0.03, zb - 0.03, 0.078, x1 - 0.05, xa + 0.04, 'shoes', 'tl-shoes-nan', -PI / 2);
      behindDoors(k, had, /^tl-(hung|linen|shoes)/, doorRow(C.scene, out.doors, 'z', xa, -1, za, zb, 0.08, 2.03, { name: "Nan's wardrobe", model: 'tw-robe-door', frame: k })); k.box(0.02, 0.27, zb - za, xa + 0.01, 2.165, (za + zb) / 2, 0xf4f4f0);
      k.box(0.62, 0.06, zb - za + 0.02, xa + 0.3, 2.33, (za + zb) / 2, 0xf8f8f4); };
    wardrobe(z0, BZ - BW / 2 - 0.03); await step(); wardrobe(BZ + BW / 2 + 0.03, z1); await step();
    { const xa = x1 - 0.36, za = BZ - BW / 2 - 0.03, zb = BZ + BW / 2 + 0.03; hollow(k, 'z', x1, -1, za, zb, 1.78, 2.33, 0.35, { block: false }); C.late.push({ x0: xa - 0.03, x1, z0: za, z1: zb, y0: 1.7, y1: 2.33, hard: true, hung: true });      // (the head stops at the cupboard doors over Nan's bed (and the headboard and shelf under them): it's over the bed, so it's no change to anyone's feet)
      shelf('z', za + 0.03, zb - 0.03, 1.8, x1 - 0.03, xa + 0.04, 'linen', 'tl-linen', -PI / 2); doorRow(C.scene, out.doors, 'z', xa, -1, za, zb, 1.8, 2.31, { n: 2, name: 'the cupboard over the bed', model: 'tw-robe-door-top', frame: k });
      k.box(0.36, 0.03, zb - za, xa + 0.18, 1.765, BZ, 0xf8f8f4); for (const z of [BZ - 0.4, BZ, BZ + 0.4]) { k.parts.push(part(new THREE.LatheGeometry([[0.041, 0.0], [0.041, -0.005], [0.036, -0.0085], [0.028, -0.007], [0.022, 0.0]].map(p => new THREE.Vector2(...p)), 16), 0xd4d8dc, [xa + 0.15, 1.7502, z])); k.lamp(xa + 0.15, 1.752, z, 0xfff4d8, 0.021); }
      // the little white cube shelf on the wall by the bed, a jewellery box and a candle on it
      { const cx2 = x1 - 0.13, cz2 = za + 0.18, W2 = 0.3, D2 = 0.25; instead(k, 'tl-cube-shelf', [cx2, 1.3, cz2, -PI / 2], () => { k.box(0.02, W2, D2, x1 - 0.01, 1.3, cz2, 0xeeeeee); for (const y of [1.16, 1.44]) k.box(W2 - 0.02, 0.02, D2, cx2 + 0.01, y, cz2, 0xffffff); for (const dz of [-1, 1]) k.box(W2 - 0.02, W2, 0.02, cx2 + 0.01, 1.3, cz2 + dz * (D2 / 2 - 0.01), 0xffffff);   // an open cube shelf
        k.box(0.12, 0.06, 0.09, cx2 + 0.02, 1.2, cz2 - 0.04, 0xe8b8c8); k.box(0.124, 0.02, 0.094, cx2 + 0.02, 1.24, cz2 - 0.04, 0xd8a0b4); k.cyl(0.008, 0.008, 0.01, cx2 - 0.04, 1.215, cz2 - 0.04, 0xd4af37, 6);        // the jewellery box (a lid, a little clasp)
        k.cyl(0.035, 0.035, 0.08, cx2 + 0.02, 1.21, cz2 + 0.06, 0xf8f0e0, 12); k.cyl(0.003, 0.003, 0.012, cx2 + 0.02, 1.256, cz2 + 0.06, 0x2a2a2a, 4); }); }   // a candle
      }
    // the black divan, the red rose duvet set (roses on the duvet, the pillows, petals everywhere)
    { const xh = x1 - 0.02, xf = xh - BL, xc = (xh + xf) / 2; instead(k, 'tw-bed-double', [xc, 0, BZ, -PI / 2, { k: [1.1, 1, 1.1] }], () => { R(xf, BZ - BW / 2, xh, BZ + BW / 2, 0.3, 0.2, 0x1a1a1c, { collide: true }); for (const z of [BZ - BW / 2 + 0.01, BZ + BW / 2 - 0.01]) for (const x of [xf + 0.3, xh - 0.6]) k.box(0.4, 0.14, 0.006, x, 0.2, z, 0x111112);
      R(xf + 0.02, BZ - BW / 2 + 0.02, xh - 0.02, BZ + BW / 2 - 0.02, 0.18, 0.44, 0xf4f2ee);
      tb(ROSE, BL - 0.25, 0.07, BW + 0.06, xc - 0.12, 0.555, BZ, 1.7); tb(ROSE, 0.06, 0.34, BW + 0.06, xf - 0.0, 0.42, BZ, 1.7); for (const s of [-1, 1]) tb(ROSE, BL - 0.25, 0.3, 0.03, xc - 0.12, 0.42, BZ + s * (BW / 2 + 0.02), 1.7);
      for (const s of [-1, 1]) { k.box(0.42, 0.16, 0.6, xh - 0.28, 0.66, BZ + s * 0.33, 0xf6f2f0, { rot: [0, 0, 0.35] }); tb(ROSE, 0.36, 0.17, 0.62, xh - 0.4, 0.68, BZ + s * 0.33, 0.6, {}); } });
      k.blockers.push({ x0: xf - 0.04, x1: xh, z0: BZ - BW / 2 - 0.03, z1: BZ + BW / 2 + 0.03, y1: 0.62 });
      for (const s of [-1, 1]) k.seats.push({ x: xf + 0.2, z: BZ + s * 0.35, yaw: -PI / 2, h: 0.62 }); } await step();
    // the window: cream blinds, a photo frame and a vase on the sill; the red crystal chandelier
    standPhoto((WIN.nan.a0 + WIN.nan.a1) / 2 - 0.45, WIN.nan.y0, z0 + 0.1, 0, 0.16, 0.2, ['joan'], 'beach', 'Joan', 0xc8c8cc);
    if (!stand(k, 'tl-rose-vase', (WIN.nan.a0 + WIN.nan.a1) / 2 + 0.5, WIN.nan.y0, z0 + 0.1)) k.cyl(0.05, 0.04, 0.2, (WIN.nan.a0 + WIN.nan.a1) / 2 + 0.5, WIN.nan.y0 + 0.1, z0 + 0.1, 0xf4f0e6, 10); if (!has('tl-rose-vase')) for (let i = 0; i < 3; i++) k.parts.push(part(sph(0.03, 8, 6), 0xd01020, [(WIN.nan.a0 + WIN.nan.a1) / 2 + 0.5 + (i - 1) * 0.03, WIN.nan.y0 + 0.24 + (i % 2) * 0.03, z0 + 0.1]));
    { const cx = 2.0, cz = -8.1, cy = CEIL - 0.32, HUNG = has('chandelier'); await instead(k, 'chandelier', [cx, CEIL, cz], async () => { k.cyl(0.06, 0.06, 0.03, cx, CEIL - 0.015, cz, 0xc62828, 10); k.cyl(0.005, 0.005, 0.17, cx, CEIL - 0.115, cz, 0xc0c0c0, 4);      // (on a short drop: its lowest crystal's about 2 m up, over a tall head)
      k.cyl(0.16, 0.16, 0.02, cx, cy + 0.12, cz, 0xc0c0c8, 16); await step();
      for (let r = 0; r < 3; r++) { for (let i = 0; i < 12 - r * 3; i++) { const a = i / (12 - r * 3) * PI * 2, rr = 0.16 - r * 0.045; for (let j = 0; j < 4 - r; j++) { const g = new THREE.OctahedronGeometry(0.018, 0); g.scale(1, 1.5, 1); k.parts.push(part(g, j % 2 ? 0xe01828 : 0xb00818, [cx + Math.cos(a) * rr, cy + 0.08 - j * 0.05 - r * 0.03, cz + Math.sin(a) * rr])); } } await step(); } });
      if (HUNG) for (let i = 0; i < 5; i++) { const a = (i * 72 + 18) * PI / 180; k.lamp(cx + Math.cos(a) * 0.116 / 1.1, CEIL - 0.108, cz - Math.sin(a) * 0.116 / 1.1, 0xffe2b8, 0.012); }      // (its five candle bulbs, lit)
      else k.lamp(cx, cy, cz, 0xff8a8a, 0.07); k.light(cx, cy - 0.1, cz, 0xffd8d0, 2.4, 6); }
    // the right-hand wall (as you face the bed from the door): white fitted wardrobes the whole length of it, floor to ceiling,
    // arched raised-panel doors and crystal knobs like the ones round the bed
    { const xa = 1.1, xb = x1 - 0.6, zb = z1, za = zb - 0.6, n = Math.round((xb - xa) / 0.5), dw = (xb - xa) / n, had = (k.stood || []).length;
      hollow(k, 'x', zb, -1, xa, xb, 0.08, CEIL, 0.6, { shelves: [1.95] }); rail(k, 'x', xa + 0.05, xb - 0.05, 1.85, zb - 0.3, undefined, [['tl-hung-mix', 'tl-hung-nan'], PI]); shelf('x', xa + 0.03, xb - 0.03, 1.96, zb - 0.03, za + 0.06, 'linen', 'tl-linen', PI); await step(); shelf('x', xa + 0.03, xb - 0.03, 0.098, zb - 0.05, za + 0.04, 'shoes', ['tl-shoes-mix', 'tl-shoes-nan'], PI);
      behindDoors(k, had, /^tl-(hung|linen|shoes)/, doorRow(C.scene, out.doors, 'x', za, -1, xa, xb, 0.08, 2.03, { n, name: 'a wardrobe', model: 'tw-robe-door', frame: k }));
      for (let i = 0; i < n; i++) { const xc = xa + dw * (i + 0.5); k.box(dw - 0.02, 0.3, 0.012, xc, 2.2, za - 0.006, 0xf4f4f0); k.box(dw - 0.1, 0.2, 0.006, xc, 2.2, za - 0.013, 0xeeeeea); }
      k.box(xb - xa + 0.02, 0.06, 0.64, (xa + xb) / 2, CEIL - 0.03, (za + zb) / 2, 0xf8f8f4); k.box(xb - xa, 0.08, 0.02, (xa + xb) / 2, 0.04, za - 0.01, 0xf0f0ec); } await step();
    standPhoto(WIN.nan.a1 - 0.25, WIN.nan.y0, z0 + 0.1, 0, 0.18, 0.14, ['karen', 'lisa', 'sophie', 'jimmy', 'tommy', 'charli'], 'xmas', 'All of them'); await step();
    if (!stand(k, 'tl-bingo-bag', x0 + 0.4, 0, z1 - 0.2, PI + 0.3)) { const g = new THREE.BoxGeometry(0.34, 0.24, 0.12); k.parts.push(part(g, 0x2a4a8a, [x0 + 0.4, 0.12, z1 - 0.2], [0, 0.3, 0])); k.label("NAN'S BINGO BAG: DABBERS ×6, MINTS, A FIVER FOR THE RAFFLE", 0.28, 0.16, [x0 + 0.4 + Math.sin(PI + 0.3) * 0.064, 0.12, z1 - 0.2 + Math.cos(PI + 0.3) * 0.064], [0, PI + 0.3, 0], { bg: '#fffaf0', fg: '#2a4a8a', border: null, size: 44 }); } await step();
    wsign('z', x0, 1, -8.0, 1.55, 0.45, 0.34, "BINGO WITH BIG SUE\nTUESDAYS & THURSDAYS\n(SHE'S CALLED BIG SUE BECAUSE OF HER BIG LAUGH)", { bg: '#fff0f8', fg: '#8a1a5a', border: '#8a1a5a', size: 44, board: 0xd8b868 }); await step();
    tinsel(k, [x0 + 0.04, 2.3, z0 + 0.04], [x1 - 0.65, 2.3, z0 + 0.04], 0xc62828, { sag: 0.1 }); await step(); fl.string([WIN.nan.a0, WIN.nan.y1 + 0.16, z0 + 0.12], [WIN.nan.a1, WIN.nan.y1 + 0.16, z0 + 0.12], 16, { sag: 0.05, colors: [0xff3030, 0xffffff] }); }

  await step();
  // ======================================================== THE SPARE ROOM (the front bedroom): a guest room, nicely made up
  { const x0 = iL(XB, IT, 1), x1 = iL(E, WT, -1), z0 = iL(ZB2, IT, 1), z1 = iL(ZH, IT, -1), BX2 = 2.8;
    // the fitted wardrobe: built in floor to ceiling along the left wall, its doors flush with a boxed-in return (white arched-panel doors, chrome knobs)
    { const xb = x0 + 0.62, za = z0, zb = -3.72, n = 4, dw = (zb - za) / n, had = (k.stood || []).length;
      hollow(k, 'z', x0, 1, za, zb, 0.1, CEIL, 0.6, { col: 0xf2f0ea, shelves: [2.02] }); rail(k, 'z', za + 0.05, zb - 0.05, 1.92, x0 + 0.31, [0x2a3a5a, 0x3a3a3a, 0xf4f0e6, 0x6a8ab8, 0x2e7d32, 0x8a6a42], [['tl-hung-mix', 'tl-hung-nan', 'tl-hung-mix'], PI / 2]); shelf('z', za + 0.03, zb - 0.03, 2.03, x0 + 0.03, xb - 0.06, 'linen', 'tl-linen', PI / 2); await step(); shelf('z', za + 0.03, zb - 0.03, 0.118, x0 + 0.05, xb - 0.04, 'shoes', ['tl-shoes-mix', 'tl-shoes-nan'], PI / 2);
      behindDoors(k, had, /^tl-(hung|linen|shoes)/, doorRow(C.scene, out.doors, 'z', xb, 1, za, zb, 0.12, 2.22, { n, col: 0xf6f4ee, panel: 0xeceae2, knob: CHROME, name: 'the wardrobe', model: 'tw-robe-door-2', frame: k })); for (let i = 0; i < n; i++) k.box(0.012, 0.012, dw - 0.01, xb + 0.006, 2.25, za + dw * (i + 0.5), 0xe8e6de);
      k.box(0.03, 0.12, zb - za, xb + 0.015, 0.06, (za + zb) / 2, 0xf6f4ee); k.box(0.05, 0.07, zb - za + 0.06, xb + 0.025, CEIL - 0.035, (za + zb) / 2, 0xf6f4ee);
      R(x0, zb, xb + 0.06, zb + 0.06, CEIL, CEIL / 2, 0xefe6d0, { collide: true }); k.blockers.push({ x0, x1: xb + 0.06, z0: zb - 0.02, z1: zb + 0.08, y1: CEIL, hard: true }); k.box(0.66, 0.14, 0.02, x0 + 0.33, 0.07, zb + 0.07, 0xf8f6f0); k.box(0.66, 0.07, 0.05, x0 + 0.33, CEIL - 0.035, zb + 0.085, 0xf8f6f0); }
    // the bed: a black faux-leather headboard, a black divan, crisp white bedding, a grey throw, towels folded for the guests
    { const bz0 = z0, bz1 = z0 + 2.05, bw = 1.55; if (!stand(k, 'tl-rug', BX2, 0.006, bz1 - 0.6)) { k.box(2.6, 0.01, 2.0, BX2, 0.012, bz1 - 0.6, 0xc8b8a0); k.box(2.5, 0.011, 1.9, BX2, 0.013, bz1 - 0.6, 0xd8ccb4); } instead(k, 'tw-bed-spare', [BX2, 0, bz0 + 1.025, 0, { k: [1.1, 1, 1.1] }], () => { R(BX2 - bw / 2, bz0 + 0.06, BX2 + bw / 2, bz1, 0.3, 0.2, 0x1a1a1c, { collide: true }); R(BX2 - bw / 2 + 0.02, bz0 + 0.08, BX2 + bw / 2 - 0.02, bz1 - 0.02, 0.2, 0.45, 0xf4f2ee);
      R(BX2 - bw / 2 - 0.02, bz0 + 0.42, BX2 + bw / 2 + 0.02, bz1 + 0.02, 0.08, 0.56, 0xf8f8fa); for (const s2 of [-1, 1]) { R(BX2 + s2 * (bw / 2 + 0.01) - 0.012, bz0 + 0.42, BX2 + s2 * (bw / 2 + 0.01) + 0.012, bz1, 0.3, 0.44, 0xf8f8fa); k.box(0.55, 0.14, 0.36, BX2 + s2 * 0.32, 0.66, bz0 + 0.3, 0xffffff, { rot: [-0.3, 0, 0] }); }
      R(BX2 - bw / 2 - 0.03, bz1 - 0.55, BX2 + bw / 2 + 0.03, bz1 - 0.1, 0.03, 0.615, 0x7a7c82); }); for (let i = 0; i < 3; i++) loose('soft', 'a folded towel', 0.4, () => k.box(0.36, 0.035, 0.26, BX2 - 0.2 + (i % 2) * 0.05, 0.6475 + i * 0.035, bz1 - 0.33, [0xf4f4f0, 0xe8d8b8, 0xf4f4f0][i]));
      if (!has('tw-bed-spare')) { k.box(bw + 0.22, 1.3, 0.13, BX2, 0.65 + 0.1, bz0 + 0.065, 0x1a1a1c); k.box(bw + 0.26, 0.08, 0.15, BX2, 1.42, bz0 + 0.075, 0x141416); }      // the chunky faux-leather headboard, buttoned
      C.late.push({ x0: BX2 - bw / 2 - 0.15, x1: BX2 + bw / 2 + 0.15, z0: bz0, z1: bz0 + 0.17, y0: 0.6, y1: 1.65, hard: true, hung: true }); await step();      // (eye and head stop at the headboard, its corners too: between the bed and the bedsides, where nobody stands)
      if (!has('tw-bed-spare')) for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) k.parts.push(part(sph(0.014, 6, 4), 0x0a0a0a, [BX2 - bw / 2 + 0.08 + i * (bw - 0.16) / 6 + (j % 2) * 0.1, 0.8 + j * 0.18, bz0 + 0.133]));
      k.blockers.push({ x0: BX2 - bw / 2 - 0.04, x1: BX2 + bw / 2 + 0.04, z0: bz0, z1: bz1 + 0.04, y1: 0.62 }); for (const s2 of [-1, 1]) k.seats.push({ x: BX2 + s2 * (bw / 2 - 0.2), z: bz1 - 0.8, yaw: s2 * PI / 2, h: 0.62 });      // (one each side of it: off the end, their legs went through the ottoman)
      for (const sx of [-1, 1]) { openDrawers(BX2 + sx * (bw / 2 + 0.33), bz0 + 0.38, 0, { w: 0.5, d: 0.42, h: 0.62, col: 0xf6f6f2 }); await step(); }
      { const ox = BX2, oz = bz1 + 0.27; instead(k, 'tl-ottoman', [ox, 0, oz], () => { R(ox - 0.6, oz - 0.2, ox + 0.6, oz + 0.2, 0.42, 0.21, 0x6a6c72, { collide: true }); k.box(1.22, 0.06, 0.42, ox, 0.44, oz, 0x7a7c82); }); k.blockers.push({ x0: ox - 0.62, x1: ox + 0.62, z0: oz - 0.22, z1: oz + 0.22, y1: 0.47, soft: true }); k.seats.push({ x: ox, z: oz, yaw: 0, h: 0.47 }); }   // a padded ottoman at the foot
      for (const sx of [-1, 1]) { const lx = BX2 + sx * (bw / 2 + 0.33), lz = bz0 + 0.32; if (!stand(k, 'tl-bedlamp', lx, 0.645, lz)) { k.cyl(0.07, 0.08, 0.03, lx, 0.655, lz, 0xd8d0c0, 12); k.cyl(0.012, 0.012, 0.24, lx, 0.79, lz, CHROME, 6); k.cyl(0.08, 0.13, 0.17, lx, 0.97, lz, 0xf4ecd8, 12); } k.lamp(lx, 0.94, lz, 0xffe6b8, 0.04); } }
    // the yellow pinch-pleat curtains on a chrome pole over the blinds
    { const za = WIN.bed2.a0 - 0.35, zb = WIN.bed2.a1 + 0.35, xf = x1 - 0.22; if (!stand(k, 'tl-pole', xf, 2.25, (za + zb) / 2, -PI / 2, { k: [(zb - za) * 1.1 / 2.4, 1, 0.22 * 1.1 / 0.13] })) { const g = new THREE.CylinderGeometry(0.015, 0.015, zb - za, 8); g.rotateX(PI / 2); k.parts.push(part(g, CHROME, [xf, 2.25, (za + zb) / 2])); }
      // (each curtain its own little mesh hung from the pole, so it can stir in a draught: room.anchors.curtains)
      for (const [z, s2] of [[za + 0.2, 1], [zb - 0.2, -1]]) { 
        C.late && C.late.push({ x0: xf - 0.1, x1: x1, z0: z - 0.2, z1: z + 0.2, y0: 0.34, y1: 2.3, hard: true, hung: true });      // (your eye stops at the curtain, not in it)
        const m = new THREE.Mesh(mark(pleated(0.42, 1.85), KIND.cloth), vcLambert); m.position.set(xf, 2.195, z); m.castShadow = true; m.userData.keep = true; C.scene.add(m); (out.curtains = out.curtains || []).push({ mesh: m, w: 0.5, h: 1.85 }); } }
    // a white chest of drawers on the hall wall with a mirror over it, a vase of winter flowers, a little Christmas card
    { const cx = 2.4; openDrawers(cx, z1 - 0.26, PI, { w: 1.25, d: 0.5, h: 0.9, col: 0xf6f6f2 }); await step(); Q.add(glassOf('spare', [cx, 1.45, z1 - 0.012], PI, 0.6, 0.7), 0.6, 0.7, cx, 1.45, z1 - 0.012, PI); if (!stand(k, 'tl-mirror-silver', cx, 1.45, z1, PI)) k.box(0.66, 0.76, 0.02, cx, 1.45, z1 - 0.004, 0xd8d8dc);
      loose('object', "a vase of winter flowers", 0.9, () => { k.cyl(0.05, 0.04, 0.22, cx - 0.25, 1.04, z1 - 0.2, 0xe8f0f4, 10); for (let i = 0; i < 5; i++) k.parts.push(part(sph(0.03, 8, 6), [0xc62828, 0xf4f4f4, 0xc62828, 0x2e7d32, 0xf4f4f4][i], [cx - 0.25 + Math.cos(i * 1.3) * 0.05, 1.2 + (i % 2) * 0.04, z1 - 0.2 + Math.sin(i * 1.3) * 0.05])); });
      k.label('card', 0.11, 0.15, [cx + 0.2, 0.99, z1 - 0.2], [0, PI + 0.2, 0], { tex: TX.cardTex(4) }); k.spawns.push(new THREE.Vector3(cx + 0.05, 0.96, z1 - 0.22)); } await step();
    wsign('z', x1, -1, -2.75, 1.55, 0.4, 0.26, 'SPARE ROOM. TOWELS ON THE BED. WI-FI PASSWORD: NAN1234 (JIMMY SET IT UP)', { bg: '#fffaf0', fg: '#2a2a2a', border: '#c8a050', size: 40 });
    pendant((x0 + x1) / 2 + 0.3, (z0 + z1) / 2, { light: 2.2 });
    fl.string([x0 + 0.7, 2.32, z0 + 0.05], [x1 - 0.05, 2.32, z0 + 0.05], 20, { sag: 0.08, colors: [0xfff0c8] }); }

  await step();
  // ---- the HEIGHT MARKS: on the kitchen doorway's frame (the kitchen side), pencil lines and names from 1972 on
  { const fz = iL(ZS, IT, -1) - 0.012, xL = D.kit.a0 - 0.035;
    const marks = [[1.02, 'LISA age 4'], [1.14, 'KAREN age 6'], [1.21, 'TOMMY 7'], [1.28, 'JIMMY 7'], [1.33, 'KAREN 9'], [1.42, 'LISA 10 (TIPTOES)'], [1.49, 'TOMMY 11'], [1.57, 'NAN. STILL.'], [1.64, 'LISA 13'], [1.70, 'KAREN 16 — DONE GROWING'], [1.86, 'JIMMY 16 — TALLER THAN DAD'], [2.0, 'MICHAEL (ON A CHAIR)'], [1.06, 'SOPHIE 5'], [1.13, 'CHARLI 6'], [1.36, 'SOPHIE 10'], [1.45, 'CHARLI 10 (I SAID 1.43)']];
    marks.sort((p2, q2) => p2[0] - q2[0]); let ly = 0;
    for (const [y, name] of marks) { k.box(0.07, 0.006, 0.004, xL, y, fz - 0.008, 0x555555); const w = Math.min(0.42, 0.06 + name.length * 0.0155); ly = Math.max(y + 0.01, ly + 0.04);
      if (ly - y > 0.02) k.box(0.05, 0.004, 0.003, xL - 0.06, (y + ly) / 2, fz - 0.006, 0x777777, { rot: [0, 0, Math.atan2(ly - y, 0.05)] });
      k.label(name, w, 0.036, [xL - (0.07 + w / 2), ly, fz - 0.002], [0, PI, 0], { bg: '#f1e8d2', fg: /^(KAREN|LISA)/.test(name) ? '#4a5a8a' : '#2a2a2a', border: null, size: Math.round(0.026 * 512 / w) }); await step(); }
    wsign('x', fz + 0.012, -1, xL - 0.27, 2.2, 0.48, 0.07, 'DO NOT PAINT THIS DOOR FRAME. EVER. — NAN', { bg: '#fffaf0', fg: '#b71c1c', border: null, size: 46 }); }

  await step();
  // ======================================================== THE HALL
  { const x0 = iL(XHW, IT, 1), x1 = iL(XHE, IT, -1), z0 = iL(ZH, IT, 1), z1 = iL(ZF, WT, -1);
    // coat hooks by the front door, the shoe cabinet with the post on it, a mirror, the doormat
    instead(k, 'tl-coats', [x0 + 0.1 / 1.1, 0.74, -0.5, PI / 2], () => { k.box(0.025, 0.08, 0.6, x0 + 0.012, 1.72, -0.5, 0xd8d8d0); const COATS = [0x1a2a4a, 0x6a3a1a, 0x2a2a2a, 0x7a1a2a];
    COATS.forEach((col, i) => { const z = -0.74 + i * 0.16, L = 0.8 + (i % 2) * 0.12; const g = new THREE.CylinderGeometry(0.07, 0.13, L, 8); g.scale(0.7, 1, 1.2); k.parts.push(part(g, col, [x0 + 0.1, 1.66 - L / 2, z])); k.parts.push(part(sph(0.06, 8, 6), col, [x0 + 0.09, 1.68, z], [0, 0, 0], [1, 0.8, 1.3])); }); });
    k.blockers.push({ x0, x1: x0 + 0.24, z0: -0.84, z1: -0.22, y1: 1.8, hard: true }); out.coats = [{ x: x0 + 0.24, z: -0.53, nx: 1, nz: 0, w: 0.66, d: 0.24, y0: 0.72, y1: 1.72 }];      // (the coats: you don't walk, or look, through them... mostly: extras/wardrobe.js)
    { const cx = x1 - 0.26, cz = -0.62, F = frame(k, cx, cz, -PI / 2), OAKC = 0x6a4a2a, FAB = 0xc8bca8; await step();
      fixed('furniture', 'the hall stool', 4, () => {                      // the padded hall stool: sit on it to put your shoes on
      instead(k, 'tl-stool', [cx, 0, cz, -PI / 2], () => { for (const [lx, lz] of [[-0.24, -0.15], [0.24, -0.15], [-0.24, 0.15], [0.24, 0.15]]) { F.cy(0.022, 0.016, 0.16, lx, 0.08, lz, OAKC, 8); F.ball(0.025, lx, 0.16, lz, OAKC); }
      F.r(0.6, 0.06, 0.38, 0, 0.2, 0, OAKC, 0.02); F.r(0.62, 0.22, 0.4, 0, 0.33, 0, FAB, 0.07); F.r(0.6, 0.04, 0.38, 0, 0.45, 0, shade_(FAB, 1.04), 0.03);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) F.ball(0.012, -0.18 + i * 0.18, 0.468, -0.08 + j * 0.16, shade_(FAB, 0.7)); });
      F.block(0.62, 0.4, 0.47, { soft: true }); }); await step();      // (not a seat for the family: the open front door stands a foot in front of it, so anyone sat there had their knees at the door)
      loose('object', "Nan's shoes", 0.6, () => { for (const dz of [-0.08, 0.08]) { const r = [0, dz * 2, 0], sx = Math.sin(dz * 2), cs = Math.cos(dz * 2), at = (lz) => [cx - 0.02 + sx * lz, cz + dz + cs * lz];
        k.box(0.09, 0.03, 0.26, cx - 0.02, 0.015, cz + dz, 0x1a0e08, { rot: r }); k.box(0.085, 0.05, 0.12, ...((p) => [p[0], 0.055, p[1]])(at(0.07)), 0x2a1a10, { rot: r }); k.box(0.08, 0.035, 0.1, ...((p) => [p[0], 0.045, p[1]])(at(-0.06)), 0x2a1a10, { rot: r }); k.box(0.07, 0.008, 0.06, ...((p) => [p[0], 0.072, p[1]])(at(-0.01)), 0x3a2414, { rot: r }); } });
      Q.add(glassOf('hall', [x1 - 0.012, 1.5, cz + 0.07], -PI / 2, 0.42, 0.66), 0.42, 0.66, x1 - 0.012, 1.5, cz + 0.07, -PI / 2); if (!stand(k, 'tl-mirror-gilt', x1, 1.5, cz + 0.07, -PI / 2)) k.box(0.02, 0.72, 0.48, x1 - 0.01, 1.5, cz + 0.07, 0xc9a24a); }
    if (!stand(k, 'tl-hall-mat', 0, 0, z1 - 0.4)) { k.box(0.9, 0.012, 0.55, 0, 0.012, z1 - 0.4, 0x5a4a32); await step(); k.label('WIPE YOUR FEET', 0.65, 0.26, [0, 0.02, z1 - 0.4], [-PI / 2, 0, 0], { bg: '#5a4a32', fg: '#d8c8a0', border: null, size: 60 }); } await step();
    photo('x', z1, -1, -0.77, 1.5, 0.28, 0.24, ['karen', 'paul'], 'studio', 'Karen & Paul'); photo('x', z0, 1, -0.64, 1.6, 0.36, 0.3, ['lisa', 'michael'], 'beach', 'Lisa & Michael'); await step();
    wsign('x', z1, -1, -0.65, 2.2, 0.6, 0.1, 'SHUT THAT DOOR! WERE YOU BORN IN A BARN?', { bg: '#fff8e7', fg: '#222', border: null, size: 44 }); await step();
    pendant(0.0, -1.2, { light: 2.0 }); fl.string([x0 + 0.05, 2.3, z1 - 0.1], [x0 + 0.05, 2.3, z0 + 0.1], 18, { sag: 0.08 });
    paperChain(k, [x0 + 0.05, CEIL - 0.05, z0 + 0.05], [x1 - 0.05, CEIL - 0.05, z1 - 0.05], { sag: 0.22 }); await step(); }

  await step();
  // ======================================================== THE BATHROOM
  { const x0 = iL(XHE, IT, 1), x1 = iL(E, WT, -1), z0 = iL(ZH, IT, 1), z1 = iL(ZF, WT, -1), OAK = 0xc8a878, bx0 = x1 - 0.76;
    // the boxed-in bath: white bath, a tiled ledge, oak shaker panels with round chrome knobs below; it runs on under the tall oak cabinet
    instead(k, 'tk-bath', [bx0 + 0.38, 0, (z0 + z1) / 2, -PI / 2, { k: [1.1, 1, 1.1] }], () => {      // (the house is made a tenth bigger across the ground at the end: what's built in, wall to wall, is too)
    R(bx0, z0, x1, z1, 0.5, 0.25, 0xf4f4f2, { block: true, collide: true }); k.texBox(0.78, 0.06, z1 - z0, bx0 + 0.38 - 0.01, 0.53, (z0 + z1) / 2, surf('trav', 0.9, TX.travTex), { tile: 0.9, collide: true });
    R(bx0 + 0.08, z0 + 0.08, x1 - 0.05, z1 - 0.55, 0.012, 0.565, 0xfafafa); R(bx0 + 0.12, z0 + 0.12, x1 - 0.09, z1 - 0.6, 0.008, 0.57, 0xdde8ee);
    for (let i = 0; i < 3; i++) { const za = z0 + 0.04 + i * (z1 - z0 - 0.08) / 3, zb = za + (z1 - z0 - 0.08) / 3 - 0.03; k.box(0.02, 0.4, zb - za, bx0 - 0.01, 0.25, (za + zb) / 2, OAK); k.box(0.006, 0.28, zb - za - 0.12, bx0 - 0.022, 0.25, (za + zb) / 2, 0xbc9a6a); k.cyl(0.018, 0.018, 0.03, bx0 - 0.03, 0.27, (za + zb) / 2, CHROME, 10); }
    for (const z of [z0 + 0.05, z1 - 0.05]) k.cyl(0.018, 0.018, 0.08, x1 - 0.12, 0.6, z === z0 + 0.05 ? z0 + 0.12 : z0 + 0.22, CHROME, 8); });
    if (has('tk-bath')) hollowed(k, bx0 + 0.38 - 0.23, bx0 + 0.38 + 0.21, (z0 + z1) / 2 - 0.92, (z0 + z1) / 2 + 0.42, 0.145);
    // the striped frosted bath screen at the tap end
    { const sm = new THREE.MeshLambertMaterial({ map: stripeGlassTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide }), SCR = stand(k, 'tk-screen', bx0 + 0.04, 0.578, z0 + 0.42, -PI / 2, { k: [1.1, 1, 1.1] }); if (!SCR) Q.add(sm, 0.8, 1.45, bx0 + 0.04, 1.3, z0 + 0.42, PI / 2); C.late.push({ x0: bx0 + 0.01, x1: bx0 + 0.07, z0, z1: z0 + 0.84, y0: 0.57, y1: 2.03, hard: true, hung: true });      // (over the bath: your head stops at the glass)
      if (!SCR) k.box(0.02, 1.45, 0.02, bx0 + 0.04, 1.3, z0 + 0.02, CHROME); }
    // the tall oak shaker cabinet at the bath's end (on the ledge), toiletries along the ledge
    { const za = z1 - 0.45; instead(k, 'tl-oak-cab', [x1 - 0.205, 0.56, (za + z1) / 2, -PI / 2], () => hollow(k, 'z', x1, -1, za, z1, 0.56, 2.28, 0.41, { col: OAK, inside: 0xe8d8b8, shelves: [1.0, 1.42, 1.86], block: false })); k.colliders.push({ min: new THREE.Vector3(x1 - 0.42, 0.56, za), max: new THREE.Vector3(x1, 2.28, z1) }); C.late.push({ x0: x1 - 0.44, x1, z0: za - 0.02, z1, y0: 0.56, y1: 2.28, hard: true, hung: true });      // (on the bath's end: the head stops at its doors)
      for (const [y, kind, id] of [[0.578, 'towels', 'tl-towels'], [1.009, 'towels', 'tl-towels'], [1.429, 'toiletries', 'tl-toiletries-a'], [1.869, 'toiletries', 'tl-toiletries-b']]) shelf('z', za + 0.03, z1 - 0.03, y, x1 - 0.03, x1 - 0.38, kind, id, -PI / 2, 1); await step();
      for (const [y0, y1] of [[0.59, 1.37], [1.47, 2.25]]) doorRow(C.scene, out.doors = out.doors || [], 'z', x1 - 0.41, -1, za, z1, y0, y1, { n: 1, col: 0xd0b080, panel: 0xbc9a6a, knob: CHROME, name: 'the bathroom cabinet', model: 'tl-oak-door' }); }
    for (let i = 0; i < 5; i++) loose('object', ['the shampoo', 'the bubble bath', "Nan's Oil of Olay", 'the Radox', 'the Head & Shoulders'][i], 0.4, () => { const h = 0.12 + (i % 2) * 0.05, x = x1 - (has('tk-bath') ? 0.093 : 0.3), z = z1 - 0.56 - i * 0.085,      // (in a row along the ledge, clear of the cabinet)
      c = [0xf4f4f0, 0x2a6ab8, 0xf0c8d8, 0xff8a1a, 0x2e7d32][i];
      k.cyl(0.03, 0.035, h, x, 0.571 + h / 2, z, c, 10); k.cyl(0.018, 0.022, 0.03, x, 0.586 + h, z, i % 2 ? 0xf4f4f0 : 0x2a2a2a, 8); k.box(0.045, h * 0.5, 0.002, x, 0.571 + h * 0.45, z + 0.032, 0xfff8e8); });      // (standing on the bath's white top, 0.571)
    // the toilet on the left by the door, the little curved basin, towels, the bath mat
    await instead(k, 'tk-loo', [x0 + 0.312, 0, -0.62, PI / 2, { k: [1.05, 1, 1.05] }], async () => { const F = frame(k, x0 + 0.34, -0.62, PI / 2); F.cy(0.13, 0.11, 0.38, 0, 0.19, 0.05, 0xf8f8f6, 14); F.r(0.38, 0.06, 0.5, 0, 0.41, 0.05, 0xf8f8f6, 0.03); await step(); F.r(0.42, 0.36, 0.18, 0, 0.62, -0.25, 0xf8f8f6, 0.03); F.b(0.05, 0.02, 0.05, 0.12, 0.81, -0.25, CHROME); F.block(0.42, 0.7, 0.8, { soft: true }); });
    { const bxp = 2.5, bz = z0, top = 0.86; instead(k, 'tk-basin', [bxp, 0.41, bz + 0.139, 0, { k: [1.05, 1, 1.05] }], () => { const g = new THREE.CylinderGeometry(0.24, 0.2, 0.15, 24, 1, false, -PI / 2, PI); g.scale(1, 1, 1.15); k.parts.push(part(g, 0xfafafa, [bxp, top - 0.075, bz]));
      { const c = new THREE.CircleGeometry(0.2, 20, 0, PI); c.rotateX(-PI / 2); c.scale(1, 1, 1.12); k.parts.push(part(c, 0xfdfdfd, [bxp, top + 0.001, bz + 0.002])); }
      { const b = new THREE.SphereGeometry(0.15, 16, 8, 0, PI * 2, PI / 2, PI / 2); b.scale(1, 0.55, 0.85); k.parts.push(part(b, 0xe8eef0, [bxp, top + 0.002, bz + 0.13])); }
      k.box(0.5, 0.15, 0.02, bxp, top - 0.075, bz + 0.01, 0xf6f6f6);                                                                          // its back, flat on the tiles
      { const p2 = new THREE.CylinderGeometry(0.1, 0.075, 0.3, 14, 1, false, -PI / 2, PI); k.parts.push(part(p2, 0xfafafa, [bxp, top - 0.3, bz])); }   // the half pedestal over the trap
      k.cyl(0.018, 0.022, 0.12, bxp, top + 0.06, bz + 0.055, CHROME, 10); { const sp = new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8); sp.rotateX(PI / 2); k.parts.push(part(sp, CHROME, [bxp, top + 0.11, bz + 0.1])); } k.box(0.08, 0.012, 0.02, bxp, top + 0.125, bz + 0.05, CHROME, { rot: [0, 0.4, 0] });
      k.cyl(0.05, 0.04, 0.012, bxp + 0.15, top + 0.006, bz + 0.05, 0xf4f4f2, 12); { const g = new THREE.SphereGeometry(0.035, 10, 6); g.scale(1, 0.45, 0.7); k.parts.push(part(g, 0xf0c8d8, [bxp + 0.15, top + 0.025, bz + 0.05])); } k.cyl(0.025, 0.025, 0.1, bxp - 0.15, top + 0.05, bz + 0.05, 0x2a6ab8, 8); });
      Q.add(glassOf('bath', [bxp, 1.52, bz + 0.016], 0, 0.46, 0.6), 0.46, 0.6, bxp, 1.52, bz + 0.016, 0); if (!stand(k, 'tl-bath-mirror', bxp, 1.52, bz)) { k.box(0.5, 0.64, 0.02, bxp, 1.52, bz + 0.008, 0xd8dce0); k.box(0.44, 0.03, 0.1, bxp, 1.2, bz + 0.05, 0xf4f4f2); }   // the mirror over it, a glass shelf
      k.blockers.push({ x0: bxp - 0.25, x1: bxp + 0.25, z0: bz, z1: bz + 0.3, y1: 0.9, soft: true }); k.colliders.push({ min: new THREE.Vector3(bxp - 0.22, top - 0.16, bz), max: new THREE.Vector3(bxp + 0.22, top, bz + 0.25) }); }
    fluffyMat(k, 0.5, 0.022, 0.8, bx0 - 0.4, 0.012, -1.1, 0xe8dcc8);
    if (!stand(k, 'tl-towel-beige', 1.45, 1.15, z1 - 0.05, PI)) { const g = new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6); g.rotateZ(PI / 2); k.parts.push(part(g, CHROME, [1.45, 1.15, z1 - 0.05])); for (const dx of [-0.25, 0.25]) k.box(0.02, 0.02, 0.05, 1.45 + dx, 1.15, z1 - 0.025, CHROME); k.box(0.45, 0.5, 0.06, 1.45, 0.92, z1 - 0.06, 0xe8d8c0); }   // the towel rail on the front wall (not in the doorway)
    stand(k, 'tl-loo-roll', x0 + 0.62, 0.74, z1 - 0.068, PI);
    if (!dome((x0 + x1) / 2, -1.2, 0xfff6e8)) { k.cyl(0.1, 0.12, 0.08, (x0 + x1) / 2, CEIL - 0.04, -1.2, 0xf8f8f4, 14); k.lamp((x0 + x1) / 2, CEIL - 0.09, -1.2, 0xfff6e8, 0.05); } k.light((x0 + x1) / 2, 2.0, -1.2, 0xfff4e8, 2.0, 5);
    tinsel(k, [x0 + 0.1, 2.3, z0 + 0.04], [bx0 - 0.1, 2.3, z0 + 0.04], 0xe8c040, { sag: 0.1 }); await step();
    wsign('x', z0, 1, 1.9, 1.6, 0.34, 0.12, 'PLEASE DO NOT USE THE GUEST SOAP.', { bg: '#e8f4f8', fg: '#1a3a5a', border: null, size: 44 });
    k.spawns.push(has('tk-bath') ? new THREE.Vector3(bx0 + 0.17, 0.62, z1 - 0.2) : new THREE.Vector3(bx0 + 0.3, 0.62, z1 - 0.7)); }

  await step();
  // ======================================================== THE UTILITY (where Nan does her sewing: everyone's trousers taken up)
  { const x0 = iL(W, WT, 1), x1 = iL(XDK, IT, -1), z0 = iL(ZDU, IT, 1), z1 = iL(ZS, IT, -1), WX = x1 - 0.6;
    // the worktops: right round the room from the window (left) to the far wall (right), cupboards under, wall cupboards over
    // (the washing machine and the dryer stand in gaps in the runs, under the worktop: the cupboards stop either side of them)
    const WA = z0 + 0.35, DA = x0 + 0.95, topRun = (axis, f, dir, a0, a1, dep = 0.6) => axis === 'x' ? tb(GRAN, a1 - a0 + 0.02, 0.04, dep + 0.03, (a0 + a1) / 2, 0.9, f + dir * (dep + 0.03) / 2, 0.6, { collide: true, nose: true }) : tb(GRAN, dep + 0.03, 0.04, a1 - a0 + 0.02, f + dir * (dep + 0.03) / 2, 0.9, (a0 + a1) / 2, 0.6, { collide: true, nose: true });
    run('x', z1, -1, x0, DA - 0.31, { dep: 0.6, skipTop: true, what: [['tk-undersink'], ['tk-laundry']] }); await step(); run('x', z1, -1, DA + 0.31, x1, { dep: 0.6, skipTop: true, what: [['tk-canisters', 'tk-roasters', 'tk-mixing', 'tk-pans'], ['tk-sewshelf', 'tk-linen', 'tk-tins', 'tk-baking']] }); await step(); topRun('x', z1, -1, x0, x1);      // along the back wall
    run('z', x0, 1, -7.62, z1 - 0.6, { dep: 0.6, what: [['tk-casserole'], ['tk-laundry']] }); await step();                                        // under the window (clear of the door's swing)
    run('z', x1, -1, WA + 0.31, z1 - 0.6, { dep: 0.6, skipTop: true, what: [['tk-laundry', 'tk-frypans'], ['tk-undersink', 'tk-linen']] }); topRun('z', x1, -1, z0, z1 - 0.6); await step();      // down the right-hand wall
    wallUnit('x', z1, -1, x0 + 0.62, x1, 1.45, 2.2, 0.32, [['tk-sewshelf', 'tk-glasses', 'tk-plates', 'tk-linen', 'tk-teaset', 'tk-bowls'], ['tk-canisters', 'tk-packets', 'tk-cereal', 'tk-sauces', 'tk-tins']]); await step(); wallUnit('z', x1, -1, z0, z1 - 0.32, 1.45, 2.2, 0.32, [['tk-laundry', 'tk-undersink', 'tk-mugs'], ['tk-tins', 'tk-brews', 'tk-baking']]); await step();
    // the WASHING MACHINE (under the right-hand worktop, nearest the door) and the TUMBLE DRYER (under the back worktop, at the far end)
    const appliance = (axis, f, dir, a, label, drum = 0x9ab0c0) => instead(k, label.startsWith('WASH') ? 'washing-machine' : 'tumble-dryer', [axis === 'x' ? a : f + dir * 0.33, 0, axis === 'x' ? f + dir * 0.33 : a, axis === 'x' ? (dir > 0 ? 0 : PI) : dir * PI / 2, { k: [1.05, 1, 1.1] }], () => { { const fa = f, fb = f + dir * 0.65; k.blockers.push(axis === 'x' ? { x0: a - 0.3, x1: a + 0.3, z0: Math.min(fa, fb), z1: Math.max(fa, fb), y1: 0.88, hard: true } : { x0: Math.min(fa, fb), x1: Math.max(fa, fb), z0: a - 0.3, z1: a + 0.3, y1: 0.88, hard: true }); }      // (its gap in the worktop run: solid, like the cupboards either side)
      const P = (o, y) => axis === 'x' ? [a, y, f + dir * o] : [f + dir * o, y, a], B = (w, h, d, o, y, cl) => { const [x, yy, z] = P(o, y); axis === 'x' ? k.box(w, h, d, x, yy, z, cl) : k.box(d, h, w, x, yy, z, cl); };
      B(0.59, 0.84, 0.6, 0.315, 0.43, 0xeeeeec); B(0.59, 0.84, 0.03, 0.63, 0.43, 0xf8f8f6); B(0.59, 0.1, 0.005, 0.648, 0.78, 0xe8e8e8); { const [x, y, z] = P(0.648, 0.42); const d = new THREE.CircleGeometry(0.16, 20); if (axis !== 'x') d.rotateY(dir > 0 ? PI / 2 : -PI / 2); else if (dir < 0) d.rotateY(PI); k.parts.push(part(d, 0x8a9098, [x, y, z]));      // the drum (washing in it), and the porthole door: it opens
        for (let i = 0; i < 7; i++) { const an = i * 0.9, r = 0.04 + (i % 3) * 0.035, [cx, cy, cz] = P(0.652, 0.42 + Math.sin(an) * r), g = new THREE.SphereGeometry(0.045, 8, 6); g.scale(1, 0.7, 0.35); if (axis !== 'x') g.rotateY(PI / 2); k.parts.push(part(g, [0xc62828, 0xf4f0e6, 0x2a3a5a, 0xe8b8c8, 0x6a8ab8][i % 5], [cx + (axis === 'x' ? Math.cos(an) * r : 0), cy, cz + (axis === 'x' ? 0 : Math.cos(an) * r)])); }
        const hinge = axis === 'x' ? [a - 0.205, 0.215, f + dir * 0.67] : [f + dir * 0.67, 0.215, a - 0.205];
        out.doors = out.doors || []; out.doors.push(cabDoor(C.scene, { name: label.startsWith('WASH') ? 'the washing machine' : 'the tumble dryer', hinge, along: axis === 'x' ? [1, 0] : [0, 1], out: axis === 'x' ? [0, dir] : [dir, 0], w: 0.41, h: 0.41, t: 0.03, open: 1.8, handleAt: [0.38, 0.205, 0.04],
          build: (add, fz) => { add(new THREE.TorusGeometry(0.17, 0.035, 8, 24), 0xd8dadc, [0.205, 0.205, 0]); const gd = new THREE.CircleGeometry(0.15, 20); if (fz < 0) gd.rotateY(PI); add(gd, 0x3a4a54, [0.205, 0.205, fz * 0.008]); add(new THREE.BoxGeometry(0.03, 0.08, 0.03), 0xc8c8cc, [0.38, 0.205, fz * 0.02]); } }));
        { const d = out.doors[out.doors.length - 1], m = buildThing(label.startsWith('WASH') ? 'washer-door' : 'dryer-door'); d.group.userData.stays = true; if (m) { const o = d.group.children[0]; d.group.remove(o); o.geometry.dispose(); m.position.set(0.205, 0, -d.fz * 0.0245); m.scale.x = 1.05 / 1.1; m.rotation.y = d.fz < 0 ? PI : 0; m.traverse(q => { if (q.isMesh) q.receiveShadow = !q.material.transparent; }); d.group.add(m); } } }      // (the remade door, on the same hinge)
      { const [x, y, z] = P(0.652, 0.78); axis === 'x' ? k.cyl(0.025, 0.025, 0.02, x + 0.18, y, z, 0xc8c8cc, 12) : k.cyl(0.025, 0.025, 0.02, x, y, z + 0.18, 0xc8c8cc, 12); }
      { const [x, y, z] = P(0.652, 0.79); k.label(label, 0.2, 0.04, [axis === 'x' ? x - 0.12 : x, y, axis === 'x' ? z : z - 0.12], [0, axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), 0], { bg: '#e8e8e8', fg: '#333', border: null, size: 60 }); } });
    appliance('z', x1, -1, WA, 'WASHER  40°'); await step();
    appliance('x', z1, -1, DA, 'DRYER', 0x6a7078); await step();
    // THE SEWING MACHINE out on the back worktop: fabric, the pin cushion, cotton reels, the scissors, a tape measure, the pile of alterations
    { const sx = -5.7, sz = z1 - 0.3, y = 0.92; instead(k, 'sewing-machine', [sx, y, sz, PI], () => { k.box(0.42, 0.06, 0.2, sx, y + 0.03, sz, 0xf4f2ec); k.box(0.1, 0.24, 0.18, sx + 0.16, y + 0.18, sz, 0xf4f2ec); k.box(0.34, 0.09, 0.14, sx + 0.02, y + 0.3, sz, 0xf4f2ec); k.box(0.06, 0.12, 0.08, sx - 0.15, y + 0.2, sz, 0xf4f2ec);
      { const g = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14); g.rotateZ(PI / 2); k.parts.push(part(g, 0xc8c8cc, [sx + 0.22, y + 0.24, sz])); }
      k.cyl(0.004, 0.004, 0.08, sx - 0.15, y + 0.11, sz, 0xc8c8cc, 4); k.box(0.3, 0.004, 0.012, sx + 0.02, y + 0.35, sz + 0.07, 0xc62828); k.label('SINGER-ISH', 0.12, 0.03, [sx + 0.02, y + 0.31, sz + 0.075], [0, 0, 0], { bg: '#f4f2ec', fg: '#8a1a1a', border: null, size: 60 }); }); await step();
      if (!has('sewing-machine')) { k.box(0.5, 0.004, 0.36, sx - 0.05, y + 0.062, sz + 0.02, 0x2a4a8a, { rot: [0, 0.15, 0] }); k.box(0.3, 0.12, 0.2, sx - 0.05, y - 0.02, sz + 0.2, 0x2a4a8a, { rot: [0.3, 0.15, 0] }); }   // the fabric under the foot, falling off the front
      loose('object', 'the pin cushion', 0.1, () => { k.parts.push(part(new THREE.SphereGeometry(0.045, 10, 6, 0, PI * 2, 0, PI / 2), 0xc62828, [sx + 0.4, y, sz + 0.05])); for (let i = 0; i < 7; i++) k.cyl(0.002, 0.002, 0.03, sx + 0.4 + Math.cos(i) * 0.025, y + 0.04, sz + 0.05 + Math.sin(i) * 0.025, [0xffd400, 0x2a6ab8, 0x2e7d32][i % 3], 4); });
      for (let i = 0; i < 6; i++) loose('object', 'a cotton reel', 0.03, () => { k.cyl(0.016, 0.016, 0.04, sx + 0.52 + (i % 3) * 0.045, y + 0.02, sz - 0.05 + Math.floor(i / 3) * 0.05, [0xc62828, 0x1e5aa8, 0x2e7d32, 0xf4f4f4, 0x1a1a1a, 0xe8b8c8][i], 10); k.cyl(0.02, 0.02, 0.005, sx + 0.52 + (i % 3) * 0.045, y + 0.042, sz - 0.05 + Math.floor(i / 3) * 0.05, 0xe8d8b0, 10); });
      loose('object', 'the sewing scissors', 0.1, () => { for (const s2 of [-1, 1]) k.box(0.12, 0.006, 0.02, sx - 0.42, y + 0.004, sz + 0.1 + s2 * 0.015, 0x2a2a2a, { rot: [0, s2 * 0.2, 0] }); k.cyl(0.025, 0.025, 0.008, sx - 0.33, y + 0.004, sz + 0.1, 0xd01828, 10); k.cyl(0.025, 0.025, 0.008, sx - 0.33, y + 0.004, sz + 0.13, 0xd01828, 10); });
      loose('object', 'the tape measure', 0.1, () => { const g = new THREE.CylinderGeometry(0.035, 0.035, 0.02, 14); k.parts.push(part(g, 0xffd400, [sx - 0.62, y + 0.01, sz])); k.box(0.3, 0.002, 0.016, sx - 0.8, y + 0.002, sz + 0.02, 0xffd400, { rot: [0, 0.3, 0] }); });
      await instead(k, 'tk-alter', [sx + 1.05, y, sz, PI], async () => {      for (let i = 0; i < 4; i++) { k.box(0.32, 0.03, 0.24, sx + 1.05, y + 0.015 + i * 0.03, sz, [0x2a3a5a, 0x3a3a3a, 0x5a4a3a, 0x2a2a2a][i], { rot: [0, (i % 2) * 0.12, 0] }); await step(); } });
      k.label("NAN'S ALTERATIONS\nPAUL: TROUSERS UP 1\"\nMICHAEL: BUTTON (AGAIN)\nJIMMY: LET DOWN ALL OF THEM", 0.2, 0.17, [sx + 1.05, y + (has('tk-alter') ? 0.1245 : 0.135), sz + 0.02], [-PI / 2, 0, PI + 0.1], { bg: '#fffbe8', fg: '#1a3aa8', border: null, size: 40 }); await step();
      k.spawns.push(new THREE.Vector3(sx + 0.75, y + 0.06, sz)); }
    // folded clothes in piles on the right-hand worktop (done, ready to go back), an iron on its heel
    for (let p2 = 0; p2 < 3; p2++) for (let i = 0; i < 4 + p2; i++) loose('soft', ['a folded shirt', 'a pair of trousers', 'a folded jumper', 'a folded shirt', 'a pair of trousers', 'a cardigan'][(i + p2 * 2) % 6], 0.3, () => k.box(0.3, 0.035, 0.26, x1 - 0.3, 0.935 + i * 0.035, -7.9 + p2 * 0.42, [0xf4f4f0, 0x2a3a5a, 0xc62828, 0x6a8ab8, 0x3a3a3a, 0xe8d8b8][(i + p2 * 2) % 6], { rot: [0, (i % 2) * 0.08, 0] }));      // (each one its own)
    k.label("DONE. COLLECT YOUR OWN. — NAN", 0.22, 0.06, [x1 - 0.015, 1.28, -7.9], [0, -PI / 2, 0], { bg: '#fffbe8', fg: '#c62828', border: null, size: 44 }); await step();
    instead(k, 'iron', [x0 + 0.3, 0.921, -7.3, 1.9], () => { k.box(0.12, 0.13, 0.24, x0 + 0.3, 0.99, -7.3, 0x8a1a8a, { rot: [0, 0.4, 0] }); k.box(0.1, 0.012, 0.22, x0 + 0.3, 0.93, -7.3, 0xc0c0c8, { rot: [0, 0.4, 0] }); });
    if (!stand(k, 'tk-strip', (x0 + x1) / 2, CEIL - 0.002, (z0 + z1) / 2)) k.box(0.6, 0.05, 0.12, (x0 + x1) / 2, CEIL - 0.03, (z0 + z1) / 2, 0xf4f4f4); k.halo((x0 + x1) / 2, CEIL - 0.08, (z0 + z1) / 2, 0.6, 0xe8f0ff); k.light((x0 + x1) / 2, 2.0, (z0 + z1) / 2, 0xf4f4ff, 2.0, 5);
    for (const v of [[-4.8, 0.98, z1 - 0.3], [x1 - 0.3, 0.98, -7.0]]) k.spawns.push(new THREE.Vector3(...v)); }

  await step();
  // ======================================================== GRANDAD'S OFFICE (Robert Cook)
  { const x0 = iL(W, WT, 1), x1 = iL(LW, IT, -1), z0 = iL(ZS, IT, 1), z1 = iL(ZST, WT, -1), DK = 0x7a5232, DH = 0.74;
    // the corner desk (an L along the back and the left wall), the PC, the monitor, the keyboard, his desk lamp, his files
    const TEN = { k: [1.1, 1, 1.1] }, q = 1 / 1.1;      // (the house is made a tenth bigger across the ground at the end: the desk with it, but not what's on it)
    instead(k, 'gd-desk', [x0 + 0.775, 0, z0 + 0.775, 0, TEN], () => { R(x0, z0, x0 + 1.55, z0 + 0.65, 0.03, DH - 0.015, DK, { collide: true }); R(x0, z0 + 0.65, x0 + 0.65, z0 + 1.55, 0.03, DH - 0.015, DK, { collide: true });
    R(x0 + 1.15, z0 + 0.02, x0 + 1.55, z0 + 0.63, DH - 0.03, (DH - 0.03) / 2, 0x6a4628); for (let i = 0; i < 3; i++) { k.box(0.38, 0.2, 0.012, x0 + 1.35, 0.14 + i * 0.23, z0 + 0.64, 0x7a5232); k.box(0.1, 0.015, 0.015, x0 + 1.35, 0.2 + i * 0.23, z0 + 0.652, BRASS); }
    for (const [x, z] of [[x0 + 0.03, z0 + 1.52], [x0 + 0.62, z0 + 1.52], [x0 + 0.62, z0 + 0.68]]) R(x - 0.025, z - 0.025, x + 0.025, z + 0.025, DH - 0.03, (DH - 0.03) / 2, 0x4a3018); });
    k.blockers.push({ x0, x1: x0 + 1.55, z0, z1: z0 + 0.65, y1: DH }, { x0, x1: x0 + 0.65, z0: z0 + 0.65, z1: z0 + 1.55, y1: DH });
    const mx = x0 + 0.45, mz = z0 + 0.45, my = Math.atan2(1, 1) + PI / 4 * 0;          // the monitor in the corner, angled out
    await instead(k, 'gd-computer', [x0 + 0.41 * q, DH, z0 + 0.41 * q, PI / 4], async () => { k.box(0.56, 0.36, 0.04, mx, DH + 0.32, mz, 0x111112, { rot: [0, PI / 4 + PI, 0] }); k.box(0.52, 0.32, 0.005, mx + 0.016, DH + 0.32, mz + 0.016, 0x2a4a7a, { rot: [0, PI / 4 + PI, 0] }); k.box(0.05, 0.14, 0.05, mx - 0.02, DH + 0.08, mz - 0.02, 0x111112); k.box(0.22, 0.012, 0.16, mx - 0.02, DH + 0.01, mz - 0.02, 0x111112); my;
    k.label('SOLITAIRE — HIGH SCORE: R. COOK', 0.4, 0.06, [mx + 0.02, DH + 0.42, mz + 0.02], [0, PI / 4, 0], { bg: '#1a6a2a', fg: '#fff', border: null, size: 44, glow: true }); await step();
    k.box(0.44, 0.02, 0.15, mx + 0.25, DH + 0.01, mz + 0.25, 0x1a1a1a, { rot: [0, PI / 4, 0] }); k.box(0.07, 0.02, 0.11, mx + 0.45, DH + 0.01, mz + 0.05, 0x1a1a1a);
    k.box(0.2, 0.45, 0.45, x0 + 1.35, 0.25, z0 + 0.35, 0x222224); });
    if (!has('gd-desk')) k.lamp(x0 + 1.25 + 0.0, 0.4, z0 + 0.58, 0x40a0ff, 0.006, false);    // the PC under the desk
    if (has('gd-computer')) k.label('SOLITAIRE — HIGH SCORE: R. COOK', 0.286 * q, 0.215, [x0 + 0.5217 * q, DH + 0.3385, z0 + 0.5217 * q], [0, PI / 4, 0], { tex: solitaireTex(), glow: true });      // (his game, still on the screen)
    loose('furniture', "Grandad's desk lamp", 1.5, () => { k.cyl(0.07, 0.08, 0.02, x0 + 1.4, DH + 0.01, z0 + 0.15, 0x2a2a2a, 12); stickLamp(k, x0 + 1.4, DH, z0 + 0.15); });
    await instead(k, 'gd-files', [x0 + 1.13, DH, z0 + 0.15, 0], async () => { for (let i = 0; i < 5; i++) { k.box(0.06, 0.3, 0.24, x0 + 1.0 + i * 0.065, DH + 0.15, z0 + 0.15, [0x1e3a6a, 0x8a1a1a, 0x2a5a2a, 0x1a1a1a, 0x6a4a1a][i]); await step(); }
    k.label('FILES: CAR. HOUSE. PENSION. "IMPORTANT". JOAN — DO NOT THROW AWAY.', 0.3, 0.07, [x0 + 1.13, DH + 0.15, z0 + 0.275], [0, 0, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 40 }); await step(); });
    // his mug and his brass nameplate
    loose('object', "Grandad's mug", 0.3, () => { k.cyl(0.04, 0.035, 0.1, x0 + 0.3, DH + 0.05, z0 + 1.2, 0xf4f4f0, 12); k.label('GRANDAD', 0.08, 0.03, [x0 + 0.342, DH + 0.06, z0 + 1.2], [0, PI / 2, 0], { bg: '#f4f4f0', fg: '#1e3a6a', border: null, size: 60 }); });
    instead(k, 'gd-nameplate', [x0 + 0.42, DH, z0 + 1.4, PI / 2], () => { k.box(0.26, 0.06, 0.05, x0 + 0.42, DH + 0.03, z0 + 1.4, 0x3a2a1a, { rot: [0, PI / 2, 0] }); k.label('ROBERT COOK', 0.24, 0.045, [x0 + 0.449, DH + 0.032, z0 + 1.4], [0, PI / 2, 0], { bg: '#c9a24a', fg: '#2a1a08', border: null, size: 60 }); }); await step();
    // his chair
    fixed('furniture', "Grandad's desk chair", 9, () => { const cx = x0 + 1.0, cz = z0 + 1.05, F = frame(k, cx, cz, -PI * 0.75); instead(k, 'gd-chair', [cx, 0, cz, -PI * 0.75], () => { F.cy(0.03, 0.03, 0.38, 0, 0.22, 0, 0x2a2a2a, 8); for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5; F.b(0.3, 0.03, 0.04, Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14, 0x1a1a1a, [0, -a, 0]); }
      F.r(0.5, 0.08, 0.48, 0, 0.46, 0, 0x1a1a1c, 0.04); F.r(0.48, 0.6, 0.08, 0, 0.82, -0.24, 0x1a1a1c, 0.04, [-0.1, 0, 0]); for (const sx of [-1, 1]) F.b(0.05, 0.2, 0.3, sx * 0.25, 0.6, 0, 0x2a2a2a); });
      F.block(0.6, 0.6, 1.1, { soft: true }); k.seats.push({ x: cx + Math.sin(-PI * 0.75) * 0.05, z: cz + Math.cos(-PI * 0.75) * 0.05, yaw: -PI * 0.75, h: 0.52 }); });
    // the bookcase by the door, the filing cabinet in the corner, the big bevelled mirror, his photo
    { const xa = x1 - 0.34, za = -4.85, zb = -3.85;      // (open-fronted: a back, two sides and a top, so his books show)
      const BK = ['tl-books-a', 'tl-books-b', 'tl-books-c', 'tl-books-d'], CASE = has(['tl-bookcase', ...BK]); instead(k, ['tl-bookcase', ...BK], [[xa + 0.17, 0, (za + zb) / 2, -PI / 2], ...[3, 2, 1, 0].map(i => [xa + 0.17, 0.0625 + i * 0.36, (za + zb) / 2, -PI / 2])], () => {
      k.box(0.02, 1.8, zb - za, x1 - 0.01, 0.9, (za + zb) / 2, DK); for (const z of [za + 0.01, zb - 0.01]) k.box(0.34, 1.8, 0.02, xa + 0.17, 0.9, z, DK); k.box(0.34, 0.03, zb - za, xa + 0.17, 1.785, (za + zb) / 2, DK); for (let i = 0; i < 5; i++) { const y = 0.05 + i * 0.36; k.box(0.32, 0.025, zb - za - 0.04, xa + 0.16, y, (za + zb) / 2, 0x6a4628);
      if (i < 4) for (let j = 0; j < 14; j++) { const h = 0.22 + rnd() * 0.08; k.box(0.22, h, 0.05, xa + 0.13, y + 0.015 + h / 2, za + 0.06 + j * 0.065, [0x1e3a6a, 0x8a1a1a, 0x2a5a2a, 0xe8d8b0, 0x5a3a1a, 0x1a1a1a][(i * 3 + j) % 6]); } } });
      k.colliders.push({ min: new THREE.Vector3(xa, 0, za), max: new THREE.Vector3(x1, 1.8, zb) }); k.blockers.push({ x0: xa, x1, z0: za, z1: zb, y1: 1.8 }); await step();
      k.label('ATLAS OF BRITAIN · DIY MANUAL (1978) · THE AA BOOK OF THE ROAD · WISDEN', 0.5, 0.06, [xa - 0.01, 1.72, (za + zb) / 2], [0, -PI / 2, 0], { bg: '#e8d8b0', fg: '#3a2a1a', border: null, size: 40 }); await step(); }
    instead(k, 'tl-filing', [x0 + 0.23, 0, z1 - 0.25, PI / 2], () => { R(x0, z1 - 0.5, x0 + 0.46, z1, 1.0, 0.5, 0x8a8c90, { block: true, collide: true }); for (let i = 0; i < 3; i++) { k.box(0.012, 0.28, 0.42, x0 + 0.466, 0.18 + i * 0.32, z1 - 0.25, 0x9a9ca0); k.box(0.015, 0.03, 0.12, x0 + 0.48, 0.28 + i * 0.32, z1 - 0.25, 0x5a5c60); } });
    { const mz = -4.2; Q.add(glassOf('study', [x0 + 0.03, 1.6, mz], PI / 2, 1.0, 0.72), 1.0, 0.72, x0 + 0.03, 1.6, mz, PI / 2); if (!stand(k, 'tl-mirror-bevel', x0 + 0.02 / 1.1, 1.6, mz, PI / 2)) for (const [w, h, dy, dz] of [[0.06, 0.86, 0, -0.56], [0.06, 0.86, 0, 0.56], [0.06, 0.06, 0.4, 0], [0.06, 0.06, -0.4, 0]]) k.box(0.03, dz ? h : 0.08, dz ? 0.1 : 1.2, x0 + 0.02, 1.6 + dy, mz + dz, 0xd8dee4); }
    standPhoto(x0 + 0.25, DH, z0 + 0.95, PI / 2, 0.2, 0.16, ['joan'], 'beach', 'Joan · Canvey, 1972 (on his desk for fifty years)', 0x8a6a3a); await step();
    wsign('x', z0, 1, x0 + 0.75, 1.45, 0.62, 0.3, "GRANDAD'S OFFICE\nROBERT COOK\nPLEASE DON'T MOVE ANYTHING.\nHE KNEW WHERE EVERYTHING WAS.", { bg: '#f4ecd8', fg: '#2a1a08', border: '#8a6a3a', size: 44, board: 0x7a5232 }); await step();
    pendant((x0 + x1) / 2 + 0.3, (z0 + z1) / 2, { light: 2.0 });
    { const za = WIN.study.a0 - 0.3, zb = WIN.study.a1 + 0.3; for (const [x, s] of [[za + 0.15, 1], [zb - 0.15, -1]]) { if (!stand(k, 'tl-curtain-check', x - s * 0.02, 2.195, z1 - 0.14, PI)) k.texBox(0.36, 1.95, 0.05, x - s * 0.02, 1.22, z1 - 0.14, TX.checkTex(), { tile: 0.5 }); C.late.push({ x0: x - s * 0.02 - 0.2, x1: x - s * 0.02 + 0.2, z0: z1 - 0.19, z1, y0: 0.25, y1: 2.25, hard: true, hung: true }); } if (!stand(k, 'tl-pole', (za + zb) / 2, 2.22, z1 - 0.13, PI, { k: [(zb - za) * 1.1 / 2.4, 1, 1.1] })) { const g = new THREE.CylinderGeometry(0.015, 0.015, zb - za, 8); g.rotateZ(PI / 2); k.parts.push(part(g, CHROME, [(za + zb) / 2, 2.22, z1 - 0.13])); } }
    k.spawns.push(new THREE.Vector3(x0 + 0.95, DH + 0.06, z0 + 0.3)); }

  await step();
  // ======================================================== THE CONSERVATORY: the quartz dining table, laid for nine
  const TB = { x: -5.81, z: -10.98, w: 1.0, d: 2.2, h: 0.76 };
  { if (!stand(k, 'tw-table', TB.x, 0, TB.z)) { const TT = TX.travMarbleTex(), tm = new THREE.MeshPhongMaterial({ map: TT, shininess: 110, specular: 0x9a9286 }); await step(); TT.wrapS = TT.wrapT = THREE.RepeatWrapping;
    const slab = (w, h, d, y, uvs = 1) => { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvs, uv.getY(i) * uvs * 2); const m = new THREE.Mesh(g, tm); m.position.set(TB.x, y, TB.z); C.scene.add(m); return m; };
    slab(TB.w, 0.035, TB.d, TB.h - 0.0175); slab(TB.w - 0.05, 0.025, TB.d - 0.05, TB.h - 0.047);                      // the thick top with its bevelled edge
    for (const s2 of [-1, 1]) { const m = slab(0.34, TB.h - 0.07, 0.62, (TB.h - 0.07) / 2, 0.5); m.position.z = TB.z + s2 * 0.58; const b = slab(0.42, 0.04, 0.7, 0.02, 0.5); b.position.z = TB.z + s2 * 0.58; } }   // the stone pedestals
    k.colliders.push({ min: new THREE.Vector3(TB.x - TB.w / 2, TB.h - 0.06, TB.z - TB.d / 2), max: new THREE.Vector3(TB.x + TB.w / 2, TB.h, TB.z + TB.d / 2) }); k.blockers.push({ x0: TB.x - TB.w / 2, x1: TB.x + TB.w / 2, z0: TB.z - TB.d / 2, z1: TB.z + TB.d / 2, y1: TB.h }); }
  await step();
  const dinnerSeats = []; m0 = seatMark();
  for (let i = 0; i < 4; i++) { const z = TB.z - 0.78 + i * 0.52; for (const sd of [-1, 1]) fixed('furniture', 'a dining chair', 5, () => instead(k, 'tw-chair', [TB.x + sd * (TB.w / 2 + 0.3), 0, z, sd * PI / 2 + PI], () => k.chair(TB.x + sd * (TB.w / 2 + 0.3), z, sd * PI / 2, 0xe8e4dc, 0x8a8a90))); }
  fixed('furniture', "Nan's carver", 6, () => instead(k, 'tw-carver', [TB.x, 0, TB.z + TB.d / 2 + 0.32, PI], () => k.chair(TB.x, TB.z + TB.d / 2 + 0.32, 0, 0x5a3a22, 0xc62828)));                       // the carver at the end (Nan's)
  dinnerSeats.push(...take(m0)); await step();
  { const CRACK = [0xc62828, 0x2e7d32, 0xd4af37, 0x1e5aa8, 0x8e24aa, 0xc0c0c8];
    dinnerSeats.forEach((s, i) => { const fx2 = Math.sin(s.yaw), fz2 = Math.cos(s.yaw), LAID = has(['xm-setting-tw', 'xm-crown-' + (i % 5 + 1), 'xm-glasses-red']), IN = LAID ? (i === dinnerSeats.length - 1 ? 0.445 : 0.43) : 0.4, px = s.x + fx2 * IN, pz = s.z + fz2 * IN, rx = fz2, rz = -fx2;
      // (each place from the side you sit: a woven mat, the plate and napkin with a paper hat on, the fork on the left, the knife and spoon on the right, a glass of red and one of water)
      if (LAID) { const you = Math.atan2(fx2, fz2) + PI, SC = k.sc || 1; stand(k, 'xm-setting-tw', px, TB.h, pz, you); stand(k, 'xm-crown-' + (i % 5 + 1), px, TB.h + 0.0137, pz, you + i * 1.7); stand(k, 'xm-glasses-red', px + (-rx * 0.187 + fx2 * 0.115) / SC, TB.h, pz + (-rz * 0.187 + fz2 * 0.115) / SC, you); }
      else { k.cyl(0.12, 0.1, 0.012, px, TB.h + 0.006, pz, 0xfafaf6, 32); k.cyl(0.09, 0.09, 0.004, px, TB.h + 0.013, pz, 0xc62828, 28);
      { const cc = [0xffd84a, 0xc62828, 0x2e7d32, 0x1e5aa8, 0xff7ab0][i % 5]; k.parts.push(part(new THREE.CylinderGeometry(0.065, 0.067, 0.035, 24, 1, true), cc, [px, TB.h + 0.035, pz])); } }
      if (!stand(k, i % 2 && has('xm-cracker') ? 'xm-cracker' : 'cracker', px + fx2 * (LAID ? 0.134 : 0.15), TB.h + (LAID ? 0.003 : 0), pz + fz2 * (LAID ? 0.134 : 0.15), -Math.atan2(rz, rx))) { const g = new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10); g.rotateZ(PI / 2); g.rotateY(-Math.atan2(rz, rx)); k.parts.push(part(g, CRACK[i % 6], [px + fx2 * 0.15, TB.h + 0.022, pz + fz2 * 0.15])); }
      if (!LAID) { for (const sd of [-1, 1]) k.box(0.015, 0.006, 0.18, px + rx * sd * 0.15, TB.h + 0.004, pz + rz * sd * 0.15, 0xc8c8cc, { rot: [0, s.yaw, 0] });
      const gx = px + rx * 0.17 + fx2 * 0.1, gz = pz + rz * 0.17 + fz2 * 0.1; k.cyl(0.028, 0.028, 0.005, gx, TB.h + 0.003, gz, 0xdde8ee, 24); k.cyl(0.004, 0.004, 0.08, gx, TB.h + 0.045, gz, 0xdde8ee, 10); k.cyl(0.033, 0.022, 0.07, gx, TB.h + 0.12, gz, 0xdde8ee, 24); k.cyl(0.0325, 0.0325, 0.002, gx, TB.h + 0.1548, gz, 0x8a1a2a, 24); } }); await step();
    const y = TB.h, X = TB.x;   // down the middle: the turkey's waiting in the kitchen; sprouts, carrots, pigs in blankets, gravy, the candles, the crackers' hats
    if (!stand(k, 'xm-sprouts', X, y, TB.z - 0.55, 0.5)) { k.cyl(0.1, 0.08, 0.07, X, y + 0.035, TB.z - 0.55, 0xf4f0e6, 28); if (!heap(k, 'sprout', X, y + 0.07, TB.z - 0.55, 0.066, 7, 3)) for (let i = 0; i < 14; i++) k.parts.push(part(sph(0.02, 6, 4), [0x4a7a2a, 0x5a8a34, 0x3a6a24][i % 3], [X + Math.cos(i * 2.1) * 0.05 * ((i % 4) / 3), y + 0.08, TB.z - 0.55 + Math.sin(i * 2.1) * 0.05 * ((i % 4) / 3)])); }
    if (!stand(k, 'xm-pigs', X, y, TB.z + 0.44)) { k.box(0.18, 0.02, 0.28, X, y + 0.01, TB.z + 0.45, 0xf4f0e6); for (let i = 0; i < 8; i++) { if (stand(k, 'pigblanket', X - 0.04 + (i % 2) * 0.08, y + 0.02, TB.z + 0.345 + Math.floor(i / 2) * 0.07, 0.25 + (i % 3) * 0.12)) continue; const g = new THREE.CylinderGeometry(0.014, 0.014, 0.07, 8); g.rotateX(PI / 2); k.parts.push(part(g, 0xc87850, [X - 0.04 + (i % 2) * 0.08, y + 0.034, TB.z + 0.33 + Math.floor(i / 2) * 0.07])); } }
    if (!stand(k, 'xm-carrots', X, y, TB.z + 0.06)) { k.cyl(0.08, 0.07, 0.05, X, y + 0.025, TB.z + 0.05, 0xf4f0e6, 28); for (let i = 0; i < 12; i++) { const g = new THREE.CylinderGeometry(0.0085, 0.0045, 0.075, 9); g.rotateX(PI / 2); k.parts.push(part(g, [0xf07a1c, 0xe86a14, 0xf58a2c][i % 3], [X + Math.cos(i * 2.4) * 0.03, y + 0.058 + Math.floor(i / 5) * 0.012, TB.z + 0.05 + Math.sin(i * 2.4) * 0.03], [0, i * 0.8, 0])); } }      // (carrots)
    { const gz = TB.z + (has('xm-gravyboat') ? 0.72 : 0.8); if (!stand(k, 'xm-gravyboat', X - 0.03, y, gz, PI)) { const g = new THREE.SphereGeometry(0.06, 24, 16); g.scale(1.6, 0.7, 0.9); k.parts.push(part(g, 0xf4f0e6, [X, y + 0.05, TB.z + 0.8])); } backing(k, 0.13, 0.05, [X + 0.15, y + 0.035, gz], [0, 0, 0], 0xfffbe8, 0.004, 0.006); k.box(0.14, 0.06, 0.004, X + 0.15, y + 0.03, gz - 0.015, 0xf0ead8, { rot: [-0.35, 0, 0] }); await step();
      k.label("GRAVY (NAN'S. GRANULES. DON'T TELL)", 0.13, 0.05, [X + 0.15, y + 0.035, gz], [0, 0, 0], { bg: '#fffbe8', fg: '#5a2a10', border: null, size: 44 }); await step(); }
    const wreath = stand(k, 'xm-holly-candles', X, y, TB.z - 0.22); if (!wreath) for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.box(0.08, 0.01, 0.035, X + Math.cos(a) * 0.11, y + 0.015, TB.z - 0.22 + Math.sin(a) * 0.11, 0x1e4a22, { rot: [0, -a, 0.3] }); if (i % 3 === 0) k.parts.push(part(sph(0.012, 6, 4), 0xd01020, [X + Math.cos(a) * 0.1, y + 0.03, TB.z - 0.22 + Math.sin(a) * 0.1])); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1, cx = X + Math.cos(a) * 0.045, cz = TB.z - 0.22 + Math.sin(a) * 0.045; if (!wreath) k.cyl(0.018, 0.018, 0.16 + i * 0.03, cx, y + 0.08 + i * 0.015, cz, 0xb01020, 8); k.lamp(cx, y + 0.18 + i * 0.03, cz, LAMPC, 0.012); }
    k.spawns.push(new THREE.Vector3(X + 0.2, y + 0.1, TB.z - 0.4), new THREE.Vector3(X - 0.2, y + 0.1, TB.z + 0.6)); }
  await step();
  const SBz0 = iL(ZDU, IT, -1) - 0.42;      // (Nan's bar's gone: the drinks are in the garden room's fridge now)
  { const cx = TB.x, cz = TB.z, cy = 1.95; C.late.push({ x0: cx - 0.22, x1: cx + 0.22, z0: cz - 0.22, z1: cz + 0.22, y0: 1.75, y1: 2.3, hard: true, hung: true });      // (over the table: a head leaning across it stops at the chandelier)
    instead(k, 'tk-beads', [cx, cy, cz, 0], () => { k.cyl(0.005, 0.005, 0.3, cx, 2.2, cz, 0xd8d8d8, 4); k.cyl(0.18, 0.12, 0.05, cx, cy + 0.06, cz, CHROME, 14); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; for (let j = 0; j < 3; j++) k.parts.push(part(new THREE.OctahedronGeometry(0.016, 0), 0xf0f4ff, [cx + Math.cos(a) * 0.15, cy - j * 0.05, cz + Math.sin(a) * 0.15])); } }); k.lamp(cx, cy, cz, LAMPC, 0.06); k.light(cx, 1.8, cz, 0xffe0b0, 2.8, 7); } await step();
  for (const [x, z] of [[W + 0.15, ZDN + 0.15], [XDK - 0.15, ZDN + 0.15], [XDK - 0.15, ZDU - 0.15], [W + 0.15, ZDU - 0.15]]) { paperChain(k, [x, 2.25, z], [TB.x, 2.15, TB.z], { sag: 0.22, cols: [0xd32f2f, 0xfbc02d, 0x2e7d32, 0xf4f4f4] }); await step(); await step(); }
  wsign('x', iL(ZDU, IT, -1), -1, -7.0 + 0.0, 1.45, 0.4, 0.5, "DECEMBER\n25: EVERYONE HERE 1PM\nDINNER 2PM SHARP\nTHE KING'S SPEECH 3PM\nSOPHIE OUT WITH THE GIRLS 8PM", { bg: '#fffef6', fg: '#333', border: '#2e7d32', size: 44 }).position.x = -6.05;
  await step();
  fl.string([W + 0.1, 2.25, ZDN + 0.12], [XDK - 0.1, 2.25, ZDN + 0.12], 30, { sag: 0.06 }); fl.string([XDK - 0.1, 2.25, ZDN + 0.12], [XDK - 0.1, 2.25, ZN - 0.2], 22, { sag: 0.06 });

  // ======================================================== THE GARDEN ROOM (the old outdoor dining table brought in, garden chairs; the overflow fridge)
  { const g = H.gardenRoom, gx0 = g.x0 + 0.07, gx1 = g.x1 - 0.07, gz0 = g.z0 + 0.07, tx = -5.95, tz = gz0 + 0.46;
    // the table pushed back against the far wall (no chairs round it: they're stacked up by Grandad's door)
    instead(k, 'tk-gtable', [tx, 0, tz, 0], () => k.table(tx, tz, 1.9, 0.9, { h: 0.74, top: 0xb08a5a, legs: 0x8a6a42, chairs: 0, spots: 2 }));
    const stackChair = (x, z, n) => { for (let i = 0; i < n; i++) fixed('furniture', 'a garden chair', 4, () => { const y = i * 0.09, F = frame(k, x, z, PI / 2); instead(k, 'tk-gchair', [x, y, z, PI / 2 + [0.02, -0.03, 0.025][i % 3]], () => {
        F.b(0.42, 0.04, 0.42, 0, 0.45 + y, 0, 0x8a6a42); F.b(0.38, 0.05, 0.38, 0, 0.49 + y, 0.0, 0x2e5a3a); F.b(0.42, 0.06, 0.04, 0, 0.9 + y, -0.2, 0x8a6a42); for (const t of [-0.12, 0, 0.12]) F.b(0.025, 0.38, 0.025, t, 0.68 + y, -0.2, 0x8a6a42);
        for (const [a2, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) F.b(0.035, 0.45, 0.035, a2 * 0.18, 0.225 + y, b2 * 0.18, 0x6a4a2a); }); }); k.blockers.push({ x0: x - 0.24, x1: x + 0.24, z0: z - 0.24, z1: z + 0.24, y1: 1.3, hard: true }); };      // (each chair in the stack its own: pick one off the top)
    for (const dz of [0.34, 0.86]) stackChair(gx1 - 0.3, g.z1 - dz, 3);      // (two neat stacks of three, on the right by Grandad's door)                             // two neat stacks of three, on the left
    // the oak-effect cupboard on the left wall, the big TV on the wall over it with a soundbar
    { const xa = gx0 + 0.01, xb = xa + 0.45, za = -14.85, zb = -13.75; instead(k, 'tk-oakcup', [xa + 0.22, 0, (za + zb) / 2, PI / 2], () => { hollow(k, 'z', xa, 1, za, zb, 0, 0.86, 0.44, { col: 0xb88a52, inside: 0xd8b888, shelves: [0.45] }); k.box(0.47, 0.025, zb - za + 0.02, (xa + xb) / 2, 0.87, (za + zb) / 2, 0xa87a46); }); await step(); doorRow(C.scene, out.doors = out.doors || [], 'z', xb, 1, za, zb, 0.06, 0.84, { n: 2, col: 0xc89a62, panel: 0xb88a52, knob: 0xc0c0c0, name: 'the oak cupboard', model: 'tk-oakdoor' }); await step();
      fill(k, 'z', za + 0.03, zb - 0.03, 0.46, xa + 0.03, xb - 0.04, ['tk-teaset', 'tk-glasses'], 'crockery'); await step(); fill(k, 'z', za + 0.03, zb - 0.03, 0.0185, xa + 0.03, xb - 0.04, ['tk-linen', 'tk-plates'], 'linen');
      instead(k, 'tk-vase', [(xa + xb) / 2, 0.8825, za + 0.12, 0], () => k.cyl(0.05, 0.04, 0.2, (xa + xb) / 2, 0.98, za + 0.12, 0xd8c8a8, 10));
      const TVW = 1.45, TVH = 0.82, tvz = (za + zb) / 2; tv3(TVW, TVH, 0.062, [gx0, 1.68, tvz], PI / 2);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(TVW, TVH), mirror('garden', [gx0 + 0.062, 1.68, tvz], PI / 2, TVW, TVH, 0.055)); m.position.set(gx0 + 0.062, 1.68, tvz); m.rotation.y = PI / 2; C.scene.add(m); m.userData.tv = { w: TVW, h: TVH };
      bar3(0.95, 0.07, 0.09, [(xa + xb) / 2 + 0.005, 0.9185, tvz], PI / 2); k.spawns.push(new THREE.Vector3((xa + xb) / 2, 0.92, zb - 0.12)); }
    instead(k, 'tk-leafart', [tx, 1.7, gz0 + 0.002, 0], () => { const wx = tx, wy = 1.7, wz = g.z0 + 0.08; stick(k, new THREE.Vector3(wx - 0.6, wy - 0.25, wz), new THREE.Vector3(wx + 0.6, wy + 0.2, wz), 0.01, 0.006, 0x3a2a1a, 4); for (let i = 0; i < 14; i++) { const t = i / 13, x = wx - 0.6 + t * 1.2, y = wy - 0.25 + t * 0.45 + (i % 2 ? 0.1 : -0.1); stick(k, new THREE.Vector3(x, wy - 0.25 + t * 0.45, wz), new THREE.Vector3(x + 0.05, y, wz + 0.01), 0.005, 0.004, 0x3a2a1a, 3); const lf = new THREE.SphereGeometry(0.05, 6, 4); lf.scale(1.6, 0.8, 0.2); k.parts.push(part(lf, [0xc89a3a, 0x8a5a2a, 0xa8743a, 0x6a3a1a][i % 4], [x + 0.06, y, wz + 0.02], [0, 0, (i % 2 ? 0.6 : -0.6)])); } });   // the metal leaf-and-branch wall art
    { const lx = gx1 - 0.9, LN = has('tk-lantern'), lz = LN ? gz0 + 0.034 : g.z0 + 0.09; if (LN) stand(k, 'tk-lantern', lx, 1.94, lz + 0.03, 0); else k.box(0.12, 0.2, 0.08, lx, 2.0, lz, 0x2a2a2a); k.lamp(lx, 1.94, lz + 0.03, 0xffe6b8, LN ? 0.028 : 0.04); }       // a wall light
    // THE DRINKS FRIDGE: a glass-door under-counter fridge against the left-hand wall (next to the oak cupboard), facing into the room,
    // lit, cans and bottles on three shelves behind the glass (the front row of each lower shelf is real: open it, tap it or grab it in VR)
    { const XB = gx0, XF = XB + 0.6, Z0 = -13.72, Z1 = Z0 + 0.6, H = 0.86, zc = (Z0 + Z1) / 2, D0 = 0x1a1a1c, LIN = 0xeef4f6;
      const shelves = [0.09, 0.37, 0.61]; instead(k, 'ft-drinks', [XF, 0, zc, PI / 2], () => {
      for (const [x0b, x1b, z0b, z1b] of [[XB, XF, Z0, Z0 + 0.03], [XB, XF, Z1 - 0.03, Z1], [XB, XB + 0.03, Z0, Z1]]) R(x0b, z0b, x1b, z1b, H, H / 2, D0, { collide: true });
      R(XB, Z0, XF, Z1, 0.04, H - 0.02, D0, { collide: true }); R(XB, Z0, XF, Z1, 0.08, 0.04, D0, { collide: true });
      R(XB + 0.03, Z0 + 0.03, XB + 0.036, Z1 - 0.03, H - 0.14, H / 2, LIN); for (const z of [Z0 + 0.03, Z1 - 0.036]) R(XB + 0.03, z, XF - 0.03, z + 0.006, H - 0.14, H / 2, LIN);       // the white liner
      R(XB + 0.03, Z0 + 0.03, XF - 0.02, Z1 - 0.03, 0.006, 0.083, LIN);
      for (const sy of shelves) { R(XB + 0.036, Z0 + 0.036, XF - 0.04, Z1 - 0.036, 0.008, sy, 0xc8dce4); k.box(0.012, 0.02, Z1 - Z0 - 0.07, XF - 0.046, sy, zc, 0xb8c4c8); k.colliders.push({ min: new THREE.Vector3(XB + 0.04, sy - 0.006, Z0 + 0.03), max: new THREE.Vector3(XF - 0.04, sy + 0.006, Z1 - 0.03) }); } });
      k.blockers.push({ x0: XB, x1: XF + 0.04, z0: Z0, z1: Z1, y1: H, hard: true }); await step();
      const CAN = [0x141416, 0xc62828, 0xe8d020, 0x1e3a6a, 0x2e7d32, 0xf4f4f4, 0x7a1a4a], BOT = [0x2a5a2a, 0x6a3a1a, 0xe8e0c8, 0xd8a020];
      const can = (x, y, z, c) => { k.cyl(0.033, 0.033, 0.115, x, y + 0.06, z, c, 12); k.cyl(0.028, 0.033, 0.01, x, y + 0.122, z, 0xc8ccd0, 12); k.box(0.002, 0.03, 0.05, x + 0.033, y + 0.06, z, 0xf4f4f4); };
      instead(k, ['tk-fcans', 'tk-fcans', 'tk-fbottles'], [[XB + 0.23, shelves[0] + 0.004, zc, PI / 2], [XB + 0.23, shelves[1] + 0.004, zc, PI / 2, { k: [1, 1, 1] }], [XB + 0.29, shelves[2] + 0.004, zc, PI / 2]], () => shelves.forEach((sy, r) => { for (let i = 0; i < 5; i++) for (const [dd, n] of r === 2 ? [[0.42, 0], [0.3, 1], [0.16, 2]] : [[0.3, 1], [0.16, 0]]) { const z = Z0 + 0.09 + i * 0.105, x = XB + dd;
        if (r === 2) { const c = BOT[(i + n) % 4]; k.cyl(0.03, 0.03, 0.11, x, sy + 0.06, z, c, 10); k.cyl(0.011, 0.028, 0.045, x, sy + 0.137, z, c, 8); k.cyl(0.012, 0.012, 0.014, x, sy + 0.166, z, 0xd8c060, 8); k.box(0.002, 0.045, 0.04, x + 0.03, sy + 0.06, z, 0xfff4dc); }
        else can(x, sy + 0.004, z, CAN[(i * 3 + r * 2 + n) % 7]); } })); await step();
      out.drinksAt = { x: XF + 0.12, y: 0.9, z: zc }; out.drinksBox = { x0: XB, x1: XF + 0.05, z0: Z0, z1: Z1, y0: 0, y1: H };
      const kinds = [['cokezero', 'lemonade', 'lemonade', 'beercan'], ['j20', 'beercan', 'cokezero', 'j20']]; out.fixedSpawns = out.fixedSpawns || [];
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) out.fixedSpawns.push({ id: kinds[r][i], pos: new THREE.Vector3(XF - 0.13, shelves[r] + 0.08, Z0 + 0.11 + i * 0.125) });
      k.lamp(XB + 0.3, H - 0.07, zc, 0xe8f4ff, 0.05, false); k.light(XF - 0.2, 0.55, zc, 0xd8ecff, 0.45, 1.4);
      const w = 0.58; out.doors = out.doors || [];
      out.doors.push(new SwingDoor(C.scene, { name: 'the drinks fridge', hinge: [XF + 0.016, 0.04, Z1 - 0.01], w, h: H - 0.06, t: 0.03, closed: PI / 2, open: PI / 2 - 1.6, handle: [w - 0.04, H / 2, 0.04], glass: { w: w - 0.08, h: H - 0.18, x: w / 2, y: (H - 0.06) / 2 },
        build: (add) => { const hh = H - 0.06; add(new THREE.BoxGeometry(w, 0.05, 0.03), D0, [w / 2, 0.025, 0]); add(new THREE.BoxGeometry(w, 0.05, 0.03), D0, [w / 2, hh - 0.025, 0]); add(new THREE.BoxGeometry(0.04, hh, 0.03), D0, [0.02, hh / 2, 0]); add(new THREE.BoxGeometry(0.04, hh, 0.03), D0, [w - 0.02, hh / 2, 0]); add(new THREE.BoxGeometry(0.02, 0.3, 0.03), CHROME, [w - 0.04, hh / 2, 0.03]); } })); remade(out.doors[out.doors.length - 1], 'ft-drinks-door', w / 2); await step();
      k.label("THE DRINKS FRIDGE. COKE ZERO, J2O, LEMONADE AND PAUL'S LAGER. HELP YOURSELF (NOT THE LAGER, TOMMY).", 0.5, 0.12, [XB + 0.3, H - 0.16, Z1 + 0.004], [0, 0, 0], { bg: '#fffaf0', fg: '#1e3a6a', border: null, size: 40 }); await step(); }
    pendant(tx, tz + 0.2, { light: 2.0 }); fl.string([g.x0 + 0.1, 2.3, g.z0 + 0.1], [g.x1 - 0.1, 2.3, g.z0 + 0.1], 26, { sag: 0.1, colors: [0xfff0c8] });
    k.spawns.push(new THREE.Vector3(tx + 0.3, 0.8, tz)); }

  await step();
  // ---- where everyone hangs about in free roam
  const activities = [
    { x: -3.6, z: -4.3, yaw: yawTo(-3.6, -4.3, BX, FZ), pose: 'chat' }, { x: -5.0, z: -15.0, yaw: PI / 2, pose: 'drink' }, { x: -2.6, z: -8.2, yaw: PI / 2, pose: 'chat' },
    { x: -2.2, z: -7.2, yaw: -PI / 2, pose: 'phone' }, { x: 0.0, z: -1.5, yaw: PI, pose: 'chat' }, { x: -1.6, z: -12.0, yaw: PI, pose: 'phone' }, { x: 0.0, z: 2.3, yaw: 0, pose: 'phone' },
    { x: 2.2, z: -4.4, yaw: PI / 2, pose: 'chat' }, { x: -6.4, z: -13.6, yaw: 0, pose: 'drink' },
  ];
  return { flames: out.flames, noDetail: [out.fridgeBox, out.drinksBox, out.sideboardTop].filter(Boolean), curtains: out.curtains || [], kettleMesh: out.kettleMesh, sinkTap: out.sinkTap, coffee: out.coffee, update: (dt) => { if (out.clockTick && (out._ct = (out._ct || 0) + dt) > 0.25) { out._ct = 0; out.clockTick(); } }, doors: out.doors || [], coats: out.coats, fixedSpawns: out.fixedSpawns || [], quizSeats, STAND, tv: { x: scr.x, y: scr.y, z: scr.z, ry: 0, w: TVW, h: TVH }, dinnerSeats, table: TB, kitchen: { kettle, fridge: out.fridge, counter }, stash, tree: TREE, drinks: out.drinksAt, activities, fire: { x: BX, z: FZ } };
}

// a desk lamp (a black anglepoise): base, two arms, the shade with a warm glow
function stickLamp(k, x, y, z) {
  const g1 = new THREE.CylinderGeometry(0.01, 0.01, 0.32, 6); g1.rotateZ(0.35); k.parts.push(part(g1, 0x1a1a1a, [x + 0.05, y + 0.16, z]));
  const g2 = new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6); g2.rotateZ(-1.1); k.parts.push(part(g2, 0x1a1a1a, [x - 0.02, y + 0.36, z]));
  k.parts.push(part(new THREE.ConeGeometry(0.07, 0.12, 12, 1, true), 0x1a1a1a, [x - 0.15, y + 0.38, z], [0, 0, 0.6])); if (has('desk-lamp')) k.lamp(x - 0.089, y + 0.398, z, 0xffe6b8, 0.026); else k.lamp(x - 0.17, y + 0.33, z, 0xffe6b8, 0.03);      // (its bulb: up in the shade of the one that takes its place (xmas/remade.js))
}
// what's on Grandad's computer: his game of Solitaire, a good way through, and whose high score it is
function solitaireTex() {
  return canvasTex(512, 384, (g, w, h) => {
    const box = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, say = (t, x, y, px, c, al = 'left') => { g.font = `bold ${px}px Arial, sans-serif`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
    box(0, 0, w, h, '#2a4a7a'); box(14, 10, w - 28, h - 42, '#d8d5cc'); box(18, 14, w - 36, 26, '#1b3f8f'); say('Solitaire', 28, 28, 17, '#fff'); for (let i = 0; i < 3; i++) { box(w - 42 - i * 22, 18, 18, 18, '#d8d5cc'); if (i) box(w - 38 - i * 22, i === 2 ? 30 : 23, 10, i === 1 ? 8 : 3, '#333'); else say('×', w - 33, 28, 18, '#333', 'center'); }
    say('Game', 28, 52, 14, '#222'); say('Help', 84, 52, 14, '#222'); box(18, 64, w - 36, h - 100, '#1a6a2a');
    const CW = 52, CH = 70, X = (i) => 34 + i * 65, down = (x, y) => { box(x, y, CW, CH, '#fff'); box(x + 3, y + 3, CW - 6, CH - 6, '#1e3a8a'); g.strokeStyle = '#7f97d8'; g.lineWidth = 1.5; for (let i = 6; i < CW - 6; i += 7) { g.beginPath(); g.moveTo(x + i, y + 4); g.lineTo(x + i, y + CH - 4); g.stroke(); } g.strokeStyle = '#111'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, CW - 1, CH - 1); };
    const up = (x, y, n, s) => { const c = s === '♥' || s === '♦' ? '#c81420' : '#111'; box(x, y, CW, CH, '#fff'); g.strokeStyle = '#111'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, CW - 1, CH - 1); say(n, x + 4, y + 11, 16, c); say(s, x + CW - 5, y + 11, 15, c, 'right'); say(s, x + CW / 2, y + 44, 34, c, 'center'); };
    down(X(0), 74); up(X(1), 74, '7', '♣'); ['♥', '♠', '♦', '♣'].forEach((s, i) => up(X(3 + i), 74, ['5', '4', '6', '3'][i], s));
    const T = [[0, 'K', '♠', 'Q', '♥', 'J', '♠'], [1, '9', '♦', '8', '♠'], [1, 'K', '♥', 'Q', '♣'], [2, '10', '♥', '9', '♣'], [1, 'J', '♦', '10', '♠'], [3, '8', '♦'], [2, 'K', '♦', 'Q', '♠']];
    T.forEach(([n, ...c], i) => { let y = 154; for (let j = 0; j < n; j++, y += 9) down(X(i), y); for (let j = 0; j < c.length; j += 2, y += 21) up(X(i), y, c[j], c[j + 1]); });
    box(18, h - 64, w - 36, 28, '#0f4a1b'); say('SOLITAIRE — HIGH SCORE: R. COOK', w / 2, h - 49, 21, '#fff', 'center'); box(0, h - 24, w, 24, '#c6c3ba'); box(4, h - 21, 58, 18, '#aeb9a6'); say('Start', 33, h - 12, 14, '#222', 'center'); say('4:15', w - 10, h - 12, 14, '#222', 'right');
  });
}
// the bath screen: frosted with clear stripes
function stripeGlassTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(235,240,242,0.55)'; g.fillRect(0, 0, 64, 128); for (let y = 6; y < 128; y += 14) { g.clearRect(0, y, 64, 6); g.fillStyle = 'rgba(220,230,236,0.12)'; g.fillRect(0, y, 64, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function shade_(c, k) { return new THREE.Color(c).multiplyScalar(k).getHex(); }
// the mantel clock's face: cream, black Roman numerals, a fine minute track (no hands: the real ones go round on top)
function mantelFaceTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f4ead2'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 54 : 51; g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(64 + Math.sin(a) * r0, 64 - Math.cos(a) * r0); g.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); g.stroke(); }
  g.fillStyle = '#1a1a1a'; g.font = '700 14px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i / 12 * Math.PI * 2; g.fillText(t, 64 + Math.sin(a) * 41, 64 - Math.cos(a) * 41); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
