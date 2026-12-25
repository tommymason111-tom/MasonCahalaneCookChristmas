// THE SUN'S SHADOW, WITHOUT THE WHOLE HOUSE AGAIN EVERY TIME SOMETHING SMALL MOVES. The house's part of it is drawn once and kept (quality.js), and what's moving is drawn on top, five or six drawings a picture. But the little
// things about the place were in the house's part too: pick up a mug, open a door, or let anything come to rest, and all of it was drawn again, a hundred and twenty drawings and half a million triangles in the one picture. That
// picture was late. So now there are two kept: the house, and the house with everything that can move but isn't moving on top of it. A door opening is that second lot again, a dozen drawings. The shadow's the very same one, dot for dot.
// (for a map of up to 1024, the headset's and a phone's. A computer's is drawn the way it was)
//   before(renderer)       as soon as there is one: three.js's own way of drawing shadows
//   keepShade(renderer)    once quality.js has had its go at it (attach)
//   shadeStats()           how many pictures: nothing to do, drawn, the house again, the loose things again; and how many things are in each
import * as THREE from 'three';

const STILL = 45, UP_TO = 1024, SMALL = 3000, CALM = 90, NONE = [], LOOSE = /^(loose|mover|door)-batch$/;      // (STILL: a thing's put away with the rest once it's been still for this many pictures)
const S = { scene: null, was: null, house: [], loose: [], moving: [], old: [], K: [null, null], hs: NaN, hl: NaN, hm: NaN, calm: 0, fresh: 0, n: 0, turn: 0 }, N = { skips: 0, draws: 0, house: 0, loose: 0 }, swapped = [], lent = [];
let raw = null;
export const before = (renderer) => { raw = renderer.shadowMap.render; };
export const shadeStats = () => ({ ...N, inHouse: S.house.length, inLoose: S.loose.length, moving: S.moving.length, lists: S });

