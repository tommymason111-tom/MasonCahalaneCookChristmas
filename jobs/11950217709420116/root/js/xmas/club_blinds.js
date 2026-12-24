// THE CLUBHOUSE'S BLINDS, rolled up over each of the front windows: press one (or tap it) and it comes down, press it again and it goes back up.
// The rolls are part of the room. What comes down's drawn here, all ten in one go, and only while one of them's down.
import * as THREE from 'three';
import { CLUB } from '../levels/clubspec.js';

const X = 13.182, UP = 0.06, FOOT = 0.13;      // (just in front of the window frames; how much is showing when it's rolled up; how far off the floor it stops)
// (the cloth: a slubby linen, the same as the rolls: 128 dots to 30 cm)
function linen() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d6cfbf'; g.fillRect(0, 0, 128, 128); let r = 77; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 128; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '96,84,62' : '255,250,236'},${0.05 + R() * 0.13})`; g.fillRect(i, 0, 1, 128); g.fillStyle = `rgba(${R() < 0.5 ? '96,84,62' : '255,250,236'},${0.05 + R() * 0.13})`; g.fillRect(0, i, 128, 1); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${R() < 0.6 ? '110,96,70' : '255,252,240'},${0.12 + R() * 0.16})`; const x = R() * 128, y = R() * 128, l = 6 + R() * 22; for (const q of [0, -128]) if (i % 2) g.fillRect(x + q, y, l, 1); else g.fillRect(x, y + q, 1, l); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.keep = true; return t; }
export default class {
  constructor(C) { this.C = C; this.all = []; }
  load() {
    for (const q of CLUB.windows) { const w = q.w + 0.06, top = q.head + 0.012 + 0.03, e = { z: q.z, w, top, len: top - FOOT, k: 0, to: 0, v: 0 }; e.spot = this.C.spot({ key: 'blind', at: [X, 0, q.z], half: [0.05, 0.1, w / 2], far: 3.4, size: 0.12, follow: true, word: () => e.to ? 'BLIND UP' : 'BLIND DOWN', hint: 'The blinds: press for up and down', use: () => { this.flip(e); } }); this.all.push(e); this.reach(e); } }
  reach(e) { const h = Math.max(0.2, e.len * e.k); e.spot.at.y = e.top - h / 2; e.spot.half.y = h / 2 + 0.03; }
  flip(e) { e.to = e.to ? 0 : 1; e.v = 0; this.C.say(e.to ? 'ratchet' : 'whoosh', X, e.top - 0.2, e.z, e.to ? 0.5 : 0.4); if (!this.mesh) this.make(); }
  // each one: the cloth, in six strips so it can be darker near the roll and at the sides, and the bar along its foot
  make() {
    const n = this.all.length, S = 6, P = this.P = new Float32Array(n * ((S + 1) * 4 + 4) * 3), Q = new Float32Array(P.length), uv = this.uv = new Float32Array(P.length / 3 * 2), I = []; let v = 0; const col = (i, c, k) => { Q[i * 3] = c[0] * k; Q[i * 3 + 1] = c[1] * k; Q[i * 3 + 2] = c[2] * k; }, cloth = [1.02, 1, 0.96], bar = [0.8, 0.78, 0.72];
    this.all.forEach((e) => { e.v0 = v; for (let j = 0; j <= S; j++) for (let i = 0; i < 4; i++) { col(v + j * 4 + i, cloth, (j === 0 ? 0.72 : j === 1 ? 0.92 : 1) * (i === 0 || i === 3 ? 0.88 : 1)); if (j < S && i < 3) { const a = v + j * 4 + i; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } } v += (S + 1) * 4; for (let i = 0; i < 4; i++) col(v + i, bar, i < 2 ? 1 : 0.7); I.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); v += 4; }); this.S = S;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(X, 1.1, 1.8), 13); g.userData.keep = true; const m = this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.tex = linen(), vertexColors: true, side: THREE.DoubleSide, toneMapped: false })); m.name = 'clubhouse: the blinds'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.material.color.setScalar(this.shade || 1); this.C.group.add(m); m.updateMatrixWorld(true); for (const e of this.all) this.lay(e);
  }
  lay(e) { const P = this.P, S = this.S, h = e.k > 0 ? Math.max(UP, e.len * e.k) : 0, a = e.w / 2, zs = [-a, -a + 0.09, a - 0.09, a]; let i = e.v0 * 3; for (let j = 0; j <= S; j++) { const u = j === 1 ? 0.12 : j / S; for (let k = 0; k < 4; k++) { P[i++] = X; P[i++] = e.top - h * u; P[i++] = e.z + zs[k]; const q = i / 3 - 1; this.uv[q * 2] = zs[k] / 0.3; this.uv[q * 2 + 1] = h * (1 - u) / 0.3; } } const y = e.top - h; for (const [dy, z] of [[0.014, -a], [0.014, a], [-0.014, -a], [-0.014, a]]) { P[i++] = X - 0.006; P[i++] = h ? y + dy : e.top; P[i++] = e.z + z; } this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.uv.needsUpdate = true; }
  update(dt) {
    if (!this.mesh) return; let any = false; for (const e of this.all) { if (e.k !== e.to) { e.v = Math.min(1.7, e.v + dt * 3.4); e.k = e.to ? Math.min(1, e.k + e.v * dt) : Math.max(0, e.k - e.v * dt); if (e.k === e.to) this.C.say(e.to ? 'tap' : 'flap', X, e.top - e.len * e.k, e.z, 0.5); this.lay(e); this.reach(e); } if (e.k > 0) any = true; } this.mesh.visible = any; }
  dim(k) { this.shade = k; if (this.mesh) this.mesh.material.color.setScalar(k); }
  reset() { for (const e of this.all) { if (!e.k && !e.to) continue; e.k = e.to = 0; this.lay(e); this.reach(e); } }
  dispose() { if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.tex.dispose(); } }
}
