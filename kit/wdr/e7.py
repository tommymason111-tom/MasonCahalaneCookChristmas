def edit(p, L):
    s = open(p).read()
    for a, b in L:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('js/xmas/extras/wardrobe.js', [
("  shutIn() { this.slow(1);", "  // where you can stand in front of it, from side to side (there's a chest of drawers across half of the one at Sandy Bay): as wide a piece as there is with nothing in the way. [from, to], in metres from the middle\n"
 "  room(c) { const G = c.g; if (G.clear) return G.clear; let best = [0, 0], a = null; const L = (this.g.room.blockers || []).filter(b => !b.soft && !b.door && !b.park && !(G.box || []).includes(b) && (b.y0 || 0) < c.f + 1.6 && (b.y1 ?? 9) > c.f + 0.2 && Math.abs((b.x0 + b.x1) / 2 - G.x) < 9 && Math.abs((b.z0 + b.z1) / 2 - G.z) < 9), m = Math.max(0.05, G.half - 0.25);\n"
 "    for (let s = -m; s <= m + 0.04; s += 0.05) { const ok = s <= m && [0.36, 0.55, 0.8].every(n => { const x = G.x + c.nx * n + c.nz * s, z = G.z + c.nz * n - c.nx * s; return !L.some(b => x > b.x0 - 0.23 && x < b.x1 + 0.23 && z > b.z0 - 0.23 && z < b.z1 + 0.23); }); if (ok) { if (a === null) a = s; if (s - a > best[1] - best[0] || best[0] === best[1]) best = [a, s]; } else a = null; } return G.clear = best; }\n"
 "  shutIn() { this.slow(1);"),
("to: () => { const m = Math.max(0, G.half - 0.25), s = walk ? clamp(this.w.s, -m, m) : 0; return", "to: () => { const [a, b] = this.room(c), s = walk ? clamp(this.w.s, a, b) : (a + b) / 2; return"),
("  here() { const A = this.A, c = this.from, G = c.g; this.shutIn(); this.w.t = -9; if (A.was) { A.was.x = G.x + c.nx * 0.5; A.was.z = G.z + c.nz * 0.5; }", "  here() { const A = this.A, c = this.from, G = c.g, [s0, s1] = this.room(c), s = (s0 + s1) / 2; this.shutIn(); this.w.t = -9; if (A.was) { A.was.x = G.x + c.nx * 0.5 + c.nz * s; A.was.z = G.z + c.nz * 0.5 - c.nx * s; }"),
])
