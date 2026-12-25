// THEY FIGHT BACK, OR THEY RUN FOR IT. Hit one of the neighbours (never the family) and it depends who you've hit (kinds.js: how strong they are, and what they do about it):
//   'fights'   sleeves up, over they come, fists up (or a handbag, or this morning's paper) and it's one big, slow, daft swing at a time, that you can see coming a mile off. Put your hands up in front of you and
//              it's blocked; duck, or step back, and round they go; push them away; or hit them first. (A phone or a computer: BLOCK, any time from when they start to wind up; or a tap on them)
//              Two at once at the most, and they take turns. See off three or four, or land three, and they've had enough, each in their own way. If they land three they dust their hands off and strut away
//   'flees'    arms in the air, screaming, zigzagging, a look back, over nothing at all they go; then behind somebody, or begging them for help, or playing dead with one eye open, or into the nearest car
//   'laughs'   best thing that's happened all week. 'scolds': they stay where they are and tell you (npc.js, rude.js)
//   strong     somebody weak goes flying. Somebody strong looks down at where you hit them, then slowly back up at you; gives you a shove and goes backwards themselves; or picks up the wrong person
// What lands on you is a bonk, some stars, and whatever you're holding knocked out of your hand. That's all: there's nothing to lose. IN THE HEADSET YOUR VIEW'S NEVER MOVED, SHAKEN OR DARKENED, nobody swings unless you're
// looking at them, and nothing of theirs comes nearer your face than your own arm would reach (CLEAR). Nobody fights Nan, nobody fights in Nan's Hangry, and in the secret bit it's all as it was.
//
//   B = join(N)          N: the Neighbours (npc.js, a few seconds after you're out of the door). From then on it hears about everything that hits one of them
//   B.update(dt)         every picture
//   B.start(c, 'fight' | 'flee' | 'laugh' | 'stare')      somebody else's reason. c.brawl: they're in the middle of one of these; leave them to it
// Nothing's worked out while nobody's at it, and nothing's made when somebody's hit: what they carry and the stars are made beforehand (brawl_things.js), and how they stand is brawl_poses.js.
import * as THREE from 'three';
import { sfx } from '../audio.js';
import { step, onLeave } from '../pace.js';
import { ouch } from './ouch.js';
import { nearest } from './clout.js';
import { handTo } from './handto.js';
import { KEYS } from './hud.js';
import { kindOf, withOf } from './kinds.js';
import { Local } from './npc.js';
import { STAND, WIND, AFTER, ENDS, FLEE, march, tuck, strut, huff, sleeves, stare, laugh, lift } from './brawl_poses.js';
import { Things } from './brawl_things.js';
import { SAY, PEOPLE } from './brawl_say.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), { sin, cos, hypot, atan2, abs, min, max } = Math;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), wrap = (a) => atan2(sin(a), cos(a)), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], ease = (k) => k * k * (3 - 2 * k);
// (REACH: how far off they stand. CLEAR: the nearest anything gets to your eyes. LAND: how many of theirs, or yours, it takes. WIND, SWING: how long the swing's coming, and how long it takes to get there)
const REACH = 1.38, CLEAR = 0.7, LAND = 3, WINDS = 1.25, SWING = 0.2, MOST = 2, LONG = { landed: 1.5, blocked: 1.8, missed: 2, hit: 1.15, pushed: 1.2 }, OVER = { shake: 5, hanky: 3.4, storm: 2.2, puffed: 3.8 }, BAG = 0.36, PAPER = 0.32;
const COL = { bad: '#ff5a36', good: '#7ee081', say: '#ffd400' }, WORDS = [['HANDS UP!', COL.say], ['BLOCK!', COL.say], ['HERE IT COMES!', COL.say], ['BONK!', COL.bad], ['BOINK!', COL.bad], ['DOINK!', COL.bad], ['BLOCKED!', COL.good], ['MISSED!', COL.good], ['DUCKED!', COL.good], ['SHOVE!', COL.good], ['WHOOPS!', COL.say], ['BEEP BEEP!', COL.say], ['OOF!', COL.good], ['FRIENDS!', COL.good]];

let LIVE = null; onLeave(() => { if (LIVE) LIVE.dispose(); LIVE = null; });
export function join(N) { if (LIVE) LIVE.dispose(); wire(Local.prototype); return LIVE = new Brawl(N); }
// what a neighbour does anyway (npc.js), with this on top while they're at it
function wire(P) {
  if (P.brawls) return; P.brawls = true; const { slap, hitBy, released, personalityPose, walkPose, idleTick, pickSpot, cup, placeProp, placeCue } = P;
  P.slap = function (p, at, v) { return LIVE && LIVE.on ? LIVE.slapped(this, p, at, v, slap) : slap.call(this, p, at, v); };
  P.hitBy = function (p, at, i, veg, it) { const up = !this.down, r = LIVE && LIVE.on ? LIVE.pelted(this, p, at, i, veg, it, hitBy) : hitBy.call(this, p, at, i, veg, it); if (LIVE && LIVE.on && up) LIVE.cross(this, p); return r; };
  P.released = function () { const was = this.state === 'grabbed'; released.call(this); if (LIVE && LIVE.on && was && this.state !== 'grabbed' && !this.gone && LIVE.lifted !== this) LIVE.cross(this, null); };
  P.personalityPose = function (t) { personalityPose.call(this, t); if (this.brawl) { this.busyHands = true; LIVE.pose(this.brawl, t); } };
  P.walkPose = function (dt, v, k) { walkPose.call(this, dt, v, k); if (this.brawl) LIVE.walking(this.brawl); };
  P.idleTick = function (dt) { if (!this.brawl) return idleTick.call(this, dt); this.busyHands = true; this.activity = null; this.nextMove = 3; };
  P.pickSpot = function (a, b) { if (!this.brawl) return pickSpot.call(this, a, b); };
  P.cup = function (dt) { if (!this.brawl) return cup.call(this, dt); const p = this.prop; this.prop = null; cup.call(this, dt); this.prop = p; };      // (whatever they had in their hand's been put down)
  P.placeProp = function (dt, ctx) { placeProp.call(this, dt, ctx); const S = this.brawl; if (!S) return; if (this.prop && S.e > 0.3) this.prop.visible = false; if (S.prop) LIVE.carry(S); };
  P.placeCue = function () { placeCue.call(this); if (this.brawl) this.cue.visible = false; };
}

class Brawl {
  constructor(N) {
    this.N = N; this.L = []; this.t = 0; this.on = false; this.turn = null; this.tall = 0; this.guardT = 0; this.told = 0; this.lifted = null; this.two = null; this.any = 0; this.last = {}; this.H = new Map(); this.T = new Things(N.g.scene);
    const mind = N.mind; N.mind = function (c, dt, h, d) { if (!c.brawl) mind.call(this, c, dt, h, d); };      // (what they'd be thinking about otherwise)
    const up = N.update; N.update = (dt) => { this.update(dt); up.call(N, dt); };      // (just before they're all moved)
    this.ready().catch(e => console.warn('fighting back', e));
  }
  async ready() { const g = this.N.g; for (const [w, c] of WORDS) { if (g.words.ready) g.words.ready(w, c); await step(); if (this.gone) return; } await this.T.ready(g, step); }
  get xr() { return this.N.g.renderer.xr.isPresenting; }
  dispose() { this.gone = true; for (const S of this.L) S.c.brawl = null; this.L.length = 0; this.T.dispose(); if (this.key) window.removeEventListener('keydown', this.key); if (this.btn) this.btn.remove(); this.up(false); if (LIVE === this) LIVE = null; }

