# NAN'S HALLWAY, FOR REAL (js/xmas/vrhall.js puts it round you in the headset; the phone's title is a picture of it): built here down to the last fir needle, lit by its own lamps
import os
from fir import *
X0, X1, Y0, Y1, H = -1.75, 1.75, -1.7, 2.7, 2.42; PICS = None; DW, DH = 0.86, 2.04; TREE = (-1.165, 1.36); G = {}      # (G: what goes where when it's baked: bake.py)
def grp(n, *o):
    G.setdefault(n, []).extend(o); return o[0] if o else None
# ---------------- what it's all made of ----------------
@mat('paint')
def _(n): p = n.co(); n.bsdf(n.mix('#d8cbb2', '#dfd3bd', n.noise(p, 1.3, 2)), 0.62, normal=n.bump(n.noise(p, 260, 3, 0.6), 0.0006, 0.5), spec=0.35)
@mat('ceiling')
def _(n): n.bsdf('#e9e3d6', 0.85, normal=n.bump(n.noise(n.co(), 120, 3), 0.0006, 0.4))
@mat('gloss white')
def _(n): p = n.co(); n.bsdf(n.mix('#ece6da', '#e4dccd', n.noise(p, 4, 2)), 0.28, normal=n.bump(n.noise(n.vec(p, (40, 40, 5)), 6, 3), 0.0004, 0.35), coat=0.3, coatr=0.2)
@mat('oak floor')
def _(n):
    uv = n.uv(); r = n.attr('plank'); q = n.new('ShaderNodeCombineXYZ'); n.put(q.inputs[0], n.math('MULTIPLY', r, 37.0)); n.put(q.inputs[1], n.math('MULTIPLY', r, 91.0)); a = n.new('ShaderNodeVectorMath', operation='ADD'); n.put(a.inputs[0], uv); n.put(a.inputs[1], q.outputs[0]); v = a.outputs[0]
    ring = n.noise(n.vec(v, (1.6, 16, 1)), 2.2, 4, 0.55, 0.6); fine = n.noise(n.vec(v, (4, 130, 1)), 3, 4, 0.6); pore = n.noise(n.vec(v, (9, 420, 1)), 2.0, 2); wave = n.math('SINE', n.math('MULTIPLY', ring, 46.0))
    c = n.ramp(n.map(wave, -1, 1), [(0, '#7a5233'), (0.5, '#91643f'), (1, '#a5774d')]); c = n.mix(c, '#5b3a22', n.math('MULTIPLY', n.map(fine, 0.52, 0.72), 0.55)); c = n.mix(c, '#3c2514', n.math('MULTIPLY', n.map(pore, 0.62, 0.75), 0.5)); c = n.mix(c, n.ramp(r, [(0, '#5d3d26'), (0.4, '#8d6340'), (0.75, '#a97d53'), (1, '#74492b')]), 0.42)
    n.bsdf(c, n.map(fine, 0.3, 0.7, 0.24, 0.40), normal=n.bump(n.math('ADD', n.math('MULTIPLY', pore, 0.6), fine), 0.0005, 0.35), coat=0.25, coatr=0.12)
@mat('floor gap')
def _(n): n.bsdf('#140c07', 0.9)
@mat('oak')
def _(n, up=0):
    c1, c2 = '#a87a4a', '#7d5330'; p = n.vec(n.co(), rot=(math.pi / 2, 0, 0) if up == 1 else (0, 0, math.pi / 2)) if up and not (up == 2 and os.environ.get('OLDWOOD')) else n.co(); ring = n.noise(n.vec(p, (13, 1.4, 13)), 2.5, 4, 0.55, 0.7); fine = n.noise(n.vec(p, (150, 6, 150)), 3, 3, 0.6); w = n.math('SINE', n.math('MULTIPLY', ring, 30.0)); c = n.mix(c2, c1, n.map(w, -1, 1)); c = n.mix(c, '#4a2f1a', n.math('MULTIPLY', n.map(fine, 0.52, 0.75), 0.5)); n.bsdf(c, n.map(fine, 0.3, 0.7, 0.30, 0.45), normal=n.bump(fine, 0.0005, 0.35), coat=0.2, coatr=0.15)
@mat('brass')
def _(n): n.bsdf(n.mix('#c89a4a', '#a87a34', n.noise(n.co(), 30, 3)), n.map(n.noise(n.co(), 60, 2), 0.3, 0.7, 0.16, 0.30), 1.0)
@mat('gold')
def _(n): n.bsdf('#d6a548', 0.22, 1.0)
@mat('glass ball')
def _(n, c='#b01224', rough=0.06): n.bsdf(c, rough, 0.85, coat=1.0, coatr=0.02)
@mat('satin ball')
def _(n, c='#d6a548'): n.bsdf(c, 0.34, 0.9)
@mat('glitter')
def _(n, c='#d9b25a'):
    v = n.voro(n.co(), 900, out='Color'); q = n.xyz(v); nm = n.new('ShaderNodeNewGeometry').outputs['Normal']; a = n.new('ShaderNodeVectorMath', operation='SUBTRACT'); n.put(a.inputs[0], v); a.inputs[1].default_value = (0.5, 0.5, 0.5); s = n.new('ShaderNodeVectorMath', operation='SCALE'); n.put(s.inputs[0], a.outputs[0]); s.inputs['Scale'].default_value = 0.9; b = n.new('ShaderNodeVectorMath', operation='ADD'); n.put(b.inputs[0], nm); n.put(b.inputs[1], s.outputs[0]); z = n.new('ShaderNodeVectorMath', operation='NORMALIZE'); n.put(z.inputs[0], b.outputs[0]); n.bsdf(n.mix(c, '#fff3d0', n.map(q[0], 0.6, 1, 0, 0.5)), 0.25, 0.95, normal=z.outputs[0])
@mat('cap')
def _(n): n.bsdf('#cfae66', 0.25, 1.0)
@mat('pot')
def _(n): n.bsdf(n.mix('#7d0f1a', '#8f1622', n.noise(n.co(), 12, 3)), 0.12, coat=1.0, coatr=0.05, normal=n.bump(n.noise(n.co(), 9, 2), 0.002, 0.4))
@mat('moss')
def _(n): p = n.co(); n.bsdf(n.mix('#33421c', '#5d6a2a', n.noise(p, 70, 4)), 0.95, normal=n.bump(n.noise(p, 160, 4), 0.006))
@mat('velvet')
def _(n, c='#8c0c1c'): p = n.co(); n.bsdf(n.mix(c, '#5e0711', n.map(n.noise(p, 60, 4), 0.35, 0.7, 0, 0.5)), 0.75, sheen=1.0, sheenr=0.35, normal=n.bump(n.noise(p, 500, 2), 0.0004))
@mat('satin')
def _(n, c='#d3ac5e'): u = n.uv(); n.bsdf(c, 0.32, normal=n.bump(n.noise(n.vec(u, (3, 900, 1)), 2, 2), 0.0003, 0.5), sheen=0.4, aniso=0.6, spec=0.7)
@mat('paper')
def _(n, pic='redflake', s=2.6, foil=1, rough=0.30):
    v = n.vec(n.uv(), (s, s, s)); c = n.img(f'{PICS}/{pic}.png', v)[0]; f = n.img(f'{PICS}/{pic}_f.png', v, noncol=True)[0] if foil else 0.0; cr = n.bump(n.noise(n.co(), 9, 3, 0.6), 0.004, 0.35); n.bsdf(c, n.math('SUBTRACT', rough, n.math('MULTIPLY', f, 0.08)) if foil else rough, f if foil else 0, normal=cr, coat=0.35 if foil else 0, coatr=0.2)
@mat('berry')
def _(n): n.bsdf(n.mix('#9e0b16', '#c4202a', n.new('ShaderNodeNewGeometry').outputs['Random Per Island']), 0.16, coat=0.6, sss=0.1)
@mat('cone')
def _(n): p = n.co(); n.bsdf(n.mix('#4a2d18', '#8a5e38', n.map(n.new('ShaderNodeNewGeometry').outputs['Pointiness'], 0.46, 0.56)), 0.75, normal=n.bump(n.noise(p, 200, 3), 0.0006))
@mat('orange')
def _(n):
    p = n.co(); x, y, z = n.xyz(p)[:3]; r = n.math('SQRT', n.math('ADD', n.math('MULTIPLY', x, x), n.math('MULTIPLY', y, y))); a = n.math('ARCTAN2', y, x); sp = n.math('ABSOLUTE', n.math('SINE', n.math('MULTIPLY', a, 5.0))); k = n.map(r, 0.0, 0.03); c = n.mix('#b4560f', '#e39a3c', n.map(sp, 0.0, 0.25)); c = n.mix('#e8c07a', c, n.map(sp, 0.04, 0.14)); c = n.mix(c, '#e9c98c', n.map(k, 0.80, 0.86)); c = n.mix(c, '#a04a0c', n.map(k, 0.90, 0.94)); n.bsdf(c, 0.45, trans=0.0, sss=0.2, normal=n.bump(n.noise(p, 180, 3), 0.001))
