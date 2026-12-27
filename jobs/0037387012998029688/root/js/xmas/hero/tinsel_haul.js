// A CAR ON THE LINE (tinsel.js), or a bin, a bench, a lamp post: point at it, hold the trigger and lift your hand, and up it comes on the end of the cord, heavy, and swinging. Bring your hand down hard and it's smashed into the ground (and
// it's still on the line: do it again). Let go in a swing and it's thrown. Let go gently and it's put down. A line from each hand on the same car and it hangs steady, and turns as your hands do.
// How a car's got hold of, thrown, landed on and dented is smash_lift.js's, and what's stood about is smash_props.js's: only the hanging's done here.
//
//   L = new Haul(H, T)     L.find(from, way, far) -> { kind 'car' | 'prop', o, p where it's marked, d } or null     L.rope(K, h, F)     L.carry(q, dt, F)     L.let(q, F, quiet)     L.idle(dt)
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _p = V(), _r = V(), _q = new THREE.Quaternion(), HIT = {}, UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), GR = 9.8;

export class Haul {
  constructor(H, T) { this.H = H; this.T = T; this.t = 0; this.n = 0; this.got = { kind: '', o: null, p: V(), d: 0 }; this.hitT = 0; this.slams = 0; }
  get lift() { const S = this.H.smash; return S && S.cars && S.cars.K ? S.cars : null; }

  // ---------------------------------------------------------------- what he's pointing at
  find(from, way, far) {
    const L = this.lift, B = this.H.body, G = this.got; if (!L || L.D.now) return null; const park = !!L.K.P; for (let s = 1.6; s < far; s += 1.15) {
      const x = from.x + way.x * s, z = from.z + way.z * s, y = from.y + way.y * s - B.floor(x, z); if (y > 4.6) continue; const wide = Math.max(0.45, s * 0.06), c = y < 2.2 ? L.find(x, z, wide) : null; let o = null;
      if (c && !(L.it && L.it.o === c) && !c.crew) { G.kind = 'car'; o = G.o = c; G.p.set(c.x, B.floor(c.x, c.z) + 1.35, c.z); } else if (park && s < 15) { const q = L.props.find(x, z, Math.min(0.6, wide)); if (q) { G.kind = 'prop'; o = q.t; G.o = q; G.p.set(q.t.x, B.floor(q.t.x, q.t.z) + clamp(y, 0.45, q.g.how === 'lamp' ? 3 : 0.9), q.t.z); } }
      if (o) { G.d = G.p.distanceTo(from); if (G.d < 1.5) return null; _a.subVectors(G.p, from).divideScalar(G.d); const h = B.ray(from, _a, G.d - 0.4, HIT); if (h && h.what !== 'car' && h.what !== 'leaves' && h.what !== 'ground' && h.what !== 'post' && h.d < G.d - 2.6) return null; return G; } if (y < -0.1) return null; } return null; }
  // (while he's locked on to one, it's got ready to come away, a piece at a time: all of it at once is a jolt)
  idle(dt) { this.t += dt; if (++this.n % 3) return; const A = this.T.folk.lock.at, L = this.lift; if (!L) return; for (const k of A) if (k.kind === 'car' && k.o && !k.o.body && !k.o.live) { const I = L.K.R.seein; if (I && I.ahead) try { I.ahead(k.o.id); } catch (e) {} } }

