# PAUL'S CAR, THE OUTSIDE (carspec.py has the measurements; gtin.py makes the inside): bmw and its road wheel. A BMW 630d Gran Turismo, off his own photo.
# Made just as the other three are (cars.py: read that first), with its own curves. It's 0.8 m longer than they are, so the pictures it's unrolled onto are longer too.
import copy, cars
from cars import *
from carspec import ROUND
from shapely.geometry import Polygon
# (once round this one: a longer, wider oblong. cars.py's own functions look these up as they go, so they're put in there; nothing else is made in the same run)
G_ = dict(YG=np.arange(-2.8, 2.8001, U), SA=0.92, SL=2.50, SR=0.50, YT=2.75); G_.update(S1=G_['SA'] - G_['SR']); G_.update(S2=G_['S1'] + G_['SR'] * math.pi / 2); G_.update(S3=G_['S2'] + 2 * (G_['SL'] - G_['SR'])); G_.update(S4=G_['S3'] + G_['SR'] * math.pi / 2); G_.update(SM=G_['S4'] + G_['S1']); G_.update(SG=np.arange(0, G_['SM'] + U, U))
vars(cars).update(G_); globals().update(G_); THINGS.clear()

class Long(cars.Body):
    """the same solid, looked for further along; and behind the back doors its sides roll in to the glass over a soft shoulder, not a crease"""
    def __init__(s, sp, C):
        super().__init__(sp, {k: v for k, v in C.items() if k not in ('press', 'press_top')}); s.C = C; Y = YG[:, None]; h = s.G.h; k = step(Y, 1.15, 1.70); h = h * (1 - k) + gaussian_filter(h, (0, C['shoulder'] / U), mode='nearest') * k; s.G = T2(h, YG, ZG, 0.004); A, Z2 = np.meshgrid(AG, ZG, indexing='ij'); s.F = T2(s.F.h + crv(C['beak'])(A) * step(Z2, .46, .60) * (1 - step(Z2, .84, 1.0)), AG, ZG, 0.004); s.bare = copy.copy(s); s.bare.bare = s.bare; A3, Y3 = np.meshgrid(AG, YG, indexing='ij')
        if 'press' in C: s.D = T2(C['press'](s, *np.meshgrid(SG, ZG, indexing='ij')), SG, ZG, 0.003, norm=False)
        if 'press_top' in C: s.E = T2(C['press_top'](s, A3, Y3), AG, YG, 0.004, norm=False)
    def mixed(s, w, f, b, h, g, r, ws, k, y, z, d, e):
        return super().mixed(w, f, b, h, np.maximum(g, np.where(y > 1.5, smax(w, b, s.C.get('kb', 0.16)) - 0.001, -9.0)), r, ws, k, y, z, d, e)      # (the top half never sticks out past the tail's round corners)
    def front(s, x, z): return np.array([x, s._hit(lambda t: s.f(np.full_like(t, x), t, np.full_like(t, z)), -2.8, 0.5), z])
    def back(s, x, z): return np.array([x, s._hit(lambda t: s.f(np.full_like(t, x), t, np.full_like(t, z)), 2.8, -0.5), z])
    def at(s, q, z):
        b = s.bare; g = (lambda x: b.fr(x, z)[0] - q) if q < S1 + .40 else (lambda x: b.bk(x, z)[0] - q) if q > SM - S1 - .40 else None
        if g is not None and g(0.0) * g(.90) < 0: x = brentq(g, 0.0, .90, xtol=1e-4); return b.front(x, z) if q < SM / 2 else b.back(x, z)
        y = brentq(lambda y: b.sd(y, z)[0] - q, -2.45, 2.45, xtol=1e-4); return b.side(y, z)
    def skin(s, h=0.010):
        from skimage.measure import marching_cubes
        k = round(h / U); ix = np.arange(0, int(0.99 / U), k); iy = np.arange(int(0.15 / U), len(YG) - int(0.15 / U), k); iz = np.arange(int(0.08 / U), int(1.70 / U), k); D = np.stack([s.slab(i, iy, iz) for i in ix]).astype('f4'); h = k * U
        V, F, _, _ = marching_cubes(D, 0.0, spacing=(h, h, h)); V = V + (0, YG[iy[0]], ZG[iz[0]]); m = V[:, 0] < 1e-6; V = V.astype('f8'); V = s.snap(V, 2); V[m, 0] = 0; V[:, 0] = np.maximum(V[:, 0], 0); return V, F
cars.Body = Body = Long

