# (used by clubin.py) THE PICTURES INSIDE THE CLUBHOUSE, all drawn here by code: the woods, the leather, the cloth, and everything with writing on it (the
# BINGO!! board on its red stand, the SPECIALS, the badges on the beer taps, the bunting, the bottles' labels, the police notice, the till's screen).
# Twelve square pictures, 512 dots each: art() -> { name: picture }, the order they go in (LAYERS), and where each drawn thing is (REG: name -> layer, u0, v0, u1, v1)
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
N, K = 512, 4
LAYERS = ['plaster', 'oak', 'wood', 'leather', 'cloth', 'boards', 'carpet', 'signA', 'signB', 'signC', 'signD', 'signE']; REG = {}

# ---------------------------------------------------------------- the plain ones: they repeat, so everything's made of waves that fit
def noise(rg, fx, fy, oct=4, fall=.55, n=N):
    """soft noise that repeats: fx, fy lumps across and up at the first go"""
    out = np.zeros((n, n)); a = 1.0
    for o in range(oct):
        gx, gy = max(1, int(fx * 2 ** o)), max(1, int(fy * 2 ** o))
        if gx > n // 2 or gy > n // 2: break
        im = np.tile(rg.standard_normal((gy, gx)), (3, 3)); out += a * np.asarray(Image.fromarray(im.astype('f4')).resize((3 * n, 3 * n), Image.BICUBIC))[n:2 * n, n:2 * n]; a *= fall
    return (out - out.mean()) / max(1e-6, out.std())
def wander(a, dx, dy):
    n = a.shape[0]; y, x = np.mgrid[0:n, 0:n].astype('f8'); x += dx; y += dy; x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - x0, y - y0; g = lambda i, j: a[(y0 + j) % n, (x0 + i) % n]
    return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy
def ramp(t, stops):
    t = np.clip(t, 0, 1); xs = [s[0] for s in stops]; return np.dstack([np.interp(t, xs, [s[1][i] for s in stops]) for i in range(3)])
def pic(a): return Image.fromarray(np.clip(a, 0, 255).astype('u1'))
def grain(seed, rows, wob, fine):
    """wood, its grain running across: long soft bands bent about a bit, and the pores as short dark dashes"""
    rg = np.random.default_rng(seed); bands = wander(noise(rg, 1, rows, 3, .6), 0, noise(rg, 2, 3, 2) * wob); f = noise(rg, 5, fine, 2, .7); pores = noise(rg, 22, 170, 1); return bands, f, np.clip(pores - 1.15, 0, 1.6)
def tiles():
    rg = np.random.default_rng(5); T = {}
    p = noise(rg, 5, 5, 5, .6); T['plaster'] = pic(np.dstack([246 + p * 2.2] * 3))
    b, f, q = grain(11, 9, 26, 90); t = .5 + .17 * b + .1 * f; a = ramp(t, [(0, (112, 62, 24)), (.3, (168, 100, 44)), (.55, (201, 128, 62)), (.8, (222, 154, 84)), (1, (236, 178, 108))]); a *= (1 - .34 * np.clip(q, 0, 1))[..., None]; a *= (1 - .3 * np.clip(noise(rg, 9, 80, 1) - 1.3, 0, 1))[..., None]      # (and the oak's own dark flecks)
    for y in (0, 128, 256, 384): a[y:y + 2] *= .72; a[y:y + 128] *= 1 + .05 * math.sin(y * 2.3 + 1)      # (a top's made of staves glued side by side)
    T['oak'] = pic(a)
    b, f, q = grain(23, 12, 18, 110); t = .56 + .15 * b + .09 * f - .16 * q; T['wood'] = pic(ramp(t, [(0, (92, 84, 76)), (.5, (176, 168, 160)), (1, (250, 246, 240))]))
    m = noise(rg, 6, 6, 4, .62); c = noise(rg, 60, 60, 2, .7); v = np.abs(noise(rg, 26, 26, 2, .6)); g = 206 + m * 9 + c * 6 - np.clip(.2 - v, 0, 1) * 34; T['leather'] = pic(np.dstack([g, g * .985, g * .965]))
    y, x = np.mgrid[0:N, 0:N]; w = np.sin(x * math.pi / 4) * np.sin(y * math.pi / 4); s = noise(rg, 4, 4, 3); s2 = noise(rg, 90, 6, 1) + noise(rg, 6, 90, 1); g = 212 + w * 20 + s * 7 + s2 * 6; T['cloth'] = pic(np.dstack([g] * 3))
    b, f, q = grain(31, 10, 14, 100); a = np.zeros((N, N))      # the floor: dark boards, four across, each with its own end joint and its own shade
    for i in range(4):
        o = int(rg.integers(0, N)); s = slice(i * 128, i * 128 + 128); r = np.roll(b[s] * .15 + f[s] * .08 - q[s] * .12, o, 1); j = int(rg.integers(40, 470)); lv = np.where(np.arange(N) < j, rg.uniform(-.1, .1), rg.uniform(-.1, .1)); r = r + lv[None]; r[:3] -= .34; r[:, j:j + 3] -= .32; a[s] = r
    T['boards'] = pic(ramp(.55 + a, [(0, (70, 62, 56)), (.5, (166, 156, 148)), (1, (246, 238, 230))])); T['carpet'] = carpet(rg); return T

