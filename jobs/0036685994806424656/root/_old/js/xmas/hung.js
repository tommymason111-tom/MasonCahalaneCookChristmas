// THE COATS IN THE HALL AND THE CLOTHES IN THE WARDROBES, properly made (tools/things/tailor/: cut out, sewn, hung and painted by code, each by its own pattern).
// Fetched once you're in and the little details are done, so nobody waits for them and nothing that's worked out from the house's shape changes; then each is put exactly
// where the plain one hung, and the plain one's put away. No connection: the plain ones stay.
//   new Hung(game, { renderer, camera, details })      details(): the little details, or null
import * as THREE from 'three';
import * as things from '../things.js';
import { PHONE } from '../quality.js';
import { matrixOf } from '../levels/stand.js';
import { careful } from './blackbox.js';
import { step } from '../pace.js';
import { inStrips, picInStrips, packedInStrips } from '../sharper.js';

const SET = { tewkes: 'hungtk', sandybay: 'hungsb' }, FOR = { 'tl-coats': 'hung-hall', 'tl-hung-nan': 'hung-nan', 'tl-hung-mix': 'hung-mix', 'sc-robe': 'hung-robe' };
const rest = (ms = 40) => new Promise(r => setTimeout(r, ms)), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4();

// where a shape that was stood there (M: how) is in a merged one: the first of its corners, or -1
// (there are a hundred thousand corners to go through, just after you've come in: a few thousand, and it asks whether this picture's had enough)
async function stoodAt(P, old, M) {
  const a = old.attributes.position, n = a.count, q = P.array, T = Float64Array.from([0, n - 1, n >> 1, n >> 2, 1].flatMap(i => [i * 3, ..._a.fromBufferAttribute(a, i).applyMatrix4(M).toArray()]));
  for (let j = 0, e = (P.count - n) * 3; j <= e; j += 3) { if (j % 12288 === 12285) await step(); if (stands(q, j, T)) return j / 3; } return -1; }
// (is it this one? T: five of its corners, four numbers each: which it is, and where that should be)
function stands(q, j, T) { for (let k = 0; k < 20; k += 4) { const o = j + T[k]; if (Math.abs(q[o] - T[k + 1]) > 2e-3 || Math.abs(q[o + 1] - T[k + 2]) > 2e-3 || Math.abs(q[o + 2] - T[k + 3]) > 2e-3) return false; } return true; }
// the same, when how it was stood isn't written down anywhere (what's in Nan's wardrobe at Sandy Bay): found by its shape, whichever way it's turned. [the first of its corners, where it stands], or null
async function find(P, old) {
  const p = old.attributes.position.array, n = old.attributes.position.count, q = P.array;
  // (measured from its first corner: to the one furthest from it across the floor, and four more to be sure)
  let far = 1, top = 0; for (let i = 1; i < n; i++) { const d = Math.hypot(p[i * 3] - p[0], p[i * 3 + 2] - p[2]); if (d > top) { top = d; far = i; } }
  const at = [far, n >> 2, n >> 1, n - 1, 1].map(i => [i * 3, p[i * 3 + 1] - p[1], Math.hypot(p[i * 3] - p[0], p[i * 3 + 2] - p[2])]);
  for (let a = 0, e = (P.count - n) * 3; a <= e; a += 3) { if (a % 12288 === 12285) await step();
    let ok = true; for (const [i, dy, d] of at) if (Math.abs(q[a + i + 1] - q[a + 1] - dy) > 3e-4 || Math.abs(Math.hypot(q[a + i] - q[a], q[a + i + 2] - q[a + 2]) - d) > 5e-4) { ok = false; break; }
    if (!ok) continue; const f = far * 3, ry = Math.atan2(p[f + 2] - p[2], p[f] - p[0]) - Math.atan2(q[a + f + 2] - q[a + 2], q[a + f] - q[a]), c = Math.cos(ry), s = Math.sin(ry);
    return [a / 3, new THREE.Matrix4().makeRotationY(ry).setPosition(q[a] - (p[0] * c + p[2] * s), q[a + 1] - p[1], q[a + 2] - (p[2] * c - p[0] * s))]; } return null; }
