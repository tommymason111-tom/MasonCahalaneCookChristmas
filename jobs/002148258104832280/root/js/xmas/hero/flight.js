// FLYING, FIST FIRST (mighty.js and sunny.js). Hold a fist out in front of you and squeeze: up and away the way your arm points. Further out is faster, both fists is flat out; bring your fist in and you slow and hang there;
// open your hands, palms down, and you hover; let go of everything and body.js brings you down gently and stands you up. On a screen: hold FLY and look where you want to go; the stick up as well is flat out, the stick back is hover.
// Made for somebody who's never done it: it sets off slowly and only gets quick if you keep at it, it turns smoothly however much your hand wobbles, and off the ground with your arm out level it lifts you a couple of metres first.
// Your view's never tipped, shaken or darkened. What's here is only which way and how fast: not hitting anything is body.js's.
//   new Flight(H, sky, { flat: 1.2 (how much faster than most, flat out), ring() })      .on flying? .two both fists? .speed m/s now   .button(down)   .update(dt)   .off()
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _d = V(), _v = V(), _p = V(), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const EASY = 8, FAST = 30, FLAT = 90;

export class Flight {
  constructor(H, sky, { flat = 1 } = {}) { this.H = H; this.sky = sky; this.top = flat; this.on = this.two = this.hover = this.held = this.flew = false; this.dir = V().set(0, 0, -1); this.t = this.t2 = 0; this.want = 0; this.speed = 0; this.was = 0; this.vy = 0; this.ringT = 0; this.high = 0; }
  get F() { const F = this.H.body.FLY || {}; return { easy: F.easy || EASY, fast: F.fast || FAST, flat: F.flat || FLAT }; }
  button(down) { this.held = !!down; return true; }
  // is that hand held out in a fist? (once you're off, it can come in a good way before it doesn't count)
  // (squeezing the grip's enough, held well out; and it's got to be held there a moment: a punch isn't setting off)
  fist(h) { return h.here && (h.fist || (h.grip && h.mine.grip && (this.on || h.out > 0.5))) && !h.full && !h.strong && (h.out > 0.4 || (this.on && h.dir.y > -0.93)); }
  update(dt) {
    const H = this.H, B = H.body, F = this.F, xr = H.xr, v = B.vel, sp = this.speed = v.length(); let on = false, two = false, still = false, out = 1;
    if (xr) { const [l, r] = H.hands; let a = this.fist(l), b = this.fist(r); if (!this.on || this.hover) { this.held0 = (a && l.vel.lengthSq() < 4) || (b && r.vel.lengthSq() < 4) ? (this.held0 || 0) + dt : 0; if (this.held0 < 0.16) a = b = false; } on = a || b; two = a && b && l.dir.dot(r.dir) > 0.35; if (on) { _d.set(0, 0, 0); if (a) _d.add(l.dir); if (b) _d.add(r.dir); _d.normalize(); out = Math.max(a ? l.out : 0, b ? r.out : 0); }
      // (hands open and both arms held out, or palms down: hang there)
      if (!on && B.air === 'fly' && !B.grounded && [l, r].every(h => h.here && !h.grip && !h.trigger && !h.full && (h.face.y < -0.5 && h.out > 0.18 || h.out > 0.5 && Math.abs(h.dir.y) < 0.65))) { on = still = true; } }
    else if (this.held) { on = true; _d.copy(H.look); const m = H.g.player.flatMove || H.stick, z = m ? m.z : 0; two = z < -0.45; still = z > 0.45; }
    if (this.no) on = two = still = false;      // (the sun's run out: whatever your hands say, down you come)
    if (on && !this.on) { this.t = this.t2 = 0; this.dir.copy(still ? this.dir : _d); this.sky.snd.up(); this.flew = true; if (B.under < 1) { H.did('fly'); H.say('up'); } }
    this.on = on; this.two = two; this.hover = still; H.lit('fly', on && !still); H.lit('flat', two && !still); if (still && !this.hung) H.say('hover'); this.hung = still; H.lit('hover', still);
    if (on) {
      this.t += dt; this.t2 = two && !still ? Math.min(6, this.t2 + dt) : Math.max(0, this.t2 - dt * 2.5);
      if (still) { this.want = 0; _v.set(0, 0, 0); if (B.under < 1.2) _v.y = 0.8; B.set(_v, 12); }
      else {
        // (your hand's never quite still: the way you're going follows it smoothly, and the faster you're going the more smoothly)
        this.dir.lerp(_d, 1 - Math.exp(-dt * lerp(9, 5, clamp(sp / 60, 0, 1)))).normalize(); _d.copy(this.dir); if (B.under < 2.4 && _d.y > -0.28) { const k = 1 - B.under / 2.4; _d.y = Math.max(_d.y, 0.55 * k); _d.normalize(); }
        const e = xr ? sm((out - 0.30) / 0.6) : 1, one = lerp(F.easy, xr ? F.fast : F.fast * 0.8, sm((this.t - 0.9) / 3)), most = lerp(one, F.flat * this.top, sm(this.t2 / 3)); this.want = Math.min(e * most, B.most ? B.most * this.top : 1e9); if (_d.y < -0.05) this.want = Math.min(this.want, (6 + B.under * 1.7) / -_d.y);      // (diving at the ground: it eases off as it comes up at you)
       
        // (setting off: gently. Going fast: it can turn, or it'd be half a mile before you came round)
        B.set(_v.copy(_d).multiplyScalar(this.want), this.t < 1 ? 7 : 13 + sp * 0.45); }
      this.loose = 0; }
    // let go of at speed: slowed down gently, and then body.js has you, down to your feet
    else { this.want = 0; this.t2 = 0; this.loose = (this.loose || 0) + dt; const q = Math.hypot(v.x, v.z); if (B.air === 'fly' && !B.grounded && q > 7) B.set(_v.set(0, -Math.min(5, 1.1 + B.under * 0.45), 0), (11 + q * 0.45) * sm(this.loose / 0.7)); }
    // the ring of air as you break into flat out, and another as you get there
    this.ringT -= dt; const air = B.air === 'fly' && !B.grounded; for (const at of [F.fast * 1.25, F.flat * 0.8]) if (air && this.was < at && sp >= at && this.ringT <= 0) { this.ringT = 0.5; _d.copy(v).divideScalar(sp || 1); this.sky.B.ring(_p.copy(H.eye).addScaledVector(_d, 5 + sp * 0.06), _d, { r0: 0.7, r1: 7, life: 1, wide: 0.7, a: 0.75 }); this.sky.B.ring(_p.addScaledVector(_d, 1.4), _d, { r0: 0.4, r1: 4.2, life: 0.8, wide: 0.4, a: 0.5 }); this.sky.snd.burst(sp); H.say('fast'); if (xr) for (const h of H.hands) H.buzz(h, 0.6, 90); }
    // down again: a thump you can see, if it was from any height
    if (air) { this.high = Math.max(this.high, B.under); this.vy = Math.min(v.y, this.vy * 0.92); } if (B.grounded && this.flew && !on) { if (this.high > 2 && !this.thud) this.land(1); this.flew = this.thud = false; this.high = 0; this.vy = 0; }
    this.was = sp; this.ahead(v, sp); this.sky.snd.wind(air ? sp : 0); }
  // (body.js says it, thumps and buzzes if it was hard; this is what you see of it. hard: how fast you came down, m/s)
  land(hard) { const H = this.H, k = clamp(hard / 14, 0.15, 1), p = _p.copy(H.body.pos); this.thud = hard > 3; p.y += 0.05; const up = _d.set(0, 1, 0); if (hard > 3) { this.sky.B.ring(p, up, { r0: 0.3, r1: 3.6 * k + 1, life: 0.7, wide: 0.35, a: 0.6 }); this.sky.wobble(H.body.pos, k); if (hard > 6) H.say('thump'); } this.sky.B.dust(p, up, Math.round(4 + 10 * k), 0.8 * k + 0.2); }
  // the park's told where you'll be in a second, so it's there when you are (levels/park.js: as a car does)
  ahead(v, sp) { const P = this.H.g.room.park, A = P && (P.ahead || (P.ahead = { x: 0, z: 0 })), D = this.H.o.driving; if (!A || (D && D.driving)) return; const k = sp > 9 ? 0.9 : 0; P.high = this.H.body.air === 'walk' ? 0 : this.H.body.under; if (k || this.told) { A.x = v.x * k; A.z = v.z * k; this.told = !!k; } }
  off() { this.on = this.held = this.two = this.hover = this.flew = false; const P = this.H.g.room.park; if (this.told && P && P.ahead) P.ahead.x = P.ahead.z = 0; if (P) P.high = 0; this.told = false; this.sky.snd.wind(0); }
}
