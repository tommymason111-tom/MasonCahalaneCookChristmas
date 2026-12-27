// WHAT THE WHOLE PARK WEARS: one material for every home, road, lawn and kerb at Sandy Bay (assets/park/, made by tools/park/), so a
// piece of the park is one drawing, and all the homes of one design are one drawing. Its pictures are two stacks of layers (WebGL2
// texture arrays): the colours, and the bumps (red, green) with the shine (blue). A shape says at each corner which layer it wears.
//
//   start() / load()      fetch the pictures (small ones first); load()'s promise is done when the park can be shown
//   sharpen(renderer)     the full-size ones, put on the chip a layer at a time ({ pace }: something to wait for before each)
//   material()            the material (always the same one; plain colours till the pictures are here, or if they can't come)
//   glass()               deck glass (see-through, drawn on its own)
//   LAYERS                { name: { index, metres, plain } }: metres = how much ground one repeat of the picture covers; plain: its colour on the whole
//   colour(hex)           a home's colour packed in one number, for the 'home' attribute
//   water                 a Vector2: how far the water's moved, in repeats
//   forget()              the graphics chip was taken away and given back: read everything again
// A shape needs: position, normal, uv (repeats of the layer; v up the picture), lay (the layer's number), color (a tint, linear, multiplied
// in), part (0 its own tint, 1 the home's walls, 2 its roof, 3 its windows and trim, 4 its door, 5 window glass, 6 metal, 7 glowing). A lot of homes
// (InstancedMesh) also has, for each home: home (four colours: walls, roof, trim, door) and pick (any number: what's in its windows).
import { NIGHT } from '../nightly.js'; import * as THREE from 'three';
import { LIGHTS as SUNLIT, shade, TURN } from './outsun.js'; import { PIC, IN } from '../skypic.js';
import { fetch } from '../line.js';      // (each in its turn)
import { canAstc } from '../famtex.js';
import { unzip, spent, bits } from '../sharper.js';
import { PHONE } from '../quality.js';
import { careful } from '../xmas/blackbox.js';

// (written by tools/park/pack.py: each layer's name, metres, bump, wander (how much a big stretch of it changes from place to place), its plain colour; how many have bumps; the files' fingerprints)
/*<pack>*/const TABLE = [["plain", 1, 0, 0, 16777215], ["lawn", 3, 1, 1.0, 6653755], ["rough", 3, 1, 1.2, 8291401], ["sand", 3, 1, 0.5, 13811346], ["mud", 3, 1, 0.7, 6837824], ["gravel", 1.5, 1, 0.4, 7827040], ["tarmac", 2.5, 1, 0.55, 8025972], ["paving", 2.4, 1, 0.3, 9866885], ["slabs", 2.4, 1, 0, 12366754], ["kerb", 1.83, 1, 0, 11051929], ["paint", 2.5, 1, 0.55, 9406847], ["hedge", 1.5, 1.2, 0, 3890212], ["water", 4, 1, 0, 7243914], ["timber", 1.8, 1, 0, 8941141], ["lap", 1.8, 1, 0, 15987699], ["render", 1.6, 1, 0, 16185078], ["brick", 1.8, 1, 0, 13553100], ["stone", 1.8, 1, 0, 13092807], ["tiles", 2.4, 1, 0, 14408667], ["pantile", 2.4, 1, 0, 14408667], ["deck", 1.8, 1, 0, 13948116], ["upvc", 1, 1, 0, 16316664], ["roomsA", 1, 0, 0, 12761256], ["roomsB", 1, 0, 0, 14539735], ["dressA", 1, 0, 0, 12958895], ["dressB", 1, 0, 0, 10852740], ["dressC", 1, 0, 0, 9210756]], BUMPY = 22, FILES = {"park.lo.tex": "d901bf03", "park.lo.web": "50029c21", "park.hi.tex": "fc5a2cc5", "park.hi.web": "37f0ee2c"};/*</pack>*/
export const LAYERS = Object.fromEntries(TABLE.map((t, index) => [t[0], { index, metres: t[1], plain: t[4] }]));
export const water = new THREE.Vector2();
export const colour = (hex) => (typeof hex === 'number' ? hex : new THREE.Color(hex).getHex()) + 0;

const N = TABLE.length, BASE = './assets/park/', U = { tC: { value: null }, tN: { value: null }, uWater: { value: water }, uSharp: { value: 0 }, tW: { value: null }, tS: PIC, uCab: { value: new THREE.Vector4() }, uCabS: { value: new THREE.Vector4() } };
export const WEAR = U.tW;      // (how the ground has weathered, for the blades of grass stood on it: blades.js)
// (the car you're in, if you are: crash.js says, every picture)
export const CAB = { uCab: U.uCab, uCabS: U.uCabS };
export function under(car) { const a = U.uCab.value; if (!car) { a.w = 0; return; } a.set(car.x, car.z, car.y || 0, 1); U.uCabS.value.set(Math.sin(car.ry), Math.cos(car.ry), car.C.W / 2 - 0.03, car.C.L / 2 - 0.06); }
// how each has weathered (wear.webp, made by tools/park/wear.py): 1 mown grass, 2 rough grass, 3 sand and earth, 4 tarmac, 5 paving, 6 boards, 7 walls, 8 roofs; 0 not at all
const WORN = { lawn: 1, rough: 2, sand: 3, mud: 3, gravel: 3, tarmac: 4, paint: 4, paving: 5, slabs: 5, kerb: 5, deck: 6, timber: 7, lap: 7, render: 7, brick: 7, stone: 7, tiles: 8, pantile: 8 }, WORNF = 'wear.webp', WORNV = /*<wear>*/'7d94d91f'/*</wear>*/;
// (the long shade on tarmac thins out a good way off, or a car park's all black shapes from the air. And low down by a wall, under the eaves or a car there's less of the sky to see, and what light there is has come off the ground and the bricks)
const LIGHTS = SUNLIT.replace('directLight.color *= osShade( osP );', 'osLit = osShade( osP ); if ( vWorn > 3.5 && vWorn < 4.5 ) osLit = mix( osLit, 1.0, 0.6 * smoothstep( 25.0, 80.0, length( vViewPosition ) ) ); directLight.color *= osLit;').replace('IncidentLight directLight;', 'float osLit = 1.0; IncidentLight directLight;')
  .replace('getHemisphereLightIrradiance( hemisphereLights[ 1 ], geometryNormal )', 'getHemisphereLightIrradiance( hemisphereLights[ 1 ], geometryNormal ) * pkOpen( osOpen, osP.y )');
