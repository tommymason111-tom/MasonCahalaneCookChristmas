// THE THINGS YOU CAN PICK UP, MODELLED FROM TOMMY'S PHOTOS (assets/things/, made by tools/things/: each one shaped and painted in
// Blender by code, its fine detail baked into a picture). A file of shapes and a page of pictures for the things in both houses, and one for
// each house's own; every solid thing in a file wears the same material, so however many there are they're drawn together (loose.js, foods.js).
//
//   load(place)          fetch and unpack them (both houses' and this one's); start() begins the fetching early
//   pictures()           (a phone) the house is begun as soon as their shapes are here, and their pictures come while it's built: wait for this before anything's drawn (main.js, warm-tex)
//   has(id) / size(id)   is there one, and how big is it, in metres
//   parts(id, how)       its shapes and materials: [[shape, material], ...] (the solid part, then its glass if it has any), standing with the middle
//                        of its bottom at nought, facing +Z. how: { k: bigger, turn: [x, y, z] (radians), mid: true (nought at its middle), at: [x, y, z] }
//   build(id, how)       the same as a group of meshes
//   swaying(material)    the same material, moving in the wind (wind.js: the shape has to carry aWind)
//   sharpen(renderer)    phones and headsets: the full-size pictures, once they're here
import * as THREE from 'three';
import { canAstc } from './famtex.js';
import { PHONE } from './quality.js';
import { careful } from './xmas/blackbox.js';
import { firstOf } from './perf.js';
import PACKS from './thingpacks.js';
import { makeWindy } from './wind.js';
import { fetch } from './line.js';      // (each in its turn)
import { picture } from './pace.js'; import { sharper, unzip, bits } from './sharper.js'; import { once, unzipped } from './spare.js';
import * as round from './roundroom.js'; import { thinned, through } from './thin.js';      // (the room that's in a shiny thing; what the light comes through)
import * as spruce from './streetfir.js'; import * as firs from './firs.js';      // (the Christmas trees: fetched with everything else here, and drawn their own way)
import * as greens from './greens.js';      // (the hedges, shrubs, pots and house plants, grown a leaf at a time)

const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format }, BASE = './assets/things/', HAVE = ['both', 'sandybay', 'tewkes', 'cars'], ALSO = { tewkes: ['seatstk'], sandybay: ['seatssb'] };      // (HAVE: which files there are. ALSO: a house's other files: its seats and soft things)
const NEWER = new Set(Object.values(ALSO).flat());      // (one of these has the last word on a thing that's in two)
const SETS = new Map(), T = new Map(), MADE = new Map();      // (a file's name -> its pictures and material; a thing -> its shape; a shape turned or sized some way)

// ---------------------------------------------------------------- how they shine
// The normal picture has the bumps in its red and green, and how shiny it is in its blue: up to 0.45 plain (bread .. glaze), over 0.55 metal
// (foil, chrome). What a shiny thing shows is a room: pale ceiling, darker floor, two windows and a warm lamp, softer the duller it is,
// and as bright as the light that's really falling on it there.
const ROOM = round.SEE + `
  float thBox( vec3 r, vec3 d, vec2 h, float b ) { vec3 t = normalize( vec3( d.z, 0.0, - d.x ) ), u = cross( d, t ); float k = dot( r, d ); vec2 p = abs( vec2( dot( r, t ), dot( r, u ) ) ) / max( k, 0.05 );
    vec2 e = smoothstep( h + b, max( h - b, vec2( 0.0 ) ), p ); return k > 0.0 ? e.x * e.y : 0.0; }
  vec3 thRoom( vec3 thP, vec3 r, float g ) { vec3 thC = vec3( 0.0 ); float thI = rrIn( thP ); if ( thI > 0.0 ) { thC = rrSee( thP, r, 5.5 * ( 1.0 - g ) ); if ( thI >= 1.0 ) return thC; }      // (the room it's in: roundroom.js. Where there's no picture of it, a made-up one)
    float b = mix( 0.85, 0.035, g ), soft = 1.0 / ( 1.0 + b * 7.0 ); vec3 c = mix( vec3( 0.33, 0.27, 0.22 ), vec3( 1.0, 0.97, 0.92 ), smoothstep( - 0.12 - b, 0.3 + b, r.y ) );
    c *= 1.0 - 0.3 * exp( - r.y * r.y / ( 0.03 + b * b ) );
    c += vec3( 0.93, 1.0, 1.1 ) * ( 7.0 * soft ) * ( thBox( r, normalize( vec3( 0.62, 0.32, 0.72 ) ), vec2( 0.26, 0.36 ), b * 0.6 + 0.02 ) + 0.8 * thBox( r, normalize( vec3( - 0.78, 0.3, - 0.5 ) ), vec2( 0.22, 0.34 ), b * 0.6 + 0.02 ) );
    c += vec3( 1.15, 0.92, 0.64 ) * ( 6.0 * soft ) * smoothstep( 0.965 - b * 0.55, 0.985 + b * 0.02, dot( r, normalize( vec3( - 0.25, 0.94, 0.2 ) ) ) ); return mix( c, thC, thI ); }`;
