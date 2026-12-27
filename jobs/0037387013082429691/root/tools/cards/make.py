# The hallway's cards, for real: built up out of board, cloth, foil and paper, hung where they hang in Nan's hallway (tools/hall) and lit by its own lamps, and each one's face taken straight on.
# python make.py <tools/hall> <papers> <font> <layers: what layers.cjs drew> <assets> <out> <samples> <dots a metre> <which...>     (which: play help comfort book back banner_* sandybay tewkes hangry fling roam print | bokeh:<who>)
# Writes <out>/<which>.npy: its light, h x w x 4 (the 4th: how much of it's gold foil). sheet2.py puts them together for the game
import sys, os, json, time; HALL, PAPERS, FONT_, LAY, ASSETS, OUT, SPP, PX = sys.argv[1:7] + [int(sys.argv[7]), int(sys.argv[8])]; WHICH = sys.argv[9:]; sys.path.insert(0, HALL); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import hall; from hall import *; from clean import clean; from PIL import Image
T0 = time.time(); say = lambda *a: print(f'[{time.time() - T0:6.1f}]', *a, flush=True); G = hall.build(PAPERS, FONT_); say('hall built'); THR = int(os.environ.get('THR', '4')); AT = json.load(open(f'{LAY}/at.json')); SC = bpy.context.scene; os.makedirs(OUT, exist_ok=True)
AT['back'] = AT['back_who']; AT['howback'] = AT['hownext'] = dict(AT['back_who'], w=0.40, h=0.115); AT['print'] = AT['joan']; g2b = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def place(n): a = AT[n]['m']; return g2b @ Matrix([[a[c * 4 + r] for c in range(4)] for r in range(4)])
def layer(n):
    i = bpy.data.images.load(f'{LAY}/{n}.png'); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); return i, a.reshape(h, w, 4)[..., :3]      # (from the bottom up)
def shrink(a, w, h):
    from scipy import ndimage as nd; H, W = a.shape[:2]; a = nd.gaussian_filter(a, (0.4 * H / h, 0.4 * W / w)); return nd.map_coordinates(a, np.meshgrid((np.arange(h) + 0.5) * H / h - 0.5, (np.arange(w) + 0.5) * W / w - 0.5, indexing='ij'), order=1, mode='nearest')
def soft(m, r, W, w):
    """a rounded edge, r metres wide, inside a stamped shape"""
    from scipy import ndimage as nd; d = nd.distance_transform_edt(m > 0.5) / W * w; t = np.clip(d / r, 0, 1); return np.sqrt(1 - (1 - t) ** 2)
def grid(name, w, h, Z, mat_):
    """a sheet of card, as many points as Z has, each lifted by it. 0, 0's its middle, z towards you"""
    n, k = Z.shape; X, Y = np.meshgrid((np.arange(k) / (k - 1) - 0.5) * w, (np.arange(n) / (n - 1) - 0.5) * h); P = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n * k).reshape(n, k); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); U = np.stack([P[F.ravel(), 0] / w + 0.5, P[F.ravel(), 1] / h + 0.5], -1); return mesh(name, P, F, mat_, uv=U, smooth=True)
def shape(w, h, dens=1500): return max(8, round(h * dens)), max(8, round(w * dens))
# ---- what they're made of. Everything's in metres on the card itself
def paperbump(n, p, k=1.0): return n.math('ADD', n.math('MULTIPLY', n.noise(p, 170, 5, 0.65), 0.7 * k), n.math('MULTIPLY', n.noise(n.vec(p, (1, 0.35, 1)), 620, 2), 0.3 * k))
def weave(n, p, pitch):
    x, y, z = n.xyz(p)[:3]; a = n.math('SINE', n.math('MULTIPLY', n.math('ADD', x, n.math('MULTIPLY', n.noise(p, 40, 2), 0.004)), TAU / pitch)); b = n.math('SINE', n.math('MULTIPLY', n.math('ADD', y, n.math('MULTIPLY', n.noise(p, 34, 2), 0.004)), TAU / pitch)); return n.math('ADD', n.math('MULTIPLY', n.math('MULTIPLY', a, b), 0.5), 0.5)
def goldnodes(n, p):
    """real leaf: warm, not quite flat, a touch duller in patches"""
    t = n.noise(p, 26, 3); return n.mix('#e0a23c', '#bd7d22', n.map(t, 0.35, 0.7)), n.map(n.noise(p, 60, 3), 0.3, 0.7, 0.20, 0.36), n.math('ADD', n.math('MULTIPLY', n.noise(p, 55, 2), 1.0), n.math('MULTIPLY', n.noise(p, 420, 2), 0.18))
