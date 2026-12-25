// variant: flag for turning (from the two callbacks), numbers kept in small packed array per object
import * as THREE from 'three';
const O = THREE.Object3D.prototype; let root = null, before = 0, now = 0, time = 0, looked = 0, done = 0;
class Kept { constructor() { this.x = this.y = this.z = this.a = this.b = this.c = this.d = this.p = this.q = this.r = NaN; this.up = -2; this.at = -1; } }
const world = (o) => { if (o.matrixWorldAutoUpdate === true) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); } };
const note = (o, w) => { const p = o.position, q = o.quaternion, k = o.scale; w.x = p.x; w.y = p.y; w.z = p.z; w.a = q._x; w.b = q._y; w.c = q._z; w.d = q._w; w.p = k.x; w.q = k.y; w.r = k.z; };
function walk(o, force) {
  looked++; const w = o.__w || (o.__w = new Kept()), up = o.parent; let moved = force || o.matrixWorldNeedsUpdate || w.at !== before || w.up !== up; w.at = now; w.up = up;
  if (!moved && o.matrixAutoUpdate) { const p = o.position, q = o.quaternion, k = o.scale; moved = w.x !== p.x || w.y !== p.y || w.z !== p.z || w.a !== q._x || w.b !== q._y || w.c !== q._z || w.d !== q._w || w.p !== k.x || w.q !== k.y || w.r !== k.z; }
  if (moved) { done++; if (o.matrixAutoUpdate) { o.updateMatrix(); note(o, w); } world(o); o.matrixWorldNeedsUpdate = false; force = true; }
  const L = o.children; for (let i = 0, n = L.length; i < n; i++) L[i].updateMatrixWorld(force);
}
O.updateMatrixWorld = function (force) { if (root !== null) { walk(this, force); return; } const r = root, b = before, n = now; root = this; before = this.__at || -2; now = this.__at = ++time; try { walk(this, false); } finally { root = r; before = b; now = n; } };
