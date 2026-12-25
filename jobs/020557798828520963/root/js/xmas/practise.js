// A PILE-UP, PRACTISED. The first time the browser runs any piece of the game it's slow at it: it only makes quick code of what it's seen run a
// few hundred times. So the first person you threw into a crowd stopped the picture for a moment, and the sixth didn't. Here three people nobody
// ever sees (bodies only: no picture, no sound, in a little room of their own) are thrown into four more stood close together, over a chair-sized
// block and against a wall, till the browser knows it by heart. A few thousandths of a second at a time while the title's up, once a visit
import * as THREE from 'three';
import { createPhysics, outOfTurn } from '../physics.js';
import { Ragdoll } from '../ragdoll.js';

let done = null;
export function practise(o = {}) { return done || (done = go(o).catch(e => { console.warn('practise', e); return { fail: String(e) }; })); }
async function go(o) { const { ms = 3, gap = 14, steps = 260, when = () => true } = o;
  const wait = async () => { do await new Promise(r => setTimeout(r, gap)); while (!when()); }; let t0 = performance.now(), n = 0, work = 0, most = 0;
  const L = o.tell ? [] : null; let q0 = 0; const rest = async () => { const t = performance.now(); if (L) L.push(+(t - Math.max(q0, t0)).toFixed(1)); q0 = t; if (t - t0 < ms) return; work += t - t0; most = Math.max(most, t - t0); await wait(); t0 = performance.now(); };
  await wait(); t0 = performance.now();
  const scene = new THREE.Scene(), room = { bounds: { x0: -2.2, x1: 2.2, z0: -2.2, z1: 2.2, y1: 2.6 }, blockers: [{ x0: 0.7, x1: 1.5, z0: 0.5, z1: 1.3, y1: 0.5 }], colliders: [] }, P = createPhysics(room), W = P.world, who = [];
  for (let i = 0; i < 7; i++) { who.push(outOfTurn(i, () => new Ragdoll(scene, P, { h: 1.6 + i * 0.04 }))); await rest(); }
  const sd = () => Math.sin(++n * 12.9898) * 0.5;      // (the same every time)
  for (let k = 0; k < steps; k++) { const j = k % 65;
    if (!j) who.forEach((r, i) => { const a = i * 1.7; r.placeAt(i < 3 ? -1.5 : Math.cos(a) * 0.4 + 0.2, i < 3 ? (i - 1) * 0.5 : Math.sin(a) * 0.4, a); if (i < 3) { r.setMode('ragdoll', 0.25); } });
    if (j === 8) for (let i = 0; i < 3; i++) { who[i].setMode('ragdoll', 0); who[i].strength = 0; who[i].shove(7 + sd(), 1.4 + sd(), sd()); }
    if (j === 60) for (let i = 0; i < 3; i++) who[i].getUp(0.1);
    for (const r of who) if (r.mode !== 'ragdoll') r.animate(1 / 72);
    P.step(1 / 72, k > steps * 0.6); await rest(); }
  for (const r of who) r.dispose(); most = Math.max(most, performance.now() - t0); work += performance.now() - t0;
  return { work: Math.round(work), most: Math.round(most), L };
}
