B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
p=B+'tools/park/clubin_left.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("lay = 7 if far else 15;","lay = 7 if far else 12;"); r("(7 if far else 13) * (m / .68)","(7 if far else 11) * (m / .68)"); r(".085 if not far else .15, o))",".105 if not far else .15, o))"); r("math.cos(b) * l))], .07, o))","math.cos(b) * l))], .09, o))"); r("5, .05 if not far else .14, .15)","5, .072 if not far else .14, .15)")
r("range(14 if far else 34)","range(14 if far else 30)"); r("range(30 if far else 78): y = .4 + (H - .5) * i / (30 if far else 78)","range(30 if far else 64): y = .4 + (H - .5) * i / (30 if far else 64)"); r("np.linspace(0, 1, 120)","np.linspace(0, 1, 90)")
r("for r in ((0,) if far or k == 'milk' else (0, 1)):","for r in ((0,) if far or k != 'cans' else (0, 1)):")
r("n = 9 if far else 13\n","n = 9 if far else 13 if k != 'bottles' else 11\n")
r("range(3 if not far else 1)","range(2 if not far else 1)"); r("k = 6 if far else 14; pt","k = 6 if far else 10; pt"); r("seed, .045 if not far else .12, .25)","seed, .06 if not far else .12, .25)"); r(".055 if not far else .08, (0, .4 if j == 0 else -.5, 1 if j < 2 else .5)",".065 if not far else .08, (0, .5 if j == 0 else -.4, 1)")
r("range(0 if far else 44)","range(0 if far else 34)"); r("n = 12 if h.far else 26; h.wear('plaster', (190, 156, 92), .8, METAL); Y = 2.1","n = 12 if h.far else 22; h.wear('plaster', (190, 156, 92), .8, METAL); Y = 2.1")
open(p,'w').write(s)
p=B+'js/levels/clubin.js'; s=open(p).read()
r("const TOP = 1.08, BARTOP = [5.677, 6.237, -8.31, -2.76], BACK = 3.3, BEAM = 7.95, BARS = 0.64;      // (the bar's polished top, which shows what's stood on it: from x to x, z to z; the wall behind the bar; the line of the front bar's beam; where the bar's own room stops)","const TOP = 1.08, BARTOP = [5.677, 6.237, -8.31, 2.79], BACK = 3.3;      // (the bar's polished top, which shows what's stood on it: from x to x, z to z; the wall behind the bar, which is the back of the room all the way along)")
r("vec3 room( vec3 p, vec3 r, float rough, float bar ) { vec3 e = bar > 0.5 ? vec3( ${EYES[1].map(num)} ) : vec3( ${EYES[0].map(num)} );","vec3 room( vec3 p, vec3 r, float rough, float bar ) { vec3 e = bar > 1.5 ? vec3( ${EYES[2].map(num)} ) : bar > 0.5 ? vec3( ${EYES[1].map(num)} ) : vec3( ${EYES[0].map(num)} );")
r("vec3( q, bar > 0.5 ? 1.0 : 0.0 )","vec3( q, floor( bar + 0.5 ) )")
r("( vWhat.w > 0.5 ? 0.66 : 0.9 )","( abs( vWhat.w - 1.0 ) < 0.5 ? 0.66 : 0.9 )")
r("(a > this.wall(b) - m && a < R.x1 + m","(a > BACK - m && a < R.x1 + m")
r("  wall(b) { return b < BARS ? BACK : BEAM; }      // (how far back the room goes there: to the wall behind the bar, or, past the bar's end, to the one along under the beam)\n","")
r("    const back = this.wall(p.b), way = D.w / 2 - r;","    const way = D.w / 2 - r;")
r("      if (p.a < back + r) { if (p.b > BARS - r && p.b < BARS + 0.26 && p.a < BEAM - 0.3) { p.b = BARS - r; n(0, -1); } else { p.a = back + r; n(1, 0); } } }","      if (p.a < BACK + r) { p.a = BACK + r; n(1, 0); } }")
r("k === 'room' ? 12 :","k === 'room' ? 12 : k === 'pool' ? 5.5 :")
r("It's about ten drawings","It's about ten drawings") if 0 else None
open(p,'w').write(s)
