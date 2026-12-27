// WHAT CASTS A SHADOW, WITHOUT GOING THROUGH EVERYTHING THERE IS TO FIND IT. The sun's shadow asks, every picture, what's there to go in it: a hundred and something things. Finding them meant going through the whole
// house a thing at a time, every bone of everybody and every empty group, thousands of them, and that was the dearest part of a picture's shadow when nothing much was moving. So there's a list kept of just what could
// (anything that's drawn, and whatever it hangs from), made again only when something's put into the house or taken out of it (and not till that's stopped: while things are turning up every picture, as they are when you've just come in, it's
// three.js's way, as making the list costs more than that does). It's the same things in the same order as three.js's own traverseVisible.
//   casters(scene, fn)     fn(o) for each thing in it that's showing and casts one
//   forget()               you've left that house
import * as THREE from 'three';

const P = THREE.Object3D.prototype, F = [], J = [], AGAIN = 900, QUIET = 20;      // (F: them all, a thing before what hangs from it. J: where to go on from if it's hidden. AGAIN: made again every so many pictures whatever, in case. QUIET: how many pictures with nothing put in or taken out before it's made)
let S = null, changed = true, good = false, n = 0, to = null;
// (from the first time it's asked: a phone never asks. The house can have an add or a remove of its own, taken from three.js's before this was listening, as main.js gives it: so its own are listened to as well)
const KINDS = ['add', 'remove', 'attach', 'clear'], heard = new WeakSet();
function listen(q) { heard.add(q); for (const k of KINDS) if (Object.hasOwn(q, k)) { const own = q[k]; q[k] = function (...a) { const r = own.apply(this, a); if (!changed) for (let o = this; o; o = o.parent) if (o === S) { changed = true; break; } return r; }; } }
const casts = (o) => o.castShadow && (o.isMesh || o.isPoints || o.isLine), pass = (o) => { if (casts(o)) to(o); };
function walk(o) { const i = F.length, L = o.children; let any = !!(o.isMesh || o.isPoints || o.isLine); F.push(o); J.push(0); for (let k = 0; k < L.length; k++) if (walk(L[k])) any = true; if (any) J[i] = F.length; else F.length = J.length = i; return any; }
export function casters(scene, fn) {
  if (scene !== S) { if (!heard.has(P)) listen(P); if (!heard.has(scene)) listen(scene); S = scene; changed = true; } if (changed) { changed = good = false; n = 0; }
  if (++n > (good ? AGAIN : QUIET)) { F.length = J.length = n = 0; walk(scene); good = true; } if (!good) { to = fn; scene.traverseVisible(pass); to = null; return; }
  for (let i = 0, e = F.length; i < e;) { const o = F[i]; if (o.visible === false) { i = J[i]; continue; } i++; if (casts(o)) fn(o); }
}
export const forget = () => { F.length = J.length = 0; S = null; changed = true; };
