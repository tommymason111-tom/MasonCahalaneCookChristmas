// WHAT A COLD-WATER SWIMMER DOES WITH THEMSELVES: every move of theirs as a pose worked out from the time, and nothing else, so whoever's got a body like the family's (ragdoll.js) can do any of
// them: a full neighbour (lido.js), or one of the crowd, who has them worked out beforehand.
//   MOVES.<name> = { D: how long, once through, loop, wet: they're in the water for it, pose(r, u, t) }      u: how far through (0..1), t: seconds (for the little shakes)
// Which way: a limb is aimed at (x, y, z) as they face it: x their left, y up, z in front.
import { Quaternion, Vector3 } from 'three';

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), _q = new Quaternion(), sin = Math.sin, cos = Math.cos;
const sm = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
// both arms (or legs) the same, one each side
const arms = (r, x, y, z, a, b, c) => { r.aim('uArmL', x, y, z); r.aim('uArmR', -x, y, z); r.aim('lArmL', a, b, c); r.aim('lArmR', -a, b, c); };
const legs = (r, x, y, z, a, b, c) => { r.aim('uLegL', x, y, z); r.aim('uLegR', -x, y, z); r.aim('lLegL', a, b, c); r.aim('lLegR', -a, b, c); };
const lean = (r, p, c = p) => { r.pose.pelvis.setFromAxisAngle(X, p); r.pose.chest.setFromAxisAngle(X, c); };
const tip = (r, n, ax, a) => r.pose[n].premultiply(_q.setFromAxisAngle(ax === 0 ? X : ax === 1 ? Y : Z, a));

// (a slow, stately breaststroke with the hat kept dry: [when, upper arm, forearm, thigh, shin] of the left side)
const STROKE = [
  [0.00, 0.14, -0.06, 1, -0.10, -0.02, 1, 0.09, -0.24, -1, 0.04, -0.10, -1],
  [0.28, 0.14, -0.06, 1, -0.10, -0.02, 1, 0.09, -0.24, -1, 0.04, -0.10, -1],
  [0.50, 0.85, -0.12, 0.55, 0.75, -0.38, 0.55, 0.09, -0.24, -1, 0.04, -0.10, -1],
  [0.66, 0.62, -0.72, 0.18, -0.50, -0.22, 0.85, 0.30, -0.70, -0.60, 0.12, 0.10, -1],
  [0.78, 0.34, -0.55, 0.72, -0.34, 0.10, 0.95, 0.52, -0.85, -0.22, 0.42, 0.05, -0.9],
  [0.89, 0.20, -0.22, 1, -0.14, 0.02, 1, 0.55, -0.42, -0.72, 0.55, -0.28, -0.8],
  [1.00, 0.14, -0.06, 1, -0.10, -0.02, 1, 0.09, -0.24, -1, 0.04, -0.10, -1]];
const _k = new Float32Array(12);
function stroke(u) { let i = 1; while (i < STROKE.length - 1 && STROKE[i][0] < u) i++; const A = STROKE[i - 1], B = STROKE[i], k = sm(A[0], B[0], u); for (let j = 0; j < 12; j++) _k[j] = mix(A[j + 1], B[j + 1], k); return _k; }

