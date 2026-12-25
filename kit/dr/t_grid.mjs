// old against new, thousands of random changes: always the same boxes in the same order (or more: only ones that have moved since)
import fs from 'fs';
const strip = (s) => { const a = s.indexOf('export const NEAR_SAFE'), b = s.indexOf('// ONE KIND OF THING PER MATERIAL'); return s.slice(a, b).replace(/export /g, ''); };
const N = new Function(strip(fs.readFileSync(process.argv[2], 'utf8')) + ';return nearBlockers')(), O = new Function(strip(fs.readFileSync(process.argv[3], 'utf8')) + ';return nearBlockers')();
const R = Math.random, box = () => { const x = R() * 200 - 100, z = R() * 200 - 100, w = R() * 3, d = R() * 3; return { x0: x, x1: x + w, z0: z, z1: z + d }; };
const B = Array.from({ length: 3000 }, box), a = { blockers: B }, b = { blockers: B }; let bad = 0, asked = 0, tn = 0, to = 0; const open = [];
for (let k = 0; k < 4000; k++) { const r = R(); if (r < 0.4) { const q = box(); B.push(q); open.push(q); } else if (r < 0.8 && open.length) { const q = open.splice(Math.floor(R() * open.length), 1)[0]; B.splice(B.indexOf(q), 1); } else if (r < 0.82) for (let i = 0; i < 40; i++) B.push(box());
  for (let i = 0; i < 6; i++) { const x = R() * 200 - 100, z = R() * 200 - 100; let t = performance.now(); const n = N(a, x, z); tn += performance.now() - t; t = performance.now(); const o = O(b, x, z); to += performance.now() - t; asked++; if (n.length !== o.length || n.some((q, i) => q !== o[i])) bad++; } }
console.log({ asked, bad, boxes: B.length, newMs: +tn.toFixed(0), oldMs: +to.toFixed(0) });
// a box that's put away and comes back
const c = { x0: -9999, x1: -9999, z0: -9999, z1: -9999 }; B.push(c); N(a, 0, 0); Object.assign(c, { x0: 5, x1: 6, z0: 5, z1: 6 }); for (let i = 0; i < B.length; i++) N(a, 0, 0); console.log('comes back', N(a, 5.5, 5.5).includes(c), 'last', N(a, 5.5, 5.5).at(-1) === c); Object.assign(c, { x0: -9999, x1: -9999, z0: -9999, z1: -9999 }); for (let i = 0; i < 2000; i++) N(a, 0, 0); console.log('kept for when it shuts', N(a, 5.5, 5.5).includes(c));
