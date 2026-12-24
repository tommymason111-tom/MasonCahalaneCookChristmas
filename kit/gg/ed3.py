import sys
p='guns_police.js'; t=open(p,encoding='utf8').read()
L=[
("""    // (nothing at all there, so its window's out or its door's open; or something a way in, past whoever's sat there)
    if (!A.on || !A.glass) { const q = T.sorted(c) && this.sat(c, o, d, 0, A.on ? A.d : A.d + 2.6); if (!q) return false; this.reach(c, q, o, d, power, some); return true; }
""","""    // (nothing at all there, or something inside it: its window's out, or its door's open. Whoever's sat there comes first, whatever there is in front of them: a steering wheel's no shield)
    if (!A.on || !A.glass) { if (!T.sorted(c)) return false; const inn = A.on && this.inside(c, A.point), q = (!A.on || inn) && this.sat(c, o, d, A.d - 0.8, A.d + 2.6); if (q) this.reach(c, q, o, d, power, some); else if (inn) this.lodged(A.point, some); return !!(q || inn); }
"""),
("""      const q = this.sat(c, o, d, at, at + 0.03 + next); if (q)""","""      const q = this.sat(c, o, d, at, glass ? at + 0.03 + next : at + 2.6); if (q)"""),
("""if (!glass) { if (some) { G.fx.puff(_p, 0.14, 0.35, 0.34, 0.33, 1); G.sfx.play('thud', _p, 0.45, 1, 0.1); } return true; } }""","""if (!glass) { this.lodged(_p, some); return true; } }"""),
("""  // a window: starred where""","""  lodged(p, some) { if (!some) return; this.G.fx.puff(p, 0.14, 0.35, 0.34, 0.33, 1); this.G.sfx.play('thud', p, 0.45, 1, 0.1); }      // (its seats, its dashboard)
  inside(c, p) { _v.copy(p); c.body.worldToLocal(_v); return Math.abs(_v.x) < 0.68 && _v.y > 0.5 && _v.y < 1.5 && _v.z > -1.85 && _v.z < 0.72; }
  // a window: starred where"""),
]
for a,b in L:
    assert t.count(a)==1, a[:60]; t=t.replace(a,b)
open(p,'w',encoding='utf8').write(t)
