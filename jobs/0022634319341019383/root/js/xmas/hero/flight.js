// FLYING, FIST FIRST (mighty.js and sunny.js). Hold a fist out in front of you and squeeze: up and away the way your arm points. One's plenty; both fists is flat out. On a screen: hold FLY and look where you want to go; the stick up as well is flat out, the stick back is hover.
// IT KEEPS GOING TILL YOU SAY. Your grip can waver, your arm can bend, your hand can go where the headset can't see it: he carries on the way he was. Let go and he carries on for half a second, then glides, turning gently to where you're looking, and comes down on his feet.
//   TO STOP     open your hands and hold both arms out (or palms down), or bring your fist right in to your chest: he hangs there.      TO LAND     point at the ground, or let go
//   OVER THINGS he's lifted over roofs, trees and walls by himself (body.js lift), and turned round at the edge of the map. Both fists held straight at a wall is the only way through one
// Your view's never tipped, shaken or darkened. What's here is only which way and how fast: not hitting anything is body.js's.
//   new Flight(H, sky, { flat: 1.2 (how much faster than most, flat out), ring() })      .on flying? .two both fists? .hover .speed m/s now   .air: on the move up there (so a squeeze is flying, and nothing else)   .no = true: he can't just now, and is brought down gently   .button(down)   .update(dt)   .off()
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _d = V(), _v = V(), _p = V(), _s = V(), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const STEPS = [0.3, 0.56, 0.85], EASY = 14, FAST = 46, FLAT = 100, GRACE = 0.5;      // (m/s: setting off, one fist, both. GRACE: how long letting go isn't letting go)

export class Flight {
  constructor(H, sky, { flat = 1 } = {}) { this.H = H; this.sky = sky; this.top = flat; this.on = this.two = this.hover = this.held = this.flew = this.sat = this.no = false; this.dir = V().set(0, 0, -1); this.t = 0; this.want = 0; this.pace = 0; this.e = 1; this.speed = 0; this.was = 0; this.vy = 0; this.ringT = 0; this.high = 0; this.loose = 9; this.gs = 0; this.gl = false; this.palms = this.tuck = 0; this.leapT = 9; this.hovT = 0; this.leaping = false; this.rushK = 0; this.G = [0, 1].map(() => ({ sq: false, clean: false, held: 0, lost: 0, out: 0, dir: V().set(0, 0, -1) })); }
  get F() { const F = this.H.body.FLY || {}; return { easy: F.easy || EASY, fast: F.fast || FAST, flat: F.flat || FLAT }; }
  get air() { const B = this.H.body; return B.air === 'fly' && !B.grounded && ((this.on && !this.hover) || (this.loose < 4 && this.speed > 4)); }
  button(down) { this.held = !!down; return true; }

  // ---------------------------------------------------------------- your hands
  // is it squeezed? Once it is, it's got to be properly let go before it isn't: a grip half off its spring still counts. Out of the headset's sight, it's whatever it was. (clean: nothing was picked up with this squeeze, so it's for flying)
  read(h, dt) {
    const g = this.G[h.i], r = h.raw, b = r && !r.isHand && r.source && r.source.gamepad && r.source.gamepad.buttons[1], was = g.sq, v = b ? b.value : 0; let seen = h.here; if (seen && was && this.on && !this.sees(r)) seen = false;
    g.sq = b ? b.pressed || (h.here && h.grip) || (was && v > 0.12) : h.here ? h.grip || !!(r && r.isHand && h.trigger) : was && g.lost < 3; if (g.sq && !was) g.clean = true; if (h.full || h.strong) g.clean = false;
    // the way it points: the arm, and the more it's bent the more it's the way the fist itself points (a forearm held out in front is a hand well below your shoulder: that's not asking to go down)
    if (seen) { g.lost = 0; g.out = h.out; const w = sm((h.out - 0.12) / 0.42); g.dir.copy(h.aim).lerp(h.dir, w); if (g.dir.lengthSq() < 0.01) g.dir.copy(h.dir); g.dir.normalize(); }
    else { g.lost += dt; if (g.lost > 1.5) g.dir.lerp(this.H.look, 1 - Math.exp(-dt * 1.6)).normalize(); }
    return g; }
  // (a controller it can't see is still "there": it knows which way it's turned and only guesses where it is, and says so)
  sees(r) { if (this.blind || !r || !r.source || !r.source.gripSpace) return true; try { const X = this.H.o.renderer.xr, f = X.getFrame && X.getFrame(), q = f && f.getPose(r.source.gripSpace, X.getReferenceSpace()); return !(q && q.emulatedPosition); } catch (e) { this.blind = true; return true; } }
  // is that one flying him? Up there any squeeze is; on the ground it's held out in front, and still for a moment (a punch isn't setting off)
  fist(h, g, dt, up) { if (!g.sq || !g.clean) { g.held = 0; return false; } if (this.on && g.held > 0) { g.held += dt; return true; } if (!(up ? h.here : h.here && h.out > 0.38 && h.dir.y > -0.25 && h.vel.lengthSq() < 5)) { g.held = 0; return false; } return (g.held += dt) > (up ? 0.03 : 0.11); }

