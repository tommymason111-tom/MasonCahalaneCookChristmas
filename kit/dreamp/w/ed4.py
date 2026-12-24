import sys; T=sys.argv[1]
def ed(n,L):
    s=open(T+'/'+n).read()
    for a,b in L:
        assert a in s,(n,a[:90]); s=s.replace(a,b,1)
    open(T+'/'+n,'w').write(s)
ed('make.py',[
("low = p.torso.P[p.torso.F].mean(1)[:, 1] < p.waist + (p.cutas[0] + .55) * k; sh = p.press(tidy(p.torso, low)); sh, legs = p.cinch(sh, p.legs)","sh, legs = p.cinch(tail(p), p.legs)"),
("if o.get('tache'):","if o.get('tache') is not None:"),
("n = 60; u, v = D.s[:, 0] * n, D.s[:, 1] * 3","n = 54; u, v = D.s[:, 0] * n, D.at['v'] * 3"),
("h = h + .010 * back + .006 * bar\n","h = h + .010 * back + .006 * bar; n = unit(n + D.n * (3.0 * back)[:, None])\n"),
])
ed('kit.py',[("def collar(s,",'''def tail(s):
    """the shirt between the vest's hem and the belt, blousing out a little over it"""
    k = s.k; P, F = s.ub; hem_, _, _ = s.outline(P, *s.cutas); N = normals(P, F) * [1, 0, 1]; b = s.waist + 0.10 * k; t = np.clip((P[:, 1] - b) / np.maximum(0.1, P[:, 1] - hem_ - b), 0, 1.6); a = np.arctan2(P[:, 0], P[:, 2]); P = P + unit(N) * (np.sin(np.pi * np.clip(t, 0, 1)) * (0.12 + 0.05 * np.sin(a * 9) + 0.04 * np.sin(a * 17 + 1)) * k)[:, None]
    return clip(Part('shirt', P, F, None, None, 'linen', 1, 1.0), np.minimum(0.34 * k - hem_, P[:, 1] - (s.waist - 0.45 * k)))
def collar(s,''')])
ed('geo.py',[("outline(-taper - r * (1 - np.cos(t)), d - r + r * np.sin(t)) for t in [np.pi / 2 * (i + 1) / seg for i in range(seg)]]","outline(-taper - r * (1 - np.cos(t)), d - r + r * np.sin(t)) for t in [np.pi / 2 * (i + 1) / seg for i in range(seg)]] + [outline(-taper - r - min(w, h) * 0.05, d)]")])
ed('person.py',[("- (s.o.get('vee', 0) + 0.12) * s.k)","- (s.o.get('vee', 0) + 0.42) * s.k)")])
ed('paint.py',[("n = np.round(3 * 2 ** q); v = w * n; i = np.floor(v); u = v - i; j = ((i % n)","n = np.round(3 * 2 ** q); v = w * n; i = np.floor(v); J = lambda i: r[(((i % n) * 5531 + q * 271).astype(int)) % 65536] * 0.7 - 0.35; i = np.where(v < i + J(i), i - 1, np.where(v > i + 1 + J(i + 1), i + 1, i)); lo = i + J(i); u = np.clip((v - lo) / (i + 1 + J(i + 1) - lo), 0, 1); j = ((i % n)"),
("0.0028 * pa + 0.007 * np.sqrt(np.clip(pb, 0, 1)) + 0.016 * np.sqrt(np.clip(pl, 0, 1))","0.0016 * pa + 0.0035 * np.sqrt(np.clip(pb, 0, 1)) + 0.010 * np.sqrt(np.clip(pl, 0, 1))"),
("h += 0.0013 * noise(p, 0.03, 13, 2) + 0.0010 * noise(p, 0.012, 14, 1)","h += 0.0008 * noise(p, 0.03, 13, 2) + 0.0006 * noise(p, 0.012, 14, 1)"),
("h -= 0.0011 * pit","h -= 0.0008 * pit"),
("    # brows: the project's own","    # (the project's painted heads have somebody else's cropped hair on them, dark down behind the ears: evened out to skin)\n    v = p - P.c; back_ = step(np.abs(np.degrees(np.arctan2(v[:, 0], v[:, 2]))), 66, 88) * head * step(y, -1.55, -1.1); cm = step(hf, -0.75, -0.30) * step(hf, 0.16, 0.02) * back_; c = mix(c, tone[None] * (1 + red[:, None] * np.array([.3, -.4, -.4])) * (0.96 + 0.05 * noise(p, 0.12, 11, 3))[:, None], 0.85 * cm * (1 - q if len(near) else 1))\n    # brows: the project's own"),
])
ed('cast.py',[("tache={}","tache=dict(wide=.42, deep=.19)"),("iris=(.075, .105, .115)","iris=(.105, .098, .075)"),("(87, .16), (97, .14), (104, -.30), (112, -.62), (135, -.80), (180, -.84)","(86, .16), (92, .13), (97, -.18), (103, -.52), (112, -.74), (135, -.86), (180, -.90)")])
