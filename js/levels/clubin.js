// THE INSIDE OF THE CLUBHOUSE: the bar room at Sandy Bay as it is in the family's two photos of it. The front bar and the real one with its brass rails
// and beer taps, the leather stools, the bistro tables with the sun in stripes across them, the shelves behind the bar, the bunting, the bingo board. You
// come in through the doors in the gable. The outside (and its glass and doors) is the park's; this is everything from the inside faces in.
//
//   new ClubInside(root, spec)   root: what the park's drawn in; spec: clubspec.js's CLUB. Nothing's fetched till you're near
//   update(dt, x, z)             every picture, with where you are (the game's metres): fetches it as you come, shows it, lets it go when you're well away
//   near                         it's being shown
//   inside(x, z, m)              are you in the room (or its porch)? m: how much past its walls still counts
//   push(at, r)                  keeps you in the room, out of its walls, tables, bars and stools; bounce(p, v, r) the same for what's thrown
//   top(x, z, y)                 the highest thing at x, z no higher than y (a table, a bar, a seat, the floor), for things to land on
//   solids()                     the same solid things as the park's: { x, z, w, d, ry, y1 } in the game's metres
//   dispose()
//
// All its light is ready-made (tools/park/clubin.py): how bright it is at each corner, and a picture of the light for the big flat pieces. What shines (the brass, the
// glasses, the bar's top) shows the room from a picture taken all round. So it's about ten drawings, and no lamp in it costs anything.
import * as THREE from 'three';
import { CLUB } from './clubspec.js';
import { canAstc } from '../famtex.js';
import { step } from '../pace.js';

