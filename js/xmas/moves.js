// WAVES, AND MOVES OF THEIR OWN: what each of the family does with themselves when they're stood about (or sat), on top of the everyday habits (habits.js,
// which this joins: each one's an entry in HABITS, picked, eased in and out, and stopped like any other).
//
// WAVES (kind 'wave', whichever one suits them and how far off you are): it starts at the shoulder and works its way down to the fingers. The upper arm goes
// first, the forearm a moment after, the hand hanging behind till it's there; then the forearm swings about the elbow, the wrist a little late, the fingers later
// still; the first swing's small, the last ones die away, and coming down the hand's the last to leave.
//   small: from the elbow      big: the whole arm overhead      two: both arms      fingers: a little one by the shoulder      lift: a hand put up and held (how do)
// THEIR OWN:
//   Karen dusts her hands off, runs a finger along for dust, stands hands on hips looking it all over, picks a bit of fluff off her sleeve
//   Paul taps a wall to see what it's made of, turns a mug over for the price, sizes something up between his hands, hitches his trousers, thumbs up
//   Jimmy plays a pad that isn't there, sees how close the ceiling is, does the floss (the kids at school taught him), counts heads, rolls his neck
//   Nan clasps her hands at the lot of you, pats her hair, conducts the carols, blows a kiss, pats an arm, offers somebody a chocolate
//   Sophie flicks her hair, looks at her nails, has a little dance, sends a voice note, whispers something to Charli (who whispers things back)
//   Charli takes a photo of the room, pats herself down for her passport, shows how the plane took off, looks out for somewhere to go next
//   Lisa checks on Michael, smooths her dress down, folds her arms and waits, calls Teddy, puts things through the till
//   Michael whistles and rocks on his heels, looks at his watch, tips a cap he isn't wearing, shows how big that dog was, eases his back
//   Tommy has a proper stretch, throws a couple of jabs, gets a text from Tasha, pats a full tummy, rolls his neck
// One or two at a time near each other, never everybody at once (Habits.tick asks `room`). Nothing's allocated a frame.
//
// A hand that touches something (a hip, a cheek, a wall, somebody's arm) is worked out backwards from where it's going (handto.js), against the shape of their
// own model measured off it once (`front`, `side`), so it lies on their clothes: not in them, and not off them.
import * as THREE from 'three';
import { aimMix, band, chestTurn, sayB, smA } from './habits.js';
import { handTo, fingersTo, shoulderAt } from './handto.js';
import { FLOOR } from '../ragdoll.js';
import { sfx } from '../audio.js';

const v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion(), TAU = Math.PI * 2;
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1), _a = v3(), _p = v3(), _t = v3(), _c = v3(), _w = v3(), _q = q4(), _q2 = q4(), _h = v3();
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const UA = { L: 'uArmL', R: 'uArmR' }, LA = { L: 'lArmL', R: 'lArmR' }, G = { L: 1, R: -1 };
// 0..1 over D seconds: wound up, there, held, and back, `lag` seconds behind (the shoulder first, then the elbow, then the hand)
const inn = (T, D, lag = 0, up = 0.5, dn = 0.55) => smA(lag, lag + up, T) * (1 - smA(D - dn - 0.2 + lag, D - 0.2 + lag, T));
// 0..1 between two times, no wind-up (for a hand that's touching something: it doesn't swing past)
const hold = (T, a, b, up = 0.35, dn = 0.35) => sm(a - up, a, T) * (1 - sm(b, b + dn, T));

// ---- the arms: directions as (away from the body, up, forward), so left and right are the same words ----
const arm = (r, sd, uo, uu, uf, lo, lu, lf, eu, el = eu) => { const g = G[sd]; aimMix(r, UA[sd], g * uo, uu, uf, eu); aimMix(r, LA[sd], g * lo, lu, lf, el); };
// the forearm rolled round so the palm faces (away, up, forward)
function palm(r, sd, x, y, z, e) {
  const n = LA[sd], ax = r.handAxes && r.handAxes[n]; if (!ax || Math.abs(e) < 0.001) return; const P = r.pose[n];
  _a.copy(r.parts[n].def.dir).applyQuaternion(P).normalize(); _p.copy(ax.palm).applyQuaternion(P); _p.addScaledVector(_a, -_p.dot(_a)); _t.set(G[sd] * x, y, z); _t.addScaledVector(_a, -_t.dot(_a));
  if (_p.lengthSq() < 1e-6 || _t.lengthSq() < 1e-6) return; _p.normalize(); _t.normalize(); P.premultiply(_q.setFromAxisAngle(_a, Math.atan2(_c.crossVectors(_p, _t).dot(_a), _p.dot(_t)) * e)); }
// the wrist: bent towards the palm (f, or back with a minus) and over towards the thumb (d, or the little finger). On top of where the hand was hanging
function wrist(r, sd, f, d) {
  const n = LA[sd], ax = r.handAxes && r.handAxes[n], hp = r.handPose && r.handPose[n]; if (!ax || !hp) return;
  if (f) hp.q.multiply(_q.setFromAxisAngle(ax.width, _c.crossVectors(ax.width, ax.along).dot(ax.palm) > 0 ? f : -f)); if (d) hp.q.multiply(_q.setFromAxisAngle(ax.palm, _c.crossVectors(ax.palm, ax.along).dot(ax.width) > 0 ? d : -d)); }
// the fingers (0 straight .. 1 a fist), each on its own
const F = { curl: 0, mid: 0, index: 0, ring: 0, pinky: 0, thumb: 0, opp: 0, swing: 0 };
const fing = (c, h, sd, i, m, ri, p, th, rate = 14, opp = 0) => { F.curl = (i + m + ri + p) / 4; F.index = i; F.mid = m; F.ring = ri; F.pinky = p; F.thumb = th; F.opp = opp; fingersTo(c.rag, sd, F, h.dt || 0.016, rate); };
const flat = (c, h, sd, x = 0.08, th = 0.1) => fing(c, h, sd, x, x + 0.02, x + 0.03, x + 0.05, th);
const head = (c, h, yaw, pitch, roll = 0) => { const x = h.hx || (h.hx = { yaw: 0, pitch: 0, roll: 0 }); x.yaw = yaw; x.pitch = pitch; x.roll = roll; c.headExtra = x; };
const look = (c, at, s = 0.4) => { c.lookAt = (c.mvLk || (c.mvLk = v3())).copy(at); c.lookUntil = Math.max(c.lookUntil || 0, clock(c) + s); c.lookPri = 3; };
const clock = (c) => (LIFE.t != null ? LIFE.t : c.t), LIFE = { t: null };      // (life.js keeps its own time for who's looking at whom)
export const movesClock = (t) => { LIFE.t = t; };
const hips = (r, roll, side = 0, fwd = 0, down = 0) => { if (roll) r.pose.pelvis.premultiply(_q2.setFromAxisAngle(_Z, roll)); r.swayX = (r.swayX || 0) + side; r.shiftZ = (r.shiftZ || 0) + fwd; r.bob -= down; };
const feet = (c, l, r) => { const g = c.gait; if (g) { g.footUp[0] = l; g.footUp[1] = r; g.footF = c.rag.frameNo; } };      // (radians: heels up +, toes up -)
export { mv, arm, palm, wrist, fing, flat, head, hips };      // (the poses for Sophie's group selfie: extras/selfie_poses.js)
const talkTo = (c, bank) => sayB(c, bank);

// ---- the shape of them: how far forward and how far out their clothes come at each height, off their own model, once ----
const NX = 20, NY = 48;
function shape(r) { if (r._mvShape) return r._mvShape; const G = shaping(r); for (;;) { const q = G.next(); if (q.done) return q.value; } }
// (the same beforehand, on the side, so the first hand to a face or a tummy isn't a picture on its own. step(): waits its turn)
export async function shapeSoon(r, step) { if (r._mvShape || !r.mesh) return; const G = shaping(r); while (!r._mvShape && !G.next().done) await step(); }
function* shaping(r) {
  const H = r.height, P = r.mesh.geometry.attributes.position, f = new Float32Array(NX * NY).fill(-9), s = new Float32Array(NY), b = new Float32Array(NY).fill(9), sh = r.parts.uArmL.def.a, top = sh.y - 0.09 * H / 1.68, wx = Math.abs(sh.x);
  const A = P.array, w = P.itemSize, flat = !P.isInterleavedBufferAttribute && !P.normalized && A instanceof Float32Array;      // (straight off the list: thirty thousand corners, the first time they move their hands, was a picture on its own)
  for (let i = 0, n = P.count; i < n; i++) { if (i % 6000 === 5999) yield; const x = flat ? A[i * w] : P.getX(i), y = flat ? A[i * w + 1] : P.getY(i), z = flat ? A[i * w + 2] : P.getZ(i), ax = Math.abs(x); if (ax > 0.3 || y < 0 || (y > top && ax > wx * 0.75)) continue; const j = Math.min(NY - 1, (y / H * NY) | 0), k = clamp(((x + 0.25) / 0.5 * NX) | 0, 0, NX - 1); if (z > f[j * NX + k]) f[j * NX + k] = z; if (z < b[j] && ax < 0.06) b[j] = z; if (ax > s[j] && Math.abs(z) < 0.09) s[j] = ax; }
  // (a square no corner of the model happened to fall in, or only one from the back of them, isn't a hole in their front: it's as far out as what's round it.
  //  Karen's jumper has big plain triangles over the tummy, and a hand laid there went in through her to the back)
  const F = f.slice(), mid = NX / 2; for (let j = 1; j < NY - 1; j++) for (let k = mid - 5; k < mid + 5; k++) { const q = j * NX + k; let hi = -9; for (let a = -1; a <= 1; a++) for (let d = -1; d <= 1; d++) hi = Math.max(hi, F[q + a * NX + d]); if (hi > -5 && F[q] < hi - 0.05) f[q] = hi - 0.005; }
  return (r._mvShape = { f, s, b, H }); }
export const front = (r, x, y) => { const S = shape(r), j = clamp((y / S.H * NY) | 0, 0, NY - 1), k = clamp(((x + 0.25) / 0.5 * NX) | 0, 0, NX - 1); let z = -9; for (let a = -1; a <= 1; a++) { const v = S.f[clamp(j + a, 0, NY - 1) * NX + k]; if (v > z) z = v; } return z < -5 ? 0.1 : z; };
export const side = (r, y) => { const S = shape(r), j = clamp((y / S.H * NY) | 0, 1, NY - 2); return Math.max(S.s[j - 1], S.s[j], S.s[j + 1]); };
export const back = (r, y) => { const S = shape(r), v = S.b[clamp((y / S.H * NY) | 0, 0, NY - 1)]; return v > 5 ? -0.1 : v; };

// ---- a hand put somewhere: touch(c, 'R', w, 'chest', 'palm').at(x, y, z).al(..).th(..).po(..) ----
// part: whose place it is ('pelvis' 'chest' 'head', a forearm or upper arm of theirs, or null: a place in the world); x, y, z on their model as it was scanned
// (stood straight, arms out), so it goes with that bit of them however they move. al: which way the fingers point, th: the thumb side, po: the elbow. w: 0..1
class Spot { constructor() { this.at0 = v3(); this.al0 = v3(); this.th0 = v3(); this.po0 = v3(); this.T = { at: v3(), along: v3(), thumb: v3(), pole: v3(), on: 'palm', w: 0, near: false }; this.part = null; this.f = -9; this.w = 0; this.k = 0; }
  at(x, y, z) { this.at0.set(x, y, z); return this; } al(x, y, z) { this.al0.set(x, y, z); return this; } th(x, y, z) { this.th0.set(x, y, z); return this; } po(x, y, z) { this.po0.set(x, y, z); return this; } }
function touch(c, sd, w, part, on = 'palm') {
  const M = c.mv || (c.mv = { L: new Spot(), R: new Spot(), late: null, first: 'L' }), S = M[sd], r = c.rag; S.w = clamp(w, 0, 1); S.part = part; S.T.on = on; S.f = r.frameNo;
  if (r.armLate !== M.late || !M.late) { M.late = M.late || ((dt) => late(c, dt)); r.armLate = M.late; M.L.T.near = M.R.T.near = false; } return S; }
const _P0 = v3(), _Q0 = q4(), _n = v3();
// where a bit of them is this frame (its joint, and how it's turned), from the pose as it stands
function partAt(r, part, P, Q) {
  const D = r.parts, pe = D.pelvis.def, ch = D.chest.def, s = Math.sin(r.yaw), co = Math.cos(r.yaw); r.yawQ.setFromAxisAngle(_Y, r.yaw);
  P.set(r.root.x + s * (r.shiftZ || 0) + co * (r.swayX || 0), FLOOR.up + r.bob + r.rootFloor(), r.root.z + co * (r.shiftZ || 0) - s * (r.swayX || 0)).add(_n.copy(pe.a).applyQuaternion(r.yawQ));
  Q.copy(r.yawQ).multiply(r.pose.pelvis); if (part === 'pelvis') return pe.a;
  P.add(_n.copy(ch.a).sub(pe.a).applyQuaternion(Q)); Q.copy(r.yawQ).multiply(r.pose.chest); if (part === 'chest') return ch.a;
  if (part === 'head') { const he = D.head.def; P.add(_n.copy(he.a).sub(ch.a).applyQuaternion(Q)); Q.copy(r.yawQ).multiply(r.pose.head); return he.a; }
  const sd = part[4], ua = D['uArm' + sd].def, la = D['lArm' + sd].def; shoulderAt(r, sd, P); Q.copy(r.yawQ).multiply(r.pose['uArm' + sd]); if (part[0] === 'u') return ua.a;
  P.add(_n.copy(la.a).sub(ua.a).applyQuaternion(Q)); Q.copy(r.yawQ).multiply(r.pose['lArm' + sd]); return la.a; }
