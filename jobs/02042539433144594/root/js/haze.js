// THE AIR BETWEEN YOU AND WHAT'S FAR OFF: a soft winter haze. It thickens with distance, lies low (over the grass, the road and the water, thinner by the time you get to the roofs) and it's a shade
// brighter and warmer the way the sun is. It's one small sum in the shaders that had fog in them already, so there's nothing more to draw and no new kind of shader:
//   - how much air there is to each corner of a shape is worked out at that corner, and carried to the dots by the number that used to be just how far off they are (vFogDepth), so the park's own haze
//     (levels/park_mat.js, which only ever reads that number) lies low without knowing anything about it
//   - the dots only turn it into how far gone they are, for no more work than the plain fog did
// The colour's still the house's own fog colour, so when that goes with the time of day this does too. The sun's (and the moon's) way round is written in: Sandy Bay's the one with a light from the sky of its own
// (two of three.js's hemisphere lights: levels/outsun.js), anywhere else it's Tewkes Road's.
import * as THREE from 'three';
const C = THREE.ShaderChunk, put = (k, a, b) => { if (C[k].includes(a)) C[k] = C[k].replace(a, b); else console.warn('haze: no ' + a.slice(0, 40) + ' in ' + k); };
// LOW: how much thicker it is on the ground, and how quickly it thins going up (a metre's worth, as a power of two). MORE: and how much quicker it comes on the further off you look, so what's near is as clear as ever)
const f = (v) => v.toFixed(3), SB = { low: 1.7, thin: 0.42, more: 0.0065, sun: [0.5735, -0.8192] }, TW = { low: 0.22, thin: 0.36, sun: [-0.6738, -0.7390] };
const at = (P) => `vFogDepth *= ( 1.0 + ${f(P.low)} * exp2( - ${f(P.thin)} * max( airV.y, 0.0 ) ) )${P.more ? ` * ( 1.0 + ${P.more} * vFogDepth )` : ''}; vAirSun = airV.w * ( airS.x * ${f(P.sun[0])} + airS.y * ${f(P.sun[1])} );`;
put('fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth; varying float vAirSun;');
put('fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth; varying float vAirSun;');
put('fog_vertex', 'vFogDepth = - mvPosition.z;', `vFogDepth = - mvPosition.z;
	{ vec4 airV = vec4( 0.0, dot( viewMatrix[ 1 ].xyz, mvPosition.xyz - viewMatrix[ 3 ].xyz ), 0.0, inversesqrt( dot( mvPosition.xyz, mvPosition.xyz ) + 1e-4 ) ); vec2 airS = vec2( dot( viewMatrix[ 0 ].xyz, mvPosition.xyz ), dot( viewMatrix[ 2 ].xyz, mvPosition.xyz ) );
	#if NUM_HEMI_LIGHTS == 2
		${at(SB)}
	#else
		${at(TW)}
	#endif
	}`);
// (Sandy Bay: the same air as the park round it has, so people, cars and Nan's own plot sit in it too (none of it when you're off somewhere clear: extras/away.js puts the fog's start right back). Tewkes Road: nothing to speak of next door, a third gone at the end houses, all of it by the time the road runs out)
put('fog_fragment', 'float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );', `#if NUM_HEMI_LIGHTS == 2
			float fogFactor = 1.0 - exp( - vFogDepth * ( fogNear < 300.0 ? 0.0006 : 0.0 ) );
		#else
			float fogFactor = vFogDepth / fogFar; fogFactor *= fogFactor; fogFactor = 1.0 - exp2( - 4.0 * fogFactor * fogFactor );
		#endif`);
put('fog_fragment', 'mix( gl_FragColor.rgb, fogColor, fogFactor )', 'mix( gl_FragColor.rgb, fogColor * ( 1.0 + 0.10 * vAirSun ), fogFactor )');
