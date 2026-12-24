# Nan's HANGRY-O-METER: a proper brass gauge with an enamel face, for the wall of each house. (Run: run.sh gauge.py [-q] id…)
from base import *
from math import sin, cos, pi, radians
O = dict(ref='none')
CREAM, INK, RED = '#fbf3dc', '#2a1a10', '#b3121f'
def P(cx, cy, r, a): a = radians(a); return cx + r * sin(a), cy - r * cos(a)      # (a: degrees clockwise from straight up)
def arc(cx, cy, r, a0, a1): x0, y0 = P(cx, cy, r, a0); x1, y1 = P(cx, cy, r, a1); return f'M{x0:.2f} {y0:.2f} A{r} {r} 0 {int(abs(a1 - a0) > 180)} {int(a1 > a0)} {x1:.2f} {y1:.2f}'
def band(cx, cy, r0, r1, a0, a1): x0, y0 = P(cx, cy, r1, a0); x1, y1 = P(cx, cy, r1, a1); x2, y2 = P(cx, cy, r0, a1); x3, y3 = P(cx, cy, r0, a0); return f'M{x0:.2f} {y0:.2f} A{r1} {r1} 0 0 1 {x1:.2f} {y1:.2f} L{x2:.2f} {y2:.2f} A{r0} {r0} 0 0 0 {x3:.2f} {y3:.2f} Z'
def nan(x, y, r, mood):
    """a little enamel Nan (her short fair crop, her hoops): 0 happy, 1 peckish, 2 hangry, 3 really needs her dinner (cross, never nasty)"""
    k = r / 42; s0, s1 = [('#ffe3c8', '#eab98f'), ('#ffdfc2', '#e8b288'), ('#ffcdab', '#e2946a'), ('#ffb393', '#d87252')][mood]; g = f'n{int(x)}{int(y)}'; o = f'<defs><radialGradient id="{g}" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="{s0}"/><stop offset="1" stop-color="{s1}"/></radialGradient><linearGradient id="{g}h" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#d9a864"/><stop offset=".5" stop-color="#b17a3c"/><stop offset="1" stop-color="#7d4f22"/></linearGradient></defs><g transform="translate({x:.1f},{y:.1f}) scale({k:.3f})" stroke-linecap="round" stroke-linejoin="round">'
    if mood == 3:
        for s in (-1, 1): o += ''.join(f'<circle cx="{s * a}" cy="{b}" r="{c}" fill="#ffffff" stroke="#8a8f96" stroke-width="2"/>' for a, b, c in ((42, -6, 6), (48, -18, 9), (42, -31, 6.5)))
    for s in (-1, 1): o += f'<circle cx="{s * 28.5}" cy="6" r="5" fill="{s1}" stroke="{INK}" stroke-width="1.8"/><circle cx="{s * 30}" cy="15" r="4" fill="none" stroke="#f4f6f8" stroke-width="2.4"/>'
    o += f'<path d="M-28 -4 Q-30 22 -16 31 Q0 40 16 31 Q30 22 28 -4 Q24 -28 0 -28 Q-24 -28 -28 -4 Z" fill="url(#{g})" stroke="{INK}" stroke-width="2.4"/><path d="M-27 8 Q-36 -2 -34 -20 Q-31 -42 -4 -44 Q26 -46 33 -22 Q37 -4 28 8 Q28 -4 23 -14 Q10 -10 3 -21 Q-4 -9 -19 -13 Q-25 -4 -27 8 Z" fill="url(#{g}h)" stroke="#5a3614" stroke-width="2.4"/>'
    o += '<path d="M-29 -8 Q-28 -28 -10 -39 M-22 -15 Q-17 -31 0 -40 M-8 -14 Q-1 -22 3 -38 M8 -17 Q14 -26 10 -39 M18 -15 Q24 -25 18 -35" fill="none" stroke="#f0cc8c" stroke-width="2" opacity=".8"/>'
    for s in (-1, 1):
        o += f'<circle cx="{s * 17}" cy="14" r="6.5" fill="#e2543c" opacity="{[.34, .26, .44, .68][mood]}"/><ellipse cx="{s * 11}" cy="2" rx="6.8" ry="{4.8 if mood > 1 else 6}" fill="#fff" stroke="{INK}" stroke-width="1.8"/><circle cx="{s * 11 + .6}" cy="2.4" r="3.8" fill="#2a3234"/>'
        o += f'<path d="M{s * 19} {-10 if mood == 3 else -8} L{s * 5} {-2 if mood == 3 else -3.6}" stroke="#7d4f22" stroke-width="4"/>' if mood > 1 else f'<path d="M{s * 18} -5.5 Q{s * 11} {-8.5 if mood else -11} {s * 5} {-6 if mood else -7.5}" fill="none" stroke="#7d4f22" stroke-width="3.4"/>'
    o += ['<path d="M-12.500 17.500 Q0 35 12.500 17.500 Q0 21 -12.500 17.500 Z" fill="#c23a4e" stroke="#7a1c2a" stroke-width="2"/><path d="M-9 19.500 Q0 22.400 9 19.500 L7 23 Q0 25.500 -7 23 Z" fill="#fff"/>', '<path d="M-9 23.500 Q1 19.500 10 22" fill="none" stroke="#c23a4e" stroke-width="4"/>', '<path d="M-10 26.500 Q0 16 10 26.500" fill="none" stroke="#c23a4e" stroke-width="4.200"/>', '<path d="M-10.500 28.500 Q0 10 10.500 28.500 Q0 23.500 -10.500 28.500 Z" fill="#6a1019" stroke="#c23a4e" stroke-width="3"/>'][mood]
    return o + '</g>'