/*<pack>*/const FILES = {"clubin.tex": "ff356147", "clubin.pics.tex": "a8f976bd", "clubin.pics.web": "bbbb8055"}, HDR = 12.0, ENV = 10.0, EYES = [[11.05, 1.3, -2.16], [6.65, 1.45, -6.76]],
  SOLIDS = [[7.675,-2.215,0.45,0.49,1.571,2.2,0.0],[7.675,-5.305,0.45,0.49,1.571,2.2,0.0],[7.675,-9.525,0.55,0.49,1.571,2.2,0.0],[7.775,-2.033,0.645,0.91,1.571,1.075,0.0],[7.775,-5.062,0.695,0.91,1.571,1.075,0.0],[7.99,-3.24,0.08,0.08,1.571,1.038,0.0],[7.37,-3.24,0.08,0.08,1.571,1.038,0.0],[7.99,-4.07,0.08,0.08,1.571,1.038,0.0],[7.37,-4.07,0.08,0.08,1.571,1.038,0.0],[7.7,-3.71,4.05,1.02,1.571,1.08,0.98],[7.78,-9.01,0.44,0.56,1.571,1.075,0.0],[5.883,-5.535,5.55,0.485,1.571,1.08,0.0],[4.98,-3.07,0.62,1.38,1.571,1.08,0.0],[3.75,-6.06,4.6,0.88,1.571,1.035,0.0],[7.79,-1.69,0.5,0.34,1.571,2.0,1.0],[10.665,-1.835,0.72,0.72,1.571,0.77,0.7],[10.665,-1.835,0.16,0.16,1.571,0.7,0.0],[9.943,-1.835,0.72,0.72,1.571,0.77,0.7],[9.943,-1.835,0.16,0.16,1.571,0.7,0.0],[10.7,-3.98,0.72,0.72,1.571,0.77,0.7],[10.7,-3.98,0.16,0.16,1.571,0.7,0.0],[9.978,-3.98,0.72,0.72,1.571,0.77,0.7],[9.978,-3.98,0.16,0.16,1.571,0.7,0.0],[10.65,-5.69,0.72,0.72,1.571,0.77,0.7],[10.65,-5.69,0.16,0.16,1.571,0.7,0.0],[9.928,-5.69,0.72,0.72,1.571,0.77,0.7],[9.928,-5.69,0.16,0.16,1.571,0.7,0.0],[10.65,-7.61,0.72,0.72,1.571,0.77,0.7],[10.65,-7.61,0.16,0.16,1.571,0.7,0.0],[9.928,-7.61,0.72,0.72,1.571,0.77,0.7],[9.928,-7.61,0.16,0.16,1.571,0.7,0.0],[10.3,-1.43,0.44,0.44,1.571,0.47,0.0],[10.3,-1.19,0.08,0.48,1.571,0.9,0.0],[10.03,-2.28,0.44,0.44,1.571,0.47,0.0],[10.03,-2.52,0.08,0.48,1.571,0.9,0.0],[10.61,-2.345,0.44,0.44,1.571,0.47,0.0],[10.56,-2.58,0.08,0.48,1.571,0.9,0.0],[10.0,-3.42,0.44,0.44,1.571,0.47,0.0],[10.082,-3.194,0.08,0.48,1.571,0.9,0.0],[10.5,-3.505,0.44,0.44,1.571,0.47,0.0],[10.591,-3.283,0.08,0.48,1.571,0.9,0.0],[10.1,-4.22,0.44,0.44,1.571,0.47,0.0],[10.04,-4.452,0.08,0.48,1.571,0.9,0.0],[10.67,-4.26,0.44,0.44,1.571,0.47,0.0],[10.67,-4.5,0.08,0.48,1.571,0.9,0.0],[9.97,-5.21,0.44,0.44,1.571,0.47,0.0],[9.991,-4.971,0.08,0.48,1.571,0.9,0.0],[10.6,-5.18,0.44,0.44,1.571,0.47,0.0],[10.6,-4.94,0.08,0.48,1.571,0.9,0.0],[9.75,-6.16,0.44,0.44,1.571,0.47,0.0],[9.709,-6.397,0.08,0.48,1.571,0.9,0.0],[10.57,-6.12,0.44,0.44,1.571,0.47,0.0],[10.57,-6.36,0.08,0.48,1.571,0.9,0.0],[9.9,-7.06,0.44,0.44,1.571,0.47,0.0],[9.9,-6.82,0.08,0.48,1.571,0.9,0.0],[10.6,-7.08,0.44,0.44,1.571,0.47,0.0],[10.6,-6.84,0.08,0.48,1.571,0.9,0.0],[9.9,-8.16,0.44,0.44,1.571,0.47,0.0],[9.9,-8.4,0.08,0.48,1.571,0.9,0.0],[10.6,-8.18,0.44,0.44,1.571,0.47,0.0],[10.6,-8.42,0.08,0.48,1.571,0.9,0.0],[6.89,-8.49,0.44,0.44,1.571,0.47,0.0],[6.89,-8.25,0.08,0.48,1.571,0.9,0.0],[7.37,-8.49,0.44,0.44,1.571,0.47,0.0],[7.37,-8.25,0.08,0.48,1.571,0.9,0.0],[7.1,-8.86,0.72,0.72,1.571,0.77,0.7],[7.1,-8.86,0.16,0.16,1.571,0.7,0.0],[6.378,-8.86,0.72,0.72,1.571,0.77,0.7],[6.378,-8.86,0.16,0.16,1.571,0.7,0.0],[10.58,4.19,0.72,0.72,1.571,0.77,0.7],[10.58,4.19,0.16,0.16,1.571,0.7,0.0],[9.858,4.19,0.72,0.72,1.571,0.77,0.7],[9.858,4.19,0.16,0.16,1.571,0.7,0.0],[10.56,4.75,0.44,0.44,1.571,0.47,0.0],[10.56,4.99,0.08,0.48,1.571,0.9,0.0],[10.56,3.62,0.44,0.44,1.571,0.47,0.0],[10.56,3.38,0.08,0.48,1.571,0.9,0.0],[9.91,4.75,0.44,0.44,1.571,0.47,0.0],[9.91,4.99,0.08,0.48,1.571,0.9,0.0],[9.91,3.62,0.44,0.44,1.571,0.47,0.0],[9.91,3.38,0.08,0.48,1.571,0.9,0.0],[10.58,6.05,0.72,0.72,1.571,0.77,0.7],[10.58,6.05,0.16,0.16,1.571,0.7,0.0],[9.858,6.05,0.72,0.72,1.571,0.77,0.7],[9.858,6.05,0.16,0.16,1.571,0.7,0.0],[10.56,6.65,0.44,0.44,1.571,0.47,0.0],[10.56,6.89,0.08,0.48,1.571,0.9,0.0],[10.54,5.48,0.44,0.44,1.571,0.47,0.0],[10.54,5.24,0.08,0.48,1.571,0.9,0.0],[9.91,6.65,0.44,0.44,1.571,0.47,0.0],[9.91,6.89,0.08,0.48,1.571,0.9,0.0],[9.89,5.48,0.44,0.44,1.571,0.47,0.0],[9.89,5.24,0.08,0.48,1.571,0.9,0.0],[10.58,7.91,0.72,0.72,1.571,0.77,0.7],[10.58,7.91,0.16,0.16,1.571,0.7,0.0],[9.858,7.91,0.72,0.72,1.571,0.77,0.7],[9.858,7.91,0.16,0.16,1.571,0.7,0.0],[10.56,8.47,0.44,0.44,1.571,0.47,0.0],[10.56,8.71,0.08,0.48,1.571,0.9,0.0],[10.52,7.34,0.44,0.44,1.571,0.47,0.0],[10.52,7.1,0.08,0.48,1.571,0.9,0.0],[9.91,8.47,0.44,0.44,1.571,0.47,0.0],[9.91,8.71,0.08,0.48,1.571,0.9,0.0],[9.87,7.34,0.44,0.44,1.571,0.47,0.0],[9.87,7.1,0.08,0.48,1.571,0.9,0.0],[10.58,9.77,0.72,0.72,1.571,0.77,0.7],[10.58,9.77,0.16,0.16,1.571,0.7,0.0],[9.858,9.77,0.72,0.72,1.571,0.77,0.7],[9.858,9.77,0.16,0.16,1.571,0.7,0.0],[10.56,10.37,0.44,0.44,1.571,0.47,0.0],[10.56,10.61,0.08,0.48,1.571,0.9,0.0],[10.5,9.2,0.44,0.44,1.571,0.47,0.0],[10.5,8.96,0.08,0.48,1.571,0.9,0.0],[9.91,10.37,0.44,0.44,1.571,0.47,0.0],[9.91,10.61,0.08,0.48,1.571,0.9,0.0],[9.85,9.2,0.44,0.44,1.571,0.47,0.0],[9.85,8.96,0.08,0.48,1.571,0.9,0.0],[10.58,11.63,0.72,0.72,1.571,0.77,0.7],[10.58,11.63,0.16,0.16,1.571,0.7,0.0],[9.858,11.63,0.72,0.72,1.571,0.77,0.7],[9.858,11.63,0.16,0.16,1.571,0.7,0.0],[10.56,12.19,0.44,0.44,1.571,0.47,0.0],[10.56,12.43,0.08,0.48,1.571,0.9,0.0],[10.48,11.06,0.44,0.44,1.571,0.47,0.0],[10.48,10.82,0.08,0.48,1.571,0.9,0.0],[9.91,12.19,0.44,0.44,1.571,0.47,0.0],[9.91,12.43,0.08,0.48,1.571,0.9,0.0],[9.83,11.06,0.44,0.44,1.571,0.47,0.0],[9.83,10.82,0.08,0.48,1.571,0.9,0.0],[7.94,-2.84,0.44,0.44,1.571,0.75,0.0],[8.19,-2.84,0.4,0.08,1.571,1.06,0.0],[7.94,-3.6,0.44,0.44,1.571,0.75,0.0],[8.19,-3.6,0.4,0.08,1.571,1.06,0.0],[7.94,-4.36,0.44,0.44,1.571,0.75,0.0],[8.19,-4.36,0.4,0.08,1.571,1.06,0.0],[6.62,-3.21,0.44,0.44,1.571,0.75,0.0],[6.87,-3.21,0.4,0.08,1.571,1.06,0.0],[6.6,-4.16,0.44,0.44,1.571,0.75,0.0],[6.85,-4.16,0.4,0.08,1.571,1.06,0.0],[6.62,-4.92,0.44,0.44,1.571,0.75,0.0],[6.87,-4.92,0.4,0.08,1.571,1.06,0.0],[6.59,-5.69,0.44,0.44,1.571,0.75,0.0],[6.84,-5.69,0.4,0.08,1.571,1.06,0.0],[6.62,-6.44,0.44,0.44,1.571,0.75,0.0],[6.87,-6.44,0.4,0.08,1.571,1.06,0.0],[6.6,-7.18,0.44,0.44,1.571,0.75,0.0],[6.85,-7.18,0.4,0.08,1.571,1.06,0.0],[8.67,-4.88,0.5,0.5,1.571,1.05,0.0]];/*</pack>*/
