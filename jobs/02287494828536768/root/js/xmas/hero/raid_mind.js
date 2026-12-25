// WHAT GOES ON IN A BAD ROBOT'S HEAD (raid.js): lands, looks round, spots you, comes for you, finds its own place round you, waits its turn, winds up so you can see it coming, and has a go. Where it is and what it's up to is said here;
// what that looks like is foe.js's.  M.st, what it's doing:
//   drop land look   come (to its place) hold (in it)   go wind swing back (a go at you)   aim fire (the flyers; and all of them if you're up out of reach)   leap (over whatever's in the way)
//   reel (it's been hit)   tied stuck lost blind (the heroes' doing)   held thrown   wait (you've gone indoors: they never do)   jeer (you're spent)   leave
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _d = V(), HIT = {}, UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const KIND = {
  walker: { hp: 2, walk: 1.5, run: 3.3, ring: 2.9, reach: 1.3, wind: 0.95, hurt: 0.17, tall: 1.75, r: 0.45 },
  big: { hp: 6, walk: 1.05, run: 1.9, ring: 4.2, reach: 1.95, wind: 1.4, hurt: 0.28, tall: 2.4, r: 0.7, heavy: true },
  flyer: { hp: 1, walk: 2, run: 5, ring: 6.2, reach: 0, wind: 1.05, hurt: 0.11, tall: 1.0, r: 0.5 },
};
const GRAV = 14, BUSY = new Set(['go', 'wind', 'swing', 'aim', 'fire']), LOOSE = new Set(['reel', 'tied', 'stuck', 'held', 'roped', 'thrown', 'lost', 'blind', 'drop', 'land', 'leave']);

export class Mind {
  // (F, K: whose it is, and what it's like, if it isn't a robot)
  constructor(R, f, kind, easy, F = R.F, K = KIND[kind]) { this.R = R; this.H = R.H; this.f = f; this.F = F; f.mind = this; this.kind = kind; this.K = K; this.hp = this.K.hp; this.easy = easy; this.st = 'drop'; this.t = 0; this.vy = -14; this.off = 0; this.cool = rnd(1.2, 2.5); this.stop = 0; this.jeerT = rnd(2, 6); this.bob = rnd(0, 6); this.seen = false; this.farT = 0; this.goal = V(); this.to = V(); this.from = V(); this.fly = !!K.fly || kind === 'flyer'; this.aimAt = 0; this.shot = false; this.dizzy = 0; }
  get busy() { return BUSY.has(this.st); }
  get out() { return LOOSE.has(this.st); }
  set(st) { this.st = st; this.t = 0; this.shot = false; }
  din(id, p, k) { this.R.noise(this, id, p, k); }
  floor(x, z) { return this.H.body.floor(x, z); }
  // how far off you are, and how far round from the way it's facing
  me() { const p = this.f.pos, e = this.H.eye; this.dx = e.x - p.x; this.dz = e.z - p.z; this.d = Math.hypot(this.dx, this.dz); this.way = Math.atan2(this.dx, this.dz); }
  face(yaw, k, dt) { this.f.yaw = turn(this.f.yaw + clamp(turn(yaw - this.f.yaw), -k * dt, k * dt)); }
  pose(p) { if (this.f.pose !== p) this.f.pose = p; }
  // legs: with one it hops, with none it crawls
  get pace() { const h = this.f.has || {}; return this.fly || h.legL !== false && h.legR !== false ? 1 : Math.max(0.2, this.f.slow || 0.5); }
  get armed() { const h = this.f.has || {}; return this.fly || h.armL !== false || h.armR !== false; }

