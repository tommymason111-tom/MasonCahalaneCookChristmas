import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/nav.js', [
("""    const out = [], cand = [];
    for (let k = 0; k < this.free.length; k++) {
      if (!this.free[k]) continue;
      const i = k % this.nx, j = Math.floor(k / this.nx);
      let room = true;
      for (let dj = -2; dj <= 2 && room; dj++) for (let di = -2; di <= 2; di++) { const m = (j + dj) * this.nx + (i + di); if (i + di < 0 || i + di >= this.nx || j + dj < 0 || j + dj >= this.nz || !this.free[m]) { room = false; break; } }
      if (room) cand.push(k);
    }
""", """    const out = [], cand = [], F = this.free, X = this.nx, five = new Uint8Array(X);
    // (every square in the middle of five by five free ones, found in one look over the whole plot: five free in a row along it, and that five rows running. Asking all twenty-five round each was most of a slow picture in the headset's hallway, a park this size)
    for (let k = 0, j = 0; j < this.nz; j++) for (let i = 0, run = 0; i < X; i++, k++) { run = F[k] ? run + 1 : 0; if (i < 4) continue; if (run < 5) five[i - 2] = 0; else if (++five[i - 2] >= 5) { five[i - 2] = 5; cand.push(k - 2 - 2 * X); } }
"""),
])
rep('js/levels/kit.js', [("room.tommySpots = await slowly(room.nav.spotsBit(spotCount));", "room.tommySpots = room.nav.sampleSpots(spotCount);")])
rep('js/xmas/main.js', [("(await slowly(room.nav.spotsBit(240)))", "room.nav.sampleSpots(240)")])
rep('js/xmas/details_more1.js', [
("  for (const a of list) { if (!a) continue; const [x, z, rad = 1] = a; const fy = floorY(D, x, z);\n", "  for (const a of list) { if (!a) continue; const [x, z, rad = 1] = a; const fy = floorY(D, x, z), M = D.map, lo = o.lo != null ? fy + o.lo : -9, hi = o.hi != null ? fy + o.hi : 99;\n    // (the wrong height, or the floor when it's a top that's wanted: known from the one square under its middle, before anything's asked about which room it's in. It's most of the places tried, and what fits() would say of them)\n    const may = (xx, zz) => { const i = M.idx(xx, zz); if (i < 0) return false; const y = M.top[i], up = Math.abs(y - M.floor[i]); return !(y < lo || y > hi || (o.floor ? up > 0.02 : up < 0.05)); };\n"),
("lo: o.lo != null ? fy + o.lo : -9, hi: o.hi != null ? fy + o.hi : 99, inside: o.outdoor ? o.inside : (xx, zz) => D.room.indoors(xx, zz)", "lo, hi, inside: o.outdoor ? (xx, zz) => may(xx, zz) && (!o.inside || o.inside(xx, zz)) : (xx, zz) => may(xx, zz) && D.room.indoors(xx, zz)"),
])
