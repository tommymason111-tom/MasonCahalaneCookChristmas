R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('xmas/poolshot.js',[
("    // the aim: it follows you when your hand's slow","""    // (only a hand that's been still a moment is drawing back: any quicker and you're still getting yourself into place)
    if (this.back <= 0.03) { if (speedy < 0.12) this.set += dt; else if (this.set < 0.15) { this.ref = u; this.back = this.top = 0; } } if (this.was2 !== this.thru) { this.was2 = this.thru; this.set = 0; this.ref = u; this.back = this.top = 0; }
    // the aim: it follows you when your hand's slow"""),
("    if (this.back <= 0.02 && speedy < 0.35) this.ref = u; else {","    if (this.back <= 0.02 && (speedy < 0.35 || this.set < 0.15)) this.ref = u; else {"),
("if (su < -0.12 && this.back < 0.02) this.ref","if (su < -0.12 && this.back < 0.02 && this.set >= 0.15) this.ref"),
("if (this.slow > 3) this.ref += (u - this.ref) * Math.min(1, dt * 2);","if (this.slow > (bridge ? 2 : 0.9)) this.ref += (u - this.ref) * Math.min(1, dt * 4);"),
("this.pose = 0; this.thru = false; this.go = null; this.moving = false; this.off = 0;\n","this.pose = 0; this.thru = this.was2 = false; this.set = 0; this.top = 0; this.go = null; this.moving = false; this.off = 0;\n"),
("this.top = 0; this.new = true; return; }","this.top = this.set = 0; this.new = true; return; }"),
])
