// THE WHOLE OF SANDY BAY, FROM ITS OWN MAP: every road, home, drive, lamp and stream where it really is (Nan's home in the middle of it, at 0, 0),
// a square of it at a time. tools/parkmap/ cuts the map into 64 m squares (assets/park/near.sqs: the ones round Nan's; rest.sqs: all the others,
// under 2 MB between them); the park's one material is park_mat.js, its homes park_homes.js, its clubhouse and other buildings park_builds.js.
//
//   startPark()                  begin fetching what's round Nan's
//   const P = await openPark(scene, { x, z })      the squares round (x, z), ready to look at
//   P.update(dt, cam)            each picture: squares ahead of you come in (one at most in any picture), ones left well behind go
//   P.push(at, r, up, rc)        keeps you at { x, z } out of whatever's solid out there (true: it moved you): r off it, rc off a car, up how high you're stood (park_near.js)
//   P.road(x, z)                 how far inside where a car can go (less than 0: off it)
//   P.height(x, z)               the ground: the beach falls away, the steps go over the sea wall
//   P.bounce(p, v, r)            something thrown: off the homes and walls, and never off the edge of the map
//
// WHAT'S DRAWN. The ground of a square (roads, kerbs, grass, paths, the sea wall) is one drawing. Homes, cars, lamps and plants are one drawing for each
// kind at each of its levels, and only those in front of you are in it: worked out again whenever you've turned a few degrees or walked a step, before
// that picture's drawn, so there's never one missing.
// THE FAR VIEW. You can see right across the park and out to the streets and the estuary beyond it. The squares only come in within 100 m or so; everything past them
// is one more drawing, made beforehand (tools/parkmap/far.py, far.sqs): the ground, the fields, the sea wall and the houses beyond the park, a square's worth of it left out
// while that square's in. Every home, tree and parked car on the map is in far.sqs too, and drawn from there however far off it is, each plainer the further it goes.
import * as THREE from 'three';
import * as PM from './park_mat.js';
import { ClubInside } from './clubin.js';
import { HOMES, COLOURS, homeById, startHomes, loadHomes, homesMesh, putHome, glassMesh, dyedMesh } from './park_homes.js';
import { Pool } from './park_pool.js';      // (in and out of the swimming pool)
import { BUILDS, DOORS, doors, startBuilds, loadBuilds, buildMesh, forgetBuilds } from './park_builds.js';
import * as things from '../things.js'; import { windWeights } from '../wind.js';
import { step, onLeave } from '../pace.js'; import { PHONE } from '../quality.js';
import { waterMaterial } from './outdoor.js';
import { shade, SUN } from './outsun.js'; import { Near } from './park_near.js';
import { farShore } from './bay.js';
import { posy, tuft, mown, farCar, POSIES } from './park_bits.js';
import MAP from './parkmap.js';
import { Gate, gateSolids } from './park_gate.js';
import { ParkGates, parkGatesSolids, gatesLamp } from './park_gate2.js';
import { ParkLamps } from './park_lamps.js';
import { ParkTrees, startTrees } from './park_trees.js';
import { fetch } from '../line.js';      // (each in its turn)

const CELL = MAP.cell, HALF = CELL / 2, GR = MAP.gr, NG = Math.round(CELL / GR) + 1, SEE = 100, LAG = 3, UP = CELL + 1; export const GRID = { HALF, GR, NG };      // (GRID: how what's solid is written down; and a car that's `taken` isn't drawn: dream/steal_park.js (the dream))
const K = (i, j) => (i + 500) * 1000 + j + 500, ALL = new Set(MAP.all.map(k => K(...k.split(',').map(Number))));
const CARS = [0xf4f4f2, 0xf4f4f2, 0x8e9095, 0x8e9095, 0x6a6e73, 0x55595e, 0x2a2c30, 0x2a2c30, 0x1d2f52, 0x27467c, 0x7a1f22, 0x9a2a26, 0x3f5a48, 0x8fa3ab, 0xc9b99a, 0x5b3a2e];
// how far off each kind's lighter shape takes over, and how far off it's drawn at all
const FAR = { 'op-shrub': [26, 112], 'op-grass': [62, 62], 'op-bollard': [16, 100], 'op-planter': [16, 90], 'op-bench': [28, 95], 'op-bin': [28, 90], 'pc-reindeer': [30, 45], posy: [44, 44], 'op-baytree': [46, 46], 'statue-planter': [46, 46], 'op-rose': [40, 40], 'op-palm': [80, 80], 'op-bistro': [30, 30], 'op-bistro-chair': [30, 30] };
const CAR = [30, 78], GROW = 6, TUFTS = 17, MOWN = 9;      // (cars: near, then lighter, then lightest. Trees: park_trees.js. GROW: the last few metres of how far off a thing's drawn, it comes up from nothing, so none of them pops in)

// which of the plants move in the wind, and how much (close to: the ones far off stand still)
const SWAY = { 'op-shrub': { by: 0.04, leaves: 0.007, from: 0 }, 'op-grass': { by: 0.10, leaves: 0.010, from: 0 }, 'op-tree': { by: 0.10, leaves: 0.012, from: 2 } };