@mat('rug')
def _(n): u = n.uv(); n.bsdf(n.img(f'{PICS}/rug.png', u, ext='EXTEND')[0], 0.95, normal=n.bump(n.img(f'{PICS}/rug_h.png', u, ext='EXTEND', noncol=True)[0], 0.004, 0.8), sheen=0.35, sheenr=0.6)
@mat('wool')
def _(n, c='#d9c9a4'): n.bsdf(c, 0.95, sheen=0.4, normal=n.bump(n.noise(n.co(), 700, 2), 0.0006))
@mat('shade')
def _(n):
    u = n.xyz(n.uv()); w = n.noise(n.vec(n.co(), (1, 1, 1)), 420, 2); c = n.mix('#efe0c2', '#e2cfa8', w); b = n.bsdf(c, 0.9, normal=n.bump(w, 0.0004)); t = n.new('ShaderNodeBsdfTranslucent'); n.put(t.inputs[0], '#f1d9a8'); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.62; n.t.links.new(b.outputs[0], x.inputs[1]); n.t.links.new(t.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])
@mat('ceramic')
def _(n, c='#dfe3de'): p = n.co(); n.bsdf(n.mix(c, '#b9c6bd', n.map(n.noise(p, 7, 3), 0.45, 0.7, 0, 0.5)), 0.10, coat=0.8, coatr=0.04, normal=n.bump(n.noise(p, 14, 2), 0.0012, 0.4))
@mat('glow')
def _(n, c='#ffb35c', s=6.0): n.emit(c, s)
@mat('wire')
def _(n): n.bsdf('#0e2415', 0.5)
@mat('wax')
def _(n): z = n.xyz(n.co('Generated'))[2]; n.bsdf(n.mix('#f3e6c8', '#ffd08a', n.map(z, 0.6, 1.0)), 0.4, sss=0.5, emit='#ff9a3c', estr=n.map(z, 0.55, 1.0, 0, 0.5))
@mat('clear')
def _(n): n.bsdf('#ffffff', 0.02, trans=1.0, ior=1.45)
@mat('plate')
def _(n): n.bsdf('#eceae4', 0.25)
# ---------------- the room ----------------
def room():
    W, D = X1 - X0, Y1 - Y0; cx, cy = 0, (Y0 + Y1) / 2
    # the floor: every block of it, edges eased, laid herringbone
    w, L = 0.075, 0.375; P = []; F = []; U = []; A = []; rng = np.random.default_rng(3); c, s = math.cos(math.pi / 4), math.sin(math.pi / 4); e = 0.0016; inn = lambda x, y: X0 - 0.3 < x < X1 + 0.3 and Y0 - 0.3 < y < Y1 + 0.3
    for r in range(-60, 60):
        for k in range(-8, 9):
            for v in (0, 1):
                x, y = r * w + k * 2 * L + (L if v else 0), r * w - (L - w if v else 0); lx, ly = (w, L) if v else (L, w); mx, my = x + lx / 2, y + ly / 2; q = (mx * c - my * s, mx * s + my * c + 0.4)
                if not inn(*q): continue
                z = rng.normal(0, 0.00025); tx, ty = rng.normal(0, 0.0012, 2); b = len(P); ring = [(x + 0.0004, y + 0.0004), (x + lx - 0.0004, y + 0.0004), (x + lx - 0.0004, y + ly - 0.0004), (x + 0.0004, y + ly - 0.0004)]; r2 = [(x + e, y + e), (x + lx - e, y + e), (x + lx - e, y + ly - e), (x + e, y + ly - e)]
                for R, zz in ((ring, -0.0022), (r2, 0)):
                    for (X, Y) in R: P.append((X * c - Y * s, X * s + Y * c + 0.4, zz + z + (X - mx) * tx + (Y - my) * ty if zz == 0 else zz))
                F.append((b + 4, b + 5, b + 6, b + 7)); F += [(b + i, b + (i + 1) % 4, b + 4 + (i + 1) % 4, b + 4 + i) for i in range(4)]; uvp = lambda X, Y: ((Y - y, X - x) if v else (X - x, Y - y)); T = r2; U += [uvp(*p) for p in T]
                for i in range(4): U += [uvp(*ring[i]), uvp(*ring[(i + 1) % 4]), uvp(*r2[(i + 1) % 4]), uvp(*r2[i])]
                A += [rng.random()] * 5
    f = mesh('floor blocks', P, F, M('oak floor'), uv=U, attr={'plank': A}); G['hi floor'] = [f]; g = mesh('floor gap', [(X0, Y0, -0.0021), (X1, Y0, -0.0021), (X1, Y1, -0.0021), (X0, Y1, -0.0021)], [(0, 1, 2, 3)], M('floor gap')); G['hi floor'].append(g)
    q = lambda n, p, m: mesh(n, p, [(0, 1, 2, 3)], m)
    grp('shell', q('wall door side', [(X0, Y1, 0), (X1, Y1, 0), (X1, Y1, H), (X0, Y1, H)], M('paint')), q('wall left', [(X0, Y0, 0), (X0, Y1, 0), (X0, Y1, H), (X0, Y0, H)], M('paint')), q('wall right', [(X1, Y1, 0), (X1, Y0, 0), (X1, Y0, H), (X1, Y1, H)], M('paint')), q('wall behind', [(X1, Y0, 0), (X0, Y0, 0), (X0, Y0, H), (X1, Y0, H)], M('paint')), q('ceiling', [(X0, Y0, H), (X0, Y1, H), (X1, Y1, H), (X1, Y0, H)], M('ceiling')))
    skirt = [(0.0, 0.150), (0.006, 0.150), (0.008, 0.146), (0.008, 0.140), (0.012, 0.136), (0.017, 0.128), (0.019, 0.118), (0.019, 0.112), (0.022, 0.108), (0.022, 0.0)]
    dx = DW / 2 + 0.085; fx = 0.46 + 0.085
    path = [(-dx, Y1), (X0, Y1), (X0, Y0), (-fx, Y0)]; grp('shell', sweep('skirting l', [(-o, u) for o, u in skirt], path, M('gloss white'))); path = [(fx, Y0), (X1, Y0), (X1, Y1), (dx, Y1)]; grp('shell', sweep('skirting r', [(-o, u) for o, u in skirt], path, M('gloss white')))
    a = [i / 12 * math.pi / 2 for i in range(13)]; cv = [(0.0, H - 0.105), (0.006, H - 0.105), (0.006, H - 0.096)] + [(0.006 + 0.086 * (1 - math.cos(t)), H - 0.094 + 0.082 * math.sin(t)) for t in a] + [(0.098, H - 0.012), (0.098, H - 0.006), (0.106, H - 0.006), (0.106, H)]
    grp('shell', sweep('coving', [(-o, u) for o, u in cv], [(X1, Y1), (X0, Y1), (X0, Y0), (X1, Y0)], M('ceiling'), closed=True))
    # a light switch, and a socket low down
    for x, y, z, r in ((0.66, Y1 - 0.001, 1.22, 0),): grp('shell', box('switch', 0.086, 0.009, 0.086, x, y - 0.004, z, M('plate'), r, 0.003, 3), box('rocker', 0.024, 0.006, 0.040, x, y - 0.011, z + 0.022, M('plate'), r, 0.002, 2))
    rug()
def arch(x, y, w, h, face, m='gloss white', nm='architrave'):
    """a moulded frame round a doorway; face: -1 looks to -y, 1 to +y"""
    pr = [(0.0, 0.0), (0.0, 0.014), (0.004, 0.018), (0.012, 0.018), (0.016, 0.014), (0.030, 0.015), (0.048, 0.021), (0.060, 0.028), (0.068, 0.028), (0.072, 0.024), (0.072, 0.0)]; o = sweep(nm, pr, [(-w / 2, 0), (-w / 2, h), (w / 2, h), (w / 2, 0)][::-1], M(m)); o.rotation_euler = (math.pi / 2, 0, 0) if face < 0 else (math.pi / 2, 0, math.pi); o.location = (x, y, 0); return o
