// SWINGING (tinsel.js): what it looks like. A strong silver-grey cord, three strands twisted together and smooth to the touch; the grab hook on the end of it; the steel ring it catches on when there's nothing else up there; the
// knot in it when somebody's tied up; and glue.
//
//   cordGeo(rings, metres)              one length of it. Where it goes is worked out on the graphics chip, so a rope costs nothing to move: two ends, and how much of it's out
//   ropeMat()                           a rope: uA the middle of the hand, uB the far end, uOut how many metres of it have come out so far, uWave how much it's still wriggling (just shot), uSag how slack it is
//   coilMat()                           round and round somebody: uC their feet, uP how far out they come, all the way round and all the way up (ROUND by HIGH of them), uY from how high to how high, uOut 0 to 1 how much of it's on,
//                                       uYaw the way they face, uGrow how much bigger than that
//   strungGeo(), strungMat()            many short lengths of it at once, strung between two points each
//   hookGeo(), ringGeo(), knotGeo()     the hook points along +z, its eye at nought      glueGeo() a splat of glue, a metre across, lying flat, y up
// All of it's lit as everything else is (three's own metal and cloth), the strands of the cord drawn on it: they're sums, so they're sharp close to and gone before they'd shimmer far off.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { made } from './shelf.js';      // (made beforehand: each of these is taken down off his shelf, and only worked out here if it isn't there)
const TAU = Math.PI * 2, SIDES = 10; export const ROUND = 12, HIGH = 10;

