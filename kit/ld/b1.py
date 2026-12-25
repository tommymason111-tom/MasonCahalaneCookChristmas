import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/geo.js', [
("import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';", "import { mergeGeometries, mergeAttributes } from 'three/addons/utils/BufferGeometryUtils.js';"),
("export function merge(parts) {\n", """// (three's own mergeGeometries, the same to the last number, a list of numbers at a time (pace.js slowly()): a room's worth in one go held up the headset's hallway. What's out of the ordinary is left to three's)
export function* joined(list) { const a = list[0], names = Object.keys(a.attributes), ix = !!a.index, plain = (g) => !!g.index === ix && !(ix && g.index.isInterleavedBufferAttribute) && !Object.keys(g.morphAttributes).length && Object.keys(g.attributes).length === names.length && names.every(k => g.attributes[k]);
  if (!list.every(plain)) return mergeGeometries(list, false); const g = new THREE.BufferGeometry(); yield;
  if (ix) { let n = 0, from = 0, top = 0, o = 0; for (const q of list) n += q.index.count; const I = new Uint32Array(n); for (const q of list) { const A = q.index.array; for (let j = 0; j < A.length; j++) { const v = A[j] + from; I[o++] = v; if (v > top) top = v; } from += q.attributes.position.count; yield; } g.setIndex(new THREE.BufferAttribute(top >= 65535 ? I : new Uint16Array(I), 1)); }
  for (const k of names) { yield; const m = mergeAttributes(list.map(q => q.attributes[k])); if (!m) return null; g.setAttribute(k, m); } return g; }
export function* mergeBit(parts) { const g = yield* joined(parts); parts.forEach(p => p.dispose()); yield; g.computeBoundingSphere(); return g; }
export function merge(parts) {
"""),
])
rep('js/levels/kit.js', [
("walls.forEach(paintMark); const t = twins(list), m = new THREE.Mesh(merge(t ? t.list : list), walls", "walls.forEach(paintMark); const t = twins(list); await step(); const m = new THREE.Mesh(await slowly(mergeBit(t ? t.list : list)), walls"),
("import { onLeave, step } from '../pace.js';", "import { onLeave, step, slowly } from '../pace.js';"),
("    room.nav = new NavGrid(room);\n    room.tommySpots = room.nav.sampleSpots(spotCount);\n", "    await step(); room.nav = new NavGrid(room);\n    room.tommySpots = await slowly(room.nav.spotsBit(spotCount));\n"),
])
# ---- stand
rep('js/levels/stand.js', [
("import { step } from '../pace.js';", "import { step, slowly } from '../pace.js';"),
("  for (const { mat, list, out: o, windy, doors, movers, firs: trees, greens: grown } of P.values()) { await step();", "  const wait = new Map();      // (which of a shape's triangles are left out is written into its list once, when everything there's to leave out is known. It was all written out again for each)\n  for (const { mat, list, out: o, windy, doors, movers, firs: trees, greens: grown } of P.values()) { await step();"),
("g = list.length > 1 ? mergeGeometries(list, false) : list[0];", "g = list.length > 1 ? await slowly(joined(list)) : list[0];"),
("    for (const [s, at, from, n] of put) aside(room, scene, s, at, m, from, n);\n    for (const p of had) { green.push(p);", "    for (const [s, at, from, n] of put) { await step(); aside(room, scene, s, at, m, from, n, wait); }\n    for (const p of had) { await step(); green.push(p);"),
("(t) => keep(at(t, 0), at(t, 1), at(t, 2), t, p.g))); } }\n", "(t) => keep(at(t, 0), at(t, 1), at(t, 2), t, p.g), wait)); } }\n"),
("(m, from, n, keep) => { hid.push(gone(room, m, from, n, keep)); }, () => { for (const f of hid.splice(0)) f(); });\n", "(m, from, n, keep) => { hid.push(gone(room, m, from, n, keep, wait)); }, () => { for (const f of hid.splice(0)) f(); });\n  for (const lay of wait.values()) { await step(); lay(); }\n"),
("function gone(room, m, from = 0, n = 0, keep = null) {", "// (wait: a Map to put the writing out of its list in, for whoever's got more to leave out of the same shape)\nfunction gone(room, m, from = 0, n = 0, keep = null, wait = null) {"),
("const mine = { from, n, keep }, off = []; for (let t = 0; t < n / 3; t++) if (!keep || !keep(t)) for (let j = 0; j < 3; j++) off.push(", "const out = new Uint8Array(n / 3), mine = { from, n, out }, off = []; for (let t = 0; t < n / 3; t++) if (!keep || !keep(t)) for (let j = out[t] = 1; j <= 3; j++) off.push("),
("G.was[from + t * 3 + j]); if (!off.length)", "G.was[from + t * 3 + j - 1]); if (!off.length)"),
("for (const s of G.L) for (let t = 0; t < s.n / 3; t++) if (!s.keep || !s.keep(t)) out[s.from / 3 + t] = 1;", "for (const s of G.L) for (let t = 0; t < s.out.length; t++) if (s.out[t]) out[s.from / 3 + t] = 1;"),
("  G.L.push(mine); lay(); return () => {", "  G.L.push(mine); if (wait) wait.set(G, () => { if (GONE.get(g) === G) lay(); }); else lay(); return () => {"),
("function aside(room, scene, s, [x, y, z], m, from, n) { const back = gone(room, m, from, n), big", "function aside(room, scene, s, [x, y, z], m, from, n, wait) { const back = gone(room, m, from, n, null, wait), big"),
])
