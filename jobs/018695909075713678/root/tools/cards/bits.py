# The real bits on the headset's cards (js/xmas/vrcards.js): a sprig of fir with holly, berries and a cone for the PLAY card, and the holly on everything else. Modelled and lit here, and
# sent as one small picture (assets/menu/bits.webp: sheet.py): python bits.py <tools/hall> <out> <what: sprig | front | holly> <dots across> <samples>
import sys, os; HALL, OUT, WHAT, PX, SPP = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); sys.path.insert(0, HALL); import hall; from hall import *
@mat('holly')
def _(n):
    u = n.xyz(n.uv()); m = n.math('ABSOLUTE', n.math('SUBTRACT', u[1], 0.5)); v = n.math('ABSOLUTE', n.math('SINE', n.math('MULTIPLY', n.math('SUBTRACT', u[0], n.math('MULTIPLY', m, 0.5)), 26.0))); vein = n.math('MAXIMUM', n.map(m, 0.0, 0.05, 1, 0), n.math('MULTIPLY', n.map(v, 0.0, 0.16, 1, 0), 0.45)); p = n.co(); c = n.mix('#12401f', '#22602c', n.noise(p, 60, 3)); c = n.mix(c, '#7fa35a', n.math('MULTIPLY', vein, 0.55)); c = n.mix(c, '#c9cf95', n.map(m, 0.455, 0.5, 0, 0.6)); n.bsdf(c, 0.20, normal=n.bump(n.math('SUBTRACT', n.math('MULTIPLY', n.noise(p, 90, 2), 0.35), vein), 0.0012, 0.6), coat=0.7, coatr=0.10, spec=0.6)
@mat('holly berry')
def _(n): p = n.co(); n.bsdf(n.mix('#4d0206', '#74060b', n.noise(p, 30, 2)), 0.16, coat=0.8, coatr=0.05, spec=0.6)
def leaf(L, M_, name='holly leaf', seed=1):
    """along +y from nought, top up; spines each side, the middle lower than the edges, the tip turned down"""
    rng = random.Random(seed); nx, ny = 14, 64; P = []; F = []; U = []; sp = 5
    def half(t):
        b = 0.235 * math.sin(math.pi * min(1, t * 0.93 + 0.05)) ** 0.62; w = abs(((t * sp + 0.18) % 1) - 0.5) * 2; return b * (0.66 + 0.46 * w ** 1.7) * min(1, (1 - t) / 0.10) ** 0.8
    for j in range(ny + 1):
        t = j / ny; h = max(0.0006, half(t)) * L
        for i in range(nx + 1): u = i / nx * 2 - 1; k = abs(((t * sp + 0.18) % 1) - 0.5) * 2; P.append((u * h, t * L + 0.05 * L * abs(u) ** 2 * k, L * (0.055 * abs(u) ** 1.4 * (1 + 1.5 * (k - 0.5)) - 0.16 * t * t + 0.07 * t)))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1)); U += [(j / ny, i / nx), (j / ny, (i + 1) / nx), ((j + 1) / ny, (i + 1) / nx), ((j + 1) / ny, i / nx)]
    o = mesh(name, P, F, M('holly'), uv=U, smooth=True); o.matrix_world = M_; return o
