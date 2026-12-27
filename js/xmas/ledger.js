// WHAT'S ON THE GRAPHICS CHIP: a list of every picture, shape, material and drawing surface three.js has put there (it asks
// each one to say when it's finished with: that's when it's noted), so a house can be cleared away completely when you leave
// it: whatever isn't kept on purpose goes, whether anybody still remembers it or not. The list only points at things weakly:
// it never keeps anything alive itself. All but the shapes: one that's been drawn and then forgotten, without anybody saying it's
// finished with, never leaves the chip (three.js goes on holding its points), and there'd be nothing left to ask. So a shape's held
// here, which costs nothing it wasn't costing already, till it's put away or you leave the house. And a drawing surface, the same:
// often only the picture on it's remembered (the soft room everything shiny reflects). And where somebody's bones are, which is tiny.
import * as THREE from 'three';

// (and what's kept whichever house you go to, put in here by whoever's keeping it: the pictures in the phone, extras/phone_roll.js)
export const stays = new Set();
const live = new Set(), refs = new WeakMap(), HELD = (o) => o.isBufferGeometry || o.isRenderTarget || (o.isDataTexture && o.image && o.image.width <= 64);
{ const P = THREE.EventDispatcher.prototype, add = P.addEventListener, off = P.removeEventListener;
  P.addEventListener = function (type, fn) { if (type === 'dispose' && !refs.has(this)) { const r = new WeakRef(this); if (HELD(this)) r.held = this; refs.set(this, r); live.add(r); } return add.call(this, type, fn); };
  P.removeEventListener = function (type, fn) { if (type === 'dispose') { const r = refs.get(this); if (r && r.held) { r.held = null; live.delete(r); refs.delete(this); } } return off.call(this, type, fn); }; }      // (it's off the chip)

const PICS = ['map', 'normalMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'specularMap', 'lightMap', 'envMap', 'matcap', 'gradientMap', 'displacementMap'];
// everything a thing in a scene is drawn with, added to a set
export function partsOf(root, out = new Set()) {
  if (!root) return out;
  if (root.isTexture || root.isBufferGeometry || root.isRenderTarget) { out.add(root); if (root.texture) out.add(root.texture); return out; }
  if (root.isMaterial) { out.add(root); for (const k of PICS) if (root[k]) out.add(root[k]); for (const u in root.uniforms || {}) { const v = root.uniforms[u] && root.uniforms[u].value; if (v && v.isTexture) out.add(v); } return out; }
  if (root.isObject3D) root.traverse((o) => { if (o.isInstancedMesh || o.isBatchedMesh) out.add(o); if (o.geometry) out.add(o.geometry); if (o.skeleton && o.skeleton.boneTexture) out.add(o.skeleton.boneTexture);
    if (o.shadow && o.shadow.map) partsOf(o.shadow.map, out);
    for (const m of [o.material, o.customDepthMaterial, o.customDistanceMaterial].flat()) if (m) partsOf(m, out); });
  if (root.isScene) for (const t of [root.background, root.environment]) if (t && t.isTexture) out.add(t);
  return out;
}

// THE SHADERS STAY: building them is the slow part of a first look at a house, and every house (and every visit to the same
// one) uses nearly the same few dozen. Each is held once more than the materials using it, so none goes with the last of them
const held = new WeakSet(), sample = new Map();
export function keepShaders(renderer) { for (const p of renderer.info.programs || []) if (!held.has(p) && p.type !== 'ShaderMaterial' && p.type !== 'RawShaderMaterial') { held.add(p); p.usedTimes++; } }
// (a phone hasn't the room for two houses' worth: once a house is cleared away, whatever's only there because it's held goes too)
export function dropShaders(renderer) { const L = renderer.info.programs || []; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; if (!held.has(p) || p.usedTimes > 1) continue; held.delete(p); L[i] = L[L.length - 1]; L.pop(); p.usedTimes = 0; p.destroy(); } }
// (a hand-written shader is known by a number that's lost with its last material: one material of each kind is kept, without its pictures)
function keepSample(renderer, m) {
  const p = renderer.properties.get(m), all = p && p.programs; if (!all || !all.size) return false; const k = [...all.keys()].join('|'); if (sample.has(k)) return sample.get(k) === m;
  for (const u in m.uniforms) { const v = m.uniforms[u]; if (v && v.value && (v.value.isTexture || v.value.isObject3D)) v.value = null; }
  sample.set(k, m); return true; }

// clear away everything on the chip that isn't in `keep` (a Set), a slice at a time. Says how much went
export async function sweep(renderer, keep, pause = async () => {}) {
  keepShaders(renderer); const n = { pictures: 0, shapes: 0, materials: 0, other: 0 };
  for (const r of [...live]) { const o = r.deref(); if (!o) { live.delete(r); continue; } if (keep.has(o) || stays.has(o) || (o.isRenderTarget && keep.has(o.texture))) continue;      // (or its picture's one that's kept)
    if (o.isShaderMaterial && keepSample(renderer, o)) continue;
    live.delete(r); refs.delete(o); try { o.dispose(); } catch (e) { console.warn('sweep', e); }
    n[o.isTexture || o.isRenderTarget ? 'pictures' : o.isBufferGeometry ? 'shapes' : o.isMaterial ? 'materials' : 'other']++; await pause(); }
  return n;
}
// (the chip was taken away and everything on it with it: nothing to put away, so nothing to hold)
export const lost = () => { for (const r of live) r.held = null; };
export const onChip = () => { const n = { pictures: 0, shapes: 0, materials: 0, other: 0 }; for (const r of live) { const o = r.deref(); if (o) n[o.isTexture || o.isRenderTarget ? 'pictures' : o.isBufferGeometry ? 'shapes' : o.isMaterial ? 'materials' : 'other']++; } return n; };
