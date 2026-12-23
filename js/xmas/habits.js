// EVERYDAY HABITS: the little things each of the family does while they're stood (or sat) about, chosen by who they are.
// Everyone sips a cuppa, laughs (shoulders going), yawns, stretches, scratches their head, waves when you come over,
// points, claps, and hugs the people they'd hug (life.js brings the pairs together). And their own:
//   Lisa picks Teddy up for a cuddle and a kiss, checks where he is, shares her dinner with him
//   Karen wipes the sides, plumps the cushions, straightens things      Paul tinkers with a screwdriver, checks his phone for deals
//   Nan unwraps a chocolate (the purple one), sorts her leaflets, sits down with a sigh     Jimmy ducks under doorways, plays his handheld
//   Sophie and Charli take selfies, scroll, raise a glass       Tommy helps Nan with her phone      Michael leans on his stick, shifts his weight
//
// HOW: a habit is a short pose (a few aims at the arms, the chest and the head, eased in and out) laid over whatever the body
// was doing (SquadMember.personalityPose, wrapped), plus a little prop in the hand (a mug, a phone, a cloth...: made once per
// person, shown only while it's in use, placed after the body each frame). Walking, being knocked over, grabbed or flung ends
// it. Nothing is allocated per frame.
import * as THREE from 'three';
import { gripFor, shapeOf, wrapGrip, frameQ, POSES } from './grips.js';      // (the same grips as the player's own hands)
import { Item, FOOD_BIG } from '../foods.js';
import * as things from '../things.js';
import { FOODS } from '../config.js';
import { THUMB_ROLL } from '../ragdoll.js';
import { onLeave } from '../pace.js';
import { keepData, takeData, ver } from '../piccache.js';
import { MOVES, MOVES_OF, pairing, joinPair, turnAt } from './moves.js';      // (the waves, and everyone's own moves)

const _s2 = new THREE.Vector2(), _s3 = new THREE.Vector2(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0), _Z = new THREE.Vector3(0, 0, 1), _Y = new THREE.Vector3(0, 1, 0);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// ANTICIPATION, SLOW IN / OUT AND FOLLOW-THROUGH in one curve (docs/animation-principles.md): an S-curve with a small
// counter-movement before it goes (~12% of the way, the other way, in the first fifth) and a little overshoot it settles back from (~5%).
// Going back (1 - smA) it's the same in reverse: a lift before it drops, and a swing a touch past where it ends up
const smA = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))), m = Math.max(0, (t - 0.18) / 0.82);
  const w = t < 0.36 ? Math.sin(Math.PI * t / 0.36) : 0, o = t > 0.62 ? Math.sin(Math.PI * (t - 0.62) / 0.38) : 0;
  return m * m * (3 - 2 * m) - 0.12 * w * w + 0.06 * o * o; };      // (the wind-up first (~the first fifth), then the S-curve. Each bump is a sine squared, so it leaves and rejoins the curve at the curve's own speed: a plain sine started and stopped it at full speed, a jolt at the hand three times a move)
let BD = 3;      // (the habit being posed: how long it lasts, s)
const band = (u, a, b, f = 0.08) => { f = Math.max(f, 0.34 / BD); return smA(a - f, a, u) * (1 - smA(b, b + f, u)); };      // 0..1 over [a, b] of the habit, eased at both ends (with the wind-up and the settle). (Never quicker than ~a third of a second: a share of a short habit (Nan's quick stretch) threw both arms overhead in a sixth of a second)
export const _smA = smA;      // (for the tests)
export { smA, band, aimMix, chestTurn, sayB };      // (moves.js)
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// aim a limb, mixed with where it was by e (0 = leave it, 1 = all the habit's)
function aimMix(r, n, x, y, z, e) { if (Math.abs(e) <= 0.001) return;      // (e a little under 0: the wind-up the other way first; over 1: the overshoot)
  const p = r.pose[n]; _q.copy(p); r.aim(n, x, y, z); if (e >= 0.999) return;
  const ang = _q.angleTo(p); if (ang < 2) { p.copy(_q.slerp(p, e)); return; }
  // (nearly half a turn from where it was (a forearm from hanging down to straight up for a wave or a stretch): the shortest
  //  way round flipped from over the front to over the back with the least sway of the body, so the hand jumped across in a
  //  frame. It goes by way of in front of them instead, blended in as the turn gets that big)
  const dd = r.parts[n].def.dir, m = _mA.copy(dd).applyQuaternion(_q).add(_mB.copy(dd).applyQuaternion(p)); m.z += Math.max(0, 0.9 - m.length());
  _qT.copy(p); r.aim(n, m.x, m.y, m.z); _qM.copy(p);
  _qD.copy(_q).slerp(_qT, e); if (e < 0.5) _qV.copy(_q).slerp(_qM, 2 * e); else _qV.copy(_qM).slerp(_qT, 2 * e - 1);
  const w = Math.min(1, (ang - 2) / 0.6), ws = w * w * (3 - 2 * w); p.copy(_qD.slerp(_qV, ws)); }
const _mA = new THREE.Vector3(), _mB = new THREE.Vector3(), _qT = new THREE.Quaternion(), _qM = new THREE.Quaternion(), _qD = new THREE.Quaternion(), _qV = new THREE.Quaternion();
function chestTurn(r, axis, a) { r.pose.chest.premultiply(_q2.setFromAxisAngle(axis, a)); }

// ---- the props: little, cheap, made once per person ----
const MAT = {};
const mat = (hex, o = {}) => MAT[hex + JSON.stringify(o)] || (MAT[hex + JSON.stringify(o)] = new THREE.MeshLambertMaterial({ color: hex, ...o }));
function makeProp(kind) {
  // (anything off the food list, 'food:<type>': the game's own food, at its real size (the food lying about comes bigger
  // than life, to be easy to see and pick up))
  if (kind.startsWith('food:')) { const t = kind.slice(5), d = FOODS[t] || {}, o = new Item(t).obj, k = d.prop || d.drink || d.poop ? 1 : FOOD_BIG;
    o.scale.setScalar(1); if (k !== 1) o.children[0].scale.multiplyScalar(1 / k); o.traverse(x => { x.castShadow = false; }); o.visible = false; return o; }
  const g = new THREE.Group(); const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  switch (kind) {
    case 'mug': add(new THREE.CylinderGeometry(0.04, 0.036, 0.095, 12), mat(0xc0392b)); add(new THREE.CylinderGeometry(0.035, 0.035, 0.005, 12), mat(0x5a3418), 0, 0.044, 0);
      { const h = add(new THREE.TorusGeometry(0.025, 0.007, 6, 10, Math.PI), mat(0xc0392b), 0.04, 0, 0); h.rotation.z = -Math.PI / 2; } break;
    case 'mugE': {      // (an empty one, to look at the bottom of: a price on it)
      add(new THREE.LatheGeometry([[0, -0.0475], [0.034, -0.0475], [0.037, -0.044], [0.04, 0.0475], [0.036, 0.0475], [0.0335, -0.04], [0, -0.04]].map(p => new THREE.Vector2(p[0], p[1])), 18), mat(0x2f7d5b, { side: THREE.DoubleSide })); { const h = add(new THREE.TorusGeometry(0.025, 0.0065, 6, 12, Math.PI), mat(0x2f7d5b, { side: THREE.DoubleSide }), 0.038, 0, 0); h.rotation.z = -Math.PI / 2; }
      { const s = add(new THREE.CylinderGeometry(0.017, 0.017, 0.0008, 16), mat(0xfff2a8), 0, -0.0481, 0); s.name = 'price'; } break; }
    case 'phone': add(new THREE.BoxGeometry(0.072, 0.145, 0.009), mat(0x15171c)); g.userData.screen = add(new THREE.PlaneGeometry(0.064, 0.132), new THREE.MeshBasicMaterial({ color: 0x5aa0e8 }), 0, 0, 0.0047); break;
    case 'flute': add(new THREE.CylinderGeometry(0.022, 0.012, 0.11, 10), mat(0xf2d27a, { transparent: true, opacity: 0.85 }), 0, 0.05, 0); add(new THREE.CylinderGeometry(0.003, 0.003, 0.07, 6), mat(0xdfe8ec), 0, -0.04, 0); add(new THREE.CylinderGeometry(0.025, 0.025, 0.004, 10), mat(0xdfe8ec), 0, -0.075, 0); break;
    case 'cloth': add(new THREE.BoxGeometry(0.17, 0.012, 0.13), mat(0xf1c40f)); break;
    case 'choc': add(new THREE.BoxGeometry(0.045, 0.025, 0.025), mat(0x6a1b9a)); add(new THREE.ConeGeometry(0.013, 0.02, 6), mat(0x8e44ad), 0.03, 0, 0).rotation.z = -Math.PI / 2; add(new THREE.ConeGeometry(0.013, 0.02, 6), mat(0x8e44ad), -0.03, 0, 0).rotation.z = Math.PI / 2; break;
    case 'screwdriver': add(new THREE.CylinderGeometry(0.014, 0.012, 0.09, 8), mat(0xd63031), 0, 0, 0); add(new THREE.CylinderGeometry(0.003, 0.003, 0.11, 6), mat(0xb2bec3), 0, 0.1, 0); break;
    case 'gadget': add(new THREE.BoxGeometry(0.12, 0.07, 0.05), mat(0x7f8c8d)); add(new THREE.BoxGeometry(0.03, 0.02, 0.052), mat(0x2d3436), 0.02, 0.01, 0); break;
    case 'leaflets': add(new THREE.BoxGeometry(0.105, 0.148, 0.018), mat(0xfff3b0)); add(new THREE.PlaneGeometry(0.08, 0.04), mat(0xe74c3c), 0, 0.03, 0.0095); break;
    case 'handheld': add(new THREE.BoxGeometry(0.17, 0.075, 0.022), mat(0x2d3436)); add(new THREE.BoxGeometry(0.03, 0.075, 0.024), mat(0x00a8ff), -0.07, 0, 0); add(new THREE.BoxGeometry(0.03, 0.075, 0.024), mat(0xff4757), 0.07, 0, 0); g.userData.screen = add(new THREE.PlaneGeometry(0.09, 0.055), new THREE.MeshBasicMaterial({ color: 0x7bed9f }), 0, 0, 0.0115); break;
    case 'cushion': { const o = add(new THREE.BoxGeometry(0.34, 0.11, 0.34), mat(0x2f6d73)); o.scale.set(1, 1, 1); g.userData.squash = o; } break;
    case 'roastie': add(new THREE.DodecahedronGeometry(0.025, 0), mat(0xd9a441)); break;
  }
  wear(g, kind); for (const o of g.children) o.castShadow = false;
  g.visible = false;
  return g;
}
// (the remade models for them, where they've come: sat just where the plain shape was, the same size, so every hand's still right. A screen still lights up, over its own picture)
const WEAR = { mug: ['mug', {}, [0.012, 0.004, 0]], phone: ['phone-silver', { k: 0.92 }], flute: ['prosecco', { k: 0.8 }, [0, 0.015, 0]], choc: ['qstreet', { k: 1.4 }], roastie: ['roastie', { k: 0.8 }], handheld: ['switch', { k: 0.74 }], cloth: ['xm-cloth', {}], screwdriver: ['xm-screwdriver', {}, [0, 0.055, 0]], gadget: ['xm-gadget', {}], leaflets: ['xm-leaflets', {}], cushion: ['xm-cushion', {}] };
const LIT = { phone: [0.067, 0.143, 0.0059], handheld: [0.114, 0.065, 0.0079] };
function wear(g, kind) {
  const w = WEAR[kind], o = w && things.one(w[0], { ...w[1], mid: true }); if (!o) return; const sc = g.userData.screen;
  for (const c of g.children.slice()) { g.remove(c); c.geometry.dispose(); } o.position.set(...(w[2] || [0, 0, 0])); g.add(o); if (g.userData.squash) g.userData.squash = o;
  if (sc) { const [a, b, z] = LIT[kind]; sc.geometry = new THREE.PlaneGeometry(a, b); sc.position.set(0, 0, z); Object.assign(sc.material, { transparent: true, opacity: 0.35, depthWrite: false }); g.add(sc); }
}

