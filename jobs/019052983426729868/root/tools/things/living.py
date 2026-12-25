# The living room: the phones, Teddy's lead, the telly remote, the games console, the Celebrations tub, the two little ones, the flowers,
# the carriage clock, the desk lamp, the chocolates, the snow globe and six presents
from base import *
import base



# ------------------------------------------------------------------ bits these share
def rr(w, h, r, n=6, cx=0.0, cz=0.0):
    """a rounded rectangle's outline (r: one radius, or four: top right, top left, bottom left, bottom right)"""
    R = [r] * 4 if isinstance(r, (int, float)) else r; o = []
    for k, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        q = R[k]
        for i in range(n + 1): a = (k + i / n) * TAU / 4; o.append((cx + sx * (w / 2 - q) + math.cos(a) * q, cz + sz * (h / 2 - q) + math.sin(a) * q))
    return o
def smoothloop(P, n=6):
    """a smooth closed outline through the points"""
    k = len(P); return [tuple(q[:2]) for q in curve([P[-1]] + list(P) + [P[0], P[1]], n)[n:n * (k + 1)]]
def slab2(name, fine, light, depth, m, at=(0, 0, 0), rot=(0, 0, 0), bevel=0.001, seg=4, lbevel=None, lseg=1, holes=((), ())):
    """a slab whose light version has its own, plainer outline (holes: the fine ones, the light ones)"""
    def bin(k): q = LOW.pop(k, None); (q and not isinstance(q, str)) and bpy.data.objects.remove(q)
    o = slab(name, fine, depth, m, at, rot, bevel, seg, 0, holes[0]); bin(o.name); q = slab(name + '_lt', light, depth, m, at, rot, lbevel or bevel, lseg, 0, holes[1]); bin(q.name); LOW[o.name] = q; return o
def dress(o, m, where):
    """those faces of it (and of its light version) wear m instead: where(centre, normal)"""
    for q in (o, LOW.get(o.name)):
        if not q or isinstance(q, str): continue
        q.data.materials.append(m); i = len(q.data.materials) - 1
        for p in q.data.polygons:
            if where(p.center, p.normal): p.material_index = i
    return o
def picture(name, path, w, h, gloss=0.5, axes='xz', cx=0.0, cy=0.0, texel=1.8, gpath=None, bump=None):
    """a picture laid flat over the thing, w x h metres, its middle at (cx, cy)"""
    def f(n):
        q = dict(zip('xyz', n.xyz())); u = n.map(q[axes[0]], cx - w / 2, cx + w / 2, 0, 1, False); v = n.map(q[axes[1]], cy - h / 2, cy + h / 2, 0, 1, False); uv = n.vec(u, v, 0); d = dict(col=n.img(path, uv)[0], gloss=gloss)
        if gpath: g = n.new('ShaderNodeTexImage', extension='EXTEND'); g.image = bpy.data.images.load(gpath, check_existing=True); g.image.colorspace_settings.name = 'Non-Color'; n.l.new(uv, g.inputs[0]); d['gloss'] = g.outputs[0]
        if bump: d['bump'] = bump(n)
        return d
    return mat(name, make=f, texel=texel)
APPLE = 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701'
def lens(nm, x, z, y, r, ring, h=0.0012):
    """a camera: a ring, black glass, a glint"""
    cyl(nm, r, r, h, mat(nm + 'r', ring, 0.6), (x, y, z), (-90, 0, 0), 48, 14, 0.0003)
    onto(cyl(nm + 'g', r * 0.83, r * 0.83, 0.0003, mat('lensglass', make=lambda n: dict(col='#08090c', gloss=0.95)), (x, y + h, z), (-90, 0, 0), 40)); onto(cyl(nm + 'i', r * 0.42, r * 0.42, 0.0004, mat('lensin', '#1d2331', 0.95), (x, y + h, z), (-90, 0, 0), 32)); onto(ball(nm + 'd', r * 0.12, mat('lensdot', '#5a6fa8', 0.95), (x + r * 0.2, y + h + 0.0002, z + r * 0.22), (1, 0.3, 1)))


# ------------------------------------------------------------------ the phones (screen to the front, cameras behind)
def phone(id, frame, back, scr, corner, bevel, sw, sh, sr):
    W, H, D = 0.077, 0.160, 0.0080
    fm = mat('frame', frame, 0.5); b = slab2('body', rr(W, H, corner, 8), rr(W, H, corner, 4), D, fm, (0, 0, H / 2), bevel=bevel, seg=5)
    dress(b, mat('front', '#0a0a0b', 0.9, texel=1.7), lambda c, n: n.y < -0.99); dress(b, back, lambda c, n: n.y > 0.99)
    onto(slab('screen', rr(sw, sh, sr, 8), 0.0004, mat('screen', make=lambda n: dict(col=n.img(scr)[0], gloss=0.85)), (0, -D / 2, H / 2)))
    # its buttons, and the lines where the aerials go
    for i, (sx, z, h) in enumerate(((-1, 0.128, 0.006), (-1, 0.114, 0.010), (-1, 0.101, 0.010), (1, 0.112, 0.016))): onto(box('btn%d' % i, (0.0012, 0.0028, h), fm, (sx * W / 2, 0, z), r=0.0005))
    ln = mat('aerial', tuple(x * 0.82 for x in (int(frame[i:i + 2], 16) / 255 for i in (1, 3, 5))), 0.3)
    for i, (sx, z) in enumerate(((-1, 0.142), (1, 0.142), (-1, 0.018), (1, 0.018))): onto(box('ae%d' % i, (0.0004, D * 0.99, 0.0011), ln, (sx * W / 2, 0, z)))
    return W, H, D


@thing('phone-silver', tex=256, tris=900, ref='phone-silver', view=(-22, 8), cage=0.0022, unwrap=50, origin=(0, 0, 0))
def phone_silver():
    # (the wallpaper: soft grey pillows, a thin warm light along each seam)
    L = ('M20 190Q30 125 130 120H280', 'M262 40Q285 85 283 138', 'M185 120V138Q185 230 290 262', 'M185 138H330Q400 135 420 96', 'M18 335Q40 262 140 258H385Q412 255 422 232', 'M40 420Q55 409 90 410H370Q400 410 420 388', 'M40 574H370Q415 572 420 612', 'M205 572Q280 610 283 692V716', 'M18 796Q40 700 130 698H283', 'M185 698V718Q185 800 268 850', 'M185 718H320Q400 715 420 648'); F = ('M20 190Q30 125 130 120H185Q185 230 290 262H140Q40 262 18 335Z', 'M185 138H330Q400 135 420 96V232Q412 255 385 258H290Q185 230 185 138Z', 'M18 335Q40 262 140 258H385Q412 255 422 232V388Q400 410 370 410H90Q55 409 18 420Z', 'M0 420Q55 409 90 410H370Q400 410 422 388V580H0Z', 'M0 574H205Q280 610 283 698H130Q40 700 0 796Z', 'M205 574H370Q415 572 420 612V648Q400 715 320 718H283V692Q280 610 205 574Z', 'M0 796Q40 700 130 698H185V718Q185 800 268 860H0Z', 'M185 718H320Q400 715 420 648V860H268Q185 800 185 718Z')
    s = svg('phsilver', 420, 860, '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9a9aa"/><stop offset=".35" stop-color="#9f9fa1"/><stop offset="1" stop-color="#bbbbbc"/></linearGradient><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="420" height="860" fill="#b0b0b1"/>' + ''.join(f'<path d="{p}" fill="url(#g)"/>' for p in F) + '<g fill="none" stroke="#e9e6dd" stroke-width="13" opacity=".4" filter="url(#b)">' + ''.join(f'<path d="{p}"/>' for p in L) + '</g><g fill="none" stroke="#efece2" stroke-width="3">' + ''.join(f'<path d="{p}"/>' for p in L) + '</g><rect x="4" y="4" width="412" height="852" rx="58" fill="none" stroke="#070708" stroke-width="10"/><path d="M0 0H64Q8 8 6 64V0ZM420 0H356Q412 8 414 64V0ZM0 860H64Q8 852 6 796V860ZM420 860H356Q412 852 414 796V860Z" fill="#070708"/><rect x="160" y="24" width="100" height="30" rx="15" fill="#060607"/><circle cx="242" cy="39" r="8" fill="#161a26"/>')
    a = svg('phsilverback', 400, 830, f'<rect width="400" height="830" fill="#e6e6e4"/><rect x="26" y="232" width="348" height="572" rx="44" fill="#cfcfcd"/><g transform="translate(150 440) scale(4.1)"><path d="{APPLE}" fill="#f4f4f3"/></g>')
    def back(n):
        x, y, z = n.xyz(); c = n.img(a, n.vec(n.map(x, 0.0385, -0.0385, 0, 1, False), n.map(z, 0, 0.16, 0, 1, False), 0))[0]; return dict(col=c, gloss=0.45)
    W, H, D = phone('silver', '#dfdfdd', mat('back', make=back, texel=1.0), s, 0.0125, 0.0016, 0.0736, 0.1566, 0.0110)
    # the raised part right across its back, the three cameras, the light and the depth sensor
    slab2('plateau', rr(0.0735, 0.0415, 0.0145, 7), rr(0.0735, 0.0415, 0.0145, 3), 0.0024, mat('plat', '#e9e9e7', 0.5), (0, D / 2 + 0.0010, H - 0.0232), bevel=0.0009, seg=3)
    y = D / 2 + 0.0022
    for i, (x, z) in enumerate(((0.0245, H - 0.0135), (0.0245, H - 0.0325), (0.0065, H - 0.0230))): lens('cam%d' % i, x, z, y, 0.0082, '#cfcfcd')
    onto(cyl('flash', 0.0031, 0.0031, 0.0005, mat('flash', '#f6f0dc', 0.6), (-0.0255, y - 0.0002, H - 0.0125), (-90, 0, 0), 32)); onto(cyl('lidar', 0.0031, 0.0031, 0.0005, mat('lidar', '#2b2b2f', 0.8), (-0.0255, y - 0.0002, H - 0.0335), (-90, 0, 0), 32)); onto(cyl('mic', 0.0007, 0.0007, 0.0004, mat('lidar'), (-0.0255, y, H - 0.0230), (-90, 0, 0), 16))


