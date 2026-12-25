import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/levels/stand.js', [
("import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';", "import { joined } from '../geo.js';"),
("if (!keep || !keep(t)) for (let j = out[t] = 1; j <= 3; j++) off.push(G.was[from + t * 3 + j - 1]); if (!off.length)", "if (!keep || !keep(t)) { out[t] = 1; for (let j = 0; j < 3; j++) off.push(G.was[from + t * 3 + j]); } if (!off.length)"),
])
rep('js/levels/kit.js', [("import { part, merge, vcLambert, box, cyl, LOOK } from '../geo.js';", "import { part, merge, mergeBit, vcLambert, box, cyl, LOOK } from '../geo.js';")])
# ---- the park's trees
rep('js/levels/park_trees.js', [
("  set(list) {\n    const at = new Map(), L = this.list = list.map((t) => {", "  set(list) { for (const _ of this.setting(list)); }\n  // (a bit at a time: pace.js slowly(). It's not in till the end, and if there's been another list since it's that one that stands)\n  *setting(list) {\n    const turn = this.turn = (this.turn || 0) + 1, over = () => this.turn !== turn || this.dead; let done = 0;\n    const at = new Map(), L = []; for (const t of list) { if (!(++done & 255)) yield; L.push(((t) => {"),
("r: K.w * k * 0.6, d: 0, on: false, flat: false }; });\n", "r: K.w * k * 0.6, d: 0, on: false, flat: false }; })(t)); }\n"),
("    this.n = L.length; this.has = new Set(L.map(t => t.kind)); for (const t of L) { const i", "    yield; for (const t of L) { const i"),
(" this.cells = [...at.values()];\n", " const cells = [...at.values()];\n"),
("    const F = []; for (const c of this.cells) { const R", "    const F = []; for (const c of cells) { yield; const R"),
(" this.fill2 = F.length;\n", "\n"),
("let n = 0; for (const c of this.cells) for (const t of c.L) this.write(A, H, n++, t, t.kind); for (const t of F) this.write(A, H, n++, t, t.kind); g.instanceCount = n;", "let n = 0; for (const c of cells) { yield; for (const t of c.L) this.write(A, H, n++, t, t.kind); } for (const t of F) this.write(A, H, n++, t, t.kind); g.instanceCount = n; if (over()) { g.dispose(); return; }\n    this.list = L; this.n = L.length; this.has = new Set(L.map(t => t.kind)); this.cells = cells; this.fill2 = F.length;"),
])
rep('js/levels/park.js', [
("  trees(L) { this.wood = L; this.forest.set(this.more ? [...L, ...this.more] : L); this.dirty = true; }", "  trees(L) { for (const _ of this.treesBit(L)); }\n  *treesBit(L) { this.wood = L; yield* this.forest.setting(this.more ? [...L, ...this.more] : L); this.dirty = true; }"),
])
# ---- the plants
rep('js/blades.js', [
("export function plan({ x0,", "export function* plan({ x0,"),
("I = m.geometry.index, n = I ? I.count : p.count; for (let t = 0; t < n; t += 3) { const [i, j, q]", "I = m.geometry.index, n = I ? I.count : p.count; for (let t = 0; t < n; t += 3) { if (t % 768 === 0) yield; const [i, j, q]"),
])
rep('js/greens.js', [
("import { step } from './pace.js';", "import { step, slowly, straight } from './pace.js';"),
("  geometry() { const g = new THREE.BufferGeometry(), n = this.p.length / 3;", "  geometry() { return straight(this.shape()); }\n  *shape() { const g = new THREE.BufferGeometry(), n = this.p.length / 3;"),
("g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(this.u), 2, true)); for (const [k, a, K] of [['aN'", "yield; g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(this.u), 2, true)); for (const [k, a, K] of [['aN'"),
("['aW', this.w, Uint8Array]]) g.setAttribute(k, new THREE.BufferAttribute(new K(a), 4, true)); g.setIndex(new THREE.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(this.i), 1)); g.computeBoundingBox();", "['aW', this.w, Uint8Array]]) { yield; g.setAttribute(k, new THREE.BufferAttribute(new K(a), 4, true)); } yield; g.setIndex(new THREE.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(this.i), 1)); yield; g.computeBoundingBox();"),
("export function hedge(S, N, [x0,", "// (a row at a time: pace.js slowly())\nexport function* hedge(S, N, [x0,"),
("  for (const [sg, ax, a, b, at] of faces) { const n", "  for (const [sg, ax, a, b, at] of faces) { yield; const n"),
("y < h - 0.03; y += g * 0.86, r++) for (let u = a + g * (r % 2 ? 0.25 : 0.7); u < b; u += g) { const p = u", "y < h - 0.03; y += g * 0.86, r++) for (let u = a + g * (r % 2 ? 0.25 : 0.7), c = 0; u < b; u += g) { if (!(c++ & 7)) yield; const p = u"),
("    for (let u = a + 0.1; u < b; u += K.edge * U(0.75, 1.25)) { const f", "    for (let u = a + 0.1, c = 0; u < b; u += K.edge * U(0.75, 1.25)) { if (!(c++ & 7)) yield; const f"),
("for (let u = 0.15; u < L; u += K.gap * U(0.8, 1.2)) for (let w = K.gap * 0.6; w < W - 0.05; w += K.gap) { const p", "for (let u = 0.15; u < L; u += K.gap * U(0.8, 1.2)) for (let w = K.gap * 0.6, c = 0; w < W - 0.05; w += K.gap) { if (!(c++ & 7)) yield; const p"),
# the garden
("  constructor(room, scene, S, I, { light, uniforms: more, sunny = [1, 1, 1], sky = null, mood = null, lawn }, back) { this.room = room;", "  *grow(room, scene, S, I, { light, uniforms: more, sunny = [1, 1, 1], sky = null, mood = null, lawn }, back) { this.room = room;"),
("    const g = S.geometry(), all = g.index.array,", "    yield; const g = yield* S.shape(), all = g.index.array,"),
("    const P = this.P = new Float32Array(n * 9), F", "    yield; const P = this.P = new Float32Array(n * 9), F"),
("    const s = this.all = new THREE.Mesh(g, m); s.name = 'the plants';", "    yield; const s = this.all = new THREE.Mesh(g, m); s.name = 'the plants';"),
("const h = this.house = new THREE.Mesh(I.geometry(), m);", "const h = this.house = new THREE.Mesh(yield* I.shape(), m);"),
("    if (lawn) { const g = this.lawn = new Lawn(", "    yield; if (lawn) { const g = this.lawn = new Lawn("),
("this.add(g.mesh); if (room.start) g.follow(room.start.x, room.start.z);", "this.add(g.mesh); yield; if (room.start) g.follow(room.start.x, room.start.z);"),
("  lone(L) { if (!L) return;", "  *lone(L) { if (!L) return;"),
("for (const id in L) L[id] = L[id].geometry(); const w", "for (const id in L) L[id] = yield* L[id].shape(); const w"),
("await step(); ON = new Garden(room, scene, S, I, r, () => { back(); if (r.back) r.back(); }); ON.lone(r.lone); return ON; }", "await step(); const G = new Garden(); await slowly(G.grow(room, scene, S, I, r, () => { back(); if (r.back) r.back(); })); await slowly(G.lone(r.lone)); return ON = G; }"),
])
rep('js/greens_tewkes.js', [("hedge(S, S, [a.x, b.x, a.z, b.z, b.y - 0.03, a.y], {", "await slowly(hedge(S, S, [a.x, b.x, a.z, b.z, b.y - 0.03, a.y], {"), ("gap: 0.125, edge: 0.10 }); await step(); }", "gap: 0.125, edge: 0.10 })); }"),
("  if (room.floorAt) { fallen(S, room, SC); edges(S, room, SC); }", "  if (room.floorAt) { await step(); fallen(S, room, SC); await step(); edges(S, room, SC); await step(); }"),
])
rep('js/greens_sandybay.js', [
("import { plan } from './blades.js';", "import { plan } from './blades.js'; import { slowly } from './pace.js';"),
("function ground(room, scene, boxes) {", "function* ground(room, scene, boxes) {"),
("  const G = plan(B, 0.1, L), K = G.kind, W = G.W, bay = room.park; for (let i = 0; i < K.length; i++) if (K[i]) { const x", "  yield; const G = yield* plan(B, 0.1, L), K = G.kind, W = G.W, bay = room.park; for (let i = 0; i < K.length; i++) { if (!(i & 255)) yield; if (!K[i]) continue; const x"),
("function edges(N, G, boxes, room) {", "function* edges(N, G, boxes, room) {"),
("const i = v * W + u; if (!K[i]) continue; const x", "const i = v * W + u; if (!(i & 63)) yield; if (!K[i]) continue; const x"),
("for (let i = 0; i < n; i++) { const L = b[1] - b[0], D", "for (let i = 0; i < n; i++) { if (!(i & 15)) yield; const L = b[1] - b[0], D"),
("  for (const [x, z, r] of HEAPS(boxes, room)) for", "  for (const [x, z, r] of HEAPS(boxes, room)) { yield; for"),
("fallen(N, G, boxes, room, x + Math.cos(a) * d, z + Math.sin(a) * d); } }\n", "fallen(N, G, boxes, room, x + Math.cos(a) * d, z + Math.sin(a) * d); } } }\n"),
("  for (const b of boxes) { hedge(S, N, b.slice(0, 5), b[5] === 'laurel' ? LAUREL : PRIVET, (x, z) => !covered(x, z, b)); await step(); }", "  for (const b of boxes) await slowly(hedge(S, N, b.slice(0, 5), b[5] === 'laurel' ? LAUREL : PRIVET, (x, z) => !covered(x, z, b)));"),
("  fern(scene, I, gone);\n  const lawn = ground(room, scene, boxes); await step(); edges(N, lawn.G, boxes, room);", "  await step(); fern(scene, I, gone); await step();\n  const lawn = await slowly(ground(room, scene, boxes)); await slowly(edges(N, lawn.G, boxes, room));"),
("  lone.posy = clump(); lone.tuft = rough();\n  if (P && P.more && P.wood) P.trees(P.wood);", "  await step(); lone.posy = clump(); lone.tuft = rough();\n  if (P && P.more && P.wood) await slowly(P.treesBit(P.wood));"),
])