  // ---------------------------------------------------------------- a step that way, round whoever's in the way, and stopped by whatever's solid. (stop: how long it's been getting nowhere)
  walk(tx, tz, sp, dt) {
    const f = this.f, p = f.pos, v = f.vel, R = this.R; let dx = tx - p.x, dz = tz - p.z; const l = Math.hypot(dx, dz); sp = Math.min(sp * this.pace, l * 2.2); if (l > 1e-3) { dx = dx / l * sp; dz = dz / l * sp; }
    // (keep off each other, off everybody who lives here, and out of your face)
    for (const M of R.L) if (M !== this && !M.fly) { const x = p.x - M.f.pos.x, z = p.z - M.f.pos.z, q = Math.hypot(x, z), r = 0.85 + this.K.r; if (q < r && q > 1e-3) { const k = (r - q) * 3 / q; dx += x * k; dz += z * k; } }
    const c = R.folk(p, 1.5); if (c) { const x = p.x - c.x, z = p.z - c.z, q = Math.hypot(x, z) || 1, k = (1.6 - Math.min(1.5, q)) * 3, s = (dx * z - dz * x) > 0 ? 1 : -1; dx += x / q * k + z / q * s * sp; dz += z / q * k - x / q * s * sp; }
    const e = this.H.eye, ex = p.x - e.x, ez = p.z - e.z, eq = Math.hypot(ex, ez), near = this.K.r + 0.72; if (eq < near && !R.up) { const k = (near - eq) * 6 / (eq || 1); dx += ex * k; dz += ez * k; }
    const u = Math.min(1, dt * 7); v.x += (dx - v.x) * u; v.z += (dz - v.z) * u; v.y = 0; const x0 = p.x, z0 = p.z; this.slide(p.x + v.x * dt, p.z + v.z * dt); const went = Math.hypot(p.x - x0, p.z - z0); if (dt > 0) { v.x = (p.x - x0) / dt; v.z = (p.z - z0) / dt; } if (sp > 0.5 && went < sp * dt * 0.3) this.stop += dt; else this.stop = Math.max(0, this.stop - dt * 2);
    return l; }
  slide(x, z) { const p = this.f.pos, R = this.R; _a.set(x, 0, z); R.solid(_a, this.K.r * 0.7); if (R.indoors(_a.x, _a.z)) { if (!R.indoors(p.x, _a.z)) _a.x = p.x; else if (!R.indoors(_a.x, p.z)) _a.z = p.z; else return; } const y = this.floor(_a.x, _a.z); if (y - p.y > 0.75) return; p.x = _a.x; p.z = _a.z; p.y = y > p.y ? y : Math.max(y, p.y - 0.12); }
  // its own place round you
  place(out, ring = this.K.ring) { const e = this.H.eye, a = this.R.front + this.off; return out.set(e.x + Math.sin(a) * ring, 0, e.z + Math.cos(a) * ring); }

