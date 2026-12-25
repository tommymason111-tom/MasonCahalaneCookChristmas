// WHICH THINGS IN THE GAME WEAR WHICH OF THE REMADE MODELS (js/things.js, from Tommy's photos), and how they're put there:
//   dressFood()            the food, the drinks and what people hand you (foods.js shapes, hold.js grips)
//   dressHouse(room, id)   the things lying about the house (room.loose): each stands exactly where the old one stood, facing into the room
// Anything whose model hasn't come (no connection) keeps its old shape: nothing here is ever needed for the game to run.
import * as THREE from 'three';
import { FOODS } from '../config.js';
import { EXTRA_MESH, FOOD_BIG, forgetSizes } from '../foods.js';
import { tubMesh } from './herotub.js';
import { addHoldSpecs } from '../hold.js';
import * as things from '../things.js';
import { step } from '../pace.js';

const X = [1, 0, 0], nX = [-1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], nY = [0, -1, 0], nZ = [0, 0, -1], H = Math.PI / 2;
// ---------------------------------------------------------------- food and drink, and what people hand you
// type: [its models (more than one: they come in all of them), how it's turned or sized, how it sits in a hand (w, h, d: its size)]
const CELEB = ['cel-galaxy', 'cel-bounty', 'cel-twix', 'cel-maltesers', 'cel-mars', 'cel-milkyway', 'cel-snickers'];
const can = (w, h) => ({ axis: nY, up: Z, at: [0, 0, 0], r: Math.min(0.036, w / 2) }), low = (r, f = -0.18) => (w, h) => ({ axis: nY, up: Z, at: [0, h * f, 0], r });
const FOOD = {
  mincepie: [['mincepie'], {}, (w, h) => ({ rest: [0, -h / 2, w * 0.38], fwd: nZ })], sprout: [['sprout'], {}, (w) => ({ r: w / 2 })], roastie: [['roastie'], {}, (w, h, d) => ({ r: Math.min(0.034, (h + d) / 4) })],
  pudding: [['pudding'], {}, (w, h) => ({ rest: [0, -h / 2, 0], fwd: nZ })], turkeyleg: [['turkeyleg'], {}, (w, h) => ({ axis: nX, up: Z, at: [-w * 0.35, -h * 0.28, 0], r: 0.0115 })],
  pigblanket: [['pigblanket'], {}, (w, h) => ({ cradle: h / 2, axis: X, up: Y, at: [0, 0, 0] })], sausageroll: [['sausageroll'], { k: 0.9 }, (w, h) => ({ cradle: h / 2, axis: X, up: Y, at: [0, 0, 0] })],
  qstreet: [['qstreet'], {}, (w, h) => ({ rest: [0, -h / 2, 0], fwd: X })], celebration: [CELEB, {}, (w, h) => ({ rest: [0, -h / 2, 0], fwd: X })],
  choc: [['choc'], { k: 0.8 }, (w, h, d) => ({ axis: X, up: Y, at: [w * 0.24, 0, 0], r: 0.018 })], cracker: [['cracker'], {}, (w) => ({ axis: X, up: Y, at: [w * 0.2, 0, 0], r: 0.018 })],
  prosecco: [['prosecco'], {}, (w, h) => ({ axis: nY, up: Z, at: [0, -h * 0.24, 0], r: 0.007 })], sherry: [['sherry'], {}, (w, h) => ({ axis: nY, up: Z, at: [0, -h * 0.26, 0], r: 0.007 })],
  baileys: [['baileys'], {}, low(0.036)], beer: [['corona'], {}, low(0.031)], j20: [['j2o-orange', 'j2o-berry'], {}, low(0.031)], lemonade: [['schweppes'], {}, low(0.031)], cokezero: [['cokezero'], {}, can], beercan: [['stella'], {}, can],
  fvphone: [['phone-red'], {}, (w, h, d) => ({ card: Math.min(d, 0.01), at: [w / 2, -h * 0.12, 0] })], fvcam: [['phone-cam'], {}, (w, h, d) => ({ card: Math.min(d, 0.012), at: [w / 2, 0, 0] })], fvpad: [['switch'], {}, (w, h, d) => ({ card: 0.02, at: [w / 2, -h * 0.05, 0] })],
  fvremote: [['sky'], {}, (w, h, d) => ({ lay: 1, axis: Z, up: Y, at: [0, 0, d * 0.16] })], fvlead: [['lead'], {}, (w, h) => ({ axis: X, up: Y, at: [0, h * 0.4, 0], r: 0.013 })],
  apple: [['apple-red'], { k: 0.9 }, (w) => ({ r: w / 2 })], orange: [['satsuma'], { k: 1.2 }, (w) => ({ r: w / 2 })], banana: [['banana'], { k: 0.65, turn: [-H, 0, 0] }, (w) => ({ axis: X, up: Y, at: [0, 0, 0], r: 0.012 })], coffee: [['mug'], {}, null], glass: [['glass'], {}, null],
};
export const kindsOf = (type) => { const f = FOOD[type]; return f && f[0].every(id => things.has(id)) ? f[0].length : 1; };
export function dressFood() {
  if (!things.has('heroes')) things.add('heroes', tubMesh(), FOOD_BIG);
  const specs = {}; for (const [type, [ids, how, hold]] of Object.entries(FOOD)) { if (!FOODS[type] || !ids.every(id => things.has(id))) { if (EXTRA_MESH[type] && EXTRA_MESH[type].remade) delete EXTRA_MESH[type]; continue; }      // (one that's only in the other house: back to its plain shape here)
    const w = { ...how, mid: true }, k = how.k || 1, s = things.size(ids[0]); EXTRA_MESH[type] = (v = 0) => things.one(ids[(v || 0) % ids.length], w); EXTRA_MESH[type].remade = true; FOODS[type].kinds = ids.length; if (hold) specs[type] = hold(s[0] * k, s[1] * k, s[2] * k); }
  addHoldSpecs(specs); forgetSizes();
}

