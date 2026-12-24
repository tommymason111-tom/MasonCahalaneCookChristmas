# PAUL'S CAR, THE INSIDE, and its steering wheel: bmw-in, bmw-steer. Ivory leather, a black dashboard, two dials on one wide screen, a wider one stood in the
# middle of the dash. Made with carsin.py's parts (read that first), in their own run: nothing of the other three's is made here.
#
#   run.sh gtin.py bmw-in            the real thing            run.sh gtin.py -e bmw-in      only looks at it from the driver's seat (nothing baked)
import base, carsin, gt
from carsin import *
from carsin import _absd
from carspec import ROUND
THINGS.clear()
IV = '#ddd2bf'      # (the leather)
SKIN = lambda _s=[]: _s[0] if _s else _s.append(gt.Body(*gt.SHAPES['bmw']())) or _s[0]      # (its outside, to keep the inside within)


def tuck(o, by=0.014):
    """its roof runs a long way back, drawing in all the while: anything that would come out through it is brought back in under it"""
    B = SKIN(); P = pts(o)
    for _ in range(4):
        f = B.f(np.abs(P[:, 0]), P[:, 1], P[:, 2]) + by; m = (f > 0.0005) & (P[:, 2] > 0.4) & (np.abs(P[:, 1]) < 2.35)
        if not m.any(): break
        P[m] -= B.normal(P[m]) * f[m][:, None]
    setpts(o, P)
def finer(name, shape, n, m):
    """one of carsin's sheets again with more squares to it, so it can follow the roof"""
    o = bpy.data.objects[name]; G = pts(o).reshape(*shape, 3); bpy.data.objects.remove(o); a, b = np.linspace(0, shape[0] - 1, n), np.linspace(0, shape[1] - 1, shape[1] if not m else m)
    q = lambda G, t: np.stack([G[min(int(i), len(G) - 2)] * (1 - (i - min(int(i), len(G) - 2))) + G[min(int(i), len(G) - 2) + 1] * (i - min(int(i), len(G) - 2)) for i in t]); return q(q(G, a).swapaxes(0, 1), b).swapaxes(0, 1)