def stock(name, L, L2=None, base='#eadcbd', panel=None, weft=0.0021, ink='#3b1a16', photo=None, gold2=None, linen=False, pale='#f3e4c2'):
    """L: the drawing (red: gold foil, green: ink, blue: the coloured sheet or the photo)"""
    m = bpy.data.materials.new(name); n = N(m); u = n.uv(); p = n.co('Object'); s = n.new('ShaderNodeSeparateColor'); n.put(s.inputs[0], n.img(L, u, ext='EXTEND', noncol=True)[0]); f, i, b = s.outputs; pb = paperbump(n, p); col = n.mix(base, '#d8c39a', n.map(n.noise(p, 9, 4), 0.35, 0.75, 0, 0.30)); rough = 0.78; bmp = pb
    fleck = n.map(n.noise(n.vec(p, (1, 2.6, 1), rot=(0, 0, 0.6)), 240, 2), 0.70, 0.76); col = n.mix(col, '#b99863', n.math('MULTIPLY', fleck, 0.35))
    if panel:
        t = n.noise(p, 7, 5, 0.6); c = n.mix(panel[0], panel[1], n.map(t, 0.3, 0.7)); w = weave(n, p, weft); c = n.mix(c, panel[1], n.math('MULTIPLY', n.math('SUBTRACT', 1.0, w), 0.45)); col = n.mix(col, c, b); bmp = n.new('ShaderNodeMix', data_type='FLOAT'); [n.put(q, v) for q, v in zip((bmp.inputs[0], bmp.inputs[2], bmp.inputs[3]), (b, pb, n.math('ADD', n.math('MULTIPLY', w, 0.9), n.math('MULTIPLY', n.noise(p, 420, 3), 0.5))))]; bmp = bmp.outputs[0]
    if L2:
        s2 = n.new('ShaderNodeSeparateColor'); n.put(s2.inputs[0], n.img(L2, u, ext='EXTEND', noncol=True)[0]); col = n.mix(col, panel[1], n.math('MULTIPLY', s2.outputs[1], 0.65)); col = n.mix(col, pale, n.math('MULTIPLY', s2.outputs[0], 0.16))
    if photo: ph = n.img(photo, n.vec(u, *[tuple(q) for q in PHOTO]), ext='EXTEND')[0]; col = n.mix(col, ph, b); rough = n.map(b, 0, 1, 0.78, 0.16); bmp = n.math('MULTIPLY', bmp, n.math('SUBTRACT', 1.0, n.math('MULTIPLY', b, 0.96)))
    col = n.mix(col, ink, n.math('MULTIPLY', i, 0.94)); gc, gr, gb = goldnodes(n, p)
    if gold2: gc = gold2(n, u, gc)
    col = n.mix(col, gc, f); r = n.new('ShaderNodeMix', data_type='FLOAT'); [n.put(q, v) for q, v in zip((r.inputs[0], r.inputs[2], r.inputs[3]), (f, rough, gr))]; h = n.new('ShaderNodeMix', data_type='FLOAT'); [n.put(q, v) for q, v in zip((h.inputs[0], h.inputs[2], h.inputs[3]), (f, bmp, n.math('MULTIPLY', gb, 0.8)))]
    n.bsdf(col, r.outputs[0], f, normal=n.bump(h.outputs[0], 0.00055, 0.8), spec=0.4, sheen=0.25 if panel else 0, sheenr=0.5, coat=n.math('MULTIPLY', b, 0.5) if photo else 0, coatr=0.05, emit='#ffe9c4' if ink == CREAM else None, estr=n.math('MULTIPLY', i, 0.16) if ink == CREAM else 0); return m
PHOTO = None; IMG = lambda n: f'{LAY}/{n}.png'
CLOTH = dict(play=('#b0142b', '#74091b'), help=('#245c3d', '#143a26'), comfort=('#283f88', '#172654'), book=('#1f5a3c', '#113624'), hownext=('#a81329', '#6e091a')); CREAM = '#fff4da'
def save(n, r, g, b): q = f'{OUT}/_{n}.png'; Image.fromarray((np.clip(np.stack([r, g, b], -1)[::-1], 0, 1) * 255 + 0.5).astype('u1')).save(q); return q
def edged(g, f, W, w, e):
    """what's cream, and the gold with a fine line of it all the way round that"""
    from scipy import ndimage as nd; d = nd.distance_transform_edt(g < 0.5) / W * w; return g, np.maximum(f, np.clip((e - d) / 0.0002, 0, 1) * (1 - g))
