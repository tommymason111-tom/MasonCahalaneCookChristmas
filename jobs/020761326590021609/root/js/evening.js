// THE EVENING DRAWING IN, over both houses and the park: the clock's numbers (daylight.js) put on the sky, the sun, the shade and the haze.
//
// In the daytime each house has the very sky it always had. As the afternoon goes on that melts into one that's worked out: the blue overhead, the warm band along the bottom round the sun, the pink opposite,
// and the same clouds, lit by whatever light there is. It's all one ball drawn last of the solid things, so only the bits of sky you can see cost anything (Sandy Bay's used to be three layers, drawn first),
// and nearly all of it's worked out at the ball's few corners, not for every dot. The sun going down, the moon and the stars are little squares in one draw, and their twinkling costs nothing.
// The light out of doors only ever changes colour. The moon stands where the day's sun does, so every long shadow, on the ground and in the pictures, stays right and nothing's drawn again.
//   new Evening({ scene, room })     once the house is built, before its shaders are (main.js): everything here is made with the rest, so nothing's new when the lights come on
//   tick(dt)                         every picture you're playing      funny(k, f)   the dream has the light for a bit: k how far gone it is, f how much it flickers (dream/show_dusk.js)
//   MOONS, CLEAR                     which way the moon is at each house, and the three clear patches of sky that are kept for the family's own stars (xmas/stars.js)
import * as THREE from 'three'; import { DAY, mixed, tick as clock, dream } from './daylight.js'; import { PIC } from './skypic.js'; import { postOn } from './quality.js'; import { fetch } from './line.js';
import { NIGHT } from './nightly.js'; import { LampsOn } from './lampson.js'; import { NightRooms } from './nightrooms.js'; import { step } from './pace.js';

const unit = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
export const MOONS = { tewkes: unit(-0.62, 0.40, -0.68), sandybay: unit(0.56, 0.41, -0.80) };
export const CLEAR = { tewkes: [unit(0.13, 0.67, -0.73), unit(0.06, 0.67, 0.74), unit(0.67, 0.74, 0)], sandybay: [unit(0.13, 0.67, 0.73), unit(-0.19, 0.67, -0.72), unit(0.68, 0.71, 0.16)] }, WIDE = 18 * Math.PI / 180;
const CLOUDS = './assets/light/tewkes_clouds.webp?v=1';

// ---------------------------------------------------------------- the colours, a row for each time (daylight.js TIMES)
// k: how much of it's the worked-out sky (0: the daytime's own)   Z M H: overhead, half way, along the bottom   G: the warm light round the sun, and how strong   B: the pink opposite
// L D: the clouds' lit side and their shady one, and A how much cloud there is   F: how much of the haze far off is this colour (as it's seen), not the daytime's   O: the light on everything out of doors at Tewkes Road
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), hex = (h) => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
const R = (k, Z, M, H, G, B, L, D, A, F, O) => Float32Array.from([k, ...hex(Z), ...hex(M), ...hex(H), ...G, ...B, ...hex(L), ...hex(D), A, F[0], F[0] * F[1], F[0] * F[2], F[0] * F[3], ...O]);
const N0 = [0, 0, 0], day = (k, Z, M, H) => R(k, Z, M, H, [1, 0.80, 0.52, 0.22], N0, '#ffffff', '#b4c2d4', 1, [0, 0, 0, 0], [1, 1, 1]), night = R(1, '#0b1740', '#162a5e', '#34508a', [0, 0, 0, 0], N0, '#46619e', '#1a2a58', 0.46, [1, 0.165, 0.245, 0.42], [0.62, 0.70, 1.08]);
const looks = (Z, M, H) => [day(0, Z, M, H), day(0, Z, M, H),
  /* gold    */ R(1, '#3d6cab', '#93adc6', '#f4d2a0', [1.0, 0.62, 0.24, 0.78], [0.03, 0.01, 0], '#ffe4b8', '#a69cb0', 1, [0.8, 0.92, 0.80, 0.63], [0.99, 0.82, 0.60]),
  /* sunset  */ R(1, '#2c4c8a', '#7d78a6', '#f2a06c', [1.0, 0.42, 0.08, 1.15], [0.07, 0.015, 0.035], '#ffae78', '#78668e', 1, [1, 0.80, 0.56, 0.47], [0.72, 0.50, 0.41]),
  /* after   */ R(1, '#1d3268', '#50568c', '#d2826f', [0.92, 0.30, 0.09, 0.8], [0.06, 0.016, 0.04], '#e2877f', '#494878', 0.95, [1, 0.50, 0.38, 0.44], [0.52, 0.42, 0.52]),
  /* dusk    */ R(1, '#13224f', '#2b417a', '#6f6794', [0.45, 0.19, 0.12, 0.5], [0.012, 0.005, 0.014], '#626399', '#2b3666', 0.72, [1, 0.27, 0.28, 0.43], [0.66, 0.64, 0.92]),
  night, night,
  /* first   */ R(1, '#15275a', '#33498a', '#7a7ba6', [0.40, 0.20, 0.17, 0.5], [0.012, 0.006, 0.014], '#6d70a4', '#2f3b6d', 0.70, [1, 0.29, 0.32, 0.47], [0.68, 0.70, 0.98]),
  /* dawn    */ R(1, '#2e4c8c', '#8890be', '#f4bca4', [1.0, 0.52, 0.30, 0.8], [0.06, 0.018, 0.04], '#ffc6b4', '#74719e', 0.95, [1, 0.77, 0.64, 0.65], [0.60, 0.50, 0.50]),
  /* morning */ R(1, '#4577b8', '#9bbbd8', '#f3dfc2', [1.0, 0.74, 0.44, 0.6], [0.01, 0.004, 0], '#fff0d8', '#aeb2c6', 1, [0.6, 0.90, 0.85, 0.78], [0.97, 0.88, 0.75]),
  day(0, Z, M, H), day(0, Z, M, H)];
