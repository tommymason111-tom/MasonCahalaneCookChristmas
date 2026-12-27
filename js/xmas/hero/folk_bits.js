// THE NEIGHBOURS, CUT: what's drawn of somebody made up once a hero's taken a bit off them: an arm, a leg, the head, in half at any height or slant, or six pieces of them. (folkhit.js says who, when and how, and puts them back whole; this is the cutting,
// the falling, the red, and clearing up.) Only ever anybody on who_cut.js's list: never the family, never Teddy, never an animal. With "Gore" off nothing's cut and cut() says so.
//
//   B = new FolkBits(H); await B.load()
//   B.cut(c, what, dir, how, o) -> true: they're in bits, and ours (c.inBits) till H.folk.gone(c) is called, 2 to 5 seconds later. false: no, they can't be: do something else to them
//        what   a part of them ('head' 'uArmL' 'lArmR' 'armL' 'uLegL' 'legR'...), 'chest' 'belly' 'pelvis' (in half), or a THREE.Plane through them, in the world      dir  which way the blow went
//        how    'beam' 'punch' 'fly' 'bang' 'stomp' 'kick' 'rip'. 'bang' and 'stomp': about six pieces, whatever the part      o.at  where it landed    o.force  0.5 to 2
//   B.update(dt)      B.off()  all of it gone, now      B.dispose()
//
// HOW IT'S DONE. Their own skin's drawn again by a STAND-IN: one draw for one person, however many pieces (each piece is one more go at the same shape, and the points that aren't in it are thrown away before anything's done to them). It has where every
// bone was at the moment of the cut, the planes, and how far each part of the body's gone since. So a cut's dead flat, at any angle, through their clothes and all, and the face it leaves is worked out for every dot of it, as it is for the army
// (foe_mesh.js: when the first thing you'd see is the inside of the back of something, what's there is the cut).
// The falling's their own ragdoll's: a joint's undone where they're cut, so each piece is as limp as they were, lands on what they'd land on, and can be picked up. When it's all lying still the joints go back, the body's given back, and the bits are only a picture.
// The stand-ins are made in the quiet, a bit to a picture, for whoever's about, while a suit's on: nothing's made at the moment of the cut.
import * as THREE from 'three';
import { early } from '../../early.js'; import { picture, step } from '../../pace.js'; import { fetchModel } from '../../ragdoll.js'; import { regions } from '../npc.js'; import { sound } from './army_sound.js'; import { cuttable } from './who_cut.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), UP = V().set(0, 1, 0);
const _a = V(), _b = V(), _c = V(), _d = V(), _n = V(), _u = V(), _q = Q(), _r = Q(), _m = new THREE.Matrix4(), _k = new THREE.Color();
const EACH = 2, STANDS = 10, MOST = 40, PIECES = 8, CAPS = 6, RING = 48, W = 64;      // (EACH: how many of the same model can be in bits at once. MOST: pieces about, all told)
const DELTA = 0, PLANE = 24, CODE = 32, PIECE = 120, CAP = 128, DYE = 272, ROUND = 280, BONE = 376;      // (where each thing is in the stand-in's little table)
const HALF = new Set(['chest', 'belly', 'waist', 'pelvis']), WHERE = { chest: 0.62, belly: 0.36, waist: 0.24, pelvis: 0.12 }, SIZE = { head: 0.1, uArmL: 0.11, uArmR: 0.11, lArmL: 0.085, lArmR: 0.085, uLegL: 0.17, uLegR: 0.17, lLegL: 0.12, lLegR: 0.12 }, ALONG = { uArmL: [0.36, 0.85, 0.5], uArmR: [0.36, 0.85, 0.5], lArmL: [0.12, 0.7, 0.35], lArmR: [0.12, 0.7, 0.35], uLegL: [0.32, 0.88, 0.5], uLegR: [0.32, 0.88, 0.5], lLegL: [0.12, 0.8, 0.4], lLegR: [0.12, 0.8, 0.4], head: [0, 0.12, 0.03] };

// ---------------------------------------------------------------- HOW THEY'RE DRAWN: the neighbour's own skin (ragdoll.js), its bones looked up in the table
const VERT = `
uniform highp sampler2D tBits; attribute vec4 aBit; varying vec4 vCrC; varying float vF; varying vec3 vW; flat varying int vK;
vec4 bT( int i ) { return texelFetch( tBits, ivec2( i & 63, i >> 6 ), 0 ); }
// one bone: as it was when they were cut (p: where that puts it), and where that is now. If all it joins is still in this piece, it's their own bone, bending as it ever did; if there's a cut between, it's as it was, gone along with whichever part it's on
void bBone( int b, float w, vec4 p4, int k, inout mat4 M, inout vec3 p ) { int i = ${BONE} + b * 4; vec4 x = bT( i ), y = bT( i + 1 ), z = bT( i + 2 ), g = bT( i + 3 ); p += w * vec3( dot( x, p4 ), dot( y, p4 ), dot( z, p4 ) );
  if ( abs( g.y - float( k ) ) < 0.5 ) { i = int( g.z + 0.5 ); x = bT( i ); y = bT( i + 1 ); z = bT( i + 2 ); M += w * mat4( vec4( x.x, y.x, z.x, 0.0 ), vec4( x.y, y.y, z.y, 0.0 ), vec4( x.z, y.z, z.z, 0.0 ), vec4( x.w, y.w, z.w, 1.0 ) ); return; }
  int a = int( bT( ${CODE} + k * 11 + int( g.x + 0.5 ) ).z + 0.5 ) * 2; vec4 q = bT( a ), t = bT( a + 1 ); vec3 d = q.xyz * 2.0, e = q.xyz * d, f = q.w * d; float xy = q.x * d.y, xz = q.x * d.z, yz = q.y * d.z;
  mat3 R = mat3( 1.0 - e.y - e.z, xy + f.z, xz - f.y, xy - f.z, 1.0 - e.x - e.z, yz + f.x, xz + f.y, yz - f.x, 1.0 - e.x - e.y ); mat3 S = R * mat3( x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z );
  M += w * mat4( vec4( S[ 0 ], 0.0 ), vec4( S[ 1 ], 0.0 ), vec4( S[ 2 ], 0.0 ), vec4( R * vec3( x.w, y.w, z.w ) + t.xyz, 1.0 ) ); }
`;
const FIRST = `void main() {
int bK = gl_InstanceID; vec4 bC = bT( ${CODE} + bK * 11 + int( aBit.y + 0.5 ) ); vK = bK; if ( bC.x < 0.5 && aBit.z > 0.5 ) { gl_Position = projectionMatrix * viewMatrix * vec4( bT( ${PIECE} + bK ).xyz, 1.0 ); vF = - 1.0; vW = vec3( 0.0 ); return; }
`;
const SKIN = `mat4 skinMatrix = mat4( 0.0 ); { vec3 bP = vec3( 0.0 ); vec4 b4 = vec4( position, 1.0 ); bBone( int( skinIndex.x ), skinWeight.x, b4, bK, skinMatrix, bP ); if ( skinWeight.y > 0.0 ) bBone( int( skinIndex.y ), skinWeight.y, b4, bK, skinMatrix, bP ); if ( skinWeight.z > 0.0 ) bBone( int( skinIndex.z ), skinWeight.z, b4, bK, skinMatrix, bP ); if ( skinWeight.w > 0.0 ) bBone( int( skinIndex.w ), skinWeight.w, b4, bK, skinMatrix, bP );
  if ( bC.x < 0.5 ) vF = - 0.5; else if ( bC.x < 1.5 ) vF = 0.5; else { vec4 L = bT( ${PLANE} + int( bC.y + 0.5 ) ); float d = dot( L.xyz, bP ) + L.w; vF = clamp( bC.x < 2.5 ? d : - d, - 0.5, 0.5 ); } }`;
