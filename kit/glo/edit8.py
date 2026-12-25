def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/xmas/favours.js',[
 ("if (h.pos.distanceTo(_d) < 0.15 || h.pos.distanceTo(it.pos) < 0.13) { this.take(h, it); return; }",
  "if (h.pos.distanceTo(_d) < 0.15 || h.pos.distanceTo(it.pos) < 0.13 || (it === this.it && this.T.by && this.T.by(this, h.pos) < 0.13)) { this.take(h, it); return; }"),
 ("    come(f) { TASK.karen.lay(f); },\n","    by(f, q) { const p = f.it.pos; return Math.hypot(q.x - p.x, q.y - clamp(q.y, p.y + 0.12, p.y + 1.22), q.z - p.z); },      // (how far a hand is from the pole: take it anywhere along it)\n    come(f) { TASK.karen.lay(f); },\n"),
])
sub('js/xmas/feednan.js',[
 ("    if (h.v >= 1) { this.melt += dt; if (this.melt <= dt + 1e-6)","    // (never over while you're in the middle of lending someone a hand: they've what she wants for you at the end of it. For so long)\n    const mid = this.dz && !this.dz.ended && !this.dz.T.self && (this.dz.phase === 'do' || this.dz.phase === 'thank') && (this.midT = (this.midT || 0) + (h.v >= 1 ? dt : 0)) < 40; if (h.v < 1) this.midT = 0;\n    if (h.v >= 1) { if (!mid || !this.melt) this.melt += dt; if (this.melt <= dt + 1e-6 && this.meltSaid !== this.fedN) { this.meltSaid = this.fedN;"),
])
