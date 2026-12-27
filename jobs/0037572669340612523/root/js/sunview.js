// THE SUN'S SHADOW, ONLY WHERE SOMEBODY'S LOOKING. Every picture on a phone or a computer the whole house was drawn into the sun's shadow (quality.js), and everybody in it, the road and the far side of the park: more than
// half of all there was to draw, and just as much of it stood at the clubhouse with your back to it. The shadow only reaches a square round the house, and most of what's in that isn't in the picture either. So:
//   - none of that square in view: the shadow's left as it was, till it is
//   - a phone or a computer: only what could put a shadow somewhere you can see is drawn into it. A thing's shadow is the thing itself, slid away from the sun till it's under the ground: if all of that's off one side of the picture, it's left out
// What's drawn comes out the same, dot for dot. A headset keeps the house's part of its shadow from one picture to the next (it'd be drawn afresh for every turn of the head): it only has the first of the two.
//   sunView(renderer, ready)   ready(): he's in the house. Before that all of it's drawn, as it always was
//   whole()                    a mirror (lens.js), that sees what's behind you: true if all of the shadow's there. If not it will be from the next picture on, for as long as it's asked
//   borrow()                   for a picture of the house from somewhere else, that has the shadow there already is: what to put in place of the drawing of it. If some of it's missing, all of it's drawn first
import * as THREE from 'three';
const NONE = [], NOP = () => {}, LOW = -6, SLACK = 0.35, F = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(), D = new THREE.Vector3(), C = Array.from({ length: 8 }, () => new THREE.Vector3());
// (all round the park and beyond it, in one drawing each, and nothing near the house in them)
const FAR = new Set(['park: the far view', 'park: trees, far']);
export const API = { on: true, cut: false, all: 0, kept: 0, away: 0, drawn: 0 }; let inner = null, sm = null, ask = 0;
export const whole = () => { ask = 30; return !API.cut; };
export const borrow = () => (API.cut && inner ? function (lights, sc, cam) { API.cut = false; return inner.call(this, lights, sc, cam); } : NOP);
// is any of the square in the picture? (a box, slanting with the sun, down to under the ground: all eight corners off the same side, and it isn't)
function inView(sun) {
  const c = sun.shadow.camera, e = c.matrixWorld.elements; D.set(-e[8], -e[9], -e[10]); if (D.y > -0.05) return true;
  for (let i = 0; i < 4; i++) { const x = i & 1 ? c.right : c.left, y = i & 2 ? c.top : c.bottom, a = C[i].set(e[12] + e[0] * x + e[4] * y, e[13] + e[1] * x + e[5] * y, e[14] + e[2] * x + e[6] * y); C[i + 4].copy(a).addScaledVector(D, Math.min(c.far, Math.max(c.near, (a.y - LOW) / -D.y))); a.addScaledVector(D, c.near); }
  for (const p of F.planes) { let any = false; for (let i = 0; i < 8 && !any; i++) any = p.distanceToPoint(C[i]) > -SLACK; if (!any) return false; }
  return true;
}
// how much room a thing takes up. False: it doesn't say, so it's always drawn
function round(o) {
  if (o.isSkinnedMesh) { const B = o.skeleton && o.skeleton.bones; if (!B || !B.length) return false; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < B.length; i++) { const e = B[i].matrixWorld.elements, x = e[12], y = e[13], z = e[14]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    S.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); S.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 0.8; return S.radius < 1e4; }
  if (!o.frustumCulled || o.isInstancedMesh) return false;
  if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); S.copy(o.boundingSphere); } else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); S.copy(g.boundingSphere); }
  S.applyMatrix4(o.matrixWorld); return S.radius >= 0;
}
// could its shadow be anywhere in the picture?
function seen() {
  const c = S.center, r = S.radius + SLACK, t = Math.min(120, Math.max(0, (c.y + S.radius - LOW) / -D.y));
  for (const p of F.planes) { const a = p.distanceToPoint(c), n = p.normal; if (a < -r && a + t * (n.x * D.x + n.y * D.y + n.z * D.z) < -r) return false; }
  return true;
}
const list = [], kids = [], gather = (o) => { if (!o.visible) return; if (o.castShadow && (o.isMesh || o.isPoints || o.isLine)) { API.all++; if (!FAR.has(o.name) && (!round(o) || seen())) list.push(o); } const k = o.children; for (let i = 0; i < k.length; i++) gather(k[i]); };
const SOME = { visible: true, layers: { test: () => false }, children: list, traverseVisible(f) { for (let i = 0; i < list.length; i++) f(list[i]); } };
let ready = () => false;
export function sunView(renderer, isReady) {
  ready = isReady; API.cut = false; if (renderer.shadowMap === sm && sm.sunView) return; sm = renderer.shadowMap; inner = sm.render; sm.sunView = API;
  sm.render = function (lights, sc, cam) {
    const sun = lights && lights.length === 1 ? lights[0] : null, some = API.on && ask-- <= 0 && sm.enabled && sun && sun.isDirectionalLight && sun.shadow && sun.shadow.map && !this.needsUpdate && ready();
    if (!some) { API.cut = false; return inner.call(this, lights, sc, cam); }
    sun.shadow.updateMatrices(sun); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), renderer.coordinateSystem);
    if (!inView(sun)) { API.away++; API.cut = true; return; }
    if (sun.shadow.mapSize.x <= 1024) { API.cut = false; return inner.call(this, lights, sc, cam); }
    list.length = kids.length = API.all = 0; gather(sc); API.kept = list.length; API.drawn++; API.cut = true;
    // (whatever's hung on a thing is in the list itself)
    for (let i = 0; i < list.length; i++) { kids.push(list[i].children); list[i].children = NONE; }
    try { return inner.call(this, lights, SOME, cam); } finally { for (let i = 0; i < list.length; i++) list[i].children = kids[i]; list.length = kids.length = 0; }
  };
}
