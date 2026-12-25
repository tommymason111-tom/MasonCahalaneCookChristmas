// THE SNOWY WOOD (behind the coats: wardrobe.js): what it looks like. Blue dusk, a big moon, snow coming down through the firs, one lamp post with its lamp lit, a frozen pond with
// somebody's front door in the bank of sticks beside it, and the wardrobe you came out of standing in the snow with the light of the house showing between the coats.
//
// Everything that's modelled is in one small file (assets/wood/wood.bin, made by tools/wood/): shapes with their colours, their creases and which way the fur lies, no pictures at all. The
// fur, the knitting, the fir needles and the sparkle on the snow are worked out as it's drawn. It has a light of its own (the moon, the lamp, the wardrobe's glow) so it owes nothing to the
// house's. All of it's about twenty drawings.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { snowfall, squares, plain } from './snowfall.js';
import { picture } from '../../pace.js';
import { made } from '../made.js';

const TAU = Math.PI * 2, V3 = THREE.Vector3;
// MADE A BIT AT A TIME WHILE THE GAME'S BEING PLAYED: a thousandth and a half of a second of it, then the next picture (js/pace.js, which shares that out between everybody who's making something).
// `await breath()` in the middle of a loop goes straight on till this go's had its time. hurry(true): there's nothing to hold up (you're stood in the dark, waiting for it), so it's let have more of each
// (the house has closed with it half made: the next breath() is the last)
let since = -1e9, bit = 1.5, stopped = false; export const hurry = (on) => { bit = on ? 9 : 1.5; };
export const breath = async () => { if (performance.now() - since < bit) return; await picture(); if (stopped) throw new Error('the wood: not wanted now'); since = performance.now(); };
export const LAMP = [1.5, -4.4], DOOR = [0, 4.15], LODGE = [-8.4, -8.0, Math.atan2(7.2, 5.4)], POND = [-4.9, -9.4, 3.3, 2.3], EDGE = { x0: -9.4, x1: 9.4, z0: -13.2, z1: 4.5 }, SIDE = 3.05;      // (EDGE: how far you can walk. SIDE: that way it's only between the wardrobe's own sides that you can go past here)
// the sledge's way through the trees, and the lion's
export const TRACK = [[40, -22], [26, -14.5], [15, -8.8], [8.8, -6.3], [3.7, -5.6]], OFF = [[-0.2, -7.0], [-2.0, -11.2], [-6.0, -14.4], [-14, -17.6], [-26, -21.5], [-44, -30]], LIONS = [[-3.2, -34], [-1.4, -24], [-2.4, -16], [-1.0, -10.8], [-0.5, -6.4]];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
// (a line's corners in one list, made once: asked how far off it is for every bit of the ground, five lists made afresh each time was half a million bytes a picture as the wood was laid)
const line = (L) => Float64Array.from(L.flat()), toLine = (x, z, L) => { let d = 1e9; for (let i = 0; i < L.length - 2; i += 2) { const a = L[i], b = L[i + 1], c = L[i + 2], e = L[i + 3], ux = c - a, uz = e - b, t = Math.min(1, Math.max(0, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - a - ux * t, z - b - uz * t)); } return d; };
const PATH1 = line([[0, 3.6], [0.3, 0], [0.9, -3.2], [0.2, -7.5], [-1.4, -12]]), PATH2 = line([[0.4, -1], [-3.4, -3.6], [-6.6, -6.9]]), IN = line(TRACK), OUT = line([TRACK[4], ...OFF]);
const path = (x, z) => Math.min(toLine(x, z, PATH1), toLine(x, z, PATH2));
const pond = (x, z) => Math.hypot((x - POND[0]) / POND[2], (z - POND[1]) / POND[3]);
// how high the snow is (1 is the middle of the clearing)
export function ground(x, z) {
  const r = Math.hypot(x, z + 4.5), out = smooth(8, 20, r); let y = 1 + 0.16 * Math.sin(x * 0.55 + 1.3) * Math.cos(z * 0.48 - 0.4) + 0.07 * Math.sin(x * 1.3 - z * 0.9) + out * (0.9 + 0.75 * Math.sin(x * 0.17 + 2) * Math.cos(z * 0.15) + 0.35 * Math.sin(x * 0.31 - z * 0.27));
  const t = Math.min(toLine(x, z, IN), toLine(x, z, OUT)); y += (1.03 + out * 0.45 - y) * (1 - smooth(1.4, 3.2, t)) * 0.92; y += (0.99 - y) * (1 - smooth(0.35, 1.3, path(x, z))) * 0.75; y += (1 - y) * (1 - smooth(1.0, 2.2, Math.hypot(x - DOOR[0], z - DOOR[1])));
  const p = pond(x, z); y += (0.86 - y) * (1 - smooth(1.0, 1.35, p)); { const l = Math.hypot(x - LODGE[0], z - LODGE[1]); y += (0.98 - y) * (1 - smooth(1.7, 2.6, l)) * (p < 1 ? 0 : 1); } return y;
}

// ---------------------------------------------------------------- how it's lit: the same for everything in the wood
const LIGHT = `
  uniform vec3 uSunD, uSunC, uSky, uGnd, uHaze, uWarm; uniform vec4 uLamp, uHome, uGold; uniform float uT, uDawn; uniform highp sampler3D uNoise;
  float hh( vec3 p ) { p = fract( p * 0.3183099 + vec3( 0.71, 0.113, 0.419 ) ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
  float n3( vec3 x ) { vec3 i = floor( x ), f = x - i; f = f * f * ( 3.0 - 2.0 * f ); return texture( uNoise, ( i + f + 0.5 ) / 32.0 ).r; }      // (soft noise, for one look at a little cube of random numbers)
  vec3 glow( vec4 L, vec3 w, vec3 n, float soft ) { vec3 l = L.xyz - w; float d2 = dot( l, l ); return vec3( ( clamp( dot( n, l ) / sqrt( d2 ) * ( 1.0 - soft ) + soft, 0.0, 1.0 ) ) * L.w / ( 1.0 + 0.16 * d2 ) ); }
  vec3 lit( vec3 w, vec3 n, float ao, float soft ) { float up = n.y * 0.5 + 0.5; return mix( uGnd, uSky, up ) * ao + uSunC * clamp( dot( n, uSunD ) * ( 1.0 - soft ) + soft, 0.0, 1.0 ) * ( 0.35 + 0.65 * ao ) + ( glow( uLamp, w, n, soft + 0.12 ) + glow( uHome, w, n, soft + 0.12 ) ) * uWarm * ao + glow( uGold, w, n, soft + 0.3 ) * vec3( 1.0, 0.72, 0.40 ) * ao; }
  vec3 air( vec3 c, vec3 w ) { vec3 v = w - cameraPosition; float d = length( v ), k = 1.0 - exp( - pow( d * 0.0215, 1.7 ) ); return mix( c, uHaze * ( 0.86 + 0.5 * max( 0.0, dot( v / max( d, 1e-3 ), uSunD ) ) ), k ); }
  vec3 show( vec3 c ) { c = c * ( 1.12 + c * 0.15 ) / ( 1.0 + c * 0.47 ); vec3 o = max( c - 0.5, 0.0 ); return min( c, 0.5 ) + 0.5 * ( 1.0 - exp( - o * 2.0 ) ); }      // (nothing ever goes flat white: it only gets nearer to it)
  float glint( vec3 w, vec3 v, float d ) { vec3 c = floor( w * 90.0 ); float h = hh( c ); return step( 0.985, h ) * pow( abs( sin( h * 900.0 + dot( v, vec3( 23.0, 31.0, 17.0 ) ) ) ), 24.0 ) * ( 1.0 - smoothstep( 3.0, 9.0, d ) ); }`;
