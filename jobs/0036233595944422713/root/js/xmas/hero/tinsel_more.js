// THE REST OF WHAT THE CORD DOES (tinsel.js): whipping a thing across to your hand, and going all round a parked car, or a whole room, in one go. And balls of glue, that burst where you throw them: whoever's near is stuck there a while.
import * as THREE from 'three';
import { strungGeo, strungMat, glueGeo, glueMat } from './tinsel_look.js';
import { made } from './shelf.js'; import { thing, where, carry, give } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, UP = V().set(0, 1, 0), HIT = {};
const STRUNG = 150, BALLS = 3, SPLATS = 7, STAYS = 20, STUCK = 8, REACH = 14, NEAR = 1.7;      // (lengths of cord up at once; balls in the air at once; splats at once, and how long they stay; how long somebody's stuck; how far off a thing can be whipped from; how near a ball you've to be)

export class More {
  constructor(H, T) { this.H = H; this.T = T; this.balls = []; this.splats = []; this.stuck = []; this.jobs = []; this.i = 0; this.pull = null; }
  build() {
    const S = this.H.g.scene; this.sg = strungGeo(STRUNG); this.sm = strungMat(); const s = this.strung = new THREE.Mesh(this.sg, this.sm); s.frustumCulled = false; s.name = 'cord: strung'; this.sg.instanceCount = STRUNG;
    // (a ball of it: not quite round, and it wobbles)
    this.bg = made('tinsel', 'ball', () => { const g = new THREE.SphereGeometry(1, 28, 20), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.07 * Math.sin(x * 3.1 + 1) * Math.cos(y * 2.7) + 0.06 * Math.sin(z * 3.7 + y * 2); P.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }); this.gg = glueGeo(); this.gm = glueMat();
    for (let i = 0; i < BALLS; i++) { const b = new THREE.Mesh(this.bg, this.gm); b.name = 'glue: a ball'; this.balls.push({ m: b, t: -1, from: V(), to: V(), n: V().copy(UP), T: 1, up: 1 }); } for (let i = 0; i < SPLATS; i++) { const m = new THREE.Mesh(this.gg, this.gm); m.name = 'glue: a splat'; m.receiveShadow = true; this.splats.push({ m, t: -1, size: 1, stay: STAYS }); }
    for (const m of [s, ...this.balls.map(b => b.m), ...this.splats.map(b => b.m)]) { m.visible = false; m.userData.live = true; m.raycast = () => {}; S.add(m); } }
  async ready() { const all = new THREE.Group(), k = new THREE.Mesh(this.sg, this.sm); k.frustumCulled = false; const j = new THREE.Mesh(this.gg, this.gm); j.receiveShadow = true; all.add(k, j, new THREE.Mesh(this.bg, this.gm)); await this.H.ready(all); all.clear(); }
  off() { for (const t of [...this.stuck]) this.unstick(t, true); if (this.pull) give(this.H, this.pull.q, this.pull.h, false); this.pull = null; this.jobs.length = 0; for (const b of this.balls) b.t = -1; for (const b of this.splats) b.t = -1; for (const m of this.lot()) if (m) m.visible = false; }
  lot() { return [this.strung, ...this.balls.map(b => b.m), ...this.splats.map(b => b.m)]; }
  dispose() { for (const m of this.lot()) if (m) m.removeFromParent(); for (const o of [this.sg, this.sm, this.bg, this.gg, this.gm]) if (o) o.dispose(); }

  // ---------------------------------------------------------------- whipped into your hand: food and drink, and anything lying about that isn't too big
  thing(from, way) { return thing(this.H, from, way, REACH); }
  yank(q, h) { const from = where(q, V()), l = this.T.shoot(h, from); this.pull = { q, h, l, t: 0, from }; this.T.sound.reel(true, 0.8); this.H.buzz(h, 0.5, 40); this.H.did('yank'); return true; }
  yanking(dt) { const p = this.pull, h = p.h, q = p.q; if (!q.it || q.it.dead || !h.here) { if (p.l) p.l.drop(); this.pull = null; return; } p.t += dt; if (p.t < 0.14) { where(q, p.from); if (p.l) p.l.end.copy(p.from); return; } const e = clamp((p.t - 0.14) / 0.34, 0, 1); _a.lerpVectors(p.from, h.palm, e * e); _a.y += Math.sin(e * Math.PI) * 0.35; carry(q, _a); if (p.l) p.l.end.copy(_a);
    if (e >= 1) { if (p.l) p.l.hide(); this.pull = null; give(this.H, q, h, !this.H.xr || h.trigger); this.H.buzz(h, 0.7, 40); this.H.noise('pop', _a, 0.4); } }

