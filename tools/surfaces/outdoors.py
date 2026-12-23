# NAN'S PLOT AT SANDY BAY, OUT OF DOORS, and the ground of the park round it: laid out as the drawn ones were (js/levels/sandybay_tex.js)
from lib import *
from indoors import tiles, setin, stone, edge
from tewkes import blocks, blades, grassy, pick, one, NEUTRAL
OLD = None
MADE = {}
def surface(f): MADE[f.__name__] = f; return f

@surface
def tarmac():      # stones in black bitumen, worn grey on top. Both places' roads
    s = Sheet(1.5, 1.5, 1024, seed=501); wob = s.noise(0.006, slope=1.2) * 0.0009; q = s.points(52000); n = len(q); r = np.random.default_rng(502); d, i = s.near(q, 2, s.x + wob, s.y + np.roll(wob, 333, 0)); j = i[..., 0]; gap = d[..., 1] - d[..., 0]; st = step(0.0004, 0.0022, gap); dome = sat(1 - (d[..., 0] / 0.0058) ** 2)
    z = r.random(n).astype(F)[j]; tone = r.standard_normal(n).astype(F)[j]; pale = (r.random(n) < 0.10)[j]; warm = r.standard_normal(n).astype(F)[j]; b, m = s.noise(0.5, slope=1.8), s.noise(0.07, slope=1.5); f = s.grain(0.0022); worn = step(-0.4, 1.6, z * 2 - 1 + 0.35 * m + 0.25 * b)
    c = rgb((58, 59, 61)) * (1 + 0.17 * tone + 0.10 * f + 0.05 * b)[..., None] * (1 + 0.025 * warm[..., None] * np.array([1, 0.1, -1], F)); c = np.where(pale[..., None], c * 1.75, c); c = c * (0.86 + 0.28 * worn)[..., None]; c = lay(rgb((34, 34, 36)) * (1 + 0.15 * f)[..., None], c, st * (0.25 + 0.75 * step(0.1, 0.4, z)))
    return s.out(c, st * (0.0009 + dome * 0.0011) * (0.35 + 0.8 * z) + f * 0.00008, 0.05, k=0.75, mean=OLD('sb_tarmac'))

@surface
def siding():      # Nan's boards: 150 mm, each leaning out over the one below, a faint wood grain pressed into them; in no colour of its own (white, grey, two-tone)
    s = Sheet(2.4, 1.2, 1024, 512, seed=511); P = 0.15; r = np.floor(s.y / P).astype(int) % 8; Y = s.y - np.floor(s.y / P) * P; q = lambda k: pick(512 + k, 8, r); g1, g2, g3 = s.grain(0.22, 0.0042, 1.2), s.grain(0.10, 0.010, 1.2), s.noise(0.7, 0.03, 1.7); under = np.exp(-Y / 0.007); lip = P - Y; jx = np.array([0.42, -9, 1.31, -9, 2.05, -9, 0.92, -9], F)[r]; jt = np.exp(-((s.x - jx) / 0.0016) ** 2)
    k = (1 + 0.014 * q(0) + 0.013 * g1 + 0.011 * g2 + 0.012 * g3) * (1 - 0.10 * np.exp(-Y / 0.030)) * (1 - 0.36 * under) * (1 + 0.05 * step(0.045, 0.012, lip)) * (1 - 0.22 * (1 - step(0.0008, 0.0030, lip))) * (1 - 0.22 * jt); c = rgb((206, 206, 206)) * k[..., None]
    return s.out(c, 0.0105 * Y / P + 0.0015 * step(0.008, 0.0, lip) * -1 + g1 * 0.00011 + g2 * 0.00013 - 0.0006 * jt - 0.004 * (1 - step(0, 0.004, Y)), 0.22 - 0.1 * under, k=0.65, mean=NEUTRAL)

