def ed(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('js/xmas/extras/mincepie_hands.js',[
("this.mineNow = null; this.boxes","this.mineNow = null; this.go = V(); this.was = V(); this.boxes"),
("const c = h.heldWho, s = _u.copy(h.vel).divideScalar(T.v), n = s.length();","const c = h.heldWho, s = _u.copy(h.vel).sub(T.go).divideScalar(T.v), n = s.length();"),
("const s = _u.copy(h.fast.lengthSq() > h.vel.lengthSq() ? h.fast : h.vel).divideScalar(T.v), n","const s = _u.copy(h.fast.lengthSq() > h.vel.lengthSq() ? h.fast : h.vel).sub(T.go).divideScalar(T.v), n"),
("    this.dt = Math.max(1e-3, dt); const P = this.P, L = this.L, C = this.C, H = this.held; this.round();","    this.dt = Math.max(1e-3, dt); const P = this.P, L = this.L, C = this.C, H = this.held; this.round(); _w.subVectors(P.head, this.was).divideScalar(this.dt); if (_w.lengthSq() < 4) this.go.lerp(_w, Math.min(1, this.dt * 14)); this.was.copy(P.head);      // (go: how fast you're walking. That isn't your arm throwing something)"),
("if (this.on) return; this.on = true; const T = this, P = this.P, L = this.L, C = this.C; this.boxes.clear();","if (this.on) return; this.on = true; const T = this, P = this.P, L = this.L, C = this.C; this.boxes.clear(); this.was.copy(P.head); this.go.set(0, 0, 0);"),
])