// ---------------------------------------------------------------- the things about the house
// [what it's called, its model (or several, one after another), how]: long: it lies along the old one's length; top: it hangs from the old one's
// top; ry: which way it faces (radians: worked out from where there's room if it isn't said); k: bigger; name: what it's called now
const HOUSE = [
  [/tub of chocolates \(purple\)/, 'heroes', { name: 'the Heroes tub' }], [/tub of sweets \(red\)/, 'celebtub', { name: 'a tub of Celebrations' }],
  [/remote$/, 'sky', { long: 1 }], [/^a phone$/, 'phone-silver', { long: 1, lie: 1 }], [/^the carriage clock/, 'carriage-clock'], [/little snowman/, 'little-snowman'], [/little Santa/, 'little-santa'], [/pillar candle/, 'candle'],
  [/^a vase of flowers/, 'flowers'], [/vase of winter/, 'winter-flowers'], [/mosaic/, 'mosaic-lamp'], [/^a bottle$/, 'wine'], [/^a glass$/, 'glass'], [/bottle of cola/, 'coke'], [/carton of milk/, 'milk', { name: 'a bottle of milk' }], [/orange juice/, 'tropicana'],
  [/washing-up/, 'fairy'], [/Nan's kettle/, 'kettle-new'], [/^the kettle/, 'kettle-old'], [/mug$/, 'mug'], [/chopping board/, 'board', { long: 1, name: 'the chopping board' }], [/slice of cake/, 'cake'], [/leftover turkey/, ['sb-leftovers', 'turkey']],
  [/bottle of shampoo|^the shampoo/, 'shampoo'], [/conditioner/, 'conditioner'], [/bubble bath/, 'bubble-bath'], [/body wash/, 'body-wash'], [/candle in a jar/, 'candle-jar'], [/Olay/, 'olay'], [/Radox/, 'radox'], [/Head & Shoulders/, 'head-shoulders'],
  [/hairdryer/, 'hairdryer'], [/puffer/, 'puffer', { top: 1, long: 1 }], [/red mac/, 'red-mac', { top: 1, long: 1 }], [/camel coat/, 'camel-coat', { top: 1, long: 1 }], [/grey fleece/, 'grey-jacket', { top: 1, long: 1, name: 'a grey jacket' }], [/navy coat/, 'navy-coat', { top: 1, long: 1 }],
  [/sherpa/, 'sherpa'], [/UGG/, 'uggs'], [/white trainers/, 'white-trainers'], [/Jimmy's trainers/, 'jimmy-trainers'], [/Nan's shoes/, 'nan-shoes'], [/spade/, 'spade', { lean: 1 }], [/rake/, 'rake', { lean: 1 }], [/garden fork/, 'fork', { lean: 1 }],
  [/fruit bowl/, 'bowl', { still: 1 }], [/satsuma/, 'satsuma', { still: 1 }], [/chocolate coin/, 'coin', { top: 1 }], [/chocolate snowman/, 'chocsnowman', { top: 1 }], [/chocolate star/, 'chocstar', { top: 1 }], [/chocolate bell/, 'chocbell', { top: 1 }], [/chocolate Santa/, 'chocsanta', { top: 1 }],
  [/folded towel/, 'towel'], [/folded shirt/, 'shirt'], [/trousers/, 'jeans', { name: 'a pair of jeans' }], [/jumper/, 'jumper'], [/cardigan/, 'cardigan'], [/pin cushion/, 'pin-cushion'], [/cotton reel/, ['cotton-reel', 'cotton-reel-green', 'cotton-reel-purple']], [/scissors/, 'scissors', { long: 1 }], [/tape measure/, 'tape', { long: 1 }],
  [/^a book$/, 'book', { long: 1 }], [/Radio Times/, 'newspaper', { long: 1, name: 'the newspaper' }],
  [/desk lamp/, 'desk-lamp'], [/jar of screws/, 'jar-screws'], [/jar of nails/, 'jar-nails'], [/Grandad's drill/, 'drill', { long: 1 }], [/spirit level/, 'spirit-level', { long: 1 }], [/clamp/, 'clamp'], [/yellow toolbox/, 'toolbox', { long: 1, name: 'the red toolbox' }],
];
export const HOUSE_IDS = [...new Set(HOUSE.flatMap(h => h[1]))];
const _b = new THREE.Box3(), _b2 = new THREE.Box3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion();
const boxOf = (g) => { _b.makeEmpty(); g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position && !(o.material && o.material.blending === THREE.AdditiveBlending)) { o.geometry.computeBoundingBox(); _b.union(_b2.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); return _b.clone(); };
// which way there's most room to look at it from: 16 ways round, how far you'd get before something solid (its own shelf and what it's stood on left out)
function openWay(room, c, y, box, row = null) {
  const C = (room.colliders || []).filter(b => b.min.y < y && b.max.y > y && !(b.min.x < c.x && b.max.x > c.x && b.min.z < c.z && b.max.z > c.z) && Math.abs((b.min.x + b.max.x) / 2 - c.x) < 6 + (b.max.x - b.min.x) / 2 && Math.abs((b.min.z + b.max.z) / 2 - c.z) < 6 + (b.max.z - b.min.z) / 2);
  const far = (a) => { const dx = Math.sin(a), dz = Math.cos(a); let m = 2.2; for (const b of C) { let t0 = 0, t1 = m; for (const [o, d, lo, hi] of [[c.x, dx, b.min.x, b.max.x], [c.z, dz, b.min.z, b.max.z]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { t1 = -1; break; } } else { const p = (lo - o) / d, q = (hi - o) / d; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } } if (t1 >= t0 && t0 < m) m = t0; } return m; };
  // (one of a row, on a shelf or along the edge of the bath: they all face the same way, across it)
  if (row) { const a = row === 'z' ? [Math.PI / 2, -Math.PI / 2] : [0, Math.PI]; return far(a[0]) >= far(a[1]) ? a[0] : a[1]; }
  let sx = 0, sz = 0; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = far(a); sx += Math.sin(a) * d; sz += Math.cos(a) * d; } return Math.hypot(sx, sz) < 0.6 ? null : Math.atan2(sx, sz);
}
export async function dressHouse(room, place) {
  const seen = {}, out = []; let presents = 0;
  const sets = [], at = (room.loose || []).filter(e => e && e.mesh && HOUSE.some(([re]) => re.test(e.name || ''))).map(e => { const b = boxOf(e.mesh); return { e, c: b.getCenter(new THREE.Vector3()), y: b.min.y }; });
  const rowOf = (e, c, y) => { let x = 0, z = 0, n = 0; for (const o of at) { if (o.e === e || Math.abs(o.y - y) > 0.03) continue; const dx = Math.abs(o.c.x - c.x), dz = Math.abs(o.c.z - c.z); if (Math.hypot(dx, dz) > 0.22) continue; x += dx; z += dz; n++; } return !n ? null : x > z * 3 ? 'x' : z > x * 3 ? 'z' : null; };
  for (const e of room.loose || []) { if (!e || !e.mesh || e.remade) continue; await step(); const n = e.name || '';
    let h = HOUSE.find(([re]) => re.test(n)); if (/^a present/.test(n)) h = [null, ['present-1', 'present-2', 'present-3', 'present-4', 'present-5', 'present-6'], { fit: 1 }];
    if (!h) continue; const o = h[2] || {}, L = [].concat(h[1]).filter(id => things.has(id)); if (!L.length) continue;
    const box = boxOf(e.mesh); if (box.isEmpty()) continue; const s0 = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()); let id = L[(seen[h[1]] = (seen[h[1]] ?? -1) + 1) % L.length], k = o.k || 1;
    // (a present: the one whose shape's nearest the old one's, sized to it, no two the same next to each other)
    if (o.fit) { const w = Math.max(s0.x, s0.z), d = Math.min(s0.x, s0.z), hh = s0.y, far = (i) => { const s = things.size(i), a = Math.max(s[0], s[2]), b = Math.min(s[0], s[2]), q = Math.cbrt(w * d * hh / (a * b * s[1])); return Math.abs(Math.log(a * q / w)) + Math.abs(Math.log(b * q / d)) + 0.7 * Math.abs(Math.log(s[1] * q / hh)) + (seen['p' + i] || 0) * 0.5; };
      id = L.slice().sort((a, b) => far(a) - far(b))[0]; seen['p' + id] = (seen['p' + id] || 0) + 1; const s = things.size(id); k = Math.min(w / Math.max(s[0], s[2]), d / Math.min(s[0], s[2]) * 1.04, hh / s[1] * 1.12); presents++; }
    const s = things.size(id), old = e.mesh, long0 = s0.x > s0.z * 1.15 ? 'x' : s0.z > s0.x * 1.15 ? 'z' : null, F = (WHERE[place] || {})[n + '#' + (seen['#' + n] = (seen['#' + n] ?? -1) + 1)] || (WHERE[place] || {})[n] || {};
    let ry = F.ry ?? o.ry ?? openWay(room, c, c.y, box, o.top || o.long || o.fit ? null : rowOf(e, c, box.min.y)); if (F.ry === undefined) { if (ry == null) ry = (out.length * 2.4) % 6.28; const flat = o.long || long0 ? 0 : (((out.length * 7919) % 100) / 100 - 0.5) * 0.3; ry = Math.round(ry / H) * H;
      if (long0 && Math.abs(s[0] - s[2]) > 0.15 * Math.max(s[0], s[2]) && (o.long || o.fit)) { const mine = Math.abs(Math.cos(ry)) > 0.5 ? (s[0] > s[2] ? 'x' : 'z') : (s[0] > s[2] ? 'z' : 'x'); if (mine !== long0) ry += H; } ry += flat; }
    if (F.k) k *= F.k; const how = { ...(k !== 1 ? { k } : {}), ...(o.lie || F.lie ? { turn: [-H, 0, 0] } : {}) }, B = things.build(id, how); if (!B) continue;
    // (its own group stays: whoever has hold of it (a game, a cupboard) still has. The old shapes come out of it and the new go in)
    for (const ch of [...old.children]) old.remove(ch); if (old.isMesh) { old.geometry.dispose(); old.geometry = new THREE.BufferGeometry(); old.layers.mask = 0; }      // (Tewkes Road's are a shape themselves, not a group)
    old.rotation.set(0, ry, 0); if (o.lean || F.rx) { old.rotation.order = 'YXZ'; old.rotation.x = F.rx ?? -0.09; } old.updateMatrixWorld(true);
    const M = new THREE.Group(); for (const q of [...B.children]) M.add(q); old.add(...M.children); const nb = boxOf(old), mid = nb.getCenter(new THREE.Vector3());
    // (its shapes about its own middle, as every loose thing's are; then stood where the old one was)
    old.position.add(_v.set(c.x - mid.x + (F.dx || 0), (o.top ? box.max.y - nb.max.y : box.min.y - nb.min.y) + (F.dy || 0), c.z - mid.z + (F.dz || 0))); old.updateMatrixWorld(true);
    old.traverse(q => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; } }); e.remade = id; if (o.name || F.name) e.name = F.name || o.name; out.push(e); if (!F.dx && !F.dz && !o.still) sets.push({ e, b: boxOf(old), x0: old.position.x, z0: old.position.z, most: o.lean ? 0.16 : o.top ? 0 : 0.07 });
  }
  // (some are bigger than what they've taken the place of: eased apart from their neighbours, along whichever way they're least into each other)
  for (let go = 0; go < 14; go++) { let any = false; for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) { const A = sets[i], B = sets[j]; if (!A.b.intersectsBox(B.b)) continue; const y = Math.min(A.b.max.y, B.b.max.y) - Math.max(A.b.min.y, B.b.min.y); if (y < 0.004 || Math.abs(A.b.min.y - B.b.min.y) > 0.25) continue;
      const x = Math.min(A.b.max.x, B.b.max.x) - Math.max(A.b.min.x, B.b.min.x) + 0.004, z = Math.min(A.b.max.z, B.b.max.z) - Math.max(A.b.min.z, B.b.min.z) + 0.004; if (x < 0.005 || z < 0.005) continue; const ax = x < z ? 'x' : 'z', d = Math.min(x, z) / 2, sg = Math.sign(A.e.mesh.position[ax] - B.e.mesh.position[ax]) || 1;
      for (const [Q, k] of [[A, sg], [B, -sg]]) { const p = Q.e.mesh.position, was = p[ax], o0 = ax === 'x' ? Q.x0 : Q.z0, to = THREE.MathUtils.clamp(was + k * d, o0 - Q.most, o0 + Q.most); if (Math.abs(to - was) < 1e-5) continue; p[ax] = to; Q.b.min[ax] += to - was; Q.b.max[ax] += to - was; Q.e.mesh.updateMatrixWorld(true); any = true; } } if (!any) break; }
  return out;
}
// where one needs telling (found by looking at every one of them in both houses): ry (which way it faces), dx, dy, dz (moved over), k (smaller), lie (on its back)
const WHERE = { sandybay: { 'a garden fork': { dx: 0.24 } }, tewkes: { "Grandad's desk lamp": { ry: Math.PI } } };
