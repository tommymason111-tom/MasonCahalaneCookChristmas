// THE CLATTERJACKS' SHAPES (foe.js): every part of all three kinds, near, middling and far, in one lot, and the pictures on them.
//   s = await shape()       { geo, map, nrm, orm, at(kind, part, lod) { start, count }, hit(kind, part) { P, I (triangles, for the laser), box, hull } }
import * as THREE from 'three';
import { KINDS } from './foe_rig.js';

const DIRS = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) if (Math.abs(x) + Math.abs(y) + Math.abs(z) !== 2) DIRS.push([x, y, z]);
const dot1 = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; };
// L: { kind: [part: [lod: { P, N, U, C, I }]] }
export function join(L) {
  let nv = 0, ni = 0; const each = (f) => { for (const k in L) L[k].forEach((p, i) => p.forEach((g, l) => f(g, k, i, l))); }; each(g => { nv += g.P.length / 3; ni += g.I.length; });
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), U = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), at = {}, hit = {}; let v = 0, i = 0;
  each((g, k, p, l) => { const n = g.P.length / 3; P.set(g.P, v * 3); U.set(g.U, v * 2); C.set(g.C, v * 4); for (let q = 0; q < n; q++) for (let c = 0; c < 3; c++) N[(v + q) * 4 + c] = g.N instanceof Int8Array ? g.N[q * 3 + c] : Math.round(g.N[q * 3 + c] * 127); for (let q = 0; q < g.I.length; q++) I[i + q] = g.I[q] + v; ((at[k] = at[k] || [])[p] = at[k][p] || [])[l] = { start: i, count: g.I.length };
    if (l === L[k][p].length - 1) { const box = [9, 9, 9, -9, -9, -9]; for (let q = 0; q < n * 3; q++) { const c = q % 3; box[c] = Math.min(box[c], g.P[q]); box[c + 3] = Math.max(box[c + 3], g.P[q]); } const hull = []; for (const d of DIRS) { let b = -1e9, at = 0; for (let q = 0; q < n; q++) { const s = g.P[q * 3] * d[0] + g.P[q * 3 + 1] * d[1] + g.P[q * 3 + 2] * d[2]; if (s > b) { b = s; at = q; } } hull.push(g.P[at * 3], g.P[at * 3 + 1], g.P[at * 3 + 2]); } (hit[k] = hit[k] || [])[p] = { P: Float32Array.from(g.P), I: Uint16Array.from(g.I), box, hull: Float32Array.from(hull) }; }
    v += n; i += g.I.length; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  return { geo, bytes: I.BYTES_PER_ELEMENT, at: (k, p, l) => { const a = at[k][p]; return a[Math.min(l, a.length - 1)]; }, hit: (k, p) => hit[k][p], verts: nv }; }

// (plain boxes, one to a part)
function boxes() { const L = {}; for (const k in KINDS) L[k] = KINDS[k].parts.map((p) => { const [a, b, c, d, e, f] = p.box, g = new THREE.BoxGeometry(d - a, e - b, f - c).translate((a + d) / 2, (b + e) / 2, (c + f) / 2), n = g.attributes.position.count, C = new Uint8Array(n * 4), hue = p.id === 'head' ? [150, 60, 40] : /hand|foot/.test(p.id) ? [60, 60, 66] : [110, 112, 118]; for (let i = 0; i < n; i++) C.set([...hue, 255], i * 4); return [{ P: g.attributes.position.array, N: g.attributes.normal.array, U: g.attributes.uv.array, C, I: g.index.array }]; }); return L; }

export async function shape() { const s = join(boxes()); s.map = dot1(200, 200, 200); s.map.colorSpace = THREE.SRGBColorSpace; s.nrm = dot1(128, 128, 255); s.orm = dot1(0, 110, 200); s.dispose = () => { s.geo.dispose(); for (const t of [s.map, s.nrm, s.orm]) t.dispose(); }; return s; }
