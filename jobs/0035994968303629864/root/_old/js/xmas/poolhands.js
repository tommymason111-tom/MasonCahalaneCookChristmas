// THE CUE IN YOUR TWO HANDS, in the headset (poolshot.js has the line and the sums, poolview.js is the same shot on a screen).
//
//   m = new PoolHands(shot); m.update(dt) every picture; m.press(hand, 'sel' | 'sq') a button's gone down: true if it was for the pool; m.drop() the cue goes back where it lives; m.dispose()
//   m.h: the hand that's got the cue (null: nobody), m.b: the other one, if the cue's lying on it; m.on: it's behind the white; m.k: how hard it'd go now, nought to one
//
// GETTING HOLD OF IT. Point at a cue from anywhere up to four metres off, or put your hand near any bit of it, and it lights up; the grip or the trigger, either hand, and it comes to you. The one on the table and the four in the
// rack on the wall. It STAYS in your hand when you let go of the button (it used to drop the moment you did: that was why nobody could keep hold of it). A quick click of the grip puts it back, and so does walking off.
// THE SHOT, both hands. Your other hand near the front of the cue, or the two of them in line with the white, and the cue lies on it: from then on it runs along the line between your hands, through the middle of the white if it's
// anywhere near it, up over the cushions by itself and as long as it needs to be, however you're stood. Hold the trigger (or the grip) on the back hand, pull that arm back, let go: it drives through at what you'd pulled. A real push
// through with the button held does it as well.
// WHAT CAN'T SET IT OFF: walking or turning with the stick, stepping back, moving the front hand, both hands together, anything with no button held, a pull you've eased back again. How far it's pulled is the least of two things: how much
// further apart your hands are along the shot, and how far the back one's gone back across your own floor.
import * as THREE from 'three';
import { POOL } from '../levels/clubspec.js';
import { WHITE, N, HA, HB, HEAD } from '../levels/clubballs.js';
import { RACK } from '../levels/clubpool.js';
import { speed, GOLD } from './poolshot.js';
import { Swing } from './cuewhack.js';

const V = () => new THREE.Vector3(), Q4 = () => new THREE.Quaternion(), BED = POOL.bed, RAIL = POOL.rail, LONG = 1.45, REST = 0.035, GRIP = 0.3, clamp = THREE.MathUtils.clamp, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), easy = (dt, r) => 1 - Math.exp(-dt * r);
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _t = V(), _x = V(), _y = V(), _z = V(), _q = Q4(), _q2 = Q4(), _m = new THREE.Matrix4(), LIE = { at: V(), dir: V() }, UP = V().set(0, 1, 0);
const SLACK = 0.03, FULL = 0.3, FAR = 4.2, REACH = 0.2, STAY = 5.5, ROAM = 9.3;      // (pulled less than this is nothing; this far is flat out; how far off you can point at a cue, how near one your hand has to be; and how far from the table you can take it, or to anywhere in the clubhouse while there's room enough)
const FIST = { thumb: 0.95, index: 0.92, middle: 0.95, ring: 0.95, pinky: 0.95 }, BRIDGE = { thumb: 0.12, index: 0.16, middle: 0.06, ring: 0.05, pinky: 0.05 };
// (how a hand's made, in its own space: hands.js tips it 1.3 forward from the controller. Which way its thumb's side, its fingers and its palm go; the hole down the middle of a fist, and the dip by the thumb a cue lies in)
const TILT = Q4().setFromAxisAngle(V().set(1, 0, 0), 1.3), own = (x, y, z) => V().set(x, y, z).applyQuaternion(TILT), THUMB = own(0, 0, -1), AHEAD = own(0, -1, 0), HOLE = own(0, -0.012, 0.036), DIP = [own(0.037, 0, -0.016), own(-0.037, 0, -0.016)], PALM = [own(-1, 0, 0), own(1, 0, 0)];
const TOLD = 'xm_pool_two', told = (n) => { try { if (n === undefined) return +localStorage.getItem(TOLD) || 0; localStorage.setItem(TOLD, n); } catch (e) { /* no room: never mind */ } return n || 0; };

