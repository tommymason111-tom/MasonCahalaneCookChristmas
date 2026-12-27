// LITTLE DETAILS: A HUNDRED MORE, part one: Christmas clutter and the family's own things (M1 to M40)
//  M1 a selection box, half eaten          M3 the Radio Times, programmes ringed
//  M4 a gravy stain on the tablecloth       M5 a cracker joke left on the table                      M6 a bowl of nuts, the nutcracker, shells
//  M7 a satsuma half peeled (the peel in one long curl)  M8 the After Eights: just the empty envelopes  M9 a Baileys glass, lipstick on the rim
//  M10 batteries for a toy (and the box: BATTERIES NOT INCLUDED)
//  M12 the advent calendar, every door open                 M13 the turkey carcass on the carving board
//  M14 the washing-up waiting by the sink (plates, cutlery, the tea towel)   M15 a black sack of wrapping paper by the back door
//  M16 Karen's yellow rubber gloves and the washing-up liquid      M17 Paul's string: the cupboard tied shut (DON'T OPEN - PAUL)
//  M18 Paul's remote control tied to the coffee table with string  M19 Karen's labelled storage tubs     M20 Karen's cleaning caddy
//  M21 Lisa's phone (Teddy on the wallpaper)   M22 Michael's post, sorted into piles with elastic bands
//  M23 Sophie's brunch receipts   M24 Sophie's sparkly clutch bag and lipstick   M25 Jimmy's controller and its cable
//  M26 Jimmy's size-13 trainers by the door (next to everyone else's)   M27 Nan's fluffy slippers by her seat
//  M28 Charli's holiday fridge magnets   M29 Tommy and Tasha's photo   M30 Nan's bingo dabbers and her book
//  M31 Nan's bundle of leaflets in her trolley bag   M32 Nan's reading glasses and her word search   M33 Grandad's flat cap and scarf, kept by the door (Tewkes) / his photo with a sprig of holly (Sandy Bay)
//  M34 Max's and Archie's old leads, hung up with their names on   M35 Teddy's water bowl and his squeaky Christmas pudding
//  M36 Teddy's treats jar   M37 Lisa's work fleece, folded, her name badge on it   M38 Jimmy's school lanyard and a card from the kids
//  M39 Charli's suitcase, covered in airline tags   M40 Paul's toolbox, a roll of string and the gaffer tape on top
import * as THREE from 'three';
import * as things from '../things.js';
import { grandadPhoto } from '../portraits.js';
import { TAU, rng, clamp } from './details_core.js';
import { coffeeTable, looseBy, worldPos, frontDoor, sinkTap, wallsAround, clearOfSigns, inZone, patchAt } from './details_find.js';
import { floorY, put, obj, toast, who, print, textCard, pick, drawLock, paperUV, turkeyModel } from './details_25.js';

const _v = new THREE.Vector3();
// (what's been built out in the room, as the door sees it: put on the door, it stays where it is and goes round with it)
const onDoor = (g, b) => { g.updateWorldMatrix(true, false); const M = new THREE.Matrix4().copy(g.matrixWorld).invert(); for (const k of ['vc', 'tx', 'gl', 'th']) for (const q of b[k]) q.applyMatrix4(M); return b; };
// how much room it needs: the modelled one's own size (and a bit more, for what lies beside it), or the old one's
const sz = ([id, x = 0, z = 0], w, d, h) => { const s = things.size(id); return s ? [s[0] + x + 0.005, s[2] + z + 0.005, s[1]] : [w, d, h]; };
// places to put things (centres to search round, and how far)
export function anchors(D) {
  if (D.A) return D.A;
  const r = D.room, z = r.zones || {}, c = (q) => q ? [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2] : null, A = {};
  const ct = coffeeTable(D); A.ct = ct ? [ct.cx, ct.cz, Math.max(ct.x1 - ct.x0, ct.z1 - ct.z0) / 2] : null; A.ctY = ct && ct.y;
  const kc = r.kitchen && r.kitchen.counter; A.kc = kc ? [kc.x, kc.z, 1.3] : null; A.kcY = kc && kc.y;
  const is = r.kitchen && r.kitchen.island; A.island = is ? [is.x, is.z, 0.8] : null;
  const t = r.dinner && r.dinner.table; A.table = t ? [t.x, t.z, Math.max(t.w, t.d) / 2] : null; A.tableY = t ? (t.y ?? floorY(D, t.x, t.z) + t.h) : null;
  A.tree = r.tree ? [r.tree.x, r.tree.z, 1.6] : null;
  A.host = r.quiz && r.quiz.host ? [r.quiz.host.x, r.quiz.host.z, 0.9] : null;
  A.lounge = c(z.lounge); A.kitchen = c(z.kitchen); A.hall = c(z.hall || z.corridor); A.dining = c(z.dining) || A.kitchen;
  A.spare = c(z.bed2 || z.yellowBedroom || z.study); A.util = c(z.utility || z.kitchen); A.bed = c(z.bed || z.redBedroom);
  A.fd = frontDoor(D); Object.defineProperty(A, 'sink', { get: () => D.sink || (D.sink = sinkTap(D)) });      // (asked for when it's used: the sink needs the windows, found by then)
  D.A = A; return A;
}
// the first good spot round any of these: on a surface (not the floor) between lo and hi above its floor, or on the floor
const inBath = (D, x, z) => { const B = D._baths || (D._baths = Object.entries(D.room.zones || {}).filter(([k]) => /bath|ensuite|wc|loo|toilet|shower/i.test(k)).map(([, q]) => q));      // (the bathrooms, found once: this is asked for every spot tried)
  for (const q of B) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return true; return false; };
const home = (D) => { const H = D.homes[D.cur]; if (!H) return null; const [x, y, z, ry = 0] = H; delete D.homes[D.cur]; return { x, y: y ?? floorY(D, x, z), z, ry }; };
// (the map's own place(), for a spot either side of a wall, and the same one it'd find. It tries tens of thousands of places, and nearly all of them are the wrong height, or the floor when it's a top that's wanted: that's known from the one square
//  under its middle, before anything's asked about which room it's in. Asked the other way about, one ornament held up three pictures of the headset's hallway)
// (and it stops for breath now and then: every place asked about, about eight times over for one that has to be looked at properly)
function* seek(M, x, z, w, d, h, o) {
  const { top, floor, nx, nz, x0, z0, cell } = M, { rad, ry, step, phase, lo, hi, inside } = o, tries = [ry, ry + Math.PI / 2];
  let q = 0; for (let r = 0; r <= rad + 1e-6; r += step) { const n = r === 0 ? 1 : Math.max(6, Math.round(TAU * r / step));
    for (let k = 0; k < n; k++) { if (++q > 160) { q = 0; yield 1; } const a = k / n * TAU + phase, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, i = Math.floor((px - x0) / cell), j = Math.floor((pz - z0) / cell); if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
      const c = j * nx + i, y = top[c], up = Math.abs(y - floor[c]); if (y < lo || y > hi || (o.floorOnly && up > 0.02) || (o.notFloor && up < 0.05) || (inside && !inside(px, pz))) continue;
      for (const t of tries) { q += 8; const at = M.fits(px, pz, w, d, t, h, o); if (at != null) { M.mark(px, pz, w, d, t); return { x: px, y: at, z: pz, ry: t }; } } } }
  return null; }
export function* spot(D, list, w, d, h, o = {}) {
  // (a place of its own in this house, kept clear for it: details.js HOMES: one spot each)
  const H = home(D); if (H) return H;
  for (const a of list) { if (!a) continue; const [x, z, rad = 1] = a; const fy = floorY(D, x, z);
    const s = yield* seek(D.map, x, z, w, d, h, { rad: o.rad ?? rad, ry: o.ry ?? Math.random() * TAU, turns: true, phase: Math.random() * 6, margin: o.margin ?? 0.01, step: rad > 1.5 ? 0.07 : 0.05, notFloor: !o.floor, floorOnly: !!o.floor, lo: o.lo != null ? fy + o.lo : -9, hi: o.hi != null ? fy + o.hi : 99, inside: o.outdoor ? o.inside : (xx, zz) => D.room.indoors(xx, zz) && !inBath(D, xx, zz) && (!o.inside || o.inside(xx, zz)), tol: o.tol ?? 0.01, bed: o.bed, anySide: true });
    if (s) return s; }
  // the room it belongs in is full: the nearest other room with a free surface (the bedrooms, the spare room...)
  if (o.anywhere === false) return null;
  // (never on a bed: the owner wants the beds left clear)
  const first = list.find(Boolean), zs = Object.entries(D.room.zones || {}).filter(([k, z]) => !/bath|ensuite|wc|loo|toilet|shower|bedrooms/i.test(k) && D.room.indoors((z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2) && (z.x1 - z.x0) * (z.z1 - z.z0) < 60).map(([, z]) => z);
  if (first) zs.sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - first[0], (a.z0 + a.z1) / 2 - first[1]) - Math.hypot((b.x0 + b.x1) / 2 - first[0], (b.z0 + b.z1) / 2 - first[1]));
  for (const z of zs) { const s = yield* spot(D, [[(z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2, Math.max(z.x1 - z.x0, z.z1 - z.z0) / 2]], w, d, h, { ...o, anywhere: false, rad: undefined, inside: (x, zz) => x > z.x0 && x < z.x1 && zz > z.z0 && zz < z.z1 && (!o.inside || o.inside(x, zz)) }); if (s) return s; }
  return null;
}
// something with a front (a photo in a frame): turned right round if that way it'd be showing the room its back
function toRoom(D, s) { const far = (r) => { const h = D.map.wallRay(s.x, s.y + 0.12, s.z, Math.sin(r), Math.cos(r), 4); return h ? h.d : 4; }; if (far(s.ry + Math.PI) > far(s.ry) + 0.05) s.ry += Math.PI; return s; }
const nearWall = (D, r = 0.3) => (x, z) => { for (let a = 0; a < TAU; a += 0.8) { const i = D.map.idx(x + Math.cos(a) * r, z + Math.sin(a) * r); if (i >= 0 && D.map.wall[i]) return true; } return false; };
// not on the dinner table (the food's put out there)
const offTable = (D) => { const t = D.room.dinner && D.room.dinner.table; return (x, z) => !t || Math.abs(x - t.x) > t.w / 2 + 0.15 || Math.abs(z - t.z) > t.d / 2 + 0.15; };
// a corner: walls close by on two sides at right angles (one along x, one along z)
const corner = (D, r) => (x, z) => {
  const w = (x0, z0, dx, dz) => { for (let t = 0.05; t <= r; t += 0.05) { const i = D.map.idx(x0 + dx * t, z0 + dz * t); if (i >= 0 && D.map.wall[i]) return true; } return false; };
  // (a real corner: each wall carries on at least 40 cm either way along it, so a door's jamb or an opening doesn't count)
  const wx = (dx) => w(x, z, dx, 0) && w(x, z + 0.4, dx, 0) && w(x, z - 0.4, dx, 0), wz = (dz) => w(x, z, 0, dz) && w(x + 0.4, z, 0, dz) && w(x - 0.4, z, 0, dz);
  return (wx(1) || wx(-1)) && (wz(1) || wz(-1)); };
