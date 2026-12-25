import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/details_more1.js', [
("for (const a of list) { if (!a) continue; const [x, z, rad = 1] = a; const fy = floorY(D, x, z), M = D.map, lo = o.lo != null ? fy + o.lo : -9, hi = o.hi != null ? fy + o.hi : 99;\n", "for (const a of list) { if (!a) continue; const [x, z, rad = 1] = a; const fy = floorY(D, x, z);\n"),
])
s=open('js/xmas/details_more1.js').read()
i=s.index("    // (the wrong height, or the floor when it's a top that's wanted"); j=s.index("    const s = D.map.place(", i); k=s.index("\n", j)
print(s[j:k])
s=s[:i]+s[j:k].replace("const s = D.map.place(x, z, w, d, h, {","const s = seek(D.map, x, z, w, d, h, {").replace("lo, hi, inside: o.outdoor ? (xx, zz) => may(xx, zz) && (!o.inside || o.inside(xx, zz)) : (xx, zz) => may(xx, zz) && D.room","lo: o.lo != null ? fy + o.lo : -9, hi: o.hi != null ? fy + o.hi : 99, inside: o.outdoor ? o.inside : (xx, zz) => D.room")+s[k:]
a="export function spot(D, list, w, d, h, o = {}) {\n"
assert s.count(a)==1
s=s.replace(a,"""// (the map's own place(), for a spot either side of a wall, and the same one it'd find. It tries tens of thousands of places, and nearly all of them are the wrong height, or the floor when it's a top that's wanted: that's known from the one square
//  under its middle, before anything's asked about which room it's in. Asked the other way about, one ornament held up three pictures of the headset's hallway)
function seek(M, x, z, w, d, h, o) {
  const { top, floor, nx, nz, x0, z0, cell } = M, { rad, ry, step, phase, lo, hi, inside } = o, tries = [ry, ry + Math.PI / 2];
  for (let r = 0; r <= rad + 1e-6; r += step) { const n = r === 0 ? 1 : Math.max(6, Math.round(TAU * r / step));
    for (let k = 0; k < n; k++) { const a = k / n * TAU + phase, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, i = Math.floor((px - x0) / cell), j = Math.floor((pz - z0) / cell); if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
      const c = j * nx + i, y = top[c], up = Math.abs(y - floor[c]); if (y < lo || y > hi || (o.floorOnly && up > 0.02) || (o.notFloor && up < 0.05) || (inside && !inside(px, pz))) continue;
      for (const t of tries) { const at = M.fits(px, pz, w, d, t, h, o); if (at != null) { M.mark(px, pz, w, d, t); return { x: px, y: at, z: pz, ry: t }; } } } }
  return null; }
"""+a)
open('js/xmas/details_more1.js','w').write(s)