# ================================================================ its pictures
def bmw_dials():
    """the driver's screen: miles an hour on the left, the revs on the right (0 to 140, 0 to 7, each 128 degrees either side of the top: the game's own hands go round them), room in the middle for the speed"""
    A = dialface(140, 20, '', -128, 128, 2, None, '#f5f7f9', '#dfe5ea', '#28405c', '#050608', 84, 'Montserrat', '#0b0f15', '#8a939c'); B = dialface(7, 1, 'x1000', -128, 128, 2, 5.5, '#f5f7f9', '#dfe5ea', '#28405c', '#050608', 96, 'Montserrat', '#0b0f15', '#8a939c'); R = 201
    n = lambda x, q: f'<svg x="{x - R}" y="{222 - R}" width="{2 * R}" height="{2 * R}" viewBox="0 0 1000 1000">{q}</svg>'
    return svg('bmw_dials', 1240, 445, f'''<rect width="1240" height="445" fill="#050608"/>{n(201 + 14, A)}{n(1240 - 201 - 14, B)}<g {F1} font-weight="600" text-anchor="middle"><text x="620" y="62" font-size="36" fill="#dfe5ea">10:24</text><text x="620" y="286" font-size="34" fill="#9aa7b4">mph</text><text x="620" y="392" font-size="32" fill="#dfe5ea">D · -4°C</text></g>
<path d="M452 330H788" stroke="#28405c" stroke-width="5"/><g fill="#e8743b"><rect x="500" y="318" width="150" height="9" rx="4"/></g><rect x="650" y="318" width="90" height="9" rx="4" fill="#39424c"/>{ic('park', 470, 60, 0.6, '#e5463c')}{ic('eco', 770, 60, 0.8, '#58b86a')}''')
def bmw_home():
    """the wide screen, when nobody's driving it: the map, what's playing, the weather"""
    return svg('bmw_home', 1104, 600, f'''<defs><linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c1420"/><stop offset="1" stop-color="#1b2a40"/></linearGradient><radialGradient id="d" cx=".5" cy=".4"><stop offset="0" stop-color="#7a2323"/><stop offset="1" stop-color="#2a0c10"/></radialGradient></defs><rect width="1104" height="600" fill="url(#n)"/><g {F1} font-weight="600" fill="#f1f4f7"><text x="36" y="58" font-size="40">10:24</text><text x="1068" y="58" font-size="40" text-anchor="end">-4°C</text></g>
<rect x="28" y="88" width="560" height="400" rx="14" fill="#dfe7d6"/><path d="M28 300Q200 260 330 330T588 290M190 88V488M190 190H400L460 330V488M330 330L300 488" fill="none" stroke="#fff" stroke-width="22"/><path d="M28 420Q240 380 420 430T588 410V488H28Z" fill="#a9d3ee"/><path d="M190 400V300Q260 290 330 330L420 300L460 330V240" fill="none" stroke="#1f6fe5" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M190 376L208 418L190 408L172 418Z" fill="#1f6fe5" stroke="#fff" stroke-width="5"/><circle cx="460" cy="232" r="20" fill="#d6303a" stroke="#fff" stroke-width="6"/>
<rect x="608" y="88" width="468" height="250" rx="14" fill="url(#d)"/><g {F1} fill="#fff"><text x="640" y="150" font-size="34" font-weight="600" fill="#f0c9c0">NOW PLAYING</text><text x="640" y="212" font-size="46" font-weight="800">Christmas Hits</text></g><rect x="640" y="252" width="400" height="8" rx="4" fill="#fff" opacity=".3"/><rect x="640" y="252" width="190" height="8" rx="4" fill="#fff"/>{ic('left', 740, 300, 1.0)}{ic('note', 840, 300, 1.0)}{ic('right', 940, 300, 1.0)}
<rect x="608" y="354" width="468" height="134" rx="14" fill="#15304f"/><g {F1} fill="#fff"><text x="640" y="410" font-size="32" font-weight="600" fill="#a9c6ea">MPG</text><text x="640" y="464" font-size="44" font-weight="800">52.3: a bargain!</text></g>{''.join(ic(q, 130 + i * 168, 546, 1.1, '#fff' if i == 0 else '#8fa0b4') for i, q in enumerate(('nav', 'note', 'phone', 'car', 'seat', 'apps')))}''')
def bmw_radio():
    k = lambda x, w, t: f'<rect x="{x}" y="26" width="{w}" height="128" rx="10" fill="#26272b"/>' + t; return svg('bmw_radio', 1200, 180, f'<rect width="1200" height="180" fill="#101114"/>' + ''.join(k(210 + i * 98, 92, f'<text x="{256 + i * 98}" y="110" text-anchor="middle" {F1} font-weight="600" font-size="52" fill="#f0f2f4">{i + 1}</text>') for i in range(8)) + k(1004, 88, ic('left', 1048, 90, 1.3)) + k(1098, 88, ic('right', 1142, 90, 1.3)) + '<circle cx="100" cy="90" r="82" fill="#26272b"/>')
def bmw_heat():
    I = ('demist', 'rear', 'fan', 'auto', 'ac', 'recirc'); return svg('bmw_heat', 1200, 300, f'''<rect width="1200" height="300" fill="#08090b"/><g {F1} font-weight="600" fill="#f4f6f8" text-anchor="middle"><text x="150" y="92" font-size="78">21.0</text><text x="1050" y="92" font-size="78">21.0</text><text x="600" y="84" font-size="50" fill="#e8a05a">AUTO</text></g><g>{''.join(f'<rect x="{330 + i * 26}" y="{78 - i * 6}" width="16" height="{16 + i * 6}" rx="3" fill="{"#e8a05a" if i < 3 else "#33383f"}"/>' for i in range(6))}{''.join(f'<rect x="{724 + i * 26}" y="{78 - i * 6}" width="16" height="{16 + i * 6}" rx="3" fill="{"#e8a05a" if i < 4 else "#33383f"}"/>' for i in range(6))}</g>''' + ''.join(f'<rect x="{12 + i * 197}" y="136" width="190" height="152" rx="12" fill="#26272b"/>' + ic(q, 107 + i * 197, 212, 1.5) + (f'<rect x="{87 + i * 197}" y="262" width="40" height="8" rx="4" fill="#e8a05a"/>' if q in ('rear', 'auto') else '') for i, q in enumerate(I)))