@thing('phone-red', tex=256, tris=900, ref='phone-red', view=(-22, 8), cage=0.0022, unwrap=50, origin=(0, 0, 0))
def phone_red():
    # the wallpaper: two fans of colour, either side of a slanting line, over dark red rings
    cx, cy = 225, 412; mixc = lambda a, b, t: '#' + ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (1, 3, 5))
    def fan(stops, R=900):
        o = []; st = 1.0
        for (a0, c0), (a1, c1) in zip(stops, stops[1:]):
            k = max(1, int(abs(a1 - a0) / st))
            for i in range(k): p, q = math.radians(a0 + (a1 - a0) * i / k), math.radians(max(stops[-1][0], a0 + (a1 - a0) * (i + 1.5) / k)); o.append(f'<path d="M{cx} {cy}L{cx + math.cos(p) * R:.1f} {cy - math.sin(p) * R:.1f}L{cx + math.cos(q) * R:.1f} {cy - math.sin(q) * R:.1f}Z" fill="{mixc(c0, c1, (i + 0.5) / k)}"/>')
        return ''.join(o)
    top = fan([(136, '#dcc8e4'), (116, '#cfabdc'), (101, '#da90cc'), (90, '#dd3c9c'), (82, '#d9168a'), (70, '#c51062'), (54, '#b30f32'), (30, '#8f0a1a'), (8, '#6c0612'), (-20, '#340408'), (-44, '#1c0205')]); low = fan([(-44, '#ffb14e'), (-53, '#fca072'), (-63, '#f686aa'), (-76, '#ef5da2'), (-90, '#e4309b'), (-106, '#d51a8f'), (-126, '#ba1062'), (-150, '#a20a32'), (-175, '#7e0819'), (-200, '#4a040c'), (-224, '#1c0205')])
    s = svg('phred', 420, 860, f'''<defs><linearGradient id="o1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cc5573"/><stop offset="1" stop-color="#a92f4e"/></linearGradient><linearGradient id="o2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a1230"/><stop offset=".55" stop-color="#b03052"/><stop offset="1" stop-color="#7c1030"/></linearGradient><clipPath id="A"><circle cx="122" cy="292" r="298"/><rect width="130" height="292"/></clipPath><clipPath id="B"><circle cx="328" cy="532" r="298"/><rect x="320" y="532" width="120" height="340"/></clipPath></defs>
<path d="M-200 0H620L620 {412 + 395 * .966:.0f}L225 412L-200 1Z" fill="url(#o1)"/><path d="M-200 {412 - 425 * .966:.0f}L225 412L720 {412 + 495 * .966:.0f}V900H-200Z" fill="url(#o2)"/><g clip-path="url(#A)">{top}</g><g clip-path="url(#B)">{low}</g>
<rect x="6" y="6" width="408" height="848" rx="56" fill="none" stroke="#050506" stroke-width="15"/><path d="M0 0H66Q10 8 8 66V0ZM420 0H354Q410 8 412 66V0ZM0 860H66Q10 852 8 794V860ZM420 860H354Q410 852 412 794V860Z" fill="#050506"/><path d="M112 0H308V22Q306 46 280 46H140Q114 46 112 22Z" fill="#050506"/><rect x="180" y="15" width="60" height="7" rx="3.500" fill="#26262e"/><circle cx="262" cy="26" r="7" fill="#161a2c"/>''')
    a = svg('phredback', 400, 830, f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c22b35"/><stop offset=".6" stop-color="#b3212c"/><stop offset="1" stop-color="#a81c27"/></linearGradient></defs><rect width="400" height="830" fill="url(#g)"/><g transform="translate(150 352) scale(4.1)"><path d="{APPLE}" fill="#8b1019"/></g>')
    def back(n): x, y, z = n.xyz(); return dict(col=n.img(a, n.vec(n.map(x, 0.0385, -0.0385, 0, 1, False), n.map(z, 0, 0.16, 0, 1, False), 0))[0], gloss=0.8)
    W, H, D = phone('red', '#d23a43', mat('back', make=back, texel=1.0), s, 0.0125, 0.0008, 0.0740, 0.1570, 0.0112); y = D / 2 + 0.0010
    slab2('bump', rr(0.0305, 0.0305, 0.0088, 7), rr(0.0305, 0.0305, 0.0088, 3), 0.0014, mat('bumpm', '#c22d37', 0.55), (0.0190, D / 2 + 0.0004, H - 0.0195), bevel=0.0005, seg=3)
    for i, (x, z) in enumerate(((0.0262, H - 0.0125), (0.0118, H - 0.0265))): lens('cam%d' % i, x, z, y, 0.0070, '#c9434b', 0.0016)
    onto(cyl('flash', 0.0024, 0.0024, 0.0005, mat('flash', '#f3e2c4', 0.6), (0.0112, y - 0.0002, H - 0.0118), (-90, 0, 0), 32)); onto(cyl('mic', 0.0006, 0.0006, 0.0004, mat('mic', '#2b0a0c'), (0.0262, y - 0.0001, H - 0.0265), (-90, 0, 0), 16))


# ------------------------------------------------------------------ Teddy's lead
@thing('lead', tex=256, tris=1700, ref='lead', view=(-18, 12), cage=0.003, origin=(0, 0, 0))
def lead():
    # cream plastic, mottled like the painting
    def cream(n):
        g = n.noise(0.012, 5, 0.65); f = n.noise(0.0014, 3); c = n.ramp(n.add(n.mul(g, 0.7), n.mul(f, 0.3)), [(0.3, '#d9bd9d'), (0.5, '#e9d5bb'), (0.72, '#f4e8d6')]); return dict(col=c, gloss=0.35, bump=n.bump(f, 0.00012))
    def tan(n):
        g = n.noise(0.010, 5, 0.7); return dict(col=n.ramp(g, [(0.28, '#7c3510'), (0.5, '#a9501b'), (0.75, '#c96f2c')]), gloss=0.25, bump=n.bump(n.noise(0.0012, 3), 0.0002))
    C, T = mat('cream', make=cream, texel=1.15), mat('tan', make=tan); K = mat('black', '#1d1b1b', 0.65)
    # the case: the round reel at the bottom left, the hand loop running along the top and down round the end, as in the photo turned so the grip's on top
    out = [(-0.0735, 0.036), (-0.0700, 0.0195), (-0.0580, 0.0055), (-0.0400, 0.0005), (-0.0210, 0.0030), (-0.0040, 0.0100), (0.0130, 0.0170), (0.0330, 0.0205), (0.0545, 0.0255), (0.0700, 0.0400), (0.0745, 0.0610), (0.0690, 0.0820), (0.0530, 0.0950), (0.0300, 0.0992), (0.0050, 0.0985), (-0.0200, 0.0935), (-0.0420, 0.0825), (-0.0610, 0.0650), (-0.0710, 0.0510)]
    hole = [(0.0040, 0.0400), (0.0240, 0.0370), (0.0430, 0.0405), (0.0560, 0.0510), (0.0590, 0.0650), (0.0510, 0.0760), (0.0360, 0.0780), (0.0230, 0.0745), (0.0090, 0.0790), (-0.0060, 0.0770), (-0.0110, 0.0660), (-0.0060, 0.0510)]
    O, Hh = smoothloop(out, 6), smoothloop(hole, 6)[::-1]; D = 0.030
    slab2('case', O, smoothloop(out, 2), D, C, bevel=0.0075, seg=6, lbevel=0.0069, lseg=2, holes=([Hh], [smoothloop(hole, 2)[::-1]]))
    # the soft tan lining of the hand loop, wider along the grip
    hc = np.mean(hole, 0); wide = [tuple(hc + (np.array(p) - hc) * (1.10 + 0.05 * max(0, (p[1] - 0.058) / 0.02))) for p in hole]; tight = [tuple(hc + (np.array(p) - hc) * 0.985) for p in hole]
    onto(slab('lining', smoothloop(wide, 8), D - 0.0118, T, bevel=0.0015, holes=[smoothloop(tight, 8)[::-1]]))
    # the reel: a tan ring let into the face, both sides, and the paw print
    rc = (-0.0335, 0.0400)
    for sg in (-1, 1):
        c2 = mat('cream2', make=lambda n: dict(cream(n), col=n.ramp(n.add(n.mul(n.noise(0.010, 5, 0.65), 0.7), n.mul(n.noise(0.0014, 3), 0.3)), [(0.3, '#e2cbac'), (0.55, '#f0e0c8'), (0.75, '#f8efe0')])), texel=1.2); turn = lambda o: place(o, (rc[0], sg * D / 2, rc[1]), (90 if sg < 0 else -90, 0, 0))
        r = turn(lathe('reel%d' % sg, [(0.0325, -0.0065), (0.0325, 0.0004), (0.0315, 0.0014), (0.0285, 0.0015), (0.0276, 0.0007), (0.0268, 0.0010), (0.018, 0.0015), (0, 0.0017)], [T, c2], 96, None, mats=[0, 0, 0, 0, 1, 1, 1])); q = turn(lathe('reel_lt%d' % sg, [(0.0325, -0.0040), (0.0318, 0.0014), (0, 0.0015)], [c2], 26, None)); LOW.pop(q.name); LOW[r.name] = q
        for i, (x, z, rx, rz, t) in enumerate(((0.0015, -0.0022, 0.0040, 0.0034, 10), (-0.0062, -0.0014, 0.0025, 0.0019, 10), (-0.0051, 0.0032, 0.0024, 0.0019, -35), (-0.0010, 0.0062, 0.0027, 0.0019, -65), (0.0035, 0.0060, 0.0027, 0.0018, -100))): onto(ball('paw%d%d' % (sg, i), 1, mat('paw', '#a3491a', 0.3), (rc[0] + x * 1.15 * -sg * -1, sg * (D / 2 + 0.0016), rc[1] + z * 1.15), (rx * 1.1, 0.0006, rz * 1.1), (0, -t if sg < 0 else t, 0), 4))
    # the brake button on top of the grip, near the front
    ball('button', 1, K, (-0.0155, 0, 0.0945), (0.0085, 0.0062, 0.0040), (0, -23, 0), 4, 1); onto(ball('shine', 1, mat('sh', '#c9cbd0', 0.9), (-0.0160, -0.0030, 0.0977), (0.0050, 0.0008, 0.0006), (0, -23, 0), 3))
    # the black mouth at the bottom of the front, and the strap out of it
    M = (-0.0335, 0.0085); box('mouth', (0.0260, 0.0100, 0.0095), K, (M[0], -0.0150, M[1]), r=0.0022, seg=4, lo=1)
    ribbon('strap', [(M[0], -0.0150, M[1]), (M[0], -0.030, M[1] - 0.0006), (M[0] + 0.0006, -0.050, 0.0060), (M[0] + 0.0010, -0.068, 0.0045), (M[0] + 0.0010, -0.082, 0.0045)], 0.0150, mat('strap', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.noise(0.02, 4), [(0.3, '#8f4014'), (0.7, '#c2682a')]), '#6d2c0c', n.mul(n.wave(0.0011, 'X'), 0.35)), gloss=0.2, bump=n.bump(n.mul(n.wave(0.0011, 'X'), n.wave(0.0011, 'Y')), 0.0004)))(*n.xyz())), up=(1, 0, 0), n=8, lon=2, thick=0.0016)
    # the cream sleeve, and the metal clip: its eye, its neck and the sprung hook
    X = M[0] + 0.0010; box('sleeve', (0.0185, 0.0160, 0.0070), C, (X, -0.0790, 0.0046), r=0.0030, seg=4, lo=1)
    S = mat('steel', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#a9adb3'), (0.7, '#d2d5d9')]), gloss=0.8), metal=True); z = 0.0046
    tube('eye', [(X - 0.0070, -0.0870, z), (X - 0.0078, -0.0930, z), (X - 0.0035, -0.0975, z), (X + 0.0035, -0.0975, z), (X + 0.0078, -0.0930, z), (X + 0.0070, -0.0870, z)], 0.0013, S, 12, 5, 6, 2, True)
    tube('neck', [(X, -0.0960, z), (X, -0.1010, z), (X, -0.1090, z), (X - 0.0010, -0.1140, z)], [0.0030, 0.0034, 0.0026, 0.0024], S, 16, 6, 6, 2)
    tube('hook', [(X - 0.0010, -0.1130, z), (X - 0.0062, -0.1195, z), (X - 0.0072, -0.1285, z), (X - 0.0020, -0.1350, z), (X + 0.0045, -0.1330, z), (X + 0.0068, -0.1265, z), (X + 0.0062, -0.1220, z)], [0.0024, 0.0021, 0.0019, 0.0019, 0.0018, 0.0015, 0.0010], S, 14, 6, 6, 2)
    tube('gate', [(X + 0.0010, -0.1120, z), (X + 0.0046, -0.1165, z), (X + 0.0060, -0.1222, z)], [0.0015, 0.0013, 0.0011], S, 12, 5, 4, 1)


# ------------------------------------------------------------------ the Sky remote (lying on its back, "sky" end away from you)
@thing('sky', tex=384, tris=900, ref='sky', view=(0, 62), cage=0.0025, unwrap=40, origin=(0, 0, 0))
def sky():
    W, L, H = 0.048, 0.190, 0.016; PW, PH = 480, 1900      # (the picture: 10 to the mm)
    X = lambda px: 240 + (px - 273) * 3.02; Y = lambda py: (py - 18) / 512 * 1900      # (the photo's dots -> the picture's)
    g, gl, B = [], [], []; w = '#e9ebee'
    def btn(px, py, a, b, col='#292a2d', r=None, rot=0, icon='', h=0.0011, raise_=True):
        """a rubber button: painted, and raised"""
        x, y = X(px), Y(py); r = min(a, b) if r is None else r; g.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})"><rect x="{-a - 3}" y="{-b - 3}" width="{2 * a + 6}" height="{2 * b + 6}" rx="{r + 3}" fill="#060607"/><rect x="{-a}" y="{-b}" width="{2 * a}" height="{2 * b}" rx="{r}" fill="{col}"/><g transform="rotate({-rot})">{icon}</g></g>'); gl.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})"><rect x="{-a - 2}" y="{-b - 2}" width="{2 * a + 4}" height="{2 * b + 4}" rx="{r + 2}" fill="#4a4a4a"/></g>'); B.append((x, y, a, b, r, rot, h))
    T = lambda s, sz, dy=0, f='Montserrat', wt=700, c=w: f'<text y="{dy}" text-anchor="middle" font-family="{f}" font-weight="{wt}" font-size="{sz}" fill="{c}">{s}</text>'
    st = f'fill="none" stroke="{w}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'
    btn(234, 92, 34, 34, icon=f'<path d="M-9 -11 A15 15 0 1 0 9 -11 M0 -19V-3" {st}/>'); btn(312, 92, 34, 34, icon=f'<circle cx="-3" cy="-4" r="11" {st}/><path d="M6 5L16 15" {st}/>')
    btn(273.5, 128, 64, 33, icon=f'<path d="M-24 -13V13L-2 0Z" fill="{w}"/><path d="M7 -12V12M19 -12V12" {st}/>')
    btn(231, 141, 43, 34, rot=-38, icon=f'<path d="M-2 -2V-15L-20 4L-2 12ZM18 -2V-15L0 4L18 12Z" fill="{w}"/>'); btn(316, 141, 43, 34, rot=38, icon=f'<path d="M2 -2V-15L20 4L2 12ZM-18 -2V-15L0 4L-18 12Z" fill="{w}"/>')
    # the big round pad: four blue-grey petals round a middle one
    cx, cy = X(273), Y(195); R = 134; g.append(f'<circle cx="{cx}" cy="{cy}" r="{R + 4}" fill="#050506"/><circle cx="{cx}" cy="{cy}" r="{R}" fill="#26272a"/>'); gl.append(f'<circle cx="{cx}" cy="{cy}" r="{R + 3}" fill="#404040"/>')
    petal = 'M-54 14Q-50 2 -30 -12Q-8 -27 0 -27Q8 -27 30 -12Q50 2 54 14Q56 26 42 24Q0 14 -42 24Q-56 26 -54 14Z'; blue = '#7587a0'
    for a in (0, 90, 180, 270): g.append(f'<g transform="translate({cx} {cy}) rotate({a}) translate(0 -87)"><path d="{petal}" fill="#0a0a0c" stroke="#0a0a0c" stroke-width="7"/><path d="{petal}" fill="{blue}"/></g>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="50" fill="#0a0a0c"/><circle cx="{cx}" cy="{cy}" r="46" fill="{blue}"/><circle cx="{cx}" cy="{cy}" r="6.500" fill="#fff"/>')
    btn(229, 247, 34, 34, icon=f'<path d="M-3 -13H13V13H-3M4 0H-17M-10 -7L-17 0L-10 7" {st}/>'); btn(320, 247, 34, 34, icon=f'<g fill="{w}"><circle cx="-12" r="4.500"/><circle r="4.500"/><circle cx="12" r="4.500"/></g>'); btn(274, 262, 64, 33, icon=f'<path d="M0 -17L18 -1H12V14H4V4H-4V14H-12V-1H-18Z" fill="{w}"/>')
    spk = f'<path d="M-15 -5H-8L1 -13V13L-8 5H-15Z" fill="{w}"/>'
    btn(229, 306, 31, 96, icon=f'<g transform="translate(-3 -56)">{spk}<path d="M7 -8Q12 0 7 8M13 -13Q21 0 13 13" {st}/></g><g transform="translate(0 56)">{spk}<path d="M7 -8Q12 0 7 8" {st}/></g>'); btn(320, 306, 31, 96, icon=f'<path d="M-13 -48L0 -62L13 -48M-13 48L0 62L13 48" {st} style="stroke-width:7"/>')
    btn(260, 298, 30, 30, icon=f'<g transform="scale(.85)">{spk}<path d="M7 -6L17 6M17 -6L7 6" {st}/></g>'); btn(290.500, 298, 30, 30, icon=T('i', 40, 14)); btn(274, 325, 33, 33, '#e0243c', icon=f'<circle r="21" fill="none" stroke="#fff" stroke-width="4.500"/>' + T('R', 28, 10, c='#fff'))
    for x, c in ((229, '#d8232f'), (259.500, '#1f9d57'), (290, '#e8c21c'), (320, '#2b6fd0')): btn(x, 354, 29, 29, icon=f'<circle r="11" fill="{c}"/>')
    for i, (d, s) in enumerate((('1', '._-'), ('2', 'ABC'), ('3', 'DEF'), ('4', 'GHI'), ('5', 'JKL'), ('6', 'MNO'), ('7', 'PQRS'), ('8', 'TUV'), ('9', 'WXYZ'), ('', ''), ('0', '␣'), ('?', ''))):
        k = i % 3; px, py = 234 + k * 40.5, (384, 415, 446, 478)[i // 3]; ic = T(d, 42, 4 if s else 15) + (T(s, 17, 24, wt=600) if s and s != '␣' else '<path d="M-9 16V22H9V16" stroke="#e9ebee" stroke-width="3" fill="none"/>' if s else '') if d else f'<rect x="-17" y="-13" width="34" height="26" rx="6" {st}/><path d="M-4 -6L6 0L-4 6Z" fill="{w}"/>'; btn(px, py, 40, 36, icon=ic)
    logo = f'<g transform="translate({X(273)} {Y(64)})"><text text-anchor="middle" y="20" font-family="Fredoka" font-weight="700" font-size="104" letter-spacing="-3" fill="#f6f7f8">sky</text></g>'
    base = f'<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b0b0d"/><stop offset=".5" stop-color="#151517"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient></defs><rect width="{PW}" height="{PH}" fill="#0a0a0c"/><ellipse cx="240" cy="{Y(195)}" rx="290" ry="352" fill="#1f2023"/><circle cx="240" cy="{Y(38)}" r="5" fill="#2c2c31"/>'
    s = svg('skyface', PW, PH, base + ''.join(g) + logo); q = svg('skygloss', PW, PH, f'<rect width="{PW}" height="{PH}" fill="#e6e6e6"/><ellipse cx="240" cy="{Y(195)}" rx="290" ry="352" fill="#5a5a5a"/>' + ''.join(gl))
    F = picture('face', s, W, L, axes='xy', gpath=q, texel=2.1)
    out = rr(W, L, 0.0236, 12); b = slab2('body', out, rr(W, L, 0.0236, 6), H, mat('under', make=lambda n: dict(col='#17181a', gloss=0.3, bump=n.bump(n.noise(0.0004, 2), 0.00006)), texel=0.8), bevel=0.0052, seg=6, lseg=2)
    dress(b, F, lambda c, n: n.y < -0.35)
    place(b, (0, 0, H / 2), (-90, 0, 0)); mm = lambda x, y: (x / PW * W - W / 2, L / 2 - y / PH * L)
    # (its face bows up a touch in the middle, and its back is rounder: it sits in your hand)
    warp(b, lambda P: np.c_[P[:, 0], P[:, 1], np.where(P[:, 2] > H * 0.6, P[:, 2] - (P[:, 0] / 0.024) ** 2 * 0.0012, P[:, 2])])
    k = W / PW
    for i, (x, y, a, bb, r, rot, h) in enumerate(B): u, v = mm(x, y); o = slab('b%d' % i, rr(2 * a * k, 2 * bb * k, r * k * 0.98, 8), h * 2, F, bevel=0.0005, seg=4); place(o, (0, 0, 0), (-90, 0, 0)); place(o, (u, v, H - (u / 0.024) ** 2 * 0.0012), (0, 0, -rot)); onto(o)
    u, v = mm(cx, cy); onto(cyl('pad', R * k, R * k, 0.0009, F, (u, v, H - 0.0003), bevel=0.0004)); onto(cyl('ok', 46 * k, 46 * k, 0.0014, F, (u, v, H - 0.0003), bevel=0.0005))
    for i in range(4):
        P = [(-54, -14), (-46, -3), (-30, 12), (-12, 23), (0, 27), (12, 23), (30, 12), (46, -3), (54, -14), (52, -23), (42, -24), (20, -20), (0, -19), (-20, -20), (-42, -24), (-52, -23)]; o = slab('pet%d' % i, [(p[0] * k, (p[1] + 87) * k) for p in P][::-1], 0.0028, F, bevel=0.0005, seg=3); place(o, (0, 0, 0), (-90, 0, 0)); place(o, (u, v, H), (0, 0, 90 * i)); onto(o)


# ------------------------------------------------------------------ the games console
@thing('switch', tex=384, tris=1300, ref='switch', view=(-14, 10), cage=0.0025, unwrap=45, origin=(0, 0, 0))
def switch():
    S = 0.24 / 705; W, H, D = 0.24, 0.102, 0.014; PW, PH = 1410, 599      # (2 to each dot of the photo)
    X = lambda px: (px - 28) * 2; Y = lambda py: (py - 29) * 2.01; tree = lambda x, y, k: f'<g transform="translate({x} {y}) scale({k})"><rect x="-5" y="-14" width="10" height="16" fill="#6b4326"/><path d="M0 -100L34 -52H16L44 -12H-44L-16 -52H-34Z" fill="#1f8a55"/><path d="M0 -100L20 -72Q8 -80 0 -70Q-10 -80 -20 -72ZM-30 -30L-16 -50Q0 -40 16 -50L30 -30Q10 -38 0 -26Q-12 -38 -30 -30Z" fill="#fff"/></g>'
    # what's on: a snowy kart race
    sx0, sy0, sx1, sy1 = X(177), Y(63), X(584), Y(292); w, h = sx1 - sx0, sy1 - sy0
    kart = lambda x, y, k, c, hat, c2: f'<g transform="translate({x} {y}) scale({k})"><ellipse cy="34" rx="92" ry="14" fill="#27345a" opacity=".35"/><rect x="-86" y="-14" width="34" height="48" rx="9" fill="#23242b"/><rect x="52" y="-14" width="34" height="48" rx="9" fill="#23242b"/><rect x="-62" y="-26" width="124" height="46" rx="16" fill="{c}"/><rect x="-46" y="-6" width="92" height="17" rx="8" fill="{c2}"/><rect x="-26" y="12" width="18" height="12" rx="5" fill="#9aa0ad"/><rect x="8" y="12" width="18" height="12" rx="5" fill="#9aa0ad"/><path d="M-36 -26Q-36 -66 0 -66T36 -26Z" fill="{hat}"/><circle cy="-76" r="27" fill="#f1c09a"/><path d="M-29 -76Q-32 -112 0 -112T29 -76Z" fill="{hat}"/><rect x="-32" y="-84" width="64" height="13" rx="6" fill="#fff"/><circle cy="-114" r="10" fill="#fff"/></g>'
    game = f'''<svg x="{sx0}" y="{sy0}" width="{w}" height="{h}" viewBox="0 0 814 460"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8be8"/><stop offset="1" stop-color="#b8ecff"/></linearGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8fb4"/><stop offset="1" stop-color="#56648c"/></linearGradient></defs><rect width="814" height="460" fill="url(#s)"/><circle cx="665" cy="74" r="38" fill="#ffe45c"/><circle cx="665" cy="74" r="54" fill="#ffe45c" opacity=".35"/><g fill="#fff"><ellipse cx="170" cy="82" rx="66" ry="20"/><ellipse cx="205" cy="66" rx="40" ry="22"/><ellipse cx="500" cy="54" rx="50" ry="15"/></g>
<path d="M0 210L110 110L190 190L300 92L420 206L540 124L640 200L740 130L814 196V290H0Z" fill="#8fb6ea"/><path d="M110 110L140 140L118 150L100 138L84 134ZM300 92L336 126L310 140L290 124L264 124ZM540 124L570 146L546 156L516 142ZM740 130L766 150L744 162L716 148Z" fill="#fff"/><path d="M0 226Q200 180 407 218T814 214V460H0Z" fill="#f3f9ff"/><path d="M0 262Q160 226 300 236L0 330ZM814 250Q640 222 510 234L814 340Z" fill="#d9e9fb"/>
<path d="M372 222H442L820 470H-60Z" fill="url(#r)"/><path d="M372 222L-60 470H14L380 222ZM442 222L820 470H744L434 222Z" fill="#e33b3b"/><path d="M352 235L322 253L338 253L363 235ZM268 285L212 318L240 318L290 285ZM130 366L50 412L96 412L166 366ZM462 235L492 253L476 253L451 235ZM546 285L602 318L574 318L524 285ZM684 366L764 412L718 412L648 366Z" fill="#fff"/><path d="M404 226H410L411 246H403ZM402 262H412L414 296H400ZM398 318H416L420 372H394Z" fill="#fff"/>
{tree(70, 270, 1.05)}{tree(170, 240, .62)}{tree(265, 228, .42)}{tree(560, 230, .45)}{tree(660, 246, .75)}{tree(764, 284, 1.2)}<path d="M300 226V150H514V226" fill="none" stroke="#c23a3a" stroke-width="9"/><rect x="292" y="136" width="230" height="38" rx="8" fill="#ffcf2e"/><text x="407" y="165" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="31" fill="#b3202a">FINISH</text>
{kart(330, 262, .42, '#2f7bff', '#ffb92e', '#cfe0ff')}{kart(498, 300, .62, '#ffc62e', '#8b43d6', '#fff2b8')}{kart(395, 398, 1.12, '#e3262e', '#1aa34a', '#ffd9d9')}<g fill="#ffd23c" stroke="#d99512" stroke-width="5"><circle cx="230" cy="330" r="15"/><circle cx="196" cy="352" r="18"/><circle cx="610" cy="352" r="18"/></g><g fill="#fff"><circle cx="60" cy="150" r="4"/><circle cx="380" cy="70" r="4"/><circle cx="560" cy="190" r="4"/><circle cx="250" cy="40" r="4"/><circle cx="700" cy="180" r="5"/><circle cx="450" cy="120" r="4"/></g>
<text x="24" y="430" font-family="Fredoka" font-weight="700" font-size="92" fill="#ffd93b" stroke="#23305e" stroke-width="10" paint-order="stroke">2<tspan font-size="46" dy="-32">nd</tspan></text><rect x="622" y="18" width="172" height="48" rx="24" fill="#1c2b58" opacity=".85"/><text x="708" y="54" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="34" fill="#fff">LAP 2/3</text><circle cx="42" cy="42" r="19" fill="#ffd23c" stroke="#d99512" stroke-width="5"/><text x="72" y="55" font-family="Fredoka" font-weight="700" font-size="38" fill="#fff" stroke="#23305e" stroke-width="7" paint-order="stroke">x18</text></svg>'''
    B, g = [], []; dk = '#2f3136'
    def btn(px, py, r, s='', c=dk): x, y = X(px), Y(py); g.append(f'<circle cx="{x}" cy="{y}" r="{r + 3}" fill="#17181b"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/><g transform="translate({x} {y})">{s}</g>'); B.append((x, y, r))
    ltr = lambda s: f'<text y="11" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="31" fill="#e8e9ec">{s}</text>'; arr = lambda a: f'<path d="M0 -9L9 7H-9Z" fill="#0c0c0e" transform="rotate({a})"/>'
    for x, y, a in ((80, 164, 0), (103, 187, 90), (80, 209, 180), (57, 187, 270)): btn(x, y, 21, arr(a))
    for x, y, s in ((681, 82, 'X'), (704, 104, 'A'), (681, 126, 'B'), (658, 104, 'Y')): btn(x, y, 22, ltr(s))
    btn(665, 243, 23, '<circle r="17" fill="#1b1c1f"/><path d="M0 -12L12 -1H8V9H-8V-1H-12Z" fill="#c9ccd2"/>', '#6d7178')
    x, y = X(97), Y(242); g.append(f'<rect x="{x - 19}" y="{y - 18}" width="38" height="37" rx="5" fill="#17181b"/><rect x="{x - 16}" y="{y - 15}" width="32" height="31" rx="4" fill="{dk}"/><circle cx="{x}" cy="{y}" r="10" fill="none" stroke="#0e0e10" stroke-width="3"/>')
    g.append(f'<rect x="{X(100)}" y="{Y(57)}" width="36" height="8" fill="#26272b"/><path d="M{X(643)} {Y(57)}h14v-14h8v14h14v8h-14v14h-8v-14h-14Z" fill="#26272b"/>')
    for x, y in ((80, 104), (681, 187)): g.append(f'<circle cx="{X(x)}" cy="{Y(y)}" r="50" fill="#1a1b1e" opacity=".55"/><circle cx="{X(x)}" cy="{Y(y)}" r="46" fill="#1d1e21"/>')
    s = svg('switchface', PW, PH, f'''<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#47bdf5"/><stop offset="1" stop-color="#3aaeec"/></linearGradient><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb6055"/><stop offset="1" stop-color="#f1524a"/></linearGradient></defs><rect width="{PW}" height="{PH}" fill="#1b1b1e"/><rect width="{X(125)}" height="{PH}" fill="url(#b)"/><rect x="{X(636)}" width="200" height="{PH}" fill="url(#d)"/><rect x="{X(133)}" y="{Y(39)}" width="{X(628) - X(133)}" height="{Y(318) - Y(39)}" rx="8" fill="#050506"/>{game}<rect x="{X(178)}" y="{Y(312)}" width="44" height="5" fill="#232327"/><rect x="{X(560)}" y="{Y(312)}" width="44" height="5" fill="#232327"/>''' + ''.join(g))
    q = svg('switchgloss', PW, PH, f'<rect width="{PW}" height="{PH}" fill="#707070"/><rect x="{X(133)}" y="{Y(39)}" width="{X(628) - X(133)}" height="{Y(318) - Y(39)}" fill="#e8e8e8"/>')
    F = picture('face', s, W, H, axes='xz', cy=H / 2, gpath=q, texel=2.0); mx = lambda x, y: (x / PW * W - W / 2, H - y / PH * H)
    x0, x1 = mx(X(125), 0)[0], mx(X(636), 0)[0]; gp = 0.0003; shell = mat('shell', make=lambda n: dict(col='#1d1d20', gloss=0.35, bump=n.bump(n.noise(0.0004, 2), 0.00005)), texel=0.6)
    c = box('console', (x1 - x0 - 2 * gp, D, H), shell, ((x0 + x1) / 2, 0, H / 2), r=0.0009, seg=3, lo=1); dress(c, F, lambda c, n: n.y < -0.8)
    for sg, nm, col, a, b in ((-1, 'left', '#3fb3ef', -W / 2, x0 - gp), (1, 'right', '#f5574e', x1 + gp, W / 2)):
        R = 0.0215; ra = (0.0012, R, R, 0.0012) if sg < 0 else (R, 0.0012, 0.0012, R); o = rr(b - a, H, ra, 8, (a + b) / 2, H / 2); j = slab2(nm, o, rr(b - a, H, ra, 4, (a + b) / 2, H / 2), D, mat(nm, col, 0.42, texel=0.6), bevel=0.0024, seg=4, lbevel=0.0020); dress(j, F, lambda c, n: n.y < -0.9)
        box(nm + 'rail', (0.0024, D * 0.8, H * 0.96), shell, (b if sg < 0 else a, 0, H / 2))
        # the shoulder buttons along the top corner
        tube(nm + 'sh', [((a + b) / 2 - sg * 0.0105, 0.0010, H + 0.0002), ((a + b) / 2 + sg * 0.002, 0.0010, H - 0.0002), (sg * (W / 2 - 0.0070), 0.0010, H - 0.0058), (sg * (W / 2 - 0.0012), 0.0010, H - 0.0165)], [0.0014, 0.0018, 0.0018, 0.0012], mat('shoulder', '#202124', 0.5, texel=0.5), 12, 5, 6, 2)
    for i, (x, y, r) in enumerate(B): u, v = mx(x, y); onto(cyl('b%d' % i, r * W / PW, r * W / PW, 0.0011, F, (u, -D / 2 + 0.0001, v), (90, 0, 0), 32, bevel=0.0004))
    for i, (px, py) in enumerate(((80, 104), (681, 187))):
        u, v = mx(X(px), Y(py)); K = mat('stick', make=lambda n: dict(col='#26272a', gloss=0.35, bump=n.bump(n.noise(0.0005, 2), 0.0001)), texel=0.9); o = lathe('stick%d' % i, [(0.0040, 0), (0.0040, 0.0022), (0.0066, 0.0028), (0.0072, 0.0036), (0.0070, 0.0046), (0.0060, 0.0049), (0.0052, 0.0045), (0, 0.0042)], K, 48, 14); place(o, (u, -D / 2, v), (90, 0, 0))
        for a in range(4): onto(box('nick%d%d' % (i, a), (0.0004, 0.0010, 0.0014), mat('nick', '#111113'), (u + math.cos(a * TAU / 4) * 0.0066, -D / 2 - 0.0049, v + math.sin(a * TAU / 4) * 0.0066), (0, 90 * (a % 2) + 90, 0)))
    # round the back: the stand's line, the vents along the top, the little fans' slots
    onto(box('vent', (0.040, 0.0040, 0.0006), mat('hole', '#070708'), (0, 0.001, H))); onto(box('stand', (0.020, 0.0006, 0.070), mat('stand', '#242427', 0.35), (-0.055, D / 2, H * 0.40), r=0.0002)); onto(box('kick', (0.0016, 0.0007, 0.045), mat('stand'), (-0.055, D / 2 + 0.0002, H * 0.42)))


# ------------------------------------------------------------------ the Celebrations tub
def _celeb():
    """the name, drawn letter by letter in a 1000 x 300 space, on its cream flag"""
    L = [('l', 272, 216, 'Pacifico', 400, 178, 4, '#5b2a22', '#fff', 10), ('E', 342, 210, 'Montserrat', 900, 146, 3, '#1f4aa5', '#fff', 10), ('B', 424, 218, 'Fredoka', 700, 208, 6, '#0b93dd', '#fff', 11), ('T', 676, 210, 'Montserrat', 900, 168, 3, '#df2b2f', '#fff', 10), ('O', 822, 214, 'Montserrat', 900, 158, 4, '#0b93dd', '#fff', 10), ('N', 926, 208, 'Montserrat', 900, 146, 6, '#1f4aa5', '#fff', 10)]
    t = lambda s, x, y, f, w, z, r, c, sk, sw, extra='': f'<text transform="translate({x} {y}) rotate({r})" text-anchor="middle" font-family="{f}" font-weight="{w}" font-size="{z}" fill="{c}" stroke="{sk}" stroke-width="{sw}" stroke-linejoin="round" paint-order="stroke" {extra}>{s}</text>'
    big = 'M214 62Q206 20 150 30Q52 58 30 150Q20 232 92 240Q140 240 178 206'; o = '<g transform="translate(9 11)" opacity=".28">' + f'<path d="{big}" fill="none" stroke="#6b5a35" stroke-width="58" stroke-linecap="round"/>' + ''.join(t(s, x, y, f, w, z, r, '#6b5a35', '#6b5a35', sw) for s, x, y, f, w, z, r, c, sk, sw in L) + '</g>'
    o += ''.join(f'<path d="{big}" transform="translate({d} {d2})" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c, w, d, d2 in (('#1b1a14', 58, -5, 4), ('#f1cf6a', 50, -2, 1), ('#1b1a14', 40, 0, 0), ('#e0312f', 34, 0, 0)))
    o += ''.join(t(*l) for l in L[:3]) + t('e', 206, 208, 'Fredoka', 700, 190, 4, '#fff', '#e0312f', 13) + t('r', 516, 214, 'Lobster', 400, 196, 0, '#e0312f', '#f1cf6a', 15) + t('r', 516, 214, 'Lobster', 400, 196, 0, '#e0312f', '#3a2412', 5) + ''.join(t(*l) for l in L[3:]) + t('a', 588, 210, 'Lobster', 400, 164, 0, '#5b2a22', '#fff', 10) + t('i', 746, 212, 'Fredoka', 700, 180, 2, '#fff', '#27408f', 12); S = 'M1046 84Q1016 66 990 88Q972 112 1004 136Q1040 162 1012 196Q986 220 948 202'; o += ''.join(f'<path d="{S}" transform="translate({d} {d2})" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c, w, d, d2 in (('#1b1a14', 50, -4, 4), ('#f1cf6a', 44, -2, 1), ('#1b1a14', 35, 0, 0), ('#e0312f', 30, 0, 0)))
    return o
def _flag(w=1190, h=400, dip=46):
    """the cream flag with its curved-in sides, gold behind it"""
    p = f'M0 0Q{w / 2} {dip * 2.1} {w} 0Q{w - 105} {h / 2} {w} {h}Q{w / 2} {h - dip * 1.6} 0 {h}Q105 {h / 2} 0 0Z'; r = random.Random(4); bits = ''.join((lambda x, y, s, a: f'<path d="M0 {-s}L{s} {s * .8}L{-s} {s * .6}Z" transform="translate({x:.0f} {y:.0f}) rotate({a:.0f})" fill="{r.choice(["#e9b84a", "#f3cf72", "#d99a30"])}"/>')(*q) for q in [(r.uniform(10, 420), h - 12 + r.random() ** 2 * 85, r.uniform(5, 13), r.uniform(0, 360)) for _ in range(44)] + [(r.uniform(w - 420, w - 10), 12 - r.random() ** 2 * 85, r.uniform(5, 13), r.uniform(0, 360)) for _ in range(44)])
    return f'<path d="{p}" fill="#dca03a" transform="translate(8 11)"/>{bits}<path d="{p}" fill="#fbf0d2"/>'
SWEETS = {      # (the wrapper, its ends, stripes on the ends, the panel, the name, its colour, its font, how big, the name's edge)
    'mars': ('#1c1517', '#1f1718', '#e0772c', '#2b2023', 'Mars', '#e2352c', 'Kaushan Script', 60, '#f0b04a'), 'galaxy': ('#6a3819', '#4a2614', '#c99a50', '#8a4f23', 'Galaxy', '#ffeec0', 'Great Vibes', 60, '#ffeec0'), 'caramel': ('#efa91d', '#f7b51f', '#fff0c0', '#7a431b', 'Galaxy', '#ffeec0', 'Great Vibes', 60, '#ffeec0'),
    'bounty': ('#5cb1e8', '#4da85a', '#eafbe8', '#8fd0f5', 'BOUNTY', '#ffffff', 'Archivo Black', 40, '#1f6cb5'), 'snickers': ('#4a2a1c', '#3f2417', '#a5784c', '#f4f6fb', 'SNICKERS', '#1f56b5', 'Archivo Black', 31, '#ffffff'), 'maltesers': ('#d9431d', '#cf3a1c', '#f3c06a', '#e8662a', 'Maltesers', '#fff0cf', 'Lobster', 38, '#9c2410'),
    'twix': ('#eec158', '#f6e3ac', '#e0912c', '#f2b23a', 'TWIX', '#d9251f', 'Archivo Black', 50, '#ffffff'), 'milky': ('#2b62c9', '#2a55b8', '#dcebff', '#3f86e4', 'MilkyWay', '#ffffff', 'Kaushan Script', 41, '#16398c')}
def _sweet(k, x, y, rot, s=1.0):
    """one wrapped sweet, about 300 x 100"""
    b, e, st, p, nm, c, f, z, ed = SWEETS[k]; two = k in ('mars', 'galaxy', 'caramel', 'bounty', 'twix'); end = lambda m: f'<g transform="scale({m} 1)"><path d="M70 -9L124 -46L136 -22L148 -28L146 2L154 12L138 22L140 44L118 36L70 9Z" fill="{e}"/><path d="M76 -5L126 -36L132 -26ZM76 -2L146 -8L148 0ZM76 2L144 18L138 24ZM76 5L128 38L120 38Z" fill="{st}" opacity=".85"/><path d="M62 -15L84 -7V7L62 15Z" fill="#e9e4de" opacity=".75"/>' + ('<path d="M122 -12l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff"/>' if k == 'milky' else '') + '</g>'
    if k == 'maltesers': body = f'<ellipse rx="66" ry="47" fill="{b}"/><ellipse cy="-6" rx="54" ry="34" fill="{p}"/><path d="M-50 -20Q0 -52 50 -20Q0 -34 -50 -20Z" fill="#fff" opacity=".45"/>' + f'<text y="8" text-anchor="middle" font-family="{f}" font-size="{z * .8}" fill="{c}" stroke="{ed}" stroke-width="5" paint-order="stroke">{nm[:7]}</text>'
    elif two: body = f'<rect x="-70" y="-42" width="140" height="84" rx="20" fill="{b}"/><rect x="-60" y="-38" width="120" height="35" rx="13" fill="{p}"/><rect x="-60" y="3" width="120" height="35" rx="13" fill="{p}"/>' + ''.join(f'<text y="{q}" text-anchor="middle" font-family="{f}" font-size="{z * .74}" fill="{c}" stroke="{ed}" stroke-width="{3 if f != "Great Vibes" else 1.5}" paint-order="stroke" textLength="{104}" lengthAdjust="spacingAndGlyphs">{nm}</text>' for q in (-9 - (2 if f == 'Archivo Black' else 0), 32 - (2 if f == 'Archivo Black' else 0))) + '<path d="M-58 -38Q0 -46 58 -38V-32Q0 -39 -58 -32Z" fill="#fff" opacity=".4"/>'
    else: body = f'<rect x="-70" y="-38" width="140" height="76" rx="20" fill="{b}"/>' + (f'<rect x="-62" y="-21" width="124" height="42" rx="6" fill="{p}" stroke="#d8262c" stroke-width="5"/>' if k == 'snickers' else f'<ellipse rx="64" ry="31" fill="{p}"/><ellipse rx="52" ry="23" fill="#2350b0"/>') + f'<text y="{z * .36:.0f}" text-anchor="middle" font-family="{f}" font-size="{z}" fill="{c}" textLength="108" lengthAdjust="spacingAndGlyphs">{nm}</text><path d="M-58 -34Q0 -41 58 -34V-27Q0 -33 -58 -27Z" fill="#fff" opacity=".4"/>'
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M-140 8L-70 14H76L150 14L140 58L80 30H-60L-130 58Z" fill="#7c0a10" opacity=".35"/>{end(1)}{end(-1)}{body}</g>'
@thing('celebtub', tex=512, tris=1100, ref='celebtub', view=(0, 32), cage=0.003, unwrap=50, origin=(0, 0, 0))
def celebtub():
    red = '#dc1a22'; r = random.Random(2); dots = lambda n, w, h: ''.join(f'<path d="M0 -8L8 6L-8 5Z" transform="translate({r.uniform(0, w):.0f} {r.uniform(0, h):.0f}) rotate({r.uniform(0, 360):.0f}) scale({r.uniform(.5, 1.1):.2f})" fill="#eebf55"/>' for _ in range(n))
    # the lid's picture (looking down on it, the front at the bottom)
    top = svg('celeb_lid', 1600, 1600, f'''<defs><radialGradient id="g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d8242b"/><stop offset="1" stop-color="#c9151d"/></radialGradient></defs><rect width="1600" height="1600" fill="url(#g)"/>{dots(70, 1600, 1600)}
{_sweet('mars', 440, 440, 52, 1.12)}{_sweet('galaxy', 640, 300, 68, 1.05)}{_sweet('caramel', 905, 330, 100, 1.12)}{_sweet('bounty', 1165, 390, 122, 1.12)}{_sweet('snickers', 480, 1195, -48, 1.2)}{_sweet('maltesers', 745, 1240, -66, 1.2)}{_sweet('twix', 960, 1290, 84, 1.12)}{_sweet('milky', 1215, 1175, 46, 1.2)}
<g transform="translate(120 545) scale(1.143 1.26)">{_flag()}<g transform="translate(72 28) scale(.985 1.16)">{_celeb()}</g></g>''')
    # the side: half way round, drawn once and gone round twice
    W, H = 2048, 416; side = svg('celeb_side', W, H, f'''<rect width="{W}" height="{H}" fill="{red}"/>{dots(60, W, H)}{_sweet('galaxy', 640, 92, 50, .66)}{_sweet('snickers', 545, 150, 38, .72)}{_sweet('bounty', 500, 245, 26, .72)}{_sweet('maltesers', 610, 335, 8, .74)}{_sweet('mars', 1420, 100, -40, .70)}{_sweet('caramel', 1545, 130, -36, .72)}{_sweet('twix', 1450, 225, 6, .72)}{_sweet('milky', 1470, 325, 14, .76)}
{_sweet('twix', 60, 110, 30, .74)}{_sweet('mars', 200, 270, -34, .74)}{_sweet('caramel', 1890, 310, 30, .74)}{_sweet('snickers', 1800, 130, -30, .74)}{_sweet('milky', 300, 110, 20, .7)}<g transform="translate(740 96) scale(.478 .66)">{_flag()}<g transform="translate(92 58) scale(.94 .98)">{_celeb()}</g></g>''')
    z0, z1 = 0.0025, 0.0665
    def round_(n):
        u, v, _ = n.xyz(n.uv()); x, y, z = n.xyz(); return dict(col=n.img(side, n.vec(n.math('FRACT', n.math('SUBTRACT', n.mul(u, 2.0), 0.5)), n.map(z, z0, z1, 0, 1, False), 0))[0], gloss=0.55)
    S, P, R = mat('side', make=round_, texel=1.35), mat('plastic', '#e3131b', 0.72, texel=0.5), picture('lid', top, 0.197, 0.197, 0.62, 'xy', texel=1.45)
    lathe('tub', [(0, 0.0012), (0.092, 0.0012), (0.0935, 0), (0.0965, 0), (0.0985, 0.0020), (0.1030, 0.0665)], [P, S], 128, 32, mats=[0, 0, 0, 0, 1])
    rim = [(0.1032, 0.0650), (0.1050, 0.0648), (0.1062, 0.0660), (0.1064, 0.0735), (0.1078, 0.0755), (0.1092, 0.0785), (0.1100, 0.0830), (0.1096, 0.0880), (0.1080, 0.0920), (0.1055, 0.0944), (0.1025, 0.0950), (0.1003, 0.0938), (0.0990, 0.0915), (0.0984, 0.0903), (0, 0.0903)]
    o = lathe('lid', rim, [P, R], 128, None, mats=[0] * 13 + [1]); light = [(0.1032, 0.0650), (0.1062, 0.0655), (0.1064, 0.0735), (0.1100, 0.0830), (0.1080, 0.0920), (0.1025, 0.0950), (0.0984, 0.0903), (0, 0.0903)]; q = lathe('lid_lt', light, [P, R], 32, None, mats=[0] * 6 + [1]); LOW.pop(q.name); LOW[o.name] = q


# ------------------------------------------------------------------ the two little ones
def felt(name, a, b, c, deep=0.0003, gloss=0.06):
    """wool felt: fine fibres, a bit uneven"""
    return mat(name, make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.0009, 3, 0.7), 0.6), n.mul(n.noise(0.010, 3), 0.4)), [(0.28, a), (0.5, b), (0.75, c)]), gloss=gloss, bump=n.bump(n.add(n.noise(0.0008, 3, 0.7), n.mul(n.noise(0.0035, 3), 0.8)), deep)))
