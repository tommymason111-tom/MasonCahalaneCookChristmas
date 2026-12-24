// WHERE THINGS STAND ON THE DASHBOARD ON A PHONE. A phone sees a narrow slice of the car from the driver's seat, and there are thumbs over two of its corners: so the sat nav (on an
// arm by the wheel) and the turbo lever (on the dash the other side of it) are stood where this phone, held this way up, has room for them. They're things in the car all the same:
// look round and they stay where they are. (A computer and a headset have the ones built into the car.)
import * as THREE from 'three';
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _d = new THREE.Vector3(), _p = new THREE.Vector3();
export const phone = (p) => !!p.flatMode && matchMedia('(pointer: coarse)').matches;
export class Seat {
  // the car's own frame: x to the driver's left, y up, z ahead. As you're sat when you get in (drive.js place(): looking down a bit, a bit more with the phone upright)
  // (worked out from where your eyes really are, and how the car's stood: one on a slope isn't level, and you are)
  constructor(p, car) { const c = p.camera, C = car.C, B = car.body; B.updateWorldMatrix(true, false); c.updateWorldMatrix(true, false); this.eye = B.worldToLocal(new THREE.Vector3().setFromMatrixPosition(c.matrixWorld)); if (this.eye.distanceTo(_d.set(...C.eye)) > 0.25) this.eye.copy(_d); this.W = innerWidth; this.H = innerHeight; this.up = this.H > this.W; this.ty = Math.tan(c.fov * Math.PI / 360) * (p.zoomK || 1); this.tx = this.ty * this.W / this.H; this.pitch = this.up ? -0.2 : -0.1; this.steer = C.steer || [C.eye[0], C.eye[1] - 0.32, C.eye[2] + 0.475];
    this.tilt = C.tilt; this.q = B.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(_q.setFromEuler(_e.set(this.pitch, car.ry + Math.PI, 0, 'YXZ'))); this.back = this.q.clone().invert(); }
  // the spot in the car that's at (x, y) on the screen, so far off ahead
  at(x, y, far, out = new THREE.Vector3()) { _d.set((x / this.W * 2 - 1) * this.tx, (1 - y / this.H * 2) * this.ty, -1).applyQuaternion(this.q); return out.copy(_d).multiplyScalar(far).add(this.eye); }
  // where a spot in the car is on the screen
  px(x, y, z) { _d.set(x - this.eye.x, y - this.eye.y, z - this.eye.z).applyQuaternion(this.back); return [(_d.x / -_d.z / this.tx + 1) / 2 * this.W, (1 - _d.y / -_d.z / this.ty) / 2 * this.H]; }
  // the box round some of a thing's own corners, once it's stood there: [left, top, right, bottom]
  round(o, L) { const B = [1e9, 1e9, -1e9, -1e9]; o.updateMatrix(); for (const l of L) { _p.set(...l).applyMatrix4(o.matrix); const [x, y] = this.px(_p.x, _p.y, _p.z); B[0] = Math.min(B[0], x); B[1] = Math.min(B[1], y); B[2] = Math.max(B[2], x); B[3] = Math.max(B[3], y); } return B; }
  // how big a point of the screen is, that far off (metres)
  size(far) { return 2 * this.ty * far / this.H; }
  // the steering wheel's rim on the screen, and how far across it goes
  wheel() { if (this.rim) return this.rim; const [x, y, z] = this.steer, t = (this.tilt || 24) * Math.PI / 180, L = []; for (let i = 0; i < 40; i++) { const a = i / 20 * Math.PI, u = Math.sin(a) * 0.186; L.push(this.px(x + Math.cos(a) * 0.186, y + u * Math.cos(t), z + u * Math.sin(t))); } L.left = Math.min(...L.map(p => p[0])); L.right = Math.max(...L.map(p => p[0])); return this.rim = L; }
  // is a box (its middle, how wide and high) clear of the wheel and of the buttons under your thumbs? gap: by this much
  clear(x, y, w, h, gap = 6) { const l = x - w / 2 - gap, r = x + w / 2 + gap, t = y - h / 2 - gap, b = y + h / 2 + gap; for (const id of ['stick', 'btn-sit', 'btn-eat', 'btn-pause', 'satnav']) { const q = Seat.box(id); if (q && q.left < r && q.right > l && q.top < b && q.bottom > t) return false; } const R = this.wheel(); let inn = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [ax, ay] = R[i], [bx, by] = R[j]; if (ax > l && ax < r && ay > t && ay < b) return false; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn; } return !inn; }
  // a control's box on the screen, or null if it isn't there
  static box(id) { const e = document.getElementById(id); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const r = e.getBoundingClientRect(); return r.width > 4 ? r : null; }
}
// the top of a car's dashboard, felt for from above: how high it is at a spot in the car (its own frame), -1 where there's none
export function dashOf(car) { if (car.dashTop) return car.dashTop; const T = []; for (const g of [car.in, car.out]) if (g) g.traverse(o => { if (!o.isMesh || o.material.transparent || o === (car.dial && car.dial.m)) return; const P = o.geometry.attributes.position, I = o.geometry.index ? o.geometry.index.array : null, n = I ? I.length : P.count; for (let k = 0; k < n; k += 3) { const v = [0, 1, 2].map(j => I ? I[k + j] : k + j), X = v.map(i => P.getX(i)), Z = v.map(i => P.getZ(i)), Y = v.map(i => P.getY(i)); if (Math.max(...X) < -0.75 || Math.min(...X) > 0.55 || Math.max(...Z) < 0.2 || Math.min(...Z) > 1.05 || Math.max(...Y) < 0.6 || Math.min(...Y) > 1.22) continue; T.push([X, Y, Z, (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2])]); } });
  return car.dashTop = (x, z) => { let h = -1; for (const [X, Y, Z, d] of T) { if (Math.abs(d) < 1e-10) continue; const u = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / d; if (u < 0 || u > 1) continue; const v = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / d; if (v < 0 || u + v > 1) continue; const y = u * Y[0] + v * Y[1] + (1 - u - v) * Y[2]; if (y > h && y < 1.22) h = y; } return h; }; }
// worked out as you get in, twice more as the buttons settle, and again whenever the phone's turned
export class Again { constructor() { this.t = 0; this.n = 0; this.k = ''; } due(dt, cam) { this.t += dt; const k = innerWidth + 'x' + innerHeight; if (Math.abs(cam.aspect - innerWidth / innerHeight) > 0.02) return false; if (k !== this.k) { this.k = k; this.t = 0; this.n = 1; return true; } if (this.n < 3 && this.t > this.n * 0.35) { this.n++; return true; } return false; } }
