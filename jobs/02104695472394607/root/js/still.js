// WHAT HASN'T MOVED ISN'T WORKED OUT AGAIN. three.js goes through everything there is before every picture (four thousand things at Sandy Bay with the clubhouse there, well over half of them not even
// showing) and works out where each one is from scratch, whether it's moved or not: one part in eight of all the page does. So where each was put last time is written down, and the sum's only done
// for what's been moved, turned, sized, or put on something else since, and for whatever's riding on that. Nobody has to say when they've moved something: it's looked at every picture, all the same,
// and that's a glance at ten numbers. So nothing can be left behind, whoever moves it (picked up, knocked, smashed, opened, thrown, grown, driven off).
//   goes(root)    how many were looked at the last time through, and how many had to be worked out (for the tests)
// It's put on every three.js thing there is, once, by being brought in (main.js, before anything's made)
import * as THREE from 'three';
const O = THREE.Object3D.prototype, N = 13, ID = 10, ON = 11, AT = 12;      // (thirteen numbers a thing: where, which way round, how big, which thing it is, what it was on, and when it was last looked at)
let A = new Float64Array(N * 4096).fill(-1), free = 1, root = null, before = 0, now = 0, time = 0, looked = 0, done = 0;
const place = (o) => { let s = o.__s | 0; if (s && s < A.length && A[s + ID] === o.id) return s;
  if ((free + 1) * N > A.length) { if (looked * 2 * N > A.length) { const B = new Float64Array(A.length * 2); B.set(A); A = B; } else { A.fill(-1); free = 1; } }      // (full: twice the room, or, if most of it's things that have gone, begun again and everything's worked out the once)
  s = o.__s = free++ * N; A[s + ID] = o.id; A[s + AT] = -1; return s; };
// (is it just where it was written down as being?)
const same = (o, s) => { const p = o.position, q = o.quaternion, k = o.scale; return A[s] === p.x && A[s + 1] === p.y && A[s + 2] === p.z && A[s + 3] === q._x && A[s + 4] === q._y && A[s + 5] === q._z && A[s + 6] === q._w && A[s + 7] === k.x && A[s + 8] === k.y && A[s + 9] === k.z; };
const note = (o, s) => { const p = o.position, q = o.quaternion, k = o.scale; A[s] = p.x; A[s + 1] = p.y; A[s + 2] = p.z; A[s + 3] = q._x; A[s + 4] = q._y; A[s + 5] = q._z; A[s + 6] = q._w; A[s + 7] = k.x; A[s + 8] = k.y; A[s + 9] = k.z; };
const world = (o) => { if (o.matrixWorldAutoUpdate === true) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); } };
// (one that's put somewhere by hand, matrix and all, with things riding on it: has that changed?)
const byHand = (o) => { const e = o.matrix.elements, w = o.__m || (o.__m = new Float64Array(16).fill(NaN)); let ch = false; for (let i = 0; i < 16; i++) if (w[i] !== e[i]) { ch = true; w[i] = e[i]; } return ch; };
function walk(o, force) {
  looked++; const s = place(o), up = o.parent === null ? -1 : o.parent.id; let moved = o.matrixWorldNeedsUpdate || A[s + AT] !== before || A[s + ON] !== up; A[s + AT] = now; A[s + ON] = up;
  if (o.matrixAutoUpdate) { if (moved || !same(o, s)) { moved = true; o.updateMatrix(); note(o, s); } }
  else { A[s] = NaN; if (o.children.length === 0 || byHand(o)) moved = true; }      // (nothing on it: worked out, as it always was)
  if (moved || force) { done++; world(o); o.matrixWorldNeedsUpdate = false; force = true; }
  const L = o.children; for (let i = 0, n = L.length; i < n; i++) L[i].updateMatrixWorld(force);
}
// (somebody wants to know where one thing is, in the middle of things: just as three.js does it. It's worked out again next time through, with whatever's on it, as it may only have been stood there for a moment)
function alone(o, force) {
  if (o.matrixAutoUpdate) o.updateMatrix(); if (o.matrixWorldNeedsUpdate || force) { world(o); force = true; }
  const L = o.children; for (let i = 0, n = L.length; i < n; i++) L[i].updateMatrixWorld(force); o.matrixWorldNeedsUpdate = true;
}
O.updateMatrixWorld = function (force) {
  if (root !== null && this.parent !== null) { walk(this, force); return; } if (this.parent !== null) { alone(this, force); return; }
  const r = root, b = before, n = now, l = looked, d = done; root = this; before = force ? -2 : this.__at || -2; now = this.__at = ++time; looked = done = 0;      // (force: somebody wants the lot done)
  try { walk(this, false); this.__looked = looked; this.__done = done; } finally { root = r; before = b; now = n; if (r !== null) { looked = l; done = d; } }
};
// (where this one is, and what it's on. It says "do me again" as it goes, up to the house itself, and that would be everything again next time. So it only says so if it's not where it was)
O.updateWorldMatrix = function (up, down) {
  const p = this.parent; if (up === true && p !== null) p.updateWorldMatrix(true, false);
  if (this.matrixAutoUpdate) { const due = this.matrixWorldNeedsUpdate, s = this.__s | 0; this.updateMatrix(); if (!due && s && s < A.length && A[s + ID] === this.id && same(this, s)) this.matrixWorldNeedsUpdate = false; } world(this);
  if (down === true) for (const c of this.children.slice()) c.updateWorldMatrix(false, true);
};
export const goes = (r) => [r.__looked | 0, r.__done | 0];