// (Rag.animate, right after the legs: both hands, the one being leant on first)
function late(c, dt) {
  const r = c.rag, M = c.mv; if (r.mode !== 'anim' || c.down) { r.armLate = null; M.L.w = M.R.w = 0; return; } let live = false;
  if (c.t - (M.t ?? c.t) > 0.3) M.L.w = M.R.w = 0; M.t = c.t;      // (been knocked flat since: nothing to let go of on the way up)
  for (let i = 0; i < 2; i++) { const sd = i ? (M.first === 'L' ? 'R' : 'L') : M.first, S = M[sd], T = S.T; if (r.frameNo - S.f > 1) { S.k = Math.max(0, S.k - dt * 2.6); if (!S.k) S.w = 0; } else S.k = 1;      // (called away half way through: let go of over a third of a second)
    if (S.w <= 0.0005) { T.near = false; if (r.frameNo - S.f <= 1) live = true; continue; } live = true; T.w = S.k < 1 ? S.w * S.k * S.k * (3 - 2 * S.k) : S.w;
    if (S.part) { const o = partAt(r, S.part, _P0, _Q0); T.at.copy(S.at0).sub(o).applyQuaternion(_Q0).add(_P0); T.along.copy(S.al0).applyQuaternion(_Q0); T.thumb.copy(S.th0).applyQuaternion(_Q0); T.pole.copy(S.po0).applyQuaternion(_Q0); }
    else { T.at.copy(S.at0); T.along.copy(S.al0); T.thumb.copy(S.th0); T.pole.copy(S.po0); }
    handTo(c, sd, T); }
  if (!live) r.armLate = null; }

// ================= WAVES =================
// each kind: how high, how far it swings (the forearm, the whole arm, the wrist), how long, how quick
const WAVES = {
  small: { D: 2.1, hz: 1.9, u: [0.3, -0.8, 0.42], l: [0.3, 0.95, 0.4], af: 0.3, au: 0.03, aw: 0.3 },
  big: { D: 3.1, hz: 1.55, u: [0.62, 0.55, 0.3], l: [0.18, 1, 0.12], af: 0.42, au: 0.2, aw: 0.34, up: 0.55 },
  two: { D: 2.8, hz: 1.75, u: [0.68, 0.25, 0.35], l: [0.22, 1, 0.2], af: 0.36, au: 0.14, aw: 0.32, up: 0.5, both: true },
  fingers: { D: 2.1, hz: 1.7, u: [0.22, -0.88, 0.42], l: [0.16, 0.95, 0.5], af: 0, au: 0, aw: 0.05, fold: true },
  lift: { D: 1.7, hz: 1.2, u: [0.34, -0.5, 0.62], l: [0.12, 1, 0.34], af: 0.1, au: 0, aw: 0.14, one: true },
};
// who waves how (what they'd do close to, and from over the other side of the room), and their own way with it: q how quick, a how big, tilt the head goes over
const WAVER = {
  tommy: { near: ['lift', 'small'], far: ['big', 'lift'], q: 1, a: 0.9, tilt: 0.05 }, charli: { near: ['small', 'fingers', 'two'], far: ['two', 'big'], q: 1.12, a: 1.1, tilt: 0.12 },
  karen: { near: ['small', 'fingers'], far: ['small', 'two'], q: 1.15, a: 0.85, tilt: 0.1 }, paul: { near: ['lift', 'small'], far: ['big'], q: 0.88, a: 1.1, tilt: 0.04 },
  lisa: { near: ['small', 'two'], far: ['big', 'two'], q: 1, a: 1, tilt: 0.12 }, michael: { near: ['lift', 'small'], far: ['big'], q: 0.8, a: 1.05, tilt: 0.06 },
  sophie: { near: ['fingers', 'small'], far: ['big', 'two'], q: 1.1, a: 1, tilt: 0.16 }, jimmy: { near: ['small', 'lift'], far: ['big'], q: 0.95, a: 0.8, tilt: 0.08 }, joan: { near: ['fingers', 'two', 'small'], far: ['two', 'small'], q: 1.1, a: 0.85, tilt: 0.14 } };
const PLAIN = { near: ['small'], far: ['big'], q: 1, a: 1, tilt: 0.06 };
function waveStart(c, h, H) {
  const me = WAVER[c.id] || PLAIN, P = H && H.g.player, to = h.to || null; h.hd = !to && P && P.head ? P.head : null;      // (to: one of the others; else you)
  const p = to ? to.rag.root : h.hd || c.rag.root, d = Math.hypot(p.x - c.rag.root.x, p.z - c.rag.root.z); if (!h.sub) { h.sub = pick(d > 2.8 && !c.seated ? me.far : me.near); }
  const K = WAVES[h.sub]; h.K = K; h.me = me; if (!h.D) h.D = K.D / me.q; h.dur = h.D * rnd(0.94, 1.08); h.sd = c.stick && c.stick.mode === 'hand' ? (c.stick.sw > 0.5 ? 'R' : 'L') : h.sd || (Math.random() < 0.86 ? 'R' : 'L'); h.T0 = 0; }
function wavePose(c, r, u, e, t, h) {
  if (!h.K) return; const T = u * h.dur, D = h.dur, K = h.K, me = h.me, up = (K.up || 0.42) / me.q, w = TAU * K.hz * me.q; h.dt = Math.max(0, T - h.T0); h.T0 = T;
  // whoever it's for: which way they are from here, and an eye on them
  let bx = 0, bz = 1; { if (h.to) h.to.headPos(_h); else if (h.hd) _h.copy(h.hd); else _h.set(r.root.x + Math.sin(r.yaw) * 3, 1.5, r.root.z + Math.cos(r.yaw) * 3); if (T < D - 0.5) look(c, _h); const a = clamp(Math.atan2(Math.sin(Math.atan2(_h.x - r.root.x, _h.z - r.root.z) - r.yaw), Math.cos(Math.atan2(_h.x - r.root.x, _h.z - r.root.z) - r.yaw)), -1.1, 1.1); bx = Math.sin(a); bz = Math.cos(a); h.a = a; }
  // (a good way round from how they're stood: they turn to it as they wave, unless they're in the middle of a chat)
  if (Math.abs(h.a) > 0.45 && T > 0.15 && T < D - 0.7 && !c.seated && c.active && (!c.life || !['chat', 'hug', 'hugged', 'helpNan', 'phone', 'bird', 'wall'].includes(c.life.k))) { if (h.fy === undefined) h.fy = c.faceYaw ?? null; c.faceYaw = Math.atan2(_h.x - r.root.x, _h.z - r.root.z); }
  const dn = K.up ? 0.68 : 0.52, es = inn(T, D, 0, up, dn), ef = inn(T, D, 0.07, up, dn), eh = inn(T, D, 0.16, up, dn);
  // the swings: once the hand's nearly there, a small one first, then dying away before it comes down
  const s = T - up * 0.85, n = Math.max(1, Math.round((D - up - dn - 0.42) * K.hz * me.q)), len = n / (K.hz * me.q), A = me.a * sm(-0.05, 0.3, s) * (1 - 0.75 * sm(len * 0.45, len, s)) * (1 - sm(len, len + 0.25, s)), si = (lag) => Math.sin(w * s - lag) * A;
  for (let k = 0; k < (K.both ? 2 : 1); k++) { const sd = k ? (h.sd === 'R' ? 'L' : 'R') : h.sd, g = G[sd], U = K.u, L = K.l, lead = K.one ? Math.sin(clamp(s / 0.5, 0, 1) * Math.PI) : 0;
    const sh = K.au * si(0), fo = K.af * si(0.55) + 0.12 * K.af * lead, tw = bx * g;      // (tw: how much round to that side the arm goes, to face them)
    arm(r, sd, U[0] + sh + 0.35 * tw, U[1] - Math.abs(sh) * 0.3, U[2] + 0.2 * (bz - 1), L[0] + fo + 0.2 * tw, L[1], L[2], es, ef);
    palm(r, sd, bx * g, 0, bz, clamp(ef, 0, 1));
    // the hand: hanging behind on the way up, dropping over after the arm's gone on the way down, and late on every swing
    const drop = 0.75 * (es - eh), fwd = 0.12 * eh, ov = K.aw * si(1.3) + 0.5 * K.af * (si(1.3) - si(0.55)); wrist(r, sd, drop + (K.fold ? 0.08 : -fwd), -ov * eh);
    if (K.fold) { const fw = sm(0, 0.25, s) * (1 - sm(len - 0.05, len + 0.25, s)), cu = (i) => 0.06 + eh * fw * 0.62 * (0.5 - 0.5 * Math.cos(w * s - i * 0.55)); fing(c, h, sd, cu(1.6), cu(1.05), cu(0.5), cu(0), 0.12 + 0.12 * cu(1), 22); }
    else { const cu = (i) => (1 - eh) * 0.28 + 0.05 + 0.07 * (0.5 + 0.5 * Math.sin(w * s - 1.9 - i * 0.35)) * A; fing(c, h, sd, cu(0), cu(1), cu(2), cu(3) + 0.02, 0.05 + 0.15 * (1 - eh), 16); } }
  // the rest of them goes with it: leaning away from the arm that's up, a look up, the head over, and (the big ones) up on their toes a touch
  const big = K.up ? 1 : 0.35, g = G[h.sd]; chestTurn(r, _Z, K.both ? 0 : 0.055 * g * es * big + 0.02 * g * si(0.2) * big); chestTurn(r, _Y, 0.22 * h.a * es); chestTurn(r, _X, -0.035 * es * big);
  head(c, h, 0, -0.07 * Math.sin(Math.PI * sm(0.1, 0.75, T)) - 0.03 * es + (K.one ? 0.1 * Math.sin(Math.PI * sm(0.55, 1.05, T)) : 0), -g * me.tilt * eh * (K.both ? 0.6 : 1));
  if (K.up && !c.dress && !c.seated && (c.id === 'charli' || c.id === 'karen')) { const k = 0.35 * es * (0.75 + 0.25 * Math.sin(w * s)); feet(c, k, k); r.bob += Math.sin(k) * 0.03; } }

// ================= THEIR OWN =================
// (pose: T seconds in, D how long it is, k their size against Tommy's)
const mv = (D, o, f) => ({ mv: true, dur: D, ...o, start(c, h, H) { h.T0 = 0; h.n = 0; o.start && o.start(c, h, H); }, pose(c, r, u, e, t, h, H) { const T = u * h.dur; h.dt = Math.max(0, T - h.T0); h.T0 = T; f(c, r, T * D / h.dur, h, c.rag.height / 1.68, clamp(e, 0, 1), H); } });      // (someone quick (habitSpeed) does the same in less time)
const beat = (h, T, at) => { if (h.n < at.length && T >= at[h.n]) { h.n++; return true; } return false; };      // (once at each of these times)
const stickIn = (c) => (c.stick && c.stick.mode === 'hand' ? (c.stick.sw > 0.5 ? 'L' : 'R') : '');      // (which hand has the walking stick in it)
const eye = (r) => { const e = r.eyeMarks; return _w.set(0, e ? (e.L[1] + e.R[1]) / 2 : r.height * 0.93, e ? (e.L[2] + e.R[2]) / 2 : 0.09); };
// both hands flat together in front of them, `s` how far one's slid past the other, `gap` how far apart
function palms(c, r, w, y, z, s, gap, k, up = 0.55) { const f = Math.sqrt(1 - up * up);
  for (const sd of ['L', 'R']) { const g = G[sd], o = g * s; touch(c, sd, w, 'chest', 'palm').at(g * gap, y + o * up, z + o * f).al(-g * 0.12, up, f).th(0, f, -up).po(g * 0.9, -0.55, 0.1); } }
// a hand up beside the head: anything that touches the hair or the back of the neck goes by way of here (straight there from down by the side, it'd go through their face)
const raise = (r, sd, e, back = 0) => arm(r, sd, 0.62, 0.2 + 0.35 * back, 0.55 - 0.2 * back, -0.12 - 0.3 * back, 0.95 - 0.15 * back, -0.12 - 0.4 * back, e);
// hands on hips: the thumb behind, the fingers round the front (how: 'L', 'R' or both)
function onHip(c, r, sd, w, k) { const y = r.height * 0.605, g = G[sd]; touch(c, sd, w, 'pelvis', 'palm').at(g * (side(r, y) + 0.004), y, -0.005 * k).al(-g * 0.18, -0.5, 0.86).th(0, 0.86, 0.5).po(g * 0.85, 0.05, -0.55); }

