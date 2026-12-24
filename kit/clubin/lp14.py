B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/xmas/poolshot.js'
s=open(B).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("const d = wrap(want - this.yaw - (this.off || 0) * 0), rate","const d = wrap(want - (this.raw ?? this.yaw)), rate")
r(" if (bridge) { CUE.at.copy(c.at).addScaledVector(c.dir, LONG); }\n","\n")
r("this.lay(Math.max(0.004, gap), c.t < 0.3 ? 1 - Math.exp(-dt * 16) : 1);","this.lay(Math.max(0.004, gap), c.t < 0.3 ? 1 - Math.exp(-dt * 16) : 1, bridge ? _a : null);")
r("  lay(back, k = 1) { const c = this.T.cue; this.T.lie(this.nx, this.nz, back, this.spin, CUE);","""  lay(back, k = 1, hand = null) { const c = this.T.cue; this.T.lie(this.nx, this.nz, back, this.spin, CUE);
    if (hand) { _t.copy(CUE.at).addScaledVector(CUE.dir, LONG); _e.subVectors(_t, hand); const f = Math.hypot(_e.x, _e.z), least = Math.asin(-CUE.dir.y), a = clamp(Math.atan2(-_e.y, f), least, 1.0); if (f > 0.2) { CUE.dir.set(this.nx * Math.cos(a), -Math.sin(a), this.nz * Math.cos(a)); CUE.at.copy(_t).addScaledVector(CUE.dir, -LONG); } }      // (it goes through the hand that's holding it)
   """)
r("_t = V(), _q =","_t = V(), _t2 = V(), _e = V(), _q ="); r("const _t2 = V();\n","")
open(B,'w').write(s)
