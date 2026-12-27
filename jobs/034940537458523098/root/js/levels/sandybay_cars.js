// Sandy Bay: the family's other cars on Nan's drive. KAREN'S black Ford EcoSport (a small SUV: tall and short, black
// cladding round the arches, roof rails, the spare wheel on the side-hinged back door), with a personalised plate. (Jimmy's
// blue Nissan and Nan's own Micra are nissan.js's.) ecosport(k, x, z, ry): x, z = the middle on the ground; ry = which
// way the nose points (0 = +z).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part } from '../geo.js';

const rbox = (w, h, d, r) => { const __t = performance.now(), __g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); globalThis.__w && __w.add('rbox', __t); return __g; };
export function ecosport(k, x, z, ry, { color = 0x16171a, plate = 'K4REN' } = {}) {
  if (globalThis.__SB_AUDIT) globalThis.__SB_INST = (globalThis.__SB_INST || 0) + 1;      // (the overlap audit: one instance)
  const L = 4.1, W = 1.77, c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
  const put = (g, col, lx, ly, lz, rot = [0, 0, 0]) => { g.rotateX(rot[0]); g.rotateZ(rot[2]); k.parts.push(part(g, col, at(lx, ly, lz), [0, ry + rot[1], 0])); };
  const CLAD = 0x222325, GLASS = 0x141c24, CHROME = 0xc8ccd0;
  put(rbox(W, 0.62, L, 0.12), color, 0, 0.62, 0);                                                  // the body
  put(rbox(W - 0.1, 0.62, L - 1.25, 0.12), color, 0, 1.18, -0.28);                                  // the cabin
  put(rbox(W - 0.06, 0.5, L - 1.4, 0.08), GLASS, 0, 1.2, -0.28);                                    // its glass all round
  put(rbox(W - 0.14, 0.08, L - 1.28, 0.04), color, 0, 1.47, -0.28);                                 // the roof
  for (const sx of [-1, 1]) { put(new THREE.BoxGeometry(0.04, 0.04, L - 1.6), 0x2a2b2d, sx * (W / 2 - 0.12), 1.53, -0.28);     // roof rails
    put(new THREE.BoxGeometry(0.03, 0.5, 0.08), color, sx * (W / 2 - 0.05), 1.2, 0.42); put(new THREE.BoxGeometry(0.03, 0.5, 0.1), CLAD, sx * (W / 2 - 0.04), 1.2, -0.38);
    put(new THREE.BoxGeometry(0.06, 0.18, 0.75), CLAD, sx * (W / 2 + 0.005), 0.35, 0); put(new THREE.BoxGeometry(0.02, 0.012, 0.12), CHROME, sx * (W / 2 + 0.01), 0.95, 0.15);
    put(new THREE.BoxGeometry(0.08, 0.07, 0.14), color, sx * (W / 2 + 0.05), 1.0, 0.65); }       // mirrors
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const zz = sz * 1.3;
    put(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 16, 1, false, 0, Math.PI), CLAD, sx * (W / 2 - 0.02), 0.42, zz, [0, 0, Math.PI / 2]);
    put(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 18), 0x111112, sx * (W / 2 - 0.12), 0.33, zz, [0, 0, Math.PI / 2]);
    put(new THREE.CylinderGeometry(0.21, 0.21, 0.225, 10), 0x9a9ea2, sx * (W / 2 - 0.12), 0.33, zz, [0, 0, Math.PI / 2]); }
  // the front: a big black grille with a chrome bar, swept headlights, fog lights; the back: tail lights, THE SPARE WHEEL
  put(new THREE.BoxGeometry(1.0, 0.3, 0.04), 0x0e0e0f, 0, 0.66, L / 2 + 0.01); put(new THREE.BoxGeometry(0.9, 0.03, 0.045), CHROME, 0, 0.72, L / 2 + 0.012);
  for (const sx of [-1, 1]) { put(new THREE.BoxGeometry(0.32, 0.12, 0.04), 0xe8eef2, sx * 0.62, 0.82, L / 2 - 0.02); put(new THREE.BoxGeometry(0.12, 0.06, 0.04), 0xfff4d8, sx * 0.6, 0.42, L / 2 + 0.01);
    put(new THREE.BoxGeometry(0.1, 0.3, 0.04), 0xb01018, sx * 0.8, 0.95, -L / 2 - 0.005); }
  put(new THREE.BoxGeometry(W - 0.1, 0.16, 0.06), CLAD, 0, 0.32, L / 2 + 0.01); put(new THREE.BoxGeometry(W - 0.1, 0.16, 0.06), CLAD, 0, 0.32, -L / 2 - 0.01);
  put(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20), 0x111112, -0.1, 0.98, -L / 2 - 0.13, [Math.PI / 2, 0, 0]); put(new THREE.CylinderGeometry(0.3, 0.3, 0.245, 20), CLAD, -0.1, 0.98, -L / 2 - 0.13, [Math.PI / 2, 0, 0]);
  put(new THREE.BoxGeometry(0.05, 0.012, 0.02), CHROME, -0.1, 0.98, -L / 2 - 0.26);
  put(new THREE.BoxGeometry(0.02, 0.012, 0.012), CHROME, 0.7, 0.9, -L / 2 - 0.02);
  // personalised plates: white on the front, yellow on the back
  const pl = (lz, y, face, bg) => k.label(plate, 0.52, 0.11, at(0, y, lz), [0, ry + face, 0], { bg, fg: '#111', border: null, size: 70 });
  pl(L / 2 + 0.042, 0.5, 0, '#f6f6f2'); pl(-L / 2 - 0.042, 0.52, Math.PI, '#f8d020');
  const hx = Math.abs(c) * W / 2 + Math.abs(s) * (L / 2 + 0.25), hz = Math.abs(s) * W / 2 + Math.abs(c) * (L / 2 + 0.25);
  k.blockers.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y1: 1.6, hard: true });
  k.colliders.push({ min: new THREE.Vector3(x - hx + 0.1, 0, z - hz + 0.1), max: new THREE.Vector3(x + hx - 0.1, 1.5, z + hz - 0.1) });
}
