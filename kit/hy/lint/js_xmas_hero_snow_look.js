// VANISHING (snow.js): what it looks like. The smoke: big, thick and rolling, silver and white; the ring of it turning on the ground where you'll come out, and the thin stream of it that leads there. Every billow's worked out on
// the graphics chip from when and where it began, so a puff costs one small write and one drawing, however much there is of it.
import * as THREE from 'three'; import { step } from '../../pace.js';
const rnd = (a, b) => a + Math.random() * (b - a), MANY = 480;
// one lump of smoke: lots of round bits heaped together. Which way each bit of it faces (red and green), how deep in a crease it is (blue), how thick (alpha): so the light falls on it from where the sun is, whichever way up it's rolled
// (worked out a row or two at a time, and only the once: all in one go it stopped everything for a tenth of a second. await it before the first Smoke)
let LUMP = null, lumping = null; export const billows = () => lumping || (lumping = lump().catch(e => { lumping = null; throw e; }));
// (at one spot, S[0] and S[1]: which way what's there faces, how much of it, how near the top, how thick: left in the rest of S. B: the round bits, four numbers each)
function heaped(S, B) { const u = S[0], v = S[1]; let nx = 0, ny = 0, w = 0, top = 0, thick = 0; for (let i = 0; i < B.length; i += 4) { const br = B[i + 2], dx = (u - B[i]) / br, dy = (v - B[i + 1]) / br, q = 1 - dx * dx - dy * dy; if (q <= 0) continue; const z = B[i + 3] + Math.sqrt(q) * br, k = Math.exp(z * 46); nx += dx * k; ny += dy * k; w += k; top = Math.max(top, z); thick += (1 - thick) * Math.min(1, q * 1.5) * 0.8; } S[2] = nx; S[3] = ny; S[4] = w; S[5] = top; S[6] = thick; }
async function lump() {
  const n = 160, im = { data: new Uint8ClampedArray(n * n * 4) }, B = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.36, k = 0.055 + r() * 0.085 + (0.36 - d) * 0.16; B.push([0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d, k, (0.36 - d) * 0.55 + r() * 0.06]); }
  const L = Float64Array.from(B.flat()), S = new Float64Array(7); for (let y = 0; y < n; y++) { await step(); for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, v = 1 - (y + 0.5) / n; S[0] = u; S[1] = v; heaped(S, L); const nx = S[2], ny = S[3], w = S[4], top = S[5], thick = S[6];
    const o = (y * n + x) * 4, e = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2.03); im.data[o] = 127.5 + 127 * (w ? nx / w : 0); im.data[o + 1] = 127.5 + 127 * (w ? ny / w : 0); im.data[o + 2] = 255 * Math.min(1, top / 0.36); im.data[o + 3] = 255 * Math.min(1, thick * Math.min(1, e * 4)); } }
  // (where there's none of it, it still faces you: or the edges come out dark)
  for (let i = 0; i < n * n; i++) if (im.data[i * 4 + 3] < 2) im.data[i * 4 + 3] = 1; LUMP = new Uint8Array(im.data.buffer); }
function billow() { const n = 160, t = new THREE.DataTexture(LUMP, n, n, THREE.RGBAFormat); t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }

