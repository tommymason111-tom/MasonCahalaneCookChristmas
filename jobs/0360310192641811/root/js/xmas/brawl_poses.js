// HOW THEY STAND, SWING, GIVE UP AND RUN (brawl.js says when). Every one of them's a way of holding the arms, chest and hips for this picture, eased in over whatever they were doing (e: 0..1), so nothing here
// remembers anything. Arms are said as (out from the body, up, forward), so the left and the right are the same words; S is whoever it is (brawl.js), t their own clock, u how far through it they are (0..1).
//   STAND[how](S, r, t, e)       fists up, in their own style
//   WIND[how](S, r, u, t, e)     the swing on its way: big, slow and daft, so there's plenty of time to put your hands up
//   AFTER[what](S, r, u, t, e)   what came of it: 'landed', 'blocked' (a sore hand), 'missed' (round they go), 'hit' (seeing stars), 'pushed'
//   ENDS[what](S, r, u, t, e)    'shake', 'hanky', 'storm', 'puffed'; and when it's them that's won, 'dust'
//   FLEE[what](S, r, u, t, e)    'run', 'swoon', 'hide', 'beg'
//   sleeves, stare, laugh, lift
import * as THREE from 'three';
import { chestTurn } from './habits.js';
import { kit } from './moves.js';
import { fingersTo } from './handto.js';
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), { arm, sm } = kit, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const F = { curl: 0, thumb: 0, opp: 0, swing: 0 }, hand = (S, sd, k, th = k * 0.55, opp = 0, sw = 0) => { F.curl = k; F.thumb = th; F.opp = opp; F.swing = sw; fingersTo(S.c.rag, sd, F, S.dt || 0.016, 18); };
export const fist = (S, sd) => hand(S, sd, 1.5, 1.6, 1.1, 0.5), open = (S, sd) => hand(S, sd, 0.06, 0.1);
const PT = { curl: 1.45, index: 0.02, mid: 1.45, ring: 1.45, pinky: 1.45, thumb: 1.5, opp: 1, swing: 0.4 }, point = (S, sd) => fingersTo(S.c.rag, sd, PT, S.dt || 0.016, 18);      // (one finger, at you)
const lean = (r, a, e) => chestTurn(r, X, a * e), twist = (r, a, e) => chestTurn(r, Y, a * e), tip = (r, a, e) => chestTurn(r, Z, a * e);      // (forward; round to the left; over to one side)
const head = (S, yaw, pitch, roll = 0) => { const h = S.hx; h.yaw = yaw; h.pitch = pitch; h.roll = roll; S.c.headExtra = h; };
const crouch = (S, k) => { S.c.crouchK = k * S.e; };

