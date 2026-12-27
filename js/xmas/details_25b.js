// LITTLE DETAILS: THE FIRST TWENTY-FIVE, 14 to 25
//  14  Christmas cards on strings across the walls (folded over the ribbon, swaying as people pass; tap one to read it)
//  15  a neighbour's cat (Biscuit, a ginger tabby) wandering along the fences and across the gardens
//  16  leaflets and hand-delivered cards coming through the letterbox now and then (the snap, the flutter, the pile)
//  17  wind chimes on the deck (swaying in the gusts, chiming when the striker swings into them)
//  18  birds on the fence that fly off when you get close (and come back)
//  19  smoke from the neighbours' chimneys (Tewkes); vapour from the park homes' flues (Sandy Bay)
//  20  curtains moving in the breeze when a door to outside is open
//  21  paper hats from the crackers, slipping down over people's eyes (and pushed back up)
//  22  someone always asleep on the sofa after dinner, snoring softly (Zzz)
//  23  pine needles under the tree
//  24  a funny doormat at each door
//  25  reflections in the TV screen (tap the TV to switch it off and see the room in it)
import * as THREE from 'three';
import * as things from '../things.js';
import { sameFor } from '../perf.js';
import { part } from '../geo.js';
import { Lot } from './lot.js';
import { later } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { clamp, smooth, TAU, rng, ownTex, quadGeo } from './details_core.js';
import { looseBy, worldPos, frontDoor, ledges, skyline, wallsAround, clearOfSigns, coffeeTable, anchorsOf } from './details_find.js';
import { floorY, put, obj, toast, who, print, textCard, pick, aimMix, blobGlow } from './details_25.js';
import { HABITS } from './habits.js'; import { borrow } from '../sunview.js';

const NOBODY = [];
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), _c = new THREE.Color();

export function build25b(D, run) {
  run('R14', 'Christmas cards on strings', () => cardStrings(D));
  run('R15', "a neighbour's cat", () => cat(D));
  run('R16', 'post through the letterbox', () => letterbox(D));
  run('R17', 'wind chimes', () => windChimes(D));
  run('R18', 'birds on the fence', () => birds(D));
  run('R19', "smoke from the neighbours' chimneys", () => chimneys(D));
  run('R20', 'curtains in the breeze', () => curtains(D));
  run('R21', 'paper hats slipping', () => paperHats(D));
  run('R22', 'asleep on the sofa', () => sleeper(D));
  run('R23', 'pine needles under the tree', () => needles(D));
  run('R24', 'funny doormats', () => doormats(D));
  run('R25', 'reflections in the oven and TV', () => reflections(D));
}

// ================================================================ 14. CARDS ON STRINGS
const CARD_ART = ['robin', 'tree', 'snowman', 'star', 'santa', 'holly', 'bauble', 'pud', 'deer', 'house'];
const CARD_FROM = ['To Joan, Merry Christmas! Love Pat & Ron xx', 'Joanie! Bingo Weds. Bring your dabber. Maureen x', 'To Nan, love you lots, Charli xx (from Lanzarote!)', 'Merry Christmas Joan, from all at the clubhouse', 'Dear Joan, thank you for the leaflets! Val x',
  'To Mum, love Karen & Paul xx', 'To Mum, love Lisa, Michael, Sophie, Jimmy (and Teddy) xx', 'Joan, see you at the club do! Big Sue', 'To Nan, best Nan ever. Tommy x', 'Season\'s greetings from Brenda (80 this year!)'];
