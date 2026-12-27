// HANDS ON THE CORD (tinsel.js): hand over hand, as on a real rope. Hanging from anything: a roof, the sky, a helicopter, a jet.
//   In the headset   squeeze the grip with a hand near the cord and it takes hold there. Pull it down and up he goes, as far as the hand went; then the other hand. Push it up and he lets himself down. As long as either of them has hold he can't
//                    fall, and nobody need hold the trigger. The hand that fired the line has the cord in it already: its own grip is hold of it too (trigger and grip together winds him in, as it always has). Squeezed away from the cord: winds him in
//                    BOTH hands on it as he swings: it hangs between the two of them, wanders less, and pulling with both goes quicker still
//   On a screen      look up and push the stick forwards (W): up the cord. Back, and he's down it. Under a helicopter just push it forwards
//   What a hand does goes in `haul` (metres of cord still to be taken in, or let out), and whatever he's hanging from (tinsel_rope.js, tinsel_ride.js) takes it from there over a moment, so nothing jumps.
//   G.press(h) a grip gone down: true, it was ours   G.release(h, k) a grip or a trigger come up: true, he's still got hold   G.n how many hands have   G.eat(dt) how much of the haul to do this step   G.free() all let go of
import * as THREE from 'three'; import { ropeMat } from './tinsel_look.js'; import { HOLD } from './tinsel_rope.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const REACH = 0.3, NEAR = 0.6, QUICK = 18, TAIL = 1.25;      // (how near the cord a hand's got to be; nearer than this he only just missed it; how soon he follows his hand; how much cord hangs down under his hands, m)

