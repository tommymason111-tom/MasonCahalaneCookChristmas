// THINGS THAT MOVE, WEARING THE REMADE MODELS (js/things.js): a drawer that slides, a cupboard's door, the levers on a room's door. (What stands
// still in a room is stood there by stand.js, and drawn in one go with everything else that does; what moves has to go in the group that moves.)
//   dress(group, list, clear)   list: [id, x, y, z, ry, how] each, from the group's own middle (its hinge, or where it slides from). how: { k: bigger, or [across, up, deep];
//                               flip: the other way round (a door hinged on its other side); m: a matrix they're all in }. clear: the old shapes come out first.
//                               One mesh for the lot. false (and nothing's touched) if any of them hasn't come
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { parts } from '../things.js';
import { has } from './stand.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function dress(leaf, list, clear = true) {
  const group = leaf && (leaf.group || leaf); if (!group || !has(list.map(l => l[0]))) return false;
  if (clear) for (const c of [...group.children]) group.remove(c);
  const by = new Map();
  for (const [id, x, y, z, ry = 0, how = {}] of list) { const k = how.k === undefined ? 1 : how.k; _m.compose(_p.set(x, y, z), _q.setFromAxisAngle(UP, ry), Array.isArray(k) ? _s.set(...k) : _s.set(k, k, k)); if (how.m) _m.premultiply(how.m);
    for (const [g0, mat] of parts(id)) { const g = g0.clone(); g.userData = {};
      if (how.flip) { g.scale(-1, 1, 1); const i = g.index.array; for (let j = 0; j < i.length; j += 3) { const t = i[j]; i[j] = i[j + 1]; i[j + 1] = t; } }
      g.applyMatrix4(_m); (by.get(mat) || by.set(mat, []).get(mat)).push(g); } }
  for (const [mat, l] of by) { const g = l.length > 1 ? mergeGeometries(l, false) : l[0]; if (!g) continue; if (l.length > 1) for (const q of l) q.dispose(); g.computeBoundingSphere(); const o = new THREE.Mesh(g, mat); if (mat.transparent) o.renderOrder = 3; group.add(o); }
  return true;
}
// WHAT'S BEHIND A DOOR, drawn only while it's open at all: hanging clothes, edge on, are thinner than a dot of the picture from across the room, and
// specks of them showed through the shut door. (And nothing's drawn that can't be seen.) Nothing's asked while the door's still
export function behind(door, group) { if (!door || !group) return; const sync = door.sync; group.visible = door.t > 0.001; door.sync = function () { sync.call(this); group.visible = this.t > 0.001; }; }
// A drawer whose front has been made again: the new front goes on over the old drawer, whose contents (and old front) are drawn only while it's open at all
export function drawer(leaf, inside, front, ry) {
  if (!dress(leaf, [[has(front) ? front : inside, 0, 0, 0, ry]])) return false; if (!has(front) || !has(inside)) return true;
  const g = new THREE.Group(); (leaf.group || leaf).add(g); dress(g, [[inside, 0, 0, 0, ry]]); behind(leaf, g); return true;
}
