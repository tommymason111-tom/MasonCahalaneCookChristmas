D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
s=open(D+'tools/park/builds_club.py').read()
def r(a,b,all=False):
    global s
    assert a in s,a[:100]; assert all or s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
r("trough(b, 18.98, 13.06, 1.05, math.pi / 2, 3, .4); grasspot(b, 18.99, 12.34, .32, k=.8, seed=1)","trough(b, 18.95, 13.32, .72, math.pi / 2, 3, .37); grasspot(b, 18.99, 12.5, .32, k=.8, seed=1)")
r("(19.17, .72, 13.62)), .78)","(19.19, .72, 13.64)), .84)")
r("(lin('484a54'), lin('a8adb9'), lin('45352f'))","(lin('52545f'), lin('b4b9c5'), lin('4d3c35'))")
r("bar(S, v3(-9.0, 2.94, -1.6), v3(-9.0, 3.45, -1.6), .32, 'plain', WG,","SV = lin('b6babf'); bar(S, v3(-9.0, 2.94, -1.6), v3(-9.0, 3.45, -1.6), .32, 'plain', SV,"); r("v3(-9.0, 3.85, -1.6), .5, 'plain', WG,","v3(-9.0, 3.85, -1.6), .5, 'plain', SV,")
r("(20.8, -11.0, .03)): picnic(b, x, z, r)","(20.8, -11.0, .03)): picnic(b, x, z, r, base=not (z > 7 and (x < 18 or z < 10)))")
# two round golden-green shrubs in pots by the way through
i=s.index("    if not far: [strappy("); j=s.index("    # the dog's bowl by the door")
s=s[:i]+"""    for i, (x, z, h) in enumerate(((21.95, 1.35, 1.12), (22.2, 2.15, 1.18))):
        F = Sf(S, z, x); F.box(-.2, .2, 0, .42, -.2, .2, 'plain', lin('5a5e63'), faces='flrkt'); b.solid(x, z, .44, .44, 1.1); c = v3(x, .78, z); col = [lin(q) for q in ('8fa23c', 'a9b548', '6f8a34')]; rg = np.random.default_rng(i + 40); ball(S, (x, .76, z), .3, dim(col[2], .6), lay='plain', n=0) if far else ball(S, (x, .76, z), .27, dim(col[2], .5), lay='plain', n=1)
        for k in range(40 if far else 230): a = k * 2.39996; e = math.asin(max(-.75, 1 - 1.75 * (k + .5) / (40 if far else 230))); o = v3(math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)); d = nrm(o + v3(*rg.uniform(-.7, .7, 3)) + UP * .3); s_ = nrm(np.cross(d, o + v3(*rg.uniform(-.3, .3, 3)))); L = rg.uniform(.09, .15) * (2 if far else 1); tuft(S, c + o * rg.uniform(.24, .4) * (h / 1.12), d, s_, L, L * .3, dim(col[k % 3], (.75 + .35 * o[1]) * rg.uniform(.8, 1.2)), 0, nrm(o + UP * .4), 'plain')
    if not far: card(Wf(S, WX - .225, 6.72), .1, .3, 1.42, 1.78, .006, 2)
"""+s[j:]
r("dim(MAT, .93), n=UP)","dim(MAT, .96), n=UP)")
open(D+'tools/park/builds_club.py','w').write(s)