@thing('little-snowman', tex=256, tris=1650, ref='little-snowman', view=(4, 6), cage=0.0018, origin=(0, 0, 0))
def little_snowman():
    def snow(n):
        g = n.noise(0.0070, 4, 0.55); f = n.noise(0.0012, 3, 0.7); return dict(col=n.ramp(n.add(n.mul(g, 0.6), n.mul(f, 0.4)), [(0.25, '#e9eef3'), (0.45, '#f6f8fa'), (0.7, '#ffffff')]), gloss=0.12, bump=n.bump(n.add(n.mul(g, 1.0), n.mul(f, 0.3)), 0.0011))
    N_ = mat('snow', make=snow); lump = lambda p, k: noise(p, 0.013, 3, 3) * 0.0011
    ang = lambda c, rx, rz, a0, a1, k: [(rx * math.cos(math.radians(a0 + (a1 - a0) * i / k)), c + rz * math.sin(math.radians(a0 + (a1 - a0) * i / k))) for i in range(k + 1)]
    puff(lathe('body', [(0, 0)] + ang(0.0300, 0.0362, 0.0315, -68, 90, 30)[:-1] + [(0, 0.0615)], N_, 96, None), lump); b = bpy.data.objects['body']; q = lathe('body_lt', [(0, 0)] + ang(0.0300, 0.0362, 0.0315, -68, 78, 7), N_, 20, None); LOW.pop(q.name); LOW['body'] = q
    puff(lathe('head', ang(0.0785, 0.0247, 0.0212, -80, 80, 26), N_, 96, None), lump); q = lathe('head_lt', ang(0.0785, 0.0247, 0.0212, -80, 50, 6), N_, 18, None); LOW.pop(q.name); LOW['head'] = q
    # the hat: red velvet, flopped over to the right, a woolly brim and bobble
    red = felt('red', '#8f0a14', '#bd141f', '#d62a33', 0.0004)
    hat = sdf('hat', lambda P: S.join(0.0035, S.egg(P, (-0.0010, 0, 0.1000), (0.0205, 0.0200, 0.0205)), S.path(P, [(-0.0020, 0, 0.1120), (0.0040, -0.0005, 0.1215), (0.0135, -0.0010, 0.1215), (0.0225, -0.0015, 0.1130), (0.0285, -0.002, 0.1010), (0.0308, -0.002, 0.0915)], [0.0115, 0.0085, 0.0072, 0.0060, 0.0050, 0.0040])) + np.sin((P[:, 0] * 0.8 + P[:, 2]) * 520 + noise(P, 0.012, 5) * 3) * 0.00035 * np.clip((P[:, 2] - 0.107) / 0.006, 0, 1), (-0.026, -0.026, 0.092), (0.038, 0.026, 0.135), red, 110, tris=260)
    fur = mat('fur', make=lambda n: dict(col=n.ramp(n.noise(0.0016, 4, 0.7), [(0.3, '#dcd9d6'), (0.5, '#f4f2f0'), (0.7, '#ffffff')]), gloss=0.05, bump=n.bump(n.noise(0.0014, 4, 0.75), 0.0013)))
    br = torus('brim', 0.0222, 0.0050, fur, (0, 0, 0.0955), (0, -1.5, 0), 96, 24, (18, 6)); warp(br, lambda P: np.c_[P[:, 0], P[:, 1], (P[:, 2] - 0.0955) * 1.25 + 0.0955]); puff(br, lambda p, k: noise(p, 0.0035, 2, 3) * 0.0009)
    puff(ball('bobble', 0.0073, fur, (0.0312, -0.0025, 0.0865), sub=5, lo=2), lambda p, k: noise(p, 0.003, 4, 3) * 0.0011)
    # his face
    F = lambda x, z, d=0.0: (x, -0.0247 * math.sqrt(max(0, 1 - (x / 0.0247) ** 2 - ((z - 0.0785) / 0.0212) ** 2)) - d, z); K = mat('coal', '#0d0d0f', 0.75)
    for sx in (-1, 1): ball('eye%d' % sx, 0.0026, K, F(sx * 0.0082 + 0.0003, 0.0838, -0.0006), sub=4, lo=2)
    for i in range(8): a = math.radians(-62 + i * 124 / 7); onto(ball('m%d' % i, 0.00125, K, F(0.0003 + math.sin(a) * 0.0112, 0.0795 - math.cos(a) * 0.0100 + 0.0008, 0.0002), sub=3))
    o = lathe('nose', [(0.0024, -0.0030), (0.0036, -0.0004), (0.0038, 0.0014), (0.0033, 0.0050), (0.0020, 0.0095), (0.0009, 0.0120), (0, 0.0126)], mat('carrot', make=lambda n: dict(col=n.ramp(n.noise(0.003, 3), [(0.3, '#e06a17'), (0.7, '#f58a2e')]), gloss=0.35, bump=n.bump(n.wave(0.0017, 'Y', 3.0), 0.0002))), 32, 8); place(o, F(0.0003, 0.0783, -0.0010), (84, 0, 0))
    # two fir-cone buttons
    for i, z in enumerate((0.0465, 0.0290)):
        y = -0.0362 * math.sqrt(max(0, 1 - ((z - 0.030) / 0.0315) ** 2)); b = ball('btn%d' % i, 0.0042, mat('cone', make=lambda n: (lambda d: dict(col=n.ramp(d, [(0.05, '#17100c'), (0.35, '#4a3626'), (0.6, '#6d5138')]), gloss=0.2, bump=n.bump(n.map(d, 0.0, 0.5), 0.0010)))(n.voronoi(0.0021, 'DISTANCE_TO_EDGE'))), (0.0008, y - 0.0004, z), (1, 0.55, 0.98), sub=4, lo=2)
    # twig arms
    bark = mat('bark', make=lambda n: dict(col=n.ramp(n.noise(0.0025, 4, 0.7), [(0.3, '#3b2c1e'), (0.55, '#5d4830'), (0.8, '#806547')]), gloss=0.12, bump=n.bump(n.noise(0.0012, 3), 0.0005)))
    for sg, T in ((-1, [[(-0.030, 0, 0.0470), (-0.044, -0.0005, 0.0565), (-0.0560, 0.001, 0.0580), (-0.0705, 0.002, 0.0583)], [(-0.0475, -0.0005, 0.0575), (-0.0530, -0.001, 0.0700), (-0.0560, 0, 0.0800), (-0.0625, 0.0005, 0.0860)], [(-0.0440, 0, 0.0565), (-0.0520, -0.0010, 0.0630), (-0.0625, -0.002, 0.0690)]]), (1, [[(0.031, 0, 0.0470), (0.045, 0, 0.0545), (0.0580, 0.001, 0.0545), (0.0735, 0.002, 0.0535)], [(0.0470, 0, 0.0550), (0.0505, -0.001, 0.0680), (0.0530, -0.001, 0.0805)], [(0.0480, 0, 0.0550), (0.0560, -0.001, 0.0610), (0.0640, -0.002, 0.0670)]])):
        for i, p in enumerate(T): tube('arm%d%d' % (sg, i), p, [0.0014, 0.0012, 0.0010, 0.0006][:len(p)] if i == 0 else [0.0010, 0.0008, 0.0006, 0.0004][:len(p)], bark, 10, 4, 6, 1)