export const STAND = {
  // 1910: bolt upright, chin up, leaning back a bit, and the fists going round and round each other
  boxer(S, r, t, e) { const a = t * 5.2; arm(r, 'L', 0.16, -0.42 + 0.1 * sin(a), 0.82, -0.12, 0.72 + 0.2 * sin(a), 0.62 + 0.2 * cos(a), e); arm(r, 'R', 0.2, -0.6 - 0.1 * sin(a), 0.6, -0.2, 0.74 - 0.2 * sin(a), 0.62 - 0.2 * cos(a), e); lean(r, -0.13, e); twist(r, -0.22, e); crouch(S, 0.1 + 0.09 * sin(t * 6.4)); head(S, 0, -0.1); fist(S, 'L'); fist(S, 'R'); },
  // off the telly: right down low, one flat hand out in front and the other up by the ear, both on the move
  kungfu(S, r, t, e) { const a = t * 1.9; arm(r, 'L', 0.2, -0.05 + 0.16 * sin(a), 1, 0.1 * cos(a), 0.32 + 0.25 * sin(a + 0.8), 1, e); arm(r, 'R', 0.75, 0.2 + 0.12 * cos(a), -0.1, -0.5, 0.85, 0.35 + 0.2 * sin(a), e); lean(r, 0.1, e); twist(r, -0.42, e); crouch(S, 0.42 + 0.07 * sin(a * 2)); head(S, 0.3, 0.05); open(S, 'L'); open(S, 'R'); },
  // one hand on the hip, and the bag going backwards and forwards
  handbag(S, r, t, e) { const k = sin(t * 4.2); arm(r, 'L', 0.8, -0.6, -0.1, -0.72, -0.5, 0.2, e); arm(r, 'R', 0.32, -0.92, 0.3 + 0.28 * k, 0.05, -0.75, 0.6 + 0.45 * k, e); lean(r, 0.04, e); twist(r, -0.12 + 0.1 * k, e); crouch(S, 0.05 + 0.04 * sin(t * 8.4)); head(S, 0, 0.06, 0.08 * sin(t * 2.1)); fist(S, 'R'); hand(S, 'L', 0.4); },
  // slapping it into the other palm, like somebody about to deal with a wasp
  paper(S, r, t, e) { const k = Math.max(0, sin(t * 6)); arm(r, 'L', 0.14, -0.72, 0.55, -0.36, 0.08, 1, e); arm(r, 'R', 0.22, -0.7, 0.45, -0.38, 0.2 + 0.62 * k, 0.9, e); lean(r, 0.07, e); crouch(S, 0.04); head(S, 0, 0.1, -0.06); open(S, 'L'); fist(S, 'R'); },
  // held out in front like a sword
  stick(S, r, t, e) { const a = t * 2.6; arm(r, 'L', 0.7, -0.3, -0.35, 0.1, 0.8, -0.2, e); arm(r, 'R', 0.12, -0.35, 0.85, 0.02 + 0.1 * sin(a), 0.12 + 0.12 * cos(a), 1, e); lean(r, 0.02, e); twist(r, 0.38, e); crouch(S, 0.16 + 0.05 * sin(a * 2)); head(S, -0.3, 0); fist(S, 'R'); open(S, 'L'); },
};
export const WIND = {
  // the right arm goes round like a propeller
  boxer(S, r, u, t, e) { const a = -u * u * PI * 7; STAND.boxer(S, r, t, e); arm(r, 'R', 0.34, sin(a), cos(a) - 0.15, 0.22, sin(a - 0.35), cos(a - 0.35) - 0.15, e); lean(r, -0.12 * u, e); twist(r, -0.45 * sm(0.3, 1, u), e); fist(S, 'R'); },
  // up on her toes, both arms out like wings, then the chop drawn right up and back
  kungfu(S, r, u, t, e) { const k = sm(0.45, 0.8, u), f = sin(t * 13) * (1 - k); arm(r, 'L', 1, 0.45 + 0.35 * f, 0.15 + 0.7 * k, 0.6 - 0.6 * k, 0.6 + 0.4 * f, 0.2 + 0.8 * k, e); arm(r, 'R', 1 - 0.55 * k, 0.45 + 0.35 * f + 0.4 * k, 0.15 - 0.4 * k, 0.6 - 0.9 * k, 0.8, 0.2 - 0.5 * k, e); lean(r, -0.1 * k, e); twist(r, -0.5 * k, e); crouch(S, 0.42 * (1 - sm(0, 0.3, u)) + 0.3 * k); head(S, 0, -0.08); open(S, 'L'); open(S, 'R'); },
  // round and round over the head
  handbag(S, r, u, t, e) { const a = u * u * PI * 6; arm(r, 'L', 0.55, -0.35, 0.7, 0, 0.5, 0.9, e); arm(r, 'R', 0.42, 0.75, 0.05, 0.22 * cos(a), 1, 0.22 * sin(a), e); lean(r, -0.12 * u, e); tip(r, 0.1 * sin(a), e); twist(r, -0.35 * u, e); crouch(S, 0.12 * u); head(S, 0, -0.12); fist(S, 'R'); },
  // up over the shoulder, and the other hand out in front, measuring you up
  paper(S, r, u, t, e) { const k = sm(0, 0.6, u), w = 0.06 * sin(t * 22) * k; arm(r, 'L', 0.16, -0.4 + 0.12 * k, 1, 0.02, 0.05 + 0.2 * k, 1, e); arm(r, 'R', 0.5, -0.6 + 1.2 * k, 0.1 + w, -0.2, 0.5 + 0.6 * k, 0.3 - 0.75 * k + w, e); lean(r, -0.18 * k, e); twist(r, -0.4 * k, e); crouch(S, 0.1 * k); head(S, 0, -0.1); fist(S, 'R'); point(S, 'L'); },
  stick(S, r, u, t, e) { const a = u * PI * 5, k = sm(0.6, 0.95, u); STAND.stick(S, r, t, e); arm(r, 'R', 0.25 + 0.4 * k, -0.3 - 0.3 * k, 0.85 - 1.3 * k, 0.3 * sin(a) * (1 - k), 0.12 + 0.3 * cos(a) * (1 - k), 1, e); twist(r, -0.3 * k, e); fist(S, 'R'); },
  // (a strong one: hands rubbed together, and then the pair of them drawn back)
  shove(S, r, u, t, e) { const k = sm(0.5, 0.85, u), a = 0.14 * sin(t * 20) * (1 - k); for (const s of ['L', 'R']) { arm(r, s, 0.18 + 0.3 * k, -0.75 + 0.2 * k, 0.6 - 0.9 * k, -0.42 + 0.35 * k, 0.12 + 0.35 * k, 1 - 0.35 * k + (s === 'L' ? a : -a), e); open(S, s); } lean(r, -0.14 * k + 0.05, e); crouch(S, 0.25 * k); head(S, 0, 0.05); },
};
export const AFTER = {
  landed(S, r, u, t, e) { STAND[S.how](S, r, t, e * (1 - 0.5 * sm(0.1, 0.4, u) * (1 - sm(0.8, 1, u)))); const k = sm(0.12, 0.3, u) * (1 - sm(0.85, 1, u)); arm(r, 'L', 0.5, 0.35 * k, 0.4, 0.05, 1, 0.1, e * k); fist(S, 'L'); lean(r, -0.1 * k, e); head(S, 0, -0.15 * k, 0.1 * sin(t * 9) * k); S.c.crouchK = 0.12 * Math.abs(sin(t * 9)) * k; },
  // OW. Shaking it, then blowing on it
  blocked(S, r, u, t, e) { const k = sm(0.05, 0.2, u) * (1 - sm(0.85, 1, u)), b = sm(0.45, 0.58, u); arm(r, 'R', 0.4 - 0.25 * b, -0.45, 0.6, -0.1 - 0.25 * b, 0.55 + 0.25 * b, 0.75 - 0.25 * b, e * k); if (b < 0.5) arm(r, 'R', 0.4, -0.45, 0.6, 0.5 * sin(t * 34), 0.45, 0.8, e * k * 0.8); arm(r, 'L', 0.3, -0.7, 0.4, -0.55, 0.45, 0.6, e * k); lean(r, 0.16, e * k); tip(r, 0.08 * sin(t * 11), e * k); crouch(S, 0.14 * k); head(S, -0.15 * k, 0.28 * k * b, 0); hand(S, 'R', 0.25); hand(S, 'L', 0.7); },
  // round once with the weight of it, and then very unsteady
  missed(S, r, u, t, e) { const k = 1 - sm(0.75, 1, u), g = sm(0.35, 0.55, u); arm(r, 'R', 0.9, 0.05 + 0.25 * sin(t * 9) * g, 0.4 - 0.4 * g, 0.7, 0.25 * cos(t * 9) * g, 0.5, e * k); arm(r, 'L', 0.9, 0.05 - 0.25 * sin(t * 9) * g, 0, 0.8, -0.2, 0.2, e * k); lean(r, 0.12 + 0.14 * sin(t * 6) * g, e * k); tip(r, 0.2 * sin(t * 4.6) * g, e * k); crouch(S, 0.16 * k); head(S, 0.4 * sin(t * 5) * g * k, 0.12 * k, 0.25 * sin(t * 4.1) * g * k); },
  hit(S, r, u, t, e) { const k = (1 - sm(0.6, 1, u)); arm(r, 'L', 0.75, -0.2 + 0.4 * sin(t * 13), 0.3, 0.6, 0.45 + 0.5 * cos(t * 13), 0.3, e * k); arm(r, 'R', 0.75, -0.2 + 0.4 * cos(t * 12), 0.3, 0.6, 0.45 + 0.5 * sin(t * 12), 0.3, e * k); lean(r, -0.3 * k * (1 - 0.6 * u), e); tip(r, 0.16 * sin(t * 7) * k, e); crouch(S, 0.2 * k); head(S, 0.3 * sin(t * 7) * k, -0.2 * k, 0.3 * sin(t * 5.3) * k); hand(S, 'L', 0.1); hand(S, 'R', 0.1); },
  pushed(S, r, u, t, e) { const k = 1 - sm(0.65, 1, u); for (const s of ['L', 'R']) { const a = t * 15 + (s === 'L' ? 0 : 1.1); arm(r, s, 0.6, sin(a), cos(a), 0.4, sin(a - 0.4), cos(a - 0.4), e * k); hand(S, s, 0.1); } lean(r, -0.22, e * k); crouch(S, 0.12 * k); head(S, 0, -0.1 * k); },
};
export const ENDS = {
  // a hand held out: fair's fair
  shake(S, r, u, t, e) { const k = sm(0.08, 0.2, u) * (1 - sm(0.88, 1, u)), m = S.met ? 0.12 * sin(t * 15) : 0; arm(r, 'R', 0.1, -0.62, 0.72, -0.02, 0.06 + m, 1, e * k); arm(r, 'L', 0.12, -1, 0.05, 0.02, -1, 0.2, e * k); lean(r, 0.1, e * k); head(S, 0, 0.12 * k * Math.max(0, sin(t * 5)), 0.08 * k); crouch(S, 0); hand(S, 'R', 0.12, 0.05); },
  hanky(S, r, u, t, e) { const k = sm(0.04, 0.16, u) * (1 - sm(0.9, 1, u)); arm(r, 'R', 0.42, 0.8, 0.25, 0.1 + 0.5 * sin(t * 8.5), 1, 0.2, e * k); arm(r, 'L', 0.6, 0.1, 0.5, 0.15, 1, 0.25, e * k); lean(r, -0.06, e * k); crouch(S, 0.28 * k); head(S, 0, 0.08, 0); fist(S, 'R'); open(S, 'L'); },
  storm(S, r, u, t, e) { const k = 1 - sm(0.8, 1, u), a = sin(t * 7); arm(r, 'L', 0.7, 0.35 + 0.35 * a, 0.35, 0.35, 0.9, 0.3, e * k); arm(r, 'R', 0.7, 0.35 - 0.2 * a, 0.35, 0.35, 0.9, 0.3, e * k); lean(r, 0.05, e * k); head(S, 0.35 * sin(t * 9) * k, -0.12 * k); crouch(S, 0); hand(S, 'L', 0.2); hand(S, 'R', 0.2); },
  // hands on knees: give us a minute
  puffed(S, r, u, t, e) { const k = sm(0.03, 0.2, u) * (1 - sm(0.82, 1, u)), b = sin(t * 6.5); lean(r, 0.72 + 0.07 * b, e * k); for (const s of ['L', 'R']) arm(r, s, 0.24, -0.86, 0.5, 0.02, -1, 0.12, e * k); if (u > 0.45 && u < 0.72) arm(r, 'R', 0.35, 0.1, 0.8, 0.1, 0.9, 0.5, e * k); crouch(S, 0.34 * k); head(S, 0, (-0.35 + 0.1 * b) * k); open(S, 'R'); },
  // and THAT'S that: palms brushed off, top one and then the other
  dust(S, r, u, t, e) { const k = sm(0.02, 0.12, u) * (1 - sm(0.9, 1, u)), a = sin(t * 13); arm(r, 'L', 0.14, -0.66, 0.6, -0.42, 0.2 + 0.24 * a, 0.85, e * k); arm(r, 'R', 0.14, -0.66, 0.6, -0.42, 0.2 - 0.24 * a, 0.85, e * k); lean(r, -0.08, e * k); head(S, 0, -0.16 * k, 0.05 * a * k); crouch(S, 0); open(S, 'L'); open(S, 'R'); },
};
// (on the way over to you: the same fists, only stomping; and off again, very pleased, chest out and elbows wide)
export function march(S, r, t, e) { const a = t * 6; if (S.how === 'handbag' || S.how === 'paper' || S.how === 'stick') { arm(r, 'R', 0.35, 0.35 + 0.15 * sin(a), 0.5, 0.05, 1, 0.1 + 0.3 * sin(a), e); arm(r, 'L', 0.3, -0.8, 0.3 - 0.3 * sin(a), -0.1, -0.1, 0.9, e); fist(S, 'R'); fist(S, 'L'); } else { STAND.boxer(S, r, t, e * 0.95); } S.c.crouchK = 0; lean(r, 0.16, e); }
export function strut(S, r, t, e) { const a = t * 5.4; for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1; arm(r, s, 0.62, -0.75, 0.32 * sin(a) * g, 0.1, -0.75, 0.55 + 0.3 * sin(a) * g, e * 0.9); fist(S, s); } lean(r, -0.13, e); tip(r, 0.07 * sin(a), e); head(S, 0.12 * sin(a * 0.5), -0.14, 0.06 * sin(a)); }
export function huff(S, r, t, e) { if (S.t > 1.4) return; arm(r, 'L', 0.62, 0.42, 0.1, 0.2, 1, 0.1 + 0.2 * sin(t * 9), e); }
// you've come right in close: elbows in, so there's never a hand anywhere near your face (both: the other one's not busy winding up)
export function tuck(S, r, e, both) { const k = 1 - sm(0.95, 1.36, S.d); if (k <= 0) return; arm(r, 'L', 0.35, -0.85, 0.1, -0.15, 0.9, 0.42, e * k); if (both && S.how !== 'handbag') arm(r, 'R', 0.35, -0.85, 0.1, -0.15, 0.9, 0.42, e * k); }
// one sleeve up, and then the other one
export function sleeves(S, r, u, t, e) { const b = u > 0.5, p = (b ? u - 0.5 : u) * 2, k = sm(0, 0.18, u) * (1 - sm(0.88, 1, u)), A = b ? 'R' : 'L', B = b ? 'L' : 'R', q = sm(0.15, 0.7, p); arm(r, A, 0.25, -0.55, 0.7, -0.1, 0.35, 1, e * k); arm(r, B, 0.12, -0.8 + 0.12 * q, 0.6 - 0.3 * q, -0.85, 0.35, 0.8 - 0.55 * q, e * k); lean(r, 0.08, e * k); crouch(S, 0); head(S, (b ? -0.16 : 0.16) * k, 0.16 * k * (1 - q)); fist(S, A); hand(S, B, 0.7); }
// that's not hurt in the least. They look down at where you hit them... and slowly back up at you
export function stare(S, r, u, t, e) { const d = sm(0.04, 0.24, u) * (1 - sm(0.42, 0.72, u)), k = sm(0, 0.15, u) * (1 - sm(0.92, 1, u)); arm(r, 'L', 0.2, -1, 0.02, 0.1, -1, 0.1, e * k); arm(r, 'R', 0.2, -1, 0.02, 0.1, -1, 0.1, e * k); head(S, 0.1 * S.where * d, 0.75 * d * (S.low ? 1 : 0.8), 0.1 * sm(0.72, 0.85, u) * k); lean(r, 0.1 * d - 0.05 * sm(0.7, 0.9, u) * k, e); crouch(S, 0); if (u > 0.75) { fist(S, 'L'); fist(S, 'R'); } }
// the funniest thing that's happened all week: hands on tummy, back it goes, a slap of the knee, and pointing at you
export function laugh(S, r, u, t, e) { const k = sm(0, 0.12, u) * (1 - sm(0.88, 1, u)), b = sin(t * 17) * 0.05, n = u > 0.42 && u < 0.62, p = u >= 0.62; if (!p) { arm(r, 'L', 0.25, -0.85, 0.25, -0.8, 0.05, 0.55 + b, e * k); arm(r, 'R', 0.25, -0.85, 0.25, -0.8, -0.05, 0.55 + b, e * k); } else { arm(r, 'R', 0.12, -0.25, 1, 0.04, 0.05 + b, 1, e * k); arm(r, 'L', 0.25, -0.85, 0.25, -0.8, 0.05, 0.55 + b, e * k); point(S, 'R'); }
  if (n && !S.c.seated) { arm(r, 'R', 0.2, -0.75, 0.5, 0.05, -0.7 + 0.6 * Math.max(0, sin(t * 11)), 0.7, e * k); lean(r, 0.42 + b, e * k); crouch(S, 0.2 * k); } else { lean(r, -0.16 + b, e * k); if (!S.c.seated) crouch(S, 0.04 * k); } head(S, 0.1 * sin(t * 3) * k, (n ? 0.1 : -0.28) * k + b, 0.1 * sin(t * 4.3) * k); }
