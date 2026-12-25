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
import { addHoldSpecs, holdSpec, holdTransform, sizedBy } from '../hold.js';
import { foodSize } from '../foods.js';
import { FOODS } from '../config.js';

const X = [1, 0, 0], nX = [-1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], nY = [0, -1, 0], nZ = [0, 0, -1];
addHoldSpecs({
  mincepie:   { rest: [0, -0.018, 0.03], fwd: nZ },          // flat, held at its edge, lid up
  pigblanket: { cradle: 0.0155, axis: X, up: Y, at: [0, 0, 0] },
  roastie:    { r: 0.03 },
  turkeyleg:  { axis: nX, up: Z, at: [-0.06, 0, 0], r: 0.011 },  // by the bone, the meat of it up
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

// ---------------- IN YOUR OWN HAND: the same thing, said the way hold.js says it (how it's held, by which part, how thick it is there), worked out the first time you pick
// it up from its own shape: where a mug's handle is, how thick a bottle is where your hand goes, which end of a pan's the handle. null: it wants two hands
const _p = new THREE.Vector3(), _im = new THREE.Matrix4(), _pm = new THREE.Matrix4(), arr = (v) => [v.x, v.y, v.z];
function pointsOf(e) {      // (points all over it, a few thousand at most, from its middle, in its own frame at its real size: its corners, and along its long edges)
  const m = e.mesh, C = e.shape.centre, ws = m.getWorldScale(new THREE.Vector3()), P = []; m.updateMatrixWorld(true); _im.copy(m.matrixWorld).invert(); const L = []; let n = 0;
  m.traverse(o => { if (!o.isMesh || o.isSprite || !o.geometry) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && ((mt.transparent && mt.opacity < 0.6 && !/glass|cup|mug|jug/i.test(e.name || '')) || mt.blending === THREE.AdditiveBlending)) return; const g = o.geometry; L.push(o); n += (g.index ? g.index.count : g.attributes.position.count) / 3; });
  const st = 3 * Math.max(1, Math.ceil(n / 1600)), T = [0, 0, 0]; for (const o of L) { _pm.multiplyMatrices(_im, o.matrixWorld); const a = o.geometry.attributes.position, ix = o.geometry.index, N = ix ? ix.count : a.count;
    for (let i = 0; i + 2 < N; i += st) { for (let k = 0; k < 3; k++) P.push(T[k] = _p.fromBufferAttribute(a, ix ? ix.getX(i + k) : i + k).applyMatrix4(_pm).multiply(ws).sub(C).toArray());
      if (P.length < 9000) for (let k = 0; k < 3; k++) { const A = T[k], B = T[(k + 1) % 3], c = Math.floor(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) / 0.01); for (let q = 1; q < c && c < 200; q++) P.push([0, 1, 2].map(w => A[w] + (B[w] - A[w]) * q / c)); } } }
  return P; }
// lying askew in its own frame (a remote left across the arm of the sofa, a photo leaning back on its stand): how far it's turned about that way (k), going by the smallest box that goes round it
function askew(P, k) { const i = (k + 1) % 3, j = (k + 2) % 3, box = (a) => { const c = Math.cos(a), s = Math.sin(a); let i0 = 9, i1 = -9, j0 = 9, j1 = -9; for (const p of P) { const x = p[i] * c + p[j] * s, y = p[j] * c - p[i] * s; if (x < i0) i0 = x; if (x > i1) i1 = x; if (y < j0) j0 = y; if (y > j1) j1 = y; } return (i1 - i0) * (j1 - j0); };
  let b = 0, m = box(0) * 0.86; for (let d = -44; d < 45; d += 2) { const q = box(d * Math.PI / 180); if (q < m) { m = q; b = d * Math.PI / 180; } } return b; }