@thing('little-santa', tex=256, tris=2000, ref='little-santa', view=(4, 7), cage=0.0020, origin=(0, 0, 0))
def little_santa():
    red = felt('red', '#8d1015', '#b51a1f', '#cc2f32'); white = felt('white', '#dcd9d5', '#f3f1ee', '#fffefc', 0.0005); skin = felt('skin', '#eab59c', '#f4cab4', '#fad9c7', 0.00015); blk = felt('blk', '#17181b', '#26272b', '#3a3b40'); nose = felt('nosem', '#a01418', '#cc1d22', '#de3a3b', 0.0002)
    # his body, one arm up to wave, the other round the present
    sdf('body', lambda P: S.join(0.004, S.egg(P, (0, 0, 0.0350), (0.0305, 0.0265, 0.0310)), S.path(P, [(-0.0220, 0, 0.0520), (-0.0370, -0.0010, 0.0610), (-0.0445, -0.0020, 0.0710)], [0.0095, 0.0080, 0.0072]), S.egg(P, (-0.0465, -0.0025, 0.0755), (0.0066, 0.0055, 0.0082), (0, 18, 0)), S.path(P, [(0.0230, 0, 0.0500), (0.0360, -0.0040, 0.0460), (0.0355, -0.0160, 0.0410)], [0.0100, 0.0092, 0.0078]), S.egg(P, (0.0335, -0.0215, 0.0405), (0.0066, 0.0070, 0.0078))), (-0.058, -0.034, 0.002), (0.052, 0.032, 0.088), red, 100, tris=380)
    onto(torus('cuff0', 0.0074, 0.0007, red, (-0.0438, -0.0020, 0.0692), (0, -28, 0), 40, 8)); onto(ball('thumb', 1, red, (-0.0405, -0.0035, 0.0742), (0.0026, 0.0028, 0.0046), (0, -28, 0)))
    # boots, buttons
    for sx in (-1, 1): ball('boot%d' % sx, 1, blk, (sx * 0.0165, -0.0140, 0.0085), (0.0100, 0.0120, 0.0088), sub=4, lo=2)
    for i, z in enumerate((0.0425, 0.0330, 0.0235)): onto(ball('btn%d' % i, 1, blk, (-0.0065 + i * 0.0003, -0.0262 * math.sqrt(1 - ((z - 0.035) / 0.031) ** 2) + 0.0002, z), (0.0032, 0.0018, 0.0032)))
    # his head, tipped over to one side: made upright round (0, 0, 0), then turned and put on
    A, at = 11.0, (0.0000, -0.0010, 0.0880); up = lambda o: place(place(o, (0, 0, 0), (0, -A, 0)), at)
    rim = []
    for i in range(15): a = math.radians(152 + i * (388 - 152) / 14); rim.append((math.cos(a) * 0.0335, -0.0035, -0.0100 + math.sin(a) * (0.0270 if math.sin(a) < 0 else 0.0190)))
    beard = lambda P: S.join(0.0035, S.join(0.003, S.egg(P, (0, 0, -0.0100), (0.0350, 0.0190, 0.0270)), S.egg(P, (0, 0.0050, 0.0040), (0.0300, 0.0172, 0.0200))), np.min([S.egg(P, c, (0.0082, 0.0100, 0.0082)) for c in rim], axis=0))
    up(sdf('beard', lambda P: S.cut(0.002, beard(P), S.egg(P, (0, -0.0230, 0.0045), (0.0275, 0.0095, 0.0150))) + noise(P, 0.012, 7, 2) * 0.0004, (-0.048, -0.030, -0.050), (0.048, 0.026, 0.027), white, 100, tris=390))
    up(ball('face', 1, skin, (0, -0.0030, 0.0055), (0.0285, 0.0190, 0.0195), sub=5, lo=2))
    # the moustache: two fat curls from under his nose
    up(sdf('tash', lambda P: S.join(0.0012, *[S.path(P, [(sg * 0.0040, -0.0225, -0.0075), (sg * 0.0120, -0.0235, -0.0105), (sg * 0.0200, -0.0200, -0.0085), (sg * 0.0275, -0.0145, -0.0020)], [0.0056, 0.0080, 0.0062, 0.0024]) for sg in (-1, 1)]), (-0.034, -0.036, -0.022), (0.034, -0.004, 0.006), white, 90, tris=220))
    up(ball('nose', 0.0053, nose, (0, -0.0262, -0.0020), sub=4, lo=2))
    for sx in (-1, 1): up(ball('eye%d' % sx, 1, mat('eye', '#17171a', 0.35), (sx * 0.0112, -0.0205, 0.0058), (0.0036, 0.0024, 0.0038), sub=4, lo=2))
    # the hat: a dome with the tip folded over to the left, a woolly brim, a bobble
    up(sdf('hat', lambda P: np.maximum(S.join(0.0035, S.egg(P, (-0.0010, 0.0015, 0.0205), (0.0295, 0.0230, 0.0235)), S.path(P, [(-0.0100, 0.001, 0.0360), (-0.0230, 0, 0.0320), (-0.0345, -0.001, 0.0220)], [0.0100, 0.0085, 0.0050])) + noise(P, 0.012, 9, 2) * 0.0006, 0.0190 - P[:, 2]), (-0.042, -0.030, 0.008), (0.036, 0.030, 0.050), red, 100, tris=230))
    def brim(P):
        a = np.arctan2(P[:, 1], P[:, 0]); ex, ey = 0.0290 * np.cos(a), 0.0205 * np.sin(a); zc = 0.0190 + 0.0034 * np.exp(-(P[:, 0] / 0.018) ** 2) * (P[:, 1] < 0); return np.sqrt((np.hypot(P[:, 0], P[:, 1]) - np.hypot(ex, ey)) ** 2 + ((P[:, 2] - zc) / 1.15) ** 2) - 0.0056 - 0.0007 * np.abs(np.sin(a * 9)) + noise(P, 0.004, 3, 2) * 0.0005
    up(sdf('brim', brim, (-0.040, -0.032, 0.008), (0.040, 0.032, 0.034), white, 100, tris=260))
    up(puff(ball('bobble', 0.0068, white, (-0.0405, -0.004, 0.0170), sub=5, lo=2), lambda p, k: noise(p, 0.0035, 4, 3) * 0.0007))
    # the present: green, with a red ribbon and bow
    g = felt('green', '#27451c', '#365c27', '#477034', 0.00025); rib = mat('rib', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#b3161c'), (0.7, '#d62b30')]), gloss=0.3)); c = (0.0215, -0.0305, 0.0430); t = (0, 0, -9)
    box('gift', (0.0190, 0.0170, 0.0165), g, c, t, r=0.0010, seg=3, lo=1); box('giftlid', (0.0212, 0.0192, 0.0050), g, (c[0], c[1], c[2] + 0.0095), t, r=0.0009, seg=3, lo=1)
    for s_, z, w in (((0.0040, 0.0176, 0.0166), 0, 0), ((0.0196, 0.0040, 0.0166), 0, 0), ((0.0040, 0.0198, 0.0056), 0.0095, 0), ((0.0218, 0.0040, 0.0056), 0.0095, 0)): onto(box('rb%d' % int((s_[0] + z) * 1e5), s_, rib, (c[0], c[1], c[2] + z), t, r=0.0002))
    for sg in (-1, 1):
        def loop(U, V, sg=sg): a = V * TAU; w = 0.0030 * np.sin(np.clip(V, 0, 1) * math.pi) ** 0.5 + 0.0008; return c[0] + sg * (0.0042 - np.cos(a) * 0.0040), c[1] + (U - 0.5) * 2 * w, c[2] + 0.0128 + np.sin(a) * 0.0030 * (0.4 + 0.6 * np.sin(V * math.pi)) + (0.5 - 0.5 * np.cos(a)) * 0.0022
        grid('loop%d' % sg, loop, 8, 40, rib, lo=(1, 9), smooth=180)
    ball('knot', 1, rib, (c[0], c[1], c[2] + 0.0133), (0.0022, 0.0026, 0.0018), sub=3, lo=1)


# ------------------------------------------------------------------ flowers
def aim(d, spin=0.0):
    """a turn (3 x 3) that points z along d"""
    q = Vector(d).normalized().to_track_quat('Z', 'Y') @ Euler((0, 0, math.radians(spin))).to_quaternion(); return np.array(q.to_matrix())
def sheet(name, fn, m, nu, nv, at=(0, 0, 0), R=None, ease=None):
    """a petal or a leaf: a light sheet that's painted as it is. fn(u -1..1, v 0..1) -> x, y, z before it's turned by R and put at `at`"""
    def f(U, V):
        V = V if ease is None else V ** ease; P = np.stack([np.broadcast_to(np.asarray(q, 'f8'), U.shape) for q in fn(U * 2 - 1, V)], -1); P = (P @ R.T if R is not None else P) + np.asarray(at); return P[..., 0], P[..., 1], P[..., 2]
    o = grid(name, f, nu, nv, m, smooth=180); LOW[o.name] = 'same'; return o
def leafy(name, P, w, m, up=(0, 0, 1), nv=4, cup=0.25, nu=2):
    """a long leaf through the points P, w wide at its broadest, folded a little along its middle"""
    C = np.array(curve(P, 8)); up = Vector(up)
    def f(U, V):
        i = V * (len(C) - 1); a = np.clip(i.astype(int), 0, len(C) - 2); t = (i - a)[..., None]; p = C[a] * (1 - t) + C[a + 1] * t; d = C[a + 1] - C[a]; d = d / np.linalg.norm(d, axis=-1, keepdims=True); s = np.cross(d, np.array(up)); s /= np.maximum(np.linalg.norm(s, axis=-1, keepdims=True), 1e-9); n = np.cross(s, d); h = (w / 2 * np.sin(np.clip(V * 0.97 + 0.03, 0, 1) ** 0.8 * math.pi) ** 0.8)[..., None]; q = p + s * h * (U * 2 - 1)[..., None] + n * h * cup * np.abs(U * 2 - 1)[..., None]; return q[..., 0], q[..., 1], q[..., 2]
    o = grid(name, f, nu, nv, m, smooth=180); LOW[o.name] = 'same'; return o


@thing('flowers', tex=384, tris=3500, ref='flowers', view=(0, 5), cage=0.002, origin=(0, 0, 0), ao=0.55)
def flowers():
    # the petals: a pale throat, colour out to the edge, fine veins; the narrow inner ones yellow with dark flecks
    def petal(edge, mid, throat, inner=None, fleck=0.0):
        def f(n):
            u, v, _ = n.xyz(n.uv()); s = n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)); wob = n.mul(n.math('SUBTRACT', n.noise(0.012, 3), 0.5), 0.3); q = n.add(n.add(n.mul(v, 0.85), n.mul(n.mul(s, s), 0.9)), wob)
            c = n.ramp(q, [(0.02, throat), (0.30, mid), (0.62, edge), (1.0, edge)]) if not inner else n.ramp(q, [(0.02, throat), (0.20, inner), (0.52, inner), (0.66, mid), (0.88, edge)])
            vein = n.wave(0.055, 'X', 0.6, at=n.vec(u, n.mul(v, 0.12), 0)); c = n.mix(c, edge, n.mul(vein, 0.22))
            if fleck: at = n.vec(n.mul(u, 0.80), n.mul(v, 0.40), n.mul(n.noise(0.03, 1), 0.02)); d = n.voronoi(0.115, 'F1', at=at, rand=0.7); c = n.mix(c, '#5a0f26', n.mul(n.mul(n.map(d, 0.24, 0.36, 1, 0), n.mul(n.map(v, 0.16, 0.28), n.map(v, 0.74, 0.90, 1, 0))), n.map(s, 0.36, 0.46, fleck, 0)))
            return dict(col=c, gloss=0.22, bump=n.bump(vein, 0.0003))
        return f
    K = {'pink': (('#e85f95', '#f7b9d0', '#f7e6c8'), ('#ee6f9f', '#fbe3cf', '#f3d85e', '#f9e08a')), 'rose': (('#e2587f', '#f1909f', '#f6d9b0'), ('#e8607f', '#f8cfc6', '#f0cb58', '#f7d592')), 'orange': (('#e8601c', '#f28c33', '#f6c14a'), ('#ec6a1f', '#f8a93a', '#f7cf4a', '#fac540')), 'yellow': (('#f6a81c', '#fbc437', '#f3dc6a'), ('#f8b524', '#fcd23e', '#f2e27a', '#fcd640')), 'white': (('#fbf6f1', '#fdf9f4', '#f2efc0'), ('#fdf3ee', '#fdf8ef', '#f1e07a', '#f9e88c'))}
    M = {k: (mat(k + 'o', make=petal(*a), texel=1.35), mat(k + 'i', make=petal(b[0], b[1], b[2], b[3], 0.95), texel=1.5)) for k, (a, b) in K.items()}
    stem = mat('stem', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#7fae45'), (0.7, '#a9cf68')]), gloss=0.35), texel=0.55); wet = stem
    leaf = mat('leaf', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(n.noise(0.02, 3), [(0.3, '#4f8f2a'), (0.7, '#7fb842')]), '#a9cf6a', n.mul(n.wave(0.06, 'X', at=n.vec(u, 0, 0)), 0.35)), gloss=0.35))(*n.xyz(n.uv())), texel=0.7); sta = mat('stamen', '#b8486a', 0.2, texel=0.6)
    r = random.Random(11)
    def bloom(i, k, at, d, size=0.046, spin=0.0, open_=1.0):
        R = aim(d, spin); at = np.array(at); wv = lambda v, k=0: np.interp(v, [0, 0.12, 0.35, 0.62, 0.82, 0.93, 1.0], [0.14, 0.32, 0.72, 1.0, 0.72, 0.40, 0.05] if k else [0.12, 0.24, 0.62, 1.0, 0.92, 0.60, 0.10])
        for j in range(6):
            inner = j % 2; a = math.radians(j * 60 + r.uniform(-6, 6)); L = size * (1.02 if inner else 1.0) * r.uniform(0.94, 1.06); W = size * (0.245 if inner else 0.44); lift = r.uniform(-0.05, 0.10); tw = r.uniform(-0.12, 0.12)
            def f(U, V, a=a, L=L, W=W, inner=inner, lift=lift, tw=tw):
                x = U * W * wv(V, inner); y = L * (0.05 + (0.95 if inner else 0.90) * V ** 1.25) * (0.80 + 0.2 * open_); z = L * (0.86 * V ** 0.85 - (0.40 - lift) * V ** 2.6) * (1.25 - 0.25 * open_) * (1.06 if inner else 1.0) + (0.0022 if inner else 0) + W * 0.42 * (U * wv(V, inner)) ** 2 + x * tw; return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z
            sheet(f'p{i}_{j}', f, M[k][inner], 2, 6, at, R, 0.85)
        for j in range(3):
            a = math.radians(j * 120 + 40 + spin); sheet(f's{i}_{j}', lambda U, V, a=a: (U * 0.0009 * math.cos(a) - math.sin(a) * size * (0.05 + 0.30 * V ** 1.6), U * 0.0009 * math.sin(a) + math.cos(a) * size * (0.05 + 0.30 * V ** 1.6), size * (0.10 + 0.72 * V)), sta, 1, 2, at, R)
        return at - R[:, 2] * 0.002
    B = [('pink', (0.0375, -0.066, 0.244), (0.12, -1, 0.12), 0.051, 0), ('rose', (-0.044, -0.012, 0.340), (-0.35, -0.75, 0.75), 0.048, 20), ('rose', (0.020, -0.034, 0.318), (0.15, -0.85, 0.65), 0.048, 50), ('orange', (0.076, -0.030, 0.300), (0.55, -0.85, 0.35), 0.045, 10), ('yellow', (-0.092, -0.010, 0.304), (-0.8, -0.6, 0.45), 0.047, 30), ('white', (-0.108, -0.030, 0.228), (-0.85, -0.7, -0.05), 0.046, 0),
        ('pink', (-0.045, -0.064, 0.203), (-0.35, -0.95, -0.25), 0.045, 25), ('white', (-0.012, -0.058, 0.276), (-0.25, -1, 0.3), 0.043, 40), ('orange', (0.128, -0.010, 0.240), (1, -0.45, 0.1), 0.046, 15), ('yellow', (0.070, 0.018, 0.338), (0.5, 0.1, 0.9), 0.045, 0), ('white', (0.030, 0.062, 0.300), (0.25, 0.9, 0.5), 0.045, 20), ('pink', (-0.058, 0.060, 0.268), (-0.5, 0.9, 0.3), 0.048, 35), ('orange', (0.070, 0.060, 0.236), (0.6, 0.9, 0.0), 0.045, 5)]
    for i, (k, at, d, sz, sp) in enumerate(B):
        e = bloom(i, k, at, d, sz * 1.16, sp, 0.35); a = r.uniform(0, TAU); q = r.uniform(0.004, 0.017); f = Vector(d).normalized(); a2 = math.atan2(at[1], at[0]); foot = (math.cos(a2 + math.pi) * 0.016 + r.uniform(-0.006, 0.006), math.sin(a2 + math.pi) * 0.012 + r.uniform(-0.005, 0.005), 0.050 + r.uniform(-0.012, 0.022))
        tube(f'st{i}', [foot, (math.cos(a2) * 0.006 + r.uniform(-0.006, 0.006), math.sin(a2) * 0.006 + r.uniform(-0.006, 0.006), 0.155), (math.cos(a2) * 0.021, math.sin(a2) * 0.021, 0.205), tuple(e * 0.55 + np.array((math.cos(a2) * 0.021, math.sin(a2) * 0.021, 0.205)) * 0.45 - np.array(f) * 0.008), tuple(e)], [0.0033, 0.0030, 0.0028, 0.0020, 0.0034], stem, 10, 4, 5, 1)
    # closed buds, green at the tip
    bud = mat('bud', make=lambda n: (lambda u, v, w: dict(col=n.ramp(n.add(v, n.mul(n.noise(0.006, 2), 0.2)), [(0.1, '#7fa845'), (0.45, '#d9d29a'), (0.8, '#e9d7b4'), (1.0, '#8aa84a')]), gloss=0.3))(*n.xyz(n.uv())), texel=0.8)
    for i, (at, d, foot) in enumerate((((-0.142, -0.004, 0.292), (-1, -0.2, 0.05), (-0.05, 0, 0.268)), ((0.040, -0.004, 0.352), (0.55, -0.1, 0.9), (0.02, 0, 0.29)), ((0.108, -0.022, 0.284), (0.9, -0.2, 0.1), (0.05, -0.01, 0.262)), ((-0.080, -0.036, 0.243), (-0.8, -0.3, -0.3), (-0.03, -0.015, 0.232)), ((0.010, 0.050, 0.345), (0.1, 0.4, 1), (0.01, 0.02, 0.28)))):
        o = lathe(f'bud{i}', [(0.0015, 0), (0.0062, 0.006), (0.0078, 0.014), (0.0060, 0.025), (0.0012, 0.034)], bud, 24, 6); place(o, at, upto(Vector(d))); tube(f'bs{i}', [foot, tuple((np.array(foot) + np.array(at)) / 2 + np.array((0, 0, 0.004))), at], [0.0016, 0.0014, 0.0016], stem, 8, 3, 4, 1)
    for i, (P, w) in enumerate((([(-0.020, -0.018, 0.215), (-0.050, -0.046, 0.238), (-0.078, -0.052, 0.285)], 0.030), ([(-0.085, -0.005, 0.27), (-0.112, -0.012, 0.310), (-0.133, -0.015, 0.350)], 0.011), ([(0.060, -0.030, 0.232), (0.095, -0.040, 0.222), (0.118, -0.042, 0.190)], 0.016), ([(0.015, -0.03, 0.212), (0.045, -0.058, 0.205), (0.072, -0.060, 0.193)], 0.018), ([(-0.03, -0.02, 0.24), (-0.052, -0.050, 0.275), (-0.062, -0.052, 0.300)], 0.016), ([(0.09, -0.01, 0.25), (0.125, -0.035, 0.278), (0.165, -0.030, 0.262)], 0.012), ([(0.03, 0.02, 0.30), (0.052, -0.01, 0.348), (0.095, -0.012, 0.360)], 0.013), ([(-0.02, 0.02, 0.21), (-0.050, 0.055, 0.215), (-0.095, 0.070, 0.200)], 0.024), ([(0.02, 0.02, 0.21), (0.020, 0.062, 0.232), (0.008, 0.090, 0.262)], 0.026), ([(-0.09, 0.01, 0.27), (-0.125, 0.02, 0.268), (-0.158, 0.012, 0.282)], 0.012), ([(-0.03, -0.045, 0.23), (-0.045, -0.078, 0.236), (-0.052, -0.092, 0.262)], 0.012), ([(0.03, 0.03, 0.22), (0.085, 0.04, 0.205), (0.115, 0.035, 0.180)], 0.018))): leafy(f'lf{i}', P, w, leaf)
    # the vase: clear, a teardrop, water a bit over half way up
    G = mat('glass', gloss=1.1, glass=('#f1f8f9', 0.14)); prof = [(0, 0.004), (0.026, 0.0008), (0.0305, 0), (0.0400, 0.0090), (0.0478, 0.0280), (0.0492, 0.0450), (0.0455, 0.0680), (0.0370, 0.0980), (0.0285, 0.1280), (0.0236, 0.1560), (0.0240, 0.1760), (0.0275, 0.1920), (0.0310, 0.2000)]
    lathe('vase', prof, G, 64, 28, smooth=180); lathe('water', [(0, 0.0065), (0.030, 0.0065), (0.0375, 0.0100), (0.0455, 0.0280), (0.0470, 0.0450), (0.0434, 0.0680), (0.0350, 0.0970), (0.0318, 0.1090), (0, 0.1090)], mat('water', gloss=1.1, glass=('#e6f3f5', 0.14)), 64, 24, smooth=60); torus('lip', 0.0310, 0.0009, mat('lip', gloss=1.1, glass=('#f4fbfc', 0.40)), (0, 0, 0.2000), seg=64, side=8, lo=(28, 4))


