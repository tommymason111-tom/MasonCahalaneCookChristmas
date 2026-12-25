// THE SUN HERO ('sunny': hero.js says how a hero's made, and what he's called): runs on sunshine. White and marmalade orange, a sunrise on his chest that lights up ray by ray as he fills.
//   CHARGE      both hands held open up to the sky: it pours in, and the rays on his chest fill (this.E, 0 to 1). By the fire or a lamp works indoors, slower; so does a hot mince pie. Out of doors a little always trickles in
//   THROW       hold a trigger: a ball of light grows in your hand; throw it and let go. Where it lands it blooms: flowers, candles, toast, and everybody near gets sunglasses and a deckchair
//   SUNBEAM     both palms out in front, both triggers: a long warm beam from each
//   FLY         as the flyer does (flight.js), with a trail of light behind him, and flat out he's the fastest there is
//   and out of sunshine he droops: down he comes, gently, and nothing works till he's topped up
import * as THREE from 'three';
import { Sky, LOOKS, UP } from './sky.js'; import { Flight } from './flight.js'; import { Things } from './sunny_things.js'; import { Strong, STRONG_MOVES } from './strong.js';
import { early } from '../../early.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _v = V(), _d = V(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), SUN = 0xffb52e, WARM = { life: 0.9, s0: 0.30, s1: 0.05, a: 0.7, col: 0xffa834, drag: 1.5, rise: 0.2, wob: 0.05, shape: 2, glow: 1 }, DROP = { life: 0.55, s0: 0.05, s1: 0.02, a: 0.9, col: 0xffd36b, drag: 0.01, shape: 2, glow: 1 }, STAR = { life: 1, s0: 0.10, s1: 0.02, a: 1, col: 0xffe08a, drag: 2.4, rise: -0.5, shape: 3, glow: 1 };
const SLIDE = { w: 0.42, mid: 0xfff4cf, col: 0xffb52e, from: 0, a: 0.75 }, COST = { ball: 0.09, beam: 0.10, fly: 0.004, flat: 0.018 }, TRICKLE = 0.018, POUR = 0.24, FULL = 1, BALLS = 6;

export default class SunHero {
  static info = { id: 'sunny', moves: [
    { id: 'fly', name: 'FLY', key: 'X', big: true, hold: true, how: { vr: 'Hold a fist out in front of you and squeeze', phone: 'Hold FLY and look where you want to go', pc: 'Hold X and look where you want to go' } },
    { id: 'throw', name: 'SUN BALL', key: 'C', big: true, how: { vr: 'Hold a trigger, throw, and let go', phone: 'Look at something and tap SUN BALL', pc: 'Look at something and press C' } },
    { id: 'charge', name: 'CHARGE', key: 'V', big: true, hold: true, how: { vr: 'Hold both open hands up to the sky', phone: 'Hold CHARGE', pc: 'Hold V' } },
    { id: 'beam', name: 'SUNBEAM', key: 'B', hold: true, how: { vr: 'Both palms out in front, both triggers', phone: 'Hold SUNBEAM', pc: 'Hold B' } },
    { id: 'slide', name: 'SUNBEAM SLIDE', press: false, how: { vr: 'On a roof: point the beam at the ground and hold it', phone: 'On a roof: hold SUNBEAM and look at the ground', pc: 'On a roof: hold B and look at the ground' } },
    ...STRONG_MOVES,
    { id: 'flat', name: 'FLAT OUT', press: false, how: { vr: 'Flying: put both fists out in front', phone: 'Flying: push the stick up as well', pc: 'Flying: hold W as well' } },
    { id: 'hover', name: 'HOVER', press: false, how: { vr: 'Flying: open your hands and hold both arms out', phone: 'Flying: pull the stick back', pc: 'Flying: hold S' } },
    { id: 'leap', name: 'GREAT JUMP', press: false, how: { vr: 'Outdoors, press A. Again in the air goes higher. Flying, it\'s a burst of speed', phone: 'Outdoors, tap JUMP. Again in the air goes higher. Flying, it\'s a burst of speed', pc: 'Outdoors, press Space. Again in the air goes higher. Flying, it\'s a burst of speed' } },
  ] };
  constructor(H) { this.H = H; this.S = this.F = this.T = null; this.E = 0.7; this.shown = -1; this.flat = false; this.balls = Array.from({ length: BALLS }, () => ({ p: V(), v: V(), t: 0, on: false, k: 1 })); this.grow = [0, 0]; this.btn = { charge: false, beam: false }; this.bk = 0; this.trail = 0; this.acc = 0; this.wasFull = false; this.palm = V(); this.lampT = 0; this.heat = 0; this.petals = 0; }
  async load() { this.S = await Sky.of(this.H); this.F = new Flight(this.H, this.S, { flat: 1.1 }); this.T = new Things(this.H, this.S); this.X = new Strong(this.H, this.S); }
  async rest() { await early(this.T.root, [], () => !this.H.dead); await this.S.rest(); }
  on() {
    this.S.start(); const E = this.H.g.extras; if (E && E.all) { this.pie = { id: 'sunhero', ate: (def) => this.ate(def) }; E.all.push(this.pie); this.of = E; } }
  off() { this.btn.charge = this.btn.beam = false; this.grow[0] = this.grow[1] = 0; for (const b of this.balls) b.on = false; if (this.X) this.X.off(); if (this.F) this.F.off(); if (this.S) this.S.stop(); if (this.T) this.T.clear(); if (this.of) { const i = this.of.all.indexOf(this.pie); if (i >= 0) this.of.all.splice(i, 1); this.of = null; } const w = this.H.g.wrist; if (w) w.how('hero', null); }
  dispose() { if (this.T) this.T.dispose(); this.T = null; }
  // (something hot, and he's bright again: a mince pie, a cup of tea, gravy...)
  ate(def) { if (/pie|tea|coffee|chocolate|soup|gravy|pudding|roast|turkey|mulled|pizza/i.test(def.name || def.id || '')) { this.add(0.3); this.S.snd.bloom(); this.H.say('topup'); } }