const turned = (p, k, a) => { const i = (k + 1) % 3, j = (k + 2) % 3, c = Math.cos(a), s = Math.sin(a), o = [...p]; o[i] = p[i] * c - p[j] * s; o[j] = p[i] * s + p[j] * c; return o; };
// which way's up on what's printed on top of it (a magazine, a board), in its own frame. null: nothing is
function printUp(e) { const u = e.shape.up, su = e.shape.upSign, w = [0, 0, 0]; let any = false; _im.copy(e.mesh.matrixWorld).invert();
  e.mesh.traverse(o => { const g = o.geometry, at = o.isMesh && g && g.attributes, mt = Array.isArray(o.material) ? null : o.material; if (!at || !mt || !mt.map || !at.uv || !at.normal) return; _pm.multiplyMatrices(_im, o.matrixWorld); const L = []; for (let i = 0; i < Math.min(at.position.count, 400); i++) { if (_p.fromBufferAttribute(at.normal, i).transformDirection(_pm).getComponent(u) * su < 0.7) continue; L.push([at.uv.getY(i), ..._p.fromBufferAttribute(at.position, i).applyMatrix4(_pm).toArray()]); }
    if (L.length < 3) return; const M = [0, 1, 2, 3].map(k => L.reduce((q, v) => q + v[k], 0) / L.length); for (const v of L) for (let k = 0; k < 3; k++) w[k] += (v[0] - M[0]) * (v[k + 1] - M[k + 1]); any = true; }); return any ? w : null; }
