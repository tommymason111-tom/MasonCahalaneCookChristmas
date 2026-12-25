// THE TWELVE PRINCIPLES, LIVE: a thin layer laid over each family member's pose every frame, after everything else has
// posed them (the walk, a habit, a seat, a look) and before the body is placed (ragdoll.animate). It adds what a key pose
// or a walk cycle can't: the body's own weight and timing. The reasoning, the sources and the numbers are in
// docs/animation-principles.md; this is the short version.
//
//   FOLLOW-THROUGH AND OVERLAP (successive breaking of joints): the hips lead; the chest, then the head, then the upper
//     arms, then the forearms follow, each a little later and a little looser, on springs driven by how the body really
//     speeds up, slows down and turns. Stop walking and the chest carries on forward, the arms swing on past and settle;
//     turn and the arms trail, then overshoot and come back.
//   SLOW IN / SLOW OUT: every pose change goes through a critically damped spring (smoothPose below): it sets off with no
//     speed and arrives with none (an S-curve), never the old "jump at full speed, then slow down".
//   ANTICIPATION: before setting off the weight goes onto the standing leg and the body sinks a touch (the real
//     "anticipatory postural adjustment", ~0.2-0.45 s); before sitting the trunk hinges forward and the eyes go to the
//     seat; before getting up the trunk tips forward over the feet and only then do the hips leave the seat.
//   SECONDARY ACTION: breathing (a 40/60 in/out wave, faster and deeper after a walk, a breath taken before speaking),
//     blinks (driven onto eyelids if the rig ever has them: rigAdapter).
//   SQUASH AND STRETCH (realistic: never a limb): volume-preserving compression of the hips and chest when they land on a
//     seat (a small rebound after), the ribcage widening a percent or so on each breath, a flinch's hunch.
//   TIMING AND APPEAL: each person's own springs and tempo (TEMPO): Nan quick and bright, Jimmy loose and loping, Michael
//     careful (a longer wind-up, steadier arms), everyone's left and right a little different (no twins).
//
// COST: a few dozen scalar springs and a handful of quaternion multiplies a person; nothing allocated per frame. Bodies
// updated at half rate off-screen (main.js updateCast) just get a longer dt, which the implicit springs take in their stride.
import * as THREE from 'three';

const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _v = new THREE.Vector3();
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1);

// ---- springs: an implicit (backward Euler) damped spring, stable at any dt; x chases target T at natural frequency w
// (rad/s) with damping ratio z (1 = critically damped: no overshoot; < 1: overshoots and settles = follow-through) ----
// s: a Float32Array [x, v]
export function spring(s, T, w, z, dt) {
  if (dt <= 0) return s[0];
  const v = (s[1] - dt * w * w * (s[0] - T)) / (1 + 2 * z * w * dt + w * w * dt * dt);
  s[1] = v; s[0] += v * dt; return s[0];
}
const S = () => new Float32Array(2);
export const JAW_MAX = 0.4;      // (the most the jaw is ever opened: see Motion.face)
// a quaternion on a critically damped spring (angular velocity kept as a vector): slow in and slow out for a whole joint
const _dq = new THREE.Quaternion();
export function qspring(q, vel, target, w, dt) {
  if (dt <= 0) return;
  _dq.copy(q).invert().premultiply(target);            // the rotation still to go (world-ish frame): target * q^-1
  if (_dq.w < 0) { _dq.x = -_dq.x; _dq.y = -_dq.y; _dq.z = -_dq.z; _dq.w = -_dq.w; }
  const sh = Math.sqrt(_dq.x * _dq.x + _dq.y * _dq.y + _dq.z * _dq.z), ang = 2 * Math.atan2(sh, _dq.w);
  const k = sh > 1e-7 ? ang / sh : 2;                   // (axis * angle)
  const ex = _dq.x * k, ey = _dq.y * k, ez = _dq.z * k, den = 1 + 2 * w * dt + w * w * dt * dt;
  vel.x = (vel.x + dt * w * w * ex) / den; vel.y = (vel.y + dt * w * w * ey) / den; vel.z = (vel.z + dt * w * w * ez) / den;
  const a = Math.hypot(vel.x, vel.y, vel.z) * dt; if (a < 1e-9) return;
  const s = Math.sin(a / 2) / (a / dt);
  _dq.set(vel.x * s, vel.y * s, vel.z * s, Math.cos(a / 2)); q.premultiply(_dq).normalize();
}

