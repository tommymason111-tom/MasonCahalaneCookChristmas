// MICHAEL'S MUM RINGS: every four or five minutes, in Free Roam and in Nan's Hangry (where it's only something going on in the room: there's nothing for you to
// do about it). His pocket rings, out comes the phone, a look at it (it's his mum), up to his ear, "Hello, Mum!", a few steps up and down while they talk, and
// back in his pocket. Whoever's stood near might join in. What's said: mumlines.js.
//   mum.ring('bins')   she rings now, that call (or any of them): the developer panel's button, and the tests
// NEVER while he's sat down, held, in the air, on the floor, on his way to do something, in a chat or in the middle of one of Nan's jobs. Any of those half way
// through and the phone's put away that moment, and he tells her he'll ring back.
//   the phone   one of the ones they show each other pictures on (gestures.js `bag`): made, painted and drawn once already while the house was got ready
//   the arm     put there last of all, from wherever his shoulder's got to (handto.js, `armLate`), so it's at his ear stood still, walking or turning round.
//               It's the hand that hasn't got his stick in it
// It isn't fetched till everybody's in, and with nobody ringing it's a clock and nothing else.
import * as THREE from 'three';
import { kit, front, side } from './moves.js';
import { handTo, fingersTo } from './handto.js';
import { bag } from './gestures.js';
import { noise } from './extras/noises.js';
import { CHATS } from './chats.js';
import { RING, HELLO, CALLS, BYE, CUT, AFTER, COUNT, NUM, JOIN, ECHO, PASSING, TALKS } from './mumlines.js';

const { eye, headWide, stickIn, partAt, G } = kit, v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion();
const rnd = (a, b) => a + Math.random() * (b - a), some = (L) => L[Math.floor(Math.random() * L.length)], clamp = (x, a, b) => (x < a ? a : x > b ? b : x), ease = (x) => x * x * (3 - 2 * x);
const _c = v3(), _n = v3(), _u = v3(), _w = v3(), _a = v3(), _t = v3(), _p = v3(), _e = v3(), _y = v3(), _z = v3(), _x = v3(), _sc = v3(), _Q = q4(), _q = q4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _2a = new THREE.Vector2(), _2b = new THREE.Vector2();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const TW = 0.5, CT = Math.cos(TW), ST = Math.sin(TW);      // (a phone lies across a hand, not along it: its top end this far round towards the thumb)
const FIRST = [70, 120], EVERY = [235, 305], NEAR = 11;      // the first one this many seconds in; then this long after the last; and only if you're about to hear it
const PASS = new Set(PASSING);

export class MumCalls {
  constructor(game) {
    this.g = game; this.t = 0; this.next = rnd(...FIRST); this.look = 0; this.k = null; this.n = 0; this.had = []; this.w = this.p = this.wTo = this.pTo = 0; this.sd = 'R'; this.ph = null; this.warm = 0;
    this.tok = { k: 'ask' }; this.L = { k: 'talk', until: 0 };      // (he's spoken for, as far as everybody else is concerned: chatting.js, chocradar.js, life.js)
    this.S = [0, 1, 2].map(() => ({ at: v3(), q: q4(), pole: v3() })); this.at = { T: { at: v3(), on: 'palm', along: v3(), thumb: v3(), pole: v3(), w: 0, near: false }, F: { curl: 0.5, index: 0.36, mid: 0.5, ring: 0.56, pinky: 0.6, thumb: 0.3, opp: 0.3 } };
    this.late = (dt) => this.arm(dt); const c = this.m; if (!c) return;
    c.banks = { ...c.banks, chatter: [...(c.banks.chatter || []), ...PASSING] };      // (what he says in passing: his own copy of the list, so it isn't added to twice)
    if (!CHATS.includes(TALKS[0])) CHATS.push(...TALKS); if (game.life && game.life.talks) game.life.talks._all = null;
  }
  get m() { return this.g.life ? this.g.life.who('michael') : null; }
  get mode() { return this.g.modeNow ? this.g.modeNow() : null; }
  dist(c) { const h = this.g.player.head, r = c.rag.root; return Math.hypot(r.x - h.x, r.z - h.z); }

