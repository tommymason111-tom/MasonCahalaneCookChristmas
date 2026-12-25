import re
def ed(f, L):
    t=open(f).read()
    for a,b in L:
        assert t.count(a)>=1,(f,a[:110]); t=t.replace(a,b)
    open(f,'w').write(t)
def cut(f, a, b, new):
    t=open(f).read(); i=t.index(a); j=t.index(b,i); open(f,'w').write(t[:i]+new+t[j:])
f='snow.py'
cut(f,'# MIDNIGHT VIOLET','from kit import','''# MIDNIGHT VIOLET AND WHITE: a stage magician's evening clothes. A tailcoat, cut away at the front, its two tails free to swing; curls of silver smoke embroidered up it from the hems and the cuffs, thinning out as they go; white satin on
# the lapels, a white waistcoat with his badge, a wing collar and a white bow tie, white cuffs, white spats; and his own hands, gone dark blue
''')
cut(f,"def flake(a, u, v, r,","def velvet(a","""def curl(a, u, v, r, turn=0.0, way=1, m=1.0, c=SMOKE):      # one curl of smoke sewn on: a spiral opening out into a tail that goes off up the cloth, thick in the middle of it and thin at both ends
    w, l = a.here(u, v); X, Y = (a.U - u) * w, (a.V - v) * l; box = (np.abs(X) < r * 2.6) & (np.abs(Y) < r * 2.6)
    if not box.any(): return
    i = np.where(box.any(1))[0]; j = np.where(box.any(0))[0]; sl = (slice(i[0], i[-1] + 1), slice(j[0], j[-1] + 1)); X, Y = X[sl], Y[sl]; t = np.linspace(0, 1, 30); q = turn + way * t * 2.6 * np.pi; k = np.minimum(1, t / 0.72); R = r * (0.16 + 0.84 * k ** 1.1) * (1 + 0.55 * np.maximum(0, t - 0.72) / 0.28); p = np.stack([np.cos(q) * R, np.sin(q) * R], 1); d = np.full(X.shape, 9.0); at = np.zeros(X.shape)
    for n, (s, e) in enumerate(zip(p[:-1], p[1:])): b = e - s; f = np.clip(((X - s[0]) * b[0] + (Y - s[1]) * b[1]) / (b @ b), 0, 1); z = np.hypot(X - s[0] - f * b[0], Y - s[1] - f * b[1]); g = z < d; d = np.where(g, z, d); at = np.where(g, (n + f) / 29, at)
    th = np.maximum(r * 0.115 * np.sin(np.pi * np.clip(at * 0.93 + 0.05, 0, 1)) ** 0.7, a.px * 0.55); k = (1 - sm(th * 0.7, th * 1.25, d)) * m; hc = hexc(c); a.col[sl] = a.col[sl] * (1 - k[..., None]) + hc * k[..., None]; a.hgt[sl] += 0.0006 * k * np.sqrt(np.clip(1 - (d / (th * 1.3)) ** 2, 0, 1)); a.shine[sl] = mix(a.shine[sl], 0.38, k)
def smoke(a, where, n, seed=1, big=0.019, small=0.007):      # smoke all up it: thick where `where` is 1, none where it's 0. A soft haze, and the curls over it
    sh = a.col.shape[:2]; h = fbm(sh, 0.05 / a.px, seed + 40); a.paint(SMOKE, np.clip(where, 0, 1) * np.clip(0.26 + 0.30 * h, 0, 0.6)); rng = np.random.default_rng(seed); k = 0; P = []
    for _ in range(n * 30):
        u, v = rng.random(), rng.random(); w = where[int(v * (a.h - 1)), int(u * (a.w - 1))]
        if rng.random() > w: continue
        r = mix(small, big, rng.random() ** 1.6 * (0.35 + 0.65 * w)); X, Y = u * a.wide, v * a.long
        if any((X - x) ** 2 + (Y - y) ** 2 < (r + q) ** 2 * 1.25 for x, y, q in P): continue
        P.append((X, Y, r)); k += 1; curl(a, u, v, r, rng.random() * 6.3, 1 if rng.random() < 0.5 else -1, 0.55 + 0.45 * w, SMOKE if rng.random() < 0.7 else WHITE)
        if k >= n: break
""")
ed(f,[("VIOLET, NIGHT, LILAC, WHITE, IVORY, STEEL = '#3a2a6e', '#221645', '#8f86cf', '#fbfbff', '#eceaf6', '#cfd6ea'","VIOLET, NIGHT, LILAC, WHITE, IVORY, STEEL, SMOKE, BLUE = '#3f2a78', '#221645', '#8f86cf', '#fbfbff', '#eceaf6', '#cfd6ea', '#c4c8e2', '#1d3a80'"),
 ("; flake(a, 0.5 + 0.012 / a.here(0.5, v)[0], v, 0.0048, 0, 3, c='#7f86b8')",""),("a seam at the waist, his snow coming up it","a seam at the waist, smoke coming up it"),
 ("fall(a, sm(1.24, 1.02, Y) ** 1.5 * sm(0.03, 0.06, e), 190, 3, 0.0135, 0.0040)","smoke(a, sm(1.26, 1.02, Y) ** 1.5 * sm(0.03, 0.06, e), 90, 3)"),("to a point; a snowflake on each)","to a point)"),
 ("        for s in (-1, 1): flake(a, 0.5 + s * (0.5 - 0.040 / W), vy(1.345, 0.5 + s * 0.46), 0.0165, 0.3, 11, c='#7a72c4')\n",""),
 ("fall(a, sm(0.42, 0.74, x) ** 1.4, 110, 5, 0.0125, 0.0038)","smoke(a, sm(0.42, 0.74, x) ** 1.4, 60, 5, 0.017, 0.0065)"),
 ("all over snow by the end","all over smoke by the end"),("fall(a, sm(-0.10, 1.0, a.V) ** 1.2, 130, 9, 0.0145, 0.0042)","smoke(a, sm(-0.10, 1.0, a.V) ** 1.2, 60, 9, 0.021, 0.008)"),
 ("fall(a, sm(0.95, 0.0, a.V) ** 1.3, 80, 25, 0.0105, 0.0034)","smoke(a, sm(0.95, 0.0, a.V) ** 1.3, 42, 25, 0.0135, 0.0055)"),
 ("S.meta['bare'] = {'big': 1.0}      # (no gloves: his own hands)","""S.meta['bare'] = {'big': 1.0, 'skin': [round(float(v), 4) for v in np.where(hexc(BLUE) <= 0.04045, hexc(BLUE) / 12.92, ((hexc(BLUE) + 0.055) / 1.055) ** 2.4)]}      # (no gloves: his own hands, dark blue)"""),
 ("    fp(S, B, ds, dcf); return S","""    # ---- his own hands, dark blue: his skin, the lines in it, his nails
    def dk(a, back):
        a.paint(BLUE); sh = a.col.shape[:2]; a.gloss(0.22); a.lit(1 + 0.07 * fbm(sh, 0.018 / a.px, 71) + 0.03 * noise(sh, 1.4, 72)); x = a.X[..., 0]
        for x0, d in ((0.838, 0.0011), (0.862, 0.0009), (0.880, 0.0008)): q = np.exp(-((x - x0 - 0.002 * np.sin(a.X[..., 2] * 160)) / d) ** 2); a.lit(0.80, q); a.bump(-0.0004 * q)
        if back: a.lit(1.10, np.exp(-((x - 0.822) / 0.008) ** 2)); a.bump(0.0005 * np.sin(a.X[..., 2] * 300) * sm(0.77, 0.79, x) * sm(0.825, 0.81, x))
        else: a.lit(1.14)
    gloves(S, B, dk, off=0.0003); fp(S, B, ds, dcf); return S""")])
t=open(f).read(); print([l.strip()[:160] for l in t.split('\n') if re.search(r'flake|fall\(|snow[^.]|Christ|spot\(',l)])