def carpet(rg):
    """the club carpet by the pool table, 62 cm of it: navy, a trellis of small diamonds in paler blue, a gold flower where they cross and a red bud between, all in tufts"""
    k = 2; im = Image.new('RGB', (N * k, N * k), (24, 31, 62)); d = ImageDraw.Draw(im); c = N * k // 4
    def blob(x, y, r, col):
        for ox in (-N * k, 0, N * k):
            for oy in (-N * k, 0, N * k): d.ellipse([x + ox - r, y + oy - r, x + ox + r, y + oy + r], fill=col)
    for i in range(-5, 10):
        for s_ in (1, -1):
            for w, col in ((9 * k, (17, 22, 48)), (4.6 * k, (52, 98, 152))): d.line([(i * c + s_ * -N * k, -N * k), (i * c + s_ * 2 * N * k, 2 * N * k)], fill=col, width=int(w))
    for i in range(4):
        for j in range(4):
            x, y = i * c, j * c      # (where the lines cross: a gold flower of eight petals; between: a red bud with leaves)
            if (i + j) % 1 == 0:
                blob(x, y, 15 * k, (17, 22, 48))
                for q in range(8): a = q * math.pi / 4; blob(x + math.cos(a) * 9 * k, y + math.sin(a) * 9 * k, 3.6 * k, (190, 146, 78) if q % 2 == 0 else (142, 102, 54))
                blob(x, y, 4.4 * k, (214, 190, 140))
            x += c / 2
            for a, l in ((0, 13), (math.pi / 2, 13), (math.pi, 13), (-math.pi / 2, 13)): blob(x + math.cos(a) * l * k, y + math.sin(a) * l * k, 3.0 * k, (58, 106, 156)); blob(x + math.cos(a) * l * .62 * k, y + math.sin(a) * l * .62 * k, 2.2 * k, (40, 74, 118))
            blob(x, y, 5.4 * k, (134, 34, 44)); blob(x, y, 2.4 * k, (200, 92, 84))
    a = np.asarray(im.resize((N, N), Image.LANCZOS)).astype('f8'); y, x = np.mgrid[0:N, 0:N]; tuft = np.sin(x * math.pi * 2 * 128 / N) * np.sin(y * math.pi * 2 * 128 / N + (x // 4 % 2) * math.pi); a = a * (1 + .10 * tuft[..., None] + .07 * noise(rg, 5, 5, 3)[..., None] + .13 * noise(rg, 120, 120, 2)[..., None]); return pic(a)

# ---------------------------------------------------------------- handwriting: each letter's strokes, on a line 0 (the bottom) to 1 (a capital's top): how wide it is, then its strokes
H = {
 'A': (.7, [[(0, 0), (.32, 1), (.66, 0)], [(.12, .36), (.54, .36)]]), 'B': (.62, [[(.06, 1), (.06, 0)], [(.06, 1), (.42, .96), (.5, .76), (.36, .56), (.08, .53)], [(.08, .53), (.46, .5), (.6, .26), (.42, .03), (.06, 0)]]),
 'C': (.64, [[(.6, .82), (.4, 1), (.1, .8), (.02, .45), (.14, .1), (.38, 0), (.62, .16)]]), 'D': (.66, [[(.06, 1), (.06, 0)], [(.06, 1), (.42, .92), (.62, .55), (.46, .1), (.06, 0)]]), 'E': (.56, [[(.52, 1), (.06, 1), (.06, 0), (.54, 0)], [(.06, .52), (.42, .52)]]),
 'F': (.54, [[(.52, 1), (.06, 1), (.06, 0)], [(.06, .52), (.4, .52)]]), 'G': (.72, [[(.62, .84), (.4, 1), (.12, .82), (.03, .45), (.16, .08), (.44, 0), (.64, .2), (.64, .44), (.4, .44)]]), 'H': (.66, [[(.06, 1), (.06, 0)], [(.6, 1), (.6, 0)], [(.06, .5), (.6, .5)]]),
 'J': (.5, [[(.4, 1), (.4, .2), (.22, 0), (.03, .16)]]), 'I': (.46, [[(.04, 1), (.42, 1)], [(.23, 1), (.23, 0)], [(.04, 0), (.42, 0)]]), 'K': (.6, [[(.06, 1), (.06, 0)], [(.54, 1), (.08, .44), (.58, 0)]]), 'L': (.5, [[(.06, 1), (.06, 0), (.48, 0)]]), 'M': (.8, [[(.04, 0), (.1, 1), (.4, .3), (.68, 1), (.76, 0)]]),
 'N': (.68, [[(.06, 0), (.06, 1), (.6, 0), (.6, 1)]]), 'O': (.74, [[(.38, 1), (.1, .84), (.03, .46), (.18, .08), (.42, 0), (.66, .24), (.7, .6), (.56, .92), (.38, 1)]]), 'P': (.58, [[(.06, 1), (.06, 0)], [(.06, 1), (.44, .95), (.54, .72), (.38, .5), (.08, .46)]]),
 'R': (.62, [[(.06, 1), (.06, 0)], [(.06, 1), (.44, .95), (.52, .74), (.36, .54), (.08, .5)], [(.24, .5), (.58, 0)]]), 'S': (.56, [[(.52, .86), (.32, 1), (.08, .84), (.12, .6), (.42, .44), (.52, .2), (.3, 0), (.03, .14)]]), 'T': (.62, [[(0, 1), (.62, 1)], [(.31, 1), (.31, 0)]]),
 'U': (.66, [[(.05, 1), (.05, .3), (.3, 0), (.58, .28), (.6, 1)]]), 'V': (.62, [[(0, 1), (.3, 0), (.6, 1)]]), 'W': (.9, [[(0, 1), (.2, 0), (.44, .7), (.66, 0), (.88, 1)]]), 'X': (.6, [[(.02, 1), (.58, 0)], [(.56, 1), (.02, 0)]]), 'Y': (.6, [[(0, 1), (.3, .5), (.58, 1)], [(.3, .5), (.3, 0)]]),
 'a': (.5, [[(.42, .5), (.2, .54), (.03, .28), (.14, .02), (.36, .14), (.42, .5)], [(.42, .5), (.42, .1), (.5, 0)]]), 'b': (.48, [[(.05, 1), (.05, .02)], [(.05, .3), (.24, .52), (.43, .3), (.28, .02), (.05, .08)]]), 'c': (.42, [[(.38, .44), (.2, .52), (.03, .26), (.16, .01), (.4, .1)]]),
 'd': (.5, [[(.42, .4), (.2, .52), (.03, .26), (.16, .01), (.42, .16)], [(.43, 1), (.43, .02)]]), 'e': (.44, [[(.05, .27), (.38, .3), (.32, .5), (.14, .5), (.03, .24), (.16, .01), (.4, .1)]]),
 'f': (.36, [[(.36, .94), (.2, 1), (.15, .8), (.15, 0)], [(.02, .5), (.32, .5)]]), 'g': (.48, [[(.4, .46), (.18, .52), (.03, .28), (.16, .04), (.4, .16)], [(.41, .5), (.41, -.2), (.22, -.38), (.03, -.26)]]), 'h': (.46, [[(.05, 1), (.05, 0)], [(.05, .32), (.24, .52), (.38, .36), (.4, 0)]]),
 'i': (.2, [[(.1, .5), (.1, 0)], [(.1, .72), (.11, .74)]]), 'j': (.24, [[(.16, .5), (.16, -.22), (0, -.32)], [(.16, .72), (.17, .74)]]), 'k': (.44, [[(.05, 1), (.05, 0)], [(.36, .52), (.07, .24), (.42, 0)]]), 'l': (.18, [[(.08, 1), (.08, .06), (.16, 0)]]),
 'm': (.68, [[(.05, .5), (.05, 0)], [(.05, .32), (.2, .5), (.32, .34), (.32, 0)], [(.32, .32), (.48, .5), (.6, .34), (.61, 0)]]), 'n': (.46, [[(.05, .5), (.05, 0)], [(.05, .3), (.24, .52), (.38, .34), (.4, 0)]]), 'o': (.46, [[(.24, .51), (.05, .32), (.12, .04), (.3, .02), (.42, .26), (.24, .51)]]),
 'p': (.48, [[(.06, .5), (.06, -.38)], [(.06, .3), (.24, .52), (.43, .3), (.28, .02), (.07, .1)]]), 'q': (.48, [[(.4, .46), (.18, .52), (.03, .28), (.16, .02), (.4, .16)], [(.41, .5), (.41, -.38)]]), 'r': (.36, [[(.05, .5), (.05, 0)], [(.05, .28), (.2, .48), (.35, .45)]]),
 's': (.38, [[(.34, .44), (.18, .52), (.06, .4), (.3, .22), (.32, .06), (.14, 0), (.02, .08)]]), 't': (.34, [[(.15, .84), (.15, .08), (.32, .02)], [(0, .54), (.32, .54)]]), 'u': (.48, [[(.05, .5), (.06, .1), (.22, 0), (.4, .16)], [(.41, .5), (.41, .02)]]), 'v': (.42, [[(.02, .5), (.2, 0), (.4, .5)]]),
 'w': (.62, [[(.02, .5), (.14, 0), (.3, .38), (.44, 0), (.6, .5)]]), 'x': (.42, [[(.02, .5), (.4, 0)], [(.38, .5), (.02, 0)]]), 'y': (.46, [[(.04, .5), (.1, .14), (.26, .08), (.4, .24)], [(.41, .5), (.4, -.18), (.22, -.38), (.02, -.24)]]), 'z': (.42, [[(.02, .5), (.38, .5), (.02, 0), (.4, 0)]]),
 '0': (.52, [[(.26, 1), (.06, .7), (.06, .28), (.26, 0), (.46, .3), (.45, .74), (.26, 1)]]), '1': (.26, [[(.02, .82), (.14, 1), (.14, 0)]]), '2': (.54, [[(.04, .78), (.24, 1), (.46, .8), (.36, .46), (.03, 0), (.52, .03)]]), '3': (.5, [[(.04, .88), (.26, 1), (.42, .78), (.18, .54)], [(.18, .54), (.46, .36), (.36, .04), (.03, .08)]]),
 '4': (.56, [[(.36, 1), (.02, .34), (.54, .34)], [(.38, .6), (.38, 0)]]), '5': (.5, [[(.46, 1), (.1, 1), (.06, .56), (.34, .6), (.46, .3), (.28, 0), (.02, .1)]]), '6': (.5, [[(.4, .98), (.1, .6), (.05, .24), (.24, 0), (.44, .2), (.32, .46), (.07, .3)]]), '7': (.48, [[(.02, 1), (.46, 1), (.16, 0)]]), '8': (.5, [[(.26, .54), (.06, .78), (.26, 1), (.44, .78), (.26, .54), (.04, .24), (.25, 0), (.47, .24), (.26, .54)]]),
 '9': (.48, [[(.42, .66), (.22, .5), (.05, .74), (.22, 1), (.42, .8), (.38, .3), (.2, 0)]]), '£': (.56, [[(.5, .84), (.34, 1), (.18, .8), (.2, .2), (.03, .03), (.3, .1), (.54, .02)], [(.04, .48), (.4, .48)]]), '!': (.22, [[(.12, 1), (.09, .3)], [(.08, .06), (.09, .02)]]), ':': (.2, [[(.1, .62), (.1, .59)], [(.1, .2), (.1, .17)]]), '.': (.18, [[(.08, .04), (.08, .01)]]), '-': (.42, [[(.05, .38), (.36, .4)]]), '&': (.6, [[(.56, .04), (.14, .74), (.26, 1), (.4, .8), (.06, .34), (.14, .02), (.38, .06), (.56, .4)]]), "'": (.14, [[(.08, 1), (.05, .82)]]), ' ': (.34, []),
}
ANG = set('AEFHIKLMNTVWXYvwxzk147')
def curve(p, sharp):
    if len(p) < 3 or sharp: return p
    out = []; q = [p[-2]] + list(p) + [p[1]] if p[0] == p[-1] else [p[0]] + list(p) + [p[-1]]
    for i in range(1, len(q) - 2):
        a, b, c, d = (np.array(v) for v in q[i - 1:i + 3])
        for k in range(8): t = k / 8; out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [p[-1]]
class Pic:
    def __init__(s, w, h, bg): s.w, s.h = w, h; s.im = Image.new('RGB', (w * K, h * K), bg); s.d = ImageDraw.Draw(s.im); s.rg = np.random.default_rng(w * 7 + h)
    def line(s, pts, c, w, jit=0):
        r = w * K / 2; pts = [(x * K + s.rg.normal(0, jit * K), y * K + s.rg.normal(0, jit * K)) for x, y in pts]; s.d.line(pts, fill=c, width=max(1, round(w * K)), joint='curve')
        for x, y in (pts[0], pts[-1]): s.d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    def width(s, t, size, gap=.12): return sum((H.get(c, H[' '])[0] + gap) * size for c in t) - gap * size
    def write(s, t, x, y, size, c, w, gap=.12, jit=.0, seed=1, to=None):
        """handwriting from (x, y), the bottom of its line; to: where it has to end (squeezed or stretched to fit)"""
        rg = np.random.default_rng(seed); X, k = x, 1 if to is None else (to - x) / s.width(t, size, gap); x = 0
        for ch in t:
            g = H.get(ch, H[' ']); wob = rg.normal(0, jit, 3)
            for st in g[1]: s.line([(X + (x + a * size) * k + wob[0], y - b * size * (1 + wob[2] * .02) + wob[1]) for a, b in curve(st, ch in ANG)], c, w)
            x += (g[0] + gap) * size
        return X + x * k
    def type(s, t, x, y, size, c, font='Inter Display', style='Bold', wide=1.0):
        """printed lettering, its middle at (x, y)"""
        f = face(font, style, size * K); b = f.getbbox(t); im = Image.new('L', (b[2] + 8, b[3] + 8)); ImageDraw.Draw(im).text((4, 0), t, font=f, fill=255); im = im.crop(im.getbbox())
        if wide != 1: im = im.resize((max(1, int(im.width * wide)), im.height), Image.LANCZOS)
        s.im.paste(Image.new('RGB', im.size, c), (int(x * K - im.width / 2), int(y * K - im.height / 2)), im)
    def blob(s, x, y, rx, ry, c): s.d.ellipse([(x - rx) * K, (y - ry) * K, (x + rx) * K, (y + ry) * K], fill=c)
    def box(s, x0, y0, x1, y1, c, r=0): s.d.rounded_rectangle([x0 * K, y0 * K, x1 * K, y1 * K], r * K, fill=c)
    def poly(s, p, c): s.d.polygon([(x * K, y * K) for x, y in p], fill=c)
    def done(s): return s.im.resize((s.w, s.h), Image.LANCZOS)
FACES = {}
def face(font, style, size):
    import subprocess
    k = (font, style)
    if k not in FACES: FACES[k] = subprocess.run(['fc-match', '-f', '%{file}|%{index}', f'{font}:style={style}'], capture_output=True, text=True).stdout.split('|')
    f, i = FACES[k]; return ImageFont.truetype(f, int(size), index=int(i or 0) & 0xffff)

BLACK = (17, 18, 21); ORANGE, BLUE, LIME = (244, 132, 72), (106, 182, 226), (196, 226, 92)
def smudge(im, seed, k=5):      # a chalkboard that's been wiped a few times
    rg = np.random.default_rng(seed); a = np.asarray(im).astype('f4'); z = noise(rg, 4, 7, 4, .6)[:a.shape[0], :a.shape[1]]; return pic(a + (np.clip(z, -.5, 3) * k)[..., None])
def bingo():
    """the board, as in the photo: 148 x 210 mm"""
    w, h = 360, 511; p = Pic(w, h, BLACK); f = lambda x, y: ((x - 787) / 388 * w, (y - 371) / 549 * h)      # (points as they are in the photo: x 787 .. 1175, y 371 .. 920)
    star = [(797, 508), (806, 498), (816, 536), (822, 478), (842, 504), (853, 462), (886, 496), (892, 449), (921, 484), (921, 431), (953, 461), (958, 420), (990, 445), (990, 414), (1016, 440), (1014, 400), (1046, 425), (1052, 388), (1074, 404), (1076, 380), (1110, 404), (1113, 387), (1152, 382), (1142, 408), (1158, 410), (1146, 432), (1168, 440), (1146, 458), (1170, 462), (1158, 482), (1166, 494), (1170, 518), (1150, 528), (1150, 552), (1120, 534), (1100, 566), (1078, 548), (1070, 580), (1032, 568), (1024, 598), (1002, 584), (985, 630), (960, 606), (950, 640), (922, 614), (902, 648), (876, 636), (862, 668), (838, 654), (826, 692), (816, 664), (800, 668), (812, 636), (794, 628), (808, 606), (793, 596), (806, 570), (793, 556), (812, 556), (793, 530), (797, 508)]
    q = [f(*v) for v in star]
    for k in (0, 1, 2): p.line([(x + p.rg.normal(0, .8), y + p.rg.normal(0, .8)) for x, y in q], (252, 158, 104) if k == 2 else ORANGE, 3.0 if k < 2 else 1.4)
    # BINGO!!, climbing to the right, blue with yellow-green down one side
    for ch, x, y, s in [('B', 808, 634, 92), ('I', 868, 608, 84), ('N', 914, 590, 88), ('G', 968, 572, 82), ('O', 1010, 548, 84)]:
        X, Y = f(x, y); s = s / 549 * h
        for st in H[ch][1]:
            c = curve(st, ch in ANG)
            for col, dx, dy, ww in ((BLUE, 0, 0, 4.2), (LIME, 3.4, -.6, 3.2), (BLUE, -2.8, 1.2, 2.0), (LIME, 1.2, 2.2, 1.6)): p.line([(X + (a * .98 - b * .17) * s + dx, Y - b * s - a * s * .22 + dy) for a, b in c], col, ww, .25)
    for a, b in (((1068, 446), (1100, 500)), ((1114, 424), (1140, 478))):
        (x0, y0), (x1, y1) = f(*a), f(*b); u = [(x0 - 9, y0 + 3), (x0 + 13, y0 - 8), (x1 + 5, y1 - 2), (x1 - 3, y1 + 2)]; p.poly(u, (88, 40, 34)); p.line(u + [u[0]], LIME, 2.8); p.line([(x + 2.6, y + 1) for x, y in u + [u[0]]], BLUE, 1.8); X, Y = x1 + 3, y1 + 17; p.blob(X, Y, 10, 9, BLUE); p.blob(X, Y, 7.6, 6.8, BLACK); p.blob(X - .5, Y, 6.4, 5.6, LIME); p.blob(X, Y, 3.8, 3.4, (110, 48, 40))
    # the bingo card, ruled by hand, under the star
    gx, gy = [1012, 1046, 1074, 1102, 1133], [552, 575, 602, 630, 656]; top = [596, 588, 574, 570, 553]
    for i, x in enumerate(gx): p.line([f(x + 3 - i, top[i]), f(x + 6 - i * 1.2, 656 - i * 3)], (226, 226, 220), 2)
    for j, y in enumerate(gy[1:]): p.line([f(1012 + (j == 0) * 34, y + 3), f(1135, y - 4)], (226, 226, 220), 2)
    p.line([f(1012, 600), f(1024, 660), f(1134, 644), f(1134, 548)], LIME, 3)
    for r, row in enumerate((('', '6', '08', '19'), ('6', '12', '02', '10'), ('18', '24', '22', '13'), ('32', '36', '48', '03'))):
        for c, t in enumerate(row): X, Y = f(gx[c] + 7, gy[r] + 23 - c * 1.5); p.write(t, X, Y, 14, (236, 236, 230), 1.5, gap=.08)
    x, y = f(806, 735)
    for st in ([(.95, .92), (.35, 1), (.1, .74), (.62, .56)], [(.62, .56), (.05, .4), (.12, .04), (.98, .1)]): p.line([(x + a * 18, y - b * 25) for a, b in curve(st, 0)], LIME, 3.4)
    W = lambda t, x0, x1, y, size, c, w, gap=.12: p.write(t, f(x0, 0)[0], f(0, y)[1], size, c, w, gap=gap, to=f(x1, 0)[0])
    W('very', 830, 938, 735, 44, LIME, 3.4); W('T', 962, 1004, 733, 47, LIME, 3.5); W('hursday!', 1006, 1172, 731, 44, LIME, 3.4)
    W('2:30', 812, 938, 838, 54, ORANGE, 4.2); W('pm', 944, 992, 835, 34, ORANGE, 3.6); W('-', 998, 1016, 832, 44, ORANGE, 4); W('4:30', 1022, 1126, 832, 54, ORANGE, 4.2); W('pm', 1128, 1174, 828, 34, ORANGE, 3.6)
    W('£', 832, 874, 897, 40, BLUE, 3.3); W('10', 890, 938, 892, 36, BLUE, 3.3); p.line([f(886, 901), f(942, 899)], LIME, 2.6); p.line([f(893, 907), f(938, 905)], LIME, 2.2); W('Per', 960, 1032, 891, 38, BLUE, 3.3); W('Book', 1062, 1178, 889, 41, BLUE, 3.4)
    return smudge(p.done(), 3, 3.5)
def crown(p, x, y, s, c):      # (two arches springing from a jewelled band, an orb and a cross where they meet)
    q = lambda L, w=.045: p.line([(x + a * s, y + b * s) for a, b in L], c, s * w)
    for g in (-1, 1): q([(g * .4, .2), (g * .5, -.02), (g * .43, -.2), (g * .26, -.3), (g * .1, -.3), (0, -.24)]); q([(g * .33, .14), (g * .37, -.02), (g * .3, -.14), (g * .16, -.2), (0, -.16)], .03); q([(g * .13, .02), (g * .23, .02)], .06); q([(g * .18, -.04), (g * .18, .1)], .05)
    q([(0, -.24), (0, .1)], .05); q([(-.09, .02), (.09, .02)], .05); q([(-.4, .2), (0, .25), (.4, .2)]); q([(-.38, .29), (0, .34), (.38, .29)], .06); q([(-.36, .38), (0, .43), (.36, .38)]); p.blob(x, y - .32 * s, s * .055, s * .055, c); q([(0, -.36), (0, -.5)], .04); q([(-.06, -.44), (.06, -.44)], .04)
def pimms():
    p = Pic(510, 112, (206, 14, 40)); p.box(0, 0, 510, 3, (222, 50, 70)); p.box(0, 109, 510, 112, (160, 8, 30)); W = (250, 244, 242); w = 8.4; L = lambda *q: p.line(q, W, w)      # (its own tall thin lettering)
    L((172, 31), (172, 90)); p.line(curve([(172, 31), (186, 30), (197, 38), (197, 52), (186, 61), (173, 62)], 0), W, w); L((210, 31), (210, 90))
    for x in (222, 265): p.line([(x + 2, 90), (x + 9, 33), (x + 19, 72), (x + 30, 33), (x + 36, 90)], W, 7.6)
    p.blob(307, 20, 6, 6.6, W); p.line([(310, 21), (308, 30), (301, 38)], W, 4.5); p.line(curve([(338, 41), (328, 31), (317, 38), (320, 52), (334, 63), (338, 77), (328, 89), (314, 83)], 0), W, w)
    crown(p, 46, 55, 60, (206, 150, 84)); crown(p, 464, 55, 60, (206, 150, 84)); return p.done()
def edge():
    """the sawn edge of an oak bar, 38 cm of it by 4.5 cm: orange, thick with the oak's short black flecks leaning all one way, darker to the bottom"""
    rg = np.random.default_rng(41); b, f, q = grain(43, 5, 6, 40); b, f = b[:60], f[:60]; a = ramp(.5 + .16 * b + .1 * f, [(0, (150, 74, 24)), (.5, (212, 122, 48)), (1, (244, 160, 78))]); p = Pic(512, 60, (0, 0, 0))
    for i in range(150):
        x = (i + rg.uniform(-.5, .5)) * 512 / 150; y = rg.uniform(2, 58); l = rg.uniform(7, 24) * (1.2 if y > 24 else .8); c = 14 * math.sin(x * math.pi / 128) + 8
        for o in (-512, 0, 512): p.line([(x + o - c * l / 60, y - l / 2), (x + o + rg.uniform(-1, 1), y), (x + o + c * l / 60, y + l / 2)], (255, 255, 255), rg.uniform(1.4, 4.2))
    k = np.asarray(p.done()).astype('f4')[..., :1] / 255; a = a * (1 - k * .8) + np.array([40, 18, 8]) * k * .8; y = np.linspace(0, 1, 60)[:, None, None]; return pic(a * (1.04 - .5 * np.clip(y - .42, 0, 1) / .58))
def specials():
    p = Pic(246, 312, (38, 41, 46)); B2, G = (120, 200, 226), (92, 208, 110); p.write('SPECIALS', 62, 32, 21, B2, 2, gap=.16); p.line([(60, 38), (182, 36)], G, 2.2)
    for i, t in enumerate(('Spag bol', 'Pie & mash with liquor', 'Salmon & new potatoes', 'Teriyaki glazed Salmon', 'Chilli & rice', 'Breaded chicken burger', 'Vegan veg chilli & rice', 'Vegan coconut curry &', 'Cajun chicken & rice', 'Battered cod & chips')): s = 19.5; k = min(1, 226 / p.width(t, s, .1)); p.write(t, 8, 61 + i * 20.6, s * k, B2, 1.7, gap=.1, jit=.5, seed=i)
    p.write('£9.95 each', 122, 290, 25, G, 2.3, gap=.12, to=238); return smudge(p.done(), 8, 3)
def small(k):
    p = Pic(128, 216, (40, 44, 48)); W, G = (214, 222, 220), (112, 204, 150)
    if k == 0:
        p.poly([(64, 12), (72, 26), (56, 26)], (214, 176, 90)); p.blob(64, 26, 7, 5, (214, 176, 90))
        for i, t in enumerate(('ANY SPIRIT', 'WITH A', 'MIXER')): p.write(t, 64 - p.width(t, 18, .1) / 2, 66 + i * 30, 18, W, 2, gap=.1)
        p.write('Double up', 14, 168, 21, G, 2, gap=.1); p.write('for £2', 40, 196, 22, G, 2.1, gap=.1)
    elif k == 1:
        p.write('WINES', 34, 26, 19, G, 2)
        for i, (a, b) in enumerate((('House red', '4.50'), ('House white', '4.50'), ('Rose', '4.60'), ('Merlot', '4.80'), ('Shiraz', '4.90'), ('Malbec', '5.20'), ('Pinot', '4.90'), ('Sauvignon', '5.10'), ('Prosecco', '6.00'), ('Large', '6.50'), ('Small', '4.50'), ('Bottle', '16.0'))): p.write(a, 10, 46 + i * 13.6, 11.5, W, 1.25, gap=.1, jit=.3, seed=i); p.write(b, 92, 46 + i * 13.6, 11.5, G, 1.2)
        p.line([(40, 210), (90, 208)], G, 2.4)
    else:
        for i, t in enumerate(('FOOD', 'served', '12 till 8')): p.write(t, 64 - p.width(t, 24 - i * 3, .1) / 2, 50 + i * 36, 24 - i * 3, W, 2, gap=.1)
        p.write('Sunday', 24, 168, 22, (236, 120, 110), 2); p.write('roasts', 30, 194, 22, (236, 120, 110), 2)
    return smudge(p.done(), 20 + k, 3)
def badge(k, n=150):
    p = Pic(n, n, (8, 8, 10)); c = n / 2; s = n / 150; d = p.d; C = dict(coors=((40, 44, 220), (244, 247, 252)), yellow=((222, 196, 120), (252, 196, 66)), cream=((196, 160, 140), (250, 248, 238)), cider=((206, 196, 160), (24, 112, 190)), red=((230, 214, 200), (196, 24, 38)), amber=((214, 176, 90), (238, 142, 34)), green=((206, 204, 180), (244, 240, 214)), dark=((190, 180, 160), (246, 240, 222)))[k]
    p.blob(c, c, c, c, C[0]); p.blob(c, c, c * .93, c * .93, tuple(int(v * .55 + 110) for v in C[0])); p.blob(c, c, c * .88, c * .88, C[1]); E = [c * .12 * K, c * .12 * K, (n - c * .12) * K, (n - c * .12) * K]
    if k == 'coors': p.poly([(c - 14 * s, 44 * s), (c - 2 * s, 24 * s), (c + 4 * s, 32 * s), (c + 9 * s, 27 * s), (c + 20 * s, 44 * s)], (52, 104, 190)); p.type('Coors', c, 80 * s, 56 * s, (176, 18, 24), 'FreeSerif', 'Bold Italic', wide=.96); p.type('Coors', c - .8 * s, 79 * s, 55 * s, (228, 44, 40), 'FreeSerif', 'Bold Italic', wide=.96)
    elif k == 'yellow': p.blob(c, c, c * .74, c * .74, (255, 208, 92)); p.type('AMBER', c, 62 * s, 25 * s, (176, 112, 16)); p.type('LAGER', c, 88 * s, 25 * s, (176, 112, 16)); p.box(38 * s, 104 * s, 112 * s, 107 * s, (196, 132, 30))
    elif k == 'cream': d.pieslice(E, 205, 335, fill=(24, 116, 74)); p.blob(c, c + 9 * s, c * .86, c * .8, C[1]); d.pieslice(E, 40, 140, fill=(150, 176, 196)); p.blob(c, c - 1 * s, c * .8, c * .66, C[1]); p.type('Madrid', c, 74 * s, 31 * s, (150, 128, 92), 'FreeSerif', 'Italic')
    elif k == 'cider':
        for t in np.linspace(1, 0, 40): p.blob(c, c, c * .88 * (.35 + .65 * t), c * .88 * (.35 + .65 * t), (int(18 + 60 * (1 - t)), int(104 + 90 * (1 - t)), int(188 + 40 * (1 - t))))
        p.poly([(54 * s, 34 * s), (64 * s, 38 * s), (75 * s, 32 * s), (86 * s, 38 * s), (97 * s, 34 * s), (97 * s, 58 * s), (54 * s, 58 * s)], (246, 250, 252)); p.type('OLD', 75 * s, 70 * s, 12 * s, (232, 244, 250), style='SemiBold'); p.type('CIDER', c, 92 * s, 34 * s, (246, 250, 252), style='Black', wide=.92); p.box(44 * s, 112 * s, 106 * s, 115 * s, (222, 238, 246)); p.type('COLD PRESSED', c, 122 * s, 8 * s, (232, 244, 250))
    elif k == 'red': p.type('BITTER', c, 76 * s, 30 * s, (250, 240, 222), style='Black', wide=.86); p.box(34 * s, 52 * s, 116 * s, 55 * s, (232, 190, 96)); p.box(34 * s, 96 * s, 116 * s, 99 * s, (232, 190, 96))
    elif k == 'amber': p.type('ALE', c, 76 * s, 44 * s, (110, 30, 16), style='Black'); p.blob(c, 38 * s, 9 * s, 9 * s, (250, 222, 130))
    else: p.type('DRAUGHT' if k == 'dark' else 'PILS', c, 78 * s, (21 if k == 'dark' else 38) * s, (34, 30, 30) if k == 'dark' else (30, 110, 60), style='Black', wide=.9); p.box(40 * s, 98 * s, 110 * s, 101 * s, (190, 150, 60)); p.box(40 * s, 50 * s, 110 * s, 53 * s, (190, 150, 60))
    return p.done()
def flag(k):
    """the bunting: a long pennant (its point at the bottom), striped, with a bottle or its writing"""
    w, h = 104, 188; pink = k in (1, 3); A, B = ((236, 42, 116), (250, 118, 40)) if pink else ((28, 160, 196), (44, 122, 190)); p = Pic(w, h, A)
    for i in range(0, 6, 2): x = i * w / 6; p.box(x, 0, x + w / 6, h, B)
    if k in (0, 1):      # the bottle
        c = (214, 26, 60) if k == 0 else (250, 176, 40); e = (120, 10, 40) if k == 0 else (70, 40, 130); p.box(46, 16, 58, 50, e, 3); p.poly([(46, 44), (58, 44), (70, 66), (34, 66)], c); p.box(34, 62, 70, 142, c, 6); p.box(34, 76, 70, 100, (252, 250, 246) if k == 0 else (250, 226, 190)); p.type('VODKA', 52, 88, 9.5, (190, 20, 40) if k == 0 else (70, 40, 130), style='Black'); p.box(38, 106, 66, 122, e, 2); p.blob(30, 128, 8, 7, (250, 90, 60) if k else (238, 70, 90)); p.blob(72, 134, 8, 8, (255, 190, 60) if k else (190, 20, 60))
    else:
        c = (112, 24, 110) if k == 3 else (226, 60, 140)
        for i, t in enumerate(('RASPBERRY', 'CRUSH', 'SUMMER') if k == 2 else ('MANGO &', 'PASSION', 'FRUIT TWIST')): p.type(t, 52, 26 + i * 17, 14 - i * 1.2, c, style='Black', wide=.86)
        for x, y, r in ((30, 92, 10), (62, 118, 11), (46, 146, 8)): p.blob(x, y, r, r * .9, (240, 60, 100) if k == 2 else (255, 200, 60)); p.blob(x, y, r * .55, r * .5, (250, 140, 160) if k == 2 else (250, 140, 40))
    return p.done()
def police():
    p = Pic(150, 330, (248, 248, 246)); p.poly([(0, 0), (150, 0), (150, 84), (0, 100)], (240, 214, 60))
    for i in range(10):
        for j in range(2): x, y = i * 16 + j * 8, j * 8; p.box(x, y, x + 8, y + 8, (36, 70, 150))
    p.poly([(8, 30), (112, 24), (112, 76), (8, 84)], (44, 84, 176)); p.type('NEIGHBOURHOOD', 60, 40, 11.5, (240, 244, 252)); p.type('POLICING', 60, 60, 21, (250, 250, 252), style='Black'); p.type('Your local team', 52, 116, 11, (40, 50, 80))
    for i in range(20): p.box(12, 130 + i * 8, 72 + (i * 37) % 66, 132.4 + i * 8, (150, 154, 164))
    p.box(12, 306, 104, 322, (28, 30, 36)); p.blob(126, 306, 13, 15, (30, 34, 46)); p.blob(126, 306, 6, 7, (200, 206, 220)); return p.done()
def till():
    p = Pic(200, 150, (16, 74, 178))
    for t in np.linspace(1, 0, 24): p.blob(100, 80, 150 * t, 110 * t, (int(16 + 30 * (1 - t)), int(74 + 52 * (1 - t)), int(178 + 50 * (1 - t))))
    p.box(0, 0, 200, 14, (10, 40, 110)); p.type('Welcome', 108, 76, 20, (240, 246, 254), style='SemiBold'); p.poly([(56, 64), (70, 64), (62, 78), (68, 78), (56, 92)], (250, 250, 252))
    for i in range(5): p.box(14 + i * 36, 4, 40 + i * 36, 10, (70, 130, 220), 2)
    return p.done()
def running():
    p = Pic(136, 60, (12, 120, 62)); W = (240, 250, 244); p.box(66, 0, 69, 60, W); p.poly([(10, 30), (30, 12), (30, 23), (56, 23), (56, 37), (30, 37), (30, 48)], W); p.box(110, 8, 130, 54, W); p.blob(96, 13, 4.6, 4.6, W); p.line([(94, 21), (88, 34)], W, 6)
    for q, w in (([(93, 22), (101, 28), (107, 24)], 3), ([(92, 23), (82, 24), (79, 31)], 3), ([(88, 34), (98, 41), (96, 52)], 4), ([(88, 34), (84, 44), (74, 47)], 4)): p.line(q, W, w)
    return p.done()
SPIRITS = [((248, 246, 240), (186, 28, 36), 'VODKA'), ((24, 26, 30), (226, 190, 96), 'RUM'), ((236, 220, 180), (110, 40, 24), 'BRANDY'), ((28, 92, 60), (240, 236, 214), 'GIN'), ((240, 240, 244), (40, 70, 150), 'GIN'), ((226, 170, 60), (60, 24, 14), 'WHISKY'), ((196, 26, 44), (250, 240, 226), 'SLOE'), ((20, 20, 22), (240, 240, 240), 'NO.7')]
def labels():
    p = Pic(512, 90, (240, 236, 226))
    for i, (bg, fg, t) in enumerate(SPIRITS): x = i * 64; p.box(x, 0, x + 64, 90, bg); p.box(x + 5, 8, x + 59, 11, fg); p.box(x + 5, 78, x + 59, 81, fg); p.type(t, x + 32, 40, 17 if len(t) < 5 else 13, fg, style='Black', wide=.9); p.box(x + 14, 56, x + 50, 58, fg); p.box(x + 18, 63, x + 46, 65, fg); p.blob(x + 32, 21, 5, 5, fg)
    return p.done()
def paperwork():
    p = Pic(120, 170, (246, 246, 244)); p.type('LICENCE', 60, 18, 14, (40, 44, 60))
    for i in range(16): p.box(12, 34 + i * 7.6, 62 + (i * 29) % 46, 36 + i * 7.6, (150, 152, 158))
    p.blob(92, 150, 9, 9, (176, 36, 44)); return p.done()
def nosmoke():
    p = Pic(110, 150, (240, 240, 238)); p.blob(55, 48, 32, 32, (206, 28, 36)); p.blob(55, 48, 24, 24, (240, 240, 238)); p.box(34, 45, 72, 51, (30, 30, 34)); p.line([(36, 66), (74, 30)], (206, 28, 36), 7); p.type('NO SMOKING', 55, 100, 14, (30, 30, 34)); p.box(16, 116, 94, 119, (150, 150, 154)); p.box(24, 126, 86, 129, (150, 150, 154)); return p.done()
def grille():
    p = Pic(120, 140, (232, 230, 226)); p.blob(60, 70, 56, 66, (188, 184, 178))
    for i in range(18): y = 8 + i * 7.2; w = 54 * math.sqrt(max(0, 1 - ((y - 70) / 64) ** 2)); p.line([(60 - w, y), (60 - w * .3, y + 3), (60 + w * .3, y - 2), (60 + w, y + 1)], (96, 92, 90), 2.6)
    return p.done()
def callpoint(): p = Pic(60, 80, (206, 200, 192)); p.box(6, 6, 54, 74, (92, 84, 80), 3); p.box(16, 14, 44, 48, (214, 208, 200), 2); p.box(20, 18, 40, 44, (190, 38, 34), 2); p.box(18, 56, 42, 64, (214, 208, 200)); return p.done()
def socket():
    p = Pic(88, 52, (160, 162, 166)); p.box(1, 1, 87, 51, (178, 180, 184), 3)
    for x in (24, 64): p.box(x - 3, 18, x + 3, 28, (22, 22, 24), 1); p.box(x - 12, 32, x - 4, 36, (22, 22, 24), 1); p.box(x + 4, 32, x + 12, 36, (22, 22, 24), 1)
    p.box(37, 10, 43, 20, (236, 236, 236), 1); p.box(46, 10, 52, 20, (236, 236, 236), 1); p.box(38, 11, 42, 13, (200, 40, 40)); return p.done()
def coffee():
    p = Pic(116, 64, (58, 60, 64)); p.box(0, 0, 116, 20, (96, 98, 102))
    for i in range(4): p.blob(22 + i * 24, 10, 4.6, 4.6, (24, 24, 28)); p.blob(22 + i * 24, 10, 2.6, 2.6, (230, 236, 240) if i % 2 else (220, 60, 50))
    p.box(0, 22, 116, 25, (150, 152, 156)); p.box(5, 38, 111, 60, (26, 27, 30), 2); return p.done()
def hexes():
    p = Pic(128, 128, (186, 190, 186))
    for i in range(-1, 5):
        for j in range(-1, 6): x = i * 128 / 3 + (j % 2) * 64 / 3; y = j * 32; p.poly([(x + 20 * math.sin(a), y + 20.2 * math.cos(a)) for a in np.arange(6) * math.pi / 3], (232, 235, 231))
    return p.done()
# ---- and for the left-hand side: the darts, the pool table, what's on its walls, what's in the tall fridge
def dart():
    p = Pic(200, 200, (18, 18, 20)); c = 100; k = 100 / 225.5 * .985; CR, BK, RD, GN = (232, 218, 182), (22, 22, 24), (186, 28, 34), (22, 112, 58); O = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]; d = p.d
    for r0, a, b in ((170, RD, GN), (162, BK, CR), (107, RD, GN), (99, BK, CR)):
        for i in range(20): r1 = r0 * k; d.pieslice([(c - r1) * K, (c - r1) * K, (c + r1) * K, (c + r1) * K], -99 + i * 18, -81 + i * 18, fill=a if i % 2 == 0 else b)
    for i in range(20): t = math.radians(-99 + i * 18); p.line([(c + math.cos(t) * 16 * k, c + math.sin(t) * 16 * k), (c + math.cos(t) * 172 * k, c + math.sin(t) * 172 * k)], (170, 172, 176), .7)
    for r0 in (170, 162, 107, 99): r1 = r0 * k; d.ellipse([(c - r1) * K, (c - r1) * K, (c + r1) * K, (c + r1) * K], outline=(170, 172, 176), width=3)
    p.blob(c, c, 15.9 * k, 15.9 * k, GN); p.blob(c, c, 7 * k, 7 * k, RD)
    for i, n in enumerate(O): t = math.radians(-90 + i * 18); p.type(str(n), c + math.cos(t) * 196 * k, c + math.sin(t) * 196 * k, 15, (226, 226, 222), style='SemiBold')
    return p.done()
def ladder():
    p = Pic(150, 200, (34, 38, 42)); W, G = (222, 226, 222), (120, 206, 226); p.write('POOL', 12, 28, 19, G, 2.1, to=58); p.write('LADDER', 70, 28, 19, G, 2.1, to=138); p.line([(12, 35), (138, 33)], LIME, 2)
    for i, t in enumerate(('Joan', 'Ron', 'Maureen', 'Derek', 'Sheila', 'Ken')): y = 58 + i * 19; p.write(str(i + 1), 14, y, 15, (240, 160, 110), 1.7); p.write(t, 34, y, 15, W, 1.7, jit=.4, seed=i)
    p.write('6', 122, 58, 15, G, 1.7); p.write('4', 122, 77, 15, G, 1.7); p.write('4', 122, 96, 15, G, 1.7); p.write('3', 122, 115, 15, G, 1.7); p.write('1', 122, 134, 15, G, 1.7); p.write('1', 122, 153, 15, G, 1.7)
    p.write('Winner stays on!', 10, 186, 15, LIME, 1.7, to=140); return smudge(p.done(), 31, 3)
def dartscore():
    p = Pic(80, 170, (36, 40, 44)); W, G = (224, 226, 222), (240, 160, 110); p.write('US', 8, 20, 14, G, 1.6); p.write('THEM', 38, 20, 13, G, 1.6, to=76); p.line([(35, 6), (34, 164)], W, 1.3); p.line([(4, 26), (76, 25)], W, 1.3)
    for i, (a, b) in enumerate((('301', '301'), ('256', '241'), ('196', '200'), ('111', '119'), ('51', '74'), ('8', '40'))): p.write(a, 6, 46 + i * 20, 13, W, 1.4, jit=.3, seed=i); p.write(b, 42, 46 + i * 20, 13, W, 1.4, jit=.3, seed=i + 9)
    return smudge(p.done(), 33, 3)
def coinplate():
    p = Pic(70, 90, (150, 150, 154)); p.box(3, 3, 67, 87, (176, 178, 182), 4); p.box(8, 8, 62, 30, (150, 24, 32), 2); p.type('50p', 35, 15, 13, (250, 246, 236), style='Black'); p.type('PER GAME', 35, 25, 7, (250, 246, 236)); p.box(14, 40, 56, 46, (30, 30, 33), 2)
    for i in range(3): p.blob(21 + i * 14, 43, 5, 1.7, (8, 8, 9))
    p.box(18, 54, 52, 78, (96, 98, 102), 3); p.blob(35, 66, 8, 8, (30, 30, 33)); return p.done()
def eight(): p = Pic(40, 40, (246, 244, 238)); p.type('8', 20, 20, 32, (20, 20, 22), style='Black'); return p.done()
def sign(t, w, h=34, bg=(24, 52, 92), size=17): p = Pic(w, h, bg); p.box(2, 2, w - 2, h - 2, (226, 196, 128), 3); p.box(3.4, 3.4, w - 3.4, h - 3.4, bg, 2); p.type(t, w / 2, h / 2, size, (244, 236, 214), style='SemiBold'); return p.done()
def sea():
    """a painting: the sun going down over the estuary, boats at their moorings"""
    w, h = 180, 120; p = Pic(w, h, (250, 200, 130)); rg = np.random.default_rng(17)
    for i in range(62): t = i / 62; a = np.array([70, 96, 150]) * (1 - t) ** 1.2 + np.array([252, 176, 104]) * (1 - (1 - t) ** 1.2); p.box(0, i, w, i + 2, tuple(int(v) for v in a))
    for i in range(9): x, y = rg.uniform(0, w), rg.uniform(10, 48); [p.blob(x + j * 9, y + rg.uniform(-2, 2), 12, 2.6, (246, 158 + int(y), 130)) for j in range(4)]
    p.blob(118, 55, 9, 9, (255, 244, 206)); p.box(0, 62, w, h, (86, 104, 136)); p.box(0, 59, w, 64, (62, 62, 86)); p.poly([(0, 60), (30, 52), (62, 57), (90, 61)], (58, 58, 82))
    for i in range(150): y = 65 + rg.uniform(0, 1) ** 1.3 * 54; x = rg.uniform(0, w) if i % 3 else 118 + rg.normal(0, 4 + (y - 64) * .3); l = 3 + (y - 62) * .22; p.line([(x - l, y), (x + l, y)], (250, 196, 128) if i % 3 == 0 else ((112, 126, 156) if i % 2 else (64, 80, 116)), 1.1 + (y - 62) * .02)
    for x, y, k, c in ((46, 82, 1.5, (40, 60, 96)), (78, 72, .9, (150, 50, 44)), (148, 90, 1.9, (238, 232, 220))): p.poly([(x - 13 * k, y - 3 * k), (x + 14 * k, y - 4 * k), (x + 9 * k, y + 2 * k), (x - 10 * k, y + 2 * k)], c); p.line([(x, y - 3 * k), (x + 1, y - 26 * k)], (70, 52, 44), 1.2 * k); p.poly([(x + 2 * k, y - 24 * k), (x + 2 * k, y - 6 * k), (x + 11 * k, y - 7 * k)], (250, 238, 214))
    return p.done()
def huts():
    """another: beach huts in a row"""
    w, h = 140, 105; p = Pic(w, h, (142, 190, 220))
    for i in range(40): t = i / 40; p.box(0, i * 1.5, w, i * 1.5 + 2, (int(112 + 90 * t), int(170 + 50 * t), int(214 + 20 * t)))
    for x, y in ((20, 14), (84, 20), (120, 10)): [p.blob(x + j * 6, y + (j % 2) * 2, 9, 4, (244, 246, 248)) for j in range(4)]
    p.box(0, 78, w, h, (226, 202, 156)); p.box(0, 62, w, 79, (122, 164, 96))
    for i, c in enumerate(((58, 128, 176), (214, 84, 80), (238, 200, 96), (92, 160, 128), (226, 140, 160))): x = 6 + i * 27; p.box(x, 46, x + 22, 86, c); [p.line([(x + 3 + j * 4, 47), (x + 3 + j * 4, 85)], tuple(int(v * .86) for v in c), .7) for j in range(5)]; p.poly([(x - 2, 47), (x + 11, 31), (x + 24, 47)], (244, 240, 230)); p.poly([(x + 2, 46), (x + 11, 35), (x + 20, 46)], c); p.box(x + 6, 58, x + 16, 86, (248, 246, 240)); p.box(x + 8, 61, x + 14, 70, (70, 90, 110)); p.box(x - 1, 86, x + 23, 89, (150, 120, 90))
    return p.done()
CANS = [((200, 24, 34), (250, 246, 240), 'COLA'), ((238, 120, 26), (252, 240, 220), 'ORANGE'), ((30, 130, 70), (240, 244, 236), 'LIME'), ((236, 222, 90), (40, 90, 60), 'LEMON'), ((24, 28, 34), (196, 200, 206), 'ZERO'), ((60, 110, 190), (244, 246, 250), 'TONIC'), ((214, 216, 220), (170, 30, 40), 'SODA'), ((150, 90, 40), (250, 230, 180), 'GINGER')]
def cans():
    p = Pic(256, 50, (200, 200, 204))
    for i, (bg, fg, t) in enumerate(CANS): x = i * 32; p.box(x, 0, x + 32, 50, bg); p.box(x, 0, x + 32, 3, (196, 198, 202)); p.box(x, 47, x + 32, 50, (196, 198, 202)); p.poly([(x, 36), (x + 32, 26), (x + 32, 33), (x, 43)], fg); p.type(t, x + 16, 17, 10 if len(t) < 5 else 7.6, fg, style='Black', wide=.9); p.blob(x + 16, 8, 3, 2, fg)
    return p.done()
def icecold():
    p = Pic(200, 34, (16, 60, 130))
    for t in np.linspace(1, 0, 16): p.blob(100, 17, 120 * t, 30 * t, (int(24 + 60 * (1 - t)), int(86 + 90 * (1 - t)), int(176 + 60 * (1 - t))))
    p.type('ICE COLD DRINKS', 100, 17, 17, (248, 252, 255), style='Black', wide=.95); return p.done()
def barmat():
    p = Pic(180, 60, (22, 24, 30)); p.box(4, 4, 176, 56, (34, 38, 48), 3); p.type('SANDY BAY', 90, 22, 19, (232, 200, 128), style='Black'); p.type('SOCIAL CLUB', 90, 42, 11, (220, 224, 230)); return p.done()
def merry():
    """a foil banner, a letter to a pennant's worth"""
    t = 'MERRY CHRISTMAS'; p = Pic(330, 44, (176, 24, 34)); W = 330 / len(t)
    for i, ch in enumerate(t): x = i * W; c = ((186, 26, 36), (20, 104, 58))[i % 2]; p.box(x, 0, x + W, 44, c); p.box(x + .8, 1.5, x + W - .8, 3, (232, 196, 110)); p.box(x + .8, 41, x + W - .8, 42.5, (232, 196, 110)); p.type(ch, x + W / 2, 22, 26, (246, 214, 132), style='Black', wide=.86) if ch != ' ' else p.poly([(x + W / 2 + (9 if j % 2 == 0 else 4) * math.sin(j * math.pi / 5), 22 - (9 if j % 2 == 0 else 4) * math.cos(j * math.pi / 5)) for j in range(10)], (246, 214, 132))
    return p.done()
def art():
    T = tiles()
    def layer(nm, items):
        im = Image.new('RGB', (N, N), (120, 120, 120)); i = LAYERS.index(nm)
        for name, x, y, q in items:
            assert x + q.width <= N and y + q.height <= N, (name, x + q.width, y + q.height); im.paste(Image.fromarray(np.pad(np.asarray(q), ((1, 1), (1, 1), (0, 0)), mode='edge')), (x - 1, y - 1)); e = .6; REG[name] = (i, (x + e) / N, 1 - (y + q.height - e) / N, (x + q.width - e) / N, 1 - (y + e) / N)
        T[nm] = im
    layer('signA', [('bingo', 0, 0, bingo()), ('coors', 361, 1, badge('coors')), ('cider', 361, 153, badge('cider')), ('cream', 361, 305, badge('cream')), ('socket', 370, 458, socket())])
    layer('signB', [('specials', 1, 1, specials()), ('small0', 250, 1, small(0)), ('small1', 380, 1, small(1)), ('hexes', 250, 220, hexes()), ('call', 382, 220, callpoint()), ('coffee', 1, 316, coffee()), ('pimms', 1, 399, pimms())])
    layer('signC', [('flag%d' % k, 1 + k * 106, 1, flag(k)) for k in range(4)] + [('yellow', 1, 192, badge('yellow')), ('red', 153, 192, badge('red')), ('till', 305, 192, till())] + [('b_' + k, 1 + i * 64, 346, badge(k, 62)) for i, k in enumerate(('coors', 'cream', 'cider', 'amber', 'yellow', 'green', 'dark'))] + [('labels', 0, 412, labels())])
    layer('signD', [('police', 1, 1, police()), ('exit', 153, 1, running()), ('paper', 153, 63, paperwork()), ('nosmoke', 275, 63, nosmoke()), ('grille', 387, 63, grille()), ('small2', 290, 220, small(2)), ('edge', 0, 450, edge())])
    layer('signE', [('dart', 1, 1, dart()), ('ladder', 203, 1, ladder()), ('coinplate', 355, 1, coinplate()), ('eight', 427, 1, eight()), ('toilets', 355, 93, sign('TOILETS', 110)), ('staff', 355, 129, sign('STAFF ONLY', 110, size=14)), ('sea', 1, 203, sea()), ('huts', 183, 203, huts()), ('dartscore', 325, 203, dartscore()), ('merry', 1, 376, merry()), ('cans', 1, 424, cans()), ('ice', 259, 424, icecold()), ('barmat', 325, 460 - 0, sign('POOL', 80, 40)), ('mat', 1, 476 - 0, barmat().resize((90, 30), Image.LANCZOS))])
    return T
if __name__ == '__main__':
    import sys, os; T = art(); d = sys.argv[1]; os.makedirs(d, exist_ok=True); s = Image.new('RGB', (N * 4, N * 4))
    for i, k in enumerate(LAYERS): T[k].save(f'{d}/{k}.png'); s.paste(T[k], ((i % 4) * N, (i // 4) * N))
    s.save(d + '/all.png'); print(len(REG), 'drawn things')