@thing('winter-flowers', tex=384, tris=3500, ref='winter-flowers', view=(0, 5), cage=0.003, origin=(0, 0, 0), ao=0.3)
def winter_flowers():
    r = random.Random(5)
    # the vase: white, matt, ribbed from top to bottom
    prof = curve([(0.0335, 0.0), (0.0425, 0.0060), (0.0480, 0.0250), (0.0480, 0.0420), (0.0430, 0.0680), (0.0350, 0.0980), (0.0290, 0.1220), (0.0275, 0.1330)], 6); RB = 30
    def vase(U, V): i = V * (len(prof) - 1); P = np.array(prof); R = np.interp(i, range(len(P)), P[:, 0]); Z = np.interp(i, range(len(P)), P[:, 1]); a = U * TAU; k = 1 - np.abs(np.sin(a * RB / 2)); fade = np.interp(Z, [0, 0.006, 0.129, 0.133], [0.2, 1, 1, 0.3]); R = R - 0.0021 * k ** 1.6 * fade; return np.sin(a) * R, -np.cos(a) * R, Z
    CH = mat('china', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#f3f2f0'), (0.7, '#f8f7f5')]), gloss=0.28)); grid('vase', vase, 360, 48, CH, lo=(30, 7), wrap=True, smooth=180)
    lathe('inside', [(0.0262, 0.133), (0.0240, 0.115), (0, 0.112)], mat('dark', '#6b6866'), 24, None); lathe('foot', [(0, 0.0004), (0.0335, 0.0002)], CH, 24, None)
    for nm in ('foot',): o = bpy.data.objects[nm]; b = bmesh.new(); b.from_mesh(o.data); [f.normal_flip() for f in b.faces if f.normal.z > 0]; b.to_mesh(o.data); b.free()
    # the rose: petals wound round a pink heart, the outer ones wide open
    def rosy(n):
        u, v, _ = n.xyz(n.uv()); x, y, z = n.xyz(); d = n.math('SQRT', n.add(n.math('POWER', n.math('SUBTRACT', x, 0.015), 2.0), n.math('POWER', n.math('SUBTRACT', z, 0.193), 2.0))); c = n.ramp(n.map(d, 0.003, 0.034, 0, 1), [(0, '#e9a08a'), (0.28, '#f6d3c2'), (0.6, '#fbf0e6'), (1, '#fcf9f4')]); return dict(col=n.mix(c, '#fffdf9', n.mul(n.map(v, 0.8, 1.0), 0.6)), gloss=0.18, bump=n.bump(n.noise(0.004, 3), 0.0002))
    RS = mat('rose', make=rosy, texel=1.3); at = np.array((0.015, -0.040, 0.193)); R = aim((0.02, -1, 0.22))
    # (each ring: how many, how far out, how high its edge, half its width in radians, how far it leans open)
    ring = [(3, 0.0070, 0.0300, 1.25, 0.00, 2), (3, 0.0120, 0.0290, 1.15, 0.06, 3), (4, 0.0190, 0.0265, 0.98, 0.20, 3), (5, 0.0285, 0.0220, 0.86, 0.45, 3), (5, 0.0410, 0.0140, 0.86, 0.75, 4), (6, 0.0565, 0.0030, 0.74, 1.00, 4)]
    for k, (cnt, rad, top, w, lean, nv) in enumerate(ring):
        for j in range(cnt):
            a0 = j / cnt * TAU + k * 0.62 + r.uniform(-0.10, 0.10); dz = r.uniform(-0.0012, 0.0012); cr = r.uniform(-1, 1)
            def f(U, V, a0=a0, rad=rad * r.uniform(0.95, 1.05), top=top, w=w, dz=dz, lean=lean, cr=cr, k=k):
                edge = 1 - 0.34 * np.abs(U) ** 2.4 * (0.35 + 0.65 * (k > 1)); v = V * edge; h = np.sin(v * math.pi / 2) ** 0.75; q = rad * (0.30 + 0.70 * v ** (0.55 if k < 3 else 0.85)); roll = np.clip(v - 0.70, 0, 1) / 0.30; z = -0.012 + (top + 0.012 + dz) * h - roll ** 2 * (0.0012 + 0.0055 * lean) + np.sin(U * 2.6 + cr * 3) * 0.0014 * v * (k > 1) + 0.0010 * k * (U > 0) * U; q = q + roll ** 2 * 0.0024 + U * 0.0011 * (1 + 0.4 * k); a = a0 + U * w * (0.62 + 0.38 * np.minimum(1, v * 2.2)); return np.cos(a) * q, np.sin(a) * q, z
            sheet(f'r{k}_{j}', f, RS, 4, nv, at, R)
    o = lathe('heart', [(0.0050, 0.010), (0.0058, 0.020), (0.0046, 0.0265), (0.0022, 0.0285), (0, 0.0270)], RS, 24, 8); warp(o, lambda P: P @ R.T + at)
    # the fir, frosted: each sprig's a flat comb of needles and another across it, all one piece
    frost = mat('needle', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(n.noise(0.006, 3), [(0.3, '#55655f'), (0.6, '#7d8b85')]), '#f3f5f5', n.mul(n.map(n.add(n.mul(v, 0.55), n.mul(n.noise(0.0025, 3), 0.8)), 0.50, 0.90), 0.95)), gloss=0.15))(*n.xyz(n.uv())), texel=0.75); twig = mat('twig', make=lambda n: dict(col=n.ramp(n.noise(0.003, 3), [(0.3, '#6a5a4c'), (0.7, '#cfc8c0')]), gloss=0.1), texel=0.5)
    def fir(nm, P, ln, count, face=(0, -1, 0), tilt=(-38, 38)):
        C = np.array(curve(P, 10)); T = np.linspace(0.06, 1, count); L = lambda t: np.array([np.interp(t * (len(C) - 1), range(len(C)), C[:, i]) for i in range(3)])
        for q, tl in enumerate(tilt):
            V, F, U = [], [], []
            for i, t in enumerate(T):
                p, d = L(t), L(min(1, t + 0.02)) - L(max(0, t - 0.02)); d /= np.linalg.norm(d); s = np.cross(d, face); s /= np.linalg.norm(s); s = np.array(Matrix.Rotation(math.radians(tl), 3, Vector(d)) @ Vector(s)); g = d * (ln * 0.048)
                for sg in (-1, 1): l = ln * r.uniform(0.85, 1.1) * (1 - 0.45 * max(0, t - 0.7) / 0.3) * (0.75 + 0.25 * min(1, t / 0.15)); slant = 0.75 + 0.9 * max(0, t - 0.8) / 0.2; tip = p + s * sg * l * 0.80 + d * l * slant * 0.62 + np.cross(s, d) * r.uniform(-0.1, 0.1) * l; k = len(V); V += [p - g, p + g, tip]; F.append((k, k + 1, k + 2) if sg > 0 else (k + 1, k, k + 2)); U += [(0, 0), (1, 0), (0.5, 1)]
            o = mesh(f'{nm}{q}', V, F, frost, 180, U); LOW[o.name] = 'same'
        tube(nm + 't', P, [0.0016] * (len(P) - 1) + [0.0007], twig, 8, 3, 4, 1)
    fir('f0', [(0.066, 0.004, 0.245), (0.072, 0.002, 0.310), (0.075, 0, 0.372)], 0.036, 32); fir('f1', [(0.068, 0.003, 0.262), (0.040, -0.004, 0.300), (0.010, -0.008, 0.328)], 0.030, 24); fir('f2', [(0.070, 0.003, 0.258), (0.110, -0.004, 0.282), (0.152, -0.010, 0.306)], 0.030, 26); fir('f3', [(0.030, 0.002, 0.165), (0.082, -0.004, 0.196), (0.142, -0.012, 0.222)], 0.028, 24); fir('f4', [(0.060, 0.000, 0.185), (0.102, -0.010, 0.178), (0.146, -0.016, 0.160)], 0.026, 20)
    fir('f5', [(0.010, 0.012, 0.150), (-0.010, 0.050, 0.215), (-0.022, 0.070, 0.280)], 0.034, 17, (0, 1, 0)); tube('ftr', [(0.004, 0.004, 0.110), (0.030, 0.004, 0.170), (0.060, 0.004, 0.225), (0.066, 0.004, 0.250)], [0.0026, 0.0024, 0.0021, 0.0018], twig, 8, 4, 4, 1)
    # red berries with frost on them, on twiggy stalks
    berry = mat('berry', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.008, 2), [(0.3, '#a80f22'), (0.7, '#d5273a')]), '#fdeef0', n.mul(n.map(n.add(n.noise(0.0022, 4, 0.75), n.mul(n.noise(0.009, 2), 0.4)), 0.68, 0.86), 0.75)), gloss=0.6), texel=0.6)
    hub = (-0.050, -0.020, 0.172)
    for i, (x, z, y) in enumerate(((-0.099, 0.222, -0.022), (-0.086, 0.218, -0.034), (-0.068, 0.217, -0.028), (-0.055, 0.216, -0.040), (-0.101, 0.202, -0.030), (-0.093, 0.190, -0.042), (-0.079, 0.200, -0.046), (-0.056, 0.196, -0.046), (-0.081, 0.180, -0.040), (-0.087, 0.166, -0.030), (-0.066, 0.183, -0.050), (-0.064, 0.166, -0.046), (-0.050, 0.182, -0.050), (-0.080, 0.208, -0.005))):
        q = 0.0078 * r.uniform(0.88, 1.05); lathe(f'b{i}', [(0, z - q), (q * 0.75, z - q * 0.66), (q, z), (q * 0.75, z + q * 0.66), (0, z + q)], berry, 7, None, smooth=180); place(bpy.data.objects[f'b{i}'], (x, y, 0)); i % 2 or tube(f'bs{i}', [hub, ((x + hub[0]) / 2, (y + hub[1]) / 2, (z + hub[2]) / 2 + 0.005), (x, y, z)], 0.0010, twig, 6, 3, 3, 1)
    tube('bst', [(0, 0, 0.11), (-0.030, -0.012, 0.150), hub], [0.0022, 0.0018, 0.0014], twig, 8, 3, 4, 1)
    for i, (x, z) in enumerate(((0.043, 0.319), (0.046, 0.276), (0.058, 0.262), (0.041, 0.258), (0.045, 0.240), (0.002, 0.262), (-0.006, 0.254))): q = 0.0042; o = ball(f'tb{i}', q, berry, (x, -0.016, z), sub=2, lo=1)
    tube('tbs', [(0.020, -0.004, 0.180), (0.042, -0.012, 0.250), (0.043, -0.015, 0.318)], [0.0010, 0.0008, 0.0006], twig, 6, 3, 3, 1)
    # white woolly bobbles
    wool = mat('wool', make=lambda n: (lambda g: dict(col=n.ramp(g, [(0.3, '#cfccca'), (0.5, '#efedeb'), (0.7, '#ffffff')]), gloss=0.1, bump=n.bump(g, 0.0020)))(n.noise(0.0030, 4, 0.75)), texel=0.7)
    for i, (x, z, q, y) in enumerate(((-0.135, 0.326, 0.0112, -0.006), (-0.122, 0.281, 0.0128, -0.012), (-0.136, 0.250, 0.0120, -0.002), (-0.099, 0.276, 0.0088, 0.004), (-0.059, 0.262, 0.0135, -0.010), (-0.060, 0.262, 0.0110, 0.050))): puff(ball(f'w{i}', q, wool, (x, y, z), sub=4, lo=1), lambda p, k: noise(p, 0.005, 5, 3) * 0.0011)
    for i, P in enumerate(([(0, 0, 0.11), (-0.045, 0, 0.205), (-0.095, -0.004, 0.240), (-0.136, -0.003, 0.250)], [(-0.080, -0.003, 0.232), (-0.110, -0.006, 0.262), (-0.122, -0.012, 0.281), (-0.135, -0.006, 0.326)], [(-0.045, 0, 0.205), (-0.060, -0.004, 0.240), (-0.059, -0.010, 0.262)], [(-0.070, -0.002, 0.226), (-0.090, 0.002, 0.255), (-0.099, 0.004, 0.276)], [(0, 0.004, 0.11), (-0.030, 0.030, 0.190), (-0.060, 0.050, 0.262)], [(-0.122, -0.012, 0.281), (-0.150, -0.008, 0.292), (-0.165, -0.004, 0.300)])): tube(f'ws{i}', P, [0.0015, 0.0012, 0.0010, 0.0007][:len(P)], twig, 6, 3, 3, 1)
    # silver leaves, glittery, hanging at the right; a grey ferny sprig each side of the rose
    silver = mat('silver', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(n.noise(0.0016, 3, 0.8), [(0.3, '#c3c6c8'), (0.5, '#e4e6e7'), (0.7, '#ffffff')]), '#b4b8ba', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.02, 0.06, 0.7, 0)), gloss=0.5, bump=n.bump(n.noise(0.0012, 2), 0.0003)))(*n.xyz(n.uv())), texel=0.8)
    sp = np.array(curve([(0.030, -0.020, 0.150), (0.052, -0.034, 0.140), (0.068, -0.040, 0.118), (0.073, -0.040, 0.092)], 5))
    for i in range(9): p = sp[min(len(sp) - 1, 2 + int(i * 1.7))]; sg = 1 if i % 2 else -1; l = 0.030; q = (sg * 0.75, -0.25, -0.55 + 0.35 * (i < 4)) if i < 8 else (0.1, -0.1, -1); q = np.array(q) / np.linalg.norm(q); leafy(f'sl{i}', [tuple(p), tuple(p + q * l * 0.5 + np.array((0, -0.003, 0))), tuple(p + q * l)], 0.0145, silver, (0, -1, 0.3), 3)
    tube('sls', [tuple(p) for p in sp[::5]], 0.0009, twig, 6, 3, 3, 1)
    grey = mat('grey', make=lambda n: dict(col=n.ramp(n.noise(0.003, 3), [(0.3, '#7d8a83'), (0.7, '#d3dad6')]), gloss=0.12), texel=0.6)
    for i, (P, w, k) in enumerate((([(-0.020, -0.022, 0.135), (-0.044, -0.034, 0.138), (-0.066, -0.040, 0.128)], 0.012, 7), ([(-0.012, -0.010, 0.200), (-0.020, -0.018, 0.240), (-0.022, -0.020, 0.278)], 0.011, 8), ([(0.010, 0.02, 0.140), (0.04, 0.055, 0.170), (0.062, 0.070, 0.215)], 0.017, 8), ([(-0.010, 0.02, 0.135), (-0.050, 0.050, 0.150), (-0.085, 0.060, 0.150)], 0.015, 7))):
        C = np.array(curve(P, 8))
        for j in range(k):
            p = C[int((j + 0.6) / k * (len(C) - 1))]; d = C[min(len(C) - 1, int((j + 1.6) / k * (len(C) - 1)))] - p; d = d / max(1e-6, np.linalg.norm(d)); s = np.cross(d, (0, -1, 0)) ; s /= np.linalg.norm(s)
            for sg in (-1, 1): e = p + (s * sg * 0.8 + d * 0.7) * w * 1.6 * (1 - 0.5 * j / k); leafy(f'g{i}_{j}_{sg}', [tuple(p), tuple((p + e) / 2 + np.array((0, -0.001, 0))), tuple(e)], w * 0.42, grey, (0, -1, 0.1), 2, 0.2, 1)
        tube(f'gs{i}', P, 0.0008, grey, 6, 3, 3, 1)


# ------------------------------------------------------------------ the carriage clock
def brushed(name, along='z', a='#6f7174', b='#a9acaf', c='#d6d8da', gloss=0.55, texel=1.0):
    """brushed silver: fine lines running along x, y or z"""
    k = {'x': (0.02, 1, 1), 'y': (1, 0.02, 1), 'z': (1, 1, 0.02)}[along]
    return mat(name, make=lambda n: (lambda f, w: dict(col=n.ramp(n.add(n.mul(f, 0.80), n.mul(w, 0.20)), [(0.32, a), (0.5, b), (0.68, c)]), gloss=gloss, bump=n.bump(f, 0.00003)))(n.noise(0.0004, 2, 0.6, at=n.scale(n.obj(), k)), n.noise(0.011, 2, at=n.scale(n.obj(), k))), metal=True, texel=texel)
def hand(L, w, open_=True):
    """an old-fashioned clock hand pointing up, L long: a stem, a diamond, a point"""
    return f'M-3.500 12V{-L * .55}L{-w} {-L * .68}L-3.500 {-L * .84}L0 {-L}L3.500 {-L * .84}L{w} {-L * .68}L3.500 {-L * .55}V12Z'
