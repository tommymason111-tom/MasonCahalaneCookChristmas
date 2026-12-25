// THE VERY FIRST TIME A THING'S DRAWN (a phone only). Making its shader ahead isn't all of it there: an iPhone puts the last of it together when something's first really drawn with it, and that picture waits: a stop every
// time he used something new. An empty drawing doesn't count (the browser leaves it out). So: one three-cornered bit of each, squashed to nothing, miles under the ground, for one picture. There's never anything to see.
//   firstDraw(H, o)           o: what's been made and isn't showing yet (its shaders are there already: hero.js ready()). One a picture, when there's room: nobody waits for it
//   await ghost(H, B, free)   the same for the robots' and the army's (foe_mesh.js Batch: B). free(): none of them's about yet
import * as THREE from 'three';
import { PHONE } from '../../quality.js'; import { picture, onLeave } from '../../pace.js';
const done = new Set(); let line = Promise.resolve(); onLeave(() => { done.clear(); line = Promise.resolve(); });
export function firstDraw(H, o) {
  if (!PHONE || H.xr || H.dead) return; const R = H.o.renderer, scene = H.g.scene, L = []; o.traverse(m => { if ((m.isMesh || m.isPoints) && !m.isBatchedMesh && m.material && !Array.isArray(m.material) && m.geometry && m.geometry.attributes.position) L.push(m); });
  if (L.length) line = line.then(() => each(H, L, R, scene)).catch(e => console.warn('hero, first drawn', e)); }
async function each(H, L, R, scene) {
  if (H.dead) return;
  for (const m of L) { const M = m.material, g = m.geometry, p = R.properties.get(M).currentProgram, k = p && [p.id, M.side, M.blending, M.transparent, M.depthWrite, M.depthTest, m.type, Object.keys(g.attributes).sort()].join(); if (k && done.has(k)) continue; if (k) done.add(k);
    const b = g.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); if (g.isInstancedBufferGeometry) b.instanceCount = 1; b.attributes = g.attributes; b.index = g.index; b.boundingSphere = g.boundingSphere || new THREE.Sphere(); b.setDrawRange(0, 3);
    let q; if (m.isSkinnedMesh) { q = new THREE.SkinnedMesh(b, M); q.bind(m.skeleton, m.bindMatrix); } else if (m.isInstancedMesh) { q = new THREE.InstancedMesh(b, M, 1); if (m.instanceColor) q.setColorAt(0, new THREE.Color(1, 1, 1)); } else q = m.isPoints ? new THREE.Points(b, M) : new THREE.Mesh(b, M);
    q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; if (m.customDepthMaterial) q.customDepthMaterial = m.customDepthMaterial; q.matrix.makeScale(0, 0, 0).setPosition(0, -500, 0); q.matrixWorld.copy(q.matrix); scene.add(q);
    try { await picture(); } finally { q.removeFromParent(); b.attributes = {}; b.index = null; b.dispose(); if (q.isInstancedMesh) q.dispose(); } if (H.dead) return; } }      // (emptied first: or its numbers would go from the chip with it)
export async function ghost(H, B, free) {
  if (!PHONE || H.xr) return; let s = 0; while (s < B.most && B.used[s]) s++; if (s >= B.most) return; B.M.fill(0, s * 16, s * 16 + 16); B.whole._matricesTexture.needsUpdate = true;
  for (const m of [B.whole, B.cut]) { if (!free()) return; for (const q of [m.own, m.far]) { q[0][0] = 0; q[1][0] = 3; } m._indirectTexture.image.data[0] = s; m._indirectTexture.needsUpdate = true; m.all = m.casters = m._multiDrawCount = 1; m.castShadow = m.visible = true; m.boundingSphere.center.copy(H.eye); m.boundingSphere.radius = 3; m.matrix.elements[13] = 2e-4; m.matrixWorldNeedsUpdate = true; m.updateMatrixWorld();
    await picture(); if (free()) { m.all = m.casters = m._multiDrawCount = 0; m.visible = false; } } }
