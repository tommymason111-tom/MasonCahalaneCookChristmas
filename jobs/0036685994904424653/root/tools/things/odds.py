# Odds and ends left about the house: the After Eights and their sleeves, the nuts, a satsuma half peeled, the turkey's carcass, the washing-up, rubber gloves, the bin bag,
# the kitchen timer, a pulled cracker, Jimmy's PS5 pad and lanyard, Sophie's clutch and lipstick, and the doormat
from base import *
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
MM, CM = 0.001, 0.01


# ------------------------------------------------------------------ helpers of its own (painting by the point is the way dinner.py does it)
def C(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def ss(x, a, b): t = np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)      # 0 at a, 1 at b (a can be the bigger)
def mx(a, b, t): a = C(a) if isinstance(a, str) else a; b = C(b) if isinstance(b, str) else b; t = np.clip(np.asarray(t, 'f8'), 0, 1)[..., None]; return a * (1 - t) + b * t
def tint(x, stops): x = np.asarray(x, 'f8'); X = [s[0] for s in stops]; K = np.array([C(s[1]) for s in stops]); return np.stack([np.interp(x, X, K[:, i]) for i in range(3)], -1)
def n01(P, size, seed=0, oct=3): return np.clip(noise(P, size, int(seed), oct) * 0.9 + 0.5, 0, 1)
def ridge(P, size, seed=0, oct=3, w=0.35): return np.clip(1 - np.abs(noise(P, size, int(seed), oct)) / w, 0, 1)      # a thin raised line wherever the noise crosses nought
def lin(c): c = np.clip(c, 0, 1); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def painted(name='painted', grain=None, texel=1.0):
    """the material that shows the paint (coat()); grain=(size, depth): a fine bump over it as well"""
    def mk(n):
        a = n.new('ShaderNodeAttribute', attribute_name='pcol'); g = n.new('ShaderNodeAttribute', attribute_name='pgl'); d = dict(col=a.outputs['Color'], gloss=g.outputs['Fac'])
        if grain: d['bump'] = n.bump(n.noise(grain[0], 4, 0.6), grain[1])
        return d
    return mat(name, make=mk, texel=texel)
def coat(o, col, gloss=0.3):
    me = o.data; n = len(me.vertices); col = np.broadcast_to(C(col) if isinstance(col, str) else col, (n, 3)); a = me.attributes.new('pcol', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[lin(col), np.ones(n)].astype('f4').ravel())
    g = me.attributes.new('pgl', 'FLOAT', 'POINT'); g.data.foreach_set('value', np.broadcast_to(np.asarray(gloss, 'f8'), (n,)).astype('f4').copy()); return o
def two(name, fn, hi, lo, m, wrap=False, smooth=180, losmooth=180, lofn=None):
    """a sheet, and a light one of its own"""
    o = grid(name, fn, *hi, m, wrap=wrap, smooth=smooth); LOW[o.name] = grid(name + '_lo', lofn or fn, *lo, m, wrap=wrap, smooth=losmooth) if lo else 'none'; return o
def light(o, lo): LOW[o.name] = lo; return o
def bylook(o, fn):
    """which material each face wears: fn(its normal n x 3, its middle n x 3) -> number (its light one too)"""
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str):
            k = np.empty(len(q.data.polygons) * 3, 'f'); c = k.copy(); q.data.polygons.foreach_get('normal', k); q.data.polygons.foreach_get('center', c); q.data.polygons.foreach_set('material_index', np.asarray(fn(k.reshape(-1, 3), c.reshape(-1, 3)), 'i4')); q.data.update()
    return o
def nobottom(o, z=-0.95):
    """the light one's underside left off (nobody sees it)"""
    q = LOW.get(o.name); q = o if q == 'same' else q; b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.z < z], context='FACES'); b.to_mesh(q.data); b.free(); return o
def disc(name, r, m, n=32, at=(0, 0, 0), rot=(0, 0, 0)):
    """a round picture facing the front (u, v across it)"""
    V = [(math.sin(i / n * TAU) * r, 0, math.cos(i / n * TAU) * r) for i in range(n)]; F = [list(range(n))]; o = mesh(name, V, F, m, None, [(v[0] / r / 2 + 0.5, v[2] / r / 2 + 0.5) for v in V])
    if o.data.polygons[0].normal.y > 0: o.data.flip_normals()
    return same(place(o, at, rot))
def flat(col, gloss=0.2, metal=False, **k): return mat(col + str(gloss) + str(metal), col, gloss, metal, **k)


# ------------------------------------------------------------------ the After Eights
AE_CLOCK = '<g fill="none" stroke="#ecd467" stroke-linecap="round" stroke-linejoin="round"><circle cx="608" cy="223" r="29" stroke-width="7"/><path d="M608 225 L594 235 M608 225 L624 209" stroke-width="5"/><path d="M584 182 C588 158 628 158 632 182 C656 180 668 212 656 238 C646 266 618 274 598 288 C578 300 562 316 572 324 C584 314 598 318 608 306 C620 296 634 318 656 318 C664 302 644 288 628 286" stroke-width="9"/><path d="M584 182 C556 184 552 228 574 246 C584 252 592 246 586 238 M596 166 C602 150 616 150 620 164 M566 262 C574 272 590 270 596 262" stroke-width="7.5"/></g>'
def ae_art(name, bg0, bg1, glow, notch=False):
    choc = f'<g><rect x="462" y="138" width="284" height="222" fill="#17110f"/><rect x="462" y="138" width="284" height="222" fill="url(#sh)"/><path d="M488 92 Q520 84 560 92 T640 88 T728 94 L732 140 H484Z" fill="#9a6d59"/><path d="M490 104 Q540 94 580 105 T680 100 T728 106 M488 120 Q520 110 570 121 T660 116 T730 123 M520 96 q30 8 60 0 M610 110 q40 8 80 0" stroke="#5b3729" stroke-width="5" fill="none"/><path d="M492 96 Q530 88 570 96 T650 92 M600 113 q30 -6 60 0 M500 128 q40 -8 90 2" stroke="#d0a992" stroke-width="4" fill="none"/></g>'
    lip = '<path d="M0 3 H470 C500 3 510 42 602 42 C694 42 704 3 734 3 H1200" stroke="#b9c2bb" stroke-width="6" fill="none"/>' if notch else ''
    return svg(name, 1200, 450, f"""<defs><radialGradient id="g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{glow}"/><stop offset=".5" stop-color="{glow}" stop-opacity=".78"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bg0}"/><stop offset="1" stop-color="{bg1}"/></linearGradient><linearGradient id="sh"><stop offset="0" stop-color="#5a4a42" stop-opacity=".1"/><stop offset=".14" stop-color="#8d7f78" stop-opacity=".75"/><stop offset=".22" stop-color="#5a4a42" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
<rect width="1200" height="450" fill="url(#b)"/><ellipse cx="604" cy="235" rx="330" ry="170" fill="url(#g)"/><ellipse cx="604" cy="240" rx="225" ry="150" fill="url(#g)"/>{choc}{AE_CLOCK}
<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M186 252 C196 292 262 292 316 250 C360 216 392 188 418 180" stroke-width="6.5"/><path d="M418 180 C404 214 388 244 384 274" stroke-width="11"/><path d="M278 228 H470" stroke-width="5.5"/><path d="M384 274 C376 306 290 340 272 318 C264 296 330 282 400 294 C450 300 500 298 548 288" stroke-width="6"/><path d="M800 318 C760 336 720 322 730 306 C742 290 800 290 860 296 C910 300 970 296 996 284" stroke-width="6"/></g>
<text x="404" y="276" font-family="Great Vibes" font-size="136" fill="#fff" stroke="#fff" stroke-width="2.6" textLength="150" lengthAdjust="spacingAndGlyphs">fter</text><text x="664" y="276" font-family="Great Vibes" font-size="142" fill="#fff" stroke="#fff" stroke-width="2.6" textLength="300" lengthAdjust="spacingAndGlyphs">Eight</text>
<g transform="translate(190 210)"><path d="M-50 -22 C-20 -34 30 -32 50 -20 C56 -6 54 14 44 22 C10 30 -24 30 -46 20 C-58 8 -58 -12 -50 -22Z" fill="none" stroke="#d9c25a" stroke-width="5"/><text y="12" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="35" fill="#e3cd62" textLength="84" lengthAdjust="spacingAndGlyphs">Nestlé</text><path d="M-40 -17 H44" stroke="#e3cd62" stroke-width="4"/></g>
<text x="612" y="407" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="31" fill="#e2cc66" textLength="540" lengthAdjust="spacing">MINT CHOCOLATE THINS</text>{lip}""")
@thing('after-eight', tex=384, tris=200, ref='after-eight', view=(0, 24), cage=0.0012, unwrap=40, ao=0.5)
def aftereight():
    W, D, H, T = 0.200, 0.072, 0.075, 0.0007
    front = mat('front', make=lambda n: dict(col=n.img(ae_art('ae_front', '#0f1c16', '#18291f', '#16b062', True))[0], gloss=0.62), texel=2.0); top = mat('top', make=lambda n: dict(col=n.img(ae_art('ae_top', '#06120d', '#081811', '#12a457'))[0], gloss=0.68), texel=1.7)
    def card(n): x, y, z = n.xyz(); e = n.map(z, 0.0, H); return dict(col=n.mix('#0c1b14', '#112a1f', e), gloss=0.6)
    side = mat('side', make=card, texel=0.5); dark = mat('dark', '#050a08', 0.35, texel=0.4); edge = mat('edge', '#a9b3ab', 0.15, texel=0.4)
    b = box('body', (W, D - T, H - T), side, (0, T / 2, (H - T) / 2), r=0.0009, seg=3, lo=1); nobottom(b)
    # its front, with the thumb notch in the top of it
    k = 200 / 1200 * MM; O = [(-W / 2, 0.0004), (W / 2, 0.0004), (W / 2, H - 0.0008)] + [((x - 602) * k, H - 0.0008 - y * k) for x, y in ((736, 0), (716, 14), (690, 32), (650, 41), (602, 43), (554, 41), (514, 32), (488, 14), (468, 0))] + [(-W / 2, H - 0.0008)]
    slab('front', O, T, front, (0, -D / 2 + T / 2, 0)); place(slab('tuck', [(-0.03, 0.05), (0.03, 0.05), (0.03, H - 0.001), (-0.03, H - 0.001)], 0.0001, dark), (0, -D / 2 + T + 0.00005, 0))
    # the lid: laid on top, lapping over the ends a touch, its flaps down inside
    l = box('lid', (W + 0.0012, D + 0.0002, T), top, (0, 0.0004, H - T / 2)); same(l); nobottom(l); l.data.materials.append(side); bylook(l, lambda k, c: (k[:, 2] < 0.5) * 1)
    for s in (-1, 1): onto(box('flap%d' % s, (0.0004, D - 0.006, 0.0005), edge, (s * (W / 2 + 0.0001), 0.0, H - 0.0016)), box('fold%d' % s, (0.0002, 0.0005, H - 0.004), dark, (s * (W / 2 + 0.0001), -D / 2 + 0.0022, H / 2 - 0.001)), box('glue%d' % s, (0.0002, 0.0004, H - 0.004), dark, (s * (W / 2 + 0.0001), D / 2 - 0.004, H / 2 - 0.001)))


@thing('after-eight-sleeve', tex=192, tris=170, ref='after-eight', view=(12, 48), cage=0.0012, ao=0.7)
def sleeve8():
    w, h = 0.052, 0.050
    art = svg('ae_sleeve', 520, 500, '<rect width="520" height="500" fill="#2c1b13"/><g transform="translate(260 250) scale(1.5) translate(-609 -240)">' + AE_CLOCK.replace('#ecd467', '#dcb95a') + '</g>')
    def paper(img):
        def mk(n): g = n.noise(0.0016, 4, 0.7); w_ = n.noise(0.02, 3); c = n.img(img)[0] if img else '#23150e'; return dict(col=n.mix(c, '#5a3c2b', n.mul(n.map(g, 0.52, 0.75), 0.35)), gloss=n.map(w_, 0.35, 0.65, 0.28, 0.5), bump=n.bump(n.add(n.mul(g, 0.3), n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.noise(0.016, 2), 0.5)), 0, 0.03, 1, 0), 0.5)), 0.0005))
        return mk
    F = mat('paper', make=paper(art), texel=1.4); B = mat('inside', make=paper(None), texel=0.7)
    def front(U, V):      # puffed up a bit where the chocolate was, open at the back; its foot and sides glued down
        x = (U - 0.5) * w; e = np.sin(np.clip(U, 0, 1) * math.pi) ** 0.55; o = 0.0004 + e * (0.0006 + 0.0042 * V ** 1.6) + 0.0009 * np.sin(U * 7 + V * 4) * e * V; cut = 0.0075 * np.exp(-((U - 0.5) / 0.17) ** 4); return x, V * (h - 0.0015 - cut * V ** 6), o
    two('front', front, (60, 60), (10, 5), F)
    two('back', lambda U, V: ((U - 0.5) * w, V * h, 0.0002 + 0.0012 * V ** 3 * (0.4 + np.sin(U * 5) ** 2)), (40, 40), (6, 3), B)


# ------------------------------------------------------------------ the kitchen timer
@thing('kitchen-timer', tex=256, tris=1150, ref='kitchen-timer', view=(-24, 6), cage=0.0016, unwrap=70)
def timer():
    R, Zc, tilt = 0.0405, 0.0448, -7; RD = 0.0338; a0 = math.asin(RD / R)
    def enamel(n): return dict(col=n.mix('#e6dfca', '#ddd5bd', n.noise(0.03, 2)), gloss=0.86, bump=n.bump(n.noise(0.012, 2), 0.00006))
    E = mat('enamel', make=enamel); chrome = mat('chrome', '#c3c5c6', 0.86, True); G = []
    G.append(lathe('ball', [(0, -R)] + [(math.sin(a) * R, -math.cos(a) * R) for a in np.linspace(0, math.pi - a0, 14)[1:]], E, 128, 24))
    zf = math.sqrt(R * R - RD * RD)
    G.append(lathe('rim', [(RD + 0.0006, zf - 0.0012), (RD + 0.0009, zf + 0.0004), (RD + 0.0002, zf + 0.0016), (RD - 0.0011, zf + 0.0017), (RD - 0.0018, zf + 0.0008), (RD - 0.0020, zf - 0.0010)], chrome, 128, 32))
    nums = ''.join('<text x="%.1f" y="%.1f" text-anchor="middle" font-family="Liberation Sans" font-size="86" textLength="%d" lengthAdjust="spacingAndGlyphs" fill="#15130f" stroke="#15130f" stroke-width="2.5">%d</text>' % (400 + math.sin(m / 60 * TAU) * 284, 431 - math.cos(m / 60 * TAU) * 284, 44 if m == 5 else 84, m) for m in range(5, 65, 5))
    tick = ''.join('<g transform="rotate(%d 400 400)">%s<circle cx="400" cy="%d" r="%.1f" fill="#1a1814"/></g>' % (m * 6, '<rect x="392" y="168" width="16" height="24" rx="3" fill="#1a1814"/>' if m % 5 == 0 else '<rect x="397" y="172" width="6" height="19" fill="#2a2722"/>', 38 if m % 5 == 0 else 36, 8.5 if m % 5 == 0 else 4.2) for m in range(60))
    art = svg('timer', 800, 800, f'<rect width="800" height="800" fill="#efe9d8"/>{tick}{nums}<circle cx="400" cy="400" r="196" fill="none" stroke="#3a362e" stroke-width="3.5"/>')
    place(disc('dial', RD - 0.0015, mat('dial', make=lambda n: dict(col=n.img(art)[0], gloss=0.72), texel=1.9), 32), (0, -(zf - 0.0004), 0)); G.append(bpy.data.objects['dial']); G[-1].data.transform(Matrix.Rotation(math.pi / 2, 4, 'X').inverted())
    rh = (RD - 0.0015) * 0.475; G.append(lathe('hub', [(rh, zf - 0.0006), (rh - 0.0002, zf + 0.0008), (rh - 0.0012, zf + 0.0014), (rh * 0.6, zf + 0.0026), (0, zf + 0.0030)], mat('hub', '#ece5d2', 0.84), 96, 24))
    pearl = mat('pearl', make=lambda n: dict(col=n.ramp(n.xyz()[0], [(0.0, '#cfc8b8'), (1, '#e9e3d5')]), gloss=0.8))
    kn = [(-0.0019, 0.0178), (0.0019, 0.0178), (0.0024, 0.0168), (0.0037, -0.0098), (0.0029, -0.0112), (-0.0029, -0.0112), (-0.0037, -0.0098), (-0.0024, 0.0168)]; kb = slab('knob', kn, 0.0095, mat('knob', '#d5cdbb', 0.82), bevel=0.0012, seg=4, lo=1); kb.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X').inverted()); LOW['knob'].data.transform(Matrix.Rotation(math.pi / 2, 4, 'X').inverted()); place(kb, (0, 0, zf + 0.0062)); warp(kb, lambda P: np.c_[P[:, 0] * (1 - 0.25 * ss(P[:, 2], zf + 0.004, zf + 0.011)), P[:, 1:]]); G.append(kb)
    onto(tube('line', [(0, -0.0085, zf + 0.0109), (0, 0.0150, zf + 0.0109)], 0.0005, mat('line', '#b3ac9b', 0.5), 8)); G.append(bpy.data.objects['line']); place(kb, rot=(0, 0, 8)); place(G[-1], rot=(0, 0, 8))
    for o in G: place(o, rot=(90, 0, 0)); place(o, (0, 0, Zc), (tilt, 0, 0))
    lathe('foot', [(0.0325, 0), (0.0335, 0.0008), (0.0335, 0.0060), (0.0325, 0.0072), (0.024, 0.0080), (0.0185, 0.0088)], mat('foot', '#e4e2dc', 0.55), 96, 28)


