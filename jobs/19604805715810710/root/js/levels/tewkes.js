// NAN'S OLD HOUSE — 10 TEWKES ROAD, CANVEY ISLAND. Christmas Day afternoon at the bungalow where Joan ("Nan") and
// Robert ("Grandad") lived for decades and Karen and Lisa grew up. Built room for room from the family's own floor plan
// (tewkes_plan.js has the drawing → metres mapping) and their photos of the house: white render over a red-brown brick
// plinth on the front under a gable, a lower gable over the living room set back, brick round the sides and back, brown
// concrete tiles, anthracite windows on the front and white ones round the back, the little open porch with its sunburst
// gable, the white uPVC conservatory (the dining room), the white-clad garden room with the awning over the deck.
// Everything's on ONE floor (the deck is a step up from the garden).
//
// Looking down (x to the right, +z toward the road; the drawing's UP is -z):
//   x -7.6 .. 4.5, z -12.8 .. 0      the house (front wall z = 0; the conservatory and garden room behind, to z -15.85)
//   x -4.0 .. 0, z -15.85 .. -10.1    the decking (the swing seat, the rattan set, Grandad's gate, the steps to the lawn)
//   x 0 .. 8.5, z -15.85 .. -10.1     the koi pond, the BBQ, the wood shed, the artificial lawn, the patio
//   x 4.5 .. 8.5, z -10.1 .. -2       the side garden: the brick path, the grass strip with the rotary line, the metal shed, the side gate
//   z 0 .. 6.2                         the front: a raised semicircular bed in the middle (the conifer, the hydrangea), block-paved drives either side (Nan's silver car on the right)
//   z 6.2 ..                           the pavement and Tewkes Road (tewkes_street.js: the neighbours, the street)
import * as THREE from 'three';
import { step } from '../pace.js';
import { Kit, brickTex, windyMerge, windyFlush } from './kit.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { part, sph, merge, vcLambert } from '../geo.js';
import { mould } from './frame.js';
import { photoSlot } from '../portraits.js';
import * as TX from './tewkes_tex.js';
import { surf, mat as surfMat, matFor, PAINTED, paintMark } from '../surfaces.js';      // (floors, walls and roofs close up: its name, how many metres one drawn picture covers, the drawn one if it hasn't come)
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import { Quads, FairyLights, photoFrame, photoStrut } from './tewkes_props.js';
import { NavGrid } from '../nav.js';
import { FLANE, CEIL, EAVE, DECKH, W, LW, XU, XDK, XKE, XHW, XB, XWC, XHE, E, ZPN, ZDN, ZN, ZDU, ZWC, ZS, ZB2, ZP, ZST, ZH, ZLF, ZF, D, WIN, LAWN, STEPS, XPE, XPW } from './tewkes_plan.js';
import { buildHouse } from './tewkes_house.js';
import { buildRooms } from './tewkes_rooms.js';
import { buildGarden } from './tewkes_garden.js';
import { buildStreet } from './tewkes_street.js';
import { wireDoors } from './sandybay_garden.js';
import { has } from './stand.js';
import { dressSigns } from './hang.js';
import { CabDoor, SlideDrawer, LidHinge } from './tewkes_open.js';
import { upvc, catchHandle, lay3 } from './fittings.js';
import { of } from '../finish.js';

const _skyV = new THREE.Vector3();
const SC = 1.1;          // (the whole place is built at the plan's size, then made a tenth bigger across the ground: see the end)
const FAM = (n) => `./assets/family/${n}.glb`;