export const MOVES = {
  wave: { dur: 2.2, sit: true, up: true, smile: 0.8, start: waveStart, pose: wavePose, end(c, h) { if (h.fy !== undefined) c.faceYaw = h.fy; } },

  // ---- EVERYONE: the everyday ones with a hand that has to be ON them (not mv: they're everyday, and go alongside anybody's own). Pointed in a direction, the
  //      same for all nine, the hand was in one's head, short of another's, and floating off everybody's belly ----
  scratch: mv(2.2, { mv: false, sit: true }, (c, r, T, h, k) => {      // the fingertips in the hair, up behind the ear
    const e = eye(r), ez = e.z, ey = e.y, sd = stickIn(c) === 'R' ? 'L' : 'R', g = G[sd], w = hold(T, 0.6, 1.55, 0.38, 0.38), s = Math.sin(T * 22) * hold(T, 0.65, 1.5, 0.1, 0.1); raise(r, sd, hold(T, 0.48, 1.62, 0.44, 0.5));
    touch(c, sd, w, 'head', 'tips').at(g * (headWide(r, sd) + 0.004), ey + (0.05 + 0.012 * s) * k, ez - 0.1 * k).al(-g * 0.62, 0.62, -0.45).th(0, -0.5, -0.8).po(g * 0.9, -0.5, 0.25); const f = 0.42 + 0.1 * s; fing(c, h, sd, f, f + 0.03, f + 0.05, f + 0.08, 0.2, 22); head(c, h, 0.08 * w, 0.12 * w, -g * 0.07 * w); }),
  laugh: mv(2.6, { mv: false, sit: true }, (c, r, T, h, k) => {      // a hand on the belly, the shoulders going
    const x = c.motion ? c.motion.T.ex : 1, w = hold(T, 0.55, 2.0, 0.42, 0.42), s = Math.sin(T * 23) * 0.035 * x * w, sd = stickIn(c) === 'L' ? 'R' : 'L', g = G[sd], y = r.height * 0.632, px = g * 0.03 * k; chestTurn(r, _X, -0.1 * w + s); chestTurn(r, _Z, s * 0.6);
    touch(c, sd, w, 'chest', 'palm').at(px, y, front(r, px, y) + 0.006 * k).al(-g * 0.95, -0.12, -0.12).th(0, 0.97, -0.1).po(g * 0.85, -0.6, -0.1); fing(c, h, sd, 0.12, 0.14, 0.17, 0.2, 0.12); head(c, h, 0, (-0.25 + Math.sin(T * 20) * 0.05) * w); }),
  yawn: mv(3.2, { mv: false, sit: true }, (c, r, T, h, k, e) => {      // the back of the fingers over the mouth, the other arm stretched out
    const y = eye(r), ez = y.z, ey = y.y, w = hold(T, 0.8, 2.1, 0.5, 0.5), u = T / 3.2, b = band(u, 0.1, 0.8) * e, sd = stickIn(c) === 'R' ? 'L' : 'R', o = sd === 'R' ? 'L' : 'R', g = G[sd]; touch(c, sd, w, 'head', 'palm').at(g * 0.012 * k, ey - 0.084 * k, ez + 0.03 * k).al(-g * 0.97, 0.12, -0.16).th(g * 0.12, 0.98, 0.05).po(g * 0.6, -0.8, 0.2);
    fing(c, h, sd, 0.2, 0.22, 0.25, 0.28, 0.1); if (stickIn(c) !== o) { arm(r, o, 0.7, 0.55, -0.05, 0.3, 1, 0, b); fing(c, h, o, 0.4, 0.42, 0.45, 0.5, 0.3); } chestTurn(r, _X, -0.15 * b); head(c, h, 0, -0.3 * b, 0); }),
  // ---- SOPHIE AND CHARLI ----
  selfie: mv(4.2, { mv: false, who: ['sophie', 'charli'], prop: 'phone', face: true, line: 'selfie', lineP: 0.5 }, (c, r, T, h, k, e) => {      // the phone up, the other hand on the hip
    const u = T / 4.2, w = band(u, 0.1, 0.88) * e; arm(r, 'R', 0.4, 0.55, 0.75, 0.1, 0.4, 1, w); onHip(c, r, 'L', hold(T, 0.75, 3.45, 0.45, 0.5), k); flat(c, h, 'L', 0.16, 0.12); h.flash = u > 0.62 && u < 0.67; head(c, h, -0.15 * w, -0.2 * w); }),

  // ---- KAREN ----
  dustHands: mv(2.7, { who: ['karen'], sit: true, smile: 0.35 }, (c, r, T, h, k) => {      // three brisk brushes, one hand past the other, then opened out: done
    const w = hold(T, 0.42, 2.0, 0.42, 0.5), b = clamp((T - 0.45) / 0.42, 0, 3.6), s = -Math.cos(b * Math.PI) * 0.05 * k, y = r.height * 0.7, z = front(r, 0, y) + 0.17 * k, open = sm(1.95, 2.2, T) * (1 - sm(2.3, 2.7, T));
    arm(r, 'L', 0.3, -0.7, 0.55, -0.35 + 0.8 * open, 0.35, 0.9, hold(T, 0.4, 2.3, 0.4, 0.4)); arm(r, 'R', 0.3, -0.7, 0.55, -0.35 + 0.8 * open, 0.35, 0.9, hold(T, 0.4, 2.3, 0.4, 0.4));
    palms(c, r, w, y, z, s, 0.004 * k + 0.012 * k * Math.abs(Math.cos(b * Math.PI)), k); flat(c, h, 'L', 0.03); flat(c, h, 'R', 0.03); if (beat(h, T, [0.62, 1.04, 1.46])) sfx('scrub', c.headPos(_h), 0.16);
    chestTurn(r, _X, 0.06 * w); head(c, h, 0, 0.28 * w - 0.12 * open + 0.1 * Math.sin(Math.PI * sm(2.1, 2.5, T)), 0.05 * open); }),
  dustCheck: mv(5, { who: ['karen'], line: 'dust', lineP: 0.45, lineAt: 0.62 }, (c, r, T, h, k) => {      // a finger along the side, up for a look, and the bit of dust rubbed off it
    const H = r.height, a = hold(T, 0.7, 1.75, 0.6, 0.55), b = hold(T, 2.3, 3.8, 0.55, 0.6), s = sm(0.75, 1.7, T), e = eye(r), ez = e.z, ey = e.y;
    touch(c, 'R', Math.max(a, b), 'chest', 'tips').at((-0.24 + 0.34 * s) * (1 - b) * k - 0.05 * k * b, (H * 0.56) * (1 - b) + (ey - 0.09 * k) * b, (front(r, 0, H * 0.6) + 0.34 * k) * (1 - b) + (ez + 0.24 * k) * b).al(0.25 * (1 - b) + 0.12 * b, -0.55 * (1 - b) + 0.9 * b, 0.8 * (1 - b) + 0.25 * b).th(0.9 * (1 - b) - 0.75 * b, 0.1, -0.15 - 0.4 * b).po(-0.7, -0.7, -0.1);
    const ru = b * (0.5 + 0.5 * Math.sin(T * 15)) * hold(T, 2.8, 3.6, 0.2, 0.2); fing(c, h, 'R', 0.05 + 0.3 * ru + 0.12 * b, 0.85 - 0.2 * b, 1.1, 1.15, 0.45 + 0.1 * ru, 14, 0.35 * b);
    onHip(c, r, 'L', hold(T, 2.2, 4.3, 0.5, 0.5), k); chestTurn(r, _X, 0.16 * a); chestTurn(r, _Y, 0.12 * a * (s - 0.5) * 2); head(c, h, 0.16 * a * (s * 2 - 1), 0.34 * a + 0.12 * b, 0.1 * b - 0.07 * b * Math.sin(T * 5) * hold(T, 3, 3.7, 0.2, 0.2)); }),
  survey: mv(5.4, { who: ['karen'], line: 'survey', lineP: 0.35, lineAt: 0.7 }, (c, r, T, h, k) => {      // hands on hips, the whole room looked over, and a nod
    const w = hold(T, 0.6, 4.7, 0.6, 0.6), wl = hold(T, 0.75, 4.6, 0.6, 0.6), y = Math.sin(sm(0.8, 3.7, T) * TAU * 0.75 + 0.2) * 0.62 * w; onHip(c, r, 'R', w, k); onHip(c, r, 'L', wl, k); flat(c, h, 'L', 0.2, 0.05); flat(c, h, 'R', 0.2, 0.05);
    chestTurn(r, _X, -0.05 * w); chestTurn(r, _Y, y * 0.3); hips(r, 0.03 * w, 0.012 * w); head(c, h, y, 0.05 * w + 0.13 * Math.sin(Math.PI * sm(4.0, 4.5, T)), 0.04 * w); const tp = hold(T, 2, 3.6, 0.2, 0.2); feet(c, 0, -0.24 * tp * Math.max(0, Math.sin(T * 13))); }),
  lint: mv(3.4, { who: ['karen'], sit: true }, (c, r, T, h, k) => {      // a bit of fluff off her sleeve, and flicked away
    const w = hold(T, 0.5, 2.7, 0.5, 0.5), p = hold(T, 1.0, 1.5, 0.45, 0.45), f = hold(T, 2.25, 2.45, 0.3, 0.35), la = r.parts.lArmL.def, ax = r.handAxes && r.handAxes.lArmL;
    arm(r, 'L', 0.28, -0.9, 0.42, -0.55, 0.16, 0.85, w); palm(r, 'L', -0.2, -1, 0, w); fing(c, h, 'L', 0.25, 0.3, 0.33, 0.36, 0.25);
    arm(r, 'R', 0.42, -0.72, 0.55, -0.1 + 0.75 * f, 0.55, 0.85, w); wrist(r, 'R', 0.3 * p - 0.5 * f, 0);
    if (ax) { _c.copy(la.a).lerp(ax.wrist, 0.42); const d = 0.03 * Math.sin(T * 11) * p * k; touch(c, 'R', p, 'lArmL', 'tips').at(_c.x + d, _c.y + 0.045 * k, _c.z + 0.02 * k).al(0.55, -0.72, 0.35).th(0.2, 0.3, 0.6).po(-0.8, -0.3, 0.3); }
    const pi = hold(T, 1.1, 2.15, 0.2, 0.08); fing(c, h, 'R', 0.2 + 0.3 * pi, 0.3 + 0.2 * pi, 0.5, 0.55, 0.3 + 0.25 * pi, 26, 0.4 * pi); head(c, h, 0.32 * p + 0.1 * w - 0.35 * f, 0.36 * p + 0.16 * w * (1 - p), 0.06 * p); chestTurn(r, _Y, 0.08 * p); }),

  // ---- PAUL ----
  priceUp: mv(5.2, { who: ['paul'], prop: 'mugE', line: 'price', lineP: 0.7, lineAt: 0.62 }, (c, r, T, h, k) => {      // the mug held up, turned over to see what's on the bottom, and how much?!
    const w = hold(T, 0.55, 4.5, 0.55, 0.55), o = hold(T, 1.55, 3.3, 0.5, 0.5), wow = hold(T, 2.7, 3.2, 0.25, 0.35);
    arm(r, 'R', 0.3 - 0.05 * o, -0.72 + 0.34 * o, 0.62 + 0.25 * o, -0.62 - 0.25 * o, 0.42 - 0.24 * o, 0.68 - 0.25 * o, w); h.tilt = -2.0 * o; arm(r, 'L', 0.28, -0.8, 0.5, -0.5, 0.25, 0.8, hold(T, 1.0, 3.6, 0.5, 0.5)); palm(r, 'L', -0.2, 0.9, 0.1, hold(T, 1.0, 3.6, 0.5, 0.5)); fing(c, h, 'L', 0.1, 0.12, 0.15, 0.18, 0.1);
    chestTurn(r, _X, 0.05 * o - 0.09 * wow); head(c, h, 0.02, 0.24 * w - 0.02 * o - 0.16 * wow, 0.1 * o * (1 - wow)); }),
  sizeUp: mv(4.8, { who: ['paul'], line: 'measure', lineP: 0.55, lineAt: 0.6 }, (c, r, T, h, k) => {      // how wide it is between his hands, then kept, and held up against the gap over there
    const w = hold(T, 0.6, 4.1, 0.6, 0.5), g0 = 0.2 + 0.07 * (1 - sm(0.7, 1.1, T)) + 0.016 * Math.sin(T * 8) * hold(T, 0.9, 1.5, 0.2, 0.2), over = hold(T, 2.5, 3.6, 0.6, 0.5), H = r.height, z = front(r, 0, H * 0.7) + 0.27 * k;
    for (const sd of ['L', 'R']) touch(c, sd, w, 'chest', 'palm').at(G[sd] * g0 * k, H * (0.71 + 0.05 * over), z + 0.05 * k * over).al(0, 0.12, 1).th(0, 1, -0.12).po(G[sd] * 0.7, -0.75, -0.1);
    flat(c, h, 'L', 0.04, 0.02); flat(c, h, 'R', 0.04, 0.02); chestTurn(r, _Y, 0.42 * over); hips(r, 0, 0.012 * over); head(c, h, 0.12 * over, 0.24 * w - 0.22 * over + 0.12 * Math.sin(Math.PI * sm(3.3, 3.8, T)), 0.13 * hold(T, 1.0, 2.3, 0.3, 0.3)); }),
  hitch: mv(2.3, { who: ['paul'] }, (c, r, T, h, k) => {      // hold of his trousers, a dip at the knees, up they come, and that's better
    const w = hold(T, 0.5, 1.6, 0.45, 0.45), up = sm(0.85, 1.15, T), dip = Math.sin(Math.PI * sm(0.45, 1.0, T)), H = r.height, y = H * 0.565 + 0.028 * k * up;
    for (const sd of ['L', 'R']) { const g = G[sd]; touch(c, sd, w, 'pelvis', 'palm').at(g * (side(r, H * 0.57) - 0.008), y, 0.045 * k).al(-g * 0.25, -0.85, 0.45).th(-g * 0.15, 0.4, 0.9).po(g * 0.9, 0.1, -0.35); fing(c, h, sd, 0.35 * w + 0.15, 0.4 * w + 0.15, 0.45 * w + 0.15, 0.5 * w + 0.15, 0.3); }
    hips(r, 0.035 * Math.sin(Math.PI * 2 * sm(0.9, 1.5, T)), 0.014 * Math.sin(Math.PI * 2 * sm(0.9, 1.5, T)), 0, 0.045 * k * dip); chestTurn(r, _X, 0.07 * dip - 0.07 * hold(T, 1.25, 1.6, 0.25, 0.4)); head(c, h, 0, 0.16 * dip - 0.08 * hold(T, 1.3, 1.6, 0.2, 0.4)); }),
  thumbUp: mv(2.2, { who: ['paul', 'lisa'], sit: true, smile: 0.7 }, (c, r, T, h, k) => {      // thumb up, with a bit of a push and a nod
    const w = inn(T, 2.2, 0, 0.45, 0.5), l = inn(T, 2.2, 0.08, 0.45, 0.5), p = Math.sin(Math.PI * sm(0.5, 0.85, T)) * 1, sd = c.stick && c.stick.mode === 'hand' ? 'L' : 'R'; arm(r, sd, 0.24, -0.78, 0.5 + 0.12 * p, 0.02, 0.5, 0.85, w, l); palm(r, sd, -1, 0.05, 0, clamp(l, 0, 1)); wrist(r, sd, -0.12 * l, 0.22 * l * (1 - 0.5 * p));
    fing(c, h, sd, 1.42 * l, 1.46 * l, 1.48 * l, 1.5 * l, -0.2 * l, 18); chestTurn(r, _X, 0.03 * p); head(c, h, 0, 0.16 * p - 0.05 * w, 0.06 * w); }),
  wallTap: mv(5.6, { who: ['paul'], line: 'wall', lineP: 0.85, lineAt: 0.72, need: (c, H, h) => !!c.mvWall }, (c, r, T, h, k) => {      // a hand flat on it, an ear in, three knocks; along a bit, three more; and he knows what it is
    const W = h.wall || c.mvWall; if (!W) return; const H = r.height, x = W.nz, z = -W.nx, al = sm(2.35, 2.8, T), fl = r.rootFloor(), wl = hold(T, 0.6, 4.2, 0.55, 0.5), wr = hold(T, 0.75, 3.75, 0.5, 0.5);      // (x, z: along the wall, to his right... his left's the other way)
    const kn = (t0) => { let b = 0; for (let i = 0; i < 3; i++) { const q = (T - t0 - i * 0.24) / 0.24; if (q > 0 && q < 1) b = Math.max(b, Math.sin(Math.PI * q) ** 2); } return b; }, off = 0.055 * k * (1 - Math.max(kn(1.05), kn(2.95))) + 0.002, sh = H * 0.8;
    const lx = 0.2 * k + 0.03 * k * al, rx = (-0.02 - 0.2 * al) * k, put = (s, o, y, S) => S.at(W.x - x * s + W.nx * o, fl + y, W.z - z * s + W.nz * o);      // (s: to his left along it, o: out from it)
    put(lx, 0.002, sh * 0.99, touch(c, 'L', wl, null, 'palm')).al(-x * 0.25, 0.97, -z * 0.25).th(x * 0.97, 0.25, z * 0.97).po(-x * 0.75 + W.nx * 0.3, -0.75, -z * 0.75 + W.nz * 0.3); flat(c, h, 'L', 0.03, 0.02);
    put(rx, off, sh * 0.985, touch(c, 'R', wr, null, 'knuckles')).al(-W.nx * 0.97 - x * 0.1, 0.22, -W.nz * 0.97 - z * 0.1).th(-x, 0.25, -z).po(x * 0.75, -0.8, z * 0.75); fing(c, h, 'R', 1.4 * wr, 1.4 * wr, 1.4 * wr, 1.42 * wr, 0.7 * wr, 18);
    if (beat(h, T, [1.17, 1.41, 1.65, 3.07, 3.31, 3.55])) sfx('tap', c.headPos(_h), 0.5);
    const lis = hold(T, 0.95, 3.8, 0.4, 0.4); chestTurn(r, _X, 0.1 * lis); chestTurn(r, _Y, 0.1 * lis); head(c, h, 0.55 * lis - 0.3 * hold(T, 4.4, 5, 0.3, 0.3), 0.02 + 0.14 * Math.sin(Math.PI * sm(4.3, 4.8, T)), -0.16 * lis); }),

  // ---- JIMMY ----
  airPad: mv(6, { who: ['jimmy'], sit: true, smile: 0.4, line: 'pad', lineP: 0.4, lineAt: 0.78 }, (c, r, T, h, k) => {      // a pad that isn't there: thumbs going, leaning into the corners, and he's won it
    const w = hold(T, 0.5, 4.3, 0.5, 0.35), H = r.height, le = (Math.sin(T * 2.1) + 0.6 * Math.sin(T * 3.3 + 1)) * 0.5 * w, z = front(r, 0, H * 0.62) + 0.2 * k, jx = 0.004 * Math.sin(T * 19) * w, win = hold(T, 4.65, 5.2, 0.25, 0.5), t1 = 0.35 + 0.3 * Math.sin(T * 17), t2 = 0.35 + 0.3 * Math.sin(T * 13 + 2);
    for (const sd of ['L', 'R']) { const g = G[sd]; touch(c, sd, sd === 'R' ? w * (1 - win) : w * (1 - 0.5 * win), 'chest', 'palm').at((g * 0.085 - 0.05 * le) * k, H * 0.635 + (-g * 0.035 * le + jx) * k, z + 0.03 * k * Math.sin(T * 1.7)).al(-g * 0.42, 0.25, 0.87).th(-g * 0.35, 0.9, -0.2).po(g * 0.6, -0.8, -0.1); }
    fing(c, h, 'L', 0.5 * w, 0.95 * w, 1.02 * w, 1.08 * w, t1 * w, 30); { const v = w * (1 - win); fing(c, h, 'R', 0.5 * v + 1.42 * win, 0.95 * v + 1.45 * win, 1.02 * v + 1.47 * win, 1.08 * v + 1.5 * win, t2 * v + 0.8 * win, 30); }
    arm(r, 'R', 0.42, -0.62 + 0.25 * Math.sin(Math.PI * sm(4.35, 4.75, T)), 0.45, 0.05, 1, 0.3, win); chestTurn(r, _Z, -0.13 * le); chestTurn(r, _X, 0.1 * w - 0.12 * win); chestTurn(r, _Y, 0.12 * le); head(c, h, 0.05 * le, 0.2 * w - 0.32 * win, -0.12 * le); if (!c.seated) { hips(r, 0, 0.018 * le, 0, 0.03 * k * w * (1 - win)); const j = 0.4 * win; feet(c, j, j); } }),
  ceiling: mv(4.4, { who: ['jimmy'], line: 'tall', lineP: 0.5, lineAt: 0.65 }, (c, r, T, h, k) => {      // flat hand on his head, straight up from there to see how much room there is
    const H = r.height, a = hold(T, 0.9, 1.4, 0.6, 0.3), b = hold(T, 1.95, 2.9, 0.4, 0.55), w = hold(T, 0.95, 3.1, 0.45, 0.45), up = sm(1.45, 1.95, T) - 0.12 * Math.sin(Math.PI * sm(2.0, 2.5, T));
    raise(r, 'R', hold(T, 0.65, 3.3, 0.6, 0.65)); touch(c, 'R', w, 'chest', 'palm').at(-0.01 - 0.07 * k * up, H + 0.012 + 0.21 * k * up, r.parts.head.def.a.z + 0.02 + 0.03 * k * up).al(0.9, 0.05, 0.3).th(0.3, 0, -0.9).po(-0.9, 0.35, 0.3); flat(c, h, 'R', 0.05);
    chestTurn(r, _Z, 0.07 * b); head(c, h, 0.05 * b, 0.06 * a - 0.36 * b, 0.05 * a); hips(r, 0, 0, 0, -0.012 * b); const f = 0.35 * hold(T, 1.95, 2.6, 0.3, 0.3); feet(c, f, f); r.bob += 0.05 * Math.sin(f); }),
  floss: mv(5, { who: ['jimmy'], smile: 0.8, line: 'floss', lineP: 0.5, lineAt: 0.8 }, (c, r, T, h, k) => {      // straight arms from side to side, one in front and one behind, the hips going the other way
    const w = hold(T, 0.45, 4.2, 0.45, 0.45), p = (T - 0.3) * Math.PI / 0.36, s = Math.sin(p), f = Math.sin(p / 2 + 0.4) > 0 ? 1 : -1;
    for (const sd of ['L', 'R']) { const g = G[sd]; arm(r, sd, g * 0.62 * s + 0.12, -0.85, 0.3 * (g * f) * Math.abs(s) + 0.1, g * 0.7 * s + 0.08, -0.8, 0.34 * (g * f) * Math.abs(s) + 0.14, w); fing(c, h, sd, 1.35 * w, 1.38 * w, 1.4 * w, 1.42 * w, 0.7 * w); }
    hips(r, 0.1 * s * w, -0.055 * k * s * w, 0, (0.018 + 0.02 * Math.abs(Math.cos(p))) * k * w); chestTurn(r, _Z, -0.05 * s * w); head(c, h, 0, 0.05 * w, 0.05 * s * w); }),
  headCount: mv(4.6, { who: ['jimmy'], line: 'count', lineP: 0.6, lineAt: 0.8, need: (c, H) => inFront(c, H, 6, 1.0).length >= 3, start(c, h, H) { h.L = inFront(c, H, 6, 1.0).slice(0, 5); h.L.sort((a, b) => b.a - a.a); } }, (c, r, T, h, k) => {      // everybody here? One, two, three...
    const n = h.L.length, w = inn(T, 4.6, 0, 0.5, 0.6), l = inn(T, 4.6, 0.08, 0.5, 0.6), t0 = 0.65, st = 3.0 / n, i = clamp(Math.floor((T - t0) / st), 0, n - 1), q = clamp((T - t0) / st - i, 0, 1), a0 = h.L[Math.max(0, i - 1)].a, a1 = h.L[i].a, a = a0 + (a1 - a0) * sm(0, 0.45, q), b = Math.sin(Math.PI * sm(0.4, 0.8, q)) * (T > t0 && T < t0 + 3 ? 1 : 0);
    const ux = Math.sin(a), uz = Math.cos(a); arm(r, 'R', -ux * 0.9 + 0.25, -0.5, uz, -ux, 0.02 - 0.16 * b, uz * 1.0, w, l); palm(r, 'R', -0.4, -1, 0, clamp(l, 0, 1)); wrist(r, 'R', 0.22 * b - 0.08, 0); fing(c, h, 'R', 0.02, 1.25 * l, 1.38 * l, 1.42 * l, 0.8 * l, 18); chestTurn(r, _Y, a * 0.3 * w); head(c, h, a * 0.75 * w, 0.04 * w + 0.09 * b, 0.03); h.talk = T > t0 && T < t0 + 3 && b > 0.2; }),
  neckRoll: mv(4.4, { who: ['jimmy', 'tommy'], sit: true }, (c, r, T, h, k) => {      // a hand on the back of his neck and the head rolled round
    const w = hold(T, 1.0, 3.25, 0.45, 0.45), H = r.height, sh = r.parts.uArmR.def.a, p = sm(0.9, 3.4, T) * TAU, on = hold(T, 1.0, 3.3, 0.3, 0.3), ru = 0.012 * Math.sin(T * 6) * w;
    touch(c, 'R', w, 'chest', 'palm').at(-0.012, sh.y + 0.055 * k + ru, sh.z - 0.055 * k).al(0.86, 0.12, -0.35).th(0.25, -0.75, -0.5).po(-1, 0.3, 0.3); fing(c, h, 'R', 0.28, 0.3, 0.32, 0.34, 0.15); raise(r, 'R', hold(T, 0.7, 3.5, 0.65, 0.65), 1);
    head(c, h, 0.16 * Math.sin(p * 0.5) * on, 0.2 * Math.cos(p) * on + 0.06 * on, 0.3 * Math.sin(p) * on); chestTurn(r, _Z, -0.03 * Math.sin(p) * on); }),

  // ---- NAN ----
  clasp: mv(4.6, { who: ['joan'], sit: true, smile: 0.95, line: 'lovely', lineP: 0.6, lineAt: 0.25 }, (c, r, T, h, k) => {      // her hands together at the lot of you
    const w = hold(T, 0.55, 3.8, 0.5, 0.55), H = r.height, y = H * 0.735, z = front(r, 0, y) + 0.075 * k, sq = 0.5 + 0.5 * Math.sin(T * 3.4), sw = Math.sin(T * 1.7) * w; palms(c, r, w, y, z, 0, 0.006 * k, k, 0.8); for (const sd of ['L', 'R']) fing(c, h, sd, 0.3 + 0.12 * sq, 0.32 + 0.12 * sq, 0.34 + 0.12 * sq, 0.36 + 0.12 * sq, 0.25);
    chestTurn(r, _Z, 0.045 * sw); hips(r, 0, 0.012 * sw); chestTurn(r, _X, -0.03 * w); head(c, h, 0.35 * Math.sin(T * 1.15) * w, -0.03 * w, 0.14 * w); }),
  patHair: mv(3.2, { who: ['joan', 'karen'], sit: true, smile: 0.3 }, (c, r, T, h, k) => {      // both sides patted into place
    const e = eye(r), ez = e.z, ey = e.y, w = hold(T, 0.9, 2.05, 0.45, 0.45), wl = hold(T, 1.0, 1.95, 0.45, 0.45), p = Math.max(0, Math.sin(T * 11)) * hold(T, 0.8, 2, 0.1, 0.1);
    for (const sd of ['L', 'R']) { const g = G[sd]; raise(r, sd, hold(T, sd === 'R' ? 0.58 : 0.68, 2.25, 0.58, 0.6)); palm(r, sd, -1, 0, 0.2, w); touch(c, sd, sd === 'R' ? w : wl, 'head', 'palm').at(g * (headWide(r, sd) + 0.004 + 0.02 * k * (sd === 'R' ? p : Math.max(0, 0.6 - p) * hold(T, 0.85, 2, 0.1, 0.1))), ey + 0.03 * k, ez - 0.13 * k).al(-g * 0.1, 0.86, -0.42).th(0, -0.42, -0.86).po(g * 0.6, -0.8, 0.5); fing(c, h, sd, 0.22, 0.24, 0.27, 0.3, 0.1); }
    head(c, h, 0.12 * Math.sin(T * 2.4) * w, 0.05 * w, 0.06 * Math.sin(T * 2.4 + 0.6) * w); }),
  conduct: mv(6, { who: ['joan'], sit: true, smile: 0.7, line: 'conduct', lineP: 0.3, lineAt: 0.15 }, (c, r, T, h, k) => {      // the carols, conducted with one finger: one, two, three, four
    const w = inn(T, 6, 0, 0.5, 0.6), l = inn(T, 6, 0.08, 0.5, 0.6), b = T * TAU * 0.8, x = Math.sin(b * 0.5), y = Math.cos(b), xl = Math.sin(b * 0.5 - 0.5), yl = Math.cos(b - 0.7), sw = Math.sin(b * 0.5 - 0.3) * w;
    arm(r, 'R', 0.34 + 0.08 * x, -0.68 + 0.09 * y, 0.6, 0.12 + 0.32 * x, 0.55 + 0.28 * y, 0.85, w, l); palm(r, 'R', -0.45, -0.85, 0, clamp(l, 0, 1)); wrist(r, 'R', -0.28 * (yl - y) - 0.1, 0.35 * (xl - x)); fing(c, h, 'R', 0.08, 0.9 * l, 1.15 * l, 1.25 * l, 0.6 * l);
    chestTurn(r, _Z, 0.05 * sw); if (!c.seated) hips(r, 0, 0.014 * sw); head(c, h, 0.08 * sw, 0.06 * Math.cos(b) * w, 0.09 * sw); }),
  blowKiss: mv(2.5, { who: ['joan', 'lisa', 'sophie'], sit: true, smile: 0.7, start(c, h, H) { aimAt(c, h, H); } }, (c, r, T, h, k) => {      // the fingers to her lips, and away it goes, off her hand
    const e = eye(r), ez = e.z, ey = e.y, a = hold(T, 0.55, 0.95, 0.5, 0.22), w = inn(T, 2.5, 0, 0.5, 0.6), o = hold(T, 1.25, 1.75, 0.28, 0.5), x = -Math.sin(h.a || 0), z = Math.cos(h.a || 0); if (h.see) look(c, h.see);
    arm(r, 'R', 0.28 + 0.3 * x * o, -0.45 + 0.2 * o, 0.7, -0.35 * (1 - o) + (0.05 + 0.6 * x) * o, 0.8 - 0.45 * o, 0.35 + 0.65 * o * z, w); palm(r, 'R', -0.1, 0.75, -0.3, o); wrist(r, 'R', 0.35 * a - 0.45 * o, 0);
    touch(c, 'R', a, 'head', 'tips').at(-0.004, ey - 0.078 * k, ez + 0.026 * k).al(0.42, 0.75, -0.42).th(-0.35, 0.55, 0.6).po(-0.6, -0.75, 0.2); fing(c, h, 'R', 0.2 * (1 - o) + 0.02, 0.2 * (1 - o) + 0.03, 0.24 * (1 - o) + 0.04, 0.28 * (1 - o) + 0.06, 0.15); if (beat(h, T, [0.98])) sfx('kiss', c.headPos(_h), 0.5);
    chestTurn(r, _X, 0.07 * o); chestTurn(r, _Y, 0.2 * (h.a || 0) * o); head(c, h, 0, 0.09 * a - 0.08 * o, 0.1 * o); }),
  patArm: mv(3.6, { who: ['joan', 'lisa'], smile: 0.8, pair: 0.6, line: 'pat', lineP: 0.7, lineAt: 0.2, start(c, h) { h.o = c.mvO; }, need: (c) => !!c.mvO }, (c, r, T, h, k) => {      // a hand on their arm: pat, pat, pat, and left there a moment
    const o = h.o; if (!o || !o.rag.mesh || o.down) return; const w = hold(T, 0.6, 2.7, 0.6, 0.6), R = o.rag, ps = Math.max(0, Math.sin((T - 0.65) * TAU * 2.1)) * hold(T, 0.7, 1.95, 0.05, 0.05);
    // the near side of whichever arm's across from her right hand (their left, facing her), just above the elbow
    const od = partAt(R, 'uArmL', _P0, _Q0), ua = R.parts.uArmL.def; _w.copy(ua.a).lerp(R.parts.lArmL.def.a, 0.72).sub(od).applyQuaternion(_Q0).add(_P0); const dx = r.root.x - _w.x, dz = r.root.z - _w.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, sx = Math.cos(R.yaw), sz = -Math.sin(R.yaw);      // (u: from there to her; s: out to their left)
    const nx = ux * 0.45 + sx * 0.8, nz = uz * 0.45 + sz * 0.8, nl = Math.hypot(nx, nz) || 1, out = (0.05 + 0.035 * ps) * R.height / 1.68, S = touch(c, 'R', w, null, 'palm').at(_w.x + nx / nl * out, _w.y, _w.z + nz / nl * out);
    S.al(-ux * 0.9 - nx / nl * 0.1, 0.38, -uz * 0.9 - nz / nl * 0.1); S.th(ux * 0.38, 0.9, uz * 0.38); { const rx = -Math.cos(r.yaw), rz = Math.sin(r.yaw); S.po(rx * 0.7, -0.75, rz * 0.7); } fing(c, h, 'R', 0.18, 0.2, 0.22, 0.25, 0.12);
    chestTurn(r, _X, 0.1 * w); chestTurn(r, _Y, 0.14 * w); head(c, h, 0, -0.04 * w + 0.05 * Math.sin(T * 5) * hold(T, 1.6, 2.6, 0.2, 0.2), 0.11 * w); if (T < 3) look(c, R.pos('head', _h)); }),
  patted: mv(3, { smile: 0.8, pair: 0 }, (c, r, T, h, k) => { const w = hold(T, 0.9, 2.2, 0.4, 0.5); if (h.o && T < 2.6) look(c, h.o.headPos(_h)); chestTurn(r, _Z, -0.03 * w); head(c, h, 0, 0.1 * w, 0.1 * w); }),      // (whoever's being fussed over)
  offerChoc: mv(4.4, { who: ['joan'], prop: 'choc', pair: 0.72, smile: 0.8, line: 'offer', lineP: 0.85, lineAt: 0.12, start(c, h) { h.o = c.mvO; }, need: (c) => !!c.mvO }, (c, r, T, h, k) => {      // here, have one of these
    const w = inn(T, 4.4, 0, 0.55, 0.6), l = inn(T, 4.4, 0.08, 0.55, 0.6), gone = T > 2.35; arm(r, 'R', 0.12, -0.45, 0.85, -0.02, 0.12 + 0.03 * Math.sin(T * 5), 1, w * (1 - 0.6 * sm(2.5, 3, T)), l * (1 - 0.6 * sm(2.5, 3, T))); h.hide = gone; if (h.o && T < 4) look(c, h.o.headPos(_h));
    chestTurn(r, _X, 0.08 * w); head(c, h, 0, -0.03 + 0.1 * Math.sin(Math.PI * sm(1.0, 1.4, T)) + 0.1 * Math.sin(Math.PI * sm(2.7, 3.2, T)), 0.1 * w); }),
  takeChoc: mv(6.4, { prop: 'choc', pair: 0, smile: 0.6, line: 'takeChoc', lineP: 0.7, lineAt: 0.86 }, (c, r, T, h, k) => {      // (and whoever it's for: a look, a hand out for it, and in it goes)
    const n = h.o, a = hold(T, 2.2, 2.45, 0.7, 0.45), m = hold(T, 3.5, 4.2, 0.55, 0.5), g = n && n.props && n.props.choc, w = hold(T, 1.6, 4.6, 0.6, 0.6); h.hide = T < 2.35 || T > 3.95;
    const b = sm(2.55, 3.05, T), e = eye(r); arm(r, 'R', 0.2 + 0.1 * b, -0.55 - 0.3 * b, 0.85 - 0.5 * b, 0.05 - 0.4 * b, 0.2 + 0.45 * b, 0.95 - 0.2 * b, w);      // (drawn in to their own chest with it, elbow down, and up from there: not past whoever gave it to them)
    if (m > 0.001) { touch(c, 'R', m, 'head', 'tips').at(-0.006, e.y - 0.08 * k, e.z + 0.03 * k).al(0.45, 0.72, -0.4).th(-0.35, 0.5, 0.65).po(-0.65, -0.75, 0.2); fing(c, h, 'R', 0.3, 0.34, 0.38, 0.42, 0.3); } else if (g && a > 0.001 && n.habit && n.habit.kind === 'offerChoc') { const s = Math.sin(r.yaw), co = Math.cos(r.yaw); touch(c, 'R', a, null, 'tips').at(g.position.x, g.position.y + 0.02 * k, g.position.z).al(s * 0.85, -0.35, co * 0.85).th(co * 0.8, 0.5, -s * 0.8).po(-co * 0.7, -0.75, s * 0.7); }
    if (n && T < 1.5) look(c, n.headPos(_h)); else if (n && T > 4.9 && T < 6) look(c, n.headPos(_h)); h.chew = T > 4.0; head(c, h, 0, 0.22 * a + 0.03 * m + (T > 4.4 ? 0.05 * Math.sin(T * 8) * hold(T, 4.7, 5.6, 0.2, 0.3) : 0), 0.04 * w); }),
  // ---- SOPHIE ----
  hairFlick: mv(2.4, { who: ['sophie', 'charli'], sit: true, smile: 0.3 }, (c, r, T, h, k) => {      // in under it at the side, lifted off her shoulder and let go, and a shake
    const e = eye(r), ez = e.z, ey = e.y, a = hold(T, 0.6, 0.85, 0.42, 0.3), o = hold(T, 1.1, 1.4, 0.3, 0.6), hw = headWide(r, 'R'), s = Math.sin(Math.PI * 2 * sm(1.0, 1.75, T));
    touch(c, 'R', a, 'head', 'tips').at(-(hw + 0.012), ey - 0.075 * k, ez - 0.13 * k).al(0.25, 0.35, -0.9).th(0.1, 0.9, 0.38).po(-0.8, -0.3, 0.5); arm(r, 'R', 0.62, 0.02 + 0.2 * o, 0.42 - 0.25 * o, 0.1 + 0.65 * o, 0.85 - 0.35 * o, 0.0 - 0.25 * o, hold(T, 0.5, 1.4, 0.45, 0.65)); wrist(r, 'R', -0.6 * o, 0);
    fing(c, h, 'R', 0.18 * a, 0.22 * a, 0.26 * a, 0.3 * a, 0.15); chestTurn(r, _Y, -0.06 * o); head(c, h, 0.16 * a - 0.24 * o + 0.12 * s, -0.1 * o + 0.04 * a, 0.16 * a - 0.14 * o + 0.06 * s); }),
  nails: mv(5, { who: ['sophie'], sit: true, line: 'nails', lineP: 0.4, lineAt: 0.65 }, (c, r, T, h, k) => {      // held out to see, turned over with the fingers curled, a rub, and they'll do
    const w = inn(T, 5, 0, 0.55, 0.6), l = inn(T, 5, 0.08, 0.55, 0.6), tn = hold(T, 2.0, 3.2, 0.35, 0.4), nr = hold(T, 2.1, 3.9, 0.5, 0.5);
    arm(r, 'L', 0.12, -0.42 - 0.2 * nr, 0.8, -0.28, 0.42 + 0.3 * nr, 0.85 - 0.25 * nr, w, l); palm(r, 'L', -0.1 * (1 - tn), 0.05 - 0.1 * tn, 1 - 2.0 * tn, clamp(l, 0, 1)); wrist(r, 'L', -0.45 * l * (1 - tn) + 0.1 * tn, 0.15 * Math.sin(T * 2.6) * l);
    const f = 0.02 + 0.6 * tn, sp = 0.05 * Math.sin(T * 4) * (1 - tn); fing(c, h, 'L', f + sp, f + 0.02, f + 0.03 - sp, f + 0.05 - sp, 0.05 + 0.35 * tn, 12); arm(r, 'R', 0.2, -0.95, 0.3, -0.9, 0.12, 0.55, hold(T, 0.8, 4, 0.6, 0.6)); head(c, h, 0.14 * w, 0.16 * w, 0.13 * w * Math.cos(T * 1.3)); chestTurn(r, _Y, 0.05 * w); }),
  shimmy: mv(6, { who: ['sophie', 'charli'], smile: 0.9, line: 'dance', lineP: 0.4, lineAt: 0.3 }, (c, r, T, h, k) => {      // a little dance: the knees, the hips, the shoulders, and an arm up for the good bit
    const w = hold(T, 0.6, 5.0, 0.55, 0.6), b = T * TAU * 0.98, s = Math.sin(b), q = Math.abs(Math.cos(b)), up = hold(T, 2.7, 4.6, 0.45, 0.5), sh = Math.sin(b * 2), sl = Math.sin(b - 0.6), n = Math.sin(b * 0.5);
    arm(r, 'L', 0.42 + 0.1 * s, -0.78, 0.4, -0.12 + 0.25 * sl, 0.42 + 0.14 * q, 0.85, w); arm(r, 'R', 0.42 - 0.1 * s + 0.12 * up, -0.78 + 1.35 * up, 0.4 - 0.05 * up, -0.12 - 0.25 * sl * (1 - up) + 0.2 * up * n, 0.42 + 0.14 * q + 0.6 * up, 0.85 - 0.6 * up, w); palm(r, 'R', 0.2, 0, 1, up * w);
    fing(c, h, 'L', 0.35 * w, 0.42 * w, 0.48 * w, 0.52 * w, 0.25); fing(c, h, 'R', 0.35 * w * (1 - up), 0.42 * w + 0.3 * up, 0.48 * w + 0.32 * up, 0.52 * w + 0.32 * up, 0.25 + 0.2 * up); hips(r, -0.1 * s * w, 0.035 * k * s * w, 0, (0.03 * q + 0.006) * k * w); chestTurn(r, _Z, 0.07 * s * w); chestTurn(r, _Y, 0.14 * sh * w * (1 - 0.6 * up)); head(c, h, 0.1 * n * w, 0.04 * Math.cos(b * 2) * w - 0.08 * up, -0.09 * s * w); const f = 0.38 * w; feet(c, f * Math.max(0, -s), f * Math.max(0, s)); }),
  voiceNote: mv(6.4, { who: ['sophie', 'charli'], sit: true, prop: 'phone', smile: 0.4, line: 'voiceNote', lineP: 1, lineAt: 0.14 }, (c, r, T, h, k) => {      // the phone held flat under her chin like a slice of toast, a good long message, and send
    const w = inn(T, 6.4, 0, 0.5, 0.6), l = inn(T, 6.4, 0.08, 0.5, 0.6), nr = hold(T, 0.95, 4.7, 0.4, 0.45), g = Math.sin(T * 2.2) + 0.5 * Math.sin(T * 3.7); arm(r, 'R', 0.28, -0.7, 0.55, -0.35, 0.42 + 0.42 * nr, 0.85 - 0.25 * nr, w, l); arm(r, 'L', 0.35, -0.85, 0.35 + 0.08 * g * nr, 0.15 + 0.12 * g * nr, 0.15 + 0.22 * g * nr, 0.9, nr * 0.9); palm(r, 'L', -0.1, 0.8, 0.2, nr * 0.7);
    h.talk = nr > 0.8 && Math.sin(T * 1.9) > -0.75; h.flash = T > 5.0 && T < 5.12; head(c, h, 0.12 * g * nr, 0.12 * w + 0.16 * (1 - nr) * w - 0.02 * g * nr, 0.08 * Math.sin(T * 1.4) * nr); chestTurn(r, _Y, 0.05 * g * nr); }),
  whisper: mv(4.6, { who: ['sophie', 'charli'], pair: 0.6, line: 'whisper', lineP: 0.6, lineAt: 0.55, start(c, h) { h.o = c.mvO; }, need: (c) => !!c.mvO && ['sophie', 'charli'].includes(c.mvO.id) }, (c, r, T, h, k) => {      // a look round, a hand up by her mouth, and in close
    const w = hold(T, 1.0, 3.4, 0.55, 0.5), e = eye(r), ez = e.z, ey = e.y, g = 1, lk = hold(T, 0.25, 0.7, 0.25, 0.25); touch(c, 'L', w, 'head', 'palm').at(0.072 * k, ey - 0.07 * k, ez + 0.02 * k).al(-0.05, 0.92, 0.3).th(-0.35, 0.3, -0.9).po(0.75, -0.65, 0.15); flat(c, h, 'L', 0.1, 0.1);
    h.talk = w > 0.8 && T < 3.4; chestTurn(r, _X, 0.15 * w); chestTurn(r, _Y, -0.1 * w); head(c, h, -0.5 * lk - 0.12 * w, 0.02, -0.12 * w); if (h.o && T > 0.8 && T < 4.2) look(c, h.o.headPos(_h)); }),
  whispered: mv(5.6, { pair: 0, smile: 0.5 }, (c, r, T, h, k) => {      // (an ear bent to hear it, then: no!)
    const w = hold(T, 1.1, 3.1, 0.5, 0.4), gasp = hold(T, 3.45, 4.7, 0.3, 0.5), e = eye(r), ez = e.z, ey = e.y; touch(c, 'R', gasp, 'head', 'palm').at(-0.012, ey - 0.088 * k, ez + 0.03 * k).al(0.55, 0.72, -0.1).th(-0.3, 0.45, 0.8).po(-0.7, -0.7, 0.2); fing(c, h, 'R', 0.2, 0.22, 0.25, 0.28, 0.15);
    chestTurn(r, _X, 0.11 * w - 0.07 * gasp + 0.02 * Math.sin(T * 21) * hold(T, 4.0, 4.8, 0.2, 0.3)); head(c, h, 0.42 * w, 0.03 * w - 0.08 * gasp, -0.14 * w); if (h.o && T > 3.3 && T < 5.2) look(c, h.o.headPos(_h)); }),

  // ---- CHARLI ----
  photo: mv(6, { who: ['charli'], prop: 'phone', smile: 0.4, line: 'photo', lineP: 0.5, lineAt: 0.16 }, (c, r, T, h, k) => {      // the whole room, panned across, held still, click, and a look at it
    const w = inn(T, 6, 0, 0.55, 0.6), l = inn(T, 6, 0.08, 0.55, 0.6), up = hold(T, 0.95, 3.7, 0.5, 0.5), pan = (Math.cos(sm(1.0, 2.7, T) * Math.PI) * 0.42 - 0.0) * up; h.flash = T > 3.2 && T < 3.32; if (beat(h, T, [3.2])) sfx('shutter', c.headPos(_h), 0.35);
    arm(r, 'R', 0.2 - 0.12 * up, -0.72 + 0.4 * up, 0.6 + 0.2 * up, -0.38, 0.4 + 0.3 * up, 0.9, w, l); const P = c.props && c.props.phone, wl = hold(T, 1.0, 5.0, 0.6, 0.6);
    if (P && P.visible) { const s = Math.sin(r.yaw), co = Math.cos(r.yaw); touch(c, 'L', wl, null, 'tips').at(P.position.x + (co * 0.046) * k, P.position.y - 0.03 * k, P.position.z - (s * 0.046) * k).al(-co * 0.55 + s * 0.45, 0.7, s * 0.55 + co * 0.45).th(-s * 0.7, 0.3, -co * 0.7).po(co * 0.8, -0.75, -s * 0.8); } fing(c, h, 'L', 0.3 * wl, 0.36 * wl, 0.42 * wl, 0.46 * wl, 0.3 * wl);
    chestTurn(r, _Y, pan); hips(r, 0, 0.02 * pan); chestTurn(r, _X, -0.03 * up); head(c, h, pan * 0.25, 0.02 * up + 0.3 * (w - up), 0.07 * up * Math.cos(T * 1.7)); }),
  patDown: mv(4.4, { who: ['charli'], line: 'passport', lineP: 0.65, lineAt: 0.3 }, (c, r, T, h, k) => {      // passport? hips, then up a bit, then behind. ...Oh, there it is
    const H = r.height, a = hold(T, 0.45, 0.95, 0.4, 0.2), b = hold(T, 1.25, 1.7, 0.25, 0.25), d = hold(T, 2.05, 2.7, 0.3, 0.3), ph = hold(T, 3.15, 3.5, 0.3, 0.6), p1 = 0.022 * k * (0.5 + 0.5 * Math.cos((T - 0.45) * TAU * 3.4)), w = Math.max(a, b, d), y = a >= b && a >= d ? 0.55 : b >= d ? 0.665 : 0.545;
    h.py = h.py == null || T < 0.1 ? y : h.py + (y - h.py) * (1 - Math.exp(-h.dt * 13)); const bh = d, hy = H * h.py;
    for (const sd of ['L', 'R']) { const g = G[sd], sx = side(r, hy) + 0.005, fz = front(r, g * 0.09, hy) + 0.005, up = b * (1 - bh); touch(c, sd, hold(T, 0.45, 2.7, 0.4, 0.4), h.py > 0.62 ? 'chest' : 'pelvis', 'palm').at(g * (sx * (1 - up) + 0.085 * k * up + p1 * (1 - up)) * (1 - 0.35 * bh), hy, 0.02 * (1 - up) + (fz + p1) * up - 0.1 * k * bh).al(-g * (0.1 + 0.7 * up + 0.35 * bh), -0.85 + 0.75 * up, 0.35 - 0.2 * up - 0.45 * bh).th(-g * 0.05 * (1 - up), 0.35 + 0.6 * up, 0.9 * (1 - up)).po(g * 0.85, -0.35 + 0.1 * up, -0.35 - 0.2 * bh); flat(c, h, sd, 0.1); }
    chestTurn(r, _X, 0.05 * w - 0.05 * ph); chestTurn(r, _Y, 0.1 * Math.sin(T * 4) * w); head(c, h, 0.35 * Math.sin(T * 3.1) * hold(T, 0.4, 2.7, 0.3, 0.3), 0.26 * hold(T, 0.4, 2.6, 0.3, 0.4) - 0.16 * ph, 0.06 * ph); hips(r, 0.03 * Math.sin(T * 5) * w); touchHeart(c, r, ph, k); if (ph > 0) flat(c, h, 'R', 0.08); }),
  takeOff: mv(4.2, { who: ['charli'], line: 'plane', lineP: 0.75, lineAt: 0.1, smile: 0.5, sit: true }, (c, r, T, h, k) => {      // the plane: along the runway, up, and banking away
    const w = inn(T, 4.2, 0, 0.5, 0.65), l = inn(T, 4.2, 0.08, 0.5, 0.65), run = sm(0.6, 1.5, T), up = sm(1.35, 2.5, T), bk = sm(1.9, 2.7, T), x = 0.35 - 0.55 * run + 0.25 * up; arm(r, 'R', 0.3 + 0.1 * up - 0.2 * run + 0.35 * bk, -0.75 + 0.95 * up, 0.6, x * -1 + 0.55 * bk, 0.02 + 0.65 * up, 0.9, w, l); palm(r, 'R', -0.45 * bk, -1, -0.35 * up, clamp(l, 0, 1)); wrist(r, 'R', -0.12 - 0.35 * Math.sin(Math.PI * up), 0); flat(c, h, 'R', 0.03, 0.3);
    chestTurn(r, _Y, 0.12 * run - 0.2 * bk * w); chestTurn(r, _Z, 0.06 * bk * w); head(c, h, (0.18 * run - 0.4 * bk) * w, (0.2 * (1 - up) - 0.18 * up) * w, 0.12 * bk * w); h.talk = T > 0.6 && T < 2.4 && Math.sin(T * 6) > -0.6; }),
  lookOut: mv(4.6, { who: ['charli'] }, (c, r, T, h, k) => {      // a hand up to shade her eyes, up on her toes: where to next?
    const w = hold(T, 0.6, 3.7, 0.55, 0.6), e = eye(r), ez = e.z, ey = e.y, y = Math.sin(sm(0.7, 3.4, T) * TAU * 0.8) * 0.6 * w, f = 0.42 * hold(T, 1.3, 2.9, 0.4, 0.4); touch(c, 'R', w, 'head', 'tips').at(-0.012 * k, ey + 0.052 * k, ez + 0.022 * k).al(0.9, 0.12, 0.05).th(0.05, -0.28, -0.95).po(-0.85, -0.2, 0.45); flat(c, h, 'R', 0.08, 0.15); onHip(c, r, 'L', hold(T, 0.9, 3.6, 0.5, 0.5), k); flat(c, h, 'L', 0.2);
    feet(c, f, f); r.bob += 0.045 * Math.sin(f); chestTurn(r, _Y, y * 0.4); chestTurn(r, _X, 0.03 * w); head(c, h, y * 0.8, -0.05 * w, 0); }),

  // ---- LISA ----
  whereMichael: mv(4.4, { who: ['lisa'], line: 'michaelOk', lineP: 0.65, lineAt: 0.3, need: (c, H) => { const m = H.g.cast.find(o => o.id === 'michael'); return !!m && m.rag.mesh && Math.hypot(m.rag.root.x - c.rag.root.x, m.rag.root.z - c.rag.root.z) < 9 && Math.abs(turnTo(c, m)) < 1.9; }, start(c, h, H) { h.o = H.g.cast.find(o => o.id === 'michael'); h.a = turnTo(c, h.o); } }, (c, r, T, h, k) => {      // up on her toes to see over: is he all right? A finger wag if he's up to something, and he's fine
    const w = hold(T, 0.6, 3.7, 0.5, 0.5), a = h.a, wg = inn(T - 1.2, 2.6, 0, 0.45, 0.5), wl = inn(T - 1.2, 2.6, 0.08, 0.45, 0.5), s = Math.sin((T - 1.6) * TAU * 1.6) * hold(T, 1.75, 2.9, 0.2, 0.2); if (h.o && h.o.rag.mesh && T < 3.8) look(c, h.o.headPos(_h)); onHip(c, r, 'L', w, k); flat(c, h, 'L', 0.2);
    const x = -Math.sin(clamp(a, -1, 0.6)), z = Math.cos(a); arm(r, 'R', 0.3 + 0.3 * x, -0.72, 0.5, 0.1 + 0.4 * x + 0.16 * s, 0.85, 0.55, wg, wl); palm(r, 'R', x, 0, Math.max(0.3, z), clamp(wl, 0, 1)); wrist(r, 'R', 0.05, -0.28 * Math.sin((T - 1.6) * TAU * 1.6 - 0.7) * hold(T, 1.75, 2.9, 0.2, 0.2)); fing(c, h, 'R', 0.03 + 0.05 * (1 - wl), 1.2 * wl, 1.35 * wl, 1.4 * wl, 0.75 * wl);
    chestTurn(r, _Y, a * 0.3 * w); chestTurn(r, _X, 0.03 * w); hips(r, 0.03 * w, 0.01 * w); head(c, h, a * 0.25 * w, 0.02 * w, 0.09 * w + 0.02 * s); }),
  smoothDress: mv(3, { who: ['lisa', 'karen'] }, (c, r, T, h, k) => {      // both hands down the front of it, a tug, and a look: that'll do
    const H = r.height, w = hold(T, 0.5, 2.05, 0.45, 0.5), s = sm(0.55, 1.15, T) * (1 - sm(1.2, 1.35, T)) + sm(1.4, 2.0, T), y = H * (0.62 - 0.105 * s), out = 0.004 + 0.02 * k * Math.sin(Math.PI * sm(1.18, 1.42, T));
    for (const sd of ['L', 'R']) { const g = G[sd], x = g * (0.075 + 0.025 * s) * k; touch(c, sd, w, 'pelvis', 'palm').at(x, y, front(r, x, y) + out).al(-g * 0.22, -0.95, 0.12).th(-g * 0.95, 0.22, 0.1).po(g * 0.85, 0.05, -0.5); flat(c, h, sd, 0.06, 0.08); }
    chestTurn(r, _X, (0.08 + 0.08 * s) * w); hips(r, 0.03 * Math.sin(T * 4.2) * w); head(c, h, 0.1 * Math.sin(T * 2.8) * w, 0.36 * w - 0.12 * hold(T, 2.3, 2.6, 0.2, 0.3), 0.04 * w); }),
  foldArms: mv(6, { who: ['lisa', 'karen', 'paul', 'jimmy'], sit: true }, (c, r, T, h, k) => {      // arms folded, the weight on one leg and a foot going: waiting
    const w = hold(T, 0.8, 5.0, 0.7, 0.7), w2 = hold(T, 0.95, 4.95, 0.7, 0.7), H = r.height, sh = r.parts.uArmL.def.a, y = H * 0.692, L1 = r.parts.uArmL.def.a.distanceTo(r.parts.lArmL.def.a), fz = front(r, 0, y); c.mv && (c.mv.first = 'R');
    // the right hand on the left arm just above the elbow; the left one tucked in under the right arm
    const br = 0.003 * Math.sin(T * 1.6); touch(c, 'R', w, 'chest', 'palm').at(sh.x * 0.93, y + 0.012 * k, fz + (0.018 + br) * k).al(0.94, 0.16, -0.22).th(-0.14, 0.97, 0.12).po(-0.75, -0.65, 0.12); touch(c, 'L', w2, 'chest', 'palm').at(-sh.x * 0.86, y - 0.03 * k, fz + (0.0 + br) * k).al(-0.95, -0.02, -0.28).th(0, 0.98, 0.1).po(0.75, -0.65, 0.12);
    fing(c, h, 'R', 0.36, 0.38, 0.4, 0.42, 0.2); fing(c, h, 'L', 0.18, 0.2, 0.22, 0.25, 0.1); chestTurn(r, _X, -0.04 * w); if (!c.seated) { hips(r, 0.04 * w, 0.016 * w); const tp = hold(T, 1.6, 4.4, 0.3, 0.3); feet(c, 0, -0.26 * tp * Math.max(0, Math.sin(T * 12))); } head(c, h, 0.28 * Math.sin(T * 0.9 + 0.5) * w, -0.02 * w + 0.03 * Math.sin(T * 2.2) * w, 0.07 * w); }),
  callTeddy: mv(4, { who: ['lisa'], smile: 0.8, line: 'callTeddy', lineP: 0.8, lineAt: 0.18, need: (c, H) => { const td = H.g.teddy; return !!td && !td.carriedBy && td.mode === 'follow' && !H.teddyNear(c, 1.2) && H.teddyNear(c, 7) && Math.abs(turnAt(c, td.x, td.z)) < 1.2; }, start(c, h, H) { h.td = H.g.teddy; } }, (c, r, T, h, k) => {      // bent down, patting her knees: come on then!
    const w = hold(T, 0.65, 3.1, 0.55, 0.6), H = r.height, p = Math.max(0, Math.sin((T - 0.7) * TAU * 2.4)) * hold(T, 0.8, 1.6, 0.05, 0.05) + Math.max(0, Math.sin((T - 2.0) * TAU * 2.4)) * hold(T, 2.05, 2.9, 0.05, 0.05); if (h.td && T < 3.3) { h.td.headPos ? h.td.headPos(_h) : _h.set(h.td.x, 0.3, h.td.z); look(c, _h); }
    if (beat(h, T, [0.95, 1.36, 2.24, 2.66])) sfx('slap', c.headPos(_h), 0.1); const y = H * 0.375; for (const sd of ['L', 'R']) { const g = G[sd], x = g * 0.1 * k; touch(c, sd, w, 'pelvis', 'palm').at(x, y, front(r, x, y) + (0.03 + 0.06 * p) * k).al(-g * 0.15, -0.92, 0.3).th(-g * 0.95, 0.15, 0.2).po(g * 0.9, 0.1, -0.3); flat(c, h, sd, 0.12, 0.1); }
    hips(r, 0, 0, -0.05 * k * w, 0.06 * k * w); r.pose.pelvis.premultiply(_q2.setFromAxisAngle(_X, 0.35 * w)); chestTurn(r, _X, 0.62 * w); head(c, h, 0.05 * Math.sin(T * 3) * w, -0.12 * w, 0.12 * Math.sin(T * 2.2) * w); }),
  till: mv(4.6, { who: ['lisa'], prop: 'mugE', smile: 0.4, line: 'till', lineP: 0.6, lineAt: 0.72 }, (c, r, T, h, k) => {      // she can't help it: across the scanner. Beep. And again. Beep
    const w = inn(T, 4.6, 0, 0.5, 0.6), l = inn(T, 4.6, 0.08, 0.5, 0.6), s1 = sm(0.75, 1.15, T) - sm(1.5, 1.95, T) + sm(2.05, 2.45, T), s = s1 * 2 - 1, dip = Math.sin(Math.PI * clamp(s1, 0, 1)); if (beat(h, T, [0.98, 2.28])) sfx('beep', c.headPos(_h), 0.22);
    arm(r, 'R', 0.3 - 0.24 * s, -0.78, 0.55, -0.12 - 0.62 * s, 0.08 - 0.08 * dip, 0.9, w, l); arm(r, 'L', 0.35, -0.85, 0.4, -0.3, 0.1, 0.9, w * 0.9); palm(r, 'L', -0.2, -1, 0, w * 0.9); fing(c, h, 'L', 0.15, 0.2, 0.22, 0.26, 0.15); chestTurn(r, _Y, 0.14 * s * w); chestTurn(r, _X, 0.08 * w); const joke = hold(T, 3.0, 3.6, 0.3, 0.4); head(c, h, 0.2 * s * w * (1 - joke), 0.3 * w - 0.32 * joke, 0.09 * joke); }),

  // ---- MICHAEL (his left hand: the stick's in the other, more often than not) ----
  whistle: mv(6.6, { who: ['michael'], whistle: true }, (c, r, T, h, k) => {      // hand behind his back, up on his toes, back on his heels, and a tune
    const w = hold(T, 0.7, 5.7, 0.6, 0.6), H = r.height, s = Math.sin((T - 0.6) * TAU * 0.52) * w, y = H * 0.565, hp = Math.max(0, s), tp = Math.max(0, -s); touch(c, 'L', w, 'pelvis', 'palm').at(0.02 * k, y, back(r, y) - 0.012 * k).al(-0.92, 0.12, 0.15).th(0.1, 0.9, -0.2).po(0.75, -0.1, -0.7);
    fing(c, h, 'L', 0.35, 0.4, 0.45, 0.5, 0.2); if (!c.stick || c.stick.mode !== 'hand') { touch(c, 'R', hold(T, 0.8, 5.6, 0.6, 0.6), 'pelvis', 'palm').at(-0.015 * k, y + 0.035 * k, back(r, y) - 0.04 * k).al(0.92, 0.1, 0.15).th(-0.1, 0.9, -0.2).po(-0.75, -0.1, -0.7); fing(c, h, 'R', 0.35, 0.4, 0.45, 0.5, 0.2); }
    feet(c, 0.34 * hp - 0.2 * tp, 0.34 * hp - 0.2 * tp); r.shiftZ = (r.shiftZ || 0) + (0.035 * hp - 0.035 * tp) * k; r.bob += 0.036 * hp * k; chestTurn(r, _X, -0.03 * w - 0.05 * hp + 0.07 * tp); if (beat(h, T, [0.9])) sfx('whistleTune', c.headPos(_h), 0.35); h.whistle = T > 0.9 && T < 5.4;
    head(c, h, 0.32 * Math.sin(T * 0.95) * w, -0.12 * w - 0.03 * Math.sin(T * 5) * w, 0.07 * Math.sin(T * 1.9) * w); }),
  watch: mv(3.8, { who: ['michael', 'tommy'], sit: true, line: 'watch', lineP: 0.5, lineAt: 0.45 }, (c, r, T, h, k) => {      // the sleeve shaken back, the time, held off a bit to see it, and tapped
    const w = inn(T, 3.8, 0, 0.5, 0.6), l = inn(T, 3.8, 0.08, 0.5, 0.6), sk = Math.sin(T * 26) * hold(T, 0.4, 0.62, 0.12, 0.12), far = hold(T, 1.5, 2.1, 0.3, 0.3); arm(r, 'L', 0.42, -0.62 - 0.1 * far, 0.5 + 0.12 * far, -0.85 + 0.2 * far, 0.36 + 0.12 * sk, 0.55 + 0.25 * far, w, l); palm(r, 'L', 0, -0.85, 0.5, clamp(l, 0, 1)); fing(c, h, 'L', 0.35, 0.42, 0.48, 0.52, 0.3);
    if (!c.stick || c.stick.mode !== 'hand') { const t = hold(T, 2.2, 2.75, 0.35, 0.35), ax = r.handAxes && r.handAxes.lArmL, la = r.parts.lArmL.def, tp = 0.02 * (0.5 + 0.5 * Math.cos((T - 2.2) * TAU * 4)) * k; if (ax) { _c.copy(la.a).lerp(ax.wrist, 0.86); touch(c, 'R', t, 'lArmL', 'tips').at(_c.x, _c.y + 0.03 * k + tp, _c.z).al(0.5, -0.8, 0.2).th(0.3, 0.2, 0.8).po(-0.8, -0.4, 0.2); fing(c, h, 'R', 0.08, 0.95 * t, 1.15 * t, 1.22 * t, 0.6 * t); } }
    chestTurn(r, _X, 0.04 * w - 0.05 * far); head(c, h, 0.2 * w, 0.4 * w - 0.12 * far, 0.05 * far); }),
  capTip: mv(2.6, { who: ['michael'], sit: true, smile: 0.7, start(c, h, H) { aimAt(c, h, H); } }, (c, r, T, h, k) => {      // the peak of a cap he hasn't worn for years: morning!
    const w = hold(T, 0.55, 1.25, 0.5, 0.25), o = hold(T, 1.45, 1.75, 0.25, 0.5), e = eye(r), ez = e.z, ey = e.y, sd = c.stick && c.stick.mode === 'hand' ? 'L' : 'R', g = G[sd], nod = Math.sin(Math.PI * sm(0.75, 1.4, T)); if (h.see && T < 2.1) look(c, h.see);
    touch(c, sd, w, 'head', 'tips').at(g * 0.045 * k, ey + 0.06 * k, ez + 0.012 * k).al(-g * 0.62, 0.72, -0.12).th(-g * 0.55, -0.5, -0.7).po(g * 0.9, -0.25, 0.4); arm(r, sd, 0.5, -0.05, 0.6, 0.1 + 0.15 * o, 0.9 - 0.15 * o, 0.2 + 0.5 * o, Math.max(w, o)); fing(c, h, sd, 0.12 * (1 - o), 0.14 * (1 - o), 0.3 * (1 - o), 0.4 * (1 - o), 0.3 * (1 - o) + 0.05); chestTurn(r, _X, 0.07 * nod); chestTurn(r, _Y, 0.2 * (h.a || 0) * w); head(c, h, 0, 0.17 * nod - 0.05 * o, -g * 0.08 * w); }),
  bigDog: mv(5.4, { who: ['michael'], line: 'bigDog', lineP: 0.85, lineAt: 0.06, smile: 0.5 }, (c, r, T, h, k) => {      // there was this dog on his round. This big. No, THIS big. And didn't he run
    const w = inn(T, 5.4, 0, 0.55, 0.65), l = inn(T, 5.4, 0.08, 0.55, 0.65), a = sm(1.7, 2.2, T), b = 0.05 * Math.sin((T - 0.8) * 9) * hold(T, 0.9, 1.4, 0.2, 0.2), b2 = 0.05 * Math.sin((T - 2.3) * 9) * hold(T, 2.4, 2.9, 0.2, 0.2), sh = hold(T, 3.4, 4.3, 0.3, 0.4), s = Math.sin(T * 14) * sh, sd = c.stick && c.stick.mode === 'hand' ? 'L' : 'R';
    arm(r, sd, 0.42, -0.9 + 0.35 * a, 0.45, 0.2, -0.5 + 0.62 * a + b + b2 + 0.5 * sh, 0.8 - 0.1 * sh, w, l); palm(r, sd, 0, -1 + sh, sh, clamp(l, 0, 1)); wrist(r, sd, -0.35 * (1 - a) - 0.1, 0.32 * s); flat(c, h, sd, 0.05 + 0.08 * sh, 0.2); chestTurn(r, _X, 0.16 * (1 - a) * w - 0.06 * a * w + 0.015 * Math.sin(T * 21) * hold(T, 3.6, 4.4, 0.2, 0.3)); chestTurn(r, _Z, -G[sd] * 0.07 * (1 - a) * w);
    head(c, h, G[sd] * 0.3 * (1 - a) * w, (0.22 * (1 - a) - 0.05 * a) * w, 0.05 * a * w); h.talk = T > 0.5 && T < 3.3 && Math.sin(T * 5.3) > -0.6; }),

  // ---- TOMMY ----
  bigStretch: mv(5, { who: ['tommy', 'jimmy'], up: true }, (c, r, T, h, k) => {      // hands together, right up, over one way and the other, then let go and shaken out
    const H = r.height, w = hold(T, 0.7, 3.5, 0.6, 0.3), up = sm(0.6, 1.35, T) * (1 - sm(3.45, 3.95, T)), be = Math.sin(sm(1.5, 3.4, T) * TAU) * up, sh = hold(T, 4.05, 4.6, 0.2, 0.3), s = Math.sin(T * 24) * sh, L = r.parts.uArmL.def.a.distanceTo(r.parts.lArmL.def.a) + (r.handAxes ? r.parts.lArmL.def.a.distanceTo(r.handAxes.lArmL.wrist) : 0.25), sy = r.parts.uArmL.def.a.y, lo = H * 0.6, y = lo + (sy + L * 0.93 + 0.05 * k - lo) * up, z = (front(r, 0, lo) + 0.1 * k) * (1 - up) + 0.02 + 0.3 * k * Math.sin(Math.PI * up);
    for (const sd of ['L', 'R']) { const g = G[sd]; arm(r, sd, 0.2 + 0.18 * up, -1 + 1.95 * up, 0.5 * (1 - up) + 0.3 * Math.sin(Math.PI * up) + 0.04, -0.4 * (1 - up) - 0.12 * up, 0.2 + 0.8 * up, 0.9 * (1 - up) + 0.25 * Math.sin(Math.PI * up), Math.max(w, up)); touch(c, sd, w * (1 - sm(3.45, 3.65, T)), 'chest', 'palm').at(g * 0.028 * k, y, z).al(-g * 0.85, 0.2 * (1 - up) + 0.35 * up, 0.35 * (1 - up)).th(-g * 0.05, 0.9 * (1 - up) - 0.25 * up, -0.2 * (1 - up) - 0.9 * up).po(g * 0.95, -0.35, 0.3); const f = 0.55 * w * (1 - sm(3.4, 3.7, T)); fing(c, h, sd, f, f, f, f, 0.3 * w); if (sh > 0) { arm(r, sd, 0.35, -0.95, 0.15, 0.3 + 0.12 * s * g, -0.9, 0.3, sh); wrist(r, sd, 0.3 * s, 0.2 * Math.sin(T * 24 - 1.2) * sh); } }
    chestTurn(r, _Z, -0.2 * be); hips(r, 0.03 * be, 0.02 * be * k); chestTurn(r, _X, -0.12 * up); const f = 0.3 * hold(T, 1.2, 1.7, 0.4, 0.6); feet(c, f, f); r.bob += 0.032 * f; head(c, h, 0, -0.24 * up + 0.05 * sh, 0.1 * be); h.ooh = up * 0.7; }),
  jabs: mv(3.6, { who: ['tommy'], line: 'jabs', lineP: 0.45, lineAt: 0.72, smile: 0.3 }, (c, r, T, h, k) => {      // guard up, a bounce, one-two, a duck, one more
    const w = hold(T, 0.45, 2.8, 0.4, 0.45), H = r.height, J = (t0, d = 0.3) => { const q = (T - t0) / d; return q > 0 && q < 1 ? (q < 0.36 ? smA(0, 0.36, q) : 1 - sm(0.36, 1, q)) : 0; }, l1 = J(0.85) + J(2.25), r1 = J(1.12, 0.36), du = Math.sin(Math.PI * sm(1.55, 2.15, T)), bo = Math.abs(Math.sin(T * TAU * 1.5)) * w, z0 = front(r, 0, H * 0.75) + 0.16 * k; if (beat(h, T, [0.95, 1.22, 2.35])) sfx('whoosh', c.headPos(_h), 0.18);
    for (const sd of ['L', 'R']) { const g = G[sd], j = sd === 'L' ? l1 : r1; touch(c, sd, w, 'chest', 'knuckles').at(g * 0.1 * (1 - j) * k, H * (0.795 + 0.02 * j), z0 + 0.34 * k * j).al(-g * 0.2 * (1 - j), 0.75 * (1 - j) + 0.02, 0.65 + 0.4 * j).th(-g * (0.6 + 0.4 * j) , 0.15, -0.5 * (1 - j)).po(g * 0.7, -0.85, -0.05); fing(c, h, sd, 1.42 * w, 1.45 * w, 1.47 * w, 1.5 * w, 0.8 * w, 20); }
    chestTurn(r, _Y, -0.22 * l1 + 0.34 * r1); chestTurn(r, _X, 0.1 * w + 0.2 * du); chestTurn(r, _Z, 0.14 * du); hips(r, 0, -0.03 * du * k, 0, (0.03 * w + 0.018 * bo + 0.07 * du) * k); feet(c, 0.12 * bo + 0.1 * w, 0.25 * w + 0.12 * bo + 0.2 * r1); head(c, h, 0.16 * l1 - 0.2 * r1, 0.08 * w, 0); }),
  tasha: mv(6.6, { who: ['tommy'], sit: true, prop: 'phone', smile: 0.6, line: 'tasha', lineP: 0.4, lineAt: 0.84 }, (c, r, T, h, k) => {      // it buzzes: who's that? A grin, both thumbs, sent
    const w = inn(T, 6.6, 0, 0.5, 0.6), l = inn(T, 6.6, 0.08, 0.5, 0.6), ty = hold(T, 2.2, 4.6, 0.4, 0.4), g = hold(T, 1.3, 1.9, 0.3, 0.3); arm(r, 'R', 0.2, -0.88, 0.42, -0.42, 0.42, 0.9, w, l); const P = c.props && c.props.phone; if (P && P.visible) { const s = Math.sin(r.yaw), co = Math.cos(r.yaw); touch(c, 'L', hold(T, 2.0, 4.8, 0.55, 0.55), null, 'tips').at(P.position.x + co * 0.05 * k, P.position.y - 0.045 * k, P.position.z - s * 0.05 * k).al(-co * 0.6 + s * 0.55, 0.5, s * 0.6 + co * 0.55).th(-co * 0.3 - s * 0.3, 0.8, s * 0.3 - co * 0.3).po(co * 0.8, -0.8, -s * 0.8); }
    fing(c, h, 'L', 0.35 * ty, 0.4 * ty, 0.45 * ty, 0.5 * ty, 0.2 + 0.3 * ty * (0.5 + 0.5 * Math.sin(T * 19)), 26); if (beat(h, T, [0.05])) sfx('buzz', c.headPos(_h), 0.12); h.flash = T > 4.75 && T < 4.85; chestTurn(r, _X, 0.05 * w); head(c, h, -0.05 * w, 0.4 * w - 0.05 * g, 0.1 * g + 0.04 * Math.sin(T * 1.3) * w); }),
  fullUp: mv(3.8, { who: ['tommy', 'michael', 'jimmy'], sit: true, line: 'full', lineP: 0.5, lineAt: 0.4 }, (c, r, T, h, k) => {      // a tummy that's had enough: pat, pat, a rub round, and a breath out
    const H = r.height, sd = c.stick && c.stick.mode === 'hand' ? 'L' : 'R', g = G[sd], w = hold(T, 0.6, 2.9, 0.55, 0.55), p = Math.max(0, Math.sin((T - 0.65) * TAU * 2.2)) * hold(T, 0.7, 1.5, 0.05, 0.05), ru = hold(T, 1.75, 2.7, 0.3, 0.3), a = (T - 1.7) * 6, x = (0.02 * g + 0.04 * Math.sin(a) * ru) * k, y = H * 0.605 + 0.025 * Math.cos(a) * ru * k; if (beat(h, T, [0.98, 1.44])) sfx('thud', c.headPos(_h), 0.1);
    touch(c, sd, w, 'chest', 'palm').at(x, y, front(r, x, y) + (0.003 + 0.05 * p * k)).al(-g * 0.95, 0.08, 0.1).th(g * 0.08, 0.95, 0.1).po(g * 0.85, -0.5, -0.1); flat(c, h, sd, 0.12, 0.08); chestTurn(r, _X, -0.07 * w); hips(r, 0, 0, 0.02 * k * w); h.puff = hold(T, 1.6, 2.6, 0.3, 0.4); head(c, h, 0, 0.12 * w - 0.16 * h.puff, 0.07 * w); }),
};
// a hand to her heart: phew
function touchHeart(c, r, w, k) { if (w <= 0) return; const y = r.height * 0.745; touch(c, 'R', w, 'chest', 'palm').at(0.02 * k, y, front(r, 0.02, y) + 0.004).al(0.92, 0.25, 0.1).th(-0.22, 0.95, 0.1).po(-0.85, -0.5, 0); }
export const turnAt = (c, x, z) => { const a = Math.atan2(x - c.rag.root.x, z - c.rag.root.z) - c.rag.yaw; return Math.atan2(Math.sin(a), Math.cos(a)); }, turnTo = (c, o) => turnAt(c, o.rag.root.x, o.rag.root.z);
// how wide their head is at the ears (hair and all), once
function headWide(r, sd = 'R') { const S = r._mvHead || (r._mvHead = { L: 0, R: 0 }); if (S[sd]) return S[sd]; const P = r.mesh.geometry.attributes.position, e = eye(r), ey = e.y, ez = e.z, k = r.height / 1.68, g = G[sd]; let w = 0.06; for (let i = 0, n = P.count; i < n; i++) { const x = P.getX(i) * g; if (x > w && x < 0.17 && Math.abs(P.getY(i) - ey - 0.03 * k) < 0.02 * k && Math.abs(P.getZ(i) - ez + 0.12 * k) < 0.02 * k) w = x; } return (S[sd] = w); }
// who's in front of them (their angle from straight ahead), you included
function inFront(c, H, far, cone) { const r = c.rag.root, out = [], add = (x, z) => { const d = Math.hypot(x - r.x, z - r.z); if (d < 0.7 || d > far) return; let a = Math.atan2(x - r.x, z - r.z) - c.rag.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < cone) out.push({ a, x, z }); };
  for (const o of H.g.cast) if (o !== c && !o.down && o.rag.mesh) add(o.rag.root.x, o.rag.root.z); const p = H.g.player && H.g.player.head; if (p) add(p.x, p.z); return out; }
