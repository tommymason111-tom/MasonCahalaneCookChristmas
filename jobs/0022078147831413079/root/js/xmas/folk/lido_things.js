// REG'S THINGS (lido.js): a crate of dry towels by the side of the pool, folded, with his tartan flask and its cup stood on top; and the one he keeps over his arm, ready. Two small shapes, coloured
// a point at a time, and made as he arrives.
//   T = new Towels(scene)    T.pile: put where you like.   T.drape(rag, on): the one over his left arm, wherever that is.   T.dispose()
import * as THREE from 'three';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
class Shape {
  constructor() { this.p = []; this.c = []; this.i = []; this.k = new THREE.Color(); }
  // a surface, u and v from 0 to 1: at(u, v, out) says where, col(u, v) what colour
  sheet(nu, nv, at, col) { const o = this.p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { at(i / nu, j / nv, _a); this.p.push(_a.x, _a.y, _a.z); this.k.set(col(i / nu, j / nv)); this.c.push(this.k.r, this.k.g, this.k.b); } const w = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * w + j; this.i.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } return this; }
  box(x, y, z, w, h, d, hex) { for (const [n, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) for (const s of [-1, 1]) this.sheet(1, 1, (u, v, o) => { u = (u - 0.5) * s; v -= 0.5; o.set(x + w * (n[0] * s * 0.5 + a[0] * u + b[0] * v), y + h * (n[1] * s * 0.5 + a[1] * u + b[1] * v), z + d * (n[2] * s * 0.5 + a[2] * u + b[2] * v)); }, () => hex); return this; }
  turn(x, y, z, L, col, n = 18) { return this.sheet(n, L.length - 1, (u, v, o) => { const [r, h] = L[Math.round(v * (L.length - 1))], a = -u * Math.PI * 2; o.set(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r); }, col); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const stripes = (base, a, b) => (v) => { const e = Math.min(v, 1 - v); return e > 0.07 && e < 0.10 || e > 0.17 && e < 0.20 ? b : e > 0.11 && e < 0.16 ? a : base; };
// one folded in three and in half: a fat soft slab with its folds showing at the front
function folded(S, y, turn, h, col, seed) { const c = Math.cos(turn), s = Math.sin(turn), w = 0.40, d = 0.27, e = 5; S.sheet(26, 12, (u, v, o) => { const a = u * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), pw = (q) => Math.sign(q) * Math.pow(Math.abs(q), 0.22), x = (v - 0.5) * w * (1 + 0.012 * hash(Math.round(u * 26) % 26, seed)), z = pw(ca) * d / 2, yy = pw(sa) * h / 2; const lip = ca > 0.35 ? 0.10 * h * Math.cos(yy / h * Math.PI * e) : 0; o.set(x * c + (z + lip) * s, y + h / 2 + yy * (1 - 0.10 * Math.abs(v - 0.5)), (z + lip) * c - x * s); }, (u, v) => col(v));
  for (const q of [0, 1]) S.sheet(1, 8, (u, v, o) => { const x = (q - 0.5) * w * 0.995, z = (v - 0.5) * d * 0.94, yy = (u - 0.5) * h * 0.86 * (q ? 1 : -1); o.set(x * c + z * s, y + h / 2 + yy, z * c - x * s); }, () => col(0)); }
const TARTAN = (u, v) => { const a = Math.floor(u * 24) % 6, b = Math.floor(v * 18) % 6; return a === 2 || b === 2 ? (a === 2 && b === 2 ? 0xe8d27a : 0x1f3b2a) : a === 5 || b === 5 ? 0xd9c25a : (a + b) % 2 ? 0x9c2024 : 0x7c181d; };

export class Towels {
  constructor(scene) {
    const m = this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), S = new Shape(), w = 0.52, d = 0.36, h = 0.27, wood = (i) => [0xb48a58, 0xa67c4c, 0xbd9563, 0x9c7345][i % 4];
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) S.box(x * (w / 2 - 0.02), h / 2, z * (d / 2 - 0.02), 0.036, h, 0.036, 0x8b6539); for (let i = 0; i < 3; i++) { const y = 0.05 + i * 0.088; for (const s of [-1, 1]) { S.box(0, y, s * d / 2, w, 0.066, 0.012, wood(i + (s > 0 ? 1 : 0))); S.box(s * w / 2, y, 0, 0.012, 0.066, d, wood(i + 2 + s)); } } S.box(0, 0.03, 0, w - 0.03, 0.02, d - 0.03, 0x7a5a35);
    let y = 0.045; [[0.075, 0.02, stripes(0xf2efe6, 0x2f6b8f, 0x2f6b8f)], [0.078, -0.05, stripes(0xc9424a, 0xf4e6cf, 0xf4e6cf)], [0.070, 0.04, stripes(0x3f8f86, 0xe9f2ea, 0xe9f2ea)], [0.074, -0.02, stripes(0xf0c24f, 0xffffff, 0xd07a2c)], [0.068, 0.07, stripes(0xeef0f2, 0xb0305f, 0xb0305f)]].forEach(([t, a, c], i) => { folded(S, y, a, t, c, i); y += t * 0.93; });
    // the flask, on its feet on the top one, and its cup beside it with the last of the soup in
    y += 0.006; S.turn(-0.075, y, 0.01, [[0.001, 0], [0.040, 0], [0.043, 0.006], [0.043, 0.014]], () => 0x2c2c30); S.turn(-0.075, y + 0.014, 0.01, Array.from({ length: 19 }, (_, i) => [0.0425, i / 18 * 0.165]), TARTAN, 48); S.turn(-0.075, y + 0.179, 0.01, [[0.043, 0], [0.043, 0.008], [0.034, 0.020], [0.031, 0.022], [0.031, 0.036], [0.026, 0.040], [0.001, 0.040]], (u, v) => (v > 0.4 ? 0xe9e2d2 : 0xc3c6cb));
    S.turn(0.055, y, 0.035, [[0.001, 0], [0.026, 0], [0.034, 0.052], [0.036, 0.054], [0.032, 0.052], [0.027, 0.034], [0.001, 0.034]], (u, v) => (v > 0.9 ? 0xb5502a : v > 0.75 ? 0xf4efe2 : 0x9c2024));
    const p = this.pile = new THREE.Mesh(S.done(), m); p.name = 'towels'; p.castShadow = true;
    // the one over his arm: over it and down both sides, longer at the front, hanging in soft folds
    const A = new Shape(), col = stripes(0xf2f0ea, 0x2c5f86, 0x2c5f86), over = (s) => { const r = 0.052, arc = Math.PI * r; if (s < 0.40) return [r, -(0.40 - s)]; if (s < 0.40 + arc) { const a = (s - 0.40) / r; return [Math.cos(a) * r, Math.sin(a) * r]; } return [-r, -(s - 0.40 - arc)]; }, LEN = 0.40 + Math.PI * 0.052 + 0.30;
    for (const k of [0, 1]) A.sheet(30, 14, (u, v, o) => { const s = u * LEN, [a, b] = over(s), hang = Math.max(0, -b), n = k ? 0.012 : 0, f = Math.sin(v * 15 + 1.2) * 0.013 * hang / 0.3 + Math.sin(v * 7 + (a > 0 ? 0 : 2)) * 0.014 * hang / 0.3; const l = Math.hypot(a, Math.max(0, b)) || 1; o.set((v - 0.5) * 0.25 * (1 - 0.10 * hang), b + (b > 0 ? b / l * n : 0), a + a / l * n * (b > 0 ? 1 : 1) + Math.sign(a) * (f - 0.05 * hang * hang / 0.16)); }, (u) => col(u));
    const q = this.arm = new THREE.Mesh(A.done(), m); q.name = 'towel'; q.castShadow = true; q.matrixAutoUpdate = false; q.frustumCulled = false; for (const o of [p, q]) { o.userData.live = o.userData.details = true; o.raycast = () => {}; scene.add(o); } this.along = V().set(0, 0, 1);
  }
  drape(r, on) { const q = this.arm; if (q.visible !== on) q.visible = on; if (!on) return; const P = r.parts.lArmL, b = P.body, d = P.def, Q = b.quaternion; _a.copy(d.a).sub(d.center).applyQuaternion(Q).add(b.position); _b.copy(d.b).sub(d.center).applyQuaternion(Q).add(b.position); const mid = _c.copy(_a).lerp(_b, 0.55), al = _b.sub(_a); al.y *= 0.5; al.normalize(); this.along.lerp(al, 0.35).normalize(); const x = this.along, z = _a.crossVectors(x, UP).normalize(); _b.crossVectors(z, x); _m.makeBasis(x, _b, z); _m.setPosition(mid.x, mid.y - 0.012, mid.z); q.matrix.copy(_m); q.matrixWorld.copy(_m); }
  dispose() { for (const o of [this.pile, this.arm]) { o.removeFromParent(); o.geometry.dispose(); } this.mat.dispose(); }
}
