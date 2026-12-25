// HOW THE CLATTERJACKS ARE DRAWN (foe.js): every part of every robot, and every bit that's been cut off one, in two drawings: the whole ones, and the ones with a cut through them.
// Each part's a SLOT: its shape, where it is, up to four planes it's been cut by, and the line the laser's drawing on it. The cut's a real one: whatever's past the plane isn't there, and the face it leaves is worked out for every dot of it
// (you're looking in through the cut when the first thing you'd see is the back of something: then what's there is the plane itself, so it's closed whatever the shape, at any angle, and as often as it's cut).
//   B = new Batch(shape, most)     shape: foe_shape.js. B.whole, B.cut the two meshes, sharing everything
//   i = B.take(kind, part)         a slot (or -1). B.copy(i) another just like it. B.free(i)
//   B.put(i, pos, quat)            where it is.  B.glow(i, eye, hot)  how bright its lights are, how hot all of it is
//   B.plane(i, nx, ny, nz, w, t)   cut: what's kept is where n.p + w > 0 (in the part's own space), glowing from time t.  B.burn(i, a, b, dir, t, heat) the line on it
//   B.link(i, j)                   what slot i hangs off is slot j (-1: nothing). With `soft` on its shape's corners, that much of each goes with j, so an elbow bends without a gap
//   o.flesh                        somebody, not something: a plain dark red end to a cut, and nothing in it glows
//   B.show(lists)                  once a picture: which are drawn, nearest first; the first so many of them throw shadows
import * as THREE from 'three'; import { Faces, SIDE, TILE, WAY } from './foe_face.js';
const ROW = 64, EACH = 8, PLANES = 4;
export { PLANES };