export class PoolHands {
  constructor(S) {
    this.S = S; this.T = S.T; this.g = S.g; this.p = S.p; this.h = this.b = null; this.on = this.locked = this.armed = false; this.k = this.pull = 0; this.dead = false; const keep = () => true;
    this.tag = { teddy: true, cue: true, keep }; this.btag = { teddy: true, bridge: true, keep }; this.R = [0, 1].map(i => ({ i, h: null, at: V(), o: V(), d: V(0, 0, -1), hold: { plain: true, cue: true, w: V() }, lit: 0, litT: 0, seen: false, tq: Q4(), back: false, shown: 0, was: false, sq: 0, sel: 0 }));
    this.o = V(); this.o1 = V(); this.a0 = V(); this.d0 = V(); this.ab = V(); this.ao = V(); this.raw = this.want = this.veer = 0; this.off = 0; this.el = 0.1; this.len = 1; this.t = 0; this.takenT = 0; this.onT = 0; this.btn = null; this.joinT = this.badT = this.lost = this.hit = 0; this.go = { on: false, t: 0, v: 0, from: 0 }; this.hist = Array.from({ length: 16 }, () => ({ t: -9, p: 0, u: 0, yaw: 0 })); this.hi = 0; this.carry = null; this.ray = false; this.glow = 0; this.shine = 0; this.lo = { v: 2.2, pow: -1, w: 1.25, bar: V(), ring: false }; this.racks = null; this.rackL = null; this.out = -1; this.n = told(); this.toldT = this.walked = this.blind = this.quick = this.su = this.top = this.tick = 0; this.trig = false; this.which = 1; this.look = 1; this.yaw0 = 0;
    // a button that's for the cue is the cue's before anything else gets it (once for a player, however often the clubhouse comes and goes)
    const P = this.p; if (!P._cue) { const box = P._cue = { me: null }, was = P.claim; P.claim = (h, k) => { const m = box.me; if (m && !m.dead && (h === m.h || h === m.b) && m.press(h, k)) return true; return !!(was && was(h, k)) || !!(m && !m.dead && m.press(h, k)); }; } P._cue.me = this;
    this.T.onRack = (i) => this.racked(i); this.W = new Swing(this.g); this.swung = 0; this.swungT = -9; this.la = V(); this.lb = V();
  }
  dispose() { this.drop(); this.quiet(); this.dead = true; if (this.p._cue && this.p._cue.me === this) this.p._cue.me = null; if (this.T.onRack) this.T.onRack = null; this.racked(this.out); this.racks = this.rackL = null; }
  get mine() { return this.S.mine && !this.carry; }
  get asking() { const c = this.g.pool && this.g.pool.cards; return !!(c && c.on); }
  free(h) { return h.tracked && !h.held && !h.heldPart && !h.remoteGrab && !h.extra && !h.door && !h.teddy; }

  // ---------------------------------------------------------------- where your hands are, now (you may have walked since they were last asked)
  read(R, h) {
    R.h = h; R.seen = !!h.tracked; if (!R.seen) return; if (h.isHand) R.at.copy(h.pos); else h.grip.getWorldPosition(R.at); const M = this.S; M.local(R.at, R.at); h.ctrl.getWorldPosition(R.o); M.local(R.o, R.o); h.ctrl.getWorldQuaternion(_q); this.T.turnIn(R.d.set(0, 0, -1).applyQuaternion(_q)); }

  // how near a hand's beam goes to a cue lying from p along q (this.mt: how far off that is)
  miss(R, p, q) {
    const o = R.o, d = R.d; _a.subVectors(o, p); const b = d.dot(q), e = d.dot(_a), f = q.dot(_a), n = 1 - b * b; let s = n > 1e-5 ? clamp((f - b * e) / n, 0, LONG) : LONG / 2, t = b * s - e; if (t < 0) t = 0; s = clamp(f + b * t, 0, LONG); this.mt = t; return _b.copy(o).addScaledVector(d, t).sub(_c.copy(p).addScaledVector(q, s)).length(); }
  gap(at, p, q) { const s = this.ms = clamp(_a.subVectors(at, p).dot(q), 0, LONG); return _a.copy(p).addScaledVector(q, s).distanceTo(at); }
  // which one's this hand after? 0: none, 1: the one on the table (or on its way back), 2 to 5: the rack's
  after(R) {
    const c = this.T.cue; let best = 0, bs = 1; for (let i = 0; i < 5; i++) { const q = i ? RACK[i - 1] : c, near = this.gap(R.at, q.at, q.dir), keep = R.lit === i + 1 ? 1.25 : 1; if (near < REACH * keep) { const s = near / REACH * 0.3 - 0.4; if (s < bs) { bs = s; best = i + 1; } }
      const m = this.miss(R, q.at, q.dir), t = this.mt; if (t < 0.12 || t > FAR * keep) continue; const s = m / ((i ? 0.045 : 0.06) + (i ? 0.032 : 0.06) * t) / keep; if (s < 1 && s < bs) { bs = s; best = i + 1; } }
    return best; }
  // pointing anywhere at the cloth, from close by
  cloth(R, most) { const d = R.d, o = R.o; if (d.y > -0.03) return false; const k = (BED + POOL.ball - o.y) / d.y; if (k < 0 || k > most) return false; _e.copy(o).addScaledVector(d, k); return Math.abs(_e.x) < HA + 0.12 && Math.abs(_e.z) < HB + 0.12; }
  white(R) { const T = this.T, x = T.x[WHITE], z = T.z[WHITE]; if (Math.hypot(R.at.x - x, R.at.z - z) < 0.14 && Math.abs(R.at.y - BED) < 0.18) return 1; return this.cloth(R, 4) && Math.hypot(_e.x - x, _e.z - z) < 0.17 ? 2 : 0; }      // (1: your hand's on it; 2: pointing at it)