// somebody to do it at: one of the others in front of them, or you, or nobody in particular
function aimAt(c, h, H) { const L = inFront(c, H, 5, 0.9), t = L.length ? pick(L) : null; h.a = t ? t.a : 0; h.see = t ? v3().set(t.x, c.rag.height * 0.92, t.z) : null; }

// ================= who does which, how often, and with whom =================
export const MOVES_OF = {      // (a weight each, against the everyday habits')
  karen: { dustHands: 1.8, dustCheck: 2, survey: 1.5, lint: 1.3, patHair: 0.5, foldArms: 0.7 }, paul: { priceUp: 2, sizeUp: 1.7, hitch: 1.1, thumbUp: 1.3, foldArms: 0.8 },
  jimmy: { airPad: 2, ceiling: 1.4, floss: 1.2, headCount: 1.5, neckRoll: 1.1, foldArms: 0.4, bigStretch: 0.5, fullUp: 0.4 }, joan: { clasp: 2, patHair: 1.3, conduct: 1.5, blowKiss: 1.1, patArm: 3, offerChoc: 3 },
  sophie: { hairFlick: 1.8, nails: 1.4, shimmy: 1.5, voiceNote: 1.5, whisper: 3.5, blowKiss: 0.6 }, charli: { photo: 2, patDown: 1.4, takeOff: 1.4, lookOut: 1.3, whisper: 3.5, shimmy: 0.6, hairFlick: 0.6 },
  lisa: { whereMichael: 2.2, smoothDress: 1.5, foldArms: 1.3, callTeddy: 1.6, till: 1.2, thumbUp: 0.6, patArm: 1.2, blowKiss: 0.4 }, michael: { whistle: 2.2, watch: 1.4, capTip: 1.5, bigDog: 1.6, fullUp: 0.8 },
  tommy: { bigStretch: 1.7, jabs: 1.5, tasha: 1.7, fullUp: 1.2, neckRoll: 0.9, watch: 0.6 } };
