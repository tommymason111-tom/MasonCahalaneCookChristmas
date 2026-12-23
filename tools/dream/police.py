# THE POLICE CAR of the secret game mode (js/xmas/dream/cops_car.js): a made-up patrol car, nobody's badge and no real force's name or crest on it, only POLICE.
#   tools/things/run.sh ../dream/police.py [-q] police police-far police-wheel        (THINGS_WORK: a work folder of its own)
#   then pack:  ONLY=police python tools/things/pack.py                  -> assets/things/police.*  (fetched only when the mode wakes: things.js more())
# How: the solid is the boxy SUV's of parked.py, a new face and paint drawn on it, then made the way the family's cars are (cars.py: windows cut right through, real glass,
# an inside), and last its two front doors cut out of it (`split`): police, police-door (the driver's, -x), police-door-2 (each hangs on its hinge) wear one picture between them.
# Axes as in cars.py: x right looking AT the front, z up, the front faces -y, the driver on -x.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'things'))
import cars, parked
from base import *
import base
from parked import step, rounded, resample, windows as drawn_windows, spotlamp, lampbase, redlamp, scuttle, top_glass, dash_, holes, sheets, star, press, bonnet_press, plate_pic, PAINT, PG, BLACK, YT, side_glass, glass, seat, inside
cars.ZT, cars.YT = parked.ZT, parked.YT
BLUE, YEL, WHITE, INK, RED = '#1147a8', '#d8ea1c', '#eceeee', '#0b2a78', '#c81e22'
# the driver's door, once round it as you'd see it from the car's right-hand side: (y, z). It bends one way only (split() leans on that)
DOOR = [(-.780, .335), (-.790, .45), (-.825, .60), (-.845, .80), (-.835, .97), (-.80, 1.07), (-.56, 1.295), (-.38, 1.415), (-.20, 1.490), (0, 1.522), (.306, 1.528), (.286, .335)]


# ------------------------------------------------------------------ what's drawn on it
def spots(B):
    o = parked.suv_spots(B); f, S_, R = B.fr, B.sd, B.bk
    o.update(lamp=[f(.500, .838), f(.505, .884), f(.60, .894), f(.72, .902), S_(-1.86, .910), S_(-1.74, .912), S_(-1.76, .880), S_(-1.86, .842), f(.72, .826), f(.60, .822)],
             grille=[f(0, .872), f(.468, .866), f(.476, .830), f(.430, .700), f(0, .690)], fog=[f(.585, .600), f(.745, .610), f(.765, .485), f(.61, .470)])
    return o
