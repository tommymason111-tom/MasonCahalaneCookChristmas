// WHERE EACH LITTLE BONE GOES (ragdoll.js, sync): fingers, thumbs and feet, some thirty of them to a person, every picture. three.js does these sums one small step at a time, each step's
// numbers wrapped up and thrown away, and multiplies a whole table out for what's only a shift. These are the same sums in the same order with the noughts and ones left out, so they come to
// the very same numbers (two hundred thousand hands and feet tried both ways, 0 different), with nothing made. m: a Matrix4.
const Q = new Float64Array(4);
export const TURN = new Float64Array(1);      // (how far round, for bend(): put here just before it's asked)
// a body at p, turned q, with its own middle c taken off
export function stand(m, p, q, c) {
  const e = m.elements, x = q.x, y = q.y, z = q.z, w = q.w, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2, a = -c.x, b = -c.y, d = -c.z;
  const m0 = 1 - (yy + zz), m1 = xy + wz, m2 = xz - wy, m4 = xy - wz, m5 = 1 - (xx + zz), m6 = yz + wx, m8 = xz + wy, m9 = yz - wx, m10 = 1 - (xx + yy);
  e[0] = m0; e[1] = m1; e[2] = m2; e[3] = 0; e[4] = m4; e[5] = m5; e[6] = m6; e[7] = 0; e[8] = m8; e[9] = m9; e[10] = m10; e[11] = 0;
  e[12] = m0 * a + m4 * b + m8 * d + p.x; e[13] = m1 * a + m5 * b + m9 * d + p.y; e[14] = m2 * a + m6 * b + m10 * d + p.z; e[15] = 1;
}
// moved along by c, in its own frame
export function shift(m, c) { const e = m.elements, x = c.x, y = c.y, z = c.z; e[12] = e[0] * x + e[4] * y + e[8] * z + e[12]; e[13] = e[1] * x + e[5] * y + e[9] * z + e[13]; e[14] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
function turn(m, p) {
  const e = m.elements, x = Q[0], y = Q[1], z = Q[2], w = Q[3], x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2, px = p.x, py = p.y, pz = p.z;
  const b0 = 1 - (yy + zz), b1 = xy + wz, b2 = xz - wy, b4 = xy - wz, b5 = 1 - (xx + zz), b6 = yz + wx, b8 = xz + wy, b9 = yz - wx, b10 = 1 - (xx + yy), b12 = b0 * -px + b4 * -py + b8 * -pz + px, b13 = b1 * -px + b5 * -py + b9 * -pz + py, b14 = b2 * -px + b6 * -py + b10 * -pz + pz;
  for (let i = 0; i < 3; i++) { const a = e[i], b = e[i + 4], c = e[i + 8]; e[i] = a * b0 + b * b1 + c * b2; e[i + 4] = a * b4 + b * b5 + c * b6; e[i + 8] = a * b8 + b * b9 + c * b10; e[i + 12] = a * b12 + b * b13 + c * b14 + e[i + 12]; }
}
// turned by q about p
export function about(m, p, q) { Q[0] = q.x; Q[1] = q.y; Q[2] = q.z; Q[3] = q.w; turn(m, p); }
// turned about the line `axis` through p, by TURN[0]
export function bend(m, p, axis) { const h = TURN[0] / 2, s = Math.sin(h); Q[0] = axis.x * s; Q[1] = axis.y * s; Q[2] = axis.z * s; Q[3] = Math.cos(h); turn(m, p); }
// shrunk away to next to nothing at w
export function shrink(m, w) { const e = m.elements, k = 0.001, x = k * -w.x + w.x, y = k * -w.y + w.y, z = k * -w.z + w.z; for (let i = 0; i < 3; i++) { const a = e[i], b = e[i + 4], c = e[i + 8]; e[i] = a * k; e[i + 4] = b * k; e[i + 8] = c * k; e[i + 12] = a * x + b * y + c * z + e[i + 12]; } }
// taken apart again, into a bone's own place, turn and size
export function apart(m, bone) {
  const e = m.elements, e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], P = bone.position, S = bone.scale, q = bone.quaternion;
  let sx = Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2); const sy = Math.sqrt(e4 * e4 + e5 * e5 + e6 * e6), sz = Math.sqrt(e8 * e8 + e9 * e9 + e10 * e10); if (-e8 * e5 * e2 - e0 * e9 * e6 + e0 * e5 * e10 + e8 * e1 * e6 - e4 * e1 * e10 + e4 * e9 * e2 < 0) sx = -sx;
  P.x = e[12]; P.y = e[13]; P.z = e[14]; const ix = 1 / sx, iy = 1 / sy, iz = 1 / sz, m11 = e0 * ix, m21 = e1 * ix, m31 = e2 * ix, m12 = e4 * iy, m22 = e5 * iy, m32 = e6 * iy, m13 = e8 * iz, m23 = e9 * iz, m33 = e10 * iz, t = m11 + m22 + m33;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1.0); q._w = 0.25 / s; q._x = (m32 - m23) * s; q._y = (m13 - m31) * s; q._z = (m21 - m12) * s; }
  else if (m11 > m22 && m11 > m33) { const s = 2.0 * Math.sqrt(1.0 + m11 - m22 - m33); q._w = (m32 - m23) / s; q._x = 0.25 * s; q._y = (m12 + m21) / s; q._z = (m13 + m31) / s; }
  else if (m22 > m33) { const s = 2.0 * Math.sqrt(1.0 + m22 - m11 - m33); q._w = (m13 - m31) / s; q._x = (m12 + m21) / s; q._y = 0.25 * s; q._z = (m23 + m32) / s; }
  else { const s = 2.0 * Math.sqrt(1.0 + m33 - m11 - m22); q._w = (m21 - m12) / s; q._x = (m13 + m31) / s; q._y = (m23 + m32) / s; q._z = 0.25 * s; }
  q._onChangeCallback(); S.x = sx; S.y = sy; S.z = sz;
}