@thing('carriage-clock', tex=384, tris=1300, ref='carriage-clock', view=(-16, 9), cage=0.002, origin=(0, 0, 0), unwrap=50)
def carriage_clock():
    V, H, Y, C = brushed('brushV', 'z', '#76797c', '#85888b', '#95989b'), brushed('brushH', 'x', '#a9acaf', '#b9bcbf', '#cacccf'), brushed('brushY', 'y', '#a9acaf', '#b9bcbf', '#cacccf'), mat('chrome', '#d3d6d8', 0.9, True)
    # the dial: Roman numerals leaning round it, a ring of minutes, two spade hands, a thin alarm hand and a second hand; ten past ten
    R = 226; T = []; cx, cy = 320, 520
    for i, s in enumerate(('XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')):
        T.append(f'<g transform="translate({cx} {cy}) rotate({i * 30}) translate(0 {-R + 52})"><text y="17" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="54" fill="#17181a" transform="scale({.80 if len(s) > 2 else .95} 1)">{s}</text></g>'); a = math.radians(i * 30); T.append(f'<text x="{cx + math.sin(a) * (R + 12):.1f}" y="{cy - math.cos(a) * (R + 12) + 7:.1f}" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="19" fill="#3a3b3e">{(i * 5) or 60}</text>')
    for i in range(60): T.append(f'<path d="M{cx} {cy - R + 5}v{11 if i % 5 else 16}" transform="rotate({i * 6} {cx} {cy})" stroke="#1d1e20" stroke-width="{2 if i % 5 else 4.5}"/>')
    face = svg('clockface', 640, 1064, f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8f8"/><stop offset="1" stop-color="#e9ebec"/></linearGradient></defs><rect width="640" height="1064" fill="url(#g)"/>' + f'<g transform="translate({cx} {cy}) scale(1.17) translate({-cx} {-cy})">' + ''.join(T) + f'</g><g transform="translate({cx} {cy}) scale(1.17)" fill="#141517"><path d="M-1.500 40L-.8 -176H.8L1.500 40Z" transform="rotate(148)" fill="#55575b"/><path d="M-2 0L-1 -196H1L2 0Z" transform="rotate(210)"/><path d="{hand(150, 13)}" transform="rotate(303)"/><path d="M0 -92L-7 -102L0 -116L7 -102Z" fill="#f2f3f3" transform="rotate(303)"/><path d="{hand(196, 12)}" transform="rotate(62)"/><path d="M0 -124L-6 -134L0 -148L6 -134Z" fill="#f2f3f3" transform="rotate(62)"/><circle r="17" fill="#3b3d41"/><circle r="11" cx="-2" cy="-2" fill="#7b7e83"/></g>')
    z0, z1 = 0.0098, 0.1162; box('body', (0.0660, 0.0380, z1 - z0 + 0.002), brushed('side', 'z', '#8d9093', '#9a9da0', '#a8abae', texel=0.7), (0, 0.002, (z0 + z1) / 2))
    F = mat('dial', make=lambda n: (lambda x, y, z: dict(col=n.img(face, n.vec(n.map(x, -0.032, 0.032, 0, 1, False), n.map(z, z0, z1, 0, 1, False), 0))[0], gloss=0.75))(*n.xyz()), texel=1.9); o = mesh('dial', [(-0.0330, -0.0174, z0), (0.0330, -0.0174, z0), (0.0330, -0.0174, z1), (-0.0330, -0.0174, z1)], [(0, 1, 2, 3)], F, None); same(o)
    for sx in (-1, 1):
        for sy in (-1, 1): box('pil%d%d' % (sx, sy), (0.0072, 0.0072, z1 - z0), V, (sx * 0.0362, sy * 0.0186 - (0.0005 if sy < 0 else -0.0015), (z0 + z1) / 2), r=0.0005, seg=3, lo=1)
    # the top and the foot, each two steps, polished on their edges
    def plate(nm, w, d, h, z, m=H, r=0.0010): box(nm, (w, d, h), m, (0, 0, z + h / 2), r=r, seg=3, lo=1)
    plate('t1', 0.0850, 0.0470, 0.0028, z1 - 0.0004); plate('t2', 0.0935, 0.0505, 0.0040, z1 + 0.0022, r=0.0014); plate('b1', 0.0880, 0.0480, 0.0030, 0.0074); plate('b2', 0.0950, 0.0520, 0.0042, 0.0034, r=0.0014)
    for sx in (-1, 1): box('ft%d' % sx, (0.0300, 0.0510, 0.0038), H, (sx * 0.0318, 0, 0.0019), r=0.0006, seg=2, lo=1)
    zt = z1 + 0.0062
    # the handle, standing up: posts, a bent rod, and a turned grip
    for sx in (-1, 1): lathe('post%d' % sx, [(0.0042, 0), (0.0042, 0.0036), (0.0034, 0.0042), (0, 0.0044)], C, 32, 12); place(bpy.data.objects['post%d' % sx], (sx * 0.0215, 0, zt))
    for sx in (-1, 1): tube('rod%d' % sx, [(sx * 0.0200, 0, zt + 0.0024), (sx * 0.0270, 0, zt + 0.0024), (sx * 0.0304, 0, zt + 0.0040), (sx * 0.0312, 0, zt + 0.0085), (sx * 0.0312, 0, zt + 0.0180), (sx * 0.0304, 0, zt + 0.0222), (sx * 0.0270, 0, zt + 0.0240), (sx * 0.0190, 0, zt + 0.0240)], 0.00155, C, 14, 6, 5, 1)
    P = [(0, -0.0245), (0.0021, -0.0243), (0.0026, -0.0228), (0.0019, -0.0212), (0.0029, -0.0194), (0.0031, -0.0178), (0.0021, -0.0160), (0.0021, -0.0148), (0.0032, -0.0130), (0.0026, -0.0114), (0.0030, -0.0105)]; P = P + [(r, -z) for r, z in P[::-1]]; g = lathe('grip', P, [C, mat('grip', make=lambda n: dict(col=n.mix('#2c2e31', '#7d8185', n.wave(0.0013, 'X')), gloss=0.7, bump=n.bump(n.wave(0.0013, 'X'), 0.0004)), metal=True)], 40, None, mats=[0] * 10 + [1] + [0] * 10); place(g, (0, 0, zt + 0.0240), (0, 90, 0))
    q = lathe('grip_lt', [(0, -0.0245), (0.0024, -0.0240), (0.0020, -0.0212), (0.0031, -0.0186), (0.0021, -0.0154), (0.0032, -0.0128), (0.0030, -0.0105), (0.0030, 0.0105), (0.0032, 0.0128), (0.0021, 0.0154), (0.0031, 0.0186), (0.0020, 0.0212), (0.0024, 0.0240), (0, 0.0245)], C, 10, None); place(q, (0, 0, zt + 0.0240), (0, 90, 0)); LOW.pop(q.name); LOW[g.name] = q
    # round the back: the plate and the winders
    same(box('bplate', (0.0560, 0.0010, 0.0900), mat('bplate', '#c9cbcd', 0.35), (0, 0.0213, 0.063)))
    for i, (x, z, q) in enumerate(((0, 0.080, 0.0062), (-0.016, 0.095, 0.0036), (0.016, 0.095, 0.0036))): cyl('k%d' % i, q, q * 0.92, 0.0040, mat('knob', '#2a2b2e', 0.45), (x, 0.0212, z), (-90, 0, 0), 32, 10, 0.0005)
    same(box('batt', (0.030, 0.0010, 0.030), mat('batt', '#b4b7b9', 0.35), (0, 0.0221, 0.040)))


# ------------------------------------------------------------------ the desk lamp
@thing('desk-lamp', tex=256, tris=1500, ref='desk-lamp', view=(0, 4), cage=0.002, origin=(0, 0, 0))
def desk_lamp():
    B = mat('satin', make=lambda n: dict(col=n.ramp(n.noise(0.03, 2), [(0.3, '#0b0b0d'), (0.7, '#111113')]), gloss=0.55, bump=n.bump(n.noise(0.0007, 2), 0.00005))); L = lambda nm, p, n=28, m=B, s=40: lathe(nm, p, m, n, None, smooth=s)
    L('base', [(0, 0.0004), (0.0715, 0), (0.0745, 0.0060), (0.0745, 0.0165), (0.0710, 0.0236), (0.0200, 0.0282), (0.0115, 0.0310), (0.0092, 0.0430), (0, 0.0434)], 28, s=60)
    J1, J2 = (-0.062, 0, 0.278), (0.046, 0, 0.424); pole = lambda nm, a, b, r0, n=12: (lambda o, d: place(o, a, upto(d)))(L(nm, [(0, 0), (r0, 0), (r0, (Vector(b) - Vector(a)).length), (0, (Vector(b) - Vector(a)).length)], n), Vector(b) - Vector(a))
    tube('pole', [(0, 0, 0.036), (0, 0, 0.100), (0, 0, 0.152), (-0.0020, 0, 0.166), (-0.0085, 0, 0.180), (-0.035, 0, 0.2275), J1], 0.0060, B, 16, 8, 5, 1); pole('arm', J1, J2, 0.0055, 9)
    # the joints: a ball with a screw through it and a wing nut
    for i, J in enumerate((J1, J2)):
        o = L('j%d' % i, [(0, -0.0105), (0.0088, -0.0105), (0.0122, -0.0035), (0.0122, 0.0035), (0.0088, 0.0105), (0, 0.0105)], 12, s=60); place(o, J, (90, 0, 0)); o = L('n%d' % i, [(0, -0.0165), (0.0050, -0.0155), (0.0050, 0.0155), (0, 0.0165)], 8); place(o, J, (90, 0, 0))
        d = (Vector(J2) - Vector(J1)).normalized(); s = 1 if i == 0 else -1; o = L('c%d' % i, [(0.0082, 0), (0.0082, 0.020), (0.0055, 0.0240)], 10); place(o, tuple(Vector(J) + d * s * 0.005), upto(d * s))
    # the shade: a neck, a wide bell, white inside; tipped a little out
    tilt = -15; top = (0.0985, 0, 0.4805); D = Matrix.Rotation(math.radians(tilt), 3, 'Y') @ Vector((0, 0, -1)); on = lambda o: place(o, top, (0, tilt, 0))
    on(L('bell', [(0.0660, -0.1130), (0.0640, -0.1000), (0.0570, -0.0862), (0.0440, -0.0730), (0.0290, -0.0640), (0.0222, -0.0540), (0.0158, -0.0100)], 28, s=70)); on(L('cap', [(0.0158, -0.0100), (0.0108, -0.0080), (0.0105, 0.0004), (0, 0.0014)], 16)); W = mat('white', '#f4f2ec', 0.3)
    on(L('inner', [(0.0120, -0.0600), (0.0290, -0.0662), (0.0430, -0.0745), (0.0558, -0.0872), (0.0628, -0.1005), (0.0660, -0.1130)][::-1], 28, W, 70)); b = bmesh.new(); me = bpy.data.objects['inner'].data; b.from_mesh(me); bmesh.ops.reverse_faces(b, faces=b.faces) if sum(f.normal.dot(Vector((f.calc_center_median().x - (top[0] + D.x * 0.09), f.calc_center_median().y, 0))) for f in b.faces) > 0 else None; b.to_mesh(me); b.free()
    on(L('socket', [(0, -0.0560), (0.0130, -0.0560), (0.0130, -0.0650), (0.0105, -0.0660), (0, -0.0660)][::-1], 14, mat('sock', '#dedbd2', 0.3))); o = ball('bulb', 0.0215, mat('bulb', '#fff0c8', 0.6), sub=3, lo=2); LOW.pop(o.name); [bpy.data.objects.remove(z) for z in list(bpy.data.objects) if z.name == 'bulb_lo']; o['tris'] = 160; place(o, (0, 0, -0.0830), (0, 0, 0), (1, 1, 1.08)); on(o); LOW[o.name] = None; LOW.pop(o.name)
    # the arm's end, held to the neck
    pole('link', J2, (0.1010, 0, 0.4335), 0.0050, 10); on(L('band', [(0.0207, -0.0425), (0.0214, -0.0410), (0.0202, -0.0310), (0.0186, -0.0300)], 14))
    onto(box('switch', (0.0090, 0.0160, 0.0022), mat('sw', '#26262a', 0.5), (0.045, 0, 0.0278), (0, 4, 0), r=0.0010))


# ------------------------------------------------------------------ the box of chocolates
@thing('choc-box', tex=384, tris=2100, ref='choc-box', view=(0, 42), ao=0.55, cage=0.0022, origin=(0, 0, 0), unwrap=50)
def choc_box():
    W, H, IN = 0.120, 0.040, 0.0930; pt = 0.0445; TOP = 0.0368
    # the box: black card, its corners folded over on the slant; a cream band one side and a green one the other
    def card(n):
        x, y, z = n.xyz(); ax, ay = n.math('ABSOLUTE', x), n.math('ABSOLUTE', y); fold = n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', ax, ay)), 0.0002, 0.0010, 1, 0), n.map(z, H - 0.002, H - 0.0008)); band = n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', y, 0.030)), 0.0195, 0.0200, 1, 0), n.math('GREATER_THAN', ax, 0.0925)); c = n.mix(n.mix('#202123', '#2c2d30', n.noise(0.03, 3)), '#5a5c60', n.mul(fold, 0.6)); c = n.mix(c, n.mix('#efeec0', '#7cc81e', n.math('GREATER_THAN', x, 0.0)), band); return dict(col=c, gloss=0.30, bump=n.bump(n.add(n.mul(fold, -1.0), n.mul(band, 0.5)), 0.0005))
    K = mat('card', make=card, texel=0.75); o = slab2('box', rr(2 * W, 2 * W, 0.0012, 2), rr(2 * W, 2 * W, 0.0012, 1), H, K, bevel=0.0010, seg=3, holes=([rr(2 * IN, 2 * IN, 0.004, 3)[::-1]], [rr(2 * IN, 2 * IN, 0.0005, 1)[::-1]])); place(o, (0, 0, H / 2), (90, 0, 0)); same(mesh('floor', [(-IN - 0.002, -IN - 0.002, 0.0012), (-IN - 0.002, IN + 0.002, 0.0012), (IN + 0.002, IN + 0.002, 0.0012), (IN + 0.002, -IN - 0.002, 0.0012)], [(0, 1, 2, 3)], mat('under', '#1c1d1f', 0.3, texel=0.25), None))
    # the gold tray: sixteen cups with pleated sides, the pleats running out over the top
    def gold(n):
        x, y, z = n.xyz(); cell = lambda q: n.mul(n.math('SUBTRACT', n.math('FRACT', n.add(n.mul(q, 1 / pt), 2.0)), 0.5), pt); dx, dy = cell(x), cell(y); a = n.math('ARCTAN2', dx, dy); r = n.math('SQRT', n.add(n.mul(dx, dx), n.mul(dy, dy))); inside = n.mul(n.map(n.math('ABSOLUTE', x), 2 * pt - 0.0006, 2 * pt, 1, 0), n.map(n.math('ABSOLUTE', y), 2 * pt - 0.0006, 2 * pt, 1, 0)); pl = n.math('ABSOLUTE', n.math('SINE', n.mul(a, 22.0))); pl = n.mul(pl, n.mul(inside, n.map(r, 0.0118, 0.0135)))
        deep = n.map(z, TOP - 0.020, TOP - 0.001, 0, 1, False); c = n.ramp(n.add(n.mul(deep, 0.62), n.mul(pl, 0.38)), [(0.0, '#e6dbb0'), (0.22, '#e3cb84'), (0.55, '#f0d081'), (1.0, '#fff1c4')]); crinkle = n.noise(0.0025, 2); return dict(col=c, gloss=0.72, bump=n.bump(n.add(pl, n.mul(crinkle, 0.12)), 0.0011))
    G = mat('gold', make=gold, metal=True, texel=1.15); V, F = [], []; k = 12; add = lambda *p: (V.append(p), len(V) - 1)[1]
    def cup(cx, cy, sq):
        ring = lambda r, z, s: [add(cx + math.cos((i + 0.5) / k * TAU) * r * s_(i, s), cy + math.sin((i + 0.5) / k * TAU) * r * s_(i, s), z) for i in range(k)]; s_ = lambda i, s: 1 + s * (0.5 - 0.5 * math.cos(((i + 0.5) / k * TAU) * 4)) ** 1.5
        h = pt / 2; A, C_ = ring(0.0194, TOP - 0.0010, 0.10 * (1 + sq)), ring(0.0150, TOP - 0.0205, 0.14 * (1 + sq))
        for P, Q in ((A, C_),): F.extend((P[i], Q[i], Q[(i + 1) % k], P[(i + 1) % k]) for i in range(k))
        F.append(tuple(C_)); E = [add(cx + sx * h, cy + sy * h, TOP) for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1))]; M = [add(cx + sx * h, cy + sy * h, TOP - 0.0008) for sx, sy in ((0, 1), (-1, 0), (0, -1), (1, 0))]
        # (round each quarter: the corner, then the middle of the next side)
        for q in range(4):
            a, b, c = A[q * 3], A[q * 3 + 1], A[q * 3 + 2]; m0, m1 = M[(q + 3) % 4], M[q]; F.extend(((m0, a, A[q * 3 - 1]) if 0 else (m0, a, b)[:0] or (m0, E[q], b, a), (E[q], m1, c, b), (m1, A[(q * 3 + 3) % k], c)))
    lay = [['round', '', 'swirl', 'shell'], ['tear', 'leaf', 'shell', 'square'], ['round', 'arch', '', 'shell'], ['tear', '', 'shell', '']]
    for j in range(4):
        for i in range(4): cup((i - 1.5) * pt, (1.5 - j) * pt, 0.8 if lay[j][i] in ('square', '') else 0.0)
    # its flat edge and the rolled rim round the outside
    o = mesh('tray', V, [f for f in F if len(set(f)) > 2], G, 35); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); [f.normal_flip() for f in b.faces if f.normal.z < -0.001]; b.to_mesh(o.data); b.free(); shade(o, 35); same(o)
    e = 2 * pt; prof = [(0, TOP), (0.0012, TOP + 0.0004), (0.0020, TOP + 0.0022), (0.0034, TOP + 0.0024), (IN - e, TOP + 0.0006)]; RV, RF = [], []
    for d, z in prof: RV += [(sx * (e + d), sy * (e + d), z) for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for p in range(len(prof) - 1): RF += [(p * 4 + q, p * 4 + 4 + q, p * 4 + 4 + (q + 1) % 4, p * 4 + (q + 1) % 4) for q in range(4)]
    same(mesh('rim', RV, RF, mat('rimgold', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#eecb78'), (0.7, '#fbe9b2')]), gloss=0.8), metal=True), 50))
    # the chocolates that are left
    CH = mat('choc', make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.008, 4), 0.7), n.mul(n.noise(0.0015, 2), 0.3)), [(0.3, '#331a12'), (0.55, '#4a281c'), (0.8, '#633a2a')]), gloss=0.62, bump=n.bump(n.noise(0.003, 3), 0.0002)), texel=1.2); z0 = TOP - 0.0195; rn = random.Random(8)
    for j in range(4):
        for i in range(4):
            t = lay[j][i]; nm = f'c{j}{i}'; at = ((i - 1.5) * pt, (1.5 - j) * pt, z0)
            if not t: continue
            if t == 'square': o = box(nm, (0.0235, 0.0225, 0.0230), CH, (0, 0, 0.0115), r=0.0030, seg=5, lo=1, taper=(0.86, 0.86)); puff(o, lambda P, N: (np.sin(P[:, 0] * 260 + np.sin(P[:, 1] * 190) * 1.6) * 0.0005) * (P[:, 2] > 0.018)); place(o, at, (0, 0, 4), (1.13, 1.13, 1.04)); continue
            def f(P, t=t):
                x, y, z = P[:, 0], P[:, 1], P[:, 2]; a = np.arctan2(y, x); r = np.hypot(x, y)
                if t == 'round': d = S.egg(P, (0, 0, 0.0095), (0.0142, 0.0142, 0.0145)); d = d + np.maximum(0, np.sin(a * 3 + z * 260)) * 0.0013 * (z > 0.008)
                elif t == 'swirl': d = S.egg(P, (0, 0, 0.0090), (0.0168, 0.0130, 0.0150)); d = d - np.sin(x * 520 + y * 420 + z * 130) * 0.0013
                elif t == 'shell': d = S.join(0.004, S.egg(P, (0.0005, 0, 0.0090), (0.0160, 0.0140, 0.0165))); q = np.arctan2(y + 0.012, x + 0.013); d = d - np.abs(np.sin(q * 9.0 + r * 60)) * 0.0020 + 0.0009
                elif t == 'tear': d = S.join(0.008, S.egg(P, (0.0040, 0.0010, 0.0090), (0.0118, 0.0112, 0.0150)), S.rod(P, (0.002, 0, 0.0060), (-0.0135, -0.0050, 0.0055), 0.0070, 0.0040)); d = d - np.sin((y - x * 0.35) * 700 + z * 120) * 0.0012 * np.clip((z - 0.006) / 0.006, 0, 1)
                elif t == 'leaf': d = S.join(0.006, S.egg(P, (0, 0, 0.0080), (0.0165, 0.0112, 0.0130), (0, 0, 28)), S.rod(P, (0.006, 0.004, 0.0070), (0.0145, 0.0080, 0.0060), 0.0060, 0.0040)); d = d - np.maximum(0, np.cos(np.clip((r - 0.0085) / 0.0040, -1, 1) * math.pi)) * 0.0015 * (z > 0.010)
                else: d = S.box(P, (0, 0.0010, 0.0100), (0.0145, 0.0125, 0.0120), 0.0085); q = np.hypot(x, y + 0.0135 + (z - 0.004) * 0.15); d = d - np.sin(np.hypot(x, (z - 0.002)) * 1300) * 0.0010 * (y < 0.004) - np.sin(np.hypot(x, z) * 1500) * 0.0003
                return S.cut(0.0006, d, -(z - 0.0003) * -1) if False else np.maximum(d, 0.0002 - z)
            o = sdf(nm, f, (-0.021, -0.019, -0.002), (0.021, 0.019, 0.028), CH, 72, tris=76); place(o, at, (0, 0, rn.uniform(-14, 14)), (1.13, 1.13, 1.12))


