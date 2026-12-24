R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('xmas/poolview.js',[
("z-index:23;","z-index:19;"),("z-index:22;","z-index:19;"),
("if (T.d > 3 || p.drive || p.stunned) {","S.local(p.rig.position, _a); if (T.d > 3 || Math.abs(_a.x) > HA + 4 || Math.abs(_a.z) > HB + 4 || p.drive || p.stunned) {"),
("const V = () => new THREE.Vector3(), _p","// (all of it's under the game's own words, its pause button and its menus: #hud is 20)\nconst V = () => new THREE.Vector3(), _p"),
])
ed('levels/clubpool.js',[
("  play(dt, game, hint) { if (this.me)","  play(dt, game, hint) { if (!this.group.visible) { this.d = 99; if (this.me && !this.left) this.me.away(); this.left = true; return; } this.left = false; if (this.me)"),
])
