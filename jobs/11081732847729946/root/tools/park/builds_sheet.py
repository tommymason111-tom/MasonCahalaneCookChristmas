# THE ONE SHEET OF PICTURES the park's own buildings have to themselves (what the park's shared layers haven't got): its signs, the shell, the flags,
# the swimming pool's tiles, a noticeboard, the sales office's pictures. 1024 square.
#   python builds_sheet.py            (needs numpy pillow scipy; FONTS=<a folder with playfair-display and montserrat .woff files in it>)  -> work/builds.png, builds_sheet.json (where each picture is)
#   python builds_sheet.py pack       (needs astc-encoder-py: the python that has it) -> assets/park/builds.sheet.tex (phones, headsets: ASTC), assets/park/builds.webp (computers)
# builds_logo.png: the park's own shell and lettering, as they are on its map (white on black).
import os, sys, json, math, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('PARK_WORK') or os.path.join(HERE, 'work'); OUT = os.path.normpath(os.path.join(HERE, '../../assets/park')); N = 1024; K = 3; PAD = 8
TURQ, DEEP, SLATE, WHITE, INK = (122, 198, 204), (70, 158, 168), (62, 67, 74), (255, 255, 255), (52, 58, 64)

def font(kind, size):
    f = {'serif': 'playfair-display-latin-600-normal', 'italic': 'playfair-display-latin-500-italic', 'sans': 'montserrat-latin-600-normal', 'bold': 'montserrat-latin-700-normal'}[kind]; p = glob.glob(os.path.join(os.environ.get('FONTS', ''), '**', f + '.woff'), recursive=True); return ImageFont.truetype(p[0], int(size * K))
class Pic:
    def __init__(s, w, h, bg): s.w, s.h = w, h; s.im = Image.new('RGB', (w * K, h * K), bg); s.d = ImageDraw.Draw(s.im)
    def box(s, x0, y0, x1, y1, c=None, line=None, lw=1, r=0): s.d.rounded_rectangle([x0 * K, y0 * K, x1 * K - 1, y1 * K - 1], radius=r * K, fill=c, outline=line, width=int(lw * K))
    def text(s, t, x, y, size, kind='serif', c=WHITE, space=0.0, fit=None):
        while True:
            f = font(kind, size); ws = [f.getlength(q) for q in t]; w = f.getlength(t) + space * size * K * (len(t) - 1)
            if not fit or w <= fit * K: break
            size *= .97
        X = x * K - w / 2; l, tp, r, b = f.getbbox('H'); Y = y * K - (tp + b) / 2
        if not space: s.d.text((X, Y), t, font=f, fill=c); return
        for q, cw in zip(t, ws): s.d.text((X, Y), q, font=f, fill=c); X += cw + space * size * K
    def logo(s, x, y, w, part='all', c=WHITE):
        m = Image.open(os.path.join(HERE, 'builds_logo.png')); b = {'all': (120, 58, 1168, 572), 'shell': (476, 58, 822, 386), 'words': (120, 412, 1168, 572)}[part]; m = m.crop(b); h = w * m.size[1] / m.size[0]; m = m.point(lambda v: min(255, max(0, int((v - 70) * 1.9)))).resize((int(w * K), int(h * K)), Image.LANCZOS); s.im.paste(Image.new('RGB', m.size, c), (int((x - w / 2) * K), int((y - h / 2) * K)), m); return h
P = {}
def logo(): p = Pic(600, 312, TURQ); p.box(10, 10, 590, 302, None, (225, 244, 245), 2.2, 6); p.logo(300, 156, 500); return p
def theclub(): p = Pic(392, 74, TURQ); p.text('The Clubhouse', 196, 37, 42, 'italic'); return p
def slate(t, w, h, size): p = Pic(w, h, SLATE); p.box(0, h - 7, w, h, TURQ); sh = h * .62; p.logo(h * .55, h * .47, sh, 'shell', TURQ); p.text(t, (w + h * .95) / 2, h * .47, size, 'serif', fit=w - h * 1.25); return p
def heated():
    p = Pic(392, 200, WHITE); p.box(5, 5, 387, 195, None, TURQ, 5, 8); p.box(5, 5, 387, 74, TURQ, None, 0, 8); p.box(5, 60, 387, 74, TURQ); p.text('HEATED POOL', 196, 40, 36, 'bold', WHITE, .03); p.text('CLOSED FOR WINTER', 196, 110, 28, 'sans', INK, .02); p.text('OPENS MAY', 196, 156, 28, 'sans', DEEP, .02); return p
