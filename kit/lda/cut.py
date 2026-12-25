R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/light/'
import re
def ed(p,L):
    s=open(R+p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+p,'w').write(s)
# ---- the things they hand you
s=open(R+'js/xmas/favprops.js').read()
def sub(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
sub("// ---------------------------------------------------------------- shaping\n","""// ---------------------------------------------------------------- shaping
// (A SHAPE MADE A BIT AT A TIME. Each is one long sum, up to a twentieth of a second of it, and behind the headset's hallway that's a picture that doesn't come. So every piece that's made is put by, and
//  when this go's time is up it stops there (PAUSE). Next go the shape's begun again from the top and handed the pieces it's already got, which takes no time, till it's back where it was: made(), below)
let kept = null, nth = 0, till = 0; const PAUSE = {}, bit = (fn) => (...a) => { if (!kept) return fn(...a); const i = nth++; if (i < kept.length) return kept[i]; if (performance.now() > till) throw PAUSE; return (kept[i] = fn(...a)); };
""")
sub("function P(geo, col, gl = 0.2,","const P = bit((geo, col, gl = 0.2,"); sub("at = null, sub = null) {\n  const g = geo.clone();","at = null, sub = null) => {\n  const g = geo.clone();"); sub("o.setIndex([...g.index.array]); return o; }\nconst join = (L) => { const g = mergeGeometries(L); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true; return g; };","o.setIndex([...g.index.array]); return o; });\nconst join = bit((L) => { const g = mergeGeometries(L); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true; return g; });")
sub("const lathe = (pts, n = 40, a0 = 0, a = TAU) => new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 0), y)), n, a0, a);","const lathe = bit((pts, n = 40, a0 = 0, a = TAU) => new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 0), y)), n, a0, a));")
sub("const tube = (pts, r, n = 24,","const tube = bit((pts, r, n = 24,"); sub("} g.computeVertexNormals(); } return g; };\n","} g.computeVertexNormals(); } return g; });\n")
sub("const cyl = (a, b, h, n = 24, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), ball = (r, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), ring = (R, r, n = 32, k = 10) => new THREE.TorusGeometry(R, r, k, n);","const cyl = bit((a, b, h, n = 24, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open)), ball = bit((r, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7))), ring = bit((R, r, n = 32, k = 10) => new THREE.TorusGeometry(R, r, k, n));")
sub("const slab = (w, h, d, r = 0.004, n = 3) => new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));","const slab = bit((w, h, d, r = 0.004, n = 3) => new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)));")
sub("const flatShape = (pts, d, bevel = 0.002) => {","const flatShape = bit((pts, d, bevel = 0.002) => {"); sub("bevelSegments: 3, curveSegments: 16 }); };","bevelSegments: 3, curveSegments: 16 }); });")
sub("""// (the ones that are drawn for them rather than picked up (favours2.js), ahead of time and one after another: rest() lets the headset's hallway have its
// next picture once a slice of this one's been used: it carries straight on otherwise)
export async function shapesAhead(rest) { for (const id in SHAPE) if (!GEO[id] && (id === 'fvpost' || !id.startsWith('fv'))) { shape(id); await rest(); }
  later(async () => { try { for (const id in SHAPE) if (!GEO[id]) { await rest(); shape(id); } } catch (e) {} }, 5000); }""","""// (one of them, two thousandths of a second at a time. The sums behind it are the same each go: they begin from the same number)
async function made(id, rest) { const from = seed, K = []; while (!GEO[id]) { seed = from; kept = K; nth = 0; till = performance.now() + 2; try { GEO[id] = SHAPE[id](); } catch (e) { if (e !== PAUSE) throw e; } finally { kept = null; } await rest(); } }
// (the ones that are drawn for them rather than picked up (favours2.js), ahead of time and one after another: rest() lets the headset's hallway have its
// next picture once a slice of this one's been used: it carries straight on otherwise. And the sheet they all wear)
export async function shapesAhead(rest) { for (const id in SHAPE) if (id === 'fvpost' || !id.startsWith('fv')) await made(id, rest); sheet(); await rest();
  later(async () => { try { await rest(); for (const id in SHAPE) await made(id, rest); } catch (e) {} }, 5000); }""")
open(R+'js/xmas/favprops.js','w').write(s)
# ---- the electric fire's flames
s=open(R+'js/levels/fittings.js').read()
sub("//   flames(w, h)  ","//   flamesAhead(rest)                          (their picture's worked out dot by dot: a bit at a time, before they're wanted)\n//   flames(w, h)  ")
sub("let FLAME = null;\nconst flamePic = () => { if (FLAME) return FLAME; const W = 448,","let FLAME = null, lighting = null;\nconst flamePic = () => { if (!lighting) lighting = flaming(); while (!FLAME) lighting.next(); return FLAME; };\nexport async function flamesAhead(rest) { if (!lighting) lighting = flaming(); while (!FLAME) { lighting.next(); await rest(); } }\nfunction* flaming() { const W = 448,")
sub("""  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = 1 - (y + 0.5) / H, u = (x + 0.5) / W, uu = u + (nz(u * 26, v * 5) - 0.5) * 0.030 * v; let dark = 1;
    for (const t of T) { const e = v / t.h; if (e >= 1) continue; const wd = t.w * (0.35 + 0.65 * Math.min(1, e * 6)) * Math.pow(1 - e, 0.62), d = Math.abs(uu - t.x - t.a * Math.sin(v * t.f + t.p) * v * 1.6) / wd; if (d < 1) dark *= 1 - 0.80 * Math.pow(1 - d * d, 1.3) * Math.pow(1 - e, 0.40); }
""","""  // (row: how wide each tongue is at this height, how far over it's swayed, how thin it's gone. The same all along the row, so it's only worked out once for each)
  for (let y = 0; y < H; y++) { const v = 1 - (y + 0.5) / H, row = []; for (const t of T) { const e = v / t.h; if (e < 1) row.push(t.x, t.a * Math.sin(v * t.f + t.p) * v * 1.6, t.w * (0.35 + 0.65 * Math.min(1, e * 6)) * Math.pow(1 - e, 0.62), Math.pow(1 - e, 0.40)); } if (y % 8 === 7) yield;
   for (let x = 0; x < W; x++) { const u = (x + 0.5) / W, uu = u + (nz(u * 26, v * 5) - 0.5) * 0.030 * v; let dark = 1;
    for (let i = 0; i < row.length; i += 4) { const d = Math.abs(uu - row[i] - row[i + 1]) / row[i + 2]; if (d < 1) dark *= 1 - 0.80 * Math.pow(1 - d * d, 1.3) * row[i + 3]; }
""")
sub("D[o + 2] = col(q, 3); D[o + 3] = 255; }\n  g.putImageData(im, 0, 0); FLAME = new THREE.CanvasTexture(c); FLAME.colorSpace = THREE.SRGBColorSpace; FLAME.userData.keep = true; return FLAME; };","D[o + 2] = col(q, 3); D[o + 3] = 255; } }\n  g.putImageData(im, 0, 0); FLAME = new THREE.CanvasTexture(c); FLAME.colorSpace = THREE.SRGBColorSpace; FLAME.userData.keep = true; }")
open(R+'js/levels/fittings.js','w').write(s)
# ---- the little details: one that's long can be cut up
ed('js/xmas/details.js',[("const J = () => { const t1 = performance.now(); D.lastPos = null; D.cur = id; try { const r = fn(); if (D.lastPos)","const J = () => { const t1 = performance.now(); D.lastPos = null; D.cur = id; const end = (r) => { if (D.lastPos)"),
 ("typeof r === 'string' ? r : 'could not be placed'); } catch (e) { console.warn('detail ' + id, e); D.note(id, name, false, e.message); } D.times[id] = Math.round(performance.now() - t1); };","typeof r === 'string' ? r : 'could not be placed'); D.times[id] = Math.round(performance.now() - t1); }, bad = (e) => { console.warn('detail ' + id, e); D.note(id, name, false, e.message); D.times[id] = Math.round(performance.now() - t1); };\n      try { const r = fn(); if (r && typeof r.next === 'function') return (function* () { try { end(yield* r); } catch (e) { bad(e); } })(); end(r); } catch (e) { bad(e); } };")])
ed('js/xmas/details_25b.js',[("function cardStrings(D) {","function* cardStrings(D) {"),("    for (const Y of [fy + 1.92, fy + 1.78]) { if (made >= 2) break;\n","    for (const Y of [fy + 1.92, fy + 1.78]) { if (made >= 2) break; yield 1;\n"),
 ("      for (const half of [0.95, 0.75, 0.6]) { for (const off of [0, 0.5, -0.5, 1, -1]) { const hx","      for (const half of [0.95, 0.75, 0.6]) { for (const off of [0, 0.5, -0.5, 1, -1]) { yield 1; const hx"),
 ("    if (!got) continue;\n    makeString(D, got.h","    if (!got) continue; yield 1;\n    makeString(D, got.h")])
ed('js/xmas/details_25.js',[("    const cloud = new Float32Array(w * h); for (let o = 0; o < 4; o++) { const s = 4 << o; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cloud[j * w + i] += (Math.sin(i / w * TAU * s * (0.7 + o * 0.2) + o) * Math.cos(j / h * TAU * s + o * 2) * 0.5 + 0.5) / (o + 1.5); }",
 "    const cloud = new Float32Array(w * h), across = new Float64Array(w); for (let o = 0; o < 4; o++) { const s = 4 << o; for (let i = 0; i < w; i++) across[i] = Math.sin(i / w * TAU * s * (0.7 + o * 0.2) + o); for (let j = 0; j < h; j++) { const down = Math.cos(j / h * TAU * s + o * 2); for (let i = 0; i < w; i++) cloud[j * w + i] += (across[i] * down * 0.5 + 0.5) / (o + 1.5); } }")])
# ---- main.js
ed('js/xmas/main.js',[("import { shapesAhead } from './favprops.js';","import { shapesAhead } from './favprops.js'; import { flamesAhead } from '../levels/fittings.js';"),
 ("if (SEL.mode === 'hangry') { await shapesAhead(still); }      // (what they hand you: made one at a time, before it's all put together)","if (SEL.mode === 'hangry') { await shapesAhead(step); }      // (what they hand you: made a bit at a time, before it's all put together)"),
 ("const had = new Set(scene.children); await shapesAhead(still); mode","const had = new Set(scene.children); await shapesAhead(step); mode"),
 ("await still(); let driving = null; if (room.cars && room.cars.length) try {","// (the cars' shapes, unpacked one at a time first: each is a good few thousand corners)\nfor (const c of room.cars || []) for (const [n, how] of [['', null], ['-in', null], ['-steer', null], ['-wheel', { mid: true }]]) { things.parts(c.id + n, how); await step(); }\nawait still(); let driving = null; if (room.cars && room.cars.length) try {")])
