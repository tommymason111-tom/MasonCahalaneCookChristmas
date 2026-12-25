// THE CHRISTMAS MORNING DIP: a gang of cold-water swimmers at the pool by the clubhouse, loving every minute because they're mad. Bev on the edge telling everybody else to go in; Trev doing one
// bomb after another; Cedric up and down as if it's August; Lynn and Nige's splash fight, which has been going since 1997; Walt, who can't get out because it's colder out; and Reg, with the towels
// and a flask, shaking his head (npc_people.js).
//
//   dip(c)            npc.js, as each neighbour's made: the ones with something to do at the pool are given it. They're full neighbours still: grab them, fling them in, hand them a tea
//   lidoSpot(P, pool) where one of them starts, for npc.js
//   N.lido.update(dt, h)      every picture there's a neighbour about: the water's (lido_water.js), and who's splashing whom
//
// WHAT EACH OF THEM'S AT is a list of small steps, one after another: go somewhere (by the steps, or off the side, whichever way it is), wait there at something, or do a move from start to end
// (moves_lido.js). Knocked over, grabbed or flung in, they pick it up again from wherever they come round. The poses go on right at the end of working somebody out, eased from the last one.
import { Vector2, Vector3, Quaternion, MathUtils } from 'three';
import { FLOOR } from '../../ragdoll.js';
import { sfx } from '../../audio.js';
import { TOWELS } from './lido_people.js';
import { MOVES, SCOOP, TOE, shiver } from './moves_lido.js';
import { LidoWater } from './lido_water.js';
import { Towels } from './lido_things.js';

const HX = 7.2, HZ = 12.32, DEEP = -1.3, EDGE = 0.045, clamp = MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const NAMES = ['pelvis', 'chest', 'head', 'uArmL', 'lArmL', 'uArmR', 'lArmR', 'uLegL', 'lLegL', 'uLegR', 'lLegR'], _o = { x: 0, z: 0 }, _p = { x: 0, z: 0 }, _h = new Vector3();
// where each of them belongs, across the pool and along it, and which way they face (across, along). The way in and the four steps are at the near corner (-, -)
const PLACE = { egg: [-7.62, -3.2, 1, 0.15], bomb: [1.4, -16.6, 0, 1], laps: [3.6, -9.6, 0, 1], lynn: [-4.7, 0.5, 0.6, 0.8], nige: [-2.7, 2.5, -0.6, -0.8], stuck: [-5.1, -9.5, -0.3, -1] }, STEPS = -5.6;
const at = (P) => PLACE[P.dip === 'fight' ? P.id : P.dip];
const way = (pool, a, b) => { pool.world(0, 0, _o); pool.world(a, b, _p); return Math.atan2(_p.x - _o.x, _p.z - _o.z); };
export function lidoSpot(P, pool) { const q = at(P); pool.world(q[0], q[1], _p); const x = _p.x, z = _p.z; return { x, z, yaw: way(pool, q[2], q[3]), h: 0, first: P.dip === 'bomb' ? 17 : 9 }; }      // (first: how much nearer they count as being. A headset has six neighbours at once: the bomb's not to be the one left out)

export function dip(c) { const P = c.P, pool = c.N.g.room.park && c.N.g.room.park.pool; if (!pool || !P.dip && P.id !== 'reg') return; const L = c.N.lido || (c.N.lido = new Lido(c.N, pool)); if (P.dip) new Dip(c, L); else L.towels(c); }

