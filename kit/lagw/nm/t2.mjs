import { NavGrid as B } from './nav_t.mjs'; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; let tb = 0, a = 0;
for (let g = 0; g < 14; g++) { const W = 20 + r() * 30, D = 20 + r() * 30, bl = []; for (let i = 0; i < 90; i++) { const x = r() * W, z = r() * D, l = r() < 0.5; bl.push({ x0: x, x1: x + (l ? r() * 6 : 0.2 + r()), z0: z, z1: z + (l ? 0.2 : r() * 5) }); } const b = new B({ bounds: { x0: 0, x1: W, z0: 0, z1: D }, blockers: bl });
  for (let i = 0; i < 250; i++) { const p = [r() * W, r() * D, r() * W, r() * D]; const t1 = performance.now(); b.path(...p); tb += performance.now() - t1; } a += b.T1 || 0; }
console.log({ all: tb.toFixed(0), search: a.toFixed(0) });