# ------------------------------------------------------------------ Sophie's clutch, and her lipstick
def sparkle(n, dark='#a08069', mid='#c9ad99', pale='#f6e3d3', sz=0.0011):
    q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], n.voronoi(sz, 'F1', out='Color')); a, b = q.outputs[0], q.outputs[1]; at = n.scale(n.obj(), (1, 1, 1)); fine = n.noise(0.0007, 2, 0.7); big = n.noise(0.03, 2)
    c = n.ramp(n.add(n.mul(a, 0.62), n.add(n.mul(fine, 0.28), n.mul(big, 0.12))), [(0.18, dark), (0.5, mid), (0.72, '#dcc2ae'), (0.9, pale)]); glint = n.map(b, 0.80, 0.86); return dict(col=n.mix(c, '#fff3e6', n.mul(glint, 0.7)), gloss=n.map(b, 0.55, 0.95, 0.28, 0.9), bump=n.bump(n.add(n.mul(a, 0.7), n.mul(fine, 0.4)), 0.0009))
@thing('clutch', tex=384, tris=900, ref='clutch', view=(-28, 12), cage=0.003, unwrap=66)
def clutch():
    W, D, H, F0 = 0.270, 0.040, 0.105, 0.0925; M = mat('glitter', make=sparkle); gold = mat('gold', '#dfae78', 0.75, True); dark = mat('lining', '#241a17', 0.25, texel=0.5)
    b = box('body', (W, D - 0.004, F0), M, (0, 0, F0 / 2), r=0.0045, seg=5, lo=2); warp(b, lambda P: np.c_[P[:, 0], P[:, 1] * (1 + 0.05 * np.sin(np.clip(P[:, 2] / F0, 0, 1) * math.pi)) , P[:, 2]])
    # the ends: sewn in, a piped seam round each; and the dark of the lining under the flap
    for s in (-1, 1):
        x = s * W / 2; o = [(x, -D / 2 + 0.0062, 0.0055), (x, -D / 2 + 0.0055, 0.04), (x, -D / 2 + 0.0055, F0 - 0.004)]; onto(tube('pipe%d' % s, o, 0.0007, mat('seam', '#8d705c', 0.3), 8), tube('pipe_%d' % s, [(p[0], -p[1], p[2]) for p in o], 0.0007, mat('seam', '#8d705c', 0.3), 8))
        r = D / 2 - 0.0012; q = [(0, 0, 0)] ; n = 14; V = [(s * (W / 2 - 0.0035), -math.cos(i / n * math.pi) * r, F0 - 0.001 + math.sin(i / n * math.pi) * (H - F0 - 0.001)) for i in range(n + 1)]; m_ = mesh('hole%d' % s, V, [list(range(n + 1))[::s]], dark, None); same(m_)
    # the flap: up the back, over the top and down the front to a point
    r = D / 2; hb = 0.030; La = math.pi / 2 * (r + (H - F0)) * 0.98; Y = lambda s_: 0; aa = np.linspace(0, math.pi, 41); arc = np.stack([np.cos(aa) * r, F0 + np.sin(aa) * (H - F0)], 1); line = np.concatenate([[(r, hb)], [(r, F0 - 0.002)], arc, [(-r - 0.0004, F0 - 0.012), (-r - 0.0008, 0.0)]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    zedge = lambda x: np.interp(np.abs(x), [0, 0.108, W / 2], [0.0205, 0.0585, 0.0665])
    def flap(rows=None):
        def f(U, V):
            q = 1 - U * 2; x = q * (W / 2 + 0.0006); ze = zedge(x); s1 = L[-1] - ze; s_ = V * s1
            if rows is not None: j = np.rint(V * (len(rows) + 1)).astype(int); s_ = np.where(j == len(rows) + 1, s1, np.where(j == len(rows), s1 - 0.0016, np.asarray(rows)[np.minimum(j, len(rows) - 1)]))      # (the light one's rows: at the same places round the bend all the way along)
            y = np.interp(s_, L, line[:, 0]); z = np.interp(s_, L, line[:, 1]); e = np.minimum(1, np.minimum((s1 - s_) / 0.0016, (1 - np.abs(q)) * W / 2 / 0.0016)); th = 0.0024 * np.sqrt(1 - (1 - np.clip(e, 0, 1)) ** 2) - 0.0002; ny = np.where(z > F0, y / r, np.sign(y)); nz = np.where(z > F0, (z - F0) / (H - F0) * 0.9, 0); k = np.hypot(ny, nz); return x, y + ny / k * th, z + nz / k * th
        return f
    qs = np.array([-1, -0.988, -0.8, -0.4, 0, 0.4, 0.8, 0.988, 1]) * 0.5 + 0.5; rows = [0, 0.0016, *L[[2 + i for i in (0, 8, 16, 24, 32, 40)]]]
    fq = lambda T: np.interp(T, np.linspace(0, 1, len(qs)), qs); f1 = flap(rows); two('flap', flap(), (360, 260), (len(qs) - 1, len(rows) + 1), M, lofn=lambda U, V: f1(fq(U), V))
    # the gold bar along its edges
    P = [(-0.112, zedge(-0.112) + 0.0012), (0, 0.0205 + 0.0014), (0.112, zedge(0.112) + 0.0012)]
    for i, (a, c) in enumerate((P[:2], P[1:])):
        d = np.array(c) - np.array(a); n_ = np.array([-d[1], d[0]]) / np.linalg.norm(d) * 0.0019; o = [tuple(np.array(a) - n_), tuple(np.array(c) - n_ * (1.0)), tuple(np.array(c) + n_), tuple(np.array(a) + n_)]; slab('bar%d' % i, o, 0.0030, gold, (0, -r - 0.0022, 0), bevel=0.0006, seg=3, lo=0)
    onto(tube('hem', [(-0.127, -r - 0.0024, 0.0705), (-0.108, -r - 0.0026, 0.0630), (0, -r - 0.0026, 0.0255), (0.108, -r - 0.0026, 0.0630), (0.127, -r - 0.0024, 0.0705)], 0.00045, mat('seam', '#8d705c', 0.3), 6, n=1))


@thing('lipstick', tex=192, tris=760, ref='lipstick', view=(-14, 10), cage=0.0009, unwrap=70)
def lipstick():
    blk = mat('blk', make=lambda n: dict(col=n.mix('#1b1a1b', '#262526', n.noise(0.004, 3)), gloss=0.30, bump=n.bump(n.noise(0.0004, 2), 0.00003))); chrome = mat('chrome', make=lambda n: dict(col=n.ramp(n.noise(0.0055, 2, at=n.scale(n.obj(), (1, 1, 0.02))), [(0.36, '#77787a'), (0.45, '#d9d8d5'), (0.60, '#e9e8e5'), (0.68, '#a3a3a3')]), gloss=0.93), metal=True); inn = mat('inn', '#0b0b0c', 0.2, texel=0.6)
    red = mat('red', make=lambda n: dict(col=n.mix('#b90b17', '#cf1420', n.noise(0.005, 2)), gloss=0.66, bump=n.bump(n.noise(0.0025, 3), 0.00008))); R = 0.0095
    lathe('tube', [(0, 0), (R - 0.0006, 0), (R, 0.0006), (R, 0.0310), (R - 0.0005, 0.0316), (R - 0.0010, 0.0317)], blk, 64, 18); nobottom(bpy.data.objects['tube'])
    lathe('collar', [(R - 0.0010, 0.0314), (R - 0.0006, 0.0318), (R - 0.0006, 0.0332), (R - 0.0010, 0.0335), (R - 0.0010, 0.0375), (R - 0.0014, 0.0380), (0.0077, 0.0382)], chrome, 64, 18); lathe('swivel', [(0.0077, 0.0380), (0.0077, 0.0580), (0.0074, 0.0584), (0.0064, 0.0584), (0.0060, 0.0576)], chrome, 64, 18)
    r = 0.0056; k = np.array([0.66, -0.42, 0.62]); k /= np.linalg.norm(k)      # the slanted cut: where it faces
    def cut(P):
        d = np.array([-0.0012, 0.0, 0.0790]); up = P.copy(); over = (up - d) @ k; up[:, 2] -= np.where(over > 0, over / k[2], 0); return up
    prof = [(r, 0.0575), (r, 0.0640), (r, 0.0680), (r, 0.0715), (r * 0.985, 0.0740), (r * 0.93, 0.0762), (r * 0.80, 0.0780), (r * 0.56, 0.0792), (r * 0.28, 0.0798), (0, 0.0800)]; b = lathe('bullet', curve(prof, 6)[:-1] + [(0, 0.0800)], red, 96, None); light(b, lathe('bullet_lo', prof, red, 16, None)); LOW.pop('bullet_lo'); warp(b, cut); shade(b, 50); shade(LOW['bullet'], 60)
    # its cap, lying behind and to the left, open end to the front
    c = [(0, 0), (R - 0.0010, 0), (R - 0.0001, 0.0008), (R + 0.0002, 0.0020), (R + 0.0002, 0.0466), (R - 0.0001, 0.0470), (R - 0.0010, 0.0470)]; G = [lathe('cap', c, blk, 64, 18), lathe('capin', [(R - 0.0010, 0.0470), (R - 0.0011, 0.0460), (R - 0.0013, 0.0180), (0, 0.0175)], inn, 64, 18)]
    for o in G: place(o, rot=(0, -90, 0)); place(o, (-0.0030, 0.0185, R + 0.0002), (0, 0, 33))


# ------------------------------------------------------------------ the doormat
@thing('doormat', tex=512, tris=420, ref='doormat', view=(0, 30), cage=0.010, ao=0.55, unwrap=70)
def doormat():
    W, D, H = 0.75, 0.45, 0.018
    art = svg('welcome', 1500, 900, '<rect width="1500" height="900" fill="#fff"/><text x="210" y="508" font-family="Liberation Sans" font-weight="700" font-size="237" textLength="1112" lengthAdjust="spacingAndGlyphs" fill="#000" stroke="#000" stroke-width="7">WELCOME</text>')
    def coir(n):
        x, y, z = n.xyz(); wob = n.scale(n.vec(n.math('SUBTRACT', n.noise(0.006, 3), 0.5), n.math('SUBTRACT', n.noise(0.0061, 3, at=n.scale(n.obj(), (1, -1, 1))), 0.5), 0), 0.03); uv = n.vec(n.map(x, -W / 2, W / 2, 0, 1, False), n.map(y, -D / 2, D / 2, 0, 1, False), 0); q = n.new('ShaderNodeVectorMath', operation='ADD'); n.put(q.inputs[0], uv); n.put(q.inputs[1], wob); ink = n.map(n.new('ShaderNodeRGBToBW').outputs[0], 0, 1); r = n.new('ShaderNodeRGBToBW'); n.put(r.inputs[0], n.img(art, q.outputs[0])[0]); ink = n.map(r.outputs[0], 0.25, 0.75, 1, 0)
        s = n.new('ShaderNodeSeparateColor'); n.put(s.inputs[0], n.voronoi(0.0042, 'F1', out='Color')); tuft = n.voronoi(0.0042); fib = n.noise(0.0022, 5, 0.8, distort=2.0); big = n.noise(0.09, 3); f = n.add(n.mul(s.outputs[0], 0.30), n.add(n.mul(fib, 0.62), n.mul(big, 0.12)))
        c = n.ramp(f, [(0.26, '#5e3210'), (0.42, '#9c5c20'), (0.56, '#c07d34'), (0.70, '#d79a4e'), (0.86, '#ecc27e')]); k = n.ramp(f, [(0.3, '#0d0b0a'), (0.6, '#1d1a17'), (0.85, '#45392c')]); c = n.mix(c, k, n.mul(ink, 0.97)); low = n.map(z, 0.002, 0.012, 0.55, 0); return dict(col=n.mix(c, '#4a270c', low), gloss=0.05, bump=n.bump(n.add(n.mul(fib, 0.8), n.mul(n.map(tuft, 0, 0.6, 1, 0), 0.5)), 0.004))
    M = mat('coir', make=coir)
    # rows out from the middle: the top, over the shaggy edge and down to the floor
    def edge(t, n0, seed):      # t 0..1 all the way round -> the edge, wobbling
        L = 2 * (W + D); s = np.mod(t, 1) * L; x = np.where(s < W, s - W / 2, np.where(s < W + D, W / 2, np.where(s < 2 * W + D, W / 2 - (s - W - D), -W / 2))); y = np.where(s < W, -D / 2, np.where(s < W + D, -D / 2 + s - W, np.where(s < 2 * W + D, D / 2, D / 2 - (s - 2 * W - D)))); return x, y
    def rim(hi):
        def f(U, V):
            x, y = edge(U, 0, 0); P = np.stack([x, y, x * 0], -1).reshape(-1, 3); sh = noise(P, 0.045, 3, 2).reshape(x.shape) * 0.0035; v = V; inn = np.interp(v, [0, 0.45, 0.62, 0.75, 0.88, 1], [0.030, 0.0085, 0.0035, 0.0006, 0.0004, 0.003]); z = np.interp(v, [0, 0.45, 0.62, 0.75, 0.88, 1], [H, H, H - 0.0022, H - 0.0065, 0.006, 0.0]); inn = inn - sh * np.interp(v, [0, 0.4, 0.7, 1], [0, 0.5, 1, 1]); cx, cy = np.sign(x) * np.minimum(np.abs(x), W / 2 - inn), np.sign(y) * np.minimum(np.abs(y), D / 2 - inn); return cx, cy, z
        return f
    L = 2 * (W + D); ks = np.array([0, .125, .25, .375, .5, .625, .75, W]) ; tl = np.r_[np.linspace(0, W, 11)[:-1], W + np.linspace(0, D, 7)[:-1], W + D + np.linspace(0, W, 11)[:-1], 2 * W + D + np.linspace(0, D, 7)] / L; vl = np.array([0, 0.45, 0.64, 0.80, 1]); fr = rim(1)
    r = two('rim', fr, (1200, 26), (len(tl) - 1, len(vl) - 1), M, lofn=lambda U, V: fr(np.interp(U, np.linspace(0, 1, len(tl)), tl), np.interp(V, np.linspace(0, 1, len(vl)), vl)), losmooth=60)
    two('top', lambda U, V: ((U - 0.5) * (W - 0.0598), (V - 0.5) * (D - 0.0598), H + 0 * U), (420, 240), (1, 1), M)
    for o in (r, bpy.data.objects['top']): puff(o, lambda P, K: (noise(P, 0.004, 5, 3) * 0.0018 + noise(P, 0.012, 6, 2) * 0.0009) * ss(P[:, 2], 0.0, 0.004))


# ------------------------------------------------------------------ skins of rings: nuts, shells, peel
def dirs(nu, nv, axis='x'):
    """directions all round, in rings about an axis, its two ends single points: (points n x 3, faces)"""
    t = np.linspace(0, math.pi, nv + 1)[1:-1, None]; a = np.linspace(0, TAU, nu, endpoint=False)[None]; p = np.stack([np.cos(t) * np.ones_like(a), np.sin(t) * np.cos(a), np.sin(t) * np.sin(a)], -1).reshape(-1, 3); V = np.concatenate([[[1, 0, 0]], p, [[-1, 0, 0]]]); return V[:, {'x': [0, 1, 2], 'y': [2, 0, 1], 'z': [1, 2, 0]}[axis]], ringfaces(nu, nv + 1)
def ringfaces(n, R):
    at = lambda r: 1 + (r - 1) * n; i = np.arange(n); j = (i + 1) % n; F = np.c_[np.zeros(n, int), at(1) + i, at(1) + j].tolist(); last = 1 + (R - 2) * n
    for r in range(1, R - 2): F += np.c_[at(r) + j, at(r) + i, at(r + 1) + i, at(r + 1) + j].tolist()
    return F + np.c_[at(R - 2) + j, at(R - 2) + i, np.full(n, last)].tolist()
def turn(P, r): return P @ np.array(Euler([math.radians(a) for a in r]).to_matrix()).T
def ridged(P, sz, seed, oct=3): return 1 - np.abs(noise(P, sz, seed, oct)) * 2.4
def specks(P, gap, r, seed=0, keep=1.0):
    """round spots about gap apart, r across the middle: 1 in them, 0 outside"""
    g = np.random.default_rng(seed); i = g.permutation(len(P)); q = np.floor(P[i] / gap + g.random(3)).astype(np.int64); _, f = np.unique(q, axis=0, return_index=True); Q = P[i[f]]; Q = Q[g.random(len(Q)) < keep]; R = r * (0.5 + g.random(len(Q))); d, k = cKDTree(Q).query(P, k=3); return ss(d / R[k], 1, 0.4).max(1)


# ------------------------------------------------------------------ the nuts in their bowl, the nutcracker, and one that's been cracked
def walnut_skin(P, d, seed=0):
    """how far out, colour, gloss of a walnut's shell at points P (about 20 mm from its middle), d their directions (x along it, its seam round y = 0)"""
    q = np.c_[P[:, 0] * 0.42, P[:, 1:]]; w = ridged(q + noise(P, 0.012, seed + 1, 2)[:, None] * 0.0015, 0.0062, seed + 2, 3); seam = np.exp(-(d[:, 1] / 0.085) ** 2); crack = np.exp(-(d[:, 1] / 0.016) ** 2)
    h = 0.0011 * w + 0.0013 * seam - 0.0011 * crack + noise(P, 0.013, seed + 3, 2) * 0.0008; c = tint(n01(P, 0.012, seed + 4) * 0.42 + w * 0.42 + n01(P, 0.0022, seed + 5) * 0.16, [(0.10, '#93602f'), (0.35, '#b98049'), (0.58, '#cf9a62'), (0.85, '#e2b887')]); c = mx(c, '#7d4c22', np.maximum(ss(w, 0.15, -0.35) * 0.6, crack * 0.8)); return h, c, 0.24 + 0.1 * w
def nut(kind, nu, nv, fine, seed=0):
    d, F = dirs(nu, nv); x, y, z = d.T
    if kind == 'walnut': r = np.array([0.0205, 0.0180, 0.0188]); P = d * r * (1 + 0.05 * ss(x, 0.75, 1))[:, None]
    elif kind == 'almond': r = np.array([0.0172, 0.0120, 0.0100]); P = d * r; P[:, 1:] *= (1 - 0.30 * ss(x, -0.3, 1.0) + 0.06 * ss(x, -0.4, -0.9))[:, None]; P[:, 0] *= 1 + 0.06 * ss(x, 0.85, 1)
    else: r = np.array([0.0180, 0.0101, 0.0098]); P = d * r; P[:, 1:] *= (1 - 0.22 * ss(np.abs(x), 0.45, 1.0))[:, None]; P[:, 0] *= 1 + 0.10 * ss(np.abs(x), 0.8, 1)
    if not fine: return P * 1.012, F, None, None, r
    n = d / r; n /= np.linalg.norm(n, axis=1)[:, None]
    if kind == 'walnut': h, c, g = walnut_skin(P, d, seed)
    elif kind == 'almond':
        q = np.c_[P[:, 0] * 0.28, P[:, 1:]]; w = noise(q, 0.0034, seed + 1, 3); keel = np.exp(-((z - 0.0) / 0.10) ** 2) * (y > 0); pit = specks(P, 0.0021, 0.00052, seed + 2, 0.75); h = w * 0.0007 + keel * 0.0011 - pit * 0.0006 + noise(P, 0.009, seed + 3, 2) * 0.0007
        c = tint(n01(P, 0.009, seed + 4) * 0.5 + w * 0.35 + 0.28, [(0.1, '#8f5a26'), (0.35, '#bb7f3c'), (0.6, '#d0974d'), (0.9, '#e3b571')]); c = mx(c, '#6e421b', np.maximum(pit * 0.7, ss(w, -0.15, -0.6) * 0.45)); c = mx(c, '#d9ab66', keel * 0.35); g = 0.2
    else:
        q = np.c_[P[:, 0] * 0.12, P[:, 1:]]; w = noise(q, 0.0040, seed + 1, 3); h = w * 0.0003 + noise(P, 0.01, seed + 2, 2) * 0.0005; c = tint(n01(P, 0.010, seed + 3) * 0.55 + w * 0.3 + 0.22, [(0.1, '#4f1d12'), (0.4, '#7c3322'), (0.65, '#98472f'), (0.95, '#b8694a')]); c = mx(c, '#2f100a', ss(np.abs(x) + noise(q, 0.003, seed + 5, 2) * 0.35, 0.78, 1.1) * 0.75); c = mx(c, '#3a150d', ss(noise(q, 0.0030, seed + 6, 2), 0.28, 0.5) * 0.6); g = 0.52
    return P + n * h[:, None], F, c, g, r
def settle(N, wall, floor, steps=500, seed=1):
    """nuts dropped into a bowl: pushed out of one another and the bowl, and down, till they lie still. N: [[kind, at, turn]]"""
    P = np.array([n[1] for n in N], 'f8'); M = [np.array(Euler([math.radians(a) for a in n[2]]).to_matrix()) for n in N]; R = [nut(n[0], 6, 4, False)[4] * 1.03 for n in N]; reach = lambda i, d: 1 / np.linalg.norm((M[i].T @ d) / R[i]); B = dirs(14, 10)[0]
    for s in range(steps):
        P[:, 2] -= 0.0005 * (1 - s / steps)
        for i in range(len(N)):
            for j in range(i):
                d = P[i] - P[j]; L = np.linalg.norm(d); d = d / max(L, 1e-6); o = (reach(i, d) + reach(j, d)) * 0.97 - L
                if o > 0: P[i] += d * o / 2; P[j] -= d * o / 2
            q = B @ (M[i] * R[i]).T + P[i]; rr = np.hypot(q[:, 0], q[:, 1]); o = np.where(q[:, 2] < 0.0735, rr - wall(q[:, 2]), 0); k = o.argmax()      # (its point furthest through the china)
            if o[k] > 0: P[i, :2] -= q[k, :2] / rr[k] * o[k] * 0.7; P[i, 2] += o[k] * 0.35
            P[i, 2] = max(P[i, 2], floor + reach(i, np.array([0, 0, -1.0])) * 0.9)
    return P, M, R
@thing('nuts', tex=384, tris=2300, ref='nuts', view=(8, 14), cage=0.0022, unwrap=70)
def nuts():
    swirl = svg('nutbowl', 700, 700, '<rect width="700" height="700" fill="#000"/><g fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round">' + ''.join(f'<g transform="translate({x} {y}) rotate({a}) scale({k})"><path d="M0 0 C60 -70 150 -30 130 40 C112 96 40 84 48 36 C54 8 84 12 84 34"/><path d="M0 0 C-50 60 -140 50 -160 -20 C-172 -64 -120 -90 -96 -56"/><path d="M-10 -90 C30 -150 90 -150 120 -110"/></g>' for x, y, a, k in ((170, 170, 20, .8), (520, 190, 200, .8), (330, 420, 100, .8), (130, 560, -40, .8), (560, 560, 60, .8), (350, 60, -70, .6))) + '</g>')
    def china(n):
        x, y, z = n.xyz(n.uv()); r = n.new('ShaderNodeRGBToBW'); n.put(r.inputs[0], n.img(swirl, n.vec(n.mul(x, 4), n.mul(y, 0.85), 0), 'REPEAT')[0]); on = n.map(r.outputs[0], 0.2, 0.8); return dict(col=n.mix('#ebe2d0', '#f3ecdd', on), gloss=n.map(on, 0, 1, 0.80, 0.66), bump=n.bump(on, 0.0004))
    B = mat('china', make=china, texel=0.8); plain = mat('plain', '#f2ecdf', 0.82, texel=0.7)
    out = [(0, 0.0015), (0.040, 0.0015), (0.0415, 0), (0.0435, 0.0008), (0.0450, 0.0040)] + curve([(0.0460, 0.0090), (0.0490, 0.0230), (0.0540, 0.0390), (0.0615, 0.0530), (0.0705, 0.0635), (0.0775, 0.0690)], 4); inn = [(0.0792, 0.0706), (0.0790, 0.0719), (0.0772, 0.0722), (0.0750, 0.0708), (0.0690, 0.0655), (0.0610, 0.0560)]
    b = lathe('bowl', out, B, 128, None); light(b, lathe('bowl_lo', [(0.0440, 0.0), (0.0460, 0.0090), (0.0505, 0.0290), (0.0590, 0.0490), (0.0692, 0.0622), (0.0775, 0.0690)], B, 28, None)); LOW.pop('bowl_lo')
    k = lathe('rim', [out[-1]] + inn, plain, 128, None); light(k, lathe('rim_lo', [out[-1], (0.0794, 0.0708), (0.0784, 0.0722), (0.0690, 0.0655), (0.0610, 0.0560)], plain, 28, None)); LOW.pop('rim_lo')
    lathe('under', [(0.0660, 0.0615), (0.0300, 0.0660), (0, 0.0670)], mat('shade', '#3a2210', 0.1, texel=0.4), 24, 10)
    g = np.random.default_rng(12); N = [['walnut', (-0.019, -0.004, 0.115), (20, -14, 28)], ['walnut', (0.036, 0.004, 0.112), (-50, 28, -40)]]
    front = [('almond', -100, 0.055), ('almond', -128, 0.05), ('pecan', -78, 0.047), ('pecan', -58, 0.052), ('almond', -34, 0.055), ('almond', -8, 0.055), ('almond', 22, 0.054), ('almond', 50, 0.054), ('almond', 80, 0.054), ('almond', 110, 0.054), ('walnut', 140, 0.047), ('almond', 172, 0.055), ('almond', 202, 0.055)]
    N += [[k_, (math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r, 0.076 + 0.003 * (i % 3)), (g.uniform(-30, 30), g.uniform(-18, 18), g.uniform(0, 360))] for i, (k_, a, r) in enumerate(front)]
    N += [['almond', (0.004, -0.022, 0.090), (30, 5, 12)], ['almond', (0.012, 0.024, 0.090), (0, 5, 60)], ['almond', (-0.024, 0.022, 0.088), (0, 0, 130)], ['pecan', (0.022, 0.030, 0.095), (0, 0, 40)], ['almond', (0.000, 0.002, 0.082), (0, 0, 80)], ['almond', (0.030, -0.018, 0.088), (0, -8, 150)]]
    P, M, R = settle(N, lambda z: np.interp(z, [0.05, 0.0560, 0.0655, 0.0722, 0.09], [0.0545, 0.0598, 0.0678, 0.0752, 0.082]), 0.0635); V, F, Cc, G, LV, LF = [], [], [], [], [], []; nv = nl = 0
    for i, (kind, *_r) in enumerate(N):
        big = kind == 'walnut'; p, f, c, gl, r = nut(kind, *((200, 130) if big else (150, 110)), True, i * 11 + 3); V.append(p @ M[i].T + P[i]); F += (np.array([x for x in f if len(x) == 4]) + nv).tolist() + (np.array([x for x in f if len(x) == 3]) + nv).tolist(); nv += len(p); Cc.append(c); G.append(np.broadcast_to(gl, len(p)))
        p, f, *_ = nut(kind, *((12, 8) if big else (9, 6)), False); q = p @ M[i].T + P[i]; rr = np.hypot(q[:, 0], q[:, 1]); hid = (rr > np.interp(q[:, 2], [0.0560, 0.0655, 0.0722, 0.0723], [0.0600, 0.0680, 0.0752, 1])) | (q[:, 2] < 0.0645)
        for j in range(len(N)):
            if j != i: hid |= np.linalg.norm(((q - P[j]) @ M[j]) / R[j], axis=1) < 0.96
        for x in f:
            m_ = q[x].mean(0); k_ = np.cross(q[x[1]] - q[x[0]], q[x[2]] - q[x[0]]); k_ /= np.linalg.norm(k_) + 1e-12
            if hid[x].all() or (k_[2] < -0.45 and m_[2] < 0.080): continue
            LF.append([a + nl for a in x])
        LV.append(q); nl += len(q)
    PT = painted('shell', texel=1.15); o = mesh('nuts', np.concatenate(V), F, PT, 180); coat(o, np.concatenate(Cc), np.concatenate(G)); light(o, mesh('nuts_lo', np.concatenate(LV), LF, PT, 180)); q = LOW['nuts']; bm = bmesh.new(); bm.from_mesh(q.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(q.data); bm.free()


@thing('nutcracker', tex=192, tris=820, ref='nuts', view=(8, 30), cage=0.0014, unwrap=60)
def nutcracker():
    st = mat('steel', make=lambda n: dict(col=n.mix('#c6cace', '#aeb3b8', n.noise(0.012, 3)), gloss=n.map(n.noise(0.02, 3), 0.3, 0.7, 0.72, 0.9), bump=n.bump(n.noise(0.006, 2), 0.00012)), metal=True); dk = mat('steel2', '#6f7479', 0.6, True)
    X = [-0.074, -0.070, -0.058, -0.036, -0.012, 0.002, 0.010, 0.018, 0.030, 0.044, 0.056, 0.064, 0.071]; Y = [0.0062, 0.0085, 0.0142, 0.0195, 0.0190, 0.0135, 0.0100, 0.0104, 0.0142, 0.0148, 0.0110, 0.0070, 0.0058]; Hh = [0.0035, 0.0060, 0.0110, 0.0165, 0.0160, 0.0128, 0.0116, 0.0122, 0.0140, 0.0142, 0.0128, 0.0120, 0.0120]; K = curve(list(zip(X, Y, Hh)), 8); KX, KY, KH = np.array(K).T; H2 = 0.0085
    cs = np.array([(-0.0012, 0.96), (0.0006, 1.0), (0.0018, 0.86), (0.0029, 0.45), (0.0032, 0), (0.0029, -0.45), (0.0018, -0.86), (0.0006, -1.0), (-0.0012, -0.96), (-0.0016, -0.86), (0.0004, -0.45), (0.0008, 0), (0.0004, 0.45), (-0.0016, 0.86)])
    def arm(s, hi):
        def f(U, V):
            q = np.interp(V, np.linspace(0, 1, len(KX)), np.arange(len(KX))); x, y, h = (np.interp(q, np.arange(len(KX)), k) for k in (KX, KY, KH)); e = 0.0004; dx = np.interp(q + 0.5, np.arange(len(KX)), KX) - np.interp(q - 0.5, np.arange(len(KX)), KX); dy = np.interp(q + 0.5, np.arange(len(KX)), KY) - np.interp(q - 0.5, np.arange(len(KX)), KY); L = np.hypot(dx, dy); nx, ny = -dy / L, dx / L
            u = np.mod(U, 1) * len(cs); C2 = np.concatenate([cs, cs[:1]]); a = np.interp(u, np.arange(len(C2)), C2[:, 0]); b = np.interp(u, np.arange(len(C2)), C2[:, 1]); jaw = ss(x, 0.018, 0.024) * ss(x, 0.060, 0.054)
            if hi: a = a + ((u > 8.6) & (u < 13.4)) * jaw * (-0.0004 - 0.0012 * np.abs(np.sin(x * math.pi / 0.0021)) ** 0.7)
            return x + nx * a, s * (y + ny * a), H2 + b * h / 2
        return f
    lv = np.linspace(0, 1, len(X)); ua = np.array([0, 1, 2.4, 4, 5.6, 7, 8, 9, 11, 13, 14]) / 14
    for s in (-1, 1):
        o = grid('arm%d' % s, arm(s, True), 84, 520, st, smooth=50); l = grid('arm%d_lo' % s, lambda U, V: arm(s, False)(np.interp(U, np.linspace(0, 1, len(ua)), ua), V), len(ua) - 1, len(X) - 1, st, smooth=50); light(o, l)
        if s > 0: [q.data.flip_normals() for q in (o, l)]
        pts_ = arm(s, False)(np.linspace(0, 1, 14, endpoint=False)[None], np.zeros((1, 14))); tip = mesh('tip%d' % s, np.stack([np.broadcast_to(p, (1, 14)) for p in pts_], -1).reshape(-1, 3), [list(range(14))], st, None); same(tip)
        k_ = tip.data.polygons[0].normal.x
        if k_ > 0: tip.data.flip_normals()
    # the hinge: a forked end, a pin through it
    box('fork', (0.018, 0.0150, 0.0050), st, (0.0720, 0, H2 + 0.0042), r=0.0022, seg=4, lo=1); box('fork2', (0.018, 0.0150, 0.0050), st, (0.0720, 0, H2 - 0.0042), r=0.0022, seg=4, lo=1); box('tongue', (0.012, 0.0140, 0.0050), dk, (0.0700, 0, H2), r=0.0005, lo=0); cyl('pin', 0.0032, 0.0030, 0.0142, st, (0.0740, 0, H2 - 0.0066), seg=48, lo=12, bevel=0.0007)


def cup(nu, no, ni, edge, thick, outer, inner, seed=0):
    """half a shell, open upwards: edge(a) -> how far round it goes (radians from the bottom) at each angle a; thick; outer(d) -> how far out. Gives points, faces, which side (0 outside .. 1 inside), how near its edge 0..1, directions"""
    a = np.linspace(0, TAU, nu, endpoint=False)[None]; te = edge(a); to = np.linspace(0, 1, no + 1)[1:, None]; ti = np.linspace(1, 0, ni + 1)[:-1, None]; T = np.concatenate([to, ti]) * te; side = np.r_[np.zeros(no), np.ones(ni)][:, None] * np.ones_like(a); near = np.concatenate([to, ti]) * np.ones_like(a)
    d = np.stack([np.sin(T) * np.cos(a), np.sin(T) * np.sin(a), -np.cos(T)], -1).reshape(-1, 3); d = np.concatenate([[[0, 0, -1]], d, [[0, 0, -1]]]); sd = np.r_[0, side.ravel(), 1]; nr = np.r_[0, near.ravel(), 0]; r = outer(d) - sd * thick; return d * r[:, None], ringfaces(nu, no + ni + 2), sd, nr, d
def clean(o, fl=False):
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
@thing('walnut-open', tex=256, tris=900, ref='nuts', view=(0, 20), cage=0.0009, unwrap=70)
def walnutopen():
    r = np.array([0.0200, 0.0182, 0.0186]); PT = painted('shell'); ell = lambda d: 1 / np.linalg.norm(d / r, axis=1)
    def piece(name, lim, amp, seed, at, tn, lo=(24, 3, 2), hi=(264, 90, 60), sc=1.0, nj=12):
        g = np.random.default_rng(seed); J = np.array([g.uniform(-1, 1) for _ in range(nj)]); edge = lambda a: lim + amp * (np.interp(np.mod(a / TAU, 1) * nj, np.arange(nj + 1), np.r_[J, J[:1]]) * 0.9 + 0.25 * np.sin(a * 2 + seed))
        P, F, sd, nr, d = cup(*hi, edge, 0.0018, ell, None); p0 = P.copy(); h, c, gl = walnut_skin(P, d[:, [0, 2, 1]] * (1, 1, 1), seed); wi = noise(P, 0.005, seed + 9, 3); P = P + d * (h * (1 - sd) + sd * wi * 0.0009)[:, None]
        ci = tint(n01(p0, 0.007, seed + 7) * 0.7 + wi * 0.3 + 0.15, [(0.1, '#8a5c30'), (0.4, '#bd8e59'), (0.7, '#dbb584'), (1, '#efd6ac')]); c = mx(c, ci, sd); c = mx(c, '#e8c896', ss(nr, 0.985, 1.0) * 0.8); P = turn(P * sc, tn) + at; dz = P[:, 2].min(); P[:, 2] -= dz; o = mesh(name, P, F, PT, 180); clean(o); coat(o, c, gl * (1 - sd) + 0.2 * sd)
        P, F, *_ = cup(*lo, edge, 0.0018, lambda d: ell(d) + 0.0003, None); l = mesh(name + '_lo', turn(P * sc, tn) + np.array(at) - (0, 0, dz), F, PT, 60); clean(l); light(o, l); return o
    piece('half', 1.62, 0.22, 3, (0.0135, -0.004, 0.0190), (-10, 9, 25)); piece('half2', 1.40, 0.30, 8, (-0.0190, 0.007, 0.0150), (-52, -30, -20)); piece('bit', 0.95, 0.26, 21, (-0.0230, -0.0190, 0.0185), (12, 8, 60), (12, 2, 1), (156, 40, 24), nj=6)
    # the nut itself, still half in it: two crinkled lobes
    def kern(P): q = P + 0.0006 * np.stack([noise(P, 0.004, s, 2) for s in (1, 2, 3)], 1); D = [S.egg(q, (0.0085, -0.004, 0.0275), (0.0062, 0.0128, 0.0115), (0, -14, 20)), S.egg(q, (0.0185, -0.004, 0.0280), (0.0060, 0.0125, 0.0120), (0, 12, 20)), S.egg(q, (0.0135, 0.0035, 0.0320), (0.0040, 0.0050, 0.0090)), S.egg(q, (0.0215, 0.0045, 0.0335), (0.0040, 0.0045, 0.0070), (20, 20, 0))]; return S.join(0.0012, *D)
    k = sdf('nut', kern, (-0.004, -0.022, 0.012), (0.032, 0.014, 0.046), PT, res=110, tris=300); P0 = pts(k); P0[:, 2] += 0.003; w = ridged(P0 * (1, 0.55, 0.55) + noise(P0, 0.008, 4, 2)[:, None] * 0.002, 0.0052, 31, 2); place(k, (0, 0, -0.003)); puff(k, lambda P, K: w * 0.0013 - 0.0006 + noise(P, 0.0016, 5, 2) * 0.0002); c = tint(n01(P0, 0.007, 33) * 0.5 + w * 0.4 + 0.05, [(0.1, '#9a5f28'), (0.35, '#c1853f'), (0.6, '#d9a25c'), (0.9, '#eec48c')]); coat(k, mx(c, '#8a5020', ss(w, 0.1, -0.4) * 0.6), 0.35)
    for i, (x, y, s) in enumerate([(0.004, -0.030, 1.0), (-0.004, 0.026, 0.8), (0.036, -0.020, 0.7), (-0.040, -0.006, 0.6)]):
        g = random.Random(i + 5); V = [(a * 0.0024 * s * g.uniform(.6, 1.3), b * 0.0018 * s * g.uniform(.6, 1.3), z) for a, b, z in ((-1, -1, 0), (1, -1, 0), (1, 1, 0.0002), (-1, 1, 0), (0.1, 0, 0.0013 * s))]; o = mesh('crumb%d' % i, [(p[0] + x, p[1] + y, p[2]) for p in V], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], mat('crumb', '#a5703a', 0.15, texel=0.6), None); same(o)


# ------------------------------------------------------------------ the satsuma, half out of its peel
@thing('satsuma-peeled', tex=384, tris=1500, ref='satsuma-peeled', view=(4, 14), cage=0.0022, unwrap=70)
def satsumapeeled():
    R = 0.0300; sq = np.array([1.04, 1.02, 0.90]); PT = painted('flesh', texel=1.1); PL = painted('peel'); Q = turn(np.array([[0, 0, 1.0]]), (16, 12, 0))[0]      # (its top leans to the front and right)
    ax = np.array(Euler((math.radians(16), math.radians(12), 0)).to_matrix())
    def flesh(nu, nv, fine):
        d, F = dirs(nu, nv, 'z'); a = np.arctan2(d[:, 1], d[:, 0]) + 0.12 * d[:, 2]; n = 10; f = np.mod(a / TAU * n + 0.25 + 0.10 * np.sin(a * 3), 1); g = np.minimum(f, 1 - f); up = np.abs(d[:, 2]); lat = np.sqrt(1 - d[:, 2] ** 2); wid = g * TAU / n * lat; gr = np.exp(-(wid / 0.075) ** 1.4); dip = np.exp(-((1 - d[:, 2]) / 0.05) ** 1.0); r = R * (1 - 0.095 * gr * (0.55 + 0.45 * lat) - 0.12 * dip); P = d * r[:, None] * sq
        if not fine: return P * 1.004, F
        s = np.floor(a / TAU * n + 0.25 + 0.10 * np.sin(a * 3)); q = np.c_[P[:, 0], P[:, 1], P[:, 2] * 0.45]; ves = noise(q + s[:, None] * 0.013, 0.0042, 3, 3); q2 = P * (1, 1, 0.62) + noise(P, 0.007, 6, 3)[:, None] * 0.0022; w1 = ridge(q2, 0.0125, 5, 5, 0.075); w2 = ridge(q2, 0.0060, 9, 4, 0.09); pat = n01(P, 0.013, 12, 4); wisp = ss(noise(P * (1, 1, 0.55), 0.0100, 13, 6), -0.05, 0.42)
        pith = np.clip(w1 * ss(pat, 0.22, 0.48) * 1.0 + w2 * ss(pat, 0.32, 0.62) * 0.6 + wisp * 0.62 + gr * ss(noise(P, 0.008, 14, 3), -0.35, 0.15) * 0.55 + ss(d[:, 2], 0.80, 0.97) * 0.55 * ss(noise(P, 0.004, 15, 3), -0.4, 0.3), 0, 1); film = 0.22 + 0.25 * n01(P, 0.02, 16, 2)
        c = tint(n01(P, 0.010, 17) * 0.45 + ves * 0.35 + 0.28, [(0.05, '#d65a0c'), (0.35, '#ee7a18'), (0.62, '#f79a35'), (0.95, '#fcbf6c')]); c = mx(c, '#c44c0a', ss(gr, 0.35, 0.95) * 0.7); c = mx(c, '#fcd0a0', film * 0.36); c = mx(c, '#fff4e6', pith * 0.86); h = ves * 0.0003 + pith * 0.0007 + noise(P, 0.0016, 18, 2) * 0.00012 * pith; return P + d * h[:, None], F, c, 0.62 - 0.42 * pith
    P, F, c, g = flesh(420, 300, True); o = mesh('flesh', P @ ax.T, F, PT, 180); clean(o); coat(o, c, g); P, F = flesh(20, 9, False); l = mesh('flesh_lo', P @ ax.T, F, PT, 180); clean(l); light(o, l)
    # its peel: over the back and the left, torn edges standing off a bit
    def peel(name, tn, lim, amp, seed, hi, lo, off=-0.0014, th=0.0030):
        g = np.random.default_rng(seed); J = g.uniform(-1, 1, 16); edge = lambda a: lim + amp * np.interp(np.mod(a / TAU, 1) * 16, np.arange(17), np.r_[J, J[:1]]) + 0.10 * np.sin(a * 2 + 1); M = np.array(Euler([math.radians(x) for x in tn]).to_matrix()); wall = lambda d: R / np.linalg.norm((d @ M.T) / sq, axis=1) + off + th
        P, F, sd, nr, d = cup(*hi, edge, th, wall, None); lift = ss(nr, 0.75, 1.0) ** 2 * 0.0007; p0 = P.copy(); pore = specks(P[: len(P)], 0.00115, 0.00036, seed, 0.95) * (1 - sd); lum = noise(P, 0.006, seed + 2, 3); fz = noise(P, 0.0022, seed + 3, 3); P = P + d * (lift - pore * 0.00035 + lum * 0.0006 * (1 - sd) + fz * 0.0005 * sd)[:, None]
        c = tint(n01(p0, 0.014, seed + 4) * 0.6 + lum * 0.3 + 0.2, [(0.05, '#d94a06'), (0.35, '#ec6408'), (0.65, '#f77c12'), (0.95, '#fda234')]); c = mx(c, '#b53a04', pore * 0.5); w = tint(n01(p0, 0.006, seed + 5) * 0.7 + fz * 0.3 + 0.15, [(0.1, '#efc58a'), (0.45, '#f7e0bd'), (0.9, '#fff6e6')]); rim = ss(nr + noise(p0, 0.003, seed + 6, 2) * 0.012, 0.955, 0.985) * (1 - sd); c = mx(c, w, np.maximum(sd, rim * 0.0)); c = mx(c, '#f6a63f', rim * 0.7 * (1 - sd)); c = mx(c, '#fbead0', ss(nr, 0.984, 0.994)); o = mesh(name, P @ M.T, F, PL, 180); clean(o); coat(o, c, 0.48 * (1 - sd) + 0.10)
        P, F, sd, nr, d = cup(*lo, edge, th, wall, None); P = P + d * (ss(nr, 0.75, 1.0) ** 2 * 0.0007 + 0.0002)[:, None]; l = mesh(name + '_lo', P @ M.T, F, PL, 60); clean(l); light(o, l); return o
    peel('peel', (45, 64, 0), 1.55, 0.12, 5, (420, 170, 60), (26, 5, 2))
    # the rest of it: one long curl, lying by it
    T = 60; tt = np.linspace(0, 1, 9); ang = lambda t: 2.4 + t * 8.2; rad = lambda t: 0.0245 - 0.0150 * t
    def strip(U, V, hi=True):
        t = V; a = ang(t); w = 0.0085 * np.clip(np.sin(np.clip(t, 0, 1) * math.pi) * 2.2, 0.12, 1) ** 0.6 * (1 + 0.10 * np.sin(t * 23)); u = np.mod(U, 1) * TAU; e = np.cos(u); s = np.sin(u); th = 0.0014; b = e * w; tw = 0.30 + 0.22 * np.sin(t * 7 + 0.6); cx, cy = 0.0580 + 0.003 * t, -0.004 + 0.002 * t; bow = (b / w) ** 2 * 0.0022; dn = -np.sign(s) * np.abs(s) ** 0.6 * th - bow
        ro = rad(t) + dn * math.cos(0.0) * np.cos(tw) + b * np.sin(tw); z = 0.0100 + 0.0012 * np.sin(t * 6) + b * np.cos(tw) - dn * np.sin(tw); return cx + np.cos(a) * ro, cy + np.sin(a) * ro, z
    o = grid('curl', strip, 80, 420, PL, wrap=True, smooth=180); l = grid('curl_lo', strip, 6, 26, PL, wrap=True, smooth=70); light(o, l)
    for q in (o, l): p = pts(q); setpts(q, np.c_[p[:, :2], p[:, 2] - pts(o)[:, 2].min() - R * 0.90 if q is l else p[:, 2]])
    p = pts(o); setpts(o, np.c_[p[:, :2], p[:, 2] - p[:, 2].min() - R * 0.90]); u = np.tile(np.linspace(0, 1, 81), 421); s = np.sin(u * TAU); out = ss(s, 0.05, -0.25); p0 = pts(o); pore = specks(p0, 0.00115, 0.00036, 77, 0.95) * out; fz = noise(p0, 0.0022, 78, 3); clean(o); puff(o, lambda P, K: -pore * 0.0003 + noise(P, 0.006, 79, 3) * 0.0006)
    c = tint(n01(p0, 0.014, 80) * 0.6 + 0.2 + noise(p0, 0.006, 81, 3) * 0.3, [(0.05, '#d94a06'), (0.35, '#ec6408'), (0.65, '#f77c12'), (0.95, '#fda234')]); c = mx(c, '#b53a04', pore * 0.5); w = tint(n01(p0, 0.006, 82) * 0.7 + fz * 0.3 + 0.15, [(0.1, '#efc58a'), (0.45, '#f7e0bd'), (0.9, '#fff6e6')]); coat(o, mx(w, c, out), 0.10 + 0.4 * out); clean(l)


# ------------------------------------------------------------------ Boxing Day's turkey: what's left of it, on its board
def painting(name, col, h=None):
    """a picture painted in numpy (rows down the page): gives its path; h: how high (name_h)"""
    from PIL import Image
    p = os.path.join(WORK, 'lab', 'odds_' + name); Image.fromarray((np.clip(col, 0, 1) * 255 + 0.5).astype('u1')).save(p + '.png')
    if h is not None: Image.fromarray((np.clip(h, 0, 1) * 255 + 0.5).astype('u1')).save(p + '_h.png')
    return p + '.png'
def pmap(n, path):
    """how high, out of a picture's _h"""
    q = n.new('ShaderNodeTexImage', extension='EXTEND', interpolation='Cubic'); q.image = bpy.data.images.load(path[:-4] + '_h.png', check_existing=True); q.image.colorspace_settings.name = 'Non-Color'; n.put(q.inputs[0], n.uv()); return q.outputs[0]
@thing('turkey-carcass', tex=512, tris=2900, ref='turkey-carcass', view=(0, 9), cage=0.006, unwrap=72)
def carcass():
    W, D, T = 0.42, 0.30, 0.024; w, h = 1050, 750; X, Y = np.meshgrid((np.arange(w) + 0.5) / w * W - W / 2, D / 2 - (np.arange(h) + 0.5) / h * D); P = np.stack([X, Y, X * 0], -1).reshape(-1, 3); q = np.c_[P[:, 0] * 0.07, P[:, 1] + noise(P, 0.12, 2, 2) * 0.012, P[:, 2]]; g = noise(q, 0.0055, 3, 4).reshape(h, w); ring = np.sin((q[:, 1] * 260 + noise(q, 0.02, 4, 2) * 3)).reshape(h, w); st = np.floor((Y + D / 2) / 0.05)      # planks glued side by side
    c = tint(0.5 + g * 0.42 + ring * 0.12 + 0.07 * np.sin(st * 2.4), [(0.05, '#a96b2c'), (0.4, '#cb8f49'), (0.7, '#dea963'), (1, '#edc488')]); c = mx(c, '#7a4519', np.exp(-((np.mod(Y + D / 2, 0.05) - 0.0004) / 0.0005) ** 2) * 0.6); rr = lambda x, y, a, b, r: np.hypot(np.maximum(np.abs(x) - a + r, 0), np.maximum(np.abs(y) - b + r, 0)) + np.minimum(np.maximum(np.abs(x) - a + r, np.abs(y) - b + r), 0) - r; e = rr(X, Y, W / 2 - 0.022, D / 2 - 0.022, 0.018); gv = np.exp(-(e / 0.0042) ** 2)
    n1 = noise(P, 0.045, 7, 4).reshape(h, w); wet = ss(n1 + 0.75 - np.hypot((X + 0.005) / 0.155, (Y + 0.012) / 0.095), -0.12, 0.10); c = mx(c, '#a4551a', wet * 0.55); c = mx(c, '#8a4a18', gv * (0.35 + 0.35 * ss(n1, -0.1, 0.3))); c = mx(c, '#6e3a14', ss(noise(P, 0.006, 8, 3).reshape(h, w), 0.42, 0.6) * wet * 0.6); art = painting('board', c, 0.85 - gv * 0.8 + g * 0.05)
    top = mat('boardtop', make=lambda n: dict(col=n.img(art)[0], gloss=0.38, bump=n.bump(pmap(n, art), 0.0035)), texel=0.75); side = mat('boardside', make=lambda n: dict(col=n.ramp(n.noise(0.005, 4, at=n.scale(n.obj(), (0.08, 1, 1))), [(0.3, '#a9692c'), (0.7, '#d39a55')]), gloss=0.3), texel=0.5)
    r = 0.022; O = [(sx * (W / 2 - r) + math.cos(a) * r, sy * (D / 2 - r) + math.sin(a) * r) for (sx, sy, a0) in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)) for a in np.radians(np.linspace(a0, a0 + 90, 5))]
    b = slab('board', O, T, side, bevel=0.0025, seg=3, lo=1); place(b, (0, 0, T / 2), (-90, 0, 0)); [q_.data.materials.append(top) for q_ in (b, LOW['board'])]; bylook(b, lambda k, c_: (k[:, 2] > 0.95) * 1); nobottom(b)
    # the bird: the cage of its breast stood up, picked nearly clean, the meat and skin round the foot of it, and a leg bone leaning on the end
    def parts(P):
        a = noise(P * (1, 1, 0.45), 0.020, 3, 3); f_ = noise(P * (1.3, 1, 0.35), 0.0085, 5, 3); big = noise(P, 0.045, 9, 2); Q = P + np.stack([big * 0.006, a * 0.003, a * 0], 1); z = P[:, 2]; x = P[:, 0]; torn = (0.0052 * (np.abs(a) * 1.6 - 0.35) + 0.0016 * f_) * (1 + 1.3 * ss(x, 0.045, 0.075) + 0.7 * ss(x, -0.09, -0.12)) + 0.0045 * noise(P, 0.013, 11, 2) * ss(x, 0.045, 0.075)
        out = S.egg(Q, (-0.016, 0.004, 0.066), (0.058, 0.046, 0.112), (0, 7, 0)); inn = S.egg(Q, (-0.010, 0.022, 0.060), (0.052, 0.048, 0.106), (0, 7, 0)); cut = z - (0.1545 - (x + 0.061) * 0.17 + 0.004 * a); wall = np.maximum(np.maximum(out, -inn), cut); wall = S.cut(0.004, wall, S.ball(Q, (0.036, -0.018, 0.120), 0.0165)); wall = S.cut(0.006, wall, S.egg(Q, (0.052, -0.030, 0.090), (0.024, 0.030, 0.012)))
        beak = S.rod(Q, (-0.010, -0.018, 0.143), (0.046, -0.010, 0.1335), 0.0085, 0.0028); horn = S.rod(Q, (-0.058, -0.004, 0.138), (-0.0665, -0.012, 0.1575), 0.0060, 0.0026)
        left = S.join(0.014, S.egg(Q, (-0.056, 0.0, 0.074), (0.030, 0.036, 0.046), (0, 30, 0)), S.egg(Q, (-0.078, -0.004, 0.047), (0.046, 0.044, 0.034), (0, 26, 0)), S.egg(Q, (-0.116, 0.004, 0.036), (0.027, 0.028, 0.015), (0, 20, 12))); foot = S.egg(Q, (-0.010, 0.0, 0.040), (0.074, 0.050, 0.028)); right = S.join(0.010, S.egg(Q, (0.080, 0.004, 0.044), (0.044, 0.034, 0.027), (0, -12, 0)), S.egg(Q, (0.116, 0.008, 0.052), (0.024, 0.024, 0.028)), S.egg(Q, (0.046, -0.026, 0.042), (0.024, 0.022, 0.026)))
        meat = S.join(0.010, wall, beak, horn, left, foot, right) + torn; bone = np.minimum.reduce([S.path(Q, [(0.030, -0.040, 0.036), (0.060, -0.040, 0.058), (0.121, -0.030, 0.0985)], [0.0105, 0.0068, 0.0062]), S.ball(Q, (0.1235, -0.0325, 0.1030), 0.0086), S.ball(Q, (0.1265, -0.0235, 0.0985), 0.0080), S.rod(Q, (0.0, -0.032, 0.108), (0.0480, -0.030, 0.1255), 0.0024, 0.0016), S.rod(Q, (-0.004, -0.034, 0.100), (0.0400, -0.034, 0.1170), 0.0022, 0.0014), S.path(Q, [(-0.100, -0.046, 0.050), (-0.060, -0.054, 0.038), (-0.012, -0.060, 0.034)], [0.0080, 0.0085, 0.0095]), S.ball(Q, (-0.006, -0.0600, 0.0345), 0.0125)])
        return meat, bone + 0.0006 * f_
    k = sdf('bird', lambda P: np.maximum(S.join(0.0035, *parts(P)), 0.0235 - P[:, 2]), (-0.150, -0.080, 0.018), (0.146, 0.060, 0.166), painted('bird', texel=1.1), res=200, tris=2560); P0 = pts(k); N0 = normals(k); m_, b_ = parts(P0); x, y, z = P0.T; bone = ss(m_ - b_, -0.0008, 0.0016)
    fib = noise(np.c_[P0[:, 0] * 1.4, P0[:, 1], P0[:, 2] * 0.22], 0.0036, 21, 3); D0 = np.c_[P0[:, 0] * 0.80 + P0[:, 2] * 0.45, P0[:, 1], (P0[:, 2] - P0[:, 0] * 0.35) * 0.42]; lv = noise(D0, 0.0120, 22, 4) * 4.2 + noise(D0, 0.030, 34, 2) * 3.0; fl = np.floor(lv); fr = lv - fl; step = fl + ss(fr, 0.0, 0.22); lip = ss(fr, 0.30, 0.04); hue = np.random.default_rng(3).random(64)[(fl.astype(int) + 32) % 64]; puff(k, lambda P, K: (1 - bone) * (fib * 0.0010 + (step - lv) * 0.0021) + noise(P, 0.0025, 23, 2) * 0.0003)
    c = tint(n01(P0, 0.018, 24, 4) * 0.40 + fib * 0.22 + 0.26 * hue + 0.20, [(0.05, '#a87844'), (0.3, '#c99f68'), (0.55, '#ddbd8c'), (0.9, '#f0dcb6')]); c = mx(c, '#8a5427', lip * (0.25 + 0.5 * ss(noise(P0, 0.016, 35, 2), -0.2, 0.4))); c = mx(c, '#b8772f', ss(noise(P0 * (1, 1, 0.6), 0.017, 36, 4), 0.12, 0.45) * 0.55); c = mx(c, '#b9886a', ss(noise(P0, 0.022, 25, 2), 0.15, 0.5) * 0.35)
    edge = ss(z, 0.126, 0.146) * 1.15 + ss(x, 0.012, 0.050) * ss(z, 0.115, 0.095) * 1.0 + ss(x, -0.098, -0.126) * 0.9 + ss(z, 0.045, 0.028) * 0.35; sk = ss(noise(P0, 0.020, 26, 4) * 1.1 + edge - 0.62 + 0.25 * ss(-N0[:, 1], 0.2, -0.6), 0.0, 0.32) * (1 - bone); s_ = tint(n01(P0, 0.011, 27, 4) * 0.8 + 0.12, [(0.1, '#4f260c'), (0.38, '#8a4615'), (0.62, '#b56a26'), (0.9, '#d99a4c')]); c = mx(c, s_, sk); c = mx(c, '#2e1608', ss(noise(P0, 0.009, 28, 4) + edge * 0.25, 0.42, 0.62) * sk * 0.75)
    bc = tint(n01(P0, 0.012, 29, 4) * 0.8 + 0.1, [(0.1, '#a86f36'), (0.4, '#d2a467'), (0.75, '#ecd0a0'), (1, '#f6e5c4')]); bc = mx(bc, '#5a2c10', ss(x, 0.108, 0.124) * 0.65 * ss(noise(P0, 0.007, 30, 3), -0.35, 0.25)); bc = mx(bc, '#6b3512', ss(x, -0.022, -0.008) * (x < 0.02) * ss(z, 0.06, 0.045) * 0.6 * ss(noise(P0, 0.006, 31, 3), -0.3, 0.3)); c = mx(c, bc, bone); coat(k, c, 0.24 + 0.42 * sk + 0.14 * bone + 0.12 * ss(noise(P0, 0.02, 32, 2), 0, 0.5))