const VERT = `
  #include <common>
  #include <skinning_pars_vertex>
  attribute vec2 aK; attribute vec3 aN, aC, aF; varying vec3 vR, vW, vN, vC, vF; varying float vA; flat varying float vM; uniform float uT;
  #ifdef BLOOM
    attribute float aB; uniform float uBloom;
  #endif
  void main() {
    vec3 p = position, n = aN * 2.0079 - 1.0079; vR = position; vF = aF * 2.0079 - 1.0079; vC = aC * aC * 2.0; vA = aK.x; vM = floor( aK.y * 255.0 + 0.5 );
    #ifdef USE_SKINNING
      #include <skinbase_vertex>
      mat4 sk = bindMatrixInverse * ( skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW ) * bindMatrix; p = ( sk * vec4( p, 1.0 ) ).xyz; n = mat3( sk ) * n;
    #endif
    #ifdef BLOOM
      p *= smoothstep( 0.0, 1.0, uBloom - aB );
    #endif
    #ifdef USE_INSTANCING
      p = ( instanceMatrix * vec4( p, 1.0 ) ).xyz; n = mat3( instanceMatrix ) * n; vec3 o = instanceMatrix[ 3 ].xyz;
      #ifdef TREES
        float h = position.y * 0.10; p.x += sin( uT * 0.7 + o.x * 0.3 + position.y * 0.5 ) * h * h * 0.07; p.z += cos( uT * 0.53 + o.z * 0.4 + position.y * 0.4 ) * h * h * 0.05;
      #endif
    #endif
    vec4 w = modelMatrix * vec4( p, 1.0 ); vW = w.xyz; vN = mat3( modelMatrix ) * n; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = LIGHT + `
  varying vec3 vR, vW, vN, vC, vF; varying float vA; flat varying float vM; uniform float uLit;
  void main() {
    vec3 n = normalize( vN ), v = cameraPosition - vW, c = vC; float d = length( v ), ao = vA; v /= d; float soft = 0.10, shine = 0.03, pw = 14.0, rim = 0.16, self = 0.0;
    #ifdef TREES
      if ( d < 0.55 ) discard;      // (never a bough right in your eyes)
      if ( vM > 6.5 && vM < 7.5 ) {      // (a bough: needles along it, and the snow it's holding)
        float u = vF.x, k = abs( vF.y ), l = vF.z * 4.0, s = ( u * l * 9.0 + k * 1.9 ), px = fwidth( s ), tw = abs( fract( s ) - 0.5 ) * 2.0, fine = clamp( px * 1.4, 0.0, 1.0 ), need = mix( smoothstep( 0.10, 0.34, 1.0 - tw * ( 0.55 + 0.62 * k ) ), 1.0, fine );
        if ( need < 0.35 && k > 0.10 ) discard; float edge = 1.0 - 0.30 * abs( fract( s * 0.5 ) - 0.5 ) * 2.0; if ( k > edge && fine < 0.8 ) discard;
        if ( ! gl_FrontFacing ) { n = - n; ao *= 0.40; } float snowy = smoothstep( 0.40, 0.62, n3( vW * 5.0 ) * 0.55 + vC.x * 0.42 + 0.26 * ( 1.0 - k ) * u - 0.10 ) * ( gl_FrontFacing ? 1.0 : 0.0 );
        c = mix( mix( vec3( 0.016, 0.050, 0.034 ), vec3( 0.050, 0.130, 0.075 ), u * 0.7 + 0.3 * k ) * ( 0.7 + 0.6 * n3( vW * 23.0 ) ), vec3( 0.84, 0.89, 0.97 ), snowy ); soft = mix( 0.2, 0.3, snowy ); rim = 0.05;
      } else
    #endif
    if ( vM > 7.5 ) { soft = 0.28; rim = 0.10; c *= 0.96 + 0.06 * n3( vW * 30.0 ); self = glint( vW, v, d ); }                                              // snow
    else if ( vM > 5.5 ) { if ( distance( vW, uLamp.xyz ) < 0.6 ) c = mix( vec3( 0.075, 0.170, 0.330 ) * ( 0.7 + 0.9 * n3( vR * 26.0 ) ), c * ( 0.4 + 0.6 * uLit ), min( uLit, 1.0 ) ); gl_FragColor = vec4( show( air( c * 1.7, vW ) ), 1.0 );
      #include <colorspace_fragment>
      return; }                                                                                                                                              // something alight
    else if ( vM > 4.5 ) { shine = 0.55; pw = 34.0; }                                                                                                          // metal
    else if ( vM > 3.5 ) { shine = 0.40; pw = 46.0; }                                                                                                          // polished: horn, ice, lacquer
    else if ( vM > 2.5 ) { shine = 1.1; pw = 160.0; soft = 0.25; }                                                                                             // an eye
    else if ( vM > 1.5 ) { float k = 1.0 - smoothstep( 2.0, 5.0, d ); if ( k > 0.0 ) c *= 1.0 + k * ( 0.30 * n3( vR * 260.0 ) - 0.15 ); shine = 0.01; rim = 0.10; }      // cloth and wool
    else if ( vM > 0.5 ) { float k = 1.0 - smoothstep( 2.6, 7.0, d ); soft = 0.20; rim = 0.42; shine = 0.03; if ( k > 0.0 ) { vec3 f = normalize( vF + vec3( 0.0, 1e-4, 0.0 ) ), q = vR - f * dot( vR, f ) * 0.88; float a = n3( q * 330.0 ), b = n3( q * 120.0 + 7.0 ); c *= 1.0 + k * ( 0.52 * a + 0.30 * b - 0.40 ); } }      // fur: fine strands, lying the way it grows
    vec3 L = lit( vW, n, ao, soft ), o = c * L, hv = normalize( v + uSunD ); vec3 ld = uLamp.xyz - vW; float ll = dot( ld, ld ); vec3 hl = normalize( v + ld / sqrt( ll ) );
    o += ( uSunC * 1.4 * pow( max( 0.0, dot( n, hv ) ), pw ) + uWarm * uLamp.w * 0.45 / ( 1.0 + 0.16 * ll ) * pow( max( 0.0, dot( n, hl ) ), pw ) ) * shine * ao; float e = 1.0 - max( 0.0, dot( n, v ) ); o += e * e * e * rim * ( uSky * 0.55 + uGold.w * vec3( 0.05, 0.03, 0.01 ) ) * ( 0.4 + 0.6 * c ) * ao; o += self * vec3( 0.7, 0.8, 1.0 ) * 0.7;
    gl_FragColor = vec4( show( air( o, vW ) ), 1.0 );
    #include <colorspace_fragment>
  }`;
// the snow on the ground: soft drifts, the trodden way, a glint here and there; and the pond, frozen
const SNOW_V = `attribute vec3 aG; varying vec3 vW, vN, vG; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vN = normal; vG = aG; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SNOW_F = LIGHT + `
  varying vec3 vW, vN, vG; uniform vec4 uShade[ 10 ]; uniform vec4 uGreen;
  void main() {
    vec3 v = cameraPosition - vW; float d = length( v ), near = 1.0 - smoothstep( 5.0, 18.0, d ), tr = vG.y; v /= d; vec2 q = vW.xz; float ice = smoothstep( 0.02, 0.10, vG.z );
    float e = 0.05, a = n3( vec3( q * 2.3, 1.0 ) ), h0 = a, hx = n3( vec3( ( q + vec2( e, 0.0 ) ) * 2.3, 1.0 ) ), hz = n3( vec3( ( q + vec2( 0.0, e ) ) * 2.3, 1.0 ) ); vec3 n = vN - vec3( hx - h0, 0.0, hz - h0 ) * ( 1.5 + 2.2 * tr ) * near * ( 1.0 - ice );
    if ( near > 0.05 && ice < 0.5 ) { mat2 T = mat2( 0.79, 0.61, - 0.61, 0.79 ); vec2 p = T * q * 9.0; vec3 o = vec3( p, p.x * 0.6 + p.y * 0.5 ); float f = n3( o ), fx = n3( o + vec3( 0.16, 0.0, 0.05 ) ), fz = n3( o + vec3( 0.0, 0.16, 0.05 ) ); vec2 g = vec2( fx - f, fz - f ) * T; n -= vec3( g.x, 0.0, g.y ) * ( 0.5 + 1.7 * tr ) * near; } n = normalize( n );
    vec3 c = mix( vec3( 0.86, 0.90, 0.97 ), vec3( 0.70, 0.77, 0.90 ), tr * 0.55 ) * ( 0.95 + 0.07 * a ); float ao = vG.x * ( 1.0 - 0.14 * tr );
    for ( int i = 0; i < 10; i ++ ) { vec4 S = uShade[ i ]; vec2 s = q - S.xy; float r2 = dot( s, s ); if ( r2 < S.z * S.z ) { float k = 1.0 - sqrt( r2 ) / S.z; ao *= 1.0 - S.w * k * sqrt( k ); } }
    float gk = 0.0; if ( uGreen.z > 0.0 ) { float r = length( q - uGreen.xy ) / 2.3, e2 = n3( vec3( q * 6.0, 2.0 ) ) * 0.3 + n3( vec3( q * 19.0, 5.0 ) ) * 0.2, g = uGreen.z * 1.45 - r - e2; gk = smoothstep( 0.0, 0.10, g ); if ( gk > 0.0 ) { float b = n3( vec3( q.x * 70.0, q.y * 34.0, 1.0 ) ), b2 = n3( vec3( q * 9.0, 8.0 ) ); c = mix( c, mix( vec3( 0.040, 0.095, 0.022 ), vec3( 0.200, 0.360, 0.085 ), b * 0.75 + 0.35 * b2 ) * ( 0.75 + 0.25 * smoothstep( 0.0, 0.5, g ) ), gk ); n = normalize( mix( n, vN + vec3( b - 0.5, 0.0, b2 - 0.5 ) * 0.7, gk ) ); } }
    float shine = 0.0; if ( ice > 0.0 ) { float s = n3( vec3( q * 1.7, 9.0 ) ), cr = ( 1.0 - smoothstep( 0.0, 0.035, abs( n3( vec3( q * 2.1, 3.0 ) ) - 0.5 ) ) ) * 0.5 + ( 1.0 - smoothstep( 0.0, 0.02, abs( n3( vec3( q.yx * 4.6, 7.0 ) ) - 0.52 ) ) ) * 0.25; c = mix( c, mix( vec3( 0.10, 0.20, 0.32 ), vec3( 0.52, 0.64, 0.78 ), smoothstep( 0.42, 0.72, s ) + cr ), ice ); shine = ice; }
    vec3 o = c * lit( vW, n, ao, 0.22 ); if ( shine > 0.0 ) { vec3 r = reflect( - v, vec3( 0.0, 1.0, 0.0 ) ); vec3 to = uLamp.xyz - vW; float m = max( 0.0, dot( r, normalize( to ) ) ); o += shine * ( pow( m, 90.0 ) * uWarm * 1.6 + pow( max( 0.0, dot( r, uSunD ) ), 200.0 ) * vec3( 0.8, 0.9, 1.0 ) + uHaze * 0.35 * pow( 1.0 - max( 0.0, v.y ), 3.0 ) ); }
    o += glint( vW, v, d ) * ( 1.0 - ice ) * ( 1.0 - gk ) * vec3( 0.75, 0.85, 1.0 ) * ( 0.35 + 1.4 * uLamp.w / ( 1.0 + 0.16 * dot( uLamp.xyz - vW, uLamp.xyz - vW ) ) ); gl_FragColor = vec4( show( air( o, vW ) ), 1.0 );
    #include <colorspace_fragment>
  }`;