  // ---------------------------------------------------------------- once a picture
  update(dt) {
    const f = this.f, p = f.pos, R = this.R; this.t += dt; this.me(); this.cool -= dt; if (this.dizzy > 0) this.dizzy -= dt; const h = f.has || {};
    // (foe.js has it: it's down, or its head's off, or it's flying through the air)
    if (f.own && this.st !== 'held' && this.st !== 'roped' && this.st !== 'drop' && this.st !== 'leave') { if (this.st !== 'reel' && this.st !== 'thrown') this.reel(0.3); this.long = Math.max(this.long, this.t + 0.15); return; }
    if (R.spent && !this.out && this.st !== 'jeer') { this.set('jeer'); this.jeerT = rnd(0.1, 0.8); }
    if (this.fly && this.st !== 'held' && this.st !== 'roped' && this.st !== 'thrown' && this.st !== 'drop') return this.wing(dt);
    switch (this.st) {
      case 'drop': { this.vy -= 12 * dt; p.y += this.vy * dt; this.pose(this.fly ? 'fly' : 'wind'); const g = this.floor(p.x, p.z) + (this.fly ? 2.3 : 0); if (p.y <= g) { p.y = g; f.vel.set(0, 0, 0); this.set('land'); if (!this.fly) R.landed(this, 1); } return; }
      case 'land': this.pose('stand'); this.still(dt); if (this.t > (this.easy ? 1.1 : 0.7)) this.set('look'); return;
      // (it looks one way, and the other, and there you are)
      case 'look': this.pose('stand'); this.still(dt); if (this.t < 0.9) f.yaw = turn(f.yaw + Math.cos(this.t * 7) * 1.6 * dt); else this.face(this.way, 5, dt); if (this.t > 1.3) { R.spotted(this); this.set('come'); } return;
      case 'come': case 'hold': case 'wait': return this.come(dt);
      case 'go': { this.pose(this.d > 3 ? 'run' : 'walk'); this.face(this.way, 6, dt); this.walk(this.H.eye.x, this.H.eye.z, this.d > 3 ? this.K.run : this.K.walk * 1.35, dt); if (R.up || R.inside) return this.set('come'); if (this.d < this.K.reach + 0.15) { this.foil = 0; this.set('wind'); this.din('wind', p, 0.9); R.warn(this); } else if (this.t > 5 || this.stop > 0.9) this.foiled(); return; }
      case 'wind': { this.pose('wind'); this.still(dt); const T = this.K.wind * R.slack * (this.easy ? 1.5 : 1); if (this.t < T - 0.24) this.face(this.way, 3.2, dt); if (this.t >= T) { this.set('swing'); this.pose('swing'); this.din('swipe', p, 0.9); } return; }
      case 'swing': this.pose('swing'); this.still(dt); if (!this.shot && this.t > 0.15) { this.shot = true; R.strike(this); } if (this.t > 0.5 && this.st === 'swing') { this.set('back'); this.cool = rnd(2, 3.6) * R.slack; } return;
      case 'back': this.pose('walk'); this.face(this.way, 3, dt); this.place(_b); this.walk(_b.x, _b.z, this.K.walk, dt); if (this.t > 1.3) this.set('come'); return;
      // up out of reach: whatever's lying about's thrown up at you
      case 'aim': this.pose('wind'); this.still(dt); this.face(this.way, 4, dt); if (this.t > this.K.wind * 1.1 * R.slack) { this.set('fire'); this.pose('swing'); } return;
      case 'fire': this.pose('swing'); this.still(dt); if (!this.shot && this.t > 0.16) { this.shot = true; if (this.clear()) R.shots.lump(_a.set(p.x, p.y + this.K.tall * 0.95, p.z), this); } if (this.t > 0.55) { this.set('come'); this.cool = rnd(3.5, 6) * R.slack; } return;
      case 'leap': { const u = Math.min(1, this.t / this.T); if (this.t < 0) { this.pose('wind'); this.still(dt); this.face(Math.atan2(this.to.x - p.x, this.to.z - p.z), 6, dt); return; } this.pose('run'); const y0 = this.from.y, y1 = this.to.y; p.set(this.from.x + (this.to.x - this.from.x) * u, y0 + (y1 - y0) * u + this.high * 4 * u * (1 - u), this.from.z + (this.to.z - this.from.z) * u); f.vel.set((this.to.x - this.from.x) / this.T, 0, (this.to.z - this.from.z) / this.T); if (u >= 1) { p.y = y1; f.vel.set(0, 0, 0); R.landed(this, 0.7); this.stop = 0; this.set(this.seen ? 'come' : 'land'); } return; }
      case 'reel': if (this.t > this.long) { this.stop = 0; this.set('come'); this.cool = Math.max(this.cool, 0.8); } return;
      case 'tied': case 'stuck': this.pose(this.st === 'tied' ? 'held' : 'stagger'); f.vel.set(0, 0, 0); f.yaw = turn(f.yaw + Math.sin(this.t * 21) * 1.1 * dt * (Math.sin(this.t * 2.3) > 0 ? 1 : 0.2)); if (this.t > this.long) { this.free(); this.set('come'); this.cool = 1.5; } return;
      case 'lost': this.pose('stand'); this.still(dt); f.yaw = turn(f.yaw + Math.sin(this.t * 3.4 + this.bob) * 3 * dt); if (this.t > this.long) { this.cool = 1.2; this.set('come'); } return;
      // it can't see: off it goes, and into things
      case 'blind': { this.pose('walk'); if (!this.goal.w0 || this.t > this.goal.w0 || this.stop > 0.35) { if (this.stop > 0.35) this.din('clank', p, 0.5); this.stop = 0; this.goal.w0 = this.t + rnd(0.7, 1.6); const a = rnd(0, 6.28); this.goal.set(p.x + Math.sin(a) * 4, 0, p.z + Math.cos(a) * 4); } this.face(Math.atan2(this.goal.x - p.x, this.goal.z - p.z), 5, dt); this.walk(this.goal.x, this.goal.z, this.K.walk * 1.4, dt); if (this.t > this.long && h.head !== false) { R.P.unhat(this); this.set('come'); } return; }
      case 'jeer': this.pose('jeer'); this.still(dt); this.face(this.way, 3, dt); if (this.d < 2.4) { this.place(_b, 3.2); this.walk(_b.x, _b.z, this.K.walk, dt); } if ((this.jeerT -= dt) < 0) { this.jeerT = rnd(2.2, 4); R.jeer(this); } if (!R.spent && this.t > 0.4) { this.set('back'); this.cool = rnd(1.5, 3); } return;
      case 'held': case 'roped': this.pose('held'); if (this.st === 'roped' && !(this.R.P.roped && this.R.P.roped.M === this)) { this.F.hold(f, false); this.reel(0.6); } return;
      case 'thrown': return;
      case 'leave': this.pose('leave'); this.vy = Math.min(16, (this.vy || 0) + 11 * dt); if (this.t > 0.5) p.y += this.vy * dt; f.vel.set(0, 0, 0); return;
    } }
  still(dt) { const v = this.f.vel, k = Math.exp(-dt * 9); v.x *= k; v.z *= k; v.y = 0; this.f.pos.y += (this.floor(this.f.pos.x, this.f.pos.z) - this.f.pos.y) * Math.min(1, dt * 12); }
  // couldn't get to you (a fence, a car): round from somewhere else; and if that's no good, it throws something
  foiled() { const n = this.foil = (this.foil || 0) + 1; this.stop = 0; this.cool = 1; if (n > 1 && this.armed && !this.R.up && this.clear()) { this.set('aim'); this.din('charge', this.f.pos, 0.4); this.R.warn(this); return; } if (this.R.under < 5 && this.pace === 1 && this.leap()) return; this.set('back'); }
  // is there nobody else in the way of it?
  clear() { const p = this.f.pos, e = this.H.eye; for (let i = 1; i < 9; i++) { const u = i / 9; _d.set(p.x + (e.x - p.x) * u, 0, p.z + (e.z - p.z) * u); if (this.R.folk(_d, 0.8)) return false; } return true; }