# ------------------------------------------------------------------ the washing-up
def smear(n, seed, spots_, cols=('#a5541a', '#c9782c', '#7a3a10')):
    """gravy and sauce, dragged about: spots_ = [(x, y, rx, ry, turn, how strong)] on a 1000 x 1000 plate"""
    return f'<defs><filter id="sm{n}" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="4" seed="{seed}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="150" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="2.5"/></filter></defs><g filter="url(#sm{n})">' + ''.join(f'<g transform="translate({x + 0} {y + 0}) rotate({a})" opacity="{o}"><ellipse rx="{rx}" ry="{ry}" fill="{cols[1]}" opacity=".6"/><ellipse rx="{rx * .7:.0f}" ry="{ry * .6:.0f}" fill="{cols[0]}" opacity=".8"/><ellipse cx="{rx * .3:.0f}" rx="{rx * .3:.0f}" ry="{ry * .3:.0f}" fill="{cols[2]}" opacity=".7"/></g>' for x, y, rx, ry, a, o in spots_) + '</g>'
def ringof(n, fn): return ''.join(f'<g transform="rotate({i * 360 / n:.2f} 500 500)">{fn(i)}</g>' for i in range(n))
@thing('washing-up', tex=512, tris=2300, ref='washing-up', view=(4, 13), cage=0.0022, unwrap=62)
def washingup():
    R0 = 26; white = mat('china', make=lambda n: dict(col=n.mix('#ebe8e1', '#d9cfc0', n.mul(n.map(n.noise(0.02, 4), 0.5, 0.75), 0.6)), gloss=0.86), texel=0.75)
    flower = lambda k: f'<g transform="translate(500 {k})">' + ''.join(f'<g transform="rotate({a})"><path d="M0 -4 V-34 M0 -16 L-9 -27 M0 -16 L9 -27" stroke="#2c3f7d" stroke-width="7" stroke-linecap="round"/></g>' for a in range(0, 360, 60)) + '<circle r="8" fill="#2c3f7d"/></g>'
    ART = {'p1': '<circle cx="500" cy="500" r="500" fill="#f0eeea"/><defs><pattern id="gc" width="76" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(38) skewX(12)"><rect width="76" height="76" fill="#e9ebf2"/><rect width="50" height="50" fill="#26357c"/><rect x="50" width="26" height="50" fill="#7685bb"/><rect y="50" width="50" height="26" fill="#7685bb"/></pattern></defs><circle cx="500" cy="500" r="405" fill="none" stroke="url(#gc)" stroke-width="140"/><circle cx="500" cy="500" r="478" fill="none" stroke="#26357c" stroke-width="5"/>' + smear(1, 3, [(640, 800, 90, 40, 20, .8), (300, 760, 60, 30, 60, .7)]),
           'p2': '<circle cx="500" cy="500" r="500" fill="#eeece8"/><circle cx="500" cy="500" r="440" fill="none" stroke="#5f80c4" stroke-width="104"/><circle cx="500" cy="500" r="380" fill="none" stroke="#33498f" stroke-width="8"/><circle cx="500" cy="500" r="494" fill="none" stroke="#33498f" stroke-width="9"/>' + smear(2, 9, [(420, 850, 210, 66, 8, 1), (760, 790, 150, 56, -40, 1), (180, 660, 100, 44, 60, .9)]),
           'p3': '<circle cx="500" cy="500" r="500" fill="#f1ece0"/><circle cx="500" cy="500" r="488" fill="none" stroke="#4c69ad" stroke-width="12"/><circle cx="500" cy="500" r="400" fill="none" stroke="#6f8ac4" stroke-width="7"/>' + smear(3, 5, [(700, 830, 200, 66, -24, 1), (330, 850, 170, 56, 20, 1), (880, 560, 90, 46, 80, 1)]),
           'p4': '<circle cx="500" cy="500" r="500" fill="#f4f2ed"/><circle cx="500" cy="500" r="490" fill="none" stroke="#c9cddb" stroke-width="10"/>' + ringof(11, lambda i: flower(72)) + smear(4, 12, [(800, 760, 170, 56, -46, 1), (240, 830, 130, 40, 36, 1), (880, 480, 100, 44, 80, 1), (520, 930, 110, 30, 0, .9)]),
           'p5': '<circle cx="500" cy="500" r="500" fill="#f5f4f1"/><circle cx="500" cy="500" r="488" fill="none" stroke="#3f63b4" stroke-width="17"/><circle cx="500" cy="500" r="352" fill="none" stroke="#4e72bd" stroke-width="16"/><circle cx="500" cy="500" r="332" fill="none" stroke="#9fb6e2" stroke-width="7"/>' + ringof(9, lambda i: '<path d="M380 108 C430 54 470 120 500 78 C530 40 585 60 610 112 M500 78 C496 110 520 130 545 122 M420 88 C424 116 400 130 384 126" fill="none" stroke="#6f93d6" stroke-width="13" stroke-linecap="round"/><ellipse cx="470" cy="118" rx="16" ry="9" fill="#8fb0e6" transform="rotate(30 470 118)"/><ellipse cx="575" cy="78" rx="16" ry="9" fill="#8fb0e6"/>') + smear(5, 21, [(330, 800, 170, 60, 24, 1), (180, 600, 120, 46, 70, 1), (720, 800, 150, 60, -30, 1), (60, 500, 50, 22, 60, 1), (860, 620, 80, 36, 60, .9)], ('#c65a16', '#dd8a3a', '#99400f'))}
    def plate(id, R, rf, H, at, tilt=(0, 0, 0), well=False, deep=0.55):
        M = mat(id, make=lambda n: dict(col=n.img(svg('wash_' + id, 1000, 1000, ART[id]))[0], gloss=0.84), texel=1.0); t = 0.0028; k = R * 0.76; zk = H * deep
        und = curve([(rf, 0.0014), (rf * 1.12, H * 0.10), (k, zk), (R * 0.97, H - 0.0004)], 6) + [(R, H + 0.0004)]; hi_u = [(rf * 0.86, 0.0010), (rf * 0.90, 0), (rf * 0.98, 0)] + und; hi_t = [(R, H + 0.0004), (R + 0.0002, H + 0.0014), (R - 0.0008, H + 0.0024)] + curve([(R * 0.97, H + 0.0022), (k, zk + t), (rf * 1.16, H * 0.10 + t), (rf * 0.9, t + 0.0006), (0, t + 0.0004)], 6)
        lo_u = [(rf * 0.95, 0), (k, zk - 0.0003), (R, H + 0.0004)]; lo_t = [(R, H + 0.0004), (R - 0.0004, H + 0.0025), (k, zk + t)] + ([(rf * 1.05, t + 0.0010), (0, t + 0.0006)] if well else [(R * 0.60, zk * 0.62 + t)])
        for nm, hi, lo, m in (('u', hi_u, lo_u, white), ('t', hi_t, lo_t, M)):
            o = lathe(id + nm, hi, m, 128, None); l = lathe(id + nm + '_lo', lo, m, R0, None); LOW.pop(l.name, None); light(o, l)
            for q in (o, l):
                P = pts(q); vi = np.empty(len(q.data.loops), 'i4'); q.data.loops.foreach_get('vertex_index', vi); q.data.uv_layers['src'].data.foreach_set('uv', (P[vi][:, :2] / R / 2 + 0.5).astype('f').ravel())
            place(o, at, tilt)
    plate('p1', 0.120, 0.070, 0.0170, (0, 0, 0), (0, 0, 10)); plate('p2', 0.110, 0.056, 0.0300, (-0.002, 0.004, 0.0060), (0, 1, 0)); plate('p3', 0.0975, 0.055, 0.0220, (0.001, 0.0, 0.0285), (0, -1.5, 40)); plate('p4', 0.1050, 0.056, 0.0230, (0.007, 0.006, 0.0470), (-3, -7.5, 0)); plate('p5', 0.1085, 0.055, 0.0330, (-0.006, 0.0, 0.0640), (0.5, 2.5, 20), True)
    # two bowls, olive and speckled outside, white in
    def olive(n): a = n.noise(0.0022, 4, 0.75); b = n.noise(0.018, 3); return dict(col=n.mix(n.ramp(n.add(n.mul(a, 0.7), n.mul(b, 0.3)), [(0.34, '#3f3514'), (0.45, '#756525'), (0.62, '#947f33'), (0.78, '#ad9a50')]), '#a34f1a', n.mul(n.map(n.noise(0.016, 4, at=n.scale(n.obj(), (1, 1, 0.45))), 0.66, 0.72), 0.7)), gloss=0.42, bump=n.bump(a, 0.0004))
    OL = mat('olive', make=olive); INS = mat('ins', make=lambda n: dict(col=n.mix(n.mix('#f3eeea', '#e2d6d0', n.noise(0.03, 3)), '#cf6a24', n.mul(n.map(n.noise(0.010, 5, 0.65), 0.56, 0.66), n.map(n.noise(0.045, 2), 0.44, 0.56))), gloss=0.82)); LIP = mat('lip', '#4a3a1c', 0.5)
    def bowl(id, at, tilt):
        G = []
        for nm, hi, lo, m in (('o', [(0, 0), (0.0235, 0), (0.0250, 0.0012)] + curve([(0.0300, 0.0045), (0.0430, 0.0170), (0.0510, 0.0340), (0.0530, 0.0500)], 5), [(0.0235, 0), (0.0425, 0.0155), (0.0508, 0.0325), (0.0530, 0.0500)], OL), ('l', [(0.0530, 0.0500), (0.0527, 0.0508), (0.0515, 0.0510), (0.0505, 0.0503)], [(0.0530, 0.0500), (0.0505, 0.0508)], LIP), ('i', curve([(0.0505, 0.0503), (0.0482, 0.0340), (0.0400, 0.0185), (0.0250, 0.0070), (0.0, 0.0050)], 5), [(0.0505, 0.0508), (0.0480, 0.0335), (0.0385, 0.0165), (0.0, 0.0050)], INS)):
            o = lathe(id + nm, hi, m, 128, None); l = lathe(id + nm + '_lo', lo, m, 22, None); LOW.pop(l.name, None); light(o, l); place(o, at, tilt)
    bowl('b1', (-0.004, 0.0, 0.0690), (0, 2, 0)); bowl('b2', (-0.0135, 0.004, 0.0905), (14, 25, 0))
    # knives and forks, black handles with three rivets
    blk = mat('handle', make=lambda n: dict(col=n.mix('#17171a', '#2b2a2c', n.noise(0.004, 4, at=n.scale(n.obj(), (0.2, 1, 1)))), gloss=0.5)); st = mat('steel', '#c5c8cb', 0.8, True)
    def fork(id, end, to, kind):
        """its handle's end at `end`, pointing at `to`"""
        a, b = Vector(end), Vector(to); d = b - a; yaw = math.degrees(math.atan2(d.y, d.x)); pit = -math.degrees(math.asin(d.z / d.length)); G = []
        def rod(nm, xs, ry, rz, m, lo=7, seg=24, lon=1): o = tube(id + nm, [(x, 0, 0) for x in xs], ry, m, seg, lo, 4, lon, flat=rz); G.append(o)
        rod('cap', [0, 0.0015, 0.006, 0.013], [0.0030, 0.0056, 0.0066, 0.0067], 0.66, st, lon=1); rod('han', [0.013, 0.035, 0.060, 0.088], [0.0067, 0.0070, 0.0064, 0.0056], 0.66, blk); rod('bol', [0.088, 0.096, 0.104], [0.0058, 0.0052, 0.0036], 0.66, st, lon=1)
        for i in range(3): o = cyl(id + 'riv%d' % i, 0.0019, 0.0019, 0.0006, st, (0.028 + i * 0.020, 0, 0.0043), seg=20, lo=6); onto(o); G.append(o)
        if kind == 'knife': o = slab(id + 'bl', [(0.100, -0.0040), (0.185, -0.0085), (0.200, -0.0060), (0.204, 0.0010), (0.198, 0.0060), (0.100, 0.0042)], 0.0014, st, bevel=0.0003, seg=2, lo=0); place(o, rot=(-90, 0, 0)); G.append(o)
        else:
            rod('nk', [0.104, 0.125, 0.140], [0.0036, 0.0028, 0.0030], 0.8, st, lo=5); T_ = [(0.138, -0.0030), (0.147, -0.0095), (0.190, -0.0105), (0.190, -0.0082), (0.160, -0.0066), (0.160, -0.0048), (0.191, -0.0046), (0.191, -0.0020), (0.160, -0.0016), (0.160, 0.0016), (0.191, 0.0020), (0.191, 0.0046), (0.160, 0.0048), (0.160, 0.0066), (0.190, 0.0082), (0.190, 0.0105), (0.147, 0.0095), (0.138, 0.0030)]; o = slab(id + 'ti', T_, 0.0016, st, bevel=0.0003, seg=2, lo=0); place(o, rot=(-90, 0, 0)); warp(o, lambda P: np.c_[P[:, :2], P[:, 2] + ss(P[:, 0], 0.140, 0.16) * -0.003 + ss(P[:, 0], 0.165, 0.19) * 0.004]); G.append(o)
        for o in G: place(o, tuple(a), (0, pit, yaw))
    fork('f1', (-0.062, -0.1040, 0.0195), (0.120, -0.0480, 0.0225), 'fork'); fork('k1', (-0.052, -0.1140, 0.0200), (0.120, -0.0620, 0.0245), 'knife')
    fork('k2', (0.137, -0.0430, 0.0520), (-0.030, -0.0800, 0.0535), 'knife'); fork('f2', (0.120, -0.0560, 0.0580), (-0.040, -0.0760, 0.0560), 'fork'); fork('f3', (0.100, -0.0700, 0.0640), (-0.050, -0.0500, 0.0560), 'knife'); fork('f4', (0.128, 0.0420, 0.0800), (-0.020, 0.0100, 0.0690), 'knife')