def build(n):
    """everything on one card: gives back the bits"""
    global PHOTO; a = AT[n]; w, h = a['w'], a['h']; k = shape(w, h); Bits = []
    if n == 'print': Bits.append(grid('print', w, h, np.zeros(k), PRINT())); return Bits, w, h
    _, L = layer(n); H, W = L.shape[:2]; f, i, b = [L[..., c] for c in range(3)]; S_ = lambda q: shrink(q, k[1], k[0])
    if n in ('play', 'help', 'comfort'):
        _, L2 = layer(n + '_2'); g, f = edged(L2[..., 2], f, W, w, 0.0009); f = np.minimum(f, 1 - i); q = save(n, f, np.maximum(i, g), b); Z = S_(soft(b, 0.0010, W, w)) * 0.0011 + S_(soft(np.maximum(f, g), 0.0012, W, w)) * 0.0013 + S_(i) * 0.00016 - S_(L2[..., 0]) * 0.00042 - S_(L2[..., 1]) * (1 - S_(np.maximum(f, g))) * 0.00055; m = stock(n, q, IMG(n + '_2'), panel=CLOTH[n], ink=CREAM)
    elif n in ('book', 'back', 'howback', 'hownext'): g, f = edged(i, f, W, w, 0.0006); q = save(n, f, g, np.ones_like(f)); Z = S_(soft(np.maximum(f, g), 0.0008, W, w)) * 0.0008; m = stock(n, q, panel=CLOTH[n], weft=0.0017, ink=CREAM) if n in CLOTH else WOOD(n, q)
    elif n.startswith('banner'):
        rng = np.random.default_rng(len(n)); from scipy import ndimage as nd; wob = nd.zoom(rng.normal(0, 1, (5, 12)), (k[0] / 5, k[1] / 12), order=3)[:k[0], :k[1]]; edge = nd.distance_transform_edt(np.maximum(f, 0) < 0.5) / W * w; rim = np.clip((0.0016 - edge) / 0.0005, 0, 1); px = np.zeros((H, W, 3), 'f4'); red = np.clip((f - 0.5) * 6 + 0.5, 0, 1); px[..., 0] = np.maximum(np.maximum(rim, f), b); px[..., 1] = i; px[..., 2] = red; q = save(n, *np.moveaxis(px, -1, 0))
        Z = S_(soft(np.maximum(rim, f), 0.0008, W, w)) * 0.0008 + S_(soft(f, 0.0012, W, w)) * 0.0007 + S_(b) * 0.0002 - S_(i) * 0.0001 + wob * 0.0009; m = stock(n, q, ink='#5a3826', gold2=REDFOIL(q))
        for sx in (-1, 1): Bits += sprigs(sx * (w / 2 - h * 0.30 - 0.020), h / 2 - h * 0.62, h / 0.070 * 0.82, sx * -0.5)
    else:
        PHOTO = photo(n, w, h); Z = S_(soft(f, 0.0005, W, w)) * 0.0004 - S_(b) * 0.0009 - S_(i) * 0.00012; m = stock(n, IMG(n), ink='#33160f', photo=f'{ASSETS}/menu/{n}.jpg')
    Bits.append(grid(n, w, h, Z, m)); return Bits, w, h
def photo(n, w, h):
    # where the picture goes: trimmed to fill its window, the same as the game's own (V.pic)
    x0, x1 = 0.013 / w, 1 - 0.013 / w; hh = (h - 0.022) * 0.67; y1 = 1 - 0.013 / h; y0 = y1 - hh / h; ww = w - 0.026; ar = 1.5; bw, bh = max(ww, hh * ar), max(hh, ww / ar); sx, sy = w / bw, h / bh; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; return (sx, sy, 1), (0.5 - cx * sx, 0.5 - cy * sy, 0)
def REDFOIL(q):
    def f(n, u, gc): s = n.new('ShaderNodeSeparateColor'); n.put(s.inputs[0], n.img(q, u, ext='EXTEND', noncol=True)[0]); return n.mix(n.mix(gc, '#8a5210', 0.65), '#b4101f', s.outputs[2])
    return f
