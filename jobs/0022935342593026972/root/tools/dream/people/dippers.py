# dippers.py: the Christmas Day swimmers (js/xmas/folk/dippers.js), made as the neighbours are (civil.py): swimming costumes, bare arms and legs, and a woolly bobble hat. All made up:
# nobody here is, or is meant to look like, anyone real. Pale costumes and hats, so the game dyes them, and the skin's own tone can be changed too: three bodies do for all of them.
#   python dippers.py <id> [dir] [size]          makes one (a sheet to look at as well)
#   python dippers.py pack <id> <dir> <raw>      packs it for pack.mjs
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, civil; from civil import *
DYE.update(hat=6, bobble=7); SKIN = 8      # (more pieces for the game to dye, on from civil.py's five. SKIN: a tint over the painted skin)
COLD = dict(lip=(.30, .15, .21), lipk=.9)      # (it's four degrees in there)
DIP = {
 # a round lady in a spotty costume with short legs to it
 'heather': dict(girth=1.10, h=1.60, build=dict(w=[1.14, 1.12, 1.12, 1.18, 1.16, 1.26, 1.30, 1.16, 1.03, 1.10], d=[1.14, 1.12, 1.12, 1.18, 1.16, 1.22, 1.24, 1.12, 1.07, 1.12], belly=.26, arm=(1.18, 1.10, 1.05), hand=1.03, head=1.12, legs=.94), body=dict(gender=0, cup=.5, firm=.4, age=.82, muscle=.46, weight=.74, race=R(1, 0, 0), detail={**SMILE, 'neck/neck-double-incr': .25, 'head/head-round': .35, 'head/head-age-incr': .45, 'nose/nose-scale-horiz-decr': .25, 'chin/chin-width-decr': .2, 'cheek/l-cheek-volume-incr': .5, 'cheek/r-cheek-volume-incr': .5, 'breast/nipple-point-decr': 1, 'breast/nipple-size-decr': 1}),
   skin=dict(mix=[('old_lightskinned_female_diffuse2', .5), ('middleage_lightskinned_female_diffuse', .5)], tone=(.560, .310, .225), red=.44, keep=.8, lines=.5, eyeshadow=.05, **COLD),
   hair=dict(col=(.52, .51, .50), light=(.72, .71, .70), groove=1.3, shine=.25, soft=.07, wave=.5, curl=1, clump=.06, thick=lambda a, e, f: .15 + 0 * a, line=[(0, .78), (22, .84), (40, .70), (52, .44), (60, .10), (66, -.22), (78, -.40), (95, -.50), (112, -.62), (135, -.78), (180, -.84)]),
   brow='eyebrow010', brows=.8, browcol=(.33, .29, .25), eye=dict(iris=(.07, .14, .20), white=.96), lash=(.03, .02, .015), lashk=.85, wear='spots', leg=1.25, neck=(.98, 1.95, 1.75), strap=1.28, hat='zigzag'),
 # tall and thin, in the striped sort his grandad wore
 'linden': dict(girth=1.0, h=1.80, build=dict(w=[1.10, 1.08, 1.06, 1.08, 1.06, 1.10, 1.10, 1.08, 1.04, 1.12], d=[1.12, 1.10, 1.08, 1.10, 1.08, 1.10, 1.10, 1.08, 1.10, 1.12], belly=.14, arm=(1.12, 1.08, 1.06), hand=1.07, head=1.11, legs=.97), body=dict(gender=1, age=.82, muscle=.50, weight=.42, race=R(1, 0, 0), detail={**SMILE, 'head/head-oval': .5, 'nose/nose-scale-vert-incr': .35, 'nose/nose-hump-incr': .3, 'chin/chin-prominent-incr': .3}),
   skin=dict(mix=[('old_lightskinned_male_diffuse', .5), ('middleage_lightskinned_male_diffuse', .5)], tone=(.530, .285, .200), red=.52, keep=.85, lines=.5, beard=.30, spots=.2, **COLD),
   hair=dict(col=(.50, .49, .48), light=(.72, .71, .70), groove=1.2, shine=.35, soft=.12, wave=.12, clump=.03, thick=lambda a, e, f: .09 + 0 * a, pole=(0, .30, -.95), line=[(0, .84), (22, .98), (38, .90), (50, .66), (59, .30), (66, .02), (71, -.26), (77, -.28), (82, -.02), (86, .16), (92, .13), (97, -.18), (103, -.44), (112, -.62), (135, -.74), (180, -.79)]),
   brow='eyebrow012', brows=1.2, browcol=(.34, .33, .32), eye=dict(iris=(.08, .12, .16)), tache=dict(wide=.44, deep=.15, thick=.070, droop=.02), wear='stripes', leg=2.1, neck=(.90, 1.15, .75), strap=1.70, hat='rings'),
 # big and round, in long shorts and nothing else but the hat
 'bracken': dict(girth=1.20, h=1.75, build=dict(w=[1.14, 1.12, 1.12, 1.16, 1.14, 1.24, 1.30, 1.18, 1.06, 1.18], d=[1.14, 1.12, 1.12, 1.16, 1.14, 1.24, 1.30, 1.18, 1.10, 1.16], belly=.72, arm=(1.26, 1.18, 1.10), hand=1.08, head=1.13, legs=.94), body=dict(gender=1, age=.76, muscle=.55, weight=.74, race=R(1, 0, 0), detail={**SMILE, 'neck/neck-double-incr': .4, 'head/head-square': .3, 'cheek/l-cheek-volume-incr': .4, 'cheek/r-cheek-volume-incr': .4, 'nose/nose-volume-incr': .3}),
   skin=dict(mix=[('middleage_lightskinned_male_diffuse', .5), ('old_lightskinned_male_diffuse2', .5)], tone=(.540, .290, .205), red=.46, keep=.85, lines=.55, beard=.65, spots=.1, **COLD),
   hair=dict(col=(.46, .45, .44), crop=1, soft=.2, shine=.1, clump=.01, thick=lambda a, e, f: .04 + 0 * a, line=[(0, .84), (30, .92), (48, .82), (57, .62), (60, .30), (66, .05), (71, -.18), (77, -.20), (82, .02), (86, .18), (92, .15), (97, -.12), (103, -.42), (112, -.62), (135, -.76), (180, -.80)]),
   brow='eyebrow008', brows=1.1, browcol=(.20, .16, .13), eye=dict(iris=(.045, .06, .035)), lash=(.012, .009, .007), wear='shorts', leg=2.3, fur=1, hat='flakes'),
}
for q in DIP.values(): q.setdefault('cloth', {})
cast.CAST.update(DIP)
class Dipper(Civil):
    def outfit(s):
        """the costume: the body's own shape a shade bigger, smoothed over, cut at the neck, the arms and the legs. s.on_: how far inside it each bit of them is"""
        o = s.o; s.k = k = (s.Vt[:, 1].max() - s.Vt[:, 1].min()) / 17.6; J = s.J; H, S, N = J['upperleg01.L'][0], J['upperarm01.L'][0], J['neck01'][0]; s.maps = {}; s.waist = H[1] + 1.25 * k
        T, U, ch, I = charted(s.Vt, s.F, s.FT, s.b.VT); s.all = Part('skin', s.Vt, T, U, ch, 'skin', 0, 1); s.all.N = normals(s.Vt, T); s.show = (I != 1) & (I != 3) & (I != 6); P = s.Vt; x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
        leg = y - (H[1] - o['leg'] * k); trunk = S[0] + 1.6 * k - x      # (nothing past the shoulders: the arms are bare)
        if o['wear'] == 'shorts': f = np.minimum(leg, s.waist + .10 * k * np.cos(np.clip(P[:, 0] / (1.6 * k), -1, 1) * np.pi) - .28 * k * np.clip((z - H[2]) / (1.2 * k), 0, 1) - y)
        else:
            w, fr, bk = o['neck']; t = np.clip((z - S[2] + .25 * k) / (.7 * k), 0, 1); t = t * t * (3 - 2 * t); ny = N[1] + .20 * k; deep = bk + (fr - bk) * t; neck = (np.sqrt((x / (w * k)) ** 2 + (np.minimum(0, y - ny) / (deep * k)) ** 2) - 1) * .8 * k; neck = np.where(y > ny, (x / (w * k) - 1) * .8 * k, neck)
            cy = S[1] - 1.05 * k; st = o['strap']; arm = np.where(y > cy, st * k - x, st * k - x + np.maximum(0, (cy - y)) * 1.1); arm = np.where(y > S[1] - 2.3 * k, arm, 9); f = np.minimum.reduce([leg, neck, arm])
        f = np.where((trunk > 0) & (y < N[1] + .5 * k), f, -k); s.on_ = f; m = np.isin(I, [0]) if False else s.show & (f[T] > -.6 * k).any(1); p = tidy(Part('top', P, T, U, ch, f"{o['wear']}-top", 1, 1.0, e=f), m); L = pieces(p.F, len(p.P)); p = tidy(p, L[p.F[:, 0]] == np.bincount(L).argmax())
        # (a costume lies across the hollows, it doesn't go into them)
        inn = np.clip((p.at['e'] - .02 * k) / (.35 * k), 0, 1); Q = smooth(p.P, p.F, 16, .5, inn); n = normals(Q, p.F); out = np.array([(p.P[i] - Q[i]) @ n[i] for i in range(len(Q))]); Q = Q + n * (smooth(np.maximum(0, out), p.F, 3, .5) + (.012 + .030 * np.clip(p.at['e'] / (.10 * k), 0, 1)) * k)[:, None]
        if o['wear'] == 'shorts':      # (loose ones, standing off the leg all round, with a proper edge)
            g = np.clip((H[1] + .5 * k - Q[:, 1]) / ((o['leg'] + .5) * k), 0, 1); c = np.interp(Q[:, 1], [H[1] - o['leg'] * k, H[1]], [J['lowerleg01.L'][0][0] * .55 + H[0] * .45, H[0]]); sd = np.where(Q[:, 0] > 0, 1, -1); d = np.stack([Q[:, 0] - sd * c, Q[:, 2] - H[2]], 1); d /= np.maximum(1e-3, np.linalg.norm(d, axis=1))[:, None]; r = (.20 * g + .05 * g * np.sin(np.arctan2(d[:, 1], d[:, 0]) * 7)) * k * np.clip(.35 + d[:, 0] * sd, 0, 1) ** .5; Q[:, 0] += d[:, 0] * r; Q[:, 2] += d[:, 1] * r
        p.P = Q; p.N = None; p = clip(p, p.at['e']); p.N = None; s.costume = p; s.legs = p; s.tops = [p]; return [p]
    def bits(s, hide):
        """the skin that shows, in its pieces: the head (and its neck), the chest and back, the arms, the legs and the feet (called trousers and boots: js/legs.js bends those)"""
        k, J, T = s.k, s.J, s.all.F; mid = s.Vt[T].mean(1); N = J['neck01'][0][1]; ax = np.abs(mid[:, 0]); show = s.show & ~(s.on_[T] > .16 * k).all(1); head = (mid[:, 1] > N - .10 * k) & (ax < 1.35 * k); arm = ~head & (ax > J['upperarm01.L'][0][0] + .1 * k) & (mid[:, 1] > J['upperarm01.L'][0][1] - 2.0 * k); foot = mid[:, 1] < J['foot.L'][0][1] + .35 * k; leg = ~foot & ~arm & (mid[:, 1] < J['upperleg01.L'][0][1] + .3 * k); rest = ~(head | arm | foot | leg); out = []
        for nm, m, d in (('head', head & ~hide, 2.3), ('hands', arm, 1.15), ('chest', rest, 1.05), ('trousers', leg, .95), ('boots', foot, 1.1)):
            m = m & show
            if m.any(): q = s.all.copy(name=nm, dens=d); out.append(tidy(q, m))
        return out
    def brim(s, a): return s.ey + (.10 + .45 * np.cos(a)) * s.k      # (how high the hat's edge is, all the way round: over the ears, down at the back)
    def hat(s, na=96, ne=26):
        """a woolly hat: its rib turned up all round, the crown with a bit of slack in it, and the bobble"""
        from scipy.interpolate import RectBivariateSpline as RB
        a, e, Rr = s.sk; k = s.k; rb = RB(e, np.concatenate([a - 2 * np.pi, a, a + 2 * np.pi]), np.concatenate([Rr, Rr, Rr], 1), kx=1, ky=1); A = np.linspace(-np.pi, np.pi, na + 1); y0 = s.brim(A); E0 = np.zeros(na + 1)
        for _ in range(12): E0 = np.arcsin(np.clip((y0 - s.c[1]) / rb.ev(E0, A), -.95, .95))
        V = [-.01, 0, .02, .10, .19, .27, .285, .29, .31, *np.linspace(.36, 1, ne)]; TH = [.02, .10, .19, .215, .215, .20, .17, .13, .115]; G, vv, aa = [], [], []
        for i, v in enumerate(V):
            E = E0 + (np.pi / 2 - .0005 - E0) * np.clip(v, 0, 1); t = TH[i] if i < len(TH) else .115 + .16 * max(0, v - .45) ** 1.3; r = rb.ev(np.minimum(E, 1.53), A); ear = np.exp(-((np.abs(np.degrees(A)) - 97) / 20) ** 2) * np.exp(-(np.degrees(E) / 22) ** 2) * .13; r = r + (t + ear + .012 * np.sin(A * 48) * (v < .28)) * k; D = np.stack([np.cos(E) * np.sin(A), np.sin(E), np.cos(E) * np.cos(A)], -1); G.append(s.c + D * r[:, None]); vv.append(np.full(na + 1, v)); aa.append(A)
        G = np.array(G); m = sheet('cap', G, f"{s.o['hat']}-hat", dens=1.15); q = Part('cap', G.reshape(-1, 3), sheet_f(G.shape), None, None, f"{s.o['hat']}-hat", 0, 1.15, v=np.ravel(vv), a=np.ravel(aa)); q = tidy(q); q.P = smooth(q.P, q.F, 2, .4, (q.at['v'] > .3) * 1.0)
        if (fnormals(q.P, q.F) * (q.P[q.F].mean(1) - s.c)).sum() < 0: q = q.copy(F=q.F[:, ::-1])
        top = G[-1].mean(0); mid = top + np.array([0, .30, -.04]) * k; th, ph = np.meshgrid(np.linspace(0, np.pi, 18), np.linspace(0, 2 * np.pi, 29), indexing='ij'); d = np.stack([np.sin(th) * np.sin(ph), np.cos(th), np.sin(th) * np.cos(ph)], -1); r = .46 * k * (1 + .10 * noise(d.reshape(-1, 3), .32, 61, 2).reshape(th.shape)); r[:, -1] = r[:, 0]; P = mid + d * r[..., None]
        b = tidy(Part('boss', P.reshape(-1, 3), sheet_f(P.shape), None, None, 'wool-bobble', 0, 1.0)); b = b if (fnormals(b.P, b.F) * (b.P[b.F].mean(1) - mid)).sum() > 0 else b.copy(F=b.F[:, ::-1]); return [q, b]
