// HOW YOU HOLD THINGS: where each one sits in the hand you see (in a headset it hangs on the controller, on a screen on the camera), so it's really in it:
// the fingers and the thumb closed on it, a handle down the middle of the fist, a tray on the flat of the hand. Either hand: the left's worked out for itself.
//
// All of it's measured from the hand's own skin and bones, bent as hands.js bends them (every finger closed a fiftieth at a time till it touched).
// A hand's own three ways:  F the way the knuckles face, N straight out of the palm, A along the fist from the thumb's side to the little finger's.
//
// Ways of holding, and a thing says which (SPEC below, or addHoldSpecs from wherever it's made):
//   { axis, up, at, r }       a fist round it. axis: its own way that runs down through the fist, out past the little finger; up: its own way that faces back
//                             at you; at: the point of it in the middle of the fist; r: how thick it is there. It stands straight up when your hand's out in front
//      broad                  ...how thick it is the other way, if that's more (a flat bottle, a clock): the fingers reach round the corner of it
//      out, not up            ...its own way that points out from the palm, whichever hand (a glass's handle, clear of your fingers)
//      on                     ...that much further out into the fingers (a mug's handle)
//      + tool: 1              ...pointed ahead of you out of the thumb's side, level (a scoop, a spoon, a knife)
//      + lay: 1               ...the same, but flat, along the palm with your thumb on top (a remote). up: its top. lay: how wide, if it's a wide one
//      + hang: 1              ...hung from the fist, palm down (a bag, a coat). axis: along its handle; up: its own up (back, not axis: its own way that faces back at you, whichever hand)
//   { cradle: r, axis, up, at }  the same from underneath, palm up, across you (a hot dog)
//   { r }                     round, in the palm
//   { palm: [x, z], fwd }     sat on the flat of your hand (a pudding, a tub); that spot of it over the middle of the palm
//   { under: [x, z], fwd, t } flat, by its near edge: fingers underneath, thumb on top (a plate, a book, a mince pie). t: how thick it is there, if not all of it
//                             (palm: 1 or under: 1 with up and at: a thing whose own up isn't y, the spot said outright)
//   { card: t, front, up, at } stood up, its front to you, by the edge on the hand's side: fingers behind, thumb in front (a photo, a phone). at: that edge, on the right
//   { tips: r, at, pinch, up }  between finger and thumb (a sweet, a slice of lemon). pinch: its own way that goes from the thumb to the finger
//      in, not pinch          ...its own way that points in to the palm, whichever hand (a little cup's handle)
//   { rest, fwd }             the old way of saying it: sorted into one of those by its size
// Lengths are the thing's own, before food's made bigger than life.
import * as THREE from 'three';
import { FOODS } from './config.js';
import { FISTLINE, KNUCKLES } from './ownhand.js';

// ---------------- THE HAND, MEASURED. The middle of what it's round: how far F and how far N from the wrist's own nought (and A for a ball); then thumb, index, middle, ring, little finger, and the thumb's swing and dip
const WRAP = [      // (by thickness: the radius in metres)
  [0.004, 0.006, -0.0016, 1.00, 1.00, 1.00, 1.00, 1.00, 0.02, 0.17], [0.0075, 0.009, 0.0019, 1.00, 0.90, 0.96, 0.90, 0.86, 0.05, 0.15], [0.010, 0.012, 0.0031, 0.90, 0.74, 0.90, 0.84, 0.76, -0.20, -0.15],
  [0.0125, 0.012, 0.0060, 0.80, 0.70, 0.82, 0.78, 0.70, -0.20, -0.40], [0.016, 0.015, 0.0083, 0.95, 0.54, 0.74, 0.68, 0.58, -0.25, -0.33], [0.020, 0.015, 0.0129, 0.95, 0.48, 0.66, 0.62, 0.52, -0.35, -0.43],
  [0.025, 0.018, 0.0170, 0.97, 0.36, 0.58, 0.52, 0.42, -0.45, -0.43], [0.030, 0.018, 0.0225, 1.00, 0.34, 0.52, 0.46, 0.36, -0.65, -0.40], [0.035, 0.021, 0.0267, 0.97, 0.24, 0.44, 0.40, 0.30, -0.75, -0.60],
  [0.040, 0.021, 0.0321, 0.97, 0.24, 0.42, 0.36, 0.26, -0.85, -0.45], [0.045, 0.024, 0.0363, 0.95, 0.14, 0.36, 0.32, 0.22, -0.92, -0.45], [0.052, 0.024, 0.0438, 0.95, 0.16, 0.32, 0.28, 0.20, -1.05, -0.45], [0.060, 0.027, 0.0512, 0.92, 0.10, 0.28, 0.24, 0.16, -1.12, -0.50], [0.070, 0.027, 0.0617, 0.85, 0.12, 0.24, 0.22, 0.14, -1.25, -0.58]];
