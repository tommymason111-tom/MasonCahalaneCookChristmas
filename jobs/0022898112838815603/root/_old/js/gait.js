// Locomotion for every body in the game (the squad, Tommy, punters, staff, other players, bots, your own body): standing,
// walking, jogging and sprinting, with starts, stops and turns, worked out from how people really move.
//
// It's the base layer: legs, hips and the trunk come from here every frame, and anything else (an emote, a seat, a
// punter's clip, a gun held up in Search & Destroy) can pose the arms, or the whole body, over the top of it.
//
// How it works
//  - One phase runs round a stride (0..1). The left foot lands at 0, the right at 0.5. Each foot is on the ground for the
//    first `duty` of its half of the cycle and in the air for the rest.
//  - A foot on the ground is LOCKED where it landed (in the world), and the leg reaches it with two-bone IK
//    (hip -> knee -> ankle), so nothing slides. It rolls heel -> flat -> ball the way a real foot does (the "three
//    rockers": the foot pivots on the heel after heel strike, the shin rolls over the flat foot, then the heel lifts and
//    it pivots on the ball until toe-off).
//  - A foot in the air swings from where it took off to where it will land. Where it lands is planned from the speed:
//    half a stance length ahead of where the hip will be, so the foot is under the body at mid-stance. Its path follows
//    the hip and knee angle curves of a real swing (so a sprint gets the heel kicked up behind and the knee driven high),
//    pinned to the exact take-off and landing spots.
//  - How fast the feet cycle (cadence) and how long they stay down (duty factor) come from tables of real speed data,
//    scaled for leg length (dynamic similarity), so a walk blends into a jog and a sprint with no pop.
//  - The pelvis bobs, drops on the swing side, twists with the legs and tilts forward with speed; the chest twists the
//    other way; the arms swing opposite to the legs with the elbows bending to ~90 degrees at a sprint; the body leans
//    into accelerations and round corners; the head stays level.
//  - Heavier bodies (a player's stage, a punter's gut) step shorter and quicker, plant their feet wider, swing their
//    legs and arms out round the belly, bounce and waddle more, and land with a thud that wobbles the belly.
//
//  - Everyone's walk is their own (c.walk, from family.js: WALK below says what each number does): how many steps, how the
//    hips and shoulders go, how the arms hang and how far the elbow and wrist trail behind them.
//
// Where the numbers come from (all turned into the tables below; nothing copied from any animation file)
//  - Walking joint angles over the gait cycle: D. A. Winter, "The Biomechanics and Motor Control of Human Gait" (1991)
//    and J. Perry & J. Burnfield, "Gait Analysis" (2010): hip ~30 deg flexed at heel strike, ~10 deg extended at
//    toe-off (~62% of the cycle), peak swing flexion ~33 deg at ~85%; knee ~15-20 deg loading flexion, ~40 deg at
//    toe-off, peak ~60-65 deg at ~73%; foot ~15-20 deg toe-up at heel strike, flat from ~15% to ~45% of stance.
//  - Running and sprinting: T. F. Novacheck, "The biomechanics of running", Gait & Posture 7 (1998); R. A. Mann &
//    J. Hagy, "Biomechanics of walking, running, and sprinting", Am J Sports Med 8 (1980) (swing hip flexion ~40 deg
//    jogging, ~60 running, ~80 sprinting; swing knee flexion ~90 jogging rising to ~125-130 sprinting; stance shrinking
//    from ~40% of the stride when jogging to under ~30% sprinting).
//  - Walk-run transition near Froude number 0.5 (~2.1 m/s for a 0.9 m leg) and ~135-140 steps/min (R. McN. Alexander;
//    Tudor-Locke et al. 2020); cadence ~100-120 steps/min walking, ~160-170 jogging, ~180-200 fast running.
//  - Vertical movement of the centre of mass: ~2% of body height walking (highest at mid-stance, the inverted
//    pendulum); 6-10 cm running (lowest at mid-stance, the spring); pelvis rotation ~4-5 deg and obliquity ~4-5 deg each
//    way walking, more running; thorax counter-rotating; arm swing ~20 deg each way walking with ~20-30 deg of elbow
//    bend, ~90 deg elbows running (Pontzer et al., "Control and function of arm swing in human walking and running",
//    J Exp Biol 2009).
//  - Procedural ideas: D. Rosen, "An Indie Approach to Procedural Animation" (GDC 2014, Overgrowth): few key poses,
//    stride driven by real ground speed, springs for weight; foot locking with two-bone IK and planned footholds as in
//    most procedural locomotion write-ups.
import * as THREE from 'three';
import { FLOOR } from './ragdoll.js';
import { seatFeet } from './seating.js';

const D = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const frac = (x) => x - Math.floor(x);
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const minJerk = (w) => w * w * w * (10 - 15 * w + 6 * w * w);       // (a foot in the air: sets off and arrives smoothly)

// ---- curves: [x, value, x, value, ...], a smooth curve through the points (flat at every peak and trough, so a peak in
// the data is a peak in the curve, never overshot) ----
function curve(pts, k = 1) {
  const n = pts.length / 2, xs = new Float64Array(n), ys = new Float64Array(n), ms = new Float64Array(n);
  for (let i = 0; i < n; i++) { xs[i] = pts[i * 2]; ys[i] = pts[i * 2 + 1] * k; }
  for (let i = 0; i < n; i++) {
    if (i === 0) ms[i] = (ys[1] - ys[0]) / (xs[1] - xs[0]);
    else if (i === n - 1) ms[i] = (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]);
    else { const a = (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]), b = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]); ms[i] = a * b <= 0 ? 0 : (ys[i + 1] - ys[i - 1]) / (xs[i + 1] - xs[i - 1]); }
  }
  return { xs, ys, ms, n };
}
export function ev(c, x) {
  const xs = c.xs, n = c.n; if (x <= xs[0]) return c.ys[0]; if (x >= xs[n - 1]) return c.ys[n - 1];
  let i = 0; while (x > xs[i + 1]) i++;
  const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * c.ys[i] + (t3 - 2 * t2 + t) * h * c.ms[i] + (-2 * t3 + 3 * t2) * c.ys[i + 1] + (t3 - t2) * h * c.ms[i + 1];
}
const tri = (w, r, s) => ({ w: curve(w, D), r: curve(r, D), s: curve(s, D) });
const ev3 = (t, x, run, spr) => ev(t.w, x) * (1 - run) + (ev(t.r, x) * (1 - spr) + ev(t.s, x) * spr) * run;
const mix3 = (w, r, s, run, spr) => w * (1 - run) + (r * (1 - spr) + s * spr) * run;

// ---- the tables ----
// Cadence (steps a minute) against speed (m/s, for a 0.9 m leg). Walking ~100-120, the walk-run change at ~2.1 m/s and
// ~135-140 steps/min, jogging ~160-170, fast running ~180-200.
export const CADENCE = curve([0, 70, 0.5, 82, 1.0, 100, 1.3, 110, 1.6, 119, 2.0, 132, 2.3, 150, 2.6, 157, 3.0, 162, 3.5, 168, 4.0, 173, 5.0, 182, 6.0, 192, 8.0, 230]);
// Duty factor (the part of a stride a foot is on the ground): ~0.6 walking (double support), dropping under 0.5 the moment
// it's a run (a flight phase), ~0.38 jogging, ~0.3 fast running.
export const DUTY = curve([0, 0.66, 1.0, 0.63, 1.6, 0.61, 2.05, 0.59, 2.3, 0.41, 3.0, 0.38, 4.0, 0.34, 5.0, 0.31, 6.5, 0.28]);
// Swing: hip flexion (+ = thigh forward) and knee flexion against swing progress (0 = toe-off, 1 = landing), in degrees.
// Walk: Winter / Perry (60-100% of the cycle). Run and sprint: Novacheck, Mann & Hagy.
const SW_HIP = tri([0, -5, 0.25, 10, 0.5, 25, 0.68, 33, 1, 30], [0, -12, 0.25, 12, 0.5, 40, 0.75, 56, 1, 42], [0, -20, 0.22, 16, 0.48, 64, 0.72, 80, 1, 48]);
const SW_KNEE = tri([0, 38, 0.15, 55, 0.32, 63, 0.5, 55, 0.75, 25, 1, 4], [0, 28, 0.2, 72, 0.42, 100, 0.68, 70, 0.88, 32, 1, 18], [0, 32, 0.18, 94, 0.4, 128, 0.62, 96, 0.85, 42, 1, 22]);
// Stance: the foot's pitch against the ground (+ = toes down) over stance (0 = landing, 1 = toe-off). A walk lands on the
// heel toes up (~18 deg), goes flat, peels off the ball; a jog lands nearer the middle of the foot; a sprint lands on the
// ball and the heel barely touches.
const ST_PITCH = tri([0, -20, 0.16, 0, 0.56, 0, 0.7, 4, 0.8, 13, 0.9, 34, 1, 60], [0, -8, 0.12, 0, 0.45, 0, 0.75, 14, 1, 32], [0, 7, 0.3, 2, 0.55, 7, 0.8, 24, 1, 44]);

