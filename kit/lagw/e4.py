import sys; sys.path.insert(0,sys.argv[1]); from ed import ed
ed('js/xmas/solid.js',[
 ("between those heights: f(its three corners). For the floor (floortop.js)","between those heights: f(), with its three corners in FLAT (x, y, z each). For the floor (floortop.js)"),
 ("        f(ax, ay, az, bx, by, bz, ex, cy, ez); }","        FLAT[0] = ax; FLAT[1] = ay; FLAT[2] = az; FLAT[3] = bx; FLAT[4] = by; FLAT[5] = bz; FLAT[6] = ex; FLAT[7] = cy; FLAT[8] = ez; f(); }"),
])
t=open('js/xmas/solid.js').read(); i=t.index("export class"); 
# a doc comment may sit right above the class: put it before that
k=t.rfind("\n\n",0,i)+2
t=t[:k]+"export const FLAT = new Float64Array(9);      // (handed over in here: nine numbers given to a function are nine little things made and thrown away, for every face looked at, for every sweet in the air)\n"+t[k:]
open('js/xmas/solid.js','w').write(t)
ed('js/xmas/floortop.js',[
 ("ymax + THINGS, (ax, ay, az, bx, by, bz, cx, cy, cz) => {\n      const d =","ymax + THINGS, () => { const ax = F[0], ay = F[1], az = F[2], bx = F[3], by = F[4], bz = F[5], cx = F[6], cy = F[7], cz = F[8];\n      const d ="),
 ("  const on = (x, z, y, deep = 6) => { if (!solid.done || !solid.nx) return null; let best = -Infinity;\n    solid.flats(x - 0.005, z - 0.005, x + 0.005, z + 0.005, y - deep, y, (ax, ay, az, bx, by, bz, cx, cy, cz) => { const d =","  const O = new Float64Array(4), over = () => { const x = O[0], z = O[1], y = O[2], ax = F[0], ay = F[1], az = F[2], bx = F[3], by = F[4], bz = F[5], cx = F[6], cy = F[7], cz = F[8], d ="),
 ("if (h <= y && h >= y - deep && h > best) best = h; });\n    return best; };","if (h <= y && h >= O[3] && h > best) best = h; }; let best = -Infinity;\n  const on = (x, z, y, deep = 6) => { if (!solid.done || !solid.nx) return null; best = -Infinity; O[0] = x; O[1] = z; O[2] = y; O[3] = y - deep; solid.flats(x - 0.005, z - 0.005, x + 0.005, z + 0.005, y - deep, y, over); return best; };"),
])
t=open('js/xmas/floortop.js').read(); t=t.replace("const TILE = 0.5,","import { FLAT as F } from './solid.js';\nconst TILE = 0.5,",1); open('js/xmas/floortop.js','w').write(t)
ed('js/xmas/moves.js',[
 ("  for (let i = 0, n = P.count; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax","  const A = P.array, w = P.itemSize, flat = !P.isInterleavedBufferAttribute && !P.normalized && A instanceof Float32Array;      // (straight off the list: thirty thousand corners, the first time they move their hands, was a picture on its own)\n  for (let i = 0, n = P.count; i < n; i++) { const x = flat ? A[i * w] : P.getX(i), y = flat ? A[i * w + 1] : P.getY(i), z = flat ? A[i * w + 2] : P.getZ(i), ax"),
])
