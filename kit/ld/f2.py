import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/firs.js', [("all = new Uint16Array(j.ni * WAYS * 2)", "all = new Uint16Array(T.reduce((n, t) => n + t[1], 0) * WAYS * 2)")])
rep('js/xmas/main.js', [("() => APP.ui && APP.ui.late()];", "() => renderer.xr.isPresenting && APP.ui && APP.ui.late()];")])
rep('js/xmas/gestures.js', [("import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport { slowly, straight } from '../pace.js';\n")])