// ---- a walk of your own ----  (c.walk: any of these; the rest as here. An ordinary, unhurried adult)
// cad: steps a minute (x) at the same speed (more = shorter, quicker steps). hip / twist: how much the hips drop and turn (x). sway: side to side (x).
// chest: how much the shoulders turn against the hips (x). roll: the shoulders rocking (degrees). arm: how far the arms swing (x); armL / armR: each (x, nobody's
// are the same). out: how far the arms hang from the sides, elbow / bend: how bent the elbow is and how much more as the arm comes forward (degrees). drag: how
// long after the upper arm the forearm goes (a share of a stride), wrist: how far the hand trails (degrees). curl: how curled the fingers hang. lean: the trunk
// forward (degrees). chin: the chin up or down (radians, + = down). bounce: up and down (x). toe: the toes turned out (radians). wide: the feet further apart (metres)
export const WALK = Object.freeze({ cad: 1, hip: 1, twist: 1, sway: 1, chest: 1, roll: 0, arm: 1, armL: 1, armR: 1, out: 8, elbow: 20, bend: 13, drag: 0.055, wrist: 9, curl: 0.2, lean: 3, chin: 0, bounce: 1, toe: 0, wide: 0 });

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _H = new THREE.Vector3(), _T = new THREE.Vector3(), _K = new THREE.Vector3(), _P = new THREE.Vector3(), _n = new THREE.Vector3(), _u = new THREE.Vector3(), _s = new THREE.Vector3();
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1);
const _F = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const _hp = { x: 0, y: 0, z: 0 }, _rk = { x: 0, y: 0, z: 0 }, _fk = { al: 0, up: 0 };
const LEG = ['uLegL', 'lLegL', 'uLegR', 'lLegR'], SIDES = ['L', 'R'], FOREARMS = ['lArmL', 'lArmR'], UPPERS = ['uArmL', 'uArmR'], SHINS = ['lLegL', 'lLegR'];

// q: turn bind direction `from` onto `to`, then twist about `to` so the bind's forward (+Z: the front of the knee) faces
// `fwd` as nearly as it can
function limbQuat(q, from, to, fwd) {
  q.setFromUnitVectors(from, to);
  _v.copy(_Z).applyQuaternion(q); _v.addScaledVector(to, -_v.dot(to));
  _v2.copy(fwd).addScaledVector(to, -fwd.dot(to));
  if (_v.lengthSq() < 1e-8 || _v2.lengthSq() < 1e-8) return q;
  _v.normalize(); _v2.normalize();
  const ang = Math.atan2(_v3.crossVectors(_v, _v2).dot(to), _v.dot(_v2));
  return q.premultiply(_q2.setFromAxisAngle(to, ang));
}

function makeFoot(side) {
  return { side, stance: true, ph: 0, phL: 0, w: 0,
    px: 0, py: 0, pz: 0, pyaw: 0,                  // where it's planted (the ankle with the foot flat; x, z in the world as drawn)
    tx: 0, ty: 0, tz: 0, tyaw: 0,                  // where it'll land
    x0: 0, y0: 0, z0: 0, pitch0: 0, ank0: 0,       // where it took off from
    ax: 0, ay: 0, az: 0, pitch: 0, fyaw: 0,        // this frame: the ankle, the foot's pitch (+ = toes down) and which way it points
    rigid: 0, ankRel: 0 };
}

export class Gait {
  // where the player is looking from (Character.update keeps it): a long way off, a body skips the second placing of its
  // legs each frame (a planted foot may shift by one frame's step there, never building up: not visible that far away)
  static eye = null;
  constructor(c) {
    this.c = c; const r = this.r = c.rag; r.legIK = this;
    this.ph = 0.05; this.frame = -1; this.lastT = null; this.reset = true; this.hard = true;
    this.vx = 0; this.vz = 0; this.vb = 0; this.acc = 0; this.accL = 0; this.yawRate = 0; this.lastYaw = 0; this.lx = 0; this.lz = 0;
    this.run = 0; this.spr = 0; this.duty = 0.66; this.f = 0; this.moveW = 0; this.idleW = 1; this.heavy = 0; this.shift = 0; this.need = false;
    this.draw = 0; this.tip0 = 0; this.wasSat = false; this.up = false; this.thud = 0; this.thudV = 0; this.meas = 0; this.mvT = 0; this.lean = 0; this.bank = 0; this.dropS = 0;
    this.feet = [makeFoot(1), makeFoot(-1)];
    this.wq = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
    this.written = false; this.curlF = -1; this.footUp = [0, 0]; this.fUp = [0, 0]; this.footF = -9;      // (a foot tapping, up on their toes, back on their heels: a move's say (xmas/moves.js), radians, heels up +, toes up -)
    this.gk = undefined; this.geom();
  }
  // the leg's measurements, from the body's bind pose (and its feet, once the model's loaded)
  geom() {
    const r = this.r, P = r.parts, kH = r.height / 1.68; this.gk = r.footAxes;
    const pel = P.pelvis.def; this.pelA = pel.a.clone(); this.kH = kH;
    this.leg = ['L', 'R'].map((S) => {
      const u = P['uLeg' + S].def, l = P['lLeg' + S].def, fa = r.footAxes && r.footAxes['lLeg' + S];
      const ank = fa ? fa.ankle.clone() : l.b.clone(), sole = fa ? fa.sole : Math.min(0, l.b.y - 0.04 * kH);
      const heelZ = fa ? fa.heel : ank.z - 0.055 * kH, ballZ = fa ? fa.ball : ank.z + 0.12 * kH;
      // (the straightest the knee goes: the scan's own leg as it stood. Where the scan's knee is a little forward of the line
      //  from hip to ankle (Sophie's, Nan's), a leg pulled dead straight bent the knee backwards past it, 9 to 12 degrees)
      const hk = u.b.clone().sub(u.a), ha = ank.clone().sub(u.a), fwd = hk.z - ha.z * hk.dot(ha) / Math.max(1e-6, ha.lengthSq()), dRest = ha.length();
      const LM = fwd > 0.002 * kH ? Math.min(dRest, u.a.distanceTo(u.b) + l.a.distanceTo(ank)) : u.a.distanceTo(u.b) + l.a.distanceTo(ank);
      return { hip: u.a.clone(), knee: u.b.clone(), ank, L1: u.a.distanceTo(u.b), L2: l.a.distanceTo(ank), LM,
        vT: u.b.clone().sub(u.a).normalize(), vS: ank.clone().sub(l.a).normalize(),
        heel: new THREE.Vector3(0, sole - ank.y, heelZ - ank.z), ball: new THREE.Vector3(0, sole - ank.y, ballZ - ank.z), foot: !!fa };
    });
    // (HOW HIGH THEY STAND. The scans stood with their feet well apart (Jimmy's a good half metre): brought in under them, the leg's up to 3 cm longer than the hips were high, and
    //  the knees folded to use it up, stood or walking, everyone a little bit skiing. So the hips are as high as the leg makes them)
    { const l = this.leg[0], L = l.LM * 0.991, V = this.V = l.hip.y - l.ank.y, dx = 0.04 * kH, dz = Math.max(l.ank.z, -0.05 * kH); this.Lw = L; const Ls = l.LM * 0.9965; this.rise = clamp(Math.sqrt(Ls * Ls - dx * dx - dz * dz) - V, 0, 0.045 * kH); }
    this.legLen = this.leg[0].hip.y;
    this.norm = Math.sqrt(0.9 / Math.max(0.3, this.legLen));        // (dynamic similarity: a short leg at the same speed is going "faster")
  }
  // which way round the floor is at a point
  floorAt(x, z) { return FLOOR.at ? FLOOR.at(x, z) : 0; }

  // Run once a frame, from setIdlePose / walkPose (the first call in a frame moves things on; any more just pose again)
  // walking: the walk owns the trunk and arms (blend < 1 eases them in over whatever's posed already: another player's
  // body setting off from a fidget). Stood (setIdlePose), they're eased in by how fast they're really going
  update(dt, walking = false, blend = 1) {
    this.blend = clamp(blend, 0, 1);
    const r = this.r, c = this.c;
    if (r.footAxes !== this.gk) { this.geom(); this.reset = true; }
    if (dt == null) { const t = c.t || 0; dt = this.lastT == null ? 0 : clamp(t - this.lastT, 0, 0.1); this.lastT = t; } else this.lastT = c.t;
    if (this.frame !== r.frameNo) { this.frame = r.frameNo; this.advance(clamp(dt, 0, 0.1)); }
    this.hands(clamp(dt, 0, 0.1));
    this.poseBody(walking);
    this.solve();
  }

  // HANDS THAT HANG: a scan's hands are as they were held out for it, so with the arm down they faced backwards and stuck out from the wrist like a penguin's. Turned at the
  // forearm so the thumb's to the front and the palm nearly to the thigh, and let drop straight: worked out once for each hand. Only while it's got nothing to do: with something
  // in it, in the middle of a habit or sat down it's as it was, and whoever turns it this frame (a wave, a handshake) sets it over the top
  hands(dt) {
    const r = this.r, c = this.c, HP = r.handPose, AX = r.handAxes; if (!HP || !AX) return;
    if (this.hangFor !== AX.lArmR) { this.hangFor = AX.lArmR; this.hang = null; }
    for (let i = 0; i < 2; i++) { const n = FOREARMS[i], hp = HP[n], ax = AX[n]; if (!hp) continue; if (!ax) { hp.q.identity(); continue; }
      const H = this.hang || (this.hang = [null, null]), g = i === 0 ? 1 : -1; let h = H[i];
      if (!h) { h = H[i] = { q: new THREE.Quaternion(), k: 1 }; _q.setFromUnitVectors(_v.copy(r.parts[n].def.dir), _v2.set(0, -1, 0)); _v3.copy(ax.palm).applyQuaternion(_q);
        const a = wrap(Math.atan2(_v3.x, _v3.z) + g * Math.PI / 2), t = clamp(g * a, -1.2, 0.35);      // (how far round from facing the thigh the palm is: - = towards the back)
        _q2.setFromAxisAngle(_Y, g * clamp(-0.4 - t, 0, 0.9)); _v.copy(ax.along).applyQuaternion(_q).applyQuaternion(_q2); _F.setFromUnitVectors(_v, _v2.set(g * 0.05, -1, 0.1).normalize());
        _F.slerp(_qi.identity(), 0.25).multiply(_q2); h.q.copy(_q).invert().multiply(_F).multiply(_q); h.t = t; }
      const held = hp.heldF != null && r.frameNo - hp.heldF < 3, stk = c.stick && c.stick.mode === 'hand' && i === (c.stick.sw > 0.5 ? 0 : 1);
      const on = !(held || stk || c.seated || c.habit || (c.motion && c.motion.drumU >= 0 && c.motion.drumSide === n) || (c.emote && c.emote.active) || (hp.netF != null && r.frameNo - hp.netF < 3));
      h.k += ((on ? 1 : 0) - h.k) * (1 - Math.exp(-dt * 7)); hp.q.identity(); if (h.k > 0.01) hp.q.slerp(h.q, h.k); }
  }

