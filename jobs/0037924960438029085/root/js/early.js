// READY BEFORE IT'S SEEN. Something big that's made while you're playing used to be drawn the moment it was there: the picture that first had it in waited while its shaders were made, and
// took all its pictures and shapes at once.
//   earlyFor(game)               the house you're in (main.js): its renderer, camera and scene
//   await early(o, pics, on)     o: what's been made, not showing yet. Its shaders are made off to the side; then its pictures (and pics: any its own shaders have), and then its shapes,
//                                go to the graphics chip, one to a picture. on(): is it still wanted?
//   await shaders(o, on)         only the first bit of that
//                                (first, for either: a function that says if somebody's waiting for it now. It goes in front of the rest; first.turn: what it waits for the next picture with, if not pace.js's; first.room(mb): the same, but it may carry straight on if there's room in this one)
//   await ahead(g, pics, on, first)  a shape's numbers and its pictures to the chip, side by side: while its shaders are being made, say. inParts() of anything made of that shape waits for it, and sends nothing twice
//   await inParts(o, on, first)  a great lot of shapes that are drawn all together (a BatchedMesh with nothing of it showing yet): what they're made of, one list of it to a picture, and then it's drawn, none of it
import * as THREE from 'three';
import { picture as turn, favour, onLeave } from './pace.js'; import { PHONE } from './quality.js'; import { picInStrips, packedInStrips } from './sharper.js'; import { piecemeal, lengths, whole, MOST } from './piecemeal.js';
const HEADSET = typeof navigator !== 'undefined' && /OculusBrowser|Quest/i.test(navigator.userAgent), WHITE = new THREE.Color(1, 1, 1), KINDS = ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap'];
let G = null, drew = -1e9 /* when the house was last drawn */; const COMING = new Map() /* shapes that are part of the way to the chip, and what's made of each */, inView = (o) => { while (o.visible && o.parent) o = o.parent; return o === G.scene; }; export const earlyFor = (game) => { G = game; quick(game.renderer); };
// (one asker at a time, in the order they asked: but one that's being waited for this very moment, first(), goes in front, and whoever's in the middle of a lot of them lets it by)
let T = { busy: false, L: [] }; onLeave(() => { G = null; T = { busy: false, L: [] }; }); const NO = () => false, go = (Q) => { let i = Q.L.findIndex(r => r.first()); if (i < 0) i = 0; const r = Q.L.splice(i, 1)[0]; if (r) r(); else Q.busy = false; }, mine = (Q, first, front) => { if (!Q.busy) { Q.busy = true; return null; } return new Promise(r => { r.first = first; if (front) Q.L.unshift(r); else Q.L.push(r); }); };
// (ASKING FOR A SHADER went through everything there is, every time, looking for what lights are on: thousands of things, for each one of them. The lights are looked for
//  once, and remembered for a third of a second: which of them are on is still asked each time)
function quick(R) {
  if (!R || R.__quick) return; R.__quick = true; const real = R.compile; let of = null, at = 0, L = [];
  // (and a shader's one thing for the screen and another for a picture that's got more done to it after (look.js: phones and computers). They were all asked for as if for the screen, so none of them was any use and they were made again, all at once, the moment they were first seen. So: whatever the house was last drawn into)
  let to = null; const draw = R.render; R.render = function (s, c) { if (G && s === G.scene) { to = this.getRenderTarget(); drew = performance.now(); for (const [g, w] of COMING) if (inView(w)) whole(g); } return draw.call(this, s, c); };
  R.compile = function (o, cam, into = null) {
    if (!into || into === o || !into.isScene || !G || G.scene !== into) return real.call(this, o, cam, into); const t = performance.now(); if (of !== into || t - at > 330) { of = into; at = t; L = []; into.traverse(q => { if (q.isLight) L.push(q); }); }
    into.traverseVisible = (f) => { for (const l of L) { let q = l; while (q && q !== into && q.visible) q = q.parent; if (q === into && into.visible) f(l); } };
    // (and afterwards it's pointed where it really was. Something shiny has its reflections turned into a cube on the way, which "goes back to where it was pointed": by the answer above, so it was left drawing into look.js's own picture for good, and the screen stuck on the last house)
    const was = this.getRenderTarget, T = to, at0 = was.call(this), face = this.getActiveCubeFace(), mip = this.getActiveMipmapLevel(); if (T && !this.xr.isPresenting) this.getRenderTarget = () => T; try { return real.call(this, o, cam, into); } finally { this.getRenderTarget = was; if (was.call(this) !== at0) this.setRenderTarget(at0, face, mip); delete into.traverseVisible; if (!G) { L = []; of = null; } }
  };
}
// just the shaders of it (true: they're made, and it's still wanted)
export async function shaders(o, on = () => true, first = NO) {
  if (!G) return false; const { renderer, camera, scene } = G, picture = first.room || first.turn || (() => (T.L.some(r => r.first()) ? favour() : turn()));      // (his suit's waiting for whoever's in the middle of theirs? They're let through quicker, so it's sooner his turn)
  // (one shader to a picture: the see-through cars have eight between them, and all at once they were over a tenth of a second. Whoever's asking: they wait for each other, or four things asked for together are four in the one picture)
  { const S = new Map(), Q = T, w = mine(Q, first), next = () => go(Q); if (w) await w; if (!on() || !G || G.scene !== scene) { next(); return false; }
    try { o.traverse(m => { for (const x of [].concat(m.material || [])) { const k = [x.uuid, m.type, !!m.isBatchedMesh, !!m.instanceColor, m.receiveShadow, m.geometry && Object.keys(m.geometry.attributes).sort()].join(); if (!S.has(k)) S.set(k, m); } });
    for (const m of S.values()) { const n = renderer.info.programs.length; try { renderer.compile({ traverse(f) { f(m); }, traverseVisible() {} }, camera, scene); } catch (e) {} if (renderer.info.programs.length > n) await picture(); if (Q.L.length && !first() && Q.L.some(r => r.first())) { const w = mine(Q, first, true); next(); await w; } if (!on() || !G || G.scene !== scene) return false; } } finally { next(); } }
  await renderer.compileAsync(o, camera, scene).catch(() => {});
  // (and what each shader calls its bits: asked the first time it's drawn, otherwise, all of them in the one picture)
  // (a phone: not till they've had a second to be finished in, or this is where everything waits for them. Unless he's stood waiting for it)
  { const S = new Set(); o.traverse(m => { for (const x of [].concat(m.material || [])) S.add(x); });
    if (PHONE && !HEADSET && !first()) { let last = 0; for (const m of S) for (const p of [...(renderer.properties.get(m).programs || new Map()).values()]) { const q = p.program && (p.program.xmAs || p.program); if (q && !q.xmTold && !q.xmNames) last = Math.max(last, q.xmSent || 0); } const left = last + 1000 - performance.now(); if (left > 0) await new Promise(r => setTimeout(r, left)); if (!on() || !G || G.scene !== scene) return false; }
    for (const m of S) for (const p of [...(renderer.properties.get(m).programs || new Map()).values()]) { if (!on() || !G || G.scene !== scene) return false; if (!p.program || !p.isReady()) continue; const t0 = performance.now(); p.getUniforms(); p.getAttributes(); if (performance.now() - t0 > 0.5) await picture(); } }
  return on() && !!G && G.scene === scene;
}
// (a shape's lists of numbers, up to half a megabyte of them to a picture. By a stand-in that's never seen: nothing's drawn of it, so there's no shader wanted either, but its numbers have gone)
async function sendOff(g, ok, picture = turn, most = 524288) {
  const { scene } = G, b = new THREE.BufferGeometry(), m = new THREE.MeshBasicMaterial(), q = new THREE.Mesh(b, m), L = Object.keys(g.attributes), big = (k) => { const a = g.attributes[k]; return ((a.data ? a.data.array : a.array) || L).byteLength || 0; }; m.visible = false; b.boundingSphere = new THREE.Sphere(); q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {};
  try { while (L.length) { if (!ok()) return; const now = {}; let n = 0; do { n += big(L[0]); now[L[0]] = g.attributes[L.shift()]; } while (L.length && n + big(L[0]) < most); b.attributes = now; scene.add(q); await picture(); } } finally { q.removeFromParent(); b.attributes = {}; b.dispose(); m.dispose(); } }
