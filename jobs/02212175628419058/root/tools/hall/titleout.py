# THE TITLE'S FILES: python titleout.py <pictures folder: tall.png, wide.png and their lights.json (tall.json, wide.json)> <buttons folder> [quality] : assets/title/*, and the lights' places and the tiny stand-ins written into index.html
import sys, os, io, json, math, base64, random, re, numpy as np; from PIL import Image, ImageFilter
A, B = sys.argv[1], sys.argv[2]; Q = int(sys.argv[3]) if len(sys.argv) > 3 else 90; ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); O = ROOT + '/assets/title'; os.makedirs(O, exist_ok=True); css = []
def size(f): return round(os.path.getsize(f'{O}/{f}') / 1024)
def lights(sh, w, h):
    """a few of the lights that can really be seen in the picture, in five lots that glow in turn (each lot is one picture that only fades up and down)"""
    L = json.load(open(f'{A}/{sh}.json')); r = random.Random(5); T = [q for q in L if q[2] == 'tree']; E = [q for q in L if q[2] in ('eave', 'rail', 'bay', 'door')]; C = [q for q in L if q[2] in ('lantern', 'candle', 'sill')]; r.shuffle(T); r.shuffle(E); out = []
    def lot(P, R, col):
        x0, x1, y0, y1 = [f(q[k] for q in P) for k in (0, 1) for f in (min, max)]; m = R * 1.05; W, H = 1000, 1000 * h / w; bx = (x0 * W - m, y0 * H - m, (x1 - x0) * W + 2 * m, (y1 - y0) * H + 2 * m); s = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {bx[2]:.0f} {bx[3]:.0f}'><radialGradient id='g'><stop offset='0' stop-color='#fff8e6'/><stop offset='.16' stop-color='#ffe2a6' stop-opacity='.9'/><stop offset='.4' stop-color='{col}' stop-opacity='.32'/><stop offset='1' stop-color='{col}' stop-opacity='0'/></radialGradient><g fill='url(#g)'>" + ''.join(f"<circle cx='{q[0] * W - bx[0]:.0f}' cy='{q[1] * H - bx[1]:.0f}' r='{R * k * 9 / q[3]:.0f}'/>" for q in P for k in [r.uniform(0.7, 1.05)]) + '</g></svg>'
        s = s.replace('#', '%23').replace('<', '%3C').replace('>', '%3E'); out.append(f"left:{bx[0] / W * 100:.2f}%;top:{bx[1] / H * 100:.2f}%;width:{bx[2] / W * 100:.2f}%;height:{bx[3] / H * 100:.2f}%;background-image:url(\"data:image/svg+xml,{s}\")")
    R = 21 if sh == 'tall' else 9.5
    for i in range(3): lot(T[i::3][:13], R, '#ffb65c')
    for i in range(2): lot(E[i::2][:16], R * 0.8, '#ffc988')
    lot(C, R * 2.1, '#ffb050'); return out
for sh in ('tall', 'wide') if 'pictures' not in os.environ.get('KEEP', '') else ():
    p = Image.open(f'{A}/{sh}.png').convert('RGB'); w, h = p.size; p.save(f'{O}/{sh}.avif', quality=80, speed=3, subsampling='4:2:0'); n = 900 if sh == 'tall' else 1600; p.resize((n, round(h * n / w)), Image.LANCZOS).save(f'{O}/{sh}_s.avif', quality=80, speed=3, subsampling='4:2:0'); p.save(f'{O}/{sh}.webp', quality=min(90, Q), method=6); s = p.resize((20, round(20 * h / w)) if sh == 'tall' else (36, round(36 * h / w)), Image.BOX); b = io.BytesIO(); s.save(b, 'WEBP', quality=50, method=6); d = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); print(sh, w, h, 'avif', size(sh + '.avif'), 'KB, webp', size(sh + '.webp'), 'KB, stand-in', len(d), 'letters'); K = lights(sh, w, h); rule = f"#scene .pic {{ --ar: {w / h:.5f}; background-image: url({d}); }}\n" + '\n'.join(f'#scene .l{i} {{ {k} }}' for i, k in enumerate(K)); css.append(rule if sh == 'tall' else '@media (min-aspect-ratio: 1/1) {\n' + rule + '\n}')
