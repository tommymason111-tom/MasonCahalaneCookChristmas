// WHAT FLOATS IN FRONT OF YOU, IN THE HEADSET (a pop-up, the stars): it goes where you go. It hangs from the same thing you do, your own bit of floor (player.rig: walking, turning,
// the car you're in), so however fast that's going it doesn't move against you at all: no trailing behind, no catching up in jumps. It only drifts, and gently: after your head as
// you lean or step about your room, and round after your eyes once you've looked properly away from it. Worked out last thing before the picture, when everything's moved (main.js frame)
//
//   const f = new Follow(); f.fresh()            straight in front, the next time
//   f.step(mesh, camera, rig, dt, d, up)         d: how far off; up: how much higher than your eyes (negative: lower), for each metre of that. Returns how far off it is now
import * as THREE from 'three';

const _e = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), LAZY = 0.30, EASE = 0.26, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Follow {
  constructor() { this.at = new THREE.Vector3(); this.yaw = this.v = 0; this.d = 0; this.up = 0; this.go = false; this.new = true; }
  fresh() { this.new = true; }
  step(m, camera, rig, dt, d, up) {
    dt = Math.min(0.1, Math.max(0, dt)); rig.updateMatrixWorld(true); camera.getWorldPosition(_e); rig.worldToLocal(_e); rig.getWorldQuaternion(_q); _u.set(0, 0, 1).applyQuaternion(_q); const base = Math.atan2(_u.x, _u.z);
    camera.getWorldQuaternion(_q); _u.set(0, 0, -1).applyQuaternion(_q); if (Math.hypot(_u.x, _u.z) < 0.35) _u.set(0, _u.y > 0 ? -1 : 1, 0).applyQuaternion(_q); const see = turn(Math.atan2(_u.x, _u.z) - base);      // (looking straight up or down: which way the top of your head is)
    if (this.new) { this.new = false; this.at.copy(_e); this.yaw = see; this.v = 0; this.d = d; this.up = up; this.go = false; }
    this.at.lerp(_e, 1 - Math.exp(-dt * 7)); this.d += (d - this.d) * (1 - Math.exp(-dt * (d < this.d ? 9 : 2.5))); this.up += (up - this.up) * (1 - Math.exp(-dt * 3));
    // round after your eyes: not for a glance, and it starts and stops softly (a spring with no bounce in it)
    const off = turn(see - this.yaw); if (Math.abs(off) > LAZY) this.go = true; else if (Math.abs(off) < 0.02 && Math.abs(this.v) < 0.05) this.go = false;
    const w = 2 / EASE, n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { const x = turn(see - this.yaw); this.v += ((this.go ? w * w * x : 0) - 2 * w * this.v) * h; this.yaw += this.v * h; }
    const a = base + this.yaw; _e.copy(this.at); rig.localToWorld(_e); m.position.set(_e.x + Math.sin(a) * this.d, _e.y + this.up * this.d, _e.z + Math.cos(a) * this.d); m.up.copy(UP); m.lookAt(_e); return this.d;
  }
}