export class Smoke {
  constructor(g3) {
    this.g3 = g3; const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = MANY; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const at = (n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(MANY * 4).fill(n === 'iB' ? 0 : -99), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.A = at('iA'); this.V = at('iV'); this.B = at('iB'); this.i = 0; this.t = 0; this.till = 0; this.tex = billow();
    // iA where and when; iV which way, and how long it lasts; iB how big at first and at last, a number of its own, and how high the ground is under it (it thins out as it meets it, so there's never a line where it does)
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uTex: { value: this.tex }, uLight: { value: new THREE.Color(1, 1, 1) }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() } }, vertexShader: /* glsl */`uniform float uT; uniform vec3 uSun; attribute vec4 iA, iV, iB; varying vec2 vP, vR; varying float vA, vL, vH; varying vec3 vS;
void main() { float t = uT - iA.w, l = iV.w, e = t / l; vP = position.xy; vR = vec2( 1.0, 0.0 ); vA = vL = vH = 0.0; vS = vec3( 0.0, 1.0, 0.0 ); if ( t < 0.0 || e >= 1.0 ) { gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); return; }
  float s = iB.z; vec3 p = iA.xyz + iV.xyz * ( 1.0 - exp( -3.4 * t ) ) / 3.4; p.y += t * 0.20;
  vec4 m = viewMatrix * vec4( p, 1.0 ); float z = -m.z, big = mix( iB.x, iB.y, 1.0 - exp( -3.0 * t ) ), near = smoothstep( 0.22, 0.8, z ); if ( near <= 0.0 ) { gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); return; }
  float a = s * 6.283 + ( s - 0.5 ) * 3.4 * ( 1.0 - exp( -1.3 * t ) ); vR = vec2( cos( a ), sin( a ) ); vP = mat2( vR.x, vR.y, -vR.y, vR.x ) * position.xy; vH = p.y + big * ( position.x * viewMatrix[ 1 ][ 0 ] + position.y * viewMatrix[ 1 ][ 1 ] ) - iB.w;
  m.xy += position.xy * big; gl_Position = projectionMatrix * m; vA = near * min( 1.0, t * 16.0 ) * ( 1.0 - smoothstep( 0.30, 1.0, e ) ); vL = 0.86 + 0.14 * fract( s * 7.7 ); vS = ( viewMatrix * vec4( uSun, 0.0 ) ).xyz; }`,
      fragmentShader: /* glsl */`uniform sampler2D uTex; uniform vec3 uLight; varying vec2 vP, vR; varying float vA, vL, vH; varying vec3 vS;
void main() { vec4 c = texture2D( uTex, vP * 0.5 + 0.5 ); float a = c.a * vA * smoothstep( -0.02, 0.24, vH ); if ( a < 0.006 ) discard;
  vec2 q = c.rg * 2.0 - 1.0; q = vec2( q.x * vR.x + q.y * vR.y, - q.x * vR.y + q.y * vR.x ) * 0.92; vec3 n = vec3( q, sqrt( max( 0.05, 1.0 - dot( q, q ) ) ) ); float lit = dot( n, vS ) * 0.46 + q.y * 0.24 + 0.50, deep = smoothstep( 0.05, 0.6, c.b );
  vec3 k = mix( vec3( 0.36, 0.39, 0.47 ), vec3( 0.99, 0.995, 1.0 ), smoothstep( -0.06, 0.98, lit ) * ( 0.42 + 0.58 * deep ) ) * vL; gl_FragColor = vec4( uLight * k, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.name = 'vanishing: smoke'; this.mesh.userData.live = true; this.mesh.frustumCulled = false; this.mesh.renderOrder = 9; this.mesh.raycast = () => {}; this.mesh.visible = false; this.from = -1; this.n = 0; }
  one(x, y, z, u, v, w, secs, s0, s1, ground = -1e3) { const i = this.i, o = i * 4; this.i = (i + 1) % MANY; const A = this.A.array, V = this.V.array, B = this.B.array; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = this.t; V[o] = u; V[o + 1] = v; V[o + 2] = w; V[o + 3] = secs; B[o] = s0; B[o + 1] = s1; B[o + 2] = Math.random(); B[o + 3] = ground; if (this.from < 0) this.from = i; this.n++; this.till = Math.max(this.till, this.t + secs); }
  // (as light as it is just now, and from where the light's coming)
  light() { const R = this.g3 && this.g3.room, S = R && R.sun; if (!S) return; const k = Math.min(1, 0.30 + S.intensity * 0.32); this.mat.uniforms.uLight.value.copy(S.color).lerp(WHITE, 0.72).multiplyScalar(k); const d = this.mat.uniforms.uSun.value; S.getWorldPosition(d); if (S.target) d.sub(S.target.position); if (d.lengthSq() < 1e-6) d.set(0.4, 0.8, 0.3); d.normalize(); }
  // a big thick puff, a good bit bigger than he is: it bursts out low, and rolls up and over. (p: his feet. shell: you're in the middle of this one, so it's round you and opening out, never in your eyes)
  puff(p, size = 1, shell = false) {
    this.light(); const n = shell ? 20 : 44; for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd(-0.3, 0.3), h = (i + 0.5) / n, fat = shell ? 1 : 0.5 + 0.75 * Math.sin(Math.PI * Math.min(1, h * 0.9 + 0.12)) + (h < 0.25 ? 0.75 : 0), r = (shell ? rnd(0.85, 1.15) : rnd(0.03, 0.34) * fat) * size, k = (shell ? rnd(1.6, 3) : rnd(0.7, 3.1) * fat) * size;
      this.one(p.x + Math.cos(a) * r, p.y + 0.18 + h * 1.75 * size, p.z + Math.sin(a) * r, Math.cos(a) * k, shell ? rnd(-0.1, 0.8) : rnd(0.1, 1.5) * (0.4 + h), Math.sin(a) * k, shell ? rnd(0.6, 1.05) : rnd(1.3, 2.7), (shell ? rnd(0.2, 0.36) : rnd(0.28, 0.46)) * size, (shell ? rnd(0.42, 0.95) : rnd(0.62, 1.25)) * size, p.y); } }
  // a wisp or two of it
  wisps(p, n, spread, up = 0.4, secs = 1.2) { for (let i = 0; i < n; i++) this.one(p.x + rnd(-spread, spread), p.y + rnd(-spread, spread), p.z + rnd(-spread, spread), rnd(-0.25, 0.25), up + rnd(-0.2, 0.3), rnd(-0.25, 0.25), rnd(0.5, 1) * secs, rnd(0.015, 0.04), rnd(0.07, 0.17)); }
  billows(p, n, size, secs = 1) { this.light(); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), k = rnd(0.2, 1) * size; this.one(p.x + Math.cos(a) * 0.1 * size, p.y + rnd(-0.1, 0.1) * size, p.z + Math.sin(a) * 0.1 * size, Math.cos(a) * k, rnd(0, 0.6) * size, Math.sin(a) * k, rnd(0.6, 1) * secs, 0.12 * size, rnd(0.3, 0.5) * size); } }
  update(dt) { this.t += dt; this.mat.uniforms.uT.value = this.t; if (this.n) { const all = this.n >= MANY || this.from + this.n > MANY; for (const b of [this.A, this.V, this.B]) { b.clearUpdateRanges(); if (!all) b.addUpdateRange(this.from * 4, this.n * 4); b.needsUpdate = true; } this.n = 0; this.from = -1; } this.mesh.visible = this.t < this.till; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); this.tex.dispose(); }
}

// where you'll come out: a ring of smoke turning on the ground, drawn in towards the middle
export function spotMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 1 } }, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: /* glsl */`uniform float uT, uK; varying vec2 vP;
void main() { float r = length( vP ), t = atan( vP.y, vP.x ), a1 = sin( t * 3.0 + r * 8.0 - uT * 2.6 ), a2 = sin( t * 5.0 + r * 13.0 - uT * 3.7 + 2.0 ), a3 = sin( t * 2.0 - r * 5.0 - uT * 1.4 ), curl = smoothstep( -0.9, 1.5, a1 + 0.6 * a2 + 0.4 * a3 ), w = fwidth( r ) + 0.012, d = abs( r - 0.88 - 0.018 * a1 ), ring = smoothstep( 0.035 + w, 0.012, d ), soft = exp( -d * d * 160.0 ) * 0.5;
  float body = curl * smoothstep( 0.98, 0.7, r ) * smoothstep( 0.02, 0.5, r ) * 0.62, a = clamp( max( max( ring, soft ), body ), 0.0, 1.0 ) * smoothstep( 1.0, 0.96, r ) * uK; if ( a < 0.01 ) discard; gl_FragColor = vec4( mix( vec3( 0.20, 0.23, 0.42 ), vec3( 0.97, 0.98, 1.0 ), clamp( ring + soft + curl * 0.8, 0.0, 1.0 ) ), a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
// the thin stream of smoke from your hand to it, going along the way you'll go
export function trailGeo(n = 44) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iK', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i / n), 1)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return g; }
export function trailMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uUp: { value: 1 } }, vertexShader: /* glsl */`uniform float uT, uUp; uniform vec3 uA, uB; attribute float iK; varying vec2 vP; varying float vA; void main() { float k = fract( iK + uT * 0.22 ), w = iK * 77.0; vec3 p = mix( uA, uB, k ); p.y += uUp * 4.0 * k * ( 1.0 - k ); vec4 m = viewMatrix * vec4( p, 1.0 ); vP = position.xy; float s = clamp( -m.z * 0.02, 0.02, 0.34 ) * ( 0.7 + 0.6 * fract( w * 1.37 ) ); m.xy += position.xy * s + vec2( sin( uT * 2.0 + w ), cos( uT * 1.7 + w * 1.3 ) ) * s * 0.4; gl_Position = projectionMatrix * m; vA = smoothstep( 0.0, 0.10, k ) * smoothstep( 1.0, 0.92, k ); }`,
  fragmentShader: /* glsl */`varying vec2 vP; varying float vA; void main() { float r = length( vP ), a = smoothstep( 1.0, 0.0, r ); a = a * a * 0.62 * vA; if ( a < 0.01 ) discard; gl_FragColor = vec4( mix( vec3( 0.55, 0.60, 0.74 ), vec3( 1.0 ), smoothstep( 0.1, 0.5, a ) ), a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
const WHITE = new THREE.Color(1, 1, 1);