const BALL = [
  [0.028, 0.020, 0.020, 1.00, 0.54, 0.52, 0.50, 0.56, -0.38, 0.02, 0.026], [0.036, 0.025, 0.022, 1.00, 0.46, 0.32, 0.28, 0.32, -0.45, 0.02, 0.034], [0.045, 0.030, 0.036, 1.00, 0.28, 0.30, 0.30, 0.28, -0.80, -0.28, 0.026],
  [0.055, 0.035, 0.043, 1.00, 0.24, 0.22, 0.18, 0.16, -0.80, 0.20, 0.034], [0.065, 0.040, 0.053, 0.85, 0.18, 0.16, 0.14, 0.12, -0.85, 0.22, 0.034]];
const TIPS = [
  [0.005, 0.038, 0.030, 0.53, 0.52, 0.58, 0.64, 0.70, 0.07, -0.50, 0.008], [0.009, 0.030, 0.030, 1.00, 0.54, 0.60, 0.66, 0.72, -0.13, 0.15, 0.008], [0.014, 0.030, 0.030, 0.90, 0.50, 0.56, 0.62, 0.68, -0.05, -0.18, 0.008],
  [0.020, 0.030, 0.046, 0.63, 0.46, 0.52, 0.58, 0.64, -0.40, -0.10, -0.004], [0.027, 0.030, 0.054, 0.35, 0.42, 0.48, 0.54, 0.60, -0.35, -0.45, -0.004]];
const UNDER = [      // (by how thick it is: its near edge, and its underneath)
  [0.004, 0.006, 0, 0.25, 0.06, 0.08, 0.06, 0.06, 0.43, -0.05], [0.008, 0.006, 0, 0.33, 0.06, 0.08, 0.06, 0.06, 0.33, 0.02], [0.013, 0.006, 0, 0.16, 0.06, 0.08, 0.06, 0.06, 0.36, -0.04], [0.018, 0.006, 0, 0.24, 0.06, 0.08, 0.06, 0.06, 0.16, 0.06], [0.023, 0.006, 0, 0.20, 0.06, 0.08, 0.06, 0.06, 0.13, 0.00], [0.028, 0.006, 0, 0.20, 0.06, 0.08, 0.06, 0.06, 0.08, -0.05], [0.034, 0.006, 0, 0.30, 0.06, 0.08, 0.06, 0.06, -0.07, 0.00], [0.044, 0.006, 0, 0.50, 0.06, 0.08, 0.06, 0.06, -0.24, -0.08], [0.055, 0.006, 0, 0.58, 0.06, 0.08, 0.06, 0.06, -0.38, -0.23]];
const CARD = [      // (by how thick it is: its front, and the edge in the crook of the hand)
  [0.004, 0.032, 0.012, 0.15, 0.52, 0.54, 0.50, 0.44, 0.25, -0.75], [0.009, 0.038, 0.012, 0.23, 0.46, 0.48, 0.44, 0.38, 0.37, -0.78], [0.015, 0.032, 0.012, 0.20, 0.46, 0.48, 0.44, 0.38, 0.40, -0.80], [0.026, 0.026, 0.012, 0.03, 0.40, 0.46, 0.42, 0.32, 0.20, -0.83], [0.050, 0.038, 0.012, 0.08, 0.14, 0.20, 0.18, 0.12, 0.37, -0.82]];
