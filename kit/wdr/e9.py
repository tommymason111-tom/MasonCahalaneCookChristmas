def edit(p, L):
    s = open(p).read()
    for a, b in L:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('js/xmas/extras/away.js', [
("this.sheet = null; this.places = []; }\n", "this.sheet = null; this.places = []; this.took = new Set(); }\n"),
("this.z = P.z; this.empty(); this.log = [];", "this.z = P.z, T = this.took; T.clear(); for (const h of [...p.hands, p.flatHolder]) if (h && h.held && !h.held.dead && !h.held.stick && !h.held.bar && !h.held.tiny) T.add(h.held); this.empty(T); this.log = [];      // (T: the food in your hands comes with you)"),
("this.put(I, 'items', []);", "this.put(I, 'items', [...T]);"),
("...(this.E.keeps || [])]) mine(x); this.sort();", "...(this.E.keeps || [])]) mine(x); for (const it of this.took) K.add(it.obj); this.sort();"),
("log = this.log || []; try { this.empty(); }", "log = this.log || [], T = this.took; try { this.empty(T); }"),
("for (const it of I.items.slice()) I.remove(it);      // (anything of the place's own; the house's is all still waiting)", "for (const it of I.items.slice()) if (!T.has(it)) I.remove(it);      // (anything of the place's own; the house's is all still waiting)"),
("  // nothing and nobody in your hands\n  empty() {", "  // nothing and nobody in your hands (but for what's to be kept)\n  empty(keep = null) {"),
("if (h.held) p.release(h, true);", "if (h.held && !(keep && keep.has(h.held))) p.release(h, true);"),
("    if (p.flatDrop) p.flatDrop();", "    if (p.flatDrop && !(keep && p.flatHolder && keep.has(p.flatHolder.held))) p.flatDrop();"),
])
s = open('js/xmas/extras/away.js').read(); a = "else this.stand1(W.x, W.z, null, W);\n"; assert s.count(a) == 1
s = s.replace(a, a + "    if (I) for (const it of T) if (it.dead) { const i = I.items.indexOf(it); if (i >= 0) I.items.splice(i, 1); I.queueRespawn(it.type); } else if (!it.heldBy) { const h = g.player.head; it.obj.position.set(h.x, h.y - 0.6, h.z); it.prev.copy(it.obj.position); it.vel.set(0, 0, 0); it.resting = false; } T.clear();      // (eaten while you were there: there'll be another one along. Put down there: it's at your feet)\n")
open('js/xmas/extras/away.js', 'w').write(s)
