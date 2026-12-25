// THE REST OF VANISHING (snow.js): a thing from across the room that's suddenly in his hand, and a snowstorm in a room that puts everything back where it lives.
import * as THREE from 'three';
import { thing, where, carry, give } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _q = new THREE.Quaternion(), UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, rnd = (a, b) => a + Math.random() * (b - a);
const BLOW = 3.4, FAR = 13;      // (how long the storm blows, and how far off it still tidies)

export class More {
  constructor(H, S) { this.H = H; this.S = S; this.blow = null; this.jobs = []; }
  off() { if (this.blow) this.calm(); for (const j of this.jobs) give(this.H, j.q, j.h, false); this.jobs = []; }

  // ---------------------------------------------------------------- gone from there, and in his hand
  steal(q, h) { where(q, _a); this.S.smoke.puff2(_a); this.H.noise('pop', _a, 0.8); this.H.buzz(h, 0.4, 40); this.jobs.push({ q, h, t: 0 }); carry(q, _a.setY(_a.y - 40)); this.H.did('steal'); return true; }
  // ---------------------------------------------------------------- the storm: all round the room, and everything's back where it lives
  storm() {
    const H = this.H, L = H.g.loose, e = H.eye; if (this.blow) return false; const back = []; if (L) for (const q of L.list) { if (q.heldBy || q === L.held || !q.home || q.keepsake || !q.restQ) continue; L.centreOf(q, _a); if (_a.distanceTo(q.home) < 0.12 && Math.abs(q.mesh.quaternion.dot(q.restQ)) > 0.995 || Math.hypot(q.home.x - e.x, q.home.z - e.z) > FAR && Math.hypot(_a.x - e.x, _a.z - e.z) > FAR) continue; L.flying.delete(q); q.vel = q.spin = null; back.push({ q, p: _a.clone(), r: q.mesh.quaternion.clone(), a: rnd(0, 6.28), k: rnd(0.25, 0.6), w: rnd(0, 0.5) }); }
    this.blow = { t: 0, back, hum: H.hum ? H.hum('wind') : null }; H.noise('whoosh', null, 1); H.did('storm'); for (const h of H.hands) H.buzz(h, 0.5, 160); return true; }
  calm() { const w = this.blow, L = this.H.g.loose; this.blow = null; if (w.hum) w.hum.stop(); for (const o of w.back) this.home(L, o.q); }
  home(L, q) { L.place(q, q.home, q.restQ); q.vel = q.spin = null; q.let = false; L.flying.delete(q); }
  blowing(dt) {
    const w = this.blow, L = this.H.g.loose, e = this.H.eye, K = this.S.smoke; w.t += dt; const T = w.t / BLOW, k = Math.sin(Math.PI * clamp(T, 0, 1)); if (w.hum) w.hum.set(k); w.n = (w.n || 0) + dt * 150 * k; while (w.n > 1) { w.n--; const a = rnd(0, 6.283), r = rnd(0.8, 3.6), y = this.H.body.pos.y + rnd(0.1, 2.2); K.one(e.x + Math.cos(a) * r, y, e.z + Math.sin(a) * r, -Math.sin(a) * rnd(4, 9), rnd(-0.6, 1.4), Math.cos(a) * rnd(4, 9), rnd(0.7, 1.5), rnd(0.02, 0.055), rnd(0.02, 0.055), 1); if (Math.random() < 0.06) K.one(e.x + Math.cos(a) * (r + 0.6), y, e.z + Math.sin(a) * (r + 0.6), -Math.sin(a) * 4, 0.2, Math.cos(a) * 4, 0.9, 0.2, 0.7, 0); }
    for (let i = w.back.length - 1; i >= 0; i--) { const o = w.back[i], q = o.q, u = clamp((w.t - 0.25 - o.w) / 1.9, 0, 1), s = ease(u); if (q.heldBy || q === L.held) { w.back.splice(i, 1); continue; } _a.lerpVectors(o.p, q.home, s); const b = Math.sin(Math.PI * u), a = o.a + u * 9; _a.x += Math.cos(a) * o.k * b; _a.z += Math.sin(a) * o.k * b; _a.y += b * 0.8; _q.copy(o.r).slerp(q.restQ, s); if (b > 0.02) _q.premultiply(_r.setFromAxisAngle(UP, (1 - s) * u * 7)); L.place(q, _a, _q); if (u >= 1) { this.home(L, q); w.back.splice(i, 1); } }
    if (w.t >= BLOW) { this.calm(); this.H.noise('chime', null, 0.9); } }

  update(dt) { for (let i = this.jobs.length - 1; i >= 0; i--) { const j = this.jobs[i]; j.t += dt; if (j.t < 0.22) { carry(j.q, _a.copy(j.h.palm).setY(-40)); continue; } this.jobs.splice(i, 1); carry(j.q, _a.copy(j.h.palm)); this.S.smoke.billows(_a, 5, 0.4, 0.7); this.S.smoke.flakes(_a, 12, 0.06, 0.4); give(this.H, j.q, j.h, !this.H.xr || j.h.grip || j.h.trigger); this.H.buzz(j.h, 0.7, 40); this.H.noise('pop', _a, 0.5); } if (this.blow) this.blowing(dt); }
}
const _r = new THREE.Quaternion();
