// WHERE A BEAM'S BEEN ON A CAR (cars.js): the line it leaves, white hot and then orange and then black, the paint blistered either side of it; and the hot edge of whatever's been cut. However many cars there are it's one drawing, and none when there's nothing burnt.
// Each line's stuck to what it's on: B.slot() is a thing to stick them to, B.move(slot, matrix) is where that is now.
//   B.line(slot, a, b, na, nb, w)   B.spot(slot, p, n, w) -> which      B.again(which)  it's still on it      B.edge(slot, a, b, n, away, inn)      B.free(slot)
import * as THREE from 'three';
const MOST = 5600, SLOTS = 22, V = () => new THREE.Vector3(), _s = V(), _d = V(), _e = V(), _u = V(), UP = V().set(0, 1, 0), X = V().set(1, 0, 0);
const VERT = `attribute vec4 aP, aK; uniform mat4 uM[ ${SLOTS} ]; uniform float uS[ ${SLOTS} ]; uniform float uT; varying vec4 vK;
void main() { int s = int( aP.w + 0.5 ); vK = aK; vK.z = uT - aK.z; if ( aK.z < uS[ s ] ) { gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 ); return; } gl_Position = projectionMatrix * viewMatrix * uM[ s ] * vec4( aP.xyz, 1.0 ); }`;
const FRAG = `varying vec4 vK;
float h( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }
float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h( i + vec2( 0.0, 1.0 ) ), h( i + vec2( 1.0 ) ), f.x ), f.y ); }
void main() { float age = max( vK.z, 0.0 ), k = vK.w, a; vec2 q; if ( k < 0.5 ) { a = abs( vK.x ); q = vec2( vK.x * 2.4, vK.y * 46.0 ); } else if ( k < 1.5 ) { a = length( vK.xy ); q = vK.xy * 3.0 + 7.0; } else if ( k < 2.5 ) { a = 0.12 + vK.x * 0.88; q = vec2( vK.x * 2.6, vK.y * 46.0 ); } else { a = 0.06; q = vK.xy * 24.0; }
  float n = n2( q ) * 0.62 + n2( q * 2.6 + 5.0 ) * 0.38, e = a + ( n - 0.5 ) * 0.42; if ( e > 1.0 ) discard;
  float hot = exp( - age * ( k > 1.5 ? 0.40 : 0.62 ) ), t = hot * ( 1.0 - smoothstep( 0.0, 0.62, e ) ) * ( 0.86 + 0.28 * n );
  vec3 g = vec3( 2.6 * smoothstep( 0.02, 0.5, t ), 1.35 * smoothstep( 0.2, 0.84, t ), 0.85 * smoothstep( 0.6, 1.0, t ) );
  float s = ( 1.0 - smoothstep( 0.42, 1.0, e ) ) * 0.95 * min( 1.0, 0.3 + age * 3.0 ), b = smoothstep( 0.42, 0.7, e ) * smoothstep( 0.52, 0.72, n2( q * 1.9 + 3.0 ) );      // (blisters: the edge of it, bubbled up and pale)
  gl_FragColor = vec4( mix( vec3( 0.010, 0.009, 0.008 ), vec3( 0.19, 0.15, 0.115 ), b * 0.8 ) * s + g, s );
  #include <colorspace_fragment>
}`;
export class Burns {
  constructor(H) { this.H = H; this.t = 1; this.at = 0; this.top = 0; this.used = new Array(SLOTS).fill(false); this.M = Array.from({ length: SLOTS }, () => new THREE.Matrix4()); this.S = new Float32Array(SLOTS).fill(1e9); this.P = new Float32Array(MOST * 16); this.K = new Float32Array(MOST * 16); this.lo = 1e9; this.hi = -1; }
  async load() {
    const g = this.g = new THREE.BufferGeometry(), I = new Uint16Array(MOST * 6); for (let i = 0; i < MOST; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6); this.aP = new THREE.BufferAttribute(this.P, 4); this.aK = new THREE.BufferAttribute(this.K, 4); for (const a of [this.aP, this.aK]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.aP); g.setAttribute('aP', this.aP); g.setAttribute('aK', this.aK); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(V(), 1e5); g.setDrawRange(0, 3);
    this.U = { uM: { value: this.M }, uS: { value: this.S }, uT: { value: 1 } }; const m = this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false, fog: false }));
    m.name = 'burnt cars'; m.renderOrder = 4; m.frustumCulled = false; m.userData.live = true; m.raycast = () => {}; const G = new THREE.Group(); G.add(m); await this.H.ready(G); this.H.g.scene.add(m); this.warm = 3; }      // (drawn with nothing in it for a picture or two: that's when it goes to the chip)
  slot() { const i = this.used.indexOf(false); if (i < 0) return -1; this.used[i] = true; this.S[i] = this.t; this.n = (this.n || 0) + 1; return i; }
  free(i) { if (i < 0 || !this.used[i]) return; this.used[i] = false; this.S[i] = 1e9; this.n--; }
  move(i, M) { if (i >= 0) this.M[i].copy(M); }
  one(slot, k) { const i = this.at; this.at = (i + 1) % MOST; this.top = Math.max(this.top, i + 1); this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); for (let j = 0; j < 4; j++) { this.P[i * 16 + j * 4 + 3] = slot; this.K[i * 16 + j * 4 + 2] = this.t; this.K[i * 16 + j * 4 + 3] = k; } return i; }
  put(i, j, p, n, u, v, up = 0.004) { const o = i * 16 + j * 4; this.P[o] = p.x + n.x * up; this.P[o + 1] = p.y + n.y * up; this.P[o + 2] = p.z + n.z * up; this.K[o] = u; this.K[o + 1] = v; }
  line(slot, a, b, na, nb, w, v) { if (slot < 0) return; _d.subVectors(b, a); const l = _d.length(); if (l < 1e-4) return; const i = this.one(slot, 0); _s.crossVectors(na, _d).normalize().multiplyScalar(w); _e.copy(a).sub(_s); this.put(i, 0, _e, na, -1, v); _e.copy(a).add(_s); this.put(i, 1, _e, na, 1, v); _s.crossVectors(nb, _d).normalize().multiplyScalar(w); _e.copy(b).sub(_s); this.put(i, 2, _e, nb, -1, v + l); _e.copy(b).add(_s); this.put(i, 3, _e, nb, 1, v + l); return i; }
  spot(slot, p, n, w) { if (slot < 0) return -1; const i = this.one(slot, 1); _s.crossVectors(n, Math.abs(n.y) < 0.9 ? UP : X).normalize(); _u.crossVectors(n, _s); for (let j = 0; j < 4; j++) { const x = j & 1 ? 1 : -1, y = j & 2 ? 1 : -1; _e.copy(p).addScaledVector(_s, x * w).addScaledVector(_u, y * w); this.put(i, j, _e, n, x, y, 0.0045); } return i; }
  again(i) { if (i < 0) return; for (let j = 0; j < 4; j++) this.K[i * 16 + j * 4 + 2] = this.t; this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); }
  // it's in two now: each bit of the line goes with the half it's on
  share(slot, n, w, s0, s1) { if (slot < 0 || s0 < 0 || s1 < 0) return; const P = this.P; for (let i = 0; i < this.top; i++) { const o = i * 16; if (P[o + 3] !== slot) continue; const x = (P[o] + P[o + 12]) / 2, y = (P[o + 1] + P[o + 13]) / 2, z = (P[o + 2] + P[o + 14]) / 2, s = x * n.x + y * n.y + z * n.z + w >= 0 ? s0 : s1; for (let j = 0; j < 4; j++) P[o + j * 4 + 3] = s; this.S[s] = Math.min(this.S[s], this.S[slot]); this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); } }
  // a cut edge: the scorched paint beside it (away: which way that is), and how thick the metal is (inn)
  edge(slot, a, b, n, away, inn, v) { if (slot < 0) return; let i = this.one(slot, 2); this.put(i, 0, a, n, 0, v); this.put(i, 1, b, n, 0, v + 0.05); _e.copy(a).addScaledVector(away, 0.085); this.put(i, 2, _e, n, 1, v); _e.copy(b).addScaledVector(away, 0.085); this.put(i, 3, _e, n, 1, v + 0.05); i = this.one(slot, 3); this.put(i, 0, a, n, 0, v, 0.002); this.put(i, 1, b, n, 0, v + 0.05, 0.002); _e.copy(a).addScaledVector(inn, 0.024); this.put(i, 2, _e, n, 0.2, v, 0); _e.copy(b).addScaledVector(inn, 0.024); this.put(i, 3, _e, n, 0.2, v + 0.05, 0); }
  // (what's new is added to what's waiting, not begun again: three.js forgets it once it's sent, and a picture might not have been drawn)
  update(dt) { if (!this.m) return; this.t += dt; this.U.uT.value = this.t; if (this.hi >= 0) { for (const a of [this.aP, this.aK]) { if (a.updateRanges.length > 12) { a.clearUpdateRanges(); a.addUpdateRange(0, MOST * 16); } else a.addUpdateRange(this.lo * 16, (this.hi - this.lo + 1) * 16); a.needsUpdate = true; } this.lo = 1e9; this.hi = -1; } if (this.warm > 0) this.warm--; this.g.setDrawRange(0, Math.max(3, this.top * 6)); this.m.visible = this.warm > 0 || this.n > 0; if (!this.n) this.top = this.at = 0; }
  clear() { for (let i = 0; i < SLOTS; i++) this.free(i); this.top = this.at = 0; if (this.m) this.m.visible = false; }
  dispose() { this.clear(); if (this.m) { this.m.removeFromParent(); this.g.dispose(); this.m.material.dispose(); this.m = null; } }
}
