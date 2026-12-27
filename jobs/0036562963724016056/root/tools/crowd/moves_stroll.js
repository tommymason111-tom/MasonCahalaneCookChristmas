// THE MOVES FOR WHOEVER'S OUT FOR A WALK ROUND THE PARK (js/xmas/round/people.js says who): with a stick, a frame or a shopping trolley, hand in hand, and sharing a bag of chips.
//   A stick goes down with the OTHER foot from the hand it's in, stays where it was put while they come past it, and is swung on as that foot is. A frame's put down in front, stepped up to, and moved on.
import * as THREE from 'three';
import { chestTurn } from '../../js/xmas/habits.js';
import { kit } from '../../js/xmas/moves.js';
import { THINGS } from '../../js/xmas/crowd_things.js';
import { add, STICK, TROLLEY, FRAME } from '../../js/xmas/round/hold.js';
import { STROLL } from '../../js/xmas/round/people.js';
import { MOVES as CORE, w, wave, nod, grip, carry } from './moves_core.js';
add(THINGS);
const { arm, hips, touch, sm } = kit, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), SD = ['L', 'R'], G = { L: 1, R: -1 }, { sin, cos, PI, sqrt, max, min } = Math, TAU = PI * 2;
const it = (...k) => Object.fromEntries(k.map(n => [n, THINGS[n]])), k1 = (r) => r.height / 1.68, _v = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _z = new THREE.Vector3();
// a hand put exactly there (metres, for somebody 1.68 tall; x to their left, z in front, from where they've walked to: with no part of them named, touch() is where in the world): al which way its fingers go, th its thumb, po its elbow
const hand = (c, r, sd, x, y, z, al, th, on = 'web', po = [G[sd] * 0.5, -0.7, -0.5], e = 1) => { const k = k1(r); touch(c, sd, e, null, on).at(r.root.x + x * k, y * k, r.root.z + z * k).al(...al).th(...th).po(...po); };
const sway = (c, r, t, s, k = 1) => { hips(r, 0.028 * k * wave(t, s), 0.02 * k * wave(t, s)); chestTurn(r, Z, -0.02 * k * wave(t, s)); };
const world = (r, o, x, y, z) => o.position.set(r.root.x + x, y, r.root.z + z);
// something long, from its middle at a to b (its y along that), its z as near as can be to in front
const point = (o, dx, dy, dz) => { _d.set(dx, dy, dz).normalize(); _x.crossVectors(_d, Z); if (_x.lengthSq() < 0.01) _x.set(1, 0, 0); _x.normalize(); _z.crossVectors(_x, _d); o.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _d, _z)); };
// ---- the stick, walking: where its end is and where its top is, by where they've got to in a stride (0: the left foot's just gone down; and it's in the right hand)
const T = { x: 0, y: 0, z: 0 }, H = { x: 0, y: 0, z: 0 }, DOWN = 0.62;
const stickAt = (c, r, v) => { const k = k1(r), ph = c.gait.ph, S = v / max(0.4, c.gait.f || 0.9), z0 = 0.13 * k + S * DOWN * 0.5; let z, up = 0; if (ph < DOWN) z = z0 - S * ph; else { const u = (ph - DOWN) / (1 - DOWN), e = u * u * (3 - 2 * u); z = z0 - S * DOWN + S * DOWN * e; up = 0.075 * sin(u * PI) * k; } T.x = -0.33 * k; T.y = up; T.z = z; H.x = -0.275 * k; H.z = 0.13 * k + (z - 0.13 * k) * 0.42; const L = STICK * k, a = H.x - T.x, b = H.z - T.z; H.y = up * 0.9 + sqrt(max(0.01, L * L - a * a - b * b)); return k; };
const onStick = (c, r) => { const k = k1(r); hand(c, r, 'R', H.x / k, H.y / k + 0.004, H.z / k + 0.03, [0.12, -0.35, 0.93], [0.75, 0.62, 0.1], 'web', [-0.55, -0.35, -0.75]); grip(c, 'R', 0.86, 0.5, 0.45); };
const setStick = (r, L, k) => { world(r, L.stick, H.x, H.y, H.z); point(L.stick, H.x - T.x, H.y - T.y, H.z - T.z); L.stick.scale.setScalar(k); };
// stood with it: its end out in front of them, the hand on top
const stood = (r, x = -0.30, z = 0.30, lx = 0.05, lz = -0.13) => { const k = k1(r); T.x = x * k; T.y = 0; T.z = z * k; H.x = (x + lx) * k; H.z = (z + lz) * k; const L = STICK * k, a = H.x - T.x, b = H.z - T.z; H.y = sqrt(L * L - a * a - b * b); return k; };
// held out by its crook, pointing: from the hand, that way
const held = (c, r, L, dx, dy, dz) => { carry(c, 'R', L.stick, 'fist'); point(L.stick, -dx, -dy, -dz); L.stick.scale.setScalar(k1(r)); };
const chatty = (c, r, t, s, sd = 'L') => { const a = wave(t, s, 3), b = wave(t, s, 6, 0.6), g = G[sd]; arm(r, sd, 0.22, -0.84, 0.44 + 0.05 * a, 0.02 - g * 0.02 + 0.28 * a, 0.4 + 0.2 * b, 0.85, 0.7 + 0.25 * wave(t, s, 1, 2)); grip(c, sd, 0.28 - 0.1 * b, 0.2, 0.1); nod(c, 0.06 * wave(t, s, 2), 0.05 * b, 0.06 * a); chestTurn(r, Y, 0.05 * a); };
// ---- the frame: put down in front, and stepped up to, a step at a time
const frameZ = (c, r, v) => { const k = k1(r), ph = (c.gait.ph * 2 + 0.55) % 1, S = v / max(0.4, c.gait.f || 0.8) / 2, u = ph < 0.68 ? 0 : (ph - 0.68) / 0.32, e = u * u * (3 - 2 * u); T.z = 0.30 * k + S * 0.34 - S * ph + S * e; T.y = 0.022 * sin(u * PI) * k; return k; };
const onFrame = (c, r) => { const k = k1(r); for (const sd of SD) { const g = G[sd]; hand(c, r, sd, g * 0.255, FRAME + T.y / k + 0.018, T.z / k + 0.03, [0, -0.28, 0.96], [-g * 0.95, 0.12, 0.1], 'web', [g * 0.45, -0.2, -0.9]); grip(c, sd, 0.9, 0.5, 0.45); } };
const CHIPS = { x: 0.13, y: 1.075, z: 0.30 };
const cone = (c, r) => { hand(c, r, 'L', CHIPS.x + 0.028, CHIPS.y - 0.02, CHIPS.z, [-0.62, 0.05, 0.78], [-0.1, 0.99, 0.1], 'web', [0.75, -0.65, -0.1]); grip(c, 'L', 0.62, 0.45, 0.42); };
const setCone = (r, L) => { const k = k1(r); world(r, L.chips, CHIPS.x * k + (r.swayX || 0), CHIPS.y * k + r.bob, CHIPS.z * k); L.chips.quaternion.setFromAxisAngle(X, 0.22); L.chips.scale.setScalar(k); };
// a chip: in it goes. from: where the bag is
const munch = (c, r, u, from) => { const k = sm(0, 0.35, u) * (1 - sm(0.62, 0.7, u)), up = sm(0.62, 0.95, u) * (1 - sm(1.35, 1.75, u)), e = min(1, max(k, up) * 1.4), y = from.y + 0.085 + (1.485 - from.y - 0.085) * up, z = from.z + (0.135 - from.z) * up, x = from.x * (1 - up) - 0.012; if (e > 0.01) hand(c, r, 'R', x, y, z, [0.5 * (1 - up) + 0.6 * up, -0.55 + 1.05 * up, 0.65 - 0.9 * up], [0.55, 0.75, 0.2], 'tips', [-0.7, -0.65, 0], e); grip(c, 'R', 0.6, 0.62, 0.5); return up; };

