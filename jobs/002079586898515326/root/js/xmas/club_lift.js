// TAKING ONE THING OUT OF THE CLUBHOUSE'S SHAPES, so it can move. The room's drawn as about ten big shapes (levels/clubin.js), with every chair, plant and picture in them,
// so nothing in it's a thing by itself. This finds the bits of a shape that are inside a box (a chair's seat, legs and back), leaves them out of the big shape, and gives you the
// same bits as a thing of their own, with the same light on them. When it's still again it goes back in, wherever it's ended up: at rest the room costs exactly what it always did.
//
//   const it = lift.find('south', { x, z, yaw, w, a, b, y0, y1 })    what's wholly inside a turned box: w to each side, from a behind it to b in front of it, y0 up to y1
//        or lift.find('end', { lo: [x, y, z], hi: [x, y, z] })       ...or a straight one. (hue: [r, g, b] as well: only what's just that colour in it, a tree's red bulbs.) (The building's own metres. null: there's nothing there)
//   it.up()              out of the room and into it.mesh (in club.group). Until it's moved it looks as it did
//   it.set(m)            m: how it's moved from where it's drawn (a Matrix4 in the building's metres)
//   it.down()            back in the room as it stands now. it.home() puts it back where the clubhouse was built with it
//   it.hide(on)          simply not there (or there again)
//   lift.dispose()       everything home
import * as THREE from 'three';
import { step } from '../pace.js';

const _n = new THREE.Matrix3(), ONE = new THREE.Matrix4(), _b = new THREE.Box3();

// the triangles of a shape whose joined-up pieces are all inside the box (only what's near the box is looked at)
function inside(geo, F) {
  const P = geo.attributes.position.array, ix = geo.index.array, touch = [], par = new Map(), id = new Map(), key = (v) => { v *= 3; return Math.round(P[v] * 4000) * 73856093 ^ Math.round(P[v + 1] * 4000) * 19349663 ^ Math.round(P[v + 2] * 4000) * 83492791; };
  const find = (a) => { let b = par.get(a); while (b !== par.get(b)) { par.set(b, par.get(par.get(b))); b = par.get(b); } return b; }, node = (v) => { let k = id.get(v); if (k === undefined) { k = key(v); id.set(v, k); if (!par.has(k)) par.set(k, k); } return k; };
  for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], c = ix[i + 2]; if (a === b) continue; const n = F[a] + F[b] + F[c]; if (n) touch.push(i, n); }
  for (let q = 0; q < touch.length; q += 2) { const i = touch[q], a = find(node(ix[i])); for (let j = 1; j < 3; j++) { const b = find(node(ix[i + j])), c = find(a); if (b !== c) par.set(b, c); } }
  const bad = new Set(), out = []; for (let q = 0; q < touch.length; q += 2) if (touch[q + 1] < 3) bad.add(find(node(ix[touch[q]]))); for (let q = 0; q < touch.length; q += 2) if (!bad.has(find(node(ix[touch[q]])))) out.push(touch[q]);
  return out;
}
// which of its corners are in the box (1 or 0 each), all gone through once, in one plain loop: a corner's in half a dozen triangles, and asking for each was most of the time it took
let IN = new Uint8Array(0);
function corners(geo, B) {
  const P = geo.attributes.position.array, n = P.length / 3, hue = B.hue ? geo.attributes.tint.array : null; if (IN.length < n) IN = new Uint8Array(n); const F = IN;
  if (B.lo) { const x0 = B.lo[0], y0 = B.lo[1], z0 = B.lo[2], x1 = B.hi[0], y1 = B.hi[1], z1 = B.hi[2]; for (let v = 0, k = 0; v < n; v++, k += 3) { const x = P[k], y = P[k + 1], z = P[k + 2]; F[v] = x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1 ? 1 : 0; } }
  else { const c = Math.cos(B.yaw), s = Math.sin(B.yaw), X = B.x, Z = B.z, W = B.w, a = B.a, b = B.b, y0 = B.y0, y1 = B.y1; for (let v = 0, k = 0; v < n; v++, k += 3) { const y = P[k + 1], x = P[k] - X, z = P[k + 2] - Z, u = x * c - z * s, w = x * s + z * c; F[v] = y >= y0 && y <= y1 && u <= W && u >= -W && w >= a && w <= b ? 1 : 0; } }
  if (hue) { const h0 = B.hue[0], h1 = B.hue[1], h2 = B.hue[2]; for (let v = 0; v < n; v++) if (F[v] && (hue[v * 4] !== h0 || hue[v * 4 + 1] !== h1 || hue[v * 4 + 2] !== h2)) F[v] = 0; }
  return F;
}

