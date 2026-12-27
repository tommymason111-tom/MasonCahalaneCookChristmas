// THE INSIDE OF THE CLUBHOUSE: the bar room at Sandy Bay as it is in the family's two photos of it. The front bar and the real one with its brass rails
// and beer taps, the leather stools, the bistro tables with the sun in stripes across them, the shelves behind the bar, the bunting, the bingo board. You
// come in through the doors in the gable. The outside (and its glass and doors) is the park's; this is everything from the inside faces in.
//
//   new ClubInside(root, spec)   root: what the park's drawn in; spec: clubspec.js's CLUB. Nothing's fetched till you're near
//   update(dt, x, z)             every picture, with where you are (the game's metres): fetches it as you come, shows it, lets it go when you're well away
//   near                         it's being shown
//   inside(x, z, m)              are you in the room (or its porch)? m: how much past its walls still counts
//   push(at, r, lo)              keeps you in the room, out of its walls, tables, bars and stools; bounce(p, v, r) the same for what's thrown
//   keep(p, v, r, from)          anything flying, in there or outside: never through the walls, the windows or the roof, however fast it's going (clubshell.js). park.js's bounce() asks
//   top(x, z, y)                 the highest thing at x, z no higher than y (a table, a bar, a seat, the floor), for things to land on
//   pool                         the pool table's balls and cue (clubpool.js), while it's here
//   work(on)                     shows or hides what a drink's made with (the fridge's doors, the blender, the shaker, the scoop): someone else has working ones
//   solids()                     the same solid things as the park's: { x, z, w, d, ry, y1 } in the game's metres
//   dispose()
//
// All its light is ready-made (tools/park/clubin.py): how bright it is at each corner, and a picture of the light for the big flat pieces. What shines (the brass, the
// glasses, the bar's top) shows the room from a picture taken all round. So it's about ten drawings, and no lamp in it costs anything.
import * as THREE from 'three';
import { CLUB } from './clubspec.js';
import { DOORS, seeThrough } from './park_builds.js';
import { shell, side, clear } from './clubshell.js';
import { ClubPool } from './clubpool.js';
import { canAstc } from '../famtex.js';
import { step } from '../pace.js';
import { fetch } from '../line.js';      // (each in its turn)
import { early } from '../early.js';
import { unzip } from '../sharper.js';      // (off to the side: a couple of megabytes opened out was a twentieth of a second's stop)

