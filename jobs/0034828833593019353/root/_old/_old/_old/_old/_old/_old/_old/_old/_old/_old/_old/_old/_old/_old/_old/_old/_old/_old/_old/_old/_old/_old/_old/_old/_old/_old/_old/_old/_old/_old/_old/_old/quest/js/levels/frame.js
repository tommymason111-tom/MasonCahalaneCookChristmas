// A PICTURE FRAME ON A WALL, as a framer makes one: a moulding with its corners mitred, a thin gilt slip inside it, and a card mount with its window cut on
// the slant so the white core shows. One coloured part in with the rest of the room (no draw of its own). The picture itself is hung by whoever calls this.
//   mould(k, axis, c, a, y, d, o)   flat on a wall: axis 'x' = the wall runs along x at z = c ('z': along z at x = c), a = the middle along it, y = the
//                                   middle's height, d = which way it faces (1 or -1)
//      o: { W, H: the frame's outside; w, h: the picture's own size; z: how far off the wall the picture is; col: the wood; mount: the card; gilt }
import * as THREE from 'three';

const hex = (c) => new THREE.Color(c), lift = (c, k) => { const o = c.clone(); return k > 1 ? o.lerp(new THREE.Color(0xffffff), (k - 1) * 0.5) : o.multiplyScalar(k); };
export function mould(k, axis, c, a, y, d, { W, H, w, h, z = 0.035, col = 0x1e1f21, mount = 0xf6f2e8, gilt = 0xc79a45 }) {
  const wood = hex(col), gold = hex(gilt), card = hex(mount), core = hex(0xffffff), gap = Math.min((W - w) / 2, (H - h) / 2), f = Math.max(0.018, Math.min(0.034, gap * 0.62));      // (f: how wide the moulding is, the rest is mount)
  // from the wall outside, over the moulding, down to the picture: [how far in from the outside, how far off the wall], and the colour of what leads there
  const P = [[0, 0], [0, 0.016, lift(wood, 0.8)], [f * 0.10, 0.026, lift(wood, 1.25)], [f * 0.30, 0.0335, lift(wood, 1.5)], [f * 0.42, 0.0335, wood], [f * 0.47, 0.0300, lift(wood, 0.5)], [f * 0.56, 0.0300, lift(wood, 0.6)], [f * 0.62, 0.0385, lift(wood, 1.2)], [f * 0.78, 0.0440, lift(wood, 1.55)], [f * 0.90, 0.0425, lift(wood, 0.9)], [f * 0.90, 0.0405, lift(gold, 0.6)], [f, 0.0395, gold], [f, z + 0.0022, lift(gold, 0.55)]];
  const mw = (W - w) / 2 - f, mh = (H - h) / 2 - f; const X = [], Y = []; for (const p of P) { X.push(W / 2 - p[0]); Y.push(H / 2 - p[0]); }
  const ring = P.map((p, i) => ({ x: X[i], y: Y[i], z: p[1], c: p[2] })); if (mw > 0.003 && mh > 0.003) ring.push({ x: w / 2 + 0.0028, y: h / 2 + 0.0028, z: z + 0.0022, c: card }, { x: w / 2 - 0.0008, y: h / 2 - 0.0008, z: z + 0.0002, c: core }); else ring.push({ x: w / 2 - 0.0008, y: h / 2 - 0.0008, z: z + 0.0004, c: lift(gold, 0.7) });
  const n = (ring.length - 1) * 4 * 6, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), clr = new Float32Array(n * 3); let o = 0; const S = [[1, 1], [-1, 1], [-1, -1], [1, -1]], A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), V = (r, s) => new THREE.Vector3(r.x * s[0], r.y * s[1], r.z);
  // the frame is made facing +z, then turned to the wall: x along it, seen from the front
  const turn = axis === 'x' ? (d > 0 ? (v) => v : (v) => v.set(-v.x, v.y, -v.z)) : (d > 0 ? (v) => v.set(v.z, v.y, -v.x) : (v) => v.set(-v.z, v.y, v.x)), at = axis === 'x' ? new THREE.Vector3(a, y, c) : new THREE.Vector3(c, y, a);
  for (let i = 1; i < ring.length; i++) for (let s = 0; s < 4; s++) { const p = ring[i - 1], q = ring[i], s0 = S[s], s1 = S[(s + 1) % 4], a0 = V(p, s0), a1 = V(p, s1), b0 = V(q, s0), b1 = V(q, s1);
    N.crossVectors(A.subVectors(a1, a0), B.subVectors(b0, a0)); if (N.lengthSq() < 1e-14) N.set(0, 0, 1); N.normalize(); const t = q.c; turn(N);
    for (const v of [a0, a1, b1, a0, b1, b0]) { const u = turn(v.clone()).add(at); pos[o] = u.x; pos[o + 1] = u.y; pos[o + 2] = u.z; nor[o] = N.x; nor[o + 1] = N.y; nor[o + 2] = N.z; clr[o] = t.r; clr[o + 1] = t.g; clr[o + 2] = t.b; o += 3; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3)); k.parts.push(g);
}
// A MOULDED PANEL ON A DOOR w x h (arch: how far its top bows up in the middle), its middle at 0, 0, facing +z from z = 0: a bead round it, a hollow, and the raised middle.
// As a list of [shape, how light], to go in with the door it's on
export function panel(w, h, arch = 0) {
  const O = [[w / 2, -h / 2]]; if (arch) for (let i = 0; i <= 10; i++) { const u = 1 - i / 5; O.push([u * w / 2, h / 2 - arch * u * u]); } else O.push([w / 2, h / 2], [-w / 2, h / 2]); O.push([-w / 2, -h / 2]);
  const n = O.length, M = O.map((p, i) => { const a = O[(i + n - 1) % n], b = O[(i + 1) % n], e = (q, r) => { const x = r[0] - q[0], y = r[1] - q[1], l = Math.hypot(x, y); return [-y / l, x / l]; }, s = e(a, p), t = e(p, b), k = 1 + s[0] * t[0] + s[1] * t[1]; return [(s[0] + t[0]) / k, (s[1] + t[1]) / k]; });
  const P = [[0, 0], [0.002, 0.0045, 0.97], [0.007, 0.007, 1.02], [0.012, 0.0055, 1], [0.019, 0.0012, 0.9], [0.029, 0.001, 0.86], [0.054, 0.0052, 0.97], [0.056, 0.006, 1]], at = (i, [d, z]) => [O[i][0] + M[i][0] * d, O[i][1] + M[i][1] * d, z], out = [];
  const shape = (T, light) => { const g = new THREE.BufferGeometry(), a = new Float32Array(T.length * 9); T.forEach((t, i) => t.forEach((v, j) => a.set(v, i * 9 + j * 3))); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals(); out.push([g, light]); };
  for (let k = 1; k < P.length; k++) { const T = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = at(i, P[k - 1]), b = at(j, P[k - 1]), c = at(j, P[k]), d = at(i, P[k]); T.push([a, b, c], [a, c, d]); } shape(T, P[k][2]); }
  const q = P[P.length - 1], F = []; for (let i = 0; i < n; i++) F.push([[0, 0, q[1]], at(i, q), at((i + 1) % n, q)]); shape(F, 1); return out;
}