// a shape's points and which way they face, moved by M (and K, for the way they face), into the big shape; lo and hi: the box round them
function put(S, P, N, M, K, lo, hi) {
  const V = S.v, p = S.p, n = S.n, L = V.length, m0 = M[0], m1 = M[1], m2 = M[2], m4 = M[4], m5 = M[5], m6 = M[6], m8 = M[8], m9 = M[9], m10 = M[10], m12 = M[12], m13 = M[13], m14 = M[14], k0 = K[0], k1 = K[1], k2 = K[2], k3 = K[3], k4 = K[4], k5 = K[5], k6 = K[6], k7 = K[7], k8 = K[8]; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < L; i++) { const v = V[i] * 3, w = V[i] * 4, a = p[i * 3], b = p[i * 3 + 1], c = p[i * 3 + 2], x = m0 * a + m4 * b + m8 * c + m12, y = m1 * a + m5 * b + m9 * c + m13, z = m2 * a + m6 * b + m10 * c + m14; P[v] = x; P[v + 1] = y; P[v + 2] = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
    const d = n[i * 4], e = n[i * 4 + 1], f = n[i * 4 + 2], q = k0 * d + k3 * e + k6 * f, r = k1 * d + k4 * e + k7 * f, s = k2 * d + k5 * e + k8 * f, l = 1 / (Math.sqrt(q * q + r * r + s * s) || 1); N[w] = q * l * 127; N[w + 1] = r * l * 127; N[w + 2] = s * l * 127; }
  if (L) { lo.set(x0, y0, z0); hi.set(x1, y1, z1); }
}

