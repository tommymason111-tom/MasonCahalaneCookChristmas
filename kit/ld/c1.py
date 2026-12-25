import sys; sys.path.insert(0, sys.argv[1]); from rep import rep
rep('js/xmas/details_core.js', [
("    for (let r = 0; r <= rad + 1e-6; r += step) {\n", "    // (nowhere near high enough, or the floor when it's a top that's wanted: known from the one square under its middle, before anything's asked about which room it's in. It's most of the places tried)\n    const { lo = -9, hi = 99, floorOnly = false, notFloor = false } = opts, no = (i) => { if (i < 0) return true; const y = this.top[i], f = y - this.floor[i]; return y < lo || y > hi || (floorOnly && Math.abs(f) > 0.02) || (notFloor && Math.abs(f) < 0.05); };\n    for (let r = 0; r <= rad + 1e-6; r += step) {\n"),
("pz = z + Math.sin(a) * r;\n        if (opts.inside", "pz = z + Math.sin(a) * r;\n        if (no(this.idx(px, pz))) continue;\n        if (opts.inside"),
])
rep('js/lightout.js', [
("    for (let i = 0; i < T; i++) { if ((i & 4095) === 4095 && step && performance.now() - t0 > 8) { await step(); t0 = performance.now(); }", "    for (let i = 0; i < T; i++) { if ((i & 2047) === 2047 && step && performance.now() - t0 > 2) { await step(); t0 = performance.now(); }"),
("    g.userData.xmOut = true; if (!got) continue; const whose", "    g.userData.xmOut = true; if (!got) continue; if (step) { await step(); t0 = performance.now(); } const whose"),
("    if (got <= 0) continue; const lm = new Int16Array(cnt * 2);", "    if (got <= 0) continue; if (step) await step(); const lm = new Int16Array(cnt * 2);"),
("BufferAttribute(twinLight(g, lm), 2, true)); if (step && performance.now() - t0 > 8) {", "BufferAttribute(twinLight(g, lm), 2, true)); if (step && performance.now() - t0 > 2) {"),
])
rep('js/occlude.js', [
("if (++c % 1500 === 0) yield;", "if (++c % 400 === 0) yield;"),
("if (++c % 40 === 0) yield; const alongU", "if (++c % 6 === 0) yield; const alongU"),
])
