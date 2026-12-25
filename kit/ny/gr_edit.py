import re
p='js/blades.js'; s=open(p).read()
a=s.index("const N = 160"); b=s.index("export class Lawn")
new=r'''const N = 160, CELL = 0.1, LOTS = [[3.8, 900], [10, 1600]];      // (how big each patch is that repeats, and how many tufts are in it)
// (the park's own ground, just as levels/park_mat.js colours it and lights it, spot by spot: its light and dark patches, the long shadows, the moon's blue and the lamps after dark. So blades out there are always the colour of what they're standing on)
const PARK = `uniform sampler2D uWear, tGlow; uniform vec4 uGlowAt; uniform float uDark, uLampsOn;
vec3 park( vec3 p, vec3 c ) { vec2 q = p.xz, A = textureLod( uWear, q * 0.0217, 0.0 ).rg, B = textureLod( uWear, q * 0.173 + 0.37, 2.5 ).rg; float a = sin( q.x * 0.21 + sin( q.y * 0.17 ) * 2.1 ) * sin( q.y * 0.26 + sin( q.x * 0.13 ) * 1.7 ), b = sin( q.x * 0.93 + q.y * 0.41 + a * 2.2 ) * sin( q.y * 0.81 - q.x * 0.33 ), up;
  c *= ( 1.0 + ( a * 0.62 + b * 0.38 ) * vec3( 0.2, 0.145, 0.13 ) ) * mix( vec3( 1.0 ), mix( vec3( 0.86, 0.98, 0.74 ), vec3( 1.24, 1.10, 0.92 ), smoothstep( 0.25, 0.8, A.r * 0.7 + B.r * 0.3 ) ), 0.8 ) * vec3( 0.77, 1.10, 0.62 ) * max( 0.12, 1.0 + ( B.g - 0.5 ) * 1.32 + ( A.g - 0.5 ) * 0.72 ); c = mix( vec3( dot( c, vec3( 0.27, 0.60, 0.13 ) ) ), c, 0.80 );
  float s = min( far( p, up ), inSun( p + uTo * 0.1 ) ); vec3 o = c * ( uHi * ( 1.0 + 0.22 * uTo.y ) * up * mix( vec3( 1.10, 1.0, 0.86 ), vec3( 1.0 ), up ) + uSun * uTo.y * s ); o = mix( o, dot( o, vec3( 0.25, 0.65, 0.10 ) ) * vec3( 0.86, 1.06, 1.42 ), 0.55 * uDark );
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
  vec3 p = at + r * position.x * 0.05 * big * mix( 0.6, 1.0, k ) + up * position.y * h; p += position.y * ( xmWind( p, vec2( 0.012, 0.0016 ) ) + 0.8 * lean( p, uH ) ); vUv = vec4( uAt.xy + uAt.zw * vec2( 0.18 + 0.64 * l1 + 0.17 * position.x, 1.0 - position.y ), position.yx ); gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`;

// (each is a hand's breadth of the picture, a different bit of it every time: round at the top and thin at the sides, so it's a tuft and not a strip cut out of a lawn. The bottom of it melts away unevenly into the ground, so it's blades coming up out of the lawn
// and not a row of them stood on it; and they're the lawn's colour, a little of their own)
const FRAG = (soft) => `uniform sampler2D map; uniform vec3 uMean; varying vec4 vUv; varying vec3 vC;
void main() { vec4 q = texture2D( map, vUv.xy ); vec2 z = vUv.xy * vec2( textureSize( map, 0 ) ); float m = max( length( dFdx( z ) ), length( dFdy( z ) ) ), a = ( q.a - 0.5 ) * clamp( 1.2 / m, 1.0, 8.0 ) + 0.5; a *= smoothstep( 0.02, 0.34 + 0.22 * sin( z.x * 0.05 ) * sin( z.x * 0.13 ), vUv.z ) * smoothstep( 1.0, 0.6, abs( vUv.w ) + 0.35 * vUv.z * vUv.z ); if ( a < ${soft ? '0.06' : '0.5'} ) discard;
  vec3 c = q.rgb / uMean; c = mix( vec3( dot( c, vec3( 0.25, 0.65, 0.10 ) ) ), c, 0.3 ); gl_FragColor = vec4( c * vC, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

'''
s=s[:a]+new+s[b:]
s=s.replace("constructor({ ground, kinds }, light, wind, lean, make) { this.ground = ground;","constructor({ ground, kinds, wear }, light, wind, lean, make) { this.ground = ground;")
s=s.replace("VERT(light, wind, lean), FRAG, {","VERT(light, wind, lean, wear), FRAG, { ...(wear && { uWear: wear, tGlow: NIGHT.glow, uGlowAt: NIGHT.glowAt, uDark: NIGHT.night, uLampsOn: NIGHT.lamps }),")
s=s.replace("import AT from './greenpage.js';","import AT from './greenpage.js'; import { NIGHT } from './nightly.js';")
s=s.replace("//   kinds                 [{ colour","//   wear                  the picture of how the park's ground has weathered (levels/park_mat.js), if kind 3 is the park's: then its blades are coloured and lit just as that ground is\n//   kinds                 [{ colour")
open(p,'w').write(s)
p='js/levels/park_mat.js'; s=open(p).read()
s=s.replace("// (the car you're in, if you are: crash.js says, every picture)\n","export const WEAR = U.tW;      // (how the ground has weathered, for the blades of grass stood on it: blades.js)\n// (the car you're in, if you are: crash.js says, every picture)\n",1); open(p,'w').write(s)
p='js/greens_sandybay.js'; s=open(p).read()
s=s.replace("import { SUN, SUNNY, shade as LONG } from './levels/outsun.js';","import { SUN, SUNNY, shade as LONG } from './levels/outsun.js'; import { WEAR } from './levels/park_mat.js';",1)
s=s.replace("k: [0.91, 0.96, 0.89], h: 0.068 }","k: [1, 1, 1], h: 0.056 }",1).replace("k: [0.94, 0.98, 0.91], h: 0.038 }, { colour: [0.164, 0.225, 0.028], h: 0.065 }]","k: [1, 1, 1], h: 0.036 }, { colour: [0.130, 0.242, 0.0437], h: 0.054 }], wear: WEAR",1); open(p,'w').write(s)