# ------------------------------------------------------------------ the snow globe
@thing('snow-globe', tex=384, tris=2300, ref='snow-globe', view=(-8, 9), cage=0.0016, origin=(0, 0, 0), ao=0.6)
def snow_globe():
    # its base: dark wood, turned, with a worn gold line on each step
    wood = mat('wood', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.noise(0.004, 4, 0.7, at=n.scale(n.obj(), (1, 1, 5))), [(0.3, '#100b0a'), (0.55, '#1a1210'), (0.8, '#291b17')]), '#8a5a2c', n.mul(n.math('MAXIMUM', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', z, 0.0128)), 0.0002, 0.0006, 1, 0), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', z, 0.0322)), 0.0002, 0.0006, 1, 0)), n.map(n.noise(0.006, 3), 0.35, 0.6, 0.15, 0.9))), gloss=0.75))(*n.xyz()), texel=0.9)
    fine = [(0, 0.0012), (0.049, 0.0012), (0.0520, 0), (0.0542, 0.0012), (0.0545, 0.0060), (0.0535, 0.0085), (0.0528, 0.0092), (0.0530, 0.0110), (0.0518, 0.0126), (0.0500, 0.0130), (0.0494, 0.0140), (0.0486, 0.0230), (0.0478, 0.0300), (0.0478, 0.0320), (0.0486, 0.0326), (0.0486, 0.0350), (0.0474, 0.0366), (0.0440, 0.0372), (0, 0.0372)]
    o = lathe('base', fine, wood, 96, None); q = lathe('base_lt', [(0, 0.0012), (0.0520, 0), (0.0545, 0.0040), (0.0530, 0.0110), (0.0496, 0.0136), (0.0478, 0.0310), (0.0486, 0.0350), (0.0470, 0.0368), (0, 0.0372)], wood, 32, None); LOW.pop(q.name); LOW[o.name] = q
    zc, R = 0.0855, 0.0545
    # snow inside, a drift with a slope
    snow = mat('snow', make=lambda n: dict(col=n.ramp(n.noise(0.0014, 4, 0.8), [(0.3, '#d9e1e8'), (0.5, '#f4f7f9'), (0.65, '#ffffff')]), gloss=0.25, bump=n.bump(n.noise(0.0016, 3, 0.7), 0.0007))); gh = lambda x, y: 0.0500 + 0.0018 * np.sin(np.asarray(x) * 70 + 0.6) + 0.0016 * np.cos(np.asarray(y) * 85) + 0.0030 * np.exp(-((np.asarray(x) - 0.025) ** 2 + (np.asarray(y) + 0.01) ** 2) / 0.0004)
    def drift(U, V): a = U * TAU; r = np.interp(V, [0, 0.78, 1], [0, 0.0415, 0.0400]); r = np.where(V > 0.78, np.interp(V, [0.78, 1], [0.0415, 0.0290]), r); x, y = np.sin(a) * r, -np.cos(a) * r; return x, y, np.where(V > 0.78, np.interp(V, [0.78, 1], [0.0482, 0.0385]), gh(x, y) - 0.0020 * (r / 0.0415) ** 3)
    grid('drift', drift, 64, 28, snow, lo=(20, 5), wrap=True, smooth=180); o = bpy.data.objects['drift']
    for q in (o, LOW['drift']):
        b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6); up = sum(f.normal.z * f.calc_area() for f in b.faces); up < 0 and bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(q.data); b.free()
    # the house: brown boards, a red door, a round clock in the gable, little windows; snow on its roof
    win = lambda x, y, w=54, h=58: f'<rect x="{x - 5}" y="{y - 5}" width="{w + 10}" height="{h + 10}" fill="#e9e2d2"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#3c4b58"/><path d="M{x + w / 2} {y}v{h}M{x} {y + h / 2}h{w}" stroke="#e9e2d2" stroke-width="5"/><path d="M{x - 7} {y + h + 5}h{w + 14}v9h-{w + 14}z" fill="#fff"/>'; bd = '<rect width="{0}" height="400" fill="#8a6b4d"/>' + ''.join(f'<path d="M0 {y}H700" stroke="#66492f" stroke-width="4"/><path d="M0 {y + 5}H700" stroke="#a3835f" stroke-width="3"/>' for y in range(20, 400, 26))
    fr = svg('globe_front', 400, 400, bd.format(400) + f'<rect x="162" y="222" width="82" height="178" fill="#ece4d4"/><rect x="171" y="232" width="64" height="168" fill="#a8202a"/><rect x="180" y="244" width="46" height="60" fill="#7c141d"/><circle cx="226" cy="322" r="6" fill="#e2b85a"/>' + win(52, 262) + win(292, 262) + '<circle cx="200" cy="112" r="50" fill="#5a3a22"/><circle cx="200" cy="112" r="41" fill="#f0c58c"/><path d="M200 112V84M200 112L220 122" stroke="#4a2c18" stroke-width="7"/>'); sd = svg('globe_side', 700, 400, bd.format(700) + win(60, 250, 70, 70) + win(190, 250, 70, 70) + win(330, 250, 70, 70) + win(470, 250, 70, 70) + win(590, 250, 60, 70))
    HW, HD, HE, HR = 0.0100, 0.0170, 0.0125, 0.0245; FM = mat('hfront', make=lambda n: dict(col=n.img(fr)[0], gloss=0.2), texel=2.2); SM = mat('hside', make=lambda n: dict(col=n.img(sd)[0], gloss=0.2), texel=1.8); hv = lambda x, y, z: (x, y, z)
    V = [hv(-HW, -HD, 0), hv(HW, -HD, 0), hv(HW, -HD, HE), hv(0, -HD, HR), hv(-HW, -HD, HE), hv(-HW, HD, 0), hv(HW, HD, 0), hv(HW, HD, HE), hv(0, HD, HR), hv(-HW, HD, HE)]; F = [(0, 1, 2, 3, 4), (6, 5, 9, 8, 7), (1, 6, 7, 2), (5, 0, 4, 9)]; u = lambda x, z: (x / HW / 2 + 0.5, z / HR); UV = [u(-HW, 0), u(HW, 0), u(HW, HE), u(0, HR), u(-HW, HE)] * 2 + [(0, 0), (1, 0), (1, 0.5), (0, 0.5)] * 2
    house = mesh('house', V, F, [FM, SM], None, UV); [setattr(p, 'material_index', 0 if i < 2 else 1) for i, p in enumerate(house.data.polygons)]; same(house); T = []
    ro = mat('roof', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.0014, 3, 0.8), [(0.3, '#dbe3ea'), (0.6, '#ffffff')]), '#9a9c9c', n.map(n.noise(0.006, 3), 0.62, 0.72, 0, 0.6)), gloss=0.2, bump=n.bump(n.noise(0.002, 3), 0.0005)), texel=1.2); sl = math.atan2(HR - HE, HW); ln = math.hypot(HR - HE, HW) + 0.0034
    for sg in (-1, 1): o = box('roof%d' % sg, (ln, 2 * HD + 0.0050, 0.0017), ro, (0, 0, 0)); place(o, (sg * (ln / 2 - 0.0004) * math.cos(sl), 0, HR + 0.0011 - (ln / 2 - 0.0004) * math.sin(sl)), (0, sg * math.degrees(sl), 0)); T.append(o)
    T += [box('chim', (0.0036, 0.0036, 0.0085), mat('brick', make=lambda n: dict(col=n.ramp(n.noise(0.001, 2), [(0.3, '#6e4a38'), (0.7, '#93674e')]), gloss=0.1)), (0.0042, 0.0060, HR - 0.0005)), box('chims', (0.0042, 0.0042, 0.0010), snow, (0.0042, 0.0060, HR + 0.0042))]
    for o in [house] + T: place(o, (0.0030, -0.0030, 0.0494), (0, 0, -48), 1.0)
    # two snowy firs, and a bare tree
    fir = mat('fir', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(n.noise(0.0016, 3, 0.7), [(0.3, '#1c3b2c'), (0.6, '#33604a'), (0.8, '#54806a')]), '#ffffff', n.map(n.add(n.noise(0.0024, 3, 0.7), n.mul(n.noise(0.008, 2), 0.35)), 0.68, 0.80, 0, 0.95)), gloss=0.1, bump=n.bump(n.noise(0.0014, 3, 0.8), 0.0012)))(*n.xyz(n.uv())), texel=0.9)
    def firtree(nm, x, y, h, r):
        z = float(gh(x, y)) - 0.001; P = []; k = 5
        for t in range(k): a, b = t / k, (t + 1) / k; P += [(r * (1 - a) ** 0.9 * 1.02 + 0.0006, h * (0.08 + 0.92 * a) - 0.0010), (r * (1 - b) ** 0.9 * 0.78 + 0.0003, h * (0.08 + 0.92 * b))]
        P = [(0, h * 0.10)] + P[:-1] + [(0, h)]; o = lathe(nm, P, fir, 11, None, smooth=180); w = pts(o); rr2 = random.Random(nm); w[:, :2] *= np.array([[rr2.uniform(0.84, 1.16)] for _ in w]); w[:, 2] += [rr2.uniform(-0.0006, 0.0006) for _ in w]; setpts(o, w); place(o, (x, y, z)); same(cyl(nm + 't', 0.0011, 0.0011, h * 0.14, bk, (x, y, z), seg=5, lo=None))
    bk = mat('bark', '#5a4634', 0.1, texel=0.5); firtree('fir1', 0.0330, 0.0060, 0.0400, 0.0105); firtree('fir2', -0.0330, 0.0060, 0.0330, 0.0088); firtree('fir3', 0.0020, 0.0330, 0.0260, 0.0078)
    bx, by = -0.0195, 0.0100; bz = float(gh(bx, by)); tw = lambda i, P, r0, r1: tube(f'tw{i}', [(bx + p[0], by + p[1], bz + p[2]) for p in P], [r0 + (r1 - r0) * q / (len(P) - 1) for q in range(len(P))], bk, 6, 3, 3, 1)
    for i, (P, a, b) in enumerate((([(0, 0, -0.002), (0.0004, 0, 0.018), (0.0010, 0, 0.034), (0.0022, 0, 0.050)], 0.0014, 0.0003), ([(0.0002, 0, 0.016), (-0.0050, 0.001, 0.026), (-0.0095, 0.001, 0.040)], 0.0008, 0.0002), ([(0.0004, 0, 0.019), (0.0060, -0.001, 0.029), (0.0120, -0.001, 0.037)], 0.0008, 0.0002), ([(0.0008, 0, 0.028), (-0.0035, -0.002, 0.038), (-0.0045, -0.003, 0.049)], 0.0006, 0.0002), ([(0.0010, 0, 0.031), (0.0058, 0.002, 0.040), (0.0082, 0.002, 0.049)], 0.0006, 0.0002), ([(-0.0050, 0.001, 0.026), (-0.0105, 0.002, 0.030), (-0.0140, 0.003, 0.035)], 0.0005, 0.0002), ([(0.0060, -0.001, 0.029), (0.0100, -0.003, 0.029), (0.0150, -0.004, 0.032)], 0.0005, 0.0002), ([(0.0003, 0, 0.022), (0.0010, 0.006, 0.033), (0.0010, 0.010, 0.043)], 0.0006, 0.0002), ([(0.0060, -0.001, 0.029), (0.0072, -0.001, 0.037), (0.0125, 0, 0.044)], 0.0004, 0.0002), ([(-0.0060, 0.001, 0.029), (-0.0078, 0, 0.037), (-0.0125, 0, 0.043)], 0.0004, 0.0002))): tw(i, P, a, b)
    # snow coming down: little crumbs, thickest at the top
    V, F, r = [], [], random.Random(6); fl = mat('flake', '#ffffff', 0.2, texel=0.6)
    for i in range(95):
        while True:
            p = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-0.35, 1))) * (R - 0.004)
            if p.length < R - 0.004 and p.z > -0.010 + 0.030 * r.random() and (p.z > 0.012 or math.hypot(p.x, p.y) > 0.036): break
        s = r.uniform(0.00055, 0.00105); q = Euler((r.uniform(0, 6), r.uniform(0, 6), 0)).to_matrix(); k = len(V); V += [tuple(p + q @ Vector(c) * s + Vector((0, 0, zc))) for c in ((1, 1, 1), (-1, -1, 1), (-1, 1, -1), (1, -1, -1))]; F += [(k, k + 2, k + 1), (k, k + 1, k + 3), (k, k + 3, k + 2), (k + 1, k + 2, k + 3)]
    same(mesh('flakes', V, F, fl, 180))
    gp = [(R * math.sin(math.radians(a)), zc - R * math.cos(math.radians(a))) for a in np.linspace(30, 180, 15)]; gp[-1] = (0, zc + R); lathe('globe', gp, mat('glass', gloss=1.1, glass=('#f4fafc', 0.08)), 64, 30, smooth=180)


# ------------------------------------------------------------------ six presents, wrapped
def _tile(name, sz, body): return svg(name, sz, sz, body)
def _paper(name, path, across, gloss=0.35, extra=None, texel=1.2, tape=False):
    """wrapping paper: a picture that repeats every `across` metres (the wrapped shapes carry their paper's own measurements as their UV), softly crumpled"""
    def f(n):
        c = n.img(path, n.scale(n.uv(), 1 / across), 'REPEAT')[0] if path else None; d = dict(col=c, gloss=gloss, bump=n.bump(n.add(n.mul(n.noise(0.035, 2, 0.4), 1.0), n.mul(n.noise(0.006, 3), 0.12)), 0.0012))
        if extra: d.update(extra(n, c))
        if tape: d['col'] = n.mix(d['col'], '#fffdf5', 0.16); d['gloss'] = 0.85; d['bump'] = None
        return d
    return mat(name + ('_tape' if tape else ''), make=f, texel=texel)
def _measure(o, w, d, h):
    """the paper's own measurements for UV, running up the front, over the top and down the back"""
    for q in (o, LOW.get(o.name)):
        if not q or isinstance(q, str): continue
        me = q.data; P = pts(q); L = me.uv_layers['src'].data
        for p in me.polygons:
            n = p.normal; a = max(range(3), key=lambda i: abs(n[i]) * (1.02 if i == 2 else 1))
            for li, vi in zip(p.loop_indices, p.vertices):
                x, y, z = P[vi]; L[li].uv = (x, z) if a == 1 and n.y < 0 else (x, 2 * h + d - z) if a == 1 else (x, h + y + d / 2) if a == 2 and n.z > 0 else (x, -y - d / 2) if a == 2 else (y * (1 if n.x > 0 else -1) + 0.07, z)
def _satin(name, a, b, c, gloss=0.55, metal=False, line=None):
    """satin ribbon: a sheen across it, fine threads, a line along each edge if you like"""
    return mat(name, make=lambda n: (lambda u, v, w: dict(col=(lambda q: n.mix(q, line, n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.36, 0.38)) if line else q)(n.ramp(n.add(n.mul(n.noise(0.012, 2), 0.8), n.mul(n.wave(0.5, 'X', at=n.vec(u, 0, 0)), 0.2)), [(0.25, a), (0.5, b), (0.8, c)])), gloss=gloss, bump=n.bump(n.wave(0.0009, 'X', at=n.obj()), 0.00008)))(*n.xyz(n.uv())), metal=metal, texel=0.8)
def wrapped(w, d, h, paper, tape, seed=1):
    """the box in its paper: soft edges, and each end folded into an envelope and taped"""
    b = box('gift', (w, d, h), paper, (0, 0, h / 2), r=0.0035, seg=4, lo=2); _measure(b, w, d, h); puff(b, lambda P, N: noise(P, 0.05, seed, 2) * 0.0008); r = random.Random(seed)
    for q in (b, LOW[b.name]): q.data.materials.append(mat('underneath', '#cfc8bb', 0.2, texel=0.3)); [setattr(p, 'material_index', 1) for p in q.data.polygons if p.normal.z < -0.9 and q is not b]
    for sg in (-1, 1):
        f1, f2 = min(h * 0.56, d / 2 - 0.018), min(h * 0.64, d / 2 - 0.012); j = r.uniform(-0.004, 0.004)
        side = [('l', [(-d / 2 + 0.002, h - 0.002), (-d / 2 + 0.002, 0.002), (-d / 2 + d * 0.30, h * 0.30), (-d / 2 + d * 0.30, h * 0.70)], 0.0002), ('r', [(d / 2 - 0.002, 0.002), (d / 2 - 0.002, h - 0.002), (d / 2 - d * 0.30, h * 0.70), (d / 2 - d * 0.30, h * 0.30)], 0.0002), ('t', [(-d / 2 + 0.001, h - 0.001), (-d / 2 + f1 + j, h - f1), (d / 2 - f1 + j, h - f1), (d / 2 - 0.001, h - 0.001)], 0.0006), ('b', [(-d / 2 + 0.001, 0.001), (d / 2 - 0.001, 0.001), (d / 2 - f2 - j, f2), (-d / 2 + f2 - j, f2)], 0.0011)]
        for nm, P, up in side:
            V = [(sg * (w / 2 + up), s * sg, z) for s, z in P]; c = np.mean(V, 0); B = [(sg * (w / 2 - 0.001), v[1], v[2]) for v in V]; n = len(V); F = [tuple(range(n))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]; o = r.uniform(0, 0.1); UV = [(P[i][0] + o, (P[i][1] if nm != 't' else -P[i][1]) + o) for i in range(n)] + [(P[i % n][0], P[i % n][1]) for i in range(n) for _ in range(4)]
            m = mesh(f'{nm}{sg}', V + B, F, paper, 30, UV); q = bmesh.new(); q.from_mesh(m.data); bmesh.ops.recalc_face_normals(q, faces=q.faces); [None for _ in ()]; (q.faces.ensure_lookup_table(), q.faces[0].normal.x * sg < 0 and bmesh.ops.reverse_faces(q, faces=q.faces)); q.to_mesh(m.data); q.free(); onto(m)
        for s in ((0,) if d < 0.2 else (-0.0,)): t = box(f'tape{sg}', (0.0004, 0.019, 0.045), tape, (sg * (w / 2 + 0.0013), s, f2 + 0.004)); _measure(t, w, d, h); onto(t)
def banded(w, d, h, rw, m, both=True, ox=0.0, oy=0.0, t=0.0009):
    """ribbon round it, one way or both: a flat band with a little thickness"""
    def loop(nm, half, ww, at, turn, t):
        P = [(half + t, 0), (half + t, h + t), (-half - t, h + t), (-half - t, 0)]; I = [(half - 0.001, 0), (half - 0.001, h - 0.001), (-half + 0.001, h - 0.001), (-half + 0.001, 0)]; V, F, U = [], [], []; L = [0]
        for i in range(3): L.append(L[-1] + math.dist(P[i], P[i + 1]))
        for i in range(4): V += [(ww / 2, P[i][0], P[i][1]), (-ww / 2, P[i][0], P[i][1]), (ww / 2, I[i][0], I[i][1]), (-ww / 2, I[i][0], I[i][1])]
        for i in range(3):
            a, b = i * 4, i * 4 + 4
            for x, y in ((0, 1), (2, 0), (1, 3)): F.append((a + x, b + x, b + y, a + y)); u = {0: 1, 1: 0, 2: 1, 3: 0}; U += [(u[x], L[i]), (u[x], L[i + 1]), (u[y], L[i + 1]), (u[y], L[i])]
        o = mesh(nm, V, F, m, 30, U); place(o, at, (0, 0, turn)); b = bmesh.new(); b.from_mesh(o.data); c = Vector((at[0], at[1], h / 2)); b.faces.ensure_lookup_table()
        for f in b.faces:
            if f.index % 3 == 0 and f.normal.dot(f.calc_center_median() - c) < 0: f.normal_flip()
            elif f.index % 3: s = Vector((1, 0, 0)) if turn == 0 else Vector((0, 1, 0)); k = (f.calc_center_median() - c).dot(s); f.normal.dot(s) * k < 0 and f.normal_flip()
        b.to_mesh(o.data); b.free(); return same(o)
    loop('band1', d / 2, rw, (ox, 0, 0), 0, t)
    if both: loop('band2', w / 2, rw, (0, oy, 0), 90, t * 1.7)
def bowloop(nm, at, turn, L, Z, w, m, lean=0.0, pinch=0.35, lo=(2, 8), twist=0.0, fat=1.0):
    """one loop of a bow, out from `at` along `turn` (degrees), L long and Z high, w wide"""
    a = math.radians(turn); D, S = np.array((math.cos(a), math.sin(a), 0)), np.array((-math.sin(a), math.cos(a), 0)); at = np.array(at)
    def f(U, V):
        s = np.sin(V * math.pi); r = L * s ** 0.85 * (0.94 + 0.10 * np.sin(V * TAU)); z = Z * (s ** 1.1 * (0.16 + 0.98 * V) * fat) + lean * r; ww = w * (pinch + (1 - pinch) * np.clip(s * 1.35, 0, 1) ** 0.8); u = (U - 0.5) * 2; fold = np.cos(u * math.pi * 1.5) * 0.10 * w * (1 - np.clip(s * 1.2, 0, 1)); q = at + D * (r + 0.0)[..., None] + S * (u * ww / 2)[..., None]; q[..., 2] += z + fold + u * twist * s * w; return q[..., 0], q[..., 1], q[..., 2]
    return grid(nm, f, 12, 48, m, lo=lo, smooth=180)
def tail(nm, at, P, w, m, notch=0.4, lo=(2, 7)):
    """a ribbon's loose end through the points P, cut in a V"""
    C = np.array(curve(P, 10)); C = C + np.array(at)
    def f(U, V):
        u = (U - 0.5) * 2; V2 = V * (1 - (1 - np.abs(u)) * notch * w / max(1e-6, float(np.linalg.norm(C[-1] - C[0]))) * (V > 0.5) * (V - 0.5) * 2); i = V2 * (len(C) - 1); a = np.clip(i.astype(int), 0, len(C) - 2); t = (i - a)[..., None]; p = C[a] * (1 - t) + C[a + 1] * t; d = C[a + 1] - C[a]; s = np.cross(d, (0, 0, 1.0)); s /= np.maximum(np.linalg.norm(s, axis=-1, keepdims=True), 1e-9); q = p + s * (u * w / 2 * (0.55 + 0.45 * np.clip(V * 3, 0, 1)))[..., None]; return q[..., 0], q[..., 1], q[..., 2]
    return grid(nm, f, 12, 40, m, lo=lo, smooth=180)
