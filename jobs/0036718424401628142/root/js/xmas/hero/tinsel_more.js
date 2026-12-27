// THE REST OF WHAT THE CORD DOES (tinsel.js): whipping a thing across to your hand, and going all round a parked car, or a whole room, in one go.
import * as THREE from 'three';
import { strungGeo, strungMat } from './tinsel_look.js';
import { thing, where, carry, give } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, UP = V().set(0, 1, 0), HIT = {};
const STRUNG = 150, REACH = 14;      // (lengths of cord up at once; how far off a thing can be whipped from)

export class More {
  constructor(H, T) { this.H = H; this.T = T; this.jobs = []; this.i = 0; this.pull = null; }
  build() {
    const S = this.H.g.scene; this.sg = strungGeo(STRUNG); this.sm = strungMat(); const s = this.strung = new THREE.Mesh(this.sg, this.sm); s.frustumCulled = false; s.name = 'cord: strung'; this.sg.instanceCount = STRUNG;
    s.visible = false; s.userData.live = true; s.raycast = () => {}; S.add(s); }
  async ready() { const all = new THREE.Group(), k = new THREE.Mesh(this.sg, this.sm); k.frustumCulled = false; all.add(k); await this.H.ready(all); all.clear(); }
  off() { if (this.pull) give(this.H, this.pull.q, this.pull.h, false); this.pull = null; this.jobs.length = 0; if (this.strung) this.strung.visible = false; }
  dispose() { if (this.strung) this.strung.removeFromParent(); for (const o of [this.sg, this.sm]) if (o) o.dispose(); }

  // ---------------------------------------------------------------- whipped into your hand: food and drink, and anything lying about that isn't too big
  thing(from, way) { return thing(this.H, from, way, REACH); }
  yank(q, h) { const from = where(q, V()), l = this.T.shoot(h, from); this.pull = { q, h, l, t: 0, from }; this.T.sound.reel(true, 0.8); this.H.buzz(h, 0.5, 40); this.H.did('yank'); return true; }
  yanking(dt) { const p = this.pull, h = p.h, q = p.q; if (!q.it || q.it.dead || !h.here) { if (p.l) p.l.drop(); this.pull = null; return; } p.t += dt; if (p.t < 0.14) { where(q, p.from); if (p.l) p.l.end.copy(p.from); return; } const e = clamp((p.t - 0.14) / 0.34, 0, 1); _a.lerpVectors(p.from, h.palm, e * e); _a.y += Math.sin(e * Math.PI) * 0.35; carry(q, _a); if (p.l) p.l.end.copy(_a);
    if (e >= 1) { if (p.l) p.l.hide(); this.pull = null; give(this.H, q, h, !this.H.xr || h.trigger); this.H.buzz(h, 0.7, 40); this.H.noise('pop', _a, 0.4); } }

  // ---------------------------------------------------------------- all round a car, or a room: one length after another, as if you'd run round with it
  string(a, b, droop, wait) { const i = this.i; this.i = (i + 1) % STRUNG; const A = this.sg.attributes.iA, B = this.sg.attributes.iB; A.setXYZW(i, a.x, a.y, a.z, 0); B.setXYZW(i, b.x, b.y, b.z, droop); A.needsUpdate = B.needsUpdate = true; this.jobs.push({ i, wait, e: 0 }); this.strung.visible = true; }
  parked(from, way) { const P = this.H.g.room.park, T = this.H.body.tops; if (!P || !T) return null; for (let d = 0.5; d < 8; d += 0.35) { const x = from.x + way.x * d, z = from.z + way.z * d; if (from.y + way.y * d < -0.2) break; for (const b of P.stops.at(x, z)) if (b.car && !b.car.gone) { const dx = x - b.x, dz = z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; if (u > b.x0 - 0.3 && u < b.x1 + 0.3 && v > b.z0 - 0.3 && v < b.z1 + 0.3) return b; } } return null; }
  all(h) {
    const H = this.H, B = H.body, e = H.eye, l = Math.hypot(H.look.x, H.look.z) || 1, car = this.parked(e, _c.set(H.look.x / l, -0.12, H.look.z / l)); let n = 0;
    if (car) { const at = (u, y, v, o) => o.set(car.x + u * car.c + v * car.s, y, car.z - u * car.s + v * car.c), y1 = car.y1 || 1.45, long = car.x1 - car.x0 > car.z1 - car.z0, L = long ? [car.x0, car.x1] : [car.z0, car.z1], W = long ? [car.z0, car.z1] : [car.x0, car.x1], pt = (a, b, y, o) => { const p = L[0] + (L[1] - L[0]) * a, q = W[0] + (W[1] - W[0]) * b; return long ? at(p, y, q, o) : at(q, y, p, o); }, f = B.floor(car.x, car.z); const P = V(), Q = V(), y = [0.42, 0.62, 0.86];
      // (three times round its sides, corner to corner, and four times over the top of it, down to the first of them)
      for (let k = 0; k < 3; k++) for (const [a0, b0, a1, b1] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) { pt(a0, b0, f + y[k], P); pt(a1, b1, f + y[k] + (a0 !== a1 ? 0.05 : 0), Q); this.string(P, Q, 0.02, n++ * 0.07); } for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.13, v = u + 0.05; pt(u, 0, f + y[0], P); pt(u, 0.1, f + y1 + 0.015, Q); this.string(P, Q, 0, n * 0.07); pt(v, 0.9, f + y1 + 0.015, P); this.string(Q, P, -0.02, n * 0.07 + 0.12); pt(v, 1, f + y[0], Q); this.string(P, Q, 0, n * 0.07 + 0.24); n += 5; } H.say('dress.car', {}); }
    else if (this.T.indoors) { const N = 28, R = [], f = B.floor(e.x, e.z); _b.set(e.x, f + 1.9, e.z); const up = B.ray(_b, UP, 3, HIT), y = Math.min((up ? up.y : f + 2.4) - 0.1, f + 2.25);      // (never up in the point of a high roof, where nobody'd see it)
      for (let i = 0; i < N; i++) { const a = i / N * 6.28318; _a.set(Math.sin(a), 0, Math.cos(a)); _b.set(e.x, y - 0.08, e.z); const q = B.ray(_b, _a, 9, HIT); R.push(q ? V().set(q.x - _a.x * 0.05, y, q.z - _a.z * 0.05) : null); } for (let i = 0; i < N; i++) { const a = R[i], b = R[(i + 1) % N]; if (a && b && a.distanceTo(b) < 2.6 && a.distanceTo(b) > 0.12) this.string(a, b, clamp(a.distanceTo(b) * 0.16, 0.04, 0.24), n++ * 0.05); } H.say('dress'); }
    else { H.say('cant'); return false; } if (h) H.buzz(h, 0.6, 80); H.noise('spin', null, 0.7); this.T.sound.reel(true, 1.1, 18); H.did('dress'); return true; }

  update(dt) {
    if (this.pull) this.yanking(dt);
    if (this.jobs.length) { const A = this.sg.attributes.iA; for (let i = this.jobs.length - 1; i >= 0; i--) { const j = this.jobs[i]; if ((j.wait -= dt) > 0) continue; j.e = Math.min(1, j.e + dt * 5); A.setW(j.i, j.e); if (j.e >= 1) this.jobs.splice(i, 1); } A.needsUpdate = true; } }
}