  // the body's scale as drawn (a player's stage, a boss): the planning's done as drawn, the legs solved in the body
  scales() { const g = this.r.group, o = this._sc || (this._sc = [1, 1]); o[0] = g ? g.scale.x || 1 : 1; o[1] = g ? g.scale.y || 1 : 1; return o; }

  neutral(foot, rx, rz, yaw, out) {
    const leg = this.leg[foot.side > 0 ? 0 : 1], kH = this.kH, h = this.heavy, run = this.run, spr = this.spr, mw = this.moveW;
    // how far out from the middle each foot lands: walking a little inside the hips, running nearly in a line, a big belly
    // further out (the legs go round it)
    const narrow = mix3(0.035, 0.06, 0.075, run, spr) * kH * mw;
    const ax = this.r.splayed ? Math.min(Math.abs(leg.ank.x), Math.abs(leg.hip.x) + 0.035 * kH) : Math.abs(leg.ank.x);      // (a scan stood with its feet apart: stood under the hips)
    const x = foot.side * Math.max(0.02 * kH, ax - 0.03 * clamp(this.c.dress || 0, 0, 1) * kH - narrow + 0.07 * h * kH + 0.01 * (1 - mw) * kH + (this.c.walk || WALK).wide * mw * (1 - run));
    // (WHERE THE FEET GO, FRONT TO BACK: under the hips. The scans' ankles are marked anything from 3 to 10 cm behind them (Jimmy's most): walked like that, every foot landed
    //  nearly underneath and was left half a metre behind, the hips dragged down after it and the knees never straightened. Stood, the ankle's a hand's breadth behind at most)
    const z = Math.max(leg.ank.z, -0.05 * kH) * (1 - 0.65 * mw) + (this.c.motion ? foot.side * this.c.motion.asym.side * 0.014 * kH * (1 - mw) : 0);      // (nobody stands with their toes in a line)
    const sx = this._s[0];
    const s = Math.sin(yaw), cy = Math.cos(yaw);
    out.x = rx + (x * cy + z * s) * sx; out.z = rz + (-x * s + z * cy) * sx;
    out.yaw = yaw + foot.side * (0.12 * h + (this.c.walk || WALK).toe * (0.5 + 0.5 * mw));
    return out;
  }

  doReset() {
    const r = this.r; this.reset = false; this._s = this.scales(); this.resetAt = r.frameNo;
    for (let _i1 = 0, _n1 = this.feet; _i1 < _n1.length; _i1++) { const f = _n1[_i1];
      const n = this.neutral(f, r.root.x, r.root.z, r.yaw, _rk); this.clearStep(f, n);
      f.px = f.tx = f.ax = n.x; f.pz = f.tz = f.az = n.z; f.pyaw = f.tyaw = f.fyaw = n.yaw;
      f.py = f.ty = f.ay = this.floorAt(n.x, n.z) + FLOOR.up + this.leg[0].ank.y; f.stance = true; f.pitch = 0; f.w = 0;
    }
    this.lx = r.root.x; this.lz = r.root.z; this.lastYaw = r.yaw;
    // (only the feet are put back under them: how fast they were going, and so how the arms and trunk move, carries on
    // smoothly. Another player catching up after a stall jumps a metre or two, and their arms snapped down to their sides)
    if (this.hard) { this.ph = 0.05; this.vx = this.vz = this.vb = 0; this.idleW = 1; this.moveW = 0; this.hard = false; }
  }

