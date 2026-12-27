// THE PARK'S TREES, its reeds and its garden shrubs: poplars, willow scrub, the weeping willow, ordinary broad trees, birches, golden shrubs and silvery bushes,
// the reeds along the dike, and clipped, loose and red shrubs in the gardens. Eleven thousand of them, in four drawings.
//
//   startTrees()             start fetching their pictures (with the rest of the park's)
//   const T = new ParkTrees(root)
//   T.set(list)              every one there is: { x, y, z, ry, k (size), kind (an id: 'pk-poplar'..., or its number), tint (0..255) }
//   T.update(x, z, seen, pressed)      when you've moved or turned: seen(dx, dz, r): is something r wide that far off in view?  pressed(x, z): is a car standing on it? (just the small ones)
//   T.tick(dt, camera)       each picture      T.dispose()      KINDS: what there is, how tall and wide each is at size 1
//
// NEAR: all its leaves, on a few thousand cards. FURTHER: the same tree on five hundred bigger ones. SMALL things (reeds, shrubs) have one shape, for when you're next to them.
// FAR: a picture of the real thing, taken from the side you're on, that turns to face you, and is lit by the same sun (its other half says which way every dot of it faces).
// The shapes are kept as pictures too, that the chip reads its corners from, so any mixture of kinds is one drawing: one near, one further, one of small things, one far.
// Nothing pops: a tree's cards go down to nothing one by one as the next picture of it comes up behind them, all worked out on the chip from how far off it is.
// Big trees keep their leaves from further away; where a lot stand together, less far (so a thicket never costs more than a few trees do).
// The shapes, the leaves and the far pictures are made by tools/park/trees_*.py, .mjs and .cjs (assets/park/trees.tex, trees.web).
import * as THREE from 'three';
import { nearestFirst } from '../nearest.js';
import { SUN, LIGHTS as SUNLIT, shade } from './outsun.js';
import { BEHIND } from '../sunside.js';
import { fetch } from '../line.js';      // (each in its turn)
import { HAZE, CAB, hazy } from './park_mat.js';
import { canAstc } from '../famtex.js';
import { PHONE, antialias } from '../quality.js';
import { WIND } from '../wind.js';
import { KINDS, NEARQ, MIDQ, SMALLQ, SMALL, SHEET, FARSHEET, HOLLOW } from './park_treeshape.js';
export { KINDS };

/*<files>*/const FILES = {"trees.tex": "b38a5527", "trees.web": "80e2d393"};/*</files>*/
const N = KINDS.length, ROWN = NEARQ * 4 / 1024, ROWM = MIDQ * 4 / 1024, ROWS = SMALLQ * 4 / 1024, NUMBER = Object.fromEntries(KINDS.map((k, i) => [k.id, i]));
const NEAR = 24, MID = 62, BAND = 5, CLOSE = 13, SBAND = 2.5, SLIM = PHONE || /Quest|OculusBrowser/i.test(navigator.userAgent), FEW = SLIM ? 5 : 9, MANY = SLIM ? 40 : 64, LOTS = SLIM ? 120 : 230;      // (metres, for a tree 7 m tall; how far each change is spread over. CLOSE, SBAND: the small ones. How many of each at the most, LOTS all round you, before they start changing sooner; fewer on phones and headsets)
const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format, 8: THREE.RGBA_ASTC_8x8_Format }, num = (v) => (+v).toFixed(4);