  update(dt) {
    const H = this.H, B = H.body, F = this.F, xr = H.xr, v = B.vel, sp = this.speed = v.length(), up = B.air !== 'walk' && !B.grounded, look = H.look; let fist = false, two = false, still = false, out = 1;
    if (xr) {
      const [l, r] = H.hands, L = this.read(l, dt), R = this.read(r, dt), a = this.fist(l, L, dt, up), b = this.fist(r, R, dt, up); fist = a || b; two = a && b && L.dir.dot(R.dir) > (this.two ? 0.05 : 0.35);
      if (fist) { _d.set(0, 0, 0); if (a) _d.add(L.dir); if (b) _d.add(R.dir); if (_d.lengthSq() < 0.05) _d.copy(this.dir); _d.normalize(); out = Math.max(a ? L.out : 0, b ? R.out : 0); }
      // hanging there, meant: both hands open and held out, or palms down, and kept there; or a fist brought right in
      const open = up && !fist && !L.sq && !R.sq && [l, r].every(h => h.here && !h.trigger && !h.full && h.vel.lengthSq() < 4 && ((h.face.y < -0.6 && h.out > 0.3) || (h.out > 0.55 && Math.abs(h.dir.y) < 0.6))); this.palms = open ? this.palms + dt : 0;
      this.tuck = up && fist && out < 0.05 && !(a && L.lost) && !(b && R.lost) ? this.tuck + dt : 0; still = this.palms > 0.28 || this.tuck > 0.35; }
    else if (this.held) { fist = true; _d.copy(look); const m = H.g.player.flatMove || H.stick, z = m ? m.z : 0; two = z < -0.45; still = z > 0.45; }
    if (this.no) fist = two = still = false;      // (the sun's run out: whatever your hands say, down he comes, gently)
    // (an arm held out in front sinks a bit, and you look down to see where you are: neither's asking to go down. A little below level hardly counts; well down does)
    if (fist && _d.y < 0) { const h = Math.hypot(_d.x, _d.z), q = Math.atan2(-_d.y, h || 1e-6); if (q < 1.05 && h > 1e-3) { const w = q * q / 1.05, c = Math.cos(w) / h; _d.set(_d.x * c, -Math.sin(w), _d.z * c); } }
    // (landed because you pointed at the ground: he stays down till you point somewhere else)
    if (fist && !still && B.grounded && _d.y < -0.3 && this.t > 0.3) this.sat = true; if (this.sat && (!fist || _d.y > -0.15)) this.sat = false; if (this.sat) fist = false;
    let carry = false; if (fist || still) this.loose = 0; else { this.loose += dt; carry = this.on && !this.hover && !this.sat && !this.no && !B.grounded && this.loose < GRACE; if (carry) { _d.copy(this.dir); two = this.two; } }
    // (a jump out of a hover: up he goes, whatever his hands were saying. He can hang there again from the top of it)
    if (still && this.leaping && this.leapT < 0.55) still = fist = false; if (!still) this.hovT = 0;
    const on = fist || still || carry, set = on && !this.on; if (set) { this.t = 0; if (!still) { this.dir.copy(_d); this.e = 1; } this.pace = clamp(sp, F.easy, F.flat * this.top); this.sky.snd.up(); this.flew = true; if (!up || B.under < 1) { H.did('fly'); H.say('up'); } }
    if (this.hover && !still) this.pace = Math.max(F.easy, sp); this.on = on; this.two = two; this.hover = still; H.lit('fly', on && !still); H.lit('flat', two && !still); if (still && !this.hung) H.say('hover'); this.hung = still; H.lit('hover', still);
    if (still) { this.t += dt; this.want = 0; this.gs = 0; _v.set(0, B.under < 1.2 ? 0.8 : 0, 0); B.set(_v, Math.min(14 + sp * 1.1, 1.5 + sp * 4) * sm(0.25 + (this.hovT += dt) / 0.3)); }
    else if (on) {
      this.t += dt; const top = two ? F.flat * this.top : F.fast; this.pace = this.pace < top ? Math.min(top, this.pace + (two ? 64 : 30) * dt) : Math.max(top, this.pace - 40 * dt);
      // (your hand's never quite still: the way he's going follows it smoothly. An arm that's bent is a bit slower, never a stop)
      this.dir.lerp(_d, 1 - Math.exp(-dt * lerp(12, 8, clamp(sp / 80, 0, 1)))); if (this.dir.lengthSq() < 0.02) this.dir.copy(_d); this.dir.normalize(); _d.copy(this.dir); this.e += (lerp(0.66, 1, sm((out - 0.08) / 0.4)) - this.e) * Math.min(1, dt * 5); let w = this.want = this.e * this.pace;
      const u = B.under; if (u < 2.4 && _d.y > -0.3) { _d.y = Math.max(_d.y, 0.6 * (1 - u / 2.4)); _d.normalize(); }      // (off the ground with your arm out level: up a couple of metres first)
      _v.copy(_d).multiplyScalar(w);
      // coming down at the ground: a shallow one levels out, all its speed kept; a steep one's a landing, and it eases off as the ground comes up
      if (_d.y < -0.35) { const h = Math.hypot(_v.x, _v.z), m = 5 + u * 5, k = Math.min(1, m / (h || 1), (2.6 + u * 1.9) / -_v.y); _v.multiplyScalar(k); } else if (_v.y < 0) { const m = 1.5 + u * 1.6; if (-_v.y > m) { const h = Math.hypot(_v.x, _v.z), q = Math.sqrt(Math.max(0, w * w - m * m)) / (h || 1); _v.set(_v.x * q, -m, _v.z * q); } }
      B.set(_v, 26 + sp * 0.35); B.guide = true; if (set && !up) this.launch(_d); }
    // let go: he glides on, bearing round to where you're looking, slower and lower; and then body.js has him, down to his feet
    else { this.want = 0; const q = Math.hypot(v.x, v.z); if (up && B.air === 'fly' && !this.sat) { if (!this.gl) { this.gl = true; this.gs = q; } this.gs = Math.min(this.gs * Math.exp(-dt * 0.5) - 3 * dt, 3 + B.under * 3.2, q + 6);
        if (this.gs > 3) { _s.set(look.x, 0, look.z); if (_s.lengthSq() < 0.01) _s.set(v.x, 0, v.z); _s.normalize(); _d.set(v.x, 0, v.z).normalize().lerp(_s, 1 - Math.exp(-dt * 6)); if (_d.lengthSq() < 0.05) _d.copy(_s); _d.normalize(); this.dir.copy(_d); B.set(_v.copy(_d).multiplyScalar(this.gs).setY(-Math.min(8, 1.1 + B.under * 0.4) * sm(this.loose / 1.4)), 16); B.guide = true; } } else this.gs = 0; }
    if (on) this.gl = false;
    // the ring of air as you break into flat out, and another as you get there
    // (the steps: getting going, past what one fist does, and all but flat out. Tewkes Road's a small place, so they come sooner there: street.js FLY)
    this.ringT -= dt; const air = B.air === 'fly' && !B.grounded, all = F.flat; for (let i = 0; i < 3; i++) { const at = all * STEPS[i]; if (!(air && this.was < at && sp >= at && this.ringT <= 0)) continue; this.ringT = 0.35; _d.copy(v).divideScalar(sp || 1); this.sky.B.ring(_p.copy(H.eye).addScaledVector(_d, 5 + sp * 0.06), _d, { r0: 0.7, r1: 7, life: 1, wide: 0.7, a: 0.75 }); this.sky.B.ring(_p.addScaledVector(_d, 1.4), _d, { r0: 0.4, r1: 4.2, life: 0.8, wide: 0.4, a: 0.5 }); this.sky.snd.burst(sp); if (i) H.say('fast'); if (xr) for (const h of H.hands) H.buzz(h, 0.35 + 0.2 * i, 60 + 20 * i); }
    // what there is to see and hear of it, more and more from cruising up to flat out: rush.js, his sleeves, and (a screen only, never the headset) the view a touch wider
    this.leapT += dt; if (B.grounded || air) this.leaping = false; const quick = air ? Math.pow(clamp((sp / all - 0.11) / 0.82, 0, 1), 0.72) : this.leaping ? clamp((sp - 6) / 34, 0, 0.6) : 0; this.sky.rush.go(dt, H.eye, v, quick); this.rushK = this.sky.rush.k; H.g.player.rush = xr ? 0 : this.rushK; const U = H.suit && H.suit.S && H.suit.S.uni; if (U && U.uFlap) U.uFlap.value = this.rushK;
    // down again: a thump you can see, if it was from any height
    if (air) { this.high = Math.max(this.high, B.under); this.vy = Math.min(v.y, this.vy * 0.92); } if (B.grounded && this.flew && !on) { if (this.high > 2 && !this.thud) this.land(1); this.flew = this.thud = false; this.high = 0; this.vy = 0; }
    this.was = sp; this.ahead(v, sp); this.sky.snd.wind(air || this.leaping ? sp : 0); }
  // off the ground: a shove, a ring of air round his feet, and he's gone
  launch(d) { const H = this.H, B = H.body, p = _p.copy(B.pos), Q = this.sky.B; p.y += 0.06; B.grounded = false; if (!B.inside) { _s.copy(d); _s.y = Math.max(0.7, _s.y); B.shove(_s.normalize().multiplyScalar(6), 0.16); Q.ring(p, _s.set(0, 1, 0), { r0: 0.3, r1: 4.2, life: 0.6, wide: 0.4, a: 0.6 }); Q.dust(p, _s, 9, 0.8); this.sky.snd.burst(20); } if (H.xr) for (const h of H.hands) H.buzz(h, 0.5, 80); }
  // THE GREAT JUMP (mighty.js, sunny.js: jump): straight up like a rocket, high metres of it, a moment at the top to look round, and down in his own time. The stick carries him along; again in the air is another push; a fist out (or FLY) and he's flying from there
  bound(high) {
    const H = this.H, B = H.body, p = H.g.player, v = B.vel; if (p.seat || p.seatAnim || p.drive || p.menuLock || p.stunned) return false; if (this.on && !this.hover) return this.dash(); const up = B.air !== 'walk' && !B.grounded; if (!up) B.stood(); if (!B.sky()) return up; if (this.leapT < 0.22) return true; if (up) high *= 0.7;
    // (his legs push for a sixth of a second, and it's a push onto whatever he was doing: falling, gliding or running, all his speed's kept)
    const go = Math.sqrt(Math.max(30, (high - 4.3) * 2 * B.easyG + 25)); B.steer(_d); const on = H.g.room.park ? 13 : 9; if (!B.own) B.take(); B.onto(_d, on, _v).setY(Math.max(4, go - v.y)); B.mode('swing'); B.shove(_v, 0.17); B.easy = on * 1.2; this.leapT = 0; this.leaping = true; this.loose = 9; H.did('leap');
    const Q = this.sky.B, k = clamp(high / 23, 0.5, 1); _p.copy(B.pos); _p.y += 0.06; _s.set(0, 1, 0); this.sky.snd.burst(30); if (!up) { this.sky.snd.thump(k); Q.dust(_p, _s, Math.round(20 * k), 1.7 * k); this.sky.wobble(B.pos, k * 0.6); } Q.ring(_p, _s, { r0: 0.3, r1: 6 * k, life: 0.7, wide: 0.5, a: 0.7 }); Q.ring(_p.setY(_p.y + 0.5), _s, { r0: 0.2, r1: 3 * k, life: 0.5, wide: 0.3, a: 0.5, go: 5 }); if (H.xr) for (const h of H.hands) H.buzz(h, 0.9 * k, 110); return true; }
  // JUMP, WHILE HE'S FLYING: a burst of speed, the way he's going. It comes on smoothly, and with one fist out it eases off again
  dash() {
    const H = this.H, B = H.body, all = this.F.flat * this.top, sp = this.speed, add = Math.min(all - sp, all * 0.32); if (this.leapT < 0.4 || B.inside || B.grounded || add < 2) return true; this.leapT = 0; this.pace = Math.min(all, Math.max(this.pace, sp) + add); B.shove(_v.copy(this.dir).multiplyScalar(add * 0.8), 0.32);
    _p.copy(H.eye).addScaledVector(this.dir, 4 + sp * 0.06); this.sky.B.ring(_p, this.dir, { r0: 0.6, r1: 5.5, life: 0.8, wide: 0.6, a: 0.7 }); this.sky.snd.burst(sp + add); if (H.xr) for (const h of H.hands) H.buzz(h, 0.6, 90); return true; }
  // (body.js says it, thumps and buzzes if it was hard; this is what you see of it. hard: how fast you came down, m/s)
  land(hard) { const H = this.H, k = clamp(hard / 14, 0.15, 1), p = _p.copy(H.body.pos); this.thud = hard > 3; p.y += 0.05; const up = _d.set(0, 1, 0); if (hard > 3) { this.sky.B.ring(p, up, { r0: 0.3, r1: 3.6 * k + 1, life: 0.7, wide: 0.35, a: 0.6 }); this.sky.wobble(H.body.pos, k); if (hard > 6) H.say('thump'); } this.sky.B.dust(p, up, Math.round(4 + 10 * k), 0.8 * k + 0.2); }
  // the park's told where you'll be in a second, so it's there when you are (levels/park.js: as a car does)
  ahead(v, sp) { const P = this.H.g.room.park, A = P && (P.ahead || (P.ahead = { x: 0, z: 0 })), D = this.H.o.driving; if (!A || (D && D.driving)) return; const k = sp > 9 ? 1.1 : 0; P.high = this.H.body.air === 'walk' ? 0 : this.H.body.under; if (k || this.told) { A.x = v.x * k; A.z = v.z * k; this.told = !!k; } }
  off() { this.on = this.held = this.two = this.hover = this.flew = this.sat = false; this.loose = 9; this.H.body.burst = false; for (const g of this.G) { g.sq = g.clean = false; g.held = 0; } const P = this.H.g.room.park; if (this.told && P && P.ahead) P.ahead.x = P.ahead.z = 0; if (P) P.high = 0; this.told = false; this.sky.snd.wind(0); this.sky.rush.stop(); this.leaping = false; this.H.g.player.rush = 0; const U = this.H.suit && this.H.suit.S && this.H.suit.S.uni; if (U && U.uFlap) U.uFlap.value = 0; }
}
