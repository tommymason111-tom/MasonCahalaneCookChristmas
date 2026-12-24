// GRIPS: how things sit in a hand, so the fingers go round them instead of the thing floating beside the hand.
// Grip space is the hand's (hold.js / hands.js): the fist wraps the grip's Z axis, the palm faces -X, the fingers curl
// from the knuckles (-Y) round to -X, the wrist is up at +Y; something sat on top of the fist has its "up" along -Z
// (the thumb side) and its front along -Y (the way the knuckles face).
//   wrap:  round it (a mug, a can, a glass, a bottle, a vase): the fingers close to its radius
//   rest:  sat on the thumb and fingers, the right way up (a mince pie, a photo frame by its bottom edge, a book, a plate)
//   two:   too big for one hand (a chair, a stool, a lamp, a big present): held in front with both arms
// The Christmas food gets its entries in hold.js (addHoldSpecs); anything else (room.loose props) gets one worked out from
// its own shape: its size along each of its axes, which way was up where it stood, and which side of a picture is the front.
// (The family's hands can use gripFor() too: it only needs the shape.)
import * as THREE from 'three';
import { addHoldSpecs, holdSpec, holdTransform } from '../hold.js';
import { FOODS } from '../config.js';

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], nY = [0, -1, 0], nZ = [0, 0, -1];
addHoldSpecs({
  mincepie:   { rest: [0, -0.018, 0.03], fwd: nZ },          // flat, held at its edge, lid up
  pigblanket: { rest: [0, -0.015, 0], fwd: X },
  roastie:    { r: 0.03 },
  turkeyleg:  { axis: X, up: Y, at: [-0.06, 0, 0], r: 0.011 },  // by the bone
  pudding:    { rest: [0, -0.06, 0], fwd: nZ },              // sat on the flat of the hand, holly up
  qstreet:    { rest: [0, -0.012, 0], fwd: X },              // pinched, twists either side
  celebration:{ rest: [0, -0.012, 0], fwd: X },
  selectbox:  { rest: [0, -0.0444, 0.05], fwd: nZ },         // a tub of Heroes, sat on the flat of the hand, the name towards you
  cracker:    { axis: X, up: Y, at: [0.04, 0, 0], r: 0.017 },// round one end, ready to pull
  prosecco:   { axis: nY, up: Z, at: [0, -0.03, 0], r: 0.008 },   // by the stem
  baileys:    { axis: nY, up: Z, at: [0, 0, 0], r: 0.034 },
  sherry:     { axis: nY, up: Z, at: [0, -0.02, 0], r: 0.007 },
  cokezero:   { axis: nY, up: Z, at: [0, 0, 0], r: 0.033 },      // the drinks fridge: a can, two bottles
  beercan:    { axis: nY, up: Z, at: [0, 0, 0], r: 0.033 },
  j20:        { axis: nY, up: Z, at: [0, -0.02, 0], r: 0.028 },
  lemonade:   { axis: nY, up: Z, at: [0, -0.03, 0], r: 0.034 },
});

// the fist's hole at each curl (hold.js FIST): curl, centre x, centre y, inner radius
const FIST = [[0.40, -0.0317, -0.0126, 0.0424], [0.50, -0.0209, -0.0113, 0.0323], [0.60, -0.0141, -0.0100, 0.0259], [0.70, -0.0086, -0.0096, 0.0210], [0.85, -0.0031, -0.0086, 0.0162]];
const ZC = 0.038, REST_AT = new THREE.Vector3(-0.012, -0.03, -0.022);
const _m = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();

