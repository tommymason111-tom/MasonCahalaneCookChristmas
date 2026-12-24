D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
def ed(p,L):
    s=open(D+p).read()
    for a,b in L: assert a in s,(p,a[:90]); s=s.replace(a,b)
    open(D+p,'w').write(s)
ed('tools/park/clubland.py',[("('pk-birch', 7.2, -18.6, 1.25, 60)","('pk-birch', 5.6, -19.2, .8, 60)")])
ed('tools/park/builds_club.py',[
("SLT = tone('tiles', '8f8a83')","SLT = tone('tiles', '868a8e')"),("PAVE = tone('paving', 'd6b097')","PAVE = tone('paving', 'd8bb9e')"),
("TM = lin('80cf72');","TM = mul_(lin('80cf72'), 1.65);"),
("[lin(q) for q in ('b9c232', '9dae2e', 'd3d25a', '7d9430')]","[mul_(lin(q), 2.6) for q in ('b9c232', '9dae2e', 'd3d25a', '7d9430')]"),("[lin(q) for q in ('5b3020', '6f3a22', '4a3a1e', '8a5a24')]","[mul_(lin(q), 2.4) for q in ('5b3020', '6f3a22', '4a3a1e', '8a5a24')]"),
("(lin('b0afb8'), lin('dcdde4'), lin('8b8487'))","(lin('bdbec9'), lin('e6e8f0'), lin('98939a'))"),
])
ed('tools/park/builds_weather.py',[("c = mul_(c, .74 + .6 * w); g = sum(c) / 3","c = mul_(c, .62 + .56 * w); g = sum(c) / 3")])
ed('js/levels/park_builds.js',[("color: 0x14b0f6, emissive: 0x0a8ed2, transparent: true, opacity: 0.6","color: 0x18c0ff, emissive: 0x12b0ee, transparent: true, opacity: 0.64")])
