// THE GUNS THEMSELVES (dream/guns.js has what they do): their shapes, made by tools/things/guns.py and kept in a pack of their own
// (assets/things/guns.*) that's only fetched once a car's been stolen; which bits of each one move and how; and how a hand holds them.
//
//   await load(renderer, breathe)   fetch and unpack them; breathe(): awaited between slices
//   make(id)       one of them, all its parts: { id, root, parts, trig, slide, hammer, ..., rest(), pose() }. Its own space, in metres: the barrel along
//                  -Z, up +Y, right +X, and nought in the middle of the fist round its grip
//   far(id, n)     [shape, material] of the whole thing in about n triangles, for one lying in the park, or in a policeman's hand
//   handOn(root, side, gun)   a drawn hand (hands.js) put exactly on it, wherever the real one is;   poseOf(id, side, pull) its fingers;   finger(hand, side, id)   its thumb laid along the side
import * as THREE from 'three';
import { redHot } from './guns_alive.js';
import { kept } from './guns_thin.js';
import * as things from '../../things.js';
import { fist } from '../wheel.js';

export const IDS = ['pistol', 'shotgun', 'ak', 'rpg', 'mini', 'ray'], NAMES = { pistol: 'PISTOL', shotgun: 'SHOTGUN', ak: 'AK-47', rpg: 'ROCKET LAUNCHER', minigun: 'MINIGUN', raygun: 'RAY GUN' };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MM = 0.001, rad = Math.PI / 180;
// (everybody else calls the last two by their whole names)
export const inner = (id) => id === 'minigun' ? 'mini' : id === 'raygun' ? 'ray' : id, outer = (id) => id === 'mini' ? 'minigun' : id === 'ray' ? 'raygun' : id;

// Where its bits are, in millimetres: forward of the grip, up, and out to the right (as tools/things/guns.py has them)
const at = (f, up, right = 0) => V(right * MM, up * MM, -f * MM);
export const SPEC = {
  pistol: { parts: ['slide', 'hammer', 'trig'], muzzle: at(162, 73), eject: at(56, 84, 12), sight: at(-34, 95), trig: at(44, 46), bore: 73 },
  shotgun: { parts: ['pump', 'bolt', 'trig'], muzzle: at(568, 80), eject: at(132, 80, 20), sight: at(0, 103), trig: at(46, 41), bore: 80 },
  ak: { parts: ['bolt', 'mag', 'sel', 'trig'], muzzle: at(552, 92), eject: at(140, 100, 20), sight: at(200, 134), trig: at(45, 56), bore: 92 },
  rpg: { parts: ['rocket', 'fins', 'trig', 'hammer'], muzzle: at(300, 112), back: at(-440, 112), sight: at(70, 172), trig: at(44, 54), bore: 112 },
  mini: { parts: ['barrels', 'belt', 'trig'], muzzle: at(744, 69), eject: at(150, 30, 52), sight: at(120, 170), trig: at(45, 53), bore: 40 },
  ray: { parts: ['ring1', 'ring2', 'ring3', 'trig'], muzzle: at(278, 92), sight: at(6, 138), trig: at(44, 64), bore: 92 },
};

