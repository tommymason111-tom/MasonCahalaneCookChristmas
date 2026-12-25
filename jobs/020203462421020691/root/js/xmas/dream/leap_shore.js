// THE SAND THE PARTY'S ON (the dream): the park's map stops a few metres past the target, and most of the beach party is out beyond it. While the party's there (story.js) this tells the
// park (park.shore) how high the sand is there, and that you can walk and drive about on it, round the stage and the rest of what's stood on it, as far as the sea wall and the water.
//
//   y(x, z)         how high the sand is        on(x, z)   is that spot on it: dry sand by the party, where the map says there's nowhere to stand?
//   push(at, r)     keeps you out of what's stood on it, and on it: 0 it's the map's own business, 1 you're all right, 2 you've been moved
//   clear(x, z)     room for somebody to stand there?        dry(x, z)  is it any of the sand round the party? (a car can go anywhere on it)
import { LAND } from './leap_path.js';
import { land } from './leap_land.js';
const REACH = 58, DEEP = -0.72, BANK = 0.05;

export class Shore {
  constructor(park, solids) { this.P = park; this.L = solids.filter(b => Math.hypot(b.x - LAND.x, b.z - LAND.z) < REACH + 14); this.at = { x: 0, z: 0 }; }
  y(x, z) { return land(x, z); }
  // (a metre inside the map's own edge it's all the map's)
  mine(x, z) { if (Math.abs(x - LAND.x) > REACH || Math.abs(z - LAND.z) > REACH) return false; const f = this.P.field('walk', x, z); return f === null || f < 1; }
  dry(x, z) { if ((x - LAND.x) ** 2 + (z - LAND.z) ** 2 > REACH * REACH) return false; const y = land(x, z); return y > DEEP && y < BANK; }
  on(x, z) { return this.mine(x, z) && this.dry(x, z); }
  push(at, r) {
    if (!this.mine(at.x, at.z)) return 0; const g = this.P.good, X = at.x, Z = at.z;
    if (!this.on(X, Z)) { if (!g || Math.hypot(X - g.x, Z - g.z) > 3 || !this.on(g.x, g.z)) return 0; if (this.on(X, g.z)) at.z = g.z; else if (this.on(g.x, Z)) at.x = g.x; else { at.x = g.x; at.z = g.z; } return 2; }      // (along the edge of it, not stuck to it)
    let moved = 1; for (const b of this.L) { const dx = at.x - b.x, dz = at.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, nx = Math.min(b.hw, Math.max(-b.hw, lx)), nz = Math.min(b.hl, Math.max(-b.hl, lz)), ex = lx - nx, ez = lz - nz, d = Math.hypot(ex, ez); if (d >= r) continue; let ux, uz;
      if (d > 1e-5) { ux = nx + ex / d * r; uz = nz + ez / d * r; } else if (b.hw - Math.abs(lx) < b.hl - Math.abs(lz)) { ux = Math.sign(lx || 1) * (b.hw + r); uz = lz; } else { ux = lx; uz = Math.sign(lz || 1) * (b.hl + r); } at.x = b.x + ux * b.c + uz * b.s; at.z = b.z - ux * b.s + uz * b.c; moved = 2; }
    return moved; }
  clear(x, z) { if (!this.on(x, z)) return false; const a = this.at; a.x = x; a.z = z; for (const b of this.L) { const dx = x - b.x, dz = z - b.z; if (Math.hypot(Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hw), Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hl)) < 0.35) return false; } return true; }
}
