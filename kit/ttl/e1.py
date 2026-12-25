p='title.py'; t=open(p).read()
def r(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:60]); t=t.replace(a,b)
r("CAM = (0.9, -13.0, 1.7) if TALL else (-2.2, -13.0, 1.7); TX, TY, TS = (2.45, -4.5, 1.66) if TALL else (1.55, -4.5, 1.66)", "CAM = (5.4, -12.2, 1.62); YAW = 18.6 if TALL else 31.0; TX, TY, TS = 3.85, -4.35, 1.66")
r("PATH = [(-1.9 if TALL else -4.4, -12.6), (-1.5 if TALL else -3.4, -10.4), (-0.85 if TALL else -2.0, -8.0), (-0.25 if TALL else -0.75, -5.6), (0.0, -3.6), (0.0, -2.5)]", "PATH = [(4.5, -12.8), (3.5, -10.8), (2.0, -8.4), (0.75, -6.0), (0.08, -3.9), (0.0, -2.5)]")
r("xa, xb = (-3.0, 4.6) if TALL else (-6.5, 5.0); st = 0.017 if TALL else 0.021", "xa, xb = (-3.6, 7.0) if TALL else (-6.5, 7.0); st = 0.017 if TALL else 0.019")
r("([(-4.9, -2.6, 1.55), (6.3, -2.4, 1.3)] if TALL else [(-7.7, -3.6, 2.15), (-11.4, -1.5, 2.55), (-5.9, -2.4, 1.15), (-15.5, 2.5, 3.1), (7.6, -2.9, 1.35), (-9.8, -6.4, 1.5)])", "[(-8.6, 9.6, 3.9), (-5.0, 9.4, 3.3), (-1.6, 10.2, 3.9), (2.2, 9.6, 3.1), (-12.2, 8.6, 4.2), (-7.0, 17, 5.0), (-1.0, 18, 5.2), (5.0, 17.5, 4.8), (-13, 18, 5.4), (-20, 17, 5.6), (-27, 14, 5.2), (-24, 9, 4.6), (8.4, 9.5, 3.7), (12, 18, 5.0)] + ([] if TALL else [(-2.5, -7.4, 2.25), (-3.9, -4.3, 1.75), (-6.4, -6.6, 3.1), (-8.8, -3.2, 2.7), (-12.5, -4.6, 3.7), (-2.75, -2.55, 0.95), (-13.0, 1.5, 3.9), (-17, -1, 4.2)])")
r("e[0].color = (0.16, 0.17, 0.30, 1)", "e[0].color = (0.17, 0.15, 0.25, 1)")
r(".inputs[1].default_value = 1.15", ".inputs[1].default_value = 0.50")
r("m.energy = 0.42; m.angle = 0.03", "m.energy = 0.62; m.angle = 0.02")
r("o.rotation_euler = (math.radians(52), 0, math.radians(-38)); ", "o.rotation_euler = V((0.55 if TALL else 0.35, -0.80, -0.62)).to_track_quat('-Z', 'Y').to_euler(); ")
r("c = camera(CAM, 0, 0, 60)", "c = camera(CAM, YAW, 0, 60)")
r("d.dof.focus_distance = 9.3", "d.dof.focus_distance = 9.6")
# shrubs with green in them, bay trees, lanterns on the steps, a sledge
i=t.index("def shrubs():"); j=t.index("def doorway():")
t=t[:i]+'''def bush(x, y, z, r, n, k=0.6, up=0.5, sq=1.0):
    """a round of green, with snow on the top of it"""
    n0 = len(FIR)
    for i in range(n):
        q = (i + 0.5) / n; h = 1 - (1 + up) * q; a = i * 2.39996 + RNG.gauss(0, 0.1); s = math.sqrt(max(0, 1 - h * h)); d = V((math.cos(a) * s, math.sin(a) * s, h * sq)); u = d.cross(V((0, 0, 1))).normalized(); put(RNG.choice(['g0', 'g1', 't2']), V((x, y, z)) + d * r * 0.55, (d + u * RNG.gauss(0, 0.35)).normalized(), (d.cross(u) if abs(d.z) < 0.9 else V((1, 0, 0))), r / 0.30 * RNG.uniform(0.8, 1.05), RNG.random() * TAU, 'bush')
    return FIR[n0:]
def shrubs():
    """low bushes along the front of the decking, half buried"""
    for i, x in enumerate((-3.9, -3.25, -2.55, -1.95, -1.3, 1.35, 2.0, 2.65, 3.3, 3.95)):
        r = RNG.uniform(0.30, 0.42); y = -2.02 - RNG.random() * 0.10; bush(x, y, 0.16, r, 70, up=0.15, sq=0.8); o = ball('shrub', r * 0.93, M('snow'), (x, y + 0.02, 0.16 + r * 0.17), 56, (1.06, 0.92, 0.74)); d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('sh', 'CLOUDS'); t.noise_scale = 0.11; d.texture = t; d.strength = 0.20; d.texture_coords = 'GLOBAL'
def props():
    for s in (-1, 1):      # (a little round tree in a pot either side of the door, with lights in it)
        x, y = s * 0.70, -0.72; lathe('pot', [(0.10, 0), (0.145, 0.24), (0.155, 0.25), (0.155, 0.28), (0.13, 0.28), (0.125, 0.25)], M('anth'), 40, (x, y, FL)); tube('stem', [(x, y, FL + 0.22), (x + 0.01, y, FL + 0.62)], 0.014, M('twig'), 8); bush(x, y, FL + 0.80, 0.215, 170, up=0.95); cap(x - 0.13, x + 0.13, y - 0.13, y + 0.13, FL + 0.95, 0.085, seed=50 + s, st=0.012, soft=0.09)
        for i in range(26): q = (i + 0.5) / 26; h = 1 - 1.8 * q; a = i * 2.4; r = 0.225 * math.sqrt(max(0, 1 - h * h)); p = V((x + math.cos(a) * r, y + math.sin(a) * r, FL + 0.80 + 0.215 * h)); outbulb(p, 0.16 if i % 4 == 0 else 0, k='bay', r=0.75)
        bow((x, y - 0.165, FL + 0.17), 1.0, M('velvet'), loops=1, seed=70 + s)
    for x, i in ((-0.62, 0), (0.62, 0), (-0.64, 2), (0.64, 2)): y = -1.62 - (i + 1) * 0.29 + 0.12; candle(x, y, FL - (i + 1) * 0.1625, 1.0 if i else 0.8)
    # a wooden sledge stood up against the decking, with snow on its runners
    def go():
        for s in (-1, 1): tube('runner', [(s * 0.17, 0.0, 0.0), (s * 0.17, 0.0, 0.70), (s * 0.17, 0.015, 0.86), (s * 0.17, 0.07, 0.95), (s * 0.17, 0.15, 0.97), (s * 0.17, 0.21, 0.92)], 0.013, M('cane red'), 10); [bx(s * 0.17 - 0.012, s * 0.17 + 0.012, 0.0, 0.11, z, z + 0.03, M('oak')) for z in (0.12, 0.42, 0.70)]
        for i in range(5): bx(-0.17 + i * 0.07, -0.17 + i * 0.07 + 0.06, 0.11, 0.127, 0.02, 0.84, M('oak'), 0.004)
        tube('rope', [(-0.17, 0.1, 0.94), (-0.10, 0.05, 0.62), (0.02, 0.03, 0.50), (0.12, 0.05, 0.66), (0.17, 0.1, 0.94)], 0.006, M('coir'), 8)
    group(go, Matrix.Translation((1.18, -2.12, 0.02)) @ Matrix.Rotation(0.12, 4, 'Z') @ Matrix.Rotation(-0.30, 4, 'X') @ Matrix.Rotation(math.pi, 4, 'Z'))
def candle(x, y, z, s=1.0):
    """a tin lantern with a candle in it, stood in the snow"""
    a, h = 0.075 * s, 0.21 * s; bx(x - a, x + a, y - a, y + a, z, z + 0.02, M('anth')); bx(x - a, x + a, y - a, y + a, z + h, z + h + 0.012, M('anth')); lathe('lid', [(a * 0.95, 0), (a * 0.35, 0.06 * s), (a * 0.3, 0.075 * s), (0.0, 0.08 * s)], M('anth'), 4, (x, y, z + h + 0.012)); r = tube('ring', [(x + 0.03 * s * math.cos(t), y, z + h + 0.11 * s + 0.03 * s * math.sin(t)) for t in [i / 12 * TAU for i in range(13)]], 0.003, M('anth'), 6); cap(x - a, x + a, y - a, y + a, z + h + 0.012, 0.045, seed=int(x * 50) + 7, st=0.01, soft=0.03)
    for i in (-1, 1):
        for j in (-1, 1): bx(x + i * a * 0.93 - 0.005, x + i * a * 0.93 + 0.005, y + j * a * 0.93 - 0.005, y + j * a * 0.93 + 0.005, z, z + h, M('anth'), 0.001)
    lathe('wax', [(0.03 * s, 0), (0.03 * s, 0.085 * s), (0.0, 0.082 * s)], M('white'), 20, (x, y, z + 0.02)); f = lathe('flame', [(0.0, 0), (0.008, 0.012), (0.0055, 0.03), (0.0, 0.046)], M('glow', '#ffcf8a', 34), 12, (x, y, z + 0.024 + 0.085 * s)); f.visible_shadow = f.visible_diffuse = False; point((x, y, z + 0.05 + 0.085 * s), 3.2, (1, 0.62, 0.28), 0.012); EXTRA.append((x, y - 0.02, z + 0.05 + 0.085 * s, 'candle'))
'''+t[j:]
r("shrubs(); ground();", "shrubs(); props(); ground();")
open(p,'w').write(t)