const ALL = {
  // ---- a stick
  stickWalk: { s: 2.2, fps: 15, walk: 0.62, strides: 2, things: it('stick'), pose: (c, r, t) => { stickAt(c, r, 0.62); onStick(c, r); chestTurn(r, X, 0.05); }, place: (c, r, t, L) => setStick(r, L, stickAt(c, r, 0.62)) },
  stickStand: { s: 6, fps: 8, things: it('stick'), pose: (c, r, t) => { stood(r); onStick(c, r); sway(c, r, t, 6); chatty(c, r, t, 6); chestTurn(r, X, 0.05); }, place: (c, r, t, L) => setStick(r, L, stood(r)) },
  // (oi, you: it's shaken at you)
  stickWave: { s: 2.9, fps: 15, once: true, things: it('stick'), pose: (c, r, t) => { const k = w(t, 0, 2.8, 0.4), j = sin(t * 13) * w(t, 0.35, 2.4, 0.25); stood(r); if (k < 0.98) onStick(c, r); if (k > 0.02) { touch(c, 'R', 1 - k, null, 'web'); } arm(r, 'R', 0.42, 0.12, 0.72, 0.02 + 0.2 * j, 0.72, 0.62 + 0.18 * j, k); grip(c, 'R', 0.95, 0.6, 0.5); arm(r, 'L', 0.62, -0.75, -0.12, -0.78, -0.35, 0.42, k); chestTurn(r, X, 0.1 * k); nod(c, 0.05 * j, 0.05 * k + 0.05 * j, 0.05 * j); }, place: (c, r, t, L) => { const k = w(t, 0.18, 2.62, 0.3), j = sin(t * 13) * w(t, 0.35, 2.4, 0.25); if (k < 0.02) return setStick(r, L, stood(r)); stood(r); const a = -0.12 + 0.55 * j, b = 0.75 * k - (1 - k), z = 0.55 * k + 0.13; held(c, r, L, a * k, b, z); } },
  // (over there, look)
  stickPoint: { s: 3.4, fps: 11, once: true, things: it('stick'), pose: (c, r, t) => { const k = w(t, 0, 3.3, 0.5); stood(r); if (k < 0.98) { onStick(c, r); touch(c, 'R', 1 - k, null, 'web'); } arm(r, 'R', 0.3, -0.12, 0.95, 0.05, 0.06, 1, k); grip(c, 'R', 0.92, 0.5, 0.45); sway(c, r, t, 3.4, 0.5); nod(c, -0.1 * k, -0.02, 0.03); chestTurn(r, Y, 0.14 * k); }, place: (c, r, t, L) => { const k = w(t, 0.1, 3.2, 0.45); if (k < 0.02) return setStick(r, L, stood(r)); held(c, r, L, -0.05 * k, -1 + 1.06 * k, 0.12 + 0.95 * k); } },
  // ---- a frame
  frameWalk: { s: 3, fps: 14, walk: 0.36, strides: 2, things: it('frame'), pose: (c, r) => { frameZ(c, r, 0.36); onFrame(c, r); chestTurn(r, X, 0.17); nod(c, 0, -0.12); }, place: (c, r, t, L) => { const k = frameZ(c, r, 0.36); world(r, L.frame, 0, T.y, T.z); L.frame.quaternion.setFromAxisAngle(X, -0.05 * min(1, T.y / 0.02)); L.frame.scale.setScalar(k); } },
  frameStand: { s: 6, fps: 8, things: it('frame'), pose: (c, r, t) => { const k = k1(r), a = wave(t, 6, 3), e = 0.5 + 0.5 * wave(t, 6, 1, 1); T.y = 0; T.z = 0.31 * k; onFrame(c, r); if (e > 0.5) { const q = sm(0.5, 0.8, e); touch(c, 'R', 1 - q, null, 'web'); arm(r, 'R', 0.24, -0.8, 0.5, 0.05 + 0.3 * a, 0.45, 0.85, q); grip(c, 'R', 0.3, 0.2, 0.1); } chestTurn(r, X, 0.12); sway(c, r, t, 6, 0.7); nod(c, 0.06 * wave(t, 6, 2), -0.05 + 0.04 * a, 0.05 * a); }, place: (c, r, t, L) => { const k = k1(r); world(r, L.frame, 0, 0, 0.31 * k); L.frame.quaternion.identity(); L.frame.scale.setScalar(k); } },
  // ---- the shopping, on wheels, behind
  trolleyWalk: { s: 2.2, fps: 15, walk: 0.74, strides: 2, things: it('trolley'), pose: (c, r) => { hand(c, r, 'R', -0.25, 0.80, -0.12, [0.1, -0.75, -0.65], [0.98, 0, 0.1], 'web', [-0.35, -0.3, -0.9]); grip(c, 'R', 0.92, 0.55, 0.5); chestTurn(r, X, 0.04); }, place: (c, r, t, L) => trolley(r, L) },
  trolleyStand: { s: 6, fps: 8, things: it('trolley'), pose: (c, r, t) => { hand(c, r, 'R', -0.27, 0.87, 0.05, [0.2, -0.6, 0.78], [0.98, 0.1, 0], 'web', [-0.4, -0.4, -0.8]); grip(c, 'R', 0.9, 0.55, 0.5); sway(c, r, t, 6); chatty(c, r, t, 6); }, place: (c, r, t, L) => { const k = k1(r); world(r, L.trolley, -0.27 * k, 0, 0.02 * k); L.trolley.quaternion.setFromAxisAngle(Y, PI); L.trolley.scale.setScalar(0.92 * k); } },
  // ---- hand in hand: whoever's on the right has their left hand out, and the other their right. The two of them are 0.56 apart (people.js: a) and not the same height, so where their hands meet is so many
  // metres off the ground and not how tall they are; the taller's palm to the back, the other's to the front (and they don't swing: the two moves aren't worked out together)
  handL: { s: 2.2, fps: 15, walk: 0.7, strides: 2, pose: (c, r) => { const k = k1(r); hand(c, r, 'L', 0.28 / k, 0.80 / k, 0.05 / k, [0, -0.95, 0.24], [0.94, 0.05, 0.25], 'palm', [0.5, -0.3, -0.8]); grip(c, 'L', 0.55, 0.4, 0.3); } },
  handR: { s: 2.2, fps: 15, walk: 0.7, strides: 2, pose: (c, r) => { const k = k1(r); hand(c, r, 'R', -0.28 / k, 0.80 / k, 0.05 / k, [0, -0.95, 0.24], [0.94, 0.05, 0.25], 'palm', [-0.5, -0.3, -0.8]); grip(c, 'R', 0.55, 0.4, 0.3); } },
  // ---- a bag of chips between two: whoever's on the right has it in their left hand, and the other's fingers are always in it
  chipWalk: { s: 4.4, fps: 15, walk: 0.62, strides: 4, things: it('chips'), pose: (c, r, t) => { cone(c, r); const u = munch(c, r, t - 0.5, { x: CHIPS.x, y: CHIPS.y, z: CHIPS.z }); nod(c, 0.12 * w(t, 2.6, 4.2, 0.4), 0.16 * w(t, 0.3, 1.3, 0.3) - 0.04 * u, 0); }, place: (c, r, t, L) => setCone(r, L) },
  /* (the bag's hers, so where it is is by her height) */ chipNick: { s: 4.4, fps: 15, walk: 0.62, strides: 4, pose: (c, r, t) => { const u = munch(c, r, t - 2.3, { x: -0.43 / k1(r), y: 0.985 / k1(r), z: 0.278 / k1(r) }); chestTurn(r, Y, -0.16 * w(t, 2.2, 3.2, 0.35)); nod(c, -0.45 * w(t, 1.9, 3.1, 0.35) + 0.1 * wave(t, 4.4), 0.12 * w(t, 2, 3, 0.3) - 0.04 * u, 0); } },
  chipStand: { s: 6, fps: 10, things: it('chips'), pose: (c, r, t) => { cone(c, r); munch(c, r, t - 1, { x: CHIPS.x, y: CHIPS.y, z: CHIPS.z }); munch(c, r, t - 3.6, { x: CHIPS.x, y: CHIPS.y, z: CHIPS.z }); sway(c, r, t, 6); nod(c, 0.12 * wave(t, 6), 0.1 * w(t, 0.7, 1.8, 0.3), 0.03); }, place: (c, r, t, L) => setCone(r, L) },
};
function trolley(r, L) { const k = k1(r), hx = -0.25 * k, hy = 0.785 * k, hz = -0.12 * k, len = TROLLEY * k, dz = sqrt(len * len - hy * hy); world(r, L.trolley, hx, 0, hz - dz); const a = Math.atan2(dz, hy); L.trolley.quaternion.setFromAxisAngle(Y, PI).multiply(_q.setFromAxisAngle(X, -a)); L.trolley.scale.setScalar(k); }
const EVERY = ['walk', 'stand', 'talk', 'listen', 'laugh', 'wave', 'shock', 'hips'], bodies = [...new Set(STROLL.map(p => p.m))], of = (k) => [...new Set(STROLL.filter(p => p.moves.includes(k)).map(p => p.m))];
export const MOVES = { ...Object.fromEntries(EVERY.map(k => [k, { ...CORE[k], who: bodies }])), ...Object.fromEntries(Object.keys(ALL).map(k => [k, { ...ALL[k], who: of(k) }])) };
