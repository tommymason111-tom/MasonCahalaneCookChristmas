// TEWKES ROAD, CANVEY ISLAND: the street outside Nan's (number 10). A straight residential road of detached 1960s/70s
// bungalows, as the family's Street View photos show it: red-brown brick with white-rendered front gables, brown
// concrete-tile roofs (one or two with a chimney), white or grey uPVC, open-plan block-paved drives and little front
// gardens, brown fences between them, concrete pavements with dropped kerbs at the drives, a tarmac road, wooden
// telegraph poles with the wires running to the houses, street lamps. (OpenStreetMap was out of reach from here, so the
// layout is inferred from the photos: plots about 16 m wide either side and opposite, the road about 6 m wide.)
// The near neighbours are built properly; the rest of the road (both ways, into the fog) are cheap instanced bungalows.
import * as THREE from 'three';
import { step } from '../pace.js';
import * as TX from './tewkes_tex.js';
import { surf, mat as surfMat, matFor } from '../surfaces.js';
import { hipRoof } from './tewkes_bung.js';
import { stick, lampPost, car, BULBS } from './tewkes_props.js';
import { part, sph, windy } from '../geo.js';
import { has, stand, instead } from './stand.js';
import { leafBush, LEAFY_HI } from './outdoor.js';
import { ZPAVE, ZROAD, ZROAD2, ZPAVE2, XPW, XPE, FLANE } from './tewkes_plan.js';

const FRONT2 = 21.4;            // the fronts of the bungalows across the road

// THE KERBS, both sides, all one shape: concrete stones 0.9 m long (tools/surfaces/street.py has their joints, their grit and the dirt at their feet), leaning back a little from the road, their top edges
// rubbed round. Down to next to nothing across each drive, with a sloped stone either side of it, and down to the road at the side roads
function kerbs(tex, drops) {
  const P = [], N = [], U = [], I = [], W = 0.15, shape = (h) => { const e = Math.min(0.022, h * 0.6), f = e * 0.36, L = [[0, -0.003, -1, 0.05], [f * 0.6, h - e, -0.97, 0.25], [f * 1.5, h - f, -0.7, 0.72], [e * 1.35, h, 0, 1], [W - f, h, 0, 1], [W, h - f, 0.7, 0.72], [W, -0.003, 1, 0.05]]; let v = 0; return L.map(([d, y, a, b], i) => { if (i) v += Math.hypot(d - L[i - 1][0], y - L[i - 1][1]); return [d, y, a, b, i < 6 ? 0.03 + v / 0.31 : 0.62]; }); };
  const run = (x0, x1, h0, h1, z, s) => { const n = Math.max(1, Math.round((x1 - x0) / 0.9)), A = shape(h0), B = shape(h1), at = P.length / 3; [[x0, A, 0], [x1, B, n]].forEach(([x, Q, u]) => { for (const [d, y, a, b, v] of Q) { P.push(x, y, z - s * d); const l = Math.hypot(a, b); N.push(0, b / l, -s * a / l); U.push(u, v); } }); for (let i = 0; i < 6; i++) { const a = at + i, b = a + 7, q = s > 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b]; I.push(...q); } };
  for (const [z, s, cuts] of [[ZROAD, 1, [[-47.5, -41.5, 0.004], ...drops.map(([a, b]) => [a, b, b - a > 5 ? 0.012 : 0.04])]], [ZROAD2, -1, [[46.5, 52.5, 0.004]]]]) { let a = -90, low = 0; for (const [c0, c1, h] of [...cuts.sort((p, q) => p[0] - q[0]), [90, 90, 0]]) { const from = a + (low ? 0.9 : 0), to = c0 - (h ? 0.9 : 0); if (low) run(a, from, low, 0.12, z, s); run(from, to, 0.12, 0.12, z, s); if (h) run(to, c0, 0.12, h, z, s); if (h > 0.01) run(c0, c1, h, h, z, s); a = c1; low = h; } }
  const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere();
  g.setAttribute('xmLm', new THREE.BufferAttribute(new Int16Array(n * 2).fill(-32767), 2, true)); g.userData.xmOut = true;      // (lit by the picture of the ground they're on: lightout.js)
  const m = new THREE.Mesh(g, surfMat(tex)); m.name = 'the kerbs'; m.receiveShadow = true; return m;
}