// ---------------------------------------------------------------- THE POOL WITH THEM IN IT
class Lido {
  constructor(N, pool) {
    this.N = N; this.g = N.g; this.pool = pool; this.list = []; this.reg = null; this.t = 0; this.said = 0; this.bombs = 0; this.F = { on: false, who: null, t: 0, n: 0, mode: 'trade', next: 1 };
    // (they're not walked back out of the water by the pool, as anybody else is who's strayed in: they mean to be there)
    pool.skirt = (c, o, dt) => { if (!c.dips) Object.getPrototypeOf(pool).skirt.call(pool, c, o, dt); };
    // (and every splash in it, theirs and yours, is proper water while they're about)
    pool.splash = (x, z, k = 1) => { const g = pool.g, cr = g.crumbs; if (this.ready) { this.fx.splash(x, pool.level, z, k); g.crumbs = null; } try { Object.getPrototypeOf(pool).splash.call(pool, x, z, k); } finally { g.crumbs = cr; } };
    pool.ring = (x, z, r0, r1, k, wait = 0) => { if (this.ready) { if (!(wait > 0)) this.fx.ring(x, z, Math.max(0.12, r1 * k * 0.55)); } else Object.getPrototypeOf(pool).ring.call(pool, x, z, r0, r1, k, wait); };      // (soft ones, that catch the light, not a line drawn round)
    this.fx = new LidoWater(this.g.scene); this.ready = false; const m = this.fx.mesh, R = this.g.renderer; m.visible = true; (R.compileAsync ? R.compileAsync(m, this.g.camera, this.g.scene) : Promise.resolve()).then(() => { this.ready = true; }, () => { this.ready = true; }); m.visible = false;
  }
  local(x, z) { return this.pool.local(x, z); }
  inside(a, b, m = 0) { return Math.abs(a) < HX - m && Math.abs(b) < HZ - m; }
  world(a, b) { return this.pool.world(a, b, _p); }
  yaw(a, b) { return way(this.pool, a, b); }
  get low() { return this.pool.level < -0.45; }      // (the water's gone down)
  join(D) { let i = 0; while (this.list.some(d => d.i === i)) i++; D.i = i; this.list.push(D); }
  leave(D) { const i = this.list.indexOf(D); if (i >= 0) this.list.splice(i, 1); this.fx.steam(D.i, 0, 0, 0, 0); this.fx.collar(D.i, 0, 0, 1, 0); this.done(); }
  done() { if (this.list.length || this.reg) return; delete this.pool.skirt; delete this.pool.splash; delete this.pool.ring; this.fx.dispose(); if (this.N.lido === this) this.N.lido = null; }
  by(id) { for (const d of this.list) if (d.c.P.id === id) return d; return null; }
  // somebody has something to say, if nobody else is talking and you're near enough to hear it
  say(c, bank, pri = 2) { const N = this.N, B = c.P.say ? c.P.say[bank] : TOWELS[bank]; if (!B || c.off > 15 || c.down || c.speakT > 0 || pri < 4 && N.quiet > 0 || c.faded < 1) return false; const ok = c.say(c.fill(c.pickFrom(B)), pri); if (ok) { c.saidT = N.t; N.quiet = Math.max(N.quiet, 1.6); } return ok; }

  update(dt, h) {
    this.t += dt; const [a, b] = this.local(h.x, h.z), off = Math.hypot(Math.max(0, Math.abs(a) - HX), Math.max(0, Math.abs(b) - HZ)), F = this.fx, wl = this.pool.level; this.off = off; F.update(dt, wl, this.ready && off < 48);
    for (const D of this.list) { const c = D.c, k = c.faded >= 0.5 && !c.kept ? 1 : 0, r = c.rag.root; c.headPos(_h); F.steam(D.i, _h.x, _h.y, _h.z, k * (D.soaked > 0 ? 1 : 0.45)); if (D.soaked > 0 && !D.wet) D.soaked -= dt; const q = c.rag.parts.chest.body.position; F.collar(D.i, D.flat ? _h.x : q.x, D.flat ? _h.z : q.z, D.flat ? 0.20 : 0.25, k * (D.wet && !D.under ? 0.8 : 0)); }
    if (off < 26) this.fight(dt, h); if (this.reg) { const c = this.reg, on = c.faded >= 0.5 && !c.kept; if (this.kit.pile.visible !== on) this.kit.pile.visible = on; this.kit.drape(c.rag, on && !c.down); this.watch(dt); }
  }