def guests(): p = Pic(300, 156, SLATE); p.box(6, 6, 294, 150, None, TURQ, 2.5, 6); p.logo(150, 42, 50, 'shell', TURQ); p.text('Residents', 150, 87, 31, 'serif'); p.text('& guests', 150, 122, 31, 'serif'); return p
def mph(): p = Pic(150, 150, WHITE); d = p.d; d.ellipse([0, 0, 150 * K, 150 * K], fill=(200, 28, 40)); d.ellipse([17 * K, 17 * K, 133 * K, 133 * K], fill=WHITE); p.text('5', 75, 64, 72, 'bold', (20, 20, 22)); p.text('MPH', 75, 108, 20, 'bold', (20, 20, 22), .04); return p
def flagT(): p = Pic(216, 142, TURQ); p.logo(108, 71, 108, 'shell'); return p
def flagW(): p = Pic(216, 142, (246, 247, 246)); p.box(0, 0, 216, 14, TURQ); p.box(0, 128, 216, 142, TURQ); p.logo(108, 71, 92, 'shell', DEEP); return p
def flagU():
    p = Pic(216, 142, (24, 44, 110)); d = p.d; W, H = 216 * K, 142 * K; R, Wt = (196, 30, 50), (246, 246, 246); q = lambda w, c, pts: d.line(pts, fill=c, width=int(w * K))
    for a, b in (((0, 0), (W, H)), ((W, 0), (0, H))): q(28, Wt, [a, b])
    c = (W / 2, H / 2); L = math.hypot(W, H); n = np.array([-H, W]) / L * 4.7 * K
    for (x, y), s in (((0, 0), 1), ((W, H), 1), ((W, 0), -1), ((0, H), -1)): m = np.array([-(y - c[1]), x - c[0]]); m = m / np.linalg.norm(m) * 4.7 * K * -1; q(9.4, R, [(x + m[0], y + m[1]), (c[0] + m[0], c[1] + m[1])])
    p.box(108 - 24, 0, 108 + 24, 142, Wt); p.box(0, 71 - 24, 216, 71 + 24, Wt); p.box(108 - 14, 0, 108 + 14, 142, R); p.box(0, 71 - 14, 216, 71 + 14, R); return p
def tile():
    """the pool's tiles: eight by eight of them, and two more all round so its edges can't show"""
    t = 24; n = 12; p = Pic(t * n - 64, t * n - 64, (214, 232, 236)); rg = np.random.default_rng(4); c = rg.uniform(-1, 1, (8, 8, 3)); s = t; o = -8
    for i in range(-1, 10):
        for j in range(-1, 10): v = c[i % 8, j % 8]; b = 1 + v[0] * .07; col = tuple(int(np.clip(k * b + e, 0, 255)) for k, e in zip((86, 178, 206), (v[1] * 7, v[2] * 6, 0))); x, y = 16 + i * s, 16 + j * s; p.box(x + .9, y + .9, x + s - .9, y + s - .9, col, None, 0, 1.6); p.d.line([((x + 3) * K, (y + 3.2) * K), ((x + s - 5) * K, (y + 3.2) * K)], fill=tuple(min(255, k + 26) for k in col), width=K)
    p.keep = (16, 16, 208, 208); return p
def board():
    """cards and pictures pinned to a green board: no words, only lines too small to read"""
    p = Pic(300, 212, (74, 98, 84)); rg = np.random.default_rng(9); cards = [(12, 12, 70, 84), (92, 10, 60, 78), (162, 14, 54, 70), (226, 10, 62, 86), (12, 108, 84, 60), (106, 98, 62, 92), (178, 96, 48, 62), (236, 108, 54, 74), (18, 176, 60, 28)]; cols = [(250, 248, 240), (255, 236, 190), (214, 238, 240), (250, 250, 248), (238, 214, 220), (250, 248, 240), (255, 244, 200), (222, 240, 214), (250, 250, 248)]
    for (x, y, w, h), c in zip(cards, cols):
        p.box(x + 2, y + 2.5, x + w + 2, y + h + 2.5, (48, 66, 56)); p.box(x, y, x + w, y + h, c); a = rg.integers(0, 3)
        if a != 1: ph = h * .42; k = [(196, 60, 52), (90, 160, 176), (110, 150, 84), (224, 180, 84)][rg.integers(0, 4)]; p.box(x + 5, y + 6, x + w - 5, y + 6 + ph, k); p.d.ellipse([(x + w * .3) * K, (y + 6 + ph * .25) * K, (x + w * .6) * K, (y + 6 + ph * .85) * K], fill=tuple(min(255, v + 60) for v in k)); y0 = y + 12 + ph
        else: y0 = y + 8
        while y0 < y + h - 6: p.box(x + 6, y0, x + 6 + (w - 12) * rg.uniform(.55, 1), y0 + 1.8, tuple(int(v * .62) for v in c)); y0 += 5.2
        p.d.ellipse([(x + w / 2 - 2.5) * K, (y + .5) * K, (x + w / 2 + 2.5) * K, (y + 5.5) * K], fill=(206, 40, 44))
    return p
