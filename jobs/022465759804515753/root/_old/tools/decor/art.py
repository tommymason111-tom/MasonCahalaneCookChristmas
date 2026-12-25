# (used by club.py and park.py) THE PRINTED THINGS AMONG SANDY BAY'S CHRISTMAS DECORATIONS, all drawn here by code: wrapping papers, the banner's letters, the boards and the signs, the labels, the cards on the
# string, and the few stuffs that want a picture (wicker, knitting, wood, straw, the cloths). One picture for the lot.
#   art() -> the picture (W by H), and REG: name -> [u, v, wide, high] on it, 0..1 from its top left. Anything called t_ goes on for ever when it's laid side by side with itself (kit.py cuts it at the edges)
import math; import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, K = 1024, 1024, 4; REG = {}; F = '/usr/share/fonts/'
FONTS = dict(black=F + 'opentype/inter/InterDisplay-Black.otf', bold=F + 'opentype/inter/InterDisplay-Bold.otf', serif=F + 'truetype/crosextra/Caladea-Bold.ttf', hand=F + 'truetype/crosextra/Caladea-BoldItalic.ttf')
RED, GREEN, GOLD, CREAM, WHITE, NAVY = (172, 22, 32), (22, 92, 50), (222, 170, 78), (244, 234, 212), (250, 248, 242), (22, 38, 84)
class Pic:
    """a drawing w by h dots, drawn four times the size"""
    def __init__(s, w, h, back=(255, 255, 255)): s.w, s.h = w, h; s.im = Image.new('RGB', (w * K, h * K), back); s.d = ImageDraw.Draw(s.im)
    def q(s, *a): return [v * K for v in a]
    def box(s, x0, y0, x1, y1, c, r=0, line=None, wide=1): s.d.rounded_rectangle(s.q(x0, y0, x1, y1), r * K, fill=c, outline=line, width=int(wide * K)) if r or line else s.d.rectangle(s.q(x0, y0, x1 - 1 / K, y1 - 1 / K), fill=c)
    def dot(s, x, y, r, c, r2=None): r2 = r2 or r; s.d.ellipse(s.q(x - r, y - r2, x + r, y + r2), fill=c)
    def line(s, pts, c, w=1): s.d.line([(x * K, y * K) for x, y in pts], fill=c, width=max(1, round(w * K)), joint='curve'); [s.dot(x, y, w / 2, c) for x, y in (pts[0], pts[-1])]
    def poly(s, pts, c): s.d.polygon([(x * K, y * K) for x, y in pts], fill=c)
    def type(s, t, x, y, size, c, font='black', wide=None, turn=0, edge=None, ew=0):
        f = ImageFont.truetype(FONTS[font], int(size * K)); b = f.getbbox(t, stroke_width=int(ew * K)); im = Image.new('RGBA', (b[2] - b[0] + 8, b[3] - b[1] + 8), (0, 0, 0, 0)); ImageDraw.Draw(im).text((4 - b[0], 4 - b[1]), t, font=f, fill=c + (255,), stroke_width=int(ew * K), stroke_fill=(edge or c) + (255,))
        if wide and im.width > wide * K: im = im.resize((int(wide * K), im.height), Image.LANCZOS)
        if turn: im = im.rotate(turn, expand=True, resample=Image.BICUBIC)
        s.im.paste(im, (int(x * K - im.width / 2), int(y * K - im.height / 2)), im); s.d = ImageDraw.Draw(s.im)
    def star(s, x, y, R, c, n=5, k=.42, turn=0): s.poly([(x + (k * R if i % 2 else R) * math.sin(i * math.pi / n + turn), y - (k * R if i % 2 else R) * math.cos(i * math.pi / n + turn)) for i in range(n * 2)], c)
    def flake(s, x, y, R, c, w=.9, turn=0):
        for i in range(6):
            a = i * math.pi / 3 + turn; e = (x + R * math.sin(a), y - R * math.cos(a)); s.line([(x, y), e], c, w)
            for t, l in ((.45, .28), (.72, .22)):
                for sd in (-1, 1): p = (x + R * t * math.sin(a), y - R * t * math.cos(a)); s.line([p, (p[0] + R * l * math.sin(a + sd * .95), p[1] - R * l * math.cos(a + sd * .95))], c, w * .85)
    def holly(s, x, y, R, turn=0, g=(26, 104, 52), dark=(12, 66, 32)):
        for a, l in ((-.95, 1), (.95, 1)):
            a += turn; ax, ay = math.sin(a), -math.cos(a); px, py = -ay, ax; P = [];
            for sd in (1, -1):
                pts = [(0, .05), (.2, .30), (.32, .17), (.5, .36), (.62, .18), (.78, .26), (.86, .1), (1, 0)]
                P += [(x + (t * ax + sd * w * px) * R * l, y + (t * ay + sd * w * py) * R * l) for t, w in (pts if sd > 0 else pts[::-1])]
            s.poly(P, g); s.line([(x, y), (x + ax * R * .92, y + ay * R * .92)], dark, R * .05)
        for i in range(3): a = i * 2.1 + turn; s.dot(x + math.sin(a) * R * .14, y - math.cos(a) * R * .14, R * .13, (196, 24, 30)); s.dot(x + math.sin(a) * R * .14 - R * .04, y - math.cos(a) * R * .14 - R * .05, R * .035, (255, 200, 190))
    def done(s, soft=0.0, seed=3):
        a = np.asarray(s.im.resize((s.w, s.h), Image.LANCZOS)).astype('f4')
        if soft: r = np.random.default_rng(seed); n = r.standard_normal((s.h, s.w, 1)) * soft; a = a + n
        return Image.fromarray(np.clip(a, 0, 255).astype('u1'))