// HOW IT'S HELD. For each hand: the way its fist's axis runs along the thing (towards the little finger), the way its knuckles point, and where the
// middle of the fist goes. (wheel.js has the fist's own shape, measured.) curl: how far each finger's bent; pull: the first finger, trigger squeezed
const lean = (deg, twist = 0, nudge = [0, 0, 0]) => { const s = Math.sin(deg * rad), c = Math.cos(deg * rad), a = V(0, -c, s), f = V(0, -s, -c).applyAxisAngle(a, twist * rad); return { a, f, at: at(...nudge) }; };
const GRIP = { thumb: 0.5, index: 0.5, middle: 0.80, ring: 0.82, pinky: 0.84 }, WRAP = { thumb: 0.62, index: 0.70, middle: 0.72, ring: 0.74, pinky: 0.76 };
export const HOLD = {
  pistol: { right: { ...lean(17, 0, [3, 0, 0]), curl: GRIP, pull: 0.66 } },
  shotgun: { right: { ...lean(22, 0, [3, 0, 0]), curl: GRIP, pull: 0.66 }, left: { a: V(0, 0, 1), f: V(0.86, -0.5, 0).normalize(), at: at(346, 45, -4), curl: WRAP } },
  ak: { right: { ...lean(20, 0, [3, 0, 0]), curl: GRIP, pull: 0.66 }, left: { a: V(0, 0, 1), f: V(0.86, -0.5, 0).normalize(), at: at(318, 78, -4), curl: WRAP } },
  rpg: { right: { ...lean(15, 0, [3, 0, 0]), curl: GRIP, pull: 0.66 }, left: { a: V(0, -1, 0), f: V(0, 0, -1), at: at(178, 44, 0), curl: { ...GRIP, index: 0.78, thumb: 0.62 } } },
  mini: { right: { ...lean(12, 0, [3, 0, 0]), curl: GRIP, pull: 0.66 }, left: { a: V(-0.57, 0, -0.82).normalize(), f: V(0.72, 0.45, -0.53).normalize(), at: at(168, 138, 0), curl: { ...GRIP, index: 0.80, thumb: 0.68 } } },
  ray: { right: { ...lean(15, 0, [3, 0, 0]), curl: GRIP, pull: 0.66 } },
};
for (const k in HOLD) for (const s in HOLD[k]) { const H = HOLD[k][s]; H.f.addScaledVector(H.a, -H.f.dot(H.a)).normalize(); H.n = s === 'left' ? V().crossVectors(H.a, H.f) : V().crossVectors(H.f, H.a); H.m = new THREE.Matrix4().makeBasis(H.a, H.n, H.f).setPosition(H.at);
  // (and the other way about, for whoever's got it in their left hand: the same grip in a mirror. at2: where the middle of the fist goes)
  const flip = (v) => V(-v.x, v.y, v.z), a = flip(H.a), f = flip(H.f); H.at2 = flip(H.at); H.m2 = new THREE.Matrix4().makeBasis(a, s === 'left' ? V().crossVectors(f, a) : V().crossVectors(a, f), f).setPosition(H.at2); }
const INV = {}; for (const s of ['left', 'right']) { const F = fist({ handedness: s }); INV[s] = new THREE.Matrix4().makeBasis(F.a, F.n, F.f).setPosition(F.at).invert(); }
const _m = new THREE.Matrix4(), _p = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _v = V(), _u = V(), _w = V(), _d = V();
// (as: which of HOLD's two that hand's doing: 'right' has hold of its grip, 'left' helps. Its own side, unless it's the left hand that's got the gun)
// the drawn hand's own root, put so its fist is where that hand goes on this gun (k: how much of the way there, 0..1: eased on to it)
export function handOn(root, side, gun, k = 1, as = side) {
  const H = HOLD[gun.id][as]; if (!H || !root) return false; _m.copy(gun.root.matrixWorld).multiply(as === side ? H.m : H.m2).multiply(INV[side]); if (root.parent) { root.parent.updateWorldMatrix(true, false); _m.premultiply(_p.copy(root.parent.matrixWorld).invert()); }
  _m.decompose(_v, _q, _s); if (k >= 1) { root.position.copy(_v); root.quaternion.copy(_q); } else { root.position.lerp(_v, k); root.quaternion.slerp(_q, k); } root.scale.copy(_s); root.updateMatrixWorld(true); return true;
}
const _pose = { left: {}, right: {} };
export function poseOf(id, side, pull = 0, as = side) { const H = HOLD[inner(id)][as], P = _pose[side]; Object.assign(P, H.curl); if (as === 'right') P.index += (H.pull - P.index) * pull; return P; }
// The thumb: on a gun it goes round the back of the grip and lies along the far side of it, pointing the way the barrel does. (Curling alone, as every
// other grip in the game does, would leave it on top of the fist, in the middle of the gun.) After hand.update(): each joint turned to point where it should
const THUMB = { right: [V(-0.36, 0.90, 0.24), V(-0.34, 0.26, 0.90), V(-0.10, -0.10, 0.98)], left: null }, CH = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'];
export function thumb(hand, side, as = side) {
  const D = THUMB[as], B = hand.bones; if (!D || !B || !B[CH[0]]) return; const F = fist({ handedness: side }); hand.root.updateMatrixWorld(true); const par = B[CH[0]].parent, im = _p.copy(par.matrixWorld).invert().multiply(hand.root.matrixWorld);      // (im: the hand's own space into its bones')
  for (let i = 0; i < 3; i++) { const b = B[CH[i]], c = B[CH[i + 1]]; if (!b || !c) return; _v.subVectors(c.position, b.position); const L = _v.length(); _v.normalize(); _d.set(0, 0, 0).addScaledVector(F.a, D[i].x).addScaledVector(F.n, D[i].y).addScaledVector(F.f, D[i].z).transformDirection(im); _q.setFromUnitVectors(_v, _d);
    for (let j = i; j < 4; j++) { const e = B[CH[j]]; if (!e) continue; if (j > i) e.position.sub(b.position).applyQuaternion(_q).add(b.position); e.quaternion.premultiply(_q); } }
}

