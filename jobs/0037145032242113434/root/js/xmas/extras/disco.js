// DISCO DANCING, for the party button: four moves of its own beside the ones they've already got (moves.js: the shimmy, Jimmy's floss), all kept on the beat of the record.
//   dPoint  up in the air and down across you, a hip out each time (sides swapped every eight)    dRoll  one arm round the other in front, then two claps
//   dStep   a step and a touch from side to side, a clap on two and four                          dSway  just the hips and the shoulders, and a finger going (for one hand, or in a chair)
// They're habits like the rest (habits.js), so they stop for the same things: knocked over, picked up, walking off, spoken to.
import * as THREE from 'three';
import { HABITS, aimMix, chestTurn, smA } from '../habits.js';
import { fingersTo } from '../handto.js';

// the record: how many beats in it is (party.js says, every picture)
export const DECK = { b: 0 };
const TAU = Math.PI * 2, G = { L: 1, R: -1 }, _q = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1), F = { curl: 0, mid: 0, index: 0, ring: 0, pinky: 0, thumb: 0 };
const arm = (r, sd, uo, uu, uf, lo, lu, lf, w) => { const g = G[sd]; aimMix(r, 'uArm' + sd, g * uo, uu, uf, w); aimMix(r, 'lArm' + sd, g * lo, lu, lf, w); }, fing = (c, sd, i, m, th) => { F.index = i; F.mid = F.ring = F.pinky = F.curl = m; F.thumb = th; fingersTo(c.rag, sd, F, 0.03, 14); };
const hips = (r, roll, side, down) => { r.pose.pelvis.premultiply(_q.setFromAxisAngle(_Z, roll)); r.swayX = (r.swayX || 0) + side; r.bob -= down; }, feet = (c, l, r) => { const g = c.gait; if (g) { g.footUp[0] = l; g.footUp[1] = r; g.footF = c.rag.frameNo; } }, head = (c, h, yaw, pitch, roll) => { const x = h.hx || (h.hx = { yaw: 0, pitch: 0, roll: 0 }); x.yaw = yaw; x.pitch = pitch; x.roll = roll; c.headExtra = x; };
// from one side to the other and back, a beat each way: quick over, then held (-1..1)
const side = (b) => { const n = Math.floor(b), u = smA(0, 0.55, b - n) * 2 - 1; return n % 2 ? -u : u; }, bounce = (b) => { const u = b - Math.floor(b); return Math.sin(Math.PI * u); };
const move = (pose, more) => ({ mv: true, dur: 8, stand: true, ...more, pose(c, r, u, e, t, h) { pose(c, r, DECK.b + (h.off || 0), Math.max(0, Math.min(1, e)), h, r.height / 1.68); } });

