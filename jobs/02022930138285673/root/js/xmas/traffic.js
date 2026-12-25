// THE NEIGHBOURS OUT IN THEIR CARS (Sandy Bay, Free Roam). Five of them at a time in the headset or on a phone, nine on a computer: round the park's own roads on the left, slowing for the bends, giving way at the
// junctions, stopping for anybody in the road, and off their drives and home again.
//
//   T = await Traffic.open(game, { driving, renderer, camera, mode })      T.update(dt)      T.dispose()
//
// EACH ONE IS A CAR THAT WAS PARKED THERE (park.cars): while it's out its drive's empty, and when it's done it's one of the park's own again, just where it was. So there's nothing new to fetch but the people driving, the
// secret bit's stealing finds it wherever it's got to, and crash.js can knock it about: it's in `driving.cars` with the family's (`traffic: true`, `barred`: nobody gets in it, `lot`: whose place it has in park.cars).
//
// WHERE THEY GO: traffic_ways.js. WHAT THEY LOOK LIKE: traffic_look.js. This is who's driving: how fast, who they stop for, who goes first, and what they think of your driving. Come at one fast and it brakes, sounds its horn
// and swerves, up on the grass if it has to, and there's a fist shaken; then it's back on its way. Not everybody's quick enough: hit one and it spins and crumples as yours does (crash.js), sits there a moment, and
// drives off grumbling. They never run into anybody, or each other, and they never sit in the middle of a junction for ever.
// Nothing's worked out for one that's out of sight that isn't for all of them: a few sums each. They're only ever put down, or taken away, where you're not looking.
import * as THREE from 'three';
import { Ways, curve, even, speeds } from './traffic_ways.js';
import { Look, K, MOST } from './traffic_look.js';
import { fxBus } from '../audio.js';
import { shade } from '../levels/outsun.js';
import { PHONE } from '../quality.js';
import { another, onLeave } from '../pace.js';

const clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), turned = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = () => new THREE.Vector3(), _a = V(), _b = V(), NONE = [];
const LOOK = 1.2, SX = new Float32Array(26), SZ = new Float32Array(26), GONE = { x: 1e6, z: 1e6, s: 0, c: 1 };
// whoever's driving: one of the neighbours' faces, in their own colours. All made up
const PALE = 0.56, WHO = [['basil', '#23304f', '#ececec'], ['myrtle', '#8d2f45', '#dcdbe4'], ['alder', '#24563c', '#e6e6e6'], ['jasmine', '#c08a2c', '#b9b4b4'], ['basil', '#6b2230', '#a08c74'], ['myrtle', '#2f6f8f', '#c98f5a'], ['alder', '#a3262b', '#8d8b8a'], ['jasmine', '#7a4a8c', '#d8d4de'], ['basil', '#3d5a34', '#cfcac2'], ['myrtle', '#d8c9a8', '#6e5146']];
const SAY = {
  scared: ['WHOA! SLOW DOWN!', 'IT\'S FIVE MILES AN HOUR!', 'WHERE\'S THE FIRE?!', 'I\'VE GOT A TRIFLE IN HERE!', 'BRAKES! USE YOUR BRAKES!', 'MIND MY WING MIRROR!', 'THIS ISN\'T BRANDS HATCH!'],
  hit: ['MY NO-CLAIMS BONUS!', 'I ONLY WASHED IT TODAY!', 'THAT\'S GOING IN MY NOTEBOOK!', 'THE TRIFLE\'S ALL OVER THE SEATS!', 'YOU\'LL BE HEARING FROM MY GRANDSON!', 'FORTY YEARS! NOT ONE SCRATCH!'],
  off: ['HMPH! CHRISTMAS DRIVERS!', 'I\'M TELLING THE COMMITTEE!', 'BUMPER\'S STILL ON. JUST.', 'I\'LL WALK NEXT TIME!'], wait: ['ANY TIME THIS YEAR, DEAR!', 'BEEP BEEP, LOVE!', 'ARE YOU LOST, DARLING?', 'MY SPROUTS ARE GOING COLD!'], wave: ['MERRY CHRISTMAS!', 'MORNING!', 'COO-EE!'] };