const ANSWER = { patArm: 'patted', offerChoc: 'takeChoc', whisper: 'whispered' };
// somebody close, face to face and with nothing on (people chatting stand like that): c.mvO, or null
export function pairing(c, H) {
  c.mvO = null; if (c.seated || !(c.id === 'joan' || c.id === 'lisa' || c.id === 'sophie' || c.id === 'charli')) return; let bd = 1.35;
  for (const o of H.g.cast) { if (o === c || o.seated || o.habit || o.mvNext || o.birdPair || !o.active || !c.active || !H.free(o)) continue; const d = Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z); if (d < 0.5 || d > bd || Math.abs(turnTo(c, o)) > 0.8 || Math.abs(turnTo(o, c)) > 0.9) continue;
    if ((c.id === 'sophie' || c.id === 'charli') && o.id !== 'sophie' && o.id !== 'charli') continue; bd = d; c.mvO = o; } }
// a shuffle in to an arm's length, then the both of them at once. (k: which; null: carrying on with one that's been set going) True while it's got them
export function joinPair(c, k, H) {
  if (k) { const o = c.mvO, p = c.rag.root, q = o.rag.root, d = Math.hypot(p.x - q.x, p.z - q.z), want = MOVES[k].pair; c.mvNext = { k, o, t: c.t, yaw: Math.atan2(q.x - p.x, q.z - p.z) }; if (c.habit) H.stop(c);
    if (Math.abs(d - want) > 0.05) { const x = q.x - (q.x - p.x) / d * want, z = q.z - (q.z - p.z) / d * want, nav = H.g.room.nav, i = nav ? nav.idx(x, z) : 0; if (nav && (i < 0 || !nav.free[i])) { c.mvNext = null; return false; } c.glide = { x0: p.x, z0: p.z, x, z, y0: c.rag.yaw, yaw: near(c.rag.yaw, c.mvNext.yaw), t: 0, dur: 0.4 + Math.abs(d - want) * 1.2 }; }
    c.nextMove = Math.max(c.nextMove || 0, 7); o.nextMove = Math.max(o.nextMove || 0, 7); o.lookAt = c.headPos(v3()); o.lookUntil = clock(o) + 2; o.lookPri = 3; return true; }
  const N = c.mvNext, o = N.o; if (c.glide) return true; c.mvNext = null; if (c.t - N.t > 4 || !H.free(c) || !H.free(o) || o.habit || o.birdPair || o.seated) return false; const d = Math.hypot(c.rag.root.x - o.rag.root.x, c.rag.root.z - o.rag.root.z); if (Math.abs(d - MOVES[N.k].pair) > 0.12) return false;
  c.mvO = o; if (!H.start(c, N.k)) return false; H.start(o, ANSWER[N.k], { o: c }); return true; }