// ---------------------------------------------------------------- fetching
const get = async (f) => { const u = './assets/park/' + f + '?v=' + (FILES[f] || 0); let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
let fetched = null, SET = null, users = 0; const rest = () => new Promise(r => setTimeout(r));
export function startTrees() { if (!fetched) { fetched = get(canAstc() ? 'trees.tex' : 'trees.web'); fetched.catch(() => { fetched = null; }); } return fetched; }
async function load() {
  const a = canAstc(), b = await startTrees(), buf = a ? await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : await b.arrayBuffer(), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, T = {}; await rest();
  const rows = SMALL * (ROWN + ROWM) + (N - SMALL) * ROWS, len = rows * 4096; for (const [k, A, type, form, o] of [['P', Int16Array, THREE.ShortType, 'RGBA16I', 0], ['Q', Uint16Array, THREE.UnsignedShortType, 'RGBA16UI', len * 2]]) { const t = T[k] = new THREE.DataTexture(new A(buf.slice(at + H.shapes[0] + o, at + H.shapes[0] + o + len * 2)), 1024, rows, THREE.RGBAIntegerFormat, type); t.internalFormat = form; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 4; t.needsUpdate = true; }
  for (const [k, srgb] of [['leaf', true], ['c', true], ['n', false]]) { const L = H[k], lv = []; let t; for (const [width, height, o, l] of L.levels) lv.push(a ? { width, height, data: new Uint8Array(buf, at + o, l) } : await createImageBitmap(new Blob([new Uint8Array(buf, at + o, l)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); await rest();
    if (a) t = new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[L.block]); else { t = new THREE.Texture(lv[0]); t.mipmaps = lv; t.flipY = false; t.premultiplyAlpha = false; }
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; t.anisotropy = k === 'leaf' ? 4 : 2; if (a && PHONE) t.onUpdate = () => { t.onUpdate = null; t.mipmaps = []; }; t.needsUpdate = true; T[k] = t; }      // (on the chip: a phone's own copy goes. They're fetched afresh for another house)
  for (const t of Object.values(T)) t.userData.keep = true; fetched = null; return T;
}

// ---------------------------------------------------------------- how they're drawn
const U = { ...CAB, tP: { value: null }, tQ: { value: null }, tLeaf: { value: null }, tFar: { value: null }, tFace: { value: null }, uEye: { value: new THREE.Vector3() }, uCut: { value: new THREE.Vector4(NEAR, MID, BAND, CLOSE) }, uT: WIND.time, uD: WIND.dir, uS: WIND.strength };
const LEAF = [[1.68, 1.86, 1.75, 0.66], [0.84, 0.97, 1.6, 0.58], [1.35, 1.50, 2.0, 0.85], [0.76, 0.82, 1.05, 0.5], [0.76, 0.78, 0.95, 0.58], [0.85, 0.8, 0.7, 0.95], [1.12, 1.0, 1.0, 0.38], [0.80, 1.14, 1.1, 0.68], [0.68, 0.72, 0.85, 0.5], [0.68, 0.72, 0.85, 0.5], [0.9, 0.58, 0.7, 0.62]];
const COMMON = `attribute vec4 at, how; uniform vec3 uEye; uniform vec4 uCut; varying vec3 vTree, vSun;
// at: where it stands, its size.  how: which way round it is, its kind, its own tint, how far its changes are pushed out (big ones further; less than nothing: pressed flat)
// (LEAF: each kind's own colour on top of its leaves', and how much sun its leaves take)
const vec4 LEAF[${N}] = vec4[${N}]( ${LEAF.map(k => `vec4( ${k.map(num).join(', ')} )`).join(', ')} );
vec3 tone( float t ) { float a = fract( t * 7.31 ), b = fract( t * 3.17 + 0.37 ); return ( 0.88 + 0.24 * a ) * vec3( 0.93 + 0.17 * b, 1.0, 1.05 - 0.17 * b ); }
// (where the light that gets to this spot comes into the tree: that's where it's asked whether something else's shade is over it. Its own shade is in the way its leaves face, and in its hollows)
vec3 sunward( vec3 p, float wide ) { const vec3 S = vec3( ${SUN.toArray().map(num).join(', ')} ); vec2 o = p.xz - at.xz; vec2 h = S.xz; float a = dot( h, h ), b = dot( o, h ), c = dot( o, o ) - wide * wide; return p + S * max( 0.0, ( - b + sqrt( max( 0.0, b * b - a * c ) ) ) / a ) - OSUP; }
// (reeds: gold mostly, some gone to rust, some green yet, in streaks along the bank)
vec3 gilt( float t ) { return t > 0.78 ? vec3( 1.25, 0.92, 0.88 ) : vec3( 1.0 ); }      // (the weeping willows by the clubhouse are a pale yellowy green, the ones behind the pool house a fresher one: the photos of each)
vec3 reedy( float t ) { float a = 0.35 * fract( t * 5.77 + 0.13 ) + 0.65 * ( 0.5 + 0.5 * sin( at.x * 0.31 + at.z * 0.47 + 2.2 * sin( at.z * 0.13 - at.x * 0.09 ) ) ); return a < 0.5 ? vec3( 1.0 ) : a < 0.64 ? vec3( 0.96, 0.93, 0.85 ) : vec3( 0.74, 0.86, 0.72 ); }
float off( ) { return distance( uEye.xz, at.xz ) / abs( how.w ); }`;
// (osShade looks a stride on towards the sun by itself: taken off again)
const HOWWIDE = `\nconst float WIDE[${N}] = float[${N}]( ${KINDS.map(k => num(k.w * 0.5 + 0.35)).join(', ')} ); const vec3 OSUP = vec3( ${SUN.toArray().map(v => num(v * 0.75)).join(', ')} );\n`;
const VERT = `precision highp isampler2D; precision highp usampler2D; uniform isampler2D tP; uniform usampler2D tQ; uniform float uT, uS; uniform vec2 uD; uniform vec4 uCab, uCabS; varying vec2 vLeaf; ` + COMMON;
// (part: which corner of which card this is; the card shrinks about its own middle)
const PLACE = `
  bool near = how.y < 99.5, small = how.y > 199.5; float kind = near ? how.y : small ? how.y - 200.0 : how.y - 100.0; int row = near ? int( kind + 0.5 ) * ${ROWN} : small ? ${SMALL * (ROWN + ROWM)} + ( int( kind + 0.5 ) - ${SMALL} ) * ${ROWS} : ${SMALL * ROWN} + int( kind + 0.5 ) * ${ROWM}, v = gl_VertexID, w = ( v & ~3 ) | ( ( v + 2 ) & 3 );
  vec4 pk = vec4( texelFetch( tP, ivec2( v & 1023, row + ( v >> 10 ) ), 0 ) ); vec3 po = vec3( texelFetch( tP, ivec2( w & 1023, row + ( w >> 10 ) ), 0 ).xyz ) / 2048.0; uvec4 q = texelFetch( tQ, ivec2( v & 1023, row + ( v >> 10 ) ), 0 );
  float own = float( q.w & 255u ) / 255.0, leafy = float( q.w >> 8 ) / 63.0, d = off(), gone = small ? smoothstep( uCut.w, uCut.w + ${num(SBAND)}, d ) : near ? smoothstep( uCut.x, uCut.x + uCut.z, d ) : max( smoothstep( uCut.y, uCut.y + uCut.z * 1.6, d ), 1.0 - smoothstep( uCut.x - uCut.z, uCut.x, d ) ), size = 1.0 - smoothstep( own * 0.7, own * 0.7 + 0.3, gone );
  vec3 pp = mix( ( pk.xyz / 2048.0 + po ) * 0.5, pk.xyz / 2048.0, size ); float hi = pp.y; if ( how.w < 0.0 ) pp *= vec3( 1.25, 0.16, 1.25 ); vec2 fo = vec2( float( q.x & 255u ), float( q.x >> 8 ) ) / 127.5 - 1.0; vec3 pn = vec3( fo.x, 1.0 - abs( fo.x ) - abs( fo.y ), fo.y ); if ( pn.y < 0.0 ) pn.xz = ( 1.0 - abs( pn.zx ) ) * vec2( pn.x < 0.0 ? - 1.0 : 1.0, pn.z < 0.0 ? - 1.0 : 1.0 );
  float rc = cos( how.x ), rs = sin( how.x ); pp *= at.w; pp = vec3( pp.x * rc + pp.z * rs, pp.y, pp.z * rc - pp.x * rs ) + at.xyz; pn = vec3( pn.x * rc + pn.z * rs, pn.y, pn.z * rc - pn.x * rs );
  // (leaves that'd be in the car with you: not there. park_mat.js, under())
  if ( uCab.w > 0.5 && leafy > 0.0 && d < 40.0 ) { vec3 m = ( pk.xyz / 2048.0 + po ) * 0.5; if ( how.w < 0.0 ) m *= vec3( 1.25, 0.16, 1.25 ); m *= at.w; m = vec3( m.x * rc + m.z * rs, m.y, m.z * rc - m.x * rs ) + at.xyz; vec2 c = m.xz - uCab.xy; if ( dot( c, c ) < 9.0 && m.y > uCab.z - 0.2 && m.y < uCab.z + 1.75 && abs( c.x * uCabS.y - c.y * uCabS.x ) < uCabS.z + 0.12 && abs( c.x * uCabS.x + c.y * uCabS.y ) < uCabS.w + 0.12 ) pp = m; }
  if ( d < 60.0 ) { float ph = pp.x * 0.37 + pp.z * 0.29, g = uS * ( 0.55 + 0.45 * sin( dot( pp.xz, uD ) * 0.23 - uT * 1.7 ) * ( 0.6 + 0.4 * sin( pp.x * 0.047 - pp.z * 0.061 + uT * 0.41 ) ) ), rock = sin( uT * 1.3 + ph ) * 0.6 + sin( uT * 0.71 + ph * 1.9 ) * 0.4;
    float by = hi * hi * ( small ? ( kind < 7.5 ? 0.075 : 0.022 ) : 0.0024 ) * leafy + ( kind > 1.5 && kind < 2.5 ? leafy * 0.05 * sin( uT * 1.1 + own * 9.0 + hi * 0.8 ) : 0.0 ); pp.xz += uD * by * g * ( 0.55 + 0.45 * rock ) + vec2( - uD.y, uD.x ) * by * 0.3 * g * sin( uT * 0.93 + ph * 1.3 );
    pp += leafy * 0.012 * ( 0.3 + g ) * smoothstep( 30.0, 12.0, d ) * vec3( sin( uT * 5.3 + pp.x * 7.1 + pp.y * 5.3 ), 0.45 * sin( uT * 6.7 + pp.z * 6.1 ), cos( uT * 4.9 + pp.z * 6.9 + pp.y * 4.7 ) ); }
  vLeaf = vec2( q.yz ) / vec2( ${num(SHEET[0])}, ${num(SHEET[1])} ); vec4 lf = LEAF[ int( kind + 0.5 ) ]; float hol = pk.w / 8192.0; vTree = tone( how.z ) * ( kind > 6.5 && kind < 7.5 ? reedy( how.z ) : kind > 1.5 && kind < 2.5 ? gilt( how.z ) : vec3( 1.0 ) ) * lf.rgb * pow( hol, ${num(HOLLOW[0])} ); vSun = vec3( osShade( sunward( pp, WIDE[ int( kind + 0.5 ) ] * at.w ) ) * lf.w * pow( hol, ${num(HOLLOW[1])} ), 0.0, 0.0 );`;
const FARV = `varying vec2 vLeaf; varying vec3 vR, vF, vUp; varying float vCome, vGlow; ` + COMMON + `
const vec4 FR[${N}] = vec4[${N}]( ${KINDS.map((k) => `vec4( ${num(k.far[0])}, ${num(k.far[1])}, ${num(-0.02 * k.h)}, 0.0 )`).join(', ')} ), FA[${N}] = vec4[${N}]( ${KINDS.map((k) => `vec4( ${k.pic.map(num).join(', ')} )`).join(', ')} );`;
const FARPLACE = `
  int kd = int( how.y + 0.5 ); vec4 fr = FR[ kd ], fa = FA[ kd ]; bool small = how.y > ${num(SMALL - 0.5)}; vec2 to = uEye.xz - at.xz; float d = length( to ), dn = d / how.w; to /= max( d, 0.01 ); vec2 co = vec2( gl_VertexID == 1 || gl_VertexID == 2 ? 1.0 : 0.0, gl_VertexID > 1 ? 1.0 : 0.0 );
  float turn = atan( to.x, to.y ) - how.x, side = mod( floor( turn / ${num(Math.PI / 4)} + 0.5 ), 8.0 ), flip = side > 3.5 ? - 1.0 : 1.0; if ( side > 3.5 ) side -= 4.0;
  vCome = small ? smoothstep( uCut.w - ${num(SBAND)}, uCut.w, dn ) * ( 1.0 - smoothstep( 300.0, 380.0, d ) ) : smoothstep( uCut.y - uCut.z, uCut.y, dn ); vec3 right = vec3( to.y, 0.0, - to.x ); vec2 sz = fr.xy * at.w * ( vCome > 0.0 ? 1.0 : 0.0 ); vec3 pp = at.xyz + right * ( co.x - 0.5 ) * sz.x + vec3( 0.0, fr.z * at.w * ( vCome > 0.0 ? 1.0 : 0.0 ) + co.y * sz.y, 0.0 ), pn = vec3( to.x, 0.0, to.y );
  vLeaf = vec2( fa.x + side * fa.z + ( flip > 0.0 ? co.x : 1.0 - co.x ) * ( fa.z - 3.0 ) + 1.5, fa.y + ( 1.0 - co.y ) * ( fa.w - 3.0 ) + 1.5 ) / vec2( ${num(FARSHEET[0])}, ${num(FARSHEET[1])} ); vR = normalize( mat3( viewMatrix ) * right ) * flip; vF = normalize( mat3( viewMatrix ) * pn ); vUp = normalize( viewMatrix[ 1 ].xyz ); vTree = tone( how.z ) * ( kd == 7 ? reedy( how.z ) : kd == 2 ? gilt( how.z ) : vec3( 1.0 ) ) * LEAF[ kd ].rgb; vGlow = LEAF[ kd ].w * 2.0; vSun = sunward( pp + pn * WIDE[ kd ] * at.w * 0.5, WIDE[ kd ] * at.w );`;
// (never indoors, so it needn't ask)
const LIGHTS = SUNLIT.replace(BEHIND, '').replace(/vec3 osP = [\s\S]*?osOut = smoothstep\([^;]*;\s*\}/, 'vec3 osP = vSun; float osOut = 1.0;').replace('getHemisphereLightIrradiance( hemisphereLights[ 1 ], geometryNormal )', 'getHemisphereLightIrradiance( hemisphereLights[ 1 ], geometryNormal ) * vec3( 1.00, 0.92, 0.45 )'), LAMBERT = THREE.ShaderChunk.lights_lambert_pars_fragment.replace('saturate( dot( geometryNormal, directLight.direction ) )', 'saturate( dot( geometryNormal, directLight.direction ) * 0.78 + 0.22 )').replace('irradiance = dotNL * directLight.color;', 'irradiance = ( vec3( dotNL ) + saturate( - dot( geometryNormal, directLight.direction ) ) * vec3( 0.06, 0.07, 0.025 ) ) * directLight.color;');      // (light gets round a leaf, and a little of the way through it, golden; and what reaches the shady side has come through and off other leaves, so it's green, not the blue of the sky)
const EDGE = `#ifdef ALPHA_TO_COVERAGE
  diffuseColor.a = clamp( ( diffuseColor.a - 0.5 ) / max( fwidth( diffuseColor.a ), 0.0001 ) + 0.5, 0.0, 1.0 ); if ( diffuseColor.a < 0.02 ) discard;
#else
  if ( diffuseColor.a < 0.5 ) discard;
#endif`;
function make(far) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.name = far ? 'park: far trees' : 'park: trees'; m.userData.eyeOwn = m.userData.keep = true; m.alphaTest = 0.5; m.alphaToCoverage = antialias(); m.forceSinglePass = true;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, shade.uniforms); hazy(sh, true); const field = shade.pars.replace('uniform sampler2D osField;', 'uniform highp sampler2D osField;');
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + field + HOWWIDE + (far ? FARV : VERT)).replace('#include <beginnormal_vertex>', (far ? FARPLACE : PLACE) + '\nvec3 objectNormal = pn;').replace('#include <begin_vertex>', 'vec3 transformed = pp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLeaf; varying vec3 vTree, vSun; ' + (far ? field : '\n#define OS_SHADE\nfloat osShade( vec3 p ) { return p.x; }\n') + (far ? 'uniform sampler2D tFar, tFace; varying vec3 vR, vF, vUp; varying float vCome, vGlow;' : 'uniform sampler2D tLeaf;'))
      .replace('#include <map_fragment>', far ? `vec4 tx = texture2D( tFar, vLeaf ); { vec2 g = vLeaf * vec2( ${num(FARSHEET[0])}, ${num(FARSHEET[1])} ), w = fwidth( g ) / 3.5; g = floor( ( g + 1.7 * sin( g.yx * 0.9 ) ) / 3.5 ); float h = fract( 52.9829189 * fract( dot( g, vec2( 0.06711056, 0.00583715 ) ) ) ); if ( h >= vCome ) discard; tx.rgb *= 1.0 + 0.5 * ( h - 0.5 ) * ( 1.0 - smoothstep( 0.35, 0.9, max( w.x, w.y ) ) ); } diffuseColor = vec4( tx.rgb * vTree, tx.a );` : 'vec4 tx = texture2D( tLeaf, vLeaf ); diffuseColor = vec4( tx.rgb * vTree, tx.a );')
      .replace('#include <alphatest_fragment>', EDGE).replace('#include <normal_fragment_begin>', far ? 'vec3 fc = texture2D( tFace, vLeaf ).xyz; float fSun = fc.z * vGlow; fc = fc * 2.0 - 1.0; fc.z = sqrt( max( 0.0, 1.0 - dot( fc.xy, fc.xy ) ) ); vec3 normal = normalize( vR * fc.x + vUp * fc.y + vF * fc.z ); vec3 nonPerturbedNormal = normal;' : 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')      // (a leaf's as light from the back as from the front)
      .replace('#include <lights_lambert_pars_fragment>', LAMBERT).replace('#include <lights_fragment_begin>', far ? LIGHTS.replace('osShade( osP )', 'osShade( osP ) * fSun') : LIGHTS).replace('#include <fog_fragment>', HAZE); };
  m.customProgramCacheKey = () => far ? 'park-trees-far-12' : 'park-trees-13'; return m;
}
// a lot of the same few corners, each lot at its own place
function many(quads, room, stay) { const g = new THREE.InstancedBufferGeometry(), I = new Uint16Array(quads * 6); for (let i = 0; i < quads; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  for (const k of ['at', 'how']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4); if (!stay) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); g.userData.keep = true; return g; }