def panel(l, x0, x1, z0, z1, y, m):
    """a sunk panel with a moulding round it and its middle raised. The door's face is at y, looking to -y"""
    cx, cz, w, h = (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0; P = []; F = []
    for q, d in ((0.0, 0.0), (0.0035, 0.0045), (0.008, 0.006), (0.012, 0.011), (0.014, 0.014), (0.036, 0.0145), (0.038, 0.0135), (0.066, 0.005), (0.070, 0.005)): b = len(P); P += [(x0 + q, y + d, z0 + q), (x1 - q, y + d, z0 + q), (x1 - q, y + d, z1 - q), (x0 + q, y + d, z1 - q)]; F += [(b - 4 + i, b - 4 + (i + 1) % 4, b + (i + 1) % 4, b + i) for i in range(4)] if b else []
    b = len(P) - 4; F.append((b, b + 1, b + 2, b + 3)); o = mesh('panel', P, F, m); shade(o, 25); l.append(o)
def door():
    """the living-room door, shut. Its parts are at y = 2.662 (its face), and in 'door' so they can swing"""
    y = Y1 - 0.040; m = M('gloss white'); l = []; W = DW - 0.008; x = [-W / 2, -W / 2 + 0.105, -0.052, 0.052, W / 2 - 0.105, W / 2]; z = [0.006, 0.215, 0.835, 0.985, DH - 0.125, DH - 0.006]
    def rect(xa, xb, za, zb): l.append(mesh('door face', [(xa, y, za), (xb, y, za), (xb, y, zb), (xa, y, zb)], [(0, 1, 2, 3)], m))
    rect(x[0], x[1], z[0], z[5]); rect(x[4], x[5], z[0], z[5])
    for za, zb in ((z[0], z[1]), (z[2], z[3]), (z[4], z[5])): rect(x[1], x[4], za, zb)
    for za, zb in ((z[1], z[2]), (z[3], z[4])): rect(x[2], x[3], za, zb); panel(l, x[1], x[2], za, zb, y, m); panel(l, x[3], x[4], za, zb, y, m)
    for xa, xb, za, zb, n_ in ((x[0], x[0], z[0], z[5], 0), (x[5], x[5], z[0], z[5], 1)): l.append(mesh('door edge', [(xa, y, za), (xa, y, zb), (xa, y + 0.036, zb), (xa, y + 0.036, za)], [(0, 1, 2, 3)] if n_ else [(3, 2, 1, 0)], m))
    l.append(mesh('door top', [(x[0], y, z[5]), (x[5], y, z[5]), (x[5], y + 0.036, z[5]), (x[0], y + 0.036, z[5])], [(0, 1, 2, 3)], m)); l.append(mesh('door back', [(x[0], y + 0.036, z[0]), (x[5], y + 0.036, z[0]), (x[5], y + 0.036, z[5]), (x[0], y + 0.036, z[5])], [(3, 2, 1, 0)], m)); grp('door', *l)
    hx, hz = W / 2 - 0.058, 1.0; k = []
    k.append(lathe('knob', [(0.030, 0), (0.030, 0.003), (0.027, 0.006), (0.013, 0.008), (0.010, 0.014), (0.010, 0.030), (0.014, 0.036), (0.024, 0.042), (0.029, 0.052), (0.029, 0.062), (0.024, 0.071), (0.013, 0.076), (0.0, 0.077)], M('brass'), 40)); k[-1].rotation_euler = (math.pi / 2, 0, 0); k[-1].location = (hx, y, hz)
    k.append(lathe('escutcheon', [(0.016, 0), (0.016, 0.002), (0.013, 0.004), (0.0, 0.004)], M('brass'), 28)); k[-1].rotation_euler = (math.pi / 2, 0, 0); k[-1].location = (hx, y, hz - 0.075); k[-1].scale = (0.7, 1.15, 1); grp('door metal', *k)
    wreath(0, y - 0.012, 1.565)
    grp('shell', arch(0, Y1, DW + 0.004, DH + 0.004, -1)); lin = []
    for s in (-1, 1): lin.append(box('jamb', 0.014, 0.05, DH, s * (DW / 2 + 0.009), Y1 - 0.0, 0, M('gloss white'), 0, 0))
    grp('shell', *lin)
def cone(loc, s, rot, G_='bits'):
    """a pine cone, scale by scale"""
    P = []; F = []; n = 46
    for i in range(n):
        t = i / n; a = i * 2.39996; r = (0.018 * math.sin(math.pi * min(1, 0.16 + t * 0.86)) ** 0.8 + 0.002); z = -0.028 + t * 0.060; up = 0.25 + t * 1.0; d = Vector((math.cos(a), math.sin(a), 0)); w = 0.0085 * (1 - 0.5 * t); L = 0.013 * (1 - 0.45 * t); sd = Vector((-math.sin(a), math.cos(a), 0)); o = d * r * 0.55 + Vector((0, 0, z)); q = (d * math.cos(up) + Vector((0, 0, 1)) * math.sin(up)); nn = q.cross(sd); b = len(P)
        P += [o - sd * w * 0.4, o + sd * w * 0.4, o + q * L * 0.7 - sd * w * 0.55, o + q * L * 0.7 + sd * w * 0.55, o + q * L, o + q * L * 0.72 - nn * 0.0028]; F += [(b, b + 1, b + 5), (b + 1, b + 3, b + 5), (b + 3, b + 4, b + 5), (b + 4, b + 2, b + 5), (b + 2, b, b + 5), (b, b + 2, b + 3, b + 1), (b + 2, b + 4, b + 3)]
    o = bpy.data.objects.get('cone0')
    if not o: o = mesh('cone0', P, F, M('cone')); core = None
    else: o = inst(o, Matrix(), 'cone')
    o.location = loc; o.scale = (s, s, s); o.rotation_euler = rot; grp(G_, o); return o
def bow(loc, s, m, G_='bits', loops=2, tails=2, rot=(0, 0, 0), wid=0.034, tl=0.19, seed=1):
    """a big tied bow, facing -y"""
    rng = random.Random(seed); l = []; R = Matrix.LocRotScale(Vector(loc), __import__('mathutils').Euler(rot), Vector((s, s, s)))
    for k in range(loops):
        for sd in (-1, 1):
            tilt = (0.30 if k == 0 else -0.28) if loops > 1 else 0.05; sz = 0.092 - 0.014 * k; pts = []
            for i in range(25):
                u = i / 24 * TAU; d = (1 - math.cos(u)) / 2; r = sz * d * (1 + 0.05 * math.sin(u * 2)); th = tilt + math.sin(u) * 0.36 * d ** 0.5; pts.append((sd * r * math.cos(th), -0.012 - 0.024 * d - 0.012 * k * d - 0.006 * math.sin(u), r * math.sin(th) + 0.012 * d))
            o = band('loop', pts, lambda t: wid * (0.42 + 0.58 * min(1, math.sin(t * math.pi) * 1.6)), m, side=(0, 1, 0.12)); o.matrix_world = R; l.append(o)
    for k in range(tails):
        sd = -1 if k % 2 == 0 else 1; pts = [(sd * (0.006 + 0.055 * t + 0.010 * math.sin(t * 7 + k)), -0.014 - 0.016 * math.sin(t * 5 + k) * t - 0.004 * k, -tl * (1 - 0.1 * k) * t) for t in [i / 16 for i in range(17)]]; o = band('tail', pts, lambda t: wid * (0.45 + 0.55 * min(1, t * 3)), m, side=(1, 0.25 * sd, 0), notch=wid * 0.45); o.matrix_world = R; l.append(o)
    kn = ball('knot', 0.0165, m, n=20, sc=(1.0, 0.72, 1.15)); kn.matrix_world = R @ Matrix.LocRotScale(Vector((0, -0.020, 0)), None, Vector((1.0, 0.72, 1.15))); l.append(kn); grp(G_, *l); return l
LIGHTS = []; HANG = []
def bulb(p, d=(0, 0, 1), w=0.05, col=(1, 0.60, 0.26), where='tree', r=0.0052):
    LIGHTS.append((tuple(p), where)); b = bpy.data.objects.get('bulb0')
    if not b: b = lathe('bulb0', [(0.0008, 0.024), (0.0026, 0.021), (0.0046, 0.014), (0.0052, 0.007), (0.0036, 0.0)][::-1], M('glow', '#ffb868', 9.0), 10, cap=True); b.location = (0, 0, -50); c = lathe('bcap0', [(0.0036, -0.010), (0.0040, -0.009), (0.0040, 0.002), (0.0, 0.002)], M('wire'), 8); c.location = (0, 0, -50)
    q = Vector(d).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(); Mx = Matrix.Translation(Vector(p)) @ q; o = inst(b, Mx, 'bulb'); c = inst(bpy.data.objects['bcap0'], Mx, 'bcap'); G.setdefault('bulbs', []).append(o); G.setdefault('caps', []).append(c)
    for z in (o,): z.visible_diffuse = False; z.visible_shadow = False
    l = point(Vector(p) + Vector(d).normalized() * 0.012, w, col, 0.008); l.visible_glossy = False; G.setdefault('lamps', []).append(l)
SPR = {}
def sprays():
    if SPR: return SPR
    for k, a in dict(t0=dict(length=0.30, side=13, bushy=0.10), t1=dict(length=0.30, side=12, bushy=0.18), t2=dict(length=0.26, side=11, bushy=0.05, fan=0.46), g0=dict(length=0.20, side=11, bushy=0.75, fan=0.50), g1=dict(length=0.18, side=10, bushy=0.9, fan=0.55)).items():
        o = spray('spray ' + k, rng=np.random.default_rng(len(SPR) + 11), per=2300, W=0.0017, **a); o.location = (0, 0, -60); SPR[k] = o
    return SPR
FIR = []      # every spray that's put up: (which, its place, for whom): the game's cards go exactly here
def put(k, p, d, up, s, roll, who): 
    y = Vector(d).normalized(); z = Vector(up); z = (z - y * z.dot(y)).normalized(); x = y.cross(z); Mx = Matrix((x, y, z)).transposed().to_4x4(); Mx = Matrix.Translation(Vector(p)) @ Mx @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(s, 4); o = inst(sprays()[k], Mx, 'fir ' + who); grp('fir ' + who, o); FIR.append((k, Mx.copy(), who)); return Mx
def thick(B, tx, ty, z0, top):
    """so you can't see through it: shoots all the way in along every bough, some standing up off it and some hanging under it, shorter boughs in the gaps between, and a bushy middle round the trunk"""
    q = random.Random(21); up = Vector((0, 0, 1)); ok = lambda p: p.x > X0 + 0.02 and p.y < Y1 - 0.02
    def along(b0, d, L, dr, u): return b0 + d * L * u + Vector((0, 0, -dr * L * u * u))
    def one(k, p, dd, s, r=0.4):
        dd = dd.normalized(); e = p + dd * 0.28 * s
        if ok(p) and e.x < X0 + 0.015: dd.x += (X0 + 0.015 - e.x) / (0.28 * s); dd.normalize()
        if ok(p): put(k, p, dd, up, s, q.gauss(0, r), 'tree')
    for b0, d, L, dr, u0, t, s in B:
        side = up.cross(d).normalized(); x = u0 * L - 0.05; j = 0; ax = lambda u: (along(b0, d, L, dr, min(1.05, u + 0.05)) - along(b0, d, L, dr, u - 0.05)).normalized()
        while x > 0.05:
            u = x / L; p = along(b0, d, L, dr, u); a = ax(u); big = min(1, 0.50 + 0.30 * u) * (0.82 + 0.18 * (1 - t))
            for sd in (-1, 1): one(q.choice(['t2', 't1']), p, a + side * sd * q.uniform(0.65, 1.0) + up * q.gauss(0.10, 0.18), big * q.uniform(0.85, 1.1))
            if j % 2 == 0: one('t2', p, a + side * q.uniform(-0.5, 0.5) + up * q.uniform(0.35, 0.8), big * 0.72)
            else: one('t2', p, a + side * q.uniform(-0.6, 0.6) - up * q.uniform(0.25, 0.55), big * 0.72)
            x -= 0.078; j += 1
        p = along(b0, d, L, dr, max(u0, 0.35) + 0.10); a = ax(0.8); one('t2', p, a + side * q.uniform(-0.3, 0.3) + up * 0.45, 0.62 * s); one('t2', p, a + side * q.choice((-0.7, 0.7)) - up * 0.10, 0.62 * s)
    # the gaps: a shorter bough between each and the next, a little higher
    for (b0, d, L, dr, u0, t, s), nx in zip(B, B[1:]):
        m = (d + nx[1]).normalized() if d.dot(nx[1]) > 0.1 else d; b = b0 + Vector((0, 0, 0.045)); l = L * q.uniform(0.70, 0.86)
        if l < 0.12: continue
        side = up.cross(m).normalized(); v = max(0.0, 1 - 0.28 * s / l)
        for u, k, sz, sw in ((v, 't1', 0.92 * s, 0), (v * 0.92, 't2', 0.66 * s, 0.8), (v * 0.92, 't2', 0.66 * s, -0.8), (v * 0.5, 't2', 0.62, 0.7), (v * 0.5, 't2', 0.62, -0.7)): one(k, along(b, m, l, dr, u), m - up * dr * 1.2 * u + side * sw + up * q.gauss(0.05, 0.12), sz)
    # the middle
    n = 34
    for i in range(n):
        h = i / (n - 1); z = z0 - 0.03 + (top - z0 - 0.16) * h; w = 0.62 * (1 - h) + 0.34
        for j in range(5): a = i * 2.4 + j / 5 * TAU + q.gauss(0, 0.2); o = Vector((math.cos(a), math.sin(a), 0)); one(q.choice(['t2', 't1']), Vector((tx, ty, z)) + o * 0.03, o + up * q.uniform(-0.15, 0.45), min(0.95, w * 1.35), 0.8)
def tree():
    rng = random.Random(8); tx, ty = TREE; z0, top = 0.40, 2.02; up = Vector((0, 0, 1)); hang = []; B = []; pot()
    grp('bits', tube('trunk', [(tx + 0.006 * math.sin(i), ty + 0.005 * math.cos(i * 1.3), 0.26 + i / 14 * (top - 0.30)) for i in range(15)], lambda t: 0.027 * (1 - t) + 0.006, M('twig'), 12)); tiers = 17; k = 0
    for i in range(tiers):
        t = i / (tiers - 1); z = z0 + (top - z0 - 0.10) * (t ** 0.92); R = 0.575 * (1 - t) ** 0.88 + 0.085; n = max(4, round(9.5 * (1 - t) + 4)); off = i * 1.17
        for j in range(n):
            a = off + j / n * TAU + rng.gauss(0, 0.10); L = R * rng.uniform(0.90, 1.07); el = 0.10 + 0.95 * t ** 1.6 + rng.gauss(0, 0.05); d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); b0 = Vector((tx, ty, z)); dr = 0.24 * (1 - t); at = lambda u: b0 + d * L * u + Vector((0, 0, -dr * L * u * u)); di = lambda u: (at(min(1.05, u + 0.05)) - at(u - 0.05)).normalized(); lim = lambda p: X0 + 0.02 < p.x and p.y < Y1 - 0.02
            if L > 0.17: grp('bits', tube('bough', [at(u / 6) for u in range(6)], lambda q: 0.0055 * (1 - q) + 0.002, M('twig'), 6))
            s = min(1.0, L / 0.34 + 0.18); e = at(1.0); Ls = 0.30 * s; u0 = max(0.0, 1 - Ls / L)
            put(rng.choice(['t0', 't1']), at(u0), di(u0 + 0.5 * (1 - u0)), up, s * rng.uniform(0.95, 1.08), rng.gauss(0, 0.25), 'tree')
            for q in range(1, 4):
                u = u0 - q * 0.15 / L
                if u < 0.10: break
                for sd in (-1, 1): dd = (di(u) + up.cross(d).normalized() * sd * 0.85 + up * rng.gauss(0.05, 0.12)).normalized(); put(rng.choice(['t2', 't1']), at(u), dd, up, min(1, 0.52 + 0.2 * u) * (0.8 + 0.2 * (1 - t)), rng.gauss(0, 0.3), 'tree')
            hang.append((e, d, t, a, L)); k += 1; B.append((b0, d, L, dr, u0, t, s))
    thick(B, tx, ty, z0, top)
    for j in range(5): a = j / 5 * TAU; put('t2', (tx, ty, top - 0.16 + 0.01 * j), (math.cos(a) * 0.42, math.sin(a) * 0.42, 1), (math.cos(a), math.sin(a), 0), 0.62, 0, 'tree')
    put('t0', (tx, ty, top - 0.20), (0.02, 0, 1), (1, 0, 0), 0.72, 0, 'tree'); star((tx, ty, top + 0.115))
    # the lights: one string, round and round it from the bottom, in and out of the boughs
    n = 118; W = []
    for i in range(n):
        t = i / (n - 1); a = 0.7 + 0.85 * TAU * 9 * (1 - (1 - t) ** 1.55) / 0.85; z = z0 - 0.02 + (top - z0 - 0.06) * t; R = (0.565 * (1 - min(1, max(0, (z - z0) / (top - z0 - 0.1)))) ** 0.88 + 0.055) * rng.uniform(0.76, 0.98); x, y = tx + math.cos(a) * R, ty + math.sin(a) * R; x = max(x, X0 + 0.035); p = Vector((x, y, z - 0.05 * R + rng.gauss(0, 0.012))); d = Vector((math.cos(a) * 0.5, math.sin(a) * 0.5, 0.9 + rng.gauss(0, 0.3))); W.append(p); bulb(p, d, 0.062, where='tree')
    pts = []
    for i in range(n - 1):
        for q in range(3): u = q / 3; p = W[i].lerp(W[i + 1], u); pts.append(p - Vector((0, 0, 0.010 + 0.03 * math.sin(u * math.pi))))
    grp('wires', tube('tree wire', pts, 0.0011, M('wire'), 5))
    # the baubles, hung where the boughs end and in between them, biggest at the bottom
    kinds = [('glass ball', '#a50f20'), ('satin ball', '#cf9f45'), ('glass ball', '#d9ad55'), ('glitter', '#d9b25a'), ('satin ball', '#8c0c1c'), ('glass ball', '#e6e0d6'), ('glitter', '#a5121f'), ('satin ball', '#e4dccb')]; used = []
    for i, (e, d, t, a, L) in enumerate(hang):
        if t > 0.93: continue
        for q in range(2 if t < 0.72 else 1):
            u = 0.90 if q == 0 else 0.60; r = (0.034 - 0.013 * t) * rng.uniform(0.85, 1.15); p = Vector((tx, ty, 0)) + Vector((math.cos(a + q * 0.33), math.sin(a + q * 0.33), 0)) * L * u * math.cos(0.1); p.z = e.z - 0.012 - r - (0.02 if q == 0 else 0.055)
            if p.x < X0 + r + 0.01 or p.y > Y1 - r - 0.01 or any((p - o).length < r + s + 0.030 for o, s in used): continue
            if (i + q) % 5 == 4 and t < 0.8: cone(p + Vector((0, 0, r * 0.6)), 1.0 - 0.3 * t, (math.pi + rng.gauss(0, 0.2), rng.gauss(0, 0.2), rng.random() * 6)); used.append((p, r)); continue
            used.append((p, r)); hangball(p, r, kinds[(i * 3 + q * 5) % len(kinds)], 0.03 + rng.random() * 0.01)
    G['hang'] = used
