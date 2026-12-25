// DAYLIGHT OUT OF DOORS at Sandy Bay: a low golden sun, a bluer light from the sky in the shade, and long shadows right across the park.
//
// three.js lights everything in a room the same way, so what suits Nan's lounge (soft light from all round) left the park flat and grey. So
// every lit thing asks where it is: indoors (Nan's home, the clubhouse) it's lit just as it always was; outdoors the sun's stronger and the light from the
// sky is a light of its own (the level's second hemisphere light: only Sandy Bay has two, so nowhere else is touched). It's worked out for
// each dot, so somebody walking out of the front door walks out into the sun.
//
//   SUN                  the way to the sun (a unit vector)
//   sky(scene)           the light from the sky, out of doors
//   LIGHTS               the lighting code for a material that leaves out the lamps indoors (park_mat.js)
//   shade                the long shadows: how high up the shade comes over every spot of the park, worked out beforehand with the map (tools/parkmap/shade.py).
//                        shade.pars / shade.dot go in a material's own code; shade.uniforms with its others; shade.load() fetches it
import * as THREE from 'three';
import '../sunside.js';
import { fetch } from '../line.js';      // (each in its turn)

export const SUN = new THREE.Vector3(0.56, 0.41, -0.80).normalize();      // (south-east over the estuary, a bit over a quarter of the way up)
const v3 = (a) => `vec3( ${a.map(v => v.toFixed(4)).join(', ')} )`, f = (v) => v.toFixed(4);
export const SUNNY = [3.35, 2.8, 2.0];      // (the sun outdoors, times what it is indoors)
export function sky(scene) { const h = new THREE.HemisphereLight(new THREE.Color(0.35, 0.55, 1.0), new THREE.Color(0.20, 0.205, 0.235), 2.65); h.name = 'the sky, out of doors'; scene.add(h); return h; }
// indoors: Nan's home (to the inside of its walls, up to its ceiling), and the clubhouse's bar (its own frame: tools/park/clubspec.py)
const NAN = { x: [-9.2625, 8.9825], z: [-4.925, 2.725], zc: -1.1, y0: 0.3, eave: 2.95, up: 1.2 }, CLUB = { at: [-269.46, 72.61], c: Math.cos(-0.187), s: Math.sin(-0.187), x: [0, 13.95], z: [-9.8, 13.4], y: 2.7 };
const WHERE = `
#if NUM_HEMI_LIGHTS == 2
  vec3 osP = transpose( mat3( viewMatrix ) ) * ( - vViewPosition - viewMatrix[ 3 ].xyz ); float osOut;
  { vec2 a = abs( osP.xz - vec2( ${f((NAN.x[0] + NAN.x[1]) / 2)}, ${f((NAN.z[0] + NAN.z[1]) / 2)} ) ) - vec2( ${f((NAN.x[1] - NAN.x[0]) / 2)}, ${f((NAN.z[1] - NAN.z[0]) / 2)} );
    float top = osP.y - ${f(NAN.eave)} - ${f(NAN.up)} * ( 1.0 - abs( osP.z - ${f(NAN.zc)} ) / ${f((NAN.z[1] - NAN.z[0]) / 2)} ); osOut = max( max( a.x, a.y ), max( top, ${f(NAN.y0)} - osP.y ) );
    vec2 q = osP.xz - vec2( ${f(CLUB.at[0])}, ${f(CLUB.at[1])} ); q = vec2( q.x * ${f(CLUB.c)} - q.y * ${f(CLUB.s)}, q.x * ${f(CLUB.s)} + q.y * ${f(CLUB.c)} );
    vec2 b = abs( q - vec2( ${f((CLUB.x[0] + CLUB.x[1]) / 2)}, ${f((CLUB.z[0] + CLUB.z[1]) / 2)} ) ) - vec2( ${f((CLUB.x[1] - CLUB.x[0]) / 2)}, ${f((CLUB.z[1] - CLUB.z[0]) / 2)} ); osOut = min( osOut, max( max( b.x, b.y ), osP.y - ${f(CLUB.y)} ) ); osOut = smoothstep( 0.0, 0.1, osOut ); }
#endif
`;
const was = THREE.ShaderChunk.lights_fragment_begin;
const lit = was.replace('IncidentLight directLight;', WHERE + 'IncidentLight directLight;')
  .replace(/(vDirectionalShadowCoord\[ i \] \) : 1\.0;\s*#endif)/, `$1
		#if NUM_HEMI_LIGHTS == 2
		directLight.color *= mix( vec3( 1.0 ), ${v3(SUNNY)}, osOut );
		#ifdef OS_SHADE
		directLight.color *= osShade( osP );
		#endif
		#endif`)
  .replace(/#if \( NUM_HEMI_LIGHTS > 0 \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, (m) => `#if NUM_HEMI_LIGHTS == 2
		irradiance = mix( irradiance + getHemisphereLightIrradiance( hemisphereLights[ 0 ], geometryNormal ), getHemisphereLightIrradiance( hemisphereLights[ 1 ], geometryNormal ), osOut );
	#elif ( NUM_HEMI_LIGHTS > 0 )` + m.slice(m.indexOf('\n')));
if (lit.split('osOut').length < 9) console.warn('outsun: the lighting code has changed');
THREE.ShaderChunk.lights_fragment_begin = lit;
export const LIGHTS = lit.replace(/#if \( NUM_POINT_LIGHTS > 0 \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, '');      // (the pools of lamplight indoors never reach the park: left out, so no pixel of road pays for them)

// ---------------------------------------------------------------- the long shadows
const none = new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat); none.needsUpdate = true; none.userData.keep = true;
const U = { osField: { value: none }, osAt: { value: new THREE.Vector4(0, 0, 1, 1) }, osHigh: { value: new THREE.Vector2(-2, 0) } }; let loading = null;
const pars = (r) => `
#define OS_SHADE
uniform sampler2D osField; uniform vec4 osAt; uniform vec2 osHigh;
float osShade( vec3 p ) { vec3 q = p + ${v3([SUN.x * r, SUN.y * r, SUN.z * r])}; float h = texture2D( osField, ( q.xz - osAt.xy ) * osAt.zw ).r * osHigh.y + osHigh.x; return 1.0 - smoothstep( - 0.12, 0.3, h - q.y ); }
`;
export const shade = {
  uniforms: U,
  // (looked up a stride towards the sun from the spot itself, so a wall the sun's on isn't caught in the shade of its own home)
  pars: pars(0.75),
  // for a material of its own that already has these lights in it (stride: how far off it's looked up, in metres: a tree's further than its own leaves)
  put(sh, stride = 0.75) { Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + pars(stride)); },
  // S: where it covers and how it's written down (shade.py, in the map's own notes)
  load(S) { return loading || (loading = (async () => { try { if (!S) return; let r; for (let i = 0; i < 4 && !(r && r.ok); i++) { r = await fetch('./assets/park/shade.bin?v=' + S.v); if (!r.ok) await new Promise(w => setTimeout(w, 500 * (i + 1))); }
    const a = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); if (a.length !== S.nx * S.nz) throw new Error('shade ' + a.length);
    const t = new THREE.DataTexture(a, S.nx, S.nz, THREE.RedFormat); t.unpackAlignment = 1; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.userData.keep = true; t.needsUpdate = true;
    U.osField.value = t; U.osAt.value.set(S.x, S.z, 1 / S.w, 1 / S.d); U.osHigh.value.set(S.low, S.high - S.low); } catch (e) { console.warn('the long shadows', e); loading = null; } })()); }
};