def noise(rg, h, w, fx, fy, oct=3, fall=.55):
    """soft lumps, that go on for ever both ways"""
    o = np.zeros((h, w)); a = 1.0
    for k in range(oct): gx, gy = min(w, fx * 2 ** k), min(h, fy * 2 ** k); im = np.tile(rg.standard_normal((gy, gx)), (3, 3)).astype('f4'); o += a * np.asarray(Image.fromarray(im).resize((3 * w, 3 * h), Image.BICUBIC))[h:2 * h, w:2 * w]; a *= fall
    return (o - o.mean()) / max(1e-6, o.std())
im = lambda a: Image.fromarray(np.clip(a, 0, 255).astype('u1'))

# ---------------------------------------------------------------- the wrapping papers (a square of each)
def paper(i):
    n = 124; r = np.random.default_rng(40 + i)
    if i == 0:
        p = Pic(n, n, (178, 20, 32))
        for a in range(3):
            for b in range(3): p.flake(20 + a * 42 + (b % 2) * 14, 20 + b * 42, 15 - 3 * ((a + b) % 2), WHITE, 1.3, .2 * a); p.dot(42 + a * 42, 40 + b * 42, 1.6, WHITE)
    elif i == 1:
        p = Pic(n, n, (18, 78, 46)); q = np.asarray(p.im).astype('f4').copy(); x = np.arange(n * K) / K; bands = [(8, 26, (150, 20, 28), .75), (34, 38, (226, 180, 90), .8), (70, 88, (150, 20, 28), .75), (96, 100, (226, 180, 90), .8), (50, 60, (8, 40, 26), .6), (112, 122, (8, 40, 26), .6)]
        for ax in (0, 1):
            for a, b, c, k in bands: m = ((x >= a) & (x < b)).astype('f4') * k * .72; m = m[:, None, None] if ax else m[None, :, None]; q = q * (1 - m) + np.array(c) * m
        yy, xx = np.mgrid[0:n * K, 0:n * K]; q *= (1 + .07 * np.sign(np.sin((xx + yy) / K * 2.1)))[..., None]; p.im = im(q)
    elif i == 2:
        p = Pic(n, n, (176, 132, 86)); a = np.asarray(p.im).astype('f4') + noise(r, n * K, n * K, 60, 200, 2)[..., None] * 7; p.im = im(a); p.d = ImageDraw.Draw(p.im)
        for a in range(3):
            for b in range(3):
                x, y = 22 + a * 40, 24 + b * 40
                if (a + b) % 2: p.star(x, y, 9, WHITE)
                else: [p.poly([(x, y - 13 + k * 7), (x - 6 - k * 2.5, y - 3 + k * 7), (x + 6 + k * 2.5, y - 3 + k * 7)], WHITE) for k in range(3)]; p.box(x - 1.5, y + 10, x + 1.5, y + 14, WHITE)
    elif i == 3:
        p = Pic(n, n, (20, 34, 82))
        for k in range(64): x, y = r.random(2) * n; p.star(x, y, 1.6 + 5 * r.random() ** 2.5, (236, 194, 104), 5 if k % 3 else 4, .4 if k % 3 else .2, r.random())
    elif i == 4:
        p = Pic(n, n, (246, 240, 230))
        for k in range(-9, 10): x = k * 20.667; p.poly([(x, 0), (x + 9, 0), (x + 9 + n, n), (x + n, n)], (196, 24, 34)); p.poly([(x + 12, 0), (x + 14, 0), (x + 14 + n, n), (x + 12 + n, n)], (30, 120, 60))
    elif i == 5:
        p = Pic(n, n, (240, 230, 206))
        for a in range(3):
            for b in range(3): p.holly(22 + a * 42 - (b % 2) * 6, 26 + b * 41, 14, .8 * ((a * 2 + b) % 5)); p.dot(43 + a * 42, 44 + b * 41, 1.7, GOLD)
    else:
        p = Pic(n, n, (14, 98, 104))
        for a in range(3):
            for b in range(3): x, y = 22 + a * 41, 26 + b * 41; c = ((206, 30, 40), (236, 190, 96), (240, 240, 236))[(a + 2 * b) % 3]; p.dot(x, y, 11, c); p.box(x - 2.5, y - 14, x + 2.5, y - 10, (236, 200, 120)); p.line([(x - 9, y - 2), (x - 3, y + 3), (x + 3, y - 2), (x + 9, y + 3)], WHITE if (a + 2 * b) % 3 < 2 else (206, 30, 40), 1.6); p.dot(x - 4, y - 5, 2.2, (255, 236, 226))
    return p.done(1.6, i)