// (what's gone already, or on its way: two drawings of the same lot, whole and cut, sent it all twice, and each bit of it waits its turn with everybody else's. SEEN: and the shadow's shader's been used)
const GONE = new WeakMap(), SEEN = new WeakSet();
export function ahead(g, pics, on = () => true, first = NO) {
  if (!G) return null; const { scene, renderer } = G, ok = () => on() && !!G && G.scene === scene, picture = first.turn || turn, strip = first.room ? () => first.room(1) : picture;
  const p = Promise.all([piecemeal(renderer, scene, g, ok, picture), ...pics.map(async (t) => { await strip(); if (ok() && !await picInStrips(renderer, t, strip, () => 1, 5e5) && !await packedInStrips(renderer, t, strip)) renderer.initTexture(t); })]); GONE.set(g, p); return p; }
export async function inParts(o, on = () => true, first = NO) {
  if (!G) return; const { scene } = G, picture = first.turn || turn, ok = () => on() && !!G && G.scene === scene; if (!GONE.has(o.geometry)) GONE.set(o.geometry, sendOff(o.geometry, ok, picture)); await GONE.get(o.geometry); const shade = o.customDepthMaterial, again = shade && SEEN.has(shade); if (shade) SEEN.add(shade);
  if (!ok() || o._multiDrawCount) return; const was = [o.visible, o.frustumCulled, o.castShadow, o.parent]; o.visible = true; o.frustumCulled = false; try { for (const s of was[2] && !again ? [false, true] : [false]) { if (!ok()) return; o.castShadow = s; scene.add(o); await picture(); } } finally { [o.visible, o.frustumCulled, o.castShadow] = was; if (was[3] !== scene) { o.removeFromParent(); if (was[3]) was[3].add(o); } } }