/*<pack>*/const FILES = {"clubin.tex": "fcb53e72", "clubin.pics.tex": "e7cc98e2", "clubin.pics.web": "7b0d9cd1"}, HDR = 12.0, ENV = 10.0, EYES = [[11.05, 1.3, -2.16], [6.65, 1.45, -6.76], [6.35, 1.35, 9.64]],
  SOLIDS = [[7.675,13.125,0.55,0.49,1.571,2.2,0.0],[7.675,7.915,0.45,0.49,1.571,2.2,0.0],[7.675,3.785,0.45,0.49,1.571,2.2,0.0],[7.675,-2.215,0.45,0.49,1.571,2.2,0.0],[7.675,-5.305,0.45,0.49,1.571,2.2,0.0],[7.675,-9.525,0.55,0.49,1.571,2.2,0.0],[7.775,-2.033,0.645,0.91,1.571,1.075,0.0],[7.775,-5.062,0.695,0.91,1.571,1.075,0.0],[7.99,-3.24,0.08,0.08,1.571,1.038,0.0],[7.37,-3.24,0.08,0.08,1.571,1.038,0.0],[7.99,-4.07,0.08,0.08,1.571,1.038,0.0],[7.37,-4.07,0.08,0.08,1.571,1.038,0.0],[7.7,-3.71,4.05,1.02,1.571,1.08,0.98],[7.78,-9.01,0.44,0.56,1.571,1.075,0.0],[5.883,-2.76,11.1,0.485,1.571,1.08,0.0],[5.058,2.48,0.62,1.215,1.571,1.08,0.0],[3.75,-4.198,8.325,0.88,1.571,1.035,0.0],[7.79,-1.69,0.5,0.34,1.571,2.0,1.0],[10.665,-1.835,0.72,0.72,1.571,0.77,0.7],[10.665,-1.835,0.16,0.16,1.571,0.7,0.0],[9.943,-1.835,0.72,0.72,1.571,0.77,0.7],[9.943,-1.835,0.16,0.16,1.571,0.7,0.0],[10.7,-3.98,0.72,0.72,1.571,0.77,0.7],[10.7,-3.98,0.16,0.16,1.571,0.7,0.0],[9.978,-3.98,0.72,0.72,1.571,0.77,0.7],[9.978,-3.98,0.16,0.16,1.571,0.7,0.0],[10.65,-5.69,0.72,0.72,1.571,0.77,0.7],[10.65,-5.69,0.16,0.16,1.571,0.7,0.0],[9.928,-5.69,0.72,0.72,1.571,0.77,0.7],[9.928,-5.69,0.16,0.16,1.571,0.7,0.0],[10.65,-7.61,0.72,0.72,1.571,0.77,0.7],[10.65,-7.61,0.16,0.16,1.571,0.7,0.0],[9.928,-7.61,0.72,0.72,1.571,0.77,0.7],[9.928,-7.61,0.16,0.16,1.571,0.7,0.0],[10.3,-1.43,0.44,0.44,1.571,0.47,0.0],[10.3,-1.19,0.08,0.48,1.571,0.9,0.0],[10.03,-2.28,0.44,0.44,1.571,0.47,0.0],[10.03,-2.52,0.08,0.48,1.571,0.9,0.0],[10.61,-2.345,0.44,0.44,1.571,0.47,0.0],[10.56,-2.58,0.08,0.48,1.571,0.9,0.0],[10.0,-3.42,0.44,0.44,1.571,0.47,0.0],[10.082,-3.194,0.08,0.48,1.571,0.9,0.0],[10.5,-3.505,0.44,0.44,1.571,0.47,0.0],[10.591,-3.283,0.08,0.48,1.571,0.9,0.0],[10.1,-4.22,0.44,0.44,1.571,0.47,0.0],[10.04,-4.452,0.08,0.48,1.571,0.9,0.0],[10.67,-4.26,0.44,0.44,1.571,0.47,0.0],[10.67,-4.5,0.08,0.48,1.571,0.9,0.0],[9.97,-5.21,0.44,0.44,1.571,0.47,0.0],[9.991,-4.971,0.08,0.48,1.571,0.9,0.0],[10.6,-5.18,0.44,0.44,1.571,0.47,0.0],[10.6,-4.94,0.08,0.48,1.571,0.9,0.0],[9.75,-6.16,0.44,0.44,1.571,0.47,0.0],[9.709,-6.397,0.08,0.48,1.571,0.9,0.0],[10.57,-6.12,0.44,0.44,1.571,0.47,0.0],[10.57,-6.36,0.08,0.48,1.571,0.9,0.0],[9.9,-7.06,0.44,0.44,1.571,0.47,0.0],[9.9,-6.82,0.08,0.48,1.571,0.9,0.0],[10.6,-7.08,0.44,0.44,1.571,0.47,0.0],[10.6,-6.84,0.08,0.48,1.571,0.9,0.0],[9.9,-8.16,0.44,0.44,1.571,0.47,0.0],[9.9,-8.4,0.08,0.48,1.571,0.9,0.0],[10.6,-8.18,0.44,0.44,1.571,0.47,0.0],[10.6,-8.42,0.08,0.48,1.571,0.9,0.0],[6.83,-8.36,0.44,0.44,1.571,0.47,0.0],[6.83,-8.146,0.08,0.48,1.571,0.9,0.0],[7.27,-8.48,0.44,0.44,1.571,0.47,0.0],[7.27,-8.266,0.08,0.48,1.571,0.9,0.0],[6.23,-8.36,0.44,0.44,1.571,0.47,0.0],[6.23,-8.146,0.08,0.48,1.571,0.9,0.0],[6.45,-8.86,0.72,0.72,1.571,0.77,0.7],[6.45,-8.86,0.16,0.16,1.571,0.7,0.0],[5.75,-8.86,0.72,0.72,1.571,0.77,0.7],[5.75,-8.86,0.16,0.16,1.571,0.7,0.0],[10.58,4.19,0.72,0.72,1.571,0.77,0.7],[10.58,4.19,0.16,0.16,1.571,0.7,0.0],[9.858,4.19,0.72,0.72,1.571,0.77,0.7],[9.858,4.19,0.16,0.16,1.571,0.7,0.0],[10.56,4.75,0.44,0.44,1.571,0.47,0.0],[10.56,4.99,0.08,0.48,1.571,0.9,0.0],[10.56,3.62,0.44,0.44,1.571,0.47,0.0],[10.56,3.38,0.08,0.48,1.571,0.9,0.0],[9.91,4.75,0.44,0.44,1.571,0.47,0.0],[9.91,4.99,0.08,0.48,1.571,0.9,0.0],[9.91,3.62,0.44,0.44,1.571,0.47,0.0],[9.91,3.38,0.08,0.48,1.571,0.9,0.0],[10.58,6.05,0.72,0.72,1.571,0.77,0.7],[10.58,6.05,0.16,0.16,1.571,0.7,0.0],[9.858,6.05,0.72,0.72,1.571,0.77,0.7],[9.858,6.05,0.16,0.16,1.571,0.7,0.0],[10.56,6.65,0.44,0.44,1.571,0.47,0.0],[10.56,6.89,0.08,0.48,1.571,0.9,0.0],[10.54,5.48,0.44,0.44,1.571,0.47,0.0],[10.54,5.24,0.08,0.48,1.571,0.9,0.0],[9.91,6.65,0.44,0.44,1.571,0.47,0.0],[9.91,6.89,0.08,0.48,1.571,0.9,0.0],[9.89,5.48,0.44,0.44,1.571,0.47,0.0],[9.89,5.24,0.08,0.48,1.571,0.9,0.0],[10.58,7.91,0.72,0.72,1.571,0.77,0.7],[10.58,7.91,0.16,0.16,1.571,0.7,0.0],[9.858,7.91,0.72,0.72,1.571,0.77,0.7],[9.858,7.91,0.16,0.16,1.571,0.7,0.0],[10.56,8.47,0.44,0.44,1.571,0.47,0.0],[10.56,8.71,0.08,0.48,1.571,0.9,0.0],[10.52,7.34,0.44,0.44,1.571,0.47,0.0],[10.52,7.1,0.08,0.48,1.571,0.9,0.0],[9.91,8.47,0.44,0.44,1.571,0.47,0.0],[9.91,8.71,0.08,0.48,1.571,0.9,0.0],[9.87,7.34,0.44,0.44,1.571,0.47,0.0],[9.87,7.1,0.08,0.48,1.571,0.9,0.0],[7.94,-2.84,0.44,0.44,1.571,0.75,0.0],[8.19,-2.84,0.4,0.08,1.571,1.06,0.0],[7.94,-3.6,0.44,0.44,1.571,0.75,0.0],[8.19,-3.6,0.4,0.08,1.571,1.06,0.0],[7.94,-4.36,0.44,0.44,1.571,0.75,0.0],[8.19,-4.36,0.4,0.08,1.571,1.06,0.0],[6.51,2.29,0.44,0.44,1.571,0.75,0.0],[6.76,2.29,0.4,0.08,1.571,1.06,0.0],[6.51,1.54,0.44,0.44,1.571,0.75,0.0],[6.76,1.54,0.4,0.08,1.571,1.06,0.0],[6.45,-3.21,0.44,0.44,1.571,0.75,0.0],[6.7,-3.21,0.4,0.08,1.571,1.06,0.0],[6.67,-4.18,0.44,0.44,1.571,0.75,0.0],[6.92,-4.18,0.4,0.08,1.571,1.06,0.0],[6.48,-5.31,0.44,0.44,1.571,0.75,0.0],[6.73,-5.31,0.4,0.08,1.571,1.06,0.0],[6.49,-5.96,0.44,0.44,1.571,0.75,0.0],[6.74,-5.96,0.4,0.08,1.571,1.06,0.0],[8.67,-4.88,0.5,0.5,1.571,1.05,0.0],[3.65,0.59,1.2,0.66,1.571,1.97,0.0],[3.605,5.79,2.9,0.6,1.571,0.47,0.0],[3.355,5.79,2.9,0.12,1.571,0.96,0.0],[4.55,5.09,0.62,0.62,1.571,0.508,0.44],[4.55,5.09,0.14,0.14,1.571,0.44,0.0],[4.55,6.49,0.62,0.62,2.271,0.508,0.44],[4.55,6.49,0.14,0.14,2.271,0.44,0.0],[5.23,4.69,0.4,0.4,1.571,0.45,0.0],[5.1,5.69,0.4,0.4,1.571,0.45,0.0],[5.25,6.84,0.4,0.4,1.571,0.45,0.0],[6.25,13.29,0.22,2.0,1.571,1.085,1.0],[5.45,10.19,2.135,1.22,1.571,0.79,0.0],[6.008,10.19,2.135,0.104,1.571,0.832,0.7],[4.892,10.19,2.135,0.104,1.571,0.832,0.7],[5.45,9.175,0.105,1.22,1.571,0.832,0.7],[5.45,11.205,0.105,1.22,1.571,0.832,0.7],[12.47,12.59,0.7,0.7,0.429,1.6,0.0],[12.279,12.293,0.8,0.35,0.429,0.16,0.0],[12.1,9.99,0.6,0.6,1.571,1.04,0.95],[12.1,9.99,0.16,0.16,1.571,0.95,0.0],[11.9,9.44,0.44,0.44,1.571,0.75,0.0],[12.0,10.54,0.44,0.44,1.571,0.75,0.0]],
  SEATS = [[10.3,-1.43,3.082,0.535],[10.03,-2.28,0.048,0.535],[10.61,-2.345,0.235,0.535],[10.0,-3.42,-2.792,0.535],[10.5,-3.505,-2.776,0.535],[10.1,-4.22,0.203,0.535],[10.67,-4.26,0.06,0.535],[9.97,-5.21,-3.016,0.535],[10.6,-5.18,-3.13,0.535],[9.75,-6.16,0.159,0.535],[10.57,-6.12,-0.036,0.535],[9.9,-7.06,3.082,0.535],[10.6,-7.08,-3.094,0.535],[9.9,-8.16,0.024,0.535],[10.6,-8.18,0.0,0.535],[6.83,-8.36,3.118,0.42],[7.27,-8.48,3.094,0.42],[6.23,-8.36,-3.082,0.42],[10.56,4.75,-3.106,0.535],[10.56,3.62,0.012,0.535],[9.91,4.75,3.13,0.535],[9.91,3.62,-0.036,0.535],[10.56,6.65,3.082,0.535],[10.54,5.48,0.048,0.535],[9.91,6.65,-3.118,0.535],[9.89,5.48,0.0,0.535],[10.56,8.47,3.118,0.535],[10.52,7.34,-0.048,0.535],[9.91,8.47,-3.082,0.535],[9.87,7.34,0.036,0.535],[7.94,-2.84,-1.48,0.76],[7.94,-3.6,-1.485,0.76],[7.94,-4.36,-1.564,0.76],[6.51,2.29,-1.631,0.76],[6.51,1.54,-1.533,0.76],[6.45,-3.21,-1.67,0.76],[6.67,-4.18,-1.664,0.76],[6.48,-5.31,-1.529,0.76],[6.49,-5.96,-1.667,0.76],[3.735,6.677,1.571,0.445],[3.735,5.79,1.571,0.445],[3.735,4.903,1.571,0.445],[5.23,4.69,1.571,0.44],[5.1,5.69,1.571,0.44],[5.25,6.84,1.571,0.44],[11.9,9.44,-0.329,0.76],[12.0,10.54,-2.962,0.76]];/*</pack>*/
