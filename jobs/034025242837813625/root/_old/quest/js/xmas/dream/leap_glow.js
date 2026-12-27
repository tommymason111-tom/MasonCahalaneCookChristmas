// THE LEAP'S LIGHTS (the dream: leap_set.js): everything that shines on the ramp and at the beach party, with no real lights: bright shapes and soft glows drawn over the top, and
// all their moving done by the graphics chip from the clock, so a hundred bulbs running round an arch cost this file nothing a picture.
//   shineMat(U)    chevrons, tubes, bulbs, searchlights and lasers (leap_shape.js Shine): one drawing for the ramp's, one for the beach's
//   Bits           soft glows round the bulbs, flames, sparks and confetti: one drawing
//   Fireworks      a dozen shells at once, each with its trails: one points drawing
// Nothing blinks quicker than about twice a second, and nothing fills the view: it's looked at in a headset.
import * as THREE from 'three';
// how a shining thing is lit
export const HOW = { still: 0, run: 1, twinkle: 2, search: 3, laser: 4, beat: 5, wave: 6 };
//   run      a bright patch going along it (when: metres or turns along; one patch every one of them)
//   twinkle  comes and goes softly, each in its own time
//   search   a searchlight from this spot, slowly sweeping the sky (when: which one; u -1..1 across it, w 0..1 along it)
//   laser    a thin one, fanning out over the sand from the stage (uAhead: which way it faces)
//   beat     with the music's beat
//   wave     rings running out across the target (when: how far from its middle, 0 to 1)
export const uniforms = () => ({ uT: { value: 0 }, uUp: { value: 1 }, uParty: { value: 0 }, uHit: { value: 99 }, uRise: { value: 99 }, uJet: { value: 0 }, uFire: { value: 1 }, uAhead: { value: new THREE.Vector2(0, -1) } });
const BLEND = { transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

const SHINE_V = `
  attribute vec4 gCol, gHow; uniform float uT, uParty, uHit; uniform vec2 uAhead; varying vec3 vC; varying float vA; varying vec3 vB;
  #include <common>
  float hash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
  void main() {
    vec4 at = modelMatrix * vec4( position, 1.0 ); float k = floor( gHow.x + 0.5 ), w = gHow.y, on = 1.0; vB = vec3( 0.0 );
    if ( k == 1.0 ) { float q = fract( w - uT * ( 0.55 + 0.25 * uParty ) ); on = 0.52 + 0.74 * smoothstep( 0.62, 0.97, q ) * ( 1.0 - smoothstep( 0.97, 1.0, q ) ); }
    else if ( k == 2.0 ) { on = 0.62 + 0.42 * sin( uT * ( 1.6 + 2.4 * hash( w ) ) + w * 7.0 ); }
    else if ( k == 5.0 ) { float q = fract( uT * 1.0 + w ); on = 0.45 + 0.75 * exp( - q * 3.2 ); }
    else if ( k == 6.0 ) { float q = fract( w - uT * 0.5 ), h = uHit < 4.0 ? exp( - pow( ( w * 1.3 - uHit * 1.6 + 0.2 ) * 4.0, 2.0 ) ) * 1.2 : 0.0; on = 0.66 + 0.36 * smoothstep( 0.55, 1.0, q ) + h; }
    vec3 c = gCol.rgb * on; float add = gCol.a;
    if ( k == 3.0 || k == 4.0 ) {
      float laser = k - 3.0, h = hash( w + 0.7 ), sw = sin( uT * mix( 0.16 + 0.1 * h, 0.34 + 0.2 * h, laser ) + w * 1.9 );
      // (searchlights lean out from where they stand; lasers fan up and out over the sand, well over everybody's heads)
      float a = mix( w * 2.4 + sw * 0.9, w * 0.23 + sw * 0.42, laser ), e = mix( 0.30 + 0.16 * sin( uT * 0.21 + w * 3.1 ), 0.0, laser ); vec3 d = normalize( vec3( sin( a ) * e, 1.0, cos( a ) * e ) );
      if ( laser > 0.5 ) { a += atan( uAhead.x, uAhead.y ); d = normalize( vec3( sin( a ), 0.42 + 0.22 * sin( uT * 0.27 + w * 2.3 ), cos( a ) ) ); }
      float L = mix( 85.0, 80.0, laser ), wide = mix( 0.55 + gHow.w * 4.2, 0.10 + gHow.w * 0.22, laser ); vec3 p = at.xyz + d * L * gHow.w, side = cross( d, normalize( p - cameraPosition ) ); float sl = length( side ); at.xyz = p + side / max( sl, 0.05 ) * gHow.z * wide;
      vB = vec3( gHow.z, gHow.w, 1.0 ); float beyond = smoothstep( 0.02, 0.35, sl ); c = gCol.rgb * mix( 0.30, 0.95, laser ) * ( 0.75 + 0.35 * uParty ) * beyond;
    }
    vC = c; vA = add; gl_Position = projectionMatrix * viewMatrix * at;
  }`;
const SHINE_F = `
  varying vec3 vC; varying float vA; varying vec3 vB;
  void main() {
    float a = 1.0; vec3 c = vC; if ( vB.z > 0.5 ) { a = 1.0 - abs( vB.x ); a = a * a * ( 1.0 - vB.y ) * ( 1.0 - 0.5 * vB.y ); }
    else c += max( vec3( 0.0 ), c - 0.8 ).gbr * 0.35 + max( 0.0, max( c.r, max( c.g, c.b ) ) - 0.85 ) * 0.55;      // (the brightest go white in the middle)
    gl_FragColor = vec4( c, 1.0 );
    #include <colorspace_fragment>
    gl_FragColor = vec4( gl_FragColor.rgb * a, a * ( 1.0 - vA ) );
  }`;
export const shineMat = (U) => new THREE.ShaderMaterial({ name: 'leap shine', uniforms: U, vertexShader: SHINE_V, fragmentShader: SHINE_F, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, ...BLEND });

// ---------------------------------------------------------------- glows, flames, sparks, confetti
// iAt: where, how big. iHue: its colour (0..1), and what it is: 0 a glow, 1 a flame that's always lit, 2 one of the lip's jets, 3 a spark as the ramp comes up, 4 confetti when you land, 5 the ring of fire
// iHow: its own number (0..1), how high it goes (flames) or how it's lit (glows: 0 steady, 1 twinkling, 2 the beat), and which way it's thrown (x, z)
export const BIT = { glow: 0, flame: 1, jet: 2, spark: 3, confetti: 4, ring: 5 };
const BITS_V = `
  attribute vec4 iAt, iHue, iHow; uniform float uT, uUp, uParty, uHit, uRise, uJet, uFire; varying vec2 vU; varying vec4 vC; varying float vK;
  #include <common>
  float hash( float n ) { return fract( sin( n * 91.3458 ) * 47453.5453 ); }
  void main() {
    float k = floor( iHue.w + 0.5 ), n = iHow.x, a = 1.0, add = 1.0, size = iAt.w, turn = 0.0; vec2 q = position.xy; vec3 p = vec3( iAt.x, iAt.y * uUp, iAt.z ), c = iHue.rgb; vK = k;
    if ( k < 0.5 ) { a = iHow.y < 0.5 ? 0.8 : iHow.y < 1.5 ? 0.55 + 0.4 * sin( uT * ( 1.6 + 2.4 * n ) + n * 40.0 ) : 0.35 + 0.6 * exp( - fract( uT + n ) * 3.2 ); }
    else if ( k < 2.5 || k > 4.5 ) { float on = k < 1.5 ? 1.0 : k > 4.5 ? uFire : uJet, f = fract( uT * ( k > 1.5 && k < 2.5 ? 1.5 : 1.15 ) + n ), r = hash( floor( uT * ( k > 1.5 && k < 2.5 ? 1.5 : 1.15 ) + n ) + n * 7.0 );
      vec3 w = vec3( sin( uT * 3.1 + n * 31.0 ), 0.0, cos( uT * 2.7 + n * 17.0 ) ) * 0.12 * f * iHow.y; p += vec3( iHow.z, 0.0, iHow.w ) * f * iHow.y * 0.5 + vec3( ( r - 0.5 ) * size * 0.5, iHow.y * f * ( 0.75 + 0.5 * r ), ( hash( r ) - 0.5 ) * size * 0.5 ) * mix( 0.6, 1.0, on ) + w;
      size *= ( 0.45 + 1.1 * f ) * ( 1.0 - 0.75 * f * f ) * on; c = mix( vec3( 1.0, 0.80, 0.36 ), mix( vec3( 1.0, 0.36, 0.05 ), vec3( 0.75, 0.08, 0.02 ), smoothstep( 0.5, 1.0, f ) ), smoothstep( 0.05, 0.55, f ) ); a = smoothstep( 0.0, 0.12, f ) * ( 1.0 - f ) * on; add = 0.22; if ( on < 0.02 ) size = 0.0; }
    else if ( k < 3.5 ) { float t = uRise - n * 1.6, life = 0.7 + 0.6 * hash( n + 3.0 ); if ( t < 0.0 || t > life ) size = 0.0; else { p += vec3( iHow.z, 0.0, iHow.w ) * t; p.y += iHow.y * t - 4.9 * t * t; size *= 1.0 - t / life; a = 1.3; c = mix( vec3( 1.0, 0.9, 0.6 ), vec3( 1.0, 0.45, 0.1 ), t / life ); } }
    else { float t = uHit - n * 0.35, life = 5.0 + 2.0 * hash( n + 5.0 ); if ( t < 0.0 || t > life ) size = 0.0; else { float s = ( 1.0 - exp( - 2.1 * t ) ) / 2.1, h = iHow.y * s - 1.15 * ( t - s ); p += vec3( iHow.z, 0.0, iHow.w ) * s + vec3( sin( t * 2.3 + n * 40.0 ), 0.0, cos( t * 1.9 + n * 23.0 ) ) * 0.35 * min( 1.0, t ); p.y = max( iAt.y - 0.55, iAt.y + h ); turn = t * ( 3.0 + 5.0 * n ) * ( p.y > iAt.y - 0.5 ? 1.0 : 0.0 ); q.y *= 0.25 + 0.75 * abs( cos( t * ( 5.0 + 4.0 * hash( n ) ) ) ); size *= 1.0 - smoothstep( life - 0.8, life, t ); add = 0.0; } }
    vec4 m = viewMatrix * modelMatrix * vec4( p, 1.0 ); float C = cos( turn ), S = sin( turn ); if ( k < 0.5 ) size = max( size, - m.z * 0.004 ); m.xy += vec2( q.x * C - q.y * S, q.x * S + q.y * C ) * size;
    vU = position.xy * 2.0; vC = vec4( c, a ); vK = add < 0.01 ? - 1.0 : add; gl_Position = projectionMatrix * m;
  }`;
const BITS_F = `
  varying vec2 vU; varying vec4 vC; varying float vK;
  void main() {
    float a = vC.a, add = vK; if ( vK < 0.0 ) add = 0.0; else { float d = 1.0 - min( 1.0, length( vU ) ); a *= d * d * ( vK > 0.9 ? 1.0 : 1.6 ); }
    if ( a < 0.004 ) discard; a = min( a, 1.0 ); gl_FragColor = vec4( vC.rgb, 1.0 );
    #include <colorspace_fragment>
    gl_FragColor = vec4( gl_FragColor.rgb * a, a * ( 1.0 - add ) );
  }`;
export class Bits {
  constructor() { this.a = []; this.h = []; this.w = []; }
  add(x, y, z, size, col, kind = 0, n = 0, up = 0, dx = 0, dz = 0) { this.a.push(x, y, z, size); this.h.push(col[0], col[1], col[2], kind); this.w.push(n, up, dx, dz); return this; }
  get n() { return this.a.length / 4; }
  mesh(U, name) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, L] of [['iAt', this.a], ['iHue', this.h], ['iHow', this.w]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(L), 4)); g.instanceCount = this.n; g.name = name; this.a = this.h = this.w = null;
    return new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'leap bits', uniforms: U, vertexShader: BITS_V, fragmentShader: BITS_F, side: THREE.DoubleSide, ...BLEND })); }
}

