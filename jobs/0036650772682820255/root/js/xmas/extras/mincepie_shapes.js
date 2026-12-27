// THE TINY MINCE PIE's bits and pieces (mincepie.js): the plate, the note folded beside it, the glint over the pie, the golden dust that comes with changing size, and what's been lost under the sofa
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as things from '../../things.js';

const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const PLATE = { r: 0.08, top: 0.0095, k: 0.8 };      // (how wide, how high the pie sits on it, how much smaller than the one the pudding's on)
export function plate() { const p = things.has('xd-xmas-plate') && things.build('xd-xmas-plate', { k: PLATE.k }); if (p) return p; const g = new THREE.LatheGeometry([[0, 0.003], [0.045, 0.003], [0.05, 0], [0.08, 0.012], [0.079, 0.013], [0.055, 0.0095], [0, 0.0095]].map(q => new THREE.Vector2(...q)), 40); return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xf6f4ee, side: THREE.DoubleSide })); }

// a card folded in half and stood up like a little tent, so it can be read from either side
export function note() {
  const c = canvas(512, 336, (g, W, H) => { g.fillStyle = '#fffdf3'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c8102e'; g.lineWidth = 9; g.strokeRect(15, 15, W - 30, H - 30); g.lineWidth = 3; g.strokeRect(27, 27, W - 54, H - 54);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c8102e'; g.save(); g.translate(W / 2, H * 0.40); g.rotate(-0.035); g.font = '700 104px "Mountains of Christmas", Georgia, serif'; const w = g.measureText("DON'T EAT!").width, k = Math.min(1, (W - 84) / w); g.scale(k, k); g.fillText("DON'T EAT!", 0, 0); g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(-w * 0.46, 58); g.quadraticCurveTo(-w * 0.1, 48, w * 0.46, 56); g.stroke(); g.restore();
    g.fillStyle = '#2a2320'; g.font = '500 44px Fredoka, "Trebuchet MS", sans-serif'; g.fillText('(yes, that means you)', W / 2, H * 0.76); });
  const w = 0.105, h = 0.069, a = 0.36, side = (s) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); g.rotateX(-a); if (s) g.rotateY(Math.PI); const d = Math.sin(a) * h * (s ? -1 : 1); g.translate(0, 0, d); return g; }, G = mergeGeometries([side(0), side(1)]), m = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ map: tex(c), side: THREE.DoubleSide }));
  m.name = 'the note'; return m; }

// a four-pointed glint
const star = () => tex(canvas(64, 64, (g) => { g.translate(32, 32); const r = g.createRadialGradient(0, 0, 0, 0, 0, 30); r.addColorStop(0, 'rgba(255,250,225,1)'); r.addColorStop(0.16, 'rgba(255,226,140,0.75)'); r.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = r; for (let i = 0; i < 2; i++) { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? 4.5 : 31; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); } }));
export const DUST = 44;
export function dust() {
  const map = star(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const mat = (o) => ({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, ...o }), p = new THREE.Points(g, new THREE.PointsMaterial(mat({ size: 0.02, sizeAttenuation: true }))); p.frustumCulled = false; p.visible = false; p.name = 'pie dust';
  const glint = new THREE.Sprite(new THREE.SpriteMaterial(mat({ opacity: 0 }))); glint.scale.setScalar(0.05); glint.visible = false; glint.name = 'pie glint'; return { p, glint, map }; }

// the edge of what you can see in the headset, softly dark (your own camera carries it): clear in the middle, darker the further round. Only while you're changing size
export function edge() {
  const A = [24, 32, 42, 56, 80, 110], K = [0, 0.18, 0.62, 0.92, 1, 1], n = 40, p = [], c = [], t = []; for (let j = 0; j < A.length; j++) for (let i = 0; i <= n; i++) { const a = A[j] * Math.PI / 180, b = i / n * Math.PI * 2; p.push(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), -Math.cos(a)); c.push(0.05, 0.03, 0.045, K[j]); if (j && i < n) { const q = j * (n + 1) + i, o = q - n - 1; t.push(o, q, o + 1, o + 1, q, q + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(t); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false; m.renderOrder = 8900; m.visible = false; m.name = 'pie edge'; return m; }

// the bottom of a sofa, as you'd only ever see it from down there: dark sacking, threads and all, a bit of daylight coming in round the sides (the sofas' own undersides have no light on them at all, so
// they were solid black). One little square of cloth over and over, for however many sofas there are; the shade's in the corners of the mesh
let sack = null; const CLOTH = 0.024, THREADS = 16;
export function sacking(w, d) {
  if (!sack) { const t = tex(canvas(256, 256, (g, W) => { const n = THREADS, s = W / n, bit = (i, k) => 0.80 + 0.20 * Math.abs(Math.sin(i * 12.9 + k * 4.1)); g.fillStyle = '#2b241e'; g.fillRect(0, 0, W, W);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const up = (x + y) % 2, k = bit(up ? x : y, up), c = (m) => `rgb(${Math.round(150 * m * k)},${Math.round(133 * m * k)},${Math.round(112 * m * k)})`, X = x * s, Y = y * s, G = up ? g.createLinearGradient(X, 0, X + s, 0) : g.createLinearGradient(0, Y, 0, Y + s); G.addColorStop(0, c(0.55)); G.addColorStop(0.5, c(1)); G.addColorStop(1, c(0.5)); g.fillStyle = G; if (up) g.fillRect(X + 1.5, Y - 1, s - 3, s + 2); else g.fillRect(X - 1, Y + 1.5, s + 2, s - 3); } }));
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; sack = new THREE.MeshBasicMaterial({ map: t, vertexColors: true }); }
  const g = new THREE.PlaneGeometry(w, d, 24, 12), p = g.attributes.position, u = g.attributes.uv, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(y)), k = 0.30 + 0.62 * Math.exp(-e / 0.11); c[i * 3] = k; c[i * 3 + 1] = k * 0.98; c[i * 3 + 2] = k * 0.95; u.setXY(i, x / CLOTH, y / CLOTH); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g.rotateX(Math.PI / 2), sack); m.name = 'under the sofa'; return m; }

