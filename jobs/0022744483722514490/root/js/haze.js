// THE AIR BETWEEN YOU AND WHAT'S FAR OFF: a soft winter haze. It thickens with distance, lies low (over the grass, the road and the water, thinner by the time you get to the roofs) and there's
// more of it to see the way the sun is. It's one small sum in the shaders that had fog in them already, so there's nothing more to draw and no new kind of shader:
//   - how much air there is to each corner of a shape is worked out at that corner, and carried to the dots by the number that used to be just how far off they are (vFogDepth), so the park's own haze
//     (levels/park_mat.js, which only ever reads that number) lies low without knowing anything about it
//   - it counts for a bit more towards the sun and a bit less away from it: still a straight line in every direction, so it's right all over the biggest shape there is
//   - the dots only turn it into how far gone they are, for no more work than the plain fog did
// The colour's still the house's own fog colour, so when that goes with the time of day this does too. The sun's (and the moon's) way round is written in: Sandy Bay's the one with a light from the sky of its own
// (two of three.js's hemisphere lights: levels/outsun.js), anywhere else it's Tewkes Road's.
import * as THREE from 'three';
const C = THREE.ShaderChunk, put = (k, a, b) => { if (C[k].includes(a)) C[k] = C[k].replace(a, b); else console.warn('haze: no ' + a.slice(0, 40) + ' in ' + k); };
// ALL: how much of it there is. LOW: how much thicker it is on the ground, and THIN: how quickly that goes going up (a third of it left at two or three metres)
const f = (v) => v.toFixed(4), SB = { all: 1.7, low: 3.0, thin: 0.6, sun: [0.5735, -0.8192] }, TW = { all: 1, low: 0.22, thin: 0.4, sun: [-0.6738, -0.7390] };
const at = (P) => `vFogDepth = dot( mvPosition.xyz, viewMatrix[ 0 ].xyz * ${f(0.22 * P.sun[0])} + viewMatrix[ 2 ].xyz * ( ${f(0.22 * P.sun[1])} ) - vec3( 0.0, 0.0, 1.0 ) ) * ( ${f(P.all)} + ${f(P.all * P.low)} / ( 1.0 + ${f(P.thin)} * max( dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ) + cameraPosition.y, 0.0 ) ) );`;
put('fog_vertex', 'vFogDepth = - mvPosition.z;', `#if NUM_HEMI_LIGHTS == 2
		${at(SB)}
	#else
		${at(TW)}
	#endif`);
// (Sandy Bay: the same air as the park round it has, so people, cars and Nan's own plot sit in it too (none of it when you're off somewhere clear: extras/away.js puts the fog's start right back). Tewkes Road: nothing to speak of next door, a third gone at the end houses, all of it by the time the road runs out)
put('fog_fragment', 'float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );', `#if NUM_HEMI_LIGHTS == 2
			float fogFactor = 1.0 - exp2( vFogDepth * ( fogNear < 300.0 ? - 0.000866 : 0.0 ) );
		#else
			float fogFactor = vFogDepth / fogFar; fogFactor *= fogFactor; fogFactor = 1.0 - exp2( - 4.0 * fogFactor * fogFactor );
		#endif`);