BM = {}
def bmw_shape():
    sp = CARS['bmw']; C = {}
    z =                      [0.15, 0.25, 0.35, 0.50, 0.65, 0.80, 0.92, 1.02, 1.12, 1.25]
    C['W'] = dict(z=z, y=    [-2.54, -2.30, -2.00, -1.658, -1.25, -0.7, 0.0, 0.7, 1.1, 1.412, 1.75, 2.10, 2.35, 2.53], x=[
        [.74, .78, .80, .805, .80, .775, .74, .69, .64, .55],
        [.80, .845, .865, .875, .872, .855, .82, .765, .705, .60],
        [.82, .875, .900, .912, .912, .900, .87, .815, .755, .64],
        [.82, .880, .912, .930, .934, .926, .900, .853, .795, .69],
        [.82, .875, .905, .925, .931, .928, .910, .875, .83, .75],
        [.82, .868, .893, .915, .924, .925, .915, .893, .855, .78],
        [.82, .865, .890, .913, .925, .930, .923, .902, .868, .80],
        [.82, .868, .895, .920, .934, .940, .934, .913, .878, .81],
        [.82, .875, .905, .932, .945, .949, .942, .920, .882, .81],
        [.82, .880, .912, .940, .950, .951, .942, .918, .878, .80],
        [.80, .870, .905, .930, .940, .939, .926, .898, .855, .77],
        [.76, .835, .872, .897, .906, .903, .888, .858, .815, .73],
        [.69, .765, .805, .832, .842, .840, .824, .795, .755, .68],
        [.61, .69, .73, .755, .765, .764, .75, .725, .69, .62]])
    C['nose'] = [(0.10, -2.39), (0.20, -2.468), (0.28, -2.500), (0.40, -2.524), (0.50, -2.541), (0.56, -2.543), (0.62, -2.534), (0.70, -2.520), (0.78, -2.492), (0.835, -2.44), (0.88, -2.355), (1.0, -2.0), (1.3, -1.2)]
    C['nose_bow'] = [(0, 0), (0.15, 0.004), (0.3, 0.018), (0.5, 0.062), (0.65, 0.128), (0.75, 0.205), (0.85, 0.33), (0.95, 0.54)]; C['kf'] = 0.26; C['beak'] = [(0, 0), (0.15, 0.005), (0.3, 0.016), (0.45, 0.030), (0.6, 0.031), (0.75, 0.022), (0.9, 0.008), (1.0, 0)]      # (the grille's end stands further out than the bumper under it: a beak)
    C['tail'] = [(0.10, 2.32), (0.22, 2.445), (0.32, 2.500), (0.42, 2.530), (0.55, 2.545), (0.66, 2.535), (0.74, 2.505), (0.80, 2.480), (0.90, 2.465), (1.00, 2.468), (1.08, 2.478), (1.13, 2.480), (1.3, 2.42)]
    C['tail_bow'] = [(0, 0), (0.15, 0.003), (0.3, 0.012), (0.5, 0.044), (0.65, 0.100), (0.75, 0.170), (0.85, 0.29), (0.95, 0.49)]
    bz = crv([(-2.7, 0.70), (-2.52, 0.795), (-2.45, 0.838), (-2.35, 0.870), (-2.1, 0.924), (-1.8, 0.966), (-1.5, 0.999), (-1.25, 1.022), (-1.0, 1.038), (-0.8, 1.042), (2.7, 1.042)]); drop = crv([(0, 0), (0.2, 0.002), (0.4, 0.007), (0.55, 0.012), (0.65, 0.018), (0.75, 0.027), (0.85, 0.050), (1.0, 0.13)])
    C['belt'] = [(-1.2, 1.000), (-1.0, 1.008), (-0.6, 1.026), (0.0, 1.050), (0.7, 1.076), (1.1, 1.088), (1.4, 1.092), (1.75, 1.078), (2.1, 1.052), (2.6, 1.01)]; C['belt_w'] = [(-1.2, 0.835), (-1.0, 0.855), (-0.5, 0.872), (0.0, 0.880), (0.5, 0.882), (1.0, 0.880), (1.3, 0.868), (1.9, 0.80), (2.5, 0.70)]
    bl = crv(C['belt']); dk = crv([(1.5, 1.100), (2.2, 1.108), (2.40, 1.118), (2.60, 1.128)]); C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - 0.6 * step(Y, -2.2, -1.0))) * (1 - t) + (bl(Y) + 0.003) * t) * (1 - r) + (dk(Y) - 0.02 * A ** 2 - 0.13 * A ** 4) * r)(step(Y, -1.0, -0.8), step(Y, 1.60, 1.80)); C['kh'] = lambda y: 0.10 - 0.075 * step(y, -1.0, -0.7) + 0.02 * step(y, 1.6, 1.8)
    C['rail'] = [(-0.7, 1.29), (-0.45, 1.362), (-0.2, 1.425), (0.1, 1.462), (0.3, 1.474), (0.55, 1.479), (0.9, 1.462), (1.2, 1.425), (1.5, 1.367), (1.8, 1.285), (2.1, 1.19), (2.6, 1.02)]; C['rail_w'] = [(-0.7, 0.60), (-0.2, 0.624), (0.1, 0.642), (0.4, 0.650), (0.9, 0.635), (1.3, 0.605), (1.8, 0.555), (2.2, 0.52), (2.6, 0.49)]
    C['roof'] = [(-0.7, 1.33), (-0.215, 1.468), (-0.05, 1.503), (0.15, 1.527), (0.45, 1.538), (0.8, 1.525), (1.1, 1.497), (1.4, 1.446), (1.7, 1.380), (2.0, 1.305), (2.6, 1.14)]
    C['screen_bow'] = 0.15; C['screen_belly'] = -0.026; C['back_bow'] = 0.17; C['kk'] = .05; C['shoulder'] = 0.055; C['spoiler'] = lambda A, Z: -2.618 * np.maximum(0, 1.108 - Z)
    C['floor'] = [(-2.7, 0.215), (-2.1, 0.185), (-1.2, 0.180), (1.0, 0.185), (2.0, 0.215), (2.7, 0.30)]; C['well_r'] = .392; C['rear'] = (1.45, 1.75)
    C['weight'] = lambda P: np.where(P[:, 2] < .23, 1, 1 - .7 * np.maximum(step(P[:, 1], -1.6, -2.0), .5 * step(P[:, 1], 2.0, 2.25)))
    C['press'] = bmw_press; C['press_top'] = bmw_press_top; C['art'] = bmw_art; C['windows'] = bmw_windows; return sp, C