const LOOKS = { tewkes: looks('#4a7ab8', '#93b6d6', '#dde2e6'), sandybay: looks('#62a0dc', '#93bfe8', '#e4e9f0') };

// ---------------------------------------------------------------- the ball of sky
const AZ = 64, ROWS = 30, CEIL = Math.PI / 2, LOW = -6 * Math.PI / 180;
function ball(bay) {      // (two pictures laid on it: the day's, and the clouds'. Tewkes Road's are laid out the same way as each other: skypic.js)
  const P = [], U = [], C = [], I = []; for (let j = -1; j <= ROWS; j++) { const t = Math.max(0, j) / ROWS, e = j < 0 ? -0.75 : LOW + (CEIL - LOW) * t ** 1.3; for (let i = 0; i <= AZ; i++) { const a = i / AZ * Math.PI * 2, u = i / AZ; P.push(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); U.push(u, t); if (bay) C.push(u + 0.25, 1 - (CEIL - e) / (Math.PI * 0.52)); else C.push(u, t); } }
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i < AZ; i++) { const a = j * (AZ + 1) + i, b = a + AZ + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(C, 2)); g.setIndex(I); return g;
}
const BALL_V = `attribute vec2 uv1; uniform vec4 uG; uniform vec3 uZ, uM, uH, uB, uL, uSd; varying vec2 vUv, vCl; varying vec3 vSky, vLit, vDir; varying vec3 vNear; uniform vec3 uClear[ 3 ]; uniform float uOpen;
void main() { vec3 d = normalize( position ); vDir = position; vUv = uv; vCl = uv1; float h = d.y, up = clamp( h, 0.0, 1.0 ), side = 0.5 + 0.5 * dot( d.xz, uSd.xz ) / max( 0.02, length( d.xz ) );
  vec3 c = mix( mix( uH, uM, smoothstep( - 0.02, 0.26, h ) ), uZ, smoothstep( 0.12, 0.85, h ) ); float s3 = side * side * side;
  c = mix( c, uG.rgb, 0.8 * uG.w * exp( - up * 5.5 ) * s3 ); float b = ( h - 0.17 ) * 10.0; c += ( 1.0 - side ) * ( 1.0 - side ) * exp( - b * b ) * 2.0 * uB; vSky = c;
  // (the clouds: brighter, and the sun's own colour, the nearer they are to it; and further off they go into the haze)
  float near = s3 * exp( - up * 1.6 ) * uG.w; vLit = mix( uL, uG.rgb * 1.25 + 0.08, 0.6 * near ); vNear = vec3( 0.55 + 0.45 * side, 0.25 * near, 1.0 );
  // (and at night they part where the family's own stars are)
  for ( int i = 0; i < 3; i ++ ) vNear.z = min( vNear.z, 1.0 - uOpen * smoothstep( 0.83, 0.935, dot( d, uClear[ i ] ) ) );
  vec4 p = projectionMatrix * modelViewMatrix * vec4( position * 30.0, 1.0 ); gl_Position = vec4( p.xy, p.w * 0.9999995, p.w ); }`;
