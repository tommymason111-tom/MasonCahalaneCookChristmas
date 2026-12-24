R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('levels/clubpool.js',[
("else _m.makeScale(0, 0, 0).setPosition(POOL.x, 0.3, POOL.z);","else _m.makeScale(0, 0, 0).setPosition(POOL.x + 3, 0.3, POOL.z);"),
])
s=open(R+'xmas/poolshot.js').read(); a=s.index("  // the cue behind the white (back: how far off it)"); b=s.index("  play(v) {")
s=s[:a]+'''  // the cue behind the white (back: how far off it); hand: whose it is, if they're holding it, and it goes through that
  lay(back, k = 1, hand = null) { const c = this.T.cue; this.T.lie(this.nx, this.nz, back, this.spin, CUE);
    if (hand) { _t.copy(CUE.at).addScaledVector(CUE.dir, LONG); _e.subVectors(_t, hand); const f = Math.hypot(_e.x, _e.z); if (f > 0.2 && _e.x * this.nx + _e.z * this.nz > 0.7 * f) { const a = clamp(Math.atan2(-_e.y, f), Math.asin(-CUE.dir.y), 1.0), q = Math.cos(a) / f; CUE.dir.set(_e.x * q, -Math.sin(a), _e.z * q); CUE.at.copy(_t).addScaledVector(CUE.dir, -LONG); } }
    c.at.lerp(CUE.at, k); c.dir.lerp(CUE.dir, k).normalize(); this.T.setCue(); }
'''+s[b:]
open(R+'xmas/poolshot.js','w').write(s)
ed('xmas/poolshot.js',[
("//   point        the cue lines itself up behind the white, wherever you're stood, at whatever you point at on the table. Hold the trigger: it draws back; let go: it hits. The longer, the harder",
 "//   point        wherever you're stood, the line goes from the white at whatever you point at on the table. Hold the trigger: the cue goes down behind the white and draws back; let go: it hits. The longer, the harder"),
("c.t += dt; this.sq = !!h.sq; if (this.hit > 0)","c.t += dt; this.sq = !!h.sq; const soft = (r) => (c.t < 0.35 ? 1 - Math.exp(-dt * r) : 1), pose = (n) => { if (this.pose !== n) { this.pose = n; c.t = 0; } }; if (this.hit > 0)"),
("this.aiming = false; this.marks.off(); this.draw = -1; this.inHand(_a, _d, dt); this.new = true; return; }","this.aiming = this.thru = false; this.marks.off(); this.draw = -1; pose(this.hit > 0 ? this.pose : 0); if (this.pose === 0) this.inHand(_a, _d, dt); this.new = true; return; }"),
("    // the white in your hand, so to speak:","    // is the cue in your hand near enough behind the white to be on it? (A bit of give, so it doesn't come and go)\n    if (this.draw < 0 && !this.go) this.thru = bridge || (hd > 0.32 && hd < (this.thru ? 1.45 : 1.36) && hx * this.nx + hz * this.nz > hd * (this.thru ? 0.88 : 0.93) && _a.y > BED - 0.08 && _d.x * this.nx + _d.z * this.nz > 0.7 * Math.hypot(_d.x, _d.z)); const hand = this.thru ? _a : null;\n    // the white in your hand, so to speak:"),
("this.marks.off(); this.lay(0.06); return; } }","this.marks.off(); pose(0); this.inHand(_a, _d, dt); return; } }"),
("this.lay(G.from * (1 - f * f)); this.lines({ v: G.v });","pose(1); this.lay(G.from * (1 - f * f), 1, hand); this.lines({ v: G.v });"),
("    const near = bridge || (hd < 1.7 && hx * this.nx + hz * this.nz > hd * 0.9 && _d.x * this.nx + _d.z * this.nz > 0.8 * Math.hypot(_d.x, _d.z)); let gap","    const near = this.thru, sure = bridge || su > 0.6 && this.top > 0.09 && su * su > 0.75 * _t.subVectors(H[k], old).lengthSq() / (9 * dt * dt); let gap"),
("this.top > 0.05 && u > this.ref - 0.01 && su > 0.35)","this.top > 0.05 && u > this.ref - 0.01 && su > 0.35 && sure)"),
("this.lay(0); if (this.play(v))","this.lay(0, 1, hand); if (this.play(v))"),
("this.aiming = true; this.lay(Math.max(0.004, gap), c.t < 0.3 ? 1 - Math.exp(-dt * 16) : 1, bridge ? _a : null);","this.aiming = true; if (near || this.draw >= 0) { pose(1); this.lay(Math.max(0.004, gap), soft(16), hand); } else { pose(0); this.inHand(_a, _d, dt); }"),
("k = c.t < 0.3 ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 30);","k = c.t < 0.35 ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 30);"),
("c.at.lerp(_t, c.t < 0.3 ? k : 1);","c.at.lerp(_t, c.t < 0.35 ? k : 1);"),
("this.lost = 0; this.new = true; this.off = 0;","this.lost = 0; this.new = true; this.off = 0; this.pose = 0; this.thru = false; this.go = null; this.moving = false;"),
("this.spot = V();","this.spot = V(); this.pose = 0; this.thru = false; this.go = null; this.moving = false; this.off = 0;"),
])
ed('xmas/poolview.js',[
("this.say('Drag to aim. Pull the bar down, and let go to hit', 7);","if (!this.told) { this.told = true; this.say('Drag to aim. Pull the bar down, and let go to hit', 7); }"),
("this.v = speed(k); this.from = k; this.fire = 0; }","this.v = speed(k); this.from = k; this.fire = 0; this.E.say.classList.add('off'); this.sayT = 0; }"),
("S.lay((0.035 + this.from * 0.3) * (1 - f * f));","S.lay((0.035 + this.from * pull) * (1 - f * f));"),
("S.lay(0.035 + this.pow * 0.3,","S.lay(0.035 + this.pow * pull,"),
("const my = S.mine, c = T.cue;","const my = S.mine, c = T.cue, pull = innerHeight > innerWidth ? 0.3 : 0.2;"),
])