const LAY = [0, 0.015, 0.006, 0.95, 0.08, 0.32, 0.62, 0.72, 0.17, 0.15];      // (a remote, slantwise along the palm)
const PALM = { f: 0.02, n: 0.0145, a: 0.026, c: [0.0, 0.14, 0.14, 0.14, 0.14, 0.02, 0.17] };
const MID = 0.033;      // (the middle of the fist, along A)
// a hand held out in front of you: in a headset the top of the controller's handle leans 45 degrees away; on a screen the hand's turned to match (player.js FLAT_HELD)
export const LEAN = Math.PI / 4;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], nX = [-1, 0, 0], nY = [0, -1, 0], nZ = [0, 0, -1];
// each hand's own three ways; and the room's up, ahead and right, as the hand has them when it's held out
const UP = V(0, Math.cos(LEAN), -Math.sin(LEAN)), AHEAD = V(0, -Math.sin(LEAN), -Math.cos(LEAN));
const HAND = {}; for (const s of ['right', 'left']) { const m = s === 'left' ? -1 : 1, A = V(FISTLINE[0] * m, FISTLINE[1], FISTLINE[2]).normalize(), F = V(KNUCKLES[0] * m, KNUCKLES[1], KNUCKLES[2]); F.addScaledVector(A, -F.dot(A)).normalize(); HAND[s] = { m, A, F, N: V().crossVectors(F, A).multiplyScalar(m), SIDE: V(m, 0, 0) }; }      // (SIDE: out to that hand's own side)
// the turn that takes one pair of ways to another
const _a = new THREE.Matrix4(), _b = new THREE.Matrix4();
function frame(p, q, M) { const x = p.clone().normalize(), y = q.clone().addScaledVector(x, -q.dot(x)).normalize(); return M.makeBasis(x, y, V().crossVectors(x, y)); }
const turn = (p, q, P, Q) => new THREE.Quaternion().setFromRotationMatrix(frame(P, Q, _a).multiply(frame(p, q, _b).transpose()));
const at = (H, f, n, a) => V().addScaledVector(H.F, f).addScaledVector(H.N, n).addScaledVector(H.A, a);
const row = (T, r) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < r) i++; const A = T[i], B = T[i + 1], k = THREE.MathUtils.clamp((r - A[0]) / (B[0] - A[0]), 0, 1); return A.map((v, j) => v + (B[j] - v) * k); };
const fingers = (R) => ({ thumb: R[3], index: R[4], middle: R[5], ring: R[6], pinky: R[7], opp: [R[8], R[9]], held: true });
const SLANT = 0.25;      // (how far a tool's off the line of the fist, in radians)
const dir = (H, up, out, back) => V().addScaledVector(UP, up).addScaledVector(H.SIDE, out).addScaledVector(AHEAD, -back).normalize();