def dressed(id, base, rig):
    o = cast.CAST[id]
    if id not in DIP: return civil.dressed(id, base, rig)
    p = Dipper(base, rig, o); W = p.outfit(); p.eyes_ = p.eyes(); p.skull(); p.face(); T = p.all.F; mid = p.Vt[T].mean(1); a = np.arctan2(mid[:, 0], mid[:, 2] - p.c[2]); under = mid[:, 1] > p.brim(a) + .22 * p.k      # (what's under the hat, the tops of the ears and all)
    L = p.bits(under); L[0].at['share'] = p.share(L[0]); L = L + W + p.eyes_
    if o.get('tache') is not None: L.append(tache(p, **o['tache']))
    L += p.hat(); ho = o['hair']; ed = lambda P: (p.brim(np.arctan2(P[..., 0], P[..., 2] - p.c[2])) + .14 * p.k - P[..., 1]) / p.k; L.append(p.hair(ho['thick'], clump=ho.get('clump', .03), only=ed)); return p, L
# ---- what it's all made of
WHITE = .90
def round_(D, P): z = P.costume.P[:, 2]; return np.arctan2(D.p[:, 0], (D.p[:, 2] - (np.percentile(z, 98) + np.percentile(z, 2)) / 2) * 1.35)
def swim(kind):
    def f(D, P):
        """pale, for the game to dye: white where it's white"""
        k = P.k; p = D.p; y = p[:, 1] / k; H, K = P.J['upperleg01.L'][0], P.J['lowerleg01.L'][0]; low = p[:, 1] < H[1] - .1 * k; sd = np.where(p[:, 0] > 0, 1, -1); a = np.where(low, np.arctan2(p[:, 0] * sd - H[0], p[:, 2] - H[2]) * .8, round_(D, P) * 1.6); weave = .0008 * noise(p, .02, 3, 1); fold = noise(p, (.9, .30, .9), 71, 3); base = .50 * (1 + .10 * noise(p, .7, 5) + .05 * noise(p, .014, 3, 1) + .10 * fold); w = np.zeros(len(p))
        if kind == 'spots': q = np.stack([a / .40, y / .40], 1); r = np.floor(q[:, 1]); q[:, 0] += .5 * (r % 2); w = step(np.hypot(q[:, 0] % 1 - .5, q[:, 1] % 1 - .5), .27, .23)
        if kind == 'stripes': w = step(np.abs((y / .52) % 1 - .5), .27, .24)
        if kind == 'shorts': w = np.maximum(step(np.abs(np.abs(p[:, 0]) * 0 + np.where(low, np.arctan2(p[:, 2] - H[2], (p[:, 0] * sd - H[0]))/1, np.arctan2(p[:, 2] - H[2], np.abs(p[:, 0])))), .13, .11) * (np.abs(D.n[:, 0]) > .5), 0)
        e = D.at['e'] / k; edge = np.exp(-((e - .10) / .018) ** 2); c = np.asarray([1., 1., 1.])[None] * (base * (1 - w) + WHITE * (1 + .05 * fold) * w)[:, None] * (1 - .35 * edge)[:, None]; c = c * (.72 + .28 * step(e, .0, .05))[:, None]; h = weave + .010 * fold * k - .006 * edge
        if kind == 'shorts':      # (a gathered waist, and its cord)
            g = step(e, .26, .20) * (p[:, 1] > P.waist - .8 * k); c = c * (1 - .22 * g * (np.sin(a / .035 * np.pi) > 0))[:, None]; h = h + .010 * g * np.sin(a / .035 * np.pi); x, z = p[:, 0] / k, p[:, 2] - H[2]; yb = P.waist - .28 * k; v = (yb - p[:, 1]) / k; cord = (np.exp(-((np.abs(x) - .05 - .10 * np.clip(v, 0, 1)) / .022) ** 4) * (v > -.02) * (v < .62)) * (z > 0); c = mix(c, np.array([.86, .86, .84]), cord); h = h + .02 * cord
        return c, h, None
    return f
