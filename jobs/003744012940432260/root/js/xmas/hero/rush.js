// GOING FAST, AS YOU SEE IT (flight.js): thin bright streaks of air that come from where he's going and pass all round him, specks and wisps of cloud among them, and at the very top the air parting off his fists: fine threads of it, sliding back over a round nose 2 m and more in front of you. More of them, longer and quicker, the faster he goes.
// They're hung in the air of the world, not on your eyes, so both eyes agree and he really goes past them (and they come at him a bit quicker than he's going, which is what makes it look faster still).
// NOTHING NEARER THAN 1.5 m TO YOU, and thinned out straight ahead so you see where you're going. Bright in the middle and slate blue at the edges, so they show on a bright sky and at night. The view's never tinted or darkened. One drawing, all of it worked out by the graphics chip: a handful of numbers a picture, nothing made
//   R = new Rush(parent)     R.go(dt, eye, vel, k)  k: how fast, 0 to 1       R.stop()      R.dispose()
import * as THREE from 'three';
const L = 26, MANY = 620, CONE = 44, N = MANY + CONE, PARTS = 6, fr = (x) => x - Math.floor(x);
const VS = `attribute vec4 iA; attribute vec4 iB; uniform vec3 uEye; uniform vec3 uWrap; uniform vec3 uDir; uniform vec4 uGo; varying vec3 vP; varying vec2 vA;
  void main() { float kind = iB.x, k = uGo.x, w = iB.z, a, y = position.y; vec3 d = uDir, c, t = d; gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); if ( kind < 2.5 ? k <= iA.w : uGo.z <= 0.01 ) return;
    if ( kind < 2.5 ) { vec3 q = ( fract( iA.xyz - uWrap + 0.5 ) - 0.5 ) * ${L.toFixed(1)}; float z = dot( q, d ), r = length( q - d * z ), len = uGo.y * ( kind > 1.5 ? 1.1 : kind > 0.5 ? 0.14 : mix( 0.55, 1.35, iB.y ) ) + ( kind > 1.5 ? 1.5 : 0.0 ), far = abs( z );
      a = smoothstep( kind > 1.5 ? 3.2 : 1.55, kind > 1.5 ? 5.0 : 2.5, r ) * ( 1.0 - smoothstep( 8.0, 12.6, r ) ) * ( 1.0 - smoothstep( ${(L * 0.34).toFixed(1)}, ${(L * 0.49).toFixed(1)}, far ) ) * smoothstep( iA.w, iA.w + 0.14, k ); if ( z > 0.0 ) a *= smoothstep( 0.12, 0.36, r / ( far + len * 0.5 ) );
      c = uEye + q + d * ( y - 0.5 ) * len; }
    else { vec3 u = normalize( cross( d, abs( d.y ) > 0.9 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ) ) ), v = cross( d, u ), o = u * cos( iB.w * 6.2832 ) + v * sin( iB.w * 6.2832 ); float go = fract( uGo.w * ( 1.5 + iB.y ) + iB.y * 7.0 ), s = 0.1 + go * 1.5 + y * ( 0.35 + 0.5 * iB.y ), r = 1.12 * sqrt( s ); c = uEye + d * ( 3.2 - s ) + o * r; t = normalize( o * ( 0.56 / sqrt( s ) ) - d ); a = uGo.z * smoothstep( 0.1, 0.5, s ) * ( 1.0 - smoothstep( 1.2, 2.3, s ) ) * sin( go * 3.1416 ); }
    if ( a < 0.004 ) return; vec4 m = viewMatrix * vec4( c, 1.0 ); vec3 g = cross( mat3( viewMatrix ) * t, normalize( m.xyz ) ); float l = length( g ), thin = -m.z * 0.0013, W = max( w, thin ); if ( l < 1e-4 ) return; m.xyz += g / l * position.x * 2.0 * W; vP = vec3( position.x * 2.0, y, iB.w * 40.0 + iB.y ); vA = vec2( a * ( 0.35 + 0.65 * w / W ), kind ); gl_Position = projectionMatrix * m; }`;