// ---------------------------------------------------------------- fireworks: SHELLS at a time, SPARKS to each, every spark with a trail of TAIL behind it
const SHELLS = 14, SPARKS = 64, TAIL = 4;
const FIRE_V = `
  attribute vec4 fHow; uniform vec4 uAt[ ${SHELLS} ], uHue[ ${SHELLS} ]; uniform float uT, uTall; varying vec4 vC;
  #include <common>
  float hash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
  void main() {
    int i = int( fHow.x + 0.5 ); vec4 A = uAt[ i ], H = uHue[ i ]; float t = uT - A.w, lag = fHow.y, sz = 0.0; vec3 p = A.xyz, c = H.rgb; float a = 0.0, kind = floor( H.w ), big = 8.0 + 10.0 * fract( H.w );
    if ( t > - 1.3 && t < 0.0 ) { float r = 1.0 + ( t - fHow.z * 0.35 - lag * 0.02 ) / 1.3; if ( r > 0.0 ) { p = A.xyz - vec3( 0.0, ( 1.0 - r ) * ( 1.0 - r ) * ( A.y + 1.0 ), 0.0 ); p.x += sin( r * 9.0 + float( i ) ) * 0.25; a = ( 1.0 - fHow.z ) * 0.9; c = vec3( 1.0, 0.72, 0.36 ); sz = 0.6; } }
    else if ( t >= 0.0 && t < 2.6 ) { float q = max( 0.0, t - lag * 0.055 * ( 1.0 + t ) ), s = 1.0 - exp( - 2.6 * q ); vec3 d = position; if ( kind == 1.0 ) d = normalize( vec3( d.x, d.y * 0.18, d.z ) ); if ( kind == 2.0 ) d.y = abs( d.y ) * 0.6 + 0.35; p += d * big * s * ( kind == 1.0 ? 1.0 : 0.72 + 0.28 * fHow.z ); p.y -= ( kind == 2.0 ? 3.6 : 1.7 ) * q * q * 0.9;
      a = ( 1.0 - smoothstep( 1.0, 2.6, t + lag * 0.12 ) ) * ( 1.0 - lag * 0.21 ); if ( fHow.z > 0.55 && t > 1.0 ) a *= 0.6 + 0.4 * sin( uT * 9.0 + fHow.w * 40.0 ); c = mix( vec3( 1.0 ), c, smoothstep( 0.0, 0.35, t ) ); if ( fHow.w > 0.72 ) c = mix( c, H.gbr, 0.55 ); sz = 1.05 - lag * 0.17; }
    vec4 m = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * m; if ( a <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); gl_PointSize = clamp( sz * uTall * projectionMatrix[ 1 ][ 1 ] / max( 1.0, - m.z ), 1.5, 40.0 ); vC = vec4( c, a );
  }`;
