// THE SOFT DARK UNDER PEOPLE. With the light in a house as it really falls (lightvol.js) every table and chair is stood on the floor by its own soft shadow, so people need theirs: a small dark one
// under each shoe, that goes as the foot's lifted, and a wide faint one under the whole of them. All of them are one draw (four corners each), and nothing's made after the start.
// The things lying about have theirs in the same draw (xmas/under.js works them out): they come first in the list, and are only sent again when one of them's moved.
//   feet.update(scene, people, floorAt, amount)      every picture (people: the cast; amount: how much of the new light there is)
//   (and cars, amount out of doors: the family's cars at Tewkes Road stand on the road by theirs. The parked ones that never move are in the light's own pictures)
//   feet.forget()                                    the house is being put away
import * as THREE from 'three';
export const THINGS = 150; const N = THINGS + 96, DEEP = 0.62, WIDE = 0.34; let mesh = null, live = 0, extra = null, first = 0, stale = false, lo = N, hi = 0;      // (lo, hi: which of the things' haven't been sent yet)
//   feet.things(u)       whoever works out the things' (u.put(one): writes them, says how many; u.more(i, one, people): whatever else moves, each picture)
//   feet.changed()  they're different ones now: all written again;   feet.slot(i, ...)  just this one's moved
export const things = (u) => { extra = u; first = 0; stale = true; }, changed = () => { stale = true; };
export function slot(i, ...a) { if (!mesh || stale || i >= first) return; one(i, ...a); if (i < lo) lo = i; if (i >= hi) hi = i + 1; }
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), f = new THREE.Vector3();
function make(scene) {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const mt = new THREE.MeshBasicMaterial({ color: 0x120a06, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mt.userData.keep = true;
  // (it's flat, so its own height isn't used for anything else: how dark it is goes there, and how much of its width and length is solid before the soft edge starts. Nought: a round one, dark in the
  // middle and gone well before the edge. Worked out, not looked up in a picture)
  mt.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt; varying vec3 vHow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position.xz * 2.0; vHow = instanceMatrix[ 1 ].xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt; varying vec3 vHow;').replace('#include <map_fragment>', '{ vec2 p = max( abs( vAt ) - vHow.xz, 0.0 ) / ( 1.0 - vHow.xz ); float t = max( 1.0 - dot( p, p ), 0.0 ); diffuseColor.a = min( vHow.y * t * t * t, 1.0 ); }'); }; mt.customProgramCacheKey = () => 'under';
  mesh = new THREE.InstancedMesh(g, mt, N); mesh.name = 'under people'; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); lo = N; hi = 0; mesh.instanceMatrix.onUpload(() => { lo = N; hi = 0; }); mesh.frustumCulled = false; mesh.renderOrder = -1; mesh.raycast = () => {}; mesh.castShadow = mesh.receiveShadow = false; mesh.count = 0; scene.add(mesh); }
// ready to be got ready with everything else (its shader and its picture)
export function ready(scene) { if (!mesh) make(scene); mesh.count = 1; mesh.setMatrixAt(0, m.makeScale(0, 0, 0)); return mesh; }
const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
// (AT: where, how wide and long, how dark, which way it's facing, how much of it's solid. In one list, not handed over one by one: eleven numbers a time, for every shoe in the house, were each wrapped up and thrown away)
const AT = new Float64Array(10);
function put(i) { const M = mesh.instanceMatrix.array, o = i * 16, w = AT[3], l = AT[4], fx = AT[6], fz = AT[7]; M[o] = fz * w; M[o + 1] = 0; M[o + 2] = -fx * w; M[o + 3] = 0; M[o + 4] = AT[8]; M[o + 5] = AT[5]; M[o + 6] = AT[9]; M[o + 7] = 0; M[o + 8] = fx * l; M[o + 9] = 0; M[o + 10] = fz * l; M[o + 11] = 0; M[o + 12] = AT[0]; M[o + 13] = AT[1]; M[o + 14] = AT[2]; M[o + 15] = 1; }
export function one(i, x, y, z, w, l, dark, fx = 0, fz = 1, cw = 0, cl = 0) { AT[0] = x; AT[1] = y; AT[2] = z; AT[3] = w; AT[4] = l; AT[5] = dark; AT[6] = fx; AT[7] = fz; AT[8] = cw; AT[9] = cl; put(i); }
// one person's: a shoe each and the wide one
export function person(c, i, floorAt, amount, up0 = 0) { const r = c.rag; if (!r || !r.ready || i > N - 3 || !shown(r.group)) return i; const k = r.height / 1.7, b = r.parts.pelvis.body.position, fy = (floorAt ? floorAt(b.x, b.z) || 0 : 0) + up0;
    for (let _i1 = 0, _n1 = FEET; _i1 < _n1.length; _i1++) { const n = _n1[_i1]; const p = r.parts[n]; if (!p) continue; const d = p.def, o = p.body.position, Q = p.body.quaternion; q.set(Q.x, Q.y, Q.z, Q.w); v.copy(d.b).sub(d.center).applyQuaternion(q); f.set(0, 0, 1).applyQuaternion(q); const up = o.y + v.y - 0.075 * k - fy; if (up > 0.4 || up < -0.3) continue; const h = Math.hypot(f.x, f.z); if (h < 0.05) { f.set(0, 0, 1); } else { f.x /= h; f.z /= h; } const t = Math.max(0, up), g = 1 + t * 2.4, dark = DEEP * amount * Math.max(0, 1 - t / 0.4) ** 2; if (dark < 0.02) continue; AT[0] = o.x + v.x + f.x * 0.055 * k; AT[1] = fy + 0.0045 + 0.0004 * ((i + 1) % 5); AT[2] = o.z + v.z + f.z * 0.055 * k; AT[3] = 0.27 * g * k; AT[4] = 0.46 * g * k; AT[5] = dark; AT[6] = f.x; AT[7] = f.z; AT[8] = AT[9] = 0; put(i++); }
    const t = Math.max(0, b.y - fy); if (t < 1.6 * k) { AT[0] = b.x; AT[1] = fy + 0.003; AT[2] = b.z; AT[3] = AT[4] = 1.15 * k; AT[5] = WIDE * amount * Math.min(1, 1.25 - t / (1.6 * k)); AT[6] = 0; AT[7] = 1; AT[8] = AT[9] = 0; put(i++); } return i; }
export function update(scene, people, floorAt, amount, cars = null, outside = 0) { if (!mesh) { if (!amount && !outside) return; make(scene); } if (stale) { stale = false; first = extra ? extra.put(one) : 0; lo = 0; hi = first; } let i = first; const up0 = outside > 0 ? 0.006 : 0;      // (the lawns and the paving lie a few millimetres up)
  if (amount > 0) for (const c of people) i = person(c, i, floorAt, amount, up0);
  // (a car: two along it, dark enough to run together into one with soft edges)
  if (cars && outside > 0) for (let _i2 = 0, _n2 = cars; _i2 < _n2.length; _i2++) { const c = _n2[_i2]; if (i > N - 2) break; if (c.air || !c.group.visible) continue; const s = Math.sin(c.ry), k = Math.cos(c.ry), L = c.C.L, W = c.C.W, y = (c.y || 0) + 0.011; for (const n of [-0.2, 0.2]) one(i++, c.x + s * L * n, y, c.z + k * L * n, W * 1.95, L, 1.7 * outside, s, k); }
  if (extra && extra.more) i = extra.more(i, one, N);
  if (i || live) { mesh.count = i; mesh.visible = i > 0; const A = mesh.instanceMatrix; A.clearUpdateRanges(); if (hi > lo) A.addUpdateRange(lo * 16, (hi - lo) * 16); if (i > first) A.addUpdateRange(first * 16, (i - first) * 16); if (hi > lo || i > first) A.needsUpdate = true; live = i; } }
const FEET = ['lLegL', 'lLegR'];
export function forget() { if (mesh) { mesh.parent && mesh.parent.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); mesh = null; live = 0; } extra = null; first = 0; stale = false; }
