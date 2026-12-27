// THE SUN HERO ('sunny': hero.js says how a hero's made, and what he's called): runs on sunshine. White and marmalade orange, a sunrise on his chest that lights up ray by ray as he fills.
//   CHARGE      both hands held open up to the sky: it pours in, and the rays on his chest fill (this.E, 0 to 1). By the fire or a lamp works indoors, slower; so does a hot mince pie. Out of doors a little always trickles in
//   PULSE       hold B or Y (the upper button of either hand, hero.js special): a ball of light grows in that hand, from a fist to over a metre in three seconds; let go and off it goes, straight and quick, where the hand's pointing. A little one knocks somebody over; a big one throws everybody and everything for metres round, and breaks the bad ones up. Where it lands it blooms: flowers, candles, toast, and everybody near gets sunglasses
//   SUNBEAM     point a hand, hold its trigger: a long warm beam from that palm, straight away. One from each, or the two brought together and it's one great big one
//   FLY         as the flyer does (flight.js), with a trail of light behind him, and flat out he's the fastest there is
//   and out of sunshine he droops: down he comes, gently, and nothing works till he's topped up
import * as THREE from 'three';
import { Sky, LOOKS, UP } from './sky.js'; import { Flight } from './flight.js'; import { Things } from './sunny_things.js'; import { Strong, STRONG_MOVES } from './strong.js';
import { early } from '../../early.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _v = V(), _d = V(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), SUN = 0xffb52e, WARM = { life: 0.9, s0: 0.30, s1: 0.05, a: 0.7, col: 0xffa834, drag: 1.5, rise: 0.2, wob: 0.05, shape: 2, glow: 1 }, DROP = { life: 0.55, s0: 0.05, s1: 0.02, a: 0.9, col: 0xffd36b, drag: 0.01, shape: 2, glow: 1 }, STAR = { life: 1, s0: 0.10, s1: 0.02, a: 1, col: 0xffe08a, drag: 2.4, rise: -0.5, shape: 3, glow: 1 };
const SLIDE = { w: 0.42, mid: 0xfff4cf, col: 0xffb52e, from: 0, a: 0.75 }, COST = { ball: 0.03, big: 0.27, beam: 0.10, fly: 0.004, flat: 0.018 }, TRICKLE = 0.018, POUR = 0.24, FULL = 1, BALLS = 6, GROW = 3, TAIL = { w: 0.1, mid: 0xfff4cf, col: 0xffb52e, from: 0.5, a: 0.55 }, REACH = 4, RAY = { ...LOOKS.palm, grow: 1 };