// the item's own frame, given two of its local directions: q takes item -> grip
export function frameQ(itemA, gripA, itemB, gripB) {
  const ia = itemA.clone().normalize(), ib = itemB.clone().addScaledVector(ia, -itemB.dot(ia)).normalize(), ic = new THREE.Vector3().crossVectors(ia, ib);
  const ga = gripA.clone().normalize(), gb = gripB.clone().addScaledVector(ga, -gripB.dot(ga)).normalize(), gc = new THREE.Vector3().crossVectors(ga, gb);
  const Mi = new THREE.Matrix4().makeBasis(ia, ib, ic), Mg = new THREE.Matrix4().makeBasis(ga, gb, gc);
  return new THREE.Quaternion().setFromRotationMatrix(Mg.multiply(Mi.invert()));
}
// wrap round an axis (item-local), r its radius there, at the point that sits mid-fist
export function wrapGrip(axis, up, at, r) {
  let i = 0; while (i < FIST.length - 2 && FIST[i + 1][3] > r) i++;
  const A = FIST[i], B = FIST[i + 1], t = THREE.MathUtils.clamp((A[3] - r) / (A[3] - B[3]), 0, 1);
  const curl = A[0] + (B[0] - A[0]) * t, cx = A[1] + (B[1] - A[1]) * t, cy = A[2] + (B[2] - A[2]) * t;
  const q = frameQ(axis, new THREE.Vector3(0, 0, 1), up, new THREE.Vector3(0, 1, 0));
  const p = new THREE.Vector3(cx, cy, ZC).sub(at.clone().applyQuaternion(q));
  return { p, q, curl };
}
// sat on top of the fist: `bottom` (item-local) on the hand, `up` the item's up, `fwd` the item's side that faces away from you
export function restGrip(bottom, up, fwd, curl = 0.85) {
  const q = frameQ(up, new THREE.Vector3(0, 0, -1), fwd, new THREE.Vector3(0, -1, 0));
  const p = REST_AT.clone().sub(bottom.clone().applyQuaternion(q));
  return { p, q, curl };
}

const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const NAMES = { cup: /mug|cup|glass|tumbler|can\b|bottle|vase|candle|jar|tin\b|flask|pot\b|shampoo|conditioner|radox|bubble bath|body wash|olay|head & shoulders|liquid|carton|milk|juice/i,
  flat: /plate|tray|board|book|magazine|card|coaster|frame|photo|picture|radio times|paper|leaflet/i,
  slim: /remote|phone|pen\b|spoon|knife|fork\b|brush|comb|controller|tape measure/i,
  hanging: /coat|\bmac\b|fleece|jacket|anorak|dressing gown/i,
  shoes: /shoe|trainer|boot|slipper|ugg/i,
  handle: /kettle|toolbox|bucket|bag\b|handbag|basket|pan\b|drill|hairdryer|iron\b|clamp|torch|watering can|hammer|spirit level/i,
  onPalm: /cake|plate|tray|turkey|bowl|tub of|tin of|pie dish|biscuit tin/i,
  tiny: /chocolate (coin|star|snowman|bell|santa)|coin|reel|button|bauble|sweet\b|cracker hat/i,
  parcel: /present|parcel|gift|box of/i };
