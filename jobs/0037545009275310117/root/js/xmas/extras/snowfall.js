// FALLING SNOW, in one drawing: flakes that fall, sway and come round again all in the shader (nobody counts them), in a box that goes where you go. Close to, each one's a proper
// six-pointed flake; none of it's ever right in your eyes. The snow globe has it indoors (globe.js) and the wood behind the coats out of doors (wood_look.js).
//   const F = snowfall({ n: how many, wide, high: the box in metres, big: 1, indoors: true (starts at the ceiling and comes down) })
//   F.mesh, F.U { uT time, uK how much (0..1), uAge seconds since it began, uGust, uAt (the middle of the floor of the box) }
import * as THREE from 'three';
const QUAD = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
const VERT = `
  attribute vec4 iS; uniform vec3 uAt, uBox; uniform float uT, uK, uAge, uGust; varying vec2 vU; varying vec3 vK;
  #include <common>
  float h1( float n ) { return fract( sin( n * 91.3458 ) * 47453.5453 ); }
  void main() {
    float n = iS.w, a = h1( n + 0.13 ), b = h1( n + 0.71 ), H = uBox.y; vec2 W = vec2( uBox.x ); vec3 p; p.y = H * ( 1.0 - fract( iS.y + uT * ( 0.40 + 0.38 * a ) / H ) );
    p.xz = iS.xz * W + vec2( sin( uT * ( 0.6 + a ) + b * 40.0 ), cos( uT * ( 0.5 + b ) + a * 31.0 ) ) * ( 0.16 + 0.2 * b + 0.5 * uGust * a ) + vec2( 0.11, 0.05 ) * uT;
    p.xz = mod( p.xz - uAt.xz + 0.5 * W, W ) - 0.5 * W; float r = length( p.xz ); vec4 m = viewMatrix * vec4( p + uAt, 1.0 ); float d = - m.z;
    // (it thins out at the edges, and near your eyes)
    float on = smoothstep( n, n + 0.06, uK * 1.06 ) * smoothstep( 0.0, 0.5, p.y - ( H - 2.1 - uAge * 1.2 ) ) * ( 1.0 - smoothstep( 0.40 * W.x, 0.5 * W.x, r ) ) * smoothstep( 0.0, 0.25, p.y ) * smoothstep( 0.22, 0.5, d );
    float s = mix( 0.016, 0.032, b * b ) * uBox.z * on, was = s; s = max( s, d * 0.0062 * on ); float t = uT * ( a - 0.5 ) * 2.4 + b * 6.28; m.xy += mat2( cos( t ), sin( t ), - sin( t ), cos( t ) ) * position.xy * s;
    vU = position.xy * 2.0; vK = vec3( 1.0 - smoothstep( 0.9, 2.0, d ), clamp( was / max( s, 1e-5 ), 0.0, 1.0 ), b ); gl_Position = projectionMatrix * m; if ( on < 0.01 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
  }`;
// (one flake: vK.x how near you are, so how much of a star it is; vK.y how much of the square it fills)
export const FLAKE = `
  varying vec2 vU; varying vec3 vK;
  void main() {
    float r = length( vU ), dot1 = 1.0 - smoothstep( 0.35, 1.0, r ), t = atan( vU.y, vU.x ), k = abs( cos( t * 3.0 ) ), arm = ( 1.0 - smoothstep( 0.0, 0.14, abs( sin( t * 3.0 ) ) * r * 0.42 ) ) * ( 1.0 - smoothstep( 0.86, 0.98, r ) );
    float twig = ( 1.0 - smoothstep( 0.05, 0.12, abs( r - 0.62 - 0.40 * ( 1.0 - k ) ) ) ) * smoothstep( 0.80, 0.93, k ), six = max( max( arm, twig ), 1.0 - smoothstep( 0.16, 0.30, r ) );
    float a = mix( dot1, max( six, 0.16 * dot1 ), vK.x ) * mix( 0.45, 0.96, vK.y ); if ( a < 0.02 ) discard; gl_FragColor = vec4( mix( vec3( 0.62, 0.74, 0.92 ), vec3( 1.0 ), smoothstep( 0.1, 0.6, a ) ), a );
    #include <colorspace_fragment>
  }`;
// (one drawing of a lot of little squares: parts [[name, numbers four to a square, changes?], ...])
export function squares(parts, n) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, a, dyn] of parts) { const b = new THREE.InstancedBufferAttribute(a, 4); if (dyn) b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.instanceCount = n; return g; }
export function plain(m, order) { m.frustumCulled = false; m.raycast = () => {}; m.userData.live = true; m.castShadow = m.receiveShadow = false; m.renderOrder = order; return m; }
export function snowfall({ n, wide, high, big = 1, indoors = false }) {
  const S = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) S[i] = i % 4 === 3 ? (i >> 2) / n : Math.random();
  const U = { uT: { value: 0 }, uK: { value: indoors ? 0 : 1 }, uAge: { value: indoors ? 0 : 99 }, uGust: { value: 0 }, uAt: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(wide, high, big) } };
  const mesh = plain(new THREE.Mesh(squares([['iS', S]], n), new THREE.ShaderMaterial({ name: 'snowing', uniforms: U, vertexShader: VERT, fragmentShader: FLAKE, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true })), 7); return { mesh, U };
}
