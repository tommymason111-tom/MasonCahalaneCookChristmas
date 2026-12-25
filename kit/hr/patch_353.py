R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
F={}
def ed(p,L):
    s=F.get(p) or open(R+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:140]); s=s.replace(a,b)
    F[p]=s
ed('mighty.js',[("if (this.L) { this.L.dispose(); this.L = null; } if (this.X) this.X.off(); if (this.F) this.F.off(); if (this.S) this.S.stop(); }","if (this.L) this.L.off(); if (this.X) this.X.off(); if (this.F) this.F.off(); if (this.S) this.S.stop(); }\n  dispose() { if (this.L) this.L.dispose(); this.L = null; }      // (the house is shut: hero.js. He's only made once)")])
ed('sunny.js',[("if (this.T) { this.T.dispose(); this.T = null; }","if (this.T) this.T.clear();"),
 ("if (w) w.how('hero', null); }\n","if (w) w.how('hero', null); }\n  dispose() { if (this.T) this.T.dispose(); this.T = null; }\n")])
ed('tinsel.js',[
 ("for (const s of this.sticks) s.off(); if (this.lines) for (const l of this.lines) { l.gone(); for (const m of l.all) m.removeFromParent(); } for (const m of [this.mark, this.hoop]) if (m) m.removeFromParent(); this.parcels && this.parcels.off();\n","for (const s of this.sticks) s.off(); if (this.lines) for (const l of this.lines) l.gone(); for (const m of [this.mark, this.hoop]) if (m) m.visible = false; if (this.parcels) this.parcels.off(); }\n  dispose() { for (const s of this.sticks) s.dispose(); if (this.lines) for (const l of this.lines) for (const m of l.all) m.removeFromParent(); for (const m of [this.mark, this.hoop]) if (m) m.removeFromParent(); if (this.parcels) this.parcels.dispose(); this.more.dispose();\n"),
])
ed('tinsel_stick.js',[("  off() { for (const m of [this.gold, this.pale]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }","  off() { for (const m of [this.gold, this.pale]) if (m) m.visible = false; }\n  dispose() { for (const m of [this.gold, this.pale]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }")])
ed('tinsel_parcel.js',[("for (const q of [...this.loose]) this.undone(q); for (const m of this.spare) {","for (const q of [...this.loose]) this.undone(q); }\n  dispose() { this.off(); for (const m of this.spare) {")])
ed('tinsel_more.js',[("this.pull = null; for (const m of [this.strung, ...this.balls.map(b => b.m), ...this.splats.map(b => b.m)]) if (m) m.removeFromParent();","this.pull = null; this.jobs.length = 0; for (const b of this.balls) b.t = -1; for (const b of this.splats) b.t = -1; for (const m of this.lot()) if (m) m.visible = false; }\n  lot() { return [this.strung, ...this.balls.map(b => b.m), ...this.splats.map(b => b.m)]; }\n  dispose() { for (const m of this.lot()) if (m) m.removeFromParent();")])
ed('snow_hat.js',[("  off() { this.put(true); for (const o of [this.hat, this.goose, this.tape, this.plate, this.flags]) if (o) { o.visible = false; o.removeFromParent(); o.traverse(m => m.geometry && m.geometry.dispose()); } for (const m of [this.mat, this.matB, this.silk, this.cloth]) if (m) m.dispose(); this.falls = []; this.walks = null; this.flagsOn = null; }",
 "  off() { this.put(true); for (const o of [this.hat, this.goose, this.tape, this.plate, this.flags]) if (o) o.visible = false; this.falls = []; this.walks = null; this.flagsOn = null; }\n  dispose() { for (const o of [this.hat, this.goose, this.tape, this.plate, this.flags]) if (o) { o.removeFromParent(); o.traverse(m => m.geometry && m.geometry.dispose()); } for (const m of [this.mat, this.matB, this.silk, this.cloth]) if (m) m.dispose(); }")])
