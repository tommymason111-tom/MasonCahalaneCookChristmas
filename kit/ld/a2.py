import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/nav.js', [("import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport { straight } from './pace.js';\n")])
rep('js/xmas/main.js', [
("const roomy = (() => { const n = room.nav, out = [];", "const roomy = await slowly((function* () { const n = room.nav, out = [];"),
("  for (let k = 0; k < F.length; k++) { if (!F[k]) continue; const c = n.center(k); if (room.indoors(c.x, c.y) && clear(k, 1))", "  for (let k = 0; k < F.length; k++) { if (!(k & 4095)) yield; if (!F[k]) continue; const c = n.center(k); if (room.indoors(c.x, c.y) && clear(k, 1))"),
("out.push(p.clone()); } }\n  return out; })();", "out.push(p.clone()); } yield; }\n  return out; })());"),
])