const FS = `uniform vec4 uGo; varying vec3 vP; varying vec2 vA; float h1( float n ) { return fract( sin( n ) * 43758.5453 ); } float n1( float x ) { float i = floor( x ), f = fract( x ); return mix( h1( i ), h1( i + 1.0 ), f * f * ( 3.0 - 2.0 * f ) ); }
  void main() { float x = abs( vP.x ), y = vP.y, e = 1.0 - x * x, a; vec3 c;
    if ( vA.y < 1.5 ) { float core = 1.0 - smoothstep( 0.18, 0.72, x ); a = e * ( 0.42 + 0.58 * core ) * smoothstep( 0.0, 0.3, y ) * ( 1.0 - smoothstep( 0.72, 1.0, y ) ) * 0.92; c = mix( vec3( 0.20, 0.31, 0.47 ), vec3( 1.0 ), core ); }
    else if ( vA.y < 2.5 ) { float m = sin( y * 3.1416 ); a = e * e * e * m * m * ( 0.3 + 0.7 * n1( y * 6.0 + vP.z ) ) * ( 0.5 + 0.5 * n1( y * 5.0 + vP.x * 2.2 + vP.z * 1.7 ) ) * 0.24; c = vec3( 0.90, 0.94, 1.0 ); }
    else { a = e * sin( y * 3.1416 ) * 0.62; c = vec3( 0.93, 0.97, 1.0 ); }
    a *= vA.x; if ( a < 0.004 ) discard; gl_FragColor = vec4( c * a, a );
  #include <colorspace_fragment>
  }`;
export class Rush {
  constructor(parent) {
    const g = this.g = new THREE.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= PARTS; i++) for (const x of [-0.5, 0.5]) P.push(x, i / PARTS, 0); for (let i = 0; i < PARTS; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    const A = new Float32Array(N * 4), B = new Float32Array(N * 4); let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { const o = i * 4, cone = i >= MANY, kind = cone ? 3 : i % 14 === 5 ? 2 : i % 4 === 1 ? 1 : 0; A[o] = R(); A[o + 1] = R(); A[o + 2] = R(); A[o + 3] = kind === 2 ? 0.25 + R() * 0.5 : R() * 0.86; B[o] = kind; B[o + 1] = R(); B[o + 2] = cone ? 0.007 + R() * 0.012 : kind === 2 ? 0.32 + R() * 0.3 : kind ? 0.013 + R() * 0.01 : 0.013 + R() * 0.019; B[o + 3] = cone ? (i - MANY + R() * 0.7) / CONE : R(); }
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = N;
    const U = this.U = { uEye: { value: new THREE.Vector3() }, uWrap: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uGo: { value: new THREE.Vector4() } }; this.mat = new THREE.ShaderMaterial({ name: 'hero going fast', vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation });
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = 'hero: going fast'; m.frustumCulled = false; m.renderOrder = 7; m.raycast = () => {}; m.userData.live = true; m.visible = false; m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; parent.add(m); this.k = 0; this.t = 0; this.off = new THREE.Vector3(); }
  go(dt, eye, v, k) {
    this.k += (k - this.k) * Math.min(1, dt * (k > this.k ? 6 : 3)); if (this.k < 0.012) { this.mesh.visible = false; if (k <= 0) this.k = 0; return; } const U = this.U, s = v.length(), q = this.k, G = U.uGo.value; this.mesh.visible = true; this.t = (this.t + dt) % 1000; if (s > 1) U.uDir.value.copy(v).divideScalar(s);
    const d = U.uDir.value, o = this.off.addScaledVector(d, q * 62 * dt), W = U.uWrap.value; o.x %= L; o.y %= L; o.z %= L; U.uEye.value.copy(eye); W.set(fr((eye.x + o.x) / L), fr((eye.y + o.y) / L), fr((eye.z + o.z) / L)); const top = Math.min(1, Math.max(0, (q - 0.72) / 0.24)); G.set(q, 0.5 + 5.2 * Math.pow(q, 1.25), top * top * (3 - 2 * top), this.t); }
  stop() { this.k = 0; this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mat.dispose(); }
}
