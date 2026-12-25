// SUPER STRENGTH (hero.js H.smash): right through a wall, and whatever else he can get his hands on.
//
//   punch(pos, dir, power)     a fist at pos going dir (power 1 a good punch, 2 flat out). Through whatever wall's there: a ragged hole you can walk, fly and throw through -> the hole, 'thud' (it held: too near a doorway or a
//                              corner, or it isn't ready yet) or false (there's no wall there)
//   mend(all)                  every hole back as if it had never been, this instant (the game started again; the house put away)
//   lift(hand), drop(hand), throw(hand, v), stomp(power)
//
// WHAT A HOLE IS. The triangles it goes through are cut (smash_wall.js), the edge of it's put in and lumps and dust fly (smash_bits.js), and everything that knows where the walls are is told: what stops you and everybody
// (room.blockers, room.colliders), the physics, the map people find their way by (nav), what your hand can reach through (solid.js) and what's hidden behind a wall and so isn't drawn (occlude.js). All of those are worked out
// afresh from the house as it was built, less whatever holes there are, every time: so it can't end up in a muddle, and with none left it's just as it was.
// Getting there's a sliver a picture (the dust's thickest while it's going on). Then there's one more thing to draw, however many holes there are, and none at all when there aren't any.
import * as THREE from 'three';
import { Walls } from './smash_wall.js';
import { Bits, Dust, outline, SLOTS, COL } from './smash_bits.js';
import { Lift, ON } from './smash_lift.js';
import { open as shelf, shut } from './shelf.js'; import { early } from '../../early.js'; import { picture, step } from '../../pace.js';
import { sfx } from '../../audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _p = V(), _r = V(), _u = V(), rnd = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, PAD = 0.28;
const COUGH = ['*cough* *cough*', '*cough* Right up my nose, that!', '*cough* The dust!'];

export default class Smash {
  constructor(H) { this.H = H.g ? H : { g: H, o: {} }; const g = this.g = this.H.g; this.R = g.room; this.walls = null; this.holes = []; this.job = null; this.dead = false; this.worst = 0; this.runs = new Map(); this.coughs = []; this.last = 0; this.t = 0; this.ready = false; this.cars = new Lift(this); }
  get scene() { return this.g.scene; }
  floor(x, z) { return this.R.floorAt ? this.R.floorAt(x, z) || 0 : 0; }

  inside(x, z) { return !!(this.R.indoors && this.R.indoors(x, z)); }

  // (behind the spin into the suit: which triangles are near which wall, and its shapes and the one new shader on the chip)
  async load() {
    if (this.walls) return; const W = this.walls = new Walls(this.g), id = 'walls-' + this.R.placeId; await shelf(id); const J = W.build(); let t = performance.now(); while (!this.dead && !J.next().done) if (performance.now() - t > 0.6) { await step(); t = performance.now(); } shut(id); if (this.dead) return; await picture();
    const m = this.paint(); if (!m) { this.walls.runs = []; return; } this.bits = new Bits(this.scene, m); await picture(); this.dust = new Dust(this.scene); await picture(); if (this.dead) return; await early(this.bits.mesh, [], () => !this.dead); await early(this.dust.mesh, [], () => !this.dead); this.ready = !this.dead; }
  // (the house's own plain coloured material: whichever of its shapes has the most in it)
  paint() { let best = null, n = 0; for (const r of this.walls.runs) for (const o of r.tris.keys()) { const m = o.material, g = o.geometry, a = g.attributes; if (m.isMeshLambertMaterial && m.vertexColors && !m.transparent && !m.map && a.color && a.color.itemSize === 3 && !g.index && a.position.count > n) { n = a.position.count; best = m; } } return best; }
  on() { this.live = true; }
  off() { this.live = false; this.mend(); }