class Part {
  constructor(L, key, sides) { this.L = L; this.key = key; this.sides = sides; this.out = false; this.hid = false; this.mesh = null; this.m = new THREE.Matrix4(); this.moved = false; }
  // (left out of the big shape: its triangles are squashed to nothing, where they are, so nothing else has to move up)
  gone(on) { for (const S of this.sides) { const ix = S.geo.index, A = ix.array, T = S.tri; for (let q = 0; q < T.length; q++) { const i = T[q]; if (on) A[i] = A[i + 1] = A[i + 2] = 0; else { A[i] = S.was[q * 3]; A[i + 1] = S.was[q * 3 + 1]; A[i + 2] = S.was[q * 3 + 2]; } } for (const [a, n] of S.runs) ix.addUpdateRange(a, n); ix.needsUpdate = true; } }
  make() {
    const S = this.sides[0], from = S.geo.attributes, g = new THREE.BufferGeometry(), n = S.v.length; for (const [k, a] of Object.entries(from)) { const w = a.itemSize, to = new a.array.constructor(n * w), src = k === 'position' ? S.p : k === 'normal' ? S.n : null; if (src) to.set(src); else for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) to[i * w + j] = a.array[S.v[i] * w + j]; g.setAttribute(k, new THREE.BufferAttribute(to, w, a.normalized)); }
    g.setIndex(new THREE.BufferAttribute(S.own, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true; const m = this.mesh = new THREE.Mesh(g, S.mesh.material); m.name = 'clubhouse: ' + this.key + ', out'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.visible = false; this.L.club.group.add(m); return m;
  }
  up() { if (this.out) return this; if (!this.hid) this.gone(true); this.hid = false; this.out = true; const m = this.mesh || this.make(); m.matrix.copy(this.m); m.visible = true; m.updateMatrixWorld(true); return this; }
  set(m) { this.m.copy(m); this.moved = true; if (this.mesh) { this.mesh.matrix.copy(m); this.mesh.updateMatrixWorld(true); } }
  // (each point where it is now, in the big shape and in the simpler one that's drawn from across the room)
  // (in plain sums: a chair's a couple of thousand of them, and there may be six chairs to put back)
  write() { const M = this.m.elements, K = _n.getNormalMatrix(this.m).elements; for (const S of this.sides) { const P = S.geo.attributes.position, N = S.geo.attributes.normal; let lo = 1e9, hi = 0; _b.makeEmpty(); put(S, P.array, N.array, M, K, _b.min, _b.max); for (let i = 0; i < S.v.length; i++) { const v = S.v[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    P.addUpdateRange(lo * 3, (hi - lo + 1) * 3); N.addUpdateRange(lo * 4, (hi - lo + 1) * 4); P.needsUpdate = N.needsUpdate = true; S.geo.boundingBox.union(_b); S.geo.boundingBox.getBoundingSphere(S.geo.boundingSphere); } }
  down() { if (!this.out && !this.hid) return; if (this.moved) this.write(); this.gone(false); this.out = this.hid = this.moved = false; if (this.mesh) this.mesh.visible = false; }
  home() { this.m.copy(ONE); this.moved = true; if (!this.out && !this.hid) { this.write(); this.moved = false; } else this.down(); }
  hide(on = true) { if (on === this.hid) return; if (on) { if (this.out) { this.out = false; this.mesh.visible = false; } else this.gone(true); this.hid = true; } else { this.gone(false); this.hid = false; } }
  dispose() { if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh = null; } }
}

export class Lift {
  constructor(club) { this.club = club; this.parts = []; this.gen = club.gen; }
  get ok() { return this.club.state === 'here' && this.club.gen === this.gen; }      // (the room's been let go of, or fetched again since: these bits aren't in it)
  find(names, B) { const G = this.finding(names, B); for (;;) { const r = G.next(); if (r.done) return r.value; } }
  // (the same with a breather between one shape and the next: some of them have sixty thousand corners. null if the room's gone meanwhile)
  async finds(names, B) { const G = this.finding(names, B); for (;;) { const r = G.next(); if (r.done) return r.value; await step(); if (!this.ok) return null; } }
  *finding(names, B) {
    const sides = []; for (const name of [].concat(names)) for (const q of this.club.pieces) for (const m of [q.near, q.far]) { if (!m || !m.name.startsWith('clubhouse: ' + name + ',')) continue; yield; const geo = m.geometry, tri = inside(geo, corners(geo, B)); if (!tri.length) continue;
      const A = geo.index.array, was = new Uint16Array(tri.length * 3), own = new Uint16Array(tri.length * 3), at = new Map(), v = [], runs = []; tri.forEach((i, q) => { for (let j = 0; j < 3; j++) { const k = A[i + j]; was[q * 3 + j] = k; let o = at.get(k); if (o === undefined) { o = v.length; at.set(k, o); v.push(k); } own[q * 3 + j] = o; } const r = runs[runs.length - 1]; if (r && r[0] + r[1] === i) r[1] += 3; else runs.push([i, 3]); });
      const P = geo.attributes.position.array, N = geo.attributes.normal.array, p = new Float32Array(v.length * 3), n = new Int8Array(v.length * 4); v.forEach((k, i) => { for (let j = 0; j < 3; j++) { p[i * 3 + j] = P[k * 3 + j]; n[i * 4 + j] = N[k * 4 + j]; } }); while (runs.length > 12) { let b = 1, g = 1e9; for (let i = 1; i < runs.length; i++) { const d = runs[i][0] - runs[i - 1][0] - runs[i - 1][1]; if (d < g) { g = d; b = i; } } runs[b - 1][1] = runs[b][0] + runs[b][1] - runs[b - 1][0]; runs.splice(b, 1); }      // (sent to the chip in a dozen goes at the most)
      sides.push({ mesh: m, geo, tri, was, own, v, p, n, runs, near: m === q.near }); }
    if (!sides.length) return null; sides.sort((a, b) => b.near - a.near); const it = new Part(this, [].concat(names)[0], sides); this.parts.push(it); return it;
  }
  dispose() { const ok = this.ok; for (const it of this.parts) { if (ok && (it.out || it.hid || !it.m.equals(ONE))) { try { it.home(); } catch (e) { console.warn('clubhouse, putting back', e); } } it.dispose(); } this.parts.length = 0; }
}