  // (WOBBLY: the lurches, and the near falls. On its own, as it's hardly ever anybody's: in with the rest, each new bit of it had the browser start again at making everybody's walk quick)
  unsteady(dt, wob) {
    const r = this.r, c = this.c, root = r.root;
      this.lurchT = (this.lurchT == null ? 2 + Math.random() * 4 : this.lurchT) - dt * this.moveW;
      if (this.lurchT <= 0) { this.lurchT = 2.5 + Math.random() * 4; this.lurchV = (Math.random() < 0.5 ? -1 : 1) * (3.5 + Math.random() * 2.5) * wob; }
      // NEAR FALLS: every so often (walking or stood) a big stumble: the body pitches over to one side, the arms windmill,
      // a staggered catch-step or two, and he's back. He never goes over on his own
      this.nfT = (this.nfT ?? 8 + Math.random() * 10) - dt;
      const holding = c.habit && (c.habit.prop || c.habit.d.prop || c.habit.d.prop2 || c.habit.d.hand || c.habit.d.mv);      // (never with something in his hand: a cuppa, a chocolate. It waits till he's put it down. Nor half way through a wave, or a look at his watch: they'd be cut off short)
      if (this.nfT <= 0 && holding) this.nfT = 2 + Math.random() * 4;      // (and not the moment it's down either)
      if (this.nfT <= 0 && !this.nf && !holding && r.mode === 'anim' && !c.seated && !c.down && c.state !== 'act') { this.nfT = 12 + Math.random() * 16; this.nf = 1e-3; this.nfSide = Math.random() < 0.5 ? -1 : 1; this.lurchV = (this.lurchV || 0) + this.nfSide * 13 * Math.min(1, wob); c.onNearFall && c.onNearFall(); }
      if (this.nf > 0) { this.nf += dt; if (this.nf >= 1.6 || c.seated || c.down || r.mode !== 'anim') this.nf = 0;
        else if (this.nf < 0.55 && dt > 0) { const p = 0.75 * (1 - this.nf / 0.55), y = r.yaw;      // (pitched over: the body carried a step or two sideways and on, the feet catch up)
          root.x += (Math.cos(y) * this.nfSide * 0.8 + Math.sin(y) * 0.45) * p * dt; root.z += (-Math.sin(y) * this.nfSide * 0.8 + Math.cos(y) * 0.45) * p * dt; } }
      // (a spring: kicks over, overshoots a touch on the way back, settles)
      if (dt > 0) { this.lurchV = (this.lurchV || 0) + (-30 * (this.lurch || 0) - 5 * (this.lurchV || 0)) * dt; this.lurch = (this.lurch || 0) + this.lurchV * dt; }
  }
  // ---- moving on: speed, the phase, the feet ----
  advance(dt) {
    this.dtLast = dt; this.dropPrev = this.dropFinal || 0;      // (how far the hips were lowered last frame, as it was drawn)
    const r = this.r, c = this.c, root = r.root;
    this._s = this.scales(); const sx = this._s[0], sy = this._s[1];
    const jump = Math.hypot(root.x - this.lx, root.z - this.lz);
    // (placed somewhere new, getting up or sat down: start again stood still; only a jump on its own (another player's body
    // catching up after a stall) keeps how fast they were going)
    if (r.mode !== 'anim' || !r._lastP || c.seated) this.hard = true;
    if (this.reset || this.hard || jump > 1.2 * sx) this.doReset();
    // (GETTING UP: the feet are drawn back under them from where they were as they sat, not there all at once)
    if (c.seated) this.wasSat = true; else if (this.wasSat) { this.wasSat = false; if (r.mode === 'anim' && c._sit) this.drawFeet(); } else if (this.draw > 0) this.draw = r.mode === 'anim' ? Math.max(0, this.draw - dt / 0.42) : 0;
    // (and where the way up's straight ahead, their feet stay where they're planted till the hips have come out over them)
    if (this.up) { const sn = Math.sin(r.yaw), cs = Math.cos(r.yaw); this.up = !!c.glide && r.mode === 'anim' && !c.down && !c.seated && (root.x - this.feet[0].px) * sn + (root.z - this.feet[0].pz) * cs < 0 && (root.x - this.feet[1].px) * sn + (root.z - this.feet[1].pz) * cs < 0; }
    // how fast and which way: what they're asked to walk at (the squad), or else how far they really went (other players)
    // (what they're asked to walk at is exact, unless they're not really getting there: walking into a wall or a table,
    // where the feet would otherwise stride along on the spot)
    let vx = this.vx, vz = this.vz; const mv = r.moveVel;
    if (dt > 0) { vx = (root.x - this.lx) / dt; vz = (root.z - this.lz) / dt; }
    // (how fast they really went, smoothed over a few frames: one frame's movement over the next frame's time is noisy
    // when frame times vary)
    if (dt > 0) this.meas += (Math.hypot(vx, vz) - this.meas) * (1 - Math.exp(-dt / 0.25));
    const m2 = mv ? mv.x * mv.x + mv.z * mv.z : 0;
    if (m2 > 1e-6 && (this.meas > 0.4 * Math.sqrt(m2) || this.mvT < 0.4)) { vx = mv.x; vz = mv.z; }
    this.mvT = m2 > 1e-6 ? (this.mvT || 0) + dt : 0;
    const k = dt > 0 ? 1 - Math.exp(-dt / 0.1) : 0;
    this.vx += (vx - this.vx) * k; this.vz += (vz - this.vz) * k;
    this.lx = root.x; this.lz = root.z;
    if (dt > 0) { const yr = wrap(r.yaw - this.lastYaw) / dt; this.yawRate += (clamp(yr, -8, 8) - this.yawRate) * (1 - Math.exp(-dt / 0.15)); }
    this.lastYaw = r.yaw;
    const vd = Math.hypot(this.vx, this.vz), vb = vd / sx, vn = vd / sy * this.norm;
    if (dt > 0) { const a = (vb - this.vb) / dt; this.acc += (clamp(a, -12, 12) - this.acc) * (1 - Math.exp(-dt / 0.2)); }
    this.vb = vb; this.vn = vn;
    const g = c.cfg && c.cfg.body && c.cfg.body.girth || 1;
    this.heavy = clamp(Math.max(r.fat || 0, c.heavy || 0, (g - 1.1) * 1.8), 0, 1);
    const h = this.heavy;
    // (walk / jog / sprint by speed, eased: a speed that jumps about (another player's after a stall) never snaps the arms)
    const kb = dt > 0 ? 1 - Math.exp(-dt / 0.2) : 0;
    this.run += (sstep(1.95, 2.35, vn) - this.run) * kb; this.spr += (sstep(3.4, 4.8, vn) - this.spr) * kb;
    this.moveW += (sstep(0.05, 0.55, vb) - this.moveW) * (dt > 0 ? 1 - Math.exp(-dt / 0.12) : 0);
    // heavier: shorter, quicker steps (the same speed), and longer on the ground
    let f = ev(CADENCE, vn) / 120 * (1 + 0.2 * h);
    // WOBBLY (Michael): an unsteady walk, never quite in time, and every few seconds a lurch to one side he catches
    // himself from. LANKY (Jimmy): long loping strides, fewer of them
    const wob = clamp(c.wobble || 0, 0, 2), lk = clamp(c.lanky || 0, 0, 1);
    this.wt = (this.wt || 0) + dt;
    if (wob > 0) {
      f *= 1 + 0.1 * wob * Math.sin(this.wt * 1.7) * Math.sin(this.wt * 0.63 + 1);
      this.unsteady(dt, wob);
    }
    if (lk > 0) f *= 1 - 0.12 * lk;
    if (c.quick > 0) f *= 1 + 0.28 * clamp(c.quick, 0, 1);
    if (c.walk) f *= 1 + (c.walk.cad - 1) * (1 - this.run);
    if (c.cadenceMul) f *= c.cadenceMul;      // (everyone's own stride: a few more, shorter steps or fewer, longer ones at the same speed)
    const dr = clamp(c.dress || 0, 0, 1); if (dr > 0) f *= 1 + 0.5 * dr;      // (DRESS (a long tight dress): short quick steps)      // (QUICK (Nan): quick little steps, the same speed in more of them)
    this.duty = clamp(ev(DUTY, vn) + 0.05 * h * this.run, 0.25, 0.7);
    const feet = this.feet, anySwing = !feet[0].stance || !feet[1].stance;
    // stood still: only step when a foot's been left behind (turning on the spot, a shove) or one's still in the air
    // (THE LAST STEP: just stopped, the foot that's behind comes up beside the other, as anyone's does; left where they were, people stood about mid-stride with their knees bent)
    let err = 0; this.stopT = vb > 0.3 || Math.abs(this.yawRate) > 0.4 ? 0 : (this.stopT || 0) + dt; const tol = this.stopT < 1.6 ? 0.05 : 0.13; this.tol = tol;
    if (vb < 0.3) for (let _i2 = 0, _n2 = feet; _i2 < _n2.length; _i2++) { const ft = _n2[_i2]; const n = this.neutral(ft, root.x, root.z, r.yaw, _rk); ft.err = Math.max((Math.hypot(n.x - ft.px, n.z - ft.pz) - (ft.off || 0)) / sx / this.kH, Math.abs(wrap(n.yaw - ft.pyaw)) * 0.4); err = Math.max(err, ft.err); }
    this.need = !this.up && (vb > 0.07 || anySwing || err > tol);      // (turned ~19 deg past a planted foot: it steps round: the body waits for it, character.js turnSmooth)
    if (this.need && vb < 0.45) f = Math.max(f, 0.85 + 0.35 * clamp((err - 0.13) / 0.2, 0, 1));        // (a step on the spot is a brisk one; brisker turning a long way)
    this.f = f;
    if (this.need) this.ph = frac(this.ph + f * dt);
    this.idleW += ((vb < 0.07 && !anySwing ? 1 : 0) - this.idleW) * (dt > 0 ? 1 - Math.exp(-dt / 0.2) : 0);
    { const on = r.frameNo - this.footF <= 2 ? 1 - clamp(c.dress || 0, 0, 1) : 0, kf = dt > 0 ? 1 - Math.exp(-dt * 24) : 0; for (let i = 0; i < 2; i++) { const v = this.fUp[i] + (this.footUp[i] * on - this.fUp[i]) * kf; this.fUp[i] = Math.abs(v) < 1e-4 ? 0 : v; } }
    // leaning into a speed-up, back out of a slow-down; banking into a turn (v·ω/g)
    this.accL += (clamp(Math.atan(this.acc / 9.81) * 0.7, -0.2, 0.3) - this.accL) * (dt > 0 ? 1 - Math.exp(-dt / 0.15) : 0);
    this.bank = clamp(vb * this.yawRate / 9.81 * 0.8, -0.32, 0.32) * this.moveW;
    // the trunk's lean: a little walking, more running, a big one sprinting (plus the speed-up lean); a big belly leans back
    const leanW = ((mix3((c.walk || WALK).lean, 10, 22, this.run, this.spr) * D - 3 * D * h * (1 - this.run)) + this.accL) * this.moveW;
    this.lean += (leanW - this.lean) * (dt > 0 ? 1 - Math.exp(-dt / 0.12) : 0);
    // the thud of landing (heavier: a bigger one), on a spring
    if (dt > 0) { this.thudV += (-120 * this.thud - 14 * this.thudV) * dt; this.thud += this.thudV * dt; }
    const Tst = this.duty / Math.max(0.3, f);
    for (let _i3 = 0, _n3 = feet; _i3 < _n3.length; _i3++) { const ft = _n3[_i3];
      const phf = frac(this.ph + (ft.side > 0 ? 0 : 0.5)), prev = ft.ph; ft.ph = phf;
      if (ft.stance) {
        // at full stretch behind (the hips would have to drop to keep it down) or left behind altogether: up it comes now,
        // as a real leg does when it runs out of reach (so a fast run spends less of its stride on the ground)
        const far = ft.stretch || Math.hypot(ft.px - root.x, ft.pz - root.z) / sx > (this.leg[0].L1 + this.leg[0].L2) * 1.05;
        if (this.need && (phf >= this.duty || far) && (vb >= 0.07 || far || ft.err > tol * 0.7)) this.lift(ft, phf);      // (stood: only the foot that's out of place)
      } else {
        const wrapped = phf < prev - 0.3;
        ft.w = wrapped ? 1 : Math.max(ft.w, clamp((phf - ft.phL) / Math.max(0.05, 1 - ft.phL), 0, 1));
        if (ft.w < 0.85) this.target(ft, phf, f, Tst);
        if (ft.w >= 1) this.land(ft);
      }
    }
  }
  lift(ft, phf) { ft.stance = false; ft.phL = Math.min(phf, 0.97); ft.w = 0; ft.x0 = ft.ax; ft.y0 = ft.ay; ft.z0 = ft.az; ft.pitch0 = ft.pitch; ft.ank0 = ft.ankRel; this.target(ft, phf, this.f, this.duty / Math.max(0.3, this.f));
    const i = ft.side > 0 ? 0 : 1, sx = this._s[0]; this.swingPoint(ft, i, 0, _P);
    // (a foot that leaves the floor at full stretch: taken from just within the leg's reach, never stretching it)
    const hp = this._hip, dx = (ft.ax - hp.x) / sx, dy = ft.ay - hp.y, dz = (ft.az - hp.z) / sx, d = Math.hypot(dx, dy, dz), L = (this.leg[i].L1 + this.leg[i].L2) * 0.995;
    if (d > L) { const k = L / d; ft.ax = hp.x + dx * k * sx; ft.ay = hp.y + dy * k; ft.az = hp.z + dz * k * sx; }
    ft.o0x = ft.ax - _P.x; ft.o0y = ft.ay - _P.y; ft.o0z = ft.az - _P.z; }
  // where a leg's hip is this frame (as drawn), from the pose as it stands
  hipAt(leg) {
    const r = this.r, root = r.root, sx = this._s[0], sn = Math.sin(r.yaw), cs = Math.cos(r.yaw), sz = r.shiftZ || 0, sw = r.swayX || 0;
    _H.copy(leg.hip).sub(this.pelA).applyQuaternion(r.pose.pelvis).add(this.pelA);
    _hp.x = root.x + (sn * sz + cs * sw + _H.x * cs + _H.z * sn) * sx; _hp.z = root.z + (cs * sz - sn * sw - _H.x * sn + _H.z * cs) * sx; return (_hp.y = FLOOR.up + r.bob + r.rootFloor() + _H.y);
  }
  // the swinging ankle w of the way through its swing, by the swing curves, from where the hip is now (x, z as drawn)
  swingPoint(ft, i, w, out) {
    const r = this.r, P = r.pose, root = r.root, sx = this._s[0], leg = this.leg[i], yaw = r.yaw, sn = Math.sin(yaw), cs = Math.cos(yaw);
    _H.copy(leg.hip).sub(this.pelA).applyQuaternion(P.pelvis).add(this.pelA);
    const sz = r.shiftZ || 0, sw = r.swayX || 0, by = FLOOR.up + r.bob + r.rootFloor();
    const hx = sn * sz + cs * sw + _H.x * cs + _H.z * sn, hz = cs * sz - sn * sw - _H.x * sn + _H.z * cs;
    // which way it swings: the way they're going (or towards where it'll land, stepping on the spot)
    let dx = sn, dz = cs; const v = this.vb;
    // (the one turning into the other as they slow down or set off: changed over at a line, a foot in the air as somebody came to a stop getting up out of a chair jumped half a metre. And a step that starts out going nowhere much is a step forwards, till it's going somewhere)
    const k = sstep(0.06, 0.5, v); if (k < 1) { const ex = ft.tx - ft.x0, ez = ft.tz - ft.z0, l = Math.hypot(ex, ez); const e = sstep(0.02, 0.09, l / this.kH); if (e > 0) { dx += (ex / l - dx) * e; dz += (ez / l - dz) * e; } }
    if (k > 0) { const l = Math.hypot(this.vx, this.vz) || 1; dx += (this.vx / l - dx) * k; dz += (this.vz / l - dz) * k; }
    const amp = clamp(this.vn / 1.3, 0.3, 1) * (0.4 + 0.6 * Math.max(0, dx * sn + dz * cs)) * (1 + 0.22 * clamp(this.c.lanky || 0, 0, 1));
    this.swingFK(w, leg, amp, _fk);
    const hp = this._hip || (this._hip = { x: 0, y: 0, z: 0 }); hp.x = root.x + hx * sx; hp.y = by + _H.y; hp.z = root.z + hz * sx;
    out.x = hp.x + dx * _fk.al * sx; out.z = hp.z + dz * _fk.al * sx; out.y = hp.y + _fk.up;
    return out;
  }
  land(ft) {
    ft.stance = true; ft.w = 0; ft.px = ft.tx; ft.pz = ft.tz; ft.py = ft.ty; ft.pyaw = ft.tyaw;
    this.thudV -= (0.05 + 0.3 * this.heavy) * Math.min(1.5, this.vb * 0.6) * this.kH;
  }
  // where the foot in the air will land: under where the hip will be at mid-stance
  target(ft, phf, f, Tst) {
    const r = this.r, tr = Math.max(0, 1 - phf) / Math.max(0.3, f);
    // (stepping round on the spot: the foot lands turned on towards where they're turning to, an open step, so each step
    // takes a good share of the turn; character.js turnSmooth holds the hips within reach of the planted foot)
    const ta = this.vb < 0.3 && r.turnAheadF != null && r.frameNo - r.turnAheadF <= 2 ? clamp(r.turnAhead || 0, -0.7, 0.7) : 0;
    const yawT = r.yaw + (Math.abs(ta) > Math.abs(this.yawRate * tr) ? ta : clamp(this.yawRate * tr, -0.6, 0.6));
    // (the foot lands ahead of the hip by a share of the ground it covers in stance: about half walking, less running,
    // ~1/3 sprinting: runners land nearly under themselves and push off a long way behind; never so far it overstrides)
    const fwdShare = mix3(0.5, 0.38, 0.32, this.run, this.spr), reach = this.leg[0].L1 + this.leg[0].L2;
    // (walking: half a step ahead of the hips, so with both feet down they're as far in front as behind and the hips are over the middle)
    const half = (0.28 / Math.max(0.3, f)) * (1 - this.run) + Tst * fwdShare * this.run;
    const ahead = this.vb > 0.07 ? tr + Math.min(half, 0.42 * reach / Math.max(0.1, this.vb)) : 0;
    const n = this.neutral(ft, r.root.x + this.vx * ahead, r.root.z + this.vz * ahead, yawT, _rk);
    this.clearStep(ft, n);
    ft.tx = n.x; ft.tz = n.z; ft.tyaw = n.yaw; ft.ty = this.floorAt(n.x, n.z) + FLOOR.up + this.leg[0].ank.y;
  }
  // AT A STEP: a foot that would land with its toes in the riser comes down just short of it, or all the way up on it, whichever's
  // nearer; one that would come down off a step with its heel still in it lands a little further out. (ft.off: how far it was moved)
  clearStep(ft, n) {
    ft.off = 0; if (!FLOOR.at || (this.r.skirt > 0 && this.r.skirt < 0.1)) return;      // (in a dress down to the floor (Lisa, Sophie) the hem hides it, and a higher step put the knee through the cloth)
    const leg = this.leg[ft.side > 0 ? 0 : 1], sx = this._s[0], ux = Math.sin(n.yaw), uz = Math.cos(n.yaw), toe = (leg.ball.z + 0.055 * this.kH) * sx, heel = (leg.heel.z - 0.01 * this.kH) * sx;
    const f = this.floorAt(n.x, n.z), hi = f + 0.04, up = (d) => { const y = this.floorAt(n.x + ux * d, n.z + uz * d); return y > hi && y < f + 0.3; };
    let d = 0;
    if (up(toe)) { let e = toe; while (e > 0.02 && up(e - 0.02)) e -= 0.02; const back = toe - e + 0.02, on = e - heel + 0.01; d = back <= on ? -back : on; }      // (e: where the riser is, ahead of the ankle)
    else if (up(heel)) { let e = heel; while (e < -0.02 && up(e + 0.02)) e += 0.02; d = e - heel + 0.02; }
    if (d) { d = clamp(d, -0.16, 0.16); n.x += ux * d; n.z += uz * d; ft.off = Math.abs(d); }
  }