@surface
def roof():      # charcoal concrete tiles: four courses of three to the metre, in line, a roll down each
    s = Sheet(1.0, 1.0, 512, seed=521); RH, TW = 0.25, 1 / 3; r, b = np.floor(s.y / RH), np.floor(s.x / TW); X, Y = s.x - b * TW, s.y - r * RH; id = ((r % 4) * 3 + b % 3).astype(int); q = lambda k: pick(522 + k, 12, id); f, g, m = s.grain(0.0052), s.grain(0.011), s.noise(0.14, slope=1.6); t = X / TW; nose = RH - Y
    roll = np.exp(-((t - 0.665) / 0.055) ** 2); chan = np.exp(-((t - 0.755) / 0.012) ** 2); side = np.minimum(X, TW - X); sd = 1 - step(0.0015, 0.005, side); under = np.exp(-Y / 0.022); tail = step(0.0, 0.010, nose)
    k = (1 + 0.07 * q(0) + 0.06 * m + 0.08 * f + 0.06 * g + 0.10 * roll) * (0.80 + 0.32 * Y / RH) * (1 - 0.50 * under) * (1 - 0.42 * sd) * (1 - 0.30 * chan) * (0.6 + 0.4 * tail) * (1 + 0.10 * np.exp(-((nose - 0.013) / 0.007) ** 2)); c = rgb((63, 66, 70)) * k[..., None]
    return s.out(c, 0.012 * Y / RH - 0.010 * (1 - tail) + 0.010 * roll - 0.004 * chan - 0.005 * sd + f * 0.00035 + g * 0.0004, 0.06, k=0.7, mean=OLD('sb_roof'))

@surface
def brickd():      # the charcoal brick skirt round the bottom, pale mortar
    w, h_ = 0.86 / 4.4, 0.86 / 13.3; s = Sheet(w * 4, h_ * 12, 512, seed=531); id, X, Y, d0 = tiles(s, w, h_, 4, 12); q = lambda k: pick(532 + k, 48, id); J = 0.0050; d = d0 + 0.0005 * s.noise(0.02, slope=1.3) + 0.0002 * s.grain(0.004); face = step(J - 0.0006, J + 0.0010, d); e = sat((d - J) / 0.0055); t = stone(s, id, 48, 0.12, 533); f, g = s.grain(0.0024), s.grain(0.0055); dk = step(1.6, 2.6, g)
    c = rgb((66, 66, 70)) * (1 + 0.15 * q(0) + 0.08 * t['big'] + 0.08 * t['mid'] + 0.09 * f - 0.3 * dk + 0.10 * (1 - e))[..., None] * (1 + 0.035 * q(1)[..., None] * np.array([1, 0, -1], F)); mo = rgb((216, 207, 192)) * (1 + 0.08 * f + 0.06 * g + 0.06 * s.noise(0.08))[..., None] * (1 - 0.16 * np.exp(-((d - J + 0.0012) / 0.0014) ** 2))[..., None]
    h = np.where(face > 0.5, -0.0014 * (1 - np.sqrt(np.maximum(0, 1 - (1 - e) ** 2))) + t['mid'] * 0.0002 + f * 0.00014 - dk * 0.0005 + (q(2) * X + q(3) * Y * 2) * 0.004, -0.0038 + f * 0.0002 + g * 0.0002); return s.out(lay(mo, c, face), s.blur(h, 0.0005), 0.08 * face, k=0.8, mean=OLD('sb_brickD'))

@surface
def cdeck():      # composite decking: dark grey boards, seven to the metre, ribbed and wood-grained
    s = Sheet(1.0, 1.0, 1024, seed=541); BW = 1 / 7; r = np.floor(s.y / BW).astype(int) % 7; Y = s.y - np.floor(s.y / BW) * BW; q = lambda k: pick(542 + k, 7, r); jx = np.array([0, 9, 9, 7 / 512, 9, 9, 14 / 512], F)[r]; jd = np.abs(np.mod(s.x - jx + 0.5, 1) - 0.5); jd = np.where(jx > 1, 9, jd); g1, g2, g3, f = s.grain(0.20, 0.0024, 1.2), s.grain(0.09, 0.0062, 1.2), s.noise(0.45, 0.02, 1.6), s.grain(0.0022)
    P = 0.0143; rb = 0.5 + 0.5 * np.cos(2 * np.pi * (Y - 0.004) / P); de = np.minimum(np.minimum(Y, BW - Y), jd + 0.0012); gap = 1 - step(0.0022, 0.0036, de); e = sat((de - 0.003) / 0.0035); gr = step(0.55, 0.92, rb) * step(0.006, 0.010, np.minimum(Y, BW - Y))
    k = (1 + 0.04 * q(0) + 0.055 * g1 + 0.05 * g2 + 0.045 * g3 + 0.035 * f + 0.05 * (1 - e)) * (1 - 0.22 * gr); c = lay(rgb((93, 93, 94)) * k[..., None], rgb((17, 17, 18)), gap); return s.out(c, -0.0016 * gr - 0.006 * gap - 0.0016 * (1 - np.sqrt(np.maximum(0, 1 - (1 - e) ** 2))) + g1 * 0.00010 + g2 * 0.00010, 0.16 * (1 - gr) * (1 - gap), k=0.65, mean=OLD('sb_deck'))