// ---------------------------------------------------------------- fetching
const get = async (u) => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
const PACK = {};
function pack(name) { if (!PACK[name]) { PACK[name] = (async () => { const b = await get(`./assets/park/${name}.sqs?v=${MAP.files[name]}`), n = new DataView(await b.slice(0, 4).arrayBuffer()).getUint32(0, true); return { list: JSON.parse(await b.slice(4, 4 + n).text()), b, at: 4 + n }; })(); PACK[name].catch(() => { PACK[name] = null; }); } return PACK[name]; }
const NEAR = new Set(MAP.near.map(k => K(...k.split(',').map(Number))));
async function unsqueeze(i, j) { const P = await pack(NEAR.has(K(i, j)) ? 'near' : 'rest'), [a, n] = P.list[i + ',' + j]; return new Response(P.b.slice(P.at + a, P.at + a + n).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
let farFile = null; const farBlob = () => { if (!farFile) { farFile = get('./assets/park/far.sqs?v=' + MAP.files.far); farFile.catch(() => { farFile = null; }); } return farFile; };
export function startPark() { PM.start(); startHomes(); pack('near').catch(() => {}); farBlob().catch(() => {}); startTrees().catch(() => {}); }

// ---------------------------------------------------------------- one square
const PLAIN = PM.LAYERS.plain || { index: 0, metres: 1 }, LAYER = MAP.layers.map(n => n.startsWith('t:') ? (([, b, ...c]) => ({ ...PM.LAYERS[b], col: c.map(v => v / 4), part: 8 }))(n.split(':')) : n.startsWith('c:') ? { ...PLAIN, col: new THREE.Color(parseInt(n.slice(2), 16)).toArray() } : PM.LAYERS[n] || PLAIN);
class Square {
  constructor(i, j, buf) {
    this.i = i; this.j = j; this.x = i * CELL; this.z = j * CELL; const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let at = 4 + n;
    const take = (T, len) => { const a = new T(buf, at, len); at += (a.byteLength + 3) & ~3; return a; }, V = H.v;
    const P = take(Int16Array, V * 3), U = take(Int16Array, V * 2), I = take(Uint16Array, H.i), N = take(Int8Array, V * 3), L = take(Uint8Array, V * 2);
    this.walk = take(Int8Array, NG * NG).slice(); this.drive = take(Int8Array, NG * NG).slice(); this.kind = take(Uint8Array, CELL * CELL).slice(); this.up = H.up ? take(Int8Array, UP * UP).slice() : null;      // (how high the ground is, a metre apart: the dike's banks, the bank up to the sea wall, the beach. Flat, and none kept, everywhere else)
    const p = new Float32Array(V * 3), nm = new Int8Array(V * 4), uv = new Float32Array(V * 2), c = new Uint8Array(V * 4), lp = new Uint8Array(V * 4); let y0 = 0, y1 = 0;
    for (let q = 0; q < V; q++) { const a = q * 3, l = LAYER[L[q * 2]] || LAYER[0], s = Math.min(255, L[q * 2 + 1] * 2 - 1), y = P[a + 1] * 0.002; p[a] = P[a] * 0.01; p[a + 1] = y; p[a + 2] = P[a + 2] * 0.01; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let k = 0; k < 3; k++) nm[q * 4 + k] = N[a + k]; uv[q * 2] = U[q * 2] * 0.01 / l.metres; uv[q * 2 + 1] = U[q * 2 + 1] * 0.01 / l.metres; const C = l.col; if (C) { for (let k = 0; k < 3; k++) c[q * 4 + k] = Math.min(255, Math.max(0, s) * C[k]); } else c[q * 4] = c[q * 4 + 1] = c[q * 4 + 2] = Math.max(0, s); c[q * 4 + 3] = 255; lp[q * 4] = l.index; lp[q * 4 + 1] = l.part || 0; }
    const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(lp, 4); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nm, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
    g.setAttribute('lay', new THREE.InterleavedBufferAttribute(ib, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(ib, 1, 1)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(-HALF - 8, y0, -HALF - 8), new THREE.Vector3(HALF + 8, y1, HALF + 8)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = this.mesh = new THREE.Mesh(g, PM.material()); m.name = 'park ground'; m.position.set(this.x, 0, this.z); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.userData.park = true; m.raycast = () => {};
    this.rest = H.rest ? take(Int8Array, NG * NG).slice() : this.walk; this.sol = (H.sol || []).map(([dx, dz, ry, w, d, h]) => ({ x: this.x + dx, z: this.z + dz, c: Math.cos(ry), s: Math.sin(ry), x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, y1: h, base: 0 }));      // (what stops you: how far off whatever's no box is, and the gardens' walls and sheds: park_near.js)
    this.n = H.n; this.close = true; this.fine(false); this.walls = H.walls.map(([dx, dz, ry, w, d, h]) => ({ x: this.x + dx, z: this.z + dz, ry, w, d, h })); this.home = Math.abs(i) <= 1 && Math.abs(j) <= 1; if (!this.home) m.userData.live = true;      // (the ones Nan's home stands in are part of the house to the rest of the game: what things land on, where decorations go. Kept for good)
    this.homes = H.homes.map(([dx, dz, ...r]) => home(this.x + dx, this.z + dz, ...r));
    this.things = []; for (const [t, dx, dz, ry, k, tint] of H.t) for (const q of thing(H.ids[t], this.x + dx, this.z + dz, ry, k, tint)) { q.big = /^pc-car/.test(q.id); q.tree = /^op-(tree|grass|shrub)|^pk-/.test(q.id); if (q.tree) { q.ry = ry; q.tint = tint; q.sort = /shrub/.test(q.id) ? 'shrub' : /grass/.test(q.id) ? 'grass' : 'tree'; } if (this.up) q.y = (q.y || 0) + this.high(q.x, q.z); this.things.push(q); } this.posts = H.posts.map(([dx, dz, r]) => ({ x: this.x + dx, z: this.z + dz, r })); this.boxes = SOLIDS.filter(b => Math.abs(b.x - this.x) < HALF + b.r + 1.5 && Math.abs(b.z - this.z) < HALF + b.r + 1.5);
  }
  high(x, z) { const F = this.up; if (!F) return 0; const u = Math.min(CELL - 0.001, Math.max(0, x - this.x + HALF)), v = Math.min(CELL - 0.001, Math.max(0, z - this.z + HALF)), a = u | 0, b = v | 0, p = u - a, q = v - b, o = b * UP + a; return ((F[o] * (1 - p) + F[o + 1] * p) * (1 - q) + (F[o + UP] * (1 - p) + F[o + UP + 1] * p) * q) * 0.02; }
  // (its triangles come in three lots: what's only drawn from a way off, what always is, what's only drawn close to)
  fine(on) { if (on === this.close) return; this.close = on; const [f, c, n] = this.n; if (on) this.mesh.geometry.setDrawRange(f, c + n); else this.mesh.geometry.setDrawRange(0, f + c); }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}
const box = (q) => ({ ...q, c: Math.cos(q.ry), s: Math.sin(q.ry), r: Math.hypot(q.w, q.d) / 2 }), SOLIDS = [...BUILDS, ...(MAP.gate ? [{ solids: gateSolids(MAP.gate) }] : []), ...(MAP.gate2 ? [{ solids: parkGatesSolids(MAP.gate2) }] : [])].flatMap(b => b.solids.map(box)).concat(DOORS.map(d => { const u = d.s * 0.4575; return { ...box({ x: d.x + Math.sin(d.ry) * u, z: d.z + Math.cos(d.ry) * u, w: 0.05, d: 0.915, ry: d.ry, y1: 2.1 }), door: d }; }));      // (rails, planters, bins, flagpoles, the gates' piers and railings, the clubhouse's doors: turned boxes)
const PLACES = [['club', '🎄 The clubhouse', -250, 87], ['pool', '🏊 The pool', -236, 97], ['reception', '📮 The reception', -268, 175], ['sales', '🏡 The sales office', -164, 132], ['wayin', '🚧 The way in', -474, 99], ['water', '🦆 By the water', -60, 63], ['prom', '🌊 The sea wall', -17, -103], ['beach', '🏖️ The beach', -17, -119], ['pebble', '🛣️ Pebble Road', 6, -23.3]];
const byKey = {}; for (const d of HOMES) (byKey[d.key] || (byKey[d.key] = [])).push(d);
const design = (des, key, id) => homeById[des] || (byKey[key] || HOMES)[id % (byKey[key] || HOMES).length];
const _c = new THREE.Color(), within = (p, x, z) => { let on = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) on = !on; return on; };
function thing(id, x, z, ry, k, tint) { const out = (n, c) => ({ id: n, x, z, s: Math.sin(ry) * k, c: Math.cos(ry) * k, k, col: c, far: false });
  if (id.startsWith('posy')) { const p = POSIES[tint % POSIES.length], t = out('posy', WHITE); t.dye = [p[0], p[1], p[2], 0]; if (id === 'posy+') t.y = 0.3; return [t]; }
  if (id.endsWith('+')) { const L = thing(id.replace(/\++$/, ''), x, z, ry, k, tint); for (const t of L) t.y = id.endsWith('++') ? 0.62 : 0.37; return L; }      // (in a pot: a big one, or a small)
  if (id === 'car') { const n = 1 + (tint >> 4) % 4, c = _c.set(CARS[tint % CARS.length]).toArray(), L = [out('pc-car-' + n, c)]; L[0].dye = [CARS[tint % CARS.length], 0, 0, 0]; if (n === 1 && (tint >> 8) % 3 === 0) L.push(out('pc-reindeer', WHITE)); return L; }
  if (id === 'op-grass') { const t = (tint & 255) / 255, a = 0.9 + 0.3 * t; return [out(id, [a * 1.75, a * (1.12 + 0.12 * ((tint * 37 & 255) / 255)), a * 0.62])]; }      // (gone golden)
  if (/shrub|tree|grass/.test(id)) { const t = (tint & 255) / 255, a = 0.86 + 0.2 * t; return [out(id, [a * (0.94 + 0.1 * ((tint * 37 & 255) / 255)), a, a * 0.95])]; } return [out(id, WHITE)]; }
const home = (x, z, ry, des, key, num, col, end, id) => { const d = design(des, key, id); return { x, z, ry, d, num, id, end, c: d.colours || COLOURS[col % COLOURS.length], pick: (id * 7919) % 1000, r: Math.hypot(...d.size) / 2 + 2, lv: 2, m: new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z) }; };
const TREES = ['pk-ash', 'pk-birch', 'pk-poplar', 'pk-willow', 'pk-weep', 'pk-gold', 'pk-sage', 'pk-reed', 'pk-box', 'pk-lush', 'pk-red', 'op-grass', 'op-shrub-1', 'op-shrub-2', 'op-shrub-3'], KIND = { 'op-tree-1': 'pk-ash', 'op-tree-2': 'pk-birch', 'op-grass': 'pk-reed', 'op-shrub-1': 'pk-box', 'op-shrub-2': 'pk-lush' };      // (as far.sqs numbers them: shade.py has the same list; what the map's older names stand for)
const grown = (id, tint) => id === 'op-shrub-3' ? ['pk-red', 'pk-lush', 'pk-box', 'pk-red', 'pk-lush'][(tint * 7 >> 3) % 5] : KIND[id] || id;
const WHITE = [1, 1, 1], SOFT = /^op-(shrub|grass|rose)|^posy/;      // (what a car can drive over: it's pressed flat, and up again once it's gone)

// ---------------------------------------------------------------- a lot of one thing, drawn together
class Many {      // (things: the shape's shared, each has its own place, size and colour)
  constructor(root, geo, mat, tinted = true) { this.root = root; this.geo = geo; this.mat = mat; this.tinted = tinted; this.list = []; this.room = 0; this.m = null; }
  show() { const n = this.list.length; if (n > this.room) { this.room = Math.ceil(n * 1.5) + 8; if (this.m) { this.m.removeFromParent(); this.m.dispose(); } const m = this.m = new THREE.InstancedMesh(this.geo, this.mat, this.room); if (this.tinted) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.room * 3), 3); m.name = 'park: ' + (this.geo.userData.thing || 'thing'); m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; this.root.add(m); }
    const m = this.m; if (!m) return; m.visible = n > 0; m.count = n; if (!n) return; const A = m.instanceMatrix.array, C = this.tinted ? m.instanceColor.array : null; let o = 0, q = 0;
    for (const t of this.list) { const g = t.g ?? 1; A[o] = t.c * g; A[o + 1] = 0; A[o + 2] = -t.s * g; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = t.k * g; A[o + 6] = 0; A[o + 7] = 0; A[o + 8] = t.s * g; A[o + 9] = 0; A[o + 10] = t.c * g; A[o + 11] = 0; A[o + 12] = t.x; A[o + 13] = t.y || 0; A[o + 14] = t.z; A[o + 15] = 1; o += 16; if (C) { C[q++] = t.col[0]; C[q++] = t.col[1]; C[q++] = t.col[2]; } }
    for (const [a, l] of C ? [[m.instanceMatrix, n * 16], [m.instanceColor, n * 3]] : [[m.instanceMatrix, n * 16]]) { a.clearUpdateRanges(); a.addUpdateRange(0, l); a.needsUpdate = true; } }
  dispose() { if (this.m) { this.m.removeFromParent(); this.m.dispose(); } }
}
class Dyed {      // (each with its own few colours: flowers, rough grass, the furthest trees and cars; park_bits.js. t: { x, z, y, s, c, k, g, dye })
  constructor(root, geo, shade = false) { this.root = root; this.geo = geo; this.shade = shade; this.list = []; this.room = 0; this.m = null; }
  show() { const n = this.list.length; if (n > this.room) { this.room = Math.ceil(n * 1.4) + 16; if (this.m) { this.m.removeFromParent(); this.m.dispose(); } const m = this.m = dyedMesh(this.geo, this.room); m.name = 'park: ' + this.geo.userData.thing; m.receiveShadow = this.shade; m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.frustumCulled = false; this.root.add(m); }
    const m = this.m; if (!m) return; m.visible = n > 0; m.count = n; if (!n) return; const a = m.instanceMatrix, h = m.geometry.attributes.home, A = a.array, H = h.array; let o = 0, q = 0;
    for (const t of this.list) { const g = (t.g ?? 1) * (t.fk || 1); A[o] = A[o + 10] = t.c * g; A[o + 2] = -t.s * g; A[o + 8] = t.s * g; A[o + 5] = t.k * g; A[o + 12] = t.x; A[o + 13] = t.y || 0; A[o + 14] = t.z; A[o + 15] = 1; o += 16; H[q++] = t.dye[0]; H[q++] = t.dye[1]; H[q++] = t.dye[2]; H[q++] = t.dye[3]; }
    for (const [b, l] of [[a, n * 16], [h, n * 4]]) { b.clearUpdateRanges(); b.addUpdateRange(0, l); b.needsUpdate = true; } }
  dispose() { if (this.m) { this.m.removeFromParent(); this.m.dispose(); } this.geo.dispose(); }
}
class Row {      // (homes: park_homes.js makes the drawing)
  constructor(root, make) { this.root = root; this.make = make; this.list = []; this.room = 0; this.m = null; }
  show() { const n = this.list.length; if (n > this.room) { this.room = Math.ceil(n * 1.5) + 2; if (this.m) { this.m.removeFromParent(); this.m.dispose(); } this.m = this.make(this.room); if (!this.m) { this.room = 0; return; } const m = this.m; m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.frustumCulled = false; this.root.add(m); }
    const m = this.m; if (!m) return; m.visible = n > 0; if (!n) { m.count = 0; return; } this.list.forEach((h, i) => putHome(m, i, h.m, h.c, h.pick)); m.userData.done(n); }
  dispose() { if (this.m) { this.m.removeFromParent(); this.m.dispose(); } }
}