# ---------------------------------------------------------------- the banner: a card to a letter, the letters gold foil with a shine across them
def letter(ch, i):
    w, h = 82, 96; bg = ((168, 20, 32), (18, 88, 50))[i % 2]; p = Pic(w, h, bg); p.box(3, 3, w - 3, h - 3, bg, 3, (226, 178, 88), 1.6); p.box(6.5, 6.5, w - 6.5, h - 6.5, None, 2, tuple(int(v * .72) for v in bg), .8) if 0 else None
    m = Pic(w, h, (0, 0, 0)); m.type(ch, w / 2, h / 2, 74, (255, 255, 255), 'serif', 60) if ch != '*' else m.star(w / 2, h / 2 + 2, 33, (255, 255, 255)); k = np.asarray(m.im)[..., :1] / 255.0; yy, xx = np.mgrid[0:h * K, 0:w * K] / K; t = yy / h + .12 * np.sin(xx * .11 + yy * .05); lv = np.interp(t, [0, .18, .36, .5, .56, .75, 1], [1.12, .98, .78, 1.18, .84, .72, .95]); foil = np.array([246, 200, 104])[None, None] * lv[..., None]
    sh = np.asarray(m.im.filter(ImageFilter.GaussianBlur(5)).transform(m.im.size, Image.AFFINE, (1, 0, -5, 0, 1, -7)))[..., :1] / 255.0; a = np.asarray(p.im).astype('f4') * (1 - .55 * sh); a = a * (1 - k) + foil * k; p.im = im(a); return p.done(1.0)
# ---------------------------------------------------------------- jumpers, knitted: a flat drawing with the stitches in it
def jumper(i, w=104, h=96):
    back = (0, 0, 0); body = ((176, 26, 34), (24, 96, 58), (30, 52, 116), (236, 226, 206))[i]; p = Pic(w, h, (0, 0, 0)); m = Pic(w, h, (0, 0, 0)); on = (255, 255, 255)
    for q, c in ((p, body), (m, on)):
        q.poly([(30, 8), (20, 14), (2, 60), (17, 67), (27, 42), (27, 90), (77, 90), (77, 42), (87, 67), (102, 60), (84, 14), (74, 8), (62, 12), (52, 14), (42, 12)], c)
    trim = ((246, 240, 230), (206, 34, 40), (240, 238, 230), (176, 26, 34))[i]
    p.poly([(2, 60), (17, 67), (19, 62), (4, 55)], trim); p.poly([(102, 60), (87, 67), (85, 62), (100, 55)], trim); p.box(27, 83, 77, 90, trim); p.poly([(30, 8), (42, 12), (52, 14), (62, 12), (74, 8), (70, 5.5), (61, 8.5), (52, 10), (43, 8.5), (34, 5.5)], trim); m.poly([(30, 8), (34, 5.5), (43, 8.5), (52, 10), (61, 8.5), (70, 5.5), (74, 8), (52, 15)], on)
    if i == 0: p.poly([(52, 24), (38, 52), (66, 52)], (24, 104, 54)); p.poly([(52, 36), (34, 66), (70, 66)], (24, 104, 54)); p.box(49, 66, 55, 72, (120, 74, 40)); p.star(52, 24, 6, (246, 204, 96)); [p.dot(x, y, 2.6, c) for x, y, c in ((46, 46, (250, 210, 90)), (57, 50, (240, 240, 240)), (43, 60, (240, 240, 240)), (52, 58, (250, 210, 90)), (62, 62, (240, 240, 240)))]
    if i == 1: p.dot(52, 62, 15, WHITE); p.dot(52, 38, 10.5, WHITE); p.box(42, 22, 62, 30, (24, 24, 28)); p.box(38, 28.5, 66, 31.5, (24, 24, 28)); p.dot(48.5, 36, 1.5, (20, 20, 24)); p.dot(55.5, 36, 1.5, (20, 20, 24)); p.poly([(52, 38.5), (62, 41.5), (52, 41.5)], (236, 124, 30)); [p.dot(52, y, 1.6, (20, 20, 24)) for y in (56, 63, 70)]; p.box(41, 46, 63, 50, (206, 34, 40)); p.box(58, 48, 63, 60, (206, 34, 40))
    if i == 2:
        for y, c in ((26, (240, 238, 230)), (74, (240, 238, 230))): [p.star(x, y, 4.4, c, 4, .35) for x in range(33, 76, 9)]
        p.line([(27, 34), (77, 34)], (206, 34, 40), 2); p.line([(27, 67), (77, 67)], (206, 34, 40), 2); p.flake(52, 50, 14, (244, 242, 236), 2.2)
    if i == 3: p.dot(52, 50, 17, (206, 38, 44)); p.dot(52, 40, 13, (240, 200, 170)) if 0 else None; p.dot(52, 52, 14.5, (250, 206, 178)); p.dot(52, 62, 13, WHITE); p.poly([(36, 42), (68, 42), (60, 24), (74, 32)], (206, 38, 44)); p.box(34, 40, 70, 46, WHITE, 3); p.dot(74, 33, 4, WHITE); p.dot(52, 54, 3, (240, 130, 110)); p.dot(46, 50, 1.6, (20, 20, 24)); p.dot(58, 50, 1.6, (20, 20, 24))
    a = np.asarray(p.im).astype('f4'); yy, xx = np.mgrid[0:h * K, 0:w * K] / K; s = 2.0; v = np.abs(((xx / s) % 1) - .5); a *= (1 - .16 * np.cos((yy / s * 1.15 + v * 1.0) * 2 * math.pi) - .20 * np.exp(-((v - 0.0) / .09) ** 2) + .02)[..., None]; k = np.asarray(m.im)[..., :1] / 255.0; return a, k