const num = (v) => (+v).toFixed(3), arr = (l) => `float[${l.length}]( ${l.map(num).join(', ')} )`;
let MAT = null, LOTS = null, GLASS = null, LOADING = null, fetched = null, lo = null, hi = null, gen = 0, state = 'none';

// ---------------------------------------------------------------- how it's drawn
const VERT = `
attribute vec3 color; attribute float lay, part; uniform vec2 uWater; uniform vec4 uCab; uniform vec4 uCabS;
#ifdef USE_INSTANCING
  attribute vec4 home; attribute float pick;
  vec3 pkColour( float f ) { vec3 c = vec3( floor( f / 65536.0 ), mod( floor( f / 256.0 ), 256.0 ), mod( f, 256.0 ) ) / 255.0; return c * ( c * ( c * 0.305306011 + 0.682171111 ) + 0.012522878 ); }
#endif
varying vec4 vPk; varying vec3 vTint; flat varying vec3 vWhat; varying vec3 vWear; flat varying float vWorn;
const float PK_WORN[${N}] = ${arr(TABLE.map(t => WORN[t[0]] || 0))}; const float PK_METRES[${N}] = ${arr(TABLE.map(t => t[1]))}; const float PK_BUMP[${N}] = ${arr(TABLE.map(t => t[2]))}; const float PK_WANDER[${N}] = ${arr(TABLE.map(t => t[3]))};
float pkHash( float a, float b ) { return fract( sin( a * 12.9898 + b * 78.233 ) * 43758.5453 ); }`;
// (glass: color = how wide and tall the window is (in fours of metres) and its number in the home: 0..63 a window, 64..127 one to the floor, 128..191 obscure, 192.. the glass in a front door, 254 a dark one with the street in it, 255 nothing hung in it at all)
const VERT_MAIN = `
  int pkP = int( part + 0.5 ), pkL = int( lay + 0.5 ); vTint = color; vec4 pkW = vec4( position, 1.0 );
  #ifdef USE_INSTANCING
    pkW = instanceMatrix * pkW; float pkI = pick;
    if ( pkP > 0 && pkP < 5 ) vTint *= pkColour( pkP == 1 ? home.x : pkP == 2 ? home.y : pkP == 3 ? home.z : home.w );
  #else
    float pkI = 1.0;
  #endif
  pkW = modelMatrix * pkW;
  // (the car you're in: grass and hedges it's on top of are flat under it, not in your lap. uCab: where it is, how high the ground is, and if there is one; uCabS: which way it points, half how wide, half how long. The car itself might be one of the park's: that's the one whose own middle's there)
  if ( uCab.w > 0.5 ) { vec2 d = pkW.xz - uCab.xy; if ( dot( d, d ) < 9.0 && pkW.y > uCab.z + 0.2 && pkW.y < uCab.z + 1.8 && abs( d.x * uCabS.y - d.y * uCabS.x ) < uCabS.z && abs( d.x * uCabS.x + d.y * uCabS.y ) < uCabS.w ) { vec4 o = vec4( 0.0, 0.0, 0.0, 1.0 );
    #ifdef USE_INSTANCING
      o = instanceMatrix * o;
    #endif
    o = modelMatrix * o; if ( distance( o.xz, uCab.xy ) > 0.35 ) gl_Position = projectionMatrix * viewMatrix * vec4( pkW.x, uCab.z + 0.05, pkW.z, 1.0 ); } }
  vPk = vec4( uv, pkW.xz ); vWhat = vec3( float( pkL ), float( pkP ), PK_WANDER[ pkL ] + 4.0 * floor( PK_BUMP[ pkL ] * 10.0 + 0.5 ) ); vWorn = PK_WORN[ pkL ];
  { float s = PK_WORN[ pkL ], off = s < 5.5 ? 0.0 : floor( pkI * 7.0 ) * 1.37 + float( pkP ) * 0.61; vWear = vec3( s < 5.5 ? pkW.xz : uv * PK_METRES[ pkL ] + vec2( off, 0.0 ), pkW.y ); }
  if ( pkL == ${LAYERS.water ? LAYERS.water.index : 99} ) vPk.xy += uWater;
  if ( pkP == 8 ) { vTint = color * 4.0; vWhat.y = - 1.0; }      // (a colour lighter than its picture: kept in fours; its picture drawn softer, and dry)
  if ( pkL == ${LAYERS.tarmac.index} ) vTint *= vec3( 0.735, 0.613, 0.625 );      // (the map lays the roads 1.36, 1.63, 1.6 times as light as a plainer, bluer picture they once had: tools/parkmap/make.py. Now they're the very stones the paint's on)
  if ( pkL == ${LAYERS.paving.index} && pkP != 8 ) vTint *= vec3( 0.92, 0.70, 0.62 );      // (brick-red blocks: the old light over them was browner than the sky is)
  // (the ironwork in the roads, known by its colours, which nothing else has: tools/parkmap/make.py lays a round lid with five plain squares on it, its ring, and the frame and bars of a gully. The lid's cast pattern is in the shine, below, so the squares aren't wanted)
  if ( pkL == 0 && pkP == 0 ) { vec3 q = color * 255.0; if ( abs( q.r - 11.1 ) + abs( q.b - 13.5 ) < 1.9 && uv.x < 0.63 ) vWhat.y = 6.2; else if ( abs( q.r - 23.2 ) + abs( q.b - 26.7 ) < 1.9 && uv.x < 0.73 ) vWhat.y = 6.3; else if ( abs( q.r - 26.1 ) + abs( q.b - 29.8 ) < 1.9 && uv.x < 0.47 ) vWhat.y = 6.4; else if ( abs( q.r - 40.5 ) + abs( q.b - 46.2 ) < 2.2 && uv.x < 0.03 ) vWhat.y = 6.45; else if ( abs( q.r - 29.8 ) + abs( q.b - 34.6 ) < 1.9 && max( uv.x, uv.y ) < 0.08 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }
  if ( pkP == 5 ) { float s = floor( color.b * 255.0 + 0.5 ), kind = floor( s / 64.0 ), n = mod( s, 64.0 ), a = pkHash( n, pkI ), b = pkHash( 7.0, pkI );
    float d = kind < 0.5 ? floor( 8.0 * fract( b + step( 0.6, a ) * a ) ) : kind < 1.5 ? 8.0 + step( 0.5, b ) : kind + 8.0;
    vTint = vec3( color.rg * 4.0, floor( 8.0 * pkHash( n + 3.0, pkI ) ) + 0.25 ); vWhat = vec3( d, s > 253.5 ? 5.75 : 5.0 + step( 0.5, kind ) * 0.25 + step( 1.5, kind ) * 0.25, s > 253.5 && s < 254.5 ? - 1.0 : a ); }`;