def hangball(p, r, kind, thr=0.03):
    k = M(*kind); key = 'ball ' + ' '.join(kind); o = bpy.data.objects.get(key)
    if not o: o = ball(key, 1.0, k, (0, 0, -50), 40)
    q = inst(o, Matrix.Translation(p) @ Matrix.Scale(r, 4), 'bauble'); grp('balls', q); HANG.append((tuple(p), r, kind)); c = lathe('cap', [(0.24, 0.95), (0.25, 0.97), (0.25, 1.15), (0.20, 1.18), (0.0, 1.18)], M('cap'), 9) if not bpy.data.objects.get('cap0') else None
    if c: c.name = 'cap0'; c.location = (0, 0, -50)
    grp('bits', inst(bpy.data.objects['cap0'], Matrix.Translation(p) @ Matrix.Scale(r, 4), 'cap')); grp('bits', tube('thread', [p + Vector((0, 0, r * 1.15)), p + Vector((0, 0, r * 1.15 + thr))], 0.0006, M('cap'), 4))
def pot():
    tx, ty = TREE; o = lathe('pot', [(0.0, 0.0), (0.118, 0.0), (0.124, 0.004), (0.126, 0.012), (0.140, 0.09), (0.158, 0.20), (0.166, 0.262), (0.172, 0.266), (0.180, 0.270), (0.183, 0.280), (0.183, 0.300), (0.178, 0.306), (0.166, 0.306), (0.160, 0.300), (0.156, 0.270)], M('pot'), 72, (tx, ty, 0), False); grp('bits', o)
    for z, r in ((0.262, 0.1668), (0.288, 0.1835)): t = lathe('pot line', [(r, z - 0.0035), (r + 0.0012, z), (r, z + 0.0035)], M('gold'), 72, (tx, ty, 0), False); grp('bits', t)
    m = ball('moss', 0.158, M('moss'), (tx, ty, 0.262), 48, (1, 1, 0.24)); d = m.modifiers.new('d', 'DISPLACE'); x = bpy.data.textures.new('mo', 'CLOUDS'); x.noise_scale = 0.03; d.texture = x; d.strength = 0.03; grp('bits', m)