  // ---------------------------------------------------------------- the line's on it
  rope(K, h, F) { const o = K.o, b = F.q[1 - h.i], same = b && b.s && (b.s.o === o || b.s.f === o || (o.t && b.s.f.t === o.t)), s = same ? b.s : { kind: K.kind, f: o, o: null, I: null, up: false, v: V(), w: V(), at: V().copy(K.p), x: V(), q: new THREE.Quaternion(), yw: 0, a: 0 }; F.begin(K.kind, h, s.at.clone(), { s, v: s.v, at: s.at, o, up: s.up, most: K.kind === 'car' ? 7.5 : 5.2, low: K.kind === 'car' ? 1.4 : 0.6 }); s.a = this.across(F); this.H.noise('clank', s.at, 0.5); return true; }
  across(F) { const [a, b] = F.q; return a && b ? Math.atan2(b.h.palm.x - a.h.palm.x, b.h.palm.z - a.h.palm.z) : 0; }
  start(s) {
    const L = this.lift, H = this.H; if (!L) return false; if (s.kind === 'car') { const w = L.tow(s.f); if (!w) return false; s.o = w.o; s.L = L; s.x.set(w.o.x, L.S.floor(w.o.x, w.o.z) + w.o.roll2.up, w.o.z); H.noise('clank', s.at, 1); }
    else { if (L.props.it || !L.props.grab(s.f, null)) return false; const I = s.I = L.props.it; L.props.it = null; s.L = L; s.x.copy(I.o.position); s.half = I.tall / 2; s.q.identity(); }
    s.up = true; s.v.set(0, 0, 0); s.w.set(0, 0, 0); H.noise('twang', s.at, 1); H.lit('parcel', true); H.did('haul'); return true; }