SHAPES['bmw'] = bmw_shape
KID = [(.018, .760), (.036, .783), (.080, .791), (.405, .793), (.468, .778), (.496, .758), (.500, .735), (.480, .690), (.442, .620), (.398, .592), (.180, .580), (.076, .586), (.046, .608), (.024, .690)]
inset = lambda P, by: list(Polygon(P).buffer(-by, join_style=1, resolution=3).exterior.coords)[:-1]
def bmw_spots(B):
    """where everything is on it, as (s, z): off the photo"""
    sd, bk = B.sd, B.bk; ya, yb = B.sp['axle']
    return dict(
        lamp=[(1.313, .796), (1.277, .831), (1.202, .851), (1.094, .843), (.937, .818), (.764, .795), (.560, .781), (.529, .765), (.552, .743), (.560, .715), (.548, .678), (.663, .664), (.820, .667), (.975, .672), (1.060, .700), (1.192, .749)],
        kid=KID,
        grl=inset(KID, .0115), gin=inset(KID, .022),
        side=[(.800, .487), (.955, .513), (.972, .470), (.980, .306), (.932, .268), (.590, .246), (.512, .290), (.560, .385), (.606, .452)], mesh=[(.815, .468), (.625, .444), (.585, .375), (.545, .304), (.830, .328)],
        mid=[(-.1, .424), (.428, .420), (.452, .398), (.396, .306), (.372, .292), (-.1, .288)], midm=[(-.1, .416), (.352, .414), (.340, .299), (-.1, .296)],
        blade=[(.536, .500), (.458, .414), (.394, .292), (.350, .262), (-.1, .258)], lip=[(-.1, .238), (.36, .240), (.47, .262), (.545, .236), (.72, .206), (1.00, .200), (1.22, .200), (1.22, 0), (-.1, 0)],
        up=[(-1.35, .868), (-1.08, .915), (-.90, .930), (-.45, .934), (.1, .938), (.6, .955), (1.0, .975), (1.45, 1.000), (2.0, 1.010)], fold=[(-1.25, .505), (-.96, .490), (-.82, .432), (-.70, .404), (-.40, .388), (-.08, .386), (.38, .411), (.97, .465), (1.12, .478)],
        sill=[(-1.25, .245), (-.81, .252), (-.27, .268), (.45, .288), (1.045, .322), (1.2, .33)],
        vent=[(-1.040, .488), (-1.142, .487), (-1.142, .468), (-1.085, .455), (-1.030, .360), (-.935, .285), (-.915, .272), (-.950, .268), (-.985, .300)], slot=[(-1.050, .478), (-1.135, .478), (-1.120, .462), (-1.080, .448), (-1.026, .354), (-.945, .288), (-.985, .312), (-1.022, .385)],
        door_f=[(-.840, 1.010), (-.868, .935), (-.888, .865), (-.880, .758), (-.873, .55), (-.866, .40), (-.850, .262)], door_m=[(.212, 1.062), (.226, .925), (.240, .795), (.234, .610), (.250, .423), (.246, .282)], door_r=[(1.144, 1.090), (1.200, .985), (1.218, .895), (1.212, .800), (1.170, .700), (1.020, .450), (.955, .318)],
        tail=[(5.095, .990), (5.122, 1.016), (5.30, 1.020), bk(.74, 1.018), bk(.60, 1.012), bk(.45, .998), bk(.425, .985), bk(.44, .955), bk(.60, .945), bk(.632, .925), bk(.645, .862), bk(.72, .852), (5.300, .855), (5.240, .864), (5.110, .925)],
        back=[sd(1.86, .300), bk(.80, .345), bk(.60, .360), (SM + .1, .365), (SM + .1, 0), sd(1.86, 0)], pl=[(SM + .1, .838), bk(.29, .838), bk(.325, .820), bk(.300, .688), (SM + .1, .684)], tip=[bk(.735, .318), bk(.715, .345), bk(.500, .350), bk(.482, .322), bk(.520, .262), bk(.720, .262)])
