// THE PARK'S TREES: poplars, willow scrub, the weeping willow, ordinary broad trees, birches, golden shrubs and silvery bushes, thousands of them, in three drawings.
//
//   startTrees()             start fetching their pictures (with the rest of the park's)
//   const T = new ParkTrees(root)
//   T.set(list)              every tree there is: { x, y, z, ry, k (size), kind (an id: 'pk-poplar'..., or its number), tint (0..255) }
//   T.update(x, z, seen)     when you've moved or turned: seen(dx, dz, r): is something r wide that far off in view?      T.tick(dt, camera): each picture
//   T.dispose()              KINDS: the seven, how tall and wide each is at size 1
//
// NEAR: all its leaves, on a few thousand cards. FURTHER: the same tree on five hundred bigger ones. FAR: a picture of the near one, taken from the side you're on, that turns to
// face you, and is lit by the same sun (its other half says which way every dot of it faces). The shapes are kept as pictures too, that the chip reads its corners from,
// so any mixture of kinds is one drawing: one near, one further, one far. Nothing pops: a tree's cards go down to nothing one by one as the next picture of it comes up
// behind them, all worked out on the chip from how far off it is. Big trees keep their leaves from further away; where a lot stand together, less far (so a thicket never costs more than a few trees do).
// The shapes, the leaves and the far pictures are made by tools/park/trees_*.py, .mjs and .cjs (assets/park/trees.tex, trees.web).
import * as THREE from 'three';
import * as PM from './park_mat.js';
import { canAstc } from '../famtex.js';
import { PHONE, antialias } from '../quality.js';
import { WIND } from '../wind.js';
import { KINDS, NEARQ, MIDQ, SHEET } from './park_treeshape.js';
export { KINDS };

/*<files>*/const FILES = {"trees.tex": "d97cef9c", "trees.web": "a55db871"};/*</files>*/
const N = KINDS.length, ROWN = NEARQ * 4 / 1024, ROWM = MIDQ * 4 / 1024, NUMBER = Object.fromEntries(KINDS.map((k, i) => [k.id, i])), FARAT = [[0, 512], [512, 256], [768, 256], [1024, 256], [1280, 256], [1536, 256], [1792, 256]];
const NEAR = 24, MID = 62, BAND = 5, FEW = PHONE ? 6 : 9, MANY = PHONE ? 44 : 64;      // (metres, for a tree 7 m tall; how far each change is spread over; how many of each at the most before they start changing sooner)
const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format, 8: THREE.RGBA_ASTC_8x8_Format }, num = (v) => (+v).toFixed(4);

