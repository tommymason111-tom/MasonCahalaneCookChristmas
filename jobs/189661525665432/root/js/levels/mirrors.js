// WHAT'S IN A MIRROR (and faintly, in a television that's off). Each room with one has a picture of itself seen from where its glass hangs (assets/surfaces/mirrors*.*: taken in the
// game itself with tools/surfaces/mirrorshot.js, everything ahead of the glass folded into a square), and every dot looks up what's really along its own reflected ray: out to that
// room's walls (and its sloping ceiling), then back to where the picture was taken from. So it moves as it should as you move your head, in one draw.
//   glass({ pic, name, P, n, lo, hi, ... })     what it wears, or null (its picture isn't here: the plain grey glass)
//     pic: the picture's name; P: where it was taken from, n: the way it looked; lo, hi: the room, corner to corner
//     size: how big the glass is, for the slant ground round its edges (its middle's OUT behind P); tv: how much shows in a black screen; vault: [the ridge's z, its height, how steep]
//     some: true if some of what wears it isn't a wall mirror but a black screen (screen(...) makes one) or silvery furniture (silvery(shape)): the lot's still one draw
import * as THREE from 'three';
import { picture } from '../surfaces.js';

// a black screen's shape, facing +z, to go in with a room's mirrors
export function screen(w, h, x, y, z) { const g = new THREE.PlaneGeometry(w, h).translate(x, y, z); g.attributes.uv.array.fill(200); return g; }
// mirrored furniture: duller than a mirror, silver with the room in it (the silver's as bright as the room is, all told: its picture at its very smallest)
export const silvery = (g) => { g.attributes.uv.array.fill(300); return g; };
export const OUT = 0.22, HALF = 2;      // (how far out from the glass its picture's taken; it's kept at half its brightness, so lamps aren't clipped)
export function glass({ pic, name, P, n, lo, hi, size = null, tv = 0, vault = null, some = false }) { const m = new THREE.MeshBasicMaterial({ color: tv ? 0x0a0b0d : 0xffffff }); m.name = 'mirror: ' + name; const t = picture(pic); if (!t) return tv ? m : null;
  m.userData.eyeOwn = true; m.userData.solid = true; m.defines = {}; if (size && !tv) m.defines.MI_EDGE = ''; if (tv) m.defines.MI_TV = ''; if (some) m.defines.MI_SOME = ''; if (vault) m.defines.MI_VAULT = '';      // (each eye sees its own: stereo.js)
  const U = { miT: { value: t }, miP: { value: P }, miN: { value: n }, miLo: { value: lo }, miHi: { value: hi }, miS: { value: new THREE.Vector4(...(size || [1, 1]), 0.018, tv || 0.055) }, miV: { value: new THREE.Vector3(...(vault || [0, 0, 0])) } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  varying vec3 vMi, vMn; varying float vMs;').replace('#include <project_vertex>', `#include <project_vertex>
      vMs = step( 100.0, uv.x ) + step( 250.0, uv.x );
      { mat4 M = modelMatrix;
      #ifdef USE_BATCHING
        M = M * batchingMatrix;
      #endif
        vMi = ( M * vec4( transformed, 1.0 ) ).xyz; vMn = mat3( M ) * normal; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n  varying vec3 vMi, vMn; varying float vMs; uniform sampler2D miT; uniform vec3 miP, miN, miLo, miHi, miV; uniform vec4 miS;').replace('#include <map_fragment>', `
      { vec3 e = normalize( vMi - cameraPosition ), a = vec3( miN.z, 0.0, - miN.x ), n = normalize( vMn );      // (a: along the glass)
        #ifdef MI_EDGE
          vec2 p = vec2( dot( vMi - miP, a ), vMi.y - miP.y ), q = 0.5 * miS.xy - abs( p ), b = step( q, miS.zz ) * step( q, q.yx ) * sign( p ); n = normalize( n + 0.075 * ( a * b.x + vec3( 0.0, b.y, 0.0 ) ) );      // (its edges are ground off at a slant, so they look a little to one side)
        #endif
        vec3 r = reflect( e, n ), g = mix( r, vec3( 1e-5 ), lessThan( abs( r ), vec3( 1e-5 ) ) ), t = max( ( miLo - vMi ) / g, ( miHi - vMi ) / g ); float l = min( t.x, min( t.y, t.z ) );
        #ifdef MI_VAULT
          vec2 s2 = vec2( miV.z, - miV.z ), dn = vec2( r.y ) + s2 * r.z, up = ( vec2( miV.y - vMi.y ) - s2 * ( vMi.z - miV.x ) ) / max( dn, vec2( 1e-4 ) ); l = min( l, min( dn.x > 1e-4 ? up.x : 1e4, dn.y > 1e-4 ? up.y : 1e4 ) );
        #endif
        vec3 d = vMi + r * max( l, 0.0 ) - miP, f = vec3( dot( d, a ), d.y, max( dot( d, miN ), 0.0 ) ); vec2 s = f.xy / ( abs( f.xy ) + f.z + 1e-5 ); s *= 1.6 - 0.6 * abs( s ); vec3 c = texture2D( miT, s * 0.5 + 0.5 ).rgb * ${HALF.toFixed(1)};
        #if defined( MI_TV ) || defined( MI_SOME )
          vec3 k = c * miS.w * ( 1.0 + 9.0 * pow( 1.0 - saturate( dot( - e, n ) ), 5.0 ) );
        #endif
        #ifdef MI_TV
          diffuseColor.rgb += k;
        #else
          diffuseColor.rgb = c * vec3( 0.90, 0.93, 0.92 );
          #ifdef MI_SOME
            if ( vMs > 1.5 ) diffuseColor.rgb = mix( textureLod( miT, vec2( 0.5 ), 9.0 ).rgb * vec3( 2.9, 3.0, 3.05 ), c, 0.4 ); else if ( vMs > 0.5 ) diffuseColor.rgb = vec3( 0.003, 0.0033, 0.004 ) + k;
          #endif
        #endif
      }`); };
  m.customProgramCacheKey = () => 'mirror'; return m; }
