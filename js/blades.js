// THE GRASS ROUND YOUR FEET (js/greens.js): real blades standing on the lawn's own picture, wherever you are on it, the same colour as it is, thick where you're stood and fewer and shorter further off until
// there's only the picture left, so there's no edge to where they stop. They're the same few hundred little tufts all the time: each one that's left behind you is put down again in front, always in
// the same places (a patch of grass that repeats, with you in the middle), all on the graphics chip. What's grass, what sort, and how high it is come from a small map of the ground round you
//   ground(x, z, out)     says what's at a spot: out.kind (0 not grass; 1, 2, 3 which of the kinds), out.y
//   wear                  the picture of how the park's ground has weathered (levels/park_mat.js), if kind 3 is the park's: then its blades are coloured and lit just as that ground is
//   kinds                 [{ colour (the ground's own, 0 to 1, linear), h: how tall, of: what the ground there is made of, if it's one of the house's own (then they're lit by the very picture of the light it's lit by: lightout.js), k: how much of its colour }]
import * as THREE from 'three';
import AT from './greenpage.js'; import { NIGHT } from './nightly.js';

export const CELL = 0.1; const N = 160, LOTS = [[3.8, 1250], [10, 1600]];      // (how big each patch is that repeats, and how many tufts are in it)
// (the park's own ground, just as levels/park_mat.js colours it and lights it, spot by spot: its light and dark patches, the long shadows, the moon's blue and the lamps after dark. So blades out there are always the colour of what they're standing on)
const PARK = `uniform sampler2D uWear, tGlow; uniform vec4 uGlowAt; uniform float uDark, uLampsOn;
vec3 park( vec3 p, vec3 c ) { vec2 q = p.xz, A = textureLod( uWear, q * 0.0217, 0.0 ).rg, B = textureLod( uWear, q * 0.173 + 0.37, 2.5 ).rg; float a = sin( q.x * 0.21 + sin( q.y * 0.17 ) * 2.1 ) * sin( q.y * 0.26 + sin( q.x * 0.13 ) * 1.7 ), b = sin( q.x * 0.93 + q.y * 0.41 + a * 2.2 ) * sin( q.y * 0.81 - q.x * 0.33 ), up;
  c *= ( 1.0 + ( a * 0.62 + b * 0.38 ) * vec3( 0.2, 0.145, 0.13 ) ) * mix( vec3( 1.0 ), mix( vec3( 0.86, 0.98, 0.74 ), vec3( 1.24, 1.10, 0.92 ), smoothstep( 0.25, 0.8, A.r * 0.7 + B.r * 0.3 ) ), 0.8 ) * vec3( 0.77, 1.10, 0.62 ) * max( 0.12, 1.0 + ( B.g - 0.5 ) * 1.32 + ( A.g - 0.5 ) * 0.72 ); c = mix( vec3( dot( c, vec3( 0.27, 0.60, 0.13 ) ) ), c, 0.80 );
  float s = min( far( p, up ), inSun( p + uTo * 0.16 + vec3( 0.0, 0.08, 0.0 ) ) ); vec3 o = c * ( uHi * ( 1.0 + 0.22 * uTo.y ) * up * mix( vec3( 1.10, 1.0, 0.86 ), vec3( 1.0 ), up ) + uSun * uTo.y * s ); o = mix( o, dot( o, vec3( 0.25, 0.65, 0.10 ) ) * vec3( 0.86, 1.06, 1.42 ), 0.55 * uDark );
  if ( uLampsOn > 0.0 ) { vec2 g = textureLod( tGlow, ( q - uGlowAt.xy ) * uGlowAt.zw, 0.0 ).rg; o += mix( c, vec3( dot( c, vec3( 0.3, 0.6, 0.1 ) ) ), 0.35 ) * vec3( 1.0, 0.70, 0.40 ) * ( g.r * g.r * smoothstep( 0.0, 1.0, ( uLampsOn * 1.04 - g.g ) * 25.0 ) * 2.1 ); }
  return o; }`;