// where the hand itself goes, turned about the middle of its fist (from: two of its own ways, to: where they point)
function seat(H, p, q, P, Q) { const c = at(H, 0.015, 0.012, MID), r = turn(p, q, P, Q); return { p: c.clone().sub(c.clone().applyQuaternion(r)), q: r }; }
// { p, q: where it is in that hand, off the controller; pose: the fingers, and the hand's own turn } for one way of holding
function place(s, H, k, z) {
  const v = (a, d) => V(...(a || d)), pt = (a) => V(a[0] * k, a[1] * k, a[2] * k); let S = null, R, C, iq, ip;
  if (s.lay) {
    let mid = MID; R = [...LAY]; if (s.lay > 0.03 && s.lay !== 1) { const w = Math.min(1, (s.lay - 0.03) / 0.02); R[3] = 0.7; R[5] -= 0.08 * w; R[6] -= 0.2 * w; R[7] -= 0.24 * w; R[1] += Math.cos(0.7) * (0.002 + s.lay / 2 - 0.022); mid += Math.sin(0.7) * (0.002 + s.lay / 2 - 0.022); R[2] += Math.max(0, (s.t || 0.018) - 0.018) / 2; }      // (a wide one: over towards the fingers, and they're only just round its side)
    const rear = V().addScaledVector(H.A, Math.cos(0.7)).addScaledVector(H.F, -Math.sin(0.7)), d = dir(H, 0.12, -0.15, -1), up = dir(H, 1, -0.4, 0);
    S = seat(H, rear, H.N, d.clone().negate(), up); C = at(H, R[1], R[2], mid); iq = turn(v(s.axis, Z), v(s.up, Y), d.clone().negate(), up); ip = pt(s.at || [0, 0, 0]);
  } else if (s.tool) {
    R = row(WRAP, s.r * k); R[2] -= 0.0014; R[4] *= 0.8; const rear = V().addScaledVector(H.A, Math.cos(SLANT)).addScaledVector(H.F, -Math.sin(SLANT)), d = dir(H, 0.2, -0.35, -1);      // (the first finger a little looser, along the handle)
    S = seat(H, rear, H.F, d.clone().negate(), dir(H, -1, -0.7, -0.5)); C = at(H, R[1], R[2], MID); iq = turn(v(s.axis, Z), v(s.up, Y), d.clone().negate(), UP); ip = pt(s.at || [0, 0, 0]);
  } else if (s.axis || s.back) {      // a fist round it
    R = row(WRAP, (s.r ?? s.cradle) * k); const n = R[2]; if (s.broad) R = row(WRAP, (s.r * 0.35 + s.broad * 0.65) * k); C = at(H, R[1] + (s.on || 0), n, MID); ip = pt(s.at || [0, 0, 0]);
    S = s.hang ? seat(H, H.N, H.F, UP.clone().negate(), AHEAD) : s.cradle ? seat(H, H.N, H.F, UP, AHEAD) : seat(H, H.A, H.F, UP.clone().negate(), AHEAD);
    iq = s.back ? turn(v(s.back), v(s.up), H.F.clone().negate(), H.N.clone().negate()).premultiply(S.q) : s.out ? turn(v(s.axis), v(s.out), H.A, H.N).premultiply(S.q) : turn(v(s.axis), v(s.up, Z), H.A, s.hang ? H.N.clone().negate() : s.cradle ? H.N : H.F.clone().negate()).premultiply(S.q);
  } else if (s.palm) {
    R = [0, 0, 0, ...PALM.c]; S = seat(H, H.N, H.F, UP, dir(H, 0, -0.22, -1)); C = at(H, PALM.f, PALM.n, PALM.a); iq = turn(v(s.up, Y), v(s.fwd, nZ), UP, AHEAD); ip = s.at ? pt(s.at) : V(s.palm[0] * k, z.low, s.palm[1] * k);
  } else if (s.under) {
    const t = s.t ? s.t * k : z.h; R = row(UNDER, t); S = seat(H, H.N, H.F, UP, dir(H, 0, -0.22, -1)); C = at(H, R[1], R[2], 0.012); iq = turn(v(s.up, Y), v(s.fwd, nZ), UP, AHEAD); ip = s.at ? pt(s.at) : V(s.under[0] * k, z.low, s.under[1] * k);
  } else if (s.card !== undefined) {
    const t = s.card * k; R = row(CARD, t); S = seat(H, H.F, H.A, dir(H, -0.42, 0, -1), UP.clone().negate()); C = at(H, R[1] + t / 2, R[2], 0.02); iq = turn(v(s.front, Z), v(s.up, Y), H.F.clone().negate(), H.A.clone().negate()).premultiply(S.q); ip = pt(s.at); if (H.m < 0) { const side = V().crossVectors(v(s.up, Y), v(s.front, Z)); ip.addScaledVector(side, -2 * ip.dot(side)); }      // (the left hand has it by its other edge)
  } else if (s.tips !== undefined) {
    R = row(TIPS, s.tips * k); C = at(H, R[1], R[2], R[10]); S = seat(H, H.A, H.F, UP.clone().negate(), AHEAD); const pinch = s.in ? V().crossVectors(v(s.up, Y), v(s.in)).multiplyScalar(H.m) : v(s.pinch, Z); iq = turn(pinch, v(s.up, Y), H.F, H.A.clone().negate()).premultiply(S.q); ip = pt(s.at || [0, 0, 0]);
  } else {      // round
    R = row(BALL, s.r * k); C = at(H, R[1], R[2], R[10]); S = seat(H, H.A, H.F, dir(H, -0.8, -0.6, 0), AHEAD); iq = turn(v(s.up, Y), v(s.fwd, nZ), UP, AHEAD); ip = pt(s.at || [0, 0, 0]);
  }
  const p = C.applyQuaternion(S.q).add(S.p).sub(ip.applyQuaternion(iq)); return { p, q: iq, R, S };
}
// (the old way of saying it: a flat thing sat on the hand)
function sorted(s, z) { if (!s.rest) return s; if (z.wide > 0.075 && z.h > 0.07) return { ...s, palm: [0, 0] }; if (z.wide < 0.055) return { ...s, tips: Math.min(z.h / 2, 0.02), at: [0, (z.low + z.high) / 2, 0], pinch: s.fwd[0] ? Z : X }; return { ...s, under: [0, -s.fwd[2] * z.wide * 0.94] }; }
// (on a screen, drinking: how far your hand goes from where it'd be with a thin stem in it, so it's the rim that gets to your mouth. By the handle, that's a good way under it)
const sipOf = (s) => (s.under ? [-0.03, -0.1, -0.045] : s.tips !== undefined ? [0.06, -0.06, -0.035] : s.on ? [-0.012, -0.085, -0.02] : (s.r || 0) > 0.02 ? [0.01, -0.035, -0.015] : [0, 0, -0.02]);
// both hands at once: { right: { p, q, curl, pose }, left }. z: { low, high, h, wide }, how big it really is; k: how much bigger than it was made
export function holdOf(s, z = { low: 0, high: 0, h: 0.02, wide: 0.05 }, k = 1) {
  const T = sorted(s, z), K = s.rest ? 1 : k, o = {}, r = place(T, HAND.right, K, z), l = place(T, HAND.left, K, z), pose = { ...fingers(r.R), seat: { right: r.S, left: l.S }, sip: sipOf(T) }; for (const [n, g] of [['right', r], ['left', l]]) o[n] = { p: g.p, q: g.q, pose, curl: pose.middle }; return o; }

