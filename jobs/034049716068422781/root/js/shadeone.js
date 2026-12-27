// THE SUN'S SHADOW ON A PHONE OR A COMPUTER, WITH THE HOUSE IN A FEW DRAWINGS. Their shadow's too big to keep a copy of (shadekeep.js, a headset's: copying one that size every picture costs the graphics chip more than it saves). So every
// picture somebody moved, which is all of them, everything in the house was drawn into it one thing at a time: a hundred drawings or so. Most of those are plain things that are stood still. So once they've been still a while they're
// put together into a few shapes, where they stand, and each of those is one drawing. It's the same triangles in the same places. Pick one up, open it or knock it over, and it's taken out of the shape it's in and drawn by itself.
//   Together(draw, whereIs, holed)     shadekeep.js has the one there is
//     .render(sm, lights, scene, cam, renderer)      instead of three.js's own way
//     .info()                                         { shapes, inside, alone, draws, skips }
import * as THREE from 'three';
import { slowly } from './pace.js';

const STILL = 60, CALM = 120, FEW = 8, VERTS = 30000, TRIS = 60000, NONE = THREE.Object3D.prototype.onBeforeShadow, TURNED = { 0: THREE.BackSide, 1: THREE.FrontSide, 2: THREE.DoubleSide }, _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _f = new THREE.Frustum();      // (what's too far off for the sun's picture is left out: three.js skips it by itself)
const vertsOf = (g) => g.attributes.position.count, long = (g) => (g.index ? g.index.count : vertsOf(g)), sideOf = (m) => (m.shadowSide !== null ? m.shadowSide : TURNED[m.side]);
export class Together {
  constructor(draw, whereIs, holed) { this.draw = draw; this.whereIs = whereIs; this.holed = holed; this.scene = null; this.was = null; this.list = []; this.shapes = []; this.turn = this.calm = 0; this.sig = NaN; this.busy = false; this.n = { draws: 0, skips: 0 }; this.off = false; this.each = (o) => this.one(o); }
  info() { return { shapes: this.shapes.length, inside: this.shapes.reduce((s, q) => s + q.left, 0), alone: this.list.length - this.shapes.length, ...this.n }; }
  // could it go in with the rest: one plain material with no holes in it, nothing that changes its shape, and nothing it does itself just for the shadow
  plain(o) { const g = o.geometry, m = o.material; return !!o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && !Array.isArray(m) && !o.customDepthMaterial && o.onBeforeShadow === NONE && !this.holed(m) && !m.wireframe && !g.morphAttributes.position && !g.isInstancedBufferGeometry && g.attributes.position && !g.attributes.position.isInterleavedBufferAttribute && vertsOf(g) <= VERTS; }
  one(o) {
    if (!o.castShadow || !(o.isMesh || o.isPoints || o.isLine)) return; const g = o.geometry, r = g.drawRange, h = this.whereIs(o) + (o.material.id || 0) * 0.71 + (o.material.visible === false ? 0.9 : 0) + r.start * 0.013 + (r.count === Infinity ? 0 : r.count * 0.017) + (g.index ? g.index.version * 3.1 : 0); this.sum += h * (1 + ++this.k * 1e-3);
    let w = this.was.get(o); if (!w) { this.was.set(o, w = { o, h, t: 0, rest: STILL, seen: 0, in: null, start: 0, count: 0, fits: this.plain(o) }); this.fresh++; } else if (w.h !== h) { w.h = h; w.t = 0; if (w.in) { this.out(w); if (w.rest < 2000) w.rest *= 2; } w.fits = this.plain(o); } else if (w.t < w.rest) w.t++;
    w.seen = this.turn; if (w.in) return; this.list.push(o); if (w.fits && w.t >= w.rest && o.material.visible) this.waiting++;
  }
  // taken out of the shape it's in: its triangles all go to nothing
  out(w) { const q = w.in; w.in = null; q.of.delete(w); q.left--; const I = q.mesh.geometry.index; I.array.fill(0, w.start, w.start + w.count); I.addUpdateRange(w.start, w.count); I.needsUpdate = true; if (q.left * 3 < q.had) this.drop(q); }
  // (not many left in it: they go back to being by themselves, till there's enough for another)
  drop(q) { for (const w of q.of) { w.in = null; if (w.seen === this.turn) this.list.push(w.o); } q.of.clear(); q.left = 0; this.shapes.splice(this.shapes.indexOf(q), 1); q.mesh.geometry.dispose(); q.mesh.material.dispose(); }
  empty() { while (this.shapes.length) this.drop(this.shapes[0]); }
  sort(scene) {
    if (this.scene !== scene) { this.empty(); this.scene = scene; this.was = new WeakMap(); this.calm = 0; this.sig = NaN; }
    this.turn++; this.list.length = this.k = this.sum = this.fresh = this.waiting = 0; scene.traverseVisible(this.each);
    for (let i = this.shapes.length; i--;) { const q = this.shapes[i]; for (const w of q.of) if (w.seen !== this.turn) { this.out(w); w.t = 0; if (!this.shapes.includes(q)) break; } }      // (gone, or put out of sight)
    if (this.fresh > 3) this.calm = 0; else this.calm++;
    if (this.waiting >= FEW && this.calm > CALM && !this.busy && !this.off) { this.busy = true; slowly(this.making()).catch(() => false).then((ok) => { this.busy = false; if (!ok) this.calm = -600; }); }
    for (let i = 0; i < this.shapes.length; i++) this.list.push(this.shapes[i].mesh);
  }
  // the next shape: as many as go in one, a few thousand points at a time (it's done on the side: pace.js)
  *making() {
    const scene = this.scene, L = [], sides = new Map(), c = this.light.shadow.camera, F = _f.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); for (const o of this.list) { const w = this.was.get(o); if (w && w.fits && !w.in && w.t >= w.rest && o.material.visible) { if (o.frustumCulled && !F.intersectsObject(o)) { w.fits = false; continue; } const k = sideOf(o.material); if (!sides.has(k)) sides.set(k, []); sides.get(k).push(w); } }
    let side = 0; for (const [k, l] of sides) if (l.length > L.length) { L.length = 0; L.push(...l); side = k; } if (L.length < 3) return false;
    const pick = []; let nv = 0, ni = 0; for (const w of L) { const g = w.o.geometry, v = vertsOf(g), i = long(g); if (pick.length && (nv + v > 65535 || ni + i > TRIS * 3)) continue; pick.push(w); nv += v; ni += i; }
    const P = new Float32Array(nv * 3), I = new Uint16Array(ni), at = []; let v0 = 0, i0 = 0; yield;
    for (const w of pick) { const o = w.o, g = o.geometry, p = g.attributes.position, x = g.index, M = o.matrixWorld.clone(), n = long(g), r = g.drawRange, a = Math.min(n, r.start), b = Math.min(n, r.start + r.count), back = M.determinant() < 0, h = w.h, s = i0;
      for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i).applyMatrix4(M); const j = (v0 + i) * 3; P[j] = _v.x; P[j + 1] = _v.y; P[j + 2] = _v.z; if (i % 3000 === 2999) yield; }
      for (let i = a; i < b; i++) { I[i0++] = v0 + (x ? x.getX(i) : i); if (i % 12000 === 11999) yield; } if (back) for (let i = s; i + 2 < i0; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }      // (inside out: the other way round, or its back would be its front)
      v0 += p.count; at.push([w, h, s, i0 - s]); yield; }
    if (this.scene !== scene) return false; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I.subarray(0, i0), 1)); const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side, shadowSide: side })); mesh.castShadow = true; mesh.frustumCulled = false; mesh.name = 'shadows together';
    const q = { mesh, of: new Set(), left: 0, had: 0 }; for (const [w, h, start, count] of at) { if (w.h !== h || w.in || w.seen !== this.turn) { I.fill(0, start, start + count); continue; } w.in = q; w.start = start; w.count = count; q.of.add(w); q.left++; } q.had = q.left; if (q.left < 3) { for (const w of q.of) w.in = null; g.dispose(); mesh.material.dispose(); return false; } this.shapes.push(q); this.sig = NaN; return true;
  }
  render(sm, lights, scene, cam, renderer) {
    if (!sm.autoUpdate && !sm.needsUpdate) return; const light = this.light = lights[0]; this.sort(scene); const l = light.matrixWorld.elements, t = light.target.matrixWorld.elements, c = light.shadow.camera.projectionMatrix.elements, sig = this.sum + this.k * 1e6 + l[12] * 11.3 + l[13] * 12.7 + l[14] * 13.9 + t[12] * 15.1 + t[13] * 16.3 + t[14] * 17.9 + c[0] * 19.7 + c[5] * 21.1 + c[10] * 23.3;
    if (light.shadow.map && sig === this.sig) { this.n.skips++; return; } this.sig = sig; this.n.draws++; this.draw(sm, lights, cam, renderer, this.list, false);
  }
}