  // ---------------------------------------------------------------- WHEN
  // nothing on that's anybody's business but his?
  quiet() { const g = this.g, m = this.mode; return g.modeId !== 'fling' && !(g.dream && g.dream.on) && !g.G.over && !(m && (m.ended || m.over)) && !g.player.drive; }
  can(c) {
    const L = this.g.life, m = this.mode, k = c.life ? c.life.k : 'none'; if (!this.quiet() || c.state !== 'idle' || c.seated || c.speakT > 0 || !L.talks || !L.talks.free(c) || !['none', 'start', 'wander', 'follow', undefined].includes(k) || c.trip || !L.talks.clearOfDoors(c.rag.root.x, c.rag.root.z)) return false;      // (nor stood in a doorway: he'd be there for most of a minute)
    if (m && ((m.dz && !m.dz.ended) || m.dzNext < 1.6)) return false;      // (Nan's Hangry: she rings between two of the jobs, so you hear who it is. He carries on through the next one, unless it's his)
    return !(this.g.carrier && this.g.carrier.who === c) && this.dist(c) < NEAR; }
  // called away: he's been picked up, knocked over, sat down, or somebody's got him doing something
  off(c) { const m = this.mode, g = this.g; return c.down || c.rag.mode !== 'anim' || !c.rag.mesh || c.seated || c.birdPair || c.talkIn !== this.tok || !(c.state === 'idle' || c.state === 'walk') || !!(m && m.dz && !m.dz.ended && m.dz.busy(c)) || !!(g.carrier && g.carrier.who === c) || !!(c.habit && /^(fv_|nh_|hug|cuddle|teddy|bird)/.test(c.habit.kind)) || !this.quiet(); }

  ring(id = null) {
    const c = this.m, g = this.g; if (!c) return "Michael isn't here"; if (this.k) this.done(c); if (!c.rag.mesh || c.down || c.rag.mode !== 'anim' || !this.quiet()) return "he can't answer it just now";
    const H = g.life.habits; if (c.talkIn && g.life.talks) for (const T of g.life.talks.on.slice()) if (T === c.talkIn) g.life.talks.stop(T); if (c.habit) H.stop(c); g.life.release(c); c.glide = null; if (c.state !== 'idle') { c.state = 'idle'; c.stateT = 0; c.path = null; }
    this.ph = bag(H).get('phonePic', 'mum'); if (!this.ph) { this.next = 20; return 'every phone in the house is out'; }
    const L = CALLS.filter(q => !q.need || g.life.who(q.need)), fresh = L.filter(q => !this.had.includes(q.id)), Q = (id && CALLS.find(q => q.id === id)) || some(fresh.length ? fresh : L); this.had.push(Q.id); if (this.had.length > 12) this.had.shift();
    this.call = Q; this.short = g.modeId === 'hangry'; this.n++; this.k = 'ringing'; this.T = this.kt = 0; this.i = 0; this.sub = ''; this.wait = 0; this.rung = 0; this.told = false; this.joined = Math.random() < 0.3; this.nodT = 9; this.tries = 0; this.walkT = rnd(0.5, 1.5); this.ph.visible = false;
    this.sd = stickIn(c) === 'R' ? 'L' : 'R'; this.w = this.p = this.wTo = this.pTo = 0; this.at.T.near = false; this.yaw = c.rag.yaw; c.talkIn = this.tok; c.life = this.L; c.lookOverride = 0; this.keep(c); return Q.id; }

  // ---------------------------------------------------------------- EVERY FRAME
  update(dt) {
    this.t += dt; const c = this.m; if (!c) { if (this.k) this.clear(); return; } this.others(c);
    if (!this.k) { if (this.warm < 4 && c.rag.mesh && c.rag.handAxes) this.size(c.rag); if ((this.next -= dt) > 0 || (this.look -= dt) > 0) return; this.look = 0.4; if (this.can(c)) this.ring(); return; }
    this.kt += dt; this.T += dt; if (this.k !== 'cut' && this.off(c)) this.cut(c);
    if (this.k === 'cut') { this.wTo = 0; this.move(dt, 3.4); if (this.kt > 0.35) this.away(); if (this.kt > 0.9 && !this.told) { this.told = true; if (this.quiet() && !(this.mode && this.mode.dz && this.mode.dz.busy(c))) c.say(some(CUT), 5); } if (this.told && this.w <= 0) this.k = null; this.hold(c); return; }
    this.keep(c); this[this.k](c, dt); this.move(dt, 1.9); if (this.k) this.hold(c); }
  // his, till it's over: nobody else gives him anything to do, and his own clocks wait
  keep(c) { const L = this.g.life; if (c.life !== this.L) c.life = this.L; this.L.until = L.t + 3; c.quietT = 0; c.closeT = 0; c.nextMove = 20; c.stickT = Math.max(c.stickT || 0, 3); c.habitT = Math.max(c.habitT || 0, 4); c.waveCool = Math.max(c.waveCool || 0, 2); if (c.state === 'idle') c.faceYaw = this.yaw; else this.yaw = c.rag.yaw; c.rag.armLate = this.late; }
  move(dt, q) { const d = dt * q; this.w += clamp(this.wTo - this.w, -d, d); this.p += clamp(this.pTo - this.p, -d * 0.85, d * 0.85); }
  heard(c) { return this.dist(c) < 13; }

