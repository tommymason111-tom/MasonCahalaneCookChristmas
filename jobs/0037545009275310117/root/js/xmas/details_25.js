// LITTLE DETAILS: THE FIRST TWENTY-FIVE (details_25b.js has 14 to 25)
//   1  steam off the tea (the mugs about the house, and whatever mug someone's sipping from) and off the turkey
//   2  the tree's lights: seven patterns, from the controller box on the floor by the plug (tap it)
//   3  crumbs left where someone eats; Karen comes over with her dustpan and brush
//   4  Teddy's tail goes faster when Lisa's near
//   5  condensation on the windows (misting at the edges, beads and runs; more at night and by the cooking)
//   6  the dripping tap Paul "fixed" (string round it, a tag, a note): a drop forms, falls, ripples, ticks
//   7  footprints on the lawn: frost prints (or dewy ones) where anyone walks, Teddy's paws too
//   8  the fridge's hum, and its light coming on when it's opened
//   9  wrapping paper on the floor after the presents: crumpled balls (they roll when kicked), torn sheets, ribbons, bows
//  10  mobile phones on the side buzzing with messages: they shiver on the surface and light up
//  11  tea rings on the coffee table
//  12  Nan's mantel clock chiming the quarters and the hour (Tewkes), the carriage clock at Sandy Bay
//  13  chocolate wrappers piling up next to Nan
import * as THREE from 'three';
import * as things from '../things.js';
import { later } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { quadGeo, clamp, smooth, TAU, rng, ownTex } from './details_core.js';
import { steamer } from './details_fx.js';
import { looseBy, worldPos, coffeeTable, sinkTap, windowPanes, inZone, wallsAround, tableTop } from './details_find.js';
import { HABITS } from './habits.js';

const _feet = [];
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _c = new THREE.Color(), _s = new THREE.Vector3(1, 1, 1);
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

export function build25(D, run) {
  run('R1', 'steam off the tea and the turkey', () => steam(D));
  run('R2', "the tree's lights and their switch", () => treeLights(D));
  run('R3', 'crumbs and Karen tidying', () => crumbsKaren(D));
  run('R4', "Teddy's tail and Lisa", () => teddyTail(D));
  run('R5', 'condensation on the windows', () => condensation(D));
  run('R6', 'the dripping tap Paul fixed', () => drippingTap(D));
  run('R7', 'footprints on the lawn', () => footprints(D));
  run('R8', 'the fridge hum and light', () => fridges(D));
  run('R9', 'wrapping paper on the floor', () => wrapping(D));
  run('R10', 'phones buzzing on the side', () => phones(D));
  run('R11', 'tea rings on the coffee table', () => teaRings(D));
  run('R12', 'the clocks chiming', () => clocks(D));
  run('R13', 'chocolate wrappers by Nan', () => wrappers(D));
}

// ---------------------------------------------------------------- shared little bits
export function floorY(D, x, z) { return (D.room.floorAt ? D.room.floorAt(x, z) : 0) || 0; }
export function put(D, b, x, y, z, ry = 0) { b.out(x, y, z, ry); D.statics.add(b); if (!D.lastPos) D.lastPos = [x, y, z]; }
export function obj(D, b, x, y, z, ry = 0, far = 10) { if (!D.lastPos) D.lastPos = [x, y, z]; const g = b.mesh(D.atlas); g.position.set(x, y, z); g.rotation.y = ry; D.scene.add(g); if (far) D.culls.push({ o: g, r2: far * far, ind: D.room.indoors(x, z) }); return g; }      // (a little thing: not drawn from further than far metres)
export function toast(D, msg, s = 4) { const h = D.game.hud; if (h && h.toast) h.toast(msg, s); }
export function who(D, id) { return (D.game.cast || []).find(c => c.id === id) || null; }
// printed things: a rect in the atlas drawn by fn(g, w, h)
export const print = (D, w, h, fn) => D.atlas.rect(w, h, fn);
export function textCard(D, text, { w = 256, h = 128, bg = '#fffbe8', fg = '#222', font = 'bold 34px Arial', border = null, hand = false, lines = null, pad = 14 } = {}) {
  return print(D, w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);      // (bg null: only the words, over something modelled)
    if (border) { g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = parseInt(font.match(/(\d+)px/)[1]); const fam = hand ? '"Comic Sans MS", "Segoe Print", cursive' : font.replace(/^.*?\d+px\s*/, '');
    const wt = font.startsWith('bold') ? 'bold ' : '';
    const words = String(text).split(' '); let L = lines;
    // (every size used to be tried from the biggest down with every word measured, and each size is a fresh set of letters for the page to get ready: a few of these were most of a picture each. Now the words are measured once, and a size they're
    // nowhere near fitting at is passed over)
    const s0 = size; g.font = wt + s0 + 'px ' + fam; const W = words.map(wd => g.measureText(wd).width), gap = g.measureText(' ').width, no = (s) => { const k = s / s0 * 0.96, most = w - pad * 2; let n = 1, x = W[0] * k; for (let i = 1; i < W.length; i++) { const q = x + (gap + W[i]) * k; if (q > most && x) { n++; x = W[i] * k; } else x = q; } return n * s * 1.15 > h - pad * 2; };
    for (; size > 10; size -= 2) { if (size > 12 && no(size)) continue; g.font = wt + size + 'px ' + fam; L = []; let cur = ''; for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > w - pad * 2 && cur) { L.push(cur); cur = wd; } else cur = t; } L.push(cur); if (L.length * size * 1.15 <= h - pad * 2) break; }
    L.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 1.15));
  });
}
// the camera's world position, for "is anyone looking" checks
const near = (D, p, r) => D.cam.distanceToSquared(p) < r * r;

// ================================================================ 1. STEAM
function steam(D) {
  const P = D.puffs; let n = 0;
  // the mugs about the house (loose props: they can be picked up and carried, the steam goes with them)
  const mugs = looseBy(D.room, /mug/i);
  for (const l of mugs) {
    const m = l.mesh; if (!m) continue; const hy = new THREE.Box3().setFromObject(m).max.y - worldPos(m, _v).y;      // (the mug's rim above its centre)
    const ph = Math.random() * 100, hot = () => 0.55 + 0.45 * Math.sin(D.t * 0.05 + ph);      // (topped up now and then: some hotter than others)
    const em = steamer(P, (v) => worldPos(m, v).add(_w.set(0, hy + 0.01, 0)), { rate: 2.2, hot, size: 0.8, spread: 0.03, alpha: 0.13 });
    const at = worldPos(m, new THREE.Vector3());
    const u = D.tick((dt) => { em(dt, true); worldPos(m, u.pos); }, at, 6); n++;
  }
  // whoever's having a sip (their mug in their hand)
  const cast = D.game.cast || [];
  const sip = steamer(P, (v) => { for (const c of cast) { const mg = c.props && c.props.mug; if (mg && mg.visible) return v.copy(mg.position).add(_w.set(0, 0.06, 0)); } return null; }, { rate: 3, size: 0.8, alpha: 0.14 });
  D.tick((dt) => sip(dt, true));
  // THE TURKEY: a roast on its platter on the dinner table (or the kitchen side), carved a bit, steaming
  const dt0 = D.room.dinner && D.room.dinner.table, kc = D.room.kitchen && (D.room.kitchen.island || D.room.kitchen.counter);
  let spot = null; const opts = { rad: 0.6, notFloor: true, turns: true };
  if (dt0) spot = D.map.place(dt0.x, dt0.z, 0.42, 0.3, 0.3, opts);
  if (!spot && kc) spot = D.map.place(kc.x, kc.z, 0.42, 0.3, 0.3, { ...opts, rad: 1.2 });
  if (spot) {
    const b = D.builder();
    turkeyModel(b);
    put(D, b, spot.x, spot.y, spot.z, spot.ry);
    const ph = Math.random() * 10;
    const em = steamer(P, (v) => v.set(spot.x + (Math.random() - 0.5) * 0.12, spot.y + 0.17, spot.z + (Math.random() - 0.5) * 0.08), { rate: 4, size: 1.6, spread: 0.08, life: 3, alpha: 0.12, hot: () => 0.7 + 0.3 * Math.sin(D.t * 0.3 + ph) });
    D.tick((dt) => em(dt, true), new THREE.Vector3(spot.x, spot.y, spot.z), 8);
    D.turkey = spot; n++;
  }
  return n ? true : 'no mugs and nowhere for the turkey';
}
export function turkeyModel(b) {
  // the platter (white, a gold rim), the bird: a golden body, the drumsticks with paper frills, a bit carved off the breast,
  // roast potatoes round it and sprigs of rosemary
  if (b.thing('turkey', [0, 0, 0], [0, 0, 0], 1.1)) return;
  b.cyl(0.2, 0.18, 0.018, 0, 0.009, 0, 0xf6f4ee, 28, [0, 0, 0]).geo(new THREE.TorusGeometry(0.19, 0.006, 6, 32), 0xd4af37, [0, 0.018, 0], [Math.PI / 2, 0, 0]);
  b.geo(new THREE.SphereGeometry(0.1, 16, 12), 0xb8692a, [0, 0.085, 0], [0, 0, 0], [1.2, 0.72, 0.95]);
  b.geo(new THREE.SphereGeometry(0.06, 12, 8), 0xc77a33, [0, 0.12, 0.03], [0, 0, 0], [1.3, 0.7, 1.1]);
  b.geo(new THREE.BoxGeometry(0.07, 0.004, 0.05), 0xf2e2c4, [0.035, 0.155, 0.04], [0, 0, -0.5]);            // carved: the pale meat showing
  for (const s of [-1, 1]) {
    b.geo(new THREE.SphereGeometry(0.035, 10, 8), 0xa85a22, [s * 0.1, 0.06, 0.06], [0, 0, 0], [1, 0.9, 1.5]);
    b.geo(new THREE.CylinderGeometry(0.008, 0.01, 0.06, 6), 0xf2e6d0, [s * 0.12, 0.07, 0.115], [Math.PI / 2.4, 0, 0]);
    b.geo(new THREE.CylinderGeometry(0.014, 0.008, 0.02, 8, 1, true), 0xffffff, [s * 0.122, 0.078, 0.145], [Math.PI / 2.4, 0, 0]);
  }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = 0.155; b.geo(new THREE.DodecahedronGeometry(0.022, 0), i % 3 ? 0xd9a441 : 0xc98a2a, [Math.cos(a) * r, 0.03, Math.sin(a) * r * 0.75], [i, i * 2, 0], [1.2, 0.8, 1]); }
  for (let i = 0; i < 4; i++) b.geo(new THREE.ConeGeometry(0.004, 0.05, 4), 0x3a6a2a, [-0.13 + i * 0.03, 0.024, -0.1], [Math.PI / 2, 0, 0.3 * i]);
}