# ------------------------------------------------------------------ Karen's rubber gloves
@thing('gloves', tex=384, tris=2300, ref='gloves', view=(0, 38), cage=0.004, unwrap=75, ao=0.7)
def gloves():
    PT = painted('rubber'); by = lambda x, a, b: np.interp(x, a, b)
    def hand(P, v):
        x, y, z = P.T; w = by(x, [-0.05, -0.02, 0.01, 0.08, 0.146], [0.043, 0.0405, 0.0400, 0.0450, 0.0520]); t = by(x, [-0.05, -0.01, 0.04, 0.10, 0.146], [0.0165, 0.0135, 0.0120, 0.0100, 0.0085]); q = np.stack([y / w, z / t], 1); k0 = (np.abs(q[:, 0]) ** 2.4 + np.abs(q[:, 1]) ** 2.4) ** (1 / 2.4); k1 = np.hypot(y / w ** 2, z / t ** 2); arm = k0 * (k0 - 1) / np.maximum(k1, 1e-6); arm = np.clip(arm, -0.02, 0.2); zz = np.abs(np.mod(y / 0.0072 + 0.5, 1) - 0.5) * 2; hem = 0.1450 - 0.0030 * zz; arm = np.maximum(arm, x - hem); arm = np.maximum(arm, -0.045 - x); hole = np.maximum((k0 * 1.0 - 1) * t + 0.0024, 0.095 - x); arm = np.maximum(arm, -hole)
        palm = S.egg(P, (-0.054, 0.0, 0.0005), (0.046, 0.0445, 0.0170)); Q = P * (1, 1, 1.12)
        F = [(0.0315, -0.150, 0.037, 0.003), (0.0110, -0.1585, 0.0125, 0.005), (-0.0110, -0.1535, -0.0140, 0.002), (-0.0305, -0.1345, -0.0390, -0.002)]; fs = [S.path(Q, [(-0.060, a, 0), (-0.100, (a + c) / 2, 0.004 + v * 0.002), (b, c, d)], [0.0115, 0.0108, 0.0088]) for a, b, c, d in F]; th = S.path(Q, [(-0.022, 0.026, 0.002), (-0.052, 0.054, 0.006), (-0.080, 0.0640, 0.006), (-0.106, 0.0600, 0.001)], [0.0150, 0.0135, 0.0118, 0.0095]); return S.join(0.004, S.join(0.012, arm, palm, th), *[S.join(0.0045, *fs)]) if False else S.join(0.0045, S.join(0.012, arm, palm, th), np.minimum.reduce(fs))
    def one(name, flipy, yaw, at, lift, seed, v):
        k = sdf(name, lambda P: hand(P, v), (-0.172, -0.062, -0.024), (0.150, 0.080, 0.026), PT, res=270, tris=1080); P0 = pts(k); x, y, z = P0.T; inside = ss((np.abs(y) / by(x, [0.08, 0.146], [0.0450, 0.0520])) ** 2.4 + (np.abs(z) / by(x, [0.08, 0.146], [0.0107, 0.0085])) ** 2.4, 0.80, 0.62) * ss(x, 0.090, 0.098)
        # how it creases: across the wrist and the palm, in towards the thumb; a few long dents down the arm
        cr = lambda x0, y0, a, L, wd: np.exp(-(((x - x0) * -math.sin(a) + (y - y0) * math.cos(a)) / wd) ** 2) * ss(np.abs((x - x0) * math.cos(a) + (y - y0) * math.sin(a)), L, L * 0.3); up = ss(z, -0.004, 0.006); g = np.random.default_rng(seed); dents = 0
        for x0, y0, a, L, wd, dp in ((-0.040, 0.010, 1.9, 0.036, 0.0036, 0.0045), (-0.060, -0.008, 1.2, 0.030, 0.0030, 0.0038), (-0.020, 0.020, 2.5, 0.030, 0.0034, 0.0042), (-0.074, 0.014, 0.4, 0.026, 0.0028, 0.0034), (-0.012, -0.016, 1.5, 0.030, 0.0045, 0.0030), (0.020, 0.0, 1.35, 0.036, 0.0060, 0.0020), (-0.085, -0.018, 2.0, 0.020, 0.0026, 0.0028), (0.060, 0.012, 0.15, 0.050, 0.0060, 0.0010)): dents = dents + cr(x0 + g.uniform(-.004, .004), y0 + g.uniform(-.004, .004), a + g.uniform(-.2, .2), L, wd) * dp
        soft = noise(P0 * (0.5, 1, 1), 0.022, seed, 3) * 0.0024 * (0.30 + 0.70 * ss(x, 0.110, 0.075)) * ss(x, -0.12, -0.085); puff(k, lambda P, K: (soft - dents * up) * (1 - inside) + noise(P, 0.0014, seed + 1, 2) * 0.00012)
        c = tint(n01(P0, 0.03, seed + 2, 2) * 0.35 + 0.5 - dents * up * 62 + soft * 60, [(0.0, '#dca804'), (0.3, '#eec008'), (0.55, '#f8d110'), (1, '#ffe338')]); c = mx(c, '#a87a02', inside * 0.8); c = mx(c, '#ffe85a', ss(x, 0.1385, 0.1405) * (1 - inside) * 0.35); coat(k, c, 0.44 - 0.2 * inside)
        P = pts(k); P[:, 2] = np.where(P[:, 2] < -0.006, -0.006 + (P[:, 2] + 0.006) * 0.35, P[:, 2])      # (it lies flat on the side)
        if flipy: P[:, 1] *= -1; k.data.flip_normals()
        P[:, 2] += lift(P[:, 0], P[:, 1]); a = math.radians(yaw); P[:, :2] = P[:, :2] @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]); P = P + at; setpts(k, P); return k
    b = one('under', True, -15, (-0.022, 0.018, 0.0095), lambda x, y: 0 * x, 4, 0); one('over', True, 17, (0.014, -0.012, 0.0095), lambda x, y: 0.0215 * ss(x + 0.25 * y, -0.075, -0.012) * (1 - 0.72 * ss(x, 0.045, 0.145)), 8, 1)
    for q in ('under', 'over'): place(bpy.data.objects[q], scale=0.93)