def art(car, B, o):
    d, t, D = sheets(car); f, S_, R = B.fr, B.sd, B.bk; SM = cars.SM; st = cars.straight; y = lambda P: [(p[0], p[1] + YT) for p in P]
    # the checks: two rows of blue and yellow the whole way along, white below them
    z0, z1, zm, w = .690, 1.042, .866, .345; d.poly([S_(-1.98, z1), (st(1.9), z1), S_(2.02, z1), S_(2.02, z0), S_(-1.98, z0)], YEL, .55)
    for i in range(-6, 7):
        a, b = max(-1.93, (i - .5) * w - .05), min(1.98, (i + .5) * w - .05)
        if b - a < .02: continue
        q = lambda v, z: S_(v, z); L = np.linspace(a, b, 5); lo, hi = ((zm, z1) if i % 2 else (z0, zm)); d.poly([q(v, lo) for v in L] + [q(v, hi) for v in L[::-1]], BLUE, .55)
    for z in (z0, z1): d.line([S_(v, z) for v in np.linspace(-1.93, 1.98, 30)], .010, WHITE, .6, smooth=False)
    # .. their top edge kept a couple of centimetres below where the wing rolls over into the bonnet (two pictures meet there), sweeping up to the door
    E = [(-2.02, .914), (-1.90, .918), (-1.75, .918), (-1.62, .908), (-1.50, .899), (-1.40, .906), (-1.20, .930), (-1.05, .950), (-.96, .976), (-.88, 1.012), (-.80, 1.045), (-.74, 1.06)]; U_ = np.linspace(-2.02, -.74, 60); Z_ = np.interp(U_, *np.array(E).T); Z_ = np.convolve(np.pad(Z_, 3, 'edge'), np.ones(7) / 7, 'valid'); d.poly([S_(v, z) for v, z in zip(U_, Z_)] + [S_(-.74, 1.12), S_(-2.02, 1.12)], PAINT, PG)
    # shut lines
    for q in (o['door_r'],): d.gap(q)
    G = [(st(a), b) for a, b in DOOR]
    t.gap(y([(.745, -1.00), (.775, -1.12), (.785, -1.35), (.775, -1.60), (.755, -1.78), (.725, -1.90), (.655, -1.980), (.50, -2.030), (.25, -2.056), (-.05, -2.064)])); d.gap([S_(-1.75, .87), S_(-1.735, .72), S_(-1.72, .56), S_(-1.70, .44)]); d.gap([f(0, .655), f(.42, .660), f(.60, .700), f(.75, .735), S_(-1.86, .765)], .005)
    drawn_windows(car, d, o, [[(.232, 1.08), (.328, 1.08), (.354, 1.506), (.260, 1.506)], [(.988, 1.10), (1.078, 1.10), (1.098, 1.30), (1.078, 1.49), (.982, 1.492), (1.008, 1.30)]], (.10, .82)); d.gap(G, smooth=False, close=True)
    # the face: thin lamps with a bright line round two eyes, a dark grille with one wide bar, black all along the bottom
    d.poly(o['chin'], BLACK, .30); lampbase(D, o['lamp']); [spotlamp(D, *f(x, z), .030, 'eye') for x, z in ((.560, .858), (.625, .861), (.690, .864))]; D.line([f(.515, .878), f(.60, .888), f(.72, .896), S_(-1.86, .904), S_(-1.77, .904)], .011, '#f4f8fb', .85, 1, .75, smooth=False); D.line([f(.515, .845), f(.60, .829), f(.72, .833), S_(-1.86, .850)], .007, '#dfe6ea', .8, 1, .7, smooth=False)
    d.poly(o['grille'], 'url(#hc)', .4, h=.25, rim=(.014, '#0c0d0e', .8)); d.line([f(0, .853), f(.462, .849)], .014, '#1a1b1d', .85, 0, .9, smooth=False); d.line([f(0, .700), f(.425, .709)], .010, '#a9adb0', .8, 1, .8, smooth=False)
    d.poly(o['mouth'], 'url(#hc)', .4, h=.2, rim=(.010, '#0c0d0e', .6)); d.line([f(0, .440), f(.48, .440)], .020, '#1d1e20', .4, 0, .8, smooth=False); d.poly(o['fog'], '#0c0d0e', .4, h=.3, rim=(.012, '#26282a', .8)); spotlamp(d, *f(.675, .535), .036); d.poly(o['skid'], '#8f9396', .5, 1, h=.7, rim=(.004, '#3a3c3e', .4)); [d.line([f(x, .318), f(x + .012, .262)], .012, '#2b2d2f', .3, 0, .3, smooth=False) for x in (.09, .19, .29)]
    # black round its bottom edge and its arches
    for q, c, r in ((st(v), car.sp['wheel_r'] + .01, car.sp['well'] + .045) for v in car.sp['axle']): d.poly([(q - r - .004, 0)] + [(q - math.cos(u) * r, c + math.sin(u) * r) for u in np.linspace(0, math.pi, 28)] + [(q + r + .004, 0)], BLACK, .30, h=.75, rim=(.003, '#0a0a0b', .4))
    d.poly([(st(-.90), .400), (st(.92), .400), (st(.92), 0), (st(-.90), 0)], BLACK, .30); d.line([(st(-.78), .395), (st(.80), .395)], .006, '#0a0a0b', .3, 0, .3, smooth=False); d.poly([(-.1, .22), (SM + .1, .22), (SM + .1, 0), (-.1, 0)], BLACK, .30); d.gap(rounded([S_(1.43, 1.030), S_(1.60, 1.020), S_(1.60, .890), S_(1.44, .890)], .03, 4), .0045, smooth=False, close=True); d.gap([(st(a), b) for a, b in DOOR[-2:]] + [(st(-.780), .335)], .0055, smooth=False)
    # the back: stripes of red and yellow leaning in to the middle, the back window, tall lamps, a black bumper
    C = [R(0, 1.135), R(.60, 1.110), R(.590, .85), R(.60, .66), R(.52, .565), R(0, .560)]; d.defs += f'<clipPath id="chev"><path d="{d.path([(p[0] if i not in (0, 5) else SM + .06, p[1]) for i, p in enumerate(C)], True)}"/></clipPath>'; d.poly(C, YEL, .55); L = ''
    for k in range(-6, 8): zz = .50 + k * .200; L += f'<path d="M{SM + .06} {zz + .035}L{SM - .75} {zz - .75}L{SM - .75} {zz - .65}L{SM + .06} {zz + .135}Z" fill="{RED}"/>'
    d.raw(f'<g clip-path="url(#chev)">{L}</g>')
    K = [R(0, 1.170), R(.52, 1.175), R(.605, 1.215), R(.560, 1.435), R(0, 1.445)]; d.line([R(0, 1.455), R(.56, 1.446)], .022, '#0a0a0b', .4, 0, .4, smooth=False); glass(d, 'wb', rounded(K, [0, .03, .05, .05, 0], 4), [([R(0, 1.1), R(.7, 1.1), R(.7, 1.27), R(0, 1.27)], '#222627')], hi=.10); d.line([R(0, 1.500), R(.15, 1.500)], .013, '#a51418', .82, 1, .6, smooth=False)
    redlamp(d, o['tail'], [S_(1.96, 1.065), R(.70, 1.065), R(.625, 1.045), R(.625, .87)], [([S_(1.99, .965), R(.70, .965), R(.625, .962), R(.625, .905), S_(1.97, .905)], '#d9cfc8'), ([S_(1.99, .890), R(.72, .890), R(.63, .885), R(.650, .840), S_(1.96, .838)], '#b07a35')], k=(.86, .92)); d.gap([R(.600, 1.49), R(.640, 1.36), R(.655, 1.22), R(.655, 1.10)]); d.gap([R(.600, .795), R(.575, .70), R(.54, .610), R(.47, .580), R(.3, .572), R(0, .570)])
    d.poly(o['plate'], '#e2e4e4', PG, h=.5, rim=(.004, '#8f8f8e', .4)); d.line([R(0, .985), R(.33, .985)], .024, '#141516', .5, 0, .9, smooth=False); d.poly(o['valance'], BLACK, .30, h=.6); d.poly(o['skid_b'], '#8f9396', .5, 1, h=.7, rim=(.004, '#3a3c3e', .4)); d.poly(rounded([R(.80, .500), R(.64, .492), R(.64, .462), R(.80, .470)], .008), '#a01418', .7, 1, h=.7, rim=(.003, '#230304', .4)); holes(car, d, '#1d1e20')
    scuttle(car, t, .78); top_glass(B, t, 'ws', 1.145, 1.512, .055, see=dash_(-1.06, -.62, .38, -.48)); t.gap(y([(.600, -.28), (.625, .1), (.63, .8), (.610, 1.5), (.585, 1.82)]), .012); t.gap(y([(-.05, 1.865), (.3, 1.855), (.57, 1.835)]), .006); return d, t