// ================================================================ 2. THE TREE'S LIGHTS
const MODES = ['STEADY', 'TWINKLE', 'CHASE', 'SLOW GLOW', 'FLASH', 'WAVES', 'OFF'];
function* treeLights(D) {
  const T = D.room.tree; if (!T) return 'no tree';
  const bulbs = [], halos = [], M4 = new THREE.Matrix4(), V = new THREE.Vector3();
  const all = []; D.scene.traverse(o => { if (o.isMesh && (o.isInstancedMesh || (o.geometry && o.geometry.isInstancedBufferGeometry))) all.push(o); });
  for (const o of all) { yield 1;
    if (o.isInstancedMesh && o.instanceColor && !o.userData.details && !o.userData.lampBalls) { o.updateWorldMatrix(true, false);
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);
        if (Math.hypot(V.x - T.x, V.z - T.z) < 1.0 && V.y < 3.6) { const c = new THREE.Color(); o.getColorAt(i, c); bulbs.push({ m: o, i, c, y: V.y, a: Math.atan2(V.z - T.z, V.x - T.x) }); } } }
    const g = o.geometry; if (o.isMesh && g && g.isInstancedBufferGeometry && g.attributes.iPos && g.attributes.iColor && o.material.uniforms && o.material.uniforms.uFlat && o.material.uniforms.uFlat.value === 0) { o.updateWorldMatrix(true, false);
      const P = g.attributes.iPos, C = g.attributes.iColor;
      for (let i = 0; i < g.instanceCount; i++) { if (g.attributes.iTo && g.attributes.iTo.getW(i) !== 1) continue; V.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(o.matrixWorld); if (Math.hypot(V.x - T.x, V.z - T.z) < 1.0 && V.y < 3.6) halos.push({ g, i, c: [C.getX(i), C.getY(i), C.getZ(i)], y: V.y }); } }
  }
  yield 1; if (bulbs.length < 10) return 'no bulbs found on the tree';
  bulbs.sort((a, b) => a.y - b.y); const y0 = bulbs[0].y, y1 = bulbs[bulbs.length - 1].y;
  bulbs.forEach((b, k) => { b.k = k; b.u = (b.y - y0) / Math.max(0.1, y1 - y0); b.ph = Math.random() * TAU; b.half = k % 2; });
  let mode = D.place === 'tewkes' ? 1 : 0, ledT = 0; const meshes = new Set(bulbs.map(b => b.m)), hg = new Set(halos.map(h => h.g));
  const spans = [...hg].map(g => { const I = halos.filter(h => h.g === g).map(h => h.i), a = Math.min(...I); return { a: g.attributes.iColor, r: {}, s: a * 3, n: (Math.max(...I) - a + 1) * 3 }; });      // (only the tree's own are sent to the chip again, not every light in the house)
  const bright = (b, t) => {
    switch (MODES[mode]) {
      case 'STEADY': return 1;
      case 'TWINKLE': return 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.3 + b.ph * 3)) ** 2;
      case 'CHASE': { const p = ((b.k / 3 - t * 9) % 6 + 6) % 6; return p < 2 ? 1 : 0.12; }
      case 'SLOW GLOW': return 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(t * 1.2));
      case 'FLASH': return (Math.floor(t * 2.5) % 2 === b.half) ? 1 : 0.05;
      case 'WAVES': return 0.1 + 0.9 * Math.max(0, Math.sin(b.u * 9 - t * 3.5));
      default: return 0.03;
    }
  };
  let dirty = true, skip = 0;
  const apply = (t) => {
    const still = MODES[mode] === 'STEADY' || MODES[mode] === 'OFF'; if (still && !dirty) return; if (!still && (skip++ % 2)) return; dirty = false;      // (a steady pattern's written once; a moving one 30 times a second)
    let sum = 0;
    for (let i = 0; i < bulbs.length; i++) { const b = bulbs[i], k = bright(b, t), a = b.m.instanceColor.array, o = b.i * 3; sum += k; a[o] = b.c.r * k; a[o + 1] = b.c.g * k; a[o + 2] = b.c.b * k; }      // (straight into the list: what setColorAt does)
    for (let i = 0; i < meshes.length; i++) meshes[i].instanceColor.needsUpdate = true;
    const avg = sum / bulbs.length;
    for (let i = 0; i < halos.length; i++) { const h = halos[i], a = h.g.attributes.iColor.array, o = h.i * 3; a[o] = h.c[0] * avg; a[o + 1] = h.c[1] * avg; a[o + 2] = h.c[2] * avg; }
    for (const q of spans) { q.r.start = q.s; q.r.count = q.n; if (!q.a.updateRanges.includes(q.r)) q.a.updateRanges.push(q.r); q.a.needsUpdate = true; }
    D.treeGlow = avg;
  };
  // (Tewkes twinkles its whole house of fairy lights itself: the tree's are left to us)
  const fl = D.room.fairyLights;
  if (fl && fl.update) { const base = fl.update.bind(fl); fl.update = (t) => { const k = fl._t; base(t); if (fl._t % 3 === 0 && fl._t !== k) dirty = true; apply(D.t); }; }
  D.tick(() => { if (!fl || !fl.update) apply(D.t); }, new THREE.Vector3(T.x, 1.2, T.z), 22);
  D.treeMode = () => MODES[mode];
  yield 1;
  // THE PLUG AND THE CONTROLLER: a double socket on the wall nearest the tree, the plug in it, the flex down to the
  // floor and the little controller box (8 FUNCTIONS, a button, a red light) lying by the pot
  const fy = floorY(D, T.x, T.z);
  const walls = wallsAround(D, T.x, fy + 0.32, T.z, 2.2).sort((a, b) => a.d - b.d);
  let sock = null;
  const tIn = D.room.indoors(T.x, T.z);
  for (const w of walls) { const tx = -w.nz, tz = w.nx;
    for (const off of [0.75, -0.75, 1.0, -1.0, 0.55, -0.55, 1.3, -1.3]) { const hx = w.x + tx * off, hz = w.z + tz * off; const h = D.map.wallRay(hx + w.nx * 0.3, fy + 0.32, hz + w.nz * 0.3, -w.nx, -w.nz, 0.8); if (!h || D.room.indoors(h.x + h.nx * 0.15, h.z + h.nz * 0.15) !== tIn) continue;
      if (D.map.wallClear(h, 0.09, fy + 0.26, fy + 0.38, 0.06)) { sock = h; break; } }
    if (sock) break; }
  yield 1; const b = D.builder(); let box = null;
  if (sock) {
    const ry = Math.atan2(sock.nx, sock.nz), sy = fy + 0.32;
    if (!b.thing('xd-socket')) { b.box(0.146, 0.086, 0.01, 0, 0, 0.005, 0xf6f6f2);
    for (const s of [-1, 1]) { b.box(0.012, 0.018, 0.004, s * 0.045, 0.022, 0.012, 0xffffff); b.box(0.008, 0.006, 0.003, s * 0.045, 0.026, 0.0145, 0xd03030); for (const [px, py] of [[-0.012, -0.01], [0.012, -0.01], [0, 0.006]]) b.box(0.006, 0.004, 0.002, s * 0.045 + px, py - 0.01, 0.011, 0x222222); }
    b.box(0.05, 0.05, 0.03, -0.035, -0.012, 0.025, 0x1c1c1c); b.box(0.02, 0.012, 0.012, -0.035, -0.042, 0.03, 0x1c1c1c); }         // the plug (black), its cable grip
    put(D, b, sock.x, sy, sock.z, ry);
    // the flex: down the wall from the plug to the skirting, then across the floor to the controller and on to the pot
    const tx = Math.cos(ry), tz = -Math.sin(ry), off = things.has('xd-socket') ? 0.0207 : 0.03, px = sock.x + tx * -0.036 + sock.nx * off, pz = sock.z + tz * -0.036 + sock.nz * off;
    const toTree = Math.atan2(T.z - pz, T.x - px), dT = Math.hypot(T.x - px, T.z - pz);
    const bx = px + Math.cos(toTree) * Math.min(0.5, dT * 0.5), bz = pz + Math.sin(toTree) * Math.min(0.5, dT * 0.5);
    const spot0 = D.map.place(bx, bz, 0.12, 0.07, 0.05, { rad: 0.35, floorOnly: true, ry: toTree });
    const spot = spot0 || D.map.place(px + sock.nx * 0.12, pz + sock.nz * 0.12, 0.12, 0.07, 0.05, { rad: 0.45, floorOnly: true, ry: toTree });      // (else on the floor by the socket)
    const cx = spot ? spot.x : bx, cz = spot ? spot.z : bz, cy = spot ? spot.y : fy;
    const potR = 0.26, ex = T.x - Math.cos(toTree) * potR, ez = T.z - Math.sin(toTree) * potR;
    const pts = [new THREE.Vector3(px, sy - 0.05, pz), new THREE.Vector3(px, fy + 0.006, pz), new THREE.Vector3(cx, cy + 0.006, cz), new THREE.Vector3(ex, fy + 0.006, ez)];
    // (the last run, box to pot, only if it's clear floor all the way: otherwise it's tucked away behind the tree, not across the presents)
    const clearRun = (a, c) => { for (let t = 0; t <= 1; t += 0.05) { const i = D.map.idx(a.x + (c.x - a.x) * t, a.z + (c.z - a.z) * t); if (i < 0 || D.map.picked(i) || !D.map.isFloor(i)) return false; } return true; };
    if (!clearRun(pts[2], pts[3])) pts.pop(); if (pts.length > 2 && !clearRun(pts[1], pts[2]) && !spot) pts.pop();
    const flex = D.builder(); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1], L = a.distanceTo(c); if (L < 0.01) continue; const g = new THREE.CylinderGeometry(0.003, 0.003, L, 5); g.translate(0, L / 2, 0); g.applyQuaternion(_q.setFromUnitVectors(_w.set(0, 1, 0), _v.subVectors(c, a).normalize())); g.translate(a.x, a.y, a.z); flex.geo(g, 0x1a2a1a); }
    D.statics.add(flex);
    // the controller box: grey-green, a round button, its red light, "8 FUNCTIONS" printed on it
    const cb = D.builder(), real = cb.thing('xd-lights-box'); if (!real) { const lab = textCard(D, '8 FUNCTIONS  ·  MODE', { w: 192, h: 64, bg: '#3a4a3a', fg: '#e8f0e0', font: 'bold 22px Arial' });
    cb.box(0.11, 0.032, 0.065, 0, 0.016, 0, 0x2f3d30); cb.cyl(0.012, 0.013, 0.008, 0.03, 0.035, 0, 0xc8c8c0, 14); cb.flat(lab, 0.06, 0.02, -0.02, 0.0325, 0.012, 0); }
    box = obj(D, cb, cx, cy, cz, real ? -toTree : -toTree + Math.PI / 2);      // (the modelled one has the flex in at one end and out at the other)
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 })); led.position.set(0.03, 0.033, -0.02); box.add(led);
    D.tick((dt) => { ledT += dt; led.material.color.setHex(MODES[mode] === 'OFF' ? 0x300808 : (Math.sin(ledT * 6) > -0.2 ? 0xff2020 : 0x601010)); }, box.position, 8);
    const btn = new THREE.Vector3(cx, cy + 0.04, cz);
    D.taps.add({ pos: btn, r: 0.14, reach: 3, hand: 0.14, onTap: () => { mode = (mode + 1) % MODES.length; dirty = true; D.snd('click', btn, 0.7); box.children[0].position.y = -0.003; later(() => { box.children[0].position.y = 0; }, 140); toast(D, '🎄 Tree lights: ' + MODES[mode] + (MODES[mode] === 'OFF' ? ' (Nan won\'t like that)' : ''), 2.5); } });
  }
  return true;
}