def wool(kind):
    def f(D, P):
        """knitted: a deep rib round the edge, and a row or two of white in it above"""
        k = P.k; v, a = D.at['v'], D.at['a']; rib = v < .285; s_ = np.sin(a * 48); st = a * 60 / np.pi; row = v * 46; tri = np.abs((st % 1) - .5) * 2; knit = np.abs(np.sin((row + tri * .9) * np.pi)); shape_ = np.cos((st % 1 - .5) * np.pi); w = np.zeros(len(v)); al = (v - .29) / .71
        if kind == 'zigzag': w = np.maximum.reduce([step(np.abs(al - c - .055 * (np.abs(((a * 9 / np.pi) % 1) - .5) * 4 - 1)), .042, .030) for c in (.20, .44)]); w = np.maximum(w, step(np.abs(al - .32), .012, .008))
        if kind == 'rings': w = np.maximum.reduce([step(np.abs(al - c), .050, .042) for c in (.12, .36, .60)])
        if kind == 'flakes':
            q = ((a * 4 / np.pi) % 1 - .5) * (np.pi / 4) * 1.0 * np.cos(np.clip(al, 0, 1) * 1.1) * 1.4; z = (al - .28) * .98; r = np.hypot(q, z); t = np.arctan2(z, q); w = step(r, .215, .205) * step(np.abs(np.sin(t * 3)) * r, .040, .026); w = np.maximum(w, step(np.abs(r - .120), .026, .014) * (np.abs(np.sin(t * 3)) < .7)); w = np.maximum(w, step(np.abs(al - .57), .018, .012)); w = np.maximum(w, step(np.abs(al - .03), .018, .012))
        w = w * (v > .30); g = noise(D.p, .30, 5) * .07 + noise(D.p, .012, 3, 1) * .10; c = np.where(rib, .50 * (1 + .30 * s_), .52 * (.80 + .28 * knit * shape_)); c = c * (1 - w) + .92 * (.92 + .10 * knit) * w; c = c * (1 - .45 * np.exp(-((v - .292) / .012) ** 2)); h = np.where(rib, .030 * s_, .014 * knit * shape_) + .004 * noise(D.p, .010, 9, 2); return (c * (1 + g))[:, None] * np.ones(3)[None], h, None
    return f
