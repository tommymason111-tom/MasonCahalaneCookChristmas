B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
p=B+'tools/park/clubin_left.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("N *= (1 if ring.is_ccw else -1) * -out;","N *= (1 if ring.is_ccw else -1) * out;")
r("side(r, [(0, y1, .3), (-.004, y1 - .005, 0), (-.004, inner, 0)] if edge else [(0, y1, 0), (0, inner, 0)], -1)","side(r, [(0, y1, 1), (edge * .7, y1 - edge * .3, .6), (edge, y1 - edge, .1), (edge, inner, 0)] if edge else [(0, y1, 0), (0, inner, 0)], -1)")
r("with h.at(-6.55, FLOOR, -8.32): longseat","with h.at(-6.55, FLOOR, -7.735): longseat")
r("h.wear('cloth', BAIZE, 0, m=.12)","h.wear('cloth', BAIZE, 0, m=.05)",2)
r("h.quad((-W + b, y0, 0), (-W + b, y0, -D), (-W + b, y1, -D), (-W + b, y1, 0), n=(1, 0, 0)); h.quad((W - b, y0, 0), (W - b, y0, -D), (W - b, y1, -D), (W - b, y1, 0), n=(-1, 0, 0))","c = .0015; h.quad((-W + b + c, y0, 0), (-W + b + c, y0, -D), (-W + b + c, y1, -D), (-W + b + c, y1, 0), n=(1, 0, 0)); h.quad((W - b - c, y0, 0), (W - b - c, y0, -D), (W - b - c, y1, -D), (W - b - c, y1, 0), n=(-1, 0, 0))")
r("y0 + .001,","y0 + .0015,",4); r("y1 - .001,","y1 - .0015,",4)
# the needles: thinner
r("V.append(q[i] + w * l * f * (.75 + .5 * r.random())); N.append(nrm(o + w * .35)); U.append((0, .02)); C.append(col * (1.2 + .5 * r.random())); I.append((b0 + i, b0 + i + 1, len(V) - 1))","k = len(V); V += [q[i] + (q[i + 1] - q[i]) * .6, q[i] + w * l * f * (.75 + .5 * r.random())]; N += [o, nrm(o + w * .35)]; U += [(0, 0), (0, .02)]; C += [col * .6, col * (1.2 + .5 * r.random())]; I.append((b0 + i, k, k + 1))")
r("lay = 7 if far else 12;","lay = 8 if far else 13;")
r("    fir(h, S, ((34, 92, 44)","    S += [([(0, H - .42, 0), (0, H - .16, 0), (0, H + .02, 0)], .1, (math.sin(a), .3, math.cos(a))) for a in ((0, 2.1, 4.2) if not far else (0,))]; h.wear('plaster', (22, 52, 30), .05); h.lathe([(.001, .3), (.3, .34), (.16, 1.15), (.03, H - .16), (.001, H)], 8 if far else 12)      # (its leading shoot; the dark inside of it)\n    fir(h, S, ((34, 92, 44)")
open(p,'w').write(s)
