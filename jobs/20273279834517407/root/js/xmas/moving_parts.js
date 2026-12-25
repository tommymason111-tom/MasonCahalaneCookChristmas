// WHAT MOVES, AND HOW (moving.js does the moving). By the name of the modelled thing it's part of (things.js), in that thing's own metres: across, up from its bottom, forward.
//   box      which corners of it are the piece: only whole pieces of the model inside it (slice: any triangle inside it)
//   at, axis, max   what it turns about, and how far (radians)      dir      how far a button goes in      tip   where you'd take hold of it
//   how      lid, turn, flap, press, swing, spin, pull: moving.js. The rest are how heavy, how springy, and the noises it makes
import * as THREE from 'three';
import { snd } from './details_sound.js';
import { Pool } from './taps_water.js';
import { bits } from './moving_bits.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], rnd = (a, b) => a + Math.random() * (b - a);

// ---------------------------------------------------------------- a toilet: its lid, and the flush
// (w: where its water is: [x, y, z, half across, half deep])
function flush(w) { return (P, me) => {
  if (me.t - (P.last ?? -99) < 8) { snd('flushEmpty', P.w, 0.7); return; } P.last = me.t; snd('flush', P.w, 0.8); const lid = me.all.find(q => q.s === P.s && q.T.name === 'lid'); if (lid && (lid.u > 0.5) === !!lid.T.down) return;      // (the lid's down: nothing to see)
  if (!P.pool) { const p = P.pool = new Pool(me.g.scene, { n: 2 }); P.pat = V().set(w[0], w[1], w[2]).applyMatrix4(P.M); P.end = () => p.dispose(); } P.swirl = 3.4; me.busy(P, (dt) => { P.swirl -= dt; const k = Math.max(0, Math.min(1, P.swirl, (3.4 - P.swirl) * 4)); P.pool.hit(0, 0.02, -w[4] * 0.7, k * 0.8, 0.03); P.pool.hit(1, -0.02, -w[4] * 0.6, k * 0.6, 0.03); P.pool.put(dt, P.pat.x, P.pat.y - 0.03 + 0.03 * Math.abs(1 - 2 * Math.max(0, P.swirl) / 3.4), P.pat.z, P.s.ry || 0, w[3], w[4], 0.02, k, k); return P.swirl <= 0; }); }; }
const loo = (lid, at, down, max, button, water) => [
  { name: 'lid', how: 'lid', box: lid, at, axis: X, max, down, tip: down ? [0, lid[4] - 0.03, lid[2] + 0.02] : [0, lid[1] + 0.015, lid[5] - 0.02], heavy: 9, bounce: 0.3, shut: 'lidShut', back: 'knock', open: 'hinge', close: 'hinge' },
  { name: 'flush', how: 'press', box: button, at: [0, button[1], (button[2] + button[5]) / 2], dir: [0, -0.005, 0], touch: [-0.045, button[1] - 0.01, button[2] - 0.025, 0.045, button[4] + 0.03, button[5] + 0.025], open: 'click', does: flush(water) }];