  // the ankle of a planted foot, rolled to `pitch` round its heel (toes up) or its ball (heel up)
  rocker(ft, leg, px, py, pz, yaw, pitch, out) {
    const C = pitch < 0 ? leg.heel : leg.ball, cp = Math.cos(pitch), sp = Math.sin(pitch);
    const ry = C.y * cp - C.z * sp, rz = C.y * sp + C.z * cp;
    const dy = C.y - ry, dz = C.z - rz, sx = this._s[0];
    out.x = px + dz * Math.sin(yaw) * sx; out.z = pz + dz * Math.cos(yaw) * sx; out.y = py + dy;
    return out;
  }
  // the swing's shape, from the hip and knee curves: ankle along / up from the hip, in the leg's own plane
  swingFK(w, leg, amp, out) {
    // (a heavy body lifts its knees less: up to ~45% less hip flexion at the biggest. A big belly stops a high knee in real
    // life, and on the model a thigh driven up into the belly folded the shorts up through the shirt)
    const dr = clamp(this.c.dress || 0, 0, 1); let a = ev3(SW_HIP, w, this.run, this.spr) * amp * (1 - 0.45 * dr); if (a > 0) a *= 1 - 0.45 * this.heavy;
    const kn = ev3(SW_KNEE, w, this.run, this.spr) * amp * (1 - 0.15 * this.heavy) * (1 - 0.4 * clamp(this.c.heels || 0, 0, 1)) * (1 - 0.5 * dr);      // (in heels and a long dress: a smaller kick-up of the heel)
    out.al = leg.L1 * Math.sin(a) + leg.L2 * Math.sin(a - kn); out.up = -leg.L1 * Math.cos(a) - leg.L2 * Math.cos(a - kn);
    return out;
  }