def star(c, R=0.092):
    P = [(0, -0.026, 0), (0, 0.026, 0)]; F = []
    for i in range(10): a = i / 10 * TAU; r = R if i % 2 == 0 else R * 0.44; P.append((r * math.sin(a), 0, r * math.cos(a)))
    for i in range(10): j = (i + 1) % 10; F += [(0, 2 + i, 2 + j), (1, 2 + j, 2 + i)]
    o = mesh('star', P, F, M('glitter', '#f0c860')); bevel(o, 0.002, 2, 10); o.location = c; o.rotation_euler = (0, 0, 0.35); grp('bits', o); grp('bits', lathe('star foot', [(0.010, -0.075), (0.013, -0.06), (0.008, -0.03), (0.0, -0.02)], M('gold'), 16, (c[0], c[1], c[2] - 0.03))); bulb((c[0] - 0.01, c[1] - 0.05, c[2] - 0.012), (0, -1, 0.2), 0.10, where='star')
def garland():
    """over the door and down each side of it, and its lights"""
    rng = random.Random(3); y = Y1 - 0.055; zt = DH + 0.165; hx = DW / 2 + 0.125; run = lambda a, b, sag, n: [(a[0] + (b[0] - a[0]) * i / n, y, a[1] + (b[1] - a[1]) * i / n - math.sin(i / n * math.pi) * sag) for i in range(n + 1)]
    top = run((-hx - 0.03, zt), (hx + 0.03, zt), 0.035, 30); L = run((-hx, zt), (-hx - 0.02, 1.02), 0, 28); Rr = run((hx, zt), (hx + 0.02, 1.02), 0, 28); li = []
    for line, m in ((top, 1.0), (L, 0.9), (Rr, 0.9)):
        n = len(line)
        for i, p in enumerate(line):
            f = Vector(line[min(n - 1, i + 1)]) - Vector(line[max(0, i - 1)]); f.normalize(); tap = 1 - 0.45 * max(0, (i / (n - 1) - 0.72) / 0.28) if line is not top else 1
            for q in range(4): s = (1 if q % 2 else -1) if line is top else 1; a = rng.random() * TAU; sd = f.cross(Vector((0, 1, 0))); o = (sd * math.cos(a) + Vector((0, -1, 0)) * abs(math.sin(a)) * 0.9); d = f * s * 0.75 + o * rng.uniform(0.5, 0.95) + Vector((0, 0, -0.18)); put(rng.choice(['g0', 'g1', 'g0']), Vector(p) + o * 0.012, d, Vector((0, -1, 0.35)), m * tap * rng.uniform(0.62, 0.92), rng.random() * TAU, 'garland')
            if i % 2 == 0: q = Vector(p) + Vector((rng.gauss(0, 0.035), -0.060 - rng.random() * 0.030, rng.gauss(0, 0.03))); li.append(q); bulb(q, (rng.gauss(0, 0.5), -1, rng.gauss(0.2, 0.5)), 0.05, where='garland')
    rr = random.Random(9); kinds = [('glass ball', '#a50f20'), ('satin ball', '#cf9f45'), ('glitter', '#d9b25a'), ('glass ball', '#d9ad55'), ('satin ball', '#8c0c1c')]; k = 0
    for i in range(3, 28, 3): p = Vector(top[i]) + Vector((0, -0.085, -0.035 - 0.02 * (i % 2))); (hangball(p, 0.024 + 0.004 * (i % 3), kinds[k % 5], 0.02) if abs(i - 15) > 1 else None); k += 1
    for line in (L, Rr):
        for i in (6, 11, 16, 21): p = Vector(line[i]) + Vector((rr.gauss(0, 0.03), -0.085, 0)); (cone(p, 1.25, (rr.random() * 6, rr.random() * 6, 0)) if i in (6, 16) else hangball(p, 0.024, kinds[(k + i) % 5], 0.02)); k += 1
        for i in range(4, 26, 3): berries(Vector(line[i]) + Vector((rr.gauss(0, 0.04), -0.075, rr.gauss(0, 0.03))), 5, rr)
    for i in range(2, 30, 4): berries(Vector(top[i]) + Vector((0, -0.085, 0.02)), 5, rr)
    bow((0, y - 0.095, zt - 0.02), 1.75, M('velvet'), loops=2, seed=4, tl=0.17); bow((-hx, y - 0.085, zt - 0.01), 1.15, M('velvet'), loops=1, seed=5); bow((hx, y - 0.085, zt - 0.01), 1.15, M('velvet'), loops=1, seed=6)
