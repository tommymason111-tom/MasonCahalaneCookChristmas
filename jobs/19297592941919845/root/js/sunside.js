// THE SUN'S SHADOW ONLY WHERE THE SUN COULD BE. three.js looks the shadow map up (sixteen times) for every dot, even on a side that's turned away from the sun, where the
// sun adds nothing whatever the answer is: every ceiling, and most of the walls. Asked first which way it faces, those dots skip it, and look exactly as they did.
//   BEHIND   the test, for the one thing that does let light through from behind (a tree's leaves: levels/park_trees.js) to take out again
import * as THREE from 'three';
export const BEHIND = ' && dot( geometryNormal, directLight.direction ) > 0.0';
const A = '( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', C = THREE.ShaderChunk;
if (C.lights_fragment_begin.includes(A)) C.lights_fragment_begin = C.lights_fragment_begin.replace(A, A.replace('receiveShadow )', 'receiveShadow' + BEHIND + ' )')); else console.warn('sunside: the lighting code has changed');
