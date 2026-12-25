// HOW YOU HOLD THINGS: where each one sits in the hand you see (in a headset it hangs on the controller, on a screen on the camera), so it's really in it:
// the fingers and the thumb closed on it, a handle down the middle of the fist, a tray on the flat of the hand. Either hand: the left's worked out for itself.
//
// All of it's measured from the hand's own skin and bones, bent as hands.js bends them ($ tools: every finger closed a fiftieth at a time till it touched).
// A hand's own three ways:  F the way the knuckles face, N straight out of the palm, A along the fist from the thumb's side to the little finger's.
//
// Seven ways of holding, and a thing says which (SPEC below, or addHoldSpecs from wherever it's made):
//   { axis, up, at, r }       a fist round it. axis: its own way that runs down through the fist, out past the little finger; up: its own way that faces back
//                             at you; at: the point of it in the middle of the fist; r: how thick it is there. It stands straight up when your hand's out in front
//      + tool: 1              ...pointed ahead of you out of the thumb's side, level (a scoop, a spoon, a knife)
//      + hang: 1              ...hung from the fist, palm down (a bag, a coat). axis: along its handle; up: its own up
//   { cradle: r, axis, up, at }  the same from underneath, palm up, across you (a hot dog)
//   { r }                     round, in the palm
//   { palm: [x, z], fwd }     sat on the flat of your hand (a pudding, a tub); that spot of it over the middle of the palm
//   { under: [x, z], fwd, t } flat, by its near edge: fingers underneath, thumb on top (a plate, a book, a mince pie). t: how thick it is there, if not all of it
//   { card: t, front, up, at } stood up, its front to you, by the edge on the hand's side: fingers behind, thumb in front (a photo, a phone). at: that edge, on the right
//   { tips: r, at, pinch, up }  between finger and thumb (a sweet, a slice of lemon). pinch: its own way that goes from the thumb to the finger
//   { rest, fwd }             the old way of saying it: sorted into one of those by its size
// Lengths are the thing's own, before food's made bigger than life.
import * as THREE from 'three';
import { FOODS } from './config.js';
import { FISTLINE, KNUCKLES } from './hands.js';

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
  [0.004, 0.006, 0, 1.00, 0.06, 0.08, 0.06, 0.06, 0.20, 0.53], [0.010, 0.006, 0, 0.85, 0.06, 0.08, 0.06, 0.06, 0.20, 0.25], [0.018, 0.006, 0, 1.00, 0.06, 0.08, 0.06, 0.06, 0.00, 0.60],
  [0.028, 0.006, 0, 0.75, 0.06, 0.08, 0.06, 0.06, -0.20, 0.02], [0.040, 0.006, 0, 0.70, 0.06, 0.08, 0.06, 0.06, -0.30, -0.08], [0.055, 0.006, 0, 0.58, 0.06, 0.08, 0.06, 0.06, -0.38, -0.23]];
const CARD = [      // (by how thick it is: its front, and the edge in the crook of the hand)
  [0.004, 0.032, 0.012, 0.15, 0.52, 0.54, 0.50, 0.44, 0.25, -0.75], [0.009, 0.038, 0.012, 0.23, 0.46, 0.48, 0.44, 0.38, 0.37, -0.78], [0.015, 0.032, 0.012, 0.20, 0.46, 0.48, 0.44, 0.38, 0.40, -0.80], [0.026, 0.026, 0.012, 0.03, 0.40, 0.46, 0.42, 0.32, 0.20, -0.83], [0.050, 0.038, 0.012, 0.08, 0.14, 0.20, 0.18, 0.12, 0.37, -0.82]];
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