class Motor {
  constructor(T, i, e) {
    this.T = T; this.i = i; this.lot = e; const n = this.n = +e.id.slice(-1); this.id = 'pc-car-' + n; this.C = K[n]; this.barred = this.traffic = this.loose = true; this.blocks = []; this.slack = 0.05; this.sign = { visible: false, position: V(), rotation: new THREE.Euler() }; this.keep = { x: e.x, z: e.z, s: e.s, c: e.c, y: e.y || 0 };
    const G = this.group = new THREE.Group(); G.name = 'traffic'; G.userData.live = true; G.visible = false; G.rotation.order = 'YXZ'; this.body = new THREE.Group(); this.out = new THREE.Group(); G.add(this.body); this.body.add(this.out);
    this.x = e.x; this.z = e.z; this.y = e.y || 0; this.ry = Math.atan2(e.s, e.c); this.v = this.st = this.spin = this.lat = this.latTo = this.tip = this.lean = this.nose = this.kx = this.kz = this.kw = 0; this._ad = false; this.mode = 'home'; this.q = []; this.list = []; this.goal = null; this.way = null; this.s = this.u = 0; this.t = rnd(0, 9); this.gap = 99; this.gapV = 0; this.by = null; this.scanT = rnd(0, 0.1); this.askT = this.wait = this.has = this.brave = this.yield = this.fistT = this.hornT = this.sayT = this.dazeT = this.roadT = this.fright = this.hold = 0; this.ok = null; this.brisk = rnd(0.86, 1.06); this.roadFor = rnd(70, 190);
    this.on = false; this.brake = 0; this.ind = 0; this.rev = false; this.yaw = this.nod = this.fist = this.shake = 0; this.seen = true; this.far = 99; const W = T.whos.length ? T.whos.splice(Math.floor(Math.random() * T.whos.length), 1)[0] : WHO[i % WHO.length]; this.dress = W; this.who = T.look.who ? { m: Math.max(0, T.look.who.findIndex(q => q.m === W[0])), top: new THREE.Color(W[1]).multiplyScalar(1 / PALE), hair: new THREE.Color(W[2]).multiplyScalar(1 / PALE), drop: 0 } : null; }
  // ---- what drive.js, crash.js and the rest ask of any car
  get home() { return this; }      // (wherever it is, that's where it lives: drive.js puts nobody's back)
  get adrift() { return this._ad; } set adrift(on) { if (on && !this._ad) { this._ad = true; this.struck(); } else this._ad = on; }
  near() {} point() {} off() {} dispose() {}
  set() { const G = this.group; G.position.set(this.x, this.y, this.z); G.rotation.set(this.tip + this.nose, this.ry, this.lean); G.updateMatrixWorld(true); }
  dir(out = V()) { return out.set(Math.sin(this.ry), 0, Math.cos(this.ry)); }
  local(x, y, z, out) { const s = Math.sin(this.ry), k = Math.cos(this.ry); return out.set(this.x + x * k + z * s, this.y + y, this.z - x * s + z * k); }
  touch(p) { const s = Math.sin(this.ry), k = Math.cos(this.ry), dx = p.x - this.x, dz = p.z - this.z; return Math.abs(dx * k - dz * s) < this.C.W / 2 + 0.05 && Math.abs(dx * s + dz * k) < this.C.L / 2 + 0.05 && p.y - this.y < this.C.H && p.y > this.y; }
  rayHit(ray) { const s = Math.sin(this.ry), k = Math.cos(this.ry), O = ray.origin, D = ray.direction, C = this.C, ox = O.x - this.x, oz = O.z - this.z, o = [ox * k - oz * s, O.y - this.y, ox * s + oz * k], d = [D.x * k - D.z * s, D.y, D.x * s + D.z * k], lo = [-C.W / 2, 0.16, -C.L / 2], hi = [C.W / 2, C.H, C.L / 2]; let a = 0, b = Infinity; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo[i] || o[i] > hi[i]) return Infinity; continue; } const p = (lo[i] - o[i]) / d[i], q = (hi[i] - o[i]) / d[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } return a <= b ? a : Infinity; }
  // hit: whatever it was doing, it isn't now
  struck() { this.T.free(this); this.mode = 'hit'; this.dazeT = rnd(1.4, 2.8); this.on = true; this.ind = 0; this.tries = 0; this.T.look.solo(this); this.goal = null; this.list.length = 0; this.hold = 0; this.said = false; }

  // ---------------------------------------------------------------- each picture
  drive(dt) {
    this.t += dt; const T = this.T; if (this.hornT > 0) this.hornT -= dt; if (this.sayT > 0) this.sayT -= dt; if (this.fistT > 0) this.fistT -= dt; if (this.brave > 0) this.brave -= dt; if (this.blocks.length) T.D.take(this); const v0 = this.v;
    if (this._ad) { this.brake = 1; this.v = 0; this.floor(); this.set(); this.look(dt); this.told(); return; }
    const m = this.mode; if (m === 'road') this.road(dt); else if (m === 'out' || m === 'in') this.drives(dt); else if (m === 'back') this.backs(dt); else if (m === 'hit') { this.v = 0; this.brake = 1; if (!this.said && this.dazeT < 1.5) { this.said = true; this.fistT = 2.2; T.say(this, 'hit'); } if ((this.dazeT -= dt) <= 0) this.recover(); } else { this.v = 0; this.brake = 0; }
    // (its nose goes down as it brakes, and up as it pulls away)
    const a = dt > 0 ? clamp((this.v - v0) / dt, -9, 3) * (this.rev ? -1 : 1) : 0; this.nose += (-a * 0.0042 - this.nose) * Math.min(1, dt * 7); if (this.brake < 1 || this.v > 0.05) this.brake = a < -0.7 || this.v < 0.05 && this.on && m !== 'home' ? 1 : Math.max(0, this.brake - dt * 5);
    this.spin += this.v * (this.rev ? -1 : 1) * dt / this.C.r; this.floor(); if (this.apart) this.set(); else this.group.position.set(this.x, this.y, this.z); this.look(dt); this.told(); }
  floor() { const s = Math.sin(this.ry), k = Math.cos(this.ry), P = this.T.P, C = this.C, f = P.ground(this.x + s * C.front, this.z + k * C.front), b = P.ground(this.x + s * C.rear, this.z + k * C.rear); this.y = (f + b) / 2; this.tip = -Math.atan2(f - b, C.front - C.rear); }
  told() { const e = this.lot; e.x = this.x; e.z = this.z; e.s = Math.sin(this.ry); e.c = Math.cos(this.ry); e.y = this.y; }
  // whoever's driving: they look where they're going, both ways at a junction, over their shoulder going backwards, and at you
  look(dt) { const h = this.T.g.player.head, dx = h.x - this.x, dz = h.z - this.z, d = Math.hypot(dx, dz); let y = 0; if (this.rev) y = 1.35; else if (this.fistT > 0 || d < 9) { const a = turned(Math.atan2(dx, dz) - this.ry); y = Math.abs(a) < 2 ? clamp(a, -1.3, 1.3) : 0; } else if (this.mode === 'road' && this.v < 0.5 && this.q[1] && !this.ok) y = Math.sin(this.t * 1.7) * 1.0; else y = clamp(this.st * 1.1, -0.6, 0.6); const k = 1 - Math.exp(-6 * dt); this.yaw += (y - this.yaw) * k; this.nod += ((this.fright > 0 ? -0.12 : 0.03) - this.nod) * k; this.fist += ((this.fistT > 0 ? 1 : 0) - this.fist) * (1 - Math.exp(-9 * dt)); this.shake = Math.sin(this.t * 19); }

  // where the front wheels are to be, so far on from here: into _a (and which way the road goes there, into _b)
  ahead(far) { let i = 0, s = this.s + far, L = this.q[0]; while (s > L.len && this.q[i + 1]) { s -= L.len; L = this.q[++i]; } const f = clamp(s / L.ds, 0, L.n - 1.001), k = f | 0, t = f - k; _a.set(L.x[k] + (L.x[k + 1] - L.x[k]) * t, 0, L.z[k] + (L.z[k + 1] - L.z[k]) * t); _b.set(L.tx[k] + (L.tx[k + 1] - L.tx[k]) * t, 0, L.tz[k] + (L.tz[k + 1] - L.tz[k]) * t); return L; }
  more() { const T = this.T, h = T.g.player.head; while (this.q.length < 3) { const L = this.q[this.q.length - 1]; if (this.goal && L.d === this.goal.d && !this.list.length) return; const d = this.list.length ? this.list.shift() : T.W.next(L.d, h.x, h.z); if (d < 0) return; this.q.push(T.W.leg(L.d, d)); } }
  road(dt) {
    const T = this.T, C = this.C, nose = C.L / 2 - C.front, wb = C.front - C.rear; this.roadT += dt; this.more(); let L = this.q[0], nx = this.q[1]; const to = L.len - this.s;
    let want = L.v[Math.min(L.n - 1, Math.ceil(this.s / L.ds))] * this.brisk, stop = 1e9; if (nx) want = Math.min(want, Math.sqrt((nx.v[0] * this.brisk) ** 2 + 2.6 * to));
    // the give-way line
    if (nx && this.ok !== nx) { if (to < 14 + this.v * 1.5 && (this.askT -= dt) <= 0) { this.askT = 0.15; if (T.turn(this, nx)) this.ok = nx; } if (this.ok !== nx) stop = to - nose - 0.35; }
    if (!nx && !this.goal) stop = to - nose - 1;
    if (L.cut > 0 && this.s > L.cut + 3.4 || !L.cut) T.leave(this, L);
    // home
    if (this.goal) { let at = -this.s, i = 0; for (; i < this.q.length - 1; i++) at += this.q[i].len; const G = this.q[i]; if (G.d === this.goal.d && !this.list.length) { at += this.goal.at + wb - G.off; stop = Math.min(stop, at); if (at < 0.12 && this.v < 0.35 || at < -0.5) { this.v = 0; T.leave(this); this.begin('in'); return; } this.toGo = at; } else this.toGo = 1e9; } else this.toGo = 1e9;
    // anybody in the way
    this.gap -= this.v * dt; if ((this.scanT -= dt) <= 0) { this.scanT = this.far < 70 ? 0.07 : 0.16; T.scan(this); } if (this.brave > 0 || this.lat > 0.3 || this.lat < -0.3) want = Math.min(want, this.fright > 0 ? 7 : 2.2);
    const quick = this.gap < 1e8 && this.v > Math.sqrt(2 * 3.2 * Math.max(0, this.gap)) + 0.3; want = Math.min(want, Math.sqrt(2 * 2.1 * Math.max(0, Math.min(stop, this.gap)))); if (Math.min(stop, this.gap) < 0.05) want = 0;
    if (this.fright > 0) { this.fright -= dt; want = Math.abs(this.latTo - this.lat) > 0.25 ? Math.max(Math.min(want, 5), Math.min(3.2, want + 2)) : 0; if (this.gap < 0.4) want = 0; if (this.fright <= 0) { this.latTo = 0; this.hold = rnd(0.8, 1.7); this.fistT = 2.4; T.say(this, 'scared'); } } else if (this.hold > 0) { this.hold -= dt; want = 0; }
    if (want < this.v) this.v = Math.max(want, this.v - (this.fright > 0 ? 6.5 : quick || this.gap < 1.2 ? 8 : 3) * dt); else this.v = Math.min(want, this.v + 1.55 * dt); if (this.v < 0.02 && want < 0.02) this.v = 0;
    this.waits(dt); this.signals(L, nx, to);
    // along it, the front wheels on the line (and as far over as they've had to go) and the back ones after them
    const s = Math.sin(this.ry), k = Math.cos(this.ry), rx = this.x + s * C.rear, rz = this.z + k * C.rear, X = this.x, Z = this.z, A = this.ry, S0 = this.s, l0 = this.lat; { const most = (this.fright > 0 ? 0.75 : 0.36) * this.v * dt, d = this.latTo - this.lat; this.lat += clamp(d, -most, most); } const far = this.v * dt;
    if (far > 0) { this.ahead(far); const fx = _a.x + _b.z * this.lat, fz = _a.z - _b.x * this.lat, dx = fx - rx, dz = fz - rz, l = Math.hypot(dx, dz) || 1, ox = X + s * C.front, oz = Z + k * C.front, mx = fx - ox, mz = fz - oz; this.ry = Math.atan2(dx, dz); this.x = fx - dx / l * C.front; this.z = fz - dz / l * C.front; if (mx * mx + mz * mz > 1e-7) { const st = clamp(turned(Math.atan2(mx, mz) - this.ry), -0.62, 0.62); this.st += (st - this.st) * Math.min(1, dt * 9); } this.s += far;
      // (off its own bit of road: it looks before it goes)
      if ((Math.abs(this.lat) > 0.25 || L.own) && this.far < 90) { const X_ = T.D.crash, now = X_.into(this, this.x, this.z, this.ry); if (now > 0.02 && now > X_.into(this, X, Z, A) + 0.004) { this.x = X; this.z = Z; this.ry = A; this.s = S0; this.lat = l0; this.v = 0; this.stuck = (this.stuck || 0) + dt; if (this.latTo) { this.latTo = 0; if (this.fright > 0) this.fright = Math.min(this.fright, 0.4); } if (this.stuck > 2.5) { this.stuck = 0; this.mode = 'hit'; this.dazeT = 0.2; this.tries = this.tries || 1; T.free(this); } } else this.stuck = 0; }
      while (this.s > this.q[0].len && this.q[1]) { this.s -= this.q[0].len; this.q.shift(); if (this.ok !== this.q[0]) this.ok = null; else this.ok = null; } }
  }
  // held up: a toot, a word, and then round them if there's room
  waits(dt) {
    if (this.v > 0.25 || this.gap > 1.2 || !this.by) { this.wait = Math.max(0, this.wait - dt * 2); if (this.latTo && !this.fright && this.brave <= 0) this.latTo = 0; return; } const w0 = this.wait; this.wait += dt; const T = this.T, on = (t) => w0 < t && this.wait >= t, p = this.by.you || this.by.c; if (p && (on(2.6) || on(9))) { T.honk(this, 0.22, 0.6); T.say(this, 'wait'); } if (p && on(6)) this.fistT = 1.6; if (this.wait > 4.5 && (this.wait * 2 | 0) !== (w0 * 2 | 0)) T.round(this); if (this.wait > 26) this.wait = 5; }
  signals(L, nx, to) { let g = 0; if (L.cut && this.s < L.cut + 1.5 && Math.abs(L.turn) > 0.45) g = Math.sign(L.turn); else if (nx && to < 24 && Math.abs(nx.turn) > 0.45) g = Math.sign(nx.turn); if (this.toGo < 22) g = 1; this.ind = this.hold > 0 && this.v === 0 ? 2 : g; this.rev = false; }

  // ---- off its own drive, and home up it again: the back wheels go along the line, and it points the way they're going
  begin(how) { const G = this.way, s = Math.sin(this.ry), k = Math.cos(this.ry), at = how === 'out' ? 0 : G.n - 1; this.mode = how; this.v = 0; this.u = how === 'out' ? 0 : G.len; this.ex = this.x + s * this.C.rear - G.x[at]; this.ez = this.z + k * this.C.rear - G.z[at]; this.eh = turned(this.ry - G.h[at]); this.hold = how === 'out' ? rnd(1.2, 2.6) : 0.5; this.on = true; this.lookT = 0; this.wait = 0; }
  drives(dt) {
    const G = this.way, T = this.T, out = this.mode === 'out', C = this.C; this.rev = (G.way < 0) === out; this.ind = 1; const left = out ? G.len - this.u : this.u; if (this.hold > 0) { this.hold -= dt; this.v = 0; return; }
    if ((this.scanT -= dt) <= 0) { this.scanT = 0.09; this.clear = T.free2(this, out ? 1 : -1); if (this.clear && out && this.u < Math.max(0.5, G.len - 6.5) + 0.4 && !T.quiet(this)) this.clear = left < 7.5 ? false : this.clear; }
    let want = this.clear === false ? 0 : Math.min(this.rev ? 1.55 : 2.1, Math.sqrt(2 * 0.9 * left) + 0.12); if (!this.clear) { this.wait += dt; if (this.wait > 6 && this.wait - dt <= 6) T.honk(this, 0.2, 0.5); } this.v = want < this.v ? Math.max(want, this.v - 4 * dt) : Math.min(want, this.v + 1.1 * dt);
    this.u = clamp(this.u + (out ? 1 : -1) * this.v * dt, 0, G.len); const f = Math.min(G.n - 1.001, this.u / G.ds), i = f | 0, t = f - i, h0 = G.h[i], dh = turned(G.h[i + 1] - h0), w = out ? 1 - this.u / G.len : this.u / G.len; this.ry = turned(h0 + dh * t + this.eh * w); const x = G.x[i] + (G.x[i + 1] - G.x[i]) * t + this.ex * w, z = G.z[i] + (G.z[i + 1] - G.z[i]) * t + this.ez * w; this.x = x - Math.sin(this.ry) * C.rear; this.z = z - Math.cos(this.ry) * C.rear; const st = clamp(Math.atan((C.front - C.rear) * dh / G.ds * G.way), -0.62, 0.62); this.st += (st - this.st) * Math.min(1, dt * 5);
    if (left < 0.06) { if (out) { this.rev = false; this.onRoad(G.d, G.at + C.front - C.rear); this.hold = G.way < 0 ? 0.7 : 0; } else { this.mode = 'home'; this.v = 0; this.st = 0; this.ind = 0; this.rev = false; this.on = false; this.homeT = rnd(14, 40); } } }
  // on the road, its front wheels so far along
  onRoad(d, s) { const L = this.T.W.leg(-1, d); this.q.length = 0; this.q.push(L); this.s = clamp(s - L.off, 0, L.len - 0.5); this.mode = 'road'; this.on = true; this.lat = this.latTo = 0; this.goal = null; this.list.length = 0; this.roadT = 0; this.ok = null; this.gap = 99; this.scanT = 0; this.wait = 0; }
  // stood on it ready
  put(d, s) { this.onRoad(d, s); this.ahead(0); const C = this.C; this.ry = Math.atan2(_b.x, _b.z); this.x = _a.x - _b.x * C.front; this.z = _a.z - _b.z * C.front; this.v = this.q[0].v[Math.min(this.q[0].n - 1, this.s / this.q[0].ds | 0)] * 0.8; }

  // ---- after a knock: a line from where it is, whichever way it's pointing, back on to the road that way. If there's no room to pull forwards it backs up a bit first
  recover() {
    const T = this.T, W = T.W, C = this.C, s = Math.sin(this.ry), k = Math.cos(this.ry), X = T.D.crash; this.tries = (this.tries || 0) + 1; const near = W.near(this.x, this.z, s, k, 40), fx = this.x + s * C.front, fz = this.z + k * C.front;
    if (near) { const L = W.lane(near.d), end = Math.round((L.len - W.trim(W.end(near.d), near.d)) / L.ds); for (const far of [5.5, 8.5, 12]) { const j = near.i + Math.round(far / L.ds); if (j > end - 3) break; const Q = [], R = []; curve(fx, fz, s, k, L.x[j], L.z[j], L.tx[j], L.tz[j], Q, R); let l = 0; for (let i = 1; i < Q.length; i++) l += Math.hypot(Q[i] - Q[i - 1], R[i] - R[i - 1]); for (let i = j + 1; i <= end; i++) { Q.push(L.x[i]); R.push(L.z[i]); } const G = speeds(even(Q, R, Q.length)); if (!this.fits(G, l + 3)) continue;
        Object.assign(G, { p: -1, d: near.d, cut: 0, turn: 0, node: W.end(near.d), from: W.start(near.d), off: j * L.ds - l, hw: L.hw, o: L.o, own: true }); for (let i = 0; i < G.n && i * G.ds < l; i++) G.v[i] = Math.min(G.v[i], 2.6); this.q.length = 0; this.q.push(G); this.s = 0; this.lat = this.latTo = 0; this.mode = 'road'; this.ok = null; this.gap = 99; this.scanT = 0; this.v = 0; this.stuck = 0; this.goal = null; this.list.length = 0; if (this.said) { T.say(this, 'off', 1); this.said = false; } return; } }
    if (this.tries < 9 && X.into(this, this.x - s * 1.2, this.z - k * 1.2, this.ry) <= X.into(this, this.x, this.z, this.ry) + 0.01) { this.mode = 'back'; this.u = rnd(1.8, 3.4); this.rev = true; this.v = 0; return; } this.dazeT = 1.1; if (this.tries > 6 && (!this.seen || this.far > 70)) T.away(this); }
  fits(G, far) { const X = this.T.D.crash, C = this.C, was = X.into(this, this.x, this.z, this.ry); let rx = this.x + Math.sin(this.ry) * C.rear, rz = this.z + Math.cos(this.ry) * C.rear, n = 0; for (let i = 1; i < G.n && i * G.ds < far; i++) { const dx = G.x[i] - rx, dz = G.z[i] - rz, l = Math.hypot(dx, dz) || 1; if (l < 0.4) return false; rx = G.x[i] - dx / l * (C.front - C.rear); rz = G.z[i] - dz / l * (C.front - C.rear); if (n++ % 2) continue; if (X.into(this, G.x[i] - dx / l * C.front, G.z[i] - dz / l * C.front, Math.atan2(dx, dz)) > (i < 4 ? was + 0.01 : 0.02)) return false; } return true; }
  backs(dt) { const X = this.T.D.crash, s = Math.sin(this.ry), k = Math.cos(this.ry), v = this.v = Math.min(1.3, this.v + dt * 1.2), x = this.x - s * v * dt, z = this.z - k * v * dt; this.rev = true; this.u -= v * dt; if (this.u <= 0 || X.into(this, x - s * 0.25, z - k * 0.25, this.ry) > X.into(this, this.x, this.z, this.ry) + 0.005 || !this.T.free2(this, 0)) { this.rev = false; this.v = 0; this.mode = 'hit'; this.dazeT = 0.35; return; } this.x = x; this.z = z; }
}

