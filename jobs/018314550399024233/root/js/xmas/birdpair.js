// PAUL AND MICHAEL DO THEIR HANDSHAKE: they walk up to each other, grab hands, turn them over with the thumbs still linked, and off it flutters like a
// bird, up to the sky, letting go near the top (birdshake.js says when and how high; this puts their real hands there). The first time they come across
// each other in a house, then every few minutes; not while either's busy (sat down, talking on the phone, in somebody's job, held, on the floor).
//   life.bird.go(true)       does it now, wherever they are. False if they can't: one of them's you, or they're not in this house
//   life.bird.show(x, z, an) brings them to about there first, stood along `an`, a step or two apart (the developer panel's button)
// THE HANDS: there's one spot in the air between them (`at`) and one way the bird's leaning, and both hands are put there each from their own shoulder
// (handto.js), so they can't miss each other. Seen from above, palms down, his hand's one wing and the other's hand is the other, the thumbs the body.
import * as THREE from 'three';
import { HABITS } from './habits.js';
import { bird, LONG } from './birdshake.js';
import { handTo, fingersTo } from './handto.js';
import { sfx } from '../audio.js';

const V = () => new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const _x = new THREE.Vector3(1, 0, 0), _y = new THREE.Vector3(0, 1, 0), _z = new THREE.Vector3(0, 0, 1), _q = new THREE.Quaternion(), _U = V(), _W = V(), _v2 = new THREE.Vector2();
const APART = 0.72;      // how far apart they stand
const SAY = { paul: ['Go on then, Michael. Bird.', 'Michael! Come here, you know what\'s coming.', 'You ready? Big one this time.'], michael: ['Here he is! Hand.', 'Go on, Paul. Off it goes.', 'Paul! Let\'s have the bird.'] };
const AFTER = { paul: ['And away it goes!', 'Still got it.', 'Highest one yet, that.', 'Never gets old.'], michael: ['Off he flies!', 'There he goes, look!', 'Lovely. See you next Christmas.', 'Gets me every time.'] };
const some = (a) => a[Math.floor(Math.random() * a.length)];

// what the rest of them does while their hands are at it (the arm itself is put on after): in with the shoulder for the grab, up tall after the bird,
// the weight going across with it, the other hand out a bit as if to catch it
HABITS.bird = { dur: LONG + 0.05, sit: false, keep: true, hand: true, who: ['paul', 'michael'], pose(c, r) {
  const P = c.birdPair; if (!P) return; const B = P.B, h = B.hold, up = Math.max(0, B.up), sg = c === P.a ? 1 : -1;
  r.pose.chest.premultiply(_q.setFromAxisAngle(_x, h * (0.07 * (1 - up) - 0.1 * up) - 0.5 * Math.min(0, B.up))).premultiply(_q.setFromAxisAngle(_y, 0.2 * h * (1 - 0.4 * up))).premultiply(_q.setFromAxisAngle(_z, sg * 0.05 * h * Math.sin(B.tilt * 2) + 0.05 * up * h));
  r.pose.pelvis.premultiply(_q.setFromAxisAngle(_y, 0.06 * h)); r.swayX = (r.swayX || 0) - sg * B.side * 0.5; c.crouchK = Math.max(0, -B.up * 1.2); const he = c.birdHead || (c.birdHead = { yaw: 0, pitch: 0, roll: 0 }); he.pitch = (c.id === 'paul' ? -0.55 : -0.12) * h * ss(0.45, 1, up); he.roll = -sg * 0.1 * h * Math.sin(B.tilt * 1.6) * up; c.headExtra = he;
  if (!(c.stick && c.stick.mode === 'hand')) { const k = 0.8 * h * ss(0.1, 0.7, up); if (k > 0.01) { _q.copy(r.pose.uArmL); r.aim('uArmL', 0.4, -1, 0.12); r.pose.uArmL.copy(_q.slerp(r.pose.uArmL, k)); _q.copy(r.pose.lArmL); r.aim('lArmL', 0.42, -0.72, 0.55); r.pose.lArmL.copy(_q.slerp(r.pose.lArmL, k)); } } } };

