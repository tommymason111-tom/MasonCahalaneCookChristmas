R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
s=open(R+'xmas/poolshot.js').read(); a=s.index("    // the spin: where the cue, from your back hand"); b=s.index("    // the white in your hand, so to speak")
s=s[:a]+'''    // the spin: the front hand moved a bit up, down or to one side while the back one's kept still (both of them moving is only you getting into place). Near enough the middle is the middle
    if (bridge) { const F = this.front; _e.subVectors(_b, _c); if (this.f0) { _t.subVectors(_e, F); const q = _t.length() / dt, w = H[k].distanceTo(H[(k + 5) % 6]) / dt; if (w < Math.max(0.05, q * 0.4) && q < 1.2) { const Z = this.over; Z.x = clamp(Z.x + _t.x * -this.nz + _t.z * this.nx, -0.055, 0.055); Z.y = clamp(Z.y + _t.y, -0.05, 0.05); } } F.copy(_e); this.f0 = true; const z0 = (v) => Math.sign(v) * clamp((Math.abs(v) - 0.012) / 0.034, 0, 1); let a = z0(this.over.x), b = z0(this.over.y); const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } const e = 1 - Math.exp(-dt * 12); this.spin.side += (a - this.spin.side) * e; this.spin.top += (b - this.spin.top) * e; } else { this.f0 = false; this.spin.side += (0 - this.spin.side) * Math.min(1, dt * 9); this.spin.top += (0.12 - this.spin.top) * Math.min(1, dt * 9); }
'''+s[b:]
open(R+'xmas/poolshot.js','w').write(s)
ed('xmas/poolshot.js',[
("this.slow = 0; this.look = {};","this.slow = 0; this.look = {}; this.front = V(); this.over = new THREE.Vector2(); this.f0 = false; this.spot = V();"),
("this.two = bridge; this.ref = u;","this.two = bridge; this.over.set(0, 0); this.f0 = false; this.ref = u;"),
("this.hit = 0.5; this.pull = 0;","this.hit = 0.5; this.over.set(0, 0); this.pull = 0;"),
("(2.5 + Math.min(34, Math.abs(d) * 700)) * still","(1.9 + Math.min(34, (d / 0.045) ** 2 * 26)) * still"),
("if (t) { const dx = t.x - wx,","this.on = !!t && this.pointed; if (t) { this.spot.copy(t); const dx = t.x - wx,"),
("this.lines({ v: this.draw >= 0 ? speed(this.draw) : 2.2, pow: this.draw, spin: bridge });","this.lines({ v: this.draw >= 0 ? speed(this.draw) : 2.2, pow: this.draw, spin: bridge, w: 1.25, at: !bridge && this.draw < 0 && this.on ? this.spot : null });"),
("if (o.spin) M.face(","if (o.at && Math.abs(o.at.x) < HA && Math.abs(o.at.z) < HB) M.ring(o.at.x, o.at.z, 0.014, COL.hole, 0.8);      // (where you're pointing)\n    if (o.spin) M.face("),
])