def bmw_press(B, SS, ZZ):
    o = BM.setdefault('o', bmw_spots(B)); D = np.zeros(SS.shape); m = lambda k, soft=.01: mask(o[k] if isinstance(k, str) else k, SG, ZG, soft); y = SS - straight(0); st = lambda P: [(q + straight(0), z) for q, z in P]
    # the kidneys stand out in their frames, the bars well back; the lamps; the openings under them, and the blade that sweeps round the middle one
    D += -.013 * m('kid', .010) + .046 * m('gin', .008) + .006 * m('lamp', .008) + .020 * m('side', .014) + .014 * m('mesh', .010) + .036 * m('mid', .012) - .012 * ridge(o['blade'], SG, ZG, .016) - .008 * m('lip', .010)
    D += -.006 * ridge([(.86, .575), (.62, .560), (.47, .541), (.40, .512)], SG, ZG, .014)
    # the sides: a line from the front wheel through both handles to the tail lamps, soft hollow under it; the sharp fold low on the doors, tucked in under it and out again to the sill
    up, fo, si = (crv(o[k])(y) for k in ('up', 'fold', 'sill')); on = step(y, -1.32, -.95) * step(y, 1.75, 1.15); t = np.clip((up - ZZ) / .20, 0, 1); D += gaussian_filter(on * .011 * np.where(ZZ < up, np.sin(np.clip(t, 0, 1) * math.pi) ** .8, 0), (3, 1.4)) - .004 * on * np.exp(-np.maximum(ZZ - up, 0) / .05) * (ZZ > up)
    w = step(y, -1.0, -.72) * step(y, 1.10, .90); u = np.clip((fo - ZZ) / np.maximum(fo - si, .03), 0, 1); D += gaussian_filter(w * .024 * np.where((ZZ < fo) & (ZZ > si), np.clip(u / .30, 0, 1) ** .8 * (1 - .25 * u), 0), (2.5, 1.2)) - gaussian_filter(step(y, -1.02, -.85) * step(y, 1.05, .98) * .010 * (ZZ < si), (2.5, 1.4))
    D += .020 * m(st(o['slot']), .006) - .003 * m(st(o['vent']), .006)
    # the arches' lips, the handles' cups
    for yy in B.sp['axle']: r = np.hypot(y - yy, ZZ - B.sp['wheel_r']); D -= .006 * np.exp(-((r - .402) / .022) ** 2)
    for yy, z in ((.058, .914), (1.012, .957)): D += .012 * np.exp(-(((y - yy) / .085) ** 2 + ((ZZ - z) / .036) ** 2) ** 1.6)
    # behind: lamps, the plate's hollow, a crease right across under them, the black bottom with its two pipes
    D += -.004 * m('tail', .006) + .018 * m('pl', .014) - .007 * np.exp(-((ZZ - .846) / .016) ** 2) * step(SS, SM - .95, SM - .75) * (1 - m('pl', .02)) - .008 * m('back', .010) + .020 * m('tip', .010); return D
def bmw_press_top(B, A, Y):
    # the bonnet: a sharp line each side from the lamps to the screen's corners, a fainter pair from the kidneys, the middle a little proud
    e = np.interp(Y, [-2.35, -2.14, -1.83, -1.33, -.93], [.50, .560, .628, .680, .745]); i = np.interp(Y, [-2.40, -2.0, -1.4, -.95], [.20, .235, .30, .36]); f = step(Y, -.92, -1.06) * step(Y, -2.46, -2.25); return f * (.011 * step(A - e, -.004, .045) - .011 * step(A - e, .06, .17) + .004 * step(A - i, -.003, .05) - .004 * step(A - i, .05, .16))
