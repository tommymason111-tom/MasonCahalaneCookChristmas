def edit(p, L):
    s = open(p).read()
    for a, b in L:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('js/xmas/extras/wardrobe.js', [
("const c = this.from, G = c.g, a = Math.atan2(c.nx, c.nz); for", "const c = this.from, G = c.g, out = Math.atan2(c.nx, c.nz); for"),
("...(walk ? { turn: a } : { yaw: a + Math.PI }) }; }", "...(walk ? { turn: out } : { yaw: out + Math.PI }) }; }"),
("const q = w ? null : ray2.intersectBox(box, _v)", "const q = w || o.z > FRONT - 0.15 ? null : ray2.intersectBox(box, _v)"),
("if (this.P && this.sent === false) this.send(); \n", "if (this.P && this.sent === false) this.send();\n"),
])
