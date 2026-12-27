// THE SUN'S SHADOW, WITHOUT THE WHOLE HOUSE AGAIN EVERY TIME SOMETHING SMALL MOVES. The house's part of it is drawn once and kept (quality.js), and what's moving is drawn on top, five or six drawings a picture. But the little
// things about the place were in the house's part too: pick up a mug, open a door, or let anything come to rest, and all of it was drawn again, a hundred and twenty drawings and half a million triangles in the one picture. That
// picture was late. So now there are two kept: the house, and the house with everything that can move but isn't moving on top of it. A door opening is that second lot again, a dozen drawings. The shadow's the very same one, dot for dot.
// (anything that's come to rest, or turned up, is drawn on top of what's kept, by itself: only something going makes a lot be drawn again. For a map of up to 1024, a headset's. A phone's or a computer's is too big to copy every picture, so theirs is as it was, quality.js's own)
//   before(renderer)       as soon as there is one: three.js's own way of drawing shadows
//   keepShade(renderer)    once quality.js has had its go at it (attach)
//   shadeStats()           how many pictures: nothing to do, drawn, the house again, the loose things again, something added to either; and how many things are in each
import * as THREE from 'three';
import { onLeave } from './pace.js';
import { casters, forget } from './casters.js';

const STILL = 45, UP_TO = 1024, SMALL = 3000, CALM = 90, LOTS = 40, LONG = 360, NONE = [], PLAIN = THREE.Object3D.prototype.onBeforeShadow, LOOSE = /^(loose|mover|door)-batch$|^car |^scooter/;      // (STILL: a thing's put away with the rest once it's been still for this many pictures)
// (K: the two kept, and id: which drawing of each it is. inK: how many things are in each. add: what's come to each since, and up: what's to go from the second into the first)
const S = { scene: null, was: null, house: [], loose: [], moving: [], add: [[], []], up: [], K: [null, null], id: [0, 0], ids: 0, inK: [0, 0], sun: NaN, hm: NaN, calm: 0, n: 0, turn: 0, upTo: UP_TO }, N = { skips: 0, draws: 0, house: 0, loose: 0, added: 0 }, swapped = [];
let raw = null, casting = false;
export const before = (renderer) => { raw = renderer.shadowMap.render; };
export const shadeStats = () => ({ ...N, inHouse: S.house.length, inLoose: S.loose.length, moving: S.moving.length, lists: S });