// SWING-MOD-START
// (each square of land, each small tree and each big one asked about in a little piece of its own. They're asked by the thousand, but only as you look round: all in one long piece, the browser
//  never got round to making it quick, and every sum in it left a number behind. AT: where you are, which way you're looking, and how far each kind's wanted, handed over once)
const AT = new Float64Array(8);
function among(c, V, all, seen) { const cx = c.x - AT[0], cz = c.z - AT[1], cd = Math.sqrt(cx * cx + cz * cz), q = cd - c.r; if (q > c.reach) return false; if (!(q > 50)) return true; const f = cx * AT[2] + cz * AT[3]; return V ? (all ? cd < 70 || f > -0.25 * cd : f > V[3] * cd - (c.r + 6) * 1.1 - 1.5) : seen(cx, cz, c.r + 6); }
function littleOne(t, V, all, seen, pressed) { const dx = t.x - AT[0], dz = t.z - AT[1], q = dx * dx + dz * dz, r = AT[4] * t.far; if (q > r * r) return false; const e = Math.sqrt(q), f = dx * AT[2] + dz * AT[3]; t.d = e / t.far; t.on = V ? (all ? e < 70 || f > -0.25 * e : f > V[3] * e - (t.r + 0.8) * 1.1 - 1.5) : seen(dx, dz, t.r + 0.8); t.flat = !!pressed && q < 60 && pressed(t.x, t.z); return true; }
function bigOne(t, V, all, seen) { const dx = t.x - AT[0], dz = t.z - AT[1], q = dx * dx + dz * dz, r = AT[5] * t.far; if (q > r * r) return 0; const e = Math.sqrt(q), d = t.d = e / t.far; if (d > NEAR + BAND * 1.6 + 1.5 && d > AT[6]) return 0; const f = dx * AT[2] + dz * AT[3]; t.on = V ? (all ? e < 70 || f > -0.25 * e : f > V[3] * e - (t.r + 1.5) * 1.1 - 1.5) : seen(dx, dz, t.r + 1.5); return (d < NEAR + BAND * 1.6 + 1.5 ? 1 : 0) | (t.on && d < AT[6] && d > AT[7] ? 2 : 0); }
// (forty looks round at them all, one at a time, while the house is still coming in, and nothing done with the answers: update() works every one of them out again. The browser only makes a sum quick once it's done it
//  thousands of times, and each one till then leaves a number behind: the first twenty looks left six million bytes, just as you first turned your head. Now that's all done with before you're in)
let known = false;
function* practise(cells) { const V = new Float64Array([0, 0, 0, 0.3]), N1 = [], M1 = [], S1 = [], no = () => false; for (let k = 0; k < 40; k++) { const a = k * 0.7; V[0] = Math.sin(a); V[1] = Math.cos(a); AT[0] = 0; AT[1] = 0; AT[2] = V[0]; AT[3] = V[1]; AT[4] = CLOSE + SBAND + 1.5; AT[5] = MID + BAND * 1.6 + 1.5; AT[6] = AT[5]; AT[7] = NEAR - BAND - 1.5; let nN = 0, nM = 0, nS = 0;
  for (let ci = 0; ci < cells.length; ci++) { const c = cells[ci]; if (!among(c, V, k % 8 === 7, no)) continue; const L = c.L; for (let i = 0; i < L.length; i++) { const t = L[i]; if (t.small) { if (littleOne(t, V, k % 8 === 7, no, null)) S1[nS++] = t; continue; } const q = bigOne(t, V, k % 8 === 7, no); if (q & 1) N1[nN++] = t; if (q & 2) M1[nM++] = t; } } nearestFirst(N1, nN); nearestFirst(M1, nM); nearestFirst(S1, nS); yield; } }