def choc(x, y, s, rot=-14):
    """a bar of chocolate coming out of its purple wrapper"""
    o = f'<g transform="translate({x},{y}) rotate({rot}) scale({s})"><rect x="-34" y="-21" width="52" height="42" rx="3" fill="#5a2d14" stroke="#2f1406" stroke-width="2.500"/>'
    for i in range(3):
        for j in range(3): o += f'<rect x="{-31.5 + i * 13.500:.1f}" y="{-18.500 + j * 12.700:.1f}" width="11.500" height="10.700" rx="1.500" fill="#7a4220"/><path d="M{-30 + i * 13.500:.1f} {-9.500 + j * 12.700:.1f} v-7.500 h8.500" fill="none" stroke="#a5663a" stroke-width="1.600"/>'
    return o + '<path d="M4 -23 l4 4 l-4 5 l4 5 l-4 5 l4 5 l-4 5 l4 5 l-4 5 l4 7 H40 V-23 Z" fill="#6a2a9a" stroke="#36104f" stroke-width="2.500" stroke-linejoin="round"/><path d="M9 -23 l4 4 l-4 5 l4 5 l-4 5 l4 5 l-4 5 l4 5 l-4 5 l4 7" fill="none" stroke="#e8d9a8" stroke-width="2.600"/><path d="M18 -6 H36 M18 2 H36" stroke="#f0d77a" stroke-width="4"/></g>'
def scale(cx, cy, R, w, a0, a1, bands, num, fs, face, faceR):
    """the coloured scale: bands [(colour, words, letters' size)], fine engraved lines and numbers outside it, a face in the middle of some"""
    n = len(bands); st = (a1 - a0) / n; o = '<defs>' + ''.join(f'<radialGradient id="z{i}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{R}"><stop offset="{(R - w) / R:.3f}" stop-color="{c}" stop-opacity=".62"/><stop offset=".97" stop-color="{c}"/><stop offset="1" stop-color="{c}"/></radialGradient>' for i, (c, *_) in enumerate(bands)) + '</defs>'
    for i, (c, t, z) in enumerate(bands):
        b0, b1 = a0 + i * st, a0 + (i + 1) * st; o += f'<path d="{band(cx, cy, R - w, R, b0, b1)}" fill="#fff"/><path d="{band(cx, cy, R - w, R, b0, b1)}" fill="url(#z{i})" stroke="{INK}" stroke-width="3"/>'
        L = t.split('|'); 
        for j, l in enumerate(L): rr = R - z * 1.02 - 7 - j * z * 1.05; o += f'<path id="p{i}{j}" d="{arc(cx, cy, rr, b0 - 8, b1 + 8)}" fill="none"/><text font-family="Archivo Black" font-size="{z}" fill="{INK if i < n - 1 else "#fff"}" text-anchor="middle"><textPath href="#p{i}{j}" startOffset="50%">{l}</textPath></text>'
    for i, m, *q in face: x, y = P(cx, cy, R - w * faceR, a0 + (i + 0.5 + (q[0] if q else 0)) * st); o += nan(x, y, w * 0.20, m)
    for k in range(51):
        a = a0 + (a1 - a0) * k / 50; big = k % 5 == 0; x0, y0 = P(cx, cy, R + 5, a); x1, y1 = P(cx, cy, R + (23 if big else 13), a); o += f'<path d="M{x0:.1f} {y0:.1f} L{x1:.1f} {y1:.1f}" stroke="{INK}" stroke-width="{5 if big else 2.4}"/>'
        if big and num: x, y = P(cx, cy, R + 23 + num * 0.72, a); o += f'<text x="{x:.1f}" y="{y:.1f}" font-family="Playfair Display" font-weight="700" font-size="{num}" fill="{RED if k >= 40 else INK}" text-anchor="middle" dominant-baseline="central" transform="rotate({a if abs(a) < 95 else a + 180:.1f} {x:.1f} {y:.1f})">{k * 2}</text>'
    return o
