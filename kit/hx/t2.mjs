import * as THREE from 'three';
import fs from 'fs';
let src = fs.readFileSync('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fr/js/segment.js', 'utf8');
src = src.replace("  if (F.length < 4) return null;", "  globalThis.__grid = { GW, GH, lab: Array.from(lab), M: Array.from(M), pl: Array.from(pl), pieces };\n  if (F.length < 4) return null;");
fs.writeFileSync('./seg2.mjs', src);
const { handCut } = await import('./seg2.mjs');
for (const id of (process.env.IDS || 'paul').split(',')) {
  const d = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/hd_' + id + '.json')).lArmL;
  const P = new Float32Array(d.V.length * 3); d.V.forEach((v, i) => { P[i * 3] = v[0] / 1000; P[i * 3 + 1] = v[1] / 1000; P[i * 3 + 2] = v[2] / 1000; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(d.F);
  const ax = { knuckle: new THREE.Vector3(), along: new THREE.Vector3(1, 0, 0), width: new THREE.Vector3(0, 1, 0), palm: new THREE.Vector3(0, 0, 1) };
  const c = handCut(geo, d.V.map((_, i) => i), ax, 1.0);
  fs.writeFileSync('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/grid_' + id + '.json', JSON.stringify({ ...globalThis.__grid, label: c ? Array.from(c.label) : null }));
}