def WOOD(nm, q0):
    """dark oak, its letters painted on, edged with brass"""
    m = bpy.data.materials.new(nm); n = N(m); u = n.uv(); p = n.co('Object'); s = n.new('ShaderNodeSeparateColor'); n.put(s.inputs[0], n.img(q0, u, ext='EXTEND', noncol=True)[0]); f = s.outputs[0]; cr = s.outputs[1]; q = n.vec(p, (3.2, 60, 1)); g = n.noise(q, 5, 5, 0.6, 0.6); pores = n.map(n.noise(n.vec(p, (22, 620, 1)), 4, 2), 0.58, 0.70); c = n.ramp(g, [(0.28, '#33190a'), (0.5, '#563014'), (0.74, '#6e431d')]); c = n.mix(c, '#2c1607', n.math('MULTIPLY', pores, 0.6)); gc, gr, gb = goldnodes(n, p); r = n.new('ShaderNodeMix', data_type='FLOAT'); [n.put(a, v) for a, v in zip((r.inputs[0], r.inputs[2], r.inputs[3]), (f, 0.36, gr))]; h = n.math('ADD', n.math('MULTIPLY', g, 0.35), n.math('MULTIPLY', pores, -0.5)); n.bsdf(n.mix(n.mix(c, CREAM, cr), gc, f), r.outputs[0], f, normal=n.bump(h, 0.0006, 0.6), coat=0.4, coatr=0.18, emit='#ffe9c4', estr=n.math('MULTIPLY', cr, 0.16)); return m
def PRINT():
    m = bpy.data.materials.new('print'); n = N(m); p = n.co('Object'); n.bsdf(n.mix('#f1ece0', '#e9e2d2', n.noise(p, 5, 3)), 0.30, normal=n.bump(n.noise(p, 11, 2), 0.004, 0.25), coat=0.35, coatr=0.10, spec=0.5); return m
def sprigs(x, y, s, rot):
    """real holly on the banner, a couple of leaves and three berries"""
    import bits_shapes as B; o = []
    for a, sd in ((0.62, 1), (-0.62, 2)): o.append(B.leaf(0.0225 * s, Matrix.Translation((x, y, 0.0022)) @ Matrix.Rotation(rot + a, 4, 'Z') @ Matrix.Rotation(0.10, 4, 'X'), seed=sd))
    for i, (u, v) in enumerate([(-0.0026, -0.0010), (0.0026, -0.0012), (0.0, 0.0024)]): q = Matrix.Rotation(rot, 4, 'Z') @ Vector((u * s, v * s, 0)); o += B.berry(x + q.x, y + q.y, 0.0045 + 0.0010 * s, 0.0029 * s, i)
    return o
# ---- a warm soft light that only shows in shiny things: up behind you, as a photographer would hold a sheet of white card, so the gold has something to shine with
def shiner():
    m = bpy.data.materials.new('shiner'); n = N(m); u = n.uv(); x, y, z = n.xyz(u)[:3]; e = n.math('MULTIPLY', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', x, 0.5)), 0.12, 0.5, 1, 0.0), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', y, 0.5)), 0.1, 0.5, 1, 0.0)); n.emit('#ffcf8a', n.math('MULTIPLY', e, 2.7)); o = mesh('shiner', [(-1.2, 0, 0), (1.2, 0, 0), (1.2, 0, 1.0), (-1.2, 0, 1.0)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); o.location = (0.25, -1.25, 1.50); o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False; return o
def shot(n):
    Bits, w, h = build(n); T = place(n)
    for o in Bits: o.matrix_world = T @ Matrix.Translation((0, 0, 0.0044)) @ o.matrix_world
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); SC.collection.objects.link(o); o.matrix_world = T @ Matrix.Translation((0, 0, 0.35)); c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = w; c.clip_start = 0.01; SC.camera = o; pw, ph = round(w * PX), round(h * PX); s = setup(pw, ph, SPP, 0.0, threads=THR); s.cycles.adaptive_threshold = 0.03; s.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; s.cycles.denoising_prefilter = 'ACCURATE'; s.cycles.sample_clamp_indirect = 4; v = SC.view_layers[0]; v.use_pass_combined = True
    # (its colours too, for the cleaning up)
    v.cycles.denoising_store_passes = True; rgb = render(s); [setattr(q, 'hide_render', True) for q in Bits]; bpy.data.objects.remove(o); return rgb