// ---------------------------------------------------------------- a roll of paper: pull it and it comes, tap it again and it's wound back up
// (axis: which way its roll lies, 'x' or 'z'; c, r: the roll's middle and how fat it is; hang: its loose end: where it hangs from, and which side of the roll)
function roll(box, axis, c, r, loose, top) { return [{ name: 'paper', how: 'pull', box, at: c, tip: [loose[0], top - 0.07, loose[1]], speed: 1.5, open: 'paperRoll', drawn: 'paperRoll', len: 0.08,
  first(P) { const y = P.w.y - 0.1, f = P.me.room.floorAt ? P.me.room.floorAt(P.w.x, P.w.z) || 0 : 0; P.k = Math.max(1, Math.min(5.5, (y - f - 0.06) / 0.1)); },
  grab: (u) => [loose[0], top - 0.07 - u * 0.25, loose[1]], along: (P, v) => v.set(0, -1 / 0.4, 0), grow: (P, B) => { B.min.y = Math.min(B.min.y, top - 0.107 * (1 + P.u * (P.k - 1))); },
  draw: (P, u) => { const k = 1 + u * (P.k - 1), a = u * (P.k - 1) * 0.1 / r * (axis === 'x' ? 1 : -1) * (loose[axis === 'x' ? 1 : 0] > c[axis === 'x' ? 2 : 0] ? 1 : -1), ca = Math.cos(a), sa = Math.sin(a); return (v) => {
    if (axis === 'x') { if (v.z > c[2] + r * 0.985 && v.y < c[1] + 0.002) { v.y = top + (v.y - top) * k; return v; } const y = v.y - c[1], z = v.z - c[2]; v.y = c[1] + y * ca - z * sa; v.z = c[2] + y * sa + z * ca; return v; }
    if (v.x < c[0] - r * 0.96 && v.y < c[1] + 0.003) { v.y = top + (v.y - top) * k; return v; } const x = v.x - c[0], y = v.y - c[1]; v.x = c[0] + x * ca - y * sa; v.y = c[1] + x * sa + y * ca; return v; }; } }]; }

// ---------------------------------------------------------------- a pair of curtains: each is drawn along its pole to the middle, its folds spreading out
function curtain(box, y) { return [{ name: 'curtain', how: 'pull', box, at: [0, y, box[5] / 2], tip: [0, y, box[5]], speed: 1.15, open: 'swishCurtain', drawn: 'swishCurtain', stop: 'cloth', len: 0.16, far: 1.4, wallside: true,
  // (which way's the middle: towards its other half)
  first(P, me) { const S = me.room.scale || 1; let o = null, bd = 5; for (const s of me.room.stood) if (s !== P.s && s.id === P.s.id) { const d = Math.hypot(s.x - P.s.x, s.z - P.s.z) * S; if (d < bd && d > 0.3) { bd = d; o = s; } } const kx = Array.isArray(P.s.k) ? P.s.k[0] : P.s.k || 1, dx = o ? ((o.x - P.s.x) * Math.cos(P.s.ry) - (o.z - P.s.z) * Math.sin(P.s.ry)) * S / kx : 0.9, s = Math.sign(dx) || 1; P.edge = s > 0 ? box[0] : box[3]; const inner = s > 0 ? box[3] : box[0]; P.K = Math.max(1.15, (dx / 2 + s * 0.012 - P.edge) / (inner - P.edge)); P.go = (P.K - 1) * (inner - P.edge); P.in = inner; P.way = V().set(P.go, 0, 0).transformDirection(P.M); P.L = Math.abs(P.go) * kx; },
  grab: (u) => null, along: (P, v) => v.copy(P.way).divideScalar(Math.max(0.2, P.L)), grow: (P, B) => { const x = P.in + P.go * P.u; B.min.x = Math.min(B.min.x, x); B.max.x = Math.max(B.max.x, x); },
  draw: (P, u) => { const k = 1 + u * (P.K - 1), e = P.edge, z0 = box[5] / 2 + box[2] / 2, f = 1 - 0.45 * u; return (v) => { v.x = e + (v.x - e) * k; if (v.y < box[4] - 0.09) v.z = z0 + (v.z - z0) * f; return v; }; } }]; }