const FETCH = 62, SHOW = 48, FORGET = 90, FINE = 7.5, BASE = './assets/park/', num = (v) => (+v).toFixed(4);
const R = CLUB.room, P = CLUB.porch, C = Math.cos(CLUB.ry), N = Math.sin(CLUB.ry);
const TOP = 1.08, BARTOP = [5.665, 6.25, -8.31, -2.76], BACK = 3.3, BEAM = 7.95;      // (the bar's polished top, which shows what's stood on it: from x to x, z to z; the wall behind the bar; the line of the front bar's beam)

const VERT = `
attribute vec4 tint, light, what; varying vec2 vUv; varying vec4 vTint, vAt; varying vec3 vL, vN; varying vec3 vEye; flat varying vec4 vWhat;
void main() {
  vUv = uv; vTint = vec4( tint.rgb * tint.rgb * 2.0, tint.a ); vWhat = what; vL = what.z > 0.5 ? vec3( ( light.x + light.y * 256.0 ) * 255.0 / 65535.0, ( light.z + light.w * 256.0 ) * 255.0 / 65535.0, 0.0 ) : light.rgb;
  vAt = vec4( position, 1.0 ); vN = normal; vEye = ( cameraPosition - modelMatrix[ 3 ].xyz ) * mat3( modelMatrix );
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`;
const FRAG = `
uniform mediump sampler2DArray tWear, tRound; uniform mediump sampler2D tLight; uniform float uShow; uniform vec4 uTop;
#ifdef UNDER
uniform mat4 projectionMatrix, modelViewMatrix;
#endif
varying vec2 vUv; varying vec4 vTint, vAt; varying vec3 vL, vN; varying vec3 vEye; flat varying vec4 vWhat;
const vec3 LO = vec3( ${num(BACK)}, ${num(R.floor)}, ${num(R.z0)} ), HI = vec3( ${num(P.x1)}, 2.66, ${num(R.z1)} );
// the room as a shiny thing at p sees it looking along r: a picture taken all round from one place, allowed for being somewhere else in the room
vec3 room( vec3 p, vec3 r, float rough, float bar ) { vec3 e = bar > 0.5 ? vec3( ${EYES[1].map(num)} ) : vec3( ${EYES[0].map(num)} ); vec3 a = ( mix( LO, HI, step( vec3( 0.0 ), r ) ) - p ) / ( r + vec3( 1e-5 ) ); float t = max( 0.05, min( a.x, min( a.y, a.z ) ) );
  vec3 d = normalize( p + r * t - e ); vec2 q = vec2( 0.5 + atan( d.x, - d.z ) * 0.15915494, 0.5 + asin( clamp( d.y, -1.0, 1.0 ) ) * 0.31830989 ); vec3 c = textureLod( tRound, vec3( q, bar > 0.5 ? 1.0 : 0.0 ), rough * 6.5 ).rgb; return c * c * ${num(ENV)}; }
void main() {
  vec3 n = normalize( vN ), v = normalize( vEye - vAt.xyz ); vec3 a = texture( tWear, vec3( vUv, vWhat.x ) ).rgb * vTint.rgb; vec3 l = vWhat.z > 0.5 ? texture( tLight, vL.xy ).rgb : vL; l *= l * ${num(HDR)};
  float g = vTint.a, nv = max( dot( n, v ), 0.0 ), alpha = 1.0; vec3 c;
  if ( vWhat.y > 2.5 ) c = a * mix( vec3( 0.72, 0.43, 0.19 ), vec3( 4.0, 3.6, 2.9 ), smoothstep( 0.62, 1.0, nv ) );      // (a bulb: amber glass, white-hot through its middle)
  else if ( vWhat.y > 1.5 ) c = a * g * 3.4;
  else { vec3 r = reflect( - v, n ); float w = pow( 1.0 - nv, 5.0 ), hid = clamp( dot( l, vec3( 0.55 ) ) + 0.12, 0.0, 1.0 ); vec3 s = room( vAt.xyz, r, ( 1.0 - g ) * ( 1.0 - g * 0.35 ), vWhat.w );
    if ( vWhat.y > 0.5 ) c = a * 1.25 * ( s * 0.82 * mix( hid, 1.0, 0.25 ) + l * 0.22 ) + s * w * 0.3 * hid; else c = a * l + s * ( 0.042 + 0.9 * w * g ) * min( 1.0, g * 1.5 ) * hid; }
#ifdef UNDER
  // (what the bar's top shows: the taps and the bingo board again, upside down under it, seen only through the top itself, and only as much as polish shows)
  if ( vEye.y < ${num(TOP + 0.01)} || vAt.y > ${num(TOP - 0.001)} ) discard; vec3 h = mix( vEye, vAt.xyz, ( vEye.y - ${num(TOP)} ) / ( vEye.y - vAt.y ) ); if ( h.x < uTop.x || h.x > uTop.y || h.z < uTop.z || h.z > uTop.w ) discard;
  vec4 q = projectionMatrix * ( modelViewMatrix * vec4( h, 1.0 ) ); float away = length( vEye - vAt.xyz ); gl_FragDepth = q.z / q.w * 0.5 + 0.5 - 0.00004 / ( 1.0 + away ); float fr = 0.05 + 0.95 * pow( 1.0 - clamp( ( vEye.y - ${num(TOP)} ) / length( vEye - h ), 0.0, 1.0 ), 4.0 ); alpha = clamp( fr * 1.1, 0.0, 0.85 );
#endif
  // (how a camera takes a bright room: straight up to about two thirds, then easing over into white)
  c *= uShow; c = mix( c, 0.62 + 0.38 * ( 1.0 - exp( - ( c - 0.62 ) / 0.38 ) ), step( 0.62, c ) ); gl_FragColor = vec4( c, alpha );
  #include <colorspace_fragment>
}`;