const SKY_IN = IN('pkSky', TURN).replace('return s *', 'return uSkyIs * s *'); if (!SKY_IN.includes('uSkyIs')) console.warn('park: the sky in the windows has changed');
const FRAG = `
uniform mediump sampler2DArray tC, tN; uniform mediump sampler2D tW, tS; varying vec4 vPk; varying vec3 vTint; flat varying vec3 vWhat; varying vec3 vWear; flat varying float vWorn;
uniform vec3 uSkyIs; uniform float uDark, uLampsOn; uniform sampler2D tGlow; uniform vec4 uGlowAt, uBeam; uniform vec2 uBeamTo;
// the sky over the park as the windows and anything shiny show it: the very same picture; and the homes and hedges over the road. (uSkyIs: as bright as it is just now; uDark, uLampsOn: how much night, and how many lamps are on: nightly.js)
${SKY_IN}
#ifndef OS_SHADE
float osOpen = 1.0;
#endif
vec3 pkOpen( const in float o, const in float y ) { float k = mix( o, 1.0, smoothstep( 0.1, 2.3, y ) ); return k * mix( vec3( 1.10, 1.0, 0.86 ), vec3( 1.0 ), k ); }
vec3 pkStreet( vec3 r ) { float a = r.x / ( abs( r.x ) + abs( r.z ) + 1e-4 ) * 3.0, f = abs( fract( a ) - 0.5 ) * 2.0, h = mix( 0.035, 0.15, smoothstep( 0.16, 0.42, f ) ), e = 0.012; vec3 c = pkSky( r );
  vec3 g = mix( vec3( 0.42, 0.42, 0.4 ), vec3( 0.075, 0.08, 0.09 ), smoothstep( 0.082, 0.09, r.y ) ); g = mix( vec3( 0.06, 0.12, 0.035 ), g, smoothstep( 0.02, 0.03, r.y ) ); g = mix( vec3( 0.12, 0.125, 0.12 ), g, smoothstep( - 0.12, - 0.1, r.y ) );
  return mix( g * uSkyIs, c, smoothstep( h - e, h + e, r.y ) ); }`;