def enamel(seed=1):
    """the shine and the little age of an old enamel face: fine crazing, a darker rim"""
    return ''
def metals():
    brass = mat('brass', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.03, 4), [(0.25, '#b98a34'), (0.6, '#d9ac4e'), (0.85, '#e8c56e')]), '#7a5518', n.map(n.noise(0.006, 5, 0.7), 0.58, 0.75, 0, 0.35)), gloss=0.78, bump=n.bump(n.noise(0.0016, 3), 0.00005)), metal=True, texel=1.1)
    dark = mat('oldbrass', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4), [(0.3, '#6e4e1c'), (0.7, '#8f6a2c')]), gloss=0.6), metal=True)
    wood = mat('wood', make=lambda n: (lambda x, y, z: (lambda g: dict(col=n.mix(n.ramp(g, [(0.2, '#4a2412'), (0.5, '#6b371b'), (0.8, '#85491f')]), '#2e1408', n.map(n.noise(0.0025, 3, 0.6, at=n.vec(n.mul(x, 0.12), y, z)), 0.56, 0.72, 0, 0.5)), gloss=0.62, bump=n.bump(g, 0.0004)))(n.noise(0.035, 5, 0.6, at=n.vec(n.mul(x, 0.18), y, z), distort=0.7)))(*n.xyz()), texel=0.7)
    copper = mat('copper', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4), [(0.3, '#a8552c'), (0.7, '#cf7a48')]), gloss=0.7), metal=True, texel=0.7)
    return brass, dark, wood, copper
def screws(at, y, m, dark, r=0.0085):
    for i, (x, z) in enumerate(at):
        s = lathe(f'scr{i}', [(0, 0), (r, 0), (r * 0.93, r * 0.24), (r * 0.6, r * 0.42), (0, r * 0.48)], m, 28, 6); place(s, (x, y, z), (90, 0, 0)); c = box(f'slot{i}', (r * 1.7, r * 0.22, r * 0.5), dark, (x, y - r * 0.46, z), (0, 37 * i, 0)); onto(s, c)
def needle(L, tail, w, y, at, ang, red, dark, brass, hub=0.022):
    """a pointer with a broad arrow end, a moon on its tail and a brass boss in the middle"""
    o = [(0, L), (w * 1.7, L - w * 4.2), (w * 0.62, L - w * 3.4), (w * 0.95, 0), (w * 0.62, -tail * 0.6)] + [(cos(t) * w * 1.6, -tail + sin(t) * w * 1.6) for t in (0.6, 0, -0.8, -pi / 2, -pi + 0.8, pi, pi - 0.6)] + [(-w * 0.62, -tail * 0.6), (-w * 0.95, 0), (-w * 0.62, L - w * 3.4), (-w * 1.7, L - w * 4.2)]
    q = slab('needle', o, 0.0034, red, bevel=0.0009, seg=2, lo=0) if False else slab('needle', o, 0.0030, red); place(q, (at[0], y, at[1]), (0, ang, 0))
    b = lathe('boss', [(0, 0), (hub, 0), (hub, 0.004), (hub * 0.86, 0.0075), (hub * 0.45, 0.0095), (hub * 0.4, 0.0125), (0, 0.0135)], brass, 48, 14, 40); place(b, (at[0], y + 0.002, at[1]), (90, 0, 0))
def disc(name, r, y, m, at, n=96, lo=28):
    def mk(k, nm): return mesh(nm, [(at[0] - r * sin(TAU * i / k), y, at[1] + r * cos(TAU * i / k)) for i in range(k)], [tuple(range(k))], m, 40, [(0.5 - 0.5 * sin(TAU * i / k), 0.5 + 0.5 * cos(TAU * i / k)) for i in range(k)])
    o = mk(n, name); LOW[o.name] = mk(lo, name + '_lo'); return o