let U = null, MAT = null, UNDER = null;
const uniforms = () => U || (U = { tWear: { value: null }, tLight: { value: null }, tRound: { value: null }, uShow: { value: 1.0 }, uTop: { value: new THREE.Vector4() } });
function material(under) {
  const have = under ? UNDER : MAT; if (have) return have; const m = new THREE.ShaderMaterial({ uniforms: uniforms(), vertexShader: VERT, fragmentShader: FRAG, toneMapped: false, transparent: !!under }); m.name = 'clubhouse' + (under ? ': in the polish' : ''); if (under) m.defines = { UNDER: 1 };
  m.userData.eyeOwn = m.userData.keep = true; if (!under) m.userData.solid = true; if (under) UNDER = m; else MAT = m; return m;
}

// ---------------------------------------------------------------- fetching it
const get = async (f) => { const u = BASE + f + '?v=' + (FILES[f] || 0); let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.arrayBuffer(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; };
async function open(buf, zipped) { if (zipped) buf = await new Response(new Response(buf).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }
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
function shape(F, r) {
  const { buf, at } = F, Q = new Uint16Array(buf, at + r.p, r.n * 3), p = new Float32Array(r.n * 3), g = new THREE.BufferGeometry(), bytes = (o, T = Uint8Array) => new T(buf.slice(at + o, at + o + r.n * 4)); for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) p[i + k] = r.lo[k] + Q[i + k] * r.d[k] / 65535;
  const V = new Uint16Array(buf, at + r.u, r.n * 2), u = new Float32Array(r.n * 2); for (let i = 0; i < u.length; i++) u[i] = r.ul[i & 1] + V[i] * r.ud[i & 1] / 65535;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(bytes(r.k, Int8Array), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('tint', new THREE.BufferAttribute(bytes(r.c), 4, true)); g.setAttribute('light', new THREE.BufferAttribute(bytes(r.l), 4, true)); g.setAttribute('what', new THREE.BufferAttribute(bytes(r.w), 4, false));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(at + r.i, at + r.i + r.t * 6)), 1)); const lo = new THREE.Vector3(...r.lo); g.boundingBox = new THREE.Box3(lo, new THREE.Vector3(...r.d).add(lo)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.userData.keep = true; return g;
}

