import re
def sub(f, L):
    t=open(f).read()
    for a,b in L:
        assert t.count(a)>=1, (f, a[:90]); t=t.replace(a,b)
    open(f,'w').write(t)
sub('tools/decor/kit.py', [
("        if glass: s.lathe([(r * .82, .002), (r, .008), (r, h * .5)], n, (.95, .55, .22), LIT, (.5, 0), gloss=.42); s.lathe([(r, h * .5), (r, h * .86), (r * .93, h * .95), (r * .95, h), (r * .88, h)], n, (.80, .84, .84), METAL, (.06, 0), two=True); s.lathe([(.0004, h * .52), (r * .93, h * .52)], n, (1.0, .74, .40), LIT, gloss=.75); s.lathe([(r * 1.02, h * .28), (r * 1.03, h * .29), (r * 1.03, h * .44), (r * 1.02, h * .45)], n, (.62, .50, .32), CLOTH, (.8, 0))\n",
"""        if glass:      # (frosted glass, so it glows all through, brightest up by the flame)
            for y0, y1, c, g in ((.02, .16, (.62, .22, .055), .30), (.16, .34, (.82, .34, .095), .36), (.34, .54, (.95, .48, .16), .42), (.54, .74, (1.0, .60, .25), .50), (.74, .92, (1.0, .66, .32), .52)): s.lathe([(r * (.90 if y0 < .1 else 1), h * y0), (r, h * y1)], n, c, LIT, gloss=g)
            s.lathe([(r, h * .92), (r * 1.035, h * .945), (r * 1.03, h * .985), (r * .92, h * .985), (r * .90, h * .90)], n, (.86, .82, .74), PLAIN, (.7, 0), two=True); s.lathe([(r * .90, h * .84), (.0004, h * .84)], n, (1.0, .74, .38), LIT, gloss=.62); s.lathe([(r * 1.01, h * .30), (r * 1.03, h * .31), (r * 1.03, h * .45), (r * 1.01, h * .46)], n, (.46, .012, .02), CLOTH, (.45, 0)); fl = h * .93
"""),
("s.add(Q, T, METAL, N, (.42, .22), C, two=True)","s.add(Q, T, METAL, N, (.40, .07), C, two=True)"),
])
sub('tools/decor/club.py', [
("n, l = Rp[ok], Rn[ok], np.minimum(Rl[ok], 1.6)","n, l = Rp[ok], Rn[ok], 1.25 * np.tanh(Rl[ok] / 1.25)"),
("return out / np.maximum(w, 1e-6)[:, None]","return np.sqrt((out / np.maximum(w, 1e-6)[:, None]) ** 2 + np.array([.40, .37, .33]) ** 2)      # (and never less than the room's own soft light)"),
("(.40, .012, .03), PLAIN, (1.0, 0))\n    for i in range(6): a = i * 1.1","(.34, .006, .016), PLAIN, (.30, 0))\n    for i in range(6): a = i * 1.1"),
("(1.62, 1.16, .006, (.55, .34, .10)), (1.52, 1.06, .009, (.36, .010, .018)), (1.36, .90, .010, (.55, .34, .10)), (1.33, .87, .011, (.28, .008, .014))","(1.62, 1.16, .006, (.40, .25, .075)), (1.55, 1.09, .009, (.24, .007, .012)), (1.36, .90, .010, (.40, .25, .075)), (1.33, .87, .011, (.19, .005, .010))"),
("tied(w, d, h, .03, None, (.010, .13, .045), .020)","tied(w, d, h, .03, None, (.008, .088, .032), .020)"),
("None, (.44, .010, .018), CLOTH, (.45, 0)); [D.sheet","None, (.30, .008, .014), CLOTH, (.45, 0)); [D.sheet"),
("            z = 1.8 + s * m; D.tube([(13.10, 2.25, z)","            z = 1.8 + s * m\n            if (m, s) in ((3, -1), (4.92, 1), (6.9, 1)): continue      # (the tree, the chair and the board are in front of these)\n            D.tube([(13.10, 2.25, z)"),
("D.wreath(.150, .052, (WARM,), RED, b, 26)","D.wreath(.150, .062, (WARM,), RED, b, 46)"),
("D.wreath(.175, .060, (WARM, REDL), RED, b, 30)","D.wreath(.175, .068, (WARM, REDL), RED, b, 48)"),
("Zb, Zw = (-9.4, -4.75, -.2, 3.75, 8.35, 13.0)","Zb, Zw = (-9.4, -4.75, -.85, 3.95, 8.35, 13.0)"),
("        for z in (Yw[i], Yw[i + 1]):\n            k += 1\n","        for z in (Yw[i], Yw[i + 1]):\n            k += 1; zb = Yb[i] if i != 2 else -.80 if z < 1 else 3.90      # (none of them in front of the banner)\n"),
("A, B = V(b, y(b + .12, Yb[i]), Yb[i]), V(w, y(w - .12, z), z); D.chain","A, B = V(b, y(b + .12, zb), zb), V(w, y(w - .12, z), z); D.chain"),
("A, B = V(b, y(b + .12, Yb[i]), Yb[i]), V(w, y(w - .12, z), z); D.string","A, B = V(b, y(b + .12, zb), zb), V(w, y(w - .12, z), z); D.string"),
])
t=open('tools/decor/club.py').read()
i=t.index("        with D.at(0, .352, -.02, rx=.0): D.lathe("); j=t.index("\n",i); t=t[:i]+t[j+1:]
a="        with D.at(.86, .005, -.05): punch()"; assert a in t
t=t.replace(a,"        with D.at(.80, .005, .20): pudding()\n        with D.at(.88, .005, -.09): punch()").replace("(.70, .24, 1), (1.42, -.24, 1.1)","(.63, .25, 1), (1.42, -.24, 1.1)")
a="def punch():"; t=t.replace(a,'''def pudding():
    """a Christmas pudding, white sauce down it and holly on top"""
    plate(.115, rim=GOLD)
    with D.at(0, .062, 0): D.blob(.072, .058, .072, 16, (.070, .024, .012), uv=(.45, 0))
    for i in range(16): a = i * 2.39996; y = .1 - i / 16 * .75; r = math.sqrt(1 - y * y); D.ball((math.sin(a) * r * .071, .062 + y * .057, math.cos(a) * r * .071), .0050, SATIN, ((.20, .07, .02), (.30, .012, .015), (.035, .012, .008))[i % 3])
    wv = lambda a: .50 + .22 * math.sin(a * 3 + .6) + .16 * math.sin(a * 5 + 2); a = np.arange(21) / 20 * TAU; P, N, T = [], [], []
    for j in range(5):
        for t in a: b = j / 4 * wv(t) * 1.9; r = .0755 * math.sin(b); P.append((math.sin(t) * r, .062 + .0615 * math.cos(b), math.cos(t) * r)); N.append((math.sin(t) * math.sin(b), math.cos(b) + .01, math.cos(t) * math.sin(b)))
    for j in range(4): T += [t for i in range(20) for o in [j * 21 + i] for t in ((o, o + 21, o + 22), (o, o + 22, o + 1))]
    D.add(P, T, PLAIN, N, (.45, 0), (.84, .80, .68), two=True)
    with D.at(0, .122, 0): holly(.044)
'''+a)
open('tools/decor/club.py','w').write(t)
sub('js/xmas/decor_look.js', [
("vC = k < 0.5 ? e * alb : e;","vC = k < 0.5 ? e * alb * 0.95 / ( 1.0 + 0.55 * max( e.r, e.g ) ) : e;      // (fir takes in most of a strong light: it stays green right by a window)"),
("d = pow( u.x, 0.62 ) + pow( u.y, 0.62 ); a = smoothstep( 1.06, 0.62, d + ( n - 0.5 ) * 0.42 ); a = clamp( a * 1.25 - ( 1.0 - a ) * step( 0.62, hash( floor( z * 330.0 ) ) ) * 0.35, 0.0, 1.0 ) * vC.a;","d = pow( u.x, 0.85 ) + pow( u.y, 0.85 ); a = smoothstep( 1.02, 0.40, d + ( n - 0.5 ) * 0.30 ); a = clamp( a * 1.15 - ( 1.0 - a ) * a * 1.6 * hash( floor( z * 420.0 ) ), 0.0, 1.0 ) * vC.a;"),
])