  carry(q, dt, F) {
    const [a, b] = F.q, s = q.s, H = this.H, two = !!(a && b && a.s === s && b.s === s); if (H.xr && !q.h.here || s.gone) { F.q[q.h.i] = null; if (q.l && q.l.on && q.l.hand === q.h) q.l.drop(); this.let(q, F, true); return; } if (two && q === b) { q.up = s.up; return; }
    if (!s.up) { if (!F.pulled(q) && !(two && F.pulled(b))) return; if (!this.start(s)) { F.lose(q); if (two) F.lose(b); H.noise('tick', null, 0.5); return; } } if (!q.up) { q.up = true; q.L = clamp(s.at.distanceTo(H.xr ? q.h.palm : H.eye), 3, 9); H.buzz(q.h, 1, 120); }
    // (where it's wanted; and with two on it, half way between them)
    const T = _r.copy(q.tx), tv = _b.copy(q.tv); if (two) { T.add(b.tx).multiplyScalar(0.5); tv.add(b.tv).multiplyScalar(0.5); } if (s.kind === 'car') this.car(q, s, T, tv, two, dt, F); else this.prop(q, s, T, tv, dt, F); F.feel(q, dt); if (two) { b.pull = q.pull; F.feel(b, dt); } }
  // (how hard it's pulled: _a)
  tug(q, s, T, tv, k, c, clear) { _a.subVectors(T, s.at).multiplyScalar(k); _a.x += (tv.x * 0.75 - s.v.x) * c; _a.y += (tv.y - s.v.y) * c + GR * 0.9; _a.z += (tv.z * 0.75 - s.v.z) * c; const e = this.H.eye, x = s.at.x - e.x, z = s.at.z - e.z, d = Math.hypot(x, z) || 1; if (d < clear) { _a.x += x / d * (clear - d) * 90; _a.z += z / d * (clear - d) * 90; } _a.clampLength(0, 120); q.pull = _a.length() * 0.9; return _a; }
  car(q, s, T, tv, two, dt, F) {
    const L = s.L, K = L.K, o = s.o, R = o.roll2, v = s.v, C = o.C, B = L.S; this.tug(q, s, T, tv, two ? 32 : 19, two ? 9.5 : 5, 3.3); v.addScaledVector(_a, dt); v.y -= GR * dt; v.clampLength(0, 19); const ax = _a.x, az = _a.z, x = o.x + v.x * dt, z = o.z + v.z * dt; o.up = R.up;
    if (K.into(o, x, z, o.ry) < 0.03) { o.x = x; o.z = z; } else { const sp = Math.hypot(v.x, v.z); if (sp > 4.5 && this.t > this.hitT) { this.hitT = this.t + 0.5; L.bang(o, sp); if (this.H.cars && sp > 6) this.H.cars.bang(_p.set(x, 0.7, z), 1.4, 0.4); this.H.buzz(q.h, 1, 130); } v.x *= -0.25; v.z *= -0.25; }
    let up = R.up + v.y * dt; if (up <= 0) { if (v.y < -4.2) this.slam(s, -v.y, F, q); v.y = v.y < -2.5 ? -v.y * 0.14 : 0; up = 0; const f = Math.exp(-dt * 5); v.x *= f; v.z *= f; } R.y = R.cy + up;
    if (two) { const a = this.across(F), d = turn(a - s.a); s.a = a; o.ry = turn(o.ry + d); s.yw = 0; } else { s.yw += (Math.sin(this.t * 0.6) * 0.5 * Math.min(1, up) - s.yw * 0.9) * dt; o.ry = turn(o.ry + s.yw * dt); }
    // (how it hangs: its nose and its side go the way the cord's pulling)
    { const k = 1 - Math.exp(-(two ? 8 : 4.5) * dt), S = Math.sin(o.ry), c = Math.cos(o.ry), m = Math.min(1, up * 1.5), g = two ? 0.012 : 0.028; R.a = turn(R.a); R.a += (clamp((ax * c - az * S) * -g, -0.55, 0.55) * m + Math.sin(this.t * 1.7) * 0.03 * m - R.a) * k; R.p += (clamp((ax * S + az * c) * g, -0.45, 0.45) * m + Math.sin(this.t * 1.3) * 0.03 * m - R.p) * k; }
    const f = B.floor(o.x, o.z); s.at.set(o.x, f + R.up + (C.H || 1.5) * 0.98, o.z); s.x.set(o.x, f + R.up, o.z); L.put(o); L.shoo(o, dt); }
  // smashed into the ground
  slam(s, v, F, q) {
    const H = this.H, L = s.L, k = clamp(v / 11, 0.4, 1.3), o = s.o, at = V(); if (o) { at.set(o.x, L.S.floor(o.x, o.z), o.z); L.bang(o, v * 1.2); if (L.K.alarms) L.K.alarms.start(o, 6); if (H.cars && v > 6) { const r = Math.random() * 6.28; for (let i = 0; i < (v > 10 ? 3 : 2); i++) H.cars.dent(o, Math.sin(r + i * 2.1), Math.cos(r + i * 2.1), k); H.cars.bang(_p.copy(at).setY(at.y + 0.6), 3.4, 0.55 * k, null, 0.35, H.cars.of && H.cars.of.get(o) || null); } } else at.copy(s.x).setY(H.body.floor(s.x.x, s.x.z));
    H.noise('thump', at, 1); H.noise('boom', at, 0.5 * k); if (H.fx) { H.fx.ring(_p.copy(at).setY(at.y + 0.12), UP, (o ? 3.2 : 1.5) * k, '#fff4d8', 0.4, 0.6); H.fx.dust(_p, o ? 10 : 5, 0.9); } for (const h of H.hands) if (!H.xr || F.q[h.i] && F.q[h.i].s === s) H.buzz(h, 1, 180); this.slams++;
    const P = H.raid.now, r = o ? 2.7 : 1.3; if (P) for (const M of P.R.L) { const f = M.f; if (!f.alive || M.st === 'leave' || M.st === 'held' || F.has(M)) continue; P.R.mid(M, _p).sub(at); if (Math.hypot(_p.x, _p.z) < r + Math.min(1.2, M.K.r * 0.5) && _p.y < 3.4) P.punch(f, 'torso', P.R.mid(M, V()), _p.setY(0.4).normalize().clone(), v > 6 ? 9 : 1.7); }
    if (H.folk && v > 5) H.folk.hit(_p.copy(at).setY(at.y + 0.8).clone(), null, 'stomp', k, { r: r + 1.2 }); }
  // a lamp post, a bin, a bench: stiff, and it hangs from its top
  prop(q, s, T, tv, dt, F) {
    const I = s.I, v = s.v, B = this.H.body, half = s.half; _p.copy(UP).applyQuaternion(s.q); _d.copy(_p).multiplyScalar(half * 0.85); s.at.addVectors(s.x, _d); _c.copy(v); _b.copy(tv); v.add(_p.crossVectors(s.w, _d)); this.tug(q, s, T, _b, 38, 5.5, 1.7); v.copy(_c); _c.crossVectors(_d, _a).multiplyScalar(dt / Math.max(0.12, half * half * 0.42)); s.w.add(_c).multiplyScalar(Math.exp(-dt * 1.8)).clampLength(0, 9); v.addScaledVector(_a, dt); v.y -= GR * dt; v.clampLength(0, 22);
    const l = v.length(); if (l > 1.5) { const y = B.ray(s.x, _d.copy(v).divideScalar(l), l * dt + 0.35, HIT); if (y && y.what !== 'leaves' && y.what !== 'ground') { const n = -(v.x * y.nx + v.y * y.ny + v.z * y.nz); if (n > 0) { v.x += y.nx * n * 1.4; v.y += y.ny * n * 1.4; v.z += y.nz * n * 1.4; if (n > 4 && this.t > this.hitT) { this.hitT = this.t + 0.4; this.H.noise('clank', s.x, 1); this.H.noise('thump', s.x, 0.7); this.H.buzz(q.h, 0.9, 90); if (y.what === 'car' && this.H.cars) this.H.cars.bang(_p.copy(s.x), 1.2, 0.3); } } } }
    s.x.addScaledVector(v, dt); _q.set(s.w.x * dt / 2, s.w.y * dt / 2, s.w.z * dt / 2, 0).multiply(s.q); s.q.set(s.q.x + _q.x, s.q.y + _q.y, s.q.z + _q.z, s.q.w + _q.w).normalize(); _p.copy(UP).applyQuaternion(s.q); const low = B.floor(s.x.x, s.x.z) + Math.abs(_p.y) * half + 0.08; if (s.x.y < low) { s.x.y = low; if (v.y < -4.2) this.slam(s, -v.y, F, q); if (v.y < 0) v.y *= -0.15; const f = Math.exp(-dt * 5); v.x *= f; v.z *= f; }
    I.o.position.copy(s.x); I.o.quaternion.copy(s.q).multiply(I.q0); s.L.K.over.draw(I.m); }
  // knocked into by something else on a line
  knock(q, v) { const s = q.s; if (s && s.up && s.kind === 'car') { s.L.bang(s.o, v); if (this.H.cars && v > 5) this.H.cars.dent(s.o, Math.random() - 0.5, Math.random() - 0.5, clamp(v / 12, 0.3, 1)); } }