export function cardArt(D, k) {
  const art = CARD_ART[k % CARD_ART.length];
  return print(D, 96, 128, (g, w, h) => {
    const bgs = { robin: '#f4efe2', tree: '#1e3a6a', snowman: '#9ac0e0', star: '#101a40', santa: '#c8102e', holly: '#f6f2e6', bauble: '#1e5a2a', pud: '#f6efe0', deer: '#7a1a24', house: '#24304a' };
    g.fillStyle = bgs[art]; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4af37'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10);
    const cx = w / 2, cy = h * 0.45;
    const C = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); };
    switch (art) {
      case 'robin': C('#6a4a2a', () => g.ellipse(cx, cy, 22, 18, 0, 0, TAU)); C('#d84a1a', () => g.ellipse(cx + 8, cy + 2, 11, 12, 0, 0, TAU)); C('#6a4a2a', () => g.arc(cx + 14, cy - 14, 9, 0, TAU)); C('#111', () => g.arc(cx + 17, cy - 15, 2, 0, TAU)); C('#e0a020', () => { g.moveTo(cx + 22, cy - 14); g.lineTo(cx + 30, cy - 12); g.lineTo(cx + 22, cy - 10); }); g.fillStyle = '#5a3a1a'; g.fillRect(cx - 30, cy + 18, 60, 4); break;
      case 'tree': C('#2a7a3a', () => { g.moveTo(cx, cy - 34); g.lineTo(cx + 26, cy + 22); g.lineTo(cx - 26, cy + 22); }); g.fillStyle = '#6a4a2a'; g.fillRect(cx - 4, cy + 22, 8, 10); for (let i = 0; i < 9; i++) C(['#ff4040', '#ffd040', '#40a0ff'][i % 3], () => g.arc(cx - 16 + (i * 7) % 32, cy - 14 + i * 4, 2.5, 0, TAU)); C('#ffd84a', () => g.arc(cx, cy - 36, 5, 0, TAU)); break;
      case 'snowman': C('#fff', () => g.arc(cx, cy + 14, 20, 0, TAU)); C('#fff', () => g.arc(cx, cy - 12, 13, 0, TAU)); C('#e07020', () => { g.moveTo(cx, cy - 12); g.lineTo(cx + 12, cy - 10); g.lineTo(cx, cy - 8); }); g.fillStyle = '#c8102e'; g.fillRect(cx - 14, cy - 2, 28, 5); g.fillStyle = '#222'; g.fillRect(cx - 10, cy - 34, 20, 10); break;
      case 'star': for (let i = 0; i < 30; i++) C('#fff', () => g.arc((i * 37) % w, (i * 53) % (h * 0.8), 1, 0, TAU)); C('#ffd84a', () => { for (let s = 0; s < 10; s++) { const a = s / 10 * TAU, r = s % 2 ? 8 : 22; g.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); } }); break;
      case 'santa': C('#f1c3a5', () => g.arc(cx, cy, 16, 0, TAU)); C('#fff', () => g.ellipse(cx, cy + 14, 18, 14, 0, 0, TAU)); C('#a00', () => { g.moveTo(cx - 18, cy - 8); g.lineTo(cx + 18, cy - 8); g.lineTo(cx + 22, cy - 36); }); C('#fff', () => g.arc(cx + 22, cy - 36, 5, 0, TAU)); break;
      case 'holly': for (const s of [-1, 1]) C('#2a6a2a', () => g.ellipse(cx + s * 14, cy, 18, 8, s * 0.5, 0, TAU)); for (const [dx, dy] of [[0, -4], [-6, 4], [6, 4]]) C('#d01818', () => g.arc(cx + dx, cy + dy, 6, 0, TAU)); break;
      case 'bauble': C('#d4af37', () => g.arc(cx, cy + 4, 24, 0, TAU)); g.fillStyle = '#c0c0c0'; g.fillRect(cx - 6, cy - 26, 12, 8); C('rgba(255,255,255,0.6)', () => g.arc(cx - 8, cy - 4, 6, 0, TAU)); break;
      case 'pud': C('#5a2a10', () => g.arc(cx, cy + 6, 24, Math.PI, 0)); g.fillStyle = '#5a2a10'; g.fillRect(cx - 24, cy + 6, 48, 10); C('#fff', () => { g.moveTo(cx - 24, cy + 2); for (let i = 0; i <= 8; i++) g.lineTo(cx - 24 + i * 6, cy - 12 + (i % 2) * 8); g.lineTo(cx + 24, cy + 2); }); C('#2a6a2a', () => g.ellipse(cx, cy - 18, 8, 4, 0, 0, TAU)); C('#d01818', () => g.arc(cx, cy - 16, 3, 0, TAU)); break;
      case 'deer': C('#a06a3a', () => g.ellipse(cx, cy + 6, 22, 12, 0, 0, TAU)); C('#a06a3a', () => g.arc(cx + 18, cy - 12, 8, 0, TAU)); g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 16, cy - 18); g.lineTo(cx + 10, cy - 32); g.moveTo(cx + 22, cy - 18); g.lineTo(cx + 28, cy - 32); g.stroke(); C('#ff2020', () => g.arc(cx + 25, cy - 11, 3, 0, TAU)); break;
      default: g.fillStyle = '#f6f0e0'; g.fillRect(cx - 22, cy - 6, 44, 30); C('#c8102e', () => { g.moveTo(cx - 28, cy - 6); g.lineTo(cx, cy - 28); g.lineTo(cx + 28, cy - 6); }); g.fillStyle = '#ffd860'; g.fillRect(cx - 14, cy + 2, 10, 10); g.fillRect(cx + 4, cy + 2, 10, 10); for (let i = 0; i < 24; i++) C('#fff', () => g.arc((i * 29) % w, (i * 41) % h, 1.3, 0, TAU));
    }
    g.fillStyle = '#d4af37'; g.font = 'italic bold 13px Georgia'; g.textAlign = 'center'; g.fillText(k % 3 === 0 ? 'Merry Christmas' : k % 3 === 1 ? 'Season\'s Greetings' : 'Happy Christmas', cx, h - 16);
  });
}
export function cardInside(D, k) { return textCard(D, CARD_FROM[k % CARD_FROM.length], { w: 96, h: 128, bg: '#fbf8f0', fg: '#1a2a6a', hand: true, font: 'bold 18px x', pad: 8 }); }
function* cardStrings(D) {
  const z = D.room.zones || {}, rooms = D.place === 'tewkes' ? [z.lounge, z.dining, z.hall] : [z.lounge, z.kitchen, z.hall, z.corridor, z.yellowBedroom];
  let made = 0;
  for (const rz of rooms) { if (!rz || made >= 2) continue;
    const cx = (rz.x0 + rz.x1) / 2, cz = (rz.z0 + rz.z1) / 2, fy = floorY(D, cx, cz);
    for (const Y of [fy + 1.92, fy + 1.78]) { if (made >= 2) break; yield 1;
    const walls = wallsAround(D, cx, Y, cz, 6).sort((a, b) => b.d - a.d);
    let got = null;
    for (const w of walls) { const tx = -w.nz, tz = w.nx;
      for (const half of [0.95, 0.75, 0.6]) { for (const off of [0, 0.5, -0.5, 1, -1]) { yield 1; const hx = w.x + tx * off, hz = w.z + tz * off, h = D.map.wallRay(hx + w.nx * 0.3, Y, hz + w.nz * 0.3, -w.nx, -w.nz, 0.8); if (!h) continue;
        if (D.map.wallClear(h, half + 0.08, Y - 0.3, Y + 0.06, 0.1) && clearOfSigns(D, h, half + 0.03, Y - 0.22, Y + 0.04)) { got = { h, half }; break; } } if (got) break; }
      if (got) break; }
    if (!got) continue; yield 1;
    yield* makeString(D, got.h, got.half, Y, made * 5); made++; break; }
  }
  return made ? true : 'no clear wall for a string of cards';
}
function* makeString(D, h, half, Y, k0) {
  const ry = Math.atan2(h.nx, h.nz), tx = Math.cos(ry), tz = -Math.sin(ry), n = Math.max(4, Math.round(half * 2 / 0.17));
  // the ribbon (red, sagging), two brass pins
  const rib = D.builder(), pts = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20, s = (u - 0.5) * 2 * half; pts.push(new THREE.Vector3(h.x + tx * s + h.nx * 0.025, Y - Math.sin(u * Math.PI) * 0.07, h.z + tz * s + h.nz * 0.025)); }
  rib.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0025, 4), 0xc8102e);
  for (const s of [-1, 1]) rib.cyl(0.005, 0.005, 0.025, h.x + tx * s * half + h.nx * 0.012, Y, h.z + tz * s * half + h.nz * 0.012, 0xd4af37, 6, [Math.PI / 2, 0, ry]);
  D.statics.add(rib); yield 1;
  // the cards: each folded over the ribbon (the picture hanging on the room's side, the message behind), all in one mesh that
  // sways in the shader (each card about its own fold)
  const pos = [], uvs = [], piv = [], ph = [], nor = [];
  for (let i = 0; i < n; i++) { yield 1;
    const u = (i + 0.5) / n, s = (u - 0.5) * 2 * half * 0.92, py = Y - Math.sin(u * Math.PI) * 0.07 + 0.002;
    const P = new THREE.Vector3(h.x + tx * s + h.nx * 0.025, py, h.z + tz * s + h.nz * 0.025), w = 0.1, hh = 0.13, k = k0 + i;
    const front = cardArt(D, k); yield 1; const inside = cardInside(D, k), ang = 0.1 + (i % 3) * 0.03;
    for (const [side, uv, flip] of [[1, front, false], [1, inside, true], [-1, inside, false], [-1, front, true]]) {
      const g = quadGeo(w, hh, uv, flip); g.translate(0, -hh / 2, 0); if (flip) g.rotateY(Math.PI);
      g.rotateX(side * ang); g.translate(0, 0, side * (flip ? -0.0006 : 0.0006)); g.rotateY(ry); g.translate(P.x, P.y, P.z);
      const p = g.attributes.position, a = g.attributes.uv, nn = g.attributes.normal, idx = g.index.array;
      for (const j of idx) { pos.push(p.getX(j), p.getY(j), p.getZ(j)); uvs.push(a.getX(j), a.getY(j)); nor.push(nn.getX(j), nn.getY(j), nn.getZ(j)); piv.push(P.x, P.y, P.z); ph.push(i * 1.7); }
      if (side < 0 && !flip) break;
    }
    D.taps.add({ pos: P.clone().add(new THREE.Vector3(h.nx * 0.03, -0.06, h.nz * 0.03)), r: 0.07, onTap: () => { amps[i] = 0.5; toast(D, '💌 "' + CARD_FROM[k % CARD_FROM.length] + '"', 3.5); D.snd('rustle', P, 0.3); } }); yield 1;
  }
  yield 1; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aPiv', new THREE.Float32BufferAttribute(piv, 3)); g.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1));
  const amps = new Float32Array(n).fill(0.02), aAmp = new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1); g.setAttribute('aAmp', aAmp);
  const perCard = pos.length / 3 / n;
  const mat = D.atlas.mat.clone(); const U = { uT: { value: 0 }, uAx: { value: new THREE.Vector3(tx, 0, tz) } };
  mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uT; uniform vec3 uAx; attribute vec3 aPiv; attribute float aPh; attribute float aAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; { float an = aAmp * sin(uT * 2.3 + aPh) + 0.01 * sin(uT * 0.7 + aPh); vec3 d = position - aPiv; float c = cos(an), s = sin(an); transformed = aPiv + d * c + cross(uAx, d) * s + uAx * dot(uAx, d) * (1.0 - c); }`); };
  const mesh = new THREE.Mesh(g, mat); mesh.userData.details = true; D.scene.add(mesh);
  const mid = new THREE.Vector3(h.x, Y, h.z);
  D.tick((dt) => {
    U.uT.value = D.t;
    // someone walking past makes them swing a little
    const cast = D.game.cast || NOBODY, nc = cast.length;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, s = (u - 0.5) * 2 * half, x = h.x + tx * s, z = h.z + tz * s; for (let j = -1; j < nc; j++) { const p = j < 0 ? D.player.head : cast[j].rag.root, dx = p.x - x, dz = p.z - z; if (dx < 0.71 && dx > -0.71 && dz < 0.71 && dz > -0.71 && Math.hypot(dx, dz) < 0.7) amps[i] = Math.max(amps[i], 0.18); } amps[i] += (0.02 - amps[i]) * Math.min(1, dt * 0.6); }
    for (let i = 0; i < n; i++) for (let j = 0; j < perCard; j++) aAmp.array[i * perCard + j] = amps[i]; aAmp.needsUpdate = true;
  }, mid, 12);
}

// ================================================================ 15. THE NEIGHBOUR'S CAT
function catModel(D) {
  // every rigid piece one vertex-coloured mesh (the body, the head, each leg, each bit of tail): 11 draws for the whole cat
  const part = (list, id) => { const b = D.builder(); if (!b.thing('xd-cat-' + id)) for (const [g, c, p, r = [0, 0, 0], sc = [1, 1, 1]] of list) b.geo(g, c, p, r, sc); const m = b.mesh(D.atlas); m.traverse(o => { o.userData.details = true; }); return m; };
  const GIN = 0xd88a3a, DK = 0xa8601e, WH = 0xf6efe4;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const bl = [[new THREE.SphereGeometry(0.1, 12, 8), GIN, [0, 0.2, 0], [0, 0, 0], [0.85, 0.8, 1.9]], [new THREE.SphereGeometry(0.05, 8, 6), WH, [0, 0.17, 0.13], [0, 0, 0], [1, 1, 1.2]]];
  for (let i = 0; i < 4; i++) bl.push([new THREE.TorusGeometry(0.083, 0.008, 4, 12, Math.PI), DK, [0, 0.2, -0.1 + i * 0.065], [0, Math.PI / 2, 0]]);      // tabby stripes
  body.add(part(bl, 'body'));
  const head = new THREE.Group(); head.position.set(0, 0.29, 0.2); body.add(head);
  const hl = [[new THREE.SphereGeometry(0.065, 12, 10), GIN, [0, 0, 0], [0, 0, 0], [1.1, 0.95, 1]], [new THREE.SphereGeometry(0.03, 8, 6), WH, [0, -0.02, 0.05], [0, 0, 0], [1.3, 0.8, 0.8]], [new THREE.SphereGeometry(0.007, 6, 4), 0xe08a8a, [0, -0.008, 0.07]]];
  for (const s of [-1, 1]) { hl.push([new THREE.ConeGeometry(0.025, 0.05, 4), GIN, [s * 0.038, 0.06, -0.005], [0, 0, -s * 0.25]]); hl.push([new THREE.SphereGeometry(0.009, 6, 6), 0x3a8a3a, [s * 0.025, 0.012, 0.056]]); }
  head.add(part(hl, 'head'));
  const legs = []; for (const [x, z] of [[-0.045, 0.12], [0.045, 0.12], [-0.045, -0.12], [0.045, -0.12]]) { const l = new THREE.Group(); l.position.set(x, 0.17, z); l.add(part([[new THREE.CylinderGeometry(0.018, 0.014, 0.17, 6), GIN, [0, -0.085, 0]], [new THREE.SphereGeometry(0.02, 6, 4), WH, [0, -0.168, 0.006], [0, 0, 0], [1, 0.6, 1.3]]], 'leg')); body.add(l); legs.push(l); }
  const tail = []; let par = body; for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(0, i ? 0.05 : 0.23, i ? 0 : -0.18); if (!i) t.rotation.x = -0.9; t.add(part([[new THREE.CylinderGeometry(0.014, 0.016, 0.055, 6), i % 2 ? DK : GIN, [0, 0.027, 0]]], 'tail')); par.add(t); par = t; tail.push(t); }
  return { root, body, head, legs, tail };
}
function cat(D) {
  const runs = ledges(D, { minLen: 3 }).filter(r => r.y - floorY(D, (r.ax + r.bx) / 2, (r.az + r.bz) / 2) < 2.1);
  const R = D.room.roamArea || [];
  const C = catModel(D); D.scene.add(C.root); C.root.visible = false;
  // her round: along a fence top (or along the lawn if there's no fence), sit and wash, jump down, off she goes
  const lawn = D.room.lawn;
  const routes = runs.slice(0, 6).map(r => ({ a: new THREE.Vector3(r.ax, r.y, r.az), b: new THREE.Vector3(r.bx, r.y, r.bz), top: true }));
  if (lawn) routes.push({ a: new THREE.Vector3(lawn.x0 + 0.3, 0, lawn.z0 + 0.4), b: new THREE.Vector3(lawn.x1 - 0.3, 0, lawn.z0 + 0.4), top: false });
  if (!routes.length) return 'nowhere for the cat to walk';
  let st = { k: 'away', t: 10 + Math.random() * 15 }, r = null, u = 0, dir = 1, meowT = 5;
  const place = (p, yaw) => { C.root.position.copy(p); C.root.rotation.y = yaw; };
  D.tick((dt) => {
    st.t -= dt; const T = D.t;
    if (st.k === 'away') { C.root.visible = false; if (st.t < 0) { r = pick(routes); dir = Math.random() < 0.5 ? 1 : -1; u = dir > 0 ? 0 : 1; st = { k: 'walk', t: 99 }; C.root.visible = true; } return; }
    const a = r.a, b = r.b, L = a.distanceTo(b), yaw = Math.atan2((b.x - a.x) * dir, (b.z - a.z) * dir);
    const sp = r.top ? 0.35 : 0.45;
    if (st.k === 'walk') {
      u += dir * sp * dt / L; const p = _v.copy(a).lerp(b, clamp(u, 0, 1)); if (!r.top) p.y = floorY(D, p.x, p.z);
      place(p, yaw); const ph = T * 7;
      C.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5; }); C.body.position.y = Math.abs(Math.sin(ph)) * 0.008; C.head.rotation.set(0, Math.sin(T * 0.7) * 0.3, 0);
      C.tail.forEach((t, i) => { t.rotation.z = Math.sin(T * 2 + i * 0.6) * 0.15; if (i) t.rotation.x = 0.15; });
      // you're close: she stops and looks; Teddy's close: she's off quicker
      const me = D.player.head, dMe = Math.hypot(me.x - p.x, me.z - p.z);
      if (dMe < 2 && (meowT -= dt) < 0) { meowT = 12; D.snd('meow', p, 0.5); st = { k: 'look', t: 3 }; return; }
      if (Math.random() < dt * 0.05 && u > 0.25 && u < 0.75) { st = { k: 'sit', t: 8 + Math.random() * 8 }; return; }
      if (u <= 0 || u >= 1) { st = r.top ? { k: 'jump', t: 0.6, from: p.clone(), yaw } : { k: 'away', t: 60 + Math.random() * 60 }; }
      return; }
    if (st.k === 'look' || st.k === 'sit') { const p = C.root.position, me = D.player.head; const want = Math.atan2(me.x - p.x, me.z - p.z) - C.root.rotation.y;
      C.head.rotation.y += (clamp(Math.atan2(Math.sin(want), Math.cos(want)), -1, 1) - C.head.rotation.y) * Math.min(1, dt * 3);
      C.legs.forEach((l, i) => { l.rotation.x = st.k === 'sit' && i > 1 ? -1.2 : 0; }); C.body.rotation.x = st.k === 'sit' ? -0.35 : 0; C.body.position.y = st.k === 'sit' ? -0.04 : 0;
      if (st.k === 'sit') { C.head.rotation.x = Math.sin(T * 6) > 0.7 ? 0.5 : 0.1; C.legs[0].rotation.x = Math.sin(T * 6) > 0.7 ? -1.4 : 0; }      // (washing: a paw up to the face)
      C.tail.forEach((t, i) => { t.rotation.z = Math.sin(T * 1.2 + i) * 0.3; });
      if (st.t < 0) { C.body.rotation.x = 0; C.body.position.y = 0; C.head.rotation.x = 0; st = { k: 'walk', t: 99 }; if (Math.random() < 0.3) D.snd('purr', p, 0.3); } return; }
    if (st.k === 'jump') { const k = 1 - st.t / 0.6, p = st.from.clone(); p.x += Math.sin(st.yaw) * 0.6 * k; p.z += Math.cos(st.yaw) * 0.6 * k; const gy = floorY(D, p.x, p.z); p.y = st.from.y + (gy - st.from.y) * k + Math.sin(k * Math.PI) * 0.25; place(p, st.yaw); C.legs.forEach(l => { l.rotation.x = 0.6; });
      if (st.t < 0) st = { k: 'away', t: 50 + Math.random() * 70 }; }
  });
  D.catAt = () => C.root.visible ? C.root.position : null;
  return true;
}

// ================================================================ 16. THE LETTERBOX
const LEAFLETS = [['SANDY BAY CLUBHOUSE · BOXING DAY BINGO 2PM · EYES DOWN!', '#ffe14a', '#1a1a6a'], ['Christmas card: "To Joan, from Maureen & Den xx" (hand delivered!)', '#c8102e', '#ffffff'], ['PIZZA · 2 FOR 1 · OPEN BOXING DAY', '#ffffff', '#c81e2a'],
  ['Have you seen BISCUIT? (ginger tabby) She\'s fine, she\'s just nosey. Val, no. 9', '#f4f0e6', '#2a2a2a'], ['CAROLS ROUND THE TREE · CLUBHOUSE · 6PM · MINCE PIES', '#1e5a2a', '#ffd84a'], ['WINDOW CLEANER · NEW YEAR SPECIAL · ASK FOR DEL', '#9ad0f0', '#1a2a4a'],
  ['Christmas card: "Merry Christmas Joan! The Johnsons, no. 11"', '#1e3a8a', '#ffffff'], ['AQUA AEROBICS RESTARTS 2 JAN · BRING A FRIEND', '#4ac0c8', '#ffffff']];
function letterbox(D) {
  const fd = frontDoor(D); if (!fd) return 'no front door found';
  const M = D.map, inX = fd.inX, inZ = fd.inZ;
  // where the post lands: the floor just inside the door
  const land = M.place(fd.x + inX * 0.45, fd.z + inZ * 0.45, 0.24, 0.2, 0.02, { rad: 0.35, floorOnly: true, mark: false }); if (!land) return 'no floor inside the front door';
  const uvs = LEAFLETS.map(([t, bg, fg]) => textCard(D, t, { w: 160, h: 224, bg, fg, font: 'bold 24px Arial', border: fg, pad: 12 }));
  const pile = []; const mail = (P) => {
    const k = Math.floor(Math.random() * LEAFLETS.length), b = D.builder(); b.print(uvs[k], 0.15, 0.21, [0, 0, 0], [0, 0, 0]); b.print(uvs[(k + 3) % uvs.length], 0.15, 0.21, [0, 0, -0.0008], [0, Math.PI, 0]);
    const g = b.mesh(D.atlas); D.scene.add(g); const start = new THREE.Vector3(fd.x + inX * 0.06, fd.y + 0.85, fd.z + inZ * 0.06);
    g.position.copy(start); const tgt = new THREE.Vector3(land.x + (Math.random() - 0.5) * 0.18, land.y + 0.002 + pile.length * 0.0012, land.z + (Math.random() - 0.5) * 0.12), ry = Math.random() * TAU;
    const f = { g, t: 0, start, tgt, ry, k }; pile.push(f); if (pile.length > 7) { const o = pile.shift(); D.scene.remove(o.g); }
  };
  let next = 25 + Math.random() * 40;
  const P = new THREE.Vector3(fd.x, fd.y + 0.8, fd.z);
  D.post = () => { D.snd('letterbox', P, 0.9); later(() => { mail(); D.snd('paperFall', P, 0.5); }, 120);
    const m = who(D, 'michael'); if (m && m.distToPlayer < 14 && Math.random() < 0.6) later(() => m.say(pick(['POST! ...Oh. It\'s Christmas Day. It\'s a leaflet.', 'Forty years I did that round. Never on Christmas Day.', 'That letterbox wants a new spring. I can tell from here.', 'Leaflet. Second class, I\'d say.']), 3), 1200);
    const n = who(D, 'joan'); if (n && Math.random() < 0.3) later(() => n.say('Ooh, is that for me? I do the leaflets round here, you know.', 3), 2600); };
  D.tick((dt) => {
    if ((next -= dt) < 0) { next = 120 + Math.random() * 150; D.post(); }
    for (const f of pile) { if (f.t >= 1) continue; f.t = Math.min(1, f.t + dt / 1.1); const k = f.t, e = k * k;
      f.g.position.lerpVectors(f.start, f.tgt, k); f.g.position.y = f.start.y + (f.tgt.y - f.start.y) * e + Math.sin(k * 9) * 0.02 * (1 - k);
      f.g.rotation.set(-Math.PI / 2 * Math.min(1, k * 1.3) + Math.sin(k * 12) * 0.3 * (1 - k), f.ry * k, Math.sin(k * 7) * 0.4 * (1 - k)); }
  }, P, 30);
  D.taps.add({ pos: () => pile.length ? pile[pile.length - 1].g.position : _u.set(0, -99, 0), r: 0.14, live: () => pile.length > 0, onTap: () => { const f = pile[pile.length - 1]; toast(D, '✉️ ' + LEAFLETS[f.k][0], 4); D.snd('rustle', f.g.position, 0.3); } });
  D.frontDoor = fd;
  return fd.found ? true : true;
}

// ================================================================ 17. WIND CHIMES
function* windChimes(D) {
  const dz = D.room.zones && D.room.zones.deck; if (!dz) return 'no deck';
  const M = D.map; let spot = null;
  // somewhere on the deck with a roof edge or the eaves overhead (between 2 and 3.2 m up) to hang them from, not in the way
  for (let z = dz.z0 + 0.2; z < dz.z1 - 0.2 && !spot; z += 0.15) for (let x = dz.x0 + 0.2; x < dz.x1 - 0.2; x += 0.15) { const i = M.idx(x, z); if (i < 0 || D.room.indoors(x, z)) continue; const fl = M.floor[i]; if (Math.abs(M.top[i] - fl) > 0.02) continue; const ab = M.above[i] - fl; if (ab < 2.0 || ab > 3.3) continue;
    let near = false; for (const [dx, dzz] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) { const k = M.idx(x + dx, z + dzz); if (k >= 0 && M.wall[k]) near = true; } if (!near) continue;
    let clear = true; for (let a = 0; a < TAU; a += 0.7) { const k = M.idx(x + Math.cos(a) * 0.15, z + Math.sin(a) * 0.15); if (k < 0 || Math.abs(M.above[k] - M.above[i]) > 0.04 || M.used[k]) clear = false; } if (!clear) continue;
    spot = { x, z, y: M.above[i], fl }; break; }
  // no overhang: a shepherd's crook bracket off the house wall
  let bracket = null;
  if (!spot) { for (let z = dz.z0 + 0.3; z < dz.z1 - 0.3 && !spot; z += 0.25) for (let x = dz.x0 + 0.3; x < dz.x1 - 0.3; x += 0.25) { if (D.room.indoors(x, z)) continue; const fl = floorY(D, x, z);
      for (const w of wallsAround(D, x, fl + 2.1, z, 0.7)) { if (!D.room.indoors(w.x - w.nx * 0.2, w.z - w.nz * 0.2)) continue; const hx = w.x + w.nx * 0.42, hz = w.z + w.nz * 0.42, i = M.idx(hx, hz); if (i < 0 || M.above[i] - fl < 2.3 || Math.abs(M.top[i] - fl) > 0.02) continue;
        if (!D.map.wallClear(w, 0.05, fl + 2.05, fl + 2.2, 0.45)) continue; spot = { x: hx, z: hz, y: fl + 2.18, fl }; bracket = w; break; } if (spot) break; } }
  if (!spot) return 'nowhere on the deck to hang them'; yield 1;
  if (bracket) { const b = D.builder(), ry = Math.atan2(bracket.nx, bracket.nz); b.box(0.06, 0.1, 0.012, 0, 0, 0.006, 0x1a1a1a); b.box(0.012, 0.012, 0.44, 0, 0.0, 0.22, 0x1a1a1a); b.geo(new THREE.TorusGeometry(0.03, 0.006, 5, 10, Math.PI), 0x1a1a1a, [0, -0.03, 0.42], [0, Math.PI / 2, 0]); put(D, b, bracket.x, spot.y, bracket.z, ry); spot.y -= 0.06; }
  // the chime: a wooden top, six silver tubes of different lengths on cords, a striker and a wind sail
  // (drawn along with the doors, so nothing extra to draw, and not at all from further off than you'd see them: lot.js)
  const real = ['chime-top', 'chime-tube', 'chime-striker', 'chime-sail'].every(id => things.has(id)), n = real ? 5 : 6, at = new THREE.Vector3(spot.x, spot.y, spot.z), lot = new Lot(D.scene, 'the wind chimes', 24, real ? things.parts('chime-top')[0][1] : undefined);
  const got = (id, f) => { const g = things.parts(id)[0][0].clone(); if (f) f(g); return g; };
  yield 1; lot.add(real ? [got('chime-top')] : [part(new THREE.CylinderGeometry(0.0015, 0.0015, 0.12, 3), 0x3a3a3a, [0, -0.06, 0]), part(new THREE.CylinderGeometry(0.075, 0.075, 0.018, 18), 0x8a5a32, [0, -0.13, 0])], at.x, at.y, at.z);
  const tubes = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, L = real ? 0.352 * [0.9, 0.85, 0.94, 0.8, 1][i] : 0.22 + i * 0.045;
    const p = lot.add(real ? [got('chime-tube', (g) => { g.scale(1, L / 0.352, 1); g.rotateY(Math.PI / 2 - a); })] : [part(new THREE.CylinderGeometry(0.001, 0.001, 0.05, 3), 0x3a3a3a, [0, -0.025, 0]), part(new THREE.CylinderGeometry(0.008, 0.008, L, 10), 0xc8ccd0, [0, -0.05 - L / 2, 0])], at.x + Math.cos(a) * 0.055, at.y - 0.14, at.z + Math.sin(a) * 0.055);
    tubes.push({ p, a, vx: 0, vz: 0, rx: 0, rz: 0 }); yield 1; }
  const strk = lot.add(real ? [got('chime-striker', (g) => g.translate(0, -0.211, 0)), got('chime-sail')] : [part(new THREE.CylinderGeometry(0.001, 0.001, 0.2, 3), 0x3a3a3a, [0, -0.1, 0]), part(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 14), 0x8a5a32, [0, -0.2, 0]), part(new THREE.CylinderGeometry(0.001, 0.001, 0.09, 3), 0x3a3a3a, [0, -0.25, 0]), part(new THREE.BoxGeometry(0.07, 0.11, 0.004), 0x8a5a32, [0, -0.35, 0])], at.x, at.y - 0.14, at.z);
  yield 1; lot.build(); D.chimes = { at, lot, push(x, z) { svx += x; svz += z; } }; const E = new THREE.Euler(), q = new THREE.Quaternion(), turn = (p, x, z) => lot.turn(p, q.setFromEuler(E.set(x, 0, z))); let lookT = 0;      // (push: a hand through them, moving_bits.js)
  let gust = 0, gT = 3, sx = 0, sz = 0, svx = 0, svz = 0, cool = 0;
  D.tick((dt) => {
    if ((lookT -= dt) < 0) { lookT = 0.3; lot.look(D.cam); } if (!lot.on) return; const by = D.near(at, 9);      // (from further off nobody can see them stir)
    if ((gT -= dt) < 0) { gT = 2 + Math.random() * 6; gust = 0.4 + Math.random() * 1.1; } gust *= Math.exp(-dt * 0.6);
    const wx = D.wind.x * (0.3 + gust) + Math.sin(D.t * 1.3) * 0.1, wz = D.wind.z * (0.3 + gust) + Math.cos(D.t * 1.1) * 0.1;
    // the striker (light, with its sail: the wind catches it), the tubes (heavy pendulums)
    svx += (wx * 2.5 - sx * 18) * dt; svz += (wz * 2.5 - sz * 18) * dt; svx *= Math.exp(-dt * 1.2); svz *= Math.exp(-dt * 1.2); sx += svx * dt; sz += svz * dt; if (by) turn(strk, sz, -sx);
    let hit = false;
    for (const t of tubes) { t.vx += (wx * 0.6 - t.rx * 28) * dt; t.vz += (wz * 0.6 - t.rz * 28) * dt; t.vx *= Math.exp(-dt * 0.8); t.vz *= Math.exp(-dt * 0.8); t.rx += t.vx * dt; t.rz += t.vz * dt; if (by) turn(t.p, t.rz, -t.rx);
      // the striker disc swinging out to this tube
      const ox = Math.sin(sx) * 0.2, oz = Math.sin(sz) * 0.2, tx = Math.cos(t.a) * 0.055 + Math.sin(t.rx) * 0.1, tz = Math.sin(t.a) * 0.055 + Math.sin(t.rz) * 0.1;
      if (Math.hypot(ox - tx, oz - tz) < 0.04 && cool <= 0) { hit = true; t.vx += svx * 0.5; t.vz += svz * 0.5; } }
    cool -= dt; if (hit) { cool = 0.25; svx *= -0.5; svz *= -0.5; D.snd('windchime', at, 0.45); }
  });
  return true;
}

// ================================================================ 18. BIRDS ON THE FENCE
const _z = new THREE.Vector3(0, 0, 1);
function birdGeos() {
  const body = new THREE.SphereGeometry(0.035, 10, 8); body.scale(0.9, 0.85, 1.35);
  const head = new THREE.SphereGeometry(0.022, 8, 6); head.translate(0, 0.028, 0.04);
  const beak = new THREE.ConeGeometry(0.006, 0.016, 4); beak.rotateX(Math.PI / 2); beak.translate(0, 0.026, 0.066);
  const tail = new THREE.BoxGeometry(0.03, 0.004, 0.04); tail.rotateX(-0.3); tail.translate(0, 0.006, -0.058);
  const wing = new THREE.BoxGeometry(0.05, 0.004, 0.045); wing.translate(0.025, 0, 0);
  return { body: [body, head, beak, tail], wing };
}
// EVERY MODELLED BIRD THERE IS IN ONE DRAW, bodies and wings and all (each kind used to be two, ten in all, wherever you looked): one that's
// sat still, or not there, simply hasn't its wings, or itself, in it
const BIRDS = ['sparrow', 'robin', 'gull', 'pigeon'], ROOM = 60;
function aviary(D, kind, n, real) {
  if (!BIRDS.includes(kind)) return null; const [g0, mat] = things.parts('xd-' + kind)[0], [w0, wm] = things.parts('xd-' + kind + '-wing')[0]; if (wm !== mat) return null;
  const A = D.aviary || (D.aviary = new Map()); let a = A.get(mat);
  if (!a) { const L = BIRDS.flatMap(k => ['xd-' + k, 'xd-' + k + '-wing']).map(id => (things.parts(id) || [])[0]).filter(p => p && p[1] === mat && Object.keys(p[0].attributes).sort().join() === Object.keys(g0.attributes).sort().join()).map(p => p[0]);
    const bm = new THREE.BatchedMesh(ROOM, L.reduce((q, g) => q + g.attributes.position.count, 0), Math.max(1, L.reduce((q, g) => q + (g.index ? g.index.count : 0), 0)), mat); bm.material = sameFor(mat, bm); bm.name = 'birds'; bm.frustumCulled = false; bm.perObjectFrustumCulled = true; bm.sortObjects = false; bm.raycast = () => {}; bm.userData.details = bm.userData.live = true;
    A.set(mat, a = { bm, ids: new Map(L.map(g => [g, bm.addGeometry(g)])), n: 0 }); D.scene.add(bm); }
  if (!a.ids.has(g0) || !a.ids.has(w0) || a.n + n * 3 > ROOM) return null; a.n += n * 3;
  const bm = a.bm, sz = things.size('xd-' + kind), at = sz[0] * 0.3, S = new THREE.Vector3(real, real, real), S1 = new THREE.Vector3(1, 1, 1), w = new THREE.Matrix4(), q = new THREE.Quaternion(), I = Array.from({ length: n }, () => [g0, w0, w0].map(g => { const id = bm.addInstance(a.ids.get(g)); bm.setMatrixAt(id, w); bm.setVisibleAt(id, false); return id; }));
  return { n, set(i, p, yaw, flap, vis = true, pitch = 0) { const W = I[i], b = W[0]; bm.setVisibleAt(b, !!vis); const f = !!(vis && flap); bm.setVisibleAt(W[1], f); bm.setVisibleAt(W[2], f); if (!vis) return;
      _q.setFromEuler(_e.set(pitch, yaw, 0, 'YXZ')); _m.compose(p, _q, S); bm.setMatrixAt(b, _m); if (!flap) return;
      for (let s = 0; s < 2; s++) { w.compose(_v.set(s ? -at : at, sz[1] * 0.12, 0), q.setFromAxisAngle(_z, s ? Math.PI - flap : flap), S1); bm.setMatrixAt(W[s + 1], w.premultiply(_m)); } },      // (the other side's wing is this one rolled over: its front still leads)
    done() {} };
}
// kind: 'robin', 'sparrow'... : the modelled one (xd-<kind>, and its spread wing, seen only while it's flying: sat still they're folded on its body); real: how big it's drawn beside life
export function flock(D, n, colours, scale = 1, kind = '', real = 1) {
  const mb = kind && things.parts('xd-' + kind), mw = kind && things.parts('xd-' + kind + '-wing');
  { const F = mb && mw && aviary(D, kind, n, real); if (F) return F; }
  if (mb && mw) { const sz = things.size('xd-' + kind), B = new THREE.InstancedMesh(...mb[0], n), W = new THREE.InstancedMesh(...mw[0], n * 2), Z = new THREE.Matrix4().makeScale(0, 0, 0), S = new THREE.Vector3(real, real, real), S1 = new THREE.Vector3(1, 1, 1), w = new THREE.Matrix4(), q = new THREE.Quaternion(), at = sz[0] * 0.3;
    for (const m of [B, W]) { m.frustumCulled = false; m.userData.details = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.scene.add(m); }
    return { n, set(i, p, yaw, flap, vis = true, pitch = 0) { if (!vis) { B.setMatrixAt(i, Z); W.setMatrixAt(i * 2, Z); W.setMatrixAt(i * 2 + 1, Z); return; }
        _q.setFromEuler(_e.set(pitch, yaw, 0, 'YXZ')); _m.compose(p, _q, S); B.setMatrixAt(i, _m);
        for (const s of [0, 1]) { if (!flap) { W.setMatrixAt(i * 2 + s, Z); continue; } w.compose(_v.set(s ? -at : at, sz[1] * 0.12, 0), q.setFromAxisAngle(_z, s ? Math.PI - flap : flap), S1); W.setMatrixAt(i * 2 + s, w.premultiply(_m)); } },      // (the other side's wing is this one rolled over: its front still leads)
      done() { B.instanceMatrix.needsUpdate = true; W.instanceMatrix.needsUpdate = true; } }; }
  const G = birdGeos(), cols = []; const geos = G.body.map((g, i) => { const c = new THREE.Color(colours[i] ?? colours[0]); const k = g.attributes.position.count, a = new Float32Array(k * 3); for (let j = 0; j < k; j++) c.toArray(a, j * 3); g = g.index ? g.toNonIndexed() : g; const kk = g.attributes.position.count, aa = new Float32Array(kk * 3); for (let j = 0; j < kk; j++) c.toArray(aa, j * 3); g.setAttribute('color', new THREE.BufferAttribute(aa, 3)); return g; });
  const body = mergeVC(geos), mat = new THREE.MeshLambertMaterial({ vertexColors: true }), wmat = new THREE.MeshLambertMaterial({ color: colours[4] ?? colours[0] });
  const B = new THREE.InstancedMesh(body, mat, n), WW = new THREE.InstancedMesh(G.wing, wmat, n * 2);      // (the body in one draw, both wings in another)
  const WL = { setMatrixAt: (i, m) => WW.setMatrixAt(i * 2, m) }, WR = { setMatrixAt: (i, m) => WW.setMatrixAt(i * 2 + 1, m) };
  for (const m of [B, WW]) { m.frustumCulled = false; m.userData.details = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.scene.add(m); }
  const S = new THREE.Vector3(scale, scale, scale), S1 = new THREE.Vector3(1, 1, 1), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  return { n, set(i, p, yaw, flap, vis = true, pitch = 0) { if (!vis) { B.setMatrixAt(i, Z); WL.setMatrixAt(i, Z); WR.setMatrixAt(i, Z); return; }
      _q.setFromEuler(_e.set(pitch, yaw, 0, 'YXZ')); _m.compose(p, _q, S); B.setMatrixAt(i, _m);
      const w = new THREE.Matrix4(); for (const [M, s] of [[WL, 1], [WR, -1]]) { w.compose(_v.set(s * 0.025, 0.012, 0), new THREE.Quaternion().setFromEuler(_e.set(0, s > 0 ? 0 : Math.PI, flap)), S1); M.setMatrixAt(i, _m.clone().multiply(w)); } },
    done() { B.instanceMatrix.needsUpdate = true; WW.instanceMatrix.needsUpdate = true; } };
}
function mergeVC(list) { let n = 0; for (const g of list) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; for (const g of list) { g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; }
export { mergeVC };
function birds(D) {
  const runs = ledges(D, { minLen: 2 }); if (!runs.length) return 'no fence tops found';
  const N = 5, F = flock(D, N, [0x7a6450, 0x5a4a3a, 0xe0a030, 0x4a3a2a, 0x6a5440], 1, 'sparrow');
  const home = runs.slice(0, 3), B = [];
  for (let i = 0; i < N; i++) { const r = home[i % home.length], u = 0.15 + Math.random() * 0.7; const p = new THREE.Vector3(r.ax + (r.bx - r.ax) * u, r.y + 0.03, r.az + (r.bz - r.az) * u); B.push({ p, home: p.clone(), r, st: 'perch', t: Math.random() * 3, yaw: Math.random() * TAU, flap: 0, vel: new THREE.Vector3(), hop: 0 }); }
  const centre = new THREE.Vector3(home[0].ax, home[0].y, home[0].az);
  D.tick((dt) => {
    const me = D.player.head, cat = D.catAt && D.catAt(), td = D.game.teddy;
    for (let i = 0; i < N; i++) { const b = B[i]; b.t -= dt;
      const bx = b.p.x, bz = b.p.z, cast = D.game.cast; let threat = Math.min(Math.hypot(me.x - bx, me.z - bz), cat ? cat.distanceTo(b.p) * 1.2 : 99, td ? Math.hypot(td.x - bx, td.z - bz) : 99); if (cast) for (let j = 0; j < cast.length; j++) { const c = cast[j].rag.root, q = Math.hypot(c.x - bx, c.z - bz) * 1.6; if (q < threat) threat = q; }
      if (b.st === 'perch') {
        if (b.t < 0) { b.t = 0.6 + Math.random() * 2.5; const k = Math.random(); if (k < 0.4) b.yaw += (Math.random() - 0.5) * 2.5; else if (k < 0.65) b.hop = 0.25; else if (k < 0.8 && D.near(b.p, 15)) D.snd('tweet', b.p, 0.25); }
        if (b.hop > 0) { b.hop -= dt; b.p.y = b.home.y + Math.sin((1 - b.hop / 0.25) * Math.PI) * 0.03; }
        const peck = Math.sin(D.t * 9 + i) > 0.9 ? 0.5 : 0;
        F.set(i, b.p, b.yaw, 0, true, peck);
        if (threat < 2.4) { b.st = 'fly'; b.t = 3 + Math.random(); const a = Math.random() * TAU; b.vel.set(Math.cos(a) * 3, 2.2, Math.sin(a) * 3); D.snd('wings', b.p, 0.6); }
      } else if (b.st === 'fly') { b.vel.y -= 0.6 * dt; b.p.addScaledVector(b.vel, dt); b.yaw = Math.atan2(b.vel.x, b.vel.z); F.set(i, b.p, b.yaw, Math.sin(D.t * 40 + i) * 1.1, true, -0.2);
        if (b.t < 0) { b.st = 'away'; b.t = 25 + Math.random() * 40; F.set(i, b.p, 0, 0, false); }
      } else if (b.st === 'away') { F.set(i, b.p, 0, 0, false); if (b.t < 0 && Math.hypot(me.x - b.home.x, me.z - b.home.z) > 5) { b.st = 'land'; b.t = 2; b.from = b.home.clone().add(new THREE.Vector3((Math.random() - 0.5) * 8, 4, (Math.random() - 0.5) * 8)); } }
      else if (b.st === 'land') { const k = 1 - Math.max(0, b.t) / 2; b.p.lerpVectors(b.from, b.home, k); b.p.y += Math.sin(k * Math.PI) * 0.4; b.yaw = Math.atan2(b.home.x - b.from.x, b.home.z - b.from.z); F.set(i, b.p, b.yaw, k < 0.9 ? Math.sin(D.t * 40) : 0.3, true); if (b.t < 0) { b.st = 'perch'; b.p.copy(b.home); } }
    }
    F.done();
  }, centre, 30);
  return true;
}

// (where a slim flue comes up through the roof of the four homes of the park nearest Nan's: just off the ridge, on the slope itself. park.js draws them many at a time, so they're not on the skyline)
function onHomes(D, mid, nans) {
  const park = D.room.park, out = []; if (!park || !park.homesNear) return out; const ray = new THREE.Raycaster(), a = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), dist = (h) => Math.hypot(h.x - mid.x, h.z - mid.z);
  for (const h of park.homesNear(mid.x, mid.z, 60).sort((p, q) => dist(p) - dist(q))) { if (out.length >= 4) break; const g = h.d.near; if (!g) continue; const o = new THREE.Mesh(g, FLAT || (FLAT = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
    ray.set(a.set((h.id % 2 ? 0.22 : -0.26) * h.d.size[0], 9, h.id % 3 ? 0.9 : -0.9), down); const hit = ray.intersectObject(o, false)[0]; if (!hit || hit.point.y < 2.8 || hit.point.y > 6) continue; const p = hit.point.applyMatrix4(h.m); if (nans(p.x, p.z)) continue; out.push({ x: p.x, z: p.z, y: p.y }); }
  return out;
}
let FLAT = null;
// ================================================================ 19. CHIMNEY SMOKE (and the park homes' flues)
function chimneys(D) {
  const B = D.room.bounds || { x0: -40, x1: 40, z0: -40, z1: 40 }, R = { x0: Math.max(B.x0, D.map.x0 - 30), x1: Math.min(B.x1, D.map.x0 + D.map.nx * D.map.cell + 30), z0: Math.max(B.z0, D.map.z0 - 30), z1: Math.min(B.z1, D.map.z0 + D.map.nz * D.map.cell + 30) };
  const sky = skyline(D, R);
  const mid = { x: D.map.x0 + D.map.nx * D.map.cell / 2, z: D.map.z0 + D.map.nz * D.map.cell / 2 };
  const nans = (x, z) => [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([dx, dz]) => D.room.indoors(x + dx, z + dz));      // (not Nan's own roof)
  let pots = sky.stacks.filter(s => !nans(s.x, s.z)).sort((a, b) => Math.hypot(a.x - mid.x, a.z - mid.z) - Math.hypot(b.x - mid.x, b.z - mid.z)).slice(0, 4);      // (the four nearest: smoke's soft, but it's all overdraw)
  const flue = !pots.length;
  if (flue) {      // the park homes: a slim flue through the roof of a few of the neighbours' homes (a cowl on top, a wisp of boiler vapour)
    const tops = onHomes(D, mid, nans); for (let k = 0; k < 400 && tops.length < 4; k++) { const x = R.x0 + Math.random() * (R.x1 - R.x0), z = R.z0 + Math.random() * (R.z1 - R.z0), y = sky.at(x, z); if (y < 3.2 || y > 6 || nans(x, z) || Math.hypot(x - D.map.x0 - D.map.nx * D.map.cell / 2, z - D.map.z0 - D.map.nz * D.map.cell / 2) < 8) continue;
      let flat = true; for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) if (Math.abs(sky.at(x + dx, z + dz) - y) > 0.3 || sky.at(x + dx, z + dz) < 3) flat = false; if (!flat || tops.some(t => Math.hypot(t.x - x, t.z - z) < 6)) continue; tops.push({ x, z, y }); }
    const b = D.builder(); for (const t of tops) { b.cyl(0.05, 0.05, 0.62, t.x, t.y + 0.27, t.z, 0x8a8e92, 10); b.cyl(0.09, 0.07, 0.06, t.x, t.y + 0.6, t.z, 0x5a5e62, 10); b.cyl(0.04, 0.09, 0.05, t.x, t.y + 0.655, t.z, 0x5a5e62, 10); t.y += 0.62; } D.statics.add(b); pots = tops; }
  if (!pots.length) return 'no chimneys';
  for (const p of pots) { let acc = Math.random(); const P = new THREE.Vector3(p.x, p.y + 0.05, p.z);
    D.tick((dt) => { acc += dt * (flue ? 1.0 : 1.3); while (acc > 1) { acc--; D.puffs.emit(P.x + (Math.random() - 0.5) * 0.1, P.y, P.z + (Math.random() - 0.5) * 0.1, flue ? { vy: 0.35, rise: 0.05, drag: 0.5, life: 3.5, s0: 0.08, s1: 0.6, a: 0.16, color: 0xf2f4f6, wob: 0.06, wind: 1.2 } : { vy: 0.45, rise: 0.06, drag: 0.35, life: 7, s0: 0.2, s1: 1.3, a: 0.34, color: 0xc4c8cc, wob: 0.1, wind: 1.6, fadeIn: 0.08 }); } }, P, 60); }
  D.chimneys = pots;
  return true;
}

// ================================================================ 20. CURTAINS IN THE BREEZE
// how far open a door is, 0..1: one that swings by its angle, or one of Sandy Bay's by its t (0 shut, 1 open; the other way about for one built open: lowY false)
const howOpen = (d) => { const u = Number.isFinite(d.angle) && Number.isFinite(d.closed) && Number.isFinite(d.openA) ? Math.abs(d.angle - d.closed) / Math.max(0.3, Math.abs(d.openA - d.closed)) : d.lowY === false ? 1 - d.t : d.t; return Number.isFinite(u) ? clamp(u, 0, 1) : 0; };
function curtains(D) {
  const mats = new Set();
  D.scene.traverse(o => { if (!o.isMesh || o.userData.details) return; const m = o.material; if (!m || Array.isArray(m)) return; const bag = o.userData.bag || ''; if (/curtain|drape|lace|net/i.test(bag) || (m.map && m.map.userData && /curtain|lace|net/i.test(m.map.userData.kind || '')) || m.userData.curtain || m === (D.room.curtainMat)) mats.add(o); });
  const AN = anchorsOf(D);      // (the level's curtains, as meshes, when it hands them over)
  if (AN) for (const c of AN.curtains) { if (c.isMesh) mats.add(c); else c.traverse(o => { if (o.isMesh) mats.add(o); }); }
  if (!mats.size) return 'no curtains found';
  const outside = (D.room.doors || []).filter(d => !/fridge|cupboard|drawer|wardrobe|oven|microwave|washer|box|unit|door \d|larder/i.test(d.name || '') && (d.h || 2) > 1.6 && d.group);
  const U = { uT: { value: 0 }, uAmp: { value: 0 }, uDoor: { value: new THREE.Vector3(0, -99, 0) }, uWind: { value: new THREE.Vector2(D.wind.x, D.wind.z) } };
  for (const o of mats) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const top = g.boundingBox.max.y, bot = g.boundingBox.min.y;
    o.material = o.material.clone(); o.material.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.uniforms.uTop = { value: top }; sh.uniforms.uBot = { value: bot };
      sh.vertexShader = 'uniform float uT, uAmp, uTop, uBot; uniform vec3 uDoor; uniform vec2 uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; { vec4 wp = modelMatrix * vec4(position, 1.0); float d = distance(wp.xz, uDoor.xz); float k = uAmp * smoothstep(7.0, 1.5, d) + 0.004;
        float h = clamp((uTop - position.y) / max(0.3, uTop - uBot), 0.0, 1.0); h = h * h; float s = sin(uT * 1.7 + wp.x * 2.3 + wp.z * 1.9) * 0.6 + sin(uT * 3.1 + wp.y * 4.0) * 0.4; transformed.xz += uWind * h * k * (0.7 + 0.3 * s) * 0.18 + vec2(s, -s) * h * k * 0.03; }`); };
    o.material.needsUpdate = true; }
  // the breeze: whichever outside door's open nearest you (and Tewkes's front door stands open)
  D.tick(() => { U.uT.value = D.t; let best = null, bd = 99, amp = 0;
    for (const d of outside) { const open = howOpen(d); if (!(open >= 0.1)) continue; const p = worldPos(d.group, _v); const dd = p.distanceTo(D.cam); if (dd < bd) { bd = dd; best = p.clone(); amp = open; } }
    const fd = D.frontDoor; if (!best && fd && D.place === 'tewkes') { best = new THREE.Vector3(fd.x, 1, fd.z); amp = 0.6; }
    U.uAmp.value += ((best ? amp : 0) - U.uAmp.value) * 0.05; if (best) U.uDoor.value.copy(best); });
  return true;
}