// how thick it is between two heights along one of its ways: its middle there, and half its width each way
function cut(P, k, a, b) { const lo = [9, 9, 9], hi = [-9, -9, -9]; let n = 0; for (const p of P) if (p[k] >= a && p[k] <= b) { n++; for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } } return n < 3 ? null : { c: lo.map((v, i) => (v + hi[i]) / 2), h: lo.map((v, i) => (hi[i] - v) / 2) }; }
export function mineOf(e) {
  const sh = e.shape, g = e.grip, name = (e.name || '').toLowerCase(); if (!sh || !g || g.two || !g.type) return null;
  const u = sh.up, su = sh.upSign, D = arr(sh.size), mid = [0, 0, 0], lean = sh.thin !== u && g.type === 'edge'; let P = pointsOf(e), k0 = u, on = P; if (lean) { k0 = [0, 1, 2].find(q => q !== u && q !== sh.thin); on = P.filter(p => Math.abs(p[k0]) > D[k0] / 2 - 0.012); if (on.length < 8) on = P; }      // (a photo: going by its two side edges, not its stand)
  const a0 = /shoe|trainer|boot|slipper|ugg/.test(name) ? 0 : askew(on, k0); if (a0 || lean) { P = P.map(p => turned(p, k0, -a0)); on = lean && on.length < P.length ? P.filter(p => Math.abs(p[k0]) > D[k0] / 2 - 0.012) : P; for (let k = 0; k < 3; k++) { let lo = 9, hi = -9; for (const p of on) { if (p[k] < lo) lo = p[k]; if (p[k] > hi) hi = p[k]; } D[k] = hi - lo; mid[k] = (lo + hi) / 2; } for (const p of P) for (let k = 0; k < 3; k++) p[k] -= mid[k]; }
  const s = wayOf(e, sh, g, name, D, P, u, su, printUp(e), (w) => turned(w, k0, -a0)); if (!s) return null;
  for (const k of ['axis', 'up', 'out', 'front', 'fwd', 'pinch', 'in', 'back']) if (Array.isArray(s[k])) s[k] = turned(s[k], k0, a0); s.at = turned((s.at || [0, 0, 0]).map((v, k) => v + mid[k]), k0, a0).map((v, k) => v + sh.centre.getComponent(k)); return s;
}
// (D: how big it is, P: its points, both square on and from its middle)
function wayOf(e, sh, g, name, D, P, u, su, print, sq) {
  const [i, j] = [0, 1, 2].filter(q => q !== u), l = D[i] >= D[j] ? i : j, s = l === i ? j : i, H = D[u] / 2, big = Math.max(...D), small = Math.min(...D);
  const way = (k, m = 1) => { const a = [0, 0, 0]; a[k] = m; return a; }, U = way(u, su), dn = way(u, -su), at = (o) => { const a = [0, 0, 0]; for (const [k, v] of o) a[k] += v; return a; }, C = [0, 0, 0], clamp = THREE.MathUtils.clamp;
  const W = print && sq(print), tl = W && Math.abs(W[l]) > Math.abs(W[s]), top = W ? Math.sign(W[tl ? l : s]) || 1 : 1;      // (what's printed on it, the right way up to you)
  // round it, stood up: there, or wherever it's cut at that height
  const round = (y, r0) => { const c = cut(P, u, y - 0.02, y + 0.02) || { c: [0, 0, 0], h: D.map(v => v / 2) }; return { axis: dn, up: way(s), at: at([[l, c.c[l]], [s, c.c[s]], [u, y]]), r: clamp(r0 || Math.min(c.h[l], c.h[s]), 0.004, 0.07) }; };
  // which end along that way is the thin one (the handle): 1 or -1
  const thin = (k) => { const o = [0, 1, 2].filter(q => q !== k), q = D[k] / 2, A = cut(P, k, q * 0.55, q), B = cut(P, k, -q, -q * 0.55), w = (c) => (c ? c.h[o[0]] * c.h[o[1]] + 0.02 * (c.h[o[0]] + c.h[o[1]]) : 9); return w(A) <= w(B) ? 1 : -1; };
  const rod = (k, e1, back, more) => { const y = e1 * Math.max(0, D[k] / 2 - back), c = cut(P, k, y - 0.012, y + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }, o = [0, 1, 2].filter(q => q !== k); return { axis: way(k, e1), up: k === u ? way(s) : U, at: at([[o[0], c.c[o[0]]], [o[1], c.c[o[1]]], [k, y]]), r: clamp(Math.min(c.h[o[0]], c.h[o[1]]), 0.004, 0.03), ...more }; };
  // flat: by the edge nearest you. Stood up: by the edge at the side, its front to you
  const flat = (tk) => { const f = tl ? l : s, q = D[f] / 2, c = cut(P, f, top > 0 ? -q : q - Math.min(0.03, D[f] * 0.25), top > 0 ? -q + Math.min(0.03, D[f] * 0.25) : q) || { c: [0, 0, 0], h: D.map(v => v / 2) }; if (!tk && c.h[u] > 0.014) return { palm: 1, up: U, fwd: way(f, top), at: at([[f, -top * Math.max(0, q - 0.075)], [u, c.c[u] - su * c.h[u]]]) };      // (too thick to get your thumb over: a big book)
    return { under: 1, up: U, fwd: way(f, top), at: at([[f, -top * q], [u, c.c[u] - su * c.h[u]]]), t: tk || Math.max(0.004, c.h[u] * 2) }; };
  const stood = (tk) => { const f = sh.thin, F = way(f, sh.front || 1), k = [0, 1, 2].find(q => q !== f && q !== u), t = Math.min(tk || 0.026, D[f]), side = new THREE.Vector3(...U).cross(new THREE.Vector3(...F)); return { card: t, up: U, front: F, at: at([[k, side.getComponent(k) * D[k] / 2], [f, (sh.front || 1) * (D[f] / 2 - t / 2)], [u, -su * Math.min(0.06, H * 0.2)]]) }; };
  const palm = () => ({ palm: 1, up: U, fwd: way(s), at: at([[u, -su * H]]) }), edge = (tk) => (sh.thin === u ? flat(tk) : stood(tk));
  const scissors = () => { const m = thin(l); return { under: 1, up: U, fwd: way(l, m), at: at([[l, -m * D[l] / 2], [u, -su * H]]), t: D[u] }; };      // (by the handles, the blades ahead)
  // the handle on its side: whichever end sticks out thin, and not up at the top of it (that's flowers). If both do, the thinner; or (a kettle) the taller: the other's its spout
  const ear = (tall) => { let b = null; for (const m of [1, -1]) { const q = D[l] / 2, c = cut(P, l, m > 0 ? q - 0.006 : -q, m > 0 ? q : -q + 0.006); if (c && c.h[s] < D[s] * 0.28 && Math.abs(c.c[u]) < D[u] * 0.3 && (!b || (tall ? c.h[u] > b.c.h[u] : c.h[s] < b.c.h[s]))) b = { m, c, q }; } return b; };
  switch (g.type) {
    case 'hanger': return { hang: 1, axis: way(l), up: U, at: at([[u, su * (H - 0.02)]]), r: 0.008 };
    case 'shaft': if (/spirit/.test(name)) return { hang: 1, axis: way(l), up: U, at: C, r: clamp(H, 0.012, 0.024) }; { const k = D.indexOf(big), e1 = k === u ? -su : thin(k), y = -e1 * big * 0.1, c = cut(P, k, y - 0.03, y + 0.03) || { c: [0, 0, 0], h: [0.02, 0.02, 0.02] }, o = [0, 1, 2].filter(q => q !== k); return { axis: way(k, e1), up: way(o[0]), at: at([[k, y], [o[0], c.c[o[0]]], [o[1], c.c[o[1]]]]), r: clamp(Math.min(c.h[o[0]], c.h[o[1]]), 0.006, 0.03) }; }
    case 'edge': return /scissors/.test(name) ? scissors() : edge();
    case 'squeeze': return edge(Math.min(0.05, D[sh.thin] * 0.7));
    case 'flat': return /plate|tray/.test(name) ? flat() : palm();
    case 'pinch': if (small > 0.05) return { r: small / 2, up: U, fwd: way(l), at: C }; { const k = D.indexOf(small); return { tips: clamp(small / 2, 0.003, 0.027), pinch: way(k), up: k === u ? way(l) : U, at: C }; }
    case 'handle': {
      if (/shoe|trainer|boot|slipper|ugg/.test(name)) { const t = (m) => { let y = -9; for (const p of P) if (p[l] * m > D[l] * 0.25) y = Math.max(y, p[u] * su); return y; }, m = t(1) >= t(-1) ? 1 : -1; return { hang: 1, axis: way(s), up: U, at: at([[l, m * D[l] * 0.42], [u, su * (Math.max(t(1), t(-1)) - 0.012)]]), r: 0.007 }; }
      if (/\bpan\b|saucepan|torch/.test(name) && l !== u) return rod(l, thin(l), 0.06, { tool: 1 });
      if (/clamp/.test(name)) return edge();
      if (/drill|hairdryer/.test(name)) { const y = -su * D[u] * 0.08, c = cut(P, u, y - 0.012, y + 0.012); if (c) return { axis: dn, up: way(l, Math.sign(c.c[l]) || 1), at: at([[l, c.c[l]], [s, c.c[s]], [u, y]]), r: clamp(/drill/.test(name) ? Math.max(c.h[l], c.h[s]) : Math.min(c.h[l], c.h[s]), 0.01, 0.045) }; }      // (by the handle, the end of it that blows (or drills) out ahead)
      if (/kettle/.test(name)) { const E = ear(true); if (E) { const r = E.c.h[s]; let y = -9; for (const p of P) if (p[l] * E.m > E.q - 0.004) y = Math.max(y, p[u] * su); return r < 0.017 ? { axis: dn, up: way(l, E.m), at: at([[l, E.m * (E.q - 0.008)], [s, E.c.c[s]], [u, E.c.c[u]]]), r: clamp(r, 0.0058, 0.014), on: 0.002 } : { hang: 1, back: way(l, E.m), up: U, at: at([[l, E.m * (E.q - 0.014)], [s, E.c.c[s]], [u, su * (y - 0.012)]]), r: 0.014 }; } }      // (a broad handle: over the top of it)
      if (/hammer/.test(name)) { const k = D.indexOf(big); return rod(k, thin(k), Math.min(0.07, big * 0.3)); }
      const c = cut(P, u, su > 0 ? H - 0.012 : -H, su > 0 ? H : -H + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }, k = c.h[l] >= c.h[s] ? l : s; return { hang: 1, axis: way(k), up: U, at: at([[l, c.c[l]], [s, c.c[s]], [u, su * (H - 0.007)]]), r: 0.008 }; }
    case 'wrap': {
      if (D[l] - D[s] > 0.012 && D[s] < 0.13) { const E = ear(), gap = D[l] - D[s]; if (E) { if (gap >= 0.017) return { axis: dn, up: way(l, E.m), at: at([[l, E.m * (E.q - 0.006)], [s, E.c.c[s]], [u, E.c.c[u]]]), r: 0.0058, on: gap < 0.026 ? 0.006 : 0.002 }; return { axis: dn, out: way(l, E.m), at: at([[l, -E.m * gap / 2]]), r: clamp(D[s] / 2, 0.012, 0.07) }; } }
      const t = round(D[u] > 0.15 ? su * -H * 0.25 : 0); return t.r > 0.058 && D[u] < 0.12 ? palm() : t; }
    case 'palm': if (/tape measure/.test(name)) { const m = -thin(l), q = D[l] / 2, c = cut(P, l, m > 0 ? q - 0.05 : -q, m > 0 ? q : -q + 0.05); return { palm: 1, up: U, fwd: way(l, -m), at: at([[l, m * (q - 0.037)], [s, c ? c.c[s] : 0], [u, -su * H]]) }; }
      if (/phone/.test(name) && D[u] < 0.03) { const m = tl ? top : 1, side = new THREE.Vector3(...way(l, m)).cross(new THREE.Vector3(...U)); return { card: D[u], up: way(l, m), front: U, at: at([[s, side.getComponent(s) * D[s] / 2], [l, -m * D[l] * 0.12]]) }; }      // (its screen to you)
      if (/remote|controller/.test(name) && D[u] < 0.05) return { lay: D[s], t: D[u], axis: way(l), up: U, at: at([[l, D[l] * 0.12]]) }; if (D[s] > 0.075 && D[u] > 0.05) return palm(); if (D[s] > 0.05) return edge(); return rod(l, thin(l), Math.min(0.06, D[l] * 0.32), { tool: 1 });
    default: if (small > 0.11) { const t = D[u] > 0.2 ? round(-su * H * 0.25) : null; return t && t.r < 0.056 ? t : palm(); } if (D[u] < 0.055) return D[s] > 0.05 ? flat() : rod(l, thin(l), D[l] * 0.35, { tool: 1 }); if (D[s] < 0.11) return round(D[u] > 0.15 ? su * -H * 0.25 : 0, clamp(D[s] / 2, 0.01, 0.06)); return palm();
  }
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
// any food with no grip of its own gets one from what it is (a drink: wrapped round, upright; small: pinched; else in the palm)
export function ensureHoldSpec(type) {
  if (holdSpec(type)) return; const d = FOODS[type] || {}, r = d.radius || 0.03;
  addHoldSpecs({ [type]: d.drink || d.vessel ? { axis: nY, up: Z, at: [0, 0, 0], r: Math.min(0.04, r) } : r < 0.03 ? { rest: [0, -r * 0.5, 0], fwd: X } : { r: Math.min(0.045, r) } });
}
// (how a hand holds that: the fingers, the thumb and the hand's own turn, from hold.js)
export function foodPose(type) { ensureHoldSpec(type); return holdTransform(type, 'right').pose; }
sizedBy(foodSize);