export class BirdPair {
  constructor(life) {
    this.life = life; this.g = life.g; this.t = 0; this.next = rnd(6, 14); this.k = null; this.look = 0; this.B = { up: 0, over: 0, tilt: 0, side: 0, off: 0, wing: 0, hold: 0 };
    this.at = V(); this.D = V(); this.lk = V(); const T = () => ({ at: V(), on: 'web', along: V(), thumb: V(), pole: V(), w: 0 }); this.Ta = T(); this.Tb = T(); this.F = { curl: 0, mid: 0, index: 0, ring: 0, pinky: 0, thumb: 0, opp: 0, swing: 0 };
  }
  get a() { return this.life.who('paul'); } get b() { return this.life.who('michael'); }
  // stood about with nothing on, near enough to notice each other?
  free(c) { const L = c.life && c.life.k; return c.active && !c.down && !c.seated && !c.glide && c.rag.mode === 'anim' && c.rag.mesh && (c.state === 'idle' || c.state === 'walk') && !c.emote && !(c.stoopK > 0.05) && !(c.gait && c.gait.nf > 0) && !c.birdPair
    && (!c.habit || !/^(fv_|nh_|hug|cuddle|teddy|helpNan|nanPhone)/.test(c.habit.kind)) && (!L || ['none', 'start', 'wander', 'chat', 'follow'].includes(L)) && !(c.stick && !['hand', 'parked'].includes(c.stick.mode)); }
  go(now, at = null) {
    const a = this.a, b = this.b; if (!a || !b || a === b) return false; if (this.k) { if (!now) return false; this.stop(); }
    if (now) for (const c of [a, b]) { if (c.down || c.rag.mode !== 'anim' || !c.rag.mesh) return false; if (c.habit) this.life.habits.stop(c); if (c.life) this.life.release(c); c.glide = null; c.state = 'idle'; c.stateT = 0; c.path = c.chase = c.walkGoal = null; c.active = true; }
    const s = at || this.spot(a, b); if (!s) return false;
    for (const [c, x, z] of [[a, s.ax, s.az], [b, s.bx, s.bz]]) { if (c.habit) this.life.habits.stop(c); this.life.release(c); c.life = { k: 'bird', until: this.life.t + 30 }; c.nextMove = 30; c.birdPair = this; if (Math.hypot(c.rag.root.x - x, c.rag.root.z - z) > 0.45) c.goTo(x, z, 0.9); else if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.curSp = 0; } }
    this.s = s; this.shifts = 0; a.birdGo = b.birdGo = false; this.k = 'meet'; this.kt = 0; this.told = false; return true; }
  // somewhere they both fit, facing: at (cx, cz) if there's room, else near there, whichever way round there's room for
  spot(a, b, cx = (a.rag.root.x + b.rag.root.x) / 2, cz = (a.rag.root.z + b.rag.root.z) / 2, an0 = Math.atan2(b.rag.root.x - a.rag.root.x, b.rag.root.z - a.rag.root.z), see = null) {
    const p = a.rag.root, nav = this.g.room.nav, F = this.g.room.floorAt ? (x, z) => this.g.room.floorAt(x, z) || 0 : () => 0, P = this.g.player && this.g.player.head, h = APART / 2, ok = (x, z) => { if (!nav) return true; const k = nav.idx(x, z); return k >= 0 && !!nav.free[k]; };
    for (let i = 0; i < 60; i++) { const f = i % 5, an = an0 + [0, 0.4, -0.4, 0.8, -0.8][f], R = 0.35 * Math.floor(i / 5), w = i * 2.4, x = cx + Math.sin(w) * R, z = cz + Math.cos(w) * R, sx = Math.sin(an), sz = Math.cos(an), s = { ax: x - sx * h, az: z - sz * h, bx: x + sx * h, bz: z + sz * h, an };
      if (!ok(s.ax, s.az) || !ok(s.bx, s.bz) || !ok(x, z) || Math.abs(F(s.ax, s.az) - F(s.bx, s.bz)) > 0.015 || (see && nav && !nav.clear(see, { x, y: z }))) continue; if (!see && this.life.zones.length && !this.life.allowed(x, z) && this.life.allowed(p.x, p.z)) continue;
      if (P && Math.min(Math.hypot(P.x - s.ax, P.z - s.az), Math.hypot(P.x - s.bx, P.z - s.bz)) < 0.85) continue;      // (not on top of you)
      if (this.g.cast.some(o => o !== a && o !== b && Math.min(Math.hypot(o.rag.root.x - s.ax, o.rag.root.z - s.az), Math.hypot(o.rag.root.x - s.bx, o.rag.root.z - s.bz)) < 0.55)) continue; return s; }
    return null; }
  show(x, z, an) {
    const a = this.a, b = this.b, P = this.g.player && this.g.player.head; if (!a || !b || a.down || b.down || a.rag.mode !== 'anim' || b.rag.mode !== 'anim') return false; if (this.k) this.stop();
    const nav = this.g.room.nav, see = P && nav ? new THREE.Vector2(P.x, P.z) : null, s = this.spot(a, b, x, z, an, see) || this.spot(a, b, x, z, an, null); if (!s) return this.go(true);
    // (as far back from there as there's floor for, up to a couple of steps, so you see them walk up to each other)
    for (const [c, X, Z, g] of [[a, s.ax, s.az, -1], [b, s.bx, s.bz, 1]]) { let d = 0.9; const dx = Math.sin(s.an) * g, dz = Math.cos(s.an) * g; while (d > 0.05) { const px = X + dx * d, pz = Z + dz * d, k = nav ? nav.idx(px, pz) : 0; if ((!nav || (k >= 0 && nav.free[k] && nav.clear(_v2.set(X, Z), { x: px, y: pz }))) && !this.g.cast.some(o => o !== a && o !== b && Math.hypot(o.rag.root.x - px, o.rag.root.z - pz) < 0.5)) break; d -= 0.15; }
      if (c.habit) this.life.habits.stop(c); this.life.release(c); c.seated = false; c.glide = null; c.state = 'idle'; c.path = null; c.rag.placeAt(X + dx * d, Z + dz * d, c === a ? s.an : s.an + Math.PI); }
    return this.go(true, s); }
  update(dt) {
    this.t += dt; const a = this.a, b = this.b; if (a && a.rag.armLate === this.la) this.limp(a); if (b && b.rag.armLate === this.lb) this.limp(b); if (!a || !b) { if (this.k) this.stop(); return; }
    if (!this.k) { if (this.t < this.next || (this.look -= dt) > 0) return; this.look = 0.4; const p = a.rag.root, q = b.rag.root; if (Math.hypot(p.x - q.x, p.z - q.z) > 3.4 || !this.free(a) || !this.free(b)) return;
      const nav = this.g.room.nav; if (nav && nav.clear && !nav.clear(_v2.set(p.x, p.z), { x: q.x, y: q.z })) return; if (!this.go()) this.next = this.t + 5; return; }
    this.kt += dt; const s = this.s;
    if (this.k === 'meet') {
      if (this.off(a) || this.off(b) || this.kt > 16) { this.stop(); return; }
      let there = 0; for (const [c, o, x, z] of [[a, b, s.ax, s.az], [b, a, s.bx, s.bz]]) { if (c.state !== 'idle') continue; const want = Math.atan2(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z), yaw = c === a ? s.an : s.an + Math.PI; c.faceYaw = want; o.headPos(this.lk); c.lookAt = (c.birdLk || (c.birdLk = V())).copy(this.lk); c.lookUntil = this.life.t + 1; c.lookPri = 4;
        const d = Math.hypot(c.rag.root.x - x, c.rag.root.z - z); if (d > 0.6 && !c.glide) { if (this.kt > (c.birdTry || 0)) { c.birdTry = this.kt + 2; c.goTo(x, z, 0.9); } continue; }
        // (the last bit, once the other one's nearly here: a shuffle in to an arm's length)
        if (o.state === 'idle' || Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) < 1.1) { const da = Math.abs(((yaw - c.rag.yaw) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (!c.glide && c.birdGo && d > 0.03) { c.birdGo = false; if (this.shifts++ > 3) { this.stop(); return; } const ex = c.rag.root.x - x, ez = c.rag.root.z - z; s.ax += ex; s.bx += ex; s.az += ez; s.bz += ez; return; }      // (a chair or somebody keeps them out of that spot: both of them over by as much)
          if (!c.glide && (d > 0.02 || da > 0.04)) c.birdGo = true, c.glide = { x0: c.rag.root.x, z0: c.rag.root.z, x, z, y0: c.rag.yaw, yaw, t: 0, dur: 0.35 + d * 1.1 + da * 0.25 }; if (!c.glide) { c.faceYaw = yaw; there++; } if (c.stick) c.stick.swap(true); c.busyHands = true; } }
      if (!this.told && this.kt > 0.3 && a.state === 'idle' && b.state === 'idle') { this.told = true; const c = Math.random() < 0.5 ? a : b; c.say(some(SAY[c.id]), 3); }
      if (there === 2 && (!b.stick || b.stick.swap(true)) && this.kt > 0.9) this.begin(); return; }
    // at it: where the bird is this frame, and is everyone still in on it
    if (this.k === 'bird') {
      const T = this.T += dt, B = bird(T, this.B); if (this.off(a) || this.off(b) || a.habit !== this.ha || b.habit !== this.hb) { if (T < LONG - 0.7) { this.stop(); return; } }
      if (!this.clapped && T > 0.66) { this.clapped = true; sfx('clap', this.at, 0.4); } if (B.part === 'part' && !this.after) { this.after = true; const c = Math.random() < 0.5 ? a : b; c.say(some(AFTER[c.id]), 3); }
      this.place(); if (T < 5.6) for (const c of [a, b]) { c.lookAt = (c.birdLk || (c.birdLk = V())).copy(B.up > 0.03 || T > 0.35 ? this.lk : (c === a ? b : a).headPos(this.lk)); c.lookUntil = this.life.t + 0.4; c.lookPri = 4; }
      if (T >= LONG) { this.stop(true); } }
    if (this.k === 'after') { if (this.kt > 1.2 && (!b.stick || b.stick.swap(false) || this.kt > 4)) this.k = null; }
  }
  off(c) { return c.down || c.rag.mode !== 'anim' || !c.life || c.life.k !== 'bird' || c.birdPair !== this || !['idle', 'walk'].includes(c.state) || !!c.seated; }
  begin() {
    const { a, b, s } = this; this.k = 'bird'; this.kt = 0; this.T = 0; this.clapped = this.after = false; this.life.habits.start(a, 'bird'); this.life.habits.start(b, 'bird'); this.ha = a.habit; this.hb = b.habit; this.D.set(Math.sin(s.an), 0, Math.cos(s.an));
    const f = Math.min(a.rag.rootFloor(), b.rag.rootFloor()) + 0.02;
    // from about the lowest ribs, up to as high as the shorter one gets without stretching (a hand's length in from the wrist, the shoulder off to one side)
    let top = 9, low = 0; for (const c of [a, b]) { const r = c.rag, sh = r.parts.uArmR.def.a, L = r.parts.lArmR.def.a.distanceTo(sh) + r.parts.lArmR.def.a.distanceTo(r.handAxes.lArmR.wrist), side = Math.abs(sh.x) - 0.02, fwd = APART / 2 - 0.09; top = Math.min(top, sh.y + 0.03 + Math.sqrt(Math.max(0.01, (L * 0.9) ** 2 - side * side - fwd * fwd))); low += sh.y * 0.5; }
    this.y0 = f + low * 0.755; this.y1 = f + top; this.cx = (s.ax + s.bx) / 2; this.cz = (s.az + s.bz) / 2;
    for (const c of [a, b]) { const me = c === a ? this.Ta : this.Tb; me.w = 0; me.near = false; c.rag.armLate = c === a ? this.la || (this.la = (dt) => this.arm(this.a, this.Ta, dt)) : this.lb || (this.lb = (dt) => this.arm(this.b, this.Tb, dt)); }
    this.place(); }
  // (gone limp half way through: the arm's the ragdoll's now, and not to go back up there when they're on their feet again)
  limp(c) { if (c.rag.mode === 'anim' && !c.down) return; c.rag.armLate = null; const hp = c.rag.handPose && c.rag.handPose.lArmR; if (hp) hp.heldF = null; }
  // both hands, from the one spot and the one lean
  place() {
    const B = this.B, D = this.D, C = this.at.set(this.cx, this.y0 + (this.y1 - this.y0) * B.up, this.cz), ti = B.tilt, st = Math.sin(ti), ct = Math.cos(ti);
    // the bird's own up (U) and its first one's side wing (W), leaning; the drift goes with the lean
    _W.set(-D.z, 0, D.x); C.addScaledVector(_W, B.side); _U.set(0, ct, 0).addScaledVector(_W, st); _W.multiplyScalar(ct); _W.y -= st; this.lk.copy(C); this.lk.y += 0.06;
    // how far each hand's rolled about the line between them: 0 thumbs up, a quarter turn palms down, and the wings beating either side of that
    const o = B.over, th = o * (Math.PI / 2) - 0.34 * B.wing * o, cs = Math.cos(th), sn = Math.sin(th), pitch = 0.1 + 0.16 * o + 0.36 * Math.max(0, B.up), splay = 0.42 * o, gap = 0.013 + 0.002 * o;
    for (const [T, g] of [[this.Ta, 1], [this.Tb, -1]]) {
      T.at.copy(C).addScaledVector(_W, g * (gap + 0.13 * B.off)).addScaledVector(D, -g * 0.06 * B.off); T.at.y += 0.05 * Math.sin(Math.PI * 0.5 * B.off);
      T.thumb.copy(_U).multiplyScalar(cs).addScaledVector(_W, -g * sn); T.along.copy(D).multiplyScalar(g * Math.cos(splay)).addScaledVector(_W, g * Math.sin(splay)).multiplyScalar(Math.cos(pitch)).addScaledVector(_U, Math.sin(pitch));
      T.pole.set(0, -1, 0).addScaledVector(_W, g * (0.35 + 0.5 * o)).addScaledVector(D, -g * 0.15); T.hold = B.hold; } }
  // one of them's arm, right at the end of working their pose out (rag.armLate): in towards it, on it, and back to their own
  arm(c, T, dt) {
    const on = this.k === 'bird' && c.habit && c.habit.kind === 'bird', w = on ? T.hold : 0; T.w = on ? w : Math.max(0, T.w - dt * 2.2);
    if (T.w <= 0.0005 && !on) { c.rag.armLate = null; const hp = c.rag.handPose && c.rag.handPose.lArmR; if (hp) hp.heldF = null; return; }
    if (!on) { const w0 = T.w; T.w = w0 * w0 * (3 - 2 * w0); handTo(c, 'R', T); T.w = w0; return; } handTo(c, 'R', T); const B = this.B, F = this.F, fly = B.over * (1 - 0.0 * B.off), wing = B.wing, grip = B.part === 'reach' ? ss(0.45, 0.75, this.T) : B.part === 'grab' || B.part === 'turn' ? 1 : 0;
    // the fingers: straight out for the grab, closed round for the squeeze, then opened out like wings, beating from the knuckles with the tips trailing
    const beat = (k) => 0.1 + 0.2 * wing * k - 0.03; F.curl = (0.1 + 0.5 * grip) * (1 - fly) + beat(1) * fly; F.mid = (0.1 + 0.52 * grip) * (1 - fly) + beat(1.05) * fly; F.index = (0.06 + 0.42 * grip) * (1 - fly) + beat(0.8) * fly; F.ring = (0.12 + 0.56 * grip) * (1 - fly) + beat(1.2) * fly; F.pinky = (0.12 + 0.6 * grip) * (1 - fly) + beat(1.4) * fly;
    const link = (1 - B.off) * ss(0.5, 0.8, this.T); F.thumb = 0.1 + 0.55 * link; F.opp = 0; F.swing = 0.1 * link; fingersTo(c.rag, 'R', F, dt, 16); }
  // over: finished (a laugh about it), or one of them's been grabbed, knocked, called away
  stop(done) {
    const { a, b } = this; this.next = this.t + (done ? rnd(150, 280) : rnd(20, 40)); const was = this.k; this.k = done ? 'after' : null; this.kt = 0;
    for (const c of [a, b]) { if (!c || c.birdPair !== this) continue; c.birdPair = null; c.birdTry = 0; c.busyHands = false; c.crouchK = 0; if (c.habit && c.habit.kind === 'bird') this.life.habits.stop(c); if (c.lookPri === 4) { c.lookPri = 0; c.lookUntil = 0; } if (c.life && c.life.k === 'bird') { c.life = { k: 'none', until: 0 }; c.faceYaw = null; c.nextMove = rnd(3, 6); if (c.glide && !c.down) c.glide = null; }
      if (c.stick && (!done || was !== 'bird')) c.stick.swap(false); if (done && this.life.ready(c)) { this.life.habits.start(c, 'laugh'); c.nextMove = 4; } } }
}