const PARS = `
uniform highp sampler2D tBits; uniform mat4 projectionMatrix; varying vec4 vCrC; varying float vF; varying vec3 vW; flat varying int vK;
vec4 bT( int i ) { return texelFetch( tBits, ivec2( i & 63, i >> 6 ), 0 ); } 
// how far it is from the middle of cut m to its edge, that way round
float bRound( int m, float a ) { float x = fract( a / 6.2831853 ) * ${RING}.0; int i = int( x ) % ${RING}, j = ( i + 1 ) % ${RING}, o = ${ROUND} + m * ${RING / 4}; return mix( bT( o + i / 4 )[ i % 4 ], bT( o + j / 4 )[ j % 4 ], fract( x ) ); }
float bHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
`;
// (you're looking in through a cut: what you see's the cut. The last of its planes you'd go through on the way in is the one; and only if it's inside the edge of them there, or it's just the far side of a leg you're looking past it at)
const START = `void main() {
if ( vF < 0.0 ) discard; float bCap = 0.0, bDeep = gl_FragCoord.z, bAt = 0.0, bRim = 0.0; vec3 bN = vec3( 0.0 ), bP = vec3( 0.0 );
if ( ! gl_FrontFacing ) { vec3 d = vW - cameraPosition; int b = ${CAP} + vK * ${CAPS * 3}; for ( int i = 0; i < ${CAPS}; i ++ ) { vec4 A = bT( b + i * 3 ), C = bT( b + i * 3 + 1 ); if ( C.w <= 0.0 ) break; float dn = dot( A.xyz, d ); if ( dn < 1e-5 ) continue; float s = - ( dot( A.xyz, cameraPosition ) + A.w ) / dn; if ( s > bAt && s < 1.0 ) { vec3 q = cameraPosition + d * s, o = q - C.xyz; float l = length( o ); if ( l < C.w ) { vec4 U = bT( b + i * 3 + 2 ); float g = sign( U.w ), e = l / max( 1e-4, bRound( int( abs( U.w ) - 0.5 ), atan( dot( o, cross( A.xyz * g, U.xyz ) ), dot( o, U.xyz ) ) ) ); if ( e < 1.02 ) { bAt = s; bN = - A.xyz; bP = q; bCap = 1.0; bRim = e; } } } }
  if ( bCap > 0.5 ) { vec4 c = projectionMatrix * ( viewMatrix * vec4( bP, 1.0 ) ); bDeep = c.z / c.w * 0.5 + 0.5; }
#ifdef BIT_SHELL
  else discard;
#endif
} gl_FragDepth = bDeep;
`;
// (what's inside: the very same plain dark red as the army's, foe_mesh.js; and a stain round the outside of it)
const LOOK = `
if ( bCap > 0.5 ) { float v = bHash( floor( bP.xz * 150.0 + bP.y * 70.0 ) ), w = 0.5 + 0.5 * sin( bP.x * 90.0 + sin( bP.z * 70.0 + bP.y * 40.0 ) * 2.0 ); diffuseColor.rgb = mix( vec3( 0.1, 0.002, 0.002 ), vec3( 0.2, 0.006, 0.005 ), w * 0.7 + v * 0.3 ) * mix( 1.0, 0.35, smoothstep( 0.9, 0.96, bRim ) ); totalEmissiveRadiance = diffuseColor.rgb * 0.12; normal = normalize( ( viewMatrix * vec4( bN, 0.0 ) ).xyz ); }
else { float s = smoothstep( 0.05, 0.004, vF + 0.012 * sin( vW.x * 70.0 + vW.y * 50.0 ) + 0.01 * sin( vW.z * 90.0 ) ) * 0.82; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.07, 0.004, 0.004 ), s ); totalEmissiveRadiance *= 1.0 - s; }
`;
function bitSkin(from, tex) {
  const m = from.clone(), base = from.onBeforeCompile, key = from.customProgramCacheKey.call(from), shell = from.side !== THREE.DoubleSide, U = { tBits: { value: tex }, uFloor: { value: -1e4 }, uBlink: { value: 1 } }; m.vertexColors = false; m.side = THREE.DoubleSide; m.defines = { ...(m.defines || {}), USE_SKINNING: '', ...(shell ? { BIT_SHELL: 1 } : {}) }; m.userData.eyeOwn = true; m.name = 'folk bits'; m.userData.U = U;      // (uBlink: their eyes are shut)
  m.onBeforeCompile = function (s, r) { base.call(this, s, r); for (const k of ['uOrange', 'uHair', 'uCoat']) if (s.uniforms[k]) s.uniforms[k] = { value: 0 }; Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <skinning_pars_vertex>', '').replace('#include <skinbase_vertex>', SKIN).replace('#include <skinnormal_vertex>', 'objectNormal = mat3( skinMatrix ) * objectNormal;').replace('#include <skinning_vertex>', 'transformed = ( skinMatrix * vec4( transformed, 1.0 ) ).xyz;').replace('#include <project_vertex>', 'vW = transformed;\n#include <project_vertex>').replace('#include <common>', '#include <common>\n' + VERT).replace('#include <uv_vertex>', '#include <uv_vertex>\nvCrC = bT( ' + DYE + ' + int( aBit.x + 0.5 ) );').replace('void main() {', FIRST);
    s.fragmentShader = s.fragmentShader.replace(/\bvColor\b/g, 'vCrC').replace('#include <common>', '#include <common>\n' + PARS).replace('void main() {', START).replace('#include <lights_lambert_fragment>', LOOK + '#include <lights_lambert_fragment>'); }; m.customProgramCacheKey = () => key + '|bits' + shell; return m; }

// ---------------------------------------------------------------- ONE STAND-IN
class Stand {
  constructor(K, c) {
    this.K = K; const rows = Math.ceil((BONE + K.bones * 7) / W); this.D = new Float32Array(W * rows * 4); const t = this.tex = new THREE.DataTexture(this.D, W, rows, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; this.live = BONE + K.bones * 4; for (let b = 0; b < K.bones; b++) { this.D[(BONE + b * 4 + 3) * 4] = K.part[b]; this.D[(BONE + b * 4 + 3) * 4 + 1] = -9; this.D[(BONE + b * 4 + 3) * 4 + 2] = this.live + b * 3; }
    const g = this.geo = new THREE.InstancedBufferGeometry(), g0 = K.S.g0; for (const k in g0.attributes) if (k !== 'color') g.setAttribute(k, g0.attributes[k]); g.setAttribute('aBit', K.bit); g.setIndex(K.S.L[0]); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(V(), 1); g.userData.keep = true;
    this.mat = bitSkin(c.solid, t); const o = this.mesh = new THREE.Mesh(g, this.mat); o.name = 'folk bits ' + K.m; o.matrixAutoUpdate = false; o.userData.live = true; o.raycast = () => {}; o.visible = false;
    this.P0 = Array.from({ length: K.n }, V); this.Q0 = Array.from({ length: K.n }, Q); this.off = Array.from({ length: K.n }, V); this.todo = 0; this.hid = []; this.PT = Array.from({ length: K.n }, V); this.QT = Array.from({ length: K.n }, Q); this.busy = false; this.c = null; this.cuts = []; this.comp = new Int8Array(K.n); this.n = 0; this.was = null; this.t = this.still = this.calm = this.sink = 0; this.vy = new Float32Array(PIECES); this.loud = 0; this.floor = 0; }
  set(i, x, y, z, w) { const D = this.D, o = i * 4; D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = w; }
  dispose(B) { const g = this.geo; this.mesh.removeFromParent(); for (const k in g.attributes) delete g.attributes[k]; g.index = null; g.userData.keep = false; g.dispose(); if (B && !B.dead && !B.mat) B.mat = this.mat; else this.mat.dispose(); this.tex.dispose(); }      // (the points are the neighbours' own: they stay. And one of the skins is kept by, or the shader'd have to be made again next time)
}

export class FolkBits {
  constructor(H) { this.H = H; this.g = H.g; this.kits = new Map(); this.all = []; this.making = false; this.dead = false; this.t = 0; this.due = 0; this.at = this.seen = null; this.tags = 0; this.run = 0; this.mat = null; }
  async load() {}
  get gore() { const R = this.H.raid; return !!R && R.gore !== false; }

