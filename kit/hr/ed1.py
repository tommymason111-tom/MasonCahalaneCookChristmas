import sys
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
def ed(p, L):
    s=open(R+p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('raid.js',[
("""  // somewhere to land: in front of you, where you'll see it, if there's anywhere
  spot(d0, d1, o, wide = 0.9) {
    const H = this.H, e = H.eye, a0 = Math.atan2(H.look.x, H.look.z), f = H.body.floor(e.x, e.z); for (let i = 0; i < 40; i++) { const k = i / 40, a = a0 +""",
"""  // LOOKING FOR SOMEWHERE is a good many goes, each with a look up at the sky and one across from him. All in one picture and that's one you'd feel: so it's a few of them, and on from there in the next (yield), and only ever one of them looking in the same picture.
  //   more() is there time for another?   mine() is it anybody's yet, this picture? then it's yours   seek, lawning, roading, landing: yield* them   spot, lawn, road: the same, all at once (only for what can't wait)
  more() { return performance.now() < this.till; }
  mine() { if (this.taken) return false; this.taken = true; this.till = performance.now() + 0.7; return true; }
  all(G) { const t = this.till; this.till = Infinity; let r = G.next(); while (!r.done) r = G.next(); this.till = t; return r.value; }
  // somewhere to land: in front of you, where you'll see it, if there's anywhere
  spot(d0, d1, o, wide = 0.9) { return this.all(this.seek(d0, d1, o, wide)); }
  *seek(d0, d1, o, wide = 0.9) {
    const H = this.H, e = H.eye; for (let i = 0; i < 40; i++) { if (i && !this.more()) yield; const f = H.body.floor(e.x, e.z), k = i / 40, a = Math.atan2(H.look.x, H.look.z) +"""),
("  road(o) { const H","  *roading(o) { const H"),
("for (let i = 0; i < 60; i++) { const x = rnd(x0, x1)","for (let i = 0; i < 60; i++) { if (i && !this.more()) yield; const x = rnd(x0, x1)"),
("  lawn(o) { const L","  *lawning(o) { const L"),
("for (let i = 0; i < 40; i++) { const x = rnd(L.x0","for (let i = 0; i < 40; i++) { if (i && !this.more()) yield; const x = rnd(L.x0"),
("  land(o, n = 0, d0 = 6.5, d1 = 11) { return n < 2 ? this.spot(this.up ? 9 : d0, d1, o) : this.spot(this.up ? 6 : 4, 16, o, 3.15) || (n > 2 && this.lawn(o)) || (n > 3 && this.road(o)); }",
 "  *landing(o, n = 0, d0 = 6.5, d1 = 11) { return n < 2 ? yield* this.seek(this.up ? 9 : d0, d1, o) : (yield* this.seek(this.up ? 6 : 4, 16, o, 3.15)) || (n > 2 && (yield* this.lawning(o))) || (n > 3 && (yield* this.roading(o))); }"),
("  arrive(q) {","  *arrive(q) {"),
("o = _p, n = q.n || (this.inside ? 2 : 0), ok = (q.easy && !this.met && this.lawn(o)) || this.land(o, n); if (!ok)",
 "o = V(), n = q.n || (this.inside ? 2 : 0), ok = (q.easy && !this.met && (yield* this.lawning(o))) || (yield* this.landing(o, n)); if (!ok)"),
("""    const f = this.F.spawn(q.k, o.x, o.z, Math.atan2(H.eye.x - o.x, H.eye.z - o.z)); if (!f) { q.t = 3; return; } this.due.splice(this.due.indexOf(q), 1); const M = this.add(new this.Mind(this, f, q.k, q.easy));
    // (down out of the sky; or, now and then, over the fence from further off)
    if (!fly && !q.easy && Math.random() < 0.4 && !this.up) { for (let i = 0; i < 12; i++) { const a""",
"""    // (down out of the sky; or, now and then, over the fence from further off)
    let far = null; if (!fly && !q.easy && Math.random() < 0.4 && !this.up) for (let i = 0; i < 12 && !far; i++) { if (!this.more()) yield; const a"""),
("if (!this.open(x, z)) continue; f.pos.set(x, H.body.floor(x, z), z); if (M.leap(o)) { this.din('spot', f.pos, 1); return; } } }\n",
"""if (this.open(x, z)) far = V().set(x, H.body.floor(x, z), z); }
    yield; const f = this.F.spawn(q.k, o.x, o.z, Math.atan2(H.eye.x - o.x, H.eye.z - o.z)); if (!f) { q.t = 3; return; } this.due.splice(this.due.indexOf(q), 1); const M = this.add(new this.Mind(this, f, q.k, q.easy));      // (a picture of its own for the making of it, too)
    if (far) { f.pos.copy(far); if (M.leap(o)) { this.din('spot', f.pos, 1); return; } }
"""),
("  update(dt) {\n    this.t += dt; if (!this.H.on","  update(dt) {\n    this.taken = false; this.t += dt; if (!this.H.on"),
("if ((q.t -= dt) <= 0) { this.arrive(q); break; }","if ((q.t -= dt) <= 0) { if (this.mine() && (q.go || (q.go = this.arrive(q))).next().done) q.go = null; break; }"),
("|| this.under > 30 || !this.spot(8, 12, _p)) return; M.farT = 0;","|| this.under > 30 || !this.mine()) return; if (!this.spot(8, 12, _p)) { M.farT = 2.2; return; } M.farT = 0;"),
])
ed('raid_mind.js',[
("  leap(to = null) { const R = this.R, p = this.f.pos, e = this.H.eye; if (to) this.to.copy(to); else { let ok",
 "  // (nowhere to jump to? Not again for half a second: it's fifty places looked at)\n  leap(to = null) { const R = this.R, p = this.f.pos, e = this.H.eye; if (to) this.to.copy(to); else { if (R.t < (this.leapT || 0) || !R.mine()) return false; this.leapT = R.t + 0.5; let ok"),
])
ed('army.js',[
("  onFoot(q) {","  *onFoot(q) {"),
("e = H.eye; if (this.S.list.length >= MOST) return false; let ok = false; for (let i = 0; i < 26 && !ok; i++) { const a","e = H.eye, o = V(); if (this.S.list.length >= MOST) return false; let ok = false; for (let i = 0; i < 26 && !ok; i++) { if (i && !R.more()) yield; const a"),
("_p.set(e.x + Math.sin(a) * d, 0, e.z + Math.cos(a) * d); ok = R.open(_p.x, _p.z); } if (!ok && !(R.land ? R.land(_p, q.n || 0, 8, 14) : R.spot(8, 14, _p))) return false;",
 "o.set(e.x + Math.sin(a) * d, 0, e.z + Math.cos(a) * d); ok = R.open(o.x, o.z); } if (!ok && !(yield* R.landing(o, q.n || 0, 8, 14))) return false;"),
("    const M = this.man(q.k, _p.x, _p.z); if (!M) return false; this.post(M);","    yield; const M = this.man(q.k, o.x, o.z); if (!M) return false; this.post(M);"),
("  machine(q) {\n    const f = this.air.spawn(q.m); if (!f)","  *machine(q) {\n    const e = this.H.eye, l = Math.atan2(this.H.look.x, this.H.look.z), o = V().set(e.x + Math.sin(l) * 9, 0, e.z + Math.cos(l) * 9), to = q.m === 'truck'; if (to) { yield* this.air.seek(o, 2.4, 8, 15); yield; }      // (where the truck's to come down)\n    const f = to ? this.air.spawn(q.m, o.x, o.z) : this.air.spawn(q.m); if (!f)"),
("if ((q.t -= dt) > 0) continue; if (q.m ? this.machine(q) : this.onFoot(q)) this.due.splice(i, 1); else {",
 "if ((q.t -= dt) > 0) continue; if (!R.mine()) break; const g = (q.go || (q.go = q.m ? this.machine(q) : this.onFoot(q))).next(); if (!g.done) break; q.go = null; if (g.value) this.due.splice(i, 1); else {"),
("R.under < 30 && R.spot(12, 18, _p)) { M.farT = 0;","R.under < 30 && R.mine()) { if (!R.spot(12, 18, _p)) { M.farT = 2.2; continue; } M.farT = 0;"),
])
ed('army_air.js',[
("  // somewhere wide enough for one to come down, in front of him\n  spot(o, r, near, far) { const e = this.H.eye, l = Math.atan2(this.H.look.x, this.H.look.z), G = this.H.raid; for (let i = 0; i < 30; i++) { const a = l +",
 "  // somewhere wide enough for one to come down, in front of him. (seek: a few goes a picture: raid.js more and mine)\n  spot(o, r, near, far) { return this.H.raid.all(this.seek(o, r, near, far)); }\n  *seek(o, r, near, far) { const e = this.H.eye, G = this.H.raid; for (let i = 0; i < 30; i++) { if (i && !G.more()) yield; const l = Math.atan2(this.H.look.x, this.H.look.z), a = l +"),
])
ed('army_air_fly.js',[
("(d < 20 && (f.hover = A.spot(_a, 2.6, 7, 14) ? { x: _a.x, z: _a.z } : { x: p.x, z: p.z })))) {","(d < 20 && over(A, f)))) {"),
("// ---------------------------------------------------------------- THE HELICOPTER\n",
"""// ---------------------------------------------------------------- THE HELICOPTER
// (where it's to stop and let them down: looked for a few goes a picture, and it's still on its way round meanwhile)
function over(A, f) { const R = A.H.raid; if (!R.mine()) return null; if (!f.seek) { f.seekAt = new THREE.Vector3(); f.seek = A.seek(f.seekAt, 2.6, 7, 14); } const g = f.seek.next(); if (!g.done) return null; const p = g.value ? f.seekAt : f.pos; f.seek = null; return f.hover = { x: p.x, z: p.z }; }
"""),
])
ed('round_who.js',[
("if (k === 'truck' && R.inside && !A.air.spot(_a, 2.4, 8, 18)) { this.wait[k] = 2.5; continue; }",
 "if (k === 'truck' && R.inside) { if (!R.mine()) continue; const g = (this.seek || (this.seek = A.air.seek(_a, 2.4, 8, 18))).next(); if (!g.done) continue; this.seek = null; if (!g.value) { this.wait[k] = 2.5; continue; } }"),
])