  // LYNN AND NIGE. One throws, the other's hands go up; every so often it all goes off at once, then there's a truce, and the truce never lasts. Stood near and dry, you get one too
  fight(dt, h) {
    const F = this.F, V = this.by('lynn'), K = this.by('nige'), ok = (d) => d && d.s === 'wait' && d.c.state === 'idle' && d.wet && !d.c.have && !(d.c.holdT > 0.02) && d.c.faded === 1; if (!ok(V) && !ok(K)) { F.t = 0; F.next = 1; return; }
    const two = ok(V) && ok(K); F.t += dt; for (const d of [V, K]) if (ok(d)) { const o = d === V ? K : V, m = d.mark; if (o && o.wet) d.face = Math.atan2(o.c.pos.x - d.c.pos.x, o.c.pos.z - d.c.pos.z); if (d.aimT > 0) { d.aimT -= dt; d.face = Math.atan2(h.x - d.c.pos.x, h.z - d.c.pos.z); } if (F.mode === 'all' && two) d.mood = 'flurry'; else if (d.mood === 'flurry') d.mood = 'scull';
      if (F.mode === 'all' && two && (d.fl = (d.fl || 0) - dt) < 0) { d.fl = rnd(0.16, 0.3); this.throw(d, o.c.pos, rnd(0.35, 0.6)); } }
    if (F.t < F.next) return; F.t = 0; const D = !two ? (ok(V) ? V : K) : F.who === V ? K : V, O = D === V ? K : V, near = h.distanceTo(D.c.pos) < 5.2 && !this.N.o.car();
    if (!two) { F.next = rnd(4, 8); if (near && this.off < 4) { this.at(D, h); if (Math.random() < 0.5) this.say(D.c, 'you'); } return; }
    if (F.mode === 'trade') { if (Math.random() < 0.72) F.who = D; const you = near && Math.random() < 0.2; D.scoop(you ? h : O.c.pos); if (you) { D.aimT = 1.1; this.say(D.c, 'you'); } else { if (Math.random() < 0.35) this.say(D.c, 'hit'); O.duck(0.42, 0.95); }
      if (++F.n > 7 && Math.random() < 0.3) { F.mode = 'all'; F.next = 0.9; F.all = this.t + rnd(2.6, 4); } else F.next = rnd(1.0, 2.5); }
    else if (F.mode === 'all') { if (this.t > F.all) { F.mode = 'truce'; F.n = 0; F.next = rnd(3.5, 6); this.say(D.c, 'truce', 3); } else F.next = 0.3; }
    else { F.mode = 'trade'; F.who = D; F.next = 2.2; D.scoop(O.c.pos, 1.15); O.duck(0.5, 1.4); this.N.later && this.N.later(0.7, () => this.say(D.c, 'sneak', 3)); }
  }
  at(D, p) { D.aimT = 1.1; D.scoop(p); }
  // a throw, as it leaves their hands: most of an armful, going where it's aimed
  throw(D, p, k) { const r = D.c.rag, dx = p.x - r.root.x, dz = p.z - r.root.z, d = Math.hypot(dx, dz) || 1, v = clamp(d * 1.35, 2, 5); if (!this.ready) return; const x = r.root.x + dx / d * 0.45, z = r.root.z + dz / d * 0.45; this.fx.splash(x, this.pool.level + 0.12, z, k, dx / d * v, dz / d * v); this.pool.ring(x, z, 0.1, 0.9 + k, 0.6); sfx(k > 0.5 ? 'wade' : 'pool_plop', _h.set(x, this.pool.level, z), 0.35 + 0.4 * k); }
  // IN GOES THE BOMB. Everybody near it ducks, and marks it out of ten
  bomb(D) { this.bombs++; const p = D.c.pos; for (const d of this.list) if (d !== D && Math.hypot(d.c.pos.x - p.x, d.c.pos.z - p.z) < 6.5) d.duck(0.05, 1.1); const L = this.list.filter(d => d !== D && !d.c.down && d.c.P.say.score && d.c.faded === 1), who = Math.random() < 0.25 && this.reg && !this.reg.down ? this.reg : L.length ? pick(L).c : null; if (who) this.N.later(rnd(1.5, 2.2), () => { if (!who.gone) this.say(who, 'score', 3); }); }

  // REG, on towels: watching the lot of them, and shaking his head
  towels(c) {
    this.reg = c; const T = this.T = { no: 0, next: rnd(6, 12) }, r = c.rag, pp = c.personalityPose, wp = c.walkPose, dis = c.dispose, K = this.kit = new Towels(this.g.scene); this.world(-9.75, 6.1); K.pile.position.set(_p.x, FLOOR.at ? FLOOR.at(_p.x, _p.z) || 0 : 0, _p.z); K.pile.rotation.y = this.yaw(1, -0.25); K.pile.updateMatrixWorld(); if (this.g.renderer.compileAsync) this.g.renderer.compileAsync(K.pile, this.g.camera, this.g.scene).catch(() => {}); K.pile.visible = K.arm.visible = false;
    const over = () => { if (c.waveT > 0) return; r.aim('uArmL', 0.24, -0.96, 0.16); r.aim('lArmL', -0.30, 0.06, 0.92); };
    c.personalityPose = (t) => { pp.call(c, t); over(); if (T.no > 0) MOVES.nono.pose(r, 1 - T.no / 1.8, t); }; c.walkPose = (dt, sp, b) => { wp.call(c, dt, sp, b); over(); }; c.dispose = () => { if (this.reg === c) { this.reg = null; K.dispose(); this.done(); } return dis.call(c); }; }
  watch(dt) { const T = this.T, c = this.reg; T.no = Math.max(0, T.no - dt); if ((T.next -= dt) > 0 || !this.list.length || c.state !== 'idle' || c.off > 16) return; T.next = rnd(11, 22); T.no = 1.8; const w = this.by('walt'), d = pick(this.list); this.N.look(c, d.c.headPos(_look), 3); if (c.off > 3 || c.met) this.say(c, w && Math.random() < 0.4 ? 'walt' : 'watch'); }
}
const _look = new Vector3();