def png(n): return Image.open(f'{B}/{n}.png').convert('RGBA')
def save(im, n, q=84): im.save(f'{O}/{n}.webp', quality=q, method=6, alpha_quality=92, exact=False); print(n, im.size, size(n + '.webp'), 'KB')
for n in ('red', 'green', 'blue'): a = png(n); save(a.resize((a.width * 3 // 4, a.height * 3 // 4), Image.LANCZOS), 'sign_' + n)
save(png('cog').resize((180, 180), Image.LANCZOS), 'cog'); save(png('gift').resize((144, 144), Image.LANCZOS), 'gift'); os.system(f'{sys.executable} {ROOT}/tools/hall/ribbon.py {O}/ribbon.webp'); a = png('leaf').convert('RGB'); a.resize((1000, 250), Image.LANCZOS).save(f'{O}/leaf.webp', quality=62, method=6); print('leaf', size('leaf.webp'), 'KB')
# the string of lights along the top: how it is with them off, and each half lit, with the glow round them
off = png('lights'); n0 = np.asarray(off.convert('RGB'), 'f4'); save(off.resize((360, 192), Image.LANCZOS), 'lights', 78)
for k in 'ab':
    im = png('lights_' + k); n = np.asarray(im, 'f4'); al = n[..., 3:] / 255; d = np.clip(n[..., :3] - n0 - 18, 0, 255) * al; t = np.concatenate([d, d, d], 1); g = np.stack([np.asarray(Image.fromarray(t[..., c].clip(0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(15)), 'f4') for c in range(3)], -1)[:, d.shape[1]:2 * d.shape[1]] * 2.0; ga = np.clip(g.max(-1, keepdims=True) / 255, 0, 0.8); gc = np.clip(g / np.maximum(ga, 1e-3), 0, 255); oa = al + ga * (1 - al); rgb = (np.minimum(n[..., :3] + g * 0.55, 255) * al + gc * ga * (1 - al)) / np.maximum(oa, 1e-3); im = Image.fromarray(np.concatenate([rgb, oa * 255], -1).clip(0, 255).astype('u1'), 'RGBA'); save(im.resize((360, 192), Image.LANCZOS), 'lights_' + k, 78)
# the snow that falls in front: three tiles of flakes, 720 high and each a different width so a wide screen never shows them side by side, no two alike and never in rows (the edges join up)
for n, wd, k, lo, hi, soft, al, seed in (('far', 520, 66, 0.7, 1.5, 0.45, 0.85, 3), ('mid', 740, 35, 1.3, 2.5, 0.55, 0.85, 7), ('near', 1060, 17, 2.8, 5.2, 1.3, 0.62, 12)):
    r = np.random.default_rng(seed); W, H = wd * 2, 1440; a = np.zeros((H, W), 'f4'); Y, X = np.mgrid[0:H, 0:W]; pts = []
    while len(pts) < k:      # (kept apart from one another)
        q = r.random(2) * (W, H); d = min([9e9] + [math.hypot(min(abs(q[0] - p[0]), W - abs(q[0] - p[0])), min(abs(q[1] - p[1]), H - abs(q[1] - p[1]))) for p in pts])
        if d > 0.55 * math.sqrt(W * H / k): pts.append(q)
    for q in pts:
        R = 2 * r.uniform(lo, hi); dx = np.abs(X - q[0]); dx = np.minimum(dx, W - dx); dy = np.abs(Y - q[1]); dy = np.minimum(dy, H - dy); an = np.arctan2(dy, dx); d = np.hypot(dx, dy) / (R * (1 + 0.12 * np.sin(an * 3 + r.random() * 6))); a = np.maximum(a, al * r.uniform(0.6, 1.0) * np.clip((1 + soft * 0.5 - d) / (soft + 0.25), 0, 1) ** 1.4)
    im = Image.fromarray(np.concatenate([np.full((H, W, 3), 255, 'u1'), (a * 255).astype('u1')[..., None]], -1), 'RGBA'); save(im if n == 'far' else im.resize((wd, 720), Image.LANCZOS), 'flakes_' + n, 60)
f = ROOT + '/index.html'; t = open(f).read(); a, b = '/* (made by tools/hall/titleout.py: */', '/* :made by tools/hall/titleout.py) */'
if a in t and css: t = t[:t.index(a) + len(a)] + '\n' + '\n'.join(css) + '\n    ' + t[t.index(b):]; open(f, 'w').write(t); print('written into index.html', sum(map(len, css)), 'letters')