const PICTURE = `
  float pkFar = length( vViewPosition ), pkKind = vWhat.y, pkMany = floor( vWhat.z * 0.25 + 0.001 ), pkBump = pkMany * 0.1, pkGloss = 0.0, pkDamp = 1.0; bool pkGlass = pkKind > 4.5 && pkKind < 5.8; bool pkPave = pkKind < - 0.5 && abs( vWhat.x - ${num(LAYERS.paving.index)} ) < 0.5; vec2 pkUv = vPk.xy; vec3 pkNm = vec3( 0.0 ); float pkIron = 0.0;
  vec3 pkQ0 = dFdx( - vViewPosition ), pkQ1 = dFdy( - vViewPosition ); vec2 pkS0 = dFdx( pkUv ), pkS1 = dFdy( pkUv );
  if ( ! pkGlass ) {
    float w = vWhat.z - 4.0 * pkMany; vec3 c = vTint;
    // (a big stretch of grass or road: it wanders a little lighter and darker, and its picture's pulled about so the repeats don't line up; not block paving, whose courses are straight, nor what's painted on the road)
    if ( w > 0.02 ) { vec2 q = vPk.zw; float a = sin( q.x * 0.21 + sin( q.y * 0.17 ) * 2.1 ) * sin( q.y * 0.26 + sin( q.x * 0.13 ) * 1.7 ), b = sin( q.x * 0.93 + q.y * 0.41 + a * 2.2 ) * sin( q.y * 0.81 - q.x * 0.33 );
      if ( vWhat.x < ${num(LAYERS.paving.index - 0.5)} ) pkUv += vec2( a, b ) * 0.22; c *= 1.0 + ( a * 0.62 + b * 0.38 ) * w * vec3( 0.2, 0.145, 0.13 ); }
    vec3 pic = texture( tC, vec3( pkUv, vWhat.x ) ).rgb; if ( pkKind < - 0.5 && vWorn > 2.5 && abs( vWorn - 4.0 ) > 0.5 ) pic = mix( textureLod( tC, vec3( pkUv, vWhat.x ), 9.0 ).rgb, pic, 0.6 );
    if ( pkPave ) { vec3 q = textureLod( tC, vec3( pkUv, vWhat.x ), 9.0 ).rgb; float j = 1.0 - smoothstep( 0.6, 0.67, dot( pic, vec3( 1.0 ) ) / dot( q, vec3( 1.0 ) ) ); pic = mix( clamp( pic, q * mix( 0.86, 0.76, smoothstep( 3.0, 9.0, pkFar ) ), q * 1.16 ), q * vec3( 0.42, 0.48, 0.43 ), j ); if ( pkFar < 5.0 ) { vec2 s = floor( pkUv * 460.0 ); pic *= 1.0 + 0.34 * step( 0.93, fract( sin( dot( s, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) ) * ( 1.0 - smoothstep( 2.5, 5.0, pkFar ) ); } }      // (the clubhouse's block paving: thin joints, and close to, the pale grit in it)
    diffuseColor.rgb = c * pic;
    // the weather it's had: looked up big and small. Ground: lying as the map lies (the tufts are lit from where the sun really is). Walls and roofs: up and down them
    { bool up = vWorn > 5.5; vec4 A = texture( tW, up ? vWear.xy * vec2( 0.11, 0.028 ) : vWear.xy * 0.0217 ), B = texture( tW, up ? vWear.xy * 0.17 + 0.31 : vWear.xy * 0.173 + 0.37 ); vec3 k = vec3( 1.0 ); float dry = smoothstep( 0.25, 0.8, A.r * 0.7 + B.r * 0.3 );
      if ( vWorn < 0.5 ) { if ( pkKind > 6.1 && pkKind < 6.5 ) {      // (cast iron: raised bars two and two, worn bright on top by the tyres, road dirt and a bit of rust down between them; the gap round the lid)
        vec2 q = vPk.xy - ( pkKind < 6.25 ? 0.31 : 0.36 ); float r = length( q ), w = max( fwidth( vPk.x ), fwidth( vPk.y ) ); vec4 D = texture( tW, vWear.xy * 1.9 + 0.13 ); vec3 dirt = mix( vec3( 0.052, 0.044, 0.036 ), vec3( 0.105, 0.052, 0.026 ), smoothstep( 0.45, 0.8, D.r ) ), top = mix( vec3( 0.10, 0.098, 0.095 ), vec3( 0.21, 0.205, 0.195 ), smoothstep( 0.2, 0.8, D.g ) );
        if ( pkKind < 6.25 ) { vec2 s = vec2( q.x + q.y, q.y - q.x ) * ( 0.7071 / 0.050 ), c = floor( s ), f = abs( fract( s ) - 0.5 ); if ( mod( c.x + c.y, 2.0 ) > 0.5 ) f = f.yx; float e = w / 0.050, a = smoothstep( 0.02 + e, - 0.02 - e, f.y - 0.40 ) * smoothstep( 0.03 + e, - 0.03 - e, abs( f.x - 0.24 ) - 0.11 );
          float rim = smoothstep( 0.262 - w, 0.266 + w, r ), key = min( length( vec2( abs( q.x ) - 0.225, q.y ) * vec2( 1.0, 2.2 ) ), 1.0 ); a = mix( a, 1.0, rim ) * smoothstep( 0.024, 0.030 + w, key ) * smoothstep( 0.304 + w, 0.300 - w, r ); pkIron = a * 0.0035; diffuseColor.rgb = mix( dirt, top, a ) * mix( 0.25, 1.0, smoothstep( 0.012, 0.028 + w, key ) ) * smoothstep( 0.314, 0.303 - w, r ); }
        else diffuseColor.rgb = mix( dirt, top, pkKind > 6.42 ? 0.55 + 0.4 * D.b : 0.25 + 0.5 * D.b ); } }
      else if ( vWorn < 2.5 ) { float r = vWorn < 1.5 ? 0.55 : 1.0; k = mix( vec3( 0.86, 0.98, 0.74 ), vec3( 1.24, 1.10, 0.92 ), dry ); k = mix( vec3( 1.0 ), k, 0.55 + 0.45 * r ) * ( vWorn < 1.5 ? vec3( 0.77, 1.10, 0.62 ) : vec3( 1.12 ) ) * max( 0.12, 1.0 + r * ( ( B.g - 0.5 ) * 2.4 + ( A.g - 0.5 ) * 1.3 ) ); }
      else if ( vWorn < 3.5 ) k = vec3( 0.84 + 0.32 * A.r ) * ( 0.8 + 0.4 * B.g );
      else if ( vWorn < 4.5 ) k = vec3( ( 0.80 + 0.42 * dry ) * ( 0.90 + 0.2 * B.r ) ) * ( 1.0 - 0.5 * B.a * smoothstep( 0.34, 0.20, A.r ) ) * ( 1.0 - 0.22 * smoothstep( 0.86, 0.97, B.r ) ), pkDamp = 0.12 + 0.88 * smoothstep( 0.55, 0.15, dry );      // (cracked only where it's old and dark; and it's only there that it's damp enough to shine)
      else if ( vWorn < 5.5 ) k = mix( vec3( 0.74, 0.76, 0.66 ), vec3( 1.10, 1.08, 1.05 ), dry ) * ( 0.92 + 0.16 * B.r ) * ( 1.0 - 0.3 * B.a );
      else if ( vWorn < 6.5 ) k = vec3( 0.82 + 0.34 * B.r );
      else if ( vWorn < 7.5 ) { float foot = 1.0 - smoothstep( 0.1, 1.5, vWear.z + B.r * 0.5 ); k = vec3( 1.08 ) - vec3( 0.13, 0.12, 0.10 ) * smoothstep( 0.45, 1.0, A.b ) - vec3( 0.07, 0.06, 0.06 ) * B.r - vec3( 0.26, 0.24, 0.30 ) * foot * ( 0.35 + 0.65 * B.r ); k *= 1.0 - 0.06 * B.a; }
      else { k = vec3( 0.76 + 0.56 * A.b ) * ( 0.84 + 0.32 * B.r ); k = mix( k, k * vec3( 1.10, 1.06, 0.74 ), smoothstep( 0.6, 0.95, B.r ) * 0.7 ); }
      diffuseColor.rgb *= k; }
    diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.27, 0.60, 0.13 ) ) ), diffuseColor.rgb, 0.80 );      // (paint and grass are never as strong as that in winter light: lightout.js does the same)
  } else diffuseColor.rgb = vec3( 1.0 );
  float pkHx = dFdx( pkIron ), pkHy = dFdy( pkIron );`;
