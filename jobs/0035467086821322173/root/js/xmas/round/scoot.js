// ONE OF THE NEIGHBOURS ON THEIR MOBILITY SCOOTER (people.js: who. fleet.js draws the scooters, crowd.js whoever's on them, and round.js has the lot). It steers with its front wheels like a real one, so it has to
// swing round things and can't turn on the spot. Down the left of the road at a good lick, easing off for the bends; round anything parked; stopping for anybody on foot; and if it's you stood there it's the horn, and a word.
//   does 'cruise'   round the roads. They'll stop for a natter with anybody they know, or with you
//   does 'race'     the two of them side by side, flat out, at about the speed you'd walk to the fridge
//   does 'track'    round and round the clubhouse car park
//   s.knock(x, z, k)   it's been hit, that way, that hard (0..1): it wobbles, spins round, or trundles off till something stops it, with them still on it and telling you all about it
//   s.x z ry v C       (TRAFFIC reads these: game.scooters.all)
import { sfx, fxBus } from '../../audio.js';
import { Way } from './ways.js';
const BACK = 0.17, WB = 0.84, LOCK = 0.52, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), { sin, cos, hypot, abs, sign } = Math, _o = { x: 0, z: 0, ux: 0, uz: 0 }, _p = { x: 0, z: 0 };
// its horn: a little electric peep, each one's its own note
export function peep(at, h, hz, n = 2) { const B = fxBus(); if (!B) return; const { ctx, out } = B, d = hypot(at.x - h.x, at.z - h.z), t0 = ctx.currentTime + 0.01, g = ctx.createGain(), p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 2.2; p.rolloffFactor = 1.2; if (p.positionX) { p.positionX.value = at.x; p.positionY.value = at.y + 0.9; p.positionZ.value = at.z; } else p.setPosition(at.x, at.y + 0.9, at.z);
  g.gain.value = 0; for (let i = 0; i < n; i++) { const t = t0 + i * 0.21, l = i === n - 1 ? 0.3 : 0.12; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.012); g.gain.setValueAtTime(0.16, t + l - 0.03); g.gain.linearRampToValueAtTime(0.0001, t + l); } const end = t0 + n * 0.21 + 0.4; for (const [k, v] of [[1, 0.6], [1.26, 0.4]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = 'square'; o.frequency.value = hz * k; q.gain.value = v; o.connect(q); q.connect(g); o.start(t0); o.stop(end); if (k === 1) o.onended = () => { g.disconnect(); p.disconnect(); }; } g.connect(p); p.connect(out); }

export class Scoot {
  constructor(R, p) {
    const P = p.P; this.R = R; this.p = p; this.does = P.does; this.trim = P.trim; this.C = { W: 0.64, L: 1.46 }; this.x = 1e6; this.z = 1e6; this.y = 0; this.ry = 0; this.v = 0; this.st = 0; this.roll = this.pitch = this.spin = 0; this.kick = 0; this.sx = this.sz = 0; this.hidden = true; this.out = false; this.way = P.does === 'track' ? null : new Way(R.park); this.off = 0; this.aim = 0; this.lat = 0; this.t = rnd(0, 9); this.stopT = 0; this.chatT = rnd(18, 40); this.beepT = 0; this.waveT = rnd(0, 8); this.hz = 430 + 45 * (P.seat || 0); this.state = 'go'; this.sT = 0; this.lost = 0; this.still = 0; this.lock = LOCK; this.quip = rnd(3, 9); this.blockT = 0; this.max = P.does === 'race' ? 1.15 : P.does === 'track' ? 3.9 : 3.5; }
  get yaw() { return this.ry; }
  get c() { return this.p.c; }
  // are they sat on it?
  get on() { const c = this.p.c; return !this.p.hidden && (!c || c.seated && !c.down); }
  put(x, z, ry) { this.x = x; this.z = z; this.ry = ry; this.y = this.R.high(x, z); this.v = this.st = this.kick = this.sx = this.sz = this.roll = this.pitch = 0; this.state = 'go'; this.stopT = 0; this.lost = 0; this.still = 0; this.hidden = false; this.out = true; const p = this.p; if (p.c) p.C.back(p.c, true); p.hidden = false; this.seat(); p.do(p.base, 0.01); }
  away() { this.hidden = true; this.out = false; this.x = this.z = 1e6; const p = this.p; if (p.c) p.C.back(p.c, true); p.hidden = true; p.hiddenT = Infinity; }
  say(bank, pri = 3) { const p = this.p, c = p.c; return c ? c.speak(bank, pri) : p.speak(bank, pri); }
  peep(n) { peep(this, this.R.h, this.hz, n); }
  // them, wherever it's got to (a full one of them too: npc.js keeps whoever's sat down on their seat, so it's the seat that's moved)
  seat() { const p = this.p, H = p.home, x = this.x - sin(this.ry) * BACK, z = this.z - cos(this.ry) * BACK; H.x = x; H.z = z; H.y = this.y; H.yaw = this.ry; const c = p.c; if (!c) { p.x = x; p.z = z; p.y = this.y; p.yaw = this.ry; return; } const s = c.home; s.x = x; s.z = z; s.yaw = this.ry; if (!c.seated || c.down) return; const r = c.rag.root; r.x = x; r.z = z; if (abs(this.v) > 0.02 || abs(this.kick) > 0.02) c.skip = 2; c.rag.yaw = c.faceYaw = this.ry; if (c.life && c.life.seat) { c.life.seat.x = x; c.life.seat.z = z; } }

