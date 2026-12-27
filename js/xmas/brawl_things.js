// WHAT THEY FIGHT WITH (brawl.js): a handbag, a rolled-up newspaper, a white hanky to give up with, and the stars you see. A few hundred triangles between them, coloured point by point, so they're all drawn with the
// one plain material the pool cues have, and there's nothing to fetch. Two of each: there's never more than two of them after you.
import * as THREE from 'three';
import { cueMat } from './npc.js';
const _c = new THREE.Color();
// shapes put together into one, each its own colour (a function of the point, or just a colour)
// (what each colour is on the chip: worked out once, not for every corner. It was most of the time the handbag and the paper took)
const LIN = {}, lin = (c) => LIN[c] || (_c.set(c), LIN[c] = [_c.r, _c.g, _c.b]);
function build(parts) {
  let n = 0, m = 0; for (const [g] of parts) { n += g.attributes.position.count; m += g.index.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), I = new Uint16Array(m); let o = 0, k = 0;
  for (const [g, col] of parts) { const p = g.attributes.position; P.set(p.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (let i = 0; i < p.count; i++) { C.set(lin(typeof col === 'function' ? col(p.getX(i), p.getY(i), p.getZ(i)) : col), (o + i) * 3); } for (let i = 0; i < g.index.count; i++) I[k++] = g.index.getX(i) + o; o += p.count; g.dispose(); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.setIndex(new THREE.BufferAttribute(I, 1)); return G; }
// (made round where it's held: the top of the handles, the bottom end of the paper, the corner of the hanky)
const MAKE = {
  // a good solid best handbag: fat at the bottom, a flap over the front, a gold clasp, and two handles
  handbag() {
    const b = new THREE.BoxGeometry(0.27, 0.17, 0.12, 6, 5, 4), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + 0.085) / 0.17, x = p.getX(i) / 0.135, z = p.getZ(i) / 0.06, r = 1 - 0.1 * Math.max(0, x * x + z * z - 1) ; p.setX(i, x * 0.135 * (1 - 0.2 * u) * r); p.setZ(i, z * 0.06 * (1 - 0.55 * u * u) * r * (1 + 0.12 * Math.sin(u * Math.PI))); } b.computeVertexNormals(); b.translate(0, -0.225, 0);
    const f = new THREE.BoxGeometry(0.2, 0.095, 0.012, 6, 4, 1), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i) / 0.1, y = (q.getY(i) + 0.0475) / 0.095; q.setY(i, q.getY(i) - (1 - y) * 0.02 * (1 - x * x)); q.setX(i, q.getX(i) * (0.82 + 0.18 * y)); q.setZ(i, q.getZ(i) + 0.052 - 0.02 * y); } f.computeVertexNormals(); f.translate(0, -0.185, 0);
    const c = new THREE.SphereGeometry(0.014, 8, 6); c.translate(0, -0.237, 0.062); const L = [[b, (x, y) => (y < -0.3 ? '#4a1220' : '#8c2238')], [f, '#6d182b'], [c, '#e8bd4a']];
    for (const s of [1, -1]) { const h = new THREE.TorusGeometry(0.066, 0.0065, 6, 14, Math.PI); h.scale(1, 2.05, 1); h.translate(0, -0.142, s * 0.018); L.push([h, '#4a1220']); for (const x of [0.066, -0.066]) { const k = new THREE.SphereGeometry(0.0105, 6, 5); k.translate(x, -0.146, s * 0.02); L.push([k, '#e8bd4a']); } } return build(L); },
  // this morning's paper: the print in rows round it, a picture, and the pages showing in a swirl at the end
  paper() {
    const g = new THREE.CylinderGeometry(0.029, 0.027, 0.4, 14, 40, true); g.translate(0, 0.14, 0); const row = (x, y) => { const k = Math.round((y + 0.06) / 0.01), a = Math.atan2(x, 1); return k < 3 || k > 37 ? '#ece8dc' : k > 31 && k < 36 ? '#3b3a3c' : k > 13 && k < 20 && a > 0.2 * 0.05 ? '#8f9aa0' : k % 2 ? '#a8a59c' : '#ece8dc'; };
    const L = [[g, row]]; for (const [y, r] of [[0.34, 0.029], [-0.06, 0.027]]) for (let i = 0; i < 4; i++) { const t = new THREE.RingGeometry(Math.max(0.001, r * (0.9 - i * 0.25)), r * (1 - i * 0.25), 14, 1); t.rotateX(y > 0 ? -Math.PI / 2 : Math.PI / 2); t.translate(0, y - (y > 0 ? 1 : -1) * i * 0.004, 0); L.push([t, i % 2 ? '#8e8b84' : '#f3f0e6']); } return build(L); },
  hanky() {
    const L = []; for (const s of [1, -1]) { const g = new THREE.PlaneGeometry(0.27, 0.27, 7, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.27 + 0.5, y = 0.5 - p.getY(i) / 0.27, d = Math.hypot(x, y); p.setZ(i, (0.022 * Math.sin(x * 9 + y * 4) + 0.016 * Math.sin(y * 11)) * Math.min(1, d * 1.4)); p.setX(i, p.getX(i) * (0.62 + 0.2 * y)); } if (s < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; } } g.computeVertexNormals(); g.translate(0.085, -0.135, 0); L.push([g, (x, y) => (y < -0.25 || x > 0.17 ? '#c9d8ee' : '#ffffff')]); } return build(L); },
};
export class Things {
  constructor(scene) { this.root = new THREE.Group(); this.root.name = 'what they fight with'; this.free = {}; this.geos = []; this.stars = []; this.own = []; scene.add(this.root); }
  // a bit to a picture, and each drawn once off to one side, so nothing's made the moment somebody swings it
  async ready(g, step) {
    for (const k in MAKE) { const G = MAKE[k](); this.geos.push(G); this.free[k] = [0, 1].map(() => { const m = new THREE.Mesh(G, cueMat()); m.castShadow = true; m.visible = false; m.userData.live = true; m.name = k; this.root.add(m); return m; }); await step(); if (this.gone) return; }
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.translate(32, 33); x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 12.5 : 28; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.lineJoin = 'round'; x.fillStyle = '#ffd91a'; x.strokeStyle = '#a65b00'; x.lineWidth = 5; x.stroke(); x.fill();
    const t = this.tex = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const M = this.starMat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }); for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(M); s.visible = false; s.renderOrder = 9; s.userData.live = true; this.root.add(s); this.stars.push({ s, t: 9, vx: 0, vy: 0, vz: 0, y: 0 }); }
    await step(); if (this.gone) return; g.renderer.initTexture(t); await step(); if (this.gone) return; for (const k in this.free) this.free[k][0].visible = true; this.stars[0].s.visible = true; const p = g.renderer.compileAsync ? g.renderer.compileAsync(this.root, g.camera, g.scene).catch(() => {}) : null; for (const k in this.free) this.free[k][0].visible = false; this.stars[0].s.visible = false; if (p) await p; this.isReady = true; }
  take(k) { const L = this.free[k]; return L && L.length ? L.pop() : null; }
  put(m) { if (!m) return; m.visible = false; this.free[m.name].push(m); }
  // stars, out of wherever that landed: up, round and away from you
  burst(p, dx, dz, n = 5) { let k = 0; for (const o of this.stars) { if (o.t < 1.1) continue; if (k++ >= n) break; const a = k / n * 6.28; o.t = 0; o.vx = dx * 0.55 + Math.cos(a) * 0.75 * dz; o.vz = dz * 0.55 - Math.cos(a) * 0.75 * dx; o.vy = 1.5 + Math.sin(a) * 0.55; o.s.position.set(p.x, p.y, p.z); o.s.scale.setScalar(0.001); o.s.visible = true; } }
  update(dt) { for (const o of this.stars) { if (o.t >= 1.1) continue; o.t += dt; const s = o.s; if (o.t >= 1.1) { s.visible = false; continue; } o.vy -= 3.4 * dt; s.position.x += o.vx * dt; s.position.y += o.vy * dt; s.position.z += o.vz * dt; const k = o.t < 0.12 ? o.t / 0.12 : o.t > 0.8 ? (1.1 - o.t) / 0.3 : 1; s.scale.setScalar(0.085 * k + 0.001); } }
  dispose() { this.gone = true; this.root.removeFromParent(); for (const G of this.geos) G.dispose(); if (this.tex) this.tex.dispose(); if (this.starMat) this.starMat.dispose(); this.stars.length = 0; }
}
