// UP THE WALLS (tinsel.js): his gloves grip. Out of doors, on any wall, the edge of any roof, a tree trunk or a lamp post.
//   In the headset   put a hand on the wall and squeeze the grip, and it's stuck there: pull yourself up by it, then the other one, hand over hand. Pull down hard and let go of both and up you fly
//   On a screen      just keep walking at the wall and up you go. Back is down, and jumping kicks you off it. Let go of the stick and off you come (unless your finger's on ZIP). Flying into one, you never stick to it without ZIP
//   At the top       within reach of the edge he hops over it by himself, and he's stood on the roof
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _d = V(), clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const REACH = 0.32, FASTEST = 7.5, UP = 3, HOP = 0.6;      // (how near a hand's got to be to it; how fast you can pull yourself along; how fast up it on a screen; how long getting over the edge takes)

export class Climb {
  constructor(H, T) { this.H = H; this.T = T; this.B = H.body; this.holds = [null, null]; this.pts = [V(), V()]; this.n = V(); this.v = V(); this.throw = V(); this.flat = null; this.pushT = 0; this.lookT = 0; this.stuck = 0; this.hop = null; this.hang = null; this.quiet = 0; this.hit = {}; this.lastY = 0; }
  get on() { return !!(this.holds[0] || this.holds[1] || this.flat || this.hop || this.hang); }
  get out() { const R = this.H.g.room, P = this.B.pos; return !(R.indoors && R.indoors(P.x, P.z) && P.y - this.B.floor(P.x, P.z) < 2.6); }
  good(q) { return !!q && q.what !== 'ground' && q.what !== 'leaves' && q.y > this.B.floor(q.x, q.z) + 0.35; }

  // how high the roof is right over that spot, if it's under the eaves of one of the park's homes (else 0)
  eaves(x, y, z) { const T = this.B.tops; if (!T || !T.P) return 0; const h = T.at(x, z); return T.what === 'home' && h > y + 0.05 ? h : 0; }
  // the wall that way. (Out in the park a home's known by how high it is from above, and its roof sticks out past its walls: so stood at the wall you'd be inside it, as far as that goes, with nothing to hold. Its real walls are the ones that stop you walking: park_near.js)
  wall(from, dir, far) {
    const T = this.B.tops, P = T && T.P, o = this.hit; if (!P) return this.B.ray(from, dir, far, o); const under = this.eaves(from.x, from.y, from.z); let q = under ? null : this.B.ray(from, dir, far, o), best = q ? q.d : far; if (q && q.what === 'home' && Math.abs(q.ny) < 0.3 && this.eaves(q.x + dir.x * 0.1, q.y + 0.4, q.z + dir.z * 0.1)) { q = null; best = far; }
    for (const b of P.stops.at(from.x, from.z)) { if (b.floor || b.steps || b.car) continue; const dx = from.x - b.x, dz = from.z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c, du = dir.x * b.c - dir.z * b.s, dv = dir.x * b.s + dir.z * b.c;
      const ua = Math.abs(du) < 1e-5 ? (u > b.x0 && u < b.x1 ? -1e9 : 1e9) : ((du > 0 ? b.x0 : b.x1) - u) / du, ub = Math.abs(du) < 1e-5 ? 1e9 : ((du > 0 ? b.x1 : b.x0) - u) / du, va = Math.abs(dv) < 1e-5 ? (v > b.z0 && v < b.z1 ? -1e9 : 1e9) : ((dv > 0 ? b.z0 : b.z1) - v) / dv, vb = Math.abs(dv) < 1e-5 ? 1e9 : ((dv > 0 ? b.z1 : b.z0) - v) / dv, d = Math.max(ua, va); const e = Math.min(ub, vb); if (d < -0.25 || e < 0.02 || d > best || d > e) continue;
      const x = from.x + dir.x * d, y = from.y + dir.y * d, z = from.z + dir.z * d; if (y < b.base || (y > b.y1 && !(b.home && b.y1 > 1.9 && this.eaves(x + dir.x * 0.1, y + 0.1, z + dir.z * 0.1)))) continue; best = d; q = o; o.d = Math.max(0, d); o.x = x; o.y = y; o.z = z; o.ny = 0; o.tree = null; o.what = b.home ? 'home' : 'wall'; if (ua > va) { const k = du > 0 ? -1 : 1; o.nx = k * b.c; o.nz = -k * b.s; } else { const k = dv > 0 ? -1 : 1; o.nx = k * b.s; o.nz = k * b.c; } }
    return q; }