def shape(far=False):
    car, *_ = parked.suv(); C, sp = car.C, car.sp; car.id = 'police'; C['spots'] = spots; car.o = None; C['well_r'] = sp['well']; H_ = C['handles']
    C['dents'] = press([('lamp', .008, .008), ('grille', .020, .008), ('mouth', .024, .010), ('fog', .016, .010), ('plate', .014, .012), ('tail', -.005, .008), ('skid', -.010, .010), ('skid_b', -.010, .010)], [(-1.9, .895), (-.9, .900), (0, .912), (.9, .930), (1.8, .955)], [(-1.9, .72), (-.9, .68), (0, .67), (.9, .69), (1.9, .78)], .46, (-1.95, -1.70, 1.75, 2.0), H_, crease=.014)
    B = car.B = cars.Body(sp, C); f = B.fr; cars.SEAM['police'] = [(0, .905), (.30, .905), f(.505, .910), f(.72, .926), B.sd(-1.86, .935), B.sd(-1.74, .945), B.sd(-1.5, .97)]; return car, B, C, sp


# ------------------------------------------------------------------ words on it (each side its own way round), and what's fixed to it
def words(B, name, s, size, col, at, ax, read, up, k=(1, 1), track=1.0):
    """letters laid on the skin: `at` the middle of them; read, up: which way they run, and which way's up"""
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = s; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = track; cu.font = bpy.data.fonts.load(FONT); t = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear()
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.triangulate(b, faces=b.faces)
    for _ in range(4):
        E = [e for e in b.edges if e.calc_length() > .035]
        if E: bmesh.ops.subdivide_edges(b, edges=E, cuts=1); bmesh.ops.triangulate(b, faces=[q for q in b.faces if len(q.verts) > 3])
    b.to_mesh(me); b.free(); o = base._link(me, name, mat('ink ' + col, col, .55, texel=1.6), 180); P = pts(o); P = np.array(at) + P[:, :1] * k[0] * np.array(read) + P[:, 1:2] * k[1] * np.array(up); setpts(o, B.lift(P, ax, .0016, 14)); return onto(o)