  // ---------------------------------------------------------------- got ready: whoever's about, a model at a time, a bit to a picture
  who(m) { const N = this.g.npc, ok = (c) => c && !c.gone && c.P && c.P.m === m && c.solid && c.far && c.rag && c.rag.mesh; if (!N) return null; const K = N.crowdKept && N.crowdKept.get(m); return N.on.find(ok) || (N.kept && N.kept.find(ok)) || (K && K.L.find(ok)) || null; }
  // (nobody with that model's about any more: it's let go of, or it'd be kept for us alone)
  tidy() { for (const [m, K] of this.kits) { if (this.who(m) || K !== 'no' && K.L.some(s => s.busy)) { if (K !== 'no') K.alone = 0; continue; } if (K === 'no') { this.kits.delete(m); continue; } if ((K.alone = (K.alone || 0) + 1) > 60 && !this.making) this.free(K); } }
  free(K) { this.kits.delete(K.m); for (const s of K.L) { const i = this.all.indexOf(s); if (i >= 0) this.all.splice(i, 1); s.dispose(this); } K.S.crowd = Math.max(0, (K.S.crowd || 1) - 1); const N = this.g.npc; if (N && N.shapes.get(K.m) === K.S) N.release(K.m); }
  async ready() {
    const N = this.g.npc; if (!N || this.making || this.dead || !this.gore) return; const L = N.on.filter(c => c.P && c.solid && cuttable(c)).sort((a, b) => (a.off || 0) - (b.off || 0)).map(c => c.P.m); if (N.crowdKept) L.push(...N.crowdKept.keys());
    let want = null; for (const m of L) { const K = this.kits.get(m); if (!K || K !== 'no' && K.L.length < EACH && this.all.length < STANDS) { want = m; if (!K) break; } } if (!want) return; this.making = true; try { await this.make(want); } catch (e) { console.warn('hero, folk bits', want, e); const K = this.kits.get(want); if (K && K !== 'no') this.free(K); if (!this.dead) this.kits.set(want, 'no'); } finally { this.making = false; } }
  async make(m) {
    let K = this.kits.get(m), c = this.who(m); const N = this.g.npc, run = this.run, on = () => !this.dead && this.run === run && this.g.npc === N; if (!c) return;
    if (!K) {
      const G = await fetchModel('./assets/folk/' + m + '.glb'), R = regions(G), S = N.shapes.get(m); c = this.who(m); if (!on() || !S || !c) return; const r = c.rag, D = r.defs, n = S.g0.attributes.position.count, SI = S.g0.attributes.skinIndex, SW = S.g0.attributes.skinWeight; S.crowd = (S.crowd || 0) + 1;      // (the model's kept as long as there's a stand-in for it)
      K = { m, S, L: [], n: D.length, bones: r.bones.length, part: new Uint8Array(r.bones.length), joins: [], at: Object.fromEntries(D.map((d, i) => [d.name, i])), up: D.map(d => (d.parent ? D.findIndex(e => e.name === d.parent) : -1)), bit: null, far: null }; this.kits.set(m, K);
      // (which part of the body each bone's in: whichever it's nearest to, stood as the model is)
      for (let b = 0; b < K.bones; b++) { if (b < K.n) { K.part[b] = b; continue; } _m.copy(r.mesh.skeleton.boneInverses[b]).invert(); _a.setFromMatrixPosition(_m); const eb = r.extraBones && r.extraBones[b - K.n]; if (eb) { K.part[b] = K.at[eb.name]; continue; } let bd = 1e9; D.forEach((d, i) => { _b.subVectors(d.b, d.a); const t = clamp(_c.subVectors(_a, d.a).dot(_b) / _b.lengthSq(), 0, 1), q = _c.copy(d.a).addScaledVector(_b, t).distanceTo(_a) - (d.r || 0.1) * 0.5; if (q < bd) { bd = q; K.part[b] = i; } }); if (b % 12 === 11) { await step(); if (!on()) return; } }
      // (and which parts it joins: the rings round a joint are in two of them, rig.js)
      { const spec = r.rig && r.rig.spec, hip = [K.at.pelvis, K.at.uLegL, K.at.uLegR], by = new Map(((spec && spec.bones) || []).map(b => [b.i, b])), of = (b, n = 0) => { const q = by.get(b); if (!q || n > 6) return [K.part[b]]; if (q.kind === 'cloth') return hip; const L = []; for (const k of ['P', 'C', 'B', 'T', 'U', 'L']) if (Number.isInteger(q[k])) L.push(...of(q[k], n + 1)); return L.length ? [...new Set(L)] : [K.part[b]]; }; for (let b = 0; b < K.bones; b++) K.joins.push(of(b)); }
      // (how far it is from any part of the body to any other, a joint at a time)
      K.far = K.up.map((_, i) => K.up.map((_, j) => { const P = [], L = []; for (let k = i; k >= 0; k = K.up[k]) P.push(k); for (let k = j; k >= 0; k = K.up[k]) L.push(k); let s = 0; for (const k of P) { const q = L.indexOf(k); if (q >= 0) return s + q; s++; } return 99; }));
      await picture(); if (!on()) return; const A = new Uint8Array(n * 4), si = SI.array, sw = SW.array, PO = S.g0.attributes.position, kH = (r.height || 1.7) / 1.7;
      // (a bit of coat at the top of an arm that moves with it though it's nowhere near it, or a hem with a leg, is the body's: it'd be left hanging in the air)
      const stray = (p, i) => { const d = D[p], arm = /^uArm/.test(d.name); if (!arm && !/^uLeg/.test(d.name)) return p; _a.fromBufferAttribute(PO, i); _b.subVectors(d.b, d.a); const t = clamp(_c.subVectors(_a, d.a).dot(_b) / _b.lengthSq(), 0, 1); return (t < 0.25 || arm && t < 0.8 && Math.abs(_a.x) < Math.abs(d.a.x)) && _c.copy(d.a).addScaledVector(_b, t).distanceTo(_a) > Math.max((arm ? 0.12 : 0.17) * kH, (d.r || 0) * 1.5) ? K.at[arm ? 'chest' : 'pelvis'] : p; }; for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) if (sw[i * 4 + k] > w) { w = sw[i * 4 + k]; b = si[i * 4 + k]; } A[i * 4] = R && R.length === n ? R[i] : 0; A[i * 4 + 1] = stray(K.part[b], i); A[i * 4 + 2] = 1; if (i % 800 === 799) { await step(); if (!on()) return; } }
      // (a point that's next to one in another part of them has to be worked out properly; the rest of a piece that isn't there needn't be)
      for (const ix of S.L) { const I = ix.array; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 4 + 1, b = I[i + 1] * 4 + 1, c = I[i + 2] * 4 + 1; if (A[a] !== A[b] || A[b] !== A[c]) A[a + 1] = A[b + 1] = A[c + 1] = 0; if (i % 6000 === 5997) { await step(); if (!on()) return; } } }
      K.bit = new THREE.BufferAttribute(A, 4); await picture(); if (!on()) return; }
    if (!K.bit) return; c = this.who(m); if (!c) return; const s = new Stand(K, c); await picture(); if (on()) await early(s.mesh, [s.tex], on); if (!on()) { s.dispose(); return; } for (let k = this.warm ? 1 : 5; k > 0; k--) { await picture(); if (!on()) { s.dispose(); return; } this.rehearse(s, c); } this.warm = true; this.g.scene.add(s.mesh); K.L.push(s); this.all.push(s); }
  // (the working out gone through once with nobody hurt: the first go at anything's always the slow one)
  rehearse(s, c) { const r = c.rag; if (c.gone || !r.mesh || r.bones.length !== s.K.bones) return; s.c = c; s.tag = 0; this.freeze(s, c); const p = s.P0[0]; const q = { n: UP.clone(), w: -p.y, c: p.clone(), r: 0.4, on: [0, 1] }; this.round(s, q, 0); this.edge(s, q, 0); s.comp.fill(0); s.n = 1; s.cuts = [q]; s.caps = [{ k: 0, m: 0, j: 0, sg: 1, by: 0, q }]; this.place(s); this.where(s.K, r.defs.map((e, i) => this.spot(r, i, e.a, V())), r.defs.map((e, i) => this.spot(r, i, e.b, V())), 'chest', _u.set(0, 0, 1).clone(), 'beam', null); s.caps = []; s.cuts = []; s.n = 0; s.c = null; }

  // ---------------------------------------------------------------- the cut
  cut(c, what, dir, how, o = {}) {
    if (this.dead || !this.gore || !cuttable(c) || c.inBits || c.gone || !c.rag || !c.rag.mesh || !c.rag.bones || c.faded < 0.5) return false; const K = this.kits.get(c.P.m); if (!K || K === 'no' || c.rag.bones.length !== K.bones) return false;
    let s = K.L.find(q => !q.busy); if (!s) { s = K.L.filter(q => !q.c && q.still > 5).sort((a, b) => b.still - a.still)[0]; if (!s) return false; this.lose(s); }
    const r = c.rag, D = r.defs, d = _u.copy(dir || UP).clone(); if (d.lengthSq() < 1e-6) d.set(0, 0, 1); d.normalize(); const f = clamp(o.force || 1, 0.5, 2), at = o.at ? o.at.clone() : null;
    // where every joint of them is, and where every part ends
    const A = D.map((e, i) => this.spot(r, i, e.a, V())), E = D.map((e, i) => this.spot(r, i, e.b, V())), C = this.where(K, A, E, what, d, how, at); if (!C || !C.length) return false;
    let left = MOST - C.length - 1; for (const q of this.all) if (q.busy && !q.sink) left -= q.n; if (left < 0) this.oldest(-left);
    s.tag = 0; this.hold(c, s, how); this.freeze(s, c); s.cuts = C; this.part(s, C); this.colours(s, c.P.dye || {});
    // as much of them as they'd have been drawn with, from here. (A lot of pieces is a lot of goes at the same shape: a headset has the next one down for those)
    s.fine = c.lod || 0; this.level(s); s.geo.instanceCount = s.n; for (const k of ['map', 'normalMap', 'emissiveMap']) s.mat[k] = c.solid[k];
    this.throw(s, A, E, d, how, f, at); this.place(s); s.mesh.visible = true; this.red(s, d, how); return true; }
  // another bit off somebody who's in bits already, while they're still limp: an arm, a leg or the head, if it's still on. (All of it worked out where they were at the first cut: that's what the stand-in's drawn from)
  of(c) { return this.all.find(s => s.busy && s.c === c); }
  joined(c, a, b) { const s = c.inBits && this.of(c); return !s || s.comp[s.K.at[a]] === s.comp[s.K.at[b]]; }
  more(c, what, dir, o = {}) {
    const s = this.of(c); if (!s || this.dead || !this.gore || s.sink || HALF.has(what)) return false; const K = s.K, r = c.rag, D = r.defs, i = K.at[what]; if (i == null || s.cuts.length >= 7 || s.cuts.some(q => q.i === i)) return false;
    const back = (p, j) => p.sub(s.PT[j]).applyQuaternion(_r.copy(s.QT[j]).invert()), A = D.map((e, j) => back(this.spot(r, j, e.a, V()), j)), E = D.map((e, j) => back(this.spot(r, j, e.b, V()), j)), d = _u.copy(dir || UP).applyQuaternion(_r.copy(s.QT[i]).invert()).normalize().clone(), C = this.where(K, A, E, what, d, 'rip', o.at ? back(o.at.clone(), i) : null); if (!C || !C.length) return false;
    const was = s.was, cutJ = s.cutJ; s.cuts = [...s.cuts, C[0]]; this.part(s, s.cuts); s.was = was; s.cutJ = [...cutJ, ...s.cutJ]; s.geo.instanceCount = s.n; s.t = 0; s.calm = 0; s.dt = 0; this.place(s); const at = this.now(s, i, C[0].c, V()); _n.copy(dir || UP).normalize(); this.spray(at, _n.clone(), 16); sound('rip', at, 1); return true; }
  level(s) { const L = s.K.S.L, d = s.P0[0].distanceTo(this.H.eye), l = Math.min(L.length - 1, Math.max(s.fine, d > 14 ? 3 : d > (this.lite && s.n > 3 ? 3.5 : 7) ? 2 : s.n > 3 && this.lite ? 1 : 0)); if (s.geo.index !== L[l]) s.geo.setIndex(L[l]); }
  get lite() { const q = this.g.renderer; return !!(q && q.xr && q.xr.isPresenting) || !!(this.g.npc && this.g.npc.lite); }
  // a spot on part i of them, as the model's made, where it is now
  spot(r, i, p, out) { const b = r.list[i].body, k = r.defs[i].center; out.set(p.x - k.x, p.y - k.y, p.z - k.z).applyQuaternion(_q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w)); out.x += b.position.x; out.y += b.position.y; out.z += b.position.z; return r.drawn(out); }

  // WHERE THEY'RE CUT: a list of { i: the joint that's undone, n, w: the plane (what's further along is where n.p + w > 0), c: the middle of it, r: how wide it could be, on: which parts of the body it goes through }
  where(K, A, E, what, d, how, at) {
    const N = K.at, C = [], limb = (name, p = null, n = null) => { const i = N[name], head = name === 'head', u = _a.subVectors(E[i], A[i]), l = u.length() || 1, [lo, hi, mid] = ALONG[name]; u.divideScalar(l); let t = mid; if (p) { const q = _b.subVectors(p, A[i]).dot(u) / l; if (n || q > -0.3 && q < 1.3) t = q; } t = clamp(t, lo, hi); const c = V().copy(A[i]).addScaledVector(u, t * l), m = V(); if (n) m.copy(n); else { m.copy(u).addScaledVector(d, -u.dot(d) * 0.6); m.x += rnd(-0.22, 0.22); m.y += rnd(-0.22, 0.22); m.z += rnd(-0.22, 0.22); } this.lean(m, u, head ? 0.97 : 0.7); C.push({ i, n: m, w: -m.dot(c), c, r: SIZE[name], on: head ? [i, N.chest] : [i] }); };
    if (typeof what === 'string') { what = what.replace(/^arm([LR])$/, 'uArm$1').replace(/^leg([LR])$/, 'uLeg$1').replace(/^hand([LR])$/, 'lArm$1').replace(/^foot([LR])$/, 'lLeg$1'); }
    if (how === 'bang' || how === 'stomp') { for (const k of ['head', 'uArmL', 'uArmR', 'uLegL', 'uLegR']) limb(k); return C; }
    if (typeof what === 'string' && !HALF.has(what)) { if (N[what] == null) return null; limb(what, at); return C; }
    // through the middle of them, or a plane: what does it go through?
    const hip = V().addVectors(A[N.uLegL], A[N.uLegR]).multiplyScalar(0.5), neck = A[N.head], U = V().subVectors(neck, hip), long = U.length() || 1; U.divideScalar(long); let n = V(), c = V(), t = null; const real = !!what && what.isPlane;
    if (real) { n.copy(what.normal).normalize(); const w = what.constant / (what.normal.length() || 1), side = (p) => n.dot(p) + w, cross = (p, q) => { const a = side(p), b = side(q); return a * b < 0 ? a / (a - b) : -1; }, k = n.dot(U); t = cross(hip, neck);
      // (not the middle of them, then: whichever arms, legs or neck are in the way of it. No more than two)
      if (t < 0) { if (cross(neck, E[N.head]) >= 0) { limb('head', null, null); return C; } const S = []; for (const name in ALONG) if (name !== 'head') { const i = N[name], q = cross(A[i], E[i]); if (q >= 0) S.push([name, V().lerpVectors(A[i], E[i], q)]); } if (at) S.sort((a, b) => a[1].distanceToSquared(at) - b[1].distanceToSquared(at)); const got = new Set(); for (const [name, p] of S) { const l = name.slice(1); if (got.has(l) || got.size > 1) continue; got.add(l); limb(name, p, n); } return C.length ? C : null; }
      if (Math.abs(k) < 1e-3) n.addScaledVector(U, 0.1); }
    else { t = WHERE[what] ?? 0.4; if (at) t = clamp(_a.subVectors(at, hip).dot(U) / long, what === 'pelvis' ? 0.08 : 0.16, 0.86); n.copy(U).addScaledVector(d, -U.dot(d) * 0.7); _a.crossVectors(U, d); if (_a.lengthSq() > 1e-4) n.addScaledVector(_a.normalize(), rnd(-0.42, 0.42)); }
    // (never nearer straight up and down than this, and never through a shoulder or below the knees: then there'd be a piece with nothing to hold it together)
    this.lean(n, U, 0.57); c.copy(hip).addScaledVector(U, clamp(t, 0.07, 0.9) * long); let w = -n.dot(c); const knee = Math.max(n.dot(A[N.lLegL]), n.dot(A[N.lLegR])), sh = Math.min(n.dot(A[N.uArmL]), n.dot(A[N.uArmR])); if (sh + w < 0.05) w = 0.05 - sh; if (knee + w > -0.05) w = Math.max(-0.05 - knee, 0.05 - sh); c.addScaledVector(U, -(n.dot(c) + w) / n.dot(U));
    C.push({ i: N.chest, n, w, c, r: 0.4, on: [N.chest, N.pelvis, N.uLegL, N.uLegR], half: true });
    // (and whatever of an arm's hanging down past it goes too, if it was a real line through them)
    if (real || how === 'beam') for (const s of ['L', 'R']) for (const name of ['uArm' + s, 'lArm' + s]) { const i = N[name], a = n.dot(A[i]) + w, b = n.dot(E[i]) + w; if (a > 0 && b < 0) { const q = a / (a - b); if (q > 0.1 && q < 0.8) limb(name, V().lerpVectors(A[i], E[i], q), V().copy(n).negate()); break; } }
    return C; }
  // (n turned, if it has to be, till it's within that much of u's way)
  lean(n, u, least) { n.normalize(); let k = n.dot(u); if (k < 0) { n.negate(); k = -k; } if (k >= least) return n; const p = _d.copy(n).addScaledVector(u, -k), l = p.length(); if (l < 1e-5) return n.copy(u); return n.copy(u).multiplyScalar(least).addScaledVector(p, Math.sqrt(1 - least * least) / l).normalize(); }

  // they're ours: limp, quiet, and their own skin put away
  hold(c, s, how) {
    const r = c.rag; c.inBits = true; if (c.state !== 'grabbed') { c.knockOut('hit'); r.strength = 0; } else if (r.mode !== 'ragdoll') r.setMode('ragdoll', 0); c.pendingLine = null; r.flung = how === 'bang'; r.sync(); r.group.updateMatrixWorld(true); s.c = c; s.busy = true; s.t = s.still = s.calm = s.sink = 0; s.scene = r.group.parent; r.group.removeFromParent();
    const mute = { say: () => false, speak: () => false, updateStars: () => {} }; s.mute = Object.keys(mute); for (const k of s.mute) { if (Object.hasOwn(c, k)) (s.own || (s.own = {}))[k] = c[k]; c[k] = mute[k]; } s.hid.length = 0; for (const o of [c.tag, c.bubble, c.fx, c.prop, c.cue, ...(c.stars || [])]) if (o && o.parent) { s.hid.push([o, o.parent]); o.removeFromParent(); } this.hush(c); }
  hush(c) { c.moanT = 0; c.air = 0; c.pendingLine = null; if (c.state === 'ko') c.stateT = Math.min(c.stateT, 0.4); }
  // every bone, and every part, where it was that very moment
  freeze(s, c) { const r = c.rag; this.bones(s, r, BONE, 4);
    r.list.forEach((q, i) => { const b = q.body; s.P0[i].set(b.position.x, b.position.y, b.position.z); s.off[i].copy(s.P0[i]); r.drawn(s.P0[i]); s.off[i].subVectors(s.P0[i], s.off[i]); s.Q0[i].set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); }); }
  bones(s, r, to, step) { r.group.updateMatrixWorld(true); const X = r.mesh, inv = X.skeleton.boneInverses, D = s.D, n = s.K.bones; for (let b = 0; b < n; b++) { const e = _m.multiplyMatrices(r.bones[b].matrixWorld, inv[b]).multiply(X.bindMatrix).elements, o = (to + b * step) * 4; for (let k = 0; k < 3; k++) { D[o + k * 4] = e[k]; D[o + k * 4 + 1] = e[4 + k]; D[o + k * 4 + 2] = e[8 + k]; D[o + k * 4 + 3] = e[12 + k]; } } }
  // which piece each part of the body's in, and what's to be drawn of it there
  part(s, C) {
    const K = s.K, r = s.c.rag, gone = new Set(C.map(q => q.i)), comp = s.comp; let n = 0; for (let i = 0; i < K.n; i++) comp[i] = K.up[i] < 0 || gone.has(i) ? n++ : comp[K.up[i]]; s.n = Math.min(n, PIECES); s.D.fill(0, PLANE * 4, DYE * 4); s.D.fill(0, ROUND * 4, BONE * 4); C.forEach((q, m) => this.round(s, q, m)); s.todo = 0;
    for (let b = 0; b < K.bones; b++) { const L = K.joins[b], k = comp[L[0]]; s.D[(BONE + b * 4 + 3) * 4 + 1] = L.every(i => comp[i] === k) ? k : -9; } s.caps = [];
    // (the joint's undone. All of them are put back in end())
    s.was = r.joints.slice(); s.cutJ = r.joints.filter(j => gone.has(K.at[j.def.name])); for (const j of s.cutJ) { r.world.removeConstraint(j.c); r.joints.splice(r.joints.indexOf(j), 1); j.A.wakeUp(); j.B.wakeUp(); }
    C.forEach((q, m) => s.set(PLANE + m, q.n.x, q.n.y, q.n.z, q.w));
    const near = (k, i) => { let b = 0, d = 99; for (let j = 0; j < K.n; j++) if (comp[j] === k && K.far[i][j] < d) { d = K.far[i][j]; b = j; } return b; };
    for (let k = 0; k < s.n; k++) { let m = 0; for (let i = 0; i < K.n; i++) { let code = comp[i] === k ? 1 : 0, pl = 0; const x = C.findIndex(q => q.on.includes(i) && (!q.half || q.i === i || !gone.has(i))); if (x >= 0) { const q = C[x], far = comp[q.i], by = comp[K.up[q.i]]; pl = x; code = k === far ? 2 : k === by ? 3 : 0; } s.set(CODE + k * 11 + i, code, pl, comp[i] === k ? i : near(k, i), 0); }
      C.forEach((q) => { const far = comp[q.i] === k, by = comp[K.up[q.i]] === k; if (!far && !by || m >= CAPS) return; const i = q.i; s.caps.push({ k, m: m++, j: C.indexOf(q), sg: far ? 1 : -1, by: near(k, far ? i : K.up[i]), q }); }); } }
  // (as good as round, for the one picture till it's been worked out)
  round(s, q, m) { const n = q.n, k = s.tall = (s.c.rag.height || 1.7) / 1.7, o = (ROUND + m * RING / 4) * 4; q.u = V().set(Math.abs(n.y) < 0.9 ? -n.z : 0, Math.abs(n.y) < 0.9 ? 0 : n.z, Math.abs(n.y) < 0.9 ? n.x : -n.y).normalize(); q.far = q.r * k * 0.62; s.D.fill(q.far * 0.97, o, o + RING); }
  // the edge of them where that plane goes through: how far out it is, all the way round, from the plainest shape of them there is, stood as they were. (And the middle of it's the middle of that)
  edge(s, q, m) {
    const K = s.K, G = K.S.g0.attributes, D = s.D, I = K.S.L[K.S.L.length - 1].array, A = K.bit.array, on = new Uint8Array(K.n), n = q.n, c = q.c, k = s.tall; for (const i of q.on) on[i] = 1; const u = q.u, v = V().crossVectors(n, u), N = G.position.count, wide = q.r * k * 1.5;
    if (!this.at || this.at.length < N * 3) { this.at = new Float32Array(N * 3); this.seen = new Uint32Array(N); this.cutL = new Float32Array(4 * 900); } const T = this.at, seen = this.seen, tag = s.tag || (s.tag = ++this.tags), P = G.position, PA = !P.isInterleavedBufferAttribute && !P.normalized && P.itemSize === 3 ? P.array : null, SI = G.skinIndex.array, SW = G.skinWeight.array, L = this.cutL, nx = n.x, ny = n.y, nz = n.z, nw = q.w, ux = u.x, uy = u.y, uz = u.z, vx = v.x, vy = v.y, vz = v.z;
    let nL = 0, cx = 0, cy = 0, sum = 0; for (let t = 0, tn = I.length; t < tn; t += 3) { const i0 = I[t], i1 = I[t + 1], i2 = I[t + 2]; if (on[A[i0 * 4 + 1]] + on[A[i1 * 4 + 1]] + on[A[i2 * 4 + 1]] === 0) continue;
      for (let j = 0; j < 3; j++) { const i = j === 0 ? i0 : j === 1 ? i1 : i2; if (seen[i] === tag) continue; seen[i] = tag; const x = PA ? PA[i * 3] : P.getX(i), y = PA ? PA[i * 3 + 1] : P.getY(i), z = PA ? PA[i * 3 + 2] : P.getZ(i); let a = 0, b = 0, e = 0; for (let m = i * 4, me = m + 4; m < me; m++) { const w = SW[m]; if (w === 0) continue; const o = (BONE + SI[m] * 4) * 4; a += w * (D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3]); b += w * (D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7]); e += w * (D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11]); } T[i * 3] = a; T[i * 3 + 1] = b; T[i * 3 + 2] = e; }
      const s0 = nx * T[i0 * 3] + ny * T[i0 * 3 + 1] + nz * T[i0 * 3 + 2] + nw, s1 = nx * T[i1 * 3] + ny * T[i1 * 3 + 1] + nz * T[i1 * 3 + 2] + nw, s2 = nx * T[i2 * 3] + ny * T[i2 * 3 + 1] + nz * T[i2 * 3 + 2] + nw; if (s0 >= 0 === s1 >= 0 && s1 >= 0 === s2 >= 0 || nL >= 3600) continue;
      // (the corner that's on its own side of it: the two edges from there are the ones it goes through)
      let p = i0, a = i1, b = i2, sp = s0, sa = s1, sb = s2; if (s1 >= 0 !== s0 >= 0 && s1 >= 0 !== s2 >= 0) { p = i1; a = i2; b = i0; sp = s1; sa = s2; sb = s0; } else if (s2 >= 0 !== s0 >= 0 && s2 >= 0 !== s1 >= 0) { p = i2; a = i0; b = i1; sp = s2; sa = s0; sb = s1; }
      const f = sp / (sp - sa), g = sp / (sp - sb), X = T[p * 3], Y = T[p * 3 + 1], Z = T[p * 3 + 2], x = X + (T[a * 3] - X) * f - c.x, y = Y + (T[a * 3 + 1] - Y) * f - c.y, z = Z + (T[a * 3 + 2] - Z) * f - c.z, xx = X + (T[b * 3] - X) * g - c.x, yy = Y + (T[b * 3 + 1] - Y) * g - c.y, zz = Z + (T[b * 3 + 2] - Z) * g - c.z, e0 = ux * x + uy * y + uz * z, e1 = vx * x + vy * y + vz * z, e2 = ux * xx + uy * yy + uz * zz, e3 = vx * xx + vy * yy + vz * zz;
      if (e0 * e0 + e1 * e1 > wide * wide) continue; const l = Math.sqrt((e2 - e0) * (e2 - e0) + (e3 - e1) * (e3 - e1)); cx += (e0 + e2) / 2 * l; cy += (e1 + e3) / 2 * l; sum += l; L[nL++] = e0; L[nL++] = e1; L[nL++] = e2; L[nL++] = e3; }
    const R = new Float32Array(RING), turn = RING / (Math.PI * 2), o = (ROUND + m * RING / 4) * 4; if (nL < 12 || !(sum > 0)) { R.fill(q.r * k * 0.6); nL = 0; } else { cx /= sum; cy /= sum; c.addScaledVector(u, cx).addScaledVector(v, cy); }
    for (let i = 0; i < nL; i += 4) { const x = L[i] - cx, y = L[i + 1] - cy, X = L[i + 2] - cx, Y = L[i + 3] - cy; let a = Math.atan2(Y, X) - Math.atan2(y, x); a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); const N = Math.min(RING, Math.ceil(a * turn * 1.5) + 1); for (let j = 0; j <= N; j++) { const f = j / N, h = x + (X - x) * f, g = y + (Y - y) * f, b = Math.round(((Math.atan2(g, h) * turn) % RING + RING) % RING) % RING, r = Math.hypot(h, g); if (r > R[b]) R[b] = r; } }
    let most = 0; for (let i = 0; i < RING; i++) { if (!R[i]) { let a = 1, b = 1; while (a < RING && !R[(i - a + RING) % RING]) a++; while (b < RING && !R[(i + b) % RING]) b++; const p = R[(i - a + RING) % RING], r = R[(i + b) % RING]; D[o + i] = p + (r - p) * a / (a + b); } else D[o + i] = R[i]; if (D[o + i] > most) most = D[o + i]; } q.far = most * 1.03 || q.r; }
  colours(s, dye) { ['', 'top', 'under', 'legs', 'hair', 'shoes', '', ''].forEach((n, i) => { const h = n && dye[n]; if (h) { _k.set(h); s.set(DYE + i, Math.sqrt(_k.r), Math.sqrt(_k.g), Math.sqrt(_k.b), i === 1 && dye.white ? 1 : 0); } else s.set(DYE + i, 0.749, 0.749, 0.749, 0); }); }

  // off they go
  throw(s, A, E, d, how, f, at) {
    const K = s.K, r = s.c.rag, N = K.at, comp = s.comp, big = how === 'bang' || how === 'stomp', mid = _a.copy(A[N.chest]).lerp(A[N.head], 0.4).clone(), flat = _b.set(d.x, 0, d.z).clone(); if (flat.lengthSq() < 0.01) flat.set(rnd(-1, 1), 0, rnd(-1, 1)); flat.normalize(); const held = this.held(s.c), v = V(), w = V(); if (how === 'rip' && held) { for (const q of r.list) q.body.wakeUp(); return; }      // (each hand's still got its bit: they go where the hands go)
    for (let k = 0; k < s.n; k++) { let i = 0; while (comp[i] !== k) i++; const name = r.defs[i].name, low = i === N.pelvis, top = i === N.chest; const o = _c.addVectors(A[i], E[i]).multiplyScalar(0.5).sub(mid); o.y *= 0.5; if (o.lengthSq() < 1e-4) o.set(rnd(-1, 1), 0.4, rnd(-1, 1)); o.normalize();
      if (big) { const p = how === 'stomp' ? 0.75 : 1; v.copy(flat).multiplyScalar((low ? 1.2 : 2.4) * f * p).addScaledVector(o, rnd(2.2, 3.8) * p); v.y = Math.abs(v.y) * 0.5 + rnd(2, 4.2) * p; w.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(low ? 3 : 10); }
      else if (low && s.cuts[0].half) { v.copy(flat).multiplyScalar(0.35 * f); w.set(flat.z, 0, -flat.x).multiplyScalar(rnd(-0.6, 1.2)); }
      else if (low || top && s.cuts[0].half) { const p = low ? 1.1 : how === 'beam' ? 0.9 : 1.9; v.copy(flat).multiplyScalar(p * f).setY(low ? 0.3 : 0.7); w.set(flat.z, 0, -flat.x).multiplyScalar(low ? 1.5 : 2.4); }
      else { const p = how === 'beam' ? 0.5 : how === 'rip' ? 0.15 : 1; v.copy(flat).multiplyScalar(2.6 * f * p).addScaledVector(o, 1.4 * p); v.y = name === 'head' ? 2.2 + 1.6 * f * p : Math.max(0.6, v.y) + 0.9 * f * p; w.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(4 + 5 * p); }
      if (held && how !== 'bang') { v.multiplyScalar(0.2); w.multiplyScalar(0.2); }
      _c.copy(A[i]); for (let j = 0; j < K.n; j++) if (comp[j] === k) { const b = r.list[j].body, P = b.position, q = _d.crossVectors(w, _n.set(P.x - _c.x, P.y - _c.y, P.z - _c.z)); b.velocity.set(v.x + q.x, v.y + q.y, v.z + q.z); b.angularVelocity.set(w.x, w.y, w.z); b.wakeUp(); } s.vy[k] = 0; } }
  held(c) { const P = this.g.player; return !!(P && (P.hands || []).some(h => h.heldWho === c)) || c.state === 'grabbed'; }

  // ---------------------------------------------------------------- red: the army's own (army_foot.js: never your way, and never near your eyes), as much of it as they have
  get squad() { const A = this.H.raid && this.H.raid.army; return A && A.S && A.S.loose ? A.S : null; }
  red(s, d, how) { const S = this.squad, big = how === 'bang' || how === 'stomp', P = s.K.at; for (const q of s.cuts) { _n.copy(q.n).multiplyScalar(0.7).addScaledVector(d, 0.6); if (q.half) _n.addScaledVector(q.n, -0.7).setY(0.7); _n.normalize(); this.spray(q.c, _n, big ? 7 : 16); } const p = s.P0[P.chest]; if (S) { S.splat(_a.copy(p), big ? 0.6 : s.cuts[0].half ? 0.5 : 0.34, 0.35); if (big) S.splat(_a.set(p.x + rnd(-0.7, 0.7), p.y, p.z + rnd(-0.7, 0.7)), 0.4, 0.5); }
    sound(how === 'rip' || how === 'punch' || how === 'kick' ? 'rip' : 'cut', s.cuts[0].c, big ? 1.1 : 1); if (big) sound('thud', p, 1, 0.02); sound('yell', p, 0.8, 0.12); if (big && this.H.fx) this.H.fx.dust(p, 8, 0.7); }
  spray(p, d, n) { const S = this.squad; if (S) { S.spray(p, d, n); S.loose.live = Math.max(1, S.loose.live); return; }
    // (they're not here yet: only the mist of it)
    const X = this.H.fx, E = this.H.eye; if (!X || p.distanceTo(E) < 1) return; _a.subVectors(p, E).normalize(); for (let i = 0; i < Math.min(9, n); i++) { const o = X.one(), k = rnd(0.8, 3); o.long = rnd(0.18, 0.42); o.drag = 3.5; o.fall = 5; o.x = p.x; o.y = p.y; o.z = p.z; o.u = d.x * k + rnd(-1, 1); o.v = d.y * k + rnd(0, 1.6); o.w = d.z * k + rnd(-1, 1); const b = o.u * _a.x + o.v * _a.y + o.w * _a.z; if (b < 0) { o.u -= _a.x * b; o.v -= _a.y * b; o.w -= _a.z * b; } o.s = rnd(0.05, 0.15); o.grow = 1.5; X.hue(o, '#7d0709', rnd(0.6, 1)); o.a = 0.75; } }

  // ---------------------------------------------------------------- every picture
  // where each part's got to, and each piece's cuts with it
  place(s) {
    const r = s.c && s.c.rag, K = s.K, D = s.D, B = s.geo.boundingSphere, dt = s.dt || 0; if (r) { const ease = Math.exp(-dt * 5); let lo = 1e9; const F = this.g.room; for (let i = 0; i < K.n; i++) { const b = r.list[i].body, q = _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).multiply(_r.copy(s.Q0[i]).invert()); s.off[i].multiplyScalar(ease); s.QT[i].copy(q); s.PT[i].copy(s.P0[i]).applyQuaternion(q).negate().add(s.off[i]); s.PT[i].x += b.position.x; s.PT[i].y += b.position.y; s.PT[i].z += b.position.z; const y = F.floorTop ? F.floorTop(b.position.x, b.position.z) : F.floorAt ? F.floorAt(b.position.x, b.position.z) : 0; if (y < lo) lo = y; } s.floor = lo || 0; this.bones(s, r, s.live, 3); s.mat.userData.U.uFloor.value = s.floor + 0.002; }
    for (let i = 0; i < K.n; i++) { const q = s.QT[i], p = s.PT[i]; s.set(DELTA + i * 2, q.x, q.y, q.z, q.w); s.set(DELTA + i * 2 + 1, p.x, p.y, p.z, 0); }
    _u.set(1e9, 1e9, 1e9); _n.set(-1e9, -1e9, -1e9); for (let k = 0; k < s.n; k++) { let i = 0; while (s.comp[i] !== k) i++; this.now(s, i, s.P0[i], _a); s.set(PIECE + k, _a.x, _a.y, _a.z, 1); } for (let i = 0; i < K.n; i++) { this.now(s, i, s.P0[i], _a); _u.min(_a); _n.max(_a); } B.center.addVectors(_u, _n).multiplyScalar(0.5); B.radius = _u.distanceTo(_n) / 2 + 0.6;
    for (const q of s.caps) { this.now(s, q.by, q.q.c, _a); _b.copy(q.q.n).multiplyScalar(q.sg).applyQuaternion(s.QT[q.by]); const o = CAP + (q.k * CAPS + q.m) * 3; s.set(o, _b.x, _b.y, _b.z, -_b.dot(_a)); s.set(o + 1, _a.x, _a.y, _a.z, q.q.far); _b.copy(q.q.u).applyQuaternion(s.QT[q.by]); s.set(o + 2, _b.x, _b.y, _b.z, (q.j + 1) * q.sg); }
    s.tex.needsUpdate = true; }
  now(s, i, p, out) { return out.copy(p).applyQuaternion(s.QT[i]).add(s.PT[i]); }
  update(dt) {
    if (this.dead) return; dt = Math.min(dt, 0.06); this.t += dt; if ((this.due -= dt) <= 0) { this.due = 0.4; this.tidy(); for (const s of this.all) if (s.busy) this.level(s); if (this.H.on) this.ready(); }
    for (const s of this.all) { if (!s.busy) continue; s.t += dt; s.dt = dt; const c = s.c; for (let i = 0; i < 2 && s.todo < s.cuts.length; i++, s.todo++) this.edge(s, s.cuts[s.todo], s.todo);
      if (c) { if (c.gone) { s.c = null; s.hid.length = 0; this.unmute(s, c); c.inBits = false; continue; } const r = c.rag; r.strength = 0; this.hush(c); this.place(s); this.lands(s, r); this.drips(s, dt); let v = 0; for (const q of r.list) { const b = q.body.velocity; v = Math.max(v, Math.hypot(b.x, b.y, b.z)); } s.calm = v < 0.35 ? s.calm + dt : 0; const h = this.held(c); if (h && s.t < 30) s.calm = 0; else if (s.t > 1.6 && s.calm > 0.35 || s.t > (h ? 30 : Math.min(9, (s.let_ || 0) + 5))) this.end(s); if (h) s.let_ = s.t; continue; }
      s.still += dt; if (s.t < 4) this.drips(s, dt); if (!s.sink && s.still > 16) s.sink = 1e-3; if (s.sink) { s.sink += dt; s.mat.userData.U.uFloor.value = -1e4; for (const p of s.PT) p.y -= dt * 0.22; for (let b = 0; b < s.K.bones; b++) s.D[(s.live + b * 3 + 1) * 4 + 3] -= dt * 0.22; this.place(s); if (s.sink > 1.6) this.lose(s); } } }
  // (a thump as each piece comes down)
  lands(s, r) { for (let k = 0; k < s.n; k++) { let i = 0; while (s.comp[i] !== k) i++; const b = r.list[i].body, y = b.velocity.y, was = s.vy[k]; s.vy[k] = y; if (was < -1.6 && y > -0.5 && this.t - s.loud > 0.12) { s.loud = this.t; _a.set(b.position.x, b.position.y, b.position.z); sound('thud', _a, clamp(-was * 0.16, 0.25, 0.8)); if (this.H.fx && was < -3) this.H.fx.dust(_a, 3, 0.35, '#8d8a80'); } } }
  drips(s, dt) { if (s.t > 2.5 || Math.random() > dt * 9) return; const q = s.caps[Math.random() * s.caps.length | 0]; if (!q) return; this.now(s, q.by, q.q.c, _a); const S = this.squad; if (S && Math.random() < 0.45) { S.loose.drip(_a, 1, 0.25); S.loose.live = Math.max(1, S.loose.live); } else this.spray(_a.clone(), UP, 1); }
  unmute(s, c) { for (const k of s.mute || []) { delete c[k]; if (s.own && s.own[k]) c[k] = s.own[k]; } s.mute = s.own = null; }

  // all lying still: their joints back, their body given back, and what's left of them's only a picture
  end(s) {
    const c = s.c; if (!c) return; s.c = null; s.dt = 0; const r = c.rag, P = this.g.player; for (const h of (P && P.hands) || []) if (h.heldWho === c) try { P.releaseTommy(h); } catch (e) {}
    r.joints.length = 0; r.joints.push(...s.was); for (const j of s.cutJ) if (r.jointsOn) r.world.addConstraint(j.c); s.was = s.cutJ = null; r.setMode('anim'); r.flung = false; if (s.scene) s.scene.add(r.group); r.group.visible = false; for (const [o, p] of s.hid) { p.add(o); o.visible = false; } s.hid.length = 0; this.unmute(s, c); c.inBits = false; c.state = 'idle'; c.stateT = 0; c.fx.visible = false;
    const F = this.H.folk; if (F && F.gone) F.gone(c); else if (c.crowd) c.crowd.puffed(c); else if (c.N && !c.kept) c.N.putAway(c); }
  lose(s) { if (s.c) this.end(s); s.busy = false; s.mesh.visible = false; s.geo.instanceCount = 0; s.caps = []; s.n = 0; }
  // (too many about: whichever's been lying there longest goes)
  oldest(n) { for (const s of this.all.filter(q => q.busy && !q.sink && !q.c).sort((a, b) => b.still - a.still)) { if (n <= 0) return; n -= s.n; s.sink = 1e-3; } }
  off() { for (const s of this.all) if (s.busy) this.lose(s); this.run++; for (const K of [...this.kits.values()]) if (K !== 'no') this.free(K); this.kits.clear(); }
  dispose() { this.dead = true; this.off(); if (this.mat) this.mat.dispose(); this.mat = null; }
}
export default FolkBits;
