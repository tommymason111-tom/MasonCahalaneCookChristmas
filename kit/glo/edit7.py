def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/xmas/feednan.js',[
 ("    if (this.dz) try { this.dz.update(dt, wantedHeld); }","    // (in the headset you can do both: her treat in one hand, and what you've been asked to do with the other. Then the signs are about that till it's done)\n    const both = wantedHeld && g.renderer.xr.isPresenting && this.dz && !this.dz.T.self && (this.dz.phase === 'do' || (this.dz.phase === 'offer' && this.dz.dist(this.dz.c) < 2.4)), nanNow = wantedHeld && !both; this.gotHers = wantedHeld;\n    if (this.dz) try { this.dz.update(dt, wantedHeld, nanNow); }"),
 ("    const dzt = dz && !wantedHeld ? dz.target() : null;","    const dzt = dz && !nanNow ? dz.target() : null;"),
 ("    else if (dz && !wantedHeld) { kind = 'dz'; }","    else if (dz && !nanNow) { kind = 'dz'; }"),
 ("const ids = FAVOURS.filter(id => Favour.can(this, id));","const ids = FAVOURS.filter(id => Favour.can(this, id) && !(!only && this.gotHers && (id === 'joan' || id === 'teddy')));"),
])
sub('js/xmas/favours.js',[
 ("  update(dt, wantedHeld) {\n","  // (wantedHeld: you've got Nan's food in your hand. nanNow: and it's her the signs are about)\n  update(dt, wantedHeld, nanNow = wantedHeld) {\n"),
 ("this.wantedHeld = wantedHeld; const pr","this.wantedHeld = nanNow; const pr"),
 ("        // walked off? they come after you, twice at the most, and never while you're on your way to Nan with her treat\n        else if (this.dist(c) > (this.vr ? 3.6 : 4.5) && !wantedHeld) { if (","        // walked off? they come after you, twice at the most. On your way to Nan with her treat: they leave you to it\n        else if (this.dist(c) > (this.vr ? 3.6 : 4.5)) { if (wantedHeld) { if ((this.farT += dt) > 3) { this.never(pick(NEVER)); return; } } else if ("),
])
