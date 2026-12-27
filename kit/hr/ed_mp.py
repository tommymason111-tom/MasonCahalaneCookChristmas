R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/'
def ed(p,L):
    s=open(R+p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:80]); s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('xmas/extras/mincepie.js',[
("&& this.scan.next().done) { this.scan = null; early(this.lost, [], () => !E.dead).catch(() => {}); }",
 "&& this.feel()) { this.scan = null; early(this.lost, [], () => !E.dead).catch(() => {}); }"),
("  * look() {\n    const g = this.E.g, R = g.room, S = g.solid; while (!S || !S.done) yield; yield* this.place(); while (!this.all) yield;",
 "  // (half a thousandth of a second of it a picture, and it can stop after any one feeler: by the tree a single one's a lot of looking, and twenty in one go was a caught picture. `yield true`: nothing more to be done till the next one)\n  feel() { const end = performance.now() + 0.5; do { const r = this.scan.next(); if (r.done) return true; if (r.value) return false; } while (performance.now() < end); return false; }\n  * look() {\n    const g = this.E.g, R = g.room, S = g.solid, floor = (x, z) => this.floor(x, z); while (!S || !S.done) yield true; yield* this.place(); while (!this.all) yield true;"),
("clear = (x, z, r) => { const f = this.floor(x, z); for (let i = 0; i < 6; i++) { _a.set(x, f + 0.006, z);",
 "clear = function* (x, z, r) { const f = floor(x, z); for (let i = 0; i < 6; i++) { yield; _a.set(x, f + 0.006, z);"),
("yield; if (!clear(q[0], q[1], r)) continue;","if (!(yield* clear(q[0], q[1], r))) continue;"),
("const top = (x, z) => { const f = this.floor(x, z); _a.set(x, f + 0.004, z); _b.set(x, f + 1, z); if (!S.hits(_a, _b, 0.16)) return 0; let lo = 0, hi = 0.16; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if",
 "const top = function* (x, z) { const f = floor(x, z), at = () => { _a.set(x, f + 0.004, z); _b.set(x, f + 1, z); }; at(); if (!S.hits(_a, _b, 0.16)) return 0; let lo = 0, hi = 0.16; for (let i = 0; i < 9; i++) { yield; at(); const m = (lo + hi) / 2; if"),
("yield; const h = top(s.x, s.z); if (!h) continue;","yield; const h = yield* top(s.x, s.z); if (!h) continue;"),
("{ yield; const y = top(s.x + dx * (d + k), s.z + dz * (d + k));","{ yield; const y = yield* top(s.x + dx * (d + k), s.z + dz * (d + k));"),
("for (let k = 0; k < N.free.length; k++) { if (!N.free[k]) continue; const c = N.center(k), d = Math.hypot(c.x - T.x, c.y - T.z)",
 "const c = new THREE.Vector2(); for (let k = 0; k < N.free.length; k++) { if (k % 500 === 499) yield; if (!N.free[k]) continue; N.center(k, c); const d = Math.hypot(c.x - T.x, c.y - T.z)"),
("const wide = (x, z) => { const f = this.floor(x, z); for (let i = 0; i < 10; i++) { const c = Math.cos(i * 0.6283), s = Math.sin(i * 0.6283); for (const y of [0.012, 0.05]) { _a.set",
 "const floor = (x, z) => this.floor(x, z), wide = function* (x, z) { const f = floor(x, z); for (let i = 0; i < 10; i++) { const c = Math.cos(i * 0.6283), s = Math.sin(i * 0.6283); for (const y of [0.012, 0.05]) { yield; _a.set"),
("if (Math.abs(this.floor(x + c * 0.11, z + s * 0.11) - f) > 0.004) return false;","if (Math.abs(floor(x + c * 0.11, z + s * 0.11) - f) > 0.004) return false;"),
("{ yield; if (!wide(x, z)) continue;","{ yield; if (!(yield* wide(x, z))) continue;"),
])