// ================================================================ 3. CRUMBS (and Karen with her dustpan)
const CRUMB_N = 360;
function crumbsKaren(D) {
  const geo = new THREE.DodecahedronGeometry(0.0055, 0), im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial(), CRUMB_N);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.count = 0; im.userData.details = true; D.scene.add(im);
  const crumbs = []; const piles = [];      // crumb: { x, y, z, s, c, pile }; pile: { x, y, z, n, floor, t }
  const write = () => { let k = 0; for (const c of crumbs) { if (c.s <= 0.02) continue; _m.compose(_v.set(c.x, c.y, c.z), _q.setFromEuler(c.e), _w.setScalar(c.s)); im.setMatrixAt(k, _m); im.setColorAt(k, _c.setHex(c.c)); k++; }
    im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; };
  const HEX = new Map(), hex = (s) => { if (typeof s !== 'string') return new THREE.Color(s).getHex(); let h = HEX.get(s); if (h === undefined) { if (HEX.size > 300) HEX.clear(); HEX.set(s, h = new THREE.Color(s).getHex()); } return h; };      // (a colour's name read once, not for every crumb)
  const drop = (pos, cols) => {
    // where they land: the surface under the mouth (a table, a worktop, a plate, the floor), a little scatter
    const M = D.map, x0 = pos.x, z0 = pos.z; let landed = 0, pile = null;
    for (const p of piles) if (Math.hypot(p.x - x0, p.z - z0) < 0.35) pile = p;
    for (let k = 0; k < 9; k++) {
      const a = Math.random() * TAU, r = Math.random() * 0.13, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, i = M.idx(x, z); if (i < 0) continue;
      const y = M.top[i]; if (y > pos.y - 0.05 || M.wall[i]) continue;
      if (!pile) { pile = { x: x0, z: z0, y, n: 0, floor: M.isFloor(i), t: 0 }; piles.push(pile); }
      if (crumbs.length >= CRUMB_N) crumbs.shift();
      crumbs.push({ x, y: y + 0.003, z, s: 0.6 + Math.random() * 0.9, c: (cols && cols.length ? hex(cols[k % cols.length]) : 0xc8904a), e: new THREE.Euler(Math.random() * 3, Math.random() * 3, 0), pile }); pile.n++; landed++;
    }
    if (landed) write();
  };
  // every bite anyone takes: the game's crumb burst (main.js) is followed by a few that stay where they fall
  const cr = D.game.crumbs; if (cr && cr.burst) { const base = cr.burst.bind(cr); cr.burst = (pos, colors, count, speed, dir) => { base(pos, colors, count, speed, dir); try { if (colors && colors[0] !== '#ff3030') drop(pos, colors); } catch (e) {} }; }
  D.dropCrumbs = drop;
  // KAREN: when there are crumbs about and she's free, she goes and sees to them (the dustpan and brush for the floor,
  // a cloth for a table), and says something about it
  HABITS.dustpan = { dur: 6.5, who: ['karen'], pose(c, r, u, e, t) { const k = clamp(Math.min(u / 0.12, (1 - u) / 0.12), 0, 1) * e, sw = Math.sin(t * 9);
    c.stoopK = 0.85 * k; aimMix(r, 'uArmL', 0.15, -0.9, 0.4, k); aimMix(r, 'lArmL', 0.05, -0.75, 0.65, k); aimMix(r, 'uArmR', -0.2, -0.85, 0.45, k); aimMix(r, 'lArmR', -0.15 + 0.3 * sw, -0.8, 0.6, k); c.headExtra = { yaw: 0, pitch: 0.4 * k }; },
    end(c) { c.stoopK = 0; } };
  const pan = makeDustpan(D), brush = makeBrush(D); pan.visible = brush.visible = false;
  let job = null, cool = 20;
  D.tick((dt) => {
    const k = who(D, 'karen'), life = D.game.life; if (!k || !life) return;
    const live = piles.filter(p => p.n > 0);
    if (!job) { if ((cool -= dt) > 0 || !live.length || !life.ready(k)) return;
      if (k.seated) { life.release(k); k.nextMove = 6; cool = 2.5; return; }      // (up out of her seat first: she used to walk off still marked as sat down, and then took no notice of you, or a card held out to her)
      const p = live.sort((a, b) => Math.hypot(a.x - k.rag.root.x, a.z - k.rag.root.z) - Math.hypot(b.x - k.rag.root.x, b.z - k.rag.root.z))[0];
      if (Math.hypot(p.x - k.rag.root.x, p.z - k.rag.root.z) > 12) return;
      // stand beside it (on the floor, where she can get to)
      let tx = p.x, tz = p.z; const nav = D.room.nav; if (nav) { const ii = nav.nearestFree(p.x + 0.35, p.z); if (ii >= 0) { const c2 = nav.center(ii, new THREE.Vector2()); tx = c2.x; tz = c2.y; } }
      job = { p, t: 0, phase: 'go', tx, tz }; k.life = { k: 'tidy', until: (life.t || 0) + 40 }; k.nextMove = 40; k.goTo(tx, tz, 0.95);
      if (Math.random() < 0.7) k.say(pick(['Crumbs! Honestly. Plates, people.', 'Who\'s been eating over my clean floor?', 'Don\'t mind me. I\'ll just do it.', 'Every year. EVERY year.', 'I clean for a living, you know. I don\'t get Christmas off.']), 3);
      return; }
    if (!k.active && k.rag.mode === 'anim' && !k.down) { pan.visible = brush.visible = false; job = null; cool = 20; return; }      // (somebody wants her, a card or a game: the sweeping can wait)
    const p = job.p; job.t += dt;
    if (job.phase === 'go') { if (job.t > 25 || k.down) { job = null; cool = 30; k.life = { k: 'none' }; return; }
      if (k.state === 'idle' && Math.hypot(job.tx - k.rag.root.x, job.tz - k.rag.root.z) < 0.6) { k.faceYaw = Math.atan2(p.x - k.rag.root.x, p.z - k.rag.root.z); const H = life.habits; H.stop(k);
        job.phase = 'tidy'; job.t = 0; job.kind = p.floor ? 'dustpan' : 'wipe'; H.start(k, job.kind); D.snd(p.floor ? 'brush' : 'rustle', _v.set(p.x, p.y, p.z), 0.6); } return; }
    if (job.phase === 'tidy') {
      const H = k.habit; k.faceYaw = Math.atan2(p.x - k.rag.root.x, p.z - k.rag.root.z);
      if (job.kind === 'dustpan' && H && H.kind === 'dustpan') { pan.visible = brush.visible = true; k.rag.grip('lArmL', pan.position); k.rag.grip('lArmR', brush.position); pan.rotation.y = brush.rotation.y = k.rag.yaw; brush.rotation.z = Math.sin(D.t * 9) * 0.4; if (Math.random() < dt * 1.5) D.snd('brush', pan.position, 0.4); }
      // the crumbs go (swept toward her, then gone)
      for (const c of crumbs) if (c.pile === p && c.s > 0) { c.s = Math.max(0, c.s - dt * 0.25); c.x += (k.rag.root.x - c.x) * dt * 0.1; c.z += (k.rag.root.z - c.z) * dt * 0.1; }
      write();
      if (job.t > 6.6 || !H) { pan.visible = brush.visible = false; for (let i = crumbs.length - 1; i >= 0; i--) if (crumbs[i].pile === p) crumbs.splice(i, 1); p.n = 0; piles.splice(piles.indexOf(p), 1); write();
        if (Math.random() < 0.5) k.say(pick(['There. Was that so hard?', 'Spotless.', 'Right. Who wants a coaster?']), 2);
        job = null; cool = 25; k.life = { k: 'none' }; k.nextMove = 2; k.faceYaw = null; }
    }
  });
  return true;
}
function aimMix(r, n, x, y, z, e) { if (e <= 0.001) return; const p = r.pose[n]; _q.copy(p); r.aim(n, x, y, z); if (e < 0.999) p.copy(_q.slerp(p, e)); }
export { aimMix };
function makeDustpan(D) { const b = D.builder(); if (!b.thing('xd-dustpan', [0, -0.03, 0.09])) { b.box(0.2, 0.006, 0.17, 0, 0, 0.06, 0xd63a2a); b.box(0.2, 0.05, 0.006, 0, 0.025, -0.02, 0xd63a2a); for (const s of [-1, 1]) b.box(0.006, 0.04, 0.17, s * 0.1, 0.02, 0.06, 0xd63a2a); b.cyl(0.012, 0.012, 0.13, 0, 0.03, -0.09, 0xd63a2a, 8, [Math.PI / 2, 0, 0]); } const g = b.mesh(D.atlas); D.scene.add(g); return g; }
function makeBrush(D) { const b = D.builder(); if (!b.thing('xd-brush', [0, -0.012, 0.085])) { b.box(0.18, 0.025, 0.04, 0, 0, 0, 0x8a5a2a); b.box(0.17, 0.035, 0.035, 0, -0.03, 0, 0x2a2a2a); b.cyl(0.01, 0.01, 0.12, 0, 0.01, 0.08, 0x8a5a2a, 8, [Math.PI / 2, 0, 0]); } const g = b.mesh(D.atlas); D.scene.add(g); return g; }