def bmw_art(B):
    o = BM.setdefault('o', bmw_spots(B)); K = '#0a0d1c'; BK = '#17181a'; GB = '#070709'; sd, bk = B.sd, B.bk; st = lambda P: [(q + straight(0), z) for q, z in P]; C1, CG = '#dfe2e4', .92; hexa = 'M0 .008L.006 .001L.018 .001L.024 .008L.018 .015L.006 .015Z'
    d = Draw('bmww', SM, ZT, K, .97, defs=f'''<pattern id="hc" width="0.036" height="0.016" patternUnits="userSpaceOnUse"><rect width="0.036" height="0.016" fill="#020203"/><path d="{hexa}M.024 .008H.036" fill="none" stroke="#303236" stroke-width=".0036"/></pattern><pattern id="hcx" width="0.036" height="0.016" patternUnits="userSpaceOnUse"><rect width="0.036" height="0.016" fill="rgb(10,50,0)"/><path d="{hexa}M.024 .008H.036" fill="none" stroke="rgb(210,205,0)" stroke-width=".0036"/></pattern>'''); dot = lambda x, z, L: [d.line([(x, z), (x + 1e-5, z)], w, c, .95, mt, h) for w, c, mt, h in L]
    def net(P): d.poly(P, 'url(#hc)', 0); d.x[-1] = d.x[-1].replace(d.k(.5, 0, 0), 'url(#hcx)')
    d.poly([(-1, -1), (SM + 1, -1), (SM + 1, .20), (-1, .20)], '#101011', .2)
    # round the side windows: gloss black, one long shape from the mirror to the tip behind the back door, a brighter edge under it
    T0 = [sd(-.905, 1.006)] + [sd(y, float(B.belt(y)) - .008) for y in (-.7, -.4, 0, .4, .8, 1.1)] + [sd(1.36, 1.096), sd(1.55, 1.132), sd(1.625, 1.165), sd(1.60, 1.245), sd(1.46, 1.325), sd(1.20, 1.392), sd(.86, 1.446), sd(.50, 1.470), sd(.22, 1.468), sd(.01, 1.437), sd(-.14, 1.388), sd(-.32, 1.300), sd(-.62, 1.150)]; d.poly(T0, GB, .95, h=.40); d.line(T0[:12], .005, '#2c2e33', .9, 0, .75, smooth=False)
    # shut lines
    for k in ('door_f', 'door_m', 'door_r'): d.gap(st(o[k]))
    d.gap(cars.SEAM['bmw'][:-1]); W2 = [(1.36, .850), (1.55, .888), (1.799, .934), (1.960, .971), (2.052, .985), (2.217, 1.042), (2.272, 1.078)]; d.gap(W2, .0045); d.gap([(1.287, .728), (1.474, .713)]); d.gap([(5.236, .862), (5.178, .814), (5.039, .762), (4.895, .712)])
    d.gap([bk(.62, 1.10), bk(.615, 1.02), bk(.612, .94), bk(.640, .845), bk(.60, .70), bk(.54, .640), (SM + .1, .630)])
    # the kidneys: a bright frame, the black bars upright in the dark behind
    d.line([(.86, .580), (.62, .565), (.47, .546), (.40, .518)], .004, '#1b2138', .97, 0, .8)
    d.poly(o['kid'], '#d3d7da', .94, 1, 1, smooth=True, rim=(.007, '#050506', .3)); d.poly(inset(KID, .0095), '#777c82', .9, 1, .8); d.poly(o['grl'], '#020203', .2, 0, .0)
    for i in range(11): x0 = .058 + i * .0372; t = i / 10; zt = .782 - .007 * (i == 0) - .004 * (i == 10); zb = .598 + .010 * (i == 0) + max(0, i - 8) * .018; x1 = x0 + (.020 - .034 * t); d.line([(x0, zt - .004), ((x0 + x1) / 2 + .003, .69), (x1, zb + .006)], .0135, '#17181b', .9, 0, 1, smooth=True, cap='butt'); d.line([(x0 - .004, zt - .005), ((x0 + x1) / 2 - .001, .69), (x1 - .004, zb + .007)], .0024, '#5b5f66', .9, 0, 1, smooth=True, cap='butt')
    # the lamps: bright along the top and round the outside corner; two dark bowls, each with its white hooked ring; the little block at the inner end
    P = o['lamp']; d.poly(P, '#0d0e11', .95, rim=(.006, '#050506', .1)); d.poly([(1.300, .797), (1.270, .823), (1.200, .841), (1.094, .834), (.937, .809), (.764, .787), (.560, .774), (.545, .766), (.566, .754), (.764, .767), (.937, .788), (1.080, .812), (1.135, .806), (1.168, .775), (1.185, .757)], '#c6cbd0', .95, 1, .7); d.poly([(1.288, .798), (1.262, .815), (1.200, .829), (1.15, .826), (1.175, .790), (1.192, .764)], '#eef1f4', .92, 0, .6); d.line([(1.085, .806), (.937, .781), (.764, .760), (.572, .748)], .0030, '#f2f5f8', .9, 0, .9, smooth=False)
    R1, R2 = [(.972, .789), (1.028, .791), (1.064, .764), (1.062, .722), (1.022, .695), (.962, .684), (.917, .700), (.902, .728)], [(.752, .768), (.806, .773), (.845, .746), (.838, .705), (.796, .684), (.747, .682), (.708, .713), (.612, .722)]
    for (x, z), r in (((.984, .738), .039), ((.776, .729), .036)): dot(x, z, ((r * 2.1, '#3a3e44', 1, .3), (r * 1.75, '#a4abb2', 1, .5), (r * 1.3, '#1b1e23', 0, .3), (r * .95, '#b6bdc5', 1, .7), (r * .45, '#eef2f6', 0, .8)))
    for R in (R1, R2): d.line(R, .0165, '#aab1b9', .8, 0, .8); d.line(R, .0115, '#ffffff', .8, 0, 1)
    d.line([(1.056, .742), (1.008, .742)], .004, '#dfe5ea', .8, 0, .9); d.line([(.838, .737), (.795, .737)], .004, '#dfe5ea', .8, 0, .9); d.poly([(.655, .711), (.590, .706), (.601, .682), (.683, .682)], '#5b6067', .9, 1, .6, rim=(.003, '#c9cfd5', .8)); d.poly([(.640, .706), (.603, .703), (.610, .688), (.656, .688)], '#1b1d21', .9); d.line([(1.03, .681), (.965, .676), (.820, .671), (.668, .668), (.560, .681)], .004, '#c3c9ce', .9, 1, .8, smooth=False)
    # the openings: honeycomb in dark corners, the blade round the middle one
    d.poly(o['side'], '#060609', .9, rim=(.003, '#1a1c22', .7)); net(o['mesh']); d.poly(o['mid'], '#050507', .9); net(o['midm']); d.poly([(.362, .412), (.420, .409), (.432, .394), (.385, .310), (.352, .302)], '#030304', .5, h=.2, rim=(.004, '#1b1c20', .9)); d.line([(.536, .500), (.458, .414), (.394, .292), (.350, .262), (-.1, .258)], .020, K, .97, 0, 1, smooth=False); d.line([(.528, .497), (.450, .412), (.387, .296), (.346, .268), (-.1, .264)], .003, '#39415c', .97, 0, 1, smooth=False)
    d.poly(o['lip'], '#0d0e10', .45); d.line([(-.1, .238), (.36, .240), (.47, .262), (.545, .236), (.72, .206), (1.0, .200)], .003, '#2b2d31', .6, 0, .8, smooth=False)
    for x, z in ((.655, .610), (1.045, .600), (.36, .468)): dot(x, z, ((.017, '#04050a', 0, .3), (.012, '#0c1020', 0, .6)))
    # low down the sides: the vent behind the front wheel, the sill and its bright shoulder, the black under it
    d.poly(st(o['vent']), GB, .95, h=.8, rim=(.002, '#25272e', .7)); d.poly(st(o['slot']), '#020203', .2, h=0); d.gap([(q + straight(0), float(crv(o['sill'])(q))) for q in np.linspace(-.90, 1.02, 14)], .007); d.gap([(straight(-1.02), .470), (straight(-.95), .30), (straight(-.90), .253)], .003)
    d.poly([(straight(-1.02), .200), (straight(1.02), .218), (straight(1.02), 0), (straight(-1.02), 0)], '#0e0f11', .35, h=.4); d.poly(rounded([(straight(1.281), 1.040), (straight(1.440), 1.046), (straight(1.395), .930), (straight(1.350), .892), (straight(1.300), .885)], .02, 3), K, .97, op=0)
    # behind: the lamps' long L of light, the number's hollow, the black bottom, the pipes
    R = o['tail']; d.poly(R, '#6d070c', .95, rim=(.006, '#050505', .1)); d.poly([bk(.725, .905), (5.335, .908), (5.255, .915), (5.170, .940), (5.140, .965), (5.30, .968), bk(.70, .960)], '#b9c0c4', .9, 0, .5, op=.35); L1 = [bk(.445, .982), bk(.60, .996), bk(.74, 1.002), (5.30, 1.004), (5.150, 1.000), (5.118, .985), (5.128, .945), (5.245, .886), (5.310, .876), bk(.67, .876)]; d.line(L1, .013, '#d81d20', .95, 0, .8, smooth=False); d.line(L1, .005, '#ff6a5e', .95, 0, .9, smooth=False); d.line([bk(.46, .962), bk(.60, .968), bk(.66, .955), bk(.665, .890)], .006, '#a80f14', .95, 0, .7, smooth=False)
    d.poly(o['pl'], '#0b0c12', .7, rim=(.003, '#04050a', .3)); d.line([bk(.24, .830), (SM + .1, .830)], .010, '#1b1c20', .6, 0, .9, smooth=False); d.poly(o['back'], '#0c0d0f', .5, h=.45); d.line([bk(.44, .205), bk(.44, .340)], .006, '#050506', .3, 0, 0, smooth=False); d.line([bk(.22, .205), bk(.22, .330)], .006, '#050506', .3, 0, 0, smooth=False); d.poly(rounded([bk(.80, .452), bk(.56, .462), bk(.56, .440), bk(.80, .430)], .008), '#8e1012', .9, h=.7, rim=(.003, '#140203', .4)); d.poly(o['tip'], '#020202', .1)
    for x in (.20, .52): q = bk(x, .560); dot(q[0], q[1], ((.017, '#04050a', 0, .3), (.012, '#0c1020', 0, .6)))
    # .. and from above
    t = Draw('bmwt', AT, 2 * YT, K, .97); y = lambda P: [(p[0], p[1] + YT) for p in P]; t.poly(y([(-.1, -1.075), (.3, -1.055), (.5, -1.025), (.66, -.975), (.79, -.915), (.79, -.880), (.6, -.945), (.3, -1.02), (-.1, -1.04)]), '#0d0e10', .3)
    t.poly(y([(-.1, -1.045), (.3, -1.025), (.5, -.985), (.66, -.935), (.755, -.885), (.70, -.60), (.645, -.30), (.600, -.115), (.3, -.165), (-.1, -.182)]), '#060607', .9)
    t.gap(y([(.758, -.93), (.800, -.99), (.872, -1.154), (.884, -1.30), (.900, -1.55), (.86, -2.0)])[:4], .0045); t.poly(y([(-.1, -.10), (.44, -.075), (.495, -.03), (.505, .25), (.500, .70), (.47, 1.12), (.42, 1.16), (-.1, 1.175)]), '#050506', .97, rim=(.004, '#020202', .2)); t.gap(y([(-.1, .56), (.50, .55)]), .008); t.gap(y([(.560, -.05), (.592, .3), (.585, .9), (.545, 1.38), (.50, 1.75), (.47, 2.1)]), .004, col='#050508'); t.gap(y([(-.1, 1.345), (.3, 1.33), (.54, 1.29)]), .006)
    return d, t