@surface
def paving():      # pale grey concrete blocks, 200 x 100 mm, stretcher bond: Nan's drive and paths, and the park's
    s = Sheet(1.0, 1.0, 1024, seed=551); id, X, Y, d = tiles(s, 0.2, 0.1, 5, 10); c, h, face = blocks(s, id, X, Y, d, 50, [(187, 185, 179), (178, 176, 170), (194, 192, 186)], (0.45, 0.3, 0.25), 552, J=0.0026, rough=0.8); jo = rgb((140, 138, 132)) * (0.92 + 0.10 * s.grain(0.003) + 0.08 * s.noise(0.05))[..., None]; c = lay(jo, c, face); return s.out(c, h, 0.04 * face, k=0.8, mean=OLD('sb_paving'))

@surface
def pslab():      # pale concrete slabs, 600 mm
    s = Sheet(1.2, 1.2, 1024, seed=561); id, X, Y, d = tiles(s, 0.6, 0.6, 2, 2, 0); t = stone(s, id, 4, 0.3, 562); f, g = s.grain(0.0034), s.grain(0.0085); face = step(0.0026, 0.0042, d + 0.0005 * s.noise(0.03, slope=1.3)); e = sat((d - 0.0034) / 0.006); pit = step(1.9, 2.7, g + 0.2 * f); ag = step(1.7, 2.6, -f)
    c = rgb((214, 210, 200)) * (1 + 0.03 * t['tone'] + 0.03 * t['big'] + 0.025 * t['mid'] + 0.028 * f + 0.02 * g - 0.14 * pit + 0.06 * ag - 0.05 * (1 - e))[..., None]; c = lay(rgb((140, 136, 124)) * (1 + 0.10 * f + 0.10 * s.noise(0.05))[..., None], c, face)
    return s.out(c, -0.0032 * (1 - face) - 0.0016 * (1 - e) + face * (f * 0.00014 + g * 0.00012 + t['mid'] * 0.00022 - pit * 0.0006) + (t['tx'] * X + t['ty'] * Y) * 0.0025, 0.06 * face, k=0.8, mean=OLD('sb_slab'))

# ---------------------------------------------------------------- grass and hedges
@surface
def turf():      # Nan's garden: the bright green artificial lawn, blade by blade over its curly thatch
    s = Sheet(1.2, 1.2, 1024, seed=571); lie = s.noise(0.35, slope=2.0); B = blades(s, 135000, (0.014, 0.026), (0.0017, 0.0026), (0.4, 0.85), 572); c, h = grassy(s, B, ['#5cbd4e', '#4ca842', '#72cf60', '#3f9a3a', '#a8b468'], (0.36, 0.26, 0.20, 0.12, 0.06), '#3f5a2c', var=0.11, tip=0.36, big=0.05); c = c * (1 + 0.035 * lie)[..., None]
    return s.out(c, h * 0.0068, 0.03, k=0.5, mean=OLD('sb_turf'))