// ---- the habits ----
// dur: seconds; sit: can be done sat down; stand: stood up (default true); prop / prop2: in the right / left hand ('both': between them)
// pose(c, r, u, e, t, h): u 0..1 through it, e the ease in/out weight, t the time, h the habit itself (somewhere to keep things)
export const HABITS = {
  // EVERYONE
  sip: { dur: 7, sit: true, prop: 'mug', pose(c, r, u, e, t, h) { const up = band(u, 0.35, 0.55, 0.1); h.tilt = band(u, 0.4, 0.52, 0.06) * e;
    aimMix(r, 'uArmR', -0.15, -1 + 0.8 * up, 0.3 + 0.7 * up, e); aimMix(r, 'lArmR', -0.05 + 0.45 * up, 0.15 + 0.85 * up, 1 - 1.3 * up, e); c.headExtra = { yaw: 0, pitch: -0.32 * up * e }; } },
  laugh: { dur: 2.6, sit: true, pose(c, r, u, e, t) { const s = Math.sin(t * 23) * 0.035 * e * (c.motion ? c.motion.T.ex : 1), k = band(u, 0.05, 0.9);
    chestTurn(r, _X, (-0.1 + s) * e * k); chestTurn(r, _Z, s * 0.6); aimMix(r, 'uArmL', 0.2, -1, 0.4, e); aimMix(r, 'lArmL', -0.9, 0.15, 0.5, e * k);
    c.headExtra = { yaw: 0, pitch: (-0.25 + Math.sin(t * 20) * 0.05) * e * k }; } },
  yawn: { dur: 3.2, sit: true, pose(c, r, u, e) { const k = band(u, 0.1, 0.8); aimMix(r, 'uArmR', -0.15, -0.2, 1, e * k); aimMix(r, 'lArmR', 0.45, 1, -0.3, e * k);
    aimMix(r, 'uArmL', 0.7, 0.55, -0.05, e * k); aimMix(r, 'lArmL', 0.3, 1, 0, e * k); chestTurn(r, _X, -0.15 * e * k); c.headExtra = { yaw: 0, pitch: -0.35 * e * k }; } },
  stretch: { dur: 2.6, pose(c, r, u, e) { const k = band(u, 0.3, 0.62, 0.25);      /* (the arms go up and come down over ~0.65 s: down in a third of a second, the hands whipped) */ aimMix(r, 'uArmL', 0.35, 1, -0.1, e * k); aimMix(r, 'lArmL', -0.1, 1, 0, e * k); aimMix(r, 'uArmR', -0.35, 1, -0.1, e * k); aimMix(r, 'lArmR', 0.1, 1, 0, e * k);
    chestTurn(r, _X, -0.2 * e * k); c.headExtra = { yaw: 0, pitch: -0.3 * e * k }; } },
  scratch: { dur: 2.2, sit: true, pose(c, r, u, e, t) { aimMix(r, 'uArmR', -0.55, 0.55, 0.3, e); aimMix(r, 'lArmR', 0.6, 0.5 + Math.sin(t * 22) * 0.12, -0.3, e); c.headExtra = { yaw: 0.1 * e, pitch: 0.12 * e }; } },
  duckBack: { dur: 1.1, sit: true, start(c) { if (c.motion) c.motion.kick(0.3); }, pose(c, r, u, e) { const k = Math.sin(Math.PI * Math.min(1, u * 1.3)) * e * (c.motion ? c.motion.T.ex : 1); aimMix(r, 'uArmL', 0.35, 0.1, 0.9, k); aimMix(r, 'lArmL', -0.3, 0.9, 0.2, k); aimMix(r, 'uArmR', -0.35, 0.1, 0.9, k); aimMix(r, 'lArmR', 0.3, 0.9, 0.2, k); chestTurn(r, _X, -0.2 * k); } },
  startle: { dur: 1.3, sit: true, start(c) { if (c.motion) c.motion.kick(0.45); },      // (the shoulders hunch, the body draws in: a squash, volume kept)
    pose(c, r, u, e) { const k = Math.exp(-4 * u) * Math.min(1, u * 12) * e * (c.motion ? c.motion.T.ex : 1);      /* (EXAGGERATION: a touch bigger for the livelier ones) */ aimMix(r, 'uArmL', 0.45, -0.5, 0.35, k); aimMix(r, 'lArmL', 0.2, 0.3, 0.6, k); aimMix(r, 'uArmR', -0.45, -0.5, 0.35, k); aimMix(r, 'lArmR', -0.2, 0.3, 0.6, k); chestTurn(r, _X, -0.12 * k); r.bob = (r.bob || 0) + 0.02 * k; } },
  point: { dur: 2.4, pose(c, r, u, e, t, h) { const k = band(u, 0.1, 0.85), s = h.side; aimMix(r, 'uArmR', -0.35 + s * 0.3, 0.1, 1, e * k); aimMix(r, 'lArmR', -0.3 + s * 0.3, 0.1, 1, e * k); c.headExtra = { yaw: s * 0.35 * e * k, pitch: -0.05 }; },
    start(c, h) { h.side = Math.random() < 0.5 ? -1 : 1; } },
  clap: { dur: 2.2, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.1, 0.85), cl = (Math.sin(t * 15) * 0.5 + 0.5) * 0.3;
    aimMix(r, 'uArmL', 0.3, -0.5, 0.8, e * k); aimMix(r, 'lArmL', -0.55 - cl, 0.25, 0.8, e * k); aimMix(r, 'uArmR', -0.3, -0.5, 0.8, e * k); aimMix(r, 'lArmR', 0.55 + cl, 0.25, 0.8, e * k); } },
  hug: { dur: 3.4, pose(c, r, u, e, t) { const k = band(u, 0.12, 0.85), pat = Math.sin(t * 7) * 0.12 * sm(0.3, 0.4, u);
    aimMix(r, 'uArmL', 0.35, -0.05, 1, e * k); aimMix(r, 'lArmL', -0.85, 0.12 + pat, 0.55, e * k); aimMix(r, 'uArmR', -0.35, 0.05, 1, e * k); aimMix(r, 'lArmR', 0.85, 0.2, 0.55, e * k);
    chestTurn(r, _X, 0.12 * e * k); c.headExtra = { yaw: 0.45 * e * k, pitch: 0.05 }; } },
  // EATING SOMETHING (Nan, when she's given what she wanted: opts.food): in the hand, up to the mouth for a bite (two for
  // anything bigger), chewed; a drink tipped to the lips instead
  nibble: { dur: 4.6, sit: true, start(c, h) { const f = FOODS[h.food] || {}, n = f.bites || 1; h.prop = 'food:' + h.food; h.drink = !!f.drink; h.two = n >= 2; h.last = f.drink || n > 2 ? 2 : h.two ? 0.78 : 0.5; },
    pose(c, r, u, e, t, h) { const k = band(u, 0.06, 0.92), m = Math.max(band(u, 0.28, 0.44, 0.07), h.two ? band(u, 0.58, 0.72, 0.07) : 0);
      aimMix(r, 'uArmR', -0.2 + 0.25 * m, -0.6 + 0.25 * m, 0.8 + 0.2 * m, e * k); aimMix(r, 'lArmR', 0.5 + 0.35 * m, 0.25 + 0.75 * m, 1 - 1.15 * m, e * k);      // (measured: the food comes to within a couple of cm of the lips)
      h.tilt = h.drink ? 0.85 * m * e : 0; h.bite = !h.drink && m > 0.8; h.hide = u > h.last;
      c.headExtra = { yaw: 0, pitch: (0.25 * (1 - m) - 0.1 * m) * e * k }; } },
  // LISA
  teddyCheck: { dur: 2.8, who: ['lisa'], line: 'teddyCheck', lineP: 0.5, pose(c, r, u, e, t, h) { const k = band(u, 0.1, 0.85); aimMix(r, 'uArmL', 0.4, 0.45, 0.6, e * k); aimMix(r, 'lArmL', -0.7, 0.65, 0.2, e * k);
    c.headExtra = { yaw: THREE.MathUtils.clamp(h.yaw || 0, -1.1, 1.1) * e * k, pitch: -0.05 }; },
    start(c, h, H) { const td = H.g.teddy; h.yaw = td ? wrapA(Math.atan2(td.x - c.rag.root.x, td.z - c.rag.root.z) - c.rag.yaw) : rnd(-1, 1); } },
  teddyShare: { dur: 5, who: ['lisa'], sit: true, prop: 'roastie', line: 'teddyFed', lineP: 0.6, need: (c, H) => H.teddyNear(c, 2.5), pose(c, r, u, e) { const k = band(u, 0.1, 0.85);
    aimMix(r, 'uArmR', -0.25, -0.75, 0.6, e * k); aimMix(r, 'lArmR', -0.05, -0.75, 0.75, e * k); if (!c.seated) chestTurn(r, _X, 0.35 * e * k); c.headExtra = { yaw: 0, pitch: 0.45 * e * k }; },
    end(c, h, H) { const td = H.g.teddy; if (td && td.heart && H.teddyNear(c, 2.5)) { td.headPos(_w); _w.y += 0.12; td.heart(_w); td.happyT = 3; } } },
  cuddle: { dur: 7.5, who: ['lisa'], need: (c, H) => !c.seated && H.teddyNear(c, 2.2) && H.g.teddy.mode === 'follow', pose: cuddlePose, end: cuddleEnd },
  // KAREN
  wipe: { dur: 5.5, who: ['karen'], prop: 'cloth', line: 'clean', lineP: 0.45, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.9), a = t * 5.5;
    chestTurn(r, _X, 0.42 * e * k); aimMix(r, 'uArmR', -0.25, -0.55, 0.8, e * k); aimMix(r, 'lArmR', -0.1 + 0.35 * Math.sin(a), -0.55, 0.9 + 0.2 * Math.cos(a), e * k);
    aimMix(r, 'uArmL', 0.25, -0.6, 0.7, e * k); aimMix(r, 'lArmL', 0.1, -0.5, 1, e * k); c.headExtra = { yaw: 0, pitch: 0.45 * e * k }; } },
  plump: { dur: 3.6, who: ['karen'], prop: 'cushion', line: 'plump', lineP: 0.4, pose(c, r, u, e, t, h) { const k = band(u, 0.08, 0.9), p = Math.max(0, Math.sin(t * 8)) * 0.18;
    aimMix(r, 'uArmL', 0.3, -0.4, 1, e * k); aimMix(r, 'lArmL', -0.4, 0.05 + p, 1, e * k); aimMix(r, 'uArmR', -0.3, -0.4, 1, e * k); aimMix(r, 'lArmR', 0.4, 0.05 + p, 1, e * k);
    chestTurn(r, _X, 0.15 * e * k); h.squash = 1 - p * 1.2; c.headExtra = { yaw: 0, pitch: 0.3 * e * k }; } },
  straighten: { dur: 3, who: ['karen'], pose(c, r, u, e, t) { const k = band(u, 0.1, 0.85), w = Math.sin(t * 3) * 0.08;
    aimMix(r, 'uArmL', 0.3, -0.15, 1, e * k); aimMix(r, 'lArmL', -0.25 + w, 0.35, 1, e * k); aimMix(r, 'uArmR', -0.3, -0.15, 1, e * k); aimMix(r, 'lArmR', 0.25 + w, 0.35 - w, 1, e * k);
    c.headExtra = { yaw: w, pitch: 0.12 * e * k }; } },
  // PAUL
  tinker: { dur: 6, who: ['paul'], prop: 'screwdriver', prop2: 'gadget', line: 'tinker', lineP: 0.4, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.9), tw = Math.sin(t * 9) * 0.25;
    aimMix(r, 'uArmL', 0.25, -0.6, 0.8, e * k); aimMix(r, 'lArmL', -0.45, 0.1, 1, e * k); aimMix(r, 'uArmR', -0.25, -0.55, 0.8, e * k); aimMix(r, 'lArmR', 0.35 + tw * 0.2, 0.2, 1, e * k);
    chestTurn(r, _X, 0.15 * e * k); c.headExtra = { yaw: 0, pitch: 0.45 * e * k }; } },
  deals: { dur: 5.5, who: ['paul'], sit: true, prop: 'phone', line: 'deal', lineP: 0.6, lineAt: 0.8, pose: phonePose },
  // NAN
  choc: { dur: 5.5, who: ['joan'], sit: true, prop: 'choc', line: 'choc', lineP: 0.5, lineAt: 0.85, pose(c, r, u, e, t, h) { const k = band(u, 0.06, 0.92), un = band(u, 0.05, 0.42), m = band(u, 0.48, 0.66, 0.06), tw = Math.sin(t * 10) * 0.1 * un;
    aimMix(r, 'uArmL', 0.2, -0.6, 0.8, e * un); aimMix(r, 'lArmL', -0.5 + tw, 0.25, 1, e * un);
    aimMix(r, 'uArmR', -0.2 + 0.05 * m, -0.6 + 0.4 * m, 0.8 + 0.2 * m, e * k); aimMix(r, 'lArmR', 0.5 - 0.1 * m - tw, 0.25 + 0.75 * m, 1 - 1.2 * m, e * k);
    h.hide = u > 0.62; c.headExtra = { yaw: 0, pitch: (0.35 * un - 0.1 * m + (u > 0.66 ? Math.sin(t * 9) * 0.04 : 0)) * e * k }; } },
  leaflets: { dur: 5.5, who: ['joan'], sit: true, prop2: 'leaflets', line: 'leaflets', lineP: 0.3, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.9), f = Math.sin(t * 6);
    aimMix(r, 'uArmL', 0.25, -0.6, 0.8, e * k); aimMix(r, 'lArmL', -0.35, 0.25, 1, e * k); aimMix(r, 'uArmR', -0.2, -0.6, 0.8, e * k); aimMix(r, 'lArmR', 0.3 + 0.15 * f, 0.3, 1, e * k);
    c.headExtra = { yaw: 0, pitch: 0.4 * e * k }; } },
  sigh: { dur: 2.8, who: ['joan'], sit: true, stand: false, line: 'sigh', lineP: 0.7, lineAt: 0.3, pose(c, r, u, e) { const ex = band(u, 0.15, 0.5, 0.15);
    chestTurn(r, _X, (0.12 * ex - 0.1 * band(u, 0.5, 0.9)) * e); c.headExtra = { yaw: 0, pitch: (-0.3 * band(u, 0.45, 0.9)) * e }; } },
  nanPhone: { dur: 9, who: ['joan'], sit: true, prop: 'phone', pose(c, r, u, e, t) { const k = band(u, 0.06, 0.93);
    aimMix(r, 'uArmR', -0.15, -0.55, 0.85, e * k); aimMix(r, 'lArmR', -0.25, 0.15, 1, e * k); aimMix(r, 'uArmL', 0.25, -0.75, 0.6, e * k); aimMix(r, 'lArmL', -0.35, 0.1, 1, e * k);
    c.headExtra = { yaw: 0, pitch: 0.45 * e * k }; } },
  // JIMMY
  handheld: { dur: 8, who: ['jimmy'], sit: true, prop: 'handheld', two: true, pose(c, r, u, e, t) { const k = band(u, 0.06, 0.93), j = Math.sin(t * 17) * 0.03, j2 = Math.sin(t * 13 + 1) * 0.03;
    aimMix(r, 'uArmL', 0.22, -0.8, 0.55, e * k); aimMix(r, 'lArmL', -0.5, 0.25 + j, 1, e * k); aimMix(r, 'uArmR', -0.22, -0.8, 0.55, e * k); aimMix(r, 'lArmR', 0.5, 0.25 + j2, 1, e * k);
    c.headExtra = { yaw: 0, pitch: 0.5 * e * k }; } },
  // SOPHIE AND CHARLI
  selfie: { dur: 4.2, who: ['sophie', 'charli'], prop: 'phone', face: true, line: 'selfie', lineP: 0.5, pose(c, r, u, e, t, h) { const k = band(u, 0.1, 0.88);
    aimMix(r, 'uArmR', -0.4, 0.55, 0.75, e * k); aimMix(r, 'lArmR', -0.1, 0.4, 1, e * k); aimMix(r, 'uArmL', 0.8, -0.6, -0.1, e * k); aimMix(r, 'lArmL', -0.7, -0.6, 0.1, e * k);
    h.flash = u > 0.62 && u < 0.67; c.headExtra = { yaw: -0.15 * e * k, pitch: -0.2 * e * k }; } },
  scroll: { dur: 6, who: ['sophie', 'charli', 'tommy', 'jimmy'], sit: true, prop: 'phone', pose: phonePose },
  cheers: { dur: 3.6, who: ['sophie', 'charli', 'karen', 'lisa', 'paul', 'michael'], sit: true, prop: 'flute', line: 'cheers', lineP: 0.6, lineAt: 0.35, pose(c, r, u, e, t, h) { const k = band(u, 0.08, 0.9), up = band(u, 0.3, 0.55, 0.1); h.tilt = band(u, 0.62, 0.8, 0.06) * e; if (h.tilt > 0.01) { aimMix(r, 'uArmR', -0.2, -0.3, 1, h.tilt); aimMix(r, 'lArmR', 0.35, 0.95, -0.2, h.tilt); c.headExtra = { yaw: 0, pitch: -0.2 * h.tilt }; }
    aimMix(r, 'uArmR', -0.3, -0.4 + 0.75 * up, 0.9, e * k); aimMix(r, 'lArmR', -0.1, 0.35 + 0.6 * up, 1 - 0.5 * up, e * k); } },
  // TOMMY (beside Nan: life.js brings them together)
  helpNan: { dur: 9, who: ['tommy'], pose(c, r, u, e, t, h) { const k = band(u, 0.06, 0.93), tap = Math.max(0, Math.sin(t * 4)) * 0.12 * band(u, 0.25, 0.8);
    aimMix(r, 'uArmL', 0.05, -0.55, 0.85, e * k); aimMix(r, 'lArmL', -0.45 + (h.side || 0) * 0.2, -0.35 - tap, 0.9, e * k); chestTurn(r, _X, 0.18 * e * k);
    c.headExtra = { yaw: (h.look || 0) * e * k, pitch: 0.5 * e * k }; } },
  // MICHAEL
  lean: { dur: 4.5, who: ['michael'], need: (c) => c.stick && c.stick.mode === 'hand', pose(c, r, u, e, t) { const k = band(u, 0.12, 0.85); chestTurn(r, _Z, -0.14 * e * k); r.pose.pelvis.premultiply(_q2.setFromAxisAngle(_Z, 0.06 * e * k)); c.headExtra = { yaw: 0, pitch: 0.05, }; } },
  shift: { dur: 4.5, who: ['michael'], pose(c, r, u, e, t) { const k = band(u, 0.1, 0.9), s = Math.sin(t * 2.1) * 0.09 + Math.sin(t * 3.7) * 0.04;
    chestTurn(r, _Z, s * e * k); r.pose.pelvis.premultiply(_q2.setFromAxisAngle(_Z, -s * 0.6 * e * k)); aimMix(r, 'uArmL', 0.35, -0.9, 0.1, e * k * 0.7); } },
};
function phonePose(c, r, u, e, t) { const k = band(u, 0.06, 0.93), th = Math.sin(t * 7) * 0.05;
  aimMix(r, 'uArmR', -0.2, -1, 0.3, e * k); aimMix(r, 'lArmR', -0.1, 0.25 + th, 1, e * k); aimMix(r, 'uArmL', 0.25, -1, 0.35, e * k); aimMix(r, 'lArmL', -0.2, 0.25, 1, e * k);
  c.headExtra = { yaw: 0, pitch: 0.38 * e * k }; }
