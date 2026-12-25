def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/player.js',[
 ("    this.speed = 0;\n    this.tracked = false;\n    this.offPos","    this.speed = 0;\n    this.fast = new THREE.Vector3(); this.fastT = -10;      // (the quickest it's just been: what a throw goes by)\n    this.tracked = false;\n    this.offPos"),
 ("- (mass || 0.2) * 1.5, 1.3, 2.2);","- (mass || 0.2) * 1.5, TUNING.throwBoost, 2.2);"),
 ("for (const e of h.hist) e.t = -10; h.vel.set(0, 0, 0); h.speed = 0;","for (const e of h.hist) e.t = -10; h.vel.set(0, 0, 0); h.speed = 0; h.fast.set(0, 0, 0); h.fastT = -10;"),
])