  // ---------------------------------------------------------------- a button
  press(h, k) {
    const T = this.T, p = this.p; if (p.flatMode || !T.balls.visible || this.dead) return false; const R = this.R[h === p.hands[0] ? 0 : 1], no = p.menuLock || p.handsOff || p.noGrab || p.wheelOpen; if (R.h !== h) return false;
    if (T.inHand && this.mine && !no && !(h === this.h && this.b && this.on) && (h === this.h || h === this.b || this.free(h))) { const w = this.white(R); if (w && !(w === 2 && h === this.b)) { if (this.b) this.part(); this.carry = h; this.ray = w === 2; h.pulse(0.4, 30); return true; } }
    if (h === this.h) { R[k] = this.t; if (!no) { this.btn = k; if (this.on && !this.go.on) { this.armed = true; if (this.pull < 0.02) this.moved0(); } else this.armed = false; if (!this.b && this.S.mine && this.T.d < 1.2) this.tell(); } return true; }
    if (h === this.b) return true; if (no || !this.free(h)) return false;
    // (the cue's in your other hand: take the fat end off it, or put this one under the front)
    if (this.h) { const c = T.cue; if (this.gap(R.at, c.at, c.dir) > REACH) return false; const my = _t.subVectors(this.R[1 - R.i].at, c.at).dot(c.dir); if (this.ms < my) { this.swap(h); return true; } if (this.ms > my + 0.15) { this.join(h); return true; } return false; }
    if (T.cue.mode !== 'rest') return false; const n = R.lit || (T.d < 2 && !(h.aim && h.aim.k) && this.cloth(R, 2.6) ? 1 : 0); if (!n) return false; this.take(h, n); return true; }
  take(h, n = 1) {
    const T = this.T, c = T.cue; if (n > 1) { const i = n - 2; if (c.from === i) n = 1; else { if (c.from !== null) T.racked(); T.home(true); T.spare(c.to, c.tod); c.at.copy(RACK[i].at); c.dir.copy(RACK[i].dir); c.from = this.out = i; if (this.racks && this.racks[i] && this.rackL && this.rackL.ok) this.racks[i].hide(true); } } else if (c.from === null) T.spare(null);
    this.quiet(); this.h = h; this.own(h, this.tag, FIST); c.hand = h; c.mode = 'hand'; c.t = 0; c.len = this.len = 1; this.takenT = this.t; this.lost = this.hit = 0; this.fresh(); this.btn = h.sq ? 'sq' : h.sel ? 'sel' : null; T.glow(1, 1); this.glow = 0; h.pulse(0.55, 40); T.say('clack', 0.18, clamp(c.at.x, -HA, HA), clamp(c.at.z, -HB, HB)); T.onCue && T.onCue(); }
  own(h, tag, pose) { h.extra = tag; h.extraPose = pose; h.extraCurl = 0.9; }
  disown(h, tag) { if (h && h.extra === tag) h.extra = null; if (h && (h.extraPose === FIST || h.extraPose === BRIDGE)) h.extraPose = h.extraCurl = null; }
  fresh() { this.on = this.locked = this.armed = false; this.onT = 0; this.k = this.pull = 0; this.go.on = false; }
  part() { const b = this.b; this.b = null; this.disown(b, this.btag); this.fresh(); this.T.cue.t = 0; this.joinT = -0.25; }
  join(o) { const Z = this.S.spin; Z.side = 0; Z.top = 0.12; this.b = o; this.own(o, this.btag, BRIDGE); this.fresh(); this.badT = 0; this.T.cue.t = 0; o.pulse(0.45, 22); this.h.pulse(0.2, 14); this.moved0(); }
  swap(to) { const h = this.h; if (this.b) this.part(); this.disown(h, this.tag); this.h = to; this.own(to, this.tag, FIST); this.T.cue.hand = to; this.T.cue.t = 0; this.fresh(); this.btn = to.sq ? 'sq' : to.sel ? 'sel' : null; to.pulse(0.4, 30); }
  drop() { const h = this.h, T = this.T; if (this.b) this.part(); this.h = null; this.disown(h, this.tag); this.fresh(); this.carry = null; this.S.aiming = false; this.S.marks.off(); if (h && T.cue.mode === 'hand') T.restCue(); }
  // it's back in the rack: the room's own is there again
  racked(i) { this.out = -1; const p = this.racks && this.racks[i]; if (p && p.hid && this.rackL && this.rackL.ok) p.hide(false); }
  // (the room's own four, found ahead of time so one can be out of the rack while it's in your hand: a shape at a time, between pictures)
  async find() { const C = this.g.extras && this.g.extras.by && this.g.extras.by.clubhouse && this.g.extras.by.clubhouse.C, L = C && C.lift; if (!L || !L.ok) return; this.rackL = L; const got = []; for (const q of RACK) { const x = POOL.x + q.at.x, z = POOL.z + q.at.z; got.push(await L.finds('pool', { lo: [x - 0.045, 0.48, z - 0.0185], hi: [x + 0.045, 1.97, z + 0.0185] })); if (this.dead || !L.ok) return; } this.racks = got; }
  quiet() { for (const R of this.R) { R.lit = 0; if (R.h && R.h.own === R.hold) R.h.own = null; if (R.h && !R.h.extra) this.bare(R, 0, true); } }
  // how it's done, on your left wrist: the first few times you've got it, or if you're trying it with one hand
  tell() { if (this.toldT > this.t) return; this.toldT = this.t + 25; this.n = told(this.n + 1); if (this.g.hud) this.g.hud.tip('pool-how', { title: 'Both hands', line: 'Other hand near the front of the cue', small: 'Hold the trigger, pull back, let go' }, 9); }

