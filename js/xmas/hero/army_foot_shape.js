// THE SQUAD'S SHAPES (army_foot.js): the men in black, the soldiers in green, the shield and what flies out of them, all in one lot like the Clatterjacks' (foe_shape.js, whose loader this is), and the one picture they're all painted from.
// Made by tools/army/make.mjs and tools/army/paint.py. The men in black are only there once: a man with a shield is one of those with a different right hand and something else on his arm.
import * as THREE from 'three';
import { get, open, pic, join, drop } from './foe_shape.js';
import { MEN } from './army_foot_rig.js';
const FILES = {"army_foot.bin":"2271dbbf5e","army_foot_col.webp":"065e9d704c","army_foot_nrm.webp":"ceba68a3ec","army_foot_orm.webp":"c7bd7b0a81"};
// (plain boxes, if the internet's gone: still somebody to beat)
function boxes() { const L = {}, box = (b, c) => { const g = new THREE.BoxGeometry(b[3] - b[0], b[4] - b[1], b[5] - b[2]); g.translate((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2); const n = g.attributes.position.count, C = new Uint8Array(n * 4), U = new Float32Array(n * 2).fill(0.6); for (let i = 0; i < n; i++) C.set([...c, 255], i * 4); return { P: g.attributes.position.array, N: g.attributes.normal.array, U, C, I: g.index.array }; };
  const of = (K, c, pick = () => true) => K.parts.filter(pick).map(p => { const b = box(p.box, c); return [b, b, b]; }); L.swat = of(MEN.swat, [40, 42, 50]); L.soldier = of(MEN.soldier, [92, 100, 58], p => p.id !== 'gun'); L.own = of(MEN.shield, [40, 42, 50], p => p.id === 'handR' || p.id === 'gun'); const d = drop(0.5, 0.8, [120, 8, 8]); L.bits = [[d, d, d], [d, d, d]]; return L; }
const flat = () => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; };
export async function shape() {
  let L, T = null; try { const [b, ...t] = await Promise.all([get('army_foot.bin', FILES), pic('army_foot_col.webp', true, FILES), pic('army_foot_nrm.webp', false, FILES), pic('army_foot_orm.webp', false, FILES)]); L = await open(b); T = t; } catch (e) { console.warn('hero, squad: boxes', e); L = boxes(); }
  const s = await join(L), hand = MEN.shield.at.handR, gun = MEN.shield.at.gun, k = (kind, p) => (kind === 'shield' ? (p === hand ? 'own' : p === gun ? 'own' : 'swat') : kind === 'soldier' && p === gun ? 'swat' : kind), i = (kind, p) => (kind === 'shield' && (p === hand || p === gun) ? (p === hand ? 0 : 1) : p), n = {};
  for (const kind in MEN) n[kind] = [0, 1, 2].map(l => MEN[kind].parts.reduce((a, _, p) => a + s.at(k(kind, p), i(kind, p), l).count / 3, 0)); if (!T) { T = [flat(), flat(), flat()]; T[1].image.data.set([128, 128, 255, 255]); T[2].image.data.set([0, 200, 0, 255]); }
  return { geo: s.geo, soft: s.soft, bytes: s.bytes, verts: s.verts, at: (kind, p, l) => s.at(k(kind, p), i(kind, p), l), hit: (kind, p) => s.hit(k(kind, p), i(kind, p)), all: (kind, l) => (n[kind] ? n[kind][l] : 0), map: T[0], nrm: T[1], orm: T[2], dispose() { s.geo.dispose(); for (const t of T) t.dispose(); } }; }