def all_words(B):
    for sx in (1, -1): words(B, f'side{sx}', 'POLICE', .175, INK, (sx * .9, .33, .553), 0, (0, sx, 0), (0, 0, 1), (1.22, 1), 1.12)
    words(B, 'bonnet', 'POLICE', .20, INK, (0, -1.62, 1.0), 2, (1, 0, 0), (0, 1, 0), (1.25, 1), 1.12); words(B, 'roof', 'SB1', .42, INK, (0, 1.02, 1.6), 2, (1, 0, 0), (0, 1, 0), (1.15, 1), 1.1)
    p = B.back(0, 1.07); w = slab('backband', rounded([(-.36, -.052), (.36, -.052), (.36, .052), (-.36, .052)], .02), .004, mat('band', INK, .55, texel=1.5)); place(w, rot=(-4, 0, 180)); warp(w, lambda P: B.lift(P + (0, p[1], 1.068), 1, .0006, 12)); onto(w); words(B, 'back', 'POLICE', .092, '#f4f6f6', (0, p[1], 1.068), 1, (-1, 0, 0), (0, 0, 1), (1.25, 1), 1.12)
def plate(nm, name, at, tilt, back): m = mat('plate' + str(back), make=lambda n: dict(col=n.img(plate_pic(name, back))[0], gloss=.55), texel=2.2); o = slab(nm, [(-.26, -.0555), (.26, -.0555), (.26, .0555), (-.26, .0555)], .014, m); place(o, rot=(tilt, 0, 180 if back else 0)); return place(o, at)
BAR = dict(y=.13, z=1.688, w=1.24, d=.275, h=.088)      # (the light bar on the roof; cops_car.js draws its lights over the same place)
def lightbar(B):
    y, z, w, d_, h = (BAR[k] for k in ('y', 'z', 'w', 'd', 'h')); bk = mat('bar black', '#0c0d0e', .55, texel=.8); box('bar foot', (w * .93, d_ * .62, .06), bk, (0, y, z - h / 2 - .022), r=.012, lo=0); box('bar base', (w, d_, .026), bk, (0, y, z - h / 2 + .008), r=.012, seg=3)
    def lens(n):
        x, v, q = n.xyz(); r = n.wave(.036, 'X'); g = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', q, z)), .006, .013, 1, 0); c = n.mix('#0a2fa8', '#2f6cf0', r); return dict(col=n.mix(c, '#a9ccff', n.mul(g, .55)), gloss=.95, bump=n.bump(r, .002))
    L = mat('bar lens', make=lens, texel=1.4)
    for sx in (-1, 1): box(f'bar lens{sx}', (w * .345, d_ * .94, h * .80), L, (sx * w * .325, y, z + .008), r=.022, seg=4)
    box('bar middle', (w * .30, d_ * .90, h * .78), bk, (0, y, z + .006), r=.016, seg=3); f = svg('barword', 900, 160, '<rect width="900" height="160" fill="#0c0d0e"/><text x="450" y="122" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="120" letter-spacing="14" fill="#eef1f2">POLICE</text>'); m = mat('bar word', make=lambda n: dict(col=n.img(f)[0], gloss=.7), texel=1.8)
    for k in (0, 1): o = slab(f'bar word{k}', [(-.165, -.029), (.165, -.029), (.165, .029), (-.165, .029)], .003, m); place(o, rot=(0, 0, 180 * k)); place(o, (0, y + (1 if k else -1) * (d_ * .45 + .001), z + .006))
def bits(B, C, far=False):
    bk = mat('black plastic', '#17181a', .3, texel=.5); plate('plate f', 'XM24 CPS', (0, C['plates'][0][0] - .004, .600), 0, 0); plate('plate b', 'XM24 CPS', (0, C['plates'][1][0] + .012, .890), 3, 1); lightbar(B)
    if far: return
    cars.mirrors(B, (1.012, -.600, 1.155), WHITE, (.108, .080), .130, foot=(.012, -.640, 1.06)); cars.handles(B, [q[:3] for q in C['handles']], bk); cars.wipers(B, C['wipers']); cars.calipers(B, .165)
    A = [B.bare.lift([[x, 2.0, z]], 1, .014)[0] for x, z in C['rear_wiper']]; tube('rear wiper', A, [.013, .009, .006], bk, 8, 4, 3, 1); cyl('exhaust', .028, .028, .16, mat('steel', '#8a8c8e', .6, True), (.55, 1.93, .270), (-90, 0, 0), 24, 8)
    # two aerials on the roof, a pair of little blue lamps in the grille, a bright pair under the back window
    for x, y, h in ((-.34, 1.50, .34), (.30, 1.36, .20)): p = B.top(x, y); tube(f'aerial{x}', [p - (0, 0, .004), p + (0, .006, .03), p + (0, .02, h)], [.016, .006, .0035], bk, 8, 4, 3, 1)
    bl = mat('grille blue', '#1f57e8', .9, texel=1.0)
    for sx in (-1, 1): p = B.bare.front(.30, .780); box(f'grille lamp{sx}', (.115, .030, .036), bl, (sx * .30, p[1] + .004, .780), r=.008, lo=0)


