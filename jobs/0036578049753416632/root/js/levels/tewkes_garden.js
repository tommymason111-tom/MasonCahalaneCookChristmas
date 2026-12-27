// NAN'S OLD HOUSE, OUTSIDE (from the family's floor plan and their photos of the garden):
//   the DECKING   dark brown grooved boards a step up from the garden; a turned-spindle balustrade in orange-brown stained
//                 pine (chunky square posts with pyramid caps, round handrails); wide steps down to the lawn with two zinc
//                 planters of box cones; the black rattan cube dining set; the hanging egg swing seat; GRANDAD'S GATE (he
//                 built it, in the balustrade's style: it's left open, swung back against the back fence); the awning
//                 pulled out from the garden room as the shelter
//   the garden    the koi pond (raised brick, fish), the BBQ under its black cover on slabs, trellis covered in jasmine, two
//                 little cherry trees in a curved bed of white chippings, the artificial lawn, the black apex wood shed with
//                 its log store, red block paving round the house, grey waney-lap fencing on concrete posts
//   the side      the brick path, the grass strip with the green rotary line (yellow lines) and a patch of artificial grass,
//                 the green & white metal shed, the black side gate, a bike against the wall
//   the front     the red block-paved drive, the conifer (lit up for Christmas), the pink hydrangea, the box balls and a
//                 photinia in a curved bed, a cordyline in a cobalt pot under the front wall, hanging baskets, the privet hedge, and
//                 Nan's silver little hatchback on the drive
import * as THREE from 'three';
import { step } from '../pace.js';
import * as TX from './tewkes_tex.js';
import { surf, mat as surfMat, matFor } from '../surfaces.js';
import { nissan } from './nissan.js';
import { has, park, stand, instead } from './stand.js';
import { build } from '../things.js';
import { CARS as FAMCARS } from '../xmas/drive.js';
import { SwingDoor } from './sandybay_garden.js';
import { LidHinge } from './tewkes_open.js';
import { stick, rnd, BULBS, backing } from './tewkes_props.js';
import { part, sph, merge, vcLambert, windy, WIND_TAG } from '../geo.js';
import { LEAFY_HI } from './outdoor.js';
import { DECKH, W, XDK, E, ZPN, ZDN, ZN, ZST, ZLF, ZF, XHW, LW, XPE, XPW, ZPAVE, ZROAD, ZROAD2, ZPAVE2, LAWN, POND, BBQ, WOOD, STRIP, MSHED, GATEZ, STEPS, FLANE } from './tewkes_plan.js';

const CHROME_ = () => 0xd4d8dc;
const PINE = 0xa0582a, PINED = 0x7a4020, BLACK = 0x161618, CONC = 0xa8a49c;

