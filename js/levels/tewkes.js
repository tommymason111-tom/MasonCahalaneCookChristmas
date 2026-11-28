// NAN'S OLD HOUSE — TEWKES ROAD, CANVEY ISLAND. Christmas Day afternoon at the bungalow where Joan ("Nan") lived for
// decades and Karen and Lisa grew up: a detached 1960s/70s Essex brick bungalow with a hipped roof of brown concrete
// tiles, white uPVC windows (a bay at the front room), a little glazed porch, a low front wall and gate, a concrete drive.
// Everything is on ONE floor. Bungalows and chalet bungalows either side and across the road. Frost on the grass, a
// low winter sun, decorated the way it's always been decorated.
//
// Looking down (x to the right, +z toward the road):
//   z 8.5 .. 12      the front garden (low brick wall, the gate, the path to the porch at x -0.95..0.95), the drive
//                    (x 5.0..8.2) with Paul's car on it; z 12..22.4 the pavements and TEWKES ROAD
//   x -5.6 .. -0.7   z 3.6..8.5 the FRONT ROOM (bay with the tree, gas fire, the suite, the telly in the corner);
//                    z 0.6..3.6 the DINING ROOM (Christmas dinner for 9, the serving hatch); z -3.0..0.6 the KITCHEN
//                    (it runs out the back as a wing: the back door to the garden)
//   x -0.7 .. 0.7    the HALL, front door to the back, every room off it (the height-mark door frame is the lounge's)
//   x 0.7 .. 5.0     z 4.9..8.5 NAN'S BEDROOM; z 2.6..4.9 the BATHROOM (avocado); z -0.6..2.6 KAREN AND LISA'S ROOM
//   x -7.2 .. -5.6   the side passage, front garden to back garden (the side gate's open)
//   z -20.5 .. -0.6  the back garden: the patio, a wide frosty lawn (x -5..4.6, z -16.8..-6.4), the shed, the 1989
//                    greenhouse, the rotary line, the bird bath
import * as THREE from 'three';
import { Kit, brickTex, woodTex } from './kit.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { unitFronts, wheelieBin, fenceTex } from './furniture.js';
import { leafyBall } from './outdoor.js';
import { part, sph, merge, vcLambert } from '../geo.js';
import { photoSlot } from '../portraits.js';
import * as TX from './tewkes_tex.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import { Quads, FairyLights, christmasTree, present, paperChain, tinsel, car, lampPost, gnome, reindeer, stick, rnd, BULBS } from './tewkes_props.js';
import { suitePiece, bed, wardrobe, drawers, bedsideCab, dressingTable, avocadoBath, avocadoBasin, avocadoLoo, openDoor, frame, TEAK } from './tewkes_furn.js';
import { hipRoof, bungalow } from './tewkes_bung.js';
import { NavGrid } from '../nav.js';

const _skyV = new THREE.Vector3();
const FAM = (n) => `./assets/family/${n}.glb`;

