// WHAT'S HUNG UP FOR CHRISTMAS, AND WHAT HOLDS THE NOTICES UP, from the remade things (stand.js draws them, merged with the rest of the room):
//   along(k, id, a, b, how)      tinsel, a paper chain or garland: short lengths of it end to end from a to b, sagging in the middle. false if it hasn't come
//                                (id: a list, and they take turns)
//   dressSigns(k)                once a level's built (before it's made k.big times bigger): every notice on a wall gets its drawing pins or tape (its paper lifting a
//                                little at the bottom), every sign its board. The words are the ones kit.js drew, where they were
import * as THREE from 'three';
import * as things from '../things.js';
import { stand } from './stand.js';

// how: sag (at the middle), len (one length, how long: its own width if left out), r (thicker or thinner), at (a function of 0..1 that says where, in place of the sag)
export function along(k, id, a, b, { sag = 0.05, len = 0, r = 1, at = null } = {}) {
  const ids = [].concat(id); if (!ids.every(i => things.has(i))) return false; const S = k.big || 1, A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = len || things.size(ids[0])[0];
  const P = (t) => at ? new THREE.Vector3(...at(t)) : new THREE.Vector3().lerpVectors(A, B, t).setY(A.y + (B.y - A.y) * t - sag * 4 * t * (1 - t));
  let real = 0; for (let i = 0; i < 24; i++) { const p = P(i / 24), q = P((i + 1) / 24); real += Math.hypot((q.x - p.x) * S, q.y - p.y, (q.z - p.z) * S); }
  const n = Math.max(1, Math.round(real / L));
  for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), dx = (q.x - p.x) * S, dy = q.y - p.y, dz = (q.z - p.z) * S, d = Math.hypot(dx, dy, dz);
    stand(k, ids[i % ids.length], (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, Math.atan2(-dz, dx), { hung: true, stretch: d / L, r, turn: [0, 0, Math.asin(Math.max(-1, Math.min(1, dy / d)))] }); }
  return true;
}

// which gets what, by its words. A board: oak, white (painted wood) or hung (on string over a nail). Paper: a pin at the top, one each side if it's wide, or tape
const HOW = [
  [/^(NAN'S KITCHEN: OPEN|NAN'S HOUSE RULES|BINGO WITH BIG SUE|GRANDAD'S (OFFICE|SHED)|SANTA:? PLEASE STOP|PLEASE DO NOT USE THE GUEST)/, 'oak'],
  [/^(WIPE YOUR FEET \(M|NAN'S CAR\. |NAN'S LITTLE (GREY|SILVER) CAR|BEDROOMS AHEAD|JIMMY: MIND YOUR HEAD|SHUT THAT DOOR|NO, YOU CAN'T TURN THE FIRE)/, 'white'],
  [/^(NAN'S EN-SUITE\. KNOCK|THE BATH: SOPHIE|THE SPARE ROOM: SOPHIE|SPARE ROOM\. TOWELS)/, 'hung'],
  [/^(GRAVY: KAREN|1:58|LISA'S STAFF|KETTLE'S ALWAYS|DONE\. COLLECT|DO NOT PAINT THIS|SORTED BY MICHAEL|LEAFLETS: 200|NAN'S CUPBOARD|\(QUALITY STREETS INSIDE)/, 'tape'],
  [/^(MICHAEL: DO NOT DELIVER|JIMMY: THE WIFI|WIFI: SANDYBAY|KETTLE ON = 4|KEYS\. GLASSES|NAN'S ROOM\. THE PRESENTS|DECEMBER\n25)/, 'pin'],
];
const FACE = { oak: 0.012, white: 0.01, hung: 0.0095 }, EDGE = { oak: 0.0165, white: 0.016, hung: 0.015 }, PINS = ['xd-pin-red', 'xd-pin-blue', 'xd-pin-gold'], CURL = new Map();
// a sheet of paper held at the top: its bottom edge lifting off the wall
function paper(w, h) { const key = w + 'x' + h; if (!CURL.has(key)) { const g = new THREE.PlaneGeometry(w, h, 2, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / h, u = p.getX(i) / w; p.setZ(i, 0.0095 * v * v * (0.75 + u * 0.5)); } g.computeVertexNormals(); CURL.set(key, g); } return CURL.get(key); }
export function dressSigns(k) {
  const S = k.big || 1, N = k.notices || (k.notices = []); let n = 0;      // (k.notices: where every one of them is, for the details: they're all merged into one sheet later)
  for (const m of k.scene.children.slice()) { const text = m.userData && m.userData.sign; if (typeof text !== 'string' || !m.userData.size || Math.abs(m.rotation.x) > 0.01) continue; N.push({ x: m.position.x, y: m.position.y, z: m.position.z, ry: m.rotation.y, w: m.userData.size[0] * S, h: m.userData.size[1] });
    const rule = HOW.find(([re]) => re.test(text)); if (!rule) continue; const how = rule[1], [w, h] = m.userData.size, ry = m.rotation.y, rz = m.rotation.z, W = w * S, X = Math.cos(ry), Z = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
    // (across, up and out from its middle, in real metres; the level's x and z are made S bigger afterwards)
    const put = (id, u, v, o, more) => { const c = Math.cos(rz), s = Math.sin(rz), a = u * c - v * s, b = u * s + v * c; return stand(k, id, m.position.x + (a * X + o * nx) / S, m.position.y + b, m.position.z + (a * Z + o * nz) / S, ry, { ...more, turn: [0, 0, rz + ((more && more.lean) || 0)] }); };
    if (FACE[how]) { if (put('xd-sign-' + how, 0, 0, -FACE[how] - 0.0004, { fit: [0.3, 0.13, W, h] })) n++; continue; }
    if (how === 'tape' ? !things.has('xd-tape') : !things.has('xd-pin-red')) continue; const i = n++; m.geometry = paper(w, h);
    const wide = W > 0.27, U = wide ? [-W / 2 + 0.022, W / 2 - 0.022] : [0], tall = Math.min(0.02, h * 0.16);
    for (const u of U) how === 'tape' ? put('xd-tape', u, h / 2 - 0.002, 0.0002, { lean: wide ? Math.sign(u) * -0.7 : 0.08 }) : put(PINS[(i + (u > 0 ? 1 : 0)) % 3], u, h / 2 - tall, 0.0002);
  }
  return n;
}
export { EDGE };