  press(h, k) { if (this.F.air) return true; if (!this.flat && this.X.press(h, k)) return true; if (k === 'grip') return h.out > 0.4 && h.dir.y > -0.5 && !this.handy(h); return !this.handy(h); }
  jump() { return !this.flat && this.F.bound(12); }
  landed(hard) { this.F.land(hard); if (hard > 8 && !this.flat) this.X.stamp(Math.min(2, hard / 9)); }
  handy(h) { const a = h.raw && h.raw.aim; return !!(a && a.near); }
  release(h, k) { this.X.release(h, k); if (k === 'trigger') this.let(h); }
  button(id, down) {
    if (id === 'fly') { if (down && this.flat) { this.H.say('dim'); return false; } return this.F.button(down); } if (id === 'charge' || id === 'beam') { this.btn[id] = down; return true; }
    if (id === 'throw') { if (!down) return true; if (this.flat || !this.pay(COST.ball)) { this.H.say('dim'); return false; } const h = this.H.hands[1]; this.S.arms.jab(1); this.lob(_a.copy(h.palm), _v.copy(this.H.look).multiplyScalar(17).add(_b.set(0, 1.4, 0)).add(this.H.body.vel), 1); return true; } if (this.flat) { if (down) this.H.say('dim'); return false; } return this.X.button(id, down); }
  pay(n) { if (this.E < n * 0.5) return false; this.add(-n); return true; }
  add(n) { this.E = clamp(this.E + n, 0, FULL); }