# ------------------------------------------------------------------ the bin bag
@thing('bin-bag', tex=512, tris=1500, ref='bin-bag', view=(0, 8), cage=0.020, ao=0.5, unwrap=75)
def binbag():
    PT = painted('sack'); K = np.array(curve([(0.0, 0.004), (0.120, 0.004), (0.176, 0.002), (0.1960, 0.018), (0.1955, 0.055), (0.186, 0.110), (0.1745, 0.185), (0.1680, 0.260), (0.1610, 0.325), (0.1420, 0.372), (0.1020, 0.402), (0.0560, 0.420), (0.0230, 0.432), (0.0165, 0.442)], 10)); L = np.r_[0, np.cumsum(np.hypot(*np.diff(K, axis=0).T))]; L /= L[-1]
    def field(U, V, fine):
        a = U * TAU; r = np.interp(V, L, K[:, 0]); z = np.interp(V, L, K[:, 1]); q = np.stack([np.sin(a) * r, -np.cos(a) * r, z], -1).reshape(-1, 3); sh = a.shape; N_ = lambda s, sd, k=(1, 1, 1), oc=2: noise(q * k, s, sd, oc).reshape(sh); up = ss(z, 0.29, 0.415); low = ss(z, 0.17, 0.03)
        big = N_(0.13, 3) * 0.016; wa = N_(0.09, 4); mid = (np.abs(N_(0.120, 5, (1, 1, 0.8), 1)) * 2 - 0.5) * 0.0120; slump = (np.abs(N_(0.060, 6, (0.5, 0.5, 1.6))) * 2.2 - 0.5) * 0.0130 * low; pl = np.abs(np.sin(a * 6.5 + wa * 3.2)) ** 0.7; pleat = (pl - 0.6) * 0.020 * up * ss(r, 0.012, 0.07) + (pl - 0.6) * 0.004 * up; tail = 0.044 * np.exp(-np.abs((np.mod(a - 1.45 + math.pi, TAU) - math.pi) / 0.20) ** 3 - np.abs((z - 0.036) / 0.030) ** 3); h = (big + mid) * ss(r, 0.02, 0.12) + slump + pleat + tail * (1 + 0.6 * wa); e = 0
        if fine: s1 = N_(0.050, 7, (1, 1, 0.55), 2); s2 = N_(0.020, 8, (0.6, 0.6, 1.5), 2); s3 = N_(0.026, 9, (1.5, 1.5, 0.45), 2); pa = ss(N_(0.11, 10), -0.05, 0.35); pb = ss(N_(0.10, 12), 0.0, 0.35); e = (np.abs(s1) * 2 - 0.4) * 0.0042 + (np.abs(s2) * 2 - 0.4) * 0.0024 * np.maximum(pa, low * 0.7) + (np.abs(s3) * 2 - 0.4) * 0.0026 * np.maximum(pb, up * 0.7); h = h + e * ss(r, 0.01, 0.06)
        out = ss(z, 0.0, 0.012); r2 = np.maximum(r + h * np.where(V < 0.30, out, 1), 0.004 * (V > 0.02)); tilt = ss(z, 0.30, 0.44); return np.sin(a) * r2 * 1.03 + 0.012 * tilt, -np.cos(a) * r2 * 0.90, np.maximum(z + (h * 0.5) * up * ss(r, 0.03, 0.08), 0.0) + (0 if fine else 0)
    hi, lo = (720, 520), (30, 17); o = grid('sack', lambda U, V: field(U, V, True), *hi, PT, wrap=True, smooth=180); vl = L[[19, 26, 32, 38, 44, 51, 58, 65, 72, 79, 85, 91, 97, 103, 110, 119, 130]]; l = grid('sack_lo', lambda U, V: field(U, np.interp(V, np.linspace(0, 1, len(vl)), vl), False), 30, len(vl) - 1, PT, wrap=True, smooth=180); light(o, l)
    def black(o, seed):
        P = pts(o); f1 = noise(P * (1, 1, 0.55), 0.050, 7, 2); f2 = noise(P * (1, 1, 0.7), 0.050, seed + 2, 3); f3 = noise(P * (0.6, 0.6, 1.5), 0.020, 8, 2); cr = np.maximum(ss(np.abs(f1), 0.020, 0.0), ss(np.abs(f3), 0.03, 0.0) * 0.5); c = tint(n01(P, 0.05, seed, 3) * 0.6 + 0.2, [(0, '#08080a'), (0.6, '#0f0f12'), (1, '#17171a')]); c = mx(c, '#2c2d32', cr * 0.5); coat(o, c, np.clip(0.70 + 0.22 * np.sign(f2 + 0.05) * ss(np.abs(f2 + 0.05), 0.0, 0.03) + 0.05 * f3 - 0.25 * cr, 0.2, 0.96))
    black(o, 40)
    # its neck, tied in a knot, and the two ears of it: gathered up, crumpled, their edges ragged
    k = sdf('knot', lambda P: S.join(0.006, S.egg(P, (0.012, 0, 0.4500), (0.0250, 0.0215, 0.0135), (8, 14, 0)), S.rod(P, (0.012, 0, 0.426), (0.012, 0, 0.449), 0.0195, 0.016)) + (np.abs(noise(P, 0.018, 52, 2)) * 2 - 0.5) * 0.0032, (-0.022, -0.030, 0.420), (0.046, 0.030, 0.472), PT, res=80, tris=90); black(k, 60)
    for i, (dx, dz, ln, wd, sd) in enumerate(((-0.62, 0.90, 0.072, 0.040, 3), (0.80, 0.62, 0.068, 0.038, 9))):
        d = np.array([dx, 0, dz]) / math.hypot(dx, dz); q = np.array([d[2], 0, -d[0]])
        def ear(U, V, fine, d=d, q=q, ln=ln, wd=wd, sd=sd):
            a = U * TAU; P = np.stack([np.cos(a) * 0.02, np.sin(a) * 0.02, V * 0.05], -1).reshape(-1, 3); n1 = noise(P, 0.016, sd, 2).reshape(a.shape); n2 = noise(P, 0.0075, sd + 1, 2).reshape(a.shape); g = np.interp(V, [0, 0.25, 0.6, 0.85, 1], [0.30, 0.55, 1.0, 1.05, 0.86]); pl = 1 + (np.abs(np.sin(a * 4 + n1 * 2.4 + sd)) - 0.6) * 0.42 * ss(V, 0, 0.3) + n1 * 0.35 * V + (n2 * 0.16 if fine else 0); r1, r2 = wd * g * pl, wd * 0.52 * np.interp(V, [0, 0.4, 1], [0.7, 0.9, 1.0]) * pl; s_ = ln * (V * (1 + n1 * 0.30 + 0.16 * np.cos(a * 2 + sd)) ); x0 = np.array([0.012, 0, 0.450]); return tuple(x0[j] + d[j] * s_ + q[j] * np.cos(a) * r1 + (np.sin(a) * r2 + 0.006 * np.sin(V * 3 + sd) if j == 1 else 0) for j in range(3))
        o = grid('ear%d' % i, lambda U, V: ear(U, V, True), 260, 110, PT, wrap=True, smooth=180); l = grid('ear%d_lo' % i, lambda U, V: ear(U, V, False), 20, 4, PT, wrap=True, smooth=180); light(o, l); black(o, 70 + i)


