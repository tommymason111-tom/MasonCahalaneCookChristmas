// WHAT THE BIGGER TROUBLE'S MADE OF (heat.js): shapes from its own file (assets/things/heat.*, tools/dream/heat.py), fetched when there are two stars and not before.
//
//   rig(list, reach)   several solid things in ONE drawing, each moved about by itself: a skin whose every corner belongs to just one bone. A helicopter with its blades turning, a van with
//                      its wheels and its doors, a whole roadblock: one draw each. -> a mesh; .bones[i] is list[i]'s, to be put wherever you like (in the mesh's own frame)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as things from '../../things.js';

export const pace = () => new Promise(r => setTimeout(r, 5));      // (a breath between two lots of work: the pictures go on)
const ONE = new THREE.Matrix4();

export class Kit {
  async ready(renderer) { await things.extra('heat'); if (this.dead || !things.has('heli')) throw new Error('no heat'); await pace(); this.mat = things.parts('heat-cone')[0][1]; this.R = renderer; this.made = [];
    // (finished with: the same paint, sooty)
    const m = this.mat, s = this.soot = m.clone(); s.onBeforeCompile = m.onBeforeCompile; s.customProgramCacheKey = m.customProgramCacheKey; s.color.setRGB(0.032, 0.029, 0.027); if (renderer) things.sharpen(renderer, { pace }).catch(() => {}); }
  shape(id) { return things.parts(id)[0][0]; }
  async rig(list, reach) { const G = []; for (let i = 0; i < list.length; i++) { const g = this.shape(list[i]).clone(), n = g.attributes.position.count, I = new Uint8Array(n * 4), W = new Uint8Array(n * 4); for (let k = 0; k < n * 4; k += 4) { I[k] = i; W[k] = 255; } g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4, true)); G.push(g); await pace(); if (this.dead) return null; }
    const g = mergeGeometries(G); for (const q of G) q.dispose(); g.userData.keep = true; const m = new THREE.SkinnedMesh(g, this.mat), bones = list.map(() => { const b = new THREE.Bone(); m.add(b); return b; }); m.bones = bones; m.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), ONE); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), reach); m.raycast = () => {}; m.userData.live = true; m.visible = false; this.made.push(m); return m; }
  // its drawing instructions worked out off to one side, before it's wanted (out of sight till then)
  async warm(o, camera, scene) { const seen = []; o.traverse(q => { seen.push([q, q.visible]); q.visible = true; }); let p = null; try { if (this.R) p = this.R.compileAsync(o, camera, scene); } catch (e) { console.warn('heat', e); } for (const [q, v] of seen) q.visible = v; if (p) await p.catch(() => {}); }
  dispose() { this.dead = true; for (const m of this.made || []) { m.removeFromParent(); m.geometry.dispose(); m.skeleton.dispose(); } this.made = []; if (this.soot) this.soot.dispose(); things.drop('heat'); }
}