// (out of doors: the street outside Nan's itself, all round, in one small picture (tools/things/street.py): straight up in the middle, the horizon a diamond round it. r: which way; g: how clear, 0..1. How far off its houses are is
// allowed for (thAt: how far from the car's middle), so what's in the paint slides along the side of the car as you walk past. thDay: how bright the open sky is just now: a car in the shade still shows a bright sky. The sun's a glint of
// its own, wherever it's really on the car)
const STREET = { value: null }, SKY = `
  uniform sampler2D thStreet; varying vec3 thAt;
  float thDay() { vec3 c = ambientLightColor;
#if NUM_HEMI_LIGHTS > 0
    for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) c += hemisphereLights[ i ].skyColor;
#endif
    return dot( c, vec3( 0.3, 0.5, 0.2 ) ) * RECIPROCAL_PI; }
  vec3 thSky( vec3 r, float g ) { r = normalize( r * 9.0 + thAt - vec3( 0.0, 1.0, 0.0 ) ); float f = max( 6.0 * ( 1.0 - g ), log2( max( 1.0, 150.0 * length( fwidth( r ) ) ) ) ); r /= abs( r.x ) + abs( r.y ) + abs( r.z );
    vec2 p = r.y >= 0.0 ? r.xz : ( 1.0 - abs( r.zx ) ) * vec2( r.x < 0.0 ? - 1.0 : 1.0, r.z < 0.0 ? - 1.0 : 1.0 ); vec3 c = textureLod( thStreet, p * 0.5 + 0.5, f ).rgb; return c * c * 6.0; }`;
