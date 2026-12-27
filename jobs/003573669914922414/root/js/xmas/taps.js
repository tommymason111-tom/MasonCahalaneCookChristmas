// EVERY TAP RUNS: the kitchens, the basins, the baths, the showers and the outside taps at both of Nan's houses. Turn one by hand in a headset (its lever, knob or head lights up:
// hold on and move it, or just press), tap it on a screen. Cold, then hot (it steams a bit), then off. It goes off by itself after a while.
//
// The houses are built as they always were: this finds the taps among the things stood in them (room.stood), and has a note of where each kind's spout, handles and bowl are, measured off
// the models (in the model's own metres: across, up from its bottom, forward). Nothing's drawn or worked out for a tap that's off: its handle is still the one that's part of the room. When
// it's turned, those few corners are left out of the room and a copy of them is drawn, turned.
//   new Taps(game, { renderer, camera, touch, loose })   .update(dt)   .on('the kitchen') -> is it running?   .dispose()
//   for the hands (reach.js): .offer(...)  .take(h, H, near)  .hold(h, dt, off)
import * as THREE from 'three';
import { matrixOf } from '../levels/stand.js';
import * as things from '../things.js';
import { snd, loop } from './details_sound.js';
import { Stream, Pool, ready, letGo } from './taps_water.js';