  // ---------------------------------------------------------------- let go of: thrown, or put down. (With another line still on it, it isn't)
  let(q, F, quiet = false) {
    const s = q.s, other = F.q[1 - q.h.i]; if (!s || other && other.s === s && !quiet) { if (other) other.L = clamp(s.at.distanceTo(this.H.xr ? other.h.palm : this.H.eye), 3, 9); return; } if (!s.up || s.gone) return; s.up = false; s.gone = true; const H = this.H, L = s.L, down = s.v.y < -4 && -s.v.y > Math.hypot(s.v.x, s.v.z), sp = quiet || down ? 0 : F.off3(q, s.kind === 'car' ? 7 : 8, s.kind === 'car' ? 15 : 18); if (sp) _a.copy(F.goes); else { _a.copy(s.v); if (quiet) _a.multiplyScalar(0.3); } H.lit('parcel', false); if (sp) { H.noise('twang', s.at, 1); H.buzz(q.h, 1, 160); H.did('throw'); }
    if (s.kind === 'car') { const w = L.L.find(e => e.o === s.o); if (!w) return; w.held = false; if (!sp && !down && s.o.roll2.up < 0.35) { w.t = 0; w.lay = true; w.vy = 0; } else if (L.toss(s.o, V().copy(_a), sp > 9)) { if (sp) L.say('car.throw', s.o); else { s.o.roll2.w = 0; } } return; }
    const P = L.props, xr = L.xr; if (P.it) P.let(null, null); P.it = s.I; _a.x /= xr ? 3.6 : 1.15; _a.z /= xr ? 3.6 : 1.15; _a.y /= xr ? 1.8 : 1.1; if (sp) { const l = Math.hypot(_a.x, _a.y, _a.z); if (l < 1.5) _a.multiplyScalar(1.5 / Math.max(l, 0.1)); } P.let(null, sp ? _a : null); }
  off() { this.slams = 0; }
}
