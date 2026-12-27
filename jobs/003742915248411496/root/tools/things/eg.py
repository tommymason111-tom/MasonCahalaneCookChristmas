# Three to copy from: a baked one (the mince pie), one with a label and glass (Baileys), and one melted together out of soft pieces (the sprout's a ball; the gnome would be this way)
from base import *


@thing('mincepie', tex=256, tris=1100, ref='mincepie', cage=0.003, view=(20, 32))
def mincepie():
    # golden pastry: browner where it sticks out and at the rim, sandy all over
    def pastry(n):
        x, y, z = n.xyz(); g = n.noise(0.004, 5, 0.7); big = n.noise(0.02, 3); rim = n.map(z, 0.016, 0.027); c = n.ramp(n.add(n.mul(g, 0.55), n.mul(big, 0.45)), [(0.3, '#c98a44'), (0.52, '#dfae66'), (0.75, '#efcf94')]); c = n.mix(c, '#a5602a', n.mul(rim, n.map(big, 0.35, 0.65, 0.35, 0.95)))
        return dict(col=c, gloss=0.12, bump=n.bump(n.add(g, n.mul(n.noise(0.0012, 2), 0.35)), 0.0009))
    P = mat('pastry', make=pastry)
    def lid(n):
        g = n.noise(0.003, 5, 0.7); s = n.noise(0.0009, 2); c = n.ramp(n.noise(0.012, 3), [(0.3, '#e8cf9c'), (0.7, '#f5e6c4')]); sugar = n.map(n.add(n.mul(s, 0.6), n.mul(n.noise(0.02, 2), 0.5)), 0.42, 0.62); return dict(col=n.mix(c, '#fffdf6', n.mul(sugar, 0.8)), gloss=0.05, bump=n.bump(n.add(g, n.mul(s, 0.5)), 0.0006))
    LID = mat('lid', make=lid)
    # the case: fluted, wider at the top, its rim crimped
    def case(U, V):
        a = U * TAU; fl = np.cos(a * 24); v = np.clip(V, 0, 1); r = np.interp(v, [0, 0.02, 0.45, 0.62, 0.74, 0.86, 1], [0.0, 0.0275, 0.0385, 0.0425, 0.0425, 0.0385, 0.0345]); z = np.interp(v, [0, 0.02, 0.45, 0.62, 0.74, 0.86, 1], [0.0, 0.0, 0.0215, 0.0245, 0.0285, 0.0275, 0.0225]); side = np.interp(v, [0, 0.05, 0.3, 0.6, 0.74, 0.9, 1], [0, 0, 0.0008, 0.0012, 0.0011, 0.0004, 0]); cr = np.interp(v, [0.5, 0.62, 0.74, 0.88], [0, 1, 1, 0])
        return np.sin(a) * (r + side * fl), -np.cos(a) * (r + side * fl), z + cr * 0.0011 * fl
    grid('case', case, 240, 60, P, lo=(72, 6), wrap=True)
    # the lid, domed, and two holly leaves on it
    lathe('lid', curve([(0.0352, 0.0232), (0.030, 0.0262), (0.018, 0.0288), (0, 0.0295)], 6), LID, 96, 24)
    puff(bpy.data.objects['lid'], lambda p, n: noise(p, 0.012, 3) * 0.0007)
    leaf = mat('leaf', make=lambda n: dict(col=n.ramp(n.noise(0.005, 4), [(0.3, '#d9a057'), (0.7, '#efcd8e')]), gloss=0.1, bump=n.bump(n.noise(0.0015, 3), 0.0005)))
    for sg, at in ((1, (0.0105, -0.001, 0)), (-1, (-0.0095, 0.004, 0))):
        o = []
        for i in range(48): t = i / 48 * TAU; k = 0.0088 * abs(math.sin(t)) ** 0.75 * (1 - 0.32 * abs(math.sin(t * 5.5 + 0.4))); o.append((math.cos(t) * 0.0165, k * (1 if math.sin(t) > 0 else -1)))
        l = slab('leaf%d' % sg, o, 0.0022, leaf, bevel=0.0007, lo=0); place(l, rot=(-90, 0, 0)); place(l, (at[0], at[1], 0), (0, 0, sg * 24)); warp(l, lambda p: np.c_[p[:, :2], p[:, 2] + 0.0299 - (p[:, 0] ** 2 + p[:, 1] ** 2) * 7]); onto(l)
        tube('vein%d' % sg, [(at[0] + math.cos(math.radians(sg * 24)) * d, at[1] + math.sin(math.radians(sg * 24)) * d, 0.0312 - ((at[0] + d) ** 2) * 7) for d in (-0.014, 0, 0.014)], [0.0003, 0.0007, 0.0004], leaf, 8); onto(bpy.data.objects['vein%d' % sg])


