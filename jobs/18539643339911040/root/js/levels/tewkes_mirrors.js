// NAN'S OLD HOUSE, WHAT'S IN ITS MIRRORS (and faintly, in its two televisions while they're off). Each has a picture of its own room seen from where it hangs
// (assets/surfaces/mirrors.*: taken in the game itself with tools/surfaces/mirrorshot.js, everything ahead of the glass folded into a square), and every dot looks up what's
// really along its own reflected ray: out to that room's walls, then back to where the picture was taken from. So it moves as it should as you move your head, one draw as before.
// (take the pictures again after anything that changes how the rooms look or are lit, then tools/surfaces/pack.py mirrors)
//   mirror(name, [x, y, z], ry, w, h)     what the glass wears: its middle on the plan, which way it faces, how big it is; or null (no picture: the plain grey glass)
import * as THREE from 'three';
import { picture } from '../surfaces.js';
import { D } from './tewkes_plan.js';

export const SC = 1.1;      // (how much bigger than its plan the house is made, across the ground: tewkes.js)
// each one's room, corner to corner, in the finished house (the hall's hangs behind the front door, which always stands open: that's what's across from it)
const H = 2.4, ROOM = { hall: [(D.front.a1 - 0.01) * SC, 1.23, -2.51, 0], study: [-8.38, -5.37, -7, -3.52], bath: [1.23, 4.95, -2.51, 0], ensuite: [-1.4, 0.33, -11.08, -8.09], spare: [-0.44, 4.95, -6.79, -2.51], lounge: [-5.37, -0.44, -7, -0.44], garden: [-8.38, -4.4, -17.44, -14.12] };
const OUT = 0.22, HALF = 2;      // (how far out from the glass its picture's taken; it's kept at half its brightness, so lamps aren't clipped)
export const LIST = [];
export function mirror(name, [x, y, z], ry, w, h, tv = 0) { const n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), P = new THREE.Vector3(x * SC, y, z * SC).addScaledVector(n, OUT), [x0, x1, z0, z1] = ROOM[name]; const m = new THREE.MeshBasicMaterial({ color: tv ? 0x0a0b0d : 0xffffff }); m.name = 'mirror: ' + name;
  const at = { name, P, n, size: [w, h] }, i = LIST.findIndex(o => o.name === name); if (i >= 0) LIST[i] = at; else LIST.push(at); const t = picture('mi_' + name); if (!t) return tv ? m : null;
  m.defines = { USE_UV: '' }; m.userData.eyeOwn = true; m.userData.solid = true;      // (each eye sees its own: stereo.js)
  const U = { miT: { value: t }, miP: { value: P }, miN: { value: n }, miLo: { value: new THREE.Vector3(x0, 0, z0) }, miHi: { value: new THREE.Vector3(x1, H, z1) }, miS: { value: new THREE.Vector4(w, h, tv ? 0 : 0.018, tv) } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  varying vec3 vMi;').replace('#include <project_vertex>', '#include <project_vertex>\n  vMi = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n  varying vec3 vMi; uniform sampler2D miT; uniform vec3 miP, miN, miLo, miHi; uniform vec4 miS;').replace('#include <map_fragment>', `
      { vec3 e = normalize( vMi - cameraPosition ), a = vec3( miN.z, 0.0, - miN.x ), n = miN; vec2 p = ( vUv - 0.5 ) * miS.xy, q = 0.5 * miS.xy - abs( p ), b = step( q, miS.zz ) * step( q, q.yx ) * sign( p );      // (a: along the glass. Its edges are ground off at a slant, so they look a little to one side)
        n = normalize( n + 0.075 * ( a * b.x + vec3( 0.0, b.y, 0.0 ) ) ); vec3 r = reflect( e, n ), g = mix( r, vec3( 1e-5 ), lessThan( abs( r ), vec3( 1e-5 ) ) ), t = max( ( miLo - vMi ) / g, ( miHi - vMi ) / g ); vec3 d = vMi + r * min( t.x, min( t.y, t.z ) ) - miP;
        vec3 f = vec3( dot( d, a ), d.y, max( dot( d, miN ), 0.0 ) ); f.xy /= abs( f.x ) + abs( f.y ) + f.z; vec2 s = vec2( f.x + f.y, f.x - f.y ); s *= 1.6 - 0.6 * abs( s ); vec3 c = texture2D( miT, s * 0.5 + 0.5 ).rgb * ${HALF.toFixed(1)}; float k = saturate( dot( - e, n ) );
        diffuseColor.rgb = miS.w > 0.0 ? diffuseColor.rgb + c * miS.w * ( 1.0 + 9.0 * pow( 1.0 - k, 5.0 ) ) : c * vec3( 0.90, 0.93, 0.92 ); }`); };
  m.customProgramCacheKey = () => 'tewkes-mirror'; return m; }