ed('snow.js',[("this.hat.off(); this.more.off(); for (const m of [this.mark, this.string, this.who]) if (m) m.removeFromParent();","this.hat.off(); this.more.off(); for (const m of [this.mark, this.string, this.who]) if (m) m.visible = false; if (this.smoke) { this.smoke.till = 0; this.smoke.mesh.visible = false; } }\n  dispose() { this.hat.dispose(); for (const m of [this.mark, this.string, this.who]) if (m) m.removeFromParent();")])
# ---- the suits
ed('suit.js',[
 ("//   load(id)            its shape and pictures, fetched and on the chip. (Nothing's fetched till a suit's picked)","//   load(id)            its shape and pictures, fetched and on the chip, and kept there till the house is shut: 6 MB each (hero.js says when)      drop(id)   let go of"),
 ("// (only the suit he's in is kept: any other goes, once the last of it's off his hands. The strong ones take half a second to shrink)\nconst spare = (id) => { for (const [k, p] of SETS) if (k !== id) { SETS.delete(k); setTimeout(() => p.then(drop, () => {}), 700); } };\n",""),
 ("constructor(H) { this.H = H; this.kept = []; this.S = null;","constructor(H) { this.H = H; this.have = new Map(); this.S = null;"),
 ("  async load(id) { const S = await set(id); if (this.H.dead) return; await this.fit(S); this.next = S; }\n","  async load(id) { const S = await set(id); if (this.H.dead) return; await this.fit(S); this.have.set(id, S); }\n  // (short of room: that one goes, once the last of it's off his hands. The strong ones take a moment to shrink)\n  drop(id) { const p = SETS.get(id); this.have.delete(id); SETS.delete(id); if (p) setTimeout(() => p.then(drop, () => {}), 700); }\n"),
 ("  on(id) { const S = this.next && this.next.id === id ? this.next : null; this.off(true); this.id = id; this.S = S; if (!S) return; this.next = S; this.hands(","  // (not made yet? Then it goes on the moment it is: hero.js came())\n  on(id) { const S = this.have.get(id) || null; this.off(true); this.id = id; this.S = S; if (!S) return; this.hands("),
 ("this.want = this.k = 0; spare(id); }","this.want = this.k = 0; }"),
 ("this.rags.clear(); if (!quick && S) { if (this.next === S) this.next = null; spare(this.next && this.next.id); } this.id","this.rags.clear(); this.id"),
 ("  off(quick = false) { const S = this.S; for (const m of this.worn)","  off(quick = false) { for (const m of this.worn)"),
 ("  dispose() { this.off(true); this.next = null; for (const m of this.kept) m.dispose(); this.kept = []; }","  dispose() { this.off(true); this.have.clear(); }"),
 ("D.k = Math.min(1, D.k + dt / 0.9);","D.k = Math.min(1, D.k + dt / 0.28);"),
 ("(performance.now() - t0) / 520)","(performance.now() - t0) / 260)"),
 ("setTimeout(back, 540); }","setTimeout(back, 280); }"),
])
s=F['suit.js']
i=s.index("  // the shaders all four need, made ahead."); j=s.index("  async fit(S) {"); s=s[:i]+s[j:]
a="k.bind(m.skeleton, m.bindMatrix); G.add(k); }); await H.ready(G); G.clear(); }"
assert s.count(a)==1
s=s.replace(a,"k.bind(m.skeleton, m.bindMatrix); G.add(k); if (!one) { one = new THREE.SkinnedMesh(S.body, S.mats.body); one.bind(m.skeleton, m.bindMatrix); one.receiveShadow = one.castShadow = true; G.add(one); } }); await H.ready(G); G.clear(); }")
a="  async fit(S) { const H = this.H, G = new THREE.Group();"
assert s.count(a)==1
s=s.replace(a,"  async fit(S) { let one = null; const H = this.H, G = new THREE.Group();")
F['suit.js']=s
for p in F: open(R+p,'w',encoding='utf8').write(F[p])
