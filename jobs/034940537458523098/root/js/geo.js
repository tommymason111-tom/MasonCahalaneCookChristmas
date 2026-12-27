// Geometry helpers. Lots of coloured primitives get merged into ONE mesh with
// vertex colours — that keeps draw calls tiny, which is what keeps the Quest at 72fps.
import * as THREE from 'three';
import './sunside.js'; import './quicksums.js';      // (quicksums: three.js's own sums, straight on the lists)
import { mark as twinMark } from './levels/twin.js';
import { mergeGeometries, mergeAttributes } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

// THE WIND (wind.js): anything made with part() inside windy({ sway, flutter, base, h }, () => { ... }) is a bit of plant:
// kit.js merges those on their own, with each vertex weighted by its height above the plant's base, and they move in the
// breeze. Trunks, pots and planters are made outside it, so they stay put.
export const WIND_TAG = { cur: null };
export function windy(tag, fn) { const prev = WIND_TAG.cur; WIND_TAG.cur = tag; try { return fn(); } finally { WIND_TAG.cur = prev; } }

// Prepare a primitive: transform it, paint it one colour, strip UVs.
// (LOOK: while a house is being built, finish.js puts in what each shape's made of, and rounds its edges)
export const LOOK = { cur: null, shape: null, wall: false, force: null };
const __w = globalThis.__w || (globalThis.__w = { d: 0, L: {}, in: {}, stack: [], add(n, t) { const v = performance.now() - t, q = this.L[n] || (this.L[n] = [0, 0, 0, 0]); q[0] += v; q[1]++; if (this.d) { q[2] += v; q[3]++; } } });
export function part(...a) { const t = performance.now(), r = part0(...a); __w.add('part', t); return r; }
function part0(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  if (LOOK.shape) geo = LOOK.shape(geo, color, pos);
  _m.compose(_p.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...scl));
  let g = fastPart(geo, _m);      // (FASTER LOADING: the plain case straight on the arrays, the very same sums)
  if (!g) { g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.applyMatrix4(_m); }
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  if (!WIND_TAG.cur) twinMark(g, geo);      // (a moulding, or a box with soft edges: twin.js)
  if (WIND_TAG.cur) g.userData.wind = WIND_TAG.cur; else if (LOOK.cur) LOOK.cur(g, color, geo, rot, pos);
  return g;
}

// (moved along: just its points. What it's made of is in the length of its normals (finish.js), and three's own translate() makes those all 1 again)
export function shift(g, x, y, z) { const p = g.attributes.position, a = p.array; if (p.isInterleavedBufferAttribute || p.itemSize !== 3) return g.translate(x, y, z); for (let i = 0; i < a.length; i += 3) { a[i] += x; a[i + 1] += y; a[i + 2] += z; } p.needsUpdate = true; if (g.boundingBox) g.computeBoundingBox(); if (g.boundingSphere) g.computeBoundingSphere(); return g; }

// (a primitive with just its points, normals and texture positions, the usual: unrolled from its triangle list and moved
// into place directly on the number arrays, exactly as toNonIndexed() then applyMatrix4() would, without the texture
// positions that part() throws away anyway. Anything else goes the long way round)
const _nm = new THREE.Matrix3();
function fastPart(geo, m) {
  const A = geo.attributes, P = A.position, N = A.normal;
  if (!P || P.isInterleavedBufferAttribute || P.itemSize !== 3 || P.normalized || (N && (N.isInterleavedBufferAttribute || N.itemSize !== 3 || N.normalized))) return null;
  for (const k in A) if (k !== 'position' && k !== 'normal' && k !== 'uv') return null;
  if (Object.keys(geo.morphAttributes).length || geo.groups.length > 1 && !geo.index) return null;
  const ix = geo.index ? geo.index.array : null, n = ix ? ix.length : P.count, ps = P.array, ns = N ? N.array : null;
  const po = new Float32Array(n * 3), no = ns ? new Float32Array(n * 3) : null, e = m.elements, f = _nm.getNormalMatrix(m).elements;
  for (let i = 0; i < n; i++) { const v = ix ? ix[i] : i, o = i * 3, s = v * 3;
    const x = ps[s], y = ps[s + 1], z = ps[s + 2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
    po[o] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; po[o + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; po[o + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
    if (no) { const a = ns[s], b = ns[s + 1], c = ns[s + 2];
      let X = f[0] * a + f[3] * b + f[6] * c, Y = f[1] * a + f[4] * b + f[7] * c, Z = f[2] * a + f[5] * b + f[8] * c; const k = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1);
      no[o] = X * k; no[o + 1] = Y * k; no[o + 2] = Z * k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(po, 3)); if (no) g.setAttribute('normal', new THREE.BufferAttribute(no, 3));
  if (geo.index) for (const gr of geo.groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
  else { for (const gr of geo.groups) g.addGroup(gr.start, gr.count, gr.materialIndex); }
  g.userData = { ...geo.userData }; g.name = geo.name;
  return g;
}

// (three's own mergeGeometries, the same to the last number, a list of numbers at a time (pace.js slowly()): a room's worth in one go held up the headset's hallway. What's out of the ordinary is left to three's)
export function* joined(list) { const a = list[0], names = Object.keys(a.attributes), ix = !!a.index, plain = (g) => !!g.index === ix && !(ix && g.index.isInterleavedBufferAttribute) && !Object.keys(g.morphAttributes).length && Object.keys(g.attributes).length === names.length && names.every(k => g.attributes[k]);
  if (!list.every(plain)) return mergeGeometries(list, false); const g = new THREE.BufferGeometry(); yield;
  if (ix) { let n = 0, from = 0, top = 0, o = 0; for (const q of list) n += q.index.count; const I = new Uint32Array(n); for (const q of list) { const A = q.index.array; for (let j = 0; j < A.length; j++) { const v = A[j] + from; I[o++] = v; if (v > top) top = v; } from += q.attributes.position.count; yield; } g.setIndex(new THREE.BufferAttribute(top >= 65535 ? I : new Uint16Array(I), 1)); }
  for (const k of names) { yield; const m = mergeAttributes(list.map(q => q.attributes[k])); if (!m) return null; g.setAttribute(k, m); } return g; }
export function* mergeBit(parts) { const g = yield* joined(parts); parts.forEach(p => p.dispose()); yield; g.computeBoundingSphere(); return g; }
export function merge(parts) {
  const g = mergeGeometries(parts, false);
  parts.forEach(p => p.dispose());
  g.computeBoundingSphere();
  return g;
}

// Shared vertex-coloured materials.
export const vcLambert = new THREE.MeshLambertMaterial({ vertexColors: true });
export const vcPhong = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: 0x333333 });

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, seg = 16) => new THREE.CylinderGeometry(rt, rb, h, seg);
export const sph = (r, ws = 12, hs = 8) => new THREE.SphereGeometry(r, ws, hs);