// ---------------------------------------------------------------- fetching them
let got = null; const FAR = new Map(), LIT = [];
export const ready = () => things.has('gn_pistol');
export function load(renderer, breathe = () => 0) { return got || (got = (async () => { await things.extra('guns'); if (!ready()) throw new Error('no guns'); await breathe(); for (const id of IDS) { things.parts('gn_' + id); for (const p of SPEC[id].parts) things.parts(`gn_${id}_${p}`); await breathe(); } })().catch(e => { got = null; throw e; })); }
export function sharp(renderer, breathe) { if (got && renderer) things.sharpen(renderer, { pace: breathe }).catch(() => {}); }      // (their full size pictures: ten megabytes of them, so not till the one in the glove box is there)
export function unload() { for (const [, L] of FAR) L[0].dispose(); FAR.clear(); for (const o of LIT) { o.geometry.dispose(); } LIT.length = 0; if (got) { got = null; things.drop('guns'); } }

// (one part by itself: [shape, material])
export const part = (name) => things.parts(name)[0];
// all of one of them in one shape, thinned out to about n triangles by the same simplifier the family's far-off copies are made with (n 0: as it is)
let SIMP = null; const simp = () => SIMP || (SIMP = import('meshoptimizer/simplifier').then(async (m) => { await m.MeshoptSimplifier.ready; return m.MeshoptSimplifier; }).catch(() => null));
export const far = (id, n) => FAR.get(inner(id) + n) || null;
export async function thin(id0, n) { const id = inner(id0), key = id + n; if (FAR.has(key)) return FAR.get(key); const L = [['', things.parts('gn_' + id)], ...SPEC[id].parts.filter(p => p !== 'fins').map(p => [p, things.parts(`gn_${id}_${p}`)])]; let nv = 0, ni = 0; for (const [, q] of L) { nv += q[0][0].attributes.position.count; ni += q[0][0].index.count; } const had = kept(key, nv, ni), S = n && !had ? await simp() : null;
  const P = new Float32Array(nv * 3), K = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni); let v = 0, i = 0; for (const [, q] of L) { const g = q[0][0], X = g.index.array; P.set(g.attributes.position.array, v * 3); K.set(g.attributes.normal.array, v * 3); U.set(g.attributes.uv.array, v * 2); for (let j = 0; j < X.length; j++) I[i++] = X[j] + v; v += g.attributes.position.count; }
  let J = had || I; if (S && I.length > n * 3) { const A = new Float32Array(nv * 5); for (let j = 0; j < nv; j++) { A[j * 5] = K[j * 3]; A[j * 5 + 1] = K[j * 3 + 1]; A[j * 5 + 2] = K[j * 3 + 2]; A[j * 5 + 3] = U[j * 2]; A[j * 5 + 4] = U[j * 2 + 1]; } const was = S.useExperimentalFeatures; S.useExperimentalFeatures = true; try { [J] = S.simplifyWithAttributes(I, P, 3, A, 5, [0.25, 0.25, 0.25, 1.2, 1.2], null, n * 3, 0.06, ['Prune']); if (J.length > n * 4.5) [J] = S.simplifyWithAttributes(J, P, 3, A, 5, [0.05, 0.05, 0.05, 0.4, 0.4], null, n * 3, 0.3, ['Prune']); } catch (e) { console.warn('guns: thin', e); J = I; } S.useExperimentalFeatures = was; }
  // (only the points it still uses)
  const map = new Int32Array(nv).fill(-1); let m = 0; for (let j = 0; j < J.length; j++) if (map[J[j]] < 0) map[J[j]] = m++; const p2 = new Float32Array(m * 3), k2 = new Float32Array(m * 3), u2 = new Float32Array(m * 2); for (let j = 0; j < nv; j++) { const t = map[j]; if (t < 0) continue; for (let q = 0; q < 3; q++) { p2[t * 3 + q] = P[j * 3 + q]; k2[t * 3 + q] = K[j * 3 + q]; } u2[t * 2] = U[j * 2]; u2[t * 2 + 1] = U[j * 2 + 1]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p2, 3)); g.setAttribute('normal', new THREE.BufferAttribute(k2, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u2, 2)); g.setIndex(new THREE.BufferAttribute(m < 65536 ? Uint16Array.from(J, (q) => map[q]) : Uint32Array.from(J, (q) => map[q]), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); const out = [g, L[0][1][0][1]]; FAR.set(key, out); return out; }