const hugging = (D, r = 0.32) => (x, z) => { for (let a = 0; a < TAU; a += 0.6) { const i = D.map.idx(x + Math.cos(a) * r, z + Math.sin(a) * r); if (i >= 0 && !D.map.isFloor(i)) return true; } return false; };

grandadPhoto();      // (asked for as soon as this file's here: it has to have come by the time its frame's drawn, or the frame just says 'Grandad')
export function buildMore1(D, run) {
  const A = anchors(D);
  const P = (id, name, list, w, d, h, o, model) => run(id, name, function* () { const s = yield* spot(D, list, w, d, h, o); if (!s) return 'no clear surface for it'; yield 1; const b = D.builder(); const r = model(b, s); if (r && r.obj) { obj(D, b, s.x, s.y, s.z, s.ry); } else put(D, b, s.x, s.y, s.z, s.ry); if (r && r.after) r.after(s); return true; });
  const lounge = [A.ct, A.lounge && [...A.lounge, 2.4]], side = [A.lounge && [...A.lounge, 2.6], A.ct, A.kc];

  P('M1', 'a selection box, half eaten', [A.ct, A.tree, ...lounge], ...sz(['choc-box'], 0.3, 0.2, 0.05), { lo: 0.2, hi: 1.1, inside: offTable(D) }, (b) => {
    if (b.thing('choc-box')) return;
    const art = print(D, 192, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c8102e'); gr.addColorStop(1, '#7a0a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd84a'; g.font = '900 30px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('SELECTION', w / 2, 44); g.font = 'bold 18px Arial'; g.fillText('★ 8 favourites ★', w / 2, 72); g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) { g.beginPath(); g.arc((i * 37) % w, 90 + (i * 13) % 34, 2, 0, TAU); g.fill(); } });
    b.box(0.3, 0.012, 0.2, 0, 0.006, 0, 0xf2eee4); b.box(0.29, 0.03, 0.006, 0, 0.02, -0.097, 0xc8102e); b.box(0.29, 0.03, 0.006, 0, 0.02, 0.097, 0xc8102e); b.box(0.006, 0.03, 0.2, -0.147, 0.02, 0, 0xc8102e); b.box(0.006, 0.03, 0.2, 0.147, 0.02, 0, 0xc8102e);
    for (let i = 0; i < 3; i++) b.box(0.003, 0.025, 0.19, -0.075 + i * 0.075, 0.019, 0, 0xe8e2d4);      // the plastic tray's slots
    const bars = [[-0.11, 0x6a2a8a], [0.04, 0xe8c020], [0.11, 0x2a2aa8]]; for (const [x, c] of bars) { b.box(0.055, 0.016, 0.16, x, 0.02, 0, c); b.box(0.04, 0.0015, 0.12, x, 0.029, 0, 0xffffff); }
    b.box(0.07, 0.003, 0.06, -0.04, 0.0135, 0.04, 0x4a2a10);      // a half-eaten one, the wrapper peeled back
    b.box(0.3, 0.2, 0.004, 0, 0.11, -0.13, 0xc8102e, [-0.35, 0, 0]); b.print(art, 0.28, 0.18, [0, 0.11, -0.127], [-0.35, 0, 0]);      // the lid, propped open behind
  });
  if (D.place !== 'tewkes') P('M3', "today's paper, and Nan's biro", [A.ct, A.host, ...lounge], ...sz(['newspaper', 0.02], 0.21, 0.28, 0.02), { lo: 0.2, hi: 1.0 }, (b) => {
    if (b.thing('newspaper')) { if (!b.thing('xd-biro', [0.03, (things.size('newspaper') || [0, 0.02])[1] - 0.0005, 0.02], [0, 0.5, 0])) b.cyl(0.004, 0.004, 0.14, 0.03, (things.size('newspaper') || [0, 0.02])[1] + 0.003, 0.02, 0x1a3ac8, 6, [0, 0.5, Math.PI / 2]); return; }
    const pg = print(D, 192, 256, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8102e'; g.fillRect(0, 0, w, 26); g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.fillText('CHRISTMAS DAY  BBC ONE', 8, 18);
      const L = ['9.00 Carols from King\'s', '11.00 Film: Elf', '1.15 Top of the Pops', '3.00 The Christmas Message', '3.10 Film: Paddington', '4.45 Big Christmas Quiz', '6.00 Strictly Christmas', '7.30 Call the Midwife', '9.00 EastEnders', '10.00 Gavin & Stacey'];
      g.fillStyle = '#222'; g.font = '13px Arial'; L.forEach((l, i) => g.fillText(l, 10, 46 + i * 21)); g.strokeStyle = '#1a3ac8'; g.lineWidth = 2; for (const i of [1, 4, 6, 9]) { g.beginPath(); g.ellipse(80, 42 + i * 21, 78, 10, 0, 0, TAU); g.stroke(); } g.fillStyle = '#1a3ac8'; g.font = 'italic bold 13px cursive'; g.fillText('NAN\'S!! ★', 120, 172); });
    b.box(0.21, 0.006, 0.28, 0, 0.003, 0, 0xf6f4ee); b.flat(pg, 0.2, 0.27, 0, 0.0065, 0, 0); b.cyl(0.004, 0.004, 0.14, 0.13, 0.004, 0.02, 0x1a3ac8, 6, [0, 0, Math.PI / 2]);
  });
  run('M4', 'a gravy stain on the tablecloth', () => { if (!A.table) return 'no dinner table'; const s = D.map.place(A.table[0], A.table[1], 0.12, 0.1, 0.005, { rad: A.table[2], lo: A.tableY - 0.03, hi: A.tableY + 0.05, tol: 0.006 }); if (!s) return 'the table is full';
    const uv = print(D, 128, 112, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(110,60,25,0.75)'; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 30 + Math.sin(i * 2.7) * 10 + (i % 4 === 0 ? 14 : 0); g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r * 0.8); } g.fill(); g.fillStyle = 'rgba(80,40,15,0.5)'; g.beginPath(); g.arc(w / 2 - 6, h / 2 - 4, 14, 0, TAU); g.fill(); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w / 2 + 40 + i * 4, h / 2 + 20 + i * 3, 3 - i * 0.3, 0, TAU); g.fill(); } });
    const b = D.builder(); b.flat(uv, 0.12, 0.105, s.x, s.y + 0.0015, s.z, Math.random() * TAU); D.statics.add(b); return true; });
  run('M5', 'a cracker joke left on the table', () => { if (!A.table) return 'no dinner table'; const s = D.map.place(A.table[0], A.table[1], 0.11, 0.05, 0.005, { rad: A.table[2], lo: A.tableY - 0.03, hi: A.tableY + 0.05, ry: Math.random() * TAU, tol: 0.006 }); if (!s) return 'the table is full';
    const j = pick(['Why did Santa\'s helper see the doctor? Low elf esteem.', 'What do you call a cat on the beach at Christmas? Sandy Claws.', 'What do snowmen eat? Ice Krispies.', 'Why are Christmas trees bad at knitting? They drop their needles.']);
    const uv = textCard(D, j, { w: 256, h: 112, bg: '#fffef6', fg: '#202020', font: '20px Georgia', border: '#c8102e' }); const b = D.builder(); b.flat(uv, 0.11, 0.048, s.x, s.y + 0.0012, s.z, s.ry); D.statics.add(b);
    D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.01, s.z), r: 0.07, onTap: () => toast(D, '🎉 ' + j, 4) }); return true; });
  P('M6', 'a bowl of nuts, the nutcracker and the shells', [A.ct, ...side], ...sz(['nuts', 0.12, 0.02], 0.26, 0.2, 0.09), { lo: 0.3, hi: 1.1 }, (b) => {
    if (b.thing('nuts', [-0.05, 0, 0])) { b.thing('nutcracker', [0.075, 0, 0.045], [0, 0.5, 0]); b.thing('walnut-open', [0.085, 0, -0.045], [0, -0.4, 0]); return; }
    const bowl = new THREE.SphereGeometry(0.075, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2); bowl.scale(1, 0.62, 1); bowl.translate(0, 0.047, 0); b.geo(bowl, 0x8a5a32); b.cyl(0.07, 0.07, 0.004, 0, 0.005, 0, 0x8a5a32, 18);
    const R = rng(3); for (let i = 0; i < 14; i++) { const a = R() * TAU, r = R() * 0.05; b.geo(new THREE.SphereGeometry(0.013, 7, 5), [0x9a6a3a, 0x7a4a22, 0xc8a070][i % 3], [Math.cos(a) * r, 0.04 + R() * 0.012, Math.sin(a) * r], [R(), R(), 0], [1, 0.8, 1.3]); }
    for (let i = 0; i < 6; i++) b.geo(new THREE.SphereGeometry(0.011, 6, 4, 0, Math.PI), 0x8a5a2a, [0.1 + (i % 3) * 0.018, 0.004, -0.04 + Math.floor(i / 3) * 0.03], [Math.PI / 2, i, 0]);
    for (const s of [-1, 1]) b.box(0.11, 0.008, 0.012, 0.095, 0.006, 0.05 + s * 0.008, 0xc0c4c8, [0, s * 0.12, 0]);      // the nutcracker
  });
  P('M7', 'a satsuma half peeled, the peel in one long curl', [A.ct, A.host, ...side], ...sz(['satsuma-peeled'], 0.14, 0.12, 0.07), { lo: 0.3, hi: 1.1 }, (b) => {
    if (b.thing('satsuma-peeled')) return;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.geo(new THREE.SphereGeometry(0.026, 8, 6, 0, 0.7), 0xf0a040, [0, 0.026, 0], [0, a, 0]); }
    b.geo(new THREE.SphereGeometry(0.0285, 12, 8, 0, TAU, 0, 1.4), 0xe86a10, [0, 0.026, 0]);      // the half still in its peel
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * 9; pts.push(new THREE.Vector3(0.045 + u * 0.03 + Math.cos(a) * 0.012, 0.006 + Math.abs(Math.sin(a)) * 0.01 * (1 - u), Math.sin(a) * 0.012 + (u - 0.5) * 0.06)); }
    b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 4), 0xe86a10, [0, 0, 0], [0, 0, 0], [1, 0.4, 1]);
  });
  P('M8', 'the After Eights: just the empty envelopes', [A.ct, ...side, A.table], ...sz(['after-eight', 0.02, 0.09], 0.2, 0.16, 0.05), { lo: 0.3, hi: 1.1 }, (b) => {
    if (b.thing('after-eight', [0, 0, -0.035])) { for (const [x, z, r] of [[-0.06, 0.05, 0.3], [0.03, 0.055, -0.5], [0.045, 0.045, 0.9]]) b.thing('after-eight-sleeve', [x, x === 0.045 ? 0.002 : 0, z], [0, r, 0]); return; }
    b.box(0.19, 0.022, 0.15, 0, 0.011, 0, 0x1a3a2a); b.box(0.18, 0.003, 0.14, 0, 0.0235, 0, 0x0f241a);
    for (let i = 0; i < 9; i++) b.box(0.07, 0.07, 0.0012, -0.075 + i * 0.019, 0.045, 0, 0x2a1a10, [0, 0, (Math.sin(i * 3) * 0.12)]);      // the empty little envelopes, stood up in a row
    const t = textCard(D, 'AFTER EIGHT', { w: 128, h: 40, bg: '#1a3a2a', fg: '#d4af37', font: 'bold 22px Georgia' }); b.print(t, 0.12, 0.022, [0, 0.011, 0.0755], [0, 0, 0]);
  });
  P('M9', 'a Baileys glass with lipstick on the rim', [A.ct, ...side], 0.09, 0.09, 0.14, { lo: 0.3, hi: 1.2 }, (b) => {
    if (b.thing('xd-baileys-glass')) return;
    const prof = [[0, 0], [0.032, 0.002], [0.034, 0.008], [0.006, 0.014], [0.005, 0.06], [0.03, 0.075], [0.038, 0.11], [0.037, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
    b.geo(new THREE.LatheGeometry(prof, 16), 0xe6eef2); b.geo(new THREE.CylinderGeometry(0.029, 0.016, 0.012, 14), 0xc8a07a, [0, 0.077, 0]);      // a last drop of Baileys
    b.geo(new THREE.TorusGeometry(0.037, 0.0022, 4, 10, 0.7), 0xc81a3a, [0, 0.119, 0], [Math.PI / 2, 0, 0.3]);      // the lipstick
  });
  P('M10', 'batteries for a toy (BATTERIES NOT INCLUDED)', [A.tree, ...lounge], 0.26, 0.18, 0.12, { floor: true, inside: hugging(D) }, (b) => {
    const lab = textCard(D, 'TURBO RACER · R/C · BATTERIES NOT INCLUDED', { w: 256, h: 96, bg: '#ffd400', fg: '#c8102e', font: '900 26px Arial' });
    b.box(0.22, 0.1, 0.13, 0, 0.05, 0, 0x1a3ac8); b.print(lab, 0.21, 0.08, [0, 0.05, 0.0655]);
    b.box(0.08, 0.03, 0.045, 0.06, 0.115, 0, 0xe83020); for (const [x, z] of [[0.035, 0.024], [0.085, 0.024], [0.035, -0.024], [0.085, -0.024]]) b.cyl(0.011, 0.011, 0.008, x, 0.109, z, 0x111111, 10, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) { b.cyl(0.007, 0.007, 0.05, -0.08 + i * 0.016, 0.0072, 0.09, i === 2 ? 0xe8c020 : 0x1a1a1a, 8, [0, 0, Math.PI / 2]); b.cyl(0.0072, 0.0072, 0.012, -0.08 + i * 0.016 + 0.019, 0.0072, 0.09, 0xd4af37, 8, [0, 0, Math.PI / 2]); }
  });
  run('M12', 'the advent calendar, every door open', () => { const RZ = D.room.zones || {}, rooms = ['kitchen', 'dining', 'lounge'].map(k => RZ[k]).filter(Boolean), inRoom = (x, z) => rooms.some(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) && !inBath(D, x, z);
    for (const z of [A.kitchen, A.dining, A.lounge].filter(Boolean)) for (const dy of [1.45, 1.6, 1.3]) { /* (kitchen, then the dining room, then the lounge: never a bathroom) */ const fy = floorY(D, z[0], z[1]), Y = fy + dy;      // (a solid bit of wall: never glass, a fly screen or a keep-clear box)
    for (const w of wallsAround(D, z[0], Y, z[1], 4).sort((a, b) => a.d - b.d)) { for (const off of [0, 0.4, -0.4, 0.8, -0.8]) { const tx = -w.nz, tz = w.nx, h = D.map.wallRay(w.x + tx * off + w.nx * 0.3, Y, w.z + tz * off + w.nz * 0.3, -w.nx, -w.nz, 0.8); if (!h || !inRoom(h.x + h.nx * 0.3, h.z + h.nz * 0.3) || !D.map.wallClear(h, 0.18, Y - 0.25, Y + 0.25, 0.6)) continue;
      const art = print(D, 192, 256, (g, W, H) => { g.fillStyle = '#1a2a5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 47) % W, (i * 31) % H, 1.5, 0, TAU); g.fill(); } g.fillStyle = '#ffd84a'; g.font = 'bold 18px Georgia'; g.textAlign = 'center'; g.fillText('Advent', W / 2, 22);
        for (let i = 0; i < 24; i++) { const x = 14 + (i % 5) * 34, y = 34 + Math.floor(i / 5) * 42; g.fillStyle = '#2a1a0a'; g.fillRect(x, y, 26, 32); g.fillStyle = ['#c8102e', '#ffd84a', '#3aa04a'][i % 3]; g.beginPath(); g.arc(x + 13, y + 16, 6, 0, TAU); g.fill(); } });
      const b = D.builder(), ad = things.size('advent'); if (ad) { b.thing('advent', [0, -ad[1] / 2, ad[2] / 2]); put(D, b, h.x, Y, h.z, Math.atan2(h.nx, h.nz)); D.map.mark(h.x, h.z, 0.3, 0.12, Math.atan2(h.nx, h.nz), 2); D.advent = { x: h.x, y: Y, z: h.z, nx: h.nx, nz: h.nz }; return true; }
      b.box(0.24, 0.32, 0.006, 0, 0, 0.003, 0x1a2a5a); b.print(art, 0.235, 0.315, [0, 0, 0.0065]);
      for (let i = 0; i < 24; i++) { const x = -0.12 + (14 + (i % 5) * 34 + 13) / 192 * 0.235 - 0.0013, y = 0.1575 - (34 + Math.floor(i / 5) * 42 + 16) / 256 * 0.315; b.box(0.0012, 0.04, 0.032, x - 0.017, y, 0.022, 0xd8c8a8, [0, 0.4, 0]); }      // the doors, all open
      b.cyl(0.002, 0.002, 0.02, 0, 0.17, 0.01, 0x888888, 4, [Math.PI / 2, 0, 0]);
      put(D, b, h.x, Y, h.z, Math.atan2(h.nx, h.nz)); D.map.mark(h.x, h.z, 0.3, 0.12, Math.atan2(h.nx, h.nz), 2); D.advent = { x: h.x, y: Y, z: h.z, nx: h.nx, nz: h.nz }; return true; } } }
    return 'no clear wall'; });
  P('M13', 'the turkey carcass on the carving board', [A.kc, A.island], ...sz(['turkey-carcass'], 0.42, 0.3, 0.16), { anywhere: false, lo: 0.8, hi: 1.1 }, (b) => {
    if (b.thing('turkey-carcass')) return;
    b.box(0.42, 0.025, 0.3, 0, 0.0125, 0, 0x9a6a3a); b.box(0.38, 0.004, 0.012, 0, 0.026, 0.13, 0x7a4a22);
    b.geo(new THREE.SphereGeometry(0.09, 12, 8, 0, TAU, 0, Math.PI / 2), 0xd8b080, [-0.02, 0.025, 0], [0, 0, 0], [1.25, 0.9, 0.95]);
    for (let i = 0; i < 7; i++) { const a = -1 + i * 0.33; b.geo(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 5), 0xeee0c8, [-0.02 + Math.sin(a) * 0.06, 0.08, Math.cos(a) * 0.01], [0, 0, a]); }      // the ribs showing
    b.geo(new THREE.CylinderGeometry(0.008, 0.01, 0.07, 6), 0xeee0c8, [0.1, 0.04, 0.07], [0, 0, 1.2]);
    b.box(0.24, 0.004, 0.025, 0.06, 0.03, -0.11, 0xd8dcdf, [0, 0.3, 0]); b.box(0.09, 0.016, 0.022, -0.1, 0.034, -0.1, 0x1a1a1a, [0, 0.3, 0]);      // the carving knife
  });
  run('M14', 'the washing-up waiting by the sink', () => { const s = A.sink; if (!s) return 'no sink'; const dr = s.drainer, sp = dr ? D.map.place((dr.x0 + dr.x1) / 2, (dr.z0 + dr.z1) / 2, 0.26, 0.26, 0.2, { rad: 0.3, lo: s.top - 0.03, hi: s.top + 0.03, allowUsed: true, tol: 0.02 }) || D.map.place(s.cx + 0.8, s.cz, 0.26, 0.26, 0.2, { rad: 0.6, lo: s.top - 0.02, hi: s.top + 0.03, turns: true }) : D.map.place(s.cx + 0.8, s.cz, 0.26, 0.26, 0.2, { rad: 0.45, lo: s.top - 0.02, hi: s.top + 0.03, turns: true }) || D.map.place(s.cx - 0.8, s.cz, 0.26, 0.26, 0.2, { rad: 0.45, lo: s.top - 0.02, hi: s.top + 0.03, turns: true }); /* (just past the sink and its drainer) */ if (!sp) return 'no room by the sink';
    const b = D.builder(); if (!b.thing('washing-up')) { for (let i = 0; i < 6; i++) { b.cyl(0.12 - i * 0.002, 0.09, 0.012, (i % 2) * 0.006, 0.008 + i * 0.014, 0, 0xf4f2ee, 22); b.geo(new THREE.TorusGeometry(0.105, 0.003, 4, 22), 0x2a5a9a, [(i % 2) * 0.006, 0.014 + i * 0.014, 0], [Math.PI / 2, 0, 0]); }
    b.cyl(0.115, 0.115, 0.002, 0, 0.092, 0, 0xb87a3a, 22);      // gravy on the top one
    for (let i = 0; i < 5; i++) b.box(0.18, 0.003, 0.012, 0.02, 0.095 + i * 0.002, -0.02 + i * 0.01, 0xc8ccd0, [0, 0.2 + i * 0.3, 0]); }
    put(D, b, sp.x, sp.y, sp.z, sp.ry);
    const tt = D.builder(); if (!tt.thing('xd-tea-towel')) tt.box(0.25, 0.003, 0.18, 0, 0.0015, 0, 0xf4f0e6), tt.box(0.06, 0.003, 0.17, -0.06, 0.003, 0, 0xc8102e), tt.box(0.06, 0.003, 0.17, 0.06, 0.003, 0, 0xc8102e);
    const t2 = D.map.place(s.cx - 0.85, s.cz, 0.25, 0.18, 0.02, { rad: 0.5, lo: s.top - 0.02, hi: s.top + 0.03, turns: true }); if (t2) put(D, tt, t2.x, t2.y, t2.z, t2.ry);
    return true; });
  P('M15', 'a black sack of wrapping paper, tucked in a corner', [A.kitchen && [...A.kitchen, 3], A.util, A.hall && [...A.hall, 2.5]], ...sz(['bin-bag'], 0.42, 0.42, 0.62), { floor: true, inside: corner(D, 0.34) }, (b) => {
    if (b.thing('bin-bag')) return;
    const g = new THREE.SphereGeometry(0.2, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); const k = 1 + Math.sin(_v.x * 40) * 0.04 + Math.cos(_v.z * 35) * 0.04; p.setXYZ(i, _v.x * k, (_v.y < -0.12 ? -0.12 : _v.y) * 1.1, _v.z * k); } g.computeVertexNormals(); b.geo(g, 0x161616, [0, 0.132, 0]);
    b.geo(new THREE.ConeGeometry(0.08, 0.14, 10), 0x161616, [0, 0.4, 0], [Math.PI, 0, 0]); b.cyl(0.03, 0.03, 0.03, 0, 0.33, 0, 0x161616, 8);
    for (let i = 0; i < 6; i++) b.geo(new THREE.IcosahedronGeometry(0.04, 0), [0xc8102e, 0x1e5a2a, 0xd4af37, 0x1e3a8a][i % 4], [Math.cos(i) * 0.05, 0.47 + (i % 2) * 0.03, Math.sin(i) * 0.05], [i, i, 0], [1, 0.7, 1]);      // paper poking out the top
  });
  run('M16', "Karen's yellow rubber gloves and the washing-up liquid", () => { const s = A.sink; let sp = home(D); if (!s && !sp) return 'no sink'; if (!sp) sp = D.map.place(s.cx - 0.7, s.cz, 0.18, 0.14, 0.24, { rad: 0.45, lo: s.top - 0.02, hi: s.top + 0.03, turns: true }) || D.map.place(s.cx + 0.7, s.cz, 0.18, 0.14, 0.24, { rad: 0.45, lo: s.top - 0.02, hi: s.top + 0.03, turns: true }); if (!sp) return 'no room';
    const b = D.builder(); if (b.thing('gloves', [0.02, 0, 0.02], [0, 0, 0], 0.8)) b.thing('fairy', [-0.06, 0, -0.05]);
    else { b.cyl(0.026, 0.03, 0.17, -0.05, 0.085, 0, 0x3ac83a, 12); b.cyl(0.01, 0.014, 0.03, -0.05, 0.185, 0, 0xf4f4f4, 8); for (const s2 of [0, 1]) { b.geo(new THREE.CapsuleGeometry(0.022, 0.12, 4, 8), 0xf6d21a, [0.03 + s2 * 0.035, 0.016, 0], [Math.PI / 2, 0, s2 * 0.4 - 0.2], [1, 1, 0.45]); for (let f = 0; f < 4; f++) b.geo(new THREE.CapsuleGeometry(0.007, 0.03, 3, 5), 0xf6d21a, [0.022 + s2 * 0.035 + f * 0.009 - 0.012, 0.012, 0.085], [Math.PI / 2, 0, 0], [1, 1, 0.6]); } }
    put(D, b, sp.x, sp.y, sp.z, sp.ry); return true; });
  run('M17', "Paul's string: the cupboard tied shut", () => { const kz = D.room.zones && D.room.zones.kitchen; if (!kz || !A.kcY) return 'no kitchen';
    // a pair of wall-cupboard doors: two handles side by side on a cupboard front at head height; the string goes round both
    const cands = (D.room.doors || []).filter(d => d.group && (d.h || 1) < 1.2 && inZone(kz, worldPos(d.group, _v).x, _v.z, -0.1) && _v.y > A.kcY + 0.25);
    if (!cands.length) return 'no wall cupboards';
    const d = cands[0], hd = d.handle ? d.handle().clone() : worldPos(d.group, new THREE.Vector3());
    const sz = new THREE.Box3().setFromObject(d.group).getSize(new THREE.Vector3()), square = sz.x < sz.z ? ((kz.x0 + kz.x1) / 2 > hd.x ? 1 : -1) * Math.PI / 2 : (kz.z0 + kz.z1) / 2 > hd.z ? 0 : Math.PI;      // (the way the door faces: into the kitchen)
    const b = D.builder(); if (!b.thing('xd-door-string', [hd.x, hd.y, hd.z], [0, square, 0])) for (let i = 0; i < 4; i++) b.geo(new THREE.TorusGeometry(0.03 + i * 0.002, 0.0016, 4, 14), 0xc9b48a, [hd.x, hd.y - 0.01 + i * 0.006, hd.z], [Math.PI / 2 + 0.2, 0, i * 0.5]);
    const note = textCard(D, 'DON\'T OPEN. HINGE. I\'LL DO IT BOXING DAY. — PAUL', { w: 192, h: 128, bg: '#fff7a8', fg: '#1a2a6a', hand: true, font: 'bold 24px x' }); b.print(note, 0.1, 0.066, [hd.x, hd.y - 0.07, hd.z], [0, square, 0]);
    d.group.add(onDoor(d.group, b).mesh(D.atlas));      // (tied on to the door, so it goes with it)
    D.taps.add({ pos: (P) => P.set(Math.sin(square), 0, Math.cos(square)).multiplyScalar(0.05).add(d.handle ? d.handle() : hd), r: 0.07, live: () => !d.isOpen, onTap: () => { d.toggle(); toast(D, '🧵 Tied shut with garden string. "Don\'t open. Hinge." — Paul', 3); const p = who(D, 'paul'); if (p) p.say('Leave that! It\'s holding.', 3); } }); return true; });
  run('M18', "Paul's remote tied to the coffee table", () => { const ct = coffeeTable(D); if (!ct) return 'no coffee table'; const s = D.map.place(ct.cx, ct.cz, 0.055, 0.2, 0.03, { rad: 0.6, lo: ct.y - 0.02, hi: ct.y + 0.03, turns: true, tol: 0.015, margin: 0, inside: (x, z) => x > ct.x0 && x < ct.x1 && z > ct.z0 && z < ct.z1 }); if (!s) return 'the coffee table is full';
    const b = D.builder(); if (!b.thing('xd-remote')) { b.box(0.05, 0.022, 0.19, 0, 0.011, 0, 0x1a1a1a); for (let i = 0; i < 12; i++) b.box(0.01, 0.003, 0.008, -0.013 + (i % 3) * 0.013, 0.0235, -0.06 + Math.floor(i / 3) * 0.022, i === 0 ? 0xc8102e : 0x6a6a6a);
    b.box(0.052, 0.024, 0.03, 0, 0.012, 0.07, 0xb8b0a0); const lab = textCard(D, 'THE REMOTE. STAYS HERE.', { w: 128, h: 40, bg: '#b8b0a0', fg: '#222', font: 'bold 18px Arial' }); b.flat(lab, 0.05, 0.016, 0, 0.0245, 0.07, 0);      // gaffer tape round it
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(Math.sin(u * 3) * 0.02, 0.003 + Math.sin(u * Math.PI) * 0.004, 0.09 + u * 0.12)); } b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0016, 4), 0xc9b48a); }
    put(D, b, s.x, s.y, s.z, s.ry); return true; });
  P('M19', "Karen's labelled storage tubs", [A.spare, A.util, A.bed], 0.42, 0.32, 0.62, { floor: true, inside: nearWall(D, 0.3) }, (b) => {
    const L = ['XMAS LIGHTS (TESTED)', 'WRAPPING + TAPE', 'TUPPERWARE LIDS (NO BASES??)'];
    for (let i = 0; i < 3; i++) { const y = i * 0.2; b.box(0.4, 0.18, 0.3, 0, y + 0.09, 0, 0xdde6ea); b.box(0.41, 0.02, 0.31, 0, y + 0.19, 0, [0x2a5ac8, 0xc8102e, 0x2a8a4a][i]); const t = textCard(D, L[i], { w: 192, h: 64, bg: '#ffffff', fg: '#111', font: 'bold 22px Arial', border: '#111' }); b.print(t, 0.16, 0.05, [0, y + 0.1, 0.1505]);
      for (let k = 0; k < 4; k++) b.box(0.08, 0.06, 0.06, -0.12 + k * 0.08, y + 0.05, -0.02, [0x3a8a3a, 0xc8a040, 0x8a4a8a, 0xd06030][(i + k) % 4]); }
  });
  P('M20', "Karen's cleaning caddy", [A.util, A.kitchen && [...A.kitchen, 2], A.spare], 0.32, 0.2, 0.3, { floor: true, inside: nearWall(D, 0.3) }, (b) => {
    b.box(0.3, 0.1, 0.18, 0, 0.05, 0, 0x2aa8a8); b.box(0.012, 0.18, 0.012, 0, 0.13, 0, 0x2aa8a8); b.box(0.3, 0.015, 0.03, 0, 0.215, 0, 0x2aa8a8);
    b.cyl(0.028, 0.03, 0.17, -0.09, 0.185, 0.04, 0xf4f4f4, 10); b.box(0.04, 0.03, 0.02, -0.09, 0.28, 0.04, 0xe83a3a); b.cyl(0.03, 0.03, 0.15, 0.09, 0.175, -0.04, 0xf0d020, 10);
    b.box(0.09, 0.03, 0.06, 0.08, 0.11, 0.05, 0x3a7ae8); b.box(0.09, 0.04, 0.06, -0.07, 0.115, -0.05, 0xf6d21a);      // a sponge, a cloth
  });
  run('M21', "Lisa's phone, Teddy on the wallpaper", function* () { const s = yield* spot(D, [A.host, ...side], 0.08, 0.16, 0.04, { lo: 0.3, hi: 1.2 }); if (!s) return 'no room'; yield 1;
    const tex = (() => { const t = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 128, height: 256 })); drawLock(t.image.getContext('2d'), 128, 256, 'Lisa', 'Karen: "is Teddy coming? bring his jumper x"', '#2a9a4a', true); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const b = D.builder(); if (!b.thing('xd-phone-green')) b.box(0.074, 0.009, 0.152, 0, 0.0045, 0, 0x2a9a4a); const g = obj(D, b, s.x, s.y, s.z, s.ry);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.14), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0095; scr.material.color.setScalar(0.08); g.add(scr);
    let lit = 0; D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.01, s.z), r: 0.1, onTap: () => { lit = 6; toast(D, '📱 Lisa\'s phone: Teddy in his Christmas jumper. 47 photos of him today.', 3.5); } });
    D.tick((dt) => { lit = Math.max(0, lit - dt); scr.material.color.setScalar(0.08 + 0.92 * clamp(lit, 0, 1)); }, g.position, 8); return true; });
  P('M22', "Michael's post, sorted into piles", [A.hall && [...A.hall, 2], A.fd && [A.fd.x + A.fd.inX * 1.2, A.fd.z + A.fd.inZ * 1.2, 2], ...side], ...sz(['newspapers'], 0.3, 0.2, 0.08), { lo: 0.5, hi: 1.2 }, (b) => {
    if (!b.thing('newspapers')) { const names = ['JOAN', 'BILLS', 'CARDS', 'RUBBISH']; for (let p = 0; p < 4; p++) { const x = -0.11 + p * 0.073; for (let i = 0; i < 4 + p; i++) b.box(0.065, 0.004, 0.11, x + (i % 2) * 0.002, 0.002 + i * 0.0042, (i % 3) * 0.002, [0xf6f2e6, 0xe8e0c8, 0xf0e8f8][i % 3]); b.box(0.004, 0.0042 * (4 + p) + 0.002, 0.112, x, 0.0021 * (4 + p) + 0.001, 0, 0xc8402a);
      const t = textCard(D, names[p], { w: 96, h: 32, bg: '#ffffff', fg: '#c8102e', font: 'bold 22px Arial' }); b.flat(t, 0.05, 0.016, x, 0.0045 * (4 + p) + 0.003, 0.03, 0); } }
    return { after: (s) => D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.03, s.z), r: 0.12, onTap: () => { toast(D, '✉️ Michael\'s sorted the post. By postcode. Then by size.', 3); const m = who(D, 'michael'); if (m) m.say('Don\'t mix them up. That\'s a system.', 3); } }) };
  });
  P('M23', "Sophie's brunch receipts", [A.spare, ...side], 0.18, 0.16, 0.03, { lo: 0.3, hi: 1.2 }, (b) => {
    if (b.thing('xd-receipts')) return;
    const T = ['BOTTOMLESS BRUNCH ×4  £180.00  "worth it x"', 'AVO & EGGS £14.50 MIMOSA ×6 £54.00', 'SHOREDITCH · ESPRESSO MARTINI ×3 £39'];
    for (let i = 0; i < 3; i++) { const t = textCard(D, T[i], { w: 96, h: 192, bg: '#fbfbf6', fg: '#333', font: '15px Courier New', pad: 6 }); const g = new THREE.PlaneGeometry(0.06, 0.12, 4, 8), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getY(k) * 50 + i) * 0.004 + 0.004);
      b.print(t, 0.06, 0.12, [-0.05 + i * 0.05, 0.003 + i * 0.0015, 0], [-Math.PI / 2, i * 0.5 - 0.5, 0, 'YXZ']); }
  });
  P('M24', "Sophie's sparkly clutch bag and lipstick", [A.spare, ...side], ...sz(['clutch', 0.01, 0.05], 0.24, 0.14, 0.1), { lo: 0.3, hi: 1.2 }, (b) => {
    if (b.thing('clutch', [0, 0, -0.02])) { b.thing('lipstick', [0.06, 0, 0.04], [0, 0.6, 0]); return; }
    b.geo(new THREE.CapsuleGeometry(0.04, 0.14, 4, 10), 0xd8c8e0, [0, 0.04, 0], [0, 0, Math.PI / 2], [1, 1, 0.55]); const R = rng(9); for (let i = 0; i < 40; i++) b.box(0.006, 0.006, 0.002, -0.08 + R() * 0.16, 0.02 + R() * 0.045, 0.024, [0xffffff, 0xf0d0ff, 0xd4af37][i % 3]);
    b.box(0.03, 0.012, 0.006, 0, 0.068, 0.02, 0xd4af37); b.cyl(0.008, 0.008, 0.06, 0.07, 0.008, 0.055, 0xd4af37, 10, [0, 0, Math.PI / 2]); b.cyl(0.006, 0.007, 0.018, 0.108, 0.008, 0.055, 0xc81a3a, 10, [0, 0, Math.PI / 2]);
  });
  // (Free Roam: it's one you can pick up, so only its place is kept for it here. extras/cheats.js)
  // (a headset's house is made before it's known which game it's for: the one to look at's put there, and game.sure() takes it away again if it's Free Roam)
  if (D.game.unsure && things.has('ps5-pad')) run('M25', "Jimmy's controller", function* () { const s = yield* spot(D, [A.ct, A.lounge && [...A.lounge, 2.5]], ...sz(['ps5-pad'], 0.17, 0.12, 0.06), { lo: 0.3, hi: 0.9 }); if (!s) return 'no clear surface for it'; yield 1; const b = D.builder(); b.thing('ps5-pad'); const o = obj(D, b, s.x, s.y, s.z, s.ry, 0); D.game.sure = (roam) => { if (!roam) return; o.removeFromParent(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); D.game.padAt = s; }; return true; });
  else if (D.game.modeId === 'roam' && things.has('ps5-pad')) run('M25', "Jimmy's controller", function* () { const s = yield* spot(D, [A.ct, A.lounge && [...A.lounge, 2.5]], ...sz(['ps5-pad'], 0.17, 0.12, 0.06), { lo: 0.3, hi: 0.9 }); if (!s) return 'no clear surface for it'; yield 1; D.game.padAt = s; return true; });
  else P('M25', "Jimmy's controller and its cable", [A.ct, A.lounge && [...A.lounge, 2.5]], ...sz(['ps5-pad'], 0.17, 0.12, 0.06), { lo: 0.3, hi: 0.9 }, (b) => {
    if (b.thing('ps5-pad')) return;
    b.geo(new THREE.CapsuleGeometry(0.03, 0.08, 4, 10), 0x1a1c20, [0, 0.022, 0], [0, 0, Math.PI / 2], [1, 0.55, 1]); for (const s of [-1, 1]) b.geo(new THREE.CapsuleGeometry(0.022, 0.04, 4, 8), 0x1a1c20, [s * 0.05, 0.018, 0.03], [0.4, 0, s * 0.3], [1, 0.55, 1]);
    for (const s of [-1, 1]) b.cyl(0.011, 0.011, 0.012, s * 0.028, 0.04, 0.012, 0x333333, 10); for (const [x, z, c] of [[0.05, -0.006, 0x3ac83a], [0.06, 0.004, 0xc8102e], [0.04, 0.004, 0x2a5ac8], [0.05, 0.014, 0xe8c020]]) b.cyl(0.0045, 0.0045, 0.004, x, 0.036, z, c, 8);
    b.box(0.03, 0.003, 0.012, 0, 0.0395, -0.01, 0x3a7ae8);      // the light bar
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3(Math.sin(u * 6) * 0.03, 0.006, -0.03 - u * 0.06)); } b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0025, 4), 0x111111);
  });
  run('M26', "Jimmy's size-13 trainers by the door, with everyone else's", () => { const fd = A.fd; if (!fd) return 'no front door'; const along = Math.atan2(fd.inX, fd.inZ);
    const s = D.map.place(fd.x + fd.inX * 0.6 - fd.inZ * 0.6, fd.z + fd.inZ * 0.6 + fd.inX * 0.6, 0.62, 0.36, 0.14, { rad: 0.7, floorOnly: true, ry: along + Math.PI / 2, turns: true, inside: hugging(D, 0.35) }) || D.map.place(fd.x + fd.inX * 0.8, fd.z + fd.inZ * 0.8, 0.62, 0.36, 0.14, { rad: 1.0, floorOnly: true, turns: true });
    if (!s) return 'no floor by the door';
    const b = D.builder(), shoe = (x, z, L, col, sole, ry = 0) => { const W = L * 0.36; b.geo(new THREE.CapsuleGeometry(W / 2, L - W, 4, 10), col, [x, W * 0.4, z], [Math.PI / 2, 0, ry], [1, 1, 0.75]); b.box(W * 1.05, 0.012, L, x, 0.006, z, sole, [0, ry, 0]); b.geo(new THREE.SphereGeometry(W * 0.42, 8, 6), col, [x - Math.sin(ry) * L * 0.3, W * 0.75, z - Math.cos(ry) * L * 0.3], [0, 0, 0], [1, 0.8, 1.2]); };
    if (!b.thing('jimmy-trainers', [-0.165, 0, 0.01], [0, Math.PI, 0])) shoe(-0.22, 0, 0.335, 0xf4f4f4, 0x2a2a2a, 0.05), shoe(-0.11, 0.01, 0.335, 0xf4f4f4, 0x2a2a2a, -0.08);      // Jimmy's (UK 13: white, huge)
    if (!b.thing('xd-shoes-michael', [0.063, 0, -0.03], [0, Math.PI - 0.06, 0])) shoe(0.03, -0.04, 0.24, 0x1a1a1a, 0x111111, 0.1), shoe(0.11, -0.03, 0.24, 0x1a1a1a, 0x111111, 0.15);      // Michael's black shoes, polished
    if (!b.thing('xd-boots-sophie', [0.25, 0, 0.03], [0, Math.PI + 0.1, 0])) shoe(0.21, 0.05, 0.22, 0xc0306a, 0x111111, -0.2), shoe(0.27, 0.04, 0.22, 0xc0306a, 0x111111, -0.1);      // Sophie's boots
    put(D, b, s.x, s.y, s.z, s.ry);
    D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.06, s.z), r: 0.2, onTap: () => toast(D, '👟 Jimmy\'s trainers. Size 13. Next to Michael\'s, they look like boats.', 3) }); return true; });
  run('M27', "Nan's fluffy slippers by her seat", () => { const h = D.room.quiz && D.room.quiz.host; if (!h) return 'no seat for Nan'; const fx = h.x + Math.sin(h.yaw) * 0.55, fz = h.z + Math.cos(h.yaw) * 0.55;
    const s = D.map.place(fx, fz, 0.24, 0.28, 0.1, { rad: 0.5, floorOnly: true, ry: h.yaw }); if (!s) return 'no floor in front of her seat';
    const b = D.builder(); if (!b.thing('slippers')) for (const sx of [-0.06, 0.06]) { b.geo(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), 0xf2c6d6, [sx, 0.03, 0], [Math.PI / 2, 0, sx * 0.6], [1, 1, 0.55]); const R = rng(sx > 0 ? 2 : 4); for (let i = 0; i < 26; i++) b.geo(new THREE.IcosahedronGeometry(0.011, 0), 0xfbe0ea, [sx + (R() - 0.5) * 0.07, 0.045 + R() * 0.02, 0.03 + R() * 0.07]); b.sph(0.016, sx, 0.07, 0.08, 0xffffff); }
    put(D, b, s.x, s.y, s.z, s.ry); return true; });
  run('M28', "Charli's holiday fridge magnets", () => {
    const M = [['TENERIFE', '#f0a020', '#1a5ac8'], ['DUBAI', '#d4af37', '#1a1a1a'], ['BALI', '#2aa86a', '#ffffff'], ['NEW YORK', '#1a1a1a', '#ffd400'], ['LANZAROTE', '#e83a2a', '#ffffff'], ['IBIZA', '#3ac8e8', '#ffffff'], ['ROME', '#c8a060', '#5a1a1a'], ['MARRAKECH', '#c8402a', '#ffe0a0']];
    const mag = (b, t, bg, fg) => { const uv = textCard(D, t, { w: 128, h: 80, bg, fg, font: `bold ${Math.min(24, Math.floor(140 / t.length))}px Arial`, border: fg }); const tl = (Math.random() - 0.5) * 0.3; b.box(0.085, 0.055, 0.006, 0, 0, 0.003, new THREE.Color(bg).getHex(), [0, 0, tl]); b.print(uv, 0.08, 0.05, [0, 0, 0.0065], [0, 0, tl]); };
    const FF = D.room.anchors && D.room.anchors.fridgeFront;
    if (FF && FF.doors && FF.doors.length) {      // (the level's fridge: each magnet stuck to whichever door it's on, so it swings with it)
      const ry = Math.atan2(FF.nx, FF.nz), on = new Map(); let n = 0;
      M.forEach(([t, bg, fg], i) => { const u = ((i % 4) - 1.5) / 4 * FF.w * 0.8, I = FF.ice, y0 = FF.y0 + FF.h * (0.52 + Math.floor(i / 4) * 0.14) + (Math.random() - 0.5) * 0.02, h0 = y0 - FF.y0, y = I && u > I.u0 - 0.05 && u < I.u1 + 0.05 && h0 > I.y0 - 0.035 && h0 < I.y1 + 0.035 ? FF.y0 + I.y0 - 0.17 + (Math.random() - 0.5) * 0.02 : y0;      // (none on the ice and water: lower down)
        const wp = new THREE.Vector3(FF.x + FF.nx * 0.004 + FF.ux * u, y, FF.cz + FF.nz * 0.004 + FF.uz * u);
        let best = null, bd = Infinity; for (const g of FF.doors) { const h = worldPos(g, new THREE.Vector3()); const d = Math.hypot(h.x - wp.x, h.z - wp.z); if (d < bd) { bd = d; best = g; } } if (!best) return;
        const b = D.builder(), all = on.get(best) || on.set(best, D.builder()).get(best); mag(b, t, bg, fg); const to = new THREE.Matrix4().makeRotationY(ry).setPosition(wp); for (const k of ['vc', 'tx', 'gl']) for (const g of b[k]) all[k].push(g.applyMatrix4(to)); n++; });
      for (const [g, b] of on) g.add(onDoor(g, b).mesh(D.atlas));      // (a door's lot in one)
      D.taps.add({ pos: new THREE.Vector3(FF.x + FF.nx * 0.03, FF.y0 + FF.h * 0.6, FF.cz), r: 0.3, onTap: () => toast(D, '🧲 Charli\'s magnets. One from everywhere. "I\'ve been more places than you lot."', 3) });
      D.lastPos = [FF.x, FF.y0 + FF.h * 0.6, FF.cz]; return n ? true : 'no fridge doors'; }
    return 'no fridge doors to stick them to'; });      // (only ever on a door that carries them round with it: on the old house's, they stayed hanging in the air when it opened)
  run('M29', "Tommy and Tasha's photo", function* () { const s = yield* spot(D, side, 0.16, 0.06, 0.22, { lo: 0.5, hi: 1.3 }); if (!s) return 'no room'; yield 1; toRoom(D, s);
    const pic = print(D, 160, 120, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ad0f0'); gr.addColorStop(0.6, '#f0e0b0'); gr.addColorStop(1, '#e8c890'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (const [x, c, hc] of [[62, '#2a4a8a', '#4a2a1a'], [98, '#c83a5a', '#c89a5a']]) { g.fillStyle = c; g.fillRect(x - 12, 58, 24, 40); g.fillStyle = '#f1c3a5'; g.beginPath(); g.arc(x, 46, 11, 0, TAU); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, 41, 11, Math.PI, 0); g.fill(); }
      g.fillStyle = '#fff'; g.font = 'italic bold 13px Georgia'; g.textAlign = 'center'; g.fillText('Tommy & Tasha ♥', w / 2, h - 8); });
    const b = D.builder(); if (!b.thing('xd-frame-tasha')) { b.box(0.15, 0.12, 0.012, 0, 0.065, 0, 0xc0c4c8, [-0.15, 0, 0]); b.box(0.012, 0.11, 0.01, 0, 0.055, -0.04, 0xc0c4c8, [0.5, 0, 0]); } b.print(pic, 0.13, 0.1, [0, 0.066, 0.0075], [-0.15, 0, 0]);
    put(D, b, s.x, s.y, s.z, s.ry); D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.07, s.z), r: 0.09, onTap: () => toast(D, '🖼️ Tommy and Tasha. Nan shows everyone at the clubhouse.', 3) }); return true; });
  P('M30', "Nan's bingo dabbers and her bingo book", [A.host, ...side], ...sz(['bingo'], 0.22, 0.18, 0.12), { lo: 0.3, hi: 1.2 }, (b) => {
    if (b.thing('bingo')) return;
    const pg = print(D, 192, 144, (g, w, h) => { g.fillStyle = '#fff7a0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#333'; g.lineWidth = 1; for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { g.strokeRect(6 + c * 20, 20 + r * 38, 20, 38); if ((r * 9 + c) % 2) { g.fillStyle = '#222'; g.font = 'bold 13px Arial'; g.fillText(String(c * 10 + r * 3 + 1), 9 + c * 20, 44 + r * 38); if ((c + r) % 3 === 0) { g.fillStyle = 'rgba(230,40,140,0.7)'; g.beginPath(); g.arc(16 + c * 20, 39 + r * 38, 9, 0, TAU); g.fill(); } } } g.fillStyle = '#c8102e'; g.font = 'bold 14px Arial'; g.fillText('SANDY BAY BINGO · WEDS', 8, 14); });
    b.box(0.17, 0.008, 0.13, -0.02, 0.004, 0, 0xfff7a0); b.flat(pg, 0.165, 0.125, -0.02, 0.0085, 0, 0);
    for (const [x, c] of [[0.08, 0xe82a8a], [0.1, 0x2ac8e8]]) { b.cyl(0.012, 0.012, 0.1, x, 0.05, -0.03, c, 12); b.cyl(0.01, 0.012, 0.012, x, 0.106, -0.03, 0x222222, 12); }
  });
  P('M31', "Nan's bundle of leaflets in her trolley bag", [A.fd && [A.fd.x + A.fd.inX * 1.0, A.fd.z + A.fd.inZ * 1.0, 1.6], A.hall && [...A.hall, 2]], 0.4, 0.3, 0.95, { floor: true, inside: nearWall(D, 0.3) }, (b) => {
    b.box(0.3, 0.42, 0.2, 0, 0.27, 0, 0x2a3a6a); for (let i = 0; i < 5; i++) b.box(0.302, 0.02, 0.202, 0, 0.1 + i * 0.08, 0, 0x8a1a2a);      // tartan-ish bands
    for (const s of [-1, 1]) { b.cyl(0.055, 0.055, 0.03, s * 0.16, 0.055, -0.08, 0x1a1a1a, 14, [0, 0, Math.PI / 2]); b.box(0.012, 0.85, 0.012, s * 0.12, 0.45, -0.11, 0x8a8e92, [-0.1, 0, 0]); } b.box(0.26, 0.012, 0.03, 0, 0.88, -0.15, 0x1a1a1a);
    for (let i = 0; i < 4; i++) b.box(0.15, 0.1, 0.012, -0.05 + i * 0.03, 0.52, -0.02 + i * 0.02, [0xffe14a, 0xffffff, 0x9ad0f0, 0xf0a0c0][i]);      // leaflets poking out
  });
  P('M32', "Nan's reading glasses and her word search", [A.host, ...side], ...sz(['word-search'], 0.2, 0.18, 0.04), { lo: 0.3, hi: 1.2 }, (b) => {
    if (b.thing('word-search')) return;
    const pg = print(D, 160, 192, (g, w, h) => { g.fillStyle = '#fdfcf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8102e'; g.font = 'bold 15px Arial'; g.fillText('WORDSEARCH XMAS', 8, 18); g.fillStyle = '#222'; g.font = 'bold 13px Courier New'; const L = 'SPROUTSKMINCEPIEXGRAVYTINSELRCRACKERNANJOANSTARSANDYBAYTREE'; for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) g.fillText(L[(r * 10 + c * 7) % L.length], 10 + c * 14, 40 + r * 15); g.strokeStyle = 'rgba(30,60,200,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 36); g.lineTo(108, 36); g.stroke(); g.beginPath(); g.moveTo(22, 64); g.lineTo(22, 140); g.stroke(); });
    b.box(0.15, 0.006, 0.18, 0, 0.003, 0, 0xf6f4ee); b.flat(pg, 0.145, 0.175, 0, 0.0065, 0, 0);
    for (const s of [-1, 1]) b.geo(new THREE.TorusGeometry(0.02, 0.0025, 5, 16), 0x8a3a6a, [0.05 + s * 0.023, 0.012, 0.06], [Math.PI / 2 - 0.2, 0, 0]); b.box(0.008, 0.002, 0.003, 0.05, 0.014, 0.06, 0x8a3a6a); b.cyl(0.003, 0.004, 0.13, 0.1, 0.004, -0.02, 0x2a2a2a, 6, [Math.PI / 2, 0, 0.3]);
  });
  run('M33', D.place === 'tewkes' ? "Grandad's flat cap and scarf, kept by the door" : "Grandad's photo with a sprig of holly", function* () {
    if (D.place === 'tewkes') { const fd = A.fd; if (!fd) return 'no front door'; const Y = fd.y + 1.62;
      for (const far of [0.9, 0.75, 1.05, 1.2, 1.35, 0.6, 1.5, 1.7, 1.9, 2.1, 2.3]) for (const s of [1, -1]) { const hx = fd.x + fd.inX * far + fd.inZ * s * 0.2, hz = fd.z + fd.inZ * far - fd.inX * s * 0.2; for (const w of wallsAround(D, hx, Y, hz, 1.2)) { if (!D.map.wallClear(w, 0.15, Y - 0.6, Y + 0.08, 0.2) || !clearOfSigns(D, w, 0.15, Y - 0.6, Y + 0.08)) continue;
        const b = D.builder(); if (!b.thing('xd-pegs')) { b.box(0.24, 0.05, 0.02, 0, 0, 0.01, 0x6a4a2a); for (const k of [-0.07, 0.07]) b.cyl(0.006, 0.006, 0.05, k, 0, 0.04, 0xd4af37, 6, [Math.PI / 2, 0, 0]); }
        const fc = things.size('flat-cap'), sc = things.size('scarf'); if (fc && sc) { b.thing('flat-cap', [-0.075, -0.085, 0.045 + fc[1] / 2], [Math.PI / 2 - 0.35, 0, 0]); b.thing('scarf', [0.075, 0.012 - sc[1], 0.045]); }
        else { b.geo(new THREE.SphereGeometry(0.1, 14, 8, 0, TAU, 0, Math.PI / 2), 0x6a6050, [-0.07, -0.02, 0.09], [-0.25, 0, 0], [1, 0.5, 1.15]); b.box(0.12, 0.008, 0.06, -0.07, -0.03, 0.17, 0x5a5040, [-0.25, 0, 0]);      // his flat cap (tweed)
        b.box(0.07, 0.5, 0.012, 0.07, -0.25, 0.05, 0x8a1a2a); for (let i = 0; i < 6; i++) b.box(0.072, 0.012, 0.013, 0.07, -0.05 - i * 0.08, 0.05, 0x1a3a1a); b.box(0.07, 0.04, 0.012, 0.07, -0.52, 0.05, 0x8a1a2a); }
        put(D, b, w.x, Y, w.z, Math.atan2(w.nx, w.nz)); D.taps.add({ pos: new THREE.Vector3(w.x + w.nx * 0.1, Y - 0.1, w.z + w.nz * 0.1), r: 0.15, onTap: () => toast(D, '🧢 Grandad\'s cap and scarf. Still on his hook. Nan wouldn\'t have it any other way.', 4) }); return true; } } return 'no wall by the door'; }
    const s = yield* spot(D, side, 0.17, 0.08, 0.24, { lo: 0.5, hi: 1.3 }); if (!s) return 'no room'; yield 1;
    const pic = print(D, 192, 248, (g, w, h) => { const im = grandadPhoto(); if (im) { const sw = im.naturalWidth * 0.74, sh = sw * h / w; g.imageSmoothingQuality = 'high'; g.drawImage(im, im.naturalWidth * 0.1, 0, sw, sh, 0, 0, w, h); return; }
      g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a1a'; g.font = 'italic 24px Georgia'; g.textAlign = 'center'; g.fillText('Grandad', w / 2, h / 2); });
    const b = D.builder(); b.print(pic, 0.12, 0.155, [0, 0.1, 0.0085], [-0.15, 0, 0]); if (!b.thing('xd-frame-grandad')) { b.box(0.15, 0.19, 0.014, 0, 0.1, 0, 0xc8a050, [-0.15, 0, 0]); b.box(0.012, 0.16, 0.01, 0, 0.08, -0.05, 0xc8a050, [0.5, 0, 0]);
    for (let i = 0; i < 3; i++) b.geo(new THREE.SphereGeometry(0.02, 6, 4), 0x2a6a2a, [0.06 + i * 0.012, 0.19, 0.012], [0, 0, i], [1.4, 0.5, 0.5]); for (let i = 0; i < 3; i++) b.sph(0.006, 0.065 + i * 0.008, 0.183, 0.02, 0xd01818); }
    put(D, b, s.x, s.y, s.z, s.ry); D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.1, s.z), r: 0.1, onTap: () => toast(D, '🖼️ Grandad, with a sprig of holly. Nan says Merry Christmas to him every year.', 4) }); return true; });
  run('M34', "Max's and Archie's old leads, hung up with care", () => { const Z = [A.kitchen, A.hall, A.lounge].filter(Boolean); if (!Z.length) return 'no room';
    for (const z of Z) { const fy = floorY(D, z[0], z[1]), Y = fy + 1.5; for (const w of wallsAround(D, z[0], Y, z[1], 4).sort((a, b) => b.d - a.d)) for (const off of [0.6, -0.6, 0.3, -0.3, 1, -1, 0, 1.3, -1.3, 1.6, -1.6, 2, -2, 2.4, -2.4]) { const tx = -w.nz, tz = w.nx, h = D.map.wallRay(w.x + tx * off + w.nx * 0.3, Y, w.z + tz * off + w.nz * 0.3, -w.nx, -w.nz, 0.8); if (!h || !D.map.wallClear(h, 0.12, Y - 0.62, Y + 0.05, 0.12) || !clearOfSigns(D, h, 0.12, Y - 0.62, Y + 0.05)) continue;
      const b = D.builder(); if (b.thing('xd-leads', [0, -0.5645, 0])) for (const [k, name] of [[-0.05, 'MAX'], [0.05, 'ARCHIE']]) b.print(textCard(D, name, { w: 96, h: 48, bg: null, fg: '#3a2a10', font: 'bold 30px Georgia', pad: 4 }), 0.038, 0.019, [k, -0.555, 0.0497]);
      else { b.box(0.2, 0.05, 0.018, 0, 0, 0.009, 0x8a5a32); for (const k of [-0.05, 0.05]) { b.cyl(0.005, 0.005, 0.04, k, 0, 0.036, 0x333333, 6, [Math.PI / 2, 0, 0]); }
      for (const [k, col, name] of [[-0.05, 0xc8102e, 'MAX'], [0.05, 0x1e5ac8, 'ARCHIE']]) { const pts = [new THREE.Vector3(k, 0, 0.05), new THREE.Vector3(k - 0.03, -0.25, 0.05), new THREE.Vector3(k, -0.5, 0.05), new THREE.Vector3(k + 0.03, -0.25, 0.055), new THREE.Vector3(k, 0, 0.055)]; b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 30, 0.005, 4), col);
        b.geo(new THREE.TorusGeometry(0.022, 0.004, 5, 12), 0xc0c4c8, [k, -0.52, 0.05]); const tg = textCard(D, name, { w: 96, h: 64, bg: '#d4af37', fg: '#3a2a10', font: 'bold 30px Georgia' }); b.box(0.034, 0.024, 0.003, k, -0.555, 0.05, 0xd4af37); b.print(tg, 0.032, 0.022, [k, -0.555, 0.052]); } }
      put(D, b, h.x, Y, h.z, Math.atan2(h.nx, h.nz)); D.map.mark(h.x, h.z, 0.25, 0.15, 0, 2);
      D.taps.add({ pos: new THREE.Vector3(h.x + h.nx * 0.05, Y - 0.3, h.z + h.nz * 0.05), r: 0.15, onTap: () => toast(D, '🐾 Max\'s and Archie\'s leads. Kept, with love. Good boys, both of them.', 4) }); return true; } }
    return 'no clear wall'; });
  P('M35', "Teddy's water bowl and his squeaky Christmas pudding", [D.room.dogBed ? [D.room.dogBed.x, D.room.dogBed.z, 1.2] : null, A.kitchen && [...A.kitchen, 2]], ...sz(['dog-bowl', 0.1, 0], 0.34, 0.2, 0.08), { floor: true, inside: hugging(D) }, (b) => {
    if (b.thing('dog-bowl', [-0.05, 0, 0])) { if (b.thing('xd-squeaky-pud', [0.125, 0, 0.03], [0, -0.3, 0])) return bowlTap(D); b.geo(new THREE.SphereGeometry(0.035, 16, 12), 0x5a2a10, [0.125, 0.03, 0.03], [0, 0, 0], [1, 0.9, 1]); b.geo(new THREE.SphereGeometry(0.036, 16, 8, 0, TAU, 0, 0.9), 0xffffff, [0.125, 0.03, 0.03]); b.geo(new THREE.SphereGeometry(0.008, 8, 6), 0xd01818, [0.125, 0.068, 0.03]); return bowlTap(D); }
    b.cyl(0.08, 0.09, 0.05, -0.07, 0.025, 0, 0xc8102e, 18); b.cyl(0.068, 0.068, 0.003, -0.07, 0.042, 0, 0x9ac8e8, 18); const t = textCard(D, 'TEDDY', { w: 96, h: 32, bg: '#c8102e', fg: '#fff', font: 'bold 24px Arial' }); b.print(t, 0.06, 0.02, [-0.07, 0.025, 0.088]);
    b.geo(new THREE.SphereGeometry(0.035, 12, 8), 0x5a2a10, [0.1, 0.03, 0], [0, 0, 0], [1, 0.9, 1]); b.geo(new THREE.SphereGeometry(0.036, 12, 6, 0, TAU, 0, 0.9), 0xffffff, [0.1, 0.03, 0]); b.geo(new THREE.SphereGeometry(0.008, 6, 4), 0xd01818, [0.1, 0.068, 0]);
    return bowlTap(D);
  });
  function bowlTap(D) { return { after: (s) => D.taps.add({ pos: new THREE.Vector3(s.x, s.y + 0.03, s.z), r: 0.1, onTap: () => { D.snd('squeak', new THREE.Vector3(s.x, s.y, s.z), 0.6); const td = D.game.teddy; if (td && td.pet) td.happyT = 3; toast(D, '🐶 SQUEAK! Teddy\'s ears go up.', 2); } }) }; }
  P('M36', "Teddy's treats jar", [A.kc, A.island], ...sz(['treats-jar'], 0.12, 0.12, 0.2), { anywhere: false, lo: 0.8, hi: 1.1 }, (b) => {
    if (b.thing('treats-jar')) return;
    b.cyl(0.05, 0.05, 0.14, 0, 0.07, 0, 0xdde8ec, 16); b.cyl(0.052, 0.052, 0.03, 0, 0.155, 0, 0xc8102e, 16); b.sph(0.015, 0, 0.175, 0, 0xc8102e);
    for (let i = 0; i < 14; i++) b.geo(new THREE.CapsuleGeometry(0.008, 0.02, 3, 5), 0xb87a3a, [Math.cos(i) * 0.03, 0.015 + i * 0.006, Math.sin(i * 2) * 0.03], [i, i, 0]);
    const t = textCard(D, "TEDDY'S TREATS (NOT FOR MICHAEL)", { w: 160, h: 64, bg: '#ffffff', fg: '#c8102e', font: 'bold 20px Arial' }); b.print(t, 0.085, 0.034, [0, 0.07, 0.0505]);
  });
  P('M37', "Lisa's work fleece, folded, her name badge on it", [A.spare, A.kitchen && [...A.kitchen, 2.4], ...side], ...sz(['asda-jacket'], 0.32, 0.26, 0.08), { lo: 0.3, hi: 1.2 }, (b) => {
    if (b.thing('asda-jacket')) return;
    b.box(0.3, 0.05, 0.24, 0, 0.025, 0, 0x2a8a3a); b.box(0.29, 0.012, 0.23, 0, 0.055, 0, 0x2a8a3a); b.box(0.02, 0.004, 0.2, -0.05, 0.062, 0, 0x6a6a6a);      // the zip
    const t = textCard(D, 'LISA · HAPPY TO HELP', { w: 160, h: 48, bg: '#ffffff', fg: '#2a8a3a', font: 'bold 18px Arial', border: '#2a8a3a' }); b.box(0.08, 0.003, 0.025, 0.07, 0.063, -0.05, 0xffffff); b.flat(t, 0.078, 0.023, 0.07, 0.065, -0.05, 0);
  });
  P('M38', "Jimmy's school lanyard and a card from the kids", [A.spare, ...side], 0.24, 0.2, 0.15, { lo: 0.3, hi: 1.2 }, (b) => {
    const ly = b.thing('lanyard', [-0.04, 0, 0.02]), pts = []; for (let i = 0; !ly && i <= 20; i++) { const a = i / 20 * TAU; pts.push(new THREE.Vector3(Math.cos(a) * 0.06 - 0.04, 0.003, Math.sin(a) * 0.08)); } if (!ly) b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 30, 0.004, 3), 0x1a3ac8, [0, 0, 0], [0, 0, 0], [1, 0.3, 1]);
    const id = ly ? null : textCard(D, 'MR CAHALANE · STAFF', { w: 128, h: 80, bg: '#ffffff', fg: '#1a3ac8', font: 'bold 18px Arial' }); if (id) b.box(0.055, 0.003, 0.085, -0.04, 0.003, 0.1, 0xffffff), b.flat(id, 0.05, 0.03, -0.04, 0.005, 0.11, 0);
    if (b.thing('xd-kids-card', [0.075, 0, 0.02], [0, 0.35, 0])) return; const card = print(D, 128, 160, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e83a2a'; g.font = 'bold 15px Comic Sans MS, cursive'; g.textAlign = 'center'; g.fillText('TO MR C', w / 2, 24); g.fillStyle = '#1a3ac8'; g.fillText('BEST TEACHER', w / 2, 46); g.fillText('EVER!!!', w / 2, 66); g.fillStyle = '#2a8a3a'; g.beginPath(); g.moveTo(64, 80); g.lineTo(94, 140); g.lineTo(34, 140); g.fill(); g.fillStyle = '#ffd400'; g.beginPath(); g.arc(64, 80, 6, 0, TAU); g.fill(); g.fillStyle = '#c84a8a'; g.font = '11px cursive'; g.fillText('from class 4 (we love Fortnite)', w / 2, 154); });
    for (const s of [1, -1]) { b.box(0.08, 0.1, 0.002, 0.06 + s * 0.017, 0.05, 0, 0xffffff, [0, s * 0.6, 0]); } b.print(card, 0.075, 0.095, [0.075, 0.05, 0.026], [0, 0.6, 0]);
  });
  P('M39', "Charli's suitcase, covered in airline tags", [A.spare, A.bed, A.hall && [...A.hall, 2]], 0.46, 0.28, 0.72, { floor: true, inside: nearWall(D, 0.32) }, (b) => {
    b.box(0.42, 0.62, 0.24, 0, 0.33, 0, 0xe8a0b8); for (let i = 0; i < 4; i++) b.box(0.425, 0.012, 0.245, 0, 0.1 + i * 0.15, 0, 0xd88aa8); b.box(0.02, 0.6, 0.004, 0, 0.33, 0.122, 0xb06a88);
    for (const s of [-1, 1]) { b.cyl(0.02, 0.02, 0.025, s * 0.16, 0.02, 0.08, 0x222222, 10, [0, 0, Math.PI / 2]); b.cyl(0.02, 0.02, 0.025, s * 0.16, 0.02, -0.08, 0x222222, 10, [0, 0, Math.PI / 2]); b.box(0.012, 0.12, 0.012, s * 0.06, 0.7, -0.08, 0x8a8e92); } b.box(0.14, 0.015, 0.02, 0, 0.765, -0.08, 0x222222);
    const T = ['TFS', 'DXB', 'DPS', 'JFK', 'ACE', 'IBZ']; T.forEach((t, i) => { const u = textCard(D, t, { w: 64, h: 128, bg: ['#ffffff', '#f0e050', '#e8f0ff'][i % 3], fg: '#c8102e', font: '900 26px Arial', border: '#1a1a1a' }); b.print(u, 0.05, 0.1, [-0.15 + i * 0.06, 0.45 - (i % 2) * 0.12, 0.1225], [0, 0, (i - 2.5) * 0.08]); });
  });
  P('M40', "Paul's toolbox, a roll of string and the gaffer tape", [A.util, A.kitchen && [...A.kitchen, 2.5], A.spare, A.hall && [...A.hall, 2]], 0.44, 0.24, 0.28, { floor: true, inside: nearWall(D, 0.32) }, (b) => {
    b.box(0.42, 0.18, 0.22, 0, 0.09, 0, 0xc8302a); b.box(0.42, 0.012, 0.22, 0, 0.186, 0, 0xa8201a); b.box(0.2, 0.015, 0.025, 0, 0.215, 0, 0x1a1a1a); for (const s of [-1, 1]) b.box(0.02, 0.03, 0.02, s * 0.1, 0.2, 0, 0x1a1a1a);
    b.box(0.06, 0.03, 0.006, 0, 0.13, 0.112, 0xc0c4c8); const lab = textCard(D, 'PAUL\'S. HANDS OFF.', { w: 160, h: 40, bg: '#ffffff', fg: '#111', font: 'bold 18px Arial' }); b.print(lab, 0.12, 0.03, [0, 0.07, 0.111]);
    b.geo(new THREE.TorusGeometry(0.035, 0.022, 8, 16), 0x9a9a9a, [-0.1, 0.2, 0.05], [Math.PI / 2, 0, 0]); b.cyl(0.04, 0.04, 0.04, 0.12, 0.213, 0.04, 0xc9b48a, 14); b.cyl(0.012, 0.012, 0.042, 0.12, 0.213, 0.04, 0x8a6a3a, 8);      // gaffer tape, a ball of string
  });
}
