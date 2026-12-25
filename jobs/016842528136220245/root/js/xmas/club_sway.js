// WHAT HANGS AND WHAT'S STOOD IN POTS in the clubhouse: press it (or tap it), or in the headset just catch it with your hand, and it swings, and settles.
//   the bunting's ten pennants, the four brass lamps along the beam (they go on and off as well: club_lights.js), the two plants, the MERRY CHRISTMAS banner, and the two pictures,
//   which end up crooked, and want putting straight
// Each is part of the room's own shapes (club_lift.js) and only comes out of them while it's moving: still, they cost nothing.
import * as THREE from 'three';

// how: 'hang' any way round from its top; 'flap' only to and fro, off a line along the wall or the beam; 'pot' from its foot, quick and springy; 'nail' round a nail in the wall
// at: its middle. r: how big it is to a hand. top: what it turns about. w: how quick, z: how soon it stops. go: how hard a press pushes it
const flag = (z, y) => ({ id: 'flag', how: 'flap', piece: 'bits', lo: [7.4, y - 0.3, z - 0.112], hi: [7.5, y + 0.03, z + 0.112], at: [7.45, y - 0.1, z], half: [0.03, 0.15, 0.09], r: 0.1, top: [7.449, y, z], w: 7.5, z: 0.09, go: 5.5, sfx: 'rustle' });
const lamp = (z) => ({ id: 'lamp', how: 'hang', piece: 'bits', lo: [7.59, 1.85, z - 0.18], hi: [7.951, 2.216, z + 0.18], at: [7.77, 1.97, z], half: [0.13, 0.12, 0.13], r: 0.17, top: [7.77, 2.212, z], w: 5.6, z: 0.035, go: 1.5, sfx: 'clack' });
const THINGS = [
  flag(-3.052, 2.139), flag(-3.517, 2.148), flag(-3.952, 2.148), flag(-4.393, 2.157), flag(-4.86, 2.158), flag(-6.17, 2.127), flag(-6.594, 2.133), flag(-6.95, 2.121), flag(-7.415, 2.14), flag(-7.845, 2.121),
  lamp(2.24), lamp(-0.16), lamp(-3.03), lamp(-4.46),
  { id: 'plant', how: 'pot', piece: 'bar', lo: [7.75, 1.075, -4.94], hi: [8.35, 1.52, -4.32], at: [8.05, 1.24, -4.63], half: [0.17, 0.16, 0.17], r: 0.2, top: [8.05, 1.08, -4.63], w: 15, z: 0.09, go: 1.7, sfx: 'rustle' },
  { id: 'spider', how: 'pot', piece: 'bar', lo: [7.3, 1.065, -9.06], hi: [8.0, 1.5, -8.36], at: [7.65, 1.25, -8.71], half: [0.16, 0.18, 0.16], r: 0.2, top: [7.65, 1.07, -8.71], w: 13, z: 0.08, go: 1.8, sfx: 'rustle' },
  { id: 'merry', how: 'flap', wall: true, piece: 'pool', lo: [3.3, 2.15, 4.58], hi: [3.33, 2.43, 7.0], at: [3.32, 2.29, 5.79], half: [0.02, 0.14, 1.07], r: 0.16, top: [3.314, 2.42, 5.79], w: 6.5, z: 0.09, go: 3.4, sfx: 'rustle' },
  { id: 'sea', how: 'nail', piece: 'pool', lo: [3.299, 1.08, 5.18], hi: [3.345, 1.96, 6.4], at: [3.32, 1.52, 5.79], half: [0.03, 0.42, 0.58], r: 0.3, top: [3.31, 1.86, 5.79], w: 7, z: 0.14, go: 0.7, sfx: 'clack', tilt: 0.075 },
  { id: 'huts', how: 'nail', piece: 'pool', lo: [3.299, 1.2, 9.16], hi: [3.345, 2.0, 10.16], at: [3.32, 1.6, 9.66], half: [0.03, 0.375, 0.47], r: 0.28, top: [3.31, 1.9, 9.66], w: 7.4, z: 0.14, go: 0.8, sfx: 'clack', tilt: -0.085 },
];
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _q = new THREE.Quaternion(), MAX = { flap: 1.25, hang: 0.62, pot: 0.2, nail: 0.2 };
export default class {
  constructor(C) { this.C = C; this.all = []; this.going = new Set(); this.next = []; this.hands = [0, 1].map(() => ({ p: V(), v: V(), ok: false })); }
  async load() {
    const C = this.C; for (const T of THINGS) { const part = await C.lift.finds(T.piece, { lo: T.lo, hi: T.hi }); if (!C.lift.ok) return; if (!part) { console.warn('clubhouse: nothing at', T.id, T.at); continue; } const e = { T, part, x: 0, y: 0, vx: 0, vy: 0, rest: 0, said: 0, top: V().set(...T.top), at: V().set(...T.at), wat: C.world(...T.at) }; this.all.push(e);
      if (T.id === 'lamp') continue; const crooked = () => Math.abs(e.rest) > 0.01; e.spot = C.spot({ key: 'sway ' + T.id, at: T.at, half: T.half, far: T.how === 'nail' || T.wall ? 2.6 : 3, size: Math.min(0.2, T.r), word: T.how === 'nail' ? () => crooked() ? 'STRAIGHTEN' : 'PICTURE' : null, use: (at, h) => { this.push(e, at, h); } }); }
  }
  // (a lamp's been switched: club_lights.js)
  lamp(z) { const e = this.all.find(q => q.T.id === 'lamp' && Math.abs(q.at.z - z) < 0.2); if (e) this.push(e); }
  push(e, at) {
    const T = e.T, me = this.C.me; if (T.how === 'nail') { if (Math.abs(e.rest) > 0.01) { e.rest = 0; e.vx -= e.x * 3; } else { e.rest = T.tilt * (0.8 + Math.random() * 0.4) * (at && Math.abs(at.z - e.at.z) > 0.05 ? Math.sign(T.tilt) * Math.sign(at.z - e.at.z) : 1); e.vx += Math.sign(e.rest) * T.go; } } else { _a.set(e.at.x - me.x, 0, e.at.z - me.z).normalize(); this.shove(e, _a.x * T.go, _a.z * T.go); if (T.wall) e.vx = T.go; }
    this.start(e, 0.7); }
  shove(e, x, z) { if (e.T.how === 'flap') { e.vx += Math.abs(x) < e.T.go * 0.35 && Math.abs(z) > Math.abs(x) ? (Math.sign(x) || 1) * Math.hypot(x, z) * 0.5 : x; e.vy += z * 0.12; } else { e.vx += x; e.vy += z; } }
  // something's gone off in there (the secret bit), at P in the building's metres: everything that hangs swings away from it, harder the nearer, and the pictures end up crooked
  // (the nearest four go at once, and four a picture after that, outwards: each has to be taken out of the room's own shape first)
  blast(P, r, k) { const L = []; for (const e of this.all) { const d = e.at.distanceTo(P); if (d > r) continue; const f = k * (1 - 0.8 * d / r), T = e.T; _a.subVectors(e.at, P); _a.y = 0; if (_a.lengthSq() < 0.01) _a.set(1, 0, 0); _a.normalize(); if (T.how === 'nail') { e.rest = T.tilt * (0.9 + Math.random() * 0.5) * (Math.random() < 0.5 ? -1 : 1); e.vx += Math.sign(e.rest) * T.go * f * 1.5; } else { this.shove(e, _a.x * T.go * f, _a.z * T.go * f); if (T.wall) e.vx = T.go * f; } L.push([d, e]); } L.sort((a, b) => a[0] - b[0]); L.forEach(([, e], i) => { if (i < 4 || this.going.has(e)) this.start(e, i < 4 ? 0.6 : 0); else if (!this.next.includes(e)) this.next.push(e); }); }
  start(e, vol) { if (vol && this.C.t - e.said > 0.25) { e.said = this.C.t; this.C.say(e.T.sfx, e.at.x, e.at.y, e.at.z, vol * (e.T.sfx === 'clack' ? 0.5 : 0.7)); } if (this.going.has(e)) return; this.going.add(e); e.part.up(); }
  // x, y: how far it's leaning (towards +x, and towards +z; a picture: round its nail)
  place(e) {
    const T = e.T; if (T.how === 'nail') _q.setFromAxisAngle(_a.set(1, 0, 0), e.x); else { const L = Math.hypot(e.x, e.y); if (L < 1e-6) _q.identity(); else { const s = T.how === 'pot' ? -1 : 1; _q.setFromAxisAngle(_a.set(-e.y / L * s, 0, e.x / L * s), L); } }
    _m.makeRotationFromQuaternion(_q); _t.makeTranslation(-e.top.x, -e.top.y, -e.top.z); _m.multiply(_t); _t.makeTranslation(e.top.x, e.top.y, e.top.z); e.part.set(_m.premultiply(_t)); }
  update(dt) {
    const C = this.C, h = Math.min(dt, 0.05); if (C.xr) this.touch(h); for (let i = 0; i < 4 && this.next.length; i++) this.start(this.next.shift(), 0);
    for (const e of this.going) { const T = e.T, w2 = T.w * T.w, f = 2 * T.z * T.w, n = Math.ceil(h / 0.012), s = h / n, top = MAX[T.how]; for (let i = 0; i < n; i++) { e.vx += (-w2 * (e.x - e.rest) - f * e.vx) * s; e.vy += (-w2 * e.y - f * e.vy) * s; e.x += e.vx * s; e.y += e.vy * s; if (T.wall && e.x < 0) { e.x = 0; e.vx = Math.abs(e.vx) * 0.35; } const L = Math.hypot(e.x, e.y); if (L > top) { e.x *= top / L; e.y *= top / L; e.vx *= 0.7; e.vy *= 0.7; } }
      if (Math.abs(e.x - e.rest) + Math.abs(e.y) < 0.004 && Math.abs(e.vx) + Math.abs(e.vy) < 0.02) { this.still(e); continue; } this.place(e); } }
  still(e) { this.going.delete(e); e.x = e.rest; e.y = e.vx = e.vy = 0; if (e.rest) { this.place(e); e.part.down(); } else e.part.home(); }
  // your hands: whatever one goes through is carried along with it
  touch(dt) {
    const H = this.C.g.player.hands; for (let i = 0; i < 2; i++) { const h = H[i], q = this.hands[i]; if (!h || !h.tracked || !h.ctrl) { q.ok = false; continue; } h.ctrl.getWorldPosition(_b); if (q.ok) q.v.subVectors(_b, q.p).divideScalar(Math.max(0.004, dt)).clampLength(0, 4); else q.v.set(0, 0, 0); q.p.copy(_b); q.ok = true; const sp = q.v.length(); if (sp < 0.25) continue;
      for (const e of this.all) { if (e.T.how === 'nail') continue; if (Math.abs(e.wat.x - _b.x) > 1.3 || Math.abs(e.wat.z - _b.z) > 1.3) continue; this.C.local(_b, _c); const S = e.T.half, m = 0.05; if (Math.abs(_c.x - e.at.x) > S[0] + m || Math.abs(_c.y - e.at.y) > S[1] + m || Math.abs(_c.z - e.at.z) > S[2] + m) continue; const quiet = !this.going.has(e) || this.C.t - e.said > 0.6, L = Math.max(0.12, Math.abs(e.at.y - e.top.y) + 0.1), k = Math.min(1, dt * 22) * (e.T.how === 'pot' ? 0.35 : 1) / L; _a.copy(q.v).transformDirection(this.C.inv).multiplyScalar(sp); e.vx += (_a.x - e.vx * L) * k; e.vy += (_a.z - e.vy * L) * k * (e.T.how === 'flap' ? 0.15 : 1); this.start(e, quiet ? Math.min(0.8, sp * 0.4) : 0); if (quiet) h.pulse(0.2, 25); } } }
  reset() { for (const e of this.next) e.vx = e.vy = 0; this.next.length = 0; for (const e of this.all) { e.rest = 0; if (this.going.has(e) || e.part.out) this.still(e); else if (!e.part.m.equals(_t.identity())) e.part.home(); } }
  dispose() { this.going.clear(); this.next.length = 0; this.all.length = 0; }
}