const V = () => new THREE.Vector3(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = (k, dt) => 1 - Math.exp(-dt * k), rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _n = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _ray = new THREE.Ray(), DOWN = [0, -1, 0], UP = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------- the bowls
// c: its middle (across, forward); y: its bottom; lo, hi: half its width and depth at the bottom and h higher; n: how square its corners are; plug; max: how deep it gets with the tap full on; fill: about how many seconds that takes; drain: m a second. (A bit too big does no harm: the sides hide it)
const BOWLS = {
  'sb-sink': { c: [-0.205, 0.053], y: 0.0012, lo: [0.202, 0.132], hi: [0.224, 0.154], h: 0.03, n: 3.6, plug: [-0.205, 0.053], max: 0.03, fill: 9, drain: 0.0065 },
  'sb-basin': { c: [0, 0.0175], y: 0.0385, lo: [0.112, 0.076], hi: [0.204, 0.137], h: 0.042, n: 2.1, plug: [0, 0.0175], max: 0.03, fill: 8, drain: 0.0065 },
  'basin-top': { c: [0, 0.034], y: -0.0315, lo: [0.146, 0.092], hi: [0.186, 0.132], h: 0.046, n: 3.4, plug: [0, 0.04], max: 0.026, fill: 8, drain: 0.006 },
  'tk-sink': { c: [0, 0], y: -0.148, lo: [0.16, 0.11], hi: [0.206, 0.14], h: 0.03, n: 2.3, plug: [0, 0], max: 0.035, fill: 9, drain: 0.0065 },
  'tk-basin': { c: [0, 0.02], y: 0.334, lo: [0.112, 0.03], hi: [0.175, 0.06], h: 0.046, n: 2.1, plug: [0, 0.013], max: 0.03, fill: 7, drain: 0.007 },
  'sb-bath': { c: [-0.36, 0], y: 0.153, lo: [0.68, 0.185], hi: [0.81, 0.265], h: 0.12, n: 8, plug: [-0.9625, 0], max: 0.085, fill: 34, drain: 0.0055 },
  'tk-bath': { c: [-0.3, 0.025], y: 0.143, lo: [0.53, 0.165], hi: [0.68, 0.24], h: 0.12, n: 5, plug: [-0.8, 0.03], max: 0.085, fill: 34, drain: 0.0055 },
  'sc-enstray': { c: [0, 0], y: 0.0255, lo: [0.49, 0.8], hi: [0.49, 0.8], h: 1, n: 9, plug: [0, 0], max: 0.0035, fill: 5, drain: 0.0015, tray: true },
  'tl-shower-tray': { c: [0, 0], y: 0.022, lo: [0.755, 0.386], hi: [0.755, 0.386], h: 1, n: 9, plug: [0, 0], max: 0.0035, fill: 5, drain: 0.0015, tray: true },
};
// ---------------------------------------------------------------- the taps
// out: where the water leaves; dir: which way; v: how fast (m/s); r: how thick (its radius); air: how white with bubbles (a new tap's end has a mesh in it); spread: a shower's head, that far across; body: points down the middle of the tap, for a tap of the finger
// H: its handles. as: 'mix' (one lever: up for on, round for hot), 'hot', 'cold' (one each), 'flow' and 'temp' (a shower's two knobs); box: which corners of the model are the handle; at: what it turns about; tip: where you'd hold it; turn, heat: [an axis, how far]
const box6 = (a, b, c, d, e, f) => [a - 0.001, b - 0.001, c - 0.001, d + 0.001, e + 0.001, f + 0.001];
const TAPS = {
  'sb-tap': { into: 'sb-sink', out: [0, 0.2555, 0.18], dir: DOWN, v: 0.95, r: 0.0076, air: 0.45, metal: true, body: [[0, 0.02, 0], [0, 0.42, 0.02], [0, 0.42, 0.14], [0, 0.27, 0.18]],
    H: [{ as: 'mix', box: box6(0.0248, 0.0327, -0.0055, 0.0653, 0.1013, 0.0141), at: [0.0285, 0.034, 0.002], tip: [0.06, 0.098, 0.006], turn: [0, 0, -1, 0.62], heat: [1, 0, 0, -0.55] }] },
  'sb-basin': { into: 'sb-basin', out: [0, 0.2782, -0.0465], dir: [0, -1, 0.07], v: 0.85, r: 0.0068, air: 0.55, body: [[0, 0.15, -0.168], [0, 0.32, -0.168], [0, 0.3, -0.05]],
    H: [{ as: 'mix', box: box6(-0.006, 0.3226, -0.1687, 0.006, 0.348, -0.077), at: [0, 0.327, -0.1665], tip: [0, 0.343, -0.082], turn: [-1, 0, 0, 0.42], heat: [0, 1, 0, -0.6] }] },
  'basin-top': { into: 'basin-top', out: [0, 0.1432, -0.04], dir: [0, -1, 0.07], v: 0.85, r: 0.0068, air: 0.55, body: [[0, 0.075, -0.165], [0, 0.2, -0.165], [0, 0.16, -0.04]],
    H: [{ as: 'mix', box: box6(-0.018, 0.2027, -0.1903, 0.018, 0.2213, -0.1157), at: [0, 0.2027, -0.168], tip: [0, 0.217, -0.12], turn: [-1, 0, 0, 0.4], heat: [0, 1, 0, -0.6] }] },
  'tk-sink': { into: 'tk-sink', out: [0, 0.2882, 0.0105], dir: DOWN, v: 0.95, r: 0.0076, air: 0.15, body: [[0, 0.02, -0.185], [0, 0.39, -0.16], [0, 0.39, -0.02], [0, 0.3, 0.01]],
    H: [{ as: 'hot', box: box6(-0.0749, 0.054, -0.1955, -0.0111, 0.0873, -0.1739), at: [-0.0165, 0.06, -0.186], tip: [-0.071, 0.08, -0.179], turn: [0, 1, 0, 1.25] }, { as: 'cold', box: box6(0.0111, 0.054, -0.1939, 0.0744, 0.0872, -0.1729), at: [0.0165, 0.06, -0.186], tip: [0.071, 0.08, -0.179], turn: [0, 1, 0, -1.25] }] },
  'tk-basin': { into: 'tk-basin', out: [0, 0.502, 0.021], dir: [0, -1, 0.1], v: 0.85, r: 0.0066, air: 0.4, body: [[0, 0.46, -0.092], [0, 0.56, -0.092], [0, 0.53, 0.02]],
    H: [{ as: 'mix', box: box6(-0.0076, 0.5593, -0.0998, 0.0368, 0.5885, -0.0308), at: [0, 0.562, -0.0915], tip: [0.029, 0.586, -0.036], turn: [-0.886, 0, 0.463, 0.42], heat: [0, 1, 0, -0.6] }] },
  'sb-bath': { into: 'sb-bath', out: [-1.0575, 0.6443, -0.215], dir: [0.42, -1, 0.12], v: 1.15, r: 0.0098, air: 0.35, loud: 1.25, body: [[-1.2, 0.656, -0.3], [-1.2, 0.656, -0.215], [-1.055, 0.656, -0.215]],
    H: [{ as: 'hot', box: box6(-1.2285, 0.652, -0.151, -1.1632, 0.6857, -0.119), at: [-1.2125, 0.66, -0.135], tip: [-1.168, 0.68, -0.135], turn: [0, 1, 0, -1.3] }, { as: 'cold', box: box6(-1.2285, 0.652, -0.311, -1.1632, 0.6857, -0.279), at: [-1.2125, 0.66, -0.295], tip: [-1.168, 0.68, -0.295], turn: [0, 1, 0, -1.3] }] },
  // (Nan's old bath has a pair of taps, each with its own spout. The cold one's over the corner of the rim, so it's thrown clear of it)
  'tk-bath': [[-0.9306, 'cold', 'the bath\'s cold tap', [0.536, -0.174, 0.826]], [-0.8306, 'hot', 'the bath\'s hot tap', [0.06, -0.5, 0.86]]].map(([x, as, name, dir]) => ({ name, kind: 'bath', into: 'tk-bath', round: [[0.15, 1.1, 0], [-0.85, 1.1, 0.5]], out: [x, 0.5872, -0.185], dir, v: 1.2, r: 0.0085, air: 0.12, loud: 1.2, body: [[x, 0.58, -0.275], [x, 0.655, -0.275], [x, 0.6, -0.19]],
    H: [{ as, twist: true, box: box6(x - 0.0294, 0.6564, -0.305, x + 0.0306, 0.671, -0.245), at: [x + 0.0006, 0.662, -0.275], tip: [x + 0.0006, 0.664, -0.25], turn: [0, 1, 0, 4.4] }] })),
  'sb-shower': { into: ['sb-bath', 'sc-enstray'], out: [-0.1, 1.078, 0.13], dir: DOWN, v: 1.3, r: 0.0012, spread: 0.1, axes: [[1, 0, 0], [0, 0, 1]], body: [[-0.27, 0.16, -0.145], [0.07, 0.16, -0.145]],
    H: [{ as: 'flow', twist: true, box: box6(0.058, 0.1322, -0.1735, 0.1065, 0.1878, -0.1165), at: [0.082, 0.16, -0.145], tip: [0.088, 0.177, -0.127], turn: [1, 0, 0, 1.9] }, { as: 'temp', twist: true, box: box6(-0.3065, 0.1322, -0.1735, -0.258, 0.1878, -0.1165), at: [-0.282, 0.16, -0.145], tip: [-0.288, 0.177, -0.127], turn: [1, 0, 0, 1.5] }] },
  'tl-shower-kit': { into: 'tl-shower-tray', round: [[0, 0.35, 0.95]], out: [-0.33, 0.779, 0.144], dir: [0, -0.645, 0.764], v: 1.25, r: 0.0011, spread: 0.036, axes: [[1, 0, 0], [0, 0.764, 0.645]], body: [[0, 0.05, 0.03], [0, 0.25, 0.03]],
    H: [{ as: 'flow', twist: true, box: box6(-0.0351, 0.214, 0.01, 0.0351, 0.286, 0.052), at: [0, 0.25, 0.03], tip: [0, 0.268, 0.052], turn: [0, 0, 1, 1.9] }, { as: 'temp', twist: true, box: box6(-0.0351, 0.014, 0.01, 0.0351, 0.086, 0.052), at: [0, 0.05, 0.03], tip: [0, 0.068, 0.052], turn: [0, 0, 1, 1.5] }] },
  // (outside: the tap's on the wall, the water comes out of the end of the hose that's on it, onto the ground)
  'out-tap': { out: [0.28, -0.5, 0.094], dir: [0, -1, 0.12], v: 1.6, r: 0.0088, air: 0.1, lasts: 60, body: [[0, 0, 0.04], [0, 0.04, 0.068], [0, 0.056, 0.068]], H: [{ as: 'cold', twist: true, box: box6(-0.0274, 0.0448, 0.0595, 0.0274, 0.0635, 0.0765), at: [0, 0.05, 0.068], tip: [0.022, 0.056, 0.068], turn: [0, 1, 0, 3.6] }] },
  'op-hose': { out: [0.19, 0.074, 0.235], dir: [0, -0.04, 1], v: 3.2, r: 0.0046, air: 0.15, brk: 0.7, lasts: 60, body: [[-0.255, 0.55, 0.05], [-0.255, 0.65, 0.0555]], H: [{ as: 'cold', twist: true, box: box6(-0.287, 0.6438, 0.0497, -0.223, 0.6562, 0.0615), at: [-0.255, 0.65, 0.0555], tip: [-0.232, 0.652, 0.0555], turn: [0, 1, 0, 3.6] }] },
};
// THE CLUBHOUSE'S ONE, behind the bar: the steel sink there (its toilets and kitchen are shut off). It isn't one of the things stood about: the whole inside is one shape, fetched as you come
// up to it and forgotten as you go. Its own frame: the counter's top by the sink, x along the counter to the left as you face the wall, z out from the wall
const CLUBSINK = { at: [3.8, 1.035, -0.48, Math.PI / 2], bowl: { c: [-0.155, 0.01], y: 0.0096, lo: [0.172, 0.177], hi: [0.174, 0.179], h: 0.02, n: 12, plug: [-0.155, 0.01], max: 0.009, fill: 6, drain: 0.0035 },
  tap: { name: 'the bar sink', kind: 'kitchen', out: [-0.15, 0.241, -0.0605], dir: [0, -1, 0.16], v: 0.9, r: 0.0074, air: 0.4, metal: true, body: [[-0.15, 0.02, -0.21], [-0.15, 0.2, -0.21], [-0.15, 0.31, -0.13], [-0.15, 0.25, -0.06]],
    H: [['hot', -1], ['cold', 1]].map(([as, k]) => ({ as, twist: true, box: box6(-0.15 + k * 0.075 - 0.032, 0.001, -0.2245, -0.15 + k * 0.075 + 0.032, 0.066, -0.187), at: [-0.15 + k * 0.07, 0.055, -0.21], tip: [-0.15 + k * 0.09, 0.058, -0.203], turn: [0, 1, 0, k * 2.2] })) } };
const name = (s, room, T, SC) => T.name || (room.placeId === 'tewkes' ? { 'tk-sink': 'the kitchen', 'basin-top': 'the shower room basin', 'tl-shower-kit': 'the shower', 'tk-basin': 'the bathroom basin', 'out-tap': 'the outside tap' } : { 'sb-tap': 'the kitchen', 'sb-basin': 'the bathroom basin', 'sb-bath': 'the bath', 'basin-top': 'the en-suite basin', 'sb-shower': room.stood.some(q => q.id === 'sb-bath' && Math.hypot(q.x - s.x, q.z - s.z) < 1.6) ? 'the bath\'s shower' : 'the en-suite shower', 'op-hose': 'the garden hose' })[s.id] || s.id;

// what they say about it, whoever's near (now and then). any: whatever it is; kitchen, wash (basins), bath, shower, out; off: when it's gone off by itself
const SAY = {
  joan: { any: ['Lovely and warm if you turn it the other way, darling.', 'You carry on, my love. There\'s plenty of water.'], kitchen: ['Fill the kettle while you\'re there, love.', 'Ooh, are you washing up? You are good.'], wash: ['That\'s it, love. Nice clean hands for dinner.'], bath: ['There\'s bubble bath on the side if you want it, darling.'], out: ['My roses will be pleased!'], off: ['I\'ve turned the tap off for you, my love.', 'There, all off. Don\'t you worry, darling.'] },
  karen: { any: ['Ooh, look how that sink\'s come up. Lovely.', 'Give it a quick wipe round after, then it\'s done.'], kitchen: ['A clean sink is a clean kitchen. That\'s what I say.', 'Leave it. No, leave it. I\'ll do it properly in a minute.'], wash: ['Use the soap as well! Backs of your hands!'], bath: ['I only cleaned that bath this morning!'], shower: ['Mind the floor! I\'ve just done that floor!'], off: ['I\'ve turned it off AND wiped it.', 'Off. And no drips on the side. Perfect.'] },
  paul: { any: ['That\'s on a meter, you know!', 'Every drop of that\'s money, that is.', 'A new washer, 40p. A plumber, 90 quid. You do the maths.'], kitchen: ['Can you not read? It says DO NOT TOUCH!', 'It was settling! It was nearly settled!'], bath: ['A whole bath? On a METER?'], shower: ['Two minutes, that\'s all you need. I time mine.'], off: ['I\'ve turned that off. You\'re welcome. That\'s 12p I\'ve saved.', 'Who left this running? Do I look like I\'m made of water?'] },
  tommy: { any: ['Water fight? ...No? Fair enough.'], shower: ['With all your clothes on? Classic.'], out: ['Don\'t even think about pointing that at me.'], off: ['Got it. Nearly had a paddling pool in there.'] },
  charli: { any: ['Budge up, I need to do my hands.'], bath: ['I work in insurance. Please don\'t leave that running.', 'Do you know how many claims start with "I only left the bath for a minute"?'], off: ['Turned it off. I\'ve just saved us an insurance claim.'] },
  lisa: { any: ['Hands washed, everybody! Dinner!', 'It\'s nicer than the bottled. Don\'t tell Asda I said that.'], wash: ['Has everyone washed their hands? ...EVERYONE?'], shower: ['You\'re having a shower NOW? On Christmas Day?'], out: ['Not near Teddy! He\'s only just been groomed!'], off: ['I\'ve turned it off. Honestly, it\'s like having five kids.'] },
  michael: { any: ['I did thirty years of rounds in worse than that.'], shower: ['That\'s a proper Tuesday morning round, that is.'], off: ['All off. Nice and quiet again.'] },
  sophie: { any: ['Is that filtered? ...I\'m joking. Is it though?'], bath: ['Ooh, run me one while you\'re there!'], shower: ['The pressure\'s better than my flat\'s!'], off: ['Turned it off, you\'re welcome.'] },
  jimmy: { any: ['At school that\'d be all over the floor by now.'], shower: ['I have to duck under mine. Every morning.'], off: ['Got it. First rule of school sinks: always check the tap.'] },
};
const HAND = 0.045, NEAR = 0.21, NONE = [];

export class Taps {
  constructor(g, o = {}) {
    this.g = g; this.o = o; this.room = g.room; this.t = 0; this.all = []; this.bowls = new Map(); this.said = 12; this.live = false; this.told = new Set(); this.near = []; this.nearT = 0; this.full = new Map(); this.dead = false; this.water = null;
    const SC = this.room.scale || 1, S = this.room.stood || [];
    for (const s of S) { for (const T of [].concat(TAPS[s.id] || [])) try { this.add(s, T, SC, S); } catch (e) { console.warn('tap', s.id, e); } }
    this.wait = this.all.flatMap(U => U.H);      // (their handles, found among the room's corners one a picture)
    const base = this.room.doorTap, me = this; this.mine = function (ray, max = 3) { return (!me.dead && me.tap(ray, max)) || (base ? base.call(this, ray, max) : false); }; this.base = base; this.room.doorTap = this.mine;
    ready(o.renderer, g.scene, o.camera).then(l => { if (this.dead) for (const q of l) q.dispose(); else this.water = l; }).catch(e => console.warn('tap water', e));
  }
  add(s, T, SC, S) {
    const M = s.M || matrixOf(s, SC, new THREE.Matrix4()), Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(M)), at = (p) => V().fromArray(p).applyMatrix4(M);
    const U = { s, T, id: s.id, M, Mi: M.clone().invert(), Q, name: name(s, this.room, T, SC), out: at(T.out), dir: V().fromArray(T.dir).normalize().applyQuaternion(Q), body: (T.body || []).map(at), H: [], f: 0, k: 0, heat: 0, t: 0, left: 0, stream: null, bowl: null, drop: 0, drips: 0, dripT: 0, sound: null, cut: null, held: 0, away: false };
    U.kind = T.kind || (/kitchen/.test(U.name) ? 'kitchen' : /basin/.test(U.name) ? 'wash' : /shower/.test(U.name) ? 'shower' : /bath/.test(U.name) ? 'bath' : 'out'); U.mid = U.body.length ? U.body[U.body.length - 1] : U.out;
    U.H = T.H.map(h => { const w = at(h.at), H = { U, as: h.as, box: h.box, at: w, tip: at(h.tip).sub(w), axis: V().fromArray(h.turn).normalize().applyQuaternion(Q), max: h.turn[3], heatAxis: h.heat ? V().fromArray(h.heat).normalize().applyQuaternion(Q) : null, heatMax: h.heat ? h.heat[3] : 0, twist: !!h.twist, u: 0, v: 0, tu: 0, tv: 0, q: new THREE.Quaternion(), w: V(), len: h.len || 0.05, lit: 0, cut: undefined }; H.w.copy(w).add(H.tip); return H; });
    const into = [].concat(T.into || []); let b = null, bd = 9; for (const q of S) if (into.includes(q.id)) { const d = Math.hypot((q.x - s.x) * SC, (q.z - s.z) * SC); if (d < bd) { bd = d; b = q; } } if (b) U.bowl = this.bowl(b, SC); this.all.push(U); return U;
  }
  // the clubhouse, here or gone (looked at now and then)
  club() {
    const C = this.room.park && this.room.park.club, U = this.bar, here = C && C.state === 'here'; if (U && (!here || U.group !== C.group || U.gen !== C.gen)) { this.drop(U); this.bar = null; } if (!here || this.bar) return;
    const q = CLUBSINK, L = new THREE.Matrix4().makeRotationY(q.at[3]).setPosition(q.at[0], q.at[1], q.at[2]), s = { id: 'club-sink', x: q.at[0], z: q.at[2], ry: q.at[3] + C.group.rotation.y, M: new THREE.Matrix4().multiplyMatrices(C.group.matrixWorld, L) }, B = this.bowl(s, 1, q.bowl); B.wet = true;
    const u = this.bar = this.add(s, q.tap, 1, NONE); u.bowl = B; u.group = C.group; u.gen = C.gen; u.L = L; u.far = true; const back = new THREE.Matrix4().copy(C.group.matrixWorld).invert(); for (const H of u.H) H.o = H.at.clone().applyMatrix4(back); }
  // (its handles are cut out of it when you're near enough to use them: whichever of its shapes they're in)
  clubHandles(U) {
    const C = this.room.park.club, Li = U.L.clone().invert(); for (const H of U.H) { H.cut = null; for (const q of C.pieces) { const m = q.near; if (!m || !m.geometry.index || !q.box.containsPoint(H.o)) continue; this.cut(H, m, 0, -1, Li, C.group); if (H.cut) break; } } }
  // (one that's gone: nothing of it left)
  drop(U) { if (U.stream) U.stream.dispose(); if (U.sound) U.sound.end(); for (const h of this.g.player.hands || []) if (h.door && h.door.tap && h.door.H.U === U) h.door = null; for (const H of U.H) if (H.cut) { H.cut.mesh.removeFromParent(); H.cut.over.removeFromParent(); H.cut.g.dispose(); } const B = U.bowl; if (B && B.mesh) B.mesh.dispose(); if (B) this.bowls.delete(B.wet ? B.s.id ? B.s : B : B.s); const i = this.all.indexOf(U); if (i >= 0) this.all.splice(i, 1); }
  bowl(s, SC, T0) { let B = this.bowls.get(s); if (B) return B; const T = T0 || BOWLS[s.id], M = s.M || matrixOf(s, SC, new THREE.Matrix4()), k = Array.isArray(s.k) ? s.k : [s.k || 1, s.k || 1, s.k || 1]; B = { s, T, M, Mi: M.clone().invert(), k, at: V().set(T.c[0], T.y, T.c[1]).applyMatrix4(M), ry: s.ry, level: 0, film: 0, in: 0, n: 0, mesh: null, swirl: 0, ran: false }; this.bowls.set(s, B); return B; }

  // where the water lands: it's followed down till it meets the bowl it's over (the real shape of it), or flat ground
  land(U) {
    const B = U.bowl, n = 40; if (!B) return this.puddle(U); U.drop = U.out.y - B.at.y; if (B.wet || U.T.spread) return; const P = things.parts(B.s.id); if (!P) return; const g = P[0][0], p = g.attributes.position, ix = g.index, N = ix ? ix.count : p.count, v = U.T.v;
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n * 0.42; pts.push(V().copy(U.out).addScaledVector(U.dir, v * t).add(_a.set(0, -4.9 * t * t, 0)).applyMatrix4(B.Mi)); }
    let best = n + 1; const a = _b, b = _c, c = _d; for (let i = 0; i + 2 < N; i += 3) { a.fromBufferAttribute(p, ix ? ix.getX(i) : i); b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1); c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2);
      const lo = Math.min(a.y, b.y, c.y), hi = Math.max(a.y, b.y, c.y), x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x), z0 = Math.min(a.z, b.z, c.z), z1 = Math.max(a.z, b.z, c.z);
      for (let k = 1; k <= Math.min(n, Math.ceil(best)); k++) { const s = pts[k - 1], e = pts[k]; if (e.y > hi || s.y < lo || Math.max(s.x, e.x) < x0 || Math.min(s.x, e.x) > x1 || Math.max(s.z, e.z) < z0 || Math.min(s.z, e.z) > z1) continue; const L = s.distanceTo(e); _ray.origin.copy(s); _ray.direction.subVectors(e, s).divideScalar(L); const h = _ray.intersectTriangle(a, b, c, false, _e); if (h) { const u = k - 1 + h.distanceTo(s) / L; if (u > 1.5 && u < best) best = u; } } }
    if (best <= n) { const t = best / n * 0.42; U.drop = -(U.dir.y * v * t - 4.9 * t * t); } }

  // (outside there's no bowl: a puddle that spreads, and soaks away)
  puddle(U) {
    const R = this.room, top = (x, z) => (R.floorTop ? R.floorTop(x, z) : R.floorAt ? R.floorAt(x, z) : 0) || 0, v = _a.copy(U.dir).multiplyScalar(U.T.v); let y = top(U.out.x, U.out.z), x = 0, z = 0; for (let i = 0; i < 2; i++) { const t = (v.y + Math.sqrt(v.y * v.y + 19.6 * Math.max(0.01, U.out.y - y))) / 9.8; x = U.out.x + v.x * t; z = U.out.z + v.z * t; y = top(x, z); } U.drop = Math.max(0.01, U.out.y - y);
    const T = { c: [0, 0], y: 0, lo: [0.09, 0.08], hi: [0.5, 0.42], h: 0.006, n: 2, plug: [0, 0], max: 0.0058, fill: 26, drain: 0.00035, tray: true }, B = U.bowl = { s: {}, T, k: [1, 1, 1], at: V().set(x, y, z), M: new THREE.Matrix4().makeTranslation(x, y, z), ry: 0.4, level: 0, film: 0, in: 0, n: 0, mesh: null, swirl: 0, ran: false, wet: true }; this.bowls.set(B, B); }

  // ---------------------------------------------------------------- the handles
  // its own corners, out of the room's (s.moves: which of them are this tap's, main.js). Left where they are till it's turned
  find(H) {
    H.cut = null; const m = H.U.s.moves && H.U.s.moves.mesh, g = m && m.geometry; if (!g || !g.index) return; const from = H.U.s.moves.from, to = from + H.U.s.moves.n; this.cut(H, m, from, to, H.U.Mi, this.g.scene); }
  cut(H, m, from, to, Mi, parent) {
    const g = m.geometry, I = g.index, ix = I.array, P = g.attributes.position, B = H.box, seek = (v) => { let a = 0, b = ix.length; while (a < b) { const c = (a + b) >> 1; if (ix[c] < v) a = c + 1; else b = c; } return a; }, tri = [], at = new Map(), list = [];
    const inn = (i) => { _a.fromBufferAttribute(P, i).applyMatrix4(Mi); return _a.x >= B[0] && _a.y >= B[1] && _a.z >= B[2] && _a.x <= B[3] && _a.y <= B[4] && _a.z <= B[5]; };
    // (only whole pieces of the model: one that's partly in the box is what the handle's fixed to)
    // (which corner it is, as one number: how far it is from the first, and it's never eight metres. It was three numbers written out as words, thousands of them for every tap, in your first few seconds)
    let bx, by, bz; const key = new Map(), par = [], root = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, pt = (i) => { const X = Math.round(P.getX(i) * 8000), Y = Math.round(P.getY(i) * 8000), Z = Math.round(P.getZ(i) * 8000); if (bx === undefined) { bx = X; by = Y; bz = Z; } const k = ((X - bx + 65536) * 131072 + (Y - by + 65536)) * 131072 + (Z - bz + 65536); let n = key.get(k); if (n === undefined) { key.set(k, n = par.length); par.push(n); } return n; }, out = new Set(), a0 = to < 0 ? 0 : seek(from), a1 = to < 0 ? 0 : seek(to), of = [], at0 = H.o || H.at;
    // (to: -1 for the whole of a big shape that isn't in any order: only what's near the box is looked at)
    const L = []; if (to >= 0) for (let i = a0; i + 2 < a1; i += 3) L.push(i); else { const o = H.o, p = P.array, r = 0.12; for (let i = 0; i + 2 < ix.length; i += 3) { const v = ix[i] * 3; if (Math.abs(p[v] - o.x) < r && Math.abs(p[v + 1] - o.y) < r && Math.abs(p[v + 2] - o.z) < r) L.push(i); } }
    for (const i of L) { const a = root(pt(ix[i])), b = root(pt(ix[i + 1])); par[b] = a; par[root(pt(ix[i + 2]))] = a; of.push(a); } L.forEach((i, k) => { if (!inn(ix[i]) || !inn(ix[i + 1]) || !inn(ix[i + 2])) out.add(root(of[k])); });
    L.forEach((i, k) => { if (!out.has(root(of[k]))) tri.push(i); }); if (!tri.length) return;
    const id = new Uint16Array(tri.length * 3); tri.forEach((t, k) => { for (let j = 0; j < 3; j++) { const v = ix[t + j]; let n = at.get(v); if (n === undefined) { at.set(v, n = list.length); list.push(v); } id[k * 3 + j] = n; } });
    const q = new THREE.BufferGeometry(); for (const k in g.attributes) { const A = g.attributes[k]; if (A.isInterleavedBufferAttribute) return; const a = new A.array.constructor(list.length * A.itemSize); list.forEach((v, n) => { for (let j = 0; j < A.itemSize; j++) a[n * A.itemSize + j] = A.array[v * A.itemSize + j]; }); q.setAttribute(k, new THREE.BufferAttribute(a, A.itemSize, A.normalized)); }
    q.setIndex(new THREE.BufferAttribute(id, 1)); q.boundingSphere = new THREE.Sphere(at0.clone(), H.tip.length() + 0.08); const N = list.length, p0 = new Float32Array(N * 3), n0 = new Float32Array(N * 3), PA = q.attributes.position, NA = q.attributes.normal;
    for (let i = 0; i < N; i++) { p0[i * 3] = PA.getX(i) - at0.x; p0[i * 3 + 1] = PA.getY(i) - at0.y; p0[i * 3 + 2] = PA.getZ(i) - at0.z; if (NA) { n0[i * 3] = NA.getX(i); n0[i * 3 + 1] = NA.getY(i); n0[i * 3 + 2] = NA.getZ(i); } }
    const o = new THREE.Mesh(q, m.material), over = new THREE.Mesh(q, this.g.player.reach ? this.g.player.reach.paint : m.material); for (const w of [o, over]) { w.visible = false; w.raycast = () => {}; w.userData.live = w.userData.details = true; w.matrixAutoUpdate = false; parent.add(w); w.updateMatrixWorld(true); } o.name = 'a tap\'s handle'; o.receiveShadow = m.receiveShadow; over.renderOrder = 3; if (H.o) for (const w of [o, over]) w.userData.park = true; over.userData.reach = true;
    const lo = tri[0], hi = tri[tri.length - 1] + 3; H.cut = { mesh: o, over, g: q, p0, n0, N, tri, keep: tri.map(t => [ix[t], ix[t + 1], ix[t + 2]]), I, lo, n: hi - lo, out: false, qu: 9, qv: 9 };
  }
  // the room's own copy of it: there, or not (its triangles squashed to nothing, which costs the chip nothing)
  leave(H, out) { const C = H.cut; if (C.out === out) return; C.out = out; const ix = C.I.array; C.tri.forEach((t, k) => { const q = C.keep[k]; ix[t] = q[0]; ix[t + 1] = out ? q[0] : q[1]; ix[t + 2] = out ? q[0] : q[2]; }); C.I.addUpdateRange(C.lo, C.n); C.I.needsUpdate = true; C.mesh.visible = out; }
  turn(H) {
    H.q.setFromAxisAngle(H.axis, H.u * H.max); if (H.heatAxis) H.q.premultiply(_q.setFromAxisAngle(H.heatAxis, H.v * H.heatMax)); H.w.copy(H.tip).applyQuaternion(H.q).add(H.at);
    const C = H.cut; if (!C || (C.qu === H.u && C.qv === H.v)) return; C.qu = H.u; C.qv = H.v; const rest = Math.abs(H.u) < 1e-4 && Math.abs(H.v) < 1e-4, P = C.g.attributes.position, N = C.g.attributes.normal, o = H.o || H.at;      // (o: in the frame its shape's in. The clubhouse's only turns about straight up, as its handles do, so the one turn does for both)
    for (let i = 0; i < C.N; i++) { _a.set(C.p0[i * 3], C.p0[i * 3 + 1], C.p0[i * 3 + 2]).applyQuaternion(H.q); P.setXYZ(i, _a.x + o.x, _a.y + o.y, _a.z + o.z); if (N) { _a.set(C.n0[i * 3], C.n0[i * 3 + 1], C.n0[i * 3 + 2]).applyQuaternion(H.q); N.setXYZ(i, _a.x, _a.y, _a.z); } }
    P.needsUpdate = true; if (N) N.needsUpdate = true; this.leave(H, !rest); }

  // ---------------------------------------------------------------- turning one on
  // a press: on; a mixer goes cold, hot, off (in a headset just on and off: you've your hand for the rest)
  press(H, xr = false) {
    const U = H.U, was = this.running(U); U.t = 0; this.wake();
    if (H.as === 'mix') { if (H.tu < 0.05) { H.tu = 1; H.tv = xr ? 0 : -1; } else if (!xr && H.tv < 0.5) H.tv = 1; else H.tu = H.tv = 0; }
    else if (H.as === 'temp') { H.tu = H.tu > 0.5 ? 0 : 1; const F = U.H.find(q => q.as === 'flow'); if (F && F.tu < 0.05) F.tu = 1; } else H.tu = H.tu < 0.05 ? 1 : 0;
    this.squeak(H); if (!was) this.started(U); }
  running(U) { for (const H of U.H) if (H.as !== 'temp' && H.tu > 0.03) return true; return false; }
  off(U) { for (const H of U.H) H.tu = H.tv = 0; this.wake(); }
  wake() { this.live = true; }
  squeak(H) { if (this.t - (H.sq || -9) < 0.25) return; H.sq = this.t; snd('tapTurn', H.w, 0.5); }
  started(U) { U.t = 0; U.left = 0; if (!U.drop) this.land(U); if (Math.random() < 0.55) this.say(U, U.kind, 1.6); if (!this.g.renderer.xr.isPresenting) this.tell('screen', U.H.some(h => h.as === 'mix') ? '🚰 Tap it again for hot, and once more for off' : '🚰 Tap it again to turn it off'); }
  tell(k, t) { if (this.told.has(k)) return; this.told.add(k); if (this.g.renderer.xr.isPresenting) { this.g.hud.tip('taps', { title: 'The taps', line: t }, 4); return; } const o = this.o.touch; if (this.g.player.flatMode && o && o.hint) o.hint(t); else this.g.hud.toast(t, 4); }
  // somebody near has something to say
  say(U, key, wait = 0) { if (this.said > 0) return; const P = U.out; let c = null, bd = 5; for (const q of this.g.cast || []) { if (!SAY[q.id] || q.down || !q.rag || q.isMe) continue; const r = q.rag.root, d = Math.hypot(r.x - P.x, r.z - P.z); if (d < bd && Math.abs(r.y - P.y) < 2.2) { bd = d; c = q; } } if (!c) return; const L = SAY[c.id], l = key === 'off' ? L.off : L[key] && Math.random() < 0.7 ? L[key] : L.any; if (!l) return; const s = pick(l); if (s === this.last) return; this.last = s; this.said = rnd(26, 45); this.soon = { c, s, t: wait }; }
  // a tap of the finger (or the mouse)
  tap(ray, max) {
    let best = null, bd = max; for (const U of this.all) { if (U.away || ray.distanceSqToPoint(U.mid) > 0.36) continue; let hb = null, h1 = 1e9, d0 = 1e9;
      for (const H of U.H) { const al = _a.subVectors(H.w, ray.origin).dot(ray.direction), off = Math.sqrt(ray.distanceSqToPoint(H.w)); if (al > 0 && al < max && off < 0.03 + al * 0.016 && off < h1) { h1 = off; hb = H; d0 = al; } }
      if (!hb) { for (let i = 0; i + 1 < U.body.length; i++) if (ray.distanceSqToSegment(U.body[i], U.body[i + 1], _a) < 0.0011) { const al = _a.sub(ray.origin).dot(ray.direction); if (al > 0 && al < d0) d0 = al; } if (this.running(U) && ray.distanceSqToSegment(U.out, _c.copy(U.out).setY(U.out.y - U.drop), _a) < 0.0006 + (U.T.spread || 0) ** 2 * 0.6) { const al = _a.sub(ray.origin).dot(ray.direction); if (al > 0 && al < d0) d0 = al; } }
      if (d0 < bd) { bd = d0; best = { U, H: hb, off: h1 }; } }
    if (!best) return false; const L = this.o.loose && this.o.loose(); if (L && L.rayHit) { const h = L.rayHit(ray, bd); if (h && h.d < bd - (best.H && best.off < 0.02 ? 0.06 : 0.02)) return false; }      // (a bottle stood right by its lever: your finger's on the lever)
    const { U } = best, can = this.g.player.canReach; if (can && !this.can(best.H || U.H[0], (p) => can(p))) return false; if (best.H) { this.press(best.H); return true; }
    // (the tap itself, not a handle: a mixer's lever; of two, whichever's on goes off, or the cold comes on)
    if (U.H.length === 1 || U.H[0].as === 'flow') this.press(U.H[0]); else if (this.running(U)) { this.off(U); this.squeak(U.H[0]); } else this.press(U.H.find(h => h.as === 'cold')); return true; }

  // can you get at it? (its handle, the tap it's on, or just over it: one down in the corner of a bath is behind the rim as the walls and furniture go)
  // (round: behind a sheet of glass, a bath's screen or a shower's. You reach round the end of it: so if you can get to one of these spots, by the end of it or right in front, you can)
  can(H, ok) { const U = H.U; if (U.T.round) for (const p of U.round || (U.round = U.T.round.map(q => V().fromArray(q).applyMatrix4(U.M)))) if (ok(p)) return true; return ok(H.w) || ok(H.U.mid) || ok(_e.copy(H.w).setY(H.w.y + 0.12)) || ok(_e.copy(H.w).setY(H.w.y + 0.25)); }
  // ---------------------------------------------------------------- hands, in a headset (reach.js asks)
  offer(R, h, ptr, o, d, wall, was) {
    // (on plain numbers, as reach.js does it: every tap in the house is asked, for each hand, every picture)
    const ox = o.x, oy = o.y, oz = o.z, dx = d.x, dy = d.y, dz = d.z, hx = h.pos.x, hy = h.pos.y, hz = h.pos.z, all = this.all;
    for (let i = 0; i < all.length; i++) { const U = all[i]; if (U.away) continue; const mx = U.mid.x - ox, my = U.mid.y - oy, mz = U.mid.z - oz; if (mx * mx + my * my + mz * mz > 12) continue; for (let j = 0; j < U.H.length; j++) { const H = U.H[j], w = H.w, gx = w.x - hx, gy = w.y - hy, gz = w.z - hz, gap = Math.sqrt(gx * gx + gy * gy + gz * gz); let c = 1e9, near = false; if (gap < NEAR) { c = gap / NEAR * 0.42; near = true; }
      if (ptr) { const ax = w.x - ox, ay = w.y - oy, az = w.z - oz, al = ax * dx + ay * dy + az * dz; if (al > 0.05 && al < 2.6 && (al < wall + 0.05 || U.T.round)) { const off = Math.sqrt(Math.max(0, ax * ax + ay * ay + az * az - al * al)), tol = 0.07 + al * 0.035; if (off < tol) c = Math.min(c, off / tol * 0.45 + al * 0.06); } }
      if (c > 1e8) continue; if (H === was) c -= 0.12; R.put('tap', H, H, c, gap, near); } } }
  take(h, H, near) {
    this.wake(); H.U.t = 0; h.pulse(0.6, 40); if (!near) { this.press(H, true); return; }
    h.door = { tap: true, H, t: 0, p0: h.pos.clone(), q0: h.quat.clone(), u0: H.tu, v0: H.tv, far: 0, last: H.tu, on: this.running(H.U) }; H.U.held++; this.tell('vr', H.as === 'mix' ? 'Lift it for more, turn it for hot' : H.twist ? 'Twist it, or just press' : 'Turn it, or just press'); }
  hold(h, dt, off) {
    const o = h.door, H = o.H; o.t += dt; H.U.t = 0; _a.subVectors(h.pos, o.p0); const go = _a.length(); o.far = Math.max(o.far, go); if (H.twist && !o.moved && h.quat.angleTo(o.q0) > 0.22) o.moved = true;
    // which way the handle's end would go, and how far your hand has gone that way
    if (o.far > 0.018 || o.moved) { o.moved = true; const r = _b.copy(H.tip); if (H.heatAxis) r.applyQuaternion(_q.setFromAxisAngle(H.heatAxis, o.v0 * H.heatMax)); const ax = _c.copy(H.axis).multiplyScalar(Math.sign(H.max)); let du;
      if (H.twist) { _q.copy(h.quat).multiply(_q2.copy(o.q0).invert()); const tw = 2 * Math.atan2(_q.x * ax.x + _q.y * ax.y + _q.z * ax.z, _q.w), turn = tw > Math.PI ? tw - 2 * Math.PI : tw < -Math.PI ? tw + 2 * Math.PI : tw; _d.crossVectors(ax, r).normalize(); const s = _a.dot(_d) / 0.07; du = Math.abs(turn / 1.2) > Math.abs(s) ? turn / 1.2 : s; }
      else { const L = Math.max(0.05, r.length() * Math.min(1, Math.abs(H.max))); _d.crossVectors(ax, r.applyAxisAngle(ax, Math.abs(H.max) * 0.5)).normalize(); du = _a.dot(_d) / L * 0.8; }
      H.tu = clamp(o.u0 + du, 0, 1); if (H.heatAxis) { _d.crossVectors(H.heatAxis, H.tip).normalize().multiplyScalar(Math.sign(H.heatMax)); H.tv = clamp(o.v0 + _a.dot(_d) / 0.045, -1, 1); if (o.u0 < 0.05 && H.tu < 0.2 && Math.abs(H.tv) > 0.5) H.tu = 0.6; }      // (turned sideways without lifting it: on it comes)
      if (Math.abs(H.tu - o.last) > 0.12) { o.last = H.tu; h.pulse(0.25, 14); this.squeak(H); } 
      // (the hot knob on its own brings it on: nobody turns that and wants nothing)
      if (H.as === 'temp' && !o.on && H.tu > 0.15) { const F = H.U.H.find(q => q.as === 'flow'); if (F && F.tu < 0.05) F.tu = 1; } if (!o.on && this.running(H.U)) { o.on = true; this.started(H.U); } H.u = H.tu; H.v = H.tv; }
    if (h.grabbing && h.tracked && !off && h.pos.distanceTo(H.w) < 0.6) return;
    h.door = null; H.U.held = Math.max(0, H.U.held - 1); h.pulse(0.3, 25); if (!o.moved || (o.t < 0.3 && o.far < 0.03)) { H.tu = o.u0; H.tv = o.v0; this.press(H, true); } else if (H.tu < 0.12) { H.tu = 0; H.tv = 0; } }
  unlit() { const A = this.all; for (let i = 0; i < A.length; i++) { const L = A[i].H; for (let j = 0; j < L.length; j++) { const H = L[j]; if (H.lit) { H.lit = 0; if (H.cut) H.cut.over.visible = false; } } } }
  light(H) { H.lit = 1; if (H.cut) H.cut.over.visible = true; }

  // ---------------------------------------------------------------- a picture's worth
  on(name) { return this.all.some(U => U.name === name && (U.k > 0.02 || U.f > 0.02)); }
  update(dt) {
    this.t += dt; if ((this.clubT = (this.clubT || 0) - dt) <= 0) { this.clubT = 0.5; try { this.club(); if (this.bar && this.bar.far && this.g.player.reach && this.bar.mid.distanceToSquared(this.g.player.head) < 20) { this.bar.far = false; this.clubHandles(this.bar); } } catch (e) { console.warn('the bar sink', e); } } if (this.said > 0) this.said -= dt; if (this.soon && (this.soon.t -= dt) <= 0) { const { c, s } = this.soon; this.soon = null; if (!c.down) c.say(s, 3); }
    if (this.wait.length && this.g.player.reach) { const H = this.wait.pop(); if (H.cut === undefined) try { this.find(H); } catch (e) { console.warn('tap handle', H.U.id, e); H.cut = null; } }
    if (!this.live || dt <= 0) return; let busy = false; for (const B of this.bowls.values()) { B.in = 0; B.n = 0; }
    this.nearT -= dt; if (this.nearT <= 0) { this.nearT = 0.25; this.around(); }
    for (const U of this.all) if (this.run(U, dt)) busy = true; for (const B of this.bowls.values()) if (this.lie(B, dt)) busy = true; if (this.full.size && this.cups(dt)) busy = true; if (!busy) this.live = false; }
  run(U, dt) {
    let moving = false, cold = 0, hot = 0; for (const H of U.H) { if (H.u !== H.tu || H.v !== H.tv) { const k = ease(H.twist ? 7 : 13, dt); H.u += (H.tu - H.u) * k; H.v += (H.tv - H.v) * k; if (Math.abs(H.u - H.tu) < 0.003) H.u = H.tu; if (Math.abs(H.v - H.tv) < 0.003) H.v = H.tv; moving = true; } this.turn(H);
      if (H.as === 'mix') { const w = H.v * 0.5 + 0.5; hot += H.u * w; cold += H.u * (1 - w); } else if (H.as === 'hot') hot += H.u; else if (H.as === 'cold') cold += H.u; else if (H.as === 'flow') { const t = U.H.find(q => q.as === 'temp'), w = t ? 0.45 + t.u * 0.55 : 0.5; hot += H.u * w; cold += H.u * (1 - w); } }
    const want = Math.min(1, hot + cold), f = want < 0.04 ? 0 : want; U.k += (f - U.k) * ease(f > U.k ? 10 : 16, dt); if (U.k < 0.012 && !f) U.k = 0; if (f) U.heat += (hot / (hot + cold) - U.heat) * ease(1.1, dt);
    if (!U.k && !U.f && !U.drips) return moving; if (!U.stream) { const T = U.T, sc = this.g.scene; U.stream = new Stream(sc, { spread: T.spread || 0, v: T.v, r: T.r, air: T.air, brk: T.brk ?? 0.22, lit: T.lit ?? 1 }); if (T.axes) { U.stream.U.uX.value.fromArray(T.axes[0]).applyQuaternion(U.Q); U.stream.U.uZ.value.fromArray(T.axes[1]).applyQuaternion(U.Q); } if (!U.drop) this.land(U); }
    const S = U.stream, B = U.bowl, deep = B ? B.at.y + 0.002 + B.level : -9, drop = Math.min(U.drop, U.out.y - deep); let run = U.k > 0.012;
    // just off: a last few drips
    if (!run && U.f && !U.drips && S.f <= 0) { U.f = 0; if (!S.mesh.visible) { U.drips = 3; U.dripT = 0.45; } }
    if (U.drips && !run) { if (U.dripT > 0) { U.dripT -= dt; if (U.dripT <= 0) S.a = S.b = 0; } else if (!S.drip(dt, U.out, drop)) { U.drips--; U.dripT = 0.5 + (3 - U.drips) * 0.7; const b = _a.copy(U.out).setY(U.out.y - drop); snd('drip', b, 0.4); if (B) B.ring = { x: b.x, z: b.z, t: 0.5 }; } if (U.sound) U.sound.set(0, U.out); return true; }
    if (run && U.drips) { U.drips = 0; S.a = S.b = S.f = 0; } U.f = run ? U.k : U.f;
    const cut = run ? this.under(U, drop) : null, filling = !!(cut && cut.fills && cut.fills.k < 1), shed = cut ? Math.max(0.01, drop - cut.drop) : 0; const seen = S.go(dt, U.out, U.dir, U.k, drop, filling ? _full(cut) : cut, shed); if (!seen && !run) U.f = 0;
    const landed = run && S.landed, hx = U.out.x + S.U.uV.value.x * S.land, hz = U.out.z + S.U.uV.value.z * S.land, hy = U.out.y - (cut && !U.T.spread ? cut.drop : drop);
    if (landed) { if (B && !filling) { B.in += U.k * (U.T.gives || 1); if (B.n < 2) { const q = B.hits || (B.hits = [new THREE.Vector4(), new THREE.Vector4()]); q[B.n++].set(hx, hz, U.k * (cut ? 0.45 : 1), U.T.spread ? Math.max(0.12, U.T.spread * 1.35) : 0.01); } } this.wet(U, dt, hx, hy, hz); }
    if (U.sound || run) { if (!U.sound) U.sound = loop(U.T.spread ? 'shower' : 'water'); const head = this.g.player.head, near = head.distanceToSquared(U.out) < 90, d = filling ? 700 + cut.fills.k * 1500 : U.T.spread ? 2600 : (U.T.metal ? 1150 : 900) + (B && B.level > 0.01 ? 250 : 0) + U.k * 300; U.sound.pitch = d; U.sound.set(near && landed ? (0.05 + 0.2 * U.k) * (U.T.loud || 1) * (cut && !filling ? 0.8 : 1) : 0, _a.set(hx, hy, hz)); }
    if (run) { if (!U.held) U.t += dt; if (cut) U.t = Math.min(U.t, this.lasts(U) - 6); if (U.t > this.lasts(U)) { this.off(U); this.squeak(U.H[0]); U.t = 0; this.said = Math.min(this.said, 0); this.say(U, 'off', 0.6); } }
    return true; }
  lasts(U) { return U.T.lasts || (U.kind === 'bath' ? 90 : U.kind === 'shower' ? 60 : 45); }
  // steam off the hot, and spray
  wet(U, dt, x, y, z) { const D = this.g.details && this.g.details.D, h = clamp((U.heat - 0.55) / 0.4, 0, 1) * U.k; if (!D || !D.puffs || h <= 0.02 || U.t < 0) return; U.warm = Math.min(1, (U.warm || 0) + dt * 0.25); U.steam = (U.steam || 0) + dt * h * U.warm * (U.T.spread ? 11 : 5.5); while (U.steam > 1) { U.steam -= 1; const a = Math.random() * 6.28, r = U.T.spread ? 0.3 * Math.sqrt(Math.random()) : 0.05 * Math.random(); D.puffs.emit(x + Math.cos(a) * r, y + 0.01 + (U.T.spread ? Math.random() * 0.5 : 0), z + Math.sin(a) * r, { vy: rnd(0.07, 0.14), rise: 0.05, drag: 0.4, life: rnd(1.6, 2.8), s0: 0.025, s1: U.T.spread ? 0.34 : 0.17, a: 0.13, wob: 0.03, color: 0xf6f8fa, fadeIn: 0.3, wind: 0.2 }); } }

  // ---- what's in its way: your hands and what's in them, and things lying about under it
  around() { const L = this.near; L.length = 0; const l = this.o.loose && this.o.loose(); for (const U of this.all) if (U.k > 0.02) { if (l) for (const e of l.list) { if (e.heldBy || e === l.held || !e.shape) continue; l.centreOf(e, _a); if (Math.hypot(_a.x - U.out.x, _a.z - U.out.z) < 0.4 && _a.y < U.out.y + 0.1 && _a.y > U.out.y - U.drop - 0.1) L.push(e); } for (const it of this.g.items.items) if (!it.dead && !it.heldBy && Math.hypot(it.pos.x - U.out.x, it.pos.z - U.out.z) < 0.3 && it.pos.y < U.out.y) L.push(it); } }
  under(U, drop) {
    let best = null; const S = U.stream, vx = S.U.uV.value.x, vy = S.U.uV.value.y, vz = S.U.uV.value.z, wide = U.T.spread || 0, xr = this.g.renderer.xr.isPresenting;
    const test = (x, y, z, r, e, h) => { const d = U.out.y - y; if (d < 0.004 || d > drop - 0.012 || (best && d >= best.drop)) return; const t = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * 9.8 * d))) / 9.8, cx = U.out.x + vx * t, cz = U.out.z + vz * t, o = Math.hypot(x - cx, z - cz); if (o > r + wide) return; best = best || (this.hit = this.hit || {}); best.drop = d; best.x = x - U.out.x; best.z = z - U.out.z; best.r = r; best.e = e; best.h = h; best.fills = null; };
    const thing = (e) => { if (e.shape) { const l = this.o.loose(); l.centreOf(e, _a); const cup = CUP.test(e.name || ''), s = e.shape.size; e.mesh.getWorldQuaternion(_q); _n.copy(UP).applyQuaternion(_q); if (cup && _n.y > 0.75) { const r = Math.min(s.x, s.z) / 2, x = _a.x + _n.x * s.y / 2, y = _a.y + _n.y * s.y / 2, z = _a.z + _n.z * s.y / 2; test(x, y, z, r * 0.95, e, null); if (best && best.e === e) best.fills = this.fill(e, s.y, r); } else test(_a.x, _a.y + Math.min(e.halfY || 0.02, 0.08) * 0.8, _a.z, Math.max(0.02, Math.min(0.16, Math.hypot(s.x, s.z) * 0.38)), e, null); } else test(e.pos.x, e.pos.y + e.radius * 0.6, e.pos.z, e.radius * 0.95, e, null); };
    if (xr) for (const h of this.g.player.hands) if (h.tracked) { if (h.held) thing(h.held); else if (h.extra && h.extra.shape) thing(h.extra); else if (!h.door) test(h.pos.x, h.pos.y + 0.02, h.pos.z, HAND, null, h); }
    const l = this.o.loose && this.o.loose(); if (l && l.held && l.held.shape && !l.held.heldBy) thing(l.held); const f = this.g.player.flatHolder; if (!xr && f && f.held) thing(f.held); for (const e of this.near) thing(e);
    if (wide) { const p = this.g.player.head; test(p.x, p.y + 0.12, p.z, 0.17, null, null); }
    if (best && best.h && this.t - (best.h.wetT || -9) > 0.07) { best.h.wetT = this.t; best.h.pulse(0.06 + 0.1 * U.k, 18); } return best; }
  // a mug or the kettle, filling up
  fill(e, h, r) { let C = this.full.get(e); if (!C) this.full.set(e, C = { e, k: 0, h, r, mesh: null, in: 0 }); C.in = 2; return C; }
  cups(dt) { let busy = false; for (const [e, C] of this.full) { const pour = C.in > 0; if (pour) { C.in--; const full = C.k >= 1; C.k = Math.min(1, C.k + dt / (C.r > 0.055 ? 5 : 2.6)); if (!full && C.k >= 1 && KETTLE.test(e.name)) { snd('kettleClick', this.o.loose().centreOf(e, _a), 0.5); this.tell('kettle', '🫖 Kettle\'s full. Who\'s for a cuppa?'); } }
      e.mesh.getWorldQuaternion(_q); _n.copy(UP).applyQuaternion(_q); this.o.loose().centreOf(e, _a); if (_n.y < 0.55 && C.k > 0) { if (C.k > 0.15) snd('splash', _a, 0.6); C.k = 0; } if (C.k <= 0) { if (C.mesh) C.mesh.dispose(); this.full.delete(e); continue; }
      if (KETTLE.test(e.name)) continue; if (!C.mesh) C.mesh = new Pool(this.g.scene, { n: 2 }); const y = (-0.5 + 0.12 + 0.78 * C.k) * C.h; C.mesh.hit(0, 0, 0, pour ? 0.6 : 0, 0.01); C.mesh.put(dt, _a.x + _n.x * y, _a.y + _n.y * y, _a.z + _n.z * y, 0, C.r * 0.84, C.r * 0.84, C.k * C.h, 1, 0); busy = true; } return busy; }

  // ---- the water in a bowl: up while it's running, away down the plughole when it's off
  lie(B, dt) {
    const T = B.T; if (!B.in && B.film <= 0) return false; if (!B.mesh) { B.mesh = new Pool(this.g.scene, { n: T.n, wet: B.s.id ? 0 : 1 }); const p = _a.set(T.plug[0], T.y, T.plug[1]).applyMatrix4(B.M).sub(B.at), c = Math.cos(B.ry), s = Math.sin(B.ry); B.mesh.U.uPlug.value.set(p.x * c - p.z * s, p.x * s + p.z * c); }
    if (B.in) { B.film = Math.min(1, B.film + dt * 3); B.level += (T.max * Math.min(1, B.in) - B.level) * ease(1 / T.fill * 1.6, dt); B.swirl *= 1 - ease(4, dt); B.ran = true; }
    else { const was = B.level; B.level = Math.max(0, B.level - T.drain * dt); B.swirl += ((B.level > 0.0015 && !T.tray ? 1 : 0) - B.swirl) * ease(1.6, dt); if (was > 0 && B.level <= 0 && B.ran && !T.tray) { B.ran = false; snd('gurgle', B.at, 0.55); } if (B.level <= 0) B.film = Math.max(0, B.film - dt * 0.4); }
    const u = clamp(B.level / T.h, 0, 1), k = u * (2 - u), hx = (T.lo[0] + (T.hi[0] - T.lo[0]) * k) * B.k[0], hz = (T.lo[1] + (T.hi[1] - T.lo[1]) * k) * B.k[2], c = Math.cos(B.ry), s = Math.sin(B.ry), M = B.mesh;
    for (let i = 0; i < 2; i++) { if (i < B.n) { const q = B.hits[i], dx = q.x - B.at.x, dz = q.y - B.at.z; M.hit(i, dx * c - dz * s, dx * s + dz * c, B.s.id ? q.z : q.z * 0.4, q.w); } else if (i === 0 && B.ring) { const R = B.ring, dx = R.x - B.at.x, dz = R.z - B.at.z; B.film = Math.max(B.film, 0.3); M.hit(0, dx * c - dz * s, dx * s + dz * c, 0.4 * R.t / 0.5, 0.01); if ((R.t -= dt) <= 0) B.ring = null; } else M.hit(i, 0, 0, 0, 0); }
    M.put(dt, B.at.x, B.at.y + 0.0022 + B.level, B.at.z, B.ry, hx, hz, B.level, B.film, B.swirl); return B.film > 0; }

  dispose() {
    this.dead = true; if (this.room.doorTap === this.mine) this.room.doorTap = this.base; for (const h of this.g.player.hands || []) if (h.door && h.door.tap) h.door = null;
    for (const U of this.all) { if (U.stream) U.stream.dispose(); if (U.sound) U.sound.end(); for (const H of U.H) if (H.cut) { H.cut.mesh.removeFromParent(); H.cut.over.removeFromParent(); H.cut.g.dispose(); } } for (const B of this.bowls.values()) if (B.mesh) B.mesh.dispose(); for (const C of this.full.values()) if (C.mesh) C.mesh.dispose(); if (this.water) for (const q of this.water) q.dispose(); letGo(); this.all.length = 0; this.full.clear(); this.bowls.clear(); }
}
const CUP = /mug|glass|cup|kettle|bowl|jug|vase|pan$/i, KETTLE = /kettle/i;
// (into the mouth of a mug: to what's in it, and nothing runs off it till it's full)
const _f = { into: true }, _full = (c) => { const F = c.fills; _f.drop = c.drop + (1 - F.k) * F.h * 0.75; _f.x = c.x; _f.z = c.z; _f.r = c.r; return _f; };
