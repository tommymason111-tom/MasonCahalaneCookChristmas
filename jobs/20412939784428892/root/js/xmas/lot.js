// SEVERAL LITTLE THINGS THAT MOVE, IN ONE DRAW. They're one shape, and each piece knows which corners are its own: when it moves only those are worked out and sent to the
// graphics chip. (Five chime tubes, their striker and their sail were eight things to draw; a clock's three hands and its pendulum would have been four.)
//   const L = new Lot(scene, name, far)      p = L.add(parts, x, y, z, ry)   parts: painted shapes (geo.js part()), or modelled ones of one kind, in metres round (x, y, z)
//   L.build()   L.turn(p, q, d)   turned by q about (x, y, z), shifted by d      L.look(head)   drawn, if it's within far of you      L.dispose()
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { vcLambert } from '../geo.js';
const _v = new THREE.Vector3(), no = () => {};
export class Lot {
  constructor(scene, name, far, mat = vcLambert) { this.scene = scene; this.name = name; this.far = far; this.mat = mat; this.list = []; this.n = 0; this.mesh = null; }
  add(parts, x, y, z, ry = 0) { const g = parts.length > 1 ? mergeGeometries(parts, false) : parts[0].clone(); g.rotateY(ry); g.translate(x, y, z); const p = { from: this.n, n: g.attributes.position.count, at: new THREE.Vector3(x, y, z) }; this.n += p.n; this.list.push(g); return p; }
  build() {
    if (!this.list.length) return false; const g = this.geo = mergeGeometries(this.list, false); for (const q of this.list) q.dispose(); this.list = null; g.computeBoundingSphere(); g.boundingSphere.radius += 0.1; this.c = g.boundingSphere.center;
    this.P = g.attributes.position; this.N = g.attributes.normal; this.p0 = this.P.array.slice(); this.n0 = this.N.array.slice(); this.P.usage = this.N.usage = THREE.DynamicDrawUsage;
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = this.name; m.raycast = no; m.userData.live = m.userData.details = true; m.receiveShadow = this.mat === vcLambert; m.matrixAutoUpdate = false; m.visible = false; this.scene.add(m); return true; }
  turn(p, q, d = null) {
    const a = p.from * 3, b = a + p.n * 3, X = this.P.array, Y = this.N.array, X0 = this.p0, Y0 = this.n0, { x, y, z } = p.at, dx = x + (d ? d.x : 0), dy = y + (d ? d.y : 0), dz = z + (d ? d.z : 0);
    for (let i = a; i < b; i += 3) { _v.set(X0[i] - x, X0[i + 1] - y, X0[i + 2] - z).applyQuaternion(q); X[i] = _v.x + dx; X[i + 1] = _v.y + dy; X[i + 2] = _v.z + dz; _v.set(Y0[i], Y0[i + 1], Y0[i + 2]).applyQuaternion(q); Y[i] = _v.x; Y[i + 1] = _v.y; Y[i + 2] = _v.z; }
    for (const A of [this.P, this.N]) { const R = A.updateRanges, l = R[R.length - 1]; if (l && l.start === a) l.count = b - a; else A.addUpdateRange(a, b - a); A.needsUpdate = true; } }
  look(head) { const on = head.distanceTo(this.c) < this.far; if (this.mesh.visible !== on) this.mesh.visible = on; return on; }
  dispose() { if (!this.mesh) return; this.mesh.removeFromParent(); this.geo.dispose(); }
}
