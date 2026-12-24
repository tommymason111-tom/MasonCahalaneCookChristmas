R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('levels/clubpool.js',[
("  restCue(now) { const c = this.cue; c.mode = 'rest'; c.hand = null; c.t = 0; const x0","  restCue(now) { const c = this.cue; c.mode = 'rest'; c.hand = null; c.t = 0; this.home(); if (now) { c.at.copy(c.to); c.dir.copy(c.tod); c.t = 1; this.setCue(); } }\n  home() { const c = this.cue, x0"),
])
s=open(R+'levels/clubpool.js').read(); i=s.index("  home() { const c"); j=s.index("\n",i); print(s[i:j])
k=s.index(" if (now) {",i); assert k<j; s=s[:k]+" }"+s[j:]; open(R+'levels/clubpool.js','w').write(s)
ed('xmas/poolview.js',[
("if (this.hitT > 0.5) { T.lie(S.nx, S.nz, 0.3, null, OUT); c.at.y += (POOL.rail + 0.5 - c.at.y) * Math.min(1, dt * 1.2); T.setCue(); }","if (this.hitT > 0.4) { T.home(); const k = 1 - Math.exp(-dt * 5); c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); if (this.hitT < 0.9) c.at.y += dt * 0.6; T.setCue(); }"),
("c.to.copy(c.at); ",""),("const OUT = { at: V(), dir: V() };\n",""),
("S.lines({ v: this.pow > 0.04 ? speed(this.pow) : 2.2 });","S.lines({ v: this.pow > 0.04 ? speed(this.pow) : 2.2, w: this.above ? 1.5 : 1.75 });"),
("      const a = (HB + 0.17) / (tall ? hf : wf), b = (HA + 0.17) / (tall ? wf : hf), h = Math.max(a, b) * (tall ? 1.16 : 1.05); _p.set(0, BED + h, 0); _l.set(0, BED, 0); if (tall) _u.set(0, 0, 1); else _u.set(1, 0, 0); this.hand = -1; this.setNear(Math.max(0.05, h - 0.55)); if (tall) _l.x = _p.x = -0.05; }",
 "      const W = innerWidth, Q = innerHeight, L = tall ? 8 : 132, R = W - 86, A = tall ? 70 : 10, B = Q - 12, px = Math.min((R - L) / ((tall ? HA : HB) * 2 + 0.36), (B - A) / ((tall ? HB : HA) * 2 + 0.36)), h = Q / 2 / (hf * px), sx = ((L + R) / 2 - W / 2) / px, sy = ((A + B) / 2 - Q / 2) / px;      // (the whole table, in what the buttons leave)\n      if (tall) { _p.set(sx, BED + h, sy); _u.set(0, 0, 1); } else { _p.set(sy, BED + h, -sx); _u.set(1, 0, 0); } _l.copy(_p).setY(BED); this.hand = -1; this.setNear(Math.max(0.05, h - 0.55)); }"),
("_p.set(hx - S.nx * D, BED + 0.26 + D * 0.3, hz - S.nz * D); _l.set(hx + S.nx * 0.5, BED, hz + S.nz * 0.5);","_p.set(hx - S.nx * D, BED + 0.34 + D * 0.32, hz - S.nz * D); _l.set(hx + S.nx * 0.4, BED - 0.05, hz + S.nz * 0.4);"),
("#pool-top{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(70px,calc(env(safe-area-inset-top) + 64px))}","#pool-top{position:absolute;left:calc(max(14px,env(safe-area-inset-left)) + 112px);top:max(14px,calc(env(safe-area-inset-top) + 8px))}@media (orientation:landscape){#pool-top{left:max(14px,env(safe-area-inset-left));top:max(70px,calc(env(safe-area-inset-top) + 64px))}#pool-go{bottom:max(76px,calc(env(safe-area-inset-bottom) + 66px))}}"),
])
ed('xmas/poolshot.js',[
("a = o.a ?? 1, bad =","a = o.a ?? 1, W = o.w || 1, bad ="),
("0.0032, c, 0.95 * a, 0.95 * a)","0.0032 * W, c, 0.95 * a, 0.95 * a)"),("0.0036, k, 0.95","0.0036 * W, k, 0.95"),("0.0024, COL.white, 0.6 * a, 0.05 * a)","0.0024 * W, COL.white, 0.7 * a, 0.05 * a)"),
])