const sayB = (c, b, pri = 2) => { if (c.banks && c.banks[b] && c.banks[b].length) c.say(b, pri); };
Object.assign(HABITS, MOVES);
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
// who does what (as well as the everyday ones), and how often (a weight)
const EVERYDAY = { sip: 2, laugh: 0.6, yawn: 0.5, stretch: 0.5, scratch: 0.5, point: 0.6, clap: 0.3 };
const OWN = {
  lisa: { cuddle: 2.5, teddyCheck: 1.5, teddyShare: 1.2, cheers: 0.4 }, karen: { wipe: 2, plump: 1.5, straighten: 1.2, cheers: 0.4 }, paul: { tinker: 1.8, deals: 1.8, cheers: 0.3 },
  joan: { choc: 2.5, leaflets: 1.5 }, jimmy: { handheld: 2.5, scroll: 0.8 }, sophie: { selfie: 1.5, scroll: 1.5, cheers: 1.2 }, charli: { selfie: 1.5, scroll: 1.5, cheers: 0.8 },
  tommy: { scroll: 1.2 }, michael: { lean: 1.5, shift: 1.5, cheers: 0.3 },
};

// LISA AND TEDDY: she bends down, scoops him up, a cuddle and a kiss (on the lips: a heart), a little sway, then back down he goes
function cuddlePose(c, r, u, e, t, h, H) {
  const T = h.dur * u, td = H.g.teddy;
  const down1 = band(T, 0.15, 1.1, 0.5), down2 = band(T, 6.2, 7.2, 0.5), holding = T > 1.2 && T < 6.6;
  c.stoopK = Math.max(down1, down2) * 0.9;
  if (td && T > 1.0 && T < 6.7) { if (!td.carriedBy) { td.carriedBy = c; td.carryK = 0; } }
  else if (td && td.carriedBy === c && T >= 6.7) cuddleEnd(c, h, H);
  if (holding) { const k = band(T, 1.2, 6.2, 0.4), sw = Math.sin(t * 2.2) * 0.07 * band(T, 3.2, 5.8, 0.3);
    aimMix(r, 'uArmL', 0.2, -0.85, 0.5, k); aimMix(r, 'lArmL', -0.8, -0.05, 0.6, k); aimMix(r, 'uArmR', -0.2, -0.85, 0.5, k); aimMix(r, 'lArmR', 0.8, 0.0, 0.6, k);
    chestTurn(r, _Z, sw); const kiss = band(T, 2.2, 3.2, 0.3); chestTurn(r, _X, 0.3 * kiss * k); c.headExtra = { yaw: 0, pitch: (0.3 + 0.35 * kiss) * k };      // (the kiss: a lean down to his head)
    if (!h.kissed && T > 2.7) { h.kissed = true; if (td) { td.headPos(_w); _w.y += 0.12; td.heart(_w); td.happyT = 4; H.g.sfx && H.g.sfx('kiss', _w, 0.8); } sayB(c, 'teddyKiss', 4); } }
}
function cuddleEnd(c, h, H) { const td = H.g.teddy; c.stoopK = 0; if (td && td.carriedBy === c) { td.carriedBy = null; const r = c.rag, s = Math.sin(r.yaw), co = Math.cos(r.yaw); td.x = r.root.x + s * 0.45; td.z = r.root.z + co * 0.45; td.setMode && td.setMode('follow'); } }

