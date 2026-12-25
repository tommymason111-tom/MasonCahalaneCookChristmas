import re,sys
def sub(f, prs):
    s=open(f).read()
    for a,b in prs:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:70]); sys.exit(1)
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('cars_hot.js',[("  // a cut edge: the scorched paint","  // it's in two now: each bit of the line goes with the half it's on\n  share(slot, n, w, s0, s1) { const P = this.P; for (let i = 0; i < this.top; i++) { const o = i * 16; if (P[o + 3] !== slot) continue; const x = (P[o] + P[o + 12]) / 2, y = (P[o + 1] + P[o + 13]) / 2, z = (P[o + 2] + P[o + 14]) / 2, s = x * n.x + y * n.y + z * n.z + w >= 0 ? s0 : s1; for (let j = 0; j < 4; j++) P[o + j * 4 + 3] = s; this.S[s] = Math.min(this.S[s], this.S[slot]); this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); } }\n  // a cut edge: the scorched paint")])
sub('cars_cut.js',[("if (out && S.pane && out.has(S.pane[i / 3])) continue;","if (S.pane && (side || out && out.has(S.pane[i / 3]))) continue;")])
sub('cars.js',[
("  get up() { return this.G.matrix; }\n",""),
("_a.set(c.x, (c.y || 0) + 1.9, c.z); e = T.wrecked(c);","const y = (c.y || 0) + 1.9; e = T.wrecked(c);"),
("_a.set(x, _a.y, z)","_a.set(x, y, z)"),
("p.mesh.geometry = p.was; p.geo.setIndex(null); p.geo.attributes = {};","if (p.mesh.geometry === p.geo) p.mesh.geometry = p.was; p.geo.attributes = {};"),
("W = { c, e: c.body ? null : c,","W = { c, e: c.body ? c.traffic ? null : c.e || null : c,"),
("this.L.push(W); this.of.set(c, W); return W; }","this.L.push(W); this.of.set(c, W); if (W.e && W.e !== c) this.of.set(W.e, W); return W; }"),
("if (!o || !h.src.pane) { h.src.kind === 'glass' && (W.out || (W.out = new Set())).add(h.src.pane ? h.src.pane[h.tri] : -1); return; }","if (!o) { (W.out || (W.out = new Set())).add(h.src.pane[h.tri]); return; }"),
("(W.halves || W.whole)) this.blow(W); }","(W.halves || W.whole || W.no)) this.blow(W); }"),
("boom('tear', _a, 0.9);","glass(_a, 0.9); boom('tear', _a, 0.9);"),
("18, TRIM, 0.08, 2.4); if (this.H.xr)","18, [...PANES, ...TRIM], 0.07, 2.4); if (this.H.xr)"),
("const owner = o.loose","const owner = o.loose") if False else ("const o = W.o || W.c, owner = o.loose || o.traffic || !o.C || W.e ? undefined : o.id,","const o = W.o || W.c, owner = o.loose || o.traffic || W.e ? undefined : o.id,"),
])
sub('smash_lift.js',[
("  spin(k = 1) {","""  // one that's been burnt, bashed or blown up (cars.js): it's back where it lives after a while, like any that's been picked up
  mine(o) { let w = this.L.find(q => q.o === o); if (!w) { w = { o, t: 0, off: 0, home: o.home && !o.loose ? { x: o.home.x, z: o.home.z, ry: o.home.ry } : { x: o.x, z: o.z, ry: o.ry }, barred: o.wreck ? undefined : o.barred }; this.L.push(w); } if (!o.roll2) o.roll2 = new Roll(o); return w; }
  // flung, with nobody's hands on it: punched, or a bang.  v: metres a second   over: right over
  toss(o, v, over = true) { const K = this.K; if (!K || this.it && this.it.o === o) return false; if (o.rk) { o.rk = null; o.body.rotation.set(0, 0, 0); } const w = this.mine(o), R = o.roll2, s = Math.sin(o.ry), c = Math.cos(o.ry), side = v.x * c - v.z * s, T = (v.y + Math.sqrt(v.y * v.y + 19.6 * Math.max(0.1, R.up))) / 9.8, to = over && Math.abs(side) > 1.5 ? -Math.sign(side) * TAU : 0; R.still = true; R.a = turn(R.a); R.p = 0; this.free(o); w.t = 0; w.held = w.lay = false; w.fly = true; w.vx = v.x; w.vz = v.z; R.go(v.y, clamp((to - R.a) / T * 0.97, -6.5, 6.5), side); R.pw = rnd(-1, 1); o.kw = rnd(-1.3, 1.3); K.drift(o); o.kx = v.x; o.kz = v.z; o.up = R.up; o.slip = 1; sfx('whoosh', _p.set(o.x, 2, o.z), 0.9); return true; }
  spin(k = 1) {"""),
("  home(w) { const o = w.o, K = this.K, D = this.D, i = this.L.indexOf(w);","  home(w) { if (this.H.cars) this.H.cars.heal(w.o); const o = w.o, K = this.K, D = this.D, i = this.L.indexOf(w);"),
])
sub('../crash.js',[
("  warm() { const me = this.D.now, g = this.g; if (this.dents","  warm() { const me = this.D.now, g = this.g; if (me && this.dents"),
("else if (n === 3) this.dents.ready(me);","else if (n === 3) { if (me) this.dents.ready(me); }"),
("  // the parked cars you're coming up to (or sat by)","  // (the same with nobody driving: hero/cars.js. -> is there more of it to do?)\n  getReady() { if (this.dead || this.stage > 4) return false; if (!this.busy) this.warm(); return true; }\n\n  // the parked cars you're coming up to (or sat by)"),
])
sub('sky.js',[
("    R.d = best; R.p.copy(from).addScaledVector(dir, best); return R; }","    // (a car: cars.js knows just where. It may have been stopped by the box round one)\n    { const C = this.H.cars, h = C && C.see(from, dir, Math.min(far, best + 4)); if (h && (h.d < best || (R.what === 'solid' && best > h.box - 0.1))) { best = h.d; R.what = 'car'; R.who = R.item = R.it = null; R.n.copy(h.n); } }\n    R.d = best; R.p.copy(from).addScaledVector(dir, best); return R; }"),
])
sub('mighty.js',[
("if (R.what === 'solid') { S.B.mark(0,","if (R.what === 'car') { S.B.lift(0); H.cars.laser('eyes', H.eye, dt); } if (R.what === 'solid') { S.B.mark(0,"),
])
sub('hero.js',[
("(every wall in the place gone through, a sliver a picture: he needn't wait for it, a punch does)\n","(every wall in the place gone through, a sliver a picture: he needn't wait for it, a punch does)\n    if (!this.cars) import('./cars.js').then(m => { if (this.dead || this.cars) return; const C = this.cars = new m.default(this); C.live = !!this.on; return C.load(); }).catch(e => console.warn('hero cars', e));      // (what he does to a car: the same)\n"),
("this.smash.on(); h.on();","this.smash.on(); if (this.cars) this.cars.on(); h.on();"),
("['hero', () => h.off()], ['smash',","['hero', () => h.off()], ['cars', () => this.cars && this.cars.off()], ['smash',"),
("this.guard(this.smash, 'update', dt);","this.guard(this.smash, 'update', dt); this.guard(this.cars, 'update', dt);"),
("for (const it of [this.smash, this.suit,","for (const it of [this.cars, this.smash, this.suit,"),
])