// (the long tools are matched by name in gripFor: one hand round the shaft)
// A grip for each thing, from what it's called and its shape (where it stood: its size along its own axes, which way was up).
// Every result carries `type` (its kind of grip) and `pose` (the hand's shape, POSES). Two-handed: { two: true }.
export function gripFor(e) {
  const sh = e.shape, L = sh.size, C = sh.centre, name = e.name || '';
  const big = Math.max(L.x, L.y, L.z), mass = e.mass || 0.3;
  const u = sh.up, U = AX[u].clone().multiplyScalar(sh.upSign), hU = [L.x, L.y, L.z][u] / 2;
  const others = [0, 1, 2].filter(i => i !== u), oa = others.map(i => [L.x, L.y, L.z][i]);
  const foot = Math.max(...oa), footMin = Math.min(...oa), height = hU * 2;
  const bottom = C.clone().addScaledVector(U, -hU), top = C.clone().addScaledVector(U, hU);
  const longH = AX[oa[0] >= oa[1] ? others[0] : others[1]].clone(), shortH = AX[oa[0] >= oa[1] ? others[1] : others[0]].clone();
  const T = (g, type, pose) => ({ ...g, type, pose });
  // a coat: by the hanger / the collar at its top, hanging down from your hand (one hand, however long it is)
  if (NAMES.hanging.test(name) && big > 0.4 && mass < 3) return T(wrapGrip(longH, U, top.clone().addScaledVector(U, -0.03), 0.012), 'hanger', POSES.handle);
  // a long tool (a spade, a rake, a broom, a spirit level, an umbrella): one hand round its shaft, a little above the middle
  if (/spade|rake|garden fork|broom|mop\b|spirit level|umbrella|walking stick|crutch/i.test(name) && mass < 3) { const ax = [L.x, L.y, L.z].indexOf(big), A = AX[ax].clone(), perp = AX[(ax + 1) % 3].clone(); return T(wrapGrip(A.clone().negate(), perp, C.clone().addScaledVector(A, big * 0.12), 0.016), 'shaft', POSES.handle); }
  // shoes: by the heels (a pair too), hanging from the hand
  if (NAMES.shoes.test(name)) return T(wrapGrip(longH, U, top.clone().addScaledVector(longH, -foot * 0.35), 0.02), 'handle', POSES.handle);
  if (e.kind === 'furniture' || mass > 2.5 || big > 0.55 || (big > 0.42 && !NAMES.handle.test(name)) || (e.kind === 'soft' && big > 0.26) || (NAMES.parcel.test(name) && big >= 0.25)) return { two: true, curl: 0.55, type: e.kind === 'soft' ? 'hug' : 'carry', pose: e.kind === 'soft' ? POSES.squeeze : POSES.carry };      // (a big cushion's hugged; a chair, a big present carried in both arms)
  // a picture: by its bottom edge, upright, the photo facing you
  if (e.kind === 'picture' || /photo|frame|picture/i.test(name)) {
    const Fn = AX[sh.thin].clone().multiplyScalar(sh.front || 1);       // the front's normal (towards whoever's looking)
    return T(restGrip(bottom, U, Fn.clone().negate(), 0.85), 'edge', POSES.edge);
  }
  // tiny things (a chocolate off the tree, a cotton reel): between finger and thumb
  if (NAMES.tiny.test(name) || big < 0.075) return T(restGrip(bottom, U, longH, 0.85), 'pinch', POSES.pinch);
  // shoes: by the heel; a handle (a kettle, a drill, a hairdryer, a bag): a fist round it, the thing below
  if (NAMES.handle.test(name)) return T(wrapGrip(longH, U, top.clone().addScaledVector(U, 0.02), 0.016), 'handle', POSES.handle);      // (the fist just above its top, round the handle: the body hangs below it, the fingers never in it)
  if (e.kind === 'soft') return T(restGrip(bottom, U, longH, 0.6), 'squeeze', POSES.squeeze);      // (squeezed)
  // on the flat of the hand, from underneath: a slice of cake, a fruit bowl, a tub of sweets, the turkey under foil
  if (NAMES.onPalm.test(name) && foot > 0.1) return T(restGrip(bottom, U, longH, 0.1), 'flat', POSES.flat);
  // round it: a mug, a glass, a tin, a bottle (or anything taller than it's wide and slim enough to get a hand round)
  if ((NAMES.cup.test(name) || height >= foot * 0.8) && footMin <= 0.11) { const g = wrapGrip(U.clone().negate(), shortH, C, THREE.MathUtils.clamp(footMin / 2, 0.012, 0.045)); return T(g, 'wrap', withCurl(POSES.wrap, g.curl)); }
  // slim things lying along the palm, fingers round and the thumb on top (a remote, a phone, a tape measure)
  if (NAMES.slim.test(name) || foot >= 2.4 * footMin) { const r = THREE.MathUtils.clamp(Math.min(footMin, height) / 2, 0.01, 0.03), g = wrapGrip(longH, U, C.clone().addScaledVector(longH, -foot * 0.12), r); return T(g, 'palm', { ...withCurl(POSES.wrap, g.curl), thumb: 0.35 }); }      // (in the palm, the fingers round it, the thumb along the top)
  // flat things (a book, a magazine, a board, a card): by the near edge, thumb on top, fingers underneath
  if (NAMES.flat.test(name) || height < 0.3 * footMin) return T(restGrip(bottom.clone().addScaledVector(shortH, footMin * 0.3), U, shortH.clone().negate(), 0.8), /plate|tray/i.test(name) ? 'flat' : 'edge', /plate|tray/i.test(name) ? POSES.flat : POSES.edge);
  // the rest: small ones pinched, bigger ones held round
  return T(restGrip(bottom, U, longH, big < 0.1 ? 0.85 : 0.65), big < 0.1 ? 'pinch' : 'hold', big < 0.1 ? POSES.pinch : withCurl(POSES.wrap, 0.55));
}