export async function buildGarden(C, H) {
  const { k, Q, fl, PI, R, polyFloor, wsign, loose } = C;
  const fixed = (kind, name, mass, build) => build();      // (big and heavy things stay put: chairs, stools, the stepladder, planters, the BBQ...)
  const out = { activities: [] };
  const shade = (c, s) => new THREE.Color(c).multiplyScalar(s).getHex();
  await step();
  // (a bush: it moves in the wind from its base up (wind.js), and on HIGH / ULTRA it's leafier: more, smaller clumps)
  const bush = (x, y, z, r, cols, n = 0, sy = 1) => windy(WIND_TAG.cur || { sway: Math.min(0.08, 0.018 + r * 0.045), flutter: 0.007, base: y - r * sy, h: 2 * r * sy }, () => { k.parts.push(part(new THREE.IcosahedronGeometry(r * 0.8, 1), shade(cols[0], 0.7), [x, y, z], [0, 0, 0], [1, sy, 1])); const HI = LEAFY_HI ? 1.7 : 1, cr = LEAFY_HI ? 0.8 : 1; for (let i = 0, N = Math.round((n || Math.round(30 * r * r + 10)) * HI); i < N; i++) { const u = rnd() * 2 - 1, a = rnd() * PI * 2, s = Math.sqrt(1 - u * u), g = new THREE.IcosahedronGeometry(r * (0.2 + rnd() * 0.12) * cr, 0); g.rotateY(rnd() * 6); if (LEAFY_HI) { g.scale(1 + rnd() * 0.3, 0.75 + rnd() * 0.3, 1 + rnd() * 0.3); g.rotateX((rnd() - 0.5) * 0.8); } k.parts.push(part(g, shade(cols[Math.floor(rnd() * cols.length)], (0.85 + rnd() * 0.3) * (LEAFY_HI ? 0.95 + 0.1 * u : 1)), [x + Math.cos(a) * s * r, y + u * r * sy * 0.9, z + Math.sin(a) * s * r])); } });
  const GRN = [0x2e5a1e, 0x3a6a24, 0x4a7a2c, 0x56883a, 0x2a4e1c];
  // (the modelled plants (tools/things/plants_out.py) in place of the bushes: real leaves, twigs and gaps, s times their size, and still moving in the wind)
  const grow = (x, y, z, ry = 0, s = 1, sway = true) => [x, y, z, ry, { out: true, k: s, sway }];
  const set = (x, y, z, ry = 0, s = 1) => [x, y, z, ry, { out: true, k: s }];      // (and everything else out here that's modelled: tools/things/more_out.py)
  // a door that swings, wearing its model: the model's nought is its hinge edge, at its foot (it's its real size: the garden's a tenth bigger across the ground than the plan)
  const wear = (g, id) => { const m = build(id); if (!m) return; const o = g.children[0]; g.remove(o); o.geometry.dispose(); m.scale.set(1 / 1.1, 1, 1 / 1.1); m.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); g.add(m); };
  // lengths of something laid end to end from a to b, each about a metre
  const lay = (id, x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L * 1.1)), ry = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) stand(k, id, x0 + (x1 - x0) * (i + 0.5) / n, y, z0 + (z1 - z0) * (i + 0.5) / n, ry, { out: true, k: [L * 1.1 / n, 1, 1] }); };

  // ======================================================== GROUND
  const DX1 = 0.04;                                                         // the deck's east edge
  await step();
  polyFloor([[[DX1, -14.36], [6.18, -14.36], [6.18, -11.06], [DX1, -11.06]], [[3.0, ZPN], [4.02, ZPN], [4.02, -14.36], [3.0, -14.36]]], surf('astro', 1.2, TX.astroTex, '#659241'), 0.005, 1.2); await step();   // the artificial lawn
  polyFloor([[[DX1, -11.06], [XPE, -11.06], [XPE, ZN], [DX1, ZN]], [[6.18, WOOD.z1], [XPE, WOOD.z1], [XPE, -11.06], [6.18, -11.06]], [[E, ZN], [STRIP.x0, ZN], [STRIP.x0, GATEZ], [E, GATEZ]], [[STRIP.x0, ZN], [XPE, ZN], [XPE, STRIP.z0], [STRIP.x0, STRIP.z0]],
    [[STRIP.x0, STRIP.z1], [XPE, STRIP.z1], [XPE, MSHED.z0], [STRIP.x0, MSHED.z0]], [[STRIP.x0, MSHED.z0], [MSHED.x0, MSHED.z0], [MSHED.x0, GATEZ], [STRIP.x0, GATEZ]]], surf('pave', 1.6, TX.blockPaveTex), 0.0045, 1.6); await step();
  polyFloor([[[BBQ.x0, ZPN], [6.18, ZPN], [6.18, BBQ.z1], [BBQ.x0, BBQ.z1]]], surf('slab', 1.2, TX.pavingTex), 0.0047, 1.2); await step();
  polyFloor([[[STRIP.x0, STRIP.z0], [STRIP.x1, STRIP.z0], [STRIP.x1, STRIP.z1], [STRIP.x0, STRIP.z1]]], surf('grass', 1.6, TX.grassTex), 0.0046, 1.6);
  await step();
  polyFloor([[[5.75, -6.9], [6.65, -6.9], [6.65, -5.3], [5.75, -5.3]]], surf('astro', 1.2, TX.astroTex, '#659241'), 0.0075, 1.2);
  for (const [x0, z0, x1, z1] of [[STRIP.x0 - 0.05, STRIP.z0 - 0.05, STRIP.x1 + 0.05, STRIP.z0], [STRIP.x0 - 0.05, STRIP.z1, STRIP.x1 + 0.05, STRIP.z1 + 0.05], [STRIP.x0 - 0.05, STRIP.z0, STRIP.x0, STRIP.z1]]) { if (has('out-edging')) x1 - x0 > z1 - z0 ? lay('out-edging', x0, (z0 + z1) / 2, x1, (z0 + z1) / 2, 0) : lay('out-edging', (x0 + x1) / 2, z0, (x0 + x1) / 2, z1, 0); else R(x0, z0, x1, z1, 0.05, 0.025, CONC); }
  // the front: block paving everywhere that isn't the bed (the drive, the strip down the left, round the porch)
  polyFloor([[[XPW, ZST], [LW, ZST], [LW, ZLF], [XHW, ZLF], [XHW, ZF], [XPE, ZF], [XPE, ZPAVE], [XPW, ZPAVE]], [[E, GATEZ], [XPE, GATEZ], [XPE, ZF], [E, ZF]]], surf('pave', 1.6, TX.blockPaveTex), 0.0045, 1.6);

  await step();
  // ======================================================== FENCES: grey waney-lap panels on concrete posts and gravel boards
  const LAP = surf('lap', 1.83, TX.lapFenceTex), CB = surf('board', 1.83, TX.closeBoardTex);
  const fence = (x0, z0, x1, z1, { h = 1.8, tex = LAP, posts = 0x9a968e } = {}) => { const along = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = Math.abs(along ? x1 - x0 : z1 - z0), a0 = along ? Math.min(x0, x1) : Math.min(z0, z1);
    along ? k.texBox(len, h - 0.15, 0.04, a0 + len / 2, 0.15 + (h - 0.15) / 2, z0, tex, { tile: 1.83, collide: true, block: true }) : k.texBox(0.04, h - 0.15, len, x0, 0.15 + (h - 0.15) / 2, a0 + len / 2, tex, { tile: 1.83, collide: true, block: true });
    along ? k.box(len, 0.15, 0.05, a0 + len / 2, 0.075, z0, CONC) : k.box(0.05, 0.15, len, x0, 0.075, a0 + len / 2, CONC);
    for (let t = 0; t <= len + 0.01; t += Math.min(1.83, len)) { const px = along ? a0 + t : x0, pz = along ? z0 : a0 + t; if (stand(k, posts === 0x1c1c1e ? 'out-cpost-black' : 'out-cpost', px, 0, pz, along ? 0 : PI / 2, { out: true, k: [1, (h + 0.08) / 1.88, 1] })) continue; k.box(0.1, h + 0.08, 0.1, px, (h + 0.08) / 2, pz, posts); for (const y of [0.5, 1.0, 1.5]) k.cyl(0.012, 0.012, 0.11, px, y, pz, 0x6a6a6a, 6); } };
  await step();
  fence(XDK, ZPN - 0.02, XPE, ZPN - 0.02); if (C.fling) { fence(XPE, ZPN, XPE, FLANE.z0, { tex: CB }); fence(XPE, FLANE.z1, XPE, -4.6, { tex: CB }); } else fence(XPE, ZPN, XPE, -4.6, { tex: CB });
  { const BLK = surf('boardb', 1.83, TX.blackFenceTex); fence(XPE, -4.6, XPE, GATEZ, { tex: BLK, h: 1.95, posts: 0x1c1c1e }); await step(); fence(MSHED.x0 - 0.02, GATEZ, XPE, GATEZ, { tex: BLK, h: 1.95, posts: 0x1c1c1e }); }
  fence(XPW, ZST, XPW, 5.0, { h: 1.2, tex: CB, posts: 0x9a968e });
  k.blockers.push(...(C.fling ? [{ x0: XPE, x1: XPE + 0.5, z0: ZPN, z1: FLANE.z0, y1: 2, hard: true }, { x0: XPE, x1: XPE + 0.5, z0: FLANE.z1, z1: GATEZ, y1: 2, hard: true }] : [{ x0: XPE, x1: XPE + 0.5, z0: ZPN, z1: GATEZ, y1: 2, hard: true }]), { x0: XDK, x1: XPE, z0: ZPN - 0.5, z1: ZPN + 0.07, y1: 2, hard: true });
  await step();
  // FLING THE FAMILY: no wood shed, a gap in the fence, and the lawn carries on over next door's back garden (their house off to the side)
  if (C.fling) { polyFloor([[[WOOD.x0 - 0.05, WOOD.z0], [XPE, WOOD.z0], [XPE, WOOD.z1 + 0.02], [WOOD.x0 - 0.05, WOOD.z1 + 0.02]]], surf('astro', 1.2, TX.astroTex, '#659241'), 0.005, 1.2); polyFloor([[[XPE, ZPN], [FLANE.x1, ZPN], [FLANE.x1, -9.6], [XPE, -9.6]]], surf('grass', 1.6, TX.grassTex), 0.0048, 1.6);
    for (const z of [ZPN, -9.6]) fence(XPE + 0.3, z, FLANE.x1, z, { tex: CB }); }

  // ======================================================== THE DECKING
  const DT = surf('deck', 1.2, TX.deckTex), dx0 = XDK + 0.07, dz0 = ZPN + 0.02, dz1 = ZN - 0.125;
  await step();
  { const top = (x0, z0, x1, z1, h) => { const m = k.texBox(x1 - x0, h, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, DT, { tile: 1.2 }); k.colliders.push({ min: new THREE.Vector3(x0, 0, z0), max: new THREE.Vector3(x1, h, z1) }); return m; };
    top(dx0, dz0, STEPS.x0, dz1, DECKH); top(STEPS.x0, dz0, DX1, STEPS.z0, DECKH); top(STEPS.x0, STEPS.z1, DX1, dz1, DECKH);
    top(STEPS.x0, STEPS.z0, -0.33, STEPS.z1, DECKH * 2 / 3); top(-0.33, STEPS.z0, DX1, STEPS.z1, DECKH / 3);
    for (const [z0, z1] of [[dz0, STEPS.z0], [STEPS.z1, dz1]]) k.box(0.03, DECKH, z1 - z0, DX1 + 0.015, DECKH / 2, (z0 + z1) / 2, 0x4a3226); }
  await step();
  // the balustrade: a post (square, a pyramid cap), turned spindles every 12 cm, a round handrail and a bottom rail
  const post = (x, z, h = 1.12) => { if (stand(k, 'out-newel', x, DECKH, z, 0, { out: true })) return; k.box(0.09, h, 0.09, x, DECKH + h / 2, z, PINE); k.parts.push(part(new THREE.ConeGeometry(0.075, 0.08, 4), PINED, [x, DECKH + h + 0.04, z], [0, PI / 4, 0])); k.box(0.1, 0.03, 0.1, x, DECKH + h - 0.05, z, PINED); };
  const rail = (x0, z0, x1, z1, gate = false) => { const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, dx = (x1 - x0) / L, dz = (z1 - z0) / L;
    instead(k, 'out-rails', set(mx, DECKH, mz, ang, [L * 1.1, 1, 1]), () => { { const g = new THREE.CylinderGeometry(0.03, 0.03, L, 10); g.rotateZ(PI / 2); g.rotateY(ang); k.parts.push(part(g, PINE, [mx, DECKH + 1.0, mz])); }
    k.box(L, 0.05, 0.06, mx, DECKH + 0.1, mz, PINED, { rot: [0, ang, 0] }); k.box(L, 0.05, 0.06, mx, DECKH + 0.94, mz, PINED, { rot: [0, ang, 0] }); });
    for (let t = 0.1; t < L - 0.05; t += 0.12) { const sx = x0 + dx * t, sz = z0 + dz * t; if (stand(k, 'out-spindle', sx, DECKH + 0.125, sz, 0, { out: true })) continue; k.cyl(0.018, 0.018, 0.82, sx, DECKH + 0.52, sz, PINE, 6); k.cyl(0.026, 0.026, 0.06, sx, DECKH + 0.3, sz, PINE, 8); k.cyl(0.026, 0.026, 0.06, sx, DECKH + 0.72, sz, PINE, 8); }
    if (!gate) { k.blockers.push({ x0: Math.min(x0, x1) - 0.05, x1: Math.max(x0, x1) + 0.05, z0: Math.min(z0, z1) - 0.05, z1: Math.max(z0, z1) + 0.05, y1: DECKH + 1.0, hard: true });
      for (const [px, pz] of [[x0, z0], [x1, z1]]) C.late.push({ x0: px - 0.06, x1: px + 0.06, z0: pz - 0.06, z1: pz + 0.06, y0: DECKH + 0.9, y1: 1.65, hard: true, hung: true }); } };      // (in a headset your head stops at the posts' caps; you can still lean over the handrail between them)
  await step();
  const GZ1 = -14.3;                                                                     // Grandad's gate: the deck's east edge from the back fence to here
  for (const [z0, z1] of [[GZ1, STEPS.z0], [STEPS.z1, dz1]]) { post(DX1 - 0.05, z0); post(DX1 - 0.05, z1); await step(); rail(DX1 - 0.05, z0, DX1 - 0.05, z1); }
  post(DX1 - 0.05, dz0 + 0.06);
  for (const z of [STEPS.z0 - 0.04, STEPS.z1 + 0.04]) { post(STEPS.x0, z); await step(); rail(STEPS.x0, z, DX1 - 0.05, z); }          // the railing down each side of the steps
  post(DX1 - 0.05, -15.72); rail(DX1 - 0.05, -15.72, DX1 - 0.05, GZ1);                                                   // ...and behind the swing seat
  await step();
  // the steps' planters (zinc, tapered) with box cone topiary, the wrought-iron plant stand
  for (const z of [STEPS.z0 + 0.19, STEPS.z1 - 0.19]) fixed('furniture', 'a zinc planter', 14, () => { const x = -0.12, y = DECKH / 3;      // (on the steps, not into the deck's edge)
    instead(k, 'out-zinc', set(x, y, z), () => { { const g = new THREE.CylinderGeometry(0.2, 0.14, 0.45, 4); g.rotateY(PI / 4); k.parts.push(part(g, 0x9aa2a6, [x, y + 0.225, z])); } k.cyl(0.18, 0.18, 0.02, x, y + 0.44, z, 0x3a2a1a, 4); });  // ON the steps, either side
    instead(k, 'out-boxcone', grow(x, y + 0.42, z, z, 1, { by: 0.02 }), () => { for (let i = 0; i < 6; i++) { const t = i / 6, r = 0.2 * (1 - t) + 0.04; bush(x, y + 0.55 + t * 0.7, z, r, [0x1e4a1e, 0x2a5a24, 0x24521e], 14, 0.9); } });
    k.blockers.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, y1: 1.3 }); }); await step();      // (its own footprint, tucked to the sides: the way down the middle stays open for the family)
  fixed('furniture', 'the plant stand', 6, () => { const x = XDK + 0.35, z = -11.0; instead(k, 'out-plantstand', set(x, DECKH, z, 0.6), () => { for (let i = 0; i < 3; i++) k.cyl(0.18 - i * 0.04, 0.18 - i * 0.04, 0.012, x, DECKH + 0.25 + i * 0.3, z, 0x1a1a1a, 12); for (let i = 0; i < 3; i++) stick(k, new THREE.Vector3(x + Math.cos(i * 2.1) * 0.18, DECKH, z + Math.sin(i * 2.1) * 0.18), new THREE.Vector3(x + Math.cos(i * 2.1) * 0.06, DECKH + 0.85, z + Math.sin(i * 2.1) * 0.06), 0.008, 0.008, 0x1a1a1a, 4);
    k.cyl(0.1, 0.07, 0.12, x, DECKH + 0.92, z, 0x3a3a3a, 10); }); instead(k, 'out-littleplant', grow(x, DECKH + 0.965, z, 0.6, 0.95), () => bush(x, DECKH + 1.05, z, 0.12, [0x2a5a24, 0x3a6a2a], 10)); k.blockers.push({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2, y1: 1.1 }); });
  await step();
  // THE GARDEN SWING: a 3-seat swing hammock (a charcoal steel A-frame with curved legs and splayed feet, a flat grey canopy with a
  // valance, the bench hung on four rods, three thick grey button-tufted cushions, armrests), where the plan has the swing chair; it sways
  { const sx = -0.8, sz = -14.57, Y = DECKH, TOPY = Y + 1.58, HL = 0.98, CH = 0x2e3034, FAB = 0x8a8c90, CUSH = 0x7c7e84;
    const SM = has(['swing-frame', 'swing-bench']), frame = (f) => SM ? instead(k, 'swing-frame', [sx, Y, sz, -PI / 2, { out: true }], f) : f();      // (tools/things/garden.py: what stands still, and the bench on its pivot below)
    frame(() => { for (const z of [sz - HL, sz + HL]) { for (const s2 of [-1, 1]) { const P = [[0, TOPY], [s2 * 0.22, Y + 1.15], [s2 * 0.42, Y + 0.6], [s2 * 0.6, Y + 0.04]]; for (let i = 0; i < 3; i++) stick(k, new THREE.Vector3(sx + P[i][0], P[i][1], z), new THREE.Vector3(sx + P[i + 1][0], P[i + 1][1], z), 0.025, 0.025, CH, 6); }
      k.box(1.35, 0.035, 0.05, sx, Y + 0.02, z, CH); for (const s2 of [-1, 1]) k.box(0.06, 0.03, 0.08, sx + s2 * 0.67, Y + 0.015, z, 0x1a1a1c); stick(k, new THREE.Vector3(sx - 0.3, Y + 0.75, z), new THREE.Vector3(sx + 0.3, Y + 0.75, z), 0.012, 0.012, CH, 4); }
    { const g = new THREE.CylinderGeometry(0.028, 0.028, 2 * HL + 0.06, 8); g.rotateX(PI / 2); k.parts.push(part(g, CH, [sx, TOPY, sz])); }
    for (const z of [sz - HL, sz + HL]) stick(k, new THREE.Vector3(sx, TOPY, z), new THREE.Vector3(sx, TOPY + 0.14, z), 0.015, 0.015, CH, 4);
    { const cy = TOPY + 0.16; k.box(1.28, 0.03, 2 * HL + 0.24, sx, cy, sz, FAB, { rot: [0, 0, 0.07] }); for (const s2 of [-1, 1]) { k.box(0.012, 0.09, 2 * HL + 0.24, sx + s2 * 0.64, cy - 0.04 - s2 * 0.045, sz, shade(FAB, 0.9)); k.box(1.28, 0.09, 0.012, sx, cy - 0.04, sz + s2 * (HL + 0.12), shade(FAB, 0.9)); } } });
    // the bench and its cushions: their own little mesh on a pivot at the top bar, so it can sway
    const parts = [], add = (g, col, pos, rot = [0, 0, 0]) => parts.push(part(g, col, pos, rot)), seatY = Y + 0.48 - TOPY;
    for (const dz of [-0.9, 0.9]) for (const dx of [-0.22, 0.2]) add(new THREE.CylinderGeometry(0.008, 0.008, -seatY - 0.02, 4), 0x55585c, [dx, seatY / 2, dz]);
    add(new THREE.BoxGeometry(0.6, 0.04, 1.86), CH, [0, seatY - 0.03, 0]); add(new THREE.BoxGeometry(0.05, 0.62, 1.86), CH, [0.3, seatY + 0.3, 0], [0, 0, -0.18]);
    for (const dz of [-0.95, 0.95]) { add(new THREE.BoxGeometry(0.52, 0.03, 0.05), CH, [-0.02, seatY + 0.24, dz]); add(new THREE.BoxGeometry(0.03, 0.24, 0.03), CH, [-0.26, seatY + 0.12, dz]); }
    for (let i = 0; i < 3; i++) { const dz = -0.6 + i * 0.6; add(new THREE.BoxGeometry(0.5, 0.11, 0.58), CUSH, [-0.02, seatY + 0.045, dz]); add(new THREE.BoxGeometry(0.13, 0.56, 0.58), CUSH, [0.22, seatY + 0.36, dz], [0, 0, -0.18]);
      for (const [bx, by] of [[-0.12, 0.1], [0.08, 0.1]]) add(new THREE.SphereGeometry(0.012, 6, 4), 0x5a5c62, [bx, seatY + by, dz]); for (const by of [0.25, 0.45]) add(new THREE.SphereGeometry(0.012, 6, 4), 0x5a5c62, [0.15 - (by - 0.25) * 0.18, seatY + by + 0.1, dz]); }
    const LOW = 1.13, bench = SM ? build('swing-bench', { at: [0, -1.155, 0] }) : new THREE.Mesh(merge(parts), vcLambert); const pivot = new THREE.Group();
    if (SM) { bench.rotation.y = -PI / 2; bench.scale.set(1 / 1.1, LOW, 1 / 1.1); for (const m of bench.children) { m.castShadow = m.receiveShadow = true; m.userData.keep = true; } }      // (the garden's a tenth bigger across the ground than the plan: the model's its real size already. LOW: it hangs that much longer than it came, which puts the cushions a sofa's height off the deck, so feet reach it)
    pivot.position.set(sx, TOPY, sz); pivot.add(bench); C.scene.add(pivot); bench.castShadow = true; bench.userData.keep = true; pivot.userData.keep = true;
    out.swing = pivot;
    k.blockers.push({ x0: sx - 0.7, x1: sx + 0.7, z0: sz - HL - 0.06, z1: sz + HL + 0.06, y1: 2.0 });
    // (the seats sit on the cushions, and move with the swing as it sways: see out.update. h is above the floor there: the deck's already 0.2 up.
    //  edge: how far in front of the seat its cushion stops, so everyone's knees are past it and their legs hang down in front, not through it: seating.js)
    const H = SM ? 1.58 - 0.998 * LOW : 0.585; out.swingSeats = []; out.swingL = TOPY - (Y + H);
    for (let i = 0; i < 3; i++) { const st = { x: sx + 0.03, z: sz - 0.6 + i * 0.6, yaw: -PI / 2, h: H, edge: SM ? 0.337 : 0.303 }; k.seats.push(st); out.swingSeats.push(st); } }
  await step();
  // THE SHELTER: the awning pulled out from the garden room over the back of the deck (grey canvas, two arms, a front bar)
  // (its front bar, valance and arms are all 2 m up or more, a little over 1.8 m above the deck: a tall head in a headset goes under them, not into them)
  { const ax0 = XDK + 0.08, ax1 = XDK + 2.4, z0 = ZPN + 0.12, z1 = ZDN - 0.1, y0 = 2.38, y1 = 2.22; out.hangs = []; for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.6) out.hangs.push([ax1, y1 - 0.06, z]); }      // (hang points along the awning's front bar: room.anchors.deck)
  { const ax0 = XDK + 0.08, ax1 = XDK + 2.4, z0 = ZPN + 0.12, z1 = ZDN - 0.1, y0 = 2.38, y1 = 2.22, len = Math.hypot(ax1 - ax0, y0 - y1), ang = Math.atan2(y0 - y1, ax1 - ax0);
    const works = (f) => instead(k, 'out-awning', set(ax0, 0, (z0 + z1) / 2, PI / 2), f);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, z1 - z0), surfMat(surf('awning', 1, TX.awningTex), { side: THREE.DoubleSide })); m.rotation.set(-PI / 2, 0, 0); m.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -ang); m.position.set((ax0 + ax1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); C.scene.add(m);
    works(() => { k.box(0.18, 0.18, z1 - z0 + 0.1, XDK + 0.16, y0 + 0.03, (z0 + z1) / 2, 0xe8e8e6); k.box(0.07, 0.07, z1 - z0 + 0.06, ax1, y1 - 0.02, (z0 + z1) / 2, 0xe8e8e6); for (let i = 0; i < 12; i++) k.box(0.005, 0.18, (z1 - z0) / 12 - 0.01, ax1 + 0.035, y1 - 0.12, z0 + (z1 - z0) * (i + 0.5) / 12, 0xb8bab8);
    for (const z of [z0 + 0.2, z1 - 0.2]) { stick(k, new THREE.Vector3(XDK + 0.12, y0 - 0.35, z), new THREE.Vector3(ax1 - 0.8, y1 - 0.2, z + (z < (z0 + z1) / 2 ? 0.5 : -0.5)), 0.02, 0.02, 0xd8d8d8, 6); stick(k, new THREE.Vector3(ax1 - 0.8, y1 - 0.2, z + (z < (z0 + z1) / 2 ? 0.5 : -0.5)), new THREE.Vector3(ax1, y1 - 0.04, z), 0.02, 0.02, 0xd8d8d8, 6); } });
    fl.string([ax1, y1 - 0.08, z0 + 0.05], [ax1, y1 - 0.08, z1 - 0.05], 24, { sag: 0.06, colors: [0xfff0c8] }); }
  await step();
  // the back door's outside light, lights along the balustrade, a wreath
  fl.string([DX1 - 0.05, DECKH + 1.03, STEPS.z1], [DX1 - 0.05, DECKH + 1.03, dz1], 10, { sag: 0.02 }); fl.string([DX1 - 0.05, DECKH + 1.03, GZ1], [DX1 - 0.05, DECKH + 1.03, STEPS.z0], 10, { sag: 0.02 });
  { const lx = -2.95, lz = ZN - 0.2; instead(k, 'out-lantern', set(lx, 2.2, lz + 0.077, PI), () => { k.box(0.08, 0.16, 0.03, lx, 2.25, ZN - 0.135, 0x1a1a1a); k.box(0.03, 0.03, 0.06, lx, 2.3, ZN - 0.17, 0x1a1a1a); for (const [dx, dz] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) k.box(0.012, 0.18, 0.012, lx + dx, 2.2, lz + dz, 0x1a1a1a);      // a black coach lantern: frame, cap, finial
    k.box(0.13, 0.025, 0.13, lx, 2.3, lz, 0x1a1a1a); k.box(0.12, 0.02, 0.12, lx, 2.1, lz, 0x1a1a1a); k.cyl(0.01, 0.03, 0.05, lx, 2.34, lz, 0x1a1a1a, 6); }); k.lamp(lx, 2.2, lz, 0xffe6b8, 0.04); }

  await step();
  // ======================================================== THE KOI POND (raised brick, a coping, fish under the water)
  { const BR = C.mats.BRICK, h = 0.45, x0 = POND.x0, x1 = POND.x1, z0 = POND.z0, z1 = POND.z1, ch = 0.45;
    const pts = [[x0, z0], [x1, z0], [x1, z1 - ch], [x1 - ch, z1], [x0, z1]], KE = stand(k, 'koi-edge', (x0 + x1) / 2, 0, (z0 + z1) / 2, 0, { out: true });      // (tools/things/garden.py: its coping, rocks, lilies, irises and the heron. The brick, the water and the fish are as ever)
    for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(-(bz - az), bx - ax);
      const m = k.texBox(L + 0.2, h, 0.2, (ax + bx) / 2, h / 2, (az + bz) / 2, BR, { tile: 0.6 }); m.rotation.y = ang; k.boxRec.pop(); if (!KE) k.box(L + 0.26, 0.05, 0.28, (ax + bx) / 2, h + 0.025, (az + bz) / 2, 0xc8c0b0, { rot: [0, ang, 0] }); }
    k.blockers.push({ x0: x0 - 0.1, x1: x1 + 0.1, z0: z0 - 0.1, z1: z1 + 0.1, y1: h + 0.05, hard: true }); k.colliders.push({ min: new THREE.Vector3(x0, 0, z0), max: new THREE.Vector3(x1, h - 0.1, z1) });
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), wg = new THREE.ShapeGeometry(sh); wg.rotateX(-PI / 2);
    const water = new THREE.Mesh(wg, new THREE.MeshPhongMaterial({ color: 0x2a4a44, transparent: true, opacity: 0.78, shininess: 120, specular: 0x88aaaa, depthWrite: false })); water.position.y = h - 0.08; C.scene.add(water); water.renderOrder = 2; water.userData.keep = true; water.userData.lying = true;      // (lying: it's lit like the ground, and as wet as can be: lightout.js)
   
    { const fg = new THREE.ShapeGeometry(sh); fg.rotateX(-PI / 2); const fm = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: 0x1a2a22 })); fm.position.y = 0.06; C.scene.add(fm); }
    // the koi (orange, white and gold), swimming slow circles
    const fish = []; const KC = [0xff7a1a, 0xf4f0e8, 0xffb020, 0xe84a1a, 0xf8f4ec, 0xff9a3a];
    for (let i = 0; i < 6; i++) { const KM = build('out-koi-' + [0, 2, 1, 0, 2, 1][i]); let m;      // (modelled: tools/things/more_out.py. It swims the way it's facing)
      if (KM) { m = new THREE.Group(); KM.scale.set(0.94 / 1.1, 0.94, 0.94 / 1.1).multiplyScalar(1 - (i % 3) * 0.09); KM.rotation.y = -PI / 2; KM.traverse(q => { q.userData.keep = q.userData.swims = true; }); m.add(KM); }
      else { const g = new THREE.SphereGeometry(0.06, 10, 6); g.scale(2.4, 0.55, 0.9); const t = new THREE.ConeGeometry(0.05, 0.08, 6); t.rotateZ(PI / 2); t.translate(-0.17, 0, 0); m = new THREE.Mesh(BGUmerge([g, t]), new THREE.MeshLambertMaterial({ color: KC[i] })); }
      C.scene.add(m); m.userData.keep = true;
      if (i % 2 && !KM) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshLambertMaterial({ color: 0xc62828 })); s.position.set(0.03, 0.025, 0); s.scale.set(1.6, 0.4, 1); m.add(s); }
      m.userData.swims = true; fish.push({ m, cx: 0.9 + (i % 3) * 0.6, cz: -15.1 + (i % 2) * 0.25, r: 0.2 + (i % 3) * 0.08, sp: 0.35 + i * 0.07, ph: i * 1.3 }); }
    if (!KE) for (let i = 0; i < 5; i++) { const g = new THREE.CylinderGeometry(0.09 + (i % 2) * 0.03, 0.09 + (i % 2) * 0.03, 0.01, 12, 1, false, 0.3, PI * 1.8); k.parts.push(part(g, 0x3a7a2a, [x0 + 0.35 + i * 0.5, h - 0.075, z0 + 0.25 + (i % 3) * 0.35])); if (i % 2 === 0) k.parts.push(part(sph(0.03, 6, 4), 0xf4c8d8, [x0 + 0.38 + i * 0.5, h - 0.05, z0 + 0.25 + (i % 3) * 0.35])); }
    if (!KE) { const hx = x0 + 0.25, hz = z0 + 0.15; k.cyl(0.006, 0.006, 0.4, hx, h + 0.2, hz, 0x5a5a5a, 4); k.parts.push(part(sph(0.08, 10, 8), 0x8a9098, [hx, h + 0.5, hz], [0, 0, 0], [1.6, 1, 0.9])); stick(k, new THREE.Vector3(hx + 0.08, h + 0.55, hz), new THREE.Vector3(hx + 0.12, h + 0.8, hz), 0.02, 0.015, 0x8a9098, 6); k.parts.push(part(new THREE.ConeGeometry(0.015, 0.14, 6), 0xd8b040, [hx + 0.2, h + 0.8, hz], [0, 0, -PI / 2])); }
    instead(k, 'out-sign-koi', set(x1 - 0.7, 0, z1 + 0.22), () => { backing(k, 0.4, 0.1, [x1 - 0.7, h + 0.13, z1 + 0.22], [-0.4, 0, 0], 0x6a4a2a, 0.02, 0.02); for (const dx of [-0.17, 0.17]) k.box(0.025, 0.2, 0.025, x1 - 0.7 + dx, h + 0.02, z1 + 0.2, 0x5a3a1a); }); await step();   // (a little wooden sign on two pegs)
    k.label('KOI. DO NOT FEED THEM MINCE PIES. (THAT MEANS YOU, MICHAEL.)', 0.4, 0.1, [x1 - 0.7, h + 0.13, z1 + 0.22], [-0.4, 0, 0], { bg: '#fffaf0', fg: '#1a4a3a', border: null, size: 44 }); await step();
    out.fish = fish; }

  await step();
  // ======================================================== THE CHERRY TREES (a curved bed of white chippings, a stone-block edge)
  { const cx = 3.85, cz = -15.15, rx = 0.55, rz = 0.62, sh = new THREE.Shape(); sh.absellipse(cx, -cz, rx, rz, 0, PI * 2); const g = new THREE.ShapeGeometry(sh, 24); g.rotateX(-PI / 2);
    const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.6, p.getZ(i) / 0.6); const t = surf('chips', 0.6, TX.chipsTex); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(g, surfMat(t, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 })); m.position.y = 0.03; C.scene.add(m);
    if (!stand(k, 'out-treering', cx, 0, cz, 0, { out: true })) for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, x = cx + Math.cos(a) * (rx + 0.05), z = cz + Math.sin(a) * (rz + 0.05); if (z < ZPN + 0.05) continue; k.box(0.14, 0.1, 0.12, x, 0.05, z, 0xc8b89a, { rot: [0, -a, 0] }); }
    for (const [tx, tz, hh] of [[3.62, -15.05, 2.6], [4.12, -14.85, 2.9]])      // (clear of the pond's wall and the back fence)
      await instead(k, 'out-cherry', grow(tx, 0.02, tz, hh * 2.3, hh / 2.75, { by: 0.09, leaves: 0.012, from: 0.5 }), async () => { stick(k, new THREE.Vector3(tx, 0, tz), new THREE.Vector3(tx + 0.05, hh * 0.55, tz), 0.06, 0.04, 0x4a3a30, 6);
      for (let j = 0; j < 4; j++) { const a = j * 1.6, bx = tx + Math.cos(a) * 0.5, bz = tz + Math.sin(a) * 0.4; stick(k, new THREE.Vector3(tx + 0.05, hh * 0.5, tz), new THREE.Vector3(bx, hh * 0.78, bz), 0.03, 0.015, 0x4a3a30, 5); } await step();
      bush(tx + 0.05, hh * 0.8, tz, 0.75, [0x3a5a28, 0x4a6a30, 0x2e4a22, 0x56703a], 46, 0.75); await step(); k.blockers.push({ x0: tx - 0.12, x1: tx + 0.12, z0: tz - 0.12, z1: tz + 0.12, y1: 2 }); }); }

  await step();
  // ======================================================== THE BBQ AREA (slabs, the BBQ under its black cover), trellis with jasmine
  { const bx = 4.9, bz = -15.25; instead(k, 'bbq', [bx, 0, bz, 0, { out: true }], () => fixed('furniture', 'the BBQ (under its cover)', 18, () => { k.box(0.9, 1.05, 0.6, bx, 0.55, bz, 0x1a1a1c, { block: true, collide: true }); k.parts.push(part(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16, 1, false, 0, PI), 0x1e1e20, [bx, 1.05, bz], [0, 0, PI / 2]));
    for (let i = 0; i < 4; i++) k.box(0.92, 0.01, 0.005, bx, 0.3 + i * 0.2, bz + 0.302, 0x2a2a2c); for (let i = 0; i < 6; i++) { k.box(0.014, 0.85, 0.006, bx - 0.4 + i * 0.16, 0.5, bz + 0.304, 0x0e0e10); k.box(0.006, 0.85, 0.014, bx + (i < 3 ? -0.453 : 0.453), 0.5, bz - 0.2 + (i % 3) * 0.2, 0x0e0e10); } k.box(0.92, 0.03, 0.62, bx, 0.07, bz, 0x0e0e10); k.box(0.16, 0.06, 0.004, bx + 0.3, 0.98, bz + 0.305, 0xc8c8cc); for (const sx of [-1, 1]) { k.box(0.06, 0.12, 0.03, bx + sx * 0.3, 0.06, bz + 0.31, 0x1a1a1c); k.cyl(0.05, 0.05, 0.03, bx + sx * 0.38, 0.05, bz - 0.25, 0x2a2a2a, 10); } k.box(0.3, 0.025, 0.02, bx, 1.1, bz + 0.3, 0x2a2a2c); })); k.label('BBQ (NOT TODAY. IT\'S DECEMBER, PAUL.)', 0.4, 0.1, [bx, 0.8, bz + 0.31], [0, 0, 0], { bg: '#1a1a1c', fg: '#e8e8e8', border: null, size: 44 }); await step();
    const trellis = (x0, z0, x1, z1, h = 1.6, y0 = 0.25) => { const along = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = along ? x1 - x0 : z1 - z0, n = Math.round(L / 0.15), fz = along ? z0 : x0;
      if (!stand(k, 'out-trellis', along ? (x0 + x1) / 2 : fz - 0.045, y0, along ? fz + 0.045 : (z0 + z1) / 2, along ? 0 : -PI / 2, { out: true, k: [L * 1.1 / 2.178, h / 1.62, 1] })) { for (let i = 0; i <= n; i++) { const a = (along ? x0 : z0) + i * L / n; along ? k.box(0.02, h, 0.02, a, y0 + h / 2, fz + 0.04, 0xd8c8a8) : k.box(0.02, h, 0.02, fz - 0.04, y0 + h / 2, a, 0xd8c8a8); }
      for (let j = 0; j <= Math.round(h / 0.15); j++) along ? k.box(L, 0.02, 0.02, (x0 + x1) / 2, y0 + j * 0.15, fz + 0.05, 0xd8c8a8) : k.box(0.02, 0.02, L, fz - 0.05, y0 + j * 0.15, (z0 + z1) / 2, 0xd8c8a8); }
      instead(k, 'out-jasmine', along ? grow((x0 + x1) / 2, y0, fz + 0.035, 0, [L * 1.1 / 2.18, h / 1.62, 1], { by: 0.012, leaves: 0.008 }) : grow(fz - 0.035, y0, (z0 + z1) / 2, -PI / 2, [L * 1.1 / 2.18, h / 1.62, 1], { by: 0.012, leaves: 0.008 }), () => { for (let i = 0; i < L * 30; i++) { const t = rnd(), y = y0 + 0.1 + rnd() * (h - 0.1), a = (along ? x0 : z0) + t * L, p = along ? [a, y, fz + 0.06 + rnd() * 0.05] : [fz - 0.06 - rnd() * 0.05, y, a]; const g = new THREE.IcosahedronGeometry(0.06 + rnd() * 0.05, 0); windy({ sway: 0.01, flutter: 0.008, base: y0, h }, () => { k.parts.push(part(g, [0x2a4a1e, 0x3a5a24, 0x2e5222][i % 3], p)); if (i % 3 === 0) k.parts.push(part(sph(0.015, 5, 4), 0xfafaf4, [p[0] + (along ? 0 : -0.04), p[1] + 0.03, p[2] + (along ? 0.04 : 0)])); }); } }); };
    trellis(BBQ.x0 + 0.1, ZPN + 0.03, 6.1, ZPN + 0.03); await step(); if (!C.fling) trellis(XPE - 0.03, -12.5, XPE - 0.03, -10.3, 1.4, 0.3); await step();
    if (!stand(k, 'out-terrapot', 5.7, 0, -14.9, 0.4, { out: true })) k.cyl(0.25, 0.2, 0.4, 5.7, 0.2, -14.9, 0x6a3a2a, 12); instead(k, 'out-potbush', grow(5.7, 0.385, -14.9), () => bush(5.7, 0.55, -14.9, 0.25, GRN, 20)); k.blockers.push({ x0: 5.45, x1: 5.95, z0: -15.15, z1: -14.65, y1: 0.6 }); }

  await step();
  // ======================================================== THE WOOD SHED (black, apex, a 4-pane window and a door to the lawn, the log store along its side)
  if (!C.fling) { const { x0, x1, z0, z1 } = WOOD, Hw = 2.0, top = 2.6, zm = (z0 + z1) / 2, BS = surf('shed', 1, TX.blackShedTex);
    const DX0 = x0 + 0.22, DX1s = x0 + 1.12, T = 0.05;                                                  // (the door's opening on the right-hand side)
    for (const [a0, a1, z, ax] of [[z0, z1, x0 + T / 2, 'z'], [z0, z1, x1 - T / 2, 'z'], [x0, x1, z0 + T / 2, 'x'], [x0, DX0, z1 - T / 2, 'x'], [DX1s, x1, z1 - T / 2, 'x']]) { const L = a1 - a0, m = (a0 + a1) / 2;
      ax === 'x' ? k.texBox(L, Hw, T, m, Hw / 2, z, BS, { tile: 0.6, collide: true, block: true }) : k.texBox(T, Hw, L, z, Hw / 2, m, BS, { tile: 0.6, collide: true, block: true }); }
    k.texBox(DX1s - DX0, 0.12, T, (DX0 + DX1s) / 2, Hw - 0.06, z1 - T / 2, BS, { tile: 0.6 });
    k.texBox(x1 - x0 - 0.1, 0.03, z1 - z0 - 0.1, (x0 + x1) / 2, 0.015, zm, surf('deck', 1.2, TX.deckTex), { tile: 1.0 });
    // GRANDAD'S WORKSHOP: his workbench (a vice on the end), the pegboard with every tool drawn round, jars of screws, his toolbox
    { const bz0 = z0 + T, bz1 = bz0 + 0.6, bx0 = x0 + T + 0.05, bx1 = x1 - T - 0.05, BH = 0.9, WOODC = 0x8a6a42;
      instead(k, 'out-bench', set((bx0 + bx1) / 2, 0, (bz0 + bz1) / 2 + 0.0914), () => { R(bx0, bz0, bx1, bz1, 0.06, BH - 0.03, WOODC, { collide: true }); for (const x of [bx0 + 0.05, bx1 - 0.05]) for (const z of [bz0 + 0.05, bz1 - 0.05]) R(x - 0.03, z - 0.03, x + 0.03, z + 0.03, BH - 0.06, (BH - 0.06) / 2, 0x6a4a2a);
      R(bx0, bz0, bx1, bz1, 0.02, 0.25, WOODC); k.blockers.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1, y1: BH });
      { const vx = bx0 + 0.12, vz = bz1 + 0.04; k.box(0.18, 0.12, 0.1, vx, BH + 0.02, vz, 0x2a5a8a); k.box(0.16, 0.08, 0.04, vx, BH + 0.06, vz + 0.08, 0x2a5a8a); k.cyl(0.01, 0.01, 0.3, vx, BH, vz + 0.18, 0xc0c0c0, 6); } }); await step();   // the vice
      Q.add(new THREE.MeshLambertMaterial({ map: pegboardTex() }), bx1 - bx0 - 0.1, 0.8, (bx0 + bx1) / 2, BH + 0.55, z0 + T + 0.006, 0); await step();
      const hang = (x, y, g, col, rot) => k.parts.push(part(g, col, [x, y, z0 + T + 0.03], rot));
      instead(k, 'out-pegtools', set((bx0 + bx1) / 2, BH, z0 + T + 0.006), () => { hang(bx0 + 0.25, BH + 0.62, new THREE.BoxGeometry(0.36, 0.1, 0.006), 0xb8bcc0, [0, 0, 0.0]); hang(bx0 + 0.43, BH + 0.62, new THREE.BoxGeometry(0.1, 0.04, 0.02), 0x8a1a1a, [0, 0, 0]);   // the saw
      hang(bx0 + 0.65, BH + 0.65, new THREE.BoxGeometry(0.03, 0.3, 0.025), 0x8a6a42, [0, 0, 0]); hang(bx0 + 0.65, BH + 0.8, new THREE.BoxGeometry(0.12, 0.04, 0.03), 0x3a3a3c, [0, 0, 0]);   // the hammer
      for (let i = 0; i < 4; i++) hang(bx0 + 0.85 + i * 0.06, BH + 0.62, new THREE.BoxGeometry(0.018, 0.2 - i * 0.02, 0.01), 0xb0b4b8, [0, 0, 0]);                 // spanners
      for (let i = 0; i < 4; i++) { hang(bx0 + 1.15 + i * 0.05, BH + 0.7, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), [0xc62828, 0xffd400, 0x2a6ab8, 0x2e7d32][i], [0, 0, 0]); hang(bx0 + 1.15 + i * 0.05, BH + 0.6, new THREE.CylinderGeometry(0.003, 0.003, 0.1, 4), 0xb0b4b8, [0, 0, 0]); }   // screwdrivers
      hang(bx0 + 1.5, BH + 0.65, new THREE.BoxGeometry(0.04, 0.2, 0.02), 0xc62828, [0, 0, 0.15]);                                                                   // pliers
      R(bx0 + 0.1, z0 + T, bx1 - 0.1, z0 + T + 0.18, 0.02, BH + 0.97, WOODC); });      // (just over the pegboard, under the eaves)                                                                                     // the shelf over it: jars of screws and nails
      for (let i = 0; i < 9; i++) loose('object', i % 2 ? 'a jar of nails' : 'a jar of screws', 0.5, () => { const x = bx0 + 0.2 + i * 0.17; k.cyl(0.04, 0.04, 0.08, x, BH + 1.02, z0 + T + 0.09, 0xd8e4ea, 10); k.cyl(0.041, 0.041, 0.018, x, BH + 1.069, z0 + T + 0.09, [0xc62828, 0x2e5a2a, 0xd4af37][i % 3], 10); k.cyl(0.032, 0.032, 0.04, x, BH + 1.0, z0 + T + 0.09, 0x8a8478, 8); });
      { const tx = bx1 - 0.35, tz = bz0 + 0.3, RD = 0xb01e24, BOX = has(['out-cookbox', 'out-cookbox-lid']);      // his toolbox: R. COOK painted on it. The lid lifts: his spanners, screwdrivers, a tape and a pencil in the tray
        (BOX ? (f) => instead(k, 'out-cookbox', set(tx, BH, tz), f) : (f) => f())(() => { k.box(0.45, 0.012, 0.22, tx, BH + 0.006, tz, RD); for (const sz of [-1, 1]) k.box(0.45, 0.2, 0.012, tx, BH + 0.1, tz + sz * 0.104, RD); for (const sx of [-1, 1]) k.box(0.012, 0.2, 0.22, tx + sx * 0.219, BH + 0.1, tz, RD);
        k.box(0.42, 0.006, 0.19, tx, BH + 0.14, tz, 0x8a1418); for (let i = 0; i < 5; i++) k.box(0.2 - i * 0.02, 0.008, 0.018, tx - 0.08, BH + 0.148, tz - 0.07 + i * 0.03, 0xb0b4b8);
        for (let i = 0; i < 3; i++) { k.cyl(0.012, 0.012, 0.09, tx + 0.06 + i * 0.035, BH + 0.153, tz + 0.02, [0xc62828, 0xffd400, 0x2a6ab8][i], 6); } k.box(0.07, 0.04, 0.07, tx + 0.15, BH + 0.163, tz - 0.05, 0xffd400); k.cyl(0.004, 0.004, 0.15, tx + 0.1, BH + 0.148, tz + 0.07, 0x2a6a2a, 5); });
        k.blockers.push({ x0: tx - 0.23, x1: tx + 0.23, z0: tz - 0.11, z1: tz + 0.11, y1: BH + 0.2 }); await step();
        if (!BOX) k.label('R. COOK', 0.2, 0.06, [tx, BH + 0.1, tz + 0.112], [0, 0, 0], { bg: '#b01e24', fg: '#f4ecd8', border: null, size: 60 });
        (out.doors = out.doors || []).push(new LidHinge(C.scene, { name: "Grandad's toolbox", hinge: [tx, BH + 0.2, tz - 0.11], w: 0.46, d: 0.23, open: 1.9,
          build: (add) => { add(new THREE.BoxGeometry(0.46, 0.03, 0.23), 0x8a1418, [0, 0.015, 0.115]); add(new THREE.BoxGeometry(0.2, 0.025, 0.03), 0x2a2a2a, [0, 0.045, 0.115]); for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.03, 0.04, 0.012), 0xc8c8cc, [sx * 0.15, 0.0, 0.232]); } })); if (BOX) wear(out.doors[out.doors.length - 1].pivot, 'out-cookbox-lid'); }
      loose('object', "Grandad's drill", 1.6, () => { const dx0 = bx0 + 0.55, dz0 = bz0 + 0.3, r = [0, 0.5, 0], sn = Math.sin(0.5), cs = Math.cos(0.5), at = (lz) => [dx0 + sn * lz, dz0 + cs * lz]; k.box(0.08, 0.06, 0.12, dx0, BH + 0.03, dz0, 0x1a1a1a, { rot: r });     // the battery, the grip, the body, the chuck and bit
        k.box(0.05, 0.16, 0.06, dx0, BH + 0.14, dz0, 0x2a6ab8, { rot: r }); k.box(0.07, 0.08, 0.2, ...((p) => [p[0], BH + 0.25, p[1]])(at(0.05)), 0x2a6ab8, { rot: r }); k.box(0.02, 0.03, 0.02, ...((p) => [p[0], BH + 0.19, p[1]])(at(0.03)), 0x1a1a1a, { rot: r });
        { const [px, pz] = at(0.17), g = new THREE.CylinderGeometry(0.022, 0.026, 0.05, 10); g.rotateX(PI / 2); g.rotateY(0.5); k.parts.push(part(g, 0x2a2a2a, [px, BH + 0.25, pz])); const [qx, qz] = at(0.22), g2 = new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6); g2.rotateX(PI / 2); g2.rotateY(0.5); k.parts.push(part(g2, 0xb0b4b8, [qx, BH + 0.25, qz])); } }); await step();   // the drill
      loose('object', 'the spirit level', 0.6, () => { k.box(0.6, 0.03, 0.05, (bx0 + bx1) / 2, BH + 0.015, bz1 - 0.14, 0xd8c020); k.box(0.04, 0.025, 0.03, (bx0 + bx1) / 2, BH + 0.035, bz1 - 0.14, 0x40c0ff); });      // the spirit level
      for (const cx of [bx0 + 0.9, bx0 + 1.05]) loose('object', 'a clamp', 0.7, () => { k.box(0.02, 0.18, 0.14, cx, BH + 0.09, bz1 - 0.02, 0xc62828); k.box(0.02, 0.02, 0.14, cx, BH + 0.18, bz1 - 0.02, 0x2a2a2a); });   // clamps
      k.spawns.push(new THREE.Vector3(bx0 + 0.9, BH + 0.06, bz0 + 0.25)); }
    // the stepladder against the far wall, the tins of paint and creosote, a coil of hose, his old radio, a light
    { const lx = x1 - T - 0.08; fixed('furniture', 'the stepladder', 5, () => instead(k, 'out-ladder', set(x1 - T - 0.24, 0.03, -13.6, -PI / 2), () => { for (const dz of [-0.2, 0.2]) stick(k, new THREE.Vector3(lx - 0.25, 0.02, -13.6 + dz), new THREE.Vector3(lx, 1.6, -13.6 + dz), 0.025, 0.02, 0xb8bcc0, 6); for (let i = 1; i < 5; i++) { k.box(0.07, 0.02, 0.4, lx - 0.25 + i * 0.05, i * 0.32, -13.6, 0xb8bcc0); k.box(0.07, 0.004, 0.36, lx - 0.25 + i * 0.05, i * 0.32 + 0.012, -13.6, 0x8a8e92); } k.box(0.12, 0.03, 0.4, lx - 0.02, 1.58, -13.6, 0x2a6ab8); }));
      if (!stand(k, 'out-paints', x1 - 0.61, 0.03, -13.2, PI, { out: true })) { for (let i = 0; i < 5; i++) { const x = x1 - 0.25 - (i % 2) * 0.22, z = -13.1 - Math.floor(i / 2) * 0.0 - (i % 3) * 0.05; k.cyl(0.09, 0.09, 0.2, x - (i > 2 ? 0.5 : 0), 0.1, z, [0x6a3a1a, 0xf4f4f0, 0x2e5a3a, 0x5a3a1a, 0xf4f4f0][i], 12); }
      k.label('CREOSOTE', 0.14, 0.05, [x1 - 0.25, 0.12, -13.009], [0, 0, 0], { bg: '#5a3a1a', fg: '#ffd84a', border: null, size: 60 }); }
      k.blockers.push({ x0: x1 - 0.6, x1: x1 - T, z0: -13.9, z1: -12.95, y1: 0.6, soft: true });
      if (!stand(k, 'out-radio', x0 + 0.42, 0.9, z0 + T + 0.14, 0.25, { out: true })) { const rx = x0 + 0.4, ry = 1.5, rz = z0 + T + 0.2; k.box(0.2, 0.12, 0.08, rx, ry, rz, 0x5a3a2a); k.box(0.11, 0.08, 0.004, rx - 0.035, ry, rz + 0.041, 0xc8b890); for (let i = 0; i < 5; i++) k.box(0.1, 0.004, 0.002, rx - 0.035, ry - 0.03 + i * 0.015, rz + 0.044, 0x5a4a30);      // his old radio: the speaker cloth, the dial, two knobs, the handle, the aerial
      k.box(0.05, 0.03, 0.003, rx + 0.06, ry + 0.02, rz + 0.042, 0xe8e0c0); for (const dx of [0.045, 0.075]) k.cyl(0.01, 0.01, 0.012, rx + dx, ry - 0.03, rz + 0.046, 0x1a1a1a, 8);
      stick(k, new THREE.Vector3(rx - 0.08, ry + 0.06, rz), new THREE.Vector3(rx - 0.08, ry + 0.1, rz), 0.006, 0.006, 0x2a2a2a, 4); stick(k, new THREE.Vector3(rx + 0.08, ry + 0.06, rz), new THREE.Vector3(rx + 0.08, ry + 0.1, rz), 0.006, 0.006, 0x2a2a2a, 4); k.box(0.17, 0.008, 0.012, rx, ry + 0.1, rz, 0x2a2a2a);
      stick(k, new THREE.Vector3(rx + 0.07, ry + 0.06, rz - 0.02), new THREE.Vector3(rx + 0.02, ry + 0.36, rz - 0.03), 0.003, 0.002, 0xc8c8cc, 4); } k.lamp((x0 + x1) / 2, Hw - 0.08, zm, 0xffe6b8, 0.05); k.light((x0 + x1) / 2, 1.7, zm, 0xffe8c8, 1.6, 4); await step();
      wsign('z', x0 + T, 1, -14.0, 1.45, 0.42, 0.24, "GRANDAD'S SHED.\nEVERYTHING IN ITS PLACE.\nIF YOU BORROW IT, BRING IT BACK.", { bg: '#f4ecd8', fg: '#2a1a08', border: '#8a6a3a', size: 44 }); }
    for (const x of [x0 - 0.005, x1 + 0.005]) { const sh = new THREE.Shape([new THREE.Vector2(z0 - 0.05, Hw), new THREE.Vector2(z1 + 0.05, Hw), new THREE.Vector2(zm, top)]); const g = new THREE.ShapeGeometry(sh); g.rotateY(-PI / 2); g.translate(x, 0, 0); Q.geo(new THREE.MeshLambertMaterial({ color: 0x1c1d20, side: THREE.DoubleSide }), g); } await step();
    const half = (z1 - z0) / 2 + 0.15, sl = Math.hypot(half, top - Hw + 0.05), felt = matFor('felt', [x1 - x0 + 0.3, sl], () => new THREE.MeshLambertMaterial({ map: TX.feltTex(), side: THREE.DoubleSide }), { side: THREE.DoubleSide }), ang = Math.atan2(top - Hw + 0.05, half); await step();
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(x1 - x0 + 0.3, sl); g.rotateX(-PI / 2); g.rotateX(s * ang); g.translate((x0 + x1) / 2, (Hw + top) / 2 - 0.02, zm + s * half / 2); Q.geo(felt, g); }
    for (const s of [-1, 1]) k.box(0.03, 0.14, sl + 0.02, x0 - 0.16, (Hw + top) / 2 - 0.06, zm + s * half / 2, 0x1a1a1c, { rot: [s * ang, 0, 0] });
    // the 4-pane window on the front (facing the lawn), the door round on its right-hand side (facing the patio)
    const fx = x0 - 0.012;
    { const wz = (z0 + z1) / 2; Q.add(C.mats.darkGlass, 0.72, 0.62, fx - 0.004, 1.45, wz, -PI / 2); if (!stand(k, 'out-shedwin', x0 - 0.045, 1.065, wz, -PI / 2, { out: true })) { k.box(0.03, 0.04, 0.8, fx - 0.01, 1.45, wz, 0x2a2a2c); k.box(0.03, 0.7, 0.04, fx - 0.01, 1.45, wz, 0x2a2a2c); for (const [dy, dz, w, h] of [[0.33, 0, 0.8, 0.05], [-0.33, 0, 0.84, 0.05], [0, 0.38, 0.05, 0.7], [0, -0.38, 0.05, 0.7]]) k.box(0.04, h, w, fx - 0.012, 1.45 + dy, wz + dz, 0x1e1e20); } }
    { const w = DX1s - DX0 - 0.02; out.doors = out.doors || [];
      out.doors.push(new SwingDoor(C.scene, { name: "Grandad's shed", hinge: [DX0 + 0.01, 0.02, z1 + 0.012], w, h: 1.85, t: 0.04, closed: 0, open: -1.75, handle: [w - 0.1, 1.0, 0.05],
        build: (add) => { add(new THREE.BoxGeometry(w, 1.85, 0.04), 0x141416, [w / 2, 0.925, 0]); for (let i = 1; i < 7; i++) add(new THREE.BoxGeometry(0.005, 1.8, 0.042), 0x222224, [i * w / 7, 0.925, 0]); for (const y of [0.4, 1.5]) add(new THREE.BoxGeometry(w - 0.1, 0.06, 0.05), 0x2a2a2a, [w / 2, y, 0.01]); add(new THREE.BoxGeometry(0.06, 1.3, 0.05), 0x2a2a2a, [w / 2, 0.95, 0.012], [0, 0, 0.7]); add(new THREE.BoxGeometry(0.12, 0.04, 0.04), 0x8a8a8a, [w - 0.1, 1.0, 0.04]); } })); wear(out.doors[out.doors.length - 1].group, 'out-sheddoor');
      out.doors[out.doors.length - 1].open(); out.doors[out.doors.length - 1].angle = -1.75; out.doors[out.doors.length - 1].group.rotation.y = -1.75; }
    // the log store: an open lean-to beside the door, stacked full
    { const lz0 = z1, lz1 = z1 + 0.48, lx0 = x0 + 1.15, lx1 = x1 - 0.05; instead(k, 'out-logstore', set((lx0 + lx1) / 2, 0, (lz0 + lz1) / 2), () => { R(lx0, lz0, lx1, lz1, 0.04, 1.3, 0x2a2a2c); for (const x of [lx0, lx1]) R(x - 0.03, lz1 - 0.06, x + 0.03, lz1, 1.3, 0.65, 0x2a2a2c);
      k.texBox(lx1 - lx0 - 0.1, 1.15, 0.42, (lx0 + lx1) / 2, 0.6, (lz0 + lz1) / 2, surf('logs', 0.5, TX.logEndTex), { tile: 0.5, block: true, collide: true });
      backing(k, 0.5, 0.1, [(lx0 + lx1) / 2, 1.42, lz1 + 0.02], [0, 0, 0], 0x8a6a42, 0.02, 0.02); }); await step();      // (on a plank nailed across the front)
      k.label('LOGS (GRANDAD CUT THESE. NOBODY HAS THE HEART TO BURN THEM.)', 0.5, 0.1, [(lx0 + lx1) / 2, 1.42, lz1 + 0.02], [0, 0, 0], { bg: '#f4ecd8', fg: '#3a2418', border: null, size: 40 }); }
    out.wood = { x0, x1, z0, z1 }; }

  await step();
  // ======================================================== THE SIDE GARDEN
  // the green rotary washing line (yellow lines), shrubs along the fence, the metal shed, the side gate, a bike on the wall
  { const wx = 6.95, wz = -6.9; instead(k, 'washing-line', [wx, 0, wz, -0.4, { out: true }], () => { k.cyl(0.025, 0.03, 1.9, wx, 0.95, wz, 0x1e5a2a, 8, { block: true }); k.box(0.12, 0.08, 0.12, wx, 0.04, wz, 0x8a8a8a);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; stick(k, new THREE.Vector3(wx, 1.7, wz), new THREE.Vector3(wx + Math.cos(a) * 1.2, 1.95, wz + Math.sin(a) * 1.2), 0.012, 0.01, 0x1e5a2a, 4); stick(k, new THREE.Vector3(wx, 1.4, wz), new THREE.Vector3(wx + Math.cos(a) * 0.6, 1.75, wz + Math.sin(a) * 0.6), 0.01, 0.01, 0x1e5a2a, 4); }
    for (const r of [0.4, 0.65, 0.9, 1.15]) for (let i = 0; i < 4; i++) { const a0 = i * PI / 2 + 0.4, a1 = a0 + PI / 2; stick(k, new THREE.Vector3(wx + Math.cos(a0) * r, 1.72 + r * 0.2, wz + Math.sin(a0) * r), new THREE.Vector3(wx + Math.cos(a1) * r, 1.72 + r * 0.2, wz + Math.sin(a1) * r), 0.003, 0.003, 0xe8d020, 3); } }); }
  { const SH = [[-9.35, 1, 0.4, 1.06], [-8.5, 2, 1.9, 1.02], [-7.68, 3, 0.7, 1.0], [-6.88, 1, 3.4, 0.98], [-6.08, 2, 5.0, 1.08], [-5.25, 3, 2.6, 1.04]];      // (six of them, of three kinds)
    await instead(k, SH.map(q => 'out-shrub-' + q[1]), SH.map(([z, , ry, s], i) => grow(XPE - 0.48 - (i % 2) * 0.05, 0, z, ry, s)), async () => { for (let z = -9.5; z < -4.8; z += 0.7) { bush(XPE - 0.5, 0.35, z, 0.32 + rnd() * 0.12, GRN, 16); await step(); } }); }      // (in front of the fence, not through it)
  k.blockers.push({ x0: XPE - 0.7, x1: XPE, z0: -9.8, z1: -4.6, y1: 0.8 });
  await step();
  { const { x0, x1, z0, z1 } = MSHED, Hs = 1.8, top = 2.05, xm = (x0 + x1) / 2, CG = surf('corr', 1, () => TX.corrugatedTex('#3e7a5a'), '#67947c'), CW = surf('corr', 1, () => TX.corrugatedTex('#e8eae6'), '#e8e9e6'), CWM = surfMat(CW, { side: THREE.DoubleSide });
    k.texBox(x1 - x0, Hs, z1 - z0, xm, Hs / 2, (z0 + z1) / 2, CG, { tile: 0.6, collide: true, block: true });
    if (!stand(k, 'out-mshed-doors', xm, 0, z0 - 0.028, PI, { out: true })) { k.texBox(1.1, 1.7, 0.02, xm, 0.87, z0 - 0.012, CW, { tile: 0.6 }); k.box(0.02, 1.7, 0.02, xm, 0.87, z0 - 0.025, 0xc8cac6); k.box(0.06, 0.05, 0.04, xm + 0.1, 1.0, z0 - 0.03, 0x2a2a2a); k.box(1.2, 0.05, 0.04, xm, 1.74, z0 - 0.02, 0xe8eae6); }
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(Math.hypot((x1 - x0) / 2 + 0.08, top - Hs), z1 - z0 + 0.12); g.rotateX(-PI / 2); g.rotateZ(-s * Math.atan2(top - Hs, (x1 - x0) / 2 + 0.08)); g.translate(xm + s * ((x1 - x0) / 4 + 0.04), (Hs + top) / 2, (z0 + z1) / 2); Q.geo(CWM, g); }
    for (const z of [z0, z1]) { const sh = new THREE.Shape([new THREE.Vector2(x0, Hs), new THREE.Vector2(x1, Hs), new THREE.Vector2(xm, top)]); const g = new THREE.ShapeGeometry(sh); g.translate(0, 0, z + (z === z0 ? -0.005 : 0.005)); Q.geo(new THREE.MeshLambertMaterial({ color: 0xe8eae6, side: THREE.DoubleSide }), g); }
    out.mshed = MSHED; loose('object', 'the yellow toolbox', 6, () => { const tx = x0 - 0.3, tz = z0 + 0.4; k.box(0.46, 0.2, 0.22, tx, 0.1, tz, 0xe8c020); k.box(0.47, 0.06, 0.23, tx, 0.23, tz, 0x1a1a1a); k.box(0.48, 0.012, 0.24, tx, 0.2, tz, 0x2a2a2a);      // the yellow-and-black toolbox
      for (const sx of [-1, 1]) { k.box(0.04, 0.06, 0.012, tx + sx * 0.17, 0.2, tz + 0.118, 0xc8c8cc); stick(k, new THREE.Vector3(tx + sx * 0.12, 0.26, tz), new THREE.Vector3(tx + sx * 0.1, 0.3, tz), 0.01, 0.01, 0x1a1a1a, 6); } k.box(0.2, 0.025, 0.03, tx, 0.305, tz, 0x1a1a1a); });
    if (!stand(k, 'out-caddy', x0 - 0.3, 0, z0 - 0.4, PI - 0.3, { out: true })) { k.cyl(0.13, 0.11, 0.3, x0 - 0.3, 0.15, z0 - 0.4, 0x2a5a2a, 14); k.cyl(0.135, 0.135, 0.02, x0 - 0.3, 0.3, z0 - 0.4, 0x1e4a1e, 14); stick(k, new THREE.Vector3(x0 - 0.42, 0.28, z0 - 0.4), new THREE.Vector3(x0 - 0.18, 0.28, z0 - 0.4), 0.008, 0.008, 0x1e4a1e, 4); } }      // and a green compost caddy
  await step();
  // the side gate: tall, black, close-boarded, ledged and braced, on a concrete post; a fence panel beside it
  { const gx0 = E + 0.13, gx1 = MSHED.x0 - 0.02, gw = gx1 - gx0, gx = E + 0.18, za = GATEZ - 0.05, zb = za - gw, zm = (za + zb) / 2;      // (left open, swung back against the house wall)
    instead(k, ['out-sidegate', 'out-cpost'], [set(gx + 0.01, 0.1, zm, PI / 2), set(gx1 + 0.06, 0, GATEZ, 0, [1.12, 2 / 1.88, 1.12])], () => { k.texBox(0.05, 1.8, gw, gx, 1.0, zm, CB, { tile: 0.8 }); k.box(0.002, 1.8, gw, gx + 0.027, 1.0, zm, 0x1c1c1e); k.box(0.002, 1.8, gw, gx - 0.027, 1.0, zm, 0x1c1c1e);
    for (const y of [0.3, 1.0, 1.7]) k.box(0.03, 0.1, gw - 0.1, gx + 0.04, y, zm, 0x222224); k.box(0.03, 1.85, 0.06, gx + 0.045, 1.0, zm, 0x222224, { rot: [0.6, 0, 0] });
    k.box(0.12, 2.0, 0.12, gx1 + 0.06, 1.0, GATEZ, 0x9a968e); k.box(0.1, 0.05, 0.04, gx + 0.05, 1.1, zb + 0.15, 0x8a8a8a); k.blockers.push({ x0: gx - 0.05, x1: gx + 0.08, z0: zb, z1: za, y1: 2, hard: true });
    k.box(0.06, 0.04, 0.3, gx1 - 0.05, 0.03, GATEZ, 0x6a6a6a); });
    k.blockers.push({ x0: E - 0.1, x1: gx1 + 0.1, z0: GATEZ - 0.12, z1: GATEZ + 0.12, y1: 0.01, soft: true, famOnly: true }); }     // (the family never go round the side: you can, they stay in the house and the back garden)
  await step();
  // a bike against the house wall
  { const bx = E + 0.2, P2 = (a, b) => stick(k, new THREE.Vector3(bx, a[0], a[1]), new THREE.Vector3(bx, b[0], b[1]), 0.015, 0.015, 0x2a2a2c, 6);
    instead(k, 'bike-black', [E + 0.38, 0, -5.5, PI / 2, { out: true }], () => { for (const z of [-6.0, -5.0]) { const g = new THREE.TorusGeometry(0.33, 0.025, 6, 18); g.rotateY(PI / 2); k.parts.push(part(g, 0x111111, [bx, 0.33, z])); }
    P2([0.33, -6.0], [0.8, -5.6]); P2([0.8, -5.6], [0.33, -5.0]); P2([0.8, -5.6], [0.9, -5.1]); P2([0.33, -5.0], [0.85, -5.1]); P2([0.85, -5.1], [1.0, -5.05]); P2([0.8, -5.6], [0.92, -5.7]); k.box(0.1, 0.05, 0.25, bx, 0.95, -5.72, 0x1a1a1a); });
    k.blockers.push({ x0: E + 0.1, x1: E + 0.35, z0: -6.35, z1: -4.7, y1: 1.0 }); }
  await step();
  // the outside tap, an electric meter box, a garden hose reel
  if (!stand(k, 'out-tap', E + 0.125, 0.6, -8.4, PI / 2, { out: true })) { k.box(0.04, 0.06, 0.06, E + 0.145, 0.6, -8.4, 0xc8a24a); { const g = new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8); g.rotateZ(PI / 2); k.parts.push(part(g, 0xc8a24a, [E + 0.2, 0.6, -8.4])); } k.cyl(0.01, 0.012, 0.05, E + 0.235, 0.57, -8.4, 0xc8a24a, 8); k.cyl(0.025, 0.025, 0.01, E + 0.175, 0.65, -8.4, 0xc62828, 8); }     // the outside tap
  if (!stand(k, 'out-meter', E + 0.125, 0.55, -1.2, PI / 2, { out: true })) { k.box(0.04, 0.5, 0.4, E + 0.145, 0.8, -1.2, 0xe8e4d8); k.box(0.006, 0.44, 0.34, E + 0.168, 0.8, -1.2, 0xdcd8cc); k.box(0.004, 0.08, 0.12, E + 0.172, 0.86, -1.2, 0x5a6a7a); k.box(0.008, 0.03, 0.03, E + 0.172, 0.7, -1.06, 0x6a6a6a); }    // the meter box: its door, the reading window, the lock (this side of the gate, which stands open further along the wall)
  k.label('ELECTRIC', 0.14, 0.04, [E + 0.175, 0.96, -1.2], [0, PI / 2, 0], { bg: '#dcd8cc', fg: '#5a5a5a', border: null, size: 56 });

  await step();
  // ======================================================== THE FRONT GARDEN
  // the raised SEMICIRCULAR bed out the front, centred on the house (its straight side along the path in front of the porch, its round side
  // to the pavement): curved brick edging, pebbles, the conifer, the pink hydrangea, box balls and a photinia. You go up the drive either side and round to the door
  const BED = { cx: -0.2, z0: ZPAVE - 0.08, r: 2.7, rz: ZPAVE - 0.08 - 1.52 };          // (z0: its straight edge, on the pavement; it curves back right up to the front step)
  { const { cx, z0, r, rz } = BED, pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * PI; pts.push([cx + Math.cos(a) * r, z0 - Math.sin(a) * rz]); }
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.7, p.getZ(i) / 0.7);
    const t = surf('gravel', 0.6, () => surf('chips', 0.6, TX.chipsTex)); t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(g, surfMat(t, { color: t.name === 'gravel' ? 0xffffff : 0xb0a490 })); m.position.y = 0.3; C.scene.add(m);
    { const E2 = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * PI; E2.push([cx + Math.cos(a) * (r + 0.06), z0 - Math.sin(a) * (rz + 0.06)]); } let acc = 0; for (let i = 1; i < E2.length; i++) { const [xa, za] = E2[i - 1], [xb, zb] = E2[i]; acc += Math.hypot(xb - xa, zb - za); if (acc < 0.42 && i < E2.length - 1) continue; acc = 0; const j = Math.max(0, i - 3), [xs, zs] = E2[j], L = Math.hypot(xb - xs, zb - zs), ry = Math.atan2(-(zb - zs), xb - xs);      // (the brick edging round the curve, a brick every 42 cm)
      k.texBox(0.42, 0.32, 0.12, (xb + xs) / 2, 0.16, (zb + zs) / 2, C.mats.BRICK, { tile: 0.6 }).rotation.y = ry; if (!stand(k, 'out-coping', (xb + xs) / 2, 0.319, (zb + zs) / 2, ry, { out: true, k: [0.484, 1, 1] })) k.box(0.44, 0.03, 0.16, (xb + xs) / 2, 0.335, (zb + zs) / 2, 0xb8b0a4, { rot: [0, ry, 0] }); void L; } }
    k.texBox(2 * r + 0.2, 0.32, 0.12, cx, 0.16, z0 + 0.06, C.mats.BRICK, { tile: 0.6 }); if (has('out-coping')) lay('out-coping', cx - r - 0.12, z0 + 0.06, cx + r + 0.12, z0 + 0.06, 0.32); else k.box(2 * r + 0.24, 0.03, 0.16, cx, 0.335, z0 + 0.06, 0xb8b0a4);
    k.colliders.push({ min: new THREE.Vector3(cx - r * 0.75, 0, z0 - rz * 0.9), max: new THREE.Vector3(cx + r * 0.75, 0.3, z0) });
    for (let i = 0; i < 12; i++) { const a0 = i / 12 * PI, a1 = (i + 1) / 12 * PI, xa = cx + Math.cos(a0) * r, xb = cx + Math.cos(a1) * r, zb2 = z0 - Math.max(Math.sin(a0), Math.sin(a1)) * rz; k.blockers.push({ x0: Math.min(xa, xb) - 0.08, x1: Math.max(xa, xb) + 0.08, z0: zb2 - 0.1, z1: z0 + 0.12, y1: 0.4, hard: true }); }
    // the conifer: a Norway spruce, about the height of the house's ridge (half the size it really got), warm lights round it
    { const tx = cx - 0.45, tz = z0 - 1.0, Ht = 4.4; await instead(k, 'out-spruce', grow(tx, 0.29, tz, 0.3, 1, { by: 0.05, leaves: 0.006 }), async () => { stick(k, new THREE.Vector3(tx, 0.3, tz), new THREE.Vector3(tx, Ht, tz), 0.12, 0.03, 0x4a3426, 6);
      const tiers = 20; for (let t = 0; t < tiers; t++) { await step(); const f = t / tiers, y = 0.5 + f * (Ht - 0.55), rr = 1.15 * Math.pow(1 - f, 0.9) + 0.1, n = Math.max(6, Math.round(12 * (1 - f)) + 5);
        for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + t * 0.7, bx = tx + Math.cos(a) * rr, bz = tz + Math.sin(a) * rr, by = y - rr * 0.25; stick(k, new THREE.Vector3(tx, y, tz), new THREE.Vector3(bx, by, bz), 0.03, 0.01, 0x3a2a1e, 4);
          for (let j = 0; j < 5; j++) { windy({ sway: 0.035, flutter: 0.006, base: 0.3, h: Ht }, () => { const q = 0.25 + j * 0.18, gg = new THREE.IcosahedronGeometry(0.13 + 0.1 * (1 - f), 0); gg.scale(1.5, 0.45, 1.2); gg.rotateY(a); gg.rotateZ(0.2); k.parts.push(part(gg, [0x1e3a22, 0x24452a, 0x1a3420, 0x2a4a2c][(i + j + t) % 4], [tx + (bx - tx) * q, y + (by - y) * q - 0.04, tz + (bz - tz) * q])); }); await step(); } }
        for (let i = 0; i < 9 - Math.floor(f * 6); i++) { const a = i / (9 - Math.floor(f * 6)) * PI * 2 + t, r2 = rr * 0.85; fl.add(tx + Math.cos(a) * r2, y - r2 * 0.2, tz + Math.sin(a) * r2, [0xffd890, 0xfff0c8, 0xffc060][i % 3], 0.018, i % 2 === 0); } }
      k.parts.push(part(new THREE.ConeGeometry(0.12, 0.5, 6), 0x24452a, [tx, Ht + 0.15, tz])); }); fl.add(tx, Ht + 0.36, tz, 0xffe080, 0.05, true); }
    await step();
    // the big pink hydrangea, box balls, the red-leaved photinia, little white planters along the front of it
    { const hx = cx + 1.35, hz = z0 - 0.9; await instead(k, 'out-hydrangea', grow(hx, 0.29, hz, 0.4, 0.98, { by: 0.04 }), async () => { bush(hx, 0.85, hz, 0.7, [0x3a6a2a, 0x4a7a30, 0x2e5a22], 50, 0.8); for (let i = 0; i < 44; i++) { const u = rnd() * 0.9 + 0.1, a = rnd() * PI * 2, s2 = Math.sqrt(1 - u * u); await step(); windy({ sway: 0.04, flutter: 0.007, base: 0.3, h: 1.1 }, () => k.parts.push(part(new THREE.IcosahedronGeometry(0.11 + rnd() * 0.05, 1), [0xe87aa8, 0xd8609a, 0xf0a0c0, 0xc8508a][i % 4], [hx + Math.cos(a) * s2 * 0.72, 0.85 + u * 0.55, hz + Math.sin(a) * s2 * 0.72]))); } }); }
    for (const [bx, bz, rr] of [[cx - 1.9, z0 - 0.5, 0.36], [cx - 1.2, z0 - 1.9, 0.34], [cx + 0.6, z0 - 2.2, 0.3], [cx + 2.0, z0 - 0.35, 0.32]]) { instead(k, 'out-boxball', grow(bx, 0.29, bz, bx * 3, rr / 0.355, { by: 0.02 }), () => bush(bx, 0.3 + rr * 0.95, bz, rr, [0x1e4a1e, 0x2a5a24, 0x24521e], 0, 0.95)); await step(); }
    { const px = cx + 0.55, pz = z0 - 0.45; instead(k, 'out-photinia', grow(px, 0.29, pz, 1.1, 0.98), () => bush(px, 0.75, pz, 0.42, [0x8a1a1a, 0xa82a22, 0x5a3a22, 0x6a2a1a], 34, 1.1)); }
    for (const [x, z] of [[cx - 1.6, z0 - 0.3], [cx + 0.2, z0 - 0.28], [cx + 1.8, z0 - 0.3]]) { instead(k, ['out-whitepot', 'out-basket-plant'], [set(x, 0.29, z), grow(x, 0.49, z, x * 5, 0.52, { by: 0.012 })], () => { k.box(0.26, 0.24, 0.26, x, 0.12, z, 0xf4f4f0); bush(x, 0.3, z, 0.14, [0x3a6a2a, 0x2e5a22], 10); }); k.blockers.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, y1: 0.4 }); await step(); } }
  await step();
  out.bed = BED;
  // the cobalt blue pot with the cordyline against the front wall, at the far end of the living room's window (by the porch it stood in the way out to the left, and the view),
  // hanging baskets on the brick corners, a wreath on the porch post
  { const px = -4.6, pz = 0.14; instead(k, ['out-bluepot', 'out-cordyline'], [set(px, 0, pz), grow(px, 0.395, pz, 0.8, 1, { by: 0.05, leaves: 0.004 })], () => { k.cyl(0.22, 0.16, 0.42, px, 0.21, pz, 0x1a3aa8, 16); k.cyl(0.22, 0.22, 0.02, px, 0.42, pz, 0x2a1e14, 16); for (let i = 0; i < 26; i++) { const a = i * 2.4, up = 0.3 + (i % 5) * 0.12; stick(k, new THREE.Vector3(px, 0.6, pz), new THREE.Vector3(px + Math.cos(a) * 0.45, 0.6 + up + 0.4, pz + Math.sin(a) * 0.45), 0.012, 0.004, [0x4a6a2a, 0x5a7a32, 0x3a5a24][i % 3], 3); } stick(k, new THREE.Vector3(px, 0.42, pz), new THREE.Vector3(px, 0.75, pz), 0.04, 0.035, 0x6a5a3a, 6); });
    k.blockers.push({ x0: px - 0.25, x1: px + 0.25, z0: pz - 0.25, z1: pz + 0.25, y1: 1.2 }); }
  for (const [x, z] of [[XHW - 0.25, 0.2], [E + 0.2, 0.2]]) { const wx = x > 0 ? E - 0.12 : XHW + 0.06; instead(k, ['out-basket', 'out-basket-plant'], [set(wx, 1.6, ZF + 0.125), grow(wx, 1.585, ZF + 0.125 + 0.273, x * 2, 1, { by: 0.02, leaves: 0.008 })], () => { k.box(0.4, 0.03, 0.03, x, 1.95, z - 0.0, 0x1a1a1a); k.cyl(0.006, 0.006, 0.3, x + (x > 0 ? 0.15 : -0.15), 1.8, z + 0.2, 0x333333, 4); k.cyl(0.2, 0.13, 0.18, x + (x > 0 ? 0.15 : -0.15), 1.6, z + 0.2, 0x2a2a1e, 12); bush(x + (x > 0 ? 0.15 : -0.15), 1.65, z + 0.2, 0.22, [0x3a6a2a, 0x4a7a30], 18); for (let i = 0; i < 12; i++) k.parts.push(part(sph(0.03, 5, 4), [0xc62828, 0xf4f4f4, 0xe87aa8][i % 3], [x + (x > 0 ? 0.15 : -0.15) + Math.cos(i) * 0.2, 1.6 + Math.sin(i * 2) * 0.1, z + 0.2 + Math.sin(i) * 0.2])); }); }
  await step();
  // the golden privet hedge and the raised bed along the right-hand boundary
  { const x0 = XPE - 0.7, x1 = XPE - 0.05; if (has('out-coping')) { k.texBox(x1 - x0, 0.385, 7.4, (x0 + x1) / 2, 0.1925, 2.1, C.mats.BRICK, { tile: 0.6, collide: true }); lay('out-coping', x0 + 0.055, -1.6, x0 + 0.055, 5.8, 0.383); for (const z of [-1.545, 5.745]) lay('out-coping', x0 + 0.13, z, x1, z, 0.383); } else R(x0, -1.6, x1, 5.8, 0.4, 0.2, 0x9a4a32, { collide: true }); k.box(x1 - x0 - 0.06, 0.02, 7.3, (x0 + x1) / 2, 0.41, 2.1, 0x3a2a1e);
    const HN = 7, HL = 7.4 / HN; await instead(k, [0, 1, 0, 1, 1, 0, 1].map(i => 'out-privet-' + (1 + i)), Array.from({ length: HN }, (_, i) => grow((x0 + x1) / 2, 0.4, -1.6 + HL * (i + 0.5), -PI / 2, [HL * 1.1 / 1.18, 1 + (i % 3 - 1) * 0.02, 1], { by: 0.035 })), async () => { for (let z = -1.3; z < 5.8; z += 0.55) { bush((x0 + x1) / 2, 1.1 + rnd() * 0.15, z, 0.55, [0xa89a3a, 0x8a8a2a, 0x6a7a26, 0xb0a040, 0x5a6e24], 30, 1.4); await step(); await step(); } });
    k.blockers.push({ x0, x1: XPE + 0.3, z0: -1.6, z1: 5.8, y1: 2, hard: true }); }
  // Nan's car: a silver little hatchback (taller and shorter than Sandy Bay's Micra), nose to the house, on the drive
  // (the remade ones, which you can drive: hers nose to the road so it can get away, Karen's, Jimmy's and Paul's at the kerb outside)
  if (!C.fling && has(['captur', 'captur-in', 'ecosport', 'ecosport-in', 'juke', 'juke-in'])) { const RZ = ZROAD + 1.06; k.sc = 1.1; park(k, 'captur', FAMCARS.captur, 4.55, 3.2, 0); const PA = has(['bmw', 'bmw-in']); park(k, 'ecosport', FAMCARS.ecosport, PA ? -3.6 : -4.2, RZ, PI / 2); park(k, 'juke', FAMCARS.juke, 9.4, RZ, PI / 2); if (PA) park(k, 'bmw', FAMCARS.bmw, -8.55, RZ, PI / 2);      // (Paul's: behind Karen's, short of next door's drive)
    k.roads = [{ x0: XHW + 0.05, x1: XPE - 1.45, z0: 0.4, z1: ZROAD + 1 }, { x0: -86, x1: 86, z0: ZROAD - 0.02, z1: ZROAD2 + 0.02 }, ...[[ZPAVE + 0.05, ZROAD], [ZROAD2, ZPAVE2 - 0.05]].map(([z0, z1]) => ({ x0: -86, x1: 86, z0, z1, pave: true }))]; k.ends = [{ ax: 'x', dir: -1, at: -80, near: ZROAD + 1.4, far: ZROAD2 - 1.4 }, { ax: 'x', dir: 1, at: 80, near: ZROAD + 1.4, far: ZROAD2 - 1.4 }];
    { const sx = XPE - 1.0; instead(k, 'out-sign-car', set(sx, 0, 4.6), () => { backing(k, 0.5, 0.12, [sx, 0.75, 4.6], [0, 0, 0], 0xf4f0e6, 0.02, 0.02); k.box(0.04, 0.7, 0.04, sx, 0.35, 4.57, 0x6a4a2a); }); k.label("NAN'S LITTLE GREY CAR. 30 MPH, ALWAYS. EVEN ON THE A130.", 0.5, 0.12, [sx, 0.75, 4.6], [0, 0, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 44 }); await step(); } }
  else { const n0 = C.scene.children.length, cx = 4.55, cz = 3.4; nissan(C.scene, k, cx, cz, PI, { color: 0xb8bcc2, plate: 'NAN 1' }); await step();
    const M = new THREE.Matrix4().makeTranslation(cx, 0, cz).multiply(new THREE.Matrix4().makeScale(1.03, 1.12, 0.92)).multiply(new THREE.Matrix4().makeTranslation(-cx, 0, -cz));
    for (const o of C.scene.children.slice(n0)) { if (o.userData.sign) { o.position.applyMatrix4(M); continue; } if (o.isMesh) { o.geometry.applyMatrix4(M); o.geometry.computeBoundingSphere(); o.userData.keep = true; } }
    backing(k, 0.5, 0.12, [cx + 1.15, 0.75, cz + 1.4], [0, 0, 0], 0xf4f0e6, 0.02, 0.02); k.box(0.04, 0.7, 0.04, cx + 1.15, 0.35, cz + 1.37, 0x6a4a2a); await step();      // (on a stake by the car)
    k.label("NAN'S LITTLE SILVER CAR. 30 MPH, ALWAYS. EVEN ON THE A130.", 0.5, 0.12, [cx + 1.15, 0.75, cz + 1.4], [0, 0, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 44 }); await step(); }
  await step();
  k.label("SANTA: PLEASE STOP HERE (NAN HAS BEEN GOOD. MOSTLY.)", 0.5, 0.32, [-4.6, 0.7, 5.3], [0, 0.2, 0], { bg: '#c62828', fg: '#fff', border: '#ffd84a', size: 52 }); await step(); instead(k, 'out-sign-santa', set(-4.6, 0, 5.3, 0.2), () => { k.box(0.04, 0.6, 0.04, -4.6, 0.3, 5.26, 0x6a4a2a); backing(k, 0.5, 0.32, [-4.6, 0.7, 5.3], [0, 0.2, 0], 0x6a4a2a, 0.02, 0.015); });
  // the house's own lights: icicles along the front eaves and the porch, a wreath on the door
  C.icicles(XHW - 0.3, E + 0.3, ZF + 0.35, 0xf4f8ff, 30, EAVE_() - 0.15); C.icicles(LW - 0.3, XHW, ZLF + 0.35, 0xf4f8ff, 18, EAVE_() - 0.15);
  out.activities.push({ x: 1.0, z: -10.6, yaw: PI, pose: 'chat' }, { x: -1.5, z: -11.6, yaw: -PI / 2, pose: 'drink' }, { x: 5.0, z: -11.5, yaw: PI, pose: 'phone' });

  await step();
  // ======================================================== WHAT'S INDOORS OUT HERE (the sheds), the fish swimming
  const IN = [[WOOD.x0, WOOD.z0, WOOD.x1, WOOD.z1], [MSHED.x0, MSHED.z0, MSHED.x1, MSHED.z1]];
  out.indoors = (x, z) => IN.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  let swDx = 0;
  out.update = (dt, t) => { if (out.swing) { const an = Math.sin(t * 0.9) * 0.035; out.swing.rotation.z = an;
      // the seats ride with the bench (in the world's own units: the level is scaled across the ground by room.scale), and so does whoever's sat on it
      const S = out.scale || 1, dx = Math.sin(an) * out.swingL * S, dd = dx - swDx; swDx = dx; const cast = (typeof window !== 'undefined' && window.XM && window.XM.cast) || [];
      for (const st of out.swingSeats) { if (st.x0 == null) st.x0 = st.x; st.x = st.x0 + dx; for (const c of cast) { const r = c.rag && c.rag.root; if (r && c.seated && !c.glide && Math.abs(r.x - st.x + dd) < 0.3 && Math.abs(r.z - st.z) < 0.3) r.x += dd; } } } for (const f of out.fish) { const a = t * f.sp + f.ph; f.m.position.set(f.cx + Math.cos(a) * f.r * 1.6, 0.3, f.cz + Math.sin(a) * f.r); f.m.rotation.y = -a - PI / 2 * (f.sp > 0 ? 1 : -1) + PI; } };
  return out;
}
const EAVE_ = () => 2.5;
function BGUmerge(list) { const all = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of all) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0; for (const g of all) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g; }