# ------------------------------------------------------------------ the inside: what you see through its windows, and when the door's open
def cabin(B):
    dk, md, cl = mat('trim', '#1d1f21', .22, texel=.42), mat('trim light', '#34373a', .25, texel=.42), mat('cloth', make=lambda n: dict(col=n.mix('#24272b', '#30343a', n.noise(.006, 3)), gloss=.08, bump=n.bump(n.wave(.05, 'X'), .004)), texel=.45)
    box('floor', (1.52, 2.75, .03), mat('carpet', '#141516', .05, texel=.2), (0, .42, .42)); box('tunnel', (.24, 1.35, .22), dk, (0, -.18, .52), r=.03); box('cubby', (.23, .42, .16), md, (0, .08, .69), r=.03); tube('gear', [(0, -.22, .62), (0, -.235, .72), (0, -.24, .77)], [.014, .012, .024], dk, 10, 5, 3, 1)
    box('dash', (1.60, .40, .24), dk, (0, -.80, .955), r=.07, seg=5, lo=2); box('dash low', (1.50, .28, .26), md, (0, -.78, .74), r=.05, seg=4); box('binnacle', (.40, .16, .11), dk, (-.39, -.60, 1.085), r=.035, seg=4)
    sc = svg('pc_screen', 640, 400, '<rect width="640" height="400" fill="#07121f"/><path d="M0 300L180 250L300 270L420 120L640 90M180 250L150 0M420 120L470 400M300 270L330 400" stroke="#3f6b96" stroke-width="16" fill="none"/><path d="M60 400L180 250L300 270L420 120L520 105" stroke="#49b0ff" stroke-width="9" fill="none"/><circle cx="300" cy="270" r="16" fill="#fff"/><rect width="640" height="52" fill="#123a78"/><text x="20" y="38" font-family="Montserrat" font-weight="700" font-size="30" fill="#fff">STOLEN CAR  ·  SANDY BAY</text>'); sm = mat('screen', make=lambda n: dict(col=n.img(sc)[0], gloss=.8), texel=1.3)
    box('screen back', (.27, .022, .175), dk, (.02, -.565, 1.13), (-14, 0, 0), r=.008, lo=0); o = slab('screen', [(-.122, -.076), (.122, -.076), (.122, .076), (-.122, .076)], .004, sm); place(o, rot=(14, 0, 180)); place(o, (.02, -.552, 1.13)); box('radio', (.05, .05, .13), dk, (.22, -.57, 1.05), r=.012, lo=0)
    w = torus('steer', .180, .017, mat('steer', '#101112', .35, texel=.7), seg=48, side=12, lo=(18, 5)); place(w, rot=(68, 0, 0)); place(w, (-.39, -.42, 1.02)); h = box('steer hub', (.15, .11, .045), dk, r=.018, lo=1); place(h, rot=(68, 0, 0)); place(h, (-.39, -.425, 1.015)); s = box('steer bar', (.34, .035, .018), dk, r=.006, lo=0); place(s, rot=(68, 0, 0)); place(s, (-.39, -.42, 1.02)); tube('column', [(-.39, -.43, 1.01), (-.39, -.62, .94)], .035, dk, 12, 6, 2, 1)
    for x in (-.39, .39): box(f'seat{x}', (.50, .52, .17), cl, (x, .08, .625), (4, 0, 0), r=.065, seg=5, lo=2); box(f'back{x}', (.48, .15, .62), cl, (x, .375, .965), (-14, 0, 0), r=.065, seg=5, lo=2); box(f'head{x}', (.25, .10, .17), cl, (x, .475, 1.335), (-10, 0, 0), r=.045, seg=4, lo=1)
    box('bench', (1.32, .50, .17), cl, (0, .98, .63), r=.06, seg=4, lo=1); box('bench back', (1.32, .15, .60), cl, (0, 1.30, .95), (-16, 0, 0), r=.06, seg=4, lo=1); box('shelf', (1.40, .62, .03), dk, (0, 1.68, 1.09))
    # a grille behind the front seats, and the doors' insides
    for x in np.linspace(-.60, .60, 9): onto(box(f'bar{x:.2f}', (.010, .012, .36), md, (x, .60, 1.30)))
    g = svg('pc_cage', 600, 200, '<rect width="600" height="200" fill="#0a0b0c"/>' + ''.join(f'<path d="M{x} 0V200" stroke="#3a3e42" stroke-width="6"/>' for x in range(15, 600, 30)) + ''.join(f'<path d="M0 {q}H600" stroke="#3a3e42" stroke-width="6"/>' for q in range(20, 200, 40))); box('cage', (1.24, .012, .34), mat('cage', make=lambda n: dict(col=n.img(g)[0], gloss=.4), texel=.5), (0, .60, 1.30))
    card = [(-.70, .44), (-.765, .62), (-.785, .85), (-.755, 1.065), (.245, 1.085), (.245, .44)]
    for sx in (-1, 1):
        V = [(sx * a, *p) for a in (.800, .826) for p in card]; n = len(card); F = [list(range(n)), list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]; same(mesh(f'card{sx}', V, F, md, 30)); box(f'arm{sx}', (.070, .52, .055), dk, (sx * .775, -.13, .835), r=.02, lo=1); box(f'pocket{sx}', (.05, .62, .14), dk, (sx * .785, -.25, .56), r=.02, lo=1); box(f'pull{sx}', (.02, .13, .03), mat('chrome', '#d4d7d9', .9, True), (sx * .792, -.42, .95), r=.006, lo=0)
        box(f'card back{sx}', (.03, 1.40, .62), md, (sx * .815, 1.02, .765))
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'