export default class SunHero {
  static info = { id: 'sunny', moves: [
    { id: 'fly', name: 'FLY', key: 'X', big: true, hold: true, how: { vr: 'Hold a fist out in front of you and squeeze', phone: 'Hold FLY and look where you want to go', pc: 'Hold X and look where you want to go' } },
    { id: 'pulse', name: 'PULSE', key: 'C', big: true, hold: true, how: { vr: 'Hold B or Y: it grows in that hand, the longer the bigger. Let go to fire it', phone: 'Hold PULSE, the longer the bigger, and let go', pc: 'Hold C, the longer the bigger, and let go' } },
    { id: 'charge', name: 'CHARGE', key: 'V', big: true, hold: true, how: { vr: 'Hold both open hands up to the sky', phone: 'Hold CHARGE', pc: 'Hold V' } },
    { id: 'beam', name: 'SUNBEAM', key: 'B', hold: true, how: { vr: 'Point a hand and hold its trigger. Both hands together make one big one', phone: 'Hold SUNBEAM', pc: 'Hold B' } },
    { id: 'slide', name: 'SUNBEAM SLIDE', press: false, how: { vr: 'On a roof: point the beam at the ground and hold it', phone: 'On a roof: hold SUNBEAM and look at the ground', pc: 'On a roof: hold B and look at the ground' } },
    ...STRONG_MOVES,
    { id: 'flat', name: 'FLAT OUT', press: false, how: { vr: 'Flying: put both fists out in front', phone: 'Flying: push the stick up as well', pc: 'Flying: hold W as well' } },
    { id: 'hover', name: 'HOVER', press: false, how: { vr: 'Flying: open your hands and hold both arms out', phone: 'Flying: pull the stick back', pc: 'Flying: hold S' } },
    { id: 'leap', name: 'GREAT JUMP', press: false, how: { vr: 'Outdoors, press A. Again in the air goes higher. Flying, it\'s a burst of speed', phone: 'Outdoors, tap JUMP. Again in the air goes higher. Flying, it\'s a burst of speed', pc: 'Outdoors, press Space. Again in the air goes higher. Flying, it\'s a burst of speed' } },
  ] };
  constructor(H) { this.H = H; this.S = this.F = this.T = null; this.E = 0.7; this.shown = -1; this.flat = false; this.balls = Array.from({ length: BALLS }, () => ({ p: V(), v: V(), t: 0, on: false, k: 1, s: 0, r: 0.1 })); this.pulses = [0, 1].map(() => ({ on: false, s: 0, t: 0, r: 0, p: V(), d: V(), a: 0, buzz: 0, full: false, fade: 0 })); this.btn = { charge: false, beam: false }; this.bk = [0, 0]; this.shot = [0, 1].map(() => ({ a: V(), d: V(), on: false })); this.one = 0; this.trail = 0; this.acc = 0; this.wasFull = false; this.palm = V(); this.lampT = 0; this.heat = 0; this.petals = 0; }
  async load() { this.S = await Sky.of(this.H); this.F = new Flight(this.H, this.S, { flat: 1.1 }); this.T = new Things(this.H, this.S); this.X = new Strong(this.H, this.S); }
  async rest() { await early(this.T.root, [], () => !this.H.dead); await this.S.rest(); }
  on() {
    this.S.start(); const E = this.H.g.extras; if (E && E.all) { this.pie = { id: 'sunhero', ate: (def) => this.ate(def) }; E.all.push(this.pie); this.of = E; } }
  off() { this.btn.charge = this.btn.beam = false; for (const q of this.pulses) { q.on = false; q.fade = 0; } this.bk[0] = this.bk[1] = this.one = 0; for (const b of this.balls) b.on = false; if (this.X) this.X.off(); if (this.F) this.F.off(); if (this.S) this.S.stop(); if (this.T) this.T.clear(); if (this.of) { const i = this.of.all.indexOf(this.pie); if (i >= 0) this.of.all.splice(i, 1); this.of = null; } const w = this.H.g.wrist; if (w) w.how('hero', null); }
  dispose() { if (this.T) this.T.dispose(); this.T = null; }
  // (something hot, and he's bright again: a mince pie, a cup of tea, gravy...)
  ate(def) { if (/pie|tea|coffee|chocolate|soup|gravy|pudding|roast|turkey|mulled|pizza/i.test(def.name || def.id || '')) { this.add(0.3); this.S.snd.bloom(); this.H.say('topup'); } }

  press(h, k) { if (this.F.air) return true; if (!this.flat && this.X.press(h, k)) return true; if (k === 'grip') return h.out > 0.4 && h.dir.y > -0.5 && !this.handy(h); return !this.handy(h); }
  jump() { return !this.flat && this.F.bound(12); }
  landed(hard) { this.F.land(hard); if (hard > 8 && !this.flat) this.X.stamp(Math.min(2, hard / 9)); }
  handy(h) { const a = h.raw && h.raw.aim; return !!(a && a.near); }
  release(h, k) { this.X.release(h, k); }
  button(id, down) {
    if (id === 'fly') { if (down && this.flat) { this.H.say('dim'); return false; } return this.F.button(down); } if (id === 'charge' || id === 'beam') { this.btn[id] = down; return true; }
    if (id === 'pulse') return this.special(this.H.hands[1], down); if (this.flat) { if (down) this.H.say('dim'); return false; } return this.X.button(id, down); }
  pay(n) { if (this.E < n * 0.5) return false; this.add(-n); return true; }
  add(n) { this.E = clamp(this.E + n, 0, FULL); }

