// THE ESTUARY past the sea wall: the water right out to the other side, and the Kent shore along it: low hills, fields, hedges and clumps of trees, pale with the distance.
//   farShore(scene, sea)     puts it in (sea: the park's own sea material, so there's no join in the water)
import * as THREE from 'three';

const R = 2700, MID = Math.atan2(0.35, 0.94), HALF = 1.36, TALL = 44;      // (how far off; which way (x towards the sea, z along it); how far round each way; how high the picture is, in metres)
function shoreTex() {
  let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, W = 4096, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const wave = (x, a, b, d) => Math.sin(x * 0.0041 + a) * 0.5 + Math.sin(x * 0.0113 + b) * 0.3 + Math.sin(x * 0.031 + d) * 0.2, edge = Math.PI * 2 / W;
  const taper = (x) => Math.min(1, x / 420, (W - x) / 420), ridge = (x, k) => H - 6 - (k * (15 + 5 * wave(x, 1 + k * 5, 2.2, k * 3))) * (0.25 + 0.75 * taper(x));
  const FIELDS = ['#c9b49c', '#d9c4aa', '#bdb48e', '#a0ab86', '#dccbb4', '#b89f84', '#94a27e', '#ceb394', '#b3b996'], HEDGE = ['#5f7078', '#6b7a76', '#566870'];
  // back to front: each rise its own patchwork of fields, with hedges and trees along the top of it and between them
  for (const k of [2.1, 1.65, 1.2, 0.78, 0.4]) {
    for (let x = 0; x < W;) { const w = 24 + rnd() * 120, y0 = ridge(x, k), y1 = ridge(x + w, k); g.fillStyle = FIELDS[Math.floor(rnd() * FIELDS.length)]; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w + 1, y1); g.lineTo(x + w + 1, H); g.lineTo(x, H); g.fill();
      if (rnd() < 0.6) { g.strokeStyle = HEDGE[0]; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y0); g.lineTo(x - 6 + rnd() * 12, H); g.stroke(); } x += w; }
    for (let x = 0; x < W; x += 1.5) { const n = Math.sin(x * 0.021 + k * 9) + Math.sin(x * 0.0073 + k * 4); if (n + rnd() * 1.3 < 0.4) { if (rnd() < 0.5) { g.fillStyle = HEDGE[1]; g.fillRect(x, ridge(x, k) - 0.6, 1.6, 1.4); } continue; } g.fillStyle = HEDGE[Math.floor(rnd() * 3)]; const r = 0.9 + rnd() * (n > 1.2 ? 2.2 : 1.1); g.beginPath(); g.ellipse(x, ridge(x, k), r * 1.4, r, 0, 0, 7); g.fill(); }
  }
  g.fillStyle = '#8b979a'; for (let x = 0; x < W; x++) g.fillRect(x, H - 5.4 - 0.7 * rnd(), 1, 2.4); g.fillStyle = '#a9b3b6'; g.fillRect(0, H - 3, W, 3);      // (their own sea wall, and the mud below it)
  for (let i = 0; i < 26; i++) { const x = rnd() * W, w = 3 + rnd() * 7; g.fillStyle = rnd() < 0.5 ? '#dfe0dc' : '#a8a39f'; g.fillRect(x, H - 9 - rnd() * 8, w, 2 + rnd() * 2); }      // (a farm here and there)
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(140,140,165,0.14)'; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function farShore(scene, sea) {
  const n = 72, P = [], UV = [], I = []; for (let i = 0; i <= n; i++) { const a = MID - HALF + 2 * HALF * i / n, x = Math.cos(a) * R, z = Math.sin(a) * R; P.push(x, -1, z, x, TALL - 1, z); UV.push(i / n, 0, i / n, 1); if (i) { const b = i * 2; I.push(b - 2, b - 1, b, b, b - 1, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: shoreTex(), alphaTest: 0.5, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.name = 'park: the far shore';
  const w = new THREE.PlaneGeometry(4000, 9000, 4, 9); w.rotateX(-Math.PI / 2); w.translate(2100, -0.96, 300); const s = new THREE.Mesh(w, sea); s.name = 'park: the estuary';
  for (const o of [m, s]) { o.raycast = () => {}; o.userData.live = true; o.userData.park = true; o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; o.frustumCulled = false; scene.add(o); }
  return [m, s];
}
