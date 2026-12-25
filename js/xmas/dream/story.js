// THE STORY OF THE DREAM: how you get out of it.
//
//   go        you've driven off in it, and they know. Fetch the family: the sat nav's taking you to Nan's
//   collect   you're outside: they've plenty to say about it, and out they come (riders.js). Or go and drag them to it
//   run       everybody's in. NOW ESCAPE: the sat nav's taking you to the long straight, and the ramp bursts up out of the end of it (leap_set.js) as you come round onto it
//   ramp, air, slide    up it, over the sea wall, and down on the target on the beach. The car's on a line all the way (leap_path.js): it can't miss, but how well it lands is yours:
//             lean it left and right, and slow it or hurry it along
//   done      everybody out, dancing. Then the card, with the score: back to Nan's, or put the card away and stay on the beach
//
// THE SCORE: ten a second for keeping ahead of them, so much for each of theirs, for each of the family, for how quick you were and for how near the middle you came down.
// The best there's been is kept on this device.
import * as THREE from 'three';
import { fxBus } from '../../audio.js';
import { Riders } from './riders.js';
import { RAMP, LAND, G, at, near, heading, height, slope } from './leap_path.js';
import { Shore } from './leap_shore.js';

const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a)), KEEP = 'xm_dream_best', HOME = { name: "Nan's house", icon: 'home', emoji: '🏠', x: 0, z: 9.4, at: [0, 0] };
const FROM = -124, STRAIGHT = at(FROM, 0, {}), UP = { name: 'Escape ramp', icon: 'ramp', emoji: '🚀', x: STRAIGHT.x, z: STRAIGHT.z, at: [STRAIGHT.x, STRAIGHT.z] }, FOOT = { ...UP, x: at(-6, 0, {}).x, z: at(-6, 0, {}).z, at: [RAMP.x, RAMP.z] };      // (UP: a good way back up the straight, so you've a run at it)
const RINGS = [[2.6, 5000, 'BULLSEYE!'], [5.5, 3000, 'WHAT A LANDING!'], [9, 1500, 'NICE ONE!'], [LAND.r, 750, 'ON TARGET!'], [1e9, 300, 'YOU MADE IT!']], PTS = { second: 10, cop: 150, one: 250 };
const HERE = { x: HOME.x, z: 8 }, _o = {}, _n = {}, _v = V(), _b = V(), rest = () => new Promise(r => setTimeout(r, 0));

const SATNAV = { ramp: ['HOLD ON!', 'Straight up, flat out'], air: ['Recalculating…', 'Where\'s the road gone?'], slide: ['You have landed', 'Well done, everybody'] };      // (what the sat nav makes of it)

export class Story {
  constructor(d) { this.d = d; this.riders = new Riders(d); this.riders.onIn = (n, of) => this.inn(n, of); this.stage = 'off'; this.t = 0; this.set = null; this.loading = null; this.score = 0; this.parts = {}; try { this.best = Math.max(0, parseInt(localStorage.getItem(KEEP)) || 0); } catch (e) { this.best = 0; } }
  get D() { return this.d.o.driving; }
  get xr() { return this.d.o.xr(); }
  get flying() { return this.stage === 'ramp' || this.stage === 'air' || this.stage === 'slide' || this.stage === 'done'; }      // (show.js keeps its hints to itself)

  // ---------------------------------------------------------------- telling you
  say(t, secs = 6) { const H = this.d.o.hud; if (H && H.toast) H.toast(t, secs); if (this.d.show) this.d.show.wordT = Math.max(this.d.show.wordT, secs + 1.5); }
  todo(t) { const H = this.d.o.hud; if (H && H.objective && this.did !== t) { this.did = t; H.objective(t); } }
  nav(p) { const N = this.D.nav; if (N && N.hunt && this.place !== p) { this.place = p; N.hunt(true, { places: [p], police: () => this.d.cops && this.d.cops.running ? this.d.cops.about() : [], say: () => SATNAV[this.stage] || null }); } }
  add(k, n) { if (!(n > 0)) return; this.parts[k] = (this.parts[k] || 0) + n; this.score += n; }