def bmw_windows(B):
    G = lambda *L: side_glass(B, L, .020); return windows(B, [
        (G((.140, None), (.300, 1.447), (.150, 1.440), (.010, 1.414), (-.125, 1.367), (-.250, 1.306), (-.430, 1.214), (-.500, 1.150), (-.545, None)), [.015, .02, .06, .06, .06, .05, .03, .03, .012], 'glass front'),
        (G((-.535, 1.150), (-.620, 1.118), (-.735, 1.062), (-.800, None), (-.585, None)), .012, 'glass front'),
        (G((.268, None), (.430, 1.450), (.66, 1.443), (.88, 1.420), (1.098, 1.381), (1.092, 1.250), (1.042, None)), [.015, .02, .06, .06, .02, .05, .02], 'glass back'),
        (G((1.072, None), (1.118, 1.240), (1.126, 1.373), (1.28, 1.336), (1.44, 1.276), (1.535, 1.212), (1.553, 1.168), (1.500, 1.137), (1.36, None)), [.015, .05, .015, .06, .06, .04, .02, .03, .05], 'glass back')],
        [('S', 1.092, 1.452, .058, .05, 'glass screen'), ('K', 1.150, 1.412, .105, .06, 'glass back')], {'glass screen': ('#26302e', .20), 'glass front': ('#1d2524', .28), 'glass back': ('#050607', .80)})