// (its triangles drawn as nothing: the rest of what it's merged with is as it was)
async function putAway(g, from, n) { const I = g.index, x = I.array; let a = -1, b = 0; for (let i = 0; i < x.length; i++) if (x[i] >= from && x[i] < from + n) { x[i] = from; if (a < 0) a = i; b = i; } if (a >= 0) { I.addUpdateRange(a, b - a + 1); I.needsUpdate = true; } }

export class Hung {
  constructor(game, { renderer, camera, details }) { this.g = game; this.R = renderer; this.cam = camera; this.details = details; this.on = []; this.dead = false; this.done = false; }
  async load() {
    const set = SET[this.g.room.placeId || 'sandybay']; if (!set || (PHONE && careful())) return; for (let i = 0; i < 90;) { const d = this.details(); if (this.dead) return; if (d && d.ready) break; if (!d) i++; await rest(500); }      // (however long they take: they're worked out from the house as it was built)
    await things.extra(set, PHONE); if (this.dead) return; await rest(); const mat = Object.values(FOR).filter(id => things.has(id)).map(id => things.parts(id)[0][1])[0]; if (!mat) return;
    for (const t of [mat.map, mat.normalMap]) { if (!await inStrips(this.R, t, () => rest()) && !await picInStrips(this.R, t, () => rest(), () => 2) && !await packedInStrips(this.R, t, () => rest())) this.R.initTexture(t); await rest(); if (this.dead) return; }
    // where the plain ones are
    const R = this.g.room, found = [], L = [], W = []; this.g.scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry.index && things.isThing(o.material)) { if (o.userData.stood) L.push(o); else if (o.parent && o.parent.name === 'in the wardrobe') W.push(o); } });
    const pair = (id) => FOR[id] && things.has(id) && things.has(FOR[id]) ? things.parts(id)[0] : null, look = async () => { await rest(8); return this.dead; };
    for (const s of R.stood || []) { const p = pair(s.id); if (!p) continue; const M = matrixOf(s, R.scale || 1, new THREE.Matrix4()); for (const o of L) { if (o.material !== p[1]) continue; const from = await stoodAt(o.geometry.attributes.position, p[0], M); if (await look()) return; if (from >= 0) { found.push({ o, from, n: p[0].attributes.position.count, M, now: FOR[s.id] }); break; } } }
    for (const o of W) for (const id in FOR) { const p = pair(id); if (!p || o.material !== p[1]) continue; const r = await find(o.geometry.attributes.position, p[0]); if (await look()) return; if (r) found.push({ o, from: r[0], n: p[0].attributes.position.count, M: r[1], now: FOR[id] }); }
    for (const f of found) { for (let i = 0; i < 60 && this.watched(f); i++) await rest(250); if (this.dead) return; this.swap(f); await rest(); if (this.dead) return; }
    this.done = true; if (!PHONE) await things.sharpen(this.R, { pace: () => rest(30) });      // (phones keep the half-size picture: it's sharper than what they had, and small)
  }
  // (looked at from close by just now: a moment, so nothing changes in front of your eyes)
  watched({ o, M }) { if (!o.visible) return false; _a.setFromMatrixPosition(_m.multiplyMatrices(o.matrixWorld, M)); this.cam.getWorldPosition(_b); _a.sub(_b); const d = Math.hypot(_a.x, _a.z); if (d > 6) return false; this.cam.getWorldDirection(_b); return (_a.x * _b.x + _a.z * _b.z) / Math.max(0.01, d) > 0.45; }
  swap({ o, from, n, M, now }) {
    const [g, mat] = things.parts(now)[0], m = new THREE.Mesh(g, mat); m.name = 'hung up'; m.userData.live = true; m.receiveShadow = o.receiveShadow; m.castShadow = o.castShadow; m.layers.mask = o.layers.mask; m.raycast = () => {}; m.matrixAutoUpdate = false; m.matrix.copy(M);
    const own = Object.getOwnPropertyDescriptor(o, 'visible'); if (own && own.get) Object.defineProperty(m, 'visible', { get: () => o.visible, set: () => {} });      // (in a wardrobe: only while its doors are open)
    (o.parent || this.g.scene).add(m); m.updateMatrixWorld(true); putAway(o.geometry, from, n); this.on.push(m);
  }
  dispose() { this.dead = true; for (const m of this.on) m.removeFromParent(); this.on = []; }
}