  // is that hand on something? (from your eyes out to it, so that a hand that's gone in a little way still counts; then the way its palm faces)
  grab(h) {
    if (!this.H.xr || !this.out) return false; const e = this.H.eye; _d.subVectors(h.palm, e); const l = _d.length(); if (l < 0.05) return false; let q = this.wall(e, _d.divideScalar(l), l + REACH); if (!this.good(q)) { _a.copy(h.palm).addScaledVector(h.face, -0.12); q = this.wall(_a, h.face, 0.12 + REACH); }
    if (!this.good(q)) { const p = h.palm, y = this.eaves(p.x, p.y - 0.3, p.z); if (!y || p.y < y - 0.45) return false; q = this.hit; q.nx = q.nz = 0; q.ny = 1; }      // (or up under the edge of the roof: he's got hold of the gutter)
    this.take(h, q); return true; }
  // (he felt for the wall and didn't quite get to it, or squeezed once more as he went over the top: nothing, and not off along a rope to somebody's roof)
  missed(h) { if (!this.H.xr) return false; if (this.holds[0] || this.holds[1] || this.hop || this.T.t < this.quiet) return true; if (!this.out || h.aim.y > 0.4) return false; const e = this.H.eye; _d.subVectors(h.palm, e); const l = _d.length(); return l > 0.05 && this.good(this.wall(e, _d.divideScalar(l), l + 0.7)); }
  take(h, q) { if (Math.abs(q.ny) < 0.75) this.n.set(q.nx, 0, q.nz).normalize(); else if (!this.on) this.n.set(-this.H.look.x, 0, -this.H.look.z).normalize(); if (!this.on) { this.throw.set(0, 0, 0); this.stuck = 0; } this.holds[h.i] = this.pts[h.i].copy(h.palm); this.hop = this.hang = null; this.T.stopRopes(); this.H.buzz(h, 0.7, 30); this.H.noise('tick', h.palm, 0.7); this.H.did('climb'); this.H.lit('climb', true); }
  drop(h) {
    // (he'd come to it along a line, and that's him let go: off he comes)
    if (this.hang && this.hang.h === h || this.flat && this.flat.h === h) { if (this.flat && this.pushing) { this.flat.h = null; return true; } const n = this.n; this.free(); this.T.carry(_a.set(n.x * 1.8, 0.5, n.z * 1.8)); return true; }
    if (!this.holds[h.i]) return false; this.holds[h.i] = null; if (!this.holds[0] && !this.holds[1]) { this.H.lit('climb', false); if (!this.edge(1.5)) { this.T.carry(_a.copy(this.throw).set(clamp(this.throw.x, -5, 5), clamp(this.throw.y, -3, 7.5), clamp(this.throw.z, -5, 5))); } } return true; }
  // just come to a wall along a rope, and still squeezing (or with his finger on ZIP): he's on it by his feet and one hand for as long as he does, or till you take hold of it yourself (on a screen, till you walk up it)
  perch(nx, nz, h) { this.free(); this.n.set(nx, 0, nz).normalize(); this.v.set(0, 0, 0); this.throw.set(0, 0, 0); this.stuck = 0; if (this.H.xr) this.hang = { h }; else this.flat = { t: 0, low: 0, y: this.B.pos.y, h, idle: 0 }; this.T.lift(); this.H.lit('climb', true); }
  free() { this.holds[0] = this.holds[1] = null; this.flat = null; this.hop = null; this.hang = null; this.H.lit('climb', false); }
  // off it with a kick
  kick() { if (!this.on || this.hop) return false; const n = this.n; this.free(); this.T.carry(_a.set(n.x * 4.6, 5.2, n.z * 4.6)); return true; }