cars.SEAM['bmw'] = [(0, .812), (.30, .813), (.48, .806), (.60, .798), (.764, .808), (.937, .831), (1.094, .857), (1.20, .865), (1.29, .858), (1.36, .850)]
cars.CW.update(P='M7 79V7H28Q43 7 43 24.5Q43 42 28 42H7', U='M7 0V52Q7 72 25 72Q43 72 43 52V0', L='M7 0V72H45')      # (the letters PAUL needs that the others didn't)
def roundel(nm, r, at, rot):
    f = svg('roundel', 512, 512, ROUND); m = mat('roundel', make=lambda n: dict(col=n.img(f)[0], gloss=.9), texel=2.6); o = slab(nm, [(math.cos(a) * r, math.sin(a) * r) for a in np.linspace(0, TAU, 25)[:-1]], .010, m); place(o, rot=rot); place(o, at); return o
@thing('bmw', tex=1024, tris=11000, ref='bmw', origin=(0, 0, 0), cage=.018, view=(-35, 5), ao=.75, unwrap=66)
def bmw():
    sp, C = bmw_shape(); B = Body(sp, C); w, t = C['art'](B); wall, top = skinmat('wall', w), skinmat('top', t); H = C['windows'](B); wells = wellcuts(B, C['well_r'])
    # (how sharp each part's picture is: the two ends most, the roof and the bottom least)
    def reg(Q, N, on): r = np.zeros(len(Q), int); r[(Q[:, 1] < -1.95) | (Q[:, 1] > 2.08)] = 1; r[(Q[:, 2] > 1.42) | ((N[:, 2] > .75) & (Q[:, 2] > 1.2))] = 2; r[(N[:, 2] > .6) & (Q[:, 1] < -.8) & (Q[:, 1] > -2.25)] = 4; r[~on | (N[:, 2] < -.75)] = 3; return r
    shell('bmw', B, wall, top, H, wells, 6300, regions=([1.0, 2.0, .40, .15, .55], reg)); bmw_bits(B); tidy()
def bmw_bits(B):
    o = BM['o']; paint = mat('paint', '#0a0d1c', .96, texel=.7); gb = mat('gloss black', '#0a0a0b', .94, texel=.5); ch = mat('chrome', '#d4d7d9', .95, True); dk = mat('dark chrome', '#4b4e53', .9, True, texel=.8); lens(B, o['lamp'], mat('clear', glass=('#dfe7ea', .06)))
    plate('bmw', 'PAUL', B, B.bare.front(0, .497)[1] - .006, .497); plate('bmw', 'PAUL', B, B.back(0, .762)[1] + .004, .762, True, -20)
    # the round badges: on the bonnet's nose, and on the boot; 630d by the lamp
    p = B.bare.top(0, -2.405); n = B.bare.normal(np.array([p]))[0]; roundel('bf', .041, p - n * .001, (-math.degrees(math.atan2(n[2], -n[1])), 0, 0)); p = B.bare.back(0, .985); n = B.bare.normal(np.array([p]))[0]; roundel('bb', .041, p - n * .001, (math.degrees(math.atan2(n[2], n[1])), 0, 180))
    for i, (q, x) in enumerate(zip('630d', (-.475, -.512, -.549, -.587))): w = text(f'letter{i}', q, .040, .003, ch, (0, 0, 0), (90, 0, 180)); place(w, (x, B.bare.back(x, .902)[1] + .001, .902)); onto(w)
    mirrors(B, (.972, -.500, 1.098), '#08080a', (.098, .070), .130, foot=(0, -.625, 1.018), col2='#08080a'); handles(B, [(-.058, .172, .914), (.898, 1.124, .957)], paint, out=.022); wipers(B, [((.60, 1.078), (.66, 1.103), (.02, 1.078)), ((-.06, 1.066), (-.04, 1.080), (-.58, 1.092))])
    # the glass roof's front half, up on its hinges: a dark sheet a little above the roof, higher at its back; and in front of it, stood up right across the car on its two arms, what keeps the wind out
    P2, F, k = patch(rounded([(-.440, .000), (0, -.016), (.440, .000), (.452, .16), (.446, .330), (0, .342), (-.446, .330), (-.452, .16)], .04, 3), .16); up = lambda y: .008 + .026 * step(y, -.04, .34); V = np.array([[x, y, B.top(abs(x), y)[2] + up(y)] for x, y in P2]); m = len(V); rim = V[:k] - (0, 0, .012)
    same(mesh('sunroof', np.concatenate([V, rim]), [f if (lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))(*(P2[q] for q in f)) > 0 else f[::-1] for f in F] + [[i, m + i, m + (i + 1) % k, (i + 1) % k] for i in range(k)], mat('sunroof', '#07080a', .97, texel=.35), 40))
    X = np.array([-.468, -.456, -.425, -.30, -.15, 0, .15, .30, .425, .456, .468]); hi = np.array([.010, .040, .058, .064, .067, .068, .067, .064, .058, .040, .010]); Q = []
    for x, h in zip(X, hi): y = -.080 + .045 * (abs(x) / .468) ** 2; z = B.top(abs(x), y)[2]; t = min(z + h + .034 * (abs(x) / .468) ** 2 * (h > .02), 1.569); Q += [(x, y, z - .006), (x, y + .016, t - .004), (x, y + .026, t), (x, y + .040, t - .006), (x, y + .034, z - .006)]
    same(mesh('deflector', Q, [[i * 5 + j, i * 5 + 5 + j, i * 5 + 6 + j, i * 5 + 1 + j] for i in range(10) for j in range(4)] + [[0, 1, 2, 3, 4], [54, 53, 52, 51, 50]], mat('deflector', '#08080a', .93, texel=1.15), 40))
    for sx in (-1, 1): same(tube(f'arm{sx}r', [(sx * .458, -.03, B.top(.458, -.03)[2] + .052), (sx * .458, .12, B.top(.458, .12)[2] + .036), (sx * .458, .27, B.top(.458, .27)[2] + .004)], .009, mat('arms', '#0c0c0d', .5, texel=.3), 4, 2, 1, 1))
    p = B.top(0, 1.27); tube('fin', [(0, 1.17, p[2] + .026), (0, 1.24, p[2] + .036), (0, 1.300, p[2] + .044), (0, 1.322, p[2] - .012)], [.004, .017, .013, .014], paint, 12, 6, 4, 1, flat=1.5)
    # blue brakes; the two pipes, square-cut, let into the black under the bumper
    calipers(B, .172, '#173a94')
    for sx in (-1, 1): Q = np.array([B.bare.back(abs(x), z) for x, z in rounded([(.735, .318), (.715, .343), (.500, .348), (.485, .322), (.520, .264), (.718, .264)], .014, 2)]); Q = Q * (sx, 1, 1) + (0, -.002, 0); onto(tube(f'pipe{sx}', Q, .010, ch, 8, 4, 1, 1, closed=True))
