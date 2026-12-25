// NAN'S OLD HOUSE, WHAT'S IN ITS MIRRORS (and faintly, in its two televisions while they're off): mirrors.js, with a picture for each (assets/surfaces/mirrors.*)
// (take the pictures again after anything that changes how the rooms look or are lit, then tools/surfaces/pack.py mirrors)
//   mirror(name, [x, y, z], ry, w, h)     what the glass wears: its middle on the plan, which way it faces, how big it is; or null (no picture: the plain grey glass)
import * as THREE from 'three';
import { glass, OUT } from './mirrors.js';
import { D } from './tewkes_plan.js';

export const SC = 1.1;      // (how much bigger than its plan the house is made, across the ground: tewkes.js)
// each one's room, corner to corner, in the finished house (the hall's hangs behind the front door, which always stands open: that's what's across from it)
const H = 2.4, ROOM = { hall: [(D.front.a1 - 0.01) * SC, 1.23, -2.51, 0], study: [-8.38, -5.37, -7, -3.52], bath: [1.23, 4.95, -2.51, 0], ensuite: [-1.4, 0.33, -11.08, -8.09], spare: [-0.44, 4.95, -6.79, -2.51], lounge: [-5.37, -0.44, -7, -0.44], garden: [-8.38, -4.4, -17.44, -14.12] };
export const LIST = [];
export function mirror(name, [x, y, z], ry, w, h, tv = 0) { const n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), P = new THREE.Vector3(x * SC, y, z * SC).addScaledVector(n, OUT), [x0, x1, z0, z1] = ROOM[name];
  const at = { name, P, n, size: [w, h] }, i = LIST.findIndex(o => o.name === name); if (i >= 0) LIST[i] = at; else LIST.push(at);
  return glass({ pic: 'mi_' + name, name, P, n, lo: new THREE.Vector3(x0, 0, z0), hi: new THREE.Vector3(x1, H, z1), size: [w, h], tv }); }