export function buildTewkesRoad(scene) {
  const B = { x0: -12, x1: 12, z0: -21, z1: 22.4 };
  const k = new Kit(scene, { ...B, y1: 9 });
  const Q = new Quads(scene), fl = new FairyLights(k), photos = [];
  const R = (x0, z0, x1, z1, h, y, color, opts) => k.box(Math.abs(x1 - x0), h, Math.abs(z1 - z0), (x0 + x1) / 2, y ?? h / 2, (z0 + z1) / 2, color, opts);
  const PI = Math.PI, LAMPC = 0xffe6b8;
  const faceRy = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));     // the Kit's chairs: ry so it faces (tx, tz)
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);            // a person's yaw / a piece's facing toward (tx, tz)
  const soft = (b) => { b.soft = true; return b; };

  // ---------------- materials and textures ----------------
  const BRICK = brickTex(), FENCE = fenceTex();
  const WHITE = 0xf4f2ec, PAINT = 0xefe6d4, SKIRT = 0xf6f2e8, OAK = 0x6a4022, MAHOG = 0x5a2a1a, BRASS = 0xc9a24a;
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const laceMat = new THREE.MeshLambertMaterial({ map: TX.laceTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const frostMat = new THREE.MeshLambertMaterial({ map: TX.frostedGlassTex(), side: THREE.DoubleSide });
  const darkGlass = new THREE.MeshLambertMaterial({ map: skyGlassTex(), color: 0xffffff });
  const winMats = [0, 1, 2, 3, 4, 5].map(v => new THREE.MeshBasicMaterial({ map: TX.bungWindowTex(v), color: 0xd8d0c4 }));
  const roofMat = new THREE.MeshLambertMaterial({ map: rep(TX.roofTileTex(0)), side: THREE.DoubleSide });
  const roofMats = [1, 2, 3, 0].map(v => new THREE.MeshLambertMaterial({ map: rep(TX.roofTileTex(v)), side: THREE.DoubleSide }));
  const ceilMat = new THREE.MeshLambertMaterial({ map: rep(TX.artexTex()), color: 0xf6f0e4, emissive: 0x4a4236 });
  const brickMat = new THREE.MeshLambertMaterial({ map: rep(brickTex()), side: THREE.DoubleSide });
  const wreathMat = new THREE.MeshLambertMaterial({ map: TX.wreathTex(), alphaTest: 0.5, side: THREE.DoubleSide });
  const leadMat = 0x4a4c50;

  // ---- walls with holes, wallpaper, trim (holes: [s0, s1, y0, y1] along the wall)
  function rects(a0, a1, y0, y1, holes) {
    const out = [], push = (s0, s1, b0, b1) => { if (s1 - s0 > 0.004 && b1 - b0 > 0.004) out.push([s0, s1, b0, b1]); };
    const spans = new Map();
    for (const [s0, s1, h0, h1] of holes) { if (s1 <= a0 || s0 >= a1 || h1 <= y0 || h0 >= y1) continue; const a = Math.max(s0, a0), b = Math.min(s1, a1), key = a + '|' + b; if (!spans.has(key)) spans.set(key, { s0: a, s1: b, g: [] }); spans.get(key).g.push([Math.max(h0, y0), Math.min(h1, y1)]); }
    let a = a0;
    for (const { s0, s1, g } of [...spans.values()].sort((p, q) => p.s0 - q.s0)) { push(a, s0, y0, y1); let y = y0; for (const [h0, h1] of g.sort((p, q) => p[0] - q[0])) { push(s0, s1, y, h0); y = h1; } push(s0, s1, y, y1); a = s1; }
    push(a, a1, y0, y1);
    return out;
  }
  function wall(axis, c, a0, a1, y0, y1, holes = [], { t = 0.12, color = PAINT, tex = null, tile = 0.9, block = true } = {}) {
    for (const [s0, s1, b0, b1] of rects(a0, a1, y0, y1, holes)) {
      const len = s1 - s0, mid = (s0 + s1) / 2, hh = b1 - b0, my = (b0 + b1) / 2;
      const w = axis === 'x' ? len : t, d = axis === 'x' ? t : len, x = axis === 'x' ? mid : c, z = axis === 'x' ? c : mid, bl = block && b0 < 0.5;
      if (tex) k.texBox(w, hh, d, x, my, z, tex, { tile: tex === BRICK ? 0.6 : tile, collide: true, block: bl }); else k.box(w, hh, d, x, my, z, color, { collide: true, block: bl });
    }
    if (block && y0 < 0.5) for (const [s0, s1, h0] of holes) if (h0 > 0.3 && s1 > a0 && s0 < a1) k.blockers.push(axis === 'x' ? { x0: s0, x1: s1, z0: c - t / 2, z1: c + t / 2, y1: 2.4 } : { x0: c - t / 2, x1: c + t / 2, z0: s0, z1: s1, y1: 2.4 });
  }
  function skin(axis, f, a0, a1, y0, y1, holes, dir, look, tile = 0.7) {
    const T0 = 0.008, c = f + dir * T0 / 2;
    for (const [s0, s1, b0, b1] of rects(a0, a1, y0, y1, holes)) {
      const len = s1 - s0, mid = (s0 + s1) / 2, hh = b1 - b0, my = (b0 + b1) / 2;
      const w = axis === 'x' ? len : T0, d = axis === 'x' ? T0 : len, x = axis === 'x' ? mid : c, z = axis === 'x' ? c : mid;
      if (typeof look === 'number') k.box(w, hh, d, x, my, z, look); else k.texBox(w, hh, d, x, my, z, look, { tile });
    }
  }
  function trim(axis, f, a0, a1, dir, holes = [], { dado = 0, rail = 0, ceil = CEIL, cove = true } = {}) {
    const run = (y0, y1, dep, ht, y, col) => { for (const [s0, s1] of rects(a0, a1, y0, y1, holes.filter(h => h[2] < y1 && h[3] > y0)).map(r => [r[0], r[1]])) {
      const len = s1 - s0, mid = (s0 + s1) / 2; axis === 'x' ? k.box(len, ht, dep, mid, y, f + dir * dep / 2, col) : k.box(dep, ht, len, f + dir * dep / 2, y, mid, col); } };
    run(0, 0.14, 0.02, 0.14, 0.07, SKIRT);
    if (dado) run(dado - 0.03, dado + 0.03, 0.025, 0.05, dado, OAK);
    if (rail) run(rail - 0.03, rail + 0.03, 0.02, 0.04, rail, SKIRT);
    if (cove) run(ceil - 0.08, ceil, 0.05, 0.07, ceil - 0.035, SKIRT);
  }
  // door architrave round an opening (both faces of a wall of thickness t), the lining, the jambs
  function arch(axis, c, s0, s1, h = 2.05, t = 0.12, col = SKIRT) {
    for (const d of [-1, 1]) { const off = d * (t / 2 + 0.01);
      if (axis === 'x') { k.box(0.07, h, 0.02, s0 - 0.035, h / 2, c + off, col); k.box(0.07, h, 0.02, s1 + 0.035, h / 2, c + off, col); k.box(s1 - s0 + 0.14, 0.07, 0.02, (s0 + s1) / 2, h + 0.035, c + off, col); }
      else { k.box(0.02, h, 0.07, c + off, h / 2, s0 - 0.035, col); k.box(0.02, h, 0.07, c + off, h / 2, s1 + 0.035, col); k.box(0.02, 0.07, s1 - s0 + 0.14, c + off, h + 0.035, (s0 + s1) / 2, col); } }
    axis === 'x' ? k.box(s1 - s0, 0.02, t + 0.01, (s0 + s1) / 2, h + 0.01, c, col) : k.box(t + 0.01, 0.02, s1 - s0, c, h + 0.01, (s0 + s1) / 2, col);
    for (const a of [s0 + 0.01, s1 - 0.01]) axis === 'x' ? k.box(0.02, h, t + 0.01, a, h / 2, c, col) : k.box(t + 0.01, h, 0.02, c, h / 2, a, col);
  }
  // a sign on a wall face: axis = the wall's direction, f = its face, dir = the way the sign faces, a = along, y = up
  function wsign(axis, f, dir, a, y, w, h, text, opts = {}) {
    const o = opts.off ?? 0.012, board = opts.board;
    const pos = axis === 'x' ? [a, y, f + dir * o] : [f + dir * o, y, a], ry = axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
    if (board != null) axis === 'x' ? k.box(w + 0.05, h + 0.05, 0.015, a, y, f + dir * 0.0075, board) : k.box(0.015, h + 0.05, w + 0.05, f + dir * 0.0075, y, a, board);
    return k.label(text, w, h, board != null ? (axis === 'x' ? [a, y, f + dir * 0.017] : [f + dir * 0.017, y, a]) : pos, [0, ry, opts.tilt || 0], opts);
  }
  // a framed family photo on a wall (painted from their own 3D scans once those load)
  function photo(axis, f, dir, a, y, w, h, who, bg, caption, frameCol = 0x2a1a10) {
    const sl = photoSlot(w > h ? 320 : 240, w > h ? 250 : 320, { who: who.map(FAM), bg, caption }); photos.push(sl);
    const ry = axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
    if (axis === 'x') { k.box(w + 0.08, h + 0.08, 0.025, a, y, f + dir * 0.0125, frameCol); k.box(w + 0.01, h + 0.01, 0.004, a, y, f + dir * 0.027, 0xf6f2e8); k.label('photo', w - 0.04, h - 0.04, [a, y, f + dir * 0.03], [0, ry, 0], { tex: sl.tex }); }
    else { k.box(0.025, h + 0.08, w + 0.08, f + dir * 0.0125, y, a, frameCol); k.box(0.004, h + 0.01, w + 0.01, f + dir * 0.027, y, a, 0xf6f2e8); k.label('photo', w - 0.04, h - 0.04, [f + dir * 0.03, y, a], [0, ry, 0], { tex: sl.tex }); }
  }
  // a standing photo frame on a surface
  function standPhoto(x, y, z, ry, w, h, who, bg, caption, frameCol = BRASS) {
    const sl = photoSlot(w > h ? 320 : 240, w > h ? 250 : 320, { who: who.map(FAM), bg, caption }); photos.push(sl);
    const fx = Math.sin(ry), fz = Math.cos(ry);
    k.box(w + 0.03, h + 0.03, 0.015, x - fx * 0.004, y + h / 2 + 0.015, z - fz * 0.004, frameCol, { rot: [-0.12, ry, 0] });
    k.label('photo', w, h, [x + fx * 0.006, y + h / 2 + 0.015, z + fz * 0.006], [-0.12, ry, 0], { tex: sl.tex });
    { const g = new THREE.BoxGeometry(0.02, h * 0.7, 0.012); g.rotateX(0.35); k.parts.push(part(g, frameCol, [x - fx * 0.06, y + h * 0.33, z - fz * 0.06], [0, ry, 0])); }   // the strut at the back
  }
  // a window in a hole: glazing, a white uPVC frame (a top opener), sill, nets on the room side
  function glaze(axis, c, s0, s1, y0, y1, { frame: fc = WHITE, nets = 0, netSide = 1, bars = 1, sill = true, t = 0.25, mat = glassMat } = {}) {
    const w = s1 - s0, hh = y1 - y0, mid = (s0 + s1) / 2, my = (y0 + y1) / 2;
    Q.add(mat, w, hh, axis === 'x' ? mid : c, my, axis === 'x' ? c : mid, axis === 'x' ? 0 : PI / 2);
    const fb = (len, h, a, y, dep = 0.07) => axis === 'x' ? k.box(len, h, dep, a, y, c, fc) : k.box(dep, h, len, c, y, a, fc);
    fb(w + 0.06, 0.07, mid, y1 - 0.035); fb(w + 0.06, 0.07, mid, y0 + 0.035); fb(0.07, hh, s0 + 0.035, my); fb(0.07, hh, s1 - 0.035, my);
    for (let i = 1; i <= bars; i++) fb(0.07, hh, s0 + w * i / (bars + 1), my); fb(w, 0.06, mid, y1 - hh * 0.3, 0.075);              // mullions, the transom (top lights)
    if (sill) { axis === 'x' ? k.box(w + 0.16, 0.04, t + 0.12, mid, y0 - 0.02, c, fc) : k.box(t + 0.12, 0.04, w + 0.16, c, y0 - 0.02, mid, fc); }
    if (t > 0.15) { for (const a of [s0 + 0.01, s1 - 0.01]) axis === 'x' ? k.box(0.02, hh, t + 0.01, a, my, c, WHITE) : k.box(t + 0.01, hh, 0.02, c, my, a, WHITE); axis === 'x' ? k.box(w, 0.02, t + 0.01, mid, y1 - 0.01, c, WHITE) : k.box(t + 0.01, 0.02, w, c, y1 - 0.01, mid, WHITE); }
    if (nets) { const o = netSide * (t / 2 - 0.03); Q.add(laceMat, w - 0.04, hh - 0.06, axis === 'x' ? mid : c + o, my, axis === 'x' ? c + o : mid, axis === 'x' ? 0 : PI / 2);
      axis === 'x' ? k.box(w, 0.015, 0.015, mid, y1 - 0.03, c + o, 0xe8e8e8) : k.box(0.015, 0.015, w, c + o, y1 - 0.03, mid, 0xe8e8e8); }
  }
  // curtains either side of a window on the room side (pleated, a pelmet): axis/c the wall, dir the room side
  function drapes(axis, f, dir, s0, s1, y1, col, { pelmet = true, y0 = 0.1 } = {}) {
    const B = (w, h, d, a, y, o, cl) => axis === 'x' ? k.box(w, h, d, a, y, f + dir * o, cl) : k.box(d, h, w, f + dir * o, y, a, cl);
    for (const [a, sd] of [[s0 - 0.12, -1], [s1 + 0.12, 1]]) for (let i = 0; i < 4; i++) B(0.08, y1 - 0.02 - y0, 0.05 + (i % 2) * 0.03, a - sd * 0.12 + sd * i * 0.06, (y1 - 0.02 + y0) / 2, 0.06 + (i % 2) * 0.015, i % 2 ? col : TX_shade(col, 0.85));
    if (pelmet) B(s1 - s0 + 0.6, 0.16, 0.06, (s0 + s1) / 2, y1 + 0.05, 0.08, TX_shade(col, 0.9));
  }
  function TX_shade(c, s) { return new THREE.Color(c).multiplyScalar(s).getHex(); }
  // a window on a solid wall face (other houses): frame, glass picture, nets, sill; face at f, outward dir
  function appliedWin(axis, f, dir, a, y, w, h, mat = darkGlass, { nets = true, frame: fc = WHITE, bars = 1, lights = null } = {}) {
    const ry = axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), P = (o) => axis === 'x' ? [a, y, f + dir * o] : [f + dir * o, y, a];
    Q.add(mat, w, h, ...P(0.012), ry);
    if (nets) Q.add(laceMat, w - 0.04, h - 0.04, ...P(0.02), ry);
    const fb = (len, hh, da, dy, dep = 0.06) => { const [x, yy, z] = P(0.03); axis === 'x' ? k.box(len, hh, dep, x + da, yy + dy, z, fc) : k.box(dep, hh, len, x, yy + dy, z + da, fc); };
    fb(w + 0.1, 0.07, 0, h / 2 + 0.02); fb(w + 0.1, 0.07, 0, -h / 2 - 0.02); fb(0.07, h, -w / 2 - 0.02, 0); fb(0.07, h, w / 2 + 0.02, 0);
    for (let i = 1; i <= bars; i++) fb(0.06, h, -w / 2 + w * i / (bars + 1), 0); fb(w, 0.05, 0, h * 0.22);
    { const [x, yy, z] = P(0.07); axis === 'x' ? k.box(w + 0.2, 0.05, 0.14, x, yy - h / 2 - 0.06, z, 0xd8d4cc) : k.box(0.14, 0.05, w + 0.2, x, yy - h / 2 - 0.06, z, 0xd8d4cc); }
    if (lights) { const [x, yy, z] = P(0.05), ax = axis === 'x'; fl.string(ax ? [x - w / 2 - 0.05, yy + h / 2 + 0.06, z] : [x, yy + h / 2 + 0.06, z - w / 2 - 0.05], ax ? [x + w / 2 + 0.05, yy + h / 2 + 0.06, z] : [x, yy + h / 2 + 0.06, z + w / 2 + 0.05], Math.round(w * 6), { sag: 0.06, colors: lights, halo: true }); }
  }
  // flat polygon floors with UVs in metres (several polygons, one mesh)
  function polyFloor(polys, tex, y, tile) {
    const geos = polys.map(pts => { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2);
      const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile); g.translate(0, y, 0); return g; });
    const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(mergeG(geos), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); scene.add(m); return m;
  }
  function mergeG(list) { const g = list.length === 1 ? list[0] : BGU.mergeGeometries(list.map(x => x.index ? x.toNonIndexed() : x), false); g.computeBoundingSphere(); return g; }
  // icicle lights along a gutter
  function icicles(x0, x1, z, col, n, y = 2.46) { for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n, drop = [1, 2, 3, 1, 2][i % 5]; for (let j = 0; j < drop; j++) fl.add(x, y - j * 0.09, z, col, 0.02, j === 0 && i % 2 === 0); } }

  // ======================================================== SKY, SUN, THE WIDER WORLD
  const SUN_DIR = new THREE.Vector3(-0.62, 0.4, -0.68).normalize();      // a low winter sun in the south-west, over the back gardens
  const skyRig = new THREE.Group(); scene.add(skyRig);
  const sky = new Sky(); sky.scale.setScalar(30); sky.renderOrder = -100; sky.frustumCulled = false;
  Object.assign(sky.material.uniforms.turbidity, { value: 3.2 }); sky.material.uniforms.rayleigh.value = 1.6;
  sky.material.uniforms.mieCoefficient.value = 0.004; sky.material.uniforms.mieDirectionalG.value = 0.85; sky.material.uniforms.sunPosition.value.copy(SUN_DIR);
  sky.material.fragmentShader = sky.material.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= 0.4;\n#include <tonemapping_fragment>');
  skyRig.add(sky);
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(34, 32, 16, 0, PI * 2, 0, PI * 0.52), new THREE.MeshBasicMaterial({ map: cloudTex(), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
  clouds.renderOrder = -98; clouds.frustumCulled = false; skyRig.add(clouds);
  sky.onBeforeRender = (r, sc, cam) => { _skyV.setFromMatrixPosition(cam.matrixWorld); if (skyRig.position.distanceToSquared(_skyV) > 1e-6) { skyRig.position.copy(_skyV); skyRig.updateMatrixWorld(true); } };
  const ground = k.floor(-70, -70, 70, 70, TX.frostGrassTex(), -0.004, 2.2);

  // ======================================================== THE PLAN
  const HX0 = -5.6, HX1 = 5.0, HZB = -0.6, HZF = 8.5, WZB = -3.0, XH0 = -0.7, XH1 = 0.9, ZLD = 3.6, ZDK = 0.6, ZKB = 2.6, ZBN = 4.9;
  const CEIL = 2.4, WT = 0.25, IT = 0.12, EAVE = 2.62;
  const iX0 = HX0 + WT / 2, iX1 = HX1 - WT / 2, iZF = HZF - WT / 2, iZB = HZB + WT / 2, iWZ = WZB + WT / 2;
  const hL = XH0 - IT / 2, hH0 = XH0 + IT / 2, hH1 = XH1 - IT / 2, hR = XH1 + IT / 2;      // -0.76 | -0.64 hall 0.64 | 0.76
  const kE = XH0 - WT / 2;                                                                // the kitchen wing's east wall inside face (-0.825)
  // the doors (openings along their walls)
  const D_FRONT = [-0.6, 0.4], D_LOUNGE = [6.3, 7.3], D_DINE = [1.6, 2.6], D_KITH = [-0.5, 0.5], D_LD = [-5.0, -4.0], D_DK = [-1.9, -0.9], D_BACK = [-2.4, -1.4];
  const D_KL = [0.6, 1.6], D_BATH = [3.2, 4.2], D_NAN = [5.6, 6.6], HATCH = [-3.4, -2.4, 0.95, 1.55];
  const W_NAN = [2.0, 3.8, 0.9, 2.1], W_KL = [2.2, 3.8, 0.9, 2.1], W_BATH = [3.3, 4.1, 1.25, 2.05], W_DINE = [1.5, 2.7, 1.0, 2.05], W_KIT = [-4.6, -3.0, 1.05, 2.05], W_HALL = [-0.25, 0.45, 1.3, 2.0];
  const BAY = [[-4.2, HZF], [-3.6, 9.3], [-2.2, 9.3], [-1.6, HZF]];
  const DH = (s, h = 2.05) => [s[0], s[1], 0, h];

  // ======================================================== FLOORS
  polyFloor([[[HX0, ZLD], [XH0, ZLD], [XH0, HZF], [-1.6, HZF], [-2.2, 9.3], [-3.6, 9.3], [-4.2, HZF], [HX0, HZF]]], TX.axminsterTex(), 0.008, 1.1);       // the front room's Axminster (into the bay)
  polyFloor([[[HX0, ZDK], [XH0, ZDK], [XH0, ZLD], [HX0, ZLD]]], TX.axminsterTex('#3a2a1a', '#b8862e', '#6a4a2a', '#8a5a2a'), 0.0081, 1.1);                // the dining room
  polyFloor([[[XH0, HZB], [XH1, HZB], [XH1, HZF], [XH0, HZF]]], TX.axminsterTex('#6a1e2a', '#c8962e', '#24402a', '#8a2a3a'), 0.0082, 0.8);                // the hall
  polyFloor([[[HX0, WZB], [XH0, WZB], [XH0, ZDK], [HX0, ZDK]]], TX.linoTex(), 0.0083, 0.6);                                                               // kitchen lino
  polyFloor([[[XH1, ZBN], [HX1, ZBN], [HX1, HZF], [XH1, HZF]]], TX.axminsterTex('#24405a', '#c8b06a', '#4a6a8a', '#8a3a5a'), 0.0081, 1.0);                // Nan's room: a blue swirl
  polyFloor([[[XH1, HZB], [HX1, HZB], [HX1, ZKB], [XH1, ZKB]]], TX.axminsterTex('#c87a98', '#f4e0e8', '#a85a7a', '#7a3a5a'), 0.0082, 0.9);                // Karen and Lisa's: pink (1983)
  polyFloor([[[XH1, ZKB], [HX1, ZKB], [HX1, ZBN], [XH1, ZBN]]], TX.cushionFloorTex(), 0.0083, 0.6);                                                       // the bathroom's cushion floor
  polyFloor([[[-0.95, HZF], [0.95, HZF], [0.95, 9.95], [-0.95, 9.95]]], TX.linoTex(), 0.0084, 0.4);                                                      // the porch (quarry-look)
  // outside: the patio round the back and down the side passage, the path, both pavements (paving slabs); the drive; the road
  polyFloor([[[-7.2, -5.6], [HX1, -5.6], [HX1, HZB], [XH0, HZB], [XH0, WZB], [HX0, WZB], [HX0, HZF], [-7.2, HZF]],
    [[-0.7, 9.95], [0.5, 9.95], [0.5, 12.0], [-0.7, 12.0]], [[-40, 12.0], [40, 12.0], [40, 14.2], [-40, 14.2]], [[-40, 20.2], [40, 20.2], [40, 22.6], [-40, 22.6]],
    [[-12.4, 8.5], [-11.4, 8.5], [-11.4, 12.0], [-12.4, 12.0]], [[10.9, 8.2], [12.0, 8.2], [12.0, 12.0], [10.9, 12.0]]], TX.pavingTex(), 0.004, 1.4);
  polyFloor([[[HX1, -1.4], [8.2, -1.4], [8.2, 12.0], [HX1, 12.0]], [[-8.4, 8.5], [-7.2, 8.5], [-7.2, 12.0], [-8.4, 12.0]]], TX.driveTex(), 0.0042, 3.0);   // the drives (ours, the neighbours')
  polyFloor([[[-40, 14.35], [40, 14.35], [40, 20.05], [-40, 20.05]]], TX.tarmacTex(), 0.003, 2.0);
  polyFloor([[[-7.15, -20.45], [8.15, -20.45], [8.15, -17.6], [-7.15, -17.6]], [[-7.15, -17.6], [-6.5, -17.6], [-6.5, -5.6], [-7.15, -5.6]], [[7.5, -17.6], [8.15, -17.6], [8.15, -5.6], [7.5, -5.6]]], TX.gravelTex(), 0.0035, 1.0);   // the borders (frosty bark)

  // ======================================================== THE SHELL (brick outside, plaster in)
  const FRONT_HOLES = [[-4.2, -1.6, 0, 2.3], DH(D_FRONT, 2.1), W_NAN];
  wall('x', HZF, HX0 - WT / 2, HX1 + WT / 2, 0, EAVE, FRONT_HOLES, { tex: BRICK, t: WT });
  wall('z', HX0, WZB - WT / 2, HZF - WT / 2, 0, EAVE, [W_DINE], { tex: BRICK, t: WT });
  wall('z', HX1, HZB - WT / 2, HZF - WT / 2, 0, EAVE, [W_BATH], { tex: BRICK, t: WT });
  wall('x', HZB, XH0 - WT / 2, HX1 + WT / 2, 0, EAVE, [W_KL, W_HALL], { tex: BRICK, t: WT });
  wall('x', WZB, HX0 - WT / 2, XH0 + WT / 2, 0, EAVE, [W_KIT, DH(D_BACK)], { tex: BRICK, t: WT });
  wall('z', XH0, WZB + WT / 2, HZB - WT / 2, 0, EAVE, [], { tex: BRICK, t: WT });
  // a band of dark engineering brick along the bottom, the DPC
  for (const [x0, z0, x1, z1] of [[HX0 - 0.13, HZF + 0.125, HX1 + 0.13, HZF + 0.135], [HX0 - 0.135, WZB - 0.13, HX0 - 0.125, HZF + 0.13], [HX1 + 0.125, HZB - 0.13, HX1 + 0.135, HZF + 0.13]]) R(x0, z0, x1, z1, 0.3, 0.15, 0x7a3428);
  // inside walls (painted plaster)
  wall('z', XH0, HZB, HZF, 0, CEIL, [DH(D_KITH), DH(D_DINE), DH(D_LOUNGE)]);
  wall('z', XH1, HZB, HZF, 0, CEIL, [DH(D_KL), DH(D_BATH), DH(D_NAN)]);
  wall('x', ZLD, HX0, XH0, 0, CEIL, [DH(D_LD)]);
  wall('x', ZDK, HX0, XH0, 0, CEIL, [DH(D_DK), HATCH]);
  wall('x', ZKB, XH1, HX1, 0, CEIL); wall('x', ZBN, XH1, HX1, 0, CEIL);
  for (const [axis, c, s] of [['z', XH0, D_KITH], ['z', XH0, D_DINE], ['z', XH0, D_LOUNGE], ['z', XH1, D_KL], ['z', XH1, D_BATH], ['z', XH1, D_NAN], ['x', ZLD, D_LD], ['x', ZDK, D_DK]]) arch(axis, c, s[0], s[1]);
  arch('x', WZB, D_BACK[0], D_BACK[1], 2.05, WT, WHITE); arch('x', HZF, D_FRONT[0], D_FRONT[1], 2.1, WT, WHITE);
  // the inside doors, all open: swung flat against the wall or right back into the room (white panels, brass knobs)
  openDoor(k, hL - 0.03, D_LOUNGE[0] + 0.03, true, -1, 0.85); k.blockers.push(soft({ x0: hL - 0.9, x1: hL - 0.02, z0: D_LOUNGE[0] + 0.01, z1: D_LOUNGE[0] + 0.05, y1: 2 }));   // the lounge's (the hall side of its frame has the height marks)
  openDoor(k, hL - 0.03, D_DINE[0] - 0.03, false, -1, 0.85);                 // the dining room's, back flat against its wall
  openDoor(k, hH0 + 0.03, D_KITH[1], false, 1, 0.85);                        // the kitchen's opens into the hall (the fridge is behind it)
  // (the kitchen's door to the dining room came off years ago: it's an open doorway, the hatch beside it)
  // the glazed double doors, lounge to dining room, folded back flat each side
  for (const [xa, dirx] of [[D_LD[0], -1], [D_LD[1], 1]]) { const w = 0.46, zf = ZLD - IT / 2 - 0.035, xb = xa + dirx * w, xm = (xa + xb) / 2;
    k.box(w, 0.12, 0.04, xm, 0.06, zf, WHITE); k.box(w, 0.1, 0.04, xm, 1.98, zf, WHITE); k.box(0.08, 2.03, 0.04, xa + dirx * 0.04, 1.015, zf, WHITE); k.box(0.08, 2.03, 0.04, xb - dirx * 0.04, 1.015, zf, WHITE); k.box(w, 0.06, 0.04, xm, 1.0, zf, WHITE);
    for (const [y0, y1] of [[0.12, 0.97], [1.03, 1.93]]) { Q.add(glassMat, w - 0.16, y1 - y0, xm, (y0 + y1) / 2, zf, 0); for (let i = 1; i < 3; i++) k.box(0.015, y1 - y0, 0.045, xa + dirx * (0.08 + (w - 0.16) * i / 3), (y0 + y1) / 2, zf, WHITE); }
    k.cyl(0.02, 0.02, 0.06, xb - dirx * 0.06, 1.0, zf - 0.03, BRASS, 8); }
  openDoor(k, hR + 0.03, D_NAN[1], false, 1, 0.85);
  const klDoor = openDoor(k, hR + 0.04, D_KL[0] + 0.03, true, 1, 0.85, { col: 0xf8f0f4 }); k.blockers.push(soft({ x0: hR + 0.02, x1: hR + 0.9, z0: D_KL[0] + 0.01, z1: D_KL[0] + 0.05, y1: 2 }));
  openDoor(k, hR + 0.04, D_BATH[1] - 0.03, true, 1, 0.85); k.blockers.push(soft({ x0: hR + 0.02, x1: hR + 0.9, z0: D_BATH[1] - 0.05, z1: D_BATH[1] - 0.01, y1: 2 }));
  // ceilings (Artex swirls), the loft hatch in the hall
  for (const [x0, z0, x1, z1] of [[HX0, HZB, HX1, HZF], [HX0, WZB, XH0, HZB], [-0.95, HZF, 0.95, 9.95]]) Q.add(ceilMat, x1 - x0, z1 - z0, (x0 + x1) / 2, x0 === -0.95 ? 2.18 : CEIL, (z0 + z1) / 2, 0, PI / 2, 1.2);
  { const g = new THREE.ShapeGeometry(new THREE.Shape(BAY.map(([x, z]) => new THREE.Vector2(x, z)))); g.rotateX(PI / 2); g.translate(0, 2.3, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.2, uv.getY(i) / 1.2); Q.geo(ceilMat, g.toNonIndexed()); }   // the bay's ceiling

  // ---- wallpaper and trim, room by room
  const ROSE = TX.roseWallTex(), STRIPE = TX.stripeWallTex(), CHIP = TX.woodchipTex(), ANAG = TX.anaglyptaTex(), KT = TX.kitchenTileTex(), LILAC = TX.lilacWallTex(), PINK = TX.pinkWallTex(), BT = TX.bathTileTex();
  const FACES = {
    lounge: [['z', iX0, ZLD + IT / 2, iZF, 1, []], ['z', hL, ZLD + IT / 2, iZF, -1, [DH(D_LOUNGE)]], ['x', ZLD + IT / 2, iX0, hL, 1, [DH(D_LD)]], ['x', iZF, iX0, hL, -1, [[-4.2, -1.6, 0, 2.3]]]],
    dining: [['z', iX0, ZDK + IT / 2, ZLD - IT / 2, 1, [W_DINE]], ['z', hL, ZDK + IT / 2, ZLD - IT / 2, -1, [DH(D_DINE)]], ['x', ZDK + IT / 2, iX0, hL, 1, [DH(D_DK), HATCH]], ['x', ZLD - IT / 2, iX0, hL, -1, [DH(D_LD)]]],
    kitchen: [['z', iX0, iWZ, ZDK - IT / 2, 1, []], ['z', kE, iWZ, iZB, -1, []], ['z', hL, iZB, ZDK - IT / 2, -1, [DH(D_KITH)]], ['x', iWZ, iX0, kE, 1, [W_KIT, DH(D_BACK)]], ['x', ZDK - IT / 2, iX0, hL, -1, [DH(D_DK), HATCH]]],
    hall: [['z', hH0, iZB, iZF, 1, [DH(D_KITH), DH(D_DINE), DH(D_LOUNGE)]], ['z', hH1, iZB, iZF, -1, [DH(D_KL), DH(D_BATH), DH(D_NAN)]], ['x', iZB, hH0, hH1, 1, [W_HALL]], ['x', iZF, hH0, hH1, -1, [DH(D_FRONT, 2.1)]]],
    nan: [['z', hR, ZBN + IT / 2, iZF, 1, [DH(D_NAN)]], ['z', iX1, ZBN + IT / 2, iZF, -1, []], ['x', ZBN + IT / 2, hR, iX1, 1, []], ['x', iZF, hR, iX1, -1, [W_NAN]]],
    bath: [['z', hR, ZKB + IT / 2, ZBN - IT / 2, 1, [DH(D_BATH)]], ['z', iX1, ZKB + IT / 2, ZBN - IT / 2, -1, [W_BATH]], ['x', ZKB + IT / 2, hR, iX1, 1, []], ['x', ZBN - IT / 2, hR, iX1, -1, []]],
    kl: [['z', hR, iZB, ZKB - IT / 2, 1, [DH(D_KL)]], ['z', iX1, iZB, ZKB - IT / 2, -1, []], ['x', iZB, hR, iX1, 1, [W_KL]], ['x', ZKB - IT / 2, hR, iX1, -1, []]],
  };
  // front room: roses, a picture rail (the chimney breast's faces papered separately)
  for (const [axis, f, a0, a1, dir, holes] of FACES.lounge) { const hs = axis === 'z' && dir > 0 ? [...holes, [5.3, 6.9, 0, CEIL]] : holes; skin(axis, f, a0, a1, 0, CEIL, hs, dir, ROSE, 0.55); trim(axis, f, a0, a1, dir, hs, { rail: 2.0 }); }
  // dining room: green regency stripe over a dado, cream anaglypta under it
  for (const [axis, f, a0, a1, dir, holes] of FACES.dining) { skin(axis, f, a0, a1, 0.93, CEIL, holes, dir, STRIPE, 0.6); skin(axis, f, a0, a1, 0, 0.93, holes, dir, ANAG, 0.4); trim(axis, f, a0, a1, dir, holes, { dado: 0.93, rail: 2.0 }); }
  // hall: magnolia woodchip, anaglypta under the dado
  for (const [axis, f, a0, a1, dir, holes] of FACES.hall) { skin(axis, f, a0, a1, 0.93, CEIL, holes, dir, CHIP, 0.8); skin(axis, f, a0, a1, 0, 0.93, holes, dir, ANAG, 0.4); trim(axis, f, a0, a1, dir, holes, { dado: 0.93 }); }
  // kitchen: primrose paint, tiles behind the worktops
  const KP = 0xf2e6a8;
  for (const [axis, f, a0, a1, dir, holes] of FACES.kitchen) { skin(axis, f, a0, a1, 0, CEIL, holes, dir, KP); trim(axis, f, a0, a1, dir, holes); }
  k.box(hL - kE, CEIL, 0.008, (kE + hL) / 2, CEIL / 2, iZB + 0.004, KP);                                                    // (the little jog where the wing meets the house)
  skin('x', iWZ + 0.008, iX0, -2.6, 0.92, 1.5, [W_KIT], 1, KT, 0.3); skin('z', iX0 + 0.008, iWZ, -0.06, 0.92, 1.5, [], 1, KT, 0.3); skin('x', ZDK - IT / 2 - 0.008, iX0, -2.4, 0.92, 1.5, [HATCH], -1, KT, 0.3); skin('z', kE - 0.008, -2.25, -1.3, 0.92, 1.5, [], -1, KT, 0.3);
  // Nan's room: lilac sprigs, a picture rail; Karen and Lisa's: pink hearts; the bathroom: tiles to 1.4, then paint
  for (const [axis, f, a0, a1, dir, holes] of FACES.nan) { skin(axis, f, a0, a1, 0, CEIL, holes, dir, LILAC, 0.6); trim(axis, f, a0, a1, dir, holes, { rail: 2.0 }); }
  for (const [axis, f, a0, a1, dir, holes] of FACES.kl) { skin(axis, f, a0, a1, 0, CEIL, holes, dir, PINK, 0.5); trim(axis, f, a0, a1, dir, holes); }
  for (const [axis, f, a0, a1, dir, holes] of FACES.bath) { skin(axis, f, a0, a1, 0, 1.4, holes, dir, BT, 1.0); skin(axis, f, a0, a1, 1.4, CEIL, holes, dir, 0xd8e4c8); k.box(axis === 'x' ? a1 - a0 : 0.02, 0.03, axis === 'x' ? 0.02 : a1 - a0, axis === 'x' ? (a0 + a1) / 2 : f + dir * 0.01, 1.41, axis === 'x' ? f + dir * 0.01 : (a0 + a1) / 2, 0x8a5a2a); trim(axis, f, a0, a1, dir, holes, { cove: true }); }

  // ======================================================== THE FRONT ROOM
  // ---- the bay window: three faces of glass on a low brick wall, nets, heavy curtains; a flat lead roof outside
  for (let i = 0; i < 3; i++) {
    const [ax, az] = BAY[i], [bx, bz] = BAY[i + 1], len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(-(bz - az), bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const nx = -Math.sin(ang), nz = -Math.cos(ang);
    const bw = k.texBox(len + 0.06, 0.78, 0.22, mx, 0.39, mz, BRICK, { tile: 0.6 }); bw.rotation.y = ang; k.boxRec.pop();
    k.box(len - 0.02, 0.76, 0.01, mx + nx * 0.116, 0.39, mz + nz * 0.116, PAINT, { rot: [0, ang, 0] }); k.box(len - 0.02, 0.13, 0.02, mx + nx * 0.12, 0.07, mz + nz * 0.12, SKIRT, { rot: [0, ang, 0] });
    k.box(len + 0.12, 0.05, 0.36, mx, 0.8, mz, WHITE, { rot: [0, ang, 0] });
    k.box(len + 0.06, 0.2, 0.22, mx, 2.2, mz, WHITE, { rot: [0, ang, 0] });
    Q.add(glassMat, len - 0.06, 1.24, mx, 1.45, mz, ang);
    for (const t of [-0.5, 0.5]) k.box(0.07, 1.26, 0.09, mx + Math.cos(ang) * t * (len - 0.05), 1.45, mz - Math.sin(ang) * t * (len - 0.05), WHITE, { rot: [0, ang, 0] });
    if (i === 1) for (const t of [-1 / 6, 1 / 6]) k.box(0.06, 1.26, 0.08, mx + t * len, 1.45, mz, WHITE);
    k.box(len - 0.05, 0.06, 0.08, mx, 1.78, mz, WHITE, { rot: [0, ang, 0] });
    Q.add(laceMat, len - 0.1, 1.2, mx + nx * 0.07, 1.44, mz + nz * 0.07, ang);
  }
  for (const x of [-4.19, -1.61]) k.box(0.02, 2.3, WT + 0.01, x, 1.15, HZF, PAINT); k.box(2.6, 0.02, WT + 0.01, -2.9, 2.29, HZF, PAINT);
  k.blockers.push({ x0: -4.4, x1: -3.45, z0: 8.55, z1: 9.5, y1: 2.4 }, { x0: -3.65, x1: -2.15, z0: 9.2, z1: 9.5, y1: 2.4 }, { x0: -2.35, x1: -1.4, z0: 8.55, z1: 9.5, y1: 2.4 });
  for (const [cx, s] of [[-4.35, 1], [-1.45, -1]]) { k.box(0.34, 2.1, 0.1, cx, 1.15, iZF - 0.07, 0x6a1a2a); k.box(0.4, 0.07, 0.12, cx + s * 0.02, 1.0, iZF - 0.08, 0x5a1420); for (let i = 0; i < 4; i++) k.box(0.05, 2.05, 0.12, cx - 0.12 + i * 0.08, 1.17, iZF - 0.08, 0x7a2232); }   // velvet curtains, tied back
  k.box(3.3, 0.18, 0.14, -2.9, 2.25, iZF - 0.08, 0x6a1a2a); for (let i = 0; i < 13; i++) k.box(0.22, 0.05, 0.15, -4.4 + i * 0.25, 2.14, iZF - 0.08, i % 2 ? 0x7a2232 : 0x5a1420);   // pelmet with a fringe
  { const lead = new THREE.Shape(BAY.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ExtrudeGeometry(lead, { depth: 0.1, bevelEnabled: false }); g.rotateX(-PI / 2); k.parts.push(part(g, leadMat, [0, 2.32, 0]));
    for (let i = 0; i < 3; i++) { const [ax, az] = BAY[i], [bx, bz] = BAY[i + 1], len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(-(bz - az), bx - ax); k.box(len + 0.08, 0.14, 0.03, (ax + bx) / 2 - Math.sin(ang) * 0.0, 2.36, (az + bz) / 2 + 0.02 * (i === 1 ? 1 : 0), WHITE, { rot: [0, ang, 0] }); } }
  Q.add(wreathMat, 0.36, 0.36, -2.9, 2.0, 9.36, 0);

  // ---- the chimney breast on the west wall and the gas fire with its wooden surround, the mantelpiece full of cards
  const BX = iX0 + 0.375;                                                                         // the breast's face (-5.1)
  R(iX0, 5.3, BX, 6.9, CEIL, CEIL / 2, PAINT, { block: true, collide: true });
  skin('z', BX, 5.3, 6.9, 0, CEIL, [], 1, ROSE, 0.55); skin('x', 5.3, iX0, BX, 0, CEIL, [], -1, ROSE, 0.55); skin('x', 6.9, iX0, BX, 0, CEIL, [], 1, ROSE, 0.55);
  trim('x', 5.3, iX0, BX, -1, [], { rail: 2.0 }); trim('x', 6.9, iX0, BX, 1, [], { rail: 2.0 }); trim('z', BX, 5.3, 6.9, 1, [[5.45, 6.75, 0, 1.2]], { rail: 2.0 });
  k.blockers.push(soft({ x0: BX, x1: BX + 0.45, z0: 5.4, z1: 6.8, y1: 0.05 })); R(BX, 5.4, BX + 0.45, 6.8, 0.05, 0.025, 0x8a7a62);   // the tiled hearth
  for (const z of [5.42, 6.62]) R(BX, z, BX + 0.12, z + 0.16, 1.12, 0.56, OAK);
  R(BX - 0.04, 5.32, BX + 0.24, 6.88, 0.06, 1.15, MAHOG, { collide: true }); R(BX, 5.36, BX + 0.2, 6.84, 0.05, 1.1, OAK);
  R(BX, 5.58, BX + 0.02, 6.62, 1.05, 0.58, 0xc8b490);
  R(BX + 0.02, 5.78, BX + 0.13, 6.42, 0.62, 0.42, 0xb08a4a); R(BX + 0.1, 5.82, BX + 0.145, 6.38, 0.08, 0.7, 0xd8b868);
  k.label('gas fire', 0.56, 0.4, [BX + 0.148, 0.38, 6.1], [0, PI / 2, 0], { tex: TX.fireTex(), glow: true });
  k.light(BX + 0.45, 0.45, 6.1, 0xff7a30, 1.4, 3.0, 0.3); k.halo(BX + 0.25, 0.38, 6.1, 0.9, 0xff8030); k.pool(BX + 0.6, 0.01, 6.1, 1.4, 0xff9040);
  for (const z of [5.83, 6.37]) k.cyl(0.012, 0.012, 0.03, BX + 0.145, 0.18, z, 0x222222, 6);
  { const my = 1.18, mx = BX + 0.1;
    k.box(0.1, 0.14, 0.14, mx, my + 0.07, 6.1, BRASS); k.box(0.11, 0.015, 0.15, mx, my + 0.145, 6.1, 0xd8b868); k.box(0.012, 0.04, 0.08, mx, my + 0.17, 6.1, BRASS);
    k.label('carriage clock', 0.085, 0.085, [mx + 0.052, my + 0.075, 6.1], [0, PI / 2, 0], { tex: TX.clockFaceTex() });
    let ci = 0;
    for (const z of [5.42, 5.55, 5.7, 5.86, 6.32, 6.48, 6.62, 6.76]) { const tall = ci % 2 ? 0.16 : 0.13, ry = PI / 2 + (ci % 3 - 1) * 0.25;
      k.box(0.004, tall, 0.11, mx, my + tall / 2, z, 0xf4f0e6, { rot: [0, ry - PI / 2, 0.15] });
      k.label('card', 0.1, tall - 0.01, [mx + 0.04 + Math.sin(ci) * 0.005, my + tall / 2, z], [0, ry, 0.12], { tex: TX.cardTex(ci) }); ci++; }
    for (const z of [5.95, 6.25]) { k.cyl(0.03, 0.035, 0.11, mx - 0.02, my + 0.055, z, 0xf4f4f0, 8); k.parts.push(part(sph(0.03, 8, 6), 0xf4f4f0, [mx, my + 0.13, z])); k.box(0.02, 0.025, 0.02, mx + 0.03, my + 0.12, z, 0x111111); }   // china dogs
    for (const z of [5.36, 6.84]) { k.cyl(0.03, 0.04, 0.2, mx, my + 0.1, z, BRASS, 8); k.cyl(0.012, 0.012, 0.14, mx, my + 0.27, z, 0xc62828, 6); }
    fl.string([BX + 0.23, 1.13, 5.34], [BX + 0.23, 1.13, 6.86], 18, { sag: 0.08 });
    tinsel(k, [BX + 0.24, 1.12, 5.34], [BX + 0.24, 1.12, 6.86], 0xe8c040, { sag: 0.07 });
    k.box(0.04, 0.72, 1.05, BX + 0.01, 1.72, 6.1, 0xb08a3a); k.box(0.01, 0.62, 0.95, BX + 0.035, 1.72, 6.1, 0xb8c8cc);       // the gilt mirror over it
    for (const [z, dir] of [[5.29, -1], [6.91, 1]]) { k.box(0.02, 1.0, 0.004, BX - 0.2, 1.6, z, 0xc62828);
      for (let i = 0; i < 5; i++) k.label('card', 0.11, 0.15, [BX - 0.2, 2.0 - i * 0.2, z + dir * 0.006], [0, dir > 0 ? 0 : PI, 0], { tex: TX.cardTex(i + (dir > 0 ? 5 : 9)) }); }
  }
  wsign('z', BX, 1, 6.1, 2.2, 0.6, 0.14, "NO, YOU CAN'T TURN THE FIRE UP. — NAN", { bg: '#fffaf0', fg: '#6a1a2a', border: '#b08a3a', size: 52 });

  // ---- the TV in the corner (a plain dark screen: the telly) on a corner unit, by the fire
  const TVP = { x: -4.92, z: 7.84 }, tvYaw = yawTo(TVP.x, TVP.z, -2.4, 5.4), fx = Math.sin(tvYaw), fz = Math.cos(tvYaw);
  k.box(0.8, 0.52, 0.5, TVP.x - fx * 0.08, 0.26, TVP.z - fz * 0.08, 0x4a2a16, { rot: [0, tvYaw, 0], collide: true }); k.blockers.push({ x0: iX0, x1: -4.5, z0: 7.38, z1: iZF, y1: 0.55 });
  k.box(0.7, 0.012, 0.42, TVP.x - fx * 0.08, 0.3, TVP.z - fz * 0.08, 0x3a2010, { rot: [0, tvYaw, 0] });
  k.box(0.36, 0.06, 0.25, TVP.x - fx * 0.08, 0.36, TVP.z - fz * 0.08, 0x1a1a1a, { rot: [0, tvYaw, 0] });
  const TVW = 1.12, TVH = 0.64, TVY = 0.6 + 0.04 + TVH / 2 + 0.02;
  k.box(TVW + 0.04, TVH + 0.04, 0.05, TVP.x, TVY, TVP.z, 0x151515, { rot: [0, tvYaw, 0] });
  k.box(0.08, 0.1, 0.05, TVP.x - fx * 0.02, 0.58, TVP.z - fz * 0.02, 0x151515, { rot: [0, tvYaw, 0] }); k.box(0.4, 0.015, 0.22, TVP.x - fx * 0.02, 0.53, TVP.z - fz * 0.02, 0x151515, { rot: [0, tvYaw, 0] });
  const scr = { x: TVP.x + fx * 0.028, y: TVY, z: TVP.z + fz * 0.028 };
  { const g = new THREE.PlaneGeometry(TVW, TVH), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x0a0b0d })); m.position.set(scr.x, scr.y, scr.z); m.rotation.y = tvYaw; scene.add(m); m.userData.tv = { w: TVW, h: TVH }; }
  k.label("JIMMY'S PS5 — BROUGHT 'JUST IN CASE'", 0.3, 0.06, [TVP.x + fx * 0.17, 0.4, TVP.z + fz * 0.17], [0, tvYaw, 0], { bg: '#111', fg: '#7ab8ff', border: null, size: 46 });
  k.box(0.08, 0.2, 0.2, TVP.x + fx * 0.02 + Math.cos(tvYaw) * 0.2, 0.43, TVP.z + fz * 0.02 - Math.sin(tvYaw) * 0.2, 0xf0f0f0, { rot: [0, tvYaw, 0] });

  // ---- the three-piece suite (the settee on the hall wall facing the fire, two armchairs), dining chairs pulled in
  const quizSeats = [], SUITE = 0x8a6a3a, CUSH = [0xc8a050, 0x6a2a2a, 0x2e5a3a, 0xd8c8a0];
  const seatMark = () => k.seats.length, takeSeats = (from) => { for (let i = from; i < k.seats.length; i++) quizSeats.push(k.seats[i]); };
  let m0 = seatMark();
  const SET = { x: hL - 0.45, z: 5.05, len: 1.9 };
  suitePiece(k, SET.x, SET.z, -PI / 2, { len: SET.len, seats: 3, col: SUITE, scatter: [[0.52, CUSH[1]]] });
  { const ax = -3.2, az = 4.3; suitePiece(k, ax, az, yawTo(ax, az, -4.6, 6.6), { len: 0.95, seats: 1, col: SUITE, scatter: [[0, CUSH[3]]] }); }
  suitePiece(k, hL - 0.45, 7.85, -PI / 2, { len: 0.95, seats: 1, col: SUITE, scatter: [[0, CUSH[2]]] });
  for (const [x, z] of [[-2.55, 7.45], [-3.4, 6.95], [-2.2, 6.55]]) k.chair(x, z, faceRy(x, z, -4.9, 6.6), 0x3a1a10, 0x8a2a3a);
  takeSeats(m0);
  // Nan's side table at the settee's end, the "sewing kit" tin (Nan doesn't have an armchair: she sits on the settee nearest it)
  let hostSeat = null;
  const ST = { x: hL - 0.35, z: ZLD + IT / 2 + 0.24 };
  k.cyl(0.18, 0.18, 0.03, ST.x, 0.6, ST.z, MAHOG, 18, { collide: true }); k.cyl(0.025, 0.035, 0.58, ST.x, 0.3, ST.z, MAHOG, 8); k.cyl(0.14, 0.16, 0.03, ST.x, 0.015, ST.z, MAHOG, 12); k.blockers.push(soft({ x0: ST.x - 0.18, x1: ST.x + 0.18, z0: ST.z - 0.18, z1: ST.z + 0.18, y1: 0.62 }));
  const stash = { x: ST.x - 0.02, y: 0.71, z: ST.z + 0.02 };
  { const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 24, 1, true), new THREE.MeshLambertMaterial({ map: TX.tinTex() })); tin.position.set(stash.x, 0.66, stash.z); tin.rotation.y = -0.8; scene.add(tin);
    k.cyl(0.103, 0.103, 0.015, stash.x, 0.71, stash.z, 0x5a1a8a, 24); k.cyl(0.07, 0.07, 0.004, stash.x, 0.719, stash.z, 0xd4af37, 18); }
  k.label("NAN'S CHOCOLATE. NOT YOURS. NOT EVEN AT CHRISTMAS.", 0.14, 0.1, [ST.x - 0.1, 0.63, ST.z - 0.09], [-PI / 2 + 0.25, -0.9, 0], { bg: '#fffbe8', fg: '#1a3aa8', border: null, size: 48 });
  k.box(0.1, 0.012, 0.07, ST.x + 0.07, 0.62, ST.z - 0.1, 0x222222); k.cyl(0.025, 0.022, 0.07, ST.x + 0.1, 0.65, ST.z + 0.1, 0xf4e0c0, 10);   // the remote (hers), a sherry glass
  k.spawns.push(new THREE.Vector3(ST.x - 0.06, 0.66, ST.z + 0.08));
  // the Radio Times, on the settee's arm
  k.box(0.2, 0.01, 0.27, SET.x, 0.68, SET.z + SET.len / 2 - 0.1, 0xc62828, { rot: [0, 0.15, 0] }); k.label('RADIO TIMES — XMAS DOUBLE ISSUE (CIRCLED IN BIRO: EVERYTHING)', 0.18, 0.25, [SET.x, 0.687, SET.z + SET.len / 2 - 0.1], [-PI / 2, 0, 0.15 - PI / 2], { bg: '#c62828', fg: '#fff', border: null, size: 44 });
  wsign('z', hL, -1, 5.05, 1.6, 1.0, 0.62, "NAN'S HOUSE RULES\n1. NAN IS ALWAYS RIGHT\n2. PAUL MAY ARGUE ONCE\n3. 'I LITERALLY SAID THAT' DOES NOT COUNT AFTERWARDS, CHARLI\n4. NO PHONES AT THE TABLE (TOMMY)", { bg: '#fff8e7', fg: '#1a1a1a', border: '#c0392b', size: 52, board: 0xb08a3a });
  wsign('z', hL, -1, 7.85, 1.62, 0.5, 0.62, 'THE CRYING BOY\n(PAUL, WHEN HE LOSES AN ARGUMENT)', { bg: '#3a2a1a', fg: '#f4e8c8', border: '#b08a3a', size: 46, board: 0xb08a3a });

  // ---- the glass display cabinet (by the dining room wall): Nan's ornaments and the family photos
  { const x0 = -2.5, x1 = -1.6, z0 = ZLD + IT / 2, z1 = z0 + 0.4, H = 1.7, xc = (x0 + x1) / 2;
    R(x0, z0, x1, z1, 0.3, 0.15, MAHOG, { block: true, collide: true }); R(x0, z0, x1, z1, 0.05, H - 0.025, MAHOG, { collide: true });
    for (const x of [x0 + 0.02, x1 - 0.02]) R(x - 0.02, z0, x + 0.02, z1, H - 0.3, 0.3 + (H - 0.3) / 2, MAHOG);
    k.label('cabinet', x1 - x0 - 0.06, H - 0.36, [xc, 0.3 + (H - 0.36) / 2, z0 + 0.012], [0, 0, 0], { tex: TX.cabinetBackTex() });
    for (const y of [0.72, 1.12]) R(x0 + 0.04, z0 + 0.02, x1 - 0.04, z1 - 0.02, 0.012, y, 0xd8eef4);
    Q.add(glassMat, x1 - x0 - 0.06, H - 0.36, xc, 0.3 + (H - 0.36) / 2, z1 - 0.01); k.box(0.012, 0.06, 0.012, xc + 0.03, 1.0, z1, BRASS);
    const ORN = [0xf4f0f8, 0xe8d0e0, 0xc8d8f0, 0xf0e0c0, 0xd0e8d8];
    for (const [y, n] of [[0.32, 5], [0.73, 5], [1.13, 4]]) for (let i = 0; i < n; i++) { const x = x0 + 0.1 + i * (x1 - x0 - 0.2) / (n - 1), col = ORN[(i + Math.round(y * 10)) % 5];
      if ((i + y * 10) % 3 < 1) { k.cyl(0.035, 0.06, 0.12, x, y + 0.06, z0 + 0.22, col, 10); k.parts.push(part(sph(0.025, 8, 6), 0xf0d8c8, [x, y + 0.15, z0 + 0.22])); }
      else if ((i + y * 10) % 3 < 2) { k.cyl(0.11, 0.11, 0.012, x, y + 0.12, z0 + 0.06, col, 18, {}); k.box(0.008, 0.11, 0.03, x, y + 0.05, z0 + 0.1, 0x8a6a3a); }
      else k.cyl(0.03, 0.03, 0.09, x, y + 0.045, z0 + 0.25, 0xe8f4f8, 8); }
    standPhoto(xc - 0.22, H, z0 + 0.2, 0, 0.18, 0.22, ['karen', 'lisa'], 'studio', 'Karen & Lisa');
    standPhoto(xc + 0.18, H, z0 + 0.22, -0.2, 0.22, 0.18, ['sophie', 'jimmy', 'tommy', 'charli'], 'xmas', 'The grandkids');
    k.spawns.push(new THREE.Vector3(xc, H + 0.06, z0 + 0.3));
  }
  photo('x', ZLD + IT / 2, 1, -3.15, 1.68, 0.5, 0.4, ['joan'], 'studio', 'Joan · Nan · the boss');

  // ---- the Christmas tree in the bay, presents under it, fairy lights round the bay
  const TREE = { x: -2.9, z: 8.72 };
  christmasTree(k, fl, TREE.x, TREE.z, { h: 1.75, r: 0.5, base: 0.3 });
  { const PCOL = [[0xc62828, 0xffd84a], [0x1e5aa8, 0xf4f4f4], [0x2e7d32, 0xc62828], [0xf4f0e6, 0xc62828], [0x8e24aa, 0xffd84a], [0xd4af37, 0x1e5aa8]];
    const P = [[-3.55, 8.5, 0.32, 0.22, 0.26, 0.3], [-3.2, 8.15, 0.24, 0.16, 0.2, -0.4], [-2.35, 8.25, 0.36, 0.14, 0.28, 0.6], [-2.1, 8.75, 0.22, 0.28, 0.22, 0.1], [-2.7, 8.1, 0.18, 0.12, 0.18, 0.9], [-3.5, 9.0, 0.26, 0.18, 0.26, -0.2], [-2.3, 9.08, 0.3, 0.2, 0.2, 0.4], [-2.95, 7.98, 0.2, 0.2, 0.2, -0.7]];
    P.forEach(([x, z, w, h, d, ry], i) => present(k, x, z, w, h, d, PCOL[i % 6][0], PCOL[i % 6][1], ry));
    k.label('TO NAN, FROM MICHAEL (WRAPPED IN A ROYAL MAIL SACK, AGAIN)', 0.2, 0.08, [-2.35, 0.145, 8.25], [-PI / 2, 0.6, 0], { bg: '#fffbe8', fg: '#c62828', border: null, size: 44 });
    k.label('TO JIMMY. MIND YOUR HEAD OPENING IT.', 0.16, 0.07, [-3.55, 0.225, 8.5], [-PI / 2, 0.3, 0], { bg: '#fffbe8', fg: '#1e5aa8', border: null, size: 44 }); }
  for (let i = 0; i < 3; i++) { const [ax, az] = BAY[i], [bx, bz] = BAY[i + 1], inx = i === 0 ? 0.08 : i === 2 ? -0.08 : 0, inz = i === 1 ? -0.1 : -0.06; fl.string([ax + inx, 2.1, az + inz], [bx + inx, 2.1, bz + inz], 16, { sag: 0.06, off: i * 3 }); }

  // ---- the ceiling: a frilly shade, PAPER CHAINS from every corner, tinsel on the picture rail
  const LC = { x: -3.1, z: 6.0 };
  k.cyl(0.06, 0.06, 0.04, LC.x, CEIL - 0.02, LC.z, WHITE, 12); k.cyl(0.008, 0.008, 0.16, LC.x, CEIL - 0.1, LC.z, 0xd8d0c0, 4);
  k.cyl(0.14, 0.24, 0.2, LC.x, CEIL - 0.28, LC.z, 0xf0d8b0, 16); k.cyl(0.25, 0.25, 0.03, LC.x, CEIL - 0.39, LC.z, 0xd8b088, 16);
  k.lamp(LC.x, CEIL - 0.31, LC.z, LAMPC, 0.06); k.light(LC.x, 2.0, LC.z, 0xffe2b8, 3.2, 7.5);
  for (const [x, z] of [[iX0 + 0.05, ZLD + 0.12], [hL - 0.05, ZLD + 0.12], [hL - 0.05, iZF - 0.05], [iX0 + 0.05, iZF - 0.05], [LC.x, ZLD + 0.12], [LC.x, iZF - 0.05]]) paperChain(k, [x, CEIL - 0.05, z], [LC.x, CEIL - 0.08, LC.z], { sag: 0.26 });
  for (const [a, b, col] of [[[iX0 + 0.04, 2.02, ZLD + 0.1], [iX0 + 0.04, 2.02, 5.28], 0xe8c040], [[iX0 + 0.04, 2.02, 6.92], [iX0 + 0.04, 2.02, iZF - 0.04], 0xd8dce4], [[hL - 0.04, 2.02, 3.75], [hL - 0.04, 2.02, 6.2], 0xc62828], [[iX0 + 0.1, 2.02, ZLD + 0.1], [hL - 0.1, 2.02, ZLD + 0.1], 0x2e9a4a]]) tinsel(k, a, b, col, { sag: 0.12 });
  const STAND = [{ x: -3.7, z: 5.5 }, { x: -2.7, z: 5.3 }, { x: -2.1, z: 6.0 }, { x: -3.9, z: 6.3 }];

  // ======================================================== THE DINING ROOM (Christmas dinner for nine)
  const TB = { x: -2.55, z: 2.1, w: 2.1, d: 1.0, h: 0.76 };
  k.table(TB.x, TB.z, TB.w, TB.d, { h: TB.h, top: MAHOG, legs: 0x3a1a10, chairs: 0, cloth: 0xf6f2ea, spots: 3 });
  k.box(TB.w + 0.02, 0.004, 0.32, TB.x, TB.h + 0.002, TB.z, 0xb01e24);
  const dinnerSeats = []; m0 = seatMark();
  const DCH = [[0x3a1a10, 0x8a2a3a], [0x3a1a10, 0x8a2a3a], [0x3a1a10, 0x8a2a3a], [0xc8a06a, null], [0x3a1a10, 0x8a2a3a], [0x3a1a10, 0x8a2a3a], [0xe8e8e2, null], [0x3a1a10, 0x8a2a3a]];
  const DX = [-3.3, -2.8, -2.3, -1.8];
  DX.forEach((x, i) => { k.chair(x, TB.z - TB.d / 2 - 0.3, PI, ...DCH[i]); k.chair(x, TB.z + TB.d / 2 + 0.3, 0, ...DCH[i + 4]); });
  k.chair(TB.x - TB.w / 2 - 0.33, TB.z, -PI / 2, 0x5a2a1a, 0xd4af37);                                            // the head of the table: Nan's
  for (let i = m0; i < k.seats.length; i++) dinnerSeats.push(k.seats[i]);
  const CRACK = [0xc62828, 0x2e7d32, 0xd4af37, 0x1e5aa8, 0x8e24aa, 0xc0c0c8];
  dinnerSeats.forEach((s, i) => { const fx2 = Math.sin(s.yaw), fz2 = Math.cos(s.yaw), px = s.x + fx2 * 0.42, pz = s.z + fz2 * 0.42, rx = fz2, rz = -fx2;
    k.cyl(0.13, 0.11, 0.012, px, TB.h + 0.006, pz, 0xfafaf6, 20); k.cyl(0.1, 0.1, 0.004, px, TB.h + 0.013, pz, 0xe8e0d0, 18);
    { const cc = [0xffd84a, 0xc62828, 0x2e7d32, 0x1e5aa8, 0xff7ab0][i % 5]; k.parts.push(part(new THREE.CylinderGeometry(0.07, 0.072, 0.035, 12, 1, true), cc, [px, TB.h + 0.035, pz]));
      for (let j = 0; j < 6; j++) { const a = j / 6 * PI * 2; k.parts.push(part(new THREE.ConeGeometry(0.02, 0.03, 3), cc, [px + Math.cos(a) * 0.07, TB.h + 0.067, pz + Math.sin(a) * 0.07], [0, -a, 0], [1, 1, 0.25])); } }
    { const g = new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10); g.rotateZ(PI / 2); g.rotateY(Math.atan2(rz, rx) * -1); k.parts.push(part(g, CRACK[i % 6], [px + fx2 * 0.17, TB.h + 0.024, pz + fz2 * 0.17])); }
    for (const sd of [-1, 1]) k.box(0.015, 0.006, 0.2, px + rx * sd * 0.17, TB.h + 0.004, pz + rz * sd * 0.17, 0xc8c8cc, { rot: [0, s.yaw, 0] });
    const gx = px + rx * 0.2 + fx2 * 0.12, gz = pz + rz * 0.2 + fz2 * 0.12; k.cyl(0.03, 0.03, 0.005, gx, TB.h + 0.003, gz, 0xdde8ee, 10); k.cyl(0.004, 0.004, 0.08, gx, TB.h + 0.045, gz, 0xdde8ee, 6); k.cyl(0.035, 0.022, 0.07, gx, TB.h + 0.12, gz, 0xdde8ee, 10); k.cyl(0.03, 0.02, 0.03, gx, TB.h + 0.1, gz, 0x8a1a2a, 10); });
  { const y = TB.h, cz = TB.z, X = (o) => TB.x + o;                                                     // the food down the middle
    const dish = (x, z, r, col) => { k.cyl(r, r * 0.8, 0.06, x, y + 0.03, z, col, 18); };
    dish(X(-0.75), cz, 0.15, 0xf4f0e6); for (let i = 0; i < 12; i++) k.parts.push(part(sph(0.032, 6, 4), [0xd8a040, 0xc89030, 0xe0b050][i % 3], [X(-0.75) + Math.cos(i * 2.4) * 0.08 * (i % 3 ? 1 : 0.4), y + 0.075, cz + Math.sin(i * 2.4) * 0.08 * (i % 3 ? 1 : 0.4)], [i, i * 2, 0], [1, 0.8, 1.2]));
    k.cyl(0.11, 0.08, 0.08, X(-0.35), y + 0.04, cz + 0.04, 0xf4f0e6, 16); for (let i = 0; i < 14; i++) k.parts.push(part(sph(0.02, 6, 4), [0x4a7a2a, 0x5a8a34, 0x3a6a24][i % 3], [X(-0.35) + Math.cos(i * 2.1) * 0.06 * ((i % 4) / 3), y + 0.085, cz + 0.04 + Math.sin(i * 2.1) * 0.06 * ((i % 4) / 3)]));
    k.box(0.3, 0.02, 0.18, X(0.35), y + 0.01, cz - 0.02, 0xf4f0e6); for (let i = 0; i < 10; i++) { const g = new THREE.CylinderGeometry(0.014, 0.014, 0.07, 8); g.rotateZ(PI / 2); k.parts.push(part(g, 0xc87850, [X(0.24) + (i % 5) * 0.055, y + 0.034, cz - 0.06 + Math.floor(i / 5) * 0.08])); k.box(0.03, 0.03, 0.03, X(0.24) + (i % 5) * 0.055, y + 0.035, cz - 0.06 + Math.floor(i / 5) * 0.08, 0xa04a3a); }
    dish(X(0.7), cz + 0.05, 0.1, 0xf4f0e6); for (let i = 0; i < 8; i++) k.box(0.012, 0.012, 0.07, X(0.7) + Math.cos(i) * 0.04, y + 0.07, cz + 0.05 + Math.sin(i) * 0.03, 0xff7a1a, { rot: [0, i * 0.8, 0] });
    { const g = new THREE.SphereGeometry(0.07, 12, 8); g.scale(1.6, 0.7, 0.9); k.parts.push(part(g, 0xf4f0e6, [X(1.0), y + 0.06, cz - 0.05])); k.box(0.06, 0.02, 0.03, X(1.12), y + 0.09, cz - 0.05, 0xf4f0e6); k.cyl(0.05, 0.05, 0.01, X(1.0), y + 0.085, cz - 0.05, 0x5a2a10, 12);
      k.label("GRAVY (NAN'S. GRANULES. DON'T TELL)", 0.13, 0.05, [X(1.0), y + 0.17, cz - 0.05], [0, PI, 0], { bg: '#fffbe8', fg: '#5a2a10', border: null, size: 44 }); }
    k.cyl(0.05, 0.04, 0.05, X(-0.05), y + 0.025, cz + 0.28, 0xf4f0e6, 12); k.cyl(0.044, 0.044, 0.005, X(-0.05), y + 0.05, cz + 0.28, 0x9a1020, 12);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.box(0.08, 0.01, 0.035, X(-0.05) + Math.cos(a) * 0.11, y + 0.015, cz - 0.25 + Math.sin(a) * 0.11, 0x1e4a22, { rot: [0, -a, 0.3] }); if (i % 3 === 0) k.parts.push(part(sph(0.012, 6, 4), 0xd01020, [X(-0.05) + Math.cos(a) * 0.1, y + 0.03, cz - 0.25 + Math.sin(a) * 0.1])); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1, cx = X(-0.05) + Math.cos(a) * 0.045, czz = cz - 0.25 + Math.sin(a) * 0.045; k.cyl(0.018, 0.018, 0.16 + i * 0.03, cx, y + 0.08 + i * 0.015, czz, 0xb01020, 8); k.lamp(cx, y + 0.18 + i * 0.03, czz, LAMPC, 0.012); }
    for (const [x, col] of [[X(0.0), 0x5a0a1a], [X(1.15), 0xe8d890]]) { k.cyl(0.035, 0.035, 0.22, x, y + 0.11, cz + 0.32, col, 10); k.cyl(0.013, 0.02, 0.08, x, y + 0.26, cz + 0.32, col, 8); }
    k.spawns.push(new THREE.Vector3(X(-0.55), y + 0.12, cz + 0.25), new THREE.Vector3(X(0.5), y + 0.12, cz + 0.22));
  }
  k.cyl(0.008, 0.008, 0.55, TB.x, CEIL - 0.28, TB.z, 0x8a6a3a, 4); k.cyl(0.1, 0.3, 0.22, TB.x, CEIL - 0.65, TB.z, 0xd8c090, 16); k.lamp(TB.x, CEIL - 0.7, TB.z, LAMPC, 0.06); k.light(TB.x, 1.75, TB.z, 0xffe0b0, 3.0, 7);
  for (const [x, z] of [[iX0 + 0.05, ZDK + 0.12], [hL - 0.05, ZDK + 0.12], [hL - 0.05, ZLD - 0.12], [iX0 + 0.05, ZLD - 0.12]]) paperChain(k, [x, CEIL - 0.05, z], [TB.x, CEIL - 0.1, TB.z], { sag: 0.22, cols: [0xd32f2f, 0xfbc02d, 0x2e7d32, 0xf4f4f4] });
  // the sideboard under the side window, the drinks on it (Nan's bar)
  const SB = { x0: iX0 + 0.02, x1: iX0 + 0.47, z0: 1.3, z1: 2.9 };
  R(SB.x0, SB.z0, SB.x1, SB.z1, 0.78, 0.39 + 0.04, MAHOG, { block: true, collide: true }); R(SB.x0, SB.z0 - 0.02, SB.x1 + 0.02, SB.z1 + 0.02, 0.03, 0.835, 0x4a1a10, { collide: true });
  for (let i = 0; i < 3; i++) { const z = SB.z0 + 0.27 + i * 0.53; R(SB.x1, z - 0.25, SB.x1 + 0.012, z + 0.25, 0.58, 0.42, 0x6a3420); k.cyl(0.015, 0.015, 0.02, SB.x1 + 0.02, 0.5, z + (i % 2 ? -0.17 : 0.17), BRASS, 8); }
  R(SB.x0, SB.z0, SB.x1, SB.z1, 0.08, 0.04, 0x2a1008);
  const drinks = { x: SB.x0 + 0.22, y: 0.85, z: 2.1 };
  { const T = 0.85, bottle = (x, z, col, h = 0.28, r = 0.04, label = null) => { k.cyl(r, r, h, x, T + h / 2, z, col, 12); k.cyl(r * 0.4, r * 0.8, 0.07, x, T + h + 0.035, z, col, 8); if (label) k.box(0.004, h * 0.35, r * 1.6, x + r + 0.002, T + h * 0.45, z, label); };
    const bx = SB.x0 + 0.2;
    bottle(bx, 1.45, 0x3a1a10, 0.3, 0.04, 0xf4e8c8); bottle(bx + 0.05, 1.58, 0x2a1408, 0.26, 0.045, 0xe8d8b0); bottle(bx, 1.72, 0xf8e060, 0.24, 0.04, 0x2a5aa8);     // Baileys, sherry, Advocaat
    bottle(bx + 0.04, 2.5, 0x1e5a2a, 0.3, 0.038, 0xf4f0e6); bottle(bx, 2.64, 0xc8a050, 0.27, 0.045, 0x1a1a1a);                                                  // wine, whisky (Paul's)
    for (let i = 0; i < 6; i++) { const x = bx - 0.05 + Math.floor(i / 3) * 0.1, z = 1.95 + (i % 3) * 0.09; k.cyl(0.025, 0.02, 0.06, x, T + 0.1, z, 0xdde8ee, 8); k.cyl(0.004, 0.004, 0.06, x, T + 0.03, z, 0xdde8ee, 4); }   // Babycham glasses
    k.box(0.25, 0.22, 0.36, bx, T + 0.11, 2.32, 0x8a6a4a); k.label("SELECTION BOX (MICHAEL'S. HE HID IT HERE. WE KNOW.)", 0.3, 0.16, [bx + 0.128, T + 0.11, 2.32], [0, PI / 2, 0], { bg: '#c62828', fg: '#fff', border: '#ffd84a', size: 44 }); }
  wsign('z', iX0, 1, 1.05, 1.5, 0.5, 0.3, "THE BAR. NAN'S RULES: ONE SHERRY. (FINE, TWO.)", { bg: '#2a1408', fg: '#ffd84a', border: '#d4af37', size: 52 });
  k.spawns.push(new THREE.Vector3(drinks.x, 0.92, 1.9), new THREE.Vector3(drinks.x, 0.92, 2.2));
  glaze('z', HX0, W_DINE[0], W_DINE[1], W_DINE[2], W_DINE[3], { nets: 1, netSide: 1, bars: 1 });
  drapes('z', iX0, 1, W_DINE[0], W_DINE[1], 2.2, 0x2e4a3a, { y0: 0.9 });
  // the serving hatch (little doors open on the kitchen side)
  { const [hx0, hx1, y0, y1] = HATCH, hc = (hx0 + hx1) / 2; for (const [hx, sd] of [[hx0 - 0.25, -1], [hx1 + 0.25, 1]]) { k.box(0.48, 0.56, 0.025, hx, (y0 + y1) / 2, ZDK - IT / 2 - 0.03, 0x8a5a32); k.box(0.36, 0.42, 0.01, hx, (y0 + y1) / 2, ZDK - IT / 2 - 0.045, 0x9a6a3a); }
    k.box(hx1 - hx0 + 0.08, 0.04, 0.3, hc, y0 - 0.02, ZDK, 0x6a4022, { collide: true }); for (const x of [hx0 + 0.01, hx1 - 0.01]) k.box(0.02, y1 - y0, IT + 0.01, x, (y0 + y1) / 2, ZDK, SKIRT); k.box(hx1 - hx0, 0.02, IT + 0.01, hc, y1 - 0.01, ZDK, SKIRT);
    for (const d of [-1, 1]) { k.box(hx1 - hx0 + 0.14, 0.05, 0.02, hc, y1 + 0.025, ZDK + d * (IT / 2 + 0.01), SKIRT); for (const x of [hx0 - 0.035, hx1 + 0.035]) k.box(0.07, y1 - y0 + 0.05, 0.02, x, (y0 + y1) / 2, ZDK + d * (IT / 2 + 0.01), SKIRT); }
    wsign('x', ZDK + IT / 2, 1, hc, 1.72, 0.9, 0.13, 'SERVING HATCH. NOT A LETTERBOX, MICHAEL.', { bg: '#fffaf0', fg: '#b71c1c', border: null, size: 52 });
    k.spawns.push(new THREE.Vector3(hc, 1.0, ZDK)); }
  photo('x', ZLD - IT / 2, -1, -3.05, 1.62, 0.36, 0.46, ['karen'], 'studio', 'Karen · school photo 1984', 0x8a6a3a);
  photo('x', ZLD - IT / 2, -1, -2.5, 1.62, 0.36, 0.46, ['lisa'], 'studio', 'Lisa · school photo 1986', 0x8a6a3a);
  wsign('x', ZLD - IT / 2, -1, -1.5, 1.55, 0.62, 0.5, "WHO BROKE THE GREENHOUSE? (1989)\nCASE STILL OPEN.\nSUSPECTS: KAREN, LISA.\nNAN KNOWS.", { bg: '#f8f4e0', fg: '#222', border: '#c62828', size: 48, board: 0xc8a070 });
  wsign('x', ZDK + IT / 2, 1, -4.55, 1.45, 0.38, 0.5, "DECEMBER\n25: EVERYONE HERE 1PM\nDINNER 2PM SHARP\nTHE KING'S SPEECH 3PM\nSOPHIE'S TRAIN 6:42", { bg: '#fffef6', fg: '#333', border: '#2e7d32', size: 46 });
  k.cyl(0.17, 0.17, 0.04, hL - 0.02, 1.85, 3.15, 0x3a1a10, 20, {}); k.label('clock', 0.3, 0.3, [hL - 0.045, 1.85, 3.15], [0, -PI / 2, 0], { tex: TX.clockFaceTex(false) });
  wsign('x', ZDK + IT / 2, 1, -4.4, 2.2, 0.62, 0.1, 'PAPER HATS ARE COMPULSORY. YES, PAUL, YOU TOO.', { bg: '#c62828', fg: '#fff', border: null, size: 48 });
  fl.string([hL - 0.05, 2.15, ZDK + 0.1], [hL - 0.05, 2.15, ZLD - 0.1], 22, { sag: 0.08 });

  // ======================================================== THE HALL (and the porch)
  // the front door (open, back against the hall wall), frosted glass, the letterbox, the jokes on it
  { const h = 2.06, hx = D_FRONT[0] + 0.04, hz = iZF - 0.02;
    k.box(0.045, h, 0.85, hx, h / 2, hz - 0.425, 0x6a3a1e);                                                 // (wood: Nan never went uPVC on this one)
    for (const s of [-1, 1]) { Q.add(frostMat, 0.36, 0.7, hx + s * 0.024, 1.4, hz - 0.45, s > 0 ? PI / 2 : -PI / 2); }
    k.box(0.055, 0.05, 0.26, hx, 0.95, hz - 0.45, BRASS); k.cyl(0.03, 0.03, 0.06, hx + 0.035, 1.0, hz - 0.78, BRASS, 8);
    k.label("MICHAEL: YOU DON'T WORK HERE ANY MORE", 0.36, 0.12, [hx + 0.025, 1.12, hz - 0.45], [0, PI / 2, 0], { bg: '#fff8e7', fg: '#b71c1c', border: '#b71c1c', size: 48 });
    k.blockers.push(soft({ x0: hx - 0.03, x1: hx + 0.03, z0: hz - 0.85, z1: hz, y1: 2 }));
    k.box(1.0, 0.012, 0.6, 0.0, 0.012, iZF - 0.42, 0x5a4a32); k.label('WIPE YOUR FEET', 0.7, 0.28, [0.0, 0.02, iZF - 0.42], [-PI / 2, 0, 0], { bg: '#5a4a32', fg: '#d8c8a0', border: null, size: 60 });
    wsign('x', iZF, -1, -0.1, 2.2, 0.9, 0.12, 'SHUT THAT DOOR! WERE YOU BORN IN A BARN?', { bg: '#fff8e7', fg: '#222', border: null, size: 48 }); }
  // the telephone table (a gossip bench): the old landline, Nan's address book
  { const x0 = hH1 - 0.4, x1 = hH1, z0 = 6.75, z1 = 7.35;
    R(x0, z0, x1, z0 + 0.42, 0.04, 0.72, OAK, { collide: true }); for (const z of [z0 + 0.04, z0 + 0.38]) R(x0 + 0.02, z - 0.02, x0 + 0.06, z + 0.02, 0.7, 0.35, OAK); R(x0, z0, x1, z0 + 0.42, 0.02, 0.3, OAK);
    R(x0, z0 + 0.42, x1, z1, 0.08, 0.44, 0x7a2a3a); R(x1 - 0.06, z0 + 0.42, x1, z1, 0.4, 0.62, OAK); R(x0, z0 + 0.42, x1, z1, 0.04, 0.38, OAK); R(x0, z1 - 0.04, x1, z1, 0.62, 0.31, OAK);
    k.blockers.push(soft({ x0, x1, z0, z1, y1: 0.8 })); k.seats.push({ x: (x0 + x1) / 2 + 0.02, z: (z0 + 0.42 + z1) / 2, yaw: -PI / 2, h: 0.48 });
    k.box(0.2, 0.08, 0.22, x0 + 0.2, 0.78, z0 + 0.2, 0xe8dcc0); k.box(0.06, 0.05, 0.2, x0 + 0.2, 0.84, z0 + 0.2, 0xe8dcc0, { rot: [0, 0, -0.3] }); k.box(0.12, 0.004, 0.1, x0 + 0.17, 0.825, z0 + 0.18, 0x8a8478);
    { const g = new THREE.TorusGeometry(0.03, 0.006, 4, 10); k.parts.push(part(g, 0xe8dcc0, [x0 + 0.32, 0.78, z0 + 0.3], [PI / 2, 0, 0])); }
    k.box(0.14, 0.03, 0.2, x0 + 0.17, 0.755, z0 + 0.36, 0x2a4a2a); k.label("NAN'S ADDRESS BOOK (EVERYONE AT BINGO IS IN IT. TWICE.)", 0.13, 0.18, [x0 + 0.17, 0.772, z0 + 0.36], [-PI / 2, -PI / 2, 0], { bg: '#2a4a2a', fg: '#e8d8a0', border: null, size: 44 });
    k.spawns.push(new THREE.Vector3(x0 + 0.2, 0.8, z0 + 0.12)); }
  // the DOOR FRAME WITH THE HEIGHT MARKS (the lounge door, hall side): pencil lines and names from 1972 on
  { const fx3 = hH0 + 0.012, zL = D_LOUNGE[0] - 0.035, zR = D_LOUNGE[1] + 0.035;
    const marks = [
      [zL, -1, 1.02, 'LISA age 4'], [zL, -1, 1.14, 'KAREN age 6'], [zL, -1, 1.26, 'LISA 8'], [zL, -1, 1.33, 'KAREN 9'], [zL, -1, 1.42, 'LISA 10 (ON TIPTOES)'], [zL, -1, 1.5, 'KAREN 12'], [zL, -1, 1.57, 'LISA 13'], [zL, -1, 1.64, 'KAREN 16 — DONE GROWING'], [zL, -1, 2.0, 'MICHAEL (STOOD ON A CHAIR)'],
      [zR, 1, 1.06, 'SOPHIE 5'], [zR, 1, 1.13, 'CHARLI 6'], [zR, 1, 1.21, 'TOMMY 7'], [zR, 1, 1.28, 'JIMMY 7'], [zR, 1, 1.36, 'SOPHIE 10'], [zR, 1, 1.42, 'CHARLI 10 (I LITERALLY SAID 1.43)'], [zR, 1, 1.49, 'TOMMY 11'], [zR, 1, 1.55, 'NAN. STILL.'], [zR, 1, 1.9, 'JIMMY 14 — TALLER THAN EVERYONE']];
    for (const [z, side, y, name] of marks) { k.box(0.004, 0.006, 0.07, fx3 + 0.008, y, z, 0x555555); k.box(0.004, 0.006, 0.05, fx3 - 0.004, y, z + side * 0.06, 0x666666);
      const w = Math.min(0.56, 0.07 + name.length * 0.0175); k.label(name, w, 0.042, [fx3, y + 0.012, z + side * (0.07 + w / 2)], [0, PI / 2, 0], { bg: '#f1e8d2', fg: name.startsWith('KAREN') || name.startsWith('LISA') ? '#4a5a8a' : '#2a2a2a', border: null, size: Math.round(0.03 * 512 / w) }); }
    wsign('z', hH0, 1, (zL + zR) / 2, 2.22, 0.5, 0.08, 'DO NOT PAINT THIS DOOR FRAME. EVER. — NAN', { bg: '#fffaf0', fg: '#b71c1c', border: null, size: 48 });
  }
  // KAREN AND LISA'S ROOM: the sign on its door (swung back into the room), and on the frame for anyone in the hall
  k.label("KAREN AND LISA'S ROOM: KNOCK", 0.42, 0.3, [klDoor.x, 1.45, klDoor.z + 0.03], [0, 0, 0], { bg: '#ffd1e8', fg: '#8a1a5a', border: '#8a1a5a', size: 40 });
  k.label('(IT STILL HAS THE BROS POSTERS UP)', 0.42, 0.08, [klDoor.x, 1.2, klDoor.z + 0.03], [0, 0, 0], { bg: '#f4f0e8', fg: '#555', border: null, size: 46 });
  wsign('z', hH1, -1, (D_KL[0] + D_KL[1]) / 2, 2.22, 0.62, 0.1, "KAREN AND LISA'S ROOM: KNOCK", { bg: '#ffd1e8', fg: '#8a1a5a', border: '#8a1a5a', size: 44 });
  wsign('z', hH1, -1, (D_BATH[0] + D_BATH[1]) / 2, 2.22, 0.5, 0.1, 'BATHROOM. JIGGLE THE HANDLE.', { bg: '#e8f4f8', fg: '#1a3a5a', border: '#1a3a5a', size: 44 });
  // the loft hatch (a bungalow's upstairs), a radiator with the cards on its shelf, the hall mirror, photos, lights
  { const lz = 4.6; k.box(0.75, 0.02, 0.62, 0, CEIL - 0.01, lz, WHITE); k.box(0.66, 0.012, 0.54, 0, CEIL - 0.025, lz, 0xf8f6f0); k.cyl(0.015, 0.015, 0.03, 0.25, CEIL - 0.04, lz, BRASS, 6);
    k.label("THE LOFT: XMAS DECS, 40 YEARS OF RADIO TIMES, THE GOOD SUITCASE. NOBODY GOES UP.", 0.6, 0.18, [0, CEIL - 0.035, lz], [PI / 2, 0, PI], { bg: '#fffaf0', fg: '#222', border: '#c62828', size: 42 }); }
  for (let i = 0; i < 12; i++) R(hH0, 3.5 + i * 0.075, hH0 + 0.06, 3.55 + i * 0.075, 0.55, 0.45, 0xf4f4f2); R(hH0, 3.45, hH0 + 0.16, 4.45, 0.03, 0.8, OAK, { collide: true });
  for (let i = 0; i < 7; i++) k.label('card', 0.09, 0.13, [hH0 + 0.07 + (i % 2) * 0.03, 0.88, 3.55 + i * 0.13], [0, PI / 2 + (i % 3 - 1) * 0.3, 0], { tex: TX.cardTex(i + 3) });
  k.cyl(0.07, 0.06, 0.1, hH0 + 0.08, 0.865, 4.35, 0xc62828, 10); k.parts.push(part(sph(0.1, 8, 6), 0xc8102e, [hH0 + 0.08, 1.0, 4.35], [0, 0, 0], [1, 0.6, 1]));
  k.box(0.03, 0.7, 0.5, hH0 + 0.015, 1.55, 4.0, 0xb08a3a); k.box(0.01, 0.62, 0.42, hH0 + 0.032, 1.55, 4.0, 0xb8c8cc);
  k.spawns.push(new THREE.Vector3(hH0 + 0.08, 0.86, 3.7));
  photo('z', hH1, -1, 2.4, 1.6, 0.4, 0.32, ['karen', 'paul'], 'studio', 'Karen & Paul'); photo('z', hH1, -1, 4.9, 1.6, 0.4, 0.32, ['lisa', 'michael'], 'beach', 'Lisa & Michael');
  photo('z', hH0, 1, 5.3, 1.75, 0.32, 0.4, ['jimmy'], 'studio', 'Jimmy (had to stand him further back)');
  wsign('z', hH1, -1, 7.05, 1.55, 0.4, 0.3, "LEAFLETS DONE TODAY: ALL OF TEWKES ROAD.\nON FOOT. BEFORE BREAKFAST. — NAN", { bg: '#fffaf0', fg: '#2a2a2a', border: '#2e7d32', size: 44 });
  { const hx = 0.1, hz = iZB + 0.15; R(hx - 0.35, iZB, hx + 0.35, iZB + 0.3, 0.03, 0.78, OAK, { collide: true }); for (const s of [-1, 1]) R(hx + s * 0.3 - 0.02, iZB + 0.02, hx + s * 0.3 + 0.02, iZB + 0.06, 0.76, 0.38, OAK); R(hx - 0.33, iZB, hx - 0.29, iZB + 0.04, 0.76, 0.38, OAK);
    k.blockers.push(soft({ x0: hx - 0.35, x1: hx + 0.35, z0: iZB, z1: iZB + 0.3, y1: 0.8 }));
    k.cyl(0.07, 0.06, 0.1, hx - 0.15, 0.845, hz, 0xd4af37, 10); k.parts.push(part(sph(0.11, 8, 6), 0xc8102e, [hx - 0.15, 0.98, hz], [0, 0, 0], [1, 0.6, 1])); k.box(0.16, 0.1, 0.01, hx + 0.15, 0.85, hz, 0xf4f0e6, { rot: [0, 0, 0.1] });
    k.spawns.push(new THREE.Vector3(hx + 0.1, 0.84, hz)); }
  glaze('x', HZB, W_HALL[0], W_HALL[1], W_HALL[2], W_HALL[3], { mat: frostMat, bars: 0 });
  for (const z of [1.6, 5.6]) { k.cyl(0.1, 0.16, 0.14, 0.1, CEIL - 0.17, z, 0xf0d8b0, 12); k.lamp(0.1, CEIL - 0.2, z, LAMPC, 0.04); k.cyl(0.006, 0.006, 0.08, 0.1, CEIL - 0.05, z, 0xd8d0c0, 4); }
  k.light(0, 2.15, 4.2, 0xffe8c8, 2.2, 7);
  fl.string([hH0 + 0.05, 2.32, -0.3], [hH0 + 0.05, 2.32, iZF - 0.1], 50, { sag: 0.12 });
  paperChain(k, [hH0 + 0.05, CEIL - 0.05, 0.0], [hH1 - 0.05, CEIL - 0.05, 3.0], { sag: 0.2 }); paperChain(k, [hH1 - 0.05, CEIL - 0.05, 3.0], [hH0 + 0.05, CEIL - 0.05, 6.0], { sag: 0.2 }); paperChain(k, [hH0 + 0.05, CEIL - 0.05, 6.0], [hH1 - 0.05, CEIL - 0.05, 8.2], { sag: 0.18 });
  // the porch: brick dwarf walls, glazed above, the coats on the hooks (soft: you can push past them), the wellies
  { const PX = 0.95, PZ0 = HZF + WT / 2, PZ1 = 9.95, PT = 0.2, ph = 0.9;
    for (const sx of [-1, 1]) { k.texBox(PT, ph, PZ1 - PZ0, sx * (PX - PT / 2), ph / 2, (PZ0 + PZ1) / 2, BRICK, { tile: 0.6, collide: true, block: true }); k.box(PT + 0.06, 0.04, PZ1 - PZ0 + 0.04, sx * (PX - PT / 2), ph + 0.02, (PZ0 + PZ1) / 2, WHITE); }
    for (const [a, b] of [[-PX, D_FRONT[0]], [D_FRONT[1], PX]]) { k.texBox(b - a, ph, PT, (a + b) / 2, ph / 2, PZ1 - PT / 2, BRICK, { tile: 0.6, collide: true, block: true }); k.box(b - a + 0.04, 0.04, PT + 0.06, (a + b) / 2, ph + 0.02, PZ1 - PT / 2, WHITE); }
    const gy0 = ph + 0.04, gy1 = 2.12, gm = (gy0 + gy1) / 2;
    for (const sx of [-1, 1]) { Q.add(glassMat, PZ1 - PZ0 - 0.1, gy1 - gy0, sx * (PX - 0.1), gm, (PZ0 + PZ1) / 2, PI / 2); for (const z of [PZ0 + 0.03, (PZ0 + PZ1) / 2, PZ1 - 0.03]) k.box(0.07, gy1 - gy0, 0.07, sx * (PX - 0.1), gm, z, WHITE); k.blockers.push({ x0: sx > 0 ? PX - 0.2 : -PX, x1: sx > 0 ? PX : -PX + 0.2, z0: PZ0, z1: PZ1, y1: 2.2 }); }
    for (const [a, b] of [[-PX, D_FRONT[0]], [D_FRONT[1], PX]]) { Q.add(glassMat, b - a - 0.08, gy1 - gy0, (a + b) / 2, gm, PZ1 - 0.1, 0); k.box(0.07, gy1 - gy0, 0.07, (a + b) / 2, gm, PZ1 - 0.1, WHITE); }
    k.box(2 * PX, 0.08, 0.07, 0, gy1 + 0.04, PZ1 - 0.1, WHITE); for (const x of D_FRONT) k.box(0.08, 2.12, 0.1, x + (x < 0 ? -0.04 : 0.04), 1.06, PZ1 - 0.1, WHITE);
    k.box(2 * PX + 0.2, 0.12, PZ1 - PZ0 + 0.35, 0, 2.24, (PZ0 + PZ1) / 2 + 0.1, 0x2a2a2a); k.box(2 * PX + 0.22, 0.16, 0.03, 0, 2.22, PZ1 + 0.27, WHITE); for (const sx of [-1, 1]) k.box(0.03, 0.16, PZ1 - PZ0 + 0.35, sx * (PX + 0.1), 2.22, (PZ0 + PZ1) / 2 + 0.1, WHITE);
    k.box(2 * PX + 0.24, 0.1, 0.11, 0, 2.12, PZ1 + 0.33, 0x1e1e1e);
    // the porch door: uPVC, glazed, open out flat beside the step
    { const hx = D_FRONT[1] + 0.02, hz = PZ1 + 0.03; k.box(0.06, 2.05, 0.85, hx + 0.03, 1.03, hz + 0.425, WHITE); Q.add(glassMat, 0.62, 1.3, hx + 0.03, 1.3, hz + 0.43, PI / 2); k.box(0.07, 0.03, 0.62, hx + 0.03, 0.62, hz + 0.43, WHITE); k.box(0.02, 0.18, 0.03, hx - 0.01, 1.02, hz + 0.75, 0xd0d4d8);
      k.blockers.push(soft({ x0: hx, x1: hx + 0.07, z0: hz, z1: hz + 0.86, y1: 2.05 })); Q.add(wreathMat, 0.4, 0.4, hx + 0.07, 1.4, hz + 0.43, PI / 2); }
    k.label('23', 0.2, 0.14, [-0.1, 1.95, PZ1 + 0.005], [0, 0, 0], { bg: '#f4f2ec', fg: '#1a1a1a', border: null, size: 70 });
    k.label('NO JUNK MAIL. (NAN DELIVERS IT, SHE DOESN\'T WANT IT.)', 0.3, 0.12, [0.68, 1.15, PZ1 + 0.005], [0, 0, 0], { bg: '#fffaf0', fg: '#c62828', border: '#c62828', size: 44 });
    k.box(1.0, 0.12, 0.42, -0.1, 0.06, PZ1 + 0.21, 0xb8b0a4, { collide: true });                                       // the front step
    // coats on hooks down the west side, wellies and Nan's walking shoes under them
    k.box(0.025, 0.08, 1.0, -PX + PT + 0.01, 1.72, (PZ0 + PZ1) / 2, OAK); const COATS = [0x1a2a4a, 0x6a3a1a, 0x2a2a2a, 0x7a1a2a, 0x3a5a3a, 0xc8a878];
    for (let i = 0; i < 6; i++) { const z = PZ0 + 0.18 + i * 0.16, col = COATS[i], L = 0.75 + (i % 3) * 0.12, cx = -PX + PT + 0.08 + (i % 2) * 0.03;
      { const g = new THREE.CylinderGeometry(0.07, 0.13, L, 8); g.scale(0.7, 1, 1.2); k.parts.push(part(g, col, [cx, 1.64 - L / 2, z], [0, 0, 0.05 * (i % 2 ? 1 : -1)])); }
      k.parts.push(part(sph(0.06, 8, 6), col, [cx - 0.01, 1.66, z], [0, 0, 0], [1, 0.8, 1.3])); }
    k.blockers.push(soft({ x0: -PX + PT, x1: -PX + PT + 0.22, z0: PZ0, z1: PZ1 - PT, y1: 1.8 }));
    for (let i = 0; i < 4; i++) k.box(0.11, 0.3, 0.26, -PX + PT + 0.1, 0.15, PZ0 + 0.25 + i * 0.28, [0x1e4a2a, 0x1e4a2a, 0xc62828, 0x2a2a2a][i]);
    k.box(0.1, 0.08, 0.26, PX - PT - 0.1, 0.04, PZ0 + 0.3, 0x5a3a1a); k.box(0.1, 0.08, 0.26, PX - PT - 0.1, 0.04, PZ0 + 0.62, 0x5a3a1a);
    k.label("NAN'S WALKING SHOES. 10 MILES A DAY. (THE LEAFLETS DON'T DELIVER THEMSELVES.)", 0.3, 0.1, [PX - PT - 0.012, 0.35, PZ0 + 0.46], [0, -PI / 2, 0], { bg: '#fffaf0', fg: '#2a2a2a', border: null, size: 44 });
    k.cyl(0.08, 0.1, 0.12, -0.08, 2.15, (PZ0 + PZ1) / 2, 0xf0d8b0, 10); k.lamp(-0.08, 2.1, (PZ0 + PZ1) / 2, LAMPC, 0.035);
    fl.string([-PX, 2.2, PZ1 + 0.27], [PX, 2.2, PZ1 + 0.27], 14, { sag: 0.04 });
  }

  // ======================================================== THE KITCHEN (out the back as a wing)
  const UNIT = 0xc8965a, TOPC = 0x7a5a3a, kZ0 = iWZ;
  // the back run under the window (the sink), the west run (the cooker in it), the run under the hatch
  R(iX0, kZ0, -2.6, kZ0 + 0.6, 0.88, 0.44, UNIT, { block: true }); unitFronts(k, 'x', kZ0 + 0.6, iX0 + 0.6, -2.6, 1, UNIT, [[-4.15, -3.45]]); R(iX0, kZ0, -2.58, kZ0 + 0.62, 0.04, 0.9, TOPC, { collide: true });
  R(-4.15, kZ0 + 0.6, -3.45, kZ0 + 0.61, 0.7, 0.45, 0xb8865a);
  R(-4.12, kZ0 + 0.08, -3.48, kZ0 + 0.5, 0.02, 0.91, 0xb8bcc0); R(-4.1, kZ0 + 0.1, -3.82, kZ0 + 0.48, 0.015, 0.905, 0x8a9098); R(-3.78, kZ0 + 0.1, -3.5, kZ0 + 0.48, 0.015, 0.905, 0x8a9098);   // the stainless sink, two bowls
  k.cyl(0.015, 0.015, 0.22, -3.8, 1.02, kZ0 + 0.06, 0xc8c8cc, 6); k.box(0.02, 0.02, 0.14, -3.8, 1.12, kZ0 + 0.12, 0xc8c8cc); k.box(0.08, 0.16, 0.06, -4.0, 1.0, kZ0 + 0.06, 0x2a8a3a); k.box(0.06, 0.2, 0.05, -3.58, 1.02, kZ0 + 0.06, 0xf4d040);
  for (let i = 0; i < 6; i++) k.cyl(0.11, 0.11, 0.012, -3.05 + (i % 3) * 0.05, 0.98, kZ0 + 0.25, 0xf4f0e6, 16);
  glaze('x', WZB, W_KIT[0], W_KIT[1], W_KIT[2], W_KIT[3], { nets: 0, bars: 1 }); k.box(1.5, 0.28, 0.06, -3.8, 1.88, kZ0 + 0.06, 0xf0d890); for (let i = 0; i < 7; i++) k.box(0.2, 0.06, 0.07, -4.4 + i * 0.2, 1.72, kZ0 + 0.06, i % 2 ? 0xf0d890 : 0xd8b860);   // a café curtain
  R(iX0, kZ0 + 0.6, iX0 + 0.6, -1.5, 0.88, 0.44, UNIT, { block: true }); R(iX0, -0.9, iX0 + 0.6, ZDK - IT / 2, 0.88, 0.44, UNIT, { block: true });
  unitFronts(k, 'z', iX0 + 0.6, kZ0 + 0.62, -1.5, 1, UNIT); unitFronts(k, 'z', iX0 + 0.6, -0.9, -0.06, 1, UNIT);
  R(iX0, kZ0 + 0.6, iX0 + 0.62, -1.5, 0.04, 0.9, TOPC, { collide: true }); R(iX0, -0.9, iX0 + 0.62, ZDK - IT / 2, 0.04, 0.9, TOPC, { collide: true });
  R(iX0 + 0.6, ZDK - IT / 2 - 0.6, -2.3, ZDK - IT / 2, 0.88, 0.44, UNIT, { block: true }); unitFronts(k, 'x', ZDK - IT / 2 - 0.6, iX0 + 0.62, -2.3, -1, UNIT); R(iX0 + 0.6, ZDK - IT / 2 - 0.62, -2.28, ZDK - IT / 2, 0.04, 0.9, TOPC, { collide: true });
  // the cooker (with an eye-level grill) and the TURKEY, resting
  { const cx = iX0 + 0.3, cz = -1.2;
    R(cx - 0.3, cz - 0.3, cx + 0.3, cz + 0.3, 0.9, 0.45, 0xf0ece0, { block: true, collide: true }); R(cx + 0.29, cz - 0.24, cx + 0.31, cz + 0.24, 0.5, 0.4, 0x2a2a2a); R(cx + 0.31, cz - 0.2, cx + 0.33, cz + 0.2, 0.02, 0.7, 0xc8c8cc);
    for (const [dx, dz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) k.cyl(0.08, 0.08, 0.012, cx + dx, 0.906, cz + dz, 0x2a2a2a, 14);
    R(cx - 0.3, cz - 0.3, cx - 0.22, cz + 0.3, 0.75, 1.27, 0xf0ece0); R(cx - 0.3, cz - 0.3, cx + 0.05, cz + 0.3, 0.2, 1.55, 0xf0ece0); R(cx + 0.05, cz - 0.27, cx + 0.06, cz + 0.27, 0.1, 1.55, 0x2a2a2a);
    for (let i = 0; i < 4; i++) k.cyl(0.02, 0.02, 0.03, cx + 0.31, 0.82, cz - 0.15 + i * 0.1, 0x222222, 8);
    k.box(0.5, 0.06, 0.36, cx + 0.02, 0.95, cz, 0x6a6a70);
    { const g = new THREE.SphereGeometry(0.17, 16, 10); g.scale(1.25, 0.72, 1.0); k.parts.push(part(g, 0xc8782a, [cx + 0.02, 1.07, cz]));
      for (const sz of [-1, 1]) { const d = new THREE.SphereGeometry(0.06, 8, 6); d.scale(1.6, 0.8, 0.8); k.parts.push(part(d, 0xb8682a, [cx + 0.2, 1.06, cz + sz * 0.09], [0, sz * 0.4, 0.2])); k.cyl(0.012, 0.012, 0.05, cx + 0.3, 1.07, cz + sz * 0.11, 0xf4f0e8, 6); }
      k.box(0.42, 0.005, 0.3, cx + 0.02, 1.2, cz, 0xd8dce0, { rot: [0, 0, 0.15] }); }
    k.label('TURKEY. 7KG. IN SINCE 6AM. DO NOT TOUCH.', 0.3, 0.1, [cx + 0.335, 0.6, cz], [0, PI / 2, 0], { bg: '#fffbe8', fg: '#b71c1c', border: null, size: 48 });
    k.box(0.02, 0.4, 0.2, cx + 0.34, 0.5, cz + 0.12, 0xe8e0c8); k.label("I SURVIVED CHRISTMAS AT NAN'S", 0.18, 0.36, [cx + 0.352, 0.5, cz + 0.12], [0, PI / 2, 0], { bg: '#e8e0c8', fg: '#b71c1c', border: '#2e7d32', size: 44 });
    for (let i = 0; i < 3; i++) k.cyl(0.09, 0.08, 0.1, cx, 0.96, -0.55 + i * 0.22, 0x8a8a90, 14);              // the saucepans (sprouts on since November)
  }
  // the east side: the twin-tub by the back door, the worktop with the kettle, toaster, bread bin, microwave; the fridge by the hall door
  const kx1 = kE;
  { const x0 = kx1 - 0.56, z0 = kZ0 + 0.05;
    R(x0, z0, kx1 - 0.02, z0 + 0.52, 0.85, 0.43, 0xf4f0e6, { block: true, collide: true }); R(x0, z0, kx1 - 0.02, z0 + 0.52, 0.04, 0.87, 0x9a9aa0);
    R(x0 - 0.005, z0 + 0.05, x0, z0 + 0.47, 0.18, 0.72, 0x2a8ac8); k.label('TWIN-TUB (1979). STILL GOING.', 0.38, 0.12, [x0 - 0.008, 0.72, z0 + 0.26], [0, -PI / 2, 0], { bg: '#2a8ac8', fg: '#fff', border: null, size: 48 }); }
  R(kx1 - 0.6, -2.25, kx1, -1.3, 0.88, 0.44, UNIT, { block: true }); unitFronts(k, 'z', kx1 - 0.6, -2.25, -1.3, -1, UNIT); R(kx1 - 0.62, -2.25, kx1, -1.3, 0.04, 0.9, TOPC, { collide: true });
  const kettle = { x: kx1 - 0.3, y: 0.92, z: -1.95 }, counter = { x: kx1 - 0.32, y: 0.94, z: -1.6 };
  k.cyl(0.08, 0.09, 0.2, kettle.x, kettle.y + 0.1, kettle.z, 0xe8e8e8, 14); k.box(0.03, 0.12, 0.1, kettle.x + 0.1, kettle.y + 0.12, kettle.z, 0xd8d8d8); k.cyl(0.015, 0.02, 0.06, kettle.x - 0.1, kettle.y + 0.16, kettle.z, 0xe8e8e8, 6);
  k.label("KETTLE'S ALWAYS ON", 0.18, 0.05, [kettle.x - 0.105, kettle.y + 0.1, kettle.z], [0, -PI / 2, 0], { bg: '#e8e8e8', fg: '#333', border: null, size: 44 });
  for (let i = 0; i < 6; i++) k.cyl(0.04, 0.035, 0.09, kx1 - 0.25 + (i % 2) * 0.1, 0.965, -1.75 + Math.floor(i / 2) * 0.11, [0xf4f4f4, 0xc62828, 0x1e5aa8, 0xffd84a, 0x2e7d32, 0xf4f4f4][i], 10);
  k.box(0.24, 0.16, 0.16, kx1 - 0.3, 1.0, -2.15, 0xc8c8cc);
  k.box(0.45, 0.28, 0.34, kx1 - 0.25, 1.62, -1.75, 0xe8e8e8); k.box(0.3, 0.2, 0.01, kx1 - 0.43, 1.62, -1.8, 0x1a1a1a); R(kx1 - 0.4, -2.1, kx1, -1.4, 0.03, 1.46, OAK);
  k.label('ASDA', 0.24, 0.22, [kx1 - 0.424, 1.06, -1.42], [0, -PI / 2, 0], { tex: TX.bagTex() }); k.box(0.2, 0.3, 0.28, kx1 - 0.32, 1.06, -1.48, 0x2e8a3a);
  k.label("LISA'S STAFF DISCOUNT APPLIES TO NOTHING HERE", 0.36, 0.14, [kx1 - 0.022, 1.32, -1.5], [0, -PI / 2, 0], { bg: '#2e8a3a', fg: '#fff', border: '#ffd84a', size: 48 });
  { const x0 = kx1 - 0.62, z0 = -1.25, z1 = -0.56, H = 1.75;                                                // the fridge-freezer, covered in magnets and notes
    R(x0, z0, kx1, z1, H, H / 2, 0xf0ece0, { block: true, collide: true }); R(x0 - 0.01, z0 + 0.02, x0, z1 - 0.02, 0.006, 1.12, 0xc8c4b8); R(x0 - 0.03, z1 - 0.09, x0 - 0.01, z1 - 0.06, 0.4, 1.35, 0xc8c8cc); R(x0 - 0.03, z1 - 0.09, x0 - 0.01, z1 - 0.06, 0.3, 0.8, 0xc8c8cc);
    const F = (z, y, w, h, text, bg, fg) => k.label(text, w, h, [x0 - 0.013, y, z], [0, -PI / 2, (rnd() - 0.5) * 0.12], { bg, fg, border: null, size: 44 });
    F(-1.05, 1.55, 0.2, 0.12, "SOPHIE'S TRAIN BACK TO LONDON: 6:42", '#fff8b0', '#222'); F(-0.78, 1.5, 0.2, 0.14, "TOMMY: NO SAYING 'SYNERGY' AT THE TABLE", '#d8f0ff', '#1a3a6a');
    F(-1.08, 1.25, 0.2, 0.12, "PAUL: THE ANSWER IS NOT 'IT DEPENDS'", '#ffe0e0', '#8a1a1a'); F(-0.8, 1.22, 0.18, 0.1, '"I LITERALLY SAID THAT" — CHARLI, EVERY YEAR', '#f0e0ff', '#5a1a8a');
    F(-0.93, 0.95, 0.26, 0.2, "JIMMY'S KIDS AT SCHOOL MADE HIM A CARD: 'BEST MR EVER'. HE PRETENDS HE'S NOT CHUFFED.", '#fffef6', '#222');
    F(-1.05, 0.65, 0.18, 0.18, 'TO NAN LOVE FROM TOMMY AGE 5 (A REINDEER, APPARENTLY)', '#fff', '#c62828');
    F(-0.75, 0.62, 0.16, 0.2, 'BINGO: TUES + THURS 7PM. BIG SUE SAVING THE SEATS.', '#fff0f8', '#8a1a5a');
    [[-1.05, 1.62], [-0.78, 1.58], [-1.08, 1.32], [-0.8, 1.28], [-0.93, 1.06], [-1.05, 0.75], [-0.75, 0.74], [-0.7, 1.75]].forEach(([z, y], i) => k.box(0.014, 0.035, 0.045, x0 - 0.016, y, z, [0xc62828, 0xffd84a, 0x2e7d32, 0x1e5aa8, 0xff7ab0, 0xff8a1a][i % 6]));
    k.spawns.push(new THREE.Vector3(kx1 - 0.3, H + 0.05, -0.9)); }
  const fridge = { x: kx1 - 0.31, z: -0.9 };
  // wall cupboards, the HANGRY-O-METER, the break-glass box, the clock, the strip light, the back door
  for (let i = 0; i < 3; i++) { const z = -2.5 + i * 0.6; if (z + 0.29 > -1.55 && z - 0.29 < -0.85) continue; R(iX0, z - 0.29, iX0 + 0.34, z + 0.29, 0.7, 1.85, UNIT); k.box(0.02, 0.1, 0.02, iX0 + 0.35, 1.6, z + 0.2, 0x8a6a3a); }
  for (const [x0, x1] of [[iX0 + 0.34, -4.7], [-2.95, -2.6]]) R(x0, kZ0, x1, kZ0 + 0.34, 0.7, 1.85, UNIT);
  k.label('hangry-o-meter', 0.6, 0.49, [iX0 + 0.016, 1.72, -0.25], [0, PI / 2, 0], { tex: TX.hangryTex() }); k.box(0.012, 0.55, 0.68, iX0 + 0.009, 1.72, -0.25, 0x2a2a2a);
  { const x = kx1 - 0.04, z = -0.25; k.box(0.08, 0.36, 0.3, x, 1.55, z, 0xc62828); k.box(0.01, 0.26, 0.22, x - 0.042, 1.53, z, 0xbfe4ff);
    for (let i = 0; i < 9; i++) k.box(0.02, 0.03, 0.05, x - 0.01, 1.43 + (i % 3) * 0.07, z - 0.07 + Math.floor(i / 3) * 0.07, [0xffd400, 0xff4a8a, 0x4ad8ff, 0x7aff4a, 0xff8a1a, 0x8e24aa][i % 6], { rot: [0.5, 0, 0.3 * i] });
    k.label('IN CASE OF HANGRY NAN: BREAK GLASS (QUALITY STREET INSIDE)', 0.32, 0.1, [x - 0.048, 1.78, z], [0, -PI / 2, 0], { bg: '#c62828', fg: '#fff', border: null, size: 46 }); }
  wsign('x', ZDK - IT / 2, -1, -4.3, 2.05, 0.8, 0.22, 'DINNER AT 2. NAN GETS HANGRY AT 2:01.', { bg: '#fffaf0', fg: '#c62828', border: '#c62828', size: 40 });
  wsign('x', iWZ, 1, (D_BACK[0] + D_BACK[1]) / 2, 2.2, 0.8, 0.14, 'JIMMY: MIND YOUR HEAD', { bg: '#ffd400', fg: '#111', border: '#111', size: 52 });
  { const g = new THREE.CylinderGeometry(0.13, 0.13, 0.03, 18); g.rotateZ(PI / 2); k.parts.push(part(g, 0xc62828, [kE - 0.02, 2.0, -2.6])); } k.label('clock', 0.22, 0.22, [kE - 0.04, 2.0, -2.6], [0, -PI / 2, 0], { tex: TX.clockFaceTex(false) });
  { openDoor(k, D_BACK[1], WZB - WT / 2 - 0.04, true, 1, 0.85, { col: 0xf4f4f0, knob: 0xc8ccd0, h: 2.02, panels: false }); Q.add(glassMat, 0.5, 0.8, D_BACK[1] + 0.425, 1.5, WZB - WT / 2 - 0.065, PI); k.blockers.push(soft({ x0: D_BACK[1], x1: D_BACK[1] + 0.86, z0: WZB - WT / 2 - 0.07, z1: WZB - WT / 2 - 0.01, y1: 2 })); }
  k.cyl(0.14, 0.13, 0.42, -2.75, 0.21, -2.08, 0xf4f4f4, 14); k.cyl(0.145, 0.145, 0.03, -2.75, 0.43, -2.08, 0xd8d8d8, 14); k.blockers.push(soft({ x0: -2.9, x1: -2.6, z0: -2.23, z1: -1.93, y1: 0.45 }));   // the pedal bin
  k.box(1.2, 0.06, 0.12, -3.0, CEIL - 0.04, -1.2, 0xf4f4f4); k.box(1.15, 0.04, 0.06, -3.0, CEIL - 0.09, -1.2, 0xf8fcff); k.halo(-3.0, CEIL - 0.1, -1.2, 0.8, 0xe8f0ff);
  k.light(-3.0, 2.1, -1.2, 0xf4f4ff, 2.6, 6);
  paperChain(k, [iX0 + 0.05, CEIL - 0.04, -0.3], [kE - 0.05, CEIL - 0.04, kZ0 + 0.05], { sag: 0.25 }); paperChain(k, [iX0 + 0.05, CEIL - 0.04, kZ0 + 0.05], [hL - 0.05, CEIL - 0.04, ZDK - 0.12], { sag: 0.28 });
  // tea, coffee and sugar canisters, a radio, the Christmas cake, mince pies cooling, the pudding
  for (let i = 0; i < 3; i++) { k.cyl(0.06, 0.06, 0.16, -5.1 + i * 0.15, 0.98, kZ0 + 0.18, 0xd8c8a0, 12); k.cyl(0.062, 0.062, 0.03, -5.1 + i * 0.15, 1.07, kZ0 + 0.18, 0x6a4a2a, 12); }
  k.label('TEA · COFFEE · SUGAR (ALL TEA)', 0.44, 0.06, [-4.95, 0.95, kZ0 + 0.245], [0, 0, 0], { bg: '#d8c8a0', fg: '#3a2a1a', border: null, size: 48 });
  k.box(0.26, 0.15, 0.1, -3.1, 0.995, ZDK - IT / 2 - 0.12, 0x8a1a1a); k.cyl(0.04, 0.04, 0.012, -3.1, 0.995, ZDK - IT / 2 - 0.17, 0xc8c8c8, 12); k.box(0.004, 0.25, 0.004, -3.0, 1.15, ZDK - IT / 2 - 0.12, 0xc0c0c0);   // the radio
  k.cyl(0.13, 0.13, 0.1, iX0 + 0.3, 0.97, -2.2, 0xf8f4ec, 18); k.cyl(0.131, 0.131, 0.02, iX0 + 0.3, 0.93, -2.2, 0xc62828, 18); k.parts.push(part(new THREE.ConeGeometry(0.02, 0.06, 6), 0x2e7d32, [iX0 + 0.3, 1.05, -2.2]));   // the Christmas cake
  k.box(0.36, 0.01, 0.26, -4.5, 0.925, ZDK - IT / 2 - 0.3, 0xa0a0a8); for (let i = 0; i < 9; i++) k.cyl(0.035, 0.03, 0.025, -4.62 + (i % 3) * 0.12, 0.943, ZDK - IT / 2 - 0.4 + Math.floor(i / 3) * 0.1, 0xd8a050, 10);   // mince pies
  k.parts.push(part(sph(0.08, 12, 8), 0x4a2410, [iX0 + 0.3, 0.98, -0.5], [0, 0, 0], [1, 0.8, 1])); k.parts.push(part(sph(0.05, 10, 6), 0xf8f4ec, [iX0 + 0.3, 1.03, -0.5], [0, 0, 0], [1, 0.3, 1])); k.box(0.04, 0.01, 0.015, iX0 + 0.3, 1.06, -0.5, 0x2e7d32);
  k.label('PUDDING. NAN WILL SET FIRE TO IT. STAND BACK.', 0.26, 0.06, [iX0 + 0.43, 0.95, -0.5], [0, PI / 2, 0], { bg: '#fffbe8', fg: '#b71c1c', border: null, size: 44 });
  for (const v of [[-3.0, 0.98, kZ0 + 0.3], [iX0 + 0.3, 0.98, -2.0], [iX0 + 0.3, 0.98, -0.3], [kx1 - 0.32, 0.98, -2.1], [-3.6, 0.98, ZDK - IT / 2 - 0.3]]) k.spawns.push(new THREE.Vector3(...v));

  // ======================================================== NAN'S BEDROOM (the front one)
  { const BC = 3.82, BZ = 6.6;
    bed(k, BC, BZ, -PI / 2, { w: 1.35, l: 1.95, spread: 0xf0d8e0, spreadTex: TX.candlewickTex('#f2d6e0', '#fff4f8'), eider: 0xb86a8a, head: 0xd8b8c0, padded: true });
    k.box(0.22, 0.04, 0.3, BC - 0.3, 0.6, BZ + 0.3, 0xc62828, { rot: [0, 0.4, 0] });                                         // the hot water bottle
    { const g = new THREE.BoxGeometry(0.34, 0.24, 0.12); k.parts.push(part(g, 0x2a4a8a, [BC - 0.45, 0.66, BZ - 0.35], [0, 0.3, 0])); k.label("NAN'S BINGO BAG: DABBERS ×6, MINTS, A FIVER FOR THE RAFFLE", 0.3, 0.16, [BC - 0.45 + Math.sin(0.3) * 0.062, 0.66, BZ - 0.35 + Math.cos(0.3) * 0.062], [0, 0.3, 0], { bg: '#fffaf0', fg: '#2a4a8a', border: null, size: 44 }); }
    const cabs = [bedsideCab(k, iX1 - 0.2, BZ - 0.98, -PI / 2), bedsideCab(k, iX1 - 0.2, BZ + 0.98, -PI / 2)];
    k.box(0.1, 0.14, 0.06, cabs[0].x, cabs[0].y + 0.07, cabs[0].z, 0xd8b868); k.label('clock', 0.07, 0.07, [cabs[0].x - 0.035, cabs[0].y + 0.08, cabs[0].z], [0, -PI / 2, 0], { tex: TX.clockFaceTex(false) });   // the wind-up alarm clock
    k.box(0.14, 0.04, 0.2, cabs[1].x, cabs[1].y + 0.02, cabs[1].z, 0x3a5a8a); k.cyl(0.035, 0.03, 0.09, cabs[1].x + 0.05, cabs[1].y + 0.045, cabs[1].z + 0.15, 0xe8f0f4, 8);   // a library book, a glass of water
    wardrobe(k, 1.65, ZBN + IT / 2 + 0.3, 0, { w: 1.2, h: 1.9 }); k.box(0.5, 0.36, 0.42, 1.75, 2.12, ZBN + IT / 2 + 0.29, 0x7a5a3a);            // a suitcase on top
    drawers(k, 2.95, ZBN + IT / 2 + 0.24, 0, { w: 0.85 }); k.box(0.5, 0.012, 0.3, 2.95, 0.815, ZBN + IT / 2 + 0.24, 0xf6f2ea);
    for (let i = 0; i < 3; i++) k.cyl(0.03, 0.035, 0.12 + i * 0.03, 2.75 + i * 0.12, 0.87 + i * 0.015, ZBN + IT / 2 + 0.2, [0xe8c8d8, 0xd8e8f0, 0xf4e8c8][i], 8);   // perfume, talc
    standPhoto(3.2, 0.82, ZBN + IT / 2 + 0.28, 0, 0.18, 0.14, ['karen', 'lisa', 'sophie', 'jimmy', 'tommy', 'charli'], 'xmas', 'All of them');
    const dt = dressingTable(k, 2.9, iZF - 0.23, PI, { w: 1.1 });
    for (let i = 0; i < 4; i++) k.cyl(0.025, 0.03, 0.06 + i * 0.02, 2.6 + i * 0.12, dt.top + 0.03 + i * 0.01, iZF - 0.25, [0xf0c8d8, 0xc8a0e0, 0xf4f0e6, 0xd8b868][i], 8);
    k.box(0.16, 0.03, 0.12, 3.25, dt.top + 0.015, iZF - 0.3, 0x8a1a3a);                                                            // her jewellery box
    k.spawns.push(new THREE.Vector3(3.1, dt.top + 0.06, iZF - 0.28));
    glaze('x', HZF, W_NAN[0], W_NAN[1], W_NAN[2], W_NAN[3], { nets: 1, netSide: -1, bars: 2 }); drapes('x', iZF, -1, W_NAN[0], W_NAN[1], 2.2, 0x8a5aa8);
    photo('z', iX1, -1, BZ, 1.55, 0.5, 0.36, ['joan'], 'beach', 'Nan · Southend, 1975', 0xd8b868);
    wsign('z', hR, 1, 7.95, 1.55, 0.5, 0.36, "BINGO WITH BIG SUE\nTUESDAYS & THURSDAYS\n(SHE'S CALLED BIG SUE BECAUSE OF HER BIG LAUGH)", { bg: '#fff0f8', fg: '#8a1a5a', border: '#8a1a5a', size: 44, board: 0xd8b868 });
    k.cyl(0.18, 0.12, 0.2, (hR + iX1) / 2, CEIL - 0.3, (ZBN + iZF) / 2, 0xf0d0e0, 14); k.lamp((hR + iX1) / 2, CEIL - 0.35, (ZBN + iZF) / 2, LAMPC, 0.05); k.light((hR + iX1) / 2, 2.0, (ZBN + iZF) / 2, 0xffe0c0, 2.2, 6);
    for (const [x, z] of [[hR + 0.05, ZBN + 0.12], [iX1 - 0.05, ZBN + 0.12], [iX1 - 0.05, iZF - 0.05], [hR + 0.05, iZF - 0.05]]) paperChain(k, [x, CEIL - 0.05, z], [(hR + iX1) / 2, CEIL - 0.08, (ZBN + iZF) / 2], { sag: 0.18, cols: [0xd32f2f, 0xf4f4f4, 0x2e7d32] });
    tinsel(k, [iX1 - 0.04, 2.02, ZBN + 0.2], [iX1 - 0.04, 2.02, iZF - 0.2], 0xd8dce4, { sag: 0.1 });
  }

  // ======================================================== KAREN AND LISA'S ROOM (their old room: twin beds, the posters, a line down the middle)
  { const BC = 3.82;
    bed(k, BC, 0.05, -PI / 2, { w: 0.9, spread: 0xf4e0ec, spreadTex: TX.candlewickTex('#f6dceb', '#ffffff'), head: TEAK, teddy: 0xb8865a });
    bed(k, BC, 2.0, -PI / 2, { w: 0.9, spread: 0xe0e8f8, spreadTex: TX.candlewickTex('#dfe6f6', '#ffffff'), head: TEAK, teddy: 0xe8e0d8 });
    const cab = bedsideCab(k, iX1 - 0.2, 1.025, -PI / 2, { lamp: 0xf8c8e0 });
    k.box(0.12, 0.1, 0.2, cab.x, cab.y + 0.05, cab.z - 0.04, 0x1a1a1a); k.box(0.1, 0.02, 0.06, cab.x - 0.065, cab.y + 0.08, cab.z - 0.04, 0xc0c0c0);   // a cassette player
    // the masking-tape line down the middle of the carpet (and up the wall)
    k.box(iX1 - hR - 0.02, 0.003, 0.05, (hR + iX1) / 2, 0.012, 1.025, 0xe8dca0); k.box(0.004, 0.9, 0.05, iX1 - 0.003, 0.45, 1.025, 0xe8dca0);
    k.label("KAREN'S SIDE", 0.5, 0.14, [2.0, 0.014, 0.7], [-PI / 2, 0, PI / 2], { bg: '#f4e8b0', fg: '#8a1a5a', border: null, size: 60 });
    k.label("LISA'S SIDE", 0.5, 0.14, [2.0, 0.014, 1.35], [-PI / 2, 0, PI / 2], { bg: '#f4e8b0', fg: '#1a3a8a', border: null, size: 60 });
    wsign('z', iX1, -1, 0.05, 1.55, 0.36, 0.22, 'KEEP OUT. THIS MEANS YOU, LISA.', { bg: '#fffaf0', fg: '#8a1a5a', border: '#8a1a5a', size: 44 });
    wsign('z', iX1, -1, 2.0, 1.55, 0.36, 0.22, 'NO, YOU KEEP OUT. — LISA', { bg: '#fffaf0', fg: '#1a3a8a', border: '#1a3a8a', size: 44 });
    // the posters (a bit faded, the corners curling, the sellotape gone yellow)
    const poster = (axis, f, dir, a, y, v, w = 0.42, h = 0.6, tilt = 0) => { const ry = axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2); k.label('poster', w, h, axis === 'x' ? [a, y, f + dir * 0.006] : [f + dir * 0.006, y, a], [0, ry, tilt], { tex: TX.posterTex(v) }); };
    poster('z', iX1, -1, 0.65, 1.55, 0, 0.42, 0.6, 0.03); poster('z', iX1, -1, 1.42, 1.6, 1, 0.42, 0.6, -0.04);
    poster('x', ZKB - IT / 2, -1, 2.4, 1.6, 2, 0.46, 0.64); poster('x', ZKB - IT / 2, -1, 3.0, 1.55, 3, 0.42, 0.6, 0.05); poster('x', ZKB - IT / 2, -1, 3.62, 1.62, 4, 0.46, 0.64, -0.02);
    poster('x', iZB, 1, 1.55, 1.6, 5, 0.42, 0.6, -0.03); poster('z', hR, 1, 2.1, 1.6, 0, 0.36, 0.5);
    // the wardrobe (stickers on it), the desk under the window with the record player, the Smash Hits pile, a Rubik's cube
    wardrobe(k, 1.45, ZKB - IT / 2 - 0.3, PI, { w: 0.9, h: 1.85 });
    for (let i = 0; i < 6; i++) { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.004, 10); g.rotateX(PI / 2); k.parts.push(part(g, [0xff4a8a, 0xffd400, 0x4ad8ff, 0x7aff4a, 0xff8a1a, 0xf4f4f4][i], [1.23 + (i % 3) * 0.2, 1.1 + Math.floor(i / 3) * 0.3, ZKB - IT / 2 - 0.612])); }
    { const dx0 = 1.55, dx1 = 2.75, dz0 = iZB, dz1 = iZB + 0.5, H = 0.74; R(dx0, dz0, dx1, dz1, 0.03, H - 0.015, 0xf4f0f4, { collide: true }); for (const x of [dx0 + 0.25, dx1 - 0.25]) R(x - 0.22, dz0, x + 0.22, dz1 - 0.02, H - 0.06, (H - 0.06) / 2, 0xf4eaf0);
      k.blockers.push(soft({ x0: dx0, x1: dx1, z0: dz0, z1: dz1, y1: H }));
      { const px = 1.85; k.box(0.36, 0.12, 0.3, px, H + 0.06, dz0 + 0.2, 0xc62828); k.box(0.34, 0.01, 0.28, px, H + 0.125, dz0 + 0.2, 0xe8e0d0); k.cyl(0.13, 0.13, 0.008, px, H + 0.13, dz0 + 0.2, 0x1a1a1a, 18); k.cyl(0.03, 0.03, 0.01, px, H + 0.135, dz0 + 0.2, 0xffd400, 10); k.box(0.015, 0.015, 0.18, px + 0.13, H + 0.14, dz0 + 0.18, 0xc0c0c0, { rot: [0, 0.4, 0] }); }   // the Dansette
      for (let i = 0; i < 6; i++) k.box(0.23, 0.006, 0.3, 2.35, H + 0.005 + i * 0.007, dz0 + 0.22, [0xff4a8a, 0xffd400, 0x4ad8ff, 0xff8a1a, 0x7aff4a, 0xf4f4f4][i], { rot: [0, i * 0.1, 0] });
      k.label('SMASH HITS', 0.22, 0.29, [2.35, H + 0.05, dz0 + 0.22], [-PI / 2, 0, 0.5], { bg: '#ff2a6a', fg: '#fff', border: '#ffd400', size: 70 });
      { const cx = 2.62, cy = H + 0.03, cz = dz0 + 0.38; const C = [0xffffff, 0xffd400, 0xc62828, 0xff8a1a, 0x1e5aa8, 0x2e7d32]; for (let i = 0; i < 27; i++) { const a = i % 3, b = Math.floor(i / 3) % 3, c = Math.floor(i / 9); k.box(0.018, 0.018, 0.018, cx + (a - 1) * 0.019, cy + c * 0.019, cz + (b - 1) * 0.019, C[(a + b * 2 + c) % 6]); } }
      k.spawns.push(new THREE.Vector3(2.1, H + 0.06, dz0 + 0.3)); }
    glaze('x', HZB, W_KL[0], W_KL[1], W_KL[2], W_KL[3], { nets: 1, netSide: 1, bars: 1 }); drapes('x', iZB, 1, W_KL[0], W_KL[1], 2.2, 0xe87aa8, { y0: 0.82 });
    k.box(0.35, 0.12, 0.25, 2.3, 0.06, 1.2, 0xf4f4f4, { rot: [0, 0.4, 0] }); for (const s of [-1, 1]) k.cyl(0.03, 0.03, 0.02, 2.3 + s * 0.11, 0.02, 1.1 + s * 0.05, 0xff4a8a, 8);   // roller boots
    photo('z', hR, 1, -0.1, 1.55, 0.32, 0.4, ['karen', 'lisa'], 'beach', 'Karen & Lisa · Butlins 1987', 0xf4f4f4);
    k.cyl(0.2, 0.14, 0.18, (hR + iX1) / 2, CEIL - 0.25, 1.0, 0xf8c8e0, 14); k.lamp((hR + iX1) / 2, CEIL - 0.3, 1.0, LAMPC, 0.05); k.light((hR + iX1) / 2, 2.0, 1.0, 0xffe0d0, 2.2, 6);
    fl.string([hR + 0.05, 2.25, iZB + 0.05], [iX1 - 0.05, 2.25, iZB + 0.05], 24, { sag: 0.08, colors: [0xff40ff, 0x30ff50, 0x3080ff, 0xffd030] });
    tinsel(k, [hR + 0.05, 2.28, ZKB - 0.12], [iX1 - 0.05, 2.28, ZKB - 0.12], 0xff7ab0, { sag: 0.12 });
  }

  // ======================================================== THE BATHROOM (avocado, naturally)
  { avocadoBath(k, iX1 - 0.75, iX1, ZKB + IT / 2, ZKB + IT / 2 + 1.7);
    avocadoLoo(k, 3.25, ZKB + IT / 2 + 0.3, 0); avocadoBasin(k, 2.15, ZKB + IT / 2 + 0.24, 0);
    k.box(0.5, 0.6, 0.12, 2.15, 1.55, ZKB + IT / 2 + 0.06, 0xf4f2ec); k.box(0.44, 0.52, 0.01, 2.15, 1.55, ZKB + IT / 2 + 0.125, 0xb8c8cc); k.box(0.3, 0.06, 0.08, 2.15, 1.92, ZKB + IT / 2 + 0.05, 0xf4f2ec); k.lamp(2.15, 1.92, ZKB + IT / 2 + 0.095, 0xfff4e0, 0.02, false);   // the mirror cabinet, the shaver light
    glaze('z', HX1, W_BATH[0], W_BATH[1], W_BATH[2], W_BATH[3], { mat: frostMat, bars: 0, nets: 0 });
    // the airing cupboard (louvred door, the immersion's hum), a towel rail, the laundry basket, the bath mat
    { const ax0 = hR, ax1 = hR + 0.75, az0 = ZBN - IT / 2 - 0.55; R(ax0, az0, ax1, ZBN - IT / 2, CEIL - 0.02, (CEIL - 0.02) / 2, 0xf4f2ec, { block: true }); for (let i = 0; i < 16; i++) k.box(0.62, 0.02, 0.012, (ax0 + ax1) / 2, 0.25 + i * 0.12, az0 - 0.006, 0xe8e4d8, { rot: [0.5, 0, 0] });
      k.cyl(0.02, 0.02, 0.03, ax1 - 0.08, 1.05, az0 - 0.015, BRASS, 6); k.label("AIRING CUPBOARD. THE GOOD TOWELS. DON'T.", 0.4, 0.1, [(ax0 + ax1) / 2, 1.9, az0 - 0.014], [0, PI, 0], { bg: '#fffaf0', fg: '#1a3a5a', border: null, size: 44 }); }
    k.cyl(0.012, 0.012, 0.7, 2.25, 1.0, ZBN - IT / 2 - 0.05, CHROMEC(), 6); k.box(0.62, 0.012, 0.012, 2.25, 1.1, ZBN - IT / 2 - 0.05, CHROMEC()); k.box(0.6, 0.5, 0.03, 2.25, 0.85, ZBN - IT / 2 - 0.07, 0xf0b8c8); k.box(0.58, 0.04, 0.032, 2.25, 0.7, ZBN - IT / 2 - 0.07, 0xc85a7a);
    k.cyl(0.18, 0.16, 0.5, 3.1, 0.25, ZBN - IT / 2 - 0.25, 0xe8e0c8, 14); k.cyl(0.19, 0.19, 0.03, 3.1, 0.51, ZBN - IT / 2 - 0.25, 0xd8d0b8, 14); k.blockers.push(soft({ x0: 2.92, x1: 3.28, z0: ZBN - IT / 2 - 0.43, z1: ZBN - IT / 2 - 0.07, y1: 0.52 }));
    k.box(0.5, 0.012, 0.75, iX1 - 1.05, 0.012, ZKB + IT / 2 + 0.9, 0xf0b8c8);
    for (let i = 0; i < 3; i++) { k.cyl(0.03, 0.035, 0.12, iX1 - 0.15 - i * 0.1, 0.61, ZKB + IT / 2 + 0.08, [0x2e7d32, 0xf0c8d8, 0x1e5aa8][i], 8); }   // Matey, Radox, Badedas on the bath's end
    k.parts.push(part(sph(0.045, 8, 6), 0xffd400, [iX1 - 0.5, 0.58, ZKB + IT / 2 + 1.2], [0, 0, 0], [1.2, 0.8, 1])); k.parts.push(part(sph(0.028, 8, 6), 0xffd400, [iX1 - 0.46, 0.63, ZKB + IT / 2 + 1.2]));   // the rubber duck
    k.cyl(0.09, 0.12, 0.08, (hR + iX1) / 2, CEIL - 0.05, (ZKB + ZBN) / 2, 0xf8f8f4, 14); k.lamp((hR + iX1) / 2, CEIL - 0.09, (ZKB + ZBN) / 2, 0xfff6e8, 0.05); k.light((hR + iX1) / 2, 2.0, (ZKB + ZBN) / 2, 0xfff4e8, 2.0, 5);
    tinsel(k, [hR + 0.9, 2.3, ZBN - IT / 2 - 0.04], [iX1 - 0.05, 2.3, ZBN - IT / 2 - 0.04], 0xe8c040, { sag: 0.1 });
    wsign('x', ZKB + IT / 2, 1, 3.25, 1.6, 0.4, 0.14, 'PLEASE DO NOT USE THE GUEST SOAP.', { bg: '#e8f4f8', fg: '#1a3a5a', border: null, size: 44 });
    k.spawns.push(new THREE.Vector3(2.15, 0.9, ZKB + IT / 2 + 0.25));
  }
  function CHROMEC() { return 0xd0d4d8; }

  // ======================================================== OUTSIDE OUR BUNGALOW: the roof, the chimney, the lights
  const ROOF = hipRoof(Q, k, roofMat, { x0: HX0 - 0.4, x1: HX1 + 0.4, z0: HZB - 0.4, z1: HZF + 0.4, y: EAVE, p: 0.56, ov: 0.4, axis: 'x', skip: { z0: [XH0 + 0.4, HX1 + 0.4] } });
  hipRoof(Q, k, roofMat, { x0: HX0 - 0.4, x1: XH0 + 0.4, z0: WZB - 0.4, z1: HZB - 0.4 + (XH0 - HX0 + 0.8) / 2 + 0.1, y: EAVE, p: 0.56, ov: 0.4, axis: 'z', ends: { z1: 'open' }, edges: { x0: true, x1: true, z0: true, z1: false }, skip: { x0: [WZB - 0.4, HZB - 0.4], x1: [WZB - 0.4, HZB - 0.4] } });
  // the chimney stack (the front room's gas fire flue) up through the west hip; the TV aerial on it
  { const cx = HX0 + 0.22, cz = 6.1, top = ROOF.height(cx, cz) + 1.0; k.texBox(0.6, top - 2.3, 0.9, cx, 2.3 + (top - 2.3) / 2, cz, BRICK, { tile: 0.6 }); k.box(0.7, 0.1, 1.0, cx, top, cz, 0x8a8478); k.cyl(0.1, 0.12, 0.35, cx, top + 0.22, cz, 0xb86a3a, 10);
    k.cyl(0.015, 0.015, 1.5, cx + 0.2, top + 0.75, cz + 0.3, 0x9a9a9a, 6); for (let i = 0; i < 6; i++) k.box(0.012, 0.012, 0.5 - i * 0.05, cx + 0.05 + i * 0.06, top + 1.4, cz + 0.3, 0x9a9a9a); k.box(0.42, 0.015, 0.015, cx + 0.2, top + 1.4, cz + 0.3, 0x9a9a9a); }
  // the soil pipe and the downpipes, the gas meter box, the outside tap
  for (const [x, z] of [[HX0 - 0.16, WZB + 0.1], [HX1 + 0.16, HZB + 0.1], [HX0 - 0.16, HZF - 0.1], [HX1 + 0.16, HZF - 0.1]]) k.cyl(0.04, 0.04, EAVE - 0.1, x, (EAVE - 0.1) / 2, z, 0x1e1e1e, 8);
  k.box(0.04, 0.5, 0.4, HX0 - 0.145, 0.75, 7.5, 0xe8e4d8); k.label('GAS', 0.2, 0.08, [HX0 - 0.167, 0.9, 7.5], [0, -PI / 2, 0], { bg: '#e8e4d8', fg: '#c62828', border: null, size: 60 });
  // our Christmas lights: icicles along the front eaves, a string round the porch, lights in the window of Nan's room
  icicles(HX0 - 0.4, HX1 + 0.4, HZF + 0.48, 0xf4f8ff, 52, EAVE - 0.17);
  fl.string([W_NAN[0], W_NAN[3] + 0.1, HZF + 0.16], [W_NAN[1], W_NAN[3] + 0.1, HZF + 0.16], 16, { sag: 0.05 });
  fl.string([HX0 - 0.48, EAVE - 0.2, WZB - 0.48], [XH0 + 0.48, EAVE - 0.2, WZB - 0.48], 30, { sag: 0.08 });               // along the back, over the kitchen door

  // ======================================================== THE BACK GARDEN
  const fence = (x0, z0, x1, z1, h = 1.8) => {
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = along ? x1 - x0 : z1 - z0;
    k.texBox(along ? len : 0.04, h, along ? 0.04 : len, (x0 + x1) / 2, h / 2 + 0.15, (z0 + z1) / 2, FENCE, { tile: 0.9, collide: true, block: true });
    along ? k.box(len, 0.15, 0.05, (x0 + x1) / 2, 0.075, z0, 0x9a968e) : k.box(0.05, 0.15, len, x0, 0.075, (z0 + z1) / 2, 0x9a968e);
    along ? k.box(len, 0.04, 0.1, (x0 + x1) / 2, h + 0.17, z0, 0x5a3a20) : k.box(0.1, 0.04, len, x0, h + 0.17, (z0 + z1) / 2, 0x5a3a20);
    for (let t = 0; t <= len + 0.01; t += 1.83) along ? k.box(0.1, h + 0.25, 0.1, x0 + t, (h + 0.25) / 2, z0, 0x9a968e) : k.box(0.1, h + 0.25, 0.1, x0, (h + 0.25) / 2, z0 + t, 0x9a968e);
  };
  const GX0 = -7.2, GX1 = 8.2;
  fence(GX0, -20.5, GX1, -20.5); fence(GX0, -20.5, GX0, 8.4); fence(GX1, -20.5, GX1, -1.4); fence(GX1, -1.4, GX1, 8.4, 1.2);
  k.blockers.push({ x0: B.x0, x1: GX0, z0: B.z0, z1: 8.4, y1: 2 }, { x0: GX1, x1: B.x1, z0: B.z0, z1: 8.4, y1: 2 });    // (the neighbours' gardens: not ours)
  // the side gate (open, against the fence) across the passage; the drive's gates (shut)
  k.box(0.05, 1.8, 1.45, GX0 + 0.06, 1.05, -0.2, 0x7a4e2a); for (const y of [0.4, 1.6]) k.box(0.03, 0.1, 1.4, GX0 + 0.1, y, -0.2, 0x5a3a20);
  k.box(0.1, 2.0, 0.1, HX0 - 0.18, 1.0, -0.95, 0x9a968e);
  { const z = -1.4; for (const [a, b] of [[HX1 + 0.13, (HX1 + GX1) / 2], [(HX1 + GX1) / 2, GX1]]) { k.box(b - a - 0.02, 1.8, 0.05, (a + b) / 2, 1.05, z, 0x7a4e2a, { block: true }); for (const y of [0.4, 1.0, 1.6]) for (const sd of [-1, 1]) k.box(b - a - 0.06, 0.1, 0.03, (a + b) / 2, y, z + sd * 0.04, 0x5a3a20); k.box(0.08, 1.7, 0.03, (a + b) / 2, 1.0, z - 0.04, 0x5a3a20, { rot: [0, 0, 0.55] }); }
    k.box(0.1, 2.0, 0.1, GX1 - 0.05, 1.0, z, 0x9a968e); k.label('PLEASE SHUT THE GATE (THE FOXES)', 0.42, 0.12, [(HX1 + GX1) / 2, 1.3, z + 0.06], [0, 0, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 46 }); }
  // the side passage: Michael's old Royal Mail bike, a water butt, the hose reel
  { const bx = GX0 + 0.2, P2 = (a, b) => stick(k, new THREE.Vector3(bx, a[0], a[1]), new THREE.Vector3(bx, b[0], b[1]), 0.015, 0.015, 0xc62828, 6);
    for (const z of [3.2, 4.2]) { const g = new THREE.TorusGeometry(0.3, 0.025, 6, 16); g.rotateY(PI / 2); k.parts.push(part(g, 0x1a1a1a, [bx, 0.3, z])); }
    P2([0.3, 3.2], [0.75, 3.6]); P2([0.75, 3.6], [0.3, 4.2]); P2([0.75, 3.6], [0.85, 4.05]); P2([0.3, 4.2], [0.8, 4.1]); P2([0.8, 4.1], [0.95, 4.05]); P2([0.75, 3.6], [0.85, 3.5]);
    k.box(0.3, 0.25, 0.35, bx, 0.75, 3.05, 0xc62828); k.label("MICHAEL'S OLD POST BIKE. HE STILL OILS IT.", 0.4, 0.1, [bx + 0.18, 1.05, 3.7], [0, PI / 2, 0], { bg: '#fff8e7', fg: '#c62828', border: null, size: 48 });
    k.blockers.push(soft({ x0: GX0, x1: GX0 + 0.4, z0: 2.85, z1: 4.55, y1: 1.0 })); }
  k.cyl(0.28, 0.25, 0.9, HX0 - 0.45, 0.45, WZB - 0.4, 0x1e5a2a, 14, { block: true }); k.cyl(0.29, 0.29, 0.03, HX0 - 0.45, 0.91, WZB - 0.4, 0x1a4a22, 14);
  { const g = new THREE.CylinderGeometry(0.18, 0.18, 0.1, 14); g.rotateZ(PI / 2); k.parts.push(part(g, 0x2e7d32, [HX0 - 0.19, 0.8, -2.0])); }
  // the patio: a bench, pots, a bird feeder; the light-up reindeer; gnomes all round
  { const bx = 2.6, bz = -1.35;
    for (const sx of [-0.7, 0.7]) { k.box(0.06, 0.45, 0.45, bx + sx, 0.225, bz, 0x2a2a2a); k.box(0.06, 0.4, 0.06, bx + sx, 0.65, bz + 0.2, 0x2a2a2a); }
    for (let i = 0; i < 4; i++) k.box(1.5, 0.03, 0.08, bx, 0.45, bz - 0.15 + i * 0.1, 0x8a6a4a); for (let i = 0; i < 3; i++) k.box(1.5, 0.08, 0.03, bx, 0.6 + i * 0.12, bz + 0.22, 0x8a6a4a);
    k.box(1.5, 0.01, 0.4, bx, 0.47, bz, 0xe8eef4);
    k.blockers.push({ x0: bx - 0.78, x1: bx + 0.78, z0: bz - 0.25, z1: bz + 0.27, y1: 0.85 }); k.seats.push({ x: bx - 0.4, z: bz - 0.05, yaw: PI, h: 0.47 }, { x: bx + 0.4, z: bz - 0.05, yaw: PI, h: 0.47 });
    for (const [x, z, s] of [[-5.3, -3.45, 0.9], [-2.9, -3.45, 0.7], [4.4, -1.1, 0.8], [1.0, -1.1, 0.8], [-6.7, 6.6, 0.8]]) { k.cyl(0.2 * s, 0.15 * s, 0.35 * s, x, 0.175 * s, z, 0xa0583a, 12); k.blockers.push(soft({ x0: x - 0.2 * s, x1: x + 0.2 * s, z0: z - 0.2 * s, z1: z + 0.2 * s, y1: 0.35 * s })); leafyBall(k, x, 0.45 * s, z, 0.25 * s, { n: 22, r: 0.08 }); }
    k.cyl(0.02, 0.02, 1.6, -6.3, 0.8, -5.2, 0x2a2a2a, 6); k.cyl(0.05, 0.05, 0.25, -6.3, 1.3, -5.05, 0xb0b8c0, 8); k.cyl(0.07, 0.07, 0.015, -6.3, 1.65, -5.05, 0x2a2a2a, 10);
    reindeer(k, fl, -3.6, -4.4, 0.5, 1.0); reindeer(k, fl, 3.6, -3.2, -0.7, 0.7);
    k.label('RUDOLPH (BOUGHT 1998, ONE LEG FIXED WITH GAFFER TAPE)', 0.4, 0.12, [-3.6, 0.32, -3.85], [0, 0.4, 0], { bg: '#fffaf0', fg: '#b71c1c', border: null, size: 46 });
    k.box(1.0, 0.12, 0.42, (D_BACK[0] + D_BACK[1]) / 2, 0.06, WZB - WT / 2 - 0.21, 0xb8b0a4, { collide: true });           // the back step
  }
  // the lawn: wide open (you get flung about on it); the borders, the shed, the greenhouse, the line, the bird bath
  const LAWN = { x0: -5.0, x1: 4.6, z0: -16.8, z1: -6.4 };
  for (let z = -17.2; z < -6.2; z += 0.75 + rnd() * 0.4) { leafyBall(k, -6.85, 0.3, z, 0.25 + rnd() * 0.12, { n: 24, r: 0.09 }); if (rnd() < 0.7) leafyBall(k, 7.85, 0.28, z + 0.3, 0.22 + rnd() * 0.1, { n: 20, r: 0.08 }); }
  for (let i = 0; i < 10; i++) { const sd = i % 2 ? -6.3 : 7.3, z = -7.2 - i * 1.0; gnome(k, sd, z, sd < 0 ? PI / 2 : -PI / 2, [0xc62828, 0x2e7d32, 0x1e5aa8][i % 3], [0x1e5aa8, 0xc62828, 0xd4a020][i % 3], 1.7 + (i % 3) * 0.2); }
  k.label('GNOME ALONE', 0.22, 0.08, [7.3, 0.62, -12.4], [0, -PI / 2, 0], { bg: '#fffaf0', fg: '#2e7d32', border: '#c62828', size: 48 }); k.box(0.02, 0.5, 0.02, 7.3, 0.3, -12.4, 0x6a4a2a);
  k.label("SANTA: PRESENTS ROUND THE BACK PLEASE. THE CHIMNEY'S GAS.", 0.36, 0.2, [-6.3, 0.6, -15.4], [0, PI / 2, 0], { bg: '#c62828', fg: '#fff', border: '#ffd84a', size: 46 }); k.box(0.02, 0.5, 0.02, -6.3, 0.25, -15.4, 0x6a4a2a);
  // the shed
  { const x0 = 5.2, x1 = 7.9, z0 = -20.35, z1 = -18.3, H = 1.95;
    k.texBox(x1 - x0, H, z1 - z0, (x0 + x1) / 2, H / 2, (z0 + z1) / 2, woodTex('#6a4a2a'), { tile: 0.8, collide: true, block: true });
    const ang = 0.45, half = (z1 - z0) / 2 + 0.12, sl = half / Math.cos(ang); for (const sd of [-1, 1]) k.box(x1 - x0 + 0.2, 0.04, sl, (x0 + x1) / 2, H + Math.tan(ang) * half / 2, (z0 + z1) / 2 + sd * half / 2, 0x3a3a3e, { rot: [sd * ang, 0, 0] });
    for (const sd of [-1, 1]) k.box(x1 - x0 + 0.22, 0.008, sl, (x0 + x1) / 2, H + Math.tan(ang) * half / 2 + 0.024, (z0 + z1) / 2 + sd * half / 2, 0xdce4ec, { rot: [sd * ang, 0, 0] });
    k.box(0.8, 1.75, 0.04, 5.8, 0.88, z1 + 0.02, 0x5a3a20); k.box(0.04, 0.12, 0.06, 6.1, 0.95, z1 + 0.05, 0x2a2a2a); appliedWin('x', z1, 1, 7.1, 1.3, 0.8, 0.5, darkGlass, { nets: false, bars: 1, frame: 0x5a3a20 });
    k.label("SHED. CONTENTS: FORTY YEARS OF 'THAT MIGHT COME IN HANDY'", 0.6, 0.22, [5.8, 1.45, z1 + 0.045], [0, 0, 0], { bg: '#e8dcc0', fg: '#3a2a1a', border: '#3a2a1a', size: 48 }); }
  // the greenhouse: aluminium and glass, one pane smashed (1989)
  { const x0 = -6.9, x1 = -5.0, z0 = -20.3, z1 = -18.85, H = 1.9, AL = 0xb8bcc0;
    R(x0, z0, x1, z1, 0.25, 0.125, 0x9a5a3a, { block: true });
    for (const [a, b] of [[x0, z1], [x1, z1], [x0, z0], [x1, z0]]) k.box(0.04, H, 0.04, a, H / 2, b, AL);
    for (const x of [x0 + 0.475, x0 + 0.95, x0 + 1.425]) k.box(0.025, H, 0.025, x, H / 2, z1, AL);
    Q.add(glassMat, x1 - x0, H - 0.3, (x0 + x1) / 2, 0.25 + (H - 0.3) / 2, z1); Q.add(glassMat, z1 - z0, H - 0.3, x1, 0.25 + (H - 0.3) / 2, (z0 + z1) / 2, PI / 2);
    for (const sd of [-1, 1]) { Q.add(glassMat, x1 - x0, 0.9, (x0 + x1) / 2, H + 0.25, (z0 + z1) / 2 + sd * 0.35, 0, sd > 0 ? -PI / 2 + 0.7 : -PI / 2 - 0.7); k.box(x1 - x0, 0.03, 0.03, (x0 + x1) / 2, H + 0.52, (z0 + z1) / 2, AL); }
    k.box(0.45, 0.6, 0.006, x0 + 0.95 + 0.24, 1.2, z1 + 0.01, 0x3a3a3a);
    for (let i = 0; i < 4; i++) k.box(0.02, 0.3, 0.004, x0 + 1.15 + i * 0.05, 1.2, z1 + 0.014, 0xc8c8b8, { rot: [0, 0, 0.4 - i * 0.3] });
    k.label('WHO BROKE THE GREENHOUSE? (1989) CASE STILL OPEN', 0.5, 0.16, [x0 + 0.5, 1.6, z1 + 0.015], [0, 0, 0], { bg: '#fff8e7', fg: '#b71c1c', border: '#b71c1c', size: 48 });
    for (let i = 0; i < 5; i++) k.cyl(0.07, 0.05, 0.12, x0 + 0.3 + i * 0.3, 0.31, z0 + 0.3, 0xa0583a, 10); }
  // the rotary washing line (frozen washing on it: Michael's Christmas jumper, some very large pants)
  { const wx = -2.2, wz = -19.0; k.cyl(0.025, 0.03, 1.85, wx, 0.92, wz, 0xc8c8cc, 8, { block: true });
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.3; stick(k, new THREE.Vector3(wx, 1.6, wz), new THREE.Vector3(wx + Math.cos(a) * 1.0, 1.8, wz + Math.sin(a) * 1.0), 0.012, 0.01, 0xc8c8cc, 4); }
    for (const r of [0.45, 0.75, 0.98]) for (let i = 0; i < 4; i++) { const a0 = i * PI / 2 + 0.3, a1 = a0 + PI / 2; stick(k, new THREE.Vector3(wx + Math.cos(a0) * r, 1.62 + r * 0.18, wz + Math.sin(a0) * r), new THREE.Vector3(wx + Math.cos(a1) * r, 1.62 + r * 0.18, wz + Math.sin(a1) * r), 0.003, 0.003, 0xe8e8e8, 3); }
    const W = [[0.75, 0.6, 0xc62828, 0.55, 0.6], [0.75, 2.2, 0xf4f4f4, 0.4, 0.3], [0.98, 3.8, 0x1e5aa8, 0.3, 0.7], [0.45, 5.0, 0x2e7d32, 0.25, 0.25]];
    for (const [r, a, col, w, h] of W) { const x = wx + Math.cos(a) * r, z = wz + Math.sin(a) * r; k.box(w, h, 0.02, x, 1.74 + r * 0.18 - h / 2, z, col, { rot: [0, -a + PI / 2, 0] }); }
    k.label("MICHAEL'S XMAS JUMPER (FROZEN STIFF)", 0.4, 0.1, [wx + Math.cos(0.6) * 0.75, 1.62, wz + Math.sin(0.6) * 0.75 + 0.02], [0, -0.6 + PI / 2, 0], { bg: '#fffaf0', fg: '#c62828', border: null, size: 44 }); }
  { const bx = 1.8, bz = -18.2; k.cyl(0.12, 0.16, 0.06, bx, 0.03, bz, 0x9a968e, 12, { block: true }); k.cyl(0.06, 0.08, 0.6, bx, 0.36, bz, 0x9a968e, 10); k.cyl(0.26, 0.12, 0.1, bx, 0.7, bz, 0x9a968e, 18); k.cyl(0.22, 0.22, 0.01, bx, 0.75, bz, 0xdce8f0, 18);
    k.parts.push(part(sph(0.04, 8, 6), 0x6a4a2a, [bx + 0.12, 0.8, bz])); k.parts.push(part(sph(0.025, 8, 6), 0xd84a1a, [bx + 0.14, 0.79, bz + 0.03])); }
  leafyBall(k, 7.5, 0.9, -17.6, 0.5, { n: 60, r: 0.1 }); for (let i = 0; i < 10; i++) k.parts.push(part(sph(0.025, 6, 4), 0xd01020, [7.5 + Math.cos(i * 2.3) * 0.45, 0.9 + Math.sin(i * 1.7) * 0.4, -17.6 + Math.sin(i * 2.3) * 0.45]));
  for (const [x, z, s] of [[-10, -26, 1.3], [8, -27, 1.1], [-15, -13, 1.2], [15, -15, 1.4], [20, 3, 1.2], [-22, 2, 1.3]]) { k.cyl(0.2 * s, 0.28 * s, 3 * s, x, 1.5 * s, z, 0x4a3a2a, 8); for (const [dy, r] of [[3.4, 1.3], [4.4, 1.0]]) leafyBall(k, x, dy * s, z, r * s, { n: 30, r: 0.35 }); }
  // the neighbours' gardens over the fences (a trampoline, a shed, a snowman they built this morning)
  { const tx = -10.0, tz = -11; k.cyl(1.4, 1.4, 0.05, tx, 0.75, tz, 0x111111, 24); for (let q = 0; q < 6; q++) k.box(0.04, 0.75, 0.04, tx + Math.cos(q) * 1.4, 0.37, tz + Math.sin(q) * 1.4, 0x888888);
    k.box(2.0, 2.0, 1.6, -11.0, 1.0, -18.5, 0x5a6a4a); for (const [x, z] of [[10.5, -12]]) { k.parts.push(part(sph(0.45, 12, 8), 0xf4f8fc, [x, 0.4, z])); k.parts.push(part(sph(0.3, 12, 8), 0xf4f8fc, [x, 1.05, z])); k.parts.push(part(sph(0.2, 10, 6), 0xf4f8fc, [x, 1.5, z])); } }
  for (const x of [-19.0, 20.0]) fence(x, -20.5, x, -1.0);
  fence(-19.0, -20.5, -7.25, -20.5); fence(8.25, -20.5, 20.0, -20.5);

  // ======================================================== THE FRONT GARDEN, THE STREET
  const lowWall = (x0, z0, x1, z1) => { const along = Math.abs(x1 - x0) > Math.abs(z1 - z0); k.texBox(along ? x1 - x0 : 0.22, 0.6, along ? 0.22 : z1 - z0, (x0 + x1) / 2, 0.3, (z0 + z1) / 2, BRICK, { tile: 0.6, collide: true, block: true }); along ? k.box(x1 - x0 + 0.04, 0.06, 0.28, (x0 + x1) / 2, 0.63, (z0 + z1) / 2, 0xb8b0a4) : k.box(0.28, 0.06, z1 - z0 + 0.04, (x0 + x1) / 2, 0.63, (z0 + z1) / 2, 0xb8b0a4); };
  lowWall(GX0, 12, -0.7, 12); lowWall(0.5, 12, 4.9, 12); lowWall(GX0, 8.6, GX0, 12); lowWall(GX1, 8.6, GX1, 12);
  for (const x of [-0.85, 0.65, 5.05]) { k.texBox(0.3, 0.8, 0.3, x, 0.4, 12, BRICK, { tile: 0.6, block: true }); k.box(0.36, 0.06, 0.36, x, 0.83, 12, 0xb8b0a4); }
  k.box(0.05, 0.85, 1.0, 0.47, 0.5, 11.45, 0x1a1a1a); for (let z = 11.0; z < 11.95; z += 0.09) k.box(0.02, 0.75, 0.02, 0.47, 0.48, z, 0x1a1a1a); k.blockers.push(soft({ x0: 0.44, x1: 0.5, z0: 10.95, z1: 11.95, y1: 0.9 }));   // our gate, open (wrought iron)
  k.blockers.push({ x0: GX1 + 0.1, x1: B.x1, z0: 8.4, z1: 11.9, y1: 0.6 }, { x0: B.x0, x1: GX0 - 0.1, z0: 8.4, z1: 11.9, y1: 0.6 });          // (their front gardens)
  wheelieBin(k, { x: 5.6, z: 9.15, ry: PI / 2, col: 0x1a1a1a }); wheelieBin(k, { x: 5.6, z: 9.95, ry: PI / 2, col: 0x2e6a2a }); wheelieBin(k, { x: 5.6, z: 10.75, ry: PI / 2, col: 0x2a4a8a });
  k.label('BINS: NOT TILL THE 27TH. GOOD LUCK.', 0.5, 0.12, [5.2, 0.75, 9.95], [0, -PI / 2, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 48 });
  k.label("SANTA: PLEASE STOP HERE (NAN HAS BEEN GOOD. MOSTLY.)", 0.5, 0.32, [-2.6, 0.7, 11.0], [0, 0.2, 0], { bg: '#c62828', fg: '#fff', border: '#ffd84a', size: 52 }); k.box(0.04, 0.6, 0.04, -2.6, 0.3, 10.98, 0x6a4a2a);
  k.cyl(0.05, 0.08, 0.4, -6.2, 0.2, 10.2, 0x4a3a2a, 6); k.parts.push(part(new THREE.ConeGeometry(0.45, 1.5, 10), 0x2a4a2a, [-6.2, 1.1, 10.2])); for (let i = 0; i < 16; i++) fl.add(-6.2 + Math.cos(i * 1.3) * (0.08 + i * 0.023), 1.75 - i * 0.08, 10.2 + Math.sin(i * 1.3) * (0.08 + i * 0.023), BULBS[i % 5], 0.012, true);
  k.blockers.push({ x0: -6.6, x1: -5.8, z0: 9.8, z1: 10.6, y1: 1.8 });
  reindeer(k, fl, -4.6, 10.6, 0.3, 0.8); reindeer(k, fl, 2.4, 10.8, -0.4, 0.6);
  for (const [x, z] of [[-1.4, 10.0], [1.6, 10.2], [-5.2, 9.2]]) leafyBall(k, x, 0.35, z, 0.35, { n: 26, r: 0.1 });
  gnome(k, 1.2, 10.9, 0.3, 0xc62828, 0x2e7d32, 1.6); k.label("GNOME SWEET GNOME", 0.22, 0.08, [1.2, 0.48, 11.12], [0, 0.3, 0], { bg: '#fffaf0', fg: '#2e7d32', border: null, size: 46 });
  // Paul's car on the drive
  car(k, 6.6, 3.6, 0, 0xb8bcc4, { kind: 'saloon' });
  k.label("PAUL'S CAR. ASK HIM ABOUT THE MPG. (DON'T.)", 0.6, 0.16, [5.65, 1.05, 3.6], [0, -PI / 2, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 48 });
  // the kerbs (a drop kerb at the drive), the white lines, the drain
  k.box(80, 0.13, 0.15, 0, 0.065, 14.28, 0xa8a49c); k.box(80, 0.13, 0.15, 0, 0.065, 20.12, 0xa8a49c);
  for (let x = -38; x < 38; x += 4) k.box(2.0, 0.006, 0.12, x, 0.008, 17.2, 0xe8e8e0);
  k.box(0.5, 0.01, 0.3, -3.2, 0.006, 14.55, 0x222222);
  { const sign = TX.streetSignTex('TEWKES ROAD', 'CANVEY ISLAND · NO HAWKERS · NO CIRCULARS · NO REINDEER'); for (const [x, z, ry] of [[-8.0, 12.16, 0], [5.0, 20.36, PI]]) { for (const dx of [-0.55, 0.55]) k.box(0.06, 1.0, 0.06, x + dx * Math.cos(ry), 0.5, z, 0x2a2a2a); k.box(1.25, 0.32, 0.04, x, 1.0, z, 0x2a2a2a); k.label('TEWKES ROAD', 1.2, 0.28, [x, 1.0, z + (ry ? -0.025 : 0.025)], [0, ry, 0], { tex: sign }); } }
  k.label('SEA WALL → (MIND THE WIND)', 0.6, 0.14, [-8.0, 1.32, 12.19], [0, 0, 0], { bg: '#1a3a6a', fg: '#fff', border: '#fff', size: 48 });
  lampPost(k, -7.6, 13.9, 0); lampPost(k, 9.0, 13.9, 0); lampPost(k, 1.5, 20.55, PI);
  car(k, -4.2, 15.3, PI / 2, 0xa01a1a); car(k, 2.4, 15.3, PI / 2, 0x1e3a6a); car(k, -6.0, 19.05, -PI / 2, 0xf4f4f0); car(k, 8.0, 19.05, -PI / 2, 0x2a2a2a, { kind: 'saloon' });
  k.label("LISA & MICHAEL'S. PARKED BY MICHAEL. (TWO WHEELS ON THE KERB.)", 0.6, 0.18, [-4.2, 1.05, 15.3 - 0.8], [0, PI, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 48 });
  k.label("TOMMY'S HIRE CAR FROM LONDON. 'IT'S AN INVESTMENT.'", 0.6, 0.16, [2.4, 1.05, 15.3 - 0.8], [0, PI, 0], { bg: '#fffaf0', fg: '#222', border: null, size: 48 });
  for (const [x, txt] of [[-11.7, "ROAD CLOSED. NAN'S HAVING CHRISTMAS."], [11.7, 'ROAD CLOSED. GO ROUND. (THERE IS NO ROUND.)']]) {
    for (let z = 12.4; z < 22.2; z += 2.0) { k.box(0.1, 1.0, 1.9, x, 0.7, z + 0.95, 0xf4f4f4, { block: true }); for (let i = 0; i < 4; i++) k.box(0.11, 0.24, 0.22, x, 0.7, z + 0.2 + i * 0.47, 0xd01818); k.box(0.4, 0.06, 0.1, x, 0.03, z + 0.15, 0x2a2a2a); k.box(0.4, 0.06, 0.1, x, 0.03, z + 1.75, 0x2a2a2a);
      fl.add(x, 1.25, z + 0.95, 0xffa000, 0.03, true); }
    k.label(txt, 1.6, 0.45, [x + (x < 0 ? 0.06 : -0.06), 1.5, 17.2], [0, x < 0 ? PI / 2 : -PI / 2, 0], { bg: '#d01818', fg: '#fff', border: '#fff', size: 44 }); for (const dz of [-0.6, 0.6]) k.box(0.06, 1.5, 0.06, x, 0.75, 17.2 + dz, 0x2a2a2a); }
  k.blockers.push({ x0: -12.4, x1: 12.4, z0: 22.4, z1: 23, y1: 1 });

  // ======================================================== THE NEIGHBOURS (bungalows and chalet bungalows)
  const NB = { k, Q, fl, BRICK, brickMat, roofMats, winMats, laceMat, frostMat, wreathMat, darkGlass, glassMat, appliedWin, icicles };
  const L1 = [[0xff3030, 0x30ff50, 0x3080ff, 0xffd030], [0xfff6e0]], L2 = [[0x80c8ff], [0xffffff]], L3 = [[0xff3030, 0x30ff50], [0xffd030], [0xff3030, 0xffffff]], L4 = [[0xffd030], [0xfff6e0]];
  bungalow(NB, { x0: -18.0, x1: -8.8, zf: HZF, dir: 1, D: 9.4, v: 1, kind: 'hip', door: 'right', lights: L1, num: 21, drive: [-8.4, -7.3], painted: false });
  bungalow(NB, { x0: 9.6, x1: 19.0, zf: 8.2, dir: 1, D: 9.0, v: 2, kind: 'chalet', door: 'left', lights: L2, num: 25 });
  bungalow(NB, { x0: -31.5, x1: -21.0, zf: 8.3, dir: 1, D: 9.0, v: 3, kind: 'chalet', door: 'left', lights: L4, num: 19, painted: 0xf4f0e6 });
  bungalow(NB, { x0: 21.4, x1: 31.0, zf: HZF, dir: 1, D: 9.0, v: 4, kind: 'hip', door: 'right', lights: L3, num: 27 });
  // across the road (their fronts face us), one of them with the FULL works
  const ACROSS = [[-34, -25, 'hip', 0], [-22, -13, 'chalet', 1], [-10, -1, 'hip', 2], [2, 11, 'hip', 3], [14, 23, 'chalet', 4], [26, 35, 'hip', 5]];
  for (const [x0, x1, kind, i] of ACROSS) { const b = bungalow(NB, { x0, x1, zf: 26.2, dir: -1, D: 9.0, v: i + 5, kind, door: i % 2 ? 'left' : 'right', lights: i === 3 ? [[0xffffff], [0xffffff], [0xff3030, 0x30ff50, 0x3080ff, 0xffd030]] : [L1, L2, L3, L4, L1, L2][i], num: 22 + i * 2, painted: i === 4 ? 0xf0e8d8 : false, drive: i % 2 ? [x1 - 3.2, x1 - 0.4] : [x0 + 0.4, x0 + 3.2] });
    if (i === 3) ottHouse(x0, x1, 26.2, -1, b.roof); }
  // behind us, over the back fence: the backs of the next road's bungalows (low roofs over the fence)
  for (const [x0, x1, kind, i] of [[-20.5, -11.0, 'hip', 0], [-9.0, 0.5, 'chalet', 1], [2.5, 12.0, 'hip', 2], [14.0, 23.5, 'hip', 3]]) bungalow(NB, { x0, x1, zf: -33.6, dir: -1, D: 9.0, v: i + 2, kind, door: 'left', lights: null, wall: false, chimney: i !== 1 });
  for (const [x, z] of [[-11.5, 10.5], [20.5, 10.5], [-24, 10.2], [-14, 27.5], [10, 27.8]]) leafyBall(k, x, 0.6, z, 0.6, { n: 40, r: 0.14 });

  // THE ONE ACROSS THE ROAD: every surface lit (the roof included), inflatables, a sleigh, a star the size of a car
  function ottHouse(x0, x1, zf, dir, roof) {
    const F = (o) => zf + dir * o, ry = dir > 0 ? 0 : PI, cx = (x0 + x1) / 2;
    for (let r = 0; r < 6; r++) { const run = 0.3 + r * 0.55, z = F(0.35 - run), y = roof.height(cx, z); if (y > roof.top - 0.1) break; fl.string([x0 - 0.2 + run, y + 0.03, z], [x1 + 0.2 - run, y + 0.03, z], 40, { sag: 0.02, colors: [BULBS[r % 5], BULBS[(r + 2) % 5], 0xffffff], halo: true, off: r, size: 0.026 }); }
    for (let i = 0; i < 2; i++) for (let t = 0; t < 1; t += 0.08) { const xx = x0 + 0.05 + i * (x1 - x0 - 0.1); fl.add(xx, 0.2 + t * 2.3, F(0.06), t * 25 % 2 < 1 ? 0xff3030 : 0x30ff50, 0.03, true); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; fl.string([cx, roof.top + 1.1, F(-1.2)], [cx + Math.sin(a) * 0.9, roof.top + 1.1 + Math.cos(a) * 0.9, F(-1.2)], 6, { sag: 0, colors: [0xffd030], halo: true, size: 0.035 }); }
    k.lamp(cx, roof.top + 1.1, F(-1.2), LAMPC, 0.12); k.halo(cx, roof.top + 1.1, F(-1.2), 3.2, 0xffe080); k.box(0.06, 1.2, 0.06, cx, roof.top + 0.4, F(-1.25), 0x2a2a2a);
    for (let i = 0; i < 6; i++) { const cxx = x0 + 0.5 + i * (x1 - x0 - 1.0) / 5, czz = F(2.4 + (i % 2) * 0.15); stick(k, new THREE.Vector3(cxx, 0, czz), new THREE.Vector3(cxx, 0.7, czz), 0.025, 0.025, 0xf4f4f4, 6); stick(k, new THREE.Vector3(cxx, 0.7, czz), new THREE.Vector3(cxx + 0.15, 0.8, czz), 0.025, 0.025, 0xd01818, 6);
      for (let j = 0; j < 6; j++) fl.add(cxx, 0.1 + j * 0.13, czz + dir * 0.03, j % 2 ? 0xff2020 : 0xffffff, 0.022, j % 2 === 0); }
    reindeer(k, fl, cx - 0.4, F(3.0), dir > 0 ? PI / 2 : -PI / 2, 0.9); reindeer(k, fl, cx + 0.6, F(3.0), dir > 0 ? PI / 2 : -PI / 2, 0.9);
    const gz = F(1.9);
    k.parts.push(part(sph(0.7, 14, 10), 0xf8fbff, [cx - 2.6, 0.7, gz])); k.parts.push(part(sph(0.5, 14, 10), 0xf8fbff, [cx - 2.6, 1.75, gz])); k.parts.push(part(sph(0.35, 12, 8), 0xf8fbff, [cx - 2.6, 2.5, gz])); k.cyl(0.32, 0.32, 0.08, cx - 2.6, 2.78, gz, 0x111111, 14); k.cyl(0.2, 0.2, 0.4, cx - 2.6, 3.0, gz, 0x111111, 14);
    k.parts.push(part(sph(0.75, 14, 10), 0xd01818, [cx + 2.5, 0.75, gz])); k.parts.push(part(sph(0.45, 14, 10), 0xf0c8a0, [cx + 2.5, 1.85, gz])); k.parts.push(part(new THREE.ConeGeometry(0.42, 0.7, 12), 0xd01818, [cx + 2.5, 2.5, gz])); k.parts.push(part(sph(0.4, 12, 8), 0xf8f8f8, [cx + 2.5, 1.6, gz + dir * 0.3]));
    k.box(1.8, 0.5, 0.8, cx + 0.6, 0.45, gz + dir * 0.4, 0xc01818); k.box(1.9, 0.08, 0.1, cx + 0.6, 0.08, gz, 0xd4af37); k.box(1.9, 0.08, 0.1, cx + 0.6, 0.08, gz + dir * 0.8, 0xd4af37);
    k.box(3.7, 0.6, 0.04, cx, 2.0, F(0.73), 0x2a2a2a); k.label('MERRY CHRISTMAS TEWKES ROAD!!!', 3.6, 0.5, [cx, 2.0, F(0.755)], [0, ry, 0], { bg: '#c01818', fg: '#ffe060', border: '#ffe060', size: 70, glow: true });
    for (const dx of [-1.8, 1.8]) k.box(0.06, 2.3, 0.06, cx + dx, 1.15, F(0.73), 0x2a2a2a);
    k.label("SANTA STOP HERE. (NOT AT NAN'S. SHE'S ON THE NICE LIST.)", 1.4, 0.36, [cx, 2.95, F(1.0)], [0, ry, 0], { bg: '#0a1a3a', fg: '#ffd84a', border: '#ffd84a', size: 44, glow: true }); k.box(0.05, 1.0, 0.05, cx, 2.4, F(0.98), 0x2a2a2a);
    k.label('NUMBER 28. THEIR ELECTRICITY BILL HAS ITS OWN POSTCODE.', 1.1, 0.24, [cx + 2.5, 0.75, F(2.6)], [0, ry, 0], { bg: '#fffaf0', fg: '#c62828', border: '#c62828', size: 48 }); k.box(0.04, 0.7, 0.04, cx + 2.5, 0.35, F(2.59), 0x6a4a2a);
  }

  // ======================================================== FINISH
  // small things never stop the player (they're soft: you slide past); the family still walk round them on the nav grid
  for (const b of k.blockers) { const w = b.x1 - b.x0, d = b.z1 - b.z0; if (!b.hard && Math.max(w, d) <= 0.8 && w * d <= 0.5 && (b.y1 ?? 0.5) < 1.9) b.soft = true; }
  Q.build();
  // the furniture and fittings in the house are merged one room at a time (from the front room you don't pay for the
  // kitchen) and never cast the sun's shadow (under the roof); everything outside is merged in big 24m blocks
  const interiorMeshes = new Set();
  const roomAt = (x, z, y) => {
    if (y > EAVE + 0.05) return null;
    if (x > -0.96 && x < 0.96 && z > HZF - 0.1 && z < 9.96) return 'porch';
    if (z > HZF + 0.05 && !(x > -4.2 && x < -1.6 && z < 9.35)) return null;
    if (x < HX0 - 0.05 || x > HX1 + 0.05 || z < WZB - 0.05) return null;
    if (x < XH0) return z < ZDK ? 'kitchen' : z < ZLD ? 'dining' : 'lounge';
    if (z < HZB - 0.05) return null;
    if (x < XH1) return 'hall';
    return z < ZKB ? 'kl' : z < ZBN ? 'bath' : 'nan';
  };
  { const groups = new Map(), c = new THREE.Vector3();
    for (const g of k.parts) { g.computeBoundingBox(); g.boundingBox.getCenter(c); const r = roomAt(c.x, c.z, c.y), key = r || ('out' + Math.floor((c.x + 12) / 24) + ',' + Math.floor((c.z + 12) / 24));
      (groups.get(key) || groups.set(key, []).get(key)).push(g); }
    for (const [key, list] of groups) { const m = new THREE.Mesh(merge(list), vcLambert); m.name = 'tewkes ' + key; scene.add(m); if (!key.startsWith('out')) interiorMeshes.add(m); }
    k.parts = []; }
  fl.build(scene);
  const room = k.finish({
    name: "Nan's old house (Tewkes Road)",
    sky: 0xd8e4f4, ground: 0x7a8a6a, hemiI: 1.25, sun: 0xffd8a8, sunI: 2.4, sunPos: [SUN_DIR.x * 30, SUN_DIR.y * 30, SUN_DIR.z * 30], ambient: 0.42,
    start: { x: 0.35, z: 7.75, yaw: 0 },
    board: { x: hL - 0.02, y: 1.5, z: 1.05, ry: -PI / 2 },
    startFood: ['mince', 'cookie', 'can', 'crisps', 'chicken', 'sausageroll', 'cookie', 'can', 'pizza', 'burger'],
    spotCount: 30,
  });
  // little pockets nobody can walk to (behind Paul's car, a bedroom corner) are closed off, so nobody's put down there
  { const n = room.nav, seen = new Uint8Array(n.free.length), st = [n.nearestFree(room.start.x, room.start.z)]; seen[st[0]] = 1;
    while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
    let shut = 0; for (let m = 0; m < n.free.length; m++) if (n.free[m] && !seen[m]) { const x = n.x0 + ((m % n.nx) + 0.5) * n.cell, z = n.z0 + (Math.floor(m / n.nx) + 0.5) * n.cell; k.blockers.push({ x0: x - 0.01, x1: x + 0.01, z0: z - 0.01, z1: z + 0.01, y1: 0.01, pocket: true, soft: true }); shut++; }
    if (shut) { room.nav = new NavGrid(room); room.tommySpots = room.nav.sampleSpots(30); }
    room.navShut = shut; }
  room.shadows = true;
  const sun = room.sun; sun.castShadow = true; sun.target.position.set(0, 0, 0); scene.add(sun.target); sun.position.copy(SUN_DIR).multiplyScalar(30);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 2, far: 70 }); sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  // the textured walls, roofs and fences: merged by material in 24m blocks (kit.js made 8m ones)
  { const groups = new Map(), c = new THREE.Vector3(), skip = new Set([sky, clouds, ground]);
    scene.updateMatrixWorld(true);
    for (const o of [...scene.children]) { if (!o.isMesh || o.isInstancedMesh || skip.has(o) || o.userData.sign || o.userData.tv || interiorMeshes.has(o) || Array.isArray(o.material) || o.material === vcLambert || !o.geometry.attributes.uv || o.geometry.morphAttributes.position) continue;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); c.copy(o.geometry.boundingBox.getCenter(new THREE.Vector3())).applyMatrix4(o.matrixWorld);
      const key = o.material.uuid + ':' + Math.floor((c.x + 12) / 24) + ',' + Math.floor((c.z + 12) / 24); (groups.get(key) || groups.set(key, []).get(key)).push(o); }
    for (const list of groups.values()) { if (list.length < 2) continue;
      const geos = list.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); if (!g.attributes.normal) g.computeVertexNormals(); g.clearGroups(); return g; });
      const g = BGU.mergeGeometries(geos, false); if (!g) continue; g.computeBoundingSphere();
      const m = new THREE.Mesh(g, list[0].material); m.renderOrder = list[0].renderOrder; scene.add(m); for (const o of list) { scene.remove(o); o.geometry.dispose(); } } }
  // who casts the sun's shadow: the outside of things (walls, roofs, fences, trees, cars, people), not the furniture under
  // the roof, the wallpaper, floors, ceilings, glass, nets or signs
  const NOSHADOW = new Set([ceilMat, laceMat, glassMat]), INSIDE_TEX = new Set([ROSE, STRIPE, CHIP, ANAG, KT, LILAC, PINK, BT].map(t => t.uuid));
  scene.traverse(o => { if (!o.isMesh || o === sky || o === clouds) return; o.receiveShadow = true;
    const m = o.material, inside = interiorMeshes.has(o) || NOSHADOW.has(m) || (m.map && INSIDE_TEX.has(m.map.uuid)) || o.userData.sign || o.userData.tv || m.polygonOffset;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, away = bb.min.z > 22.4 || bb.min.x > 12.2 || bb.max.x < -12.2 || bb.max.z < -22;
    o.castShadow = !inside && !away && !m.transparent && !(m.isMeshBasicMaterial && !m.map); });
  ground.castShadow = false; ground.receiveShadow = true;
  scene.fog = new THREE.Fog(0xd4dae2, 26, 62);
  { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex(), color: 0xffe8c8, transparent: true, depthWrite: false, fog: false }));
    sp.position.copy(SUN_DIR).multiplyScalar(28); sp.scale.setScalar(8); sp.renderOrder = -97; sp.frustumCulled = false; skyRig.add(sp);
    room.skyRefs = { sky, sunSprite: sp, clouds }; }
  const IN = [[HX0, HZB, HX1, HZF], [HX0, WZB, XH0, HZB], [-4.2, HZF, -1.6, 9.35], [-0.95, HZF, 0.95, 9.95], [5.2, -20.35, 7.9, -18.3], [-6.9, -20.3, -5.0, -18.85]];
  room.indoors = (x, z) => IN.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  // SIGNS BY DISTANCE: every sign, card, note and photo is its own little draw. A small one can't be read from more than a
  // few metres off (a pencil height mark, a fridge note, a Christmas card), so each is only drawn within the distance it
  // could actually be read from (about 28 times the size of its lettering; the big ones from right down the street)
  const signs = []; scene.traverse(o => { if (o.isMesh && o.userData.sign && o.userData.size) { o.updateMatrixWorld(); const [w, h] = o.userData.size, read = Math.min(Math.max(w, h), 2.5 * Math.min(w, h)) * (String(o.userData.sign).length <= 3 ? 3 : 1); signs.push({ o, p: new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), d2: Math.pow(Math.max(3.5, read * 28), 2) }); } });
  // ...and one inside a room is only drawn when you're in that room or could see it through one of the room's doorways or
  // windows (the line from you to it passes through the opening: a cheap portal test, generous at the edges)
  const PORT = {      // [plane axis ('x': the plane x = c), c, a0, a1] for each room's openings
    lounge: [['x', XH0, ...D_LOUNGE], ['z', ZLD, ...D_LD], ['z', HZF, -4.2, -1.6]],
    dining: [['z', ZLD, ...D_LD], ['x', XH0, ...D_DINE], ['z', ZDK, ...D_DK], ['z', ZDK, HATCH[0], HATCH[1]], ['x', HX0, W_DINE[0], W_DINE[1]]],
    kitchen: [['x', XH0, ...D_KITH], ['z', ZDK, ...D_DK], ['z', ZDK, HATCH[0], HATCH[1]], ['z', WZB, ...D_BACK], ['z', WZB, W_KIT[0], W_KIT[1]]],
    hall: [['x', XH0, ...D_KITH], ['x', XH0, ...D_DINE], ['x', XH0, ...D_LOUNGE], ['x', XH1, ...D_KL], ['x', XH1, ...D_BATH], ['x', XH1, ...D_NAN], ['z', HZF, ...D_FRONT]],
    nan: [['x', XH1, ...D_NAN], ['z', HZF, W_NAN[0], W_NAN[1]]], kl: [['x', XH1, ...D_KL], ['z', HZB, W_KL[0], W_KL[1]]], bath: [['x', XH1, ...D_BATH]],
  };
  for (const s of signs) { const r = roomAt(s.p.x, s.p.z, 1.0); s.room = PORT[r] ? r : null; s.m = Math.max(...s.o.userData.size) / 2 + 0.15; }
  const seen = (c, s) => PORT[s.room].some(([ax, k0, a0, a1]) => { const cu = ax === 'x' ? c.x : c.z, pu = ax === 'x' ? s.p.x : s.p.z; if ((cu - k0) * (pu - k0) >= 0) return false;
    const t = (k0 - cu) / (pu - cu), v = ax === 'x' ? c.z + t * (s.p.z - c.z) : c.x + t * (s.p.x - c.x); return v > a0 - s.m && v < a1 + s.m; });
  const camP = new THREE.Vector3(); let signT = 0;
  const signLOD = () => { const c = room.camera; if (!c) return; c.getWorldPosition(camP); const here = roomAt(camP.x, camP.z, 1.0);
    for (const s of signs) { const v = s.p.distanceToSquared(camP) < s.d2 && (!s.room || s.room === here || seen(camP, s)); if (s.o.visible !== v) s.o.visible = v; } };
  room.signLOD = signLOD;
  const baseUpdate = room.update.bind(room); let shT = 0;
  room.update = (dt) => { baseUpdate(dt); fl.update(room.t); if ((signT -= dt) <= 0) { signT = 0.2; signLOD(); }
    if ((shT -= dt) <= 0) { shT = 1; scene.traverse(o => { if ((o.isSkinnedMesh || (o.isMesh && o.parent && o.parent.isBone)) && !o.userData.shad) { o.castShadow = true; o.userData.shad = true; } }); } };

  // Nan's place: the seat nearest her tin (on the settee: taken out of the others' seats)
  { let bi = 0, bd = Infinity; quizSeats.forEach((q, i) => { const d = Math.hypot(q.x - stash.x, q.z - stash.z); if (d < bd) { bd = d; bi = i; } }); hostSeat = quizSeats.splice(bi, 1)[0]; }
  // ---- what the game needs to know about the place
  room.zones = {
    lounge: { x0: HX0, x1: XH0, z0: ZLD, z1: 9.3 }, hall: { x0: XH0, x1: XH1, z0: HZB, z1: HZF }, dining: { x0: HX0, x1: XH0, z0: ZDK, z1: ZLD },
    kitchen: { x0: HX0, x1: XH0, z0: WZB, z1: ZDK }, bed: { x0: XH1, x1: HX1, z0: ZBN, z1: HZF }, bed2: { x0: XH1, x1: HX1, z0: HZB, z1: ZKB }, bath: { x0: XH1, x1: HX1, z0: ZKB, z1: ZBN },
    garden: { x0: GX0, x1: GX1, z0: -20.5, z1: WZB }, front: { x0: GX0, x1: GX1, z0: HZF, z1: 12 }, road: { x0: B.x0, x1: B.x1, z0: 12, z1: B.z1 },
  };
  room.quiz = {
    host: { x: hostSeat.x, z: hostSeat.z, yaw: hostSeat.yaw, h: hostSeat.h },
    seats: quizSeats.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, h: s.h })),
    tv: { x: scr.x, y: scr.y, z: scr.z, ry: tvYaw, w: TVW, h: TVH },          // (a PlaneGeometry at (x, y, z) with rotation.y = ry faces the room)
    stand: STAND,
  };
  room.dinner = { seats: dinnerSeats.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, h: s.h })), table: { x: TB.x, z: TB.z, w: TB.w, d: TB.d, h: TB.h } };
  room.kitchen = { kettle: { x: kettle.x, y: kettle.y, z: kettle.z }, fridge, counter };
  room.stash = stash; room.tree = { x: TREE.x, z: TREE.z }; room.drinks = drinks;
  room.lawn = LAWN; room.gardenStart = { x: -0.2, z: -5.3, yaw: 0 };
  room.familyPhotos = photos;
  room.fairyLights = fl;
  // free roam: where people hang about (each sitting spot snapped onto its seat)
  room.activities = [
    { x: hostSeat.x, z: hostSeat.z, yaw: hostSeat.yaw, pose: 'sit' }, ...quizSeats.slice(0, 4).map(s => ({ x: s.x, z: s.z, yaw: s.yaw, pose: 'sit' })),
    { x: -4.4, z: 6.3, yaw: yawTo(-4.4, 6.3, BX, 6.1), pose: 'drink' }, { x: -4.5, z: 1.0, yaw: yawTo(-4.5, 1.0, drinks.x, drinks.z), pose: 'drink' }, { x: -2.2, z: -1.4, yaw: PI / 2, pose: 'chat' },
    { x: -2.0, z: -0.6, yaw: -PI / 2, pose: 'phone' }, { x: 0.0, z: 3.0, yaw: PI, pose: 'chat' }, { x: -1.0, z: -6.0, yaw: PI, pose: 'phone' }, { x: 0.0, z: 11.0, yaw: 0, pose: 'phone' },
    { x: 2.2, z: 1.0, yaw: PI / 2, pose: 'chat' },
  ];
  return room;
}

// ---- little helpers
function shade(c, s) { return new THREE.Color(c).multiplyScalar(s).getHex(); }
function rep(t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function skyGlassTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#9ab4cc'); gr.addColorStop(0.45, '#4a5a6a'); gr.addColorStop(1, '#2a3038'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(0, 30); g.lineTo(64, 0); g.lineTo(64, 20); g.lineTo(0, 50); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sunGlowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,245,1)'); gr.addColorStop(0.14, 'rgba(255,245,215,1)'); gr.addColorStop(0.35, 'rgba(255,225,170,0.4)'); gr.addColorStop(1, 'rgba(255,225,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// thin high winter cloud (a few streaks of cirrus and low grey-white puffs toward the horizon)
function cloudTex() {
  const W = 512, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const x = r() * W, y = H * (0.35 + r() * 0.55), w = 30 + r() * 90, h = 4 + r() * 10 * (y / H); const gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, `rgba(255,252,248,${0.25 + r() * 0.35})`); gr.addColorStop(1, 'rgba(255,252,248,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1, h / w); g.beginPath(); g.arc(0, 0, w, 0, 7); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
