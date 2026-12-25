// SEVERAL LITTLE THINGS THAT MOVE, FOR NOTHING EXTRA TO DRAW. The doors and drawers are already drawn all together in one go, each copy with its own place (loose.js batchMovers): these join
// them, so a clock's hands, a switch's rocker or a wind chime are a few more copies in a draw that's happening anyway, and moving one is sending its place, not its corners.
// Where there's no such lot of doors to join (or it isn't made of just the same stuff), they're one shape of their own, and only the corners of the piece that moved are sent.
//   const L = new Lot(scene, name, far)      p = L.add(parts, x, y, z, ry)   parts: painted shapes (geo.js part()), or modelled ones of one kind, in metres round (x, y, z)
//   L.build()   L.turn(p, q, d)   turned by q about (x, y, z), shifted by d      L.look(head)   drawn, if it's within far of you      L.dispose()
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { vcLambert } from '../geo.js';
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _1 = new THREE.Vector3(1, 1, 1), no = () => {};
const alike = (a, b) => { const A = a.attributes, B = b.attributes, k = Object.keys(A); return !a.index && !b.index && k.length === Object.keys(B).length && k.every(n => B[n] && !A[n].isInterleavedBufferAttribute && !B[n].isInterleavedBufferAttribute && A[n].itemSize === B[n].itemSize && !!A[n].normalized === !!B[n].normalized && A[n].array.constructor === B[n].array.constructor); };
export class Lot {
  constructor(scene, name, far, mat = vcLambert) { this.scene = scene; this.name = name; this.far = far; this.mat = mat; this.list = []; this.n = 0; this.mesh = this.bm = null; this.on = false; this.all = []; }
  add(parts, x, y, z, ry = 0) { const g = parts.length > 1 ? mergeGeometries(parts, false) : parts[0].clone(); g.rotateY(ry); const p = { from: this.n, n: g.attributes.position.count, at: new THREE.Vector3(x, y, z), id: -1 }; this.n += p.n; this.list.push(g); this.all.push(p); return p; }
  // (the doors' lot is made with just room enough for the doors: it's made bigger once, by all that's coming)
  join() {
    const L = this.list, bm = this.scene.children.find(o => o.isBatchedMesh && o.name === 'mover-batch' && o.material === this.mat && !o.castShadow && o.visible && o._geometryInitialized && L.every(g => alike(o.geometry, g))); if (!bm) return false;
    const at = bm._maxInstanceCount, V = bm._maxVertexCount; if (bm.unusedVertexCount < this.n) bm.setGeometrySize(V + this.n - Math.max(0, bm.unusedVertexCount), bm._maxIndexCount); if (at - bm.instanceCount < L.length) bm.setInstanceCount(bm.instanceCount + L.length);
    this.all.forEach((p, i) => { p.gid = bm.addGeometry(L[i]); p.id = bm.addInstance(p.gid); bm.setMatrixAt(p.id, _m.makeTranslation(p.at.x, p.at.y, p.at.z)); bm.setVisibleAt(p.id, false); }); this.bm = bm; return true; }
  build() {
    if (!this.list.length) return false; const L = this.list, b = new THREE.Box3(), c = new THREE.Vector3(), r = this.all.map((p, i) => { const s = L[i]; s.computeBoundingSphere(); const w = s.boundingSphere.clone().translate(p.at); b.expandByPoint(w.center); return w; }); this.c = b.getCenter(new THREE.Vector3());
    let ok = false; try { ok = this.join(); } catch (e) { console.warn(this.name, e); }
    if (!ok) { this.all.forEach((p, i) => L[i].translate(p.at.x, p.at.y, p.at.z)); const g = this.geo = mergeGeometries(L, false); g.boundingSphere = new THREE.Sphere(this.c.clone(), Math.max(...r.map(w => w.center.distanceTo(this.c) + w.radius)) + 0.1);
      this.P = g.attributes.position; this.N = g.attributes.normal; this.p0 = this.P.array.slice(); this.n0 = this.N.array.slice(); this.P.usage = this.N.usage = THREE.DynamicDrawUsage;
      const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = this.name; m.raycast = no; m.userData.live = m.userData.details = true; m.receiveShadow = this.mat === vcLambert; m.matrixAutoUpdate = false; m.visible = false; this.scene.add(m); }
    for (const q of L) q.dispose(); this.list = null; return true; }
  turn(p, q, d = null) {
    if (this.bm) { _v.copy(p.at); if (d) _v.add(d); this.bm.setMatrixAt(p.id, _m.compose(_v, _q.copy(q), _1)); return; }
    const a = p.from * 3, b = a + p.n * 3, X = this.P.array, Y = this.N.array, X0 = this.p0, Y0 = this.n0, { x, y, z } = p.at, dx = x + (d ? d.x : 0), dy = y + (d ? d.y : 0), dz = z + (d ? d.z : 0);
    for (let i = a; i < b; i += 3) { _v.set(X0[i] - x, X0[i + 1] - y, X0[i + 2] - z).applyQuaternion(q); X[i] = _v.x + dx; X[i + 1] = _v.y + dy; X[i + 2] = _v.z + dz; _v.set(Y0[i], Y0[i + 1], Y0[i + 2]).applyQuaternion(q); Y[i] = _v.x; Y[i + 1] = _v.y; Y[i + 2] = _v.z; }
    for (const A of [this.P, this.N]) { const R = A.updateRanges, l = R[R.length - 1]; if (l && l.start === a) l.count = b - a; else A.addUpdateRange(a, b - a); A.needsUpdate = true; } }
  look(head) {
    if (this.bm) { let any = false; for (const p of this.all) { const on = head.distanceTo(p.at) < this.far; if (on) any = true; if (on !== !!p.on) { p.on = on; this.bm.setVisibleAt(p.id, on); } } return this.on = any; }
    const on = head.distanceTo(this.c) < this.far + this.geo.boundingSphere.radius; if (this.mesh.visible !== on) this.mesh.visible = on; return this.on = on; }
  dispose() { if (this.bm) { for (const p of this.all) this.bm.setVisibleAt(p.id, false); this.bm = null; } if (!this.mesh) return; this.mesh.removeFromParent(); this.geo.dispose(); }
}