// ================================================================ 21. PAPER HATS (slipping over their eyes)
function hatGeo() {
  const g = new THREE.CylinderGeometry(0.105, 0.098, 0.07, 24, 1, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, 0.035 + (Math.round(a / TAU * 24) % 2 ? 0.025 : 0)); } }
  g.computeVertexNormals(); return g;
}
function paperHats(D) {
  const cast = D.game.cast || []; let coming = !cast.length && D.game.unsure != null; if (!cast.length && !coming) return 'nobody here';      // (coming: a headset's house, made before it's known who's in it. Theirs are handed out once everybody's here)
  const COLS = [0xe8302a, 0x2ab04a, 0xf0d020, 0x3a6ae8, 0xc040c0, 0xf08a20], geo = hatGeo();
  const wearers = () => cast.filter(c => ['paul', 'michael', 'karen', 'jimmy', 'joan', 'tommy'].includes(c.id)).slice(0, 5), n = coming ? 5 : wearers().length;
  const im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), Math.max(1, n)); im.userData.details = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); D.scene.add(im);      // (every hat in one draw)
  for (let i = 0; i < n; i++) { im.setColorAt(i, new THREE.Color(COLS[i % COLS.length])); im.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
  const hats = [], give = () => wearers().forEach((c, i) => { hats.push({ c, i, m: new THREE.Object3D(), slip: 0, want: 0, t: 15 + Math.random() * 30, small: c.id === 'jimmy' }); }); if (!coming) give();
  const up = new THREE.Vector3(), fwd = new THREE.Vector3(), hp = new THREE.Vector3(), cp = new THREE.Vector3();
  D.tick((dt) => {
    if (coming && cast.length && !(D.game.pending && D.game.pending.size)) { coming = false; give(); }
    for (const h of hats) { const c = h.c, r = c.rag; if (!r.mesh || c.down || r.mode !== 'anim') { im.setMatrixAt(h.i, _m.makeScale(0, 0, 0)); continue; }
      r.pos('head', hp); r.pos('chest', cp); up.subVectors(hp, cp).normalize(); fwd.set(Math.sin(r.yaw), 0, Math.cos(r.yaw)); fwd.addScaledVector(up, -fwd.dot(up)).normalize();
      const s = r.height / 1.68, hr = 0.115 * s;
      // now and then it slides down over the eyes; a moment later they push it back up (a scratch of the head)
      h.t -= dt; if (h.t < 0) { if (h.want === 0) { h.want = 1; h.t = 2 + Math.random() * 2; } else { h.want = 0; h.t = 25 + Math.random() * 40; const H = D.game.life && D.game.life.habits; if (H && H.free(c)) H.start(c, 'scratch'); if (Math.random() < 0.35) c.say(pick(['These hats are never the right size.', 'I can\'t see! ...I can see.', 'Who makes these, elves with tiny heads?', 'Every year.']), 2); } }
      h.slip += (h.want - h.slip) * Math.min(1, dt * (h.want ? 2.5 : 6));
      const lift = (h.small ? 0.07 : 0.035) * s - h.slip * 0.075 * s;
      h.m.position.copy(hp).addScaledVector(up, hr * 0.62 + lift).addScaledVector(fwd, h.slip * 0.018 * s);
      h.m.quaternion.setFromRotationMatrix(_m.makeBasis(_w.crossVectors(up, fwd).normalize(), up, fwd)); h.m.rotateX(0.12 + h.slip * 0.35);
      h.m.scale.setScalar(s * (h.small ? 0.62 : 1.04)); h.m.updateMatrix(); im.setMatrixAt(h.i, h.m.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });
  D.hats = hats;
  return true;
}

// ================================================================ 22. ASLEEP ON THE SOFA (snoring, Zzz)
function sleeper(D) {
  const life = D.game.life; if (!life) return 'no family life';
  HABITS.doze = { dur: 75, sit: true, stand: false, pose(c, r, u, e, t) { const k = clamp(Math.min(u / 0.05, (1 - u) / 0.04), 0, 1) * e, br = Math.sin(t * 1.25);
    r.pose.chest.premultiply(_q.setFromAxisAngle(_v.set(1, 0, 0), (0.14 + br * 0.025) * k)); aimMix(r, 'uArmL', 0.3, -1, 0.1, k * 0.8); aimMix(r, 'lArmL', 0.1, -0.6, 0.8, k * 0.8); aimMix(r, 'uArmR', -0.3, -1, 0.1, k * 0.8); aimMix(r, 'lArmR', -0.1, -0.6, 0.8, k * 0.8);
    c.headExtra = { yaw: 0.35 * k, pitch: (0.5 + Math.sin(t * 0.37) * 0.04) * k }; },
    end(c) { c.headExtra = null; if (c.wakeLine !== false && Math.random() < 0.7) c.say(pick(['I wasn\'t asleep! I was resting my eyes.', 'What? I was listening.', 'Is it dinner?', 'Did I miss the film?']), 3); } };
  // the Zzz: three letters drifting up from the sleeper's head
  const zt = ownTex(64, 64, (g) => { g.fillStyle = '#fff'; g.strokeStyle = '#1a2a6a'; g.lineWidth = 5; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('Z', 32, 34); g.fillText('Z', 32, 34); });
  const Z = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, depthWrite: false })); s.visible = false; s.userData.details = true; D.scene.add(s); return s; });
  let cur = null, cool = 20, snT = 2; const hp = new THREE.Vector3();
  const pickSleeper = () => {
    const seated = (D.game.cast || []).filter(c => c.seated && c.life && c.life.k === 'sit' && !c.habit && life.habits.free(c));
    const pref = ['paul', 'michael', 'joan', 'jimmy', 'karen', 'tommy']; seated.sort((a, b) => (pref.indexOf(a.id) + 9) % 9 - (pref.indexOf(b.id) + 9) % 9);
    return seated[0] || null;
  };
  D.tick((dt) => {
    if (cur) { const c = cur;
      if (!c.habit || c.habit.kind !== 'doze') { cur = null; cool = 40 + Math.random() * 40; for (const s of Z) s.visible = false; return; }
      if (c.life && c.life.k === 'sit') c.life.until = Math.max(c.life.until || 0, life.t + 10);
      c.headPos(hp);
      Z.forEach((s, i) => { const u = ((D.t * 0.35 + i / 3) % 1); s.visible = true; s.position.set(hp.x + u * 0.18 + Math.sin(u * 6 + i) * 0.03, hp.y + 0.15 + u * 0.4, hp.z + u * 0.05); s.scale.setScalar(0.05 + u * 0.08); s.material.opacity = Math.sin(u * Math.PI); });
      if ((snT -= dt) < 0) { snT = 3.6 + Math.random() * 1.2; if (D.near(hp, 9)) D.snd('snore', hp, 0.35); }
      return; }
    if ((cool -= dt) > 0) return;
    const c = pickSleeper(); if (!c) { cool = 8; return; }
    if (life.habits.start(c, 'doze', { dur: 60 + Math.random() * 40, keep: true })) { cur = c; c.life.until = life.t + 80; snT = 3; } else cool = 10;
  });
  D.sleeper = () => cur && cur.id;
  return true;
}