@thing('baileys', tex=512, tris=1100, cage=0.004, ref='baileys', view=(0, 6))
def baileys():
    glass = mat('dark', '#120d0c', 0.95)
    lab = svg('baileys', 1024, 900, '''<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d99a"/><stop offset=".5" stop-color="#c89a4a"/><stop offset="1" stop-color="#f0d596"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ea"/><stop offset="1" stop-color="#f7efd8"/></linearGradient><path id="a" d="M196 292 Q512 128 828 292"/><clipPath id="c"><ellipse cx="512" cy="390" rx="265" ry="125"/></clipPath></defs>
<rect width="1024" height="900" fill="#17110f"/><path d="M110 250 Q512 60 914 250 L880 340 Q512 175 144 340Z" fill="#8e1f22" stroke="url(#g)" stroke-width="14"/><text font-family="Playfair Display" font-weight="800" font-size="112" fill="#fff6e4" letter-spacing="10"><textPath href="#a" startOffset="50%" text-anchor="middle">BAILEYS</textPath></text>
<g clip-path="url(#c)"><rect x="200" y="250" width="640" height="300" fill="url(#sky)"/><path d="M200 420 Q400 340 600 400 T860 380 V560 H200Z" fill="#9db56a"/><path d="M200 470 Q420 400 860 450 V560 H200Z" fill="#6f9147"/><path d="M430 560 Q520 470 470 440 Q640 430 600 560Z" fill="#dfe9ea"/><ellipse cx="400" cy="345" rx="95" ry="62" fill="#5d7a34"/><ellipse cx="450" cy="325" rx="60" ry="48" fill="#8ba04a"/><rect x="398" y="380" width="14" height="70" fill="#4c3a24"/><ellipse cx="690" cy="400" rx="60" ry="26" fill="#7f9b52"/></g>
<text x="512" y="600" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="80" fill="#f1e4c8">The</text><text x="512" y="672" text-anchor="middle" font-family="Cinzel" font-weight="600" font-size="74" letter-spacing="9" fill="#f1e4c8">ORIGINAL</text><text x="512" y="742" text-anchor="middle" font-family="Dancing Script" font-weight="600" font-size="58" fill="#e9d6ae">Irish Cream</text><rect x="300" y="768" width="424" height="5" fill="#b03a34"/><text x="512" y="812" text-anchor="middle" font-family="Montserrat" font-weight="500" font-size="26" letter-spacing="4" fill="#c9a866">PRODUCT of IRELAND</text><rect x="300" y="830" width="424" height="5" fill="#b03a34"/>''')
    # the label goes round the front third of it
    def wrap(n):
        x, y, z = n.xyz(n.uv()); u = n.map(x, 0.5 - 0.17, 0.5 + 0.17, 0, 1, False); v = n.map(y, 0.115, 0.46, 0, 1, False); c, a = n.img(lab, n.vec(u, v, 0)); on = n.mul(n.mul(n.math('GREATER_THAN', x, 0.332), n.math('LESS_THAN', x, 0.668)), n.mul(n.math('GREATER_THAN', y, 0.117), n.math('LESS_THAN', y, 0.458))); return dict(col=n.mix('#120d0c', c, on), gloss=n.map(on, 0, 1, 0.95, 0.55))
    body = mat('label', make=wrap, texel=1.7)
    H = 0.29; prof = [(0, 0.004), (0.026, 0.001), (0.0335, 0), (0.0355, 0.003), (0.0362, 0.012)] + curve([(0.0365, 0.02), (0.039, 0.10), (0.0408, 0.150), (0.0385, 0.172), (0.029, 0.196), (0.0195, 0.220), (0.0158, 0.236), (0.0148, 0.250)], 5) + [(0.0148, H - 0.024)]
    lathe('bottle', prof + [(0, H - 0.024)], body, 96, 28)
    # the cap: ridged black, a gold disc on top
    lathe('cap', [(0.0150, H - 0.052), (0.0156, H - 0.050), (0.0156, H - 0.024), (0.0161, H - 0.0235), (0.0161, H - 0.0055), (0.0154, H - 0.004)], mat('cap', make=lambda n: (lambda x, y, z: dict(col='#1a1614', gloss=0.55, bump=n.bump(n.mul(n.wave(0.022, 'X', at=n.scale(n.uv(), (1, 0, 0))), n.map(z, H - 0.023, H - 0.02)), 0.0005)))(*n.xyz())), 128, 24)
    lathe('gold', [(0.0154, H - 0.004), (0.0150, H - 0.0006), (0.013, H), (0, H)], mat('gold', '#d9b98a', 0.7, True), 64, 24)
    # the two gold Bs on its shoulder
    g = mat('gold2', '#d8b064', 0.75, True)
    for sx in (-1, 1):
        for z, r in ((0.1735, 0.0036), (0.1665, 0.0042)): torus('b%d%s' % (sx, z), r, 0.0007, g, (sx * 0.0036, -0.0378 + (z - 0.1735) * 0.45, z), (90 - 24, 0, 0), 32, 8); onto(bpy.data.objects['b%d%s' % (sx, z)])