// ================================================================ 4. TEDDY'S TAIL (faster with Lisa about)
function teddyTail(D) {
  const td = D.game.teddy; if (!td) return 'no Teddy';
  let k = 0, yipT = 10;
  D.tick((dt) => {
    const l = who(D, 'lisa'); if (!l) return;
    const d = Math.hypot(l.rag.root.x - td.x, l.rag.root.z - td.z), want = smooth(3.5, 1.0, d) * (td.carriedBy && td.carriedBy !== l ? 0 : 1);
    k += (want - k) * Math.min(1, dt * 2.5);
    if (k > 0.02) { td.wagPh = (td.wagPh || 0) + dt * 8 * k; td.wagK = Math.max(td.wagK || 0, 0.45 + 0.55 * k); }
    D.lisaWag = k;
    if (k > 0.8 && (yipT -= dt) < 0) { yipT = 25 + Math.random() * 30; if (td.headPos) { td.headPos(_v); D.snd('squeak', _v, 0.12); } }
  });
  return true;
}

// ================================================================ 5. CONDENSATION ON THE WINDOWS
function* condensation(D) {
  const panes = windowPanes(D); if (!panes.length) return 'no window glass found';
  const kz = D.room.zones && D.room.zones.kitchen;
  const pos = [], uv = [], sz = [], kit = [];
  for (const p of panes) {
    const c = p.c.clone().addScaledVector(p.n, 0.012), u = p.u, hw = p.w / 2 - 0.004, hh = p.h / 2 - 0.004;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    const k = kz && inZone(kz, c.x, c.z, -0.2) ? 1 : 0;
    for (const [a, b] of corners) { pos.push(c.x + u.x * a * hw, c.y + b * hh, c.z + u.z * a * hw); uv.push((a + 1) / 2, (b + 1) / 2); sz.push(p.w, p.h); kit.push(k); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aSize', new THREE.Float32BufferAttribute(sz, 2)); g.setAttribute('aKit', new THREE.Float32BufferAttribute(kit, 1));
  yield 1; const tex = yield* mistTex(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uMist: { value: 0.5 }, uKit: { value: 0 }, uT: { value: 0 }, map: { value: tex } },
    vertexShader: `attribute vec2 aSize; attribute float aKit; varying vec2 vUv; varying vec2 vSz; varying float vK; void main() { vUv = uv; vSz = aSize; vK = aKit; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uMist, uKit, uT; uniform sampler2D map; varying vec2 vUv; varying vec2 vSz; varying float vK;
      void main() { vec2 m = vUv * vSz; vec2 e = min(m, vSz - m); float ed = min(e.x, e.y * 1.25 + (1.0 - vUv.y) * 0.0);
        float bottom = (1.0 - smoothstep(0.0, 0.32, m.y)) * 0.6;
        float k = uMist + vK * uKit;
        float edge = 1.0 - smoothstep(0.02, 0.05 + 0.2 * k, ed + (texture2D(map, m * 0.9).g - 0.5) * 0.06);
        float mist = clamp(max(edge, bottom * k) * k, 0.0, 1.0);
        vec4 t = texture2D(map, m * vec2(1.6, 1.0) + vec2(0.0, 0.0));
        float beads = t.r * smoothstep(0.1, 0.6, mist + 0.2);
        float run = t.b * smoothstep(0.15, 0.5, k) * step(0.5, fract(m.x * 1.7 + 0.13)) * (1.0 - smoothstep(0.0, 0.6, m.y * 0.6));
        float a = mist * 0.42 + beads * 0.25 - run * 0.25;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vec3(0.93, 0.95, 0.97) + beads * 0.05, clamp(a, 0.0, 0.6));
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 4; mesh.userData.details = true; D.scene.add(mesh);
  D.tick(() => { const h = D.hour(); const night = h >= 16 || h < 8 ? 1 : h >= 15 ? h - 15 : h < 9 ? 9 - h : 0; mat.uniforms.uMist.value = 0.4 + 0.5 * night + (D.mistBoost || 0) * 0.3; mat.uniforms.uKit.value = 0.25 + (D.kettleSteam || 0) * 0.5; });
  D.panes = panes;
  return true;
}
// (a few lines of it at a time: every yield is somewhere it can stop for the next picture. The long loops are functions of their own: the browser never gets one quick inside something that stops and starts)
const mistRow = (cloud, across, at, down, by) => { for (let i = 0; i < across.length; i++) cloud[at + i] += (across[i] * down * 0.5 + 0.5) / by; }, mistOn = (d, cloud) => { for (let k = 0; k < cloud.length; k++) { d[k * 4 + 1] = Math.min(255, cloud[k] * 120); d[k * 4 + 3] = 255; } };
const mistBead = (d, w, h, x, y, r) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const dd = Math.hypot(i, j); if (dd > r) continue; const k = (((y + j + h) % h) * w + ((x + i + w) % w)) * 4; d[k] = Math.max(d[k], 255 * (1 - dd / r)); } };
function* mistTex() {
  // r: beads of water; g: soft cloudy noise; b: runs (thin streaks where a bead ran down)
  let g; const w = 256, h = 256, t = ownTex(w, h, (q) => { g = q; });
  {
    const img = g.createImageData(w, h), d = img.data, R = rng(77);
    const cloud = new Float32Array(w * h), across = new Float64Array(w); for (let o = 0; o < 4; o++) { const s = 4 << o; for (let i = 0; i < w; i++) across[i] = Math.sin(i / w * TAU * s * (0.7 + o * 0.2) + o); for (let j = 0; j < h; j++) { if (j % 64 === 63) yield 1; mistRow(cloud, across, j * w, Math.cos(j / h * TAU * s + o * 2), o + 1.5); } }
    yield 1; mistOn(d, cloud);
    for (let n = 0; n < 900; n++) { if (n % 150 === 0) yield 1; const x = R() * w | 0, y = R() * h | 0, r = 1 + R() * 2.2; mistBead(d, w, h, x, y, r); }
    for (let n = 0; n < 26; n++) { const x = R() * w | 0, y0 = R() * h | 0, L = 20 + R() * 80; for (let j = 0; j < L; j++) { const k = (((y0 + j) % h) * w + ((x + Math.round(Math.sin(j * 0.2) * 1.2) + w) % w)) * 4; d[k + 2] = 255; } }
    yield 1; g.putImageData(img, 0, 0);
  }
  return t;
}

// ================================================================ 6. THE DRIPPING TAP (Paul fixed it)
function* drippingTap(D) {
  const s = sinkTap(D); if (!s) return 'no kitchen sink found';
  if (!s.spout) return 'no tap found over the sink'; yield 1;
  const sp = s.spout, P = new THREE.Vector3(sp.x, sp.y - 0.004, sp.z), bottom = sp.floorY + 0.004;
  D.sink = s; if (s.x0 != null && s.x1 - s.x0 < 0.8) D.map.mark((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, s.x1 - s.x0 + 0.1, s.z1 - s.z0 + 0.1); else D.map.mark(sp.x, sp.z, 1.2, 1.2);      // (the bowl (and the drainer, if we don't know where it is): nothing's put down in the sink)
  // the drop (forms, swells, falls) and the ripple where it lands
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshPhongMaterial({ color: 0xcfe6f5, transparent: true, opacity: 0.75, shininess: 120, specular: 0xffffff }));
  drop.position.copy(P); D.scene.add(drop);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(P.x, bottom, P.z); ring.scale.setScalar(0.001); D.scene.add(ring);
  const ring2 = ring.clone(); ring2.material = ring.material.clone(); D.scene.add(ring2);
  let st = 'form', t = 0, v = 0, rt = 9;
  D.tick((dt) => {
    const on = !!(D.game.taps && D.game.taps.on('the kitchen')); if (drop.visible === on) { drop.visible = ring.visible = ring2.visible = !on; st = 'form'; t = -1.5; drop.position.copy(P); drop.scale.setScalar(0.4); } if (on) return;      // (it's running: taps.js)
    t += dt;
    if (st === 'form') { const k = Math.min(1, t / 3.2); drop.scale.set(0.4 + k * 0.6, 0.4 + k * 1.0, 0.4 + k * 0.6); drop.position.set(P.x, P.y - 0.004 - k * 0.004, P.z); if (t > 3.2 + Math.random() * 0.8) { st = 'fall'; t = 0; v = 0; } }
    else if (st === 'fall') { v += 9.8 * dt; drop.position.y -= v * dt; drop.scale.set(0.8, 1.6, 0.8); if (drop.position.y <= bottom + 0.004) { st = 'form'; t = 0; drop.position.copy(P); drop.scale.setScalar(0.4); D.snd('drip', _v.set(P.x, bottom, P.z), 0.55); rt = 0; } }
    rt += dt; const a = Math.min(1, rt / 0.8);
    ring.scale.setScalar(0.004 + a * 0.05); ring.material.opacity = 0.5 * (1 - a); ring2.scale.setScalar(0.002 + Math.max(0, a - 0.25) * 0.05); ring2.material.opacity = 0.35 * (1 - a);
  }, P, 7);
  yield 1;
  // PAUL'S FIX: garden string wound round the tap's neck, a brown luggage tag on it, and his note on the side
  const tp = s.tap || { x: sp.x, z: sp.z, y: sp.y + 0.06 }, b = D.builder();
  const nx = tp.x, nz = tp.z, ny = Math.min(tp.y - 0.05, sp.y + 0.05);
  const ax = Math.atan2(sp.x - nx, sp.z - nz);
  if (!b.thing('xd-tap-string', [nx, ny, nz], [0, ax, 0])) { for (let i = 0; i < 5; i++) b.geo(new THREE.TorusGeometry(0.019 + i * 0.0006, 0.0018, 5, 14), 0xc9b48a, [nx, ny - i * 0.005, nz], [Math.PI / 2 + (i % 2 ? 0.25 : -0.2), 0, 0]);
  const tag = textCard(D, 'FIXED. DON\'T TOUCH. — PAUL', { w: 160, h: 96, bg: '#c9a46a', fg: '#2a1a0a', hand: true, font: 'bold 26px x' });
  b.geo(new THREE.CylinderGeometry(0.0008, 0.0008, 0.05, 3), 0xc9b48a, [nx + Math.sin(ax) * 0.02, ny - 0.04, nz + Math.cos(ax) * 0.02]);
  b.print(tag, 0.05, 0.03, [nx + Math.sin(ax) * 0.022, ny - 0.075, nz + Math.cos(ax) * 0.022], [0, ax, 0.12]); }
  D.statics.add(b); yield 1;
  // his note, stuck to the splashback / window behind the tap if there's a wall there
  const w = wallsAround(D, nx, s.top + 0.25, nz, 0.7).sort((a, c) => a.d - c.d)[0];
  yield 1;
  if (w) { const nb = D.builder(), note = textCard(D, 'DO NOT TOUCH THE TAP. I HAVE FIXED IT. IT JUST NEEDS TO SETTLE. — Paul x', { w: 256, h: 200, bg: '#fff7a8', fg: '#1a2a6a', hand: true, font: 'bold 30px x' });
    const ry = Math.atan2(w.nx, w.nz); nb.print(note, 0.12, 0.094, [0, 0, 0.003], [0, 0, -0.06]); if (!nb.thing('xd-tape', [0, 0.045, 0.0032], [0, 0, 0.3])) nb.box(0.03, 0.012, 0.001, 0, 0.045, 0.0045, 0xe8eef0, [0, 0, 0.3]);
    const ox = w.x + Math.cos(ry) * 0.18, oz = w.z - Math.sin(ry) * 0.18;
    if (D.map.wallClear({ ...w, x: ox, z: oz }, 0.07, s.top + 0.15, s.top + 0.3, 0.02)) put(D, nb, ox, s.top + 0.22, oz, ry); else if (D.map.wallClear(w, 0.07, s.top + 0.15, s.top + 0.3, 0.02)) put(D, nb, w.x, s.top + 0.22, w.z, ry); }
  return true;
}

// ================================================================ 7. FOOTPRINTS ON THE LAWN (frost prints, dewy ones, Teddy's paws)
const PRINT_N = 320;
function footprints(D) {
  const room = D.room, M = D.map; const lawn = room.lawn || (room.zones && room.zones.garden); if (!lawn) return 'no lawn';
  const frosty = D.place === 'tewkes' || D.hour() < 11;
  const tex = ownTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#fff';
    // a shoe print (left half of the texture) and a paw print (right)
    g.beginPath(); g.ellipse(32, 40, 15, 24, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(32, 92, 12, 15, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(96, 72, 13, 11, 0, 0, TAU); g.fill(); for (const [x, y] of [[82, 50], [92, 44], [102, 44], [112, 50]]) { g.beginPath(); g.ellipse(x, y, 5, 6.5, 0, 0, TAU); g.fill(); } });
  const base = new THREE.PlaneGeometry(1, 1); base.rotateX(-Math.PI / 2);
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const A = new Float32Array(PRINT_N * 4), F = new Float32Array(PRINT_N * 2);       // (x, y, z, turn), (alpha, paw)
  const aA = new THREE.InstancedBufferAttribute(A, 4), aF = new THREE.InstancedBufferAttribute(F, 2); aA.setUsage(THREE.DynamicDrawUsage); aF.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iA', aA); g.setAttribute('iF', aF); g.instanceCount = PRINT_N;
  const col = frosty ? new THREE.Color(D.place === 'tewkes' ? 0x4f6a3a : 0x3f6a33) : new THREE.Color(0x2c5a26);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: tex }, col: { value: col } },
    vertexShader: `attribute vec4 iA; attribute vec2 iF; varying vec2 vUv; varying float vA; void main() { float c = cos(iA.w), s = sin(iA.w); vec3 p = position * vec3(0.11, 1.0, 0.24) * (iF.y > 0.5 ? 0.5 : 1.0);
      p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c); vUv = vec2(uv.x * 0.5 + (iF.y > 0.5 ? 0.5 : 0.0), uv.y); vA = iF.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p + iA.xyz, 1.0); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 col; varying vec2 vUv; varying float vA; void main() { float a = texture2D(map, vUv).a * vA; if (a < 0.01) discard; gl_FragColor = vec4(col, a);
      #include <colorspace_fragment>
    }`, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.userData.details = true; D.scene.add(mesh);
  let next = 0; const life = new Float32Array(PRINT_N);
  const onLawn = (x, z) => { if (room.indoors && room.indoors(x, z)) return false; const i = M.idx(x, z); if (i < 0) return false; if (Math.abs(M.top[i] - M.floor[i]) > 0.02 || M.floor[i] > 0.02) return false;
    const c = M.col[i], r = (c >> 16) & 255, gg = (c >> 8) & 255, bb = c & 255; return lawn && x > lawn.x0 - 3 && x < lawn.x1 + 3 && z > lawn.z0 - 3 && z < lawn.z1 + 3 && !(r === gg && gg === bb && r < 200) || (gg > r + 10 && gg > bb); };
  const add = (x, z, a, paw) => { const k = next; next = (next + 1) % PRINT_N; A[k * 4] = x; A[k * 4 + 1] = M.top[M.idx(x, z)] + 0.004; A[k * 4 + 2] = z; A[k * 4 + 3] = a; F[k * 2] = frosty ? 0.55 : 0.32; F[k * 2 + 1] = paw ? 1 : 0; life[k] = 1; aA.needsUpdate = true; aF.needsUpdate = true; };
  const walkers = new Map();
  const step = (key, x, z, stride, paw) => {
    let w = walkers.get(key); if (!w) { walkers.set(key, w = { x, z, d: 0, side: 1 }); return; }
    const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz); if (d < 0.01) return; if (d > 1.5) { w.x = x; w.z = z; return; }
    w.d += d; w.x = x; w.z = z; if (w.d < stride) return; w.d = 0; w.side = -w.side; if (!onLawn(x, z)) return;
    const a = Math.atan2(dx, dz), ox = Math.cos(a) * 0.09 * w.side, oz = -Math.sin(a) * 0.09 * w.side;
    if (paw) { add(x + ox * 0.6, z + oz * 0.6, -a, true); add(x - ox * 0.6 + Math.sin(a) * 0.12, z - oz * 0.6 + Math.cos(a) * 0.12, -a, true); } else add(x + ox, z + oz, -a, false);
  };
  let fadeT = 0;
  D.tick((dt) => {
    const p = D.player; if (p && p.head) step('me', p.head.x, p.head.z, 0.7, false);
    const cast = D.game.cast, nc = cast ? cast.length : 0; for (let i = 0; i < nc; i++) { const c = cast[i]; if (c.rag && c.rag.mode === 'anim') step(c.id, c.rag.root.x, c.rag.root.z, 0.62 * (c.rag.height / 1.68), false); }
    const td = D.game.teddy; if (td) step('teddy', td.x, td.z, 0.32, true);
    if ((fadeT += dt) > 1) { fadeT = 0; let ch = false; for (let k = 0; k < PRINT_N; k++) if (F[k * 2] > 0) { F[k * 2] = Math.max(0, F[k * 2] - (frosty ? 0.0028 : 0.004)); ch = true; } if (ch) aF.needsUpdate = true; }
  });
  return true;
}

// ================================================================ 8. THE FRIDGE (its hum; its light when it's opened)
function fridges(D) {
  let n = 0; const fr = (D.room.doors || []).filter(d => /fridge/i.test(d.name || ''));
      // (no painted contents: the fridge's own things show; just its light)
  for (const d of fr) {
    const grp = d.group; if (!grp || !grp.parent || !Number.isFinite(d.closed) || !Number.isFinite(d.openA)) continue; grp.updateWorldMatrix(true, false);      // (Sandy Bay's fridge is another kind of door, already lit inside)
    const par = grp.parent.matrixWorld, H = grp.position.clone(), w = d.w || 0.6, h = d.h || 1.2;
    const at = (ang, u, v) => new THREE.Vector3(u * Math.cos(ang), v, -u * Math.sin(ang)).add(H).applyMatrix4(par);
    const h0 = at(d.closed, 0, 0), e0 = at(d.closed, w, 0), e1 = at(d.openA, w, 0), top = at(d.closed, 0, h);
    const along = e0.clone().sub(h0), W = along.length(); along.normalize(); let nrm = new THREE.Vector3(-along.z, 0, along.x); if (nrm.dot(e1.clone().sub(e0)) > 0) nrm.negate();      // (nrm: into the fridge)
    const Hh = top.y - h0.y, cen = h0.clone().addScaledVector(along, W / 2).addScaledVector(nrm, 0.05); cen.y += Hh / 2; const back = cen.clone().addScaledVector(nrm, 0.5);      // (the glow at the back, behind whatever's on the shelves)
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.8, Hh * 0.85), new THREE.MeshBasicMaterial({ map: blobGlow(), color: 0xe8f2ff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }));      // (a soft plain glow, no picture)
    plane.position.copy(back); plane.lookAt(back.clone().sub(nrm)); plane.visible = false; D.scene.add(plane);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: blobGlow(), color: 0xdfefff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    spill.rotation.x = -Math.PI / 2; const fl = h0.clone().addScaledVector(along, W / 2).addScaledVector(nrm, -0.55); spill.position.set(fl.x, floorY(D, fl.x, fl.z) + 0.006, fl.z); spill.visible = false; D.scene.add(spill);
    const hum = D.loop('fridge'); let was = 0;
    D.tick(() => {
      const open = clamp(Math.abs((d.angle ?? d.closed) - d.closed) / Math.max(0.2, Math.abs(d.openA - d.closed)) * 3, 0, 1);
      plane.visible = spill.visible = open > 0.01; plane.material.opacity = open * 0.55; spill.material.opacity = open * 0.35;
      const dd = D.cam.distanceTo(cen); hum.set(clamp(1.6 / Math.max(0.6, dd), 0, 1) * (0.05 + open * 0.05), cen);
      if (was > 0.05 && open <= 0.01) D.snd('seal', cen, 0.6); was = open;
    }, cen, 9);
    n++;
  }
  // Sandy Bay's American fridge in the kitchen: its hum, the blue light in the water dispenser, the ice maker now and then
  const kf = D.room.kitchen && D.room.kitchen.fridge;
  if (kf && !fr.some(d => d.group && worldPos(d.group, _v).distanceTo(_w.set(kf.x, _v.y, kf.z)) < 1.2)) {
    const y0 = floorY(D, kf.x, kf.z), c = new THREE.Vector3(kf.x, y0 + 1.0, kf.z), hum = D.loop('fridge'); let ice = 40 + Math.random() * 40;
    D.tick((dt) => { const dd = D.cam.distanceTo(c); hum.set(clamp(1.6 / Math.max(0.6, dd), 0, 1) * 0.06, c); if ((ice -= dt) < 0) { ice = 70 + Math.random() * 80; D.snd('iceMaker', c, 0.5); } }, c, 9);
    n++;
  }
  return n ? true : 'no fridge';
}
let _bg = null;
export function blobGlow() { if (_bg) return _bg; _bg = ownTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }); _bg.colorSpace = THREE.NoColorSpace; return _bg; }

// ================================================================ 9. WRAPPING PAPER ON THE FLOOR
const PAPERS = [['#c8102e', '#ffffff', 'holly'], ['#1e5a2a', '#d4af37', 'stars'], ['#1e3a8a', '#ffffff', 'snow'], ['#d4af37', '#c8102e', 'stripes'], ['#f4f0e6', '#c8102e', 'reindeer'], ['#8a1a5a', '#ffd84a', 'dots']];
export function paperUV(D, k) {
  const [bg, fg, kind] = PAPERS[k % PAPERS.length];
  return print(D, 128, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.strokeStyle = fg; g.lineWidth = 4;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 32 + (j % 2) * 16 + 8, y = j * 32 + 10;
      if (kind === 'holly') { g.beginPath(); g.ellipse(x, y, 8, 4, 0.6, 0, TAU); g.fill(); g.fillStyle = '#e02020'; g.beginPath(); g.arc(x + 6, y + 4, 3, 0, TAU); g.fill(); g.fillStyle = fg; }
      else if (kind === 'stars') { g.beginPath(); for (let s = 0; s < 10; s++) { const a = s / 10 * TAU, r = s % 2 ? 3 : 8; g.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r); } g.fill(); }
      else if (kind === 'snow') { for (let s = 0; s < 3; s++) { const a = s / 3 * Math.PI; g.beginPath(); g.moveTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); } }
      else if (kind === 'stripes') { g.fillRect(0, j * 32, w, 10); }
      else if (kind === 'reindeer') { g.beginPath(); g.ellipse(x, y + 4, 8, 5, 0, 0, TAU); g.fill(); g.fillRect(x + 5, y - 6, 3, 8); g.fillRect(x - 6, y + 6, 2, 6); g.fillRect(x + 4, y + 6, 2, 6); }
      else { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } } });
}
function* wrapping(D) {
  const T = D.room.tree; if (!T) return 'no tree';
  const M = D.map, R = rng(D.place === 'tewkes' ? 31 : 17); let n = 0;
  const fy = floorY(D, T.x, T.z);
  const tIn = D.room.indoors(T.x, T.z), side = (x, z) => D.room.indoors(x, z) === tIn;      // (the tree's side of the wall, never out through the window)
  const floorNearStuff = (x, z) => { if (!side(x, z)) return false; for (let a = 0; a < TAU; a += 0.8) { const i = M.idx(x + Math.cos(a) * 0.35, z + Math.sin(a) * 0.35); if (i >= 0 && !M.isFloor(i)) return true; } return false; };
  // torn flat sheets (printed paper, creased), lying on the floor
  for (let k = 0; k < 4; k++) { yield 1; const a = R() * TAU, r = 0.75 + R() * 0.75, ry = R() * TAU;
    const sp = M.place(T.x + Math.cos(a) * r, T.z + Math.sin(a) * r, 0.32, 0.24, 0.02, { rad: 0.5, floorOnly: true, ry, inside: floorNearStuff, phase: R() * 6, anySide: true }); if (!sp) continue;
    const b = D.builder(); if (b.thing('xd-paper-' + ['stars', 'snow', 'stripe', 'deer'][k], [0, 0.001, 0])) { put(D, b, sp.x, sp.y, sp.z, sp.ry); n++; continue; }
    const uv = paperUV(D, k + 1), g = quadGeo(0.32, 0.24, uv), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(Math.sin(x * 14 + y * 9)) * 0.008); } g.computeVertexNormals();
    g.rotateX(-Math.PI / 2); g.translate(0, 0.003, 0); b.tx.push(g); put(D, b, sp.x, sp.y, sp.z, sp.ry); n++; }
  // ribbons curling across the floor, and stick-on bows
  for (let k = 0; k < 4; k++) { yield 1; const a = R() * TAU, r = 0.6 + R() * 0.9;
    const sp = M.place(T.x + Math.cos(a) * r, T.z + Math.sin(a) * r, 0.24, 0.1, 0.03, { rad: 0.6, floorOnly: true, ry: R() * TAU, inside: side, anySide: true }); if (!sp) continue;
    const b = D.builder(), col = [0xd4af37, 0xc8102e, 0xc0c8d0, 0x2a8a4a][k], bx = k < 3 ? R() * 0.1 - 0.05 : 0; if (b.thing('xd-ribbon-' + (k + 1))) { put(D, b, sp.x, sp.y, sp.z, sp.ry); n++; continue; }
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(-0.12 + u * 0.24, 0.006 + Math.max(0, Math.sin(u * 9)) * 0.012 * (1 - u), Math.sin(u * 7 + k) * 0.035)); }
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.004, 4); tube.scale(1, 1, 1); b.geo(tube, col, [0, 0, 0], [0, 0, 0], [1, 1, 1]);
    if (k < 3) { for (let l = 0; l < 8; l++) { const ang = l / 8 * TAU; b.geo(new THREE.TorusGeometry(0.018, 0.006, 4, 10), [0xc8102e, 0xd4af37, 0x1e5ac8][k], [bx + Math.cos(ang) * 0.014, 0.012, Math.sin(ang) * 0.014], [Math.PI / 2 - 0.5, 0, ang], [1, 1, 0.5]); } b.sph(0.009, bx, 0.016, 0, [0xc8102e, 0xd4af37, 0x1e5ac8][k]); }
    put(D, b, sp.x, sp.y, sp.z, sp.ry); n++; }
  // CRUMPLED BALLS of paper: they roll when anyone walks through them (a rustle)
  const balls = []; let ballGeo = null;
  for (let k = 0; k < 7; k++) { yield 1; const a = R() * TAU, r = 0.6 + R() * 1.0;
    const sp = M.place(T.x + Math.cos(a) * r, T.z + Math.sin(a) * r, 0.11, 0.11, 0.1, { rad: 0.6, floorOnly: true, mark: false, inside: side, anySide: true }); if (!sp) continue;
    const g = new THREE.IcosahedronGeometry(0.05, 1), p = g.attributes.position; const r2 = rng(k * 13 + 5);
    for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); const s = 0.7 + r2() * 0.5; p.setXYZ(i, _v.x * s, _v.y * s * 0.85, _v.z * s); }
    const [bg] = PAPERS[k % PAPERS.length]; ballGeo = ballGeo || g;
    const m = new THREE.Object3D(); m.position.set(sp.x, sp.y + 0.042, sp.z); m.rotation.set(R() * 3, R() * 3, 0); m.scale.setScalar(0.85 + R() * 0.3);
    balls.push({ m, vx: 0, vz: 0, y: sp.y, col: new THREE.Color(bg) }); n++; }
  const real = things.parts('xd-paper-ball'); if (real) { ballGeo = real[0][0].clone().center(); ballGeo.scale(0.92, 0.84, 0.92); }      // (a pale crumpled ball: each one's coloured as before)
  let bim = null; if (balls.length) { bim = new THREE.InstancedMesh(ballGeo, real ? real[0][1] : new THREE.MeshLambertMaterial({ flatShading: true }), balls.length); bim.userData.details = true; bim.frustumCulled = false; bim.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.scene.add(bim);      // (all of them in one draw)
    balls.forEach((b, i) => { b.m.updateMatrix(); bim.setMatrixAt(i, b.m.matrix); bim.setColorAt(i, b.col); }); bim.computeBoundingSphere(); }
  if (balls.length) D.tick((dt) => {
    const feet = _feet, cast = D.game.cast, td = D.game.teddy; let nf = 0; feet[nf++] = D.player.head; if (cast) for (let i = 0; i < cast.length; i++) feet[nf++] = cast[i].rag.root; if (td) feet[nf++] = td;      // (one list, filled again: a new one every picture was thrown away again)
    for (let q = 0; q < balls.length; q++) { const b = balls[q]; for (let j = 0; j < nf; j++) { const f = feet[j], dx = b.m.position.x - f.x, dz = b.m.position.z - f.z, d = Math.hypot(dx, dz); if (d < 0.22 && d > 1e-3) { const k = (0.22 - d) * 9; if (Math.hypot(b.vx, b.vz) < 0.3) D.snd('rustle', b.m.position, 0.35); b.vx += dx / d * k; b.vz += dz / d * k; } }
      const sp = Math.hypot(b.vx, b.vz); if (sp < 0.005) continue;
      const nx = b.m.position.x + b.vx * dt, nz = b.m.position.z + b.vz * dt, i = M.idx(nx, nz);
      if (i < 0 || !M.isFloor(i) || M.picked(i) || Math.abs(M.top[i] - b.y) > 0.01) { b.vx *= -0.4; b.vz *= -0.4; continue; }      // (they bounce off the presents and the other pickups)
      b.m.position.x = nx; b.m.position.z = nz; b.m.rotation.x += b.vz * dt / 0.045; b.m.rotation.z -= b.vx * dt / 0.045; const k = Math.exp(-dt * 2.2); b.vx *= k; b.vz *= k; b.m.updateMatrix(); bim.setMatrixAt(balls.indexOf(b), b.m.matrix); bim.instanceMatrix.needsUpdate = true; }
  }, new THREE.Vector3(T.x, fy, T.z), 9);
  return n ? true : 'no clear floor by the tree';
}

// ================================================================ 10. PHONES ON THE SIDE (buzzing, lighting up)
const MSGS = [['Sophie', 'The girls: "brunch on the 27th?? 🥂"', '#e85a9a'], ['Jimmy', 'Squad: "you on tonight? 🎮"', '#3a8ae8'], ['Lisa', 'Asda rota: "Boxing Day 7am"', '#2a9a4a'], ['Charli', 'Flight: "Check in for TFS opens"', '#e8a02a'],
  ['Tommy', 'Slack: "quick one about Jan…"', '#8a4ae8'], ['Karen', 'Clients: "can you do the 2nd?"', '#2aa8a8'], ['Paul', 'DEALS: "-70% today only!!"', '#e83a3a'], ['Joan', 'Maureen: "Bingo Weds? x"', '#c8a02a']];
function* phones(D) {
  const ct = coffeeTable(D), sideSpots = [];
  // the side: a sideboard / worktop / table that's not the dinner table (or the coffee table, if that's all there is)
  const kc = D.room.kitchen && D.room.kitchen.counter, lz = D.room.zones && D.room.zones.lounge;
  if (kc) sideSpots.push([kc.x, kc.z, 1.0]);
  if (lz) sideSpots.push([(lz.x0 + lz.x1) / 2, (lz.z0 + lz.z1) / 2, 2.6]);
  if (ct) sideSpots.unshift([ct.cx, ct.cz, 0.5]);
  const owners = D.place === 'tewkes' ? [1, 0, 3] : [0, 1, 6];
  const list = []; let si = 0;
  for (const oi of owners) { yield 1;
    let sp = null; for (let t = 0; t < sideSpots.length && !sp; t++) { const [x, z, rad] = sideSpots[(si + t) % sideSpots.length]; const fy0 = floorY(D, x, z); sp = D.map.place(x, z, 0.09, 0.17, 0.05, { rad, notFloor: true, lo: fy0 + 0.35, hi: fy0 + 1.15, ry: Math.random() * TAU, phase: Math.random() * 6 }); } si++;
    yield 1; if (!sp) continue;
    const [name, , accent] = MSGS[oi];
    const scr = ownTex(128, 256, (g, w, h) => drawLock(g, w, h, name, null, accent, false)); yield 1;
    const b = D.builder(), real = b.thing('xd-phone-' + (name === 'Sophie' ? 'pink' : name === 'Jimmy' ? 'black' : 'navy')); if (!real) { b.box(0.075, 0.008, 0.155, 0, 0.004, 0, name === 'Sophie' ? 0xe8a0c0 : name === 'Jimmy' ? 0x202428 : 0x2a3a4a);      // the case
    b.box(0.07, 0.0015, 0.15, 0, 0.0085, 0, 0x0c0e12); }
    if (name === 'Sophie' && !real) for (let i = 0; i < 18; i++) b.box(0.006, 0.0012, 0.006, (Math.random() - 0.5) * 0.06, 0.0015, (Math.random() - 0.5) * 0.14, 0xfff0f8);      // (glitter on the back)
    const g = obj(D, b, sp.x, sp.y, sp.z, sp.ry);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.138), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false, color: 0x101010 })); screen.rotation.x = -Math.PI / 2; screen.position.y = 0.0095; g.add(screen);
    list.push({ g, screen, scr, name, accent, sp, lit: 0, buzz: 0, msg: null, base: sp.ry });
  }
  if (!list.length) return 'nowhere to put the phones';
  let next = 15 + Math.random() * 20;
  const light = (p, msg) => { p.msg = msg; drawLock(p.scr.userData.canvas.getContext('2d'), 128, 256, p.name, msg, p.accent, true); p.scr.needsUpdate = true; p.lit = 7; };
  D.tick((dt) => {
    if ((next -= dt) < 0) { next = 35 + Math.random() * 55; const p = pick(list), m = pick(MSGS.filter(x => x[0] === p.name).concat([MSGS[Math.floor(Math.random() * MSGS.length)]]));
      light(p, m[1]); p.buzz = 1.2; D.snd('buzz', _v.set(p.sp.x, p.sp.y, p.sp.z), 0.7); }
    for (const p of list) {
      if (p.buzz > 0) { p.buzz -= dt; const on = (p.buzz % 0.55) > 0.23; p.g.position.x = p.sp.x + (on ? (Math.random() - 0.5) * 0.002 : 0); p.g.position.z = p.sp.z + (on ? (Math.random() - 0.5) * 0.002 : 0); if (on) p.g.rotation.y += (Math.random() - 0.5) * 0.02; }
      if (p.lit > 0) { p.lit -= dt; const k = clamp(p.lit, 0, 1); p.screen.material.color.setScalar(0.06 + 0.94 * k); } }
  }, new THREE.Vector3(list[0].sp.x, list[0].sp.y, list[0].sp.z), 14);
  for (const p of list) D.taps.add({ pos: new THREE.Vector3(p.sp.x, p.sp.y + 0.01, p.sp.z), r: 0.1, onTap: () => { light(p, p.msg || '(no new messages)'); toast(D, '📱 ' + (p.name === 'Sophie' ? 'Phone: ' : p.name + '\'s phone: ') + (p.msg || 'no new messages') + (p.name === 'Lisa' ? ' (Teddy\'s the wallpaper, obviously)' : ''), 3.5); } });
  D.phones = list;
  return true;
}
export function drawLock(g, w, h, name, msg, accent, lit) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, accent); gr.addColorStop(1, '#101828'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (name === 'Lisa') { g.fillStyle = '#f4efe6'; g.beginPath(); g.arc(w / 2, h * 0.62, 34, 0, TAU); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * 30, h * 0.6, 12, 22, 0, 0, TAU); g.fill(); } g.fillStyle = '#222'; g.beginPath(); g.arc(w / 2 - 11, h * 0.6, 4, 0, TAU); g.arc(w / 2 + 11, h * 0.6, 4, 0, TAU); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.67, 5, 0, TAU); g.fill(); g.fillStyle = '#c8102e'; g.fillRect(w / 2 - 22, h * 0.72, 44, 7); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 40px Arial'; const d = new Date(); g.fillText(d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'), w / 2, 56); g.font = '14px Arial'; g.fillText('Thursday 25 December', w / 2, 78);
  if (msg) { g.fillStyle = 'rgba(255,255,255,0.88)'; g.beginPath(); g.roundRect(8, 96, w - 16, 64, 10); g.fill(); g.fillStyle = '#111'; g.textAlign = 'left'; g.font = 'bold 13px Arial'; const words = msg.split(' '); let line = '', y = 116; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w - 30 && line) { g.fillText(line, 15, y); y += 16; line = wd; } else line = t; } g.fillText(line, 15, y); }
}

// ================================================================ 11. TEA RINGS ON THE COFFEE TABLE
function* teaRings(D) {
  const ct = coffeeTable(D); if (!ct) return 'no coffee table found';
  const uvs = []; for (const k of [0, 1, 2]) { uvs.push(print(D, 96, 96, (g, w, h) => { g.clearRect(0, 0, w, h); const R2 = rng(k * 7 + 3); g.lineCap = 'round';
    for (let r = 0; r < (k === 2 ? 2 : 1); r++) { const cx = w / 2 + (r ? 10 : 0), cy = h / 2 + (r ? -6 : 0), rad = 34 - r * 2; for (let i = 0; i < 70; i++) { const a0 = i / 70 * TAU, a1 = a0 + 0.12; g.strokeStyle = `rgba(${164 + R2() * 22 | 0},${128 + R2() * 20 | 0},${82 + R2() * 18 | 0},${k === 1 && a0 > 4 ? 0.2 : 0.95})`; g.lineWidth = 2.6 + R2() * 2.6; g.beginPath(); g.arc(cx, cy, rad + R2() * 1.5, a0, a1); g.stroke(); }
      g.fillStyle = 'rgba(140,95,50,0.08)'; g.beginPath(); g.arc(cx, cy, rad - 2, 0, TAU); g.fill(); } })); yield 1; }
  let n = 0; const b = D.builder();
  for (let k = 0; k < 5; k++) { yield 1;
    const x = ct.x0 + 0.08 + Math.random() * Math.max(0.01, ct.x1 - ct.x0 - 0.16), z = ct.z0 + 0.08 + Math.random() * Math.max(0.01, ct.z1 - ct.z0 - 0.16);
    const sp = D.map.place(x, z, 0.085, 0.085, 0.01, { rad: 0.25, lo: ct.y - 0.01, hi: ct.y + 0.01, tol: 0.006, margin: 0.005 }) || D.map.place(x, z, 0.085, 0.085, 0.004, { rad: 0.3, lo: ct.y - 0.01, hi: ct.y + 0.01, tol: 0.006, margin: 0, allowUsed: true }); if (!sp || sp.x < ct.x0 + 0.055 || sp.x > ct.x1 - 0.055 || sp.z < ct.z0 + 0.055 || sp.z > ct.z1 - 0.055) continue;      // (never hanging over the edge)
    b.flat(uvs[k % 3], 0.085, 0.085, sp.x, sp.y + 0.0012, sp.z, Math.random() * TAU); n++;
  }
  D.statics.add(b);
  return n ? true : 'no clear bit of the coffee table';
}

// ================================================================ 12. THE CLOCKS (chiming the hour; ticking when you're near)
function clocks(D) {
  const cl = looseBy(D.room, /clock/i); if (!cl.length) return 'no clock';
  let last = -1, lastQ = -1, tk = 0, side = 0;
  const P = new THREE.Vector3();
  D.chime = (h = null, q = 0) => { for (const l of cl) { worldPos(l.mesh, P); const hrs = h || (new Date().getHours() % 12 || 12); if (/mantel/i.test(l.name)) { if (q) quarters(D, P, q); else D.westminster(P, hrs, 0.9); } else D.carriageChime(P, q ? 1 : hrs, 0.7); } };
  D.tick((dt) => {
    const d = new Date(), m = d.getMinutes(), s = d.getSeconds(), hk = d.getHours() * 4 + Math.floor(m / 15);
    if (m === 0 && s < 3 && last !== d.getHours()) { last = d.getHours(); lastQ = hk; D.chime(); }
    else if (m % 15 === 0 && m && s < 3 && lastQ !== hk) { lastQ = hk; D.chime(null, m / 15); }
    // the tick (only close by): tick, tock
    tk += dt; if (tk > 1) { tk -= 1; side ^= 1; for (const l of cl) { worldPos(l.mesh, P); if (D.cam.distanceTo(P) < 3.2) D.snd(side ? 'tick' : 'tock', P, /mantel/i.test(l.name) ? 0.35 : 0.22); } }
  });
  return true;
}
function quarters(D, pos, q) { D.westminsterQ(pos, q, 0.7); }

// ================================================================ 13. CHOCOLATE WRAPPERS PILING UP NEXT TO NAN
const WRAP = [0x7a2a9a, 0xd4a21a, 0x1e8a3a, 0xc81e2a, 0x1e5ac8, 0xe07a1a, 0x9a2a7a, 0xc0c0c8];
function wrappers(D) {
  const host = D.room.quiz && D.room.quiz.host; if (!host) return 'no seat for Nan';
  // a heap on the floor beside her end of the sofa (or the side table / the arm: whatever's flat and free right there)
  const side = [Math.cos(host.yaw) * 0.55, -Math.sin(host.yaw) * 0.55];
  let sp = null; for (const s of [1, -1]) { sp = D.map.place(host.x + side[0] * s, host.z + side[1] * s, 0.2, 0.2, 0.08, { rad: 0.4, mark: true }); if (sp) break; }
  if (!sp) sp = D.map.place(host.x + Math.sin(host.yaw) * 0.55, host.z + Math.cos(host.yaw) * 0.55, 0.18, 0.18, 0.06, { rad: 0.5, floorOnly: true });
  if (!sp) return 'no room by Nan\'s seat';
  // one wrapper: a twist of shiny cellophane (the middle a flat pillow, the two ends twisted fans)
  const parts = []; parts.push(new THREE.SphereGeometry(0.016, 8, 6).scale(1.4, 0.35, 1));
  for (const s of [-1, 1]) { const f = new THREE.ConeGeometry(0.014, 0.022, 6, 1, true); f.rotateZ(s * Math.PI / 2); f.translate(s * 0.032, 0, 0); f.scale(1, 0.4, 1); parts.push(f); }
  const real = things.parts('xd-sweet-wrapper');      // (a pale foil twist: each one's coloured as before)
  const geo = real ? real[0][0].clone().scale(0.95, 0.95, 0.95) : mergeG(parts);
  const MAX = 48, im = new THREE.InstancedMesh(geo, real ? real[0][1] : new THREE.MeshPhongMaterial({ shininess: 90, specular: 0xffffff, side: THREE.DoubleSide }), MAX); im.count = 0; im.frustumCulled = false; im.userData.details = true; D.scene.add(im);
  let n = 0;
  const add = () => { if (n >= MAX) return; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * (0.035 + n * 0.0018), y = sp.y + 0.004 + Math.min(0.045, n * 0.0012) * (1 - r / 0.12) + Math.random() * 0.003;
    _m.compose(_v.set(sp.x + Math.cos(a) * r, y, sp.z + Math.sin(a) * r), _q.setFromEuler(new THREE.Euler((Math.random() - 0.5) * 0.4, Math.random() * TAU, (Math.random() - 0.5) * 0.4)), _w.setScalar(0.9 + Math.random() * 0.3));
    im.setMatrixAt(n, _m); im.setColorAt(n, _c.setHex(n === 0 ? 0x7a2a9a : pick(WRAP))); n++; im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; };
  for (let i = 0; i < 6; i++) add();
  D.addWrapper = add;
  // a new one each time Nan finishes a chocolate (her habit), or she's given one in Feed Nan
  let was = null;
  D.tick(() => { const nan = who(D, 'joan'); if (!nan) return; const h = nan.habit && nan.habit.kind; if (was === 'choc' && h !== 'choc') { add(); if (Math.random() < 0.3) D.snd('rustle', _v.set(sp.x, sp.y, sp.z), 0.3); } was = h; });
  const mode = D.game.mode || (window.XM && window.XM.mode);
  if (mode && mode.onAte) { const base = mode.onAte.bind(mode); mode.onAte = (it) => { const r = base(it); return r; }; }
  return true;
}
function mergeG(list) { const BG = THREE.BufferGeometryUtils; const all = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of all) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of all) { g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g; }
export { mergeG };
