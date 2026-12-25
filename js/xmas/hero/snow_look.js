// VANISHING (snow.js): what it looks like. The smoke (thick and silver-white, with snow in it), the snowflake on the ground where you'll come out, and the string of flakes that leads to it. Every billow and flake's worked out on
// the graphics chip from when and where it began, so a puff costs one small write and one drawing, however much there is of it.
import * as THREE from 'three';
const rnd = (a, b) => a + Math.random() * (b - a), MANY = 640;
// a snowflake, drawn from sums: six arms with two pairs of twigs, sharp at any size
const FLAKE = /* glsl */`float flake( vec2 p, float w ) { float a = atan( p.y, p.x ), r = length( p ); a = abs( mod( a + 0.5236, 1.0472 ) - 0.5236 ); vec2 q = vec2( cos( a ), sin( a ) ) * r; float d = max( q.y, q.x - 0.92 );
  vec2 b = q - vec2( 0.42, 0.0 ); float t = clamp( dot( b, vec2( 0.5, 0.866 ) ), 0.0, 0.3 ); d = min( d, length( b - vec2( 0.5, 0.866 ) * t ) ); b = q - vec2( 0.66, 0.0 ); t = clamp( dot( b, vec2( 0.5, 0.866 ) ), 0.0, 0.2 ); d = min( d, length( b - vec2( 0.5, 0.866 ) * t ) ); d = min( d, abs( r - 0.2 ) );
  return d - w; }`;
// one soft lump of smoke: lots of round bits run together, lighter at the top. (red how light, alpha how thick)
function billow() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), B = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 22; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.5; B.push([0.5 + Math.cos(a) * d * 0.72, 0.5 + Math.sin(a) * d * 0.72, 0.1 + r() * 0.13]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + 0.5) / n, v = (y + 0.5) / n; let thick = 0, top = 0, k = 0; for (const [bx, by, br] of B) { const dx = (u - bx) / br, dy = (v - by) / br, q = 1 - (dx * dx + dy * dy); if (q <= 0) continue; const z = Math.sqrt(q); thick = thick + q * (1 - thick) * 0.9; const l = 0.5 - dy * 0.42 + z * 0.12; top += l * q * q; k += q * q; } const e = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2.02), o = (y * n + x) * 4, L = k ? Math.min(1, Math.max(0, top / k)) : 0.5; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255 * L; im.data[o + 3] = 255 * Math.min(1, thick * Math.min(1, e * 3)); }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }

