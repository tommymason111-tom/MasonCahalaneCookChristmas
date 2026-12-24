R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('xmas/poolshot.js',[
("if (Math.hypot(dx, dz) > 0.07) want = Math.atan2(dx, dz); } }",
 "const l = Math.hypot(dx, dz); if (l > 0.07) want = Math.atan2(dx, dz); if (l < 0.45 && hd < 1.5 && _d.x * hx + _d.z * hz > 0.94 * hd * Math.hypot(_d.x, _d.z)) { const hw = Math.atan2(hx, hz), e = wrap(Math.atan2(dx, dz) - hw); want = Math.abs(e) > 1 ? hw : hw + e * THREE.MathUtils.smoothstep(l, 0.05, 0.35); } } }      // (stood behind the white and pointing at it, or not far past it: from your hand through it)"),
])
