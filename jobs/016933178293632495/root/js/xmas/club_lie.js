// HOW SOMETHING THAT'S BEEN KNOCKED OVER ENDS UP: turned the least it takes to be flat on one of its sides, so it never jumps as it lands (club_chairs.js, club_bits.js)
//   lie(q, round)     q: how it's turned, put right in place. round: a bottle or a glass: any way round will do on its side
import * as THREE from 'three';
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), AX = [new THREE.Vector3(1, 0, 0), UP, new THREE.Vector3(0, 0, 1)];
export function lie(q, round = false) { let k = 0, m = -1, s = 1; for (let i = 0; i < 3; i++) { const y = _a.copy(AX[i]).applyQuaternion(q).y; if (Math.abs(y) > m) { m = Math.abs(y); k = i; s = Math.sign(y) || 1; } } if (round && k !== 1) { _a.copy(UP).applyQuaternion(q); _b.set(_a.x, 0, _a.z).normalize(); } else { _a.copy(AX[k]).applyQuaternion(q); _b.set(0, s, 0); } return q.premultiply(_q.setFromUnitVectors(_a.normalize(), _b)).normalize(); }