// GRIPS: how each prop is held. The forearm is turned (rolled round its own length) so the palm faces the right way: up
// and toward the face for a phone (it lies on the palm, screen up), sideways (thumb up) for a mug or a glass (it stands in
// the curl of the fingers), and the fingers curl round it (the scans' fingers are one rigid piece hinged at the knuckles:
// ragdoll.js splitFingers). palm: the way the palm faces, in the body's own frame (in: toward the body's middle).
const GRIPS = {
  phone: { palm: [0.25, 0.8, -0.55], curl: 0.22 }, leaflets: { palm: [-0.25, 0.8, -0.55], curl: 0.2 }, handheld: { palm: [0.35, 0.75, -0.5], curl: 0.25, both: true },
  mug: { palm: ['in', 0, 0.15], curl: 0.42 }, mugE: { palm: ['in', 0, 0.15], curl: 0.42 }, flute: { palm: ['in', 0.35, 0.1], curl: 0.62 }, choc: { palm: ['in', 0.55, -0.3], curl: 0.35 },
  screwdriver: { palm: ['in', 0.2, 0], curl: 0.55 }, gadget: { palm: ['in', 0.7, -0.2], curl: 0.3 }, roastie: { palm: [0, 0.85, 0.3], curl: 0.15 },
  cloth: { palm: [0, -1, 0.1], curl: 0.08 }, cushion: { palm: ['in', 0, 0], curl: 0.15, both: true },
};
const _ax = new THREE.Vector3(), _p = new THREE.Vector3(), _t = new THREE.Vector3(), _c3 = new THREE.Vector3();
// NPC GRIPS FROM grips.js: the prop's own shape (shapeOf) and the grip the player's hand would use for it (gripFor: wrap round,
// rest on the fingers, or two hands) set how far the family's fingers close round it; the palm's facing stays per prop (GRIPS).
// Worked out once per prop.
// NPC GRIPS FROM grips.js: what's in the hand sits in the scanned hand exactly as it would in the player's own: the same grip
// (gripFor, from the prop's own shape: wrapped round a mug, pinched by a flute's stem, a sweet pinched, a screwdriver in the
// fist, a phone or leaflets lying on the flat of the hand) gives where the prop sits in grip space and how far each finger
// closes; the scanned hand's frame (handAxes: palm, along the fingers, across) is put onto grip space (X out of the back of
// the hand, Y up the wrist, Z across to the little finger), and the forearm rolls so the prop's up stays up (a drink) or its
// screen faces the eyes. Worked out once per prop; nothing per frame but a little vector maths.
const _gq = new THREE.Quaternion(), _gm = new THREE.Matrix4(), _gx = new THREE.Vector3(), _gy = new THREE.Vector3(), _gz = new THREE.Vector3(), _go = new THREE.Vector3(), _gu = new THREE.Vector3();
const V = (x, y, z) => new THREE.Vector3(x, y, z), AXV = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
const avgCurl = (P) => P ? (P.index + P.ring + P.pinky) / 3 : 0.3;
export function npcGripFor(mesh, kind) {
  if (mesh.userData.npcGrip) return mesh.userData.npcGrip;
  const base = GRIPS[kind] || { palm: ['in', 0, 0], curl: 0.3 }; let out = { ...base, kind };
  try {
    let g = null, up = V(0, 1, 0), face = 'up', pose = null, method = null, at = null, rr = 0, ra = 0, capv = 0, tries = null;
    const fist = (axis, upv, a, r, P, ra2) => { g = wrapGrip(axis, upv, a, r); pose = P; method = 'fist'; at = a; rr = r; ra = ra2 || r; };
    if (kind === 'phone' || kind === 'leaflets') {      // lying on the flat of the hand, screen (or the top sheet) up to the eyes
      const th = kind === 'phone' ? 0.0045 : 0.009; g = { p: V(0.004 - th, -0.03, 0.038), q: frameQ(V(0, 0, 1), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0)) }; up = V(0, 0, 1); face = 'eyes'; pose = { index: 0.22, middle: 0.22, ring: 0.26, pinky: 0.3 }; method = 'rest';
    } else if (kind === 'flute') fist(V(0, -1, 0), V(0, 0, 1), V(0, -0.045, 0), 0.003, POSES.stem);      // the fist round the stem, the bowl above the hand
    else if (kind === 'screwdriver') { fist(V(0, -1, 0), V(0, 0, 1), V(0, 0, 0), 0.013, POSES.handle); face = null; }      // round the handle, the blade out past the thumb
    else if (kind === 'mug' || kind === 'mugE') fist(V(0, -1, 0), V(0, 0, -1), V(0, 0, 0), 0.038, POSES.wrap);      // round the mug, the handle away from the palm
    else if (kind === 'choc') { fist(V(1, 0, 0), V(0, 1, 0), V(0, 0, 0), 0.0125, POSES.handle); capv = 0.75; tries = [0.012, 0.02, 0.004]; }      // in the fingers (out past the knuckles, so they close round it gently, not right up like a claw), the wrapper's twists out either side
    else if (kind === 'gadget') { g = { p: V(0.004 - 0.025, -0.03, 0.038), q: frameQ(V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(-1, 0, 0)) }; up = V(0, 0, 1); pose = { index: 0.6, middle: 0.6, ring: 0.6, pinky: 0.6 }; method = 'rest'; capv = 0.98; }      // Paul's gadget in his palm like a remote, face up to work on, the fingers and thumb up its sides (a 7 by 5 cm box is too thick for a fist round it: his fingers stopped on its face)
    else if (kind === 'roastie') { g = { p: V(-0.025, -0.03, 0.038), q: new THREE.Quaternion() }; pose = POSES.flat; method = 'rest'; face = null; }      // (for Teddy: offered on the flat of the hand)
    else if (kind !== 'cushion' && kind !== 'cloth' && kind !== 'handheld') {
      const ft = kind.startsWith('food:') ? kind.slice(5) : null, nm = ft ? (FOODS[ft] && FOODS[ft].label) || ft : kind;
      const was = mesh.visible; mesh.visible = true; mesh.position.set(0, 0, 0); mesh.quaternion.identity(); const e = { mesh, kind: 'prop', name: nm }; e.shape = shapeOf(e); mesh.visible = was;
      g = gripFor(e); pose = g && g.pose; if (g && g.two) g = null;
      // (food in someone's hand: fitted to their own hand like the mug, round it: a drink or anything taller than it's
      //  wide in the fist; a sausage roll or a turkey leg along the palm; a sweet or a mince pie in the fingers, past the knuckles)
      if (g && ft) { const sh = e.shape, L = [sh.size.x, sh.size.y, sh.size.z], C = sh.centre.clone(), U = AXV[sh.up].clone().multiplyScalar(sh.upSign || 1), o2 = [0, 1, 2].filter(i => i !== sh.up), oa = o2.map(i => L[i]);
        const longH = AXV[oa[0] >= oa[1] ? o2[0] : o2[1]].clone(), shortH = AXV[oa[0] >= oa[1] ? o2[1] : o2[0]].clone(), footMin = Math.min(...oa), height = L[sh.up], cl = THREE.MathUtils.clamp;
        const GLASS = { prosecco: [0.028, -0.09, -0.02, 0.022, 0.07, -0.058], sherry: [0.023, -0.062, -0.02, 0.022, 0.04, -0.042] }[ft];
        if (GLASS) {      // (a glass on a stem: by the stem, the bowl above the hand; its shape as cylinders (the merged mesh's box would hide the stem))
          const [br, y0, y1, gr, y2, ys] = GLASS, cyl = (x, y, z, r, a, b) => { const dr = Math.hypot(x, z) - r, dy = Math.max(a - y, y - b); return Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0); };
          mesh.userData.sdf = (x, y, z) => Math.min(cyl(x, y, z, br, y0 - 0.002, y0 + 0.002), cyl(x, y, z, 0.004, y0, y1), cyl(x, y, z, gr, y1, y2));
          fist(V(0, -1, 0), V(0, 0, 1), V(0, ys, 0), 0.003, POSES.stem); }
        else if (ft === 'bat') fist(V(0, -1, 0), V(0, 0, 1), V(0, -0.1, 0), 0.012, POSES.handle);      // (a table tennis bat: round its handle, the blade up past the thumb, not round the middle of its box)
        else if (ft === 'turkeyleg') { fist(V(-1, 0, 0), V(0, 1, 0), V(-0.065, 0, 0), 0.011, POSES.handle); up = V(1, 0, 0); }      // (by its bone, the meat up)
        else if (g.type === 'wrap') fist(U.clone().negate(), shortH, C, cl(footMin / 2, 0.012, 0.045), POSES.wrap);
        else if (g.type === 'palm' || g.type === 'hold') fist(longH, U, C, cl(Math.min(footMin, height) / 2, 0.01, 0.035), POSES.wrap);
        else if (g.type === 'pinch') { fist(longH, U, C, cl(Math.min(footMin, height) / 2, 0.006, 0.02), POSES.handle); capv = 0.75; tries = [0.012, 0.02, 0.004]; } } }
    const wrap = method === 'fist' || pose === POSES.wrap || pose === POSES.handle;
    // (a guess at how far the fingers close, until the fit (fitGen) has measured it on the person's own hand)
    const cu = wrap ? Math.max(0.72, (pose ? avgCurl(pose) : g.curl) + 0.18) : pose ? avgCurl(pose) : g.curl ?? out.curl;
    if (g && g.p && g.q) out = { ...out, gp: g.p.clone(), gq: g.q.clone(), up, face, method, at, r: rr, ra, cap: capv || undefined, tries: tries || undefined, curl: THREE.MathUtils.clamp(cu, 0.05, 0.95), mid: THREE.MathUtils.clamp(wrap ? cu : pose ? pose.middle : cu, 0.05, 0.95) };
  } catch (e) { /* (a prop grips.js can't measure keeps its own) */ }
  return (mesh.userData.npcGrip = out);
}
// the scanned hand's grip frame (in whatever frame its axes are given): X out of the back of the hand (the right; mirrored on the
// left), Y up the wrist, Z across to the little finger
// (Z from the other two, so it's always a turn and never a mirror image: a hand that wasn't re-cut has its `width` whichever
// way round the scan gave it (its curlSign says which); taken as it came, Karen's hands made a mirrored frame, and nothing
// could be fitted in them: a mug or a phone was put through the back of her hand)
function gripBasis(n, palm, along, width) { const R = n.endsWith('R'); _gx.copy(palm).multiplyScalar(R ? -1 : 1); _gy.copy(along).negate(); _gz.crossVectors(_gx, _gy).normalize(); }
const mirror = (n, p, q, op, oq) => { op.copy(p); oq.copy(q); if (n.endsWith('L')) { op.x = -op.x; oq.set(oq.x, -oq.y, -oq.z, oq.w); } };
const _mp = new THREE.Vector3(), _mq = new THREE.Quaternion();
const FING = ['index', 'ring', 'pinky'], FIN_IN = { pinky: 0.42, ring: 0.36, index: 0.27 }, FIN_OUT = { index: 0.45, ring: 0.37, pinky: 0.3 };
function gripArm(r, n, g, e, tilt = 0) {
  const ax = r.handAxes && r.handAxes[n]; if (!ax || e <= 0.001) return;
  const pose = r.pose[n], side = n.endsWith('L') ? 1 : -1;
  _ax.copy(r.parts[n].def.dir).applyQuaternion(pose).normalize();
  if (g.gq && g.face) {      // (shape-driven: roll so the prop's up (or its screen) points where it should, in the body's own frame)
    _p.copy(ax.palm).applyQuaternion(pose); _t.copy(ax.along).applyQuaternion(pose); _c3.copy(ax.width).applyQuaternion(pose); gripBasis(n, _p, _t, _c3);
    mirror(n, g.gp, g.gq, _mp, _mq); _gu.copy(g.up).applyQuaternion(_mq); { const Ft = g.fits && g.fits[n]; if (Ft && Ft.tilt) _gu.applyAxisAngle(_X, -Ft.tilt); }      // (held on the diagonal: the wrist turns that much more to keep it upright)
    _go.set(0, 0, 0).addScaledVector(_gx, _gu.x).addScaledVector(_gy, _gu.y).addScaledVector(_gz, _gu.z);
    _t.set(0, 1, 0); if (g.face === 'eyes') _t.set(0, 0.85, -0.55); else if (tilt > 0.001 || tilt < -0.001) _t.set(0, Math.cos(tilt), -Math.sin(tilt));      // (a sip: the wrist turns the top towards the mouth, so the mug turns with the hand round it, not through the fingers)
    _go.addScaledVector(_ax, -_go.dot(_ax)); _t.addScaledVector(_ax, -_t.dot(_ax));
    if (_go.lengthSq() > 1e-6 && _t.lengthSq() > 1e-6) { _go.normalize(); _t.normalize(); const a = Math.atan2(_c3.crossVectors(_go, _t).dot(_ax), _go.dot(_t)); pose.premultiply(_q2.setFromAxisAngle(_ax, a * e)); }
  } else if (!g.gq) {
    _p.copy(ax.palm).applyQuaternion(pose); _p.addScaledVector(_ax, -_p.dot(_ax));
    _t.set(g.palm[0] === 'in' ? -side : g.palm[0] * (g.both ? -side : 1), g.palm[1], g.palm[2]); _t.addScaledVector(_ax, -_t.dot(_ax));
    if (_p.lengthSq() > 1e-6 && _t.lengthSq() > 1e-6) { _p.normalize(); _t.normalize(); const a = Math.atan2(_c3.crossVectors(_p, _t).dot(_ax), _p.dot(_t)); pose.premultiply(_q2.setFromAxisAngle(_ax, a * e)); }
  }
  const hp = r.handPose && r.handPose[n], F = g.fits && g.fits[n]; if (hp) { const tc = F ? F.curl : g.curl, tm = F ? F.mid : (g.mid ?? g.curl); hp.curl += (tc * e - hp.curl) * 0.35; hp.mid += (tm * e - hp.mid) * 0.35; if (e > 0.02) hp.heldF = r.frameNo;
    // (a re-cut hand: FOLLOW-THROUGH in the fingers: closing, the little finger leads and the index follows, the thumb
    // closing last to oppose them; opening, the index lets go first. The thumb goes to the fit's own, round the far side)
    if (ax.f) { for (const fn of FING) { const w = (F && F.per ? F.per[fn] : tc) * e, v = hp[fn] ?? hp.curl; hp[fn] = v + (w - v) * (w > v ? FIN_IN[fn] : FIN_OUT[fn]); }
      if (ax.thumb) { const wt = (F && F.thumb != null ? F.thumb : Math.min(0.6, 0.75 * tc)) * e, v = hp.thumb ?? Math.min(0.6, 0.75 * hp.curl); hp.thumb = v + (wt - v) * (wt > v ? 0.24 : 0.4); const wo = (F && F.opp || 0) * e, vo = hp.opp || 0; hp.opp = vo + (wo - vo) * (Math.abs(wo) > Math.abs(vo) ? 0.24 : 0.4); const ws = (F && F.swing || 0) * e, vs = hp.swing || 0; hp.swing = vs + (ws - vs) * (ws > vs ? 0.24 : 0.4); } } }
}
// (before the fit's ready, or a model whose fingers weren't split: the grip's own place in the hand's frame, from the forearm)
function placeGuess(r, n, m, g) {
  const ax = r.handAxes[n], q = r.partQuat(n, _gq), s = r.height / 1.68;
  _p.copy(ax.palm).applyQuaternion(q); _t.copy(ax.along).applyQuaternion(q); _c3.copy(ax.width).applyQuaternion(q); gripBasis(n, _p, _t, _c3);
  r.grip(n, _go); _go.addScaledVector(_p, 0.022 * s).addScaledVector(_t, -0.01 * s).addScaledVector(_c3, 0.038 * s);
  mirror(n, g.gp, g.gq, _mp, _mq); m.position.copy(_go).addScaledVector(_gx, _mp.x * s).addScaledVector(_gy, _mp.y * s).addScaledVector(_gz, _mp.z * s);
  _gm.makeBasis(_gx, _gy, _gz); m.quaternion.setFromRotationMatrix(_gm).multiply(_mq);
}
// WHERE IT SITS IN THE HAND: fitted to each person's own scanned hand, once (per person, hand and prop), and then carried by
// the hand's own bone, so it goes wherever the hand goes, wrist and all.
// The fit is worked out in the scan's own rest pose ("bind space": the hand's vertices as they were scanned, the fingers
// curled by the same knuckle turns ragdoll.js gives them), against the prop's real shape (its cylinders, boxes, cones and
// handle, not a box round it):
//   round it ('fist': a mug, a flute's stem, a screwdriver, a chocolate, Paul's gadget): its middle across the hand at the
//     base of the fingers, slid in until it touches the palm, then the fingers close until they touch it
//   on the flat of the hand ('rest': a phone, the leaflets): over the middle of the palm, let down onto it, the fingers
//     curled up just to its edge
// and it's measured: which parts of the hand touch it (within a centimetre: the palm, the thumb, the index finger, the middle
// finger), and how far anything goes into it (no more than a couple of millimetres).
const _hm4 = new THREE.Matrix4(), _hm5 = new THREE.Matrix4(), _hsc = new THREE.Vector3();
function placeFitted(r, n, m, F) {
  const hb = r.handBone[n], b = r.bones[hb]; _hm4.compose(b.position, b.quaternion, b.scale).multiply(r.mesh.skeleton.boneInverses[hb]);
  const g = r.group; if (g.scale.x !== 1 || g.scale.y !== 1 || g.position.x !== 0 || g.position.z !== 0) _hm4.premultiply(_hm5.compose(g.position, g.quaternion, g.scale));
  _hm4.multiply(F.M); _hm4.decompose(m.position, m.quaternion, _hsc);
}
// the prop's shape: its pieces (cylinder, cone, box, half-ring handle, ball), each with its place in the prop; distance from a
// point in the prop's own frame to its surface (minus inside)
function propSDF(m) {
  if (m.userData.sdf) return m.userData.sdf; const parts = [], inv = new THREE.Matrix4();
  m.updateMatrixWorld(true); const root = new THREE.Matrix4().copy(m.matrixWorld).invert();
  m.traverse(o => { if (!o.isMesh || !o.geometry) return; const G = o.geometry, P = G.parameters || {}, t = G.type; if (t === 'PlaneGeometry') return;
    inv.multiplyMatrices(root, o.matrixWorld).invert(); const e = Array.from(inv.elements); let sh;
    if (t === 'CylinderGeometry') sh = [1, P.radiusTop, P.radiusBottom, P.height]; else if (t === 'ConeGeometry') sh = [1, 0, P.radius, P.height];
    else if (t === 'BoxGeometry') sh = [0, P.width / 2, P.height / 2, P.depth / 2]; else if (t === 'TorusGeometry') sh = [2, P.radius, P.tube, P.arc ?? Math.PI * 2];
    else if (P.radius) sh = [3, P.radius]; else { if (!G.boundingBox) G.computeBoundingBox(); const bb = G.boundingBox; sh = [0, (bb.max.x - bb.min.x) / 2, (bb.max.y - bb.min.y) / 2, (bb.max.z - bb.min.z) / 2]; }
    parts.push({ e, sh }); });
  const f = (x, y, z) => { let best = 1e9;
    for (const { e, sh } of parts) { const lx = e[0] * x + e[4] * y + e[8] * z + e[12], ly = e[1] * x + e[5] * y + e[9] * z + e[13], lz = e[2] * x + e[6] * y + e[10] * z + e[14]; let d;
      if (sh[0] === 1) { const hy = sh[3] / 2, k = Math.min(1, Math.max(0, (ly + hy) / sh[3])), dr = Math.hypot(lx, lz) - (sh[2] + (sh[1] - sh[2]) * k), dy = Math.abs(ly) - hy; d = Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0); }
      else if (sh[0] === 0) { const dx = Math.abs(lx) - sh[1], dy = Math.abs(ly) - sh[2], dz = Math.abs(lz) - sh[3]; d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0); }
      else if (sh[0] === 2) { const an = Math.atan2(ly, lx); d = (an >= -1e-3 && an <= sh[3] + 1e-3) ? Math.hypot(Math.hypot(lx, ly) - sh[1], lz) - sh[2] : Math.min(Math.hypot(lx - sh[1], ly, lz), Math.hypot(lx - sh[1] * Math.cos(sh[3]), ly - sh[1] * Math.sin(sh[3]), lz)) - sh[2]; }
      else d = Math.hypot(lx, ly, lz) - sh[1];
      if (d < best) best = d; }
    return best; };
  return (m.userData.sdf = f);
}
// one hand of the scan, as it was scanned: its vertices, the bones each hangs from (the hand, or a segment of the fingers or
// the middle finger) and which part of the hand each is (the palm, the thumb, the index finger, the middle finger, the others)
const PALM = 1, THUMB = 2, INDEX = 3, MIDDLE = 4, OTHERS = 5, GROUPS = ['', 'palm', 'thumb', 'index', 'middle', 'others'];
function handData(r, n) {
  const k = '_hd' + n; if (r[k] !== undefined) return r[k];
  const m = r.mesh, ax = r.handAxes && r.handAxes[n]; if (!m || !ax || r.handBone[n] == null) return (r[k] = null);
  const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, P = m.geometry.attributes.position, B = r.defs.length, E = r.extraBones, kH = r.height / 1.68;
  // (codes: 1-3 the fingers' segments (on a re-cut hand, the index finger's), 4-6 the middle finger's, 7-9 the thumb's,
  // 10-12 the ring finger's, 13-15 the little finger's (on a re-cut hand: ragdoll.js handCut))
  const code = (b) => { const e = E[b - B]; if (!e || e.name !== n) return 0; const sg = e.seg || 0;
    return e.kind === 'fingers' ? (e.finger === 'ring' ? 10 : e.finger === 'pinky' ? 13 : 1) + sg : e.kind === 'middle' ? 4 + sg : e.kind === 'thumb' ? 7 + sg : 0; };
  const idx = []; for (let i = 0; i < si.count; i++) { const e = E[si.getX(i) - B]; if (e && e.name === n && (e.kind === 'hand' || e.kind === 'fingers' || e.kind === 'middle' || e.kind === 'thumb')) idx.push(i); }
  const N = idx.length; if (N < 30) return (r[k] = null);
  const pos = new Float32Array(N * 3), bc = new Uint8Array(N * 2), bw = new Float32Array(N * 2), grp = new Uint8Array(N), A = new Float32Array(N), W = new Float32Array(N), Pp = new Float32Array(N);
  const v = new THREE.Vector3(), sW = ax.curlSign < 0 ? -1 : 1; let fwMin = 1e9, fwMax = -1e9, tipW = -1e9;      // (sW: which way across is the thumb's side)
  idx.forEach((i, j) => { v.fromBufferAttribute(P, i); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z;
    bc[j * 2] = code(si.getX(i)); bw[j * 2] = sw.getX(i); bc[j * 2 + 1] = code(si.getY(i)); bw[j * 2 + 1] = sw.getY(i);
    v.sub(ax.knuckle); A[j] = v.dot(ax.along); W[j] = v.dot(ax.width); Pp[j] = v.dot(ax.palm);
    if (bc[j * 2] && bc[j * 2] < 7 && bw[j * 2] > 0.5) { fwMin = Math.min(fwMin, W[j]); fwMax = Math.max(fwMax, W[j]); } else if (!(bc[j * 2] >= 7) && A[j] > -0.11 * kH) tipW = Math.max(tipW, sW * W[j]); });
  // (the palm: the palm side of the hand between the wrist and the knuckles; the thumb: the hand's furthest out on the thumb side)
  let pLo = 1e9, pHi = -1e9; for (let j = 0; j < N; j++) if (!(bc[j * 2] && bw[j * 2] > 0.5) && A[j] < 0.005 && A[j] > -0.085 * kH) { pLo = Math.min(pLo, Pp[j]); pHi = Math.max(pHi, Pp[j]); }
  let wc = 0, wn = 0, pc = 0, pn = 0;
  for (let j = 0; j < N; j++) { const f = bc[j * 2] && bw[j * 2] > 0.5 ? bc[j * 2] : 0;
    if (f >= 7 && f <= 9) grp[j] = THUMB;      // (a re-cut hand's own thumb)
    else if (f) { const uw = (W[j] - fwMin) / Math.max(1e-6, fwMax - fwMin); grp[j] = f >= 10 ? OTHERS : f >= 4 ? MIDDLE : ax.f ? INDEX : (ax.curlSign < 0 ? 1 - uw : uw) > 0.72 ? INDEX : OTHERS; wc += W[j]; wn++; }
    else if (sW * W[j] > tipW - 0.03 * kH && A[j] < 0.02 * kH && A[j] > -0.11 * kH) grp[j] = THUMB;
    else if (A[j] < 0.005 && A[j] > -0.085 * kH && Pp[j] > (pLo + pHi) / 2) { grp[j] = PALM; pc += W[j]; pn++; } }
  return (r[k] = { N, idx, pos, bc, bw, grp, wF: wn ? wc / wn : 0, wP: pn ? pc / pn : 0, kH, ax, cur: new Float32Array(N * 3), thumb: !!ax.thumb });
}
// the knuckle turns for a curl (as ragdoll.js sets the finger bones): 1-3 the fingers' segments, 4-6 the middle finger's
const _km = Array.from({ length: 16 }, () => new THREE.Matrix4()), _kq = new THREE.Quaternion(), _kt = new THREE.Matrix4(), _kt2 = new THREE.Matrix4();
const pivot = (out, p, axis, a) => out.makeTranslation(p.x, p.y, p.z).multiply(_kt.makeRotationFromQuaternion(_kq.setFromAxisAngle(axis, a))).multiply(_kt2.makeTranslation(-p.x, -p.y, -p.z));
const _kM = new THREE.Matrix4();
// (on a re-cut hand each finger bends about its own line (handAxes.f) and the thumb about its own joints (handAxes.thumb:
// 0.5, 0.6 and 0.8 of its value at its root, web joint and middle joint), exactly as ragdoll.js turns them; ct: the thumb
// (null: as ragdoll.js does when it's not set, most of the fingers' curl))
const FIN_OF = [null, 'index', 'index', 'index', 'middle', 'middle', 'middle', 'thumb', 'thumb', 'thumb', 'ring', 'ring', 'ring', 'pinky', 'pinky', 'pinky'];      // (on a hand that isn't re-cut, 'index' is the three fingers together)
const FCODE = [null, 'index', 'index', 'index', 'middle', 'middle', 'middle', null, null, null, 'ring', 'ring', 'ring', 'pinky', 'pinky', 'pinky'];
function curlHand(D, cf, cm, list, ct = null, per = null, co = 0, cs = 0) {
  const ax = D.ax, AF = ax.f;
  for (let c = 1; c <= 15; c++) { if (c >= 7 && c <= 9) continue; const sg = (c - 1) % 3, F = AF && AF[FCODE[c]], cv = c >= 4 && c <= 6 ? cm : per && F && per[FCODE[c]] != null ? per[FCODE[c]] : cf;
    if (F) { const a = cv * 1.55; pivot(_km[c], F.k, F.bend, a * 0.55); if (sg >= 1) _km[c].multiply(pivot(_kM, F.j2, F.bend, a * 0.7)); if (sg >= 2) _km[c].multiply(pivot(_kM, F.j3, F.bend, a * 0.5)); continue; }
    const a = cv * 1.55 * ax.curlSign; pivot(_km[c], ax.knuckle, ax.width, a * 0.55);
    if (sg >= 1) _km[c].multiply(pivot(_kM, ax.joint2, ax.width, a * 0.7)); if (sg >= 2) _km[c].multiply(pivot(_kM, ax.joint3, ax.width, a * 0.5)); }
  const T = ax.thumb; if (T) { const t = ct != null ? ct : Math.min(0.6, 0.75 * cf);
    pivot(_km[7], T.c, T.bend, t * 0.5); if (cs && T.sw) _km[7].premultiply(pivot(_kM, T.c, T.roll, cs * THUMB_ROLL)).premultiply(pivot(_kM, T.c, T.sw, cs)); if (co && T.opp) _km[7].premultiply(pivot(_kM, T.c, T.opp, co)); _km[8].copy(_km[7]).multiply(pivot(_kM, T.k, T.bend, t * 0.6)); _km[9].copy(_km[8]).multiply(pivot(_kM, T.j, T.bend, t * 0.8)); }
  const { pos, bc, bw, cur } = D;
  for (let q = 0; q < list.length; q++) { const j = list[q], x = pos[j * 3], y = pos[j * 3 + 1], z = pos[j * 3 + 2]; let ox = x, oy = y, oz = z;
    for (let s = 0; s < 2; s++) { const c = bc[j * 2 + s]; if (!c) continue; const w = bw[j * 2 + s], e = _km[c].elements;
      ox += w * (e[0] * x + e[4] * y + e[8] * z + e[12] - x); oy += w * (e[1] * x + e[5] * y + e[9] * z + e[13] - y); oz += w * (e[2] * x + e[6] * y + e[10] * z + e[14] - z); }
    cur[j * 3] = ox; cur[j * 3 + 1] = oy; cur[j * 3 + 2] = oz; }
}
// how far into the prop the hand goes (its deepest point, metres; 0 = nothing in it), over the vertices in `list`
function depth(D, sdf, R, X, list) { const { cur } = D; let deep = 0;
  for (let q = 0; q < list.length; q++) { const j = list[q], x = cur[j * 3] - X.x, y = cur[j * 3 + 1] - X.y, z = cur[j * 3 + 2] - X.z;
    const d = sdf(R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z); if (-d > deep) deep = -d; }
  return deep; }
