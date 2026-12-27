// THE CATAPULT (tinsel.js): a line from each hand, both of them caught, and pull.
//   In the headset   one trigger, then the other, and keep them both held: he's on the second, and the first's still in his other hand. Pull both hands back towards him, or cross his arms to fire them and then uncross them, and he's shot forwards
//                    between the two, as quick as the pull was hard. Let go of the first and it's only an ordinary swing on the second, as ever; let go of the second and he's back on the first
//   On a screen      while he's swinging, tap jump: the other hand fires one as well, and away he goes the way you're looking
// The push comes on over a couple of tenths of a second and it's his own speed from then on
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const PULL = 0.2, OPEN = 0.38, LONG = 0.26;      // (how far each hand's got to come back; how far apart they've got to come from crossed; how long he's being pulled, s)

export class Shot {
  constructor(H, T) { this.H = H; this.T = T; this.on = false; this.o = this.h = this.l = null; this.q = { x: 0, y: 0, z: 0, hx: 0, hz: -1, L: 0, low: 0, best: 0, G: 0, clear: 0 }; this.real = 0; this.hook = V(); this.d = [V(), V()]; this.out = [0, 0]; this.apart = 0; this.v = 0; this.t = -1; this.gone = false; this.to = V(); }
  off() { this.on = false; this.o = this.h = this.l = null; this.t = -1; }
  // a second line's about to go out, with the first still held: that one's kept
  keep(h) { const T = this.T, o = T.by, l = o && T.cur[o.i]; this.l = null; if (!this.H.xr || !o || o === h || !o.trigger || T.grip.n || !l || !l.on || this.t >= 0) return; const R = T.rope, q = this.q; q.x = R.x; q.y = R.y; q.z = R.z; q.hx = R.hx; q.hz = R.hz; q.L = R.L; q.low = R.low; this.real = T.real; this.hook.copy(T.hook); this.o = o; this.l = l; T.cur[o.i] = null; }
  pair(h) { if (!this.l) return; this.T.cur[this.o.i] = this.l; this.h = h; this.on = true; this.out[0] = this.out[1] = -9; this.apart = 9; this.v = 0; }
  loose(l, h) { const T = this.T; if (l && l.on) l.leave(T.B.vel, T.B.floor(l.end.x, l.end.z)); if (h && T.cur[h.i] === l) T.cur[h.i] = null; }
  stop() { if (this.on) { this.on = false; this.loose(this.l, this.o); } this.l = null; }
  release(h, k) {
    if (this.t >= 0) return true; if (!this.on || k !== 'trigger') return this.on; if (h === this.o) { this.stop(); return true; } if (h !== this.h) return false;
    const T = this.T, o = this.o, l = this.l; this.on = false; if (!l.on || !l.caught) { this.loose(l, o); return false; } T.let(true); T.keep.copy(T.B.vel); T.stand(); T.by = o; T.real = this.real; T.hook.copy(this.hook); T.rope.hold(T.at, T.keep, this.q); T.first = true; T.hy = o.palm.y - this.H.eye.y; T.hr = 0; T.lean.drawn = 0; this.H.lit('swing', true); this.l = null; return true; }

  update(dt) {
    const T = this.T, H = this.H; if (!this.on) return; if (T.by !== this.h || !this.l.on || !this.o.here) { this.stop(); return; } const a = this.l, b = T.cur[this.h.i]; if (!b || !b.caught || !a.caught) return;
    const e = H.eye, L = H.look, n = Math.hypot(L.x, L.z) || 1; let back = 9, sp = 0; for (let i = 0; i < 2; i++) { const h = i ? this.h : this.o, d = this.d[i].subVectors((i ? b : a).end, e).normalize(); const x = _a.subVectors(h.palm, e).dot(d); this.out[i] = Math.max(x, this.out[i] - 0.22 * dt); back = Math.min(back, this.out[i] - x); sp += Math.max(0, -h.vel.dot(d)) / 2; }
    // (how far apart his hands are, from the left one to the right: less than nothing is crossed)
    const w = (_a.subVectors(H.hands[1].palm, H.hands[0].palm).x * -L.z + _a.z * L.x) / n, was = this.apart; this.apart = Math.min(w, this.apart + 0.3 * dt); const open = was < 0.04 && w - this.apart > OPEN; if (w - was > 0.01) sp = Math.max(sp, (H.hands[0].vel.length() + H.hands[1].vel.length()) / 2);
    this.v = Math.max(sp, this.v * Math.exp(-dt * 5)); if ((back > PULL && this.v > 0.8) || (open && this.v > 0.7)) this.fire(clamp((this.v - 0.8) / 2.4, 0, 1)); }
  // k: how hard. Between the two of them, and always a bit up
  fire(k) { const H = this.H, d = _b.addVectors(this.d[0], this.d[1]); let l = Math.hypot(d.x, d.z); if (l < 0.5) { d.x += H.look.x; d.z += H.look.z; l = Math.hypot(d.x, d.z) || 1; } this.aim(d.x / l, d.z / l, clamp(Math.atan2(d.y, l), 0.2, 0.62), 17 + 16 * k); this.t = 0; }
  aim(x, z, up, v) { this.to.set(x * Math.cos(up), Math.sin(up), z * Math.cos(up)).multiplyScalar(v); this.gone = false; }
  // on a screen
  flat() {
    const T = this.T, H = this.H, h = T.by, l = h && T.cur[h.i]; if (H.xr || !l || !l.caught || this.t !== -1) return false; const o = H.hands[1 - h.i], L = H.look, n = Math.hypot(L.x, L.z) || 1, fx = L.x / n, fz = L.z / n, P = T.B.pos; _a.copy(l.end).sub(P); const s = -_a.x * fz + _a.z * fx, w = -s - (Math.abs(s) < 3 ? (h.i ? 3 : -3) : 0) - s; _a.x += -fz * w; _a.z += fx * w; _a.add(P); const m = T.shoot(o, _a); if (m) m.pop(_a);
    this.o = o; this.l = m; this.h = h; this.aim(fx, fz, clamp(Math.asin(clamp(L.y, -1, 1)), 0.22, 0.62), 26); this.t = -0.15; return true; }

  // each little step of it (tinsel.js step): true while he's being shot
  go(v, dt) {
    if (this.t === -1) return false; this.t += dt; if (this.t < 0) return false; const T = this.T, H = this.H; if (!this.gone) { this.gone = true; this.on = false; this.b = T.by ? T.cur[T.by.i] : null; T.by = null; T.grip.free(); T.rope.on = false; T.rope.kick = 0; T.flips = 0; T.lean.reel = T.lean.drawn = 0; H.lit('swing', false); H.lit('reel', false); H.noise('twang', null, 1); H.noise('whoosh', null, 0.9); T.sound.reel(false, 1.1, 14); for (const h of H.hands) H.buzz(h, 1, 160); H.did('shot'); }
    v.lerp(this.to, 1 - Math.exp(-dt * 27 * ease(this.t / 0.13 + 0.1))); if (this.t >= LONG) this.done(); return true; }
  done() { this.t = -1; this.loose(this.l, this.o); this.loose(this.b, this.h); this.l = this.b = null; }
}