  // ---------------------------------------------------------------- SOMEBODY'S BEEN HIT
  slapped(c, p, at, v, was) {
    const K = kindOf(c), sp = v.length(), S = c.brawl, mul = c.koMul = 0.6 + K.strong * 1.4; if (S && S.k === 'fight' && !c.down) return this.struck(S, p, at, v, sp, was);
    const stood = !c.down, r = was.call(c, p, at, v); if (!r) return r;
    if (!stood) { if (S && S.act === 'dead') S.poke = true; return r; }
    if (r === 'ko') { if (K.strong <= 0.36) this.fly(c, v, sp); } else if (K.strong >= 0.7 && sp < 2.75 * mul) { c.flinchDir = null; if (!S && !c.seated && this.free(c, true)) { this.start(c, 'stare'); this.mark(c.brawl, p); return r; } }
    this.cross(c, p); return r;
  }
  // (something thrown at them: the same)
  pelted(c, p, at, i, veg, it, was) { const K = kindOf(c); c.koMul = 0.6 + K.strong * 1.4; const S = c.brawl, r = was.call(c, p, at, i, veg, it); if (S && S.k === 'fight' && !c.down && r) { S.got += 0.5; if (S.st === 'stance' || S.st === 'wind') this.after(S, 'hit'); } return r; }
  // light as a feather: up and off they go
  fly(c, v, sp) { const l = sp || 1; c.rag.flung = true; c.rag.shove(v.x / l * 2.6, 2.7, v.z / l * 2.6); if (!(c.air > 0)) c.air = 0.01; ouch(c, 'wah'); }
  mark(S, p) { if (!S || !p) return; S.low = /Leg|pelvis/.test(p.name); S.where = /L$/.test(p.name) ? 1 : /R$/.test(p.name) ? -1 : 0; }
  // anybody who can get up and do something about it (still: they needn't leave where they are. Queenie's not coming out from behind the bar; but she'll look at you. Dip: the Christmas swimmers, folk/lido.js, who've enough to be getting on with)
  free(c, still = false) { return !c.gone && !c.out && !c.leaving && c.faded === 1 && !c.shot && !c.tied && !c.P.dip && (still || c.P.does !== 'serve' && kindOf(c).type !== 'scooter'); }
  cross(c, p) {
    const N = this.N, K = kindOf(c), S = c.brawl, nan = N.g.me === 'joan'; if (!this.on || !this.free(c, K.temper === 'laughs')) return; if (S) { if (S.k === 'flee' && (S.st === 'act' || S.st === 'calm')) this.bolt(S); return; }
    N.look(c, N.g.player.head, 3); if (K.temper === 'flees' || c.mem.beat && N.t - c.mem.beat < 40 && !nan) { this.start(c, 'flee'); if (K.temper !== 'flees' && c.brawl) c.brawl.open = 'more'; }
    else if (K.temper === 'fights') { if (nan) this.say(c, 'nan'); else if (this.fighting() < MOST) { this.start(c, 'fight'); this.mark(c.brawl, p); } } else if (K.temper === 'laughs') { if (!c.down) this.start(c, 'laugh'); }
    // (whoever they're with isn't having that)
    if (K.temper !== 'fights' && !nan) { const w = withOf(c, N.on).find(o => !o.brawl && !o.down && this.free(o) && kindOf(o).temper === 'fights' && o.pos.distanceTo(c.pos) < 7); if (w && this.fighting() < MOST) N.later(0.9, () => { if (!w.brawl && !w.down && this.on && this.free(w) && this.fighting() < MOST) { this.start(w, 'fight'); if (w.brawl) { w.brawl.open = 'with'; w.brawl.who = c.name; } } }); }
  }
  fighting() { let n = 0; for (const S of this.L) if (S.k === 'fight' && S.st !== 'leave' && S.st !== 'over' && S.st !== 'win') n++; return n; }
  start(c, k) {
    if (c.brawl || !this.on || !this.free(c, k === 'stare' || k === 'laugh')) return null; const K = kindOf(c), hx = { yaw: 0, pitch: 0, roll: 0 };
    const S = c.brawl = { c, k, K, how: K.how || 'boxer', st: '', t: 0, T: 0, e: 0, dt: 0, hx, dur: 1, got: 0, tired: 0, won: 0, n: 0, d: 9, rel: 0, where: 0, low: false, look: 0, met: false, gap: 0, slot: 1, vx: 0, vz: 0, spin: 0, nx: 0, mx: c.pos.x, mz: c.pos.z, mt: 0, stuck: 0, mv: '', af: '', end: '', act: '', open: '', who: '', o: null, zig: Math.random() < 0.5 ? 1 : -1, zt: 0, ran: 0, trip: 0, poke: false, guarded: false, prop: null, pd: V().set(0, -1, 0), pv: V(), to: V(), sw: 0,
      R: { at: V(), on: 'knuckles', along: V(), thumb: V(), pole: V(), w: 0 }, Q: { at: V(), on: 'palm', along: V(), thumb: V(), pole: V(), w: 0 }, late: null }; S.late = (dt) => this.arm(S, dt);
    this.L.push(S); c.faceYaw = null; c.waveT = c.holdT = 0; c.path = null; if (c.w) c.w.hold = 1; if (this.N.scene2 && this.N.scene2.who.includes(c)) this.N.scene2 = null; if (c.have) this.N.drop(c); if (k !== 'laugh' && c.seated && !c.down && c.unseat) c.unseat();
    // (one of a crowd's, only lent: crowd.js. Not to be taken back in the middle of it, and what was in their hand's been put down)
    const C = c.crowd; if (C && !C.brawls) { C.brawls = true; const calm = C.calm, carry = C.carry; C.calm = function (q) { return !q.brawl && calm.call(this, q); }; if (carry) C.carry = function (p, q = null) { if (!(q && q.brawl)) carry.call(this, p, q); }; }
    if (k === 'fight') this.to(S, 'roused'); else if (k === 'flee') this.to(S, 'jolt'); else this.to(S, k); if (c.down) S.st = 'down'; return S;
  }
  to(S, st, dur = 1) { S.st = st; S.t = 0; S.dur = dur; }
  // done: it's eased out of, and they're their own person again
  finish(S) { if (S.k === 'done') return; S.k = 'done'; S.t = 0; this.rest(S); const c = S.c; c.dodging = 0; c.busyHands = false; c.faceYaw = null; c.nextMove = 0.8; c.lookUntil = 0; if (c.w) c.w.hold = 0.6; }
  rest(S) { S.R.w = S.Q.w = 0; const r = S.c.rag; if (r && r.armLate === S.late) r.armLate = null; if (this.turn === S) this.turn = null; if (S.prop) { this.T.put(S.prop); S.prop = null; } if (S.o && this.lifted === S.o) this.down(S); }
  drop(S) { this.rest(S); const c = S.c, i = this.L.indexOf(S); if (i >= 0) this.L.splice(i, 1); if (c.brawl === S) c.brawl = null; c.crouchK = 0; }
  stop() { while (this.L.length) { const S = this.L[0]; if (!S.c.gone) S.c.faceYaw = null; this.drop(S); } }
  say(c, k, who = '') { const O = PEOPLE[c.P.id], L = O && O[k] || SAY[k]; if (!L || c.gone || c.state === 'grabbed') return; if (c.cross && (k === 'roused' || k === 'still' || k === 'run' || k === 'hit' || k === 'laugh')) return; c.speakT = min(c.speakT, 0.05); if (c.say(c.fill(c.pickFrom(L), who), 5)) { c.saidT = this.N.t; this.N.quiet = max(this.N.quiet, 2.6); c.met = c.met || this.N.t; } }      // (c.cross: they've something better to say already, rude.js)
  word(w, c, size = 0.2, life = 0.9, up = 0.3) { const W = WORDS.find(q => q[0] === w); this.N.g.words.show(w, c.headPos(_a).add(_b.set(0, up, 0)), W ? W[1] : COL.say, size, life, 'hit:' + c.id); }

