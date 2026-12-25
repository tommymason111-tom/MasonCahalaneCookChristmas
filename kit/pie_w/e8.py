def ed(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('js/xmas/extras/mincepie.js',[
("if (this.dish) this.dish.visible = false;","if (this.dish) this.dish.visible = false; if (this.glint && this.at) { this.glint.visible = false; this.glint.position.set(this.at.x, this.at.y + 0.055, this.at.z); }"),
("line: 'To grow back, find a massive mince pie. Or it\\'s in the menu'","line: 'To grow back, find a massive mince pie (or use the menu)'"),
])