def at(x, y, z, ang, tilt=0.0, roll=0.0, s=1.0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(s, 4)
def berry(x, y, z, r, seed=0):
    o = ball('hb', 1.0, M('holly berry'), n=32); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(seed, 4, 'Z') @ Matrix.Rotation(0.5 + seed * 0.3, 4, 'X') @ Matrix.Scale(r, 4); e = ball('eye', 1.0, M('floor gap'), n=10); e.matrix_world = o.matrix_world @ Matrix.Translation((0, 0, 0.97)) @ Matrix.Scale(0.13, 4); return [o, e]
clear(); S = setup(PX, PX, SPP, 0.55, look='AgX - Medium High Contrast', threads=int(os.environ.get('THR', '1'))); S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (1.0, 0.86, 0.70, 1); b.inputs[1].default_value = 0.55
# (looked down on, lying on the card: its light is from the top left and a little in front, warm, with a cooler bit from the other side)
def lamp(x, y, z, watts, size, col): l = area((x, y, z), (0, 0, 0), size, size, watts, col); l.rotation_euler = (Vector((0, 0, 0)) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler(); l.visible_camera = False; return l
lamp(-0.32, 0.40, 0.46, 7.0, 0.16, (1, 0.86, 0.66)); lamp(0.5, -0.1, 0.4, 1.6, 0.3, (0.85, 0.9, 1.0))
def view(x0, x1, y0, y1): c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = x1 - x0; o.location = ((x0 + x1) / 2, (y0 + y1) / 2, 1); S.render.resolution_x = PX; S.render.resolution_y = round(PX * (y1 - y0) / (x1 - x0))
rng = random.Random(4)
if WHAT in ('sprig', 'front'):
    front = []; fir = []; SP = [spray('f%d' % i, length=0.12, rng=np.random.default_rng(20 + i), side=9, fan=0.52, bushy=0.35, per=2300, W=0.0016) for i in range(3)]; [setattr(o, 'location', (0, 0, -9)) for o in SP]; [setattr(o, 'hide_render', True) for o in SP]
    for i, (x, y, z, a, t, s) in enumerate([(-0.004, 0.0, 0.004, 1.42, 0.06, 1.0), (0.004, 0.0, 0.004, -1.42, 0.06, 1.0), (-0.004, 0.002, 0.010, 1.24, 0.12, 0.66), (0.004, 0.002, 0.010, -1.20, 0.12, 0.62), (-0.006, -0.002, 0.012, 1.86, 0.10, 0.80), (0.006, -0.002, 0.012, -1.80, 0.10, 0.84), (-0.004, -0.002, 0.012, 2.45, 0.14, 0.50), (0.004, -0.002, 0.012, -2.35, 0.14, 0.54), (0, 0.000, 0.012, 0.75, 0.2, 0.34), (0, 0.000, 0.012, -0.85, 0.2, 0.36), (0, 0, 0.012, 3.0, 0.2, 0.36)]): o = inst(SP[i % 3], at(x, y, z, a, t, rng.gauss(0, 0.2), s)); fir.append(o)
    for i, (x, y, a, t, s) in enumerate([(-0.010, 0.004, 1.25, 0.22, 0.056), (0.010, 0.004, -1.20, 0.22, 0.054), (0.004, -0.008, -2.35, 0.2, 0.046), (-0.006, -0.008, 2.45, 0.2, 0.046)]): front.append(leaf(s, at(x, y, 0.026 - 0.002 * i, a, t, rng.gauss(0, 0.15)), seed=i))
    for i, (x, y, z, r) in enumerate([(-0.012, -0.004, 0.034, 0.0075), (0.004, -0.013, 0.035, 0.0080), (0.013, 0.000, 0.034, 0.0072), (-0.002, 0.003, 0.038, 0.0070), (-0.046, 0.010, 0.026, 0.0058), (-0.055, 0.002, 0.024, 0.0052), (0.050, 0.012, 0.026, 0.0058), (0.060, 0.003, 0.024, 0.0052), (0.043, -0.006, 0.026, 0.0050)]): front += berry(x, y, z, r, i * 1.3)
    vis = fir if WHAT == 'sprig' else front; hid = front if WHAT == 'sprig' else fir
    for o in hid: o.visible_camera = False
    view(-0.14, 0.14, -0.0690, 0.06116)
else:
    leaf(0.0225, at(0.0004, 0.0004, 0.002, 0.62, 0.05), seed=1); leaf(0.0225, at(-0.0004, 0.0004, 0.0022, -0.62, 0.05), seed=2); [berry(x, y, 0.0045, 0.0029, i) for i, (x, y) in enumerate([(-0.0026, -0.0010), (0.0026, -0.0012), (0.0, 0.0024)])]; view(-0.0175, 0.0175, -0.006, 0.024)
S.render.filepath = f'{OUT}/{WHAT}.png'; bpy.ops.render.render(write_still=True); print('[done]', WHAT)
