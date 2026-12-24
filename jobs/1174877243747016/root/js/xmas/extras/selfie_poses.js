// WHAT EVERYBODY DOES WITH THEMSELVES IN SOPHIE'S GROUP SELFIE (selfie.js). Entries in HABITS like any other (habits.js), but nobody ever does one by themselves. Big grins, daft poses, nothing unkind;
// held till the picture's been taken, with a bit of life in them so they're not waxworks. (ooh: a mouth in an O; smile: 1 is as wide as they go. motion.js does the faces)
import * as THREE from 'three';
import { HABITS, chestTurn } from '../habits.js';
import { mv, arm, palm, fing, flat, head, hips } from '../moves.js';
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1), S = Math.sin;
const stick = (c) => (c.stick && c.stick.mode === 'hand' ? 'R' : null);      // (Michael's stick stays in the hand it's in)
const P = {
  // two fingers up by the cheek, head on one side
  peace: (sd, both) => (c, r, T, h, k, e) => { for (const s of both ? ['L', 'R'] : [sd]) { if (stick(c) === s) continue; arm(r, s, 0.62, -0.38, 0.62, 0.12, 0.96, 0.42, e); palm(r, s, 0.1, 0.1, 1, e); fing(c, h, s, 0.02, 0.03, 0.95, 0.98, 0.85, 14, 0.6); } head(c, h, 0, -0.05 * e, (sd === 'L' ? -1 : 1) * 0.17 * e + S(T * 2.2) * 0.02 * e); hips(r, 0.04 * e, 0.02 * e); },
  // both arms up in the air: tadaaa
  tada: (c, r, T, h, k, e) => { const w = S(T * 9) * 0.10 * e; for (const s of ['L', 'R']) { if (stick(c) === s) continue; arm(r, s, 0.72, 0.62, 0.25, 0.42 + w * (s === 'L' ? 1 : -1), 0.95, 0.12, e); palm(r, s, 0, 0, 1, e); flat(c, h, s, 0.02, 0.0); } chestTurn(r, _X, -0.07 * e); head(c, h, 0, -0.12 * e, 0); },
  // look at the muscles on that
  strong: (c, r, T, h, k, e) => { const p = 0.5 + 0.5 * S(T * 5.5); for (const s of ['L', 'R']) { if (stick(c) === s) continue; arm(r, s, 0.98, 0.06 + 0.05 * p, 0.12, -0.10 - 0.16 * p, 1, 0.10, e); palm(r, s, -1, 0, 0, e); fing(c, h, s, 0.95, 0.97, 0.98, 1, 0.7, 14, 0.5); } chestTurn(r, _Y, S(T * 1.6) * 0.16 * e); chestTurn(r, _X, -0.06 * e); head(c, h, S(T * 1.6) * -0.12 * e, -0.06 * e, 0); },
  // two thumbs up
  thumbs: (c, r, T, h, k, e) => { const b = Math.max(0, S(T * 4.4)) * 0.06; for (const s of ['L', 'R']) { if (stick(c) === s) continue; arm(r, s, 0.34, -0.72, 0.5, 0.05, 0.28 + b, 1, e); palm(r, s, -1, 0, 0.15, e); fing(c, h, s, 0.95, 0.97, 0.98, 1, -0.12, 14, 0); } head(c, h, 0, 0.02 * e, 0.07 * e); },
  // a hand on the heart and one out: ooh, me?
  me: (c, r, T, h, k, e) => { arm(r, 'L', 0.30, -0.82, 0.42, -0.86, 0.34, 0.62, e); palm(r, 'L', -0.2, 0, -1, e); flat(c, h, 'L', 0.12, 0.1); if (stick(c) !== 'R') { arm(r, 'R', 0.55, -0.55, 0.45, 0.62, 0.42, 0.7, e); palm(r, 'R', 0, 0.9, 0.5, e); flat(c, h, 'R', 0.08, 0.1); } head(c, h, 0, -0.04 * e, 0.12 * e + S(T * 2) * 0.02); },
  // waving with both hands
  waves: (c, r, T, h, k, e) => { for (const [s, g] of [['L', 1], ['R', -1]]) { if (stick(c) === s) continue; const w = S(T * 8.5 + (g > 0 ? 0 : 0.8)) * 0.26; arm(r, s, 0.6, -0.42, 0.45, 0.28 + w, 1, 0.34, e); palm(r, s, 0, 0, 1, e); flat(c, h, s, 0.06, 0.05); } head(c, h, 0, -0.03 * e, S(T * 3) * 0.05 * e); },
  // a salute, and stood up very straight
  salute: (c, r, T, h, k, e) => { const s = stick(c) === 'R' ? 'L' : 'R', g = s === 'L' ? 1 : -1; arm(r, s, 0.82, 0.10, 0.42, -0.62, 0.74, 0.30, e); palm(r, s, 0, -0.75, 0.55, e); flat(c, h, s, 0.02, 0.05); chestTurn(r, _X, -0.05 * e); head(c, h, 0, -0.03 * e, g * -0.03 * e); },
  // big surprise: a hand up each side of the face
  wow: (c, r, T, h, k, e) => { h.ooh = 1.5 * e; for (const s of ['L', 'R']) { if (stick(c) === s) continue; arm(r, s, 0.62, -0.55, 0.52, 0.02, 0.98, 0.40, e); palm(r, s, -0.35, 0, 0.9, e); flat(c, h, s, 0.02 + 0.04 * S(T * 7), -0.05); } chestTurn(r, _X, -0.10 * e); head(c, h, S(T * 2.6) * 0.05 * e, -0.08 * e, 0); },
  // leaning right in, both hands pointing at whoever's next to them
  you: (c, r, T, h, k, e) => { const s = h.to < 0 ? 'R' : 'L', g = s === 'L' ? 1 : -1; if (stick(c) !== s) { arm(r, s, 0.75, -0.15, 0.4, 1, 0.05 + 0.06 * S(T * 6), 0.25, e); palm(r, s, 0, 0, 1, e); fing(c, h, s, 0.0, 0.92, 0.95, 0.98, 0.5, 14, 0.4); } const o = s === 'L' ? 'R' : 'L'; if (stick(c) !== o) { arm(r, o, 0.28, -0.7, 0.55, -0.72, 0.28, 0.72, e); palm(r, o, 0, 0, 1, e); fing(c, h, o, 0.0, 0.92, 0.95, 0.98, 0.5, 14, 0.4); } chestTurn(r, _Z, -g * 0.10 * e); head(c, h, g * -0.10 * e, 0, -g * 0.12 * e); },
};
const add = (n, f, o = {}) => { if (!HABITS[n]) HABITS[n] = mv(12, { mv: false, sit: true, smile: 1, face: true, ...o }, f); };
export function poses() { add('xsPeace', P.peace('R', false)); add('xsPeace2', P.peace('L', true)); add('xsTada', P.tada); add('xsStrong', P.strong); add('xsThumbs', P.thumbs); add('xsMe', P.me); add('xsWaves', P.waves); add('xsSalute', P.salute); add('xsWow', P.wow, { smile: 0.1 }); add('xsYou', P.you); }
// what suits who (the first's their favourite; the next picture, the next one along)
export const POSE = { sophie: ['xsPeace2', 'xsMe', 'xsTada'], charli: ['xsTada', 'xsPeace', 'xsYou'], karen: ['xsWaves', 'xsMe', 'xsThumbs'], paul: ['xsThumbs', 'xsStrong', 'xsYou'], lisa: ['xsYou', 'xsTada', 'xsWaves'], michael: ['xsSalute', 'xsThumbs', 'xsWaves'], jimmy: ['xsStrong', 'xsWow', 'xsPeace'], joan: ['xsMe', 'xsWaves', 'xsPeace'], tommy: ['xsWow', 'xsStrong', 'xsThumbs'] };