def bmw_modes(): return svg('bmw_modes', 300, 720, '<rect width="300" height="720" fill="#101114"/>' + ''.join(f'<rect x="14" y="{12 + i * 176}" width="272" height="166" rx="16" fill="#26272b"/><text x="150" y="{112 + i * 176}" text-anchor="middle" {F1} font-weight="700" font-size="{48 if len(t) < 7 else 38}" fill="#f0f2f4">{t}</text><rect x="110" y="{144 + i * 176}" width="80" height="10" rx="5" fill="{c}"/>' for i, (t, c) in enumerate((('SPORT', '#4a4d53'), ('COMFORT', '#e8a05a'), ('ECO PRO', '#4a4d53'), ('AUTO P', '#4a4d53')))))


# ================================================================ what it's covered in
def hide(name, col, edge=0.60, ribs=0, split=(), texel=0.95, gloss=0.34, seam='#8f8167', stitch='#f3ecdf'):
    """the leather: smooth and fine-grained, soft creases, the middle ribbed across; seams the leather's own colour gone deeper, a row of stitches beside them"""
    def make(n):
        u, v, _ = n.xyz(n.uv()); q = n.mul(n.math('SUBTRACT', u, 0.5), 2.0); a = n.math('ABSOLUTE', q); K = grainy(texel)
        if split:
            a = None
            for c, h in split: d = n.math('DIVIDE', _absd(n, q, c), h); a = d if a is None else n.math('MINIMUM', a, d)
        ins = n.map(a, edge - 0.004, edge + 0.004, 1, 0, False); g = n.noise(0.05, 3); c = n.mix(tint(col, 0.965), tint(col, 1.03), g); h = n.mul(n.voronoi(0.0028), 0.12 * K); sm_ = nline(n, n.math('SUBTRACT', a, edge), 0.016); c = n.mix(c, seam, n.mul(sm_, 0.85)); h = n.math('SUBTRACT', h, sm_)
        if ribs: r = n.mul(nline(n, n.math('SUBTRACT', n.math('FRACT', n.mul(v, ribs)), 0.5), 0.075), ins); c = n.mix(c, seam, n.mul(r, 0.55)); h = n.math('SUBTRACT', h, n.mul(r, 0.9))
        st = nline(n, n.math('SUBTRACT', a, edge + 0.034), 0.012); c = n.mix(c, stitch, n.mul(st, 0.8)); return dict(col=c, gloss=gloss, bump=n.bump(n.add(h, n.mul(st, 0.3)), 0.0030))
    return tone(mat(name, texel=texel, make=make), col)