// (Sandy Bay's own daytime: its blue, its clouds laid over, exactly as the two it's made from were. sandybay.js)
const BAY_DAY = `vec3 d = normalize( vDir ); float h = d.y; vec3 x = h > 0.0 ? mix( mix( uHor, uMid, smoothstep( - 0.02, 0.24, h ) ), uZen, smoothstep( 0.12, 0.8, h ) ) : mix( uHor, uLow, smoothstep( 0.0, 0.1, - h ) );
    float s = max( dot( d, uSun ), 0.0 ); x += vec3( 1.0, 0.92, 0.78 ) * ( pow( s, 900.0 ) * 4.0 + pow( s, 40.0 ) * 0.25 + pow( s, 6.0 ) * 0.1 ); c = mix( shown( x ), shown( q.rgb * uTint ), q.a );`;
const BALL_F = (bay) => `uniform sampler2D tC; uniform float uK, uA, uThin, uBright; uniform vec3 uD, uTint; ${bay ? 'uniform vec3 uZen, uMid, uHor, uLow, uSun;' : 'uniform sampler2D tS;'} varying vec2 vUv, vCl; varying vec3 vSky, vLit, vDir; varying vec3 vNear;
vec3 shown( vec3 c ) {
#ifdef TONE_MAPPING
  c = toneMapping( c );
#endif
  return linearToOutputTexel( vec4( c, 1.0 ) ).rgb; }
void main() { vec3 c = vec3( 0.0 ); ${bay ? 'vec4 q = texture2D( tC, vCl ); q.a *= smoothstep( 0.0, 0.03, vCl.y );' : ''}
  if ( uK < 0.999 ) { ${bay ? BAY_DAY : 'c = linearToOutputTexel( vec4( texture2D( tS, vUv ).rgb * uTint * uBright, 1.0 ) ).rgb;'} }
  if ( uK > 0.001 ) { ${bay ? 'float a = clamp( ( q.a - uThin ) / ( 1.0 - uThin ), 0.0, 1.0 ) * uA * vNear.z, l = smoothstep( 0.30, 1.0, dot( q.rgb, vec3( 0.3, 0.6, 0.1 ) ) ) * vNear.x + vNear.y; vec3 e = mix( vSky, mix( mix( uD, vLit, min( 1.0, l ) ), vSky, 0.65 * exp( - max( vDir.y, 0.0 ) * 9.0 ) ), a );'
    : 'vec3 q = texture2D( tC, vCl ).rgb; float a = clamp( ( q.b - uThin ) / ( 1.0 - uThin ), 0.0, 1.0 ) * uA * vNear.z, z = exp( - 0.0765 / max( vDir.y, 0.012 ) ); vec3 e = mix( vSky, min( q.r * 1.5 * vLit * vNear.x + q.g * 1.35 * uD + q.b * vNear.y * vLit, vec3( 1.0 ) ) / max( q.b, 0.02 ) * z + vSky * ( 1.0 - z ), a );'}
    // (a grain far too fine to see, or so smooth and dark a sky would show in steps)
    e = linearToOutputTexel( vec4( e * uBright, 1.0 ) ).rgb + ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 200.0; c = mix( c, e, uK ); }
  gl_FragColor = vec4( c, 1.0 ); }`;