const rank = (o) => (o.isBatchedMesh ? 3 : o.isInstancedMesh ? 2 : o.isSkinnedMesh ? 1 : 0), byRank = (a, b) => rank(a) - rank(b);
// where it is, as a number: any move, turn, new shape, or one of a lot moved within it, changes it (as quality.js has it)
function whereIs(o) {
  const e = o.matrixWorld.elements, g = o.geometry, p = g.attributes.position;
  let h = e[0] * 1.3 + e[1] * 1.7 + e[2] * 2.3 + e[5] * 2.9 + e[9] * 3.1 + e[12] * 3.7 + e[13] * 4.1 + e[14] * 4.7 + (g.userData.as || g.id) * 0.37 + (p ? p.version || 0 : 0) * 5.9;
  if (o.isSkinnedMesh && o.skeleton) { const b = o.skeleton.bones; for (let i = 0; i < b.length; i++) { const m = b[i].matrixWorld.elements; h += m[0] * 0.7 + m[4] * 1.1 + m[9] * 1.9 + m[12] * 2.3 + m[13] * 2.7 + m[14] * 3.3; } }
  const I = o.morphTargetInfluences; if (I) for (let i = 0; i < I.length; i++) h += I[i] * 5.3;
  if (o.isInstancedMesh) h += o.instanceMatrix.version * 7.7 + o.count * 0.53;
  if (o.isBatchedMesh) h += (o._matricesTexture ? o._matricesTexture.version : 0) * 7.7 + (o._visibilityChanged ? ++S.n : 0);
  return h;
}
const big = (g) => (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) > SMALL * 3;
// everything that casts one: the house's, what could move but isn't, and what's moving. A thing that's ever moved is one of the second lot for good; so's any small thing that's the live sort, or that's turned up since, or gone and come back
let hs = 0, hl = 0, hm = 0;
function each(o) {
  if (!o.castShadow || !(o.isMesh || o.isPoints || o.isLine)) return;
  const h = whereIs(o); let w = S.was.get(o); if (!w) { const B = big(o.geometry); S.fresh += B ? 9 : 1; S.was.set(o, w = { h, t: STILL, loose: LOOSE.test(o.name) || (o.userData.live && !B), late: !B, seen: 0 }); } else if (w.h !== h) { w.h = h; w.t = 0; w.loose = true; } else if (w.t < STILL) w.t++; w.seen = S.turn;
  if (w.late && S.settle) w.late = false; if (o.isSkinnedMesh || w.t < STILL || o.customDepthMaterial) hm += h * (1 + S.moving.push(o) * 1e-3);      // (a plant in the wind sways in its own shader: it's always on the move)
  else if (w.loose || w.late) hl += h * (1 + S.loose.push(o) * 1e-3); else hs += h * (1 + S.house.push(o) * 1e-3);
}
function sort(scene, light) {
  if (S.scene !== scene) { S.scene = scene; S.was = new WeakMap(); S.hs = S.hl = S.hm = NaN; S.calm = 0; } S.settle = S.calm === CALM; S.fresh = 0; S.turn++; const H = S.house, O = S.old, had = O.length = H.length; for (let i = 0; i < had; i++) O[i] = H[i];
  H.length = S.loose.length = S.moving.length = 0; hs = hl = hm = 0; scene.traverseVisible(each); if (S.fresh > 3) S.calm = 0; else S.calm++;      // (calm: a good while since a lot of things, or anything big, turned up: the house is all here, and what's come in ones and twos goes in with it, once)
  const l = light.matrixWorld.elements, c = light.shadow.camera.projectionMatrix.elements, t = light.target.matrixWorld.elements;
  hs += H.length * 1e6 + l[12] * 11.3 + l[13] * 12.7 + l[14] * 13.9 + t[12] * 15.1 + t[13] * 16.3 + t[14] * 17.9 + c[0] * 19.7 + c[5] * 21.1 + c[10] * 23.3 + c[12] * 25.7 + c[13] * 27.1; hl += S.loose.length * 1e6; hm += S.moving.length * 1e6;
  if (hs !== S.hs) for (let i = 0; i < had; i++) { const o = O[i], w = S.was.get(o); if (w && w.seen !== S.turn && !big(o.geometry)) w.loose = true; }      // (gone: if it's ever back, it's one that comes and goes)
}
// (each kind of thing in a material of its own, just the same in every way: or three.js works out afresh which shader it wants at every change from a lot to a person to a plain shape. As quality.js has it)
const DEPTHS = new Map(), depthOf = (k) => { let m = DEPTHS.get(k); if (!m) DEPTHS.set(k, m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); return m; };
const holed = (m) => (Array.isArray(m) ? m.some(holed) : m.alphaTest > 0 || !!m.clippingPlanes || !!m.displacementMap), long = (a) => (a ? a.length : 0);
const kind = (o) => { const a = o.geometry.morphAttributes; return o.isBatchedMesh ? 'batch' + !!o._colorsTexture : o.isInstancedMesh ? 'copies' + !!o.instanceColor + !!o.morphTexture + long(a.position) : 'person' + long(a.position) + '.' + long(a.normal) + '.' + long(a.color); };
const pretend = { visible: true, layers: { test: () => false }, children: NONE }, nothing = () => {}, kids = [];      // (a list of things, as the scene three.js wants: each on its own, whatever's hung on it is in the list itself)
function draw(sm, lights, cam, renderer, list, on) {
  list.sort(byRank); swapped.length = lent.length = kids.length = 0;
  for (let i = 0; i < list.length; i++) { const o = list[i]; kids.push(o.children); o.children = NONE; if (rank(o) && !o.customDepthMaterial && !holed(o.material)) { o.customDepthMaterial = depthOf(kind(o)); lent.push(o); }
    const q = o.isSkinnedMesh && o.userData.rag && o.userData.rag.qlod; if (q && q.shadow && o.geometry === q.base) { o.geometry = q.shadow; swapped.push(o); } }      // (a person's lighter copy)
  const clear = renderer.clear; if (on) renderer.clear = nothing; pretend.children = list;
  try { raw.call(sm, lights, pretend, cam); } finally { renderer.clear = clear; pretend.children = NONE; for (let i = 0; i < list.length; i++) list[i].children = kids[i]; for (let i = 0; i < lent.length; i++) lent[i].customDepthMaterial = undefined; for (let i = 0; i < swapped.length; i++) swapped[i].geometry = swapped[i].userData.rag.qlod.base; }
}
function copy(renderer, from, to) {
  const P = renderer.properties, gl = renderer.getContext(), st = renderer.state; st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(from).__webglFramebuffer); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.get(to).__webglFramebuffer);
  gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
}
const NEAREST = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
export function keepShade(renderer) {
  const sm = renderer && renderer.shadowMap; if (!sm || !raw || sm.__shadeKept) return; const theirs = sm.__shadeKept = sm.render;
  sm.render = function (lights, scene, cam) {
    const sun = lights && lights.length === 1 && lights[0]; if (!sm.enabled || !sun || !sun.isDirectionalLight || !sun.shadow || sun.shadow.mapSize.x > UP_TO || !scene || !scene.traverseVisible) return theirs.call(this, lights, scene, cam);
    const P = renderer.properties, map = sun.shadow.map, K = S.K; sort(scene, sun);
    const on = (k) => k && k.width === map.width && k.height === map.height && P.get(k).__webglFramebuffer, ready = map && on(K[0]) && on(K[1]) && P.get(map).__webglFramebuffer;
    if (ready && hs === S.hs && hl === S.hl && hm === S.hm) { N.skips++; return; } N.draws++;
    if (!ready || hs !== S.hs) { N.house++; draw(this, lights, cam, renderer, S.house, false); const m = sun.shadow.map;      // (the first time, or something of the house's own has moved)
      for (let i = 0; i < 2; i++) { if (!K[i] || K[i].width !== m.width || K[i].height !== m.height) { if (K[i]) K[i].dispose(); K[i] = new THREE.WebGLRenderTarget(m.width, m.height, NEAREST); } if (!P.get(K[i]).__webglFramebuffer) renderer.initRenderTarget(K[i]); }
      copy(renderer, m, K[0]); S.hs = hs; S.hl = NaN; } else copy(renderer, hl === S.hl ? K[1] : K[0], map);
    if (hl !== S.hl) { N.loose++; if (S.loose.length) draw(this, lights, cam, renderer, S.loose, true); copy(renderer, sun.shadow.map, K[1]); S.hl = hl; }
    if (S.moving.length) draw(this, lights, cam, renderer, S.moving, true); else renderer.setRenderTarget(renderer.getRenderTarget(), renderer.getActiveCubeFace(), renderer.getActiveMipmapLevel()); S.hm = hm;
  };
}
