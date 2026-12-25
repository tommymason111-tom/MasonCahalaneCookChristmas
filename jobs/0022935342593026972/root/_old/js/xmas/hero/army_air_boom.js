// FIRE, SMOKE, FOAM, BLURRED BLADES AND JET FLAMES for the army's machines (army_air.js): every bit of it in one drawing, all of it always turned to face you (but the blades). Made once; nothing's drawn when there's nothing about.
//   B = new Boom(H)   await B.load()   B.bang(at, size)   B.smoke(p, size, dark, secs)   B.fire(p, size, v)   B.spark(p, v, size, hue)   B.foam(p, size, v)   B.streak(...)   B.ring(p, size)
//   and for things that are there all the time, asked for afresh every picture:   B.disc(p, normal, radius, how much, tail)   B.flame(p, way, long, wide, how hot)   B.lamp(p, size, r, g, b)
// IN THE HEADSET: nothing flashes over and over, a bang's bright for a quarter of a second and never all you can see; and any bit of it within a couple of metres of your eyes fades right out.
import * as THREE from 'three'; import { step } from '../../pace.js';
const MOST = 460, N = 14, rnd = (a, b) => a + Math.random() * (b - a), V = () => new THREE.Vector3(), _v = V(), clamp = THREE.MathUtils.clamp;
const SMOKE = 0, FIRE = 1, GLOW = 2, DISC = 3, FLAME = 4, RING = 5, FOAM = 6, STREAK = 7, CONE = 8;
// (cloudy noise, the same on every side: four lots of it, each finer than the last, in one small picture)
// (exactly the numbers it always had, a square of it at a time instead of a dot: each dot used to work out all over again where it was in eight different squares)
function cloudRow(g, c, h, y, n, F, D) { const w = n / c, j = y / w | 0, b = y / w - j, r = b * b * (3 - 2 * b), A = j * c, B = (j + 1) % c * c; for (let i = 0, o = y * n; i < c; i++) { const e = (i + 1) % c, a0 = g[A + i], a1 = g[A + e], b0 = g[B + i], b1 = g[B + e]; for (let x = 0; x < w; x++, o++) { const a = x / w, p = a * a * (3 - 2 * a), s = (a0 * (1 - p) + a1 * p) * (1 - r) + (b0 * (1 - p) + b1 * p) * r; F[o] += s * h; if (D) D[o * 4 + 2] = s * 255; } } }
function cloudPut(F, D, k, o, to) { for (; o < to; o++) { D[o * 4 + k] = clamp((F[o] - 0.5) * 1.7 + 0.5, 0, 1) * 255; D[o * 4 + 3] = 255; } }
function* clouds(n) { const D = new Uint8Array(n * n * 4), F = new Float64Array(n * n), H = [0.5, 0.27, 0.15, 0.08];
  for (let k = 0; k < 2; k++) { F.fill(0); for (let l = 0; l < 4; l++) { const c = 4 << l, g = new Float32Array(c * c); let q = 7 + l * 31 + k * 977; for (let i = 0; i < g.length; i++) { q = (q * 16807) % 2147483647; g[i] = q / 2147483647; }
    for (let y = 0; y < n; y++) { if (y % 16 === 15) yield; cloudRow(g, c, H[l], y, n, F, l === 3 && !k ? D : null); } }
    for (let y = 0; y < n; y += 32) { yield; cloudPut(F, D, k, y * n, (y + 32) * n); } }
  return D; }