const rank = (o) => (o.isBatchedMesh ? 3 : o.isInstancedMesh ? 2 : o.isSkinnedMesh ? 1 : 0), byRank = (a, b) => rank(a) - rank(b);
// where it is, as a number: any move, turn, new shape, or one of a lot moved within it, changes it (as quality.js has it; and which of its triangles are drawn, and from which side: a second hole in a wall's only a change to its list of them, and
// the house used to be drawn again soon enough for that not to matter. Not for one that sees to that itself, for its shadow: what's left of it to draw goes by where you're stood)
function whereIs(o) {
  const e = o.matrixWorld.elements, g = o.geometry, p = g.attributes.position, r = g.drawRange, k = o.material;
  let h = e[0] * 1.3 + e[1] * 1.7 + e[2] * 2.3 + e[5] * 2.9 + e[9] * 3.1 + e[12] * 3.7 + e[13] * 4.1 + e[14] * 4.7 + (g.userData.as || g.id) * 0.37 + (p ? p.version || 0 : 0) * 5.9 + (k.visible === false ? 0.9 : 0);
  if (o.onBeforeShadow === PLAIN) h += r.start * 0.013 + (r.count === Infinity ? 0 : r.count * 0.017) + (g.index ? g.index.version * 3.1 : 0);
  if (o.isSkinnedMesh && o.skeleton) { const b = o.skeleton.bones; for (let i = 0; i < b.length; i++) { const m = b[i].matrixWorld.elements; h += m[0] * 0.7 + m[4] * 1.1 + m[9] * 1.9 + m[12] * 2.3 + m[13] * 2.7 + m[14] * 3.3; } }
  const I = o.morphTargetInfluences; if (I) for (let i = 0; i < I.length; i++) h += I[i] * 5.3;
  if (o.isInstancedMesh) h += o.instanceMatrix.version * 7.7 + o.count * 0.53;
  if (o.isBatchedMesh) h += (o._matricesTexture ? o._matricesTexture.version : 0) * 7.7 + (o._visibilityChanged ? ++S.n : 0);
  return h;
}
const big = (g) => (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) > SMALL * 3;
// everything that casts one: the house's, what could move but isn't, and what's moving. A thing that's ever moved is one of the second lot for good; so's anything small that's the live sort, or that's gone and come back
// (not while the house is still being put up: calm is a while since a lot of things, or anything big, turned up). Anything else small is too, till there are a lot of them, and then the ones that were there first go in with the house, a few a picture, once it's calm.
// (in, at: which drawing it's in, and where it was then. rest: how long it's got to be still for: longer each time it's off again, so a sign that swings on and off isn't put away and fetched out all day)
let hm = 0, left0 = 0, left1 = 0, fresh = 0;
function each(o) {
  const h = whereIs(o), calm = S.calm > CALM; let w = S.was.get(o);
  if (!w) { const B = big(o.geometry); fresh += B ? 9 : 1; S.was.set(o, w = { h, t: calm ? 0 : STILL, rest: STILL, loose: LOOSE.test(o.name) || (o.userData.live && !B), late: B ? 0 : calm ? 2 : 1, off: 0, seen: S.turn, in: 0, at: NaN }); }
  else { if (w.h !== h) { w.h = h; if (w.t >= w.rest) { w.off++; if (calm && w.rest < LONG) w.rest *= 2; } w.t = 0; if (calm || w.off > 1) w.loose = true; } else if (w.t < w.rest) w.t++; if (calm && w.seen !== S.turn - 1 && !big(o.geometry)) w.loose = true; w.seen = S.turn; }
  if (o.isSkinnedMesh || w.t < w.rest || o.customDepthMaterial) { hm += h * (1 + S.moving.push(o) * 1e-3); return; }      // (a plant in the wind sways in its own shader: it's always on the move)
  if (w.at === h && w.in === S.id[0]) { left0--; S.house.push(o); }
  else if (w.at === h && w.in === S.id[1]) { left1--; if (calm && !w.loose && S.many > (w.late > 1 ? LOTS * 2 : LOTS) && S.up.length < 6) { S.many--; w.late = 0; S.up.push(o); S.house.push(o); } else S.loose.push(o); }
  else if (w.loose || w.late) { S.loose.push(o); S.add[1].push(o); } else { S.house.push(o); S.add[0].push(o); }
}
function sort(scene, light) {
  if (S.scene !== scene) { S.scene = scene; S.was = new WeakMap(); S.sun = S.hm = NaN; S.calm = 0; } S.many = S.loose.length; S.turn++;
  S.house.length = S.loose.length = S.moving.length = S.add[0].length = S.add[1].length = S.up.length = hm = fresh = 0; left0 = S.inK[0]; left1 = S.inK[1]; casters(scene, each); hm += S.moving.length * 1e6; if (fresh > 3) S.calm = 0; else S.calm++;
  const l = light.matrixWorld.elements, c = light.shadow.camera.projectionMatrix.elements, t = light.target.matrixWorld.elements;
  return l[12] * 11.3 + l[13] * 12.7 + l[14] * 13.9 + t[12] * 15.1 + t[13] * 16.3 + t[14] * 17.9 + c[0] * 19.7 + c[5] * 21.1 + c[10] * 23.3 + c[12] * 25.7 + c[13] * 27.1;
}
// (these are in that one now, as they are)
const put = (list, k) => { for (let i = 0; i < list.length; i++) { const w = S.was.get(list[i]); w.in = S.id[k]; w.at = w.h; } };
// (each kind of thing in a material of its own, just the same in every way: or three.js works out afresh which shader it wants at every change from a lot to a person to a plain shape. As quality.js has it, and as it does it: three.js is told when it asks. Nothing's written on the things themselves, which would make them another shape to the browser, and slower for everybody else who looks at them)
const DEPTHS = new Map(), depthOf = (k) => { let m = DEPTHS.get(k); if (!m) DEPTHS.set(k, m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); return m; };
const holed = (m) => (Array.isArray(m) ? m.some(holed) : m.alphaTest > 0 || !!m.clippingPlanes || !!m.displacementMap), long = (a) => (a ? a.length : 0);
const kind = (o) => { const a = o.geometry.morphAttributes; return o.isBatchedMesh ? 'batch' + !!o._colorsTexture : o.isInstancedMesh ? 'copies' + !!o.instanceColor + !!o.morphTexture + long(a.position) : 'person' + long(a.position) + '.' + long(a.normal) + '.' + long(a.color); };
function tellDepths() { for (const C of [THREE.BatchedMesh, THREE.InstancedMesh, THREE.SkinnedMesh]) { const D = Object.getOwnPropertyDescriptor(C.prototype, 'customDepthMaterial'), set = D && D.set, get = D && D.get;
  Object.defineProperty(C.prototype, 'customDepthMaterial', { configurable: true, get() { const own = get ? get.call(this) : this.__depth; return own || (casting && !holed(this.material) ? depthOf(kind(this)) : undefined); }, set: set || function (m) { this.__depth = m; } }); } }
