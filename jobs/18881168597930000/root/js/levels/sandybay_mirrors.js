// NAN'S HOME AT SANDY BAY, WHAT'S IN ITS MIRRORS: mirrors.js, with one picture for each room that has any (assets/surfaces/mirrors_sb.*). Everything mirrored in a room shares its picture:
// the wardrobes' sliding doors, whichever's open; the hall's mirror and the little mirrored table
// (take the pictures again after anything that changes how the rooms look or are lit, then tools/surfaces/pack.py mirrors_sb)
//   hang(name, [x, y, z], n, [x0, x1, z0, z1], o)     while the home's being built: a room's picture is taken from here (off the glass), looking along n
//   wear(name)                                        what its glass wears, or null
import * as THREE from 'three';
import { glass, OUT } from './mirrors.js';

export const LIST = [];
export function hang(name, [x, y, z], n, [x0, x1, z0, z1], { y0, y1, size = null, vault = null }) { const N = new THREE.Vector3(...n), at = { name, P: new THREE.Vector3(x, y, z).addScaledVector(N, OUT), n: N, lo: new THREE.Vector3(x0, y0, z0), hi: new THREE.Vector3(x1, y1, z1), size, vault }, i = LIST.findIndex(o => o.name === name); if (i >= 0) LIST[i] = at; else LIST.push(at); }
export function wear(name) { const at = LIST.find(o => o.name === name); return at ? glass({ ...at, pic: 'ms_' + name }) : null; }
