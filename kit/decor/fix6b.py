def edit(f, subs):
    t=open(f).read()
    for a,b in subs: assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w').write(t)
t=open('park.py').read()
# the save line was on the end of the D.marks line
i=t.index("def clubhouse():"); j=t.index("PLACES = dict("); 
t=t[:i]+'''def clubhouse():
    D.lot(-233.5, 113, 3)
    with D.at(-233.5, 0, 113.0, ry=.2): talltree()
    for x, z, ry, s, c in ((-229.6, 112.4, -.2, 1.5, RED), (-228.6, 114.2, -.5, 1.05, GREEN)):
        with D.at(x, 0, z, ry=ry): glowman(s, scarf=c); D.solid(0, 0, .42 * s, .42 * s, 0, s)
    D.lot(-240, 111, 4)
    for i in range(6):
        with D.at(-239.0 - i * .30, 0, 106.4 + i * 1.9, ry=RY + math.pi / 2): cane(1.25, .036, s=1 if i % 2 else -1)
    # by the clubhouse's front doors, in its own metres (its doors at 14, 1.8, the picnic tables either side): the crib over against the railings, looking at them; the post box and the bin at the ends of the porch's two little walls
    p, t, _ = BUILT['clubhouse']['near']; b = BVHTree.FromPolygons(p.tolist(), t.tolist()); top = lambda x, z: b.ray_cast(Vector((x, 9, z)), Vector((0, -1, 0)))[0][1]; front = lambda y, z: b.ray_cast(Vector((22, y, z)), Vector((-1, 0, 0)))[0]
    xz = CW(15.5, 1.8); D.lot(*xz, 3)
    with D.at(-269.46, 0, 72.61, ry=RY):
        for x, z, f in ((16.62, 3.36, postbox), (16.62, .16, bin_)):
            with D.at(x, 0, z, ry=math.pi / 2): f()
        for z in (.18, 3.42):
            with D.at(14.72, 0, z): potted(1.45, (WARM,), (.05, .05, .055), n=96); D.solid(0, 0, .5, .5, 0, 1.3)
        Z = np.linspace(-1.05, 4.65, 25); e = max(q[0] for q in (front(3.3, z) for z in (1.6, 2.0)) if q) if front(3.3, 1.8) else 16.2; zs = [z for z in Z]; X = max(front(3.0, 1.8 + s * .55)[0] for s in (-1, 1)); edge = max(x for x in np.arange(14.5, 17.5, .05) if (b.ray_cast(Vector((x, 9, 1.8)), Vector((0, -1, 0)))[0] or V(0, 0, 0))[1] > 3.2); P = [V(edge + .03, top(edge - .10, z) - .06, z) for z in Z if abs(top(edge - .10, z) - top(edge - .10, 3.6 - z)) < .5 and top(edge - .10, z) > 2.2]; print('   porch: front', round(X, 2), 'edge', round(float(edge), 2), 'from', P[0].round(2), 'to', P[-1].round(2))
        P = np.array(P); D.rope(P, .085, 20, back=(-1, 0, 0), bulbs=9, hue=(WARM,), balls=(2.2, (.035, .045), ((GLASS, RED), (GLASS, GOLD)))); D.bow(P[len(P) // 2] + V(.12, -.10, 0), .26, (1, 0, 0), RED, 1.5); [D.bow(q + V(.12, 0, 0), .17, (1, 0, 0), RED, 1.4) for q in (P[0], P[-1])]
        with D.at(X + .02, 2.98, 1.8, ry=math.pi / 2): D.wreath(.34, .105, (WARM,), RED, (4, (.035, .045, .028), ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD))), 44)
    xz = CW(21.55, 4.35); D.lot(*xz, 2.5)
    with D.at(*xz[:1], 0, xz[1], ry=RY - math.pi / 2): crib()
    T = [b for b in BUILD['terrace']['solids'] + BUILD['pool']['solids'] if b['w'] in (.49, .46) and b['y1'] > 2]; row = lambda *q: [min(T, key=lambda t: math.hypot(t['x'] - a, t['z'] - b)) for a, b in q]
    P = row((-250.5, 95.1), (-249.4, 89.3), (-248.3, 83.6), (-247.5, 79.3), (-247.0, 76.75), (-246.1, 71.9), (-245.3, 67.4), (-244.0, 60.6))
    Q = row((-244.9, 98.5), (-243.1, 100.45), (-237.4, 101.5), (-231.8, 102.5), (-226.2, 103.5), (-220.5, 104.5), (-214.0, 105.6))
    for i, (a, b) in enumerate(zip(P, P[1:])):      # the railings between the terrace and the pool: tinsel and lights all along the top, and a wreath on every pier
        D.lot((a['x'] + b['x']) / 2, (a['z'] + b['z']) / 2, 2.5)
        for s in (1, -1):
            with D.at(a['x'], 1.72, a['z'], ry=RY - s * math.pi / 2): D.R.append((D.R[-1][0], D.to((0, 0, .255)))); D.wreath(.165, .062, (WARM,), RED, (2.4, (.020, .026), ((GLASS, RED), (GLASS, GOLD))), 30) if s > 0 else D.bow((0, .1, 0), .15, (0, 0, 1), RED, 1.4); D.R.pop()
        if i == 3: continue      # (the way through)
        d = norm(V(b['x'] - a['x'], 0, b['z'] - a['z'])); p, q = V(a['x'], 0, a['z']) + d * .27, V(b['x'], 0, b['z']) - d * .27; W = between((p[0], p[2]), (q[0], q[2]), 1.50, .13); D.tinsel(evenly(W, .075), .10, (GOLD, (.78, .04, .05), SILVER)[i % 3]); D.string(W + UP * .06, 5, MANY, .015, 0, hang=.02)
    for i, (a, b) in enumerate(zip(Q, Q[1:])): D.lot((a['x'] + b['x']) / 2, (a['z'] + b['z']) / 2, 2.5); d = norm(V(b['x'] - a['x'], 0, b['z'] - a['z'])); p, q = V(a['x'], 0, a['z']) + d * .25, V(b['x'], 0, b['z']) - d * .25; W = between((p[0], p[2]), (q[0], q[2]), 1.50, .13); D.tinsel(evenly(W, .10), .10, (SILVER, GOLD, (.02, .16, .6))[i % 3]); D.string(W + UP * .06, 3.4, MANY, .015, 0, hang=.02)
'''+t[j:]
t=t.replace("""    with D.at(0, .0, 0, k=4.3): nativity(0, 0, .010, shelf=False)
    for x, z, ry in ((-2.05, -.34, .25), (2.05, -.34, -.25)):""","""    with D.at(0, .0, 0, k=3.9): nativity(0, 0, .010, shelf=False)
    for x, z, ry in ((-1.62, -.30, .25), (1.62, -.30, -.25)):""").replace("D.solid(0, -.08, 2.35, 1.0, 0, 1.4); D.solid(-2.05, -.34, .95, .46, .25, .4); D.solid(2.05, -.34, .95, .46, -.25, .4); D.shadow(0, -.2, 2.1, .9,","D.solid(0, -.08, 2.1, .9, 0, 1.4); D.solid(-1.62, -.30, .95, .46, .25, .4); D.solid(1.62, -.30, .95, .46, -.25, .4); D.shadow(0, -.2, 1.9, .8,")