def render(s, name='t'):
    p = f'{OUT}/_{name}{os.getpid()}.exr'; s.render.filepath = p; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '32'; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(p); i.colorspace_settings.name = 'Linear Rec.709'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); bpy.data.images.remove(i); os.remove(p); return a.reshape(h, w, 4)[::-1, :, :3].copy()
VIEWS = dict(tommy=(-1.02, 0.80, 1.35), charli=(-0.20, 2.50, 1.95), joan=(-0.95, 1.05, 1.05), karen=(1.25, 1.50, 1.15), paul=(-0.75, 1.10, 1.62), lisa=(0.35, 2.45, 1.75), michael=(1.30, 0.90, 1.55), sophie=(-1.10, 1.15, 1.80), jimmy=(-0.55, 2.10, 1.35))
COLOUR = dict(tommy='#3a7bd5', charli='#e05a9a', joan='#e6b422', karen='#a8325a', paul='#c0392b', lisa='#2f8a4a', michael='#d35400', sophie='#8e44ad', jimmy='#16a085')
def bokeh(who):
    """the hallway, a long way out of focus, as a camera close to somebody would see it past them; half its fairy lights, and a glow on the wall, in their own colour"""
    from bpy_extras.object_utils import world_to_camera_view as wcv; i = list(VIEWS).index(who); t = Vector(VIEWS[who]); e = Vector((-t.x * 0.45, -1.15, 1.50)); c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); SC.collection.objects.link(o); o.location = e; o.rotation_euler = (t - e).to_track_quat('-Z', 'Y').to_euler(); c.lens = 46; c.dof.use_dof = True; c.dof.focus_distance = 0.70; c.dof.aperture_fstop = 0.80; c.clip_start = 0.01; SC.camera = o; col = np.array(hexc(COLOUR[who])[:3]); col = col / col.max()
    l = area(t + (e - t).normalized() * 0.9 + Vector((0, 0, 0.5)), (0, 0, 0), 0.7, 0.7, 9, tuple(0.12 + 0.88 * col)); l.rotation_euler = (t - l.location).to_track_quat('-Z', 'Y').to_euler(); l.visible_camera = l.visible_glossy = False; s = setup(PX, PX, SPP, 0.0, threads=THR); s.cycles.use_adaptive_sampling = False; a = render(s); dg = bpy.context.evaluated_depsgraph_get(); R = o.matrix_world.to_3x3(); A = 0.046 / 0.80 / 2; rng = np.random.default_rng(i + 7); y, x = np.mgrid[:PX, :PX] + 0.5; n = 0
    # (each bulb a soft round spot, as big as it's far off, less of it where a branch is in the way of the lens. Worked out, not waited for: by chance the camera would hardly ever hit one)
    for p, where in hall.LIGHTS:
        p = Vector(p); q = wcv(SC, o, p)
        if q.z < 0.8 or not (-0.15 < q.x < 1.15 and -0.15 < q.y < 1.15): continue
        r = 0.046 * 2 * A / (0.70 - 0.046) * abs(q.z - 0.70) / q.z / 0.036 / 2 * PX; see = 0
        for k in range(24):
            an, ra = k * 2.4, A * math.sqrt((k + 0.5) / 24); g = o.location + R @ Vector((math.cos(an) * ra, math.sin(an) * ra, 0)); d = g - p; h = SC.ray_cast(dg, p + d.normalized() * 0.035, d.normalized(), distance=d.length - 0.06); see += not h[0]
        if see < 3: continue
        n += 1; mine = rng.random() < 0.5; c_ = (0.10 + 0.90 * col) if mine else np.array([1, 0.60, 0.26]); d = np.hypot(x - q.x * PX, y - (1 - q.y) * PX) / r; disc = np.clip((1 - d) * r / 1.6 + 0.5, 0, 1) * (0.80 + 0.35 * np.clip(d, 0, 1) ** 6); a = a + (disc * see / 24 * 0.62 * rng.uniform(0.6, 1.25))[..., None] * c_
    say(who, n, 'lights'); bpy.data.objects.remove(o); bpy.data.objects.remove(l); return a.astype('f4')
sh = shiner()
for n in WHICH:
    if n.startswith('bokeh:'): sh.hide_render = True; a = bokeh(n[6:]); np.save(f'{OUT}/bk_{n[6:]}.npy', a.astype('f2'))
    else: sh.hide_render = False; a = shot(n); np.save(f'{OUT}/{n}.npy', a.astype('f2'))
    say('done', n, a.shape)
for f in os.listdir(OUT):
    if f.startswith('_'): os.remove(f'{OUT}/{f}')