// ---------------------------------------------------------------- the lights in the sky: the sun on its way down, the moon, the stars
const STARS = 760;
const LIT_V = `attribute vec3 at, tint; attribute vec4 how; attribute vec2 corner, cl; uniform vec3 uSunD, uMoonD; uniform vec4 uOn; uniform float uT, uThin; uniform sampler2D tC; varying vec2 vP; varying vec3 vC; varying float vK;
void main() { vK = how.y; vP = corner; vec3 d = how.y < 0.5 ? at : how.y < 1.5 ? uSunD : uMoonD; float k = how.y < 0.5 ? uOn.x * how.w * ( 1.0 - how.z * 0.5 * ( 0.5 + 0.5 * sin( uT * ( 1.3 + 3.1 * fract( how.w * 7.3 ) ) + how.z * 40.0 ) ) ) : how.y < 1.5 ? uOn.y : uOn.z;
  if ( how.y < 0.5 && k > 0.0 ) { vec4 q = textureLod( tC, cl, 0.0 ); k *= 1.0 - min( 1.0, max( 0.0, ( COVER - uThin ) / ( 1.0 - uThin ) ) * uOn.w * 1.5 ); k *= smoothstep( 0.03, 0.22, d.y ); }
  vC = tint * k; if ( k < 0.004 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vec3 r = normalize( cross( vec3( 0.0, 1.0, 0.0 ), d ) ), u = cross( d, r ); vec4 p = projectionMatrix * modelViewMatrix * vec4( ( d + ( r * corner.x + u * corner.y ) * how.x ) * 28.0, 1.0 ); gl_Position = vec4( p.xy, p.w * 0.9999, p.w ); }`;
const LIT_F = `uniform sampler2D tMoon; uniform vec3 uSunC; varying vec2 vP; varying vec3 vC; varying float vK;
void main() { float r = length( vP ); if ( r > 1.0 ) discard;
  if ( vK < 0.5 ) { float a = 1.0 - r; gl_FragColor = vec4( vC * ( a * a * a + 0.9 * smoothstep( 0.42, 0.18, r ) ), 0.0 ); }
  else { float e = ( 1.0 - r ) * ( 1.0 - r ); if ( vK < 1.5 ) { float o = r * 24.0, k = 1.0 - smoothstep( 1.1, 1.45, o ), g = e * ( 0.62 * exp( - o * 0.32 ) + 0.40 * exp( - o * 0.085 ) ); gl_FragColor = vec4( mix( uSunC * g, vec3( 1.0, 0.985, 0.90 ), k ) * vC, k * vC.r ); }
    else { float o = r * 14.0, k = 1.0 - smoothstep( 1.58, 1.70, o ), g = e * ( 0.46 * exp( - max( 0.0, o - 1.6 ) * 0.62 ) + 0.22 * exp( - o * 0.17 ) ); vec4 m = texture2D( tMoon, vP * ( 14.0 / 3.4 ) + 0.5 ); gl_FragColor = vec4( mix( vec3( 0.50, 0.64, 1.0 ) * g, m.rgb, k ) * vC, k * vC.r ); } } }`;
