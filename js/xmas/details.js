// LITTLE DETAILS: the hundred-and-twenty-five little things that make it Christmas Day at Nan's (steam off the tea, the
// tree's lights and their switch, crumbs and Karen's dustpan, Teddy's tail, the dripping tap Paul "fixed", the clocks
// chiming, the cat on the fence, the birds, the wind chimes, the post, paper hats, someone asleep on the sofa...).
// The list, and where each one goes, is in details_25.js (the first twenty-five) and details_more*.js (the hundred more).
//
// HOW: main.js calls initDetails(game) once (after the family are in) and details.update(dt) every frame. Everything is
// added on top of the level at runtime (no level file is changed): the house is drawn into a surface map seen from above
// (details_core.js), so each thing is put down on a real surface (flat, clear above, not on anything else, not where food
// appears or someone sits) or on a real wall; anything that can't be placed is quietly left out (XM.details.skipped says
// which and why). Things that never move are merged into a few meshes (by material, in 8 m patches); printed things share
// one atlas texture; the moving ones are their own small meshes and only update while you're near enough to see them.
import * as THREE from 'three';
import { getData, keepData, ver } from '../piccache.js';
import { step } from '../pace.js';
import { inStrips } from '../sharper.js';
import { SurfaceMap, levelMeshes, Atlas, Statics, Taps, Builder, rng } from './details_core.js';
import { Puffs } from './details_fx.js';
import { snd, loop, westminster, westminsterQ, carriageChime, churchBells, tvBabble } from './details_sound.js';
import { build25 } from './details_25.js';
import { build25b } from './details_25b.js';
import { buildMore1 } from './details_more1.js';
import { buildMore2 } from './details_more2.js';
import { buildMore3 } from './details_more3.js';
import { still } from './moving_bits.js';
import { buildAir } from './details_air.js';
// (released in batches: the first twenty-five, then the hundred more in three parts)
// THE OWNER ASKED FOR THESE OFF (both houses): paper hats on people's heads (R21), the garden gnome (M90), litter outside (the leaves
// skittering about, M91; the paper aeroplane in the hedge, M97), puddles (M84), the washing line (M83), the bird feeder and its blue tits
// (M73), the bird bath (M88), floor clutter (the RC car box M10, Karen's tubs M19 and caddy M20, Nan's trolley bag M31, Charli's
// suitcase M39, Paul's toolbox M40, the airer M69, the biscuit-tin sewing kit M70), the doorbell visitors (M62), the car going by
// and the traffic hum (M77, M78)
const OWNER_OFF = new Set(['R21', 'M90', 'M91', 'M97', 'M84', 'M83', 'M73', 'M88', 'M10', 'M19', 'M20', 'M31', 'M39', 'M40', 'M69', 'M70', 'M62', 'M77', 'M78']);
// ...and some have a place of their own, kept clear for them: [x, height (null: the floor), z, turn, width, depth]
const HOMES = {
  sandybay: { M46: [3.1, 1.58, -4.6, 0, 0.34, 0.24], M13: [3.6, 1.58, -3.72, Math.PI / 2, 0.44, 0.32], M53: [7.0, 0.6605, -4.28, 0.3, 0.46, 0.46], M66: [-6.98, 1.135, 1.3, 0, 0.54, 0.4], M67: [-6.4, 1.135, 1.3, 0, 0.4, 0.3],
    M43: [2.1, 1.73, 2.63, Math.PI, 0.44, 0.16], M6: [2.57, 1.73, 2.65, Math.PI, 0.44, 0.2], M22: [3.02, 1.73, 2.64, Math.PI, 0.36, 0.2], M15: [5.3, null, -4.62, 0, 0.46, 0.4], M37: [3.54, 1.58, -2.09, 0, 0.36, 0.3], M32: [5.62, 1.3, 2.65, Math.PI, 0.3, 0.2], M3: [8.06, 1.3, 2.65, Math.PI, 0.3, 0.2],
    M1: [-0.42, 1.58, -3.9, Math.PI / 2, 0.32, 0.24], M38: [-4.6, 1.504, 2.42, Math.PI, 0.24, 0.2], M16: [1.37, 1.58, -4.72, 0, 0.34, 0.2],
    M25: [6.815, 1.1, -0.935, 0.15, 0.2, 0.16] /* (Jimmy's controller: always in the living room, by the remotes) */ },
  tewkes: { M46: [-1.84, 0.92, -8.965, -Math.PI / 2, 0.34, 0.24], M53: [-6.88, 0.74, -16.62, 0, 0.44, 0.44], M66: [-6.23, 0.74, -16.57, 0, 0.52, 0.38], M67: [-7.45, 0.74, -16.55, 0, 0.38, 0.28], M13: [-1.88, 0.92, -7.86, Math.PI / 2, 0.44, 0.32], M63: [-3.77, 0.92, -9.22, 0, 0.22, 0.22], M15: [-4.85, null, -17.05, 0, 0.46, 0.4], M22: [-7.92, 0.92, -7.4, Math.PI, 0.36, 0.26], M16: [-7.9, 0.92, -7.72, Math.PI, 0.34, 0.2], M1: [-5.79, 0.74, -16.55, 0, 0.32, 0.24], M37: [-7.42, 0.92, -7.59, Math.PI, 0.36, 0.28],
    M25: [-0.62, 0.898, -4.94, 4.71, 0.22, 0.18] /* (on the corner of the sofa) */ },
};
// the big things pick their places first (a game board, the toaster, a lamp), before the small ones that fit in anywhere
// (and the ones that take longest to make: in the headset's hallway each of these has a picture to itself, when you're stood still)
const LONG = new Set(['R5', 'R25', 'R19', 'R6', 'R24', 'R9', 'R12', 'M42', 'M23', 'M38', 'M43', 'M8', 'M65', 'M30', 'M32', 'M51', 'M53', 'M6', 'M52', 'M81', 'M82', 'M12', 'M44']);
const BIG = ['M66', 'M53', 'M46', 'M13', 'M42', 'M67', 'M22', 'M43', 'M63', 'M36', 'M14', 'M16', 'M58', 'M38'];
const MODULES = [['25', build25], ['25b', build25b], ['more1', buildMore1], ['more2', buildMore2], ['more3', buildMore3], ['air', buildAir]];
export const LATER = { more1: buildMore1, more2: buildMore2, more3: buildMore3 };

