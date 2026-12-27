// THE MOVES FOR WHOEVER'S GOING ROUND THE PARK (js/xmas/round/people.js says who): sat on a mobility scooter driving it, leaning into the bends, flat out with their chin on the handlebars, shaking a fist, and holding
// on when it's been hit. With what few of the everyday ones they need (moves_core.js), so there's only the one file for each body to fetch.
import * as THREE from 'three';
import { chestTurn, aimMix } from '../../js/xmas/habits.js';
import { kit } from '../../js/xmas/moves.js';
import { RIDERS } from '../../js/xmas/round/people.js';
import { MOVES as CORE, w, wave, nod, grip } from './moves_core.js';
const { arm, hips, touch, sm } = kit, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), SD = ['L', 'R'], G = { L: 1, R: -1 };
// ---- on a scooter. They're 17 cm behind its middle; its grips are 25 cm out each side, 32 cm in front of them and 88 up, and its floor's 14 cm off the road (extras/scooter.js, tools/things/scooter.py)
const SEAT = 0.58, BAR = { x: 0.247, y: 0.895, z: 0.318 };
// a hand on its grip, the bars turned so far (left +)
const onBar = (c, sd, turn = 0, e = 1) => { const g = G[sd], s = Math.sin(turn), k = Math.cos(turn), z0 = 0.09; touch(c, sd, e, null, 'web').at(g * BAR.x * k + z0 * s * 0.6, BAR.y, BAR.z - g * BAR.x * s).al(-g * 0.25, -0.42, 0.87).th(-g * 0.92, 0.2, 0.2).po(g * 0.75, -0.75, -0.2); grip(c, sd, 0.88, 0.55, 0.45); };
const bars = (c, turn = 0) => { for (const sd of SD) onBar(c, sd, turn); };
// knees up, feet flat on its floor
const knees = (c, r) => { for (const sd of SD) { const g = G[sd]; aimMix(r, 'uLeg' + sd, g * 0.12, -0.12, 1, 1); aimMix(r, 'lLeg' + sd, g * 0.0, -1, 0.10, 1); } };
const ride = (o) => ({ sit: SEAT, table: 0, fps: 10, late: knees, ...o });
const bumpy = (r, t, s, k = 1) => { r.bob += 0.0035 * k * wave(t, s, Math.round(s * 5)) + 0.002 * k * wave(t, s, Math.round(s * 8), 1); };