// ---- each person's timing (the principle of TIMING, and APPEAL through it) ----
// f: all their springs' frequencies (x); antic: how long the wind-up before setting off takes (s); ov: how much the arms
// and head carry on past a stop or a turn; ex: how big their reactions are (EXAGGERATION, kept subtle); bpm: breaths a
// minute stood at rest (12-20 is normal for adults); lean: how far the trunk tips going into a step.
export const TEMPO = {
  joan:    { f: 1.25, antic: 0.16, ov: 0.85, ex: 1.2,  bpm: 17, lean: 1.1 },      // Nan: quick and bright, little steps, everything brisk
  jimmy:   { f: 0.82, antic: 0.32, ov: 1.4,  ex: 0.95, bpm: 12, lean: 0.9 },      // Jimmy: tall and loose, long arms swinging on after him
  michael: { f: 0.9,  antic: 0.44, ov: 0.6,  ex: 0.9,  bpm: 14, lean: 0.7 },      // Michael: careful, a longer set-off (his wobble is gait.js's)
  paul:    { f: 1.05, antic: 0.24, ov: 1.1,  ex: 1.2,  bpm: 14, lean: 1.0 },
  karen:   { f: 1.12, antic: 0.2,  ov: 0.9,  ex: 1.05, bpm: 15, lean: 1.0 },
  lisa:    { f: 1.0,  antic: 0.24, ov: 1.0,  ex: 1.1,  bpm: 15, lean: 1.0 },
  charli:  { f: 1.06, antic: 0.22, ov: 1.05, ex: 1.15, bpm: 14, lean: 1.0 },
  sophie:  { f: 1.0,  antic: 0.22, ov: 1.0,  ex: 1.15, bpm: 14, lean: 1.0 },
  tommy:   { f: 1.0,  antic: 0.22, ov: 1.05, ex: 1.1,  bpm: 13, lean: 1.0 },
};
const BASE = { f: 1, antic: 0.24, ov: 1, ex: 1, bpm: 14, lean: 1 };
const ARMS = ['lArmL', 'lArmR'], FINGERS = ['index', 'mid', 'ring', 'pinky', 'thumb'], DRUM = ['pinky', 'ring', 'mid', 'index'], W = { index: 0, mid: 0, ring: 0, pinky: 0, thumb: 0 };
const F_IN = { pinky: 14, ring: 12, mid: 10.5, index: 9, thumb: 8 }, F_OUT = { index: 14, mid: 12, ring: 10.5, pinky: 9, thumb: 12 };
// (pointing: the index pushed straight (a touch past the scan's own relaxed bend) and the others tucked in, but not so far
//  that a coarser hand's knuckles crumple (past ~0.75; Paul's older, coarser scan from ~0.6, so his go to 0.55);
//  the thumb over the middle finger. The scans' fingers rest bent, so straight is about -0.4)
const DRUM_D = 4.4;      // (a bout of Nan's drumming, seconds: the hand up (~0.6 s), the fingers going, the hand down)
const G_POINT = { index: -0.4, mid: 0.68, ring: 0.72, pinky: 0.74, thumb: 0.55 }, G_OPEN = { index: 0, mid: 0.02, ring: 0.04, pinky: 0.06, thumb: 0 }, G_FLAT = { index: 0.05, mid: 0.05, ring: 0.06, pinky: 0.07, thumb: 0.08 };
const hash = (s) => { let h = 7; for (const ch of String(s || 'x')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

// ---- the breath's shape: in over 40% of the breath (eased), out over 60% (passive, longer) ----
function breathWave(ph) { return ph < 0.4 ? 0.5 - 0.5 * Math.cos(Math.PI * ph / 0.4) : 0.5 + 0.5 * Math.cos(Math.PI * (ph - 0.4) / 0.6); }

// ---- the rig: today's 11 bodies, or the denser skeleton (js/rig.js) when it's there ----
// This layer writes the same things either way: an extra turn for the chest, the head, each upper arm and forearm
// (r.pose), a scale for the chest and the hips (squash and stretch), and a blink. The fine rig works its spine (5 bones)
// and neck (3) out from the chest and head by itself, so the bend rolls up the back with nothing more from here; this
// layer then also drives its breath bone, jaw, cheeks and collarbones (Motion.face), and puts the squash on the parts
// just before the rig reads them (Motion.hookRig). Without a fine rig (procedural or rigid bodies, ?rig=0) it all goes
// on the 11 bodies. Eyelids: none yet on any rig (the blink is worked out and goes to r.rig.lids if one ever has them).
export function rigAdapter(r) {
  const R = r.rig || null, out = { spine: null, neck: null, breath: null, lids: null, chestBone: null, pelvisBone: null, ok: false };
  // js/rig.js (the fine rig): its own breath bone (params.breath), a jaw and cheeks (params.jaw, params.smile), and an
  // extra local turn per fine bone (pose[name]) used for the collarbones' shrug. Its fine bones are worked out from the
  // 11 parts inside ragdoll.sync() (rig.update), so the squash goes on the parts just before that (Motion.rigPre).
  if (R && R.params && R.pose && R.spec) {
    out.fine = R; out.breath = null; out.lids = R.lids || null;
    const cl = (nm) => { const b = R.spec.bones && R.spec.bones.find(o => o.name === nm); return b ? { q: new THREE.Quaternion(), sg: (b.R && b.R.x < 0) ? -1 : 1 } : null;      /* (+z lifts the left shoulder, -z the right: rig.md) */ };
    out.clav = [cl('clavicleL'), cl('clavicleR')];
  } else if (R) {      // (duck-typed on purpose: whichever of these the rig provides gets used)
    out.spine = Array.isArray(R.spine) && R.spine.length ? R.spine : null;
    out.neck = R.neck || null; out.breath = R.breath || R.chestBreath || null; out.lids = R.lids || R.eyelids || null;
  }
  if (r.bones && r.list && r.parts) {
    const ci = r.list.indexOf(r.parts.chest), pi = r.list.indexOf(r.parts.pelvis);
    out.chestBone = ci >= 0 ? r.bones[ci] : null; out.pelvisBone = pi >= 0 ? r.bones[pi] : null;
  }
  out.ok = !!(out.chestBone || out.breath || out.fine); out.mesh = r.mesh; out.bonesRef = r.bones;
  return out;
}

export class Motion {
  constructor(c) {
    this.c = c; const id = c.id, T = TEMPO[id] || BASE, h = hash(id); this.T = T;
    // (pendulum timing scales with size: a taller body's arms and trunk swing slower, sqrt(g / L))
    const r = c.rag, hk = Math.sqrt(1.68 / Math.max(1.2, r.height || 1.68));
    this.fk = T.f * hk;
    // NO TWINS: the left and right arms' springs a few percent apart (so the two arms never move in step), and each
    // person's own small rest asymmetry (one arm a touch forward, one elbow a touch more bent)
    this.armW = [1 + ((h % 9) - 4) * 0.012 + 0.04, 1 - ((h >> 4) % 9 - 4) * 0.012 - 0.04];
    this.asym = { fwd: -(0.035 + ((h >> 8) % 6) * 0.006), elb: -(0.03 + ((h >> 12) % 6) * 0.008),      // (the right hand, the one most people favour, carried a touch further forward and its elbow a touch more bent: how much is their own)
      side: (h >> 16) & 1 ? 1 : -1 };
    // the springs
    this.chP = S(); this.chY = S(); this.chR = S(); this.hdP = S(); this.hdY = S(); this.hdR = S();
    this.arP = [S(), S()]; this.faP = [S(), S()]; this.arY = [S(), S()]; this.arR = [S(), S()];
    this.sq = S(); this.blinkS = S();
    // what the body's doing, measured from where it really goes (so it works whatever moved it: walking, a glide into a
    // seat, a shove)
    this.px = NaN; this.pz = 0; this.pyaw = 0; this.vf = 0; this.vl = 0; this.af = 0; this.al = 0; this.afSlow = 0; this.alSlow = 0; this.wy = 0; this.ay = 0;
    // breathing: each their own rate and phase
    this.bph = (h % 1000) / 1000; this.bpmK = 1 + ((h >> 5) % 7 - 3) * 0.02; this.exert = 0; this.b = 0; this.lastSpeak = 0;
    this.blinkT = 1 + (h % 30) / 10; this.blink = 0; this.blinkU = -1;
    // the fingers (a re-cut hand: each finger and the thumb its own): where each is now, per hand, and each person's own
    // relaxed hand (each finger a little different, left and right not the same)
    this.fv = { lArmL: null, lArmR: null }; this.fOff = {};
    for (const n of ['lArmL', 'lArmR']) { let k = hash(id + n); const o = {}; for (const f of FINGERS) { o[f] = ((k % 11) - 5) * 0.01; k = (k * 1103515245 + 12345) >>> 0; } this.fOff[n] = o; }
    this.drumT = 8 + (h % 9); this.drumU = -1; this.drumA = S(); this.fidT = 0;
    this.anticT = -1; this.anticD = 0; this.anticSide = 1;
    this.sitT = -1; this.sitKind = null; this.sitHold = 0;
    this.rig = null; this.rigFor = null; this.rigRan = false;
    // the face and shoulders (only with the fine rig): the jaw (talking, chewing, a yawn, a laugh), the smile, a shrug
    this.jawS = S(); this.smS = S(); this.shr = S(); this.chewT = 0; this.fedN = -1; this.happyT = 0; this.jawT = 0;
    this.stat = { antic: 0, sq: 0, breath: 0 };      // (for the tests: the last anticipation, the biggest squash, the breath)
  }

  // ---- ANTICIPATION before a walk: Character.goTo starts it from stood still; true while it's still winding up (the feet
  // stay planted: the walk waits) ----
  startSetOff(dirYaw) {
    const c = this.c, r = c.rag; if (c.seated || r.mode !== 'anim') return;
    this.anticT = 0; this.anticD = this.T.antic * (0.85 + Math.random() * 0.3);
    // (the weight goes over the foot that stays down: the one away from where they're heading, else their own habit)
    const rel = dirYaw == null ? 0 : wrap(dirYaw - r.yaw); this.anticSide = Math.abs(rel) > 0.25 ? (rel > 0 ? -1 : 1) : this.asym.side;
    this.stat.antic = this.anticD;
  }
  holding() { return this.anticT >= 0 && this.anticT < this.anticD; }

  // ---- SITTING DOWN / GETTING UP (squad.js afterPose tells us when it starts) ----
  sitChange(sat) { this.sitT = 0; this.sitKind = sat ? 'down' : 'up'; this.sitLanded = false; }

  // ---- a REACTION: kick the body's squash spring (+ = squashed: a flinch, a hunch; - = stretched: a jump) ----
  kick(v) { this.sq[1] += v * this.T.ex; this.shr[1] += 3.2 * v * this.T.ex; }      // (and the shoulders come up: a hunch of 1-2 cm)
  // ---- chewing (Nan's chocolate, anything she's fed) ----
  chew(sec) { this.chewT = Math.max(this.chewT, sec); }

  // ================= every frame, after the pose, before the body is placed =================
  pose(dt) {
    const c = this.c, r = c.rag, P = r.pose; if (!P || r.mode === 'ragdoll' || c.down) { this.px = NaN; return; }
    const fk = this.fk, ov = this.T.ov;
    // ---- what the body's really doing (in its own frame: forward, sideways, turning) ----
    const x = r.root.x, z = r.root.z, yaw = r.yaw;
    if (this.px !== this.px || dt <= 0 || Math.hypot(x - this.px, z - this.pz) > 0.6) { this.px = x; this.pz = z; this.pyaw = yaw; this.vf = this.vl = this.af = this.al = this.wy = this.ay = 0; }
    else {
      const sn = Math.sin(yaw), cs = Math.cos(yaw), dx = (x - this.px) / dt, dz = (z - this.pz) / dt;
      const vf = dx * sn + dz * cs, vl = dx * cs - dz * sn, wy = clamp(wrap(yaw - this.pyaw) / dt, -8, 8);
      const kv = 1 - Math.exp(-dt / 0.06), ka = 1 - Math.exp(-dt / 0.08);
      const nvf = this.vf + (vf - this.vf) * kv, nvl = this.vl + (vl - this.vl) * kv, nwy = this.wy + (wy - this.wy) * kv;
      this.af += (clamp((nvf - this.vf) / dt, -8, 8) - this.af) * ka; this.al += (clamp((nvl - this.vl) / dt + nvf * nwy, -8, 8) - this.al) * ka;      // (sideways: the turn's pull outward too, v·ω)
      this.ay += (clamp((nwy - this.wy) / dt, -40, 40) - this.ay) * ka;
      this.vf = nvf; this.vl = nvl; this.wy = nwy; this.px = x; this.pz = z; this.pyaw = yaw;
    }
    // (only the CHANGES of speed swing things on: a steady walk's lean is the walk's own (gait.js); a speed-up or a stop
    // swings the chest and arms, which then settle back)
    const ks = 1 - Math.exp(-dt / 0.45); this.afSlow += (this.af - this.afSlow) * ks; this.alSlow += (this.al - this.alSlow) * ks;
    const glide = c.glide ? 0.35 : 1, aF = (this.af - this.afSlow) * glide, aL = (this.al - this.alSlow) * glide, aY = this.ay * glide;
    const walking = c.state === 'walk', sat = !!c.seated;

    // ---- ANTICIPATION: setting off ----
    let anticP = 0, anticSway = 0, anticBob = 0, anticHead = 0;
    if (this.anticT >= 0) {
      this.anticT += dt; const u = this.anticT / Math.max(0.05, this.anticD);
      if (u >= 1.6 || sat) this.anticT = -1;
      else { const kH = r.height / 1.68, inn = Math.sin(Math.PI * Math.min(1, u)) ** 1.5;
        // weight across onto the foot that stays down and a little sink (knees soften); the trunk rocks back a touch, then
        // tips forward into the first step as the wind-up lets go (u 0.7..1.6)
        anticSway = this.anticSide * 0.028 * kH * inn; anticBob = -0.014 * kH * inn;
        anticP = -0.045 * inn + 0.07 * this.T.lean * Math.max(0, Math.sin(Math.PI * clamp((u - 0.7) / 0.9, 0, 1)));
        anticHead = 0.05 * inn; }
    }
    // ---- ANTICIPATION and SQUASH: sitting down / getting up ----
    let sitP = 0, sitHead = 0;
    if (this.sitT >= 0) {
      this.sitT += dt; const u = this.sitT;
      if (this.sitKind === 'down') {      // the trunk hinges forward as the hips go down and back, the eyes on the seat; sat, it comes back up and the hips squash
        sitP = 0.32 * Math.sin(Math.PI * clamp(u / 0.85, 0, 1)); sitHead = 0.28 * Math.max(0, 1 - u / 0.5);
        if (!this.sitLanded && u > 0.42) { this.sitLanded = true; this.sq[1] += 0.55 * this.T.ex; }
        if (u > 1.2) this.sitT = -1;
      } else {      // flexion-momentum first (the trunk forward over the feet), then up; a small stretch as they straighten
        sitP = 0.42 * Math.sin(Math.PI * clamp(u / 0.95, 0, 1)) ** 0.8;
        if (!this.sitLanded && u > 0.7) { this.sitLanded = true; this.sq[1] -= 0.3; }
        if (u > 1.2) this.sitT = -1;
      }
    }

    // ---- FOLLOW-THROUGH AND OVERLAPPING ACTION: hips -> chest -> head -> upper arms -> forearms ----
    // (each a damped spring on the one before it, every link slower and looser than the last; ~a quarter of a second
    // apart from the hips to the hands. Gains in radians per m/s^2 of change of speed)
    const wC = 10 * fk, wH = 8 * fk, wA = 5.6 * fk, wF = 7.5 * fk;
    const chP = spring(this.chP, clamp(-0.02 * aF * ov, -0.12, 0.12), wC, 0.42, dt);
    const chY = spring(this.chY, clamp(0.06 * this.wy, -0.12, 0.12) + clamp(-0.004 * aY * ov, -0.08, 0.08), wC, 0.55, dt);      // (the trunk turns a touch ahead of the hips, and its weight lags a sudden turn)
    const chR = spring(this.chR, clamp(0.012 * aL * ov, -0.08, 0.08), wC, 0.45, dt);
    const hdP = spring(this.hdP, 0.55 * chP, wH, 0.5, dt);
    const hdR = spring(this.hdR, 0.5 * chR, wH, 0.5, dt);
    // ---- SECONDARY: breathing ----
    const spd = Math.hypot(this.vf, this.vl); this.exert = clamp(this.exert + (spd > 0.5 ? spd * 0.05 : -0.04) * dt, 0, 1);
    if (c.speakT > 0 && this.lastSpeak <= 0 && this.bph > 0.55) this.bph = 0;      // (a breath in before they speak)
    this.lastSpeak = c.speakT || 0;
    const bpm = this.T.bpm * this.bpmK * (1 + 0.55 * this.exert) * (walking ? 1.15 : 1);
    this.bph = (this.bph + dt * bpm / 60) % 1; const b = breathWave(this.bph), bAmp = (1 + 0.8 * this.exert) * (sat ? 0.8 : 1); this.b = b * bAmp; this.stat.breath = this.b;

    // ---- write it onto the pose ----
    const chestPitch = chP + anticP + sitP - 0.012 * this.b;      // (breathing in: the chest lifts and opens a touch)
    _q.setFromAxisAngle(_X, chestPitch); _q2.setFromAxisAngle(_Y, chY); _q.premultiply(_q2); _q2.setFromAxisAngle(_Z, chR); _q.premultiply(_q2);
    P.chest.premultiply(_q);
    // the head: carried on by the chest's swing (lagging), kept level against the breath, glancing down at a seat
    _q.setFromAxisAngle(_X, hdP + 0.5 * (anticP + sitP) * 0.6 + 0.008 * this.b + sitHead + anticHead); _q2.setFromAxisAngle(_Z, hdR); _q.premultiply(_q2);
    P.head.premultiply(_q);
    // the arms: upper arm on its spring, the forearm on the upper arm's (the whip), each side its own speed
    // Nan's drumming hand comes up to rest on her tummy (so it's seen, not lost against her dress), on a spring, and goes down after
    { const want = this.drumU >= 0 && this.drumU < DRUM_D - 0.55 ? 1 : 0; const a = clamp(spring(this.drumA, want, 7 * fk, 0.8, dt), 0, 1.05); if (a > 0.002 && this.drumSide) { const L = this.drumSide === 'lArmL', g = L ? 1 : -1, uN = L ? 'uArmL' : 'uArmR';
        _q.copy(P[uN]); r.aim(uN, g * 0.2, -0.93, 0.32); P[uN].copy(_q.slerp(P[uN], a));
        _q.copy(P[this.drumSide]); r.aim(this.drumSide, -g * 0.72, -0.05, 0.7); P[this.drumSide].copy(_q.slerp(P[this.drumSide], a)); } }
    const stickR = c.stick && c.stick.mode === 'hand', busy = c.habit && (c.habit.kind === 'hug' || c.habit.kind === 'cuddle');
    for (let i = 0; i < 2; i++) {
      const S2 = i === 0 ? 'L' : 'R', sg = i === 0 ? 1 : -1, wa = wA * this.armW[i];
      const ap = spring(this.arP[i], clamp(-0.05 * aF * ov, -0.3, 0.3) + (walking ? 0 : 0.6 * anticP), wa, 0.3, dt);      // (+ = the hand goes forward)
      const fp = spring(this.faP[i], 1.3 * ap, wF * this.armW[i], 0.35, dt);
      const ay = spring(this.arY[i], clamp(-0.012 * aY * ov, -0.25, 0.25), wa, 0.3, dt);      // (turning: the arms trail, then swing past)
      const ar = spring(this.arR[i], clamp(-0.03 * aL * ov, -0.2, 0.2), wa, 0.32, dt);        // (the pull out of a turn: both arms swing to the outside)
      if (sat || busy || (stickR && i === (c.stick.sw > 0.5 ? 0 : 1))) continue;
      if (Math.abs(ap) + Math.abs(fp) + Math.abs(ay) + Math.abs(ar) < 1e-4) continue;
      // (a hanging arm's forward swing is a turn about the body's left-right axis at the shoulder; - about +X takes it forward)
      _q.setFromAxisAngle(_X, -ap); _q2.setFromAxisAngle(_Y, ay); _q.premultiply(_q2); _q2.setFromAxisAngle(_Z, ar); _q.premultiply(_q2);
      P['uArm' + S2].premultiply(_q);
      _q3.setFromAxisAngle(_X, -fp); _q3.premultiply(_q2.setFromAxisAngle(_Y, ay * 1.2)); _q3.premultiply(_q2.setFromAxisAngle(_Z, ar * 1.15));
      P['lArm' + S2].premultiply(_q3);
      void sg;
    }
    // the weight onto the standing leg and the sink, during the set-off wind-up (gait.js re-solves the legs under it)
    if (anticSway || anticBob) { r.swayX = (r.swayX || 0) + anticSway; r.bob += anticBob; }
    // ---- squash spring (sits, stands, flinches): settles with a little rebound ----
    spring(this.sq, 0, 15 * fk, 0.32, dt); this.sq[0] = clamp(this.sq[0], -0.06, 0.08); this.stat.sq = Math.max(this.stat.sq, Math.abs(this.sq[0]));
    // ---- the fingers (SECONDARY ACTION, FOLLOW-THROUGH, SOLID POSING in the hands) ----
    this.fingers(dt);
    // ---- blinks: ~10-20 a minute, closing fast (~75 ms) and opening slower (~150 ms), and one with most big head turns ----
    this.blinkT -= dt; if (this.blinkT <= 0 || (Math.abs(this.wy) > 1.6 && this.blinkU < 0 && Math.random() < dt * 4)) { this.blinkU = 0; this.blinkT = 2 + Math.random() * 4.5; }
    if (this.blinkU >= 0) { this.blinkU += dt; const u = this.blinkU; this.blink = u < 0.075 ? u / 0.075 : u < 0.11 ? 1 : Math.max(0, 1 - (u - 0.11) / 0.15); if (u > 0.26) { this.blinkU = -1; this.blink = 0; } }
  }

  // ================= after the body's placed (ragdoll.sync): the volume-preserving squash on the bones =================
  skin() {
    const c = this.c, r = c.rag; if (!r.bones || r.mode === 'ragdoll') return;
    if (this.rigFor !== r.bones) { this.rig = rigAdapter(r); this.rigFor = r.bones; }
    const R = this.rig; if (!R) return;
    if (R.fine) { this.hookRig(R.fine); if (this.rigRan) { this.rigRan = false; return; } }
    this.squashBones(R);
    if (R.fine) this.face(R, 1 / 60);
  }
  // (put this layer's squash on the parts just before the fine rig works its bones out from them, every time it does)
  hookRig(F) {
    if (F._motion === this) return;
    const me = this, up = F.update.bind(F); F._motion = this;
    F.update = function (dt = 1 / 60) { const r = me.c.rag; if (r && r.mode !== 'ragdoll' && me.rig && me.rig.fine === F) { me.squashBones(me.rig); me.face(me.rig, dt); me.rigRan = true; } else if (me.rig && me.rig.fine === F) { me.face(me.rig, dt); me.rigRan = true; } return up(dt); };
  }
  squashBones(R) {
    const r = this.c.rag; if (r.mode === 'ragdoll') return;
    // the ribcage on a breath: wider front-to-back (~1.2%) and side to side (~0.6%), a touch shorter, the volume the same;
    // and the squash spring: hips and chest shorter and wider together (sx * sy * sz = 1 always)
    const s = 0.012 * this.b, q = this.sq[0];
    if (R.breath && R.breath.scale) R.breath.scale.set(1 + 0.5 * s, 1 / ((1 + 0.5 * s) * (1 + s)), 1 + s);
    const cb = R.chestBone;
    const own = R.breath || R.fine;      // (a rig with its own breath bone breathes there: rig.params.breath, set in face())
    if (cb) { const ax = 1 + (own ? 0 : 0.5 * s) + 0.5 * q * 0.6, az = 1 + (own ? 0 : s) + 0.5 * q * 0.6; cb.scale.set(cb.scale.x * ax, cb.scale.y / (ax * az), cb.scale.z * az); }
    const pb = R.pelvisBone;
    if (pb && Math.abs(q) > 1e-4) { const w = 1 / Math.sqrt(1 - q); pb.scale.set(pb.scale.x * w, pb.scale.y * (1 - q), pb.scale.z * w); }
    // (the rig's eyelids, once it has them)
    if (R.lids && typeof R.lids.set === 'function') R.lids.set(this.blink);
  }

  // ================= the fingers and thumbs, on a re-cut hand (ragdoll.js handCut: handPose.index/.mid/.ring/.pinky/.thumb) ====
  // RELAXED (solid posing, appeal): never flat. A resting hand's fingers curl more from the index to the little finger, the
  //   thumb a little in, each person's and each hand's a touch different, drifting slowly (no two fingers, no two hands the
  //   same). They sit on top of whatever the hand's doing (the walk's curl as they speed up, Michael's fist round his stick).
  // FOLLOW-THROUGH: each finger on its own ease; closing, the little finger leads and the index follows; opening, the index
  //   goes first. (A grip's own fingers are habits.js gripArm's: the thumb closed round the far side of the prop.)
  // GESTURES: pointing (the index out, the others and the thumb tucked), a wave and a stretch (open), a clap (flat), a
  //   scratch (the fingertips going), talking (the fingers on the move a little).
  // NAN, IMPATIENT: she drums her fingers (little finger to index, a tap each ~70 ms) now and then when she's sat or stood
  //   about, and most of the time once she's getting hangry.
  fingers(dt) {
    const c = this.c, r = c.rag, AX = r.handAxes, HP = r.handPose; if (!AX || !HP || dt <= 0) return;
    if (c.emote && c.emote.active) return;
    const t = c.t || 0, h = c.habit, k = h ? h.kind : null, u = h ? (t - h.t0) / Math.max(0.1, h.dur) : 0;
    const hw = h ? clamp(Math.min(u, 1 - u) / 0.12, 0, 1) : 0, hwS = hw * hw * (3 - 2 * hw);
    // Nan's drumming
    let drum = null;
    if (c.id === 'joan' && c.state === 'idle' && (!h || k === 'sigh')) {
      const hg = typeof window !== 'undefined' && window.XM && window.XM.mode && window.XM.mode.hunger, imp = hg ? hg.v : 0;
      this.drumT -= dt * (imp > 0.5 ? 4 : 1);
      if (this.drumU < 0 && this.drumT <= 0) { this.drumU = 0; this.drumT = 10 + Math.random() * 18; this.drumSide = (HP.lArmL && !(HP.lArmL.heldF != null && r.frameNo - HP.lArmL.heldF < 3)) ? 'lArmL' : 'lArmR'; }
    } else if (this.drumU >= 0 && this.drumU < DRUM_D - 0.55) this.drumU = DRUM_D - 0.55;      // (anything else: she stops, finishing the roll, and the hand goes down)
    if (this.drumU >= 0) { this.drumU += dt; if (this.drumU > DRUM_D) this.drumU = -1; else drum = this.drumSide; }
    for (let i = 0; i < 2; i++) { const n = ARMS[i];
      const ax = AX[n], hp = HP[n]; if (!ax || !hp || !ax.f) continue;
      let fv = this.fv[n]; if (!fv) fv = this.fv[n] = { index: hp.curl, mid: hp.mid, ring: hp.curl, pinky: hp.curl, thumb: Math.min(0.6, 0.75 * hp.curl) };
      if ((hp.heldF != null && r.frameNo - hp.heldF < 3) || (hp.netF != null && r.frameNo - hp.netF < 3)) {      // (a grip: habits.js has them; follow it)
        fv.index = hp.index ?? hp.curl; fv.mid = hp.mid; fv.ring = hp.ring ?? hp.curl; fv.pinky = hp.pinky ?? hp.curl; fv.thumb = hp.thumb ?? Math.min(0.6, 0.75 * hp.curl); continue; }
      if (hp.opp) { hp.opp *= Math.max(0, 1 - dt * 6); if (Math.abs(hp.opp) < 1e-3) hp.opp = 0; }      // (a thumb brought across for a pinch goes back beside the hand)
      if (hp.swing) { hp.swing *= Math.max(0, 1 - dt * 6); if (hp.swing < 1e-3) hp.swing = 0; }
      const o = this.fOff[n], R = n === 'lArmR', base = hp.curl || 0, free = 1 - clamp(base, 0, 1);
      const dr = 0.03 * Math.sin(t * 0.37 + o.index * 300), dr2 = 0.03 * Math.sin(t * 0.29 + o.ring * 300);
      // the relaxed hand (the cascade fades as the hand closes into a fist)
      W.index = base + free * (0.17 + o.index + dr); W.mid = base + free * (0.23 + o.mid);
      W.ring = base + free * (0.28 + o.ring + dr2); W.pinky = base + free * (0.33 + o.pinky + dr2);
      W.thumb = Math.min(0.6, 0.75 * base) + free * (0.2 + o.thumb);
      // gestures
      let g = 0, gs = null;
      if (k === 'point' && R) { gs = G_POINT; g = hwS; }
      else if ((k === 'wave' && R) || k === 'stretch') { gs = G_OPEN; g = hwS; }
      else if (k === 'clap') { gs = G_FLAT; g = hwS; }
      if (gs) for (const f of FINGERS) { const gt = c.id === 'paul' && f !== 'index' ? Math.min(gs[f], 0.55) : gs[f]; W[f] += (gt - W[f]) * g; }
      if (k === 'scratch' && R) { const sc = 0.12 * hwS; W.index += 0.25 * hwS + sc * Math.sin(t * 15); W.mid += 0.25 * hwS + sc * Math.sin(t * 15 + 1); W.ring += 0.25 * hwS + sc * Math.sin(t * 15 + 2); }
      if (k === 'wave' && R) { const fl = 0.06 * hwS; W.index += fl * Math.sin(t * 9); W.mid += fl * Math.sin(t * 9 - 0.6); W.ring += fl * Math.sin(t * 9 - 1.2); W.pinky += fl * Math.sin(t * 9 - 1.8); }
      if (c.speakT > 0.3 && !h) { const sp = 0.07; W.index += sp * Math.sin(t * 2.3 + (R ? 0 : 2)); W.mid += sp * Math.sin(t * 2.3 + (R ? 0.5 : 2.5)); W.thumb += sp * Math.sin(t * 1.7 + (R ? 1 : 3)); }
      // Nan's fingers drumming: each lifts and comes down in turn, little finger first
      let fast = false;
      // (once the hand's on her tummy: the fingertips rest on it at 0.5 and each lifts ~0.45 clear, 1.7 rolls a second, each
      //  finger up for long enough to be seen from across the room)
      if (drum === n) { const u2 = this.drumU - 0.6, p = (Math.max(0, u2) * 1.7) % 1, on = clamp(Math.min(u2 / 0.3, (DRUM_D - 0.6 - this.drumU) / 0.3), 0, 1); fast = true;
        for (let i = 0; i < 4; i++) { const f = DRUM[i], d = (p - 0.12 - 0.12 * i) / 0.07, lift = Math.exp(-d * d); W[f] = W[f] * (1 - on) + on * (0.5 - 0.45 * lift); }
        W.thumb = W.thumb * (1 - on) + on * 0.25; }
      // each finger eased on its own (closing: little finger first; opening: the index first)
      // (written out one by one: asked for by a name that changes, each number came back wrapped up, eighty of them a picture)
      { const v = fv.index, w = W.index, rate = fast ? 40 : (w > v ? F_IN.index : F_OUT.index) * this.fk, kk = dt * rate / (1 + dt * rate); fv.index = v + (w - v) * kk; } { const v = fv.mid, w = W.mid, rate = fast ? 40 : (w > v ? F_IN.mid : F_OUT.mid) * this.fk, kk = dt * rate / (1 + dt * rate); fv.mid = v + (w - v) * kk; } { const v = fv.ring, w = W.ring, rate = fast ? 40 : (w > v ? F_IN.ring : F_OUT.ring) * this.fk, kk = dt * rate / (1 + dt * rate); fv.ring = v + (w - v) * kk; } { const v = fv.pinky, w = W.pinky, rate = fast ? 40 : (w > v ? F_IN.pinky : F_OUT.pinky) * this.fk, kk = dt * rate / (1 + dt * rate); fv.pinky = v + (w - v) * kk; } { const v = fv.thumb, w = W.thumb, rate = fast ? 40 : (w > v ? F_IN.thumb : F_OUT.thumb) * this.fk, kk = dt * rate / (1 + dt * rate); fv.thumb = v + (w - v) * kk; }
      hp.index = fv.index; hp.mid = fv.mid; hp.ring = fv.ring; hp.pinky = fv.pinky; if (ax.thumb) hp.thumb = fv.thumb;
    }
    this.stat.drum = drum ? 1 : 0;
  }

  // ================= the face and shoulders, on the fine rig (js/rig.js): SECONDARY ACTION, ANTICIPATION, APPEAL =========
  // jaw: talking (syllables ~4-5 a second in phrases, with pauses), chewing (~1.6 bites a second), a sip, a yawn, a laugh,
  //   an "ooh" while flung; smile: a resting warmth, more while talking, most in a laugh, a wave, a toast or just after
  //   she's fed (and none while Nan's hangry); breath: this layer's own breathing (each their own rate, 40/60 in and out,
  //   deeper after a walk, a breath in before a line) instead of the rig's automatic one; shoulders: a shrug (the
  //   collarbones) on a spring, kicked by a flinch or a startle (the hunch), shaking in a laugh, rising a touch after each
  //   breath in (the shoulders trail the chest), and dropping in Nan's sigh.
  face(R, dt) {
    const F = R.fine, c = this.c, r = c.rag, P = F.params; if (!P) return;
    dt = clamp(dt, 0, 0.1);
    const t = c.t || 0, h = c.habit, u = h ? (t - h.t0) / Math.max(0.1, h.dur) : 0, k = h ? h.kind : null, flung = r.mode === 'ragdoll';
    // (Feed Nan: she chews whatever she's given, and she's pleased with it)
    const hg = c.id === 'joan' && typeof window !== 'undefined' && window.XM && window.XM.mode && window.XM.mode.hunger;
    if (hg) { if (this.fedN >= 0 && hg.fed > this.fedN) { this.chew(2.6); this.happyT = 3; } this.fedN = hg.fed | 0; }
    if (k === 'choc' && u > 0.64 && u < 0.98) this.chew(0.4);
    if (h && h.chew) this.chew(0.4);
    if (k === 'nibble' && h.bite) { this.chew(1.4); this.happyT = Math.max(this.happyT, 2); }      // (a bite of what she's been given)
    this.chewT = Math.max(0, this.chewT - dt); this.happyT = Math.max(0, this.happyT - dt); this.jawT += dt;
    const ph = this.jawT;
    // (the jaw in rig units: 0 shut, 1 about 17 degrees; never past JAW_MAX. The shrug in radians about the inner end of
    // the collarbone: 0.1 lifts the top of the shoulder about 1.2 cm)
    let jaw = 0, smile = 0.08, shr = 0.018 * this.b;
    if (flung && !(c.neighbour && !(c.air > 0) && c.speakT > 0.25)) { jaw = 0.3; smile = 0; }      // (the neighbours have something to say from the floor: rude.js)
    else if (k === 'yawn') { jaw = 0.4 * Math.sin(Math.PI * clamp((u - 0.12) / 0.62, 0, 1)) ** 1.5; smile = 0; shr += 0.12 * jaw; }
    else if (k === 'laugh') { jaw = 0.2 + 0.07 * Math.sin(ph * 23); smile = 1; shr += 0.03 + 0.025 * Math.sin(ph * 23); }
    else if (this.chewT > 0) { jaw = 0.17 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2 * 1.6)); smile = 0.25; }
    else if (k === 'sip' || (k === 'nibble' && h.drink)) { jaw = 0.06 * (k === 'sip' ? (u > 0.38 && u < 0.56 ? 1 : 0) : h.tilt > 0.4 ? 1 : 0); }
    else if (h && h.whistle) { jaw = 0.05 + 0.02 * Math.sin(ph * 31); smile = 0; }      // (moves.js: lips pursed for a tune, a breath blown out, an ooh)
    else if (h && (h.puff > 0.05 || h.ooh > 0.05)) { jaw = 0.16 * Math.max(h.puff || 0, h.ooh || 0); smile = 0.05; shr += 0.05 * (h.ooh || 0); }
    else if (c.speakT > 0.25 && !(c.vo && c.vo.spoke && !c.vo.on) || (h && h.talk)) {      // (somebody with a voice stops when it does, not when the bubble goes. Syllables ~4.4 a second, each opening 0.15-0.3 (stressed ones wider), closing between; a short pause between phrases)
      const syl = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 * 4.4 + 0.8 * Math.sin(ph * 6.9)), acc = 0.5 + 0.5 * Math.sin(ph * 3.1 + 1.3 * Math.sin(ph * 1.7));
      const phrase = Math.sin(ph * 2.7 + this.bph) > -0.55 ? 1 : 0;
      jaw = syl * (0.15 + 0.15 * acc) * phrase; smile = 0.3;
    }
    if (k === 'wave' || k === 'cheers' || k === 'clap' || k === 'selfie' || k === 'hug' || k === 'cuddle' || this.happyT > 0) smile = Math.max(smile, 0.7);
    if (c.neighbour && (c.rage || c.cross || c.fistT > 0)) { smile = 0; jaw = Math.min(0.42, jaw * 1.4); }      // (nothing to smile about, and shouting it: rude.js)
    if (h && h.d.smile) smile = Math.max(smile, h.d.smile * Math.min(1, u * 6, (1 - u) * 6));
    if (h && h.shr) shr += h.shr;      // (gestures.js: a shrug)
    if (k === 'sigh') { smile = 0; shr -= 0.06 * Math.sin(Math.PI * clamp((u - 0.4) / 0.55, 0, 1)); }
    // (Nan's face with her hunger, kindly: a warm smile while she's content, just a little one when she's peckish, none once
    //  she's hangry till she's had something, and her shoulders a touch up and tight with it; her happy moves smile)
    if (hg) { const v = hg.v; if (v < 0.35) smile = Math.max(smile, 0.45); else if (v < 0.62) smile = Math.min(smile, 0.3); else { shr += 0.035; if (this.happyT <= 0) smile = 0; }
      if (k === 'nh_hum' || k === 'nh_content' || k === 'nh_yum' || k === 'nh_cheer') smile = Math.max(smile, 0.75); }
    // (the scans' mouths are closed: the rig's jaw moves the chin and lower lip, natural to about 0.5; JAW_MAX keeps it
    // under that, so talking never gapes)
    P.jaw = clamp(spring(this.jawS, jaw, 34, 0.85, dt), 0, JAW_MAX);
    P.smile = clamp(spring(this.smS, smile * this.T.ex, 7, 1, dt), 0, 1);
    P.breath = clamp(0.1 + 0.9 * this.b, 0, 1.5);
    const sh = clamp(spring(this.shr, shr, 14 * this.fk, 0.4, dt), -0.08, 0.16);      // (at most ~2 cm up, ~1 cm down)
    const L = R.clav && R.clav[0], Rt = R.clav && R.clav[1];
    if (Math.abs(sh) >= 1e-4) {
      if (L) { L.q.setFromAxisAngle(_Z, L.sg * sh); F.pose.clavicleL = L.q; }
      if (Rt) { Rt.q.setFromAxisAngle(_Z, Rt.sg * sh); F.pose.clavicleR = Rt.q; }
    } else { delete F.pose.clavicleL; delete F.pose.clavicleR; }
    this.stat.jaw = P.jaw; this.stat.smile = P.smile; this.stat.shrug = sh;
  }
}