// ---------------------------------------------------------------- ONE OF THEM
const quats = () => { const o = {}; for (const n of NAMES) o[n] = new Quaternion(); return o; };
class Dip {
  constructor(c, L) {
    this.c = c; this.L = L; this.r = c.rag; this.role = ROLES[c.P.dip]; this.s = ''; this.kind = ''; this.n = 0; this.T = 0; this.D = 0; this.y = null; this.mood = 'hug'; this.moodT = Math.random() * 3; this.face = null; this.cold = 1; this.soaked = c.P.dip === 'egg' ? 0 : 60; this.wet = false; this.under = false; this.flat = false; this.throwT = this.duckT = this.duckIn = this.aimT = 0; this.sayT = rnd(1, 5); this.sunk = 0; this.ph = Math.random() * 9; this.teeth = 0; this.route = null;
    this.snap = quats(); this.fin = quats(); this.snapY = this.finY = 0; this.bT = 1; this.bD = 1; this.fresh = true; this.hipH = this.r.parts.pelvis.def.a.y; this.tall = this.r.height / 1.75; c.dips = this; L.join(this);
    const r = this.r, lost = c.lost, pp = c.personalityPose, wp = c.walkPose, fk = r.computeFK, dis = c.dispose;
    c.pickSpot = () => { c.nextMove = 9; }; c.noteTrip = () => {}; c.resumeTrip = () => { c.trip = null; return false; };      // (what they're at says where they go: not a walk of theirs that was cut short, picked up again by itself)
     c.idleTick = (dt) => this.idle(dt); c.actUpdate = (dt) => this.act(dt); c.lost = () => { this.lost(); lost.call(c); };
    c.personalityPose = (t) => { pp.call(c, t); this.pose(t); }; c.walkPose = (dt, sp, b) => { wp.call(c, dt, sp, b); if (this.wet && !c.have) MOVES.scull.pose(r, (c.t * 0.45) % 1, c.t); else if (!c.have && c.waveT <= 0) MOVES.hug.pose(r, 0, c.t); };
    r.computeFK = (out) => { if (r.mode === 'ragdoll' || c.down) { this.fresh = true; return fk.call(r, out); } const b = r.bob; this.late(); const o = fk.call(r, out); r.bob = b; return o; };
    c.dispose = () => { if (!c.gone) L.leave(this); return dis.call(c); };
    // (their teeth going: the jaw, over whatever else their face is doing)
    const M = c.motion, f = M && M.face; if (f) M.face = (R, dt) => { f.call(M, R, dt); const P = R.fine && R.fine.params; if (P && this.teeth > 0.25 && c.speakT <= 0) P.jaw = Math.max(P.jaw || 0, this.teeth * 0.11 * (0.5 + 0.5 * Math.sin(c.t * 46))); };
  }
  get here() { return this.L.local(this.r.root.x, this.r.root.z); }
  // ---- steps
  next() { this.T = 0; this.s = ''; this.role(this); }
  wait(secs, mood, face = null) { this.s = 'wait'; this.T = 0; this.D = secs; this.mood = mood; this.face = face; }
  // off they go to somewhere, by the way there is: the steps to get out, off the edge to get in, and round the corner of the pool, never through the cover at the far end
  go(a, b, speed = 1.05, near = 0.3) { this.s = 'go'; this.T = 0; this.ta = a; this.tb = b; this.sp = speed; this.near = near; this.set(); }
  set() {
    const [a, b] = this.here, L = this.L, ta = this.ta, tb = this.tb, inn = L.inside(a, b, -0.02), to = L.inside(ta, tb), P = []; this.edge = null; let x = a, z = b;
    const side = (p, q) => (p < -HX ? 0 : p > HX ? 2 : q < 0 ? 1 : p < 0 ? 0 : 2), deck = (p, q) => { const s = side(x, z), e = side(p, q); if (s !== e) { if ((s === 0) !== (e === 0)) P.push([-8.1, -13.2]); if ((s === 2) !== (e === 2)) { const o = [8.1, -13.2]; if (s === 2) P.unshift(o); else P.push(o); } } P.push([p, q]); };
    if (inn && to) P.push([ta, tb]); else if (inn) { if (b > -10.4 || Math.abs(a - STEPS) > 0.9) P.push([STEPS, -10.2]); P.push([STEPS, -13.1]); x = STEPS; z = -13.1; deck(ta, tb); }
    else if (!to) deck(ta, tb); else { const s = side(a, b), e = s === 0 ? [-HX - 0.35, clamp(tb, -8, 10)] : s === 2 ? [HX + 0.35, clamp(tb, -8, 10)] : [clamp(ta, -2, 6.4), -HZ - 0.35]; P.push(e); this.edge = s; }
    this.route = P.map(q => { L.world(q[0], q[1]); return new Vector2(_p.x, _p.z); }); const c = this.c; this.last = this.route[this.route.length - 1]; c.faceYaw = null; const f = this.route.shift(); c.goTo(f.x, f.y, this.sp); c.path = this.route; c.pathLater = false; c.spreadDone = true; c.walkGoal = { x: this.last.x, z: this.last.y }; let len = 0, px = this.r.root.x, pz = this.r.root.z; for (const q of [f, ...this.route]) { len += Math.hypot(q.x - px, q.y - pz); px = q.x; pz = q.y; } c.walkLimit = 8 + len * 3.4 / Math.max(0.4, this.sp);
  }
  // flat out at somewhere past the edge of it: they jump as they get there (late)
  run(a, b, speed) { this.s = 'run'; this.T = 0; this.L.world(a, b); this.c.faceYaw = null; this.c.goTo(_p.x, _p.z, speed); }
  // a move, start to end
  play(kind) { this.s = 'act'; this.kind = kind; this.T = 0; const c = this.c; c.state = 'act'; c.stateT = 0; c.path = null; c.faceYaw = null; this.r.moveVel.set(0, 0, 0); c.curSp = 0; this.hit = 0; this.did = false; this.blend(0.22); }
  over() { const c = this.c; this.y = null; this.flat = this.under = false; this.r.hop = 0; if (c.state === 'act') { c.state = 'idle'; c.stateT = 0; } if (c.gait) c.gait.reset = true; this.blend(0.4); }
  lost() { this.y = null; this.flat = this.under = false; this.r.hop = 0; this.s = ''; this.throwT = this.duckT = this.duckIn = 0; this.sunk = 0; this.n = 0; this.fresh = true; this.away = true; }
  scoop(p, k = 0.62) { this.throwT = 1; this.tk = k; (this.tp || (this.tp = new Vector3())).copy(p); this.did = false; }
  duck(after, secs) { if (this.s === 'act') return; this.duckIn = after; this.duckD = secs; }
  blend(secs) { if (this.fresh) return; for (const n of NAMES) this.snap[n].copy(this.fin[n]); this.snapY = this.finY; this.bT = 0; this.bD = secs; }