def poster(sky, walls, roof, lawn):
    """a picture of a new home, for the sales office's boards"""
    p = Pic(150, 100, (252, 252, 250)); a = np.linspace(0, 1, 60 * K)[:, None, None]; g = (np.array(sky) * (1 - a) + np.array((236, 240, 244)) * a); p.im.paste(Image.fromarray(np.broadcast_to(g, (60 * K, 138 * K, 3)).astype('u1')), (6 * K, 6 * K)); d = p.d; q = lambda pts, c: d.polygon([(x * K, y * K) for x, y in pts], fill=c); p.box(6, 62, 144, 94, lawn); q([(18, 62), (18, 44), (104, 42), (104, 64)], walls); q([(104, 64), (104, 42), (120, 30), (136, 43), (136, 61)], tuple(int(v * .9) for v in walls)); q([(12, 45), (30, 28), (118, 27), (102, 44)], roof); q([(102, 44), (119, 26), (140, 45), (136, 46), (120, 31), (105, 45)], WHITE)
    for x in (26, 46, 82): p.box(x, 48, x + 13, 58, (70, 90, 104), WHITE, .8)
    p.box(66, 48, 73, 63, (60, 74, 92)); q([(112, 62), (112, 46), (120, 40), (128, 46), (128, 61)], (84, 108, 122)); q([(6, 94), (52, 94), (68, 64), (74, 64), (80, 94)], (206, 198, 184)); p.box(6, 88, 144, 94, tuple(int(v * .86) for v in lawn)); return p
def picto(k):
    p = Pic(56, 56, SLATE); d = p.d; e = lambda *q: d.ellipse([v * K for v in q], fill=WHITE); p.box(2, 2, 54, 54, None, TURQ, 1.6, 4); e(24, 8, 32, 16)
    if k: d.polygon([(v * K, w * K) for v, w in ((28, 16), (40, 38), (16, 38))], fill=WHITE); p.box(23, 37, 27, 49, WHITE); p.box(29, 37, 33, 49, WHITE)
    else: p.box(21, 18, 35, 34, WHITE, None, 0, 3); p.box(22, 33, 27, 49, WHITE); p.box(29, 33, 34, 49, WHITE)
    return p
def fir():
    """one spray of a fir's bough, stem at the bottom: needles on needles, the new growth lighter at the tips"""
    w, h = 240, 300; p = Pic(w, h, (13, 30, 17)); rg = np.random.default_rng(12); twigs = [((w / 2, h + 10), (w / 2, 6), 1.0)]
    for i in range(19): y = h - 4 - i * 15.5; s = -1 if i % 2 else 1; l = (h - y) * -.0 + 30 + 98 * min(1, (y + 20) / h * 1.15); a = math.radians(34 + rg.uniform(-6, 6)); twigs.append(((w / 2, y), (w / 2 + s * math.cos(a) * l, y - math.sin(a) * l), .85)); twigs.append(((w / 2, y - 7), (w / 2 - s * math.cos(a) * l * .8, y - 7 - math.sin(a) * l * .8), .7))
    for layer in range(3):
        for (x0, y0), (x1, y1), k in twigs[::-1]:
            L = math.hypot(x1 - x0, y1 - y0); d = ((x1 - x0) / L, (y1 - y0) / L); n = int(L / 1.5)
            for j in range(n):
                t = (j + rg.random()) / n; q = (x0 + d[0] * L * t, y0 + d[1] * L * t); s = rg.choice([-1, 1]); a = math.radians(rg.uniform(28, 62)) * s; e = (d[0] * math.cos(a) - d[1] * math.sin(a), d[0] * math.sin(a) + d[1] * math.cos(a)); ln = rg.uniform(9, 15) * (1 - .35 * t); b = (.42 + .25 * layer) * (.75 + .5 * t) * rg.uniform(.8, 1.15); c = np.array((74, 128, 70)) * b if rg.random() > .12 else np.array((104, 154, 116)) * b; p.d.line([(q[0] * K, q[1] * K), ((q[0] + e[0] * ln) * K, (q[1] + e[1] * ln) * K)], fill=tuple(int(min(255, v)) for v in c), width=int(1.7 * K))
            if layer == 1: p.d.line([(x0 * K, y0 * K), (x1 * K, y1 * K)], fill=(74, 58, 38), width=int(2 * K))
    return p
