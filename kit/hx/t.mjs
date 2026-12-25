import * as THREE from 'three';
import fs from 'fs';
const SEG = process.env.SEG || '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fr/js/segment.js';
fs.copyFileSync(SEG, new URL('./seg.mjs', import.meta.url));
const { handCut } = await import('./seg.mjs');
for (const id of (process.env.IDS || 'joan').split(',')) for (const side of ['lArmL']) {
  const d = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/hd_' + id + '.json'))[side];
  const P = new Float32Array(d.V.length * 3); d.V.forEach((v, i) => { P[i * 3] = v[0] / 1000; P[i * 3 + 1] = v[1] / 1000; P[i * 3 + 2] = v[2] / 1000; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(d.F);
  const ax = { knuckle: new THREE.Vector3(), along: new THREE.Vector3(1, 0, 0), width: new THREE.Vector3(0, 1, 0), palm: new THREE.Vector3(0, 0, 1) };
  const t = performance.now(); const c = handCut(geo, d.V.map((_, i) => i), ax, 1.0); const ms = performance.now() - t;
  console.log(id, ms.toFixed(0) + 'ms', '', c ? Object.keys(c.fingers).join(',') + (c.thumb ? ',thumb' : '') : null);
  if (c) fs.writeFileSync('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/hl_' + id + '.json', JSON.stringify(Array.from(c.label)));
}
