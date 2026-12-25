// THE MOVES FOR THE FAMILY WALKING OFF THEIR DINNER (js/xmas/round/people.js: FAMILY): a kick of the football, all squeezed up for the photo, and whoever's taking it telling them back a bit, and back a bit more.
import * as THREE from 'three';
import { chestTurn, aimMix } from '../../js/xmas/habits.js';
import { kit } from '../../js/xmas/moves.js';
import { THINGS } from '../../js/xmas/crowd_things.js';
import { FAMILY } from '../../js/xmas/round/people.js';
import { MOVES as CORE, w, wave, nod, grip } from './moves_core.js';
const { arm, hips, touch, sm } = kit, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), G = { L: 1, R: -1 }, k1 = (r) => r.height / 1.68;
const hand = (c, r, sd, x, y, z, al, th, on = 'web', po = [G[sd] * 0.6, -0.7, -0.1], e = 1) => { const k = k1(r); touch(c, sd, e, null, on).at(r.root.x + x * k, y * k, r.root.z + z * k).al(...al).th(...th).po(...po); };
const ALL = {
  // the right foot back and through it (the ball goes 0.42 of a second in)
  kick: { s: 1.3, fps: 18, once: true, pose: (c, r, t) => { const b = w(t, 0, 0.44, 0.2), f = sm(0.34, 0.5, t) * (1 - sm(0.72, 1.25, t)); chestTurn(r, X, -0.06 * f + 0.05 * b); chestTurn(r, Y, 0.22 * f - 0.16 * b); hips(r, 0.045 * Math.max(b, f), 0.02); arm(r, 'L', 0.7, -0.6 + 0.35 * f, 0.35 * f, 0.5, -0.1, 0.7, Math.max(b, f)); arm(r, 'R', 0.6, -0.7, -0.35 * f, 0.4, -0.5, 0.2, Math.max(b, f)); nod(c, 0, 0.2 * (1 - f)); c.kick_ = [b, f]; }, late: (c, r) => { const [b, f] = c.kick_ || [0, 0]; if (b > 0.01) { aimMix(r, 'uLegR', -0.05, -1, -0.38, b * (1 - f)); aimMix(r, 'lLegR', -0.03, -0.62, -0.8, b * (1 - f)); } if (f > 0.01) { aimMix(r, 'uLegR', 0.03, -0.86, 0.62, f); aimMix(r, 'lLegR', 0.03, -0.9, 0.55, f); } } },
  // squeezed up, an arm round whoever's each side of them, and a thumb for the camera
  photoPose: { s: 5, fps: 9, pose: (c, r, t) => { for (const sd of ['L', 'R']) { arm(r, sd, 0.95, -0.42, -0.12, 0.72, -0.25, 0.25, 1); grip(c, sd, 0.3, 0.15); } hips(r, 0.03 * wave(t, 5), 0.02 * wave(t, 5)); chestTurn(r, Z, -0.03 * wave(t, 5)); chestTurn(r, X, -0.03); nod(c, 0.04 * wave(t, 5, 2), -0.06, 0.12 * wave(t, 5, 1, 1)); } },
  photoThumb: { s: 5, fps: 10, pose: (c, r, t) => { arm(r, 'L', 0.95, -0.42, -0.12, 0.72, -0.25, 0.25, 1); grip(c, 'L', 0.3, 0.15); hand(c, r, 'R', -0.24, 1.22 + 0.012 * wave(t, 5, 4), 0.36, [0.75, 0.1, 0.65], [0, 1, 0], 'palm'); grip(c, 'R', 0.95, 0, 0); hips(r, 0.03 * wave(t, 5, 1, 2), 0.02); chestTurn(r, Z, 0.04 * wave(t, 5)); nod(c, 0.03, -0.05, 0.14 + 0.05 * wave(t, 5)); } },
  // back a bit. Back a bit. Bit more
  photoTake: { s: 4.2, fps: 12, things: { phone: THINGS.phone }, pose: (c, r, t) => { const b = w(t, 0.3, 2.9, 0.35), j = Math.sin(t * 7.5) * b; hand(c, r, 'L', 0.055, 1.42, 0.40, [-0.35, 0.75, 0.5], [-0.1, 0.55, -0.8], 'web'); grip(c, 'L', 0.55, 0.4, 0.4); if (b < 0.98) hand(c, r, 'R', -0.07, 1.40, 0.40, [0.35, 0.75, 0.5], [0.1, 0.55, -0.8], 'web', undefined, 1 - b); else touch(c, 'R', 0, null, 'web'); arm(r, 'R', 0.42, -0.35, 0.75, -0.05, 0.55 + 0.35 * j, 0.8 - 0.25 * j, b); grip(c, 'R', 0.12 + 0.4 * (1 - b), 0.1); chestTurn(r, X, -0.05 - 0.05 * b); c.crouchK = 0.12; nod(c, 0.05 * wave(t, 4.2), 0.02, 0.10 * wave(t, 4.2)); }, place: (c, r, t, L) => { const k = k1(r); L.phone.position.set(-0.008 * k, 1.475 * k, 0.42 * k); L.phone.quaternion.setFromAxisAngle(Z, Math.PI / 2).premultiply(new THREE.Quaternion().setFromAxisAngle(X, -0.12)); } },
};
const EVERY = ['walk', 'stand', 'talk', 'listen', 'laugh', 'wave', 'shock', 'cheer'], bodies = [...new Set(FAMILY.map(p => p.m))];
export const MOVES = { ...Object.fromEntries(EVERY.map(k => [k, { ...CORE[k], who: bodies }])), ...Object.fromEntries(Object.keys(ALL).map(k => [k, { ...ALL[k], who: bodies }])) };