// ---------------------------------------------------------------- a sign on a post: knock it and it shakes; one by the road shakes as a car goes past
const sign = (box, o = {}) => ({ name: 'sign', how: 'swing', stalk: true, box, at: [0, 0, 0], w: 17, z: 0.045, max: 0.09, go: 0.9, give: 0.25, tip: [0, box[4] * 0.8, box[5]], open: 'signShake', shut: null, ...o });
const byRoad = { idles: 26, idle(P, me) { const D = me.o.cars && me.o.cars(); if (!D) return; for (const c of D) { if (!c || !Number.isFinite(c.x)) continue; const dx = c.x - P.at.x, dz = c.z - P.at.z, d = Math.hypot(dx, dz), was = P.cars || (P.cars = new Map()), q = was.get(c), v = q ? Math.hypot(c.x - q[0], c.z - q[1]) / 0.25 : 0; was.set(c, [c.x, c.z]); if (d < 5.5 && v > 3 && v < 60 && me.t - (P.shook || -9) > 0.6) { P.shook = me.t; me.go(P); const k = Math.min(1, v / 14) * (1 - d / 8); P.vx += rnd(0.6, 1.1) * k; P.vy += rnd(-0.6, 0.6) * k; me.say(P, 'signShake', 0.7 * k); } } } };
const button = (box, at, d, o) => ({ name: 'button', how: 'press', box, at, dir: d, ...o });