  knock(x, z, k) {
    if (this.state === 'knocked' && this.sT < 0.35) return; const l = hypot(x, z) || 1, f = (x * sin(this.ry) + z * cos(this.ry)) / l, s = (x * cos(this.ry) - z * sin(this.ry)) / l; this.sx += x / l * k * 2.2; this.sz += z / l * k * 2.2; this.kick += (abs(s) > 0.35 ? -sign(s) : Math.random() < 0.5 ? 1 : -1) * (1.2 + k * 7.5) * (0.5 + 0.5 * abs(s)); this.roll += s * 0.12 * k; this.how = k > 0.55 && Math.random() < 0.6 ? 'trundle' : 'spin'; this.state = 'knocked'; this.sT = 0; this.far = rnd(0.12, 0.45) * (Math.random() < 0.5 ? -1 : 1); this.hitF = f; this.stopT = 0; this.say1 = false; sfx('thud', { x: this.x, y: this.y + 0.4, z: this.z }, 0.5 + 0.4 * k); const p = this.p; if (!p.c) p.do('rideWob', 0.12); }

  // ---- every picture. h: you
  step(dt, h) {
    const R = this.R, p = this.p, P = R.park; this.t += dt; this.sT += dt; if (!this.out) return; const c = p.c, on = this.on, dx = this.x - h.x, dz = this.z - h.z, d = this.d = hypot(dx, dz);
    // nobody on it: it rolls to a stop, and waits for them
    let want = 0, turn = this.st, brake = 3.2;
    if (!on) { this.gone = (this.gone || 0) + dt; brake = 1.1; this.empty = true; }
    else if (this.empty) { this.empty = false; this.gone = 0; this.state = 'huff'; this.sT = 0; this.stopT = 2.4; }
    else if (this.state === 'knocked') { const T = this.how === 'trundle' ? 3.4 : 1.5; if (!this.say1 && this.sT > 0.35) { this.say1 = this.say('knock', 4) || this.sT > 1.2; }
      if (this.how === 'trundle' && this.sT < T && this.sT > 0.3) { want = 2; turn = this.far; if (P.road(this.x + sin(this.ry) * 0.9, this.z + cos(this.ry) * 0.9) < -0.1 && this.bumped) { this.sT = T; this.v = 0; sfx('rustle', this, 0.8); this.hedge = true; } } else if (this.sT > T + (this.hedge ? 2.2 : 1.4)) { this.state = this.hedge || P.road(this.x, this.z) < 0.35 ? 'back' : 'go'; this.sT = 0; this.hedge = false; this.refind(); if (this.state === 'go') this.ready_(); } }
    else if (this.state === 'back') { want = -0.9; turn = -this.far; if (this.sT > 2.6 || this.sT > 1 && (this.bumped || P.road(this.x, this.z) > 1.3)) { this.state = 'go'; this.sT = 0; this.refind(); this.ready_(); } }
    else if (this.stopT > 0) { this.stopT -= dt; want = 0; if (this.stopT <= 0) this.go_(h); }
    else [want, turn] = this.drive(dt, h, d);
    // (whoever's a full one, sat there with nothing the matter: back in the crowd, and on their way)
    if (c && on && this.state !== 'knocked' && this.stopT <= 0 && this.away_(c, h, d, dt)) { p.C.back(c); }
    if (p.c && this.state !== 'knocked') want = Math.min(want, 0);
    // the wheels
    const a = want > this.v ? 1.5 : brake; this.v += clamp(want - this.v, -a * dt, a * dt); this.st += clamp(clamp(turn, -this.lock, this.lock) - this.st, -2.4 * dt, 2.4 * dt); const v = this.v, s = v * dt, w = v * Math.tan(this.st) / WB; this.ry = wrap(this.ry + (w + this.kick) * dt); this.kick *= Math.exp(-dt * 2.6); if (abs(this.kick) < 0.05) this.kick = 0; const q = Math.exp(-dt * 3.4); this.sx *= q; this.sz *= q;
    const x0 = this.x, z0 = this.z; _p.x = x0 + sin(this.ry) * s + this.sx * dt; _p.z = z0 + cos(this.ry) * s + this.sz * dt; this.bumped = false; if ((this.pushT = (this.pushT || 0) + 1) % 3 === this.R.turn % 3 || this.state !== 'go' || this.kick) { const ax = _p.x, az = _p.z, g = P.good; P.good = this.good || (this.good = { x: ax, z: az }); P.push(_p, 0.36); this.good = P.good; P.good = g; const m = hypot(_p.x - ax, _p.z - az); if (m > 0.004 && m > abs(s) * 0.4) { this.bumped = true; if (abs(v) > 1.2 && this.state === 'knocked') { this.v *= -0.25; this.kick += rnd(-1, 1); } else this.v *= 0.6; } if (m > 3) { _p.x = ax; _p.z = az; } } this.x = _p.x; this.z = _p.z; this.spin += (s + (this.kick ? this.kick * dt * 0.25 : 0)) / 0.15; this.still = want > 0.3 && hypot(this.x - x0, this.z - z0) < 0.15 * dt ? this.still + dt : Math.max(0, this.still - dt); if (this.still > 3.2 && this.state === 'go') { this.still = 0; this.state = 'back'; this.sT = 0; this.far = rnd(0.2, 0.5) * (Math.random() < 0.5 ? -1 : 1); }
    this.y += (R.high(this.x, this.z) - this.y) * Math.min(1, dt * 12); const sh = this.state === 'knocked' && this.sT < 1.4 ? (1 - this.sT / 1.4) * 0.11 * sin(this.sT * 17) : 0; this.roll += (clamp(w * v * 0.035, -0.09, 0.09) + sh - this.roll) * Math.min(1, dt * 9); this.pitch += (clamp((want - v) * -0.012, -0.02, 0.03) - this.pitch) * Math.min(1, dt * 6);
    p.tied = on && !c && (abs(this.v) > 0.7 || this.state === 'knocked'); this.seat(); if (!c && on) this.act(dt, h, d); }
  // time they were off? Not while they're talking, or got something of yours, or you're only just there
  away_(c, h, d, dt) { this.fullT = (this.fullT || 0) + dt; if (!p_calm(c)) { this.fullT = Math.min(this.fullT, 3); return false; } const k = d > 2.9 ? 1 : this.fullT > 15 ? 2 : 0; if (!k) return false; this.fullT = 0; if (k === 2) this.say_ = 'off'; this.go_(h); this.free = 6; return true; }
  refind() { if (this.way) { this.way.find(this.x, this.z, sin(this.ry), cos(this.ry)); } else if (this.R.loop) this.R.loop.find(this); }
  ready_() { this.say('off', 4); }
  go_(h) { const p = this.p; this.chatT = rnd(30, 60); if (!p.c) { p.do(p.base, 0.5); if (this.say_) { p.speak(this.say_, 4); this.say_ = null; } } }
  // what they're up to, by how it's going
  act(dt, h, d) {
    const p = this.p, m = p.move, busy = p.A.M && p.A.M.once || p.k > 0 && p.B.M && p.B.M.once; this.waveT -= dt; this.quip -= dt; if (this.free > 0) this.free -= dt; if (busy) return; const w = this.v * Math.tan(this.st) / WB, b = this.stopT > 0 ? this.chatting ? 'rideChat' : 'ride' : abs(w) > 0.75 && this.v > 1.6 ? w > 0 ? 'rideL' : 'rideR' : p.base; if (m !== b) p.do(b, 0.35);
    if (d > 9) return; const L = p.P.lines, f = (h.x - this.x) * sin(this.ry) + (h.z - this.z) * cos(this.ry); if (this.quip < 0 && p.speakT <= 0 && this.stopT <= 0) { this.quip = this.does === 'cruise' ? rnd(12, 24) : rnd(5, 9); p.speak(L.race ? 'race' : L.lap ? 'lap' : 'pass', 2); }
    if (this.waveT < 0 && f > 0.5 && d < 7 && this.v > 0.6 && this.does !== 'race') { this.waveT = rnd(16, 30); p.do('rideWave', 0.3); if (p.speakT <= 0) p.speak('pass', 3); } }

