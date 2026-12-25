// A PIECE OF THE ROOM THAT CAN MOVE. Most of a house is one big joined-up shape, which is why it's quick to draw. This finds the few triangles in it that are a toilet's lid,
// a letterbox's flap or a chair's seat (stand.js says which corners of the big shape a thing is), and makes a small copy of just those. Still, it costs nothing at all: the
// piece drawn is the one that's always been in the room. Moved, the room's own is squashed flat (three numbers a triangle, sent once) and the copy's drawn in its place, turned whole.
//   cutOut(mesh, from, to, back, boxes, at, parent, paint)   from, to: its thing's corners; back: from the world to the thing's own metres; boxes: where in it the piece is;
//                                                    at: what it turns about, in the world; slice: any triangle that's in a box, not only whole pieces. null if there's nothing there
//     .put(q, d)     turned by q and shifted by d   .stretch(f)   each corner moved by f(v), v from at (a curtain, a sheet of paper)
//     .out(yes)      in the copy's hands, or the room's own again
//     .park()        it's stopped somewhere else (a lid left up): the room's own is put where the copy's got to and drawn again, so it's back to costing nothing. False if it can't be
import * as THREE from 'three';
const _a = new THREE.Vector3(), no = () => {};
// (its full shape: from right across the park a headset has a lighter copy of it up, with the same corners and a list of its own. farcopy.js)
export const full = (m) => { const F = globalThis.XM && globalThis.XM.far, r = F && F.list && F.list.find(q => q.o === m); return r ? r.near : m.geometry; };
// (it can take a few thousandths of a second for a big thing, so it's done a bit at a time while you're walking up to it: cutting() stops for breath, cutOut() does the lot)
export function cutOut(...a) { const w = cutting(...a); let r = w.next(); while (!r.done) r = w.next(); return r.value; }
export function* cutting(m, from, to, back, boxes, at, parent, paint, slice = false) {
  const g = full(m), I = g.index; if (!I) return null; const ix = I.array, P = g.attributes.position, seek = (v) => { let a = 0, b = ix.length; while (a < b) { const c = (a + b) >> 1; if (ix[c] < v) a = c + 1; else b = c; } return a; }, a0 = seek(from), a1 = seek(to), e = 0.0012;
  // which of its corners are in one of the boxes, and only whole pieces of the model (one that's partly in is what this is fixed to)
  const n = to - from, inn = new Uint8Array(n), par = new Int32Array(n), root = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, key = new Map(), x0 = P.getX(from), y0 = P.getY(from), z0 = P.getZ(from);
  for (let i = 0; i < n; i++) { if (i % 256 === 255) yield; _a.fromBufferAttribute(P, from + i); const k = ((Math.round((_a.x - x0) * 8000) + 65536) * 131072 + Math.round((_a.y - y0) * 8000) + 65536) * 131072 + Math.round((_a.z - z0) * 8000) + 65536, had = key.get(k); if (had === undefined) { key.set(k, i); par[i] = i; } else par[i] = had; _a.applyMatrix4(back); for (const b of boxes) if (_a.x >= b[0] - e && _a.y >= b[1] - e && _a.z >= b[2] - e && _a.x <= b[3] + e && _a.y <= b[4] + e && _a.z <= b[5] + e) { inn[i] = 1; break; } }
  for (let i = a0; i + 2 < a1; i += 3) { if ((i - a0) % 1536 === 1533) yield; const a = root(ix[i] - from); par[root(ix[i + 1] - from)] = a; par[root(ix[i + 2] - from)] = root(a); }
  const bad = new Set(), tri = []; if (!slice) for (let i = a0; i < a1; i++) { if ((i - a0) % 1536 === 1535) yield; if (!inn[ix[i] - from]) bad.add(root(ix[i] - from)); } for (let i = a0; i + 2 < a1; i += 3) { if ((i - a0) % 1536 === 1533) yield; if (slice ? inn[ix[i] - from] && inn[ix[i + 1] - from] && inn[ix[i + 2] - from] : !bad.has(root(ix[i] - from))) tri.push(i); } if (!tri.length) return null;
  yield; const id = new Uint16Array(tri.length * 3), had = new Map(), list = []; tri.forEach((t, k) => { for (let j = 0; j < 3; j++) { const v = ix[t + j]; let q = had.get(v); if (q === undefined) { had.set(v, q = list.length); list.push(v); } id[k * 3 + j] = q; } });
  const q = new THREE.BufferGeometry(); for (const k in g.attributes) { const A = g.attributes[k]; if (A.isInterleavedBufferAttribute) return null; const s = A.itemSize, a = new A.array.constructor(list.length * s); yield; list.forEach((v, i) => { for (let j = 0; j < s; j++) a[i * s + j] = A.array[v * s + j]; }); q.setAttribute(k, new THREE.BufferAttribute(a, s, A.normalized)); }
  yield; q.setIndex(new THREE.BufferAttribute(id, 1)); q.translate(-at.x, -at.y, -at.z); q.computeBoundingSphere(); const PA = q.attributes.position; let p0 = null;
  const o = new THREE.Mesh(q, m.material), over = new THREE.Mesh(q, paint || m.material); for (const w of [o, over]) { w.visible = false; w.raycast = no; w.userData.live = w.userData.details = true; w.matrixAutoUpdate = false; w.position.copy(at); parent.add(w); w.updateMatrix(); w.updateMatrixWorld(true); } o.name = 'something moved'; o.receiveShadow = m.receiveShadow; over.renderOrder = 3; over.userData.reach = true;
  const lo = tri[0], N = tri[tri.length - 1] + 3 - lo, keep = tri.map(t => [ix[t], ix[t + 1], ix[t + 2]]); let away = false, parked = false, was = null, v0 = 1e9, v1 = 0; for (const v of list) { v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const G = g.attributes.normal, sent = () => { for (const A of [P, G]) if (A) { A.addUpdateRange(v0 * A.itemSize, (v1 - v0 + 1) * A.itemSize); A.needsUpdate = true; } }, back0 = () => { if (!parked) return; parked = false; list.forEach((v, i) => { P.setXYZ(v, was[i * 6], was[i * 6 + 1], was[i * 6 + 2]); if (G) G.setXYZ(v, was[i * 6 + 3], was[i * 6 + 4], was[i * 6 + 5]); }); sent(); };
  return { mesh: o, over, tris: tri.length,
    put(r, d) { for (const w of [o, over]) { w.quaternion.copy(r); w.position.copy(at); if (d) w.position.add(d); w.updateMatrix(); w.matrixWorld.multiplyMatrices(parent.matrixWorld, w.matrix); } },
    stretch(f) { if (!p0) p0 = PA.array.slice(); for (let i = 0; i < PA.count; i++) { f(_a.fromArray(p0, i * 3)); _a.toArray(PA.array, i * 3); } PA.needsUpdate = true; q.boundingSphere.radius = 9; q.computeBoundingSphere(); },
    park() {
      if (slice || !away) return false; const QA = q.attributes.normal; if (!was) { was = new Float32Array(list.length * 6); list.forEach((v, i) => { was[i * 6] = P.getX(v); was[i * 6 + 1] = P.getY(v); was[i * 6 + 2] = P.getZ(v); if (G) { was[i * 6 + 3] = G.getX(v); was[i * 6 + 4] = G.getY(v); was[i * 6 + 5] = G.getZ(v); } }); }
      list.forEach((v, i) => { _a.fromBufferAttribute(PA, i).applyMatrix4(o.matrix); P.setXYZ(v, _a.x, _a.y, _a.z); if (G) { _a.fromBufferAttribute(QA, i).applyQuaternion(o.quaternion); G.setXYZ(v, _a.x, _a.y, _a.z); } }); parked = true; sent(); this.out(false, true); return true; },
    out(yes, stay = false) { if (!yes && !stay) back0(); if (away === yes) return; away = yes; const cur = I.array; tri.forEach((t, k) => { const c = keep[k]; cur[t] = c[0]; cur[t + 1] = yes ? c[0] : c[1]; cur[t + 2] = yes ? c[0] : c[2]; }); I.addUpdateRange(lo, N); I.needsUpdate = true; o.visible = yes; },
    get away() { return away; }, light(on) { over.visible = on; }, dispose() { this.out(false); o.removeFromParent(); over.removeFromParent(); q.dispose(); } };
}

// the same for a piece of the painted details (lot.js Still): its corners are all in a row, so there's nothing to look for
export function cutRun(m, p, at, parent, paint) {
  const g = m.geometry, P = g.attributes.position, G = g.attributes.normal, q = new THREE.BufferGeometry(), a0 = p.from * 3, l = p.n * 3; for (const k in g.attributes) { const A = g.attributes[k], s = A.itemSize; q.setAttribute(k, new THREE.BufferAttribute(A.array.slice(p.from * s, (p.from + p.n) * s), s, A.normalized)); }
  const p0 = q.attributes.position.array.slice(), n0 = q.attributes.normal.array.slice(); q.translate(-at.x, -at.y, -at.z); q.computeBoundingSphere(); const Q = q.attributes.position, QN = q.attributes.normal;
  const o = new THREE.Mesh(q, m.material), over = new THREE.Mesh(q, paint || m.material); for (const w of [o, over]) { w.visible = false; w.raycast = no; w.userData.live = w.userData.details = true; w.matrixAutoUpdate = false; w.position.copy(at); parent.add(w); w.updateMatrix(); w.updateMatrixWorld(true); } o.name = 'something moved'; o.receiveShadow = m.receiveShadow; over.renderOrder = 3; over.userData.reach = true;
  let away = false, parked = false; const send = (...L) => { for (const A of L) { A.addUpdateRange(a0, l); A.needsUpdate = true; } }, flat = () => { const x = P.array[a0], y = P.array[a0 + 1], z = P.array[a0 + 2]; for (let i = a0; i < a0 + l; i += 3) { P.array[i] = x; P.array[i + 1] = y; P.array[i + 2] = z; } };
  return { mesh: o, over, tris: p.n / 3,
    put(r, d) { for (const w of [o, over]) { w.quaternion.copy(r); w.position.copy(at); if (d) w.position.add(d); w.updateMatrix(); w.matrixWorld.multiplyMatrices(parent.matrixWorld, w.matrix); } },
    stretch() {},
    park() { if (!away) return false; for (let i = 0; i < p.n; i++) { _a.fromBufferAttribute(Q, i).applyMatrix4(o.matrix).toArray(P.array, a0 + i * 3); _a.fromBufferAttribute(QN, i).applyQuaternion(o.quaternion).toArray(G.array, a0 + i * 3); } away = false; parked = true; o.visible = false; send(P, G); return true; },
    out(yes) { if (away === yes && !(parked && !yes)) return; away = yes; o.visible = yes; if (yes) { flat(); send(P); } else { P.array.set(p0, a0); G.array.set(n0, a0); send(P, G); } parked = false; },
    get away() { return away; }, light(yes) { over.visible = yes; }, dispose() { if (away || parked) this.out(false); for (const w of [o, over]) w.removeFromParent(); q.dispose(); } }; }
