# WHAT'S IN THE PARK HOMES' WINDOWS, made in Blender by code (python windows.py [name...]; needs bpy, numpy, pillow) -> work/<name>.png, then work/roomsA_c.png .. dressC_c.png
# Rooms: a box 3.6 m wide, 2.3 high, 3.4 deep, looked into through its open front from 6.8 m off, the front filling the picture exactly:
# js/levels/park_mat.js works out where in it a look through the window really lands, so it's as deep as it looks. Two to a layer (1024 x 512).
# Dressings: what hangs or stands just behind the glass, seen flat on, see-through where there's nothing. Four to a layer (512 x 512).
import os, sys, math, random
import numpy as np, bpy
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('PARK_WORK') or os.path.join(HERE, 'work'); SPP = int(os.environ.get('SPP', 64)); os.makedirs(WORK, exist_ok=True)
W, H, D, F = 3.6, 2.3, 3.4, 6.8; R = random.Random(3)
def col(h, a=1.0): h = h.lstrip('#'); f = lambda s: s / 12.92 if s <= .04045 else ((s + .055) / 1.055) ** 2.4; return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (a,)
MATS = {}
def mat(h, rough=.7, glow=0.0, alpha=1.0, trans=0.0, metal=0.0, tex=None):
    k = (h, rough, glow, alpha, trans, metal, tex)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = col(h); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if glow: b.inputs['Emission Color'].default_value = col(h); b.inputs['Emission Strength'].default_value = glow
    out = n['Material Output']; last = b.outputs[0]
    if tex:      # (a grain or a weave: two colours by a stretched noise)
        c = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = tex[1]; q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 1; q.inputs['Detail'].default_value = 6; r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65; r.color_ramp.elements[0].color = col(h); r.color_ramp.elements[1].color = col(tex[0]); l.new(c.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], q.inputs[0]); l.new(q.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    if trans: t = n.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = col(h); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = trans; l.new(last, x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); last = x.outputs[0]
    if alpha < 1: t = n.new('ShaderNodeBsdfTransparent'); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = alpha; l.new(t.outputs[0], x.inputs[1]); l.new(last, x.inputs[2]); last = x.outputs[0]
    l.new(last, out.inputs[0]); MATS[k] = m; return m
def mesh(v, f, m, smooth=False):
    me = bpy.data.meshes.new('q'); me.from_pydata([tuple(p) for p in v], [], [tuple(q) for q in f]); me.materials.append(m); o = bpy.data.objects.new('q', me); bpy.context.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
# (here: x right, y into the room, z up; the floor at nought, the window at y = 0)
def box(x0, x1, y0, y1, z0, z1, m, round_=0.0):
    o = mesh([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    if round_: b = o.modifiers.new('b', 'BEVEL'); b.width = round_; b.segments = 4; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    return o
def lathe(x, y, z, prof, m, n=24): v = [(x + r * math.cos(a), y + r * math.sin(a), z + h) for r, h in prof for a in [2 * math.pi * i / n for i in range(n)]]; return mesh(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)], m, True)
def ball(x, y, z, r, m, n=12): return lathe(x, y, z - r, [(max(.0005, r * math.sin(math.pi * i / 8)), r - r * math.cos(math.pi * i / 8)) for i in range(9)], m, n)
def light(x, y, z, power, c='ffd9a0', size=.1): d = bpy.data.lights.new('l', 'POINT'); d.energy = power; d.color = col(c)[:3]; d.shadow_soft_size = size; o = bpy.data.objects.new('l', d); o.location = (x, y, z); bpy.context.collection.objects.link(o)
def area(x, y, z, sx, sy, power, rot, c='ffffff'): d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = power; d.color = col(c)[:3]; o = bpy.data.objects.new('l', d); o.location = (x, y, z); o.rotation_euler = rot; o.visible_camera = False; bpy.context.collection.objects.link(o)
def tree(x, y, z, h, r, lamps=90, seed=1):
    q = random.Random(seed); v, f = [], []; g = [mat('1f4a26', .8), mat('2f6632', .8), mat('16381d', .8)]
    for k in range(3):
        v, f = [], []
        for i in range(int(900 * h)):
            t = q.random() ** .75; a = q.random() * 6.283; R1 = r * (1 - t) * q.uniform(.75, 1.05) + .012; zz = z + h * (.1 + .9 * t); L = R1; w = .012 * h; n = 5; p0 = np.array([x, y, zz + .05 * h * (1 - t)]); d = np.array([math.cos(a), math.sin(a), -.35]); s = np.array([-math.sin(a), math.cos(a), 0])
            for j in range(n):      # (a frond: slips either side of its stem)
                c = p0 + d * L * (j + .6) / n; e = d * L / n * 1.1; b = len(v); wj = w * (2.4 - 1.5 * j / n); v += [c - s * wj - e * .2, c + e * .8, c + s * wj - e * .2, c + e * .1 + np.array([0, 0, .01])]; f += [(b, b + 1, b + 3), (b + 1, b + 2, b + 3)]
        mesh(v, f, g[k])
    for i in range(lamps): t = q.random() ** .8; a = q.random() * 6.283; R1 = r * (1 - t) * 1.0 + .01; c = q.choice(['ffcf7a', 'ffcf7a', 'ff4a30', '4aa8ff', '58e070', 'ffcf7a']); ball(x + R1 * math.cos(a), y + R1 * math.sin(a), z + h * (.12 + .86 * t), .009 * max(1, h * .7), mat(c, .5, 9), 6)
    for i in range(int(lamps * .35)): t = q.random() ** .9; a = q.random() * 6.283; R1 = r * (1 - t) + .012; ball(x + R1 * math.cos(a), y + R1 * math.sin(a), z + h * (.1 + .85 * t), .022 * max(.6, h * .6), mat(q.choice(['b3202a', 'd8b25a', 'c8ccd2']), .18, 0, 1, 0, .6), 12)
    ball(x, y, z + h * 1.02, .03 * max(.7, h * .6), mat('ffe2a0', .4, 4)); lathe(x, y, z, [(.09 * h * .6, 0), (.11 * h * .6, .11 * h)], mat('7a2a24'))
def lamp(x, y, z, h=.45, shade='f0d9b0'): lathe(x, y, z, [(.07, 0), (.07, .015), (.02, .03), (.045, h * .25), (.015, h * .45), (.012, h * .6)], mat('8f8a80', .35)); lathe(x, y, z + h * .55, [(.15, 0), (.1, h * .45)], mat(shade, .8, 2.2)); light(x, y, z + h * .75, 11)
def picture_(x, z, w, h, c, y=D - .02, frame='3a2f26'): box(x - w / 2, x + w / 2, y - .02, y, z - h / 2, z + h / 2, mat(frame, .4)); box(x - w / 2 + .03, x + w / 2 - .03, y - .025, y - .01, z - h / 2 + .03, z + h / 2 - .03, mat('f2efe6')); box(x - w / 2 + .09, x + w / 2 - .09, y - .03, y - .01, z - h / 2 + .09, z + h / 2 - .09, mat(c, .6, 0, 1, 0, 0, ('e8dcc0', (5, 5, 9))))
def sofa(x0, x1, y1, m, cush): d = .85; box(x0, x1, y1 - d, y1, .12, .42, m, .04); box(x0, x1, y1 - .24, y1, .3, .86, m, .08); [box(a, a + .2, y1 - d - .03, y1 + .01, .1, .62, m, .07) for a in (x0, x1 - .2)]; n = 2; w = (x1 - x0 - .4) / n; [box(x0 + .2 + i * w + .01, x0 + .2 + (i + 1) * w - .01, y1 - d + .02, y1 - .2, .4, .55, m, .05) for i in range(n)]; [(lambda o: setattr(o, 'rotation_euler', (0, 0, 0)))(box(a - .2, a + .2, y1 - .42, y1 - .26, .55, .92, mat(c, .9), .06)) for a, c in cush]
def shell(wall, floor, ceil='f3f0e8', back=None, tex=None): box(-W / 2 - .1, W / 2 + .1, 0, D + .1, -.1, 0, mat(floor, .6, 0, 1, 0, 0, tex)); box(-W / 2 - .1, W / 2 + .1, 0, D + .1, H, H + .1, mat(ceil)); [box(a, b, 0, D + .1, 0, H, mat(wall)) for a, b in ((-W / 2 - .1, -W / 2), (W / 2, W / 2 + .1))]; box(-W / 2, W / 2, D, D + .1, 0, H, mat(back or wall)); [box(*q, mat('f4f2ec', .4)) for q in ((-W / 2, W / 2, D - .02, D, 0, .12), (-W / 2, -W / 2 + .02, 0, D, 0, .12), (W / 2 - .02, W / 2, 0, D, 0, .12), (-W / 2, W / 2, D - .06, D, H - .06, H))]
def day(p=95): area(0, -.05, 1.3, W * .8, 1.6, p, (math.pi / 2, 0, 0), 'e6f0ff')
def lounge():
    shell('cfc4b2', 'a8977f', back='9fae9f', tex=('97866e', (30, 30, 30))); sofa(-1.35, .55, D - .05, mat('7d8791', .9), [(-.95, 'c9a24a'), (.1, 'b04a42')]); box(.7, 1.05, D - .5, D - .1, .5, .54, mat('6a4a30', .4)); [box(a, a + .04, b, b + .04, 0, .5, mat('6a4a30', .4)) for a in (.7, 1.01) for b in (D - .5, D - .14)]; lamp(.87, D - .3, .54); picture_(-.4, 1.5, .95, .62, '7c93a8'); tree(1.3, 1.7, 0, 1.75, .5, 110, 4); box(-1.1, 0, 1.3, 1.85, .36, .4, mat('7a5536', .3)); [box(a, a + .05, b, b + .05, 0, .36, mat('7a5536', .3)) for a in (-1.1, -.05) for b in (1.3, 1.8)]; box(-.8, -.5, 1.4, 1.62, .4, .43, mat('a83232')); lathe(-.25, 1.55, .4, [(.05, 0), (.06, .08), (.03, .14)], mat('d9dde0', .2)); box(-W / 2 + .02, -W / 2 + .34, 1.5, 2.6, 0, .75, mat('e8e2d4', .5)); lamp(-W / 2 + .18, 2.1, .75, .4); light(0, 1.8, 2.2, 16, 'ffe2b8', .15); day()
def lounge2():
    shell('d9cdb8', '7a5a3e', back='b9a58c', tex=('8d6b4b', (3, 40, 3))); x = -.35; box(x - .75, x + .75, D - .35, D, 0, 1.12, mat('eee9de', .5)); box(x - .9, x + .9, D - .42, D, 1.12, 1.19, mat('eee9de', .5)); box(x - .42, x + .42, D - .37, D - .2, .08, .74, mat('17130f', .3)); [ball(x + R.uniform(-.28, .28), D - .37, R.uniform(.16, .3), R.uniform(.03, .06), mat(R.choice(['ff7a20', 'ffb040', 'ff5010']), .5, 5)) for _ in range(12)]; light(x, D - .55, .4, 10, 'ff9a40'); box(x - .62, x + .62, D - .06, D - .01, 1.35, 1.98, mat('15171a', .12)); [box(x + a, x + a + .09, D - .3, D - .28, 1.19, 1.31, mat(c)) for a, c in ((-.7, 'c43a3a'), (-.52, 'f0e6d0'), (.5, '3a7a4a'), (.66, 'e0c070'))]
    m = mat('9a5f4a', .9); box(.85, 1.6, 1.9, 2.6, .12, .45, m, .06); box(.85, 1.6, 2.45, 2.7, .3, 1.02, m, .09); [box(a, a + .16, 1.9, 2.65, .1, .64, m, .06) for a in (.8, 1.5)]; box(-W / 2, -W / 2 + .32, 1.1, 2.6, 0, 1.9, mat('6b4a31', .4)); [box(-W / 2 + .05, -W / 2 + .3, 1.15 + i * .055 + .4 * (i // 6), 1.2 + i * .055 + .4 * (i // 6), .3 + .5 * k, .3 + .5 * k + R.uniform(.2, .3), mat(R.choice(['8a2f2a', '2f4f6a', 'c9a24a', '4a6a4a', 'd9d0c0', '5a3a5a']))) for i in range(18) for k in range(3)]
    tree(1.15, 1.15, 0, 1.45, .42, 90, 9); [ball(x - .7 + 1.4 * t, D - .42, 1.14 - .09 * math.sin(math.pi * ((t * 3) % 1)), .02, mat('ffd27a', .5, 6), 6) for t in [i / 26 for i in range(27)]]; [box(x - .8 + 1.6 * i / 40, x - .76 + 1.6 * i / 40, D - .44, D - .36, 1.08 - .09 * math.sin(math.pi * ((i / 40 * 3) % 1)), 1.18, mat('2c5a30')) for i in range(41)]; light(0, 1.8, 2.15, 18, 'ffe0b0', .15); day()
def bedroom():
    shell('d6d3cf', 'b9ada0', back='b4bcc6', tex=('aa9e90', (30, 30, 30))); box(-.95, .75, 1.35, D - .1, .1, .5, mat('efeae2', .9), .06); box(-.97, .77, 1.3, 2.7, .3, .58, mat('8b9cb0', .95), .07); box(-1.0, .8, D - .12, D - .02, .1, 1.15, mat('a99b8a', .8), .03); [box(a, a + .7, D - .55, D - .12, .55, .78, mat('f6f3ee', .9), .08) for a in (-.88, -.02)]; [box(a, a + .42, D - .42, D - .04, 0, .55, mat('f0ece2', .4)) for a in (-1.5, .9)]; lamp(-1.29, D - .22, .55, .42); lamp(1.11, D - .22, .55, .42); box(W / 2 - .58, W / 2, .7, 2.4, 0, 2.1, mat('f2efe8', .35)); [box(W / 2 - .6, W / 2 - .58, .72 + i * .56, 1.24 + i * .56, .06, 2.04, mat('e4e0d6', .3)) for i in range(3)]; picture_(-.1, 1.6, .8, .5, 'a87a8a', frame='c8c2b6'); light(0, 1.6, 2.15, 14, 'ffe6c4', .15); day()
def kitchen():
    shell('dcd6c8', '9a8f82', back='e6e0d2', tex=('a89d8e', (4, 4, 4))); U = mat('8d9a92', .4); T_ = mat('4a4540', .25); box(-W / 2, W / 2, D - .6, D, .1, .88, U); box(-W / 2, W / 2, D - .62, D, .88, .92, T_); box(-W / 2, -.5, D - .34, D, 1.4, 2.1, U); box(.55, W / 2, D - .34, D, 1.4, 2.1, U); [box(-W / 2 + i * .6 + .02, -W / 2 + i * .6 + .58, D - .62, D - .6, .14, .85, mat('98a59d', .4)) for i in range(6)]; [box(-W / 2 + i * .6 + .25, -W / 2 + i * .6 + .35, D - .65, D - .62, .76, .775, mat('c8c8c8', .2, 0, 1, 0, 1)) for i in range(6)]; box(-.35, .4, D - .45, D, 1.5, 1.62, mat('b8babc', .25, 0, 1, 0, 1)); box(-.12, .17, D - .28, D, 1.62, H, mat('b8babc', .25, 0, 1, 0, 1)); [box(-W / 2 + i * .15, -W / 2 + i * .15 + .144, D - .012, D, .92 + k * .075, .99 + k * .075, mat('f4f1ea', .15)) for i in range(24) for k in range(6)]; box(W / 2 - .62, W / 2, 1.7, 2.5, 0, 1.85, mat('d5d8da', .25, 0, 1, 0, .7)); lathe(-1.0, D - .35, .92, [(.08, 0), (.09, .16), (.05, .2)], mat('b03030', .25)); box(-1.45, -1.2, D - .3, D - .12, .92, 1.1, mat('d8d8d8', .2, 0, 1, 0, 1)); lathe(.95, D - .35, .92, [(.05, 0), (.05, .22)], mat('e9e2cf'))
    box(-.75, .45, 1.1, 1.9, .72, .76, mat('a87c50', .4)); [box(a, a + .06, b, b + .06, 0, .72, mat('a87c50', .4)) for a in (-.72, .36) for b in (1.13, 1.8)]; [(box(a, a + .4, 1.95, 2.0, .42, .95, mat('8a6440', .5), .01), box(a, a + .4, 1.6, 2.0, .42, .46, mat('8a6440', .5))) for a in (-.62, .0)]; lathe(-.15, 1.5, .76, [(.09, 0), (.13, .07)], mat('c9d0d4', .2)); [ball(-.15 + .05 * math.cos(i * 1.6), 1.5 + .05 * math.sin(i * 1.6), .84, .035, mat(['d0641e', 'b8322a', '7a9a3a'][i % 3], .5)) for i in range(5)]; [(lathe(a, 1.5, 1.62, [(.13, 0), (.05, .13), (.01, .15)], mat('3a3d40', .4)), ball(a, 1.5, 1.63, .045, mat('ffe2a8', .5, 9)), light(a, 1.5, 1.55, 9)) for a in (-.5, .2)]; light(0, 2.3, 2.2, 14, 'fff0d8', .1); day()

# ---------------------------------------------------------------- what's just behind the glass (1.3 x 1.1 m a window; 1.5 x 2.08 a glass door)
def cloth(x0, x1, z0, z1, m, folds=9, deep=.03, y=.06, tie=None, seed=1, gather=1.0, hem=.0):
    """a hanging of cloth in folds. tie: (how high, to which side, how narrow): held back there"""
    q = random.Random(seed); ph = [q.random() * 6.28 for _ in range(4)]; nx, nz = 150, 60; v = []
    for j in range(nz + 1):
        t = j / nz; z = z0 + (z1 - z0) * t; k = 1.0; mid = (x0 + x1) / 2; c = mid
        if tie:
            th, side, nar = tie; dz = (z - th) / (z1 - z0); k = nar + (1 - nar) * min(1, abs(dz) * (1.15 if dz > 0 else 2.2)) ** (.85 if dz > 0 else .8); k = k if dz > 0 else min(k, .62); edge = x0 if side < 0 else x1; c = edge - side * (x1 - x0) * k / 2
        for i in range(nx + 1):
            u = i / nx; a = u * folds * 6.283 + ph[0] + .5 * math.sin(t * 2.2 + ph[1]); d = deep * (math.sin(a) + .35 * math.sin(a * 2.3 + ph[2] + t) + .2 * math.sin(a * .5 + ph[3])) * (.55 + .45 * (1 - t)) * (1.2 if k < .9 else 1); v.append((c + (u - .5) * (x1 - x0) * k + deep * .25 * math.cos(a), y + d, z + hem * math.sin(a) * (1 - t) ** 6))
    n = nx + 1; return mesh(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(nz) for i in range(nx)], m, True)
def net(x0, x1, z0, z1, a=.7, folds=26, y=.045, seed=2): cloth(x0, x1, z0, z1, mat('f7f7f4', .9, 0, a, .35), folds, .012, y, None, seed); [cloth(x0, x1, z0 + k, z0 + k + g, mat('ffffff', .9, 0, .75, .3), folds, .0121, y - .001, None, seed) for k, g in ((.0, .018), (.03, .007), (.05, .035))]
def slats(x0, x1, z0, z1, ang, m, w=.05, gap=.043, y=.05): n = int((z1 - z0) / gap); [mesh([(x, y + s * w / 2 * math.cos(ang) , z1 - (i + .5) * gap + s * w / 2 * math.sin(ang) + (.004 if s == 0 else 0)) for x in (x0, x1) for s in (-1, 0, 1)], [(0, 1, 4, 3), (1, 2, 5, 4)], m) for i in range(n)]; box(x0, x1, y - .025, y + .03, z1 - .005, z1 + .045, m); box(x0, x1, y - .025, y + .025, z1 - n * gap - .03, z1 - n * gap - .008, m); [box(x - .002, x + .002, y - .028, y - .024, z1 - n * gap, z1, mat('e8e6e0')) for x in (x0 + .16, x1 - .16)]
def upright(x0, x1, z0, z1, ang, m, w=.127, gap=.11, y=.09, stop=1.0):
    n = int((x1 - x0) / gap * stop); [mesh([(x0 + (i + .5) * gap + s * w / 2 * math.cos(ang), y + s * w / 2 * math.sin(ang) + .004 * (s == 0), z) for z in (z0, z1) for s in (-1, 0, 1)], [(0, 1, 4, 3), (1, 2, 5, 4)], m) for i in range(n)]
    [mesh([(x0 + n * gap + .02 + i * .013 , y + s * w / 2, z) for z in (z0, z1) for s in (-1, 1)], [(0, 1, 3, 2)], m) for i in range(int((x1 - x0) / gap) - n)]; box(x0, x1, y - .025, y + .025, z1, z1 + .04, mat('efeee9', .4))
def vase(x, z, c, h=.2, fl=None, y=.12):
    lathe(x, y, z, [(.03, 0), (.055, h * .35), (.045, h * .7), (.022, h * .9), (.03, h)], mat(c, .2))
    if fl:
        for i in range(16): a = R.random() * 6.28; r = R.uniform(.02, .11); zz = z + h + R.uniform(.08, .2); ball(x + r * math.cos(a), y + r * math.sin(a) * .6, zz, R.uniform(.018, .03), mat(R.choice(fl), .8), 7); mesh([(x - .003, y, z + h), (x + .003, y, z + h), (x + r * math.cos(a), y + r * math.sin(a) * .6, zz)], [(0, 1, 2)], mat('4a7a3a'))
def leafy(x, z, y=.12, red=True):      # (a poinsettia)
    lathe(x, y, z, [(.05, 0), (.068, .11), (.072, .115)], mat('b8923a', .3))
    for i in range(130): a = R.random() * 6.28; r = R.uniform(.02, .15); zz = z + .17 + R.uniform(-.03, .1) - r * .25; L = R.uniform(.05, .08); d = np.array([math.cos(a), math.sin(a) * .7, R.uniform(-.2, .3)]) * L; s = np.array([-math.sin(a), math.cos(a) * .7, .2]) * L * .3; c = np.array([x + r * math.cos(a), y + r * math.sin(a) * .6, zz]); mesh([c - d * .4, c + s, c + d * .7, c - s], [(0, 1, 2), (0, 2, 3)], mat(R.choice(['b81d24', 'cf2a2c', 'a0141e']) if red and zz > z + .17 else R.choice(['2c5a2a', '3b6e34']), .7))
def cat(x, z, y=.12, m=None): m = m or mat('2c2a2a', .3); lathe(x, y, z, [(.055, 0), (.065, .03), (.058, .08), (.035, .14), (.028, .16)], m); ball(x, y - .01, z + .185, .036, m); [mesh([(x + s * .03, y - .01, z + .2), (x + s * .008, y - .01, z + .215), (x + s * .026, y - .01, z + .245)], [(0, 1, 2)], m) for s in (-1, 1)]
def frame(x, z, w=.13, h=.17, y=.12): box(x - w / 2, x + w / 2, y, y + .015, z, z + h, mat('c9b26a', .25, 0, 1, 0, .8)); box(x - w / 2 + .015, x + w / 2 - .015, y - .003, y, z + .015, z + h - .015, mat('3c4650', .4, 0, 1, 0, 0, ('8a7a6a', (18, 18, 18))))
def arch(x, z, y=.11):      # (a candle arch)
    m = mat('caa06a', .5); box(x - .24, x + .24, y - .03, y + .03, z, z + .035, m)
    for i in range(7): t = (i - 3) / 3; h = .07 + .15 * math.sqrt(max(0, 1 - (t * .98) ** 2)); a = x + t * .2; box(a - .011, a + .011, y - .011, y + .011, z + .035, z + h, m); lathe(a, y, z + h, [(.008, 0), (.008, .045)], mat('f6f2e6', .5)); ball(a, y, z + h + .06, .011, mat('ffd48a', .5, 14), 8); light(a, y - .05, z + h + .06, .22, 'ffc070', .02)
    v = []; n = 40
    for i in range(n + 1): a = math.pi * i / n; v += [(x + .23 * math.cos(a), y - .012, z + .03 + .185 * math.sin(a)), (x + .205 * math.cos(a), y - .012, z + .03 + .16 * math.sin(a))]
    mesh(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m)
def pelmet(x0, x1, z, c, h=.16): cloth(x0, x1, z - h, z + .02, mat(c, .9, 0, 1, .15), 14, .012, .02, None, 5, 1, .02)
X, Z = 1.3, 1.1; XD, ZD = 1.5, 2.08; a, b = -X / 2, X / 2; da, db = -XD / 2, XD / 2
def d0(): net(a, b, 0, Z, .74); cloth(a, a + .2, 0, Z, mat('b5a58f', .9, 0, 1, .1), 3, .03, .1); cloth(b - .2, b, 0, Z, mat('b5a58f', .9, 0, 1, .1), 3, .03, .1, None, 4)
def d1(): net(a, b, 0, .56, .78, 24, .045, 6); box(a, b, .04, .05, .555, .565, mat('d9c27a', .2, 0, 1, 0, 1)); cloth(a, a + .24, 0, Z, mat('8f5a5a', .9, 0, 1, .1), 3, .03, .1, None, 8); cloth(b - .24, b, 0, Z, mat('8f5a5a', .9, 0, 1, .1), 3, .03, .1, None, 9); pelmet(a, b, Z, '8f5a5a')
def d2(): slats(a + .01, b - .01, .02, Z - .05, .62, mat('f4f2ec', .35))
def d3(): slats(a + .01, b - .01, .62, Z - .05, .95, mat('e9e4d8', .35)); vase(-.34, 0, '4a6f8a', .19, ['f2efe6', 'e6b8c0', 'd98a9a']); cat(.06, 0); frame(.36, 0)
def d4(): upright(a, b, .02, Z - .04, .5, mat('ece6d8', .8, 0, 1, .25), stop=.8)
def d5(): cloth(a, a + .62, 0, Z, mat('7f9084', .9, 0, 1, .12), 7, .03, .09, (.36, -1, .3), 3); cloth(b - .62, b, 0, Z, mat('7f9084', .9, 0, 1, .12), 7, .03, .09, (.36, 1, .3), 5); pelmet(a, b, Z, '7f9084', .19); leafy(0, 0)
def d6(): cloth(a, a + .27, 0, Z, mat('d8cdb8', .9, 0, 1, .15), 4, .03, .1, None, 12); cloth(b - .27, b, 0, Z, mat('d8cdb8', .9, 0, 1, .15), 4, .03, .1, None, 13); arch(0, 0)
def d7(): box(a + .01, b - .01, .05, .056, .74, Z, mat('c9b9a0', .9, 0, 1, .2)); box(a + .01, b - .01, .045, .062, .725, .75, mat('d8cab4', .8)); tree(-.2, .16, 0, .56, .17, 60, 21); vase(.3, 0, 'b04038', .15); frame(.47, 0, .11, .15)
def d8(): cloth(da, da + .34, 0, ZD, mat('a59684', .9, 0, 1, .12), 5, .035, .1, None, 14); cloth(db - .34, db, 0, ZD, mat('a59684', .9, 0, 1, .12), 5, .035, .1, None, 15); net(da + .25, db - .25, 0, ZD, .5, 20, .05, 16)
def d9(): upright(da, db, .02, ZD - .04, .6, mat('e6e2d8', .8, 0, 1, .25), stop=.62)
def d10(): pass
def d11(): pass
DRESS = [d0, d1, d2, d3, d4, d5, d6, d7, d8, d9, d10, d11]; ROOMS = [lounge, lounge2, bedroom, kitchen]

def clear(): bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; return s
def shoot(s, path, w, h, ortho=None, spp=SPP):
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.cycles.transparent_max_bounces = 24; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', 2)); s.render.resolution_x = w; s.render.resolution_y = h; s.render.film_transparent = bool(ortho); s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = path
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); s.camera = o; o.rotation_euler = (math.pi / 2, 0, 0)
    if ortho: c.type = 'ORTHO'; c.ortho_scale = max(ortho); o.location = (0, -3, ortho[1] / 2); s.render.pixel_aspect_x, s.render.pixel_aspect_y = (ortho[0] / ortho[1], 1) if ortho[0] >= ortho[1] else (1, ortho[1] / ortho[0])
    else: c.sensor_width = 36; c.lens = 36 * F / W; o.location = (0, -F, H / 2); s.render.pixel_aspect_x = 1; s.render.pixel_aspect_y = 2 * H / W; c.sensor_fit = 'HORIZONTAL'      # (the front of the room just fills it)
    bpy.ops.render.render(write_still=True)
def glassy(k):      # (bathroom glass; and the leaded glass of a front door)
    from scipy import ndimage as ND; q = np.random.default_rng(k); n = 512; y, x = np.mgrid[0:n, 0:n] / n; f = lambda s: ND.gaussian_filter(q.standard_normal((n, n)), s, mode='wrap'); g = f(2.2); g /= g.std(); b = f(60); b /= b.std(); low = ND.gaussian_filter((y > .66).astype('f8') * (.7 + .3 * np.sin(x * 9)), 26); v = .64 + .012 * g + .05 * b - .2 * low; gx = np.gradient(g, axis=1); v = v + np.clip(gx * .06, -.06, .09); c = np.stack([v * .97, v * 1.0, v * 1.0], -1)
    if k == 11:
        dx = np.abs(((x * 4 + y * 8) % 1) - .5); dy = np.abs(((x * 4 - y * 8) % 1) - .5); lead = np.maximum(dx, dy) > .478; e = np.maximum(np.abs(x - .5) / .5, np.abs(y - .5) / .5) > .86; tint = np.where((((x * 4 + y * 8) // 1 + (x * 4 - y * 8) // 1) % 5 == 0)[..., None], np.array([.75, .3, .28]), np.array([.93, 1, .97])); tint = np.where(e[..., None], np.array([.7, .85, .78]), tint); c = c * tint; c = np.where((lead & ~e | (np.abs(np.maximum(np.abs(x - .5) / .5, np.abs(y - .5) / .5) - .86) < .012))[..., None], .16, c)
    return np.dstack([np.clip(c, 0, 1), np.full((n, n), 1.0)])
def main():
    want = sys.argv[1:]; names = [f.__name__ for f in ROOMS] + [f.__name__ for f in DRESS]
    for n in names:
        if want and n not in want: continue
        R.seed(n); p = f'{WORK}/w_{n}.png'
        if n in ('d10', 'd11'): Image.fromarray((glassy(int(n[1:])) * 255).astype('u1')).save(p); continue
        s = clear(); globals()[n]()
        if n[0] == 'd' and n[1:].isdigit(): z = (XD, ZD) if n in ('d8', 'd9') else (X, Z); s.world.node_tree.nodes['Background'].inputs[1].default_value = .35; area(-.5, -2.2, z[1] + 1.1, 3, 2, 120, (math.radians(62), 0, math.radians(-14)), 'fff6ea'); shoot(s, p, 512, 512, z)
        else: s.world.node_tree.nodes['Background'].inputs[1].default_value = 0; shoot(s, p, 1024, 512)
        print(n, flush=True)
    get = lambda n: Image.open(f'{WORK}/w_{n}.png').convert('RGBA')
    for L, q in (('roomsA', 'lounge lounge2'), ('roomsB', 'bedroom kitchen')):      # (the first at the bottom: pictures go in upside down)
        o = Image.new('RGBA', (1024, 1024)); [o.paste(get(n), (0, 512 - 512 * i)) for i, n in enumerate(q.split())]; o.putalpha(255); o.save(f'{WORK}/{L}_c.png')
    for L, k in (('dressA', 0), ('dressB', 4), ('dressC', 8)):
        o = np.zeros((1024, 1024, 4), 'f4')
        for i in range(4):
            t = np.asarray(get('d%d' % (k + i))).astype('f4') / 255; y = np.linspace(1, 0, 512)[:, None, None]; sh = 1 - .42 * np.clip(1 - (1 - y) / .13, 0, 1) ** 1.5; t = np.dstack([t[..., :3] * sh, t[..., 3]]); o[512 * (1 - i // 2):512 * (2 - i // 2), 512 * (i % 2):512 * (i % 2 + 1)] = t
        Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype('u1')).save(f'{WORK}/{L}_c.png')
main()