  update(dt) {
    const H = this.H, S = this.S; this.charge(dt); this.F.no = this.flat; this.F.update(dt); if (!this.flat) this.X.update(dt, this.F); const A = this.F.on && !this.F.hover, C = this.X.up ? 'sky' : null, Q = this.charging || C ? 'sky' : this.beaming || this.pulses[1].on ? 'palm' : null; S.arms.want(A && this.F.two ? 'fist' : A ? C : Q, A && !C ? 'fist' : Q); if (!H.xr) for (const h of H.hands) if (S.arms.k[h.i] > 0.5) S.arms.palm(h.i, h.palm); this.flying(dt); this.pulse(dt); this.beam(dt); this.fling(dt); this.T.update(dt, H.eye); S.update(dt); this.show(dt); }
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
  show() { if (Math.abs(this.E - this.shown) < 0.008) return; this.shown = this.E; const H = this.H, w = H.g.wrist; if (H.suit && H.suit.glow) H.suit.glow(this.E); if (w) w.how('hero', this.E); H.wait('charge', this.E); H.wait('pulse', this.flat ? 0 : Math.min(1, this.E / (COST.ball + COST.big))); H.wait('fly', this.flat ? 0 : 1); }

  // ---------------------------------------------------------------- light behind him as he goes
  flying(dt) { const H = this.H, B = H.body, sp = B.vel.length(); if (B.air !== 'fly' || B.grounded || sp < 3) return; if (this.F.on && !this.F.hover) this.add(-(COST.fly + COST.flat * clamp((sp - 40) / 60, 0, 1) ** 2) * dt - TRICKLE * dt * 0.5); const low = this.E < 0.2 && !this.flat; if (low && !this.low) { H.say('dim'); for (const h of H.hands) H.buzz(h, 0.35, 160); } this.low = low; _d.copy(B.vel).divideScalar(sp); this.trail += Math.min(70, 12 + sp * 1.4) * dt; while (this.trail > 1) { this.trail -= 1; const k = Math.random() * sp * dt; _a.copy(B.pos).addScaledVector(_d, -0.7 - k); _a.x += rnd(-0.25, 0.25); _a.y += 0.9 + rnd(-0.35, 0.35); _a.z += rnd(-0.25, 0.25); WARM.col = Math.random() < 0.5 ? 0xffa834 : 0xffd98a; WARM.s0 = rnd(0.16, 0.34); this.S.B.puff(_a, _v.copy(_d).multiplyScalar(-1.2), WARM); } }