// Grandad's pegboard: brown hardboard full of holes, every tool's outline drawn round in white so it goes back in the right place
// (every tool drawn round, just where it hangs: the places are out-pegtools' own, tools/things/more_out.py, in metres across from the board's middle and up from
// the bench. The pliers' outline is all there is of the pliers)
function pegboardTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 402; const g = c.getContext('2d'), M = 1024 / 2.035, X = (x) => (x + 1.0175) * M, Y = (y) => (0.95 - y) * M, BD = '#9a7a52', LINE = '#f2efe2';
  g.fillStyle = BD; g.fillRect(0, 0, 1024, 402); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(70,44,20,0.06)' : 'rgba(230,200,150,0.06)'; g.fillRect((i * 397) % 1024, (i * 211) % 402, 30 + (i % 7) * 14, 1.5); }
  const line = (L, w) => { g.lineWidth = w; for (const P of L) { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); } };
  const round = (L, fat) => { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = LINE; line(L, (fat + 0.026) * M); g.strokeStyle = BD; line(L, (fat + 0.014) * M); };
  round([[[-0.985, 0.575], [-0.985, 0.607], [-0.58, 0.69], [-0.53, 0.70], [-0.49, 0.66], [-0.49, 0.58], [-0.53, 0.56], [-0.58, 0.575], [-0.985, 0.575]], [[-0.9, 0.6], [-0.5, 0.63]]], 0.022); g.fillStyle = BD; g.fillRect(X(-0.97), Y(0.6), 0.44 * M, 0.02 * M);      // the saw
  round([[[-0.3575, 0.50], [-0.3575, 0.80]], [[-0.425, 0.79], [-0.40, 0.807], [-0.295, 0.80]]], 0.026);                                      // the hammer
  for (let i = 0; i < 4; i++) { const x = -0.1375 + i * 0.066, L = 0.2 - i * 0.022; round([[[x, 0.62 - L / 2], [x, 0.62 + L / 2]]], 0.022 - i * 0.002); }      // spanners
  for (let i = 0; i < 4; i++) round([[[0.1925 + i * 0.055, 0.565], [0.1925 + i * 0.055, 0.745]]], 0.014);                                    // screwdrivers
  round([[[0.5905, 0.55], [0.603, 0.60], [0.5775, 0.69], [0.5835, 0.75]], [[0.5645, 0.55], [0.552, 0.60], [0.5775, 0.69], [0.5715, 0.75]]], 0.012);      // the pliers (gone for the moment)
  g.fillStyle = 'rgba(40,24,10,0.75)'; for (let y = 10; y < 402; y += 25) for (let x = 12; x < 1024; x += 25) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
  g.fillStyle = LINE; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('PLIERS — WHO HAS THEM?', X(0.5), Y(0.45));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
