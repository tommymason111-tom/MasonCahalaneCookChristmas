import sys; p=sys.argv[1]; s=open(p).read()
def rep(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep("""F.copy(dir); const wrist = W.copy(fist).addScaledVector(F, -this.palmL());
    twoBone(S0, wrist, L.u, this.wristL(), _c.set(two ? -0.30 : -0.35, -1, -0.10), A, B); this.aimTo('uArmR', A, k); this.aimTo('lArmR', B, k);
    if (HP) { this.wr = true; this.wristTo('R', F, k); }""", """F.copy(dir);
    // (each hand's middle beside the grip and its fingers a bit downhill, as a grip slopes; the forearm rolled some of the way round, so it isn't all wrung out of the wrist)
    const hk = r.height / 1.75, pl = this.palmL(), aR = SLOPE.R, aL = SLOPE.L; W.copy(fist).addScaledVector(F, -pl * Math.cos(aR)); W.x -= F.z * 0.030 * hk; W.z += F.x * 0.030 * hk; W.y += pl * Math.sin(aR);
    twoBone(S0, W, L.u, this.wristL(), _c.set(two ? -0.30 : -0.35, -1, -0.10), A, B); this.aimTo('uArmR', A, k); this.aimTo('lArmR', B, k, 0.6);
    if (HP) { this.wr = true; this.wristTo('R', F, k); }""")
rep("""const S1 = sh('L', _s); twoBone(S1, _p.copy(fist).addScaledVector(F, -this.palmL() * 0.7).add(_c.set(0.035, -0.045, 0)), L.u, this.wristL(), _c.set(0.38, -1, -0.1), A, B); this.aimTo('uArmL', A, k); this.aimTo('lArmL', B, k); }""",
"""const S1 = sh('L', _s); W.copy(fist).addScaledVector(F, -pl * Math.cos(aL)); W.x += F.z * 0.048 * hk; W.z -= F.x * 0.048 * hk; W.y += pl * Math.sin(aL) - 0.014 * hk; twoBone(S1, W, L.u, this.wristL(), _c.set(0.38, -1, -0.1), A, B); this.aimTo('uArmL', A, k); this.aimTo('lArmL', B, k, -0.6); if (HP) this.wristTo('L', F, k); }      // (round the first, palm to palm, thumb up. Left as it came, it was flat under the gun with its thumb hanging down)""")
rep("""h.thumb = m(0.24, 0.62); } }
  aimTo(n, v, k) { const d = this.rag.parts[n].def; _q.setFromUnitVectors(d.dir, v); this""", """h.thumb = m(0.24, s === 'R' ? TH.R : TH.L); h.swing = (s === 'R' ? TH.r : TH.l) * k; } }
  aimTo(n, v, k, roll = 0) { const d = this.rag.parts[n].def; _q.setFromUnitVectors(d.dir, v); if (roll) _q.premultiply(_q2.setFromAxisAngle(v, roll)); this""")
rep("""  // which way the gun points in the hand, as it was scanned: the barrel along the fingers' line, the top of it on the thumb's side
  fist(s) { const c = this.cs['f' + s]; if (c) return c; const r = this.rag, x = r.handAxes['lArm' + s], f = x.along.clone().normalize(), p = x.palm.clone().normalize(), u = V().crossVectors(p, f).normalize(); if (u.z < 0) u.negate(); const right""",
"""  // which way the gun points in the hand, as it was scanned: the barrel along the fingers' line and a bit up from it, the top of it on the thumb's side; its grip level with the
  // middle of the four fingers (not of the whole hand: with the thumb in it too that's higher, and the gun stood up out of the fist)
  fist(s) { const c = this.cs['f' + s]; if (c) return c; const r = this.rag, x = r.handAxes['lArm' + s], f = x.along.clone().normalize(), p = x.palm.clone().normalize(), u = V().crossVectors(p, f).normalize(); if (u.z < 0) u.negate();
    const at = x.wrist.clone().addScaledVector(f, this.palmL()).addScaledVector(p, 0.030 * r.height / 1.75); if (x.f) { let y = 0, n = 0; for (const j in x.f) { y += x.f[j].k.clone().sub(at).dot(u); n++; } at.addScaledVector(u, y / n); } const t = SLOPE[s], f0 = f.clone(); f.multiplyScalar(Math.cos(t)).addScaledVector(u, Math.sin(t)); u.multiplyScalar(Math.cos(t)).addScaledVector(f0, -Math.sin(t)); const right""")
rep("""inv: q.clone().invert(), pos: x.wrist.clone().addScaledVector(f, this.palmL()).addScaledVector(p, 0.030 * r.height / 1.75).sub(""","""inv: q.clone().invert(), pos: at.sub(""")
i=s.index("class Folk"); j=s.rfind("\n",0,i)
s=s[:j+1]+"const SLOPE = { R: 0.30, L: 0.38 }, TH = { R: 0.45, L: 0.30, r: 0, l: 0 };      // (how far down from the barrel each hand's fingers point, and how its thumb lies)\n"+s[j+1:]
open(p,'w').write(s)