// the sky: dusk going down to a pale edge, stars, the moon with a ring round it, and rank after rank of firs getting paler as they go
const SKY_V = `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4( position * 50.0 + cameraPosition, 1.0 ); gl_Position = p.xyww; }`;
const SKY_F = LIGHT + `
  varying vec3 vD; float tri( float x ) { return abs( fract( x ) - 0.5 ) * 2.0; }
  void main() {
    vec3 d = normalize( vD ); float h = d.y, az = atan( d.x, - d.z ), m = max( 0.0, dot( d, uSunD ) ); vec3 edge = uHaze * ( 0.86 + 0.5 * m ), c = mix( edge, vec3( 0.050, 0.105, 0.275 ), smoothstep( 0.02, 0.34, h ) ); c = mix( c, vec3( 0.013, 0.030, 0.105 ), smoothstep( 0.25, 0.95, h ) ); c += vec3( 0.20, 0.09, 0.10 ) * exp( - h * h * 40.0 ) * ( 0.5 - 0.5 * sin( az + 2.6 ) );
    c = mix( c, c * vec3( 1.45, 1.20, 1.10 ) + vec3( 0.42, 0.17, 0.06 ) * exp( - max( h, 0.0 ) * 6.5 ) * ( 1.0 - smoothstep( - 0.9, 0.55, d.z ) ), uDawn );
    vec3 q = d * 95.0, f = floor( q ); float s = hh( f ); vec3 g = fract( q ) - 0.5; c += step( 0.972, s ) * ( 1.0 - smoothstep( 0.0, 0.30, length( g ) ) ) * smoothstep( 0.10, 0.45, h ) * ( 0.55 + 0.45 * sin( uT * ( 1.0 + s * 3.0 ) + s * 700.0 ) ) * vec3( 0.75, 0.85, 1.0 );
    float r = acos( clamp( m, 0.0, 1.0 ) ), sea = n3( d * 46.0 ) * 0.6 + n3( d * 110.0 ) * 0.4; c += vec3( 0.55, 0.62, 0.75 ) * ( 0.16 * exp( - r * 7.0 ) + 0.030 * exp( - ( r - 0.36 ) * ( r - 0.36 ) * 700.0 ) ); c = mix( c, vec3( 0.93, 0.94, 0.90 ) * ( 0.72 + 0.34 * smoothstep( 0.30, 0.62, sea ) ) * 1.15, 1.0 - smoothstep( 0.049, 0.052, r ) );
    for ( int i = 0; i < 3; i ++ ) { float k = float( i ), N = 214.0 - k * 44.0, x = ( az * 0.159155 + 0.5 ) * N, id = floor( x ), t = 0.060 - 0.012 * k + ( 0.050 + 0.030 * k ) * pow( 1.0 - tri( x + 0.5 ), 1.2 ) * ( 0.45 + 0.9 * hh( vec3( id, k, 3.0 ) ) ) + 0.006 * tri( h * 160.0 ); c = mix( c, uHaze * mix( 0.70, 0.40, k * 0.5 ), 1.0 - smoothstep( - 0.0025, 0.0025, h - t ) ); }
    gl_FragColor = vec4( show( c ), 1.0 );
    #include <colorspace_fragment>
  }`;