// ---------------------------------------------------------------- fetching
const get = async (f) => { const u = './assets/park/' + f + '?v=' + (FILES[f] || 0); let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
let fetched = null, SET = null, users = 0; const rest = () => new Promise(r => setTimeout(r));
export function startTrees() { if (!fetched) { fetched = get(canAstc() ? 'trees.tex' : 'trees.web'); fetched.catch(() => { fetched = null; }); } return fetched; }
async function load() {
  const a = canAstc(), b = await startTrees(), buf = a ? await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : await b.arrayBuffer(), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, T = {}; await rest();
  const rows = N * (ROWN + ROWM), len = rows * 4096; for (const [k, A, type, form, o] of [['P', Int16Array, THREE.ShortType, 'RGBA16I', 0], ['Q', Uint16Array, THREE.UnsignedShortType, 'RGBA16UI', len * 2]]) { const t = T[k] = new THREE.DataTexture(new A(buf.slice(at + H.shapes[0] + o, at + H.shapes[0] + o + len * 2)), 1024, rows, THREE.RGBAIntegerFormat, type); t.internalFormat = form; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 4; t.needsUpdate = true; }
  for (const [k, srgb] of [['leaf', true], ['c', true], ['n', false]]) { const L = H[k], lv = []; let t; for (const [width, height, o, l] of L.levels) lv.push(a ? { width, height, data: new Uint8Array(buf, at + o, l) } : await createImageBitmap(new Blob([new Uint8Array(buf, at + o, l)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); await rest();
    if (a) t = new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[L.block]); else { t = new THREE.Texture(lv[0]); t.mipmaps = lv; t.flipY = false; t.premultiplyAlpha = false; }
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; t.anisotropy = k === 'leaf' ? 4 : 2; t.needsUpdate = true; T[k] = t; }
  for (const t of Object.values(T)) t.userData.keep = true; fetched = null; return T;
}

// ---------------------------------------------------------------- how they're drawn
const U = { tP: { value: null }, tQ: { value: null }, tLeaf: { value: null }, tFar: { value: null }, tFace: { value: null }, uEye: { value: new THREE.Vector3() }, uCut: { value: new THREE.Vector4(NEAR, MID, BAND, 0) }, uT: WIND.time, uD: WIND.dir, uS: WIND.strength };
const COMMON = `attribute vec4 at, how; uniform vec3 uEye; uniform vec4 uCut; varying vec3 vTree;
// at: where it stands, its size.  how: which way round it is, its kind, its own tint, how far its changes are pushed out (big trees further)
vec3 tone( float t ) { float a = fract( t * 7.31 ), b = fract( t * 3.17 + 0.37 ); return ( 0.88 + 0.24 * a ) * vec3( 0.93 + 0.17 * b, 1.0, 1.05 - 0.17 * b ); }
float off( ) { return distance( uEye.xz, at.xz ) / how.w; }`;
const VERT = `precision highp isampler2D; precision highp usampler2D; uniform isampler2D tP; uniform usampler2D tQ; uniform float uT, uS; uniform vec2 uD; varying vec2 vLeaf; ` + COMMON;
// (part: which corner of which card this is; the card shrinks about its own middle)
const PLACE = `
  bool near = how.y < 99.5; float kind = near ? how.y : how.y - 100.0; int row = near ? int( kind + 0.5 ) * ${ROWN} : ${N * ROWN} + int( kind + 0.5 ) * ${ROWM}, v = gl_VertexID, w = ( v & ~3 ) | ( ( v + 2 ) & 3 );
  vec4 pk = vec4( texelFetch( tP, ivec2( v & 1023, row + ( v >> 10 ) ), 0 ) ); vec3 po = vec3( texelFetch( tP, ivec2( w & 1023, row + ( w >> 10 ) ), 0 ).xyz ) / 2048.0; uvec4 q = texelFetch( tQ, ivec2( v & 1023, row + ( v >> 10 ) ), 0 );
  float own = float( q.w & 255u ) / 255.0, leafy = float( q.w >> 8 ) / 63.0, d = off(), gone = near ? smoothstep( uCut.x, uCut.x + uCut.z, d ) : max( smoothstep( uCut.y, uCut.y + uCut.z * 1.6, d ), 1.0 - smoothstep( uCut.x - uCut.z, uCut.x, d ) ), size = 1.0 - smoothstep( own * 0.7, own * 0.7 + 0.3, gone );
  vec3 pp = mix( ( pk.xyz / 2048.0 + po ) * 0.5, pk.xyz / 2048.0, size ); float hi = pp.y; vec2 fo = vec2( float( q.x & 255u ), float( q.x >> 8 ) ) / 127.5 - 1.0; vec3 pn = vec3( fo.x, 1.0 - abs( fo.x ) - abs( fo.y ), fo.y ); if ( pn.y < 0.0 ) pn.xz = ( 1.0 - abs( pn.zx ) ) * vec2( pn.x < 0.0 ? - 1.0 : 1.0, pn.z < 0.0 ? - 1.0 : 1.0 );
  float rc = cos( how.x ), rs = sin( how.x ); pp *= at.w; pp = vec3( pp.x * rc + pp.z * rs, pp.y, pp.z * rc - pp.x * rs ) + at.xyz; pn = vec3( pn.x * rc + pn.z * rs, pn.y, pn.z * rc - pn.x * rs );
  if ( d < 60.0 ) { float ph = pp.x * 0.37 + pp.z * 0.29, g = uS * ( 0.55 + 0.45 * sin( dot( pp.xz, uD ) * 0.23 - uT * 1.7 ) * ( 0.6 + 0.4 * sin( pp.x * 0.047 - pp.z * 0.061 + uT * 0.41 ) ) ), rock = sin( uT * 1.3 + ph ) * 0.6 + sin( uT * 0.71 + ph * 1.9 ) * 0.4;
    float by = hi * hi * 0.0024 * leafy + ( kind > 1.5 && kind < 2.5 ? leafy * 0.05 * sin( uT * 1.1 + own * 9.0 + hi * 0.8 ) : 0.0 ); pp.xz += uD * by * g * ( 0.55 + 0.45 * rock ) + vec2( - uD.y, uD.x ) * by * 0.3 * g * sin( uT * 0.93 + ph * 1.3 );
    pp += leafy * 0.012 * ( 0.3 + g ) * smoothstep( 30.0, 12.0, d ) * vec3( sin( uT * 5.3 + pp.x * 7.1 + pp.y * 5.3 ), 0.45 * sin( uT * 6.7 + pp.z * 6.1 ), cos( uT * 4.9 + pp.z * 6.9 + pp.y * 4.7 ) ); }
  vLeaf = vec2( q.yz ) / vec2( ${num(SHEET[0])}, ${num(SHEET[1])} ); vTree = tone( how.z ) * ( pk.w / 8192.0 );`;
const FARV = `varying vec2 vLeaf; varying vec3 vR, vF, vUp; varying float vCome; ` + COMMON + `
const vec4 FR[${N}] = vec4[${N}]( ${KINDS.map((k, i) => `vec4( ${num(k.far[0])}, ${num(k.far[1])}, ${num(-0.02 * k.h)}, ${num(FARAT[i][0])} )`).join(', ')} ); const float FH[${N}] = float[${N}]( ${FARAT.map(a => num(a[1])).join(', ')} );`;
const FARPLACE = `
  int kd = int( how.y + 0.5 ); vec4 fr = FR[ kd ]; vec2 to = uEye.xz - at.xz; float d = length( to ), dn = d / how.w; to /= max( d, 0.01 ); vec2 co = vec2( gl_VertexID == 1 || gl_VertexID == 2 ? 1.0 : 0.0, gl_VertexID > 1 ? 1.0 : 0.0 );
  float turn = atan( to.x, to.y ) - how.x, side = mod( floor( turn / ${num(Math.PI / 4)} + 0.5 ), 8.0 ), flip = side > 3.5 ? - 1.0 : 1.0; if ( side > 3.5 ) side -= 4.0;
  vCome = smoothstep( uCut.y - uCut.z, uCut.y, dn ); vec3 right = vec3( to.y, 0.0, - to.x ); vec2 sz = fr.xy * at.w * ( vCome > 0.0 ? 1.0 : 0.0 ); vec3 pp = at.xyz + right * ( co.x - 0.5 ) * sz.x + vec3( 0.0, fr.z * at.w * ( vCome > 0.0 ? 1.0 : 0.0 ) + co.y * sz.y, 0.0 ), pn = vec3( to.x, 0.0, to.y );
  vLeaf = vec2( ( side * 256.0 + ( flip > 0.0 ? co.x : 1.0 - co.x ) * 253.0 + 1.5 ) / 1024.0, ( fr.w + ( 1.0 - co.y ) * ( FH[ kd ] - 3.0 ) + 1.5 ) / 2048.0 ); vR = normalize( mat3( viewMatrix ) * right ) * flip; vF = normalize( mat3( viewMatrix ) * pn ); vUp = normalize( viewMatrix[ 1 ].xyz ); vTree = tone( how.z );`;
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_POINT_LIGHTS > 0 \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, ''), LAMBERT = THREE.ShaderChunk.lights_lambert_pars_fragment.replace('saturate( dot( geometryNormal, directLight.direction ) )', 'saturate( dot( geometryNormal, directLight.direction ) * 0.82 + 0.18 )');      // (light gets round a leaf, and a little of the way through it)
const EDGE = `#ifdef ALPHA_TO_COVERAGE
  diffuseColor.a = clamp( ( diffuseColor.a - 0.5 ) / max( fwidth( diffuseColor.a ), 0.0001 ) + 0.5, 0.0, 1.0 ); if ( diffuseColor.a < 0.02 ) discard;
#else
  if ( diffuseColor.a < 0.5 ) discard;
#endif`;
function make(far) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.name = far ? 'park: far trees' : 'park: trees'; m.userData.eyeOwn = m.userData.keep = true; m.alphaTest = 0.5; m.alphaToCoverage = antialias(); m.forceSinglePass = true;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (far ? FARV : VERT)).replace('#include <beginnormal_vertex>', (far ? FARPLACE : PLACE) + '\nvec3 objectNormal = pn;').replace('#include <begin_vertex>', 'vec3 transformed = pp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLeaf; varying vec3 vTree; ' + (far ? 'uniform sampler2D tFar, tFace; varying vec3 vR, vF, vUp; varying float vCome;' : 'uniform sampler2D tLeaf;'))
      .replace('#include <map_fragment>', far ? `vec4 tx = texture2D( tFar, vLeaf ); { vec2 g = floor( vLeaf * vec2( 1024.0, 2048.0 ) ); float h = fract( 52.9829189 * fract( dot( g, vec2( 0.06711056, 0.00583715 ) ) ) ); if ( h >= vCome ) discard; } diffuseColor = vec4( tx.rgb * vTree, tx.a );` : 'vec4 tx = texture2D( tLeaf, vLeaf ); diffuseColor = vec4( tx.rgb * vTree, tx.a );')
      .replace('#include <alphatest_fragment>', EDGE).replace('#include <normal_fragment_begin>', far ? 'vec3 fc = texture2D( tFace, vLeaf ).xyz * 2.0 - 1.0; vec3 normal = normalize( vR * fc.x + vUp * fc.y + vF * fc.z ); vec3 nonPerturbedNormal = normal;' : 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')      // (a leaf's as light from the back as from the front)
      .replace('#include <lights_lambert_pars_fragment>', LAMBERT).replace('#include <lights_fragment_begin>', LIGHTS); if (PM.sunny) PM.sunny(sh); };
  m.customProgramCacheKey = () => (far ? 'park-trees-far-1' : 'park-trees-1') + (PM.sunny ? 's' : ''); return m;
}
// a lot of the same few corners, each lot at its own place
function many(quads, room, stay) { const g = new THREE.InstancedBufferGeometry(), I = new Uint16Array(quads * 6); for (let i = 0; i < quads; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  for (const k of ['at', 'how']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4); if (!stay) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); g.userData.keep = true; return g; }