  update(dt) {
    const H = this.H, S = this.S; this.charge(dt); this.F.no = this.flat; this.F.update(dt); if (!this.flat) this.X.update(dt, this.F); const A = this.F.on && !this.F.hover, C = this.X.up ? 'sky' : null, Q = this.charging || C ? 'sky' : this.beaming ? 'palm' : null; S.arms.want(A && this.F.two ? 'fist' : A ? C : Q, A && !C ? 'fist' : Q); if (!H.xr) for (const h of H.hands) if (S.arms.k[h.i] > 0.5) S.arms.palm(h.i, h.palm); this.flying(dt); this.hands(dt); this.beam(dt); this.fling(dt); this.T.update(dt, H.eye); S.update(dt); this.show(dt); }
  // ---------------------------------------------------------------- filling up, and running out
  charge(dt) {
    const H = this.H, S = this.S, xr = H.xr, [l, r] = H.hands, out = this.T.out(H.body.pos.x, H.body.pos.z); let on = this.btn.charge; if (xr) on = [l, r].every(h => h.here && !h.full && !h.trigger && !h.grip && !this.X.busy && h.dir.y > 0.55 && h.out > 0.35);
    let rate = out ? POUR : 0; if (!out) { if ((this.lampT -= dt) <= 0) { this.lampT = 0.5; this.warm = this.near(); } rate = 0.05 + (this.warm ? 0.12 : 0); } if (out) this.add(TRICKLE * dt); if (on) this.add(rate * dt); this.charging = on; H.lit('charge', on); S.snd.charge(on ? 1 : 0, this.E); if (on && !this.wasOn) H.did('charge'); if (on && H.folk && (this.hairT = (this.hairT || 0) - dt) <= 0) { this.hairT = 0.4; H.folk.hit(H.body.pos, null, 'charge', 1, { r: 4.5 }); } this.wasOn = on;
    // (it comes down out of the sky into your hands)
    if (on) { this.acc += dt * 34; while (this.acc > 1) { this.acc -= 1; const h = H.hands[Math.random() < 0.5 ? 0 : 1]; _a.set(rnd(-0.5, 0.5), rnd(1.3, 2.1), rnd(-0.5, 0.5)); _v.copy(_a).multiplyScalar(-1 / DROP.life); S.B.puff(_a.add(h.palm), _v, DROP); } for (const h of H.hands) S.B.glow(h.palm, 0.10 + 0.10 * this.E, SUN, 0.35 + 0.3 * this.E); }
    if (this.E >= FULL && !this.wasFull) { this.wasFull = true; S.snd.full(); H.say('full'); S.B.ring(_a.copy(H.body.pos).setY(H.body.pos.y + 1.1), UP, { r0: 0.4, r1: 2.2, life: 0.8, wide: 0.2, a: 0.5 }); for (const h of H.hands) H.buzz(h, 0.6, 120); } else if (this.E < 0.9) this.wasFull = false;
    if (this.E <= 0.001 && !this.flat) { this.flat = true; this.F.held = false; S.snd.droop(); H.say('droop'); if (H.suit && H.suit.pose) H.suit.pose('droop'); for (const h of H.hands) H.buzz(h, 0.3, 200); } else if (this.flat && this.E > 0.16) { this.flat = false; H.say('topup'); if (H.suit && H.suit.pose) H.suit.pose(null); } }
  // (indoors: is there a fire, a candle or a lamp within a couple of metres?)
  near() { const g = this.H.g, p = this.H.body.pos; for (const c of this.S.candles()) if (Math.hypot(c.top.x - p.x, c.top.z - p.z) < 2.2) return true; let f = false; if (!this.lights) { this.lights = []; g.scene.traverse(o => { if (o.isPointLight || o.isSpotLight || (o.name && /fire|lamp/i.test(o.name))) this.lights.push(o); }); } for (const o of this.lights) { o.getWorldPosition(_a); if (o.visible && Math.hypot(_a.x - p.x, _a.z - p.z) < 2.4) { f = true; break; } } return f; }
  // (his chest, his wrist and the buttons: how much there is. Only when it's changed enough to see)
  show() { if (Math.abs(this.E - this.shown) < 0.008) return; this.shown = this.E; const H = this.H, w = H.g.wrist; if (H.suit && H.suit.glow) H.suit.glow(this.E); if (w) w.how('hero', this.E); H.wait('charge', this.E); H.wait('throw', this.flat ? 0 : Math.min(1, this.E / COST.ball)); H.wait('fly', this.flat ? 0 : 1); }

  // ---------------------------------------------------------------- light behind him as he goes
  flying(dt) { const H = this.H, B = H.body, sp = B.vel.length(); if (B.air !== 'fly' || B.grounded || sp < 3) return; if (this.F.on && !this.F.hover) this.add(-(COST.fly + COST.flat * clamp((sp - 40) / 60, 0, 1) ** 2) * dt - TRICKLE * dt * 0.5); const low = this.E < 0.2 && !this.flat; if (low && !this.low) { H.say('dim'); for (const h of H.hands) H.buzz(h, 0.35, 160); } this.low = low; _d.copy(B.vel).divideScalar(sp); this.trail += Math.min(70, 12 + sp * 1.4) * dt; while (this.trail > 1) { this.trail -= 1; const k = Math.random() * sp * dt; _a.copy(B.pos).addScaledVector(_d, -0.7 - k); _a.x += rnd(-0.25, 0.25); _a.y += 0.9 + rnd(-0.35, 0.35); _a.z += rnd(-0.25, 0.25); WARM.col = Math.random() < 0.5 ? 0xffa834 : 0xffd98a; WARM.s0 = rnd(0.16, 0.34); this.S.B.puff(_a, _v.copy(_d).multiplyScalar(-1.2), WARM); } }