  // ---- this frame's pose: hips, trunk, arms ----
  poseBody(walking) {
    const r = this.r, c = this.c, P = r.pose, kH = this.kH, run = this.run, spr = this.spr, mw = this.moveW, h = this.heavy;
    const w = c.walk || WALK, wk = 1 - run;
    const ph = this.ph, m = this.duty * 0.5 * run + 0.28 * wk, cyc = Math.cos(TAU * ph), side = Math.cos(TAU * (ph - m)), dbl = Math.cos(2 * TAU * (ph - m));      // (m: when the hips are over the foot)
    // the pelvis: twists with the legs, drops on the swinging side, tips forward with speed (and a belly makes it all bigger)
    const stdy = 1 - 0.35 * clamp(c.steady || 0, 0, 1);      // (a steadier walk: less twist and drop of the hips, e.g. Michael with his stick)
    const drs = 1 - 0.6 * clamp(c.dress || 0, 0, 1);
    const pYaw = -mix3(5 * w.twist, 7, 9, run, spr) * D * cyc * mw * stdy * drs;
    // (stood: CONTRAPPOSTO, the hip dropping ~3.7 deg on the free leg's side with the live layer (motion.js), ~2.6 without)
    const cp = c.motion ? 1.45 : 1;
    const obl = mix3(4 * w.hip, 6, 5, run, spr) * D * (1 + h) * side * mw * stdy * drs - this.shift * 0.045 * cp * (1 - mw);
    const ck = clamp(c.crouchK || 0, 0, 1);      // (crouched: set by a mode, e.g. Search & Destroy; the hips go down, the feet stay planted, so the knees bend)
    const tilt = (mix3(2, 7, 12, run, spr) + mix3(1.5, 2.5, 3, run, spr) * dbl) * D * mw + 22 * D * ck;
    const roll = -this.bank;
    const wob = clamp(c.wobble || 0, 0, 2), lk = clamp(c.lanky || 0, 0, 1), wt = this.wt || 0, lu = wob > 0 ? (this.lurch || 0) * Math.max(mw, this.nf > 0 ? Math.sin(Math.PI * Math.min(1, this.nf / 1.6)) : 0) : 0;
    // (wobbly: an uneven drift, side to side and fore and aft, that never repeats, plus the lurch)
    const wn = wob > 0 ? (Math.sin(wt * 1.13) * 0.6 + Math.sin(wt * 2.71 + 2) * 0.4) * wob * mw : 0, wf = wob > 0 ? Math.sin(wt * 0.87 + 4) * Math.sin(wt * 1.9) * wob * mw : 0;
    this.wn = wn; this.wf = wf; this.lu = lu;
    P.pelvis.setFromAxisAngle(_Y, pYaw * (1 + 0.5 * lk)).multiply(_q.setFromAxisAngle(_Z, obl * (1 + 0.8 * wob) + roll * 0.8 + 5 * D * wn + 9 * D * lu)).multiply(_q.setFromAxisAngle(_X, tilt));
    // side to side over the foot that's down (a waddle when heavy), into a turn, and the weight on one leg stood still
    r.swayX = (mix3(0.022 * w.sway, 0.01, 0.006, run, spr) + 0.05 * h + 0.012 * wob) * kH * side * mw + this.bank * this.leg[0].hip.y * 0.6 - this.shift * 0.022 * cp * kH * (1 - mw)
      + (0.03 * wn + 0.05 * lu) * kH;
    // up and down: highest at mid-stance walking (vaulting over the leg), lowest at mid-stance running (the spring), a
    // bit lower overall running; heavier bounces more
    const amp = 1 + 0.7 * h + 0.7 * lk;
    // (walking: straight from the leg, a compass's two legs: with both feet down the hips are as low as the front leg reaches, a touch of knee to spare, and over the foot
    //  they're as high as it stands. So a long stride rises and falls further, a short quick one hardly at all, and nobody has to be hauled down to reach the floor)
    const L = this.Lw, V = this.V, xf = Math.min(0.55 * L, 0.21 * this.vb / Math.max(0.3, this.f || 1)), top = clamp(L - V - 0.002 * kH, -0.012 * kH, 0.04 * kH), low = Math.min(top, Math.max(top - 0.045 * kH, Math.sqrt(L * L - xf * xf) - V + 0.01 * kH));
    const bw = (top + low) * 0.5 + (top - low) * 0.5 * dbl * (0.8 + 0.2 * w.bounce) + 0.004 * kH * (w.bounce - 1) * dbl, br = (-mix3(0.035, 0.035, 0.027, 1, spr) * amp * dbl - mix3(0.03, 0.03, 0.05, 1, spr)) * kH;
    r.bob = (bw * (1 - run) + br * run) * mw - 0.008 * kH * Math.abs(this.shift) * (1 - mw) + this.thud - 0.3 * kH * ck + this.rise * ((1 - mw) + mw * run) * (1 - ck);
    r.jiggle = h > 0.02 ? clamp(-this.thud / kH * 6 * h, -0.25, 0.25) : 0;
    this.upper(walking);
  }
  // a near fall (wobbly: see advance): the arms windmill for balance over whatever they were doing, eased in and out; stood
  // still, the chest pitches over to the side too (walking, the lurch does that)
  nearFall(stood) {
    const r = this.r, P = r.pose, k = this.nf / 1.6, b = Math.sin(Math.PI * Math.min(1, k * 1.4)) ** 0.7;
    for (let _i4 = 0, _n4 = SIDES; _i4 < _n4.length; _i4++) { const S = _n4[_i4]; const sx = S === 'L' ? 1 : -1, a = this.nf * 12 + (S === 'L' ? 0 : 2.2);
      _q2.copy(P['uArm' + S]); r.aim('uArm' + S, sx * 0.85, 0.35 + 0.55 * Math.sin(a), 0.6 * Math.cos(a)); P['uArm' + S].copy(_q2.slerp(P['uArm' + S], b));
      _q2.copy(P['lArm' + S]); r.aim('lArm' + S, sx * 0.7, 0.55 + 0.5 * Math.sin(a + 0.7), 0.6 * Math.cos(a + 0.7)); P['lArm' + S].copy(_q2.slerp(P['lArm' + S], b)); }
    if (stood) P.chest.premultiply(_q.setFromAxisAngle(_Z, -(this.lurch || 0) * 7 * D * b));
  }
  upper(walking) {
    const r = this.r, c = this.c, P = r.pose, run = this.run, spr = this.spr, mw = this.moveW, h = this.heavy;
    if (mw < 0.002 && !walking) { this.curlTo(0); if (this.nf > 0) this.nearFall(true); return; }
    const ph = this.ph, cyc = Math.cos(TAU * ph);
    // the chest: turns against the pelvis, leans with speed (a big lean at a sprint) and into a speed-up, banks into turns
    const w = c.walk || WALK, wk = 1 - run, sd = Math.cos(TAU * (ph - 0.28));
    const thor = mix3(6.5 * w.chest, 10, 14, run, spr) * D * cyc * mw;
    const wob = clamp(c.wobble || 0, 0, 2), lk = clamp(c.lanky || 0, 0, 1), wn = this.wn || 0, wf = this.wf || 0, lu = this.lu || 0;
    // (wobbly: the chest rocks over the hips and throws the other way to catch a lurch; lanky: a slight stoop, the head
    // poked forward, as tall people do)
    _q.setFromAxisAngle(_Y, thor * (1 + 0.4 * lk)).multiply(_q2.setFromAxisAngle(_X, this.lean + (4 * lk * mw + 5 * wf) * D)).multiply(_qi.setFromAxisAngle(_Z, -this.bank * 0.5 - (7 * wn + 6 * lu + (1.2 + w.roll) * sd * wk * mw) * D));      // (and the shoulders dip a little over the foot that's down, against the hips)
    const W = walking ? this.blend : mw;
    if (W > 0.999) P.chest.copy(_q); else P.chest.slerp(_q, W);
    // the arms: opposite to the legs (a touch behind them), out round a belly; elbows bend more the faster, most when the
    // arm's forward (hand up by the chin at a sprint, down by the hip at the back)
    const ca = Math.cos(TAU * (ph - mix3(-0.05, -0.15, -0.19, run, spr))),      // (the arm's furthest back as its thigh's furthest forward: late in the swing, and later the faster)
      A = mix3(19 * w.arm, 32, 50, run, spr) * D * mw * (1 - 0.25 * h) * (1 - 0.3 * clamp(c.steady || 0, 0, 1)) * (1 + 0.25 * lk) * (wk * clamp(0.45 + 0.55 * this.vb, 0.5, 1.25) + run), mean = mix3(-5, 3, -3, run, spr) * D * mw;
    // (THE ARM'S A WHIP, not a stick: the forearm goes a moment after the upper arm and the hand a moment after that, so the elbow's still straightening as the arm starts
    //  forward and still bent as it starts back, and the hand trails whichever way it's going: how long after, and how far, is their own)
    const dg = w.drag * wk + 0.02 * run, cf = Math.cos(TAU * (ph - mix3(-0.05, -0.15, -0.19, run, spr) - dg)), vh = Math.sin(TAU * (ph - mix3(-0.05, -0.15, -0.19, run, spr) - dg * 1.7)), wr = w.wrist * D * mw * wk * (1 + 0.6 * lk), HP = r.handPose;
    // (wobbly: the arms come out from the sides for balance, most in a lurch; lanky: long loose arms, elbows barely bent)
    const eB = mix3(w.elbow, 82, 92, run, spr) * D * (1 - 0.3 * lk), eV = mix3(w.bend, 10, 20, run, spr) * D * (1 + 0.4 * lk), ab = mix3(w.out, 12, 10, run, spr) * D + 28 * D * h + (10 * wob * mw + 30 * Math.abs(lu)) * D;
    const st = Math.sin(thor), ct = Math.cos(thor), lean = this.lean * 0.6, sl = Math.sin(lean), cl = Math.cos(lean);
    for (let _i5 = 0, _n5 = SIDES; _i5 < _n5.length; _i5++) { const S = _n5[_i5], uA = UPPERS[_i5], lA = FOREARMS[_i5];
      const sx = S === 'L' ? 1 : -1, ts = mean - sx * A * ca * (sx > 0 ? w.armL : w.armR), fw = -sx * cf;
      const el = 10 * D + (eB + eV * fw - 10 * D) * mw;
      const sb = Math.sin(ab), cb = Math.cos(ab);
      this.armDir(sx * sb, -cb * Math.cos(ts), cb * Math.sin(ts), st, ct, sl, cl);
      const u0 = _v.x, u1 = _v.y, u2 = _v.z;
      const ang = ts + el, cross = 0.18 * run * Math.max(0, fw) * mw;
      const ho = r.handOut ? r.handOut[S] * 0.8 * (1 - 0.7 * run) : 0;      // (the hands off the hips: shoulders.js handRoom)
      this.armDir(sx * (sb * 0.6 - cross + ho), -cb * Math.cos(ang), cb * Math.sin(ang), st, ct, sl, cl);
      if (W > 0.999) { r.aim(uA, u0, u1, u2); r.aim(lA, _v.x, _v.y, _v.z); }
      else { _q2.copy(P[uA]); r.aim(uA, u0, u1, u2); P[uA].copy(_q2.slerp(P[uA], W)); _q2.copy(P[lA]); r.aim(lA, _v.x, _v.y, _v.z); P[lA].copy(_q2.slerp(P[lA], W)); }
      // (the hand: trailing behind as it goes forward, flicking on past as it comes to the end)
      const hp = HP && HP[lA]; if (hp && wr > 0.01) { const q = P[lA]; _q2.setFromAxisAngle(_X, sx * vh * wr * W); _qi.copy(q).invert().multiply(_q2).multiply(q); hp.q.premultiply(_qi); }
    }
    if (this.nf > 0) this.nearFall(false);
    // hands: relaxed walking, a loose fist running
    this.curlTo((w.curl + (0.52 - w.curl) * run) * mw);
    // the head stays level and looks where it's going (it's posed on its own, not carried by the chest)
    if (walking) { const he = this.he || (this.he = { yaw: 0, pitch: 0 }), h0 = c.headExtra && c.headExtra !== he ? c.headExtra : null;
      const y = -thor * 0.25, pt = -0.02 + 0.1 * spr * mw + 0.03 * run * mw + (0.05 * clamp(c.lanky || 0, 0, 1) + w.chin) * mw;
      he.yaw = h0 ? (h0.yaw || 0) + (y - (h0.yaw || 0)) * W : y; he.pitch = h0 ? (h0.pitch || 0) + (pt - (h0.pitch || 0)) * W : pt; c.headExtra = he; }
  }
  armDir(x, y, z, st, ct, sl, cl) {
    // carried by the chest's lean (partly) and twist
    const y1 = y * cl - z * sl, z1 = y * sl + z * cl;
    return _v.set(x * ct + z1 * st, y1, -x * st + z1 * ct);
  }
  // (anything posed after this, an emote's hands or a VR player's own fingers, sets its own curl over the top)
  // The fingers, eased from wherever they are. Not while another player's own fingers are coming in over the network
  // (main.js marks the frame it set them: netF): written over every frame, a tracked hand's fingers snapped. Anything
  // posed after this (an emote's hands) sets its own curl over the top
  curlTo(want) {
    const hp = this.r.handPose; if (!hp || this.curlF === this.frame) return; this.curlF = this.frame;
    for (let _i6 = 0, _n6 = FOREARMS; _i6 < _n6.length; _i6++) { const n = _n6[_i6]; const p = hp[n]; if (!p || (p.netF != null && this.r.frameNo - p.netF < 3) || (p.heldF != null && this.r.frameNo - p.heldF < 3)) continue;      // (or something's in that hand: habits.js closes it round it)
      p.curl += (want - p.curl) * 0.15; if (p.mid != null) p.mid += (want - p.mid) * 0.15; }      // (the middle finger with the others)
  }