const BUMPS = `
  if ( pkKind > 6.1 && pkKind < 6.25 ) { vec3 a = cross( pkQ1, normal ), b = cross( normal, pkQ0 ); float d = dot( pkQ0, a ); normal = normalize( abs( d ) * normal + sign( d ) * ( pkHx * a + pkHy * b ) ); }
  { float fade = pkBump * ( 1.0 - smoothstep( 14.0, 42.0, pkFar ) ) * ( pkPave ? 0.35 : 1.0 );
    if ( ! pkGlass && vWhat.x < ${num(BUMPY - 0.5)} && fade > 0.004 ) { vec2 u = pkUv; pkNm = texture( tN, vec3( u, vWhat.x ) ).xyz; pkGloss = pkKind < - 0.5 ? 0.0 : min( 1.0, pkNm.z / 0.45 ) * fade * pkDamp; vec2 b = ( pkNm.xy * 2.0 - 1.0 ) * fade;
      vec3 p1 = cross( pkQ1, normal ), p0 = cross( normal, pkQ0 ), T = p1 * pkS0.x + p0 * pkS1.x, B = p1 * pkS0.y + p0 * pkS1.y; float m = max( dot( T, T ), dot( B, B ) );
      normal = normalize( normal * sqrt( max( 0.05, 1.0 - dot( b, b ) ) ) + ( T * b.x + B * b.y ) * ( m > 0.0 ? inversesqrt( m ) : 0.0 ) ); } }`;
// a window: whatever hangs in it, just behind the glass; behind that a room, a box looked into from where you are (so it's really behind); and over it all the street
// (by moonlight there's not much colour in anything: grass is more blue-grey than green)
export const DUSKY = 'outgoingLight = mix( outgoingLight, dot( outgoingLight, vec3( 0.25, 0.65, 0.10 ) ) * vec3( 0.86, 1.06, 1.42 ), 0.55 * uDark );';
const SHINE = `
  vec3 pkV = normalize( - vViewPosition ); ${DUSKY}
  // (after dark: the lamplight that falls here, looked up on a little picture of the park from above, and the headlights of the car you're in. In the daytime it's one question, and no more)
  if ( uLampsOn > 0.0 && ! pkGlass ) { vec3 q = vec3( vPk.zw, vWear.z ); float up = saturate( dot( normal, viewMatrix[ 1 ].xyz ) ); vec2 g = texture2D( tGlow, ( q.xy - uGlowAt.xy ) * uGlowAt.zw ).rg; float w = g.r * g.r * smoothstep( 0.0, 1.0, ( uLampsOn * 1.04 - g.g ) * 25.0 ) * smoothstep( 5.2, 2.6, q.z ) * ( 0.62 + 0.38 * up ) * 2.1;
    if ( uBeam.w > 0.0 ) { vec2 d = q.xy - uBeam.xy; float f = dot( d, uBeamTo ), s = abs( d.x * uBeamTo.y - d.y * uBeamTo.x ); if ( f > 0.0 ) { float o = abs( s - 0.55 ) / ( 0.7 + f * 0.30 ); w += uBeam.w * smoothstep( 1.0, 0.1, o ) * smoothstep( 46.0, 8.0, f ) * smoothstep( 0.0, 1.6, f ) * 5.0 / ( 2.0 + f * 0.42 ) * mix( smoothstep( 0.9 + f * 0.05, 0.2 + f * 0.02, q.z - uBeam.z ) * 0.9, 0.62, up ); } }
    outgoingLight += mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ) ), 0.35 ) * vec3( 1.0, 0.70, 0.40 ) * w; }
  if ( pkGlass ) {
    vec3 T = normalize( cross( viewMatrix[ 1 ].xyz, normal ) ), B = cross( normal, T ); vec3 d = vec3( dot( pkV, T ), dot( pkV, B ), max( 0.04, - dot( pkV, normal ) ) );
    float bare = step( 5.65, pkKind ), full = step( 5.1, pkKind ) * ( 1.0 - bare ), blind = step( 5.4, pkKind ) * ( 1.0 - bare ); vec2 p = ( pkUv - 0.5 ) * vTint.xy; vec2 at = clamp( pkUv + d.xy / d.z * 0.05 / vTint.xy, 0.004, 0.996 );
    float dn = floor( vWhat.x + 0.5 ), cell = mod( dn, 4.0 ); vec4 dress = texture( tC, vec3( ( vec2( mod( cell, 2.0 ), floor( cell * 0.5 ) ) + at ) * 0.5, ${LAYERS.dressA ? LAYERS.dressA.index : 0}.0 + floor( dn * 0.25 ) ) ); dress.a *= 1.0 - bare;
    vec3 room = vec3( 0.0 );
    if ( blind < 0.5 ) { vec3 o = vec3( p.x + ( vWhat.z - 0.5 ) * 0.9, p.y + vTint.y * 0.5 + mix( 1.0, 0.02, full ), 0.0 ), t3 = vec3( ( ( d.x > 0.0 ? 1.8 : - 1.8 ) - o.x ) / d.x, ( ( d.y > 0.0 ? 2.3 : 0.0 ) - o.y ) / d.y, 3.4 / d.z ); vec3 h = o + d * min( t3.x, min( t3.y, t3.z ) );
      float s = 6.8 / ( 6.8 + h.z ), rn = mod( floor( vTint.z ), 4.0 ), x = h.x * s / 3.6; vec2 q = clamp( vec2( ( vTint.z > 3.5 ? - x : x ) + 0.5, ( h.y - 1.15 ) * s / 2.3 + 0.5 ), 0.003, 0.997 ); room = texture( tC, vec3( q.x, ( mod( rn, 2.0 ) + q.y ) * 0.5, ${LAYERS.roomsA ? LAYERS.roomsA.index : 0}.0 + floor( rn * 0.5 ) ) ).rgb; }
    float dark = step( vWhat.z, - 0.5 ); room = mix( room, vec3( 0.03, 0.028, 0.026 ), dark );
    vec3 lit = outgoingLight; vec3 inside = mix( room * 0.55, dress.rgb * ( lit * 0.62 + 0.12 ), dress.a ) * vec3( 0.9, 0.93, 0.91 );
    // (once it's dark: somebody's put the light on, each window in its own time and about a third of them not at all; the rest are dark behind the glass)
    if ( uDark + uLampsOn > 0.0 ) { float on = smoothstep( 0.0, 1.0, ( uLampsOn * 1.04 - fract( vWhat.z * 5.317 + vTint.z * 0.371 ) * 1.5 ) * 25.0 ) * ( 1.0 - dark ); vec3 warm = mix( vec3( 1.0, 0.62, 0.27 ), vec3( 1.0, 0.76, 0.46 ), fract( vWhat.z * 11.7 ) );
      inside = mix( inside * mix( 1.0, 0.10, uDark ), warm * mix( ( room + 0.10 ) * 1.55 * ( 0.75 + 0.5 * pkUv.y ), dress.rgb * ( 0.40 + 0.55 * pkUv.y ) + 0.03, dress.a ), on ); }
    vec2 lean = ( fract( pkUv * 1.0 ) - 0.5 ) * 0.035 + ( vec2( fract( vWhat.z * 7.0 ), fract( vWhat.z * 13.0 ) ) - 0.5 ) * 0.03; vec3 n = normalize( normal + T * lean.x + B * lean.y );
    vec3 r = reflect( pkV, n ); r = normalize( ( vec4( r, 0.0 ) * viewMatrix ).xyz ); float f = 0.13 + 0.17 * dark + ( 0.87 - 0.17 * dark ) * pow( 1.0 - saturate( - dot( pkV, normal ) ), 5.0 );
    vec3 st = pkStreet( r ); st = mix( st, vec3( dot( st, vec3( 0.3, 0.55, 0.15 ) ) ) * vec3( 0.98, 0.95, 0.89 ), dark * 0.85 ); outgoingLight = mix( inside, st, f );
  } else if ( pkKind > 6.5 ) outgoingLight = diffuseColor.rgb;
  else if ( pkKind > 5.8 ) { vec3 r = reflect( pkV, normal ); r = normalize( ( vec4( r, 0.0 ) * viewMatrix ).xyz ); vec3 l = outgoingLight / max( diffuseColor.rgb, vec3( 0.004 ) ), o = outgoingLight; outgoingLight = outgoingLight * 0.25 + diffuseColor.rgb * mix( vec3( 0.2, 0.2, 0.19 ), pkSky( r ), smoothstep( - 0.25, 0.2, r.y ) ) * min( vec3( 1.0 ), 0.35 + l * 0.5 ); if ( pkKind > 6.1 ) outgoingLight = mix( o, outgoingLight, 0.25 ); }
  else if ( pkGloss > 0.03 ) { vec3 r = reflect( pkV, normal ); r = normalize( ( vec4( r, 0.0 ) * viewMatrix ).xyz ); float f = 0.035 + 0.75 * pow( 1.0 - saturate( - dot( pkV, normal ) ), 5.0 ); vec3 sk = pkSky( r ); sk = mix( sk, vec3( dot( sk, vec3( 0.3, 0.5, 0.2 ) ) ) * vec3( 1.06, 1.0, 0.94 ) + 0.05, 0.75 - 0.5 * pkGloss ); outgoingLight = mix( outgoingLight, sk * smoothstep( - 0.2, 0.15, r.y ), f * pkGloss * pkGloss ); }`;      // (a dull shine smears the whole sky, clouds, haze and all, so it's paler than the blue it points at)