export async function buildStreet(C, H) {
  const { k, Q, fl, PI, R, polyFloor } = C;
  const BRICK = C.mats.BRICK, REND = surf('render', 1.2, TX.renderTex, '#ecebe5'), CONC = 0xb4b0a8, KERB = 0xa8a49c;
  const rendMat = matFor('render', 1.2, () => new THREE.MeshLambertMaterial({ map: (() => { const t = REND.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), side: THREE.DoubleSide }), { side: THREE.DoubleSide }, '#ecebe5');

  await step();
  // ======================================================== THE ROAD, THE PAVEMENTS, THE KERBS
  // (the pavement stops under the kerbstones: right up to their face, it showed as a pale line along their foot)
  const stones = surf('kerb', [0.9, 0.3], () => null), UNDER = stones ? 0.05 : 0;
  polyFloor([[[-90, ZPAVE], [90, ZPAVE], [90, ZROAD - UNDER], [-90, ZROAD - UNDER]], [[-90, ZROAD2 + UNDER], [90, ZROAD2 + UNDER], [90, ZPAVE2], [-90, ZPAVE2]], [[-49.5, -40], [-47.5, -40], [-47.5, ZPAVE], [-49.5, ZPAVE]], [[-41.5, -40], [-39.5, -40], [-39.5, ZPAVE], [-41.5, ZPAVE]],
    [[44.5, ZPAVE2], [46.5, ZPAVE2], [46.5, 60], [44.5, 60]], [[52.5, ZPAVE2], [54.5, ZPAVE2], [54.5, 60], [52.5, 60]]], surf('drive', 2.2, TX.driveTex), 0.003, 2.2); await step();
  polyFloor([[[-90, ZROAD], [90, ZROAD], [90, ZROAD2], [-90, ZROAD2]], [[-47.5, -40], [-41.5, -40], [-41.5, ZROAD], [-47.5, ZROAD]], [[46.5, ZROAD2], [52.5, ZROAD2], [52.5, 60], [46.5, 60]]], surf('road', 2, () => surf('tarmac', 2, TX.tarmacTex, '#3f4043'), '#3f4043'), 0.0025, 2.0);
  // kerbs (dropped at the drives), the gullies, a give-way at each junction
  const drops = [[0.2, 5.4], [-14.0, -11.0], [12.0, 15.0], [-30.0, -27.2], [28.0, 30.8]];
  await step();
  if (stones) C.scene.add(kerbs(stones, drops)); else for (const [z, s] of [[ZROAD, 1], [ZROAD2, -1]]) { let a = -90; const cuts = s > 0 ? [[-47.5, -41.5], ...drops].sort((p, q) => p[0] - q[0]) : [[46.5, 52.5]];
    for (const [c0, c1] of cuts) { if (c0 > a) k.box(c0 - a, 0.12, 0.15, (a + c0) / 2, 0.06, z - s * 0.075, KERB); if (s > 0 && c1 - c0 < 5) k.box(c1 - c0, 0.04, 0.15, (c0 + c1) / 2, 0.02, z - s * 0.075, KERB); a = c1; } k.box(90 - a, 0.12, 0.15, (a + 90) / 2, 0.06, z - s * 0.075, KERB); }
  for (const x of [-20, 6, 30]) if (!stand(k, 'out-gully', x, 0.002, ZROAD + 0.25, 0, { out: true })) k.box(0.5, 0.01, 0.3, x, 0.005, ZROAD + 0.25, 0x222222);
  for (const [x, z, ry] of [[-44.5, ZROAD - 0.3, 0], [49.5, ZROAD2 + 0.3, 0]]) for (let i = 0; i < 6; i++) k.box(0.5, 0.006, 0.1, x - 2.5 + i, 0.006, z, 0xe8e8e0);
  await step();
  // (nobody wanders into the neighbours' gardens or the houses across the road: the edge of the pavement is as far as anyone goes)
  k.blockers.push({ x0: -14, x1: 14, z0: ZPAVE2 + 0.1, z1: 17.5, y1: 1, hard: true }, { x0: -14, x1: XPW, z0: -18, z1: ZPAVE - 0.05, y1: 2, hard: true }, ...(C.fling ? [{ x0: XPE, x1: 32, z0: -18, z1: FLANE.z0, y1: 2, hard: true }, { x0: XPE, x1: 32, z0: FLANE.z1, z1: ZPAVE - 0.05, y1: 2, hard: true }, { x0: FLANE.x1, x1: 32, z0: -18, z1: ZPAVE, y1: 2, hard: true }] : [{ x0: XPE, x1: 14, z0: -18, z1: ZPAVE - 0.05, y1: 2, hard: true }]));      // (Fling: a strip open over next door's back garden)
  // the street sign at the end of the drive
  { const sign = TX.streetSignTex('TEWKES ROAD', 'CANVEY ISLAND · SS8'); await step(); for (const [x, z, ry] of [[-6.8, ZPAVE + 0.2, 0], [9.0, ZPAVE2 + 0.25, PI]]) { if (!stand(k, 'out-streetsign', x, 0, z, ry, { out: true })) { for (const dx of [-0.55, 0.55]) k.box(0.06, 1.0, 0.06, x + dx, 0.5, z, 0x2a2a2a); k.box(1.25, 0.32, 0.04, x, 1.0, z, 0x2a2a2a); } k.label('TEWKES ROAD', 1.2, 0.28, [x, 1.0, z + (ry ? -0.025 : 0.025)], [0, ry, 0], { tex: sign }); } }

  await step();
  // ======================================================== TELEGRAPH POLES AND WIRES, STREET LAMPS
  const pole = (x, z) => { instead(k, 'out-pole', [x, 0, z, 0, { out: true }], () => { k.cyl(0.11, 0.14, 8.0, x, 4.0, z, 0x5a4a3a, 8, { block: true }); k.box(1.1, 0.1, 0.1, x, 7.4, z, 0x4a3a2a); for (const dx of [-0.45, -0.15, 0.15, 0.45]) k.cyl(0.03, 0.03, 0.08, x + dx, 7.48, z, 0x8a8a8a, 6); for (let i = 0; i < 6; i++) k.box(0.14, 0.02, 0.04, x, 0.6 + i * 0.3, z + 0.12, 0x6a6a6a); }); return new THREE.Vector3(x, 7.5, z); };
  const wire = (a, b, sag = 0.5) => { const n = 10; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, P = (t) => new THREE.Vector3().lerpVectors(a, b, t).add(new THREE.Vector3(0, -sag * 4 * t * (1 - t), 0)); stick(k, P(t0), P(t1), 0.008, 0.008, 0x1a1a1a, 3); } };
  const poles = [-56, -32, -7.4, 17, 41].map(x => pole(x, ZPAVE + 0.35));
  for (let i = 0; i < poles.length - 1; i++) { await step(); wire(poles[i], poles[i + 1], 0.6); wire(poles[i].clone().add(new THREE.Vector3(0.3, -0.05, 0)), poles[i + 1].clone().add(new THREE.Vector3(0.3, -0.05, 0)), 0.65); await step(); }
  wire(poles[2], new THREE.Vector3(-1.5, 3.4, -0.2), 0.45); wire(poles[2], new THREE.Vector3(-11.0, 3.2, 0.0), 0.4); wire(poles[3], new THREE.Vector3(12.5, 3.2, 0.2), 0.4); wire(poles[2], new THREE.Vector3(-4.0, 3.2, FRONT2 + 0.1), 0.6); wire(poles[3], new THREE.Vector3(14.0, 3.2, FRONT2 + 0.1), 0.6);
  await step();
  for (const [x, z] of [...poles.map(p => [p.x, p.z]), [4.2, ZPAVE2 + 0.4], [-24, ZPAVE + 0.4], [28, ZPAVE + 0.4], [-40, ZPAVE2 + 0.4]]) k.blockers.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, y1: 3 }); for (const [x, z] of [[-6.8, ZPAVE + 0.2], [9.0, ZPAVE2 + 0.25]]) k.blockers.push({ x0: x - 0.65, x1: x + 0.65, z0: z - 0.06, z1: z + 0.06, y1: 1.1 });      // (solid: the cars can come up on the pavement)
  lampPost(k, 4.2, ZPAVE2 + 0.4, PI); lampPost(k, -24, ZPAVE + 0.4, 0); lampPost(k, 28, ZPAVE + 0.4, 0); lampPost(k, -40, ZPAVE2 + 0.4, PI);

  // ======================================================== THE NEAR NEIGHBOURS (detailed): brick bungalows with rendered front gables
  const neighbour = async (x0, x1, zf, dir, { v = 0, chimney = false, gable = 'right', door = 'left', render = true, win = 0xf4f2ec, lights = null, drive = 'left', D = 9.6, car: carCol = null, model = null } = {}) => {
    const Wd = x1 - x0, zb = zf - dir * D, zc = (zf + zb) / 2, cx = (x0 + x1) / 2, F = (o) => zf + dir * o, ry = dir > 0 ? 0 : PI;
    k.texBox(Wd, 2.5, D, cx, 1.25, zc, BRICK, { tile: 0.6, collide: true, block: true });
    // the roof: hipped, with a front gable over one half (rendered white, white bargeboards)
    const zlo = Math.min(zf, zb) - 0.35, zhi = Math.max(zf, zb) + 0.35, roofMat = C.mats.roofMats[v % C.mats.roofMats.length];
    const main = hipRoof(Q, k, roofMat, { x0: x0 - 0.35, x1: x1 + 0.35, z0: zlo, z1: zhi, y: 2.5, p: 0.55 + (v % 3) * 0.04, axis: 'x', gutter: 4 });
    await step(); if (gable) { const gx0 = gable === 'right' ? cx + 0.2 : x0, gx1 = gable === 'right' ? x1 : cx - 0.2, gw = gx1 - gx0 + 0.6, depth = 4.5, ga = gx0 - 0.3, gb = gx1 + 0.3, gz0 = dir > 0 ? zf - depth : zf - 0.3, gz1 = dir > 0 ? zf + 0.3 : zf + depth;
      const R2 = hipRoof(Q, k, roofMat, { x0: ga, x1: gb, z0: gz0, z1: gz1, y: 2.5, p: 0.6, axis: 'z', gutter: 4, ends: dir > 0 ? { z1: 'open' } : { z0: 'open' }, edges: dir > 0 ? { x0: true, x1: true, z0: false, z1: false } : { x0: true, x1: true, z0: false, z1: false } });
      const tan = (R2.top - 2.5) / (gw / 2), sh = new THREE.Shape([new THREE.Vector2(gx0, 2.5 + 0.3 * tan), new THREE.Vector2(gx1, 2.5 + 0.3 * tan), new THREE.Vector2((gx0 + gx1) / 2, R2.top - 0.03)]);
      if (render) { const g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.2, p.getY(i) / 1.2); g.translate(0, 0, F(0.01)); Q.geo(rendMat, g); k.box(gx1 - gx0, 1.7, 0.02, (gx0 + gx1) / 2, 2.5 - 0.85 + 0.15, F(0.012), 0xf2f0ea); }
      const len = Math.hypot(gw / 2, R2.top - 2.5), ang = Math.atan2(R2.top - 2.5, gw / 2); for (const s of [-1, 1]) k.box(len, 0.18, 0.04, (gx0 + gx1) / 2 - s * gw / 4, (2.5 + R2.top) / 2 - 0.06, F(0.32), 0xf4f2ec, { rot: [0, 0, s * ang] }); }
    if (chimney) { const chx = x0 + Wd * 0.3, chz = zc, ch = main.top + 0.8; k.texBox(0.55, ch - 2.0, 0.9, chx, 2.0 + (ch - 2.0) / 2, chz, BRICK, { tile: 0.6 }); if (!stand(k, 'out-chimpot', chx, ch, chz, 0, { out: true })) { k.box(0.65, 0.08, 1.0, chx, ch + 0.04, chz, 0x8a8478); k.cyl(0.09, 0.11, 0.3, chx, ch + 0.22, chz, 0xb86a3a, 8); } }
    await step();
    // a TV aerial, the windows (white or anthracite), the door with a little canopy, the drive and a bit of front garden
    { const ax = x0 + Wd * 0.65, ay = main.top; if (!stand(k, 'out-aerial', ax, ay - 0.2, zc, 0.3 * v, { out: true })) { k.cyl(0.015, 0.015, 1.5, ax, ay + 0.6, zc, 0x9a9a9a, 6); for (let i = 0; i < 6; i++) k.box(0.012, 0.012, 0.5 - i * 0.05, ax + 0.05 + i * 0.07, ay + 1.25, zc, 0x9a9a9a); } }
    const gw0 = gable === 'right' ? cx + 0.8 : x0 + 0.8, gw1 = gable === 'right' ? x1 - 0.8 : cx - 0.8, ow0 = gable === 'right' ? x0 + 0.8 : cx + 0.8;
    C.appliedWin('x', zf, dir, (gw0 + gw1) / 2, 1.45, gw1 - gw0, 1.2, C.mats.winMats[v % 6], { bars: 2, frame: win, lights: lights ? lights[0] : null, nets: true });
    await step(); C.appliedWin('x', zf, dir, ow0 + 0.8, 1.5, 1.4, 1.1, C.mats.darkGlass, { bars: 1, frame: win });
    const dx = door === 'left' ? x0 + Wd * 0.45 : x0 + Wd * 0.55, DM = 'out-ndoor-' + (v % 4); if (!stand(k, DM, dx, 0, zf, ry, { out: true })) k.box(0.95, 2.05, 0.05, dx, 1.03, F(0.03), [0xf4f4f0, 0x3a3d42, 0x6a1a24, 0x1e4a32][v % 4]); if (!stand(k, 'out-wreath', dx, 1.5, F(0.048), ry, { out: true })) Q.add(C.mats.wreathMat, 0.34, 0.34, dx, 1.5, F(0.06), ry);
    if (!has(DM)) { k.box(1.3, 0.08, 0.8, dx, 2.3, F(0.4), 0x5a3a2a); k.box(1.1, 0.12, 0.5, dx, 0.06, F(0.3), 0xb8b0a4); }
    await step(); if (lights) C.icicles(x0 - 0.3, x1 + 0.3, F(0.42), lights[1] ? lights[1][0] : 0xf4f8ff, Math.round(Wd * 4), 2.38);
    const fp = dir > 0 ? ZPAVE : ZPAVE2, fz0 = Math.min(zf, fp), fz1 = Math.max(zf, fp);      // (from the front of the house to its own pavement: across the road these used to be laid behind the house)
    polyFloor([[[x0 - 0.9, fz0], [x1 + 0.9, fz0], [x1 + 0.9, fz1], [x0 - 0.9, fz1]]], surf('pave', 1.6, TX.blockPaveTex), 0.0044, 1.6);
    await step(); const lx0 = drive === 'left' ? cx : x0 - 0.6, lx1 = drive === 'left' ? x1 + 0.6 : cx; polyFloor([[[lx0, fz0 + 0.3], [lx1, fz0 + 0.3], [lx1, fz1 - 0.3], [lx0, fz1 - 0.3]]], surf('grass', 1.6, TX.grassTex), 0.011, 1.6);      // (well clear of the paving under it: no flicker from across the road)
    for (let i = 0; i < 4; i++) { const bx = lx0 + 0.6 + i * (lx1 - lx0 - 1.2) / 3, bz = (fz0 + fz1) / 2 + (i % 2 - 0.5) * 1.2, r = 0.35 + (i % 3) * 0.12; { const col = [0x2a5a24, 0x3a6a2a, 0x8a1a1a, 0xd8609a][(i + v) % 4], kind = ['out-far-box', 'out-far-green', 'out-far-red', 'out-far-pink'][(i + v) % 4]; if (stand(k, kind, bx, 0.01, bz, i * 1.7 + v, { out: true, k: r * 2.15, sway: { by: 0.025, leaves: 0.006 } })) {} else if (LEAFY_HI) leafBush(k, bx, r * 0.9, bz, r * 1.05, { base: 0, h: r * 1.9, cols: [col, new THREE.Color(col).multiplyScalar(1.15).getHex(), new THREE.Color(col).multiplyScalar(0.85).getHex()] }); else windy({ sway: 0.025, flutter: 0.006, base: 0, h: r * 1.9 }, () => k.parts.push(part(new THREE.IcosahedronGeometry(r, 1), col, [bx, r * 0.9, bz]))); } k.blockers.push({ x0: bx - r, x1: bx + r, z0: bz - r, z1: bz + r, y1: r * 2 }); }
    await step(); if (carCol != null) car(k, drive === 'left' ? x0 + 1.6 : x1 - 1.6, (fz0 + fz1) / 2 + dir * 0.3, dir > 0 ? PI : 0, carCol, { kind: 'hatch', frost: false, model });
    return main; };
  await step();
  const L1 = [[0xff3030, 0x30ff50, 0x3080ff, 0xffd030], [0xfff6e0]], L2 = [[0x80c8ff], [0xffffff]], L4 = [[0xffd030], [0xfff6e0]];
  // our side: next door both ways, one more each way
  await neighbour(-18.6, -9.6, -0.6, 1, { v: 1, chimney: true, gable: 'right', door: 'left', lights: L1, drive: 'right', car: 0x8a1a1a, model: 'pc-car-1' }); await step();
  await neighbour(9.8, 18.8, 0.2, 1, { v: 2, gable: 'left', door: 'right', win: 0x3a3d42, lights: L2, drive: 'left' }); await step();
  await neighbour(-34.6, -25.4, -0.3, 1, { v: 3, gable: 'left', lights: L4 });
  await step();
  await neighbour(25.2, 34.4, 0.0, 1, { v: 4, chimney: true, gable: 'right', lights: L1, car: 0x1e3a6a, model: 'pc-car-4-far' }); await step();
  // the fences between the front gardens (brown, close-boarded, low at the front)
  for (const x of [-9.0, -24.6, 9.2, 24.6]) { k.texBox(0.05, 1.2, 6.0, x, 0.6, 3.0, surf('board', 1.83, TX.closeBoardTex), { tile: 0.8, block: true }); }
  // across the road (their fronts face us)
  const ACROSS = [[-37.5, -28.5, 'left', 0, false], [-21.5, -12.5, 'right', 1, true], [-6.5, 2.5, 'left', 2, false], [9.0, 18.0, 'right', 3, true], [24.5, 33.5, 'left', 4, false]];
  await step();
  for (const [x0, x1, gable, i, ch] of ACROSS) await neighbour(x0, x1, FRONT2, -1, { v: i + 2, chimney: ch, gable, door: i % 2 ? 'left' : 'right', win: i % 2 ? 0x3a3d42 : 0xf4f2ec, lights: [L1, L2, L4][i % 3], drive: i % 2 ? 'left' : 'right', car: i % 2 ? [0xf4f4f0, 0x2a2a2a][i % 2] : null, model: i === 1 ? 'pc-car-4' : 'pc-car-1' }); await step();
  car(k, -16.5, ZROAD + 1.1, PI / 2, 0xc8c8cc, { kind: 'hatch', frost: false, model: 'pc-car-4' }); await step(); car(k, 21.0, ZROAD2 - 1.1, -PI / 2, 0x3a5a8a, { kind: 'saloon', frost: false, model: 'pc-car-2' });

  // ======================================================== THE REST OF THE ROAD (cheap: instanced bungalows into the fog), the backs behind the garden
  { const bodies = [], roofs = [], wins = [];
    const add = (cx, zf, dir, w, d) => { bodies.push([cx, d / 2, zf - dir * d / 2, w, 2.5, d]); roofs.push([cx, 2.5, zf - dir * d / 2, w + 0.7, 1.6, d + 0.7]); for (const ox of [-w * 0.28, w * 0.24]) wins.push([cx + ox, 1.45, zf + dir * 0.02, dir]); };
    for (let x = -88; x <= 88; x += 15.5) { if (Math.abs(x) < 42) continue; add(x, x % 2 ? -0.2 : 0.3, 1, 8.8, 9.4); add(x + 6, FRONT2, -1, 8.8, 9.4); }
    for (let x = -60; x <= 60; x += 15.5) if (Math.abs(x) > 34) add(x, -30.5, -1, 9.0, 9.4);      // the next road's backs, over the back fence: the nearest are done properly,
    for (let i = 0, x = -29; x < 34; i++, x += 15.5) { const w = 9.0, zb = -21.1, zf = -30.5, zc = (zb + zf) / 2, x0 = x - w / 2, x1 = x + w / 2;      // (brick, tiles, gutters, their back windows, a chimney or two, aerials)
      k.texBox(w, 2.5, zb - zf, x, 1.25, zc, BRICK, { tile: 0.6 });
      const r = hipRoof(Q, k, C.mats.roofMats[(i + 1) % C.mats.roofMats.length], { x0: x0 - 0.35, x1: x1 + 0.35, z0: zf - 0.35, z1: zb + 0.35, y: 2.5, p: 0.46 + (i % 3) * 0.03, axis: 'x', gutter: 4, edges: { x0: true, x1: true, z0: false, z1: true } });
      C.appliedWin('x', zb, 1, x0 + 2.2, 1.55, 1.6, 1.05, i % 2 ? C.mats.winMats[i % 6] : C.mats.darkGlass, { bars: 1, frame: i % 2 ? 0x3a3d42 : 0xf4f2ec }); C.appliedWin('x', zb, 1, x1 - 2.1, 1.55, 1.4, 1.05, C.mats.winMats[(i + 2) % 6], { bars: 1, frame: i % 2 ? 0x3a3d42 : 0xf4f2ec, nets: true });
      if (i % 2 && has('out-chimpot')) { const chx = x + 2.4, ch = r.top + 0.7; k.texBox(0.55, ch - 2.0, 0.9, chx, 2.0 + (ch - 2.0) / 2, zc, BRICK, { tile: 0.6 }); stand(k, 'out-chimpot', chx, ch, zc, 0, { out: true }); }
      stand(k, 'out-aerial', x - 1.9, r.top - 0.2, zc, 0.4 + i, { out: true }); await step(); }
    for (let x = -60; x <= 60; x += 15.5) if (Math.abs(x) > 6) add(x + 4, FRONT2 + 22, 1, 9.0, 9.4);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
    const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0.5, 0); { const n = bg.attributes.normal, u = bg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (Math.abs(n.getX(i)) > 0.5 ? 9.4 : 8.8) / 0.6, u.getY(i) * 2.5 / 0.6); }      // (real bricks on them, the size of everybody else's)
    const bi = new THREE.InstancedMesh(bg, C.mats.brickMat, bodies.length); bodies.forEach(([x, , z, w, h, d], i) => bi.setMatrixAt(i, m4.compose(v.set(x, 0, z), q, s.set(w, h, d))));
    const rg = new THREE.CylinderGeometry(0.5, 0.5, 1, 4, 1); rg.rotateY(PI / 4); rg.scale(1, 1, 1); const pos = rg.attributes.position; for (let i = 0; i < pos.count; i++) { if (pos.getY(i) > 0) { pos.setX(i, pos.getX(i) * 0.35); pos.setZ(i, pos.getZ(i) * 0.02); } } rg.translate(0, 0.5, 0); rg.computeVertexNormals(); { const u = rg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4 * 9.8 / 2.6, u.getY(i) * 5.2 / 2.6); } await step();
    const ri = new THREE.InstancedMesh(rg, C.mats.roofMats[1], roofs.length); roofs.forEach(([x, y, z, w, h, d], i) => ri.setMatrixAt(i, m4.compose(v.set(x, y, z), q, s.set(w * 1.41, h, d * 1.41))));
    const wg = new THREE.PlaneGeometry(1.4, 1.1); const wi = new THREE.InstancedMesh(wg, C.mats.winMats[1], wins.length); wins.forEach(([x, y, z, dir], i) => wi.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromEuler(new THREE.Euler(0, dir > 0 ? 0 : PI, 0)), s.set(1, 1, 1))));
    for (const m of [bi, ri, wi]) { m.instanceMatrix.needsUpdate = true; m.userData.keep = true; m.castShadow = false; C.scene.add(m); } }
  await step();
  // trees in the gardens round about
  for (const [x, z, s] of [[-22, -12, 1.2], [20, C.fling ? -17.5 : -14, 1.3], [-9.5, 26, 1.1], [21.2, 26, 1.0], [-40, -6, 1.2], [44, -8, 1.1]]) { if (stand(k, 'out-far-tree', x, 0, z, x, { out: true, k: s, sway: { by: 0.09 * s, leaves: 0.012, from: 0.9 } })) continue; k.cyl(0.18 * s, 0.25 * s, 2.6 * s, x, 1.3 * s, z, 0x4a3a2a, 8); if (LEAFY_HI) leafBush(k, x, 3.6 * s, z, 1.6 * s, { base: 0, h: 5.2 * s, sway: 0.09 * s, flutter: 0.01, cols: [0x34522a, 0x3a5a2a, 0x46663a, 0x2e4a24, 0x506e3a] }); else windy({ sway: 0.09 * s, flutter: 0.01, base: 0, h: 5.2 * s }, () => k.parts.push(part(new THREE.IcosahedronGeometry(1.6 * s, 1), 0x3a5a2a, [x, 3.6 * s, z]))); }
  return {};
}
