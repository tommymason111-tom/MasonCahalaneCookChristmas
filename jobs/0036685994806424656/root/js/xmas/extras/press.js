// A REAL BUTTON YOU CAN PRESS, wherever you are: a tap or a click on it, a controller's trigger or grip with your hand right at it, or just your fingertip pushed into it.
//   const b = new Press(room, { at: Vector3 (its middle), out: Vector3 (the way it faces), r (how big, m), deep (how far it goes in), reach (how far off a tap still counts), tap (how near the middle of it a tap has to be: a quarter bigger than it is if not said), live: () => bool, player, on: (hand | null) => {} })
//   b.update(dt, hands, xr)    every picture: b.in is how far it's pushed in (0..1), for moving its picture
import * as THREE from 'three';
import { fingerTip } from '../../player.js';
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
export class Press {
  constructor(room, o) {
    this.o = o; this.in = 0; this.to = 0; this.t = 0; this.was = [false, false]; this.poked = [true, true]; this.dead = false;
    const base = room.doorTap; room.doorTap = (ray, max = 3) => {
      if (!this.dead && this.live()) { const d = _p.subVectors(o.at, ray.origin).dot(ray.direction); if (d > 0 && d < (max < 3 ? Math.min(max + 0.3, o.reach || 3) : o.reach || 3) && ray.distanceSqToPoint(o.at) < (o.tap || o.r * 1.25) ** 2 && !this.door(room, ray, d)) { this.go(null); return true; } }
      return base ? base.call(room, ray, max) : false; };
    // (your hand's right at it: that squeeze is for the button, not for picking up whatever's nearest)
    const P = o.player, claim = P && P.claim; if (P) P.claim = (h, k) => { if (!this.dead && this.live() && this.at(h)) { this.go(h); return true; } return !!(claim && claim(h, k)); }; }
  at(h) { return !!h.source && !h.held && !h.extra && !h.heldPart && !h.door && !!h.pos && h.pos.distanceTo(this.o.at) < this.o.r + 0.09; }
  live() { return !this.o.live || this.o.live(); }
  // (a shut door in the way of a tap)
  door(room, ray, d) { for (const dr of room.doors || []) if (dr.rayHit && dr.rayHit(ray) < d - 0.05) return true; return false; }
  go(hand) { if (this.t > 0) return; this.t = 0.45; this.to = 1; this.in = Math.max(this.in, 0.6); if (hand && hand.pulse) hand.pulse(0.8, 60); this.o.on(hand); }
  update(dt, hands, xr) {
    if (this.t > 0 && (this.t -= dt) < 0.25) this.to = 0; let push = 0;
    if (xr && this.live()) for (let i = 0; i < hands.length; i++) { const h = hands[i], down = !!(h.sel || h.sq); if (!h.source) { this.poked[i] = true; continue; }
      if (down && !this.was[i] && this.at(h)) this.go(h); this.was[i] = down;
      // the fingertip: over it, and how far in has it gone? (it has to have been out first)
      if (!fingerTip(h.handedness, _p)) { this.poked[i] = true; continue; } _q.subVectors(_p, this.o.at); const z = _q.dot(this.o.out), off = Math.sqrt(Math.max(0, _q.lengthSq() - z * z)), D = this.o.deep || 0.03;
      if (off > this.o.r + 0.012 || z > D + 0.03) { this.poked[i] = false; continue; } if (z > D || z < -0.09 || this.poked[i]) continue;
      const k = Math.min(1, (D - z) / D); push = Math.max(push, k); if (k > 0.55) { this.poked[i] = true; this.go(h); } }
    const to = Math.max(this.to, push); this.in += (to - this.in) * (1 - Math.exp(-dt * (to > this.in ? 30 : 12))); if (this.in < 0.002) this.in = 0; }
  dispose() { this.dead = true; }
}