# ------------------------------------------------------------------ a cracker that's been pulled
def setuv(o, fn):
    """the picture's (u, v) worked out from where each point is: fn(P n x 3) -> u, v (each face kept in one piece where u goes round)"""
    P = pts(o); vi = np.empty(len(o.data.loops), 'i4'); o.data.loops.foreach_get('vertex_index', vi); u, v = fn(P[vi]); tot = np.empty(len(o.data.polygons), 'i4'); st = tot.copy(); o.data.polygons.foreach_get('loop_total', tot); o.data.polygons.foreach_get('loop_start', st); first = np.repeat(u[st], tot); u = u - np.round(u - first); o.data.uv_layers['src'].data.foreach_set('uv', np.stack([u, v], 1).astype('f').ravel()); return o
def foil(name, make, texel=1.0):
    """a material that's metal only in places: make(n) -> dict(col, gloss, bump, metal=a socket 0..1)"""
    g = {}
    def mk(n): d = make(n); g.update(d); g['n'] = n; return dict(col=d['col'], bump=d.get('bump'), gloss=n.add(d['gloss'], n.mul(n.math('GREATER_THAN', d['metal'], 0.5), 1.2222)))
    old = bpy.data.materials.get(name)
    if old: return old
    m = mat(name, make=mk, texel=texel); n = g['n']; b = next(k for k in m.node_tree.nodes if k.type == 'BSDF_PRINCIPLED'); n.l.new(n.math('SUBTRACT', 1.0, g['gloss'] * 0.9), b.inputs['Roughness']); n.l.new(g['metal'], b.inputs['Metallic']); return m