def berries(c, n, rng, G_='bits', r=0.0058):
    b = bpy.data.objects.get('berry0')
    if not b: b = ball('berry0', 1.0, M('berry'), (0, 0, -50), 16)
    for i in range(n): grp(G_, inst(b, Matrix.Translation(Vector(c) + Vector((rng.gauss(0, 0.009), rng.gauss(0, 0.006), rng.gauss(0, 0.009)))) @ Matrix.Scale(r * rng.uniform(0.85, 1.2), 4), 'berry'))
def wreath(cx, y, cz, R=0.185):
    rng = random.Random(12)
    for i in range(62):
        a = i / 62 * TAU; ro = R + rng.gauss(0, 0.012); p = Vector((cx + math.cos(a) * ro, y - 0.012 - rng.random() * 0.02, cz + math.sin(a) * ro)); t = Vector((-math.sin(a), 0, math.cos(a))); o = Vector((math.cos(a), 0, math.sin(a))); d = t * 0.9 + o * rng.gauss(0.10, 0.55) + Vector((0, -1, 0)) * rng.uniform(0.05, 0.6); put(rng.choice(['g0', 'g1']), p, d, Vector((0, -1, 0)), rng.uniform(0.48, 0.66), rng.random() * TAU, 'wreath')
    for i in range(12): a = i / 12 * TAU + 0.2; r = R + rng.gauss(0, 0.02); berries((cx + math.cos(a) * r, y - 0.062, cz + math.sin(a) * r), 6, rng, 'door bits')
    for a in (0.6, 2.4, 3.7, 5.6): cone((cx + math.cos(a) * R, y - 0.062, cz + math.sin(a) * R), 1.15, (rng.random() * 6, rng.random() * 6, 0), 'door bits')
    for a in (1.5, 3.05, 0.02): o = lathe('orange', [(0.0, 0), (0.030, 0.0), (0.031, 0.002), (0.030, 0.004), (0.0, 0.004)], M('orange'), 36); o.location = (cx + math.cos(a) * R, y - 0.066, cz + math.sin(a) * R); o.rotation_euler = (math.pi / 2 + rng.gauss(0, 0.3), rng.gauss(0, 0.3), 0); grp('door bits', o)
    bow((cx, y - 0.070, cz - R + 0.004), 1.25, M('velvet'), 'door bits', seed=2, tl=0.17)
def swags():
    """fairy lights along under the coving, on their wire"""
    rng = random.Random(6)
    def go(a, b, n, w=0.055):
        pts = [];
        for k in range(n):
            for i in range(10): t = i / 10; pts.append(Vector(a).lerp(Vector(b), (k + t) / n) + Vector((0, 0, -math.sin(t * math.pi) * 0.105)))
        pts.append(Vector(b)); grp('wires', tube('swag wire', pts, 0.0012, M('wire'), 5)); [bulb(p - Vector((0, 0, 0.006)), (rng.gauss(0, 0.2), rng.gauss(0, 0.2), -1), w, where='swag') for i, p in enumerate(pts) if i % 10 and i % 1 == 0]
    z = H - 0.135; go((X0 + 0.012, Y0 + 0.02, z), (X0 + 0.012, Y1 - 0.02, z), 5); go((X1 - 0.012, Y0 + 0.02, z), (X1 - 0.012, Y1 - 0.02, z), 5)
