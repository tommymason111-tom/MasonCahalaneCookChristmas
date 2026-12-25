def edit(p, L):
    s = open(p).read()
    for a, b in L:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
edit('js/xmas/extras/wood_look.js', [("z < EDGE.z1 + 2) for (const [a, b]", "z < SIDE + 2) for (const [a, b]")])
edit('js/xmas/extras/wardrobe.js', [("ground, EDGE, LAMP,", "ground, EDGE, SIDE, LAMP,"),
("z1: l[1] + 1.2, y1: 3 }];", "z1: l[1] + 1.2, y1: 3 }, ...[-1, 1].map(s => ({ x0: Math.min(s * 0.72, s * 14), x1: Math.max(s * 0.72, s * 14), z0: SIDE, z1: 9, y1: 4.5 }))];      // (the last two: either side of the wardrobe)")])