export async function buildTewkesRoad(scene, sel = {}) {
  // Fling the Family gets a long landing strip east over next door's back garden (the mode's picked before the level's built: menu.js keeps it)
  const FLING = sel.mode ? sel.mode === 'fling' : (() => { try { const m = JSON.parse(localStorage.getItem('xm_menu') || 'null'); if (m && m.mode) return m.mode === 'fling'; } catch (e) {} return new URLSearchParams(location.search).get('mode') === 'fling'; })(); await step();
  const B = { x0: -13, x1: FLING ? 31 : 13.5, z0: -17, z1: 17 };
  const k = new Kit(scene, { ...B, y1: 9 }); k.big = SC;      // (hang.js: how much bigger it's made at the end)
  if (/[?&]audit=1/.test(location.search)) { const rec = window.__boxes = [], b0 = k.box.bind(k);
    k.box = (w, h, d, x, y, z, color, opts = {}) => { const st = (new Error().stack || '').split('\n').slice(2).find(l => /tewkes_(rooms|garden|house|street|furn)\.js/.test(l)) || ''; if (Math.min(w, h, d) > 0.015 && !(opts && opts.rot && (opts.rot[0] || opts.rot[2]))) { const ry = opts && opts.rot ? opts.rot[1] : 0, c = Math.abs(Math.cos(ry)), s2 = Math.abs(Math.sin(ry)), hx = (c * w + s2 * d) / 2, hz = (s2 * w + c * d) / 2; rec.push({ x0: x - hx, x1: x + hx, y0: y - h / 2, y1: y + h / 2, z0: z - hz, z1: z + hz, site: st.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?v=[^:]*/, '') }); } const r = b0(w, h, d, x, y, z, color, opts); return r; }; }
  const Q = new Quads(scene), fl = new FairyLights(k), photos = [];
  // (?audit=1: every merged part and every flat pane remembers which line made it, for the overlap audit: window.__prims / window.__quads)
  const AUD = /[?&]audit=1/.test(location.search), site = () => { const ls = (new Error().stack || '').split('\n').slice(2).filter(l => { if (!/tewkes_(rooms|garden|house|street|furn|props|open|bung)\.js|levels\/tewkes\.js/.test(l) || /auditPush/.test(l)) return false; const m = l.match(/levels\/tewkes\.js[^:]*:(\d+):/); return !(m && +m[1] < 60); }).slice(0, 2).map(l => { const m = l.match(/([\w]+\.js)[^:]*:(\d+):\d+/); return m ? m[1] + ':' + m[2] : '?'; }); return ls.join('<') || '?'; };
  await step();
  if (AUD) { const wrap = (arr) => { if (!arr || arr.__aud) return arr; const p0 = arr.push; arr.push = function auditPush(...gs) { for (const g of gs) if (g && g.userData && !g.userData.auditSite) g.userData.auditSite = site(); return p0.apply(this, gs); }; arr.__aud = true; return arr; };
    let P0 = wrap(k.parts); Object.defineProperty(k, 'parts', { get: () => P0, set: (v) => { P0 = wrap(v); }, configurable: true });
    const tb0 = k.texBox.bind(k); k.texBox = (...a) => { const m = tb0(...a); if (m) m.userData.auditSite = site(); return m; }; const lb0 = k.label.bind(k); k.label = (...a) => { const m = lb0(...a); if (m) m.userData.auditSite = site(); return m; };
    window.__quads = []; const g0 = Q.geo.bind(Q); Q.geo = (mat, g) => { g.computeBoundingBox(); window.__quads.push({ min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray(), site: site(), mat: (mat.name || '') + (mat.alphaTest ? ' alpha' : '') + (mat.transparent ? ' trans' : '') + (mat.map && mat.map.image ? ' map' + mat.map.image.width : '') }); return g0(mat, g); }; }
  const R = (x0, z0, x1, z1, h, y, color, opts) => k.box(Math.abs(x1 - x0), h, Math.abs(z1 - z0), (x0 + x1) / 2, y ?? h / 2, (z0 + z1) / 2, color, opts);
  const PI = Math.PI, LAMPC = 0xffe6b8;
  const faceRy = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));     // the Kit's chairs: ry so it faces (tx, tz)
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);            // a person's yaw / a piece's facing toward (tx, tz)
  await step();
  const soft = (b) => { b.soft = true; return b; };

  // ---------------- materials and textures ----------------
  const BRICK = surf('brick', 0.6, brickTex); await step();
  const WHITE = 0xf4f2ec, PAINT = 0xefe6d4, SKIRT = 0xf6f2e8, OAK = 0x6a4022, MAHOG = 0x5a2a1a, BRASS = 0xc9a24a;
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }); await step();
  const laceMat = new THREE.MeshLambertMaterial({ map: TX.laceTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide }); await step();
  const frostMat = new THREE.MeshLambertMaterial({ map: TX.frostedGlassTex(), side: THREE.DoubleSide });
  await step();
  const darkGlass = new THREE.MeshLambertMaterial({ map: skyGlassTex(), color: 0xffffff });
  const winMats = [0, 1, 2, 3, 4, 5].map(v => new THREE.MeshBasicMaterial({ map: TX.bungWindowTex(v), color: 0xd8d0c4 })); await step();
  const roofOf = (v) => matFor('rooft', 2.6, () => new THREE.MeshLambertMaterial({ map: rep(TX.roofTileTex(v)), side: THREE.DoubleSide }), { side: THREE.DoubleSide }, ['#764d3b', '#844533', '#5a4337', '#5f5c5a'][v]), roofMat = roofOf(0);
  const roofMats = [roofOf(1), roofOf(2), roofOf(3), roofMat]; await step();
  const brickMat = matFor('brick', 0.6, () => new THREE.MeshLambertMaterial({ map: rep(brickTex()), side: THREE.DoubleSide }), { side: THREE.DoubleSide }); await step();
  const wreathMat = new THREE.MeshLambertMaterial({ map: TX.wreathTex(), alphaTest: 0.5, side: THREE.DoubleSide });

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
  function wall(axis, c, a0, a1, y0, y1, holes = [], { t = 0.12, color = PAINT, tex = null, tile = 0.9, block = true, upTo = 0 } = {}) {
    const nb = k.blockers.length;
    for (const [s0, s1, b0, b1] of rects(a0, a1, y0, y1, holes)) {
      const len = s1 - s0, mid = (s0 + s1) / 2, hh = b1 - b0, my = (b0 + b1) / 2;
      const w = axis === 'x' ? len : t, d = axis === 'x' ? t : len, x = axis === 'x' ? mid : c, z = axis === 'x' ? c : mid, bl = block && b0 < 0.5;
      if (tex) k.texBox(w, hh, d, x, my, z, tex, { tile: tex === BRICK ? 0.6 : tile, collide: true, block: bl }); else k.box(w, hh, d, x, my, z, color, { collide: true, block: bl, paint: true });
    }
    if (block && y0 < 0.5) for (const [s0, s1, h0] of holes) if (h0 > 0.3 && s1 > a0 && s0 < a1) k.blockers.push(axis === 'x' ? { x0: s0, x1: s1, z0: c - t / 2, z1: c + t / 2, y1: 2.4 } : { x0: c - t / 2, x1: c + t / 2, z0: s0, z1: s1, y1: 2.4 });
    // (a wall's always solid to you, however short a piece of it is: never 'soft' like a chair. upTo: a low course with more wall
    // built on top of it (the brick plinth under the front's render) stops your head in a headset all the way up)
    for (let i = nb; i < k.blockers.length; i++) { const b = k.blockers[i]; b.hard = true; if (upTo > (b.y1 ?? 0)) b.y1 = upTo; }
  }
  function skin(axis, f, a0, a1, y0, y1, holes, dir, look, tile = 0.7) {
    const T0 = 0.008, c = f + dir * T0 / 2;
    for (const [s0, s1, b0, b1] of rects(a0, a1, y0, y1, holes)) {
      const len = s1 - s0, mid = (s0 + s1) / 2, hh = b1 - b0, my = (b0 + b1) / 2;
      const w = axis === 'x' ? len : T0, d = axis === 'x' ? T0 : len, x = axis === 'x' ? mid : c, z = axis === 'x' ? c : mid;
      if (typeof look === 'number') k.box(w, hh, d, x, my, z, look, { paint: true }); else k.texBox(w, hh, d, x, my, z, look, { tile });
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
    axis === 'x' ? k.box(s1 - s0, 0.02, t + 0.01, (s0 + s1) / 2, h + 0.008, c, col) : k.box(t + 0.01, 0.02, s1 - s0, c, h + 0.008, (s0 + s1) / 2, col);      // (2 mm proud of the wall's own faces: no flicker between them)
    for (const a of [s0 + 0.008, s1 - 0.008]) axis === 'x' ? k.box(0.02, h, t + 0.01, a, h / 2, c, col) : k.box(t + 0.01, h, 0.02, c, h / 2, a, col);
  }
  // a sign on a wall face: axis = the wall's direction, f = its face, dir = the way the sign faces, a = along, y = up
  function wsign(axis, f, dir, a, y, w, h, text, opts = {}) {
    const o = opts.off ?? 0.012, board = opts.board;
    const pos = axis === 'x' ? [a, y, f + dir * o] : [f + dir * o, y, a], ry = axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
    if (board != null && !has('xd-sign-oak')) axis === 'x' ? k.box(w + 0.05, h + 0.05, 0.015, a, y, f + dir * 0.0075, board) : k.box(0.015, h + 0.05, w + 0.05, f + dir * 0.0075, y, a, board);
    return k.label(text, w, h, board != null ? (axis === 'x' ? [a, y, f + dir * 0.017] : [f + dir * 0.017, y, a]) : pos, [0, ry, opts.tilt || 0], opts);
  }
  // a framed family photo on a wall (painted from their own 3D scans once those load)
  function photo(axis, f, dir, a, y, w, h, who, bg, caption, frameCol = 0x2a1a10) {
    const sl = photoSlot(w > h ? 320 : 240, w > h ? 250 : 320, { who: who.map(FAM), bg, caption }); photos.push(sl);
    const ry = axis === 'x' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
    mould(k, axis, f, a, y, dir, { W: w + 0.08, H: h + 0.08, w: w - 0.04, h: h - 0.04, z: 0.036, col: frameCol });
    if (axis === 'x') { k.label('photo', w - 0.04, h - 0.04, [a, y, f + dir * 0.036], [0, ry, 0], { tex: sl.tex }); }
    else { k.label('photo', w - 0.04, h - 0.04, [f + dir * 0.036, y, a], [0, ry, 0], { tex: sl.tex }); }
  }
  // a standing photo frame on a surface
  function standPhoto(x, y, z, ry, w, h, who, bg, caption, frameCol = BRASS) { return loose('picture', 'photo: ' + caption, 0.4, () => standPhoto0(x, y, z, ry, w, h, who, bg, caption, frameCol)); }
  function standPhoto0(x, y, z, ry, w, h, who, bg, caption, frameCol = BRASS) {
    const sl = photoSlot(w > h ? 320 : 240, w > h ? 250 : 320, { who: who.map(FAM), bg, caption }); photos.push(sl);
    const fx = Math.sin(ry), fz = Math.cos(ry);
    photoFrame(k, [x, y + h / 2 + 0.015, z], ry, w, h, frameCol);
    k.label('photo', w, h, [x + fx * 0.012, y + h / 2 + 0.015, z + fz * 0.012], [-0.12, ry, 0], { tex: sl.tex });
    photoStrut(k, [x - fx * 0.06, y + h * 0.33, z - fz * 0.06], ry, h);   // the strut at the back
  }
  // a window in a hole: glazing, a white uPVC frame (a top opener), sill, nets on the room side
  function glaze(axis, c, s0, s1, y0, y1, { frame: fc = WHITE, nets = 0, netSide = 1, bars = 1, sill = true, t = 0.25, mat = glassMat, inside = 0 } = {}) {
    const w = s1 - s0, hh = y1 - y0, mid = (s0 + s1) / 2, my = (y0 + y1) / 2;
    Q.add(mat, w, hh, axis === 'x' ? mid : c, my, axis === 'x' ? c : mid, axis === 'x' ? 0 : PI / 2);
    k.colliders.push(axis === 'x' ? { min: new THREE.Vector3(s0, y0, c - 0.03), max: new THREE.Vector3(s1, y1, c + 0.03) } : { min: new THREE.Vector3(c - 0.03, y0, s0), max: new THREE.Vector3(c + 0.03, y1, s1) });      // (the glass stops thrown things)
    { const px = (i) => -w / 2 + w * i / (bars + 1), ty = hh / 2 - hh * 0.3, C = []; for (let i = 0; i <= bars; i++) { const x0 = i ? px(i) + 0.035 : -w / 2 + 0.07, x1 = i < bars ? px(i + 1) - 0.035 : w / 2 - 0.07; C.push([x0, x1, -hh / 2 + 0.07, ty - 0.03], [x0, x1, ty + 0.03, hh / 2 - 0.07]); }      // (a pane between each pair of mullions, and a top light over it that opens)
      const F = upvc([-w / 2 - 0.03, w / 2 + 0.03, -hh / 2, hh / 2], C, { sash: C.map((_, i) => i).filter(i => i % 2) }), P = axis === 'x' ? [mid, my, c] : [c, my, mid], R = [0, axis === 'x' ? 0 : PI / 2, 0]; lay3(k, F, fc, P, R); lay3(k, F.seal, 0x1a1a1b, P, R);
      if (inside) for (let i = 1; i < C.length; i += 2) { const x = (C[i][0] + C[i][1]) / 2, y = my + ty + 0.0155, o = inside * 0.044; of('gloss', () => lay3(k, catchHandle(), fc, axis === 'x' ? [mid + x, y, c + o] : [c + o, y, mid - x], [0, axis === 'x' ? (inside > 0 ? 0 : PI) : (inside > 0 ? PI / 2 : -PI / 2), 0])); } }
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
  const FLOORS = new Map(), LIFT = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };      // (every floor of the same stuff wears the same material)
  function polyFloor(polys, tex, y, tile) {
    const geos = polys.map(pts => { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2);
      const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile); g.translate(0, y, 0); return g; });
    let mt = FLOORS.get(tex.uuid); if (!mt) { let t = tex; if (!t.isSurf) { t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; } FLOORS.set(tex.uuid, mt = surfMat(t, LIFT)); }
    const m = new THREE.Mesh(mergeG(geos), mt); scene.add(m); return m;
  }
  function mergeG(list) { const g = list.length === 1 ? list[0] : BGU.mergeGeometries(list.map(x => x.index ? x.toNonIndexed() : x), false); g.computeBoundingSphere(); return g; }
  // icicle lights along a gutter
  function icicles(x0, x1, z, col, n, y = 2.46) { for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n, drop = [1, 2, 3, 1, 2][i % 5]; for (let j = 0; j < drop; j++) fl.add(x, y - j * 0.09, z, col, 0.02, j === 0 && i % 2 === 0); } }

  await step();
  // ======================================================== SKY, SUN, THE WIDER WORLD
  const SUN_DIR = new THREE.Vector3(-0.62, 0.4, -0.68).normalize();      // a low winter sun in the south-west, over the back gardens
  const skyRig = new THREE.Group(); skyRig.userData.withEye = true; scene.add(skyRig);      // (centred on whichever eye's looking: stereo.js)
  const sky = new Sky(); sky.scale.setScalar(30); sky.renderOrder = -100; sky.frustumCulled = false;
  Object.assign(sky.material.uniforms.turbidity, { value: 3.2 }); sky.material.uniforms.rayleigh.value = 1.6;
  sky.material.uniforms.mieCoefficient.value = 0.004; sky.material.uniforms.mieDirectionalG.value = 0.85; sky.material.uniforms.sunPosition.value.copy(SUN_DIR);
  sky.material.fragmentShader = sky.material.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= 0.4;\n#include <tonemapping_fragment>');
  skyRig.add(sky); await step();
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(34, 32, 16, 0, PI * 2, 0, PI * 0.52), new THREE.MeshBasicMaterial({ map: cloudTex(), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
  await step();
  clouds.renderOrder = -98; clouds.frustumCulled = false; skyRig.add(clouds);
  sky.onBeforeRender = (r, sc, cam) => { _skyV.setFromMatrixPosition(cam.matrixWorld); if (skyRig.position.distanceToSquared(_skyV) > 1e-6) { skyRig.position.copy(_skyV); skyRig.updateMatrixWorld(true); } };
  const ground = k.floor(-70, -70, 70, 70, surf('frost', 2.2, TX.frostGrassTex), -0.004, 2.2);

  // LOOSE THINGS (room.loose): small props built as their own mesh (not merged into the room), so they can be picked up. build() runs
  // the usual code; whatever it makes (parts, labels, meshes) becomes one mesh centred on itself, its labels and meshes children of it
  const looseList = [];
  let seatN = 0;
  await step();
  const loose = (kind, name, mass, build) => { const saved = k.parts, nB = k.blockers.length, nC = k.colliders.length, n0 = scene.children.length, s0 = k.seats.length; k.parts = []; build(); const seatsIn = k.seats.slice(s0); for (const st of seatsIn) st.id = st.id || 'tewkes-seat-' + (++seatN); const parts = k.parts; k.parts = saved; k.blockers.length = nB; k.colliders.length = nC;
    const extra = scene.children.slice(n0); if (!parts.length && !extra.length) return null;
    const box = new THREE.Box3(); for (const g of parts) { g.computeBoundingBox(); box.union(g.boundingBox); } for (const o of extra) box.expandByObject(o); const c = box.getCenter(new THREE.Vector3());
    const geo = parts.length ? merge(parts) : new THREE.BufferGeometry(); if (parts.length) geo.translate(-c.x, -c.y, -c.z);
    const mesh = new THREE.Mesh(geo, vcLambert); mesh.position.copy(c); mesh.castShadow = true; mesh.userData.keep = true; mesh.userData.loose = name; if (AUD) mesh.userData.auditSite = site(); scene.add(mesh); mesh.updateMatrixWorld(true);
    for (const o of extra) mesh.attach(o);
    const e = { mesh, kind, name, mass }; if (seatsIn.length) { e.seatId = seatsIn[0].id; if (seatsIn.length > 1) e.seatIds = seatsIn.map(st => st.id); for (const st of seatsIn) st.loose = name; }
    looseList.push(e); return mesh; };

  await step();
  // ======================================================== THE HOUSE, ROOM BY ROOM, THE GARDENS, THE STREET
  const C = { fling: FLING, k, Q, fl, scene, photos, R, PI, LAMPC, faceRy, yawTo, soft, wall, skin, trim, arch, wsign, photo, standPhoto, glaze, drapes, appliedWin, polyFloor, icicles, loose, shade: TX_shade,
    mats: { glassMat, laceMat, frostMat, darkGlass, winMats, roofMat, roofMats, brickMat, wreathMat, BRICK },
    late: [] };      // (C.late: blockers added once the walking map's made, like the garden room doors': they keep your eye off something hung on a wall (blinds, curtains), the family's routes left as they were)
  const H = await buildHouse(C);
  const RM = await buildRooms(C, H);
  const G = await buildGarden(C, H);
  const ST = await buildStreet(C, H);

  await step();
  // ======================================================== FINISH
  // every seat sits inside its own (soft) footprint, so people walk up to it and then glide back on to it (sat down properly)
  // rather than walking right on to the seat point and standing in the chair (the dining chairs had none)
  for (const st of k.seats) { if (!k.blockers.some(b => st.x > b.x0 && st.x < b.x1 && st.z > b.z0 && st.z < b.z1)) k.blockers.push({ x0: st.x - 0.22, x1: st.x + 0.22, z0: st.z - 0.22, z1: st.z + 0.22, y1: st.h + 0.4, soft: true }); }
  // small things never stop the player (they're soft: you slide past); the family still walk round them on the nav grid
  for (const b of k.blockers) { const w = b.x1 - b.x0, d = b.z1 - b.z0; if (!b.hard && Math.max(w, d) <= 0.8 && w * d <= 0.5 && (b.y1 ?? 0.5) < 1.9) b.soft = true; }
  Q.build(); await step();
  // which room a point's in (the furniture is merged one room at a time; signs are only drawn from their own room or through its doorways)
  const RECTS = [['hall', XHW, ZH, XHE, ZF], ['bath', XHE, ZH, E, ZF], ['bed2', XB, ZB2, E, ZH], ['nan', XWC, ZN, E, ZB2], ['ens', XKE, ZN, XWC, ZWC], ['inner', XKE, ZWC, XWC, ZB2], ['inner', XKE, ZB2, XB, ZP],
    ['kitchen', XDK, ZN, XKE, ZS], ['util', W, ZDU, XDK, ZS], ['dining', W, ZDN, XDK, ZDU], ['groom', W, ZPN, XDK, ZDN], ['study', W, ZS, LW, ZST], ['living', LW, ZS, XB, ZLF]];
  const roomAt = (x, z, y) => { if (y > EAVE + 0.05) return null; for (const [n, x0, z0, x1, z1] of RECTS) if (x > x0 - 0.04 && x < x1 + 0.04 && z > z0 - 0.04 && z < z1 + 0.04) return n; return null; };
  await step();
  if (window.__boxes) window.__prims = k.parts.map(g => { g.computeBoundingBox(); const b = g.boundingBox; return { min: b.min.toArray(), max: b.max.toArray(), site: g.userData.auditSite || null, c: g.attributes.color ? [g.attributes.color.array[0], g.attributes.color.array[1], g.attributes.color.array[2]] : null }; });   // (the detail audit)
  const interiorMeshes = new Set();
  { const groups = new Map(), c = new THREE.Vector3();
    for (const g of k.parts) { g.computeBoundingBox(); g.boundingBox.getCenter(c); const r = roomAt(c.x, c.z, c.y), key = r || ('out' + Math.floor((c.x + 12) / 24) + ',' + Math.floor((c.z + 12) / 24));
      (groups.get(key) || groups.set(key, []).get(key)).push(g); await step(); }
    for (const [key, list0] of groups) { await step(); const list = windyMerge(scene, list0, key); await step(); if (!list.length) continue; const walls = list.filter(g => g.userData.paint); walls.forEach(paintMark); const m = new THREE.Mesh(merge(list), walls.length ? PAINTED() : vcLambert); await step(); m.name = 'tewkes ' + key; scene.add(m); if (!key.startsWith('out')) interiorMeshes.add(m); }      // (the plants on their own, in the wind: kit.js windyMerge)
    k.parts = []; windyFlush(scene); await step(); }
  fl.build(scene);
  await step();
  dressSigns(k); await step();      // (the notices' pins and tape, the signs' boards)
  const room = await k.finish({
    name: 'Tewkes Road',
    sky: 0xd8e4f4, ground: 0x7a8a6a, hemiI: 1.25, sun: 0xffd8a8, sunI: 2.4, sunPos: [SUN_DIR.x * 30, SUN_DIR.y * 30, SUN_DIR.z * 30], ambient: 0.42,
    start: { x: 0, z: 1.05, yaw: 0 },      // (on the front step: the bed comes right up to it)
    board: { x: -0.2, y: 1.5, z: -5.2, ry: 0 },
    startFood: ['mince', 'cookie', 'can', 'crisps', 'chicken', 'sausageroll', 'cookie', 'can', 'pizza', 'burger'],
    spotCount: 30,
  });
  await step();
  // the deck (a step up from the garden), its steps down to the lawn, the step out of the back door
  const onDeck = (x, z) => x > XDK && x < 0.04 && z > ZPN && z < ZN;
  room.floorAt = (x, z) => {
    const fs = H.frontStep; if (fs && x > fs.x0 && x < fs.x1 && z > fs.z0 && z < fs.z1) return fs.h;      // the front step
    if (!onDeck(x, z)) return 0;
    if (x > STEPS.x0 && z > STEPS.z0 && z < STEPS.z1) return x < -0.33 ? DECKH * 2 / 3 : DECKH / 3;
    return DECKH;
  };
  await step();
  // little pockets nobody can walk to are closed off, so nobody's put down there
  { const n = room.nav, seen = new Uint8Array(n.free.length), st = [n.nearestFree(room.start.x, room.start.z)]; seen[st[0]] = 1;
    while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
    let shut = 0; for (let m = 0; m < n.free.length; m++) if (n.free[m] && !seen[m]) { const x = n.x0 + ((m % n.nx) + 0.5) * n.cell, z = n.z0 + (Math.floor(m / n.nx) + 0.5) * n.cell; k.blockers.push({ x0: x - 0.01, x1: x + 0.01, z0: z - 0.01, z1: z + 0.01, y1: 0.01, pocket: true, soft: true }); shut++; }
    if (shut) { room.nav = new NavGrid(room); room.tommySpots = room.nav.sampleSpots(30); }
    room.navShut = shut; }
  room.shadows = true;
  const sun = room.sun; sun.castShadow = true; sun.target.position.set(0, 0, -4); scene.add(sun.target); sun.position.copy(SUN_DIR).multiplyScalar(30).add(sun.target.position);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 2, far: 70 }); sun.shadow.camera.updateProjectionMatrix();
  await step();
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  // the textured walls, roofs and fences: merged by material in 24m blocks (kit.js made 8m ones)
  { const groups = new Map(), c = new THREE.Vector3(), skip = new Set([sky, clouds, ground]);
    scene.updateMatrixWorld(true);
    for (const o of [...scene.children]) { if (!o.isMesh || o.isInstancedMesh || skip.has(o) || o.userData.sign || o.userData.tv || o.userData.keep || interiorMeshes.has(o) || Array.isArray(o.material) || o.material === vcLambert || o.material === PAINTED() || !o.geometry.attributes.uv || o.geometry.morphAttributes.position) continue;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); c.copy(o.geometry.boundingBox.getCenter(new THREE.Vector3())).applyMatrix4(o.matrixWorld);
      const key = o.material.uuid + ':' + Math.floor((c.x + 12) / 24) + ',' + Math.floor((c.z + 12) / 24); (groups.get(key) || groups.set(key, []).get(key)).push(o); }
    for (const list of groups.values()) { if (list.length < 2) continue;
      const geos = list.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); if (!g.attributes.normal) g.computeVertexNormals(); g.clearGroups(); return g; });
      const g = BGU.mergeGeometries(geos, false); if (!g) continue; g.computeBoundingSphere();
      const m = new THREE.Mesh(g, list[0].material); m.renderOrder = list[0].renderOrder; scene.add(m); for (const o of list) { scene.remove(o); o.geometry.dispose(); } } }
  await step();
  // who casts the sun's shadow: the outside of things (walls, roofs, fences, trees, cars, people), not the furniture under the roof, floors, glass or signs
  const NOSHADOW = new Set([laceMat, glassMat, H.blindMat, H.doorMat]);
  scene.traverse(o => { if (!o.isMesh || o === sky || o === clouds) return; o.receiveShadow = true;
    const m = o.material, inside = interiorMeshes.has(o) || NOSHADOW.has(m) || o.userData.sign || o.userData.tv || m.polygonOffset || (m.side === THREE.DoubleSide && m.emissive && m.emissive.getHex() === 0x403e38);
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, away = bb.min.z > 24 || bb.min.x > 22 || bb.max.x < -22 || bb.max.z < -24;
    o.castShadow = !inside && !away && !m.transparent && !(m.isMeshBasicMaterial && !m.map); });
  ground.castShadow = false; ground.receiveShadow = true;
  scene.fog = new THREE.Fog(0xd4dae2, 30, 75);
  { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex(), color: 0xffe8c8, transparent: true, depthWrite: false, fog: false }));
    sp.position.copy(SUN_DIR).multiplyScalar(28); sp.scale.setScalar(8); sp.renderOrder = -97; sp.frustumCulled = false; skyRig.add(sp);
    room.skyRefs = { sky, sunSprite: sp, clouds }; }
  await step();
  room.indoors = (x, z) => RECTS.some(([, x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) || G.indoors(x, z);
  // SIGNS BY DISTANCE: a small sign is only drawn within the distance it could be read from (about 28 times the size of its
  // lettering); one inside a room only when you're in that room or could see it through one of the room's openings
  const inLoose = (o) => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.loose) return true; return false; };      // (a label or photo on something you can carry is always drawn)
  const signs = []; scene.traverse(o => { if (o.isMesh && o.userData.sign && o.userData.size && !inLoose(o)) { o.updateMatrixWorld(); const [w, h] = o.userData.size, read = Math.min(Math.max(w, h), 2.5 * Math.min(w, h)) * (String(o.userData.sign).length <= 3 ? 3 : 1); signs.push({ o, p: new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), d2: Math.pow(Math.max(16, read * 28), 2) }); } });
  // each room's openings ([plane axis ('x': the plane x = c), c, a0, a1]): found from the plan, every door and window and the open doorways
  const PORT = {};
  const addPort = (ax, c, a0, a1) => { const m = (a0 + a1) / 2, P = (o) => ax === 'x' ? [c + o, m] : [m, c + o]; for (const o of [-0.3, 0.3]) { const [x, z] = P(o), r = roomAt(x, z, 1.0); if (r) (PORT[r] = PORT[r] || []).push([ax, c, a0, a1]); } };
  await step();
  for (const o of [...Object.values(D), ...Object.values(WIN)]) addPort(o.ax === 'x' ? 'z' : 'x', o.c, o.a0, o.a1);
  addPort('x', XKE, ZS, ZP); addPort('x', XDK, ZDN, ZN); addPort('x', W, ZDN, ZDU); addPort('z', ZDN, W, XDK);
  for (const s of signs) { const r = roomAt(s.p.x, s.p.z, 1.0); s.room = PORT[r] ? r : null; s.m = Math.max(...s.o.userData.size) / 2 + 0.15; }
  const seen = (c, s) => PORT[s.room].some(([ax, k0, a0, a1]) => { const cu = ax === 'x' ? c.x : c.z, pu = ax === 'x' ? s.p.x : s.p.z; if ((cu - k0) * (pu - k0) >= 0) return false;
    const t = (k0 - cu) / (pu - cu), v = ax === 'x' ? c.z + t * (s.p.z - c.z) : c.x + t * (s.p.x - c.x); return v > a0 - s.m && v < a1 + s.m; });
  const camP = new THREE.Vector3(); let signT = 0;
  const signLOD = () => { const c = room.camera; if (!c) return; c.getWorldPosition(camP); camP.x /= SC; camP.z /= SC; const here = roomAt(camP.x, camP.z, 1.0);
    for (const s of signs) { const v = s.p.distanceToSquared(camP) < s.d2; if (s.o.visible !== v) s.o.visible = v; } };     // (by distance only, and never closer than 16 m: walking round, a sign never vanishes)
  await step();
  room.signLOD = signLOD;
  const baseUpdate = room.update.bind(room); let shT = 0;
  room.update = (dt) => { baseUpdate(dt); fl.update(room.t); G.update && G.update(dt, room.t); RM.update && RM.update(dt); if (RM.flames) RM.flames.update(room.t); if ((signT -= dt) <= 0) { signT = 0.2; signLOD(); }
    if ((shT -= dt) <= 0) { shT = 1; scene.traverse(o => { if ((o.isSkinnedMesh || (o.isMesh && o.parent && o.parent.isBone)) && !o.userData.shad) { o.castShadow = true; o.userData.shad = true; } }); } };

  // Nan's place: the seat nearest her tin (on the sofa: taken out of the others' seats)
  const quizSeats = RM.quizSeats.slice(); let hostSeat;
  { let bi = 0, bd = Infinity; quizSeats.forEach((q, i) => { const d = Math.hypot(q.x - RM.stash.x, q.z - RM.stash.z); if (d < bd) { bd = d; bi = i; } }); hostSeat = quizSeats.splice(bi, 1)[0]; }
  await step();
  // ---- what the game needs to know about the place
  room.zones = {
    lounge: { x0: LW, x1: XB, z0: ZS, z1: ZLF }, hall: { x0: XHW, x1: XHE, z0: ZH, z1: ZF }, dining: { x0: W, x1: XDK, z0: ZDN, z1: ZDU },
    kitchen: { x0: XDK, x1: XKE, z0: ZN, z1: ZS }, bed: { x0: XWC, x1: E, z0: ZN, z1: ZB2 }, ensuite: { x0: XKE, x1: XWC, z0: ZN, z1: ZWC }, bed2: { x0: XB, x1: E, z0: ZB2, z1: ZH },
    bath: { x0: XHE, x1: E, z0: ZH, z1: ZF }, study: { x0: W, x1: LW, z0: ZS, z1: ZST }, utility: { x0: W, x1: XDK, z0: ZDU, z1: ZS }, gardenroom: { x0: W, x1: XDK, z0: ZPN, z1: ZDN },
    deck: { x0: XDK, x1: 0.04, z0: ZPN, z1: ZN }, garden: { x0: 0.04, x1: XPE, z0: ZPN, z1: ZN }, side: { x0: E, x1: XPE, z0: ZN, z1: -2.0 }, front: { x0: XPW, x1: XPE, z0: ZF, z1: 6.2 }, road: { x0: -12, x1: 12, z0: 6.2, z1: 15.8 },
  };
  room.quiz = {
    host: { x: hostSeat.x, z: hostSeat.z, yaw: hostSeat.yaw, h: hostSeat.h },
    seats: quizSeats.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, h: s.h })),
    tv: RM.tv,          // (a PlaneGeometry at (x, y, z) with rotation.y = ry faces the room)
    stand: RM.STAND,
  };
  await step();
  room.dinner = { seats: RM.dinnerSeats.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, h: s.h })), table: { ...RM.table } };
  room.kitchen = RM.kitchen;
  room.stash = RM.stash; room.coats = RM.coats; room.tree = { x: RM.tree.x, z: RM.tree.z }; room.drinks = RM.drinks;
  room.lawn = { ...LAWN }; room.gardenStart = { x: (LAWN.x0 + LAWN.x1) / 2, z: -11.0, yaw: 0 };
  if (FLING) { const zm = (LAWN.z0 + LAWN.z1) / 2; room.flingLane = { x0: LAWN.x0 + 0.3, z0: zm, x1: FLANE.x1 - 0.4, z1: zm, w: 2.9 }; room.lawn = { x0: LAWN.x0, x1: FLANE.x1, z0: FLANE.z0, z1: FLANE.z1 }; room.flingLawn = { ...room.lawn }; }
  room.familyPhotos = photos;
  room.fairyLights = fl;
  await step();
  // where the family may be put or wander on their own: the house, the deck, the back garden, the side path (never the front or the road)
  room.roamArea = [...RECTS.map(([, x0, z0, x1, z1]) => ({ x0, z0, x1, z1 })), room.zones.deck, room.zones.garden, room.zones.side];      // (not the front: nobody starts or wanders out there)
  if (FLING) room.roamArea.push({ x0: XPE, x1: FLANE.x1, z0: FLANE.z0, z1: FLANE.z1 });
  { const inRoam = (x, z) => room.roamArea.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1); const sp = room.nav.sampleSpots(160).filter(q => inRoam(q.x, q.y)); if (sp.length >= 12) room.tommySpots = sp.slice(0, 40); room.inRoam = inRoam; }   // (the spots people wander to: all on the plot)
  room.gate = G.gate; room.fixedSpawns = [...(G.fixedSpawns || []), ...(RM.fixedSpawns || [])];
  room.auditRects = RECTS;
  room.audit = { openings: [...Object.values(D), ...Object.values(WIN)].map(o => ({ ...o, y0: o.y0 ?? 0, y1: o.y1 ?? 2.05 })), wallItems: H.wallItems };
  room.activities = [{ x: hostSeat.x, z: hostSeat.z, yaw: hostSeat.yaw, pose: 'sit' }, ...quizSeats.slice(0, 4).map(s => ({ x: s.x, z: s.z, yaw: s.yaw, pose: 'sit' })), ...RM.activities, ...G.activities];
  await step();
  // ---- THE WHOLE PLACE A TENTH BIGGER across the ground (the rooms, the furniture's footprint, the garden, the street), the heights left
  // as they are (2.4 m ceilings, 2.05 m doors, 0.9 m worktops): everything in the scene goes in one group, and every position the game
  // reads is scaled to match (and the ones it hands back are scaled back down where the plan's own numbers are used)
  { const world = new THREE.Group(); world.scale.set(SC, 1, SC); world.userData.still = true; for (const o of [...scene.children]) if (o !== skyRig) world.add(o); scene.add(world); world.updateMatrixWorld(true);
    const done = new Set(), sp = (o) => { if (!o || done.has(o)) return; done.add(o); if (typeof o.x === 'number') o.x *= SC; if (typeof o.z === 'number') o.z *= SC; for (const kk of ['x0', 'x1', 'z0', 'z1']) if (typeof o[kk] === 'number') o[kk] *= SC; };
    for (const b of room.blockers) sp(b); for (const c of room.colliders) { sp(c.min); sp(c.max); } for (const st of room.seats) sp(st); for (const v of room.spawns) sp(v); for (const f of room.fixedSpawns || []) sp(f.pos);
    sp(room.bounds); sp(room.start); sp(room.gardenStart); sp(room.lawn); sp(room.stash); for (const c of room.coats || []) sp(c); sp(room.tree); sp(room.drinks); sp(room.gate); sp(room.flingLane); sp(room.flingLawn);
    for (const z of Object.values(room.zones)) sp(z); for (const r of room.roamArea) sp(r); for (const a of room.activities) sp(a);
    sp(room.quiz.host); room.quiz.seats.forEach(sp); room.quiz.stand.forEach(sp); sp(room.quiz.tv); room.quiz.tv.w *= SC;
    room.dinner.seats.forEach(sp); sp(room.dinner.table); room.dinner.table.w *= SC; room.dinner.table.d *= SC;
    for (const v of Object.values(room.kitchen)) sp(v);
    const fA = room.floorAt, iA = room.indoors, rA = room.inRoam; room.floorAt = (x, z) => fA(x / SC, z / SC); room.indoors = (x, z) => iA(x / SC, z / SC); room.inRoam = rA;      // (roamArea's rects are scaled already)
    for (const b of [...(H.doorBlocks || []), ...C.late]) sp(b);
    room.nav = new NavGrid(room);
    // (the walking map's made again at the bigger scale, and its cells fall differently: anywhere that's now only reachable
    // corner-to-corner (the walking map never cuts a corner) is closed off too, so nobody's sent somewhere they can't get to)
    { const n = room.nav, seen = new Uint8Array(n.free.length), st = [n.nearestFree(room.start.x, room.start.z)]; seen[st[0]] = 1;
      while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
      let shut = 0; for (let m = 0; m < n.free.length; m++) if (n.free[m] && !seen[m]) { const c = n.center(m); room.blockers.push({ x0: c.x - 0.01, x1: c.x + 0.01, z0: c.y - 0.01, z1: c.y + 0.01, y1: 0.01, pocket: true, soft: true }); shut++; }
      if (shut) room.nav = new NavGrid(room); room.navShut2 = shut; }
    // THE GARDEN ROOM IS A ROOM OF ITS OWN: a straight line out through its glazed screen (the double doors) or Grandad's door, or
    // into either doorway from inside, is never 'clear'. The whole family sent in there gather round inside it: they used to take the
    // free spots up to 2 m from the gathering place, straight out through the doorway or in it, and stood in the doorway or just the
    // other side of the screen, in everyone's way. (A route still goes through: it keeps the waypoints either side, so they walk
    // through the doorway square)
    { const n = room.nav, clear0 = n.clear.bind(n), zs = ZDN * SC, xs = XDK * SC, gx0 = W * SC - 0.3, gz0 = ZPN * SC - 0.3;
      const cut = (a, b, ax, v, lo, hi) => { const pa = ax === 'z' ? a.y : a.x, pb = ax === 'z' ? b.y : b.x; if ((pa - v) * (pb - v) >= 0) return false; const t = (v - pa) / (pb - pa), u = ax === 'z' ? a.x + (b.x - a.x) * t : a.y + (b.y - a.y) * t; return u > lo && u < hi; };
      n.clear = (a, b) => { for (const v of [zs, zs - 0.4]) if (cut(a, b, 'z', v, gx0, xs + 0.3)) return false;
        for (const v of [xs, xs - 0.4]) if (cut(a, b, 'x', v, gz0, zs)) return false;
        return clear0(a, b); }; }
    for (const z of Object.values(room.zones)) { const c = room.nav.nearestFree((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2); if (c >= 0) { const v = room.nav.center(c); z.spot = { x: v.x, z: v.y }; } }      // (where the dev panel's PLACES land you: the clear floor nearest each zone's middle, not in the dining table)
    room.blockers.push(...(H.doorBlocks || []), ...C.late); const tsp = room.nav.sampleSpots(160).filter(q => room.inRoam(q.x, q.y)); room.tommySpots = (tsp.length >= 6 ? tsp : room.nav.sampleSpots(400).filter(q => room.inRoam(q.x, q.y))).slice(0, 40);
    room.scale = SC; G.scale = SC; room.world = world; }
  await step();
  // ---- ANCHORS for the little details (js/xmas/details*.js): named places, all in world coordinates (after the 1.1 scale)
  { const P = (x, y, z) => ({ x: x * SC, y, z: z * SC }), seg = (r) => ({ a: P(...r.a), b: P(...r.b), out: r.out ? { x: r.out[0], z: r.out[1] } : undefined }), wp = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
    const st = RM.sinkTap, ct = RM.coffee, A = room.anchors = {};
    A.curtains = (RM.curtains || []).map(c => { const p = wp(c.mesh); return { mesh: c.mesh, x: p.x, y: p.y, z: p.z, w: c.w * SC, h: c.h }; });      // (each hangs from its top: sway mesh.rotation)
    if (st) { const sp2 = P(...st.spout); A.sinkTap = { cx: st.cx * SC, cz: st.cz * SC, x0: (st.cx - st.rx) * SC, x1: (st.cx + st.rx) * SC, z0: (st.cz - st.rz) * SC, z1: (st.cz + st.rz) * SC, y: st.bowlY, top: st.top, bowlY: st.bowlY, tap: P(...st.tap), spout: { ...sp2, floorY: st.bowlY } }; }
    if (ct) A.coffeeTable = { x0: ct.x0 * SC, x1: ct.x1 * SC, z0: ct.z0 * SC, z1: ct.z1 * SC, y: ct.y, cx: (ct.x0 + ct.x1) / 2 * SC, cz: (ct.z0 + ct.z1) / 2 * SC };
    { const fc = (D.front.a0 + D.front.a1) / 2; A.frontDoor = { x: fc * SC, z: ZF * SC, w: (D.front.a1 - D.front.a0) * SC, nx: 0, nz: 1, inX: 0, inZ: -1, y: 0, yOut: H.frontStep ? H.frontStep.h : 0, found: true, letterbox: P(fc, 1.0, ZF + 0.05) }; }
    { const bc = (D.back.a0 + D.back.a1) / 2; A.backDoor = { x: bc * SC, z: ZN * SC, w: (D.back.a1 - D.back.a0) * SC, nx: 0, nz: -1, inX: 0, inZ: 1, y: 0, yOut: DECKH, found: true }; }
    const INSIDE = { liv: -1, bath: -1, study: -1, sink: 1, ens: 1, nan: 1, bed2: -1 };      // (which side of each window's plane is the room)
    A.windows = Object.entries(WIN).map(([name, o]) => { const s2 = INSIDE[name] ?? 1, m = (o.a0 + o.a1) / 2, c = o.ax === 'x' ? P(m, (o.y0 + o.y1) / 2, o.c) : P(o.c, (o.y0 + o.y1) / 2, m);
      return { name, c, w: (o.a1 - o.a0) * SC, h: o.y1 - o.y0, y0: o.y0, y1: o.y1, u: o.ax === 'x' ? { x: 1, z: 0 } : { x: 0, z: 1 }, n: o.ax === 'x' ? { x: 0, z: s2 } : { x: s2, z: 0 } }; });      // (n points into the room)
    A.chimneys = []; A.aerial = H.aerial ? P(H.aerial.x, H.aerial.y, H.aerial.z) : null;
    A.ridges = (H.ridges || []).map(seg); A.eaves = (H.eaves || []).map(seg);      // (the gutters: a and b at the gutter's height, out = which way is outside)
    A.radiators = (H.wallItems || []).filter(w => w.name === 'radiator').map(w => { const m = (w.a0 + w.a1) / 2, f = w.f + w.dir * 0.08; return { ...(w.ax === 'x' ? P(m, (w.y0 + w.y1) / 2, f) : P(f, (w.y0 + w.y1) / 2, m)), w: (w.a1 - w.a0) * SC, y0: w.y0, y1: w.y1, n: w.ax === 'x' ? { x: 0, z: w.dir } : { x: w.dir, z: 0 } }; });
    A.deck = { hangs: (G.hangs || []).map(h => P(...h)), x0: XDK * SC, x1: 0.04 * SC, z0: ZPN * SC, z1: ZN * SC, y: DECKH };
    A.neighbourGardens = [[-14, -13], [-11.5, -11], [-16, -14.5], [12, -13], [15.5, -11.5], [13.5, -14.8]].map(([x, z]) => P(x, 0, z)).filter(p => !(room.flingLane && p.z > room.flingLane.z0 - 1.6 && p.z < room.flingLane.z0 + 1.6 && p.x > 0));
    // places the little details must leave alone: the back door's fly screen and the front door (world coordinates)
    A.noDetail = [[D.back.a0 - 0.1, D.back.a1 + 0.1, ZN - 0.35, ZN + 0.35], [D.front.a0 - 0.1, D.front.a1 + 0.1, ZF - 0.35, ZF + 0.35]].map(([x0, x1, z0, z1]) => ({ x0: x0 * SC, x1: x1 * SC, z0: z0 * SC, z1: z1 * SC, y0: 0, y1: 2.2, why: 'a doorway' }));
    for (const b of RM.noDetail || []) A.noDetail.push({ x0: b.x0 * SC, x1: b.x1 * SC, z0: b.z0 * SC, z1: b.z1 * SC, y0: b.y0, y1: b.y1, why: b.y1 - b.y0 < 0.5 ? 'the sideboard (the memorial photos)' : 'inside a fridge (it has real things in it)' });
    if (ct) { const cx = (ct.x0 + ct.x1) / 2 * SC, cz = (ct.z0 + ct.z1) / 2 * SC; A.pie = { cx: cx - 0.01, cz: cz + 0.13, y: ct.y, nx: cx - 0.02, nz: cz - 0.04, ry: 0.3 }; A.noDetail.push({ x0: cx - 0.1, x1: cx + 0.08, z0: cz - 0.09, z1: cz + 0.22, y0: ct.y - 0.02, y1: ct.y + 0.25, why: 'the mince pie nobody\'s to eat' }); }      // (extras/mincepie.js)
    A.kettle = RM.kettleMesh ? looseList.find(e => e.mesh === RM.kettleMesh) || null : null; }
  await step();
  for (const e of looseList) if (/^(Max|Archie|Grandad)$/.test(e.name)) e.keepsake = true;      // (the memorial frames: PLACE, never thrown; they go back home)
  room.loose = looseList;
  wireDoors(room, [...(H.doors || []), ...(RM.doors || []), ...(G.doors || [])]);
  for (const d of room.doors) if (!(d instanceof CabDoor) && !(d instanceof SlideDrawer) && !(d instanceof LidHinge)) d.group.traverse(o => { if (o.isMesh) o.frustumCulled = false; });      // (the big doors: never culled once they swing)
  for (const d of room.doors) { const f0 = d.follow.bind(d); d.follow = (p) => f0({ x: p.x / SC, y: p.y, z: p.z / SC }); }   // (a hand in VR is in world space; the door's hinge is in the scaled group's)
  // (for the overlap audit: ?audit=1 records where every solid box came from)
      // (the fridge's door, Grandad's shed door: tap them, or grab them in VR)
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
  for (let i = 0; i < 70; i++) { const x = r() * W, y = H * (0.35 + r() * 0.55), w = 30 + r() * 90, h = 4 + r() * 10 * (y / H); const gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, `rgba(255,252,248,${0.25 + r() * 0.35})`); gr.addColorStop(1, 'rgba(255,252,248,0)'); g.fillStyle = gr; for (const at of [x - W, x, x + W]) { g.save(); g.translate(at, y); g.scale(1, h / w); g.beginPath(); g.arc(0, 0, w, 0, 7); g.fill(); g.restore(); } }      // (the strip goes all the way round the sky: a cloud over its end carries on at the start)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
