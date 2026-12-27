// HANGING ON BY HIS ARMS (tinsel_ride.js): right up at the helicopter, a hand to one of its skids or the edge of its floor, squeeze the grip, and he's got hold of the machine itself. The line's done with.
//   In the headset   as long as either hand has hold he's on it: pull and he pulls himself up, put the other hand further along and he's moved along. Let go with both and he drops. The trigger of a hand that's free fires a new line. One hard yank
//                    down and it's had it, the same as from the line
//   On a screen      keep the stick forwards at the top of the line and he takes hold by himself. Left and right moves him along, JUMP drops him, SWING is a new line, YANK's a yank
// He's on a spring under his hands, so he goes where they put him, and sways a bit after the machine as it banks. A jet's got nothing to hold
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _q = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, REACH = 0.36;
const BARS = [{ x: 0.99, y: -1.66, z0: -1.2, z1: 1.55, id: 'skid' }, { x: 0.74, y: -0.96, z0: -0.85, z1: 0.65, id: '' }];      // (as the machine's measured: a skid, and the edge of the floor under the door, on either side)

export class Bar {
  constructor(H, T) { this.H = H; this.T = T; this.on = [false, false]; this.at = [V(), V()]; this.w = [V(), V()]; this.o = [V(), V()]; this.hit = V(); this.n = 0; this.k = 0; this.s = V(); this.sv = V(); this.pv = V(); this.sgn = 1; }
  off() { this.free(); }
  free() { this.on[0] = this.on[1] = false; this.n = 0; this.k = 0; this.s.set(0, 0, 0); this.sv.set(0, 0, 0); }
  // is that hand on something there is to hold?
  find(h) { const R = this.T.ride, f = R.f, A = R.air; if (!f || !A || f.kind !== 'heli') return false; const p = _a.subVectors(h.palm, f.pos).applyQuaternion(_q.copy(f.q).invert()); let bd = REACH; for (const b of BARS) for (const k of [-1, 1]) { if (b.id && !A.on(f, b.id + (k > 0 ? 'L' : 'R'))) continue; const z = clamp(p.z, b.z0, b.z1), d = Math.hypot(p.x - b.x * k, p.y - b.y, p.z - z); if (d < bd) { bd = d; this.hit.set(b.x * k, b.y, z); } } return bd < REACH; }
  press(h) {
    const R = this.T.ride; if (!R.on || !this.H.xr) return false; if (!this.find(h)) { if (!this.n) return false; this.H.buzz(h, 0.15, 20); return true; }
    this.at[h.i].copy(this.hit); R.air.at(R.f, this.hit, this.w[h.i]); this.o[h.i].subVectors(h.palm, this.T.B.pos); this.on[h.i] = true; if (!this.n) this.begin(); this.count(); this.H.buzz(h, 0.9, 45); this.T.sound.clank(0.5); this.H.did('hang'); return true; }
  count() { this.n = +this.on[0] + +this.on[1]; }
  // his weight's on his arms: the line goes
  begin() { const T = this.T, R = T.ride, l = R.line; T.grip.free(); if (l) l.drop(); if (R.h && T.cur[R.h.i] === l) T.cur[R.h.i] = null; R.line = R.h = null; R.reel = 0; R.W.set(0, 0, 0); this.k = 0; this.pv.copy(R.f.vel); this.H.lit('reel', false); this.H.lit('swing', false); }
  release(h, k) { if (!this.n || !this.on[h.i]) return false; if (k !== 'grip') return true; this.on[h.i] = false; this.count(); if (!this.n) this.T.ride.let('drop'); return true; }
  // on a screen, at the top of the line: both hands, by himself
  both() { const R = this.T.ride, f = R.f, L = this.H.look, k = Math.sign(R.p.x), z = clamp(R.p.z, -0.9, 1.2); _a.set(0, 0, 1).applyQuaternion(f.q); this.sgn = -L.z * _a.x + L.x * _a.z < 0 ? -1 : 1; for (let i = 0; i < 2; i++) { this.at[i].set(R.p.x, k ? -1.66 : -0.98, z + (i ? 0.2 : -0.2) * this.sgn); R.air.at(f, this.at[i], this.w[i]); this.on[i] = true; } this.begin(); this.count(); this.T.sound.clank(0.5); this.H.did('hang'); this.update(1 / 72); }

  // once a picture, after the machine's moved and his hands with him
  update(dt) {
    const H = this.H, T = this.T, R = T.ride, f = R.f, A = R.air, B = T.B; for (const h of H.hands) { const i = h.i; if (!this.on[i]) continue; const y = this.at[i].y; if (y < -1.5 && !A.on(f, 'skid' + (this.at[i].x > 0 ? 'L' : 'R'))) this.at[i].set(this.at[i].x * 0.75, -0.96, clamp(this.at[i].z, -0.85, 0.65)); if (H.xr) { if (!h.here) { this.on[i] = false; this.count(); continue; } this.o[i].subVectors(h.palm, B.pos); } }
    if (!this.n) { R.let('drop'); return; }
    if (!H.xr) { const s = H.stick.x, l = Math.hypot(H.look.x, H.look.z) || 1, fx = H.look.x / l, fz = H.look.z / l, m = Math.abs(s) > 0.3 ? s * 0.8 * dt * this.sgn : 0; T.climbs = m ? Math.sign(s) : 0; const a = Math.min(this.at[0].z, this.at[1].z), b = Math.max(this.at[0].z, this.at[1].z); if (a + m > -1.2 && b + m < 1.55) for (const q of this.at) q.z += m; for (let i = 0; i < 2; i++) { const x = i ? 0.2 : -0.2; this.o[i].set(-fz * x + fx * 0.1, B.eyeUp + 0.4, fx * x + fz * 0.1); } }
    for (let i = 0; i < 2; i++) if (this.on[i]) A.at(f, this.at[i], this.w[i]);
    // (his body's behind it when it goes, and swings on when it stops)
    const n = dt > 0.02 ? 2 : 1, h = dt / n, most = H.xr ? 0.07 : 0.24, ax = clamp((f.vel.x - this.pv.x) / Math.max(dt, 1e-3), -9, 9), az = clamp((f.vel.z - this.pv.z) / Math.max(dt, 1e-3), -9, 9), s = this.s, v = this.sv; this.pv.copy(f.vel); for (let i = 0; i < n; i++) { v.x += (-ax * 0.8 - s.x * 13 - v.x * 1.1) * h; v.z += (-az * 0.8 - s.z * 13 - v.z * 1.1) * h; s.x += v.x * h; s.z += v.z * h; } const L = Math.hypot(s.x, s.z); if (L > most) { s.multiplyScalar(most / L); v.multiplyScalar(0.8); } }
  // each little step of him
  step(P, v, dt) {
    const f = this.T.ride.f, w = f.vel; this.k = Math.min(1, this.k + dt / 0.45); _a.set(0, 0, 0); for (let i = 0; i < 2; i++) if (this.on[i]) { this.w[i].addScaledVector(w, dt); _a.add(this.w[i]).sub(this.o[i]); } _a.divideScalar(this.n || 1).add(this.s).sub(P);
    const o = 5 + 12 * this.k; _a.multiplyScalar(o * o).addScaledVector(_b.subVectors(w, v), 1.7 * o); const m = _a.length(); if (m > 70) _a.multiplyScalar(70 / m); v.addScaledVector(_a, dt); this.T.ride.r = this.T.ride.L = 0.95; }
}