@thing('dt-hangry-sb', set='sandybay', tex=768, tris=1500, view=(24, 12), cage=0.004, ao=0.75, origin=(0, 0, 0), **O)
def hangry_sb():
    brass, dark, wood, copper = metals(); C = (0, 0.30); W = 1000
    s = f'<rect width="{W}" height="{W}" fill="{CREAM}"/><defs><radialGradient id="e" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fffaf0"/><stop offset=".8" stop-color="{CREAM}"/><stop offset="1" stop-color="#e2d2ab"/></radialGradient></defs><circle cx="500" cy="500" r="500" fill="url(#e)"/>'
    s += scale(500, 500, 408, 176, -120, 120, [('#46b14f', 'FINE', 44), ('#cfdd35', 'PECKISH', 40), ('#ff9a16', 'HANGRY', 42), ('#d92f2c', 'DO NOT|APPROACH', 34)], 34, 0, [(0, 0), (1, 1), (2, 2), (3, 3, -0.16)], 0.72)
    s += f'<path d="{arc(500, 500, 474, -122, 122)}" fill="none" stroke="{INK}" stroke-width="2.500"/>'
    s += choc(500, 375, 1.45) + f'<text x="500" y="694" font-family="Archivo Black" font-size="49" fill="{INK}" text-anchor="middle">HANGRY-O-METER</text><path d="M300 716 H700" stroke="{RED}" stroke-width="4"/><text x="500" y="765" font-family="Archivo Black" font-size="37" fill="{RED}" text-anchor="middle">NAN · LIVE READING</text><text x="500" y="832" font-family="Archivo Black" font-size="66" fill="{RED}" text-anchor="middle">1:58PM</text><text x="500" y="878" font-family="Libre Baskerville" font-weight="700" font-size="31" fill="#4a3626" text-anchor="middle">(serve the potatoes NOW)</text>'
    s += f'<path d="M430 912 q35 -16 70 0 q35 16 70 0" fill="none" stroke="{INK}" stroke-width="3"/>'
    face = mat('face', make=lambda n: dict(col=n.mix(n.img(svg('dt_hangry_sb', W, W, s))[0], '#8a6a3a', n.map(n.voronoi(0.05, 'DISTANCE_TO_EDGE', rand=1), 0.0, 0.0012, 0.16, 0.0)), gloss=0.55), texel=2.4)
    place(lathe('plinth', [(0, 0), (0.300, 0), (0.300, 0.010), (0.294, 0.016), (0.286, 0.018), (0, 0.018)], wood, 128, 36, 30), (0, 0, 0.30), (90, 0, 0))
    place(lathe('bezel', [(0.276, 0.016), (0.276, 0.034), (0.271, 0.043), (0.262, 0.0475), (0.254, 0.0465), (0.2495, 0.042), (0.2465, 0.034), (0.2455, 0.027)], brass, 160, 40, 40), (0, 0, 0.30), (90, 0, 0))
    onto(place(torus('bead', 0.2735, 0.0022, dark, seg=160, side=10), (0, -0.0385, 0.30), (90, 0, 0)))
    disc('dial', 0.2465, -0.0275, face, C, 128, 36)
    screws([(0.2885 * sin(radians(a)), 0.30 + 0.2885 * cos(radians(a))) for a in range(0, 360, 45)], -0.0175, brass, dark, 0.0068)
    needle(0.172, 0.056, 0.0062, -0.0345, C, -120 + 240 * 0.945, mat('needle', '#1c1512', 0.7), dark, brass)
    place(lathe('glass', [(0.2470, 0.0415), (0.200, 0.0470), (0.110, 0.0508), (0, 0.0520)], mat('glass', '#eef6f8', 0.95, glass=('#eef6f8', 0.06)), 96, 28, 180), (0, 0, 0.30), (90, 0, 0))
    # its pipe, tap and little whistle, as if her temper came up it
    x = -0.232; z = 0.300 + 0.232
    tube('pipe', [(-0.196, -0.020, 0.505), (-0.220, -0.020, 0.532), (-0.226, -0.020, 0.548)], 0.0072, copper, 16, 8, 5, 2)
    place(lathe('whistle', [(0, 0), (0.0100, 0), (0.0100, 0.006), (0.0135, 0.008), (0.0135, 0.014), (0.0098, 0.016), (0.0098, 0.022), (0.0128, 0.0235), (0.0128, 0.052), (0.0112, 0.058), (0.0040, 0.061), (0.0045, 0.067), (0, 0.069)], brass, 40, 12, 35), (-0.226, -0.020, 0.545), (0, 0, 0)); onto(box('slit', (0.019, 0.004, 0.0045), dark, (-0.226, -0.0315, 0.5735)))
    tube('lever', [(-0.226, -0.020, 0.551), (-0.250, -0.026, 0.553), (-0.262, -0.027, 0.547)], [0.0030, 0.0026, 0.0040], brass, 12, 5, 4, 1)