// THE HOUSE AS IT WAS BUILT: [each of the level's own shapes, where it stood, its points, its colour], written down as soon as it's finished (main.js), before there's anybody in it and before anything's moved. The map of
// the house is made from this, and the key it's kept by. They used to go by how things stood whenever the details were got round to: the garden swing at Tewkes Road was never in the same place
// twice, its gates might be open, and Nan's marker went down as part of the house. So a map that was kept was hardly ever found again, and three seconds of work was done afresh in your first moments there
export async function asBuilt(scene) { const L = []; scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.geometry.attributes.position) L.push(o.geometry); }); for (const g of L) if (!g.boundingSphere) { g.computeBoundingSphere(); await step(); }      // (how big each is: wanted for drawing it too, and it's a while for all of them at once)
  return levelMeshes(scene, new Set()).map(m => { m.updateWorldMatrix(true, false); const { color, transparent, alphaTest, opacity } = m.material; return [m, m.matrixWorld.clone(), m.geometry, { color: color && color.clone(), transparent, alphaTest, opacity }]; }); }
// (a shape stood back where it was, and as it was, whatever's become of the real one since)
const stoodAt = ([, at, g, look]) => { const o = new THREE.Mesh(g, look); o.matrixAutoUpdate = false; o.matrix.copy(at); o.matrixWorld.copy(at); return o; };
// A FINGERPRINT OF THE HOUSE, a bit at a time: every point of every shape in it, where each is, its colour and whether you can see through it, and the ground and what's indoors, metre by metre.
// Anything that's really changed changes it, and nothing else does: not who you are, nor what's been opened, nor what order things came in. (Points to the half millimetre: one browser's sums aren't quite another's)
const H = new Int32Array(2), START = () => { H[0] = 0x811c9dc5; H[1] = 7; }, SAID = () => (H[0] >>> 0).toString(36) + (H[1] >>> 0).toString(36);
const points = (A, i, e) => { let a = H[0], b = H[1]; for (; i < e; i++) { const v = (A[i] * 2000 + 500000.137) | 0; a = Math.imul(a ^ v, 0x01000193); b = Math.imul(b + v, 0x9E3779B1) ^ (b >>> 13); } H[0] = a; H[1] = b; };
const whole = (A, i, e) => { let a = H[0], b = H[1]; for (; i < e; i++) { const v = A[i]; a = Math.imul(a ^ v, 0x01000193); b = Math.imul(b + v, 0x9E3779B1) ^ (b >>> 13); } H[0] = a; H[1] = b; };
function* printHouse(meshes, room, R) {
  const L = [];
  for (const m of meshes) { const g = m.geometry, mt = m.material; START(); points(m.matrixWorld.elements, 0, 16); whole([mt.color ? mt.color.getHex() : -1, mt.transparent || mt.alphaTest > 0 || (mt.opacity ?? 1) < 0.99 ? 1 : 0], 0, 2);
    for (const a of [g.attributes.position, g.attributes.color, g.userData.asBuilt === 0 ? null : g.index]) { whole([a ? a.count : -1], 0, 1); if (!a) continue; const A = a === g.index && g.userData.asBuilt ? g.userData.asBuilt : a.isInterleavedBufferAttribute ? a.data.array : a.array, go = A instanceof Float32Array ? points : whole, n = A.length; for (let i = 0; i < n; i += 16384) { go(A, i, Math.min(n, i + 16384)); yield 1; } }
    L.push(SAID()); }
  const F = [], W = Math.ceil(R.x1 - R.x0); for (const k in R) F.push(R[k]); for (let z = R.z0 + 0.5; z < R.z1; z++) { for (let i = 0; i < W; i++) { const x = R.x0 + 0.5 + i; F.push(room.floorAt ? room.floorAt(x, z) || 0 : 0, room.indoors && room.indoors(x, z) ? 1 : 0); } yield 1; } START(); points(F, 0, F.length); L.push(SAID());
  START(); const all = L.sort().join(); whole(Array.from(all, c => c.charCodeAt(0)), 0, all.length); return meshes.length + '.' + SAID(); }

