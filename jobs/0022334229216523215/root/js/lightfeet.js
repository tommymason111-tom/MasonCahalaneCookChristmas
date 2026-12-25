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
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), f = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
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
export function one(i, x, y, z, w, l, dark, fx = 0, fz = 1, cw = 0, cl = 0) { X.set(fz * w, 0, -fx * w); Y.set(cw, dark, cl); Z.set(fx * l, 0, fz * l); m.makeBasis(X, Y, Z); m.setPosition(x, y, z); mesh.setMatrixAt(i, m); }
// one person's: a shoe each and the wide one
export function person(c, i, floorAt, amount, up0 = 0) { const r = c.rag; if (!r || !r.ready || i > N - 3 || !shown(r.group)) return i; const k = r.height / 1.7, b = r.parts.pelvis.body.position, fy = (floorAt ? floorAt(b.x, b.z) || 0 : 0) + up0;
    for (const n of FEET) { const p = r.parts[n]; if (!p) continue; const d = p.def, o = p.body.position, Q = p.body.quaternion; q.set(Q.x, Q.y, Q.z, Q.w); v.copy(d.b).sub(d.center).applyQuaternion(q); f.set(0, 0, 1).applyQuaternion(q); const up = o.y + v.y - 0.075 * k - fy; if (up > 0.4 || up < -0.3) continue; const h = Math.hypot(f.x, f.z); if (h < 0.05) { f.set(0, 0, 1); } else { f.x /= h; f.z /= h; } const t = Math.max(0, up), g = 1 + t * 2.4, dark = DEEP * amount * Math.max(0, 1 - t / 0.4) ** 2; if (dark < 0.02) continue; one(i++, o.x + v.x + f.x * 0.055 * k, fy + 0.0045 + 0.0004 * (i % 5), o.z + v.z + f.z * 0.055 * k, 0.27 * g * k, 0.46 * g * k, dark, f.x, f.z); }
    const t = Math.max(0, b.y - fy); if (t < 1.6 * k) one(i++, b.x, fy + 0.003, b.z, 1.15 * k, 1.15 * k, WIDE * amount * Math.min(1, 1.25 - t / (1.6 * k))); return i; }
export function update(scene, people, floorAt, amount, cars = null, outside = 0) { if (!mesh) { if (!amount && !outside) return; make(scene); } if (stale) { stale = false; first = extra ? extra.put(one) : 0; lo = 0; hi = first; } let i = first; const up0 = outside > 0 ? 0.006 : 0;      // (the lawns and the paving lie a few millimetres up)
  if (amount > 0) for (const c of people) i = person(c, i, floorAt, amount, up0);
  // (a car: two along it, dark enough to run together into one with soft edges)
  if (cars && outside > 0) for (const c of cars) { if (i > N - 2) break; if (c.air || !c.group.visible) continue; const s = Math.sin(c.ry), k = Math.cos(c.ry), L = c.C.L, W = c.C.W, y = (c.y || 0) + 0.011; for (const n of [-0.2, 0.2]) one(i++, c.x + s * L * n, y, c.z + k * L * n, W * 1.95, L, 1.7 * outside, s, k); }
  if (extra && extra.more) i = extra.more(i, one, N);
  if (i || live) { mesh.count = i; mesh.visible = i > 0; const A = mesh.instanceMatrix; A.clearUpdateRanges(); if (hi > lo) A.addUpdateRange(lo * 16, (hi - lo) * 16); if (i > first) A.addUpdateRange(first * 16, (i - first) * 16); if (hi > lo || i > first) A.needsUpdate = true; live = i; } }
const FEET = ['lLegL', 'lLegR'];
export function forget() { if (mesh) { mesh.parent && mesh.parent.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); mesh = null; live = 0; } extra = null; first = 0; stale = false; }