const FIRE_F = `
  varying vec4 vC;
  void main() { float d = 1.0 - min( 1.0, length( gl_PointCoord - 0.5 ) * 2.0 ), a = d * d * vC.a; if ( a < 0.01 ) discard; gl_FragColor = vec4( vC.rgb + d * d * d * 0.35, 1.0 );
    #include <colorspace_fragment>
    a = min( 1.0, a * 1.7 ); gl_FragColor = vec4( gl_FragColor.rgb * a, a * 0.8 ); }`;      // (they cover the sky a little: against a pink one, light on its own would only come out white)
const HUES = [[1.0, 0.03, 0.02], [0.02, 0.75, 0.08], [1.0, 0.55, 0.02], [0.03, 0.18, 1.0], [1.0, 0.04, 0.45], [1.0, 0.95, 0.75], [0.35, 0.04, 1.0], [0.0, 0.70, 0.65]];
export class Fireworks {
  constructor(clock) {
    const N = SHELLS * SPARKS * TAIL, P = new Float32Array(N * 3), H = new Float32Array(N * 4); let k = 0;
    for (let i = 0; i < SHELLS; i++) for (let j = 0; j < SPARKS; j++) { const y = 1 - 2 * (j + 0.5) / SPARKS, r = Math.sqrt(1 - y * y), a = j * 2.39996 + i, u = (j * 0.618034 + i * 0.13) % 1, w = (j * 0.7548777 + i * 0.31) % 1; for (let q = 0; q < TAIL; q++) { P[k * 3] = Math.cos(a) * r; P[k * 3 + 1] = y; P[k * 3 + 2] = Math.sin(a) * r; H[k * 4] = i; H[k * 4 + 1] = q; H[k * 4 + 2] = u; H[k * 4 + 3] = w; k++; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('fHow', new THREE.BufferAttribute(H, 4)); g.name = 'leap fireworks';
    this.at = Array.from({ length: SHELLS }, () => new THREE.Vector4(0, 0, 0, -99)); this.hue = Array.from({ length: SHELLS }, () => new THREE.Vector4()); this.i = 0; this.c = -1; this.tall = { value: 720 }; this.clock = clock; this.last = -99;
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ name: 'leap fireworks', uniforms: { uAt: { value: this.at }, uHue: { value: this.hue }, uT: clock, uTall: this.tall }, vertexShader: FIRE_V, fragmentShader: FIRE_F, ...BLEND })); this.mesh.frustumCulled = false;
  }
  // one up from below (x, y, z) to burst there in a second or so (soon: how long, 0 to 1.3). kind: 0 a ball, 1 a flat ring, 2 a willow; big 0 to 1. It never puts out one that's still going
  up(x, y, z, kind = 0, big = 0.5, soon = 1.3) { const t = this.clock.value; for (let n = 0; n < SHELLS; n++) { const i = this.i = (this.i + 1) % SHELLS; if (this.at[i].w > t - 2.6) continue; let c; do c = Math.floor(Math.random() * HUES.length); while (c === this.c); this.c = c; this.at[i].set(x, y, z, t + soon); this.hue[i].set(...HUES[c], kind + Math.min(0.99, big)); this.last = Math.max(this.last, t + soon + 2.6); return true; } return false; }
  update() { this.mesh.visible = this.clock.value < this.last; }
  clear() { for (const a of this.at) a.w = -99; this.last = -99; this.mesh.visible = false; }
}