  // the top of it, if it's near enough to hop up on
  edge(reach) {
    const B = this.B, P = B.pos, n = this.n; for (const inn of [0.75, 1.05]) { const x = P.x - n.x * inn, z = P.z - n.z * inn; let y = B.top(x, z); _a.set(x, P.y + reach + 1.1, z); const q = B.ray(_a, _b.set(0, -1, 0), reach + 1.6, this.hit); if (q && q.ny > 0.45 && q.what !== 'ground') y = Math.max(y > P.y + reach ? -99 : y, q.y); const up = y - P.y; if (up > reach || up < 0.12) continue;
      if (B.ray(_a.set(x, y + 0.3, z), _b.set(0, 1, 0), 1.5, this.hit)) continue; this.holds[0] = this.holds[1] = this.flat = this.hang = null; let out = 0; if (this.eaves(P.x, P.y + 0.5, P.z)) for (out = 0.1; out < 1.4 && this.eaves(P.x + n.x * out, P.y + 0.5, P.z + n.z * out);) out += 0.1; this.hop = { x0: P.x, y0: P.y, z0: P.z, x1: x, y1: y, z1: z, t: 0, o: out ? out + 0.25 : 0, T: HOP + up * 0.12 + out * 0.4 };      // (out: he's under the eaves, so it's out past the gutter first)
      this.T.lift(); this.H.noise('whoosh', null, 0.35); return true; } return false; }

  // each little step (tinsel.js step)
  step(P, v, dt) { const Z = this.hop; if (Z) { Z.t += dt; const e = clamp(Z.t / Z.T, 0, 1), W = Z.o, u = W ? ease((e - 0.14) / 0.56) : ease(e * 1.45), k = W ? ease((e - 0.56) / 0.44) : ease((e - 0.32) / 0.68), o = W ? ease(e / 0.34) * (1 - k) * W : Math.sin(Math.min(1, e * 1.6) * Math.PI) * 0.22; P.set(Z.x0 + (Z.x1 - Z.x0) * k + this.n.x * o, Z.y0 + (Z.y1 + 0.03 - Z.y0) * u, Z.z0 + (Z.z1 - Z.z0) * k + this.n.z * o); v.set(0, 0, 0); if (e >= 1) { this.hop = null; this.quiet = this.T.t + 0.6; v.set(-this.n.x * 2, -0.4, -this.n.z * 2); this.H.lit('climb', false); } return; } v.copy(this.v); }