  // ================================================================ every picture
  update(dt) {
    const T = this.T, p = this.p, c = T.cue, S = this.S; this.t += dt; if (this.hit > 0) this.hit -= dt; this.read(this.R[0], p.hands[0]); this.read(this.R[1], p.hands[1]); p.rig.getWorldPosition(this.o); S.local(this.o, this.o);
    if (T.d < 6 && !(this.rackL && this.rackL.ok) && this.t > this.look) { this.look = this.t + 2; this.racks = null; this.find().catch(e => console.warn('the cues in the rack', e)); }
    if (this.carry) this.moving(); if (this.h) this.held(dt); else this.light(dt); this.shove(); this.o1.copy(this.o); }
  // the white's yours to put down: in your hand, or wherever you point
  moving() { const T = this.T, h = this.carry, R = this.R[h === this.p.hands[0] ? 0 : 1]; if (!h.grabbing || !T.inHand || !this.S.mine) { this.carry = null; T.say('clack', 0.3, T.x[WHITE], T.z[WHITE]); return; } if (!R.seen) return; if (this.ray) { if (this.cloth(R, 5)) T.place(_e.x, Math.min(_e.z, HEAD)); } else T.place(R.at.x, Math.min(R.at.z, HEAD)); }

  // nothing in your hands: the cue you're pointing at, or right by, lights up
  light(dt) {
    const T = this.T, p = this.p, c = T.cue, S = this.S, M = S.marks, off = p.menuLock || p.handsOff || p.noGrab || p.wheelOpen || T.d > STAY || c.mode !== 'rest' || !!this.carry; let n = 0, ring = 0; if (T.inHand && this.mine) ring = this.carry ? 1 : 0.5;
    for (const R of this.R) { const h = R.h; let to = 0; if (!off && R.seen && this.free(h) && (!h.own || h.own === R.hold) && !(h.aim && h.aim.k && h.aim.near)) to = T.inHand && this.mine && this.white(R) ? 0 : this.after(R);
      if (to) { if (to !== R.lit) { if (!R.lit) h.pulse(0.16, 14); R.lit = to; } R.litT = 0.25; } else if (R.lit && (off || !this.free(h) || (R.litT -= dt) <= 0)) R.lit = 0;      // (a moment's grace: pressing a button jogs it)
      if (R.lit) { h.own = R.hold; n = n || R.lit; } else if (h.own === R.hold) h.own = null; if (!h.extra) this.bare(R, dt); }
    if (n) this.which = n; this.glow += ((n ? 1 : 0) - this.glow) * easy(dt, 14); const a = this.glow, w = this.which || 1; if (c.from === null) { if (w > 1 && a > 0.02) T.spare(RACK[w - 2].at, RACK[w - 2].dir, 1.22); else T.spare(null); } T.glow(w === 1 ? 1 + a * 0.9 : 1, w > 1 && c.from === null ? 1 + a * 0.9 : 1);
    if (a > 0.02 || ring) { M.begin(); if (a > 0.02) { const q = w === 1 ? c : RACK[w - 2]; S.local(p.head, _x); M.halo(q.at, q.dir, LONG, _x, 0.05, GOLD, a * 0.6); } if (ring) M.ring(T.x[WHITE], T.z[WHITE], 0.045, GOLD, ring); M.end(); } else if (M.mesh.visible) M.off(); S.aiming = false;
    if (T.d < 1.8 && S.mine && !this.asking) S.note('cue', 'Point at a cue and squeeze: it comes to your hand', 6); }

  // it's in your hand
  held(dt) {
    const T = this.T, S = this.S, h = this.h, i = h === this.p.hands[0] ? 0 : 1, A = this.R[i], B = this.R[1 - i], c = T.cue, M = S.marks; if (h.extra !== this.tag || !h.source || T.d > STAY && !(T.d < ROAM && this.indoors()) || this.p.flatMode) { this.drop(); return; } this.lost = A.seen ? 0 : this.lost + dt; if (this.lost > 6) { this.drop(); return; }      // (a hand down behind your hip is out of the headset's sight for a bit: that's not letting go)
    c.t += dt; if (c.t > 0.3 && A.seen) this.bridge(dt, A, B); if (B.h.own === B.hold) B.h.own = null; if (!this.b && !B.h.extra) this.bare(B, dt);
    if (this.n < 3 && !this.b && this.S.mine && T.d < 1.4 && this.t - this.takenT > 0.7 && !this.asking && !(this.toldT > 0)) this.tell();
    // a quick click of the grip (a pinch, with your bare hands), with the cue off your other hand: put it down
    const key = this.btn, down = key && h[key]; if (key && !down) { this.btn = null; this.let(key, A); if (!this.h) return; }
    if (this.go.on) { this.drive(dt, A); return; }
    this.swing(dt, A, B);
    const on = this.on; if (this.b) this.aim(dt, A, B); else this.on = false; if (on && !this.on) c.t = 0;
    if (this.on) { this.onT += dt; if (!this.armed && this.btn && !(this.btn === 'sq' && this.trig) && this.onT > 0.25 && this.hit <= 0) { this.armed = true; this.moved0(); } this.draw(dt, A, B); if (this.go.on || !this.on) return; S.aiming = true; const o = this.lo; o.v = this.armed && this.k > 0 ? speed(this.k) : 2.2; o.pow = this.armed && this.pull > 0.012 ? this.k : -1; o.ring = T.inHand; this.behind(REST + Math.max(0, this.pull), A.at, easy(dt, c.t < 0.22 ? 16 : 90), dt); this.show(A, B, dt); const s = _t.subVectors(B.at, c.at).dot(c.dir); o.bar.copy(c.at).addScaledVector(c.dir, clamp(s + 0.02, 0.5, LONG * c.len - 0.12)); o.bar.y += 0.075; S.lines(o); return; }
    this.onT = 0; this.k = this.pull = 0; this.armed = this.locked = false; S.aiming = false; if (this.hit > 0 && this.b) { c.t = 0; this.behind(-0.07 * clamp((0.55 - this.hit) / 0.06, 0, 1), A.at, 1, dt); this.show(A, B, dt); M.off(); return; }      // (followed through, and stopped there a moment)
    if (this.hit > 0) this.hit = 0; if (T.inHand && this.mine) { M.begin(); M.ring(T.x[WHITE], T.z[WHITE], 0.045, GOLD, 0.6); M.end(); } else M.off(); this.carryIt(dt, A, B); this.show(A, B, dt); }
  let(key, A) { const quick = this.t - (A[key] || -9) < 0.35 && this.t - this.swungT > 0.6 && this.t - this.takenT > 1; if (this.b && this.on && this.armed) { this.armed = false; if (key === 'sel') this.trig = true; this.fire(); return; }      // (trig: they use the trigger for it, so the grip's only for holding on)
    this.armed = false; if (quick && !this.b && !this.carry && !this.asking && (key === 'sq' || this.h.isHand) && !(this.T.inHand && this.mine)) this.drop(); }