def pinned(p, x, y, i, k=1.0, turn=0):
    a, m = jumper(i); q = Image.fromarray(np.dstack([np.clip(a, 0, 255), m * 255]).astype('u1'), 'RGBA'); q = q.resize((int(104 * k * K), int(96 * k * K)), Image.LANCZOS).rotate(turn, expand=True, resample=Image.BICUBIC); sh = Image.new('RGBA', q.size, (0, 0, 0, 0)); sh.putalpha(q.getchannel('A').point(lambda v: int(v * .4)).filter(ImageFilter.GaussianBlur(6))); o = (int(x * K - q.width / 2), int(y * K - q.height / 2)); p.im.paste(sh, (o[0] + 6, o[1] + 8), sh); p.im.paste(q, o, q); p.d = ImageDraw.Draw(p.im)
def cork(w, h, seed=8): r = np.random.default_rng(seed); n = noise(r, h * K, w * K, 40, 30, 4, .7); m = noise(r, h * K, w * K, 110, 80, 1); a = np.array([176, 124, 76])[None, None] + n[..., None] * 9 - np.clip(m - .9, 0, 1)[..., None] * 46; return im(a)
def contest():
    p = Pic(336, 246); p.im = cork(336, 246); p.d = ImageDraw.Draw(p.im); p.box(12, 9, 324, 50, (150, 18, 28), 3); p.box(14.5, 11.5, 321.5, 47.5, None, 2, (232, 188, 100), 1) if 0 else None
    p.type('CHRISTMAS JUMPER CONTEST', 168, 24, 21, (250, 226, 160), 'serif', 292); p.type('one vote each, no bribing the judges', 168, 41, 10.5, CREAM, 'hand')
    for i, (x, y, t) in enumerate(((58, 104, 4), (140, 106, -3), (222, 103, 3), (296, 107, -5))): pinned(p, x if i < 3 else 292, y, i, .74, t); p.dot(x if i < 3 else 292, y - 34, 3, ((214, 40, 40), (250, 206, 70), (60, 120, 210), (40, 150, 80))[i]); p.dot((x if i < 3 else 292) - 1, y - 35, 1, WHITE)
    for i, (nm, v) in enumerate((('Hettie', 11), ('Len', 7), ('Marge', 14), ('Cyril', 3))):
        x = (58, 140, 222, 292)[i]; p.box(x - 34, 152, x + 34, 234, (250, 244, 226)); p.box(x - 34, 152, x + 34, 154, (226, 214, 190)); p.type(nm, x, 164, 14, (40, 44, 60), 'hand')
        for k in range(v): a, b = divmod(k, 5); X, Y = x - 25 + (a % 3) * 18, 178 + (a // 3) * 22; p.line([(X + b * 3.4, Y), (X + b * 3.4 + .6, Y + 13)] if b < 4 else [(X - 2, Y + 11), (X + 13, Y + 2)], (30, 60, 140) if i % 2 else (160, 30, 40), 1.2)
    return p.done(1.2)
def raffle():
    p = Pic(214, 150, (20, 84, 50)); p.box(4, 4, 210, 146, (20, 84, 50), 5, (236, 192, 104), 2); p.type('GRAND', 107, 24, 17, (250, 224, 150), 'serif'); p.type('CHRISTMAS RAFFLE', 107, 48, 26, WHITE, 'serif', 188); p.type('£1 a strip', 107, 80, 25, (250, 214, 110), 'hand'); p.type('drawn at teatime by Queenie', 107, 104, 12, CREAM, 'hand'); p.type('star prize: the HAMPER', 107, 124, 13.5, (255, 190, 170), 'hand')
    for x, y in ((20, 22), (194, 22)): p.holly(x, y, 13, 0 if x < 99 else 0)
    return p.done(1.0)
def chairsign(): p = Pic(150, 62, (150, 96, 52)); a = np.asarray(p.im).astype('f4') + noise(np.random.default_rng(3), 62 * K, 150 * K, 2, 26, 3)[..., None] * 9; p.im = im(a); p.d = ImageDraw.Draw(p.im); p.type('RESERVED FOR', 75, 17, 12, CREAM, 'bold'); p.type('Father Christmas', 75, 39, 22, (255, 240, 214), 'hand', 138); return p.done()
def tentcard(): p = Pic(96, 64, (250, 244, 230)); p.box(2.5, 2.5, 93.5, 61.5, None, 1, (172, 24, 34), 1.4); p.type('Help yourselves!', 48, 22, 12.5, (150, 20, 30), 'hand', 84); p.type('(one pie each, Harold)', 48, 42, 8.4, (40, 60, 50), 'hand', 82); return p.done()
def card(i):
    p = Pic(56, 70, ((22, 40, 92), (170, 22, 34), (236, 230, 214), (24, 96, 56), (206, 226, 236), (240, 206, 120))[i])
    if i == 0: [p.dot(6 + (k * 17) % 46, 6 + (k * 23) % 38, .8, WHITE) for k in range(14)]; p.poly([(0, 52), (18, 44), (40, 50), (56, 45), (56, 70), (0, 70)], WHITE); p.box(20, 40, 36, 52, (120, 70, 44)); p.poly([(17, 41), (28, 31), (39, 41)], WHITE); p.box(25, 44, 30, 49, (255, 214, 110)); p.star(44, 12, 5, (255, 226, 130), 4, .25)
    if i == 1: p.flake(28, 32, 20, WHITE, 1.8); p.type('Noel', 28, 60, 12, (250, 220, 150), 'hand')
    if i == 2: p.dot(28, 38, 16, (200, 40, 40)); p.dot(28, 41, 12.5, (226, 130, 70)); p.dot(28, 26, 9, (120, 84, 60)); p.dot(28, 29, 6.5, (226, 130, 70)); p.dot(25.5, 25, 1.2, (10, 10, 10)); p.poly([(28, 27), (33, 28.5), (28, 30)], (60, 46, 30)); p.line([(20, 60), (36, 60)], (110, 76, 50), 2.5)
    if i == 3: [p.poly([(28, 10 + k * 11), (14 - k * 3, 27 + k * 11), (42 + k * 3, 27 + k * 11)], (232, 240, 226)) for k in range(3)]; p.star(28, 10, 5, (250, 214, 110)); p.box(26, 49, 30, 56, (150, 100, 60))
    if i == 4: p.dot(28, 50, 13, WHITE); p.dot(28, 30, 9, WHITE); p.box(20, 14, 36, 23, (30, 30, 36)); p.box(16, 21.5, 40, 24, (30, 30, 36)); p.dot(25, 29, 1.1, (20, 20, 20)); p.dot(31, 29, 1.1, (20, 20, 20)); p.poly([(28, 30.5), (36, 33), (28, 33)], (236, 124, 30)); p.box(18, 37, 38, 40.5, (190, 30, 40))
    if i == 5: p.dot(28, 36, 15, (178, 24, 34)); p.box(25, 17, 31, 22, (150, 110, 40)); p.line([(14, 36), (21, 31), (28, 36), (35, 31), (42, 36)], WHITE, 1.8); p.holly(28, 17, 10)
    p.box(0, 0, 56, 70, None, 0, WHITE, 1.4); return p.done()
def lid():      # (a tin of biscuits: a snowy village, at night)
    n = 104; p = Pic(n, n, (18, 34, 78)); p.dot(n / 2, n / 2, 50, (196, 30, 40)); p.dot(n / 2, n / 2, 45, (226, 178, 90)); p.dot(n / 2, n / 2, 43, (24, 44, 96)); [p.dot(20 + (k * 29) % 64, 14 + (k * 17) % 34, .9, WHITE) for k in range(18)]; p.dot(70, 28, 7, (250, 240, 200))
    for x, y, w, h_, c in ((30, 56, 18, 16, (168, 96, 60)), (50, 50, 16, 22, (150, 76, 52)), (68, 57, 16, 15, (178, 120, 76))): p.box(x, y, x + w, y + h_, c); p.poly([(x - 2, y + 1), (x + w / 2, y - 9), (x + w + 2, y + 1)], WHITE); p.box(x + 4, y + 5, x + 7.5, y + 9, (255, 220, 120)); p.box(x + w - 7.5, y + 5, x + w - 4, y + 9, (255, 220, 120))
    m = Image.new('L', p.im.size, 0); ImageDraw.Draw(m).ellipse(p.q(9, 9, 95, 95), fill=255); q = Pic(n, n); q.im = p.im.copy(); q.d = ImageDraw.Draw(q.im); q.poly([(0, 76), (24, 69), (52, 74), (80, 68), (104, 74), (104, 104), (0, 104)], WHITE); q.type('Shortbread', 52, 84, 13, (170, 24, 36), 'hand'); p.im.paste(q.im, (0, 0), m); return p.done()
def label(i): p = Pic(60, 60, ((240, 226, 190), (120, 16, 30), (24, 60, 44))[i]); c = ((120, 20, 30), (244, 214, 140), (244, 226, 170))[i]; p.box(2, 2, 58, 58, None, 0, c, 1.2); p.type(('VINTAGE', 'MULLED', 'SHERRY')[i], 30, 15, 9.5, c, 'serif', 50); p.type(('Port', 'Wine', 'Cream')[i], 30, 32, 17, c, 'hand', 48); p.line([(12, 45), (48, 45)], c, .8); p.type('Sandy Bay', 30, 51, 6.5, c, 'bold'); return p.done()
def tickets(): p = Pic(92, 40, (250, 206, 120)); [(p.box(k * 23 + 1, 1, k * 23 + 22, 39, ((250, 200, 110), (240, 150, 160))[k % 2], 1), p.type(str(214 + k), k * 23 + 11.5, 14, 10, (60, 30, 30), 'bold'), p.type(str(214 + k), k * 23 + 11.5, 30, 7, (60, 30, 30), 'bold')) for k in range(4)]; return p.done()
def crackerwrap(i): p = Pic(96, 40, ((168, 20, 32), (20, 92, 54), (222, 172, 80))[i]); a = ((240, 204, 120), (240, 204, 120), (168, 20, 32))[i]; [p.star(12 + k * 24, 20 + (k % 2) * 0, 9, a) for k in range(4)]; p.box(0, 0, 96, 3.5, a); p.box(0, 36.5, 96, 40, a); return p.done()
def choccies(): p = Pic(96, 72, (88, 22, 66)); p.box(3, 3, 93, 69, None, 3, (236, 196, 110), 1.6); p.type('Milk Chocolates', 48, 18, 12, (250, 220, 150), 'hand', 84); [(p.dot(16 + (k % 5) * 16, 36 + (k // 5) * 17, 6.4, (78, 40, 22)), p.dot(15 + (k % 5) * 16, 34 + (k // 5) * 17, 3.4, (128, 74, 42))) for k in range(10)]; return p.done()
# ---------------------------------------------------------------- food: what's too fiddly to make out of shapes
def pietop(): n = 88; r = np.random.default_rng(9); yy, xx = np.mgrid[0:n * K, 0:n * K] / K - n / 2; R = np.hypot(xx, yy); f = noise(r, n * K, n * K, 14, 14, 3); a = np.array([224, 172, 104])[None, None] * (1 + .05 * f - .20 * np.clip((R - 30) / 14, 0, 1) - .10 * np.exp(-((R - 33) / 2.2) ** 2))[..., None]; p = Pic(n, n); p.im = im(a); p.d = ImageDraw.Draw(p.im); p.star(44, 44, 23, (190, 130, 70)); p.star(44, 43.2, 21.5, (232, 184, 116)); q = np.asarray(p.im).astype('f4') + (np.clip(noise(r, n * K, n * K, 60, 60, 2) - .4, 0, 1.4) * np.clip(1.3 - R / 38, 0, 1))[..., None] * 34; p.im = im(q); return p.done()
def cakeside(): p = Pic(128, 44, (250, 250, 250)); p.box(0, 14, 128, 34, (178, 22, 34)); p.box(0, 14, 128, 15.5, (238, 196, 110)); p.box(0, 32.5, 128, 34, (238, 196, 110)); [p.holly(16 + k * 32, 25, 9, 0) for k in range(4)]; return p.done(1.0)
def triflebands():
    p = Pic(128, 72, (250, 246, 236)); r = np.random.default_rng(2)
    for y0, y1, c in ((12, 30, (250, 214, 110)), (30, 46, (226, 164, 90)), (46, 72, (176, 18, 40))): p.poly([(0, y0 + 2 * math.sin(0))] + [(x, y0 + 1.6 * math.sin(x * 2 * math.pi / 32)) for x in range(0, 129, 4)] + [(128, y1 + 2), (0, y1 + 2)], c)
    [p.dot(r.random() * 128, 50 + r.random() * 18, 3 + r.random() * 2, (214, 40, 60)) for _ in range(22)]; [p.dot(r.random() * 128, 34 + r.random() * 9, 2, (200, 130, 66)) for _ in range(26)]; return p.done(2)
def bark(): r = np.random.default_rng(6); w, h = 128, 64; n = noise(r, h * K, w * K, 2, 22, 3, .7); a = np.array([86, 48, 28])[None, None] * (1 + .20 * n)[..., None]; q = im(a).resize((w, h), Image.LANCZOS); return q
def logend(): n = 64; yy, xx = np.mgrid[0:n * K, 0:n * K] / K - n / 2; R, A = np.hypot(xx, yy), np.arctan2(yy, xx); s = ((R - A / (2 * math.pi) * 9) / 9) % 1; a = np.where((s < .32)[..., None], np.array([250, 236, 206])[None, None], np.array([116, 66, 36])[None, None]); a = np.where((R > 29)[..., None], np.array([74, 40, 24])[None, None], a).astype('f4'); return im(a).resize((n, n), Image.LANCZOS)
# ---------------------------------------------------------------- the stuffs that go on for ever
def wicker():
    n = 96; yy, xx = np.mgrid[0:n * K, 0:n * K] / K; c = 12.0; i, j = np.floor(xx / c).astype(int), np.floor(yy / (c / 2)).astype(int); u, v = (xx / c) % 1, (yy / (c / 2)) % 1; up = (i + j) % 2 == 0; bow = np.where(up, np.sin(u * math.pi), .25 + .25 * np.cos(u * 2 * math.pi)); rnd = np.sin(v * math.pi) ** .6; l = (.34 + .66 * bow) * (.45 + .55 * rnd); r = np.random.default_rng(4); l *= 1 + .08 * noise(r, n * K, n * K, 8, 48, 2); tone = 1 + .12 * np.sin(j * 2.4 + i * 1.3); return im(np.array([206, 152, 90])[None, None] * (l * tone)[..., None]).resize((n, n), Image.LANCZOS)
def knit(): n = 64; yy, xx = np.mgrid[0:n * K, 0:n * K] / K; s = 8.0; v = np.abs((xx / s) % 1 - .5) * 2; t = (yy / s + v * .55) % 1; l = .52 + .48 * np.sin(t * math.pi) ** .7 * (1 - .55 * np.exp(-((v - 0) / .16) ** 2)) * (1 - .5 * np.exp(-((v - 1) / .16) ** 2)); return im(np.dstack([l * 250] * 3)).resize((n, n), Image.LANCZOS)
def wood(seed=11, c=(186, 128, 76)): w, h = 128, 64; r = np.random.default_rng(seed); g = noise(r, h * K, w * K, 1, 7, 3, .6) * .10 + noise(r, h * K, w * K, 4, 60, 2) * .05 - np.clip(noise(r, h * K, w * K, 16, 120, 1) - 1.3, 0, 1) * .3; return im(np.array(c)[None, None] * (1 + g)[..., None]).resize((w, h), Image.LANCZOS)
def straw():
    n = 96; r = np.random.default_rng(7); p = Pic(n, n, (120, 86, 36))
    for k in range(420): x, y = r.random(2) * n; a = r.normal(0, .5) + (math.pi / 2 if k % 3 == 0 else 0); l = 9 + r.random() * 14; c = np.array([222, 180, 96]) * r.uniform(.62, 1.12); [p.line([(x + ox, y + oy), (x + ox + math.cos(a) * l, y + oy + math.sin(a) * l)], tuple(int(min(255, v)) for v in c), 1.1) for ox in (-n, 0, n) for oy in (-n, 0, n) if -20 < x + ox < n + 20 and -20 < y + oy < n + 20]
    return p.done()
def cloth():      # (a white tablecloth, checked in the weave, holly along its foot)
    w, h = 160, 96; r = np.random.default_rng(12); a = np.full((h * K, w * K, 3), 240.0); yy, xx = np.mgrid[0:h * K, 0:w * K] / K; a -= (((np.floor(xx / 8) + np.floor(yy / 8)) % 2) * 9)[..., None]; a += noise(r, h * K, w * K, 60, 40, 1)[..., None] * 3; p = Pic(w, h); p.im = im(a); p.d = ImageDraw.Draw(p.im); p.box(0, 84, w, 90, (172, 22, 34)); p.box(0, 81.5, w, 82.5, (24, 100, 56)); p.box(0, 91.5, w, 92.5, (24, 100, 56)); [p.holly(20 + k * 40, 70, 11, 0) for k in range(4)]; return p.done(1.0)
def snowy(): n = 64; r = np.random.default_rng(2); return im(244 + noise(r, n, n, 6, 6, 3)[..., None] * np.array([[[4, 3, 2]]]) + r.standard_normal((n, n, 1)) * 2)
# ---------------------------------------------------------------- the park's
def stophere():
    p = Pic(124, 200, (250, 250, 248)); p.box(0, 0, 124, 200, (250, 250, 248)); [p.poly([(0, y), (10, y - 10), (10, y - 1), (0, y + 9)], (196, 24, 34)) or p.poly([(114, y), (124, y - 10), (124, y - 1), (114, y + 9)], (196, 24, 34)) for y in range(4, 220, 18)]
    p.type('SANTA', 62, 36, 34, (190, 22, 32), 'black', 96); p.type('STOP', 62, 72, 34, (22, 100, 54), 'black', 92); p.type('HERE!', 62, 108, 32, (190, 22, 32), 'black', 92); p.poly([(50, 128), (74, 128), (74, 158), (88, 158), (62, 186), (36, 158), (50, 158)], (22, 100, 54)); return p.done(1.0)
def snowface():      # (the snowman's face for the bin, and his buttons)
    n = 96; p = Pic(n, n, (246, 248, 250)); p.dot(30, 34, 6.5, (24, 24, 28)); p.dot(66, 34, 6.5, (24, 24, 28)); p.dot(28, 32, 2, WHITE); p.dot(64, 32, 2, WHITE); p.dot(18, 52, 6, (246, 196, 190)); p.dot(78, 52, 6, (246, 196, 190)); [p.dot(48 + math.sin(a) * 27, 42 + math.cos(a) * 24, 2.6, (24, 24, 28)) for a in (-.95, -.57, -.19, .19, .57, .95)]; return p.done(.8)
def feedme(): p = Pic(120, 44, (178, 22, 34)); p.box(2, 2, 118, 42, None, 3, WHITE, 1.4); p.type('FEED ME', 60, 16, 17, WHITE, 'black', 100); p.type('(rubbish only, please)', 60, 33, 8.5, CREAM, 'hand', 104); return p.done()
def postbox(): p = Pic(96, 60, (176, 16, 26)); p.box(3, 3, 93, 57, WHITE, 2); p.type('Letters to', 48, 17, 12, (40, 40, 50), 'hand'); p.type('FATHER', 48, 32, 14, (176, 20, 30), 'black'); p.type('CHRISTMAS', 48, 47, 13, (176, 20, 30), 'black', 82); return p.done()
def stripes():      # (candy cane, to go round and round: slanted so it joins up)
    n = 64; p = Pic(n, n, (250, 248, 244)); [p.poly([(0, y), (n, y - n), (n, y - n + 26), (0, y + 26)], (200, 20, 32)) or p.poly([(0, y + 38), (n, y - n + 38), (n, y - n + 43), (0, y + 43)], (24, 116, 60)) for y in range(-64, 193, 64)]; return p.done()
def gingham(): n = 64; a = np.full((n, n, 3), 250.0); yy, xx = np.mgrid[0:n, 0:n]; s = (xx // 8 % 2).astype(int) + (yy // 8 % 2); return im(np.array([[250, 246, 240], [220, 110, 112], [184, 24, 36]], 'f4')[s])
BANNER = 'MERYCHISTA*'
def art():
    P = [('contest', contest()), ('raffle', raffle()), ('stophere', stophere()), *[(f'paper{i}', paper(i)) for i in range(7)], *[('L' + c, letter(c, i)) for i, c in enumerate(BANNER)], ('chairsign', chairsign()), ('tent', tentcard()), *[(f'card{i}', card(i)) for i in range(6)], ('lid', lid()), *[(f'label{i}', label(i)) for i in range(3)], ('tickets', tickets()), *[(f'wrap{i}', crackerwrap(i)) for i in range(3)],
         ('choc', choccies()), ('pie', pietop()), ('cakeside', cakeside()), ('trifle', triflebands()), ('bark', bark()), ('logend', logend()), ('t_wicker', wicker()), ('t_knit', knit()), ('t_wood', wood()), ('t_dark', wood(5, (96, 58, 36))), ('t_straw', straw()), ('t_cloth', cloth()), ('t_snow', snowy()), ('t_stripes', stripes()), ('t_gingham', gingham()), ('snowface', snowface()), ('feedme', feedme()), ('postbox', postbox())]
    for i in range(4): a, k = jumper(i); q = im(a * k + np.array(((176, 26, 34), (24, 96, 58), (30, 52, 116), (236, 226, 206))[i])[None, None] * (1 - k)); P.append((f'jumper{i}', q.resize((104, 96), Image.LANCZOS)))
    page = Image.new('RGB', (W, H), (128, 128, 128)); M = 4; x = y = row = 0
    for n, q in sorted(P, key=lambda e: (-e[1].height, -e[1].width)):
        w, h = q.width + M * 2, q.height + M * 2
        if x + w > W: x, y, row = 0, y + row, 0
        assert y + h <= H, ('no room', n, y + h); a = np.asarray(q.convert('RGB')); a = np.pad(a, ((M, M), (M, M), (0, 0)), 'wrap' if n[:2] == 't_' else 'edge'); page.paste(Image.fromarray(a), (x, y)); REG[n] = [(x + M) / W, (y + M) / H, q.width / W, q.height / H]; x += w; row = max(row, h)
    print('picture used to', y + row, 'of', H); return page
if __name__ == '__main__': import sys; art().save(sys.argv[1])