export class Grip {
  constructor(H, T) { this.H = H; this.T = T; this.on = [false, false]; this.was = [V(), V()]; this.n = 0; this.haul = 0; this.v = 0; this.calm = false; this.tight = 0; this.pump = 0; this.up = V().set(0, 1, 0); this.o = V(); this.ov = V(); this.pv = V(); this.low = V(); this.bits = []; this.shown = 0; }
  // (the cord between his two hands, and what hangs down under them. Made before he needs them)
  load(cord) { for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(cord, ropeMat()); m.name = i ? 'cord: under his hands' : 'cord: between his hands'; m.visible = false; m.frustumCulled = false; m.userData.live = true; m.raycast = () => {}; this.bits.push(m); } return this.bits; }
  off() { this.free(); for (const m of this.bits) m.visible = false; }
  dispose() { for (const m of this.bits) { m.removeFromParent(); m.material.dispose(); } this.bits.length = 0; }
  // what he's hanging on: the line, and the hand it belongs to
  get main() { return this.T.by || this.T.ride.h; }
  get line() { const T = this.T, l = T.by ? T.cur[T.by.i] : T.ride.on ? T.ride.line : null; return l && l.on ? l : null; }

  // how far that hand is off the cord (9: there isn't one)
  far(h) { const l = this.line, m = l && this.main; if (!m) return 9; if (m === h) return 0; if (!l.caught) return 9; const B = (l.hand || m).palm; _a.subVectors(l.end, B); const L = _a.length() || 1; _a.divideScalar(L); _b.subVectors(h.palm, B); const t = clamp(_b.dot(_a), 0, L - 0.05); let d = _b.addScaledVector(_a, -t).length(); const y = B.y - h.palm.y; if (y > 0 && y < 0.8) d = Math.min(d, Math.hypot(h.palm.x - B.x, h.palm.z - B.z)); return d; }
  press(h) {
    const T = this.T, S = T.lean, m = this.main, d = this.far(h); if (d > 8 && !(T.ride.on && m)) return false; if (d > 0.14 && !T.ride.on && T.climb.grab(h)) return true; const ride = T.ride.on;
    if (d > REACH) { if (!ride && d > NEAR) return false; this.wind(true); return true; }
    if (!this.n) { this.haul = this.v = 0; this.calm = false; } this.on[h.i] = true; this.n = +this.on[0] + +this.on[1]; if (m === h && h.trigger) this.wind(true); else if (!ride && T.B.vel.lengthSq() < 30) this.calm = true;
    this.H.buzz(h, 0.7, 30); this.H.noise('tick', h.palm, 0.7); if (m !== h) this.H.did('cord'); return true; }
  wind(on) { const T = this.T; if (T.ride.on) T.ride.reel = on ? 1 : 0; else T.lean.reel = on ? 1 : 0; this.H.lit('reel', on); }
  // something's come up. The line's let go of only when nothing's holding it: not his trigger, nor either grip
  release(h, k) {
    const m = this.main; if (!m || (k === 'grip' && !this.on[h.i])) return false; const o = this.H.hands[1 - h.i]; if (k === 'grip') { this.on[h.i] = false; this.n = +this.on[0] + +this.on[1]; this.wind(false); if (m !== h || h.trigger) return true; }
    else { if (m !== h) { if (this.on[h.i]) this.wind(false); return this.on[h.i]; } if (this.on[h.i]) { this.wind(false); return true; } }
    if (this.on[o.i]) { this.pass(m, o); return true; } if (k !== 'grip') return false; this.toss(); return true; }
  // the line's the other hand's now
  pass(m, o) { const T = this.T, l = this.line, old = T.cur[o.i]; if (!l) return; if (old && old !== l && old.on) old.drop(); T.cur[m.i] = null; T.cur[o.i] = l; l.hand = o; if (T.by) T.by = o; else T.ride.h = o; }
  // off he goes, with whatever his arms were doing in it as well
  toss() { const T = this.T, v = clamp(this.v, 0, 3.5); _c.copy(this.up).multiplyScalar(v); if (T.ride.on) T.ride.let(); else T.let(); if (v > 0.4) T.carry(_a.copy(T.B.vel).add(_c)); }
  free() { this.on[0] = this.on[1] = false; this.n = 0; this.haul = this.v = this.pump = 0; this.calm = false; }

  // so much of it this step (metres: more than nothing is up)
  eat(dt) { const q = clamp(this.haul * QUICK, -4.5, 8) * dt, k = Math.abs(q) > Math.abs(this.haul) ? this.haul : q; this.haul -= k; return k; }
  // every picture, after the hands
  update(dt) {
    const T = this.T, H = this.H, B = T.B, l = this.line, ride = T.ride.on; if (this.n && (!l || !H.xr)) this.free(); this.tight += ((this.n ? 1 : 0) - this.tight) * Math.min(1, dt * 5); this.pump = 0;
    if (this.n) {
      const u = this.up.copy(l.end); u.x -= B.pos.x; u.y -= B.pos.y + HOLD; u.z -= B.pos.z; u.normalize(); let pull = 0, all = 0, m = this.main; for (const h of H.hands) if (this.on[h.i] || (h === m && h.trigger)) { _c.subVectors(h.palm, H.eye).sub(this.was[h.i]); if (_c.lengthSq() < 0.09) { const d = -_c.dot(u); pull += d * Math.abs(d); all += Math.abs(d); } } pull = all > 1e-5 ? pull / all : 0; const both = this.n > 1 || (m.trigger && !this.on[m.i]);      // (whichever hand's doing the pulling's the one that counts)
      // (going along on a good swing a pull's worth more, and pushing the hand up for another go doesn't let any out. Slowly, it's hand over hand, as far as the hand goes and no more)
      const k = ride || this.calm ? 0 : ease((B.vel.length() - 6) / 8); this.v += (pull / Math.max(dt, 1e-3) - this.v) * Math.min(1, dt * 16); this.haul = clamp(this.haul + pull * (pull > 0 ? 1 + k * (both ? 5 : 3) : 1 - k), -0.6, 0.9 + k); if (both) this.pump = k * clamp((this.v - 0.3) / 1.2, 0, 1);
      if (!ride && !(this.main.trigger)) this.calm = this.calm || B.vel.lengthSq() < 64; }
    for (const h of H.hands) this.was[h.i].subVectors(h.palm, H.eye); this.dress(dt, l); }
  // the cord as his hands have it: from what it's stuck to down to whichever of them is higher, on to the other one, and the rest hangs down under him and trails
  dress(dt, l) {
    const [mid, tail] = this.bits, H = this.H, T = this.T, xr = H.xr; if (!tail) return; const go = !!l && l.caught && (this.n > 0 || (!xr && (T.climbing > 0.5 || T.both > 0.5))); this.shown = clamp(this.shown + (go ? dt : -dt) / 0.25, 0, 1); if (!l || !this.shown) { mid.visible = tail.visible = false; return; }
    const m = this.main, o = H.hands[1 - m.i], two = this.on[o.i] && (this.on[m.i] || m.trigger) || (!xr && go); let top = m, bot = m; if (two) { if (o.palm.distanceToSquared(l.end) < m.palm.distanceToSquared(l.end)) top = o; else bot = o; } if (l.mode === 'held') l.hand = top;
    mid.visible = two; if (two) { const U = mid.material.uniforms; U.uT.value = T.t; U.uA.value.copy(bot.palm); U.uB.value.copy(top.palm); U.uOut.value = 9; U.uSag.value = 0.015; }
    // (left behind by how he's going, and it swings: a spring, about straight down)
    const v = T.B.vel, w = Math.min(dt, 0.03), a = this.o, q = this.ov, W = T.ride.on ? 0.05 : 0.035; if (this.shown < 0.1) { a.set(0, -TAIL, 0); q.set(0, 0, 0); this.pv.copy(v); } _a.subVectors(v, this.pv).multiplyScalar(-0.45); this.pv.copy(v); if (_a.lengthSq() < 9) q.add(_a); q.x += (-v.x * W * 3 - a.x * 9 - q.x * 1.6) * w; q.y += (-9 - q.y * 1.2) * w; q.z += (-v.z * W * 3 - a.z * 9 - q.z * 1.6) * w; a.addScaledVector(q, w); { const L = a.length() || 1; if (L > TAIL) { a.multiplyScalar(TAIL / L); _b.copy(a).divideScalar(TAIL); const s = q.dot(_b); if (s > 0) q.addScaledVector(_b, -s); } }
    tail.visible = true; const U = tail.material.uniforms; U.uT.value = T.t; U.uA.value.copy(bot.palm); U.uB.value.copy(bot.palm).addScaledVector(a, this.shown); U.uOut.value = 9; U.uSag.value = 0.03; }
}