// (somebody held up over their head)
export function lift(S, r, u, t, e) { const w = 0.05 * sin(t * 9); arm(r, 'L', 0.3, 1, 0.12 + w, 0.02, 1, 0.1, e); arm(r, 'R', 0.3, 1, 0.12 - w, 0.02, 1, 0.1, e); lean(r, -0.06 + w * 0.4, e); crouch(S, 0.12 + 0.06 * sin(t * 5)); head(S, 0.25 * S.look, S.look ? 0 : -0.35, 0); open(S, 'L'); open(S, 'R'); }

export const FLEE = {
  // arms straight up in the air and all over the place
  run(S, r, u, t, e) { for (const s of ['L', 'R']) { const g = s === 'L' ? 0 : 1.7; arm(r, s, 0.42 + 0.3 * sin(t * 12 + g), 1, 0.1, 0.35 * sin(t * 15 + g), 1, 0.28 * cos(t * 13 + g), e); hand(S, s, 0.05); } lean(r, -0.06, e); tip(r, 0.1 * sin(t * 9), e); head(S, 0, -0.14, 0.12 * sin(t * 8)); },
  // the back of a hand to the forehead, a wobble, and over
  swoon(S, r, u, t, e) { arm(r, 'R', 0.75, 0.42, 0.42, -0.85, 0.72, 0.1, e); arm(r, 'L', 0.75, -0.25, -0.3, 0.7, -0.3, 0.1 + 0.2 * sin(t * 7), e); lean(r, -0.26 * sm(0, 0.8, u), e); tip(r, 0.16 * sin(u * 9), e); crouch(S, 0.2 * u); head(S, 0, -0.35, 0.2); hand(S, 'R', 0.25); hand(S, 'L', 0.2); },
  // down behind whoever (or whatever) it is, with a look round one side and then the other
  hide(S, r, u, t, e) { const k = sin(t * 1.5), p = Math.sign(k) * sm(0.25, 0.7, Math.abs(k)); crouch(S, 0.52); lean(r, 0.34, e); for (const s of ['L', 'R']) { arm(r, s, 0.16, -0.12, 0.8, 0.06, 0.8, 0.75, e); hand(S, s, 0.5); } tip(r, -0.3 * p, e); r.swayX = (r.swayX || 0) + 0.13 * p * e; head(S, -0.12 * p, -0.38, -0.2 * p); },
  // hands together: save me!
  beg(S, r, u, t, e) { const b = 0.1 * sin(t * 13); crouch(S, 0.42 + 0.12 * sin(t * 6.5)); lean(r, 0.16, e); arm(r, 'L', 0.06, -0.42, 0.85, -0.42, 0.75 + b, 0.55, e); arm(r, 'R', 0.06, -0.42, 0.85, -0.42, 0.75 + b, 0.55, e); head(S, 0, -0.3, 0.16 * sin(t * 3)); open(S, 'L'); open(S, 'R'); },
};