// ================================================================ 23. PINE NEEDLES UNDER THE TREE
function needles(D) {
  const T = D.room.tree; if (!T) return 'no tree'; const M = D.map, fy = floorY(D, T.x, T.z);
  const tIn = D.room.indoors(T.x, T.z), N = 520, g = new THREE.BoxGeometry(0.024, 0.0018, 0.0022), im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), N); let k = 0;
  const R = rng(5);
  for (let t = 0; t < N * 4 && k < N; t++) { const a = R() * TAU, r = 0.18 + Math.pow(R(), 1.6) * 0.95, x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r, i = M.idx(x, z);
    if (i < 0 || !M.isFloor(i) || M.picked(i) || Math.abs(M.top[i] - fy) > 0.03 || D.room.indoors(x, z) !== tIn) continue;      // (never under a present or anything else that's there)
    _m.compose(_v.set(x, M.top[i] + 0.0012, z), _q.setFromEuler(_e.set(0, R() * TAU, (R() - 0.5) * 0.1)), _w.set(0.7 + R() * 0.6, 1, 1)); im.setMatrixAt(k, _m);
    im.setColorAt(k, _c.setHex([0x2a4a24, 0x3a5a2a, 0x6a6a34, 0x8a7a40, 0x2a3e22][Math.floor(R() * 5)])); k++; }
  im.count = k; im.userData.details = true; im.receiveShadow = true; D.scene.add(im);
  return k > 12 ? true : 'no clear floor under the tree';      // (however little floor the presents leave)
}