@thing('sprout', tex=256, tris=900, ref='sprout', view=(20, 12))
def sprout():
    def leaf(n):
        """green, paler down the veins, which run out from the stalk (the leaf's own u, v)"""
        u, v, _ = n.xyz(n.uv()); side = n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)); mid = n.map(side, 0.0, 0.035, 1, 0); q = n.math('FRACT', n.mul(n.math('SUBTRACT', v, n.mul(side, 0.75)), 6.5)); ribs = n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', q, 0.5)), 0.0, 0.10, 1, 0), n.map(side, 0.02, 0.45, 1, 0.25)); net = n.map(n.voronoi(0.0042, 'DISTANCE_TO_EDGE'), 0, 0.10, 1, 0); vein = n.math('MAXIMUM', mid, n.math('MAXIMUM', n.mul(ribs, 0.8), n.mul(net, 0.28)))
        base = n.ramp(n.add(n.mul(v, 0.65), n.mul(n.noise(0.012, 3), 0.4)), [(0.1, '#b9d977'), (0.4, '#86bf3f'), (0.75, '#57992a'), (1, '#3f8022')]); return dict(col=n.mix(base, '#cfe89a', n.mul(vein, 0.75)), gloss=0.42, bump=n.bump(n.add(vein, n.mul(n.noise(0.002, 2), 0.12)), 0.0009))
    L = mat('leaf', make=leaf); R = 0.0215
    ball('heart', R * 0.965, mat('heart', '#7fb23d', 0.35), (0, 0, R), lo=2)
    # leaves lapped round it, each one a sheet hugging the ball, its edge lifting a bit
    for i, (yaw, tip, w, lift) in enumerate([(20, 178, 1.25, 0.0), (140, 170, 1.2, 0.0002), (262, 165, 1.2, 0.0004), (75, 150, 1.12, 0.0009), (200, 146, 1.1, 0.0011), (318, 142, 1.1, 0.0013), (100, 104, 1.0, 0.0022), (-10, 112, 1.15, 0.0018)]):
        def sheet(U, V, yaw=yaw, tip=tip, w=w, lift=lift, i=i):
            t = 0.12 + V * math.radians(tip); half = w * np.sin(np.clip(V * 0.94 + 0.06, 0, 1) * math.pi * 0.93) ** 0.62; a = math.radians(yaw) + (U - 0.5) * 2 * half * (0.55 + 0.45 * np.sin(np.clip(t, 0.35, 2.7))) / np.maximum(np.sin(np.clip(t, 0.3, math.pi - 0.3)), 0.35); edge = np.maximum(np.abs(U - 0.5) * 2, V) ** 7
            r = R + 0.0003 + lift + edge * (0.0006 + lift * 0.6) + np.sin(U * 21 + i) * edge * 0.0003; return np.sin(t) * np.cos(a) * r, np.sin(t) * np.sin(a) * r, R - np.cos(t) * r
        grid('leaf%d' % i, sheet, 44, 44, L, lo=(6, 7), smooth=180)
    cyl('stalk', 0.0062, 0.0075, 0.004, mat('stalk', make=lambda n: dict(col=n.ramp(n.noise(0.002, 3), [(0.3, '#d9d2a4'), (0.7, '#efe9c8')]), gloss=0.15)), (0, 0, -0.0012), lo=10, bevel=0.0008)


if __name__ == '__main__': make()