@thing('dt-hangry-tk', set='tewkes', tex=768, tris=1400, view=(24, 12), cage=0.004, ao=0.75, origin=(0, 0, 0), **O)
def hangry_tk():
    brass, dark, wood, copper = metals(); W, H = 1000, 560; cx, cy, R = 500, 470, 398
    s = f'<defs><radialGradient id="e" cx=".5" cy=".7" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".75" stop-color="{CREAM}"/><stop offset="1" stop-color="#e2d2ab"/></radialGradient></defs><rect width="{W}" height="{H}" fill="url(#e)"/>'
    s += scale(cx, cy, R, 178, -90, 90, [('#46b14f', 'FED', 40), ('#cfdd35', 'PECKISH', 32), ('#ffc21a', "WHERE'S|MY DINNER", 25), ('#ff7440', 'HANGRY', 34), ('#c01c1c', 'DO NOT|APPROACH', 26)], 27, 0, [(0, 0), (1, 1), (2, 1), (3, 2), (4, 3, -0.17)], 0.72)
    s += choc(500, 395, 1.15, -10)
    face = mat('face', make=lambda n: dict(col=n.mix(n.img(svg('dt_hangry_tk', W, H, s))[0], '#8a6a3a', n.map(n.voronoi(0.045, 'DISTANCE_TO_EDGE', rand=1), 0.0, 0.001, 0.16, 0.0)), gloss=0.55), texel=2.4)
    box('board', (0.56, 0.018, 0.46), wood, (0, -0.009, 0.23), r=0.006, seg=4, lo=1)
    # a fan-shaped brass case: half round on top, straight along the bottom
    k = 0.44 / W; w = 0.44; h = H * k; z0 = 0.090; zc = z0 + (H - cy) * k; ro = (0.5 * W - 4) * k
    fan = lambda r, d, n: [(r * cos(pi * i / n), zc + r * sin(pi * i / n)) for i in range(n + 1)] + [(-r, z0 - d), (r, z0 - d)]
    q = slab('case', fan(0.226, 0.012, 40), 0.028, brass, (0, 0, 0), bevel=0.005, seg=4, lo=1, holes=[fan(0.2075, -0.006, 40)[::-1]]); c = pts(q)[:, 1]; place(q, (0, -0.018 - 0.014 + 0.0, 0))
    rr = 0.2095; n = 40; V = [(rr * cos(pi * i / n), -0.0235, zc + rr * sin(pi * i / n)) for i in range(n + 1)] + [(-rr, -0.0235, z0 + 0.004), (rr, -0.0235, z0 + 0.004)]; mesh('dial', V, [tuple(range(len(V)))], face, 40, [(0.5 + x / 0.44, (z - z0) / h) for x, y, z in V]); LOW['dial'] = 'same'
    needle(0.142, 0.026, 0.0052, -0.0290, (0, zc), -90 + 180 * 0.935, mat('needle', '#1c1512', 0.7), dark, brass, 0.018)
    g = [(x, -0.0405, z) for x, y, z in V]; same(mesh('glass', g, [tuple(range(len(g)))], mat('glass', '#eef6f8', 0.95, glass=('#eef6f8', 0.06)), 40))
    # engraved plates above and below
    def plate(nm, w_, h_, z, t, fs, col):
        a = int(1000 * h_ / w_); p = svg(nm, 1000, a, f'<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ca7a"/><stop offset=".5" stop-color="#d3a748"/><stop offset="1" stop-color="#e6c470"/></linearGradient></defs><rect width="1000" height="{a}" fill="url(#b)"/><rect x="9" y="9" width="982" height="{a - 18}" fill="none" stroke="#5a3c10" stroke-width="4"/><text x="500" y="{a * 0.53}" font-family="Archivo Black" font-size="{fs}" fill="{col}" text-anchor="middle" dominant-baseline="central">{t}</text>')
        box(nm, (w_, 0.004, h_), mat(nm, make=lambda n: dict(col=n.img(p)[0], gloss=0.5), texel=2.4), (0, -0.0200, z)); screws([(s_ * (w_ / 2 + 0.012), z) for s_ in (-1, 1)], -0.0182, brass, dark, 0.0055)
    plate('title', 0.46, 0.052, 0.4225, "NAN'S HANGRY-O-METER", 65, '#8a0f18'); plate('foot', 0.32, 0.034, 0.0400, 'CURRENT READING: 1:58pm', 62, '#2a1a10')
    screws([(sx * 0.262, 0.23 + sz * 0.212) for sx in (-1, 1) for sz in (-1, 1)], -0.0182, brass, dark, 0.0075)
if __name__ == '__main__':
    if '-q' in sys.argv: [T.pop('origin', None) for T in THINGS.values()]
    make()
