// WHAT THE TINSEL LOOKS LIKE: thousands of thin foil strands stood out all round a core, each with its own glint as it turns. Silver, with bottle green through it.
//
//   tinselGeo(strands, rings, metres)   one length of it. Where it goes is worked out on the graphics chip, so a rope costs nothing to move: two ends and how much of it's out
//   ropeMat()                           a rope: uA the hand, uB the far end, uOut how many metres of it have come out so far, uWave how much it's still wriggling (just shot), uSag how slack it is
//   coilMat()                           round and round somebody: uC their feet, uR how far out (x across, y through), uY from how high to how high, uOut 0 to 1 how much of it's on, uYaw the way they face
//   swagGeo(), swagMat()                a short length hung between two points, many at once (one drawing): a room, a car, a hammock. Each has its own two ends (iA, iB: iB.w how far it droops)
//   bowGeo()                            a big bow, stuck out along +z      baubleGeo(), baubleTex()  the bauble with a zigzag that the high ropes hang from: his badge
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const TAU = Math.PI * 2, seeded = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// position: x 0 the root of a strand, 1 its tip (or, in the core, how far round); y which side of it; z 0 a strand, 1 the core. lie: x how many metres along, y how far along (0 to 1), z the way out, w its own number
export function tinselGeo(strands, rings, metres, even = false) {
  const n = strands * 3 + rings * 6, P = new Float32Array(n * 3), L = new Float32Array(n * 4), I = [], R = seeded(strands); let o = 0; const put = (x, y, z, s, f, a, w) => { P.set([x, y, z], o * 3); L.set([s, f, a, w], o * 4); return o++; };
  for (let i = 0; i < strands; i++) { const u = (i + R() * 0.8) / strands, s = even ? u * metres : metres * (0.3 * u + 0.7 * u * u * u), a = i * 2.39996 + R(), w = R(); const p = put(0, -1, 0, s, u, a, w), q = put(0, 1, 0, s, u, a, w), t = put(1, 0, 0, s, u, a, w); I.push(p, q, t); }
  for (let i = 0; i < rings; i++) { const u = i / (rings - 1), s = even ? u * metres : metres * (0.3 * u + 0.7 * u * u * u); for (let k = 0; k < 6; k++) { const q = put(k / 6, 0, 1, s, u, k / 6 * TAU, (k * 0.37 + i * 0.61) % 1); if (i < rings - 1) { const r = i * 6 + strands * 3, j = (k + 1) % 6; I.push(r + k, r + j, r + 6 + k, r + j, r + 6 + j, r + 6 + k); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('lie', new THREE.BufferAttribute(L, 4)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; }

// (what's the same for all of it: from a point on the line, the way the line goes, and a strand's own numbers, to where its corner is and how it shines)
const COMMON = `
uniform float uT; varying float vGlint; varying float vW; varying float vTip;
void strand( vec3 P, vec3 T, vec3 upish, float len, float thin, float a, float w ) {
  vec3 N = normalize( cross( T, upish ) ), B = cross( N, T ), eye = cameraPosition - P; float far = length( eye ); eye /= max( far, 1e-3 );
  vTip = position.x; vW = w; vec3 q, n;
  if ( position.z > 0.5 ) { vec3 o = cos( a ) * N + sin( a ) * B; q = P + o * thin * max( 1.0, far * 0.09 ); n = o; vTip = 0.0; }
  else { float b = a + 0.22 * sin( uT * 2.6 + w * 40.0 ); vec3 o = normalize( cos( b ) * N + sin( b ) * B + T * ( fract( w * 7.3 ) - 0.5 ) * 1.5 ); q = P + o * len * ( 0.62 + 0.55 * fract( w * 13.7 ) ) * position.x;
    vec3 side = normalize( cross( o, eye ) + 1e-4 ); q += side * position.y * max( 0.0026, far * 0.00085 ); float r = w * 50.0 + uT * ( 0.6 + fract( w * 3.1 ) ); n = normalize( cross( o, normalize( vec3( sin( r ), cos( r * 1.3 ), sin( r * 0.7 + 2.0 ) ) ) ) + 1e-4 ); }
  vec3 h = normalize( eye + normalize( vec3( 0.45, 0.8, 0.35 ) ) ); float g = abs( dot( n, h ) ); vGlint = 0.30 + 0.45 * g + 2.6 * pow( g, 26.0 ); gl_Position = projectionMatrix * viewMatrix * vec4( q, 1.0 ); }`;
const FRAG = `varying float vGlint; varying float vW; varying float vTip; uniform float uDim;
void main() { float k = fract( vW * 23.0 ); vec3 c = k < 0.60 ? vec3( 0.74, 0.80, 0.82 ) : k < 0.92 ? vec3( 0.045, 0.30, 0.15 ) : vec3( 0.80, 0.42, 0.18 ); gl_FragColor = vec4( c * vGlint * uDim, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const V4 = (n = 4) => (n === 2 ? new THREE.Vector2() : new THREE.Vector3());
const mat = (uniforms, body, attrs = '') => new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uDim: { value: 1 }, ...uniforms }, side: THREE.DoubleSide, vertexShader: `attribute vec4 lie; ${attrs}\n${COMMON}\n${body}`, fragmentShader: FRAG });

export const ropeMat = () => mat({ uA: { value: V4() }, uB: { value: V4() }, uOut: { value: 0 }, uWave: { value: 0 }, uSag: { value: 0 } }, `uniform vec3 uA, uB; uniform float uOut, uWave, uSag;
  vec3 at( float s, float L, vec3 T, vec3 N, vec3 B ) { float u = s / L; return mix( uA, uB, u ) - vec3( 0.0, 1.0, 0.0 ) * uSag * 4.0 * u * ( 1.0 - u ) + uWave * min( 1.0, s * 0.4 ) * ( N * sin( s * 1.7 - uT * 38.0 ) + B * cos( s * 1.35 - uT * 31.0 ) ); }
  void main() { vec3 D = uB - uA; float L = max( 0.05, length( D ) ), s = min( lie.x, min( L, uOut ) ); if ( lie.x > min( L, uOut ) && position.z < 0.5 ) { vGlint = vW = vTip = 0.0; gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
    vec3 T = D / L, up = abs( T.y ) > 0.94 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), N = normalize( cross( T, up ) ), B = cross( N, T ), P = at( s, L, T, N, B ); if ( uSag + uWave > 0.001 ) T = normalize( at( min( L, s + 0.08 ), L, T, N, B ) - at( max( 0.0, s - 0.08 ), L, T, N, B ) + T * 1e-4 );
    strand( P, T, up, 0.062 * min( 1.0, 0.35 + s * 1.6 ) + 0.0012 * s, 0.011, lie.z, lie.w ); }`);

export const coilMat = () => mat({ uC: { value: V4() }, uR: { value: V4(2) }, uY: { value: V4(2) }, uOut: { value: 0 }, uYaw: { value: 0 }, uLean: { value: V4(2) }, uTurns: { value: 11 } }, `uniform vec3 uC; uniform vec2 uR, uY, uLean; uniform float uOut, uYaw, uTurns;
  vec3 at( float f ) { float a = f * uTurns * 6.28318, k = 1.0 + 0.05 * sin( f * 61.0 ) - 0.10 * smoothstep( 0.0, 0.35, 0.35 - f ) + 0.05 * sin( f * 3.14159 ), y = mix( uY.x, uY.y, f ); vec2 q = vec2( sin( a ) * uR.x, cos( a ) * uR.y ) * k; float c = cos( uYaw ), s = sin( uYaw ); return uC + vec3( q.x * c + q.y * s + uLean.x * y, y, - q.x * s + q.y * c + uLean.y * y ); }
  void main() { float f = min( lie.y, uOut ); if ( lie.y > uOut && position.z < 0.5 ) { vGlint = vW = vTip = 0.0; gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; } vec3 T = normalize( at( f + 0.002 ) - at( f - 0.002 ) ); strand( at( f ), T, vec3( 0.0, 1.0, 0.0 ), 0.072, 0.026, lie.z, lie.w ); }`);

export const swagGeo = (room = 160) => { const b = tinselGeo(230, 10, 1, true), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', b.attributes.position); g.setAttribute('lie', b.attributes.lie); g.setIndex(b.index); for (const k of ['iA', 'iB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; g.userData.room = room; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
export const swagMat = () => mat({}, `vec3 at( float u ) { return mix( iA.xyz, iB.xyz, u ) - vec3( 0.0, iB.w * 4.0 * u * ( 1.0 - u ), 0.0 ); }
  void main() { float u = lie.y; if ( u > iA.w ) { if ( position.z < 0.5 ) { vGlint = vW = vTip = 0.0; gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; } u = iA.w; } vec3 T = normalize( at( u + 0.02 ) - at( u - 0.02 ) + 1e-5 ); strand( at( u ), T, abs( T.y ) > 0.94 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), 0.052, 0.012, lie.z, fract( lie.w + iA.x * 3.7 ) ); }`, 'attribute vec4 iA, iB;');

// ---------------------------------------------------------------- the bow, and the bauble
function band(pts, side, w) { const n = pts.length, P = [], N = [], I = [], t = new THREE.Vector3(), nn = new THREE.Vector3(); for (const f of [1, -1]) { const o = P.length / 3; for (let i = 0; i < n; i++) { t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]); nn.crossVectors(side, t).normalize().multiplyScalar(f); const h = w(i / (n - 1)) / 2; for (const s of [-1, 1]) { P.push(pts[i].x + side.x * h * s + nn.x * 0.001, pts[i].y + side.y * h * s + nn.y * 0.001, pts[i].z + side.z * h * s + nn.z * 0.001); N.push(nn.x, nn.y, nn.z); } } for (let i = 0; i < n - 1; i++) { const a = o + i * 2, b = a + 1, c = a + 2, d = a + 3; f > 0 ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
const dye = (g, c) => { const n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
export function bowGeo() { const V = (x, y, z) => new THREE.Vector3(x, y, z), G = [];
  for (const [n, L, w, at, tint] of [[2, 0.27, 0.115, 0, 0xdfe6ea], [2, 0.21, 0.10, 0.03, 0x1f6a42]]) for (let i = 0; i < n; i++) { const s = i ? -1 : 1, up = 0.10 - at * 2, pts = []; for (let j = 0; j <= 18; j++) { const t = j / 18, x = L * Math.pow(Math.sin(Math.PI * t), 0.75), y = up * Math.sin(Math.PI * t) + 0.075 * Math.sin(TAU * t); pts.push(V(s * x, y, 0.035 + at + 0.03 * Math.sin(Math.PI * t))); } G.push(dye(band(pts, V(0, 0, 1), (t) => w * (0.4 + 0.6 * Math.pow(Math.sin(Math.PI * t), 0.6))), tint)); }
  for (const s of [-1, 1]) { const pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14; pts.push(V(s * (0.02 + 0.13 * t), -0.36 * t - 0.01, 0.03 + 0.022 * Math.sin(t * 8))); } G.push(dye(band(pts, V(0.94, s * 0.34, 0), (t) => 0.07 + 0.02 * t), 0xdfe6ea)); }
  const k = new THREE.SphereGeometry(0.045, 18, 12); k.scale(1, 0.85, 0.8); k.translate(0, 0, 0.05); G.push(dye(k, 0x1f6a42)); const g = mergeGeometries(G, false); g.computeBoundingSphere(); return g; }
// (one long round its middle, the picture going right round it)
export function baubleGeo() { const s = new THREE.SphereGeometry(1, 32, 20), c = new THREE.CylinderGeometry(0.2, 0.24, 0.2, 18, 1), r = new THREE.TorusGeometry(0.13, 0.028, 8, 20); c.translate(0, 1.06, 0); r.translate(0, 1.26, 0); for (const g of [c, r]) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.02, 0.985); } const g = mergeGeometries([s, c, r], false); g.computeBoundingSphere(); return g; }
export function baubleTex() { const c = document.createElement('canvas'), W = c.width = 512, H = c.height = 256, g = c.getContext('2d'); g.fillStyle = '#17553a'; g.fillRect(0, 0, W, H); const R = seeded(8); g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 2; for (let i = -8; i < 24; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + s * 128, H); g.stroke(); }
  const zig = (y, a, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); for (let i = -1; i <= 17; i++) g.lineTo(i * 32, y + (i % 2 ? a : -a)); g.stroke(); }; zig(128, 26, 26, '#0c3323'); zig(128, 26, 17, '#e9eff2'); for (const y of [70, 186]) { g.fillStyle = '#c77b3a'; g.fillRect(0, y - 4, W, 8); } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + R() * 0.5})`; g.fillRect(R() * W, R() * H, 1.6, 1.6); } g.fillStyle = '#d9dfe2'; g.fillRect(0, 0, W, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