  // ---------------------------------------------------------------- balls of light
  // (one grows in your hand while you hold that trigger. The other as well, and it's the beam)
  hands(dt) { const H = this.H; if (!H.xr) return; for (const h of H.hands) { const on = h.here && !h.full && h.mine.trigger && h.trigger && !h.grip && !this.flat && !this.beaming && !this.X.busy; const g = this.grow[h.i]; if (!on) { if (g > 0 && (h.grip || this.beaming || h.full)) this.grow[h.i] = 0; continue; } if (g === 0 && this.E < COST.ball * 0.5) continue; this.grow[h.i] = Math.min(1, g + dt / 0.55); _a.copy(h.palm).addScaledVector(h.aim, 0.09); this.S.B.glow(_a, 0.05 + 0.14 * this.grow[h.i], SUN, 0.95); if (g < 1 && this.grow[h.i] >= 1) H.buzz(h, 0.5, 50); } }
  let(h) { const g = this.grow[h.i]; this.grow[h.i] = 0; if (g < 0.12 || this.beaming || !this.pay(COST.ball * g)) return; const f = h.raw && h.raw.fast ? h.raw.fast : h.vel, own = this.H.body.vel, s = Math.max(h.vel.length(), _b.subVectors(f, own).length()); _v.copy(s > h.vel.length() ? _b : h.vel);
    // (thrown: quicker than your hand was going, as if it weighed nothing. Only let go of: off it floats the way you're pointing)
    if (s > 0.9) _v.setLength(clamp(s * 4.2, 6, 26)); else _v.copy(h.aim).multiplyScalar(5); _v.add(own); this.lob(_a.copy(h.palm).addScaledVector(h.aim, 0.09), _v, 0.6 + 0.4 * g); }
  lob(p, v, k) { const b = this.balls.find(q => !q.on) || this.balls[0]; b.p.copy(p); b.v.copy(v); b.t = 0; b.k = k; b.on = true; this.S.snd.throwIt(); this.H.did('throw'); this.H.say('ball'); }
  fling(dt) {
    for (const b of this.balls) { if (!b.on) continue; b.t += dt; b.v.y -= 4.2 * dt; const s = b.v.length(), step = s * dt; _d.copy(b.v).divideScalar(s || 1); const R = this.S.cast(b.p, _d, step + 0.12); if (R.what || b.t > 6) { b.on = false; if (R.what) b.p.copy(R.p).addScaledVector(R.n, 0.05); this.bloom(b.p, R.what ? R.n : UP, b.k, R.who); continue; }
      b.p.addScaledVector(_d, step); this.S.B.glow(b.p, 0.24 * b.k, SUN, 1); if (Math.random() < dt * 40) { WARM.s0 = 0.13 * b.k; WARM.col = 0xffc45a; this.S.B.puff(b.p, null, WARM); } } this.fade(dt); }
  // where one lands: a burst of warm light, and everything it does
  bloom(p, n, k = 1, who = null) {
    const S = this.S, H = this.H; (this.flash || (this.flash = [])).push({ p: p.clone(), t: 0, k }); S.snd.bloom(); S.B.ring(p, n, { r0: 0.2, r1: 2.6 * k, life: 0.7, wide: 0.22, a: 0.55 }); for (let i = 0; i < 14; i++) { _v.set(n.x + rnd(-1, 1), n.y + rnd(-0.2, 1.2), n.z + rnd(-1, 1)).multiplyScalar(rnd(1, 3.4) * k); STAR.s0 = rnd(0.06, 0.14); STAR.life = rnd(0.6, 1.3); S.B.puff(p, _v, STAR); }
    if (H.raid.now) H.raid.now.ball(p, k); if (H.cars) H.cars.bang(p, 2.6 * k + 0.6, 0.85 * k); for (const c of S.people(p, 2.8 * k)) { if (c.id === 'jimmy' || c.down) continue; if (this.T.shades(c)) { if (c === who) S.hop(c, p); H.say('shades', { who: c, pos: p }); } } if (H.folk) H.folk.hit(p, null, 'ball', k, { r: 3.4 * k });
    _b.copy(p).addScaledVector(n, 0.5); const fy = this.T.ground(_b.x, _b.z); if (p.y - fy < 2.6) { _b.y = fy; this.T.flowers(_b, Math.round(9 * k), 1.3 * k); if (Math.random() < 0.6) this.T.sunflower(_b); }      // (it hit a hedge, or somebody: they come up at the foot of it)
    if (S.targets) for (const c of S.targets) if (c.live && c.top.distanceTo(p) < 1.5 * k) c.warm(1, true); for (const c of S.candles()) if (c.top.distanceTo(p) < 3 && c.light()) S.B.sparks(c.top, UP, 4); const its = H.g.items ? H.g.items.items : []; for (const it of its) if (!it.dead && !it.heldBy && it.pos.distanceToSquared(p) < 1) { S.hot.set(it, 1); S.brown(it, 1); } }
  fade(dt) { const L = this.flash; if (!L) return; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const u = f.t / 0.55; if (u >= 1) { L.splice(i, 1); continue; } this.S.B.glow(f.p, (0.5 + 1.1 * Math.sqrt(u)) * f.k, SUN, (1 - u) ** 1.6); } }

  // ---------------------------------------------------------------- the slide
  // up on a roof with the beam on the ground below: it's solid enough to sit on, and down he goes. Let go of it and you come down the ordinary way
  slide(dt, R) {
    const B = this.H.body, Q = this.S.B, f = this.H.g.room.floorAt; let s = this.sl; if (!s) { if (!R || R.what !== 'solid' || R.n.y < 0.5 || !B.grounded || B.pos.y - ((f ? f(B.pos.x, B.pos.z) : 0) || 0) < 1.8 || R.p.y > B.pos.y - 1.5 || Math.hypot(R.p.x - B.pos.x, R.p.z - B.pos.z) < 2.2) { this.slT = 0; return; } if ((this.slT = (this.slT || 0) + dt) < 0.45) return; s = this.sl = { a: B.pos.clone(), b: R.p.clone(), t: 0 }; s.a.y += 0.1; this.S.snd.up(); this.H.did('slide'); this.H.say('slide'); }
    s.t += dt; Q.beam(3, s.a, s.b, SLIDE, Math.min(1, s.t / 0.3)); _d.subVectors(s.b, B.pos); const l = _d.length(); if (l < 0.7 || s.t > 12 || (s.t > 0.6 && B.grounded)) { this.sl = null; this.slT = 0; return; } _d.divideScalar(l); B.set(_d.multiplyScalar(Math.min(10, 2 + s.t * 7, 1.5 + l * 2)), 11); STAR.s0 = 0.09; STAR.life = 0.7; if (Math.random() < dt * 30) Q.puff(_b.copy(B.pos), null, STAR); }

  // ---------------------------------------------------------------- the sunbeam
  beam(dt) {
    const H = this.H, S = this.S, [l, r] = H.hands; let on = this.btn.beam; if (H.xr) on = l.here && r.here && l.trigger && r.trigger && !l.grip && !r.grip && !l.full && !r.full && l.out > 0.3 && r.out > 0.3 && l.dir.dot(r.dir) > 0.3; if (on && (this.flat || !this.pay(COST.beam * dt))) on = false; if (on && !this.beaming) H.did('beam'); this.beaming = on; if (!on) this.sl = null; H.lit('beam', on); this.bk = clamp(this.bk + (on ? dt / 0.16 : -dt / 0.12), 0, 1); S.snd.palm(this.bk); if (this.bk <= 0) return;
    for (const h of H.hands) { const d = _d.copy(H.xr ? h.dir : H.look); if (H.xr) d.lerp(h.aim, 0.35).normalize(); _a.copy(h.palm).addScaledVector(d, 0.08); const R = S.cast(H.xr ? _a : H.eye, d, 90, true); S.B.beam(h.i, _a, R.p, LOOKS.palm, this.bk); if (H.raid.P && on && (H.xr || h.i)) H.raid.P.laser(h.i, H.xr ? _a : H.eye, d, R.d, dt, 2.5); S.B.glow(_a, 0.13, SUN, 0.8 * this.bk); if (h.i && on) this.slide(dt, R); if (R.what) { S.B.glow(_b.copy(R.p).addScaledVector(R.n, 0.05), 0.3 + R.d * 0.012, SUN, 0.75 * this.bk); S.warm(R, dt * 1.6, true); if (R.what === 'person' && this.T.shades(R.who)) H.say('shades', { who: R.who, pos: R.p });
        if (R.what === 'car' && on && (H.xr || h.i)) H.cars.laser('sun' + h.i, H.xr ? _a : H.eye, dt, 1.6); if (R.what === 'solid' && on && H.cars && (H.xr || h.i)) H.cars.post(R, d, dt, H.xr ? 0.5 : 1); if (R.what === 'solid' && R.n.y > 0.6 && (this.petals += dt * 9) > 1) { this.petals -= 1; this.T.flowers(R.p, 1, 0.45); if (Math.random() < 0.06) this.T.sunflower(R.p); } } } }
}