@thing('bmw-in', tex=1024, tris=12000, ref='bmw', origin=(0, 0, 0), ao=0.62, cage=0.012, view=(0, 90))
def bmw_in():
    s = Cab('bmw', dict(hard='#2e2f33', trim='#232428', slat='#1d1e21', roof='#d8d2c7', pil='#cdc7bb', floor=('#1f2023', '#38393e'), lever='#1c1d20')); s.shelf = 1.05; s.back = 1.46; M = s.M; sx = s.sx; DY, DZ = -0.060, -0.020; BLK = '#303135'
    def top(n, x, y, z, c, b):
        d = n.math('SUBTRACT', y, -0.665); st = ndash(n, d, x); gv = nline(n, n.math('SUBTRACT', d, 0.006), 0.0026); return dict(col=n.mix(n.mix(c, '#08080a', n.mul(gv, 0.7)), '#8d8a84', st), bump=n.bump(n.math('SUBTRACT', st, gv), 0.0016, b))
    def low(n, x, y, z, c, b):
        g = n.mul(nline(n, nbox(n, x, z, 0.425, 0.715, 0.262, 0.079, 0.022), 0.0034), n.math('LESS_THAN', y, -0.36)); g2 = nline(n, nbox(n, x, z, sx - 0.02, 0.715, 0.20, 0.080, 0.03), 0.003); q = n.math('MAXIMUM', g, n.mul(g2, 0.8)); return dict(col=n.mix(c, '#060607', n.mul(q, 0.92)), bump=n.bump(n.math('SUBTRACT', 1.0, q), 0.004, b))
    TOP = soft('dtop', BLK, 0.2, 1.0); SEAM = soft('dseam', BLK, 0.2, 2.2, top); LOW_ = soft('dlow', '#2d2e32', 0.2, 0.9, low); STRIP = tone(mat('strip', texel=1.6, make=lambda n: dict(col=n.mix('#85898f', '#a6aab0', n.map(n.wave(0.004, 'X', 2), 0.2, 0.8)), gloss=0.62, metal=True)), '#95999f')
    pas = [(None, s.wz0 - 0.008), (-0.80, 1.022), (-0.64, 1.030), (-0.545, 1.026), (-0.500, 1.004), (-0.497, 0.980), (-0.494, 0.928), (-0.470, 0.904), (-0.450, 0.850), (-0.444, 0.775), (-0.447, 0.700), (-0.470, 0.648), (-0.560, 0.628), (-0.90, 0.67)]
    drv = [(None, s.wz0 - 0.008), (-0.80, 1.026), (-0.655, 1.046), (-0.545, 1.060), (-0.468, 1.044), (-0.556, 1.030), (-0.517, 0.914), (-0.462, 0.904), (-0.446, 0.850), (-0.440, 0.775), (-0.447, 0.700), (-0.470, 0.648), (-0.560, 0.628), (-0.90, 0.67)]
    def prof(x): w = float(1 - sm(abs(x - sx), 0.158, 0.200)); return [(s.front(x) if a[0] is None else a[0] * (1 - w) + b[0] * w + DY + (0.02 * (abs(x) / 0.75) ** 4 if a[1] > 0.65 else 0), a[1] * (1 - w) + b[1] * w + (0 if a[0] is None else DZ)) for a, b in zip(pas, drv)]
    X = [-0.79, -0.745, -0.715, -0.625, -0.585, -0.565, -0.545, -0.525, -0.45, -0.375, -0.30, -0.225, -0.205, -0.185, -0.165, -0.128, -0.008, 0.008, 0.092, 0.128, 0.150, 0.22, 0.32, 0.42, 0.52, 0.625, 0.715, 0.745, 0.79]; ix = lambda x: X.index(x)
    V = [(-0.715, -0.625), (-0.128, -0.008), (0.008, 0.128), (0.625, 0.715)]; vh = [(ix(a), ix(b)) for a, b in V]; dash(s, X, prof, [TOP, M['trim'], STRIP, LOW_, M['under'], SEAM, M['black']], lambda i, j: 5 if j == 2 else 0 if j < 4 else 6 if j == 4 else ((2 if 0.13 < X[i] < 0.62 else 6) if j == 5 else 1 if j == 6 else 4 if j > 11 else 3), lambda i, j: j == 5 and any(a <= i < b for a, b in vh))
    for k, (a, b) in enumerate(V): m = (a + b) / 2; q = prof(m); vent('vent%d' % k, Fr((m, (q[5][0] + q[6][0]) / 2, (q[5][1] + q[6][1]) / 2), 3), b - a, 0.052, 3, M, frame=M['satin'], bw=0.004, r=0.004, upright=2)
    key('line', Fr((0.385, -0.545, 0.9005), 40), 0.475, 0.006, 0.004, M['chrome'], bev=0.0015)
    # the driver's screen under its hood; the wide one in the middle, stood up on the dash
    s.panel = f = Fr((sx, -0.5815, 0.953), 21); lump('pan', f, [(rr(0.306, 0.114, 0.010), -0.02), (rr(0.306, 0.114, 0.010), -0.002), (rr(0.302, 0.110, 0.009), 0.0)], M['black']); plate('panface', f, rr(0.290, 0.104, 0.006), pic('dials', bmw_dials(), 0.6, 5.0), 0.0006); s.dialL, s.dialR = f.to(0.0942 * -1), f.to(0.0942)
    s.screen = f = Fr((0.0, -0.560, 1.046), 11, 5); lump('tab', f, [(rr(0.17, 0.08, 0.02), -0.035), (rr(0.262, 0.150, 0.010, 3), -0.012), (rr(0.262, 0.150, 0.010, 3), -0.0015), (rr(0.258, 0.146, 0.009, 3), 0.0)], M['black'], back=True); plate('tabface', f, rr(0.240, 0.1304, 0.003), pic('home', bmw_home(), 0.72, 4.6), 0.0006); ring('tabr', f, rr(0.264, 0.152, 0.011, 3), rr(0.259, 0.147, 0.009, 3), 0.0012, M['satin'], 0.004)
    # the radio's row, the heater's under it
    f = Fr((0, -0.5055, 0.836), 12); lump('stack', f, [(rr(0.222, 0.098, 0.008), -0.03), (rr(0.222, 0.098, 0.008), 0.004), (rr(0.218, 0.094, 0.007), 0.006)], M['black']); g = f.to(0, 0.0290, 0.0064); RP = pic('radio', bmw_radio(), 0.5, 3.0); plate('rad', g, rr(0.212, 0.0318), RP); knob('vol', g.to(-0.0883, 0, 0), 0.0125, 0.013, M['trim'], 18, r2=0.0118); ring('volr', g.to(-0.0883, 0, 0), circ(0.0146, 18), circ(0.0126, 18), 0.003, M['satin'])
    for i in range(8): key('rk%d' % i, g.to((256 + i * 98 - 600) / 1200 * 0.212, 0, 0), 0.0156, 0.0215, 0.0035, RP, bev=0.0012, pic=(0.212, 0.0318), uvf=g)
    g = f.to(0, -0.0185, 0.0064); HP = pic('heatp', bmw_heat(), 0.55, 3.2); plate('he', g, rr(0.212, 0.053), HP)
    for i in range(6): key('hk%d' % i, g.to((107 + i * 197 - 600) / 1200 * 0.212, (150 - 212) / 300 * 0.053, 0), 0.0322, 0.0255, 0.004, HP, bev=0.0014, pic=(0.212, 0.053), uvf=g)
    # the middle: two cups at the front, the gear selector, the round knob that works the screen, the arm rest
    ch = 0.082; cs = [(-0.545, 0.686, 0.120), (-0.500, 0.688, 0.120), (-0.392, 0.690, 0.120), (-0.380, 0.696, 0.120), (-0.055, 0.684, 0.110), (0.030, 0.678, 0.098), (0.300, 0.674, 0.096), (0.306, 0.350, 0.096)]; WOOD = tone(mat('cwood', texel=0.8, make=lambda n: dict(col=n.mix('#141416', '#26262a', n.map(n.wave(0.007, 'X', 3), 0.3, 0.7)), gloss=0.86)), '#1c1c1f')
    G = [[(q * min(k, w - 0.012 if k == ch else 9) if k == ch else q * (w + k), y, z0) for q, k, z0 in ((-1, 0.006, 0.36), (-1, 0.002, 0.53), (-1, 0, z - 0.014), (-1, -0.010, z), (-1, ch, z), (1, ch, z), (1, -0.010, z), (1, 0, z - 0.014), (1, 0.002, 0.53), (1, 0.006, 0.36))] for y, z, w in cs]; sheet('cons', G, [LOW_, M['satin'], WOOD], lambda i, j: 2 if j in (3, 4, 5) and i < 6 else 1 if j in (2, 6) else 0, lambda i, j: i == 1 and j == 4, to=(0, 0, 9))
    s.wells('cup', 0.164, 0.108, (0, -0.446, 0.6895), [(-0.0405, 0, 0.0365), (0.0405, 0, 0.0365)], 0.062, M['black'], M['rubber'])
    f = Fr((0.004, -0.285, 0.694), 88); S5 = [(0.074, 0.112, 0.020, 0), (0.074, 0.112, 0.020, 0.004), (0.066, 0.104, 0.018, 0.006)]; lump('gate2', f, [(rr(w, l, r, 3), c) for w, l, r, c in S5], M['black']); st = [(0.026, 0.040, 0.012, 0.004, 0.0), (0.024, 0.036, 0.011, 0.030, 0.004), (0.030, 0.046, 0.013, 0.052, 0.010), (0.036, 0.060, 0.015, 0.074, 0.018), (0.037, 0.064, 0.016, 0.090, 0.024), (0.031, 0.056, 0.014, 0.098, 0.026)]
    loft('sel', [f.P(rr(w, l, r, 3) * (1, 1) - (0, o), c) for w, l, r, c, o in st], [M['black'], M['satin']], (False, True), mi=lambda k, i: 1 if k == 2 else 0, smooth=60); pk = svg('bmw_p', 200, 200, '<rect width="200" height="200" fill="#1b1c1f"/><text x="100" y="140" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="112" fill="#f4f6f8">P</text>'); key('selp', f.to(0, -0.036, 0.098), 0.020, 0.020, 0.0028, pic('selp', pk, 0.6, 1.8), r=0.004, bev=0.001); s.knob = tuple(f.P([(0, -0.02)], 0.08)[0])
    f = Fr((0.0, -0.165, 0.689), 88); lump('idb', f, [(circ(0.034, 24), 0), (circ(0.034, 24), 0.004), (circ(0.029, 24), 0.007)], M['satin']); lump('idr', f, [(circ(0.0255, 24), 0.005), (circ(0.0245, 24), 0.020), (circ(0.0225, 24), 0.024), (circ(0.019, 24), 0.0245)], [M['trim'], M['black']], mi=lambda i, j: 1 if i == 3 else 0, smooth=30)
    f = Fr((-0.066, -0.250, 0.6925), 88); MP = pic('modes', bmw_modes(), 0.45, 2.4); lump('mode', f, [(rr(0.034, 0.082, 0.004), 0), (rr(0.034, 0.082, 0.004), 0.004)], MP, pic=(0.034, 0.082)); go = svg('bmw_go', 256, 256, '<rect width="256" height="256" fill="#141518"/>' + ic('start', 128, 124, 3.3, '#fff')); ring('gor', Fr((0.066, -0.225, 0.6925), 88), circ(0.0190, 20), circ(0.0162, 20), 0.004, M['satin']); knob('go', Fr((0.066, -0.225, 0.6925), 88), 0.0160, 0.005, M['trim'], 20, cap=pic('go', go, 0.6, 1.8))
    IVA = soft('armr', IV, 0.32, 0.9, lambda n, x, y, z, c, b: dict(col=n.mix(c, '#8f8167', nline(n, x, 0.0026))), size=0.0028, bump=0.0004); lump('armb', Fr((0, 0.165, 0.669), 90), [(rr(0.186, 0.270, 0.018, 3), 0), (rr(0.186, 0.270, 0.018, 3), 0.066), (rr(0.190, 0.276, 0.020, 3), 0.070), (rr(0.190, 0.276, 0.022, 3), 0.096), (rr(0.176, 0.262, 0.022, 3), 0.107), (rr(0.13, 0.21, 0.02, 3), 0.110)], [M['trim'], IVA], mi=lambda i, j: 1 if i > 1 else 0, smooth=60)
    key('glovh', Fr((0.425, -0.5015, 0.778), 5), 0.10, 0.012, 0.007, M['satin'], bev=0.003)
    # the doors: black along the top, ivory below it, a bright strip between; the seats; the rest
    DT = soft('dtopd', BLK, 0.2, 0.75); DL = soft('dlowd', '#2d2e32', 0.2, 0.6); INS = soft('dins', IV, 0.32, 0.8, framed(BLK, '#2d2e32', lambda n, x, y, z, c: n.mix(c, '#b3b7bc', n.mul(nline(n, n.math('SUBTRACT', n.xyz(n.uv())[1], 5.30), 0.11), 1.0))), size=0.0028, bump=0.0004)
    for sg in (-1, 1): s.door(sg, -0.87, 0.130, False, (DT, INS, DL), 0.845, (2, 2) if sg < 0 else (1, 1), (-0.47, 0.06), pull='satin'); s.door(sg, 0.270, s.PC - 0.02, True, (DT, INS, DL), 0.86, (1, 1), (0.50, 1.02), pull='satin')
    C, CB, HD, SB = hide('cloth', IV, 0.60, ribs=7), hide('bcloth', IV, 0.90, ribs=7, split=((-0.61, 0.32), (0.0, 0.20), (0.61, 0.32)), texel=0.55), hide('hcloth', IV, 0.74, texel=0.6), soft('seatb', '#2c2d31', 0.2, 0.45)
    for x in (sx, -sx): s.frontseat(x, C, HD, SB, h=0.61, headw=0.138, headh=0.088, hw=0.246)
    s.bench(CB, HD, SB, hw=0.69); s.belts(); s.shell(); s.above(); s.floor(0.122); s.column(M['trim'], M['trim'], M['black'])
    # the glass roof, seen from under it
    sky = svg('bmw_sky', 200, 220, '<defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8798"/><stop offset="1" stop-color="#4d6070"/></linearGradient></defs><rect width="200" height="220" fill="#17181a"/><rect x="7" y="7" width="186" height="206" rx="10" fill="url(#k)"/>'); ys = np.linspace(0.055, 0.60, 4); xs = np.linspace(-0.40, 0.40, 5); sheet('pano', [[(x, y, float(s.roofz(x, y)) - 0.008) for y in ys] for x in xs], pic('sky', sky, 0.85, 0.35), uv=[[(i / 4, j / 3) for j in range(4)] for i in range(5)], to=(0, 0.3, 0.9))
    # its middle pillars lean back as they go up (and the belts hang off them)
    for o in list(bpy.context.scene.collection.objects):
        if o.type == 'MESH' and o.name.startswith(('bpil', 'dring', 'belta', 'tong')): P = pts(o); P[:, 1] += np.interp(P[:, 2], [0, 1.058, 1.455, 2], [-0.083, -0.083, 0.080, 0.080]); setpts(o, P)
    # nothing of it out through the outside: behind the back doors, round the back window, the mirror's foot
    for sg in (-1, 1): sheet('dpil%d' % sg, finer('dpil%d' % sg, (3, 4), 7, 7), M['pil'])
    sheet('gate', finer('gate', (5, 3), 9, 0), M['pilb'])
    for o in list(bpy.context.scene.collection.objects):
        if o.type == 'MESH' and o.data.vertices: tuck(o, 0.014 if o.name.startswith(('dpil', 'gate', 'qtr')) else 0.004)
    places(s)