# ------------------------------------------------------------------ the whole of it
def reg(Q, N, on): a = np.abs(Q[:, 0]); r = np.zeros(len(Q), int); r[(Q[:, 1] < -1.72) | (Q[:, 1] > 1.80)] = 1; r[(Q[:, 2] > 1.46) | ((N[:, 2] > .75) & (Q[:, 2] > 1.2))] = 2; r[(N[:, 2] > .6) & (Q[:, 1] < -.95) & (Q[:, 1] > -1.95) & (Q[:, 2] < 1.2)] = 4; r[~on | (N[:, 2] < -.75)] = 3; return r
@thing('police', set='police', tex=1536, tris=12000, ref='-', origin=(0, 0, 0), cage=.018, view=(-37, 9), ao=.75, unwrap=66)
def police():
    car, B, C, sp = shape(); w, t = art(car, B, car.spots(B)); wall, top = cars.skinmat('wall', w), cars.skinmat('top', t); o = car.spots(B)
    H = cars.windows(B, [(side_glass(B, o['win_f']), .022, 'glass front'), (side_glass(B, o['win_r']), .022, 'glass back'), (side_glass(B, o['win_q']), .022, 'glass back')], [('S', 1.148, 1.508, .055, .05, 'glass screen'), ('K', 1.182, 1.432, .100, .05, 'glass back')], {'glass screen': ('#26302e', .16), 'glass front': ('#1d2524', .20), 'glass back': ('#0d1011', .52)})
    wells = cars.wellcuts(B, C['well_r']); cars.shell('police', B, wall, top, H, wells, 3200, regions=([1.0, 1.35, .55, .12, .75], reg)); all_words(B); bits(B, C); cabin(B); cars.tidy()
@thing('police-far', set='police', tex=512, tris=1500, ref='-', origin=(0, 0, 0), cage=.030, view=(-37, 9), ao=.75, unwrap=66)
def police_far():
    # (further off: one shape, its windows only drawn, its wheels standing in it)
    car, B, C, sp = shape(); w, t = art(car, B, car.spots(B)); B.gone = []; wells = {}; cars.shell('police', B, cars.skinmat('wall', w), cars.skinmat('top', t), [], wells, 760, regions=([1.0, 1.1, .6, .12, .75], reg)); all_words(B); bits(B, C, True)
    for y in sp['axle']:
        for sx in (-1, 1): x = float(B.bare.side(y - .22, .40)[0]) - .042; q = cyl(f'w{y}{sx}', sp['wheel_r'], sp['wheel_r'], .10, mat('far wheel', make=lambda n: dict(col='#141415', gloss=.2), texel=.5), seg=36, lo=12); place(q, rot=(0, 90, 0)); place(q, (sx * x - .05, y, sp['wheel_r'])); r = cyl(f'r{y}{sx}', .215, .215, .012, mat('far rim', '#8d9194', .6, True, texel=.5), seg=30, lo=10); place(r, rot=(0, 90, 0)); place(r, (sx * (x + .052) - .006, y, sp['wheel_r']))
    cars.tidy()