export function initDetails(game) {
  if (/[?&]nodetails/.test(location.search)) return null;      // (for comparing: the game without them)
  const { scene, room, player } = game;
  const t0 = performance.now();
  const D = {
    THREE, game, room, scene, player, place: room.placeId || 'sandybay', S: room.scale || 1, t: 0,
    snd, loop, westminster, westminsterQ, carriageChime, churchBells, tvBabble, rng,
    homes: { ...HOMES[room.placeId || 'sandybay'] }, skipped: [], placed: [], list: [], ups: [], culls: [], cam: new THREE.Vector3(), camDir: new THREE.Vector3(),
    note(id, name, ok, why) { (ok ? this.placed : this.skipped).push(ok ? id + ' ' + name : id + ' ' + name + ': ' + why); },
    // a function to run every frame while the camera's within r of pos (or always, with no pos)
    tick(fn, pos = null, r = 12) { const u = { fn, pos, r, on: !pos, id: this.cur }; this.ups.push(u); return u; },
    near(p, r) { return this.cam.distanceToSquared(p) < r * r; },
    hour() { const d = new Date(); return d.getHours() + d.getMinutes() / 60; },
    builder: () => new Builder(),
  };
  // the surface map: Nan's plot (where you can go) and a bit round it
  const ra = room.roamArea && room.roamArea.length ? room.roamArea : [room.bounds];
  const R = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
  for (const r of ra) { R.x0 = Math.min(R.x0, r.x0, r.x1); R.x1 = Math.max(R.x1, r.x0, r.x1); R.z0 = Math.min(R.z0, r.z0, r.z1); R.z1 = Math.max(R.z1, r.z0, r.z1); }
  R.x0 -= 3; R.x1 += 3; R.z0 -= 3; R.z1 += 3;
  const skip = new Set([player.rig, ...(game.cast || []).flatMap(c => [c.rag && c.rag.group, c.stick && c.stick.mesh]).filter(Boolean)]);
  if (game.teddy && game.teddy.root) skip.add(game.teddy.root);
  for (const it of (game.items && game.items.items) || []) if (it.obj) skip.add(it.obj);
  for (const l of room.loose || []) skip.add(l.mesh);
  // everything from here is done a little at a time, a few milliseconds a frame, once the game's running (so loading's no
  // slower): the surface map first, then each detail in turn (XM.details.finish() does the lot at once, for the tests)
  const jobs = D.jobs = [], finds = {}, WAIT = {}; let more = false;
  D.kept = (name, make) => { if (!(name in finds)) { finds[name] = make(); more = true; } return finds[name]; };
  jobs.push(function* () { const bx = new THREE.Box3();
    // (the map, and what's found by looking over the whole of it, are kept on the device for next time, by exactly how the level is,
    //  and by the files that work them out: they're nearly half the work, and come out the same every time)
    // (Fling has a garden of its own, so it's a house of its own: kept beside the other one, not in place of it)
    const meshes = []; for (const q of room.built) { const o = stoodAt(q), g = o.geometry, b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox); bx.copy(b).applyMatrix4(o.matrixWorld); if (bx.max.x > R.x0 && bx.min.x < R.x1 + 0.05 && bx.max.z > R.z0 && bx.min.z < R.z1 + 0.05) meshes.push(o); yield 1; } room.built = null;      // (what's nowhere near it can't be on it: the far corners of the park come in when they come)
    const which = 'fin|map ' + D.place + (room.flingLane ? ' fling' : ''), key = which + '|' + (yield* printHouse(meshes, room, R)) + '|' + ver('js/xmas/details_core.js', 'js/xmas/details_find.js', `js/levels/${D.place}.js`); yield 1;
    let got; getData(key).then(r => { got = r || null; }, () => { got = null; }); while (got === undefined && !D.now) yield WAIT;
    D.map = new SurfaceMap(room, R, 0.05, got && got.map && got.map.floor); yield 1;
    const back = D.mapKept = !!(got && got.map && D.map.putBack(got.map)); D.mapKey = key; if (back) Object.assign(finds, got.finds); else { yield* D.map.steps(room.unseen ? meshes.concat(room.unseen) : meshes); more = true; } room.unseen = null; for (const m of meshes) delete m.geometry.userData.asBuilt;      // (unseen: the plainer tree the real-needled one stands in place of, and asBuilt: what it was joined to with it still in (0: it had no list of corners then), so it's the same house as ever: levels/stand.js)
    D.keepMap = () => { if (more) keepData(key, which, { map: D.map.toKeep(), finds }); more = false; };
    const bb = new THREE.Box3();
    for (const l of room.loose || []) { bb.setFromObject(l.mesh); bb.expandByScalar(0.03); D.map.markBox(bb, true); yield 1; }      // (the pickups: nothing's put in, on or under them)
    for (const s of [...(room.foodMarks || []), ...(room.spawns || []), ...((room.fixedSpawns || []).map(f => f.pos))]) if (s) D.map.mark(s.x, s.z, 0.2, 0.2); yield 1;
    for (const it of (game.items && game.items.items) || []) if (it.pos) { const r = Math.max(0.08, (it.radius || 0.06) + 0.03); D.map.markBox(new THREE.Box3(new THREE.Vector3(it.pos.x - r, 0, it.pos.z - r), new THREE.Vector3(it.pos.x + r, 0, it.pos.z + r)), true); }      // (the food, likewise)
    if (room.stash) D.map.mark(room.stash.x, room.stash.z, 0.4, 0.4);
    for (const [, [x, , z, ry, w, d]] of Object.entries(D.homes)) D.map.mark(x, z, w, d, ry);      // (kept for what lives there)
    { const q = { sandybay: [8.974, -0.29], tewkes: [-1.12, -5.606] }[D.place]; if (q && game.modeId !== 'fling') D.map.mark(q[0], q[1], 0.34, 0.34, 0, 2); }      // (the party button's bit of wall: extras/party.js AT)
    // the level's keep-clear boxes (a fly screen, a doorway, inside the fridges): nothing on the floor there, nothing hung there
    for (const b of (room.anchors && room.anchors.noDetail) || []) { const q = b.min && b.max ? { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z } : b; if (!isFinite(q.x0) || !isFinite(q.x1)) continue;
      for (let z = Math.min(q.z0, q.z1); z <= Math.max(q.z0, q.z1) + 0.025; z += D.map.cell) for (let x = Math.min(q.x0, q.x1); x <= Math.max(q.x0, q.x1) + 0.025; x += D.map.cell) { const i = D.map.idx(x, z); if (i >= 0) D.map.used[i] = 2; } yield 1; }
    for (const s of game.seats ? game.seats.list : (room.seats || [])) { D.map.mark(s.x, s.z, 0.95, 0.95); yield 1; }      // (the seat and the arms either side)
    for (const d of room.doors || []) { if (!d.group) continue; yield 1; d.group.updateWorldMatrix(true, false); const h = new THREE.Vector3().setFromMatrixPosition(d.group.matrixWorld); if ((d.h || 1) > 1.6) { const r = (d.w || 0.8) * 2.1; D.map.mark(h.x, h.z, r, r); } else { const r = (d.w || 0.5) * 1.3; D.map.cells(h.x, h.z, r, r, 0, (i) => { if (D.map.isFloor(i)) D.map.used[i] = 1; }); } }      // (a room door's swing; a cupboard's only on the floor in front of it)
    yield 1; if (!back) yield* D.map.bedSteps(); yield 1;
    if (room.dogBed) D.map.mark(room.dogBed.x, room.dogBed.z, 0.9, 0.9);
    D.mapMs = performance.now() - t0;
    // the details: each module queues its own (one that fails doesn't stop the rest)
    const run = (id, name, fn) => { if (OWNER_OFF.has(id)) return; const J = () => { const t1 = performance.now(); D.lastPos = null; D.cur = id; const end = (r) => { if (D.lastPos) D.where[id] = D.lastPos; D.note(id, name, r === true || r === undefined, typeof r === 'string' ? r : 'could not be placed'); D.times[id] = Math.round(performance.now() - t1); }, bad = (e) => { console.warn('detail ' + id, e); D.note(id, name, false, e.message); D.times[id] = Math.round(performance.now() - t1); };
      try { const r = fn(); if (r && typeof r.next === 'function') return (function* () { try { end(yield* r); } catch (e) { bad(e); } })(); end(r); } catch (e) { bad(e); } }; J.big = 1 + BIG.indexOf(id) || 99; J.long = LONG.has(id); jobs.push(J); };
    D.times = {}; D.where = {};
    for (const [name, fn] of MODULES) { yield 1; try { fn(D, run); } catch (e) { console.warn('details ' + name, e); D.skipped.push(name + ': ' + e.message); } }
    jobs.sort((a, b) => (a.big || 99) - (b.big || 99));      // (sort keeps the rest in the order they were)
    // (the sheet everything printed is on goes to the chip first, a strip a picture: it's 16 MB. What's printed isn't seen till it's all there, as before, and what never moves goes in after it)
    if (game.modeId !== 'fling') jobs.push(() => still(D));      // (the clock, the switches' rockers, the windmill: last in, so they know which corners of the one big shape are theirs. moving_bits.js)
    jobs.push(function* () { yield* D.sheet(); yield* D.statics.steps(); yield 1; D.keepMap(); D.buildMs = performance.now() - t0; D.done = true; });
  });
  D.sheet = function* () { const A = D.atlas, R = game.renderer; A.finish(); if (D.now || !R) return; let go = null, sent = false; inStrips(R, A.tex, () => new Promise(r => { go = r; }), 1).then(() => { sent = true; }, () => { sent = true; });
    for (yield WAIT; !sent; yield WAIT) { if (D.now) A.tex.needsUpdate = true; if (go) { const r = go; go = null; r(); } if (D.now) return; } };
  D.atlas = new Atlas(2048); D.statics = new Statics(scene, D.atlas); D.taps = new Taps(room);
  D.puffs = new Puffs(scene, 520, false);
  D.wind = { x: 0.35, z: -0.15 };
  let cur = null, most = 0;
  D.workMs = 0;
  const work = (budget) => { const st = performance.now(), end = st + budget; try { return work2(end); } finally { D.workMs += performance.now() - st; } };
  const work2 = (end) => { let any = false;
    while (performance.now() < end) {
      most = Math.max(most, jobs.length); if (!cur) { if (D.calm && any && jobs[0] && jobs[0].long) return true; any = true; const j = jobs.shift(); if (!j) return false; const r = j(); cur = r && typeof r.next === 'function' ? r : null; continue; }
      const { done, value } = cur.next(); if (done) cur = null; else if (value === WAIT) return true; }      // (waiting for something to be read: nothing more to do in this slice)
    return true; };
  let chk = 0, gave = 3;      // (gave: how many thousandths of a second the last picture's bit of building had)
  const api = {
    D, get skipped() { return D.skipped; }, get placed() { return D.placed; }, get ready() { return !!D.done; }, get done() { return D.done ? 1 : most ? 1 - jobs.length / most : 0; },
    finish() { D.now = true; while (work(1e6)) {} },
    // built on the loading screen (main.js): a slice of work, then a frame for the loading screen, until it's all done.
    // progress(k) is told how far through it is (0..1, by the jobs left)
    async buildAsync(slice = 28, pause = () => new Promise(r => setTimeout(r, 0)), progress = null) {
      let most = 1; while (work(slice)) { most = Math.max(most, jobs.length); if (progress) try { progress(1 - jobs.length / most); } catch (e) {} await pause(); }
      if (progress) try { progress(1); } catch (e) {} },
    get big() { return !cur && !!jobs[0] && !!jobs[0].long; },      // (is what's next one of the long ones? D.calm: then it's left for a slice of its own)
    workMs: () => D.workMs, build: (ms) => !D.done && work(ms),      // (a slice of building and nothing else: before you're in the house: main.js)
    update(dt) {
      const xr = game.renderer && game.renderer.xr.isPresenting; if (!D.done && !(xr && D.t < 0.5) && !(game.extras && game.extras.away && game.extras.away.on)) { gave = D.t < 1.5 ? 2 : xr || !game.ownMs ? 3 : Math.max(3, Math.min(6, 13.4 - game.ownMs() + gave)); work(gave); }      // (a small bit of each picture, and the very first ones have enough to do. A phone's used to be six thousandths of a second whatever else there was: on top of a full picture that made it a late one, so now it's only that much when there's that much to spare. Off at the beach, the house isn't the house: extras/away.js. It's got on with when you're home)
      D.t += dt;
      const cam = room.camera || game.camera; if (cam) { cam.getWorldPosition(D.cam); cam.getWorldDirection(D.camDir); }
      if ((chk -= dt) <= 0) { chk = 0.25; const U = D.ups, C = D.culls; for (let i = 0; i < U.length; i++) { const u = U[i]; if (u.pos) u.on = D.cam.distanceToSquared(u.pos) < u.r * u.r; }
        const ci = room.indoors ? room.indoors(D.cam.x, D.cam.z) : true;
        for (let i = 0; i < C.length; i++) { const c = C[i], d2 = D.cam.distanceToSquared(c.o.position), v = d2 < (c.ind === ci ? c.r2 : 16); if (c.o.visible !== v) c.o.visible = v; } }      // (the other side of a wall: only close up, through a window)      // (small things far away aren't drawn: distance culling, not less detail)
      const prof = window.__detProf;
      for (let i = 0; i < D.ups.length; i++) { const u = D.ups[i]; if (!u.on) continue; const tq = prof ? performance.now() : 0; try { u.fn(dt); if (prof) { const k = u.id || '?'; prof[k] = (prof[k] || 0) + performance.now() - tq; } } catch (e) { console.warn('details tick', e); u.on = false; u.pos = u.pos || D.cam.clone().setY(-999); } }
      D.puffs.update(dt, D.wind);
    },
  };
  return api;
}
