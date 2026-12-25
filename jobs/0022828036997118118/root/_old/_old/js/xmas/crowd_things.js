// WHAT THE CROWD HAVE IN THEIR HANDS (crowd.js): each made the once and drawn all together, however many of them there are. The middle of each is where the hand has it, stood up the way it's held:
// y along the thumb's side for what's held in a fist (a cue, a microphone), along the fingers for what's held flat (a phone, a card).
import * as THREE from 'three';
import { Item } from '../foods.js';
const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const G = (...L) => { const g = new THREE.Group(); for (const [geo, m, x = 0, y = 0, z = 0, rx = 0, rz = 0] of L) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); g.add(o); } return g; };
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const rag = () => { const g = new THREE.PlaneGeometry(0.17, 0.22, 12, 8).translate(0, -0.075, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.max(0, 0.035 - y) / 0.22; p.setXYZ(i, x * (0.32 + 0.6 * d), y, 0.016 * Math.sin(x * 75) * (0.7 + 0.5 * d) + 0.012 * Math.sin(y * 30)); } g.computeVertexNormals(); return g; };      // (a tea towel, bunched up where it's held)
const item = (k) => { const o = new Item(k).obj; o.scale.setScalar(1); return o; };
export const THINGS = {
  tea: () => item('coffee'), pint: () => item('pint'),
  phone: () => G([box(0.072, 0.146, 0.008), mat(0x1a1c22)], [new THREE.PlaneGeometry(0.066, 0.138), mat(0x20304a, { emissive: 0x7fb4e8, emissiveIntensity: 0.8 }), 0, 0, 0.0043]),
  mic: () => G([cyl(0.0125, 0.0105, 0.15), mat(0x22242a)], [new THREE.SphereGeometry(0.024, 14, 10), mat(0x9aa0a8), 0, 0.09, 0], [new THREE.TorusGeometry(0.0225, 0.003, 6, 14), mat(0xd8dade), 0, 0.083, 0, Math.PI / 2]),
  cue: () => { const o = G([cyl(0.0105, 0.0145, 0.6, 10), mat(0x3a2018), 0, -0.05, 0], [cyl(0.006, 0.0105, 0.85, 10), mat(0xd8b27a), 0, 0.675, 0]); return o; },      // (held 0.35 up from the butt end)
  dart: () => G([cyl(0.0035, 0.0035, 0.05, 8), mat(0xc9a24a)], [cyl(0.0006, 0.0018, 0.03, 6), mat(0xc8ccd2), 0, 0.04, 0], [cyl(0.0016, 0.0016, 0.05, 6), mat(0x30343c), 0, -0.05, 0], [box(0.026, 0.03, 0.0008), mat(0xc4262e), 0, -0.078, 0], [box(0.0008, 0.03, 0.026), mat(0xc4262e), 0, -0.078, 0]),
  cloth: () => G([rag(), mat(0xe9eef2, { side: THREE.DoubleSide })]), glass: () => G([cyl(0.036, 0.029, 0.13, 16), mat(0xdfeef2, { transparent: true, opacity: 0.42, depthWrite: false })], [cyl(0.029, 0.029, 0.012, 16), mat(0xe8f4f6, { transparent: true, opacity: 0.6, depthWrite: false }), 0, -0.058, 0]),
  dabber: () => G([cyl(0.011, 0.011, 0.085), mat(0xd62f7a)], [cyl(0.008, 0.008, 0.02), mat(0xffffff), 0, -0.05, 0]), ticket: () => G([box(0.105, 0.0012, 0.15), mat(0xf6e27a)]),
  domino: () => G([box(0.024, 0.048, 0.008), mat(0xf4efdf)], [box(0.022, 0.0014, 0.0004), mat(0x222222), 0, 0, 0.0043]), ball: () => G([new THREE.SphereGeometry(0.021, 14, 10), mat(0xf3c623)]),
};
// (everything of one, in the one shape for each thing it's made of: [shape, material])
export function piecesOf(kind) {
  const o = THINGS[kind](), L = new Map(), inv = new THREE.Matrix4(); o.updateMatrixWorld(true); inv.copy(o.matrixWorld).invert();
  o.traverse(m => { if (!m.isMesh || m.visible === false || !m.geometry.attributes.position) return; const M = Array.isArray(m.material) ? m.material[0] : m.material, g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); if (!L.has(M)) L.set(M, []); L.get(M).push(g); });
  return [...L].map(([m, gs]) => [gs.length > 1 ? join(gs) : gs[0], m]);
}
function join(L) { const g = new THREE.BufferGeometry(); for (const k in L[0].attributes) { if (!L.every(q => q.attributes[k])) continue; const n = L[0].attributes[k].itemSize, a = new Float32Array(L.reduce((s, q) => s + q.attributes[k].count * n, 0)); let o = 0; for (const q of L) { const b = q.attributes[k]; for (let i = 0; i < b.count; i++) for (let j = 0; j < n; j++) a[o++] = b.getComponent(i, j); } g.setAttribute(k, new THREE.BufferAttribute(a, n)); } return g; }