// position: x how far round (0 to 1), y how many metres along, z how far along (0 to 1). (By your hand the rings are close together: that's where you see it bend)
export const cordGeo = (rings, metres, even = false) => made('tinsel', 'cord ' + [rings, metres, +even].join(' '), () => cord(rings, metres, even), cord, rings, metres, even, SIDES);
function cord(rings, metres, even) {
  const P = [], I = []; for (let i = 0; i < rings; i++) { const u = i / (rings - 1), s = even ? u : 0.22 * u + 0.78 * u * u * u; for (let k = 0; k <= SIDES; k++) P.push(k / SIDES, s * metres, even ? u : s); if (i < rings - 1) for (let k = 0; k < SIDES; k++) { const a = i * (SIDES + 1) + k, b = a + SIDES + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; }

const LAY = 34;      // (strands to the metre as it twists)
// (what's the same for every bit of it: from a point on the line and the way the line goes, out to the skin of the cord. A long way off it's drawn a little fatter, so that it's always a clean line; right up by your eyes, a little thinner)
const SKIN = /* glsl */`varying vec3 vCT; varying vec2 vCA; vec3 cP, cN;
void skin( vec3 P, vec3 T, vec3 upish, float s, float fat ) { float far = distance( cameraPosition, P ), a = position.x * 6.2831853; vec3 N = normalize( cross( T, upish ) ), B = cross( N, T ); cN = cos( a ) * N + sin( a ) * B; cP = P + cN * max( fat * clamp( far * 2.2, 0.45, 1.0 ), far * 0.0010 ); vCT = ( viewMatrix * vec4( T, 0.0 ) ).xyz; vCA = vec2( position.x, s ); }`;
const LIE = /* glsl */`{ vec3 T = normalize( vCT ), E = normalize( cross( normal, T ) ); float ph = vCA.x * 3.0 + vCA.y * ${LAY.toFixed(1)}, w = fwidth( ph ), k = 1.0 - smoothstep( 0.22, 0.6, w ), u = fract( ph ) - 0.5, y = ( u * 5.0 - vCA.y * 420.0 ) , fine = k * ( 1.0 - smoothstep( 0.2, 0.6, fwidth( y ) ) );
  vec3 A = normalize( E * 0.80 + T * 0.60 ), F = normalize( T * 0.80 - E * 0.60 ); normal = normalize( normal + A * u * 2.1 * k + F * sin( y * 6.2831853 ) * 0.16 * fine );
  float deep = mix( 0.84, 1.0 - 0.72 * smoothstep( 0.30, 0.5, abs( u ) ), k ); diffuseColor.rgb *= deep * ( 1.0 + 0.10 * sin( y * 6.2831853 ) * fine ) * ( mod( floor( ph ), 3.0 ) < 0.5 ? mix( 0.93, 0.80, k ) : 1.0 ); }`;
function cordMat(name, uniforms, body) {
  const m = new THREE.MeshStandardMaterial({ color: '#c3c9cf', roughness: 0.46, metalness: 0.22 }); m.uniforms = uniforms;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + SKIN + body).replace('#include <beginnormal_vertex>', 'place();\n vec3 objectNormal = cN;').replace('#include <begin_vertex>', 'vec3 transformed = cP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCT; varying vec2 vCA;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + LIE); }; m.customProgramCacheKey = () => 'cord ' + name; return m; }
const v3 = () => ({ value: new THREE.Vector3() }), v2 = () => ({ value: new THREE.Vector2() });

export const ropeMat = () => cordMat('rope', { uT: { value: 0 }, uA: v3(), uB: v3(), uOut: { value: 0 }, uWave: { value: 0 }, uSag: { value: 0 } }, /* glsl */`uniform vec3 uA, uB; uniform float uT, uOut, uWave, uSag;
  vec3 at( float s, float L, vec3 N, vec3 B ) { float u = s / L; return mix( uA, uB, u ) - vec3( 0.0, 1.0, 0.0 ) * uSag * 4.0 * u * ( 1.0 - u ) + uWave * min( 1.0, s * 0.4 ) * min( 1.0, ( L - s ) * 0.8 ) * ( N * sin( s * 1.7 - uT * 38.0 ) + B * cos( s * 1.35 - uT * 31.0 ) ); }
  void place() { vec3 D = uB - uA; float L = max( 0.05, length( D ) ), s = min( position.y, min( L, uOut ) ); vec3 T = D / L, up = abs( T.y ) > 0.94 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), N = normalize( cross( T, up ) ), B = cross( N, T ), P = at( s, L, N, B );
    if ( uSag + uWave > 0.001 ) T = normalize( at( min( L, s + 0.08 ), L, N, B ) - at( max( 0.0, s - 0.08 ), L, N, B ) + T * 1e-4 ); skin( P, T, up, s, 0.0105 ); }`);

export const coilMat = () => cordMat('coil', { uC: v3(), uP: { value: new Float32Array(ROUND * HIGH).fill(0.3) }, uY: v2(), uOut: { value: 0 }, uYaw: { value: 0 }, uLean: v2(), uTurns: { value: 11 }, uGrow: { value: 0 }, uLong: { value: 20 } }, /* glsl */`uniform vec3 uC; uniform vec2 uY, uLean; uniform float uP[ ${ROUND * HIGH} ]; uniform float uOut, uYaw, uTurns, uGrow, uLong;
  float outby( float a, float h ) { float x = fract( a / 6.2831853 ) * ${ROUND}.0, y = clamp( h, 0.0, 0.9999 ) * ${HIGH - 1}.0; int i = int( x ) % ${ROUND}, j = ( i + 1 ) % ${ROUND}, k = int( y ); float fx = fract( x ), fy = fract( y ); return mix( mix( uP[ k * ${ROUND} + i ], uP[ k * ${ROUND} + j ], fx ), mix( uP[ ( k + 1 ) * ${ROUND} + i ], uP[ ( k + 1 ) * ${ROUND} + j ], fx ), fy ); }
  vec3 at( float f ) { float w = sin( f * 71.0 ) * 0.16 + sin( f * 43.0 + 1.3 ) * 0.12, a = f * uTurns * 6.2831853, h = clamp( f + w / uTurns, 0.0, 1.0 ), r = outby( a, h ) + uGrow, y = mix( uY.x, uY.y, h ), b = a + uYaw; return uC + vec3( sin( b ) * r + uLean.x * y, y, cos( b ) * r + uLean.y * y ); }
  void place() { float f = min( position.z, uOut ), e = 0.0016; skin( at( f ), normalize( at( f + e ) - at( f - e ) ), vec3( 0.0, 1.0, 0.0 ), f * uLong, 0.0125 ); }`);

// short lengths of it strung from one place to another, many at once (one drawing): round a room, or a car. Each has its own two ends (iA, iB: iA.w how much of it's out, iB.w how far it droops)
export const strungGeo = (room = 160) => { const b = cordGeo(9, 1, true), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); for (const k of ['iA', 'iB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
export const strungMat = () => cordMat('strung', {}, /* glsl */`attribute vec4 iA, iB; vec3 at( float u ) { return mix( iA.xyz, iB.xyz, u ) - vec3( 0.0, iB.w * 4.0 * u * ( 1.0 - u ), 0.0 ); }
  void place() { float u = min( position.z, iA.w ); vec3 T = normalize( at( u + 0.02 ) - at( u - 0.02 ) + 1e-5 ); skin( at( u ), T, abs( T.y ) > 0.94 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), u * distance( iA.xyz, iB.xyz ), iA.w > 0.0 ? 0.0115 : 0.0 ); if ( iA.w <= 0.0 ) cP = iA.xyz; }`);

// ---------------------------------------------------------------- the grab hook: four claws round a shank, an eye at the back of it for the cord
const flat = (g) => { for (const k of ['uv', 'uv1', 'tangent']) if (g.attributes[k]) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; };
// a claw: a square bar that bends out, forward and back in to a point
function claw(a) { const pts = [[0, 0.055], [0.022, 0.085], [0.052, 0.108], [0.074, 0.098], [0.083, 0.068], [0.079, 0.040]].map(([r, z]) => new THREE.Vector3(r, 0, z)), c = new THREE.CatmullRomCurve3(pts), n = 22, P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), d = c.getTangent(t), s = new THREE.Vector3(-d.z, 0, d.x), w = 0.0082 * (t < 0.72 ? 1 - t * 0.25 : (1 - t) / 0.28 * 0.82 + 0.02); for (let k = 0; k < 8; k++) { const b = k / 8 * TAU, x = Math.cos(b), y = Math.sin(b), q = Math.pow(Math.abs(x), 6) + Math.pow(Math.abs(y), 6), m = w * Math.pow(q, -1 / 6); P.push(p.x + s.x * x * m, y * m * 0.8, p.z + s.z * x * m); } if (i < n) for (let k = 0; k < 8; k++) { const o = i * 8 + k, e = i * 8 + (k + 1) % 8; I.push(o, o + 8, e, e, o + 8, e + 8); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.rotateZ(a); return g; }
export const hookGeo = () => made('tinsel', 'hook', hook, claw, flat);
function hook() { const G = [], turn = (L, n = 22) => new THREE.LatheGeometry(L.map(p => new THREE.Vector2(...p)), n).rotateX(Math.PI / 2); G.push(turn([[0.0001, 0.014], [0.0085, 0.016], [0.0095, 0.022], [0.0085, 0.028], [0.0085, 0.05], [0.0135, 0.054], [0.0145, 0.06], [0.0145, 0.072], [0.0125, 0.078], [0.0075, 0.086], [0.0001, 0.092]])); G.push(new THREE.TorusGeometry(0.0125, 0.0042, 10, 22).rotateY(Math.PI / 2).translate(0, 0, 0.003)); for (let i = 0; i < 4; i++) G.push(claw(i * Math.PI / 2 + 0.4)); const g = mergeGeometries(G.map(flat), false); g.computeBoundingSphere(); return g; }
// a round steel ring hung in the sky, with a flat band to it
export const ringGeo = () => made('tinsel', 'ring', ring);
function ring() { const g = new THREE.LatheGeometry([[0.93, -0.05], [0.94, -0.062], [1.0, -0.062], [1.012, -0.05], [1.012, 0.05], [1.0, 0.062], [0.94, 0.062], [0.93, 0.05], [0.93, -0.05]].map(p => new THREE.Vector2(...p)), 56).rotateX(Math.PI / 2); g.deleteAttribute('uv'); g.computeBoundingSphere(); return g; }
// the knot on their front: the cord round itself twice and its two ends hanging. (No bow)
export const knotGeo = () => made('tinsel', 'knot', knot, flat);
function knot() { const G = [new THREE.TorusKnotGeometry(0.021, 0.0125, 90, 10, 2, 3).scale(1.15, 1, 0.8)]; for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.012 * s, -0.012, 0.012], [0.034 * s, -0.045, 0.022], [0.042 * s, -0.10, 0.008], [0.050 * s, -0.150 - 0.02 * s, 0.006]].map(p => new THREE.Vector3(...p))); G.push(new THREE.TubeGeometry(c, 18, 0.0115, 9), new THREE.CylinderGeometry(0.0145, 0.0135, 0.02, 12).translate(0.050 * s, -0.152 - 0.02 * s, 0.006)); } const g = mergeGeometries(G.map(flat), false); g.computeBoundingSphere(); return g; }
// a splat of glue: thick in the middle, fat round-ended fingers, and a few drops of its own
export const glueGeo = () => made('tinsel', 'glue', glue, flat);
function glue() {
  // (how far out it comes each way: the middle, and each finger's a round-ended bar from there, run together)
  const FING = [[0.35, 0.41, 0.075], [1.25, 0.33, 0.06], [1.95, 0.45, 0.055], [2.75, 0.35, 0.085], [3.6, 0.47, 0.06], [4.35, 0.36, 0.07], [5.05, 0.44, 0.05], [5.75, 0.34, 0.075]], bar = (d, l, w) => { d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); const o = l * Math.sin(d); if (d > 1.5) return 0; return o < w ? l * Math.cos(d) + Math.sqrt(w * w - o * o) : w / Math.sin(d); }, edge = (a) => { let p = Math.pow(0.27 + 0.02 * Math.sin(a * 3 + 1), 9); for (const [at, l, w] of FING) p += Math.pow(bar(a - at, l, w), 9); return Math.pow(p, 1 / 9); };
  const N = 144, M = 12, P = [0, 0.045, 0], I = [], high = (q, a) => (0.045 - 0.017 * q * q + 0.012 * Math.sin(a * 3 + 2) * q * (1 - q)) * Math.sqrt(Math.max(0, 1 - Math.pow(q, 6)));
  for (let j = 1; j <= M; j++) { const q = Math.pow(j / M, 0.72); for (let i = 0; i < N; i++) { const a = i / N * TAU, r = edge(a) * q; P.push(Math.cos(a) * r, high(q, a) + (j < M ? 0 : -0.004), Math.sin(a) * r); } } for (let i = 0; i < N; i++) I.push(0, 1 + (i + 1) % N, 1 + i); for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const a = 1 + j * N + i, b = 1 + j * N + (i + 1) % N; I.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const G = [flat(g)]; for (const [a, r, s] of [[0.42, 0.58, 0.035], [1.6, 0.46, 0.022], [2.02, 0.60, 0.028], [3.15, 0.50, 0.034], [4.0, 0.52, 0.02], [5.4, 0.50, 0.026]]) G.push(flat(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2).scale(s, 0.02, s).translate(Math.cos(a) * r, 0, Math.sin(a) * r))); const o = mergeGeometries(G, false); o.computeBoundingSphere(); return o; }
export const steelMat = () => new THREE.MeshStandardMaterial({ color: '#9aa2aa', roughness: 0.3, metalness: 0.85 });
export const glueMat = () => new THREE.MeshPhysicalMaterial({ color: '#efe9d2', roughness: 0.16, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.08 });