// ---------------------------------------------------------------- it
export class ClubInside {
  constructor(root, spec = CLUB) {
    this.near = false; this.state = 'away'; this.gen = 0; this.pieces = []; this.t = 0; this.again = 0; const g = this.group = new THREE.Group(); g.name = 'the clubhouse, inside'; g.position.set(spec.x, 0, spec.z); g.rotation.y = spec.ry; g.updateMatrixWorld(true); g.matrixAutoUpdate = false; g.visible = false; g.userData.live = g.userData.park = true; root.add(g);
    this.things = SOLIDS.map(([x, z, w, d, ry, y1, y0]) => ({ x, z, hw: w / 2, hd: d / 2, c: Math.cos(ry), s: Math.sin(ry), ry, r: Math.hypot(w, d) / 2, y1, y0 }));
  }
  local(x, z) { x -= CLUB.x; z -= CLUB.z; return [x * C - z * N, x * N + z * C]; }
  inside(x, z, m = 0) { const [a, b] = this.local(x, z); return (a > this.wall(b) - m && a < R.x1 + m && b > R.z0 - m && b < R.z1 + m) || (a >= R.x1 && a < P.x1 + 0.25 + m && b > P.z0 - m && b < P.z1 + m); }
  wall(b) { return b < 0.64 ? BACK : BEAM; }      // (how far back the room goes there: to the wall behind the bar, or, past the bar's end, to the one along under the beam)
  update(dt, x, z) {
    this.t += dt; const [a, b] = this.local(x, z), d = Math.hypot(Math.max(0, R.x0 - a, a - P.x1), Math.max(0, R.z0 - b, b - R.z1)), here = a > 12.6 || this.inside(x, z);      // (you only see in from the front)
    if (this.state === 'away' && d < FETCH && this.t > this.again) this.fetch(); else if (this.state === 'here' && d > FORGET) this.forget();
    const on = this.near = this.state === 'here' && here && d < SHOW + (this.near ? 4 : 0); if (this.group.visible !== on) this.group.visible = on; if (!on) return;
    for (const q of this.pieces) { const B = q.box, e = Math.hypot(Math.max(0, B.min.x - a, a - B.max.x), Math.max(0, B.min.z - b, b - B.max.z)), f = q.near && (!q.far || e < q.fine + (q.lv === 0 ? 1.5 : 0)) ? 0 : 1; if (f === q.lv) continue; q.lv = f; if (q.near) q.near.visible = f === 0; if (q.far) q.far.visible = f === 1; }
  }
  async fetch() {
    const g = ++this.gen; this.state = 'coming'; let T = null; const made = [];
    try { const pics = pictures(); pics.catch(() => {}); const F = await open(await get('clubin.tex'), true); await step(); const L = {};
      for (const lv of ['far', 'near']) for (const [k, r] of Object.entries(F.list[lv])) { if (g !== this.gen) throw null; const geo = shape(F, r), m = new THREE.Mesh(geo, material(k === 'under')); made.push(m); m.name = `clubhouse: ${k}, ${lv}`; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = k === 'under' ? 3 : 0; (L[k] || (L[k] = { lv: -1, near: null, far: null, box: geo.boundingBox }))[lv] = m; await step(); }
      T = await pics; if (g !== this.gen) throw null; const u = uniforms(); u.tWear.value = T.wear; u.tLight.value = T.light; u.tRound.value = T.round; u.uTop.value.set(...BARTOP);
      for (const [k, q] of Object.entries(L)) { q.fine = k === 'room' ? 12 : k === 'under' ? 4 : k === 'bits' || k === 'back' ? 9 : FINE; for (const m of [q.near, q.far]) if (m) { this.group.add(m); m.updateMatrixWorld(true); } this.pieces.push(q); } this.pics = T; this.state = 'here'; }
    catch (e) { for (const m of made) m.geometry.dispose(); if (T) for (const t of Object.values(T)) t.dispose(); if (e) { console.warn('clubhouse', e); if (g === this.gen) { this.state = 'away'; this.again = this.t + 6; } } }
  }
  forget() { this.gen++; this.state = 'away'; this.near = this.group.visible = false; for (const q of this.pieces) for (const m of [q.near, q.far]) if (m) { m.removeFromParent(); m.geometry.dispose(); } this.pieces.length = 0; if (this.pics) for (const t of Object.values(this.pics)) t.dispose(); this.pics = null; if (U) U.tWear.value = U.tLight.value = U.tRound.value = null; for (const m of [MAT, UNDER]) if (m) m.dispose(); MAT = UNDER = null; }
  dispose() { this.forget(); this.group.removeFromParent(); }

