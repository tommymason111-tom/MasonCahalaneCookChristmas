// STUCK TO A WALL (tinsel.js): B or Y with somebody locked on to, or on the end of the line already. Cord goes out across them from all sides and they're pinned to whatever's nearest behind them: a wall, a car, a tree, or the ground if there's
// nothing else. Facing out, arms and legs anyhow, wriggling, for ten seconds; and then it gives and down they come. A robot or a soldier's out of it for as long.
// On the end of the line and nothing near enough: whatever they hit when he lets go of them, that's where they'll stay.
//
//   S = new Stuck(H, T, F)   F: Fling      S.special(h) -> did it?      S.has(who)   S.pull(who) that one's off again      S.lands(q)   somebody in the air: have they got to a wall?
// It's the same grey cord as all the rest of it: straight strands, each with its two ends, made once and moved about.
import * as THREE from 'three';
import { strungGeo, strungMat } from './tinsel_look.js'; import { SOFT } from './tinsel_lock.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _p = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), HIT = {}, UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a);
const MANY = 4, PER = 34, LASTS = 10, NEAR = 4.2;      // (how many at once; strands to each; how long; how far off a wall can be)
// (how an arm and a leg are splayed out: across, up, out from the wall)
const WAY = { uArm: [0.8, 0.5, 0.04], lArm: [0.5, 0.86, -0.06], uLeg: [0.3, -0.95, 0.03], lLeg: [0.2, -0.98, -0.04] };
// (each band of it, over the front of them: how high up them, how far each way their front goes, how far out, how much it slants)
const BANDS = [[1.36, 0.2, 0.3, 0.1], [1.2, 0.2, 0.32, -0.12], [1.02, 0.19, 0.33, 0.13], [0.9, 0.2, 0.31, -0.06], [0.62, 0.18, 0.25, 0.08], [0.32, 0.17, 0.22, -0.06]];

export class Stuck {
  constructor(H, T, F) { this.H = H; this.T = T; this.F = F; this.L = []; this.t = 0; for (let i = 0; i < MANY; i++) this.L.push({ i, on: false, kind: '', c: null, M: null, t: 0, k: 0, go: 0, p: V(), q: new THREE.Quaternion(), n: V(), parts: [], tall: 1, from: null, seed: i * 1.7, what: '', l: null }); }
  build() { this.g = strungGeo(MANY * PER); this.m = strungMat(); const s = this.mesh = new THREE.Mesh(this.g, this.m); this.g.instanceCount = MANY * PER; s.frustumCulled = false; s.visible = false; s.name = 'cord: stuck'; s.userData.live = true; s.raycast = () => {}; this.H.g.scene.add(s); }
  dispose() { if (this.mesh) this.mesh.removeFromParent(); for (const o of [this.g, this.m]) if (o) o.dispose(); }
  of(who) { for (const s of this.L) if (s.on && (s.c === who || s.M === who)) return s; return null; }
  has(who) { return !!who && !!this.of(who); }