  // ---------------------------------------------------------------- balls of light
  // PULSE: B or Y gone down (hero.js special; the button, on a screen), and come up again. (Something in that hand already: it isn't for him)
  special(h, down) {
    const q = this.pulses[h.i]; if (!down) { if (q.on) this.fire(h, q); return true; } if (this.H.xr && (h.full || h.strong || this.X.got[h.i])) return false; if (this.flat || this.most() <= 0) { this.H.say('dim'); this.H.buzz(h, 0.25, 120); return true; }
    q.on = true; q.s = q.t = q.buzz = 0; q.full = false; q.r = 0.03; q.a = Math.random() * 6; q.fade = 1; this.point(h, q.d); this.H.buzz(h, 0.4, 40); return true; }
  // (as big as there's sunshine for)
  most() { return clamp((this.E - COST.ball - 0.02) / COST.big, this.E > 0.04 ? 0.08 : 0, 1); }
  // it grows, humming, bits of light going round it and into it. It hangs just off his palm and swings after it, so the hand's never inside it and there's always a way to see past
  pulse(dt) {
    const H = this.H, B = this.S.B, xr = H.xr, own = H.body.pos; let loud = 0, size = 0; for (const h of H.hands) { const q = this.pulses[h.i]; if (!q.on) continue; if (!h.here || this.flat) { q.on = false; continue; } q.t += dt; const top = this.most(); if (q.s < top) q.s = Math.min(top, q.s + dt / GROW); H.lit('pulse', true); loud = 1; size = Math.max(size, q.s);
      const r = xr ? 0.055 + 0.5 * q.s : 0.05 + 0.22 * q.s, k = 1 - Math.exp(-dt * 9), f = 1 - Math.exp(-dt * 20); q.r += (r - q.r) * k; this.point(h, _d); q.d.lerp(_d, f).normalize(); _a.copy(h.palm).addScaledVector(q.d, q.r + 0.07); if (!xr) _a.y -= 0.1 * q.s; _a.sub(own); if (q.t <= dt) q.p.copy(_a); else q.p.lerp(_a, f); _a.addVectors(q.p, own);
      const u = q.r * (1 + 0.05 * Math.sin(q.t * 23)), thin = 1 - 0.5 * q.s; B.glow(_a, u * 1.75, SUN, 0.75 * thin); B.glow(_a, u * 0.9, 0xffe08a, 0.9 * thin); q.a += dt * (5 + 7 * q.s); _v.set(-q.d.z, 0, q.d.x); if (_v.lengthSq() < 1e-4) _v.set(1, 0, 0); _v.normalize(); for (let i = 0; i < 4; i++) { const a = q.a * (i & 1 ? -1 : 1) + i * 1.57, c = Math.cos(a) * u, s = Math.sin(a) * u, t = i * 0.8; _b.copy(_a).addScaledVector(_v, c).addScaledVector(q.d, s * Math.sin(t)); _b.y += s * Math.cos(t); B.glow(_b, 0.03 + 0.16 * u, 0xffd36b, 0.8); }
      this.acc += dt * (14 + 26 * q.s); while (this.acc > 1) { this.acc -= 1; _b.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(u + 0.12 + 0.3 * q.s); _v.copy(_b).multiplyScalar(-1 / DROP.life).add(H.body.vel); B.puff(_b.add(_a), _v, DROP); }
      if ((q.buzz -= dt) <= 0) { q.buzz = 0.07; H.buzz(h, 0.06 + 0.5 * q.s * q.s, 60); } if (q.s >= 1 && !q.full) { q.full = true; B.ring(_a, q.d, { r0: 0.4, r1: 1.3, life: 0.45, wide: 0.12, a: 0.6 }); this.S.snd.full(); H.buzz(h, 1, 110); } }
    this.S.snd.pulse(loud, size); if (this.humming && !loud) H.lit('pulse', false); this.humming = loud > 0; }
  // off it goes. (Right up against a wall it's off there and then, this side of it)
  fire(h, q) {
    const H = this.H, s = q.s; q.on = false; this.add(-(COST.ball + COST.big * s)); _b.addVectors(q.p, H.body.pos); this.point(h, _d); if (!H.xr) { this.S.arms.jab(1); const R = this.S.cast(H.eye, _d, 90, true); if (R.d > 2) _d.subVectors(R.p, _b).normalize(); } _a.copy(H.xr ? h.palm : H.eye); const far = _a.distanceTo(_b), R = this.S.cast(_a, _v.subVectors(_b, _a).normalize(), far + q.r * 0.5), wall = R.what === 'solid'; if (wall) _b.copy(R.p).addScaledVector(R.n, 0.05);
    H.buzz(h, 0.5 + 0.5 * s, 60 + 120 * s); this.S.snd.fire(s); this.S.B.ring(_b, _d, { r0: q.r, r1: q.r * 2.4 + 0.2, life: 0.35, wide: 0.15, a: 0.6, go: 5 }); this.lob(_b, _v.copy(_d).multiplyScalar(34 - 8 * s).add(H.body.vel), 0.6 + 1.6 * s, s, H.xr ? q.r : 0.055 + 0.5 * s); if (wall) { const b = this.last; b.on = false; this.bloom(b.p, R.n, b.k, null, s); } }
  lob(p, v, k, s, r) { const b = this.last = this.balls.find(q => !q.on) || this.balls[0]; b.p.copy(p); b.v.copy(v); b.t = 0; b.k = k; b.s = s; b.r = r; b.on = true; this.H.did('pulse'); this.H.say('ball'); }
  // (the bigger it is the less it has to be aimed: anybody it as much as brushes. The bad ones: raid_powers.js, which asks for the same balls)
  fling(dt) {
    for (const b of this.balls) { if (!b.on) continue; b.t += dt; const s = b.v.length(), step = s * dt; _d.copy(b.v).divideScalar(s || 1); const R = this.S.cast(b.p, _d, step + b.r * 0.5 + 0.08); let who = R.what === 'person' ? R.who : null, hit = !!R.what; if (hit) b.p.copy(R.p).addScaledVector(R.n, 0.05); else if (b.r > 0.12 && b.t > 0.03) for (const c of this.S.people(b.p, b.r + 0.25)) { if (c.id === 'jimmy' || c.down) continue; const q = c.rag.parts.chest.body.position; if (Math.abs(q.y - b.p.y) < b.r + 0.6) { who = c; hit = true; break; } }
      if (hit || b.t > REACH) { b.on = false; this.bloom(b.p, R.what ? R.n : UP, b.k, who, b.s); continue; }
      b.p.addScaledVector(_d, step); const r = b.r * (1 + 0.06 * Math.sin(b.t * 31)), B = this.S.B; B.glow(b.p, r * 1.9, SUN, 0.95); B.glow(b.p, r, 0xffe08a, 1); TAIL.w = r * 0.55; TAIL.from = r * 3; B.beam(4, _a.copy(b.p).addScaledVector(_d, -Math.min(s * b.t, r * 6)), b.p, TAIL, 1); if (Math.random() < dt * 50) { WARM.s0 = 0.08 + 0.5 * r; WARM.col = 0xffc45a; _a.set(rnd(-r, r), rnd(-r, r), rnd(-r, r)).add(b.p); B.puff(_a, null, WARM); } } this.fade(dt); }
  // where one lands: a burst of warm light, and everything it does
  bloom(p, n, k = 1, who = null, s = 0) {
    const S = this.S, H = this.H, off = p.distanceTo(H.eye); (this.flash || (this.flash = [])).push({ p: p.clone(), t: 0, k: k * clamp(off / 5, 0.35, 1) }); S.snd.bloom(); if (s > 0.15) { S.snd.burstIt(s * clamp(1.2 - off / 60, 0.3, 1)); S.B.dust(p, n, Math.round(6 + 10 * s), 0.6 + s); for (const h of H.hands) H.buzz(h, clamp(s * (1.1 - off / 25), 0.05, 1), 90 + 140 * s); S.B.ring(p, UP, { r0: 0.4, r1: 3.4 * k, life: 0.5, wide: 0.3, a: 0.5 }); } S.B.ring(p, n, { r0: 0.2, r1: 2.6 * k, life: 0.7, wide: 0.22, a: 0.55 }); for (let i = 0, m = 12 + 12 * s; i < m; i++) { _v.set(n.x + rnd(-1, 1), n.y + rnd(-0.2, 1.2), n.z + rnd(-1, 1)).multiplyScalar(rnd(1, 3.4) * k); STAR.s0 = rnd(0.06, 0.14); STAR.life = rnd(0.6, 1.3); S.B.puff(p, _v, STAR); }
    if (H.raid.now) H.raid.now.ball(p, k, s); if (H.cars) H.cars.bang(p, 2.6 * k + 0.6, 0.85 * k); for (const c of S.people(p, 2.8 * k)) { if (c.id === 'jimmy' || c.down) continue; if (this.T.shades(c)) { if (c === who) S.hop(c, p); H.say('shades', { who: c, pos: p }); } } if (H.folk) H.folk.hit(p, null, 'ball', k, { r: 3.4 * k });
    _b.copy(p).addScaledVector(n, 0.5); const fy = this.T.ground(_b.x, _b.z); if (p.y - fy < 2.6) { _b.y = fy; this.T.flowers(_b, Math.round(9 * Math.min(k, 1.5)), 1.3 * k); if (Math.random() < 0.6) this.T.sunflower(_b); }      // (it hit a hedge, or somebody: they come up at the foot of it)
    if (S.targets) for (const c of S.targets) if (c.live && c.top.distanceTo(p) < 1.5 * k) c.warm(1, true); for (const c of S.candles()) if (c.top.distanceTo(p) < 3 && c.light()) S.B.sparks(c.top, UP, 4); const its = H.g.items ? H.g.items.items : []; for (const it of its) { if (it.dead || it.heldBy) continue; _d.subVectors(it.pos, p); const d = _d.length(), r = 3.4 * k; if (d < 1) { S.hot.set(it, 1); S.brown(it, 1); } if (s > 0.1 && d < r && d > 0.01) { _d.divideScalar(d); it.resting = false; it.vel.addScaledVector(_d, 6 * s * (1 - d / r) + 0.6); it.vel.y += 2.2 * s; } } }
  fade(dt) { const L = this.flash; if (!L) return; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const u = f.t / 0.55; if (u >= 1) { L.splice(i, 1); continue; } this.S.B.glow(f.p, (0.5 + 1.1 * Math.sqrt(u)) * f.k, SUN, (1 - u) ** 1.6); } }

  // ---------------------------------------------------------------- the slide
  // up on a roof with the beam on the ground below: it's solid enough to sit on, and down he goes. Let go of it and you come down the ordinary way
  slide(dt, R) {
    const B = this.H.body, Q = this.S.B, f = this.H.g.room.floorAt; let s = this.sl; if (!s) { if (!R || R.what !== 'solid' || R.n.y < 0.5 || !B.grounded || B.pos.y - ((f ? f(B.pos.x, B.pos.z) : 0) || 0) < 1.8 || R.p.y > B.pos.y - 1.5 || Math.hypot(R.p.x - B.pos.x, R.p.z - B.pos.z) < 2.2) { this.slT = 0; return; } if ((this.slT = (this.slT || 0) + dt) < 0.45) return; s = this.sl = { a: B.pos.clone(), b: R.p.clone(), t: 0 }; s.a.y += 0.1; this.S.snd.up(); this.H.did('slide'); this.H.say('slide'); }
    s.t += dt; Q.beam(3, s.a, s.b, SLIDE, Math.min(1, s.t / 0.3)); _d.subVectors(s.b, B.pos); const l = _d.length(); if (l < 0.7 || s.t > 12 || (s.t > 0.6 && B.grounded)) { this.sl = null; this.slT = 0; return; } _d.divideScalar(l); B.set(_d.multiplyScalar(Math.min(10, 2 + s.t * 7, 1.5 + l * 2)), 11); STAR.s0 = 0.09; STAR.life = 0.7; if (Math.random() < dt * 30) Q.puff(_b.copy(B.pos), null, STAR); }

  // ---------------------------------------------------------------- the sunbeam
  // (which way a hand's pointing: down his arm, and with it bent more the way the hand itself is)
  point(h, out) { out.copy(h.dir); return this.H.xr ? out.lerp(h.aim, 0.75 - 0.4 * h.out).normalize() : out.copy(this.H.look); }
  // one from each hand that has its trigger held; the two brought close together run into one, twice as wide and half as strong again
  beam(dt) {
    const H = this.H, S = this.S, xr = H.xr, T = this.shot; let n = 0, slid = null; for (const h of H.hands) { const s = T[h.i]; s.was = s.on; s.on = !this.flat && !this.pulses[h.i].on && (xr ? h.here && h.trigger && h.mine.trigger && !h.grip && !h.full && !h.strong && !this.X.got[h.i] : this.btn.beam); if (s.on) n++; }
    if (n && !this.pay(COST.beam * dt * (n > 1 ? 1 : 0.6))) { T[0].on = T[1].on = false; n = 0; } const on = n > 0; if (on && !this.beaming) H.did('beam'); this.beaming = on; H.lit('beam', on); if (!on) this.sl = null; let loud = 0;
    for (const h of H.hands) { const s = T[h.i], k = this.bk[h.i] = clamp(this.bk[h.i] + (s.on ? dt / 0.1 : -dt / 0.12), 0, 1); loud = Math.max(loud, k); if (s.on && !s.was && xr) H.buzz(h, 0.55, 60); if (k > 0) { this.point(h, s.d); s.a.copy(h.palm).addScaledVector(s.d, 0.08); } }
    S.snd.palm(Math.min(1, loud * (0.8 + 0.4 * this.one))); const [l, r] = T, near = l.a.distanceTo(r.a), both = xr && l.on && r.on && l.d.dot(r.d) > 0.8 && near < (this.one > 0.5 ? 0.46 : 0.36); this.one = clamp(this.one + (both ? dt / 0.18 : -dt / 0.18), 0, 1); if (loud <= 0) return;
    const j = this.one * this.one * (3 - 2 * this.one); if (j > 0) { _a.addVectors(l.a, r.a).multiplyScalar(0.5); _b.addVectors(l.d, r.d).normalize(); for (const s of T) { s.a.lerp(_a, j); s.d.lerp(_b, j).normalize(); } } RAY.grow = 1 + 0.9 * j; this.humT = (this.humT || 0) - dt; const hum = xr && this.humT <= 0; if (hum) this.humT = 0.09;
    for (const h of H.hands) { const s = T[h.i], k = this.bk[h.i], d = s.d; if (k <= 0) continue; const from = xr ? s.a : H.eye, hot = s.on && (xr || h.i), R = S.cast(from, d, 90, true); _b.copy(R.p); if (hum && s.on) H.buzz(h, 0.12 + 0.14 * j, 50);
      if (j < 0.98 || h.i) S.B.beam(h.i, s.a, _b, RAY, k); if (H.raid.P && hot) H.raid.P.laser(h.i, from, d, R.d, dt, 2.5 + 1.5 * j); S.B.glow(s.a, 0.13 * RAY.grow, SUN, 0.8 * k); if (s.on && (!slid || h.i)) { slid = this.slide1 || (this.slide1 = { what: '', p: V(), n: V() }); slid.what = R.what; slid.p.copy(R.p); slid.n.copy(R.n); }
      if (R.what) { S.B.glow(_b.addScaledVector(R.n, 0.05), (0.3 + R.d * 0.012) * RAY.grow, SUN, 0.75 * k); S.warm(R, dt * 1.6, true); if (R.what === 'person' && this.T.shades(R.who)) H.say('shades', { who: R.who, pos: R.p });
        if (R.what === 'car' && hot) H.cars.laser('sun' + h.i, from, dt, 1.6 + j); if (R.what === 'solid' && hot && H.cars) H.cars.post(R, d, dt, xr ? 0.8 : 1); if (R.what === 'solid' && R.n.y > 0.6 && (this.petals += dt * 9) > 1) { this.petals -= 1; this.T.flowers(R.p, 1, 0.45); if (Math.random() < 0.06) this.T.sunflower(R.p); } } }
    if (on) this.slide(dt, slid); }
}