@thing('cracker-pulled', tex=384, tris=1100, ref='cracker-pulled', view=(0, 38), cage=0.0011, unwrap=66)
def crackerpulled():
    g = np.random.default_rng(8); leaf = '<path d="M0 -92 C10 -78 16 -72 30 -70 C24 -56 26 -46 46 -34 C32 -24 30 -12 48 6 C30 12 26 24 36 44 C20 44 10 56 4 84 L-4 84 C-8 56 -20 44 -36 46 C-26 26 -30 14 -46 8 C-30 -10 -32 -22 -46 -32 C-26 -44 -24 -56 -30 -70 C-16 -72 -10 -78 0 -92Z" fill="#c59a4e"/><path d="M0 -70 V80" stroke="#8d6428" stroke-width="4"/>'
    L = ''.join(f'<g transform="translate({x} {y}) rotate({a}) scale({k})">{leaf}</g>' for x, y, a, k in [(110, 120, 40, .95), (300, 80, -60, .8), (250, 260, 150, .95), (480, 180, 20, 1), (680, 110, 100, .9), (880, 230, -30, 1), (640, 330, 200, .9), (90, 420, -80, .9), (380, 470, 60, .95), (800, 460, 140, .95), (560, 600, -20, .95), (170, 640, 25, .9), (960, 610, 70, .85), (330, 760, 170, .95), (740, 740, -50, .95), (90, 880, 110, .9), (520, 880, 40, .95), (900, 900, 10, .95), (290, 1010, -30, .9), (700, 1040, 130, .95), (480, 1130, 80, .85), (60, 1110, 20, .85), (930, 1120, 200, .85)] for x in ((x, x - 1000) if x > 880 else (x, x + 1000) if x < 110 else (x,)))
    vine = ''.join(f'<g transform="translate({x} {y}) rotate({a}) scale({k})"><path d="M0 0 C40 -60 120 -60 130 0 C136 44 80 56 72 22 C68 4 92 -4 98 10 M0 0 C-30 40 -90 60 -120 10 C-134 -26 -92 -44 -80 -16 M20 -24 C10 -70 -30 -90 -60 -80"/></g>' for x, y, a, k in [(200, 170, 20, 1), (560, 60, 80, .9), (760, 300, 200, 1), (450, 330, 140, .9), (200, 540, -40, 1), (680, 560, 30, 1), (450, 720, 220, 1), (870, 780, 110, .9), (200, 880, 60, 1), (620, 930, -30, 1), (850, 1050, 60, .9), (380, 1080, 180, .9), (930, 380, 30, .8)])
    art = svg('crackerp', 1000, 1200, f'<rect width="1000" height="1200" fill="#c60d17"/><g fill="none" stroke="#c9993f" stroke-width="5.5">{vine}</g>{L}')
    def paper(n):
        c = n.img(art, None, 'REPEAT')[0]; q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], c); m = n.map(q.outputs[1], 0.10, 0.20); w = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.noise(0.012, 3), 0.5)), 0, 0.06, 1, 0); return dict(col=n.mix(c, '#8f0a12', n.mul(n.map(n.noise(0.03, 2), 0.45, 0.7), n.mul(n.math('SUBTRACT', 1.0, m), 0.5))), gloss=0.74, metal=m, bump=n.bump(w, 0.00022))
    RP = foil('paper', paper, 1.2); card = mat('card', make=lambda n: dict(col=n.ramp(n.noise(0.004, 4), [(0.3, '#7d6a48'), (0.7, '#a8936a')]), gloss=0.2), texel=0.6); back = mat('back', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#d8cfc2'), (0.7, '#efe9de')]), gloss=0.15), texel=0.5); gold = mat('gold', make=lambda n: dict(col=n.mix('#e0b04c', '#b9801f', n.noise(0.004, 2)), gloss=0.8), metal=True, texel=0.6)
    XK = np.array([0.1450, 0.0780, 0.0745, 0.0700, 0.0668, 0.0636, 0.0596, 0.0565, 0.0]); RK = np.array([0.0200, 0.0200, 0.0188, 0.0110, 0.0074, 0.0108, 0.0164, 0.0178, 0.0184]); nt = 16
    for s in (-1, 1):
        J = g.uniform(0, 1, nt // 2); dy = g.uniform(-0.2, 0.2, nt)
        def ends(a):      # how far the torn edge reaches at each angle: teeth
            q = np.mod(a / TAU, 1) * nt; e = np.array([0.0170 + 0.0085 * J[i // 2] if i % 2 == 0 else 0.0345 + 0.0035 * J[(i // 2 + 3) % (nt // 2)] for i in range(nt)]); return np.interp(q, np.arange(nt + 1), np.r_[e, e[:1]])
        def tubefn(dr, i0=0, i1=8, s=s):
            def f(U, V, hi=True):
                a = U * TAU; k = i0 + V * (i1 - i0); X = np.where(k > 7, XK[7] + (ends(a) - XK[7]) * (k - 7), np.interp(k, np.arange(9), XK)); r = np.interp(k, np.arange(9), RK) - dr; m = np.exp(-((X - XK[4]) / 0.0075) ** 2); big = U.shape[1] > 40
                r = r * (1 + m * 0.26 * (np.abs(np.sin(a * 5 + s)) - 0.5)) if big else r
                t = np.clip((k - 7), 0, 1) ** 2; r = r + t * 0.0016 * np.sin(a * 3 + s); return s * X, np.sin(a) * r, -np.cos(a) * r
            return f
        fo = tubefn(0.0); kv = lambda n_: None
        o = grid('p%d' % s, fo, 320, 288, RP, wrap=True, smooth=180); l = grid('p%d_lo' % s, fo, nt, 8, RP, wrap=True, smooth=60); light(o, l); G = [o]
        for q in (o, l): setuv(q, lambda P: (np.arctan2(P[:, 1], -P[:, 2]) / TAU + 0.5 + 0.13 * s, np.abs(P[:, 0]) / 0.151))
        fi = tubefn(0.0010, 6.6, 8); o2 = grid('in%d' % s, fi, 160, 40, card, wrap=True, smooth=180); l2 = grid('in%d_lo' % s, fi, nt, 1, card, wrap=True, smooth=60); light(o2, l2); G.append(o2); f3 = tubefn(0.0010, 0, 0.45); o3 = grid('end%d' % s, f3, 96, 8, back, wrap=True, smooth=180); l3 = grid('end%d_lo' % s, f3, nt, 1, back, wrap=True, smooth=60); light(o3, l3); G.append(o3)
        for q in (o, l) if s > 0 else (o2, l2, o3, l3): q.data.flip_normals()
        for nm, k_, r_, m_, d in (('stop', 0.1150, 0.0190, back, 1), ('stop2', 0.0590, 0.0160, card, -1)):
            V = [(s * k_, math.sin(i / 12 * TAU) * r_, -math.cos(i / 12 * TAU) * r_) for i in range(12)]; c = mesh(nm + str(s), V, [list(range(12))], m_, None); same(c); G.append(c)
            if c.data.polygons[0].normal.x * s * d < 0: c.data.flip_normals()
        # tied with gold ribbon
        G.append(torus('tie%d' % s, 0.0083, 0.0019, gold, (s * XK[4], 0, 0), (0, 90, 0), 48, 12, (10, 4)))
        for j, (a, ln, ph) in enumerate(((-0.6, 0.016, 0.3), (0.9, 0.019, 1.9))): P = [(s * XK[4], math.sin(a) * 0.0090, math.cos(a) * 0.0090), (s * (XK[4] + 0.003 * (1 - 2 * j)), math.sin(a) * 0.0150, math.cos(a) * 0.0145 + 0.002), (s * (XK[4] + 0.008 * (1 - 2 * j)), math.sin(a) * 0.0205, math.cos(a) * 0.0165), (s * (XK[4] + 0.0125 * (1 - 2 * j)), math.sin(a) * 0.0215, math.cos(a) * 0.0195)]; G.append(ribbon('tail%d%d' % (s, j), P, 0.0055, gold, (1, 0, 0.3), 10, 1, 0.0005))
        if s > 0:
            o = box('snap', (0.062, 0.0052, 0.0007), mat('snap', make=lambda n: (lambda x: dict(col=n.mix(n.ramp(n.noise(0.004, 3, at=n.scale(n.obj(), (0.2, 1, 1))), [(0.3, '#b58d4e'), (0.7, '#d6b577')]), '#4a3018', n.map(x, 0.05, 0.0, 0, 0.8)), gloss=0.2))(n.xyz(n.uv())[0]), texel=1.0), (0.0240, 0.001, -0.002), (0, 3, 4)); same(o); G.append(o)
        for o in G: place(o, (0, 0.007 * s, 0.0200), (0, 0, -6 if s < 0 else 5))


# ------------------------------------------------------------------ Jimmy's PS5 pad
def pad_art():
    """the top of it, seen from straight above: 1600 x 1060 (a hundred to a centimetre)"""
    X = lambda dx: 800 + dx * 1.8265; Y = lambda y: 530 + (y - 384) * 1.8265; pt = lambda L: ' '.join('%.0f,%.0f' % (X(a), Y(b)) for a, b in L); B = [(150, 282), (166, 296), (190, 322), (222, 370), (250, 420), (280, 480), (320, 560), (350, 620), (366, 690)]; blk = pt([(-a, b) for a, b in B[::-1]] + B + [(200, 720), (-200, 720)])
    pad_ = f'M{X(-172):.0f} {Y(92):.0f} L{X(-157):.0f} {Y(248):.0f} Q{X(-150):.0f} {Y(284):.0f} {X(-118):.0f} {Y(286):.0f} H{X(118):.0f} Q{X(150):.0f} {Y(284):.0f} {X(157):.0f} {Y(248):.0f} L{X(172):.0f} {Y(92):.0f} Z'; g = 'fill="none" stroke="#8d929c" stroke-width="4.5"'
    d = lambda a: f'<g transform="rotate({a})"><path d="M-40 -122 Q-44 -138 -26 -138 H26 Q44 -138 40 -122 L38 -76 Q34 -58 0 -28 Q-34 -58 -38 -76Z" fill="#dfe2e8" stroke="#a3a8b1" stroke-width="5"/><path d="M0 -112 L9 -97 H-9Z" fill="#a9aeb8"/></g>'
    btn = lambda dx, y, s: f'<g transform="translate({X(dx):.0f} {Y(y):.0f})"><circle r="54" fill="#dfe2e8" stroke="#a3a8b1" stroke-width="5"/><g {g}>{s}</g></g>'
    holes = ''.join(f'<circle cx="{X(-30 + i * 12 + (j % 2) * 6):.0f}" cy="{Y(313 + j * 8):.0f}" r="5" fill="#000"/>' for j in range(3) for i in range(6 - j % 2))
    strips = ''.join(f'<path d="M{X(k * 175):.0f} {Y(94):.0f} L{X(k * 161):.0f} {Y(236):.0f} Q{X(k * 156):.0f} {Y(272):.0f} {X(k * 140):.0f} {Y(284):.0f}" fill="none" stroke="#1b1d22" stroke-width="13"/><path d="M{X(k * 175):.0f} {Y(98):.0f} L{X(k * 162):.0f} {Y(232):.0f}" fill="none" stroke="#1f6df2" stroke-width="10" stroke-linecap="round"/>' for k in (-1, 1))
    ps = f'<g transform="translate(800 {Y(377):.0f}) scale(1.15)" fill="#3c3f47"><path d="M-9 -34 V30 L6 35 V-20 C6 -26 14 -24 14 -17 V4 C28 10 33 -2 31 -14 C29 -26 12 -29 -9 -34Z"/><path d="M-13 8 L-38 17 C-50 22 -44 32 -30 31 L-13 26 V18 L-26 22 C-34 23 -34 19 -27 17 L-13 13Z M10 12 L30 6 C46 4 50 14 38 19 L10 29 V20 L28 14 C32 11 26 10 20 12 L10 16Z"/></g>'
    return svg('ps5pad', 1600, 1060, f"""<rect width="1600" height="1060" fill="#e4e6ec"/><polygon points="{blk}" fill="#16171b" stroke="#0a0b0d" stroke-width="7"/><path d="{pad_}" fill="#e2e4ea" stroke="#33363d" stroke-width="5"/>{strips}
<g transform="translate({X(-272):.0f} {Y(259):.0f})">{d(0)}{d(90)}{d(180)}{d(270)}</g>{btn(272, 194, '<path d="M0 -27 L25 17 H-25Z"/>')}{btn(337, 259, '<circle r="25"/>')}{btn(272, 324, '<path d="M-21 -21 L21 21 M21 -21 L-21 21"/>')}{btn(208, 259, '<rect x="-21" y="-21" width="42" height="42"/>')}
{''.join(f'<rect x="{X(k * 205) - 20:.0f}" y="{Y(163) - 38:.0f}" width="40" height="76" rx="20" fill="#dfe2e8" stroke="#a0a5ae" stroke-width="5"/>' for k in (-1, 1))}
<circle cx="{X(-138):.0f}" cy="{Y(380):.0f}" r="118" fill="#101114" stroke="#26282e" stroke-width="6"/><circle cx="{X(138):.0f}" cy="{Y(380):.0f}" r="118" fill="#101114" stroke="#26282e" stroke-width="6"/>{holes}{ps}<rect x="{X(-20):.0f}" y="{Y(423):.0f}" width="73" height="13" rx="6" fill="#7d4a22"/><circle cx="800" cy="{Y(448):.0f}" r="5" fill="#5a5e68"/><rect x="{X(-14):.0f}" y="{Y(293):.0f}" width="51" height="6" rx="3" fill="#dfe8ff"/>""")
@thing('ps5-pad', tex=512, tris=2300, ref='ps5-pad', view=(0, 52), cage=0.0026, unwrap=66)
def ps5pad():
    from PIL import Image, ImageDraw
    H = [(0, 102), (120, 103), (175, 106), (235, 113), (300, 123), (332, 134), (352, 160), (386, 250), (415, 350), (432, 450), (438, 540), (431, 600), (411, 645), (382, 666), (352, 672), (322, 668), (306, 640), (289, 580), (265, 530), (240, 495), (212, 474), (172, 468), (90, 469), (0, 470)]; k = 0.16 / 876; O = np.array(curve([(a * k, (384 - b) * k) for a, b in H], 6)); O = np.concatenate([O, (O * (-1, 1))[::-1]])
    px = 0.00025; W2, D2 = 0.095, 0.068; im = Image.new('L', (int(2 * W2 / px), int(2 * D2 / px)), 0); ImageDraw.Draw(im).polygon([((x + W2) / px, (y + D2) / px) for x, y in O], fill=1); M = np.asarray(im) > 0; sd = gaussian_filter((distance_transform_edt(~M) - distance_transform_edt(M)) * px, 3); d2 = lambda x, y: map_coordinates(sd, [np.clip((y + D2) / px - 0.5, 0, M.shape[0] - 1), np.clip((x + W2) / px - 0.5, 0, M.shape[1] - 1)], order=1)
    # its top and its underside: the grips swell and drop towards you
    def zt(x, y): a = np.abs(x); grip = ss(a, 0.030, 0.060) * ss(y, 0.012, -0.045); return 0.0400 + 0.0010 * ss(y, 0.05, 0.0) - 0.0125 * grip - 0.0050 * ss(y, 0.022, 0.056) - 26 * np.clip(a - 0.028, 0, 1) ** 2 * 0.10 - 0.0030 * np.exp(-((a - 0.0252) / 0.012) ** 2 - ((y - 0.0007) / 0.012) ** 2) * 0
    def zb(x, y): a = np.abs(x); grip = ss(a, 0.026, 0.055) * ss(y, 0.034, -0.006); return 0.0135 - 0.0135 * grip + 0.0010 * ss(y, 0.0, 0.05)
    def body(P):
        x, y, z = P.T; t, b = zt(x, y), zb(x, y); h = (t - b) / 2; a = np.abs(x); r = np.minimum(h * 0.96, 0.0115 + 0.006 * ss(a, 0.03, 0.055) * ss(y, 0.012, -0.03)); q0, q1 = d2(x, y) + r, np.abs(z - (t + b) / 2) - h + r; return np.hypot(np.maximum(q0, 0), np.maximum(q1, 0)) + np.minimum(np.maximum(q0, q1), 0) - r
    A = mat('shell', make=lambda n: (lambda c: (lambda q: dict(col=c, gloss=n.map(q.outputs[0], 0.02, 0.5, 0.40, 0.32), bump=n.bump(n.add(n.mul(n.noise(0.0007, 2), 0.25), n.map(q.outputs[0], 0.05, 0.45)), 0.00035)))(n.new('ShaderNodeSeparateColor')) if False else dict(col=c, gloss=0.36, bump=n.bump(n.noise(0.0007, 2), 0.00004)))(n.img(pad_art())[0]), texel=1.15); top = lambda P: (np.clip(P[:, 0] / 0.16 + 0.5, 0, 1), np.clip(P[:, 1] / 0.106 + 0.5, 0, 1))
    o = sdf('body', body, (-0.086, -0.060, -0.004), (0.086, 0.060, 0.046), A, res=230, tris=1350, smooth=180); o.data.uv_layers.new(name='src') if 'src' not in o.data.uv_layers else None; setuv(o, top)
    # its touchpad, standing just proud; the buttons and the cross
    onto(_flat('touch', [(-0.0308, 0.0535), (-0.0284, 0.0255), (-0.0268, 0.0198), (-0.0215, 0.0185), (0.0215, 0.0185), (0.0268, 0.0198), (0.0284, 0.0255), (0.0308, 0.0535)], zt, 0.0008, A, top))
    for i, (dx, y) in enumerate(((272, 194), (337, 259), (272, 324), (208, 259))): x_, y_ = dx * k, (384 - y) * k; o = lathe('btn%d' % i, [(0.0054, -0.0010), (0.0054, 0.0011), (0.0049, 0.0017), (0.0030, 0.0021), (0, 0.0022)], A, 48, 10); b = LOW[o.name]; place(o, (x_, y_, float(zt(x_, y_)) + 0.0002), (0, 5, 0)); [setuv(q, top) for q in (o, b)]
    for i, (ax, ay) in enumerate(((0, 1), (1, 0), (0, -1), (-1, 0))):
        cx, cy = -272 * k, (384 - 259) * k; R = np.array([[ay, ax], [-ax, ay]]); L = [(R @ np.array(p) * 0.01 * 0.98 + (cx, cy)) for p in ((-0.36, 1.34), (0.36, 1.34), (0.40, 1.18), (0.36, 0.72), (0.0, 0.30), (-0.36, 0.72), (-0.40, 1.18))]; _flat('dp%d' % i, L[::-1], zt, 0.0018, A, top, lift=True)
    # the sticks
    rub = mat('rubber', make=lambda n: dict(col=n.mix('#16171a', '#232529', n.noise(0.003, 3)), gloss=0.22, bump=n.bump(n.noise(0.0005, 2), 0.00005))); knurl = mat('knurl', make=lambda n: dict(col='#1a1b1f', gloss=0.25, bump=n.bump(n.wave(1 / 60, 'X', at=n.uv()), 0.0005)))
    for s in (-1, 1):
        x_, y_ = s * 138 * k, (384 - 380) * k; z_ = float(zt(x_, y_)); G = [lathe('well%d' % s, [(0.0128, 0.0002), (0.0122, 0.0012), (0.0112, 0.0010), (0.0106, -0.0006)], flat('#202227', 0.45), 64, 16), lathe('dome%d' % s, [(0.0108, 0.0), (0.0098, 0.0030), (0.0072, 0.0058), (0.0050, 0.0070)], flat('#0e0f11', 0.4), 64, 12)]
        G += [lathe('cap%d' % s, [(0.0046, 0.0074), (0.0086, 0.0080), (0.0094, 0.0088)], rub, 64, 14), lathe('kn%d' % s, [(0.0094, 0.0088), (0.0096, 0.0098), (0.0095, 0.0112)], knurl, 96, 14), lathe('tp%d' % s, [(0.0095, 0.0112), (0.0088, 0.0124), (0.0076, 0.0122), (0.0066, 0.0108), (0.0, 0.0102)], rub, 64, 14)]
        for o in G: place(o, (x_, y_, z_))
        # the shoulder buttons and the triggers under them
        blk = mat('blk', make=lambda n: dict(col=n.mix('#131417', '#1c1d21', n.noise(0.01, 2)), gloss=0.42)); o = box('L1%d' % s, (0.0215, 0.0125, 0.0068), blk, (s * 0.0505, 0.0478, 0.0305), (-12, 0, -8 * s), r=0.0030, seg=5, lo=2)
        def trig(P, s=s): Q = P * (s, 1, 1); return S.join(0.004, S.egg(Q, (0.0520, 0.0440, 0.0165), (0.0125, 0.0120, 0.0085), (0, 0, -8)), S.egg(Q, (0.0520, 0.0500, 0.0080), (0.0115, 0.0085, 0.0082), (30, 0, -8)))
        sdf('L2%d' % s, trig, (min(s * 0.036, s * 0.068), 0.028, -0.002), (max(s * 0.036, s * 0.068), 0.062, 0.028), blk, res=50, tris=90)
def _flat(name, L, zt, h, m, top, lift=False):
    """a flat button lying on the pad's top: outline (x, y), h high, its rim rounded"""
    L = np.array(L, 'f8'); a = np.sum(L[:, 0] * np.roll(L[:, 1], -1) - np.roll(L[:, 0], -1) * L[:, 1]); L = L if a > 0 else L[::-1]; c = L.mean(0)
    def ring(Q, dz): return np.c_[Q, zt(Q[:, 0], Q[:, 1]) + dz]
    def make(sub, nm, steps):
        Q = np.array(curve([tuple(p) for p in np.r_[L, L[:1]]], sub))[:-1] if sub > 1 else L; n = len(Q); r = np.linalg.norm(Q - c, axis=1).min(); V = [ring(c + (Q - c) * k, z) for k, z in steps] + [ring(c[None], steps[-1][1] * 1.05)]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(steps) - 1) for i in range(n)] + [((len(steps) - 1) * n + i, (len(steps) - 1) * n + (i + 1) % n, len(steps) * n) for i in range(n)]; o = mesh(nm, np.concatenate(V), F, m, 50, np.zeros((sum(len(x) for x in F), 2))); return setuv(o, top)
    o = make(6, name, [(1.0, -0.0010), (1.0, h * 0.6), (0.97, h * 0.92), (0.90, h), (0.45, h)]); light(o, make(1, name + '_lo', [(1.0, -0.0006), (0.96, h)]) if lift else 'none'); return o


# ------------------------------------------------------------------ Jimmy's school lanyard
@thing('lanyard', tex=384, tris=1000, ref='lanyard', view=(0, 62), cage=0.0011, unwrap=60)
def lanyard():
    K = 1 / 2050; at = lambda x, y: np.array([(x - 265) * K, (278 - y) * K]); wd = 0.0130
    def web(n):
        u, v, _ = n.xyz(n.uv()); L = 0.92; x, y = n.mul(u, L), n.mul(v, wd); tw = n.math('SINE', n.mul(n.add(x, y), TAU / 0.0016)); tw2 = n.math('SINE', n.mul(n.math('SUBTRACT', x, y), TAU / 0.0016)); h = n.add(n.mul(tw, 0.35), n.add(0.5, n.mul(tw2, 0.15))); ed = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)), 0.40, 0.46); return dict(col=n.mix(n.ramp(n.add(n.mul(h, 0.6), n.mul(n.noise(0.004, 3), 0.4)), [(0.2, '#0f3168'), (0.5, '#1b4a92'), (0.85, '#2f66b5')]), '#123a78', n.mul(ed, 0.6)), gloss=0.22, bump=n.bump(h, 0.0004))
    W = mat('web', make=web, texel=0.9)
    R = [(349, 276, 4), (398, 220, 10), (452, 156, 26), (482, 104, 55), (472, 56, 72), (428, 30, 74), (370, 40, 74), (300, 82, 72), (210, 136, 72), (122, 186, 72), (66, 230, 72), (48, 272, 72), (62, 308, 72), (100, 321, 70), (148, 303, 68), (190, 262, 68), (236, 196, 68), (290, 126, 70), (350, 72, 72), (408, 48, 74), (450, 62, 72), (462, 98, 52), (436, 148, 26), (388, 210, 10), (341, 270, 4)]
    P2 = np.array([at(a, b) for a, b, _ in R]); d = np.gradient(P2, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; nr = np.stack([-d[:, 1], d[:, 0]], 1); P, Up = [], []
    for i, (_, _, t) in enumerate(R): t = math.radians(t); u = (nr[i][0] * math.cos(t), nr[i][1] * math.cos(t), math.sin(t)); over = 0.0014 if i > 18 else 0; P.append((P2[i][0], P2[i][1], 0.0009 + wd / 2 * abs(math.sin(t)) + over * (1 if i > 20 else 0.4))); Up.append(u)
    ribbon('ribbon', P, wd, W, Up, 10, 2, 0.0009)
    # the black crimp, the ring, and the clip
    c = at(341, 285); box('crimp', (0.0128, 0.0150, 0.0042), mat('crimp', make=lambda n: dict(col=n.mix('#1f2023', '#2e2f33', n.noise(0.003, 3)), gloss=0.4, bump=n.bump(n.noise(0.0008, 2), 0.00005))), (c[0], c[1], 0.0023), (0, 0, -45), r=0.0007, seg=3, lo=1); onto(place(box('bar', (0.0132, 0.0012, 0.0008), flat('#3b3d42', 0.5)), (c[0] + 0.0042, c[1] + 0.0042, 0.0045), (0, 0, -45)))
    st = mat('steel', make=lambda n: dict(col=n.mix('#cfd1d3', '#9b9ea2', n.noise(0.004, 2)), gloss=0.86), metal=True); r = at(327, 299); torus('ring', 0.0078, 0.0009, st, (r[0], r[1], 0.0022), (6, 0, 0), 48, 10, (14, 4))
    q = lambda x, y, z: (*at(x, y), z); tube('swivel', [q(325, 304, 0.0036), q(320, 310, 0.0040), q(315, 316, 0.0042), q(309, 323, 0.0042)], [0.0018, 0.0031, 0.0034, 0.0026], st, 16, 7, 6, 1); tube('hook', [q(309, 323, 0.0042), q(300, 331, 0.0046), q(296, 341, 0.0044), q(301, 348, 0.0036), q(307, 344, 0.0034)], [0.0024, 0.0021, 0.0017, 0.0015, 0.0012], st, 14, 6, 6, 1); tube('gate', [q(312, 326, 0.0040), q(310, 336, 0.0038), q(306, 344, 0.0036)], [0.0013, 0.0011, 0.0010], st, 10, 5, 4, 1); onto(ball('stud', 0.0013, st, q(316, 317, 0.0070)))
    # the holder: clear, a card in it
    face = '<g transform="translate(270 318)"><rect x="-128" y="-128" width="256" height="262" fill="#dfeaf3"/><clipPath id="cp"><rect x="-128" y="-128" width="256" height="262"/></clipPath><g clip-path="url(#cp)"><path d="M-112 150 C-106 82 -52 66 0 66 C52 66 106 82 112 150Z" fill="#5d9fd6"/><path d="M-30 58 L0 98 L30 58Z" fill="#f0c6a2"/><path d="M-34 62 L0 100 L-22 118 L-48 72Z M34 62 L0 100 L22 118 L48 72Z" fill="#80b7e4"/><rect x="-22" y="34" width="44" height="38" fill="#f0c6a2"/><ellipse cy="-14" rx="62" ry="72" fill="#f7d3b2"/><circle cx="-63" cy="-10" r="13" fill="#f2c8a4"/><circle cx="63" cy="-10" r="13" fill="#f2c8a4"/><path d="M-66 -22 C-74 -92 -30 -106 6 -102 C50 -102 74 -72 65 -22 C56 -40 52 -54 40 -62 C10 -50 -24 -54 -44 -62 C-54 -50 -60 -40 -66 -22Z" fill="#5b3a22"/><circle cx="-24" cy="-12" r="8" fill="#2a2320"/><circle cx="24" cy="-12" r="8" fill="#2a2320"/><path d="M-38 -32 q14 -10 28 -2 M10 -34 q14 -8 28 2" stroke="#4a2f1c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-30 22 Q0 54 30 22 Q0 34 -30 22Z" fill="#fff" stroke="#8a3b2c" stroke-width="5" stroke-linejoin="round"/><circle cx="-40" cy="16" r="9" fill="#f3b295"/><circle cx="40" cy="16" r="9" fill="#f3b295"/></g></g>'
    art = svg('jimmycard', 540, 790, f'<rect width="540" height="790" fill="#fbfbfa"/><rect y="34" width="540" height="112" fill="#26478f"/><text x="270" y="108" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="48" letter-spacing="3" fill="#fff">SCHOOL STAFF</text>{face}<text x="270" y="590" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="120" fill="#1f3f86" textLength="420" lengthAdjust="spacingAndGlyphs">JIMMY</text><text x="270" y="672" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="50" fill="#2b2f38" textLength="450" lengthAdjust="spacingAndGlyphs">MR CAHALANE</text><text x="270" y="735" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="42" letter-spacing="8" fill="#5a606c">STAFF</text>')
    w, h, ro = 0.0640, 0.0935, -31.7; c = at(246, 418); G = []
    def rr(w, h, r, n=4): return [(sx * (w / 2 - r) + math.cos(a) * r, sy * (h / 2 - r) + math.sin(a) * r) for sx, sy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)) for a in np.radians(np.linspace(a0, a0 + 90, n))]
    def sheetz(name, L, z, m): L = np.array(L); o = mesh(name, np.c_[L, np.full(len(L), z)], [list(range(len(L)))], m, None, np.c_[(L[:, 0] - L[:, 0].min()) / np.ptp(L[:, 0]), (L[:, 1] - L[:, 1].min()) / np.ptp(L[:, 1])]); same(o); G.append(o); return o
    pv = mat('pvc', make=lambda n: dict(col=n.mix('#d9dee2', '#eceff1', n.noise(0.012, 2)), gloss=0.75), texel=0.6); sheetz('back', rr(w, h, 0.0055), 0.0004, pv); place(sheetz('card', rr(0.0540, 0.0790, 0.0012, 2), 0.0009, mat('card', make=lambda n: dict(col=n.img(art)[0], gloss=0.6), texel=2.0)), (0, -0.0052, 0))
    # its raised edge, the pocket's welded line, the slots along the top
    E = rr(w - 0.0012, h - 0.0012, 0.0052); o = tube('edge', [(x, y, 0.0009) for x, y in E], 0.0011, pv, 10, 4, 2, 1, closed=True); G.append(o); I = rr(0.0570, 0.0820, 0.0022, 3); o = tube('weld', [(x, y - 0.0050, 0.0007) for x, y in I], 0.00045, flat('#f7f9fa', 0.8), 8, 3, 1, 1, closed=True); onto(o); G.append(o)
    for i, x in enumerate((-0.0195, 0.0195)): o = slab('slot%d' % i, [(math.cos(a) * 0.0016 + (0.0026 if math.cos(a) > 0 else -0.0026) + x, math.sin(a) * 0.0016 + 0.0410) for a in np.linspace(0, TAU, 20, endpoint=False)], 0.0003, flat('#b9bfc4', 0.3)); place(o, (0, 0, 0.0006), (-90, 0, 0)); onto(o); G.append(o)
    G.append(sheetz('clear', rr(0.0590, 0.0850, 0.0030), 0.0019, mat('clear', glass=('#f4f9fc', 0.12)))); LOW['clear'] = 'same'
    for o in dict.fromkeys(G): place(o, (c[0], c[1], 0), (0, 0, ro))


if __name__ == '__main__': make()
