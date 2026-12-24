// HOW FAST A HAND'S REALLY BEING SWUNG (the headset). A hand's own speed (player.js) has your walking in it, which is right for throwing: but walking's over 4 metres a second now, and anything
// over 3.2 knocks somebody flat, so just walking up to Nan with your hands out in front of you had her over. So for hitting people it's measured in your own room instead: how fast YOU'RE moving
// your hand, whatever the sticks are doing with you (walking, turning on the spot, or being put somewhere else).
import * as THREE from 'three';
const N = 6, ALL = new WeakMap(), _m = new THREE.Matrix3();
export function swing(h, rig, t) {
  let s = ALL.get(h); if (!s) ALL.set(h, s = { p: Array.from({ length: N }, () => new THREE.Vector3()), t: new Array(N).fill(-9), i: 0, vel: new THREE.Vector3(), speed: 0 });
  const j = h.isHand && h.hand ? h.hand.joints : null, at = j ? j['middle-finger-metacarpal'] || j.wrist : h.grip; s.vel.set(0, 0, 0); s.speed = 0;
  if (!h.tracked || !at) { s.t.fill(-9); return s; }
  s.p[s.i].copy(at.position); s.t[s.i] = t; s.i = (s.i + 1) % N; const d = t - s.t[s.i];      // (the last few pictures' worth, as player.js does it)
  if (d > 0.005 && d < 0.5) { s.vel.subVectors(at.position, s.p[s.i]).multiplyScalar(1 / d).applyMatrix3(_m.setFromMatrix4(rig.matrixWorld)); s.speed = s.vel.length(); }
  return s;
}