def tag(at, turn, col='#f6efdf', w=0.032, l=0.058, tie=(0, 0, 0.012)):
    """a blank gift tag on a string"""
    o = slab('tag', [(-w / 2, 0), (w / 2, 0), (w / 2, l * 0.78), (w * 0.22, l), (-w * 0.22, l), (-w / 2, l * 0.78)], 0.0012, mat('tag', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.004, 3), [(0.3, col), (0.7, '#fffaf0')]), '#b98b3c', n.math('LESS_THAN', n.math('ABSOLUTE', n.math('SUBTRACT', n.xyz(n.uv())[1], 0.88)), 0.0)), gloss=0.12), texel=0.8)); place(o, (0, 0, 0), (-90 + 6, 0, 0)); place(o, at, (0, 0, turn)); same(o); a = math.radians(turn); e = np.array(at) + np.array((-math.sin(a) * l * 0.88, math.cos(a) * l * 0.88, 0.0045)); onto(cyl('hole', 0.0026, 0.0026, 0.0010, mat('eyelet', '#b8893a', 0.6), tuple(e - (0, 0, 0.0002)), bevel=0.0003)); tube('tie', [tuple(e), tuple((e + np.array(tie)) / 2 + np.array((0, 0, 0.004))), tie], 0.0007, mat('cord', '#c9a25a', 0.3, texel=0.5), 8, 3, 4, 1)


@thing('present-1', tex=256, tris=1100, ref='-', view=(28, 24), cage=0.0035, origin=(0, 0, 0))
def present_1():
    w, d, h = 0.30, 0.30, 0.28; t = _tile('p1', 720, '<rect width="720" height="720" fill="#a80f1c"/>' + ''.join(f'<g transform="translate({x} {y})"><path d="M0 -150Q52 -84 118 0Q52 84 0 150Q-52 84 -118 0Q-52 -84 0 -150Z" fill="#96091a" stroke="#c4202c" stroke-width="9"/><path d="M0 -58L13 -15L58 0L13 15L0 58L-13 15L-58 0L-13 -15Z" fill="#e3b04b"/></g>' for x, y in ((180, 180), (540, 180), (180, 540), (540, 540), (0, 0), (360, 0), (720, 0), (0, 360), (360, 360), (720, 360), (0, 720), (360, 720), (720, 720)) if (x % 360 == 0) == (y % 360 == 0)))
    wrapped(w, d, h, _paper('paper', t, 0.16, 0.5), _paper('paper', t, 0.16, 0.5, tape=True), 3); G = _satin('gold', '#a87722', '#d9ab48', '#f6dc92', 0.65, True); banded(w, d, h, 0.030, G); top = (0, 0, h + 0.002)
    for i in range(6): bowloop(f'a{i}', top, i * 60 + 45 - 15, 0.078, 0.034, 0.030, G, lo=(2, 12))
    for i in range(5): bowloop(f'b{i}', (0, 0, h + 0.012), i * 72 + 20, 0.054, 0.040, 0.028, G, 0.35, lo=(2, 11))
    for i in range(3): bowloop(f'c{i}', (0, 0, h + 0.022), i * 120 + 60, 0.030, 0.036, 0.026, G, 0.7, lo=(2, 10))
    tail('t0', top, [(0.01, -0.01, 0.004), (0.055, -0.060, 0.010), (0.100, -0.095, 0.0015)], 0.028, G); tail('t1', top, [(-0.01, -0.01, 0.004), (-0.050, -0.072, 0.012), (-0.070, -0.125, 0.0015)], 0.028, G); tag((-0.115, 0.030, h + 0.0020), -64, tie=(-0.012, 0.004, h + 0.008))


@thing('present-2', tex=256, tris=1100, ref='-', view=(24, 30), cage=0.003, origin=(0, 0, 0))
def present_2():
    w, d, h = 0.38, 0.28, 0.09
    flake = lambda x, y, r, sw, k=0: f'<g transform="translate({x} {y}) rotate({k})" fill="none" stroke="#f3ead0" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">' + ''.join(f'<path transform="rotate({a})" d="M0 0V{-r}M{-r * .27} {-r * .88}L0 {-r * .62}L{r * .27} {-r * .88}M{-r * .22} {-r * .52}L0 {-r * .32}L{r * .22} {-r * .52}"/>' for a in range(0, 360, 60)) + '</g>'
    t = _tile('p2', 800, '<rect width="800" height="800" fill="#0e4129"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="13" fill="#f3ead0"/>' for x, y in ((410, 60), (60, 420), (640, 330), (330, 660), (740, 620), (230, 390), (560, 760), (110, 720), (690, 60))) + flake(210, 190, 160, 21) + flake(590, 560, 160, 21, 30) + flake(570, 170, 84, 15, 15) + flake(180, 570, 90, 15, 10))
    wrapped(w, d, h, _paper('paper', t, 0.19, 0.3), _paper('paper', t, 0.19, 0.3, tape=True), 5); R = _satin('red', '#8e0d18', '#c01a26', '#e64450', 0.5); ox = -0.055; banded(w, d, h, 0.028, R, True, ox); top = (ox, 0, h + 0.002)
    for sg in (0, 180): bowloop(f'a{sg}', top, sg + 8, 0.098, 0.052, 0.040, R, 0.10, lo=(4, 12), pinch=0.3); bowloop(f'b{sg}', (ox, 0, h + 0.008), sg + 52, 0.070, 0.045, 0.036, R, 0.25, lo=(4, 11), pinch=0.3)
    ball('knot', 1, R, (ox, 0, h + 0.013), (0.015, 0.017, 0.012), lo=2); tail('t0', top, [(0.008, -0.008, 0.006), (0.040, -0.052, 0.016), (0.075, -0.098, 0.0015)], 0.030, R); tail('t1', top, [(-0.008, -0.008, 0.006), (-0.034, -0.060, 0.014), (-0.050, -0.112, 0.0015)], 0.030, R); tag((ox + 0.135, -0.050, h + 0.0015), 66, tie=(ox + 0.012, 0, h + 0.012))


@thing('present-3', tex=256, tris=1100, ref='-', view=(26, 18), cage=0.003, origin=(0, 0, 0))
def present_3():
    w, d, h = 0.24, 0.24, 0.36
    def kraft(n, c): g = n.noise(0.0022, 4, 0.75, at=n.scale(n.obj(), (1, 1, 0.45))); return dict(col=n.ramp(n.add(n.mul(g, 0.6), n.mul(n.noise(0.045, 4), 0.4)), [(0.3, '#8a6238'), (0.5, '#ad8150'), (0.72, '#c69c68')]), gloss=0.14, bump=n.bump(n.add(n.noise(0.040, 3, 0.45), n.mul(g, 0.10)), 0.0020))
    wrapped(w, d, h, _paper('paper', None, 1, extra=kraft), _paper('paper', None, 1, extra=kraft, tape=True), 7)
    # red and white string, twice round it each way
    S = mat('string', make=lambda n: (lambda u, v, q: dict(col=n.mix('#f8f1e4', '#c2141f', n.map(n.math('FRACT', n.add(n.mul(n.add(n.add(n.xyz()[0], n.xyz()[1]), n.xyz()[2]), 62), v)), 0.44, 0.52)), gloss=0.12))(*n.xyz(n.uv())), texel=0.7)
    for k, (turn, half, off) in enumerate(((0, d / 2, -0.004), (0, d / 2, 0.005), (90, w / 2, -0.005), (90, w / 2, 0.004))):
        q, z = half + 0.0014, h + 0.0014; e = 0.004; P = [(q, 0.001), (q, h * 0.5), (q, z - e), (q - e, z), (0, z), (-q + e, z), (-q, z - e), (-q, h * 0.5), (-q, 0.001)]; mk = lambda nm, side: base._tube(nm, [(off + 0.0006 * math.sin(i * 1.7 + k), p[0], p[1]) for i, p in enumerate(P)], [0.0021] * len(P), S, side); o = mk(f's{k}', 5); LOW[o.name] = 'same'; place(o, (0, 0, 0.0006 * (k > 1)), (0, 0, turn))
    top = np.array((0, 0, h + 0.003))
    for i, (a, L, Z) in enumerate(((20, 0.056, 0.016), (200, 0.058, 0.018), (-24, 0.046, 0.022), (158, 0.048, 0.020))): a = math.radians(a); D, N_ = np.array((math.cos(a), math.sin(a), 0)), np.array((-math.sin(a), math.cos(a), 0)); tube(f'l{i}', [tuple(top), tuple(top + D * L * 0.55 + N_ * 0.012 + (0, 0, Z * 0.4)), tuple(top + D * L + (0, 0, Z * 0.7)), tuple(top + D * L * 0.55 - N_ * 0.012 + (0, 0, Z)), tuple(top + (0, 0, 0.004))], 0.0021, S, 8, 4, 6, 3)
    tube('e0', [tuple(top), tuple(top + (0.030, -0.046, 0.004)), tuple(top + (0.040, -0.085, -0.001))], 0.0021, S, 8, 4, 6, 2); tube('e1', [tuple(top), tuple(top + (-0.022, -0.040, 0.006)), tuple(top + (-0.050, -0.076, -0.001))], 0.0021, S, 8, 4, 6, 2); ball('knot', 0.0055, S, tuple(top + (0, 0, 0.002)), lo=1)
    # a sprig tucked under it: fir, holly and berries
    ho = mat('holly', make=lambda n: (lambda u, v, q: dict(col=n.mix(n.ramp(n.noise(0.01, 3), [(0.3, '#1e4a26'), (0.7, '#38743a')]), '#a5c58a', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.02, 0.05, 0.8, 0)), gloss=0.6))(*n.xyz(n.uv())), texel=1.2); fi = mat('firn', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#1f4a2c'), (0.7, '#4d8250')]), gloss=0.25), texel=0.8); rr3 = random.Random(9)
    for i, (P, ln) in enumerate((([(-0.004, -0.006, 0.006), (0.030, 0.030, 0.018), (0.072, 0.062, 0.010)], 0.026), ([(0.004, 0.0, 0.006), (-0.034, 0.030, 0.018), (-0.066, 0.066, 0.008)], 0.024), ([(0.0, 0.0, 0.006), (0.004, 0.045, 0.022), (0.002, 0.090, 0.012)], 0.024))):
        C = np.array(curve(P, 10)) + top; V, F, U = [], [], []
        for t in np.linspace(0.08, 1, 13):
            k = int(t * (len(C) - 2)); p, g = C[k], C[k + 1] - C[k]; g = g / np.linalg.norm(g); s = np.cross(g, (0, 0, 1.0)); s /= np.linalg.norm(s)
            for sg in (-1, 1): l = ln * rr3.uniform(0.85, 1.1) * (1 - 0.4 * max(0, t - 0.6) / 0.4); q = len(V); V += [p - g * 0.0022, p + g * 0.0022, p + s * sg * l * 0.75 + g * l * (0.6 + 0.5 * (t > 0.95)) + np.array((0, 0, rr3.uniform(-0.1, 0.35) * l))]; F.append((q, q + 1, q + 2) if sg < 0 else (q + 1, q, q + 2)); U += [(0, 0), (1, 0), (0.5, 1)]
        same(mesh(f'fir{i}', V, F, fi, 180, U)); tube(f'ft{i}', [tuple(np.array(p) + top) for p in P], [0.0016, 0.0013, 0.0007], mat('twg', '#5b432c', 0.1, texel=0.4), 6, 3, 3, 1)
    for i, (a, L) in enumerate(((75, 0.056), (150, 0.054), (12, 0.050))):
        a = math.radians(a); D, N_ = np.array((math.cos(a), math.sin(a), 0)), np.array((-math.sin(a), math.cos(a), 0)); b0 = top + D * 0.006 + (0, 0, 0.012); O = [(0, 0), (0.14, 0.10), (0.22, 0.33), (0.36, 0.17), (0.48, 0.38), (0.62, 0.17), (0.74, 0.28), (0.86, 0.09), (1.0, 0)]; pt = lambda x, y: b0 + D * x * L + N_ * y * L + np.array((0, 0, 0.010 * math.sin(x * 2.6) + abs(y) * L * 0.35)); V = [pt(x, 0) for x, _ in O] + [pt(x, y) for x, y in O[1:-1]] + [pt(x, -y) for x, y in O[1:-1]]; n = len(O); F, U = [], []
        for k in range(n - 1):
            for sg, off in ((1, n - 1), (-1, n - 1 + n - 2)): e = [k, k + 1] + ([off + k + 1] if k + 1 < n - 1 else []) + ([off + k] if k > 0 else []); e = e if sg > 0 else e[::-1]; F.append(e); U += [(0.5 + (0 if q < n else (0.5 if q < n + n - 2 else -0.5)), (q if q < n else (q - n) % (n - 2) + 1) / (n - 1)) for q in e]
        same(mesh(f'hl{i}', V, F, ho, 60, U))
    for i, (x, y, z) in enumerate(((0.004, 0.010, 0.020), (-0.009, 0.012, 0.018), (0.000, 0.022, 0.019))): ball(f'by{i}', 0.0068, mat('berry', make=lambda n: dict(col=n.ramp(n.noise(0.01, 2), [(0.3, '#a80f1c'), (0.7, '#d5242f')]), gloss=0.8), texel=0.8), tuple(top + (x, y, z)), sub=3, lo=1)


@thing('present-4', tex=256, tris=1100, ref='-', view=(24, 24), cage=0.003, origin=(0, 0, 0))
def present_4():
    w, d, h = 0.40, 0.18, 0.14; star = lambda x, y, r, k, c: f'<path transform="translate({x} {y}) rotate({k})" fill="{c}" d="M' + 'L'.join(f'{math.sin(i * math.pi / 5) * (r if i % 2 == 0 else r * .42):.1f} {-math.cos(i * math.pi / 5) * (r if i % 2 == 0 else r * .42):.1f}' for i in range(10)) + 'Z"/>'
    A, B_, C = '#e4e9f0', '#b9c3d2', '#8f9db4'; t = _tile('p4', 800, '<rect width="800" height="800" fill="#101f49"/>' + ''.join(star(*q) for q in ((150, 150, 96, 8, A), (520, 120, 56, -14, B_), (690, 330, 100, -10, A), (360, 370, 72, 20, B_), (110, 480, 58, 0, C), (560, 590, 84, 12, A), (270, 650, 98, -6, A), (720, 690, 50, 10, B_), (400, 770, 32, 0, C), (330, 180, 30, 10, C), (60, 700, 40, 20, B_), (500, 260, 28, 0, C), (480, 470, 26, 9, C))) + ''.join(f'<circle cx="{x}" cy="{y}" r="10" fill="{B_}"/>' for x, y in ((620, 210), (250, 300), (60, 330), (430, 640), (680, 520), (180, 770), (420, 60))))
    wrapped(w, d, h, _paper('paper', t, 0.17, 0.45), _paper('paper', t, 0.17, 0.45, tape=True), 11); S = _satin('silver', '#8b919b', '#c2c7cf', '#f2f4f7', 0.7, True); ox = 0.06; banded(w, d, h, 0.028, S, True, ox); top = (ox, 0, h + 0.002)
    for i in range(6): bowloop(f'a{i}', top, i * 60 + 12, 0.066, 0.030, 0.028, S, lo=(2, 12))
    for i in range(5): bowloop(f'b{i}', (ox, 0, h + 0.011), i * 72 + 40, 0.046, 0.034, 0.026, S, 0.35, lo=(2, 11))
    for i in range(3): bowloop(f'c{i}', (ox, 0, h + 0.019), i * 120 + 80, 0.026, 0.031, 0.024, S, 0.7, lo=(2, 10))
    tail('t0', top, [(-0.01, -0.006, 0.004), (-0.060, -0.030, 0.012), (-0.112, -0.052, 0.0015)], 0.026, S); tail('t1', top, [(0.012, -0.004, 0.004), (0.058, -0.030, 0.012), (0.098, -0.064, 0.0015)], 0.026, S); tag((ox - 0.120, 0.045, h + 0.002), -98, '#e9edf3', tie=(ox - 0.012, 0.006, h + 0.008))


@thing('present-5', tex=256, tris=1100, ref='-', view=(26, 24), cage=0.003, origin=(0, 0, 0))
def present_5():
    w, d, h = 0.30, 0.24, 0.18
    robin = lambda x, y, k, f=1: f'<g transform="translate({x} {y}) scale({k * f} {k})"><path d="M-14 62L-20 100M10 62L8 100" stroke="#6b4a2c" stroke-width="9" stroke-linecap="round"/><path d="M50 22L112 58L104 26L58 -6Z" fill="#6f5136"/><ellipse cx="4" cy="14" rx="66" ry="56" fill="#8a6644"/><circle cx="-34" cy="-34" r="42" fill="#8a6644"/><path d="M-72 -46Q-20 -58 -18 -14Q-6 24 -26 52Q-70 42 -70 4Q-80 -20 -72 -46Z" fill="#d5402a"/><ellipse cx="-8" cy="52" rx="38" ry="20" fill="#fbf4e6"/><path d="M14 -10Q66 -8 74 38Q36 48 12 24Z" fill="#64472d"/><circle cx="-46" cy="-46" r="8" fill="#17110d"/><path d="M-74 -42L-98 -32L-74 -26Z" fill="#3a2c20"/></g>'
    tr = lambda x, y, k: f'<g transform="translate({x} {y}) scale({k})"><rect x="-10" y="62" width="20" height="30" fill="#7a5030"/><path d="M0 -96L42 -32H22L62 22H32L78 70H-78L-32 22H-62L-22 -32H-42Z" fill="#2c6b41"/><g fill="#d5402a"><circle cx="-18" cy="-4" r="9"/><circle cx="24" cy="46" r="9"/><circle cx="-34" cy="50" r="9"/></g><path d="M0 -122l8 17 19 2-14 13 4 19-17-9-17 9 4-19-14-13 19-2z" fill="#e0a92e"/></g>'
    ho = lambda x, y, k, r: f'<g transform="translate({x} {y}) rotate({r}) scale({k})"><path d="M0 0Q-10 -26 -30 -22Q-34 -44 -60 -38Q-78 -58 -96 -40Q-78 -22 -80 -8Q-56 -4 -48 12Q-24 4 0 0ZM0 0Q10 -26 30 -22Q34 -44 60 -38Q78 -58 96 -40Q78 -22 80 -8Q56 -4 48 12Q24 4 0 0Z" fill="#2c6b41"/><circle cx="-10" cy="6" r="13" fill="#d5402a"/><circle cx="12" cy="4" r="13" fill="#d5402a"/><circle cx="1" cy="-13" r="13" fill="#d5402a"/></g>'
    t = _tile('p5', 800, '<rect width="800" height="800" fill="#f4e9d0"/>' + robin(170, 170, 1.12) + tr(560, 170, 1.16) + tr(170, 590, 1.16) + robin(580, 590, 1.12, -1) + ho(370, 390, .8, 10) + ho(760, 385, .62, -20) + ho(385, 770, .62, 12) + ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="#e0a92e"/>' for x, y in ((370, 100), (370, 250), (60, 400), (580, 385), (380, 560), (740, 90), (740, 700), (30, 40))))
    wrapped(w, d, h, _paper('paper', t, 0.185, 0.25), _paper('paper', t, 0.185, 0.25, tape=True), 13); G = _satin('green', '#0c3f24', '#1a6a3c', '#46996a', 0.5); banded(w, d, h, 0.026, G); top = (0, 0, h + 0.002)
    for sg in (0, 180): bowloop(f'a{sg}', top, sg - 6, 0.092, 0.054, 0.040, G, 0.12, lo=(4, 12), pinch=0.3); bowloop(f'b{sg}', (0, 0, h + 0.008), sg - 50, 0.064, 0.046, 0.034, G, 0.28, lo=(4, 11), pinch=0.3)
    ball('knot', 1, G, (0, 0, h + 0.013), (0.014, 0.016, 0.012), lo=2); tail('t0', top, [(0.008, -0.008, 0.006), (0.036, -0.050, 0.016), (0.052, -0.100, 0.0015)], 0.030, G); tail('t1', top, [(-0.008, -0.008, 0.006), (-0.044, -0.048, 0.014), (-0.080, -0.086, 0.0015)], 0.030, G); tag((0.120, 0.020, h + 0.0015), 100, tie=(0.012, 0.003, h + 0.012))


@thing('present-6', tex=384, tris=1100, ref='-', view=(28, 24), cage=0.003, origin=(0, 0, 0))
def present_6():
    w = d = h = 0.22; t = _tile('p6', 512, '<rect width="512" height="512" fill="#fbf7f0"/><rect x="0" width="256" height="512" fill="#c51622"/>')
    wrapped(w, d, h, _paper('paper', t, 0.044, 0.45), _paper('paper', t, 0.044, 0.45, tape=True), 17); W = _satin('white', '#d9d3cb', '#f4f1ec', '#ffffff', 0.5); banded(w, d, h, 0.030, W); top = (0, 0, h + 0.002)
    for i, (a, L, Z, ln, z) in enumerate(((10, 0.086, 0.052, 0.08, 0), (190, 0.086, 0.052, 0.08, 0), (58, 0.072, 0.048, 0.22, 0.006), (238, 0.072, 0.048, 0.22, 0.006), (-40, 0.066, 0.046, 0.30, 0.010), (140, 0.066, 0.046, 0.30, 0.010))): bowloop(f'a{i}', (0, 0, h + 0.002 + z), a, L, Z, 0.040, W, ln, lo=(4, 11), pinch=0.3)
    ball('knot', 1, W, (0, 0, h + 0.016), (0.015, 0.016, 0.013), lo=2); tail('t0', top, [(0.008, -0.008, 0.006), (0.044, -0.048, 0.016), (0.074, -0.094, 0.0015)], 0.032, W); tail('t1', top, [(-0.008, -0.008, 0.006), (-0.036, -0.054, 0.014), (-0.060, -0.098, 0.0015)], 0.032, W)


if __name__ == '__main__': make()
