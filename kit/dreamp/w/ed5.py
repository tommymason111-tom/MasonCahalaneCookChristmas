import sys; p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s; assert a in s,a[:80]; s=s.replace(a,b,1)
r("    const r = this.rag, k = this.ak || 0, HP = r.handPose; if (!(k > 0.001))","    const r = this.rag, k = this.ak || 0, HP = r.handPose; if (HP) this.fingers(HP); if (!(k > 0.001))")
r("\n    if (HP) { const g = this.gripK; for (const s of two ? ['R', 'L'] : ['R']) { const h = HP['lArm' + s]; h.curl = Math.max(h.curl || 0, (s === 'R' ? 0.86 : 0.7) * g); h.mid = Math.max(h.mid || 0, 0.9 * g); if (s === 'R') h.index = 0.5 * g; } }\n","\n")
r("  aimTo(n, v, k) {","""  // a hand hanging loose is never flat: each finger curled a little more than the last; closed round the gun, the first finger on the trigger
  fingers(HP) { const g = this.gripK; for (const s of ['R', 'L']) { const h = HP['lArm' + s]; if (!h) continue; const c = clamp(h.curl || 0, 0, 1), k = s === 'R' || this.hands > 1 ? g : 0, m = (a, b) => { const l = a + (1 - a) * c * 0.8; return l + (b - l) * k; };
    h.index = m(0.20, s === 'R' ? 0.48 : 0.80); h.mid = m(0.27, 0.92); h.ring = m(0.32, 0.95); h.pinky = m(0.38, 0.98); h.thumb = m(0.24, 0.62); } }
  aimTo(n, v, k) {""")
open(p,'w').write(s)
