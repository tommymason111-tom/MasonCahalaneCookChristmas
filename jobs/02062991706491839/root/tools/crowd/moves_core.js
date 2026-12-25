// THE CROWD'S EVERYDAY MOVES: stood about, sat down, talking, listening, laughing, having a drink, walking, and jumping out of their skins. (page.js says what's in one. Another pack of them, for somewhere
// else, is another file like this: moves_<name>.js, then: node tools/crowd/bake.mjs LIBS <name>)
import * as THREE from 'three';
import { HABITS, aimMix, chestTurn } from '../../js/xmas/habits.js';
import '../../js/xmas/gestures.js';
import { kit, front } from '../../js/xmas/moves.js';
import { sipOf } from '../../js/xmas/sips.js';
import { fingersTo } from '../../js/xmas/handto.js';
import { THINGS } from '../../js/xmas/crowd_things.js';
const { arm, head, hips, touch, sm } = kit, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), TAU = Math.PI * 2, STEP = 1 / 60; export const LAP = 0.5, TOP = 0.74, STOOL = 0.76, BARTOP = 1.08;
export const w = (T, a, b, f = 0.35) => sm(a, a + f, T) * (1 - sm(b - f, b, T)), wave = (t, s, n = 1, ph = 0) => Math.sin(t / s * TAU * n + ph);      // (there and back; and round and round, n times in the s seconds it lasts, so it always joins up)
const HX = {}; export const nod = (c, yaw, pitch, roll = 0) => { const h = c.hx2 || (c.hx2 = {}); head(c, h, yaw, pitch, roll); };
// one of the little moves the family have already (habits.js, moves.js, gestures.js), from so many seconds in; and one of them held where it is in the middle
export function doing(c, r, name, T, at, k, amp = 1, len = 0) { const d = HABITS[name], M = c.hb || (c.hb = {}); let h = M[name + at]; if (!d) throw new Error('no such move ' + name); const D = d.dur, u = T - at; if (u < 0 || u > (len || (h ? h.dur : D))) { if (h) delete M[name + at]; return; }
  if (!h || u < h.last - 0.5) { h = M[name + at] = { d, kind: name, o: null, t0: at, dur: D, say: len, last: 0, T0: 0, n: 0 }; if (len) h.len = len; if (d.start) d.start(c, h, { g: c.N.g }); } h.last = u; h.t0 = at; const e = Math.min(sm(0, 0.3, u), 1 - sm(h.dur - 0.3, h.dur, u)) * amp; d.pose(c, r, Math.min(1, u / h.dur), e, T, h, { g: c.N.g }); }
export function held(c, r, name, at, T = 0) { const d = HABITS[name], M = c.hb || (c.hb = {}); let h = M[name]; if (!h) { h = M[name] = { d, kind: name, t0: 0, dur: d.dur, T0: 0, n: 0 }; if (d.start) d.start(c, h, { g: c.N.g }); } h.T0 = at - STEP; h.t0 = 0; h.out = null; d.pose(c, r, at / h.dur, 1, at, h, { g: c.N.g }); }
// a hand round something, and the something in it. how: 'fist' (its y up by the thumb) or 'flat' (its y along the fingers, its front to the palm's other side)
export const grip = (c, sd, curl = 0.7, th = 0.42, opp = 0.35) => fingersTo(c.rag, sd, { curl, mid: curl, index: curl, ring: curl, pinky: curl, thumb: th, opp }, STEP, 40);
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
export function carry(c, sd, o, how = 'fist', off = [0, 0, 0], turn = null) {
  const r = c.rag, n = 'lArm' + sd, ax = r.handAxes[n], k = r.height / 1.68, hb = r.handBone[n], b = r.bones[hb]; _m.compose(b.position, b.quaternion, b.scale).multiply(r.mesh.skeleton.boneInverses[hb]);
  if (how === 'fist') { _y.copy(ax.width); _z.copy(ax.along).addScaledVector(_y, -_y.dot(ax.along)).normalize(); _u.copy(ax.wrist).lerp(ax.knuckle, 0.86).addScaledVector(ax.palm, 0.034 * k); }
  else { _y.copy(ax.along); _z.copy(ax.palm).negate().addScaledVector(_y, _y.dot(ax.palm)).normalize(); _u.copy(ax.knuckle).addScaledVector(ax.along, 0.03 * k).addScaledVector(ax.palm, 0.018 * k); }
  _x.crossVectors(_y, _z).normalize(); _m2.makeBasis(_x, _y, _z); _u.addScaledVector(_x, off[0]).addScaledVector(_y, off[1]).addScaledVector(_z, off[2]); _m2.setPosition(_u); _m.multiply(_m2).decompose(o.position, o.quaternion, _s); if (turn) o.quaternion.multiply(_q.setFromEuler(turn)); o.updateMatrixWorld(true); }