  // ---- it's ringing: a hand to his pocket, out it comes, and who is it?
  ringing(c, dt) {
    if (this.T >= this.rung * 1.75) { this.rung++; if (this.heard(c)) { const v = this.p > 0.4 ? 1 : 0.5; noise(this.p > 0.4 ? this.ph.position : _p.set(c.rag.root.x, c.rag.root.y + 0.85, c.rag.root.z), (tone) => { for (const [n, at] of TUNE) { tone(440 * 2 ** ((n - 69) / 12), at, 0.13, 0.05 * v, 'triangle'); if (v === 1) tone(880 * 2 ** ((n - 69) / 12), at, 0.07, 0.016, 'sine'); } }); } }
    if (!this.told && this.T > 0.6) { this.told = true; this.say(c, some(RING)); }
    if (this.T > 0.75) this.wTo = 1; if (this.w >= 1) this.pTo = 1;
    if (this.p >= 1 && this.T > 2.7 && (c.speakT < 0.35 || this.T > 6)) { this.k = 'toear'; this.kt = 0; this.pTo = 2; } }
  toear(c) { if (this.p < 2) return; c.lookOverride = null; this.k = 'talk'; this.kt = 0; this.i = -1; this.sub = 'say'; }

  // ---- his half of it, a line at a time, and a murmur in his ear in between
  talk(c, dt) {
    const L = this.call.L, end = this.short ? Math.min(3, L.length) : L.length; this.stroll(c, dt); this.nodT += dt;
    if (this.sub === 'say') { const s = this.i < 0 ? some(HELLO) : this.i < end ? L[this.i][0] : some(BYE); if (this.say(c, s) || (this.wait += dt) > (this.short ? 7 : 2)) { this.sub = 'saying'; this.wait = 0; } return; }      // (while somebody's asking you for a hand nobody else talks: he listens till they've done, and then he's lost his place and gets on with it)
    if (this.sub === 'saying') { if ((this.wait += dt) < 1.2 || c.voicePending || c.speakT > 0.3) return; if (this.i >= end) { this.k = 'putaway'; this.kt = 0; this.pTo = 1; c.lookOverride = 0; return; }
      this.wait = this.i < 0 ? 1.2 : L[this.i][1] * rnd(0.9, 1.25); const o = !this.joined && this.i >= 0 && this.i < end - 1 ? this.by(c, JOIN) : null; this.sub = 'her';
      if (o) { this.joined = true; const J = some(JOIN[o.id]); if (this.turn(o, c) && o.say(J[0], 4)) { this.o = o; this.pass = J[1]; this.sub = 'them'; this.wait = 0; return; } }
      this.murmur(c, this.wait); if (Math.random() < 0.6) this.nodT = -rnd(0.2, 0.6); return; }
    if (this.sub === 'her') { if ((this.wait -= dt) <= 0) { this.i++; this.sub = 'say'; this.wait = 0; } return; }
    // (somebody's joined in: he hears them out, and passes it on)
    if (this.sub === 'them') { this.wait += dt; this.turn(this.o, c); if (this.wait > 1 && (this.o.speakT < 0.4 || this.wait > 7)) { this.sub = this.say(c, this.pass) ? 'passing' : 'her'; this.wait = this.sub === 'her' ? 0.5 : 0; } return; }
    if (this.sub === 'passing') { if ((this.wait += dt) > 1.2 && !c.voicePending && c.speakT < 0.3) { this.o = null; this.sub = 'her'; this.wait = 1; this.murmur(c, 1); } } }
  // (no words in it, only that there's somebody there, and only if you're right by him)
  murmur(c, secs) { if (this.dist(c) > 3.6) return; noise(this.ph.position, (tone) => { let f = rnd(430, 560); for (let t = 0.12; t < secs - 0.25; t += rnd(0.13, 0.24)) { const f1 = clamp(f * rnd(0.8, 1.26), 360, 760); if (Math.random() < 0.86) tone(f, t, rnd(0.07, 0.13), 0.011, 'triangle', f1); f = f1; } }); }
  // up and down a few steps, out of everybody's way: never in a doorway, never at you, and he shifts if you come right up to him
  stroll(c, dt) {
    if (c.state === 'walk') { c.lookOverride = null; return; } const g = this.g, near = this.dist(c) < 0.95; this.walkT -= dt; if (this.walkT > 0 && !(near && this.walkT < 3)) return;
    const nav = g.room.nav, p = c.rag.root, h = g.player.head, T = g.life.talks, F = (x, z) => (g.room.floorAt ? g.room.floorAt(x, z) || 0 : 0), stuck = !T.clearOfDoors(p.x, p.z) || (nav && !nav.roomy(p.x, p.z)) || near, first = !this.tries; this.walkT = rnd(3.2, 6.5);
    if (first && !stuck && Math.random() < 0.3) { this.yaw += rnd(-0.9, 0.9); c.lookOverride = rnd(-0.4, 0.4); return; } if (!nav) return;      // (only a turn on the spot)
    for (let i = 0; i < 3; i++) {      // (three places a frame, for four frames at most)
      const a = c.rag.yaw + (stuck ? rnd(-3.14, 3.14) : rnd(-1.9, 1.9)), d = stuck ? rnd(0.8, 2.6) : rnd(0.7, 1.7), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, n = nav.idx(x, z); if (n < 0 || !nav.free[n] || !nav.roomy(x, z) || !T.clearOfDoors(x, z) || (!g.life.allowed(x, z) && g.life.allowed(p.x, p.z)) || Math.abs(F(x, z) - F(p.x, p.z)) > 0.03) continue;
      const dx = x - p.x, dz = z - p.z, u = clamp(((h.x - p.x) * dx + (h.z - p.z) * dz) / (dx * dx + dz * dz), 0, 1), was = Math.hypot(h.x - p.x, h.z - p.z), off = Math.hypot(h.x - p.x - dx * u, h.z - p.z - dz * u); if (off < Math.min(1.05, was - 0.02) || Math.hypot(h.x - x, h.z - z) < 1.15) continue;
      if (!nav.clear(_2a.set(p.x, p.z), _2b.set(x, z)) || g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - x, o.rag.root.z - z) < 0.75)) continue; this.tries = 0; c.goTo(x, z, 0.62); return; }
    if ((this.tries = (this.tries || 0) + 1) < 4) { this.walkT = 0; return; } this.tries = 0;
    // (boxed in, and in the way: the nearest bit of open floor, round whatever's there)
    if (stuck && nav.roomNear) { const q = nav.roomNear(p.x, p.z, (x, z) => Math.hypot(h.x - x, h.z - z) > 1.2 && T.clearOfDoors(x, z) && (g.life.allowed(x, z) || !g.life.allowed(p.x, p.z)) && !g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - x, o.rag.root.z - z) < 0.75), () => true); if (q) c.goTo(q.x, q.y, 0.7); } }

  // ---- goodbye: a look at it, and back in his pocket
  putaway(c) {
    if (this.pTo === 1 && this.p === 1 && this.kt > 1.35) this.pTo = 0; if (this.pTo === 0 && this.p <= 0.02) { this.away(); this.wTo = 0; if (this.w <= 0) { this.done(c); this.after = this.t + rnd(0.5, 1); } } }
  // (one of them stood near, with nothing on: somebody who'd have something to say about it)
  by(c, W) { const T = this.g.life.talks; let b = null, bd = 3.4; for (const o of this.g.cast) { if (o === c || !W[o.id] || o.talkIn || o.speakT > 0 || o.state !== 'idle' || o.down || o.rag.mode !== 'anim' || !o.rag.mesh || o.birdPair || (o.habit && /^(fv_|nh_|hug|cuddle|nanPhone)/.test(o.habit.kind)) || (o.id === 'joan' && this.g.modeId === 'hangry')) continue; const d = Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z); if (d < bd) { bd = d; b = o; } } return T ? b : null; }
  turn(o, c) { o.lookAt = c.headPos(o.mumLk || (o.mumLk = v3())); o.lookUntil = this.g.life.t + 1; o.lookPri = 3; return true; }
  say(c, s) { return !this.heard(c) || c.say(s, 4) !== false; }
  // what's said afterwards; and somebody near answering when he's only brought her up
  others(c) {
    if (this.after && this.t > this.after) { this.after = 0; if (!this.k && this.dist(c) < 6 && !c.talkIn && Math.random() < 0.7) c.say(this.n > 1 && this.n < NUM.length && Math.random() < 0.4 ? cap(some(COUNT).replace('{n}', NUM[this.n])) : some(AFTER), 3); }
    const R = c.dialogue && c.dialogue.recent, l = R && R[R.length - 1]; if (l !== this.last) { this.last = l; if (!this.k && PASS.has(l) && c.speakT > 0 && Math.random() < 0.6 && this.dist(c) < 7) { const o = this.by(c, ECHO); if (o) { this.eo = o; this.eT = this.t + c.speakT + 0.2; } } }
    if (this.eo && this.t > this.eT) { const o = this.eo; this.eo = null; if (!this.k && !o.talkIn && !o.down && o.state === 'idle' && this.quiet()) { this.turn(o, c); o.say(some(ECHO[o.id]), 3); } } }

  // ---------------------------------------------------------------- OVER, one way or the other
  away() { if (this.ph) { this.ph.visible = false; this.ph.userData.used = false; this.ph = null; } }
  letGo(c) { if (c.talkIn === this.tok) c.talkIn = null; c.lookOverride = null; if (c.life === this.L) { c.life = { k: 'none', until: 0 }; c.faceYaw = null; c.nextMove = rnd(2, 5); } this.o = this.eo = null; }
  done(c) { this.away(); this.letGo(c); this.k = null; this.w = this.p = this.wTo = this.pTo = 0; this.next = rnd(...EVERY); if (c.rag.armLate === this.late) c.rag.armLate = null; }
  cut(c) { this.letGo(c); this.k = 'cut'; this.kt = 0; this.told = false; this.next = rnd(130, 200); if (c.rag.mode !== 'anim' || c.down) this.w = this.wTo = 0; }
  clear() { const c = this.m; if (this.k && c) this.done(c); else this.away(); this.k = null; this.after = 0; this.eo = null; this.next = rnd(...FIRST); }
  dispose() { this.clear(); }

  // ---------------------------------------------------------------- THE ARM AND THE PHONE
  // (his measurements, one a frame, long before they're wanted)
  size(r) { const H = r.height, M = this.M || (this.M = { hip: 0, front: 0 }); switch (this.warm++) { case 0: headWide(r, 'L'); break; case 1: headWide(r, 'R'); break; case 2: M.hip = side(r, H * 0.5); break; case 3: M.front = front(r, 0.1, H * 0.7); } }
  // where the phone is and which way it's up, and so where the hand is: 0 going into his pocket, 1 held out to look at, 2 at his ear. U: its top end, N: its screen
  put(r, i) {
    const sd = this.sd, g = G[sd], H = r.height, k = H / 1.68, ax = r.handAxes['lArm' + sd], M = this.M, S = this.S[i], e = _e.copy(eye(r)); let part = 'pelvis';
    if (i === 0) { _c.set(g * (M.hip + 0.004), H * 0.485, 0.05 * k); _u.set(-g * 0.1, -0.9, 0.42); _n.set(-g, 0.05, 0.12); S.pole.set(g * 0.55, -0.25, -0.8); }
    else if (i === 1) { part = 'chest'; _c.set(g * 0.075 * k, H * 0.735, Math.max(M.front, 0.08) + 0.2 * k); _u.set(-g * 0.12, 0.74, 0.62); _n.set(0, e.y, e.z).sub(_c); S.pole.set(g * 0.72, -0.75, -0.15); }
    else { part = 'head'; _u.set(g * 0.1, 0.7, -0.68).normalize(); _n.set(-g * 0.95, -0.02, -0.3); _c.set(g * (headWide(r, sd) + 0.012), e.y - 0.012 * k, e.z - 0.098 * k).addScaledVector(_u, -0.05); S.pole.set(g * 0.4, -1, 0.2); }
    // (square to each other; then the hand round it, its fingers up the back)
    _u.normalize(); _n.addScaledVector(_u, -_n.dot(_u)).normalize(); const s = this.sg(ax); _w.crossVectors(_n, _u).multiplyScalar(s); _a.copy(_u).multiplyScalar(CT).addScaledVector(_w, -ST); _t.copy(_w).multiplyScalar(CT).addScaledVector(_u, ST);
    const o = partAt(r, part, _p, _Q); S.at.copy(_c).addScaledVector(_a, -(0.042 * k + 0.05 * ax.wrist.distanceTo(ax.knuckle))).addScaledVector(_n, -0.006 * k).sub(o).applyQuaternion(_Q).add(_p);
    _w.crossVectors(_a, _t); S.q.setFromRotationMatrix(_m.makeBasis(_a, _t, _w)).premultiply(_Q); S.pole.applyQuaternion(r.yawQ); return S; }
  // (which way round that hand's thumb goes)
  sg(ax) { return _y.crossVectors(ax.along, ax.width).dot(ax.palm) < 0 ? -1 : 1; }
  // the very last thing done to him before he's moved (Ragdoll.animate): his head over to it a bit, then the hand
  arm(dt) {
    const c = this.m, r = c && c.rag, T = this.at.T; if (!r) return; if (r.mode !== 'anim' || c.down || !this.M || this.warm < 4 || (this.w <= 0 && this.wTo <= 0)) { if (r.armLate === this.late && !(this.k && this.k !== 'cut')) r.armLate = null; T.near = false; return; }
    const g = G[this.sd], w = ease(this.w), p = this.p, look = w * (p < 1 ? 0.55 + 0.45 * ease(p) : 1 - ease(p - 1)), ear = p > 1 ? w * ease(p - 1) : 0, nod = this.nodT > 0 && this.nodT < 1.1 ? Math.sin(Math.PI * this.nodT / 1.1) * Math.max(0, Math.sin(this.nodT * 11.4)) * 0.13 : 0;
    r.pose.head.multiply(_q.setFromAxisAngle(Y, g * 0.16 * look)).multiply(_q.setFromAxisAngle(X, 0.46 * look * (this.k === 'cut' ? 0 : 1) + (0.04 + nod) * ear)).multiply(_q.setFromAxisAngle(Z, -g * 0.13 * ear));
    const i = p < 1 ? 0 : 1, u = ease(clamp(p - i, 0, 1)), A = this.put(r, i), B = u > 0 ? this.put(r, i + 1) : A;
    T.at.copy(A.at); _q.copy(A.q); T.pole.copy(A.pole); if (B !== A) { T.at.lerp(B.at, u); _q.slerp(B.q, u); T.pole.lerp(B.pole, u); const out = Math.sin(Math.PI * u) * 0.05, sy = Math.sin(r.yaw), cy = Math.cos(r.yaw); T.at.x += (sy + cy * g * 0.7) * out; T.at.z += (cy - sy * g * 0.7) * out; }      // (out round the front of him, not through his jumper or his chin)
    T.along.copy(X).applyQuaternion(_q); T.thumb.copy(Y).applyQuaternion(_q); T.w = w; this.short_ = handTo(c, this.sd, T); fingersTo(r, this.sd, this.at.F, dt, 9); }
  // the phone in the hand, wherever that's got to (as gestures.js does it, but lying across the palm)
  hold(c) {
    const m = this.ph; if (!m) return; const r = c.rag, n = 'lArm' + this.sd, ax = r.handAxes && r.handAxes[n], k = r.height / 1.68; m.visible = !!(ax && r.handBone && r.mesh) && this.w > 0.5 && this.p > 0.05; if (!m.visible) return;
    const hb = r.handBone[n], b = r.bones[hb]; _m.compose(b.position, b.quaternion, b.scale).multiply(r.mesh.skeleton.boneInverses[hb]); { const g = r.group; if (g.scale.x !== 1 || g.scale.y !== 1 || g.position.x !== 0 || g.position.z !== 0) _m.premultiply(_m2.compose(g.position, g.quaternion, g.scale)); }
    _y.copy(ax.along).normalize(); _z.copy(ax.palm).addScaledVector(_y, -_y.dot(ax.palm)).normalize(); _x.copy(ax.width).addScaledVector(_y, -_y.dot(ax.width)); _x.addScaledVector(_z, -_z.dot(_x)).normalize(); _p.copy(ax.wrist).lerp(ax.knuckle, 0.8).addScaledVector(_y, 0.042 * k).addScaledVector(_z, 0.024 * k);
    _y.multiplyScalar(CT).addScaledVector(_x, ST).normalize(); _x.crossVectors(_y, _z).normalize(); _m2.makeBasis(_x, _y, _z).setPosition(_p); _m.multiply(_m2).decompose(m.position, m.quaternion, _sc); }
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// (a ringtone of his own, up and over and back: [the note, when])
const TUNE = [[79, 0], [83, 0.12], [86, 0.24], [91, 0.36], [88, 0.6], [86, 0.72], [83, 0.84], [86, 0.96]];