def fluff(D, P): n = noise(D.p, .10, 41, 3); m = noise(D.p, .022, 42, 2); return (.62 * (1 + .34 * n + .30 * m))[:, None] * np.ones(3)[None], .045 * n + .022 * m, None
for w in ('spots', 'stripes', 'shorts'): make.PAINT[w + '-top'] = swim(w)
for w in ('zigzag', 'rings', 'flakes'): make.PAINT[w + '-hat'] = wool(w)
make.PAINT['wool-bobble'] = fluff
_was = make.PAINT['skin']
def skin(D, P):
    if not isinstance(P, Dipper): return _was(D, P)
    o = P.o['skin']; was = o['lines']; o['lines'] = was if D.name == 'head' else 0      # (the lines across a neck are for necks)
    c, h, n = civil._skin(D, P); k = P.k; p = D.p; o['lines'] = was
    # pink with the cold: the knees, the elbows, the hands and feet, the shoulders; and mottled all over
    if D.name != 'head':
        J = P.J; near = lambda q, r: np.exp(-((np.linalg.norm(p - q, axis=1)) / (r * k)) ** 2); s2 = lambda q: q * np.array([-1, 1, 1]); red = 0
        for b, r, w in (('lowerleg01.L', .75, .5), ('lowerarm01.L', .55, .45), ('foot.L', 1.1, .5), ('wrist.L', .9, .6), ('upperarm01.L', .9, .3)): q = J[b][0]; red = red + w * np.maximum(near(q, r), near(s2(q), r))
        m = np.clip(.5 + .9 * noise(p, .55, 51, 3), 0, 1); red = np.clip(red, 0, 1) * .55 + .28 * m; c = c * (1 + red[:, None] * np.array([.18, -.24, -.20])); s_, w = spots(p, .060, 57); h = h + .0016 * step(s_, .45, .15)      # (goose pimples)
        if P.o.get('fur') and D.name in ('chest',):      # (a grey chest)
            x, y = np.abs(p[:, 0]) / k, (p[:, 1] - J['upperarm01.L'][0][1]) / k; a = np.exp(-(x / .75) ** 2 - ((y + .75) / .75) ** 2) + .7 * np.exp(-(x / .22) ** 2) * step(y, -1.0, -1.4) * step(y, -4.6, -3.8); a = np.clip(a * 1.2, 0, 1) * (D.n[:, 2] > .05) * P.o['fur']; hair_ = np.abs(noise(p, (.030, .085, .03), 63, 2)); on = step(hair_, .20, .04); c = mix(c, np.array([.42, .40, .38]), a * on * .75); h = h + .006 * a * on
    return c, h, n
make.PAINT['skin'] = skin; make.dressed = dressed
def packed(id, d, raw):
    civil.packed(id, d, raw)
    if id not in DIP: return
    m = np.load(f'{d}/{id}.mesh.npz'); F, U = m['F'], m['U']; mats = [str(x) for x in m['mat']]; key = np.concatenate([F.reshape(-1, 1), np.round(U.reshape(-1, 2) * 16384)], 1); _, i = np.unique(key, axis=0, return_index=True); who = np.repeat(m['part'], 3)[i]; hw = np.fromfile(f'{raw}/hw.bin', 'f4').reshape(-1, 4); hw[np.isin(who, [j for j, t in enumerate(mats) if t == 'skin']), 3] = SKIN / 8; hw.astype('f4').tofile(f'{raw}/hw.bin'); print('dyed', np.bincount(np.round(hw[:, 3] * 8).astype(int)))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'pack': packed(*a[1:4])
    else: b = [x for x in a if x[0] != '-']; make.main(b[0], b[1], int(b[2]) if len(b) > 2 else 2048, '-n' not in a); make.usual(b[0], b[1], f'{b[1]}/{b[0]}.jpg')