export const MOVES = {
  // arms wrapped round themselves, shoulders up round their ears, knees knocking
  hug: { D: 4, loop: 1, pose(r, u, t) { const s = sin(t * 2.1) * 0.05; arms(r, 0.30, -0.92, 0.30, -0.80, 0.30 + s, 0.62); r.aim('lArmR', 0.86, 0.02 - s, 0.62); tip(r, 'chest', 0, 0.13); } },
  // go on! In you go! (one arm out at the water, scooping them all in)
  egg: { D: 1.1, loop: 1, pose(r, u, t) { const k = 0.5 - 0.5 * cos(u * 6.283); r.aim('uArmR', -0.34, -0.25 + 0.4 * k, 0.9); r.aim('lArmR', -0.05, 0.10 + 0.75 * k, 1 - 0.35 * k); r.aim('uArmL', 0.30, -0.92, 0.30); r.aim('lArmL', -0.80, 0.28, 0.62); tip(r, 'chest', 0, 0.10 + 0.05 * k); } },
  // stood in it up to the chest, hands feeling along the top
  scull: { D: 3.2, loop: 1, wet: 1, pose(r, u, t) { const a = sin(u * 6.283), b = cos(u * 6.283); arms(r, 0.62, -0.52, 0.42 + 0.12 * a, 0.62 + 0.35 * a, 0.02 + 0.05 * b, 0.80 - 0.25 * a); tip(r, 'chest', 1, 0.08 * a); } },
  // in up to the neck with their arms round themselves, only their head out (whoever's doing it is let down in the water too)
  neck: { D: 4, loop: 1, wet: 1, pose(r, u, t) { MOVES.hug.pose(r, u, t); tip(r, 'chest', 0, 0.05); } },
  // both arms up: WAHEY!
  cheer: { D: 0.7, loop: 1, pose(r, u, t) { const k = sin(u * 6.283); arms(r, 0.42, 1, 0.12, 0.10 + 0.10 * k, 1, 0.10 + 0.12 * k); tip(r, 'chest', 0, -0.10); } },
  // hands up over their face, turned away: it's coming at them
  shield: { D: 1, pose(r, u, t) { const k = sin(t * 13) * 0.06; arms(r, 0.34, -0.10, 0.92, -0.50, 0.95 + k, 0.10); tip(r, 'chest', 1, 0.42); tip(r, 'chest', 0, -0.10); } },
  // a great armful of water: back, down along the top of it, and up at whoever it's for (it leaves at SCOOP)
  scoop: { D: 0.62, wet: 1, pose(r, u, t) { const back = sm(0, 0.28, u) * (1 - sm(0.28, 0.5, u)), go = sm(0.28, 0.58, u), end = sm(0.72, 1, u), z = mix(mix(0.42, -0.35, back), 1, go), y = mix(-0.55, 0.30, sm(0.42, 0.7, u)) - 0.35 * end; arms(r, 0.42 - 0.22 * go, y, z, 0.12, y + 0.25 + 0.3 * go, 0.4 + 0.7 * z); tip(r, 'chest', 0, 0.28 * go * (1 - end) - 0.10 * back); tip(r, 'chest', 1, -0.10 * back); } },
  // flat out with both arms, one after the other
  flurry: { D: 0.42, loop: 1, wet: 1, pose(r, u, t) { const a = sin(u * 6.283), b = sin(u * 6.283 + 2.6); r.aim('uArmL', 0.42, -0.35 + 0.35 * a, 0.75); r.aim('lArmL', 0.10, -0.10 + 0.75 * a, 0.9); r.aim('uArmR', -0.42, -0.35 + 0.35 * b, 0.75); r.aim('lArmR', -0.10, -0.10 + 0.75 * b, 0.9); tip(r, 'chest', 1, 0.16 * a); tip(r, 'chest', 0, 0.10); tip(r, 'head', 1, 0.45); tip(r, 'head', 0, 0.12); } },
  // limbering up for it: both arms going round like windmills
  windmill: { D: 0.8, loop: 1, pose(r, u, t) { const a = u * 6.283, b = a + 2.4; r.aim('uArmL', 0.38, sin(a), cos(a)); r.aim('lArmL', 0.22, sin(a - 0.25), cos(a - 0.25)); r.aim('uArmR', -0.38, sin(b), cos(b)); r.aim('lArmR', -0.22, sin(b - 0.25), cos(b - 0.25)); tip(r, 'chest', 1, 0.10 * sin(a)); } },
  // THE BOMB: knees up to the chin, arms round them (u: how far tucked)
  tuck: { D: 0.3, air: 1, pose(r, u, t) { const k = sm(0, 1, u); lean(r, mix(0.05, 0.10, k), mix(0.10, 0.52, k)); legs(r, 0.10 + 0.10 * k, mix(-1, 0.42, k), mix(0.15, 0.95, k), 0.03, mix(-1, -0.86, k), mix(-0.45, -0.30, k)); arms(r, mix(0.55, 0.30, k), mix(0.55, -0.58, k), mix(0.4, 0.85, k), mix(0.2, -0.62, k), mix(0.9, -0.22, k), mix(0.2, 0.78, k)); tip(r, 'head', 0, 0.18 * k); } },
  // jumping in, holding their nose
  hop: { D: 0.4, air: 1, pose(r, u, t) { const k = sm(0, 1, u); lean(r, 0.06, 0.10); legs(r, 0.10, -1, 0.10 + 0.35 * k, 0.05, -1, -0.10 - 0.55 * k); r.aim('uArmR', -0.42, -0.10, 0.80); r.aim('lArmR', 0.62, 0.88, 0.18); r.aim('uArmL', 0.7, 0.75 * k, 0.1); r.aim('lArmL', 0.4, 1, 0.1); } },
  // one slow length after another
  swim: { D: 2.7, loop: 1, flat: 1, wet: 1, pose(r, u, t) { const k = stroke(u), up = sm(0.36, 0.60, u) * (1 - sm(0.66, 0.92, u)); lean(r, 1.24 - 0.16 * up, 1.12 - 0.26 * up); arms(r, k[0], k[1], k[2], k[3], k[4], k[5]); legs(r, k[6], k[7], k[8], k[9], k[10], k[11]); tip(r, 'head', 0, -0.10 + 0.12 * up); } },
  // turning round at the end of one: upright, treading water
  tread: { D: 1.4, loop: 1, flat: 1, wet: 1, pose(r, u, t) { const a = sin(u * 6.283), b = cos(u * 6.283); lean(r, 0.34, 0.30); r.aim('uLegL', 0.22, -0.88, 0.30 + 0.28 * a); r.aim('lLegL', 0.12, -0.9, -0.40 + 0.2 * b); r.aim('uLegR', -0.22, -0.88, 0.30 - 0.28 * a); r.aim('lLegR', -0.12, -0.9, -0.40 - 0.2 * b); arms(r, 0.70, -0.34, 0.45, 0.45 + 0.35 * b, -0.04, 0.8 - 0.3 * b); } },
  // a toe in the water: down it goes, ever so slowly... and OUT again, and hopping about holding it (it touches at TOE; r.bob is a hop's height)
  toe: { D: 3.6, air: 1, pose(r, u, t) { const down = sm(0.06, 0.40, u) * (1 - sm(0.44, 0.50, u)), ow = sm(0.44, 0.50, u) * (1 - sm(0.90, 1, u)), h = sin(t * 15) * ow, y = Math.abs(sin((u - 0.5) * 3.6 * 7)) * ow * 0.055; lean(r, 0.05 * down, 0.22 * down - 0.10 * ow); r.aim('uLegR', -0.05, -1, 0.06 + 0.14 * down + 0.12 * ow); r.aim('lLegR', -0.03, -1, -0.05 - 0.34 * down - 0.18 * ow);
    r.aim('uLegL', 0.07, -1 + 0.90 * ow, 0.05 + 0.52 * down + 0.95 * ow); r.aim('lLegL', 0.05, -1, 0.06 * down - 0.42 * ow + 0.14 * h); const w = 0.18 * sin(t * 5) * down; r.aim('uArmL', mix(0.30, 0.95, down) + 0.3 * ow, -0.75 + 0.70 * down + 0.75 * ow + w, 0.32 - 0.1 * down); r.aim('lArmL', mix(-0.6, 0.9, down) - 0.25 * ow, 0.2 + 0.15 * down + 0.8 * ow + 0.25 * h, 0.5 - 0.3 * down); r.aim('uArmR', -mix(0.30, 0.95, down) - 0.3 * ow, -0.75 + 0.70 * down + 0.75 * ow - w, 0.32 - 0.1 * down); r.aim('lArmR', mix(0.6, -0.9, down) + 0.25 * ow, 0.2 + 0.15 * down + 0.8 * ow - 0.25 * h, 0.5 - 0.3 * down); tip(r, 'head', 0, 0.38 * down - 0.22 * ow); r.hop = y - 0.10 * down; } },
  // halfway up the steps and the wind gets them: elbows in, fists up, up on their toes
  brr: { D: 0.5, loop: 1, pose(r, u, t) { const k = sin(t * 19) * 0.07; arms(r, 0.30, -0.80, 0.35, -0.30, 0.95 + k, 0.42); tip(r, 'chest', 0, 0.18); tip(r, 'chest', 1, 0.10 * sin(t * 6)); } },
  // no. No, no, no. (on towels)
  nono: { D: 1.8, pose(r, u, t) { const k = sm(0, 0.15, u) * (1 - sm(0.8, 1, u)); tip(r, 'head', 1, sin(u * 6.283 * 2.5) * 0.36 * k); tip(r, 'head', 0, 0.14 * k); } },
};
export const SCOOP = 0.52, TOE = 0.42;      // (how far through a scoop the water leaves their hands; how far through a toe's in)

