// THE REMADE THINGS THAT ARE PART OF A ROOM (js/things.js): the sofas, the tree, the fire, the reindeer, the mower... Stood where the old shapes
// were, all of one material merged in 6 m patches, so a patch costs one draw however much is in it.
//
//   stand(k, id, x, y, z, ry, how)       one put there (the middle of its bottom at x, y, z; its front turned from +Z by ry): false if it hasn't come.
//                                        how: { k: bigger, or [across, up, deep]; turn: [x, y, z]; out: true (it's outdoors: it throws a shadow);
//                                               sway: true (a plant: it moves in the wind, more the higher up) or { by: how far its top goes (0.045 m), leaves: how much
//                                               they shiver (0.007 m), from: what's below this height (m above its bottom) keeps still: a pot, a trunk }; fit, stretch, r: hang.js;
//                                               paint: a parked car's colour (parked.py: only its bodywork takes it);
//                                               alone: true (never made one with its neighbours: a parked car, seein.js);
//                                               moves: something you're keeping about it: afterwards .mesh, .from and .n say which corners of which mesh it is }
//   instead(k, id, at, old)              old() runs as it always did; if the model's here, what old() DREW is thrown away and at ([x, y, z, ry, how], or a
//                                        list of them) is stood in its place. What it's solid by, its seats, where food appears, its lights and glow all stay.
//                                        No model: the old shapes. id may be a list (one for each at): all of them, or none
//   standAll(room, scene)                once the level's built (main.js): draws them
import { stepsOf } from './carshape.js';
import * as THREE from 'three';
import * as things from '../things.js';
import * as firs from '../firs.js'; import * as spruce from '../streetfir.js';
import * as greens from '../greens.js';
import { step, slowly } from '../pace.js';
import { windDepth, windWeights } from '../wind.js';
import { quality } from '../quality.js';
import { joined } from '../geo.js';