  // ---- what's solid
  solids() { return this.things.filter(b => b.y0 < 0.6).map(b => ({ x: CLUB.x + b.x * C + b.z * N, z: CLUB.z - b.x * N + b.z * C, w: b.hw * 2, d: b.hd * 2, ry: b.ry + CLUB.ry, y1: b.y1 })); }
  // (p: { a, b } in the building's own metres, moved out of anything solid lower than y; true if it was in something)
  out(p, r, y) { let hit = false; const n = (nx, nz) => { p.nx = nx; p.nz = nz; hit = true; };
    for (const q of this.things) { if (y > q.y1 - 0.02 || y < q.y0 - 0.02) continue; const dx = p.a - q.x, dz = p.b - q.z; if (dx * dx + dz * dz > (q.r + r) ** 2) continue; const u = dx * q.c - dz * q.s, w = dx * q.s + dz * q.c, cu = Math.min(q.hw, Math.max(-q.hw, u)), cw = Math.min(q.hd, Math.max(-q.hd, w)), eu = u - cu, ew = w - cw, d = Math.hypot(eu, ew); if (d >= r) continue; let nu, nw, k;
      if (d > 1e-5) { nu = eu / d; nw = ew / d; k = r - d; } else if (q.hw - Math.abs(u) < q.hd - Math.abs(w)) { nu = Math.sign(u || 1); nw = 0; k = q.hw - Math.abs(u) + r; } else { nu = 0; nw = Math.sign(w || 1); k = q.hd - Math.abs(w) + r; }
      const X = nu * q.c + nw * q.s, Z = -nu * q.s + nw * q.c; p.a += X * k; p.b += Z * k; n(X, Z); }
    const back = this.wall(p.b); if (p.a < R.x1 - r * 0.2 || p.b < P.z0 || p.b > P.z1) { if (p.a > R.x1 - r && (p.b < P.z0 + r || p.b > P.z1 - r) && p.a < R.x1 + 0.1) { if (p.a > R.x1 - r) { p.a = R.x1 - r; n(-1, 0); } } if (p.b < R.z0 + r) { p.b = R.z0 + r; n(0, 1); } if (p.b > R.z1 - r) { p.b = R.z1 - r; n(0, -1); } if (p.a < back + r) { if (p.b > 0.64 - r && p.b < 0.9 && p.a < BEAM - 0.3) { p.b = 0.64 - r; n(0, -1); } else { p.a = back + r; n(1, 0); } } }
    else { if (p.b < P.z0 + r) { p.b = P.z0 + r; n(0, 1); } if (p.b > P.z1 - r) { p.b = P.z1 - r; n(0, -1); } }
    return hit; }
  push(at, r = 0.22) { const [a, b] = this.local(at.x, at.z), p = { a, b }; let hit = false; for (let i = 0; i < 3 && this.out(p, r, 0.3); i++) hit = true; if (hit) { at.x = CLUB.x + p.a * C + p.b * N; at.z = CLUB.z - p.a * N + p.b * C; } return hit; }
  bounce(q, v, r) { const [a, b] = this.local(q.x, q.z), p = { a, b, nx: 0, nz: 0 }; if (!this.out(p, r, q.y)) return false; q.x = CLUB.x + p.a * C + p.b * N; q.z = CLUB.z - p.a * N + p.b * C; const nx = p.nx * C + p.nz * N, nz = -p.nx * N + p.nz * C, n = v.x * nx + v.z * nz; if (n < 0) { v.x -= nx * n * 1.4; v.z -= nz * n * 1.4; } return true; }
  top(x, z, y = 9) { const [a, b] = this.local(x, z); let h = R.floor; for (const q of this.things) { if (q.y1 <= h || q.y1 > y) continue; const dx = a - q.x, dz = b - q.z; if (Math.abs(dx * q.c - dz * q.s) < q.hw && Math.abs(dx * q.s + dz * q.c) < q.hd) h = q.y1; } return h; }
}