// how near the hand comes to the prop (its nearest point's gap, metres; under 0 = in it), over the vertices in `list`
function nearest(D, sdf, R, X, list) { const { cur } = D; let best = 1e9;
  for (let q = 0; q < list.length; q++) { const j = list[q], x = cur[j * 3] - X.x, y = cur[j * 3 + 1] - X.y, z = cur[j * 3 + 2] - X.z;
    const d = sdf(R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z); if (d < best) best = d; }
  return best; }
// (the search works on every few vertices, a few hundred a hand; what's touching is measured on all of them at the end)
function subLists(D) {
  if (D.subAll) return D; const k = Math.max(1, Math.round(D.N / 320)), all = [], fm = [], f = [], mm = [], th = [];
  for (let j = 0; j < D.N; j++) { const g = D.grp[j]; if (j % k === 0 || g === THUMB) { all.push(j); if (g >= INDEX) fm.push(j); if (g === INDEX || g === OTHERS) f.push(j); if (g === MIDDLE) mm.push(j); if (g === THUMB) th.push(j); } }
  D.subAll = all; D.subFM = fm; D.subF = f; D.subM = mm; D.subT = th; D.subTd = th.filter(j => D.bw[j * 2] > 0.5 && (D.bc[j * 2] === 8 || D.bc[j * 2] === 9));      // (subTd: the thumb's own last two segments, its pad)
  // (a re-cut hand: each finger's own vertices, by the bone they mostly hang from)
  D.subOwn = { index: [], ring: [], pinky: [] }; for (const j of all) { const b = D.bc[j * 2]; if (D.bw[j * 2] < 0.5) continue; const fn = b >= 1 && b <= 3 ? 'index' : b >= 10 && b <= 12 ? 'ring' : b >= 13 && b <= 15 ? 'pinky' : null; if (fn) D.subOwn[fn].push(j); } D.every = Array.from({ length: D.N }, (_, j) => j); return D;
}
// WHERE THE THUMB MEETS THE FINGERTIPS (a re-cut hand that can swing its thumb across): the thumb's opposition, its swing
// across the palm and its bend, and the first two fingers' curl, searched for the thumb's pad nearest the first finger's
// last segment (and the middle finger's not far off): a pinch. Once a hand; returns that point (along, across and out from
// the palm, from the knuckles) and how the thumb got there
function* thumbMeet(D) {
  if (D.meet !== undefined) return D.meet; const ax = D.ax, T = ax.thumb, k = ax.knuckle;
  const pick = (L, m) => L.filter((_, i) => i % Math.max(1, Math.ceil(L.length / m)) === 0);
  const TD = pick(D.subTd, 36), IX = [], MD = []; for (let j = 0; j < D.N; j++) if (D.bw[j * 2] > 0.5) { if (D.bc[j * 2] === 3) IX.push(j); else if (D.bc[j * 2] === 6) MD.push(j); }
  const ix = pick(IX, 30), md = pick(MD, 30), all = TD.concat(ix, md), { cur } = D;
  if (!TD.length || !ix.length) return (D.meet = null);
  const near = (A, B) => { let b = 1e9, pa = 0, pb = 0; for (const a of A) for (const q of B) { const d = (cur[a * 3] - cur[q * 3]) ** 2 + (cur[a * 3 + 1] - cur[q * 3 + 1]) ** 2 + (cur[a * 3 + 2] - cur[q * 3 + 2]) ** 2; if (d < b) { b = d; pa = a; pb = q; } } return [Math.sqrt(b), pa, pb]; };
  const ev = (c) => { curlHand(D, c.cf, c.cf, all, c.t, null, c.o, c.s); const a = near(TD, ix), b = md.length ? near(TD, md) : [a[0]]; c.sc = a[0] + 0.3 * b[0] + 0.002 * (Math.abs(c.o) + c.s); c.d = a[0]; c.pa = a[1]; c.pb = a[2]; return c; };
  let best = null; const cmp = (c) => { if (!best || c.sc < best.sc) best = { ...c }; };
  for (const cf of [0.55, 0.7, 0.85]) { for (const s of [0, 0.25, 0.5, 0.75, 1]) for (const o of [-0.5, -0.25, 0, 0.25, 0.5, 0.75]) for (const t of [0, 0.2, 0.4, 0.6, 0.8]) cmp(ev({ cf, s, o, t })); yield; }
  for (const st of [0.1, 0.05]) for (let it = 0; it < 3; it++) { for (const key of ['cf', 's', 'o', 't']) for (const d of [-st, st]) { const c = { ...best }; c[key] += d; if (c.s < 0 || c.t < 0 || c.cf < 0.3 || c.cf > 0.95) continue; cmp(ev(c)); } yield; }
  ev(best); const m = new THREE.Vector3((cur[best.pa * 3] + cur[best.pb * 3]) / 2, (cur[best.pa * 3 + 1] + cur[best.pb * 3 + 1]) / 2, (cur[best.pa * 3 + 2] + cur[best.pb * 3 + 2]) / 2).sub(k);
  return (D.meet = best.d < 0.012 * D.kH ? { a: m.dot(ax.along), w: m.dot(ax.width), p: m.dot(ax.palm), s: +best.s.toFixed(3), o: +best.o.toFixed(3), cf: best.cf, t: best.t, d: best.d } : null);
}
// the fit itself, a little at a time (a generator: it gives the frame back every few steps, so working one out never holds
// a frame up; they're worked out in the background, a couple of milliseconds a frame, before anyone needs them)
function* fitGen(r, n, m, G) {
  const D = handData(r, n); if (!D || !G.gq) return null; subLists(D);
  const ax = D.ax, sdf = propSDF(m), kH = D.kH;
  gripBasis(n, ax.palm, ax.along, ax.width); mirror(n, G.gp, G.gq, _mp, _mq); _gm.makeBasis(_gx, _gy, _gz);
  const Q0 = new THREE.Quaternion().setFromRotationMatrix(_gm).multiply(_mq), GX = _gx.clone(), Q = new THREE.Quaternion(), _e4 = new THREE.Matrix4();
  let Rr = null, at = null;      // (world -> prop: the rotation's transpose, row by row; and where the prop's held point is)
  // (round something it's tried square across the hand and on the diagonal of the palm's crease too, the little finger's end
  //  a little down towards the wrist, as a hand really holds a mug: the ring and little fingers' knuckles sit lower)
  const turn = (t) => { Q.setFromAxisAngle(GX, -t).multiply(Q0); const e = _e4.makeRotationFromQuaternion(Q).elements; Rr = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]]; at = (G.at || V(0, 0, 0)).clone().applyQuaternion(Q); };
  turn(0);
  const fist = G.method === 'fist', rr = G.r || 0.02, ra = G.ra || rr, cap0 = G.cap || (fist ? 0.98 : 0.42);      // (on the flat of the hand the fingers only curl up to its edge; a box held from below (cap) they close up its side)
  const X = new THREE.Vector3(), base = (a0, w0, p) => X.copy(ax.knuckle).addScaledVector(ax.along, a0).addScaledVector(ax.width, w0).addScaledVector(ax.palm, p).sub(at);
  const T0 = D.thumb ? 0.05 : null;      // (a re-cut hand's thumb kept open while the prop's placed and the fingers close; it closes last)
  const deepAt = (cf, cm, list, Xp, ct = T0) => { curlHand(D, cf, cm, list, ct); return depth(D, sdf, Rr, Xp, list); };
  let best = null;
  const tries = G.tries || (fist ? [-0.5 * ra - 0.006, -0.25 * ra - 0.003, -ra - 0.003] : [-0.03 * kH, -0.04 * kH]);
  // (round something, it's also slid a little along its own length either way: on a hand whose ring and little fingers are
  //  short, or a mug shorter than the hand is wide, the little finger otherwise curls on past its end into nothing)
  const slides = fist ? [0, -0.012 * kH, 0.012 * kH] : [0];
  const tilts = fist && D.thumb ? [0, -0.2, -0.4] : [0];
  const cands = []; for (const tl of tilts) for (const a0 of tries) for (const dw of slides) cands.push([tl, a0, (fist ? D.wF : D.wP) + dw]);
  // (something small held in the fingers (a sweet, a chocolate, a little stem) is also tried nearer the thumb, part of the
  //  way from where the fingers would hold it to where the thumb's pad comes to, so it's pinched between them, not hooked)
  // (with the thumb's swing across the palm: also right where the thumb's pad and the first two fingertips meet (thumbMeet),
  //  held there, not let down onto the palm: a real pinch)
  const meet = fist && D.thumb && rr <= 0.02 && ax.thumb.sw ? yield* thumbMeet(D) : null;
  if (meet) for (const dp of [0, -0.4 * rr, -0.8 * rr]) for (const da of [0, -0.006 * kH]) cands.push([0, meet.a + da, meet.w, true, 0, meet.p + dp]);
  if (fist && D.thumb && rr <= 0.02 && D.subTd.length) { curlHand(D, 0.12, 0.12, D.subTd, 0.7); let ta = 0, tw = 0; const { cur } = D;
    for (const j of D.subTd) { const x = cur[j * 3] - ax.knuckle.x, y = cur[j * 3 + 1] - ax.knuckle.y, z = cur[j * 3 + 2] - ax.knuckle.z; ta += x * ax.along.x + y * ax.along.y + z * ax.along.z; tw += x * ax.width.x + y * ax.width.y + z * ax.width.z; }
    ta /= D.subTd.length; tw /= D.subTd.length; for (const lift of [0, 0.012 * kH, 0.024 * kH]) for (const lam of [0.3, 0.5, 0.7]) for (const a0 of tries) cands.push([0, a0 + (ta - a0) * lam, D.wF + (tw - D.wF) * lam, true, lift]); }      // (and lifted off the palm, up where the fingertips and the thumb meet)
  search: for (const [tl, a0, w0, pinch, lift, pAt] of cands) { turn(tl); const cap = pinch ? Math.max(cap0, 0.98) : cap0;      // (pinched: the fingers close on round to meet it)
    // let down onto the palm: the lowest it can go with nothing more than 1.5 mm into it (or, where the thumb and fingertips
    // meet, just there, as long as the open hand's clear of it)
    curlHand(D, 0.12, 0.12, D.subAll, T0);
    let hi = rr + 0.12;
    if (pAt != null) { hi = pAt; base(a0, w0, hi); if (depth(D, sdf, Rr, X, D.subAll) > 0.0015) continue; }
    else { let lo = -0.04; base(a0, w0, hi); if (depth(D, sdf, Rr, X, D.subAll) > 0.0015) continue;
      for (let it = 0; it < 13; it++) { const mid = (lo + hi) / 2; base(a0, w0, mid); if (depth(D, sdf, Rr, X, D.subAll) > 0.0015) lo = mid; else hi = mid; if (it % 3 === 2) yield; } }
    base(a0, w0, hi); const Xs = X.clone(); if (lift) Xs.addScaledVector(ax.palm, lift); yield;
    // then the fingers close together until one of them touches it, and the one that hasn't yet goes on a little (the
    // fingers and the middle finger stay within a tenth of each other, or the skin between them would tear)
    let good = 0.12, bad = null; for (let c = 0.2; c <= cap + 1e-6; c += 0.08) { if (deepAt(c, c, D.subFM, Xs) > 0.002) { bad = c; break; } good = c; } yield;
    if (bad != null) for (let it = 0; it < 4; it++) { const c = (good + bad) / 2; if (deepAt(c, c, D.subFM, Xs) > 0.002) bad = c; else good = c; }
    yield;
    let cf = good, cm = good;
    const more = (isF1) => { let g2 = good; for (let c = good + 0.025; c <= Math.min(cap, good + 0.1) + 1e-6; c += 0.025) { if (deepAt(isF1 ? c : cf, isF1 ? cm : c, isF1 ? D.subF : D.subM, Xs) > 0.002) break; g2 = c; } return g2; };
    cf = more(true); cm = more(false); yield;
    // (a re-cut hand: then each finger goes on by itself until it touches too, so the ring and little fingers wrap round
    // as well, not just the first finger to touch)
    let per = null;
    if (ax.f) { per = { index: cf, ring: cf, pinky: cf };
      // (on the flat of the hand (a phone), a long finger that reaches past the edge curls on round it, up to 0.8, if it meets
      //  it there; one that meets nothing just relaxes a little past the edge instead of lying out flat)
      const pcap = fist ? cap : Math.max(cap, 0.8), keep = (g2, hit, c0) => hit || fist ? g2 : Math.min(g2, Math.max(c0, cap) + 0.15);
      for (const fn of ['index', 'ring', 'pinky']) { const L = D.subOwn[fn]; if (!L.length) continue; let g2 = cf, hit = false;
        for (let c2 = cf + 0.03; c2 <= Math.min(pcap, cf + (fist ? 1 : 0.5)) + 1e-6; c2 += 0.03) { per[fn] = c2; curlHand(D, cf, cm, L, T0, per); if (depth(D, sdf, Rr, Xs, L) > 0.002) { hit = true; break; } g2 = c2; }
        per[fn] = keep(g2, hit, cf); }
      { let g2 = cm, hit = false; for (let c2 = cm + 0.03; c2 <= Math.min(pcap, cm + 0.5) + 1e-6; c2 += 0.03) { curlHand(D, cf, c2, D.subM, T0, per); if (depth(D, sdf, Rr, Xs, D.subM) > 0.002) { hit = true; break; } g2 = c2; } cm = keep(g2, hit, cm); }      // (and the middle finger)
      yield; }
    // THE THUMB OPPOSES (a re-cut hand's own thumb): it closes round the other side until it touches, no further than a
    // fist's thumb (or, on the flat of the hand, just over the edge)
    // (and, where folding down alone leaves it clear of something held out in the fingers (a sweet, a stem), it comes across
    //  in front of the palm too (OPPOSITION, handAxes.thumb.opp) as far as it takes to meet it: the least that touches)
    // (and SWUNG ACROSS the palm (handAxes.thumb.sw, rolling its pad round to face the fingers), as far as it takes: on a
    //  pinch round about where the thumb met the fingertips (thumbMeet), on anything else only if it helps)
    let ct = T0, co = 0, cs = 0;
    if (D.thumb) { const tcap = fist ? 0.9 : 0.6; let bt = null;
      const OS = ax.thumb.opp ? [0, -0.25, -0.5, -0.75, -1.0, 0.25, 0.5] : [0];
      const SW = !ax.thumb.sw ? [0] : pinch && meet ? [meet.s, meet.s - 0.15, meet.s + 0.15, meet.s - 0.3, meet.s + 0.3, 0].filter(x => x >= 0) : [0, 0.25, 0.5];
      const tryT = (sw, o) => { let tg = T0, tb = null;
        const dT = (c2) => { curlHand(D, cf, cm, D.subT, c2, per, o, sw); return depth(D, sdf, Rr, Xs, D.subT); };
        if (dT(T0) > 0.002) return false;      // (swung this far it's already in it: no further that way)
        for (let c2 = T0 + 0.1; c2 <= tcap + 1e-6; c2 += 0.1) { if (dT(c2) > 0.002) { tb = c2; break; } tg = c2; }
        if (tb != null) for (let it = 0; it < 4; it++) { const c2 = (tg + tb) / 2; if (dT(c2) > 0.002) tb = c2; else tg = c2; }
        const TL = D.subTd.length ? D.subTd : D.subT; curlHand(D, cf, cm, TL, tg, per, o, sw); const gap = Math.max(0, nearest(D, sdf, Rr, Xs, TL) - 0.002), sc = gap + 0.006 * Math.abs(o) + 0.004 * sw;
        if (!bt || sc < bt.sc) bt = { sc, tg, o, sw, gap }; return true; };
      thumbs: for (const sw of SW) { const os = pinch && meet ? [meet.o, meet.o - 0.25, meet.o + 0.25, 0] : OS;
        for (const o of os) { if (!tryT(sw, o) && o > 0 && !(pinch && meet)) break; if (bt && bt.gap <= 0.0005) break thumbs; } yield; }
      if (bt) { ct = bt.tg; co = bt.o; cs = bt.sw; } yield; }
    // what's touching it (all the hand's vertices)
    curlHand(D, cf, cm, D.every, ct, per, co, cs); yield;
    const near = [], cnt = [], fin = {}; let deep = 0; const { N, cur, grp, bc, bw } = D;
    const measure = () => { near.length = cnt.length = 0; for (let g = 0; g < 6; g++) { near.push(1e9); cnt.push(0); } deep = 0; for (const k in fin) delete fin[k];
      for (let j = 0; j < N; j++) { const x = cur[j * 3] - Xs.x, y = cur[j * 3 + 1] - Xs.y, z = cur[j * 3 + 2] - Xs.z, d = sdf(Rr[0] * x + Rr[1] * y + Rr[2] * z, Rr[3] * x + Rr[4] * y + Rr[5] * z, Rr[6] * x + Rr[7] * y + Rr[8] * z), gp = grp[j];
        if (-d > deep) deep = -d; if (d < near[gp]) near[gp] = d; if (d < 0.01) cnt[gp]++;
        const fc = bw[j * 2] > 0.5 ? FIN_OF[bc[j * 2]] : null; if (fc && !(fin[fc] <= d)) fin[fc] = d; } };
    measure(); if (deep > 0.0025) { Xs.addScaledVector(ax.palm, deep - 0.002); yield; measure(); }      // (a vertex the search skipped went in: lifted off it that much)
    // (still in it (a finger the search skipped, on a coarse older scan): the fingers open a touch at a time till it isn't)
    for (let it = 0; it < 6 && deep > 0.003; it++) { cf = Math.max(0, cf - 0.04); cm = Math.max(0, cm - 0.04); if (per) for (const k in per) per[k] = Math.max(0, per[k] - 0.04); if (ct != null) ct = Math.max(0, ct - 0.05);
      curlHand(D, cf, cm, D.every, ct, per, co, cs); measure(); if (it % 2) yield; }
    const touch = [PALM, THUMB, INDEX, MIDDLE].filter(g => near[g] < 0.01).length + (D.thumb && fin.thumb < 0.004 ? 1 : 0), f = { pinch, tl, Q: Q.clone(), X: Xs, cf, cm, ct, co, cs, per, near: near.slice(), cnt: cnt.slice(), fin: { ...fin }, deep, touch };
    // (round something: the hand that wraps it, not one pinching it at the fingertips; and every finger on it, not curled
    //  past it into the air: each millimetre a finger's left short counts against it)
    // (a pinch: the thumb, the first and the middle finger on it; the ring and little fingers just curl in under, free)
    const gaps = (o) => { let g = 0; for (const k in o.fin) if (!o.pinch || k === 'index' || k === 'middle' || k === 'thumb') g += Math.max(0, o.fin[k] * 1000 - 2); return g; };
    const score = (o) => o.touch * 1000 + o.cnt[PALM] + o.cnt[INDEX] + o.cnt[MIDDLE] + o.cnt[THUMB] + (fist && o.per ? 400 * (o.per.index + o.cm) : 0) - 25 * gaps(o);
    if (!best || score(f) > score(best)) best = f;
    if (best === f && f.touch >= 3 && gaps(f) <= 4 && f.deep <= 0.0025) break search;      // (good already: every finger on it, nothing through it; the other tilts and slides are only for a hand that isn't)
    yield;
  }
  if (!best) return null;
  const contacts = {}; GROUPS.forEach((g, i) => { if (g) contacts[g] = { mm: Math.round(Math.max(0, best.near[i]) * 1000), n: best.cnt[i] }; });
  const fingers = {}; for (const k in best.fin) fingers[k] = Math.round(Math.max(0, best.fin[k]) * 1000);      // (each finger's own gap to it, mm: for checking)
  return { M: new THREE.Matrix4().compose(best.X, best.Q, new THREE.Vector3(1, 1, 1)), curl: best.cf, mid: best.cm, thumb: D.thumb ? best.ct : null, opp: D.thumb ? best.co : 0, swing: D.thumb ? best.cs : 0, per: best.per, contacts, fingers, tilt: best.tl, deepMM: +(best.deep * 1000).toFixed(1), touch: best.touch };
}
// the fits, worked out in the background: what someone's about to hold first, then everything they might
const FITQ = []; let fitCur = null, pumpT = -1;
onLeave(() => { FITQ.length = 0; fitCur = null; pumpT = -1; });
// (KEPT: a fit's only numbers, and the same hand round the same thing always comes out the same, so each is worked out once and
//  kept, for every house you go to and on the device for next time (piccache.js), by whose finished skin it is and by the files
//  that work it out)
const FITS = new Map(), FITVER = () => ver('js/xmas/habits.js', 'js/xmas/grips.js', 'js/foods.js', 'js/xmas/xfood.js', 'js/config.js');
function keptFits(r) {
  if (!r.finKey) return null; let K = FITS.get(r.finKey);
  if (!K) FITS.set(r.finKey, K = { key: 'fit|' + r.finKey + '|' + FITVER(), group: 'fit|' + r.finKey.split('|')[1], fits: {}, more: false }), Object.assign(K.fits, takeData(K.key) || {});
  return K; }