  // ---------------------------------------------------------------- through a wall
  punch(pos, dir, power = 1) {
    if (this.dead) return false; if (this.holding) { this.spin(1); return true; } if (!this.ready) return false; const d = _p.copy(dir).normalize(), W = this.walls, hit = W.at(pos, d, 0.35 + 0.35 * power); if (!hit) return false;
    if (this.solid.gaps.some(h => h.run === hit.run && h.has(hit.a, hit.y))) return false;      // (there's a hole there already)
    if (this.job) this.finish(); const r = hit.run, spot = W.spot(r, hit.a, true, this.holes.filter(h => h.run === r)); if (!spot || Math.abs(spot.a - hit.a) > 0.95) { this.thud(r, hit); return 'thud'; }
    if (this.holes.length >= SLOTS) { const old = this.holes.find(h => !this.stood(h)); if (!old) { this.thud(r, hit); return 'thud'; } this.heal(old); this.filled(old); }
    const h = outline({ ...spot, side: hit.side, power, t0: this.t, shapes: [] }), ins = (s) => { const q = h.t / 2 + 0.5; return this.R.indoors ? this.R.indoors(h.n ? h.a : h.c + s * q, h.n ? h.c + s * q : h.a) : true; };
    const i0 = ins(-1), i1 = ins(1); if (h.P.length < 24) { this.thud(r, hit); return 'thud'; } h.look = { faces: [null, null], out: i0 && !i1 ? 1 : i1 && !i0 ? -1 : 0 }; h.kind = h.t < 0.075 || (!i0 && !i1) ? 'shed' : this.R.placeId === 'tewkes' ? 'brick' : 'frame';
    this.holes.push(h);
    try { this.way(r); this.solid.gaps.push(h); } catch (e) { console.warn('smash', e); this.heal(h); return false; }
    this.job = { h, it: this.work(h) }; this.bang(h, power); this.H.say && this.H.say('wall', { pos: V(h.n ? h.a : h.c, h.cy, h.n ? h.c : h.a) }); return h; }
  get solid() { return this.g.solid || (this.nosolid || (this.nosolid = { gaps: [] })); }
  * work(h) { yield* this.colour(h, 0); yield* this.colour(h, 1); this.bits.rim(h, h.kind, h.look); yield; this.nearer(h.run); yield* this.walls.cut(h, this.xr ? 7e5 : 2e6); this.bits.burst(h, h.kind, h.look, h.side, h.power); this.bits.show(); yield 'picture'; this.hidden(); this.bits.shade(); }      // (the edge and the lumps are only there once the wall isn't)
  step(ms) { const J = this.job; if (!J) return; const t = performance.now(); try { for (;;) { const r = J.it.next(); if (r.done) { this.job = null; break; } if (r.value === 'picture' || performance.now() - t > ms) break; } } catch (e) { console.warn('smash', e); this.job = null; this.heal(J.h); } if (ms < 1e8) this.worst = Math.max(this.worst, performance.now() - t); }
  get xr() { return !!(this.g.renderer && this.g.renderer.xr.isPresenting); }
  finish() { while (this.job) this.step(1e9); }
  // (Paul's been round with the filler and his tape measure: a puff of plaster dust, and it's as good as new)
  filled(h) { const p = V(h.n ? h.a : h.c, h.cy, h.n ? h.c : h.a), c = COL.lin(0xe2ddd2); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, d = s * (h.t / 2 + 0.1), a = rnd(-0.5, 0.5); this.dust.puff(p.x + (h.n ? a : d), h.y0 + rnd(0.3, 1.8), p.z + (h.n ? d : a), h.n ? 0 : s * 0.4, 0.1, h.n ? s * 0.4 : 0, 0.5, 1.4, c, 0.6); } if (this.H.say) this.H.say('mend', { pos: p }); }
  // somebody stood in it, or in the way of it closing?
  stood(h) { const near = (x, z) => Math.abs((h.n ? z : x) - h.c) < h.t / 2 + 0.45 && Math.abs((h.n ? x : z) - h.a) < h.hw + 0.35, p = this.g.player.head; return near(p.x, p.z) || this.g.cast.some(c => c.rag && near(c.rag.root.x, c.rag.root.z)); }
  // the colour of the wall there on that side
  * colour(h, side) { const s = side ? 1 : -1; let best = null, far = -1e9, k = 0; const at = s * h.t / 2; for (const [o, T] of h.run.tris) { const C = o.geometry.attributes.color, P = o.geometry.attributes.position; if (!C || o.geometry.index || C.itemSize !== 3) continue; const e = o.matrixWorld.elements; for (const t of T) { if (++k % 150 === 0) yield; let a0 = 1e9, a1 = -1e9, y0 = 1e9, y1 = -1e9, d0 = 1e9, d1 = -1e9; for (let c = 0; c < 3; c++) { const i = t * 3 + c, a = P.getX(i), b = P.getY(i), d = P.getZ(i), x = e[0] * a + e[4] * b + e[8] * d + e[12], y = e[1] * a + e[5] * b + e[9] * d + e[13], z = e[2] * a + e[6] * b + e[10] * d + e[14], u = h.n ? x : z, v = (h.n ? z : x) - h.c; a0 = Math.min(a0, u); a1 = Math.max(a1, u); y0 = Math.min(y0, y); y1 = Math.max(y1, y); d0 = Math.min(d0, v); d1 = Math.max(d1, v); }
      if (d1 - d0 > 0.002 || Math.abs(d0 - at) > 0.03 || a0 > h.a || a1 < h.a || y0 > h.cy || y1 < h.cy) continue; if (d0 * s > far) { far = d0 * s; const i = t * 3; best = [C.getX(i), C.getY(i), C.getZ(i)]; } } } h.look.faces[side] = best; }

  // ---------------------------------------------------------------- where you can go. A run of wall's own boxes, less its holes
  way(r) {
    const R = this.R, g = this.g, ph = g.physics, B = R.blockers, C = R.colliders, holes = this.holes.filter(h => h.run === r); let S = this.runs.get(r); if (!S) this.runs.set(r, S = { b: [], c: [], nb: [], nc: [] }); const n = r.n, al = (b) => (n ? [b.x0, b.x1, b.z0 - r.c, b.z1 - r.c] : [b.z0, b.z1, b.x0 - r.c, b.x1 - r.c]), asBox = (c) => ({ x0: c.min.x, x1: c.max.x, z0: c.min.z, z1: c.max.z });
    const gone = (L, set) => { const D = new Set(set); let k = 0; for (let i = 0; i < L.length; i++) if (!D.has(L[i])) L[k++] = L[i]; L.length = k; }, drop = (b) => ph.removeBox(b.x0, b.x1, b.z0, b.z1);
    // what's left of it now comes out...
    gone(B, S.nb); gone(C, S.nc); for (const b of S.nb) if (!b.__same) drop(b); for (const c of S.nc) if (!c.__same) drop(asBox(c)); S.nb = []; S.nc = [];
    // ...with any more of the house's own that a hole goes through (what's hung on the wall too)
    for (const h of holes) { const hit = (b, lo, hi) => { const q = al(b); return q[1] > h.a - h.hw && q[0] < h.a + h.hw && q[2] > h.r0 - 0.04 && q[3] < h.r1 + 0.04 && lo < h.top - 0.02 && hi > h.base + 0.05; };
      const nb = B.filter(b => !b.soft && !b.door && !b.pocket && !b.park && !b.car && b.x0 > -9000 && hit(b, b.y0 ?? -1, b.y1 ?? 9)), nc = C.filter(c => hit(asBox(c), c.min.y, c.max.y)); const same = (c) => nc.some(o => Math.abs(o.min.x - c.min.x) < 1e-3 && Math.abs(o.max.x - c.max.x) < 1e-3 && Math.abs(o.min.z - c.min.z) < 1e-3 && Math.abs(o.max.z - c.max.z) < 1e-3) || nb.some(o => Math.abs(o.x0 - c.min.x) < 1e-3 && Math.abs(o.x1 - c.max.x) < 1e-3 && Math.abs(o.z0 - c.min.z) < 1e-3 && Math.abs(o.z1 - c.max.z) < 1e-3);
      const nc2 = nc.length || nb.length ? C.filter(same) : []; gone(B, nb); gone(C, nc2); for (const b of nb) { drop(b); S.b.push(b); } for (const c of nc2) { drop(asBox(c)); S.c.push(c); } }
    const box = (b, h = b.y1 ?? 0.5, y0 = 0) => ph.addBox(b.x0, b.x1, b.z0, b.z1, h, y0);
    if (!holes.length) { B.push(...S.b); C.push(...S.c); for (const b of S.b) box(b); for (const c of S.c) box(asBox(c), c.max.y, c.min.y); this.runs.delete(r); }
    else {
      const cut = (lo, hi, h) => [[lo, Math.min(hi, h.a - h.hw + 0.03)], [Math.max(lo, h.a + h.hw - 0.03), hi]].filter(q => q[1] - q[0] > 0.02);
      for (const b of S.b) { const q = al(b); let L = [[q[0], q[1]]]; for (const h of holes) if (q[1] > h.a - h.hw && q[0] < h.a + h.hw && q[2] > h.r0 - 0.04 && q[3] < h.r1 + 0.04) L = L.flatMap(([u, v]) => cut(u, v, h)); for (const [u, v] of L) { const c = { ...b }; if (n) { c.x0 = u; c.x1 = v; } else { c.z0 = u; c.z1 = v; } S.nb.push(c); box(c); } }
      for (const c of S.c) { let L = [c]; for (const h of holes) L = L.flatMap(c => { const q = al(asBox(c)); if (!(q[1] > h.a - h.hw && q[0] < h.a + h.hw && q[2] > h.r0 - 0.04 && q[3] < h.r1 + 0.04 && c.min.y < h.top && c.max.y > h.base)) return [c]; const mk = (u, v, y0, y1) => { const o = { ...c, min: c.min.clone(), max: c.max.clone() }; if (n) { o.min.x = u; o.max.x = v; } else { o.min.z = u; o.max.z = v; } o.min.y = y0; o.max.y = y1; return o; }, out = cut(q[0], q[1], h).map(([u, v]) => mk(u, v, c.min.y, c.max.y)), u = Math.max(q[0], h.a - h.hw), v = Math.min(q[1], h.a + h.hw); if (c.max.y > h.top + 0.02) out.push(mk(u, v, h.top - 0.02, c.max.y)); if (c.min.y < h.base - 0.02) out.push(mk(u, v, c.min.y, h.base)); return out; });
        for (const o of L) { S.nc.push(o); box(asBox(o), o.max.y, o.min.y); } }
      B.push(...S.nb); C.push(...S.nc); }
    R.__bgrid = R.__sweep = null; this.nav(); }
  // the squares of the map in each hole (nav.js: by the very same rule). What they were is kept, and put back first every time: so it only ever opens what a hole's opened
  nav() { const N = this.R.nav, b = this.R.bounds, was = this.navWas || (this.navWas = new Map()); if (!N || !N.free) return; for (const [k, v] of was) N.free[k] = v; was.clear(); const c = N.cell;
    for (const h of this.holes) { const x0 = (h.n ? h.a - h.hw : h.c - h.t / 2) - 0.5, x1 = (h.n ? h.a + h.hw : h.c + h.t / 2) + 0.5, z0 = (h.n ? h.c - h.t / 2 : h.a - h.hw) - 0.5, z1 = (h.n ? h.c + h.t / 2 : h.a + h.hw) + 0.5, near = this.R.blockers.filter(q => q.x1 > x0 - 1 && q.x0 < x1 + 1 && q.z1 > z0 - 1 && q.z0 < z1 + 1);
      for (let j = Math.max(0, Math.floor((z0 - N.z0) / c)); j <= Math.min(N.nz - 1, Math.floor((z1 - N.z0) / c)); j++) for (let i = Math.max(0, Math.floor((x0 - N.x0) / c)); i <= Math.min(N.nx - 1, Math.floor((x1 - N.x0) / c)); i++) { const x = N.x0 + (i + 0.5) * c, z = N.z0 + (j + 0.5) * c, k = j * N.nx + i; if (N.free[k] || !(x > b.x0 + PAD && x < b.x1 - PAD && z > b.z0 + PAD && z < b.z1 - PAD) || near.some(q => x > q.x0 - PAD && x < q.x1 + PAD && z > q.z0 - PAD && z < q.z1 + PAD)) continue; was.set(k, N.free[k]); N.free[k] = 1; } } }

  // ---------------------------------------------------------------- what's behind a wall (occlude.js): the big flat faces it goes by, less the holes in them
  hidden() {
    const W = this.scene.userData.walls; if (!W || !W.done) return; if (!this.base) this.base = W.walls; const L = this.holes, touched = this.touched || (this.touched = new Set()); for (const o of this.walls.patches.keys()) touched.add(o);
    for (const s of W.srcs) if (touched.has(s.o)) { s.g = s.o.geometry; s.v = s.g.attributes.position.version; } for (const o of touched) { W.boxes.delete(o); if (!this.walls.patches.has(o)) touched.delete(o); } W.n = 1e9;
    if (!L.length) { W.walls = this.base; this.base = null; this.far(); return; } this.far();
    const cutUp = new Set(), out = []; for (const w of this.base) { let Q = [w]; for (const h of L) { const p = (w.x + 1) % 3, q = (w.x + 2) % 3, lo = [0, h.y0 - 0.02, 0], hi = [0, h.y1 + 0.02, 0]; lo[h.n] = h.d0; hi[h.n] = h.d1; lo[2 - h.n] = h.a0 - 0.02; hi[2 - h.n] = h.a1 + 0.02; if (w.c < lo[w.x] - 0.01 || w.c > hi[w.x] + 0.01) continue;
        Q = Q.flatMap(f => { if (f.u1 <= lo[p] || f.u0 >= hi[p] || f.w1 <= lo[q] || f.w0 >= hi[q]) return [f]; cutUp.add(w); if (w.x !== h.n) return []; const o = [], mk = (u0, u1, w0, w1, gone) => { if (u1 - u0 > 0.3 && w1 - w0 > 0.3 && (u1 - u0) * (w1 - w0) > 0.4) o.push({ ...f, u0, u1, w0, w1, meet: f.meet.map((m, i) => (i === gone ? null : m)), k: 0 }); }; mk(f.u0, lo[p], f.w0, f.w1, 3); mk(hi[p], f.u1, f.w0, f.w1, 2); mk(f.u0, f.u1, f.w0, lo[q], 1); mk(f.u0, f.u1, hi[q], f.w1, 0); return o; }); } out.push(...Q); }
    // (a floor that ran up to that wall doesn't any more, all the way along)
    W.walls = out.map(w => (w.meet.some(m => m && m.some(o => cutUp.has(o))) ? { ...w, meet: w.meet.map(m => (m && m.some(o => cutUp.has(o)) ? null : m)) } : w)); W.near = []; }
  // (the lighter copies for right across the park gave up on it when it changed: they can have it back)
  far() { const F = window.XM && window.XM.far; if (F && F.list) for (const r of F.list) if (r.gone && r.o.geometry === r.near && !this.walls.patches.has(r.o)) r.gone = false; }
  nearer(run) { const F = window.XM && window.XM.far; if (F && F.list) for (const r of F.list) if (r.far && run.tris.has(r.o)) { if (r.o.geometry === r.far) r.o.geometry = r.near; r.gone = true; } }

  // ---------------------------------------------------------------- mended
  heal(h) {
    const i = this.holes.indexOf(h); if (i < 0) return; if (this.job) { if (this.job.h === h) this.job = null; else this.finish(); } this.holes.splice(i, 1); const G = this.solid.gaps, k = G.indexOf(h); if (k >= 0) G.splice(k, 1);
    for (const [n, f] of [['walls', () => this.walls.heal(h)], ['way', () => this.way(h.run)], ['bits', () => this.bits.clear(h)], ['hidden', () => this.hidden()]]) try { f(); } catch (e) { console.warn('smash heal ' + n, e); } }
  mend() { this.cars.back(); this.job = null; for (const h of this.holes.slice()) this.heal(h); if (this.walls) { this.walls.healAll(); if (this.base) this.hidden(); } if (this.dust) this.dust.clear(); this.coughs.length = 0; }
  dispose() { if (this.dead) return; try { this.mend(); } catch (e) { console.warn('smash', e); } this.dead = true; this.ready = false; if (this.bits) this.bits.dispose(); if (this.dust) this.dust.dispose(); this.walls = null; }

  // ---------------------------------------------------------------- the bang of it
  bang(h, power) {
    const at = (a, y, d) => (h.n ? _p.set(a, y, h.c + d) : _p.set(h.c + d, y, a)), s = -h.side, c = this.dustColour(h), mid = at(h.a, h.cy, 0).clone(); this.last = this.t;
    for (let i = 0; i < 26; i++) { const go = i % 2 ? s : -s, a = h.a + rnd(-0.5, 0.5) * h.hw * 1.9, y = h.y0 + (i % 13 + rnd(0, 1)) / 13 * (h.y1 - h.y0), p = at(a, y, go * (h.t / 2 + 0.07)), f = go * rnd(0.3, go === s ? 2.8 : 1) * (0.7 + 0.3 * power), u = (a - h.a) * 1.1, k = rnd(0.72, 1); this.dust.puff(p.x, p.y, p.z, h.n ? u : f, rnd(-0.2, 0.5), h.n ? f : u, rnd(0.5, 0.85), rnd(1, 2.6), [c[0] * k, c[1] * k, c[2] * k], rnd(0.85, 1)); }
    sfx('smash', mid, 1); sfx('thud', mid, 1); sfx('rumble', mid, 0.5); if (this.R.placeId !== 'tewkes') sfx('snap', mid, 0.7);
    for (const p of this.g.cast) { const r = p.rag && p.rag.root; if (!r || p.id === this.g.me) continue; const d = Math.hypot(r.x - mid.x, r.z - mid.z); if (d < 4.5 && this.coughs.length < 2) this.coughs.push({ p, t: this.t + rnd(0.9, 1.9) }); }
    this.shake(mid, h.hw + 0.45, () => (h.n ? V(rnd(-0.6, 0.6), rnd(0.4, 1.4), s * rnd(0.6, 2)) : V(s * rnd(0.6, 2), rnd(0.4, 1.4), rnd(-0.6, 0.6)))); }
  dustColour(h) { return h.kind === 'brick' ? COL.lin(0xbfa58f) : h.kind === 'shed' ? COL.lin(0xa88c6a) : COL.lin(0xcdc6b8); }
  thud(r, hit) { const s = hit.side * (r.t / 2 + 0.03), x = r.n ? hit.a : r.c + s, z = r.n ? r.c + s : hit.a, c = COL.lin(0xd8d0c4); sfx('thud', _p.set(x, hit.y, z), 1); if (this.dust) for (let i = 0; i < 5; i++) this.dust.puff(x, hit.y, z, r.n ? rnd(-0.4, 0.4) : hit.side * rnd(0.2, 0.8), rnd(-0.1, 0.4), r.n ? hit.side * rnd(0.2, 0.8) : rnd(-0.4, 0.4), rnd(0.1, 0.2), rnd(0.5, 1), c, 0.45); }
  // (what's stood or hung just there jumps off: the little things, a few of them. v(e, d): how it goes)
  get loose() { return (this.H.o && this.H.o.loose) || this.g.loose || null; }
  shake(p, r, v, most = 7) { const L = this.loose; if (!L || !L.take || !L.flying) return; let n = 0; for (const e of this.R.loose || []) { if (n >= most) break; if (!e.mesh || e.held || e.heldBy || e === L.held || e.keepsake || e.vel || (e.mass || 0.3) > 2.5) continue; const d = L.centreOf ? L.centreOf(e, _u).distanceTo(p) : e.mesh.position.distanceTo(p); if (d > r) continue; try { L.take(e); e.vel = v(e, d); e.spin = V(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)); L.flying.add(e); e.let = true; n++; } catch (x) { console.warn('smash loose', x); } } }

  // ---------------------------------------------------------------- every picture
  update(dt) {
    this.t += dt; this.cars.update(Math.min(dt, 0.05)); if (this.job) this.step(this.xr ? 1.8 : 4); if (!this.ready) return;
    if (this.bits.mesh.visible) this.bits.update(Math.min(dt, 0.05), (x, z) => (this.R.floorTop ? this.R.floorTop(x, z) || 0 : this.floor(x, z)));
    if (this.dust.on) { const P = this.g.player, e = P.head, f = P.fwd; _r.set(-f.z, 0, f.x); if (_r.lengthSq() < 1e-4) _r.set(1, 0, 0); _r.normalize(); _u.crossVectors(_r, f).normalize(); this.dust.update(Math.min(dt, 0.05), e, _r, _u); }
    while (this.coughs.length && this.coughs[0].t < this.t) { const { p } = this.coughs.shift(); if (p.say) p.say(COUGH[Math.random() * COUGH.length | 0], 2); } }

  // ---------------------------------------------------------------- picked up, put down, thrown (smash_lift.js)
  get holding() { return this.cars.holding; }
  lift(hand) { return !this.dead && this.live !== false && !!this.cars.grab(hand); }
  drop(hand) { this.cars.let(hand, null); }
  throw(hand, v) { const B = this.H.body; this.cars.let(hand, v, B.own && !B.grounded ? B.vel : null); }
  spin(k = 1) { return this.cars.spin(k); }
  // a stamp on the floor: dust in a ring, everything little jumps, and so does everybody
  stomp(power = 1) {
    if (!ON.stomp || this.dead || this.t - (this.stampT ?? -9) < 0.45) return false; this.stampT = this.t; const P = this.g.player, x = P.head.x, z = P.head.z, y = this.R.floorTop ? this.R.floorTop(x, z) || 0 : this.floor(x, z), r = 2.4 + 1.2 * power, at = V(x, y + 0.05, z), c = COL.lin(0xd8d0c4); sfx('stomp', at, 1); sfx('rumble', at, 0.8);
    if (this.dust) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, u = Math.cos(a), w = Math.sin(a), v = rnd(3, 5) * (0.7 + 0.3 * power); this.dust.puff(x + u * 0.35, y + 0.08, z + w * 0.35, u * v, rnd(0.1, 0.5), w * v, rnd(0.22, 0.4), rnd(0.7, 1.3), c, 0.5); }
    this.shake(at, r, (e, d) => V(rnd(-0.5, 0.5), 1.2 + 1.6 * power * (1 - d / r), rnd(-0.5, 0.5)), 8); const T = this.g.items && this.g.items.items; if (T) { let n = 0; for (const it of T) { if (n > 9) break; if (it.heldBy || !it.pos || !it.vel || it.pos.distanceTo(at) > r) continue; it.resting = false; it.vel.y += 1.4 + power * 0.7; it.vel.x += rnd(-0.4, 0.4); it.vel.z += rnd(-0.4, 0.4); n++; } }
    for (const p of [...this.g.cast, ...((this.g.npc && this.g.npc.on) || [])]) { const q = p.rag && p.rag.root; if (!q || p.id === this.g.me || p.down) continue; const d = Math.hypot(q.x - x, q.z - z); if (d < r + 0.6 && p.flinch) p.flinch(V(q.x - x, 0, q.z - z), 0.9 * (1 - d / (r + 1.2))); }
    this.H.say && this.H.say('stomp', { pos: at }); return true; }
}