// ---------------------------------------------------------------- the trees
export class ParkTrees {
  constructor(root) {
    this.root = root; this.dead = false; this.list = []; this.n = 0; this.ready = false; this.cut = [NEAR, MID]; this.aim = [NEAR, MID]; this.stats = { near: 0, mid: 0, all: 0 }; users++; this.m = [make(false), make(true)];
    const mesh = (g, m, name, order) => { const o = new THREE.Mesh(g, m); o.name = name; o.userData.live = o.userData.park = true; o.raycast = () => {}; o.matrixAutoUpdate = false; o.frustumCulled = false; o.visible = false; o.renderOrder = order; root.add(o); return o; };
    this.near = mesh(many(NEARQ, FEW * 3), this.m[0], 'park: trees, near', 0); this.mid = mesh(many(MIDQ, MANY * 3), this.m[0], 'park: trees', 0); this.far = mesh(many(1, 1, true), this.m[1], 'park: trees, far', 1);
    (SET || (SET = load())).then((T) => { if (this.dead) return; U.tP.value = T.P; U.tQ.value = T.Q; U.tLeaf.value = T.leaf; U.tFar.value = T.c; U.tFace.value = T.n; this.ready = true; this.dirty = true; this.show(); }, (e) => { SET = null; console.warn('the trees', e); });
  }
  set(list) {
    const L = this.list = list.map((t) => { const kind = typeof t.kind === 'number' ? t.kind : NUMBER[t.kind] ?? 3, k = t.k || 1, K = KINDS[kind]; return { x: t.x, y: t.y || 0, z: t.z, ry: t.ry || 0, k, kind, tint: ((t.tint || 0) & 255) / 255, far: Math.min(1.9, Math.max(0.5, K.h * k / 7)), r: K.w * k * 0.6, d: 0 }; }); this.n = L.length;
    const g = many(1, Math.max(1, L.length), true), A = g.attributes.at.array, H = g.attributes.how.array; L.forEach((t, i) => this.write(A, H, i, t, t.kind)); g.instanceCount = L.length; this.far.geometry.dispose(); this.far.geometry = g; this.dirty = true; this.show();
  }
  write(A, H, i, t, kind) { const o = i * 4; A[o] = t.x; A[o + 1] = t.y; A[o + 2] = t.z; A[o + 3] = t.k; H[o] = t.ry; H[o + 1] = kind; H[o + 2] = t.tint; H[o + 3] = t.far; }
  show() { this.far.visible = this.ready && this.n > 0; if (!this.ready) this.near.visible = this.mid.visible = false; }
  update(x, z, seen) {
    if (this.dead || !this.n) return; const N1 = this.N1 || (this.N1 = []), M1 = this.M1 || (this.M1 = []); N1.length = M1.length = 0; const [cn, cm] = this.cut, a = BAND * 1.6 + 1.5; this.x = x; this.z = z;
    for (const t of this.list) { const dx = t.x - x, dz = t.z - z, q = dx * dx + dz * dz, r = (MID + a) * t.far; if (q > r * r) continue; t.d = Math.sqrt(q) / t.far; if (t.d > NEAR + a && t.d > cm + a) continue; const on = seen(dx, dz, t.r + 1.5); if (t.d < NEAR + a) N1.push(t); if (on && t.d < cm + a && t.d > cn - BAND - 1.5) M1.push(t); t.on = on; }
    const by = (p, q) => p.d - q.d; N1.sort(by); M1.sort(by);
    // (too many close together: the further ones of them change sooner)
    this.aim[0] = Math.max(6, Math.min(NEAR, N1.length > FEW ? N1[FEW].d - BAND : NEAR)); this.aim[1] = Math.max(30, Math.min(MID, M1.length > MANY ? M1[MANY].d - BAND : cm < MID ? cm + 4 : MID));
    if (this.first !== false) { this.first = false; this.cut[0] = this.aim[0]; this.cut[1] = this.aim[1]; }
    for (const [m, L, room, plus] of [[this.near, N1.filter(t => t.on && t.d < cn + BAND + 1.5), FEW * 3, 0], [this.mid, M1, MANY * 3, 100]]) { const g = m.geometry, n = Math.min(L.length, room), A = g.attributes.at, H = g.attributes.how; for (let i = 0; i < n; i++) this.write(A.array, H.array, i, L[i], L[i].kind + plus); g.instanceCount = n; m.visible = this.ready && n > 0; if (n) for (const b of [A, H]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); b.needsUpdate = true; } }
    this.stats.near = this.near.geometry.instanceCount; this.stats.mid = this.mid.geometry.instanceCount; this.stats.all = this.n;
  }
  tick(dt, cam) { if (this.dead) return; U.uEye.value.setFromMatrixPosition(cam.matrixWorld); const c = this.cut, s = Math.min(1, dt) * 6; for (let i = 0; i < 2; i++) c[i] += Math.max(-s * (1 + i), Math.min(s * (1 + i), this.aim[i] - c[i])); U.uCut.value.set(c[0], c[1], BAND, 0); }
  dispose() { this.dead = true; for (const o of [this.near, this.mid, this.far]) { o.removeFromParent(); o.geometry.dispose(); } for (const m of this.m) m.dispose(); if (--users <= 0) { const s = SET; SET = null; users = 0; if (s) s.then((T) => { for (const t of Object.values(T)) t.dispose(); }, () => {}); } }
}