  // ---------------------------------------------------------------- the other hand: is the cue lying on it?
  bridge(dt, A, B) {
    const T = this.T, c = T.cue, a = A.at, b = B.at, o = B.h; this.S.local(this.p.head, _x); const body = Math.hypot(b.x - _x.x, b.z - _x.z) < 0.26, by = Math.abs(b.x) < HA + 0.45 && Math.abs(b.z) < HB + 0.45;
    // (loll: both hands down by your sides, or thereabouts, the back one pointing nowhere near the front one: you've done with it)
    if (this.b) { const dy = b.y - a.y, f = Math.hypot(b.x - a.x, b.z - a.z), l = Math.hypot(f, dy); let bad = false; if (o.extra !== this.btag) { this.b = null; this.part(); return; }
      if (!B.seen) { this.blind += dt; bad = this.blind > 2.5; } else { this.blind = 0; bad = this.asking || l < 0.15 || l > 1.45 || Math.abs(dy) > f * 1.6 || !this.on && body || this.on && this.astray(b) > 0.3; } const loll = !bad && B.seen && !this.on && this.hit <= 0 && !(Math.abs(b.x) < HA + 0.15 && Math.abs(b.z) < HB + 0.15) && _t.subVectors(b, a).dot(A.d) < l * 0.25; this.badT = bad ? this.badT + dt : loll ? this.badT + dt * 0.4 : 0; if (this.badT > 0.15) { this.part(); o.pulse(0.15, 12); } return; }
    if (!B.seen || !this.free(o) || this.carry || this.asking || body) { this.joinT = Math.min(this.joinT, 0); return; }
    const s = _t.subVectors(b, c.at).dot(c.dir), d = _t.addScaledVector(c.dir, -clamp(s, -0.35, LONG)).length(); let yes = d < (by ? 0.17 : 0.1) && s > GRIP + 0.2 && s < LONG + 0.08, sw = false;      // (by: out over the table, or nearly. Anywhere else it's got to be right on it: a hand just hanging there isn't asking)
    // (or the two of them in line with the white, one well in front of the other: whichever's nearer it is the front one)
    if (!yes && T.d < 1.3 && this.S.mine) { const wx = T.x[WHITE], wz = T.z[WHITE], da = Math.hypot(wx - a.x, wz - a.z), db = Math.hypot(wx - b.x, wz - b.z), n = db < da ? b : a, f = db < da ? a : b, df = Math.max(da, db), lx = (wx - f.x) / df, lz = (wz - f.z) / df, ex = n.x - f.x, ez = n.z - f.z, sep = ex * lx + ez * lz, side = Math.abs(ex * lz - ez * lx); yes = sep > 0.24 && sep < 1.25 && side < 0.2 && side < sep * 0.45 && df < 2.1 && n.y > BED - 0.1 && n.y < BED + 0.5 && f.y < BED + 0.75 && Math.abs(n.x) < HA + 0.4 && Math.abs(n.z) < HB + 0.4; sw = da < db; if (sw && !(d < 0.2 && s < GRIP - 0.15 && this.t - this.takenT > 1)) yes = false; }      // (this hand in front: only if the other's well and truly on the fat end)
    this.joinT = yes ? this.joinT + dt : Math.min(this.joinT, 0); if (this.joinT > (sw || !by ? 0.3 : 0.12)) { this.joinT = 0; if (sw) { const was = this.h; this.swap(o); this.join(was); } else this.join(o); } }
  indoors() { const C = this.g.room.park && this.g.room.park.club, q = this.p.head; return !!(C && C.inside && C.inside(q.x, q.z)); }
  // swung at somebody (cuewhack.js): never a shot, whatever's held down, and it takes a moment of holding it still before one'll count again
  swing(dt, A, B) {
    const h = this.h; if (this.swung > 0) this.swung -= dt; const b = this.b, k = A.seen && B.seen ? easy(dt, 8) : 1, D = this.T.cue.dir; this.la.lerp(_t.subVectors(A.at, this.o), k); _b.subVectors(_t, this.la); const wide = _b.addScaledVector(D, -_b.dot(D)).length(), gone = this.la.distanceTo(_t), still = gone < 0.04; this.lb.lerp(_t.subVectors(B.at, this.o), k); _c.subVectors(_t, this.lb);
    // (the front hand whipped away to the side, and the back one's hardly moved: you're letting go)
    if (b && B.seen && gone < 0.05 && this.hit <= 0 && _c.addScaledVector(D, -_c.dot(D)).length() > 0.15) { b.pulse(0.15, 12); this.part(); this.W.stop(); return; }
    // (or the other way about: the cue's whipped off to the side and the front hand's stopped where it was. It's not holding it, only near it)
    if (b && A.seen && B.seen && wide > 0.15 && !this.armed && this.lb.distanceTo(_t.subVectors(B.at, this.o)) < 0.05) { this.part(); this.W.stop(); return; }
    if (!A.seen || b && (!B.seen || still) || this.asking || this.carry || this.t - this.takenT < 0.4) { this.W.stop(); return; }      // (both hands on it, and the back one's hardly moving: that's aiming, or the front one's leaving)
    if (!b) _d.set(0, 0, -1).applyQuaternion(h.ctrl.quaternion); else if (b.isHand || h.isHand) _d.subVectors(b.pos, h.pos).applyQuaternion(_q.copy(this.p.rig.quaternion).invert()).normalize(); else _d.subVectors(b.grip.position, h.grip.position).normalize();
    if (this.W.update(dt, h, _d, b)) { this.swung = 0.3; this.swungT = this.t; this.armed = false; if (this.on) { this.fresh(); this.T.cue.t = 0; this.S.aiming = false; } } }
  // how far a spot is off to the side of the shot
  astray(b) { const T = this.T, S = this.S; return Math.abs((b.x - T.x[WHITE]) * S.nz - (b.z - T.z[WHITE]) * S.nx); }