// the air between you and what's far off: a little gone to pale haze at a hundred yards, a quarter by the sea wall, most of it over the water (in place of the plain fog, which only starts out at sea)
// (the fog's own colour: evening.js takes it from pale by day to the evening's)
export const haze = (k) => `
#ifdef USE_FOG
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, 1.0 - exp( - vFogDepth * ${k} ) );
#endif`, HAZE = haze('0.0006');
const DIM = { uSkyIs: NIGHT.sky, uDark: NIGHT.night, uLampsOn: NIGHT.lamps, tGlow: NIGHT.glow, uGlowAt: NIGHT.glowAt, uBeam: NIGHT.beam, uBeamTo: NIGHT.beamTo }; export const hazy = (sh, leaf = false) => { sh.uniforms.uDark = NIGHT.night; if (leaf) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDark;').replace('#include <envmap_fragment>', DUSKY); };
// (the water: the sky in it, and the sun on it, as bright as they are just now)
export const wet = (m) => { m.uniforms.uSkyIs = NIGHT.sky; m.fragmentShader = 'uniform vec3 uSkyIs;\n' + m.fragmentShader.replace('vec3 sky = mix(uSkyH, uSkyZ, pow(max(r.y, 0.0), 0.6));', 'vec3 sky = uSkyIs * mix(uSkyH, uSkyZ, pow(max(r.y, 0.0), 0.6));').replace('* uDim;', '* uDim * uSkyIs;').replace('* 2.2 * uGlint;', '* 2.2 * uGlint * uSkyIs;').replace('* calm * min(uGlint, 1.0);', '* calm * min(uGlint, 1.0) * uSkyIs;').replace('#include <fog_fragment>', haze('0.0003')); };
// (lots of different shapes in one drawing, each as many times over as you like: park_lots.js. Each corner says which shape it's of, kind, and the sheet of numbers beside it says where that shape's first one is:
//  three to each: which way it's turned, how big and its pick; where it is; its colours)
export const ACROSS = 128; const LOT_AT = `
  int pkN = gl_InstanceID + int( texelFetch( batchingIdTexture, ivec2( int( kind + 0.5 ), 0 ), 0 ).r ); ivec2 pkAt = ivec2( ( pkN % ${ACROSS} ) * 3, pkN / ${ACROSS} );
  vec4 pkA = texelFetch( batchingTexture, pkAt, 0 ); mat4 batchingMatrix = mat4( pkA.x, 0.0, - pkA.y, 0.0, 0.0, pkA.z, 0.0, 0.0, pkA.y, 0.0, pkA.x, 0.0, vec4( texelFetch( batchingTexture, pkAt + ivec2( 1, 0 ), 0 ).xyz, 1.0 ) );`;
// (the same words as the rest of the park's, but for where it is and its colours. The others' are left just as they are: they're on the list of shaders made ahead, shaderahead.js)
const LOT_VERT = VERT.replace('#ifdef USE_INSTANCING\n  attribute vec4 home; attribute float pick;', '#ifdef USE_BATCHING\n  attribute float kind;');
const LOT_MAIN = VERT_MAIN.replace(/#ifdef USE_INSTANCING/g, '#ifdef USE_BATCHING').replace(/instanceMatrix/g, 'batchingMatrix').replace('pkI = pick;', 'pkI = pkA.w; vec4 home = texelFetch( batchingTexture, pkAt + ivec2( 2, 0 ), 0 );');
export const lots = () => LOTS || (LOTS = make(true));
export const material = () => MAT || (MAT = make());
// (the same again for the ground, made between the two: that's its turn to be drawn, before the homes, as it always was. Far off, where two things are as near as each other, it's whoever's last that shows)
let TURF = null; export const turf = () => TURF || (material(), TURF = make(true));
function make(many) {
  if (!U.tC.value) plainOnes(); const m = new THREE.MeshLambertMaterial(); m.name = 'park'; m.userData.eyeOwn = true; m.userData.solid = true; m.userData.keep = true;      // (eyeOwn: its windows are looked into from each eye's own place: stereo.js)
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, shade.uniforms, DIM); hazy(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (many ? LOT_VERT : VERT)).replace('#include <fog_vertex>', '#include <fog_vertex>\n' + (many ? LOT_MAIN : VERT_MAIN)); if (many) sh.vertexShader = sh.vertexShader.replace('#include <batching_vertex>', LOT_AT);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + shade.pars + FRAG).replace('#include <map_fragment>', PICTURE).replace('#include <normal_fragment_maps>', BUMPS)
      .replace('#include <lights_fragment_begin>', LIGHTS).replace('#include <envmap_fragment>', SHINE).replace('#include <fog_fragment>', HAZE); };
  m.customProgramCacheKey = () => (many ? 'park-lots-1' : 'park-23'); return m;
}
// the glass round a deck: nearly clear, a touch green at its edges, the sky in it at a slant (a shape with position, normal; one drawing for each design, only near you)
export function glass() {
  if (GLASS) return GLASS; const m = GLASS = new THREE.MeshLambertMaterial({ color: 0xb8d6d2, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }); m.name = 'park: glass'; m.userData.eyeOwn = true; m.userData.keep = true;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, DIM); sh.uniforms.tS = PIC; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG.replace(/^uniform.*$/m, 'uniform mediump sampler2D tS;')).replace('#include <lights_fragment_begin>', LIGHTS).replace('#include <envmap_fragment>', `
    vec3 pkV = normalize( - vViewPosition ), r = reflect( pkV, normal ); r = normalize( ( vec4( r, 0.0 ) * viewMatrix ).xyz ); float f = 0.07 + 0.8 * pow( 1.0 - abs( dot( pkV, normal ) ), 5.0 ); outgoingLight = mix( outgoingLight, pkStreet( r ), f / ( f + diffuseColor.a ) ); diffuseColor.a = min( 1.0, diffuseColor.a + f );`); };
  m.customProgramCacheKey = () => 'park-glass-4'; return m;
}

