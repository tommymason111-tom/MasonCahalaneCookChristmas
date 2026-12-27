// WHERE EVERYTHING IS, THE SAME SUMS WITH LESS GOING BACK AND FORTH. Every picture three.js goes round the three thousand things in the house, and for each of them asks one thing to work out where it is on what it's
// hung from, another to work out where that puts it in the house, and then each thing hung on it to do the same. This does the lot in the one place, straight from number to number: the very same sums in the very same
// order, so the very same answers, in about two thirds of the time. (Anything that has its own way of doing it (a person, a camera, a skin) still does it its own way: it's asked just as it was)
//   ON.on = false     three.js's own again (for the tests)
import * as THREE from './three.mjs';
const O = THREE.Object3D.prototype, was = O.updateMatrixWorld, own = O.updateMatrix; let quick = true;
// (off: three.js's own is put right back, not gone through from here, or the old way would come out dearer than it was)
export const ON = { get on() { return quick; }, set on(v) { quick = !!v; if (O.updateMatrixWorld === was || O.updateMatrixWorld === put) O.updateMatrixWorld = quick ? put : was; } };

// (where it is, how it's turned and how big: Matrix4.compose)
function made(o) {
  const p = o.position, q = o.quaternion, s = o.scale, t = o.matrix.elements, x = q._x, y = q._y, z = q._z, w = q._w, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2, sx = s.x, sy = s.y, sz = s.z;
  t[0] = (1 - (yy + zz)) * sx; t[1] = (xy + wz) * sx; t[2] = (xz - wy) * sx; t[3] = 0; t[4] = (xy - wz) * sy; t[5] = (1 - (xx + zz)) * sy; t[6] = (yz + wx) * sy; t[7] = 0; t[8] = (xz + wy) * sz; t[9] = (yz - wx) * sz; t[10] = (1 - (xx + yy)) * sz; t[11] = 0; t[12] = p.x; t[13] = p.y; t[14] = p.z; t[15] = 1;
}
// (what it's hung on, and where it is on that: Matrix4.multiplyMatrices, less the bottom row, that's nought, nought, nought and one. If it isn't, it's done in full)
function hung(A, B, T) {
  const a = A.elements, b = B.elements; if (a[3] !== 0 || a[7] !== 0 || a[11] !== 0 || a[15] !== 1 || b[3] !== 0 || b[7] !== 0 || b[11] !== 0 || b[15] !== 1) { T.multiplyMatrices(A, B); return; }
  const t = T.elements, a0 = a[0], a1 = a[1], a2 = a[2], a4 = a[4], a5 = a[5], a6 = a[6], a8 = a[8], a9 = a[9], a10 = a[10]; let x = b[0], y = b[1], z = b[2]; t[0] = a0 * x + a4 * y + a8 * z; t[1] = a1 * x + a5 * y + a9 * z; t[2] = a2 * x + a6 * y + a10 * z; t[3] = 0;
  x = b[4]; y = b[5]; z = b[6]; t[4] = a0 * x + a4 * y + a8 * z; t[5] = a1 * x + a5 * y + a9 * z; t[6] = a2 * x + a6 * y + a10 * z; t[7] = 0; x = b[8]; y = b[9]; z = b[10]; t[8] = a0 * x + a4 * y + a8 * z; t[9] = a1 * x + a5 * y + a9 * z; t[10] = a2 * x + a6 * y + a10 * z; t[11] = 0;
  x = b[12]; y = b[13]; z = b[14]; t[12] = a0 * x + a4 * y + a8 * z + a[12]; t[13] = a1 * x + a5 * y + a9 * z + a[13]; t[14] = a2 * x + a6 * y + a10 * z + a[14]; t[15] = 1;
}
function put(force) {
  if (this.matrixAutoUpdate) { if (this.updateMatrix === own) { made(this); this.matrixWorldNeedsUpdate = true; } else this.updateMatrix(); }
  if (this.matrixWorldNeedsUpdate || force) {
    if (this.matrixWorldAutoUpdate === true) { const P = this.parent; if (P === null) this.matrixWorld.copy(this.matrix); else hung(P.matrixWorld, this.matrix, this.matrixWorld); }
    this.matrixWorldNeedsUpdate = false; force = true;
  }
  const L = this.children; for (let i = 0, n = L.length; i < n; i++) { const c = L[i]; if (c.updateMatrixWorld === put) put.call(c, force); else c.updateMatrixWorld(force); }
}
if (!was.quick) { put.quick = true; O.updateMatrixWorld = put; }