// footprints, laid on the snow
const MARK_V = `attribute vec4 iP, iB; varying vec2 vU; varying vec4 vB; varying vec3 vW; void main() { float c = cos( iB.x ), s = sin( iB.x ); vec2 q = position.xy * vec2( iB.w, 1.0 ) * iP.w; q = mat2( c, - s, s, c ) * q; vU = position.xy * 2.0; vB = iB; vec4 w = vec4( iP.x + q.x, iP.y, iP.z + q.y, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; if ( iB.z <= 0.003 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`;
const MARK_F = LIGHT + `
  varying vec2 vU; varying vec4 vB; varying vec3 vW; uniform vec4 uGreen;
  void main() { float r = length( vU ), k = vB.y, a = 0.0; vec3 c = vec3( 0.07, 0.12, 0.26 ); if ( r > 1.0 ) discard; float d = length( vW - cameraPosition );
    vec2 p = vU; if ( k > 1.5 && k < 2.5 ) { a = 1.0 - smoothstep( 0.30, 0.46, length( p * vec2( 1.0, 1.2 ) + vec2( 0.0, 0.25 ) ) ); for ( int i = 0; i < 4; i ++ ) { float t = ( float( i ) - 1.5 ) * 0.52; a = max( a, 1.0 - smoothstep( 0.13, 0.22, length( p - vec2( sin( t ) * 0.66, cos( t ) * 0.62 ) ) ) ); } } else if ( k > 2.5 ) { p.x = abs( p.x ) - 0.34; a = 1.0 - smoothstep( 0.20, 0.38, length( p * vec2( 1.0, 0.42 ) ) ); } else a = 1.0 - smoothstep( 0.62, 0.86, max( length( ( p - vec2( 0.0, 0.42 ) ) * vec2( 1.35, 1.7 ) ), 0.0 ) * step( - 0.05, p.y ) + length( ( p + vec2( 0.0, 0.55 ) ) * vec2( 1.7, 2.0 ) ) * step( p.y, - 0.05 ) );
      a *= vB.z * 0.55 * ( 1.0 - smoothstep( 9.0, 16.0, d ) ) * ( 1.0 - smoothstep( 0.0, 0.3, uGreen.z * 1.25 - length( vW.xz - uGreen.xy ) / 2.3 ) );
    if ( a < 0.01 ) discard; gl_FragColor = vec4( show( c ), a );
    #include <colorspace_fragment>
  }`;
// halos round what's lit, breath, smoke and flung snow (iC: how bright, how it's lit: 0 a halo, 1 a puff)
// (a glow fades as you come right up to it: you walk in and out through the wardrobe's, and it'd turn everything white, then go out like a switch)
const HAZE_V = `attribute vec4 iP, iC; varying vec2 vU; varying vec4 vC; void main() { vec4 m = viewMatrix * vec4( iP.xyz, 1.0 ); vU = position.xy * 2.0; vC = iC; if ( iC.w < 0.5 ) vC.rgb *= smoothstep( 0.1, 0.36, length( m.xyz ) / max( iP.w, 0.01 ) ); m.xy += position.xy * iP.w; if ( iC.w < 0.5 ) m.xyz -= normalize( m.xyz ) * 0.25; gl_Position = projectionMatrix * m; if ( iP.w <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`;
const HAZE_F = `varying vec2 vU; varying vec4 vC; void main() { float r = length( vU ), f = max( 0.0, 1.0 - r ); if ( vC.w < 0.5 ) { float a = f * f * ( 0.35 + 0.65 * f * f ); gl_FragColor = vec4( vC.rgb * a, 0.0 ); } else { float a = f * f * vC.a * 0.0 + smoothstep( 0.0, 0.9, f ) * ( vC.w - 1.0 ); gl_FragColor = vec4( vC.rgb * a, a ); } if ( r > 1.0 ) discard;
    #include <colorspace_fragment>
  }`;