  // ---- stood about, between one thing and the next
  idle(dt) {
    const c = this.c; c.busyHands = true; c.activity = null; c.nextMove = 9; if (this.away) { this.away = false; if (this.wet) this.L.say(c, 'wet', 3); }
    if (c.have || c.holdT > 0.02) { c.faceYaw = null; return; } const near = c.distToPlayer < 3.2 && c.speakT > 0; c.faceYaw = this.s === 'wait' && !near ? this.face : null; this.T += dt;
    if (this.s === 'go') { const d = Math.hypot(this.last.x - this.r.root.x, this.last.y - this.r.root.z); if (d < this.near + 0.05) { if (this.edge != null) { this.ea = this.edge === 0 ? 1 : this.edge === 2 ? -1 : 0; this.eb = this.edge === 1 ? 1 : 0; this.play('hop'); } else this.next(); } else if (this.T > 0.5 && !(near && this.T < 5)) this.set(); }
    else if (this.s === 'wait') { if (this.T >= this.D && !near) this.next(); } else if (this.s === 'act' || this.s === 'run') this.next(); else if (this.T > 0.4 || c.t - (c.upAt || -9) > 1) this.next();
    if (this.s === 'wait' && this.L.low && this.wet) this.mood = 'hug';
  }
  // over what they'd be doing stood there anyway: the arms, mostly. (c.t: seconds)
  pose(t) {
    const c = this.c, r = this.r, want = this.sunk * 1, have = c.have || c.holdT > 0.02; c.crouchK = (c.crouchK || 0) + (want - (c.crouchK || 0)) * 0.12; if (have || c.jumpT > 0) return; const wave = c.waveT > 0 ? r._wv || (r._wv = [new Quaternion(), new Quaternion()]) : null; if (wave) { wave[0].copy(r.pose.uArmL); wave[1].copy(r.pose.lArmL); }
    if (this.duckT > 0) MOVES.shield.pose(r, 0, t); else if (this.throwT > 0) MOVES.scoop.pose(r, 1 - this.throwT, t); else { const M = MOVES[this.s === 'go' ? (this.wet ? 'scull' : 'hug') : this.mood] || MOVES.hug; M.pose(r, ((t + this.moodT) / M.D) % 1, t); }
    if (wave) { r.pose.uArmL.copy(wave[0]); r.pose.lArmL.copy(wave[1]); }
  }
  // ---- the very last thing, once they're worked out: the shivers, how high they are, and one move eased into the next
  late() {
    const r = this.r, c = this.c, dt = Math.min(0.15, Math.max(0, r._dt || 0)), P = r.pose, t = c.t; const [a, b] = this.here, was = this.wet, f = r.rootFloor(); this.wet = this.L.inside(a, b, 0.05) && (this.y !== null ? this.y : f) < -0.5; if (this.wet) this.soaked = 90;
    if (was !== this.wet && !this.fresh && this.y === null && !this.flat) this.L.pool.splash(r.root.x, r.root.z, 0.22); c.walkMul = (c.P.walkMul || 1) * (this.wet ? 0.62 : 1);
    if (this.s === 'run' && c.state === 'walk' && b > -HZ - 0.45 && b < -HZ + 1) { this.n = 3; this.ea = 0; this.eb = 1; this.play(this.L.low ? 'hop' : 'jump'); }
    if (this.duckIn > 0 && (this.duckIn -= dt) <= 0) { this.duckT = this.duckD; if (Math.random() < 0.4) this.L.say(c, 'ow', 3); } this.duckT = Math.max(0, this.duckT - dt); this.teeth = 0;
    if (this.throwT > 0) { const u = 1 - this.throwT; if (!this.did && u > SCOOP) { this.did = true; this.L.throw(this, this.tp, this.tk); } this.throwT = Math.max(0, this.throwT - dt / MOVES.scoop.D); }
    const wantCold = this.flat || c.have ? 0 : this.s === 'act' ? 0.3 : this.mood === 'cheer' || this.mood === 'windmill' ? 0.15 : c.waveT > 0 || this.throwT > 0 ? 0.25 : 1; this.cold += (wantCold - this.cold) * Math.min(1, dt * 4); if (r.mode === 'anim') this.teeth = shiver(r, t, this.cold * (c.P.dip === 'bomb' ? 0.45 : 1), this.ph);
    if (this.teeth > 0.55 && this.L.off < 9 && c.off < 7 && c.speakT <= 0 && (this.chatT = (this.chatT || 0) - dt) < 0) { this.chatT = rnd(1.6, 4); sfx('teeth', c.headPos(_h), 0.32 * this.cold); }
    let y = this.y !== null ? this.y : FLOOR.up + r.bob + f; if (this.bT < 1) { this.bT = Math.min(1, this.bT + dt / this.bD); const k = this.bT * this.bT * (3 - 2 * this.bT); for (const n of NAMES) P[n].slerpQuaternions(this.snap[n], _q.copy(P[n]), k); y = this.snapY + (y - this.snapY) * k; }
    for (const n of NAMES) this.fin[n].copy(P[n]); this.finY = y; this.fresh = false; r.bob = y - FLOOR.up - f;
  }
  // ---- the moves that are more than arms
  act(dt) { this.T += dt; const c = this.c; c.busyHands = true; const f = ACTS[this.kind]; if (c.have) { this.over(); return; } if (f(this, dt)) { this.over(); this.next(); } }
  // (said hello to, while they're too busy to stop)
  greet() { const c = this.c, N = this.L.N, M = c.mem; if (c.off > 5.5 || N.quiet > 0 || c.speakT > 0 || c.faded < 1) return; if (!c.met) { if (c.speak(M.sore > 0 ? 'wary' : N.g.me === 'joan' ? 'joan' : M.met ? 'again' : 'hello', 3)) { c.met = N.t; M.met = true; N.quiet = 3.4; } } else if (N.t - c.saidT > 9 && c.speak(N.g.me !== 'joan' && Math.random() < 0.3 ? 'nan' : 'chat', 3)) N.quiet = 2.5; }
}
const _q = new Quaternion();