  update(dt) {
    const H = this.H, B = this.B, S = H.stick; if (this.hop) return; const a = this.holds[0], b = this.holds[1];
    if (a || b) {
      _d.set(0, 0, 0); let n = 0; for (let i = 0; i < 2; i++) if (this.holds[i]) { _d.add(this.holds[i]).sub(H.hands[i].palm); n++; } _d.divideScalar(n); const far = _d.length();
      if (far > 0.85) { for (const h of H.hands) this.holds[h.i] = null; H.lit('climb', false); this.T.carry(_a.set(0, 0, 0)); return; }      // (he can't get any nearer: his hand comes off)
      this.v.copy(_d).divideScalar(Math.max(dt, 1 / 90)); if (this.v.length() > FASTEST) this.v.setLength(FASTEST); this.throw.lerp(this.v, Math.min(1, dt * 16)); if (!B.own && _d.y > 0.012) this.T.lift();
      // (pulling up, and there's an eave in the way or the edge is by his waist: over he hops)
      this.stuck = _d.y > 0.13 ? this.stuck + dt : 0; if (this.stuck > 0.12 || (this.throw.y > 0.5 && H.eye.y - 0.75 > Math.max(a ? a.y : -9, b ? b.y : -9))) { if (this.edge(this.stuck > 0.12 ? 2.1 : 1.5)) return; } return; }
    if (this.hang) { this.v.set(0, 0, 0); if (!this.T.held(this.hang.h)) { this.drop(this.hang.h); return; } if (B.pos.y < B.floor(B.pos.x, B.pos.z) + 0.06) { this.hang = null; H.lit('climb', false); this.T.carry(_a.set(this.n.x, 0, this.n.z)); } return; }
    if (H.xr) return; if (!B.own) B.steer(_d); const l = Math.hypot(H.look.x, H.look.z) || 1, fx = H.look.x / l, fz = H.look.z / l, sx = -fz * S.x - fx * S.z, sz = fx * S.x - fz * S.z, m = Math.hypot(sx, sz), F = this.flat;
    this.pushing = m > 0.2; if (!F) { if (m < 0.6 || !this.out || this.T.busy || (this.T.flying && !this.T.zipOn)) { this.pushT = 0; return; } if ((this.lookT -= dt) > 0) { if (this.pushT) this.pushT += dt; return; } this.lookT = 0.08; _a.set(B.pos.x, B.pos.y + 1, B.pos.z); const q = this.wall(_a, _b.set(sx / m, 0, sz / m), 0.62); if (!this.good(q) || Math.abs(q.ny) > 0.6 || (q.nx * sx + q.nz * sz) / m > -0.6) { this.pushT = 0; return; } _a.y = B.pos.y + 1.7; if (B.grounded && !this.wall(_a, _b, 0.9)) { this.pushT = 0; return; } this.pushT += dt; if (this.pushT < (B.grounded ? 0.32 : 0.02)) return; this.wall(_a, _b, 0.9); this.n.set(this.hit.nx, 0, this.hit.nz).normalize(); this.flat = { t: 0, low: 0, y: B.pos.y, h: null, idle: 0 }; this.v.set(0, clamp(B.vel.y, 0, 3), 0); this.stuck = 0; this.T.stopRopes(); H.did('climb'); H.lit('climb', true); H.noise('tick', null, 0.7); this.T.lift(); return; }
    // (up it, along it, or gently down; and he feels for the wall as he goes)
    F.t += dt; const n = this.n, up = -(sx * n.x + sz * n.z), side = sx * -n.z + sz * n.x, vy = m < 0.2 ? 0 : up * UP; F.idle = m < 0.2 && !F.h && !this.T.zipOn ? F.idle + dt : 0; if (F.idle > 0.3) { this.free(); this.T.carry(_a.set(n.x * 1.8, 0.5, n.z * 1.8)); return; } _d.set(-n.z * side * 2 - n.x * 0.5, vy, n.x * side * 2 - n.z * 0.5); this.v.lerp(_d, Math.min(1, dt * 9)); if (F.t > 0.4 && B.pos.y < B.floor(B.pos.x, B.pos.z) + 0.06 && vy <= 0) { this.flat = null; H.lit('climb', false); this.T.carry(_a.set(n.x, 0, n.z)); return; }
    this.stuck = vy > 1 && B.pos.y - F.y < vy * dt * 0.3 ? this.stuck + dt : 0; F.y = B.pos.y; if ((this.lookT -= dt) > 0 && this.stuck < 0.15) return; this.lookT = 0.07; F.step = !F.step; if (F.step && vy > 0.5) H.noise('tick', null, 0.25); _a.set(B.pos.x, B.pos.y + 1.1, B.pos.z); const q = this.wall(_a, _b.set(-n.x, 0, -n.z), 0.75); if (q && Math.abs(q.ny) < 0.6) { _d.set(q.nx, 0, q.nz).normalize(); n.lerp(_d, 0.5).normalize(); }
    if (vy > 0 && (!q || this.stuck > 0.15 || q.ny > 0.6)) { if (this.edge(this.stuck > 0.15 ? 2.1 : 1.5)) return; if (!q) F.low += 0.07; } else F.low = q ? 0 : F.low + 0.07; if (F.low > 0.25) { this.flat = null; H.lit('climb', false); this.T.carry(_a.set(0, vy > 0 ? 3 : 0, 0)); } }
}