def paint():
    pics = dict(logo=logo(), theclub=theclub(), sales=slate('Sales Office', 392, 88, 46), heated=heated(), reception=slate('Thorney Bay Reception', 600, 92, 46), guests=guests(), tile=tile(), mph=mph(), flagT=flagT(), flagW=flagW(), flagU=flagU(), board=board(), poster1=poster((104, 160, 214), (232, 226, 212), (70, 74, 80), (104, 150, 70)), poster2=poster((120, 172, 220), (170, 186, 176), (96, 74, 62), (112, 156, 76)), him=picto(0), her=picto(1), fir=fir())
    sheet = Image.new('RGB', (N, N), (200, 200, 200)); reg = {}; free = [(0, 0, N, N)]
    for nm, p in sorted(pics.items(), key=lambda q: -(q[1].h * 2 + q[1].w)):      # (each where it fits best)
        w, h = p.w + 2 * PAD, p.h + 2 * PAD; ok = [(min(fw - w, fh - h), i) for i, (_, _, fw, fh) in enumerate(free) if fw >= w and fh >= h]; assert ok, 'no room for ' + nm; _, i = min(ok); x, y = free[i][:2]; im = np.asarray(p.im.resize((p.w, p.h), Image.LANCZOS)); im = np.pad(im, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge'); sheet.paste(Image.fromarray(im), (x, y)); k = getattr(p, 'keep', (0, 0, p.w, p.h)); reg[nm] = [(x + PAD + k[0]) / N, 1 - (y + PAD + k[3]) / N, (x + PAD + k[2]) / N, 1 - (y + PAD + k[1]) / N]; nf = []
        for fx, fy, fw, fh in free:
            if x >= fx + fw or x + w <= fx or y >= fy + fh or y + h <= fy: nf.append((fx, fy, fw, fh)); continue
            nf += [r for r in ((fx, fy, x - fx, fh), (x + w, fy, fx + fw - x - w, fh), (fx, fy, fw, y - fy), (fx, y + h, fw, fy + fh - y - h)) if r[2] > 8 and r[3] > 8]
        free = [a for i, a in enumerate(nf) if not any(j != i and b[0] <= a[0] and b[1] <= a[1] and b[0] + b[2] >= a[0] + a[2] and b[1] + b[3] >= a[1] + a[3] and (b != a or j < i) for j, b in enumerate(nf))]
    os.makedirs(WORK, exist_ok=True); sheet.save(os.path.join(WORK, 'builds.png')); json.dump({k: [round(v, 6) for v in r] for k, r in reg.items()}, open(os.path.join(HERE, 'builds_sheet.json'), 'w'), indent=0); print(len(reg), 'pictures')
def pack():
    import gzip, struct, io, hashlib, re; import astc_encoder as A
    a = np.asarray(Image.open(os.path.join(WORK, 'builds.png')).convert('RGBA'))[::-1].astype('f4') / 255; B = 5; Q = float(os.environ.get('ASTC_Q', 90)); L = np.where(a[..., :3] <= .04045, a[..., :3] / 12.92, ((a[..., :3] + .055) / 1.055) ** 2.4); lv, blobs, o = [], [], 0; gam = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055)
    while True:
        h, w = L.shape[:2]; px = np.dstack([gam(L), np.ones((h, w))]); px = (np.clip(px, 0, 1) * 255 + .5).astype('u1').copy(); d = bytes(A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, B, B, 1, Q)).compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA'))); lv.append([w, h, o, len(d)]); d += b'\0' * ((16 - len(d) % 16) % 16); blobs.append(d); o += len(d)
        if h == 1: break
        L = (L[0::2, 0::2] + L[1::2, 0::2] + L[0::2, 1::2] + L[1::2, 1::2]) / 4
    hd = json.dumps(dict(block=B, levels=lv), separators=(',', ':')).encode(); hd += b' ' * ((4 - len(hd) % 4) % 4); bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(hd)) + hd + b''.join(blobs)); g.close(); d = bio.getvalue(); os.makedirs(OUT, exist_ok=True); open(os.path.join(OUT, 'builds.sheet.tex'), 'wb').write(d); Image.fromarray((a[..., :3] * 255 + .5).astype('u1')).save(os.path.join(OUT, 'builds.webp'), quality=90, method=6)
    JS = os.path.normpath(os.path.join(HERE, '../../js/levels/park_builds.js')); w = open(os.path.join(OUT, 'builds.webp'), 'rb').read(); F = {'builds.sheet.tex': hashlib.sha1(d).hexdigest()[:8], 'builds.webp': hashlib.sha1(w).hexdigest()[:8]}; print('phones', len(d) // 1024, 'KB; computers', len(w) // 1024, 'KB;', round(o / 1e6, 2), 'MB on the chip')
    if os.path.exists(JS): s = open(JS).read(); s = re.sub(r'(/\*<sheet>\*/).*?(/\*</sheet>\*/)', lambda m: m[1] + 'const SHEETS = %s;' % json.dumps(F) + m[2], s, flags=re.S); open(JS, 'w').write(s)
pack() if sys.argv[1:] == ['pack'] else paint()