// how high their hips' joint has to be for them to float there tipped over by that much, shoulders just under
const float = (D, tipped, wl) => wl - 0.10 * D.tall - 0.47 * D.tall * Math.cos(tipped) - D.hipH;
const ACTS = {
  // UP AND DOWN: a length at half a metre a second, a turn, and back. Only just moving, and a surge on each kick
  swim(D, dt) {
    const L = D.L, c = D.c, r = D.r, wl = L.pool.level, M = MOVES.swim; if (L.low) return true; D.flat = true; if (!D.dir) D.dir = 1; D.ph2 = ((D.ph2 || 0) + dt / M.D) % 1; let [a, b] = D.here; const end = HZ - 1.15, yaw = L.yaw(0, D.dir); D.greet();
    if (!(D.turn > 0) && b * D.dir > end) { D.turn = 1.9; D.dir = -D.dir; D.blend(0.5); if (Math.random() < 0.5) L.say(c, 'turn'); L.pool.ring(r.root.x, r.root.z, 0.3, 1.6, 0.6); sfx('wade', c.pos, 0.25); }
    if (D.turn > 0) { const was = D.turn; D.turn -= dt; r.yaw += wrap(L.yaw(0, D.dir) - r.yaw) * Math.min(1, dt * 2.6); MOVES.tread.pose(r, (c.t / 1.4) % 1, c.t); D.y = float(D, 0.33, wl) + 0.02 * Math.sin(c.t * 4); if (D.turn <= 0) { D.blend(0.7); D.ph2 = 0.8; } return false; }
    const u = D.ph2, surge = sm(0.80, 0.95, u) + 1 - sm(0.0, 0.5, u), v = 0.30 + 0.42 * Math.min(1, surge); r.yaw += wrap(yaw - r.yaw) * Math.min(1, dt * 2); M.pose(r, u, c.t); D.y = float(D, 1.18, wl) + 0.03 * sm(0.36, 0.6, u) * (1 - sm(0.66, 0.92, u)) + 0.008 * Math.sin(c.t * 1.7);
    b += D.dir * v * dt; a += (3.6 - a) * Math.min(1, dt * 0.5); L.world(a, b); r.root.x = _p.x; r.root.z = _p.z; if ((D.ringT = (D.ringT || 0) - dt) < 0) { D.ringT = 1.35; L.pool.ring(r.root.x, r.root.z, 0.3, 1.5, 0.35); if (c.off < 9) sfx('wade', c.pos, 0.10); }
    if ((D.sayT -= dt) < 0) { D.sayT = rnd(9, 17); L.say(c, 'swim'); } return false;
  },
  // off the edge with their knees up. In they go, right under, all but the bobble; and up again with both arms in the air
  jump(D, dt) { return leap(D, dt, 3.0, 2.75, 1.45); },
  hop(D, dt) { return leap(D, dt, 1.7, 1.7, 0.8); },
  toe(D, dt) {
    const c = D.c, r = D.r, u = D.T / MOVES.toe.D, L = D.L; r.yaw += wrap(D.face - r.yaw) * Math.min(1, dt * 5); MOVES.toe.pose(r, Math.min(1, u), c.t); D.y = EDGE + (r.hop || 0) + FLOOR.up; if (!D.did && u > TOE) { D.did = true; const q = r.parts.lLegL.body.position; L.pool.ring(q.x, q.z, 0.05, 0.5, 0.7); sfx('pool_plop', _h.set(q.x, L.pool.level, q.z), 0.25); L.say(c, 'toe', 3); } return u >= 1; },
};
function leap(D, dt, up, along, big) {
  const c = D.c, r = D.r, L = D.L, wl = L.pool.level, tuck = big > 1; if (!D.air) { D.air = true; D.y0 = EDGE + FLOOR.up; D.wy = L.yaw(D.ea, D.eb); D.T = 0; if (tuck) L.say(c, 'bomb', 4); sfx('whoosh', c.pos, 0.3); }
  const T = D.T; r.yaw += wrap(D.wy - r.yaw) * Math.min(1, dt * 9); const M = tuck ? MOVES.tuck : MOVES.hop, low = DEEP + FLOOR.up;
  if (!D.hit) { M.pose(r, Math.min(1, T / M.D), c.t); r.root.x += Math.sin(D.wy) * along * dt; r.root.z += Math.cos(D.wy) * along * dt; D.y = D.y0 + up * T - 4.9 * T * T; D.wet = false;
    if (D.y + (tuck ? D.hipH - 0.16 : 0.1) < wl || T > 2) { D.hit = T; D.yh = D.y; if (wl > DEEP + 0.4) { L.pool.splash(r.root.x, r.root.z, big); if (tuck) { L.bomb(D); if (c.off < 5 && L.g.player.hands) for (const h of L.g.player.hands) h.pulse && h.pulse(0.35, 90); } } else sfx('body_fall', c.pos, 0.6); } return false; }
  const u = T - D.hit, deep = tuck ? low - 0.42 : low - 0.18, sink = 1 - Math.exp(-u * 5.5), rise = sm(tuck ? 0.95 : 0.45, tuck ? 1.6 : 1.05, u); D.under = rise < 0.35; D.wet = true; r.root.x += Math.sin(D.wy) * along * dt * Math.exp(-u * 6); r.root.z += Math.cos(D.wy) * along * dt * Math.exp(-u * 6);
  if (rise <= 0) M.pose(r, 1, c.t); else { if (!D.did) { D.did = true; D.blend(0.45); L.pool.splash(r.root.x, r.root.z, tuck ? 0.5 : 0.35); } r.pose.pelvis.identity(); r.pose.chest.identity(); for (const n of ['uLegL', 'lLegL', 'uLegR', 'lLegR']) r.pose[n].identity(); MOVES[tuck ? 'cheer' : 'brr'].pose(r, (c.t / 0.7) % 1, c.t); }
  D.y = (D.yh + (deep - D.yh) * sink) * (1 - rise) + low * rise; if (u < (tuck ? 1.75 : 1.2)) return false; D.air = false; D.under = false; return true;
}

