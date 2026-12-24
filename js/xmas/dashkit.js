// WHERE THINGS STAND ON THE DASHBOARD ON A PHONE. A phone sees a narrow slice of the car from the driver's seat, and there are thumbs over two of its corners: so the sat nav (on an
// arm by the wheel) and the turbo lever (on the dash the other side of it) are stood where this phone, held this way up, has room for them. They're things in the car all the same:
// look round and they stay where they are. (A computer and a headset have the ones built into the car.)
import * as THREE from 'three';
const _q = new THREE.Quaternion(), _d = new THREE.Vector3(), _X = new THREE.Vector3(1, 0, 0);
export const phone = (p) => !!p.flatMode && matchMedia('(pointer: coarse)').matches;
export class Seat {
  // the car's own frame: x to the driver's left, y up, z ahead. As you're sat when you get in (drive.js place(): looking down a bit, a bit more with the phone upright)
  constructor(p, C) { const c = p.camera; this.eye = new THREE.Vector3(...C.eye); this.W = innerWidth; this.H = innerHeight; this.up = this.H > this.W; this.ty = Math.tan(c.fov * Math.PI / 360) * (p.zoomK || 1); this.tx = this.ty * this.W / this.H; this.pitch = this.up ? -0.2 : -0.1; this.steer = C.steer || [C.eye[0], C.eye[1] - 0.32, C.eye[2] + 0.475]; }
  // the spot in the car that's at (x, y) on the screen, so far off ahead
  at(x, y, far, out = new THREE.Vector3()) { _d.set((x / this.W * 2 - 1) * this.tx, (1 - y / this.H * 2) * this.ty, -1).applyQuaternion(_q.setFromAxisAngle(_X, this.pitch)); return out.set(-_d.x, _d.y, -_d.z).multiplyScalar(far).add(this.eye); }
  // where a spot in the car is on the screen
  px(x, y, z) { _d.set(-(x - this.eye.x), y - this.eye.y, -(z - this.eye.z)).applyQuaternion(_q.setFromAxisAngle(_X, -this.pitch)); return [(_d.x / -_d.z / this.tx + 1) / 2 * this.W, (1 - _d.y / -_d.z / this.ty) / 2 * this.H]; }
  // how big a point of the screen is, that far off (metres)
  size(far) { return 2 * this.ty * far / this.H; }
  // the sides of the steering wheel, on the screen
  wheel() { const [x, y, z] = this.steer; return [this.px(x + 0.186, y, z)[0], this.px(x - 0.186, y, z)[0]]; }
  // a control's box on the screen, or null if it isn't there
  static box(id) { const e = document.getElementById(id); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const r = e.getBoundingClientRect(); return r.width > 4 ? r : null; }
}
// worked out as you get in, twice more as the buttons settle, and again whenever the phone's turned
export class Again { constructor() { this.t = 0; this.n = 0; this.k = ''; } due(dt, cam) { this.t += dt; const k = innerWidth + 'x' + innerHeight; if (Math.abs(cam.aspect - innerWidth / innerHeight) > 0.02) return false; if (k !== this.k) { this.k = k; this.t = 0; this.n = 1; return true; } if (this.n < 3 && this.t > this.n * 0.35) { this.n++; return true; } return false; } }