  // ---- where to, and how fast. -> [speed, bars]
  drive(dt, h, d) {
    const R = this.R, P = R.park, W = this.way || R.loop, fx = sin(this.ry), fz = cos(this.ry); if (this.way) W.follow(this.x, this.z); else W.follow(this); const v = this.v; let look = this.does === 'race' ? 1.9 : 1.9 + v * 0.55, max = this.max;
    if (this.does === 'race') { const o = this.mate; max = this.R.race.speed(this); if (o && o.out && o.on && this.R.race.on) { const g = -(this.gone_ || 0); max += clamp(g, -1.4, 1.4) * 0.16; if (g < -2.2) max *= 0.3; else if (g > 2.2) max *= 1.5; } }
    // what's in front: them on foot, cars, one another. And which side of it to go (looked at a few times a second, taking turns)
    if ((this.lookT = (this.lookT || 0) - dt) < 0) { this.lookT = rnd(0.13, 0.19); this.see(h, look, this.way ? W.lat : W.side(this)); }
    const e = clamp(this.lat - this.aim, -2.4 * dt, 2.4 * dt); this.aim += e; for (let k = 0; ; k++) { if (this.way) W.at(look, this.aim, _o); else W.at(this, look, this.aim, _o); if (k > 1 || !this.way || P.road(this.x + (_o.x - this.x) * 0.55, this.z + (_o.z - this.z) * 0.55) > 0.45) break; look *= 0.66; }      // (not across the corner of the grass)
    const ax = _o.x - this.x, az = _o.z - this.z, l = hypot(ax, az) || 1, lx = (ax * fz - az * fx) / l, lz = (ax * fx + az * fz) / l; let st = Math.atan(2 * lx / l * WB); this.lock = LOCK; if (lz < 0.15) { st = 0.9 * (sign(lx) || 1); this.lock = 0.9; max = Math.min(max, 1.1); } else if (abs(st) > LOCK * 0.98) { if ((this.round = (this.round || 0) + dt) > 3.5) { st = 0; if (this.round > 4.6) this.round = 0; } } else this.round = Math.max(0, (this.round || 0) - dt);      // (going round and round after somewhere that's inside the tightest it'll turn? Straight on for a bit, then)
    if (this.bend) max = Math.min(max, 2);
    max *= clamp(1.18 - abs(st) * 1.7 - (lz < 0.6 ? 0.35 : 0), 0.42, 1); if (this.front < 9) max = Math.min(max, Math.max(0, (this.front - 1.55) * 0.9)); if (this.wait > 0) { this.wait -= dt; max = 0; } if (max < 0.15 && !this.you && this.does !== 'race' && (this.stuckT = (this.stuckT || 0) + dt) > 2.2) { this.stuckT = 0; this.state = 'back'; this.sT = 0; this.far = this.lat > (this.way ? W.lat : 0) ? 0.35 : -0.35; } else if (max > 0.5) this.stuckT = 0;
    // you, in the way
    if (this.you && this.front < 5) { this.blockT += dt; this.beepT -= dt; if (this.beepT < 0 && !this.p.c) { this.beepT = rnd(3.2, 5); this.peep(this.blockT > 5 ? 3 : 2); const p = this.p; p.do(this.blockT > 6 ? 'rideFist' : 'rideBeep', 0.2); p.C.later(0.55, () => p.speak('beep', 4)); } } else if (this.blockT > 0) this.blockT = Math.max(0, this.blockT - dt * 0.5);
    // a natter
    if (this.does === 'cruise' && (this.chatT -= dt) < 0 && v > 0.5) { const f = (h.x - this.x) * fx + (h.z - this.z) * fz; if (d < 4.2 && f > -0.5 && !(this.free > 0) && !R.driving) { this.stopT = 13; this.chatting = true; this.p.look(h, 6); this.say('hello', 3); this.fullT = 0; } else { const o = R.someone(this, 4); if (o) { this.stopT = rnd(8, 12); this.chatting = true; this.p.look(o.at, this.stopT); if (o.c && !o.c.down && o.c.speakT <= 0 && d < 14) { o.c.lookAt = null; R.N.look && R.N.look(o.c, { x: this.x, y: this.y + 1.2, z: this.z }, 5); this.R.later(3, () => { if (!o.c.gone && !o.c.down) o.c.speak('chat', 2); }); } else if (!o.c) R.later(3, () => o.at.speak && o.at.speak('chat', 2)); this.say('chat', 2); } else this.chatT = 1.2; } }
    return [max, st]; }
  // how far off is the first thing in the way if they go on this far out from the middle?   (sets front, lat, you. at: how far out they are now)
  see(h, look, at) {
    const R = this.R, P = R.park, W = this.way, L = R.about(this), side = W ? W.left(look, this.does === 'race' ? 1.9 : 9) : 0, home = this.does === 'race' ? side - (this.lane || 0) * 1.02 : side, fx = sin(this.ry), fz = cos(this.ry), n = this.does === 'race' ? 1 : 9, over = Math.max(2.2, look); this.you = false; let best = -99, bl = home, bf = 9, bo = null;
    for (let i = 0; i < n; i++) { const o = home + (i & 1 ? -1 : 1) * Math.ceil(i / 2) * 0.62; if (W && o > side + 0.25) continue; let f = 12, who = null, edge = 0;
      for (const q of L) { const dx = q.x - this.x, dz = q.z - this.z, a = dx * fx + dz * fz; if (a < -0.3 || a > 11) continue; const e = abs(dx * fz - dz * fx - (o - at) * clamp((a - 0.3) / over, 0, 1)); if (e < q.r + 0.58 && a - q.r < f) { f = Math.max(0, a - q.r); who = q; } }
      for (let s = 1.6; s < 6.5; s += 1.6) { if (W) W.at(s, o, _o); else R.loop.at(this, s, o, _o); const g = P.road(_o.x, _o.z); if (g < 0.42 && g > -8) { edge = 1; break; } }      // (is there road there?)
      const score = Math.min(f, 11) - abs(o - home) * 0.4 - abs(o - this.lat) * 0.25 - edge * 5; if (score > best) { best = score; bl = o; bf = f; bo = who; } if (!i && f >= 11 && !edge) break; }
    { if (W) W.at(4.2, bl, _o); else R.loop.at(this, 4.2, bl, _o); this.bend = _o.ux * fx + _o.uz * fz < 0.72; }
    this.front = bf < 11 ? bf : 9; if (abs(bl - home) > 0.3 && abs(bl - this.lat) > 0.3 && R.carNear(this, 8.5)) { bl = this.lat; this.wait = 0.4; }      // (a car coming: not out in front of that)
    // (somebody on foot: they've the chance to move first)
    if (bo && bo.you && bf < 5) this.you = true; else if (this.blockT < 2.6 && this.d < 4.8 && !R.driving) { const a = (h.x - this.x) * fx + (h.z - this.z) * fz, e = abs((h.x - this.x) * fz - (h.z - this.z) * fx); if (a > 0.2 && a < 4.6 && e < 0.72) { this.you = true; this.front = Math.max(0, a - 0.35); bl = this.lat; } } this.lat = bl; }
}
const p_calm = (c) => !c.gone && !c.down && !c.have && c.state === 'idle' && c.rag.mode === 'anim' && c.speakT <= 0 && !c.voicePending && c.waveT <= 0 && c.jumpT <= 0 && !c.path && c.seated && c.atHome && !c.leaving && !(c.holdT > 0.02);
