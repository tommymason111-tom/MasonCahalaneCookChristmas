// WHAT'S IN NAN'S CUPBOARDS (the kitchen, the utility, the garden room): the remade groups of things (tools/things/more_tk.py: a pile of plates, a row of
// tins, the pans one inside another...) set out along a shelf, and in the drawers. If they haven't come, the old plain ones (tewkes_open.js stock()).
//   fill(k, axis, a0, a1, y, zb, zf, ids, kind, o)   a shelf from a0 to a1 along `axis`, at height y, from its back (zb) to its front (zf): as many of ids as
//                                                    fit, in turn, evenly spaced. kind: what stock() puts there instead. o: { front: how far they're set
//                                                    back from the front edge of a deep shelf, high: how much room there is over it, pack: closer together }
//   inDrawer(d, id)                                  that in a drawer (SlideDrawer), its front to your front, never more than it holds
//   worktopHole(k, tex, ...)                         a worktop with an oval hole in it, for the sink
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { has, stand } from './stand.js';
import { size as sizeOf, parts as thingParts } from '../things.js';
import { stock } from './tewkes_open.js';
import { part, merge, vcLambert } from '../geo.js';

const PI = Math.PI, SC = 1.1;      // (the level's built 1.1 across and deep afterwards: tewkes.js. The things aren't: their sizes are real ones)
export function fill(k, axis, a0, a1, y, zb, zf, ids, kind, { front = 0.05, high = 9 } = {}) {
  if (!ids.length || !has(ids)) return stock(k, axis, a0, a1, y, zb, zf, kind);
  const S = SC, L = (a1 - a0) * S, D = Math.abs(zf - zb) * S, dir = zf > zb ? 1 : -1, ry = axis === 'x' ? (dir > 0 ? 0 : PI) : dir * PI / 2, take = []; let w = 0;
  for (const id of ids) { const s = sizeOf(id); if (s[1] > high || s[2] > D || w + s[0] + 0.03 * (take.length + 1) > L) continue; take.push([id, s, 1]); w += s[0]; }
  if (!take.length) { const s = sizeOf(ids[0]), q = (L - 0.012) / s[0]; if (q > 0.88 && s[1] < high && s[2] * q < D) { take.push([ids[0], [s[0] * q, s[1] * q, s[2] * q], q]); w = s[0] * q; } }      // (a narrow one: a shade smaller)
  const gap = Math.min(0.16, (L - w) / (take.length + 1)), spare = (L - w - gap * (take.length - 1)) / 2; let a = spare;
  for (const [id, s, q] of take) { const d = Math.min(D - s[2] / 2 - 0.008, Math.max(s[2] / 2 + 0.005, D - front - s[2] / 2)), c = zb + dir * d / S, m = a0 + (a + s[0] / 2) / S; a += s[0] + gap;
    axis === 'x' ? stand(k, id, m, y, c, ry, { k: q }) : stand(k, id, c, y, m, ry, { k: q }); }
}

// (the level's built 1.1 across and deep afterwards: things aren't, so in a group that moves with it they're made that much smaller first)
export function wearThing(group, id, at, { ry = 0, k = 1, S = SC } = {}) {
  for (const [g, m] of thingParts(id)) { const o = new THREE.Mesh(g, m); o.position.set(...at); o.rotation.y = ry; o.scale.set(k / S, k, k / S); o.receiveShadow = !m.transparent; if (m.transparent) o.renderOrder = 3; group.add(o); } }
export function inDrawer(d, id) { const s = sizeOf(id), W = (d.w - 0.068) * SC, D = (d.d - 0.037) * SC, k = Math.min(1, W / s[0], D / s[2]); wearThing(d.group, id, [0, -d.h / 2 + 0.0325, -0.023 - (s[2] * k + (s[2] > 0.5 ? 0 : 0.02)) / 2.2], { k }); }

// a worktop w x h x d (its middle at x, y, z) with an oval hole in it (its middle at hx, hz, rx across and rz deep), of the same stone as the rest: a flat top with
// the hole, and its four edges. What's solid goes round the hole; the sink's bottom at `base`
export function worktopHole(k, tex, w, h, d, x, y, z, tile, hx, hz, rx, rz, base) {
  const top = new THREE.Shape(); top.moveTo(-w / 2, -d / 2); top.lineTo(w / 2, -d / 2); top.lineTo(w / 2, d / 2); top.lineTo(-w / 2, d / 2); top.closePath();
  const o = new THREE.Path(); o.absellipse(hx - x, z - hz, rx, rz, 0, PI * 2, true); top.holes.push(o);
  const f = new THREE.ShapeGeometry(top, 20), uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + w / 2) / tile, (uv.getY(i) + d / 2) / tile); f.rotateX(-PI / 2); f.translate(0, h / 2, 0);
  const b = new THREE.BoxGeometry(w, h, d), bu = b.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let q = 0; q < 6; q++) for (let i = 0; i < 4; i++) bu.setXY(q * 4 + i, bu.getX(q * 4 + i) * dims[q][0] / tile, bu.getY(q * 4 + i) * dims[q][1] / tile);
  b.setIndex([...b.index.array].filter((_, i) => i < 12 || i >= 24)); b.clearGroups();      // (its top and bottom off)
  const m = k.texBox(0.01, 0.01, 0.01, x, y, z, tex, { tile }); m.geometry.dispose(); m.geometry = mergeGeometries([f, b], false); f.dispose(); b.dispose(); if (k.boxRec) k.boxRec.pop();
  const C = (x0, x1, y0, y1, z0, z1) => k.colliders.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) }), x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y0 = y - h / 2, y1 = y + h / 2;
  // (the bowl's sides are steps too narrow for anything to stop on, round the oval: what's dropped on the slope rolls down to the bottom. Straight
  //  sides left small things on the slope with nothing drawn flat under them, so they were taken for stuck and let fall through the sink)
  const N = 7, S = [0.96, 0.90, 0.84, 0.78, 0.72], dz = 2 * rz * S[0] / N, lip = (o, z) => { const t = z / (rz * o); return t * t < 1 ? rx * o * Math.sqrt(1 - t * t) : 0; };
  C(x0, x1, y0, y1, z0, hz - rz * S[0]); C(x0, x1, y0, y1, hz + rz * S[0], z1); C(hx - rx, hx + rx, base - 0.1, base, hz - rz, hz + rz);
  for (let i = 0; i < N; i++) { const za = -rz * S[0] + i * dz, zb = za + dz, zm = (za + zb) / 2, L0 = lip(S[0], zm); C(x0, hx - L0, y0, y1, hz + za, hz + zb); C(hx + L0, x1, y0, y1, hz + za, hz + zb);
    for (let j = 1; j < S.length; j++) { const l = lip(S[j], zm), yt = base + (y1 - base) * (1 - j / S.length); if (l > 0) { C(hx - rx, hx - l, base - 0.04, yt, hz + za, hz + zb); C(hx + l, hx + rx, base - 0.04, yt, hz + za, hz + zb); } else { C(hx - rx, hx + rx, base - 0.04, yt, hz + za, hz + zb); } } }
  return m;
}
