// LESS WORK FOR THE SAME PICTURE: two sums three.js does over and over for people nobody's looking at, or for nobody at all. (A person's sixty or seventy bones each; and there are three dozen people about, counting
// the ones waiting out of sight to be needed. It was a fifth of all the page does for a picture.)
//  1. Every time a thing's turned, three.js also works out what that is in the other way of writing down a turn (rotation: three angles), in case somebody asks. For bones nobody ever does. It's worked out when it's
//     asked for now, from however it's turned by then: the very same angles.
//  2. Where everything is, is worked out from scratch for every picture, whether it's moved or not. Somebody who's hidden, or who's out of view and wasn't moved for this one (main.js updateCast, npc.js), is just where they
//     were: they're gone past. The moment they're moved, or could be seen, they're done like everything else.
//       passBy(scene)     the house's own scene (main.js)          rest(rag)     not moved for this picture, and out of view
import './putquick.js';      // (before anything here takes three.js's own way of putting things in their place: the same sums, quicker)
import './bodyquick.js';      // (first: what this adds to a body's sync() goes round that one)
import * as THREE from 'three';
import { Ragdoll } from './ragdoll.js';

const E = THREE.Euler.prototype, turned = E.setFromQuaternion;
if (!E.waits) {
  E.waits = true; const now = (e) => { const q = e.q$; e.q$ = null; turned.call(e, q, e.o$, false); }, own = (n, get, set) => Object.defineProperty(E, n, { configurable: true, get, set });
  own('_x', function () { if (this.q$) now(this); return this.x$; }, function (v) { if (this.q$) now(this); this.x$ = v; });
  own('_y', function () { if (this.q$) now(this); return this.y$; }, function (v) { if (this.q$) now(this); this.y$ = v; });
  own('_z', function () { if (this.q$) now(this); return this.z$; }, function (v) { if (this.q$) now(this); this.z$ = v; });
  own('_order', function () { return this.o$; }, function (v) { if (this.q$) now(this); else this.q$ = null; this.o$ = v; });
  // (update false: that's a thing telling its own angles it's been turned. q's its own, too, so it's still there to ask. Any made before this was: as they were)
  E.setFromQuaternion = function (q, order, update) { if (update === false && order === undefined && this.q$ !== undefined) { this.q$ = q; return this; } return turned.call(this, q, order, update); };
}

const every = THREE.Object3D.prototype.updateMatrixWorld; let walking = false, walks = 0;
function person(force) { if (walking && this.put$ && this.on$ === this.parent && (this.rest$ === walks || !this.visible)) return; this.put$ = true; this.on$ = this.parent; every.call(this, force); }
const sync = Ragdoll.prototype.sync;
Ragdoll.prototype.sync = function () { const g = this.group; if (g.put$ === undefined) g.updateMatrixWorld = person; g.put$ = false; return sync.call(this); };
export const rest = (rag) => { rag.group.rest$ = walks; };
// (asked for the lot, whatever: the lot it is)
export function passBy(scene) { scene.updateMatrixWorld = function (force) { const w = walking; walking = !force; try { every.call(this, force); } finally { walking = w; walks++; } }; }