// the solid part of a prop's box (world): its meshes, not a glow sprite or a light's halo round a candle
const _sb = new THREE.Box3();
export function solidBox(obj, out) {
  out.makeEmpty(); obj.updateMatrixWorld(true);
  obj.traverse(o => { if (!o.isMesh || o.isSprite || !o.geometry) return; const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m && ((m.transparent && m.opacity < 0.6) || m.blending === THREE.AdditiveBlending)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _sb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); out.union(_sb); });
  if (out.isEmpty()) out.setFromObject(obj);
  return out;
}

// the shape of a prop, worked out where it stands: its size and centre in its own frame, which axis was up, its thinnest
// axis, and (a picture) which side is the front: the side with the photo on it, or else the side away from the wall
export function shapeOf(e, room) {
  const m = e.mesh; m.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(m.matrixWorld).invert(), lb = new THREE.Box3(), mm = new THREE.Matrix4(), photo = new THREE.Box3(), photoN = new THREE.Vector3();
  m.traverse(o => { if (!o.isMesh || !o.geometry) return; { const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && ((mt.transparent && mt.opacity < 0.6) || mt.blending === THREE.AdditiveBlending)) return; } if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(mm.multiplyMatrices(inv, o.matrixWorld)); lb.union(bb);
    mm.multiplyMatrices(inv, o.matrixWorld);
    if (!Array.isArray(o.material)) { if (o.material && o.material.map) { photo.union(bb); const nA = o.geometry.attributes.normal; if (nA) photoN.add(new THREE.Vector3().fromBufferAttribute(nA, 0).transformDirection(mm)); } return; }
    // (a box with a photo on one face: the faces whose material has a picture on it)
    const pos = o.geometry.attributes.position, idx = o.geometry.index, v = new THREE.Vector3();
    for (const gr of o.geometry.groups) { const mat = o.material[gr.materialIndex]; if (!mat || !mat.map) continue;
      for (let i = gr.start; i < gr.start + gr.count; i++) { v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mm); photo.expandByPoint(v); } } });
  const ws = m.getWorldScale(new THREE.Vector3()), size = lb.getSize(new THREE.Vector3()).multiply(ws), centre = lb.getCenter(new THREE.Vector3()).multiply(ws);      // (in the prop's own frame, at its size in the world)
  // up: the local axis closest to the world's up where it stood
  const q = m.getWorldQuaternion(new THREE.Quaternion()); let up = 1, upSign = 1, bd = -1;
  AX.forEach((a, i) => { const d = _a.copy(a).applyQuaternion(q).y; if (Math.abs(d) > bd) { bd = Math.abs(d); up = i; upSign = Math.sign(d) || 1; } });
  const dims = [size.x, size.y, size.z]; let thin = [0, 1, 2].filter(i => i !== up).sort((a, b) => dims[a] - dims[b])[0]; if (dims[up] < dims[thin] * 0.5 && !(e.kind === 'picture')) thin = up;
  let front = 1;
  let known = false;
  if (photoN.lengthSq() > 1e-6 && Math.abs(photoN.getComponent(thin)) > 0.5 * photoN.length()) { front = Math.sign(photoN.getComponent(thin)); known = true; }      // (the way the photo itself faces)
  if (!known && !photo.isEmpty()) { const pc = photo.getCenter(new THREE.Vector3()).multiply(ws), d = pc.getComponent(thin) - centre.getComponent(thin); if (Math.abs(d) > 1e-4) { front = Math.sign(d); known = true; } }
  if (!known && room) { const wc = new THREE.Vector3(), n = AX[thin].clone().applyQuaternion(q); new THREE.Box3().setFromObject(m).getCenter(wc);
    const inWall = (s) => { const p = wc.clone().addScaledVector(n, s * 0.12); return (room.blockers || []).some(b => !b.soft && (b.y1 ?? 0) > 1.5 && p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1); };
    if (inWall(1) && !inWall(-1)) front = -1; }
  return { size, centre, up, upSign, thin, front };
}

