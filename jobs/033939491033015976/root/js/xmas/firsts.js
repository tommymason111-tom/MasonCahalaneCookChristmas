// WHAT'S ONLY EVER WORKED OUT ONCE, WORKED OUT BEFORE YOU GET TO IT. Each of these was done in the very picture it was first wanted in, and that picture was late:
//   how a thing sits in your own hand (mygrips.js, from its own shape): 10 to 20 thousandths of a second on a phone, every time you picked up something you hadn't before
//   how big each piece of the big batches is (the loose things, the doors, the garden, the birds): up to 20, the first time one came into view
// They come out exactly the same: it's only when they're done that's different. Whatever's nearest you goes first, a bit at a time, between pictures.
//   what each shader calls its bits (asked.js): asked in the middle of the picture it was first seen in
//   firsts(game, gone)   once you're in; gone(): you've left that house
import * as THREE from 'three';
import { slowly, picture } from '../pace.js'; import { mining } from './mygrips.js'; import { holdOf } from '../hold.js'; import { each } from './atit.js'; import { turn, stop } from '../asked.js';
const _s = new THREE.Sphere(), _v = new THREE.Vector3(), nap = (ms) => new Promise(r => setTimeout(r, ms));
function* sizes(scene) { const L = [], W = [scene]; for (let n = 1; W.length; n++) { const o = W.pop(); if (n % 500 === 0) yield; if (o.isBatchedMesh && (o.frustumCulled || o.perObjectFrustumCulled || o.sortObjects)) L.push(o); if (!o.isBone) for (const c of o.children) W.push(c); }
  for (const b of L) for (let i = 0; b.parent && b._geometryInfo && i < b._geometryCount; i++) if (b._geometryInfo[i] && b._geometryInfo[i].boundingSphere === null) { yield; b.getBoundingSphereAt(i, _s); } }
// (its picture's still to come, for a while after you're in, and which way up it goes is read off that: left till it has)
const bare = (e) => { let n = false; e.mesh.traverse(o => { const m = o.isMesh && !Array.isArray(o.material) && o.material; if (m && !m.map && o.geometry && o.geometry.attributes.uv) n = true; }); return n; };
export async function firsts(game, gone) {
  const L = game.loose, t0 = performance.now(), tried = new Set(); let again = 0, due = 0; const mine = (busy) => { if (gone()) { each.delete(mine); stop(); } else turn(game.renderer, busy); }; each.add(mine); if (!L) return;
  while (!gone()) { if (performance.now() > due) { try { await slowly(sizes(game.scene)); } catch (e) { console.warn('sizes', e); } due = performance.now() + 12000; if (gone()) return; }      // (and again now and then: some are only made once you've been in a while)
    const h = game.player.head, late = performance.now() - t0 > 20000; let b = null, bd = 81, left = 0; for (const e of L.list) { if (e.hold !== undefined || tried.has(e) || !e.shape || !e.grip || e.grip !== e.auto || e.grip.two) continue; left++; if (e === L.held || e.heldBy || e.vel || !e.cLocal) continue; const d = _v.copy(e.cLocal).applyMatrix4(e.mesh.matrixWorld).distanceToSquared(h); if (d < bd && (late || !bare(e))) { bd = d; b = e; } }
    if (!b) { if (!left && ++again > 30) return; await nap(left ? 900 : 4000); continue; }      // (nothing near that wants doing: a look round again in a moment)
    again = 0; tried.add(b); await picture(); try { const s = await slowly(mining(b)); if (gone()) return; await picture(); if (b.hold === undefined && b.grip === b.auto) b.hold = s ? holdOf(s) : null; } catch (e) { console.warn('hold', b.name, e); } }
}