// a drink in the right hand, held level, with a mouthful between a and b
const held2 = (c, o) => { if (!o.parent) c.N.g.scene.add(o); return o; };
export function drink(c, r, T, o, a, b, q = 1) { const S = sipOf(c); if (!S.take(held2(c, o))) return; const z = S.R && S.R.th < 0.02 ? 1.5 : 1; grip(c, 'R', 0.5 * z, 0.42, 0.35); S.step(STEP, T > a && T < b, 1, q); }
export const hasIt = (kind) => ({ things: { [kind]: THINGS[kind] }, place: (c, r, t, L) => { const S = sipOf(c); if (S.m === L[kind]) S.place(); } });
const cup = (c, kind) => (c.things && c.things[kind]) || (c.things = c.things || {}, c.things[kind] = THINGS[kind]());
// stood there: the weight over from one leg to the other, a look about
const stood = (c, r, t, s, k = 1) => { hips(r, 0.03 * k * wave(t, s), 0.022 * k * wave(t, s)); chestTurn(r, Z, -0.022 * k * wave(t, s)); chestTurn(r, Y, 0.05 * k * wave(t, s, 1, 1.1)); };
// what the hands do while they're on about something
const chatty = (c, r, t, s, n = 3, q = 1, one = false) => { const a = wave(t, s, n), b = wave(t, s, n * 2, 0.6), e = 0.75 + 0.25 * wave(t, s, 1); if (!one) { arm(r, 'R', 0.2, -0.85, 0.42 + 0.06 * a, -0.1 + 0.32 * a, 0.42 + 0.2 * b, 0.85, 0.95 * e * q); grip(c, 'R', 0.28 + 0.12 * a, 0.2, 0.1); }
  arm(r, 'L', 0.22, -0.86, 0.4 - 0.06 * a, 0.05 - 0.3 * a, 0.34 - 0.22 * b, 0.88, (one ? 1 : 0.55 + 0.4 * wave(t, s, 1, 2)) * q); grip(c, 'L', 0.3 - 0.1 * b, 0.2, 0.1); chestTurn(r, Y, 0.06 * a * q); nod(c, 0.05 * wave(t, s, 2), 0.05 * b, 0.05 * a); };
const giggles = (c, r, t, s, k = 1) => { const e = 0.72 + 0.28 * wave(t, s, 1), j = Math.sin(t / s * TAU * Math.round(s * 3.6)) * 0.04 * e * k; chestTurn(r, X, 0.07 * k * wave(t, s, 1, 0.5) + j); chestTurn(r, Z, 0.05 * k * wave(t, s, 1, 2)); nod(c, 0.06 * wave(t, s, 1, 1), -0.12 * k * e + j * 0.8, 0.07 * wave(t, s, 1, 3)); };
// arms up, for a win (and down again)
const hooray = (c, r, T, D) => { const k = w(T, 0.05, D - 0.25, 0.4), p = Math.max(0, Math.sin(T * 9)) * k; for (const sd of ['L', 'R']) { arm(r, sd, 0.5, 0.72, 0.3, 0.14, 1, 0.1 + 0.16 * p, k); grip(c, sd, 0.95 * k + 0.2, 0.5); } chestTurn(r, X, -0.1 * k); nod(c, 0, -0.14 * k); return p; };
const over = (c, r, k) => { for (const sd of ['L', 'R']) { arm(r, sd, 0.42, 0.5, 0.55, -0.62, 0.72, -0.2, k); grip(c, sd, 0.25, 0.1); } nod(c, 0, 0.42 * k); };      // (hands over the head)
const onTable = (c, r, e = 1) => { for (const sd of ['L', 'R']) { arm(r, sd, 0.2, -0.86, 0.48, -0.42, -0.16, 0.9, e); grip(c, sd, 0.25, 0.15); } };
const sat = (o) => ({ sit: LAP, table: TOP, fps: 9, ...o }), bar = (o) => ({ sit: STOOL, table: BARTOP, fps: 9, ...o });