export class Traffic {
  static async open(g, o) { const T = new Traffic(g, o); try { await T.look.load(() => another()); } catch (e) { T.dispose(); throw e; } if (T.dead) return null; T.ready = true; return T; }
  constructor(g, o) {
    this.g = g; this.o = o; this.D = o.driving; this.P = g.room.park; this.cars = []; this.t = 0; this.dead = this.ready = false; this.W = new Ways(this.D.nav.map, this.P); this.look = new Look(g, o); this.whos = WHO.slice(); this.folk = []; this.recs = new Map(); this.others = []; this.whoT = this.planT = 0; this.nextT = 0.5; this.J = new Map(); this.drivesOf = new Map(); this.lost = []; this.suns = []; this.day = { night: 0, sun: 1 }; this.hum = null; this.count = { frights: 0, hits: 0, homes: 0, outs: 0 }; this.trying = null;
    // (walking into one: it's as solid as the parked ones are. levels/park_near.js)
    const S = this.P.stops, was = S.push; S.push = (at, r = 0.22, up = 0, rc = r, over = null, lo = r) => { const a = was.call(S, at, r, up, rc, over, lo); return this.solid(at, rc, up) || a; }; this.unpush = () => { delete S.push; }; }
  get most() { return Math.min(MOST, this.o.renderer.xr.isPresenting || PHONE ? 5 : 9); }