  come(dt) {
    const R = this.R, f = this.f, p = f.pos; this.seen = true;
    // (in a round: each to a window or a door, and there it stands and looks in at him: round_who.js)
    const q = R.inside && R.round && R.round.leads ? R.round.post(this) : null; if (q) { this.st = 'wait'; const l = Math.hypot(q.x - p.x, q.z - p.z); if (l > 2.5 && this.stop > 1 && this.pace === 1 && this.leap(q.at)) return; if (l > 0.4 && (l > 1.5 || this.stop < 1)) { const run = l > 2.5; this.pose(run ? 'run' : 'walk'); this.face(Math.atan2(q.x - p.x, q.z - p.z), 6, dt); this.walk(q.x, q.z, run ? this.K.run : this.K.walk, dt); } else { this.face(this.way, 4, dt); this.still(dt); this.pose((this.jeerT -= dt) < 1.6 ? 'jeer' : 'stand'); if (this.jeerT < 0) { this.jeerT = rnd(5, 10); R.jeer(this); } } return; }
    if (R.inside) { this.st = 'wait'; this.face(this.way, 2.5, dt); if (this.d > 9 && this.stop < 1) { this.pose('walk'); this.walk(this.H.eye.x, this.H.eye.z, this.K.walk, dt); } else { this.still(dt); this.pose((this.jeerT -= dt) < 1.6 ? 'jeer' : 'stand'); if (this.jeerT < 0) { this.jeerT = rnd(6, 11); R.jeer(this); } } return; }
    if (this.st === 'wait') { this.st = 'come'; this.stop = 0; this.cool = rnd(1, 2.4); }
    const ring = R.up ? 5.5 : this.K.ring; this.place(_b, ring); const l = Math.hypot(_b.x - p.x, _b.z - p.z);
    // (too far, or something's in the way: over it)
    if ((this.d > 13 || this.stop > 1.1) && R.under < 5 && this.pace === 1 && this.leap()) return; if (this.stop > 2.5) this.stop = 0;
    if (l > (this.st === 'hold' ? 1.1 : 0.35)) { this.st = 'come'; const run = this.d > 5.5 && !this.easy; this.pose(run ? 'run' : 'walk'); this.face(l > 1.5 && this.d > ring + 1.2 ? Math.atan2(_b.x - p.x, _b.z - p.z) : this.way, 5, dt); this.walk(_b.x, _b.z, (run ? this.K.run : this.K.walk) * R.slow, dt); }
    else { this.st = 'hold'; this.pose('stand'); this.still(dt); this.face(this.way, 4, dt); }
    if (this.cool > 0 || !R.mayGo(this) || this.d > ring + 3) return; if (R.up) { if (!this.armed || R.under > 26) return; this.set('aim'); R.took(this); this.din('charge', p, 0.4); return; }
    if (this.K.heavy && this.armed && this.d > 3 && Math.random() < 0.6 && this.clear()) { this.set('aim'); R.took(this); this.din('wind', p, 1); R.warn(this); return; } this.stop = 0; this.set('go'); R.took(this); R.warn(this); }
  // a great jump, down in front of you (never right on top of you). In a small garden: anywhere near him there's room
  // (is the house in between? Then it's right over the top of it)
  over_() { const g = this.H.g.room, a = this.f.pos, b = this.to; if (!g.indoors) return false; for (let i = 1; i < 8; i++) if (g.indoors(a.x + (b.x - a.x) * i / 8, a.z + (b.z - a.z) * i / 8)) return true; return false; }
  // (nowhere to jump to? Not again for half a second: it's fifty places looked at)
  leap(to = null) { const R = this.R, p = this.f.pos, e = this.H.eye; if (to) this.to.copy(to); else { if (R.t < (this.leapT || 0) || !R.mine()) return false; this.leapT = R.t + 0.5; let ok = false; for (let i = 0; i < 9 && !ok; i++) { const a = R.front + this.off + (i & 1 ? 1 : -1) * i * 0.22, r = this.K.ring + 1.2 + (i > 4 ? 1.5 : 0); _b.set(e.x + Math.sin(a) * r, 0, e.z + Math.cos(a) * r); if (R.open(_b.x, _b.z)) { this.to.copy(_b); ok = true; } } if (!ok && !(ok = R.spot(2.8, 6.5, this.to))) { this.stop = 0; return false; } } this.to.y = this.floor(this.to.x, this.to.z); this.from.copy(p); const d = Math.hypot(this.to.x - p.x, this.to.z - p.z); this.T = clamp(d / 10, 0.8, 1.9); this.high = clamp(d * 0.24, 2.2, 6.5); if (this.over_()) this.high = Math.max(this.high, 8); this.set('leap'); this.t = -0.38; this.din('charge', p, 0.4); return true; }