// WHAT'S BEEN LOST UNDER THERE, each its real size (so a biro's as long as a car, to you): [what, how big round, how it lies]. The coin's the only one with a name: walk into it
const tint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const cyl = (r, h, n, hex, x = 0, y = 0, z = 0, r2 = r) => tint(new THREE.CylinderGeometry(r2, r, h, n).translate(x, y + h / 2, z), hex);
const fluff = (r, seed) => { const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x / r * 5 + seed) * Math.sin(y / r * 6 + seed * 2) + 0.12 * Math.sin(z / r * 9 + seed); p.setXYZ(i, x * k * 1.25, Math.max(-r * 0.55, y * k * 0.72) + r * 0.55, z * k); } return tint(g, seed % 2 ? 0x8c8780 : 0xa19a90); };
// (one at a time: LOST is a list of what to call for each, in turn, a picture between them. All ten in one go was a stutter a few seconds after you'd arrived)
let cloth = null; const one = (L) => new THREE.Mesh(mergeGeometries(L), cloth || (cloth = new THREE.MeshLambertMaterial({ vertexColors: true })));
const known = (id, r) => () => { const b = things.has(id) && things.build(id); return b && [b, r]; };
export const LOST = [
  () => { const L = [cyl(0.0118, 0.0028, 12, 0xd9b24a), cyl(0.0082, 0.0032, 24, 0xc9ccd0)]; L.push(cyl(0.0052, 0.0034, 5, 0xb4b8bd)); const c = one(L); c.name = 'pound'; return [c, 0.014]; },
  () => { const L = [cyl(0.0038, 0.118, 6, 0xf2b81e).rotateZ(Math.PI / 2), cyl(0.0040, 0.012, 12, 0xc4c8cc, 0, 0.118).rotateZ(Math.PI / 2), cyl(0.0038, 0.010, 12, 0xe88a9a, 0, 0.130).rotateZ(Math.PI / 2), cyl(0.0006, 0.013, 6, 0xead0a4, 0, -0.013, 0, 0.0036).rotateZ(Math.PI / 2), cyl(0.0002, 0.0035, 6, 0x2a2a2c, 0, -0.0152, 0, 0.0009).rotateZ(Math.PI / 2)]; for (const g of L) g.translate(0.0624, 0.004, 0); return [one(L), 0.06]; },      // (a pencil)
  () => { const L = [tint(new THREE.BoxGeometry(0.032, 0.0096, 0.016).translate(0, 0.0048, 0), 0xc8202a)]; for (let i = 0; i < 8; i++) L.push(cyl(0.0024, 0.0018, 14, 0xc8202a, -0.012 + (i % 4) * 0.008, 0.0096, i < 4 ? -0.004 : 0.004)); return [one(L), 0.02]; },      // (a toy brick)
  () => { const L = [cyl(0.009, 0.0024, 26, 0x2f6fb0)]; for (let i = 0; i < 4; i++) L.push(cyl(0.0013, 0.0004, 8, 0x16324e, (i % 2 - 0.5) * 0.0056, 0.0023, (i < 2 ? -0.5 : 0.5) * 0.0056)); L.push(tint(new THREE.TorusGeometry(0.0080, 0.0010, 6, 28).rotateX(Math.PI / 2).translate(0, 0.0024, 0), 0x3f82c6)); return [one(L), 0.011]; },      // (a button)
  () => { const s = new THREE.Shape(), a = 0.0085, k = 0.0032; s.moveTo(-a, -a); s.lineTo(-k, -a); s.absarc(0, -a - k * 0.55, k, Math.PI * 0.86, Math.PI * 0.14, true); s.lineTo(a, -a); s.lineTo(a, -k); s.absarc(a + k * 0.55, 0, k, Math.PI * 1.36, Math.PI * 0.64, false); s.lineTo(a, a); s.lineTo(-a, a); s.closePath(); return [one([tint(new THREE.ExtrudeGeometry(s, { depth: 0.0018, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0x4a9a5a)]), 0.014]; },      // (the piece of the jigsaw nobody could find)
  () => { return [one([tint(new THREE.SphereGeometry(0.008, 24, 16).translate(0, 0.008, 0), 0x2a8a9a), tint(new THREE.TorusGeometry(0.0079, 0.0006, 6, 30).rotateX(1.1).translate(0, 0.008, 0), 0xf2e6b0)]), 0.01]; },      // (a marble)
  () => [one([fluff(0.011, 1)]), 0.015],
  () => [one([fluff(0.008, 2)]), 0.012],
  () => [one([fluff(0.013, 3)]), 0.018],
  known('qstreet', 0.028), known('xd-die', 0.016),
];