  // ---------------------------------------------------------------- B or Y
  special(h, from = h.palm, way = h.aim, wide = 0) {
    const F = this.F, H = this.H, q = F.q[h.i] && (F.q[h.i].kind === 'folk' || F.q[h.i].kind === 'foe') ? F.q[h.i] : F.q[1 - h.i] && (F.q[1 - h.i].kind === 'folk' || F.q[1 - h.i].kind === 'foe') ? F.q[1 - h.i] : null;
    if (q) { const who = q.c || q.M; if (q.c && q.c.id === SOFT) return this.nan(q.c, h); if (q.M && !this.can(q.M)) return false; const s = this.near(q.kind === 'folk' ? q.c.rag.pos('chest', _p) : H.raid.P.R.mid(q.M, _p), q.up); if (!s) { q.sticky = true; H.noise('tick'); H.buzz(h, 0.4, 40); return true; } const f = q.from, up = q.up, l = q.l; F.q[q.h.i] = null; if (l && l.on && l.hand === q.h) l.drop(); H.lit('parcel', false); if (q.M) q.M.f.tow = null; else if (!up && q.took) F.free(q.c); this.pin(who, q.h, f); return true; }
    // (somebody he's only just let go of, on their way through the air)
    for (const a of F.air) if (a.t < 1.6 && !a.sticky && (!H.xr || a.h === h)) { a.sticky = true; H.noise('tick'); H.buzz(h, 0.4, 40); return true; }
    const K = F.lock.now(h, from, way, wide); if (!K || !(K.c || K.M)) { if (K && K.kind === 'teddy') return F.teddy(h); H.noise('tick', null, 0.3); return false; }
    if (K.kind === 'soft') return this.nan(K.c, h); if (K.M && !this.can(K.M)) return false; const who = K.c || K.M; if (this.has(who)) { this.of(who).t = LASTS; H.noise('twang', null, 0.5); H.buzz(h, 0.4, 40); return true; }
    if (K.c) { const p = this.T.parcels.on.find(p => p.c === K.c); if (p) this.T.parcels.out(p, true); if (!F.ok(K.c) && !K.c.down) return false; } this.near(K.c ? K.c.rag.pos('chest', _p) : H.raid.P.R.mid(K.M, _p), false); this.pin(who, h, null); return true; }
  nan(c, h) { const r = c.rag.root; _a.set(this.H.eye.x - r.x, 0, this.H.eye.z - r.z).normalize(); if (c.flinch && !c.down) c.flinch(_a, 0.3); if (c.say) c.say('Jimmy!', 5); this.H.buzz(h, 0.25, 40); return true; }
  can(M) { return !M.F.carries && !!M.f.K && M.f.alive; }

  // ---------------------------------------------------------------- the nearest thing to stick them to, and it's what's behind them that's wanted. -> this.at: { p, n, what } (up: they're up in the air, so if there's nothing it's null)
  near(p, up) {
    const B = this.H.body, at = this.at || (this.at = { p: V(), n: V(), what: '' }), f = B.floor(p.x, p.z), e = this.H.eye; let best = 1e9; _c.set(p.x - e.x, 0, p.z - e.z).normalize(); at.what = '';
    for (let i = 0; i < 14; i++) { const a = i * 0.4488; _d.set(Math.sin(a), 0, Math.cos(a)); for (let j = 0; j < 2; j++) { _a.set(p.x, j ? f + 0.75 : Math.max(p.y, f + 1.2), p.z); const q = B.ray(_a, _d, NEAR, HIT); if (!q || q.what === 'leaves' || q.what === 'ground' || Math.abs(q.ny) > 0.75) continue; const s = q.d * (1.45 - 0.55 * _d.dot(_c)) + j * 0.3; if (s < best) { best = s; this.set(at, q, _d); } break; } }
    if (up && (!at.what || p.y - f < best * 0.6)) { if (p.y - f > 2.6) return at.what ? at : null; at.what = ''; } if (!at.what) { at.what = 'ground'; at.p.set(p.x, f, p.z); at.n.copy(UP); } return at; }
  set(at, q, d) { at.what = q.what; at.p.set(q.x, q.y, q.z); at.n.set(q.nx, 0, q.nz); if (at.n.lengthSq() < 0.05) at.n.copy(d).negate(); at.n.normalize(); }