export const MOVES = {
  // ---- stood up
  stand: { s: 7, fps: 7, pose: (c, r, t) => { stood(c, r, t, 7); nod(c, 0.16 * wave(t, 7, 1, 2), 0.03 * wave(t, 7, 2)); } },
  folded: { s: 6, fps: 7, pose: (c, r, t) => { held(c, r, 'foldArms', 3); stood(c, r, t, 6, 0.8); nod(c, 0.14 * wave(t, 6), 0.03); } },
  hips: { s: 6, fps: 7, pose: (c, r, t) => { held(c, r, 'cg_hip', 1.6); chestTurn(r, Y, 0.06 * wave(t, 6)); nod(c, 0.14 * wave(t, 6, 1, 1), 0.04 * wave(t, 6, 2)); } },
  talk: { s: 6, fps: 10, pose: (c, r, t) => { stood(c, r, t, 6); chatty(c, r, t, 6, 4); } },
  tell: { s: 7, fps: 10, pose: (c, r, t, k) => { stood(c, r, t, 7); doing(c, r, 'cg_size', t, 0.2, k); doing(c, r, 'cg_shrug', t, 4.2, k); } },
  listen: { s: 6, fps: 8, pose: (c, r, t) => { stood(c, r, t, 6, 0.7); nod(c, 0.04, 0.02 + 0.1 * Math.max(0, wave(t, 6, 5)) * w(t, 0.5, 4, 0.5), 0.08 * wave(t, 6)); arm(r, 'L', 0.16, -0.9, 0.3, -0.55, 0.1, 0.75, 0.9); arm(r, 'R', 0.16, -0.9, 0.3, -0.55, 0.04, 0.8, 0.9); grip(c, 'L', 0.35); grip(c, 'R', 0.35); } },
  secret: { s: 4.5, fps: 10, pose: (c, r, t, k) => { stood(c, r, t, 4.5, 0.6); doing(c, r, 'cg_secret', t, 0.3, k, 1, 4); } },
  laugh: { s: 3.2, fps: 15, pose: (c, r, t) => { giggles(c, r, t, 3.2); held(c, r, 'laugh', 1.2); } },
  giggle: { s: 3, fps: 14, pose: (c, r, t) => { giggles(c, r, t, 3, 0.6); held(c, r, 'cg_giggle', 0.95); } },
  clap: { s: 2.4, fps: 18, pose: (c, r, t) => { const q = 0.5 - 0.5 * Math.cos(t / 2.4 * TAU * 6); for (const sd of ['L', 'R']) { arm(r, sd, 0.34, -0.62, 0.62, -0.62 + 0.34 * q, 0.36, 0.72, 1); grip(c, sd, 0.12, 0.1, 0); } stood(c, r, t, 2.4, 0.5); nod(c, 0, -0.02 + 0.03 * q); } },
  cheer: { s: 2.6, fps: 14, once: true, pose: (c, r, t) => { r.bob += 0.05 * hooray(c, r, t, 2.6); } },
  wave: { s: 2.4, fps: 14, once: true, pose: (c, r, t) => { const k = w(t, 0, 2.3, 0.4); arm(r, 'R', 0.62, 0.35, 0.42, 0.12 + 0.42 * Math.sin(t * 10) * k, 1, 0.2, k); grip(c, 'R', 0.3 - 0.22 * k, 0.1, 0); nod(c, 0, -0.04 * k, 0.07 * k); } },
  gasp: { s: 2.4, fps: 14, once: true, pose: (c, r, t, k) => doing(c, r, 'cg_gasp', t, 0, k) },
  tut: { s: 2.9, fps: 12, once: true, pose: (c, r, t, k) => doing(c, r, 'cg_facepalm', t, 0, k) },
  shock: { s: 1.5, fps: 18, once: true, pose: (c, r, t) => { const k = Math.min(1, t / 0.12) * (1 - sm(0.7, 1.45, t)); for (const sd of ['L', 'R']) { arm(r, sd, 0.45, -0.3, 0.45, 0.15, 0.85, 0.45, k); grip(c, sd, 0.1, 0); } chestTurn(r, X, -0.13 * k); nod(c, 0, -0.08 * k); r.bob += 0.03 * Math.sin(Math.min(1, t / 0.3) * Math.PI); } },
  duck: { s: 2, fps: 10, pose: (c, r, t) => { c.crouchK = 0.85; chestTurn(r, X, 0.5 + 0.03 * wave(t, 2, 3)); over(c, r, 1); chestTurn(r, Z, 0.03 * wave(t, 2, 5)); } },
  walk: { s: 2.2, fps: 15, walk: 0.8, strides: 2 },
  tea: { s: 8, fps: 9, ...hasIt('tea'), pose: (c, r, t) => { stood(c, r, t, 8, 0.7); drink(c, r, t, cup(c, 'tea'), 3, 5.1); } },
  pint: { s: 8.5, fps: 9, ...hasIt('pint'), pose: (c, r, t) => { stood(c, r, t, 8.5, 0.8); drink(c, r, t, cup(c, 'pint'), 3.4, 5.6); } },
  pintTalk: { s: 6, fps: 10, ...hasIt('pint'), pose: (c, r, t) => { stood(c, r, t, 6); chatty(c, r, t, 6, 4, 1, true); drink(c, r, t, cup(c, 'pint'), 99, 99); } },
  // ---- sat at a table
  sit: sat({ s: 7, fps: 7, pose: (c, r, t) => { onTable(c, r); chestTurn(r, Y, 0.05 * wave(t, 7)); nod(c, 0.12 * wave(t, 7, 1, 1), 0.04 + 0.03 * wave(t, 7, 2)); } }),
  sitTalk: sat({ s: 6, fps: 10, pose: (c, r, t) => chatty(c, r, t, 6, 4) }),
  sitTell: sat({ s: 6.5, fps: 10, pose: (c, r, t, k) => { onTable(c, r, 0.9); doing(c, r, 'cg_open', t, 0.2, k); doing(c, r, 'cg_count', t, 3, k, 1, 3.3); } }),
  sitListen: sat({ s: 6, fps: 8, pose: (c, r, t) => { arm(r, 'L', 0.2, -0.86, 0.48, -0.42, -0.16, 0.9, 1); touch(c, 'R', 1, 'head', 'tips').at(-0.03, r.height * 0.862, front(r, 0, r.height * 0.86) + 0.0).al(0.42, 0.84, -0.32).th(0.5, 0.05, 0.85).po(-0.35, -0.95, 0.1); grip(c, 'R', 0.75, 0.35, 0.3); nod(c, 0.03, 0.03 + 0.07 * Math.max(0, wave(t, 6, 4)) * w(t, 1, 4.5, 0.6), 0.05 * wave(t, 6)); } }),
  sitLaugh: sat({ s: 3.2, fps: 15, pose: (c, r, t) => { onTable(c, r, 0.9); giggles(c, r, t, 3.2, 1.1); held(c, r, 'laugh', 1.2); } }),
  sitGiggle: sat({ s: 3, fps: 14, pose: (c, r, t) => { onTable(c, r, 0.9); giggles(c, r, t, 3, 0.7); held(c, r, 'cg_giggle', 0.95); } }),
  sitClap: sat({ s: 2.4, fps: 18, pose: (c, r, t) => { const q = 0.5 - 0.5 * Math.cos(t / 2.4 * TAU * 6); for (const sd of ['L', 'R']) { arm(r, sd, 0.34, -0.55, 0.7, -0.62 + 0.34 * q, 0.5, 0.66, 1); grip(c, sd, 0.12, 0.1, 0); } nod(c, 0, -0.02 + 0.03 * q); } }),
  sitCheer: sat({ s: 2.6, fps: 14, once: true, pose: (c, r, t) => { onTable(c, r, 1); hooray(c, r, t, 2.6); } }),
  sitGroan: sat({ s: 2.9, fps: 12, once: true, pose: (c, r, t, k) => { onTable(c, r, 0.8); doing(c, r, 'cg_facepalm', t, 0, k); } }),
  sitShock: sat({ s: 1.5, fps: 18, once: true, pose: (c, r, t) => { const k = Math.min(1, t / 0.12) * (1 - sm(0.7, 1.45, t)); onTable(c, r, 1 - k); for (const sd of ['L', 'R']) { arm(r, sd, 0.45, -0.3, 0.5, 0.15, 0.85, 0.45, k); grip(c, sd, 0.1, 0); } chestTurn(r, X, -0.15 * k); nod(c, 0, -0.08 * k); } }),
  sitDuck: sat({ s: 2, fps: 10, pose: (c, r, t) => { chestTurn(r, X, 0.5 + 0.02 * wave(t, 2, 3)); over(c, r, 1); chestTurn(r, Z, 0.03 * wave(t, 2, 5)); } }),
  sitTea: sat({ s: 8, fps: 9, ...hasIt('tea'), pose: (c, r, t) => { onTable(c, r, 1); drink(c, r, t, cup(c, 'tea'), 3, 5.1); } }),
  sitPint: sat({ s: 8.5, fps: 9, ...hasIt('pint'), pose: (c, r, t) => { onTable(c, r, 1); drink(c, r, t, cup(c, 'pint'), 3.4, 5.6); } }),
  sitSleep: sat({ s: 5, fps: 7, pose: (c, r, t) => { held(c, r, 'foldArms', 3); const b = wave(t, 5); chestTurn(r, X, -0.05 + 0.022 * b); chestTurn(r, Z, 0.05); nod(c, 0.1, 0.52 + 0.025 * b, 0.16); } }),
};
