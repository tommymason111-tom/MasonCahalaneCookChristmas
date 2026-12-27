// THE SUN'S SHADOW ONLY WHERE THE SUN COULD BE. three.js looks the shadow map up (sixteen times) for every dot, even on a side that's turned away from the sun, where the
// sun adds nothing whatever the answer is: every ceiling, and most of the walls. Asked first which way it faces, those dots skip it, and look exactly as they did.
//   BEHIND   the test, for the one thing that does let light through from behind (a tree's leaves: levels/park_trees.js) to take out again
import * as THREE from 'three';
export const BEHIND = ' && dot( geometryNormal, directLight.direction ) > 0.0';
const A = '( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', C = THREE.ShaderChunk;
if (C.lights_fragment_begin.includes(A)) C.lights_fragment_begin = C.lights_fragment_begin.replace(A, A.replace('receiveShadow )', 'receiveShadow' + BEHIND + ' )')); else console.warn('sunside: the lighting code has changed');
// ...AND FEWER LOOKS WHERE THERE'S NO EDGE NEAR. A soft edge takes sixteen or seventeen looks round each dot, but nearly every dot is well inside the light or well inside a shadow, where they all say the
// same. So the corners and the middle are looked up first (eight or nine of them, a row and a column of every one: nothing two dots of the shadow picture across gets between them), and the
// rest only if those don't agree. The answer's the very same sum.
{ const K = 'shadowmap_pars_fragment', tap = (x, y) => `texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ), shadowCoord.z )`, sum = (l) => l.map(q => tap(...q)).join(' + '), at = (x, y) => `texture2DCompare( shadowMap, uv + vec2( ${x}, ${y} ), shadowCoord.z )`;
  const wide = `float a = ${sum([['dx0', 'dy0'], ['dx1', 'dy0'], ['dx0', 'dy1'], ['dx1', 'dy1'], ['dx2', 'dy2'], ['dx3', 'dy2'], ['dx2', 'dy3'], ['dx3', 'dy3'], ['0.0', '0.0']])};
			if ( a < 0.5 ) shadow = 0.0; else if ( a > 8.5 ) shadow = 1.0; else shadow = ( a + ${sum([['0.0', 'dy0'], ['0.0', 'dy1'], ['dx0', '0.0'], ['dx1', '0.0'], ['0.0', 'dy2'], ['0.0', 'dy3'], ['dx2', '0.0'], ['dx3', '0.0']])} ) * ( 1.0 / 17.0 );`;
  const soft = `vec4 a = vec4( ${at('0.0', '0.0')}, ${at('dx', '0.0')}, ${at('0.0', 'dy')}, ${at('dx', 'dy')} ), b = vec4( ${at('- dx', '- dy')}, ${at('2.0 * dx', '- dy')}, ${at('- dx', '2.0 * dy')}, ${at('2.0 * dx', '2.0 * dy')} );
			float n = dot( a + b, vec4( 1.0 ) ); if ( n < 0.5 ) shadow = 0.0; else if ( n > 7.5 ) shadow = 1.0; else shadow = ( dot( a, vec4( 1.0 ) )
				+ mix( ${at('- dx', '0.0')}, ${at('2.0 * dx', '0.0')}, f.x ) + mix( ${at('- dx', 'dy')}, ${at('2.0 * dx', 'dy')}, f.x ) + mix( ${at('0.0', '- dy')}, ${at('0.0', '2.0 * dy')}, f.y ) + mix( ${at('dx', '- dy')}, ${at('dx', '2.0 * dy')}, f.y )
				+ mix( mix( b.x, b.y, f.x ), mix( b.z, b.w, f.x ), f.y ) ) * ( 1.0 / 9.0 );`;
  let n = 0; C[K] = C[K].replace(/shadow = \([^;]*?\* \( 1\.0 \/ (17|9)\.0 \);/g, (m, k) => { if (!m.includes('shadowCoord.z')) return m; n++; return k === '17' ? wide : soft; }); if (n !== 2) console.warn('sunside: the shadow code has changed'); }