  update(dt) {
    if (this.dead || !this.ready) return; if (this.o.mode && this.o.mode() !== 'roam') { if (this.cars.length) { this.clear(); this.look.show(this.cars, this.day); } return; } dt = Math.min(dt, 0.1); this.t += dt; const h = this.g.player.head;
    if ((this.whoT -= dt) <= 0) { this.who(0.12 - this.whoT); this.whoT = 0.12; } if ((this.planT -= dt) <= 0) { this.planT = 0.35; this.plan(h); } if (this.trying) this.try1(); if (this.suns.length) this.shadows();
    this.fear(dt); for (let i = this.cars.length - 1; i >= 0; i--) { const c = this.cars[i]; if (c.lot.taken) { this.stolen(c); continue; } c.drive(dt); }
    { const M = this.P.movers; if (M) { if (!M.length) M.push({ x: 1e6, z: 1e6 }); for (const c of this.cars) if (c.mode !== 'home' && !M.includes(c)) M.push(c); } }      // (so the gates open for them. The first of that list is drive.js's own)
    let Q = window.XM && window.XM.day; if (Q && Q.DAY) Q = Q.DAY; const D = this.day; D.night = typeof Q === 'number' ? Q : Q ? Q.lamps ?? Q.night ?? 0 : 0; D.sun = Q && Q.sun ? clamp(Q.sun[1] * 1.05 - 0.05, 0, 1) : 1 - D.night;
    this.look.show(this.cars, D); this.sound(dt, h); }