  // ---------------------------------------------------------------- it begins
  start() { this.base = null; this.stage = 'go'; this.t = this.T = 0; this.score = 0; this.parts = {}; this.place = this.did = null; this.car = this.D.now || this.d.car; this.R = null; this.d.ease = 1; this.up = false; this.told = {}; this.late = 0;
    this.nav(HOME); this.first = 0.9; this.todo('GET THE FAMILY · follow the sat nav to Nan\'s'); }
  // (what the ramp and the beach are made of: fetched and built out of sight, a bit at a time, while they're all getting in)
  load() { return this.loading || (this.loading = import('./leap_set.js').then(async ({ LeapSet }) => { if (this.stage === 'off') return; const s = new LeapSet(this.d); await s.ready(rest); if (this.stage === 'off') { s.dispose(); return; } this.set = s; s.onBang = (x, y, z, big) => this.bang(x, y, z, big); if (this.up) this.rise(); }).catch(e => { this.loading = null; console.warn('dream: the ramp', e); })); }
  got() { this.add('Police', PTS.cop); }

  collect() { this.stage = 'collect'; this.T = 0; this.d.ease = 0.35; this.say(this.xr ? "Get everyone in the car! They'll come out to you, or grab hold of them and drag them" : "Get everyone in the car! They'll come out to you, or GRAB them and drag them", 7); this.riders.gather(this.car); this.riders.go = true; this.count(); this.load(); }
  count() { const R = this.riders; this.todo(`GET EVERYONE IN THE CAR · ${R.aboard} of ${R.all}`); }
  inn(n, of) { this.add('Family', PTS.one); this.d.g.sfx('ting', null, 0.3); if (this.stage === 'collect') this.count(); if (n >= of && this.stage === 'collect') this.run(); }
  run() { this.stage = 'run'; this.T = 0; this.d.ease = 1; this.d.g.sfx('stageup', null, 0.5); this.say(this.D.now ? "That's everybody! NOW ESCAPE! Get to the escape ramp: follow the sat nav" : "That's everybody! Get in and ESCAPE! Follow the sat nav to the ramp", 7); this.todo('ESCAPE! · get to the ramp'); this.nav(UP); this.load(); }
  rise() { if (!this.set || this.risen) return; this.risen = true; this.set.rise(2.4); const C = this.D.crash; { const L = this.set.solids(), P = this.d.g.room.park; if (C && C.more) C.more(L); if (P) P.shore = new Shore(P, L); } this.rumble(2.6); for (const h of this.d.g.player.hands) h.pulse && h.pulse(0.6, 400); this.riders.tell('ramp', 2, 1.4); this.say('🚀 THERE IT IS! Straight up it, and don\'t stop!', 5); }
  rumble(s) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; n.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(70, t); f.frequency.linearRampToValueAtTime(190, t + s); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.7, t + s * 0.3); g.gain.linearRampToValueAtTime(0.001, t + s); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + s); }

  // the car's been blown up (guns_cars.js), whoever was in it thrown clear: it's another car that's wanted, and then all of them in that
  lost(car) { if (this.stage === 'off' || this.stage === 'after' || this.flying) return; const R = this.riders, n = R.on ? R.spill(car, (t, f) => this.d.guns.cars.soon(t + 0.03, f)) : 0; if (!n && car !== this.car) return; if (n) { this.stage = 'collect'; this.T = 25; this.d.ease = 0.35; this.base = { x: car.x, z: car.z }; this.late = this.t; this.nav({ ...HOME, name: 'Your family', emoji: '👪', x: car.x, z: car.z, at: [car.x, car.z] }); this.todo("FIND ANOTHER CAR · they're all fine"); this.say("💥 They're all fine! But you'll need another car. Go and find one", 6); } else this.say("💥 That was your car! You'll need another one", 5); }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (this.stage === 'after') this.leaving(dt); if (this.stage === 'off') return; const d = this.d, me = this.D.now; this.t += dt; this.T += dt; if (me && !me.of) this.car = me; const c = this.car, h = d.at;
    if (this.first > 0 && (this.first -= dt) <= 0) this.say("🚨 The police know you've stolen this. You need to ESCAPE! First, go and get the family", 7);
    if (d.on && (this.stage === 'go' || this.stage === 'run')) this.add('Getting away', dt * PTS.second); this.riders.update(dt, c); if (this.set) this.set.update(dt, { t: this.t, car: c ? { x: c.x, y: (c.air ? c.air.y : c.y) || 0, z: c.z, ry: c.ry, v: c.v } : null, air: this.stage === 'air', landed: this.landed || null, me: me ? null : d.g.player.head });
    if (this.stage === 'go') { if (Math.hypot(h.x - HOME.x, h.z - 8) < 27) this.collect(); return; }
    if (this.stage === 'collect') { const R = this.riders, B = this.base || HERE; if (c.wreck) return;
      if (Math.hypot(c.x - B.x, c.z - B.z) > 45 && R.aboard < R.all && this.t - this.late > 16) { this.late = this.t; this.say(`Come back! You've left ${R.all - R.aboard === 1 ? 'somebody' : `${R.all - R.aboard} of them`} behind`, 4); if (!this.base) this.nav(HOME); }
      // (somebody who can't get to it: they've had long enough, they're in)
      if (this.T > 85 && Math.abs(c.v) < 1 && R.gap(c, B.x, B.z) < 22) { this.T = 78; const r = R.L.find(o => !o.in && !R.held(o.c)); if (r) R.board(r, c); } return; }
    if (this.stage === 'run') { if (!me) return; const p = near(me.x, me.z, _n), along = p.s > -170 && p.s < -8 && Math.abs(p.u) < 14, facing = Math.abs(turnTo(me.ry - RAMP.ry0)) < 1.1;
      if (!this.up && along && facing) { this.up = true; if (this.set) this.rise(); } this.nav(this.up && p.s < 4 && p.s > -175 || (along && p.s > FROM - 20) ? FOOT : UP);
      if (this.risen && p.s > -3 && p.s < 7 && Math.abs(p.u) < RAMP.w / 2 - 0.35 && Math.abs(turnTo(me.ry - heading(p.s))) < 0.9 && me.v > 1.5) this.mount(me, p); return; }
    if (this.stage === 'done') { if (this.T > 1.2 && !this.out) { this.out = true; this.party(); } if (this.T > 7 && !this.over) { this.over = true; this.finish(); } }
  }

  // ---------------------------------------------------------------- up it, off it, and down
  mount(me, p) { const y0 = this.y0 = this.d.g.room.park.ground(RAMP.x, RAMP.z); this.stage = 'ramp'; this.T = 0; this.d.ease = 0; this.R = { s: p.s, u: p.u, v: Math.max(5, me.v), dy: turnTo(me.ry - heading(p.s)), y: me.y || 0, yaw: 0, y0 }; this.D.brake = false; me.ride = (dt, x, y) => this.ride(me, dt, x, y); this.todo('HOLD ON!'); this.whoosh(3.2); }
  // a firework (the guns' own bang, thinner and further off)
  bang(x, y, z, big) { const X = this.d.guns && this.d.guns.sfx, t = performance.now(); if (!X || t - (this.bangT || 0) < 130) return; this.bangT = t; X.play('boom', _b.set(x, y, z), big ? 0.75 : 0.5, 1.25 + Math.random() * 0.7, 0.9); }
  whoosh(s) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1500, t + s); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.30, t + s * 0.8); g.gain.linearRampToValueAtTime(0.001, t + s * 1.15); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t + s * 1.2); }
  ride(me, dt, x, y) {
    const R = this.R, d = this.d, P = d.g.room.park, C = me.C; this.D.brake = false; if (!R || !(dt > 0)) return; const air = me.air || (me.air = { y: me.y || 0, tip: me.tip || 0, lean: 0 });
    if (this.stage === 'ramp') { const want = 20.7 + (y > 0 ? 1.5 : 1.7) * y; R.v += clamp(want - R.v, -14 * dt, 10 * dt); R.s += R.v * dt; const lim = RAMP.w / 2 - 0.5 - C.W / 2; R.yaw += (-x * 0.1 - R.yaw) * Math.min(1, dt * 6); R.u = clamp(R.u + x * R.v * 0.26 * dt, -lim, lim); R.dy *= Math.exp(-6 * dt);
      const o = at(R.s, R.u, _o), k = clamp(this.T / 0.35, 0, 1), y1 = Math.max(o.y + R.y0, R.s < 6 ? P.ground(o.x, o.z) : -9); me.x = o.x; me.z = o.z; me.ry = turnTo(o.ry + R.dy + R.yaw); air.y = R.y + (y1 - R.y) * k; air.tip = -o.up * k + (me.tip || 0) * (1 - k); air.lean = 0; me.v = R.v; me.spin += R.v * dt / C.r; me.st = clamp(x * 0.2, -0.3, 0.3); me.up = o.y;
      if (R.s >= RAMP.L) this.leave(me); return; }
    if (this.stage === 'air') { R.t += dt; const f = R.t / R.T, a = R.a; R.side += (clamp(x, -1, 1) * 4.2 - R.side) * Math.min(1, dt * 2.6); R.vx = clamp(R.vx + y * 2.4 * dt, R.v0 - 2, R.v0 + 2); me.x += (Math.sin(a) * R.vx - Math.cos(a) * R.side) * dt; me.z += (Math.cos(a) * R.vx + Math.sin(a) * R.side) * dt; R.vy -= G * dt; R.y += R.vy * dt;
      const fl = P.ground(me.x, me.z), near_ = clamp((R.y - fl) / 5, 0, 1); me.ry = turnTo(a - R.side * 0.035); const tip = -Math.atan2(R.vy, R.vx) * 0.72 * (R.vy < 0 ? near_ : 1); air.tip += (tip - air.tip) * Math.min(1, dt * 5); air.lean += (R.side * 0.028 * near_ - air.lean) * Math.min(1, dt * 4); air.y = R.y; me.v = R.vx; me.up = Math.max(0, R.y - fl); me.spin += R.vx * dt / C.r * 0.6;
      d.slow = 1 - 0.38 * Math.sin(Math.PI * clamp((f - 0.12) / 0.62, 0, 1)) ** 2; if (!R.said && R.t > 0.25) { R.said = true; this.riders.tell('air', 3, 0.55); }
      if (R.y <= fl && R.vy < 0) this.land(me, fl); return; }
    if (this.stage === 'slide') { R.v = Math.max(0, R.v - (R.v > 5 ? 8.2 : 5.5) * R.grip * dt); R.side *= Math.exp(-3 * dt); const a = R.a; me.x += (Math.sin(a) * R.v - Math.cos(a) * R.side) * dt; me.z += (Math.cos(a) * R.v + Math.sin(a) * R.side) * dt; R.turn += (x * 0.25 + R.spinTo - R.turn) * Math.min(1, dt * 2.2); me.ry = turnTo(a - R.turn); const fl = P.ground(me.x, me.z); R.b *= Math.exp(-4.5 * dt); air.y = fl + Math.abs(Math.sin(this.T * 9)) * R.b * 0.32; air.tip = Math.sin(this.T * 9) * R.b * 0.05; air.lean = 0; me.v = R.v; me.up = 0; me.spin += R.v * dt / C.r;
      if (R.v <= 0.01) { me.ride = me.air = null; me.v = 0; me.up = 0; this.stage = 'done'; this.T = 0; this.R = null; this.todo(''); this.nav({ name: 'Beach party', icon: 'ramp', emoji: '🏖️', x: me.x, z: me.z, at: [me.x, me.z] }); } }
  }
  leave(me) { const R = this.R, a = Math.atan(slope(RAMP.L)); this.stage = 'air'; this.T = 0; R.a = heading(RAMP.L); R.vx = R.v0 = R.v * Math.cos(a); R.vy = R.v * Math.sin(a); R.y = R.y0 + height(RAMP.L); R.side = 0; R.t = 0; R.T = (R.vy + Math.sqrt(R.vy * R.vy + 2 * G * R.y)) / G; this.d.away = true; this.d.g.sfx('whoosh', null, 0.8); for (const h of this.d.g.player.hands) h.pulse && h.pulse(1, 160); const N = this.d.cops; void N; void me; }
  land(me, fl) { const R = this.R, d = this.d, off = Math.hypot(me.x - LAND.x, me.z - LAND.z), i = RINGS.findIndex(q => off < q[0]), [, pts, word] = RINGS[i]; this.stage = 'slide'; this.T = 0; d.slow = 1; R.y = fl; R.v = R.vx * 0.78; { const on = (me.x - LAND.x) * Math.sin(RAMP.ry1) + (me.z - LAND.z) * Math.cos(RAMP.ry1), far = R.v > 5 ? (R.v * R.v - 25) / 16.4 + 25 / 11 : R.v * R.v / 11; R.grip = Math.max(1, far / Math.max(8, 26 - on)); }      // (as far as the heap of presents and into it, never on into the stage: there's a party to be had between the two)
    R.b = 1; R.turn = 0; R.spinTo = (Math.random() < 0.5 ? -1 : 1) * 0.5; this.landed = { ring: Math.min(3, i), x: me.x, z: me.z }; this.add('Landing', pts);
    if (this.set) this.set.land(me.x, me.z, Math.min(3, i)); if (d.cops) d.cops.stop(); d.stars = 0; this.riders.bump(1.6); this.riders.quiet = true; if (d.show) { d.show.thump(0.9, 48, 0, 0.35); d.show.thump(0.6, 80, 0.12, 0.2); } d.g.sfx('cheer', null, 0.9); for (const h of d.g.player.hands) h.pulse && h.pulse(1, 260); { const K = this.D.crash; if (K && K.kickV) K.kickV.y -= 0.5; } this.say(`🎯 ${word} +${pts.toLocaleString('en-GB')}`, 4); }
  // round the front of the car, where you can see them all from your seat
  party() { const c = this.car, s = Math.sin(c.ry), k = Math.cos(c.ry), P = this.d.g.room.park; this.riders.party((i, n) => { const a = (n > 1 ? i / (n - 1) - 0.5 : 0) * 2.1, r = 4.4 + (i % 2) * 1.1, lx = Math.sin(a) * r * 1.15, lz = Math.cos(a) * r + 1.2; void P; return { x: c.x + lx * k + lz * s, z: c.z - lx * s + lz * k, yaw: turnTo(c.ry + a + Math.PI) }; }); if (this.set && this.set.party) this.set.party(c); }

  // ---------------------------------------------------------------- the end of it: d is told, and the card's the show's
  tally() { const quick = Math.max(0, Math.round((420 - this.t) * 10)); if (this.landed && !this.parts.Quick) this.add('Quick', quick); const s = Math.round(this.score / 10) * 10, rec = s > this.best; if (rec) { this.best = s; try { localStorage.setItem(KEEP, String(s)); } catch (e) {} } return { score: s, best: this.best, rec, won: !!this.landed, lines: Object.entries(this.parts).map(([k, n]) => [k, Math.round(n / 10) * 10]) }; }
  finish() { this.d.win(); }
  // the card's been put away: the beach is yours, and home's on the sat nav. They all go back to Nan's once you've gone
  stay() { this.stage = 'after'; this.late = 0; this.place = null; const N = this.D.nav; if (N && N.hunt) N.hunt(false); this.todo(''); }

  // (twice a second: well away from it, and not looking back at them, they're at Nan's again. Further still, with the ramp behind you as well, and all of it's gone: it could begin again)
  leaving(dt) { if ((this.late -= dt) > 0) return; this.late = 0.5; const p = this.d.g.player, h = p.head, f = p.fwd, off = (x, z, near, far) => { const dx = x - h.x, dz = z - h.z, r = Math.hypot(dx, dz) || 1; return r > near && (r > far || (dx * f.x + dz * f.z) / r < 0.3); }, m = this.landed || LAND;
    if (!off(m.x, m.z, 48, 170)) return; const R = this.riders; if (R.L.some(r => R.held(r.c) || !off(r.c.rag.root.x, r.c.rag.root.z, 12, 120))) return; if (R.on) R.home(); const e = at(RAMP.L, 0, _o); if (off(m.x, m.z, 100, 230) && off(e.x, e.z, 60, 200)) this.d.wake(); }

  stop() { const D = this.D; if (this.stage === 'off') return; if (this.car) { this.car.ride = this.car.air = null; this.car.up = 0; } this.stage = 'off'; this.todo(''); this.riders.stop(); if (D && D.crash && D.crash.more) D.crash.more([]); if (this.d.g.room.park) this.d.g.room.park.shore = null; if (this.set) { this.set.stop && this.set.stop(); this.set.dispose(); this.set = null; } this.loading = null; this.risen = this.up = this.out = this.over = false; this.landed = null; this.R = null; this.d.ease = 1; this.d.away = false; this.place = null; }
  dispose() { this.stop(); }
}
