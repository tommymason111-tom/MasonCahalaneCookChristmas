def ed(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('js/xmas/extras/mincepie.js',[
("if (!p || !p.length) continue; this.spot = { x, z, y: this.floor(x, z) }; return; } }","if (!p || !p.length || this.spots.some(s => Math.hypot(s.x - x, s.z - z) < 0.35)) continue; this.spots.push({ x, z, y: this.floor(x, z) }); if (this.spots.length > 5) return; } }"),
("N = R.nav, S = g.solid, T = R.tree || this.at, A = this.at; if (!N) return; const L = [];","N = R.nav, S = g.solid, T = R.tree || this.at, A = this.at; this.spots = []; if (!N) return; const L = [];"),
("    if (this.big && !this.big.dead) return; const S = this.spot || this.anywhere(),","    if (this.big && !this.big.dead) return; const Q = this.E.o.loose, lie = Q ? Q.list : [], S = this.spot = (this.spots || []).find(s => !lie.some(e => e.mesh && Math.abs(e.mesh.position.y - s.y) < 0.5 && Math.hypot(e.mesh.position.x - s.x, e.mesh.position.z - s.z) < 0.3 + (e.size || 0) / 2)) || (this.spots || [])[0] || this.anywhere(),"),
("// where the massive one goes: on the floor by the tree, somewhere you can walk to, with room all round it, and not right by where you ate the other one","// where the massive one can go: on the floor by the tree, somewhere you can walk to, with room all round it, and not right by where you ate the other one. (Half a dozen, best first: whatever's been left lying about by then isn't to be in the way)"),
])
ed('js/xmas/extras/mincepie_hands.js',[
("_d.set(this.P.fwd.x, 0, this.P.fwd.z); return _d.normalize(); }","_d.set(this.P.fwd.x, 0, this.P.fwd.z); _d.normalize(); if (this.P.flatMode) { const x = _d.x, z = _d.z; _d.set(x * 0.86 - z * 0.51, 0, z * 0.86 + x * 0.51); } return _d; }      // (on a screen, off to the right a bit, so you can see where you're going)"),
])