export async function early(o, pics = [], on = () => true, first = NO) {
  if (!await shaders(o, on, first)) return; const { renderer, scene } = G, picture = first.turn || turn, room = first.room || picture, strip = first.room ? () => first.room(1) : picture;
  { const S = new Set(pics); o.traverse(m => { for (const x of [].concat(m.material || [])) for (const k of KINDS) if (x[k] && x[k].image) S.add(x[k]); }); pics = [...S].filter(t => !renderer.properties.get(t).__webglTexture); }
  for (const t of pics) { if (!on()) return; if (!await picInStrips(renderer, t, strip, () => 1, 5e5) && !await packedInStrips(renderer, t, strip)) renderer.initTexture(t); await room(); }      // (a big one: a strip a picture)
  // (a shape's sent when it's first drawn: so it's drawn, none of it, for the one picture. By a stand-in with the same numbers in it: the shape itself may be somewhere else as well, and in view)
  // (a phone: one triangle of it, squashed to nothing. The last of a shader is only made when something's really drawn with it, and an iPhone stops for that; with none of it drawn, that was still to come. The same goes for crowds of
  //  one thing and for people, by a stand-in of the same sort)
  const L = new Map(), P = PHONE && !HEADSET; o.traverse(m => { if (m.isMesh && m.geometry.attributes.position && !m.isBatchedMesh && !Array.isArray(m.material) && (P ? !m.geometry.isInstancedBufferGeometry && !m.morphTargetInfluences : !m.isInstancedMesh && !m.isSkinnedMesh)) L.set(m.geometry, m); });
  const many = async () => { const S = new Set(); o.traverse(m => { if (m.isMesh && (m.isInstancedMesh || m.isSkinnedMesh) && m.geometry.attributes.position) S.add(m.geometry); }); for (const g of S) { if (!on() || !G || G.scene !== scene) return; await sendOff(g, () => on() && !!G && G.scene === scene, picture); } };
  if (P) await many();      // (a phone: those first, then the triangle of each)
  // (the little ones a few to a picture, up to half a megabyte of them: there can be dozens. A phone, whose triangle is really drawn, one)
  const all = [...L], gone = new Set(), big = (g) => { let n = g.index ? g.index.array.byteLength : 0; if (!gone.has(g)) for (const k in g.attributes) { const a = g.attributes[k]; n += ((a.data ? a.data.array : a.array) || all).byteLength || 0; } return n; };
  // (a big one: a piece of the clubhouse, all the decorations along the path. Up to nearly four megabytes, and it was the one picture's. So while the house is being drawn its lists go by themselves first (piecemeal.js), and then what's left's its triangles. Not one that's in view already: that's gone)
  // (and if it's shown before it's all there, the rest goes with that picture: nobody sees half of anything)
  const ok = () => on() && !!G && G.scene === scene; try { for (const [g, w] of all) if (ok() && performance.now() - drew < 300 && big(g) > MOST && !inView(w)) { COMING.set(g, w); if (await piecemeal(renderer, scene, g, ok, picture)) gone.add(g); else COMING.delete(g); }
  while (all.length) { if (!on() || !G || G.scene !== scene) return; const now = []; let long = null; let n = 0; do { const [g, w] = all.shift(), m = w.material; if (gone.has(g)) long = lengths(renderer, g.index); const b = new THREE.BufferGeometry(), q = !P ? new THREE.Mesh(b, m) : w.isInstancedMesh ? new THREE.InstancedMesh(b, m, 1) : w.isSkinnedMesh && w.skeleton ? new THREE.SkinnedMesh(b, m) : new THREE.Mesh(b, m); n += big(g); b.attributes = g.attributes; b.index = g.index; b.boundingSphere = g.boundingSphere || new THREE.Sphere(); b.setDrawRange(0, P ? 3 : 0);
    if (P) { q.matrix.makeScale(0, 0, 0); q.matrixWorld.copy(q.matrix); q.receiveShadow = w.receiveShadow; if (q.isInstancedMesh && w.instanceColor) q.setColorAt(0, WHITE); if (q.isSkinnedMesh) { q.skeleton = w.skeleton; q.bindMode = 'detached'; q.bindMatrix.copy(w.bindMatrix); q.bindMatrixInverse.copy(w.bindMatrixInverse); } }
    q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; scene.add(q); now.push(q); } while (!long && all.length && now.length < (P ? 1 : 5) && n + big(all[0][0]) < 524288);
    try { do await picture(); while (long && ok() && long.more()); } finally { if (long) long.end(); for (const q of now) { const b = q.geometry; q.removeFromParent(); b.attributes = {}; b.index = null; b.dispose(); if (q.isInstancedMesh) q.dispose(); } } } } finally { for (const [g] of L) COMING.delete(g); }      // (emptied first: or its numbers would go from the chip with it)
  // (lots of the same thing, or something with bones: the same, but its numbers only. They used to go the moment the first of them was seen)
  if (!P) await many();
}