// ---------------- WHAT'S HELD WHICH WAY
const SPEC = {
  // drinks and tall things: held round the middle, top out of the thumb side
  can:      { axis: nY, up: Z, at: [0, 0, 0], r: 0.033 },
  beer:     { axis: nY, up: Z, at: [0, -0.04, 0], r: 0.031 },
  bat:      { axis: nY, up: X, at: [0, -0.1, 0], r: 0.013 },              // table tennis bat: shakehand grip, face along the palm
  pint:     { axis: nY, up: Z, at: [0, -0.012, 0], r: 0.036 },      // (pint.js: the nonic's radius a third of the way up)
  glass:    { axis: nY, up: Z, at: [0, -0.01, 0], r: 0.039 },
  cider:    { axis: nY, up: Z, at: [0, -0.04, 0], r: 0.031 },
  wine:     { axis: nY, up: Z, at: [0, -0.045, 0], r: 0.006 },        // by the stem
  mug:      { axis: nY, up: X, at: [0.0535, 0, 0], r: 0.0065, on: 0.006 },      // (by the handle, all but one of these)
  coffee:   { axis: nY, up: X, at: [0.055, 0.002, 0], r: 0.0055, on: 0.006 },
  cup:      { axis: nY, up: Z, at: [0, 0, 0], r: 0.034 },
  soft:     { axis: nY, up: Z, at: [0, 0, 0], r: 0.034 },
  sodagun:  { axis: nY, up: Z, at: [0, -0.02, 0], r: 0.016 },        // by its handle
  shake:    { axis: nY, up: Z, at: [0, -0.01, 0], r: 0.035 },
  fries:    { axis: nY, up: Z, at: [0, -0.025, 0], r: 0.028 },
  kebab:    { axis: nY, up: Z, at: [0, -0.03, 0], r: 0.034 },
  icecream: { axis: nY, up: Z, at: [0, -0.045, 0], r: 0.018 },
  broccoli: { axis: nY, up: Z, at: [0, -0.04, 0], r: 0.016 },
  // long things: gripped round the middle (or the handle end)
  choc:     { axis: X, up: Y, at: [0.035, 0, 0], r: 0.018 },
  carrot:   { axis: nZ, up: Y, at: [0, 0, -0.03], r: 0.014 },
  celery:   { axis: Z, up: Y, at: [0, 0, 0.05], r: 0.014 },
  cucumber: { axis: nZ, up: Y, at: [0, 0, 0.03], r: 0.02 },
  chicken:  { axis: nZ, up: Y, at: [0, 0, -0.055], r: 0.014 },      // by the bone
  // flat things: pinched through their thickness
  // flat food is held the right way up, sitting on the thumb and fingers, the
  // way you'd actually hold it to eat: rest = the item's bottom point that sits
  // on top of the fist, fwd = the item direction that points away from you
  burger:   { rest: [0, -0.045, 0], fwd: nZ },                  // buns level, bottom bun on the hand
  pizza:    { under: 1, at: [0, -0.008, 0.072], fwd: nZ, t: 0.014 },      // crust in the fingers, point out in front
  doughnut: { rest: [0, -0.02, 0.035], fwd: nZ },               // flat, held at its edge
  cookie:   { rest: [0, -0.008, 0.03], fwd: nZ },
  taco:     { cradle: 0.03, axis: X, up: Y, at: [0, 0.013, 0] },      // lying across your hand from underneath, filling up
  hotdog:   { cradle: 0.028, axis: X, up: Y, at: [0, 0, 0] },
  sausageroll: { cradle: 0.022, axis: X, up: Y, at: [0, 0, 0] },
  // the newer fast food
  nuggets:  { palm: [0, 0], fwd: nZ },          // the box, on the flat of your hand
  pasty:    { cradle: 0.026, axis: X, up: Y, at: [0, 0.011, 0] },
  onionrings: { rest: [0, -0.012, 0], fwd: nZ },
  burrito:  { cradle: 0.029, axis: X, up: Y, at: [0, 0, 0] },
  waffle:   { under: 1, at: [0, -0.012, 0.05], fwd: nZ, t: 0.018 },
  pancakes: { rest: [0, -0.025, 0], fwd: nZ },
  churros:  { axis: nY, up: Z, at: [0, -0.03, 0], r: 0.026 },          // the cup
  cupcake:  { axis: nY, up: Z, at: [0, -0.022, 0], r: 0.027 },
  baconbap: { rest: [0, -0.04, 0], fwd: nZ },
  crisps:   { axis: nY, up: Z, at: [0, -0.045, 0], r: 0.016 },  // bag upright, bottom in the fist
  baguette: { cradle: 0.022, axis: X, up: Y, at: [0.05, 0, 0] }, icedbun: { cradle: 0.024, axis: X, up: Y, at: [0, 0, 0] }, painchoc: { cradle: 0.019, axis: X, up: Y, at: [0, 0, 0] }, croissant: { cradle: 0.018, axis: X, up: Y, at: [0, 0, 0.01] },
  pretzel: { under: 1, at: [0, -0.007, 0.032], fwd: nZ, t: 0.016 }, swirl: { under: 1, at: [0, -0.011, 0.045], fwd: nZ, t: 0.026 },
  condiment: { axis: nY, up: Z, at: [0, 0.02, 0], r: 0.03 }, spirit: { axis: nY, up: Z, at: [0, -0.03, 0], r: 0.034 },
  dart: { tips: 0.005, at: [0, 0, 0.012], pinch: X, up: Y }, beermat: { card: 0.004, front: Y, up: nZ, at: [0.047, 0.001, 0] },
  magazine: { card: 0.006, front: Y, up: nZ, at: [0.085, 0, 0.04] }, lidlbag: { hang: 1, axis: X, up: Y, at: [0, 0.238, 0.035], r: 0.008 },
  // round things: in the palm
  apple: { r: 0.036 }, pear: { axis: nY, up: Z, at: [0, -0.012, 0], r: 0.034 }, orange: { r: 0.036 }, tomato: { r: 0.03 },
  pepper: { r: 0.034 }, sprout: { r: 0.028 }, cauliflower: { r: 0.04 },
  banana: { axis: X, up: Y, at: [0, 0.0, 0], r: 0.017 },
};


const cache = {}; let sizer = null;
// more things to hold (js/xmas/grips.js adds the Christmas food): same fields as SPEC above
export function holdSpec(type) { return SPEC[type] || null; }
export function addHoldSpecs(map) { Object.assign(SPEC, map); for (const k in cache) delete cache[k]; }
// (who knows how big each kind of food and drink is: foods.js, by way of grips.js)
export function sizedBy(f) { sizer = f; }
const bigFor = (type) => { const d = FOODS[type]; return !d || d.prop || d.drink || d.poop || d.hidden ? 1 : 1.6; };      // (as foods.js has it: food's made bigger than life)
// where it goes in that hand, in the space of the controller it hangs on: { p, q, curl, pose }. Worked out the first time each is asked for, then kept
export function holdTransform(type, side = 'right') {
  let c = cache[type]; if (!c) { const s = SPEC[type] || { r: 0.03 }; c = cache[type] = holdOf(s, sizer && FOODS[type] && (s.rest || s.palm || s.under) ? sizer(type) : undefined, bigFor(type)); } return c[side === 'left' ? 'left' : 'right']; }