def table():
    m = M('oak'); cx, cy = X1 - 0.205, 1.30; t = box('table top', 0.34, 1.12, 0.026, cx, cy, 0.792, m, 0, 0.005, 3); grp('props', t, box('apron f', 0.018, 0.98, 0.095, cx - 0.135, cy, 0.697, m, 0, 0.002), box('apron b', 0.018, 0.98, 0.095, cx + 0.135, cy, 0.697, m, 0, 0.002), box('apron l', 0.26, 0.018, 0.095, cx, cy - 0.49, 0.697, M('oak', 2), 0, 0.002), box('apron r', 0.26, 0.018, 0.095, cx, cy + 0.49, 0.697, M('oak', 2), 0, 0.002), box('drawer', 0.012, 0.40, 0.070, cx - 0.146, cy, 0.710, m, 0, 0.003, 3), box('low shelf', 0.25, 0.96, 0.018, cx, cy, 0.150, m, 0, 0.003))
    for a in (-1, 1):
        for b in (-1, 1): P = [(sx * r, sy * r, z) for z, r in ((0, 0.0125), (0.69, 0.021), (0.792, 0.021)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F = [(3, 2, 1, 0), (8, 9, 10, 11)] + [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(2) for j in range(4)]; o = mesh('leg', P, F, M('oak', 1)); o.location = (cx + a * 0.138, cy + b * 0.488, 0); bevel(o, 0.003, 2); grp('props', o)
    k = lathe('drawer knob', [(0.008, 0), (0.006, 0.006), (0.006, 0.012), (0.013, 0.018), (0.015, 0.024), (0.011, 0.030), (0, 0.032)], M('brass'), 24, (cx - 0.152, cy, 0.745)); k.rotation_euler = (0, -math.pi / 2, 0); grp('props', k); top = 0.818
    # the lamp
    lx, ly = cx + 0.02, cy + 0.36; grp('props', lathe('lamp foot', [(0.062, 0), (0.064, 0.004), (0.064, 0.010), (0.050, 0.014), (0.036, 0.018)], M('brass'), 40, (lx, ly, top)), lathe('lamp jar', [(0.034, 0.018), (0.050, 0.030), (0.070, 0.060), (0.076, 0.095), (0.066, 0.135), (0.040, 0.170), (0.024, 0.190), (0.020, 0.205), (0.022, 0.212)], M('ceramic'), 48, (lx, ly, top)), lathe('lamp neck', [(0.022, 0.210), (0.023, 0.216), (0.012, 0.220), (0.010, 0.250), (0.016, 0.252), (0.016, 0.290), (0, 0.292)], M('brass'), 28, (lx, ly, top)))
    P = []; F = []; U = []; n = 120; zs = [0.262, 0.266, 0.35, 0.44, 0.466, 0.470]; rr = [0.142, 0.143, 0.118, 0.092, 0.0845, 0.084]
    for z, r in zip(zs, rr):
        for j in range(n): a = j / n * TAU; q = r + (0.0024 if j % 2 else -0.0012); P.append((q * math.cos(a), q * math.sin(a), z))
    for i in range(5):
        for j in range(n): q = (j + 1) % n; F.append((i * n + j, i * n + q, i * n + n + q, i * n + n + j)); U += [(j / n, zs[i]), ((j + 1) / n, zs[i]), ((j + 1) / n, zs[i + 1]), (j / n, zs[i + 1])]
    s = mesh('lampshade', P, F, M('shade'), uv=U); s.location = (lx, ly, top); grp('shade', s); [grp('props', lathe('shade trim', [(r - 0.001, z - 0.004), (r + 0.004, z - 0.004), (r + 0.004, z + 0.004), (r - 0.001, z + 0.004)], M('satin', '#c79a55'), 72, (lx, ly, top), False)) for r, z in ((0.1425, 0.265), (0.0848, 0.467))]
    b = ball('lamp bulb', 0.028, M('glow', '#ffcf94', 14), (lx, ly, top + 0.34), 20, (1, 1, 1.2)); b.visible_shadow = b.visible_diffuse = False; grp('hidden', b); l = point((lx, ly, top + 0.345), 9.5, (1, 0.72, 0.42), 0.028); G.setdefault('lamps', []).append(l)
    # a candle in a glass, in a ring of fir
    qx, qy = cx - 0.01, cy + 0.135; grp('props', lathe('candle', [(0.0, 0.004), (0.031, 0.004), (0.031, 0.060), (0.027, 0.064), (0.010, 0.060), (0.0, 0.0595)], M('wax'), 36, (qx, qy, top)), tube('wick', [(qx, qy, top + 0.058), (qx + 0.001, qy, top + 0.070)], 0.0009, M('floor gap'), 5)); g = lathe('candle glass', [(0.0, 0.0), (0.036, 0.0), (0.038, 0.003), (0.038, 0.090), (0.0368, 0.0905), (0.0355, 0.090), (0.0355, 0.004), (0.0, 0.0035)], M('clear'), 40, (qx, qy, top)); g.visible_shadow = False; grp('glass', g)
    f = lathe('flame', [(0.0, 0.068), (0.0036, 0.073), (0.0046, 0.080), (0.0030, 0.090), (0.0, 0.102)], M('glow', '#ffb04a', 22), 14, (qx + 0.001, qy, top)); f.visible_shadow = False; f.visible_diffuse = False; grp('flame', f); G['lamps'].append(point((qx, qy, top + 0.084), 0.55, (1, 0.58, 0.24), 0.006)); rng = random.Random(4)
    for i in range(12): a = i / 12 * TAU; put('g1', (qx + math.cos(a) * 0.050, qy + math.sin(a) * 0.050, top + 0.010), (-math.sin(a) + math.cos(a) * 0.35, math.cos(a) + math.sin(a) * 0.35, 0.10), (0, 0, 1), 0.42, rng.random() * 3, 'table')
    for i in range(5): a = i / 5 * TAU + 0.4; berries((qx + math.cos(a) * 0.060, qy + math.sin(a) * 0.060, top + 0.026), 4, rng, 'props')
    # the presents
    gift(cx - 0.02, cy - 0.10, top, 0.20, 0.16, 0.115, ('greendot', 3.2, 1), 'satin #c9a154', 0.18, 1); gift(cx + 0.01, cy - 0.375, top, 0.185, 0.185, 0.165, ('redflake', 2.7, 1), 'satin #e9e0cd', -0.22, 2); gift(cx - 0.02, cy + 0.20, 0.168, 0.21, 0.30, 0.13, ('tartan', 2.4, 0), 'satin #c9a154', 0.06, 7)
    gift(cx - 0.30, cy - 0.10, 0, 0.30, 0.36, 0.25, ('navystar', 2.2, 1), 'satin #d9d4c8', 0.24, 3); gift(cx - 0.26, cy + 0.40, 0, 0.25, 0.27, 0.19, ('krafttree', 2.7, 0), 'velvet #8c0c1c', -0.18, 4); gift(TREE[0] + 0.30, TREE[1] - 0.42, 0, 0.27, 0.25, 0.23, ('redflake', 2.2, 1), 'satin #c9a154', 0.30, 5); gift(TREE[0] - 0.06, TREE[1] - 0.52, 0, 0.24, 0.32, 0.12, ('greendot', 2.8, 1), 'satin #e9e0cd', -0.42, 6); gift(TREE[0] - 0.03, TREE[1] - 0.52, 0.121, 0.15, 0.15, 0.115, ('navystar', 3.0, 1), 'satin #c9a154', 0.15, 8)
def gift(x, y, z, w, d, h, pp, rb, rz, seed):
    pic, s, foil = pp; m = M('paper', pic, s, foil, 0.30 if foil else 0.55); rm = M(*rb.split(' ')); R = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z'); o = box('gift', w, d, h, 0, 0, 0.0008, m, 0, 0.0035, 3); o.matrix_world = R @ Matrix.Translation((0, 0, 0.0008)); l = [o]; e = 0.0016
    for ax in (0, 1):
        a, wd = (w, d) if ax == 0 else (d, w); hw = a / 2 + e; pts = [(-hw, 0.002), (-hw, h * 0.5), (-hw, h - 0.004), (-hw + 0.004, h + e), (0, h + e * 1.6), (hw - 0.004, h + e), (hw, h - 0.004), (hw, h * 0.5), (hw, 0.002)]; q = [Vector((u, 0, v)) if ax == 0 else Vector((0, u, v)) for u, v in pts]; b = band('ribbon', q, 0.026, rm, side=(0, 1, 0) if ax == 0 else (1, 0, 0), th=0.0006); b.matrix_world = R; l.append(b)
    grp('props', *l); lb = []; rng = random.Random(seed)
    for k in range(7):      # (its bow: loops all round, standing up)
        a = k / 7 * TAU + rng.random() * 0.3; el = 0.35 if k % 2 else 0.85; sz = 0.052 if k % 2 else 0.044; pts = []
        for i in range(17): u = i / 16 * TAU; dd = (1 - math.cos(u)) / 2; th = el + math.sin(u) * 0.42 * dd ** 0.5; r = sz * dd; pts.append((r * math.cos(th) * math.cos(a), r * math.cos(th) * math.sin(a), 0.004 + r * math.sin(th)))
        b = band('bow loop', pts, lambda t: 0.024 * (0.4 + 0.6 * min(1, math.sin(t * math.pi) * 1.6)), rm, side=(-math.sin(a), math.cos(a), 0), th=0.0006); b.matrix_world = R @ Matrix.Translation((0, 0, h)); lb.append(b)
    for sd in (-1, 1): pts = [((0.10 * t) * sd * 0.8, 0.02 * sd + 0.05 * t * sd, 0.006 + 0.020 * math.sin(t * math.pi)) for t in [i / 10 for i in range(11)]]; b = band('bow tail', pts, 0.022, rm, side=(0.4, -1, 0), th=0.0006, notch=0.010); b.matrix_world = R @ Matrix.Translation((0, 0, h)); lb.append(b)
    grp('props', *lb)
def rug():
    w, L = 1.05, 3.30; y0 = -1.05; nx, ny = 24, 70; P = []; F = []; U = []
    for j in range(ny + 1):
        for i in range(nx + 1): u, v = i / nx, j / ny; e = min(u, 1 - u) * w; f = min(v, 1 - v) * L; hh = 0.011 * min(1, min(e, f) / 0.012 + 0.25) + 0.0012 * math.sin(v * 21 + u * 3) * (1 - abs(u - 0.5)); P.append(((u - 0.5) * w, y0 + v * L, hh))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1)); U += [(i / nx, j / ny), ((i + 1) / nx, j / ny), ((i + 1) / nx, (j + 1) / ny), (i / nx, (j + 1) / ny)]
    r = mesh('rug', P, F, M('rug'), uv=U, smooth=True); G['hi floor'].append(r); edge = [(-w / 2, y0), (w / 2, y0), (w / 2, y0 + L), (-w / 2, y0 + L)]; s = mesh('rug edge', [(*p, z) for p in edge for z in (0, 0.0035)], [(i * 2, (i * 2 + 2) % 8, (i * 2 + 3) % 8, i * 2 + 1) for i in range(4)], M('wool', '#7a1622')); G['hi floor'].append(s); rng = random.Random(1); l = []
    for e_, s_ in ((y0, -1), (y0 + L, 1)):      # (a fringe at both ends)
        for i in range(66): x = -w / 2 + (i + 0.5) / 66 * w; a = rng.gauss(0, 0.004); l.append(tube('fringe', [(x, e_, 0.006), (x + a * 0.3, e_ + s_ * 0.012, 0.0065), (x + a, e_ + s_ * 0.030, 0.004), (x + a * 1.8, e_ + s_ * 0.052, 0.0032)], lambda t: 0.0030 + 0.0016 * t, M('wool'), 6))
    G['hi floor'] += l
@mat('frost')
def _(n):
    p = n.co('Generated'); x, y, z = n.xyz(p)[:3]; w = n.co(); f = n.noise(w, 24, 5, 0.65); edge = n.math('MINIMUM', n.math('MINIMUM', x, n.math('SUBTRACT', 1.0, x)), n.math('MULTIPLY', z, 1.6)); fr = n.map(n.math('ADD', edge, n.math('MULTIPLY', f, -0.35)), -0.16, 0.10, 1, 0); fern = n.map(n.voro(n.vec(w, (30, 1, 14), rot=(0, 0.5, 0)), 3.0), 0.0, 0.5, 1, 0.55); sky = n.ramp(z, [(0, '#7f97bd'), (0.35, '#4d6796'), (1, '#22335f')]); lamp = n.math('MULTIPLY', n.map(n.math('SQRT', n.math('ADD', n.math('POWER', n.math('MULTIPLY', n.math('SUBTRACT', x, 0.3), 0.35), 2.0), n.math('POWER', n.math('SUBTRACT', z, 0.70), 2.0))), 0.0, 0.32, 1, 0), 0.8); c = n.mix(sky, '#ffbd6e', lamp); c = n.mix(c, '#dfeaf8', n.math('MULTIPLY', fr, fern)); n.emit(c, 0.62)