// ---------------------------------------------------------------- one of them, with everything that moves
const pivoted = (o, c, ax, a) => { o.quaternion.setFromAxisAngle(ax, a); o.position.copy(c).sub(_v.copy(c).applyQuaternion(o.quaternion)); }, X = V(1, 0, 0), Z = V(0, 0, 1);
const HAM = { pistol: at(-40, 57), rpg: at(-25, 68) }, SEL = at(18, 81), MAG = at(176, 60);      // (MAG: the front of the AK's magazine, where it hooks in)
export function make(id0) {
  const id = inner(id0), S = SPEC[id], root = new THREE.Group(), P = {}, add = (name, thing) => { const L = things.parts(thing); if (!L) return null; const o = new THREE.Mesh(L[0][0], L[0][1]); o.frustumCulled = false; o.name = 'gun ' + thing; root.add(o); return P[name] = o; };
  root.name = 'gun ' + id; add('body', 'gn_' + id); for (const p of S.parts) add(p, `gn_${id}_${p}`); if (P.fins) P.fins.visible = false;
  // (trig: how far the trigger's pulled; slide: the slide, the pump or the bolt, 0 forward to 1 right back; ham: 1 cocked; sel: the AK's lever; spin: turns of the barrels or the rings; belt: rounds gone up; load: 0 the rocket's in, 1 it's gone; heat: how brightly the coils are lit)
  const G = { id, name: id0, root, parts: P, spec: S, trig: 0, slide: 0, ham: 0, sel: 1, spin: 0, belt: 0, load: 0, mag: 0, heat: 0.25, t: 0, tris: 0, draws: root.children.length };
  if (id === 'ray') { const g = [], n = 6; for (let i = 0; i < n; i++) { const t = new THREE.TorusGeometry(0.0168 - Math.abs(i - 2.5) * 0.0008, 0.0030, 8, 20); t.translate(0, 0.092, -(0.121 + i * 0.0102)); g.push(t); } const b = new THREE.SphereGeometry(0.0085, 14, 10); b.translate(0, 0.092, -0.279); g.push(b);
    const nv = g.reduce((a, q) => a + q.attributes.position.count, 0), p = new Float32Array(nv * 3), c = new Float32Array(nv), ix = []; let v = 0; g.forEach((q, i) => { p.set(q.attributes.position.array, v * 3); c.fill(i / n, v, v + q.attributes.position.count); for (const j of q.index.array) ix.push(j + v); v += q.attributes.position.count; q.dispose(); }); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('at', new THREE.BufferAttribute(c, 1)); geo.setIndex(ix);
    const u = G.u = { uT: { value: 0 }, uH: { value: 0.25 } }, m = new THREE.ShaderMaterial({ uniforms: u, toneMapped: false, vertexShader: 'attribute float at; varying float vA; varying vec3 vN; void main() { vA = at; vec4 p = modelViewMatrix * vec4( position, 1.0 ); vN = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: `uniform float uT; uniform float uH; varying float vA; varying vec3 vN;
      void main() { vec3 n = normalize( cross( dFdx( vN ), dFdy( vN ) ) ); float f = abs( dot( n, normalize( - vN ) ) ), w = 0.5 + 0.5 * sin( vA * 9.0 - uT * 9.0 ), k = uH * ( 0.65 + 0.55 * w ); vec3 c = mix( vec3( 0.02, 0.36, 0.30 ), mix( vec3( 0.10, 1.0, 0.75 ), vec3( 1.0, 0.45, 0.95 ), 0.5 + 0.5 * sin( vA * 5.0 + uT * 3.0 ) ), clamp( k, 0.0, 1.0 ) ); c = mix( c, vec3( 1.0 ), clamp( k * f * 1.1 - 0.35, 0.0, 0.92 ) ); gl_FragColor = vec4( c * ( 0.55 + 0.75 * clamp( k + 0.3, 0.0, 1.2 ) ) * mix( 0.22 + 0.78 * f * f, 1.0, clamp( k, 0.0, 1.0 ) ), 1.0 );
      #include <colorspace_fragment>
      }` }); const o = P.coils = new THREE.Mesh(geo, m); o.frustumCulled = false; root.add(o); LIT.push(o); G.draws++; }
  if (id === 'mini') { const [o, u] = redHot(P.barrels); P.hot = o; G.uR = u; }
  for (const o of root.children) G.tris += (o.geometry.index || o.geometry.attributes.position).count / 3;
  G.pose = () => { if (P.trig) pivoted(P.trig, S.trig, X, -0.30 * G.trig);
    if (id === 'pistol') { P.slide.position.z = 0.040 * G.slide; pivoted(P.hammer, HAM.pistol, X, 0.62 * Math.max(G.ham, G.slide)); }
    else if (id === 'shotgun') { P.pump.position.z = 0.074 * G.slide; P.bolt.position.z = 0.064 * Math.max(0, Math.min(1, G.slide * 1.15)); }
    else if (id === 'ak') { P.bolt.position.z = 0.078 * G.slide; pivoted(P.sel, SEL, X, 0.30 * (1 - G.sel)); pivoted(P.mag, MAG, X, 0.42 * G.mag); P.mag.position.y -= 0.022 * G.mag; }
    else if (id === 'rpg') { P.rocket.visible = G.load < 0.999; P.rocket.position.z = G.load > 0 && G.load < 0.999 ? -0.42 * G.load : 0; pivoted(P.hammer, HAM.rpg, X, 0.55 * G.ham); }
    else if (id === 'mini') { pivoted(P.barrels, _u.set(0, 0.040, 0), Z, G.spin * Math.PI * 2); P.belt.position.y = 0.015 * (G.belt - Math.floor(G.belt)); }
    else if (id === 'ray') { for (let i = 0; i < 3; i++) pivoted(P['ring' + (i + 1)], _u.set(0, 0.092, 0), Z, G.spin * Math.PI * 2 * (i % 2 ? -1.35 : 1) + i); G.u.uH.value = G.heat; G.u.uT.value = G.t; } };
  G.rest = () => { G.trig = G.slide = G.ham = G.belt = G.load = G.mag = 0; G.sel = 1; G.heat = 0.3; G.pose(); }; G.pose();
  G.gone = () => { root.removeFromParent(); };
  return G;
}