@thing('police-wheel', set='police', tex=384, tris=1800, ref='-', origin=(0, 0, 0), cage=.008, view=(-68, 6), ao=.8)
def police_wheel():
    # silver: five broad spokes, each split by a slot
    sp = dict(wheel_r=.350, wheel_w=.220); R = .2320; f0 = sp['wheel_w'] / 2 - .018; dish = lambda r: f0 - .006 - .022 * step(np.asarray(r, float), .15, .05); W = []; pol, arcp = cars.pol, cars.arcp
    for k in range(5): a = 90 + 72 * k; W.append(resample(rounded(pol([(R * .93, -21), (R * .93, -7), (R * .93, 7), (R * .93, 21), (R * .66, 17), (R * .40, 7), (R * .34, 0), (R * .40, -7), (R * .66, -17)], a), R * .05, 1), .05)); W.append(resample(rounded(pol([(R * .90, 33.5), (R * .90, 38.5), (R * .55, 38), (R * .55, 34)], a), R * .015, 1), .05))
    def face(d):
        o = lambda P: [(p[0] + R, p[1] + R) for p in P]; d.poly(o(pol(arcp(R * 1.02, 0, 354, 60))), '#b9bdc0', .72, 1)
        for k in range(5): p = pol([(R * .20, 90 + 72 * k)])[0]; q = (p[0] + R, p[1] + R); d.line([q, (q[0] + 1e-5, q[1])], .021, '#4b4e51', .5, 1, .0); d.line([q, (q[0] + 1e-5, q[1])], .014, '#a4a8ab', .7, 1, .5)
        d.poly(o(pol(arcp(.030, 0, 350, 36))), '#2a2c2e', .8, 0, .8, rim=(.0015, '#8a8d90', .3))
    cars.wheel('police', sp, R, W, dish, face, crown=.012, rim=('#c4c8cb', .82, True), side='#4a4d50', inner='#17181a', size='235/60 R18', word='ALL SEASON')