// ---------------- HAND POSES: how far each finger (and the thumb) closes, per kind of grip ----------------
// 0 = straight, 1 = fully curled (hands.js bends each finger at its three knuckles). Every grip has its own shape:
export const POSES = {
  open:    { thumb: 0.15, index: 0.1, middle: 0.15, ring: 0.2, pinky: 0.25 },     // nothing held: relaxed
  wrap:    { thumb: 0.75, index: 0.6, middle: 0.62, ring: 0.64, pinky: 0.68 },    // round a mug / can / bottle (closed to its radius)
  stem:    { thumb: 0.8, index: 0.78, middle: 0.72, ring: 0.98, pinky: 1.0 },     // a flute by the stem: thumb and two fingers, the rest tucked under
  edge:    { thumb: 0.72, index: 0.12, middle: 0.12, ring: 0.16, pinky: 0.2 },    // a frame / board / book: thumb in front, fingers flat behind
  flat:    { thumb: 0.05, index: 0.0, middle: 0.0, ring: 0.02, pinky: 0.05 },     // a plate / tray on the flat of the hand
  pinch:   { thumb: 0.82, index: 0.85, middle: 0.35, ring: 0.3, pinky: 0.3 },     // a sweet, a mince pie: thumb and finger tips together
  squeeze: { thumb: 0.5, index: 0.5, middle: 0.55, ring: 0.55, pinky: 0.55 },     // a cushion: fingers sunk in
  handle:  { thumb: 0.85, index: 0.88, middle: 0.9, ring: 0.9, pinky: 0.9 },      // a kettle / toolbox handle, a turkey leg's bone
  fist:    { thumb: 0.95, index: 1.0, middle: 1.0, ring: 1.0, pinky: 1.0 },       // a collar
  carry:   { thumb: 0.45, index: 0.55, middle: 0.58, ring: 0.6, pinky: 0.62 },    // both hands round the sides of something big
  palm:    { thumb: 0.35, index: 0.48, middle: 0.52, ring: 0.56, pinky: 0.6 },    // a remote / phone along the palm, thumb on top
};
const withCurl = (pose, c) => { const o = {}; for (const k in pose) o[k] = k === 'thumb' ? pose[k] : Math.min(1, Math.max(0.55, pose[k] + (c - 0.62) + 0.12)); return o; };      // (never less than well curled: it's round something)
// the pose for a loose prop's grip (set by gripFor) or a piece of food (from its hold spec)
export function poseOf(grip) { if (!grip) return POSES.open; return grip.pose || POSES.open; }
const foodPoses = {};
// any food with no grip of its own gets one from what it is (a drink: wrapped round, upright; small: pinched; else in the palm)
export function ensureHoldSpec(type) {
  if (holdSpec(type)) return; const d = FOODS[type] || {}, r = d.radius || 0.03;
  addHoldSpecs({ [type]: d.drink || d.vessel ? { axis: nY, up: Z, at: [0, 0, 0], r: Math.min(0.04, r) } : r < 0.03 ? { rest: [0, -r * 0.5, 0], fwd: X } : { r: Math.min(0.045, r) } });
}
export function foodPose(type) {
  if (foodPoses[type]) return foodPoses[type];
  ensureHoldSpec(type);
  const s = holdSpec(type) || { r: 0.03 }, ht = holdTransform(type, 'right');
  let p; const big = ((FOODS[type] || {}).radius || 0.03) >= 0.055 && !s.axis;
  if (big) p = POSES.flat;      // (a pudding, a selection box: sat on the flat of the hand, underneath)
  else if (s.rest) p = (s.rest[1] > -0.016 ? POSES.pinch : POSES.edge);      // flat food: pinched if it's thin, else on the thumb and fingers
  else if (s.axis && (s.r || 0.03) < 0.012) p = /chicken|turkey/.test(type) ? POSES.handle : POSES.stem;   // a stem, a bone
  else p = withCurl(POSES.wrap, ht.curl);
  return (foodPoses[type] = p);
}
