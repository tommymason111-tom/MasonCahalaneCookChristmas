// HITCHING A LIFT (tinsel.js): a line fired at one of the army's helicopters or jets as it goes by. It sticks to the machine itself, a skid or the root of a wing, and off he goes with it, swinging underneath.
//
//   CATCH    point anywhere near one (a gold ring sits on it when it'd catch) and pull the trigger. It's helped along: it allows for how fast the thing's going. Holding on is the trigger held; letting go throws him on with all its speed
//   HANG     a real pendulum from wherever the hook is: he trails behind when it speeds up and swings out when it turns. Lifted off smoothly, never quicker than MOST m/s for each second of it, and never turned or tipped: carried
//   REEL     the grip (stick forwards on a screen) winds him up to about 3 m under it. Hand out to one side (or the stick) and it's dragged round that way
//   PULL     wound right up, one hard yank downwards and it's had it: everybody out first, he's let go of and away to the side, and down it comes (army_air.js doom)
// While he's on it the machine's flown from here (army_air_fly.js asks: f.ride): the helicopter goes on a tour, trying to shake him off, the jet round in one big loop that comes back past the house. It keeps high enough for him to clear every roof and tree with a line's length to spare, and never goes off the map, or home.
//   R.fire(h, from, a, b, wide)   true if there was one to catch     R.on, R.h whose hand     R.let(how)   '' thrown on   'hush' something else has got him   'flung' it's going bang     R.seen[i] the one that hand would catch
import * as THREE from 'three';
import { Rush } from './rush.js'; import { SAY } from './lines.js'; import { upright } from './army_air_fly.js'; import { HOLD } from './tinsel_rope.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _n = V(), _hit = { d: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 }, clamp = THREE.MathUtils.clamp, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const REACH = 90, FLY = 95, SHORT = 2.95, HANG = { heli: 8, jet: 9.5 }, LONG = 13, MOST = 12, G = 9.8, WIND = 4.2, SPOTS = 6;      // (how far off you can catch one; how fast the hook goes; how short the line winds in to, how long it is to begin with and how long it can be let out; the most he's ever sped up; how fast he winds in; places looked at ahead for how high to be)
// where they go: how big a loop, round where (out from the house), how fast, and how high at least
const TOUR = { park: { heli: { x: 0, z: 34, r: 52, sp: 14.5, y: 25 }, jet: { x: 0, z: 118, r: 122, sp: 36, y: 34 } }, street: { heli: { x: 0, z: 6.5, r: 23, sp: 10, y: 19 }, jet: { x: 0, z: 6.5, r: 27, sp: 16.5, y: 23 } } };
const OI = ["HE'S ON THE BOTTOM!", 'WE DON\'T DO LIFTS!', 'SHAKE HIM OFF!', 'IS HE STILL THERE?', 'TICKETS, PLEASE!', 'GET OFF! THIS IS A PRIVATE FLIGHT!', "HE'S WAVING AT ME!", 'HOLD ON! NO, NOT YOU!'], DOWN = ['ALL CHANGE!', 'EVERYBODY OUT!', 'NOT AGAIN!'];
const LINES = {
  hitch: { gap: 14, me: ["Cheers, drive!", "Single to Basildon, please!", "Does this one stop at Asda?", "I'm not with them. I'm just hanging about.", "BEST. BUS. EVER."], see: { lisa: ["JAMES! You get DOWN from there!", "He's never even paid!"], tommy: ["He's got a LIFT! Off the ARMY!"], paul: ["Think what he's saving on petrol."], joan: ["Hold on tight, darling! Wave to Nan!"], karen: ["If that lands on the grass, I'm not raking it."], sophie: ["That's one way to miss the traffic."], charli: ["He is NOT covered for that."], michael: ["I'd have had my round done by nine in one of them!"] }, folk: ["Is that the number 27?", "He got on that without a ticket!"] },
  hitchdown: { gap: 6, me: ["This service terminates here!", "All change, please! All change!", "Mind the gap!"], see: { tommy: ["He pulled it out of the SKY!"], karen: ["And who's picking all THAT up?"], paul: ["There's good scrap in that."], joan: ["Ooh! Is everybody out? Oh, good."], lisa: ["You PUT that DOWN! ...Not like THAT!"], sophie: ["He just... pulled the plug on it."] }, folk: ["That's coming down near the bins!"] } };