open('park.py','w').write(t)
edit('../../js/xmas/park_deck.js',[
 ("const COME = 170, GO = 235, SOLID = 105, SMALL = 34, GLOW = 75,","const COME = 170, GO = 235, NEAR = 17, MID = 46, SOLID = 112, GLOW = 75,"),
 ("p.s.visible = on && far < SOLID;","p.s.visible = on && far < SOLID && this.sort(p, head) > 0;"),
 (" const n = far > SMALL ? p.big : p.all; if (p.n !== n) { p.n = n; p.s.geometry.setDrawRange(0, n); } }"," }"),
 ("  async paint() {","""  // (each home's things in three goes, how far off you are: all of it, a plainer one, and what you'd see from down the street. One drawing still: which corners are in it is written out again when any of them changes, a few times a street)
  sort(p, head) { let odd = false; const L = p.lots; for (let i = 0; i < L.length; i++) { const l = L[i], d = Math.hypot(head.x - p.x - l[0], head.z - p.z - l[1]) - l[2], was = p.how[i], k = d < NEAR + (was === 0 ? 2 : 0) ? 0 : d < MID + (was <= 1 ? 4 : 0) ? 1 : d < SOLID ? 2 : 3; if (k !== was) { p.how[i] = k; odd = true; } } if (!odd) return p.n;
    const g = p.s.geometry, I = g.index, to = I.array, src = p.src; let n = 0; for (let i = 0; i < L.length; i++) { const l = L[i], k = p.how[i]; if (k > 2) continue; for (let j = l[3 + k], e = l[k ? 7 : 6]; j < e; j++) to[n++] = src[j]; } p.n = n; I.clearUpdateRanges(); I.addUpdateRange(0, n); I.needsUpdate = true; g.setDrawRange(0, n); return n; }
  async paint() {"""),
 ("all: r.ni, big: r.big, n: -1 });","lots: F.j.lots, how: new Uint8Array(F.j.lots.length).fill(9), src: g.index.array, n: 0 }); g.setIndex(new THREE.BufferAttribute(g.index.array.slice(), 1).setUsage(THREE.DynamicDrawUsage)); await step();"),
 ("tail: TAIL,","end: '', tail: TAIL,") if 0 else ("end: '', tail: TAIL,","end: 'if ( k < 0.5 ) c *= vec3( 0.52, 0.60, 0.46 );', tail: TAIL,"),
])
