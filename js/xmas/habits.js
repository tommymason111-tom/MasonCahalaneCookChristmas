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

const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0), _Z = new THREE.Vector3(0, 0, 1), _Y = new THREE.Vector3(0, 1, 0);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (u, a, b, f = 0.08) => sm(a - f, a, u) * (1 - sm(b, b + f, u));      // 0..1 over [a, b] of the habit, eased at both ends
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// aim a limb, mixed with where it was by e (0 = leave it, 1 = all the habit's)
function aimMix(r, n, x, y, z, e) { if (e <= 0.001) return; const p = r.pose[n]; _q.copy(p); r.aim(n, x, y, z); if (e < 0.999) p.copy(_q.slerp(p, e)); }
function chestTurn(r, axis, a) { r.pose.chest.premultiply(_q2.setFromAxisAngle(axis, a)); }

// ---- the props: little, cheap, made once per person ----
const MAT = {};
const mat = (hex, o = {}) => MAT[hex + JSON.stringify(o)] || (MAT[hex + JSON.stringify(o)] = new THREE.MeshLambertMaterial({ color: hex, ...o }));
function makeProp(kind) {
  const g = new THREE.Group(); const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  switch (kind) {
    case 'mug': add(new THREE.CylinderGeometry(0.04, 0.036, 0.095, 12), mat(0xc0392b)); add(new THREE.CylinderGeometry(0.035, 0.035, 0.005, 12), mat(0x5a3418), 0, 0.044, 0);
      { const h = add(new THREE.TorusGeometry(0.025, 0.007, 6, 10, Math.PI), mat(0xc0392b), 0.04, 0, 0); h.rotation.z = -Math.PI / 2; } break;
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
  for (const o of g.children) o.castShadow = false;
  g.visible = false;
  return g;
}

// ---- the habits ----
// dur: seconds; sit: can be done sat down; stand: stood up (default true); prop / prop2: in the right / left hand ('both': between them)
// pose(c, r, u, e, t, h): u 0..1 through it, e the ease in/out weight, t the time, h the habit itself (somewhere to keep things)
export const HABITS = {
  // EVERYONE
  sip: { dur: 7, sit: true, prop: 'mug', pose(c, r, u, e, t, h) { const up = band(u, 0.35, 0.55, 0.1); h.tilt = band(u, 0.4, 0.52, 0.06) * e;
    aimMix(r, 'uArmR', -0.15, -1 + 0.8 * up, 0.3 + 0.7 * up, e); aimMix(r, 'lArmR', -0.05 + 0.45 * up, 0.15 + 0.85 * up, 1 - 1.3 * up, e); c.headExtra = { yaw: 0, pitch: -0.18 * up * e }; } },
  laugh: { dur: 2.6, sit: true, pose(c, r, u, e, t) { const s = Math.sin(t * 23) * 0.035 * e, k = band(u, 0.05, 0.9);
    chestTurn(r, _X, (-0.1 + s) * e * k); chestTurn(r, _Z, s * 0.6); aimMix(r, 'uArmL', 0.2, -1, 0.4, e); aimMix(r, 'lArmL', -0.9, 0.15, 0.5, e * k);
    c.headExtra = { yaw: 0, pitch: (-0.25 + Math.sin(t * 20) * 0.05) * e * k }; } },
  yawn: { dur: 3.2, sit: true, pose(c, r, u, e) { const k = band(u, 0.1, 0.8); aimMix(r, 'uArmR', -0.15, -0.2, 1, e * k); aimMix(r, 'lArmR', 0.45, 1, -0.3, e * k);
    aimMix(r, 'uArmL', 0.7, 0.55, -0.05, e * k); aimMix(r, 'lArmL', 0.3, 1, 0, e * k); chestTurn(r, _X, -0.15 * e * k); c.headExtra = { yaw: 0, pitch: -0.35 * e * k }; } },
  stretch: { dur: 2.6, pose(c, r, u, e) { const k = band(u, 0.1, 0.85); aimMix(r, 'uArmL', 0.35, 1, -0.1, e * k); aimMix(r, 'lArmL', -0.1, 1, 0, e * k); aimMix(r, 'uArmR', -0.35, 1, -0.1, e * k); aimMix(r, 'lArmR', 0.1, 1, 0, e * k);
    chestTurn(r, _X, -0.2 * e * k); c.headExtra = { yaw: 0, pitch: -0.3 * e * k }; } },
  scratch: { dur: 2.2, sit: true, pose(c, r, u, e, t) { aimMix(r, 'uArmR', -0.55, 0.55, 0.3, e); aimMix(r, 'lArmR', 0.6, 0.5 + Math.sin(t * 22) * 0.12, -0.3, e); c.headExtra = { yaw: 0.1 * e, pitch: 0.12 * e }; } },
  duckBack: { dur: 1.1, sit: true, pose(c, r, u, e) { const k = Math.sin(Math.PI * Math.min(1, u * 1.3)) * e; aimMix(r, 'uArmL', 0.35, 0.1, 0.9, k); aimMix(r, 'lArmL', -0.3, 0.9, 0.2, k); aimMix(r, 'uArmR', -0.35, 0.1, 0.9, k); aimMix(r, 'lArmR', 0.3, 0.9, 0.2, k); chestTurn(r, _X, -0.2 * k); } },
  startle: { dur: 1.3, sit: true, pose(c, r, u, e) { const k = Math.exp(-4 * u) * Math.min(1, u * 12) * e; aimMix(r, 'uArmL', 0.45, -0.5, 0.35, k); aimMix(r, 'lArmL', 0.2, 0.3, 0.6, k); aimMix(r, 'uArmR', -0.45, -0.5, 0.35, k); aimMix(r, 'lArmR', -0.2, 0.3, 0.6, k); chestTurn(r, _X, -0.12 * k); r.bob = (r.bob || 0) + 0.02 * k; } },
  wave: { dur: 2.2, sit: true, pose(c, r, u, e, t) { aimMix(r, 'uArmR', -0.9, 0.45, 0.2, e); aimMix(r, 'lArmR', -0.25 + Math.sin(t * 9) * 0.45, 1, 0.1, e); c.headExtra = { yaw: 0, pitch: -0.05 * e }; } },
  point: { dur: 2.4, pose(c, r, u, e, t, h) { const k = band(u, 0.1, 0.85), s = h.side; aimMix(r, 'uArmR', -0.35 + s * 0.3, 0.1, 1, e * k); aimMix(r, 'lArmR', -0.3 + s * 0.3, 0.1, 1, e * k); c.headExtra = { yaw: s * 0.35 * e * k, pitch: -0.05 }; },
    start(c, h) { h.side = Math.random() < 0.5 ? -1 : 1; } },
  clap: { dur: 2.2, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.1, 0.85), cl = (Math.sin(t * 15) * 0.5 + 0.5) * 0.3;
    aimMix(r, 'uArmL', 0.3, -0.5, 0.8, e * k); aimMix(r, 'lArmL', -0.55 - cl, 0.25, 0.8, e * k); aimMix(r, 'uArmR', -0.3, -0.5, 0.8, e * k); aimMix(r, 'lArmR', 0.55 + cl, 0.25, 0.8, e * k); } },
  hug: { dur: 3.4, pose(c, r, u, e, t) { const k = band(u, 0.12, 0.85), pat = Math.sin(t * 7) * 0.12 * sm(0.3, 0.4, u);
    aimMix(r, 'uArmL', 0.35, -0.05, 1, e * k); aimMix(r, 'lArmL', -0.85, 0.12 + pat, 0.55, e * k); aimMix(r, 'uArmR', -0.35, 0.05, 1, e * k); aimMix(r, 'lArmR', 0.85, 0.2, 0.55, e * k);
    chestTurn(r, _X, 0.12 * e * k); c.headExtra = { yaw: 0.45 * e * k, pitch: 0.05 }; } },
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
  mug: { palm: ['in', 0, 0.15], curl: 0.42 }, flute: { palm: ['in', 0.35, 0.1], curl: 0.62 }, choc: { palm: ['in', 0.55, -0.3], curl: 0.35 },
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
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const avgCurl = (P) => P ? (P.index + P.ring + P.pinky) / 3 : 0.3;
export function npcGripFor(mesh, kind) {
  if (mesh.userData.npcGrip) return mesh.userData.npcGrip;
  const base = GRIPS[kind] || { palm: ['in', 0, 0], curl: 0.3 }; let out = { ...base };
  try {
    let g = null, up = V(0, 1, 0), face = 'up', pose = null;
    if (kind === 'phone' || kind === 'leaflets') {      // lying on the flat of the hand, screen (or the top sheet) up to the eyes
      const th = kind === 'phone' ? 0.0045 : 0.009; g = { p: V(0.004 - th, -0.03, 0.038), q: frameQ(V(0, 0, 1), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0)) }; up = V(0, 0, 1); face = 'eyes'; pose = { index: 0.22, middle: 0.22, ring: 0.26, pinky: 0.3 };
    } else if (kind === 'flute') { g = wrapGrip(V(0, -1, 0), V(0, 0, 1), V(0, -0.045, 0), 0.007); pose = POSES.stem; }      // by the stem, the bowl above the hand
    else if (kind === 'screwdriver') { g = wrapGrip(V(0, -1, 0), V(0, 0, 1), V(0, 0, 0), 0.014); pose = POSES.handle; face = null; }      // round the handle, the blade out past the thumb
    else if (kind !== 'cushion' && kind !== 'cloth' && kind !== 'handheld') {
      const was = mesh.visible; mesh.visible = true; mesh.position.set(0, 0, 0); mesh.quaternion.identity(); const e = { mesh, kind: 'prop', name: kind }; e.shape = shapeOf(e); mesh.visible = was;
      g = gripFor(e); pose = g && g.pose; if (g && g.two) g = null; if (kind === 'gadget') face = null; }
    if (g && g.p && g.q) out = { ...out, gp: g.p.clone(), gq: g.q.clone(), up, face, curl: THREE.MathUtils.clamp(pose ? avgCurl(pose) : g.curl ?? out.curl, 0.05, 0.95), mid: THREE.MathUtils.clamp(pose ? pose.middle : g.curl ?? out.curl, 0.05, 0.95) };
  } catch (e) { /* (a prop grips.js can't measure keeps its own) */ }
  return (mesh.userData.npcGrip = out);
}
// the scanned hand's grip frame (in whatever frame its axes are given): X out of the back of the hand (the right; mirrored on the
// left), Y up the wrist, Z across to the little finger
function gripBasis(n, palm, along, width) { const R = n.endsWith('R'); _gx.copy(palm).multiplyScalar(R ? -1 : 1); _gy.copy(along).negate(); _gz.copy(width).negate(); }
const mirror = (n, p, q, op, oq) => { op.copy(p); oq.copy(q); if (n.endsWith('L')) { op.x = -op.x; oq.set(oq.x, -oq.y, -oq.z, oq.w); } };
const _mp = new THREE.Vector3(), _mq = new THREE.Quaternion();
function gripArm(r, n, g, e) {
  const ax = r.handAxes && r.handAxes[n]; if (!ax || e <= 0.001) return;
  const pose = r.pose[n], side = n.endsWith('L') ? 1 : -1;
  _ax.copy(r.parts[n].def.dir).applyQuaternion(pose).normalize();
  if (g.gq && g.face) {      // (shape-driven: roll so the prop's up (or its screen) points where it should, in the body's own frame)
    _p.copy(ax.palm).applyQuaternion(pose); _t.copy(ax.along).applyQuaternion(pose); _c3.copy(ax.width).applyQuaternion(pose); gripBasis(n, _p, _t, _c3);
    mirror(n, g.gp, g.gq, _mp, _mq); _gu.copy(g.up).applyQuaternion(_mq); _go.set(0, 0, 0).addScaledVector(_gx, _gu.x).addScaledVector(_gy, _gu.y).addScaledVector(_gz, _gu.z);
    _t.set(0, 1, 0); if (g.face === 'eyes') _t.set(0, 0.85, -0.55);
    _go.addScaledVector(_ax, -_go.dot(_ax)); _t.addScaledVector(_ax, -_t.dot(_ax));
    if (_go.lengthSq() > 1e-6 && _t.lengthSq() > 1e-6) { _go.normalize(); _t.normalize(); const a = Math.atan2(_c3.crossVectors(_go, _t).dot(_ax), _go.dot(_t)); pose.premultiply(_q2.setFromAxisAngle(_ax, a * e)); }
  } else if (!g.gq) {
    _p.copy(ax.palm).applyQuaternion(pose); _p.addScaledVector(_ax, -_p.dot(_ax));
    _t.set(g.palm[0] === 'in' ? -side : g.palm[0] * (g.both ? -side : 1), g.palm[1], g.palm[2]); _t.addScaledVector(_ax, -_t.dot(_ax));
    if (_p.lengthSq() > 1e-6 && _t.lengthSq() > 1e-6) { _p.normalize(); _t.normalize(); const a = Math.atan2(_c3.crossVectors(_p, _t).dot(_ax), _p.dot(_t)); pose.premultiply(_q2.setFromAxisAngle(_ax, a * e)); }
  }
  const hp = r.handPose && r.handPose[n]; if (hp) { hp.curl += (g.curl * e - hp.curl) * 0.35; hp.mid += ((g.mid ?? g.curl) * e - hp.mid) * 0.35; }
}
// where a shape-driven prop sits: the hand's grip frame now (world), the grip's place and turn in it
function placeInHand(r, n, m, g) {
  const ax = r.handAxes[n], q = r.partQuat(n, _gq), s = r.height / 1.68;
  _p.copy(ax.palm).applyQuaternion(q); _t.copy(ax.along).applyQuaternion(q); _c3.copy(ax.width).applyQuaternion(q); gripBasis(n, _p, _t, _c3);
  r.grip(n, _go); _go.addScaledVector(_p, 0.022 * s).addScaledVector(_t, -0.01 * s).addScaledVector(_c3, 0.038 * s);      // (grip space's origin in this hand: the fist's hole lands in the middle of the hand)
  mirror(n, g.gp, g.gq, _mp, _mq);
  m.position.copy(_go).addScaledVector(_gx, _mp.x * s).addScaledVector(_gy, _mp.y * s).addScaledVector(_gz, _mp.z * s);
  _gm.makeBasis(_gx, _gy, _gz); m.quaternion.setFromRotationMatrix(_gm).multiply(_mq);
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
  }
  free(c) { return c.state === 'idle' && !c.down && c.rag.mode === 'anim' && !c.glide && !(c.stoopK > 0.05) && !(c.speakT > 0.3) && !(c.gait && c.gait.nf > 0) && !c.emote; }
  // start one (life.js starts the paired ones: hug, helping Nan): false if they can't just now
  start(c, kind, opts = {}) {
    const d = HABITS[kind]; if (!d || !c.rag.mesh) return false;
    if (c.seated ? !d.sit : d.stand === false) return false;
    if (d.need && !d.need(c, this)) return false;
    if (c.habit) this.stop(c);
    const h = c.habit = { kind, d, t0: c.t, dur: (opts.dur || d.dur) / ((c.def && c.def.habitSpeed) || 1), ...opts };      // (habitSpeed: Nan does everything quick)
    d.start && d.start(c, h, this);
    if (d.line && !d.lineAt && Math.random() < (d.lineP ?? 0.5)) sayB(c, d.line);
    return true;
  }
  stop(c) { const h = c.habit; if (!h) return; c.habit = null; h.d.end && h.d.end(c, h, this); c.headExtra = null; for (const k in c.props) c.props[k].visible = false; c.habitT = rnd(6, 14); }
  // every frame, for each person (from life.js): time to do something?
  tick(c, dt) {
    if (c.habit) return;
    if (!this.free(c)) return;
    // a wave when you come over (from a way off), now and then
    const far = c.distToPlayer > 4.5; if (far) c.wasFar = true;
    if (c.wasFar && c.distToPlayer < 2.6 && !(c.waveCool > c.t)) { c.wasFar = false; c.waveCool = c.t + rnd(30, 60); if (Math.random() < 0.6 && this.start(c, 'wave')) return; }
    if ((c.habitT -= dt) > 0) return;
    c.habitT = rnd(5, 12);
    const own = OWN[c.id] || {}, pool = [];
    for (const k in EVERYDAY) pool.push([k, EVERYDAY[k]]); for (const k in own) pool.push([k, own[k] * 2]);
    let tot = 0; const ok = pool.filter(([k]) => { const d = HABITS[k]; return d && (c.seated ? d.sit : d.stand !== false) && (!d.need || d.need(c, this)); }); for (const [, w] of ok) tot += w;
    let x = Math.random() * tot; for (const [k, w] of ok) { if ((x -= w) <= 0) { this.start(c, k); return; } }
  }
  pose(c, t) {
    const h = c.habit; if (!h) return;
    const r = c.rag, u = (t - h.t0) / h.dur;
    // walking off, knocked over, grabbed, flung, a game taking them: it's over (a cuddle puts Teddy down first)
    if (u >= 1 || c.down || r.mode !== 'anim' || (c.state !== 'idle' && c.state !== 'enter') || (c.gait && c.gait.nf > 0)) { this.stop(c); return; }
    const e = Math.min(1, u * h.dur / 0.45, (1 - u) * h.dur / 0.45);      // (eased in and out over ~0.45 s)
    if (c.speakT > 0 && !h.keep) { /* talking: their hands go with the talking (talkPose runs after this) */ }
    h.d.pose(c, r, u, Math.max(0, e), t, h, this);
    // (the older scans (Karen, Charli, Tommy, Paul) can't take an arm right up over the head: the elbow's kept down, the forearm
    // still up, for a wave or a stretch or a glass raised)
    if (OLD_SCANS.has(c.id)) for (const sd of ['L', 'R']) { const n = 'uArm' + sd, d = _ax.copy(r.parts[n].def.dir).applyQuaternion(r.pose[n]);
      if (d.y > -0.1) { const g = sd === 'L' ? 1 : -1, k = Math.min(1, (d.y + 0.1) / 0.25), ln = 'lArm' + sd, f = _p.copy(r.parts[ln].def.dir).applyQuaternion(r.pose[ln]), up = f.y > -0.2;
        _q.copy(r.pose[n]); r.aim(n, g * 0.22, -0.9, 0.38); r.pose[n].copy(_q.slerp(r.pose[n], k));
        if (up) { _q.copy(r.pose[ln]); r.aim(ln, g * 0.12, 0.85, 0.5); r.pose[ln].copy(_q.slerp(r.pose[ln], k)); } } }
    // the hands round what they're holding
    const d = h.d, ee = Math.max(0, e) * (u > 0.04 && u < 0.96 ? 1 : 0);
    if (d.prop) { const G = npcGripFor(this.prop(c, d.prop), d.prop); gripArm(r, 'lArmR', G, ee); if (d.two || G.both) gripArm(r, 'lArmL', G, ee); }
    if (d.prop2) gripArm(r, 'lArmL', npcGripFor(this.prop(c, d.prop2), d.prop2), ee);
    if (h.d.line && h.d.lineAt && !h.said && u > h.d.lineAt) { h.said = true; if (Math.random() < (h.d.lineP ?? 0.5)) sayB(c, h.d.line); }
  }
  prop(c, kind) { return c.props[kind] || (c.props[kind] = (() => { const m = makeProp(kind); this.g.scene.add(m); return m; })()); }
  // the props: in the hand, after the body's been placed this frame
  place(c) {
    const h = c.habit; if (!h || !c.rag.mesh) { if (c.props) for (const k in c.props) c.props[k].visible = false; return; }
    const d = h.d, r = c.rag;
    for (const k in c.props) if (k !== d.prop && k !== d.prop2) c.props[k].visible = false;
    const u = (c.t - h.t0) / h.dur, vis = u > 0.06 && u < 0.94 && !h.hide;
    if (d.prop) { const m = this.prop(c, d.prop); m.visible = vis; if (vis) this.hold(c, m, d.prop, d.two ? 'both' : 'lArmR', h); }
    if (d.prop2) { const m = this.prop(c, d.prop2); m.visible = vis; if (vis) this.hold(c, m, d.prop2, 'lArmL', h); }
  }
  hold(c, m, kind, arm, h) {
    const r = c.rag, yaw = r.yaw, a1 = arm === 'both' ? 'lArmR' : arm, ax = r.handAxes && r.handAxes[a1], s = r.height / 1.68;
    const G = m.userData.npcGrip; if (G && G.gq && ax && arm !== 'both') { placeInHand(r, arm, m, G);
      if (h.tilt > 0.001 && (kind === 'mug' || kind === 'flute')) { c.headPos(_v); _v.sub(m.position); _v.y = 0; if (_v.lengthSq() > 1e-6) { _v.normalize(); _ax.set(_v.z, 0, -_v.x); m.rotateOnWorldAxis(_ax, h.tilt * 1.15); } }
      if (m.userData.screen) m.userData.screen.material.color.setHex(h.flash ? 0xffffff : 0x5aa0e8); return; }
    if (arm === 'both' || kind === 'cushion') { r.grip('lArmL', _v); r.grip('lArmR', _w); m.position.addVectors(_v, _w).multiplyScalar(0.5); }
    else r.grip(arm, m.position);
    // the hand's own frame, as it is now: palm (out of the palm), along (to the fingertips), width (across)
    const q = r.partQuat(a1, _q2), P = _p.copy(ax ? ax.palm : _Y).applyQuaternion(q).normalize(), A = _t.copy(ax ? ax.along : _Y).applyQuaternion(q).normalize(), Wd = _c3.crossVectors(P, A).normalize();
    switch (kind) {
      case 'mug': case 'flute': {      // a mug stood in the curl of the fingers, its side against the palm; a flute pinched by its stem, the bowl above the hand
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