const NONE = [], RAIL = [0.28, 0.187], FETCH = 62, SHOW = 48, FORGET = 130, FINE = 7.5, BASE = './assets/park/', num = (v) => (+v).toFixed(4);
const R = CLUB.room, P = CLUB.porch, D = CLUB.door, C = Math.cos(CLUB.ry), N = Math.sin(CLUB.ry);
const TOP = 1.08, BARTOP = [5.677, 6.237, -8.31, 2.79], BACK = 3.3;      // (the bar's polished top, which shows what's stood on it: from x to x, z to z; the wall behind the bar, which is the back of the room all the way along)

const VERT = `
attribute vec4 tint, light, what; varying vec2 vUv; varying vec4 vTint, vAt; varying vec3 vL, vN; varying vec3 vEye; flat varying vec4 vWhat;
void main() {
  vUv = uv; vTint = vec4( tint.rgb * tint.rgb * 2.0, tint.a ); vWhat = what; vL = what.z > 0.5 ? vec3( ( light.x + light.y * 256.0 ) * 255.0 / 65535.0, ( light.z + light.w * 256.0 ) * 255.0 / 65535.0, 0.0 ) : light.rgb;
  vAt = vec4( position, 1.0 ); vN = normal; vEye = ( cameraPosition - modelMatrix[ 3 ].xyz ) * mat3( modelMatrix );
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`;
const ROOM = `const vec3 LO = vec3( ${num(BACK)}, ${num(R.floor)}, ${num(R.z0)} ), HI = vec3( ${num(P.x1)}, 2.66, ${num(R.z1)} );
// the room as a shiny thing at p sees it looking along r: a picture taken all round from one place, allowed for being somewhere else in the room
vec3 room( vec3 p, vec3 r, float rough, float bar ) { vec3 e = bar > 1.5 ? vec3( ${EYES[2].map(num)} ) : bar > 0.5 ? vec3( ${EYES[1].map(num)} ) : vec3( ${EYES[0].map(num)} ); vec3 a = ( mix( LO, HI, step( vec3( 0.0 ), r ) ) - p ) / ( r + vec3( 1e-5 ) ); float t = max( 0.05, min( a.x, min( a.y, a.z ) ) );
  vec3 d = normalize( p + r * t - e ); vec2 q = vec2( 0.5 + atan( d.x, - d.z ) * 0.15915494, 0.5 + asin( clamp( d.y, -1.0, 1.0 ) ) * 0.31830989 ); vec3 c = textureLod( tRound, vec3( q, floor( bar + 0.5 ) ), rough * 6.5 ).rgb; return c * c * ${num(ENV)}; }`;