const ALL = {
  ride: ride({ s: 5, pose: (c, r, t) => { chestTurn(r, X, 0.05); bars(c); bumpy(r, t, 5); nod(c, 0.13 * wave(t, 5), 0.02 * wave(t, 5, 3)); } }),
  rideL: ride({ s: 1.6, fps: 12, pose: (c, r, t) => { chestTurn(r, X, 0.12); chestTurn(r, Z, -0.2); chestTurn(r, Y, 0.12); hips(r, 0.05, 0.02); bars(c, 0.38); bumpy(r, t, 1.6, 1.5); nod(c, 0.22, -0.02, 0.12); } }),
  rideR: ride({ s: 1.6, fps: 12, pose: (c, r, t) => { chestTurn(r, X, 0.12); chestTurn(r, Z, 0.2); chestTurn(r, Y, -0.12); hips(r, -0.05, -0.02); bars(c, -0.38); bumpy(r, t, 1.6, 1.5); nod(c, -0.22, -0.02, -0.12); } }),
  rideRace: ride({ s: 2.4, fps: 14, pose: (c, r, t) => { chestTurn(r, X, 0.5 + 0.03 * wave(t, 2.4, 3)); chestTurn(r, Z, 0.05 * wave(t, 2.4, 1)); bars(c); bumpy(r, t, 2.4, 1.6); nod(c, 0.12 * wave(t, 2.4, 1, 1), -0.42 + 0.03 * wave(t, 2.4, 6)); } }),
  rideChat: ride({ s: 6, fps: 11, pose: (c, r, t) => { const a = wave(t, 6, 4), b = wave(t, 6, 8, 0.6); onBar(c, 'L'); arm(r, 'R', 0.24, -0.8, 0.5, -0.05 + 0.32 * a, 0.42 + 0.2 * b, 0.85, 1); grip(c, 'R', 0.28 + 0.12 * a, 0.2, 0.1); chestTurn(r, Y, 0.06 * a); nod(c, 0.06 * wave(t, 6, 2), 0.05 * b, 0.05 * a); } }),
  rideWave: ride({ s: 2.7, fps: 13, once: true, pose: (c, r, t) => { onBar(c, 'L'); const k = w(t, 0, 2.6, 0.4); if (k < 0.99) onBar(c, 'R', 0, 1 - k); arm(r, 'R', 0.62, 0.45, 0.42, 0.12 + 0.44 * Math.sin(t * 9.5) * k, 1, 0.2, k); grip(c, 'R', 0.88 - 0.8 * k, 0.1, 0); nod(c, 0, -0.05 * k, 0.09 * k); chestTurn(r, Z, -0.05 * k); bumpy(r, t, 2.7); } }),
  rideFist: ride({ s: 3, fps: 14, once: true, pose: (c, r, t) => { onBar(c, 'L'); const k = w(t, 0, 2.9, 0.35), j = Math.sin(t * 15) * k; if (k < 0.99) onBar(c, 'R', 0, 1 - k); arm(r, 'R', 0.5, 0.1, 0.62, 0.1 + 0.08 * j, 1, 0.12 + 0.34 * j, k); grip(c, 'R', 0.95, 0.6, 0.5); chestTurn(r, X, 0.12 * k + 0.03 * j); chestTurn(r, Y, 0.14 * k); nod(c, 0, -0.04 * k + 0.05 * j, 0.05 * j); r.bob += 0.02 * k * Math.abs(Math.sin(t * 7.5)); } }),
  rideBeep: ride({ s: 1.5, fps: 16, once: true, pose: (c, r, t) => { onBar(c, 'R'); const k = w(t, 0, 1.45, 0.25), sq = Math.max(w(t, 0.32, 0.6, 0.1), w(t, 0.68, 1.05, 0.1)); touch(c, 'L', 1, null, 'web').at(BAR.x - 0.05 * k, BAR.y + 0.10 * k, BAR.z + 0.05 * k).al(-0.25 - 0.4 * k, -0.42 + 0.3 * k, 0.87).th(-0.92 + 0.8 * k, 0.2 + 0.7 * k, 0.2).po(0.75, -0.75, -0.2); grip(c, 'L', 0.88 - 0.4 * k + 0.4 * sq * k, 0.5, 0.45); chestTurn(r, X, 0.05 + 0.12 * k); chestTurn(r, Z, -0.05 * k); nod(c, 0.05 * k, -0.1 * k + 0.05 * sq); } }),
  rideWob: ride({ s: 2.2, fps: 16, once: true, pose: (c, r, t) => { const k = w(t, 0, 2.15, 0.16) * (1 - 0.6 * sm(0.9, 2.1, t)), a = Math.sin(t * 9.5) * k, b = Math.cos(t * 9.5) * k; chestTurn(r, Z, 0.36 * a); chestTurn(r, X, 0.1 - 0.16 * k); hips(r, -0.1 * a, 0.03 * a); onBar(c, 'L', 0.3 * a); if (k < 0.99) onBar(c, 'R', 0.3 * a, 1 - k); arm(r, 'R', 0.75, 0.35 + 0.5 * b, 0.3, 0.45, 0.8 + 0.3 * a, 0.2, k); grip(c, 'R', 0.88 - 0.8 * k, 0.1, 0); nod(c, 0, -0.1 * k, -0.25 * a); } }),
  rideCheer: ride({ s: 2.6, fps: 14, once: true, pose: (c, r, t) => { const k = w(t, 0.05, 2.4, 0.35), p = Math.max(0, Math.sin(t * 9)) * k; for (const sd of SD) { if (k < 0.99) onBar(c, sd, 0, 1 - k); arm(r, sd, 0.5, 0.72, 0.3, 0.14, 1, 0.1 + 0.16 * p, k); grip(c, sd, 0.95, 0.5); } chestTurn(r, X, 0.05 - 0.14 * k); nod(c, 0, -0.14 * k); r.bob += 0.02 * p; } }),
};
const RIDE = Object.keys(ALL), on = new Set(RIDERS.map(p => p.m));
// (jumping, and looking as if they'd been shot: npc.js's own names for it, so the crowd knows what to do with a bang)
const EVERY = ['sitShock'];
export const MOVES = { ...Object.fromEntries(EVERY.map(k => [k, { ...CORE[k], who: [...on] }])), ...Object.fromEntries(RIDE.map(k => [k, { ...ALL[k], who: [...on] }])) };