const dummy = new THREE.Object3D(), _m = new THREE.Matrix4(), _p = new V3();
// (a ball round the lot of it, a bit at a time)
async function around(P) { let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9; for (let i = 0; i < P.length; i += 3) { if (!(i % 6144)) await breath(); const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z; } return new THREE.Sphere(new V3((a + d) / 2, (b + e) / 2, (c + f) / 2), Math.hypot(d - a, e - b, f - c) / 2); }
export class Wood {
  constructor(small) { stopped = false; this.small = small; this.root = new THREE.Group(); this.root.name = 'the wood'; this.M = {}; this.at = new V3(); this.marks = 0; this.puffs = 0; this.t = 0; this.sheds = []; }
  // everything read, shaped and put in its place, a piece a picture
  async build() {
    const buf = await (await fetch('./assets/wood/wood.bin')).arrayBuffer(); await MeshoptDecoder.ready; const n = new DataView(buf).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n;
    for (const m of L) { await breath(); const [a, al, b, bl] = m.a, v = new Uint8Array(m.v * m.s), I = new Uint32Array(m.i); MeshoptDecoder.decodeVertexBuffer(v, m.v, m.s, new Uint8Array(buf, base + a, al)); await breath(); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(I.buffer), m.i, 4, new Uint8Array(buf, base + b, bl)); const u = new Uint16Array(v.buffer), P = new Float32Array(m.v * 3), k = m.sc / 65535, w = m.s / 2; for (let i = 0, j = 0; i < m.v; i++) { if (!(i & 1023)) await breath(); for (let q = 0; q < 3; q++) P[j++] = u[i * w + q] * k + m.lo[q]; } this.M[m.n] = { ...m, P, B: v, I: m.v < 65536 ? new Uint16Array(I) : I, ball: await around(P) }; }
    const U = this.U = { uT: { value: 0 }, uSunD: { value: new V3(-0.36, 0.40, -0.84).normalize() }, uSunC: { value: new V3(0.50, 0.60, 0.84) }, uSky: { value: new V3(0.30, 0.42, 0.70) }, uGnd: { value: new V3(0.17, 0.23, 0.38) }, uHaze: { value: new V3(0.185, 0.275, 0.47) }, uWarm: { value: new V3(1.0, 0.60, 0.25) }, uLamp: { value: new THREE.Vector4() }, uHome: { value: new THREE.Vector4() }, uGold: { value: new THREE.Vector4(0, 0, 0, 0) }, uBloom: { value: 0 }, uDawn: { value: 0 }, uLit: { value: 1 }, uShade: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uGreen: { value: new THREE.Vector4() }, uNoise: { value: this.noise() } };
    const mat = (name, defines, o = {}) => new THREE.ShaderMaterial({ name, defines, uniforms: U, vertexShader: VERT, fragmentShader: FRAG, toneMapped: false, ...o }); this.mat = mat('wood', {}); this.matSkin = mat('wood folk', {}); this.matTree = mat('wood firs', { TREES: 1 }, { side: THREE.DoubleSide }); this.matBloom = mat('wood flowers', { BLOOM: 1 }, { side: THREE.DoubleSide }); await breath();
    // what stands still, as one: the lamp post, the wardrobe, the house in the bank
    const put = (n, x, z, yaw, dy = 0) => [n, new THREE.Matrix4().makeRotationY(yaw).setPosition(x, ground(x, z) + dy, z)]; this.still = this.add(new THREE.Mesh(await this.joined([put('lamp', ...LAMP, 0.5), put('wardrobe', ...DOOR, Math.PI), put('lodge', ...LODGE, -0.02)]), this.mat)); await breath();
    await this.trees(); await breath(); await this.floor(); await breath(); this.sky = this.add(plain(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.ShaderMaterial({ name: 'wood sky', uniforms: U, vertexShader: SKY_V, fragmentShader: SKY_F, side: THREE.BackSide, toneMapped: false, depthWrite: false })), 5));
    const F = this.fall = snowfall({ n: this.small ? 1500 : 2600, wide: 17, high: 7.5, big: 1.15 }); this.add(F.mesh); F.U.uK.value = 0.85;
    // marks, halos and puffs
    const NM = this.NM = 260, own = (name, v, f, o) => new THREE.ShaderMaterial({ name, uniforms: U, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o }); this.mP = new Float32Array(NM * 4); this.mB = new Float32Array(NM * 4); this.mk = this.add(plain(new THREE.Mesh(squares([['iP', this.mP, true], ['iB', this.mB, true]], NM), own('wood marks', MARK_V, MARK_F, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })), 2));
    const NG = this.NG = 64; this.gP = new Float32Array(NG * 4); this.gC = new Float32Array(NG * 4); this.gl = this.add(plain(new THREE.Mesh(squares([['iP', this.gP, true], ['iC', this.gC, true]], NG), own('wood halos', HAZE_V, HAZE_F, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })), 6)); this.P = []; for (let i = 0; i < NG - HALOS; i++) this.P.push({ t: 0, s: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, g: 0, k: 0 });
    await breath(); await this.flowers(); await breath(); this.icicles(); await breath(); return this;
  }
  noise() { const r = seeded(9), d = new Uint8Array(32768); for (let i = 0; i < d.length; i++) d[i] = r() * 256; const t = this.cube = new THREE.Data3DTexture(d, 32, 32, 32); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
  // the blue going out of the dusk, and a bit of morning coming up behind the trees (0..1)
  dawn(k) { const U = this.U; U.uDawn.value = k; for (const n in DAY) { const [a, b] = DAY[n]; U[n].value.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); } }
  add(o) { o.raycast = () => {}; o.userData.live = true; o.traverse && o.traverse(c => { c.castShadow = c.receiveShadow = false; }); if (o.geometry) o.geometry.userData.keep = true; this.root.add(o); return o; }
  // a model as a shape the graphics chip can have (its bytes as they came, only the places turned to metres)
  geo(m) { const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(m.B, m.s), A = (n, o) => new THREE.InterleavedBufferAttribute(b, n, o, true); g.setAttribute('position', new THREE.BufferAttribute(m.P, 3)); g.setAttribute('aK', A(2, 6)); g.setAttribute('aN', A(3, 8)); g.setAttribute('aC', A(3, 12)); g.setAttribute('aF', A(3, 16)); if (m.bones) { g.setAttribute('skinIndex', new THREE.InterleavedBufferAttribute(b, 4, 20, false)); g.setAttribute('skinWeight', A(4, 24)); } g.setIndex(new THREE.BufferAttribute(m.I, 1)); if (m.ball) g.boundingSphere = m.ball.clone(); else g.computeBoundingSphere(); g.userData.keep = true; return g; }
  async joined(L) { let nv = 0, ni = 0; for (const [n] of L) { nv += this.M[n].v; ni += this.M[n].i; } const P = new Float32Array(nv * 3), B = new Uint8Array(nv * 20), I = new Uint32Array(ni), p = new V3(); let v0 = 0, i0 = 0; for (const [n, M] of L) { const m = this.M[n]; B.set(m.B, v0 * 20); for (let i = 0; i < m.v; i++) { if (!(i & 127)) await breath(); p.fromArray(m.P, i * 3).applyMatrix4(M).toArray(P, (v0 + i) * 3); const o = (v0 + i) * 20 + 8; p.set(B[o] - 128, B[o + 1] - 128, B[o + 2] - 128).transformDirection(M); B[o] = p.x * 127 + 128; B[o + 1] = p.y * 127 + 128; B[o + 2] = p.z * 127 + 128; } for (let i = 0; i < m.i; i++) I[i0 + i] = m.I[i] + v0; v0 += m.v; i0 += m.i; } return this.geo({ P, B, s: 20, I, ball: await around(P) }); }
  // the firs: thick all round, thinned for the clearing and the ways through it
  async trees() {
    const r = seeded(77), T = { fir0: [], fir1: [], fir2: [], far1: [] }, had = []; this.blocks = []; const tr = line([...TRACK, ...OFF]), lions = line(LIONS), clear = (x, z) => Math.hypot(x / 8.3, (z + 4.6) / 8.6) > 1 && toLine(x, z, tr) > 2.7 && toLine(x, z, lions) > 1.9 && Math.hypot(x - LODGE[0], z - LODGE[1]) > 3.4 && pond(x, z) > 1.35 && !(z > 1.5 && Math.abs(x) < 2.1 && z < 6);
    for (const [x, z, s] of [[-3.4, 4.6, 0.85], [3.3, 4.9, 0.95], [-5.6, 1.6, 0.8], [5.8, 0.4, 0.9], [7.4, -4.4, 1.05], [-7.9, -2.6, 0.95], [-1.9, 7.2, 1.1], [1.7, 7.6, 1.0], [5.9, 4.2, 1.15], [-6.6, 5.2, 1.1]]) { had.push([x, z]); T.fir0.push([x, z, s]); }
    for (let i = 0; i < 2600 && had.length < 190; i++) { if (!(i & 7)) await breath(); const a = r() * TAU, d = 8 + Math.pow(r(), 0.8) * 42, x = Math.sin(a) * d, z = -4.5 + Math.cos(a) * d; if (!clear(x, z)) continue; const gap = d < 20 ? 2.3 : 2.9; let ok = true; for (const [p, q] of had) if (Math.hypot(p - x, q - z) < gap) { ok = false; break; } if (!ok) continue; had.push([x, z]); T[d > 20 ? 'far1' : T.fir0.length < 18 && d < 13.5 ? 'fir0' : r() < 0.55 ? 'fir1' : 'fir2'].push([x, z, 0.75 + r() * 0.55]); }
    this.spots = had; for (const k in T) { await breath(); const m = new THREE.InstancedMesh(this.geo(this.M[k]), this.matTree, T[k].length); for (let i = 0; i < T[k].length; i++) { if (!(i & 7)) await breath(); const [x, z, s] = T[k][i]; dummy.position.set(x, ground(x, z) - 0.04, z); dummy.rotation.set((r() - 0.5) * 0.05, r() * TAU, (r() - 0.5) * 0.05); dummy.scale.set(s, s * (0.92 + r() * 0.2), s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (x > EDGE.x0 - 2 && x < EDGE.x1 + 2 && z > EDGE.z0 - 2 && z < SIDE + 2) for (const [a, b] of [[2.05, 1.0], [1.0, 2.05], [1.55, 1.55]]) this.blocks.push({ x0: x - a * s, x1: x + a * s, z0: z - b * s, z1: z + b * s, y1: 6 }); } m.frustumCulled = false; this.add(m); }
    // (its lean, for the same trees every time)
  }
  async floor() {
    const M = await made('wood'), g = M ? await M.shape('floor') : await this.snowy(); g.boundingSphere = new THREE.Sphere(new V3(0, 1, -4.5), 72); this.snow = this.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'wood snow', uniforms: this.U, vertexShader: SNOW_V, fragmentShader: SNOW_F, toneMapped: false }))); this.snow.frustumCulled = false; this.snow.renderOrder = 1;
  }
  // (its shape: from where the firs are, so they're put in first)
  async snowy() {
    const SP = this.spots, BY = [[LAMP[0], LAMP[1], 0.8], [DOOR[0], DOOR[1] + 0.2, 1.4], [LODGE[0], LODGE[1], 2.8]], R = [], N = 84; for (let i = 0; i < 46; i++) R.push(0.42 * i + 0.0009 * i * i * i * 0.62); const nv = R.length * N, P = new Float32Array(nv * 3), G = new Float32Array(nv * 3), I = new Uint16Array((R.length - 1) * N * 6), NN = new Float32Array(nv * 3), e = 0.08, C = [0, -4.5]; let o = 0; for (let i = 0; i < R.length; i++) { for (let j = 0; j < N; j++, o += 3) { if (!(j & 3)) await breath(); const a = (j + (i & 1) * 0.5) / N * TAU, x = C[0] + Math.sin(a) * R[i], z = C[1] + Math.cos(a) * R[i], y = ground(x, z); P[o] = x; P[o + 1] = y; P[o + 2] = z; const nx = ground(x - e, z) - ground(x + e, z), nz = ground(x, z - e) - ground(x, z + e), l = Math.hypot(nx, 2 * e, nz); NN[o] = nx / l; NN[o + 1] = 2 * e / l; NN[o + 2] = nz / l;
      let ao = 1; for (let u = 0; u < SP.length; u++) { const p = SP[u][0], q = SP[u][1], d = Math.hypot(p - x, q - z); if (d < 2.6) ao *= 1 - 0.62 * Math.pow(1 - d / 2.6, 1.3); } for (let u = 0; u < 3; u++) { const p = BY[u][0], q = BY[u][1], s = BY[u][2], d = Math.hypot(p - x, q - z); if (d < s) ao *= 0.55 + 0.45 * d / s; } const t = Math.max(1 - smooth(0.25, 0.75, path(x, z)), 0.55 * (1 - smooth(0.5, 1.1, Math.min(toLine(x, z, IN), toLine(x, z, OUT))))); G[o] = ao; G[o + 1] = t; G[o + 2] = Math.max(0, 1 - smooth(0.86, 1.02, pond(x, z))); } }
    o = 0; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < N; j++, o += 6) { const a = i * N + j, b = i * N + (j + 1) % N, c = a + N, d = b + N; I[o] = a; I[o + 1] = c; if (i & 1) { I[o + 2] = I[o + 4] = d; I[o + 3] = a; I[o + 5] = b; } else { I[o + 2] = I[o + 3] = b; I[o + 4] = c; I[o + 5] = d; } } await breath();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(NN, 3)); g.setAttribute('aG', new THREE.BufferAttribute(G, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  }
  // snowdrops and crocuses, folded up in the ground till the lion's stood there
  async flowers() {
    const P = [], NN = [], C = [], I = [], v = (p, n, c) => { P.push(...p); NN.push(...n); C.push(...c); return P.length / 3 - 1; }, leaf = (a, l, w, lean, c, y0 = 0) => { const s = Math.sin(a), k = Math.cos(a); let q = []; for (let i = 0; i <= 3; i++) { const t = i / 3, y = y0 + l * t * (1 - 0.25 * t * lean), o = l * lean * t * t * 0.7, ww = w * Math.sin(Math.PI * (0.12 + 0.86 * t)); q.push(v([s * o - k * ww, y, k * o + s * ww], [s * 0.6, 0.7, k * 0.6], c), v([s * o + k * ww, y, k * o - s * ww], [s * 0.6, 0.7, k * 0.6], c)); } for (let i = 0; i < 3; i++) { const a0 = q[i * 2], b0 = q[i * 2 + 1]; I.push(a0, b0, q[i * 2 + 2], b0, q[i * 2 + 3], q[i * 2 + 2]); } };
    const g1 = [0.05, 0.19, 0.04], wh = [0.92, 0.95, 0.98], pu = [0.36, 0.13, 0.62]; const make = (petals, c, bell) => { P.length = NN.length = C.length = I.length = 0; for (let i = 0; i < 3; i++) leaf(i * 2.1 + 0.4, 0.13, 0.008, 0.5, g1); leaf(1.2, 0.17, 0.003, 0.25, g1); for (let i = 0; i < petals; i++) { const n0 = P.length / 3; leaf(i * TAU / petals, 0.055, 0.014, bell ? 0.45 : 0.62, c); for (let j = n0 * 3; j < P.length; j += 3) { if (bell) P[j + 1] = 0.168 - P[j + 1]; else P[j + 1] += 0.115; P[j] += 0.012; P[j + 2] += 0.018; } } if (!bell) for (let i = 0; i < 2; i++) leaf(i * 1.6, 0.045, 0.004, 0.1, [0.95, 0.42, 0.04], 0.118); const n = P.length / 3, B = new Uint8Array(n * 20); for (let i = 0; i < n; i++) { const o = i * 20; B[o + 6] = 235; for (let q = 0; q < 3; q++) { B[o + 8 + q] = NN[i * 3 + q] * 110 + 128; B[o + 12 + q] = Math.sqrt(C[i * 3 + q] / 2) * 255; } } return this.geo({ P: new Float32Array(P), B, s: 20, I: new Uint16Array(I) }); };
    const r = seeded(5); this.bloom = []; for (const c of [wh, pu]) { await breath(); const g = make(6, c, c === wh); await breath(); const n = this.small ? 60 : 84, m = new THREE.InstancedMesh(g, this.matBloom, n), b = new Float32Array(n); for (let i = 0; i < n; i++) { const d = 0.45 + 3.6 * Math.pow(r(), 0.72), a = r() * TAU; dummy.position.set(Math.sin(a) * d, -0.01, Math.cos(a) * d); dummy.rotation.set((r() - 0.5) * 0.3, r() * TAU, (r() - 0.5) * 0.3); dummy.scale.setScalar(0.9 + r() * 0.8); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); (m.userData.at = m.userData.at || []).push(dummy.matrix.clone()); b[i] = d * 1.6 + r() * 1.2; } g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 1)); m.frustumCulled = false; m.visible = false; this.bloom.push(this.add(m)); }
  }

  // the ice she's hung all over the lamp: off its roof, off the bar, and down the post
  icicles() {
    const r = seeded(21), P = [], NN = [], C = [], I = [], one = (x, y, z, w, l) => { const n = 6, i0 = P.length / 3; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, k = j ? 0.62 : 1; P.push(x + Math.sin(a) * w * k, y - l * 0.42 * j, z + Math.cos(a) * w * k); NN.push(Math.sin(a), 0.1, Math.cos(a)); C.push(0.50, 0.72, 0.95); } P.push(x, y - l, z); NN.push(0, -1, 0); C.push(0.85, 0.95, 1.0); P.push(x, y + w * 0.7, z); NN.push(0, 1, 0); C.push(0.9, 0.95, 1.0); for (let i = 0; i < n; i++) { const a = i0 + i, b = i0 + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n, a + n, i0 + 2 * n, b + n, a, b, i0 + 2 * n + 1); } };
    const turn = 0.5, c = Math.cos(turn), s = Math.sin(turn), at = (x, y, z, w, l) => one(x * c + z * s, y, -x * s + z * c, w, l);
    for (let e = 0; e < 4; e++) for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 0.36 + (r() - 0.5) * 0.02, k = 0.176, a = e * Math.PI / 2; at(Math.sin(a) * k + Math.cos(a) * u, 2.872, Math.cos(a) * k - Math.sin(a) * u, 0.014 + r() * 0.013, 0.09 + Math.pow(r(), 1.6) * 0.30); }
    for (const m of [1, -1]) for (let i = 0; i < 4; i++) at(m * (0.07 + i * 0.055), 2.282, (r() - 0.5) * 0.01, 0.011 + r() * 0.008, 0.08 + r() * 0.20); for (let i = 0; i < 9; i++) { const a = r() * TAU, y = 2.50 - (i % 3) * 0.012; at(Math.sin(a) * 0.10, y, Math.cos(a) * 0.10, 0.012 + r() * 0.010, 0.08 + r() * 0.14); }
    const n = P.length / 3, B = new Uint8Array(n * 20); for (let i = 0; i < n; i++) { const o = i * 20; B[o + 6] = 255; B[o + 7] = 4; for (let q = 0; q < 3; q++) { B[o + 8 + q] = NN[i * 3 + q] * 110 + 128; B[o + 12 + q] = Math.sqrt(C[i * 3 + q] / 2) * 255; } B[o + 16] = B[o + 17] = B[o + 18] = 128; }
    const m = this.ice = this.add(new THREE.Mesh(this.geo({ P: new Float32Array(P), B, s: 20, I: new Uint16Array(I) }), this.mat)); m.name = 'icicles'; m.frustumCulled = false; m.visible = false; m.position.set(LAMP[0], ground(...LAMP), LAMP[1]);
  }
  // the lamp: frozen over (nothing in it but a cold blue glimmer, which comes and goes so you'll see it), or lit
  freeze(on) { this.lit = this.litTo = on ? 0 : 1; this.ice.visible = on; this.ice.position.y = ground(...LAMP); this.iceV = 0; this.lamps(); }
  thaw() { if (this.litTo) return; this.litTo = 1; this.lit = 2.4; this.iceV = 0.01; const y = ground(...LAMP) + 2.7; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; this.puff(LAMP[0] + Math.sin(a) * 0.25, y + (i % 3) * 0.12, LAMP[1] + Math.cos(a) * 0.25, Math.sin(a) * 1.3, 0.5 + (i % 4) * 0.25, Math.cos(a) * 1.3, 0.20, 1.1, 0.55, 0.60, 0.72); } }
  lamps() { const k = this.lit, y = ground(...LAMP) + 2.70, f = 1 - Math.min(1, k), p = f * (0.72 + 0.28 * Math.sin(this.t * 2.6)); this.U.uLit.value = k; this.U.uLamp.value.w = (1.9 * k + 0.10 * f) * (0.97 + 0.03 * Math.sin(this.t * 9.1) * Math.sin(this.t * 5.3)) * (1 - 0.6 * (this.gutter || 0) * (0.5 + 0.5 * Math.sin(this.t * 23) * Math.sin(this.t * 7.7)));
    const q = this.U.uLamp.value.w / 1.9; this.halo(0, LAMP[0], y, LAMP[1], 4.2 - 1.2 * f, 0.50 * q + 0.055 * p, 0.28 * q + 0.150 * p, 0.11 * q + 0.340 * p); this.halo(1, LAMP[0], y, LAMP[1], 0.95 + 0.25 * f, 0.95 * q + 0.10 * p, 0.62 * q + 0.30 * p, 0.26 * q + 0.62 * p); }

  // ---------------------------------------------------------------- while you're there
  arrive(x, z) { this.at.set(x, 0, z); const U = this.U; U.uLamp.value.set(LAMP[0] + x, ground(...LAMP) + 2.70, LAMP[1] + z, 1.9); U.uHome.value.set(DOOR[0] + x, ground(...DOOR) + 1.15, DOOR[1] + z - 0.55, 0.85); U.uGold.value.set(0, 0, 0, 0); U.uBloom.value = 0; U.uGreen.value.set(0, 0, 0, 0); for (const v of U.uShade.value) v.set(0, 0, 0, 0); for (const m of this.bloom) m.visible = false; this.gutter = 0; this.lit = this.litTo = 1; this.ice.visible = false; this.mP.fill(0); this.mB.fill(0); this.marks = 0; this.gP.fill(0); this.gC.fill(0); for (const p of this.P) p.t = 0;
    for (const a of [...Object.values(this.mk.geometry.attributes), ...Object.values(this.gl.geometry.attributes)]) if (a.isInstancedBufferAttribute) a.needsUpdate = true;
    this.lamps(); this.halo(2, DOOR[0], ground(...DOOR) + 1.15, DOOR[1] - 0.35, 3.2, 0.26, 0.13, 0.045); for (const [i, m] of [[3, 1], [4, -1]]) { const a = LODGE[2], X = m * 0.74, Z = 1.2; this.halo(i, LODGE[0] + Math.cos(a) * X + Math.sin(a) * Z, ground(LODGE[0], LODGE[1]) + 0.60, LODGE[1] - Math.sin(a) * X + Math.cos(a) * Z, 1.1, 0.42, 0.20, 0.06); } }
  halo(i, x, y, z, s, r, g, b) { const o = i * 4, P = this.gP, C = this.gC; P[o] = x + this.at.x; P[o + 1] = y; P[o + 2] = z + this.at.z; P[o + 3] = s; C[o] = r; C[o + 1] = g; C[o + 2] = b; C[o + 3] = 0; }
  // somebody's shadow (up to ten, moved about), and a footprint: the oldest go as new ones come (kind: 1 a boot, 2 a paw, 3 a hoof)
  shade(i, x, z, size, k) { this.U.uShade.value[i].set(x + this.at.x, z + this.at.z, size * 0.5, k); }
  print(x, z, yaw, size, kind) { if (pond(x, z) < 1) return; const i = this.marks++ % this.NM, o = i * 4, P = this.mP, B = this.mB; P[o] = x + this.at.x; P[o + 1] = ground(x, z) + 0.010 + (i % 5) * 0.0006; P[o + 2] = z + this.at.z; P[o + 3] = size; B[o] = yaw; B[o + 1] = kind; B[o + 2] = 1; B[o + 3] = 1; }
  // the snow gone and the grass showing (k: 0..1), and the flowers stood on it
  green(x, z, k) { this.U.uGreen.value.set(x + this.at.x, z + this.at.z, k, 0); }
  flower(x, z) { for (const m of this.bloom) { m.position.set(x, 0, z); m.userData.at.forEach((q, i) => { m.setMatrixAt(i, _m.copy(q).setPosition(_p.setFromMatrixPosition(q).setY(pond(x + _p.x, z + _p.z) < 1.25 ? -9 : ground(x + _p.x, z + _p.z) - 0.012))); }); m.instanceMatrix.needsUpdate = true; m.visible = true; } }
  puff(x, y, z, vx, vy, vz, size, secs, k = 0.4, r = 0.72, g = 0.80) { const p = this.P[this.puffs++ % this.P.length]; p.t = p.s = secs; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.r = size; p.k = k; p.c = r; p.g = g; }
  update(dt, head) {
    const U = this.U, F = this.fall.U, A = this.gl.geometry.attributes, M = this.mk.geometry.attributes; this.t += dt; U.uT.value = this.t; F.uT.value = this.t; F.uAt.value.set(head.x + this.at.x, head.y - 2.4, head.z + this.at.z); this.lit += (this.litTo - this.lit) * Math.min(1, dt * 2.6); this.lamps(); if (this.iceV) { this.iceV += 9.8 * dt; this.ice.position.y -= this.iceV * dt; if (this.ice.position.y < ground(...LAMP) - 2.9) { this.iceV = 0; this.ice.visible = false; } }
    if (Math.random() < dt * 2.2) { const a = LODGE[2], X = 0.47, Z = -0.36; this.puff(LODGE[0] + Math.cos(a) * X + Math.sin(a) * Z, ground(LODGE[0], LODGE[1]) + 1.5, LODGE[1] - Math.sin(a) * X + Math.cos(a) * Z, 0.10, 0.34, 0.03, 0.26, 4.5, 0.26, 0.30, 0.36); }
    for (let i = 0; i < this.P.length; i++) { const p = this.P[i], o = (HALOS + i) * 4; if (p.t <= 0) { if (this.gP[o + 3]) this.gP[o + 3] = 0; continue; } p.t -= dt; const u = 1 - Math.max(0, p.t) / p.s; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * 0.8; p.vz *= 1 - dt * 0.8; this.gP[o] = p.x + this.at.x; this.gP[o + 1] = p.y; this.gP[o + 2] = p.z + this.at.z; this.gP[o + 3] = p.t > 0 ? p.r * (0.5 + 2.2 * u) : 0; this.gC[o] = p.c; this.gC[o + 1] = p.g; this.gC[o + 2] = p.g * 1.25; this.gC[o + 3] = 1 + p.k * Math.min(1, u * 8) * (1 - u) * (1 - u); }
    A.iP.needsUpdate = A.iC.needsUpdate = M.iP.needsUpdate = M.iB.needsUpdate = true;
  }
  dispose() { stopped = true; this.root.removeFromParent(); const G = new Set(), Q = new Set(); this.root.traverse(o => { if (o.geometry) G.add(o.geometry); if (o.material) Q.add(o.material); if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); }); for (const g of G) g.dispose(); for (const m of Q) m.dispose(); if (this.cube) this.cube.dispose(); this.M = {}; this.geos = {}; this.root.clear(); }
}
const HALOS = 8, DAY = { uSunC: [[0.50, 0.60, 0.84], [0.60, 0.57, 0.68]], uSky: [[0.30, 0.42, 0.70], [0.42, 0.46, 0.66]], uGnd: [[0.17, 0.23, 0.38], [0.27, 0.25, 0.35]], uHaze: [[0.185, 0.275, 0.47], [0.42, 0.34, 0.43]] };