// ================================================================ 24. DOORMATS
function* doormats(D) {
  let n = 0; const M = D.map;
  const mat = function* (x, z, y, ry, text, w = 0.7, d = 0.42, existing = false) { yield 1;
    const real = !existing && things.has('xd-doormat');      // (the coir mat's modelled: just its words are printed on it)
    const uv = print(D, 256, 154, (g, W, H) => { g.fillStyle = existing ? 'rgba(0,0,0,0)' : '#8a6a3e'; if (real) g.clearRect(0, 0, W, H); else g.fillRect(0, 0, W, H); if (!existing && !real) { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${40 + Math.random() * 40},20,0.35)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 5); } g.strokeStyle = '#3a2a14'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); }
      g.fillStyle = '#2a1a0a'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = text.split('\n'); let s = 40; g.font = `900 ${s}px Arial Black, Arial`; while (L.some(l => g.measureText(l).width > W - 40) && s > 14) { s -= 2; g.font = `900 ${s}px Arial Black, Arial`; }
      L.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * s * 1.1)); });
    yield 1; const b = D.builder(); if (real) b.thing('xd-doormat', [0, 0, 0], [0, 0, 0], w / 0.7); else if (!existing) b.box(w, 0.014, d, 0, 0.007, 0, 0x8a6a3e); b.flat(uv, w * (existing ? 0.9 : 0.94), d * (existing ? 0.85 : 0.9), 0, existing ? 0.0015 : real ? 0.0182 : 0.0152, 0, 0); put(D, b, x, y, z, ry); n++;
  };
  // the front: a mat already there gets lettering on it; otherwise one's put down outside the door
  const fd = D.frontDoor || frontDoor(D);
  if (fd) { const ox = fd.x - fd.inX * 0.45, oz = fd.z - fd.inZ * 0.45, ry = Math.atan2(-fd.inX, -fd.inZ);      // (read from outside, coming in)
    let found = null; for (let r = 0; r < 0.5 && !found; r += 0.05) for (let a = 0; a < TAU; a += 0.4) { const x = ox + Math.cos(a) * r, z = oz + Math.sin(a) * r, i = M.idx(x, z); if (i < 0) continue; const c = M.col[i], R = (c >> 16) & 255, G = (c >> 8) & 255, B = c & 255; const h = M.top[i] - M.floor[i];
      if (R > 140 && R < 200 && G > 110 && G < 160 && B > 60 && B < 120 && h > 0.005 && h < 0.04) { found = { x, z, y: M.top[i] }; break; } }
    const has = D.place === 'sandybay';      // (Sandy Bay's front mat already says WIPE YOUR FEET, MICHAEL)
    if (found) yield* mat(found.x, found.z, found.y + 0.0005, ry, 'OH NO,\nNOT YOU AGAIN', 0.66, 0.4, true);
    else if (!has) { const sp = M.place(ox, oz, 0.72, 0.44, 0.03, { rad: 0.3, ry, floorOnly: false, tol: 0.006 }); if (sp) yield* mat(sp.x, sp.z, sp.y, ry, 'NAN\'S HOUSE\nSHOES OFF · HUGS ON'); } }
  // the back door, the French doors / garden room doors: one each, on the floor outside (from the level's door anchors when it
  // gives them); a mat may lie where a door swings over it (it's flat), never in a keep-clear box
  const texts = ['WIPE YOUR PAWS,\nTEDDY', 'COME IN, THE\nKETTLE\'S ON', 'GO AWAY\n(UNLESS YOU\'VE GOT CHOCOLATE)'];
  const AD = D.room.anchors ? [D.room.anchors.frenchDoors, D.room.anchors.backDoor].filter(d => d && isFinite(d.x) && isFinite(d.inX)) : [];
  let ti = 0;
  for (const d of AD) { const ry = Math.atan2(-d.inX, -d.inZ), x = d.x - d.inX * 0.5, z = d.z - d.inZ * 0.5;
    const sp = M.place(x, z, 0.7, 0.42, 0.03, { rad: 0.35, ry, tol: 0.008, allowSoft: true, anySide: true, inside: (xx, zz) => !D.room.indoors(xx, zz) }); if (sp) yield* mat(sp.x, sp.z, sp.y, ry, texts[ti++ % texts.length]); }
  if (!AD.length) {
    const outsideDoors = (D.room.doors || []).filter(d => /garden room|french|back/i.test(d.name || '') && d.group);
    const spots = outsideDoors.map(d => worldPos(d.group, new THREE.Vector3()));
    for (const p of spots.slice(0, 2)) { if (D.room.indoors(p.x, p.z)) { let best = null; for (const [dx, dz] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) if (!D.room.indoors(p.x + dx, p.z + dz)) best = [dx, dz]; if (!best) continue; p.x += best[0]; p.z += best[1]; }
      const ry = Math.random() < 0.5 ? 0 : Math.PI / 2, sp = M.place(p.x, p.z, 0.7, 0.42, 0.03, { rad: 0.5, ry, turns: true, tol: 0.006, allowSoft: true }); if (sp) yield* mat(sp.x, sp.z, sp.y, sp.ry, texts[ti++ % texts.length]); } }
  return n ? true : 'no floor at the doors';
}