export class Smoke {
  constructor() {
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = MANY; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const at = (n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(MANY * 4).fill(n === 'iB' ? 0 : -99), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.A = at('iA'); this.V = at('iV'); this.B = at('iB'); this.i = 0; this.t = 0; this.till = 0; this.tex = billow();
    // iA where and when; iV which way, and how long it lasts; iB how big at first and at last, a number of its own, and 0 a billow or 1 a flake
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uTex: { value: this.tex }, uLight: { value: new THREE.Color(1, 1, 1) } }, vertexShader: /* glsl */`uniform float uT; attribute vec4 iA, iV, iB; varying vec2 vP; varying float vA, vK, vL;
void main() { float t = uT - iA.w, l = iV.w, e = t / l; vK = iB.w; vP = position.xy; if ( t < 0.0 || e >= 1.0 ) { gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); vA = 0.0; vL = 0.0; return; }
  float drag = vK > 0.5 ? 2.1 : 3.4, s = iB.z; vec3 p = iA.xyz + iV.xyz * ( 1.0 - exp( -drag * t ) ) / drag; if ( vK > 0.5 ) { p.y -= ( t - ( 1.0 - exp( -1.6 * t ) ) / 1.6 ) * 0.75; p.x += sin( t * 2.3 + s * 40.0 ) * 0.07 * t; p.z += cos( t * 1.9 + s * 60.0 ) * 0.07 * t; } else p.y += t * 0.16;
  vec4 m = viewMatrix * vec4( p, 1.0 ); float z = -m.z, big = mix( iB.x, iB.y, 1.0 - exp( -3.2 * t ) ), near = smoothstep( 0.22, 0.75, z ); float a = s * 6.283 + ( s - 0.5 ) * t * ( vK > 0.5 ? 5.0 : 0.7 ); vP = mat2( cos( a ), sin( a ), -sin( a ), cos( a ) ) * position.xy; if ( near <= 0.0 ) { gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 ); vA = 0.0; vL = 0.0; return; }
  m.xy += position.xy * big; gl_Position = projectionMatrix * m; vA = near * ( vK > 0.5 ? 1.0 - smoothstep( 0.7, 1.0, e ) : min( 1.0, t * 14.0 ) * ( 1.0 - smoothstep( 0.22, 1.0, e ) ) ); vL = 0.82 + 0.18 * fract( s * 7.7 ); }`,
      fragmentShader: /* glsl */`uniform sampler2D uTex; uniform vec3 uLight; varying vec2 vP; varying float vA, vK, vL; ${FLAKE}
void main() { if ( vK > 0.5 ) { float d = flake( vP * 1.05, 0.045 ), w = fwidth( d ) + 0.002, soft = smoothstep( 0.5, 0.05, w ), a = mix( smoothstep( 1.0, 0.2, length( vP ) ) * 0.8, smoothstep( w, -w, d ), soft ) * vA; if ( a < 0.01 ) discard; gl_FragColor = vec4( uLight * vec3( 0.97, 0.985, 1.0 ), a ); }
  else { vec4 c = texture2D( uTex, vP * 0.707 * 0.5 * 1.35 + 0.5 ); float a = c.a * vA; if ( a < 0.006 ) discard; gl_FragColor = vec4( uLight * mix( vec3( 0.34, 0.37, 0.46 ), vec3( 1.0, 1.0, 1.02 ), smoothstep( 0.2, 0.8, c.r * vL + 0.05 ) ), a ); }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.name = 'vanishing: smoke'; this.mesh.userData.live = true; this.mesh.frustumCulled = false; this.mesh.renderOrder = 9; this.mesh.raycast = () => {}; this.mesh.visible = false; this.from = -1; this.n = 0; }
  one(x, y, z, u, v, w, secs, s0, s1, kind) { const i = this.i, o = i * 4; this.i = (i + 1) % MANY; const A = this.A.array, V = this.V.array, B = this.B.array; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = this.t; V[o] = u; V[o + 1] = v; V[o + 2] = w; V[o + 3] = secs; B[o] = s0; B[o + 1] = s1; B[o + 2] = Math.random(); B[o + 3] = kind; if (this.from < 0) this.from = i; this.n++; this.till = Math.max(this.till, this.t + secs); }
  // a big thick puff, as tall as he is. (p: his feet. shell: you're in the middle of this one, so it's round you and opening out, never in your eyes)
  puff(p, size = 1, shell = false) {
    const n = shell ? 20 : 38, m = shell ? 50 : 64; for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd(-0.3, 0.3), h = (i + 0.5) / n, fat = 0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, h + 0.12)) + (h < 0.2 ? 0.7 : 0), r = (shell ? rnd(0.85, 1.15) : rnd(0.05, 0.34) * fat) * size, k = (shell ? rnd(1.6, 3) : rnd(0.9, 2.6) * fat) * size; this.one(p.x + Math.cos(a) * r, p.y + 0.15 + h * 1.75 * size, p.z + Math.sin(a) * r, Math.cos(a) * k, rnd(-0.1, 0.8), Math.sin(a) * k, shell ? rnd(0.6, 1.05) : rnd(1.2, 2.4), rnd(0.2, 0.36) * size, rnd(0.42, 0.95) * size, 0); }
    for (let i = 0; i < m; i++) { const a = rnd(0, 6.283), r = (shell ? rnd(0.6, 1) : rnd(0, 0.4)) * size, k = rnd(0.8, 4.2) * size; this.one(p.x + Math.cos(a) * r, p.y + rnd(0.2, 1.9) * size, p.z + Math.sin(a) * r, Math.cos(a) * k, rnd(-0.4, 2.6), Math.sin(a) * k, rnd(1.6, 3.4), rnd(0.022, 0.066), rnd(0.022, 0.066), 1); } }
  flakes(p, n, spread, up = 0.4, secs = 1.6) { for (let i = 0; i < n; i++) this.one(p.x + rnd(-spread, spread), p.y + rnd(-spread, spread), p.z + rnd(-spread, spread), rnd(-0.4, 0.4), up + rnd(-0.2, 0.4), rnd(-0.4, 0.4), rnd(0.6, 1) * secs, rnd(0.012, 0.03), rnd(0.012, 0.03), 1); }
  billows(p, n, size, secs = 1) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), k = rnd(0.2, 1) * size; this.one(p.x + Math.cos(a) * 0.1 * size, p.y + rnd(-0.1, 0.1) * size, p.z + Math.sin(a) * 0.1 * size, Math.cos(a) * k, rnd(0, 0.6) * size, Math.sin(a) * k, rnd(0.6, 1) * secs, 0.12 * size, rnd(0.3, 0.5) * size, 0); } }
  update(dt) { this.t += dt; this.mat.uniforms.uT.value = this.t; if (this.n) { const all = this.n >= MANY || this.from + this.n > MANY; for (const b of [this.A, this.V, this.B]) { b.clearUpdateRanges(); if (!all) b.addUpdateRange(this.from * 4, this.n * 4); b.needsUpdate = true; } this.n = 0; this.from = -1; } this.mesh.visible = this.t < this.till; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); this.tex.dispose(); }
}

// where you'll come out: a snowflake turning on the ground, with a ring round it
export function spotMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 1 } }, vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: /* glsl */`uniform float uT, uK; varying vec2 vP; ${FLAKE}
void main() { float r = length( vP ), c = cos( uT * 0.7 ), s = sin( uT * 0.7 ); vec2 q = mat2( c, s, -s, c ) * vP; float d = flake( q * 1.3, 0.035 ), w = fwidth( d ) + 0.001, f = smoothstep( w, -w, d ), g = exp( -max( d, 0.0 ) * 9.0 ) * smoothstep( 1.0, 0.6, r ) * 0.55, o = smoothstep( 0.035, 0.012, abs( r - 0.93 ) ), b = 0.8 + 0.2 * sin( uT * 5.0 ); float a = max( max( f, o ), g * b ) * uK; if ( a < 0.01 ) discard;
  gl_FragColor = vec4( mix( vec3( 0.30, 0.18, 0.62 ), vec3( 0.97, 0.98, 1.0 ), max( f, o ) ), a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
// the string of flakes from your hand to it, drifting along the way you'll go
export function trailGeo(n = 26) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iK', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i / n), 1)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return g; }
export function trailMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uUp: { value: 1 } }, vertexShader: /* glsl */`uniform float uT, uUp; uniform vec3 uA, uB; attribute float iK; varying vec2 vP; varying float vA; void main() { float k = fract( iK + uT * 0.22 ); vec3 p = mix( uA, uB, k ); p.y += uUp * 4.0 * k * ( 1.0 - k ); vec4 m = viewMatrix * vec4( p, 1.0 ); float a = uT * 1.5 + iK * 31.0; vP = mat2( cos( a ), sin( a ), -sin( a ), cos( a ) ) * position.xy; float s = clamp( -m.z * 0.011, 0.012, 0.16 ); m.xy += position.xy * s; gl_Position = projectionMatrix * m; vA = smoothstep( 0.02, 0.12, k ) * smoothstep( 1.0, 0.9, k ); }`,
  fragmentShader: /* glsl */`varying vec2 vP; varying float vA; ${FLAKE}
void main() { float d = flake( vP * 1.05, 0.07 ), w = fwidth( d ) + 0.002, a = max( smoothstep( w, -w, d ), smoothstep( 1.0, 0.0, length( vP ) ) * 0.35 ) * vA; if ( a < 0.01 ) discard; gl_FragColor = vec4( mix( vec3( 0.52, 0.42, 0.85 ), vec3( 1.0 ), smoothstep( 0.1, 0.6, a ) ), a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