// ---------------------------------------------------------------- WHAT EACH OF THEM'S AT: D.n counts the steps round
const ROLES = {
  // never quite going in
  egg(D) { const L = D.L, p = PLACE.egg, [a, b] = D.here, face = L.yaw(p[2], p[3]); if (Math.hypot(a - p[0], b - p[1]) > 0.55) { D.go(p[0], p[1], 1.25, 0.25); return; } const k = D.n++ % 5; if (k === 4) { D.face = face; D.play('toe'); return; } D.wait(rnd(2.4, 4.6), k % 2 ? 'hug' : 'egg', face); if (Math.random() < 0.55) L.say(D.c, 'egg'); },
  // back to the mark, wind up, run, BOMB, wahey, out by the steps, and round again
  bomb(D) { const L = D.L, p = PLACE.bomb, [a, b] = D.here; if (D.n === 1 && b < -13) { D.n = 2; D.run(p[0], -HZ + 1.6, 3.5); return; } if (D.n === 2) D.n = 0;
    if (D.n === 3) { D.n = 0; D.wait(1.5, 'cheer', L.yaw(-0.7, -0.5)); L.say(D.c, 'up', 4); return; } if (Math.hypot(a - p[0], b - p[1]) > 0.6) { D.n = 0; if (D.wet && Math.random() < 0.7) L.say(D.c, 'out'); D.go(p[0], p[1], 1.45); return; } D.n = 1; D.wait(rnd(2.2, 3.6), 'windmill', L.yaw(0, 1)); L.say(D.c, 'ready', 3); },
  laps(D) { const p = PLACE.laps, [a, b] = D.here; if (D.L.low) { D.wait(5, 'hug'); return; } if (D.wet && Math.abs(a - p[0]) < 1.2) { D.dir = b > 3 ? -1 : 1; D.turn = 0; D.play('swim'); D.blend(0.9); return; } D.go(p[0], clamp(b, -8.5, 8.5), 1, 0.5); },
  fight(D) { const p = PLACE[D.c.P.id], [a, b] = D.here; if (Math.hypot(a - p[0], b - p[1]) > 0.7) { D.go(p[0], p[1], 1.2); return; } D.wait(12, 'scull', D.L.yaw(p[2], p[3])); },
  // right, he's getting out. No he isn't
  stuck(D) { const L = D.L, p = PLACE.stuck, [a, b] = D.here, k = D.n; if (k === 1) { D.n = 2; D.sunk = 0; L.say(D.c, 'go', 3); D.wait(1.8, 'hug', L.yaw(-0.2, -1)); return; } if (k === 2 && D.wet) { D.n = 3; D.go(STEPS + 0.2, -11.75, 0.9, 0.22); return; }
    if (k === 3) { D.n = 4; D.wait(1.0, 'brr', L.yaw(0, -1)); return; } if (k === 4) { D.n = 0; L.say(D.c, 'back', 4); D.go(p[0], p[1], 3.0); return; } if (Math.hypot(a - p[0], b - p[1]) > 0.6) { D.sunk = 0; D.go(p[0], p[1], 1.6); return; } D.sunk = 0.62; D.wait(rnd(8, 15), 'neck', L.yaw(p[2], p[3])); D.n = Math.random() < 0.75 ? 1 : 0; if (Math.random() < 0.7) L.say(D.c, 'stuck'); },
};