# ------------------------------------------------------------------ its two front doors, cut out along DOOR once it's baked (so both sides of the cut wear the very same picture)
def split():
    f = os.path.join(WORK, 'out', 'police'); src = f + '_whole.npz'; from PIL import Image
    if 'split' not in json.loads(str(np.load(f + '.npz')['meta'])): os.replace(f + '.npz', src)      # (a fresh bake, still in one piece: kept as it is, to cut again from)
    D = dict(np.load(src)); m = json.loads(str(D['meta'])); O = np.array([(-y, z) for y, z in DOOR])[::-1]      # (in the game's axes: z forward = -y, y up)
    e = np.roll(O, -1, 0) - O; nr = np.stack([e[:, 1], -e[:, 0]], 1); nr /= np.linalg.norm(nr, axis=1, keepdims=True); c = O.mean(0); nr *= np.sign(((c - O) * nr).sum(1))[:, None]      # (nr: into the door)
    pic = np.asarray(Image.open(f + '_c.png').convert('RGB'), 'f4')
    def cut(T, sg):
        """triangles -> (what's left on the car, the door): sg -1 the driver's side, 1 the other"""
        cutS = []; C = T[:, :, :3].mean(1); out_ = C[:, 0] * sg; side = out_ > .70 - .13 * step(C[:, 1], 1.1, 1.5); mir = side & (out_ > .93) & (np.abs(C[:, 2] - .665) < .13) & (np.abs(C[:, 1] - 1.155) < .11); door, body = [T[mir]], [T[~side]]
        for t in T[side & ~mir]:
            P = [t[0], t[1], t[2]]; out = []
            for a, k in zip(O, nr):      # (one straight edge at a time: what's outside it is the body's, the rest goes on to the next)
                g = [float(((p[2], p[1]) - a) @ k) for p in P]; I, X = [], []
                for j in range(len(P)):
                    p, r, u, w = P[j], P[(j + 1) % len(P)], g[j], g[(j + 1) % len(P)]; (I if u >= 0 else X).append(p)
                    if (u >= 0) != (w >= 0): s = p + (r - p) * (u / (u - w)); I.append(s); X.append(s)
                if len(X) > 2: out.append(X)
                P = I
                if len(P) < 3: break
            if len(P) > 2:      # (where it was cut: the bits of its skin along the outline, for the door's edge and the hole's)
                for a, k in zip(O, nr):
                    on = [abs(float(((p[2], p[1]) - a) @ k)) < 1e-6 for p in P]
                    for j in range(len(P)):
                        q = (j + 1) % len(P); m_ = (P[j] + P[q]) / 2
                        if on[j] and on[q] and np.hypot(*(P[j][1:3] - P[q][1:3])) > 1e-5 and m_[0] * sg > (.845 if m_[1] < 1.09 else .66): cutS.append((P[j][:3], P[q][:3]))
            for L, tgt in [(P, door)] + [(x, body) for x in out]:
                if len(L) > 2: tgt.append(np.array([[L[0], L[j], L[j + 1]] for j in range(1, len(L) - 1)]))
        return [np.concatenate(q) for q in (body, door)] + [cutS]
    # (its windows shine smoothly: each pane's own curve through what the light shell left it with, which was a bit crumpled)
    gv = D['gv']; n = gv[:, 3:6].copy(); kind = np.where(np.abs(n[:, 0]) > .6, 1 + (n[:, 0] > 0), np.where(n[:, 2] > 0, 3, 4))
    for k in range(1, 5):
        w = kind == k
        if w.sum() < 12: continue
        a, b = (gv[w, 2], gv[w, 1]) if k < 3 else (gv[w, 0], gv[w, 1]); M_ = np.stack([a ** i * b ** j for i in range(4 if k < 3 else 3) for j in range(3 - (i > 1))], 1); f_ = M_ @ np.linalg.lstsq(M_, n[w], rcond=None)[0]; gv[w, 3:6] = f_ / np.linalg.norm(f_, axis=1, keepdims=True)
    B_, G_ = D['v'][D['i'].reshape(-1, 3)], gv[D['gi'].reshape(-1, 3)]; doors = []; uv = B_.reshape(-1, 8)[:, 6:8]; px = pic[np.clip((uv[:, 1] * m['tex']).astype(int), 0, m['tex'] - 1), np.clip((uv[:, 0] * m['tex']).astype(int), 0, m['tex'] - 1)]; W = uv[np.argmax(px.min(1) - 8 * (px.max(1) - px.min(1)))]      # (W: somewhere on its picture that's plain white)
    # (what was left across its windows, a couple of centimetres behind the glass, where they were cut: away, so you see right in)
    C = B_[:, :, :3].mean(1); f_ = np.cross(B_[:, 1, :3] - B_[:, 0, :3], B_[:, 2, :3] - B_[:, 0, :3]); f_ /= np.maximum(1e-12, np.linalg.norm(f_, axis=1, keepdims=True)); kill = np.zeros(len(B_), bool)
    for g in G_[:, :, :3]:
        k = np.cross(g[1] - g[0], g[2] - g[0]); l = np.linalg.norm(k)
        if l < 1e-9: continue
        k /= l; h = (C - g[0]) @ k; P = C - h[:, None] * k; ok = (np.abs(h) > .008) & (np.abs(h) < .030) & (np.abs(f_ @ k) > .8)
        for i in range(3): ok &= (np.cross(g[(i + 1) % 3] - g[i], P - g[i]) @ k) > -1e-7
        kill |= ok
    print('left across its windows:', int(kill.sum())); B_ = B_[~kill]
    for sg in (-1, 1):
        B_, D_, cutS = cut(B_, sg); G_, H_, _ = cut(G_, sg); J = []
        # .. the edge of the door, and of the hole it leaves: a strip going in from the skin, all along the cut
        for a, b in cutS: dn = np.array([-sg * .065, 0, 0]); q = [a, b, b + dn, a + dn]; t = np.cross(q[1] - q[0], q[2] - q[0]); J.append((q, t / max(1e-9, np.linalg.norm(t))))
        strip = lambda way: np.array([[np.r_[q[k], t * s, W] for k in (o if s > 0 else o[::-1])] for q, t in J for s in [way * np.sign(t[2] * (q[0][2] - c[0]) + t[1] * (q[0][1] - c[1]))] for o in ((0, 1, 2), (0, 2, 3))])
        doors.append((np.concatenate([D_, strip(1)]), H_)); B_ = np.concatenate([B_, strip(-1)])
    def put(id, T, G, own):
        def weld(T): W = T.reshape(-1, T.shape[2]); Q = np.round(W * ([20000] * 3 + [60] * 3 + [8000] * (W.shape[1] - 6))).astype('i8'); _, a, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); o = np.argsort(a); rk = np.empty_like(o); rk[o] = np.arange(len(o)); return W[a[o]].astype('f4'), rk[inv.ravel()].astype('u4')
        v, i = weld(T); gv, gi = weld(G); d = np.ptp(v[:, :3], axis=0); M = dict(m, id=id, split=1, tris=len(i) // 3, glass=len(gi) // 3, size=[round(float(x), 5) for x in d]); M.update({} if own else dict(pic='police')); np.savez_compressed(os.path.join(WORK, 'out', id + '.npz'), meta=json.dumps(M), v=v, i=i, gv=gv, gi=gi); print(id, M['tris'], 'tris +', M['glass'], 'glass')
    put('police', B_, G_, True); put('police-door', *doors[0], False); put('police-door-2', *doors[1], False)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a != ['split']: make([i for i in a if i != 'split'])
    if 'split' in a or ('police' in a and '-q' not in a): split()