function moonPic() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#f3f0e6'; g.fillRect(0, 0, n, n);      // (the seas, near enough where they are; a paler one or two of the big craters; and a little less light down one side)
  const spot = (x, y, w, h, a, col, k) => { g.save(); g.translate(x * n, y * n); g.rotate(a); g.scale(w * n, h * n); const G = g.createRadialGradient(0, 0, 0.35, 0, 0, 1); G.addColorStop(0, `rgba(${col},${k})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  for (const [x, y, w, h, a, k] of [[0.34, 0.30, 0.15, 0.14, 0.2, 0.55], [0.57, 0.31, 0.10, 0.09, 0, 0.55], [0.64, 0.42, 0.12, 0.09, 0.5, 0.58], [0.79, 0.35, 0.05, 0.06, 0, 0.5], [0.80, 0.52, 0.07, 0.10, 0.2, 0.42], [0.70, 0.60, 0.07, 0.07, 0, 0.40], [0.23, 0.50, 0.13, 0.20, 0.1, 0.48], [0.36, 0.62, 0.11, 0.08, 0.2, 0.42], [0.31, 0.72, 0.06, 0.06, 0, 0.38], [0.46, 0.47, 0.10, 0.06, 0, 0.30]]) spot(x, y, w, h, a, '142,148,166', k);
  spot(0.47, 0.84, 0.05, 0.05, 0, '255,255,250', 0.9); spot(0.36, 0.45, 0.03, 0.03, 0, '255,255,250', 0.8); const G = g.createRadialGradient(n * 0.40, n * 0.42, n * 0.30, n * 0.42, n * 0.44, n * 0.62); G.addColorStop(0, 'rgba(70,84,130,0)'); G.addColorStop(1, 'rgba(60,74,124,0.62)'); g.fillStyle = G; g.fillRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
function lights(place) {      // (the same stars every night, thinned out where the family's own are)
  let s = 71993; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, A = { at: [], tint: [], how: [], corner: [], cl: [] }, I = [], bay = place === 'sandybay', M = MOONS[place];
  const one = (d, size, kind, phase, k, col) => { const o = A.corner.length / 2, a = Math.atan2(d[0], d[2]) / Math.PI / 2, e = Math.asin(d[1]), cl = bay ? [(a + 1.25) % 1, 1 - (CEIL - e) / (Math.PI * 0.52)] : [(a + 1) % 1, Math.max(0, (e - LOW) / (CEIL - LOW)) ** (1 / 1.3)]; for (const c of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { A.at.push(...d); A.tint.push(...col); A.how.push(size, kind, phase, k); A.corner.push(...c); A.cl.push(...cl); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }, deg = Math.PI / 180;
  one([0, 1, 0], Math.tan(24 * deg), 1, 0, 1, [1, 1, 1]); one([0, 1, 0], Math.tan(14 * deg), 2, 0, 1, [1, 1, 1]);
  const band = unit(0.55, 0.35, 0.62); let n = 0; while (n < STARS) { const y = 0.05 + 0.94 * rnd(), a = rnd() * Math.PI * 2, q = Math.sqrt(1 - y * y), d = [Math.sin(a) * q, y, Math.cos(a) * q], dot = (v) => d[0] * v[0] + d[1] * v[1] + d[2] * v[2], big = rnd() ** 5.5;
    const milky = Math.abs(dot(band)) < 0.13 * (0.5 + rnd()); if (!milky && rnd() < 0.28) continue; if (dot(M) > 0.994) continue; const mine = CLEAR[place].some(v => dot(v) > Math.cos(WIDE)); if (mine && (big > 0.12 || rnd() < 0.72)) continue;
    const k = mine ? 0.22 + 0.18 * rnd() : milky ? 0.34 + 0.36 * rnd() + 0.3 * big : 0.42 + 0.32 * rnd() + 0.6 * big, warm = rnd(); one(d, (0.21 + 0.24 * big + 0.06 * rnd()) * deg, 0, rnd(), k, warm < 0.16 ? [1, 0.84, 0.66] : warm < 0.55 ? [0.80, 0.88, 1] : [1, 0.98, 0.94]); n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(A.at.length), 3)); for (const [k, w] of [['at', 3], ['tint', 3], ['how', 4], ['corner', 2], ['cl', 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(A[k], w)); g.setIndex(I); return g;
}

const _c = new THREE.Color(), _e = new Float32Array(LOOKS.tewkes[0].length), SKY = new THREE.Color();
const setTo = (c, a, i) => c.setRGB(a[i], a[i + 1], a[i + 2], THREE.LinearSRGBColorSpace), ONE = [1, 1, 1], to = (a, b, k) => a + (b - a) * k;
export class Evening {
  constructor({ scene, room, camera = null, renderer = null, elsewhere = () => false }) {
    this.room = room; this.camera = camera; this.elsewhere = elsewhere; const place = this.place = room.placeId === 'sandybay' ? 'sandybay' : 'tewkes', bay = place === 'sandybay', K = this.K = room.skyRefs, M = MOONS[place], rig = K.sky.parent; this.L = LOOKS[place]; this.seen = -1; this.t = 0; this.hut = 0; this.F = null; this.off = [];
    const none = new THREE.DataTexture(new Uint8Array(4), 1, 1); none.needsUpdate = true; this.none = none; const flat = Math.hypot(M[0], M[2]); this.way = [M[0] / flat, 0, M[2] / flat]; const c3 = () => ({ value: new THREE.Color() });
    this.tC = { value: none }; const U = this.U = { tC: this.tC, uK: { value: 0 }, uA: { value: 1 }, uThin: { value: 0 }, uOpen: { value: 0 }, uClear: { value: CLEAR[place].map(v => new THREE.Vector3(...v)) }, uBright: { value: postOn() ? 0.9 : 1 }, uD: c3(), uTint: { value: new THREE.Color(1, 1, 1) }, uG: { value: new THREE.Vector4() }, uZ: c3(), uM: c3(), uH: c3(), uB: c3(), uL: c3(), uSd: { value: new THREE.Vector3(...this.way) } };
    if (bay) { const S = K.sky.material.uniforms; for (const k of ['uZen', 'uMid', 'uHor', 'uLow', 'uSun']) U[k] = S[k]; U.uSun.value.normalize(); U.uTint.value = K.clouds.material.color; this.dayC = [U.uZen, U.uMid, U.uHor, U.uLow].map(u => u.value.clone()); } else U.tS = PIC;      // (the full-size picture takes the small one's place in there by itself)
    this.tint = U.uTint.value.clone(); const m = new THREE.ShaderMaterial({ name: 'the sky', uniforms: U, vertexShader: BALL_V, fragmentShader: BALL_F(bay), side: THREE.DoubleSide, depthWrite: false, fog: false });
    const sky = K.sky, was = [sky.geometry, sky.material]; sky.geometry = ball(bay); sky.material = m; sky.scale.setScalar(1); sky.renderOrder = 90; sky.updateMatrix(); sky.updateMatrixWorld(true); for (const o of was) o.dispose(); if (bay) K.clouds.removeFromParent();      // (the clouds' own ball isn't drawn any more: its picture's in this one)
    else this.fetchClouds();
    const O = this.O = { tC: this.tC, tMoon: { value: moonPic() }, uSunD: { value: new THREE.Vector3() }, uMoonD: { value: new THREE.Vector3(...M) }, uSunC: c3(), uOn: { value: new THREE.Vector4() }, uT: { value: 0 }, uThin: { value: 0 } };
    const s = this.lights = new THREE.Mesh(lights(place), new THREE.ShaderMaterial({ name: 'the sun, the moon and the stars', uniforms: O, vertexShader: LIT_V.replace('COVER', bay ? 'q.a' : 'q.b'), fragmentShader: LIT_F, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    s.name = 'the sun, the moon and the stars'; s.renderOrder = -96; s.frustumCulled = false; s.raycast = () => {}; s.userData.live = true; rig.add(s);
    // (the lawns: there's not much green in anything by moonlight. By how much they've been changed, not to what: they're muted a bit more once the light's come, lightout.js)
    this.green = new Set(); this.dim = [1, 1, 1]; scene.traverse(o => { const m = o.isMesh && !Array.isArray(o.material) && o.material; if (m && m.color && (/^(lawn|turf)/.test(o.userData.bag || '') || /^(astro|grass|frost)$/.test(m.userData.surf || ''))) this.green.add(m); });
    // the light itself: what it all is in the daytime
    const col = (c) => c && { c, was: c.clone() }; this.sun = col(room.sun && room.sun.color); const h = bay && scene.getObjectByName('the sky, out of doors'); this.shade = h ? [col(h.color), col(h.groundColor)] : null; this.fog = scene.fog && col(scene.fog.color); this.back = scene.background && scene.background.isColor ? col(scene.background) : null;
    import('./xmas/stars.js').then(({ Stars }) => { if (this.dead) return; this.stars = new Stars(rig, { place, spots: CLEAR[place], field: 0, pace: step }); this.seen = -1; }).catch(() => {});      // (the family's own)
    try { this.lamps = new LampsOn({ scene, room }); } catch (e) { console.warn('the lamps', e); }
    if (renderer) this.rooms = new NightRooms(renderer, place);      // (and the daylight goes out of the rooms)
    this.apply();
  }
  async fetchClouds() { try { const b = await createImageBitmap(await (await fetch(CLOUDS)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (this.dead) { b.close(); return; } const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; t.onUpdate = () => { b.close(); t.onUpdate = null; }; this.own = this.tC.value = t; } catch (e) { console.warn('the clouds, for the evening', e); } }
  tick(dt, driving) { clock(dt); if (this.rooms) this.rooms.tick(dt, Math.min(1, DAY.night / 0.72)); if (this.lamps) this.lamps.tick(dt, driving); const O = this.O; this.t += dt; O.uT.value = this.t % 1000; if (this.stars) this.stars.update(dt, this.camera);
    // (Grandad's shed: its bulb's in the same worked-out light as the garden, so while you're in there your eyes get used to it, and it's a lamp-lit shed, not a blue one)
    if (!this.shade && this.camera) { const e = this.camera.matrixWorld.elements, y = DAY.night > 0 && e[12] > 6.85 && e[12] < 9.15 && e[14] > -17.2 && e[14] < -14.1 ? 1 : 0; if (this.hut !== y) { this.hut = y ? Math.min(1, this.hut + dt * 1.6) : Math.max(0, this.hut - dt * 1.6); this.seen = -1; } } if (this.K.clouds !== this.K.sky) { const t = this.K.clouds.material.map; if (t !== this.tC.value) this.tC.value = t; }
    if (this.seen === DAY.n && !this.F) return; if (this.elsewhere()) { if (this.K.light) this.K.light.setRGB(1, 1, 1); this.seen = -1; return; } this.seen = DAY.n; this.apply(); }      // (somewhere else has the light for now: extras/away.js. It puts everything back as it found it)
  apply() {
    const L = mixed(this.L, _e), U = this.U, O = this.O, K = this.K, k = L[0], F = this.F, fk = F ? F.k : 0, ff = F ? F.f : 1, by = (c) => c ? (F ? c : ONE) : ONE; U.uK.value = k; setTo(U.uZ.value, L, 1); setTo(U.uM.value, L, 4); setTo(U.uH.value, L, 7); U.uG.value.set(L[10], L[11], L[12], L[13]); setTo(U.uB.value, L, 14); setTo(U.uL.value, L, 17); setTo(U.uD.value, L, 20); { const a = L[23]; U.uA.value = Math.sqrt(a); U.uThin.value = (1 - a) * 0.75; U.uOpen.value = Math.min(1, DAY.night * 1.08); }      // (at night the clouds clear away a good bit, till only the thick of them's left)
    const mul = (o, m, d) => { const q = by(d), a = o.was, c = o.c; c.r = a.r * m[0] * to(1, q[0], fk) * ff; c.g = a.g * m[1] * to(1, q[1], fk) * ff; c.b = a.b * m[2] * to(1, q[2], fk) * ff; };
    if (this.sun) { mul(this.sun, DAY.sun, F && F.sun);
      // (Tewkes Road: the day's sun is on the ground and the walls in the light worked out beforehand. Where somebody's in its way they go back to only the light from the sky (lightvol.js: how much of the sun is left), so once it's down the
      // sun itself is turned so low it lights nothing, and then the rest of the way to nought: and all its long shadows fade out of the street with it)
      if (!this.shade && DAY.up < 1.6) { const c = this.sun.c, s = Math.max(0, (DAY.up + 2) / 3.6), left = Math.min(1, Math.max(0, (DAY.up + 9) / 7)), I = Math.max(0.01, this.room.sun.intensity); c.multiplyScalar(s); if ((c.r + c.g + c.b) * I < 1e-4 * left) c.setScalar(1e-4 * left / 3 / I); } }
    { const n = DAY.night * (1 - fk), g = [1 + 0.12 * n, 1 - 0.27 * n, 1 + 0.6 * n]; for (const m of this.green) { const c = m.color; c.r *= g[0] / this.dim[0]; c.g *= g[1] / this.dim[1]; c.b *= g[2] / this.dim[2]; } this.dim = g; }      if (this.shade) for (const c of this.shade) mul(c, DAY.sky, F && F.shade);
    if (K.light) { const d = by(F && F.street); const s = this.hut * (1 - fk); K.light.setRGB(to(L[28], 1.02, s) * to(1, d[0], fk) * ff, to(L[29], 0.92, s) * to(1, d[1], fk) * ff, to(L[30], 0.80, s) * to(1, d[2], fk) * ff, THREE.LinearSRGBColorSpace); }
    { const d = by(F && F.cloud), a = this.tint, c = U.uTint.value; c.setRGB(a.r * to(1, d[0], fk) * ff, a.g * to(1, d[1], fk) * ff, a.b * to(1, d[2], fk) * ff, THREE.LinearSRGBColorSpace); if (this.dayC) ['uZen', 'uMid', 'uHor', 'uLow'].forEach((n, i) => { const q = by(F && F.dome && F.dome[n]), w = this.dayC[i]; U[n].value.setRGB(w.r * to(1, q[0], fk) * ff, w.g * to(1, q[1], fk) * ff, w.b * to(1, q[2], fk) * ff, THREE.LinearSRGBColorSpace); }); }
    // the haze: the fog, the park's own, and whatever's shiny enough to have the sky in it (nightly.js)
    const f0 = 1 - L[24], haze = (o) => { const a = o.was; o.c.setRGB(a.r * f0 + L[25], a.g * f0 + L[26], a.b * f0 + L[27], THREE.LinearSRGBColorSpace); }; if (this.fog) haze(this.fog); if (this.back) haze(this.back);
    NIGHT.haze.value.setRGB(0.880 * f0 + L[25], 0.905 * f0 + L[26], 0.930 * f0 + L[27], THREE.LinearSRGBColorSpace); const e = DAY.sky, z = DAY.sun; NIGHT.sky.value.setRGB(to(e[0], z[0], 0.3), to(e[1], z[1], 0.3), to(e[2], z[2], 0.3), THREE.LinearSRGBColorSpace); NIGHT.night.value = DAY.night; NIGHT.lamps.value = DAY.lamps; if (this.lamps) this.lamps.show(DAY.lamps);
    // the sun on its way down, the moon, the stars
    const el = DAY.up * Math.PI / 180, w = this.way, low = Math.min(1, Math.max(0, DAY.up / 14)); O.uSunD.value.set(w[0] * Math.cos(el), Math.sin(el), w[2] * Math.cos(el)); O.uSunC.value.setRGB(1, to(0.55, 0.86, low), to(0.20, 0.62, low), THREE.LinearSRGBColorSpace); const st = Math.max(0, (DAY.night - 0.45) / 0.55);
    O.uOn.value.set(st * Math.sqrt(st), k * Math.min(1, Math.max(0, (DAY.up + 4) / 5)), DAY.moon, U.uA.value); O.uThin.value = U.uThin.value; this.lights.visible = k > 0 && (O.uOn.value.x > 0 || O.uOn.value.y > 0 || O.uOn.value.z > 0); this.lights.geometry.setDrawRange(0, O.uOn.value.x > 0 ? Infinity : 12);
    if (K.sunSprite) { K.sunSprite.material.opacity = 1 - k; K.sunSprite.visible = k < 1; } if (this.stars) this.stars.set(DAY.night, L[23]);
  }
  // the dream: back to daytime as the light goes, whatever the time was, so it looks the same for everybody; and what time it was when it's over
  funny(k, f, by) { if (!by) { this.F = null; dream(0); this.seen = -1; if (!this.elsewhere()) this.apply(); return; } this.F = { ...by, k, f }; dream(k); this.apply(); }
  dispose() { this.dead = true; this.F = null; dream(0); for (const m of this.green) { m.color.r /= this.dim[0]; m.color.g /= this.dim[1]; m.color.b /= this.dim[2]; } this.green.clear(); if (this.lamps) this.lamps.dispose(); if (this.rooms) this.rooms.dispose(); if (this.stars) try { this.stars.dispose(); } catch (e) {} const K = this.K; this.O.tMoon.value.dispose(); this.none.dispose(); if (this.own) this.own.dispose(); this.lights.geometry.dispose(); this.lights.material.dispose(); if (K.clouds && K.clouds !== K.sky) { K.clouds.geometry.dispose(); if (K.clouds.material.map) K.clouds.material.map.dispose(); K.clouds.material.dispose(); } NIGHT.reset(); }
}