// THE SHIVERS, over the top of anything: they come in fits, a quick little tremble through the chest and arms (much: 0..1), and give how hard it's going just now (for the teeth)
export function shiver(r, t, much, ph = 0) {
  if (much < 0.02) return 0; const fit = 0.35 + 0.65 * sm(-0.2, 0.7, sin(t * 0.9 + ph) + 0.5 * sin(t * 2.3 + ph * 2)), a = much * fit, w = t * 58 + ph, p = r.pose;
  p.chest.premultiply(_q.setFromAxisAngle(Y, sin(w) * 0.020 * a)); p.chest.premultiply(_q.setFromAxisAngle(Z, sin(w * 1.13 + 1) * 0.013 * a)); p.head.premultiply(_q.setFromAxisAngle(X, sin(w * 1.07 + 2) * 0.016 * a));
  p.uArmL.premultiply(_q.setFromAxisAngle(X, sin(w * 0.97 + 1) * 0.034 * a)); p.lArmL.premultiply(_q.setFromAxisAngle(X, sin(w * 1.03 + 2) * 0.055 * a)); p.uArmR.premultiply(_q.setFromAxisAngle(X, sin(w * 1.01 + 4) * 0.034 * a)); p.lArmR.premultiply(_q.setFromAxisAngle(X, sin(w * 0.99) * 0.055 * a)); return a; }