Object.assign(HABITS, {
  dPoint: move((c, r, b, w, h, k) => { const s = side(b), up = 0.5 + 0.5 * s, sd = Math.floor(b / 8) % 2 ? 'L' : 'R', of = sd === 'R' ? 'L' : 'R', g = G[sd], q = bounce(b);      // (up: that arm in the air, the hip out the other way)
    arm(r, sd, 0.1 + 0.5 * up, -0.55 + 1.45 * up, 0.5 - 0.2 * up, -0.55 + 1.05 * up, -0.6 + 1.6 * up, 0.62 - 0.45 * up, w); fing(c, sd, 0.05, 0.95 * w, 0.6 * w); arm(r, of, 0.66, -0.68, -0.22, -0.62, -0.5, 0.42, w); fing(c, of, 0.5 * w, 0.55 * w, 0.3);
    hips(r, g * 0.13 * s * w, -g * 0.045 * k * s * w, (0.012 + 0.022 * q) * k * w); chestTurn(r, _Z, -g * 0.07 * s * w); chestTurn(r, _Y, g * 0.13 * s * w); head(c, h, g * 0.22 * s * w, -0.1 * up * w, -g * 0.05 * s * w); feet(c, g > 0 ? 0 : 0.3 * up * w, g > 0 ? 0.3 * up * w : 0); }),
  dRoll: move((c, r, b, w, h, k) => { const n = ((b % 8) + 8) % 8, cl = smA(5.6, 6, n) * (1 - smA(7.6, 8, n)), p = b * TAU * 1.5, s = side(b), q = bounce(b), hit = Math.max(0, 1 - Math.abs((n % 1 + 0.5) % 1 - 0.5) * 5) * cl;      // (round each other; and on seven and eight, clap clap)
    for (const [sd, o] of [['L', 0], ['R', Math.PI]]) { const cy = Math.sin(p + o), cz = Math.cos(p + o); arm(r, sd, 0.34 - 0.06 * cl, -0.62 + 0.09 * cy * (1 - cl), 0.5 + 0.08 * cz * (1 - cl), -0.78 + 0.25 * cl * (1 - hit) + 0.08 * cl, 0.16 + 0.2 * cy * (1 - cl) + 0.35 * cl, 0.55 + 0.22 * cz * (1 - cl), w); fing(c, sd, (0.8 - 0.75 * cl) * w, (0.85 - 0.8 * cl) * w, 0.4 * w); }
    hips(r, 0.07 * s * w, -0.03 * k * s * w, (0.015 + 0.03 * q) * k * w); chestTurn(r, _Z, -0.05 * s * w); chestTurn(r, _Y, 0.1 * s * (1 - cl) * w); head(c, h, 0.1 * s * w, 0.05 * q * w, 0.08 * s * w); feet(c, 0.25 * Math.max(0, s) * w, 0.25 * Math.max(0, -s) * w); }),
  dStep: move((c, r, b, w, h, k) => { const s = side(b), n = ((b % 2) + 2) % 2, hit = Math.max(0, 1 - Math.abs(n - 1) * 4.5), q = bounce(b), op = 1 - hit;      // (a clap on two and four; the arms swing out between)
    for (const sd of ['L', 'R']) { arm(r, sd, 0.3 + 0.12 * op, -0.62, 0.48, -0.62 + 0.5 * op, 0.3 - 0.12 * op, 0.66, w); fing(c, sd, 0.05 + 0.15 * op, 0.07 + 0.16 * op, 0.15); }
    hips(r, 0.05 * s * w, -0.06 * k * s * w, (0.008 + 0.024 * q) * k * w); chestTurn(r, _Z, -0.045 * s * w); chestTurn(r, _Y, -0.08 * s * w); head(c, h, 0.12 * s * w, 0.03 * hit * w, 0.07 * s * w); feet(c, 0.34 * Math.max(0, s) * w, 0.34 * Math.max(0, -s) * w); }),
  dSway: move((c, r, b, w, h, k) => { const s = side(b), q = bounce(b), st = c.seated;      // (the right hand's left alone: there might be a stick in it)
    arm(r, 'L', 0.34, -0.7 + 0.1 * q, 0.5, -0.1 + 0.16 * s, 0.72 + 0.22 * q, 0.55, w); fing(c, 'L', 0.06, 0.95 * w, 0.6 * w); if (!st) { hips(r, 0.07 * s * w, -0.035 * k * s * w, (0.006 + 0.02 * q) * k * w); feet(c, 0.2 * Math.max(0, s) * w, 0.2 * Math.max(0, -s) * w); }
    chestTurn(r, _Z, -0.07 * s * w); chestTurn(r, _Y, 0.07 * s * w); head(c, h, 0.08 * s * w, 0.07 * q * w, 0.12 * s * w); }, { sit: true }),
});
// who does what, one after another: [move, how long (seconds: whole beats of a record at 120), the beats it's better off by]
const S = ['shimmy', 6 * 0.98], FL = ['floss', 5 * 0.5 / 0.36];
export const STEPS = {
  joan: [['dStep', 8], ['dRoll', 8], S], michael: [['dSway', 8], S], jimmy: [FL, ['dPoint', 8], ['dStep', 6]], sophie: [S, ['dPoint', 8], ['dRoll', 8]], charli: [['dRoll', 8], S, ['dPoint', 8]],
  tommy: [['dPoint', 8], FL, ['dStep', 6]], paul: [['dPoint', 8], ['dStep', 6], ['dRoll', 8]], karen: [['dStep', 6], S, ['dRoll', 8]], lisa: [['dRoll', 8], ['dStep', 6], S] };