  // ---------------------------------------------------------------- who's about
  who(dt) {
    const L = this.folk, R = this.recs, N = this.g.npc, p = this.g.player, D = this.D; L.length = 0; const add = (k, x, z, r, you) => { let q = R.get(k); if (!q) { if (R.size > 80) R.clear(); R.set(k, q = { x, z, vx: 0, vz: 0, r, c: k, you }); } const w = 1 / Math.max(0.05, dt); q.vx = clamp((x - q.x) * w, -4, 4); q.vz = clamp((z - q.z) * w, -4, 4); q.x = x; q.z = z; q.r = r; q.you = you; L.push(q); };
    for (const c of this.g.cast) { const r = c.rag && c.rag.root; if (r && c.active !== false) add(c, r.x, r.z, 0.32, false); } if (N && N.on) for (const c of N.on) { const r = c.rag && c.rag.root; if (r && c.faded > 0.3) add(c, r.x, r.z, 0.32, false); }
    const M = this.g.crowd || this.g.people; if (M && M.all) for (const c of M.all) { const r = c.pos || c; if (Number.isFinite(r.x) && Number.isFinite(r.z)) add(c, r.x, r.z, 0.3, false); }      // (any others there are about, who say where they are)
    if (!D.now && !p.seat) add(p, p.head.x, p.head.z, 0.3, true); const O = this.others; O.length = 0; for (const c of D.cars) if (!c.traffic && c.C) O.push(c); for (const c of D.crash.live) O.push(c); const C = D.crash.police(); if (C) for (const c of C) if (c.on) O.push(c); }
  // how far it is to whatever's in front of a car, along the way it's going: into c.gap, and who into c.by
  scan(c) {
    const C = c.C, nose = C.L / 2 - C.front, w = C.W / 2, reach = clamp(c.v * c.v / 3.4 + 7.5, 7.5, 27), m = Math.min(25, Math.ceil(reach / LOOK)); let gap = 1e9, by = null; const d = c.latTo - c.lat; for (let k = 0; k <= m; k++) { c.ahead(k * LOOK); const l = c.lat + clamp(d, -k * LOOK * 0.36, k * LOOK * 0.36); SX[k] = _a.x + _b.z * l; SZ[k] = _a.z - _b.x * l; } const mx = SX[m >> 1], mz = SZ[m >> 1], R = reach / 2 + 4;
    const see = (x, z, lim, off, q) => { lim *= lim; for (let k = 0; k <= m; k++) { const dx = SX[k] - x, dz = SZ[k] - z; if (dx * dx + dz * dz < lim) { const g = k * LOOK - nose - off; if (g < gap) { gap = g; by = q; } return; } } };
    const spare = c.brave > 0 ? 0.14 : 0.5; for (const q of this.folk) { if (Math.abs(q.x - mx) > R || Math.abs(q.z - mz) > R) continue; see(q.x, q.z, w + q.r + spare, 1.5, q); if (c.brave <= 0 && (q.vx * q.vx + q.vz * q.vz > 0.2)) see(q.x + q.vx * 0.9, q.z + q.vz * 0.9, w + q.r + spare, 1.5, q); }
    const car = (o, q) => { if (Math.abs(o.x - mx) > R + 3 || Math.abs(o.z - mz) > R + 3) return; const s = Math.sin(o.ry), k = Math.cos(o.ry), W = o.C.W / 2, e = o.C.L / 2 - W, v = o.v || 0, same = Math.max(0, v * (s * Math.sin(c.ry) + k * Math.cos(c.ry))), off = 1.5 + W - same * same / 6, lim = w + W + (c.brave > 0 ? 0.1 : 0.2); for (let i = -1; i <= 1; i++) see(o.x + s * e * i, o.z + k * e * i, lim, off, q); if (Math.abs(v) > 1.5 && !o.traffic) see(o.x + s * v * 0.7, o.z + k * v * 0.7, lim, off, q); };
    for (const o of this.cars) if (o !== c) car(o, o); for (const o of this.others) car(o, o); c.gap = gap; c.by = by; }
  // backing out, or turning in: is there anybody where it's about to be? (way: 1 or -1 along its own drive's line; 0: straight back)
  free2(c, way) {
    const C = c.C; let x = c.x, z = c.z, ry = c.ry; for (let go = 1; go <= 2; go++) { if (way) { const G = c.way, i = clamp(Math.round((c.u + way * go * 1.1) / G.ds), 0, G.n - 1); ry = G.h[i]; x = G.x[i] - Math.sin(ry) * C.rear; z = G.z[i] - Math.cos(ry) * C.rear; } else { x = c.x - Math.sin(ry) * go * 0.7; z = c.z - Math.cos(ry) * go * 0.7; }
      const s = Math.sin(ry), k = Math.cos(ry), hit = (q, r) => { const dx = q.x - x, dz = q.z - z; if (dx * dx + dz * dz > 25) return false; return Math.hypot(Math.max(0, Math.abs(dx * k - dz * s) - C.W / 2), Math.max(0, Math.abs(dx * s + dz * k) - C.L / 2)) < r; }; for (const q of this.folk) if (hit(q, q.r + 0.35)) return false; for (const L of [this.cars, this.others]) for (const o of L) { if (o === c) continue; const S = Math.sin(o.ry), Q = Math.cos(o.ry), e = o.C.L / 2 - o.C.W / 2; for (let i = -1; i <= 1; i++) if (hit({ x: o.x + S * e * i, z: o.z + Q * e * i }, o.C.W / 2 + 0.25)) return false; } } return true; }
  // is the road clear to pull out on to?
  quiet(c) { const G = c.way, x = G.x[G.n - 1], z = G.z[G.n - 1]; for (const L of [this.cars, this.others]) for (const o of L) { if (o === c || Math.abs(o.v || 0) < 0.6) continue; const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), s = Math.sin(o.ry) * Math.sign(o.v || 1), k = Math.cos(o.ry) * Math.sign(o.v || 1); if (d < (c.wait > 12 ? 7 : 9 + Math.abs(o.v) * 2) && (d < 6 || dx * s + dz * k > 0)) return false; } return true; }
  // round somebody who won't shift, if there's room: towards the middle first, then the verge
  round(c) { const X = this.D.crash, s0 = c.lat, side = c.by ? Math.sign((c.by.x - c.x) * Math.cos(c.ry) - (c.by.z - c.z) * Math.sin(c.ry)) || 1 : 1; for (const l of [-side * 1.3, -side * 1.9, -side * 2.5, side * 1.5, side * 2.1]) { let ok = true; for (let k = 1; k <= 5 && ok; k++) { c.ahead(k * 1.7); const q = Math.sign(l) * Math.min(Math.abs(l), k * 1.7 * 0.36), x = _a.x + _b.z * q, z = _a.z - _b.x * q, a = Math.atan2(_b.x, _b.z), C = c.C, cx = x - _b.x * C.front, cz = z - _b.z * C.front; if (X.into(c, cx, cz, a) > 0) { ok = false; break; } for (const p of this.folk) if (Math.hypot(Math.max(0, Math.abs((p.x - cx) * _b.z - (p.z - cz) * _b.x) - C.W / 2), Math.max(0, Math.abs((p.x - cx) * _b.x + (p.z - cz) * _b.z) - C.L / 2)) < p.r + 0.12) { ok = false; break; } } if (ok) { c.latTo = l; c.brave = 5; c.scanT = 0; return true; } } c.lat = s0; return false; }

  // ---------------------------------------------------------------- the junctions: whoever's there first, and anybody whose way doesn't cross theirs. Nobody goes in till there's room to come out again
  turn(c, L) {
    if (!this.W.many[L.from]) return true; let J = this.J.get(L.from); if (!J) this.J.set(L.from, J = []); for (let i = J.length - 1; i >= 0; i--) if (!this.cars.includes(J[i].c)) J.splice(i, 1); else if (J[i].c === c) { J.splice(i, 1); c.has--; } c.yield += 0.15;
    for (const j of J) if (this.W.clash(j.L, L)) return false; { const k = Math.min(L.n - 1, Math.round((L.cut + 3) / L.ds)); for (const o of this.cars) if (o !== c && Math.abs(o.v) < 0.9 && o.mode !== 'home' && Math.hypot(o.x - L.x[k], o.z - L.z[k]) < 4.6 && c.yield < 9) return false; }
    const me = this.D.now; if (me && Math.abs(me.v) > 1.5 && c.yield < 6) { const s = Math.sin(me.ry) * me.v, k = Math.cos(me.ry) * me.v; for (let t = 0.3; t < 2.6; t += 0.5) for (let i = 0; i * L.ds < L.cut + 2; i += 3) if (Math.hypot(me.x + s * t - L.x[i], me.z + k * t - L.z[i]) < 3.8) return false; }
    J.push({ c, L }); c.has++; c.yield = 0; return true; }
  leave(c, L = null) { if (!c.has) return; if (L) { const J = this.J.get(L.from); if (!J) return; for (let i = J.length - 1; i >= 0; i--) if (J[i].c === c && J[i].L === L) { J.splice(i, 1); c.has--; } return; } for (const J of this.J.values()) for (let i = J.length - 1; i >= 0; i--) if (J[i].c === c) J.splice(i, 1); c.has = 0; }
  free(c) { this.leave(c); c.ok = null; }

  // ---------------------------------------------------------------- you, coming at one fast
  fear(dt) {
    const me = this.D.now; if (!me) return; const s = Math.sin(me.ry), k = Math.cos(me.ry), vx = s * me.v + (me.kx || 0), vz = k * me.v + (me.kz || 0), v = Math.hypot(vx, vz); if (v < 6) return; for (const c of this.cars) { const dx = me.x - c.x, dz = me.z - c.z, d = Math.hypot(dx, dz); if (d > 42) continue; if (d < 34) this.look.ahead(c.n); if (c.mode !== 'road' || c._ad || c.fright > 0 || c.calm > this.t) continue;
      const cs = Math.sin(c.ry), ck = Math.cos(c.ry), ux = vx - cs * c.v, uz = vz - ck * c.v, uu = ux * ux + uz * uz, t = -(dx * ux + dz * uz) / (uu || 1); if (t < 0 || t > 1.7 || uu < 25) continue; const mx = dx + ux * t, mz = dz + uz * t, miss = Math.hypot(mx, mz); if (miss > 2.35) continue;
      // (a moment to notice: quicker than that and you've got them)
      if (c.nT === undefined || this.t - c.nAt > 0.6) { c.nT = rnd(0.12, 0.5); c.nAt = this.t; } else { c.nT -= dt; c.nAt = this.t; } if (c.nT > 0) continue; c.nT = undefined; this.dodge(c, mx * ck - mz * cs, t); } }
  dodge(c, m, t) {
    const X = this.D.crash, me = this.D.now, was = X.D.now, side = Math.abs(m) < 0.35 ? 1 : -Math.sign(m); void me; void was; let to = 0; for (const l of [side * 2.3, side * 1.6, side * 1.0, -side * 1.7]) { let ok = true; for (const f of [2.4, 4.6, 6.8]) { c.ahead(f); const C = c.C, x = _a.x + _b.z * l * Math.min(1, f / 5) - _b.x * C.front, z = _a.z - _b.x * l * Math.min(1, f / 5) - _b.z * C.front; if (X.into(c, x, z, Math.atan2(_b.x, _b.z)) > 0.02) { ok = false; break; } if (this.folk.some(p => Math.hypot(p.x - x, p.z - z) < 2.1)) { ok = false; break; } } if (ok) { to = l; break; } }
    c.latTo = to; c.fright = 1.5; c.calm = this.t + 7; c.ind = 0; this.count.frights++; this.honk(c, 0.9, 1); void t; }

  // ---------------------------------------------------------------- where they all are: a few always near you
  unseen(x, z, r = 26) { const p = this.g.player, dx = x - p.head.x, dz = z - p.head.z, d = Math.hypot(dx, dz); if (d < r) return false; if (d > 150) return true; if (this.g.room.indoors && this.g.room.indoors(p.head.x, p.head.z) && d > 34) return true; const l = Math.hypot(p.fwd.x, p.fwd.z) || 1; return (dx * p.fwd.x + dz * p.fwd.z) / l < d * 0.12 - 4; }
  plan(h) {
    for (let i = this.lost.length - 1; i >= 0; i--) { const q = this.lost[i]; if (!q.e.taken) { this.homeAgain(q.e, q.keep); this.lost.splice(i, 1); } }
    for (let i = this.cars.length - 1; i >= 0; i--) { const c = this.cars[i], d = Math.hypot(c.x - h.x, c.z - h.z), un = this.unseen(c.x, c.z); if (c.mode === 'home') { c.homeT -= 0.35; if (un && this.unseen(c.keep.x, c.keep.z)) this.away(c); else if (c.homeT < 0 && c.way) { c.begin('out'); this.count.outs++; } continue; }
      if (d > 235 || un && d > 150 && this.unseen(c.keep.x, c.keep.z, 60)) { this.away(c); continue; } if (c.mode === 'road' && !c.goal && c.roadT > c.roadFor && c.way && c.q.length > 1 && c.v > 1) { const last = c.q[c.q.length - 1]; if (last.d !== c.way.d) { const R = this.W.route(last.d, c.way.d); if (R && R.length < 9) { c.list = R; c.goal = c.way; this.count.homes++; } else c.roadT = c.roadFor - 25; } } }
    if (this.cars.length < this.most && !this.trying && (this.nextT -= 0.35) <= 0) { this.nextT = 0.2; this.add(h); } }
  // another one: somebody's car from round about. Either it's just off out, or (nobody looking) it's been out a while
  add(h) {
    const L = this.P.cars; if (!L || !this.P.homes) return; let e = null; for (let go = 0; go < 24 && !e; go++) { const q = L[Math.floor(Math.random() * L.length)], d = Math.hypot(q.x - h.x, q.z - h.z); if (d < 24 || d > 135 || q.taken || q.live || q.gone || q.shifted || !K[+q.id.slice(-1)] || this.lost.some(r => r.e === q) || this.near(q)) continue; e = q; } if (!e) return;
    let W = this.drivesOf.get(e); if (W === undefined) { const G = this.W.drive(e, K[+e.id.slice(-1)]); if (!G) { this.drivesOf.set(e, null); return; } this.trying = { e, G, k: 0 }; return; } if (!W) return; this.start(e, W, h); }
  near(e) { return (this.g.room.cars || NONE).some(c => Math.hypot(c.x - e.x, c.z - e.z) < 5); }
  // (will it go, off that drive? tried with the car's own box, a couple of places a picture)
  try1() { const q = this.trying, { e, G } = q, C = K[+e.id.slice(-1)], B = this.tryB || (this.tryB = { slack: 0.04 }), X = this.D.crash; B.C = C; if (e.taken || e.live || this.P.field('drive', G.x[G.n - 1], G.z[G.n - 1]) === null) { this.trying = null; return; } e.live = q; try { for (let go = 0; go < 2; go++) { const i = Math.min(G.n - 1, q.k), h = G.h[i]; if (i > 0 && X.into(B, G.x[i] - Math.sin(h) * C.rear, G.z[i] - Math.cos(h) * C.rear, h) > 0.03) { const w = X.probe(B, G.x[i] - Math.sin(h) * C.rear, G.z[i] - Math.cos(h) * C.rear, h); if (!w || /^(car|loose|person|police|edge|wait)$/.test(w.kind)) this.drivesOf.delete(e); else { this.drivesOf.set(e, null); this.no = w.kind; } this.trying = null; return; } if (i === G.n - 1) { this.drivesOf.set(e, G); this.trying = null; return; } q.k += 2; } } finally { e.live = null; } }
  start(e, G, h) {
    const road = this.t < 14 || Math.random() < 0.55, un = this.unseen(e.x, e.z); if (road) { if (!un) return; for (let go = 0; go < 14; go++) { const d = this.W.all[Math.floor(Math.random() * this.W.all.length)], L = this.W.lane(d), T0 = this.W.trim(this.W.start(d), d), T1 = this.W.trim(this.W.end(d), d), s = rnd(T0 + 5, L.len - T1 - 4), i = Math.round(s / L.ds); if (s < T0 + 5 || !(i < L.n) || L.len - T1 - 4 < T0 + 5) continue; const x = L.x[i], z = L.z[i], q = Math.hypot(x - h.x, z - h.z); if (q > 125 || q < 30 || !this.unseen(x, z, 30) || this.P.field('drive', x, z) === null) continue; if (this.cars.some(c => Math.hypot(c.x - x, c.z - z) < 13) || this.D.crash.into(this.tryB, x, z, Math.atan2(L.tx[i], L.tz[i])) > 0) continue; const c = this.borrow(e, G); c.put(d, s); c.told(); return; } return; }
    if (!un && Math.hypot(e.x - h.x, e.z - h.z) < 30) return; const c = this.borrow(e, G); c.begin('out'); c.hold = rnd(1.5, 4); this.count.outs++; }
  borrow(e, G) {
    let i = 0; while (this.cars.some(c => c.i === i)) i++; if (!e.was0) { const C = K[+e.id.slice(-1)]; e.was0 = { x: e.x, z: e.z, c: e.c, s: e.s, y: e.y || 0, hw: C.W / 2, hl: C.L / 2 }; } const c = new Motor(this, i, e); c.way = G; e.g = 0; e.live = c; e.stood = GONE; this.cars.push(c); this.D.cars.push(c); this.P.dirty = true; this.P.stops.forget(); this.sun(c, true); return c; }
  // done with: it's one of the park's again, where it lives
  away(c, taken = false) { const i = this.cars.indexOf(c), j = this.D.cars.indexOf(c), e = c.lot, X = this.D.crash; if (i >= 0) this.cars.splice(i, 1); if (c.blocks.length) this.D.take(c); if (j >= 0) this.D.cars.splice(j, 1); { const k = X.L.indexOf(c); if (k >= 0) X.L.splice(k, 1); } if (X.alarms) X.alarms.hush(c); this.free(c); this.look.back(c); c._ad = false; this.whos.push(c.dress); const M = this.P.movers, m = M ? M.indexOf(c) : -1; if (m >= 0) M.splice(m, 1); delete e.stood; e.live = null; delete e.g; if (!taken) this.homeAgain(e, c.keep); this.P.stops.forget(); this.sun(c, false); }
  homeAgain(e, k) { e.x = k.x; e.z = k.z; e.s = k.s; e.c = k.c; e.y = k.y; this.P.dirty = true; this.P.stops.forget(); }
  // the secret bit: somebody's helped themselves to it
  stolen(c) { this.say(c, 'taken', 1); this.lost.push({ e: c.lot, keep: c.keep }); this.away(c, true); }
  // the long shadow it throws at home is in the park's own picture of them: lifted off while it's out, and put back (crash.js: sunny)
  sun(c, off) { const X = this.D.crash, k = c.keep; if (off) { const T = { e: c.lot, x: k.x, z: k.z, s: k.s, c: k.c, y: k.y }; T.job = X.sunny(T); c.sunT = T; this.suns.push(T); } else if (c.sunT) { c.sunT.back = true; if (!this.suns.includes(c.sunT)) this.suns.push(c.sunT); } }
  shadows() { const T = this.suns[0]; if (T.job) { if (T.job.next().done) T.job = null; if (T.job || T.back) return; this.suns.shift(); return; } this.suns.shift(); if (T.back && T.was && T.was.length) this.unsun(T); }
  unsun(T) { const t = shade.uniforms.osField.value, I = t && t.image; if (!I || !I.data) return; for (let i = 0; i < T.was.length; i += 3) I.data[T.was[i]] = T.was[i + 1]; this.D.crash.shaded(T, I, t); T.was = null; }

  // walking into one that's stopped (one that's moving stops for you: it never moves you)
  solid(at, r, up) { if (up > 1.2) return false; let any = false; for (const c of this.cars) { const dx = at.x - c.x, dz = at.z - c.z; if (dx * dx + dz * dz > 9 || c.v > 0.6) continue; const s = Math.sin(c.ry), k = Math.cos(c.ry), u = dx * k - dz * s, v = dx * s + dz * k, hw = c.C.W / 2, hl = c.C.L / 2, nu = clamp(u, -hw, hw), nv = clamp(v, -hl, hl), eu = u - nu, ev = v - nv, d = Math.hypot(eu, ev); if (d >= r - 1e-4) continue; let a, b; if (d > 1e-5) { a = nu + eu / d * r; b = nv + ev / d * r; } else if (hw - Math.abs(u) < hl - Math.abs(v)) { a = Math.sign(u || 1) * (hw + r); b = v; } else { a = u; b = Math.sign(v || 1) * (hl + r); } at.x = c.x + a * k + b * s; at.z = c.z - a * s + b * k; any = true; } return any; }

  // ---------------------------------------------------------------- what you hear
  say(c, how, k = 1) { if (c.far > 34 || c.sayT > 0 && k < 2) return; c.sayT = 3; const L = how === 'taken' ? ['OI! THAT\'S MY CAR!'] : SAY[how]; let t = L[Math.floor(Math.random() * L.length)]; if (t === this.last) t = L[(L.indexOf(t) + 1) % L.length]; this.last = t; this.g.words && this.g.words.show(t, _a.set(c.x, c.y + c.C.H + 0.45, c.z), how === 'wave' ? '#d9f2c4' : '#ffe08a', 0.26, 2.6, 'car' + c.i); }
  // its horn: two notes, near enough in tune
  honk(c, k = 0.3, vol = 1) { if (c.hornT > 0 || c.far > 80) return; c.hornT = k + 0.5; const B = fxBus(); if (window.__sfxLog) window.__sfxLog.push('horn'); if (!B) return; const { ctx, out } = B, t = ctx.currentTime, p = this.pan(ctx, c), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2100; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * vol, t + 0.02); g.gain.setValueAtTime(0.16 * vol, t + k); g.gain.exponentialRampToValueAtTime(0.0008, t + k + 0.07); const n = c.n * 9; for (const q of [392 + n, 494 + n]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.connect(f); o.start(t); o.stop(t + k + 0.1); } f.connect(g); g.connect(p); p.connect(out); setTimeout(() => { try { p.disconnect(); } catch (e) {} }, k * 1000 + 300); }
  pan(ctx, c) { const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 5; p.rolloffFactor = 1.1; this.at(p, ctx, c); return p; }
  at(p, ctx, c) { if (p.positionX) { const t = ctx.currentTime; p.positionX.setTargetAtTime(c.x, t, 0.03); p.positionY.setTargetAtTime(c.y + 0.5, t, 0.03); p.positionZ.setTargetAtTime(c.z, t, 0.03); } else p.setPosition(c.x, c.y + 0.5, c.z); }
  // and the nearest one's engine and tyres going by: one hum between them all
  sound(dt, h) {
    let c = null, bd = 32; for (const q of this.cars) if (q.on && q.far < bd) { bd = q.far; c = q; } const H = this.hum; if (!c) { if (H && (H.idle += dt) > 1.5) { this.hum = null; H.stop(); } else if (H) H.g.gain.setTargetAtTime(0, H.ctx.currentTime, 0.2); return; }
    if (!H) { const B = fxBus(); if (!B || !B.noise) return; const { ctx, out, noise } = B, p = this.pan(ctx, c), g = ctx.createGain(), n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(), o = ctx.createOscillator(), of = ctx.createBiquadFilter(), og = ctx.createGain(); n.buffer = noise; n.loop = true; nf.type = 'bandpass'; nf.Q.value = 0.6; o.type = 'sawtooth'; of.type = 'lowpass'; of.frequency.value = 190; g.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(g); o.connect(of); of.connect(og); og.connect(g); g.connect(p); p.connect(out); n.start(); o.start(); this.hum = { ctx, p, g, nf, ng, o, og, idle: 0, c, stop() { try { n.stop(); o.stop(); p.disconnect(); } catch (e) {} } }; return; }
    H.idle = 0; if ((this.humT = (this.humT || 0) - dt) > 0) return; this.humT = 0.06; const t = H.ctx.currentTime, v = c.v; if (H.c !== c) { H.c = c; } this.at(H.p, H.ctx, c); H.g.gain.setTargetAtTime(0.5, t, 0.15); H.nf.frequency.setTargetAtTime(260 + v * 95, t, 0.1); H.ng.gain.setTargetAtTime(0.02 + v * 0.028, t, 0.1); H.o.frequency.setTargetAtTime(38 + (v * 11) % 34 + v * 1.5, t, 0.12); H.og.gain.setTargetAtTime(0.10 + Math.min(0.1, v * 0.02), t, 0.1); }

  clear() { while (this.cars.length) this.away(this.cars[this.cars.length - 1]); this.J.clear(); this.nextT = 0.5; this.t = 0; }
  dispose() { if (this.dead) return; try { this.clear(); for (const T of this.suns) if (T.was && !T.job) this.unsun(T); } catch (e) { console.warn('traffic', e); } this.dead = true; this.suns.length = 0; this.unpush(); if (this.hum) { this.hum.stop(); this.hum = null; } this.look.dispose(); if (OPEN === this) OPEN = null; }
}
let OPEN = null; onLeave(() => { OPEN = null; });