  // ---------------------------------------------------------------- the aim: the line between your hands, and through the middle of the white
  aim(dt, A, B) {
    const T = this.T, S = this.S, a = A.at, b = B.at, was = this.on, wx = T.x[WHITE] - a.x, wz = T.z[WHITE] - a.z, dx = b.x - a.x, dz = b.z - a.z, sep = Math.hypot(dx, dz), wd = Math.hypot(wx, wz); this.on = false; if (!this.mine || this.hit > 0.15 || this.swung > 0 || sep < 0.12) return;
    const along = (wx * dx + wz * dz) / sep, miss = Math.abs(wx * dz - wz * dx) / sep, near = (0.12 + 0.08 * Math.max(0, along - sep)) * (was ? 1.6 : 1), yl = Math.atan2(dx, dz), yw = Math.atan2(wx, wz), want = wrap(yw + wrap(yl - yw) * 0.55); if (!(along > Math.max(0.22, sep - 0.3) && along < 2.4 && a.y < BED + 0.95 && a.y > BED - 0.35)) return; if (this.locked ? Math.abs(this.yaw0) > 0.6 || miss > near * 2 : miss > near) return; this.on = true;
    if (!was) { this.raw = this.want = want; this.veer = 0; this.off = S.help(want, 2.2, 0.02); this.locked = false; this.yaw0 = 0; S.aim(this.raw + this.off); T.cue.t = 0; this.moved0(); this.h.pulse(0.12, 10); return; }
    // pulling back: it holds the line it had. Still again, drawn back, it can be put right by a bit more or less, from where it was
    const sp = this.quick; if (this.locked && sp > 0.07) { this.yaw0 = wrap(want - this.raw); this.want = want; this.veer = 0; return; }
    // (steady while your hands are only trembling, there at once when they're really going somewhere: a tremble goes both ways, so it comes to nothing over a tenth of a second)
    this.veer += (wrap(want - this.want) / dt - this.veer) * easy(dt, 9); this.want = want; const d = wrap(want - this.yaw0 - this.raw), rate = (2.4 + 11 * clamp(Math.abs(this.veer) / 0.055 - 0.25, 0, 1) + Math.min(40, (d / 0.045) ** 2 * 24)) * (this.locked ? 0.6 : 1); this.raw = wrap(this.raw + d * easy(dt, rate)); const q = S.help(this.raw, 2.2, 0.02); this.off += (q - this.off) * easy(dt, 10); S.aim(this.raw + this.off); }

