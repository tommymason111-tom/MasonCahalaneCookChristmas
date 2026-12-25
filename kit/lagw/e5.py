import sys; sys.path.insert(0,sys.argv[1]); from ed import ed
ed('js/farcopy.js',[
 ("    if (!this.list) { if (Math.hypot","    if (this.raw) { this.sizes(cast); return; }\n    if (!this.list) { if (Math.hypot"),
 ("const W = this.scene.userData.walls, walls = new Set(W ? W.srcs.map(s => s.o) : []), L = this.list = []; this.same = new Map();","const W = this.scene.userData.walls, walls = new Set(W ? W.srcs.map(s => s.o) : []), L = this.raw = []; this.list = []; this.same = new Map();"),
 ("      if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); L.push({ o, near: g, far: null, n, size: o.matrixWorld.getMaxScaleOnAxis(), off: o.parent === this.scene ? 1 : 3 }); });\n","      L.push({ o, near: g, far: null, n, size: o.matrixWorld.getMaxScaleOnAxis(), off: o.parent === this.scene ? 1 : 3 }); }); return true;\n  }\n  // (how big each one is, a couple of thousandths of a second's worth at a time, and then they're started on)\n  sizes(cast) {\n    const L = this.list, t = performance.now(); while (this.raw.length) { const r = this.raw.shift(), g = r.near; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); L.push(r); if (performance.now() - t > 1.5) return; } this.raw = null;\n"),
 (".sort((a, b) => b.n - a.n); this.next(); return true;",".sort((a, b) => b.n - a.n); this.next();"),
 ("  dispose() { this.dead = true; this.stop();","  dispose() { this.dead = true; this.raw = null; this.stop();"),
])
ed('js/xmas/extras/plug_octo.js',[
 ("  constructor(things) {\n","  constructor(things) { if (things) for (const _ of this.build(things)); }\n  // (the same a piece at a time, with a breather between: await Octo.slowly(things, step))\n  static async slowly(things, step) { const o = new Octo(null); for (const _ of o.build(things)) await step(); return o; }\n  *build(things) {\n"),
 ("    root.updateMatrixWorld(true);\n","    root.updateMatrixWorld(true); yield;\n"),
 ("    put('pl-octo', head, () => [1, 0, 0]); this.eyes","    put('pl-octo', head, () => [1, 0, 0]); yield; this.eyes"),
 ("    this.arms.forEach((A, i) => put('pl-arm',","    for (const [i, A] of this.arms.entries()) { put('pl-arm',"),
 ("return [b, b + 1, f - j]; }));\n","return [b, b + 1, f - j]; }); yield; }\n"),
])
ed('js/xmas/extras/plug.js',[
 ("K.octo = new Octo(things); K.octo.mesh","K.octo = await Octo.slowly(things, step); if (this.dead) { this.scrap(K); return; } K.octo.mesh"),
 ("    const bead = things.parts('pl-bead')[0];","    await step(); const bead = things.parts('pl-bead')[0];"),
 ("    // (being under the water: everything goes blue.","    await step();\n    // (being under the water: everything goes blue."),
])
ed('js/xmas/extras/extras.js',[
 ("  async ready(o) { const R = this.o.renderer; if (R.compileAsync)","  // (one shader, one picture and one shape to a picture: early.js. A big picture sent along with everything else held that one up)\n  async ready(o) { const R = this.o.renderer; if (await early(o, [], () => !this.dead) !== false) return; if (R.compileAsync)"),
 ("import { Popup } from './popup.js';\n","import { Popup } from './popup.js';\nimport { early } from '../../early.js';\n"),
])
ed('js/early.js',[
 ("  if (!G) return; const { renderer, camera, scene } = G;","  if (!G) return false; const { renderer, camera, scene } = G;"),
 ("let G = null; export const earlyFor = (game) => { G = game; }; onLeave(() => { G = null; });","let G = null; export const earlyFor = (game) => { G = game; quick(game.renderer); }; onLeave(() => { G = null; });\n// (ASKING FOR A SHADER went through everything there is, every time, looking for what lights are on: thousands of things, for each one of them. The lights are looked for\n//  once, and remembered for a third of a second: which of them are on is still asked each time)\nfunction quick(R) {\n  if (!R || R.__quick) return; R.__quick = true; const real = R.compile; let of = null, at = 0, L = [];\n  R.compile = function (o, cam, into = null) {\n    if (!into || into === o || !into.isScene || !G || G.scene !== into) return real.call(this, o, cam, into); const t = performance.now(); if (of !== into || t - at > 330) { of = into; at = t; L = []; into.traverse(q => { if (q.isLight) L.push(q); }); }\n    into.traverseVisible = (f) => { for (const l of L) { let q = l; while (q && q !== into && q.visible) q = q.parent; if (q === into && into.visible) f(l); } };\n    try { return real.call(this, o, cam, into); } finally { delete into.traverseVisible; if (!G) { L = []; of = null; } }\n  };\n}"),
])