  // ---- the legs: each ankle where it should be this frame, then two-bone IK, then the foot ----
  solve() {
    const r = this.r, P = r.pose;
    this.place();
    this.bob0 = r.bob; this.solveLegs(true); this.bob1 = r.bob; this.dropFinal = this.dropNow;
    this.sx0 = r.root.x; this.sz0 = r.root.z; this.sy0 = r.yaw; this.sw0 = r.swayX || 0; this.sh0 = r.shiftZ || 0; (this.pq0 || (this.pq0 = new THREE.Quaternion())).copy(P.pelvis);
    // (what we wrote, to know next time if anyone's posed the legs over us)
    for (let i = 0; i < 4; i++) this.wq[i].copy(P[LEG[i]]);
    this.written = true;
  }
  // where each ankle is this frame (planted ones where they're planted, rolled; swinging ones carried with the hips)
  place() {
    const r = this.r, sx = (this._s || this.scales())[0], kH = this.kH;
    const yaw = r.yaw, sy_ = Math.sin(yaw), cy_ = Math.cos(yaw);
    // where each ankle is this frame (as drawn), and its pitch
    for (let i = 0; i < 2; i++) {
      const ft = this.feet[i], leg = this.leg[i];
      if (ft.stance) {
        const u = clamp(ft.ph / Math.max(0.05, this.duty), 0, 1);
        let pitch = ev3(ST_PITCH, u, this.run, this.spr) * (1 - this.idleW) * Math.min(1, this.moveW * 2 + 0.3) * (1 - 0.6 * clamp(this.c.heels || 0, 0, 1)) * (1 - clamp(this.c.dress || 0, 0, 1));      // (in heels: the foot rolls much less, heel to toe; in a long dress, not at all)
        if (this.fUp[i]) pitch += this.fUp[i] * this.idleW;
        if (!leg.foot) pitch = clamp(ft.rigid, -0.5, 0.6);        // (no ankle in this body: the whole foot rolls as the shin tips)
        this.rocker(ft, leg, ft.px, ft.py, ft.pz, ft.pyaw, pitch, _rk);
        // (THE HEEL COMES UP when the leg behind runs out: as far as it takes for it to reach, so the hips ride on over the ball of the foot and aren't pulled down to it)
        if (leg.foot && u > 0.4 && this.moveW > 0.3 && !(this.c.glide && this.vx * sy_ + this.vz * cy_ < 0.7 * Math.hypot(this.vx, this.vz))) {      // (not going sideways out of a chair: there's no rolling over a foot that way)
          const hy = this.hipAt(leg), hp = _hp, Lr = leg.LM * 0.988; let dx = (_rk.x - hp.x) / sx, dz = (_rk.z - hp.z) / sx, dy = _rk.y - hy;
          if (dx * dx + dy * dy + dz * dz > Lr * Lr && dx * sy_ + dz * cy_ < 0) { let a = Math.max(0, pitch), b = 1.15;
            for (let k = 0; k < 6; k++) { const q = (a + b) * 0.5; this.rocker(ft, leg, ft.px, ft.py, ft.pz, ft.pyaw, q, _rk); dx = (_rk.x - hp.x) / sx; dz = (_rk.z - hp.z) / sx; dy = _rk.y - hy; if (dx * dx + dy * dy + dz * dz > Lr * Lr) a = q; else b = q; }
            pitch = Math.max(pitch, Math.min(b, Math.max(0, ft.pitch) + 9 * (this.dtLast || 0.016))); this.rocker(ft, leg, ft.px, ft.py, ft.pz, ft.pyaw, pitch, _rk); } }
        ft.ax = _rk.x; ft.ay = _rk.y; ft.az = _rk.z; ft.pitch = pitch; ft.fyaw = ft.pyaw;
      } else {
        // in the air: the hip's own swing (the hip and knee curves, so it's always in reach: the heel kicks up behind, the
        // knee drives through), carried along with the hips, eased from where it took off to where it'll land
        const w = ft.w, s = minJerk(w);
        const hs = leg.foot ? ev3(ST_PITCH, 0, this.run, this.spr) : clamp(ft.rigid, -0.5, 0.6);
        this.rocker(ft, leg, ft.tx, ft.ty, ft.tz, ft.tyaw, hs, _rk);
        const x1 = _rk.x, y1 = _rk.y, z1 = _rk.z, tr = (1 - w) * (1 - ft.phL) / Math.max(0.3, this.f);
        this.swingPoint(ft, i, 1, _P); const o1x = x1 - _P.x - this.vx * tr, o1y = y1 - _P.y, o1z = z1 - _P.z - this.vz * tr;
        this.swingPoint(ft, i, w, _P);
        const out = 0.05 * this.heavy * kH * Math.sin(Math.PI * w) * ft.side;       // (round the belly)
        ft.ax = _P.x + ft.o0x * (1 - s) + o1x * s + out * cy_ * sx;
        ft.az = _P.z + ft.o0z * (1 - s) + o1z * s - out * sy_ * sx;
        // (never through the floor: at least a little clearance mid-swing)
        // (up a step it's lifted first and then put forward, down one it's put out first and then lowered: not through the edge of it)
        const up = y1 - ft.y0, hy = Math.abs(up) < 0.05 ? s : minJerk(up > 0 ? Math.min(1, w / 0.55) : Math.max(0, (w - 0.45) / 0.55));
        ft.ay = Math.max(_P.y + ft.o0y * (1 - s) + o1y * s, ft.y0 + up * hy + 0.035 * kH * Math.sin(Math.PI * w));
        ft.fyaw = ft.pyaw + wrap(ft.tyaw - ft.pyaw) * s;
      }
    }
  }
  // how far each ankle is now from where it'll be stood (solveLegs brings it in as draw goes 1 to 0)
  drawFeet() {
    const r = this.r; this.draw = 1; this.tip0 = this.c._sit.tip || 0;
    for (let i = 0; i < 2; i++) { const p = r.parts[i ? 'lLegR' : 'lLegL'], ft = this.feet[i], q = p.body.quaternion, b = p.body.position; _v.copy(this.leg[i].ank).sub(p.def.center).applyQuaternion(_q.set(q.x, q.y, q.z, q.w));
      ft.dx = b.x + _v.x - ft.ax; ft.dy = b.y + _v.y - ft.ay; ft.dz = b.z + _v.z - ft.az; if (Math.hypot(ft.dx, ft.dy, ft.dz) > 0.9) this.draw = 0; }
    // (GETTING UP FORWARDS with both feet on the floor: that's where they stand till the hips are over them. Drawn back under the hips, still over the seat, their legs went down through the bed)
    const g = this.c.glide, sn = Math.sin(r.yaw), cs = Math.cos(r.yaw); this.up = this.draw > 0 && !!g && (g.x - g.x0) * sn + (g.z - g.z0) * cs > 0.4 && this.feet.every(f => Math.abs(f.dy) < 0.09 && f.dx * sn + f.dz * cs > 0.1);
    if (this.up) for (let _i7 = 0, _n7 = this.feet; _i7 < _n7.length; _i7++) { const ft = _n7[_i7]; ft.px = ft.tx = ft.ax += ft.dx; ft.pz = ft.tz = ft.az += ft.dz; ft.dx = ft.dz = 0; }
  }
  // two-bone IK for both legs from the ankle spots; lowers the hips if a leg can't reach (no stretched legs, no sliding)
  solveLegs(dropOk) {
    const r = this.r, P = r.pose, root = r.root, sx = (this._s || this.scales())[0];
    const yaw = r.yaw, sn = Math.sin(yaw), cs = Math.cos(yaw), sz = r.shiftZ || 0, sw = r.swayX || 0;
    const bx = root.x + sn * sz + cs * sw, bz = root.z + cs * sz - sn * sw;
    let by = FLOOR.up + r.bob + r.rootFloor();
    // hips and ankles in the body's own frame
    for (let pass = 0; pass < 2; pass++) {
      let drop = 0;
      for (let i = 0; i < 2; i++) {
        const ft = this.feet[i], leg = this.leg[i];
        _H.copy(leg.hip).sub(this.pelA).applyQuaternion(P.pelvis).add(this.pelA);
        const wx = root.x + (ft.ax - root.x) / sx - bx, wz = root.z + (ft.az - root.z) / sx - bz;
        _T.set(wx * cs - wz * sn, ft.ay - by, wx * sn + wz * cs);
        ft.lx = _T.x; ft.ly = _T.y; ft.lz = _T.z; ft.hx = _H.x; ft.hy = _H.y; ft.hz = _H.z;
        if (pass === 0) ft.stretch = false;
        // (a foot about to land counts more and more over the end of its swing, not all at once)
        const wk = ft.stance ? 1 : sstep(0.75, 1, ft.w);
        if (wk > 0) { const L = leg.LM * (0.992 + 0.005 * this.idleW), tx = _T.x - _H.x, tz = _T.z - _H.z, dh2 = tx * tx + tz * tz;
          let need = dh2 < L * L ? _H.y - (_T.y + Math.sqrt(L * L - dh2)) : 0.3 * this.kH;
          // (a planted foot that's somehow miles out of reach (another player catching up after a stall): lifted and put
          // back down under them rather than hauling the hips down after it)
          if (pass === 0 && ft.stance && need > (this.c.glide ? 0.035 : 0.15) * this.kH) ft.stretch = true;      // (sooner getting up out of a chair: their hips went down a foot after it first)
          const behind = ft.stance && _T.z < _H.z;
          if (behind) { need = Math.min(need, 0.085 * this.kH);       // (a trailing leg never drags the hips right down: it's about to lift)
            // (and lifts a couple of frames early rather than late: near full stretch what it needs grows fast)
            const dh = Math.sqrt(dh2) + this.vb * 0.012, nAhead = dh < L ? _H.y - (_T.y + Math.sqrt(L * L - dh * dh)) : 1;
            if (pass === 0 && nAhead > 0.075 * this.kH) ft.stretch = true; }
          drop = Math.max(drop, need * wk); }
      }
      // (lowered no faster than ~2 m/s more than last frame: a foot left far behind (another player catching up after a stall)
      // is lifted and put down again under them, never the whole body dropping a quarter of a metre in one frame)
      if (pass === 0) this.dropNow = 0;
      // (and let back up no faster than ~1.2 m/s: when a stretched leg lifts off, the hips rise smoothly, never pop up)
      if (pass === 0 && dropOk) { const dp = this.dropPrev || 0, st = this.dtLast || 0.016;
        const d = Math.max(0, Math.min(drop, 0.3 * this.kH, dp + 2 * st + 0.004), dp - 1.2 * st - 0.002);
        if (d > 1e-4) { this.dropNow = d; r.bob -= d; by -= d; continue; } }
      break;
    }
    const dw = this.draw > 0 ? sstep(0, 1, this.draw) : 0;
    for (let i = 0; i < 2; i++) {
      const ft = this.feet[i], leg = this.leg[i], qU = P[LEG[i * 2]], qL = P[LEG[i * 2 + 1]];      // (the thigh's turn, the shin's: by their names in a list, not by names stuck together afresh)
      _H.set(ft.hx, ft.hy, ft.hz); _T.set(ft.lx, ft.ly, ft.lz); if (dw) { _T.x += (ft.dx * cs - ft.dz * sn) * dw; _T.y += ft.dy * dw + 0.025 * Math.sin(Math.PI * dw); _T.z += (ft.dx * sn + ft.dz * cs) * dw; }
      const L1 = leg.L1, L2 = leg.L2;
      _n.subVectors(_T, _H); let d = _n.length(); if (d < 1e-6) { _n.set(0, -1, 0); d = 1e-6; } else _n.multiplyScalar(1 / d);
      d = clamp(d, Math.abs(L1 - L2) + 1e-3, leg.LM * 0.9995);
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      // the knee points where the foot does (out a little round a belly)
      const fy = (ft.fyaw - r.yaw) * (1 - dw);
      _P.set(Math.sin(fy) + ft.side * 0.25 * this.heavy * (1 - dw), 0, Math.cos(fy));
      _v3.copy(_P).addScaledVector(_n, -_P.dot(_n)); if (_v3.lengthSq() < 1e-6) _v3.set(0, 0, 1); _v3.normalize();
      _K.copy(_H).addScaledVector(_n, a).addScaledVector(_v3, hh);
      _u.subVectors(_K, _H).normalize(); _s.copy(_H).addScaledVector(_n, d).sub(_K).normalize();
      limbQuat(qU, leg.vT, _u, _P);
      limbQuat(qL, leg.vS, _s, _P);
      // the foot: flat on the floor (or rolled to its pitch) whatever the shin's doing, within what an ankle can do
      _v.copy(_Z).applyQuaternion(qL); const rigid = Math.atan2(-_v.y, Math.hypot(_v.x, _v.z)); ft.rigid = rigid;
      if (!ft.stance) {        // in the air: the ankle points the toes after toe-off, comes back to neutral, then sets for landing
        const hl = 1 - 0.6 * clamp(this.c.heels || 0, 0, 1), w = ft.w, hs = ev3(ST_PITCH, 0, this.run, this.spr) * hl;
        const rel = ft.ank0 * hl * (1 - sstep(0, 0.55, w)), gw = sstep(0.6, 1, w);
        ft.pitch = (rigid + rel) * (1 - gw) + hs * gw;
      }
      ft.ankRel = ft.pitch - rigid;
      const fp = r.footPose && r.footPose[SHINS[i]];
      if (fp) { _F.setFromAxisAngle(_Y, fy).multiply(_q.setFromAxisAngle(_X, (this.c.dress && !ft.stance ? 0 : ft.pitch) + this.tip0 * dw));      // (a long dress: the swinging foot kept flat and pointing forward)
        fp.q.copy(qL).invert().multiply(_F);
        const amax = this.c.dress ? 1.6 : 0.85, ang = 2 * Math.acos(clamp(Math.abs(fp.q.w), 0, 1)); if (ang > amax) fp.q.slerp(_qi.identity(), 1 - amax / ang); }
    }
  }
  // Called by the ragdoll just before it places the body (after the walking's moved it): the legs again, from where it
  // really is now, if nobody's posed over them. Otherwise the feet ease back to plain
  late() {
    const r = this.r;
    if (this.frame !== r.frameNo || !this.written) { this.relax(); return; }
    const eye = Gait.eye; if (eye && !(this.draw > 0)) { const ex = r.root.x - eye.x, ez = r.root.z - eye.z; if (ex * ex + ez * ez > 256) return; }
    const P = r.pose; for (let i = 0; i < 4; i++) { const a = P[LEG[i]], b = this.wq[i]; if (a.x !== b.x || a.y !== b.y || a.z !== b.z || a.w !== b.w) { this.relax(); return; } }
    // (nothing's moved since the legs were solved this frame (stood about, most of a crowd): they're right as they are)
    if (r.root.x === this.sx0 && r.root.z === this.sz0 && r.yaw === this.sy0 && r.bob === this.bob1 && (r.swayX || 0) === this.sw0 && (r.shiftZ || 0) === this.sh0 && r.pose.pelvis.equals(this.pq0)) return;
    if (r.bob === this.bob1) r.bob = this.bob0;        // (the hips' own height again, before this frame's lowering, if nobody's changed it)
    if (this.need) this.place();       // (a swinging foot goes with the hips, which have moved on, and so does a heel that's coming up)
    this.solveLegs(true); this.bob1 = r.bob; this.dropFinal = this.dropNow;
    for (let i = 0; i < 4; i++) this.wq[i].copy(P[LEG[i]]);
  }
  owns(name) { const i = LEG.indexOf(name); if (i < 0 || !this.written || this.frame !== this.r.frameNo) return false; const a = this.r.pose[name], b = this.wq[i]; return a.x === b.x && a.y === b.y && a.z === b.z && a.w === b.w; }
  relax() {
    const r = this.r; if (r.swayX) r.swayX *= 0.8; if (Math.abs(r.swayX) < 1e-4) r.swayX = 0; r.jiggle = 0;
    if (this.c.seated && !this.c.down && r.mode === 'anim' && this.c._sit) { seatFeet(this.c); return; }      // (sat down: flat on the floor)
    if (r.footPose) for (const n in r.footPose) { const q = r.footPose[n].q; if (q.w < 0.99999) q.slerp(_qi.identity(), 0.2); }
  }
}