async function cloud(rest = step) { const n = 128, it = clouds(n); let q; while (!(q = it.next()).done) await rest(); const D = q.value;
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
const VERT = `attribute vec4 aP, aC, aK, aD; varying vec2 vP; varying vec4 vC; varying vec4 vK; varying float vN;
void main() { float k = aK.x; vP = position.xy * 2.0; vC = aC; vK = aK; vec4 q;
  if ( k > 2.5 && k < 3.5 ) { vec3 n = normalize( aD.xyz ), u = normalize( abs( n.y ) < 0.9 ? cross( n, vec3( 0.0, 1.0, 0.0 ) ) : cross( n, vec3( 1.0, 0.0, 0.0 ) ) ), w = cross( n, u ); q = viewMatrix * vec4( aP.xyz + ( u * vP.x + w * vP.y ) * aP.w, 1.0 ); }
  else if ( k > 4.5 && k < 5.5 ) q = viewMatrix * vec4( aP.xyz + vec3( vP.x, 0.0, vP.y ) * aP.w, 1.0 );
  else if ( k > 3.5 && k < 4.5 || k > 6.5 ) { vec4 a = viewMatrix * vec4( aP.xyz, 1.0 ), b = viewMatrix * vec4( aP.xyz + aD.xyz * aD.w, 1.0 ); vec3 w = normalize( b.xyz - a.xyz ), s = cross( w, normalize( - a.xyz ) ); s *= 1.0 / max( 0.2, length( s ) ); q = mix( a, b, vP.y * 0.5 + 0.5 ); q.xyz += s * vP.x * aP.w; }
  else { q = viewMatrix * vec4( aP.xyz, 1.0 ); float c = cos( aK.w ), s = sin( aK.w ); q.xy += mat2( c, s, - s, c ) * vP * aP.w; }
  vN = smoothstep( 0.7, 2.2, - q.z ); gl_Position = projectionMatrix * q; }`;
const FRAG = `uniform sampler2D uN; uniform float uT; uniform vec3 uSky; varying vec2 vP; varying vec4 vC; varying vec4 vK; varying float vN;
void main() { float k = vK.x, age = vK.y, sd = vK.z, r = length( vP ); vec4 o = vec4( 0.0 );
  if ( k < 1.5 ) { if ( r > 1.0 ) discard; vec2 u = vP * 0.23 + vec2( sd, sd * 1.7 ); vec2 a = texture2D( uN, u + vec2( 0.0, age * 0.05 ) ).rg; float n = mix( a.x, texture2D( uN, u * 2.3 - vec2( age * 0.09, sd ) ).g, 0.38 ), d = 1.0 - r * r;
    float e = smoothstep( 0.34 + age * 0.22, 0.72 + age * 0.22, d * 0.86 + ( n - 0.5 ) * 1.05 ); float lit = clamp( 0.62 + 0.38 * vP.y + ( a.y - 0.5 ) * 0.9, 0.12, 1.25 );
    if ( k < 0.5 ) { o.a = e * vC.a; o.rgb = vC.rgb * uSky * lit * o.a; }
    else { float h = clamp( d * 0.75 + ( n - 0.42 ) * 1.5 + 0.42 - age * 1.5, 0.0, 1.0 ); vec3 f = vec3( 2.6 * smoothstep( 0.0, 0.42, h ), 1.55 * smoothstep( 0.16, 0.85, h ), 0.95 * smoothstep( 0.55, 1.0, h ) ); float fade = smoothstep( 1.0, 0.72, age ); o.a = e * vC.a * fade * mix( 0.88, 0.55, h ); o.rgb = ( vec3( 0.05, 0.047, 0.045 ) * uSky * lit * 0.9 + f * vC.rgb ) * e * vC.a * fade; } }
  else if ( k < 2.5 ) { float g = max( 0.0, 1.0 - r ); o.rgb = vC.rgb * vC.a * ( g * g * g + 0.5 * exp( - r * r * 30.0 ) ); }
  else if ( k < 3.5 ) { if ( r > 1.0 ) discard; float a = atan( vP.y, vP.x ), s = 0.72 + 0.28 * sin( a * 4.0 + uT * 31.0 ), d = smoothstep( 1.0, 0.95, r ) * smoothstep( 0.03, 0.26, r ), y = smoothstep( 0.90, 0.92, r ) * smoothstep( 0.965, 0.945, r ); float q = vC.a * d * ( 0.24 * s + 0.16 * y ); o = vec4( mix( vec3( 0.02 ), vec3( 0.75, 0.55, 0.06 ), y ) * uSky * q, q ); }
  else if ( k < 4.5 ) { float t = vP.y * 0.5 + 0.5, w = mix( 0.62, 0.14, t ), x = abs( vP.x ) / w, c = smoothstep( 1.0, 0.0, x ), n = texture2D( uN, vec2( vP.x * 0.3 + sd, t * 0.6 - uT * 3.0 ) ).r; float dia = 0.75 + 0.45 * cos( t * 26.0 - 0.6 ) * smoothstep( 0.75, 0.05, t ), b = c * c * ( 1.0 - t ) * ( 0.6 + 0.8 * n ) * smoothstep( 0.0, 0.05, t ); o.rgb = ( vC.rgb * b * dia * 1.5 + vec3( 1.0, 0.96, 0.9 ) * pow( c, 5.0 ) * pow( 1.0 - t, 2.5 ) * 1.4 ) * vC.a; }
  else if ( k < 5.5 ) { float q = smoothstep( 0.6, 0.93, r ) * smoothstep( 1.0, 0.95, r ); o = vec4( vC.rgb * uSky, 0.6 ) * q * vC.a * ( 1.0 - age ); }
  else if ( k < 6.5 ) { if ( r > 1.0 ) discard; float n = texture2D( uN, vP * 0.34 + sd ).r, e = smoothstep( 0.18, 0.34, 1.0 - r * r + ( n - 0.5 ) * 0.5 ); vec3 q = vec3( vP, sqrt( max( 0.0, 1.0 - r * r ) ) ); o.a = e * vC.a; o.rgb = vC.rgb * uSky * ( 0.72 + 0.32 * q.y + 0.35 * ( n - 0.5 ) ) * o.a; }
  else if ( k > 7.5 ) { float t = vP.y * 0.5 + 0.5, c = smoothstep( 1.0, 0.25, abs( vP.x ) / mix( 0.07, 1.0, t ) ); o.rgb = vC.rgb * vC.a * c * mix( 1.0, 0.3, t ) * smoothstep( 1.0, 0.9, t ); }
  else { float x = 1.0 - abs( vP.x ), y = 1.0 - abs( vP.y ); o.rgb = vC.rgb * vC.a * x * x * smoothstep( 0.0, 0.5, y ); }
  gl_FragColor = o * vN; }`;
export class Boom {
  constructor(H) { this.H = H; this.L = Array.from({ length: MOST }, () => ({ k: 0, t: 0, long: 0, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 0, grow: 0, fall: 0, drag: 0, r: 1, g: 1, b: 1, a: 1, q: 0, wq: 0, sd: 0, d: 0, dx: 0, dy: 1, dz: 0, len: 0, wait: 0 })); this.n = 0; this.stay = 0; this.S = new Float32Array(64 * 13); this.order = new Int16Array(MOST + 64); this.dist = new Float32Array(MOST + 64); this.t = 0; this.jobs = Array.from({ length: 4 }, () => ({ t: 9, size: 1, p: V(), n: 0 })); }
  async load() {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.D = new Float32Array((MOST + 64) * 16); const I = this.I = new THREE.InstancedInterleavedBuffer(this.D, 16); I.setUsage(THREE.DynamicDrawUsage); ['aP', 'aC', 'aK', 'aD'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(I, 4, i * 4))); g.boundingSphere = new THREE.Sphere(V(), 1e5); g.instanceCount = 0;
    this.U = { uN: { value: await cloud(this.H.bite || step) }, uT: { value: 0 }, uSky: { value: new THREE.Color(1, 1, 1) } }; const m = this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false, toneMapped: false }));
    m.name = 'army: fire and smoke'; m.renderOrder = 7; m.frustumCulled = false; m.userData.live = true; m.raycast = () => {}; const G = new THREE.Group(); G.add(m); if (this.H.ready) await this.H.ready(G); if (this.H.o && this.H.o.renderer) this.H.o.renderer.initTexture(this.U.uN.value); m.visible = false; this.H.g.scene.add(m);
    this.hemi = []; this.H.g.scene.traverse(o => { if (o.isHemisphereLight) this.hemi.push(o); }); }
  one(k, x, y, z, s, long) { let o; if (this.n < MOST) o = this.L[this.n++]; else { let b = 0; for (let i = 1; i < MOST; i += 3) if (this.L[i].t / this.L[i].long > this.L[b].t / this.L[b].long) b = i; o = this.L[b]; } o.k = k; o.t = 0; o.x = x; o.y = y; o.z = z; o.s = s; o.long = long; o.u = o.v = o.w = 0; o.grow = 0; o.fall = 0; o.drag = 1.5; o.r = o.g = o.b = 1; o.a = 1; o.q = rnd(0, 6.28); o.wq = rnd(-0.5, 0.5); o.sd = Math.random(); o.len = 0; o.wait = 0; return o; }
  // dark: 0 white steam, 1 as black as a tyre fire
  smoke(p, s = 0.5, dark = 0.7, long = 2.2, a = 0.6) { const o = this.one(SMOKE, p.x + rnd(-0.15, 0.15) * s, p.y + rnd(-0.1, 0.1) * s, p.z + rnd(-0.15, 0.15) * s, s, long * rnd(0.8, 1.2)); o.u = rnd(-0.3, 0.3); o.v = rnd(0.5, 1.2); o.w = rnd(-0.3, 0.3); o.grow = 1.1; o.drag = 0.6; const c = 0.78 - 0.68 * dark; o.r = c; o.g = c * 0.99; o.b = c * 0.98; o.a = a; return o; }
  fire(p, s = 0.5, v = null, long = 0.6) { const o = this.one(FIRE, p.x, p.y, p.z, s, long * rnd(0.8, 1.2)); if (v) { o.u = v.x; o.v = v.y; o.w = v.z; } o.v += 0.8; o.grow = 0.8; return o; }
  spark(p, v, s = 0.05, long = 0.8, r = 3, g = 1.6, b = 0.5) { const o = this.one(STREAK, p.x, p.y, p.z, s, long); o.u = v.x; o.v = v.y; o.w = v.z; o.fall = 9; o.drag = 0.5; o.r = r; o.g = g; o.b = b; o.len = 0.05; return o; }
  foam(p, s = 0.2, v = null, long = 1, a = 0.95) { const o = this.one(FOAM, p.x, p.y, p.z, s, long * rnd(0.8, 1.2)); if (v) { o.u = v.x; o.v = v.y; o.w = v.z; } o.fall = 6; o.drag = 1; o.grow = 0.7; o.a = a; o.r = 0.95; o.g = 0.98; o.b = 1; return o; }
  glow(p, s, long, r, g, b) { const o = this.one(GLOW, p.x, p.y, p.z, s, long); o.drag = 0; o.r = r; o.g = g; o.b = b; o.grow = 0.5; return o; }
  ring(p, s, a = 0.5) { const o = this.one(RING, p.x, p.y, p.z, s * 0.15, 0.7); o.drag = 0; o.len = s; o.a = a; o.r = o.g = o.b = 0.9; return o; }
  splat(p, n = 14, s = 0.3) { for (let i = 0; i < n; i++) this.foam(p, rnd(0.4, 1.1) * s, _v.set(rnd(-2.4, 2.4), rnd(0.2, 3), rnd(-2.4, 2.4)), rnd(0.5, 1.1)); }

  // A PROPER BIG ONE. size 1: a rocket going off, 2.4: a helicopter
  bang(at, size = 2) {
    const s = size; this.glow(at, 3.6 * s, 0.26, 1.5, 0.95, 0.5); this.ring(_v.copy(at).setY(at.y - 0.2 * s), 4.2 * s, 0.5); let n = Math.round(7 + 3.5 * s); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), e = rnd(-0.35, 1), k = rnd(0.5, 3.4) * s, o = this.fire(_v.set(at.x + Math.cos(a) * 0.3 * s, at.y + e * 0.3 * s, at.z + Math.sin(a) * 0.3 * s), rnd(0.55, 1.0) * s, null, rnd(0.75, 1.25)); o.u = Math.cos(a) * k; o.v = 1.1 * s + e * k; o.w = Math.sin(a) * k; o.drag = 2.6; o.grow = 0.85; }
    n = Math.round(6 + 3 * s); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), k = rnd(0.6, 2.4) * s, o = this.smoke(at, rnd(0.7, 1.15) * s, rnd(0.72, 1), rnd(2.4, 4.2), 0.72); o.u = Math.cos(a) * k; o.w = Math.sin(a) * k; o.v = rnd(0.8, 2.2) * s; o.drag = 1.5; o.grow = 0.65; o.wait = rnd(0.12, 0.35); }
    n = Math.round(12 + 9 * s); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), k = rnd(3, 9) * Math.sqrt(s); this.spark(at, _v.set(Math.cos(a) * k, rnd(1, 9) * Math.sqrt(s), Math.sin(a) * k), rnd(0.03, 0.07) * Math.sqrt(s), rnd(0.6, 1.5)); }
    const j = this.jobs.reduce((a, b) => (b.t > a.t ? b : a)); j.t = 0; j.size = s; j.p.copy(at); j.n = 0; }

  // (these last just the one picture)
  put(k, x, y, z, s, r, g, b, a, dx = 0, dy = 1, dz = 0, len = 0, sd = 0) { if (this.stay >= 64) return; const o = this.stay++ * 13, S = this.S; S[o] = k; S[o + 1] = x; S[o + 2] = y; S[o + 3] = z; S[o + 4] = s; S[o + 5] = r; S[o + 6] = g; S[o + 7] = b; S[o + 8] = a; S[o + 9] = dx; S[o + 10] = dy; S[o + 11] = dz; S[o + 12] = len + sd * 1e-4; }
  disc(p, n, r, a) { this.put(DISC, p.x, p.y, p.z, r, 1, 1, 1, a, n.x, n.y, n.z, 0); }
  flame(p, d, len, wide, a, r = 1.6, g = 0.62, b = 0.22) { this.put(FLAME, p.x, p.y, p.z, wide, r, g, b, a, d.x, d.y, d.z, len); }
  // (a searchlight, from p along d: how long, how wide at the far end)
  cone(p, d, len, wide, a, r = 1, g = 0.97, b = 0.86) { this.put(CONE, p.x, p.y, p.z, wide, r, g, b, a, d.x, d.y, d.z, len); }
  lamp(p, s, r, g, b, a = 1) { this.put(GLOW, p.x, p.y, p.z, s, r, g, b, a); }

  update(dt) {
    if (!this.m) return; this.t += dt; for (const j of this.jobs) if (j.t < 2.6) { j.t += dt; const want = Math.floor(j.t * 6); while (j.n < want) { j.n++; const f = 1 - j.t / 2.6; const o = this.smoke(_v.copy(j.p).setY(j.p.y + 0.3 * j.size), (0.45 + 0.35 * f) * j.size, 0.9, 3, 0.55); o.v = rnd(1.4, 2.4); if (f > 0.35) this.fire(_v.set(j.p.x + rnd(-0.6, 0.6) * j.size, j.p.y - 0.1 * j.size, j.p.z + rnd(-0.6, 0.6) * j.size), 0.4 * j.size * f + 0.15, null, 0.55); } }
    const L = this.L; for (let i = this.n - 1; i >= 0; i--) { const o = L[i]; if (o.wait > 0) { o.wait -= dt; continue; } o.t += dt; if (o.t >= o.long) { this.n--; L[i] = L[this.n]; L[this.n] = o; continue; } const e = Math.exp(-o.drag * dt); o.u *= e; o.w *= e; o.v = o.v * e - o.fall * dt; o.x += o.u * dt; o.y += o.v * dt; o.z += o.w * dt; o.q += o.wq * dt; }
    const all = this.n + this.stay, m = this.m; if (!all) { m.visible = false; m.geometry.instanceCount = 0; return; } const E = this.H.eye, O = this.order, X = this.dist, S = this.S; let n = 0;
    // (furthest first)
    for (let i = 0; i < all; i++) { let x, y, z; if (i < this.n) { const o = L[i]; if (o.wait > 0) continue; x = o.x; y = o.y; z = o.z; } else { const o = (i - this.n) * 13; x = S[o + 1]; y = S[o + 2]; z = S[o + 3]; } X[i] = (x - E.x) ** 2 + (y - E.y) ** 2 + (z - E.z) ** 2; O[n++] = i; } this.sort(O, X, n);
    const D = this.D; for (let k = 0; k < n; k++) { const i = O[k], q = k * 16; if (i < this.n) { const o = L[i], f = o.t / o.long, g = o.k; D[q] = o.x; D[q + 1] = o.y; D[q + 2] = o.z; D[q + 3] = g === RING ? o.s + (o.len - o.s) * (1 - (1 - f) * (1 - f)) : o.s * (1 + o.grow * (1 - Math.exp(-o.t * 1.9)) * 1.6); D[q + 4] = o.r; D[q + 5] = o.g; D[q + 6] = o.b; D[q + 7] = o.a * (g === SMOKE ? Math.min(1, o.t * 7) * (1 - f) * (1 - f * 0.4) : g === FIRE ? Math.min(1, o.t * 14 + 0.3) : g === GLOW ? (1 - f) * (1 - f) : g === FOAM ? Math.min(1, (1 - f) * 3) : g === STREAK ? 1 - f : 1); D[q + 8] = g; D[q + 9] = f; D[q + 10] = o.sd; D[q + 11] = o.q; if (g === STREAK) { D[q + 12] = o.u; D[q + 13] = o.v; D[q + 14] = o.w; D[q + 15] = o.len; } }
      else { const o = (i - this.n) * 13; D[q] = S[o + 1]; D[q + 1] = S[o + 2]; D[q + 2] = S[o + 3]; D[q + 3] = S[o + 4]; D[q + 4] = S[o + 5]; D[q + 5] = S[o + 6]; D[q + 6] = S[o + 7]; D[q + 7] = S[o + 8]; D[q + 8] = S[o]; D[q + 9] = 0; D[q + 10] = 0.3; D[q + 11] = 0; D[q + 12] = S[o + 9]; D[q + 13] = S[o + 10]; D[q + 14] = S[o + 11]; D[q + 15] = S[o + 12]; } }
    this.stay = 0; const I = this.I; I.clearUpdateRanges(); I.addUpdateRange(0, n * 16); I.needsUpdate = true; m.geometry.instanceCount = n; m.visible = n > 0; this.U.uT.value = this.t % 1000; { const h = this.hemi[0]; if (h) { const k = clamp(0.35 + h.intensity * 0.55, 0.4, 1.15); this.U.uSky.value.copy(h.color).lerp(_w, 0.6).multiplyScalar(k); } } }
  // (a shell sort: nothing made, and quick when it's nearly in order already)
  sort(O, X, n) { for (let g = n >> 1; g > 0; g >>= 1) for (let i = g; i < n; i++) { const v = O[i], d = X[v]; let j = i; while (j >= g && X[O[j - g]] < d) { O[j] = O[j - g]; j -= g; } O[j] = v; } }
  get any() { return this.n + this.stay > 0; }
  clear() { this.n = this.stay = 0; for (const j of this.jobs) j.t = 9; if (this.m) { this.m.visible = false; this.m.geometry.instanceCount = 0; } }
  dispose() { this.clear(); if (this.m) { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.U.uN.value.dispose(); this.m = null; } }
}
const _w = new THREE.Color(1, 1, 1);