const __w = globalThis.__w || (globalThis.__w = { d: 0, L: {}, in: {}, stack: [], add(n, t) { const v = performance.now() - t, q = this.L[n] || (this.L[n] = [0, 0, 0, 0]); q[0] += v; q[1]++; if (this.d) { q[2] += v; q[3]++; } } });
export const has = (id) => [].concat(id).every(i => things.has(i));
export function stand(k, id, x, y, z, ry = 0, how = null) { if (!things.has(id)) return false; (k.stood || (k.stood = [])).push({ id, x, y, z, ry, ...how }); return true; }
// a hollow in something solid (a bath): what's thrown in lands on the bottom, not on thin air at the rim. The boxes food lands on that cover it are
// cut into the rim round it and a base; people still walk round the whole of it. (x0..z1: the hollow; base: how high its bottom is)
export function hollowed(k, x0, x1, z0, z1, base) {
  const C = k.colliders, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, box = (a, b, c, d, e, f) => { if (b - a > 0.004 && d - c > 0.004 && f - e > 0.004) C.push({ min: new THREE.Vector3(a, c, e), max: new THREE.Vector3(b, d, f) }); };
  for (let i = C.length - 1; i >= 0; i--) { const { min: m, max: M } = C[i]; if (!(cx > m.x && cx < M.x && cz > m.z && cz < M.z && M.y > base && M.y < 0.8)) continue; C.splice(i, 1);
    box(m.x, x0, m.y, M.y, m.z, M.z); box(x1, M.x, m.y, M.y, m.z, M.z); box(x0, x1, m.y, M.y, m.z, z0); box(x0, x1, m.y, M.y, z1, M.z); box(x0, x1, m.y, base, z0, z1); }
}
// what's stood in a wardrobe (from the from'th thing stood on, by its name), drawn only while one of its doors is open at all: hanging clothes, edge on, are
// thinner than a dot of the picture from across the room, and specks of them showed through the shut doors. (And nothing's drawn that can't be seen)
export function behindDoors(k, from, ids, doors) { for (const s of (k.stood || []).slice(from)) if (ids.test(s.id)) s.doors = doors; return doors; }
// a dish of one food: n round the edge (r out), a few in the middle and on top. false if it hasn't come
export function heap(k, id, x, y, z, r, n, top = 3) {
  if (!things.has(id)) return false; const S = k.sc || 1, h = things.size(id)[1], put = (d, a, up, tilt) => stand(k, id, x + Math.cos(a) * d / S, y + up, z + Math.sin(a) * d / S, a * 2.3 + 0.7, { turn: [tilt, 0, tilt * 0.6] });
  for (let i = 0; i < n; i++) put(r * (0.94 + (i % 3) * 0.05), i / n * Math.PI * 2 + (i % 2) * 0.1, 0, 0); put(0.004, 1, 0, 0);
  for (let i = 0; i < top; i++) put(r * 0.46, i / top * Math.PI * 2 + 0.6, h * 0.72, (i % 2 ? 1 : -1) * 0.16); return true;
}
export function instead(k, id, at, old) {
  if (!has(id)) return old();
  const p0 = k.parts.length, r0 = (k.boxRec || []).length, c0 = k.scene.children.length, W = k.bag, w0 = W ? new Map([...W.lists].map(([key, l]) => [key, l.length])) : null, g0 = k.panes ? k.panes.length : 0, ids = [].concat(id), s0 = k.stood ? k.stood.length : 0;
  const done = (got) => { for (const g of k.parts.splice(p0)) g.dispose(); if (k.stood) for (let i = k.stood.length - 1; i >= s0; i--) if (k.stood[i].hung) k.stood.splice(i, 1);      // (and the tinsel old() hung on it)
    if (k.boxRec) k.boxRec.length = r0; if (k.panes) k.panes.length = g0;
    for (const o of k.scene.children.slice(c0)) { if (o.isLight || o.userData.stays) continue; k.scene.remove(o); }
    if (W) for (const [key, l] of W.lists) for (const g of l.splice(w0.get(key) || 0)) g.dispose && g.dispose();
    if (at) { const L = Array.isArray(at[0]) ? at : [at]; L.forEach((a, i) => stand(k, ids[Math.min(i, ids.length - 1)], ...a)); } return got; };
  const top = !__w.d, T0 = performance.now(); __w.d++; const r = old(); if (r && r.then) { __w.d--; __w.L['later ' + ids[0]] = [performance.now() - T0, 1, 0, 0]; return r.then(done); } const out = done(r); __w.d--; if (top) { __w.add('OLD', T0); const v = performance.now() - T0; if (v > 1) __w.in[ids[0]] = (__w.in[ids[0]] || 0) + v; } return out;
}
// a wrapped present w x h x d: whichever of the six is nearest its shape, stretched to it (never more than a little)
const PRES = [1, 2, 3, 4, 5, 6].map(i => 'present-' + i);
export function standPresent(k, i, x, y, z, w, h, d, ry = 0) {
  const L = PRES.filter(p => things.has(p)); if (L.length < 3) return false; let best = null, bd = 1e9;
  L.forEach((p, j) => { const s = things.size(p), flip = (s[0] >= s[2]) !== (w >= d), a = flip ? s[2] : s[0], b = flip ? s[0] : s[2], q = [Math.log(w / a), Math.log(h / s[1]), Math.log(d / b)], m = (q[0] + q[1] + q[2]) / 3, off = q.reduce((n, v) => n + Math.abs(v - m), 0) + ((i + j) % L.length) * 0.06; if (off < bd) { bd = off; best = { p, flip, k: q.map(v => Math.exp(THREE.MathUtils.clamp(v, m - 0.22, m + 0.22))) }; } });
  return stand(k, best.p, x, y, z, ry + (best.flip ? Math.PI / 2 : 0), { k: best.flip ? [best.k[2], best.k[1], best.k[0]] : best.k });
}
// THE FAMILY'S CARS (xmas/drive.js puts them there, and you can drive them): park(k, id, x, z, ry, old): old() if the model hasn't come. What one's solid by:
// (people, dogs and the walking map go by the blockers: simply its length and width. What's thrown at it, and anybody flung at it, by .cols: its real
// shape in steps, bonnet, windscreen and roof (carshape.js). S: a level built bigger afterwards: it's set out that much smaller here)
export function carBlocks(C, x, z, ry, id, S = 1) {
  const s = Math.sin(ry), c = Math.cos(ry), as = Math.abs(s), ac = Math.abs(c), straight = Math.min(as, ac) < 0.05, n = straight ? 1 : 4, L = C.L / S / n, W = C.W / S, out = [];
  for (let i = 0; i < n; i++) { const q = (i + 0.5) * L - C.L / S / 2, hx = as * L / 2 + ac * W / 2, hz = ac * L / 2 + as * W / 2, bx = x + s * q, bz = z + c * q; out.push({ x0: bx - hx, x1: bx + hx, z0: bz - hz, z1: bz + hz, y1: 1.65, hard: true, car: true }); }
  const cols = out.cols = [], box = (x0, x1, z0, z1, h) => { const u = (x0 + x1) / 2 / S, v = (z0 + z1) / 2 / S, a = (x1 - x0) / 2 / S, b = (z1 - z0) / 2 / S, hx = as * b + ac * a, hz = ac * b + as * a, bx = x + u * c + v * s, bz = z - u * s + v * c; cols.push({ car: true, min: new THREE.Vector3(bx - hx, 0, bz - hz), max: new THREE.Vector3(bx + hx, h, bz + hz) }); };
  for (const [x0, x1, z0, z1, h] of stepsOf(id, C.W)) { const nx = straight ? 1 : Math.ceil((x1 - x0) / 0.45), nz = straight ? 1 : Math.ceil((z1 - z0) / 0.45); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) box(x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz, h); }
  return out;
}
export function park(k, id, C, x, z, ry, old) { if (!things.has(id)) return old ? old() : false; const blocks = carBlocks(C, x, z, ry, id, k.sc || 1); k.blockers.push(...blocks); k.colliders.push(...blocks.cols); (k.cars || (k.cars = [])).push({ id, x, z, ry, blocks }); return true; }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _t = new THREE.Matrix4();
export function matrixOf(s, SC = 1, m = _m) { const k = s.k === undefined ? 1 : s.k; _q.setFromEuler(_e.set(0, s.ry, 0)); m.compose(_p.set(s.x * SC, s.y, s.z * SC), _q, Array.isArray(k) ? _s.set(...k) : _s.set(k, k, k)); if (s.turn) m.multiply(_t.makeRotationFromEuler(_e.set(...s.turn))); return m; }
// a frame made round an opening w x h, made to fit one W x H: its edge stays as thick as it is, only what's between is stretched (hang.js: the sign boards)
function fitTo(g, [w, h, W, H]) { const p = g.attributes.position, f = (v, a, A) => Math.abs(v) <= a / 2 ? v * A / a : v + Math.sign(v) * (A - a) / 2; for (let i = 0; i < p.count; i++) p.setXY(i, f(p.getX(i), w, W), f(p.getY(i), h, H)); }
// (plants: each corner's share of the wind goes by its height in its own plant. As with the ones the level draws itself (kit.js), phones and headsets draw all
// of a house's in one go; a fast computer by the patch, so what's out of sight isn't drawn. Their shadows sway with them)
const FEW = 5000, PER_PATCH = ['ultra', 'high'].includes(quality.buildTier); let DEPTH = null;
const blow = (g, s) => { const w = s.sway === true ? {} : s.sway, k = Array.isArray(s.k) ? s.k[1] : s.k || 1, h = things.size(s.id)[1] * k, from = w.from || 0; return windWeights(g, { sway: w.by ?? Math.min(0.08, 0.018 + h * 0.024), flutter: w.leaves ?? 0.007, base: s.y + from, h: Math.max(0.05, h - from) }); };
export async function standAll(room, scene) { performance.mark('xm:o-stand');      // (a thing at a time: all in one go it held up the headset's hallway for a tenth of a second)
  const SC = room.scale || 1, P = new Map(), out = [], shut = new Map(), green = [], hid = [], Z = Object.entries(room.zones || {}), roomOf = (x, z) => { const q = Z.find(([, r]) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1); return q && q[0]; };      // (indoors they're joined up a room at a time: a room behind a wall is left out whole (occlude.js))
  for (const s of room.stood || []) { await step(); const L = things.parts(s.id); if (!L) continue; matrixOf(s, SC); const inside = !s.out && roomOf(s.x * SC, s.z * SC), key = (inside || Math.floor(s.x * SC / 12) + ',' + Math.floor(s.z * SC / (s.out ? 12 : 7)) + (s.out ? ':out' : '')) + (s.alone ? ':' + room.stood.indexOf(s) : '') + (s.doors ? ':in' + (shut.has(s.doors) || shut.set(s.doors, shut.size), shut.get(s.doors)) : '');
    for (const [g, mat0] of L) { const windy = s.sway && !mat0.transparent, mat = windy ? things.swaying(mat0) : s.paint !== undefined && !mat0.transparent ? things.paintedIn(mat0) : mat0, q = g.clone(); q.boundingBox = q.boundingSphere = null; if (s.paint !== undefined && !mat0.transparent) { const c = new THREE.Color(s.paint), a = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); } if (s.fit) fitTo(q, s.fit); if (s.stretch) q.scale(s.stretch, s.r || 1, s.r || 1); q.applyMatrix4(_m); q.userData = {}; if (windy) blow(q, s); const kk = (windy && !PER_PATCH ? 'all' : key) + ':' + mat.uuid, e = P.get(kk) || P.set(kk, { mat, list: [], out: !!s.out, windy, doors: s.doors, lot: s.alone || s.doors || windy ? null : inside ? 'in' : s.out ? [s.x * SC, s.z * SC] : null }).get(kk); if (s.moves) (e.movers || (e.movers = [])).push([s, e.list.length]); if (!mat0.transparent && (firs.has(s.id) || spruce.has(s.id))) (e.firs || (e.firs = [])).push([s, e.list.length, _m.elements.slice(12, 15)]); if (!mat0.transparent && greens.takes(s.id)) (e.greens || (e.greens = [])).push([s, e.list.length, _m.clone(), g]); e.list.push(q); } }
  // (one more draw costs more than a few thousand triangles do: a room's few bits go in with the other rooms' few, one lot for the house, and all its glass; and up and down the road
  // the few in one patch go in with the next one's, 24 m at a time)
  const few = new Map(); for (const [kk, e] of [...P]) { if (!e.lot || (!(e.lot === 'in' && e.mat.transparent) && e.list.reduce((n, g) => n + g.index.count / 3, 0) > FEW)) continue; const id = (e.lot === 'in' ? 'in' : Math.floor(e.lot[0] / 24) + ',' + Math.floor(e.lot[1] / 24)) + e.mat.uuid, h = few.get(id); if (!h) { few.set(id, e); continue; }
    const n = h.list.length; h.list.push(...e.list); for (const k of ['movers', 'firs', 'greens']) if (e[k]) (h[k] || (h[k] = [])).push(...e[k].map(([q, i, ...more]) => [q, i + n, ...more])); P.delete(kk); }
  const wait = new Map();      // (which of a shape's triangles are left out is written into its list once, when everything there's to leave out is known. It was all written out again for each)
  for (const { mat, list, out: o, windy, doors, movers, firs: trees, greens: grown } of P.values()) { await step(); const spot = (i) => list.slice(0, i).reduce((n, q) => n + q.index.count, 0), had = (grown || []).map(([s, i, at, g]) => ({ s, m: at, g, from: spot(i), n: list[i].index.count })), put = (trees || []).map(([s, i, at]) => [s, at, spot(i), list[i].index.count]), g = list.length > 1 ? await slowly(joined(list)) : list[0]; if (list.length > 1) for (const q of list) q.dispose(); if (!g) { console.warn('stand: could not merge'); continue; }
    g.computeBoundingBox(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = windy ? 'windy stood' : 'stood'; m.userData.stood = true; if (windy) { m.userData.windy = 'plant'; m.customDepthMaterial = DEPTH || (DEPTH = windDepth('attr', {})); } if (mat.transparent) m.renderOrder = 3; m.receiveShadow = !mat.transparent; m.castShadow = o && !mat.transparent; m.updateMatrixWorld(true); let top = m; if (doors) { m.userData.live = true; Object.defineProperty(m, 'visible', { get: () => doors.some(d => Math.abs(d.angle - d.closed) > 0.004), set: () => {} }); top = new THREE.Group(); top.name = 'in a wardrobe'; top.userData.live = true; top.add(m); } scene.add(top); out.push(m);
    if (movers) for (const [s, i] of movers) { if (mat.transparent && s.moves.mesh) continue; let from = 0; for (let j = 0; j < i; j++) from += list[j].attributes.position.count; s.moves.mesh = m; s.moves.from = from; s.moves.n = list[i].attributes.position.count; }      // (which of the patch's corners are its own: the stone animals over the road, extras/statues.js)
    for (const [s, at, from, n] of put) { await step(); aside(room, scene, s, at, m, from, n, wait); }
    for (const p of had) { await step(); green.push(p); const a = p.g.attributes.position, I = p.g.index.array, keep = greens.keeps(p.s.id), at = (t, k) => (a.getComponent(I[t * 3], k) + a.getComponent(I[t * 3 + 1], k) + a.getComponent(I[t * 3 + 2], k)) / 3; hid.push(gone(room, m, p.from, p.n, (t) => keep(at(t, 0), at(t, 1), at(t, 2), t, p.g), wait)); } }
  await greens.plant(room, scene, green, (m, from, n, keep) => { hid.push(gone(room, m, from, n, keep, wait)); }, () => { for (const f of hid.splice(0)) f(); });
  for (const lay of wait.values()) { await step(); lay(); }
  return out;
}
// WHAT'S DRAWN ANOTHER WAY (a Christmas tree with real needles, js/firs.js; the hedges and plants, js/greens.js) in place of the plainer one: that's still among what it was joined up with, so the house is the
// shape it always was, but its triangles aren't drawn (only those from..from + n that keep(t) says stay, if any do). What works out where things are (room.unseen: xmas/details.js) still has them all to go by.
// What comes back puts them as they were, for if the new one's pictures never come
const GONE = new WeakMap();
// (wait: a Map to put the writing out of its list in, for whoever's got more to leave out of the same shape)
function gone(room, m, from = 0, n = 0, keep = null, wait = null) { const g = m.geometry, I = g.index; if (!n && !keep) { m.layers.mask = 0; return () => { m.layers.mask = 1; }; }      // (all of it: simply never drawn)
  let G = GONE.get(g); if (!G) { const c = g.attributes.position.count; GONE.set(g, G = { was: I ? I.array.slice() : new (c > 65535 ? Uint32Array : Uint16Array)(c).map((v, i) => i), L: [], bare: !I }); if (!I) g.setIndex(new THREE.BufferAttribute(G.was.slice(), 1)); g.userData.asBuilt = I ? G.was : 0; g.userData.short = true; }      // (last, and stopped short of: farcopy.js)
  n = n || G.was.length; const out = new Uint8Array(n / 3), mine = { from, n, out }, off = []; for (let t = 0; t < n / 3; t++) if (!keep || !keep(t)) { out[t] = 1; for (let j = 0; j < 3; j++) off.push(G.was[from + t * 3 + j]); } if (!off.length) return () => {};
  const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new G.was.constructor(off), 1)); const one = new THREE.Mesh(q, m.material); one.name = m.name; one.updateMatrixWorld(true); (room.unseen || (room.unseen = [])).push(one);
  const lay = () => { const A = g.index.array, W = G.was, out = new Uint8Array(W.length / 3); for (const s of G.L) for (let t = 0; t < s.out.length; t++) if (s.out[t]) out[s.from / 3 + t] = 1; let k = 0; for (let t = 0; t < out.length; t++) if (!out[t]) { A[k++] = W[t * 3]; A[k++] = W[t * 3 + 1]; A[k++] = W[t * 3 + 2]; } A.fill(W[0], k); g.index.needsUpdate = true; g.setDrawRange(0, G.L.length ? k : Infinity); m.layers.mask = k ? 1 : 0; };
  G.L.push(mine); if (wait) wait.set(G, () => { if (GONE.get(g) === G) lay(); }); else lay(); return () => { G.L.splice(G.L.indexOf(mine), 1); if (!G.L.length) { delete g.userData.asBuilt; GONE.delete(g); } if (room.unseen) room.unseen = room.unseen.filter(u => u !== one); if (G.bare && !G.L.length) { g.setIndex(null); g.setDrawRange(0, Infinity); m.layers.mask = 1; } else lay(); }; }
function aside(room, scene, s, [x, y, z], m, from, n, wait) { const back = gone(room, m, from, n, null, wait), big = spruce.has(s.id);
  if (!big) { let im = room.fairyLights && room.fairyLights.mesh, by = null; if (!im) scene.traverse(o => { if (o.isInstancedMesh && o.instanceColor && !o.userData.lampBalls && o.material.isMeshBasicMaterial && o.geometry.type === 'OctahedronGeometry') { im = o; by = [x, z]; } }); firs.bulbs(im, by); }      // (Sandy Bay's are all in one lot, wherever they are)
  (big ? spruce : firs).stand(s.id, x, y, z, scene, { sway: s.sway, ry: s.ry, fine() {}, back }); }
// (where a moving bit goes on the thing it belongs to: across, up and forward of the middle of its bottom)
export const TOASTER_LEVER = [0.139, 0.145, 0], TOASTER_DOWN = 0.072, LAMP_SHADE = 0.262;      // (the lever, up; how high it is down; how high a table lamp's shade sits on its base)