export const PARTS = {
  // ---- bathrooms
  'sb-loo': loo([-0.181, 0.4225, -0.181, 0.181, 0.84, -0.1265], [0, 0.4285, -0.124], 1, 1.5708, [-0.025, 0.8195, -0.27, 0.025, 0.8275, -0.22], [0, 0.222, 0.1, 0.08, 0.115]),
  'tk-loo': loo([-0.1875, 0.43, -0.118, 0.1875, 0.462, 0.3255], [0, 0.437, -0.104], 0, -1.6, [-0.0245, 0.8035, -0.2635, 0.0245, 0.8115, -0.2125], [0, 0.222, 0.1, 0.08, 0.115]),
  'sc-looroll': roll([[-0.066, -0.124, 0.033, 0.0555, 0.0385, 0.1345]], 'z', [0, -0.018, 0.084], 0.056, [-0.06, 0.084], -0.016),
  'tl-loo-roll': roll([[-0.051, -0.098, -0.055, 0.051, 0.0415, 0.0595]], 'x', [0, -0.012, 0], 0.053, [0, 0.057], -0.012),
  'sc-towelring': [{ name: 'towel ring', how: 'swing', wall: true, box: [-0.087, -0.165, 0.0175, 0.087, 0.0085, 0.0345], at: [0, 0, 0.026], axis: [-1, 0, 0], w: 9, z: 0.05, max: 1.1, go: 6, tip: [0, -0.156, 0.026], open: 'rattle', knock: 'flapShut' }],
  'tl-towel-pink': [{ name: 'towel', how: 'swing', wall: true, box: [-0.168, -0.401, -0.019, 0.168, 0.019, 0.034], at: [0, 0, 0.006], axis: [-1, 0, 0], w: 6, z: 0.16, max: 0.5, go: 2.4, tip: [0, -0.36, 0.03], open: 'cloth' }],
  'tl-shaving-mirror': [{ name: 'shaving mirror', how: 'turn', box: [-0.091, -0.091, -0.0165, 0.091, 0.091, 0.0045], at: [0, 0, -0.006], axis: X, max: Math.PI, w: 9, z: 0.3, tip: [0, 0.085, -0.004], open: 'hinge' }],
  'sc-standmirror': [{ name: 'mirror', how: 'swing', box: [-0.1015, 0.1595, -0.0145, 0.1015, 0.3605, 0.0065], at: [0, 0.26, -0.003], axis: X, w: 8, z: 0.09, max: 0.55, go: 3, tip: [0, 0.35, 0], open: 'hinge' }],
  // ---- kitchens and the utility
  'sb-pedalbin': [{ name: 'bin lid', how: 'lid', slice: true, box: [-0.131, 0.3522, -0.132, 0.131, 0.421, 0.132], at: [0, 0.356, -0.128], axis: X, max: -1.35, heavy: 8, bounce: 0.22, shut: 'steelShut', back: 'knock', open: 'spring', tip: [0, 0.385, 0.128], balance: 2 }, pedal([-0.043, 0.0105, 0.1215, 0.043, 0.03, 0.183], [0, 0.02, 0.1])],
  'tk-bin': [{ name: 'bin lid', how: 'lid', box: [-0.15, 0.4312, -0.162, 0.15, 0.4745, 0.142], at: [0, 0.434, -0.155], axis: X, max: -1.35, heavy: 8, bounce: 0.22, shut: 'steelShut', back: 'knock', open: 'spring', tip: [0, 0.455, 0.135], balance: 2 }, pedal([-0.044, 0.0135, 0.115, 0.044, 0.031, 0.191], [0, 0.02, 0.11])],
  steamer: [{ name: 'pan lid', how: 'flap', box: [-0.126, 0.2975, -0.125, 0.126, 0.382, 0.125], at: [0, 0.3, -0.122], axis: X, max: -0.42, w: 15, go: 13, bounce: 0.42, tip: [0, 0.375, 0], open: 'panLid', shut: 'panLid', does: steam, idles: 4.5, idle(P, me) { if (P.u || P.held || me.t < (P.next || 0)) return; P.next = me.t + rnd(2.5, 7); me.go(P); P.v = rnd(0.9, 1.5); if (Math.random() < 0.5) steam(P, me); } }],
  // the washing, turning over behind the glass: the knob sets it going, and it stops by itself. (The dryer goes one way only)
  'washing-machine': drum('washing machine', [[-0.171, 0.234, 0, 0.171, 0.4295, 0.2635]], [0.152, 0.761, 0.314, 0.218, 0.827, 0.34], true),
  'tumble-dryer': drum('tumble dryer', [[-0.182, 0.227, 0.037, 0.182, 0.418, 0.2465], [-0.0175, 0.582, 0.03, 0.0175, 0.634, 0.23]], [-0.218, 0.76, 0.314, -0.152, 0.826, 0.34], false),
  'sewing-machine': [{ name: 'sewing machine wheel', how: 'spin', box: [0.21, 0.235, -0.067, 0.2495, 0.345, 0.043], at: [0.23, 0.29, -0.012], axis: [-1, 0, 0], drag: 1.6, rub: 1.2, go: 9, top: 14, ticks: 3, tick: 'wheelTick', tip: [0.24, 0.33, 0.02], open: 'latch' }],
  // ---- about the house
  // (Grandad's chair: it's turned a little, and always comes back round to face his desk)
  'gd-chair': [{ name: 'office chair', how: 'swing', box: [-0.31, 0.3, -0.34, 0.31, 1.13, 0.262], at: [0, 0.3, 0], axis: Y, w: 1.5, z: 0.16, max: 1.9, go: 2.4, tip: [0, 0.68, 0.24], len: 0.12, far: 0.9, give: 0.4, open: 'chair', can: (P, me) => !(me.g.cast || []).some(c => c.rag && Math.hypot(c.rag.root.x - P.at.x, c.rag.root.z - P.at.z) < 0.55) }],
  'sc-curtain': curtain([-0.238, 0.011, 0.048, 0.266, 2.287, 0.159], 1.2),
  'tl-curtain-check': curtain([-0.207, -1.951, -0.037, 0.215, 0.001, 0.037], -1.0),
  'tl-pendant': [{ name: 'lampshade', how: 'swing', box: [-0.157, -0.481, -0.157, 0.157, -0.0345, 0.157], at: [0, -0.02, 0], touch: [-0.157, -0.481, -0.157, 0.157, -0.28, 0.157], w: 4.7, z: 0.025, max: 0.16, go: 0.45, give: 0.4, tip: [0, -0.46, 0.15], open: 'cloth' }],
  // ---- front doors
  'tl-front-set': [1, -1].flatMap(s => { const z = (a, b) => s > 0 ? [a, b] : [-b, -a], [a, b] = z(0.0285, 0.037), [c, d] = z(0.0455, 0.0835); return [
    { name: 'letterbox', how: 'flap', box: [-0.137, -0.0255, a, 0.137, 0.0235, b], at: [0, 0.022, s * 0.03], axis: [-s, 0, 0], max: 1.15, w: 13, go: 13, tip: [0, -0.02, s * 0.036], open: 'hinge', shut: 'flapShut', wallside: true },
    { name: 'door handle', how: 'flap', box: [0.276, 0.291, c, 0.4045, 0.31, d], at: [0.396, 0.3, 0], axis: Z, max: 0.62, w: 18, go: 17, bounce: 0.12, tip: [0.3, 0.3, s * 0.065], open: 'latch', shut: 'latch', wallside: true }]; }),
  'op-letterbox': [{ name: 'letterbox', how: 'flap', box: [-0.188, 0.1055, -0.001, 0.188, 0.171, 0.125], at: [0, 0.166, 0.004], axis: X, max: -0.62, w: 12, go: 12, tip: [0, 0.115, 0.12], open: 'hinge', shut: 'flapShut', wallside: true, first: (P) => { P.me.flap = P; } }],
  'op-doorbell': [button([-0.0175, -0.0415, 0.0215, 0.0175, -0.0055, 0.0285], [0, -0.024, 0.022], [0, 0, -0.0045], { touch: [-0.031, -0.066, 0, 0.031, 0.066, 0.035], open: 'click', does: ring, wallside: true })],
  // ---- outside
  'wheelie-bin': [{ name: 'wheelie bin', how: 'lid', box: [[-0.251, 0.9775, -0.263, 0.251, 1.07, 0.319]], at: [0, 0.988, -0.268], axis: X, max: -1.9, heavy: 7, bounce: 0.3, balance: 0.78, shut: 'binShut', back: 'binShut', open: 'hinge', close: null, tip: [0, 1.0, 0.31], len: 0.12, far: 0.8 }],
  'out-streetsign': [sign([-0.693, 0, -0.074, 0.693, 1.206, 0.0215], byRoad)],
  'out-sign-santa': [sign([-0.36, 0, -0.056, 0.299, 0.94, 0.035], { max: 0.13, w: 13 })], 'op-santapost': [sign([-0.426, 0, -0.039, 0.426, 1.336, 0.04], { max: 0.1 })],
  'out-sign-koi': [sign([-0.244, 0, -0.076, 0.244, 0.651, 0.027])], 'out-sign-car': [sign([-0.299, 0, -0.056, 0.299, 0.84, 0.0])], 'op-sign': [sign([-0.451, 0, -0.024, 0.451, 0.801, 0.037], byRoad)], 'op-sign-far': [],
};
// a bin's pedal: down it goes, and up comes its lid. Tapped again it shuts
function pedal(box, at) { return { name: 'pedal', how: 'press', box, at, dir: [0, -0.012, 0], touch: [box[0] - 0.02, 0, box[2], box[3] + 0.02, box[4] + 0.05, box[5] + 0.03], open: 'spring', does(P, me) { const L = me.all.find(q => q.s === P.s && q.T.name === 'bin lid'); if (L) me.press(L); } }; }
function steam(P, me) { const D = me.g.details && me.g.details.D; if (!D || !D.puffs) return; for (let i = 0; i < 4; i++) D.puffs.emit(P.at.x + rnd(-0.06, 0.06), P.w.y - 0.06, P.at.z + rnd(-0.06, 0.06), { vy: rnd(0.12, 0.3), rise: 0.05, drag: 0.5, life: rnd(1, 2), s0: 0.03, s1: 0.2, a: 0.16, wob: 0.03, color: 0xf6f8fa, fadeIn: 0.15, wind: 0.2 }); }
function drum(name, boxes, knob, both) { return [{ name: 'washing', how: 'spin', shy: true, box: boxes, at: [0, 0.42, 0.13], axis: Z, live: () => false,
  // there's its own turn to it: up the side, over and down with a flop, three seconds one way and then the other
  start(P, me) { P.left = 45; P.v = 0.01; me.go(P); P.run = (dt) => { P.left -= dt; const T = 4.6, k = (45 - P.left) / T, n = Math.floor(k), f = (k - n) * T, on = P.left > 1.5 && f < T - 0.9 ? 1 : 0, way = both && n % 2 ? -1 : 1; P.v += (on * way * 5.2 - P.v) * Math.min(1, dt * (on ? 2.4 : 4)); P.a += P.v * dt; const d = me.g.player.head.distanceTo(P.at); me.hum(P, 'washer', P.left > 0 && d < 7 ? 0.16 * (0.4 + Math.abs(P.v) * 0.12) : 0.0015); if (P.left > 0 || Math.abs(P.v) > 0.05) return false; P.run = null; P.v = 0; me.hum(P, 'washer', 0); snd('ding', P.at, 0.5); return true; }; } },
  { name: name + ' knob', how: 'turn', steps: true, box: knob, at: [(knob[0] + knob[3]) / 2, (knob[1] + knob[4]) / 2, 0.32], axis: [0, 0, -1], max: 1.9, twist: true, w: 14, z: 0.5, tip: [(knob[0] + knob[3]) / 2, knob[4] - 0.008, 0.339], open: 'dial', drawn: 'wheelTick',
    does(P, me) { const Q = me.all.find(q => q.s === P.s && q.T.name === 'washing'), door = (me.room.doors || []).find(d => d.name === 'the ' + name), open = door && Math.abs((door.angle ?? 0) - (door.closed ?? 0)) > 0.06; if (!Q) return; if (Q.run) { Q.left = Math.min(Q.left, 1.4); P.to = 0; return; } if (open) { P.to = 0; snd('click', P.w, 0.5); return; } P.to = 1; Q.T.start(Q, me); me.after(47, () => { P.to = 0; me.go(P); }); } }]; }