// A body copied part by part from someone else's game (the host's squad on a guest's): no gait runs here, so its feet are
// set from its shins: flat on the floor when they're down there, the ankle easing back to plain in the air
const _qs = new THREE.Quaternion(), _qf = new THREE.Quaternion();
export function netFeet(r) {
  if (!r.footPose || !r.footAxes) return;
  for (let _i8 = 0, _n8 = SHINS; _i8 < _n8.length; _i8++) { const name = _n8[_i8];
    const fp = r.footPose[name], fa = r.footAxes[name], part = r.parts[name]; if (!fp || !fa || !part) continue;
    const b = part.body, q = b.quaternion; _qs.set(q.x, q.y, q.z, q.w);
    _v.copy(fa.ankle).sub(part.def.center).applyQuaternion(_qs);
    const ay = b.position.y + _v.y, fl = FLOOR.at ? FLOOR.at(b.position.x + _v.x, b.position.z + _v.z) : 0;
    const down = 1 - sstep(0.04, 0.12, ay - (fl + FLOOR.up + fa.ankle.y));
    _v.copy(_Z).applyQuaternion(_qs); const yaw = Math.atan2(_v.x, _v.z);
    _qf.setFromAxisAngle(_Y, yaw); _qf.premultiply(_q.copy(_qs).invert());          // (flat, pointing where the shin does)
    fp.q.copy(_qi.identity()).slerp(_qf, down);
    const ang = 2 * Math.acos(clamp(Math.abs(fp.q.w), 0, 1)); if (ang > 0.85) fp.q.slerp(_qi.identity(), 1 - 0.85 / ang);
  }
}