const PARS_V = `
uniform highp sampler2D fSlot;
varying vec3 vL; flat varying vec4 vGlow; flat varying vec4 vA; flat varying vec4 vB; flat varying vec4 vD;
#ifdef FOE_CUT
flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; flat varying vec4 vAge; flat varying vec3 vCam; flat varying vec3 vR0; flat varying vec3 vR1; flat varying vec3 vR2;
#endif
vec4 fRead( int i, int k ) { int j = i * ${EACH} + k; return texelFetch( fSlot, ivec2( j % ${ROW}, j / ${ROW} ), 0 ); }
#ifdef FOE_SOFT
attribute vec4 soft;
#endif
`;
// (a soft joint: this much of it turns with what it hangs off, about the joint)
const SOFT = `
#ifdef FOE_SOFT
mat3 fRel = mat3( 1.0 ); float fW = 0.0; if ( batchingMatrix[ 2 ].w > 0.5 ) { fRel = transpose( mat3( batchingMatrix ) ) * mat3( getBatchingMatrix( batchingMatrix[ 2 ].w - 1.0 ) ); fW = soft.x; }
#endif
`, BEND = `
#ifdef FOE_SOFT
transformed = mix( transformed, fRel * transformed, fW );
#endif
`, BENDN = `#include <beginnormal_vertex>
#ifdef FOE_SOFT
objectNormal = normalize( mix( objectNormal, fRel * objectNormal, fW ) );
#endif
`;
// (the bottom row of where-it-is is always 0 0 0 1: its lights ride along there)
const PLACE = `#include <batching_vertex>
${SOFT}int fI = int( getIndirectIndex( gl_DrawID ) + 0.5 ); vGlow = vec4( batchingMatrix[ 0 ].w, batchingMatrix[ 1 ].w, batchingMatrix[ 2 ].w, float( fI ) ); batchingMatrix[ 0 ].w = 0.0; batchingMatrix[ 1 ].w = 0.0; batchingMatrix[ 2 ].w = 0.0;
`;
const FILL = `#include <begin_vertex>
${BEND}vL = transformed; vA = fRead( fI, 5 ); vB = fRead( fI, 6 ); vD = fRead( fI, 7 );
#ifdef FOE_CUT
vP0 = fRead( fI, 0 ); vP1 = fRead( fI, 1 ); vP2 = fRead( fI, 2 ); vP3 = fRead( fI, 3 ); vAge = fRead( fI, 4 ); { mat3 m = mat3( batchingMatrix ); vCam = transpose( m ) * ( cameraPosition - batchingMatrix[ 3 ].xyz ); m = mat3( viewMatrix ) * m; vR0 = m[ 0 ]; vR1 = m[ 1 ]; vR2 = m[ 2 ]; }
#endif
`;
const PARS_F = `
uniform float fT; varying vec3 vL; flat varying vec4 vGlow; flat varying vec4 vA; flat varying vec4 vB; flat varying vec4 vD;
#ifdef FOE_CUT
flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; flat varying vec4 vAge; flat varying vec3 vCam; flat varying vec3 vR0; flat varying vec3 vR1; flat varying vec3 vR2; uniform mat4 projectionMatrix; uniform highp sampler2D fSlot; uniform sampler2D fMask;
void fEnter( vec4 P, float age, int i, vec3 d, inout float t, inout vec3 n, inout float a, inout int k ) { float dn = dot( P.xyz, d ); if ( dn > 1e-5 ) { float s = - ( dot( P.xyz, vCam ) + P.w ) / dn; if ( s > t ) { t = s; n = - P.xyz; a = age; k = i; } } }
// is that spot of the cut's plane really inside what was cut? (foe_face.js)
bool fFace( vec3 n, vec3 p, int k ) { int j = FOE_BASE + int( vGlow.w + 0.5 ) * ${PLANES} + k; vec4 m = texelFetch( fSlot, ivec2( j % ${ROW}, j / ${ROW} ), 0 ); if ( m.z <= 0.0 ) return false; if ( dot( n, vec3( ${WAY.join(', ')} ) ) < 0.0 ) n = - n; vec3 u = normalize( abs( n.y ) < 0.9 ? vec3( - n.z, 0.0, n.x ) : vec3( 0.0, n.z, - n.y ) );
  vec2 q = ( vec2( dot( u, p ), dot( cross( n, u ), p ) ) - m.xy ) * m.z; if ( min( q.x, q.y ) < 0.0 || max( q.x, q.y ) > 1.0 ) return false; float x = mod( m.w, ${SIDE}.0 ); return textureLod( fMask, ( vec2( x, ( m.w - x ) / ${SIDE}.0 ) + ( q * ${TILE - 2}.0 + 1.0 ) / ${TILE}.0 ) / ${SIDE}.0, 0.0 ).r > 0.5; }
#endif
// white hot, orange, red, and out
vec3 fHeat( float h ) { h = clamp( h, 0.0, 1.0 ); return vec3( 3.6 * smoothstep( 0.02, 0.62, h ), 3.1 * pow( h, 2.4 ), 3.0 * pow( h, 5.5 ) ); }
float fHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
// WHAT'S INSIDE: cables and pipes running down the limb, packed in a dark casting, in a skin of metal. p: across the limb; e: 0 in the middle to 1 at its skin
void fInside( vec2 p, float e, float along, out vec3 c, out float metal, out float rough, out float lift ) {
  vec2 g = p * 46.0, q = floor( g ); float best = 9.0, id = 0.0; for ( int j = -1; j < 2; j ++ ) for ( int i = -1; i < 2; i ++ ) { vec2 o = q + vec2( float( i ), float( j ) ); float h = fHash( o ); vec2 r = g - o - 0.5 - 0.34 * vec2( h - 0.5, fract( h * 17.3 ) - 0.5 ); float s = length( r ) / ( 0.3 + 0.24 * fract( h * 7.7 ) ); if ( s < best ) { best = s; id = h; } }
  c = vec3( 0.018, 0.019, 0.022 ); metal = 0.2; rough = 0.85; lift = 0.0;
  if ( best < 1.0 ) { float k = fract( id * 31.7 ); vec3 skin = k < 0.22 ? vec3( 0.42, 0.03, 0.02 ) : k < 0.4 ? vec3( 0.02, 0.09, 0.32 ) : k < 0.55 ? vec3( 0.5, 0.3, 0.02 ) : k < 0.8 ? vec3( 0.03 ) : vec3( 0.35, 0.36, 0.37 ); bool pipe = k >= 0.8;
    if ( best < 0.62 ) { if ( pipe ) { c = vec3( 0.006 ); rough = 0.4; } else { float w = step( 0.42, fHash( floor( p * 420.0 ) ) ); c = mix( vec3( 0.35, 0.13, 0.05 ), vec3( 0.95, 0.5, 0.26 ), w ); metal = 1.0; rough = 0.34; } } else { c = skin; metal = pipe ? 1.0 : 0.0; rough = pipe ? 0.3 : 0.5; } lift = 1.0 - best; }
  // (and here and there a solid lump of it instead: a casting, with a shaft through)
  vec2 b = p * 11.0; float bh = fHash( floor( b ) + 3.7 ); if ( bh < 0.36 ) { b = fract( b ); float rim = min( min( b.x, 1.0 - b.x ), min( b.y, 1.0 - b.y ) ), w = length( b - 0.5 ); metal = 1.0; rough = 0.42; lift = 0.5; c = rim < 0.07 ? vec3( 0.012 ) : vec3( 0.17, 0.17, 0.18 ) * ( 0.8 + 0.4 * step( 0.5, fract( ( b.x + b.y ) * 5.0 ) ) ); if ( w < 0.3 ) { c = w > 0.26 ? vec3( 0.012 ) : w > 0.12 ? vec3( 0.5, 0.49, 0.47 ) : vec3( 0.01 ); rough = 0.25; lift = 0.7; } }
  if ( e > 0.7 ) { float s = ( e - 0.7 ) / 0.3; if ( s < 0.24 ) { c = vec3( 0.012 ); metal = 0.0; rough = 0.9; } else if ( s < 0.5 ) { c = vec3( 0.32, 0.31, 0.3 ); metal = 1.0; rough = 0.42; } else if ( s < 0.6 ) { c = vec3( 0.02 ); metal = 0.0; } else { c = vec3( 0.56, 0.55, 0.53 ); metal = 1.0; rough = 0.24 + 0.2 * fHash( floor( vec2( along * 900.0, 3.0 ) ) ); } } }
// what bright metal has to shine back: the sky, a line of roofs and trees, and the ground
vec3 fSky( vec3 r, float rough, vec3 sky, vec3 ground ) { float b = 0.06 + rough * 0.7, a = atan( r.x, r.z ), roofs = 0.07 + 0.045 * sin( a * 5.0 ) + 0.03 * sin( a * 13.0 + 1.7 ); vec3 up = sky * mix( 1.45, 0.72, smoothstep( 0.0, 0.75, r.y ) ); up = mix( ground * 0.5, up, smoothstep( roofs - b, roofs + b, r.y ) ); return mix( ground * 0.85, up, smoothstep( - b, b, r.y ) ); }
`;
const START = `
float fCap = 0.0, fAge = 99.0; vec3 fN = vec3( 0.0, 1.0, 0.0 ), fP = vL; float fEdge = 9.0, fEdgeAge = 99.0;
#ifdef FOE_CUT
{ vec4 q = vec4( vL, 1.0 ), s = vec4( dot( vP0, q ), dot( vP1, q ), dot( vP2, q ), dot( vP3, q ) ); if ( min( min( s.x, s.y ), min( s.z, s.w ) ) < 0.0 ) discard;
  if ( s.x < fEdge ) { fEdge = s.x; fEdgeAge = vAge.x; } if ( s.y < fEdge ) { fEdge = s.y; fEdgeAge = vAge.y; } if ( s.z < fEdge ) { fEdge = s.z; fEdgeAge = vAge.z; } if ( s.w < fEdge ) { fEdge = s.w; fEdgeAge = vAge.w; } fEdgeAge = fT - fEdgeAge;
<<<<<<< HEAD
  float dep = gl_FragCoord.z; if ( ! gl_FrontFacing ) { vec3 d = vL - vCam; float t = 0.0; fEnter( vP0, vAge.x, d, t, fN, fAge ); fEnter( vP1, vAge.y, d, t, fN, fAge ); fEnter( vP2, vAge.z, d, t, fN, fAge ); fEnter( vP3, vAge.w, d, t, fN, fAge );
    if ( t > 0.0 && t < 1.0 ) { fCap = 1.0; fP = vCam + d * t; fAge = fT - fAge;
#ifndef FOE_FLESH
      vec4 c = projectionMatrix * vec4( - vViewPosition * t, 1.0 ); dep = c.z / c.w * 0.5 + 0.5;      // (somebody's keeps to where the far side of it is, or it's in front of the near side, seen from above the cut)
#endif
    } }
=======
  float dep = gl_FragCoord.z; if ( ! gl_FrontFacing ) { vec3 d = vL - vCam; float t = 0.0; int k = 0; fEnter( vP0, vAge.x, 0, d, t, fN, fAge, k ); fEnter( vP1, vAge.y, 1, d, t, fN, fAge, k ); fEnter( vP2, vAge.z, 2, d, t, fN, fAge, k ); fEnter( vP3, vAge.w, 3, d, t, fN, fAge, k );
    if ( t > 0.0 && t < 1.0 ) { fCap = 1.0; fP = vCam + d * t; fAge = fT - fAge; if ( fFace( fN, fP, k ) ) { vec4 c = projectionMatrix * vec4( - vViewPosition * t, 1.0 ); dep = c.z / c.w * 0.5 + 0.5; } } }      // (past the edge of it, it's only what's behind: as far back as it really is, so the front of the thing stays in front)
>>>>>>> ae694d246
  gl_FragDepth = dep; }
#endif
`;
const LOOK = `
float fAO = vColor.a; vec3 fShine = texture2D( roughnessMap, vRoughnessMapUv ).rgb; { float s = vMapUv.y * 1024.0; diffuseColor.rgb *= ( s > 256.0 && s < 448.0 ) || ( s > 656.0 && s < 688.0 ) ? mix( vColor.rgb, vec3( 0.83 ), fShine.b ) : vColor.rgb; }      // (paint's its own colour; what shows where it's worn off is just metal)
 totalEmissiveRadiance += vColor.rgb * fShine.r * vGlow.x; diffuseColor.rgb *= 1.0 - fShine.r;
#ifdef FOE_CUT
if ( fCap > 0.5 ) { float e = 0.0; vec3 nB = normalize( cross( dFdx( vL ), dFdy( vL ) ) ); float deep = abs( dot( vL - fP, nB ) ); e = 1.0 - clamp( deep / 0.05, 0.0, 1.0 ); vec3 c; float m, r, l; fInside( fP.xz + fP.y * 0.02, e, fP.x + fP.y + fP.z, c, m, r, l ); diffuseColor.rgb = c; metalnessFactor = m; roughnessFactor = r; fAO = 0.75; totalEmissiveRadiance = vec3( 0.0 );
#ifdef FOE_FLESH
  { float v = fHash( floor( fP.xz * 150.0 + fP.y * 70.0 ) ), w = 0.5 + 0.5 * sin( fP.x * 90.0 + sin( fP.z * 70.0 + fP.y * 40.0 ) * 2.0 ); diffuseColor.rgb = mix( vec3( 0.1, 0.002, 0.002 ), vec3( 0.2, 0.006, 0.005 ), w * 0.7 + v * 0.3 ) * ( e > 0.84 ? 0.35 : 1.0 ); metalnessFactor = 0.85; roughnessFactor = 0.5 + 0.2 * v; }
#endif
  normal = normalize( mat3( vR0, vR1, vR2 ) * fN ); float hot = FOE_HOT * ( 0.74 * exp( - fAge * 1.7 ) + 0.27 * exp( - fAge * 0.62 ) ), n = 0.8 + 0.2 * fHash( floor( fP.xz * 160.0 + fP.y * 90.0 ) ); hot *= n * ( 0.46 + 0.62 * e * e - 0.24 * l ); diffuseColor.rgb *= 1.0 - 0.9 * smoothstep( 0.02, 0.3, hot ); totalEmissiveRadiance += fHeat( hot ) * smoothstep( 4.2, 2.6, fAge ); }
else { if ( ! gl_FrontFacing ) { diffuseColor.rgb *= 0.12; } float hot = 0.6 * exp( - fEdgeAge * 1.5 ) + 0.42 * exp( - fEdgeAge * 0.55 ); float w = exp( - fEdge * 62.0 ); totalEmissiveRadiance += fHeat( FOE_HOT * hot * w * 1.05 ) * smoothstep( 4.4, 3.0, fEdgeAge ); float burnt = smoothstep( 0.045, 0.004, fEdge ) * step( fEdgeAge, 90.0 ); diffuseColor.rgb = mix( diffuseColor.rgb, FOE_STAIN, 0.82 * burnt ); roughnessFactor = mix( roughnessFactor, 0.85, burnt * 0.7 ); }
#endif
if ( vB.w > 0.0 && fCap < 0.5 ) { vec3 q = vL - vA.xyz, ab = vB.xyz - vA.xyz; q -= vD.xyz * dot( q, vD.xyz ); ab -= vD.xyz * dot( ab, vD.xyz ); float h = clamp( dot( q, ab ) / max( dot( ab, ab ), 1e-7 ), 0.0, 1.0 ), d = length( q - ab * h ), age = max( 0.0, fT - vA.w ), hot = vB.w * exp( - age * 1.1 ); totalEmissiveRadiance += fHeat( hot * exp( - d * d * 5200.0 ) * 1.1 + hot * 0.32 * exp( - d * 38.0 ) ); float b = smoothstep( 0.03, 0.006, d ) * vD.w; diffuseColor.rgb *= 1.0 - 0.85 * b; roughnessFactor = mix( roughnessFactor, 0.9, b ); }
totalEmissiveRadiance += fHeat( vGlow.y ) * ( 0.75 + 0.25 * fHash( floor( vL.xy * 70.0 ) ) );
`;
const SHINE = `#include <lights_fragment_end>
{ vec3 sky = vec3( 0.9 ), ground = vec3( 0.35 );
#if NUM_HEMI_LIGHTS == 2
  sky = mix( hemisphereLights[ 0 ].skyColor, hemisphereLights[ 1 ].skyColor, osOut ); ground = mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 1 ].groundColor, osOut );
#elif NUM_HEMI_LIGHTS > 0
  sky = hemisphereLights[ 0 ].skyColor; ground = hemisphereLights[ 0 ].groundColor;
#endif
  vec3 r = inverseTransformDirection( reflect( - geometryViewDir, normal ), viewMatrix ); vec2 ab = DFGApprox( normal, geometryViewDir, material.roughness ); reflectedLight.indirectSpecular += fSky( r, material.roughness, sky, ground ) * 0.42 * ( material.specularColor * ab.x + ab.y ); reflectedLight.indirectDiffuse *= fAO; reflectedLight.indirectSpecular *= fAO * fAO; reflectedLight.directSpecular *= mix( 1.0, fAO, 0.6 ); reflectedLight.directDiffuse *= mix( 1.0, fAO, 0.35 ); }
`;
function dress(m, U, cut, o) {
  m.defines = { ...(m.defines || {}), FOE_BASE: o.base, ...(cut ? { FOE_CUT: 1 } : {}), ...(o.flesh ? { FOE_FLESH: 1, FOE_HOT: '0.0', FOE_STAIN: 'vec3( 0.07, 0.004, 0.004 )' } : { FOE_HOT: '1.0', FOE_STAIN: 'vec3( 0.0 )' }), ...(o.soft ? { FOE_SOFT: 1 } : {}) }; m.customProgramCacheKey = () => 'clatterjack' + cut + !!o.flesh + !!o.soft + o.base;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PARS_V).replace('#include <batching_vertex>', PLACE).replace('#include <beginnormal_vertex>', BENDN).replace('#include <begin_vertex>', FILL);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS_F).replace('void main() {', 'void main() {\n' + START).replace('#include <color_fragment>', '').replace('#include <lights_physical_fragment>', LOOK + '#include <lights_physical_fragment>').replace('#include <lights_fragment_end>', SHINE); }; return m; }