export class Ride {
  constructor(H, T) { this.H = H; this.T = T; this.on = false; this.h = null; this.f = null; this.line = null; this.p = V(); this.A = V(); this.L = 8; this.t = 0; this.shot = { on: false, h: null, f: null, l: null, p: V() }; this.seen = [null, null]; this.lookT = 0; this.reel = 0; this.W = V(); this.hi = new Float32Array(SPOTS); this.hiN = 0; this.need = 0; this.dir = 1; this.shake = 6; this.side = 1; this.jink = 0; this.near = false; this.slipT = 0; this.away = V(); this.count = 0; this.oi = Math.random() * OI.length | 0; this.tags = new Map(); this.tagT = 0; this.rings = []; this.lost = 0; }
  // (built before he needs it: the speed streaks, and a ring for each hand, the same as shows him where any line would stick)
  load(gold) { Object.assign(SAY, LINES); this.rush = new Rush(this.H.g.scene); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(gold.geometry, gold.material); m.visible = false; m.renderOrder = 12; m.userData.live = true; m.name = 'cord: a lift'; m.raycast = () => {}; this.rings.push(m); this.H.g.scene.add(m); } return this.rush.mesh; }
  off() { this.let('hush'); this.tag('swing', null); this.tag('zip', null); if (this.rush) { this.rush.dispose(); this.rush = null; } for (const m of this.rings) m.removeFromParent(); this.rings.length = 0; }
  get air() { const Y = this.H.raid && this.H.raid.army, A = Y && Y.air; return A && A.B && !A.dead ? A : null; }
  get park() { return !!this.H.g.room.park; }
  get tour() { return TOUR[this.park ? 'park' : 'street'][this.f.kind]; }

  // ---------------------------------------------------------------- catching one
  // (whichever's nearest to where he's pointing, by his hand or by his arm: where it is, or where it'll be by the time the hook's there. Never through a house)
  find(from, a, b, wide) {
    const A = this.air; if (!A || !A.list.length) return null; let best = null, bs = 1; for (const f of A.list) { if (!f.K.flies || !f.alive || f.doomed || f.grab || f === this.f || f.st === 'gone') continue; const d = f.pos.distanceTo(from); if (d > REACH || d < 1) continue; const lim = f.K.r * 0.5 + d * wide; for (let k = 0; k < 4; k++) { const w = k & 1 ? b : a; if (!w) continue; _a.copy(f.pos); if (k > 1) _a.addScaledVector(f.vel, d / FLY); _a.sub(from); const t = _a.dot(w); if (t < 0.5) continue; const m = Math.sqrt(Math.max(0, _a.lengthSq() - t * t)) / lim + d * 0.002; if (m < bs) { bs = m; best = f; } } }
    if (!best) return null; _a.subVectors(best.pos, from); const d = _a.length(), q = this.H.body.ray(from, _a.divideScalar(d), Math.max(0.1, d - best.K.r * 0.7), _hit); return q && q.what !== 'leaves' && q.what !== 'tree' ? null : best; }
  // where on it: the skid or the wing root on that side of him, or whatever's left
  pin(f, h, out) { const A = this.air, s = _a.subVectors(h.palm, f.pos).applyQuaternion(_q.copy(f.q).invert()).x < 0 ? -1 : 1, on = (id) => A.on(f, id), R = 'R', L = 'L'; if (f.kind === 'heli') { const k = on('skid' + (s > 0 ? L : R)) ? s : on('skid' + (s > 0 ? R : L)) ? -s : 0; return k ? out.set(0.99 * k, -1.66, 0.15) : out.set(0, -0.98, 0); } const k = on('wing' + (s > 0 ? L : R)) ? s : on('wing' + (s > 0 ? R : L)) ? -s : 0; return k ? out.set(0.8 * k, -0.14, -0.5) : out.set(0, -0.4, -2); }
  fire(h, from, a, b, wide) {
    const T = this.T, S = this.shot; if (T.indoors || !this.air || this.H.raid.spent) return false; const f = this.find(from, a, b, wide); if (!f) return false; if (S.on && S.l.on) S.l.drop(); this.pin(f, h, S.p); this.air.at(f, S.p, _c); const l = T.shoot(h, _c); if (!l) return false; l.mesh.geometry = T.look.far; S.on = true; S.h = h; S.f = f; S.l = l; this.H.buzz(h, 0.7, 50); T.sound.reel(true, 1.2, 14); this.H.noise('zip', null, 0.5); return true; }
  // it's bitten: up he goes. (From the ground a small hop first, so that his feet are out of the way)
  caught() {
    const T = this.T, B = T.B, S = this.shot, f = S.f, h = S.h; S.on = false; if (this.on) this.let('hush'); if (T.by) T.let(true); T.zipping = null; T.climb.free(); T.flips = 0; T.rope.on = false; const up = B.grounded || B.air === 'walk'; T.keep.copy(B.vel); if (up) T.keep.y = Math.max(T.keep.y, 2.6); T.lift(); B.vel.copy(T.keep); T.first = true;
    this.on = true; this.h = h; this.f = f; this.line = S.l; this.p.copy(S.p); this.t = this.lost = 0; this.reel = 0; this.near = false; this.slipT = 0; f.ride = this; f.burst = 0; this.air.at(f, this.p, this.A); this.r = _a.copy(B.pos).setY(B.pos.y + HOLD).distanceTo(this.A); this.L = clamp(this.r - 0.4, SHORT + 1.5, HANG[f.kind]); this.hi.fill(B.roof(f.pos.x, f.pos.z)); this.need = 0; this.shake = rnd(4, 6); this.jink = 0; this.W.set(0, 0, 0);
    { const c = this.tour, x = f.pos.x - c.x, z = f.pos.z - c.z; this.dir = x * f.vel.z - z * f.vel.x > 0 ? -1 : 1; this.hum = rnd(0, 6); } f.wob = Math.max(f.wob, 0.5); this.H.buzz(h, 1, 90); this.H.did('hitch'); this.H.lit('swing', true); this.shout(OI, 2.2); this.count++; this.tell('ride'); }
  // (the round's score, if it's keeping one: a ride, and one pulled down)
  tell(what) { const R = this.H.raid, q = R.round; if (q && q.trick) try { q.trick(what, this.f.pos); } catch (e) { /* no matter */ } }
  shout(L, secs) { const W = this.H.g.words, f = this.f; if (!W || !f) return; this.oi = (this.oi + 1) % L.length; this.air.at(f, _b.set(f.kind === 'heli' ? 0 : 0, 0.1, f.kind === 'heli' ? 1.6 : 2.2), _c); _c.y -= 1.1; W.show(L[this.oi % L.length], _c, '#ffe9b0', 0.42, secs, 'lift'); }

  // ---------------------------------------------------------------- letting go
  // (the trigger's come up: the one he's on, or one that hasn't got there yet)
  release(h) { if (this.on && this.h === h) return this.let(); return this.shot.on && this.shot.h === h ? this.miss() : false; }
  miss() { const S = this.shot, T = this.T; if (!S.on) return false; S.on = false; if (S.l.on) S.l.drop(); if (T.cur[S.h.i] === S.l) T.cur[S.h.i] = null; return true; }
  let(how = '') {
    const T = this.T; if (how === 'hush') this.miss(); if (!this.on) return false; const f = this.f, h = this.h, B = T.B; this.on = false; if (f.ride === this) f.ride = null; this.line.drop(); if (T.cur[h.i] === this.line) T.cur[h.i] = null; this.h = this.line = null; this.reel = 0; this.H.lit('swing', false); this.H.lit('reel', false); this.tag('zip', null);
    // (and it goes back to what it was up to)
    if (f.alive && !f.doomed && f.st !== 'leave') { f.sT = 0; f.wob = 0.8; f.cool = 3; if (f.kind === 'heli') { f.st = 'round'; f.lowT = rnd(6, 9); } else { f.st = 'turn'; f.roared = false; f.to.set(f.pos.x + Math.sin(f.yaw) * 90, f.pos.y + 6, f.pos.z + Math.cos(f.yaw) * 90); } } this.f = null; if (how === 'hush') return true;
    T.carry(_c.copy(B.vel)); this.H.buzz(h, 0.5, 50); T.sound.reel(false, 0.6); if (how !== 'flung') { T.rope.kick = 0.3; T.rope.hid = false; return true; }
    // (well out of its way: sideways and off, and nothing hurts him just then)
    this.away.subVectors(this.H.eye, f.pos).setY(0); const s = Math.hypot(f.vel.x, f.vel.z); if (s > 6) this.away.addScaledVector(f.vel, -4 / s); if (this.away.lengthSq() < 0.3) this.away.set(-this.H.look.x, 0, -this.H.look.z); this.away.normalize(); this.slipT = 1.1; T.rope.kick = 0; this.H.raid.hurtT = Math.max(this.H.raid.hurtT || 0, 2.2); return true; }
  // (after that: smoothly off to the side)
  slip(v, dt) { if (this.slipT <= 0) return; this.slipT -= dt; const a = this.away, k = Math.min(1, dt * 12 / Math.max(1, Math.hypot(a.x * 11 - v.x, a.z * 11 - v.z))); v.x += (a.x * 11 - v.x) * k; v.z += (a.z * 11 - v.z) * k; }
  // one hard yank, wound right up to it: that's that
  pull() { const f = this.f, A = this.air, R = this.H.raid; if (!this.on || !A) return false; const M = f.mind; if (M) M.mated = R.t; this.shout(DOWN, 1.8); this.tell('pulled down'); for (const h of this.H.hands) this.H.buzz(h, 1, 180); this.H.noise('thump', f.pos, 1); this.let('flung'); f.vel.y += 3.5; A.doom(f, f.kind === 'heli' ? 'spin' : 'roll', 0); this.H.did('hitchdown'); return true; }

  // ---------------------------------------------------------------- each little step of him on it (tinsel.js step)
  step(P, v, dt) {
    const A = this.A, f = this.f, w = f.vel; A.addScaledVector(w, dt); const dx = A.x - P.x, dy = A.y - P.y - HOLD, dz = A.z - P.z, r = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, nx = dx / r, ny = dy / r, nz = dz / r, x = r - this.L, far = clamp((x - 1) / 5, 0, 1); this.r = r;
    // (how fast he's coming up to it, and how fast he should be: quicker the further he's got to go, and easing in at the end)
    const rx = v.x - w.x, ry = v.y - w.y, rz = v.z - w.z, vr = rx * nx + ry * ny + rz * nz, u = x > 0 ? Math.min(f.kind === 'jet' ? 17 : 11, x * 1.6, Math.sqrt(12 * x)) : 0, tx = rx - vr * nx, ty = ry - vr * ny, tz = rz - vr * nz, g = G * (1 - 0.85 * far), kd = 0.32 + 1.9 * far;
    let ax = -kd * tx, ay = -g - kd * ty, az = -kd * tz; if (x > -0.25) { const k = Math.max(0, (u - vr) * 3.6 + g * ny) * clamp((x + 0.25) / 0.25, 0, 1); ax += nx * k; ay += ny * k; az += nz * k; }
    { const s = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z), k = (0.05 + 0.0052 * s) * (1 - far); ax -= v.x * k; ay -= v.y * k * 0.4; az -= v.z * k; }
    // (over whatever's coming)
    if (P.y < this.need) ay = Math.max(ay, clamp((clamp((this.need - P.y) * 1.8, 0, 8) - v.y) * 5, 0, MOST)); const m = Math.sqrt(ax * ax + ay * ay + az * az); if (m > MOST) { const k = MOST / m; ax *= k; ay *= k; az *= k; } v.x += ax * dt; v.y += ay * dt; v.z += az * dt; }

  // ---------------------------------------------------------------- once a picture
  update(dt) {
    const H = this.H, T = this.T, S = this.shot, A = this.air, B = T.B; if (S.on) { const f = S.f; if (!A || !f.alive || f.doomed || f.grab || !S.l.on || S.l.hand !== S.h) { S.on = false; if (S.l.on) S.l.drop(); } else { A.at(f, S.p, S.l.end); if (S.l.caught) this.caught(); } }
    if (this.on) { const f = this.f, h = this.h; this.t += dt; if (!A || !f.alive || f.doomed || f.grab || !this.line.on) this.let('flung'); else {
      A.at(f, this.p, this.A); this.line.end.copy(this.A); const xr = H.xr, s = H.stick; this.lean(h, s, xr);
      // (winding in, or letting it out)
      const wind = xr ? this.reel : s.z < -0.4 ? 1 : s.z > 0.5 ? -1 : 0; if (!xr && (wind > 0) !== this.winding) { this.winding = wind > 0; H.lit('reel', wind > 0); } if (wind) { const was = this.L; this.L = clamp(this.L - wind * WIND * dt, SHORT, LONG); if (this.L !== was && (this.click = (this.click || 0) - dt) < 0) { this.click = 0.09; T.sound.reel(wind > 0, 0.25, 3); H.buzz(h, 0.18, 14); } }
      const near = this.L < SHORT + 0.5 && this.r < this.L + 1.4 && this.t > 1; if (near !== this.near) { this.near = near; this.tag('zip', near ? 'YANK IT!' : null); if (near) { H.buzz(h, 0.9, 120); H.lit('yank', true); this.tugT = 0.35; this.hint(); } else H.lit('yank', false); } if (near && xr) { this.tugT -= dt; if (this.tugT < 0) for (const q of H.hands) if (q.here && (q === h || q.grip) && q.vel.y < -1.7) { this.pull(); break; } }
      // (stuck fast against something, and it's gone on without him: the line lets go before it's silly)
      if (this.on) { if (this.r > 100 || (this.r > this.L + 14 && this.t > 6)) { if ((this.lost += dt) > 1) this.let(); } else this.lost = 0; } if (this.on) this.ahead(B, dt); } }
    this.aim(dt); if (this.rush && (this.on || this.rush.k > 0)) this.rush.go(dt, H.eye, B.vel, this.on ? Math.pow(clamp((B.vel.length() - 8) / 34, 0, 1), 0.72) * 0.9 : 0); }
  // (the first time: how to bring it down)
  hint() { if (this.told) return; this.told = true; const W = this.H.g.words; if (W && this.H.xr) W.show('NOW YANK IT DOWN!', _c.copy(this.A).setY(this.A.y - 0.5), '#ffd84a', 0.26, 1.6, 'lift'); }
  // which way he's hauling it: his hand well out to one side of him, or the stick over
  lean(h, s, xr) { const L = this.H.look, l = Math.hypot(L.x, L.z) || 1, x = -L.z / l, z = L.x / l; let k = s.x; if (xr) { const o = (h.palm.x - this.H.eye.x) * x + (h.palm.z - this.H.eye.z) * z - (h.i ? 0.17 : -0.17); k = clamp(k + Math.sign(o) * clamp((Math.abs(o) - 0.16) / 0.3, 0, 1), -1, 1); } this.W.set(x * k, 0, z * k); }
  // how high the roofs and trees are where he's going, and where it's going: a couple of places a picture, each one kept till it's looked at again
  ahead(B, dt) { const f = this.f, n = this.hiN = (this.hiN + 1) % SPOTS, t = n * (f.kind === 'jet' ? 0.5 : 0.7); this.hi[n] = Math.max(B.roof(f.pos.x + f.vel.x * t, f.pos.z + f.vel.z * t), B.roof(B.pos.x + f.vel.x * t, B.pos.z + f.vel.z * t)); const k = this.hiN % 3, q = 0.35 + k * 0.45, v = B.vel; const y = B.roof(B.pos.x + v.x * q, B.pos.z + v.z * q) + 1.3; if (!this.lo) this.lo = [0, 0, 0]; this.lo[k] = y; this.need = Math.max(this.lo[0], this.lo[1], this.lo[2]); }
  // a gold ring on the one he'd catch, before he fires; and on a screen the button says so
  aim(dt) {
    const H = this.H, A = this.air, E = this.seen, xr = H.xr; if (!A || !A.list.length || !H.on) { if (E[0] || E[1]) { E[0] = E[1] = null; this.tag('swing', null); } for (const m of this.rings) m.visible = false; return; }
    if ((this.lookT -= dt) <= 0) { this.lookT = 0.07; const no = this.T.indoors || H.raid.spent; for (let i = 0; i < 2; i++) { const h = H.hands[i]; E[i] = no ? null : xr ? h.here && h.out > 0.5 && !h.full && h !== this.h && !h.trigger ? this.find(h.palm, h.aim, h.dir, this.wide) : null : i || this.on || this.shot.on ? null : this.find(H.eye, H.look, null, this.wide); } if (!xr) { this.tag('swing', this.on ? 'HOLD ON!' : E[0] ? 'HITCH A LIFT' : null); if (!!E[0] !== !!this.lit) { this.lit = !!E[0]; if (!this.on) H.lit('swing', this.lit); } } }
    for (let i = 0; i < 2; i++) { const m = this.rings[i], f = E[i]; if (!m) continue; if (!f || !f.alive || f.doomed || (i && f === E[0])) { m.visible = false; continue; } m.visible = true; this.air.at(f, _b.set(0, f.kind === 'heli' ? -1.2 : -0.2, 0), m.position); m.scale.setScalar(clamp(m.position.distanceTo(H.eye) * 0.09, 1.3, 7)); m.lookAt(H.eye); } }
  get wide() { return this.H.xr ? (this.T.flying ? 0.1 : 0.16) : 0.24; }
  // (what's written on one of the big round buttons, for now. null: its own name again)
  tag(id, text) { const S = this.H.screen, s = S && S.slots && S.slots.find(q => q.id === id), e = s && s.el.querySelector('span'); if (!e) return; if (this.tags.get(id) === undefined || !text) { if (text) this.tags.set(id, e.textContent); else { const w = this.tags.get(id); if (w !== undefined) { e.textContent = w; this.tags.delete(id); } return; } } if (e.textContent !== text) e.textContent = text; }

  // ---------------------------------------------------------------- flying it with him underneath (army_air_fly.js fly)
  pilot(A, f, dt) {
    f.sT += dt; f.wob *= Math.exp(-dt * 1.6); f.burst = 0; f.ready = false; f.cool = Math.max(f.cool, 1.5); const C = this.tour, p = f.pos, B = this.T.B, x = p.x - C.x, z = p.z - C.z, late = this.r > this.L + 4, go = late ? 0 : ease((this.t - 0.6) / 2.6); let hi = 0; for (let i = 0; i < SPOTS; i++) if (this.hi[i] > hi) hi = this.hi[i];
    if (!late && (this.shake -= dt) < 0) { this.shake = rnd(6, 9); this.jink = 1.1; this.side = -this.side; f.wob = Math.max(f.wob, 0.4); this.shout(OI, 2); } if (this.jink > 0) this.jink -= dt;
    // round its loop, which gets a bit bigger and smaller, and up and down; hauled over whichever way he's leaning. Always kept well inside the map
    const R = C.r * (0.9 + 0.14 * Math.sin(this.t * 0.23 + this.hum)), d = Math.hypot(x, z), a = Math.atan2(x, z) + this.dir * (d < R * 0.4 ? 1.3 : clamp((f.kind === 'jet' ? 0.5 : 0.62) + (R - d) / R * 0.35, 0.3, 1.1)), O = B.room.outer || B.room.bounds, e = f.kind === 'jet' ? (this.park ? 40 : 15) : 13; let gx = C.x + Math.sin(a) * R, gz = C.z + Math.cos(a) * R; const s = Math.hypot(gx - p.x, gz - p.z) * 1.25; gx += this.W.x * s; gz += this.W.z * s; if (O) { gx = clamp(gx, O.x0 + e, O.x1 - e); gz = clamp(gz, O.z0 + e, O.z1 - e); }
    const top = B.ceiling - 3, y = Math.min(top, Math.max(C.y + (this.park ? 6 : 3) * Math.sin(this.t * 0.31 + this.hum), hi + this.L + HOLD + 5)); if (f.kind === 'heli') this.heli(f, dt, gx, gz, y, 2 + (C.sp - 2) * go); else this.jet(f, dt, gx, gz, y, late ? Math.min(19, C.sp) : C.sp * (0.55 + 0.45 * go)); upright(f); if (A.H.eye.distanceTo(p) < f.K.r + 1.6) A.keep(f, dt, 1.1); }
  heli(f, dt, gx, gz, gy, sp) {
    const p = f.pos, v = f.vel; let wx = gx - p.x, wz = gz - p.z; const l = Math.hypot(wx, wz) || 1, X = wx / l, Z = wz / l; wx = X * sp; wz = Z * sp; if (this.jink > 0) { const k = 7 * this.side * Math.sin(this.jink / 1.1 * Math.PI); wx += -Z * k; wz += X * k; }
    const ax = clamp((wx - v.x) * 1.2, -6.5, 6.5), az = clamp((wz - v.z) * 1.2, -6.5, 6.5), ay = clamp((clamp((gy - p.y) * 0.7, -4.5, 6) - v.y) * 1.6, -5, 5); v.x += ax * dt; v.y += ay * dt; v.z += az * dt; p.addScaledVector(v, dt); const fast = Math.hypot(v.x, v.z), to = fast > 2.5 ? Math.atan2(v.x, v.z) : f.yaw, w = clamp(turn(to - f.yaw) * 1.8, -1.2, 1.2); f.yawV += (w + f.wob * Math.sin(f.t * 7) * 0.9 - f.yawV) * Math.min(1, dt * 3); f.yaw = turn(f.yaw + f.yawV * dt);
    const S = Math.sin(f.yaw), C = Math.cos(f.yaw), fa = ax * S + az * C, sa = ax * C - az * S, k = Math.min(1, dt * 2.6); f.pitch += (clamp(fa * 0.04 + (v.x * S + v.z * C) * 0.011, -0.3, 0.36) - f.pitch) * k; f.roll += (clamp(-sa * 0.075 + f.list - Math.sign(this.p.x) * 0.05, -0.55, 0.55) + f.wob * Math.sin(f.t * 9) * 0.22 - f.roll) * k; }
  jet(f, dt, gx, gz, gy, want) {
    const p = f.pos, dx = gx - p.x, dz = gz - p.z, C = this.tour; f.sp += clamp(want - f.sp, -21 * dt, 5 * dt); const most = Math.min(1.1, 10.5 / Math.max(6, f.sp)), w = clamp(turn(Math.atan2(dx, dz) - f.yaw) * 1.5 + (this.jink > 0 ? this.side * 0.25 : 0), -most, most); f.yawV += (w - f.yawV) * Math.min(1, dt * 2.5); f.yaw = turn(f.yaw + f.yawV * dt);
    const up = clamp((gy - p.y) / Math.max(14, f.sp * 0.9), -0.3, 0.5), r = 7 / Math.max(8, f.sp) * dt; f.climb += clamp(up - f.climb, -r, r); const c = Math.cos(f.climb); f.vel.set(Math.sin(f.yaw) * c, Math.sin(f.climb), Math.cos(f.yaw) * c).multiplyScalar(f.sp); p.addScaledVector(f.vel, dt);
    f.roll += (clamp(-f.yawV * Math.min(1.2, f.sp / 24) * 1.5, -1.1, 1.1) + f.list + f.wob * Math.sin(f.t * 11) * 0.3 + (this.jink > 0 ? this.side * 0.35 * Math.sin(this.jink * 5.7) : 0) - f.roll) * Math.min(1, dt * 2.6); f.pitch += (-f.climb - (f.sp < 22 ? 0.1 : 0) - f.pitch) * Math.min(1, dt * 5); }
}
const _q = new THREE.Quaternion();