// ---------------------------------------------------------------- Christmas lights along the front of about half the homes: a metre at a time, four bulbs to a metre
const LIT = (id) => (id * 37 + 11) % 100 < 52, BULBS = [[0xff3a30, 0x35d05a, 0x3a7bff, 0xffc23a], [0xffd9a0, 0xffe6bd, 0xffd9a0, 0xffe6bd]];
function string(kind, far) {
  const P = [], N = [], C = [], I = [], col = new THREE.Color(), n = far ? 2 : 4, rr = far ? 0.062 : 0.034, D = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]];
  for (let i = 0; i < n; i++) { const x = -0.5 + (i + 0.5) / n, y = -0.05 - 0.04 * Math.sin((i + 0.5) / n * Math.PI), b = P.length / 3; col.set(BULBS[kind][far ? i * 2 + (i & 1) : i]); for (const [dx, dy, dz] of [[0, 1.0, 0], ...D, [0, -1.9, 0]]) { P.push(x + dx * rr, y + dy * rr, dz * rr); const l = Math.hypot(dx, dy, dz); N.push(dx / l, dy / l, dz / l); C.push(col.r, col.g, col.b); } for (let q = 0; q < 4; q++) { const a = b + 1 + q, c = b + 1 + (q + 1) % 4; I.push(b, c, a, b + 5, a, c); } }
  if (!far) { const m = 4, b = P.length / 3; col.set(0x20302a); for (let i = 0; i <= m; i++) { const x = -0.5 + i / m, y = -0.04 * Math.sin(i / m * Math.PI) - 0.012; for (const [dy, dz] of [[0.003, 0], [-0.003, 0.003]]) { P.push(x, y + dy, dz); N.push(0, 0.5, 0.85); C.push(col.r, col.g, col.b); } if (i) { const a = b + i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } } }
  const g = new THREE.BufferGeometry(), v = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(v * 2), 2)); g.setAttribute('lay', new THREE.BufferAttribute(new Float32Array(v).fill(PM.LAYERS.plain.index), 1)); g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(v).fill(7), 1)); g.setIndex(I); g.userData.thing = 'lights'; return g;
}
// where a home's gutter runs along its front: [from, to, how high, how far out]
function eaves(d) { if (d.eaves) return d.eaves; const g = d.near; if (!g) return null; const p = g.attributes.position, a = g.attributes.part; let y0 = 9; for (let i = 0; i < p.count; i++) if (a.getX(i) === 2 && p.getZ(i) > 0) y0 = Math.min(y0, p.getY(i)); let z = 0; const H = []; for (let i = 0; i < p.count; i++) if (a.getX(i) === 2 && p.getY(i) < y0 + 0.08 && p.getZ(i) > 0) { H.push([p.getX(i), p.getZ(i)]); } const zs = H.map(h => h[1]).sort((q, w) => q - w); z = zs.length ? Math.min(d.size[1] / 2 + 0.75, zs[zs.length >> 1]) : d.size[1] / 2 + 0.4; const x = d.size[0] / 2 - 0.15; return (d.eaves = [-x, x, y0 - 0.05, z + 0.07]); }

// ---------------------------------------------------------------- the names of the streets, and the numbers on the homes: one sheet
function lettering() {
  const W = 2048, H = 1024, COL = 4, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), names = [...new Set(MAP.signs.map(s => s[0]))], at = {}, num = {}; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  names.forEach((n, i) => { const w = 512, h = 84, x = (i % COL) * w, y = Math.floor(i / COL) * h; g.fillStyle = '#f7f7f4'; g.fillRect(x, y, w, h); g.strokeStyle = '#1c1f22'; g.lineWidth = 5; g.strokeRect(x + 7, y + 7, w - 14, h - 14); g.fillStyle = '#15181a'; let s = 46; do { g.font = `700 ${s}px "Arial Narrow", Arial, sans-serif`; s -= 2; } while (g.measureText(n.toUpperCase()).width > w - 44); g.fillText(n.toUpperCase(), x + w / 2, y + h / 2 + 2); at[n] = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]; });
  const y0 = Math.ceil(names.length / COL) * 84; for (let i = 0; i < 60; i++) { const w = 100, h = 72, x = (i % 20) * w, y = y0 + Math.floor(i / 20) * h; if (y + h > H) break; g.fillStyle = '#2c3034'; g.fillRect(x, y, w, h); g.strokeStyle = '#c9ccce'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, w - 12, h - 12); g.fillStyle = '#f4f5f5'; g.font = '700 46px Arial, sans-serif'; g.fillText(String(i + 1), x + w / 2, y + h / 2 + 2); num[i + 1] = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]; }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, at, num };
}
class Quads { constructor(n) { this.p = []; this.n = []; this.u = []; this.i = []; void n; }
  add(cx, cy, cz, ry, w, h, [u0, v0, u1, v1]) { const c = Math.cos(ry), s = Math.sin(ry), b = this.p.length / 3; for (const [a, e, u, v] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) { this.p.push(cx + a * w / 2 * c, cy + e * h / 2, cz - a * w / 2 * s); this.n.push(s, 0, c); this.u.push(u, v); } this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; } }