// ================================================================ 25. REFLECTIONS IN THE TV
function reflections(D) {
  const r = D.game.renderer; if (!r) return 'no renderer';
  const tv = D.room.quiz && D.room.quiz.tv, SHINE = 0.32; let n = 0;
  // (the room seen from the glass: a little cube map, taken here, while the loading screen's up: the details are built there
  // now, and taking it the first time you came near stopped the game for a moment to draw the room six times)
  // (FASTER LOADING, perf agent: the little cube map is drawn the way the screen is (toned and in sRGB, flagged like a
  // headset's target), so it's drawn with the very shaders the screen already uses: before, the six faces needed a second,
  // linear copy of nearly every shader in the house built for them (~50 more, on the loading screen). The glass reads it
  // back to linear (envSrgb below))
  const envAt = (p, glass) => { const m = glass.material; m.reflectivity = 0; const rt = new THREE.WebGLCubeRenderTarget(64, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.SRGBColorSpace }); rt.isXRRenderTarget = true; const snap = () => { const cc = new THREE.CubeCamera(0.05, 30, rt); cc.position.copy(p); D.scene.add(cc); try { cc.update(r, D.scene); } catch (e) {} D.scene.remove(cc); m.reflectivity = SHINE; };
    // (and it's taken once the loading screen has built every shader and sent every picture (main.js afterWarm), so the six
    // faces draw straight away rather than each one stopping to build what it needs)
    // (GET IN SOONER: the details are built while you're playing now, so the six faces are drawn one at a time, a few frames apart, not
    // all at once: one glass, then the next, once everything else is in, so what they show is the finished room)
    // (and for a headset they're drawn behind the hallway, before the door opens: main.js, rehearse. Each is the whole house once more)
    // (its shadows are the ones the last picture had, a sixtieth of a second old. Everything that casts one was being drawn all over again for each bit, near enough a third of what it took)
    // (if they aren't done by the time you're in, nobody can see them till the telly's switched off, so that's when: a quarter of one at a time, the same picture dot for dot, but only what's in that quarter is drawn for it. The glass is plain
    // black for that second, and then the room comes up in it. They used to be drawn in your first minute, whatever you were doing, telly on or not, and they were most of the late pictures there were)
    const faces = () => { const cc = new THREE.CubeCamera(0.05, 30, rt); cc.position.copy(p); cc.updateMatrixWorld(true); let f = 0, q = 0, wait = 2, some = false;
      const u = D.tick((dt) => { if (f > 5) { m.reflectivity = Math.min(SHINE, m.reflectivity + dt * SHINE); if (m.reflectivity === SHINE) u.on = false; return; } if (!glass.visible) { if (some) { some = false; D.mirror = null; } return; } if (!some) { f = q = 0; wait = 2; some = true; } if (!D.done || (D.mirror && D.mirror !== rt) || wait-- > 0) return; go(true); }),      // (from the start each time it's switched off till it's whole, so it's never half one moment and half another)
        go = (bit = false) => { const cam = cc.children[f], N = 32, x = q % 2 * N, y = (q >> 1) * N, last = !bit || q === 3; let left = false; D.mirror = rt; wait = 1; try { if (cc.coordinateSystem !== r.coordinateSystem) { cc.coordinateSystem = r.coordinateSystem; cc.updateCoordinateSystem(); cc.updateMatrixWorld(true); }
        const rt0 = r.getRenderTarget(), face0 = r.getActiveCubeFace(), mip0 = r.getActiveMipmapLevel(), xr0 = r.xr.enabled, gm = rt.texture.generateMipmaps;
        r.xr.enabled = false; if (f < 5 || !last) rt.texture.generateMipmaps = false; if (bit) { cam.setViewOffset(64, 64, x, y, N, N); rt.viewport.set(x, 64 - N - y, N, N); rt.scissor.copy(rt.viewport); rt.scissorTest = true; } const sm = r.shadowMap, cast = sm.render; if (bit && D.room.sun && D.room.sun.shadow && D.room.sun.shadow.map) sm.render = borrow(); r.setRenderTarget(rt, f, 0); const mw = D.scene.matrixWorldAutoUpdate; D.scene.matrixWorldAutoUpdate = false; try { r.render(D.scene, cam); } finally { sm.render = cast; D.scene.matrixWorldAutoUpdate = mw; }      // (where everything is was worked out for the picture you've just had: not again for this)
        rt.texture.generateMipmaps = gm; if (bit) { cam.clearViewOffset(); rt.viewport.set(0, 0, 64, 64); rt.scissor.set(0, 0, 64, 64); rt.scissorTest = false; }
        r.setRenderTarget(rt0, face0, mip0); r.xr.enabled = xr0; } catch (e) { f = 5; left = true; } if (!last && !left) { q++; return; } q = 0; if (++f > 5) { D.mirror = null; if (!bit) { u.on = false; m.reflectivity = SHINE; } } };
      (D.mirrors || (D.mirrors = [])).push(() => { if (f > 5) return false; go(); wait = 60; return true; }); };
    if (D.game.afterWarm) D.game.afterWarm.push(snap); else faces(); return rt.texture; };
  const envSrgb = (m) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', THREE.ShaderChunk.envmap_fragment.replace(/(vec4 envColor = textureCube\([^;]*;)/, '$1 envColor = sRGBTransferEOTF( envColor );')); }; m.customProgramCacheKey = () => 'xm-envsrgb'; return m; };
  if (tv) {
    const ry = tv.ry || 0, nx = Math.sin(ry), nz = Math.cos(ry), c = new THREE.Vector3(tv.x + nx * 0.006, tv.y, tv.z + nz * 0.006);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(tv.w || 1.2, tv.h || 0.7), envSrgb(new THREE.MeshPhongMaterial({ color: 0x050607, envMap: null, reflectivity: SHINE, combine: THREE.MixOperation, shininess: 140, specular: 0x333333 })));
    glass.position.copy(c); glass.rotation.y = ry; glass.visible = false; glass.userData.details = true; D.scene.add(glass);
    try { glass.material.envMap = envAt(new THREE.Vector3(tv.x + nx * 0.5, tv.y, tv.z + nz * 0.5), glass); } catch (e) {}
    let on = true, babT = 2, stT = 30;
    D.taps.add({ pos: c, r: Math.min(tv.w || 1.2, tv.h || 0.7) * 0.5, reach: 6, onTap: () => { on = !on; if (!on && !glass.material.envMap) { glass.material.envMap = envAt(new THREE.Vector3(tv.x + nx * 0.5, tv.y, tv.z + nz * 0.5), glass); glass.material.needsUpdate = true; } glass.visible = !on; D.snd('click', c, 0.6); toast(D, on ? '📺 TV on' : '📺 TV off (look: you can see the room in it)', 2.5); if (on) D.snd('tvSting', c, 0.4); } });
    D.tick((dt) => { D.tvOn = on; if (!on) return; if ((babT -= dt) < 0) { babT = 1.4 + Math.random() * 1.6; if (D.near(c, 7)) D.tvBabble(c, 0.25); } if ((stT -= dt) < 0) { stT = 40 + Math.random() * 40; if (D.near(c, 7)) D.snd('tvSting', c, 0.25); } }, c, 9);
    n++;
  }
  return n ? true : 'no TV found';
}