// (the trees' own material, the lanterns': the same sun and the same long shadows)
export const sunny = (sh, stride = 3.4) => shade.put(sh, stride);

// ---------------------------------------------------------------- the pictures
const dress = (t, srgb, mips) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = 8; t.userData.keep = true; t.needsUpdate = true; return t; };
function plainOnes() {      // (one dot a layer: each in its own plain colour)
  const c = new Uint8Array(Math.max(1, N) * 4), n = new Uint8Array(Math.max(1, BUMPY) * 4); TABLE.forEach((t, i) => { const h = t[4]; c.set([h >> 16, h >> 8 & 255, h & 255, 255], i * 4); }); for (let i = 0; i < n.length; i += 4) n.set([128, 128, 0, 255], i);
  U.tC.value = dress(new THREE.DataArrayTexture(c, 1, 1, Math.max(1, N)), true); U.tN.value = dress(new THREE.DataArrayTexture(n, 1, 1, Math.max(1, BUMPY)), false); if (!U.tW.value) U.tW.value = dress(new THREE.DataTexture(new Uint8Array([128, 128, 100, 0]), 1, 1), false);
}
const get = async (f) => { const u = BASE + f + '?v=' + (f === WORNF ? WORNV : FILES[f] || 0); let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return /\.hi\.tex$/.test(f) ? await r.blob() : await r.arrayBuffer(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
async function open(buf, zipped, big = false) { if (zipped) buf = await (big ? unzip(buf) : new Response(new Response(buf).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); const n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }
const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format, 8: THREE.RGBA_ASTC_8x8_Format };
const small = () => canAstc();
const levels = (F, k) => F.list[k].levels.map(([width, height, o, l]) => (F.get ? { width, height, o, l } : { width, height, data: new Uint8Array(F.buf, F.at + o, l) }));
const picture = (F, r) => createImageBitmap(new Blob([new Uint8Array(F.buf, F.at + r[0], r[1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });

export function start() { if (fetched) return; const a = small(); fetched = a ? [get('park.lo.tex')] : [get('park.lo.web')]; if (!careful() && !PHONE) fetched[1] = get(a ? 'park.hi.tex' : 'park.hi.web'); for (const p of fetched) p.catch(() => {}); }
export function load() {
  return LOADING || (LOADING = (async () => { const g = gen; try { if (!N) throw new Error('no pictures yet'); start(); const wo = worn(), a = small(), F = await open(await fetched[0], a); if (g !== gen) return; const T = {};
    for (const [k, srgb] of [['c', true], ['n', false]]) { const L = F.list[k], d = L.depth;
      if (a) { const lv = levels(F, k); T[k] = dress(new THREE.CompressedArrayTexture(lv, lv[0].width, lv[0].height, d, FORMAT[L.block]), srgb, true); }
      else { const s = L.size, px = new Uint8Array(s * s * 4 * d), cv = document.createElement('canvas'); cv.width = cv.height = s; const x = cv.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
        for (let i = 0; i < d; i++) { const b = await picture(F, L.pics[i]); x.clearRect(0, 0, s, s); x.drawImage(b, 0, 0); b.close(); px.set(x.getImageData(0, 0, s, s).data, i * s * s * 4); }
        T[k] = new THREE.DataArrayTexture(px, s, s, d); T[k].generateMipmaps = true; dress(T[k], srgb, true); } }
    if (g !== gen) return; const old = [U.tC.value, U.tN.value]; U.tC.value = T.c; U.tN.value = T.n; lo = a ? F : true; state = 'lo'; for (const t of old) if (t) t.dispose(); await wo; }
  catch (e) { console.warn('park pictures', e); state = 'plain'; if (g === gen) LOADING = null; } })());
}
// (its own small picture, the same for everything: it comes when it comes, and the park's fine without it)
async function worn() { const g = gen; try { const b = await createImageBitmap(new Blob([await get(WORNF)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (g !== gen) { b.close(); return; } const t = dress(new THREE.Texture(b), false, true); t.flipY = false; t.anisotropy = 4; t.onUpdate = () => { b.close(); t.onUpdate = null; }; const o = U.tW.value; U.tW.value = t; if (o) o.dispose(); } catch (e) { console.warn('park, the weathering', e); } }
const rest = () => new Promise(r => setTimeout(r));
//   after: (a phone) a promise to wait for first; pace: something to wait for before each goes to the graphics chip
export async function sharpen(renderer, { after = null, pace = rest } = {}) {
  const g = gen; await load(); if (g !== gen || state !== 'lo' || careful()) return; state = 'sharpening'; const a = small(), made = []; let F = null;
  try { if (PHONE && after) await after; if (g !== gen || !fetched) return; if (!fetched[1]) fetched[1] = get(a ? 'park.hi.tex' : 'park.hi.web'); { const b = await fetched[1]; F = a && PHONE && b.size > 4e6 ? await bits(b) : await open(b, a, true); } if (g !== gen) return; fetched = [null, null];      // (in that order: you may have left, and `fetched` be the next house's)
    const gl = renderer.getContext(), P = renderer.properties, st = renderer.state, T = {};
    for (const [k, srgb] of [['c', true], ['n', false]]) { const L = F.list[k], d = L.depth; let t, lv = null;
      if (a) { lv = levels(F, k).concat(levels(lo, k)); t = new THREE.CompressedArrayTexture(lv, lv[0].width, lv[0].height, d, FORMAT[L.block]); } else { t = new THREE.DataArrayTexture(null, L.size, L.size, d); t.generateMipmaps = true; }
      await pace(); if (g !== gen) return; made.push(t); dress(t, srgb, true); t.source.dataReady = false; renderer.initTexture(t); T[k] = t;      // (its place on the chip first, empty; then a layer at a time)
      const on = () => { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D_ARRAY, P.get(t).__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
      const ext = a ? gl.getExtension('WEBGL_compressed_texture_astc') : null, fmt = a ? ext[`COMPRESSED_${srgb ? 'SRGB8_ALPHA8' : 'RGBA'}_ASTC_${L.block}x${L.block}_KHR`] : 0;
      // (a phone: 27 MB opened, so it's a bit at a time, in the order it's in the file. All of one level's layers, a few at a time, then the next's; nobody sees it till it's all there)
      if (F.get) { for (const [j, m] of lv.entries()) { const one = (m.data ? m.data.length : m.l) / d, many = Math.max(1, Math.min(d, Math.floor(655360 / one))); for (let i = 0; i < d; i += many) { const c = Math.min(many, d - i), b = m.data ? m.data.subarray(i * one, (i + c) * one) : await F.get(m.o + i * one, c * one); await pace(); if (g !== gen) return; on(); gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, j, 0, 0, i, m.width, m.height, c, fmt, b); } } }
      else for (let i = 0; i < d; i++) { const b = a ? null : await picture(F, L.pics[i]); await pace(); if (g !== gen) { if (b) b.close(); return; } on();
        if (a) lv.forEach((m, j) => { const n = m.data.length / d; gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, j, 0, 0, i, m.width, m.height, 1, fmt, m.data.subarray(i * n, (i + 1) * n)); });
        else { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, L.size, L.size, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); } }
      if (!a) { await pace(); if (g !== gen) return; on(); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } if (a) t.mipmaps = [lv[0]].map(({ width, height }) => ({ width, height, data: null })); st.unbindTexture(); }
    const old = [U.tC.value, U.tN.value]; U.tC.value = T.c; U.tN.value = T.n; U.uSharp.value = 1; hi = T; lo = null; state = 'hi'; made.length = 0; for (const t of old) t.dispose(); if (a && F.buf) spent(F.buf); }
  catch (e) { console.warn('park pictures, full size', e); if (g === gen && state === 'sharpening') state = 'lo'; }
  finally { for (const t of made) t.dispose(); if (F && F.end) F.end(); }      // (left half way through: what there was of them goes too)
}
export function forget() { gen++; for (const t of [U.tC.value, U.tN.value, U.tW.value]) if (t) t.dispose(); U.tW.value = null; lo = hi = null; LOADING = fetched = null; state = 'none'; plainOnes(); }
export const how = () => state;      // (for the tests: 'plain', 'lo' or 'hi')