const FRAG = `
uniform mediump sampler2DArray tWear, tRound; uniform mediump sampler2D tLight; uniform float uShow, uLit; uniform vec4 uTop;
#ifdef UNDER
uniform mat4 projectionMatrix, modelViewMatrix;
#endif
varying vec2 vUv; varying vec4 vTint, vAt; varying vec3 vL, vN; varying vec3 vEye; flat varying vec4 vWhat;
${ROOM}
void main() {
  vec3 n = normalize( vN ), v = normalize( vEye - vAt.xyz ); vec3 a = texture( tWear, vec3( vUv, vWhat.x ) ).rgb * vTint.rgb; vec3 l = vWhat.z > 0.5 ? texture( tLight, vL.xy ).rgb : vL; l *= l * ${num(HDR)}; float on = mix( uLit, 1.0, smoothstep( 2.7, 0.9, length( vAt.xz - vec2( 5.45, 10.19 ) ) ) * smoothstep( 2.3, 1.95, vAt.y ) ); l = mix( l * vec3( 0.5, 0.57, 0.68 ) / ( 1.0 + 0.7 * max( l.r, l.g ) ), l, on );      // (uLit: the lights, 1 on, 0 off: what's left is the windows, and what's under the pool table's own lamps. xmas/club_lights.js)
  float g = vTint.a, nv = max( dot( n, v ), 0.0 ), alpha = 1.0; vec3 c;
  if ( vWhat.y > 2.5 ) c = a * mix( vec3( 0.72, 0.43, 0.19 ), vec3( 4.0, 3.6, 2.9 ), smoothstep( 0.62, 1.0, nv ) ) * mix( 0.05, 1.0, on );      // (a bulb: amber glass, white-hot through its middle)
  else if ( vWhat.y > 1.5 ) c = a * g * 3.4 * mix( 0.55, 1.0, on );
  else { vec3 r = reflect( - v, n ); float w = pow( 1.0 - nv, 5.0 ), hid = clamp( dot( l, vec3( 0.55 ) ) + 0.12, 0.0, 1.0 ); vec3 s = room( vAt.xyz, r, ( 1.0 - g ) * ( 1.0 - g * 0.35 ), vWhat.w ) * mix( 0.4, 1.0, on );
    if ( vWhat.y > 0.5 ) c = a * 1.25 * ( s * 0.82 * mix( hid, 1.0, 0.25 ) + l * 0.22 ) + s * w * 0.3 * hid; else c = a * l + s * ( 0.042 + ( abs( vWhat.w - 1.0 ) < 0.5 ? 0.66 : 0.9 ) * w * g ) * min( 1.0, g * 1.5 ) * hid; }
#ifdef UNDER
  // (what the bar's top shows: the taps and the bingo board again, upside down under it, seen only through the top itself, and only as much as polish shows)
  if ( vEye.y < ${num(TOP + 0.01)} || vAt.y > ${num(TOP - 0.001)} ) discard; vec3 h = mix( vEye, vAt.xyz, ( vEye.y - ${num(TOP)} ) / ( vEye.y - vAt.y ) ); if ( h.x < uTop.x || h.x > uTop.y || h.z < uTop.z || h.z > uTop.w ) discard;
  vec4 q = projectionMatrix * ( modelViewMatrix * vec4( h, 1.0 ) ); float away = length( vEye - vAt.xyz ); gl_FragDepth = q.z / q.w * 0.5 + 0.5 - 0.0005 / ( 1.0 + away ) * 0.15 / ( 0.15 + length( vAt.xyz - h ) ); float fr = 0.05 + 0.95 * pow( 1.0 - clamp( ( vEye.y - ${num(TOP)} ) / length( vEye - h ), 0.0, 1.0 ), 4.0 ); alpha = clamp( fr * 1.45, 0.0, 0.85 );
#endif
  // (how a camera takes a bright room: straight up to about two thirds, then easing over into white)
  c *= uShow; c = mix( c, 0.62 + 0.38 * ( 1.0 - exp( - ( c - 0.62 ) / 0.38 ) ), step( 0.62, c ) ); gl_FragColor = vec4( c, alpha );
  #include <colorspace_fragment>
}`;

