import sys; sys.path.insert(0,sys.argv[1]); from ed import ed
p='js/xmas/club_lift.js'
ed(p,[
 ("import * as THREE from 'three';\n","import * as THREE from 'three';\nimport { step } from '../pace.js';\n"),
 ("function inside(geo, test) {\n","function inside(geo, F) {\n"),
 ("const n = (test(P, a) ? 1 : 0) + (test(P, b) ? 1 : 0) + (test(P, c) ? 1 : 0); if (n) touch.push(i, n); }","const n = F[a] + F[b] + F[c]; if (n) touch.push(i, n); }"),
 ("  find(names, B) {\n    const all = boxed(B), sides = []; for (const name of","  find(names, B) { const G = this.finding(names, B); for (;;) { const r = G.next(); if (r.done) return r.value; } }\n  // (the same with a breather between one shape and the next: some of them have sixty thousand corners. null if the room's gone meanwhile)\n  async finds(names, B) { const G = this.finding(names, B); for (;;) { const r = G.next(); if (r.done) return r.value; await step(); if (!this.ok) return null; } }\n  *finding(names, B) {\n    const sides = []; for (const name of"),
 ("const geo = m.geometry, hue = B.hue && geo.attributes.tint.array, test = hue ? (P, v) => hue[v * 4] === B.hue[0] && hue[v * 4 + 1] === B.hue[1] && hue[v * 4 + 2] === B.hue[2] && all(P, v) : all, tri = inside(geo, test); if (!tri.length) continue;","yield; const geo = m.geometry, tri = inside(geo, corners(geo, B)); if (!tri.length) continue;"),
])
t=open(p).read(); i=t.index("const boxed = (B) =>"); j=t.index("\nclass Part {")
t=t[:i]+"""// which of its corners are in the box (1 or 0 each), all gone through once, in one plain loop: a corner's in half a dozen triangles, and asking for each was most of the time it took
let IN = new Uint8Array(0);
function corners(geo, B) {
  const P = geo.attributes.position.array, n = P.length / 3, hue = B.hue ? geo.attributes.tint.array : null; if (IN.length < n) IN = new Uint8Array(n); const F = IN;
  if (B.lo) { const x0 = B.lo[0], y0 = B.lo[1], z0 = B.lo[2], x1 = B.hi[0], y1 = B.hi[1], z1 = B.hi[2]; for (let v = 0, k = 0; v < n; v++, k += 3) { const x = P[k], y = P[k + 1], z = P[k + 2]; F[v] = x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1 ? 1 : 0; } }
  else { const c = Math.cos(B.yaw), s = Math.sin(B.yaw), X = B.x, Z = B.z, W = B.w, a = B.a, b = B.b, y0 = B.y0, y1 = B.y1; for (let v = 0, k = 0; v < n; v++, k += 3) { const y = P[k + 1], x = P[k] - X, z = P[k + 2] - Z, u = x * c - z * s, w = x * s + z * c; F[v] = y >= y0 && y <= y1 && u <= W && u >= -W && w >= a && w <= b ? 1 : 0; } }
  if (hue) { const h0 = B.hue[0], h1 = B.hue[1], h2 = B.hue[2]; for (let v = 0; v < n; v++) if (F[v] && (hue[v * 4] !== h0 || hue[v * 4 + 1] !== h1 || hue[v * 4 + 2] !== h2)) F[v] = 0; }
  return F;
}
"""+t[j:]
open(p,'w').write(t)
ed('js/xmas/club_darts.js',[
 ("this.left = C.lift.find('end', PULL); this.set = new Darts(C.club); await new Promise(r => setTimeout(r, 0)); this.boards = new Boards(C.club); this.chalk(); await C.E.ready","this.left = await C.lift.finds('end', PULL); if (!C.lift.ok) return; await step(); this.set = new Darts(C.club); await step(); this.boards = new Boards(C.club); await step(); for (const _ of this.boards.drawing(this.S, this.best[this.kind])) await step(); if (!C.lift.ok) return; await C.E.ready"),
 ("  draw(S, best) {\n","  draw(S, best) { for (const _ of this.drawing(S, best)); }\n  *drawing(S, best) {\n"),
 ("slate(g, 22, 22, 468, 724, 5); slate(g, 512, 0, 512, 544, 9);","slate(g, 22, 22, 468, 724, 5); yield; slate(g, 512, 0, 512, 544, 9); yield;"),
 ("    // the games\n    write(","    yield;      // the games\n    write("),
 ("    // this turn\n    write(","    yield;      // this turn\n    write("),
])
ed('js/xmas/club_doors.js',[
 ("  load() {\n    const C = this.C; for (const D of DOORS) { const part = C.lift.find(D.piece, { lo: D.lo, hi: D.hi }); if (!part) continue;","  async load() {\n    const C = this.C; for (const D of DOORS) { const part = await C.lift.finds(D.piece, { lo: D.lo, hi: D.hi }); if (!C.lift.ok) return; if (!part) continue; await step();"),
])