  // ---------------------------------------------------------------- a ball of glue: it goes where you point, and splats
  bomb(h, from, way) {
    const B = this.H.body, b = this.balls.find(q => q.t < 0) || this.balls[0], q = B.ray(from, way, 26, HIT); if (q) { b.to.set(q.x, q.y, q.z); b.n.set(q.nx, q.ny, q.nz); if (b.n.lengthSq() < 0.5) b.n.copy(UP); } else { b.to.copy(from).addScaledVector(way, 16); b.to.y = B.floor(b.to.x, b.to.z); b.n.copy(UP); }
    if (this.H.raid.now && this.H.raid.now.foot(from, way, b.to)) b.n.copy(UP); b.from.copy(from); const d = b.from.distanceTo(b.to); b.T = clamp(0.28 + d / 17, 0.35, 1.3); b.up = Math.min(1.8, d * 0.1); b.t = 0; b.m.visible = true; this.H.noise('whoosh', null, 0.4); this.H.buzz(h, 0.6, 45); this.H.did('bauble'); return true; }
  // a wet slap, and it's stuck to whatever it hit: a floor, a wall, a roof
  splat(at, n, size, stay = STAYS) { let s = null; for (const q of this.splats) if (q.t < 0) { s = q; break; } else if (!s || q.t / q.stay > s.t / s.stay) s = q; s.t = 0; s.size = size; s.stay = stay; s.m.position.copy(at).addScaledVector(n, 0.004); s.m.quaternion.setFromUnitVectors(UP, n).multiply(_q.setFromAxisAngle(UP, Math.random() * 6.283)); s.m.scale.setScalar(0.01); s.m.visible = true; return s; }
  burst(b) {
    const H = this.H, p = b.to; b.t = -1; b.m.visible = false; H.noise('thump', p, 0.5); H.noise('pop', p, 0.9); this.splat(p, b.n, 1.5); const F = H.g.crumbs; if (F && F.burst) F.burst(p, ['#efe9d2', '#fffaf0', '#e2dabd'], 34, 2.4); H.say('glue'); if (H.raid.now) H.raid.now.glue(p); if (H.cars) H.cars.bang(p, 1.7, 0.42);
    let said = false; const L = this.T.parcels; for (const c of L.people) { if (this.stuck.length >= 4) break; if (!L.ok(c) || c.glide) continue; const R = c.rag.root, f = L.ground(R.x, R.z); if (Math.hypot(R.x - p.x, R.z - p.z) > NEAR || p.y - f > 2.2 || p.y < f - 0.5) continue; this.stick(c, f); if (!said) { said = true; H.say('stuck', { who: c }); } } }
  // (stuck by the feet: they lean and pull at it, and in the end it lets go with a pop)
  stick(c, f) { this.T.parcels.take(c); const R = c.rag.root; this.stuck.push({ c, t: STUCK + Math.random() * 2, yaw: c.rag.yaw, seed: Math.random() * 9, x: R.x, z: R.z }); this.splat(_a.set(R.x, f, R.z), UP, 0.95, STUCK + 6); }
  unstick(s, quiet = false) { const i = this.stuck.indexOf(s); if (i < 0) return; this.stuck.splice(i, 1); this.T.parcels.free(s.c); if (!quiet && s.c.rag) this.H.noise('pop', _a.set(s.x, this.T.parcels.ground(s.x, s.z) + 0.1, s.z), 0.9); }
  pulling(s, dt) { const c = s.c, r = c.rag; s.t -= dt; if (!r || !r.group.parent || !r.group.visible || r.mode !== 'anim' || c.down || c.hidden || c.state === 'grabbed' || s.t <= 0) return this.unstick(s, !r || !r.group.parent); c.active = false; c.slapCool = 0.2; const pull = Math.max(0, Math.sin(s.t * 2.6 + s.seed)) ** 3; r.yaw = c.faceYaw = s.yaw + Math.sin(s.t * 1.3 + s.seed) * 0.35 + Math.sin(s.t * 23) * 0.05 * pull; }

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
    if (this.pull) this.yanking(dt); for (const b of this.balls) if (b.t >= 0) { b.t += dt; const e = clamp(b.t / b.T, 0, 1), w = Math.sin(b.t * 26) * 0.12; b.m.position.lerpVectors(b.from, b.to, e); b.m.position.y += b.up * 4 * e * (1 - e); b.m.rotation.x += dt * 5; b.m.rotation.z += dt * 3; b.m.scale.set(0.085 * (1 + w), 0.085 * (1 - w), 0.085 * (1 + w * 0.5)); if (e >= 1) this.burst(b); }
    for (const s of this.splats) if (s.t >= 0) { s.t += dt; const e = clamp(s.t / 0.22, 0, 1), k = s.size * (1 - (1 - e) ** 3) * (1 + 0.1 * Math.sin(e * Math.PI)), dry = clamp((s.stay - s.t) / 1.2, 0, 1); if (dry <= 0) { s.t = -1; s.m.visible = false; continue; } s.m.scale.set(k * (0.4 + 0.6 * dry), Math.max(0.02, k * dry * (1 + 1.6 * (1 - e))), k * (0.4 + 0.6 * dry)); }
    for (let i = this.stuck.length - 1; i >= 0; i--) this.pulling(this.stuck[i], dt);
    if (this.jobs.length) { const A = this.sg.attributes.iA; for (let i = this.jobs.length - 1; i >= 0; i--) { const j = this.jobs[i]; if ((j.wait -= dt) > 0) continue; j.e = Math.min(1, j.e + dt * 5); A.setW(j.i, j.e); if (j.e >= 1) this.jobs.splice(i, 1); } A.needsUpdate = true; } }
}