@mat('felt')
def _(n, c='#96121f'): p = n.co(); n.bsdf(n.mix(c, '#000000', n.map(n.noise(p, 160, 4), 0.35, 0.75, 0, 0.28)), 0.95, sheen=0.6, normal=n.bump(n.noise(p, 420, 3), 0.0010))
@mat('fluff')
def _(n): p = n.co(); n.bsdf('#efe9dc', 1.0, sheen=1.0, sheenr=0.7, normal=n.bump(n.noise(p, 130, 5, 0.7), 0.012, 0.8))
@mat('coir')
def _(n): p = n.co(); n.bsdf(n.mix('#7c5a34', '#a87f4c', n.noise(p, 320, 3)), 1.0, normal=n.bump(n.noise(p, 460, 3), 0.006))
def stocking(x, y, z, c, letter, rng):
    """one each, hung from its peg by a loop. Facing +y (it's on the wall behind you)"""
    o = [(-0.052, 0.0), (0.056, 0.0), (0.060, -0.11), (0.064, -0.185), (0.074, -0.222), (0.110, -0.250), (0.138, -0.285), (0.140, -0.322), (0.112, -0.346), (0.062, -0.350), (0.012, -0.338), (-0.030, -0.305), (-0.050, -0.255), (-0.056, -0.17), (-0.054, -0.08)]; n = 90; Q = []
    for i in range(n):      # (rounded off, all the way round it)
        u = i / n * len(o); k = int(u); f = u - k; a, b, c_, d = [Vector(o[(k + j) % len(o)]) for j in (-1, 0, 1, 2)]; Q.append(0.5 * ((2 * b) + (c_ - a) * f + (2 * a - 5 * b + 4 * c_ - d) * f * f + (3 * b - a - 3 * c_ + d) * f ** 3))
    P = []; F = []; mid = [Vector((0.004, -0.02)).lerp(Vector((0.006, -0.25)), min(1, max(0, -q.y / 0.25))) for q in Q]; mid = [m if q.y > -0.25 else Vector((min(0.09, max(0.0, q.x * 0.8)), -0.295)) for m, q in zip(mid, Q)]; L = [(1.0, 0.0), (0.99, 0.008), (0.93, 0.018), (0.80, 0.027), (0.58, 0.034), (0.30, 0.038), (0.05, 0.039)]
    for f, t in L: P += [(m.x + (q.x - m.x) * f, t, m.y + (q.y - m.y) * f) for q, m in zip(Q, mid)]
    for k in range(len(L) - 1): F += [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for i in range(n)]
    F.append(tuple((len(L) - 1) * n + i for i in range(n))); s = mesh('stocking', P, F, M('felt', c), smooth=True); cf = box('cuff', 0.128, 0.046, 0.066, 0.002, 0.020, -0.052, M('fluff'), 0, 0); subsurf(cf, 3); cf.scale = (1.12, 1.25, 1.18); tx = bpy.data.curves.new('letter', 'FONT'); tx.body = letter; tx.size = 0.105; tx.extrude = 0.0020; tx.resolution_u = 2; tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; tx.font = bpy.data.fonts.load(FONT, check_existing=True); to = bpy.data.objects.new('letter', tx); bpy.context.scene.collection.objects.link(to); tx.materials.append(M('felt', '#efe3c4')); to.location = (0.004, 0.0385, -0.155); to.rotation_euler = (math.pi / 2, 0, math.pi)
    lp = tube('loop', [(0.045 * 0 + 0.012 * math.sin(a), 0.010, 0.030 * (1 - math.cos(a)) * 0.9 + 0.0) for a in [i / 14 * TAU for i in range(15)]], 0.0022, M('felt', '#efe3c4'), 6); g = [s, cf, to, lp]; R = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rng.gauss(0, 0.035), 4, 'Y')
    for q in g: bpy.context.view_layer.update(); q.matrix_world = R @ q.matrix_world
    grp('back', *g)
def behind():
    y = Y0; w, h = 0.92, 2.04; m = M('gloss white'); l = [arch(0, y, w, h, 1)]; f = y + 0.030      # (the front door, white inside like the rest of them, with two long panes and the snow behind them)
    def rect(xa, xb, za, zb, mm=m, yy=f): l.append(mesh('front', [(xb, yy, za), (xa, yy, za), (xa, yy, zb), (xb, yy, zb)], [(0, 1, 2, 3)], mm))
    x = [-w / 2 + 0.004, -0.310, -0.055, 0.055, 0.310, w / 2 - 0.004]; z = [0.01, 0.20, 0.80, 0.98, 1.90, h - 0.004]
    rect(x[0], x[1], z[0], z[5]); rect(x[4], x[5], z[0], z[5]); rect(x[1], x[4], z[0], z[1]); rect(x[1], x[4], z[2], z[3]); rect(x[1], x[4], z[4], z[5]); rect(x[2], x[3], z[1], z[2]); rect(x[2], x[3], z[3], z[4])
    for xa, xb in ((x[1], x[2]), (x[3], x[4])):
        t = []; panel(t, -xb, -xa, z[1], z[2], 0, m); t[0].rotation_euler = (0, 0, math.pi); t[0].location = (0, f, 0); l += t; g = mesh('pane', [(xb, f - 0.012, z[3]), (xa, f - 0.012, z[3]), (xa, f - 0.012, z[4]), (xb, f - 0.012, z[4])], [(0, 1, 2, 3)], M('frost')); l.append(g); b = sweep('bead', [(0.0, 0.0), (-0.003, 0.004), (-0.010, 0.004), (-0.012, -0.012)], [(-xb, z[3]), (-xb, z[4]), (-xa, z[4]), (-xa, z[3])], m, closed=True); b.rotation_euler = (math.pi / 2, 0, math.pi); b.location = (0, f, 0); l.append(b)
    grp('back', *l); k = [box('plate', 0.040, 0.004, 0.22, -0.385, f + 0.002, 0.93, M('brass'), 0, 0.001)]; h0 = tube('lever', [(-0.385, f, 1.075), (-0.385, f + 0.045, 1.075), (-0.375, f + 0.052, 1.075), (-0.330, f + 0.052, 1.075), (-0.275, f + 0.050, 1.073)], 0.0085, M('brass'), 14); k.append(h0); k.append(box('letter flap', 0.26, 0.006, 0.045, 0, f + 0.003, 0.868, M('brass'), 0, 0.002)); grp('back metal', *k)
    mt = box('mat', 0.78, 0.46, 0.018, 0, y + 0.31, 0.001, M('coir'), 0, 0.004); grp('back', mt); tx = bpy.data.curves.new('mat words', 'FONT'); tx.body = 'come in!'; tx.size = 0.17; tx.extrude = 0.0008; tx.resolution_u = 2; tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; tx.font = bpy.data.fonts.load(FONT, check_existing=True); to = bpy.data.objects.new('mat words', tx); bpy.context.scene.collection.objects.link(to); tx.materials.append(M('felt', '#2a1a10')); to.location = (0, y + 0.31, 0.0195); to.rotation_euler = (0, 0, math.pi); grp('back', to)
    rng = random.Random(2); red, green, cream = '#96121f', '#1f4c34', '#c8a86a'; L = [('T', red), ('C', green), ('K', red), ('P', green)], [('L', red), ('M', green), ('S', red), ('J', green)]
    for side, row in zip((1, -1), L):      # (a rail of pegs each side: the Masons to one, the Cahalanes to the other)
        cx = side * 1.145; grp('back', box('rail', 1.04, 0.020, 0.075, cx, y + 0.010, 1.545, M('oak', 2), 0, 0.004, 3))
        for i, (a, c) in enumerate(row): px = cx + (1.5 - i) * 0.255; pg = lathe('peg', [(0.009, 0), (0.007, 0.012), (0.0065, 0.034), (0.012, 0.042), (0.013, 0.050), (0.008, 0.056), (0, 0.057)], M('oak'), 18); pg.rotation_euler = (-math.pi / 2, 0, 0); pg.location = (px, y + 0.020, 1.580); grp('back', pg); stocking(px, y + 0.036, 1.520, c, a, rng)
    l = area((0, y + 0.045, 1.44), (90, 0, 0), 0.6, 0.9, 2.2, (0.45, 0.62, 1.0)); l.visible_camera = l.visible_glossy = False; G.setdefault('lamps', []).append(l)
FONT = None
def lamps(k=1.0):
    G.setdefault('lamps', []).extend([area((0, 0.2, H - 0.03), (0, 0, 0), 1.6, 2.4, 15 * k, (1, 0.86, 0.70)), area((0, Y0 + 0.05, 1.5), (90, 0, 0), 2.4, 1.6, 6 * k, (1, 0.88, 0.76))]);
    for l in G['lamps'][-2:]: l.visible_camera = l.visible_glossy = False
def build(pics, font):
    global PICS, FONT; PICS = pics; FONT = font; clear(); room(); door(); tree(); garland(); swags(); table(); behind(); lamps(); w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; return G