  // ---------------------------------------------------------------- the pull
  moved0() { const i = this.h === this.p.hands[0] ? 0 : 1, a = this.R[i].at, b = this.R[1 - i].at; this.a0.subVectors(a, this.o); this.d0.subVectors(b, a); this.pull = this.k = 0; this.locked = false; this.top = 0; this.tick = 0; this.quick = 0; this.yaw0 = 0; for (const H of this.hist) { H.t = -9; H.p = 0; } }
  draw(dt, A, B) {
    const S = this.S, T = this.T, nx = S.nx, nz = S.nz; this.ao.subVectors(A.at, this.o); this.ab.subVectors(B.at, A.at); if (this.go.on) return;
    // (walked or turned with the stick, or the hand's gone out of sight and come back somewhere else: whatever was pulled doesn't count)
    if (this.o.distanceToSquared(this.o1) > 2.5e-5) this.walked = 0.2; if ((this.walked -= dt) > 0) { this.armed = false; this.onT = 0; this.moved0(); return; }
    const back = (this.a0.x - this.ao.x) * nx + (this.a0.z - this.ao.z) * nz, apart = (this.ab.x - this.d0.x) * nx + (this.ab.z - this.d0.z) * nz, u = Math.min(back, apart); this.pull += (clamp(u, -0.05, 0.4) - this.pull) * easy(dt, 28);      // (a shake of the hand isn't a pull)
    this.k = clamp((this.pull - SLACK) / (FULL - SLACK), 0, 1);
    const H = this.hist, n = this.hi = (this.hi + 1) % 16, e = H[n], o = H[(n + 13) % 16]; e.t = this.t; e.p = this.pull; e.u = back; e.yaw = S.yaw; const su = o.t > 0 && this.t > o.t ? (o.u - back) / (this.t - o.t) : 0; this.quick = Math.abs(su); this.su = su; this.top = Math.max(this.top * (1 - dt * 0.2), this.pull);
    if (!this.locked && this.armed && this.pull > 0.02) this.locked = true; else if (this.locked && this.pull < 0.008) { this.locked = false; this.yaw0 = 0; }
    // (where the pull's counted from comes along after your hand while there's no button held, or you've only the grip held and nothing's pulled yet)
    if (!this.locked) { const q = easy(dt, this.armed ? (this.btn === 'sq' ? 1 : 0.35) : 1.6); this.a0.lerp(this.ao, q); this.d0.lerp(this.ab, q); if (u < 0) { const j = easy(dt, 14); this.a0.x += (this.ao.x - this.a0.x) * j; this.a0.z += (this.ao.z - this.a0.z) * j; this.d0.lerp(this.ab, j); } }
    if (!this.armed) return; const st = Math.floor(this.k * 10); if (st > this.tick) this.h.pulse(0.08 + this.k * 0.22, 12); this.tick = st;
    // pushed right through, with the button still down: as hard as you pushed
    if (this.top > 0.07 && this.pull < 0.015 && su > 0.45) { this.armed = false; this.start(clamp(su * 1.75, 0.45, 7.2), 0.004, 0.02); } }
  // let go: at what it was pulled to (the most of the last tenth of a second or so, as your hand's off forwards already), along the line it had just before your finger moved
  fire() {
    const S = this.S; let p = 0, y = S.yaw, yt = 9, su = 0; for (const H of this.hist) { const ago = this.t - H.t; if (ago < 0.16) p = Math.max(p, H.p); if (ago > 0.05 && ago < 0.13 && ago < yt) { yt = ago; y = H.yaw; } } const k = clamp((p - SLACK) / (FULL - SLACK), 0, 1); if (p < SLACK + 0.006 || this.pull < p * 0.25 && this.su < 0.3) { this.moved0(); return; }
    S.aim(y); su = this.su > 0.9 ? Math.min(7.2, this.su * 1.75) : 0; this.start(Math.max(speed(k), su), REST + Math.max(0, this.pull), 0.05 + 0.035 * (1 - k)); }
  start(v, from, T) { const G = this.go; G.on = true; G.t = 0; G.v = v; G.from = from; G.T = T; }
  drive(dt, A) {
    const G = this.go, S = this.S, B = this.R[1 - A.i]; G.t += dt; const f = Math.min(1, G.t / G.T); this.behind(G.from * (1 - f * f), A.at, 1, dt); this.show(A, B, dt); if (f < 1) { this.lo.v = G.v; this.lo.pow = -1; this.lo.ring = false; S.lines(this.lo); return; } this.fresh(); S.marks.off(); S.aiming = false; if (!S.play(G.v)) return; this.hit = 0.55; this.h.pulse(Math.min(1, 0.35 + G.v * 0.11), 45); if (this.b) this.b.pulse(0.25, 25); if (this.n < 3) this.n = told(3); }

  // ---------------------------------------------------------------- where the cue is
  // behind the white, its tip that far off it, up over the cushion and no steeper than it has to be: near enough through your back hand's height
  behind(back, hand, k, dt) {
    const T = this.T, S = this.S, c = T.cue, L = T.lie(S.nx, S.nz, back, S.spin, LIE); _t.copy(L.at).addScaledVector(L.dir, LONG); const e0 = Math.asin(-L.dir.y), f = Math.max(0.2, (_t.x - hand.x) * S.nx + (_t.z - hand.z) * S.nz), flat = Math.tan(e0) * f, up = hand.y - _t.y - flat, e = clamp(Math.atan2(flat + Math.max(0, up - Math.min(0.13, up * 0.55)), f), e0, 0.8); this.el += (e - this.el) * (k >= 1 ? easy(dt, 40) : easy(dt, 16)); const E = Math.max(e0, this.el), q = Math.cos(E); this.len += (clamp((f / q + 0.16) / LONG, 1, 1.75) - this.len) * easy(dt, 12);
    L.dir.set(S.nx * q, -Math.sin(E), S.nz * q); L.at.copy(_t).addScaledVector(L.dir, -LONG * this.len); c.at.lerp(L.at, k); c.dir.lerp(L.dir, k).normalize(); c.len = this.len; T.setCue(); }
  // just carrying it: along the way your hand points, or between your two hands; stood on its end out of your way while there's a card to press; its tip never through the cloth
  carryIt(dt, A, B) {
    const T = this.T, c = T.cue, k = c.t < 0.3 ? easy(dt, 15) : easy(dt, 34), a = A.at; if (this.b) _d.subVectors(B.at, a).normalize(); else if (this.asking) _d.set(A.d.x * 0.12, 1, A.d.z * 0.12).normalize(); else _d.copy(A.d);
    c.dir.lerp(_d, k); if (c.dir.lengthSq() < 0.01) c.dir.copy(_d); c.dir.normalize(); this.len += (1 - this.len) * easy(dt, 10); c.len = this.len; const g = this.asking && !this.b ? 0.75 : GRIP; _t.copy(a).addScaledVector(c.dir, -g); c.at.lerp(_t, c.t < 0.3 ? k : 1); _t.copy(c.at).addScaledVector(c.dir, LONG * c.len);
    if (Math.abs(_t.x) < HA + 0.1 && Math.abs(_t.z) < HB + 0.1 && _t.y < RAIL + 0.02) { _t.y = RAIL + 0.02; c.dir.subVectors(_t, c.at).normalize(); } T.setCue(); }