let U = null, MAT = null, UNDER = null;
const uniforms = () => U || (U = { tWear: { value: null }, tLight: { value: null }, tRound: { value: null }, uShow: { value: 1.0 }, uLit: { value: 1.0 }, uTop: { value: new THREE.Vector4() } });
function material(under) {
  const have = under ? UNDER : MAT; if (have) return have; const m = new THREE.ShaderMaterial({ uniforms: uniforms(), vertexShader: VERT, fragmentShader: FRAG, toneMapped: false, transparent: !!under }); m.name = 'clubhouse' + (under ? ': in the polish' : ''); if (under) m.defines = { UNDER: 1 };
  m.userData.eyeOwn = m.userData.keep = true; if (!under) m.userData.solid = true; if (under) UNDER = m; else MAT = m; return m;
}

// ---------------------------------------------------------------- fetching it
const get = async (f) => { const u = BASE + f + '?v=' + (FILES[f] || 0); let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.arrayBuffer(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
const bare = () => {};      // (out here: made down there, it held on to the whole file: park.js)
async function open(buf, zipped) { if (zipped) buf = await unzip(new Blob([buf])); const n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }
const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format };
async function pictures() {
  const a = canAstc(), F = await open(await get(a ? 'clubin.pics.tex' : 'clubin.pics.web'), a), T = {}; await step();
  for (const k of ['wear', 'light', 'round']) { const L = F.list[k], d = L.depth; let t;
    if (a) { const lv = L.levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) })); t = d > 1 ? new THREE.CompressedArrayTexture(lv, lv[0].width, lv[0].height, d, FORMAT[L.block]) : new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[L.block]); }
    else { const [w, h] = L.size, px = new Uint8Array(w * h * 4 * d), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
      for (let i = 0; i < d; i++) { const b = await createImageBitmap(new Blob([new Uint8Array(F.buf, F.at + L.pics[i][0], L.pics[i][1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); x.clearRect(0, 0, w, h); x.drawImage(b, 0, 0); b.close(); px.set(x.getImageData(0, 0, w, h).data, i * w * h * 4); await step(); }
      t = d > 1 ? new THREE.DataArrayTexture(px, w, h, d) : new THREE.DataTexture(px, w, h); t.generateMipmaps = k !== 'light'; }
    t.name = 'clubhouse ' + k; t.colorSpace = k === 'wear' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = k === 'light' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = k === 'wear' ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = k === 'light' ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.anisotropy = k === 'wear' ? 8 : 1; t.userData.keep = true; t.needsUpdate = true; T[k] = t; await step(); }
  return T;
}
async function shape(F, r) {      // (a bit at a time: you're driving up to it)
  await step(); const { buf, at } = F, Q = new Uint16Array(buf, at + r.p, r.n * 3), p = new Float32Array(r.n * 3), g = new THREE.BufferGeometry(), bytes = (o, T = Uint8Array) => new T(buf.slice(at + o, at + o + r.n * 4)); for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) p[i + k] = r.lo[k] + Q[i + k] * r.d[k] / 65535;
  await step(); const V = new Uint16Array(buf, at + r.u, r.n * 2), u = new Float32Array(r.n * 2); for (let i = 0; i < u.length; i++) u[i] = r.ul[i & 1] + V[i] * r.ud[i & 1] / 65535;
  await step(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(bytes(r.k, Int8Array), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('tint', new THREE.BufferAttribute(bytes(r.c), 4, true)); g.setAttribute('light', new THREE.BufferAttribute(bytes(r.l), 4, true)); g.setAttribute('what', new THREE.BufferAttribute(bytes(r.w), 4, false));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(at + r.i, at + r.i + r.t * 6)), 1)); const lo = new THREE.Vector3(...r.lo); g.boundingBox = new THREE.Box3(lo, new THREE.Vector3(...r.d).add(lo)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.userData.keep = true; return g;
}

// ---------------------------------------------------------------- it
const H = { t: 0, nx: 0, ny: 0, nz: 0, inn: false, top: false, flat: false }, Q = { a: 0, y: 0, b: 0 }, ME = new THREE.Vector3();      // (keep())
const facing = (p, nx, nz) => { p.nx = nx; p.nz = nz; return true; };      // (out(): which way what it was in faces)
export class ClubInside {
  constructor(root, spec = CLUB) {
    this.near = false; this.state = 'away'; this.was = new WeakMap(); this.n = 0; this.dt = 0; this.x = this.z = 1e9; this.pool = null; this.gen = 0; this.pieces = []; this.t = 0; this.again = 0; const g = this.group = new THREE.Group(); g.name = 'the clubhouse, inside'; g.position.set(spec.x, 0, spec.z); g.rotation.y = spec.ry; g.updateMatrixWorld(true); g.matrixAutoUpdate = false; g.visible = false; g.userData.live = g.userData.park = true; root.add(g);
    this.things = SOLIDS.map(([x, z, w, d, ry, y1, y0]) => ({ x, z, hw: w / 2, hd: d / 2, c: Math.cos(ry), s: Math.sin(ry), ry, r: Math.hypot(w, d) / 2, y1, y0 }));
  }
  local(x, z) { x -= CLUB.x; z -= CLUB.z; return [x * C - z * N, x * N + z * C]; }
  // in the room (or its walls, to half way through them), the porch, or the doorway itself
  inside(x, z) { const [a, b] = this.local(x, z), m = 0.1; return (a > BACK - m && a < R.x1 + m && b > R.z0 - m && b < R.z1 + m) || (a >= R.x1 && a < P.x1 + m && b > P.z0 - m && b < P.z1 + m) || (a >= P.x1 && a < D.x + 0.2 && Math.abs(b - D.z) < D.w / 2 && !!DOORS.length && DOORS[0].open > 0.3); }      // (the doorway's in while the doors are open. Shut, you're outside them)
  // (soon: how much further off it's sent for when you're coming at it fast. It's a second's work, done a bit a picture)
  update(dt, x, z, soon = 0) {
    this.t += dt; this.dt = dt; this.n++; this.x = x; this.z = z; const [a, b] = this.local(x, z), d = Math.hypot(Math.max(0, R.x0 - a, a - P.x1), Math.max(0, R.z0 - b, b - R.z1)), here = a > 12.6 || this.inside(x, z);      // (you only see in from the front)
    if (this.state === 'away' && d < FETCH + Math.min(60, soon) && this.t > this.again) this.fetch(); else if (this.state === 'here' && d > FORGET) this.forget();
    const on = this.near = this.state === 'here' && here && d < SHOW + (this.near ? 4 : 0); if (this.group.visible !== on) this.group.visible = on; if (this.clear !== on) seeThrough(this.clear = on); if (!on) return;
    for (const q of this.pieces) { const B = q.box, e = Math.hypot(Math.max(0, B.min.x - a, a - B.max.x), Math.max(0, B.min.z - b, b - B.max.z)), f = q.near && (!q.far || e < q.fine + (q.lv === 0 ? 1.5 : 0)) ? 0 : 1; if (f === q.lv) continue; q.lv = f; if (q.near) q.near.visible = f === 0 && !q.off; if (q.far) q.far.visible = f === 1 && !q.off; }
    if (this.grid) for (const q of this.things) if (q.x !== q.gx || q.z !== q.gz || q.r !== q.gr) { this.grid = null; break; }      // (a chair's been moved)
    if (this.pool) this.pool.update(dt, a, b);
  }
  // what someone making a drink picks up or opens (the tall fridge's doors, the blender, the shaker and what's with it, the ice scoop): work(false) takes it away while there are working ones in its place
  lights(k) { uniforms().uLit.value = k; }      // (how far on they are, 0 to 1)
  work(on = true) { this.idle = !on; for (const q of this.pieces) if (q.off !== undefined) { q.off = !on; q.lv = -1; } }
  async fetch() {
    const g = ++this.gen; this.state = 'coming'; let T = null; const made = [];
    try { const pics = pictures(); pics.catch(() => {}); const F = await open(await get('clubin.tex'), true); await step(); const L = {};
      for (const lv of ['far', 'near']) for (const [k, r] of Object.entries(F.list[lv])) { if (g !== this.gen) throw null; const geo = await shape(F, r); if (g !== this.gen) { geo.dispose(); throw null; } const m = new THREE.Mesh(geo, material(k === 'under')); made.push(m); m.name = `clubhouse: ${k}, ${lv}`; m.userData.live = m.userData.park = true; m.raycast = bare; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = k === 'under' ? 3 : 0; (L[k] || (L[k] = { lv: -1, near: null, far: null, box: geo.boundingBox }))[lv] = m; await step(); }
      T = await pics; if (g !== this.gen) throw null; const u = uniforms(); u.tWear.value = T.wear; u.tLight.value = T.light; u.tRound.value = T.round; u.uTop.value.set(...BARTOP);
      for (const [k, q] of Object.entries(L)) { if (k === 'work') q.off = !!this.idle; q.fine = k === 'room' ? 12 : k === 'pool' ? 5.5 : k === 'work' ? 6 : k === 'under' ? 4 : k === 'bits' ? 9 : k === 'back' ? 9 : k === 'end' ? 6.5 : FINE; for (const m of [q.near, q.far]) if (m) { this.group.add(m); m.updateMatrixWorld(true); } this.pieces.push(q); }
      await early(this.group, Object.values(T), () => g === this.gen); if (g !== this.gen) throw null; this.pics = T; this.pool = new ClubPool(this.group, uniforms(), ROOM); this.state = 'here'; }
    catch (e) { for (const m of made) { m.removeFromParent(); m.geometry.dispose(); } if (T) for (const t of Object.values(T)) t.dispose(); if (e) { console.warn('clubhouse', e); if (g === this.gen) { this.pieces.length = 0; this.state = 'away'; this.again = this.t + 6; } } }
  }
  forget() { this.gen++; this.state = 'away'; if (this.pool) this.pool.dispose(); this.pool = null; this.near = this.group.visible = false; for (const q of this.pieces) for (const m of [q.near, q.far]) if (m) { m.removeFromParent(); m.geometry.dispose(); } this.pieces.length = 0; if (this.pics) for (const t of Object.values(this.pics)) t.dispose(); this.pics = null; if (U) U.tWear.value = U.tLight.value = U.tRound.value = null; for (const m of [MAT, UNDER]) if (m) m.dispose(); MAT = UNDER = null; }
  dispose() { this.forget(); this.group.removeFromParent(); }

  // ---- what's solid
  solids() { return this.things.filter(b => b.y0 < 0.6).map(b => ({ x: CLUB.x + b.x * C + b.z * N, z: CLUB.z - b.x * N + b.z * C, w: b.hw * 2, d: b.hd * 2, ry: b.ry + CLUB.ry, y1: b.y1 })); }
  // (p: { a, b } in the building's own metres, moved out of anything solid lower than y; true if it was in something)
  out(p, wide, y, lo = wide) { let hit = false; const W = wide;
    for (const q of this.things) { if (y > q.y1 - 0.02 || y < q.y0 - 0.02) continue; const r = q.y1 > 1.6 ? W : lo, dx = p.a - q.x, dz = p.b - q.z; if (dx * dx + dz * dz > (q.r + r) ** 2) continue; const u = dx * q.c - dz * q.s, w = dx * q.s + dz * q.c, cu = Math.min(q.hw, Math.max(-q.hw, u)), cw = Math.min(q.hd, Math.max(-q.hd, w)), eu = u - cu, ew = w - cw, d = Math.hypot(eu, ew); if (d >= r) continue; let nu, nw, k;
      if (d > 1e-5) { nu = eu / d; nw = ew / d; k = r - d; } else if (q.hw - Math.abs(u) < q.hd - Math.abs(w)) { nu = Math.sign(u || 1); nw = 0; k = q.hw - Math.abs(u) + r; } else { nu = 0; nw = Math.sign(w || 1); k = q.hd - Math.abs(w) + r; }
      const X = nu * q.c + nw * q.s, Z = -nu * q.s + nw * q.c; p.a += X * k; p.b += Z * k; p.nx = X; p.nz = Z; hit = true; }
    const r = W, way = D.w / 2 - r;
    if (p.a > P.x1 - r && Math.abs(p.b - D.z) < D.w / 2) {      // (the doorway: between its posts; shut in your face if the doors are)
      if (!(DOORS.length && DOORS[0].open > 0.3)) { p.a = P.x1 - r; hit = facing(p, -1, 0); } else if (p.a > P.x1 - 0.02 && Math.abs(p.b - D.z) > way) { const q = Math.sign(p.b - D.z); p.b = D.z + q * way; hit = facing(p, 0, -q); } }
    else if (p.a > R.x1 - r && p.b > P.z0 && p.b < P.z1) {      // (the porch)
      if (p.a > P.x1 - r) { p.a = P.x1 - r; hit = facing(p, -1, 0); } if (p.a > R.x1) { if (p.b < P.z0 + r) { p.b = P.z0 + r; hit = facing(p, 0, 1); } if (p.b > P.z1 - r) { p.b = P.z1 - r; hit = facing(p, 0, -1); } } }
    else { if (p.a > R.x1 - r) { p.a = R.x1 - r; hit = facing(p, -1, 0); } if (p.b < R.z0 + r) { p.b = R.z0 + r; hit = facing(p, 0, 1); } if (p.b > R.z1 - r) { p.b = R.z1 - r; hit = facing(p, 0, -1); }
      if (p.a < BACK + r) { p.a = BACK + r; hit = facing(p, 1, 0); } }
    return hit; }
  roof(x, z) { const a = this.local(x, z)[0], H = CLUB.ceil; return a > H.beam[0] - 0.15 && a < H.beam[1] + 0.15 ? H.beamY : Math.min(H.joist, a < H.beam[0] ? H.back : H.front); }      // (what's over your head when you jump: ../jump.js)
  push(at, r = 0.22, lo = r) { const [a, b] = this.local(at.x, at.z), p = { a, b }; let hit = false; for (let i = 0; i < 3 && this.out(p, r, 0.3, lo); i++) hit = true; if (hit) { at.x = CLUB.x + p.a * C + p.b * N; at.z = CLUB.z - p.a * N + p.b * C; } return hit; }
  // your real head's gone from (ax, az), stood in the room, to (bx, bz), eyes y up: 0 nothing in the way of it, 1 something tall is, 2 and you'd be looking at the inside of it (xmas/lean.js)
  past(ax, az, bx, bz, y) { const [a, b] = this.local(ax, az), [u, v] = this.local(bx, bz); if (v < R.z0 || v > R.z1 || u < BACK) return 2; if (u > R.x1) { const shut = !(DOORS.length && DOORS[0].open > 0.3); if (v < P.z0 || v > P.z1 || (u > P.x1 && (shut || Math.abs(v - D.z) > D.w / 2))) return 2; }
    for (const q of this.things) { if (!(q.y1 > 1.6) || y > q.y1 || y < q.y0) continue; const deep = q.hw > 0.5 ? 0.4 : 0; let t0 = 0, t1 = 1; for (let i = 0; i < 2; i++) { const s = (e, f) => i ? (e - q.x) * q.s + (f - q.z) * q.c : (e - q.x) * q.c - (f - q.z) * q.s, h = i ? q.hd : q.hw, p = s(a, b), d = s(u, v) - p; if (Math.abs(d) < 1e-9) { if (Math.abs(p) > h) t1 = -1; continue; } const m = (-h - p) / d, n = (h - p) / d; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }      // (deep: the tall fridge, whose doors open: you can put your head in it)
      if (t0 < t1) return (1 - t0) * Math.hypot(u - a, v - b) > deep ? 2 : 1; } return 0; }
  bounce(q, v, r) { const [a, b] = this.local(q.x, q.z), p = { a, b, nx: 0, nz: 0 }; if (!this.out(p, r, q.y)) return false; q.x = CLUB.x + p.a * C + p.b * N; q.z = CLUB.z - p.a * N + p.b * C; const nx = p.nx * C + p.nz * N, nz = -p.nx * N + p.nz * C, n = v.x * nx + v.z * nz; if (n < 0) { v.x -= nx * n * 1.4; v.z -= nz * n * 1.4; } return true; }
  // (asked for every part of everybody who's floppy, every picture, and it was going through every chair and table in the place each time: so which things are over each half metre of floor is worked out once)
  cells() { const S = 0.5, a0 = R.x0 - 6, b0 = R.z0 - 6, w = Math.ceil((R.x1 + 12 - a0) / S), d = Math.ceil((R.z1 + 12 - b0) / S), at = new Array(w * d).fill(null), far = Math.SQRT1_2 * S + 0.01; for (const q of this.things) { q.gx = q.x; q.gz = q.z; q.gr = q.r; const r = q.r + far; for (let i = Math.max(0, Math.floor((q.x - r - a0) / S)); i <= Math.min(w - 1, Math.floor((q.x + r - a0) / S)); i++) for (let j = Math.max(0, Math.floor((q.z - r - b0) / S)); j <= Math.min(d - 1, Math.floor((q.z + r - b0) / S)); j++) { const k = i + j * w; (at[k] || (at[k] = [])).push(q); } } return this.grid = { S, a0, b0, w, d, at }; }
  near4(a, b) { const G = this.grid || this.cells(), i = Math.floor((a - G.a0) / G.S), j = Math.floor((b - G.b0) / G.S); return i < 0 || j < 0 || i >= G.w || j >= G.d ? this.things : G.at[i + j * G.w] || NONE; }
  top(x, z, y = 9) { const X = x - CLUB.x, Z = z - CLUB.z, a = X * C - Z * N, b = X * N + Z * C, L = this.near4(a, b); let h = R.floor; for (let i = 0; i < L.length; i++) { const q = L[i]; if (q.y1 <= h || q.y1 > y) continue; const dx = a - q.x, dz = b - q.z; if (Math.abs(dx * q.c - dz * q.s) < q.hw && Math.abs(dx * q.s + dz * q.c) < q.hd) h = q.y1; } return h; }
  // whatever's flying about near the place, on its own side of the walls. from: where it was a picture ago; left out, it's remembered (p's always the same one for the same thing). 0: the clubhouse has nothing to say about it; 1: it's in there,
  // or up on the roof; 2: and it hit something. (Up there it slides down off the front. The flat bit behind's no place to be left: it bounces over the top and slides down with the rest)
  keep(p, v, r, from = null) { const X = p.x - CLUB.x, Z = p.z - CLUB.z; if (X * X + Z * Z > 500) return 0; let M = null, hit = false;
    if (!from) { M = this.was.get(p); if (!M) this.was.set(p, M = { x: 0, y: 0, z: 0, n: -9 }); if (M.n >= this.n - 1) from = M; else if (p.isVector3 && Math.hypot(p.x - this.x, p.z - this.z) < 1.6) from = ME.set(this.x, p.y, this.z); else from = ME.set(p.x - v.x * this.dt, p.y - v.y * this.dt, p.z - v.z * this.dt); }      // (just let go of: from you, not from wherever your arm had got to. Or just set going: from where it must have been)
    const u = from.x - CLUB.x, w = from.z - CLUB.z, a0 = u * C - w * N, b0 = u * N + w * C, y0 = from.y; Q.a = X * C - Z * N; Q.b = X * N + Z * C; Q.y = p.y; const du = Q.a - a0, dv = Q.y - y0, dw = Q.b - b0, l = Math.hypot(du, dv, dw), was = l < 5 ? side(a0, y0, b0) : 0;      // (was: which side of the walls that was. 0: no telling. Further than that in one picture, it's been put there)
    if (was && shell(a0, y0, b0, du, dv, dw, H, false)) { const t = Math.max(0, H.t - 0.004 / (l || 1)), o = H.top ? r : Math.min(r, 0.05); Q.a = a0 + du * t + H.nx * o; Q.y = y0 + dv * t + H.ny * o; Q.b = b0 + dw * t + H.nz * o; this.off(v, 0); hit = true; }
    let on = side(Q.a, Q.y, Q.b); if (on < 1) { H.flat = false; if (clear(Q, r, H)) { if (side(Q.a, Q.y, Q.b) === 0) clear(Q, r, H); if (H.top) { on = 1; if (H.flat) { v.y = Math.max(v.y, 6.4); const k = Math.max(0, 4.6 - v.x * C + v.z * N); v.x += k * C; v.z -= k * N; } } this.off(v, 0.25); hit = true; } else if (on < 0) on = Q.y > 3.3 ? 1 : 0; }
    if (hit) { p.x = CLUB.x + Q.a * C + Q.b * N; p.y = Q.y; p.z = CLUB.z - Q.a * N + Q.b * C; }
    if (on > 0 && side(Q.a, Q.y, Q.b) > 0) { if (this.bounce(p, v, r)) hit = true; const top = this.roof(p.x, p.z) - r * 0.5; if (p.y > top) { p.y = top; if (v.y > 0) v.y *= -0.3; hit = true; } }
    if (was && hit) { const x = p.x - CLUB.x, z = p.z - CLUB.z, a = x * C - z * N, b = x * N + z * C, now = side(a, p.y, b); if (now !== was && (!now || shell(a0, y0, b0, a - a0, p.y - y0, b - b0, H, false))) { p.x = CLUB.x + a0 * C + b0 * N; p.y = y0; p.z = CLUB.z - a0 * N + b0 * C; } }      // (squeezed through by a table, or in a corner: back where it was)
    if (M) { M.x = p.x; M.y = p.y; M.z = p.z; M.n = this.n; } return on > 0 ? hit ? 2 : 1 : hit ? 3 : 0; }
  // is that really in the room, and not up on its roof? (inside() only looks down on it)
  within(p) { const X = p.x - CLUB.x, Z = p.z - CLUB.z; return side(X * C - Z * N, p.y, X * N + Z * C) === 1; }
  // back off whatever it met (H): soft: how much of a bounce
  off(v, soft) { const x = H.nx * C + H.nz * N, z = -H.nx * N + H.nz * C, n = v.x * x + v.y * H.ny + v.z * z, k = n * (H.top ? 1.02 : 1.4 - soft); if (n < 0) { v.x -= x * k; v.y -= H.ny * k; v.z -= z * k; } }
  // its chairs and stools, to sit on (as main.js has them), once it's here: how high each cushion really is over the floor, and how far in front of you it stops (both measured off the shapes themselves), and a stool's rail, to put your feet on (seating.js)
  seats() { return this.state !== 'here' ? NONE : this.chairs || (this.chairs = SEATS.map(([x, z, yaw, h], i) => ({ front: h < 0.43 ? 0.17 : h === 0.445 ? 0.14 : 0.215, rung: h > 0.7 ? RAIL : null, x: CLUB.x + x * C + z * N, z: CLUB.z - x * N + z * C, yaw: yaw + CLUB.ry, h, id: 'club' + i }))); }
  // room.drawnOn with the clubhouse's tables, bars and floor in it, for things thrown and dropped (it goes round the one it's given)
  over(on) { return (x, z, y, deep = 6) => { if (!this.inside(x, z)) return on(x, z, y, deep); const h = this.top(x, z, y); return h <= y && h >= y - deep ? h : -Infinity; }; }
}