const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));      // (the same way round, the short way)

// PAUL AND THE WALL: a bare bit of one not far off, with room to stand at it. (Picked out by eye in each house: no pictures, no blinds, nothing stood in front.) The
// house's own shapes say where the plaster really is (solid.js), and that nothing's been put there since. Returns { x, z: on the wall, nx, nz: out of it, sx, sz, yaw: where he stands }
const WALLS = { sandybay: [[-4.36, 1.6, -1, 0], [-2.16, -1.05, 0, 1], [4.13, -3.92, 1, 0]], tewkes: [[1.17, -10.94, 0, 1], [-5.4, -9.49, 0, -1], [-0.7, -8.02, 0, 1], [1.11, -6.72, 0, 1], [-0.51, -6.34, -1, 0], [1.5, -2.57, 0, -1]] };
export function findWall(c, life) {
  const g = life.g, room = g.room, S = g.solid, nav = room.nav, L = WALLS[room.placeId], p = c.rag.root, H = c.rag.height, k = H / 1.68, y = c.rag.rootFloor() + H * 0.79; if (!L || !S || !S.done || !nav) return null; let best = null, bs = 7;
  const gap = (x, z, nx, nz) => { let a = 0.15, b = 0.75; _a.set(x + nx * 0.45, y, z + nz * 0.45); _p.set(x - nx, y, z - nz); if (!S.hits(_a, _p, b) || S.hits(_a, _p, a)) return -1; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (S.hits(_a, _p, m)) b = m; else a = m; } return b; };
  for (const [x, z, nx, nz] of L) { const D = Math.hypot(x + nx * 0.4 * k - p.x, z + nz * 0.4 * k - p.z) * rnd(0.7, 1.3), i = nav.idx(x + nx * 0.4 * k, z + nz * 0.4 * k); if (D > bs || i < 0 || !nav.free[i] || !life.allowed(x + nx * 0.4 * k, z + nz * 0.4 * k)) continue;
    // (where his hands go: his left's at +0.22 along, the knocks at 0 and -0.22)
    let g0 = null, ok = true; for (const s of [-0.28, 0, 0.28]) { const q = gap(x + nz * s * k, z - nx * s * k, nx, nz); if (q < 0 || (g0 != null && Math.abs(q - g0) > 0.008)) { ok = false; break; } if (g0 == null) g0 = q; } if (!ok) continue;
    const X = x + nx * (0.45 - g0), Z = z + nz * (0.45 - g0), sx = X + nx * 0.4 * k, sz = Z + nz * 0.4 * k; if (g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - sx, o.rag.root.z - sz) < 0.6)) continue;
    bs = D; best = { x: X, z: Z, nx, nz, sx, sz, yaw: Math.atan2(-nx, -nz) }; }
  return best; }
export const kit = { arm, palm, wrist, fing, flat, head, look, hips, feet, touch, raise, onHip, eye, palms, headWide, stickIn, hold, sm, G, partAt };      // (for gestures.js: what their hands do in a conversation)
