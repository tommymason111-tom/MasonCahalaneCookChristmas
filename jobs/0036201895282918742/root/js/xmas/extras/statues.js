// THE STONE ANIMALS OVER THE ROAD (Sandy Bay: the lions, meerkats, herons and eagles in the garden opposite Nan's). Have a look at them, then look away: when
// you look back they're all a little nearer, and turned a little more your way. A bit at a time, only the ones you can't see, never past the edge of
// their own garden (so never on to the road), never into anything. A minute and a half of that and they're back in their places, once you're not looking.
//
// They're part of the patch of garden they're drawn with, so one that's moved costs nothing more to draw: its own corners of the patch are worked out
// again where it is now (stand.js: how.moves), one animal a picture, and what it's solid by goes with it (as a car's does: drive.js).
import * as THREE from 'three';
import { matrixOf } from '../../levels/stand.js';
import * as things from '../../things.js';

const NEAR = 30, SEE = 0.5, AWAY = 0.9, STEPS = 5, MOST = 1.5, LASTS = 90, REST = 150;      // (how near you've to be, m; how long you've to have looked, then looked away, s; the most times one shuffles, and how far in all; how long it goes on; and how long till it can again)
const _m = new THREE.Matrix4(), _f = new THREE.Frustum(), _pm = new THREE.Matrix4(), _s = new THREE.Sphere(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _n = new THREE.Matrix3();
const turnTo = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export default class Statues {
  constructor(E) {
    this.E = E; this.g = E.g; this.all = []; this.todo = []; this.wait = 0; this.t = 0; this.rest = 0; this.going = false; this.homing = false; this.told = false; this.after = 0;      // (after: how long they've been back in their places without you seeing)
    for (const s of E.g.room.stood || []) { const M = s.moves; if (!M || !M.mesh || !M.pen) continue; this.all.push({ s, M, at: { ...s }, r: M.me.r, seen: 0, away: 0, steps: 0, far: 0, out: false }); }
    if (!this.all.length) return; const B = this.box = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }; for (const a of this.all) { B.x0 = Math.min(B.x0, a.s.x); B.x1 = Math.max(B.x1, a.s.x); B.z0 = Math.min(B.z0, a.s.z); B.z1 = Math.max(B.z1, a.s.z); } }
  // how far off the garden is
  off2() { const h = this.g.player.head, B = this.box; return Math.hypot(Math.max(0, B.x0 - h.x, h.x - B.x1), Math.max(0, B.z0 - h.z, h.z - B.z1)); }
  // what you can see, and a good bit either side of it
  look() { const R = this.E.o.renderer, c = R.xr.isPresenting ? R.xr.getCamera() : this.E.o.camera; _f.setFromProjectionMatrix(_pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); }
  sees(a, x = a.at.x, z = a.at.z) { _s.center.set(x, 0.65, z); _s.radius = 1.7; return _f.intersectsSphere(_s); }
  update(dt) {
    if (!this.all.length) return; if (this.rest > 0) { this.rest -= dt; return; }
    if (this.todo.length) { this.look(); this.one(this.todo.shift()); }
    this.t += this.going ? dt : 0; if ((this.wait -= dt) > 0) return; const step = 0.12 - this.wait; this.wait = 0.12;
    if (this.E.calm) return; const d = this.off2();
    if (!this.going) { if (d > NEAR) { this.wait = 0.7; return; } } else if (!this.homing && (this.t > LASTS || d > NEAR + 15)) this.homing = true;
    const R = this.g.room, h = this.g.player.head, inn = !!(R.indoors && R.indoors(h.x, h.z)); this.look(); let back = 0, out = 0;      // (inn: from in the house the walls are in the way, whichever way you face: you've not looked at them)
    for (const a of this.all) { if (this.sees(a)) { if (!inn) a.seen += step; a.away = 0; if (a.steps && !inn && a.seen > 0.45) back++; } else a.away += step; if (a.out) out++; }
    if (this.homing) { if (!out) { let n = 0; for (const a of this.all) if (a.seen > 0.6) n++; if (n > 4 || d > NEAR || (this.after += step) > 20) this.end(n > 4 && this.told); return; } if (!this.todo.length) for (const a of this.all) if (a.out && a.away > 0.6 && !this.sees(a, a.s.x, a.s.z)) this.todo.push(a); return; }
    // (they've been seen to have moved)
    if (this.going && !this.told && back >= 3) { this.told = true; this.E.found('statues'); this.E.tell('🗿', 'Did those statues just move?', "They only do it when you're not looking...", 4.5); }
    if (!this.todo.length) { let n = 0; for (const a of this.all) if (a.seen > SEE && a.away > AWAY) { a.seen = 0; if (a.steps < STEPS && Math.random() < 0.75 && n < 14) { this.todo.push(a); n++; } } if (n) { this.going = true; const a = this.todo[n >> 1]; this.g.sfx('stone_shuffle', _v.set(a.at.x, 0.2, a.at.z), 0.8); } }
  }
  // one of them's go: nearer you, or home
  one(a) {
    if (this.E.calm || this.sees(a)) return; const P = this.g.player.head;
    if (this.homing) { if (this.clear(a, a.s.x, a.s.z, true)) { this.put(a, a.s.x, a.s.z, a.s.ry); a.out = false; a.seen = 0; } return; }
    const dx = P.x - a.at.x, dz = P.z - a.at.z, way = Math.atan2(dx, dz), L = Math.min(0.24 + Math.random() * 0.16, MOST - a.far), ry = a.at.ry + Math.max(-0.5, Math.min(0.5, turnTo(way - a.at.ry)));
    for (const k of [1, 0.6, 0.3]) for (const q of [0, 0.5, -0.5, 1, -1]) { const x = a.at.x + Math.sin(way + q) * L * k, z = a.at.z + Math.cos(way + q) * L * k; if (L * k < 0.06 || this.sees(a, x, z) || !this.clear(a, x, z)) continue; this.put(a, x, z, ry); a.far += L * k; a.steps++; a.out = true; return; }
    if (Math.abs(ry - a.at.ry) > 0.1) { this.put(a, a.at.x, a.at.z, ry); a.out = true; } a.steps++;      // (nowhere to go: it's only turned to look)
  }
  // is there room for it there: in its own garden, clear of the path, the house, the lamps and each other, and of anybody stood about
  clear(a, x, z, home = false) {
    const r = a.r, K = a.M.pen, P = this.g.player.head; if (Math.hypot(P.x - x, P.z - z) < r + 0.75) return false; for (const c of this.g.cast) if (c.rag && Math.hypot(c.rag.root.x - x, c.rag.root.z - z) < r + 0.4) return false;
    if (home) return this.t > LASTS + 40 || K.all.every(o => o === a.M.me || Math.hypot(o.x - x, o.z - z) > o.r + r); if (x - r < K.x0 || x + r > K.x1 || z - r < K.z0 + 0.05 || z + r > K.z1) return false; const D = this.g.room.zones && this.g.room.zones.road; if (D && z - r < D.z1 + 0.1) return false;
    return !K.keep.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) && K.all.every(o => o === a.M.me || Math.hypot(o.x - x, o.z - z) > o.r + r + 0.04); }
  put(a, x, z, ry) {
    const { mesh, from, n, me, block } = a.M, src = things.parts(a.s.id); a.at.x = me.x = x; a.at.z = me.z = z; a.at.ry = ry; if (!src) return;
    // its corners of the patch, from the model again (so nothing's ever lost by moving it)
    const S = src[0][0].attributes, G = mesh.geometry, P = G.attributes.position, N = G.attributes.normal; matrixOf(a.at, 1, _m); _n.getNormalMatrix(_m); if (S.position.count !== n) return;
    for (let i = 0; i < n; i++) { _p.fromBufferAttribute(S.position, i).applyMatrix4(_m); P.setXYZ(from + i, _p.x, _p.y, _p.z); G.boundingBox.expandByPoint(_p); _p.fromBufferAttribute(S.normal, i).applyMatrix3(_n).normalize(); N.setXYZ(from + i, _p.x, _p.y, _p.z); }
    for (const q of [P, N]) { q.addUpdateRange(from * 3, n * 3); q.needsUpdate = true; } G.boundingBox.getBoundingSphere(G.boundingSphere);
    // what it's solid by
    const R = this.g.room, W = this.g.physics, D = this.E.o.driving, w = { ...block }, r = me.r * 0.8; if (W && W.removeBox) W.removeBox(w.x0, w.x1, w.z0, w.z1); block.x0 = x - r; block.x1 = x + r; block.z0 = z - r; block.z1 = z + r; if (W && W.addBox) W.addBox(block.x0, block.x1, block.z0, block.z1, block.y1); R.__bgrid = R.__sweep = null; if (D) { D.walls = null; D.map([w, block]); } }
  end(say) { this.going = this.homing = this.told = false; this.t = this.after = 0; this.rest = REST; this.todo.length = 0; for (const a of this.all) { a.seen = a.away = a.steps = a.far = 0; } if (say) this.E.tell('🗿', 'All back in their places', 'You must have been seeing things.', 3.5); }
  // a new game, the secret mode, out of the headset: straight back to their places
  reset() { if (!this.going) return; for (const a of this.all) if (a.out) { this.put(a, a.s.x, a.s.z, a.s.ry); a.out = false; } this.end(false); this.rest = 5; }
  dispose() { this.all = []; this.todo = []; }
}