const AT = { vertex: (sh) => { sh.uniforms.thStreet = STREET; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 thAt;').replace('#include <project_vertex>', `#include <project_vertex>
#if defined( USE_BATCHING )
  thAt = mat3( modelMatrix ) * mat3( batchingMatrix ) * transformed;
#elif defined( USE_INSTANCING )
  thAt = mat3( modelMatrix ) * ( instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
#else
  thAt = mat3( modelMatrix ) * transformed;
#endif`); } };
const LIT = `
  vec3 thWhite = ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) / max( diffuseColor.rgb, vec3( 0.004 ) ); float thLit = dot( thWhite, vec3( 0.3, 0.5, 0.2 ) );
  vec3 thR = normalize( ( vec4( reflect( - geometryViewDir, normal ), 0.0 ) * viewMatrix ).xyz ); float thF = pow( 1.0 - saturate( dot( normal, geometryViewDir ) ), 5.0 );`;
// (the sun itself in a car's paint and chrome: a small hot spot, and a haze round it, only where it's really shining on it)
const GLINT = `
#if NUM_DIR_LIGHTS > 0
  float thH = max( 0.0, dot( reflect( - geometryViewDir, thS ), directionalLights[ 0 ].direction ) ); vec3 thB = directionalLights[ 0 ].color * RECIPROCAL_PI * smoothstep( 0.02, 0.25, dot( reflectedLight.directDiffuse / max( diffuseColor.rgb, vec3( 0.004 ) ), vec3( 0.3, 0.5, 0.2 ) ) ) * thG * thG; thE += thB * ( 60.0 * pow( thH, 900.0 ) + 1.6 * pow( thH, 40.0 ) );
#endif
`;
// (a car's paint shines smoothly over its curves, not over the grain of its picture; but where the picture really dips, at the edge of a door, it catches the light there. Its chrome keeps every ridge)
const SMOOTH = 'vec3 thS = normalize( mix( nonPerturbedNormal, normal, thN.z > 0.5 ? 1.0 : 0.08 + 0.92 * smoothstep( 0.12, 0.4, length( mapN.xy ) ) ) );';
// (paint with metal in it, the shine between plain and metal: brighter square on, deeper as it turns away, and a wide soft glow of its own colour where the sky is)
const FLAKE = ' float thP = smoothstep( 0.453, 0.468, thN.z ) * ( 1.0 - thM ); outgoingLight *= 1.0 + thP * ( 0.55 * dot( normal, geometryViewDir ) - 0.35 ); outgoingLight += thP * 0.30 * diffuseColor.rgb * thSky( thR, 0.35 ) * thLit;';
// (the cars: lit from under by the grey of the road and their own insides, not the green of the lawn)
const GREY = THREE.ShaderChunk.lights_pars_begin.replace('vec3 irradiance = mix( hemiLight.groundColor,', 'vec3 irradiance = mix( vec3( dot( hemiLight.groundColor, vec3( 0.3, 0.5, 0.2 ) ) ),');
function solid(map, nrm, car = false, dyed = false, cabin = false, corners = false) { const both = car && !dyed;      // (both: the family's cars' outsides and every car's inside are the one shader, told which it is (thIn): one less to make ready)
  const m = new THREE.MeshLambertMaterial({ map, normalMap: nrm, side: THREE.DoubleSide, vertexColors: corners }); m.name = 'things';      // (corners: what it's dyed, and the soft dark in its creases, are in its corners: tools/things/soft.py)
  m.onBeforeCompile = (sh) => { if (car) AT.vertex(sh); else { round.give(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vThin;').replace('#include <uv_vertex>', '#include <uv_vertex>\n  vThin = step( 1.5, uv.y ); vMapUv.y -= 2.0 * vThin; vNormalMapUv.y -= 2.0 * vThin;'); } if (car) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_pars_begin>', GREY + SKY).replace('#include <map_fragment>', '#include <map_fragment>\n  if ( ! gl_FrontFacing ) diffuseColor.rgb = vec3( 0.012 );');      // (the inner side of its bodywork: black, not paint)
    if (dyed) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= mix( vColor, vec3( 1.0 ), smoothstep( 0.46, 0.7, texture2D( normalMap, vNormalMapUv ).z ) );');      // (one car in many colours: its paint takes the colour, not its glass, lamps, plates and wheels. Its chrome's edges are soft: cut off sharp they were like a saw's from close to)
    if (both) { sh.uniforms.thIn = { value: +cabin }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 day; varying vec2 vDay;').replace('#include <uv_vertex>', '#include <uv_vertex>\n  vDay = day;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vDay; uniform float thIn;').replace('#include <aomap_fragment>', 'if ( thIn > 0.5 ) { reflectedLight.indirectDiffuse = mix( reflectedLight.indirectDiffuse, diffuseColor.rgb * dot( reflectedLight.indirectDiffuse / max( diffuseColor.rgb, vec3( 0.004 ) ), vec3( 0.3, 0.5, 0.2 ) ), 0.65 ) * ( 0.15 + 1.7 * vDay.x ); reflectedLight.directDiffuse *= max( vDay.x * 0.12, vDay.y ); }'); }      // (under a roof: what daylight comes in at the windows, less blue than the open sky for being bounced about, and hardly any sun. Never quite black: your eyes get used to it. What shines in there shows the roof lining more than the sky)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (car ? '' : 'varying float vThin;\n' + ROOM))
    .replace('#include <normal_fragment_maps>', 'vec3 thN = texture2D( normalMap, vNormalMapUv ).xyz, mapN = vec3( thN.xy * 2.0 - 1.0, 0.0 ); mapN.z = sqrt( max( 0.0, 1.0 - dot( mapN.xy, mapN.xy ) ) ); normal = normalize( tbn * mapN );')
    .replace('#include <envmap_fragment>', ! car ? `
  float thM = step( 0.5, thN.z ), thG = saturate( ( thN.z - 0.55 * thM ) / 0.45 );
  // (something dull, cloth or bread or a plant, shows less than one part in two hundred of the room, so that's not worked out for it)
  if ( thM > 0.0 || thG > 0.2 ) {` + LIT + `
  vec3 thE = thRoom( rrAt(), thR, thG ) * thLit; outgoingLight = mix( outgoingLight * ( 1.0 - 0.3 * thF * thG ) + thE * ( 0.045 + 0.6 * thF * thG ) * thG * thG, diffuseColor.rgb * thE * 1.12 + thE * 0.35 * thF, thM ); }` + through('( thM > 0.5 ? 0.0 : vThin )', 0.45) : (car ? SMOOTH : '') + (car ? LIT.replace('geometryViewDir, normal )', 'geometryViewDir, thS )').replaceAll('normal,', 'thS,') : LIT) + `
  float thM = ${dyed ? 'smoothstep( 0.46, 0.7, thN.z )' : 'step( 0.5, thN.z )'}, thG = saturate( ( thN.z - 0.55 * thM ) / 0.45 ); vec3 thE = ${car ? 'thSky' : 'thRoom'}( thR, thG ) * ${both ? '( thIn > 0.5 ? thLit : thDay() )' : car ? 'thDay()' : 'thLit'};${both ? ' if ( thIn > 0.5 ) thE = mix( vec3( dot( thE, vec3( 0.3, 0.5, 0.2 ) ) ), thE, 0.35 ); else {' + GLINT + '}' : car ? GLINT : ''}${car && !dyed ? FLAKE : ''}
  outgoingLight = mix( outgoingLight * ( 1.0 - 0.3 * thF * thG ) + thE * ( ${car ? '0.07' : '0.045'} + 0.6 * thF * thG ) * thG * thG, diffuseColor.rgb * thE * 1.12 + thE * 0.35 * thF, thM );`); };
  if (car) m.shadowSide = THREE.BackSide;      // (no ripples of its own shadow on its smooth sides)
  m.customProgramCacheKey = () => dyed ? 'thing-dyed' : car ? 'thing-car' : 'thing'; return m;
}
let CLEAR = null, PANE = null, DARK = null, THEIRS = null;      // (PANE: a car's windows. THEIRS: a neighbour's. DARK: a lot of neighbours', each lot as black as it's told to be: levels/seein.js)
function clear(car = false, dark = false, theirs = dark) { const had = dark ? DARK : theirs ? THEIRS : car ? PANE : CLEAR; if (had) return had;
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); m.name = 'things: glass'; if (dark) DARK = m; else if (theirs) THEIRS = m; else if (car) PANE = m; else CLEAR = m;
  m.onBeforeCompile = (sh) => { if (car) { AT.vertex(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_pars_begin>', '#include <lights_pars_begin>' + SKY); } else round.give(sh);
    if (dark) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float away; varying float vAway, vDim;').replace('#include <color_vertex>', 'vAway = away; vColor = color; vDim = 0.0;\n#ifdef USE_BATCHING_COLOR\n  vDim = 1.0 - getBatchingColor( getIndirectIndex( gl_DrawID ) ).x; vColor.a = mix( vColor.a, 0.985, vDim );\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAway, vDim;').replace('#include <clipping_planes_fragment>', 'if ( ( vAway > 0.5 ) == gl_FrontFacing ) discard;\n#include <clipping_planes_fragment>'); }
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (car ? '' : ROOM))
    .replace('#include <aomap_fragment>', theirs ? 'reflectedLight.directDiffuse *= 0.15;' : '#include <aomap_fragment>')      // (it shows the sky, which is no brighter for the sun being on the glass: with the sun counted in, that side of it was milky)
    .replace('#include <envmap_fragment>', LIT + ` float thA = diffuseColor.a; vec3 thG = ${car ? 'thSky( thR, 0.96 )' : 'thRoom( rrAt(), thR, 0.96 )'}; float thK = 1.0;\n${car ? '' : 'bool thBent = dot( fwidth( vNormal ), vec3( 1.0 ) ) > 1e-4; if ( ! thBent ) { thG = min( thG, vec3( 1.2 ) ); thK = min( 1.0, 0.5 / max( thLit, 0.01 ) ); }'} thG *= thK * ${car ? 'thDay()' : 'thLit'} * ${dark ? 'vec3( 1.0 - 0.05 * vDim, 1.0, 1.0 + 0.09 * vDim ) * ( 0.05 + 0.014 * vDim + ( 0.75 - 0.36 * vDim ) * thF )' : '( 0.05 + 0.75 * thF )'}; ${car ? 'outgoingLight = outgoingLight * thA + thG;' : 'if ( thBent ) outgoingLight = outgoingLight * thA + thG; else {\n#ifdef TONE_MAPPING\nfloat thW = pow( thA, 2.2 );\n#else\nfloat thW = thA;\n#endif\noutgoingLight = min( outgoingLight, vec3( 1.0 ) ) * thW + thG * thG; }'} diffuseColor.a = saturate( thA + 0.45 * thF );`); };
      // (thBent: a wine glass catches the windows as bright glints. A flat sheet, a shower screen, caught one all over at once, and the lamp by it lit it like a white wall. And squared, because what a sheet adds is added to a picture that's already been made ready for the screen, where a faint 0.06 comes out as 0.28: everything behind was washed out. Frosted bands on a sheet keep their own white, by how thick the frosting is)
  m.customProgramCacheKey = () => dark ? 'thing-pane-dark' : theirs ? 'thing-pane-theirs' : car ? 'thing-pane' : 'thing-glass'; return m; }
export const panes = (dark = true) => clear(true, dark, true);
const OWN = new Set();
// (one the game draws for itself: the Heroes tub. k: how much bigger it's stood about the house)
export function add(id, mesh, k = 1) { const g = mesh.geometry.clone(); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere(); const s = g.boundingBox.getSize(new THREE.Vector3()); OWN.add(mesh.material); T.set(id, { set: null, raw: [[g, mesh.material]], r: { size: s.toArray() } }); }
// (the plants: one more material for a house that has any, however many there are)
export function swaying(mat) { for (const S of SETS.values()) if (S.mat === mat && !S.car) return S.blown || (S.blown = makeWindy(solid(S.c, S.n))); return mat; }
// (the neighbours' cars: a car's paint, though they come in the house's set)
export function painted(mat) { for (const S of SETS.values()) if (S.mat === mat) return S.paint || (S.paint = solid(S.c, S.n, true, true)); return mat; }
// (and their insides: shaded by their own roof, as the family's are by the shadow it casts. Theirs casts none, so the sun came straight through it on to the seats: the windows looked white. day: how much daylight gets to each corner, tools/things/stolen.py)
export function inside(mat) { for (const S of SETS.values()) if (S.mat === mat) return S.cabin || (S.cabin = solid(S.c, S.n, true, false, true)); return mat; }
// (and the same for ones merged into a street, each with its colour in its corners: stand.js, how: { paint })
export function paintedIn(mat) { for (const S of SETS.values()) if (S.mat === mat) { if (!S.painted) { S.painted = solid(S.c, S.n, true, true); S.painted.vertexColors = true; } return S.painted; } return mat; }
export const isThing = (m0) => { const m = m0 && firstOf(m0); return !!m && (m === CLEAR || m === PANE || m === DARK || m === THEIRS || OWN.has(m) || [...SETS.values()].some(s => s.mat === m || s.blown === m || s.paint === m || s.painted === m || s.cabin === m)); };

// ---------------------------------------------------------------- fetching and unpacking
const at = (f) => BASE + f + (PACKS[f] ? '?v=' + PACKS[f] : '');      // (each by its own fingerprint: the shapes never come with an older pack's pictures)
const get = (u) => once(u, async () => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; });
const unpack = (blob, big = false) => (big ? unpackOne(blob, big) : unzipped(blob, () => unpackOne(blob, !PHONE)));      // (off to one side, but for a phone)
async function unpackOne(blob, big) { const buf = await (big ? unzip(blob) : new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }
const LINEAR = Uint16Array.from({ length: 256 }, (_, i) => { const c = i / 255; return Math.round((c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * 65535); });
function shape(F, r) {
  const P = new Uint16Array(F.buf, F.at + r.p, r.n * 3), K = new Int8Array(F.buf, F.at + r.k, r.n * 3), I = r.n < 65536 ? new Uint16Array(F.buf, F.at + r.i, r.t * 3) : new Uint32Array(F.buf, F.at + r.i, r.t * 3), p = new Float32Array(r.n * 3), k = new Float32Array(r.n * 3), g = new THREE.BufferGeometry(), m = p.length, a0 = r.lo[0], a1 = r.lo[1], a2 = r.lo[2], d0 = r.d[0], d1 = r.d[1], d2 = r.d[2];
  // (a corner at a time, and how big it is and where its middle is worked out as it goes: a quarter of a million numbers for a house. The same answers three.js gets going over them all twice more)
  let x0 = 65535, y0 = 65535, z0 = 65535, x1 = 0, y1 = 0, z1 = 0; for (let i = 0; i < m; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; p[i] = a0 + x / 65535 * d0; p[i + 1] = a1 + y / 65535 * d1; p[i + 2] = a2 + z / 65535 * d2; }
  for (let i = 0; i < m; i++) k[i] = K[i] / 127;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(k, 3));
  if (r.c !== undefined) { const C = new Uint8Array(F.buf, F.at + r.c, r.n * 4), c = new Float32Array(r.n * 4); for (let i = 0; i < c.length; i++) c[i] = C[i] / 255; g.setAttribute('color', new THREE.BufferAttribute(c, 4)); }
  else { const U = new Uint16Array(F.buf, F.at + r.u, r.n * 2), u = new Float32Array(r.n * 2); for (let i = 0; i < u.length; i++) u[i] = U[i] / 65535; g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); }
  if (F.list.dyed) { const a = r.a !== undefined ? new Uint8Array(F.buf, F.at + r.a, r.n * 3) : null, c = new Uint16Array(r.n * 4).fill(65535); if (a) for (let i = 0; i < r.n; i++) for (let j = 0; j < 3; j++) c[i * 4 + j] = LINEAR[a[i * 3 + j]]; g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); }      // (sixteen bits each: in eight the dark ones went in steps)
  if (r.l !== undefined) { const L = new Uint8Array(F.buf, F.at + r.l, r.n), l = new Uint8Array(r.n * 4); for (let i = 0; i < r.n; i++) { l[i * 4] = L[i]; l[i * 4 + 1] = r.o || 0; } g.setAttribute('day', new THREE.BufferAttribute(l, 4, true)); }      // (how much daylight gets there; and how much of the sun, if any, for a car that has its own shadows inside. Four to a corner: the chip likes them in fours)
  g.setIndex(new THREE.BufferAttribute(I.slice(), 1)); if (!m) { g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
  const f = Math.fround, b = g.boundingBox = new THREE.Box3(new THREE.Vector3(f(a0 + x0 / 65535 * d0), f(a1 + y0 / 65535 * d1), f(a2 + z0 / 65535 * d2)), new THREE.Vector3(f(a0 + x1 / 65535 * d0), f(a1 + y1 / 65535 * d1), f(a2 + z1 / 65535 * d2))), s = g.boundingSphere = new THREE.Sphere(); b.getCenter(s.center);
  const { x: cx, y: cy, z: cz } = s.center; let R = 0; for (let i = 0; i < m; i += 3) { const x = cx - p[i], y = cy - p[i + 1], z = cz - p[i + 2], q = x * x + y * y + z * z; if (q > R) R = q; } s.radius = Math.sqrt(R); return g;
}
const setUp = (t, srgb) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.userData.keep = true; t.needsUpdate = true; return t; };
const levels = (F, k) => F.list[k].levels.map(([width, height, o, l]) => (F.get ? { width, height, o, l } : { width, height, data: new Uint8Array(F.buf, F.at + o, l) }));      // (F.get: it's being opened a bit at a time, and this is where they are in it)
// (what a file's things are made of, once its pictures are to hand)
function worn(S, F) { const name = S.name; S.geo = F; S.car = name === 'cars' || name === 'police' || name === 'scooter' || name === 'heat'; S.mat = solid(S.c, S.n, S.car, false, false, !!F.list.dyed); for (const [id, r] of Object.entries(F.list.things)) if (NEWER.has(name) || !NEWER.has(T.get(id)?.set?.name)) T.set(id, { set: S, F, r }); }
// (A HEADSET, FROM ONE HOUSE TO THE NEXT: the two pictures of a file that both of them use stay where they are on the graphics chip, full size if that's how far they'd got. Fifty megabytes of it's the same at Tewkes Road and Sandy Bay, and more than twice that
//  if it's only somebody else's turn at the same house; it was all taken off and sent again, most of it in your first minute in there. Only the pictures, and the file they came with, read afresh: every shape, and what it's made of, is made new for the new house.
//  Not one that was halfway to full size, nor one that's not on the chip any more)
const KEPT = new Map(), whole = (K, there) => (K.fine ? there(K.c) && there(K.n) : !K.sharp && !!K.lo && K.c.mipmaps.length > 0 && K.n.mipmaps.length > 0), bin = (K) => { K.c.dispose(); K.n.dispose(); }, only = (want) => { for (const [n, K] of KEPT) if (!want.includes(n)) { bin(K); KEPT.delete(n); } };
const afresh = (F) => ({ list: JSON.parse(new TextDecoder().decode(new Uint8Array(F.buf, 4, F.at - 4))), buf: F.buf, at: F.at });
function open(name, early = false) {      // (early: a phone's house can be begun with their shapes alone)
  let S = SETS.get(name); if (S) return S; S = { name, mat: null }; SETS.set(name, S); const small = canAstc();
  const K = KEPT.get(name); if (K) { KEPT.delete(name); if (whole(K, K.there)) { for (const t of [K.c, K.n]) t.userData = { keep: true }; Object.assign(S, { fetch: null, c: K.c, n: K.n, lo: K.lo, hi: K.hi, sharp: K.sharp, fine: K.fine }); worn(S, afresh(K.geo)); S.up = S.in = Promise.resolve(); return S; } bin(K); }
  S.fetch = [get(at(name + '.geo.tex')), ...(small ? [get(at(name + '.lo.tex'))] : [get(at(name + '_c.webp')), get(at(name + '_n.webp'))])]; for (const p of S.fetch) p.catch(() => {});
  let up; S.up = new Promise(r => { up = r; }); S.in = (async () => { const geo = await S.fetch[0]; let F = early && small && PHONE ? await unpack(geo) : null; const ready = () => { worn(S, F); up(); };
    if (F && SETS.get(name) === S) { S.c = new THREE.CompressedTexture([], 1024, 1024, FORMAT[4]); S.n = new THREE.CompressedTexture([], 1024, 1024, FORMAT[4]); ready(); }      // (nothing in them yet: they're filled in, below, before they're ever drawn)
    const [, a, b] = await Promise.all(S.fetch); if (!F) F = await unpack(geo);
    if (small) { const L = S.lo = await unpack(a), tex = (k, had) => { const lv = levels(L, k), t = had || new THREE.CompressedTexture(); t.mipmaps = lv; t.image = { width: lv[0].width, height: lv[0].height }; t.format = FORMAT[L.list[k].block]; return setUp(t, k === 'c'); }; S.c = tex('c', S.c); S.n = tex('n', S.n); if (S.small) { S.lo = null; for (const t of [S.c, S.n]) t.onUpdate = () => { t.mipmaps = []; }; } else if (!careful()) { S.hi = PHONE ? 'later' : get(at(name + '.hi.tex')); if (!PHONE) S.hi.catch(() => {}); } }      // (a phone has little to spare while the family are coming in: its sharp pictures are fetched after, one lot at a time (sharpen))
    else { const pic = (q) => createImageBitmap(q, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), [c, n] = await Promise.all([pic(a), pic(b)]); S.c = setUp(new THREE.Texture(c), true); S.n = setUp(new THREE.Texture(n), false); }
    if (!S.mat) ready(); S.fetch = null; })();
  S.in.catch(e => { up(); if (S.mat) for (const [t, c] of [[S.c, 150], [S.n, 128]]) { t.mipmaps = [{ width: 4, height: 4, data: new Uint8Array([252, 253, 255, 255, 255, 255, 255, 255, c, c, c, c, t === S.n ? 0 : c, t === S.n ? 0 : c, 255, 255]) }]; t.image = { width: 4, height: 4 }; setUp(t, t === S.c); } else SETS.delete(name); console.warn('things', name, e); }); return S;      // (shapes, but their pictures never came: plain grey, not black)
}
// (the street that shines in the cars: a plain sky and road until it's here, and if it never comes)
{ const N = 16, d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const x = (i % N + 0.5) / N * 2 - 1, z = (Math.floor(i / N) + 0.5) / N * 2 - 1, y = 1 - Math.abs(x) - Math.abs(z), k = Math.min(1, Math.max(0, y * 4 + 0.5)), c = [0.3 + 0.9 * k, 0.3 + 1.05 * k, 0.3 + 1.3 * k]; for (let j = 0; j < 3; j++) d[i * 4 + j] = Math.sqrt(c[j] / 6) * 255; d[i * 4 + 3] = 255; } STREET.value = plain(new THREE.DataTexture(d, N, N)); }
function plain(t) { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.userData.keep = true; t.needsUpdate = true; return t; }
let onStreet = ''; async function street(place) { if (place !== 'sandybay' && place !== 'tewkes' || onStreet === place) return; onStreet = place; try { const t = plain(new THREE.Texture(await createImageBitmap(await get(at('street_' + place + '.webp')), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))); if (onStreet !== place) return; const was = STREET.value; STREET.value = t; was.dispose(); } catch (e) { onStreet = ''; console.warn('things', e); } }
const names = (place) => ['both', ...(HAVE.includes('cars') ? ['cars'] : []), ...(place ? [place, ...(ALSO[place] || [])] : [])];
// (another house's, fetched and unzipped and no more: spare.js)
export async function ready(place, turn = async () => true) { if (!canAstc()) return; for (const n of names(place)) for (const f of ['.geo.tex', '.lo.tex']) if (await turn()) await unpack(await get(at(n + f))); if (!(await turn())) return; await get(at('street_' + place + '.webp')); await firs.ready(place); await spruce.ready(place); if (await turn()) await greens.ready(place); }
export function start(place) { try { for (const n of names(place)) open(n, true); street(place); firs.start(place); spruce.start(place); greens.start(place); } catch (e) { console.warn('things', e); } }
// (the dream: a file for one part of the game, fetched when that begins and let go of when it's over)
export const extra = (name, small = false) => { const S = open(name); if (small) S.small = true; return S.in; };      // (small: its half-size pictures will do, here: never the full ones, and the page's own copy goes once they're on the chip)
export function drop(n) { const S = SETS.get(n); if (!S) return; for (const [id, t] of T) if (t.set && t.set === S) T.delete(id); for (const [k, g] of MADE) if (g.set === S) { g.list.forEach(([q]) => q.dispose()); MADE.delete(k); } if (S.c) { S.c.dispose(); S.n.dispose(); S.mat.dispose(); if (S.blown) S.blown.dispose(); if (S.paint) S.paint.dispose(); if (S.painted) S.painted.dispose(); if (S.cabin) S.cabin.dispose(); } SETS.delete(n); }
// (another house: the last one's own pictures and shapes are let go of)
export async function load(place) { const want = names(place); only(want); for (const n of [...SETS.keys()]) if (!want.includes(n)) drop(n);
  street(place); await Promise.all([...want.map(n => open(n, true).up), firs.load(place), spruce.load(place), greens.load(place)]); }
export const pictures = () => Promise.all([firs.pictures(), spruce.pictures(), greens.pictures(), ...[...SETS.values()].map(S => S.in.catch(() => {}))]);
// (the graphics chip was taken away and given back: everything's read again)
//   next: (a headset, off to another house) which one, there: is a picture on the chip? Says which pictures are to stay there
export function forget(next = null, there = null) { const want = next && there && !PHONE && canAstc() ? names(next) : []; only(want);
  for (const S of SETS.values()) if (S.c) { if (want.includes(S.name) && S.geo && !S.small && whole(S, there)) KEPT.set(S.name, { c: S.c, n: S.n, lo: S.lo, hi: S.hi, sharp: S.sharp, fine: S.fine, geo: S.geo, there }); else bin(S); } SETS.clear(); T.clear(); MADE.clear(); firs.forget(); spruce.forget(); greens.forget();
  return [...KEPT.values()].flatMap(K => [K.c, K.n]); }
//   after: (a phone) a promise to wait for first; pace: something to wait for before each goes to the graphics chip
export async function sharpen(renderer, { after = null, pace = null } = {}) { if (PHONE && after) await after; for (const S of [...SETS.values()]) { if (!S.hi || S.sharp) continue; S.sharp = true; let F = null, n = 0; try { const b = await (S.hi === 'later' ? get(at(S.name + '.hi.tex')) : S.hi); S.hi = null; F = PHONE && b.size > 4e6 ? await bits(b) : await unpack(b, true); if (SETS.get(S.name) !== S) continue; if (pace) await pace();      // (a phone's big ones, a bit at a time as they're sent: the house's own are 41 MB opened)
  for (const [k, t] of [['c', S.c], ['n', S.n]]) { const hi = levels(F, k); if (!hi.length) { n++; continue; } if (!await sharper(renderer, t, hi, levels(S.lo, k), { block: F.list[k].block, pace, alive: () => SETS.get(S.name) === S, from: F.get ? F : null })) break; n++; } S.fine = n === 2; S.lo = null; } catch (e) { console.warn('things', S.name, e); } finally { if (F && F.end) F.end(); F = null; } } await firs.sharpen(renderer, { pace }); await spruce.sharpen(renderer, { pace }); await greens.sharpen(renderer, { pace }); }

// ---------------------------------------------------------------- one of them
export const has = (id) => T.has(id), size = (id) => { const t = T.get(id); return t ? t.r.size : null; };
const _m = new THREE.Matrix4(), _e = new THREE.Euler(), _b = new THREE.Box3(), _c = new THREE.Vector3();
export function parts(id, how = null) {
  const t = T.get(id); if (!t) return null; const key = id + (how ? JSON.stringify(how) : ''), had = MADE.get(key); if (had) return had.list;
  const raw = t.raw || (t.raw = [[thinned(id, shape(t.F, t.r.s)), t.set.mat], ...(t.r.g ? [[shape(t.F, t.r.g), clear(t.set.car)]] : [])]); if (t.r.mv) raw.forEach(([g], i) => { g.userData.mv = t.r.mv; g.userData.pane = i > 0; }); let list = raw;      // (mv: what opens on it: xmas/car_parts.js)
  if (how) { list = raw.map(([g, m]) => [g.clone(), m]); const go = () => { for (const [g] of list) g.applyMatrix4(_m); };
    if (how.k) { _m.makeScale(how.k, how.k, how.k); go(); } if (how.turn) { _m.makeRotationFromEuler(_e.set(...how.turn)); go(); }
    if (how.mid) { _b.makeEmpty(); for (const [g] of list) { g.computeBoundingBox(); _b.union(g.boundingBox); } _b.getCenter(_c); _m.makeTranslation(-_c.x, -_c.y, -_c.z); go(); }
    if (how.at) { _m.makeTranslation(...how.at); go(); } for (const [g] of list) { g.computeBoundingBox(); g.computeBoundingSphere(); } }
  for (const [g] of list) { g.userData.thing = id; g.userData.keep = true; } MADE.set(key, { set: t.set, list }); return list;
}
// (the dream: a car of its own, come in a file by itself, wearing pictures that are here already. tools/things/stolen.py writes it, js/xmas/dream/steal_car.js asks. -> { car: its measurements, all: { name: [shape, material] } })
export async function dress(url) { const F = await unpack(await get(url)), B = {}, all = {}, box = (id) => { if (B[id]) return B[id]; const t = T.get(id), r = t.r.s, U = new Uint16Array(t.F.buf, t.F.at + r.u, r.n * 2), b = [1, 1, 0, 0]; for (let i = 0; i < U.length; i += 2) { const u = U[i] / 65535, v = U[i + 1] / 65535; if (u < b[0]) b[0] = u; if (v < b[1]) b[1] = v; if (u > b[2]) b[2] = u; if (v > b[3]) b[3] = v; } return B[id] = b; };
  for (const [k, r] of Object.entries(F.list.things)) { const g = shape(F, r); g.userData.keep = true; if (!r.pic) { all[k] = [g, clear(true, false, true)]; continue; } const a = F.list.car.uv[r.pic], b = box(r.pic), u = g.attributes.uv, su = (b[2] - b[0]) / (a[2] - a[0]), sv = (b[3] - b[1]) / (a[3] - a[1]); for (let i = 0; i < u.count; i++) u.setXY(i, b[0] + (u.getX(i) - a[0]) * su, b[1] + (u.getY(i) - a[1]) * sv); all[k] = [g, T.get(r.pic).set.mat]; await picture(); } return { car: F.list.car, all }; }
export function put(id, g, m) { T.set(id, { set: null, raw: [[g, m]], r: { size: g.boundingBox.getSize(new THREE.Vector3()).toArray() } }); }
export function take(id) { T.delete(id); for (const k of [...MADE.keys()]) if (k === id || k.startsWith(id + '{')) MADE.delete(k); }
export function build(id, how) { const L = parts(id, how); if (!L) return null; const G = new THREE.Group(); G.userData.thing = id; for (const [g, m] of L) { const o = new THREE.Mesh(g, m); if (m === CLEAR || m === PANE) o.renderOrder = 3; G.add(o); } return G; }
// (one mesh, its glass on it: for food, which is measured and drawn by its first mesh)
export function one(id, how) { const L = parts(id, how); if (!L) return null; const o = new THREE.Mesh(...L[0]); o.userData.thing = id; if (L[1]) { const g = new THREE.Mesh(...L[1]); g.renderOrder = 3; g.userData.glass = true; o.add(g); } return o; }