const packFit = (F) => (F ? { ...F, M: F.M.elements.slice() } : null), unpackFit = (F) => { if (!F) return null; const M = new THREE.Matrix4(), e = M.elements; for (let i = 0; i < 16; i++) e[i] = +F.M[i]; return { ...F, M }; };
// (number by number, NOT fromArray: a list that comes back from the device's store is the browser's general kind, and once three.js's
//  fromArray has met one of those, the browser turns every matrix in the game into that kind: all the sums on them took three times as long)
function saveFits() { for (const K of FITS.values()) if (K.more) { K.more = false; keepData(K.key, K.group, { ...K.fits }); } }
function fitFor(r, n, m, G, urgent) {
  const fs = G.fits || (G.fits = {}); if (fs[n] !== undefined) return fs[n];
  const K = G.kind && keptFits(r), F = K && K.fits[G.kind + ' ' + n]; if (F !== undefined && K) return (fs[n] = unpackFit(F));
  const qd = G.queued || (G.queued = {}); if (!qd[n]) { qd[n] = true; const j = { r, n, m, G }; if (urgent) FITQ.unshift(j); else FITQ.push(j); }
  else if (urgent) { const i = FITQ.findIndex(j => j.G === G && j.n === n); if (i > 0) FITQ.unshift(FITQ.splice(i, 1)[0]); }
  return null;
}
export function pumpFits(budget = 1) {
  const t0 = performance.now(); if (t0 - pumpT < 5) return; pumpT = t0;      // (once a frame)
  while (performance.now() - t0 < budget) {
    if (!fitCur) { const j = FITQ.shift(); if (!j) return; fitCur = { j, it: fitGen(j.r, j.n, j.m, j.G), t: 0 }; }
    const t1 = performance.now(); let res; try { res = fitCur.it.next(); } catch (e) { res = { done: true, value: null, failed: true }; } fitCur.t += performance.now() - t1;
    if (res.done) { const { j } = fitCur; j.G.fits[j.n] = res.value || null; if (res.value) res.value.ms = +fitCur.t.toFixed(1); fitCur = null;
      const K = j.G.kind && !res.failed && keptFits(j.r); if (K) { K.fits[j.G.kind + ' ' + j.n] = packFit(res.value); K.more = true; } if (!FITQ.length) saveFits(); }
  }
}
const OLD_SCANS = new Set(['karen', 'charli', 'tommy', 'paul']);
export class Habits {
  constructor(g) { this.g = g; }
  teddyNear(c, d) { const td = this.g.teddy; return !!td && !td.carriedBy && Math.hypot(td.x - c.rag.root.x, td.z - c.rag.root.z) < d; }
  // hook a person up: their habits are laid over their pose, their props placed after their body
  attach(c) {
    const H = this, basePose = c.personalityPose.bind(c), baseAfter = c.afterUpdate.bind(c), baseWalk = c.walkPose.bind(c);
    c.personalityPose = (t) => { basePose(t); H.pose(c, t); };
    c.afterUpdate = (dt, ctx) => { baseAfter(dt, ctx); H.place(c); };
    c.walkPose = (dt, speed, blend) => { baseWalk(dt, speed, blend); H.walk(c, dt); };
    c.habitT = rnd(4, 12); c.props = {};
    // (what they might hold, fitted to their hands in the background from the start, so it's ready when they pick it up)
    this.prewarm = this.prewarm || []; this.prewarm.push(c);
  }
  warm(c) {
    if (!c.rag.mesh) return false;
    for (const k in HABITS) { const d = HABITS[k]; if (d.who && !d.who.includes(c.id)) continue;
      if (d.prop && !d.two) { const m = this.prop(c, d.prop), G = npcGripFor(m, d.prop); if (G.method) fitFor(c.rag, 'lArmR', m, G); }
      if (d.prop2) { const m = this.prop(c, d.prop2), G = npcGripFor(m, d.prop2); if (G.method) fitFor(c.rag, 'lArmL', m, G); } }
    return true;
  }
  // everyone's grip on everything they might hold, got on with before you're in the house (main.js): one person's things made, or
  // a few milliseconds of working out. True while there's more to do
  fitSome(ms) {
    if (this.prewarm && this.prewarm.length) { const i = this.prewarm.findIndex(o => o.rag.mesh); if (i >= 0) { const [o] = this.prewarm.splice(i, 1); this.warm(o); return true; } }
    if (FITQ.length || fitCur) { pumpT = -1; pumpFits(ms); return true; } return false;
  }
  free(c) { return c.state === 'idle' && !c.down && c.rag.mode === 'anim' && !c.glide && !(c.stoopK > 0.05) && !(c.speakT > 0.3) && !(c.gait && c.gait.nf > 0) && !c.emote; }
  // start one (life.js starts the paired ones: hug, helping Nan): false if they can't just now
  start(c, kind, opts = {}) {
    const d = HABITS[kind]; if (!d || !c.rag.mesh) return false;
    if (c.seated ? !d.sit : d.stand === false) return false;
    if (d.need && !d.need(c, this)) return false;
    if (c.habit) this.stop(c);
    const h = c.habit = { kind, d, t0: c.t, dur: (opts.dur || d.dur) / ((c.def && c.def.habitSpeed) || 1), ...opts };      // (habitSpeed: Nan does everything quick)
    c._oldK = null; c._oldT = undefined;      // (the older scans' elbow, below: from nothing again)
    d.start && d.start(c, h, this);
    if (d.line && !d.lineAt && Math.random() < (d.lineP ?? 0.5)) sayB(c, d.line);
    return true;
  }
  // (developer mode: each of their waves, then each of their own moves, one a press. What it was)
  show(c) {
    if (c.habit) this.stop(c); if (c.life && this.g.life) this.g.life.release(c); c.life = { k: 'none' }; c.seated = false; c.glide = null; c.path = null; c.state = 'idle'; c.nextMove = 10; c.habitT = 10;
    const W = ['small', 'big', 'two', 'fingers', 'lift'], L = [...W.map(w => ['wave', w]), ...Object.keys(MOVES_OF[c.id] || {}).filter(k => !HABITS[k].pair).map(k => [k])]; for (let n = 0; n < L.length; n++) { const [k, sub] = L[c.showN = ((c.showN ?? -1) + 1) % L.length]; if (this.start(c, k, sub ? { sub } : {})) return sub ? 'wave (' + sub + ')' : k.replace(/[A-Z]/g, m => ' ' + m.toLowerCase()); }
    return 'nothing'; }
  stop(c) { const h = c.habit; if (!h) return; c.habit = null; h.d.end && h.d.end(c, h, this); c.headExtra = null; for (const k in c.props) c.props[k].visible = false; c.habitT = rnd(6, 14); }
  // every frame, for each person (from life.js): time to do something?
  tick(c, dt) {
    if (c.habit) return;
    if (c.mvNext && joinPair(c, null, this)) return;
    if (!this.free(c)) return;
    if (c.life && c.life.k === 'sit' && !c.seated) return;      // (on the way to a seat they've been given: nothing gets in the way of sitting down)
    // a wave when you come over (from a way off), now and then: some of them not till you're close to, some from across the room (moves.js: a bigger one). Not through a wall, or with their back to you
    if (c.distToPlayer > 4.8) c.wasFar = true;
    if (c.wasFar && c.distToPlayer < (c.waveAt || (c.waveAt = rnd(2.3, 4.4))) && !(c.waveCool > c.t) && this.sees(c, this.g.player && this.g.player.head)) { c.wasFar = false; c.waveAt = 0; c.waveCool = c.t + rnd(30, 60); if (Math.random() < 0.65 && this.start(c, 'wave')) return; }
    if (c.waveTo) { const o = c.waveTo; if (c.t > c.waveToT) { c.waveTo = null; if (c.t < c.waveToT + 1.5 && !o.down && this.start(c, 'wave', { to: o })) return; } }
    if ((c.habitT -= dt) > 0) return;
    c.habitT = rnd(5, 12);
    const own = OWN[c.id] || {}, pool = [];
    for (const k in EVERYDAY) pool.push([k, EVERYDAY[k]]); for (const k in own) pool.push([k, own[k] * 2]);
    // (their own moves: only while there's no more than one other going on near them, so it's never the whole room at it at once)
    c.mvO = null; if (this.busyNear(c) < 2) { const m = MOVES_OF[c.id]; pairing(c, this); for (const k in m) if (k !== c.mvLast) pool.push([k, m[k]]); }
    let tot = 0; const ok = pool.filter(([k]) => { const d = HABITS[k]; return d && (c.seated ? d.sit : d.stand !== false) && (!d.need || d.need(c, this)); }); for (const [, w] of ok) tot += w;
    let x = Math.random() * tot; for (const [k, w] of ok) { if ((x -= w) <= 0) { if (HABITS[k].mv) { c.mvLast = k; if (HABITS[k].pair && c.mvO) { joinPair(c, k, this); return; } } this.start(c, k); return; } }
  }
  // how many of the others round about are in the middle of something of their own
  busyNear(c) { let n = 0; for (const o of this.g.cast) if (o !== c && o.habit && (o.habit.d.mv || o.habit.kind === 'wave') && Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) < 7) n++; return n; }
  sees(c, p) { if (!p) return false; const r = c.rag.root; if (Math.abs(turnAt(c, p.x, p.z)) > 1.9) return false; const nav = this.g.room.nav; return !nav || !nav.clear || nav.clear(_s2.set(r.x, r.z), _s3.set(p.x, p.z)); }
  // AND TO EACH OTHER: two who haven't been near each other for a bit, one of them coming over: a wave, and one back. (A look at every two of them a couple of times a second: when each pair were last about together)
  greet(dt) {
    if ((this.grT = (this.grT || 0) - dt) > 0) return; this.grT = 0.45; const C = this.g.cast, n = C.length, L = this.met && this.met.length === n * n ? this.met : (this.met = new Float64Array(n * n).fill(this.now)); this.now = (this.now || 0) + 0.45; let done = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = C[i], b = C[j]; if (!a.rag.mesh || !b.rag.mesh) continue; const p = a.rag.root, q = b.rag.root, dx = p.x - q.x, dz = p.z - q.z; if (dx * dx + dz * dz > 20) continue; const ago = this.now - L[i * n + j];
      if (ago < 40 || done || dx * dx + dz * dz < 2) { L[i * n + j] = this.now; continue; }
      // (whoever's stood still does it first; the one who's walking gets theirs in when they've stopped, if that's soon)
      const s = this.free(a) && !a.habit && !a.waveTo ? a : this.free(b) && !b.habit && !b.waveTo ? b : null, o = s === a ? b : a; if (!s || o.down || !this.sees(s, o.rag.root)) continue; L[i * n + j] = this.now; done = true;
      if (Math.random() < 0.55 && this.busyNear(s) < 2 && this.start(s, 'wave', { to: o })) { s.waveCool = Math.max(s.waveCool || 0, s.t + 8); if (Math.random() < 0.8) { o.waveTo = s; o.waveToT = o.t + rnd(0.5, 0.9); } s.headPos(_w); o.lookAt = (o.mvLk || (o.mvLk = new THREE.Vector3())).copy(_w); o.lookUntil = this.now2() + 1.6; o.lookPri = 3; } } }
  now2() { const l = this.g.life; return l ? l.t : 0; }
  pose(c, t) {
    const h = c.habit; if (!h) return;
    const r = c.rag, u = (t - h.t0) / h.dur;
    // walking off, knocked over, grabbed, flung, a game taking them: it's over (a cuddle puts Teddy down first)
    if (u >= 1 || c.down || r.mode !== 'anim' || (c.state !== 'idle' && c.state !== 'enter') || (c.gait && c.gait.nf > 0 && !h.d.hand)) { this.stop(c); return; }      // (d.hand: a hand held out to you, which stays out)
    const ramp = h.dur >= 1.6 ? 0.55 : 0.45, e0 = Math.max(0, Math.min(1, u * h.dur / ramp, (1 - u) * h.dur / ramp)), e = c.motion ? smA(0, 1, e0) : e0; BD = h.dur;      // (eased in and out over ~0.45 s: with the live layer, an S-curve with a wind-up and a settle)
    if (c.speakT > 0 && !h.keep) { /* talking: their hands go with the talking (talkPose runs after this) */ }
    h.d.pose(c, r, u, c.motion ? e : Math.max(0, e), t, h, this);
    // (the older scans (Karen, Charli, Tommy, Paul) can't take an arm right up over the head: the elbow's kept down, the forearm
    // still up, for a wave or a stretch or a glass raised)
    if (OLD_SCANS.has(c.id) && h.kind !== 'point' && !h.d.up && !h.d.mv) { const dt = Math.min(0.1, Math.max(0, t - (c._oldT ?? t))), ko = c._oldK || (c._oldK = [0, 0, 0, 0]), kr = 1 - Math.exp(-dt * 9); c._oldT = t;
      for (let i = 0; i < 2; i++) { const sd = i ? 'R' : 'L';      // (a point is held about level, which they can do)
        const n = 'uArm' + sd, d = _ax.copy(r.parts[n].def.dir).applyQuaternion(r.pose[n]), g = i ? -1 : 1, ln = 'lArm' + sd, f = _p.copy(r.parts[ln].def.dir).applyQuaternion(r.pose[ln]);
        const k0 = Math.min(1, Math.max(0, (d.y + 0.1) / 0.25)), up = Math.min(1, Math.max(0, (f.y + 0.35) / 0.3)), kt = k0 * k0 * (3 - 2 * k0), kut = kt * up * up * (3 - 2 * up);
        // (how much of it, eased over time as well (~0.1 s): taken straight from where the arm was each frame, the elbow was
        //  yanked down the moment the arm crossed level, a jolt at the hand on the way up and again on the way down)
        ko[i] += (kt - ko[i]) * kr; ko[i + 2] += (kut - ko[i + 2]) * kr; const k = ko[i], ku = ko[i + 2];
        if (k > 0.001) { _q.copy(r.pose[n]); r.aim(n, g * 0.22, -0.9, 0.38); r.pose[n].copy(_q.slerp(r.pose[n], k)); }
        if (ku > 0.001) { _q.copy(r.pose[ln]); r.aim(ln, g * 0.12, 0.85, 0.5); r.pose[ln].copy(_q.slerp(r.pose[ln], ku)); } } }
    // the hands round what they're holding
    const d = h.d, ee = Math.max(0, e) * (u > 0.04 && u < 0.96 && !h.hide ? 1 : 0), pk = h.prop || d.prop;
    if (pk) { const m = this.prop(c, pk), G = npcGripFor(m, pk); if (G.method && !d.two) fitFor(r, 'lArmR', m, G, true); gripArm(r, 'lArmR', G, ee, (pk === 'mug' || pk === 'mugE' || pk === 'flute' || h.drink) && c.habit && c.habit.tilt ? c.habit.tilt * 1.15 : 0); if (d.two || G.both) gripArm(r, 'lArmL', G, ee); }
    if (d.prop2) { const m = this.prop(c, d.prop2), G = npcGripFor(m, d.prop2); if (G.method) fitFor(r, 'lArmL', m, G, true); gripArm(r, 'lArmL', G, ee); }
    if (h.d.line && h.d.lineAt && !h.said && u > h.d.lineAt) { h.said = true; if (Math.random() < (h.d.lineP ?? 0.5)) sayB(c, h.d.line); }
  }
  prop(c, kind) { return c.props[kind] || (c.props[kind] = (() => { const m = makeProp(kind); m.visible = false; m.userData.drawAhead = true; this.g.scene.add(m); return m; })()); }
  // the props: in the hand, after the body's been placed this frame
  place(c) {
    if (this.prewarm && this.prewarm.length) this.prewarm = this.prewarm.filter(o => !this.warm(o));
    pumpFits();
    const h = c.habit; if (!h || !c.rag.mesh) { if (c.props) for (const k in c.props) c.props[k].visible = false; return; }
    const d = h.d, r = c.rag;
    const pk = h.prop || d.prop;
    for (const k in c.props) if (k !== pk && k !== d.prop2) c.props[k].visible = false;
    const u = (c.t - h.t0) / h.dur, vis = u > 0.06 && u < 0.94 && !h.hide;
    if (pk) { const m = this.prop(c, pk); m.visible = vis; if (vis) this.hold(c, m, pk, d.two ? 'both' : 'lArmR', h); }
    if (d.prop2) { const m = this.prop(c, d.prop2); m.visible = vis; if (vis) this.hold(c, m, d.prop2, 'lArmL', h); }
  }
  hold(c, m, kind, arm, h) {
    const r = c.rag, yaw = r.yaw, a1 = arm === 'both' ? 'lArmR' : arm, ax = r.handAxes && r.handAxes[a1], s = r.height / 1.68;
    const G = m.userData.npcGrip; if (G && G.gq && ax && arm !== 'both') { const F = G.method && fitFor(r, arm, m, G); if (F) placeFitted(r, arm, m, F); else placeGuess(r, arm, m, G);
      // (a sip: tipped towards the mouth, turned about where the hand holds it so it stays in the hand)
      if (!F && h.tilt > 0.001 && (kind === 'mug' || kind === 'flute' || h.drink)) { c.headPos(_v); _v.sub(m.position); _v.y = 0; if (_v.lengthSq() > 1e-6) { _v.normalize(); _ax.set(_v.z, 0, -_v.x); if (G.at) _w.copy(G.at).applyQuaternion(m.quaternion); else _w.set(0, 0, 0); m.rotateOnWorldAxis(_ax, h.tilt * 1.15); if (G.at) m.position.add(_w).sub(_u.copy(G.at).applyQuaternion(m.quaternion)); } }
      if (m.userData.screen) m.userData.screen.material.color.setHex(h.flash ? 0xffffff : 0x5aa0e8); return; }
    if (arm === 'both' || kind === 'cushion') { r.grip('lArmL', _v); r.grip('lArmR', _w); m.position.addVectors(_v, _w).multiplyScalar(0.5); }
    else r.grip(arm, m.position);
    // the hand's own frame, as it is now: palm (out of the palm), along (to the fingertips), width (across)
    const q = r.partQuat(a1, _q2), P = _p.copy(ax ? ax.palm : _Y).applyQuaternion(q).normalize(), A = _t.copy(ax ? ax.along : _Y).applyQuaternion(q).normalize(), Wd = _c3.crossVectors(P, A).normalize();
    switch (kind) {
      case 'mug': case 'mugE': case 'flute': {      // a mug stood in the curl of the fingers, its side against the palm; a flute pinched by its stem, the bowl above the hand
        const rad = kind === 'mug' ? 0.04 : 0.004; _u.copy(P); _u.y = 0; if (_u.lengthSq() < 1e-4) _u.set(Math.sin(yaw), 0, Math.cos(yaw)); _u.normalize();
        m.position.addScaledVector(_u, rad + (kind === 'mug' ? 0.012 : 0.008) * s); m.position.y += (kind === 'mug' ? 0.01 : 0.035) * s; m.rotation.set(0, Math.atan2(-_u.x, -_u.z) + (kind === 'mug' ? -Math.PI / 2 : 0), 0);
        // sipping: tipped up to the lips with the wrist (the rim toward the mouth)
        if (h.tilt > 0.001) { c.headPos(_v); _v.sub(m.position); _v.y = 0; if (_v.lengthSq() > 1e-6) { _v.normalize(); _ax.set(_v.z, 0, -_v.x); m.rotateOnWorldAxis(_ax, h.tilt * 1.15); } }
        break; }
      case 'phone': case 'leaflets': case 'handheld': {      // lying on the palm and fingers, screen up (away from the palm)
        const th = kind === 'handheld' ? 0.016 : kind === 'leaflets' ? 0.014 : 0.009;
        if (arm !== 'both') m.position.addScaledVector(P, th * s).addScaledVector(A, 0.012 * s); else { m.position.addScaledVector(P, th * s); }
        if (kind === 'handheld') { c.headPos(_u); _v.copy(_u).sub(m.position).normalize(); m.lookAt(_u); }
        else { _m4.makeBasis(_v.crossVectors(A, P).normalize(), A, P); m.quaternion.setFromRotationMatrix(_m4); }
        if (m.userData.screen) m.userData.screen.material.color.setHex(h.flash ? 0xffffff : kind === 'handheld' ? 0x7bed9f : 0x5aa0e8); break; }
      case 'choc': m.position.addScaledVector(A, 0.03 * s).addScaledVector(P, 0.018 * s); m.quaternion.setFromUnitVectors(_X, Wd); break;      // pinched at the fingers
      case 'screwdriver': m.position.addScaledVector(P, 0.022 * s); m.quaternion.setFromUnitVectors(_Y, Wd.y < 0 ? Wd.negate() : Wd); break;      // through the fist, across the palm
      case 'gadget': m.position.addScaledVector(P, 0.04 * s); m.lookAt(_u.copy(m.position).add(P)); break;
      case 'cloth': m.position.addScaledVector(P, 0.01 * s); m.rotation.set(0, yaw, 0); break;
      case 'cushion': m.position.y -= 0.02; m.rotation.set(0, yaw + 0.785, 0); if (m.userData.squash) m.userData.squash.scale.y = h.squash ?? 1; break;
      case 'roastie': m.position.addScaledVector(P, 0.025 * s); break;
    }
  }
  // walking: Jimmy ducks through doorways (a gap in a wall just ahead, indoors)
  walk(c, dt) {
    if (c.habit && c.habit.kind !== 'duck') this.stop(c);
    if (c.id !== 'jimmy') return;
    const nav = this.g.room.nav, r = c.rag; if (!nav) return;
    c.duckProbe = (c.duckProbe || 0) - dt;
    if (c.duckProbe <= 0) { c.duckProbe = 0.12;
      const s = Math.sin(r.yaw), co = Math.cos(r.yaw), x = r.root.x + s * 0.5, z = r.root.z + co * 0.5, fr = (xx, zz) => { const k = nav.idx(xx, zz); return k >= 0 && nav.free[k]; };
      if (fr(x, z) && !fr(x + co * 0.45, z - s * 0.45) && !fr(x - co * 0.45, z + s * 0.45) && (!this.g.room.indoors || this.g.room.indoors(x, z) || this.g.room.indoors(r.root.x, r.root.z))) {
        if (!(c.duckT > 0)) { c.duckT = 1.1; if (Math.random() < 0.25) sayB(c, 'duck'); } } }
    if (c.duckT > 0) { c.duckT -= dt; const k = Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - c.duckT / 1.1)));
      r.pose.chest.premultiply(_q2.setFromAxisAngle(_X, 0.38 * k)); c.crouchK = 0.25 * k; c.headExtra = { yaw: 0, pitch: 0.25 * k }; }
    else if (c.crouchK && !(c.stoopK > 0)) c.crouchK = 0;
  }
}