@thing('bmw-steer', tex=384, tris=1800, ref='bmw', origin=(0, 0, 0), ao=0.7, cage=0.006, view=(180, 4))
def bmw_steer():
    # an M Sport wheel: a fat rim, two broad arms and a slim forked one below, the round badge in the middle
    M = common(dict(satin='#b9bdc2')); f = Fr((0, 0, 0)); L = leather('leather', '#2c2d31', '#3f6fc0'); rim(L, 0.1660, None, 0.0162, 0.0184, ((0.095, 0.028, 0.16), (0.405, 0.028, 0.16)), lo=(42, 9)); D = soft('spk', '#26272a', 0.3, 1.0, size=0.0026); H = soft('hubm', '#303135', 0.22, 1.1, size=0.0026); BL = mat('gloss', '#111214', 0.88, texel=1.0)
    for s in (-1, 1):
        spoke('sp%d' % s, [((s * 0.046, -0.002), 0.056, (0.006, -0.018)), ((s * 0.090, 0.000), 0.050, (0.003, -0.015)), ((s * 0.128, 0.001), 0.045, (0.000, -0.011)), ((s * 0.157, 0.002), 0.046, (0.002, -0.006))], D)
        spoke('bl%d' % s, [((s * 0.046, -0.037), 0.011, (0.006, -0.006)), ((s * 0.088, -0.030), 0.009, (0.0055, -0.006)), ((s * 0.126, -0.026), 0.008, (0.0045, -0.006)), ((s * 0.153, -0.026), 0.009, (0.004, -0.004))], M['satin'])
        spoke('sb%d' % s, [((s * 0.017, -0.044), 0.016, (0.005, -0.010)), ((s * 0.019, -0.095), 0.013, (0.003, -0.010)), ((s * 0.030, -0.155), 0.017, (0.003, -0.006))], M['satin'])
    spoke('sm', [((0, -0.048), 0.026, (-0.002, -0.013)), ((0, -0.100), 0.027, (-0.003, -0.012)), ((0, -0.156), 0.046, (-0.001, -0.008))], BL)
    def shape(P, q): z = P[:, 2]; x = P[:, 0] * (1 - 0.30 * sm(-z, 0.0, 0.056)) * (1 - 0.10 * sm(z, 0.015, 0.055)); return np.c_[x, z - 0.002]
    hub(H, (0.060, 0.023, 0.054), shape, lambda P, q: -0.0016 * np.exp(-((np.abs(q[:, 0]) - 0.82) / 0.03) ** 2) * (q[:, 1] > 0), 0.003, 3.2)
    g = f.to(0, 0.004, 0.0255); lump('bdg', g, [(circ(0.0225, 24), -0.002), (circ(0.0225, 24), 0.0016), (circ(0.0218, 24), 0.0022)], M['chrome']); plate('bdgf', g, circ(0.0218, 24), pic('badge', svg('roundel', 512, 512, ROUND), 0.8, 2.8), 0.0025)
    m = svg('mbadge', 300, 120, '<rect width="300" height="120" fill="#17181a"/><g transform="skewX(-14)"><rect x="66" y="22" width="22" height="76" fill="#5aa9e6"/><rect x="92" y="22" width="22" height="76" fill="#1f3f94"/><rect x="118" y="22" width="22" height="76" fill="#d8232a"/></g><path d="M150 98L168 22H196L204 66L232 22H262L246 98H224L234 50L206 92H190L180 50L170 98Z" fill="#e6e9ec"/>'); key('mb', f.to(0.0, -0.118, -0.002), 0.024, 0.0096, 0.0022, pic('mb', m, 0.7, 2.4), bev=0.0006)
    B = lambda a, c, w, h: f'<rect x="{a - w / 2}" y="{c - h / 2}" width="{w}" height="{h}" rx="22" fill="#2f3136" stroke="#0b0c0d" stroke-width="5"/>'; grid4 = lambda I: B(130, 100, 230, 170) + B(130, 300, 230, 170) + B(385, 100, 230, 170) + B(385, 300, 230, 170) + ''.join(ic(q, x, y, 1.8) for q, (x, y) in zip(I, ((130, 100), (130, 300), (385, 100), (385, 300)))); bg = '<rect width="520" height="400" fill="#131416"/>'
    ky = [(a * 0.0153, b * 0.0116, 0.0272, 0.0196) for a in (-1, 1) for b in (-1, 1)]; pad('padl', (-0.098, 0.003), 0.062, 0.046, svg('bmw_w1', 520, 400, bg + grid4(('cruise', 'car', 'plus', 'minus'))), BL, ky, 0, 0.0055); pad('padr', (0.098, 0.003), 0.062, 0.046, svg('bmw_w2', 520, 400, bg + grid4(('note', 'phone', 'up', 'down'))), BL, ky, 0, 0.0055); wheelback(M['trim'])


if __name__ == '__main__': look() if '-e' in sys.argv or '-b' in sys.argv else make()