  // ---------------------------------------------------------------- the flyer: keeps its distance, a bit above you, and never through a roof
  wing(dt) {
    const R = this.R, f = this.f, p = f.pos, v = f.vel, e = this.H.eye, B = this.H.body; this.bob += dt; let sp = this.K.run * R.slow; this.place(_b, this.K.ring); _b.y = e.y + 0.9 + Math.sin(this.bob * 1.7) * 0.25 + (R.up ? 0 : 0.5); let ease = 3;
    if (this.st === 'leave') { this.pose('leave'); _b.set(p.x + Math.sin(f.yaw) * 5, p.y + 14, p.z); sp = 15; } else if (this.st === 'land' || this.st === 'look') { this.pose('fly'); if (this.st === 'land' && this.t > 0.5) this.set('look'); _b.copy(p); if (this.t > 1.2 && this.st === 'look') { R.spotted(this); this.set('come'); } this.face(this.way, 3, dt); }
    else if (this.st === 'reel') { this.pose('stagger'); _b.copy(p); _b.y -= 1; if (this.t > this.long) this.set('come'); } else if (this.st === 'lost' || this.st === 'blind') { this.pose('fly'); _b.copy(p); f.yaw = turn(f.yaw + 2.6 * dt); if (this.t > this.long && (f.has || {}).head !== false) { R.P.unhat(this); this.set('come'); } } else if (this.st === 'tied' || this.st === 'stuck') { this.pose('held'); _b.copy(p).setY(this.floor(p.x, p.z) + 0.5); ease = 5; if (this.t > this.long) { this.free(); this.set('come'); } }
    else {
      this.face(this.way, 5, dt); if (R.inside) { const q = R.round && R.round.leads ? R.round.post(this) : null; if (q) _b.set(q.x, q.y + Math.sin(this.bob * 1.7) * 0.15, q.z); else { _b.copy(p); _b.y = Math.max(p.y, this.floor(p.x, p.z) + 3); } this.pose('fly'); if ((this.jeerT -= dt) < 0) { this.jeerT = rnd(7, 12); R.jeer(this); } }
      else if (this.st === 'aim') { this.pose('aim'); if (!this.fxT || (this.fxT -= dt) < 0) { this.fxT = 0.12; this.F.muzzle(f, _a); if (this.H.fx) this.H.fx.glow(_a, 0.1 + this.t * 0.2, '#ff7a2a', 0.2); } if (this.t > this.K.wind * R.slack * (this.easy ? 1.4 : 1)) this.set('fire'); } else if (this.st === 'fire') { this.pose('fire'); if (!this.shot) { this.shot = true; this.F.muzzle(f, _a); if (this.clear()) R.shots.bolt(_a, this, rnd(-0.03, 0.03)); } if (this.t > 0.4) { this.set('come'); this.cool = rnd(3, 5) * R.slack; } }
      else if (this.st === 'jeer') { this.pose('jeer'); if ((this.jeerT -= dt) < 0) { this.jeerT = rnd(2.5, 4); R.jeer(this); } if (!R.spent) { this.set('come'); this.cool = rnd(2, 4); } }
      else { this.st = 'come'; this.pose('fly'); this.seen = true; if (this.cool <= 0 && this.d < 13 && R.mayGo(this)) { this.set('aim'); R.took(this); this.din('charge', p, 0.8); R.warn(this); } }
      if (R.up || this.d > 11) { sp = Math.min(17, Math.max(sp, B.vel.length() * 0.85 + 4)); ease = 4; } }
    _d.subVectors(_b, p); const l = _d.length(); _d.setLength(Math.min(sp, l * 1.8)); for (const M of R.L) if (M !== this) { _a.subVectors(p, M.f.pos); const q = _a.length(); if (q < 1.8 && q > 0.01) _d.addScaledVector(_a, (1.8 - q) * 1.5 / q); } v.lerp(_d, Math.min(1, dt * ease)); p.addScaledVector(v, dt);
    // (over the roofs, and never down on anybody's head)
    const low = Math.max(this.floor(p.x, p.z) + (this.st === 'tied' || this.st === 'reel' || this.st === 'stuck' ? 0.4 : 1.7), R.indoors(p.x, p.z) ? 6 : 0, this.st === 'tied' ? 0 : B.top(p.x, p.z) + 0.8); if (p.y < low) { p.y += (low - p.y) * Math.min(1, dt * 6); if (v.y < 0) v.y = 0; } if (this.d < 1.6 && Math.abs(p.y - e.y) < 1.2) { const q = (1.6 - this.d) * 4 * dt / (this.d || 1); p.x -= this.dx * q; p.z -= this.dz * q; } }
  // where its eye is
  eye(o) { if (this.f.has.head) return this.F.eye(this.f, o); const p = this.f.pos, s = Math.sin(this.f.yaw), c = Math.cos(this.f.yaw), y = this.fly ? 0 : this.K.tall * 0.88; return o.set(p.x + s * 0.42, p.y + y, p.z + c * 0.42); }

  // ---------------------------------------------------------------- what's done to it
  reel(secs = 1.1) { this.free(); this.long = secs; this.set('reel'); }
  lost(secs) { if (this.st === 'held' || this.st === 'tied' || this.st === 'stuck' || this.st === 'drop' || this.st === 'leave') return; this.long = secs; this.set('lost'); }
  blind(secs) { this.free(); this.long = secs; this.goal.w0 = 0; this.set('blind'); }
  hold(st, secs) { this.free(); this.long = secs; this.set(st); }
  // (whatever had hold of it lets go)
  free() { if (this.cord) { this.R.P.uncord(this); } if (this.hands) { this.R.P.letGo(this); } }
}