  // ---------------------------------------------------------------- on they go. (this.at's where)
  pin(who, h, from) {
    const H = this.H, F = this.F, at = this.at, c = who.rag ? who : null, M = c ? null : who; let s = this.L.find(q => !q.on && q.go <= 0) || this.L.find(q => !q.on); if (!s) { s = this.L.reduce((a, b) => (b.t < a.t ? b : a)); this.end(s); }
    s.on = true; s.kind = c ? 'folk' : 'foe'; s.c = c; s.M = M; s.t = c ? LASTS : Math.max(LASTS, 0); s.k = 0; s.go = 1; s.hit = false; s.what = at.what; s.n.copy(at.n); s.tall = c ? (c.rag.height || 1.7) / 1.7 : clamp((M.K.tall || 1.75) / 1.75, 0.6, 1.5); const k = s.tall, B = H.body, f = B.floor(at.p.x + at.n.x * 0.4, at.p.z + at.n.z * 0.4), g = at.what === 'ground';
    // (their chest: against it, their feet a bit off the ground. Up in the air: where they hit it)
    s.p.copy(at.p); if (g) { _a.subVectors(at.p, H.eye).setY(0); if (_a.lengthSq() < 0.01) _a.set(0, 0, 1); _a.normalize(); s.p.y = f; } else { _a.copy(UP); s.p.y = clamp(at.p.y, f + 1.3 * k, f + 4.5); if (s.p.y < f + 1.5 * k && at.what !== 'car') s.p.y = f + 1.5 * k; }
    _b.crossVectors(_a, s.n).normalize(); _c.crossVectors(s.n, _b); s.q.setFromRotationMatrix(_m.makeBasis(_b, _c, s.n));
    if (c) { const r = c.rag; if (!from) { from = { x: r.root.x, z: r.root.z, yaw: r.yaw }; if (!c.down && F.ok(c)) { F.take(c); c.wrapped = false; } } s.from = from; if (c.state !== 'grabbed') c.grabbed(); r.strength = 0; r.flung = true; this.splay(s, r); }
    else { const f = M.f; if (M.cord) H.raid.P.uncord(M); M.hold('stuck', 99); M.long = 99; M.F.hold(f, true, null); f.own = false; f.tow = { q: new THREE.Quaternion() }; s.x = V().copy(f.pos); s.x.y += f.K.flies ? 0 : f.K.hip; s.yaw = f.yaw; H.raid.P.R.say(M, 'raid.stick'); }
    this.strands(s); if (h && this.T.by !== h && !F.q[h.i]) { const l = s.l = this.T.shoot(h, _a.copy(s.p).addScaledVector(s.n, 0.3)); s.lh = h; if (l) l.tight = 1; } if (h) H.buzz(h, 0.7, 70); this.T.sound.reel(true, 1.1, 14); H.noise('swipe', s.p, 0.6); H.did('stick'); }
  // where each bit of them goes: their middle flat against it, and the arms and legs out from that, one after the other
  splay(s, r) {
    s.parts.length = 0; const o = r.parts.chest.def.center, J = {}, add = (n, x, y, z, dir) => { const p = r.parts[n]; if (p) s.parts.push({ p, b: p.body, at: V().set(x, y, z), q: dir ? new THREE.Quaternion().setFromUnitVectors(_b.copy(p.def.dir).normalize(), dir) : new THREE.Quaternion(), i: s.parts.length, limb: !!dir }); }, k = s.tall;
    for (const n of ['pelvis', 'chest', 'head']) { const d = r.parts[n].def.center; add(n, d.x - o.x, d.y - o.y, 0.155 * k + clamp(d.z - o.z, -0.05, 0.1)); }
    for (const e of ['L', 'R']) for (const w of ['Arm', 'Leg']) { let at = null; for (const u of ['u', 'l']) { const p = r.parts[u + w + e]; if (!p) continue; const d = p.def, long = d.a.distanceTo(d.b), W = WAY[u + w], sx = Math.sign(d.center.x - o.x) || (e === 'L' ? 1 : -1), dir = V().set(W[0] * sx, W[1] + (w === 'Arm' && e === 'R' ? -0.3 : 0), W[2]).normalize(); if (!at) at = V().set(d.a.x - o.x, d.a.y - o.y, 0.15 * k); add(p.def.name || u + w + e, at.x + dir.x * long / 2, at.y + dir.y * long / 2, at.z + dir.z * long / 2, dir); at.addScaledVector(dir, long); } J[w + e] = at; } s.J = J; }
  // the strands: over the front of them, and each end of it split in two and stuck to the wall
  strands(s) {
    let i = s.i * PER; const end = i + PER, A = this.g.attributes.iA, B = this.g.attributes.iB, k = s.tall, post = s.what === 'tree' || s.what === 'post', out = post ? 0.16 : 1, foe = s.kind === 'foe', put = (x, y, z, u, v, w) => { if (i >= end) return; _a.set(x, y, z).multiplyScalar(k).applyQuaternion(s.q).add(s.p); _b.set(u, v, w).multiplyScalar(k).applyQuaternion(s.q).add(s.p); A.setXYZW(i, _a.x, _a.y, _a.z, 0); B.setXYZW(i, _b.x, _b.y, _b.z, 0); i++; }, back = post ? -0.12 : 0.004;
    for (const [y0, w0, z, sl] of BANDS) { const y = y0 - 1.3 + rnd(-0.03, 0.03), w = w0 * (foe ? 1.2 : 1), a = sl + rnd(-0.03, 0.03), e = w + (0.22 + rnd(0, 0.2)) * out, f = w + (0.16 + rnd(0, 0.18)) * out; put(-w, y - a / 2, z, w, y + a / 2, z); put(-w, y - a / 2, z, -e, y - a * 1.3 + rnd(0.06, 0.16), back); put(-w, y - a / 2, z, -f, y - a * 1.3 - rnd(0.05, 0.16), back); put(w, y + a / 2, z, e, y + a * 1.3 + rnd(0.05, 0.16), back); put(w, y + a / 2, z, f, y + a * 1.3 - rnd(0.06, 0.16), back); }
    if (s.J && !foe) for (const n in s.J) { const e = s.J[n]; if (!e || i >= end) continue; const x = e.x / k, y = e.y / k + (n[0] === 'A' ? -0.13 : 0.12), d = rnd(-0.05, 0.05); put(x - 0.17, y + d, back, x + 0.17, y - d, back + (post ? 0.3 : 0.12)); } while (i < end) { A.setW(i, 0); i++; } A.needsUpdate = B.needsUpdate = true; this.mesh.visible = true; }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    this.t += dt; let any = false; const A = this.g && this.g.attributes.iA, P = this.H.raid.P; if (!A) return;
    if (P) for (const M of P.R.L) if (M.sticky) { const f = M.f; if (!f.alive || !f.air) { M.sticky = false; continue; } const v = f.air.v, l = v.length(); if (l < 1) continue; P.R.mid(M, _p); const y = this.H.body.ray(_p, _d.copy(v).divideScalar(l), l * dt * 2 + 0.7, HIT); if (y && y.what !== 'leaves') { M.sticky = false; this.hits(y, _d); this.pin(M, null, null); } }
    for (const s of this.L) {
      if (!s.on) { if (s.go > 0) { s.go -= dt * 2.6; this.grow(A, s, Math.max(0, s.go)); any = true; } continue; } any = true; s.t -= dt; s.k += dt; if (s.l && s.k > 0.32) { if (s.l.on && s.l.hand === s.lh) s.l.drop(); s.l = null; } if (s.k < 0.75) this.grow(A, s, clamp((s.k - 0.12) / 0.4, 0, 1));
      if (s.t <= 0 || !(s.c ? this.person(s, dt) : this.robot(s, dt))) this.end(s); } this.mesh.visible = any; }
  // (one after another, from the middle of them down)
  grow(A, s, k) { const i0 = s.i * PER; for (let i = 0; i < PER; i++) { const e = clamp(k * 1.8 - i / PER * 0.8, 0, 1); if (A.array[(i0 + i) * 4 + 3] !== e) { A.array[(i0 + i) * 4 + 3] = e; A.needsUpdate = true; } } }
  hits(y, d) { const at = this.at || (this.at = { p: V(), n: V(), what: '' }); if (y.what === 'ground' || Math.abs(y.ny) > 0.75) { at.what = 'ground'; at.p.set(y.x, y.y, y.z); at.n.copy(UP); } else this.set(at, y, d); }
  arrive(s) { if (s.hit) return; s.hit = true; const H = this.H; H.noise('thump', s.p, 0.8); H.noise('twang', s.p, 0.8); if (H.fx) H.fx.ring(_a.copy(s.p).addScaledVector(s.n, 0.1), s.n, 1.1, '#eef4fa', 0.3, 0.5); if (s.c) H.say('stick', { who: s.c }); }
  person(s, dt) {
    const c = s.c, r = c.rag; if (!r || !r.group.parent || c.gone || c.inBits || c.state !== 'grabbed' || c.grabbedBy > 1) return false; const k = 1 - Math.exp(-dt * 26), w = Math.max(0, Math.sin(this.t * 1.9 + s.seed)) ** 2 * (s.t > 1.2 ? 1 : 1.8); r.strength = 0; let near = 9;
    for (const q of s.parts) { const b = q.b, wx = Math.sin(this.t * 11 + q.i * 2.1 + s.seed) * (q.limb ? 0.075 : 0.022) * w, wy = Math.sin(this.t * 13.7 + q.i * 1.3) * (q.limb ? 0.05 : 0.016) * w; _a.copy(q.at); _a.x += wx; _a.y += wy; _a.applyQuaternion(s.q).add(s.p); const dx = _a.x - b.position.x, dy = _a.y - b.position.y, dz = _a.z - b.position.z, d = Math.hypot(dx, dy, dz), e = Math.min(14, 13 / Math.max(d, 1e-3)), v = b.velocity, o = b.angularVelocity; if (q.p.name === 'chest' || q.i === 1) near = d; v.x += (dx * e - v.x) * k; v.y += (dy * e - v.y) * k + GRAV * dt; v.z += (dz * e - v.z) * k;
      _q.set(-b.quaternion.x, -b.quaternion.y, -b.quaternion.z, b.quaternion.w); const T = _t.copy(s.q).multiply(q.q).multiply(_q), g = (T.w < 0 ? -1 : 1) * 16; o.x += (clamp(T.x * g, -9, 9) - o.x) * k; o.y += (clamp(T.y * g, -9, 9) - o.y) * k; o.z += (clamp(T.z * g, -9, 9) - o.z) * k; } if (near < 0.3 || s.k > 0.8) this.arrive(s); return true; }
  robot(s, dt) { const M = s.M, f = M.f, P = this.H.raid.P; if (!f.alive || !P || !P.R.L.includes(M) || M.st !== 'stuck' || !f.tow) return false; const hip = f.K.flies ? 0 : f.K.hip, w = Math.max(0, Math.sin(this.t * 2.1 + s.seed)) ** 2, e = 1 - Math.exp(-dt * 13); _a.set(Math.sin(this.t * 12) * 0.03 * w, hip ? hip - 1.3 * s.tall : -0.1, (M.K.heavy ? 0.36 : 0.2) * s.tall).applyQuaternion(s.q).add(s.p); s.x.lerp(_a, e); f.pos.copy(s.x); f.pos.y -= hip; f.vel.set(0, 0, 0); f.yaw = s.yaw; _q.setFromAxisAngle(UP, -s.yaw); _t.copy(s.q).multiply(_q.premultiply(_r.setFromAxisAngle(_Z, Math.sin(this.t * 9.3) * 0.09 * w))); f.tow.q.slerp(_t, e); if (s.x.distanceTo(_a) < 0.25) this.arrive(s); return true; }
  // it gives. Down they come
  end(s) {
    if (!s.on) return; s.on = false; s.go = 1; const H = this.H; if (s.l) { if (s.l.on && s.l.hand === s.lh) s.l.drop(); s.l = null; } const c = s.c, M = s.M; s.c = s.M = null; H.noise('twang', s.p, 0.7);
    if (c) { if (c.rag) for (const p of s.parts) { p.b.velocity.x = s.n.x * 1.1; p.b.velocity.z = s.n.z * 1.1; } if (c.state === 'grabbed') c.released(); if (s.from) this.F.gone(c, s.from); } else if (M) { const f = M.f; f.tow = null; if (f.alive && M.st === 'stuck') { M.F.hold(f, false); M.reel(1.4); } } s.parts.length = 0; s.J = null; }
  pull(who) { const s = this.of(who); if (s) { this.end(s); return true; } return false; }
  // (thrown, and it's to stick: is that a wall in front of them?)
  lands(q, dt) { const v = q.v, l = v.length(); if (l < 1.5 || q.c.id === SOFT) return false; q.c.rag.pos('chest', _p); const y = this.H.body.ray(_p, _d.copy(v).divideScalar(l), l * dt * 2 + 0.65, HIT); if (!y || y.what === 'leaves') return false; this.hits(y, _d); const f = (this.F.away.find(a => a.c === q.c) || {}); this.pin(q.c, null, { x: f.x ?? q.c.rag.root.x, z: f.z ?? q.c.rag.root.z, yaw: f.yaw ?? q.c.rag.yaw }); return true; }
  off() { for (const s of this.L) { if (s.on) this.end(s); s.go = 0; } if (this.g) { const A = this.g.attributes.iA; for (let i = 0; i < MANY * PER; i++) A.array[i * 4 + 3] = 0; A.needsUpdate = true; } if (this.mesh) this.mesh.visible = false; }
}
const GRAV = 9.8, _t = new THREE.Quaternion(), _r = new THREE.Quaternion(), _Z = V().set(0, 0, 1);