// (what they throw a shadow with: the same cuts in it, and a bit fatter all round, or a thin leg's is lost and it looks to be floating)
function shadowMat(U, soft) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'clatterjack shade' + !!soft; if (soft) m.defines = { ...(m.defines || {}), FOE_SOFT: 1 };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform highp sampler2D fSlot; varying vec3 vL; flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; vec4 fRead( int i, int k ) { int j = i * ' + EACH + ' + k; return texelFetch( fSlot, ivec2( j % ' + ROW + ', j / ' + ROW + ' ), 0 ); }\n#ifdef FOE_SOFT\nattribute vec4 soft;\n#endif\n')
      .replace('#include <batching_vertex>', '#include <batching_vertex>\n' + SOFT + 'int fI = int( getIndirectIndex( gl_DrawID ) + 0.5 ); batchingMatrix[ 0 ].w = 0.0; batchingMatrix[ 1 ].w = 0.0; batchingMatrix[ 2 ].w = 0.0;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * 0.018;' + BEND + 'vL = transformed - normal * 0.018; vP0 = fRead( fI, 0 ); vP1 = fRead( fI, 1 ); vP2 = fRead( fI, 2 ); vP3 = fRead( fI, 3 );');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3;').replace('void main() {', 'void main() {\nvec4 fq = vec4( vL, 1.0 ); if ( min( min( dot( vP0, fq ), dot( vP1, fq ) ), min( dot( vP2, fq ), dot( vP3, fq ) ) ) < 0.0 ) discard;'); }; return m; }

class Many extends THREE.BatchedMesh {
  constructor(geo, mat, most, twin) { super(most, 1, 1, mat); this.geometry.dispose(); this.geometry = geo; this._geometryInitialized = true; if (twin) { this._matricesTexture.dispose(); this._matricesTexture = twin._matricesTexture; } this.sortObjects = this.perObjectFrustumCulled = false; this._visibilityChanged = false; this.casters = 0; this.all = 0; this.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); this.boundingBox = new THREE.Box3(); this.matrixAutoUpdate = false; this.userData.live = true; this.raycast = () => {}; this.nudge = 0; this.own = [this._multiDrawStarts, this._multiDrawCounts]; this.far = [this._multiDrawStarts.slice(), this._multiDrawCounts.slice()]; }
  // (the light sees the plainest shapes of them, and only the near ones)
  onBeforeRender() { this._multiDrawStarts = this.own[0]; this._multiDrawCounts = this.own[1]; this._multiDrawCount = this.all; }
  onBeforeShadow() { this._multiDrawStarts = this.far[0]; this._multiDrawCounts = this.far[1]; this._multiDrawCount = this.casters; }
  onAfterShadow() { this.onBeforeRender(); }
  computeBoundingSphere() {} computeBoundingBox() {}
}
const S0 = new THREE.Vector3();
export class Batch {
  constructor(shape, most = 320, o = {}) {
    this.shape = shape; this.most = most; const rows = Math.ceil(most * (EACH + PLANES) / ROW), D = this.D = new Float32Array(ROW * rows * 4), t = this.tex = new THREE.DataTexture(D, ROW, rows, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; const U = this.U = { fSlot: { value: t }, fT: { value: 0 }, fMask: { value: (this.faces = new Faces(shape)).tex } }; this.base = most * EACH;
    const base = { vertexColors: true, map: shape.map, normalMap: shape.nrm, roughnessMap: shape.orm, metalnessMap: shape.orm, roughness: 1, metalness: 1, emissive: 0xffffff, emissiveIntensity: 1 }; const as = { base: this.base, flesh: !!o.flesh, soft: !!shape.soft }, mk = (o, cut) => { const m = dress(new THREE.MeshStandardMaterial({ ...base, ...o }), U, cut, as); m.emissive.setRGB(0, 0, 0); m.normalScale.set(1, -1); return m; };
    const a = this.whole = new Many(shape.geo, mk({}, 0), most), b = this.cut = new Many(shape.geo, mk({ side: THREE.DoubleSide }, 1), most, a); a.name = o.name || 'clatterjacks'; b.name = a.name + ': cut'; this.shade = shadowMat(U, as.soft); for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; m.customDepthMaterial = this.shade; }
    this.M = a._matricesTexture.image.data; this.kind = new Array(most).fill(null); this.part = new Int16Array(most).fill(-1); this.planes = new Uint8Array(most); this.used = new Uint8Array(most); this.born = new Uint32Array(most); this.births = 0; this.next = 0; this.moved = this.told = true; this.a = a; this.b = b; }
  take(kind, part) { for (let k = 0; k < this.most; k++) { const i = (this.next + k) % this.most; if (this.used[i]) continue; this.next = i + 1; this.used[i] = 1; this.born[i] = ++this.births; this.kind[i] = kind; this.part[i] = part; this.planes[i] = 0; const o = i * EACH * 4; this.D.fill(0, o, o + EACH * 4); for (let q = 0; q < PLANES; q++) { this.D[o + q * 4 + 3] = 1e3; this.D[o + 16 + q] = -999; } this.D[o + 20 + 3] = -99; const f = (this.base + i * PLANES) * 4; this.D.fill(0, f, f + PLANES * 4); const m = i * 16; this.M.fill(0, m, m + 16); this.M[m + 15] = 1; this.told = true; return i; } return -1; }
  copy(i) { const j = this.take(this.kind[i], this.part[i]); if (j < 0) return j; const E = EACH * 4; this.D.copyWithin(j * E, i * E, i * E + E); const F = this.base * 4, W = PLANES * 4; this.D.copyWithin(F + j * W, F + i * W, F + i * W + W); this.M.copyWithin(j * 16, i * 16, i * 16 + 16); this.planes[j] = this.planes[i]; return j; }
  free(i) { this.used[i] = 0; this.kind[i] = null; }
  put(i, p, q) { const M = this.M, o = i * 16, x = q.x, y = q.y, z = q.z, w = q.w, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    M[o] = 1 - yy - zz; M[o + 1] = xy + wz; M[o + 2] = xz - wy; M[o + 4] = xy - wz; M[o + 5] = 1 - xx - zz; M[o + 6] = yz + wx; M[o + 8] = xz + wy; M[o + 9] = yz - wx; M[o + 10] = 1 - xx - yy; M[o + 12] = p.x; M[o + 13] = p.y; M[o + 14] = p.z; M[o + 15] = 1; this.moved = true; }
  glow(i, eye, hot = 0) { const o = i * 16; this.M[o + 3] = eye; this.M[o + 7] = hot; }
  link(i, j) { this.M[i * 16 + 11] = j + 1; this.moved = true; }
  plane(i, nx, ny, nz, w, t) { const k = this.planes[i]; if (k >= PLANES) return false; const o = i * EACH * 4; this.D[o + k * 4] = nx; this.D[o + k * 4 + 1] = ny; this.D[o + k * 4 + 2] = nz; this.D[o + k * 4 + 3] = w; this.D[o + 16 + k] = t; this.planes[i] = k + 1; this.told = true; this.outline(i, k, nx, ny, nz, w); return true; }
  // (where on that plane there's something: and whoever had that square of the picture before hasn't any more)
  outline(i, k, nx, ny, nz, w) { const D = this.D, F = this.base, was = this.faces.id, m = this.faces.make(this.kind[i], this.part[i], nx, ny, nz, w); if (m.id !== was) for (let q = F * 4 + 2; q < D.length; q += 4) if (D[q] && D[q + 1] === m.n) D[q] = 0; const o = (F + i * PLANES + k) * 4; D[o] = m.x; D[o + 1] = m.y; D[o + 2] = m.k; D[o + 3] = m.n; }
  // is this spot of it still there? (its own space)
  has(i, x, y, z, slack = 0) { const D = this.D, o = i * EACH * 4; for (let k = 0; k < this.planes[i]; k++) { const q = o + k * 4; if (D[q] * x + D[q + 1] * y + D[q + 2] * z + D[q + 3] < -slack) return false; } return true; }
  burn(i, a, b, d, t, heat, char = 1) { const D = this.D, o = i * EACH * 4 + 20; D[o] = a.x; D[o + 1] = a.y; D[o + 2] = a.z; D[o + 3] = t; D[o + 4] = b.x; D[o + 5] = b.y; D[o + 6] = b.z; D[o + 7] = heat; D[o + 8] = d.x; D[o + 9] = d.y; D[o + 10] = d.z; D[o + 11] = char; this.told = true; }
  // owners: [{ slots, lod, r, c }...] nearest first; the first `near` of them throw a shadow
  begin() { this.na = this.nb = 0; this.tris = 0; this.whole.casters = this.cut.casters = 0; this.box = this.box || new THREE.Box3(); this.box.makeEmpty(); }
  add(i, lod) { const g = this.shape.at(this.kind[i], this.part[i], lod), m = this.planes[i] ? this.cut : this.whole, n = this.planes[i] ? this.nb++ : this.na++; m.own[0][n] = g.start * this.shape.bytes; m.own[1][n] = g.count; const h = lod === 2 ? g : this.shape.at(this.kind[i], this.part[i], 2); m.far[0][n] = h.start * this.shape.bytes; m.far[1][n] = h.count; m._indirectTexture.image.data[n] = i; this.tris += g.count / 3; }
  casters() { this.whole.casters = this.na; this.cut.casters = this.nb; }
  round(c, r) { this.box.expandByPoint(S0.set(c.x - r, c.y - r, c.z - r)); this.box.expandByPoint(S0.set(c.x + r, c.y + r, c.z + r)); }
  end(t) {
    this.U.fT.value = t; for (const [m, n] of [[this.whole, this.na], [this.cut, this.nb]]) { m.all = m._multiDrawCount = n; m.visible = n > 0; if (!n) continue; m._indirectTexture.needsUpdate = true; this.box.getBoundingSphere(m.boundingSphere); m.castShadow = m.casters > 0; m.nudge = m.nudge ? 0 : 1e-4; m.matrix.elements[13] = m.nudge; m.matrixWorldNeedsUpdate = true; m.updateMatrixWorld(); }
    if (this.moved && (this.na || this.nb)) { this.whole._matricesTexture.needsUpdate = true; this.moved = false; } if (this.told) { this.tex.needsUpdate = true; this.told = false; } }
  dispose() { for (const m of [this.whole, this.cut]) { m.removeFromParent(); m.material.dispose(); m._indirectTexture.dispose(); m.dispatchEvent({ type: 'dispose' }); } this.whole._matricesTexture.dispose(); this.tex.dispose(); this.faces.dispose(); this.shade.dispose(); this.shape.dispose(); }
}