// SWING-MOD-END
// ---------------------------------------------------------------- the trees
export class ParkTrees {
  constructor(root) {
    this.root = root; this.dead = false; this.list = []; this.n = 0; this.ready = false; this.cut = [NEAR, MID, CLOSE]; this.aim = [NEAR, MID, CLOSE]; this.cells = []; this.has = new Set(); this.stats = { near: 0, mid: 0, small: 0, all: 0 }; users++; this.m = [make(false), make(true)];
    const mesh = (g, m, name, order) => { const o = new THREE.Mesh(g, m); o.name = name; o.userData.live = o.userData.park = true; o.raycast = () => {}; o.matrixAutoUpdate = false; o.frustumCulled = false; o.visible = false; o.renderOrder = order; root.add(o); return o; };
    this.near = mesh(many(NEARQ, FEW * 3), this.m[0], 'park: trees, near', 0); this.mid = mesh(many(MIDQ, MANY * 3), this.m[0], 'park: trees', 0); this.small = mesh(many(SMALLQ, LOTS), this.m[0], 'park: reeds and shrubs', 0); this.far = mesh(many(1, 1, true), this.m[1], 'park: trees, far', 1);
    (SET || (SET = load())).then((T) => { if (this.dead) return; U.tP.value = T.P; U.tQ.value = T.Q; U.tLeaf.value = T.leaf; U.tFar.value = T.c; U.tFace.value = T.n; this.ready = true; this.dirty = true; this.show(); }, (e) => { SET = null; console.warn('the trees', e); });
  }
  set(list) { for (const _ of this.setting(list)); }
  // (a bit at a time: pace.js slowly(). It's not in till the end, and if there's been another list since it's that one that stands)
  *setting(list) {
    const turn = this.turn = (this.turn || 0) + 1, over = () => this.turn !== turn || this.dead; let done = 0;
    const at = new Map(), L = []; for (const t of list) { if (!(++done & 255)) yield; L.push(((t) => { const kind = typeof t.kind === 'number' ? t.kind : NUMBER[t.kind] ?? 3, k = t.k || 1, K = KINDS[kind], small = kind >= SMALL; return { x: t.x, y: t.y || 0, z: t.z, ry: t.ry || 0, k, kind, small, tint: ((t.tint || 0) & 255) / 255, far: small ? Math.min(1.4, Math.max(0.7, k)) : Math.min(kind === 2 ? 1.15 : 1.6, Math.max(0.5, K.h * k / 7)), r: K.w * k * 0.6, d: 0, on: false, flat: false }; })(t)); }
    // (a square of land at a time, so what's a long way off needn't be asked about one by one)
    yield; for (const t of L) { const i = Math.floor(t.x / 24), j = Math.floor(t.z / 24), key = i * 4096 + j; let c = at.get(key); if (!c) at.set(key, c = { x: i * 24 + 12, z: j * 24 + 12, r: 17, reach: 0, L: [] }); c.L.push(t); c.reach = Math.max(c.reach, (t.small ? CLOSE + SBAND + 2 : MID + BAND * 1.6 + 2) * t.far); } const cells = [...at.values()];
    // (from far off a reed bed is all one: a smaller clump between each and its nearest few, so they run together, never past the edge of the bed)
    const F = []; for (const c of cells) { yield; const R = c.L.filter(t => t.kind === 7); for (let i = 0; i < R.length; i++) { const p = R[i]; let m = 0; for (let j = i + 1; j < R.length && m < 2; j++) { const q = R[j], d = Math.hypot(p.x - q.x, p.z - q.z); if (d < 0.9 || d > 2.8 || Math.abs(p.y - q.y) > 0.9) continue; m++; const e = ((i * 7 + j * 13) % 10) / 10, k = 0.72 + 0.25 * e; F.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 0.05, z: (p.z + q.z) / 2, ry: e * 6.28, k: (p.k + q.k) / 2 * k, kind: 7, tint: e, far: p.far, flat: false }); } } }
    const g = many(1, Math.max(1, L.length + F.length), true), A = g.attributes.at.array, H = g.attributes.how.array; let n = 0; for (const c of cells) { yield; for (const t of c.L) this.write(A, H, n++, t, t.kind); } for (const t of F) this.write(A, H, n++, t, t.kind); g.instanceCount = n; if (!known) { known = true; yield* practise(cells); } if (over()) { g.dispose(); return; }
    this.list = L; this.n = L.length; this.N1 = this.M1 = this.S1 = null; this.has = new Set(L.map(t => t.kind)); this.cells = cells; this.fill2 = F.length; this.far.geometry.dispose(); this.far.geometry = g; this.dirty = true; this.show();
  }
  write(A, H, i, t, kind) { const o = i * 4; A[o] = t.x; A[o + 1] = t.y; A[o + 2] = t.z; A[o + 3] = t.k; H[o] = t.ry; H[o + 1] = kind; H[o + 2] = t.tint; H[o + 3] = t.flat ? -t.far : t.far; }
  show() { this.far.visible = this.ready && this.n > 0; if (!this.ready) this.near.visible = this.mid.visible = this.small.visible = false; }
  update(x, z, seen, pressed) {
    if (this.dead || !this.n) return; const N1 = this.N1 || (this.N1 = []), M1 = this.M1 || (this.M1 = []), S1 = this.S1 || (this.S1 = []), cut = this.cut, cn = cut[0], cm = cut[1], cs = cut[2], a = BAND * 1.6 + 1.5, b = SBAND + 1.5; this.x = x; this.z = z; let nN = 0, nM = 0, nS = 0;      // (the same three lists every time, and how many are in each: emptied and filled again they were made afresh, a bit longer at a time)
    // (which way you're looking, from park.js look(): the same sum as its seen(), but done here. Asked one tree at a time it left a heap of old numbers behind, thousands a look, just as you turn your head, for the browser to stop and clear up)
    const V = seen.v, fx = V ? V[0] : 0, fz = V ? V[1] : 0, all = !!V && V[2] > 0, CS = this.cells;
    AT[0] = x; AT[1] = z; AT[2] = fx; AT[3] = fz; AT[4] = Math.min(CLOSE, cs + 4) + b; AT[5] = MID + a; AT[6] = cm + a; AT[7] = cn - BAND - 1.5;
    for (let ci = 0; ci < CS.length; ci++) { const c = CS[ci]; if (!among(c, V, all, seen)) continue;
      const CL = c.L; for (let i = 0; i < CL.length; i++) { const t = CL[i]; if (t.small) { if (littleOne(t, V, all, seen, pressed)) S1[nS++] = t; continue; } const k = bigOne(t, V, all, seen); if (k & 1) N1[nN++] = t; if (k & 2) M1[nM++] = t; } }
    nearestFirst(N1, nN); nearestFirst(M1, nM); nearestFirst(S1, nS);
    // (too many close together: the further ones of them change sooner)
    this.aim[0] = Math.max(6, Math.min(NEAR, nN > FEW ? N1[FEW].d - BAND : NEAR)); this.aim[1] = Math.max(30, Math.min(MID, nM > MANY ? M1[MANY].d - BAND : cm < MID ? cm + 4 : MID)); this.aim[2] = Math.max(4.5, Math.min(CLOSE, nS > LOTS ? S1[LOTS].d - SBAND : CLOSE));
    if (this.first !== false) { this.first = false; for (let i = 0; i < 3; i++) this.cut[i] = this.aim[i]; }
    this.fill(this.near, N1, nN, cn + BAND + 1.5, FEW * 3, 0); this.fill(this.mid, M1, nM, 1e9, MANY * 3, 100); this.fill(this.small, S1, nS, cs + b, LOTS, 200); this.stats.near = this.near.geometry.instanceCount; this.stats.mid = this.mid.geometry.instanceCount; this.stats.small = this.small.geometry.instanceCount; this.stats.all = this.n;
  }
  fill(m, L, count, far, room, plus) { const g = m.geometry, A = g.attributes.at, H = g.attributes.how; let n = 0; for (let i = 0; i < count && n < room; i++) { const t = L[i]; if (t.on && t.d < far) this.write(A.array, H.array, n++, t, t.kind + plus); } g.instanceCount = n; m.visible = this.ready && n > 0; if (n) { A.clearUpdateRanges(); A.addUpdateRange(0, n * 4); A.needsUpdate = true; H.clearUpdateRanges(); H.addUpdateRange(0, n * 4); H.needsUpdate = true; } }
  tick(dt, cam) { if (this.dead) return; U.uEye.value.setFromMatrixPosition(cam.matrixWorld); const c = this.cut, s = Math.min(1, dt) * 6; for (let i = 0; i < 3; i++) { const v = i === 1 ? s * 2 : s; c[i] += Math.max(-v, Math.min(v, this.aim[i] - c[i])); } U.uCut.value.set(c[0], c[1], BAND, c[2]); }
  dispose() { this.dead = true; for (const o of [this.near, this.mid, this.small, this.far]) { o.removeFromParent(); o.geometry.dispose(); } for (const m of this.m) m.dispose(); if (--users <= 0) { const s = SET; SET = null; users = 0; if (s) s.then((T) => { const L = Object.values(T); for (const t of L) t.dispose(); for (const k of ['tP', 'tQ', 'tLeaf', 'tFar', 'tFace']) if (L.includes(U[k].value)) U[k].value = null; }, () => {}); } }
}