// ---- SLOW IN / SLOW OUT for every pose change while stood or sat about (squad.js afterPose; was seating.js smoothPose, a
// one-sided ease that jumped off at full speed): each joint on a critically damped spring, so it sets off gently and
// arrives gently. rate: the old smoothing rate (1/s); the spring's natural frequency is set so it arrives in about the same
// time (w = 2.1 x rate: 63% of the way in the same ~1/rate). Legs on planted feet (gait.js) are left alone ----
const PARTS = ['pelvis', 'chest', 'uArmL', 'lArmL', 'uArmR', 'lArmR', 'uLegL', 'lLegL', 'uLegR', 'lLegR'];
// (walk: only the chest and arms are eased; the hips are the walk's own to the millimetre, or the feet couldn't reach where they're planted)
export function springPose(c, dt, rate, holdBob = false, walk = false) {
  const r = c.rag, M = c._spr || (c._spr = { q: {}, v: {}, bob: S(), sh: S(), init: false });
  if (!M.init) { M.init = true; M.bob[0] = r.bob; M.sh[0] = r.shiftZ || 0; }
  const w = 2.1 * rate * (c.motion ? Math.sqrt(c.motion.fk) : 1);
  // (no twins: the two arms a few percent apart in speed)
  const aw = c.motion ? c.motion.armW : null;
  for (const n of PARTS) { const p = r.pose[n]; if (!p) continue; let q = M.q[n];
    if (!q) { M.q[n] = p.clone(); M.v[n] = new THREE.Vector3(); continue; }
    if (c.gait && c.gait.owns(n) && (c.gait.draw > 0 || q.angleTo(p) < 0.15 || r.frameNo - (c.gait.resetAt ?? -99) > 12)) {      // (a leg on planted feet is the gait's: eased here, a quick step or a turn on the spot dragged the planted foot round with it. Only just after the feet are put back under them (sat down, got up) is the leg eased over)
    q.copy(p); M.v[n].set(0, 0, 0); continue; }
    if (walk && n === 'pelvis') { q.copy(p); M.v[n].set(0, 0, 0); continue; }
    const k = aw && n.endsWith('ArmL') ? aw[0] : aw && n.endsWith('ArmR') ? aw[1] : 1;
    qspring(q, M.v[n], p, w * k, dt); p.copy(q); }
  if (walk) { M.bob[0] = r.bob; M.bob[1] = 0; M.sh[0] = r.shiftZ || 0; M.sh[1] = 0; return; }
  r.bob = spring(M.bob, holdBob ? M.bob[0] : r.bob, w * 0.9, 1, dt);
  r.shiftZ = spring(M.sh, r.shiftZ || 0, w * 0.9, 1, dt);
}
export function resetSpringPose(c) { c._spr = null; }
