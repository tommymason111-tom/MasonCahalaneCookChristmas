// READY BEFORE IT'S SEEN. Something big that's made while you're playing used to be drawn the moment it was there: the picture that first had it in waited while its shaders were made, and
// took all its pictures and shapes at once.
//   earlyFor(game)               the house you're in (main.js): its renderer, camera and scene
//   await early(o, pics, on)     o: what's been made, not showing yet. Its shaders are made off to the side; then its pictures (pics), and then its shapes, go to the graphics chip, one to a
//                                picture. on(): is it still wanted?
import * as THREE from 'three';
import { picture, onLeave } from './pace.js';
let G = null; export const earlyFor = (game) => { G = game; }; onLeave(() => { G = null; });
export async function early(o, pics = [], on = () => true) {
  if (!G) return; const { renderer, camera, scene } = G; await renderer.compileAsync(o, camera, scene).catch(() => {}); for (const t of pics) { if (!on()) return; renderer.initTexture(t); await picture(); }
  // (a shape's sent when it's first drawn: so it's drawn, none of it, for the one picture)
  const L = new Map(); o.traverse(m => { if (m.isMesh && m.geometry.attributes.position && !m.isInstancedMesh && !m.isSkinnedMesh && !Array.isArray(m.material)) L.set(m.geometry, m.material); });
  for (const [g, m] of L) { if (!on() || !G || G.scene !== scene) return; const q = new THREE.Mesh(g, m), n = g.drawRange.count; q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; g.drawRange.count = 0; scene.add(q); try { await picture(); } finally { q.removeFromParent(); g.drawRange.count = n; } }
}