@surface
def lawn():      # the park's lawns: mown grass, a little clover, a few dry blades (the mower's stripes are laid on in the game)
    s = Sheet(1.2, 1.2, 1024, seed=581); B = blades(s, 115000, (0.016, 0.034), (0.0018, 0.0031), (0.4, 0.9), 582); c, h = grassy(s, B, ['#5fa83a', '#4c9230', '#78bc4c', '#8fb858', '#b0ac66'], (0.36, 0.28, 0.20, 0.11, 0.05), '#4a4428', var=0.13, big=0.07); pa = s.noise(0.26, slope=1.5); c = c * (1 + step(0.6, 2.2, pa)[..., None] * np.array([0.16, 0.0, 0.0], F) - step(0.7, 2.2, -pa)[..., None] * np.array([0.12, 0.04, 0.02], F))
    r = np.random.default_rng(583); q = s.points(330); keep = pa[(q[:, 1] / s.h * s.H).astype(int) % s.H, (q[:, 0] / s.w * s.W).astype(int) % s.W] < -0.5; q = q[keep]; d, i = s.near(q, 1 + 1); j = i[..., 0]; a = np.arctan2(s.y - q[j, 1], s.x - q[j, 0]) + r.uniform(0, 6, len(q))[j]; rad = 0.0075 * (0.45 + 0.55 * np.abs(np.cos(a * 1.5)) ** 0.6); m = step(rad, rad * 0.88, d[..., 0]) * (d[..., 0] < 0.02); wm = np.exp(-((d[..., 0] - 0.0036) / 0.0009) ** 2)
    c = lay(c, rgb((74, 140, 58)) * (1 + 0.25 * wm - 0.35 * np.exp(-(np.cos(a * 1.5) / 0.10) ** 2))[..., None], m * 0.85); h = np.where(m > 0.5, 0.72, h); return s.out(c, s.blur(h, 0.0003) * 0.0085, 0.03, k=0.46, mean=OLD('sb_lawn'))

def leaves(s, n, long, wide, cols, soil, seed, fold=0.35, point=1.0, deep=0.05, rib=0.25):      # leaves lying over one another every which way, the lower ones in shade
    r = np.random.default_rng(seed); p = s.points(n, 1.0); r.shuffle(p); n = len(p); top = np.full((s.H, s.W), -1.0, F); c = np.broadcast_to(rgb(soil), (s.H, s.W, 3)).astype(F).copy(); h = np.zeros((s.H, s.W), F); gl = np.zeros((s.H, s.W), F); mx, my = s.W / s.w, s.H / s.h; pal = np.array([rgb(q) for q in cols], F)
    for z, k in zip(np.sort(r.random(n)), range(n)):      # (from the bottom up)
        L = r.uniform(*long); W = L * r.uniform(*wide); a = r.uniform(0, 2 * np.pi); R = int(L / 2 * mx) + 3; cx, cy = p[k, 0] * mx, p[k, 1] * my; ix = np.arange(int(cx) - R, int(cx) + R + 1); iy = np.arange(int(cy) - R, int(cy) + R + 1); X, Y = np.meshgrid((ix + 0.5 - cx) / mx, (iy + 0.5 - cy) / my); ca, sa = np.cos(a), np.sin(a); u = (X * ca + Y * sa) / (L / 2); v = (-X * sa + Y * ca) / (W / 2); bend = r.uniform(-0.25, 0.25); v = v - bend * (u * u - 0.3)
        w = np.sqrt(np.maximum(0, 1 - u * u)) * (1 - 0.35 * point * np.maximum(0, u)) ; m = np.abs(v) < w; 
        if not m.any(): continue
        J, I = np.nonzero(m); gy, gx = iy[J] % s.H, ix[I] % s.W; U, V, WW = u[J, I], v[J, I], w[J, I]; mid = np.exp(-(V * W / 2 / 0.0007) ** 2); vein = np.exp(-(np.mod(U * 4.5 - np.abs(V) * 0.9, 1) - 0.5) ** 2 / 0.012); edge_ = sat(1 - np.abs(V) / np.maximum(WW, 1e-3)); shade = 0.30 + 0.70 * z ** 0.8; tilt = r.uniform(-1, 1)
        col = pal[r.integers(len(pal))] * (1 + 0.13 * r.standard_normal()) * (shade * (1 + 0.14 * tilt * V + 0.10 * np.sign(V) * r.choice([-1, 1]) + rib * mid - 0.07 * vein + 0.10 * (edge_ < 0.12)))[:, None]; c[gy, gx] = np.maximum(col, 0); hh = (z * deep + (np.abs(V) * fold * W / 2) + tilt * V * W * 0.18 - U * U * L * 0.10 * r.uniform(0.3, 1.2) - 0.0004 * mid - 0.00015 * vein).astype(F); h[gy, gx] = hh; gl[gy, gx] = 0.42 + 0.3 * z; top[gy, gx] = z
        # (each throws a little shade on what's under its edge)
    return c, h, gl, top