@thing('bmw-wheel', tex=384, tris=1800, ref='bmw', origin=(0, 0, 0), cage=.008, view=(-68, 6), ao=.8)
def bmw_wheel():
    # black: five pairs of spokes side by side, each broad towards the rim and slim by the hub, blue behind them
    sp = CARS['bmw']; R = .2700; f0 = sp['wheel_w'] / 2 - .018; dish = lambda r: f0 - .007 - .012 * step(np.asarray(r, float), .24, .10) - .007 * step(np.asarray(r, float), R * .56, R * .50); W = []; E = R * .935
    for k in range(5):
        a = math.radians(90 + 36 + 72 * k); u = lambda r, o, b=a: (math.cos(b) * r - math.sin(b) * o, math.sin(b) * r + math.cos(b) * o); at = lambda o: math.sqrt(E * E - o * o); b = a + math.radians(72); e0, e1 = math.atan2(.205 * R, at(.205 * R)), math.radians(72) - math.atan2(.205 * R, at(.205 * R))
        W.append(rounded([u(at(.066 * R), -.066 * R), u(E, 0), u(at(.066 * R), .066 * R), u(R * .57, .036 * R), u(R * .50, .056 * R), u(R * .25, .040 * R), u(R * .25, -.040 * R), u(R * .50, -.056 * R), u(R * .57, -.036 * R)], R * .012, 1))
        W.append(rounded([u(at(.205 * R), .205 * R)] + [(math.cos(a + e0 + (e1 - e0) * t) * E, math.sin(a + e0 + (e1 - e0) * t) * E) for t in (.2, .4, .6, .8)] + [u(at(.205 * R), -.205 * R, b), u(R * .57, -.170 * R, b), u(R * .50, -.118 * R, b), u(R * .245, -.100 * R, b), u(R * .245, .100 * R), u(R * .50, .118 * R), u(R * .57, .170 * R)], R * .014, 1))
    def art(d):
        o = lambda P: [(p[0] + R, p[1] + R) for p in P]; d.poly(o(pol(arcp(R * 1.02, 0, 354, 60))), '#131417', .93)
        for k in range(5):
            a = 126 + 72 * k
            for s in (-1, 1): c, q = math.cos(math.radians(a)), math.sin(math.radians(a)); g = lambda r, w: (c * r - q * w * s, q * r + c * w * s); d.line(o([g(R * .56, .100 * R), g(R * .92, .132 * R)]), .0022, '#2b2d32', .95, 0, 1.0, smooth=False); d.line(o([g(R * .53, .055 * R), g(R * .53, .165 * R)]), .004, '#3b3e44', .95, 0, .7, smooth=False)
            p = pol([(R * .185, 90 + 72 * k)])[0]; q = (p[0] + R, p[1] + R); d.line([q, (q[0] + 1e-5, q[1])], .020, '#050506', .3, 0, .0); d.line([q, (q[0] + 1e-5, q[1])], .012, '#24262a', .7, 1, .4)
        d.poly(o(pol(arcp(.036, 0, 350, 36))), '#8d9196', .92, 1, .9); g = lambda t: f'<g transform="translate({R} {R}) scale({.060 / 512} {-.060 / 512}) translate(-256 -256)">{t}</g>'; d.raw(g(ROUND.replace('id="a"', 'id="aw"').replace('#a"', '#aw"')), f'<circle cx="{R}" cy="{R}" r=".030" fill="{d.k(.9, 0, 1)}"/>')
    wheel('bmw', sp, R, W, dish, art, crown=.008, rim=('#1b1c20', .93, False), side='#0c0d0f', inner='#121315', size='245/40 R20', word='SPORT TOURING', thick=.034, lipw=.950)


if __name__ == '__main__': make()