// THE DOORBELL: it rings (nobody new's at the door: it's only you). Whoever's in hears it, and Teddy has something to say about it
const COMING = { joan: ['It\'s open, my love! Come in out of the cold!', 'Come in, come in! It\'s never locked for you.'], karen: ['Feet! Wipe your feet!'], paul: ['It\'s open! You\'re letting the heat out!'], lisa: ['Teddy! TEDDY! It\'s only the door!'], michael: ['Thirty years I\'ve rung that bell. It\'s nice being this side of it.'], jimmy: ['I\'ll get it! ...It\'s just you.'], tommy: ['Who rings the bell at Nan\'s?'], sophie: ['If that\'s my date, I\'m not in!'], charli: ['It\'s OPEN!'] };
function ring(P, me) { if (me.t - (P.rang || -9) < 1.6) return; P.rang = me.t; snd('doorbell', P.w, 0.8); const ty = me.g.teddy; if (ty && Number.isFinite(ty.x) && me.t - (P.barked || -99) > 12) { P.barked = me.t; me.after(0.7, () => snd('bark', _a.set(ty.x, (ty.y || 0) + 0.3, ty.z), 0.8)); }
  if (me.t - (P.answered || -99) < 14) return; let c = null, bd = 13; for (const q of me.g.cast || []) { if (q.isMe || q.down || !q.rag || !COMING[q.id]) continue; const d = Math.hypot(q.rag.root.x - P.at.x, q.rag.root.z - P.at.z) * (q.id === 'joan' ? 0.4 : 1); if (d < bd) { bd = d; c = q; } } if (c) { P.answered = me.t; me.after(1.5, () => { if (!c.down) c.say(COMING[c.id][Math.floor(Math.random() * COMING[c.id].length)], 3); }); } }

// ---------------------------------------------------------------- what isn't one of the room's own models
export function extras(me) {
  // the post coming through the letterbox lifts its flap (details_25b.js)
  me.after(3, () => { const D = me.g.details && me.g.details.D; if (!D || !D.post || !me.flap) return; const was = D.post; D.post = () => { const P = me.flap; if (P && !me.dead) { me.go(P); P.v = 11; } was(); }; });
  bits(me); }