@surface
def laurel():      # the tall laurel round her garden: big glossy leaves
    s = Sheet(1.0, 1.0, 1024, seed=591); c, h, gl, z = leaves(s, 1900, (0.055, 0.105), (0.34, 0.44), ['#3f9a38', '#2f8230', '#5aae4a', '#2a7028', '#3a8e34'], '#16300f', 592, deep=0.03); return s.out(c, s.blur(h, 0.0006), gl * 0.9, k=0.6, mean=OLD('sb_laurel'))
@surface
def hedge():      # clipped privet: small leaves
    s = Sheet(1.0, 1.0, 512, seed=595, over=3); c, h, gl, z = leaves(s, 6400, (0.022, 0.044), (0.48, 0.62), ['#4a7c32', '#39662a', '#5e9040', '#2e5626', '#48802e'], '#16280f', 596, deep=0.026); return s.out(c, s.blur(h, 0.0005), gl * 0.5, k=0.55, mean=OLD('sb_hedge'))

# ---------------------------------------------------------------- the park
@surface
def kerb():      # concrete kerbstones, 0.915 m long: u along the kerb, v across it (and up its face), 0.4575 m of it
    s = Sheet(1.83, 0.4575, 1024, 256, seed=601); f, g, b, m = s.grain(0.0042), s.grain(0.0095), s.noise(0.4, slope=1.8), s.noise(0.06, 0.04, 1.5); x = np.mod(s.x, 0.915); d = np.minimum(x, 0.915 - x) + 0.0008 * m; j = 1 - step(0.0025, 0.0050, d); e = sat((d - 0.004) / 0.007); id = np.floor(s.x / 0.915).astype(int) % 2; pit = step(1.8, 2.7, g)
    c = rgb((189, 189, 184)) * (1 + 0.035 * pick(602, 2, id) + 0.04 * b + 0.04 * m + 0.045 * f - 0.18 * pit + 0.08 * step(1.6, 2.6, -g))[..., None]; c = lay(c, rgb((96, 94, 86)), j * 0.9); return s.out(c, f * 0.00022 + g * 0.0002 - pit * 0.0007 - 0.0045 * j - 0.0016 * (1 - e), 0.05, k=0.8, mean=rgb((189, 189, 184)))
@surface
def sand():      # beach sand: soft wind ripples, coarse grains, a few bits of shell
    s = Sheet(2.0, 2.0, 1024, seed=611); a, b = s.noise(0.5, 0.35, 2.2), s.noise(0.16, slope=1.8); ph = s.y / 2.0 * 26 + 0.55 * a + 0.12 * b; w = np.mod(ph, 1); rip = np.where(w < 0.68, step(0, 1, w / 0.68), 1 - step(0, 1, (w - 0.68) / 0.32)); amp = 0.35 + 0.65 * step(-0.9, 1.1, s.noise(0.55, slope=2.2)); f, g = s.grain(0.0052), s.grain(0.011); sh = s.dots(420, 0.0085) * 0.9; gr = s.dots(26000, 0.0052)
    c = rgb((226, 193, 126)) * (1 + (rip - 0.5) * 0.11 * amp + 0.03 * a * 0.6 + 0.04 * f + 0.035 * g)[..., None]; c = lay(c, rgb((150, 118, 76)), gr * 0.42); c = lay(c, rgb((246, 238, 222)), sat(sh) * 0.75); return s.out(c, rip * amp * 0.0062 + b * 0.0016 + f * 0.0004 + g * 0.0005 + sh * 0.0009, 0.03, k=0.75, mean=OLD('sb_sand'))