const VERT = (light, wind, lean, wear) => `attribute vec4 aG; uniform vec4 uH; uniform sampler2D uLawn; uniform vec4 uKind[ 3 ], uAt; varying vec4 vUv; varying vec3 vC;
${wind}
${lean}
${light}
uniform sampler2D xmOutPic;
${wear ? PARK : ''}
void main() { float P = position.z; vec2 g = aG.xy * P, q = g + floor( ( uH.xz - g ) / P + 0.5 ) * P; float l1 = fract( aG.w * 7.31 ), l2 = fract( aG.w * 23.7 ), d = distance( vec3( q.x, uH.y - 1.6, q.y ), uH.xyz ) - 1.2, R = P * 0.5 * ( 0.38 + 0.60 * aG.w ) - 0.2, k = smoothstep( R, R * 0.55, d );
  gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vUv = vec4( 0.0 ); vC = vec3( 0.0 ); if ( k <= 0.0 ) return;
  vec4 m = texelFetch( uLawn, ivec2( mod( floor( q * ${(1 / CELL).toFixed(1)} ), ${N}.0 ) ), 0 ); int kind = int( m.r * 255.0 + 0.5 ); if ( kind == 0 ) return; vec4 K = uKind[ kind - 1 ];
  float a = aG.z * 6.28318, h = K.w * ( 0.72 + 0.56 * l1 ) * mix( 0.15, 1.0, k ), big = P > 5.0 ? 1.25 : 1.0, f = kind < 3 ? xmU[ 1 ].w : 0.0; vec3 r = vec3( cos( a ), 0.0, sin( a ) ), up = normalize( vec3( - r.z, 1.5 - 0.9 * l2, r.x ) ), at = vec3( q.x, ( m.g * 255.0 * 256.0 + m.b * 255.0 ) * 0.00025 - 8.0, q.y ), c = vec3( 0.0 ), s;
  ${wear ? 'if ( kind == 3 ) c = park( at, K.rgb ); else ' : ''}if ( f < 1.0 ) lit( at + vec3( 0.0, 0.03, 0.0 ), vec3( 0.0, 1.0, 0.0 ), normalize( uH.xyz - at ), K.rgb, 1.0, c, s );
  if ( f > 0.0 ) { vec2 j = clamp( at.xz, xmU[ 6 ].xy, xmU[ 6 ].zw ); vec3 e = textureLod( xmOutPic, all( lessThan( abs( j - xmU[ 4 ].xy ), xmU[ 4 ].zw ) ) ? xmU[ 3 ].xy + j * xmU[ 3 ].zw : xmU[ 5 ].xy + j * xmU[ 5 ].zw, 0.0 ).rgb * xmU[ 9 ].xyz * ( xmU[ 2 ].y * 0.31831 ); float o; vec3 w = skyAt( at, vec3( 0.0, 1.0, 0.0 ), o ); c = mix( c, quiet( K.rgb, o ) * mix( min( e, w ), e, inSun( at + uTo * 0.1 ) ), f ); }
  vC = c * mix( 1.0, ( 0.93 + 0.14 * l2 ) * ( 0.90 + 0.24 * position.y ), k );
  vec3 p = at + r * position.x * 0.062 * big * mix( 0.6, 1.0, k ) + up * position.y * h; p += position.y * ( xmWind( p, vec2( 0.012, 0.0016 ) ) + 0.8 * lean( p, uH ) ); vUv = vec4( uAt.xy + uAt.zw * vec2( 0.2 + 0.6 * l1 + 0.2 * position.x, 1.0 - position.y ), position.yx ); gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`;

