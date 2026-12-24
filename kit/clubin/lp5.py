B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
p=B+'tools/park/clubin_left.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# finer needles: thin blades that lean forward along the twig, the ones along its top at every other step
r('''            for a in ((s, .15), (-s, .15), (nrm(s * .5 + np.cross(s, t)), .1)) if spread > 2 else ((s, .1), (-s, .1)): w = nrm(a[0] * 1.0 + t * (.55 + .3 * r.random()) + np.array([0, -hang, 0]) + (r.random(3) - .5) * .35); V.append(q[i] + w * l * f * (.8 + .4 * r.random())); N.append(nrm(o + w * .35)); U.append((0, .02)); C.append(col * (1.15 + .35 * r.random())); I.append((b0 + i, b0 + i + 1, len(V) - 1))''',
'''            for a in (s, -s) + ((nrm((s if i % 4 < 2 else -s) * .5 + np.cross(s, t)),) if i % 2 == 0 else ()): w = nrm(a + t * (.75 + .4 * r.random()) + np.array([0, -hang, 0]) + (r.random(3) - .5) * .4); V.append(q[i] + w * l * f * (.75 + .5 * r.random())); N.append(nrm(o + w * .35)); U.append((0, .02)); C.append(col * (1.2 + .5 * r.random())); I.append((b0 + i, b0 + i + 1, len(V) - 1))''')
r("def fir(h, stems, spread, tints,","def fir(h, stems, tints,"); r("fir(h, S, 3, ((34, 92","fir(h, S, ((34, 92"); r("fir(h, S, 3, ((36, 96","fir(h, S, ((36, 96")
r("5, .072 if not far else .14, .15)","5, .042 if not far else .11, .15)"); r("seed, .06 if not far else .12, .25)","seed, .042 if not far else .1, .25)")
r(".105 if not far else .15, o))",".1 if not far else .15, o))"); r("math.cos(b) * l))], .09, o))","math.cos(b) * l))], .08, o))")
open(p,'w').write(s)
p=B+'tools/park/clubin_pack.py'; s=open(p).read()
r("p = M['P'][ids]; lo, hi","p = np.round(M['P'][ids], 4); lo, hi")
open(p,'w').write(s)