const pretend = { visible: true, layers: { test: () => false }, children: NONE }, nothing = () => {}, kids = [];      // (a list of things, as the scene three.js wants: each on its own, whatever's hung on it is in the list itself)
function draw(sm, lights, cam, renderer, list, on) {
  list.sort(byRank); swapped.length = kids.length = 0;
  for (let i = 0; i < list.length; i++) { const o = list[i]; kids.push(o.children); o.children = NONE;
    const q = o.isSkinnedMesh && o.userData.rag && o.userData.rag.qlod; if (q && q.shadow && o.geometry === q.base) { o.geometry = q.shadow; swapped.push(o); } }      // (a person's lighter copy)
  const clear = renderer.clear; if (on) renderer.clear = nothing; pretend.children = list; casting = true;
  try { raw.call(sm, lights, pretend, cam); } finally { casting = false; renderer.clear = clear; pretend.children = NONE; for (let i = 0; i < list.length; i++) list[i].children = kids[i]; for (let i = 0; i < swapped.length; i++) swapped[i].geometry = swapped[i].userData.rag.qlod.base; swapped.length = kids.length = 0; }
}
function copy(renderer, from, to) {
  const P = renderer.properties, gl = renderer.getContext(), st = renderer.state; st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(from).__webglFramebuffer); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.get(to).__webglFramebuffer);
  gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
}
const NEAREST = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
// (you've left that house: the two kept go off the graphics chip, and nothing of it's held on to)
onLeave(() => { for (let i = 0; i < 2; i++) { if (S.K[i]) S.K[i].dispose(); S.K[i] = null; S.id[i] = S.inK[i] = S.add[i].length = 0; } S.scene = S.was = null; S.house.length = S.loose.length = S.moving.length = S.up.length = 0; S.sun = S.hm = NaN; forget(); });
export function keepShade(renderer) {
  const sm = renderer && renderer.shadowMap; if (!sm || !raw || sm.__shadeKept) return; tellDepths(); const theirs = sm.__shadeKept = sm.render;
  sm.render = function (lights, scene, cam) {
    const light = lights && lights.length === 1 && lights[0]; if (!sm.enabled || !light || !light.isDirectionalLight || !light.shadow || light.shadow.mapSize.x > S.upTo || !scene || !scene.traverseVisible) { if (lights && lights.length) S.hm = NaN; return theirs.call(this, lights, scene, cam); }
    if (!sm.autoUpdate && !sm.needsUpdate) return;
    const P = renderer.properties, K = S.K, sun = sort(scene, light), [A, B] = S.add, U = S.up, had = light.shadow.map, on = (k) => k && k.width === had.width && k.height === had.height && P.get(k).__webglFramebuffer, d = (list, top) => { if (list.length) draw(this, lights, cam, renderer, list, top); };
    const all = !(had && on(K[0]) && on(K[1]) && P.get(had).__webglFramebuffer) || sun !== S.sun || left0 !== 0, lot = all || left1 !== 0, more = A.length + U.length; if (!lot && !more && !B.length && hm === S.hm) { N.skips++; return; } N.draws++;
    if (all) { N.house++; draw(this, lights, cam, renderer, S.house, false); const m = light.shadow.map;      // (the first time, or something of the house's own has moved or gone)
      for (let i = 0; i < 2; i++) { if (!K[i] || K[i].width !== m.width || K[i].height !== m.height) { if (K[i]) K[i].dispose(); K[i] = new THREE.WebGLRenderTarget(m.width, m.height, NEAREST); } if (!P.get(K[i]).__webglFramebuffer) renderer.initRenderTarget(K[i]); }
      copy(renderer, m, K[0]); S.sun = sun; S.id[0] = ++S.ids; S.inK[0] = S.house.length; put(S.house, 0); }
    const map = light.shadow.map; if (!all && (more || lot)) { copy(renderer, K[0], map); if (more) { N.added++; d(A, true); d(U, true); copy(renderer, map, K[0]); S.inK[0] += more; S.inK[1] -= U.length; put(A, 0); put(U, 0); } }
    if (lot) { N.loose++; d(S.loose, true); copy(renderer, map, K[1]); S.id[1] = ++S.ids; S.inK[1] = S.loose.length; put(S.loose, 1); }      // (one of these has moved or gone)
    else { copy(renderer, K[1], map); if (A.length + B.length) { N.added++; d(A, true); d(B, true); copy(renderer, map, K[1]); S.inK[1] += B.length; put(B, 1); } }
    if (S.moving.length) d(S.moving, true); else renderer.setRenderTarget(renderer.getRenderTarget(), renderer.getActiveCubeFace(), renderer.getActiveMipmapLevel()); S.hm = hm;
  };
}