// ---------------------------------------------------------------- the park
const _d = new THREE.Vector3(), _w = new THREE.Vector3(), G2 = [0, 0];
export class Park {
  constructor(scene) { this.shore = null; this.stops = new Near(this); this.pool = new Pool();
    this.scene = scene; this.sq = new Map(); this.coming = new Map(); this.ready = []; this.rows = new Map(); this.many = new Map(); this.t = 0; this.at = { x: 1e9, z: 1e9, a: 99, up: false }; this.dead = false; this.dirty = false; this.own = []; this.built = null; this.stats = { homes: 0, things: 0, looks: 0 };
    const R = this.root = new THREE.Group(); R.name = 'park'; R.userData.live = true; R.matrixAutoUpdate = false; scene.add(R);
    const [a, b, c, d] = [0, 1, 2, 3].map(i => [MAP.page[i * 2], MAP.page[i * 2 + 1]]), xs = [a, b, c, d].map(p => p[0]), zs = [a, b, c, d].map(p => p[1]); this.outer = { x0: Math.min(...xs) + MAP.limit, x1: Math.max(...xs) - MAP.limit, z0: Math.min(...zs) + MAP.limit, z1: Math.max(...zs) - MAP.limit };
    this.water(); this.forest = new ParkTrees(R); this.gates = []; this.movers = [];      // (movers: the car being driven, drive.js: the gates open for it)
  }
  // (each of the gates, then the lamps, on its own: all at once they held up the headset's hallway for a tenth of a second)
  async theGates() { const R = this.root, G = this.gates; await step(); farShore(R, this.wet[1].material); await step(); this.names(); await step(); if (MAP.gate) G.push(new Gate(R, MAP.gate)); await step(); if (MAP.gate2) { const g = new ParkGates(R, MAP.gate2); G.push(g); await step(); for (const _ of g.paint) await step(); g.map.needsUpdate = true; } await step(); if (MAP.lamps) G.push(this.lamps = new ParkLamps(R, MAP.gate2 ? [...MAP.lamps, gatesLamp(MAP.gate2)] : MAP.lamps)); await step(); }
  water() { const flat = (W, y, mat, name) => { const n = W.p.length / 2, p = new Float32Array(n * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { p[i * 3] = W.p[i * 2]; p[i * 3 + 1] = y; p[i * 3 + 2] = W.p[i * 2 + 1]; }
      const I = W.i.slice(); for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 2, I[t + 1] * 2, I[t + 2] * 2]; if ((W.p[b] - W.p[a]) * (W.p[c + 1] - W.p[a + 1]) - (W.p[b + 1] - W.p[a + 1]) * (W.p[c] - W.p[a]) > 0) { const q = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = q; } }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; this.root.add(m); return m; };
    this.wet = [flat(MAP.streams, -1.42, waterMaterial({ deep: 0x161f17, shallow: 0x2f3a28, flow: 0.06, scale: 0.7, sun: SUN.toArray(), skyH: [0.10, 0.115, 0.07], skyZ: [0.12, 0.165, 0.2], glint: 0.35 }), 'park: streams'), flat(MAP.sea, -0.92, waterMaterial({ deep: 0x3a4a48, shallow: 0x74807a, flow: 0.12, scale: 0.35, sun: SUN.toArray(), skyH: [0.48, 0.66, 0.86], skyZ: [0.42, 0.66, 1.0], glint: 0.8 }), 'park: sea')]; for (const m of this.wet) m.material.fragmentShader = m.material.fragmentShader.replace('#include <fog_fragment>', PM.haze('0.0003')); }
  names() { const L = this.let = lettering(), mat = this.letMat = new THREE.MeshLambertMaterial({ map: L.t }), q = new Quads(), post = [];
    for (const [n, x, z, ry, y = 0] of MAP.signs) { const w = Math.min(1.5, 0.5 + n.length * 0.075); for (const s of [0, Math.PI]) q.add(x + Math.sin(ry + s) * 0.032, y + 0.62, z + Math.cos(ry + s) * 0.032, ry + s, w, 0.24, L.at[n]); for (const s of [-1, 1]) post.push([x + Math.cos(ry) * s * w * 0.36, z - Math.sin(ry) * s * w * 0.36, ry, y]); }
    const m = new THREE.Mesh(q.geo(), mat); m.name = 'park: street names'; m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; this.root.add(m); this.nameM = m;
    const pg = new THREE.BoxGeometry(0.05, 1.08, 0.05).translate(0, 0.24, 0), pm = new THREE.InstancedMesh(pg, this.postMat = new THREE.MeshLambertMaterial({ color: 0x2b2e31 }), post.length), M = new THREE.Matrix4(); post.forEach(([x, z, ry, y], i) => pm.setMatrixAt(i, M.makeRotationY(ry).setPosition(x, y, z))); pm.name = 'park: sign posts'; pm.userData.live = true; pm.userData.park = true; pm.raycast = () => {}; pm.computeBoundingSphere(); this.root.add(pm); this.postM = pm;
    this.plates = new THREE.Mesh(new THREE.BufferGeometry(), mat); this.plates.name = 'park: numbers'; this.plates.userData.live = true; this.plates.userData.park = true; this.plates.raycast = () => {}; this.plates.frustumCulled = false; this.plates.visible = false; this.plates.matrixAutoUpdate = false; this.root.add(this.plates); this.plated = ''; }

  // ---- the far view: the ground past the squares and the streets beyond the park, one drawing; every home, tree and car there is
  async distance() { const b = await farBlob(), buf = await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); if (this.dead) return; await step(); const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), V = H.v; let at = 4 + n; const take = (T, len) => { const a = new T(buf, at, len); at += (a.byteLength + 3) & ~3; return a; }; await step();
    const P = take(Int16Array, V * 3), N = take(Int8Array, V * 3), L = take(Uint8Array, V * 2), I = take(Uint32Array, H.i), p = new Float32Array(V * 3), nm = new Int8Array(V * 4), uv = new Float32Array(V * 2), c = new Uint8Array(V * 4), lp = new Uint8Array(V * 4);
    for (let q = 0; q < V; q++) { if (!(q % 9000) && q) await step(); const a = q * 3, l = LAYER[L[q * 2]] || PLAIN, s = Math.max(0, Math.min(255, L[q * 2 + 1] * 2 - 1)), x = p[a] = P[a] * 0.05, y = p[a + 1] = P[a + 1] * 0.01, z = p[a + 2] = P[a + 2] * 0.05, up = N[a + 1] > 60; for (let k = 0; k < 3; k++) { nm[q * 4 + k] = N[a + k]; c[q * 4 + k] = l.col ? s * l.col[k] : s; } c[q * 4 + 3] = 255; lp[q * 4] = l.index; lp[q * 4 + 1] = l.part || 0; uv[q * 2] = (up ? x : x + z) / l.metres; uv[q * 2 + 1] = (up ? z : y) / l.metres; }
    if (this.dead) return; const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(lp, 4); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nm, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('lay', new THREE.InterleavedBufferAttribute(ib, 1, 0)); g.setAttribute('part', new THREE.InterleavedBufferAttribute(ib, 1, 1)); 
    // (its triangles put in the order of where they are, a piece of land at a time, so what's in front of you is a few runs of them: farSee)
    const U = []; for (const [k, [a, n]] of Object.entries(H.cells)) { const [i, j] = k.split(',').map(Number); U.push({ x: i * CELL, z: j * CELL, k: K(i, j), src: I.subarray(a, a + n), r: 48 }); } await step();
    { const [a, n] = H.out, B = new Map(); for (let q = a; q < a + n; q += 3) { const i = I[q] * 3, x = Math.floor(p[i] / 256), z = Math.floor(p[i + 2] / 256), k = x * 1000 + z; let u = B.get(k); if (!u) B.set(k, u = { x: x * 256 + 128, z: z * 256 + 128, k: null, src: [], r: 200 }); u.src.push(I[q], I[q + 1], I[q + 2]); for (let e = 0; e < 3; e++) { const w = I[q + e] * 3; u.r = Math.max(u.r, Math.hypot(p[w] - u.x, p[w + 2] - u.z)); } } U.push(...B.values()); } await step();
    const mort = (u) => { const a = Math.floor(u.x / 64) + 64, b = Math.floor(u.z / 64) + 64; let m = 0; for (let q = 0; q < 8; q++) m |= (a >> q & 1) << (2 * q) | (b >> q & 1) << (2 * q + 1); return m; }; for (const u of U) u.m = mort(u); U.sort((a, b) => a.m - b.m);
    const J = new Uint32Array(H.i); let o = 0; this.farCells = {}; for (const u of U) { J.set(u.src, o); u.a = o; u.n = u.src.length; o += u.n; u.src = null; if (u.k !== null) this.farCells[u.k] = u; } this.farU = U; this.farI = J; g.setIndex(new THREE.BufferAttribute(J.slice(), 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(-1500, -2, -1500), new THREE.Vector3(1500, 12, 1500)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = this.farM = new THREE.Mesh(g, [PM.material()]); m.name = 'park: the far view'; m.userData.live = true; m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 1; this.root.add(m); for (const k of this.sq.keys()) this.farOut(k, true);
    this.homes = H.homes.map(h => home(...h)); this.away = new Set(H.trees.map(t => /tree|^pk/.test(TREES[t[3]]) ? 'tree' : /shrub/.test(TREES[t[3]]) ? 'shrub' : 'grass')); this.forest.set(H.trees.map(([x, z, k, n, tint, y]) => ({ x, z, y, k, tint, ry: (tint * 2.4) % 6.28, kind: grown(TREES[n], tint) })));      // (every tree there is)
    this.cars = H.cars.map(([x, z, ry, tint]) => { const t = thing('car', x, z, ry, 1, tint)[0]; t.lv = 1; return t; });
    this.dyed = { posy: new Dyed(this.root, posy(), true), tuft: new Dyed(this.root, tuft(), true), mown: new Dyed(this.root, mown(), true), car: new Dyed(this.root, farCar()) }; this.dirty = true; }
  farOut(k, out) { const c = this.farCells && this.farCells[k]; if (!c) return; c.out = out; const { a, n } = c, i = this.farM.geometry.index; if (out) i.array.fill(0, a, a + n); else i.array.set(this.farI.subarray(a, a + n), a); i.addUpdateRange(a, n); i.needsUpdate = true; }

  // (just the runs of it that are in front of you: three at the very most, the smallest gaps between them drawn too)
  farSee(seen, x, z) { const g = this.farM.geometry, R = []; for (const u of this.farU) { if (u.out || !u.n || !seen(u.x - x, u.z - z, u.r)) continue; const l = R[R.length - 1]; if (l && l[1] === u.a) l[1] += u.n; else R.push([u.a, u.a + u.n]); }
    while (R.length > 3) { let b = 1; for (let i = 2; i < R.length; i++) if (R[i][0] - R[i - 1][1] < R[b][0] - R[b - 1][1]) b = i; R[b - 1][1] = R[b][1]; R.splice(b, 1); } g.groups.length = 0; for (const [a, b] of R) g.addGroup(a, b - a, 0); }

  // ---- squares coming and going
  want(x, z, far) { const L = []; for (let i = Math.floor((x - far) / CELL + 0.5); i <= Math.floor((x + far) / CELL + 0.5); i++) for (let j = Math.floor((z - far) / CELL + 0.5); j <= Math.floor((z + far) / CELL + 0.5); j++) { if (!ALL.has(K(i, j))) continue; const d = Math.hypot(Math.max(0, Math.abs(x - i * CELL) - HALF), Math.max(0, Math.abs(z - j * CELL) - HALF)); if (d < far) L.push([d, i, j]); } return L.sort((a, b) => a[0] - b[0]); }
  fetch(i, j) { const k = K(i, j); if (this.sq.has(k)) return null; let c = this.coming.get(k); if (!c) { c = unsqueeze(i, j).then(b => { if (!this.dead) this.ready.push([k, i, j, b]); }, e => { this.coming.delete(k); this.wait = this.t + 3; console.warn('park square', i, j, e); }); this.coming.set(k, c); } return c; }
  put(k, i, j, b) { this.coming.delete(k); if (this.dead || this.sq.has(k)) return; const s = new Square(i, j, b); this.sq.set(k, s); if (this.onSquare) this.onSquare(s); this.farOut(k, true); (s.home ? this.scene : this.root).add(s.mesh); this.dirty = true; this.last = null; if (!this.homes) { const L = []; for (const q of this.sq.values()) for (const t of q.things) if (t.tree) L.push({ x: t.x, z: t.z, y: t.y, k: t.k, ry: t.ry, tint: t.tint, kind: grown(t.id, t.tint) }); this.forest.set(L); } }
  // (the buildings first: while you're waited for, still at the old place, the squares fetched for the new one can be tidied away again)
  async near(x, z, far) { if (!this.built && by(x, z, far)) await this.buildings().catch(e => console.warn('park buildings', e)); await Promise.all(this.want(x, z, far).map(([, i, j]) => this.fetch(i, j))); while (this.ready.length) { this.put(...this.ready.shift()); await step(); } }

  update(dt, cam) {
    if (this.dead) return; this.t += dt; PM.water.set(this.t * 0.02, this.t * 0.013); cam.getWorldPosition(_w); cam.getWorldDirection(_d); const x = _w.x, z = _w.z; if (this.waiting) this.waiting(x, z); this.forest.tick(dt, cam); for (const g of this.gates) g.update(dt, x, z, this.movers, this.under); if (this.built) doors(_w, dt); this.pool.update(dt, x, z);
    if (this.built) { if (!this.club) this.club = new ClubInside(this.root); this.club.update(dt, x, z, this.ahead ? Math.hypot(this.ahead.x, this.ahead.z) * 1.5 : 0); }      // (the inside of the clubhouse: clubin.js)
    if (this.ready.length) this.put(...this.ready.shift());
    if (!HOMES[0].near && !(this.again > this.t)) { this.again = this.t + 6; loadHomes().then(() => { this.dirty = true; }, () => {}); }      // (they didn't come the first time: the network)
    if (!this.farM && this.farNext < this.t) { this.farNext = this.t + 8; this.distance().catch(() => {}); }
    if (!this.built && !(this.askB > this.t)) { this.askB = this.t + 1.5; if (by(x, z, 170)) this.buildings().catch(e => { this.askB = this.t + 6; console.warn('park buildings', e); }); }      // (on your way there already: they jump the queue)
    if (!(this.next > this.t)) { this.next = this.t + (this.ahead && (this.ahead.x || this.ahead.z) ? 0.1 : 0.25); if (!(this.wait > this.t)) { let n = this.coming.size; const A = this.ahead, fx = A ? A.x : 0, fz = A ? A.z : 0; for (const [, i, j] of this.want(x + fx, z + fz, SEE + 6)) { if (n >= (fx || fz ? 6 : 4)) break; if (!this.sq.has(K(i, j)) && !this.coming.has(K(i, j))) { this.fetch(i, j); n++; } } }
      for (const [k, s] of this.sq) if (!s.home && Math.max(Math.abs(x - s.x), Math.abs(z - s.z)) > SEE + HALF + 20) { s.dispose(); this.sq.delete(k); this.farOut(k, false); this.dirty = true; break; } }
    const a = Math.atan2(_d.x, _d.z), A = this.at, up = Math.abs(_d.y) > 0.62; let turn = Math.abs(a - A.a); if (turn > Math.PI) turn = 2 * Math.PI - turn;
    if (this.dirty || up !== A.up || (x - A.x) ** 2 + (z - A.z) ** 2 > 1 || (!up && turn > 0.12)) { A.x = x; A.z = z; A.a = a; A.up = up; this.dirty = false; this.look(x, z, _d.x, _d.z, up); }
  }
  // ---- what's in front of you, and how finely
  look(x, z, fx, fz, all) {
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const ST = this.stats; ST.looks++; ST.homes = ST.things = 0; for (const r of this.rows.values()) r.list.length = 0; for (const m of this.many.values()) m.list.length = 0; const plates = [];
    // (in view: within about 72 degrees of straight ahead, with its own size and the bit you can turn before the next look allowed for; looking well up or down, all round, but only what's fairly near behind you)
    const C = 0.3, seen = (dx, dz, r) => { const d = Math.hypot(dx, dz); return all ? d < 70 || dx * fx + dz * fz > -0.25 * d : dx * fx + dz * fz > C * d - r * 1.1 - 1.5; }, D = this.dyed; if (D) for (const m of Object.values(D)) m.list.length = 0;
    const homes = (L, lim) => { for (const h of L) { const dx = h.x - x, dz = h.z - z, d = Math.hypot(dx, dz) - h.r; if (d > lim || !seen(dx, dz, h.r + 1)) continue; const v = h.lv; h.lv = d < 20 + (v === 0 ? LAG : 0) ? 0 : d < 52 + (v <= 1 ? LAG : 0) ? 1 : 2; ST.homes++;
      if (d < 62 && LIT(h.id) && !h.d.colours) this.lights(h, d);
      this.row(h.d, h.lv).list.push(h); if (h.lv === 0 && h.d.glass) this.row(h.d, 3).list.push(h); if (d < 22 && h.num !== '?' && plates.length < 24) plates.push(h); } };
    const S = this.seein; const lods = (L, F, far) => { for (const t of L) { const dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz); if (t.taken || !seen(dx, dz, 4) || (S && S.take(t, d))) continue; t.lv = d < F[0] + (t.lv === 0 ? LAG : 0) ? 0 : d < F[1] + (t.lv <= 1 ? LAG * 2 : 0) ? 1 : 2; ST.things++; if (t.lv === 2) { far(t, d).list.push(t); continue; } const q = this.lot(t.id, t.lv === 1); if (q) for (const m of q) m.list.push(t); } };
    if (this.farM) this.farSee(seen, x, z); this.forest.update(x, z, seen, this.under && ((u, v) => this.pressed(u, v)));
    if (this.homes) { homes(this.homes, 1e9); lods(this.cars, CAR, () => D.car); if (S) S.show(); }      // (S: the ones near you have windows you can see through, seein.js)
    for (const s of this.sq.values()) { const sx = s.x - x, sz = s.z - z, near = Math.hypot(Math.max(0, Math.abs(sx) - HALF), Math.max(0, Math.abs(sz) - HALF)); s.fine(near < (s.close ? 48 : 42)); if (near > SEE + 16 || !seen(sx, sz, 46)) continue; if (!this.homes) homes(s.homes, SEE);
      for (const t of s.things) { if (t.taken || (this.homes && t.big) || (t.tree && (!this.homes || this.away.has(t.sort)))) continue; const dx = t.x - x, dz = t.z - z, q = dx * dx + dz * dz, F = t.F || (t.F = FAR[t.id.replace(/-\d+$/, '')] || [30, SEE]); if (q > F[1] * F[1] || !seen(dx, dz, 3)) continue; t.g = Math.min(1, Math.max(0.02, (F[1] - Math.sqrt(q)) / GROW)); if (this.under && q < 60 && SOFT.test(t.id) && this.pressed(t.x, t.z)) t.g *= 0.16; if (t.id === 'posy') { if (D) { ST.things++; D.posy.list.push(t); } continue; } const lim = F[0] + (t.far ? 0 : LAG); t.far = q > lim * lim; const L = this.lot(t.id, t.far); if (L) { ST.things++; for (const m of L) m.list.push(t); } } }
    if (D) { this.grass(x, z, seen, D.tuft.list, D.mown.list); for (const m of Object.values(D)) m.show(); }
    for (const r of this.rows.values()) r.show(); for (const m of this.many.values()) m.show(); this.number(plates);
    if (this.built) for (const b of this.built) { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz) - b.r, on = seen(dx, dz, b.r + 1); b.lv = d < 38 + (b.lv === 0 ? LAG : 0) ? 0 : 1; b.m[0].visible = on && b.lv === 0; b.m[1].visible = on && b.lv === 1; }
  }
  // (under: the car you're in, { x, z, s, c, w, l }: a bit past its nose, for what's coming before the next look)
  pressed(x, z) { const U = this.under, dx = x - U.x, dz = z - U.z, a = dx * U.c - dz * U.s, b = dx * U.s + dz * U.c; return Math.abs(a) < U.w && b > -U.l && b < U.l + 1.3; }
  // rough grass round your feet, out where it isn't mown: always the same blades in the same places
  grass(x, z, seen, out, lawn) { const R = TUFTS, W = 0.72, B = this.blades || (this.blades = new Map()); if (B.size > 6000) B.clear(); const i0 = Math.floor((x - R) / W), i1 = Math.ceil((x + R) / W), j0 = Math.floor((z - R) / W), j1 = Math.ceil((z + R) / W);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const key = (i + 5000) * 10000 + j + 5000; let t = B.get(key); if (t === undefined) { let h = Math.imul(i, 73856093) ^ Math.imul(j, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); h = (h ^ (h >>> 16)) >>> 0; const px = (i + (h & 255) / 255) * W, pz = (j + (h >> 8 & 255) / 255) * W, a = Math.floor(px / CELL + 0.5), b = Math.floor(pz / CELL + 0.5), s = this.sq.get(K(a, b)); if (!s) continue; const at = (u, v) => s.kind[Math.max(0, Math.min(CELL - 1, Math.floor(v - s.z + HALF))) * CELL + Math.max(0, Math.min(CELL - 1, Math.floor(u - s.x + HALF)))], kind = at(px, pz); t = null;
        const all = (r, f) => f(at(px - r, pz)) && f(at(px + r, pz)) && f(at(px, pz - r)) && f(at(px, pz + r));
        if (kind === 2 && all(0.8, q => q === 2)) { const k = 0.8 + (h >> 16 & 63) / 63 * 0.45, r = (h >> 22) * 0.31, m = (h >> 4 & 127) / 127; t = { x: px, z: pz, s: Math.sin(r) * k, c: Math.cos(r) * k, k, g: 1, mown: true, dye: [new THREE.Color(0.11 + 0.06 * m, 0.172 + 0.05 * m, 0.018 + 0.014 * m).getHex(), 0, 0, 0] }; }
        if ((kind === 3 || (kind === 1 && (h & 4096))) && all(0.7, q => q !== 0)) { const k = (kind === 3 ? 1.15 : 0.6) + (h >> 16 & 63) / 63 * (kind === 3 ? 1.15 : 0.6), r = (h >> 22) * 0.31, m = (h >> 4 & 127) / 127; t = { x: px, z: pz, s: Math.sin(r) * k, c: Math.cos(r) * k, k, g: 1, dye: [(kind === 3 ? new THREE.Color(0.25 + 0.21 * m, 0.25 + 0.15 * m, 0.07 + 0.07 * m) : new THREE.Color(0.17 + 0.13 * m, 0.20 + 0.08 * m, 0.03 + 0.03 * m)).getHex(), 0, 0, 0] }; } if (t && s.up) t.y = s.high(px, pz); B.set(key, t); }
      if (!t) continue; const dx = t.x - x, dz = t.z - z, d = Math.hypot(dx, dz); if (d > (t.mown ? MOWN : R) || !seen(dx, dz, 1) || (this.under && this.pressed(t.x, t.z))) continue; t.g = t.mown ? 1 : Math.min(1, (R - d) / 5); (t.mown ? lawn : out).push(t); } }
  // the clubhouse, the pool, the reception and the rest: fetched once you're in (they're a good way off from Nan's), a bit at a time. They bring their own paving and turf (the map's plain green and
  // pink under them), so if you're near before their turn's come, behind everybody's full-size pictures, they're fetched there and then
  buildings() { return this.built ? Promise.resolve() : this.making || (this.making = this.makeBuildings().catch(e => { this.making = null; throw e; })); }
  async makeBuildings() { await loadBuilds(); const L = []; for (const b of BUILDS) { await step(); if (this.dead) return; const m = ['near', 'far'].map(l => { const m = buildMesh(b, l); m.visible = false; m.traverse(o => { o.userData.live = true; o.userData.park = true; o.raycast = () => {}; }); this.root.add(m); return m; }); L.push({ x: b.x, z: b.z, r: b.r, lv: 1, m }); } this.built = L; this.dirty = true; }
  // its Christmas lights: a metre of them at a time along the gutter
  lights(h, d) { const E = eaves(h.d); if (!E) return; if (!h.lit) { const L = [], c = Math.cos(h.ry), s = Math.sin(h.ry), n = Math.round(E[1] - E[0]), k = (E[1] - E[0]) / n; for (let i = 0; i < n; i++) { const lx = E[0] + (i + 0.5) * k; L.push({ x: h.x + lx * c + E[3] * s, z: h.z - lx * s + E[3] * c, y: E[2], c, s, k: 1 }); } h.lit = L; }
    const q = 'lights' + (h.id & 1) + (d > 24 ? 'f' : ''); let m = this.many.get(q); if (!m) { const g = string(h.id & 1, d > 24); this.own.push(g); this.many.set(q, m = new Many(this.root, g, PM.material(), false)); } for (const t of h.lit) m.list.push(t); }
  row(d, lv) { const k = d.id + lv; let r = this.rows.get(k); if (!r) this.rows.set(k, r = new Row(this.root, lv === 3 ? (n) => glassMesh(d, n) : (n) => { const l = ['near', 'mid', 'far'][lv]; return d[l] ? homesMesh(d, l, n) : null; })); return r; }
  lot(id, far) { const k = id + (far ? '-far' : ''); let L = this.lots && this.lots.get(k); if (L !== undefined) return L; const n = far && things.has(k) ? k : id, P = things.parts(n); if (!this.lots) this.lots = new Map(); L = null; const sw = !far && SWAY[id.replace(/-\d+$/, '')]; if (P) L = P.map(([g, m], i) => { const q = n + ':' + i; if (sw && !m.transparent && !this.many.has(q)) { const h = things.size(n)[1]; g = windWeights(g.clone(), { sway: sw.by, flutter: sw.leaves, base: sw.from, h: Math.max(0.05, h - sw.from) }); this.own.push(g); m = things.swaying(m); } if (!m.transparent && id.startsWith('pc-car')) m = things.painted(m); let M = this.many.get(q); if (!M) { this.many.set(q, M = new Many(this.root, g, m)); } return M; }); this.lots.set(k, L); return L; }
  number(L) { const k = L.map(h => h.id).join(); if (k === this.plated) return; this.plated = k; const q = new Quads(); for (const h of L) { const uv = this.let.num[+h.num], p = h.d.plate; if (!uv || !p) continue; _w.set(p.x, p.y, p.z + 0.006).applyMatrix4(h.m); q.add(_w.x, _w.y, _w.z, h.ry, 0.2, 0.145, uv); } this.plates.geometry.dispose(); this.plates.geometry = q.geo(); this.plates.visible = q.i.length > 0; }

  // ---- what's solid, and where cars go
  field(which, x, z) { const i = Math.floor(x / CELL + 0.5), j = Math.floor(z / CELL + 0.5), k = K(i, j), s = this.last && this.last.k === k ? this.last.s : this.sq.get(k); if (!s) return null; if (!this.last || this.last.k !== k) this.last = { k, s };
    const F = s[which], u = Math.min(NG - 1.001, Math.max(0, (x - s.x + HALF) / GR)), v = Math.min(NG - 1.001, Math.max(0, (z - s.z + HALF) / GR)), a = u | 0, b = v | 0, p = u - a, q = v - b, o = b * NG + a; return ((F[o] * (1 - p) + F[o + 1] * p) * (1 - q) + (F[o + NG] * (1 - p) + F[o + NG + 1] * p) * q) * 0.05; }
  slope(which, x, z) { const e = 0.3, a = this.field(which, x + e, z), b = this.field(which, x - e, z), c = this.field(which, x, z + e), d = this.field(which, x, z - e); if (a === null || b === null || c === null || d === null) return null; const gx = a - b, gz = c - d, l = Math.hypot(gx, gz); if (l < 1e-4) return null; G2[0] = gx / l; G2[1] = gz / l; return G2; }
  push(at, r = 0.22, up = 0, rc = r, over = null, lo = r) { let moved = false; const B = this.outer; const cx = Math.min(B.x1, Math.max(B.x0, at.x)), cz = Math.min(B.z1, Math.max(B.z0, at.z)); if (cx !== at.x || cz !== at.z) { at.x = cx; at.z = cz; moved = true; }
    if (this.club && this.club.inside(at.x, at.z, 0.3)) { this.club.push(at, r, lo); (this.good || (this.good = {})).x = at.x; this.good.z = at.z; return true; }
    if (this.pool.near(at.x, at.z, 0.95)) { if (this.stops.push(at, r, up, rc, over, lo)) moved = true; (this.good || (this.good = {})).x = at.x; this.good.z = at.z; return moved; }      // (the pool: you can walk straight in, and out again: park_pool.js)
    if (this.shore) { const q = this.shore.push(at, r); if (q) { (this.good || (this.good = {})).x = at.x; this.good.z = at.z; return moved || q > 1; } }      // (sand past the edge of the map, while there's something on it: dream/leap_shore.js)
    if (this.field('walk', at.x, at.z) === null) { const g = this.good; if (g && Math.hypot(at.x - g.x, at.z - g.z) < 3) { at.x = g.x; at.z = g.z; return true; } this.good = null; return this.stops.push(at, r, up, rc, over, lo) || moved; }      // (that square's not here yet: a moment)
    for (let n = 0; n < 5; n++) { const f = this.field('rest', at.x, at.z); if (f === null || f >= r) break; const g = this.slope('rest', at.x, at.z); if (!g) break; const q = Math.min(1.5, r - f + 0.004); at.x += g[0] * q; at.z += g[1] * q; moved = true; }
    const s = this.last && this.last.s; if (s) for (const p of s.posts) { const dx = at.x - p.x, dz = at.z - p.z, R = r + p.r, q = dx * dx + dz * dz; if (q < R * R && q > 1e-8) { const d = Math.sqrt(q); at.x = p.x + dx / d * R; at.z = p.z + dz / d * R; moved = true; } }
    const wide = r; if (s) for (const b of s.boxes) { if (b.door && b.door.open > 0.3) continue; const r = b.y1 > 1.6 ? wide : lo, dx = at.x - b.x, dz = at.z - b.z; if (dx * dx + dz * dz > (b.r + r) ** 2) continue; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, hw = b.w / 2, hd = b.d / 2, nx = Math.min(hw, Math.max(-hw, lx)), nz = Math.min(hd, Math.max(-hd, lz)), ex = lx - nx, ez = lz - nz, d = Math.hypot(ex, ez); if (d >= r) continue; const R = over ? over.near(b, r, at.x, at.z, 'park') : r; if (d >= R) continue;      // (over: you're jumping it: jump.js)
      let ux, uz; if (d > 1e-5) { ux = nx + ex / d * R; uz = nz + ez / d * R; } else if (hw - Math.abs(lx) < hd - Math.abs(lz)) { ux = Math.sign(lx || 1) * (hw + R); uz = lz; } else { ux = lx; uz = Math.sign(lz || 1) * (hd + R); } at.x = b.x + ux * b.c + uz * b.s; at.z = b.z - ux * b.s + uz * b.c; moved = true; }
    if (this.stops.push(at, r, up, rc, over, lo)) moved = true;
    (this.good || (this.good = {})).x = at.x; this.good.z = at.z; return moved; }
  clear(x, z) { const f = this.field('walk', x, z); if ((f === null || f < 1) && this.shore && this.shore.clear(x, z)) return 1; return f === null ? -9 : f; }
  road(x, z) { const B = this.outer, o = Math.max(B.x0 - x, x - B.x1, B.z0 - z, z - B.z1); if (o > 0) return -o; if (this.shore && this.shore.dry(x, z)) return 5; let f = this.field('drive', x, z); if (f === null) return -9; for (const b of this.last.s.boxes) { if (b.soft) continue; const dx = x - b.x, dz = z - b.z, d = Math.hypot(Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.w / 2), Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.d / 2)) - 0.35; if (d < f) f = d; } return f; }
  bounce(p, v, r) { const B = this.outer; let hit = false; for (const [a, lo, hi] of [['x', B.x0, B.x1], ['z', B.z0, B.z1]]) { if (p[a] < lo) { p[a] = lo; v[a] = Math.abs(v[a]) * 0.35; hit = true; } if (p[a] > hi) { p[a] = hi; v[a] = -Math.abs(v[a]) * 0.35; hit = true; } }
    if (this.club && this.club.inside(p.x, p.z, 0.3)) return this.club.bounce(p, v, r) || hit; if (this.pool.near(p.x, p.z, 1.6)) return hit;      // (the map keeps things 1.2 m back from the pool's edge: you can be knocked in)
    if (p.y < 3.3) { const f = this.field('walk', p.x, p.z); if (f !== null && f < r && f > -2.5) { const g = this.slope('walk', p.x, p.z); if (g) { p.x += g[0] * (r - f); p.z += g[1] * (r - f); const n = v.x * g[0] + v.z * g[1]; if (n < 0) { v.x -= g[0] * n * 1.4; v.z -= g[1] * n * 1.4; hit = true; } } }
      if (f !== null) for (const b of this.last.s.boxes) { if (p.y - r >= b.y1 || (b.door && b.door.open > 0.3)) continue; const dx = p.x - b.x, dz = p.z - b.z; if (dx * dx + dz * dz > (b.r + r) ** 2) continue; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, ex = b.w / 2 + r - Math.abs(lx), ez = b.d / 2 + r - Math.abs(lz); if (ex <= 0 || ez <= 0) continue;      // (benches, walls, railings: off their sides, or onto their tops)
        if (p.y > b.y1 - 0.05 && v.y <= 0) { p.y = b.y1 + r; v.y = Math.abs(v.y) * 0.3; v.x *= 0.9; v.z *= 0.9; hit = true; continue; }
        const a = ex < ez, g = Math.sign((a ? lx : lz) || 1), nx = a ? b.c * g : b.s * g, nz = a ? -b.s * g : b.c * g, e = a ? ex : ez, n = v.x * nx + v.z * nz; p.x += nx * e; p.z += nz * e; if (n < 0) { v.x -= nx * n * 1.4; v.z -= nz * n * 1.4; hit = true; } } } return hit; }
  // things land on the clubhouse's tables and bars too (it goes round room.drawnOn), and there are its chairs to sit on
  over(on) { let f = null; return (x, z, y, deep) => this.club && this.club.near ? (f || (f = this.club.over(on)))(x, z, y, deep) : on(x, z, y, deep); }
  seats() { return this.club ? this.club.seats() : []; }
  // how high you're stood: the ground, or the steps from the top of the bank, through the sea wall and down to the sand
  height(x, z) { if (this.club && this.club.near && this.club.inside(x, z)) return this.club.top(x, z, 0.1);      // (the clubhouse's floor)
    const w = this.pool.floor(x, z); if (w !== null) return w;
    for (const [sx, sz, nx, nz] of MAP.steps) { const dx = x - sx, dz = z - sz, b = -(dx * nx + dz * nz), a = Math.abs(dx * -nz + dz * nx), S = MAP.stepsize; if (a > S.w + 0.02 || b < -S.top || b > S.top + S.n * S.tread) continue; return Math.max(b < S.top ? S.h : S.h - (S.h / S.n) * (Math.floor((b - S.top) / S.tread) + 1), this.ground(x, z)); }
    const d = this.stops.top(x, z); return d === null ? this.ground(x, z) : d; }      // (or a neighbour's deck)
  ground(x, z) { const s = this.sq.get(K(Math.floor(x / CELL + 0.5), Math.floor(z / CELL + 0.5))), P = MAP.pave, y = s && s.up ? s.high(x, z) : this.shore && this.shore.on(x, z) ? this.shore.y(x, z) : 0; return P && x > P.b[0] && x < P.b[2] && z > P.b[1] && z < P.b[3] && within(P.p, x, z) ? y + P.h : y; }      // (up on the pavement by the black gates)
  grassy(x, z) { const s = this.sq.get(K(Math.floor(x / CELL + 0.5), Math.floor(z / CELL + 0.5))); return !!s && s.kind[Math.max(0, Math.min(CELL - 1, Math.floor(z - s.z + HALF))) * CELL + Math.max(0, Math.min(CELL - 1, Math.floor(x - s.x + HALF)))] > 0; }
  // the homes, cars and posts in a stretch of it, as boxes square to the house (for the family's own way about: nav.js)
  boxes(x0, z0, x1, z1) { const out = [], turned = (cx, cz, ry, a0, a1, b0, b1, y1, o = {}) => { const s = Math.sin(ry), c = Math.cos(ry), sq = Math.min(Math.abs(s), Math.abs(c)) < 0.02, n = sq ? 1 : Math.ceil(Math.max(a1 - a0, b1 - b0) / 1.2), along = a1 - a0 > b1 - b0;
      for (let i = 0; i < n; i++) { const u0 = along ? a0 + (a1 - a0) * i / n : a0, u1 = along ? a0 + (a1 - a0) * (i + 1) / n : a1, w0 = along ? b0 : b0 + (b1 - b0) * i / n, w1 = along ? b1 : b0 + (b1 - b0) * (i + 1) / n, X = [], Z = []; for (const [a, b] of [[u0, w0], [u1, w0], [u0, w1], [u1, w1]]) { X.push(cx + a * c + b * s); Z.push(cz - a * s + b * c); }
        const b = { x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), y1, park: true, ...o }; if (b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1) out.push(b); } };
    for (const s of this.sq.values()) { if (Math.abs(s.x - (x0 + x1) / 2) > HALF + (x1 - x0) / 2 + 20 || Math.abs(s.z - (z0 + z1) / 2) > HALF + (z1 - z0) / 2 + 20) continue;
      for (const h of s.homes) { const L = (h.d.solids || []).filter(b => (b.y1 ?? 2) - 0 > 0.3); if (L.length) for (const b of L) turned(h.x, h.z, h.ry, b.x0, b.x1, b.z0, b.z1, Math.max(b.y1 ?? 2.5, b.floor || b.steps ? 0.7 : 2.5)); else turned(h.x, h.z, h.ry, -h.d.size[0] / 2, h.d.size[0] / 2, -h.d.size[1] / 2, h.d.size[1] / 2, 3); }
      for (const w of s.walls) turned(w.x, w.z, w.ry, -w.w / 2, w.w / 2, -w.d / 2, w.d / 2, w.h);
      for (const t of s.things) if (/^pc-car/.test(t.id)) turned(t.x, t.z, Math.atan2(t.s, t.c), -0.92, 0.92, -2.1, 2.1, 1.5);
      for (const p of s.posts) turned(p.x, p.z, 0, -p.r, p.r, -p.r, p.r, 1.2, { hard: true }); }
    return out; }
  // (its pictures: the finest ones, once everything's up)
  // (a phone waits for the full-size ones till you're out of doors: through the windows they'd look no different, and it's the first minute in that it has least room to spare)
  async sharpen(renderer, o) { if (PHONE && o && o.indoors) { const out = new Promise(r => { this.waiting = (x, z) => { if (!o.indoors(x, z)) { this.waiting = null; r(); } }; }), a = o.after; o = { ...o, after: Promise.all([a, out]) }; } await PM.sharpen(renderer, o); if (this.dead) return; const p = o && o.pace; if (p) await p(); startBuilds(); await this.buildings().catch(e => console.warn('park buildings', e)); }
  // places to be put down at (the dev panel)
  get places() { return PLACES; }
  homesNear(x, z, r) { const L = []; for (const s of this.sq.values()) for (const h of s.homes) if (Math.hypot(h.x - x, h.z - z) < r) L.push(h); return L; }
  dispose() { this.dead = true; if (this.club) this.club.dispose(); this.pool.dispose(); this.forest.dispose(); for (const g of this.gates) g.dispose(); for (const s of this.sq.values()) s.dispose(); this.sq.clear(); for (const r of this.rows.values()) r.dispose(); for (const m of this.many.values()) m.dispose(); if (this.dyed) for (const m of Object.values(this.dyed)) m.dispose(); if (this.farM) this.farM.geometry.dispose(); for (const g of this.own) g.dispose(); for (const o of [...this.wet, this.nameM, this.postM, this.plates]) if (o) o.geometry.dispose(); for (const o of this.wet) o.material.dispose(); if (this.postM) { this.letMat.dispose(); this.let.t.dispose(); this.postMat.dispose(); this.postM.dispose(); } this.root.removeFromParent(); }
}
const by = (x, z, far) => BUILDS.some(b => Math.hypot(b.x - x, b.z - z) - b.r < far);      // (is one of them that near?)
let CUR = null; onLeave(() => { if (!CUR) return; CUR.dispose(); CUR = null; PM.forget(); forgetBuilds(); for (const q of DOORS) { q.m = null; q.open = 0; } });
export async function openPark(scene, { x = 0, z = 0, far = 40 } = {}) { startPark(); const P = CUR = new Park(scene); await P.theGates(); await Promise.all([PM.load(), shade.load(MAP.shade), loadHomes().catch(e => console.warn('park homes', e)), P.near(x, z, far), P.distance().catch(e => { P.farNext = 5; console.warn('park, the far view', e); })]); pack('rest').catch(() => {}); P.look(x, z, 0, 1, true); P.dirty = true; return P; }