// (each is a hand's breadth of the picture, a different bit of it every time: round at the top and thin at the sides, so it's a tuft and not a strip cut out of a lawn. The bottom of it melts away unevenly into the ground, so it's blades coming up out of the lawn
// and not a row of them stood on it; and they're the lawn's colour, a little of their own)
const FRAG = (soft) => `uniform sampler2D map; uniform vec3 uMean; varying vec4 vUv; varying vec3 vC;
void main() { vec4 q = texture2D( map, vUv.xy ); vec2 z = vUv.xy * vec2( textureSize( map, 0 ) ); float m = max( length( dFdx( z ) ), length( dFdy( z ) ) ), a = ( q.a - 0.5 ) * clamp( 1.2 / m, 1.0, 8.0 ) + 0.5; a *= smoothstep( 0.02, 0.34 + 0.22 * sin( z.x * 0.05 ) * sin( z.x * 0.13 ), vUv.z ) * smoothstep( 1.0, 0.6, abs( vUv.w ) + 0.35 * vUv.z * vUv.z ); if ( a < ${soft ? '0.06' : '0.5'} ) discard;
  vec3 c = q.rgb / uMean; c = mix( vec3( dot( c, vec3( 0.25, 0.65, 0.10 ) ) ), c, 0.3 ); gl_FragColor = vec4( c * vC, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Lawn {
  constructor({ ground, kinds, wear }, light, wind, lean, make) { this.ground = ground; const A = AT.gr2, r = A.r, px = 1.5 / 2048;
    const P = [], G = [], I = []; let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const [size, n] of LOTS) { const m = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) { const g = [(i % m + rnd()) / m, (Math.floor(i / m) + rnd()) / m, rnd(), rnd()].map(v => Math.min(65535, v * 65536 | 0)), b = P.length / 3; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x, y, size); G.push(...g); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aG', new THREE.BufferAttribute(new Uint16Array(G), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.data = new Uint8Array(N * N * 4); const t = this.map = new THREE.DataTexture(this.data, N, N); t.minFilter = t.magFilter = THREE.NearestFilter; t.userData.keep = true; t.needsUpdate = true;
    const mean = A.mean.map(v => v * A.g); this.mat = make('the grass', VERT(light, wind, lean, wear), FRAG, { ...(wear && { uWear: wear, tGlow: NIGHT.glow, uGlowAt: NIGHT.glowAt, uDark: NIGHT.night, uLampsOn: NIGHT.lamps }), uMean: { value: new THREE.Vector3(...mean) }, uLawn: { value: t }, uAt: { value: new THREE.Vector4(r[0] + px, r[1], r[2] - 2 * px, r[3]) }, uKind: { value: [0, 1, 2].map(i => { const k = kinds[i] || kinds[0]; return new THREE.Vector4(...k.colour, k.h); }) } }); this.kinds = kinds; this.tone();
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = 'the grass'; m.frustumCulled = false; m.renderOrder = -1; m.matrixAutoUpdate = false; m.raycast = () => {}; this.x = this.z = null; this.row = this.nth = 0; this.busy = N; this.o = { kind: 0, y: 0 }; }
  // (the ground's colour, which may change: it's toned down when the real light's laid on it)
  tone() { this.kinds.forEach((k, i) => { const c = k.of && k.of.color; if (!c || k.was === c.r + c.g + c.b) return; k.was = c.r + c.g + c.b; const v = this.mat.uniforms.uKind.value[i]; v.set(k.colour[0] * c.r * k.k[0], k.colour[1] * c.g * k.k[1], k.colour[2] * c.b * k.k[2], k.h); }); }
  // (on a screen the creases and corners are shaded from how far off everything is (look.js), which put a dark smudge round every tuft: there they're painted on after the ground and leave no mark of how far off they are)
  over(r) { const vr = r.xr.isPresenting; this.mat.depthWrite = vr; this.mesh.renderOrder = vr ? -1 : 1; }
  one(i, j) { const o = this.o, D = this.data; o.kind = 0; o.y = 0; this.ground(i, j, o); const k = ((((j % N) + N) % N) * N + (((i % N) + N) % N)) * 4, y = Math.round((o.y + 8) * 4000), a = y >> 8, b = y & 255; if (D[k] === o.kind && (!o.kind || (D[k + 1] === a && D[k + 2] === b))) return false; D[k] = o.kind; D[k + 1] = a; D[k + 2] = b; return true; }
  // (the map goes with you: what's come into it since is looked up, and a couple of rows of the rest are looked at again each time, for bits of the park that have only just come)
  // (busy: something in it had changed, so all of it's gone over, two rows a picture. Once it's been right round and nothing has, a row every sixth picture is plenty to notice the next thing: it was a hundred and sixty spots, twice, in every picture there was)
  // (in: you're indoors, or over the roof: it still keeps up with you, so there isn't all of it to look up at once, in one picture, as you come out)
  follow(x, z, in_ = false) { const i0 = Math.floor(x / CELL) - N / 2, j0 = Math.floor(z / CELL) - N / 2; let new_ = false; if (this.x === null || Math.abs(i0 - this.x) > 2 || Math.abs(j0 - this.z) > 2) { const a = this.x, b = this.z; this.x = i0; this.z = j0; for (let j = j0; j < j0 + N; j++) for (let i = i0; i < i0 + N; i++) { if (a !== null && i >= a && i < a + N && j >= b && j < b + N) { i = a + N - 1; continue; } if (this.one(i, j)) new_ = true; } }
    else if (!in_ && (this.busy > 0 || (this.nth = (this.nth + 1) % 6) === 0)) { let same = true; for (let n = this.busy > 0 ? 2 : 1; n > 0; n--) { const j = this.z + this.row; this.row = (this.row + 1) % N; for (let i = this.x; i < this.x + N; i++) if (this.one(i, j)) same = false; } if (same) this.busy--; else { new_ = true; this.busy = N / 2; } } if (new_) this.map.needsUpdate = true; }
}
// A PLAN OF THE GROUND in a box x0..z1: what's on top at each spot, c metres apart, from flat things laid on it: [mesh, kind]. Only what's between lo and hi counts
export function* plan({ x0, x1, z0, z1 }, c, L, lo = -0.05, hi = 0.35) { const W = Math.ceil((x1 - x0) / c), H = Math.ceil((z1 - z0) / c), kind = new Uint8Array(W * H), top = new Float32Array(W * H).fill(lo); const a = new THREE.Vector3(), b = new THREE.Vector3(), e = new THREE.Vector3();
  for (const [m, k] of L) { const p = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : p.count; for (let t = 0; t < n; t += 3) { if (t % 768 === 0) yield; const [i, j, q] = I ? [I.getX(t), I.getX(t + 1), I.getX(t + 2)] : [t, t + 1, t + 2]; a.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld); e.fromBufferAttribute(p, q).applyMatrix4(m.matrixWorld); if (Math.abs(a.y - b.y) > 0.01 || Math.abs(a.y - e.y) > 0.01 || a.y < lo || a.y > hi) continue; const s = (b.x - a.x) * (e.z - a.z) - (b.z - a.z) * (e.x - a.x); if (Math.abs(s) < 1e-6) continue;
    const u0 = Math.max(0, Math.floor((Math.min(a.x, b.x, e.x) - x0) / c)), u1 = Math.min(W - 1, Math.floor((Math.max(a.x, b.x, e.x) - x0) / c)), v0 = Math.max(0, Math.floor((Math.min(a.z, b.z, e.z) - z0) / c)), v1 = Math.min(H - 1, Math.floor((Math.max(a.z, b.z, e.z) - z0) / c));
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const o = v * W + u; if (a.y < top[o]) continue; const x = x0 + (u + 0.5) * c, z = z0 + (v + 0.5) * c, f = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / s, g = ((x - a.x) * (e.z - a.z) - (z - a.z) * (e.x - a.x)) / s; if (f < -1e-4 || g < -1e-4 || f + g > 1.0001) continue; top[o] = a.y; kind[o] = k; } } }
  return { W, H, c, x0, z0, kind, top, at(x, z) { const u = Math.floor((x - x0) / c), v = Math.floor((z - z0) / c); return u < 0 || v < 0 || u >= W || v >= H ? -1 : v * W + u; } }; }