  // ---------------------------------------------------------------- your hands, seen on the cue: drawn a little over from where they really are, and turned to it
  show(A, B, dt) {
    const c = this.T.cue, L = LONG * c.len; if (A.h.ctrlHand && !A.h.isHand) { const s = clamp(_t.subVectors(A.at, c.at).dot(c.dir), 0.06, L * 0.75); _c.copy(c.at).addScaledVector(c.dir, s); this.turnOut(_c, _y.copy(c.dir)); this.grip(A, _c, THUMB, _y, HOLE, dt); }
    if (this.b && B.h.ctrlHand && !B.h.isHand) { const s = clamp(_t.subVectors(B.at, c.at).dot(c.dir), 0.35, L - (this.on || this.hit > 0 ? 0.13 : 0.06)), left = B.h.handedness === 'left' ? 1 : 0; _c.copy(c.at).addScaledVector(c.dir, s); _c.y -= 0.004; this.turnOut(_c, _y.copy(c.dir)); this.rest(B, _c, _y, left, dt); } }
  turnOut(at, dir) { const g = this.T.group; at.x += POOL.x; at.z += POOL.z; g.localToWorld(at); dir.transformDirection(g.matrixWorld); }
  // a fist round it: the least turn that brings the hole through it along the cue
  grip(R, at, axis, dir, hole, dt) { const g = R.h.grip; g.getWorldQuaternion(_q); _q.invert(); _z.copy(dir).applyQuaternion(_q); const f = _z.dot(axis); R.back = R.back ? f < -0.6 : f < -0.88; if (R.back) _z.negate();      // (or the other way up, if that's how they've got hold of it)
    _q2.setFromUnitVectors(axis, _z); this.put(R, at, _q2, hole, dt); }
  // flat on the table, fingers to the white and the arm off to the side of the cue, which lies in the dip by the thumb
  rest(R, at, dir, left, dt) { const g = R.h.grip, s = left ? -1 : 1; g.getWorldQuaternion(_q); _q.invert(); _x.copy(dir); _x.y *= 0.35; _x.applyAxisAngle(UP, s * 0.2).normalize(); _z.set(0, -1, 0).addScaledVector(_x, _x.y).normalize();      // (_x: the fingers, _z: the palm)
    _a.crossVectors(_x, _z); _m.makeBasis(_x, _z, _a); _q2.setFromRotationMatrix(_m); const p = PALM[left]; _a.crossVectors(AHEAD, p); _m.makeBasis(AHEAD, p, _a); _m.transpose(); R.tq.setFromRotationMatrix(_m); _q2.multiply(R.tq).premultiply(_q); this.put(R, at, _q2, DIP[left], dt); }
  put(R, at, turn, hole, dt) { const h = R.h, r = h.ctrlHand.root; _b.copy(at); h.grip.worldToLocal(_b); _a.copy(hole).applyQuaternion(turn); _b.sub(_a); const l = _b.length(), far = l > 0.24 ? Math.max(0, 1 - (l - 0.24) / 0.12) : 1; R.shown += (far - R.shown) * easy(dt, 14); const k = R.shown; r.quaternion.identity().slerp(turn, k); r.position.copy(_b).multiplyScalar(k); R.was = true; }
  // (back as it was)
  bare(R, dt, now) { if (!R.was) return; const c = R.h && R.h.ctrlHand; R.shown = now ? 0 : R.shown * (1 - easy(dt, 14)); if (!c || R.shown < 0.02) { R.was = false; if (c) c.root.quaternion.identity(); return; } c.root.quaternion.slerp(_q.identity(), easy(dt, 14)); }

  // a bare hand among the balls, when there's no proper game on and no cue in your hands: whatever it touches is shoved out of its way
  shove() {
    const T = this.T; if (this.h || T.game || T.over || this.carry) return; for (const R of this.R) { const h = R.h, at = R.at, y = at.y - BED; if (!R.seen || !this.free(h) || y < -0.03 || y > 0.13 || Math.abs(at.x) > HA + 0.08 || Math.abs(at.z) > HB + 0.08) continue; T.turnIn(_c.copy(h.vel)); const S = T.sums;
      for (let k = 0; k < N; k++) { if (T.up[k] !== 2) continue; const r = k === WHITE ? POOL.white : POOL.ball, dx = T.x[k] - at.x, dz = T.z[k] - at.z, l = Math.hypot(dx, dz), W = 0.045 + r; if (l >= W || l < 1e-5) continue; const nx = dx / l, nz = dz / l, w = _c.x * nx + _c.z * nz; T.x[k] += nx * (W - l); T.z[k] += nz * (W - l); const go = Math.min(3, Math.max(w, 0) * 1.05 + 0.02), had = T.vx[k] * nx + T.vz[k] * nz; if (go > had) S.push(k, T.vx[k] + nx * (go - had), T.vz[k] + nz * (go - had)); S.apart(); T.dirty = true; if (w > 0.15) h.pulse(0.2, 15); } } }
}