  // ---------------------------------------------------------------- EVERY PICTURE
  update(dt) {
    const N = this.N, g = N.g, P = g.player, h = P.head; this.t += dt; this.on = N.o.mode() === 'roam' && !(g.dream && g.dream.on);
    if (this.any > 0 || this.L.length) this.T.update(dt); this.any = max(0, this.any - dt); if (this.xr) { const y = P.camera.position.y; this.tall = y > this.tall ? y : this.tall + (y - this.tall) * min(1, dt * 0.06); }
    if (!this.L.length) { if (this.shown) this.button(false); if (this.guardT > 0) this.guard(dt); return; } if (!this.on) { this.stop(); return; } this.any = 1.5; if (this.xr) this.palms(dt, h); const car = N.o.car && N.o.car();
    for (let i = this.L.length - 1; i >= 0; i--) { const S = this.L[i], c = S.c; if (c.gone || c.brawl !== S || c.kept || c.leaving || c.fadeTo === 0 || !N.on.includes(c)) { this.drop(S); continue; }
      S.dt = dt; S.t += dt; S.T += dt; const p = c.rag.root, dx = p.x - h.x, dz = p.z - h.z, f = P.fwd; S.d = hypot(dx, dz) || 0.01; S.a = atan2(dx, dz); S.f = atan2(f.x, f.z); S.rel = wrap(S.a - S.f); S.e = clamp(S.e + (S.k === 'done' ? -dt / 0.35 : dt / 0.28), 0, 1);
      if (S.k === 'done') { if (S.e <= 0 || c.down) this.drop(S); continue; } if (c.rage) c.rage = null; if (c.fistT > 0) c.fistT = 0; if (c.fidgetK) c.fidgetK = null; c.fidgetAt = c.t + 4; if (c.w) c.w.hold = 1; c.dodging = N.t + 0.5; c.closeT = 0;
      if (S.k === 'fight') { if (car || c.have) { this.finish(S); continue; } this.fight(S, dt, h); } else if (S.k === 'flee') this.flee(S, dt, h); else if (c.down) this.finish(S); else if (S.k === 'stare') this.still(S, h); else if (S.k === 'laugh') this.haha(S);
      if (S.vx || S.vz) { if (c.rag.mode === 'anim' && !c.seated) { p.x += S.vx * dt; p.z += S.vz * dt; } const k = Math.exp(-dt * 4.2); S.vx *= k; S.vz *= k; if (abs(S.vx) + abs(S.vz) < 0.02) S.vx = S.vz = 0; } }
    if (!this.xr) this.flat(dt); else if (this.shown) this.button(false);
  }
  // how each of your hands is going, from your head (so walking and turning don't count): only while there's somebody to push
  pushing(q) { return this.H.get(q) || ZERO; }
  palms(dt, h) { for (const q of this.N.g.player.hands) { let s = this.H.get(q); if (!s) this.H.set(q, s = { p: V(), v: V(), on: false }); _a.subVectors(q.pos, h); if (s.on && q.tracked && dt > 0) s.v.lerp(_b.subVectors(_a, s.p).multiplyScalar(1 / dt).clampLength(0, 6), min(1, dt * 22)); else s.v.set(0, 0, 0); s.on = q.tracked; s.p.copy(_a); } }
  face(S, x, z) { S.c.faceYaw = atan2(x - S.c.rag.root.x, z - S.c.rag.root.z); }
  eye(S, h) { S.c.lookAt = h; S.c.lookUntil = S.c.t + 0.3; }
  stand(c) { if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.afterWalk = null; } }
  // (already on their way: only where to changes, so they never break step)
  go(c, x, z, sp) { if (c.state === 'walk' && c.walkGoal && c.moveTarget) { c.moveTarget.set(x, z); c.walkGoal.x = x; c.walkGoal.z = z; c.walkSpeed = sp; c.stateT = 0; c.walkLimit = 9; if (c.walkT > 9) { c.walkT = 5; c.walkProbe = null; } } else { c.faceYaw = null; c.path = null; c.goTo(x, z, sp); } }
  // are they getting anywhere? how many times they've been found not to be
  moving(S) { const p = S.c.rag.root; if (this.t - S.mt > 0.8) { S.stuck = hypot(p.x - S.mx, p.z - S.mz) < 0.3 && this.t - S.mt < 2 ? S.stuck + 1 : 0; S.mt = this.t; S.mx = p.x; S.mz = p.z; } return S.stuck; }

  still(S, h) { const c = S.c; S.dur = 2.7; this.stand(c); this.face(S, h.x, h.z); if (S.t > 0.95) this.eye(S, h); else c.lookUntil = 0; if (!S.met && S.t > 1.8) { S.met = true; this.say(c, 'still'); } if (S.t < S.dur) return; if (!this.free(c)) this.finish(S); else if (S.K.temper === 'fights' && this.N.g.me !== 'joan' && this.fighting() < MOST) { S.k = 'fight'; S.met = false; this.to(S, 'roused'); } else if (S.K.temper === 'flees') { S.k = 'flee'; S.met = false; this.to(S, 'jolt'); } else if (S.K.temper === 'laughs') { S.k = 'laugh'; S.t = 0; S.met = false; } else this.finish(S); }
  haha(S) { const c = S.c, h = this.N.g.player.head; S.dur = 3.4; this.stand(c); this.face(S, h.x, h.z); if (c.seated) c.faceYaw = c.home.yaw; this.eye(S, h); if (!S.met && S.t > 0.25) { S.met = true; this.say(c, 'laugh'); } if (S.t > S.dur) this.finish(S); }

  // ---------------------------------------------------------------- THE FIGHT
  // where they'd like to be: in front of you, an arm and a bit off. Two of them: one on each side. Coming from behind you, it's round the side they come, never up against you
  spot(S, h, out) { const want = this.fighting() > 1 ? S.slot * 0.52 : clamp(S.rel, -0.4, 0.4), off = wrap(S.f + want - S.a), a = S.a + clamp(off, -0.75, 0.75), R = abs(off) > 0.8 ? 1.9 : REACH; return out.set(h.x + sin(a) * R, 0, h.z + cos(a) * R); }
  fight(S, dt, h) {
    const c = S.c, r = c.rag, p = r.root, P = this.N.g.player; if (c.down || r.mode !== 'anim') { if (S.st !== 'down') { if (this.turn === S) this.turn = null; if (c.state === 'grabbed') S.got += 2; S.R.w = S.Q.w = 0; S.st = 'down'; } S.t = 0; return; }
    if (S.st === 'down') { if (S.got >= LAND) this.over(S); else this.to(S, S.n || S.won ? 'come' : 'roused'); }
    if (S.st !== 'leave' && S.st !== 'lift' && S.st !== 'wrong') { this.eye(S, h); if (S.spin <= 0) this.face(S, h.x, h.z);
      // (you've gone off, or in for your tea)
      if (S.d > 8.5 && S.t > 1 && S.st !== 'over' && S.st !== 'win' || S.T > 90) { this.say(c, 'bye'); this.turn === S && (this.turn = null); return this.off(S, 'strut'); } }
    const K = S.K, two = this.fighting() > 1;
    switch (S.st) {
      case 'roused': this.stand(c); S.dur = 1.5; if (!S.met && S.t > 0.15) { S.met = true; { const o = this.L.find(q => q !== S && q.k === 'fight'); S.slot = o ? -o.slot : S.rel > 0 ? 1 : -1; } this.say(c, S.open || (Math.random() < 0.5 ? 'roused' : S.how), S.who); sfx('fight_bell', c.pos, 0.35); this.tell(); }
        if (S.t < S.dur) break; S.met = false; if (S.how === 'handbag' || S.how === 'paper') S.prop = this.T.take(S.how); if (K.strong >= 0.8 && !S.o && this.wrong(S)) break; this.to(S, 'come'); S.stuck = 0; S.mt = this.t; break;
      case 'come': { if ((S.nx -= dt) <= 0) { S.nx = 0.15; const q = this.spot(S, h, _c), l = hypot(q.x - p.x, q.z - p.z); if (l < 0.4 && S.d < REACH + 0.5 || this.moving(S) > 1 && S.d < 2.4) { this.stand(c); this.to(S, 'stance'); S.gap = rnd(0.5, 1); break; } if (S.stuck > 3 || S.t > 14) { this.say(c, 'storm'); this.off(S, 'huff'); break; } this.go(c, q.x, q.z, S.d > 4 ? 2.1 : 1.45); } } break;
      case 'stance': { this.stand(c); this.shuffle(S, h, dt, 1.1); if (S.d > REACH + 1.1) { this.to(S, 'come'); break; } if (this.xr && this.shoved(S)) break; S.gap -= dt;
        if (S.gap > 0 || this.turn || S.d > REACH + 0.45 || S.d < 0.95 || abs(S.rel) > 0.75 || P.menuLock || P.handsOff || P.seatAnim) break; this.turn = S; S.guarded = false; S.n++; S.mv = K.strong >= 0.72 && S.n % 3 === 2 ? 'shove' : S.how; this.to(S, 'wind', S.n === 1 && this.told < 3 ? WINDS + 0.45 : WINDS); c.speakT = min(c.speakT, 0.05); this.word(S.n % 4 === 3 ? 'HERE IT COMES!' : this.xr ? 'HANDS UP!' : 'BLOCK!', c, 0.2, S.dur * 1.5, 0.2); sfx(S.how === 'handbag' || S.how === 'boxer' ? 'grow' : 'magic_up', c.pos, 0.4); } break;
      case 'wind': this.shuffle(S, h, dt, 0.5); if (this.xr && this.shoved(S)) break; { const n = S.how === 'boxer' ? 3 : S.how === 'handbag' ? 3 : 0, k = Math.floor((S.t / S.dur) ** 2 * n); if (k > S.sw) { sfx('whoosh', c.pos, 0.25 + 0.15 * k); } S.sw = k; } if (S.t < S.dur) break; S.sw = 0; this.aim(S, h); this.to(S, 'swing', SWING); r.armLate = S.late; sfx('whoosh', c.pos, 0.7); break;
      case 'swing': if (S.t >= S.dur) this.lands(S, h); break;
      case 'after': if (S.spin > 0) { const w = min(S.spin, dt * 8.4); S.spin -= w; c.faceYaw = r.yaw = r.yaw - w; } if (S.af !== 'missed' || S.d < REACH) this.shuffle(S, h, dt, S.af === 'landed' ? 0.4 : 0.9); if (S.t < S.dur) break; S.af = '';
        if (S.won >= LAND) { this.to(S, 'win', 2.4); this.say(c, 'won'); sfx('fanfare', c.pos, 0.35); if (S.prop) { this.T.put(S.prop); S.prop = null; } } else if (S.got + S.tired * 0.75 >= LAND) this.over(S); else { this.to(S, 'stance'); S.gap = two ? rnd(0.3, 0.9) : rnd(0.8, 1.6); } break;
      case 'over': this.stand(c); this.shuffle(S, h, dt, 0.8); if (S.end === 'shake' && !S.met && this.xr) for (const q of P.hands) if (q.tracked && r.grip('lArmR', _a).distanceTo(q.pos) < 0.17) { this.shook(S); q.pulse && q.pulse(0.6, 120); break; } if (S.t > S.dur) this.off(S, S.end === 'storm' ? 'huff' : 'walk'); break;
      case 'win': this.stand(c); if (S.t > S.dur) this.off(S, 'strut'); break;
      case 'wrong': this.fetch(S, dt); break;
      case 'lift': this.hoist(S, dt, h); break;
      case 'leave': { c.lookUntil = 0; const g = S.to; if ((S.nx -= dt) <= 0) { S.nx = 0.3; if (hypot(g.x - p.x, g.z - p.z) < 0.4 || S.t > 5.5 || this.moving(S) > 2) return this.finish(S); this.go(c, g.x, g.z, S.end === 'strut' ? 0.95 : S.end === 'huff' ? 1.7 : 1.05); } } break;
    }
  }
  // on their toes: kept in front of you, a bit at a time, on their own feet. Step in and they'll stand there and be hit, or pushed; right up against them, and back they go
  shuffle(S, h, dt, sp) { const p = S.c.rag.root, q = this.spot(S, h, _c), dx = q.x - p.x, dz = q.z - p.z, l = hypot(dx, dz), near = S.d < 1, v = near ? 2.3 : l > 0.1 && (S.d > REACH - 0.04 || l > 0.55) ? min(sp, l * 2.4) : 0; if (!v) return; const x = near ? sin(S.a) : dx / l, z = near ? cos(S.a) : dz / l; p.x += x * v * dt; p.z += z * v * dt; }
  // where it's going to land: in front of you at chest height, short of your face; and with something in their hand, that much shorter again
  aim(S, h) { const far = S.mv === 'handbag' ? BAG : S.mv === 'paper' ? PAPER : 0, k = S.c.rag.height / 1.68; S.to.set(h.x + sin(S.a) * (CLEAR + 0.03), h.y - 0.3 * k, h.z + cos(S.a) * (CLEAR + 0.03)); const R = S.R, Q = S.Q, dx = -sin(S.a), dz = -cos(S.a);
    R.at.set(S.to.x - dx * far, S.to.y + (far ? 0.12 : 0), S.to.z - dz * far); R.along.set(dx, -0.12, dz); R.thumb.set(0, 1, 0); R.on = 'knuckles'; if (S.mv === 'paper') { R.along.set(dx * 0.35 + dz * 0.8, -0.3, dz * 0.35 - dx * 0.8); R.thumb.set(dx, 0.12, dz); } R.pole.set(dz * 0.7, -0.7, -dx * 0.7); R.near = Q.near = false;
    if (S.mv === 'shove') for (const [T, s] of [[R, -1], [Q, 1]]) { T.on = 'palm'; T.at.set(S.to.x - dx * 0.04 - dz * -0.13 * s, S.to.y, S.to.z - dz * 0.04 + dx * -0.13 * s); T.along.set(dx * 0.35, 1, dz * 0.35); T.thumb.set(-dz * -s, 0, dx * -s); T.pole.set(dz * -s, -0.6, -dx * -s); } }
  // the very last thing done to their arms before they're drawn: the swing itself
  arm(S, dt) { const c = S.c, r = c.rag, R = S.R, Q = S.Q; if (r.mode !== 'anim' || c.down || S.k !== 'fight') { R.w = Q.w = 0; r.armLate = null; return; }
    if (S.st === 'swing') { const u = min(1, S.t / S.dur); R.w = u * u * (3 - 2 * u); } else R.w = max(0, R.w - dt / (S.af === 'blocked' ? 0.12 : 0.3)); Q.w = S.mv === 'shove' ? R.w : 0; if (R.w <= 0) { if (S.st === 'swing') return; r.armLate = null; R.near = Q.near = false; return; } handTo(c, 'R', R); if (Q.w > 0) handTo(c, 'L', Q); }
  // DID IT LAND? Hands up in front of you, ducked, stepped back, or bonk
  lands(S, h) {
    const N = this.N, P = N.g.player, c = S.c, dx = sin(S.a), dz = cos(S.a), k = this.size; let hand = null, how = 'landed';
    if (S.d > REACH + 0.42) how = 'missed'; else if (this.xr) { if (this.tall - P.camera.position.y > 0.22) how = 'ducked'; else for (const q of P.hands) { if (!q.tracked) continue; const x = q.pos.x - h.x, y = q.pos.y - h.y, z = q.pos.z - h.z; if (y > -0.46 * k && y < 0.4 && x * dx + z * dz > 0.1 * k && abs(x * dz - z * dx) < 0.5) { how = 'blocked'; if (!hand || y > hand.pos.y - h.y) hand = q; } } } else if (this.guardT > 0 || S.guarded) how = 'blocked';
    this.turn = null; if (this.told < 3 && how !== 'landed') this.told++;
    if (S.mv === 'shove' && (how === 'landed' || how === 'blocked')) {      // (they push, and it's them that goes backwards)
      S.vx += dx * 5.4; S.vz += dz * 5.4; S.tired++; this.after(S, 'pushed', 1.7); this.word('OOF!', c, 0.22); sfx('tackle', S.to, 0.6); sfx('skid', c.pos, 0.35); N.later(0.8, () => !c.gone && !c.down && this.say(c, 'shoved')); for (const q of P.hands || []) q.tracked && q.pulse && q.pulse(0.5, 90); if (!this.xr) this.guardT = max(this.guardT, 0.25); return; }
    if (how === 'landed') { S.won++; const w = pick(['BONK!', 'BOINK!', 'DOINK!']); N.g.words.show(w, _a.copy(S.to).add(_b.set(dx * 0.3, 0, dz * 0.3)), COL.bad, 0.2, 0.9); sfx('bonk', S.to, 0.8); this.T.burst(S.to, dx, dz, 6); this.knock(dx, dz); this.after(S, 'landed'); if (S.won < LAND) N.later(0.75, () => !c.gone && this.say(c, 'landed')); if (!this.xr) P.shake && P.shake(0.35); else for (const q of P.hands) q.tracked && q.pulse && q.pulse(0.8, 130); return; }
    S.tired++; if (how === 'blocked') { this.word('BLOCKED!', c, 0.22); sfx('blocked', S.to, 0.75); sfx('hit_soft', S.to, 0.6); if (hand && hand.pulse) hand.pulse(1, 90); this.after(S, 'blocked'); ouch(c, 'ow', 0.7); S.vx += dx * 0.9; S.vz += dz * 0.9; N.later(0.85, () => !c.gone && !c.down && this.say(c, 'blocked')); }
    else { this.word(how === 'ducked' ? 'DUCKED!' : 'MISSED!', c, 0.22); sfx('boing', c.pos, 0.5); this.after(S, 'missed'); S.spin = Math.PI * 2; if (S.d < 2) { S.vx += dx * 2.4; S.vz += dz * 2.4; }      // (back out of reach first: that's a wide old turn)
      N.later(1, () => !c.gone && !c.down && this.say(c, 'missed')); }
  }
  after(S, af, dur = LONG[af]) { S.af = af; this.to(S, 'after', dur); if (this.turn === S) this.turn = null; }
  get size() { return this.N.g.player.scale || 1; }
  // whatever's in your hand goes flying (not a thing you've been given to help with, and not out of both hands at once)
  knock(dx, dz) { const N = this.N, P = N.g.player, away = (it) => { it.vel.set(dz * rnd(-1.4, 1.4) - dx * 0.4, rnd(2, 2.7), -dx * rnd(-1.4, 1.4) - dz * 0.4); it.thrownByPlayer = false; it.resting = false; it.spin && it.spin.set(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)); sfx('popout', it.pos, 0.6); };
    if (!this.xr) { const it = P.flatHolder && P.flatHolder.held; if (it && it.vel && !it.stick) { P.flatDrop(); away(it); } return; } let b = null; for (const h of P.hands) { const it = h.held; if (it && it.vel && it.def && !it.def.gun && !it.stick && !h.extra && (!b || h.pos.y > b.pos.y)) b = h; } if (b) { const it = b.held; P.release(b, true); if (!b.held) away(it); } }
  // a hand (or two) on them and pushing: back they go
  shoved(S) { const P = this.N.g.player, c = S.c, dx = sin(S.a), dz = cos(S.a); if (this.t - (S.pushT || -9) < 1.1 || S.d > 1.25) return false; for (const q of P.hands) { if (!q.tracked || q.held || q.heldPart) continue; const v = this.pushing(q).v, k = v.x * dx + v.z * dz; if (k < 0.45 || k > 2.6 || nearest(c, q.pos).g > 0.12) continue;
      S.pushT = this.t; S.tired += 0.8; S.vx += dx * 4.6; S.vz += dz * 4.6; this.after(S, 'pushed'); this.word('SHOVE!', c, 0.2); sfx('tackle', c.pos, 0.5); sfx('skid', c.pos, 0.3); q.pulse && q.pulse(0.6, 100); this.N.later(0.3, () => !c.gone && !c.down && this.say(c, 'pushed')); return true; } return false; }
  // you've got one in
  struck(S, p, at, v, sp, was) {
    const c = S.c, mul = c.koMul, shake = S.st === 'over' && S.end === 'shake'; if (c.slapCool > 0) return null; if (shake && !S.met) { if (!this.xr || sp < 2.4) { this.shook(S); c.slapCool = 0.5; return null; } }
    if (S.st === 'over' || S.st === 'leave') { const r = was.call(c, p, at, _d.copy(v).setLength(min(sp, 3 * mul))); if (r && S.end !== 'strut') this.bolt(S, 'more'); else if (r) { S.got = S.won = S.tired = 0; this.to(S, 'come'); S.n = 1; } return r; }
    const r = was.call(c, p, at, _d.copy(v).setLength(min(sp, 3 * mul))); if (!r) return r;      // (never flat on their back in the middle of it: they'd miss the best bit)
    if (S.K.strong >= 0.7 && sp < 2) { c.flinchDir = null; if (S.st === 'stance') this.say(c, 'still'); return r; }      // (that? that was nothing)
    S.got++; S.vx += v.x / sp * 1.7; S.vz += v.z / sp * 1.7; if (S.st === 'lift') this.down(S); this.after(S, 'hit'); this.T.burst(c.headPos(_a), sin(S.a), cos(S.a), 3); if (S.got < LAND) this.N.later(0.4, () => !c.gone && !c.down && this.say(c, 'hit')); return r;
  }
  shook(S) { S.met = true; S.t = max(S.t, S.dur - 1.9); this.say(S.c, 'met'); sfx('clap', S.c.pos, 0.4); this.N.g.words.show('FRIENDS!', S.c.rag.grip('lArmR', _a).add(_b.set(0, 0.16, 0)), COL.good, 0.14, 1.2); S.c.mem.sore = 0; }
  // THEY'VE HAD ENOUGH
  over(S) { const c = S.c; S.end = pick(['shake', 'hanky', 'puffed', 'storm'].filter(k => k !== this.last.end)); if (this.force) S.end = this.force; this.last.end = S.end; c.mem.beat = this.N.t; S.met = false; if (S.prop) this.T.put(S.prop); S.prop = S.end === 'hanky' ? this.T.take('hanky') : null; this.to(S, 'over', OVER[S.end]); this.say(c, S.end); sfx('fight_bell', c.pos, 0.3); }
  off(S, how) { const c = S.c, h = this.N.g.player.head, p = c.rag.root, s = c.home, hd = hypot(s.x - p.x, s.z - p.z), bk = c.w && c.w.out || s.x > 9e5 || hd < 1.5 || (s.x - h.x) * (p.x - h.x) + (s.z - h.z) * (p.z - h.z) < 0; if (S.prop) { this.T.put(S.prop); S.prop = null; } this.turn === S && (this.turn = null); S.end = how; const n = bk ? 5.5 : min(hd, 7); S.to.set(bk ? p.x + sin(S.a) * n : p.x + (s.x - p.x) / hd * n, 0, bk ? p.z + cos(S.a) * n : p.z + (s.z - p.z) / hd * n); S.nx = 0; S.stuck = 0; S.mt = this.t; this.to(S, 'leave'); c.faceYaw = null; }

  // ---------------------------------------------------------------- THE WRONG PERSON: somebody strong, and somebody stood next to them
  wrong(S) { const c = S.c; let b = null, bd = 3.4; for (const o of this.N.on) { if (o === c || o.brawl || o.down || o.seated || o.have || !this.free(o) || o.state !== 'idle' && o.state !== 'walk') continue; const d = o.pos.distanceTo(c.pos); if (d < bd) { bd = d; b = o; } } if (!b || this.N.t - (this.wrongT ?? -99) < 50) return false; this.wrongT = this.N.t; S.o = b; this.to(S, 'wrong'); return true; }
  fetch(S, dt) { const c = S.c, o = S.o, q = o.pos, p = c.rag.root, d = hypot(q.x - p.x, q.z - p.z); if (o.gone || o.down || o.faded < 1 || S.t > 4) { S.o = null; this.to(S, 'come'); return; } if (o.w) o.w.hold = 1; if (o.state === 'walk') this.stand(o); this.face(S, q.x, q.z); if (d > 0.72) { if ((S.nx -= dt) <= 0) { S.nx = 0.15; this.go(c, q.x, q.z, 1.9); } return; } this.stand(c); this.lifted = o; o.grabbed(); this.to(S, 'lift', 4); this.say(c, 'wrong', o.name); sfx('grunt', c.pos, 0.5); }
  hoist(S, dt, h) { const c = S.c, o = S.o, r = c.rag, p = r.root, t = S.t; if (o.gone || o.state !== 'grabbed') { this.lifted = null; S.o = null; return this.to(S, 'come'); }
    if (t < 1.5) this.face(S, h.x, h.z); S.look = t > 1.5 && t < 2.3 ? 1 : 0; if (t > 1.5) this.eye(S, t < 2.3 ? h : o.pos); if (t > 1.2 && !S.met) { S.met = true; this.say(o, 'up'); } if (t > 2.3 && S.open !== 'sorry') { S.open = 'sorry'; this.say(c, 'sorry', o.name); }
    const k = ease(clamp(t / 0.7, 0, 1)) * (1 - ease(clamp((t - 2.9) / 0.8, 0, 1))), fy = r.rootFloor(), H = r.height, x = cos(r.yaw), z = -sin(r.yaw), out = 0.55 - 0.5 * k, y = fy + 0.75 + (H * 1.12 + 0.12 - 0.75) * k; const f1 = sin(r.yaw), f2 = cos(r.yaw);
    for (const [n, s] of HOLD) { const b = o.rag.parts[n].body, tx = p.x + f1 * out + x * s, tz = p.z + f2 * out + z * s; b.velocity.set((tx - b.position.x) * 11, (y - b.position.y) * 11, (tz - b.position.z) * 11); b.angularVelocity.scale(0.8, b.angularVelocity); } if (t > 3.6) { this.down(S); this.to(S, 'come'); S.stuck = 0; } }
  down(S) { const o = S.o; S.o = null; if (!o || o.gone || o.state !== 'grabbed') { this.lifted = null; return; } for (const q of o.rag.list) q.body.velocity.setZero(); const m = { ...o.mem }; o.released(); Object.assign(o.mem, { sore: m.sore, soreT: m.soreT, warned: m.warned }); this.lifted = null; }

  // ---------------------------------------------------------------- RUN FOR IT
  bolt(S, open = '') { S.k = 'flee'; S.open = open; S.act = ''; S.ran++; this.rest(S); S.o = null; S.stuck = 0; this.to(S, 'jolt'); }
  flee(S, dt, h) {
    const c = S.c, r = c.rag, p = r.root; if (S.st === 'act' && S.act === 'dead' && S.met) return this.dead(S, dt, h);
    if (c.down || r.mode !== 'anim') { S.st = 'down'; S.t = 0; return; } if (S.st === 'down') { if (S.trip === 1) { S.trip = 2; this.say(c, 'trip'); this.to(S, 'run'); } else this.to(S, 'jolt'); S.stuck = 0; S.mt = this.t; } if (S.T > 45) return this.finish(S);
    switch (S.st) {
      case 'jolt': this.stand(c); this.face(S, h.x, h.z); this.eye(S, h); if (!S.met) { S.met = true; c.jumpT = 0.4; ouch(c, 'wah'); } if (S.t < 0.5) break; S.met = false; this.say(c, S.open || 'run'); S.open = ''; this.to(S, 'run'); S.x = p.x; S.z = p.z; S.zt = 0; S.stuck = 0; S.mt = this.t; S.nx = 0; S.trips = S.trip ? 9 : Math.random() < 0.6 ? rnd(2.5, 5) : 99; if (this.force) S.trips = 3; break;
      case 'run': { if ((S.zt -= dt) < 0) { S.zt = rnd(0.55, 0.85); S.zig = -S.zig; } if (sin(S.T * 3) > 0.35) this.eye(S, h); else c.lookUntil = 0; const gone = hypot(p.x - S.x, p.z - S.z); if ((S.nx -= dt) <= 0) { S.nx = 0.12; const a = S.a + S.zig * (S.d < 2 ? 0.35 : 0.8); this.go(c, p.x + sin(a) * 2.4, p.z + cos(a) * 2.4, 2.25); }
        if (gone > S.trips) { S.trips = 99; S.trip = 1; const v = r.moveVel, l = v.length() || 1; _d.copy(v).divideScalar(l); c.knockOut('hit'); c.pendingLine = null; c.stateT = 0.9; r.shove(_d.x * 2.1, 0.9, _d.z * 2.1); r.hit(r.parts.head, c.headPos(_a), _b.set(_d.x * 7, -2, _d.z * 7)); c.air = 0.01; this.word('WHOOPS!', c, 0.24); sfx('body_fall', c.pos, 0.7); break; }
        if (S.d > 9.5 || gone > 8 || S.t > 6 || this.moving(S) > 1) this.choose(S, h); } break;
      case 'act': this[S.act](S, dt, h); break;
      case 'calm': this.stand(c); this.eye(S, h); this.face(S, h.x, h.z); if (S.t > 2.4) this.finish(S); break;
    }
  }
  // what's to hand? Whoever they're with, or anybody at all; a car; and if there's nothing, they're dead
  choose(S, h) {
    const c = S.c, N = this.N, p = c.rag.root, L = ['dead']; let b = null, bd = 9; const W = withOf(c, N.on); for (const o of N.on) { if (o === c || o.brawl || o.down || o.faded < 1 || o.gone) continue; const q = o.pos, d = hypot(q.x - p.x, q.z - p.z) - (W.includes(o) ? 6 : 0); if (d < bd && hypot(q.x - h.x, q.z - h.z) > 1.6) { bd = d; b = o; } } S.o = b; if (b) L.push('hide', 'beg', 'hide', 'beg');
    let k = null, kd = 14; const see = (q, C) => { const d = hypot(q.x - p.x, q.z - p.z); if (d < kd && hypot(q.x - h.x, q.z - h.z) > 3) { kd = d; k = q; S.long = C; } }; if (!c.crowd) { const K = N.g.room.park, Q = K && K.cars; if (Q) for (const q of Q) see(q, null); const Y = N.o.cars && N.o.cars(); if (Y) for (const q of Y) see(q, q.C); } if (k) L.push('bush', 'car'); S.x = k ? k.x : 0; S.z = k ? k.z : 0;
    let a = pick(L.filter(q => q !== this.last.act)) || 'dead'; if (this.force && L.includes(this.force)) a = this.force; this.last.act = a; S.act = a; S.met = false; S.poke = false; S.nx = 0; S.stuck = 0; S.mt = this.t; this.to(S, 'act');
  }
  calm(S) { this.say(S.c, S.act === 'dead' ? 'alive' : 'calm'); S.o = null; this.to(S, 'calm'); }
  // (there yet? on their way, arms going, till they are)
  there(S, dt, x, z, near = 0.35) { const c = S.c, p = c.rag.root, d = hypot(x - p.x, z - p.z); if (d < near || S.stuck > 1 && d < 1.4) { this.stand(c); return true; } if (d > (S.met ? near + 0.7 : near) || !S.met) { if (this.moving(S) > 3) { S.act = 'dead'; S.t = 0; S.met = false; return false; } if ((S.nx -= dt) <= 0) { S.nx = 0.12; this.go(c, x, z, 2.2); } return false; } return true; }
  hide(S, dt, h) { const c = S.c, o = S.o; if (o.gone || o.down || o.faded < 1) return this.calm(S); const q = o.pos, dx = q.x - h.x, dz = q.z - h.z, l = hypot(dx, dz) || 1; if (o.w) o.w.hold = max(o.w.hold, 0.5); const k = S.zig * 0.17; if (!this.there(S, dt, q.x + dx / l * 0.52 + dz / l * k, q.z + dz / l * 0.52 - dx / l * k, 0.2)) return;      // (a bit to one side: you can see half of them)
    this.face(S, h.x, h.z); this.eye(S, h); this.crouched(S, 'hide', o, h, 8); }
  bush(S, dt, h) { const dx = S.x - h.x, dz = S.z - h.z, l = hypot(dx, dz) || 1; if (!this.there(S, dt, S.x + dx / l * 1.75, S.z + dz / l * 1.75, 0.4)) return; this.face(S, h.x, h.z); this.eye(S, h); this.crouched(S, 'bush', null, h, 8); }
  crouched(S, k, o, h, n) { if (!S.met) { S.met = true; S.t = 0; this.say(S.c, k, o ? o.name : ''); if (o) this.N.look(o, S.c.pos, 3); } if (S.t > n) this.calm(S); else if (S.d < 1.9 && S.t > 1 && S.ran < 2) this.bolt(S); }
  beg(S, dt, h) { const c = S.c, o = S.o; if (o.gone || o.down || o.faded < 1) return this.calm(S); const q = o.pos, p = c.rag.root, ux = q.z - h.z, uz = h.x - q.x, l = (hypot(ux, uz) || 1) * ((p.x - q.x) * ux + (p.z - q.z) * uz < 0 ? -1 : 1), dx = ux + (q.x - h.x) * 0.3, dz = uz + (q.z - h.z) * 0.3;      // (at their side, so you can see it all)
    if (o.w) o.w.hold = max(o.w.hold, 0.5); if (!this.there(S, dt, q.x + dx / l * 0.78, q.z + dz / l * 0.78, 0.25)) return; this.face(S, q.x, q.z); c.lookAt = o.pos; c.lookUntil = c.t + 0.3; if (!S.met) { S.met = true; S.t = 0; this.say(c, 'beg', o.name); this.N.look(o, c.pos, 6); this.N.later(2.4, () => { if (!o.gone && !o.down && !o.brawl && o.speakT <= 0) o.speak('oi', 4, c.name); }); } if (S.t > 6) this.calm(S); else if (S.d < 1.7 && S.t > 1 && S.ran < 2) this.bolt(S); }
  // into the nearest car and away (it's not their car, and it doesn't go anywhere; but they do)
  car(S, dt, h) { const c = S.c, p = c.rag.root, dx = p.x - S.x, dz = p.z - S.z, l = hypot(dx, dz) || 1; if (!this.there(S, dt, S.x + dx / l * 1.25, S.z + dz / l * 1.25, 0.5)) return; this.face(S, S.x, S.z); if (!S.met) { S.met = true; S.t = 0; this.say(c, 'car'); sfx('land', c.pos, 0.5); c.jumpT = 0.5; } if (S.t < 0.9) return; const y = (c.rag.rootFloor() || 0) + 1.7; this.N.g.words.show('BEEP BEEP!', _a.set(S.x, y, S.z), COL.say, 0.26, 1.6); sfx('ph_honk', _a, 0.6); c.leaving = true; c.fadeTo = 0; this.drop(S); }
  // the back of a hand to the forehead, and over. One eye open, when they think you're not looking
  dead(S, dt, h) {
    const c = S.c, r = c.rag; if (!S.met) { this.stand(c); this.face(S, h.x, h.z); if (S.t < 0.05) this.say(c, 'dead'); if (S.t < 1.3) return; S.met = true; S.t = 0; c.knockOut('hit'); c.pendingLine = null; const a = r.yaw + Math.PI; r.shove(sin(a) * 1.1, 0.5, cos(a) * 1.1); S.back = 0; return; }
    if (c.state === 'recover' || c.state === 'idle') { this.lids(c, 0, false); if (c.state === 'idle') { if (S.poke && S.ran < 2) { this.say(c, 'alive'); this.bolt(S, 'alive'); } else this.calm(S); } return; } if (c.state !== 'ko') { this.lids(c, 0, false); S.act = ''; S.st = 'down'; return; }
    const n = S.poke ? 0.4 : 8.5; if (S.t < n) c.stateT = min(c.stateT, 1); else if (c.stateT < 2) c.stateT = 2; if (S.poke && S.t < 8) { S.t = 8.6; ouch(c, 'ow'); } const look = S.t > 2 && S.t % 2.6 > 1.2 && !(S.d < 1.6 && abs(S.rel) < 0.25); this.lids(c, 1, look); if (look && !S.back && S.d < 6) { S.back = 1; this.say(c, 'peep'); } }
  // (shut: how far. one: but not that one)
  lids(c, shut, one) { const r = c.rag, l = r.rig && r.rig.lids, P = r.paint; if (!l) return; l.set(shut); const A = P && P.uEyeA1; if (!A) return; const w = A.value; if (one) { if (w.z > 0.001) { r.eyeWas = w.z; w.z = 1e-4; } } else if (w.z < 0.001 && r.eyeWas) w.z = r.eyeWas; }      // (that eye's lid no wider than nothing)

  // ---------------------------------------------------------------- HOW THEY'RE STOOD (called with the rest of how they're standing: npc.js personalityPose, walkPose)
  pose(S, t) { const c = S.c, r = c.rag, e = ease(S.e), u = clamp(S.t / S.dur, 0, 1); if (c.down || r.mode === 'ragdoll' || e <= 0) return;
    if (S.k === 'fight') switch (S.st) { case 'roused': return sleeves(S, r, u, t, e); case 'come': case 'stance': STAND[S.how](S, r, t, e); return tuck(S, r, e, true); case 'wind': case 'swing': WIND[S.mv](S, r, S.st === 'wind' ? u : 1, t, e); return tuck(S, r, e, false); case 'after': return AFTER[S.af || 'hit'](S, r, u, t, e); case 'over': return ENDS[S.end](S, r, u, t, e); case 'win': return ENDS.dust(S, r, u, t, e); case 'lift': return lift(S, r, u, t, e); case 'leave': return S.end === 'strut' ? strut(S, r, t, e) : undefined; }
    else if (S.k === 'stare') stare(S, r, u, t, e); else if (S.k === 'laugh') laugh(S, r, u, t, e); else if (S.k === 'flee') { if (S.st === 'act') { if (S.act === 'dead') FLEE.swoon(S, r, clamp(S.t / 1.3, 0, 1), t, e); else if (S.met && FLEE[S.act === 'bush' ? 'hide' : S.act]) FLEE[S.act === 'bush' ? 'hide' : S.act](S, r, u, t, e); else FLEE.run(S, r, u, t, e); } else if (S.st === 'calm') ENDS.puffed(S, r, clamp(S.t / 2.4, 0, 1), t, e); else if (S.st === 'run') FLEE.run(S, r, u, t, e); }
    else if (S.k === 'done') c.crouchK = (c.crouchK || 0) * e; }
  walking(S) { const c = S.c, r = c.rag, t = c.t, e = ease(S.e); if (c.down) return; if (S.k === 'fight') { if (S.st === 'come' || S.st === 'wrong') march(S, r, t, e); else if (S.st === 'leave') { c.crouchK = 0; if (S.end === 'strut') strut(S, r, t, e); else if (S.end === 'huff') huff(S, r, t, e); } } else if (S.k === 'flee') { c.crouchK = 0; FLEE.run(S, r, 0, t, e); } }
  // what's in their hand, once the hand's where it's going to be (npc.js placeProp)
  carry(S) {
    const c = S.c, r = c.rag, m = S.prop, d = S.pd, dt = S.dt || 0.016, y = r.yaw, on = !c.down && c.faded === 1; m.visible = on; if (!on) return; r.grip('lArmR', _a); const want = _b, st = S.st, ang = (S.t / S.dur) ** 2 * Math.PI * 6;
    if (m.name === 'paper') { const ax = r.handAxes && r.handAxes.lArmR, hp = r.handPose && r.handPose.lArmR; if (ax) { r.partQuat('lArmR', _q); if (hp) _q.multiply(hp.q); want.copy(ax.width).applyQuaternion(_q); d.lerp(want, 1).normalize(); } _c.set(sin(y), 0, cos(y)); basis(m, _a, d, _c); return; }
    // (a bag's got some weight to it: it hangs, it's flung round, and it gets there after the hand does)
    if (st === 'wind') want.set(cos(ang), 0.12, sin(ang)); else if (st === 'swing' || st === 'after' && S.t < 0.16) want.subVectors(S.to, _a).normalize(); else { S.pv.lerp(_d.subVectors(_a, m.position).multiplyScalar(dt > 0 ? 1 / dt : 0).clampLength(0, 3), 0.2); if (m.name === 'hanky') want.set(0, 0.8, 0).addScaledVector(S.pv, -0.6).normalize(); else want.set(0, -1, 0).addScaledVector(S.pv, -0.32).normalize(); }
    if (d.dot(want) < -0.95) d.x += 0.2; d.lerp(want, 1 - Math.exp(-dt * (st === 'swing' ? 40 : m.name === 'hanky' ? 14 : 20))).normalize(); _c.set(sin(y), 0, cos(y)); basis(m, _a, _d.copy(d).negate(), _c);
  }

  // ---------------------------------------------------------------- A PHONE OR A COMPUTER: one big button (B on the keys), and your hands come up
  tell() { if (this.tips > 1) return; this.tips = (this.tips || 0) + 1; const H = this.N.g.hud; if (H && H.tip) H.tip('brawl', { title: 'THEY\'RE FIGHTING BACK!', line: 'Hands up in front of you to block', small: 'Or duck, step back, or get one in first', flat: KEYS ? 'They\'re fighting back! Press B to block when they swing, or click them' : 'They\'re fighting back! Press BLOCK when they swing, or tap them' }, 6); }
  flat(dt) { let on = false, hot = false; for (const S of this.L) if (S.k === 'fight') { if (S.st === 'stance' || S.st === 'wind' || S.st === 'swing' || S.st === 'come' || S.st === 'after') on = true; if (S.st === 'wind' || S.st === 'swing') hot = true; } this.button(on, hot); if (this.guardT > 0) this.guard(dt); }
  button(on, hot = false) {
    if (on && !this.btn) { const b = this.btn = document.createElement('button'); b.id = 'btn-block'; b.className = 'tbtn'; b.textContent = 'BLOCK'; const s = document.createElement('style'); s.textContent = CSS; b.appendChild(s); (document.getElementById('touch') || document.body).appendChild(b); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.block(); }); this.key = (e) => { if (e.code === 'KeyB' && !e.repeat && this.shown) this.block(); }; window.addEventListener('keydown', this.key); }
    if (this.shown !== on) { this.shown = on; if (this.btn) this.btn.classList.toggle('on', on); } if (this.hot !== hot) { this.hot = hot; if (this.btn) this.btn.classList.toggle('hot', hot); } }
  block() { const b = this.btn; if (b) { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 150); } this.guardT = 0.8; for (const S of this.L) if (S.st === 'wind' || S.st === 'swing') S.guarded = true; if (this.L.some(S => S.st === 'wind' || S.st === 'swing')) this.guardT = 1.5; sfx('whoosh', null, 0.25); }
  // (up they come, both of them, in front of you, till it's landed)
  guard(dt) { this.guardT -= dt; if (!this.L.some(S => S.st === 'wind' || S.st === 'swing')) this.guardT = min(this.guardT, 0.45); this.up(this.guardT > 0 && !this.xr); }
  up(on) { const P = this.N.g.player; if (!P || !P.flatMode && on) return; if (!on || P.flatHolder && P.flatHolder.held) { if (this.two && P.twoHands === this.two) { P.twoHands = null; P.extraPose = this.wasPose || null; } return; } const T = this.two || (this.two = { left: V(), right: V() }); if (P.twoHands && P.twoHands !== T) return; if (P.twoHands !== T) { P.twoHands = T; this.wasPose = P.extraPose; } const cam = P.camera, x = cam.aspect < 1 ? 0.095 : 0.15; cam.updateMatrixWorld(true); cam.localToWorld(T.left.set(-x, -0.075, -0.42)); cam.localToWorld(T.right.set(x, -0.075, -0.42)); }
}
const ZERO = { v: V() }, HOLD = [['chest', 0.24], ['pelvis', -0.14]], _x = V(), _y = V(), _z = V();
// stood along y, its front as near as it'll go to facing f
function basis(m, at, y, f) { _y.copy(y); _z.copy(f).addScaledVector(_y, -_y.dot(f)); if (_z.lengthSq() < 1e-4) _z.set(1, 0, 0).addScaledVector(_y, -_y.x); _z.normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); m.quaternion.setFromRotationMatrix(_m); m.position.copy(at); }
const CSS = `#btn-block { display: none; right: max(20px, env(safe-area-inset-right)); bottom: max(262px, calc(env(safe-area-inset-bottom) + 258px)); width: 124px; height: 124px; font-size: 19px; --bc: rgba(240,170,0,0.9); --glow: #ffd400; --key: 'B'; z-index: 3; } #btn-block.on { display: flex; } #btn-block::before { content: '✋'; font-size: 42px; }
#btn-block.hot { animation: brawlhot 0.32s ease-in-out infinite alternate; --bc: rgba(255,70,30,0.95); } @keyframes brawlhot { from { transform: scale(1); } to { transform: scale(1.16); box-shadow: 0 0 0 10px rgba(255,220,60,0.4), 0 0 40px #ffd400; } }
body.keys #btn-block { right: auto; left: calc(50% - 62px); bottom: 36px; } @media (orientation: landscape) and (max-height: 480px) { body:not(.keys) #btn-block { right: auto; left: calc(50% - 56px); bottom: 14px; width: 112px; height: 112px; } } body.ui-drive #btn-block { display: none !important; }`;
